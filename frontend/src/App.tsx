import { useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { get, post, setCsrf } from "./api";
import { useApp } from "./AppContext";
import { useAgent } from "./agent/AgentDirector";
import ChatPanel from "./components/ChatPanel";
import ExperimentBar from "./components/ExperimentBar";
import Icon from "./components/Icon";
import { UI_MODULES } from "./modules/registry";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";

const ROLE_LABEL: Record<string, string> = { admin: "Quản trị", employee: "Nhân viên", approver: "Phê duyệt", policy_expert: "Chuyên gia", researcher: "Nghiên cứu", provisioning_sim: "Dịch vụ áp dụng quyền" };

function useMedia(q: string) {
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => { const mq = window.matchMedia(q); const f = () => setM(mq.matches); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f); }, [q]);
  return m;
}

// Nhóm menu theo khai báo của module (menu.group trong catalog); nhóm lạ rơi về "Công việc".
const GROUPS: { id: string; label: string }[] = [{ id: "work", label: "Công việc" }, { id: "manage", label: "Quản trị" }];

function NavItem({ to, icon, text, active, uiKey, onGo }: { to: string; icon: string; text: string; active: boolean; uiKey?: string; onGo?: () => void }) {
  const { op, goTo } = useAgent();
  const target = !!op && ["preparing", "transitioning"].includes(op.phase) && op.screen === uiKey;
  return (
    <a href={to} className={`nav-item ${active ? "active" : ""} ${target ? "agent-target" : ""}`} aria-current={active ? "page" : undefined}
      onClick={(e) => { e.preventDefault(); onGo?.(); goTo(to); }}>
      <Icon name={icon} /> <span>{text}</span>{target && <span className="nav-hint" aria-hidden="true">Trợ lý đang mở</span>}
    </a>
  );
}

const REVISION_POLL_MS = 20_000;
const EXPERIMENT_POLL_MS = 4_000;

