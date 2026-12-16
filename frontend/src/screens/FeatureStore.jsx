import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState, SearchInput, Icon, IC } from "../shared/ui.jsx";
import { useBackdropPointerClose, useDismissableLayer } from "../shared/overlay.jsx";
import {
  AnimatePresence,
  CardGridSkeleton,
  MotionBanner,
  MOTION_TRANSITION,
  MOTION_VARIANTS,
  motion,
} from "../shared/motion.jsx";

const I = {
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4",
  report: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.2 13.9 7 22l5-3 5 3-1.2-8.1",
  star: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  back: "M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v4l3 2",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  chart: "M4 20V10M10 20V4M16 20v-7M2 20h20",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  check: "M5 12.5 10 17l9-10",
  alert: "M12 7.5v5.5M12 16.5v.5",
  lock: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  arrowR: "M9 6l6 6-6 6",
  ext: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  layers: "M12 3 3 7.5l9 4.5 9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3",
};

const PACK_ICON = {
  nguon_du_lieu: I.db,
  bang_du_lieu: I.table,
  nhap_xuat: I.layers,
  tu_dong_hoa: I.bolt,
  nhap_xuat_webhook: I.plug,
  thung_rac: I.trash,
  giao_viec: I.task,
  phe_duyet_viec: I.shield,
  du_an: I.folder,
  nhac_han: I.bell,
  bao_cao_tuan: I.report,
  diem_k: I.award,
  hoi_to: I.back,
  bao_cao_tong_hop: I.chart,
  knl: I.star,
  tai_lieu: I.file,
  langbot: I.spark,
  nghi_phep: I.cal,
  phong_hop: I.room,
};

const CATEGORY_TONE = {
  "Dữ liệu & Tự động hóa": "bg-[#eef2ff] text-[#3730a3]",
  "Công việc": "bg-[#ebf1fc] text-[#133e96]",
  "Báo cáo & Đánh giá": "bg-[#ecfdf5] text-[#15803d]",
  "Nhân sự & Tri thức": "bg-[#f3e8ff] text-[#6d28d9]",
  "Tích hợp & Bot": "bg-[#fef3c7] text-[#b45309]",
  "Hành chính nội bộ": "bg-[#f1f5f9] text-[#334155]",
};

const SCREEN_LABELS = {
  Main: "Nguồn dữ liệu",
  ApiSource: "Nguồn API",
  Tables: "Bảng dữ liệu động",
  Fields: "Cấu trúc cột",
  Views: "Chế độ xem",
  ImportExport: "Nhập / Xuất dữ liệu",
  Automations: "Tự động hóa",
  Webhooks: "Webhook & Sự kiện",
  Trash: "Thùng rác & Khôi phục",
  LangBot: "LangBot · Trợ lý & Bot",
  GvInterface: "Tổng quan công việc",
  GvData: "Bảng công việc",
  GvTaskForm: "Tạo / Giao việc & Hồi tố",
  GvAdmin: "Cấu hình công việc",
  GvApprovals: "Hồ sơ chờ duyệt",
  GvWorkflow: "Luồng duyệt",
  GvProcesses: "Danh mục quy trình",
  GvProjects: "Danh sách dự án",
  GvProjectFlow: "Đề nghị & Duyệt dự án",
  GvAutomation: "Lịch & Luật nhắc hạn",
  GvReportK: "Báo cáo tuần & Điểm K",
  GvEvaluation: "Đánh giá năng lực (KNL)",
  GvDocuments: "Kho tài liệu đơn vị",
  GvReports: "Báo cáo tổng hợp",
  Notifications: "Thông báo & Kênh gửi",
  LeaveRequests: "Quản lý Nghỉ phép",
  MeetingRooms: "Đặt phòng họp",
};

const POLICY_OPTIONS = [
  { id: "preinstalled", label: "Công ty cài sẵn", short: "Cài sẵn" },
  { id: "self_service", label: "Cho phép tự cài", short: "Tự cài" },
  { id: "blocked", label: "Không cho phép", short: "Không cho phép" },
];

const CATEGORIES = [
  "Tất cả",
  "Dữ liệu & Tự động hóa",
  "Công việc",
  "Báo cáo & Đánh giá",
  "Nhân sự & Tri thức",
  "Tích hợp & Bot",
  "Hành chính nội bộ",
];

function getMissingChain(packMap, targetCode) {
  const visited = new Set();
  const ordered = [];
  function dfs(code) {
    if (visited.has(code)) return;
    visited.add(code);
    const p = packMap[code];
    if (!p) return;
    for (const req of p.requires || []) dfs(req);
    if (code !== targetCode && !(p.installed && p.enabled)) ordered.push(p);
  }
  dfs(targetCode);
  return ordered;
}

function getUserInstallDeps(packMap, targetCode) {
  const visited = new Set();
  const blocked = [];
  const missing = [];
  function dfs(code) {
    if (visited.has(code)) return;
    visited.add(code);
    const p = packMap[code];
    if (!p) return;
    for (const req of p.requires || []) dfs(req);
    if (code !== targetCode && !p.effective_available) {
      if (
        p.company_policy === "blocked" ||
        p.unit_level === "hide" ||
        (p.company_policy === "preinstalled" && !(p.installed && p.enabled))
      ) {
        blocked.push(p);
      } else {
        missing.push(p);
      }
    }
  }
  dfs(targetCode);
  return { blocked, missing };
}

function getReverseDependents(packs, targetCode, mode = "all") {
  const rev = {};
  for (const p of packs) {
    if (mode === "active" && !(p.installed && p.enabled)) continue;
    if (mode === "installed" && !p.installed) continue;
    if (mode === "user_installed" && !p.user_installed) continue;
    if (mode === "non_blocked" && p.company_policy === "blocked") continue;
    for (const req of p.requires || []) {
      if (!rev[req]) rev[req] = [];
      rev[req].push(p);
    }
  }
  const seen = new Set();
  const out = [];
  const stack = [targetCode];
  while (stack.length) {
    const cur = stack.pop();
    for (const child of rev[cur] || []) {
      if (!seen.has(child.code)) {
        seen.add(child.code);
        out.push(child);
        stack.push(child.code);
      }
    }
  }
  return out;
}

function getPolicyPrereqs(packMap, targetCode, requireActive) {
  const visited = new Set();
  const ordered = [];
  function dfs(code) {
    if (visited.has(code)) return;
    visited.add(code);
    const p = packMap[code];
    if (!p) return;
    for (const req of p.requires || []) dfs(req);
    if (code !== targetCode) {
      const needsFix = requireActive
        ? p.company_policy === "blocked" || !(p.installed && p.enabled)
        : p.company_policy === "blocked";
      if (needsFix) ordered.push(p);
    }
  }
  dfs(targetCode);
  return ordered;
}

