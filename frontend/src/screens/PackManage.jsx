import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Drawer, EmptyState } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const ROLE_VI = {
  employee: "Chuyên viên",
  approver: "Người phê duyệt",
  manager: "Trưởng phòng",
  director: "Ban Giám đốc",
  admin: "Quản trị hệ thống",
  maker: "Biên tập",
};

const POLICY_CHIP = {
  preinstalled: ["Công ty cài sẵn", "chip chip-info"],
  self_service: ["Cho phép tự cài", "chip chip-ok"],
  blocked: ["Không cho phép", "chip chip-err"],
};

const LEVELS = [
  ["inherit", "Kế thừa", "Áp dụng theo đơn vị cha"],
  ["use", "Sử dụng", "Dùng nghiệp vụ hằng ngày"],
  ["manage", "Quản trị", "Cấu hình, duyệt & báo cáo"],
  ["hide", "Ẩn", "Tắt hoàn toàn tại đơn vị"],
];

const ROLES = [
  ["employee", "Chuyên viên"],
  ["approver", "Người phê duyệt"],
  ["manager", "Trưởng phòng"],
  ["director", "Ban Giám đốc"],
];

const ACTIONS = [
  ["view", "Xem"],
  ["create", "Tạo & Sửa"],
  ["approve", "Phê duyệt"],
  ["configure", "Cấu hình"],
];

function defaultRolePerms(level) {
  if (level === "hide") {
    return { employee: [], approver: [], manager: [], director: [] };
  }
  if (level === "manage") {
    return {
      employee: ["view", "create"],
      approver: ["view", "create", "approve"],
      manager: ["view", "create", "approve", "configure"],
      director: ["view", "approve"],
    };
  }
  return {
    employee: ["view", "create"],
    approver: ["view", "approve"],
    manager: ["view", "create", "approve"],
    director: ["view"],
  };
}

function summarizePerms(perms, effectiveLevel) {
  if (effectiveLevel === "hide") return "Không cấp quyền";
  const p = perms && Object.keys(perms).length > 0 ? perms : defaultRolePerms(effectiveLevel);
  const empCnt = (p.employee || []).length;
  const mgrCnt = (p.manager || []).length;
  return `Chuyên viên ${empCnt}/4 · Trưởng phòng ${mgrCnt}/4 quyền`;
}