export default function App() {
  const { user, setUser, resetChat, setServerDate, caps, refreshCaps, clearCaps, addMessage, setMode, experiment, setExperiment } = useApp();
  const agent = useAgent();
  const loc = useLocation();
  const nav = useNavigate();
  const [ready, setReady] = useState(false);
  const [chatOpen, setChatOpen] = useState(() => typeof window === "undefined" || window.innerWidth > 1100);
  const [navOpen, setNavOpen] = useState(false);
  const narrow = useMedia("(max-width: 720px)");
  // Thu gọn bằng nút trong khung trợ lý: chuyển focus sang nút mở lại (khung đã ẩn, không để focus "mất").
  const fabRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!chatOpen && document.activeElement?.closest?.(".chat")) fabRef.current?.focus();
  }, [chatOpen]);
  const lastRev = useRef<string>("");
  useEffect(() => {
    get("/api/me").then((r) => { setCsrf(r.csrf_token); setUser(r.user); }).catch(() => {}).finally(() => setReady(true));
    get("/api/system/status").then((s) => setServerDate(s.server_time ?? "")).catch(() => {});
  }, [setUser, setServerDate]);
  // Projection quyền/catalog: tải khi đăng nhập, khi quay lại tab, và kiểm revision định kỳ (fallback khi chưa có kênh sự kiện).
  useEffect(() => {
    if (!user) { clearCaps(); return; }
    refreshCaps();
    const check = () => get("/api/capabilities/revision").then((r) => {
      const rev = `${r.catalog_revision}|${r.permission_revision}`;
      if (lastRev.current && rev !== lastRev.current) refreshCaps();
      lastRev.current = rev;
    }).catch((e) => { if (e?.status === 401) { agent.cancelAll("session_ended"); resetChat(); setUser(null); } });
    const t = window.setInterval(check, REVISION_POLL_MS);
    const onFocus = () => { check(); };
    window.addEventListener("focus", onFocus);
    check();
    return () => { window.clearInterval(t); window.removeEventListener("focus", onFocus); };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Phiên thực nghiệm: hỏi máy chủ định kỳ. Điều kiện do người điều phối đổi trên máy của họ; khi đổi, xóa hội thoại khối
  // trước và tải lại projection (máy chủ vẫn là nơi áp điều kiện, giao diện chỉ phản ánh).
  const lastCond = useRef<string>("");
  useEffect(() => {
    if (!user) { setExperiment(null); lastCond.current = ""; return; }
    const poll = () => get("/api/experiment/current").then((r) => {
      const s = r.session ?? null;
      setExperiment(s);
      const cond = s ? `${s.id}|${s.condition}` : "";
      if (cond !== lastCond.current) {
        if (s?.kind === "user_study") setMode(s.condition);
        if (lastCond.current || s) { agent.cancelAll("condition_changed"); resetChat(); refreshCaps(); }
        lastCond.current = cond;
      }
    }).catch(() => {});
    poll();
    const t = window.setInterval(poll, EXPERIMENT_POLL_MS);
    window.addEventListener("focus", poll);
    return () => { window.clearInterval(t); window.removeEventListener("focus", poll); };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Quyền bị thu hồi: đóng màn hình không còn được phép, dừng thao tác trợ lý đang chạy trên đó (backend vẫn là nơi chặn).
  useEffect(() => {
    if (!caps) return;
    lastRev.current = `${caps.catalog_revision}|${caps.permission_revision}`;
    const allowed = new Set(caps.screens.filter((x) => x.available).map((x) => x.route));
    const op = agent.op;
    if (op && !caps.screens.some((x) => x.ui_key === op.screen && x.available)) agent.cancelAll("permission_revoked");
    if (loc.pathname !== "/" && ![...allowed].some((r) => loc.pathname.startsWith(r))) {
      nav("/", { replace: true });
      addMessage({ role: "system_event", content: "Màn hình bạn đang mở không còn trong phạm vi quyền hiện tại nên đã được đóng." });
    }
  }, [caps]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return null;
  if (!user) return <Login />;
  const has = (r: string) => user.roles.includes(r);
  const roleText = ["admin", "provisioning_sim", "policy_expert", "researcher", "approver", "employee"].filter(has).map((r) => ROLE_LABEL[r])[0] ?? "";
  const initials = user.full_name.replace(/\s*\[.*\]$/, "").split(" ").filter(Boolean).slice(-2).map((x) => x[0]).join("").toUpperCase();
  // Trợ lý hiện cho MỌI người dùng có ít nhất một chức năng trợ lý được phép (kể cả chỉ có quyền duyệt) — theo catalog,
  // không theo role cố định. Hiện ở mọi trang; quyền thực thi vẫn do máy chủ kiểm.
  const chatHere = caps ? caps.agent_enabled : true;   // đang tải projection: giữ khung (thu gọn ở màn hẹp), không nhấp nháy bố cục
  const screens = (caps?.screens ?? []).filter((x) => x.available && UI_MODULES[x.component_id]);
  const keyOf = (route: string) => caps?.screens.find((x) => x.route === route)?.ui_key;
  const menu = (caps?.menu ?? []).filter((m) => screens.some((x) => x.route === m.route));
  const closeNav = () => setNavOpen(false);
  // Mục đang chọn: đường dẫn dài nhất khớp (route lồng nhau như /chuyen-gia và /chuyen-gia/hieu-luc-nguon chỉ sáng một mục).
  const activeRoute = loc.pathname === "/" ? "/" : menu.map((m) => m.route).filter((r) => loc.pathname === r || loc.pathname.startsWith(r + "/")).sort((a, b) => b.length - a.length)[0];
  const fab = chatHere && !chatOpen && (
    <button ref={fabRef} className="chat-fab" onClick={() => { setChatOpen(true); closeNav(); }} aria-label="Mở trợ lý" aria-expanded={false} data-testid="chat-toggle">
      <Icon name="chat" /><span className="fab-label">Trợ lý</span></button>);
  return (
    <div className={`shell ${chatHere ? "with-chat" : ""} ${chatOpen ? "chat-open" : "chat-closed"} ${navOpen ? "nav-open" : ""}`}>
      {narrow && (
        <header className="mobilebar">
          <button className="icon-btn" onClick={() => setNavOpen((v) => !v)} aria-label={navOpen ? "Đóng menu" : "Mở menu"} aria-expanded={navOpen}><Icon name={navOpen ? "x" : "menu"} /></button>
          <span className="wordmark">TTHC Agent</span>
          <span className="grow" />
          {fab}
        </header>
      )}
      {narrow && navOpen && <div className="nav-scrim" onClick={closeNav} aria-hidden="true" />}
      <nav className="sidebar" aria-label="Điều hướng chính">
        <div className="brand"><span className="wordmark">TTHC Agent</span><small>CPCIT</small></div>
        {GROUPS.map((g) => {
          const items = menu.filter((m) => (GROUPS.some((x) => x.id === m.group) ? m.group : "work") === g.id);
          if (g.id !== "work" && items.length === 0) return null;
          return (
            <div className="nav-group" key={g.id} role="group" aria-label={g.label}>
              <div className="nav-label">{g.label}</div>
              {g.id === "work" && <NavItem to="/" icon="home" text="Tổng quan" active={activeRoute === "/"} onGo={closeNav} />}
              {items.map((m) => <NavItem key={m.screen_id} to={m.route} icon={m.icon} text={m.label} active={activeRoute === m.route} uiKey={keyOf(m.route)} onGo={closeNav} />)}
            </div>
          );
        })}
        <div className="side-foot">
          <div className="who">
            <span className="avatar">{initials}</span>
            <div><b>{user.full_name}</b><small>{roleText}{user.unit_name ? ` · ${user.unit_name}` : ""}</small></div>
          </div>
          <button className="nav-item logout" onClick={async () => { agent.cancelAll("session_ended"); await post("/api/auth/logout").catch(() => {}); resetChat(); clearCaps(); setUser(null); }}>
            <Icon name="logout" /> <span>Đăng xuất</span></button>
        </div>
      </nav>
      <main className="content">
        {experiment && <ExperimentBar />}
        <div className={`stage ${agent.stageClass}`}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            {screens.map((x) => { const C = UI_MODULES[x.component_id].Component; return <Route key={x.id} path={`${x.route}/*`} element={<C />} />; })}
            <Route path="*" element={caps ? <Dashboard /> : null} />
          </Routes>
        </div>
      </main>
      {/* Màn rộng: nút mở lại nổi ở góc phải dưới, đúng phía khung trợ lý trượt ra; điện thoại: nằm trên thanh trên cùng. */}
      {!narrow && fab}
      {chatHere && <ChatPanel open={chatOpen} onToggle={() => setChatOpen((v) => !v)} />}
      <div className="sr-only" aria-live="polite" role="status">{agent.announce}</div>
    </div>
  );
}
