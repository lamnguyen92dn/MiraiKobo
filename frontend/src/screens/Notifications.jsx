import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState, SearchInput } from "../shared/ui.jsx";
import { ListSkeleton, MotionBanner } from "../shared/motion.jsx";

const ACTION_LABELS = {
  "auth.login": "Đăng nhập",
  "auth.change_password": "Đổi mật khẩu",
  "pack.install": "Cài đặt gói",
  "pack.uninstall": "Gỡ cài đặt gói",
  "pack.enable": "Bật gói",
  "pack.disable": "Tạm tắt gói",
  "pack.assign": "Phân quyền gói",
  "task.create": "Tạo công việc",
  "task.update": "Cập nhật công việc",
  "task.delete": "Xóa công việc",
  "approval.create": "Tạo hồ sơ duyệt",
  "approval.decide": "Phê duyệt hồ sơ",
  "project.create": "Tạo dự án",
  "project.update": "Cập nhật dự án",
  "document.create": "Tải lên tài liệu",
  "document.delete": "Xóa tài liệu",
  "user.create": "Tạo tài khoản",
  "user.update": "Cập nhật tài khoản",
  "unit.create": "Thêm đơn vị",
  "menu.update": "Cập nhật menu",
  "webhook.create": "Tạo webhook",
  "webhook.test": "Kiểm thử webhook",
  "automation.run": "Chạy tự động hóa",
  "weekly_report.review": "Duyệt báo cáo tuần",
  "leave.create": "Đăng ký nghỉ phép",
  "leave.decide": "Duyệt nghỉ phép",
  "room.book": "Đặt phòng họp",
};

function fmtTime(iso) {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso || "";
  }
}