export default function PackManage() {
  const auth = useAuth();
  const [viewMode, setViewMode] = useState("by_unit"); // "by_unit" | "matrix"
  const [packFilter, setPackFilter] = useState("installed"); // "installed" | "active_unit" | "available"
  const [units, setUnits] = useState([]);
  const [users, setUsers] = useState([]);
  const [packs, setPacks] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedUnitId, setSelectedUnitId] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [notice, setNotice] = useState(null);

  // Fine-grained Role Permission Drawer state
  const [drawer, setDrawer] = useState(null); // { pack, unit, level, perms }

  const isAdmin = (auth?.user?.roles || []).includes("admin");

  const load = useCallback(async () => {
    try {
      const [u, us, p, a] = await Promise.all([
        api.get("/api/units"),
        api.get("/api/users").catch(() => []),
        api.get("/api/packs"),
        api.get("/api/packs/assignments"),
      ]);
      const uArr = Array.isArray(u) ? u : [];
      setUnits(uArr);
      setUsers(Array.isArray(us) ? us : []);
      setPacks(Array.isArray(p) ? p : []);
      setAssignments(Array.isArray(a) ? a : []);
      setSelectedUnitId((prev) =>
        prev && uArr.some((x) => x.id === prev) ? prev : uArr.find((x) => x.parent_id)?.id || uArr[0]?.id || "",
      );
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải dữ liệu phân quyền gói." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unitMap = useMemo(() => Object.fromEntries(units.map((u) => [u.id, u])), [units]);
  const packMap = useMemo(() => Object.fromEntries(packs.map((p) => [p.code, p])), [packs]);
  const allowedPacks = useMemo(() => packs.filter((p) => p.company_policy !== "blocked"), [packs]);
  const blockedPacks = useMemo(() => packs.filter((p) => p.company_policy === "blocked"), [packs]);

  function getAssignment(packCode, unitId) {
    return assignments.find((a) => a.pack_code === packCode && a.unit_id === unitId) || null;
  }

  function getExplicitLevel(packCode, unitId) {
    return getAssignment(packCode, unitId)?.level || "inherit";
  }

  // Resolve effective level walking up parent_id (e.g. P-TH -> CTD)
  function resolveEffective(packCode, unitId) {
    const pack = packMap[packCode];
    if (!pack || pack.company_policy === "blocked") {
      return { level: "hide", source: "Không cho phép (cấp Công ty)" };
    }
    if (pack.company_policy === "preinstalled" && (!pack.installed || !pack.enabled)) {
      return { level: "hide", source: "Tạm tắt toàn hệ thống" };
    }
    let curId = unitId;
    const seen = new Set();
    while (curId && !seen.has(curId)) {
      seen.add(curId);
      const a = getAssignment(packCode, curId);
      if (a && a.level !== "inherit") {
        const src = curId === unitId ? "Thiết lập trực tiếp" : `Kế thừa từ ${unitMap[curId]?.name || curId}`;
        return { level: a.level, source: src, permissions: a.permissions };
      }
      curId = unitMap[curId]?.parent_id || null;
    }
    return {
      level: "use",
      source: pack.company_policy === "self_service" ? "Nhân viên tự cài" : "Công ty cài sẵn",
      permissions: null,
    };
  }

  async function saveLevel(pack, unit, level, permissions = null) {
    if (!isAdmin) return;
    setSavingKey(`${pack.code}:${unit.id}`);
    setNotice(null);
    try {
      const saved = await api.put(`/api/packs/${pack.code}/assignments`, {
        unit_id: unit.id,
        level,
        permissions,
      });
      setAssignments((prev) => {
        const rest = prev.filter((a) => !(a.pack_code === pack.code && a.unit_id === unit.id));
        return [...rest, saved];
      });
      setNotice({
        tone: "ok",
        text: `Đã lưu phân quyền "${LEVELS.find((l) => l[0] === level)?.[1] || level}" cho gói "${pack.name}" tại ${unit.name}.`,
      });
      return true;
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể cập nhật phân quyền gói." });
      return false;
    } finally {
      setSavingKey("");
    }
  }

  async function handleQuickAllow(pack, targetPolicy = "self_service") {
    if (!isAdmin) return;
    setSavingKey(`install:${pack.code}`);
    setNotice(null);
    try {
      await api.put(`/api/packs/${pack.code}/policy`, { company_policy: targetPolicy, cascade: true });
      await load();
      if (auth?.refreshPacks) await auth.refreshPacks();
      setNotice({
        tone: "ok",
        text: `Đã mở chính sách "${POLICY_CHIP[targetPolicy]?.[0] || targetPolicy}" cho gói "${pack.name}".`,
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể cập nhật chính sách gói." });
    } finally {
      setSavingKey("");
    }
  }

  function openPermDrawer(pack, unit) {
    const explicit = getExplicitLevel(pack.code, unit.id);
    const eff = resolveEffective(pack.code, unit.id);
    const existing = getAssignment(pack.code, unit.id)?.permissions;
    const perms =
      existing && Object.keys(existing).length > 0
        ? JSON.parse(JSON.stringify(existing))
        : defaultRolePerms(eff.level);
    setDrawer({ pack, unit, level: explicit, perms });
  }

  function toggleRoleAction(roleKey, actionKey) {
    setDrawer((prev) => {
      if (!prev) return prev;
      const cur = prev.perms[roleKey] || [];
      const next = cur.includes(actionKey) ? cur.filter((x) => x !== actionKey) : [...cur, actionKey];
      return { ...prev, perms: { ...prev.perms, [roleKey]: next } };
    });
  }

  async function handleSaveDrawer(e) {
    e.preventDefault();
    if (!drawer) return;
    const ok = await saveLevel(drawer.pack, drawer.unit, drawer.level, drawer.perms);
    if (ok) setDrawer(null);
  }

  const selUnit = unitMap[selectedUnitId] || units[0] || null;
  const unitUsers = useMemo(
    () => (selUnit ? users.filter((u) => u.unit_id === selUnit.id || selUnit.id === "CTD") : []),
    [selUnit, users],
  );

  const visiblePacksForUnit = useMemo(() => {
    if (!selUnit) return [];
    if (packFilter === "available") return blockedPacks;
    if (packFilter === "active_unit") {
      return allowedPacks.filter((p) => {
        const eff = resolveEffective(p.code, selUnit.id);
        return eff.level === "use" || eff.level === "manage";
      });
    }
    return allowedPacks;
  }, [selUnit, packFilter, allowedPacks, blockedPacks, assignments]);

  const effectiveBadge = (lvl) => {
    if (lvl === "manage") return ["Đang quản trị", "chip chip-info"];
    if (lvl === "use") return ["Đang sử dụng", "chip chip-ok"];
    return ["Đang ẩn", "chip chip-plain"];
  };

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Phân quyền gói theo đơn vị"
            meta={
              <span className="tabular-nums">
                {units.length} đơn vị · {allowedPacks.length}/{packs.length} gói được phép
              </span>
            }
            actions={
              <div className="flex flex-wrap items-center gap-2">
                <div className="segmented" role="radiogroup" aria-label="Chế độ xem phân quyền">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={viewMode === "by_unit"}
                    className={viewMode === "by_unit" ? "on" : ""}
                    onClick={() => setViewMode("by_unit")}
                  >
                    Theo đơn vị
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={viewMode === "matrix"}
                    className={viewMode === "matrix" ? "on" : ""}
                    onClick={() => setViewMode("matrix")}
                  >
                    Ma trận tổng quan
                  </button>
                </div>
                <a className="btn" href="#/FeatureStore">Kho tính năng</a>
              </div>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          {!isAdmin ? (
            <div className="mb-4 rounded-lg border border-warning/30 bg-warning-bg px-4 py-2.5 text-sm text-warning">
              Chế độ chỉ đọc. Chỉ Quản trị viên mới được phân bổ gói và chỉnh sửa quyền theo đơn vị.
            </div>
          ) : null}

          {loading ? (
            <div className="card p-4"><TableSkeleton rows={6} cols={5} /></div>
          ) : viewMode === "by_unit" ? (
            <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-4 items-start">
              {/* Step 1: Select Org Unit */}
              <aside className="card p-2 flex flex-col gap-0.5" aria-label="Chọn đơn vị để phân quyền">
                <div className="px-2.5 py-2 flex items-center justify-between border-b border-line mb-1">
                  <span className="text-xs font-semibold uppercase text-muted">1. Chọn đơn vị</span>
                  <span className="text-xs text-muted tabular-nums">{units.length}</span>
                </div>
                {units.map((u) => {
                  const on = selUnit?.id === u.id;
                  const activeCount = allowedPacks.filter((p) => {
                    const eff = resolveEffective(p.code, u.id);
                    return eff.level === "use" || eff.level === "manage";
                  }).length;
                  const memberCount = users.filter((usr) => usr.unit_id === u.id).length;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setSelectedUnitId(u.id)}
                      aria-current={on ? "true" : undefined}
                      className={
                        "flex items-center justify-between gap-2 w-full rounded-md border-0 text-left [font-family:inherit] cursor-pointer py-2 pr-2.5 transition-colors " +
                        (u.parent_id ? "pl-5 " : "pl-2.5 ") +
                        (on ? "bg-primary-50 text-primary font-medium" : "bg-transparent text-fg hover:bg-hover")
                      }
                    >
                      <span className="min-w-0">
                        <span className="block text-sm truncate">{u.name}</span>
                        <span className="block text-[11px] text-muted tabular-nums">
                          {u.code} · {u.id === "CTD" ? `${users.length} nhân sự` : `${memberCount} nhân sự`}
                        </span>
                      </span>
                      <span className="chip chip-plain text-[11px] tabular-nums flex-none">
                        {activeCount}/{allowedPacks.length}
                      </span>
                    </button>
                  );
                })}
              </aside>

              {/* Step 2 & 3: Selected Unit's Packs + Granular Permissions */}
              <section className="flex flex-col gap-4" aria-label="Phân quyền gói cho đơn vị">
                {selUnit ? (
                  <>
                    {/* Selected Unit Context Banner */}
                    <div className="card p-4 flex flex-col gap-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="m-0 text-base font-semibold text-strong">{selUnit.name}</h2>
                            <span className="chip chip-plain font-mono text-xs">{selUnit.code}</span>
                          </div>
                          <div className="mt-1 text-xs text-muted">
                            Trưởng đơn vị: <b className="text-strong">{selUnit.head_name || "Chưa gán"}</b>
                            {selUnit.parent_id ? ` · Kế thừa mặc định từ ${unitMap[selUnit.parent_id]?.name || selUnit.parent_id}` : " · Đơn vị gốc (áp dụng mặc định cho các phòng con)"}
                          </div>
                        </div>
                        <div className="segmented" role="radiogroup" aria-label="Lọc gói hiển thị">
                          <button type="button" role="radio" aria-checked={packFilter === "installed"} className={packFilter === "installed" ? "on" : ""} onClick={() => setPackFilter("installed")}>
                            Được phép ({allowedPacks.length})
                          </button>
                          <button type="button" role="radio" aria-checked={packFilter === "active_unit"} className={packFilter === "active_unit" ? "on" : ""} onClick={() => setPackFilter("active_unit")}>
                            Đang dùng
                          </button>
                          <button type="button" role="radio" aria-checked={packFilter === "available"} className={packFilter === "available" ? "on" : ""} onClick={() => setPackFilter("available")}>
                            Không cho phép ({blockedPacks.length})
                          </button>
                        </div>
                      </div>

                      {/* Real users in this unit */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-line text-xs">
                        <span className="text-muted mr-1">Nhân sự áp dụng ({unitUsers.length}):</span>
                        {unitUsers.length === 0 ? (
                          <span className="text-muted">Chưa gán nhân sự · <a className="link" href="#/AdminUsers">Quản lý nhân sự</a></span>
                        ) : (
                          unitUsers.slice(0, 8).map((u) => (
                            <span key={u.id} className="chip chip-plain text-[11px]">
                              {u.full_name} ({(u.roles || []).map((r) => ROLE_VI[r] || r).join(", ")})
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Packs & Permissions List for Selected Unit */}
                    <div className="card p-0 overflow-hidden">
                      {visiblePacksForUnit.length === 0 ? (
                        <EmptyState title="Không có gói nào trong bộ lọc này" />
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="table w-full">
                            <thead>
                              <tr>
                                <th>2. Gói tính năng & Phụ thuộc</th>
                                <th className="w-44">Hiệu lực tại đơn vị</th>
                                <th className="w-44">3. Mức áp dụng</th>
                                <th className="w-40 text-right">Quyền theo vai trò</th>
                              </tr>
                            </thead>
                            <tbody>
                              {visiblePacksForUnit.map((p) => {
                                const [polLbl, polCls] = POLICY_CHIP[p.company_policy] || POLICY_CHIP.self_service;
                                if (p.company_policy === "blocked") {
                                  return (
                                    <tr key={p.code}>
                                      <td>
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span className="font-medium text-strong">{p.name}</span>
                                          <span className={polCls}>{polLbl}</span>
                                        </div>
                                        <div className="text-xs text-muted mt-0.5">
                                          {p.category} · {(p.requires || []).length ? `Cần: ${p.requires.map((c) => packMap[c]?.name || c).join(", ")}` : "Chạy độc lập"}
                                        </div>
                                      </td>
                                      <td><span className="chip chip-plain">Khóa cấp Công ty</span></td>
                                      <td className="text-xs text-muted">Cần mở chính sách Công ty trước</td>
                                      <td className="text-right">
                                        <button
                                          className="btn sm primary"
                                          type="button"
                                          disabled={!isAdmin || savingKey === `install:${p.code}`}
                                          onClick={() => handleQuickAllow(p, "self_service")}
                                        >
                                          {savingKey === `install:${p.code}` ? "Đang mở…" : "Cho phép tự cài"}
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                }
                                const explicit = getExplicitLevel(p.code, selUnit.id);
                                const eff = resolveEffective(p.code, selUnit.id);
                                const [effLbl, effCls] = effectiveBadge(eff.level);
                                const busy = savingKey === `${p.code}:${selUnit.id}`;
                                const assignedPerms = getAssignment(p.code, selUnit.id)?.permissions || eff.permissions;
                                const canEdit = p.company_policy === "self_service" || p.enabled;
                                return (
                                  <tr key={p.code}>
                                    <td>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-medium text-strong">{p.name}</span>
                                        <span className={polCls}>{polLbl}</span>
                                        {p.company_policy === "preinstalled" && !p.enabled ? <span className="chip chip-warn">Đang tắt toàn cục</span> : null}
                                      </div>
                                      <div className="text-xs text-muted mt-0.5">
                                        {(p.requires || []).length > 0 ? (
                                          <span>
                                            Phụ thuộc:{" "}
                                            {p.requires.map((rc) => {
                                              const reqEff = resolveEffective(rc, selUnit.id);
                                              const reqName = packMap[rc]?.name || rc;
                                              return (
                                                <span
                                                  key={rc}
                                                  className={reqEff.level === "hide" ? "text-error font-medium mr-1.5" : "text-success mr-1.5"}
                                                >
                                                  {reqName} ({reqEff.level === "hide" ? "đang ẩn" : "đáp ứng"})
                                                </span>
                                              );
                                            })}
                                          </span>
                                        ) : (
                                          <span>Gói độc lập · {p.category}</span>
                                        )}
                                      </div>
                                    </td>
                                    <td>
                                      <span className={effCls}>{effLbl}</span>
                                      <div className="text-[11px] text-muted mt-0.5">{eff.source}</div>
                                    </td>
                                    <td>
                                      <select
                                        className="input h-8 text-xs w-36"
                                        value={explicit}
                                        disabled={!isAdmin || busy || !canEdit}
                                        onChange={(e) => saveLevel(p, selUnit, e.target.value)}
                                        aria-label={`Quyền gói ${p.name} tại ${selUnit.name}`}
                                      >
                                        {LEVELS.map(([val, lbl]) => (
                                          <option key={val} value={val}>{lbl}</option>
                                        ))}
                                      </select>
                                    </td>
                                    <td className="text-right">
                                      <div className="text-[11px] text-muted mb-1">
                                        {summarizePerms(assignedPerms, eff.level)}
                                      </div>
                                      <button
                                        className="btn sm"
                                        type="button"
                                        disabled={!canEdit}
                                        onClick={() => openPermDrawer(p, selUnit)}
                                      >
                                        Phân quyền chi tiết
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <EmptyState title="Chưa có đơn vị nào" />
                )}
              </section>
            </div>
          ) : (
            /* Matrix Overview Mode */
            <section className="card p-0 overflow-hidden" aria-label="Ma trận phân bổ tính năng">
              {allowedPacks.length === 0 ? (
                <EmptyState title="Chưa có gói tính năng nào được Công ty cho phép" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="table w-full min-w-[820px]">
                    <thead>
                      <tr>
                        <th className="w-60">Gói tính năng</th>
                        <th className="w-36">Chính sách</th>
                        {units.map((u) => (
                          <th key={u.id} className="text-center">
                            <span className="block font-medium text-strong">{u.name.replace(/^Phòng\s+/i, "")}</span>
                            <span className="block text-[11px] font-mono text-muted font-normal">{u.code}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {allowedPacks.map((p) => {
                        const [polLbl, polCls] = POLICY_CHIP[p.company_policy] || POLICY_CHIP.self_service;
                        const canEdit = p.company_policy === "self_service" || p.enabled;
                        return (
                          <tr key={p.code}>
                            <td>
                              <div className="font-medium text-strong">{p.name}</div>
                              <div className="text-xs font-mono text-muted">{p.code}</div>
                            </td>
                            <td>
                              <span className={polCls}>{polLbl}</span>
                            </td>
                            {units.map((u) => {
                              const level = getExplicitLevel(p.code, u.id);
                              const busy = savingKey === `${p.code}:${u.id}`;
                              return (
                                <td key={u.id} className="text-center">
                                  <select
                                    className="input h-8 text-xs w-28 mx-auto"
                                    value={level}
                                    disabled={!isAdmin || busy || !canEdit}
                                    onChange={(e) => saveLevel(p, u, e.target.value)}
                                    aria-label={`Quyền gói ${p.name} tại ${u.name}`}
                                  >
                                    {LEVELS.map(([val, lbl]) => (
                                      <option key={val} value={val}>{lbl}</option>
                                    ))}
                                  </select>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Fine-grained Unit x Pack x Role Permissions Drawer */}
      <Drawer
        open={Boolean(drawer)}
        title={drawer ? `Phân quyền · ${drawer.pack.name}` : ""}
        onClose={() => setDrawer(null)}
        width={540}
      >
        {drawer ? (
          <form className="flex flex-col gap-5" onSubmit={handleSaveDrawer}>
            <div className="rounded-lg border border-line p-3.5 bg-hover text-sm">
              <div className="font-semibold text-strong">{drawer.unit.name} ({drawer.unit.code})</div>
              <div className="text-xs text-muted mt-0.5">
                Gói: <b>{drawer.pack.name}</b> · v{drawer.pack.version}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase text-muted">Mức áp dụng tại đơn vị</span>
              <div className="grid grid-cols-2 gap-2">
                {LEVELS.map(([val, lbl, hint]) => {
                  const active = drawer.level === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      disabled={!isAdmin}
                      onClick={() =>
                        setDrawer((prev) => ({
                          ...prev,
                          level: val,
                          perms: val === "hide" ? defaultRolePerms("hide") : prev.perms,
                        }))
                      }
                      className={
                        "rounded-lg border p-2.5 text-left cursor-pointer transition-colors " +
                        (active ? "border-primary bg-primary-50 text-primary" : "border-line bg-white hover:bg-hover")
                      }
                    >
                      <div className="text-sm font-semibold">{lbl}</div>
                      <div className="text-xs text-muted mt-0.5">{hint}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {drawer.level !== "hide" ? (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase text-muted">Ma trận quyền chi tiết theo vai trò trong đơn vị</span>
                <div className="border border-line rounded-lg overflow-x-auto">
                  <table className="table w-full text-sm">
                    <thead>
                      <tr>
                        <th>Vai trò</th>
                        {ACTIONS.map(([ak, al]) => (
                          <th key={ak} className="text-center text-xs">{al}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ROLES.map(([rk, rl]) => (
                        <tr key={rk}>
                          <td className="font-medium text-strong">{rl}</td>
                          {ACTIONS.map(([ak, al]) => {
                            const checked = (drawer.perms?.[rk] || []).includes(ak);
                            return (
                              <td key={ak} className="text-center">
                                <input
                                  type="checkbox"
                                  className="accent-primary w-4 h-4 cursor-pointer"
                                  disabled={!isAdmin}
                                  checked={checked}
                                  onChange={() => toggleRoleAction(rk, ak)}
                                  aria-label={`${rl} - ${al}`}
                                />
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-3 border-t border-line">
              <button className="btn" type="button" onClick={() => setDrawer(null)}>Đóng</button>
              {isAdmin ? (
                <button className="btn primary" type="submit" disabled={Boolean(savingKey)}>
                  {savingKey ? "Đang lưu…" : "Lưu phân quyền"}
                </button>
              ) : null}
            </div>
          </form>
        ) : null}
      </Drawer>
    </Shell>
  );
}
