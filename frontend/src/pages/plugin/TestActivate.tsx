// Kiểm tra & kích hoạt: kiểm tra kết nối (dữ liệu thô → đã ánh xạ → dữ kiện), chạy thử quy tắc trên hồ sơ đang xử lý,
// kích hoạt (máy chủ đòi lần chạy thử thành công trên ĐÚNG bản khai báo — so definition_hash), tạm tắt, dùng lại phiên bản.
import { useState } from "react";
import { ApiError, post } from "../../api";
import DateField from "../../components/fields/DateField";
import Icon from "../../components/Icon";
import { fmtDate, fmtDateTime, STATUS } from "../../labels";
import { fmtValue, LEVEL_SHORT, LEVEL_TONE, type DataType, type PluginDetail } from "./model";
import { Fld } from "./ui";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function Errors({ list }: { list: string[] }) {
  return <ul className="issue-list">{list.map((e, i) => <li key={i} className="lvl-INVALID">{e}</li>)}</ul>;
}

export default function TestActivate({ detail, dtype, dirty, ensureSaved, onDetail, defaultUser }: {
  detail: PluginDetail; dtype: DataType | null; dirty: boolean; defaultUser?: string;
  ensureSaved: () => Promise<PluginDetail | null>; onDetail: (d: PluginDetail) => void;
}) {
  const today = new Date();
  const lt = detail.last_test ?? {};
  const [user, setUser] = useState<string>(lt.connection?.user?.username ?? defaultUser ?? "");
  const [from, setFrom] = useState<string>(lt.connection?.from_date ?? iso(today));
  const [to, setTo] = useState<string>(lt.connection?.to_date ?? iso(new Date(today.getTime() + 30 * 864e5)));
  const [conn, setConn] = useState<any>(lt.connection ?? null);
  const [dry, setDry] = useState<any>(lt.dry_run ?? null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(null);
  const factLabel = (k: string) => (detail.definition.facts ?? []).find((x: any) => x.key === k)?.label ?? k;

  /** save: lưu nháp trước (kiểm tra, chạy thử, kích hoạt dùng bản đã lưu). Tạm tắt / dùng lại phiên bản không đụng bản đang soạn. */
  async function run(name: string, fn: (d: PluginDetail) => Promise<void>, save = true) {
    setBusy(name); setMsg(null);
    try {
      const d = save ? await ensureSaved() : detail;
      if (!d) return;
      await fn(d);
    } catch (e: any) {
      const text = e instanceof ApiError && e.code === "DRY_RUN_REQUIRED"
        ? "Cần chạy thử quy tắc trên đúng bản khai báo hiện tại trước khi kích hoạt (khai báo đã đổi sau lần chạy thử gần nhất hoặc chưa chạy thử)."
        : e.message;
      setMsg({ tone: "err", text });
    } finally { setBusy(""); }
  }

  const fresh = !!dry?.ok && dry.definition_hash === detail.definition_hash && !dirty;
  const dryState = !dry ? { tone: "plain", text: "Chưa chạy thử quy tắc" }
    : !dry.ok ? { tone: "err", text: "Lần chạy thử gần nhất không thành công" }
    : dirty || dry.definition_hash !== detail.definition_hash ? { tone: "warn", text: "Khai báo đã sửa sau lần chạy thử gần nhất — cần chạy thử lại" }
    : { tone: "ok", text: `Đã chạy thử đúng bản khai báo hiện tại${dry.at ? ` (${fmtDateTime(dry.at)})` : ""}` };
  const running = detail.status === "active";
  const cols = dtype?.fields ?? [];
  const used = detail.used_by_combined ?? [];

  return (
    <section className="card" aria-labelledby="pl-test-h">
      <h3 id="pl-test-h"><Icon name="flask" /> Kiểm tra &amp; kích hoạt</h3>
      {dirty && <div className="banner warn"><Icon name="alert" /> Có thay đổi chưa lưu. Các thao tác dưới đây sẽ lưu nháp trước rồi chạy trên bản đã lưu.</div>}
      {msg && <div className={`banner ${msg.tone}`} role="status">{msg.text}</div>}

      {/* ---- Kiểm tra kết nối ---- */}
      <div className="sub-card">
        <h4>Kiểm tra kết nối</h4>
        <p className="small muted">Gọi thử hệ thống ngoài với một nhân viên và khoảng ngày mẫu; không ghi gì vào hồ sơ.</p>
        {detail.definition.data_source === "webhook" && !detail.definition.endpoint?.path && <div className="callout warn"><Icon name="info" size={16} />
          <span>Plugin chỉ nhận webhook, chưa khai báo điểm gọi API nên không kiểm tra kết nối được; dùng “Thử sự kiện mẫu” ở khối Webhook.</span></div>}
        <div className="pl-grid three">
          <Fld label="Nhân viên (tên đăng nhập)" htmlFor="pl-t-user">
            <input id="pl-t-user" className="input" value={user} placeholder="vd: nv.an" onChange={(e) => setUser(e.target.value)} />
          </Fld>
          <Fld label="Từ ngày"><DateField value={from} onChange={(e) => setFrom(e.target.value)} /></Fld>
          <Fld label="Đến ngày"><DateField value={to} onChange={(e) => setTo(e.target.value)} /></Fld>
        </div>
        <div className="pl-row">
          <button type="button" className="btn" disabled={!!busy || !user.trim()} onClick={() => run("conn", async () => {
            setConn(await post(`/api/admin/plugins/${detail.code}/test-connection`, { user: user.trim(), from_date: from, to_date: to }));
          })}>{busy === "conn" ? <span className="spinner" /> : <Icon name="play" />} Kiểm tra kết nối</button>
          {conn?.at && <span className="small muted">Lần gần nhất: {fmtDateTime(conn.at)}{conn.user?.name ? ` · ${conn.user.name}` : ""}{conn.from_date ? ` · ${fmtDate(conn.from_date)}–${fmtDate(conn.to_date)}` : ""}</span>}
        </div>
        {conn && <div className="fade-in pl-result" key={conn.at ?? "c"}>
          {conn.errors?.length > 0 && <div className="banner err"><Icon name="alert" /><div><b>Khai báo còn lỗi, chưa gọi hệ thống ngoài.</b><Errors list={conn.errors} /></div></div>}
          {conn.error && <div className="banner err"><Icon name="alert" /> {conn.error.message}</div>}
          {conn.ok && <>
            <div className="stat-line"><Icon name="db" size={16} /><span>Nhận <b>{conn.raw_count}</b> bản ghi thô · ánh xạ được <b>{conn.mapped?.length ?? 0}</b> bản ghi{conn.raw_count > (conn.mapped?.length ?? 0) ? " (hiển thị tối đa 20)" : ""}</span></div>
            {conn.raw_sample && <details className="soft"><summary>Bản ghi thô mẫu (bản ghi đầu tiên)</summary>
              <pre className="pl-pre">{JSON.stringify(conn.raw_sample, null, 2)}</pre></details>}
            {conn.mapped?.length > 0 && <>
              <h4 className="pl-mt">Bản ghi đã ánh xạ</h4>
              <div className="table-wrap"><table className="table small">
                <thead><tr>{cols.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
                <tbody>{conn.mapped.map((r: any, i: number) => <tr key={i}>{cols.map((c) => <td key={c.key}>{fmtValue(dtype, c.key, r[c.key])}</td>)}</tr>)}</tbody>
              </table></div></>}
            {(conn.problems?.length > 0 || conn.unsure?.length > 0) && <div className="callout warn pl-mt"><Icon name="alert" size={16} /><div>
              <b>Vấn đề dữ liệu</b>
              <ul className="pl-ul">{[...(conn.problems ?? []), ...(conn.unsure ?? [])].map((p: string, i: number) => <li key={i}>{p}</li>)}</ul></div></div>}
            <h4 className="pl-mt">Giá trị dữ kiện trong khoảng ngày đã chọn</h4>
            {Object.keys(conn.facts ?? {}).length === 0 ? <p className="small muted">Chưa khai báo dữ kiện.</p> : (
              <ul className="bucket-list">{Object.entries(conn.facts).map(([k, v]) => <li key={k}>
                <span><b>{factLabel(k)}</b>{(conn.fact_items?.[k] ?? []).length > 0 && <small>{conn.fact_items[k].map((x: any) => x.tieu_de || x.ma).join("; ")}</small>}</span>
                <span className="num">{String(v)}</span></li>)}</ul>)}
          </>}
        </div>}
      </div>

      {/* ---- Chạy thử quy tắc ---- */}
      <div className="sub-card">
        <h4>Chạy thử quy tắc</h4>
        <p className="small muted">Áp quy tắc của bản đang soạn lên các hồ sơ đang xử lý của các thủ tục mà quy tắc nhắm tới, báo hồ sơ sẽ bị gắn kết quả (chặn hoặc lưu ý). Không ghi gì vào hồ sơ. Bắt buộc trước khi kích hoạt.</p>
        <div className="pl-row">
          <button type="button" className="btn" disabled={!!busy} onClick={() => run("dry", async (d) => {
            const r = await post(`/api/admin/plugins/${d.code}/dry-run`);
            setDry(r);
            onDetail({ ...d, last_test: { ...(d.last_test ?? {}), dry_run: r } });
          })}>{busy === "dry" ? <span className="spinner" /> : <Icon name="play" />} Chạy thử quy tắc</button>
          <span className={`chip chip-${dryState.tone}`}>{dryState.text}</span>
        </div>
        {dry && <div className="fade-in pl-result" key={dry.at ?? "d"}>
          {dry.ok === false && dry.errors?.length > 0 && <div className="banner err"><Icon name="alert" /><div><b>Chưa chạy thử được: khai báo chưa đủ điều kiện chạy thật.</b><Errors list={dry.errors} /></div></div>}
          {dry.ok && <>
            <dl className="info-grid">
              <div><dt>Hồ sơ đã kiểm tra</dt><dd>{dry.checked}</dd></div>
              <div><dt>Hồ sơ sẽ bị gắn kết quả</dt><dd>{dry.flagged_count}{dry.blocking_count ? ` (${dry.blocking_count} bị chặn)` : ""}</dd></div>
              <div><dt>Hồ sơ chưa kiểm tra được dữ liệu</dt><dd>{dry.unchecked}</dd></div>
            </dl>
            {dry.flagged?.length > 0 && <div className="table-wrap pl-mt"><table className="table small">
              <thead><tr><th>Mã hồ sơ</th><th>Thủ tục</th><th>Người nộp</th><th>Khoảng kiểm tra</th><th>Trạng thái</th><th>Kết quả sẽ gắn</th></tr></thead>
              <tbody>{dry.flagged.map((q: any) => <tr key={q.id}>
                <td>{q.code ?? "Bản nháp"}</td><td>{q.procedure_label ?? q.procedure}</td><td>{q.owner}</td><td>{fmtDate(q.start_date)}–{fmtDate(q.end_date)}</td>
                <td><span className={`chip chip-${STATUS[q.status]?.tone ?? "plain"}`}>{STATUS[q.status]?.text ?? q.status}</span></td>
                <td><ul className="pl-ul">{q.issues.map((x: any, i: number) => <li key={i}><span className={`chip chip-${LEVEL_TONE[x.level] ?? "plain"}`}>{LEVEL_SHORT[x.level] ?? x.level}</span> {x.message}</li>)}</ul></td></tr>)}</tbody>
            </table></div>}
          </>}
        </div>}
      </div>

      {/* ---- Kích hoạt ---- */}
      <div className="sub-card">
        <h4>Kích hoạt</h4>
        <p className="small muted">Kích hoạt tạo phiên bản mới; hồ sơ đang xử lý được kiểm tra theo quy tắc của plugin ở lần kiểm tra kế tiếp.</p>
        {!fresh && <div className="callout warn"><Icon name="alert" size={16} /> <span>{dirty ? "Có thay đổi chưa lưu. " : ""}{!dry?.ok
          ? "Cần chạy thử quy tắc thành công trước khi kích hoạt."
          : "Khai báo đã sửa sau lần chạy thử gần nhất; cần chạy thử lại trên bản hiện tại trước khi kích hoạt."}</span></div>}
        {running && used.length > 0 && <div className="callout info pl-mt"><Icon name="info" size={16} /> <span>Quy tắc kết hợp đang dùng dữ kiện của plugin này:
          {" "}{used.map((u) => u.name).join(", ")}. Đổi mã hay xóa dữ kiện ở bản mới sẽ làm các quy tắc đó không kiểm tra được.</span></div>}
        {detail.errors.length > 0 && <div className="callout warn pl-mt"><Icon name="alert" size={16} /> <span>Khai báo còn {detail.errors.length} lỗi; sửa trước khi kích hoạt.</span></div>}
        <Fld label="Ghi chú thay đổi" htmlFor="pl-note" hint="Ghi vào nhật ký kiểm toán; dùng cho kích hoạt, tạm tắt và dùng lại phiên bản.">
          <input id="pl-note" className="input" value={note} maxLength={300} placeholder="vd: Bật quy tắc trùng lịch công tác theo quy ước 11/2026" onChange={(e) => setNote(e.target.value)} />
        </Fld>
        <div className="pl-row pl-mt">
          <button type="button" className="btn primary" disabled={!!busy || !fresh || detail.errors.length > 0} onClick={() => run("act", async () => {
            const d = await post<PluginDetail>(`/api/admin/plugins/${detail.code}/activate`, { note: note.trim() || null });
            onDetail(d); setNote("");
            setMsg({ tone: "ok", text: `Đã kích hoạt phiên bản ${d.active_version}.` });
          })}>{busy === "act" ? <span className="spinner" /> : <Icon name="check" />} Kích hoạt</button>
          {running && <button type="button" className="btn warn-outline" disabled={!!busy} onClick={() => used.length > 0 && !window.confirm(
            `Quy tắc kết hợp đang dùng plugin này: ${used.map((u) => u.name).join(", ")}. Tạm tắt thì các quy tắc đó sẽ báo “chưa kiểm tra được” trên hồ sơ liên quan. Vẫn tạm tắt?`)
            ? undefined : run("off", async () => {
            const d = await post<PluginDetail>(`/api/admin/plugins/${detail.code}/disable`, { note: note.trim() || null });
            onDetail(d); setNote("");
            setMsg({ tone: "ok", text: "Đã tạm tắt plugin. Quy tắc và thao tác của plugin không còn áp dụng." });
          }, false)}>{busy === "off" ? <span className="spinner" /> : <Icon name="pause" />} Tạm tắt</button>}
        </div>
      </div>

      {/* ---- Phiên bản ---- */}
      <div className="sub-card">
        <h4>Phiên bản đã kích hoạt</h4>
        {detail.versions.length === 0 ? <p className="small muted">Chưa có phiên bản nào.</p> : (
          <div className="table-wrap"><table className="table small">
            <thead><tr><th>Phiên bản</th><th>Kích hoạt lúc</th><th>Ghi chú</th><th>Trạng thái</th><th className="actions" /></tr></thead>
            <tbody>{detail.versions.map((v) => {
              const on = running && detail.active_version === v.version;
              return <tr key={v.version}>
                <td>Phiên bản {v.version}</td><td>{fmtDateTime(v.activated_at)}</td><td>{v.note || "—"}</td>
                <td>{on ? <span className="chip chip-ok">Đang chạy</span> : detail.active_version === v.version ? <span className="chip chip-warn">Tạm tắt</span> : <span className="small muted">—</span>}</td>
                <td className="actions">{!on && <button type="button" className="btn sm" disabled={!!busy} onClick={() => run("rb" + v.version, async () => {
                  const d = await post<PluginDetail>(`/api/admin/plugins/${detail.code}/rollback`, { version: v.version, note: note.trim() || null });
                  onDetail(d); setNote("");
                  setMsg({ tone: "ok", text: `Đang chạy phiên bản ${v.version}. Bản đang soạn không thay đổi.` });
                }, false)}>{busy === "rb" + v.version ? <span className="spinner" /> : <Icon name="refresh" size={16} />} Dùng lại phiên bản này</button>}</td>
              </tr>;
            })}</tbody></table></div>)}
      </div>
    </section>
  );
}
