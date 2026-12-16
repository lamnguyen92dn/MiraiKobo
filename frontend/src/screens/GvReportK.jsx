import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

export default function GvReportK() {
  const auth = useAuth();
  const [tab, setTab] = useState("weekly");
  const [reports, setReports] = useState([]);
  const [kScores, setKScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const [weekLabel, setWeekLabel] = useState("Tuần 51/2026");
  const [taskCode, setTaskCode] = useState("GV-2026-041");
  const [taskTitle, setTaskTitle] = useState("");
  const [progress, setProgress] = useState(85);
  const [summary, setSummary] = useState("");
  const [blockers, setBlockers] = useState("");
  const [modalErr, setModalErr] = useState("");

  const canApprove = (auth?.user?.roles || []).some((r) => ["admin", "manager", "approver", "director"].includes(r));

  const load = useCallback(async () => {
    try {
      const [w, k] = await Promise.all([
        api.get("/api/weekly-reports"),
        api.get("/api/k-scores"),
      ]);
      setReports(Array.isArray(w) ? w : []);
      setKScores(Array.isArray(k) ? k : []);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải báo cáo tuần & điểm K." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmitReport(e) {
    e.preventDefault();
    if (!weekLabel.trim() || !taskCode.trim()) {
      setModalErr("Vui lòng nhập kỳ báo cáo và mã công việc.");
      return;
    }
    if (!taskTitle.trim()) {
      setModalErr("Vui lòng nhập tên công việc.");
      return;
    }
    const prog = Number(progress);
    if (progress === "" || Number.isNaN(prog) || prog < 0 || prog > 100) {
      setModalErr("Tiến độ hoàn thành phải nằm trong khoảng 0 – 100%.");
      return;
    }
    if (!summary.trim()) {
      setModalErr("Vui lòng nhập kết quả đạt được trong tuần.");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      await api.post("/api/weekly-reports", {
        week_label: weekLabel.trim(),
        task_code: taskCode.trim(),
        task_title: taskTitle.trim(),
        progress: prog,
        summary: summary.trim(),
        blockers: blockers.trim(),
      });
      setOpen(false);
      setTaskTitle("");
      setSummary("");
      setBlockers("");
      await load();
      setNotice({ tone: "ok", text: "Đã nộp báo cáo tuần thành công." });
    } catch (err) {
      setModalErr(err?.message || "Không thể nộp báo cáo tuần.");
    } finally {
      setBusy(false);
    }
  }

  async function handleReview(rep) {
    try {
      await api.post(`/api/weekly-reports/${rep.id}/review`, {});
      await load();
      setNotice({ tone: "ok", text: `Đã xác nhận báo cáo tuần của ${rep.author_name}.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không có quyền xác nhận." });
    }
  }

  async function handleApproveK(item, nextScore) {
    try {
      await api.patch(`/api/k-scores/${item.id}`, {
        score: nextScore ?? item.score,
        status: "approved",
      });
      await load();
      setNotice({ tone: "ok", text: `Đã phê duyệt điểm K tháng ${item.period} cho ${item.employee_name}.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể phê duyệt điểm K." });
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Báo cáo tuần & Điểm K"
            meta={
              <span className="tabular-nums">
                {reports.length} báo cáo tuần · {kScores.length} bản ghi điểm K
              </span>
            }
            actions={
              tab === "weekly" ? (
                <button className="btn primary" type="button" onClick={() => { setModalErr(""); setOpen(true); }}>
                  <Icon d={IC.plus} />
                  Nộp báo cáo tuần
                </button>
              ) : null
            }
            tabs={
              <div className="tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === "weekly"} className={tab === "weekly" ? "on" : ""} onClick={() => setTab("weekly")}>
                  Báo cáo tuần ({reports.length})
                </button>
                <button type="button" role="tab" aria-selected={tab === "kscore"} className={tab === "kscore" ? "on" : ""} onClick={() => setTab("kscore")}>
                  Chấm điểm K tháng ({kScores.length})
                </button>
              </div>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          {tab === "weekly" ? (
            <section className="card p-0 overflow-hidden" aria-label="Danh sách báo cáo tuần">
              {loading ? (
                <TableSkeleton rows={4} cols={6} />
              ) : reports.length === 0 ? (
                <EmptyState title="Chưa có báo cáo tuần nào" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="table w-full min-w-[780px]">
                    <thead>
                      <tr>
                        <th className="w-28">Tuần</th>
                        <th>Công việc & Kết quả</th>
                        <th className="w-40">Người báo cáo</th>
                        <th className="w-24 text-right">Tiến độ</th>
                        <th className="w-32">Trạng thái</th>
                        <th className="w-32 text-right">Xác nhận</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map((r) => (
                        <tr key={r.id}>
                          <td className="font-mono text-xs text-muted">{r.week_label}</td>
                          <td>
                            <div className="font-medium text-strong">
                              <span className="font-mono text-xs text-muted mr-1.5">{r.task_code}</span>
                              {r.task_title}
                            </div>
                            <div className="text-xs text-fg mt-0.5">{r.summary}</div>
                            {r.blockers ? <div className="text-xs text-warning mt-0.5">Vướng mắc: {r.blockers}</div> : null}
                          </td>
                          <td>
                            <div className="text-sm text-strong">{r.author_name}</div>
                            <div className="text-xs text-muted">{r.unit_name}</div>
                          </td>
                          <td className="text-right font-semibold tabular-nums">{r.progress}%</td>
                          <td>
                            <span className={r.status === "reviewed" ? "chip chip-ok" : "chip chip-warn"}>
                              {r.status === "reviewed" ? "Đã xác nhận" : "Chờ duyệt"}
                            </span>
                          </td>
                          <td className="text-right">
                            {r.status !== "reviewed" && canApprove ? (
                              <button className="btn sm primary" type="button" onClick={() => handleReview(r)}>
                                Xác nhận
                              </button>
                            ) : (
                              <span className="text-xs text-muted">{r.reviewed_by || "—"}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : (
            <section className="card p-0 overflow-hidden" aria-label="Bảng điểm K tháng">
              {loading ? (
                <TableSkeleton rows={4} cols={7} />
              ) : kScores.length === 0 ? (
                <EmptyState title="Chưa có dữ liệu điểm K" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="table w-full min-w-[780px]">
                    <thead>
                      <tr>
                        <th className="w-24">Kỳ</th>
                        <th>Nhân sự · Đơn vị</th>
                        <th className="w-28 text-right">Hoàn thành</th>
                        <th className="w-28 text-right">Đúng hạn</th>
                        <th className="w-24 text-right">Điểm K</th>
                        <th className="w-20 text-center">Xếp loại</th>
                        <th className="w-28">Trạng thái</th>
                        <th className="w-32 text-right">Phê duyệt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kScores.map((k) => (
                        <tr key={k.id}>
                          <td className="font-mono text-xs text-muted">{k.period}</td>
                          <td>
                            <div className="font-medium text-strong">{k.employee_name}</div>
                            <div className="text-xs text-muted">{k.unit_name}</div>
                          </td>
                          <td className="text-right tabular-nums">{k.tasks_completed} việc</td>
                          <td className="text-right tabular-nums">
                            {Math.round(k.on_time_rate <= 1 ? k.on_time_rate * 100 : k.on_time_rate)}%
                          </td>
                          <td className="text-right font-semibold text-primary tabular-nums">{k.score.toFixed(1)}</td>
                          <td className="text-center"><span className="chip chip-info">{k.grade}</span></td>
                          <td>
                            <span className={k.status === "approved" ? "chip chip-ok" : "chip chip-warn"}>
                              {k.status === "approved" ? "Đã chốt" : "Dự thảo"}
                            </span>
                          </td>
                          <td className="text-right">
                            {k.status !== "approved" && canApprove ? (
                              <button className="btn sm primary" type="button" onClick={() => handleApproveK(k)}>
                                Chốt điểm K
                              </button>
                            ) : (
                              <span className="text-xs text-muted">{k.approved_by || "—"}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      <Modal open={open} title="Nộp báo cáo tiến độ tuần" onClose={() => { setOpen(false); setModalErr(""); setTaskTitle(""); setSummary(""); setBlockers(""); setProgress(85); }} width={520}>
        <form className="flex flex-col gap-3" onSubmit={handleSubmitReport} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <div className="grid grid-cols-2 gap-3">
            <label className="af m-0">
              <span className="af-label">Kỳ báo cáo</span>
              <input className="input" required value={weekLabel} onChange={(e) => setWeekLabel(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Mã công việc</span>
              <input className="input font-mono" required value={taskCode} onChange={(e) => setTaskCode(e.target.value)} />
            </label>
          </div>
          <label className="af m-0">
            <span className="af-label">Tên công việc</span>
            <input className="input" required placeholder="Ví dụ: Chuẩn hóa dữ liệu khách hàng" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Tiến độ hoàn thành (%)</span>
            <input className="input" type="number" min={0} max={100} required value={progress} onChange={(e) => setProgress(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Kết quả đạt được trong tuần</span>
            <textarea className="input min-h-[84px]" required value={summary} onChange={(e) => setSummary(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Vướng mắc / Đề xuất (tùy chọn)</span>
            <input className="input" value={blockers} onChange={(e) => setBlockers(e.target.value)} />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={() => { setOpen(false); setModalErr(""); setTaskTitle(""); setSummary(""); setBlockers(""); setProgress(85); }}>Hủy</button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang nộp…" : "Gửi báo cáo"}</button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
}