export default function Notifications() {
  const auth = useAuth();
  const [tab, setTab] = useState("inbox");
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);
  const [events, setEvents] = useState([]);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [auditQ, setAuditQ] = useState("");
  const [notice, setNotice] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [nRes, aRes] = await Promise.all([
        api.get("/api/notifications"),
        api.get("/api/audit?limit=80"),
      ]);
      setNotifs(Array.isArray(nRes?.items) ? nRes.items : []);
      setUnread(nRes?.unread_count || 0);
      setEvents(Array.isArray(aRes) ? aRes : []);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải thông báo & nhật ký." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setHits([]);
      return;
    }
    const timer = setTimeout(() => {
      api.get(`/api/search?q=${encodeURIComponent(term)}`).then(setHits).catch(() => setHits([]));
    }, 180);
    return () => clearTimeout(timer);
  }, [q]);

  async function markRead(id) {
    setBusyId(id);
    try {
      await api.post(`/api/notifications/${id}/read`, {});
      await loadAll();
      if (auth?.refreshNotifications) await auth.refreshNotifications();
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể đánh dấu đã đọc." });
    } finally {
      setBusyId(null);
    }
  }

  async function markAllRead() {
    setBusyId("all");
    try {
      await api.post("/api/notifications/read-all", {});
      await loadAll();
      if (auth?.refreshNotifications) await auth.refreshNotifications();
      setNotice({ tone: "ok", text: "Đã đánh dấu đọc toàn bộ thông báo." });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể đánh dấu đã đọc tất cả." });
    } finally {
      setBusyId(null);
    }
  }

  const visibleNotifs = onlyUnread ? notifs.filter((n) => !n.is_read) : notifs;
  const visibleEvents = auditQ.trim()
    ? events.filter((ev) =>
        `${ev.actor_name} ${ev.action} ${ev.resource_id}`.toLowerCase().includes(auditQ.trim().toLowerCase()),
      )
    : events;

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Thông báo & Nhật ký hệ thống"
            meta={<span className="tabular-nums">{unread} chưa đọc · {events.length} sự kiện kiểm toán</span>}
            actions={
              <>
                {unread > 0 ? (
                  <button className="btn primary" type="button" onClick={markAllRead}>
                    Đánh dấu đã đọc tất cả
                  </button>
                ) : null}
                <button className="btn" type="button" onClick={loadAll}>
                  Làm mới
                </button>
              </>
            }
            tabs={
              <div className="tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === "inbox"} className={tab === "inbox" ? "on" : ""} onClick={() => setTab("inbox")}>
                  Thông báo của tôi ({unread} mới)
                </button>
                <button type="button" role="tab" aria-selected={tab === "audit"} className={tab === "audit" ? "on" : ""} onClick={() => setTab("audit")}>
                  Nhật ký kiểm toán ({events.length})
                </button>
              </div>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
            <section className="card p-0 overflow-hidden order-2 lg:order-1" aria-label="Danh sách thông báo">
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-line bg-subtle-bg/50">
                {tab === "inbox" ? (
                  <label className="inline-flex items-center gap-2 text-[13px] text-fg cursor-pointer select-none">
                    <input
                      type="checkbox"
                      className="accent-primary cursor-pointer"
                      checked={onlyUnread}
                      onChange={(e) => setOnlyUnread(e.target.checked)}
                    />
                    Chỉ hiện thông báo chưa đọc ({unread})
                  </label>
                ) : (
                  <SearchInput
                    value={auditQ}
                    onChange={setAuditQ}
                    placeholder="Lọc theo người thực hiện, hành động…"
                    label="Lọc nhật ký kiểm toán"
                    className="w-full sm:w-80"
                  />
                )}
              </div>
              {loading ? (
                <div className="p-5"><ListSkeleton rows={5} /></div>
              ) : tab === "inbox" ? (
                visibleNotifs.length === 0 ? (
                  <EmptyState title={onlyUnread ? "Không còn thông báo chưa đọc" : "Chưa có thông báo cá nhân nào"} />
                ) : (
                  <ul className="list-none m-0 p-0 divide-y divide-line">
                    {visibleNotifs.map((n) => (
                      <li
                        key={n.id}
                        className={"flex items-start gap-3 px-5 py-3.5 " + (n.is_read ? "bg-white" : "bg-primary-50/40")}
                      >
                        <span
                          className={"mt-1.5 w-2 h-2 rounded-full flex-none " + (n.is_read ? "bg-line" : n.kind === "warning" ? "bg-warning" : "bg-primary")}
                          aria-hidden="true"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <a href={`#/${n.link_screen || "Workspace"}`} className="text-sm font-semibold text-strong no-underline hover:text-primary">
                              {n.title}
                            </a>
                            <span className="text-xs text-muted tabular-nums flex-none">{fmtTime(n.created_at)}</span>
                          </div>
                          {n.body ? <p className="m-0 mt-1 text-sm text-fg">{n.body}</p> : null}
                        </div>
                        {!n.is_read ? (
                          <button
                            className="btn ghost sm flex-none"
                            type="button"
                            disabled={busyId === n.id || busyId === "all"}
                            onClick={() => markRead(n.id)}
                          >
                            {busyId === n.id ? "…" : "Đánh dấu đã đọc"}
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                )
              ) : visibleEvents.length === 0 ? (
                <EmptyState title={auditQ.trim() ? "Không tìm thấy sự kiện khớp bộ lọc" : "Chưa có nhật ký hoạt động"} />
              ) : (
                <ul className="list-none m-0 p-0 divide-y divide-line">
                  {visibleEvents.map((ev) => (
                    <li key={ev.id} className="flex items-start justify-between gap-3 px-5 py-3 text-sm">
                      <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-strong">{ev.actor_name}</span>
                        <span className="chip chip-plain text-xs" title={ev.action}>
                          {ACTION_LABELS[ev.action] || ev.action}
                        </span>
                        <span className="font-mono text-xs text-muted break-all">{ev.resource_id}</span>
                      </div>
                      <span className="text-xs text-muted tabular-nums flex-none">{fmtTime(ev.created_at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <aside className="card p-4 flex flex-col gap-3 order-1 lg:order-2" aria-label="Tìm kiếm toàn hệ thống">
              <h2 className="m-0 text-sm font-semibold text-strong">Tìm nhanh toàn hệ thống</h2>
              <SearchInput value={q} onChange={setQ} placeholder="Nhập mã việc, tài liệu, gói…" label="Tìm kiếm" />
              {hits.length > 0 ? (
                <ul className="list-none m-0 p-0 divide-y divide-line">
                  {hits.map((h) => (
                    <li key={`${h.kind}-${h.id}`} className="py-2 first:pt-0 last:pb-0">
                      <a
                        href={h.kind === "task" && h.id ? `#/GvData?task=${encodeURIComponent(h.id)}` : `#/${h.screen}`}
                        className="block text-sm font-medium text-strong no-underline hover:text-primary truncate"
                      >
                        {h.title}
                      </a>
                      <div className="text-xs text-muted truncate">{h.subtitle}</div>
                    </li>
                  ))}
                </ul>
              ) : q.trim() ? (
                <div className="text-xs text-muted">Không tìm thấy kết quả khớp "{q}".</div>
              ) : null}
            </aside>
          </div>
        </div>
      </main>
    </Shell>
  );
}
