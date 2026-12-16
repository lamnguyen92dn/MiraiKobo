import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Drawer, EmptyState, SearchInput, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const STATUS_META = {
  todo: ["Mới tạo", "chip chip-plain"],
  in_progress: ["Đang làm", "chip chip-info"],
  review: ["Chờ duyệt", "chip chip-warn"],
  done: ["Hoàn thành", "chip chip-ok"],
};

const PRIORITY_META = {
  low: ["Thấp", "text-muted"],
  medium: ["Trung bình", "text-fg"],
  high: ["Cao", "text-warning font-medium"],
  urgent: ["Khẩn cấp", "text-error font-semibold"],
};

const STATUS_TABS = [
  ["all", "Tất cả"],
  ["todo", "Mới tạo"],
  ["in_progress", "Đang làm"],
  ["review", "Chờ duyệt"],
  ["done", "Hoàn thành"],
];

export default function GvData() {
  const auth = useAuth();
  const [tasks, setTasks] = useState([]);
  const [statusFlt, setStatusFlt] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  // Task Detail Drawer state
  const [detail, setDetail] = useState(null); // { task, comments, checklists, documents }
  const [descDraft, setDescDraft] = useState("");
  const [progDraft, setProgDraft] = useState(0);
  const [newCheck, setNewCheck] = useState("");
  const [newComment, setNewComment] = useState("");
  const [extDate, setExtDate] = useState("");
  const [extOpen, setExtOpen] = useState(false);
  const [drawerNotice, setDrawerNotice] = useState(null);

  const load = useCallback(async () => {
    try {
      const list = await api.get("/api/tasks");
      setTasks(Array.isArray(list) ? list : []);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải danh sách công việc." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const onChanged = () => load();
    window.addEventListener("mk:data-changed", onChanged);
    return () => window.removeEventListener("mk:data-changed", onChanged);
  }, [load]);

  const openDetail = useCallback(async (taskId) => {
    try {
      const res = await api.get(`/api/tasks/${taskId}/detail`);
      setDetail(res);
      setDescDraft(res.task?.description || "");
      setProgDraft(res.task?.progress ?? 0);
      setExtDate(res.task?.due_date || "");
      setExtOpen(false);
      setDrawerNotice(null);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể mở chi tiết công việc." });
    }
  }, []);

  useEffect(() => {
    const qIdx = location.hash.indexOf("?");
    if (qIdx === -1) return;
    const params = new URLSearchParams(location.hash.slice(qIdx + 1));
    const taskId = params.get("task");
    if (taskId) openDetail(taskId);
  }, [openDetail]);

  async function updateTask(task, patch) {
    try {
      const updated = await api.patch(`/api/tasks/${task.id}`, patch);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      if (detail?.task?.id === updated.id) {
        setDetail((prev) => (prev ? { ...prev, task: updated } : prev));
        setProgDraft(updated.progress);
      }
      setNotice({ tone: "ok", text: `Đã cập nhật ${updated.code}.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Cập nhật thất bại." });
    }
  }

  async function removeTask(task) {
    try {
      await api.del(`/api/tasks/${task.id}`);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      if (detail?.task?.id === task.id) setDetail(null);
      setNotice({
        tone: "ok",
        text: `Đã chuyển công việc ${task.code} vào Thùng rác.`,
        href: "#/Trash",
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể xóa công việc." });
    }
  }

  async function handleAddChecklist(e) {
    e.preventDefault();
    if (!detail?.task || !newCheck.trim()) return;
    try {
      await api.post(`/api/tasks/${detail.task.id}/checklists`, { title: newCheck.trim() });
      setNewCheck("");
      await openDetail(detail.task.id);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể thêm việc con." });
    }
  }

  async function handleToggleCheck(item) {
    if (!detail?.task) return;
    try {
      await api.patch(`/api/tasks/${detail.task.id}/checklists/${item.id}`, { done: !item.done });
      await openDetail(detail.task.id);
      await load();
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể cập nhật checklist." });
    }
  }

  async function handleDeleteCheck(item) {
    if (!detail?.task) return;
    try {
      await api.del(`/api/tasks/${detail.task.id}/checklists/${item.id}`);
      await openDetail(detail.task.id);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể xóa mục checklist." });
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!detail?.task || !newComment.trim()) return;
    try {
      await api.post(`/api/tasks/${detail.task.id}/comments`, { body: newComment.trim() });
      setNewComment("");
      await openDetail(detail.task.id);
      if (auth?.refreshNotifications) await auth.refreshNotifications();
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể gửi bình luận." });
    }
  }

  async function submitCompletionApproval(task) {
    try {
      const ap = await api.post("/api/approvals", {
        kind: "Hoàn thành công việc",
        title: `Nghiệm thu hoàn thành ${task.code} · ${task.title}`,
        unit_name: task.unit_name,
        payload: { task_code: task.code },
      });
      await updateTask(task, { status: "review" });
      setNotice({ tone: "ok", text: `Đã gửi hồ sơ duyệt hoàn thành ${ap.code} sang mục Hồ sơ chờ duyệt.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Gửi duyệt hoàn thành thất bại." });
    }
  }

  async function submitExtensionApproval(e) {
    e.preventDefault();
    if (!detail?.task || !extDate) return;
    if (detail.task.due_date && extDate <= detail.task.due_date) {
      setDrawerNotice({
        tone: "err",
        text: `Ngày gia hạn đề nghị phải sau hạn hiện tại (${detail.task.due_date}).`,
      });
      return;
    }
    setDrawerNotice(null);
    try {
      const ap = await api.post("/api/approvals", {
        kind: "Gia hạn công việc",
        title: `Xin gia hạn ${detail.task.code} đến ${extDate}`,
        unit_name: detail.task.unit_name,
        payload: { task_code: detail.task.code, new_due_date: extDate },
      });
      setExtOpen(false);
      setDrawerNotice({ tone: "ok", text: `Đã gửi hồ sơ xin gia hạn ${ap.code} chờ lãnh đạo duyệt.` });
      setNotice({ tone: "ok", text: `Đã gửi hồ sơ xin gia hạn ${ap.code} chờ lãnh đạo duyệt.` });
    } catch (err) {
      setDrawerNotice({ tone: "err", text: err?.message || "Gửi yêu cầu gia hạn thất bại." });
    }
  }

  function exportCsv() {
    const header = ["Ma", "Ten cong viec", "Chu tri", "Don vi", "Uu tien", "Trang thai", "Han", "Tien do (%)"];
    const lines = [header.join(",")].concat(
      filtered.map((t) =>
        [t.code, `"${(t.title || "").replace(/"/g, '""')}"`, t.assignee_name, t.unit_name, t.priority, t.status, t.due_date, t.progress].join(","),
      ),
    );
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bang_cong_viec_miraikobo.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const filtered = tasks.filter((t) => {
    if (statusFlt !== "all" && t.status !== statusFlt) return false;
    if (q.trim()) {
      const term = q.trim().toLowerCase();
      const hay = `${t.code} ${t.title} ${t.assignee_name} ${t.unit_name} ${t.project_name || ""}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Bảng công việc"
            meta={<span className="tabular-nums">{tasks.length} công việc</span>}
            actions={
              <>
                <button className="btn" type="button" onClick={exportCsv}>Xuất CSV</button>
                <a className="btn primary" href="#/GvTaskForm">
                  <Icon d={IC.plus} />
                  Giao việc mới
                </a>
              </>
            }
            tabs={
              <div className="flex flex-wrap items-center gap-3 [box-shadow:inset_0_-1px_0_var(--border)]">
                <div className="tabs flex-1 min-w-0 shadow-none flex-wrap" role="tablist" aria-label="Lọc trạng thái công việc">
                  {STATUS_TABS.map(([id, label]) => {
                    const count = id === "all" ? tasks.length : tasks.filter((t) => t.status === id).length;
                    const on = statusFlt === id;
                    return (
                      <button key={id} type="button" role="tab" aria-selected={on} className={on ? "on" : ""} onClick={() => setStatusFlt(id)}>
                        {label} <span className="ml-1 text-xs opacity-70 tabular-nums">{count}</span>
                      </button>
                    );
                  })}
                </div>
                <SearchInput value={q} onChange={setQ} placeholder="Tìm mã, tên việc, người làm…" label="Tìm công việc" className="w-60 mb-1" />
              </div>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            <span className="flex flex-wrap items-center gap-3">
              <span>{notice?.text}</span>
              {notice?.href ? <a className="btn sm" href={notice.href}>Mở Thùng rác</a> : null}
            </span>
          </MotionBanner>

          <section className="card p-0 overflow-hidden" aria-label="Danh sách công việc">
            {loading ? (
              <TableSkeleton rows={5} cols={7} />
            ) : filtered.length === 0 ? (
              <EmptyState title="Không có công việc phù hợp" />
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead>
                    <tr>
                      <th className="w-28">Mã việc</th>
                      <th>Nội dung công việc</th>
                      <th className="w-36">Người chủ trì</th>
                      <th className="w-24">Ưu tiên</th>
                      <th className="w-28">Hạn</th>
                      <th className="w-36">Trạng thái</th>
                      <th className="w-20 text-right">Tiến độ</th>
                      <th className="w-32 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((t) => {
                      const [pLabel, pCls] = PRIORITY_META[t.priority] || [t.priority, ""];
                      return (
                        <tr key={t.id} className="cursor-pointer" onClick={() => openDetail(t.id)}>
                          <td className="font-mono text-xs text-muted whitespace-nowrap">{t.code}</td>
                          <td className="max-w-[340px]">
                            <div className="font-medium text-strong hover:text-primary break-words">{t.title}</div>
                            <div className="text-xs text-muted truncate">
                              {t.unit_name}{t.project_name ? ` · ${t.project_name}` : ""}
                            </div>
                          </td>
                          <td className="text-sm text-strong">{t.assignee_name}</td>
                          <td><span className={`text-xs ${pCls}`}>{pLabel}</span></td>
                          <td className="font-mono text-xs text-muted tabular-nums whitespace-nowrap">{t.due_date}</td>
                          <td onClick={(e) => e.stopPropagation()}>
                            <select
                              className="input h-8 text-xs"
                              value={t.status}
                              onChange={(e) => updateTask(t, { status: e.target.value, progress: e.target.value === "done" ? 100 : undefined })}
                              aria-label={`Trạng thái ${t.code}`}
                            >
                              {Object.entries(STATUS_META).map(([val, [lbl]]) => (
                                <option key={val} value={val}>{lbl}</option>
                              ))}
                            </select>
                          </td>
                          <td className="text-right font-semibold tabular-nums">{t.progress}%</td>
                          <td className="text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <button className="btn ghost sm" type="button" onClick={() => openDetail(t.id)}>
                              Chi tiết
                            </button>
                            <button className="btn ghost sm text-error" type="button" onClick={() => removeTask(t)}>
                              Xóa
                            </button>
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

      <Drawer
        open={Boolean(detail)}
        title={detail ? `${detail.task.code} · Chi tiết công việc` : ""}
        onClose={() => setDetail(null)}
        width={540}
      >
        {detail ? (
          <div className="flex flex-col gap-5">
            <div>
              <h3 className="m-0 text-base font-semibold text-strong">{detail.task.title}</h3>
              <div className="mt-1.5 flex flex-wrap gap-2 text-xs text-muted">
                <span>Chủ trì: <b className="text-strong">{detail.task.assignee_name}</b></span>
                <span>·</span>
                <span>Đơn vị: {detail.task.unit_name}</span>
                <span>·</span>
                <span className="font-mono">Hạn: {detail.task.due_date}</span>
              </div>
              {detail.task.project_name ? (
                <div className="mt-1.5">
                  <a href="#/GvProjects" className="chip chip-info no-underline">Dự án: {detail.task.project_name}</a>
                </div>
              ) : null}
            </div>

            {drawerNotice ? (
              <div
                role={drawerNotice.tone === "err" ? "alert" : "status"}
                className={
                  "rounded-lg px-3 py-2 text-xs font-medium " +
                  (drawerNotice.tone === "err" ? "bg-error-bg text-error" : "bg-success-bg text-success")
                }
              >
                {drawerNotice.text}
              </div>
            ) : null}

            {/* Direct workflow buttons */}
            <div className="flex flex-wrap gap-2 pb-3 border-b border-line">
              <button
                className="btn sm primary"
                type="button"
                disabled={detail.task.status === "done" || detail.task.status === "review"}
                onClick={() => submitCompletionApproval(detail.task)}
              >
                {detail.task.status === "done"
                  ? "Đã hoàn thành"
                  : detail.task.status === "review"
                  ? "Đang chờ duyệt"
                  : "Gửi duyệt hoàn thành"}
              </button>
              <button
                className="btn sm"
                type="button"
                disabled={detail.task.status === "done"}
                onClick={() => setExtOpen((v) => !v)}
              >
                Xin gia hạn
              </button>
            </div>

            {extOpen ? (
              <form className="rounded-lg border border-line p-3 bg-hover flex flex-wrap items-end gap-2" onSubmit={submitExtensionApproval}>
                <label className="af m-0 flex-1 min-w-[160px]">
                  <span className="af-label">Ngày gia hạn đề nghị</span>
                  <input className="input h-8" type="date" required value={extDate} onChange={(e) => setExtDate(e.target.value)} />
                </label>
                <button className="btn sm primary" type="submit">Gửi hồ sơ gia hạn</button>
              </form>
            ) : null}

            {/* Progress & Description */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-strong">Tiến độ hoàn thành</span>
                <span className="font-semibold text-primary tabular-nums">{progDraft}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={progDraft}
                onChange={(e) => setProgDraft(Number(e.target.value))}
                onMouseUp={() => updateTask(detail.task, { progress: progDraft })}
                onTouchEnd={() => updateTask(detail.task, { progress: progDraft })}
                className="w-full accent-primary"
              />
              <label className="af m-0">
                <span className="af-label">Mô tả chi tiết</span>
                <textarea
                  className="input min-h-[72px] text-sm"
                  value={descDraft}
                  onChange={(e) => setDescDraft(e.target.value)}
                />
              </label>
              <div className="flex justify-end">
                <button className="btn sm" type="button" onClick={() => updateTask(detail.task, { description: descDraft, progress: progDraft })}>
                  Lưu mô tả & tiến độ
                </button>
              </div>
            </div>

            {/* Real Checklist */}
            <div className="pt-3 border-t border-line flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h4 className="m-0 text-sm font-semibold text-strong">
                  Checklist việc con ({(detail.checklists || []).filter((c) => c.done).length}/{(detail.checklists || []).length})
                </h4>
              </div>
              <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
                {(detail.checklists || []).map((c) => (
                  <li key={c.id} className="flex items-center gap-2 rounded-md border border-line px-2.5 py-1.5 text-sm">
                    <input
                      type="checkbox"
                      className="accent-primary"
                      checked={c.done}
                      onChange={() => handleToggleCheck(c)}
                    />
                    <span className={c.done ? "flex-1 line-through text-muted" : "flex-1 text-strong"}>{c.title}</span>
                    <button className="btn ghost sm text-error" type="button" onClick={() => handleDeleteCheck(c)}>×</button>
                  </li>
                ))}
              </ul>
              <form className="flex gap-2" onSubmit={handleAddChecklist}>
                <input
                  className="input h-8 flex-1 text-sm"
                  placeholder="Thêm bước thực hiện…"
                  value={newCheck}
                  onChange={(e) => setNewCheck(e.target.value)}
                />
                <button className="btn sm" type="submit">Thêm</button>
              </form>
            </div>

            {/* Linked Documents */}
            {(detail.documents || []).length > 0 ? (
              <div className="pt-3 border-t border-line flex flex-col gap-2">
                <h4 className="m-0 text-sm font-semibold text-strong">Tài liệu đính kèm ({detail.documents.length})</h4>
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

            {/* Real Comments Thread */}
            <div className="pt-3 border-t border-line flex flex-col gap-2.5">
              <h4 className="m-0 text-sm font-semibold text-strong">Trao đổi ({(detail.comments || []).length})</h4>
              {(detail.comments || []).length === 0 ? (
                <div className="text-xs text-muted">Chưa có bình luận nào.</div>
              ) : (
                <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto">
                  {detail.comments.map((cm) => (
                    <div key={cm.id} className="rounded-lg bg-hover px-3 py-2 text-sm">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <b className="text-strong">{cm.author_name}</b>
                        <span className="text-muted tabular-nums">{cm.created_at?.slice(0, 16).replace("T", " ")}</span>
                      </div>
                      <div className="mt-1 text-fg">{cm.body}</div>
                    </div>
                  ))}
                </div>
              )}
              <form className="flex gap-2" onSubmit={handleAddComment}>
                <input
                  className="input h-9 flex-1 text-sm"
                  placeholder="Viết bình luận trao đổi…"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <button className="btn primary sm" type="submit">Gửi</button>
              </form>
            </div>
          </div>
        ) : null}
      </Drawer>
    </Shell>
  );
}
