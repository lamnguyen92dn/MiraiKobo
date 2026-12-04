// Khối Webhook (chỉ hiện khi bật nhận webhook): địa chỉ nhận cho bên gửi, khóa ký (tạo/đổi thời hạn/thu hồi; khóa chỉ hiện
// MỘT lần ngay sau khi tạo, không giữ trong trạng thái giao diện sau khi đóng), hướng dẫn ký theo Standard Webhooks,
// thử sự kiện mẫu (ánh xạ theo bản ĐÃ LƯU, không kiểm chữ ký, không lưu), nhật ký sự kiện, số bản ghi đang lưu, đối soát qua API.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { api, get, post } from "../../api";
import DateField from "../../components/fields/DateField";
import Icon from "../../components/Icon";
import { fmtDate, fmtDateTime } from "../../labels";
import { fmtValue, isoToLocal, KEY_STATE, localToIso, WEBHOOK_STATUS, type DataType, type Form, type PluginDetail, type WebhookKey } from "./model";
import { Fld } from "./ui";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

async function copyText(t: string) {
  try { await navigator.clipboard.writeText(t); }
  catch {
    const el = document.createElement("textarea"); el.value = t; document.body.appendChild(el); el.select();
    try { document.execCommand("copy"); } finally { el.remove(); }
  }
}

/** Hộp thoại (portal ra body như WithdrawDialog). dismissable=false: chỉ đóng bằng nút trong hộp (khóa mới). */
function Dialog({ title, children, onClose, dismissable = true }: { title: string; children: ReactNode; onClose: () => void; dismissable?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>("input, button")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && dismissable) onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return createPortal(
    <div className="dlg-backdrop" onMouseDown={(e) => { if (dismissable && e.target === e.currentTarget) onClose(); }}>
      <div className="dlg pl-dlg" role="dialog" aria-modal="true" aria-label={title} ref={box}><h3>{title}</h3>{children}</div>
    </div>, document.body);
}

/** Đặt giá trị theo đường dẫn ánh xạ (A.B, A[].B) để dựng sự kiện mẫu từ khai báo. */
function setPath(obj: Record<string, any>, path: string, v: any) {
  const parts = path.split(".");
  let cur: any = obj;
  parts.forEach((part, i) => {
    const last = i === parts.length - 1, arr = part.endsWith("[]"), key = arr ? part.slice(0, -2) : part;
    if (arr) {
      cur[key] = Array.isArray(cur[key]) ? cur[key] : [{}];
      if (last) { cur[key] = [v]; return; }
      cur = cur[key][0];
    } else if (last) cur[key] = v;
    else cur = cur[key] = cur[key] && typeof cur[key] === "object" ? cur[key] : {};
  });
}

export function sampleEvent(f: Form, dtype: DataType | null): string {
  const data: Record<string, any> = {};
  for (const fd of dtype?.fields ?? []) {
    const src = f.field_mapping[fd.key]?.trim();
    if (!src) continue;
    const ext = f.value_mapping[fd.key]?.find((r) => r.ext.trim())?.ext;
    const v = fd.type === "date" ? "2026-11-10" : fd.type === "list" ? "NV001" : fd.type === "enum" ? ext ?? Object.keys(fd.enum ?? {})[0] ?? "" : fd.key === "ma" ? "MA-001" : `Ví dụ ${fd.label.toLowerCase()}`;
    setPath(data, src, v);
  }
  const ip = f.webhook.items_path.trim() || "data";
  const body: Record<string, any> = { type: "record.updated", timestamp: new Date().toISOString() };
  if (ip === "data") body.data = data; else setPath(body, ip, data);
  return JSON.stringify(body, null, 2);
}

