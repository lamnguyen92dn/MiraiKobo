// Loại dữ liệu chuẩn (trang Plugin → thẻ Loại dữ liệu chuẩn): ứng dụng đưa ra chuẩn, plugin ánh xạ hệ thống ngoài về chuẩn.
// Quản trị tạo loại mới; loại đang được plugin dùng chỉ sửa theo hướng thêm (máy chủ kiểm, datatypes.py).
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiError, api, get } from "../../api";
import { useAgent } from "../../agent/AgentDirector";
import Select from "../../components/fields/Select";
import Icon from "../../components/Icon";
import { fmtDateTime } from "../../labels";
import { slug, TYPE_TEXT, type FieldType } from "./model";
import { Fld } from "./ui";

export const TYPES_ROUTE = "loai-du-lieu";
interface TField { key: string; label: string; type: FieldType; required: boolean; identity: boolean; values: { key: string; label: string }[]; auto: boolean; existing: boolean }
interface TypeRow { code: string; name: string; description: string; builtin: boolean; plugin_count: number; updated_at: string; fields: any[] }
interface TypeDetail extends TypeRow { fields: any[]; period: Record<string, string>; id_field: string; title_field: string; used_by: { code: string; name: string; status: string }[] }

const TYPE_OPTS = (Object.keys(TYPE_TEXT) as FieldType[]).map((k) => ({ value: k, label: TYPE_TEXT[k] }));

export function TypesList({ base }: { base: string }) {
  const { goTo } = useAgent();
  const [rows, setRows] = useState<TypeRow[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { get<TypeRow[]>("/api/admin/plugin-types").then(setRows).catch((e) => { setErr(e.message); setRows([]); }); }, []);
  return (
    <section className="card table-card" aria-labelledby="plt-h">
      <div className="card-head"><div><h3 id="plt-h">Loại dữ liệu chuẩn</h3>
        <p className="small muted">Chuẩn dữ liệu của ứng dụng mà mỗi plugin ánh xạ về (lịch công tác, công việc, lịch trực…). Tạo loại mới khi hệ thống ngoài có loại dữ liệu chưa có trong chuẩn.</p></div>
        <span className="grow" /><button className="btn" onClick={() => goTo(`${base}/${TYPES_ROUTE}/moi`)}><Icon name="plus" /> Thêm loại dữ liệu</button></div>
      {err && <div className="banner err" role="alert"><Icon name="alert" /> {err}</div>}
      {rows === null ? <p className="muted pad">Đang tải…</p> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Tên loại</th><th>Số trường</th><th>Plugin đang dùng</th><th>Nguồn</th><th>Cập nhật</th><th className="actions">Thao tác</th></tr></thead>
          <tbody className="fade-in">{rows.map((r) => <tr key={r.code}>
            <td><button className="link strong" onClick={() => goTo(`${base}/${TYPES_ROUTE}/${encodeURIComponent(r.code)}`)}>{r.name}</button><small className="mono">{r.code}</small></td>
            <td>{r.fields.length}</td><td>{r.plugin_count || "—"}</td>
            <td>{r.builtin ? <span className="chip chip-plain">Có sẵn</span> : <span className="chip chip-info">Quản trị tạo</span>}</td>
            <td className="small">{fmtDateTime(r.updated_at)}</td>
            <td className="actions"><button className="btn sm" onClick={() => goTo(`${base}/${TYPES_ROUTE}/${encodeURIComponent(r.code)}`)}><Icon name="edit" size={16} /> Mở</button></td>
          </tr>)}</tbody></table></div>)}
    </section>
  );
}

const toFields = (fs: any[], existing: boolean): TField[] => fs.map((f) => ({ key: f.key, label: f.label, type: f.type, required: !!f.required,
  identity: !!f.identity, values: Object.entries(f.enum ?? {}).map(([key, label]) => ({ key, label: String(label) })), auto: false, existing }));
