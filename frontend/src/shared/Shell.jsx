import { useEffect, useId, useMemo, useRef, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { SCREENS } from "../screens.js";
import { NAVI } from "./nav.js";
import { IC, Icon, Modal } from "./ui.jsx";
import LangBotDrawer from "./LangBotDrawer.jsx";
import { AnimatePresence, motion, MOTION_VARIANTS } from "./motion.jsx";
import { PopoverMenu, useBackdropPointerClose, useDismissableLayer } from "./overlay.jsx";

const ICON = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

function Count({ children }) {
  return <span className="ml-auto inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-error px-1.5 text-xs font-semibold leading-none text-white tabular-nums">{children}</span>;
}

function CommandPalette({ open, onClose }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const panelRef = useRef(null);
  const backdropHandlers = useBackdropPointerClose(onClose);

  useDismissableLayer({
    open,
    onClose,
    containerRef: panelRef,
    closeOnOutsidePointer: false,
    closeOnEscape: true,
    closeOnRouteChange: true,
    restoreFocus: true,
    autoFocusContainer: false,
    lockBodyScroll: true,
  });

  useEffect(() => {
    if (!open) {
      setQ("");
      setHits([]);
      setActiveIdx(0);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !q.trim()) {
      setHits([]);
      return;
    }
    let alive = true;
    const t = setTimeout(() => {
      api.get(`/api/search?q=${encodeURIComponent(q.trim())}`).then((r) => {
        if (alive && Array.isArray(r)) setHits(r);
      }).catch(() => {});
    }, 120);
    return () => { alive = false; clearTimeout(t); };
  }, [open, q]);

  const term = q.trim().toLowerCase();
  const screenMatches = useMemo(
    () =>
      SCREENS.filter(
        (s) => !term || s.title.toLowerCase().includes(term) || s.name.toLowerCase().includes(term) || s.code.toLowerCase().includes(term),
      ).slice(0, 12),
    [term],
  );

  const flatItems = useMemo(
    () => [
      ...hits.map((h) => ({ key: `h-${h.kind}-${h.id}`, screen: h.screen, item: h })),
      ...screenMatches.map((s) => ({ key: `s-${s.name}`, screen: s.name, item: null })),
    ],
    [hits, screenMatches],
  );

  useEffect(() => {
    setActiveIdx(0);
  }, [term, hits.length]);

  const go = (screen, item) => {
    if (item?.kind === "task" && item?.id) {
      location.hash = `#/GvData?task=${encodeURIComponent(item.id)}`;
    } else {
      location.hash = `#/${screen}`;
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="cmd-backdrop"
          className="dlg-backdrop"
          variants={MOTION_VARIANTS.backdrop}
          initial="initial"
          animate="animate"
          exit="exit"
          {...backdropHandlers}
        >
          <motion.div
            key="cmd-panel"
            ref={panelRef}
            className="w-full max-w-[560px] rounded-xl border border-line bg-white shadow-pop overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm nhanh"
            variants={MOTION_VARIANTS.modal}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
              <Icon d={IC.search} size={16} />
              <input
                autoFocus
                className="w-full border-0 bg-transparent text-sm text-strong outline-none"
                placeholder="Tìm màn hình, gói tính năng, bảng dữ liệu, công việc…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (flatItems.length === 0) return;
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIdx((i) => (i + 1) % flatItems.length);
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIdx((i) => (i - 1 + flatItems.length) % flatItems.length);
                  } else if (e.key === "Home") {
                    e.preventDefault();
                    setActiveIdx(0);
                  } else if (e.key === "End") {
                    e.preventDefault();
                    setActiveIdx(flatItems.length - 1);
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    const picked = flatItems[activeIdx] || flatItems[0];
                    if (picked) go(picked.screen, picked.item);
                  }
                }}
              />
              <button type="button" className="btn ghost sm" onClick={onClose}>Đóng</button>
            </div>
            <div className="max-h-[420px] overflow-y-auto p-2 flex flex-col gap-1" role="listbox" aria-label="Kết quả tìm kiếm">
              {hits.length > 0 ? (
                <>
                  <div className="px-2.5 pt-1.5 pb-1 text-xs font-semibold text-muted">Kết quả từ hệ thống</div>
                  {hits.map((h, i) => {
                    const isAct = i === activeIdx;
                    return (
                      <button
                        key={`${h.kind}-${h.id}`}
                        type="button"
                        role="option"
                        aria-selected={isAct}
                        onMouseEnter={() => setActiveIdx(i)}
                        onClick={() => go(h.screen, h)}
                        className={
                          "flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm cursor-pointer border-0 transition-colors " +
                          (isAct ? "bg-primary-50 text-primary" : "bg-transparent hover:bg-hover")
                        }
                      >
                        <span className="min-w-0">
                          <span className="block font-medium text-strong truncate">{h.title}</span>
                          <span className="block text-xs text-muted truncate">{h.subtitle}</span>
                        </span>
                      </button>
                    );
                  })}
                </>
              ) : null}
              {screenMatches.length > 0 ? (
                <>
                  <div className="px-2.5 pt-1.5 pb-1 text-xs font-semibold text-muted">Màn hình</div>
                  {screenMatches.map((s, idx) => {
                    const flatIdx = hits.length + idx;
                    const isAct = flatIdx === activeIdx;
                    return (
                      <button
                        key={s.name}
                        type="button"
                        role="option"
                        aria-selected={isAct}
                        onMouseEnter={() => setActiveIdx(flatIdx)}
                        onClick={() => go(s.name)}
                        className={
                          "flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm cursor-pointer border-0 transition-colors " +
                          (isAct ? "bg-primary-50 text-primary" : "bg-transparent hover:bg-hover")
                        }
                      >
                        <span className={isAct ? "text-primary font-medium" : "text-strong"}>{s.title}</span>
                        <span className="text-xs text-muted tabular-nums">{s.code}</span>
                      </button>
                    );
                  })}
                </>
              ) : hits.length === 0 ? (
                <div className="px-3 py-6 text-center text-sm text-muted">
                  Không tìm thấy kết quả phù hợp cho &ldquo;{q.trim()}&rdquo;.
                </div>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

const CORE_SCREENS = new Set([
  "Workspace",
  "Notifications",
  "FeatureStore",
  "AdminUsers",
  "PackManage",
  "MakerPacks",
  "MakerStudio",
  "MakerPackage",
  "MakerSubmit",
  "StoreReview",
  "StoreInstall",
  "PackHealth",
  "PackRollout",
  "PageBuilder",
  "MenuConfig",
]);

const ADMIN_ONLY_SCREENS = new Set([
  "AdminUsers",
  "PackManage",
  "MenuConfig",
]);

const PACK_NAV_ICON = {
  nguon_du_lieu: "db",
  bang_du_lieu: "table",
  nhap_xuat: "layers",
  tu_dong_hoa: "bolt",
  nhap_xuat_webhook: "flow",
  thung_rac: "book",
  giao_viec: "task",
  phe_duyet_viec: "inbox",
  du_an: "proj",
  nhac_han: "bolt",
  hoi_to: "task",
  bao_cao_tuan: "report",
  diem_k: "award",
  bao_cao_tong_hop: "chart",
  knl: "star",
  tai_lieu: "folder",
  langbot: "ai",
  nghi_phep: "cal",
  phong_hop: "room",
};

const PACK_SCREEN_LABELS = {
  Main: "Nguồn dữ liệu",
  ApiSource: "Nguồn API",
  Tables: "Bảng dữ liệu",
  Fields: "Trường dữ liệu",
  Views: "Chế độ xem",
  ImportExport: "Nhập & Xuất",
  Automations: "Tự động hóa",
  Webhooks: "Webhook",
  Trash: "Thùng rác",
  LangBot: "LangBot · Trợ lý & Bot",
  GvInterface: "Tổng quan",
  GvData: "Bảng công việc",
  GvTaskForm: "Tạo / Hồi tố",
  GvAdmin: "Cấu hình",
  GvApprovals: "Hồ sơ chờ duyệt",
  GvWorkflow: "Luồng duyệt",
  GvProcesses: "Danh mục quy trình",
  GvProjects: "Danh sách dự án",
  GvProjectFlow: "Đề nghị dự án",
  GvAutomation: "Nhắc hạn tự động",
  GvReportK: "Báo cáo tuần & K",
  GvEvaluation: "Đánh giá KNL",
  GvDocuments: "Kho tài liệu",
  GvReports: "Báo cáo tổng hợp",
  LeaveRequests: "Đơn nghỉ phép",
  MeetingRooms: "Đặt phòng họp",
};

function findPackContext(packs, activeScreen) {
  if (!activeScreen || CORE_SCREENS.has(activeScreen)) return null;
  const list = packs || [];
  const owner =
    list.find((p) => p.effective_available && p.open_screen === activeScreen) ||
    list.find((p) => p.effective_available && (p.screens || []).includes(activeScreen)) ||
    list.find((p) => p.installed && p.enabled && p.open_screen === activeScreen) ||
    list.find((p) => p.installed && p.enabled && (p.screens || []).includes(activeScreen)) ||
    list.find((p) => p.open_screen === activeScreen) ||
    list.find((p) => (p.screens || []).includes(activeScreen));
  if (!owner) return null;

  const packMap = Object.fromEntries(list.map((p) => [p.code, p]));
  const relatedCodes = new Set();
  for (const r of owner.requires || []) relatedCodes.add(r);
  for (const e of owner.enhances || []) relatedCodes.add(e.code);
  for (const p of list) {
    if (p.code === owner.code) continue;
    if ((p.requires || []).includes(owner.code)) relatedCodes.add(p.code);
    if ((p.enhances || []).some((e) => e.code === owner.code)) relatedCodes.add(p.code);
  }

  const linkedActive = Array.from(relatedCodes)
    .map((c) => packMap[c])
    .filter((p) => p && p.effective_available && p.open_screen && p.open_screen !== activeScreen);

  return { owner, linkedActive };
}

function safeActiveScreen() {
  try {
    const raw = location.hash.replace(/^#\/?/, "").split(/[?#]/)[0];
    return decodeURIComponent(raw) || "Workspace";
  } catch {
    return "Workspace";
  }
}

const SB_ICONS = {
  plus: "M12 5v14M5 12h14",
  chevDown: "M6 9l6 6 6-6",
  chevRight: "M9 6l6 6-6 6",
  panel: "M4 5h16v14H4zM9 5v14",
  group: "M4 6h16M4 12h10M4 18h14",
  key: "M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6-7V8a6 6 0 1 0-12 0v2H4v11h16V10h-2zm-8-2a4 4 0 1 1 8 0v2H10V8z",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
};

const TREE_SECTIONS = [
  {
    key: "work",
    label: "Công việc",
    icon: "task",
    storeCat: "Công việc",
    categories: new Set(["Công việc", "Báo cáo & Đánh giá"]),
  },
  {
    key: "data",
    label: "Dữ liệu & Tự động",
    icon: "db",
    storeCat: "Dữ liệu & Tự động hóa",
    categories: new Set(["Dữ liệu & Tự động hóa"]),
  },
  {
    key: "people",
    label: "Nhân sự & Hành chính",
    icon: "folder",
    storeCat: "Nhân sự & Tri thức",
    categories: new Set(["Nhân sự & Tri thức", "Hành chính nội bộ"]),
  },
];

function safeActiveBotParam() {
  try {
    const qs = location.hash.split("?")[1] || "";
    return new URLSearchParams(qs).get("bot") || "";
  } catch {
    return "";
  }
}

export function Sidebar({ nav, who, badge, collapsed, onToggleCollapse, onNavigate, onOpenChangePw }) {
  const auth = useAuth();
  const activeScreen = safeActiveScreen();
  const activeBotParam = safeActiveBotParam();
  const isAdmin = (auth?.user?.roles || []).includes("admin");
  const activePackCtx = findPackContext(auth?.packs, activeScreen);
  const [newOpen, setNewOpen] = useState(false);
  const newTriggerRef = useRef(null);
  const newMenuId = useId();
  const [grouped, setGrouped] = useState(() => {
    try {
      return localStorage.getItem("mk_sb_grouped") !== "0";
    } catch {
      return true;
    }
  });
  const [expanded, setExpanded] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mk_sb_tree") || "{}");
      return { langbot: true, work: true, data: true, people: true, ...saved };
    } catch {
      return { langbot: true, work: true, data: true, people: true };
    }
  });

  function toggleSection(key) {
    setExpanded((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem("mk_sb_tree", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function toggleGroupedMode() {
    setGrouped((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("mk_sb_grouped", next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  function handleNewTriggerKeyDown(e) {
    if (!newOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setNewOpen(true);
    }
  }

  const activePacks = (auth?.packs || []).filter(
    (p) => p.effective_available && (p.open_screen || p.integration_url),
  );
  const nonLangbotPacks = activePacks.filter((p) => p.code !== "langbot");
  const lbBots = auth?.langbotData?.bots || [];
  const lbEffective = auth?.langbotData?.effective_by_pack || {};

  const menuGroups = (() => {
    if (!auth?.menu) return { workspace: [], admin: [] };
    const ws = [];
    const adm = [];
    for (const g of auth.menu) {
      const items = (g.items || [])
        .filter((it) => isAdmin || !ADMIN_ONLY_SCREENS.has(it.screen))
        .map((it) => {
          const liveBadge =
            it.screen === "Notifications"
              ? auth?.unreadCount > 0
                ? String(auth.unreadCount)
                : ""
              : it.badge || "";
          return {
            text: it.label,
            d: NAVI[it.icon] || NAVI.grid,
            href: `#/${it.screen}`,
            badge: liveBadge,
            hasBadge: Boolean(liveBadge),
            active: it.screen === activeScreen,
          };
        });
      if (g.id === "workspace") ws.push(...items);
      else adm.push(...items);
    }
    return { workspace: ws, admin: adm };
  })();

  const quickCreateActions = (() => {
    const out = [];
    if (activePacks.some((p) => p.code === "giao_viec")) {
      out.push({ label: "Tạo công việc mới", href: "#/GvTaskForm", icon: "task" });
    }
    if (activePacks.some((p) => p.code === "bang_du_lieu")) {
      out.push({ label: "Tạo bảng dữ liệu", href: "#/Tables", icon: "table" });
    }
    if (auth?.langbotAvailable) {
      out.push({ label: "Tạo Bot LangBot", href: "#/LangBot?new=1", icon: "ai" });
    }
    if (activePacks.some((p) => p.code === "du_an")) {
      out.push({ label: "Tạo dự án mới", href: "#/GvProjects", icon: "proj" });
    }
    out.push({ label: "Cài thêm tính năng", href: "#/FeatureStore", icon: "store" });
    return out;
  })();

  const profile = auth?.user
    ? {
        av: auth.user.avatar,
        name: auth.user.full_name,
        sub: auth.user.unit_name || auth.user.title,
      }
    : who;

  const isPackActive = (p) =>
    activePackCtx?.owner?.code === p.code ||
    p.open_screen === activeScreen ||
    (p.screens || []).includes(activeScreen);

  return (
    <nav className="sidebar" aria-label="Điều hướng chính">
      {/* 1. Brand Header (LangBot style) */}
      <div className="brand">
        <span className="ds-logo" aria-hidden="true">M</span>
        {!collapsed ? (
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="wordmark whitespace-nowrap">MiraiKobo</span>
              <span className="rounded bg-sunken px-1.5 py-0.5 text-[10px] font-medium text-muted leading-none flex-none">
                v1.0
              </span>
            </div>
            <small className="truncate">{auth?.user?.unit_name || "Nền tảng nội bộ"}</small>
          </div>
        ) : null}
        {onToggleCollapse ? (
          <button
            type="button"
            className="icon-btn hidden lg:inline-flex flex-none"
            title={collapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
            aria-label={collapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
            onClick={onToggleCollapse}
          >
            <Icon d={SB_ICONS.panel} size={15} />
          </button>
        ) : null}
        {onNavigate ? (
          <button
            type="button"
            className="icon-btn lg:hidden flex-none"
            aria-label="Đóng thanh điều hướng"
            onClick={onNavigate}
          >
            <Icon d={IC.x} size={16} />
          </button>
        ) : null}
      </div>

      {/* 2. Compact Search + Quick New Toolbar (LangBot style + ADR 0020 PopoverMenu) */}
      <div className="relative">
        <div className={collapsed ? "sb-toolbar flex-col" : "sb-toolbar"}>
          <button
            className="sb-icon-btn"
            type="button"
            title="Tìm kiếm nhanh (Ctrl K)"
            aria-label="Tìm kiếm (Ctrl K)"
            onClick={() => {
              setNewOpen(false);
              auth?.setSearchOpen(true);
            }}
          >
            <Icon d={IC.search} size={15} />
          </button>
          {!collapsed ? (
            <button
              ref={newTriggerRef}
              className="sb-new-btn"
              type="button"
              aria-expanded={newOpen}
              aria-haspopup="menu"
              aria-controls={newOpen ? newMenuId : undefined}
              onClick={() => setNewOpen((v) => !v)}
              onKeyDown={handleNewTriggerKeyDown}
            >
              <Icon d={SB_ICONS.plus} size={14} />
              <span>Tạo mới</span>
            </button>
          ) : (
            <button
              ref={newTriggerRef}
              className="sb-icon-btn"
              type="button"
              title="Tạo mới"
              aria-label="Tạo mới"
              aria-expanded={newOpen}
              aria-haspopup="menu"
              aria-controls={newOpen ? newMenuId : undefined}
              onClick={() => setNewOpen((v) => !v)}
              onKeyDown={handleNewTriggerKeyDown}
            >
              <Icon d={SB_ICONS.plus} size={15} />
            </button>
          )}
        </div>
        <PopoverMenu
          open={newOpen}
          onClose={() => setNewOpen(false)}
          triggerRef={newTriggerRef}
          id={newMenuId}
          ariaLabel="Tạo mới nhanh"
          placement={collapsed ? "right-start" : "bottom-start"}
          offset={collapsed ? 14 : 6}
          minWidth={210}
          matchTriggerWidth={!collapsed}
        >
          {quickCreateActions.map((act) => (
            <a
              key={act.href}
              href={act.href}
              role="menuitem"
              onClick={() => {
                setNewOpen(false);
                if (onNavigate) onNavigate();
              }}
              className="flex items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-strong no-underline hover:bg-hover focus:bg-primary-50 focus:text-primary outline-none transition-colors"
            >
              <svg {...ICON}><path d={NAVI[act.icon] || NAVI.grid} /></svg>
              <span>{act.label}</span>
            </a>
          ))}
        </PopoverMenu>
      </div>

      {/* 3. Scrollable Tree Navigation */}
      <div className="sb-scroll">
        {/* Section 1: Không gian (Home) */}
        <div className="nav-group" role="group" aria-label="Không gian">
          {!collapsed ? <div className="nav-label">Không gian</div> : null}
          {menuGroups.workspace.map((it) => (
            <a
              key={it.href}
              href={it.href}
              title={collapsed ? (it.hasBadge ? `${it.text} (${it.badge})` : it.text) : undefined}
              onClick={onNavigate}
              aria-current={it.active ? "page" : undefined}
              className={"nav-item" + (it.active ? " active" : "") + (collapsed ? " justify-center px-0" : "")}
            >
              <svg {...ICON}><path d={it.d} /></svg>
              {!collapsed ? <span className="truncate">{it.text}</span> : null}
              {!collapsed && it.hasBadge ? <Count>{it.badge}</Count> : null}
              {collapsed && it.hasBadge ? (
                <span className="absolute right-1.5 top-1.5 w-2 h-2 rounded-full bg-error" aria-hidden="true" />
              ) : null}
            </a>
          ))}
        </div>

        {/* Section 2: Ứng dụng của tôi (Collapsible Tree + Live LangBot Bots) */}
        {activePacks.length > 0 ? (
          <div className="nav-group" role="group" aria-label="Ứng dụng của tôi">
            {!collapsed ? (
              <div className="nav-label">
                <span>Ứng dụng của tôi</span>
                <button
                  type="button"
                  onClick={toggleGroupedMode}
                  title={grouped ? "Chuyển sang danh sách phẳng" : "Gom theo nhóm tính năng"}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-faint hover:text-strong hover:bg-hover border-0 bg-transparent cursor-pointer"
                >
                  <Icon d={SB_ICONS.group} size={11} />
                  <span>{grouped ? "Nhóm" : "Phẳng"}</span>
                </button>
              </div>
            ) : (
              <div className="my-1.5 h-px bg-line mx-1" aria-hidden="true" />
            )}

            {/* LangBot Node + Live Bots directly underneath (just like LangBot's Processors tree!) */}
            {auth?.langbotAvailable ? (
              collapsed ? (
                <a
                  href="#/LangBot"
                  title="LangBot"
                  onClick={onNavigate}
                  className={"nav-item justify-center px-0" + (activeScreen === "LangBot" ? " active" : "")}
                >
                  <svg {...ICON}><path d={NAVI.ai} /></svg>
                </a>
              ) : (
                <div>
                  <div className={"sb-tree-head" + (activeScreen === "LangBot" && !activeBotParam ? " active" : "")}>
                    <a
                      href="#/LangBot"
                      onClick={onNavigate}
                      className="sb-tree-toggle"
                    >
                      <svg {...ICON}><path d={NAVI.ai} /></svg>
                      <span className="truncate">LangBot</span>
                    </a>
                    <a
                      href="#/LangBot?new=1"
                      onClick={onNavigate}
                      className="sb-tree-act"
                      title="Tạo Bot mới"
                      aria-label="Tạo Bot mới"
                    >
                      <Icon d={SB_ICONS.plus} size={13} />
                    </a>
                    <button
                      type="button"
                      className="sb-tree-act"
                      aria-label={expanded.langbot ? "Thu gọn LangBot" : "Mở rộng LangBot"}
                      aria-expanded={Boolean(expanded.langbot)}
                      onClick={() => toggleSection("langbot")}
                    >
                      <Icon d={expanded.langbot ? SB_ICONS.chevDown : SB_ICONS.chevRight} size={13} />
                    </button>
                  </div>
                  {expanded.langbot ? (
                    <div className="sb-tree-children">
                      {lbBots.length === 0 ? (
                        <div className="px-2 py-1 text-xs text-faint">Chưa có Bot</div>
                      ) : (
                        lbBots.slice(0, 6).map((b) => {
                          const botAct = activeScreen === "LangBot" && activeBotParam === b.id;
                          return (
                            <a
                              key={b.id}
                              href={`#/LangBot?bot=${encodeURIComponent(b.id)}`}
                              onClick={onNavigate}
                              className={"sb-tree-child" + (botAct ? " active" : "")}
                              title={`${b.name} (${b.model_name})`}
                            >
                              <span
                                className={
                                  "w-1.5 h-1.5 rounded-full flex-none " +
                                  (b.scope === "company"
                                    ? "bg-primary"
                                    : b.scope === "unit"
                                    ? "bg-success"
                                    : "bg-[#d97706]")
                                }
                                aria-hidden="true"
                              />
                              <span className="truncate">{b.name}</span>
                            </a>
                          );
                        })
                      )}
                    </div>
                  ) : null}
                </div>
              )
            ) : null}

            {/* Feature Pack Tree or Flat List */}
            {collapsed || !grouped
              ? nonLangbotPacks.map((p) => {
                  const act = isPackActive(p);
                  return (
                    <a
                      key={p.code}
                      href={`#/${p.open_screen}`}
                      title={collapsed ? p.name : undefined}
                      onClick={onNavigate}
                      aria-current={act ? "page" : undefined}
                      className={"nav-item" + (act ? " active" : "") + (collapsed ? " justify-center px-0" : "")}
                    >
                      <svg {...ICON}><path d={NAVI[PACK_NAV_ICON[p.code]] || NAVI.grid} /></svg>
                      {!collapsed ? <span className="truncate">{p.name}</span> : null}
                      {!collapsed && auth?.langbotAvailable && lbEffective[p.code] ? (
                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#d97706] flex-none" title="Đã kết nối LangBot" />
                      ) : null}
                    </a>
                  );
                })
              : TREE_SECTIONS.map((sec) => {
                  const items = nonLangbotPacks.filter((p) => sec.categories.has(p.category));
                  if (items.length === 0) return null;
                  const isOpen = expanded[sec.key] !== false;
                  return (
                    <div key={sec.key}>
                      <div className="sb-tree-head">
                        <button
                          type="button"
                          className="sb-tree-toggle"
                          onClick={() => toggleSection(sec.key)}
                          aria-expanded={isOpen}
                        >
                          <svg {...ICON}><path d={NAVI[sec.icon] || NAVI.grid} /></svg>
                          <span className="truncate">{sec.label}</span>
                        </button>
                        <a
                          href={`#/FeatureStore?cat=${encodeURIComponent(sec.storeCat)}`}
                          onClick={onNavigate}
                          className="sb-tree-act"
                          title={`Cài thêm trong ${sec.label}`}
                          aria-label={`Cài thêm trong ${sec.label}`}
                        >
                          <Icon d={SB_ICONS.plus} size={13} />
                        </a>
                        <button
                          type="button"
                          className="sb-tree-act"
                          aria-label={isOpen ? `Thu gọn ${sec.label}` : `Mở rộng ${sec.label}`}
                          onClick={() => toggleSection(sec.key)}
                        >
                          <Icon d={isOpen ? SB_ICONS.chevDown : SB_ICONS.chevRight} size={13} />
                        </button>
                      </div>
                      {isOpen ? (
                        <div className="sb-tree-children">
                          {items.map((p) => {
                            const act = isPackActive(p);
                            return (
                              <a
                                key={p.code}
                                href={`#/${p.open_screen}`}
                                onClick={onNavigate}
                                aria-current={act ? "page" : undefined}
                                className={"sb-tree-child" + (act ? " active" : "")}
                              >
                                <svg {...ICON}><path d={NAVI[PACK_NAV_ICON[p.code]] || NAVI.grid} /></svg>
                                <span className="truncate">{p.name}</span>
                                {auth?.langbotAvailable && lbEffective[p.code] ? (
                                  <span
                                    className="ml-auto w-1.5 h-1.5 rounded-full bg-[#d97706] flex-none"
                                    title="Đã kết nối LangBot"
                                  />
                                ) : null}
                              </a>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
          </div>
        ) : null}

        {/* Section 3: Kho & Quản trị (Extensions style) */}
        {menuGroups.admin.length > 0 ? (
          <div className="nav-group" role="group" aria-label="Kho & Quản trị">
            {!collapsed ? (
              <div className="nav-label">Kho & Quản trị</div>
            ) : (
              <div className="my-1.5 h-px bg-line mx-1" aria-hidden="true" />
            )}
            {menuGroups.admin.map((it) => (
              <a
                key={it.href}
                href={it.href}
                title={collapsed ? it.text : undefined}
                onClick={onNavigate}
                aria-current={it.active ? "page" : undefined}
                className={"nav-item" + (it.active ? " active" : "") + (collapsed ? " justify-center px-0" : "")}
              >
                <svg {...ICON}><path d={it.d} /></svg>
                {!collapsed ? <span className="truncate">{it.text}</span> : null}
              </a>
            ))}
          </div>
        ) : null}
      </div>

      {/* 4. Compact Single-Row User Footer (LangBot style) */}
      <div className="side-foot">
        {collapsed ? (
          <div className="flex flex-col items-center gap-1">
            <span className="sb-avatar-dark" title={profile?.name || "Người dùng"}>
              {profile?.av || "MK"}
            </span>
            {auth?.user ? (
              <>
                <button
                  type="button"
                  className="icon-btn"
                  title="Đổi mật khẩu"
                  aria-label="Đổi mật khẩu"
                  onClick={onOpenChangePw}
                >
                  <Icon d={SB_ICONS.key} size={14} />
                </button>
                <button
                  type="button"
                  className="icon-btn hover:text-error"
                  title="Đăng xuất"
                  aria-label="Đăng xuất"
                  onClick={auth.logout}
                >
                  <Icon d={SB_ICONS.logout} size={14} />
                </button>
              </>
            ) : null}
          </div>
        ) : (
          <div className="sb-user-row">
            <span className="sb-avatar-dark">{profile?.av || "MK"}</span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-medium text-strong truncate leading-4">
                {profile?.name || "Người dùng"}
              </div>
              <div className="text-[11px] text-muted truncate leading-4">
                {profile?.sub || ""}
              </div>
            </div>
            {auth?.user ? (
              <div className="flex items-center gap-0.5 flex-none">
                <button
                  type="button"
                  className="sb-tree-act"
                  title="Đổi mật khẩu"
                  aria-label="Đổi mật khẩu"
                  onClick={onOpenChangePw}
                >
                  <Icon d={SB_ICONS.key} size={14} />
                </button>
                <button
                  type="button"
                  className="sb-tree-act hover:text-error"
                  title="Đăng xuất"
                  aria-label="Đăng xuất"
                  onClick={auth.logout}
                >
                  <Icon d={SB_ICONS.logout} size={14} />
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </nav>
  );
}

export default function Shell({ nav, who, badge, children }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem("mk_sb_collapsed") === "1";
    } catch {
      return false;
    }
  });
  const [pwOpen, setPwOpen] = useState(false);
  const [lbDrawerOpen, setLbDrawerOpen] = useState(false);

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("mk_sb_collapsed", next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwMsg, setPwMsg] = useState(null);
  const [pwBusy, setPwBusy] = useState(false);
  const auth = useAuth();
  const activeScreen = safeActiveScreen();
  const packCtx = findPackContext(auth?.packs, activeScreen);
  const boundBinding = packCtx ? auth?.langbotData?.effective_by_pack?.[packCtx.owner.code] : null;
  const boundBot = boundBinding
    ? (auth?.langbotData?.bots || []).find((b) => b.id === boundBinding.bot_id) || null
    : null;

  useDismissableLayer({
    open,
    onClose: () => setOpen(false),
    closeOnOutsidePointer: false,
    closeOnEscape: true,
    closeOnRouteChange: true,
    restoreFocus: true,
    autoFocusContainer: false,
    lockBodyScroll: true,
  });

  async function handleChangePw(e) {
    e.preventDefault();
    if (!curPw) {
      setPwMsg({ tone: "err", text: "Vui lòng nhập mật khẩu hiện tại." });
      return;
    }
    if (newPw.length < 6) {
      setPwMsg({ tone: "err", text: "Mật khẩu mới cần tối thiểu 6 ký tự." });
      return;
    }
    if (newPw === curPw) {
      setPwMsg({ tone: "err", text: "Mật khẩu mới phải khác mật khẩu hiện tại." });
      return;
    }
    if (confirmPw && confirmPw !== newPw) {
      setPwMsg({ tone: "err", text: "Xác nhận mật khẩu mới chưa khớp." });
      return;
    }
    setPwBusy(true);
    setPwMsg(null);
    try {
      await api.post("/api/auth/change-password", {
        current_password: curPw,
        new_password: newPw,
      });
      setCurPw("");
      setNewPw("");
      setConfirmPw("");
      setPwMsg({ tone: "ok", text: "Đã đổi mật khẩu thành công." });
    } catch (err) {
      setPwMsg({ tone: "err", text: err?.message || "Đổi mật khẩu thất bại." });
    } finally {
      setPwBusy(false);
    }
  }

  function closePwModal() {
    setPwOpen(false);
    setCurPw("");
    setNewPw("");
    setConfirmPw("");
    setPwMsg(null);
  }
  return (
    <div className={`shell font-sans text-fg${open ? " nav-open" : ""}${collapsed ? " sb-collapsed" : ""}`}>
      <header className="mobilebar">
        <button className="icon-btn" type="button" aria-label={open ? "Đóng menu" : "Mở menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon d={open ? IC.x : "M4 6h16M4 12h16M4 18h16"} />
        </button>
        <span className="wordmark">MiraiKobo</span>
        <span className="grow"></span>
        <button className="icon-btn" type="button" aria-label="Tìm kiếm nhanh" onClick={() => auth?.setSearchOpen(true)}>
          <Icon d={IC.search} size={16} />
        </button>
      </header>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="nav-scrim"
            className="nav-scrim"
            role="presentation"
            aria-label="Đóng thanh điều hướng"
            variants={MOTION_VARIANTS.backdrop}
            initial="initial"
            animate="animate"
            exit="exit"
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          />
        ) : null}
      </AnimatePresence>
      <Sidebar
        nav={nav}
        who={who}
        badge={badge}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        onNavigate={() => setOpen(false)}
        onOpenChangePw={() => {
          setPwMsg(null);
          setPwOpen(true);
        }}
      />
      {packCtx ? (
        <div className="min-w-0 flex flex-col">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-b border-line bg-white px-7 py-2 text-[13px]">
            <a href="#/FeatureStore" className="text-muted no-underline hover:text-primary whitespace-nowrap">Kho tính năng</a>
            <span className="text-faint">/</span>
            <span className="font-semibold text-strong whitespace-nowrap">{packCtx.owner.name}</span>
            {(packCtx.owner.screens || []).length > 1 ? (
              <>
                <span className="mx-1 h-4 w-px bg-line flex-none" aria-hidden="true" />
                <nav className="flex flex-wrap items-center gap-0.5" aria-label={`Màn hình trong ${packCtx.owner.name}`}>
                  {packCtx.owner.screens.map((scr) => (
                    <a
                      key={scr}
                      href={`#/${scr}`}
                      className={
                        "rounded-md px-2 py-1 text-[13px] font-medium no-underline whitespace-nowrap transition-colors " +
                        (activeScreen === scr ? "bg-primary-50 text-primary font-semibold" : "text-subtle hover:bg-hover hover:text-strong")
                      }
                    >
                      {PACK_SCREEN_LABELS[scr] || scr}
                    </a>
                  ))}
                </nav>
              </>
            ) : null}
            {packCtx.linkedActive.length > 0 ? (
              <>
                <span className="mx-1 h-4 w-px bg-line flex-none" aria-hidden="true" />
                <span className="text-muted whitespace-nowrap">Liên kết đang bật:</span>
                <nav className="flex flex-wrap items-center gap-1" aria-label="Tính năng liên kết đang bật">
                  {packCtx.linkedActive.map((lp) => (
                    <a
                      key={lp.code}
                      href={`#/${lp.open_screen}`}
                      className="rounded-md px-2 py-0.5 text-[13px] text-primary no-underline whitespace-nowrap hover:bg-primary-50 transition-colors"
                    >
                      {lp.name}
                    </a>
                  ))}
                </nav>
              </>
            ) : null}
            {auth?.langbotAvailable && packCtx.owner.code !== "langbot" ? (
              <button
                type="button"
                onClick={() => setLbDrawerOpen(true)}
                className={
                  "ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border cursor-pointer transition-colors whitespace-nowrap [font-family:inherit] " +
                  (boundBot
                    ? "border-[#f59e0b]/40 bg-[#fef3c7] text-[#92400e] hover:bg-[#fde68a]"
                    : "border-line bg-subtle-bg text-subtle hover:border-primary hover:text-primary")
                }
              >
                <Icon d={NAVI.ai} size={13} />
                <span>{boundBot ? `LangBot: ${boundBot.name}` : "Kết nối LangBot"}</span>
              </button>
            ) : null}
          </div>
          {children}
          {auth?.langbotAvailable && packCtx.owner.code !== "langbot" ? (
            <LangBotDrawer
              open={lbDrawerOpen}
              onClose={() => setLbDrawerOpen(false)}
              pack={packCtx.owner}
              screenTitle={PACK_SCREEN_LABELS[activeScreen] || packCtx.owner.name}
            />
          ) : null}
        </div>
      ) : (
        children
      )}
      <CommandPalette open={!!auth?.searchOpen} onClose={() => auth?.setSearchOpen(false)} />
      <Modal open={pwOpen} title="Đổi mật khẩu tài khoản" onClose={closePwModal} width={420}>
        <form className="flex flex-col gap-3" onSubmit={handleChangePw} noValidate>
          {pwMsg ? (
            <div
              role={pwMsg.tone === "err" ? "alert" : "status"}
              className={"rounded-lg px-3 py-2 text-sm " + (pwMsg.tone === "ok" ? "bg-success-bg text-success" : "bg-error-bg text-error")}
            >
              {pwMsg.text}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Mật khẩu hiện tại</span>
            <input className="input" type="password" required value={curPw} onChange={(e) => setCurPw(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Mật khẩu mới (tối thiểu 6 ký tự)</span>
            <input className="input" type="password" required minLength={6} value={newPw} onChange={(e) => setNewPw(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Nhập lại mật khẩu mới</span>
            <input className="input" type="password" placeholder="Nhập lại mật khẩu mới" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={closePwModal}>Hủy</button>
            <button className="btn primary" type="submit" disabled={pwBusy}>{pwBusy ? "Đang lưu…" : "Cập nhật mật khẩu"}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
