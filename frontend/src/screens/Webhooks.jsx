import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

function fmtTime(iso) {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso || "";
  }
}

const EVENT_LABELS = {
  "task.created": "Tạo việc",
  "task.updated": "Cập nhật việc",
  "task.overdue": "Việc quá hạn",
  "approval.submitted": "Gửi duyệt",
  "approval.decided": "Phê duyệt xong",
  "pack.installed": "Cài gói mới",
};

const EVENT_CHOICES = Object.keys(EVENT_LABELS);

export default function Webhooks() {
  const auth = useAuth();
  const isAdmin = (auth?.user?.roles || []).includes("admin");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState(["task.created", "approval.decided"]);
  const [busy, setBusy] = useState(false);
  const [testingId, setTestingId] = useState("");
  const [confirmDelId, setConfirmDelId] = useState("");
  const [deliveriesModal, setDeliveriesModal] = useState(null); // { hook, items }
  const [modalErr, setModalErr] = useState("");
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    try {
      const list = await api.get("/api/webhooks");
      setItems(Array.isArray(list) ? list : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function toggleEvent(ev) {
    setEvents((prev) => (prev.includes(ev) ? prev.filter((x) => x !== ev) : [...prev, ev]));
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) {
      setModalErr("Vui lòng nhập tên webhook.");
      return;
    }
    if (!/^https?:\/\/[^/\s]+/i.test(url.trim())) {
      setModalErr("URL đích phải bắt đầu bằng http:// hoặc https://");
      return;
    }
    if (events.length === 0) {
      setModalErr("Cần chọn ít nhất 1 sự kiện kích hoạt.");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      await api.post("/api/webhooks", { name: name.trim(), target_url: url.trim(), events });
      setOpen(false);
      setName("");
      setUrl("");
      await load();
      setNotice({ tone: "ok", text: "Đã tạo webhook mới." });
    } catch (err) {
      setModalErr(err?.message || "Không thể tạo webhook.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggle(hook) {
    try {
      await api.patch(`/api/webhooks/${hook.id}`, { enabled: !hook.enabled });
      await load();
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể cập nhật trạng thái." });
    }
  }

  async function handleTest(hook) {
    setTestingId(hook.id);
    setNotice(null);
    try {
      const delivery = await api.post(`/api/webhooks/${hook.id}/test`, {});
      await load();
      setNotice({
        tone: delivery.success ? "ok" : "err",
        text: `Webhook "${hook.name}": HTTP ${delivery.status_code ?? "ERR"} · ${delivery.response_excerpt || (delivery.success ? "Thành công" : "Không kết nối được đích")}`,
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Gửi thử webhook thất bại." });
    } finally {
      setTestingId("");
    }
  }

  async function openDeliveries(hook) {
    try {
      const items = await api.get(`/api/webhooks/${hook.id}/deliveries`);
      setDeliveriesModal({ hook, items: Array.isArray(items) ? items : [] });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải lịch sử giao gửi." });
    }
  }

  async function handleDelete(id) {
    if (confirmDelId !== id) {
      setConfirmDelId(id);
      return;
    }
    try {
      await api.del(`/api/webhooks/${id}`);
      setConfirmDelId("");
      await load();
      setNotice({ tone: "ok", text: "Đã xóa webhook." });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể xóa webhook." });
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Webhook & Đồng bộ sự kiện"
            meta={<span className="tabular-nums">{items.filter((x) => x.enabled).length}/{items.length} đang bật</span>}
            actions={
              isAdmin ? (
                <button className="btn primary" type="button" onClick={() => { setModalErr(""); setOpen(true); }}>
                  <Icon d={IC.plus} />
                  Thêm webhook
                </button>
              ) : null
            }
          />

          <MotionBanner
            show={Boolean(notice)}
            tone={notice?.tone || "ok"}
            onClose={() => setNotice(null)}
            className="mb-4"
          >
            {notice?.text}
          </MotionBanner>

          <section className="card p-0 overflow-hidden" aria-label="Danh sách webhook">
            {loading ? (
              <TableSkeleton rows={3} cols={5} />
            ) : items.length === 0 ? (
              <EmptyState title="Chưa cấu hình webhook nào" />
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full min-w-[680px]">
                  <thead>
                    <tr>
                      <th>Tên kết nối</th>
                      <th>Đích nhận (URL)</th>
                      <th>Sự kiện đăng ký</th>
                      <th className="w-28">Gần nhất</th>
                      <th className="w-20">Bật</th>
                      <th className="w-48 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((w) => (
                      <tr key={w.id}>
                        <td className="font-medium text-strong">{w.name}</td>
                        <td className="font-mono text-xs text-muted">{w.target_url}</td>
                        <td className="text-[13px] text-subtle">
                          {(w.events || []).map((ev) => EVENT_LABELS[ev] || ev).join(" · ")}
                        </td>
                        <td><span className={String(w.last_status || "").startsWith("2") ? "chip chip-ok" : "chip chip-warn"}>{w.last_status}</span></td>
                        <td>
                          <input
                            className="switch"
                            type="checkbox"
                            checked={w.enabled}
                            disabled={!isAdmin}
                            onChange={() => handleToggle(w)}
                            aria-label={`Bật tắt ${w.name}`}
                          />
                        </td>
                        <td className="text-right whitespace-nowrap">
                          {isAdmin ? (
                            <button
                              className="btn ghost sm"
                              type="button"
                              disabled={testingId === w.id}
                              onClick={() => handleTest(w)}
                            >
                              {testingId === w.id ? "Đang gửi…" : "Gửi thử"}
                            </button>
                          ) : null}
                          <button className="btn ghost sm" type="button" onClick={() => openDeliveries(w)}>
                            Lịch sử
                          </button>
                          {isAdmin ? (
                            confirmDelId === w.id ? (
                              <span className="inline-flex items-center gap-1">
                                <button className="btn sm danger" type="button" onClick={() => handleDelete(w.id)}>
                                  Xác nhận xóa
                                </button>
                                <button className="btn sm" type="button" onClick={() => setConfirmDelId("")}>
                                  Hủy
                                </button>
                              </span>
                            ) : (
                              <button className="btn ghost sm text-error" type="button" onClick={() => handleDelete(w.id)}>
                                Xóa
                              </button>
                            )
                          ) : null}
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

      <Modal open={open} title="Thêm webhook mới" onClose={() => { setOpen(false); setModalErr(""); setName(""); setUrl(""); }} width={520}>
        <form className="flex flex-col gap-3" onSubmit={handleCreate} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Tên webhook</span>
            <input className="input" required placeholder="Ví dụ: LangBot Alerts" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">URL đích</span>
            <input className="input font-mono" required type="url" placeholder="http://127.0.0.1:5300/webhook" value={url} onChange={(e) => setUrl(e.target.value)} />
          </label>
          <div className="af m-0">
            <span className="af-label">Sự kiện kích hoạt</span>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {EVENT_CHOICES.map((ev) => (
                <label key={ev} className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" className="accent-primary" checked={events.includes(ev)} onChange={() => toggleEvent(ev)} />
                  <span className="text-xs">{EVENT_LABELS[ev] || ev}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={() => { setOpen(false); setModalErr(""); setName(""); setUrl(""); }}>Hủy</button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu webhook"}</button>
          </div>
        </form>
      </Modal>
      <Modal
        open={Boolean(deliveriesModal)}
        title={`Lịch sử giao gửi · ${deliveriesModal?.hook?.name || ""}`}
        onClose={() => setDeliveriesModal(null)}
        width={640}
      >
        {deliveriesModal?.items?.length === 0 ? (
          <EmptyState compact title="Chưa có lượt gửi nào" />
        ) : (
          <div className="flex flex-col gap-2 max-h-[380px] overflow-auto">
            {(deliveriesModal?.items || []).map((d) => (
              <div key={d.id} className="rounded-lg border border-line p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-strong">{d.event_name}</span>
                  <span className={d.success ? "chip chip-ok" : "chip chip-err"}>
                    {d.status_code ? `HTTP ${d.status_code}` : "Lỗi mạng"}
                  </span>
                </div>
                {d.response_excerpt ? (
                  <div className="mt-1 font-mono text-[11px] text-muted truncate">{d.response_excerpt}</div>
                ) : null}
                <div className="mt-0.5 text-xs text-subtle tabular-nums">{fmtTime(d.attempted_at)}</div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </Shell>
  );
}
