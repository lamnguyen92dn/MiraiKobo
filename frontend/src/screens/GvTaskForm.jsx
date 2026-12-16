import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Icon, IC } from "../shared/ui.jsx";
import { AnimatePresence, MotionBanner, MOTION_VARIANTS, motion } from "../shared/motion.jsx";

const PRIORITIES = [
  ["low", "Thấp"],
  ["medium", "Trung bình"],
  ["high", "Cao"],
  ["urgent", "Khẩn cấp"],
];

const TABS = [
  ["assign", "Giao việc mới"],
  ["propose", "Đề xuất công việc"],
  ["retro", "Khai báo hồi tố"],
];

export default function GvTaskForm() {
  const auth = useAuth();
  const [tab, setTab] = useState("assign");
  const [users, setUsers] = useState([]);
  const [units, setUnits] = useState([]);
  const [projects, setProjects] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState("");
  const [unit, setUnit] = useState(auth?.user?.unit_name || "Phòng Tổng hợp");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("2026-12-28");
  const [projectId, setProjectId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/api/users").catch(() => []),
      api.get("/api/units").catch(() => []),
      api.get("/api/projects").catch(() => []),
    ]).then(([uList, unList, prList]) => {
      const uArr = Array.isArray(uList) ? uList.filter((u) => u.active !== false) : [];
      const unArr = Array.isArray(unList) ? unList : [];
      const prArr = Array.isArray(prList) ? prList : [];
      setUsers(uArr);
      setUnits(unArr);
      setProjects(prArr);
      if (uArr[0]?.full_name) setAssignee((prev) => prev || uArr[0].full_name);
      if (unArr[0]?.name && !auth?.user?.unit_name) setUnit(unArr[0].name);
    });
  }, [auth?.user?.unit_name]);

  const packs = auth?.packs || [];
  const hoiToEnabled = packs.some((p) => p.code === "hoi_to" && p.installed && p.enabled);
  const approvalEnabled = packs.some((p) => p.code === "phe_duyet_viec" && p.installed && p.enabled);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Vui lòng nhập tên công việc.");
      return;
    }
    if (tab === "assign" && !dueDate) {
      setError("Vui lòng chọn hạn hoàn thành.");
      return;
    }
    if (tab === "retro" && !hoiToEnabled) {
      setError("Cần bật gói Khai báo Hồi tố trong Kho tính năng trước khi gửi.");
      return;
    }
    if (tab === "propose" && !approvalEnabled) {
      setError("Cần bật gói Phê duyệt & Quy trình việc trong Kho tính năng trước khi gửi.");
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    try {
      if (tab === "assign") {
        const selProj = projects.find((p) => p.id === projectId) || null;
        const created = await api.post("/api/tasks", {
          title: title.trim(),
          description: description.trim(),
          assignee_name: assignee || auth?.user?.full_name || "Phạm Thu Hà",
          unit_name: unit,
          priority,
          due_date: dueDate,
          project_id: selProj?.id || null,
          project_name: selProj?.name || null,
        });
        setResult({
          kind: "task",
          code: created.code,
          text: `Đã tạo và giao công việc ${created.code} cho ${created.assignee_name}.`,
          href: "#/GvData",
          linkLabel: "Mở Bảng công việc",
        });
      } else {
        const kind = tab === "propose" ? "Đề xuất công việc" : "Khai báo hồi tố";
        const fullTitle = note.trim() ? `${title.trim()} (${note.trim()})` : title.trim();
        const created = await api.post("/api/approvals", {
          kind,
          title: fullTitle,
          unit_name: unit,
          payload: {
            title: title.trim(),
            assignee_name: auth?.user?.full_name || assignee,
            priority,
            due_date: dueDate,
            note: note.trim(),
          },
        });
        setResult({
          kind: "approval",
          code: created.code,
          text: `Đã gửi hồ sơ ${created.code} (${kind}) chờ lãnh đạo phê duyệt.`,
          href: "#/GvApprovals",
          linkLabel: "Mở Hồ sơ chờ duyệt",
        });
      }
      setTitle("");
      setDescription("");
      setProjectId("");
      setNote("");
      if (auth?.refreshNotifications) await auth.refreshNotifications();
    } catch (err) {
      setError(err?.message || "Không thể gửi dữ liệu.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page max-w-[920px]">
          <PageHeader
            title="Giao việc, đề xuất & hồi tố"
            actions={<a className="btn" href="#/GvData">Bảng công việc</a>}
            tabs={
              <div className="tabs" role="tablist" aria-label="Loại biểu mẫu công việc">
                {TABS.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={tab === id}
                    className={tab === id ? "on" : ""}
                    onClick={() => {
                      setTab(id);
                      setError("");
                      setResult(null);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            }
          />

          {tab === "retro" && !hoiToEnabled ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-bg px-4 py-3 text-sm text-warning" role="status">
              <span>Tính năng <b>Khai báo Hồi tố</b> hiện chưa bật trong Kho tính năng.</span>
              <a className="btn sm" href="#/FeatureStore">Bật trong Kho tính năng</a>
            </div>
          ) : null}

          {tab === "propose" && !approvalEnabled ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/30 bg-warning-bg px-4 py-3 text-sm text-warning" role="status">
              <span>Tính năng <b>Phê duyệt & Quy trình việc</b> đang tạm tắt.</span>
              <a className="btn sm" href="#/FeatureStore">Mở Kho tính năng</a>
            </div>
          ) : null}

          <MotionBanner show={Boolean(result)} tone="ok" className="mb-4">
            <span className="flex flex-wrap items-center justify-between gap-3">
              <span>{result?.text}</span>
              {result?.href ? (
                <a className="btn sm primary" href={result.href}>{result.linkLabel}</a>
              ) : null}
            </span>
          </MotionBanner>

          <MotionBanner show={Boolean(error)} tone="err" onClose={() => setError("")} className="mb-4">
            {error}
          </MotionBanner>

          <AnimatePresence mode="wait">
            <motion.form
              key={tab}
              variants={MOTION_VARIANTS.listItem}
              initial="initial"
              animate="animate"
              exit="exit"
              className="card p-6 flex flex-col gap-5"
              onSubmit={handleSubmit}
              noValidate
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="af m-0 md:col-span-2">
                  <span className="af-label">Tên công việc <span className="text-error">*</span></span>
                  <input
                    className="input"
                    required
                    maxLength={200}
                    placeholder={
                      tab === "assign"
                        ? "Ví dụ: Tổng hợp báo cáo vận hành quý IV"
                        : tab === "propose"
                        ? "Ví dụ: Đề xuất nâng cấp đường truyền chi nhánh"
                        : "Ví dụ: Khai báo hồi tố kiểm định thiết bị tháng 11"
                    }
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </label>

                {tab === "assign" ? (
                  <label className="af m-0">
                    <span className="af-label">Người chủ trì</span>
                    <select className="input" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                      {users.map((u) => (
                        <option key={u.id} value={u.full_name}>{u.full_name} ({u.unit_name})</option>
                      ))}
                    </select>
                  </label>
                ) : null}

                <label className="af m-0">
                  <span className="af-label">Đơn vị thực hiện</span>
                  <select className="input" value={unit} onChange={(e) => setUnit(e.target.value)}>
                    {units.map((u) => (
                      <option key={u.id} value={u.name}>{u.name}</option>
                    ))}
                  </select>
                </label>

                {tab === "assign" ? (
                  <>
                    <label className="af m-0">
                      <span className="af-label">Mức ưu tiên</span>
                      <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
                        {PRIORITIES.map(([val, lbl]) => (
                          <option key={val} value={val}>{lbl}</option>
                        ))}
                      </select>
                    </label>

                    <label className="af m-0">
                      <span className="af-label">Hạn hoàn thành <span className="text-error">*</span></span>
                      <input className="input tabular-nums" type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
                    </label>

                    <label className="af m-0 md:col-span-2">
                      <span className="af-label">Thuộc dự án (tự đồng bộ tiến độ dự án)</span>
                      <select className="input" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                        <option value="">— Không gắn dự án —</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>{p.code} · {p.name}</option>
                        ))}
                      </select>
                    </label>

                    <label className="af m-0 md:col-span-2">
                      <span className="af-label">Mô tả chi tiết & yêu cầu đầu ra</span>
                      <textarea className="input min-h-[84px]" placeholder="Mô tả phạm vi, tiêu chí nghiệm thu…" value={description} onChange={(e) => setDescription(e.target.value)} />
                    </label>
                  </>
                ) : (
                  <label className="af m-0 md:col-span-2">
                    <span className="af-label">
                      {tab === "propose" ? "Căn cứ / Lý do đề xuất" : "Minh chứng & thời gian đã thực hiện"}
                    </span>
                    <textarea className="input min-h-[96px]" value={note} onChange={(e) => setNote(e.target.value)} />
                  </label>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-line">
                <a className="btn" href="#/GvData">Quay lại</a>
                <button
                  className="btn primary"
                  type="submit"
                  disabled={busy || (tab === "retro" && !hoiToEnabled) || (tab === "propose" && !approvalEnabled)}
                >
                  <Icon d={IC.plus} />
                  {busy ? "Đang gửi…" : tab === "assign" ? "Giao việc" : tab === "propose" ? "Gửi đề xuất" : "Gửi khai báo hồi tố"}
                </button>
              </div>
            </motion.form>
          </AnimatePresence>
        </div>
      </main>
    </Shell>
  );
}
