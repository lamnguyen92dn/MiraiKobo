// Bí mật kết nối (trang Plugin → thẻ Bí mật kết nối): mã truy cập, khóa API để plugin gọi hệ thống ngoài. Giá trị được mã hóa
// khi lưu và KHÔNG BAO GIỜ hiện lại; chỉ nhập mới hoặc thay giá trị. Plugin chọn bí mật theo tên ở phần Kết nối.
import { useEffect, useState } from "react";
import { api, get, patch, post } from "../../api";
import Icon from "../../components/Icon";
import { fmtDateTime } from "../../labels";
import { Fld } from "./ui";

interface Secret { name: string; label: string; fingerprint: string; updated_at: string; last_used_at: string | null; used_by: { code: string; name: string; running: boolean }[] }

export function SecretsCard() {
  const [rows, setRows] = useState<Secret[] | null>(null);
  const [form, setForm] = useState<{ name: string; label: string; value: string } | null>(null);
  const [rotate, setRotate] = useState<{ name: string; value: string } | null>(null);
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { get<Secret[]>("/api/admin/plugin-secrets").then(setRows).catch((e) => { setMsg({ tone: "err", text: e.message }); setRows([]); }); }, []);
  async function run(fn: () => Promise<Secret[]>, ok: string) {
    setBusy(true); setMsg(null);
    try { setRows(await fn()); setMsg({ tone: "ok", text: ok }); setForm(null); setRotate(null); }
    catch (e: any) { setMsg({ tone: "err", text: e.message }); } finally { setBusy(false); }
  }
  return (
    <section className="card" aria-labelledby="pls-h">
      <div className="card-head"><div><h3 id="pls-h">Bí mật kết nối</h3>
        <p className="small muted">Mã truy cập, khóa API để plugin gọi hệ thống ngoài. Giá trị được mã hóa khi lưu và không bao giờ hiện lại; chỉ nhập mới hoặc thay.
          Plugin chọn bí mật ở phần Kết nối → Bí mật xác thực → Kho bí mật.</p></div>
        <span className="grow" />{!form && <button className="btn" onClick={() => setForm({ name: "", label: "", value: "" })}><Icon name="plus" /> Thêm bí mật</button>}</div>
      {msg && <div className={`banner ${msg.tone}`} role="status">{msg.text}</div>}
      {form && <div className="sub-card">
        <div className="pl-grid three">
          <Fld label="Tên" htmlFor="pls-name" required hint="CHỮ HOA không dấu, số, gạch dưới."><input id="pls-name" className="input mono" value={form.name} placeholder="vd: SERVICEDESK_API_KEY"
            onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_") })} /></Fld>
          <Fld label="Nhãn" htmlFor="pls-label" required><input id="pls-label" className="input" value={form.label} placeholder="vd: Khóa API ServiceDesk" onChange={(e) => setForm({ ...form, label: e.target.value })} /></Fld>
          <Fld label="Giá trị" htmlFor="pls-value" required hint="Không hiện lại sau khi lưu."><input id="pls-value" className="input mono" type="password" autoComplete="new-password" value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })} /></Fld>
        </div>
        <div className="pl-row"><button className="btn primary" disabled={busy || !form.name || !form.label || !form.value}
          onClick={() => run(() => post<Secret[]>("/api/admin/plugin-secrets", form), `Đã lưu bí mật ${form.name}.`)}>{busy ? <span className="spinner" /> : <Icon name="check" />} Lưu bí mật</button>
          <button className="btn ghost" onClick={() => setForm(null)}>Hủy</button></div>
      </div>}
      {rows === null ? <p className="muted">Đang tải…</p> : rows.length === 0 ? <p className="muted">Chưa có bí mật nào.</p> : (
        <div className="table-wrap"><table className="table small">
          <thead><tr><th>Tên</th><th>Dấu vân tay</th><th>Plugin dùng</th><th>Cập nhật</th><th>Dùng gần nhất</th><th className="actions">Thao tác</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.name}>
            <td><b>{r.label}</b><small className="mono">{r.name}</small></td><td className="mono">{r.fingerprint}</td>
            <td>{r.used_by.length ? r.used_by.map((u) => u.name + (u.running ? "" : " (nháp)")).join(", ") : "—"}</td>
            <td>{fmtDateTime(r.updated_at)}</td><td>{r.last_used_at ? fmtDateTime(r.last_used_at) : "—"}</td>
            <td className="actions">{rotate?.name === r.name ? <div className="pl-inline">
              <input className="input mono" type="password" autoComplete="new-password" aria-label={`Giá trị mới của ${r.name}`} value={rotate.value} onChange={(e) => setRotate({ ...rotate, value: e.target.value })} />
              <button className="btn sm primary" disabled={busy || !rotate.value} onClick={() => run(() => patch<Secret[]>(`/api/admin/plugin-secrets/${r.name}`, { value: rotate.value }), `Đã thay giá trị ${r.name}; plugin dùng giá trị mới từ lần gọi kế tiếp.`)}>Lưu</button>
              <button className="btn sm ghost" onClick={() => setRotate(null)}>Hủy</button></div> : <>
              <button className="btn sm" onClick={() => setRotate({ name: r.name, value: "" })}><Icon name="refresh" size={16} /> Thay giá trị</button>
              <button className="btn sm danger-outline" disabled={busy || r.used_by.length > 0} title={r.used_by.length ? "Đang được plugin tham chiếu" : undefined}
                onClick={() => window.confirm(`Xóa bí mật ${r.name}?`) && run(() => api<Secret[]>("DELETE", `/api/admin/plugin-secrets/${r.name}`), `Đã xóa ${r.name}.`)}><Icon name="trash" size={16} /> Xóa</button></>}</td>
          </tr>)}</tbody></table></div>)}
    </section>
  );
}
