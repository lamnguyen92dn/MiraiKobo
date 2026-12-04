// Trang "Hiệu lực nguồn quy định": người được giao xác minh nhập căn cứ tiếp nhận hồ sơ đăng ký; máy chủ tính ngày hiệu lực
// theo điều khoản hiệu lực của văn bản (ở đây chỉ hiển thị ngày dự kiến để đối chiếu). Thu hồi xác minh cần lý do.
import { useEffect, useRef, useState } from "react";
import { ApiError, get, post } from "../../api";
import DateField from "../../components/fields/DateField";
import Icon from "../../components/Icon";
import { fmtDate, fmtDateTime } from "../../labels";

const TONE: Record<string, string> = { NEEDS_VERIFICATION: "warn", VERIFIED_NOT_YET_EFFECTIVE: "warn", EFFECTIVE: "ok", EXPIRED: "err" };
const TYPES: Record<string, string> = { "application/pdf": "PDF", "image/png": "PNG", "image/jpeg": "JPEG" };
const MAX = 10 * 1024 * 1024;

function addDays(iso: string, n: number): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

const toB64 = (f: File) => new Promise<string>((ok, bad) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(",")[1] ?? "");
  r.onerror = () => bad(r.error);
  r.readAsDataURL(f);
});

const EMPTY = { receipt_date: "", receipt_ref: "", receiving_agency: "", checked_source: "", note: "" };

