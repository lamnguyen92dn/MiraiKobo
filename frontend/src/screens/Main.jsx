import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, Icon, IC } from "../shared/ui.jsx";
import { ListSkeleton, MotionBanner } from "../shared/motion.jsx";

const KINDS = [
  ["postgresql", "PostgreSQL"],
  ["rest", "REST API (JSON)"],
  ["mysql", "MySQL"],
];

const MODES = [
  ["sync", "Đồng bộ định kỳ 15 phút"],
  ["direct", "Đọc trực tiếp (Live)"],
];

export default function Main() {
  const auth = useAuth();
  const [conns, setConns] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [testingId, setTestingId] = useState("");
  const [discovering, setDiscovering] = useState(false);
  const [discoveredTables, setDiscoveredTables] = useState([]);
  const [syncingTable, setSyncingTable] = useState("");
  const [runs, setRuns] = useState([]);
  const [notice, setNotice] = useState(null);

  const [name, setName] = useState("");
  const [kind, setKind] = useState("postgresql");
  const [hostCode, setHostCode] = useState("");
  const [endpoint, setEndpoint] = useState("");
  const [syncMode, setSyncMode] = useState("sync");
  const [modalErr, setModalErr] = useState("");
  const [confirmDelId, setConfirmDelId] = useState("");

  const isAdmin = (auth?.user?.roles || []).includes("admin");

  const loadRuns = useCallback(async (connId) => {
    if (!connId) {
      setRuns([]);
      return;
    }
    const list = await api.get(`/api/data-sources/${connId}/runs`).catch(() => []);
    setRuns(Array.isArray(list) ? list : []);
  }, []);

  const load = useCallback(async (pickId) => {
    try {
      const list = await api.get("/api/data-sources");
      const arr = Array.isArray(list) ? list : [];
      setConns(arr);
      const nextId = pickId || (arr[0]?.id || "");
      setSelectedId((prev) => pickId || (prev && arr.some((c) => c.id === prev) ? prev : nextId));
      return pickId || nextId;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().then((id) => loadRuns(id));
  }, [load, loadRuns]);

  const sel = conns.find((c) => c.id === selectedId) || conns[0] || null;

  function handleSelect(id) {
    setSelectedId(id);
    setDiscoveredTables([]);
    setConfirmDelId("");
    setNotice(null);
    loadRuns(id);
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) {
      setModalErr("Vui lòng nhập tên nguồn dữ liệu.");
      return;
    }
    if (!/^[a-zA-Z0-9._-]{2,40}$/.test(hostCode.trim())) {
      setModalErr("Mã kết nối chỉ gồm chữ không dấu, số và . _ - (2–40 ký tự).");
      return;
    }
    const ep = endpoint.trim();
    if (!ep) {
      setModalErr("Vui lòng nhập chuỗi kết nối hoặc URL.");
      return;
    }
    if (kind === "rest" && !/^https?:\/\/.+/i.test(ep)) {
      setModalErr("URL nguồn REST phải bắt đầu bằng http:// hoặc https://");
      return;
    }
    if (kind === "postgresql" && !/^postgres(ql)?:\/\/[^/\s]+\/[^/\s]+/i.test(ep)) {
      setModalErr("Chuỗi kết nối PostgreSQL cần dạng postgresql://user:pass@host:5432/dbname");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      const created = await api.post("/api/data-sources", {
        name: name.trim(),
        kind,
        host_code: hostCode.trim().toUpperCase(),
        endpoint: ep,
        sync_mode: syncMode,
      });
      setOpen(false);
      setName("");
      setHostCode("");
      setEndpoint("");
      await load(created.id);
      await loadRuns(created.id);
      setNotice({ tone: "ok", text: `Đã khai báo nguồn dữ liệu "${created.name}".` });
    } catch (err) {
      setModalErr(err?.message || "Không thể tạo nguồn dữ liệu.");
    } finally {
      setBusy(false);
    }
  }

  async function handleTest(conn) {
    setTestingId(conn.id);
    setNotice(null);
    try {
      const res = await api.post("/api/data-sources/test", {
        endpoint: conn.endpoint,
        kind: conn.kind,
      });
      const ok = Boolean(res.ok ?? res.reachable);
      setNotice({
        tone: ok ? "ok" : "err",
        text: `${conn.name}: ${res.message}`,
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Kiểm tra kết nối thất bại." });
    } finally {
      setTestingId("");
    }
  }

  async function handleDiscover(conn) {
    setDiscovering(true);
    setNotice(null);
    try {
      const res = await api.post(`/api/data-sources/${conn.id}/discover`, {});
      const tables = Array.isArray(res?.tables) ? res.tables : [];
      setDiscoveredTables(tables);
      setNotice({
        tone: "ok",
        text: `Đã đọc cấu trúc thật từ "${conn.name}": tìm thấy ${tables.length} bảng/tập dữ liệu có thể đồng bộ.`,
      });
    } catch (err) {
      setDiscoveredTables([]);
      setNotice({ tone: "err", text: err?.message || "Không đọc được cấu trúc nguồn." });
    } finally {
      setDiscovering(false);
    }
  }

  async function handleSyncTable(conn, tableName) {
    setSyncingTable(tableName);
    setNotice(null);
    try {
      const res = await api.post(`/api/data-sources/${conn.id}/sync`, {
        source_table: tableName,
      });
      await load(conn.id);
      await loadRuns(conn.id);
      setNotice({
        tone: "ok",
        text: `Đã đồng bộ thật ${res.rows_synced} dòng từ "${tableName}" sang bảng "${res.dataset?.name}".`,
        href: "#/Tables",
      });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Đồng bộ dữ liệu thất bại." });
    } finally {
      setSyncingTable("");
    }
  }

  async function handleDelete(conn) {
    if (confirmDelId !== conn.id) {
      setConfirmDelId(conn.id);
      return;
    }
    try {
      await api.del(`/api/data-sources/${conn.id}`);
      setConfirmDelId("");
      const next = await load("");
      await loadRuns(next);
      setDiscoveredTables([]);
      setNotice({ tone: "ok", text: `Đã gỡ nguồn dữ liệu "${conn.name}".` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể gỡ nguồn dữ liệu." });
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Nguồn dữ liệu"
            meta={<span className="tabular-nums">{conns.length} kết nối chỉ đọc</span>}
            actions={
              <>
                <a className="btn" href="#/Tables">Bảng dữ liệu</a>
                {isAdmin ? (
                  <button
                    className="btn primary"
                    type="button"
                    onClick={() => {
                      setModalErr("");
                      setOpen(true);
                    }}
                  >
                    <Icon d={IC.plus} />
                    Thêm kết nối
                  </button>
                ) : null}
              </>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            <span className="flex flex-wrap items-center gap-3">
              <span>{notice?.text}</span>
              {notice?.href ? (
                <a className="btn sm primary" href={notice.href}>Mở trong Bảng dữ liệu</a>
              ) : null}
            </span>
          </MotionBanner>

          <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-4 items-start">
            <aside className="card p-2 flex flex-col gap-0.5" aria-label="Danh sách nguồn kết nối">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <h2 className="m-0 text-sm font-semibold text-strong">Kết nối đã khai báo</h2>
                <span className="text-xs text-muted tabular-nums">{conns.length}</span>
              </div>
              {conns.map((c) => {
                const on = sel?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelect(c.id)}
                    aria-current={on ? "true" : undefined}
                    className={
                      "flex flex-col gap-0.5 w-full px-2.5 py-2 rounded-md border-0 text-left [font-family:inherit] cursor-pointer " +
                      (on ? "bg-primary-50 text-primary" : "bg-transparent text-fg hover:bg-hover")
                    }
                  >
                    <span className="text-sm font-medium truncate">{c.name}</span>
                    <span className="text-xs text-muted font-mono truncate">
                      {c.host_code} · {c.kind}
                    </span>
                  </button>
                );
              })}
            </aside>

            <section className="flex flex-col gap-4" aria-label="Chi tiết nguồn dữ liệu">
              <div className="card p-0 overflow-hidden">
                {loading ? (
                  <div className="p-5"><ListSkeleton rows={4} /></div>
                ) : !sel ? (
                  <EmptyState title="Chưa có nguồn dữ liệu nào" />
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3 px-5 py-4 border-b border-line">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="m-0 text-base font-semibold text-strong">{sel.name}</h2>
                          <span className={sel.status === "error" ? "chip chip-err" : "chip chip-ok"}>
                            {sel.status === "error" ? "Lỗi kết nối" : "Sẵn sàng"}
                          </span>
                        </div>
                        <div className="mt-1 text-[13px] text-muted font-mono break-all">
                          {sel.endpoint.replace(/:[^:@/]+@/, ":***@")}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          className="btn sm"
                          type="button"
                          disabled={!isAdmin || testingId === sel.id}
                          onClick={() => handleTest(sel)}
                        >
                          {testingId === sel.id ? "Đang kiểm tra…" : "Kiểm tra kết nối"}
                        </button>
                        <button
                          className="btn sm primary"
                          type="button"
                          disabled={!isAdmin || discovering}
                          onClick={() => handleDiscover(sel)}
                        >
                          {discovering ? "Đang đọc schema…" : "Duyệt bảng & Đồng bộ"}
                        </button>
                        {isAdmin ? (
                          confirmDelId === sel.id ? (
                            <span className="inline-flex items-center gap-1">
                              <button className="btn sm danger" type="button" onClick={() => handleDelete(sel)}>
                                Xác nhận gỡ
                              </button>
                              <button className="btn sm" type="button" onClick={() => setConfirmDelId("")}>
                                Hủy
                              </button>
                            </span>
                          ) : (
                            <button className="btn sm danger-outline" type="button" onClick={() => handleDelete(sel)}>
                              Gỡ
                            </button>
                          )
                        ) : null}
                      </div>
                    </div>

                    <div className="p-5">
                      <dl className="m-0 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                        <div>
                          <dt className="text-xs text-muted">Mã nguồn</dt>
                          <dd className="m-0 mt-0.5 font-mono font-medium text-strong">{sel.host_code}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Loại nguồn</dt>
                          <dd className="m-0 mt-0.5 font-medium text-strong uppercase">{sel.kind}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Chế độ</dt>
                          <dd className="m-0 mt-0.5 text-fg">
                            {sel.sync_mode === "direct" ? "Đọc trực tiếp" : "Đồng bộ định kỳ"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">Bảng đã đồng bộ</dt>
                          <dd className="m-0 mt-0.5 font-semibold text-primary tabular-nums">{sel.tables_synced} bảng</dd>
                        </div>
                      </dl>
                    </div>
                  </>
                )}
              </div>

              {/* Discovered live tables ready to sync */}
              {sel && discoveredTables.length > 0 ? (
                <div className="card p-0 overflow-hidden" aria-label="Bảng phát hiện từ nguồn">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-line bg-hover">
                    <h3 className="m-0 text-sm font-semibold text-strong">
                      Cấu trúc phát hiện từ nguồn ({discoveredTables.length})
                    </h3>
                    <span className="text-xs text-muted">Chọn bảng để kéo dữ liệu thật về MiraiKobo</span>
                  </div>
                  <div className="overflow-x-auto max-h-[340px]">
                    <table className="table w-full">
                      <thead>
                        <tr>
                          <th>Bảng / Tập dữ liệu nguồn</th>
                          <th>Cột phát hiện</th>
                          <th className="w-36 text-right">Đồng bộ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {discoveredTables.map((t) => (
                          <tr key={`${t.schema}.${t.name}`}>
                            <td>
                              <div className="font-mono text-sm font-medium text-strong">{t.name}</div>
                              <div className="text-xs text-muted">{t.schema}</div>
                            </td>
                            <td className="text-xs font-mono text-muted">
                              {(t.columns || []).slice(0, 6).map((c) => c.name).join(", ")}
                              {(t.columns || []).length > 6 ? ` (+${t.columns.length - 6})` : ""}
                            </td>
                            <td className="text-right">
                              <button
                                className="btn sm primary"
                                type="button"
                                disabled={syncingTable === t.name}
                                onClick={() => handleSyncTable(sel, t.name)}
                              >
                                {syncingTable === t.name ? "Đang kéo…" : "Đồng bộ ngay"}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {/* Real Sync Run History */}
              {sel ? (
                <div className="card p-0 overflow-hidden" aria-label="Lịch sử đồng bộ nguồn">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-line">
                    <h3 className="m-0 text-sm font-semibold text-strong">Lịch sử đồng bộ thực tế</h3>
                    <span className="text-xs text-muted tabular-nums">{runs.length} lượt</span>
                  </div>
                  {runs.length === 0 ? (
                    <div className="p-4 text-sm text-muted">Chưa có lượt đồng bộ nào. Bấm "Duyệt bảng & Đồng bộ" để kéo dữ liệu thật.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="table w-full">
                        <thead>
                          <tr>
                            <th>Bảng nguồn</th>
                            <th>Kết quả</th>
                            <th className="w-24 text-right">Số dòng</th>
                            <th className="w-36">Người chạy</th>
                          </tr>
                        </thead>
                        <tbody>
                          {runs.map((r) => (
                            <tr key={r.id}>
                              <td className="font-mono text-xs text-strong">{r.source_table}</td>
                              <td className="text-sm text-fg">
                                <span className={r.status === "ok" ? "chip chip-ok mr-2" : "chip chip-err mr-2"}>
                                  {r.status}
                                </span>
                                {r.message}
                              </td>
                              <td className="text-right tabular-nums font-medium">{r.rows_synced}</td>
                              <td className="text-xs text-muted">{r.ran_by}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : null}
            </section>
          </div>
        </div>
      </main>

      <Modal
        open={open}
        title="Thêm nguồn dữ liệu chỉ đọc"
        onClose={() => {
          setOpen(false);
          setModalErr("");
          setName("");
          setHostCode("");
          setEndpoint("");
        }}
        width={520}
      >
        <form className="flex flex-col gap-3" onSubmit={handleCreate} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Tên nguồn dữ liệu</span>
            <input className="input" required placeholder="Ví dụ: CSDL Khách hàng PostgreSQL" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="af m-0">
              <span className="af-label">Loại kết nối</span>
              <select className="input" value={kind} onChange={(e) => setKind(e.target.value)}>
                {KINDS.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </label>
            <label className="af m-0">
              <span className="af-label">Mã kết nối</span>
              <input className="input font-mono" required placeholder="CRM_PG_RO" value={hostCode} onChange={(e) => setHostCode(e.target.value)} />
            </label>
          </div>
          <label className="af m-0">
            <span className="af-label">Chuỗi kết nối / URL (chỉ đọc)</span>
            <input
              className="input font-mono text-xs"
              required
              placeholder={kind === "rest" ? "http://127.0.0.1:8000/api/registries" : "postgresql://user:pass@host:5432/dbname"}
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
            />
          </label>
          <label className="af m-0">
            <span className="af-label">Chế độ đọc</span>
            <select className="input" value={syncMode} onChange={(e) => setSyncMode(e.target.value)}>
              {MODES.map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              className="btn"
              type="button"
              onClick={() => {
                setOpen(false);
                setModalErr("");
                setName("");
                setHostCode("");
                setEndpoint("");
              }}
            >
              Hủy
            </button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu kết nối"}</button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
}
