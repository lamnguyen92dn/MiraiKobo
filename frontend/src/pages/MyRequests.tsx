import { useEffect, useMemo, useState } from "react";
import { get } from "../api";
import { useApp } from "../AppContext";
import { useAgent } from "../agent/AgentDirector";
import Select from "../components/fields/Select";
import ApproverNotes from "../components/ApproverNotes";
import Icon from "../components/Icon";
import WithdrawDialog, { WITHDRAWABLE } from "../components/WithdrawDialog";
import { ACTIONS, fmtDate, fmtDateTime, LEAVE_LABEL, STATUS, sysCode } from "../labels";
import type { Req } from "../types";

const TABS = [
  { k: "all", t: "Tất cả", f: (_: Req) => true },
  { k: "draft", t: "Bản nháp", f: (r: Req) => ["DRAFT", "VALIDATED", "RETURNED"].includes(r.status) },
  { k: "wait", t: "Chờ duyệt", f: (r: Req) => ["SUBMITTED", "UNDER_REVIEW"].includes(r.status) },
  { k: "done", t: "Đã hoàn tất", f: (r: Req) => ["APPROVED", "REJECTED", "APPLIED_SIMULATED", "CANCELLED"].includes(r.status) },
];
const STEP_LABEL: Record<string, string> = { DRAFT: "Tạo/sửa bản nháp", VALIDATED: "Đạt kiểm tra", SUBMITTED: "Đã gửi", UNDER_REVIEW: "Chờ người duyệt",
  RETURNED: "Trả bổ sung", APPROVED: "Đã duyệt", REJECTED: "Từ chối", CANCELLED: "Đã hủy", APPLIED_SIMULATED: "Đã áp dụng" };

