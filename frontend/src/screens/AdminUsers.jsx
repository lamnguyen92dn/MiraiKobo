import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, SearchInput, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const ROLE_OPTIONS = [
  ["employee", "Chuyên viên"],
  ["approver", "Người phê duyệt"],
  ["manager", "Trưởng phòng"],
  ["director", "Ban Giám đốc"],
  ["admin", "Quản trị hệ thống"],
];

const ROLE_LABELS = {
  employee: "Chuyên viên",
  approver: "Người phê duyệt",
  manager: "Trưởng phòng",
  director: "Ban Giám đốc",
  admin: "Quản trị hệ thống",
  maker: "Biên tập",
};

export default function AdminUsers() {
  const auth = useAuth();
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [units, setUnits] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  // Create user modal
  const [userModal, setUserModal] = useState(false);
  const [uName, setUName] = useState("");
  const [uFull, setUFull] = useState("");
  const [uPass, setUPass] = useState("miraikobo123");
  const [uTitle, setUTitle] = useState("Chuyên viên");
  const [uUnit, setUUnit] = useState("P-TH");
  const [uRoles, setURoles] = useState(["employee"]);

  // Edit user modal
  const [editUser, setEditUser] = useState(null);
  const [editResetPw, setEditResetPw] = useState("");

  // Create unit modal
  const [unitModal, setUnitModal] = useState(false);
  const [unitCode, setUnitCode] = useState("");
  const [unitName, setUnitName] = useState("");
  const [unitHead, setUnitHead] = useState("");
  const [busy, setBusy] = useState(false);
  const [modalErr, setModalErr] = useState("");

  const isAdmin = (auth?.user?.roles || []).includes("admin");

  const load = useCallback(async () => {
    try {
      const [uList, unList] = await Promise.all([api.get("/api/users"), api.get("/api/units")]);
      setUsers(Array.isArray(uList) ? uList : []);
      setUnits(Array.isArray(unList) ? unList : []);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải dữ liệu nhân sự & phòng ban." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function toggleRole(list, setList, role) {
    setList(list.includes(role) ? list.filter((r) => r !== role) : [...list, role]);
  }

  async function handleCreateUser(e) {
    e.preventDefault();
    const uname = uName.trim();
    const full = uFull.trim();
    if (!uname) {
      setModalErr("Vui lòng nhập tên đăng nhập.");
      return;
    }
    if (!/^[a-zA-Z0-9._-]{2,48}$/.test(uname)) {
      setModalErr("Tên đăng nhập phải từ 2–48 ký tự, chỉ gồm chữ không dấu, số và . _ -");
      return;
    }
    if (!full) {
      setModalErr("Vui lòng nhập họ và tên.");
      return;
    }
    if (uPass.trim().length < 6) {
      setModalErr("Mật khẩu khởi tạo phải tối thiểu 6 ký tự.");
      return;
    }
    if (uRoles.length === 0) {
      setModalErr("Vui lòng chọn ít nhất 1 vai trò phân quyền.");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      const created = await api.post("/api/users", {
        username: uname,
        full_name: full,
        password: uPass,
        title: uTitle.trim() || "Chuyên viên",
        unit_id: uUnit,
        roles: uRoles,
      });
      setUserModal(false);
      setUName("");
      setUFull("");
      setUPass("miraikobo123");
      setURoles(["employee"]);
      await load();
      setNotice({ tone: "ok", text: `Đã tạo tài khoản "${created.username}" (${created.full_name}).` });
    } catch (err) {
      setModalErr(err?.message || "Không thể tạo tài khoản.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editUser) return;
    if (!editUser.full_name?.trim()) {
      setModalErr("Họ và tên không được để trống.");
      return;
    }
    if (!editUser.roles || editUser.roles.length === 0) {
      setModalErr("Cần chọn ít nhất 1 vai trò phân quyền.");
      return;
    }
    if (editUser.id === auth?.user?.id && !editUser.roles.includes("admin")) {
      setModalErr("Không thể tự gỡ quyền Quản trị hệ thống khỏi tài khoản đang đăng nhập.");
      return;
    }
    if (editResetPw && editResetPw.trim().length < 6) {
      setModalErr("Mật khẩu đặt lại phải tối thiểu 6 ký tự.");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      await api.patch(`/api/users/${editUser.id}`, {
        full_name: editUser.full_name.trim(),
        title: (editUser.title || "").trim(),
        unit_id: editUser.unit_id,
        roles: editUser.roles,
        active: editUser.active,
        reset_password: editResetPw.trim() ? editResetPw.trim() : null,
      });
      setEditUser(null);
      setEditResetPw("");
      await load();
      setNotice({ tone: "ok", text: `Đã cập nhật tài khoản "${editUser.username}".` });
    } catch (err) {
      setModalErr(err?.message || "Cập nhật tài khoản thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleActive(u) {
    try {
      await api.patch(`/api/users/${u.id}`, { active: !u.active });
      await load();
      setNotice({ tone: "ok", text: `${u.active ? "Đã vô hiệu hóa" : "Đã kích hoạt lại"} tài khoản ${u.username}.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Đổi trạng thái thất bại." });
    }
  }

  async function handleCreateUnit(e) {
    e.preventDefault();
    const code = unitCode.trim();
    const name = unitName.trim();
    if (!code) {
      setModalErr("Vui lòng nhập mã đơn vị.");
      return;
    }
    if (!/^[a-zA-Z0-9._-]{1,32}$/.test(code)) {
      setModalErr("Mã đơn vị chỉ gồm chữ không dấu, số và . _ - (tối đa 32 ký tự).");
      return;
    }
    if (!name) {
      setModalErr("Vui lòng nhập tên đơn vị.");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      const created = await api.post("/api/units", {
        code,
        name,
        head_name: unitHead.trim(),
      });
      setUnitModal(false);
      setUnitCode("");
      setUnitName("");
      setUnitHead("");
      await load();
      setNotice({ tone: "ok", text: `Đã thêm đơn vị "${created.name}" (${created.code}).` });
    } catch (err) {
      setModalErr(err?.message || "Thêm đơn vị thất bại.");
    } finally {
      setBusy(false);
    }
  }

  const filteredUsers = users.filter((u) => {
    if (!q.trim()) return true;
    const term = q.trim().toLowerCase();
    return `${u.username} ${u.full_name} ${u.unit_name} ${u.title}`.toLowerCase().includes(term);
  });

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Nhân sự & Phòng ban"
            meta={<span className="tabular-nums">{users.length} tài khoản · {units.length} đơn vị</span>}
            actions={
              isAdmin ? (
                tab === "users" ? (
                  <button className="btn primary" type="button" onClick={() => { setModalErr(""); setUserModal(true); }}>
                    <Icon d={IC.plus} />
                    Thêm người dùng
                  </button>
                ) : (
                  <button className="btn primary" type="button" onClick={() => { setModalErr(""); setUnitModal(true); }}>
                    <Icon d={IC.plus} />
                    Thêm đơn vị
                  </button>
                )
              ) : null
            }
            tabs={
              <div className="tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === "users"} className={tab === "users" ? "on" : ""} onClick={() => setTab("users")}>
                  Người dùng ({users.length})
                </button>
                <button type="button" role="tab" aria-selected={tab === "units"} className={tab === "units" ? "on" : ""} onClick={() => setTab("units")}>
                  Cơ cấu đơn vị ({units.length})
                </button>
              </div>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          {!isAdmin ? (
            <div className="mb-4 rounded-lg border border-warning/30 bg-warning-bg px-4 py-2.5 text-sm text-warning">
              Chế độ chỉ đọc. Chỉ Quản trị hệ thống mới có quyền tạo/chỉnh sửa tài khoản và phòng ban.
            </div>
          ) : null}

          {tab === "users" ? (
            <section className="card p-0 overflow-hidden" aria-label="Danh sách tài khoản">
              <div className="flex items-center justify-between px-4 py-3 border-b border-line">
                <SearchInput value={q} onChange={setQ} placeholder="Tìm theo tài khoản, họ tên, đơn vị…" label="Tìm người dùng" className="w-72" />
              </div>
              {loading ? (
                <TableSkeleton rows={4} cols={6} />
              ) : filteredUsers.length === 0 ? (
                <EmptyState title="Không tìm thấy người dùng nào" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="table w-full">
                    <thead>
                      <tr>
                        <th>Tài khoản · Họ tên</th>
                        <th>Đơn vị · Chức danh</th>
                        <th>Vai trò</th>
                        <th className="w-28">Trạng thái</th>
                        {isAdmin ? <th className="w-44 text-right">Thao tác</th> : null}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <div className="font-medium text-strong">{u.full_name}</div>
                            <div className="text-xs font-mono text-muted">@{u.username}</div>
                          </td>
                          <td>
                            <div className="text-sm text-strong">{u.unit_name}</div>
                            <div className="text-xs text-muted">{u.title}</div>
                          </td>
                          <td>
                            <div className="flex flex-wrap gap-1">
                              {(u.roles || []).map((r) => (
                                <span key={r} className="chip chip-plain text-[11px]">{ROLE_LABELS[r] || r}</span>
                              ))}
                            </div>
                          </td>
                          <td>
                            <span className={u.active ? "chip chip-ok" : "chip chip-err"}>
                              {u.active ? "Hoạt động" : "Đã khóa"}
                            </span>
                          </td>
                          {isAdmin ? (
                            <td className="text-right whitespace-nowrap">
                              <button className="btn ghost sm" type="button" onClick={() => { setModalErr(""); setEditResetPw(""); setEditUser({ ...u }); }}>
                                Sửa
                              </button>
                              {u.username !== auth?.user?.username ? (
                                <button
                                  className={"btn ghost sm " + (u.active ? "text-error" : "text-success")}
                                  type="button"
                                  onClick={() => handleToggleActive(u)}
                                >
                                  {u.active ? "Khóa" : "Mở khóa"}
                                </button>
                              ) : null}
                            </td>
                          ) : null}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : (
            <section className="card p-0 overflow-hidden" aria-label="Danh sách đơn vị">
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead>
                    <tr>
                      <th className="w-32">Mã đơn vị</th>
                      <th>Tên đơn vị</th>
                      <th>Trưởng đơn vị</th>
                    </tr>
                  </thead>
                  <tbody>
                    {units.map((un) => (
                      <tr key={un.id}>
                        <td className="font-mono text-xs text-muted">{un.code}</td>
                        <td className="font-medium text-strong">{un.name}</td>
                        <td className="text-fg">{un.head_name || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </main>

      <Modal
        open={userModal}
        title="Thêm người dùng mới"
        onClose={() => {
          setUserModal(false);
          setModalErr("");
          setUName("");
          setUFull("");
          setUPass("miraikobo123");
          setUTitle("Chuyên viên");
          setURoles(["employee"]);
        }}
        width={520}
      >
        <form className="flex flex-col gap-3" onSubmit={handleCreateUser} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <label className="af m-0">
              <span className="af-label">Tên đăng nhập</span>
              <input className="input font-mono" required placeholder="minh.nt" value={uName} onChange={(e) => setUName(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Mật khẩu khởi tạo</span>
              <input className="input" required minLength={6} type="password" value={uPass} onChange={(e) => setUPass(e.target.value)} />
            </label>
          </div>
          <label className="af m-0">
            <span className="af-label">Họ và tên</span>
            <input className="input" required placeholder="Nguyễn Tuấn Minh" value={uFull} onChange={(e) => setUFull(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="af m-0">
              <span className="af-label">Chức danh</span>
              <input className="input" required value={uTitle} onChange={(e) => setUTitle(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Đơn vị</span>
              <select className="input" value={uUnit} onChange={(e) => setUUnit(e.target.value)}>
                {units.map((un) => (
                  <option key={un.id} value={un.id}>{un.name}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="af m-0">
            <span className="af-label">Vai trò phân quyền</span>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {ROLE_OPTIONS.map(([val, lbl]) => (
                <label key={val} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" className="accent-primary" checked={uRoles.includes(val)} onChange={() => toggleRole(uRoles, setURoles, val)} />
                  <span>{lbl}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={() => setUserModal(false)}>Hủy</button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang tạo…" : "Tạo tài khoản"}</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(editUser)} title={`Cập nhật tài khoản · @${editUser?.username || ""}`} onClose={() => { setEditUser(null); setEditResetPw(""); setModalErr(""); }} width={520}>
        {editUser ? (
          <form className="flex flex-col gap-3" onSubmit={handleSaveEdit} noValidate>
            {modalErr ? (
              <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
                {modalErr}
              </div>
            ) : null}
            <label className="af m-0">
              <span className="af-label">Họ và tên</span>
              <input className="input" required value={editUser.full_name} onChange={(e) => setEditUser((p) => ({ ...p, full_name: e.target.value }))} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="af m-0">
                <span className="af-label">Chức danh</span>
                <input className="input" value={editUser.title} onChange={(e) => setEditUser((p) => ({ ...p, title: e.target.value }))} />
              </label>
              <label className="af m-0">
                <span className="af-label">Đơn vị</span>
                <select className="input" value={editUser.unit_id} onChange={(e) => setEditUser((p) => ({ ...p, unit_id: e.target.value }))}>
                  {units.map((un) => (
                    <option key={un.id} value={un.id}>{un.name}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="af m-0">
              <span className="af-label">Vai trò phân quyền</span>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {ROLE_OPTIONS.map(([val, lbl]) => (
                  <label key={val} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      className="accent-primary"
                      checked={(editUser.roles || []).includes(val)}
                      onChange={() =>
                        setEditUser((p) => ({
                          ...p,
                          roles: p.roles.includes(val) ? p.roles.filter((r) => r !== val) : [...p.roles, val],
                        }))
                      }
                    />
                    <span>{lbl}</span>
                  </label>
                ))}
              </div>
            </div>
            <label className="af m-0">
              <span className="af-label">Đặt lại mật khẩu (bỏ trống nếu giữ nguyên)</span>
              <input className="input" type="password" minLength={6} placeholder="Tối thiểu 6 ký tự" value={editResetPw} onChange={(e) => setEditResetPw(e.target.value)} />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button className="btn" type="button" onClick={() => setEditUser(null)}>Hủy</button>
              <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu thay đổi"}</button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Modal
        open={unitModal}
        title="Thêm phòng ban / đơn vị"
        onClose={() => {
          setUnitModal(false);
          setModalErr("");
          setUnitCode("");
          setUnitName("");
          setUnitHead("");
        }}
        width={460}
      >
        <form className="flex flex-col gap-3" onSubmit={handleCreateUnit} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Mã đơn vị</span>
            <input className="input font-mono" required placeholder="CTD.KD" value={unitCode} onChange={(e) => setUnitCode(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Tên đơn vị</span>
            <input className="input" required placeholder="Phòng Kinh doanh" value={unitName} onChange={(e) => setUnitName(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Trưởng đơn vị</span>
            <input className="input" placeholder="Nguyễn Văn B" value={unitHead} onChange={(e) => setUnitHead(e.target.value)} />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={() => setUnitModal(false)}>Hủy</button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Thêm đơn vị"}</button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
}
