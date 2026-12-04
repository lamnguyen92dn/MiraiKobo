import { useEffect, useState } from "react";
import { get, patch, post } from "../api";
import { useApp } from "../AppContext";
import { useAgent } from "../agent/AgentDirector";
import Icon from "../components/Icon";
import RuleUpdate from "../components/RuleUpdate";

const REVIEW: Record<string, { t: string; tone: string }> = {
  pending_business_review: { t: "Chưa thẩm định", tone: "plain" }, needs_review: { t: "Cần xem lại", tone: "warn" },
  reviewed_by_student_pending_effectivity: { t: "Đã thẩm định · chờ hiệu lực", tone: "warn" },
  approved_pending_effectivity: { t: "Đã duyệt · chờ xác minh hiệu lực", tone: "warn" }, approved: { t: "Đã duyệt", tone: "ok" }, rejected: { t: "Từ chối", tone: "err" },
};

export default function Expert() {
  const { caps, experiment } = useApp();
  const { goTo } = useAgent();
  const verifyScreen = caps?.screens.find((s) => s.ui_key === "SOURCE_VERIFY" && s.available);
  const [list, setList] = useState<any[] | null>(null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<any>(null);
  const [body, setBody] = useState("");
  const [test, setTest] = useState<any>(null);
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(null);
  const [busy, setBusy] = useState("");
  const [rs, setRs] = useState<any[] | null>(null);
  const [showRs, setShowRs] = useState(false);
  const load = () => get<any[]>("/api/expert/candidates").then(setList);
  useEffect(() => { load().then(() => {}); get<any[]>("/api/expert/rulesets").then(setRs); }, []);
  useEffect(() => { if (list && !sel && list[0]) open(list[0].id); }, [list]); // eslint-disable-line react-hooks/exhaustive-deps
  // Đang trong phiên thí nghiệm cập nhật quy định: mở sẵn bảng bộ quy tắc (có khối cập nhật) để người làm không phải tìm.
  useEffect(() => { if (experiment?.kind === "rule_update") setShowRs(true); }, [experiment?.kind]);
  async function open(id: string) {
    const c = await get(`/api/expert/candidates/${id}`);
    setSel(c); setBody(JSON.stringify(c.edited_body ?? c.proposed_body, null, 2)); setTest(c.last_test_result); setMsg(null);
  }
  async function act(name: string, fn: () => Promise<void>, ok: string) {
    setBusy(name); setMsg(null);
    try { await fn(); setMsg({ tone: "ok", text: ok }); } catch (e: any) { setMsg({ tone: "err", text: e.message }); } finally { setBusy(""); }
  }
  const jsonOk = (() => { try { JSON.parse(body); return true; } catch { return false; } })();
  const shown = (list ?? []).filter((c) => !q || c.id.toLowerCase().includes(q.toLowerCase()) || c.rule_kind.includes(q));
  return (
    <div className="page">
      <header className="page-head"><h1 tabIndex={-1}>Thẩm định quy tắc nghiệp vụ</h1><span className="grow" />
        <button className="btn" onClick={() => setShowRs((s) => !s)} aria-expanded={showRs}><Icon name="book" /> Bộ quy tắc</button></header>
      {sel?.document && (sel.document.valid_from
        ? <div className="banner info"><Icon name="info" /> Nguồn đã xác minh, hiệu lực từ {String(sel.document.valid_from).split("-").reverse().join("/")}. Quy tắc duyệt xong ở trạng thái "Đã duyệt"; bộ quy tắc kiểm tra hồ sơ không tự đổi theo.</div>
        : <div className="banner warn strong"><Icon name="alert" /> <span>Nội quy 6395 chưa xác minh ngày hiệu lực. Duyệt quy tắc chưa đồng nghĩa kích hoạt.{verifyScreen && <> <button className="link" onClick={() => goTo(verifyScreen.route)}>Xác minh hiệu lực</button></>}</span></div>)}
      <div className={`expand ${showRs ? "open" : ""}`}><div>
        <RuleUpdate onActivated={() => get<any[]>("/api/expert/rulesets").then(setRs)} />
        <section className="card"><h3>Bộ quy tắc</h3>
          <div className="table-wrap"><table className="table table-min"><thead><tr><th>Phiên bản</th><th>Trạng thái</th><th>Ghi chú</th><th /></tr></thead><tbody>
            {(rs ?? []).map((r) => <tr key={r.id}><td>Phiên bản {r.version}</td><td><span className={`chip chip-${r.status === "active" ? "ok" : "plain"}`}>{r.status}</span></td><td className="small">{r.assumptions}</td>
              <td>{r.status !== "active" && r.kind === "demo_snapshot" && <button className="btn sm" disabled={!!busy}
                onClick={() => act("rs", async () => { const x = await post(`/api/expert/rulesets/${r.id}/activate`, { note: "thí nghiệm cập nhật" }); setRs(await get("/api/expert/rulesets")); setMsg({ tone: "ok", text: `Đã kích hoạt; ${x.invalidated_validated_requests} hồ sơ cần kiểm tra lại` }); }, "Đã kích hoạt")}>Kích hoạt</button>}</td></tr>)}
          </tbody></table></div></section></div></div>
      <div className="expert-grid">
        <section className="card">
          <h3>Quy tắc ứng viên</h3>
          <label className="search"><Icon name="search" /><input className="input" placeholder="Tìm theo tên quy tắc…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm quy tắc" /></label>
          <ul className="mlist">{shown.map((c) => <li key={c.id}><button className={sel?.id === c.id ? "on" : ""} onClick={() => open(c.id)}>
            <span className="ml-body"><b>{c.id.replace("EVNCPC-6395-", "")}</b><small>{c.rule_kind}</small></span>
            <span className={`chip chip-${REVIEW[c.review_status]?.tone ?? "plain"}`}>{REVIEW[c.review_status]?.t ?? c.review_status}</span></button></li>)}</ul>
        </section>
        <div className="expert-detail">
        <section className="card">
          <h3>Nguồn đối chiếu</h3>
          {sel?.chunks.map((ch: any) => (
            <article key={ch.id} className="source-doc fade-in">
              <header><Icon name="file" size={22} /><div><b>QĐ 6395/QĐ-EVNCPC · Trang PDF {ch.pdf_page}</b><small>{ch.heading}</small></div></header>
              <p className="hl">{ch.text_verified}</p>
              <p className="small muted"><Icon name="info" size={14} /> Đoạn đã đối chiếu PDF ({ch.verification}); hiệu lực nguồn: {sel.document.effective_date_status}</p>
            </article>
          ))}
        </section>
        <section className="card">
          <h3>Quy tắc đề xuất {sel && <span className={`chip chip-${REVIEW[sel.review_status]?.tone ?? "plain"}`}>{REVIEW[sel.review_status]?.t ?? sel.review_status}</span>}</h3>
          <p className="small muted">Đây là đề xuất từ hệ thống, không phải văn bản pháp lý.</p>
          <label className="af-label" htmlFor="rule-body">Nội dung quy tắc (JSON)</label>
          <textarea id="rule-body" className={`input mono ${jsonOk ? "" : "invalid"}`} rows={11} value={body} onChange={(e) => setBody(e.target.value)} aria-invalid={!jsonOk} />
          {!jsonOk && <div className="field-error">JSON không hợp lệ</div>}
          {sel?.review_note && <p className="small muted">Ghi chú thẩm định: {sel.review_note}</p>}
          <h4>Kiểm thử quy tắc <small className="muted">ca kiểm thử</small></h4>
          {!test ? <p className="muted small">Chưa chạy kiểm thử.</p> : (
            <ul className="test-list fade-in" key={test.at}>{test.results.map((t: any) => <li key={t.name}><span><b>{t.name}</b><small>kỳ vọng {JSON.stringify(t.expect)} · được {JSON.stringify(t.got)}</small></span>
              <span className={`chip chip-${t.pass ? "ok" : "err"}`}><Icon name={t.pass ? "check" : "x"} size={12} /> {t.pass ? "Đạt" : "Không đạt"}</span></li>)}</ul>
          )}
        </section>
        </div>
      </div>
      {msg && <div className={`banner ${msg.tone}`} role="status">{msg.text}</div>}
      <div className="actions-bar end">
        <button className="btn" disabled={!sel || !jsonOk || !!busy} onClick={() => act("save", async () => { await patch(`/api/expert/candidates/${sel.id}`, { edited_body: JSON.parse(body), note: "sửa trên màn hình" }); await open(sel.id); }, "Đã lưu bản sửa (cần kiểm thử lại)")}><Icon name="file" /> Lưu bản sửa</button>
        <button className="btn" disabled={!sel || !!busy} onClick={() => act("test", async () => setTest(await post(`/api/expert/candidates/${sel.id}/test`)), "Đã chạy kiểm thử")}>{busy === "test" ? <span className="spinner" /> : <Icon name="play" />} Kiểm thử</button>
        <button className="btn primary" disabled={!sel || !!busy} onClick={() => act("approve", async () => { await post(`/api/expert/candidates/${sel.id}/review`, { decision: "approve" }); await open(sel.id); await load(); }, sel?.document?.valid_from ? "Đã duyệt thẩm định" : "Đã duyệt thẩm định — vẫn chưa kích hoạt vì nguồn chưa xác minh hiệu lực")}><Icon name="check" /> Duyệt thẩm định</button>
        <button className="btn" disabled={!sel || !!busy} onClick={() => act("nr", async () => { await post(`/api/expert/candidates/${sel.id}/review`, { decision: "needs_review" }); await open(sel.id); await load(); }, "Đã đánh dấu cần xem lại")}>Cần xem lại</button>
      </div>
    </div>
  );
}
