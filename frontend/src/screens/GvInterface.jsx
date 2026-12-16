import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { CHART_COLORS, DoughnutChart, HorizontalBarChart } from "../shared/charts.jsx";
import { AnimatedNumber, KpiGridSkeleton, TableSkeleton } from "../shared/motion.jsx";

const STATUS_SLICES = [
  ["done", "Hoàn thành", CHART_COLORS.success, "bg-success"],
  ["in_progress", "Đang thực hiện", CHART_COLORS.primary, "bg-primary"],
  ["review", "Chờ duyệt", CHART_COLORS.warning, "bg-warning-solid"],
  ["todo", "Mới tạo", CHART_COLORS.primarySoft, "bg-primary-200"],
];

const STATUS_CHIP = {
  done: ["Hoàn thành", "chip chip-ok"],
  in_progress: ["Đang làm", "chip chip-info"],
  review: ["Chờ duyệt", "chip chip-warn"],
  todo: ["Mới tạo", "chip chip-plain"],
};

export default function GvInterface() {
  const auth = useAuth();
  const [tasks, setTasks] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/api/tasks").catch(() => []),
      api.get("/api/approvals").catch(() => []),
    ])
      .then(([t, a]) => {
        if (!active) return;
        setTasks(Array.isArray(t) ? t : []);
        setApprovals(Array.isArray(a) ? a : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === "done").length;
    const inProgress = tasks.filter((t) => t.status === "in_progress").length;
    const review = tasks.filter((t) => t.status === "review").length;
    const todo = tasks.filter((t) => t.status === "todo").length;
    const overdue = tasks.filter((t) => t.status !== "done" && t.due_date && t.due_date < today).length;
    const pendingApprovals = approvals.filter((a) => a.status === "pending").length;
    const donePct = total ? ((done / total) * 100).toFixed(1).replace(".", ",") + "%" : "0%";

    // Group task load by assignee for horizontal comparison chart
    const byAssignee = {};
    for (const t of tasks) {
      const k = t.assignee_name || "Chưa gán";
      if (!byAssignee[k]) byAssignee[k] = { total: 0, done: 0 };
      byAssignee[k].total += 1;
      if (t.status === "done") byAssignee[k].done += 1;
    }
    const assignees = Object.entries(byAssignee).sort((a, b) => b[1].total - a[1].total);

    const openTasks = tasks
      .filter((t) => t.status !== "done")
      .sort((a, b) => (a.due_date || "9999").localeCompare(b.due_date || "9999"));

    return {
      total,
      done,
      inProgress,
      review,
      todo,
      overdue,
      pendingApprovals,
      donePct,
      sliceValues: [done, inProgress, review, todo],
      assignees,
      openTasks,
    };
  }, [tasks, approvals]);

  const kpis = [
    ["Tổng công việc", stats.total, "dữ liệu trực tiếp", "text-strong", "#/GvData"],
    ["Hoàn thành", stats.done, stats.donePct, "text-success", "#/GvData"],
    ["Đang thực hiện", stats.inProgress, `${stats.todo} mới tạo`, "text-primary", "#/GvData"],
    ["Chờ duyệt xong", stats.review, "đang nghiệm thu", "text-warning", "#/GvData"],
    ["Quá hạn", stats.overdue, "cần ưu tiên xử lý", stats.overdue ? "text-error" : "text-strong", "#/GvData"],
    ["Hồ sơ chờ duyệt", stats.pendingApprovals, "hàng chờ lãnh đạo", stats.pendingApprovals ? "text-warning" : "text-strong", "#/GvApprovals"],
  ];

  return (
    <Shell>
      <main className="content">
        <div className="page max-w-none">
          <PageHeader
            title="Tổng quan công việc"
            meta={<span>{auth?.user?.unit_name || "Toàn công ty"} · dữ liệu trực tiếp</span>}
            actions={
              <>
                <a className="btn" href="#/GvData">Bảng công việc</a>
                <a className="btn primary" href="#/GvTaskForm">
                  <Icon d={IC.plus} />
                  Giao việc mới
                </a>
              </>
            }
          />

          {/* Live 6-KPI Strip */}
          {loading ? (
            <div className="mb-4">
              <KpiGridSkeleton count={6} cols="grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-line border border-line rounded-lg overflow-hidden mb-4">
              {kpis.map(([label, val, sub, cls, href]) => (
                <a
                  key={label}
                  href={href}
                  className="flex flex-col gap-0.5 p-3.5 bg-white no-underline text-inherit hover:bg-hover transition-colors"
                >
                  <span className="text-[13px] text-muted truncate">{label}</span>
                  <span className={`text-xl font-semibold leading-tight ${cls}`}>
                    <AnimatedNumber value={val} />
                  </span>
                  <span className="text-[13px] text-muted truncate">{sub}</span>
                </a>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 items-stretch">
            {/* Live Chart.js Doughnut Chart */}
            <section className="card p-0 lg:col-span-2 flex flex-col" aria-label="Tình hình công việc">
              <div className="px-4 py-3 border-b border-line">
                <h2 className="m-0 text-sm font-semibold text-strong">Tình hình công việc</h2>
              </div>
              <div className="p-4 flex gap-4 items-center flex-wrap flex-1">
                <DoughnutChart
                  labels={STATUS_SLICES.map(([, l]) => l)}
                  values={stats.sliceValues}
                  colors={STATUS_SLICES.map(([, , c]) => c)}
                  size={136}
                  centerValue={stats.donePct}
                  centerSub={`${stats.done}/${stats.total} việc`}
                  unit="việc"
                  ariaLabel="Biểu đồ vành khuyên tình hình công việc"
                />
                <ul className="m-0 p-0 list-none flex flex-col gap-1.5 min-w-40 flex-1">
                  {STATUS_SLICES.map(([key, label, , sw], idx) => (
                    <li key={key} className="flex gap-2 items-center text-[13px]">
                      <i className={`w-2.5 h-2.5 rounded-xs inline-block flex-none ${sw}`} />
                      <span className="flex-1 truncate min-w-0 text-fg">{label}</span>
                      <b className="font-semibold text-strong tabular-nums">{stats.sliceValues[idx]}</b>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Live Open / Upcoming / Overdue Tasks */}
            <section className="card p-0 lg:col-span-4 flex flex-col overflow-hidden" aria-label="Việc cần theo dõi">
              <div className="flex items-center justify-between px-4 py-3 border-b border-line">
                <h2 className="m-0 text-sm font-semibold text-strong">Công việc đang triển khai</h2>
                <a className="link text-[13px]" href="#/GvData">Mở bảng công việc</a>
              </div>
              {loading ? (
                <TableSkeleton rows={4} cols={5} />
              ) : stats.openTasks.length === 0 ? (
                <div className="p-4"><EmptyState compact title="Tất cả công việc đã hoàn thành" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="table small w-full min-w-[580px]">
                    <thead>
                      <tr>
                        <th className="w-28">Mã</th>
                        <th>Tên công việc</th>
                        <th className="w-32">Chủ trì</th>
                        <th className="w-28">Hạn</th>
                        <th className="w-28">Trạng thái</th>
                        <th className="w-20 text-right">Tiến độ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.openTasks.slice(0, 6).map((t) => {
                        const [stLbl, stCls] = STATUS_CHIP[t.status] || [t.status, "chip chip-plain"];
                        return (
                          <tr key={t.id}>
                            <td className="font-mono text-xs text-muted">{t.code}</td>
                            <td className="font-medium text-strong">
                              <a href={`#/GvData?task=${encodeURIComponent(t.id)}`} className="text-strong no-underline hover:text-primary">
                                {t.title}
                              </a>
                            </td>
                            <td>{t.assignee_name}</td>
                            <td className="tabular-nums">{t.due_date}</td>
                            <td><span className={stCls}>{stLbl}</span></td>
                            <td className="text-right tabular-nums font-medium">{t.progress}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Live Chart.js Grouped Comparison by Assignee */}
            <section className="card p-0 lg:col-span-6 flex flex-col" aria-label="So sánh khối lượng theo nhân sự">
              <div className="px-4 py-3 border-b border-line">
                <h2 className="m-0 text-sm font-semibold text-strong">So sánh khối lượng công việc theo nhân sự</h2>
              </div>
              <div className="p-4">
                {stats.assignees.length === 0 ? (
                  <EmptyState compact title="Chưa có dữ liệu nhân sự" />
                ) : (
                  <HorizontalBarChart
                    labels={stats.assignees.map(([name]) => name)}
                    datasets={[
                      {
                        label: "Tổng được giao",
                        data: stats.assignees.map(([, v]) => v.total),
                        backgroundColor: CHART_COLORS.primarySoft,
                        borderRadius: 4,
                        barThickness: 10,
                      },
                      {
                        label: "Đã hoàn thành",
                        data: stats.assignees.map(([, v]) => v.done),
                        backgroundColor: CHART_COLORS.primary,
                        borderRadius: 4,
                        barThickness: 10,
                      },
                    ]}
                    unit="việc"
                    showLegend
                    ariaLabel="Biểu đồ so sánh tổng việc được giao và đã hoàn thành theo nhân sự"
                  />
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </Shell>
  );
}
