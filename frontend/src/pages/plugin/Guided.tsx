// Trình khai báo từng bước (chế độ mặc định của trang Plugin): bốn bước bằng ngôn ngữ nghiệp vụ. Lấy dữ liệu mẫu để chọn
// trường từ danh sách thay vì gõ đường dẫn JSON; dữ kiện được gộp vào câu quy tắc; mã kỹ thuật sinh từ tên. Dùng chung biểu
// mẫu Form với chế độ chi tiết (model.ts) nên chuyển qua lại không mất dữ liệu; tùy chọn hiếm (thứ tự ưu tiên, gộp trùng,
// thời gian chờ, loại sự kiện webhook, tham số tùy chỉnh) chỉ có ở chế độ chi tiết.
import { useRef, useState } from "react";
import { post } from "../../api";
import DateField from "../../components/fields/DateField";
import Select, { type SelectOpt } from "../../components/fields/Select";
import Icon from "../../components/Icon";
import { slug, type DataType, type DtField, type FactForm, type FieldType, type Form, type Options, type RuleForm } from "./model";
import { addRule, applySuggestions, codeOf, factAuto, GUIDED_STEPS, lower, setTokenParam, tokenParam, TOKENS, type Probe, type ProbeField } from "./guided_model";
export { codeOf, GUIDED_STEPS, stepIssues, type Probe } from "./guided_model";
import { CheckGroup, Fld, insertToken } from "./ui";

type SetForm = (fn: (f: Form) => Form) => void;
interface P {
  f: Form; set: SetForm; opts: Options; dtype: DataType | null; saved: boolean;
  probe: Probe | null; setProbe: (p: Probe | null) => void; toDef: () => Record<string, any>;
}


export function Stepper({ step, setStep, issues }: { step: number; setStep: (i: number) => void; issues: string[][] }) {
  return (
    <ol className="pl-steps" aria-label="Các bước khai báo">
      {GUIDED_STEPS.map((t, i) => {
        const ok = issues[i].length === 0;
        return <li key={t} className={`${step === i ? "on" : ""} ${ok ? "ok" : ""}`}>
          <button type="button" aria-current={step === i ? "step" : undefined} onClick={() => setStep(i)}>
            <span className="pl-step-n">{ok && step !== i ? <Icon name="check" size={14} /> : i + 1}</span>
            <span>{t}</span>
          </button>
        </li>;
      })}
    </ol>
  );
}

export function GuidedStep({ step, ...p }: P & { step: number }) {
  if (step === 0) return <StepSystem {...p} />;
  if (step === 1) return <StepConnect {...p} />;
  if (step === 2) return <StepMapping {...p} />;
  return <StepRules {...p} />;
}

// ---------------- 1. Hệ thống ngoài ----------------
function StepSystem({ f, set, opts, saved }: P) {
  return (
    <div className="pl-sec">
      <div className="pl-grid">
        <Fld label="Tên plugin" htmlFor="pg-name" required
          hint={f.code ? <>Mã dùng trong hệ thống: <span className="mono">{f.code}</span>{saved ? "" : " (tự sinh từ tên)"}</> : "Ví dụ: Lịch công tác, Công việc ServiceDesk."}>
          <input id="pg-name" className="input" value={f.name} placeholder="vd: Lịch công tác"
            onChange={(e) => { const v = e.target.value; set((x) => ({ ...x, name: v, code: saved || (x.code && x.code !== codeOf(x.name)) ? x.code : codeOf(v) })); }} />
        </Fld>
        <Fld label="Mô tả ngắn" htmlFor="pg-desc" hint="Không bắt buộc.">
          <input id="pg-desc" className="input" value={f.description} placeholder="vd: Lịch công tác lấy từ hệ thống lịch nội bộ"
            onChange={(e) => set((x) => ({ ...x, description: e.target.value }))} />
        </Fld>
      </div>

      <h4>Hệ thống ngoài chứa loại dữ liệu nào?</h4>
      <div className="pl-source" role="radiogroup" aria-label="Loại dữ liệu">
        {opts.data_types.map((d) => (
          <label key={d.code} className={`pl-source-opt ${f.data_type === d.code ? "on" : ""} ${saved && f.data_type !== d.code ? "off" : ""}`}>
            <input type="radio" name="pg-dtype" checked={f.data_type === d.code} disabled={saved}
              onChange={() => set((x) => ({ ...x, data_type: d.code }))} />
            <span><b>{d.name}</b><small>{d.description}</small>
              <small className="muted">Gồm: {d.fields.map((x) => x.label).join(", ")}</small></span>
          </label>))}
      </div>
      <p className="small muted">{saved ? "Plugin đã lưu không đổi được loại dữ liệu; muốn đổi hãy tạo plugin mới." : "Chưa có loại phù hợp? Tạo ở mục Loại dữ liệu chuẩn trên trang danh sách plugin."}</p>

      <h4>Ứng dụng nhận dữ liệu bằng cách nào?</h4>
      <div className="pl-source" role="radiogroup" aria-label="Cách nhận dữ liệu">
        {[["api", "Ứng dụng hỏi hệ thống ngoài", "Mỗi lần kiểm tra hồ sơ, ứng dụng gọi API của hệ thống ngoài theo nhân viên và khoảng ngày. Phù hợp với đa số hệ thống có API tra cứu."],
          ["webhook", "Hệ thống ngoài tự gửi khi có thay đổi", "Hệ thống ngoài gửi sự kiện (webhook) mỗi khi dữ liệu đổi; ứng dụng giữ bản sao để kiểm tra. Cần hệ thống ngoài hỗ trợ gửi webhook."]].map(([k, t, h]) => (
          <label key={k} className={`pl-source-opt ${f.data_source === k ? "on" : ""}`}>
            <input type="radio" name="pg-source" checked={f.data_source === k}
              onChange={() => set((x) => ({ ...x, data_source: k, webhook: k === "webhook" ? { ...x.webhook, enabled: true } : x.webhook }))} />
            <span><b>{t}</b><small>{h}</small></span>
          </label>))}
      </div>

      <div className="pl-grid">
        <Fld label="Hệ thống ngoài nhận biết nhân viên bằng" required hint="Giá trị này của nhân viên được gửi sang hệ thống ngoài và dùng để đối chiếu bản ghi đúng người.">
          <Select value={f.user_field} ariaLabel="Hệ thống ngoài nhận biết nhân viên bằng" placeholder="Chọn"
            options={opts.user_fields.map((u) => ({ value: u.key, label: u.label }))} onChange={(e) => set((x) => ({ ...x, user_field: e.target.value }))} />
        </Fld>
      </div>
    </div>
  );
}

