import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, EmptyState } from "../shared/ui.jsx";
import { MotionBanner } from "../shared/motion.jsx";

function splitCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseCsv(text) {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];
  const headers = splitCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = splitCsvLine(line);
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = vals[idx] ?? "";
    });
    return obj;
  });
}

function toCsv(fields, rows) {
  const keys = fields.map((f) => f.key);
  const esc = (v) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [
    keys.join(","),
    ...rows.map((r) => keys.map((k) => esc(r.data?.[k])).join(",")),
  ].join("\n");
}

export default function ImportExport() {
  const [datasets, setDatasets] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [detail, setDetail] = useState(null);
  const [rawText, setRawText] = useState("");
  const [previewRows, setPreviewRows] = useState([]);
  const [parseErr, setParseErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadDetail = useCallback(async (id) => {
    if (!id) return;
    const res = await api.get(`/api/tables/${id}`);
    setDetail(res);
  }, []);

  useEffect(() => {
    api
      .get("/api/tables")
      .then((list) => {
        const arr = Array.isArray(list) ? list : [];
        setDatasets(arr);
        const first = arr.find((d) => d.kind === "internal") || arr[0];
        if (first?.id) {
          setSelectedId(first.id);
          loadDetail(first.id);
        }
      })
      .catch(() => {});
  }, [loadDetail]);

  function handleSelectTable(id) {
    setSelectedId(id);
    setNotice(null);
    loadDetail(id).catch(() => {});
  }

  function parseInput(text) {
    setRawText(text);
    const trimmed = text.trim();
    if (!trimmed) {
      setPreviewRows([]);
      setParseErr("");
      return;
    }
    try {
      if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
        const parsed = JSON.parse(trimmed);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        const valid = arr.filter(
          (x) => x && typeof x === "object" && !Array.isArray(x) && Object.keys(x).length > 0,
        );
        if (valid.length === 0) {
          setPreviewRows([]);
          setParseErr("JSON phải là danh sách đối tượng, ví dụ: [{\"ma\":\"ROW-1\"}]");
        } else {
          setPreviewRows(valid);
          setParseErr("");
        }
      } else {
        const rows = parseCsv(trimmed);
        if (rows.length === 0) {
          setPreviewRows([]);
          setParseErr("CSV cần ít nhất 1 dòng tiêu đề cột và 1 dòng dữ liệu.");
        } else {
          setPreviewRows(rows);
          setParseErr("");
        }
      }
    } catch {
      setPreviewRows([]);
      setParseErr("Định dạng JSON/CSV chưa hợp lệ. Hãy kiểm tra lại dấu ngoặc và phẩy.");
    }
  }

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    parseInput(content);
  }

  async function handleImport() {
    if (!selectedId || previewRows.length === 0) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await api.post(`/api/tables/${selectedId}/import`, { rows: previewRows });
      setRawText("");
      setPreviewRows([]);
      await loadDetail(selectedId);
      setNotice({ tone: "ok", text: `Đã nhập thành công ${res.imported} dòng vào bảng "${detail?.dataset?.name}".` });
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Nhập dữ liệu thất bại." });
    } finally {
      setBusy(false);
    }
  }

  function handleExport(format) {
    if (!detail?.dataset) return;
    const rows = detail.rows || [];
    const fields = detail.dataset.fields || [];
    const content =
      format === "json"
        ? JSON.stringify(rows.map((r) => r.data), null, 2)
        : `\uFEFF${toCsv(fields, rows)}`;
    const blob = new Blob([content], {
      type: format === "json" ? "application/json;charset=utf-8" : "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${detail.dataset.code}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ tone: "ok", text: `Đã xuất ${rows.length} dòng định dạng ${format.toUpperCase()}.` });
  }

  const fields = detail?.dataset?.fields || [];

  return (
    <Shell>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Nhập & xuất dữ liệu (CSV / JSON)"
            meta={<span>{detail?.rows?.length ?? 0} dòng hiện có trong bảng đã chọn</span>}
            actions={
              <a className="btn" href="#/Tables">
                Mở Bảng dữ liệu
              </a>
            }
          />

          <MotionBanner show={Boolean(notice)} tone={notice?.tone || "ok"} onClose={() => setNotice(null)} className="mb-4">
            {notice?.text}
          </MotionBanner>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <section className="card p-5 flex flex-col gap-4" aria-label="Nhập dữ liệu">
              <h2 className="m-0 text-sm font-semibold text-strong">1. Nhập dữ liệu hàng loạt</h2>
              <label className="af m-0">
                <span className="af-label">Bảng dữ liệu đích</span>
                <select className="input" value={selectedId} onChange={(e) => handleSelectTable(e.target.value)}>
                  {datasets.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.code})
                    </option>
                  ))}
                </select>
              </label>

              {fields.length > 0 ? (
                <div className="text-xs text-muted">
                  Mã cột hợp lệ:{" "}
                  <span className="font-mono text-fg">{fields.map((f) => f.key).join(", ")}</span>
                </div>
              ) : null}

              <label className="af m-0">
                <span className="af-label">Chọn tệp .csv hoặc .json</span>
                <input className="input py-1.5" type="file" accept=".csv,.json,text/csv,application/json" onChange={handleFile} />
              </label>

              <label className="af m-0">
                <span className="af-label">Hoặc dán trực tiếp nội dung CSV / JSON</span>
                <textarea
                  className="input font-mono text-xs min-h-[140px]"
                  placeholder={fields.length ? `${fields.map((f) => f.key).join(",")}\n...` : "ma,tieu_de\nROW-1,Mẫu dữ liệu"}
                  value={rawText}
                  onChange={(e) => parseInput(e.target.value)}
                />
              </label>

              {parseErr ? (
                <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-xs text-error">
                  {parseErr}
                </div>
              ) : null}

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-muted tabular-nums">
                  Xem trước: <b className="text-strong">{previewRows.length}</b> dòng hợp lệ
                </span>
                <button
                  className="btn primary"
                  type="button"
                  disabled={busy || previewRows.length === 0}
                  onClick={handleImport}
                >
                  {busy ? "Đang nhập…" : `Nhập ${previewRows.length} dòng`}
                </button>
              </div>
            </section>

            <section className="card p-5 flex flex-col gap-4" aria-label="Xuất dữ liệu">
              <div className="flex items-center justify-between">
                <h2 className="m-0 text-sm font-semibold text-strong">2. Xuất dữ liệu trực tiếp</h2>
                <div className="flex gap-2">
                  <button className="btn sm" type="button" disabled={!detail} onClick={() => handleExport("csv")}>
                    Tải CSV
                  </button>
                  <button className="btn sm primary" type="button" disabled={!detail} onClick={() => handleExport("json")}>
                    Tải JSON
                  </button>
                </div>
              </div>

              {!detail ? (
                <EmptyState compact title="Chọn một bảng dữ liệu" />
              ) : (detail.rows || []).length === 0 ? (
                <EmptyState compact title="Bảng chưa có dòng nào để xuất" />
              ) : (
                <div className="overflow-x-auto max-h-[340px] border border-line rounded-lg">
                  <table className="table w-full text-xs">
                    <thead>
                      <tr>
                        {fields.map((f) => (
                          <th key={f.key}>{f.label}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(detail.rows || []).slice(0, 10).map((r) => (
                        <tr key={r.id}>
                          {fields.map((f) => (
                            <td key={f.key}>{String(r.data?.[f.key] ?? "—")}</td>
                          ))}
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
    </Shell>
  );
}
