import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const ROOMS = [
  "Phòng họp A (Tầng 5)",
  "Phòng họp B (Tầng 5)",
  "Phòng Hội trường (Tầng 2)",
  "Phòng Thảo luận CNTT (Tầng 4)",
];

export default function MeetingRooms() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [packBlocked, setPackBlocked] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const [roomName, setRoomName] = useState(ROOMS[0]);
  const [title, setTitle] = useState("");
  const [bookingDate, setBookingDate] = useState("2026-12-17");
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("15:30");
  const [attendees, setAttendees] = useState(6);
  const [modalErr, setModalErr] = useState("");

  const load = useCallback(async () => {
    try {
      const list = await api.get("/api/room-bookings");
      setItems(Array.isArray(list) ? list : []);
      setPackBlocked(false);
    } catch (err) {
      if (err?.status === 403) setPackBlocked(true);
      setNotice({ tone: "err", text: err?.message || "Không thể tải lịch phòng họp." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleBook(e) {
    e.preventDefault();
    if (!title.trim()) {
      setModalErr("Vui lòng nhập nội dung cuộc họp.");
      return;
    }
    if (!bookingDate || !startTime || !endTime) {
      setModalErr("Vui lòng chọn đầy đủ ngày và khung giờ họp.");
      return;
    }
    if (endTime <= startTime) {
      setModalErr("Giờ kết thúc phải lớn hơn giờ bắt đầu.");
      return;
    }
    const att = Number(attendees);
    if (attendees === "" || Number.isNaN(att) || att < 1 || att > 500) {
      setModalErr("Số người tham dự phải từ 1 đến 500.");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      const created = await api.post("/api/room-bookings", {
        room_name: roomName,
        title: title.trim(),
        booking_date: bookingDate,
        start_time: startTime,
        end_time: endTime,
        attendees: Math.round(att),
      });
      setOpen(false);
      setTitle("");
      await load();
      setNotice({ tone: "ok", text: `Đã đặt lịch ${created.code} · ${created.room_name} (${created.start_time}–${created.end_time}).` });
    } catch (err) {
      setModalErr(err?.message || "Đặt phòng thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel(item) {
    try {
      await api.del(`/api/room-bookings/${item.id}`);
      await load();
      setNotice({ tone: "ok", text: `Đã hủy lịch ${item.code}.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể hủy lịch." });
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Đặt phòng họp"
            meta={<span className="tabular-nums">{items.length} lịch họp đã xác nhận</span>}
            actions={
              !packBlocked ? (
                <button className="btn primary" type="button" onClick={() => { setModalErr(""); setOpen(true); }}>
                  <Icon d={IC.plus} />
                  Đặt phòng họp
                </button>
              ) : (
                <a className="btn primary" href="#/FeatureStore">Cài & bật gói trong Kho</a>
              )
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          <section className="card p-0 overflow-hidden" aria-label="Danh sách lịch đặt phòng">
            {loading ? (
              <TableSkeleton rows={4} cols={6} />
            ) : packBlocked ? (
              <EmptyState title="Gói Đặt phòng họp chưa được bật trong Kho tính năng" />
            ) : items.length === 0 ? (
              <EmptyState title="Chưa có lịch đặt phòng nào" />
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead>
                    <tr>
                      <th className="w-28">Mã</th>
                      <th>Phòng họp · Nội dung cuộc họp</th>
                      <th className="w-36">Ngày · Khung giờ</th>
                      <th className="w-40">Người đặt · Đơn vị</th>
                      <th className="w-24 text-right">Thành phần</th>
                      <th className="w-24 text-right">Hủy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((b) => (
                      <tr key={b.id}>
                        <td className="font-mono text-xs text-muted whitespace-nowrap">{b.code}</td>
                        <td>
                          <div className="font-medium text-strong">{b.title}</div>
                          <div className="text-xs text-primary">{b.room_name}</div>
                        </td>
                        <td className="font-mono text-xs tabular-nums">
                          <div className="text-strong">{b.booking_date}</div>
                          <div className="text-muted">{b.start_time} – {b.end_time}</div>
                        </td>
                        <td>
                          <div className="text-sm text-strong">{b.booked_by_name}</div>
                          <div className="text-xs text-muted">{b.unit_name}</div>
                        </td>
                        <td className="text-right tabular-nums">{b.attendees} người</td>
                        <td className="text-right">
                          <button className="btn ghost sm text-error" type="button" onClick={() => handleCancel(b)}>
                            Hủy lịch
                          </button>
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

      <Modal open={open} title="Đặt phòng họp mới" onClose={() => { setOpen(false); setModalErr(""); setTitle(""); setStartTime("14:00"); setEndTime("15:30"); setAttendees(6); }} width={500}>
        <form className="flex flex-col gap-3" onSubmit={handleBook} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Phòng họp</span>
            <select className="input" value={roomName} onChange={(e) => setRoomName(e.target.value)}>
              {ROOMS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </label>
          <label className="af m-0">
            <span className="af-label">Nội dung cuộc họp</span>
            <input className="input" required placeholder="Ví dụ: Rà soát kế hoạch triển khai Q1" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="af m-0">
              <span className="af-label">Ngày họp</span>
              <input className="input" type="date" required value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Từ giờ</span>
              <input className="input" type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Đến giờ</span>
              <input className="input" type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </label>
          </div>
          <label className="af m-0">
            <span className="af-label">Số người tham dự</span>
            <input className="input" type="number" min={1} max={100} value={attendees} onChange={(e) => setAttendees(e.target.value)} />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={() => { setOpen(false); setModalErr(""); setTitle(""); setStartTime("14:00"); setEndTime("15:30"); setAttendees(6); }}>Hủy</button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang đặt…" : "Xác nhận đặt phòng"}</button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
}