const NEW_FIELDS: TField[] = [
  { key: "ma", label: "Mã", type: "string", required: true, identity: false, values: [], auto: false, existing: false },
  { key: "tieu_de", label: "Tiêu đề", type: "string", required: true, identity: false, values: [], auto: false, existing: false },
  { key: "tu_ngay", label: "Từ ngày", type: "date", required: true, identity: false, values: [], auto: false, existing: false },
  { key: "den_ngay", label: "Đến ngày", type: "date", required: true, identity: false, values: [], auto: false, existing: false },
  { key: "nhan_vien", label: "Nhân viên liên quan", type: "list", required: true, identity: true, values: [], auto: false, existing: false },
];

export function TypeEditor({ base }: { base: string }) {
  const { code } = useParams();
  const nav = useNavigate();
  const { goTo } = useAgent();
  const [detail, setDetail] = useState<TypeDetail | null>(null);
  const [f, setF] = useState<{ code: string; name: string; description: string; fields: TField[]; id_field: string; title_field: string;
    start: string; end: string; fallback: string } | null>(code ? null : { code: "", name: "", description: "", fields: NEW_FIELDS, id_field: "ma",
      title_field: "tieu_de", start: "tu_ngay", end: "den_ngay", fallback: "" });
  const [msg, setMsg] = useState<{ tone: string; text: string; list?: string[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const adopt = (d: TypeDetail) => {
    setDetail(d);
    setF({ code: d.code, name: d.name, description: d.description ?? "", fields: toFields(d.fields, d.used_by.length > 0), id_field: d.id_field,
      title_field: d.title_field, start: d.period.start, end: d.period.end, fallback: d.period.start_fallback ?? "" });
  };
  useEffect(() => { if (code) get<TypeDetail>(`/api/admin/plugin-types/${encodeURIComponent(code)}`).then(adopt).catch((e) => setErr(e.message)); }, [code]);
  if (err) return <div className="page"><div className="banner err"><Icon name="alert" /> {err}</div></div>;
  if (!f) return <div className="page"><p className="muted">Đang tải…</p></div>;
  const used = (detail?.used_by.length ?? 0) > 0;
  const setField = (i: number, p: Partial<TField>) => setF((x) => x && ({ ...x, fields: x.fields.map((y, j) => {
    if (j !== i) return p.identity ? { ...y, identity: false } : y;
    const n = { ...y, ...p };
    if (p.label !== undefined && y.auto) n.key = slug(p.label);
    if (p.key !== undefined) n.auto = false;
    if (p.identity) { n.type = "list"; n.required = true; }
    return n;
  }) }));
  const opts = (t: FieldType) => f.fields.filter((x) => x.type === t && x.key).map((x) => ({ value: x.key, label: x.label || x.key }));

  async function save() {
    setBusy(true); setMsg(null);
    const body = { code: f!.code.trim(), name: f!.name.trim(), description: f!.description.trim(), id_field: f!.id_field, title_field: f!.title_field,
      period: { start: f!.start, end: f!.end, ...(f!.fallback ? { start_fallback: f!.fallback } : {}) },
      fields: f!.fields.map((x) => ({ key: x.key.trim(), label: x.label.trim(), type: x.type, required: x.required, ...(x.identity ? { identity: true } : {}),
        ...(x.type === "enum" ? { enum: Object.fromEntries(x.values.filter((v) => v.label.trim()).map((v) => [v.key || slug(v.label), v.label.trim()])) } : {}) })) };
    try {
      const d = await api<TypeDetail>("PUT", "/api/admin/plugin-types", { data_type: body });
      adopt(d); if (code !== d.code) nav(`${base}/${TYPES_ROUTE}/${encodeURIComponent(d.code)}`, { replace: true });
      setMsg({ tone: "ok", text: "Đã lưu loại dữ liệu. Plugin chọn loại này ở phần Kết nối." });
    } catch (e: any) {
      setMsg({ tone: "err", text: e.message, list: e instanceof ApiError ? e.body?.error?.errors : undefined });
    } finally { setBusy(false); }
  }
  async function remove() {
    if (!detail || !window.confirm(`Xóa loại dữ liệu “${detail.name}”?`)) return;
    try { await api("DELETE", `/api/admin/plugin-types/${encodeURIComponent(detail.code)}`); goTo(base); }
    catch (e: any) { setMsg({ tone: "err", text: e.message }); }
  }
  return (
    <div className="page">
      <header className="page-head">
        <button className="icon-btn" aria-label="Về trang Plugin" onClick={() => goTo(base)}><Icon name="left" /></button>
        <div><h1 tabIndex={-1}>{detail ? detail.name : "Thêm loại dữ liệu chuẩn"} {detail?.builtin && <span className="chip chip-plain">Có sẵn</span>}</h1>
          <p className="sub">Chuẩn dữ liệu mà plugin ánh xạ hệ thống ngoài về</p></div>
        <span className="grow" />
        {detail && !detail.builtin && !used && <button className="btn danger-outline" onClick={remove}><Icon name="trash" /> Xóa</button>}
        <button className="btn primary" disabled={busy} onClick={save}>{busy ? <span className="spinner" /> : <Icon name="file" />} Lưu</button>
      </header>
      {msg && <div className={`banner ${msg.tone}`} role="status"><div>{msg.text}{msg.list?.length ? <ul className="pl-ul">{msg.list.map((x, i) => <li key={i}>{x}</li>)}</ul> : null}</div></div>}
      {used && <div className="banner info"><Icon name="info" /> Đang được dùng bởi: {detail!.used_by.map((u) => u.name).join(", ")}. Chỉ sửa được theo hướng thêm:
        thêm trường không bắt buộc, thêm giá trị liệt kê, sửa tên và mô tả, bỏ bắt buộc.</div>}
      <section className="card pl-sec">
        <div className="pl-grid">
          <Fld label="Mã loại" htmlFor="plt-code" required hint={detail ? "Không đổi được sau khi lưu." : "Chữ thường không dấu, số, gạch dưới."}>
            <input id="plt-code" className="input mono" value={f.code} disabled={!!detail} placeholder="vd: lich_truc" onChange={(e) => setF({ ...f, code: e.target.value })} />
          </Fld>
          <Fld label="Tên loại" htmlFor="plt-name" required><input id="plt-name" className="input" value={f.name} placeholder="vd: Lịch trực" onChange={(e) => setF({ ...f, name: e.target.value })} /></Fld>
          <Fld label="Mô tả" htmlFor="plt-desc" wide><textarea id="plt-desc" className="input" rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Fld>
        </div>
        <h4>Trường</h4>
        <div className="table-wrap"><table className="table small pl-table">
          <thead><tr><th>Tên trường</th><th>Mã</th><th>Kiểu</th><th>Bắt buộc</th><th>Định danh nhân viên</th><th className="actions" /></tr></thead>
          <tbody>{f.fields.map((x, i) => [
            <tr key={`f${i}`}>
              <td><input className="input" aria-label={`Tên trường ${i + 1}`} value={x.label} onChange={(e) => setField(i, { label: e.target.value })} /></td>
              <td><input className="input mono" aria-label={`Mã trường ${i + 1}`} value={x.key} disabled={x.existing} onChange={(e) => setField(i, { key: e.target.value })} /></td>
              <td><Select value={x.type} ariaLabel={`Kiểu trường ${i + 1}`} options={TYPE_OPTS} disabled={x.existing || x.identity} onChange={(e) => setField(i, { type: e.target.value as FieldType })} /></td>
              <td><input type="checkbox" className="cb" aria-label={`Trường ${x.label || i + 1} bắt buộc`} checked={x.required} disabled={x.identity || (used && !x.required)}
                onChange={(e) => setField(i, { required: e.target.checked })} /></td>
              <td><input type="radio" name="plt-identity" aria-label={`Trường ${x.label || i + 1} là danh sách định danh nhân viên`} checked={x.identity} disabled={used}
                onChange={() => setField(i, { identity: true })} /></td>
              <td className="actions"><button type="button" className="icon-btn" aria-label={`Xóa trường ${x.label || i + 1}`} disabled={x.existing}
                onClick={() => setF({ ...f, fields: f.fields.filter((_, j) => j !== i) })}><Icon name="trash" size={16} /></button></td>
            </tr>,
            x.type === "enum" && <tr key={`e${i}`} className="pl-subrow"><td colSpan={6}>
              <span className="af-label">Giá trị chuẩn của “{x.label || "trường này"}”</span>
              <div className="pl-list">
                {x.values.map((v, j) => <div className="pl-inline" key={j}>
                  <input className="input" aria-label={`Giá trị ${j + 1} của ${x.label}`} value={v.label} onChange={(e) => setField(i, { values: x.values.map((y, m) => (m === j ? { ...y, label: e.target.value } : y)) })} />
                  <span className="small muted mono">{v.key || slug(v.label) || "—"}</span>
                  <button type="button" className="icon-btn" aria-label={`Xóa giá trị ${v.label || j + 1}`} disabled={x.existing && !!v.key}
                    onClick={() => setField(i, { values: x.values.filter((_, m) => m !== j) })}><Icon name="trash" size={16} /></button>
                </div>)}
                <div><button type="button" className="btn sm" onClick={() => setField(i, { values: [...x.values, { key: "", label: "" }] })}><Icon name="plus" size={16} /> Thêm giá trị</button></div>
              </div></td></tr>,
          ])}</tbody></table></div>
        <div><button type="button" className="btn sm" onClick={() => setF({ ...f, fields: [...f.fields, { key: "", label: "", type: "string", required: false, identity: false, values: [], auto: true, existing: false }] })}>
          <Icon name="plus" size={16} /> Thêm trường</button></div>
        <h4>Vai trò của các trường</h4>
        <div className="pl-grid">
          <Fld label="Trường mã bản ghi" required hint="Nhận diện bản ghi khi cập nhật, xóa qua webhook; kiểu văn bản, bắt buộc.">
            <Select value={f.id_field} ariaLabel="Trường mã bản ghi" options={opts("string")} disabled={used} onChange={(e) => setF({ ...f, id_field: e.target.value })} /></Fld>
          <Fld label="Trường tiêu đề" required hint="Hiện trong lưu ý và câu trả lời của trợ lý.">
            <Select value={f.title_field} ariaLabel="Trường tiêu đề" options={opts("string")} disabled={used} onChange={(e) => setF({ ...f, title_field: e.target.value })} /></Fld>
          <Fld label="Kỳ: từ ngày" required hint="Kỳ của bản ghi được giao với khoảng thời gian của hồ sơ (khoảng nghỉ, thời hạn quyền…).">
            <Select value={f.start} ariaLabel="Kỳ từ ngày" options={opts("date")} disabled={used} onChange={(e) => setF({ ...f, start: e.target.value })} /></Fld>
          <Fld label="Kỳ: đến ngày" required><Select value={f.end} ariaLabel="Kỳ đến ngày" options={opts("date")} disabled={used} onChange={(e) => setF({ ...f, end: e.target.value })} /></Fld>
          <Fld label="Thay cho “từ ngày” khi trống" hint="Không bắt buộc, ví dụ việc không có ngày bắt đầu thì dùng hạn.">
            <Select value={f.fallback} ariaLabel="Trường thay thế khi thiếu ngày bắt đầu" options={[{ value: "", label: "(không dùng)" }, ...opts("date")]} disabled={used}
              onChange={(e) => setF({ ...f, fallback: e.target.value })} /></Fld>
        </div>
      </section>
    </div>
  );
}