export default function WebhookPanel({ detail, dtype, form, dirty, ensureSaved }: {
  detail: PluginDetail | null; dtype: DataType | null; form: Form; dirty: boolean; ensureSaved: () => Promise<PluginDetail | null>;
}) {
  const [info, setInfo] = useState<any>(null);
  const [infoErr, setInfoErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [payload, setPayload] = useState(() => sampleEvent(form, dtype));
  const [test, setTest] = useState<any>(null);
  const [rec, setRec] = useState<any>(null);
  const [from, setFrom] = useState(iso(new Date()));
  const [to, setTo] = useState(iso(new Date(Date.now() + 30 * 864e5)));
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(null);
  // Khóa ký: form tạo, khóa mới (chỉ trong hộp thoại hiển thị một lần), đổi thời hạn, thu hồi.
  const [creating, setCreating] = useState<{ label: string; from: string; until: string; forever: boolean } | null>(null);
  const [newKey, setNewKey] = useState<{ secret: string; fingerprint: string; label: string } | null>(null);
  const [keyCopied, setKeyCopied] = useState(false);
  const [editing, setEditing] = useState<{ key: WebhookKey; until: string; forever: boolean } | null>(null);
  const [revoking, setRevoking] = useState<WebhookKey | null>(null);
  const [dlgErr, setDlgErr] = useState("");
  const code = detail?.code ?? form.code;
  const enc = (c: string) => encodeURIComponent(c);
  const load = (c = detail?.code) => {
    if (!c) return Promise.resolve();
    setInfoErr("");
    return get(`/api/admin/plugins/${enc(c)}/webhook`).then(setInfo).catch((e) => setInfoErr(e.message));
  };
  useEffect(() => { load(); }, [detail?.code]); // eslint-disable-line react-hooks/exhaustive-deps

  const url = `${window.location.origin}${info?.path ?? `/api/webhooks/plugins/${code || "<mã>"}`}`;
  const def = detail?.definition ?? {};
  const canReconcile = !!info?.can_reconcile;   // theo phiên bản ĐANG KÍCH HOẠT (máy chủ tính)
  const keys: WebhookKey[] = info?.keys ?? [];
  const validKeys = keys.filter((k) => k.state === "valid").length;
  const jsonOk = (() => { try { JSON.parse(payload); return true; } catch { return false; } })();

  async function copy() { await copyText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }
  /** save: lưu nháp trước (plugin phải có trong CSDL). fn nhận mã plugin đã lưu. */
  async function run(name: string, fn: (c: string) => Promise<void>, save = false, onErr?: (m: string) => void) {
    setBusy(name); setMsg(null);
    try {
      const d = save ? await ensureSaved() : detail;
      if (!d) return;
      await fn(d.code);
    } catch (e: any) { (onErr ?? ((m: string) => setMsg({ tone: "err", text: m })))(e.message); } finally { setBusy(""); }
  }
  const setKeys = (list: WebhookKey[]) => setInfo((x: any) => ({ ...(x ?? {}), keys: list }));
  function createKey() {
    if (!creating) return;
    if (!creating.label.trim()) { setDlgErr("Cần nhãn cho khóa, ví dụ tên hệ thống gửi."); return; }
    if (!creating.forever && !creating.until) { setDlgErr("Chọn ngày giờ hết hiệu lực hoặc tích Vô thời hạn."); return; }
    setDlgErr("");
    run("key-new", async (c) => {
      const k = await post(`/api/admin/plugins/${enc(c)}/webhook-keys`, { label: creating.label.trim(), valid_from: localToIso(creating.from),
        valid_until: creating.forever ? null : localToIso(creating.until) });
      setCreating(null); setKeyCopied(false);
      setNewKey({ secret: k.secret, fingerprint: k.fingerprint, label: k.label });
      await load(c);
    }, true, setDlgErr);
  }
  function saveValidity() {
    if (!editing) return;
    if (!editing.forever && !editing.until) { setDlgErr("Chọn ngày giờ hết hiệu lực hoặc tích Vô thời hạn."); return; }
    setDlgErr("");
    run("key-edit", async (c) => {
      setKeys(await api("PATCH", `/api/admin/plugins/${enc(c)}/webhook-keys/${enc(editing.key.id)}`, { valid_until: editing.forever ? null : localToIso(editing.until) }));
      setEditing(null);
      setMsg({ tone: "ok", text: `Đã đổi thời hạn khóa “${editing.key.label}”.` });
    }, false, setDlgErr);
  }
  function revokeKey() {
    if (!revoking) return;
    setDlgErr("");
    run("key-revoke", async (c) => {
      setKeys(await post(`/api/admin/plugins/${enc(c)}/webhook-keys/${enc(revoking.id)}/revoke`));
      setRevoking(null);
      setMsg({ tone: "ok", text: `Đã thu hồi khóa “${revoking.label}”. Sự kiện ký bằng khóa này sẽ bị từ chối.` });
    }, false, setDlgErr);
  }
  const cols = dtype?.fields ?? [];
  const r = info?.records;

  return (
    <section className="card" aria-labelledby="pl-wh-h">
      <h3 id="pl-wh-h"><Icon name="send" /> Webhook</h3>
      {msg && <div className={`banner ${msg.tone}`} role="status">{msg.text}</div>}

      <div className="sub-card">
        <h4>Địa chỉ nhận</h4>
        <p className="small muted">Đưa địa chỉ này và một khóa ký (mục Khóa ký bên dưới) cho bên gửi.{!detail && " Địa chỉ dùng được sau khi lưu nháp."}</p>
        <div className="pl-inline">
          <input className="input mono" readOnly value={url} aria-label="Địa chỉ nhận webhook" onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className="btn" onClick={copy}><Icon name={copied ? "check" : "file"} size={16} /> {copied ? "Đã sao chép" : "Sao chép"}</button>
        </div>
      </div>

      <div className="sub-card">
        <div className="card-head"><h4>Khóa ký</h4>
          <button type="button" className="btn sm" disabled={!!busy} onClick={() => { setDlgErr(""); setCreating({ label: "", from: "", until: "", forever: true }); }}>
            <Icon name="plus" size={16} /> Tạo khóa ký</button></div>
        <p className="small muted">Có thể có nhiều khóa cùng hiệu lực để xoay khóa không gián đoạn: tạo khóa mới → bên gửi chuyển sang khóa mới → thu hồi khóa cũ.
          Kích hoạt plugin có webhook cần ít nhất một khóa đang hiệu lực.{!detail && " Bấm Tạo khóa ký sẽ lưu nháp plugin trước."}</p>
        {detail && info && validKeys === 0 && <div className="callout warn"><Icon name="alert" size={16} /> <span>Chưa có khóa ký nào đang hiệu lực; bên gửi chưa ký được sự kiện và plugin chưa kích hoạt được.</span></div>}
        {keys.length === 0 ? <p className="small muted pl-mt">Chưa có khóa ký.</p> : (
          <div className="table-wrap pl-mt"><table className="table small">
            <thead><tr><th>Nhãn</th><th>Dấu vân tay</th><th>Hiệu lực từ</th><th>Hiệu lực đến</th><th>Trạng thái</th><th>Dùng gần nhất</th><th className="actions" /></tr></thead>
            <tbody>{keys.map((k) => <tr key={k.id}>
              <td><b>{k.label}</b></td><td className="mono">{k.fingerprint}</td>
              <td>{fmtDateTime(k.valid_from)}</td><td>{k.valid_until ? fmtDateTime(k.valid_until) : "Vô thời hạn"}</td>
              <td><span className={`chip chip-${KEY_STATE[k.state]?.tone ?? "plain"}`}>{KEY_STATE[k.state]?.text ?? k.state}</span>
                {k.revoked_at && <small>{fmtDateTime(k.revoked_at)}</small>}</td>
              <td>{k.last_used_at ? fmtDateTime(k.last_used_at) : <span className="muted">Chưa dùng</span>}</td>
              <td className="actions">{k.status !== "revoked" && <div className="row-actions">
                <button type="button" className="btn sm" disabled={!!busy} onClick={() => { setDlgErr(""); setEditing({ key: k, until: isoToLocal(k.valid_until), forever: !k.valid_until }); }}>
                  <Icon name="clock" size={16} /> Đổi thời hạn</button>
                <button type="button" className="btn sm danger-outline" disabled={!!busy} onClick={() => { setDlgErr(""); setRevoking(k); }}>
                  <Icon name="x" size={16} /> Thu hồi</button></div>}</td>
            </tr>)}</tbody></table></div>)}
        <details className="soft"><summary>Hướng dẫn cho bên gửi (Standard Webhooks)</summary>
          <ol className="pl-ul pl-guide">
            <li>Gửi <span className="mono">POST</span> tới địa chỉ trên, thân là JSON dạng <span className="mono">{`{"type": "...", "timestamp": "...", "data": {...}}`}</span>;
              <span className="mono"> data</span> là một bản ghi hoặc danh sách bản ghi{form.webhook.items_path && form.webhook.items_path !== "data" ? <> (plugin này đọc ở <span className="mono">{form.webhook.items_path}</span>)</> : null}.</li>
            <li>Kèm ba header: <span className="mono">webhook-id</span> (mã sự kiện duy nhất), <span className="mono">webhook-timestamp</span> (giây Unix),
              <span className="mono"> webhook-signature</span>.</li>
            <li>Chữ ký: <span className="mono">"v1," + base64(HMAC-SHA256(khóa, webhook-id + "." + webhook-timestamp + "." + thân thô))</span>;
              khóa là phần base64 sau <span className="mono">whsec_</span> (lấy ở mục Khóa ký) đã giải mã. Khi đang xoay khóa, máy chủ chấp nhận chữ ký bằng bất kỳ khóa nào còn hiệu lực.</li>
            <li>Dấu thời gian lệch quá {form.webhook.tolerance_s || 300} giây bị từ chối.
              {form.webhook.delete_event_types.length > 0 && <> Loại sự kiện xóa: <span className="mono">{form.webhook.delete_event_types.join(", ")}</span>.</>}
              {form.webhook.ignore_event_types.length > 0 && <> Bỏ qua: <span className="mono">{form.webhook.ignore_event_types.join(", ")}</span>.</>}</li>
          </ol>
        </details>
      </div>

      <div className="sub-card">
        <h4>Thử sự kiện mẫu</h4>
        <p className="small muted">Dán một sự kiện JSON để xem ánh xạ theo bản khai báo đã lưu. Không kiểm chữ ký, không lưu dữ liệu.{dirty && " Có thay đổi chưa lưu: bấm Thử sẽ lưu nháp trước."}</p>
        <textarea className={`json-edit ${jsonOk ? "" : "invalid"}`} value={payload} spellCheck={false} aria-label="Sự kiện mẫu (JSON)" aria-invalid={!jsonOk}
          onChange={(e) => setPayload(e.target.value)} />
        {!jsonOk && <div className="field-error">JSON không hợp lệ</div>}
        <div className="pl-row">
          <button type="button" className="btn" disabled={!!busy || !jsonOk} onClick={() => run("test", async (c) => {
            setTest(await post(`/api/admin/plugins/${enc(c)}/webhook-test`, { payload }));
          }, true)}>{busy === "test" ? <span className="spinner" /> : <Icon name="play" />} Thử</button>
          <button type="button" className="btn ghost sm" onClick={() => setPayload(sampleEvent(form, dtype))}><Icon name="refresh" size={16} /> Dựng lại mẫu từ khai báo</button>
        </div>
        {test && <div className="pl-result fade-in">
          {test.error && <div className="banner err"><Icon name="alert" /> {test.error.message}</div>}
          {test.action && <div className="stat-line"><Icon name="info" size={16} /><span>Loại sự kiện: <b>{test.event_type || "không có"}</b> · hành động: <b>{test.action}</b>
            {" · "}{test.mapped?.length ?? 0} bản ghi đã ánh xạ</span>
            <span className={`chip chip-${test.ok ? "ok" : "warn"}`}>{test.ok ? "Ánh xạ đầy đủ" : "Có vấn đề"}</span></div>}
          {test.mapped?.length > 0 && <div className="table-wrap pl-mt"><table className="table small">
            <thead><tr>{cols.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
            <tbody>{test.mapped.map((m: any, i: number) => <tr key={i}>{cols.map((c) => <td key={c.key}>{fmtValue(dtype, c.key, m[c.key])}</td>)}</tr>)}</tbody>
          </table></div>}
          {test.problems?.length > 0 && <div className="callout warn pl-mt"><Icon name="alert" size={16} /><div><b>Vấn đề dữ liệu</b>
            <ul className="pl-ul">{test.problems.map((p: string, i: number) => <li key={i}>{p}</li>)}</ul></div></div>}
        </div>}
      </div>

      <div className="sub-card">
        <div className="card-head"><h4>Nhật ký sự kiện</h4>
          <button type="button" className="btn sm" disabled={!!busy || !detail} onClick={() => run("load", (c) => load(c))}>{busy === "load" ? <span className="spinner" /> : <Icon name="refresh" size={16} />} Làm mới</button></div>
        {infoErr && <div className="banner err"><Icon name="alert" /> {infoErr}</div>}
        {r && <dl className="info-grid">
          <div><dt>Bản ghi đang lưu</dt><dd>{r.active ?? 0}</dd></div>
          <div><dt>Bản ghi đã xóa</dt><dd>{r.deleted ?? 0}</dd></div>
          <div><dt>Cập nhật gần nhất</dt><dd>{r.last_update ? fmtDateTime(r.last_update) : "—"}</dd></div>
        </dl>}
        {info && (info.events?.length ? <div className="table-wrap pl-mt"><table className="table small">
          <thead><tr><th>Thời điểm nhận</th><th>Loại sự kiện</th><th>Trạng thái</th><th className="num">Số bản ghi</th><th>Vấn đề</th></tr></thead>
          <tbody>{info.events.map((e: any, i: number) => <tr key={e.webhook_id ?? i}>
            <td>{fmtDateTime(e.received_at)}</td><td className="mono">{e.event_type || "—"}</td>
            <td><span className={`chip chip-${WEBHOOK_STATUS[e.status]?.tone ?? "plain"}`}>{WEBHOOK_STATUS[e.status]?.text ?? e.status}</span></td>
            <td className="num">{e.records ?? 0}</td>
            <td>{e.problems?.length ? <ul className="pl-ul">{e.problems.slice(0, 5).map((p: string, k: number) => <li key={k}>{p}</li>)}</ul> : <span className="muted">—</span>}</td>
          </tr>)}</tbody></table></div> : <p className="small muted pl-mt">Chưa nhận sự kiện nào.</p>)}
      </div>

      <div className="sub-card">
        <h4>Đối soát qua API</h4>
        <p className="small muted">Gọi API của hệ thống ngoài cho từng nhân viên trong khoảng ngày rồi cập nhật bản sao (phòng trường hợp mất sự kiện).
          Chỉ dùng được khi plugin đang hoạt động, nguồn dữ liệu là webhook và có khai báo điểm gọi API.</p>
        <div className="pl-grid">
          <Fld label="Từ ngày"><DateField value={from} onChange={(e) => setFrom(e.target.value)} /></Fld>
          <Fld label="Đến ngày"><DateField value={to} onChange={(e) => setTo(e.target.value)} /></Fld>
        </div>
        <div className="pl-row">
          <button type="button" className="btn" disabled={!!busy || !canReconcile} onClick={() => run("rec", async (c) => {
            setRec(await post(`/api/admin/plugins/${enc(c)}/reconcile`, { from_date: from, to_date: to }));
            await load(c);
          })}>{busy === "rec" ? <span className="spinner" /> : <Icon name="refresh" />} Đối soát qua API</button>
          {!canReconcile && <span className="small muted">{detail?.status !== "active" ? "Plugin chưa hoạt động."
            : "Phiên bản đang chạy không dùng nguồn webhook hoặc không khai báo điểm gọi API."}{def.data_source === "webhook" && def.endpoint?.path && detail?.status === "active" ? " Kích hoạt bản đang soạn để dùng điểm gọi API mới." : ""}</span>}
        </div>
        {rec && <div className="pl-result fade-in">
          <dl className="info-grid">
            <div><dt>Khoảng ngày</dt><dd>{fmtDate(rec.from_date)}–{fmtDate(rec.to_date)}</dd></div>
            <div><dt>Bản ghi đã cập nhật</dt><dd>{rec.records}</dd></div>
            <div><dt>Hồ sơ được làm mới lưu ý</dt><dd>{rec.refreshed_requests}</dd></div>
            <div><dt>Nhân viên lỗi</dt><dd>{rec.failed?.length ?? 0}</dd></div>
          </dl>
          {rec.failed?.length > 0 && <div className="callout warn pl-mt"><Icon name="alert" size={16} /><div><b>Không lấy được dữ liệu của</b>
            <ul className="pl-ul">{rec.failed.map((x: any, i: number) => <li key={i}>{x.user}: {x.error}</li>)}</ul></div></div>}
        </div>}
      </div>

      {creating && <Dialog title="Tạo khóa ký" onClose={() => !busy && setCreating(null)}>
        <Fld label="Nhãn" htmlFor="pl-k-label" required hint="Gợi ý: tên hệ thống gửi, vd “Hệ thống lịch công tác”.">
          <input id="pl-k-label" className="input" maxLength={100} value={creating.label} onChange={(e) => setCreating({ ...creating, label: e.target.value })} />
        </Fld>
        <Fld label="Hiệu lực từ" htmlFor="pl-k-from" hint="Bỏ trống: hiệu lực ngay khi tạo.">
          <input id="pl-k-from" className="input" type="datetime-local" value={creating.from} onChange={(e) => setCreating({ ...creating, from: e.target.value })} />
        </Fld>
        <Fld label="Hiệu lực đến" htmlFor="pl-k-until">
          <label className="sv-confirm"><input type="checkbox" className="cb" checked={creating.forever} onChange={(e) => setCreating({ ...creating, forever: e.target.checked })} /> <span>Vô thời hạn</span></label>
          {!creating.forever && <input id="pl-k-until" className="input" type="datetime-local" value={creating.until} onChange={(e) => setCreating({ ...creating, until: e.target.value })} />}
        </Fld>
        {dlgErr && <div className="banner err" role="alert"><Icon name="alert" /> {dlgErr}</div>}
        <div className="dlg-actions">
          <button type="button" className="btn ghost" disabled={!!busy} onClick={() => setCreating(null)}>Hủy</button>
          <button type="button" className="btn primary" disabled={!!busy} onClick={createKey}>{busy === "key-new" ? <span className="spinner" /> : <Icon name="key" size={16} />} Tạo khóa</button>
        </div>
      </Dialog>}
      {newKey && <Dialog title="Khóa ký mới — chỉ hiển thị một lần" dismissable={false} onClose={() => setNewKey(null)}>
        <div className="banner warn strong"><Icon name="alert" /> <span>Sao chép và trao khóa cho bên gửi qua kênh an toàn. Sau khi đóng hộp thoại, không thể xem lại khóa này; nếu mất, hãy tạo khóa mới và thu hồi khóa cũ.</span></div>
        <p>Khóa “{newKey.label}” · dấu vân tay <span className="mono">{newKey.fingerprint}</span></p>
        <div className="pl-inline">
          <input className="input mono" readOnly value={newKey.secret} aria-label="Khóa ký mới" onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className="btn" onClick={async () => { await copyText(newKey.secret); setKeyCopied(true); }}>
            <Icon name={keyCopied ? "check" : "file"} size={16} /> {keyCopied ? "Đã sao chép" : "Sao chép"}</button>
        </div>
        <div className="dlg-actions"><button type="button" className="btn primary" onClick={() => { setNewKey(null); setKeyCopied(false); }}>Tôi đã lưu khóa, đóng</button></div>
      </Dialog>}
      {editing && <Dialog title={`Đổi thời hạn khóa “${editing.key.label}”`} onClose={() => !busy && setEditing(null)}>
        <p className="small muted">Hiệu lực từ {fmtDateTime(editing.key.valid_from)}. Hiệu lực đến phải sau thời điểm này.</p>
        <label className="sv-confirm"><input type="checkbox" className="cb" checked={editing.forever} onChange={(e) => setEditing({ ...editing, forever: e.target.checked })} /> <span>Vô thời hạn</span></label>
        {!editing.forever && <Fld label="Hiệu lực đến" htmlFor="pl-k-edit">
          <input id="pl-k-edit" className="input" type="datetime-local" value={editing.until} onChange={(e) => setEditing({ ...editing, until: e.target.value })} />
        </Fld>}
        {dlgErr && <div className="banner err" role="alert"><Icon name="alert" /> {dlgErr}</div>}
        <div className="dlg-actions">
          <button type="button" className="btn ghost" disabled={!!busy} onClick={() => setEditing(null)}>Hủy</button>
          <button type="button" className="btn primary" disabled={!!busy} onClick={saveValidity}>{busy === "key-edit" ? <span className="spinner" /> : <Icon name="check" size={16} />} Lưu thời hạn</button>
        </div>
      </Dialog>}
      {revoking && <Dialog title={`Thu hồi khóa “${revoking.label}”?`} onClose={() => !busy && setRevoking(null)}>
        <p>Sự kiện ký bằng khóa này (dấu vân tay <span className="mono">{revoking.fingerprint}</span>) sẽ bị từ chối ngay. Thao tác không hoàn tác được.
          {validKeys <= 1 && revoking.state === "valid" && <> <b>Đây là khóa đang hiệu lực cuối cùng</b>: bên gửi sẽ không gửi được cho đến khi có khóa mới.</>}</p>
        {dlgErr && <div className="banner err" role="alert"><Icon name="alert" /> {dlgErr}</div>}
        <div className="dlg-actions">
          <button type="button" className="btn ghost" disabled={!!busy} onClick={() => setRevoking(null)}>Giữ khóa</button>
          <button type="button" className="btn danger" disabled={!!busy} onClick={revokeKey}>{busy === "key-revoke" ? <span className="spinner" /> : <Icon name="x" size={16} />} Thu hồi</button>
        </div>
      </Dialog>}
    </section>
  );
}
