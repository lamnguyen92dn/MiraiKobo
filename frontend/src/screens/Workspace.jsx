import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { BarChart, CHART_COLORS } from "../shared/charts.jsx";
import { AnimatedNumber, KpiGridSkeleton, ListSkeleton, MotionBanner, motion } from "../shared/motion.jsx";

const TASK_STATUS_LABEL = {
  todo: ["Mới tạo", "chip chip-plain"],
  in_progress: ["Đang làm", "chip chip-info"],
  review: ["Chờ duyệt", "chip chip-warn"],
  done: ["Hoàn thành", "chip chip-ok"],
};

export default function Workspace() {
  const auth = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState("");

  async function loadSummary() {
    setLoading(true);
    setLoadErr("");
    try {
      const res = await api.get("/api/workspace");
      setSummary(res);
    } catch (err) {
      setLoadErr(err?.message || "Không thể tải dữ liệu trang tổng quan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    api
      .get("/api/workspace")
      .then((res) => {
        if (active) setSummary(res);
      })
      .catch((err) => {
        if (active) setLoadErr(err?.message || "Không thể tải dữ liệu trang tổng quan.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const fullName = auth?.user?.full_name || "Quản trị viên";
  const firstName = fullName.trim().split(/\s+/).slice(-1)[0] || fullName;
  const metrics = summary?.metrics || {};
  const recentTasks = summary?.recent_tasks || [];
  const pendingApprovals = summary?.pending_approvals || [];
  const unitChart = summary?.unit_chart || [];
  const upcomingDeadlines = [...recentTasks]
    .filter((t) => t.status !== "done" && t.due_date)
    .sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)))
    .slice(0, 5);

  const activePacks = (auth?.packs || []).filter(
    (p) => p.effective_available && (p.open_screen || p.integration_url),
  );

  const todayIso = new Date().toISOString().slice(0, 10);
  const todayStr = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title={`Xin chào, ${firstName}`}
            meta={<span className="capitalize">{todayStr}</span>}
            actions={
              <>
                <a className="btn" href="#/FeatureStore">
                  Kho tính năng
                </a>
                <a className="btn primary" href="#/GvTaskForm">
                  <Icon d={IC.plus} />
                  Giao việc mới
                </a>
              </>
            }
          />

          <MotionBanner show={Boolean(loadErr)} tone="err" onClose={() => setLoadErr("")} className="mb-4">
            <div className="flex items-center justify-between gap-3">
              <span>{loadErr}</span>
              <button type="button" className="btn sm" onClick={loadSummary}>Thử lại</button>
            </div>
          </MotionBanner>

          {/* Live KPI Strip with AnimatedNumber & Skeleton loading */}
          {loading ? (
            <div className="mb-4">
              <KpiGridSkeleton count={4} />
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
              <motion.a whileHover={{ y: -1 }} href="#/GvData" className="card p-4 no-underline text-inherit hover:border-line-strong transition-colors">
                <div className="text-[13px] text-muted">Công việc đang mở</div>
                <div className="mt-1 text-2xl font-semibold text-strong">
                  <AnimatedNumber value={metrics.open_tasks ?? 0} />
                </div>
                <div className="mt-0.5 text-[13px] text-subtle">Theo dõi tại Bảng công việc</div>
              </motion.a>
              <motion.a whileHover={{ y: -1 }} href="#/GvApprovals" className="card p-4 no-underline text-inherit hover:border-line-strong transition-colors">
                <div className="text-[13px] text-muted">Hồ sơ chờ duyệt</div>
                <div className="mt-1 text-2xl font-semibold text-warning">
                  <AnimatedNumber value={metrics.pending_approvals ?? 0} />
                </div>
                <div className="mt-0.5 text-[13px] text-subtle">Đề xuất, gia hạn & nghiệm thu</div>
              </motion.a>
              <motion.a whileHover={{ y: -1 }} href="#/FeatureStore" className="card p-4 no-underline text-inherit hover:border-line-strong transition-colors">
                <div className="text-[13px] text-muted">Tính năng đang bật</div>
                <div className="mt-1 text-2xl font-semibold text-primary tabular-nums">
                  <AnimatedNumber value={metrics.active_packs ?? 0} />/{metrics.total_packs ?? 0}
                </div>
                <div className="mt-0.5 text-[13px] text-subtle">Cài đặt độc lập trong Kho</div>
              </motion.a>
              <motion.a whileHover={{ y: -1 }} href="#/Tables" className="card p-4 no-underline text-inherit hover:border-line-strong transition-colors">
                <div className="text-[13px] text-muted">Bảng & Nguồn dữ liệu</div>
                <div className="mt-1 text-xl font-semibold text-strong tabular-nums">
                  <AnimatedNumber value={metrics.datasets ?? 0} /> bảng · <AnimatedNumber value={metrics.connections ?? 0} /> nguồn
                </div>
                <div className="mt-0.5 text-[13px] text-subtle">Bảng nội bộ & kết nối ngoài</div>
              </motion.a>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-6 gap-4 items-stretch">
            {/* Live Recent Tasks */}
            <section className="card p-0 lg:col-span-3 flex flex-col" aria-label="Công việc gần đây">
              <div className="flex items-center justify-between px-4 py-3 border-b border-line">
                <h2 className="m-0 text-sm font-semibold text-strong">Công việc gần đây</h2>
                <a className="link text-[13px]" href="#/GvData">Xem tất cả</a>
              </div>
              <div className="p-4 flex-1">
                {loading ? (
                  <ListSkeleton rows={4} />
                ) : recentTasks.length === 0 ? (
                  <EmptyState compact title="Chưa có công việc nào" />
                ) : (
                  <ul className="list-none m-0 p-0 divide-y divide-line">
                    {recentTasks.map((t) => {
                      const [stLabel, stCls] = TASK_STATUS_LABEL[t.status] || [t.status, "chip chip-plain"];
                      return (
                        <li key={t.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                          <div className="flex-1 min-w-0">
                            <a href={`#/GvData?task=${encodeURIComponent(t.id)}`} className="block text-sm font-medium text-strong no-underline hover:text-primary truncate">
                              {t.title}
                            </a>
                            <span className="block text-[13px] text-muted tabular-nums">
                              {t.code} · {t.assignee_name} · Hạn {t.due_date}
                            </span>
                          </div>
                          <span className={stCls + " flex-none"}>{stLabel}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>

            {/* Live Pending Approvals */}
            <section className="card p-0 lg:col-span-3 flex flex-col" aria-label="Hồ sơ chờ phê duyệt">
              <div className="flex items-center justify-between px-4 py-3 border-b border-line">
                <h2 className="m-0 text-sm font-semibold text-strong">Hồ sơ chờ phê duyệt</h2>
                <a className="link text-[13px]" href="#/GvApprovals">Xử lý ngay</a>
              </div>
              <div className="p-4 flex-1">
                {loading ? (
                  <ListSkeleton rows={3} />
                ) : pendingApprovals.length === 0 ? (
                  <EmptyState compact title="Không có hồ sơ tồn đọng" />
                ) : (
                  <ul className="list-none m-0 p-0 divide-y divide-line">
                    {pendingApprovals.map((a) => (
                      <li key={a.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                        <div className="flex-1 min-w-0">
                          <a href="#/GvApprovals" className="block text-sm font-medium text-strong no-underline hover:text-primary truncate">
                            {a.title}
                          </a>
                          <span className="block text-[13px] text-muted">
                            {a.code} · {a.kind} · {a.requester_name}
                          </span>
                        </div>
                        <span className="chip chip-warn flex-none">Chờ duyệt</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Chart.js Bar Chart: Live unit workload from PostgreSQL */}
            <section className="card p-4 lg:col-span-4 flex flex-col gap-3" aria-label="Công việc theo đơn vị">
              <div className="flex items-center justify-between">
                <h2 className="m-0 text-sm font-semibold text-strong">Công việc theo đơn vị</h2>
                <a className="link text-[13px]" href="#/GvReports">Báo cáo chi tiết</a>
              </div>
              {unitChart.length === 0 ? (
                <EmptyState compact title="Chưa có dữ liệu đơn vị" />
              ) : (
                <BarChart
                  labels={unitChart.map((u) => String(u.unit || "").replace(/^Phòng\s+/i, ""))}
                  values={unitChart.map((u) => u.total)}
                  colors={unitChart.map((_, i) => (i % 2 === 0 ? CHART_COLORS.primary : CHART_COLORS.info))}
                  unit="việc"
                  height={200}
                  ariaLabel="Biểu đồ cột số công việc theo đơn vị"
                />
              )}
            </section>

            {/* Live Upcoming Deadlines */}
            <section className="card p-4 lg:col-span-2 flex flex-col gap-3" aria-label="Hạn hoàn thành sắp tới">
              <div className="flex items-center justify-between">
                <h2 className="m-0 text-sm font-semibold text-strong">Hạn sắp tới</h2>
              </div>
              {loading ? (
                <ListSkeleton rows={4} />
              ) : upcomingDeadlines.length === 0 ? (
                <EmptyState compact title="Không có việc sắp hết hạn" />
              ) : (
                <ul className="list-none m-0 p-0 divide-y divide-line">
                  {upcomingDeadlines.map((t) => {
                    const overdue = String(t.due_date) < todayIso;
                    return (
                      <li key={t.id} className="py-2 first:pt-0 last:pb-0">
                        <a href={`#/GvData?task=${encodeURIComponent(t.id)}`} className="block text-sm font-medium text-strong no-underline hover:text-primary truncate">
                          {t.title}
                        </a>
                        <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted tabular-nums">
                          <span className="truncate">{t.assignee_name}</span>
                          <span className={`chip flex-none ${overdue ? "chip-err" : "chip-warn"}`}>
                            {overdue ? `Quá hạn ${t.due_date}` : t.due_date}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Quick launch active packs */}
            {activePacks.length > 0 ? (
              <section className="card p-4 lg:col-span-6 flex flex-col gap-3" aria-label="Tính năng đang bật">
                <div className="flex items-center justify-between">
                  <h2 className="m-0 text-sm font-semibold text-strong">Lối tắt tính năng đang bật</h2>
                  <a className="link text-[13px]" href="#/FeatureStore">Quản lý trong Kho</a>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activePacks.map((p) => (
                    <a
                      key={p.code}
                      href={p.integration_url || `#/${p.open_screen}`}
                      target={p.integration_url ? "_blank" : undefined}
                      rel={p.integration_url ? "noreferrer" : undefined}
                      className="btn sm"
                    >
                      {p.name}
                    </a>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </main>
    </Shell>
  );
}
