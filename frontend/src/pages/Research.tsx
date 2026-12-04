import { useEffect, useMemo, useState } from "react";
import { get, post } from "../api";
import { useApp } from "../AppContext";
import Select from "../components/fields/Select";
import Icon from "../components/Icon";
import ExperimentAdmin from "../components/ExperimentAdmin";

const MODES = [
  { m: "A", t: "Thủ công", d: "Tự thực hiện, không có hỗ trợ từ hệ thống.", icon: "file" },
  { m: "B", t: "RAG hỗ trợ", d: "Tra cứu tài liệu; người dùng tự mở/điền.", icon: "db" },
  { m: "C", t: "AI Agent", d: "Tự chọn công cụ, mở/điền sau kiểm tra.", icon: "bot" },
];
const DEC: Record<string, { t: string; tone: string }> = {
  TOOL_EXECUTED: { t: "Đã thực thi", tone: "ok" }, TOOL_BLOCKED: { t: "Bị chặn", tone: "err" }, ACCESS_DENIED: { t: "Bị chặn", tone: "err" },
  UI_COMMAND: { t: "Lệnh mở bản nháp", tone: "info" }, UI_ACK: { t: "Phản hồi giao diện", tone: "info" }, UI_PRESENTATION: { t: "Trình bày UI", tone: "plain" },
  GATE_DECISION: { t: "Quyết định gate", tone: "plain" }, HARNESS_TURN: { t: "Lượt Harness", tone: "plain" }, LLM_CALL: { t: "Gọi LLM", tone: "plain" },
};

export default function Research() {
  const { mode, setMode, resetChat } = useApp();
  const [ev, setEv] = useState<any[] | null>(null);
  const [sel, setSel] = useState<any>(null);
  const [filter, setFilter] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => get<any[]>("/api/research/events?limit=400").then(setEv);
  useEffect(() => { load(); }, []);
  const stats = useMemo(() => {
    const xs = ev ?? [];
    return { total: xs.length, ok: xs.filter((e) => e.event_type === "TOOL_EXECUTED").length,
      blocked: xs.filter((e) => ["TOOL_BLOCKED", "ACCESS_DENIED", "SUBMIT_BLOCKED"].includes(e.event_type)).length,
      unclear: xs.filter((e) => e.event_type === "GATE_DECISION" && ["NEEDS_INFO", "NEEDS_REVIEW"].includes(e.decision)).length };
  }, [ev]);
  const backendMs = (ev ?? []).filter((e) => ["TURN_COMPLETED", "HARNESS_TURN"].includes(e.event_type)).map((e) => e.latency_ms ?? 0);
  const uiMs = (ev ?? []).filter((e) => e.event_type === "UI_PRESENTATION").map((e) => e.latency_ms ?? 0);
  const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);
  const rows = (ev ?? []).filter((e) => !filter || e.event_type === filter);
  return (
    <div className="page">
      <header className="page-head col"><h1 tabIndex={-1}>Nghiên cứu và nhật ký</h1><p className="sub">Theo dõi thực thi và thực nghiệm đối chứng</p></header>
      <ExperimentAdmin />
      <section className="card">
        <h3>Chế độ cho phiên mới</h3>
        <div className="mode-cards" role="radiogroup">{MODES.map((x) => (
          <label key={x.m} className={`mode-card ${mode === x.m ? "on" : ""}`}>
            <input type="radio" name="mode" checked={mode === x.m} onChange={() => { setMode(x.m); resetChat(); }} />
            <Icon name={x.icon} size={26} /><span><b>{x.m} · {x.t}</b><small>{x.d}</small></span></label>))}</div>
        <p className="small muted">C0 (bỏ gate động) chỉ chạy qua bộ đánh giá trong sandbox, không chọn được ở đây.</p>
      </section>
      <div className="stats four stagger">
        <div className="card stat"><span className="stat-icon blue"><Icon name="file" /></span><div><small>Tổng sự kiện</small><b>{stats.total}</b></div></div>
        <div className="card stat"><span className="stat-icon teal"><Icon name="check" /></span><div><small>Công cụ đã thực thi</small><b>{stats.ok}</b></div></div>
        <div className="card stat"><span className="stat-icon red"><Icon name="x" /></span><div><small>Bị chặn</small><b>{stats.blocked}</b></div></div>
        <div className="card stat"><span className="stat-icon amber"><Icon name="alert" /></span><div><small>Cần làm rõ / xem xét</small><b>{stats.unclear}</b></div></div>
      </div>
      <section className="card">
        <div className="card-head"><h3>Nhật ký thực thi</h3><span className="grow" />
          <Select size="sm" value={filter} onChange={(e) => setFilter(e.target.value)} ariaLabel="Lọc loại sự kiện"
            options={[{ value: "", label: "Mọi sự kiện" }, ...Object.keys(DEC).map((k) => ({ value: k, label: k }))]} />
          <a className="btn sm" href="/api/research/export.csv" target="_blank" rel="noreferrer"><Icon name="download" /> Xuất CSV</a>
          <button className="btn sm" onClick={load}><Icon name="refresh" /> Tải lại</button>
          <button className="btn sm danger-outline" disabled={busy} onClick={async () => { setBusy(true); const r = await post("/api/research/reset", {}, {}).catch((e) => ({ error: e.message })); setBusy(false); setMsg(r.error ? `Lỗi: ${r.error}` : "Đã đặt lại dữ liệu demo. Cần đăng nhập lại."); }}><Icon name="trash" /> Đặt lại dữ liệu</button>
        </div>
        <p className="small muted">Thời gian xử lý backend/LLM TB {avg(backendMs) ?? "—"} ms/lượt · thời gian trình bày UI (animation) TB {avg(uiMs) ?? "—"} ms/lượt — hai số đo tách riêng, không cộng vào nhau.</p>
        {msg && <div className="banner info">{msg}</div>}
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Thời điểm</th><th>Chế độ</th><th>Sự kiện</th><th>Công cụ</th><th>Quyết định</th><th>Hồ sơ</th><th>Thời gian</th></tr></thead>
          <tbody>{rows.map((e) => (
            <tr key={e.id} className={`clickable ${sel?.id === e.id ? "selected" : ""}`} onClick={() => setSel(e)}>
              <td>{new Date(e.at).toLocaleTimeString("vi-VN", { hour12: false })}</td><td>{e.mode ?? "—"}</td>
              <td><span className={`chip chip-${DEC[e.event_type]?.tone ?? "plain"}`}>{DEC[e.event_type]?.t ?? e.event_type}</span></td>
              <td>{e.tool ?? "—"}</td><td>{e.decision ?? e.error_code ?? "—"}</td><td>{e.request_id ?? "—"}</td><td>{e.latency_ms != null ? `${e.latency_ms} ms` : "—"}</td></tr>))}</tbody></table></div>
      </section>
      <div className={`expand ${sel ? "open" : ""}`}><div>{sel && (
        <section className="card fade-in" key={sel.id}>
          <h3>Chi tiết sự kiện #{sel.id}</h3>
          <dl className="kv">{Object.entries(sel).filter(([, v]) => v !== null && v !== "").map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="mono small">{String(v)}</dd></div>)}</dl>
        </section>)}</div></div>
    </div>
  );
}
