import { useEffect, useState } from "react";
import { get } from "../api";
import { useApp } from "../AppContext";
import { useAgent } from "../agent/AgentDirector";
import Icon from "../components/Icon";
import { fmtDate, greetName, LEAVE_LABEL, STATUS, sysCode } from "../labels";
import type { Req } from "../types";

const num = (x?: number | null) => (x == null ? "—" : Number.isInteger(x) ? String(x) : x.toLocaleString("vi-VN"));

export default function Dashboard() {
  const { user, setCurrentScreen, caps, serverDate } = useApp();
  const { goTo } = useAgent();
  const [reqs, setReqs] = useState<Req[] | null>(null);
  const [ctx, setCtx] = useState<any>(null);
  const [st, setSt] = useState<any>(null);
  const isEmp = user?.roles.includes("employee");
  useEffect(() => {
    setCurrentScreen("DASHBOARD");
    get("/api/system/status").then(setSt).catch(() => {});
    if (isEmp) { get<Req[]>("/api/requests").then(setReqs).catch(() => setReqs([])); get("/api/leave/context").then(setCtx).catch(() => {}); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const given = greetName(user?.full_name);
  const pending = reqs?.filter((r) => ["SUBMITTED", "UNDER_REVIEW"].includes(r.status)).length ?? 0;
  const drafts = reqs?.filter((r) => ["DRAFT", "VALIDATED", "RETURNED"].includes(r.status)).length ?? 0;
  const can = (route: string) => !!caps?.screens.some((x) => x.route === route && x.available);
  // Nơi xác minh: chỉ hiện nút khi catalog cho người dùng này màn hình xác minh (quyền rules.verify_source).
  const verifyScreen = caps?.screens.find((s) => s.ui_key === "SOURCE_VERIFY" && s.available);
  const t = ctx?.totals;
  const until = (ctx?.buckets ?? []).filter((b: any) => b.state === "usable" && b.remaining > 0).map((b: any) => b.valid_until).sort()[0];
  const usedPct = t && t.granted > 0 ? Math.min(100, ((t.used + t.reserved) / t.granted) * 100) : 0;
  const today = serverDate ? new Date(serverDate) : new Date();
  const dateText = today.toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
  const tech = user?.roles.some((r) => ["admin", "researcher"].includes(r));
  const shortcuts = [
    { route: "/nghi-phep/dang-ky", icon: "calendar", title: "Đăng ký nghỉ phép", text: "Phép năm, nghỉ việc riêng, nghỉ không lương" },
    { route: "/quyen-truy-cap/de-nghi", icon: "key", title: "Đề nghị quyền truy cập", text: "Cấp, thay đổi hoặc thu hồi quyền" },
  ].filter((x) => can(x.route));
  return (
    <div className="page">
      <header className="page-head col">
        <p className="eyebrow">{dateText.charAt(0).toUpperCase() + dateText.slice(1)}</p>
        <h1 tabIndex={-1}>Xin chào, {given}</h1>
      </header>
      {isEmp && (
        <div className="hero-stats stagger">
          <div className="big-stat" data-testid="dash-balance">
            <small>Phép năm còn lại</small>
            <div className="big-num">{num(ctx?.available_now_days ?? ctx?.annual_balance_days)}{ctx && <span>ngày</span>}</div>
            {t && <p className="big-sub">Định mức {num(t.granted)} · đã dùng {num(t.used)}{t.reserved ? ` · đang giữ chỗ ${num(t.reserved)}` : ""}{until ? ` · còn hạn đến ${fmtDate(until)}` : ""}</p>}
            <div className="meter" role="img" aria-label={`Đã dùng ${Math.round(usedPct)}% định mức`}><span style={{ width: `${usedPct}%` }} /></div>
          </div>
          <button type="button" className="mini-stat" onClick={() => goTo("/ho-so")}><small>Chờ phê duyệt</small><b>{reqs ? pending : "—"}</b><span>hồ sơ</span></button>
          <button type="button" className="mini-stat" onClick={() => goTo("/ho-so")}><small>Bản nháp</small><b>{reqs ? drafts : "—"}</b><span>hồ sơ chưa gửi</span></button>
        </div>
      )}
      {isEmp && (
        <section className="card table-card">
          <div className="card-head"><h3>Hồ sơ gần đây</h3>{can("/ho-so") && <button className="link" onClick={() => goTo("/ho-so")}>Xem tất cả <Icon name="chevron" size={14} /></button>}</div>
          {reqs === null ? <p className="muted pad">Đang tải…</p> : reqs.length === 0 ? (
            <div className="empty"><Icon name="folder" size={22} /><div><b>Bạn chưa có hồ sơ nào</b><small>Hãy nhờ trợ lý ở cột bên phải, hoặc chọn một thủ tục bên dưới.</small></div></div>
          ) : (
            <div className="table-wrap"><table className="table stack">
              <thead><tr><th>Mã hồ sơ</th><th>Loại hồ sơ</th><th>Nội dung</th><th>Trạng thái</th><th>Cập nhật</th></tr></thead>
              <tbody>{reqs.slice(0, 5).map((r) => (
                <tr key={r.id} className="clickable" onClick={() => goTo(r.procedure === "leave" ? "/nghi-phep/dang-ky" : "/quyen-truy-cap/de-nghi", { state: { draftId: r.id } })}>
                  <td><b className="code">{r.code ?? r.id}</b></td><td>{r.procedure === "leave" ? LEAVE_LABEL[r.data.leave_type] ?? "Nghỉ" : "Quyền truy cập"}</td>
                  <td>{r.procedure === "leave" ? `${fmtDate(r.data.start_date)} – ${fmtDate(r.data.end_date)}` : `${sysCode(r.data.system_id)} / ${r.data.role_id ?? r.data.from_role_id ?? ""}`}</td>
                  <td><span className={`chip chip-${STATUS[r.status]?.tone}`}>{STATUS[r.status]?.text ?? r.status}</span></td>
                  <td className="muted">{fmtDate((r as any).updated_at)}</td></tr>))}</tbody></table></div>
          )}
        </section>
      )}
      {shortcuts.length > 0 && (
        <div className="shortcuts stagger">
          {shortcuts.map((x) => (
            <button key={x.route} className="card shortcut" onClick={() => goTo(x.route)}><span className="sc-icon"><Icon name={x.icon} size={22} /></span>
              <div><b>{x.title}</b><small>{x.text}</small></div><span className="go"><Icon name="arrow" /></span></button>))}
        </div>
      )}
      <section className="card">
        <div className="card-head"><h3>Văn bản đang áp dụng</h3></div>
        {(st?.policy_documents ?? []).filter((d: any) => d.kind === "real_source").map((d: any) => {
          const e = d.effectivity;
          const tone = e?.state === "EFFECTIVE" ? "ok" : e?.state === "EXPIRED" ? "err" : "warn";
          const is6395 = d.id === "EVNCPC-6395-2024";
          return (
            <div className="source-row" key={d.id}>
              <div><b>{is6395 ? "Nội quy lao động (QĐ 6395/QĐ-EVNCPC)" : d.title}</b>
                <small>{is6395 ? "Thời giờ làm việc, nghỉ phép, nghỉ việc riêng." : "Trích phần chế độ ốm đau, dùng để tham khảo."}</small></div>
              <span className="src-side">
                <span className={`chip chip-${tone}`} data-testid={is6395 ? "source-effectivity" : `source-effectivity-${d.id}`}><Icon name={tone === "ok" ? "check" : "alert"} size={14} /> {e?.label ?? "…"}</span>
                {e?.state === "NEEDS_VERIFICATION" && (verifyScreen
                  ? <button className="link" onClick={() => goTo(verifyScreen.route)}>Xác minh <Icon name="chevron" size={14} /></button>
                  : <small className="muted">Chuyên gia quy định xác minh tại trang Hiệu lực nguồn</small>)}
              </span></div>
          );
        })}
      </section>
      {st && tech && <p className="small muted">Runtime trợ lý: {st.agent_runtime} · prompt {st.prompt_version} · LLM {st.llm.state} · Harness {st.harness.state}. {st.data_label}.</p>}
    </div>
  );
}
