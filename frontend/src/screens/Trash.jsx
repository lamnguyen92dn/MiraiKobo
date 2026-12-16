import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState, SearchInput } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const ENTITY_LABEL = {
  task: "Công việc",
  document: "Tài liệu",
  dataset_row: "Dòng dữ liệu",
};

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

export default function Trash() {
  const [items, setItems] = useState([]);
  const [typeFlt, setTypeFlt] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    try {
      const list = await api.get("/api/trash");
      setItems(Array.isArray(list) ? list : []);
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải danh sách thùng rác." });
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

  async function handleRestore(item) {
    setBusyId(item.id);
    setNotice(null);
    try {
      await api.post(`/api/trash/${item.id}/restore`, {});
      await load();
      setNotice({ tone: "ok", text: `Đã khôi phục "${item.title}" về trạng thái hoạt động.` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Khôi phục thất bại." });
    } finally {
      setBusyId("");
    }
  }

  const visible = items.filter((it) => {
    if (typeFlt !== "all" && it.resource_type !== typeFlt) return false;
    if (q.trim() && !`${it.title} ${it.deleted_by}`.toLowerCase().includes(q.trim().toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Thùng rác & Khôi phục"
            meta={<span className="tabular-nums">{items.length} mục có thể khôi phục</span>}
            actions={
              <button className="btn" type="button" onClick={load}>
                Làm mới
              </button>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          <section className="card p-0 overflow-hidden" aria-label="Danh sách mục đã xóa mềm">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-line">
              <div className="segmented" role="radiogroup" aria-label="Lọc loại mục đã xóa">
                {[
                  ["all", "Tất cả"],
                  ["task", "Công việc"],
                  ["document", "Tài liệu"],
                  ["dataset_row", "Dòng dữ liệu"],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={typeFlt === k}
                    className={typeFlt === k ? "on" : ""}
                    onClick={() => setTypeFlt(k)}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <SearchInput value={q} onChange={setQ} placeholder="Tìm theo tiêu đề, người xóa…" label="Tìm trong thùng rác" className="w-full sm:w-64" />
            </div>
            {loading ? (
              <TableSkeleton rows={4} cols={5} />
            ) : visible.length === 0 ? (
              <EmptyState title={items.length === 0 ? "Thùng rác trống" : "Không có mục khớp bộ lọc"} />
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full min-w-[680px]">
                  <thead>
                    <tr>
                      <th className="w-32">Loại đối tượng</th>
                      <th>Tiêu đề</th>
                      <th className="w-40">Người xóa</th>
                      <th className="w-44">Thời điểm xóa</th>
                      <th className="w-32 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <span className="chip chip-plain">
                            {ENTITY_LABEL[item.resource_type] || item.resource_type}
                          </span>
                        </td>
                        <td className="font-medium text-strong">{item.title}</td>
                        <td className="text-muted">{item.deleted_by}</td>
                        <td className="text-xs text-muted tabular-nums">{fmtTime(item.deleted_at)}</td>
                        <td className="text-right">
                          <button
                            className="btn sm primary"
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleRestore(item)}
                          >
                            {busyId === item.id ? "Đang khôi phục…" : "Khôi phục"}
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
    </Shell>
  );
}
