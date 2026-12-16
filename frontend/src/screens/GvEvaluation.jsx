import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState } from "../shared/ui.jsx";
import { BarChart, CHART_COLORS } from "../shared/charts.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

export default function GvEvaluation() {
  const auth = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [draftScores, setDraftScores] = useState({});

  const canApprove = (auth?.user?.roles || []).some((r) => ["admin", "manager", "approver", "director"].includes(r));

  const load = useCallback(async () => {
    try {
      const list = await api.get("/api/knl");
      setItems(Array.isArray(list) ? list : []);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải đánh giá Khung năng lực (KNL)." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSaveScore(item) {
    const raw = draftScores[item.id] ?? item.manager_score ?? item.self_score;
    const score = Number(raw);
    if (String(raw ?? "").trim() === "" || Number.isNaN(score) || score < 0 || score > 5) {
      setNotice({ tone: "err", text: "Điểm KNL phải là số trong khoảng 0.0 – 5.0." });
      return;
    }
    try {
      await api.patch(`/api/knl/${item.id}`, {
        manager_score: score,
        status: "approved",
      });
      await load();
      setNotice({ tone: "ok", text: `Đã chốt đánh giá KNL (${score.toFixed(1)}/5) cho ${item.employee_name}.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Cập nhật đánh giá KNL thất bại." });
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Khung năng lực (KNL) & Chỉ số PI"
            meta={<span className="tabular-nums">{items.length} hồ sơ đánh giá</span>}
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          {items.length > 0 ? (
            <section className="card p-4 mb-4 flex flex-col gap-3" aria-label="Biểu đồ chỉ số PI theo nhân sự">
              <h2 className="m-0 text-sm font-semibold text-strong">So sánh chỉ số năng lực PI (thang 5.0)</h2>
              <BarChart
                labels={items.map((x) => x.employee_name)}
                values={items.map((x) => x.manager_score ?? x.self_score)}
                colors={items.map((x) => (x.status === "approved" ? CHART_COLORS.primary : CHART_COLORS.info))}
                unit="điểm"
                yMax={5}
                yStep={1}
                height={190}
                ariaLabel="Biểu đồ cột chỉ số KNL theo nhân sự"
              />
            </section>
          ) : null}

          <section className="card p-0 overflow-hidden" aria-label="Bảng đánh giá KNL">
            {loading ? (
              <TableSkeleton rows={4} cols={7} />
            ) : items.length === 0 ? (
              <EmptyState title="Chưa có hồ sơ đánh giá KNL" />
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full min-w-[780px]">
                  <thead>
                    <tr>
                      <th className="w-24">Kỳ</th>
                      <th>Nhân sự · Đơn vị</th>
                      <th className="w-24">Bậc</th>
                      <th className="w-24 text-right">Chỉ số PI</th>
                      <th className="w-24 text-right">Tự chấm</th>
                      <th className="w-32 text-right">Quản lý chấm</th>
                      <th className="w-28">Trạng thái</th>
                      <th className="w-28 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td className="font-mono text-xs text-muted">{item.period}</td>
                        <td>
                          <div className="font-medium text-strong">{item.employee_name}</div>
                          <div className="text-xs text-muted">{item.unit_name}</div>
                        </td>
                        <td><span className="chip chip-plain font-mono">{item.level_code}</span></td>
                        <td className="text-right tabular-nums font-medium">{item.pi_index.toFixed(2)}</td>
                        <td className="text-right tabular-nums">{item.self_score.toFixed(1)}</td>
                        <td className="text-right">
                          {canApprove ? (
                            <input
                              className="input h-8 w-20 text-right tabular-nums ml-auto"
                              type="number"
                              step="0.1"
                              min="0"
                              max="5"
                              value={draftScores[item.id] ?? item.manager_score ?? item.self_score}
                              onChange={(e) =>
                                setDraftScores((prev) => ({ ...prev, [item.id]: e.target.value }))
                              }
                              aria-label={`Điểm quản lý cho ${item.employee_name}`}
                            />
                          ) : (
                            <span className="tabular-nums font-semibold">{item.manager_score ?? "—"}</span>
                          )}
                        </td>
                        <td>
                          <span className={item.status === "approved" ? "chip chip-ok" : "chip chip-warn"}>
                            {item.status === "approved" ? "Đã duyệt" : "Chờ duyệt"}
                          </span>
                        </td>
                        <td className="text-right">
                          {canApprove ? (
                            <button className="btn sm primary" type="button" onClick={() => handleSaveScore(item)}>
                              Chốt điểm
                            </button>
                          ) : (
                            <span className="text-xs text-muted">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </Shell>
  );
}
