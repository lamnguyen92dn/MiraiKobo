import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const TRIGGERS = [
  ["schedule", "Theo lịch (Cron)"],
  ["task.overdue", "Khi công việc quá hạn"],
  ["approval.pending", "Khi hồ sơ chờ duyệt quá 24h"],
  ["weekly.report", "Khi nộp báo cáo tuần"],
];

const ACTIONS = [
  ["notify.assignee", "Gửi thông báo người chủ trì"],
  ["notify.manager", "Báo cáo trưởng đơn vị"],
  ["webhook.dispatch", "Kích hoạt Webhook (HMAC)"],
  ["langbot.push", "Đẩy tin nhắn qua LangBot"],
];

const TRIGGER_MAP = Object.fromEntries(TRIGGERS);
const ACTION_MAP = {
  ...Object.fromEntries(ACTIONS),
  send_notification: "Gửi thông báo nội bộ",
  sync_source: "Đồng bộ nguồn dữ liệu",
  http_call: "Gọi HTTP / LangBot",
};

export default function Automations({ title = "Tự động hóa & Luật nhắc hạn" }) {
  const auth = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [runningId, setRunningId] = useState("");
  const [notice, setNotice] = useState(null);

  const [name, setName] = useState("");
  const [triggerKind, setTriggerKind] = useState("schedule");
  const [cron, setCron] = useState("0 8 * * 1-5");
  const [actionKind, setActionKind] = useState("notify.assignee");
  const [modalErr, setModalErr] = useState("");

  const isAdmin = (auth?.user?.roles || []).includes("admin");

  const load = useCallback(async () => {
    try {
      const list = await api.get("/api/automations");
      setItems(Array.isArray(list) ? list : []);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải danh sách tự động hóa." });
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
    if (!name.trim()) {
      setModalErr("Vui lòng nhập tên luật tự động hóa.");
      return;
    }
    if (triggerKind === "schedule") {
      const parts = cron.trim().split(/\s+/).filter(Boolean);
      if (parts.length !== 5) {
        setModalErr("Lịch Cron phải gồm đúng 5 trường cách nhau bởi dấu cách (ví dụ: 0 8 * * 1-5).");
        return;
      }
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      await api.post("/api/automations", {
        name: name.trim(),
        trigger_kind: triggerKind,
        schedule_cron: triggerKind === "schedule" ? cron.trim() || null : null,
        action_kind: actionKind,
      });
      setOpen(false);
      setName("");
      await load();
      setNotice({ tone: "ok", text: "Đã tạo luật tự động hóa mới." });
    } catch (err) {
      setModalErr(err?.message || "Không thể tạo luật tự động hóa.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(item) {
    try {
      await api.patch(`/api/automations/${item.id}`, { enabled: !item.enabled });
      await load();
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể đổi trạng thái." });
    }
  }

  async function handleRun(item) {
    setRunningId(item.id);
    setNotice(null);
    try {
      const updated = await api.post(`/api/automations/${item.id}/run`, {});
      await load();
      setNotice({ tone: "ok", text: `Đã thực thi "${updated.name}" (tổng ${updated.run_count} lượt chạy).` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Thực thi thất bại." });
    } finally {
      setRunningId("");
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title={title}
            meta={<span className="tabular-nums">{items.filter((x) => x.enabled).length}/{items.length} luật đang bật</span>}
            actions={
              isAdmin ? (
                <button className="btn primary" type="button" onClick={() => { setModalErr(""); setOpen(true); }}>
                  <Icon d={IC.plus} />
                  Tạo luật mới
                </button>
              ) : null
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          <section className="card p-0 overflow-hidden" aria-label="Danh sách tự động hóa">
            {loading ? (
              <TableSkeleton rows={4} cols={6} />
            ) : items.length === 0 ? (
              <EmptyState title="Chưa có luật tự động hóa nào" />
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full min-w-[760px]">
                  <thead>
                    <tr>
                      <th>Tên luật</th>
                      <th className="w-44">Điều kiện kích hoạt</th>
                      <th className="w-44">Hành động</th>
                      <th className="w-24 text-right">Lượt chạy</th>
                      <th className="w-28">Trạng thái</th>
                      <th className="w-20">Bật</th>
                      <th className="w-28 text-right">Chạy thử</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <div className="font-medium text-strong">{a.name}</div>
                          {a.schedule_cron ? (
                            <div className="text-xs font-mono text-muted">cron: {a.schedule_cron}</div>
                          ) : null}
                        </td>
                        <td className="text-xs text-fg">{TRIGGER_MAP[a.trigger_kind] || a.trigger_kind}</td>
                        <td className="text-xs text-fg">{ACTION_MAP[a.action_kind] || a.action_kind}</td>
                        <td className="text-right tabular-nums font-medium">{a.run_count}</td>
                        <td>
                          <span className={a.last_status === "ok" ? "chip chip-ok" : "chip chip-plain"}>
                            {a.last_status}
                          </span>
                        </td>
                        <td>
                          <input
                            className="switch"
                            type="checkbox"
                            checked={a.enabled}
                            disabled={!isAdmin}
                            onChange={() => handleToggle(a)}
                            aria-label={`Bật tắt ${a.name}`}
                          />
                        </td>
                        <td className="text-right">
                          <button
                            className="btn sm"
                            type="button"
                            disabled={runningId === a.id}
                            onClick={() => handleRun(a)}
                          >
                            {runningId === a.id ? "Đang chạy…" : "Chạy ngay"}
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

      <Modal open={open} title="Tạo luật tự động hóa" onClose={() => { setOpen(false); setModalErr(""); setName(""); setCron("0 8 * * 1-5"); setTriggerKind("schedule"); }} width={500}>
        <form className="flex flex-col gap-3" onSubmit={handleCreate} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Tên luật</span>
            <input className="input" required placeholder="Ví dụ: Nhắc việc trễ hạn 08:00 hàng ngày" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Điều kiện kích hoạt</span>
            <select className="input" value={triggerKind} onChange={(e) => setTriggerKind(e.target.value)}>
              {TRIGGERS.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </label>
          {triggerKind === "schedule" ? (
            <label className="af m-0">
              <span className="af-label">Lịch Cron (5 trường)</span>
              <input className="input font-mono" value={cron} onChange={(e) => setCron(e.target.value)} />
            </label>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Hành động thực thi</span>
            <select className="input" value={actionKind} onChange={(e) => setActionKind(e.target.value)}>
              {ACTIONS.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={() => { setOpen(false); setModalErr(""); setName(""); setCron("0 8 * * 1-5"); setTriggerKind("schedule"); }}>Hủy</button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang tạo…" : "Lưu luật"}</button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
}
