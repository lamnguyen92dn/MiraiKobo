import { useEffect, useState } from "react";
import { api } from "../api.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState } from "../shared/ui.jsx";
import { DoughnutChart, HorizontalBarChart, CHART_COLORS } from "../shared/charts.jsx";
import { AnimatedNumber, KpiGridSkeleton, MotionBanner } from "../shared/motion.jsx";

export default function GvReports() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [kScores, setKScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/api/tasks").catch(() => []),
      api.get("/api/projects").catch(() => []),
      api.get("/api/k-scores").catch(() => []),
    ])
      .then(([t, p, k]) => {
        if (!active) return;
        setTasks(Array.isArray(t) ? t : []);
        setProjects(Array.isArray(p) ? p : []);
        setKScores(Array.isArray(k) ? k : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const doneCount = tasks.filter((t) => t.status === "done").length;
  const inProgressCount = tasks.filter((t) => t.status === "in_progress").length;
  const reviewCount = tasks.filter((t) => t.status === "review").length;
  const todoCount = tasks.filter((t) => t.status === "todo").length;

  // Aggregate by unit directly from live PostgreSQL records
  const unitMap = new Map();
  for (const t of tasks) {
    const key = t.unit_name || "Khác";
    const cur = unitMap.get(key) || { total: 0, done: 0 };
    cur.total += 1;
    if (t.status === "done") cur.done += 1;
    unitMap.set(key, cur);
  }
  const unitRows = Array.from(unitMap.entries()).map(([unit, stats]) => ({
    unit,
    total: stats.total,
    done: stats.done,
    rate: stats.total ? Math.round((stats.done * 100) / stats.total) : 0,
  }));

  const avgK = kScores.length
    ? (kScores.reduce((s, k) => s + (k.score || 0), 0) / kScores.length).toFixed(1)
    : "0.0";

  function exportSummaryCsv() {
    const lines = [
      "don_vi,tong_viec,hoan_thanh,ty_le_phan_tram",
      ...unitRows.map((r) => `"${String(r.unit || "").replace(/"/g, '""')}",${r.total},${r.done},${r.rate}`),
    ];
    const blob = new Blob([`\uFEFF${lines.join("\n")}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bao-cao-tong-hop-miraikobo.csv";
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ tone: "ok", text: `Đã xuất báo cáo tổng hợp (${unitRows.length} đơn vị).` });
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Báo cáo tổng hợp điều hành"
            meta={<span className="tabular-nums">Tổng hợp trực tiếp từ {tasks.length} công việc · {projects.length} dự án</span>}
            actions={
              <button className="btn primary" type="button" onClick={exportSummaryCsv}>
                Xuất báo cáo CSV
              </button>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          {loading ? (
            <div className="mb-4"><KpiGridSkeleton count={4} /></div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
              <div className="card p-4">
                <div className="text-[13px] text-muted">Tổng công việc</div>
                <div className="mt-1 text-2xl font-semibold text-strong"><AnimatedNumber value={tasks.length} /></div>
              </div>
              <div className="card p-4">
                <div className="text-[13px] text-muted">Đã hoàn thành</div>
                <div className="mt-1 text-2xl font-semibold text-success"><AnimatedNumber value={doneCount} /></div>
              </div>
              <div className="card p-4">
                <div className="text-[13px] text-muted">Dự án đang chạy</div>
                <div className="mt-1 text-2xl font-semibold text-primary"><AnimatedNumber value={projects.length} /></div>
              </div>
              <div className="card p-4">
                <div className="text-[13px] text-muted">Điểm K trung bình</div>
                <div className="mt-1 text-2xl font-semibold text-strong tabular-nums">{avgK}</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <section className="card p-4 flex flex-col gap-3" aria-label="Cơ cấu trạng thái công việc">
              <h2 className="m-0 text-sm font-semibold text-strong">Phân bổ trạng thái công việc</h2>
              {tasks.length === 0 ? (
                <EmptyState compact title="Chưa có dữ liệu công việc" />
              ) : (
                <div className="flex flex-wrap items-center gap-6 py-2">
                  <DoughnutChart
                    labels={["Hoàn thành", "Đang làm", "Chờ duyệt", "Mới tạo"]}
                    values={[doneCount, inProgressCount, reviewCount, todoCount]}
                    colors={[CHART_COLORS.success, CHART_COLORS.primary, CHART_COLORS.warning, CHART_COLORS.muted]}
                    size={168}
                    centerValue={tasks.length}
                    centerSub="công việc"
                    unit="việc"
                    ariaLabel="Biểu đồ vành khuyên phân bổ trạng thái công việc"
                  />
                  <ul className="list-none m-0 p-0 flex-1 min-w-[160px] flex flex-col gap-2 text-sm">
                    {[
                      ["Hoàn thành", doneCount, CHART_COLORS.success],
                      ["Đang làm", inProgressCount, CHART_COLORS.primary],
                      ["Chờ duyệt", reviewCount, CHART_COLORS.warning],
                      ["Mới tạo", todoCount, CHART_COLORS.muted],
                    ].map(([lbl, cnt, col]) => (
                      <li key={lbl} className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-fg">
                          <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: col }} />
                          {lbl}
                        </span>
                        <span className="font-semibold text-strong tabular-nums">{cnt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            <section className="card p-4 flex flex-col gap-3" aria-label="Tỷ lệ hoàn thành theo đơn vị">
              <h2 className="m-0 text-sm font-semibold text-strong">Khối lượng công việc theo đơn vị</h2>
              {unitRows.length === 0 ? (
                <EmptyState compact title="Chưa có dữ liệu đơn vị" />
              ) : (
                <HorizontalBarChart
                  labels={unitRows.map((r) => r.unit.replace(/^Phòng\s+/i, ""))}
                  values={unitRows.map((r) => r.total)}
                  colors={unitRows.map((_, i) => (i % 2 === 0 ? CHART_COLORS.primary : CHART_COLORS.info))}
                  unit="việc"
                  height={220}
                  ariaLabel="Biểu đồ thanh ngang khối lượng công việc theo đơn vị"
                />
              )}
            </section>
          </div>

          <section className="card p-0 overflow-hidden" aria-label="Bảng tổng hợp theo đơn vị">
            <div className="overflow-x-auto">
              <table className="table w-full min-w-[600px]">
                <thead>
                  <tr>
                    <th>Đơn vị</th>
                    <th className="w-28 text-right">Tổng việc</th>
                    <th className="w-28 text-right">Hoàn thành</th>
                    <th className="w-32 text-right">Tỷ lệ hoàn thành</th>
                  </tr>
                </thead>
                <tbody>
                  {unitRows.map((r) => (
                    <tr key={r.unit}>
                      <td className="font-medium text-strong">{r.unit}</td>
                      <td className="text-right tabular-nums">{r.total}</td>
                      <td className="text-right tabular-nums text-success font-medium">{r.done}</td>
                      <td className="text-right tabular-nums font-semibold">{r.rate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </Shell>
  );
}
