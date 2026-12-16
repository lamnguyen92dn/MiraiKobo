import { Component, Suspense, lazy, useEffect, useState } from "react";
import { api } from "./api.js";
import { AuthProvider, useAuth } from "./AuthContext.jsx";
import Login from "./pages/Login.jsx";
import { SCREENS } from "./screens.js";
import Shell from "./shared/Shell.jsx";
import { MotionRoot, PageLoadingSkeleton, PageMotion } from "./shared/motion.jsx";

const COMPONENT = {
  Workspace: lazy(() => import("./screens/Workspace.jsx")),
  Notifications: lazy(() => import("./screens/Notifications.jsx")),
  FeatureStore: lazy(() => import("./screens/FeatureStore.jsx")),
  AdminUsers: lazy(() => import("./screens/AdminUsers.jsx")),
  PackManage: lazy(() => import("./screens/PackManage.jsx")),
  MenuConfig: lazy(() => import("./screens/MenuConfig.jsx")),
  LeaveRequests: lazy(() => import("./screens/LeaveRequests.jsx")),
  MeetingRooms: lazy(() => import("./screens/MeetingRooms.jsx")),
  Main: lazy(() => import("./screens/Main.jsx")),
  Tables: lazy(() => import("./screens/Tables.jsx")),
  ImportExport: lazy(() => import("./screens/ImportExport.jsx")),
  Automations: lazy(() => import("./screens/Automations.jsx")),
  Webhooks: lazy(() => import("./screens/Webhooks.jsx")),
  Trash: lazy(() => import("./screens/Trash.jsx")),
  LangBot: lazy(() => import("./screens/LangBotHub.jsx")),
  GvInterface: lazy(() => import("./screens/GvInterface.jsx")),
  GvData: lazy(() => import("./screens/GvData.jsx")),
  GvTaskForm: lazy(() => import("./screens/GvTaskForm.jsx")),
  GvApprovals: lazy(() => import("./screens/GvApprovals.jsx")),
  GvAutomation: lazy(() => import("./screens/GvAutomation.jsx")),
  GvProjects: lazy(() => import("./screens/GvProjects.jsx")),
  GvReportK: lazy(() => import("./screens/GvReportK.jsx")),
  GvEvaluation: lazy(() => import("./screens/GvEvaluation.jsx")),
  GvReports: lazy(() => import("./screens/GvReports.jsx")),
  GvDocuments: lazy(() => import("./screens/GvDocuments.jsx")),
};

function safeCurrentScreen() {
  try {
    const raw = location.hash.replace(/^#\/?/, "").split(/[?#]/)[0];
    return decodeURIComponent(raw) || "Workspace";
  } catch {
    return "Workspace";
  }
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-bg p-6">
          <div className="card max-w-md w-full p-6 flex flex-col gap-3">
            <h1 className="m-0 text-lg font-semibold text-strong">Đã xảy ra lỗi hiển thị</h1>
            <p className="m-0 text-sm text-muted">
              {/dynamically imported module|Loading chunk/i.test(this.state.error?.message || "")
                ? "Phiên bản hệ thống vừa được cập nhật. Vui lòng tải lại trang để tiếp tục."
                : this.state.error?.message || "Không thể hiển thị màn hình này."}
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  this.setState({ error: null });
                  location.hash = "#/Workspace";
                }}
              >
                Về Trang của tôi
              </button>
              <button type="button" className="btn" onClick={() => location.reload()}>
                Tải lại trang
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const CORE_ROUTES = new Set([
  "Workspace",
  "Notifications",
  "FeatureStore",
  "AdminUsers",
  "PackManage",
  "MenuConfig",
]);

function PackAccessGate({ pack, onInstalled }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const canSelfInstall = pack.company_policy === "self_service" && pack.unit_level !== "hide";

  async function handleQuickSelfInstall() {
    setBusy(true);
    setErr("");
    try {
      await api.post(`/api/packs/${pack.code}/user-install`, { install_dependencies: true });
      await onInstalled();
    } catch (e) {
      setErr(e?.message || "Không thể tự cài tính năng này.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page max-w-[560px] py-12">
          <div className="card p-6 flex flex-col gap-3">
            <span className="chip chip-plain w-fit">{pack.category}</span>
            <h1 className="m-0 text-lg font-semibold text-strong">{pack.name}</h1>
            <p className="m-0 text-sm text-muted leading-6">
              {pack.install_source === "blocked"
                ? "Tính năng này hiện chưa được Công ty cho phép sử dụng."
                : pack.install_source === "unit_hidden"
                ? "Tính năng này đang bị ẩn đối với đơn vị của bạn."
                : "Bạn chưa cài đặt tính năng này vào không gian làm việc cá nhân."}
            </p>
            {err ? <div className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">{err}</div> : null}
            <div className="flex flex-wrap gap-2 pt-1">
              {canSelfInstall ? (
                <button type="button" className="btn primary" disabled={busy} onClick={handleQuickSelfInstall}>
                  {busy ? "Đang cài đặt…" : "Cài cho tôi ngay"}
                </button>
              ) : null}
              <a className="btn" href={`#/FeatureStore?open=${encodeURIComponent(pack.code)}`}>
                Xem trong Kho tính năng
              </a>
              <a className="btn ghost" href="#/Workspace">
                Về Trang của tôi
              </a>
            </div>
          </div>
        </div>
      </main>
    </Shell>
  );
}

function RouterView() {
  const { user, ready, packs, refreshPacks } = useAuth();
  const [name, setName] = useState(safeCurrentScreen);

  useEffect(() => {
    const onHash = () => {
      setName(safeCurrentScreen());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const meta = SCREENS.find((s) => s.name === name);
  useEffect(() => {
    document.title = user && meta ? `${meta.title} · MiraiKobo` : "MiraiKobo";
  }, [user, meta]);

  if (!ready) return <PageLoadingSkeleton />;
  if (!user) return <Login />;

  const isAdmin = (user.roles || []).includes("admin");
  if (!isAdmin && !CORE_ROUTES.has(name) && Array.isArray(packs) && packs.length > 0) {
    const owners = packs.filter(
      (p) => p.open_screen === name || (p.screens || []).includes(name),
    );
    if (owners.length > 0 && !owners.some((p) => p.effective_available)) {
      const primaryOwner = owners.find((p) => p.open_screen === name) || owners[0];
      return <PackAccessGate pack={primaryOwner} onInstalled={refreshPacks} />;
    }
  }

  const Screen = COMPONENT[name] || COMPONENT.Workspace;
  return (
    <Suspense fallback={<PageLoadingSkeleton />}>
      <PageMotion routeKey={name}>
        <Screen />
      </PageMotion>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionRoot>
        <AuthProvider>
          <RouterView />
        </AuthProvider>
      </MotionRoot>
    </ErrorBoundary>
  );
}
