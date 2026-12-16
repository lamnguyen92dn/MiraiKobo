import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, Drawer, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { LineChart, HorizontalBarChart, CHART_COLORS } from "../shared/charts.jsx";
import { AnimatedNumber, MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const HEALTH_BADGE = {
  on_track: ["Đúng tiến độ", "chip chip-ok"],
  at_risk: ["Có rủi ro", "chip chip-warn"],
  delayed: ["Chậm tiến độ", "chip chip-err"],
};

const STATUS_LABEL = {
  active: "Đang triển khai",
  in_progress: "Đang triển khai",
  planning: "Đang lập kế hoạch",
  completed: "Hoàn thành",
};

export default function GvProjects() {
  const auth = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [units, setUnits] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  // Project Detail Drawer (real linked tasks + docs + add task directly!)
  const [detail, setDetail] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");
  const [newTaskDue, setNewTaskDue] = useState("2026-12-30");

  // Create project form
  const [name, setName] = useState("");
  const [leadName, setLeadName] = useState("Trần Minh Quân");
  const [unitName, setUnitName] = useState("Phòng CNTT");
  const [startDate, setStartDate] = useState("2026-12-01");
  const [endDate, setEndDate] = useState("2027-03-31");
  const [modalErr, setModalErr] = useState("");
  const [confirmDelId, setConfirmDelId] = useState("");

  const canManage = (auth?.user?.roles || []).some((r) => ["admin", "manager", "approver", "director"].includes(r));

  const load = useCallback(async (pickId) => {
    try {
      const [list, uList, unList] = await Promise.all([
        api.get("/api/projects"),
        api.get("/api/users").catch(() => []),
        api.get("/api/units").catch(() => []),
      ]);
      const arr = Array.isArray(list) ? list : [];
      const uArr = Array.isArray(uList) ? uList.filter((u) => u.active !== false) : [];
      const unArr = Array.isArray(unList) ? unList : [];
      setProjects(arr);
      setUsers(uArr);
      setUnits(unArr);
      if (uArr[0]?.full_name) {
        setNewTaskAssignee((prev) => prev || uArr[0].full_name);
        setLeadName((prev) => prev || uArr[0].full_name);
      }
      if (unArr[0]?.name) setUnitName((prev) => prev || unArr[0].name);
      setSelectedId((prev) => pickId || (prev && arr.some((p) => p.id === prev) ? prev : arr[0]?.id || ""));
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải danh sách dự án." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const active = projects.find((p) => p.id === selectedId) || projects[0] || null;

  async function openProjectDetail(projectId) {
    setSelectedId(projectId);
    try {
      const res = await api.get(`/api/projects/${projectId}/detail`);
      setDetail(res);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải chi tiết dự án." });
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) {
      setModalErr("Vui lòng nhập tên dự án.");
      return;
    }
    if (!startDate || !endDate) {
      setModalErr("Vui lòng chọn ngày bắt đầu và hạn kết thúc.");
      return;
    }
    if (endDate < startDate) {
      setModalErr("Hạn kết thúc không được nhỏ hơn ngày bắt đầu.");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      const created = await api.post("/api/projects", {
        name: name.trim(),
        lead_name: leadName.trim(),
        unit_name: unitName.trim(),
        start_date: startDate,
        end_date: endDate,
        tasks_total: 0,
      });
      setOpen(false);
      setName("");
      await load(created.id);
      await openProjectDetail(created.id);
      setNotice({ tone: "ok", text: `Đã tạo dự án ${created.code} · "${created.name}".` });
    } catch (err) {
      setModalErr(err?.message || "Không thể tạo dự án.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddTaskToProject(e) {
    e.preventDefault();
    if (!detail?.project || !newTaskTitle.trim()) return;
    setBusy(true);
    try {
      await api.post("/api/tasks", {
        title: newTaskTitle.trim(),
        assignee_name: newTaskAssignee || auth?.user?.full_name || "Phạm Thu Hà",
        unit_name: detail.project.unit_name,
        priority: "medium",
        due_date: newTaskDue,
        project_id: detail.project.id,
        project_name: detail.project.name,
      });
      setNewTaskTitle("");
      await load(detail.project.id);
      await openProjectDetail(detail.project.id);
      setNotice({ tone: "ok", text: "Đã thêm công việc vào dự án và tự động cập nhật tiến độ." });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể thêm công việc." });
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleProjectTask(task) {
    if (!detail?.project) return;
    const nextDone = task.status !== "done";
    try {
      await api.patch(`/api/tasks/${task.id}`, {
        status: nextDone ? "done" : "in_progress",
        progress: nextDone ? 100 : 50,
      });
      await load(detail.project.id);
      await openProjectDetail(detail.project.id);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Cập nhật công việc thất bại." });
    }
  }

  async function handleDeleteProject(proj) {
    if (confirmDelId !== proj.id) {
      setConfirmDelId(proj.id);
      return;
    }
    try {
      await api.del(`/api/projects/${proj.id}`);
      setConfirmDelId("");
      if (detail?.project?.id === proj.id) setDetail(null);
      await load("");
      setNotice({ tone: "ok", text: `Đã xóa dự án ${proj.code}.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể xóa dự án." });
    }
  }

  const avgProgress = projects.length
    ? Math.round(projects.reduce((s, p) => s + (p.progress || 0), 0) / projects.length)
    : 0;

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Quản lý dự án"
            meta={<span className="tabular-nums">{projects.length} dự án · Tiến độ TB {avgProgress}%</span>}
            actions={
              <button className="btn primary" type="button" onClick={() => { setModalErr(""); setOpen(true); }}>
                <Icon d={IC.plus} />
                Tạo dự án mới
              </button>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <div className="card p-4">
              <div className="text-[13px] text-muted">Tổng dự án</div>
              <div className="mt-1 text-2xl font-semibold text-strong"><AnimatedNumber value={projects.length} /></div>
            </div>
            <div className="card p-4">
              <div className="text-[13px] text-muted">Đúng tiến độ</div>
              <div className="mt-1 text-2xl font-semibold text-success">
                <AnimatedNumber value={projects.filter((p) => p.health === "on_track").length} />
              </div>
            </div>
            <div className="card p-4">
              <div className="text-[13px] text-muted">Có rủi ro / Chậm</div>
              <div className="mt-1 text-2xl font-semibold text-warning">
                <AnimatedNumber value={projects.filter((p) => p.health !== "on_track").length} />
              </div>
            </div>
            <div className="card p-4">
              <div className="text-[13px] text-muted">Tiến độ trung bình</div>
              <div className="mt-1 text-2xl font-semibold text-primary tabular-nums">
                <AnimatedNumber value={avgProgress} />%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <section className="card p-4 flex flex-col gap-3" aria-label="Biểu đồ tiến độ các dự án">
              <h2 className="m-0 text-sm font-semibold text-strong">So sánh tiến độ dự án (%)</h2>
              {projects.length === 0 ? (
                <EmptyState compact title="Chưa có dữ liệu dự án" />
              ) : (
                <HorizontalBarChart
                  labels={projects.map((p) => p.code)}
                  values={projects.map((p) => p.progress)}
                  colors={projects.map((p) =>
                    p.health === "on_track"
                      ? CHART_COLORS.primary
                      : p.health === "at_risk"
                      ? CHART_COLORS.warning
                      : CHART_COLORS.error,
                  )}
                  unit="%"
                  xMax={100}
                  height={210}
                  ariaLabel="Biểu đồ thanh ngang tiến độ dự án"
                />
              )}
            </section>

            <section className="card p-4 flex flex-col gap-3" aria-label="Xu hướng hoàn thành theo tuần">
              <div className="flex items-center justify-between gap-2">
                <h2 className="m-0 text-sm font-semibold text-strong truncate">
                  Xu hướng tiến độ · {active ? active.name : "Chọn dự án"}
                </h2>
                {active ? <span className="font-mono text-xs text-muted whitespace-nowrap flex-none">{active.code}</span> : null}
              </div>
              {active && (active.weekly_trend || []).length > 0 ? (
                <LineChart
                  labels={active.weekly_trend.map((_, idx) => `T${idx + 1}`)}
                  values={active.weekly_trend}
                  unit="%"
                  yMax={100}
                  height={210}
                  ariaLabel={active.name}
                />
              ) : (
                <EmptyState compact title="Chưa có dữ liệu xu hướng tuần" />
              )}
            </section>
          </div>

          <section className="card p-0 overflow-hidden" aria-label="Danh sách dự án">
            {loading ? (
              <TableSkeleton rows={4} cols={7} />
            ) : projects.length === 0 ? (
              <EmptyState title="Chưa có dự án nào" />
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead>
                    <tr>
                      <th className="w-24">Mã</th>
                      <th>Tên dự án</th>
                      <th className="w-40">Chủ nhiệm · Đơn vị</th>
                      <th className="w-36">Thời hạn</th>
                      <th className="w-32">Sức khỏe</th>
                      <th className="w-24 text-right">Tiến độ</th>
                      <th className="w-36 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p) => {
                      const [hLabel, hCls] = HEALTH_BADGE[p.health] || [p.health, "chip chip-plain"];
                      const on = active?.id === p.id;
                      return (
                        <tr
                          key={p.id}
                          onClick={() => openProjectDetail(p.id)}
                          className={on ? "bg-primary-50/40 cursor-pointer" : "cursor-pointer"}
                        >
                          <td className="font-mono text-xs text-muted whitespace-nowrap">{p.code}</td>
                          <td>
                            <div className="font-medium text-strong hover:text-primary">{p.name}</div>
                            <div className="text-xs text-muted">
                              {STATUS_LABEL[p.status] || p.status} · {p.tasks_done}/{p.tasks_total} công việc
                            </div>
                          </td>
                          <td>
                            <div className="text-sm text-strong">{p.lead_name}</div>
                            <div className="text-xs text-muted">{p.unit_name}</div>
                          </td>
                          <td className="text-xs font-mono text-muted tabular-nums">
                            {p.start_date} → {p.end_date}
                          </td>
                          <td><span className={hCls}>{hLabel}</span></td>
                          <td className="text-right font-semibold tabular-nums">{p.progress}%</td>
                          <td className="text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <button className="btn ghost sm" type="button" onClick={() => openProjectDetail(p.id)}>
                              Chi tiết
                            </button>
                            {canManage ? (
                              confirmDelId === p.id ? (
                                <span className="inline-flex items-center gap-1">
                                  <button className="btn sm danger" type="button" onClick={() => handleDeleteProject(p)}>
                                    Xác nhận xóa
                                  </button>
                                  <button className="btn sm" type="button" onClick={() => setConfirmDelId("")}>
                                    Hủy
                                  </button>
                                </span>
                              ) : (
                                <button className="btn ghost sm text-error" type="button" onClick={() => handleDeleteProject(p)}>
                                  Xóa
                                </button>
                              )
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Project Detail Drawer: real linked tasks + live progress rollup */}
      <Drawer
        open={Boolean(detail)}
        title={detail ? `${detail.project.code} · ${detail.project.name}` : ""}
        onClose={() => setDetail(null)}
        width={560}
      >
        {detail ? (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-line p-3">
                <div className="text-xs text-muted">Tiến độ tự tính</div>
                <div className="mt-0.5 text-xl font-semibold text-primary tabular-nums">{detail.project.progress}%</div>
              </div>
              <div className="rounded-lg border border-line p-3">
                <div className="text-xs text-muted">Công việc xong</div>
                <div className="mt-0.5 text-xl font-semibold text-strong tabular-nums">
                  {detail.project.tasks_done}/{detail.project.tasks_total}
                </div>
              </div>
              <div className="rounded-lg border border-line p-3">
                <div className="text-xs text-muted">Hạn kết thúc</div>
                <div className="mt-0.5 text-sm font-mono font-semibold text-strong tabular-nums">{detail.project.end_date}</div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h4 className="m-0 text-sm font-semibold text-strong">
                Công việc thuộc dự án ({(detail.tasks || []).length})
              </h4>
              {(detail.tasks || []).length === 0 ? (
                <div className="text-xs text-muted">Chưa có công việc nào gắn với dự án này. Thêm ngay bên dưới để tự động theo dõi tiến độ.</div>
              ) : (
                <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
                  {detail.tasks.map((t) => (
                    <li key={t.id} className="flex items-center gap-2.5 rounded-lg border border-line px-3 py-2 text-sm">
                      <input
                        type="checkbox"
                        className="accent-primary"
                        checked={t.status === "done"}
                        onChange={() => handleToggleProjectTask(t)}
                        aria-label={`Đánh dấu hoàn thành ${t.code}`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className={t.status === "done" ? "line-through text-muted truncate" : "font-medium text-strong truncate"}>
                          {t.title}
                        </div>
                        <div className="text-xs text-muted font-mono">
                          {t.code} · {t.assignee_name} · Hạn {t.due_date}
                        </div>
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-primary">{t.progress}%</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <form className="rounded-lg border border-line p-3.5 bg-hover flex flex-col gap-2.5" onSubmit={handleAddTaskToProject}>
              <h4 className="m-0 text-xs font-semibold uppercase text-muted">Thêm công việc mới vào dự án</h4>
              <input
                className="input h-9 text-sm"
                required
                placeholder="Tên đầu việc thuộc dự án…"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <select className="input h-8 text-xs" value={newTaskAssignee} onChange={(e) => setNewTaskAssignee(e.target.value)}>
                  {users.map((u) => (
                    <option key={u.id} value={u.full_name}>{u.full_name}</option>
                  ))}
                </select>
                <input className="input h-8 text-xs" type="date" required value={newTaskDue} onChange={(e) => setNewTaskDue(e.target.value)} />
              </div>
              <div className="flex justify-end">
                <button className="btn sm primary" type="submit" disabled={busy}>
                  <Icon d={IC.plus} />
                  Thêm vào dự án
                </button>
              </div>
            </form>

            {(detail.documents || []).length > 0 ? (
              <div className="pt-3 border-t border-line flex flex-col gap-2">
                <h4 className="m-0 text-sm font-semibold text-strong">Tài liệu dự án ({detail.documents.length})</h4>
                {detail.documents.map((d) => (
                  <div key={d.id} className="flex items-center justify-between gap-2 rounded-md border border-line px-3 py-2 text-sm">
                    <span className="truncate font-medium text-strong">{d.title}</span>
                    <a className="btn ghost sm flex-none" href={`/api/documents/${d.id}/download`} download={d.file_name}>
                      Tải xuống
                    </a>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </Drawer>

      <Modal open={open} title="Tạo dự án mới" onClose={() => { setOpen(false); setModalErr(""); setName(""); setStartDate("2026-12-01"); setEndDate("2027-03-31"); }} width={520}>
        <form className="flex flex-col gap-3" onSubmit={handleCreate} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Tên dự án</span>
            <input className="input" required placeholder="Ví dụ: Nâng cấp hạ tầng dữ liệu 2027" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="af m-0">
              <span className="af-label">Chủ nhiệm dự án</span>
              <select className="input" value={leadName} onChange={(e) => setLeadName(e.target.value)}>
                {users.map((u) => (
                  <option key={u.id} value={u.full_name}>{u.full_name}</option>
                ))}
              </select>
            </label>
            <label className="af m-0">
              <span className="af-label">Đơn vị chủ trì</span>
              <select className="input" value={unitName} onChange={(e) => setUnitName(e.target.value)}>
                {units.map((un) => (
                  <option key={un.id} value={un.name}>{un.name}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="af m-0">
              <span className="af-label">Ngày bắt đầu</span>
              <input className="input" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Hạn kết thúc</span>
              <input className="input" type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={() => { setOpen(false); setModalErr(""); setName(""); setStartDate("2026-12-01"); setEndDate("2027-03-31"); }}>Hủy</button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang tạo…" : "Tạo dự án"}</button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
}
