import { useEffect, useState } from "react";
import { get, post } from "../api";
import { useApp } from "../AppContext";
import ApproverNotes, { attentionOf } from "../components/ApproverNotes";
import Icon from "../components/Icon";
import { READINESS } from "../components/ValidationPanel";
import { ACTIONS, fmtDate, fmtDateTime, LEAVE_LABEL, STATUS, sysCode } from "../labels";
import type { Req } from "../types";

export default function Approvals() {
  const [tab, setTab] = useState<"wait" | "done">("wait");
  const [rows, setRows] = useState<Req[] | null>(null);
  const [done, setDone] = useState<any[] | null>(null);
  const [sel, setSel] = useState<any>(null);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(null);
  const [busy, setBusy] = useState("");
  const { setCurrentScreen } = useApp();
  const load = async () => {
    const [a, b] = await Promise.all([get<Req[]>("/api/approvals"), get<any[]>("/api/approvals/history").catch(() => [])]);
    setRows(a); setDone(b);
    return a;
  };
  useEffect(() => { setCurrentScreen("APPROVALS"); load().then((a) => setSel(a[0] ?? null)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  async function decide(decision: string) {
    if (!sel) return;
    if (decision !== "APPROVE" && !reason.trim()) { setMsg({ tone: "err", text: "Cần nhập ý kiến khi trả bổ sung hoặc từ chối." }); return; }
    setBusy(decision); setMsg(null);
    try {
      const r = await post<Req>(`/api/approvals/${sel.id}/decide`, { decision, reason, expected_version: sel.version });
      setMsg({ tone: "ok", text: `${decision === "APPROVE" ? "Đã phê duyệt" : decision === "RETURN" ? "Đã trả bổ sung" : "Đã từ chối"} ${r.code} · trạng thái mới: ${STATUS[r.status]?.text ?? r.status}` });
      setReason("");
      const a = await load();
      const still = a.find((x) => x.id === sel.id);
      if (still) setSel(still); // nhiều bước: vẫn chờ bước sau
      else { setTab("done"); setSel({ ...sel, ...r, owner_name: sel.owner_name }); } // đã xử lý: giữ trong tầm nhìn
    } catch (e: any) { setMsg({ tone: "err", text: e.message }); }
    finally { setBusy(""); }
  }
  const list = tab === "wait" ? rows : done;
  const v = sel?.last_validation;
  const route = (sel?.route ?? []) as any[];
  return (
    <div className="page">
      <header className="page-head col"><h1 tabIndex={-1}>Hồ sơ chờ phê duyệt</h1><p className="sub">Quyết định thuộc người có thẩm quyền</p></header>
      {msg && <div className={`banner ${msg.tone} fade-in`} role="status">{msg.text}</div>}
      <div className="master-detail">
        <section className="card master">
          <div className="tabs" role="tablist">
            <button role="tab" aria-selected={tab === "wait"} className={tab === "wait" ? "on" : ""} onClick={() => setTab("wait")}>Chờ duyệt ({rows?.length ?? 0})</button>
            <button role="tab" aria-selected={tab === "done"} className={tab === "done" ? "on" : ""} onClick={() => setTab("done")}>Đã xử lý ({done?.length ?? 0})</button>
          </div>
          {list === null ? <p className="muted pad">Đang tải…</p> : list.length === 0 ? (
            <div className="empty"><Icon name="checkCircle" size={22} /><div><b>{tab === "wait" ? "Không còn hồ sơ chờ duyệt" : "Chưa xử lý hồ sơ nào"}</b>
              <small>{tab === "wait" ? "Hồ sơ mới được gửi đến bạn sẽ hiện ở đây." : "Hồ sơ bạn đã duyệt, trả lại hoặc từ chối sẽ hiện ở đây."}</small></div></div>
          ) : (
            <ul className="mlist">{list.map((r: any) => (
              <li key={r.id}><button className={sel?.id === r.id ? "on" : ""} onClick={() => { setSel(r); setMsg(null); }}>
                <span className="ml-icon"><Icon name={r.procedure === "leave" ? "calendar" : "key"} /></span>
                <span className="ml-body"><b>{r.code}</b><small>{r.owner_name}</small>
                  <small className="muted">{r.procedure === "leave" ? `${LEAVE_LABEL[r.data.leave_type] ?? ""} ${fmtDate(r.data.start_date)}–${fmtDate(r.data.end_date)}` : `${ACTIONS[r.data.action]} ${sysCode(r.data.system_id)}`}</small>
                  {attentionOf(r.last_validation).length > 0 && <small className="warn-text"><Icon name="info" size={12} /> {attentionOf(r.last_validation).length} lưu ý cho người duyệt</small>}</span>
                <span className={`chip chip-${STATUS[r.status]?.tone}`}>{tab === "done" ? (r.my_decision === "APPROVE" ? "Đã duyệt" : r.my_decision === "RETURN" ? "Trả bổ sung" : "Từ chối") : STATUS[r.status]?.text}</span>
              </button></li>))}</ul>
          )}
        </section>
        <section className="card detail">
          {!sel ? <div className="empty"><Icon name="file" size={22} /><div><b>Chưa chọn hồ sơ</b><small>{list?.length ? "Chọn một hồ sơ trong danh sách để xem chi tiết và quyết định." : "Khi có hồ sơ, chi tiết và các nút quyết định hiện ở đây."}</small></div></div> : (
            <div key={sel.id} className="fade-in">
              <div className="card-head"><div><h2>{sel.code} <span className={`chip chip-${STATUS[sel.status]?.tone}`}>{STATUS[sel.status]?.text}</span></h2>
                <p className="sub">{sel.procedure === "leave" ? "Nghỉ phép" : "Đề nghị quyền truy cập"}</p></div>
                <small className="muted">Ngày gửi: {fmtDateTime(sel.submitted_at)}</small></div>
              <div className="sub-card"><h4>Thông tin hồ sơ</h4>
                <dl className="kv">
                  <div><dt>Người đề nghị</dt><dd><b>{sel.owner_name}</b></dd></div>
                  {sel.procedure === "leave" ? <>
                    <div><dt>Loại nghỉ</dt><dd>{LEAVE_LABEL[sel.data.leave_type]}</dd></div>
                    <div><dt>Thời gian</dt><dd>{fmtDate(sel.data.start_date)} – {fmtDate(sel.data.end_date)}</dd></div>
                    <div><dt>Thời lượng</dt><dd>{v?.computed?.working_days ?? "—"} ngày làm việc</dd></div>
                    <div><dt>Lý do</dt><dd>{sel.data.reason ?? "—"}</dd></div>
                  </> : <>
                    <div><dt>Thao tác</dt><dd>{ACTIONS[sel.data.action]}</dd></div>
                    <div><dt>Hệ thống / quyền</dt><dd>{v?.computed?.system_name} / {v?.computed?.role_name}</dd></div>
                    <div><dt>Mục đích</dt><dd>{sel.data.purpose}</dd></div>
                    <div><dt>Thời hạn</dt><dd>{fmtDate(sel.data.valid_until) || "—"}</dd></div>
                  </>}
                </dl></div>
              {v && <div className="sub-card"><h4>Kết quả kiểm tra điều kiện <span className={`chip chip-${READINESS[v.readiness]?.tone}`}>{READINESS[v.readiness]?.text}</span></h4>
                <ul className="chk-list compact">
                  {Object.entries({ business_validation_passed: "Điều kiện nghiệp vụ", required_fields_complete: "Trường bắt buộc đầy đủ", approval_route_resolved: "Tuyến duyệt xác định" })
                    .map(([k, t]) => <li key={k} className={`chk ${v.computed?.facts?.[k] ? "chk-ok" : "chk-bad"}`}><span className="chk-icon"><Icon name={v.computed?.facts?.[k] ? "check" : "x"} size={14} /></span><span>{t}</span></li>)}
                </ul>
                <ApproverNotes v={v} audience="approver" /></div>}
              {route.length > 0 && <div className="sub-card"><h4>Luồng phê duyệt</h4>
                <ol className="steps">
                  <li className="done"><span /> Nhân viên đã gửi<small>{fmtDateTime(sel.submitted_at)}</small></li>
                  {route.map((s) => <li key={s.step} className={sel.status === "UNDER_REVIEW" && s.step === sel.route_step ? "current" : s.step < sel.route_step || ["APPROVED", "APPLIED_SIMULATED"].includes(sel.status) ? "done" : ""}>
                    <span /> {s.label ?? "Người duyệt"}<small>{s.approver_name}</small></li>)}
                  <li className={["APPROVED", "APPLIED_SIMULATED"].includes(sel.status) ? "done" : ""}><span /> Hoàn tất</li>
                </ol></div>}
              {tab === "wait" && sel.status === "UNDER_REVIEW" && <>
                <label className="af-label" htmlFor="op-reason">Ý kiến xử lý</label>
                <textarea id="op-reason" className="input" rows={3} maxLength={500} placeholder="Bắt buộc khi trả bổ sung hoặc từ chối" value={reason} onChange={(e) => setReason(e.target.value)} />
                <div className="counter right">{reason.length}/500</div>
                <div className="actions-bar">
                  <button className="btn primary" disabled={!!busy} onClick={() => decide("APPROVE")}>{busy === "APPROVE" ? <span className="spinner" /> : <Icon name="check" />} Phê duyệt</button>
                  <button className="btn warn-outline" disabled={!!busy} onClick={() => decide("RETURN")}><Icon name="refresh" /> Trả bổ sung</button>
                  <button className="btn danger-outline" disabled={!!busy} onClick={() => decide("REJECT")}><Icon name="x" /> Từ chối</button>
                </div>
              </>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
