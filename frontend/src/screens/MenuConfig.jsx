import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, ListSkeleton } from "../shared/motion.jsx";
import { SCREENS } from "../screens.js";

export default function MenuConfig() {
  const auth = useAuth();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [newGroupName, setNewGroupName] = useState("");
  const [addScreenTarget, setAddScreenTarget] = useState({ groupIdx: 0, screen: SCREENS[0]?.name || "Workspace", label: "" });

  const isAdmin = (auth?.user?.roles || []).includes("admin");

  useEffect(() => {
    let active = true;
    api
      .get("/api/menu")
      .then((res) => {
        if (active) setGroups(Array.isArray(res) ? res : []);
      })
      .catch((err) => {
        if (active) setNotice({ tone: "err", text: err?.message || "Không thể tải cấu hình menu." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function moveGroup(idx, dir) {
    const next = idx + dir;
    if (next < 0 || next >= groups.length) return;
    setGroups((prev) => {
      const copy = [...prev];
      [copy[idx], copy[next]] = [copy[next], copy[idx]];
      return copy;
    });
  }

  function removeItem(gIdx, iIdx) {
    setGroups((prev) =>
      prev.map((g, idx) =>
        idx === gIdx ? { ...g, items: g.items.filter((_, k) => k !== iIdx) } : g,
      ),
    );
  }

  function moveItem(gIdx, iIdx, dir) {
    setGroups((prev) =>
      prev.map((g, idx) => {
        if (idx !== gIdx) return g;
        const next = iIdx + dir;
        if (next < 0 || next >= g.items.length) return g;
        const items = [...g.items];
        [items[iIdx], items[next]] = [items[next], items[iIdx]];
        return { ...g, items };
      }),
    );
  }

  function renameGroup(gIdx, label) {
    setGroups((prev) => prev.map((g, idx) => (idx === gIdx ? { ...g, label } : g)));
  }

  function addGroup(e) {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    setGroups((prev) => [
      ...prev,
      { id: `grp-${Date.now()}`, label: newGroupName.trim(), items: [] },
    ]);
    setNewGroupName("");
  }

  function removeGroup(gIdx) {
    setGroups((prev) => {
      const next = prev.filter((_, idx) => idx !== gIdx);
      setAddScreenTarget((t) => ({
        ...t,
        groupIdx: Math.min(t.groupIdx, Math.max(0, next.length - 1)),
      }));
      return next;
    });
  }

  function addScreenToGroup(e) {
    e.preventDefault();
    const gIdx = Number(addScreenTarget.groupIdx);
    if (Number.isNaN(gIdx) || !groups[gIdx]) return;
    const found = SCREENS.find((s) => s.name === addScreenTarget.screen);
    const label = addScreenTarget.label.trim() || found?.title || addScreenTarget.screen;
    setGroups((prev) =>
      prev.map((g, idx) =>
        idx === gIdx
          ? {
              ...g,
              items: [
                ...g.items,
                {
                  key: `${addScreenTarget.screen.toLowerCase()}-${Date.now()}`,
                  label,
                  icon: "grid",
                  screen: addScreenTarget.screen,
                  badge: null,
                },
              ],
            }
          : g,
      ),
    );
    setAddScreenTarget((prev) => ({ ...prev, label: "" }));
  }

  async function handleSave() {
    if (groups.length === 0) {
      setNotice({ tone: "err", text: "Thanh điều hướng phải có ít nhất 1 nhóm menu." });
      return;
    }
    if (groups.some((g) => !String(g.label || "").trim())) {
      setNotice({ tone: "err", text: "Tên nhóm menu không được để trống." });
      return;
    }
    const totalItems = groups.reduce((acc, g) => acc + (g.items?.length || 0), 0);
    if (totalItems === 0) {
      setNotice({ tone: "err", text: "Thanh điều hướng phải giữ lại ít nhất 1 màn hình." });
      return;
    }
    setSaving(true);
    setNotice(null);
    try {
      const cleaned = groups.map((g) => ({ ...g, label: g.label.trim() }));
      const saved = await api.put("/api/menu", cleaned);
      setGroups(Array.isArray(saved) ? saved : cleaned);
      if (auth?.refreshMenu) await auth.refreshMenu();
      setNotice({ tone: "ok", text: "Đã lưu cấu hình menu vào PostgreSQL và cập nhật thanh điều hướng." });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Lưu cấu hình menu thất bại." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Cấu hình thanh điều hướng"
            meta={<span className="tabular-nums">{groups.length} nhóm menu</span>}
            actions={
              <button className="btn primary" type="button" disabled={saving || !isAdmin} onClick={handleSave}>
                {saving ? "Đang lưu…" : "Lưu cấu hình"}
              </button>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          {!isAdmin ? (
            <div className="mb-4 rounded-lg border border-warning/30 bg-warning-bg px-4 py-2.5 text-sm text-warning">
              Tài khoản hiện tại chỉ có quyền xem. Chỉ Quản trị viên mới được chỉnh sửa menu toàn hệ thống.
            </div>
          ) : null}

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
            <section className="flex flex-col gap-3" aria-label="Danh sách nhóm menu">
              {loading ? (
                <div className="card p-5"><ListSkeleton rows={5} /></div>
              ) : groups.length === 0 ? (
                <div className="card p-5"><EmptyState title="Chưa có nhóm menu nào" /></div>
              ) : (
                groups.map((g, gIdx) => (
                  <div key={g.id || gIdx} className="card p-0 overflow-hidden">
                    <div className="flex items-center gap-2 px-4 py-2.5 bg-hover border-b border-line">
                      <input
                        className="input h-8 text-sm font-semibold flex-1"
                        value={g.label}
                        disabled={!isAdmin}
                        onChange={(e) => renameGroup(gIdx, e.target.value)}
                        aria-label={`Tên nhóm ${gIdx + 1}`}
                      />
                      <button className="btn ghost sm" type="button" disabled={!isAdmin || gIdx === 0} onClick={() => moveGroup(gIdx, -1)}>
                        Lên
                      </button>
                      <button className="btn ghost sm" type="button" disabled={!isAdmin || gIdx === groups.length - 1} onClick={() => moveGroup(gIdx, 1)}>
                        Xuống
                      </button>
                      <button className="btn ghost sm text-error" type="button" disabled={!isAdmin} onClick={() => removeGroup(gIdx)}>
                        Xóa nhóm
                      </button>
                    </div>
                    <ul className="list-none m-0 p-2 divide-y divide-line">
                      {(g.items || []).length === 0 ? (
                        <li className="px-2 py-3 text-xs text-muted">Nhóm chưa có mục nào.</li>
                      ) : (
                        g.items.map((item, iIdx) => (
                          <li key={item.key || `${item.screen}-${iIdx}`} className="flex items-center gap-2 px-2 py-2">
                            <span className="flex-1 min-w-0">
                              <span className="text-sm font-medium text-strong">{item.label}</span>
                              <span className="ml-2 font-mono text-xs text-muted">#{item.screen}</span>
                            </span>
                            <button className="btn ghost sm" type="button" disabled={!isAdmin || iIdx === 0} onClick={() => moveItem(gIdx, iIdx, -1)}>
                              ↑
                            </button>
                            <button className="btn ghost sm" type="button" disabled={!isAdmin || iIdx === g.items.length - 1} onClick={() => moveItem(gIdx, iIdx, 1)}>
                              ↓
                            </button>
                            <button className="btn ghost sm text-error" type="button" disabled={!isAdmin} onClick={() => removeItem(gIdx, iIdx)}>
                              Gỡ
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                ))
              )}
            </section>

            <aside className="flex flex-col gap-4">
              <form className="card p-4 flex flex-col gap-3" onSubmit={addGroup}>
                <h2 className="m-0 text-sm font-semibold text-strong">Thêm nhóm mới</h2>
                <input
                  className="input"
                  placeholder="Ví dụ: Vận hành nội bộ"
                  value={newGroupName}
                  disabled={!isAdmin}
                  onChange={(e) => setNewGroupName(e.target.value)}
                />
                <button className="btn" type="submit" disabled={!isAdmin || !newGroupName.trim()}>
                  <Icon d={IC.plus} />
                  Thêm nhóm
                </button>
              </form>

              <form className="card p-4 flex flex-col gap-3" onSubmit={addScreenToGroup}>
                <h2 className="m-0 text-sm font-semibold text-strong">Gắn màn hình vào nhóm</h2>
                <label className="af m-0">
                  <span className="af-label">Nhóm đích</span>
                  <select
                    className="input"
                    disabled={!isAdmin || groups.length === 0}
                    value={addScreenTarget.groupIdx}
                    onChange={(e) => setAddScreenTarget((p) => ({ ...p, groupIdx: Number(e.target.value) }))}
                  >
                    {groups.map((g, idx) => (
                      <option key={g.id || idx} value={idx}>{g.label}</option>
                    ))}
                  </select>
                </label>
                <label className="af m-0">
                  <span className="af-label">Màn hình</span>
                  <select
                    className="input"
                    disabled={!isAdmin}
                    value={addScreenTarget.screen}
                    onChange={(e) => setAddScreenTarget((p) => ({ ...p, screen: e.target.value }))}
                  >
                    {SCREENS.map((s) => (
                      <option key={s.name} value={s.name}>{s.title} ({s.name})</option>
                    ))}
                  </select>
                </label>
                <label className="af m-0">
                  <span className="af-label">Nhãn hiển thị (tùy chọn)</span>
                  <input
                    className="input"
                    disabled={!isAdmin}
                    placeholder="Mặc định theo tên màn hình"
                    value={addScreenTarget.label}
                    onChange={(e) => setAddScreenTarget((p) => ({ ...p, label: e.target.value }))}
                  />
                </label>
                <button className="btn primary" type="submit" disabled={!isAdmin || groups.length === 0}>
                  <Icon d={IC.plus} />
                  Thêm vào nhóm
                </button>
              </form>
            </aside>
          </div>
        </div>
      </main>
    </Shell>
  );
}