function PolicyBadge({ pack }) {
  if (pack.company_policy === "blocked") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-error-bg px-2 py-0.5 text-[11px] font-medium text-error flex-none">
        <Icon d={I.lock} size={11} stroke={2.2} />
        Không cho phép
      </span>
    );
  }
  if (pack.unit_level === "hide") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-subtle-bg px-2 py-0.5 text-[11px] font-medium text-muted flex-none">
        Ẩn tại đơn vị
      </span>
    );
  }
  if (pack.company_policy === "preinstalled") {
    if (pack.installed && pack.enabled) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#ebf1fc] px-2 py-0.5 text-[11px] font-medium text-[#133e96] flex-none">
          <span className="w-1.5 h-1.5 rounded-full bg-[#133e96]" aria-hidden="true" />
          Công ty cài sẵn
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-warning-bg px-2 py-0.5 text-[11px] font-medium text-warning flex-none">
        Tạm tắt
      </span>
    );
  }
  if (pack.user_installed) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-success-bg px-2 py-0.5 text-[11px] font-medium text-success flex-none">
        <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
        Đã tự cài
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-subtle-bg px-2 py-0.5 text-[11px] font-medium text-subtle flex-none">
      Cho phép tự cài
    </span>
  );
}

export default function FeatureStore() {
  const auth = useAuth();
  const [state, setState] = useMergeState(() => ({}));
  const [lbStatus, setLbStatus] = useState(null);
  const [busyCode, setBusyCode] = useState(null);
  const [notice, setNotice] = useState(null);
  // null | { kind: "disable" | "uninstall" | "user_uninstall" | "policy", targetPolicy?: string, affected?: [] }
  const [confirmState, setConfirmState] = useState(null);
  const [bindBotId, setBindBotId] = useState("");
  const [bindScope, setBindScope] = useState("user");
  const [bindBusy, setBindBusy] = useState(false);

  const packs = auth?.packs || [];
  const roles = auth?.user?.roles || [];
  const isAdmin = roles.includes("admin");
  const isManager = roles.includes("manager") || roles.includes("director");
  const lbBots = auth?.langbotData?.bots || [];
  const lbEffective = auth?.langbotData?.effective_by_pack || {};
  const lbBotMap = useMemo(() => Object.fromEntries(lbBots.map((b) => [b.id, b])), [lbBots]);
  const packMap = useMemo(
    () => Object.fromEntries(packs.map((p) => [p.code, p])),
    [packs],
  );

  const filterKey = state.status || "all";
  const catFlt = state.cat || "Tất cả";
  const onlyStandalone = !!state.standalone;
  const q = (state.q || "").trim().toLowerCase();
  const drawerCode = state.open && packMap[state.open] ? state.open : null;

  const drawerPanelRef = useRef(null);
  const closeDrawer = useCallback(() => {
    setConfirmState(null);
    setState({ open: "" });
  }, [setState]);
  const drawerBackdropHandlers = useBackdropPointerClose(closeDrawer);

  useEffect(() => {
    api.get("/api/packs/langbot/status").then(setLbStatus).catch(() => setLbStatus(null));
  }, []);

  useDismissableLayer({
    open: Boolean(drawerCode),
    onClose: closeDrawer,
    containerRef: drawerPanelRef,
    closeOnOutsidePointer: false,
    closeOnEscape: true,
    closeOnRouteChange: true,
    restoreFocus: true,
    autoFocusContainer: true,
    lockBodyScroll: true,
  });

  const counts = useMemo(() => {
    let preinstalled = 0;
    let selfService = 0;
    let blocked = 0;
    let myActive = 0;
    let canSelfInstall = 0;
    for (const p of packs) {
      if (p.company_policy === "preinstalled") preinstalled += 1;
      else if (p.company_policy === "blocked") blocked += 1;
      else selfService += 1;
      if (p.effective_available) myActive += 1;
      if (p.company_policy === "self_service" && !p.user_installed && p.unit_level !== "hide") {
        canSelfInstall += 1;
      }
    }
    return { preinstalled, selfService, blocked, myActive, canSelfInstall };
  }, [packs]);

  const filterOptions = isAdmin
    ? [
        ["all", "Tất cả", packs.length],
        ["preinstalled", "Công ty cài sẵn", counts.preinstalled],
        ["self_service", "Cho phép tự cài", counts.selfService],
        ["blocked", "Không cho phép", counts.blocked],
      ]
    : [
        ["all", "Tất cả", packs.length],
        ["my_active", "Đang dùng", counts.myActive],
        ["can_install", "Có thể tự cài", counts.canSelfInstall],
        ["blocked", "Không cho phép", counts.blocked],
      ];

  const baseMatches = useMemo(() => {
    return packs.filter((p) => {
      if (filterKey === "preinstalled" && p.company_policy !== "preinstalled") return false;
      if (filterKey === "self_service" && p.company_policy !== "self_service") return false;
      if (filterKey === "blocked" && p.company_policy !== "blocked") return false;
      if (filterKey === "my_active" && !p.effective_available) return false;
      if (
        filterKey === "can_install" &&
        !(p.company_policy === "self_service" && !p.user_installed && p.unit_level !== "hide")
      ) {
        return false;
      }
      if (onlyStandalone && (p.requires || []).length > 0) return false;
      if (q) {
        const hay = `${p.name} ${p.code} ${p.summary || ""} ${p.category || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [packs, filterKey, onlyStandalone, q]);

  const filtered = useMemo(() => {
    if (catFlt === "Tất cả") return baseMatches;
    return baseMatches.filter((p) => p.category === catFlt);
  }, [baseMatches, catFlt]);

  const sel = drawerCode ? packMap[drawerCode] : null;
  useEffect(() => {
    if (!sel) return;
    const eff = lbEffective[sel.code];
    setBindBotId(eff?.bot_id || "");
    setBindScope("user");
  }, [sel?.code, lbEffective]);

  async function handleSavePackBotBinding(e) {
    e.preventDefault();
    if (!sel) return;
    setBindBusy(true);
    setNotice(null);
    try {
      if (!bindBotId) {
        await api.del(`/api/langbot/bindings/${sel.code}?scope=${encodeURIComponent(bindScope)}`);
        await auth?.refreshLangbot();
        setNotice({ tone: "ok", text: `Đã gỡ kết nối LangBot khỏi ${sel.name}.` });
      } else {
        await api.put(`/api/langbot/bindings/${sel.code}`, {
          bot_id: bindBotId,
          scope: bindScope,
          enabled: true,
        });
        await auth?.refreshLangbot();
        const bName = lbBotMap[bindBotId]?.name || "Bot";
        setNotice({ tone: "ok", text: `Đã kết nối ${sel.name} với "${bName}".` });
      }
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể lưu kết nối LangBot." });
    } finally {
      setBindBusy(false);
    }
  }
  const selMissingSystem = useMemo(
    () => (sel ? getMissingChain(packMap, sel.code) : []),
    [packMap, sel],
  );
  const selUserDeps = useMemo(
    () => (sel ? getUserInstallDeps(packMap, sel.code) : { blocked: [], missing: [] }),
    [packMap, sel],
  );
  const selDependentsAll = useMemo(
    () => (sel ? getReverseDependents(packs, sel.code, "all") : []),
    [packs, sel],
  );
  const selDependentsActive = useMemo(
    () => (sel ? getReverseDependents(packs, sel.code, "active") : []),
    [packs, sel],
  );
  const selDependentsInstalled = useMemo(
    () => (sel ? getReverseDependents(packs, sel.code, "installed") : []),
    [packs, sel],
  );
  const selDependentsUser = useMemo(
    () => (sel ? getReverseDependents(packs, sel.code, "user_installed") : []),
    [packs, sel],
  );

  function openDrawer(code, initialConfirm = null) {
    setNotice(null);
    setConfirmState(initialConfirm);
    setState({ open: code });
  }

  async function handlePolicyChange(pack, nextPolicy, cascade = false) {
    if (!pack || !isAdmin || pack.company_policy === nextPolicy) return;
    if (!cascade) {
      if (nextPolicy === "blocked") {
        const deps = getReverseDependents(packs, pack.code, "non_blocked");
        if (deps.length > 0) {
          setState({ open: pack.code });
          setConfirmState({ kind: "policy", targetPolicy: nextPolicy, affected: deps });
          return;
        }
      } else {
        const prereqs = getPolicyPrereqs(packMap, pack.code, nextPolicy === "preinstalled");
        if (prereqs.length > 0) {
          setState({ open: pack.code });
          setConfirmState({ kind: "policy", targetPolicy: nextPolicy, affected: prereqs });
          return;
        }
      }
    }
    setBusyCode(pack.code);
    setNotice(null);
    setConfirmState(null);
    try {
      const res = await api.put(`/api/packs/${pack.code}/policy`, {
        company_policy: nextPolicy,
        cascade,
      });
      await auth?.refreshPacks();
      const label = POLICY_OPTIONS.find((o) => o.id === nextPolicy)?.label || nextPolicy;
      const affected = res?.affected || [pack.code];
      setNotice({
        tone: "ok",
        text:
          affected.length > 1
            ? `Đã chuyển ${affected.length} tính năng sang "${label}" (${affected.map((c) => packMap[c]?.name || c).join(", ")}).`
            : `Đã đặt chính sách "${label}" cho ${pack.name}.`,
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể cập nhật chính sách Công ty." });
    } finally {
      setBusyCode(null);
    }
  }

  async function handleUserInstall(pack, withDeps = false) {
    if (!pack) return;
    setBusyCode(pack.code);
    setNotice(null);
    setConfirmState(null);
    try {
      const res = await api.post(`/api/packs/${pack.code}/user-install`, {
        install_dependencies: withDeps,
      });
      await auth?.refreshPacks();
      const affected = res?.affected || [pack.code];
      setNotice({
        tone: "ok",
        text:
          affected.length > 1
            ? `Đã cài vào không gian của bạn: ${affected.map((c) => packMap[c]?.name || c).join(" → ")}.`
            : `Đã cài ${pack.name} vào không gian của bạn.`,
      });
      if (pack.code === "langbot") {
        api.get("/api/packs/langbot/status").then(setLbStatus).catch(() => {});
      }
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tự cài tính năng." });
    } finally {
      setBusyCode(null);
    }
  }

  async function handleUserUninstall(pack, cascade = false) {
    if (!pack) return;
    const userDeps = getReverseDependents(packs, pack.code, "user_installed");
    if (!cascade && userDeps.length > 0) {
      setState({ open: pack.code });
      setConfirmState({ kind: "user_uninstall", affected: userDeps });
      return;
    }
    setBusyCode(pack.code);
    setNotice(null);
    setConfirmState(null);
    try {
      const res = await api.post(`/api/packs/${pack.code}/user-uninstall`, { cascade });
      await auth?.refreshPacks();
      const affected = res?.affected || [pack.code];
      setNotice({
        tone: "ok",
        text:
          affected.length > 1
            ? `Đã gỡ ${affected.length} tính năng khỏi tài khoản của bạn.`
            : `Đã gỡ ${pack.name} khỏi tài khoản của bạn.`,
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể gỡ tính năng khỏi tài khoản." });
    } finally {
      setBusyCode(null);
    }
  }

  async function handleToggle(pack, enabled, cascade = false) {
    if (!pack) return;
    const activeDeps = getReverseDependents(packs, pack.code, "active");
    if (!enabled && !cascade && activeDeps.length > 0) {
      setState({ open: pack.code });
      setConfirmState({ kind: "disable", affected: activeDeps });
      return;
    }
    setBusyCode(pack.code);
    setNotice(null);
    setConfirmState(null);
    try {
      const res = await api.post(`/api/packs/${pack.code}/toggle`, { enabled, cascade });
      await auth?.refreshPacks();
      const affected = res?.affected || [pack.code];
      setNotice({
        tone: "ok",
        text: enabled
          ? affected.length > 1
            ? `Đã bật: ${affected.map((c) => packMap[c]?.name || c).join(" → ")}.`
            : `Đã bật lại ${pack.name}.`
          : affected.length > 1
          ? `Đã tạm tắt ${affected.length} tính năng.`
          : `Đã tạm tắt ${pack.name}.`,
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể thay đổi trạng thái." });
    } finally {
      setBusyCode(null);
    }
  }

  async function handleSystemUninstall(pack, cascade = false) {
    if (!pack) return;
    setBusyCode(pack.code);
    setNotice(null);
    setConfirmState(null);
    try {
      const res = await api.post(`/api/packs/${pack.code}/uninstall`, { cascade });
      await auth?.refreshPacks();
      const affected = res?.affected || [pack.code];
      setNotice({
        tone: "ok",
        text:
          affected.length > 1
            ? `Đã gỡ cài đặt ${affected.length} tính năng (${affected.map((c) => packMap[c]?.name || c).join(", ")}).`
            : `Đã gỡ cài đặt ${pack.name}.`,
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể gỡ cài đặt tính năng." });
    } finally {
      setBusyCode(null);
    }
  }

  function openPackTarget(pack) {
    if (pack.integration_url && !pack.open_screen) {
      window.open(pack.integration_url, "_blank", "noopener,noreferrer");
    } else if (pack.open_screen) {
      location.hash = `#/${pack.open_screen}`;
    } else {
      openDrawer(pack.code);
    }
  }

  const selOpenHref = sel
    ? sel.open_screen
      ? `#/${sel.open_screen}`
      : sel.integration_url || null
    : null;
  const selExternal = Boolean(sel?.integration_url && !sel?.open_screen);

  return (
    <Shell>
      <main className="content">
        <div className="page max-w-[1320px]">
          <PageHeader
            title="Kho tính năng"
            meta={
              isAdmin ? (
                <>
                  <span className="tabular-nums">{counts.preinstalled} cài sẵn</span>
                  <span className="tabular-nums">{counts.selfService} cho phép tự cài</span>
                  <span className="tabular-nums">{counts.blocked} không cho phép</span>
                </>
              ) : (
                <>
                  <span className="tabular-nums">{counts.myActive} đang dùng</span>
                  <span className="tabular-nums">{counts.canSelfInstall} có thể tự cài</span>
                </>
              )
            }
            actions={
              isAdmin ? (
                <a className="btn" href="#/PackManage">
                  <Icon d={I.layers} />
                  Phân bổ theo đơn vị
                </a>
              ) : null
            }
          />

          {/* Controls */}
          <div className="flex flex-col gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-3">
              <SearchInput
                value={state.q || ""}
                onChange={(v) => setState({ q: v })}
                placeholder="Tìm tính năng, danh mục…"
                label="Tìm tính năng"
                className="w-full sm:w-80"
              />
              <div className="segmented flex-wrap" role="radiogroup" aria-label="Chính sách và trạng thái">
                {filterOptions.map(([id, label, cnt]) => {
                  const on = filterKey === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={on ? "on" : ""}
                      onClick={() => setState({ status: id })}
                    >
                      {label} <span className="ml-1 text-xs opacity-70 tabular-nums">{cnt}</span>
                    </button>
                  );
                })}
              </div>
              <label className="inline-flex items-center gap-2 ml-auto text-[13px] text-subtle cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-primary cursor-pointer"
                  checked={onlyStandalone}
                  onChange={(e) => setState({ standalone: e.target.checked })}
                />
                Chỉ hiện gói độc lập
              </label>
            </div>

            <div
              className="tabs flex-nowrap overflow-x-auto"
              role="tablist"
              aria-label="Danh mục tính năng"
            >
              {CATEGORIES.map((cat) => {
                const count =
                  cat === "Tất cả"
                    ? baseMatches.length
                    : baseMatches.filter((p) => p.category === cat).length;
                const on = catFlt === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    className={`whitespace-nowrap flex-none ${on ? "on" : ""}`}
                    onClick={() => setState({ cat })}
                  >
                    {cat}
                    <span className="tab-count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <MotionBanner
            show={Boolean(notice && !sel)}
            tone={notice?.tone || "ok"}
            onClose={() => setNotice(null)}
            className="mb-4"
          >
            {notice?.text}
          </MotionBanner>

          {/* 3-Column Feature Catalog */}
          {packs.length === 0 ? (
            <CardGridSkeleton count={6} />
          ) : filtered.length === 0 ? (
            <div className="card">
              <EmptyState
                title="Không có tính năng phù hợp"
                action={
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() => setState({ status: "all", cat: "Tất cả", q: "", standalone: false })}
                  >
                    Xóa bộ lọc
                  </button>
                }
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((p) => {
                const userDeps = getUserInstallDeps(packMap, p.code);
                const reqNames = (p.requires || []).map((c) => packMap[c]?.name || c);
                const tone = CATEGORY_TONE[p.category] || "bg-primary-50 text-primary";
                const isBusy = busyCode === p.code;
                const active = sel?.code === p.code;
                const isBlocked = p.company_policy === "blocked";

                return (
                  <motion.article
                    key={p.code}
                    layout="position"
                    transition={MOTION_TRANSITION.layout}
                    whileHover={{ y: -1 }}
                    onClick={() => openDrawer(p.code)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openDrawer(p.code);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Xem chi tiết ${p.name}`}
                    className={
                      "card p-5 flex flex-col gap-3.5 cursor-pointer transition-[border-color,box-shadow,opacity] duration-150 " +
                      (active
                        ? "border-primary ring-1 ring-primary "
                        : "hover:border-line-strong hover:[box-shadow:0_2px_10px_rgba(12,18,32,0.04)] ") +
                      (isBlocked && !isAdmin ? "opacity-75" : "")
                    }
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`w-9 h-9 rounded-lg inline-flex items-center justify-center flex-none ${tone}`}
                      >
                        <Icon d={PACK_ICON[p.code] || I.task} size={17} />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="m-0 text-[15px] font-semibold text-strong leading-5 line-clamp-2">
                            {p.name}
                          </h2>
                          <PolicyBadge pack={p} />
                        </div>
                        <span className="block mt-0.5 text-[13px] text-muted truncate">
                          {p.category}
                        </span>
                      </div>
                    </div>

                    <p className="m-0 text-sm text-subtle leading-5 line-clamp-2">
                      {p.summary}
                    </p>

                    {auth?.langbotAvailable && p.code !== "langbot" && lbEffective[p.code] && lbBotMap[lbEffective[p.code].bot_id] ? (
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#92400e] bg-[#fef3c7] rounded-md px-2 py-1 w-fit max-w-full">
                        <Icon d={I.spark} size={12} className="flex-none" />
                        <span className="truncate">
                          LangBot: {lbBotMap[lbEffective[p.code].bot_id].name}
                        </span>
                      </div>
                    ) : null}

                    <div className="mt-auto pt-3 border-t border-line flex items-center justify-between gap-2">
                      <div className="min-w-0 text-[13px] truncate">
                        {reqNames.length === 0 ? (
                          <span className="text-muted">Chạy độc lập</span>
                        ) : userDeps.blocked.length > 0 ? (
                          <span
                            className="inline-flex items-center gap-1 text-error font-medium"
                            title={`Gói bắt buộc chưa được phép: ${userDeps.blocked.map((m) => m.name).join(", ")}`}
                          >
                            <Icon d={I.lock} size={13} stroke={2.2} className="flex-none" />
                            <span className="truncate">Thiếu: {userDeps.blocked[0].name}</span>
                          </span>
                        ) : userDeps.missing.length > 0 ? (
                          <span
                            className="inline-flex items-center gap-1 text-warning font-medium"
                            title={`Cần cài trước: ${userDeps.missing.map((m) => m.name).join(", ")}`}
                          >
                            <Icon d={I.alert} size={13} stroke={2.2} className="flex-none" />
                            <span className="truncate">
                              Cần: {userDeps.missing[0].name}
                              {userDeps.missing.length > 1 ? ` +${userDeps.missing.length - 1}` : ""}
                            </span>
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 text-muted"
                            title={`Phụ thuộc: ${reqNames.join(", ")}`}
                          >
                            <Icon d={I.link} size={13} className="flex-none text-faint" />
                            <span className="truncate">
                              {reqNames[0]}
                              {reqNames.length > 1 ? ` +${reqNames.length - 1}` : ""}
                            </span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 flex-none">
                        {isBlocked ? (
                          isAdmin ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={(e) => {
                                e.stopPropagation();
                                openDrawer(p.code);
                              }}
                              className="btn sm flex-none"
                            >
                              Chính sách
                            </button>
                          ) : (
                            <span className="text-xs text-muted px-1">Đã khóa</span>
                          )
                        ) : p.unit_level === "hide" ? (
                          <span className="text-xs text-muted px-1">Ẩn tại đơn vị</span>
                        ) : p.effective_available ? (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={(e) => {
                                e.stopPropagation();
                                openPackTarget(p);
                              }}
                              className="btn sm ghost text-primary hover:bg-primary-50 flex-none"
                            >
                              {p.open_screen || p.integration_url ? "Mở" : "Chi tiết"}
                            </button>
                            {p.user_installed ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                title="Gỡ khỏi tài khoản tôi"
                                aria-label={`Gỡ khỏi tài khoản ${p.name}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleUserUninstall(p, false);
                                }}
                                className="icon-btn text-muted hover:text-error hover:bg-error-bg -mr-1"
                              >
                                <Icon d={I.trash} size={15} />
                              </button>
                            ) : isAdmin && p.installed ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                title="Gỡ cài đặt hệ thống"
                                aria-label={`Gỡ cài đặt ${p.name}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openDrawer(p.code, { kind: "uninstall" });
                                }}
                                className="icon-btn text-muted hover:text-error hover:bg-error-bg -mr-1"
                              >
                                <Icon d={I.trash} size={15} />
                              </button>
                            ) : null}
                          </>
                        ) : p.company_policy === "self_service" ? (
                          <button
                            type="button"
                            disabled={isBusy || userDeps.blocked.length > 0}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (userDeps.missing.length > 0) {
                                openDrawer(p.code);
                              } else {
                                handleUserInstall(p, false);
                              }
                            }}
                            className={
                              userDeps.missing.length > 0
                                ? "btn sm flex-none"
                                : "btn sm primary flex-none"
                            }
                          >
                            {isBusy
                              ? "Đang cài…"
                              : userDeps.missing.length > 0
                              ? "Xem phụ thuộc"
                              : "Cài cho tôi"}
                          </button>
                        ) : isAdmin ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggle(p, true, getMissingChain(packMap, p.code).length > 0);
                            }}
                            className="btn sm flex-none"
                          >
                            Bật lại
                          </button>
                        ) : (
                          <span className="text-xs text-muted px-1">Tạm tắt</span>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Slide-Over Detail, Governance & Dependency Drawer */}
      <AnimatePresence>
        {sel ? (
          <motion.div
            key="pack-drawer-backdrop"
            variants={MOTION_VARIANTS.backdrop}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ zIndex: "var(--z-drawer, 1110)" }}
            className="fixed inset-0 flex justify-end bg-[#0c1220]/30"
            role="dialog"
            aria-modal="true"
            aria-label={`Chi tiết tính năng ${sel.name}`}
            {...drawerBackdropHandlers}
          >
            <motion.aside
              key="pack-drawer-panel"
              ref={drawerPanelRef}
              tabIndex={-1}
              variants={MOTION_VARIANTS.drawerRight}
              initial="initial"
              animate="animate"
              exit="exit"
              className="w-full max-w-[480px] h-full bg-white border-l border-line flex flex-col overflow-hidden outline-none [box-shadow:-12px_0_32px_rgba(12,18,32,0.12)]"
            >
              {/* Drawer Header */}
              <div className="px-6 py-4 border-b border-line flex items-start gap-3">
                <span
                  className={`w-11 h-11 rounded-lg inline-flex items-center justify-center flex-none ${
                    CATEGORY_TONE[sel.category] || "bg-primary-50 text-primary"
                  }`}
                >
                  <Icon d={PACK_ICON[sel.code] || I.task} size={20} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="m-0 text-lg font-semibold text-strong leading-6">
                      {sel.name}
                    </h2>
                    <PolicyBadge pack={sel} />
                  </div>
                  <div className="mt-0.5 text-[13px] text-muted tabular-nums">
                    {sel.category} · {sel.publisher} · v{sel.version}
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-btn -mr-1.5"
                  aria-label="Đóng chi tiết"
                  onClick={closeDrawer}
                >
                  <Icon d={IC.x} size={16} />
                </button>
              </div>

              {/* Drawer Scroll Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
                <p className="m-0 text-sm text-fg leading-6">{sel.summary}</p>

                {/* Admin Company Distribution Policy Switcher */}
                {isAdmin ? (
                  <section aria-label="Chính sách phân phối cấp Công ty">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="m-0 text-[12px] font-semibold text-muted uppercase tracking-wide">
                        Chính sách Công ty
                      </h3>
                      <a href="#/PackManage" onClick={closeDrawer} className="text-xs font-medium text-primary no-underline hover:underline">
                        Phân bổ đơn vị →
                      </a>
                    </div>
                    <div
                      className="grid grid-cols-3 gap-1.5 rounded-lg bg-subtle-bg p-1"
                      role="radiogroup"
                      aria-label="Chọn chính sách Công ty"
                    >
                      {POLICY_OPTIONS.map((opt) => {
                        const on = sel.company_policy === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            disabled={busyCode === sel.code}
                            onClick={() => handlePolicyChange(sel, opt.id, false)}
                            className={
                              "rounded-md px-2.5 py-2 text-xs font-medium border-0 cursor-pointer transition-all [font-family:inherit] " +
                              (on
                                ? opt.id === "blocked"
                                  ? "bg-error text-white shadow-xs"
                                  : opt.id === "preinstalled"
                                  ? "bg-primary text-white shadow-xs"
                                  : "bg-white text-strong shadow-xs ring-1 ring-line"
                                : "bg-transparent text-subtle hover:text-strong hover:bg-white/60")
                            }
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ) : null}

                {/* Inline Confirmation Blocks (Policy / Disable / System Uninstall / User Uninstall) */}
                {confirmState?.kind === "policy" ? (
                  <div className="rounded-lg border border-warning/30 bg-warning-bg p-3.5 flex flex-col gap-2.5 text-[13px]" role="alert">
                    <div className="font-semibold text-warning">
                      {confirmState.targetPolicy === "blocked"
                        ? `Đang có ${confirmState.affected.length} tính năng phụ thuộc được cho phép`
                        : `Cần điều chỉnh kèm ${confirmState.affected.length} gói bắt buộc`}
                    </div>
                    <div className="text-fg leading-5">
                      Áp dụng chính sách{" "}
                      <b>{POLICY_OPTIONS.find((o) => o.id === confirmState.targetPolicy)?.label}</b>{" "}
                      sẽ đồng thời cập nhật:{" "}
                      {confirmState.affected.map((d) => d.name).join(", ")}.
                    </div>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        className={confirmState.targetPolicy === "blocked" ? "btn sm danger" : "btn sm primary"}
                        disabled={busyCode === sel.code}
                        onClick={() => handlePolicyChange(sel, confirmState.targetPolicy, true)}
                      >
                        {busyCode === sel.code
                          ? "Đang áp dụng…"
                          : `Áp dụng kèm ${confirmState.affected.length} gói phụ thuộc`}
                      </button>
                      <button
                        type="button"
                        className="btn sm"
                        disabled={busyCode === sel.code}
                        onClick={() => setConfirmState(null)}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : confirmState?.kind === "disable" ? (
                  <div className="rounded-lg border border-warning/30 bg-warning-bg p-3.5 flex flex-col gap-2.5 text-[13px]" role="alert">
                    <div className="font-semibold text-warning">
                      Đang có {selDependentsActive.length} tính năng phụ thuộc đang bật
                    </div>
                    <div className="text-fg leading-5">
                      Tắt <b>{sel.name}</b> sẽ đồng thời tạm tắt:{" "}
                      {selDependentsActive.map((d) => d.name).join(", ")}.
                    </div>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        className="btn sm danger"
                        disabled={busyCode === sel.code}
                        onClick={() => handleToggle(sel, false, true)}
                      >
                        {busyCode === sel.code
                          ? "Đang xử lý…"
                          : `Tắt kèm ${selDependentsActive.length} gói phụ thuộc`}
                      </button>
                      <button
                        type="button"
                        className="btn sm"
                        disabled={busyCode === sel.code}
                        onClick={() => setConfirmState(null)}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : confirmState?.kind === "uninstall" ? (
                  <div className="rounded-lg border border-error/30 bg-error-bg p-3.5 flex flex-col gap-2.5 text-[13px]" role="alert">
                    <div className="font-semibold text-error">
                      {selDependentsInstalled.length > 0
                        ? `Đang có ${selDependentsInstalled.length} tính năng phụ thuộc đã cài`
                        : `Xác nhận gỡ cài đặt ${sel.name}`}
                    </div>
                    <div className="text-fg leading-5">
                      {selDependentsInstalled.length > 0 ? (
                        <>
                          Gỡ <b>{sel.name}</b> sẽ đồng thời gỡ:{" "}
                          {selDependentsInstalled.map((d) => d.name).join(", ")} và xóa phân bổ gói theo đơn vị. Dữ liệu nghiệp vụ đã lưu không bị xóa.
                        </>
                      ) : (
                        <>Gỡ cài đặt sẽ tắt tính năng khỏi hệ thống và xóa phân bổ theo đơn vị. Dữ liệu đã lưu được giữ nguyên.</>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        className="btn sm danger"
                        disabled={busyCode === sel.code}
                        onClick={() => handleSystemUninstall(sel, selDependentsInstalled.length > 0)}
                      >
                        {busyCode === sel.code
                          ? "Đang gỡ…"
                          : selDependentsInstalled.length > 0
                          ? `Gỡ kèm ${selDependentsInstalled.length} gói phụ thuộc`
                          : "Xác nhận gỡ cài đặt"}
                      </button>
                      <button
                        type="button"
                        className="btn sm"
                        disabled={busyCode === sel.code}
                        onClick={() => setConfirmState(null)}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : confirmState?.kind === "user_uninstall" ? (
                  <div className="rounded-lg border border-warning/30 bg-warning-bg p-3.5 flex flex-col gap-2.5 text-[13px]" role="alert">
                    <div className="font-semibold text-warning">
                      Bạn đang cài {selDependentsUser.length} tính năng phụ thuộc gói này
                    </div>
                    <div className="text-fg leading-5">
                      Gỡ <b>{sel.name}</b> khỏi tài khoản sẽ đồng thời gỡ:{" "}
                      {selDependentsUser.map((d) => d.name).join(", ")}.
                    </div>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        className="btn sm danger"
                        disabled={busyCode === sel.code}
                        onClick={() => handleUserUninstall(sel, true)}
                      >
                        Gỡ kèm {selDependentsUser.length} gói phụ thuộc
                      </button>
                      <button
                        type="button"
                        className="btn sm"
                        onClick={() => setConfirmState(null)}
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Primary Action Bar */
                  <div className="flex flex-wrap items-center gap-2">
                    {sel.company_policy === "blocked" ? (
                      <div className="w-full rounded-lg bg-error-bg px-3.5 py-2.5 text-[13px] text-error font-medium flex items-center gap-2">
                        <Icon d={I.lock} size={14} stroke={2.2} />
                        Công ty hiện không cho phép sử dụng tính năng này.
                      </div>
                    ) : sel.unit_level === "hide" ? (
                      <div className="w-full rounded-lg bg-subtle-bg px-3.5 py-2.5 text-[13px] text-muted">
                        Tính năng đang bị ẩn đối với đơn vị của bạn.
                      </div>
                    ) : sel.company_policy === "preinstalled" ? (
                      <>
                        {sel.effective_available && selOpenHref ? (
                          <a
                            className="btn primary"
                            href={selOpenHref}
                            target={selExternal ? "_blank" : undefined}
                            rel={selExternal ? "noreferrer" : undefined}
                            onClick={selExternal ? undefined : closeDrawer}
                          >
                            {selExternal ? (
                              <>
                                <Icon d={I.ext} size={14} />
                                Mở {sel.name}
                              </>
                            ) : (
                              "Mở tính năng"
                            )}
                          </a>
                        ) : isAdmin ? (
                          <button
                            type="button"
                            className="btn primary"
                            disabled={busyCode === sel.code}
                            onClick={() => handleToggle(sel, true, selMissingSystem.length > 0)}
                          >
                            {busyCode === sel.code
                              ? "Đang bật…"
                              : selMissingSystem.length > 0
                              ? `Bật kèm ${selMissingSystem.length} gói nền`
                              : "Bật lại tính năng"}
                          </button>
                        ) : null}
                        {!isAdmin ? (
                          <span className="text-xs text-muted ml-1">Do Công ty cài sẵn</span>
                        ) : (
                          <>
                            {sel.enabled ? (
                              <button
                                type="button"
                                className="btn"
                                disabled={busyCode === sel.code}
                                onClick={() => handleToggle(sel, false, false)}
                              >
                                Tạm tắt
                              </button>
                            ) : null}
                            {sel.installed ? (
                              <button
                                type="button"
                                className="btn ghost text-error hover:bg-error-bg ml-auto"
                                disabled={busyCode === sel.code}
                                onClick={() => setConfirmState({ kind: "uninstall" })}
                              >
                                <Icon d={I.trash} size={14} />
                                Gỡ cài đặt
                              </button>
                            ) : null}
                          </>
                        )}
                      </>
                    ) : (
                      /* self_service policy: user can self-install or self-uninstall */
                      <>
                        {sel.user_installed ? (
                          <>
                            {selOpenHref ? (
                              <a
                                className="btn primary"
                                href={selOpenHref}
                                target={selExternal ? "_blank" : undefined}
                                rel={selExternal ? "noreferrer" : undefined}
                                onClick={selExternal ? undefined : closeDrawer}
                              >
                                {selExternal ? (
                                  <>
                                    <Icon d={I.ext} size={14} />
                                    Mở {sel.name}
                                  </>
                                ) : (
                                  "Mở tính năng"
                                )}
                              </a>
                            ) : null}
                            <button
                              type="button"
                              className="btn ghost text-error hover:bg-error-bg"
                              disabled={busyCode === sel.code}
                              onClick={() => handleUserUninstall(sel, false)}
                            >
                              <Icon d={I.trash} size={14} />
                              Gỡ khỏi tài khoản tôi
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn primary"
                              disabled={busyCode === sel.code || selUserDeps.blocked.length > 0}
                              onClick={() =>
                                handleUserInstall(sel, selUserDeps.missing.length > 0)
                              }
                            >
                              {busyCode === sel.code
                                ? "Đang cài đặt…"
                                : selUserDeps.missing.length > 0
                                ? `Cài cho tôi kèm ${selUserDeps.missing.length} gói phụ thuộc`
                                : "Cài cho tôi"}
                            </button>
                            {selUserDeps.blocked.length > 0 ? (
                              <span className="text-xs text-error">
                                Thiếu gói bị Công ty khóa: {selUserDeps.blocked.map((b) => b.name).join(", ")}
                              </span>
                            ) : null}
                          </>
                        )}
                        {isAdmin && sel.installed ? (
                          <button
                            type="button"
                            className="btn ghost text-muted hover:text-error hover:bg-error-bg ml-auto"
                            disabled={busyCode === sel.code}
                            onClick={() => setConfirmState({ kind: "uninstall" })}
                          >
                            Gỡ hệ thống
                          </button>
                        ) : null}
                      </>
                    )}
                  </div>
                )}

                {notice ? (
                  <div
                    className={
                      "rounded-lg px-3.5 py-2.5 text-[13px] font-medium " +
                      (notice.tone === "err"
                        ? "bg-error-bg text-error"
                        : "bg-success-bg text-success")
                    }
                    role="status"
                  >
                    {notice.text}
                  </div>
                ) : null}

                {/* 0. Per-Feature LangBot Connector (when LangBot pack is active) */}
                {auth?.langbotAvailable && sel.code !== "langbot" && sel.effective_available ? (
                  <section aria-label="Kết nối LangBot cho tính năng">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="m-0 text-[12px] font-semibold text-muted uppercase tracking-wide">
                        Kết nối LangBot
                      </h3>
                      <a
                        href="#/LangBot?new=1"
                        onClick={closeDrawer}
                        className="text-xs font-medium text-primary no-underline hover:underline"
                      >
                        + Tạo Bot mới
                      </a>
                    </div>
                    <form
                      onSubmit={handleSavePackBotBinding}
                      className="rounded-lg border border-line bg-subtle-bg p-3 flex flex-col gap-2.5"
                    >
                      <select
                        className="input h-9 text-sm bg-white"
                        aria-label={`Chọn Bot LangBot cho ${sel.name}`}
                        value={bindBotId}
                        onChange={(e) => setBindBotId(e.target.value)}
                      >
                        <option value="">Chưa kết nối Bot</option>
                        {lbBots.some((b) => b.scope === "company") ? (
                          <optgroup label="Bot Công ty (dùng chung)">
                            {lbBots
                              .filter((b) => b.scope === "company")
                              .map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.name}
                                </option>
                              ))}
                          </optgroup>
                        ) : null}
                        {lbBots.some((b) => b.scope === "unit") ? (
                          <optgroup label="Bot Đơn vị">
                            {lbBots
                              .filter((b) => b.scope === "unit")
                              .map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.name} {b.unit_name ? `(${b.unit_name})` : ""}
                                </option>
                              ))}
                          </optgroup>
                        ) : null}
                        {lbBots.some((b) => b.scope === "personal") ? (
                          <optgroup label="Bot cá nhân của tôi">
                            {lbBots
                              .filter((b) => b.scope === "personal")
                              .map((b) => (
                                <option key={b.id} value={b.id}>
                                  {b.name}
                                </option>
                              ))}
                          </optgroup>
                        ) : null}
                      </select>

                      <div className="flex flex-wrap items-center gap-2">
                        {isAdmin || isManager ? (
                          <select
                            className="input h-8 text-xs bg-white w-auto"
                            aria-label="Phạm vi áp dụng kết nối Bot"
                            value={bindScope}
                            onChange={(e) => setBindScope(e.target.value)}
                          >
                            <option value="user">Áp dụng cho tôi</option>
                            <option value="unit">Mặc định Đơn vị</option>
                            {isAdmin ? <option value="company">Mặc định toàn Công ty</option> : null}
                          </select>
                        ) : null}
                        <button
                          type="submit"
                          className="btn sm primary"
                          disabled={bindBusy}
                        >
                          {bindBusy ? "Đang lưu…" : "Lưu kết nối Bot"}
                        </button>
                        {bindBotId ? (
                          <a
                            href={`#/LangBot?bot=${encodeURIComponent(bindBotId)}`}
                            onClick={closeDrawer}
                            className="btn sm ghost text-primary ml-auto"
                          >
                            Mở chat
                          </a>
                        ) : null}
                      </div>
                    </form>
                  </section>
                ) : null}

                {/* 1. Hard dependencies */}
                <section>
                  <h3 className="m-0 mb-2 text-[12px] font-semibold text-muted uppercase tracking-wide">
                    Điều kiện bắt buộc
                  </h3>
                  {(sel.requires || []).length === 0 ? (
                    <div className="flex items-center gap-2.5 rounded-lg bg-subtle-bg px-3.5 py-2.5 text-sm text-fg">
                      <span className="w-5 h-5 rounded-full bg-success-bg text-success inline-flex items-center justify-center flex-none">
                        <Icon d={I.check} size={12} stroke={2.4} />
                      </span>
                      <span>Chạy độc lập hoàn chỉnh, không phụ thuộc gói khác.</span>
                    </div>
                  ) : (
                    <ul className="m-0 p-0 list-none divide-y divide-line border-y border-line">
                      {(sel.requires || []).map((reqCode) => {
                        const rp = packMap[reqCode];
                        const ok = rp && rp.effective_available;
                        const blocked = rp && rp.company_policy === "blocked";
                        return (
                          <li key={reqCode}>
                            <button
                              type="button"
                              onClick={() => openDrawer(reqCode)}
                              className="w-full flex items-center gap-2.5 py-2.5 px-1 bg-transparent border-0 text-left [font-family:inherit] cursor-pointer hover:bg-hover rounded-md"
                            >
                              <span
                                className={
                                  "w-5 h-5 rounded-full inline-flex items-center justify-center flex-none " +
                                  (ok
                                    ? "bg-success-bg text-success"
                                    : blocked
                                    ? "bg-error-bg text-error"
                                    : "bg-warning-bg text-warning")
                                }
                              >
                                <Icon d={ok ? I.check : blocked ? I.lock : I.alert} size={12} stroke={2.4} />
                              </span>
                              <span className="flex-1 min-w-0">
                                <b className="block text-sm font-medium text-strong truncate">
                                  {rp?.name || reqCode}
                                </b>
                                <span className="block text-[13px] text-muted">
                                  {ok
                                    ? "Đang dùng · Đáp ứng"
                                    : blocked
                                    ? "Công ty không cho phép"
                                    : "Chưa cài · Sẽ cài kèm"}
                                </span>
                              </span>
                              <Icon d={I.arrowR} size={14} className="text-faint flex-none" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>

                {/* 2. Reverse dependents */}
                {selDependentsAll.length > 0 ? (
                  <section>
                    <h3 className="m-0 mb-2 text-[12px] font-semibold text-muted uppercase tracking-wide">
                      Tính năng phụ thuộc gói này ({selDependentsAll.length})
                    </h3>
                    <ul className="m-0 p-0 list-none divide-y divide-line border-y border-line">
                      {selDependentsAll.map((dp) => (
                        <li key={dp.code}>
                          <button
                            type="button"
                            onClick={() => openDrawer(dp.code)}
                            className="w-full flex items-center justify-between gap-2 py-2.5 px-1 bg-transparent border-0 text-left [font-family:inherit] cursor-pointer hover:bg-hover rounded-md"
                          >
                            <span className="text-sm font-medium text-strong truncate">
                              {dp.name}
                            </span>
                            <PolicyBadge pack={dp} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {/* 3. Optional enhancements */}
                {(sel.enhances || []).length > 0 ? (
                  <section>
                    <h3 className="m-0 mb-2 text-[12px] font-semibold text-muted uppercase tracking-wide">
                      Liên kết mở rộng tùy chọn
                    </h3>
                    <ul className="m-0 p-0 list-none divide-y divide-line border-y border-line">
                      {(sel.enhances || []).map((enh) => {
                        const ep = packMap[enh.code];
                        const linked = sel.effective_available && ep && ep.effective_available;
                        return (
                          <li key={enh.code}>
                            <button
                              type="button"
                              onClick={() => openDrawer(enh.code)}
                              className="w-full flex items-start gap-2.5 py-2.5 px-1 bg-transparent border-0 text-left [font-family:inherit] cursor-pointer hover:bg-hover rounded-md"
                            >
                              <span
                                className={
                                  "w-5 h-5 rounded-full inline-flex items-center justify-center flex-none mt-0.5 " +
                                  (linked ? "bg-primary-50 text-primary" : "bg-subtle-bg text-muted")
                                }
                              >
                                <Icon d={I.link} size={12} stroke={2.2} />
                              </span>
                              <span className="flex-1 min-w-0">
                                <span className="flex items-center justify-between gap-2">
                                  <b className="text-sm font-medium text-strong truncate">
                                    {ep?.name || enh.code}
                                  </b>
                                  <span
                                    className={
                                      "text-xs font-medium flex-none " +
                                      (linked ? "text-primary" : "text-muted")
                                    }
                                  >
                                    {linked ? "Đang liên kết" : "Tùy chọn"}
                                  </span>
                                </span>
                                <span className="block text-[13px] text-muted mt-0.5 leading-5">
                                  {enh.note}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ) : null}

                {/* 4. LangBot runtime check */}
                {sel.code === "langbot" && lbStatus ? (
                  <section>
                    <h3 className="m-0 mb-2 text-[12px] font-semibold text-muted uppercase tracking-wide">
                      Trạng thái máy chủ LangBot
                    </h3>
                    <div className="flex items-start gap-2.5 rounded-lg bg-subtle-bg px-3.5 py-2.5 text-sm">
                      <span
                        className={
                          "w-5 h-5 rounded-full inline-flex items-center justify-center flex-none mt-0.5 " +
                          (lbStatus.reachable
                            ? "bg-success-bg text-success"
                            : "bg-warning-bg text-warning")
                        }
                      >
                        <Icon d={lbStatus.reachable ? I.check : I.alert} size={12} stroke={2.4} />
                      </span>
                      <div className="min-w-0">
                        <b className="block text-sm font-medium text-strong">
                          {lbStatus.instance_url}
                        </b>
                        <span className="block text-[13px] text-muted">
                          {lbStatus.reachable
                            ? "Đang hoạt động · Quản trị qua CLI lbctl"
                            : "Chưa khởi chạy · Triển khai bằng CLI lbctl"}
                        </span>
                      </div>
                    </div>
                  </section>
                ) : null}

                {/* 5. Screens owned by this pack */}
                {(sel.screens || []).length > 0 ? (
                  <section>
                    <h3 className="m-0 mb-2 text-[12px] font-semibold text-muted uppercase tracking-wide">
                      Màn hình thuộc tính năng ({sel.screens.length})
                    </h3>
                    <div className="flex flex-col divide-y divide-line border-y border-line">
                      {sel.screens.map((scr) =>
                        sel.effective_available || (isAdmin && sel.company_policy !== "blocked") ? (
                          <a
                            key={scr}
                            href={`#/${scr}`}
                            onClick={closeDrawer}
                            className="flex items-center justify-between py-2.5 px-1 text-sm text-strong no-underline hover:text-primary hover:bg-hover rounded-md"
                          >
                            <span>{SCREEN_LABELS[scr] || scr}</span>
                            <Icon d={I.arrowR} size={14} className="text-faint" />
                          </a>
                        ) : (
                          <div
                            key={scr}
                            className="flex items-center justify-between py-2.5 px-1 text-sm text-muted"
                          >
                            <span>{SCREEN_LABELS[scr] || scr}</span>
                            <span className="text-[13px] text-faint">
                              {sel.company_policy === "blocked" ? "Công ty khóa" : "Cần cài gói"}
                            </span>
                          </div>
                        ),
                      )}
                    </div>
                  </section>
                ) : null}
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Shell>
  );
}
