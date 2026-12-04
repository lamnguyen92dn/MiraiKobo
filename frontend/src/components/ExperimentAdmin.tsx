import { useEffect, useState } from "react";
import { get, patch, post } from "../api";
import Select from "./fields/Select";
import Icon from "./Icon";

const CONDS: Record<string, { value: string; label: string }[]> = {
  user_study: [{ value: "A", label: "A · tự làm" }, { value: "B", label: "B · trợ lý tra cứu" }, { value: "C", label: "C · trợ lý lập nháp" }],
  rule_update: [{ value: "MANUAL", label: "Thủ công" }, { value: "ASSISTED", label: "Có trích rút LLM" }],
};
const ACCOUNTS: Record<string, string[]> = {
  user_study: ["nv.an", "nv.giang", "nv.dung", "nv.binh", "nv.em", "nv.cuong"], rule_update: ["cg.lan"],
};

/** Máy người điều phối (trang Nghiên cứu): tạo phiên, đổi điều kiện/nhiệm vụ giữa các khối, kết thúc, xuất CSV. */
export default function ExperimentAdmin() {
  const [rows, setRows] = useState<any[]>([]);
  const [kind, setKind] = useState("user_study");
  const [code, setCode] = useState("");
  const [cond, setCond] = useState("A");
  const [user, setUser] = useState("nv.an");
  const [task, setTask] = useState("T1");
  const [accept, setAccept] = useState("");
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(null);
  const load = () => get<any[]>("/api/experiment/sessions?open_only=true").then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); const t = window.setInterval(load, 5000); return () => window.clearInterval(t); }, []);
  const run = async (f: () => Promise<unknown>, ok: string) => {
    setMsg(null);
    try { await f(); setMsg({ tone: "ok", text: ok }); await load(); } catch (e: any) { setMsg({ tone: "warn", text: e.message }); }
  };
  return (
    <section className="card exp-admin" data-testid="experiment-admin">
      <div className="card-head"><h3>Phiên thực nghiệm</h3><span className="grow" />
        <a className="btn sm" href="/api/experiment/export.csv" target="_blank" rel="noreferrer"><Icon name="download" /> Xuất thời gian nhiệm vụ (CSV)</a></div>
      <p className="small muted">Đặt lại dữ liệu trước mỗi người tham gia, rồi tạo phiên cho tài khoản nhiệm vụ. Người tham gia đăng nhập tài khoản đó trên máy
        của họ; điều kiện và nhiệm vụ đổi từ đây, máy người tham gia tự cập nhật sau vài giây.</p>
      <div className="row">
        <label>Loại phiên<Select size="sm" value={kind} ariaLabel="Loại phiên" onChange={(e) => { setKind(e.target.value); setCond(CONDS[e.target.value][0].value); setUser(ACCOUNTS[e.target.value][0]); setTask(e.target.value === "user_study" ? "T1" : "X"); }}
          options={[{ value: "user_study", label: "Thực nghiệm người dùng" }, { value: "rule_update", label: "Cập nhật quy định" }]} /></label>
        <label>Mã người tham gia<input className="input-sm" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="P05" data-testid="exp-code" /></label>
        <label>Điều kiện<Select size="sm" value={cond} ariaLabel="Điều kiện" onChange={(e) => setCond(e.target.value)} options={CONDS[kind]} /></label>
        <label>Tài khoản nhiệm vụ<Select size="sm" value={user} ariaLabel="Tài khoản" onChange={(e) => setUser(e.target.value)} options={ACCOUNTS[kind].map((u) => ({ value: u, label: u }))} /></label>
        <label>Nhiệm vụ<input className="input-sm" value={task} onChange={(e) => setTask(e.target.value.toUpperCase())} /></label>
        {kind === "rule_update" && <label>Tệp kiểm thử ẩn<input className="input-sm" style={{ width: 160 }} value={accept} onChange={(e) => setAccept(e.target.value)} placeholder="thay_doi_x.jsonl" /></label>}
        <button className="btn primary sm" data-testid="exp-create" onClick={() => run(() => post("/api/experiment/sessions",
          { kind, participant_code: code, condition: cond, username: user, task_code: task, acceptance_file: accept || null }), "Đã tạo phiên")}>
          <Icon name="play" /> Tạo phiên</button>
      </div>
      {msg && <div className={`banner ${msg.tone}`}>{msg.text}</div>}
      {rows.length > 0 && <div className="table-wrap"><table className="table">
        <thead><tr><th>Người tham gia</th><th>Tài khoản</th><th>Điều kiện</th><th>Nhiệm vụ</th><th>Trạng thái</th><th /></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id}>
            <td><b>{r.participant_code}</b><br /><small className="muted">{r.kind === "user_study" ? "người dùng" : "cập nhật quy định"}</small></td>
            <td>{r.username}</td>
            <td><Select size="sm" value={r.condition} ariaLabel="Đổi điều kiện" disabled={r.task_running}
              onChange={(e) => run(() => patch(`/api/experiment/sessions/${r.id}`, { condition: e.target.value }), `Đã chuyển ${r.participant_code} sang ${e.target.value}`)} options={CONDS[r.kind]} /></td>
            <td><input className="input-sm" defaultValue={r.task_code ?? ""} disabled={r.task_running} aria-label="Nhiệm vụ"
              onBlur={(e) => e.target.value.toUpperCase() !== (r.task_code ?? "") && run(() => patch(`/api/experiment/sessions/${r.id}`, { task_code: e.target.value.toUpperCase() }), "Đã đổi nhiệm vụ")} /></td>
            <td>{r.task_running ? <span className="chip chip-info">Đang làm {r.task_code}</span> : <span className="chip chip-plain">Chờ bắt đầu</span>}</td>
            <td className="nowrap">
              {r.task_running && <button className="btn sm" onClick={() => run(() => post(`/api/experiment/sessions/${r.id}/abandon`), "Đã đánh dấu bỏ dở")}>Bỏ dở</button>}
              <button className="btn sm danger-outline" onClick={() => run(() => post(`/api/experiment/sessions/${r.id}/end`), "Đã kết thúc phiên")}>Kết thúc phiên</button></td>
          </tr>))}</tbody></table></div>}
    </section>
  );
}
