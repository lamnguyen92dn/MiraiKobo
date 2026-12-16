import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState, SearchInput } from "../shared/ui.jsx";
import { AnimatePresence, ListSkeleton, MotionBanner, MOTION_VARIANTS, motion } from "../shared/motion.jsx";

const STATUS_META = {
  pending: ["Chờ duyệt", "chip chip-warn"],
  approved: ["Đã duyệt", "chip chip-ok"],
  returned: ["Trả bổ sung", "chip chip-info"],
  rejected: ["Từ chối", "chip chip-err"],
};

const TABS = [
  ["pending", "Chờ duyệt"],
  ["all", "Tất cả"],
  ["approved", "Đã duyệt"],
  ["returned", "Trả bổ sung"],
  ["rejected", "Từ chối"],
];

function fmtDate(iso) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function GvApprovals() {
  const auth = useAuth();
  const canApprove = (auth?.user?.roles || []).some((r) => ["admin", "approver", "manager", "director"].includes(r));
  const [items, setItems] = useState([]);
  const [statusFlt, setStatusFlt] = useState("pending");
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [detailErr, setDetailErr] = useState("");

  const load = useCallback(async () => {
    try {
      const list = await api.get("/api/approvals");
      const arr = Array.isArray(list) ? list : [];
      setItems(arr);
      setSelectedId((prev) => (prev && arr.some((x) => x.id === prev) ? prev : arr[0]?.id || ""));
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

  const filtered = items.filter((a) => {
    if (statusFlt !== "all" && a.status !== statusFlt) return false;
    if (q.trim()) {
      const term = q.trim().toLowerCase();
      const hay = `${a.code} ${a.kind} ${a.title} ${a.requester_name} ${a.unit_name}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  const sel = filtered.find((x) => x.id === selectedId) || filtered[0] || null;

  async function decide(decision) {
    if (!sel) return;
    if (decision !== "APPROVE" && !note.trim()) {
      const msg = "Vui lòng nhập ý kiến khi trả bổ sung hoặc từ chối.";
      setDetailErr(msg);
      setNotice({ tone: "err", text: msg });
      return;
    }
    setBusy(true);
    setDetailErr("");
    setNotice(null);
    try {
      const updated = await api.post(`/api/approvals/${sel.id}/decide`, {
        decision,
        note: note.trim() || null,
      });
      setItems((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      setNote("");
      setNotice({
        tone: "ok",
        text:
          decision === "APPROVE"
            ? `Đã phê duyệt hồ sơ ${updated.code}.`
            : decision === "RETURN"
            ? `Đã trả bổ sung hồ sơ ${updated.code}.`
            : `Đã từ chối hồ sơ ${updated.code}.`,
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Xử lý hồ sơ thất bại." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Hồ sơ chờ duyệt"
            meta={<span className="tabular-nums">{items.filter((x) => x.status === "pending").length} hồ sơ đang chờ</span>}
            actions={
              <a className="btn" href="#/GvTaskForm">
                Gửi đề xuất mới
              </a>
            }
            tabs={
              <div className="flex flex-wrap items-center gap-3 [box-shadow:inset_0_-1px_0_var(--border)]">
                <div className="tabs flex-1 min-w-0 shadow-none flex-wrap" role="tablist" aria-label="Lọc trạng thái hồ sơ">
                  {TABS.map(([id, label]) => {
                    const count = id === "all" ? items.length : items.filter((a) => a.status === id).length;
                    const on = statusFlt === id;
                    return (
                      <button key={id} type="button" role="tab" aria-selected={on} className={on ? "on" : ""} onClick={() => setStatusFlt(id)}>
                        {label}
                        <span className="tab-count">{count}</span>
                      </button>
                    );
                  })}
                </div>
                <SearchInput value={q} onChange={setQ} placeholder="Tìm mã, nội dung hồ sơ…" label="Tìm hồ sơ" className="mb-1.5 w-full sm:w-64" />
              </div>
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

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_400px] gap-4 items-start">
            <section className="card p-0 overflow-hidden" aria-label="Danh sách hồ sơ">
              {loading ? (
                <div className="p-4"><ListSkeleton rows={4} /></div>
              ) : filtered.length === 0 ? (
                <EmptyState title="Không có hồ sơ nào trong mục này" />
              ) : (
                <ul className="m-0 p-0 list-none divide-y divide-line">
                  {filtered.map((a) => {
                    const [stLbl, stCls] = STATUS_META[a.status] || [a.status, "chip chip-plain"];
                    const on = sel?.id === a.id;
                    return (
                      <li key={a.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(a.id);
                            setNotice(null);
                            setDetailErr("");
                            setNote("");
                          }}
                          aria-pressed={on}
                          className={
                            "w-full text-left px-4 py-3.5 border-0 [font-family:inherit] cursor-pointer flex items-start gap-3 transition-colors " +
                            (on ? "bg-primary-50" : "bg-white hover:bg-hover")
                          }
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-xs text-muted">{a.code}</span>
                              <span className="text-xs font-medium text-primary">{a.kind}</span>
                            </div>
                            <div className="mt-1 text-sm font-semibold text-strong leading-5">{a.title}</div>
                            <div className="mt-1 text-[13px] text-muted">
                              {a.requester_name} · {a.unit_name} · {fmtDate(a.submitted_at)}
                            </div>
                          </div>
                          <span className={stCls + " flex-none"}>{stLbl}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <aside className="card p-5 flex flex-col gap-4 lg:sticky lg:top-4" aria-label="Chi tiết xử lý hồ sơ">
              {!sel ? (
                <EmptyState compact title="Chọn một hồ sơ để xem chi tiết" />
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={sel.id}
                    variants={MOTION_VARIANTS.listItem}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="flex flex-col gap-4"
                  >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-muted">{sel.code} · {sel.kind}</span>
                      <span className={(STATUS_META[sel.status] || ["", "chip chip-plain"])[1]}>
                        {(STATUS_META[sel.status] || [sel.status])[0]}
                      </span>
                    </div>
                    <h2 className="m-0 mt-1.5 text-base font-semibold text-strong leading-6">{sel.title}</h2>
                  </div>

                  <dl className="m-0 grid grid-cols-[110px_minmax(0,1fr)] gap-y-2 gap-x-3 text-sm pt-3 border-t border-line">
                    <dt className="text-muted">Người gửi</dt>
                    <dd className="m-0 font-medium text-strong">{sel.requester_name}</dd>
                    <dt className="text-muted">Đơn vị</dt>
                    <dd className="m-0 text-fg">{sel.unit_name}</dd>
                    <dt className="text-muted">Thời điểm gửi</dt>
                    <dd className="m-0 tabular-nums text-fg">{fmtDate(sel.submitted_at)}</dd>
                    {sel.decided_by ? (
                      <>
                        <dt className="text-muted">Người xử lý</dt>
                        <dd className="m-0 font-medium text-strong">{sel.decided_by}</dd>
                        <dt className="text-muted">Ý kiến</dt>
                        <dd className="m-0 text-fg">{sel.decision_note || "—"}</dd>
                      </>
                    ) : null}
                  </dl>

                  {sel.status === "pending" ? (
                    canApprove ? (
                      <div className="flex flex-col gap-3 pt-3 border-t border-line">
                        <label className="af m-0">
                          <span className="af-label">Ý kiến phê duyệt (bắt buộc khi trả bổ sung / từ chối)</span>
                          <textarea
                            className="input min-h-20 py-2"
                            rows={3}
                            placeholder="Nhập nhận xét hoặc yêu cầu bổ sung…"
                            value={note}
                            onChange={(e) => {
                              setNote(e.target.value);
                              if (detailErr) setDetailErr("");
                            }}
                          />
                        </label>
                        {detailErr ? (
                          <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-xs font-medium text-error">
                            {detailErr}
                          </div>
                        ) : null}
                        <div className="flex flex-wrap gap-2">
                          <button className="btn primary" type="button" disabled={busy} onClick={() => decide("APPROVE")}>
                            Phê duyệt
                          </button>
                          <button className="btn" type="button" disabled={busy} onClick={() => decide("RETURN")}>
                            Trả bổ sung
                          </button>
                          <button className="btn danger-outline" type="button" disabled={busy} onClick={() => decide("REJECT")}>
                            Từ chối
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-lg bg-subtle-bg px-3 py-2 text-xs text-muted border-t border-line">
                        Chỉ Người phê duyệt, Trưởng phòng hoặc Ban Giám đốc mới có quyền duyệt hồ sơ.
                      </div>
                    )
                  ) : null}
                  </motion.div>
                </AnimatePresence>
              )}
            </aside>
          </div>
        </div>
      </main>
    </Shell>
  );
}