export default function SourceVerification() {
  const [docs, setDocs] = useState<any[] | null>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [file, setFile] = useState<File | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [reason, setReason] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async (keep?: string) => {
    const r = await get<any[]>("/api/expert/sources");
    setDocs(r);
    setSel((s) => keep ?? s ?? r[0]?.id ?? null);
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const d = docs?.find((x) => x.id === sel);
  const v = d?.active_verification;
  const offset = d?.effectivity_rule?.offset_days ?? 0;
  const stated = d?.effectivity_rule?.basis === "stated_date";   // luật/thông tư: ngày hiệu lực ghi trong văn bản
  const expected = stated ? d.effectivity_rule.date : form.receipt_date ? addDays(form.receipt_date, offset) : null;
  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrs((x) => ({ ...x, [k]: "" })); };

  function pickFile(f: File | null) {
    setErrs((x) => ({ ...x, attachment: "" }));
    if (f && !TYPES[f.type]) { setErrs((x) => ({ ...x, attachment: "Chỉ nhận PDF, PNG hoặc JPEG" })); setFile(null); return; }
    if (f && f.size > MAX) { setErrs((x) => ({ ...x, attachment: "Tệp vượt 10 MB" })); setFile(null); return; }
    setFile(f);
  }

  function fail(e: unknown) {
    if (e instanceof ApiError) {
      const det: any[] = e.body?.error?.details ?? (e.body?.error?.field ? [{ field: e.body.error.field, message: e.message }] : []);
      if (det.length) setErrs(Object.fromEntries(det.map((x) => [x.field, x.message])));
      setMsg({ tone: "err", text: e.message });
    } else setMsg({ tone: "err", text: String(e) });
  }

  async function verify() {
    if (!d) return;
    setBusy(true); setMsg(null); setErrs({});
    try {
      const attachment = file ? { name: file.name, type: file.type, content_base64: await toB64(file) } : null;
      const r = await post(`/api/expert/sources/${d.id}/verify`, { ...form, confirm, attachment });
      setForm({ ...EMPTY }); setFile(null); setConfirm(false); if (fileRef.current) fileRef.current.value = "";
      await load(d.id);
      setMsg({ tone: "ok", text: `Đã xác minh. ${r.effectivity.label}.` + (r.candidates_moved ? ` ${r.candidates_moved} quy tắc ứng viên chuyển sang "Đã duyệt".` : "") });
    } catch (e) { fail(e); } finally { setBusy(false); }
  }

  async function revoke() {
    if (!d) return;
    setBusy(true); setMsg(null); setErrs({});
    try {
      const r = await post(`/api/expert/sources/${d.id}/revoke-verification`, { reason });
      setReason("");
      await load(d.id);
      setMsg({ tone: "ok", text: "Đã thu hồi xác minh. Nguồn trở lại trạng thái cần xác minh." + (r.candidates_moved ? ` ${r.candidates_moved} quy tắc quay về "chờ xác minh hiệu lực".` : "") });
    } catch (e) { fail(e); } finally { setBusy(false); }
  }

  return (
    <div className="page">
      <header className="page-head col"><h1 tabIndex={-1}>Hiệu lực nguồn quy định</h1>
        <p className="sub">Nhập căn cứ tiếp nhận hồ sơ đăng ký để xác định ngày nguồn có hiệu lực</p></header>
      <div className="banner info"><Icon name="info" /> Ngày hiệu lực do hệ thống tính theo điều khoản hiệu lực của chính văn bản, không suy từ ngày ban hành. Bộ quy tắc kiểm tra hồ sơ không tự đổi khi nguồn được xác minh.</div>
      <div className="master-detail">
        <section className="card master">
          <h3>Nguồn thật ({docs?.length ?? 0})</h3>
          {docs === null ? <p className="muted">Đang tải…</p> : docs.length === 0 ? <p className="muted">Chưa có nguồn quy định thật.</p> : (
            <ul className="mlist">{docs.map((x) => <li key={x.id}><button className={sel === x.id ? "on" : ""} onClick={() => { setSel(x.id); setMsg(null); setErrs({}); }}>
              <span className="ml-body"><b>{x.id}</b><small>{x.title}</small></span>
              <span className={`chip chip-${TONE[x.effectivity.state] ?? "plain"}`}>{x.effectivity.state === "NEEDS_VERIFICATION" ? "Cần xác minh" : x.effectivity.state === "EFFECTIVE" ? "Có hiệu lực" : x.effectivity.state === "VERIFIED_NOT_YET_EFFECTIVE" ? "Chưa tới ngày" : x.effectivity.label}</span></button></li>)}</ul>
          )}
        </section>
        <section className="card detail">
          {!d ? <p className="muted">{docs ? "Chọn một nguồn." : "Đang tải…"}</p> : (
            <div className="fade-in" key={d.id}>
              <div className="card-head"><h2>{d.title}</h2></div>
              <dl className="kv plain">
                <div><dt>Cơ quan ban hành</dt><dd>{d.issuer}</dd></div>
                <div><dt>Ngày ban hành</dt><dd>{fmtDate(d.issued_on)}</dd></div>
                <div><dt>Hiệu lực</dt><dd><span className={`chip chip-${TONE[d.effectivity.state] ?? "plain"}`} data-testid="effectivity">{d.effectivity.label}</span></dd></div>
                {d.candidates_waiting_effectivity > 0 && <div><dt>Quy tắc chờ hiệu lực</dt><dd>{d.candidates_waiting_effectivity} ứng viên đã duyệt đang chờ nguồn được xác minh</dd></div>}
              </dl>
              {d.effectivity_rule && (
                <div className="sub-card"><h4>Căn cứ tính hiệu lực</h4>
                  <p>{d.effectivity_rule.label}.</p>
                  {d.effectivity_clause && <blockquote className="sv-quote">“{d.effectivity_clause.text_verified}”<br /><span className="muted">{d.effectivity_clause.heading} · trang PDF {d.effectivity_clause.pdf_page}</span></blockquote>}
                </div>
              )}

              {!d.verifiable ? <p className="muted">Tài liệu này không có điều khoản hiệu lực để xác minh trên hệ thống.</p> : v ? (
                <>
                  <div className="sub-card"><h4>Xác minh hiện hành</h4>
                    <dl className="kv plain">
                      {v.basis === "stated_date" ? <>
                        <div><dt>Văn bản đã đối chiếu</dt><dd>{v.checked_source}</dd></div>
                        <div><dt>Ngày hiệu lực</dt><dd>{fmtDate(v.valid_from)} <span className="muted small">(ghi trong văn bản)</span></dd></div>
                      </> : <>
                        <div><dt>Ngày tiếp nhận hồ sơ</dt><dd>{fmtDate(v.receipt_date)}</dd></div>
                        <div><dt>Giấy xác nhận</dt><dd>{v.receipt_ref}</dd></div>
                        <div><dt>Cơ quan tiếp nhận</dt><dd>{v.receiving_agency}</dd></div>
                        <div><dt>Ngày hiệu lực</dt><dd>{fmtDate(v.valid_from)} <span className="muted small">(tiếp nhận + {v.offset_days} ngày)</span></dd></div>
                      </>}
                      <div><dt>Người xác minh</dt><dd>{v.verified_by_name} · {fmtDateTime(v.verified_at)}</dd></div>
                      <div><dt>Tệp căn cứ</dt><dd>{v.attachment_name ? <a className="link" href={`/api/expert/sources/verifications/${v.id}/attachment`}><Icon name="download" size={14} /> {v.attachment_name}</a> : <span className="warn-text">Không đính kèm</span>}</dd></div>
                      {v.note && <div><dt>Ghi chú</dt><dd>{v.note}</dd></div>}
                    </dl>
                  </div>
                  <div className="sub-card"><h4>Thu hồi xác minh</h4>
                    <p className="small muted">Dùng khi căn cứ nhập sai hoặc giấy xác nhận không còn giá trị. Nguồn sẽ trở lại "Cần xác minh", lịch sử được giữ.</p>
                    <label className="af-label" htmlFor="sv-reason">Lý do thu hồi <span className="req-star">*</span></label>
                    <textarea id="sv-reason" className={`input ${errs.reason ? "invalid" : ""}`} rows={2} value={reason} onChange={(e) => { setReason(e.target.value); setErrs({}); }} />
                    {errs.reason && <div className="field-error">{errs.reason}</div>}
                    <div className="actions-bar end"><button className="btn" disabled={busy || !reason.trim()} onClick={revoke}>{busy ? <span className="spinner" /> : <Icon name="x" />} Thu hồi xác minh</button></div>
                  </div>
                </>
              ) : (
                <div className="sub-card"><h4>Nhập căn cứ xác minh</h4>
                  <div className="sv-grid">
                    {stated ? (
                    <div className="wide"><label className="af-label" htmlFor="sv-checked_source">Văn bản chính thức đã đối chiếu <span className="req-star">*</span></label>
                      <input id="sv-checked_source" className={`input ${errs.checked_source ? "invalid" : ""}`} value={form.checked_source} onChange={set("checked_source")}
                        maxLength={500} placeholder="Ví dụ: Công báo số …, ngày …; hoặc đường dẫn vbpl.vn" />
                      {errs.checked_source && <div className="field-error">{errs.checked_source}</div>}</div>
                    ) : <>
                    <div><label className="af-label" htmlFor="sv-receipt_date">Ngày cơ quan tiếp nhận hồ sơ đăng ký <span className="req-star">*</span></label>
                      <DateField id="sv-receipt_date" value={form.receipt_date} onChange={set("receipt_date")} className={errs.receipt_date ? "invalid" : ""} />
                      {errs.receipt_date && <div className="field-error">{errs.receipt_date}</div>}</div>
                    <div><label className="af-label" htmlFor="sv-receipt_ref">Số/ký hiệu giấy xác nhận tiếp nhận <span className="req-star">*</span></label>
                      <input id="sv-receipt_ref" className={`input ${errs.receipt_ref ? "invalid" : ""}`} value={form.receipt_ref} onChange={set("receipt_ref")} maxLength={200} />
                      {errs.receipt_ref && <div className="field-error">{errs.receipt_ref}</div>}</div>
                    <div className="wide"><label className="af-label" htmlFor="sv-receiving_agency">Cơ quan tiếp nhận <span className="req-star">*</span></label>
                      <input id="sv-receiving_agency" className={`input ${errs.receiving_agency ? "invalid" : ""}`} value={form.receiving_agency} onChange={set("receiving_agency")} maxLength={300} />
                      {errs.receiving_agency && <div className="field-error">{errs.receiving_agency}</div>}</div>
                    </>}
                    <div className="wide"><label className="af-label" htmlFor="sv-file">Tệp căn cứ <span className="muted">(PDF/PNG/JPEG, tối đa 10 MB, không bắt buộc)</span></label>
                      <input id="sv-file" ref={fileRef} type="file" className="input" accept="application/pdf,image/png,image/jpeg" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
                      {errs.attachment && <div className="field-error">{errs.attachment}</div>}</div>
                    <div className="wide"><label className="af-label" htmlFor="sv-note">Ghi chú</label>
                      <textarea id="sv-note" className="input" rows={2} value={form.note} onChange={set("note")} maxLength={2000} /></div>
                  </div>
                  <p className="sv-expect" data-testid="expected-valid-from">{expected
                    ? <>Ngày hiệu lực{stated ? " ghi trong văn bản" : " dự kiến"}: <b>{fmtDate(expected)}</b> <span className="muted small">{stated ? "(theo điều khoản hiệu lực trích ở trên)" : `(ngày tiếp nhận + ${offset} ngày; máy chủ tính lại khi lưu)`}</span></>
                    : <span className="muted">Nhập ngày tiếp nhận để xem ngày hiệu lực dự kiến.</span>}</p>
                  <label className="sv-confirm"><input type="checkbox" className="cb" checked={confirm} onChange={(e) => { setConfirm(e.target.checked); setErrs((x) => ({ ...x, confirm: "" })); }} />
                    <span>{stated ? "Tôi đã đối chiếu nội dung các điều khoản hệ thống đã chép với văn bản chính thức và thấy khớp."
                      : "Tôi đã đối chiếu bản gốc giấy xác nhận tiếp nhận hồ sơ đăng ký và các thông tin trên là đúng."}</span></label>
                  {errs.confirm && <div className="field-error">{errs.confirm}</div>}
                  <div className="actions-bar end"><button className="btn primary" data-testid="verify" disabled={busy || !confirm} onClick={verify}>{busy ? <span className="spinner" /> : <Icon name="shield" />} Xác minh hiệu lực</button></div>
                </div>
              )}

              {d.history.length > 0 && (
                <div className="sub-card"><h4>Lịch sử xác minh</h4>
                  <div className="table-wrap"><table className="table table-min"><thead><tr><th>Căn cứ</th><th>Hiệu lực từ</th><th>Người xác minh</th><th>Trạng thái</th></tr></thead><tbody>
                    {d.history.map((h: any) => <tr key={h.id}><td>{h.basis === "stated_date" ? h.checked_source : `${fmtDate(h.receipt_date)} · ${h.receipt_ref}`}</td><td>{fmtDate(h.valid_from)}</td><td>{h.verified_by_name}<br /><span className="muted small">{fmtDateTime(h.verified_at)}</span></td>
                      <td>{h.status === "active" ? <span className="chip chip-ok">Đang dùng</span> : <><span className="chip chip-plain">Đã thu hồi</span><br /><span className="muted small">{h.revoked_by_name}: {h.revoke_reason}</span></>}</td></tr>)}
                  </tbody></table></div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
      {msg && <div className={`banner ${msg.tone}`} role="status">{msg.text}</div>}
    </div>
  );
}