export default function MyRequests() {
  const [rows, setRows] = useState<Req[] | null>(null);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [proc, setProc] = useState("");
  const [sel, setSel] = useState<Req | null>(null);
  const [hist, setHist] = useState<any[] | null>(null);
  const [wd, setWd] = useState<Req | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { setCurrentScreen } = useApp();
  const { goTo } = useAgent();
  useEffect(() => { setCurrentScreen("MY_REQUESTS"); get<Req[]>("/api/requests").then(setRows).catch(() => setRows([])); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const list = useMemo(() => (rows ?? []).filter(TABS.find((t) => t.k === tab)!.f)
    .filter((r) => !proc || r.procedure === proc)
    .filter((r) => !q || `${r.code ?? r.id} ${JSON.stringify(r.data)}`.toLowerCase().includes(q.toLowerCase())), [rows, tab, q, proc]);
  async function open(r: Req) { setSel(r); setHist(null); setHist(await get(`/api/requests/${r.id}/history`)); }
  const reload = () => get<Req[]>("/api/requests").then(setRows).catch(() => {});
  async function withdrawn(r: Req) {
    setWd(null); setNotice(`Đã hủy yêu cầu ${r.code ?? r.id}.`);
    await reload();
    if (sel?.id === r.id) open(r);
  }
  const go = (r: Req) => goTo(r.procedure === "leave" ? "/nghi-phep/dang-ky" : "/quyen-truy-cap/de-nghi", { state: { draftId: r.id } });
  const content = (r: Req) => r.procedure === "leave" ? `${fmtDate(r.data.start_date)} – ${fmtDate(r.data.end_date)}` : `${ACTIONS[r.data.action] ?? ""} ${sysCode(r.data.system_id)}/${r.data.role_id ?? r.data.from_role_id ?? ""}`;
  return (
    <div className="page">
      <header className="page-head col"><h1 tabIndex={-1}>Hồ sơ của tôi</h1><p className="sub">Theo dõi hồ sơ và lịch sử xử lý</p></header>
      <div className="tabs" role="tablist">
        {TABS.map((t) => <button key={t.k} role="tab" aria-selected={tab === t.k} className={tab === t.k ? "on" : ""} onClick={() => setTab(t.k)}>
          {t.t} ({(rows ?? []).filter(t.f).length})</button>)}
      </div>
      <div className="filters">
        <label className="search"><Icon name="search" /><input className="input" placeholder="Tìm theo mã hoặc nội dung" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm hồ sơ" /></label>
        <Select value={proc} onChange={(e) => setProc(e.target.value)} ariaLabel="Lọc thủ tục"
          options={[{ value: "", label: "Tất cả thủ tục" }, { value: "leave", label: "Nghỉ phép" }, { value: "access", label: "Quyền truy cập" }]} />
      </div>
      {notice && <div className="banner ok" role="status"><Icon name="check" /> {notice}</div>}
      <section className="card table-card">
        {rows === null ? <p className="muted pad">Đang tải…</p> : list.length === 0 ? <p className="muted pad">Không có hồ sơ phù hợp.</p> : (
          <div className="table-wrap"><table className="table stack">
            <thead><tr><th>Mã hồ sơ</th><th>Thủ tục</th><th>Nội dung</th><th>Trạng thái</th><th className="actions">Thao tác</th></tr></thead>
            <tbody key={tab + proc} className="fade-in">{list.map((r) => (
              <tr key={r.id} className={sel?.id === r.id ? "selected" : ""}>
                <td><button className="link strong" onClick={() => open(r)}>{r.code ?? r.id}</button></td>
                <td>{r.procedure === "leave" ? LEAVE_LABEL[r.data.leave_type] ?? "Nghỉ" : "Quyền truy cập"}</td>
                <td>{content(r)}</td>
                <td><span className={`chip chip-${STATUS[r.status]?.tone}`}>{STATUS[r.status]?.text ?? r.status}</span></td>
                <td className="actions"><div className="row-actions"><button className="btn sm" onClick={() => open(r)}>Xem</button>
                  {["DRAFT", "VALIDATED", "RETURNED"].includes(r.status) && <button className="btn sm outline" onClick={() => go(r)}>Tiếp tục</button>}
                  {WITHDRAWABLE.includes(r.status) && <button className="btn sm danger-outline" onClick={() => { setNotice(null); setWd(r); }}
                    data-testid={`withdraw-${r.code ?? r.id}`}>Hủy yêu cầu</button>}</div></td>
              </tr>))}</tbody></table></div>
        )}
      </section>
      {wd && <WithdrawDialog req={wd} onClose={() => { setWd(null); reload(); }} onDone={withdrawn} />}
      <div className={`expand ${sel ? "open" : ""}`}>
        <div>{sel && (
          <section className="card">
            <div className="card-head"><h3>{sel.code ?? sel.id} · Lịch sử xử lý</h3><span className="grow" />
              {WITHDRAWABLE.includes(sel.status) && <button className="btn sm danger-outline" onClick={() => setWd(sel)}>Hủy yêu cầu</button>}
              <button className="link" onClick={() => go(sel)}><Icon name="external" size={16} /> Mở hồ sơ</button></div>
            {hist === null ? <p className="muted">Đang tải lịch sử…</p> : (
              <ol className="timeline">{hist.map((h, i) => (
                <li key={i} className={i === hist.length - 1 ? "current" : "done"}><span className="tl-dot" /><b>{STEP_LABEL[h.to_status] ?? h.to_status}</b>
                  <small>{fmtDateTime(h.at)} · {h.actor_kind === "agent" ? "trợ lý" : h.actor_kind === "approver" ? "người duyệt" : h.actor_kind === "system" ? "hệ thống" : "bạn"}</small>
                  {h.note && <small className="muted">{h.note}</small>}</li>))}</ol>
            )}
            <dl className="info-grid">
              <div><dt>Mã hồ sơ</dt><dd>{sel.code ?? "—"}</dd></div>
              <div><dt>Thủ tục</dt><dd>{sel.procedure === "leave" ? "Nghỉ phép" : "Quyền truy cập"}</dd></div>
              <div><dt>Nội dung</dt><dd>{content(sel)}</dd></div>
              {sel.procedure === "leave" && <div><dt>Số ngày làm việc</dt><dd>{sel.last_validation?.computed?.working_days ?? "—"}</dd></div>}
              <div><dt>{sel.procedure === "leave" ? "Lý do" : "Mục đích"}</dt><dd>{sel.data.reason ?? sel.data.purpose ?? "—"}</dd></div>
            </dl>
            <ApproverNotes v={sel.last_validation} audience="owner" />
          </section>
        )}</div>
      </div>
    </div>
  );
}
