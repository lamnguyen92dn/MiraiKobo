import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const LEAVE_TYPES = ["Nghỉ phép năm", "Nghỉ việc riêng", "Nghỉ ốm", "Công tác kết hợp nghỉ bù"];

export default function LeaveRequests() {
  const auth = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [packBlocked, setPackBlocked] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const [leaveType, setLeaveType] = useState(LEAVE_TYPES[0]);
  const [startDate, setStartDate] = useState("2026-12-28");
  const [endDate, setEndDate] = useState("2026-12-29");
  const [days, setDays] = useState(2);
  const [reason, setReason] = useState("");
  const [modalErr, setModalErr] = useState("");

  const canApprove = (auth?.user?.roles || []).some((r) => ["admin", "manager", "approver", "director"].includes(r));

  const load = useCallback(async () => {
    try {
      const list = await api.get("/api/leave-requests");
      setItems(Array.isArray(list) ? list : []);
      setPackBlocked(false);
    } catch (err) {
      if (err?.status === 403) setPackBlocked(true);
      setNotice({ tone: "err", text: err?.message || "Không thể tải đơn nghỉ phép." });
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

  async function handleCreate(e) {
    e.preventDefault();
    if (!startDate || !endDate) {
      setModalErr("Vui lòng chọn ngày bắt đầu và ngày kết thúc.");
      return;
    }
    if (endDate < startDate) {
      setModalErr("Ngày kết thúc không được nhỏ hơn ngày bắt đầu.");
      return;
    }
    const dNum = Number(days);
    if (days === "" || Number.isNaN(dNum) || dNum <= 0 || dNum > 365) {
      setModalErr("Số ngày nghỉ phải lớn hơn 0 và tối đa 365 ngày.");
      return;
    }
    if (!reason.trim()) {
      setModalErr("Vui lòng nhập lý do nghỉ phép.");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      const created = await api.post("/api/leave-requests", {
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        days: dNum,
        reason: reason.trim(),
      });
      setOpen(false);
      setReason("");
      await load();
      setNotice({ tone: "ok", text: `Đã gửi đơn nghỉ phép ${created.code} chờ phê duyệt.` });
    } catch (err) {
      setModalErr(err?.message || "Gửi đơn thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDecide(item, decision) {
    try {
      await api.post(`/api/leave-requests/${item.id}/decide`, { decision, note: "" });
      await load();
      setNotice({ tone: "ok", text: `Đã ${decision === "APPROVE" ? "duyệt" : "từ chối"} đơn ${item.code}.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Xử lý đơn thất bại." });
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Quản lý Nghỉ phép"
            meta={<span className="tabular-nums">{items.length} đơn nghỉ phép</span>}
            actions={
              !packBlocked ? (
                <button className="btn primary" type="button" onClick={() => { setModalErr(""); setOpen(true); }}>
                  <Icon d={IC.plus} />
                  Đăng ký nghỉ phép
                </button>
              ) : (
                <a className="btn primary" href="#/FeatureStore">Bật gói trong Kho tính năng</a>
              )
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          <section className="card p-0 overflow-hidden" aria-label="Danh sách đơn nghỉ phép">
            {loading ? (
              <TableSkeleton rows={4} cols={6} />
            ) : packBlocked ? (
              <EmptyState title="Gói Quản lý Nghỉ phép đang tắt" />
            ) : items.length === 0 ? (
              <EmptyState title="Chưa có đơn nghỉ phép nào" />
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead>
                    <tr>
                      <th className="w-28">Mã đơn</th>
                      <th>Nhân sự · Đơn vị</th>
                      <th>Loại phép · Lý do</th>
                      <th className="w-44">Thời gian</th>
                      <th className="w-20 text-right">Số ngày</th>
                      <th className="w-28">Trạng thái</th>
                      <th className="w-36 text-right">Phê duyệt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td className="font-mono text-xs text-muted whitespace-nowrap">{item.code}</td>
                        <td>
                          <div className="font-medium text-strong">{item.employee_name}</div>
                          <div className="text-xs text-muted">{item.unit_name}</div>
                        </td>
                        <td>
                          <div className="text-sm font-medium text-strong">{item.leave_type}</div>
                          {item.reason ? <div className="text-xs text-muted">{item.reason}</div> : null}
                        </td>
                        <td className="font-mono text-xs text-muted tabular-nums">
                          {item.start_date} → {item.end_date}
                        </td>
                        <td className="text-right tabular-nums font-medium">{item.days}</td>
                        <td>
                          <span className={item.status === "approved" ? "chip chip-ok" : item.status === "rejected" ? "chip chip-err" : "chip chip-warn"}>
                            {item.status === "approved" ? "Đã duyệt" : item.status === "rejected" ? "Từ chối" : "Chờ duyệt"}
                          </span>
                        </td>
                        <td className="text-right whitespace-nowrap">
                          {item.status === "pending" && canApprove ? (
                            <>
                              <button className="btn sm primary mr-1" type="button" onClick={() => handleDecide(item, "APPROVE")}>
                                Duyệt
                              </button>
                              <button className="btn ghost sm text-error" type="button" onClick={() => handleDecide(item, "REJECT")}>
                                Từ chối
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-muted">{item.reviewed_by || "—"}</span>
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

      <Modal open={open} title="Đăng ký nghỉ phép" onClose={() => { setOpen(false); setModalErr(""); setReason(""); setStartDate("2026-12-28"); setEndDate("2026-12-29"); setDays(2); }} width={480}>
        <form className="flex flex-col gap-3" onSubmit={handleCreate} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Loại nghỉ phép</span>
            <select className="input" value={leaveType} onChange={(e) => setLeaveType(e.target.value)}>
              {LEAVE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="af m-0">
              <span className="af-label">Từ ngày</span>
              <input className="input" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Đến ngày</span>
              <input className="input" type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Số ngày</span>
              <input className="input" type="number" step="0.5" min="0.5" required value={days} onChange={(e) => setDays(e.target.value)} />
            </label>
          </div>
          <label className="af m-0">
            <span className="af-label">Lý do</span>
            <textarea className="input min-h-[76px]" required placeholder="Nêu ngắn gọn lý do và người bàn giao" value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={() => { setOpen(false); setModalErr(""); setReason(""); setStartDate("2026-12-28"); setEndDate("2026-12-29"); setDays(2); }}>Hủy</button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang gửi…" : "Gửi đơn"}</button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
}
