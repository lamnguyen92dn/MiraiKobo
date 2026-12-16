import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, SearchInput, Icon, IC } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

function formatSize(bytes) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function GvDocuments() {
  const [docs, setDocs] = useState([]);
  const [folder, setFolder] = useState("ALL");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const [title, setTitle] = useState("");
  const [docFolder, setDocFolder] = useState("Quy trình & Biểu mẫu");
  const [fileName, setFileName] = useState("");
  const [mimeType, setMimeType] = useState("application/pdf");
  const [contentBase64, setContentBase64] = useState("");
  const [linkedTask, setLinkedTask] = useState("");
  const [linkedProject, setLinkedProject] = useState("");
  const [modalErr, setModalErr] = useState("");

  const load = useCallback(async () => {
    try {
      const list = await api.get("/api/documents");
      setDocs(Array.isArray(list) ? list : []);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải kho tài liệu." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const folders = ["ALL", ...Array.from(new Set(docs.map((d) => d.folder)))];

  const filtered = docs.filter((d) => {
    if (folder !== "ALL" && d.folder !== folder) return false;
    if (!q.trim()) return true;
    const term = q.trim().toLowerCase();
    return `${d.code} ${d.title} ${d.file_name} ${d.unit_name}`.toLowerCase().includes(term);
  });

  function handleFilePick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setModalErr("Kích thước tệp vượt quá giới hạn 10 MB.");
      e.target.value = "";
      return;
    }
    setModalErr("");
    setFileName(file.name);
    if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, ""));
    setMimeType(file.type || "application/octet-stream");
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || "");
      const b64 = res.includes(",") ? res.split(",")[1] : res;
      setContentBase64(b64);
    };
    reader.readAsDataURL(file);
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!title.trim()) {
      setModalErr("Vui lòng nhập tiêu đề tài liệu.");
      return;
    }
    if (!fileName.trim()) {
      setModalErr("Vui lòng chọn tệp hoặc nhập tên tệp.");
      return;
    }
    setBusy(true);
    setModalErr("");
    setNotice(null);
    try {
      const created = await api.post("/api/documents", {
        folder: docFolder.trim() || "Tài liệu chung",
        title: title.trim(),
        file_name: fileName.trim(),
        mime_type: mimeType,
        content_base64: contentBase64 || null,
        linked_task_code: linkedTask.trim() || null,
        linked_project_code: linkedProject.trim() || null,
      });
      setOpen(false);
      setTitle("");
      setFileName("");
      setContentBase64("");
      setLinkedTask("");
      setLinkedProject("");
      await load();
      setNotice({ tone: "ok", text: `Đã lưu tài liệu ${created.code} · "${created.title}".` });
    } catch (err) {
      setModalErr(err?.message || "Lưu tài liệu thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(doc) {
    try {
      await api.del(`/api/documents/${doc.id}`);
      await load();
      setNotice({ tone: "ok", text: `Đã chuyển "${doc.title}" vào Thùng rác.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Xóa tài liệu thất bại." });
    }
  }

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Kho tài liệu đơn vị"
            meta={<span className="tabular-nums">{filtered.length}/{docs.length} tài liệu</span>}
            actions={
              <button className="btn primary" type="button" onClick={() => { setModalErr(""); setOpen(true); }}>
                <Icon d={IC.plus} />
                Tải lên tài liệu
              </button>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-4 items-start">
            <aside className="card p-2 flex flex-col gap-0.5" aria-label="Thư mục tài liệu">
              <div className="px-2.5 py-1.5 text-xs font-semibold text-muted uppercase">Thư mục</div>
              {folders.map((f) => {
                const on = folder === f;
                const count = f === "ALL" ? docs.length : docs.filter((d) => d.folder === f).length;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFolder(f)}
                    className={
                      "flex items-center justify-between gap-2 w-full px-2.5 py-2 rounded-md border-0 text-left text-sm [font-family:inherit] cursor-pointer " +
                      (on ? "bg-primary-50 text-primary font-medium" : "bg-transparent text-fg hover:bg-hover")
                    }
                  >
                    <span className="truncate">{f === "ALL" ? "Tất cả tài liệu" : f}</span>
                    <span className="text-xs text-muted tabular-nums">{count}</span>
                  </button>
                );
              })}
            </aside>

            <section className="card p-0 overflow-hidden" aria-label="Danh sách tài liệu">
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-line">
                <SearchInput value={q} onChange={setQ} placeholder="Tìm theo mã, tên tài liệu, tệp…" label="Tìm tài liệu" className="w-72" />
                <a className="link text-xs" href="#/Trash">Xem Thùng rác</a>
              </div>
              {loading ? (
                <TableSkeleton rows={4} cols={6} />
              ) : filtered.length === 0 ? (
                <EmptyState title="Chưa có tài liệu nào trong thư mục này" />
              ) : (
                <div className="overflow-x-auto">
                  <table className="table w-full min-w-[720px]">
                    <thead>
                      <tr>
                        <th className="w-24">Mã</th>
                        <th>Tên tài liệu</th>
                        <th className="w-36">Liên kết</th>
                        <th className="w-24 text-right">Dung lượng</th>
                        <th className="w-36">Người tải lên</th>
                        <th className="w-40 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((d) => (
                        <tr key={d.id}>
                          <td className="font-mono text-xs text-muted whitespace-nowrap">{d.code}</td>
                          <td>
                            <div className="font-medium text-strong">{d.title}</div>
                            <div className="text-xs font-mono text-muted">{d.file_name} · {d.folder}</div>
                          </td>
                          <td className="text-xs font-mono text-muted">
                            {[d.linked_task_code, d.linked_project_code].filter(Boolean).join(" · ") || "—"}
                          </td>
                          <td className="text-right text-xs tabular-nums text-muted">{formatSize(d.size_bytes)}</td>
                          <td className="text-sm text-muted">{d.uploaded_by}</td>
                          <td className="text-right whitespace-nowrap">
                            <a
                              className="btn ghost sm"
                              href={`/api/documents/${d.id}/download`}
                              download={d.file_name}
                            >
                              Tải xuống
                            </a>
                            <button className="btn ghost sm text-error" type="button" onClick={() => handleDelete(d)}>
                              Xóa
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
        </div>
      </main>

      <Modal open={open} title="Tải lên tài liệu mới" onClose={() => { setOpen(false); setModalErr(""); setTitle(""); setFileName(""); setContentBase64(""); setLinkedTask(""); setLinkedProject(""); }} width={520}>
        <form className="flex flex-col gap-3" onSubmit={handleUpload} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Chọn tệp từ máy (hoặc nhập tên tệp)</span>
            <input className="input py-1.5" type="file" onChange={handleFilePick} />
          </label>
          <label className="af m-0">
            <span className="af-label">Tiêu đề tài liệu</span>
            <input className="input" required placeholder="Ví dụ: Biên bản nghiệm thu đợt 2" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="af m-0">
              <span className="af-label">Tên tệp</span>
              <input className="input font-mono text-xs" required placeholder="bien-ban-nghiem-thu.pdf" value={fileName} onChange={(e) => setFileName(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Thư mục</span>
              <input className="input" required value={docFolder} onChange={(e) => setDocFolder(e.target.value)} />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="af m-0">
              <span className="af-label">Mã công việc liên kết</span>
              <input className="input font-mono text-xs" placeholder="GV-2026-041" value={linkedTask} onChange={(e) => setLinkedTask(e.target.value)} />
            </label>
            <label className="af m-0">
              <span className="af-label">Mã dự án liên kết</span>
              <input className="input font-mono text-xs" placeholder="DA-2026-01" value={linkedProject} onChange={(e) => setLinkedProject(e.target.value)} />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button className="btn" type="button" onClick={() => { setOpen(false); setModalErr(""); setTitle(""); setFileName(""); setContentBase64(""); setLinkedTask(""); setLinkedProject(""); }}>Hủy</button>
            <button className="btn primary" type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu tài liệu"}</button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
}
