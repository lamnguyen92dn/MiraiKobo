import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, SearchInput, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const FIELD_TYPES = [
  ["text", "Văn bản"],
  ["number", "Số"],
  ["date", "Ngày"],
  ["user", "Người dùng"],
  ["single_select", "Chọn một"],
  ["boolean", "Đúng / Sai"],
];

export default function Tables() {
  const auth = useAuth();
  const [datasets, setDatasets] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [activeDataset, setActiveDataset] = useState(null);
  const [rows, setRows] = useState([]);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "kanban"
  const [sortBy, setSortBy] = useState({ key: "", dir: "asc" });
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  const [newTableOpen, setNewTableOpen] = useState(false);
  const [tblName, setTblName] = useState("");
  const [tblCode, setTblCode] = useState("");
  const [tblFields, setTblFields] = useState("ma:Mã:text, tieu_de:Tiêu đề:text, trang_thai:Trạng thái:single_select");

  const [rowModal, setRowModal] = useState(null);
  const [fieldModalOpen, setFieldModalOpen] = useState(false);
  const [newFieldKey, setNewFieldKey] = useState("");
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldType, setNewFieldType] = useState("text");
  const [saving, setSaving] = useState(false);
  const [modalErr, setModalErr] = useState("");
  const [confirmDelTable, setConfirmDelTable] = useState(false);

  const isAdmin = (auth?.user?.roles || []).includes("admin");

  const loadDatasets = useCallback(async (pickId) => {
    const list = await api.get("/api/tables");
    const arr = Array.isArray(list) ? list : [];
    setDatasets(arr);
    const target = pickId || (arr[0]?.id || "");
    setSelectedId((prev) => pickId || (prev && arr.some((d) => d.id === prev) ? prev : target));
    return pickId || target;
  }, []);

  const loadTableDetail = useCallback(async (id) => {
    if (!id) {
      setActiveDataset(null);
      setRows([]);
      return;
    }
    const res = await api.get(`/api/tables/${id}`);
    setActiveDataset(res.dataset);
    setRows(res.rows || []);
  }, []);

  useEffect(() => {
    let mounted = true;
    loadDatasets()
      .then((id) => (mounted ? loadTableDetail(id) : null))
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [loadDatasets, loadTableDetail]);

  async function selectDataset(id) {
    setSelectedId(id);
    setSortBy({ key: "", dir: "asc" });
    setConfirmDelTable(false);
    setNotice(null);
    await loadTableDetail(id).catch(() => {});
  }

  async function handleCreateTable(e) {
    e.preventDefault();
    if (!tblName.trim()) {
      setModalErr("Vui lòng nhập tên bảng.");
      return;
    }
    const code =
      tblCode.trim() ||
      tblName
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");
    if (!/^[a-z][a-z0-9_]{0,47}$/i.test(code)) {
      setModalErr("Tên hoặc mã bảng cần bắt đầu bằng chữ cái (ví dụ: ke_hoach_cong_tac).");
      return;
    }
    const fields = tblFields
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [key, label, field_type] = part.split(":").map((s) => (s || "").trim());
        return {
          key: key || "",
          label: label || key || "Cột",
          field_type: field_type || "text",
          required: false,
          read_only: false,
        };
      });
    if (fields.length === 0) {
      setModalErr("Cần khai báo ít nhất 1 cột cho bảng.");
      return;
    }
    const seenKeys = new Set();
    for (const f of fields) {
      if (!/^[a-z][a-z0-9_]{0,47}$/i.test(f.key)) {
        setModalErr(`Mã cột "${f.key || "(trống)"}" không hợp lệ (phải bắt đầu bằng chữ cái a-z, chỉ gồm a-z, 0-9 và _).`);
        return;
      }
      if (seenKeys.has(f.key.toLowerCase())) {
        setModalErr(`Mã cột "${f.key}" bị trùng lặp.`);
        return;
      }
      seenKeys.add(f.key.toLowerCase());
    }
    setSaving(true);
    setModalErr("");
    try {
      const created = await api.post("/api/tables", {
        code,
        name: tblName.trim(),
        kind: "internal",
        fields,
      });
      setNewTableOpen(false);
      setTblName("");
      setTblCode("");
      await loadDatasets(created.id);
      await loadTableDetail(created.id);
      setNotice({ tone: "ok", text: `Đã tạo bảng SQL "${created.name}" (kobo_data.t_${created.code}).` });
    } catch (err) {
      setModalErr(err?.message || "Không thể tạo bảng.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteTable(ds) {
    if (!confirmDelTable) {
      setConfirmDelTable(true);
      return;
    }
    try {
      await api.del(`/api/tables/${ds.id}`);
      setConfirmDelTable(false);
      const next = await loadDatasets("");
      await loadTableDetail(next);
      setNotice({ tone: "ok", text: `Đã xóa bảng "${ds.name}".` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể xóa bảng." });
    }
  }

  function openCreateRow(prefill = {}) {
    if (!activeDataset) return;
    const init = {};
    for (const f of activeDataset.fields || []) {
      init[f.key] = prefill[f.key] ?? "";
    }
    setRowModal({ mode: "create", data: init });
  }

  function openEditRow(row) {
    if (!activeDataset) return;
    const init = {};
    for (const f of activeDataset.fields || []) {
      init[f.key] = row.data?.[f.key] ?? "";
    }
    setRowModal({ mode: "edit", rowId: row.id, data: init });
  }

  async function handleSaveRow(e) {
    e.preventDefault();
    if (!activeDataset || !rowModal) return;
    setSaving(true);
    try {
      if (rowModal.mode === "create") {
        await api.post(`/api/tables/${activeDataset.id}/rows`, { data: rowModal.data });
        setNotice({ tone: "ok", text: "Đã thêm dòng mới vào bảng." });
      } else {
        await api.patch(`/api/tables/${activeDataset.id}/rows/${rowModal.rowId}`, { data: rowModal.data });
        setNotice({ tone: "ok", text: "Đã cập nhật dòng dữ liệu." });
      }
      setRowModal(null);
      await loadTableDetail(activeDataset.id);
      await loadDatasets(activeDataset.id);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Lưu dòng thất bại." });
    } finally {
      setSaving(false);
    }
  }

  async function handleAddField(e) {
    e.preventDefault();
    if (!activeDataset) return;
    if (!newFieldLabel.trim()) {
      setModalErr("Vui lòng nhập tên hiển thị của cột.");
      return;
    }
    const key =
      newFieldKey.trim() ||
      newFieldLabel
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");
    if (!/^[a-z][a-z0-9_]{0,47}$/i.test(key)) {
      setModalErr("Mã cột SQL phải bắt đầu bằng chữ cái không dấu, chỉ gồm a-z, 0-9 và _.");
      return;
    }
    setSaving(true);
    setModalErr("");
    setNotice(null);
    try {
      await api.post(`/api/tables/${activeDataset.id}/fields`, {
        key,
        label: newFieldLabel.trim(),
        field_type: newFieldType,
        required: false,
        read_only: false,
      });
      setFieldModalOpen(false);
      setNewFieldKey("");
      setNewFieldLabel("");
      setNewFieldType("text");
      await loadTableDetail(activeDataset.id);
      setNotice({ tone: "ok", text: `Đã thêm cột "${newFieldLabel.trim()}" (${key}) vào schema PostgreSQL.` });
    } catch (err) {
      setModalErr(err?.message || "Không thể thêm cột.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteField(key) {
    if (!activeDataset) return;
    try {
      await api.del(`/api/tables/${activeDataset.id}/fields/${key}`);
      await loadTableDetail(activeDataset.id);
      setNotice({ tone: "ok", text: `Đã xóa cột "${key}".` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể xóa cột." });
    }
  }

  async function handleDeleteRow(rowId) {
    if (!activeDataset) return;
    try {
      await api.del(`/api/tables/${activeDataset.id}/rows/${rowId}`);
      await loadTableDetail(activeDataset.id);
      await loadDatasets(activeDataset.id);
      setNotice({ tone: "ok", text: "Đã xóa dòng dữ liệu." });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể xóa dòng." });
    }
  }

  async function moveKanbanCard(row, groupKey, nextVal) {
    if (!activeDataset) return;
    try {
      const nextData = { ...(row.data || {}), [groupKey]: nextVal };
      await api.patch(`/api/tables/${activeDataset.id}/rows/${row.id}`, { data: nextData });
      await loadTableDetail(activeDataset.id);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể chuyển thẻ Kanban." });
    }
  }

  const fields = activeDataset?.fields || [];
  const filteredRows = rows
    .filter((r) => {
      if (!q.trim()) return true;
      return JSON.stringify(r.data || {}).toLowerCase().includes(q.trim().toLowerCase());
    })
    .sort((a, b) => {
      if (!sortBy.key) return 0;
      const av = String(a.data?.[sortBy.key] ?? "");
      const bv = String(b.data?.[sortBy.key] ?? "");
      return sortBy.dir === "asc" ? av.localeCompare(bv, "vi") : bv.localeCompare(av, "vi");
    });

  // Determine Kanban grouping field (prefer status/select column; avoid raw timestamps/IDs)
  const kanbanField =
    fields.find((f) => f.field_type === "single_select" || /trang_thai|status|muc_do/i.test(f.key)) ||
    fields.find((f) => !/^(id|created_at|updated_at)$/i.test(f.key)) ||
    fields[0] ||
    null;
  const kanbanLanes = kanbanField
    ? Array.from(
        new Set([
          ...filteredRows.map((r) => String(r.data?.[kanbanField.key] || "Chưa phân loại")),
          "Mới tạo",
          "Đang xử lý",
          "Hoàn thành",
        ]),
      ).slice(0, 6)
    : [];

  function toggleSort(key) {
    setSortBy((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Bảng dữ liệu"
            meta={<span>{datasets.length} bảng đang quản lý</span>}
            actions={
              <>
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    setModalErr("");
                    setNewTableOpen(true);
                  }}
                >
                  <Icon d={IC.plus} />
                  Tạo bảng mới
                </button>
                {activeDataset ? (
                  <>
                    <button
                      className="btn"
                      type="button"
                      onClick={() => {
                        setModalErr("");
                        setFieldModalOpen(true);
                      }}
                    >
                      <Icon d={IC.plus} />
                      Thêm cột
                    </button>
                    <button className="btn primary" type="button" onClick={() => openCreateRow()}>
                      <Icon d={IC.plus} />
                      Thêm dòng
                    </button>
                  </>
                ) : null}
              </>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-4 items-start">
            <aside className="card p-2 flex flex-col gap-0.5 max-h-[300px] lg:max-h-[72vh] overflow-y-auto" aria-label="Danh sách bảng dữ liệu">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <h2 className="m-0 text-sm font-semibold text-strong">Bộ dữ liệu</h2>
                <span className="text-xs text-muted tabular-nums">{datasets.length}</span>
              </div>
              {datasets.map((ds) => {
                const on = ds.id === selectedId;
                return (
                  <button
                    key={ds.id}
                    type="button"
                    onClick={() => selectDataset(ds.id)}
                    aria-current={on ? "true" : undefined}
                    className={
                      "flex items-center justify-between gap-2 w-full px-2.5 py-2 rounded-md border-0 text-left [font-family:inherit] cursor-pointer " +
                      (on ? "bg-primary-50 text-primary font-medium" : "bg-transparent text-fg hover:bg-hover")
                    }
                  >
                    <span className="min-w-0">
                      <span className="block text-sm truncate">{ds.name}</span>
                      <span className="block text-xs text-muted font-mono truncate">{ds.code}</span>
                    </span>
                    <span className="text-xs text-muted tabular-nums flex-none">{ds.row_count}</span>
                  </button>
                );
              })}
            </aside>

            <section className="card p-0 overflow-hidden" aria-label="Dữ liệu bảng">
              {loading ? (
                <TableSkeleton rows={5} cols={5} />
              ) : !activeDataset ? (
                <EmptyState title="Chưa có bảng dữ liệu nào" />
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-line">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="m-0 text-base font-semibold text-strong">{activeDataset.name}</h2>
                        <span className="chip chip-plain font-mono">{activeDataset.code}</span>
                        <span className={activeDataset.kind === "internal" ? "chip chip-info" : "chip chip-ok"}>
                          {activeDataset.kind === "internal" ? "Bảng nội bộ" : "Đồng bộ ngoài"}
                        </span>
                      </div>
                      <span className="text-[13px] text-muted tabular-nums">
                        {filteredRows.length} dòng · {fields.length} cột
                      </span>
                    </div>
                    <div className="ml-auto flex flex-wrap items-center gap-2">
                      <div className="segmented" role="radiogroup" aria-label="Kiểu xem bảng">
                        <button type="button" role="radio" aria-checked={viewMode === "grid"} className={viewMode === "grid" ? "on" : ""} onClick={() => setViewMode("grid")}>
                          Lưới
                        </button>
                        <button type="button" role="radio" aria-checked={viewMode === "kanban"} className={viewMode === "kanban" ? "on" : ""} onClick={() => setViewMode("kanban")}>
                          Kanban
                        </button>
                      </div>
                      <SearchInput value={q} onChange={setQ} placeholder="Lọc dòng…" label="Lọc dòng trong bảng" className="w-48" />
                      {isAdmin ? (
                        confirmDelTable ? (
                          <span className="inline-flex items-center gap-1">
                            <button className="btn sm danger" type="button" onClick={() => handleDeleteTable(activeDataset)}>
                              Xác nhận xóa
                            </button>
                            <button className="btn sm" type="button" onClick={() => setConfirmDelTable(false)}>
                              Hủy
                            </button>
                          </span>
                        ) : (
                          <button className="btn ghost sm text-error" type="button" onClick={() => handleDeleteTable(activeDataset)}>
                            Xóa bảng
                          </button>
                        )
                      ) : null}
                    </div>
                  </div>

                  {viewMode === "kanban" && kanbanField ? (
                    <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-3 bg-hover/40">
                      {kanbanLanes.map((lane) => {
                        const laneRows = filteredRows.filter(
                          (r) => String(r.data?.[kanbanField.key] || "Chưa phân loại") === lane,
                        );
                        return (
                          <div key={lane} className="rounded-lg border border-line bg-white p-3 flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-strong">{lane}</span>
                              <span className="chip chip-plain text-[11px] tabular-nums">{laneRows.length}</span>
                            </div>
                            {laneRows.map((row) => (
                              <div key={row.id} className="rounded-md border border-line p-2.5 text-sm bg-hover/30 flex flex-col gap-1.5">
                                <div className="font-medium text-strong truncate">
                                  {String(row.data?.[fields[1]?.key || fields[0]?.key] ?? row.id)}
                                </div>
                                <div className="text-xs text-muted font-mono truncate">
                                  {String(row.data?.[fields[0]?.key] ?? "")}
                                </div>
                                <div className="flex items-center justify-between gap-1 pt-1">
                                  <select
                                    className="input h-7 text-[11px] flex-1 min-w-0 max-w-full"
                                    value={lane}
                                    onChange={(e) => moveKanbanCard(row, kanbanField.key, e.target.value)}
                                    aria-label="Chuyển cột Kanban"
                                  >
                                    {kanbanLanes.map((opt) => (
                                      <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                  </select>
                                  <button className="btn ghost sm" type="button" onClick={() => openEditRow(row)}>Sửa</button>
                                </div>
                              </div>
                            ))}
                            <button
                              className="btn ghost sm w-full mt-auto"
                              type="button"
                              onClick={() => openCreateRow({ [kanbanField.key]: lane })}
                            >
                              + Thêm thẻ
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="table w-full">
                        <thead>
                          <tr>
                            {fields.map((f) => (
                              <th key={f.key}>
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => toggleSort(f.key)}
                                    className="border-0 bg-transparent p-0 font-inherit text-inherit cursor-pointer hover:text-primary"
                                  >
                                    {f.label}
                                    {sortBy.key === f.key ? (sortBy.dir === "asc" ? " ↑" : " ↓") : ""}
                                  </button>
                                  {isAdmin && fields.length > 1 ? (
                                    <button
                                      type="button"
                                      title={`Xóa cột ${f.label}`}
                                      aria-label={`Xóa cột ${f.label}`}
                                      onClick={() => handleDeleteField(f.key)}
                                      className="border-0 bg-transparent px-1 text-xs text-muted hover:text-error cursor-pointer"
                                    >
                                      ×
                                    </button>
                                  ) : null}
                                </div>
                              </th>
                            ))}
                            <th className="w-32 text-right">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredRows.length === 0 ? (
                            <tr>
                              <td colSpan={fields.length + 1} className="p-0">
                                <EmptyState
                                  compact
                                  title={q.trim() ? "Không có dòng khớp bộ lọc" : "Chưa có dòng dữ liệu"}
                                  action={
                                    !q.trim() ? (
                                      <button className="btn primary sm" type="button" onClick={() => openCreateRow()}>
                                        <Icon d={IC.plus} />
                                        Thêm dòng đầu tiên
                                      </button>
                                    ) : null
                                  }
                                />
                              </td>
                            </tr>
                          ) : (
                            filteredRows.map((row) => (
                              <tr key={row.id}>
                                {fields.map((f) => {
                                  const val = row.data?.[f.key];
                                  const text =
                                    typeof val === "boolean"
                                      ? val
                                        ? "Có"
                                        : "Không"
                                      : typeof val === "object" && val !== null
                                      ? JSON.stringify(val)
                                      : String(val ?? "—");
                                  return (
                                    <td key={f.key} className={f.key === "ma" || f.key === "ma_phieu" ? "font-mono text-xs text-muted" : ""}>
                                      {text}
                                    </td>
                                  );
                                })}
                                <td className="text-right whitespace-nowrap">
                                  <button className="btn ghost sm" type="button" onClick={() => openEditRow(row)}>Sửa</button>
                                  <button className="btn ghost sm text-error" type="button" onClick={() => handleDeleteRow(row.id)}>Xóa</button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        </div>
      </main>

      <Modal open={newTableOpen} title="Tạo bảng dữ liệu nội bộ" onClose={() => { setNewTableOpen(false); setModalErr(""); }} width={520}>
        <form className="flex flex-col gap-3" onSubmit={handleCreateTable} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Tên bảng</span>
            <input className="input" required placeholder="Ví dụ: Kế hoạch công tác" value={tblName} onChange={(e) => setTblName(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Mã bảng (tùy chọn)</span>
            <input className="input font-mono" placeholder="ke_hoach_cong_tac" value={tblCode} onChange={(e) => setTblCode(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Danh sách cột (mã:nhãn:kiểu, cách nhau bằng dấu phẩy)</span>
            <input className="input font-mono text-xs" value={tblFields} onChange={(e) => setTblFields(e.target.value)} />
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              className="btn"
              type="button"
              onClick={() => {
                setNewTableOpen(false);
                setModalErr("");
                setTblName("");
                setTblCode("");
              }}
            >
              Hủy
            </button>
            <button className="btn primary" type="submit" disabled={saving}>{saving ? "Đang tạo…" : "Tạo bảng"}</button>
          </div>
        </form>
      </Modal>

      <Modal open={fieldModalOpen} title={`Thêm cột · ${activeDataset?.name || ""}`} onClose={() => { setFieldModalOpen(false); setModalErr(""); }} width={480}>
        <form className="flex flex-col gap-3" onSubmit={handleAddField} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Tên hiển thị</span>
            <input className="input" required placeholder="Ví dụ: Ghi chú nghiệm thu" value={newFieldLabel} onChange={(e) => setNewFieldLabel(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Mã cột SQL (tùy chọn)</span>
            <input className="input font-mono" placeholder="ghi_chu_nghiem_thu" value={newFieldKey} onChange={(e) => setNewFieldKey(e.target.value)} />
          </label>
          <label className="af m-0">
            <span className="af-label">Kiểu dữ liệu</span>
            <select className="input" value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}>
              {FIELD_TYPES.map(([val, lbl]) => (
                <option key={val} value={val}>{lbl}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              className="btn"
              type="button"
              onClick={() => {
                setFieldModalOpen(false);
                setModalErr("");
                setNewFieldKey("");
                setNewFieldLabel("");
              }}
            >
              Hủy
            </button>
            <button className="btn primary" type="submit" disabled={saving}>{saving ? "Đang thêm…" : "Thêm cột"}</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(rowModal)}
        title={rowModal?.mode === "edit" ? "Sửa dòng dữ liệu" : `Thêm dòng · ${activeDataset?.name || ""}`}
        onClose={() => setRowModal(null)}
        width={520}
      >
        {rowModal ? (
          <form className="flex flex-col gap-3" onSubmit={handleSaveRow}>
            {fields.map((f) => (
              <label key={f.key} className="af m-0">
                <span className="af-label">{f.label}</span>
                {f.field_type === "boolean" ? (
                  <select
                    className="input"
                    value={String(rowModal.data[f.key] ?? "false")}
                    onChange={(e) =>
                      setRowModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, [f.key]: e.target.value === "true" },
                      }))
                    }
                  >
                    <option value="false">Sai (Không)</option>
                    <option value="true">Đúng (Có)</option>
                  </select>
                ) : (
                  <input
                    className="input"
                    type={f.field_type === "date" ? "date" : f.field_type === "number" ? "number" : "text"}
                    value={rowModal.data[f.key] ?? ""}
                    onChange={(e) =>
                      setRowModal((prev) => ({
                        ...prev,
                        data: { ...prev.data, [f.key]: e.target.value },
                      }))
                    }
                  />
                )}
              </label>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <button className="btn" type="button" onClick={() => setRowModal(null)}>Hủy</button>
              <button className="btn primary" type="submit" disabled={saving}>{saving ? "Đang lưu…" : "Lưu dữ liệu"}</button>
            </div>
          </form>
        ) : null}
      </Modal>
    </Shell>
  );
}