// ---------------- 2. Kết nối và dữ liệu mẫu ----------------

function ConnectionFields({ f, set, opts }: P) {
  const [newSecret, setNewSecret] = useState<{ label: string; value: string } | null>(null);
  const [created, setCreated] = useState<{ name: string; label: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const host = opts.hosts.find((h) => h.id === f.host);
  const secrets = [...opts.secrets, ...created.filter((c) => !opts.secrets.some((s) => s.name === c.name))];
  const others = f.params.filter((p) => !Object.values(TOKENS).includes(p.v as any));
  async function createSecret() {
    if (!newSecret) return;
    const base = (f.code || "PLUGIN").toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    let name = `${base}_KHOA`.slice(0, 60), n = 2;
    while (secrets.some((s) => s.name === name)) name = `${base}_KHOA_${n++}`.slice(0, 60);
    setBusy(true); setErr("");
    try {
      await post("/api/admin/plugin-secrets", { name, label: newSecret.label.trim() || `Khóa ${f.name || f.code}`, value: newSecret.value });
      setCreated((c) => [...c, { name, label: newSecret.label.trim() || `Khóa ${f.name || f.code}` }]);
      set((x) => ({ ...x, secret_source: "vault", secret_ref: name, secret_env: "" }));
      setNewSecret(null);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  return (
    <>
      <div className="pl-grid">
        <Fld label="Máy chủ" required hint={host ? <>Địa chỉ: <span className="mono">{host.base_url}</span></> : "Danh sách máy chủ được phép do quản trị hạ tầng cấu hình."}>
          <Select value={f.host} ariaLabel="Máy chủ" placeholder={opts.hosts.length ? "Chọn máy chủ" : "Hạ tầng chưa cấu hình máy chủ nào"}
            options={opts.hosts.map((h) => ({ value: h.id, label: `${h.id} — ${h.base_url}` }))} onChange={(e) => set((x) => ({ ...x, host: e.target.value }))} />
        </Fld>
        <Fld label="Đường dẫn API" htmlFor="pg-path" required hint={host && f.path ? <>Sẽ gọi: <span className="mono">{host.base_url}{f.path}</span></> : "Lấy trong tài liệu API của hệ thống ngoài, bắt đầu bằng “/”."}>
          <input id="pg-path" className="input mono" value={f.path} placeholder="vd: /api/v1/business-trips" onChange={(e) => set((x) => ({ ...x, path: e.target.value.trim() }))} />
        </Fld>
        <Fld label="Cách gọi" hint="Theo tài liệu API: GET gửi tham số trên địa chỉ, POST gửi trong thân JSON.">
          <div className="segmented two" role="radiogroup" aria-label="Cách gọi">
            {["GET", "POST"].map((m) => <button key={m} type="button" role="radio" aria-checked={f.method === m} className={f.method === m ? "on" : ""}
              onClick={() => set((x) => ({ ...x, method: m }))}>{m}</button>)}
          </div>
        </Fld>
        <Fld label="Khóa truy cập">
          <div className="segmented" role="radiogroup" aria-label="Khóa truy cập">
            {[["none", "Không cần"], ["bearer", "Mã truy cập"], ["header", "Khóa trong header"]].map(([k, t]) => <button key={k} type="button" role="radio"
              aria-checked={f.auth_type === k} className={f.auth_type === k ? "on" : ""} onClick={() => set((x) => ({ ...x, auth_type: k }))}>{t}</button>)}
          </div>
        </Fld>
        {f.auth_type === "header" && <Fld label="Tên header chứa khóa" htmlFor="pg-header" required hint="Theo tài liệu API, thường là X-API-Key.">
          <input id="pg-header" className="input mono" value={f.auth_header} placeholder="X-API-Key" onChange={(e) => set((x) => ({ ...x, auth_header: e.target.value }))} />
        </Fld>}
        {f.auth_type !== "none" && (f.secret_source === "env" && f.secret_env
          ? <Fld label="Khóa" wide><p className="small">Đang dùng biến môi trường máy chủ <span className="mono">{f.secret_env}</span>. Đổi sang kho bí mật ở chế độ chi tiết.</p></Fld>
          : <Fld label="Khóa" required wide hint="Giá trị khóa được mã hóa trong kho bí mật và không hiện lại.">
            {newSecret ? <div className="pl-grid">
              <input className="input" aria-label="Tên gợi nhớ của khóa" value={newSecret.label} placeholder={`vd: Khóa ${f.name || "hệ thống ngoài"}`}
                onChange={(e) => setNewSecret({ ...newSecret, label: e.target.value })} />
              <div className="pl-inline">
                <input className="input mono" type="password" autoComplete="new-password" aria-label="Giá trị khóa" placeholder="Dán khóa do hệ thống ngoài cấp"
                  value={newSecret.value} onChange={(e) => setNewSecret({ ...newSecret, value: e.target.value })} />
                <button type="button" className="btn sm primary" disabled={busy || !newSecret.value} onClick={createSecret}>{busy ? <span className="spinner" /> : <Icon name="check" size={16} />} Lưu khóa</button>
                <button type="button" className="btn sm ghost" onClick={() => setNewSecret(null)}>Hủy</button>
              </div>
            </div> : <div className="pl-inline">
              <Select value={f.secret_ref} ariaLabel="Khóa trong kho bí mật" placeholder={secrets.length ? "Chọn khóa đã lưu" : "Kho chưa có khóa nào"}
                options={secrets.map((x) => ({ value: x.name, label: x.label }))} onChange={(e) => set((x) => ({ ...x, secret_source: "vault", secret_ref: e.target.value, secret_env: "" }))} />
              <button type="button" className="btn sm" onClick={() => setNewSecret({ label: "", value: "" })}><Icon name="plus" size={16} /> Thêm khóa mới</button>
            </div>}
            {err && <span className="af-err">{err}</span>}
          </Fld>)}
      </div>
      <div className="af">
        <span className="af-label">Hệ thống ngoài nhận tham số tên gì?</span>
        <span className="af-hint">Nhập đúng tên tham số trong tài liệu API. Ứng dụng tự điền giá trị khi gọi; ngày gửi theo dạng năm-tháng-ngày.</span>
        <div className="pl-params">
          {([["employee", "Nhân viên", true, "vd: emp, assignee"], ["from", "Từ ngày", false, "vd: from, dueFrom"], ["to", "Đến ngày", false, "vd: to, dueTo"]] as const).map(([t, lb, req, ph]) => (
            <label key={t} className="pl-param">
              <span>{lb}{req && <span className="req-star"> *</span>}</span>
              <input className="input mono" aria-label={`Tên tham số ${lower(lb)}`} value={tokenParam(f, TOKENS[t])} placeholder={ph}
                onChange={(e) => set((x) => setTokenParam(x, TOKENS[t], e.target.value))} />
            </label>))}
        </div>
        {others.length > 0 && <span className="af-hint">Còn {others.length} tham số khác ({others.map((p) => p.k).join(", ")}); sửa ở chế độ chi tiết.</span>}
      </div>
    </>
  );
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function ProbeCard({ f, set, dtype, probe, setProbe, toDef }: P) {
  const webhook = f.data_source === "webhook";
  const today = new Date();
  const [user, setUser] = useState(probe?.user?.username ?? "");
  const [from, setFrom] = useState(iso(today));
  const [to, setTo] = useState(iso(new Date(today.getTime() + 60 * 864e5)));
  const [sample, setSample] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  async function run(itemsPath?: string) {
    setBusy(true); setNote("");
    const def = toDef();
    if (itemsPath !== undefined) {
      if (webhook && sample) def.webhook = { ...(def.webhook ?? {}), items_path: itemsPath };
      else def.endpoint = { ...(def.endpoint ?? {}), items_path: itemsPath };
    }
    try {
      const r = await post<Probe>("/api/admin/plugins/probe", webhook && sample.trim()
        ? { definition: def, sample: sample.trim() } : { definition: def, user: user.trim(), from_date: from, to_date: to });
      setProbe(r);
      if (r.ok) {
        const withItems = (y: Form): Form => r.items_path == null ? y
          : r.source === "sample" && webhook ? { ...y, webhook: { ...y.webhook, items_path: r.items_path } } : { ...y, items_path: r.items_path };
        const n = applySuggestions(withItems(f), r).n;
        set((x) => applySuggestions(withItems(x), r).form);
        setNote(n ? `Đã tự ghép ${n} trường theo tên và kiểu dữ liệu; kiểm tra lại ở bước Ghép trường.` : "");
      }
    } catch (e: any) { setProbe({ ok: false, errors: [e.message] }); } finally { setBusy(false); }
  }
  const cols = (probe?.fields ?? []).filter((x) => x.kind !== "empty").slice(0, 6);
  return (
    <div className="sub-card">
      <h4>Lấy dữ liệu mẫu</h4>
      <p className="small muted">{webhook
        ? "Dán một sự kiện mẫu (JSON) mà hệ thống ngoài sẽ gửi, lấy trong tài liệu webhook của họ. Ứng dụng tìm các trường để bạn ghép ở bước sau."
        : "Gọi thử API với một nhân viên để xem hệ thống ngoài trả về những trường nào. Không ghi gì vào hồ sơ, không cần lưu trước."}</p>
      {webhook ? <textarea className="input mono" rows={6} aria-label="Sự kiện mẫu (JSON)" value={sample} placeholder={'{"type": "trip.updated", "data": {"TripId": "LCT-01", ...}}'}
        onChange={(e) => setSample(e.target.value)} />
        : <div className="pl-grid three">
          <Fld label="Nhân viên (tên đăng nhập)" htmlFor="pg-p-user"><input id="pg-p-user" className="input" value={user} placeholder="vd: nv.an" onChange={(e) => setUser(e.target.value)} /></Fld>
          <Fld label="Từ ngày"><DateField value={from} onChange={(e) => setFrom(e.target.value)} /></Fld>
          <Fld label="Đến ngày"><DateField value={to} onChange={(e) => setTo(e.target.value)} /></Fld>
        </div>}
      <div className="pl-row">
        <button type="button" className="btn" disabled={busy || (webhook ? !sample.trim() : !user.trim())} onClick={() => run()}>
          {busy ? <span className="spinner" /> : <Icon name="play" />} {webhook ? "Phân tích dữ liệu mẫu" : "Lấy dữ liệu mẫu"}</button>
        {probe?.ok && probe.at && <span className="small muted">{probe.source === "sample" ? "Từ dữ liệu dán vào" : `Nhân viên ${probe.user?.name ?? ""}`}</span>}
      </div>
      {probe && !probe.ok && <div className="banner err pl-mt" role="alert"><Icon name="alert" /><div>
        {probe.error ? probe.error.message : <><b>Chưa lấy được mẫu:</b><ul className="pl-ul">{(probe.errors ?? []).map((e, i) => <li key={i}>{e}</li>)}</ul></>}</div></div>}
      {probe?.ok && <div className="pl-result fade-in">
        <div className="stat-line"><Icon name="db" size={16} /><span>
          {probe.record_count ? <>Tìm thấy <b>{probe.record_count}</b> bản ghi{probe.items_path ? <> ở <span className="mono">{probe.items_path}</span></> : ""}, <b>{probe.fields?.length ?? 0}</b> trường.</>
            : <>Không có bản ghi nào trong khoảng ngày đã chọn; thử nhân viên hoặc khoảng ngày khác để thấy các trường.</>}</span></div>
        {(probe.list_paths?.length ?? 0) > 1 && <Fld label="Danh sách bản ghi nằm ở" hint="Ứng dụng chọn vị trí có nhiều bản ghi nhất; đổi nếu chưa đúng.">
          <Select value={probe.items_path ?? ""} ariaLabel="Danh sách bản ghi nằm ở" options={probe.list_paths!.map((x) => ({ value: x.path, label: `${x.path || "(gốc)"} — ${x.count} bản ghi` }))}
            onChange={(e) => run(e.target.value)} />
        </Fld>}
        {note && <div className="callout info pl-mt"><Icon name="check" size={16} /><span>{note}</span></div>}
        {cols.length > 0 && (probe.sample?.length ?? 0) > 0 && <div className="table-wrap pl-mt"><table className="table small">
          <thead><tr>{cols.map((c) => <th key={c.path} className="mono">{c.path}</th>)}</tr></thead>
          <tbody>{(probe.sample ?? []).map((r, i) => <tr key={i}>{cols.map((c) => <td key={c.path}>{showVal(pick(r, c.path))}</td>)}</tr>)}</tbody>
        </table></div>}
        {dtype === null && <p className="small muted">Chọn loại dữ liệu ở bước 1 để ứng dụng gợi ý cách ghép trường.</p>}
      </div>}
    </div>
  );
}

function pick(obj: any, path: string): any {
  let cur: any[] = [obj]; let many = false;
  for (const part of path.split(".")) {
    const arr = part.endsWith("[]"), k = arr ? part.slice(0, -2) : part;
    const nxt: any[] = [];
    for (const c of cur) { const v = c && typeof c === "object" ? c[k] : undefined; if (arr) { many = true; if (Array.isArray(v)) nxt.push(...v); } else nxt.push(v); }
    cur = nxt;
  }
  return many ? cur : cur[0];
}
function showVal(v: any): string {
  if (v === null || v === undefined || v === "") return "—";
  if (Array.isArray(v)) return v.map(showVal).join(", ");
  if (typeof v === "object") return JSON.stringify(v);
  const s = String(v);
  return s.length > 60 ? s.slice(0, 57) + "…" : s;
}

function StepConnect(p: P) {
  const webhook = p.f.data_source === "webhook";
  return (
    <div className="pl-sec">
      {webhook ? <>
        <div className="sick-note"><Icon name="info" size={16} /><span>Sau khi bấm <b>Lưu nháp</b>, khối <b>Webhook</b> bên dưới hiện địa chỉ nhận và cho tạo khóa ký.
          Gửi hai thông tin này cho đơn vị quản lý hệ thống ngoài để họ cấu hình gửi sự kiện.</span></div>
        <ProbeCard {...p} />
        <details className="soft">
          <summary>Kết nối API để đối soát khi nghi mất sự kiện (không bắt buộc)</summary>
          <div className="pl-sec pl-mt"><ConnectionFields {...p} /></div>
        </details>
      </> : <>
        <ConnectionFields {...p} />
        <ProbeCard {...p} />
      </>}
    </div>
  );
}

// ---------------- 3. Ghép trường ----------------
const KIND_TEXT: Record<string, string> = { text: "văn bản", date: "ngày", number: "số", bool: "đúng/sai", list: "danh sách", empty: "trống" };
function compatible(fd: DtField, k: string) {
  if (fd.type === "date") return k === "date";
  if (fd.type === "list") return k === "list" || k === "text";
  if (fd.type === "enum") return k === "text" || k === "number" || k === "bool";
  return k === "text" || k === "number" || k === "date";
}
function humanize(path: string) {
  const last = path.split(".").pop()!.replace("[]", "");
  const s = last.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function MapCell({ fd, f, set, probe }: { fd: DtField; f: Form; set: SetForm; probe: Probe | null }) {
  const cur = f.field_mapping[fd.key] ?? "";
  const fields = probe?.ok ? probe.fields ?? [] : [];
  const known = fields.some((x) => x.path === cur);
  const [manual, setManual] = useState(!!cur && !known && fields.length > 0);
  const setFm = (v: string) => set((x) => ({ ...x, field_mapping: { ...x.field_mapping, [fd.key]: v } }));
  if (!fields.length || manual) return (
    <div className="pl-inline">
      <input className={`input mono ${fd.required && !cur.trim() ? "pl-missing" : ""}`} aria-label={`Trường bên ngoài cho ${fd.label}`} value={cur}
        placeholder={fd.type === "list" ? "vd: Members[].EmpCode" : "vd: FullName"} onChange={(e) => setFm(e.target.value.trim())} />
      {fields.length > 0 && <button type="button" className="btn sm ghost" onClick={() => setManual(false)}>Chọn từ mẫu</button>}
    </div>);
  const ok = fields.filter((x) => compatible(fd, x.kind)), rest = fields.filter((x) => !compatible(fd, x.kind));
  const opt = (x: ProbeField, g: string): SelectOpt => ({ value: x.path, label: `${x.path}${x.example !== null && x.example !== undefined ? ` — vd: ${showVal(x.example)}` : ""}`, group: g });
  const options: SelectOpt[] = [{ value: "", label: "— Không dùng —" }, ...ok.map((x) => opt(x, "Phù hợp kiểu dữ liệu")), ...rest.map((x) => opt(x, `Khác kiểu (cần ${fd.type === "date" ? "ngày" : fd.type === "list" ? "danh sách" : "văn bản"})`)),
    ...(cur && !known ? [{ value: cur, label: `${cur} (không thấy trong mẫu)` }] : [])];
  return (
    <div className="pl-inline">
      <Select value={cur} ariaLabel={`Trường bên ngoài cho ${fd.label}`} placeholder={fd.required ? "Chọn (bắt buộc)" : "Chọn"} options={options} onChange={(e) => setFm(e.target.value)} />
      <button type="button" className="btn sm ghost" title="Nhập đường dẫn trường bằng tay" onClick={() => setManual(true)}><Icon name="edit" size={16} /></button>
    </div>);
}

function ValueMap({ fd, f, set, probe }: { fd: DtField; f: Form; set: SetForm; probe: Probe | null }) {
  const path = f.field_mapping[fd.key];
  const seen = probe?.ok ? (probe.fields ?? []).find((x) => x.path === path)?.values.map((v) => v.value) ?? [] : [];
  const rows = f.value_mapping[fd.key] ?? [];
  const exts = [...new Set([...seen, ...rows.map((r) => r.ext).filter(Boolean)])];
  const std = Object.entries(fd.enum ?? {}).map(([k, l]) => ({ value: k, label: l }));
  const setRow = (ext: string, v: string) => set((x) => {
    const cur = x.value_mapping[fd.key] ?? [];
    const has = cur.some((r) => r.ext === ext);
    const next = v ? (has ? cur.map((r) => (r.ext === ext ? { ...r, std: v } : r)) : [...cur, { ext, std: v }]) : cur.filter((r) => r.ext !== ext);
    return { ...x, value_mapping: { ...x.value_mapping, [fd.key]: next } };
  });
  const [add, setAdd] = useState("");
  const stdKeys = new Set(Object.keys(fd.enum ?? {}));
  return (
    <div className="pl-values">
      <span className="small muted">Giá trị bên hệ thống ngoài tương ứng với giá trị nào của ứng dụng:</span>
      {exts.length === 0 && <span className="small muted">Chưa thấy giá trị nào trong mẫu. Nhập giá trị bên ngoài để ghép.</span>}
      {exts.map((ext) => {
        const r = rows.find((x) => x.ext === ext);
        const same = !r && stdKeys.has(ext);
        return <div className="pl-value-row" key={ext}>
          <span className="mono">{ext}</span><Icon name="arrow" size={14} />
          <Select value={r?.std ?? (same ? ext : "")} ariaLabel={`Giá trị ứng dụng cho ${ext}`} placeholder="Chưa ghép" options={std} size="sm" onChange={(e) => setRow(ext, e.target.value)} />
          {!r && !same && <span className="chip chip-warn">Chưa ghép</span>}
        </div>;
      })}
      <div className="pl-inline pl-add-value">
        <input className="input mono" aria-label={`Thêm giá trị bên ngoài cho ${fd.label}`} value={add} placeholder="Thêm giá trị bên ngoài, vd: Approved" onChange={(e) => setAdd(e.target.value)} />
        <button type="button" className="btn sm" disabled={!add.trim() || exts.includes(add.trim())} onClick={() => { const v = add.trim(); setAdd(""); set((x) => ({ ...x, value_mapping: { ...x.value_mapping, [fd.key]: [...(x.value_mapping[fd.key] ?? []), { ext: v, std: "" }] } })); }}>
          <Icon name="plus" size={16} /> Thêm</button>
      </div>
    </div>
  );
}

function StepMapping({ f, set, dtype, probe }: P) {
  if (!dtype) return <p className="muted">Chọn loại dữ liệu ở bước 1 trước.</p>;
  const fields = probe?.ok ? probe.fields ?? [] : [];
  const used = new Set(Object.values(f.field_mapping).filter(Boolean));
  const unused = fields.filter((x) => !used.has(x.path) && x.kind !== "empty");
  const sample = probe?.ok ? probe.sample?.[0] : undefined;
  function addExtra(x: ProbeField) {
    set((y) => {
      const taken = new Set([...dtype!.fields.map((d) => d.key), ...y.extra_fields.map((e) => e.key)]);
      let key = slug(humanize(x.path)) || "truong", n = 2;
      if (key.length < 2) key = `t_${key}`;
      while (taken.has(key)) key = `${slug(humanize(x.path))}_${n++}`;
      const isEnum = x.kind === "text" && x.distinct > 0 && x.distinct <= 8 && x.present > x.distinct;
      const type: FieldType = x.kind === "date" ? "date" : x.kind === "list" ? "list" : isEnum ? "enum" : "string";
      const values = isEnum ? x.values.map((v) => ({ key: slug(v.value) || `gt_${slug(String(v.count))}`, label: v.value })) : [];
      return { ...y, extra_fields: [...y.extra_fields, { key, label: humanize(x.path), type, values, autoKey: false, rest: {} }],
        field_mapping: { ...y.field_mapping, [key]: x.path },
        value_mapping: isEnum ? { ...y.value_mapping, [key]: values.map((v) => ({ ext: v.label, std: v.key })) } : y.value_mapping };
    });
  }
  return (
    <div className="pl-sec">
      <p className="small muted">Mỗi dòng là một thông tin ứng dụng cần. Chọn trường tương ứng trong dữ liệu của hệ thống ngoài.
        {!fields.length && <> Bấm <b>Lấy dữ liệu mẫu</b> ở bước 2 để chọn từ danh sách thay vì gõ tên trường.</>}</p>
      {fields.length > 0 && Object.keys(probe?.suggested_mapping ?? {}).length > 0 && <div className="pl-row">
        <button type="button" className="btn sm" onClick={() => set((x) => applySuggestions({ ...x, field_mapping: Object.fromEntries(Object.entries(x.field_mapping)
          .filter(([k]) => !(k in (probe!.suggested_mapping ?? {})))) }, probe!).form)}>
          <Icon name="sparkle" size={16} /> Ghép lại theo gợi ý</button>
        <span className="small muted">Ghép theo tên và kiểu dữ liệu của các trường trong mẫu.</span>
      </div>}
      <div className="table-wrap"><table className="table small pl-table pl-map">
        <thead><tr><th>Thông tin ứng dụng cần</th><th>Lấy từ trường của hệ thống ngoài</th></tr></thead>
        <tbody>{dtype.fields.map((fd) => {
          const path = f.field_mapping[fd.key];
          return [
            <tr key={fd.key}>
              <td><b>{fd.label}</b>{fd.required ? <span className="chip chip-info pl-chip">Bắt buộc</span> : null}{fd.extra && <span className="chip chip-plain pl-chip">Bổ sung</span>}
                {fd.identity && <small>Danh sách nhân viên liên quan; phải chứa giá trị nhận biết nhân viên đã chọn ở bước 1.</small>}
                {fd.type === "date" && <small>Ngày dạng năm-tháng-ngày hoặc ngày/tháng/năm.</small>}</td>
              <td><MapCell key={`${fd.key}-${fields.length}`} fd={fd} f={f} set={set} probe={probe} />
                {sample && path && !fields.some((x) => x.path === path) && <small>Giá trị trong mẫu: {showVal(pick(sample, path))}</small>}</td>
            </tr>,
            fd.type === "enum" && path ? <tr key={`${fd.key}-v`} className="pl-subrow"><td colSpan={2}><ValueMap fd={fd} f={f} set={set} probe={probe} /></td></tr> : null,
          ];
        })}</tbody></table></div>
      {unused.length > 0 && <div className="sub-card">
        <h4>Trường khác có trong dữ liệu mẫu</h4>
        <p className="small muted">Thêm làm trường bổ sung nếu cần dùng để lọc trong quy tắc hoặc cho trợ lý xem, ví dụ đơn vị chủ trì, hình thức.</p>
        <div className="pl-chips">{unused.slice(0, 24).map((x) => <button type="button" key={x.path} className="btn sm" onClick={() => addExtra(x)}
          title={`Kiểu ${KIND_TEXT[x.kind] ?? x.kind}${x.example != null ? `, vd: ${showVal(x.example)}` : ""}`}><Icon name="plus" size={14} /> <span className="mono">{x.path}</span></button>)}</div>
      </div>}
      {f.extra_fields.length > 0 && <p className="small muted">Đổi tên, kiểu hoặc xóa trường bổ sung ở chế độ chi tiết.</p>}
    </div>
  );
}

// ---------------- 4. Quy tắc và trợ lý ----------------
function RuleSentence({ r, i, f, set, opts, dtype, probe }: P & { r: RuleForm; i: number }) {
  const msgRef = useRef<HTMLTextAreaElement>(null);
  const dt = dtype!;
  const fact = f.facts.find((x) => x.key === r.fact);
  const shared = f.rules.filter((x) => x.fact === r.fact).length > 1;
  const proc = opts.procedures.find((p) => p.key === r.procedure);
  const period = proc?.period_label ?? "khoảng thời gian của hồ sơ";
  const simpleOp = r.op === "gte" || r.op === "gt";
  const n = r.op === "gt" ? Number(r.value) + 1 : Number(r.value);
  const upd = (p: Partial<RuleForm>) => set((x) => ({ ...x, rules: x.rules.map((y, j) => (j === i ? { ...y, ...p } : y)) }));
  const updFact = (fn: (fa: FactForm) => FactForm) => set((x) => ({ ...x, facts: x.facts.map((fa) => {
    if (fa.key !== r.fact) return fa;
    const nw = fn(fa);
    const wasAuto = !fa.label || fa.label === factAuto(dt, period, fa.filter.length > 0);
    return wasAuto ? { ...nw, label: factAuto(dt, period, nw.filter.length > 0) } : nw;
  }) }));
  const filterable = dt.fields.filter((x) => x.type === "enum" || x.type === "string");
  const titleKey = dt.title_field || "tieu_de";
  const titles = probe?.ok && f.field_mapping[titleKey] ? (probe.sample ?? []).map((s) => pick(s, f.field_mapping[titleKey])).filter(Boolean).slice(0, 2) : [];
  const preview = r.message.replace(/\{so_luong\}/g, String(titles.length || 2))
    .replace(/\{danh_sach\}/g, titles.length ? titles.map(String).join("; ") : `${dt.name} A; ${dt.name} B`).replace(/\{ten_plugin\}/g, f.name || "plugin");
  const blocking = ["INVALID", "NEEDS_INFO", "NEEDS_REVIEW"].includes(r.level);
  const removeRule = () => set((x) => {
    const rules = x.rules.filter((_, j) => j !== i);
    const facts = rules.some((y) => y.fact === r.fact) ? x.facts : x.facts.filter((fa) => fa.key !== r.fact);
    return { ...x, rules, facts };
  });
  return (
    <div className="sub-card pl-rule">
      <div className="pl-rule-head"><b>Quy tắc {i + 1}</b><span className="grow" />
        <button type="button" className="btn sm danger-outline" onClick={removeRule}><Icon name="trash" size={16} /> Xóa</button></div>
      <div className="pl-sentence">
        <span>Khi kiểm tra</span>
        <Select value={r.procedure} ariaLabel="Thủ tục áp dụng" size="sm" options={opts.procedures.map((x) => ({ value: x.key, label: lower(x.label) }))}
          onChange={(e) => upd({ procedure: e.target.value, exceptions: {} })} />
        <span>, nếu người nộp có</span>
        {simpleOp ? <><span>từ</span><input className="input pl-num" type="number" min={1} aria-label="Số bản ghi tối thiểu" value={Number.isFinite(n) ? n : 1}
          onChange={(e) => upd({ op: "gte", value: String(Math.max(1, Number(e.target.value) || 1)) })} /><span>{lower(dt.name)} trở lên trùng {period}</span></>
          : <span className="chip chip-warn">điều kiện so sánh dạng khác ({r.op} {r.value}); sửa ở chế độ chi tiết</span>}
      </div>
      <div className="pl-filter">
        <span className="af-label">Chỉ tính {lower(dt.name)} thỏa{fact && fact.filter.length > 1 ? " tất cả" : ""}:</span>
        {!fact && <span className="small muted">Dữ kiện “{r.fact}” chưa khai báo; sửa ở chế độ chi tiết.</span>}
        {fact && fact.filter.length === 0 && <span className="small muted">Không lọc, tính mọi {lower(dt.name)}.</span>}
        {fact?.filter.map((c, k) => {
          const fd = dt.fields.find((x) => x.key === c.field);
          const setC = (p: Partial<typeof c>) => updFact((fa) => ({ ...fa, filter: fa.filter.map((y, j) => (j === k ? { ...y, ...p } : y)) }));
          const isEnum = fd?.type === "enum";
          return <div className="pl-cond" key={k}>
            <Select value={c.field} ariaLabel="Trường lọc" placeholder="Chọn thông tin" options={filterable.map((x) => ({ value: x.key, label: x.label }))}
              onChange={(e) => { const nf = dt.fields.find((x) => x.key === e.target.value); setC({ field: e.target.value, op: nf?.type === "enum" ? "in" : "eq", value: [] }); }} />
            <Select value={c.op} ariaLabel="Phép lọc" options={isEnum ? [{ value: "in", label: "là một trong" }, { value: "not_in", label: "không phải" }]
              : [{ value: "eq", label: "bằng" }, { value: "ne", label: "khác" }, { value: "in", label: "là một trong" }, { value: "not_in", label: "không phải" }]}
              onChange={(e) => setC({ op: e.target.value })} />
            <div className="pl-cond-val">{!fd ? <span className="small muted">Chọn thông tin trước.</span> : isEnum
              ? <CheckGroup ariaLabel="Giá trị lọc" options={Object.entries(fd.enum ?? {}).map(([v, l]) => ({ value: v, label: l }))} value={c.value}
                onChange={(v) => setC({ value: v })} />
              : <input className="input" aria-label="Giá trị lọc" value={c.value.join(", ")} placeholder="Nhiều giá trị cách nhau bởi dấu phẩy"
                onChange={(e) => setC({ value: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />}</div>
            <button type="button" className="icon-btn" aria-label="Xóa điều kiện" onClick={() => updFact((fa) => ({ ...fa, filter: fa.filter.filter((_, j) => j !== k) }))}><Icon name="trash" size={16} /></button>
          </div>;
        })}
        {fact && <div><button type="button" className="btn sm" onClick={() => updFact((fa) => ({ ...fa, filter: [...fa.filter, { field: "", op: "in", value: [] }] }))}>
          <Icon name="plus" size={16} /> Thêm điều kiện lọc</button></div>}
        {shared && <span className="af-hint">Điều kiện lọc này dùng chung với quy tắc khác của plugin.</span>}
      </div>
      <div className="pl-grid">
        <Fld label="Thì" hint={blocking ? "Hồ sơ không gửi được cho đến khi xử lý." : "Hồ sơ vẫn gửi được; người nộp và người duyệt cùng thấy lưu ý."}>
          <Select value={r.level} ariaLabel="Kết quả" options={opts.levels.map((l) => ({ value: l.key, label: l.label }))} onChange={(e) => upd({ level: e.target.value })} />
        </Fld>
        {proc && proc.fields.length > 0 && <div className="af wide"><span className="af-label">Không áp dụng khi</span>
          {proc.fields.map((pf) => <div key={pf.key} className="pl-except"><span className="small muted">{pf.label}:</span>
            <CheckGroup ariaLabel={`Không áp dụng theo ${lower(pf.label)}`} value={r.exceptions[pf.key] ?? []}
              onChange={(v) => upd({ exceptions: { ...r.exceptions, [pf.key]: v } })} options={pf.options.map((o) => ({ value: o.key, label: o.label }))} /></div>)}
        </div>}
        <div className="af wide">
          <label className="af-label" htmlFor={`pg-msg-${i}`}>Nội dung hiển thị<span className="req-star"> *</span></label>
          <textarea id={`pg-msg-${i}`} ref={msgRef} className={`input ${!r.message.trim() ? "pl-missing" : ""}`} rows={2} value={r.message} onChange={(e) => upd({ message: e.target.value })} />
          <div className="pl-tokens"><span className="small muted">Chèn:</span>
            {[["{so_luong}", "số lượng"], ["{danh_sach}", "danh sách"], ["{ten_plugin}", "tên plugin"]].map(([t, lb]) => <button key={t} type="button" className="btn sm"
              onMouseDown={(e) => e.preventDefault()} onClick={() => insertToken(msgRef.current, r.message, t, (v) => upd({ message: v }))}>{lb}</button>)}
          </div>
          {r.message.trim() && <span className="af-hint">Xem trước: “{preview}”</span>}
        </div>
      </div>
      <details className="soft">
        <summary>Tùy chọn thêm</summary>
        <div className="pl-grid pl-mt">
          <Fld label="Hiệu lực từ ngày" hint="Bỏ trống: áp dụng ngay khi kích hoạt."><DateField value={r.valid_from} onChange={(e) => upd({ valid_from: e.target.value })} /></Fld>
          <Fld label="Khi không lấy được dữ liệu" hint="Hệ thống ngoài lỗi hoặc dữ liệu chưa đủ để kết luận.">
            <Select value={r.on_unchecked || (blocking ? "review" : "attention")} ariaLabel="Khi không lấy được dữ liệu"
              options={opts.on_unchecked.map((o) => ({ value: o.key, label: o.label }))} onChange={(e) => upd({ on_unchecked: e.target.value === (blocking ? "review" : "attention") ? "" : e.target.value })} />
          </Fld>
        </div>
      </details>
    </div>
  );
}

function StepRules(p: P) {
  const { f, set, dtype, opts } = p;
  if (!dtype) return <p className="muted">Chọn loại dữ liệu ở bước 1 trước.</p>;
  const a = f.agent;
  const setA = (q: Partial<Form["agent"]>) => set((x) => ({ ...x, agent: { ...x.agent, ...q } }));
  const name = lower(dtype.name);
  return (
    <div className="pl-sec">
      <p className="small muted">Quy tắc chạy mỗi khi kiểm tra hồ sơ. Ví dụ: “Khi kiểm tra đơn nghỉ phép, nếu người nộp có từ 1 {name} trở lên trùng khoảng nghỉ thì lưu ý người duyệt”.</p>
      {f.rules.length === 0 && <p className="muted">Chưa có quy tắc.</p>}
      {f.rules.map((r, i) => <RuleSentence key={i} r={r} i={i} {...p} />)}
      <div><button type="button" className="btn" onClick={() => set((x) => addRule(x, dtype, opts))}><Icon name="plus" /> Thêm quy tắc</button></div>

      <h4>Trợ lý</h4>
      <label className="sv-confirm"><input type="checkbox" className="cb" checked={a.enabled} onChange={(e) => {
        const on = e.target.checked;
        setA(on ? { enabled: true, title: a.title || `Xem ${name} của tôi`, description: a.description || `Liệt kê ${name} của chính người dùng trong một khoảng ngày.`,
          examples: a.examples.length ? a.examples : [`${dtype.name} tuần sau của tôi`] } : { enabled: false });
      }} />
        <span><b>Cho nhân viên hỏi trợ lý về {name} của chính mình</b><small>Trợ lý chỉ đọc dữ liệu của người đang hỏi.</small></span></label>
      {a.enabled && <details className="soft">
        <summary>Cách trợ lý giới thiệu thao tác này</summary>
        <div className="pl-grid pl-mt">
          <Fld label="Tên thao tác" htmlFor="pg-ao-title" required><input id="pg-ao-title" className="input" value={a.title} onChange={(e) => setA({ title: e.target.value })} /></Fld>
          <Fld label="Mô tả" htmlFor="pg-ao-desc" required hint="Trợ lý dựa vào mô tả để biết khi nào dùng."><input id="pg-ao-desc" className="input" value={a.description} onChange={(e) => setA({ description: e.target.value })} /></Fld>
        </div>
      </details>}
    </div>
  );
}

