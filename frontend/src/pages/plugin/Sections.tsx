// Năm phần của trình khai báo plugin. Mỗi phần là biểu mẫu; khai báo JSON được dựng từ biểu mẫu (model.ts).
import { useRef } from "react";
import DateField from "../../components/fields/DateField";
import Select from "../../components/fields/Select";
import Icon from "../../components/Icon";
import {
  AUTH_TEXT, emptyRule, SOURCE_TEXT, FILTER_OPS, LEVEL_SHORT, RULE_OPS, slug, TYPE_TEXT, VAR_TEXT,
  type DataType, type ExtraField, type FactForm, type FieldType, type Form, type Options, type RuleForm,
} from "./model";
import { CheckGroup, Fld, insertToken, RuleOutcome, StringList, TokenButtons } from "./ui";

export type SetForm = (fn: (f: Form) => Form) => void;
interface P { f: Form; set: SetForm; opts: Options; dtype: DataType | null; saved: boolean }

const PLACEHOLDER_TOKENS = [
  { token: "{employee}", title: "Mã định danh nhân viên cần kiểm tra (theo trường định danh đã chọn)" },
  { token: "{from}", title: "Từ ngày (năm-tháng-ngày)" }, { token: "{to}", title: "Đến ngày (năm-tháng-ngày)" },
];

// ---------------- 1. Thông tin chung + kết nối ----------------
export function GeneralSection({ f, set, opts, dtype, saved }: P) {
  const lastParam = useRef<{ i: number; el: HTMLInputElement } | null>(null);
  const host = opts.hosts.find((h) => h.id === f.host);
  const hostOpts = [...opts.hosts.map((h) => ({ value: h.id, label: `${h.id} — ${h.base_url}` })),
    ...(f.host && !host ? [{ value: f.host, label: `${f.host} (không có trong danh sách máy chủ được phép)` }] : [])];
  const setParam = (i: number, k: "k" | "v", v: string) => set((x) => ({ ...x, params: x.params.map((p, j) => (j === i ? { ...p, [k]: v } : p)) }));
  const insert = (t: string) => {
    const lp = lastParam.current;
    if (!lp || !f.params[lp.i]) { set((x) => ({ ...x, params: [...x.params, { k: "", v: t }] })); return; }
    insertToken(lp.el, f.params[lp.i].v, t, (v) => setParam(lp.i, "v", v));
  };
  const opt = f.data_source === "webhook";   // nguồn webhook: kết nối API chỉ để đối soát, không bắt buộc
  const suggestSecret = () => set((x) => ({ ...x, secret_env: `TTHC_PLUGIN_SECRET_${(x.code || "TEN").toUpperCase().replace(/[^A-Z0-9_]/g, "_")}` }));
  return (
    <div className="pl-sec">
      <h4>Thông tin chung</h4>
      <div className="pl-grid">
        <Fld label="Mã plugin" htmlFor="pl-code" required hint={saved ? "Mã không đổi được sau khi đã lưu." : "Chữ thường không dấu, số, gạch dưới (3–34 ký tự), bắt đầu bằng chữ. Không đổi được sau khi lưu."}>
          <input id="pl-code" className="input mono" value={f.code} disabled={saved} placeholder="vd: lich_cong_tac"
            onChange={(e) => set((x) => ({ ...x, code: e.target.value }))} />
        </Fld>
        <Fld label="Tên plugin" htmlFor="pl-name" required>
          <input id="pl-name" className="input" value={f.name} placeholder="vd: Lịch công tác" onChange={(e) => set((x) => ({ ...x, name: e.target.value }))} />
        </Fld>
        <Fld label="Mô tả" htmlFor="pl-desc" wide>
          <textarea id="pl-desc" className="input" rows={2} value={f.description} onChange={(e) => set((x) => ({ ...x, description: e.target.value }))} />
        </Fld>
        <Fld label="Loại dữ liệu chuẩn" required hint={saved ? "Không đổi được loại dữ liệu chuẩn của plugin đã lưu; muốn đổi hãy tạo plugin mới." : dtype?.description}>
          <Select value={f.data_type} disabled={saved} ariaLabel="Loại dữ liệu chuẩn" placeholder="Chọn loại dữ liệu"
            options={opts.data_types.map((d) => ({ value: d.code, label: d.name }))} onChange={(e) => set((x) => ({ ...x, data_type: e.target.value }))} />
        </Fld>
        <Fld label="Trường định danh nhân viên" required hint="Giá trị {employee} là trường này trong hồ sơ nhân sự của nhân viên cần kiểm tra.">
          <Select value={f.user_field} ariaLabel="Trường định danh nhân viên" placeholder="Chọn trường"
            options={opts.user_fields.map((u) => ({ value: u.key, label: u.label }))} onChange={(e) => set((x) => ({ ...x, user_field: e.target.value }))} />
        </Fld>
        <Fld label="Thứ tự ưu tiên" htmlFor="pl-prio" hint="Từ 1 đến 999, bỏ trống = 100. Khi nhiều plugin cùng loại ghi nhận cùng một lịch/việc, plugin số nhỏ hơn hiện lưu ý; plugin còn lại chỉ được ghi “cũng ghi nhận trong”.">
          <input id="pl-prio" className="input" type="number" min={1} max={999} value={f.priority} placeholder="100"
            onChange={(e) => set((x) => ({ ...x, priority: e.target.value }))} />
        </Fld>
      </div>

      <h4>Kết nối {opt && <span className="chip chip-plain">Dùng để đối soát (không bắt buộc)</span>}</h4>
      {opt && <div className="sick-note"><Icon name="info" size={16} /><span>Nguồn dữ liệu là <b>webhook</b>: kiểm tra hồ sơ dùng bản sao nhận qua webhook.
        Kết nối và điểm lấy dữ liệu dưới đây chỉ dùng để đối soát (gọi API bù khi nghi mất sự kiện) — có thể để trống toàn bộ.</span></div>}
      <div className="pl-grid">
        <Fld label="Máy chủ" required={!opt} hint={host ? <>Địa chỉ gốc: <span className="mono">{host.base_url}</span></> : "Chỉ chọn trong danh sách máy chủ được phép do hạ tầng cấu hình."}>
          <Select value={f.host} ariaLabel="Máy chủ" placeholder={opts.hosts.length ? (opt ? "Không dùng" : "Chọn máy chủ") : "Hạ tầng chưa cấu hình máy chủ nào"}
            options={opt && f.host ? [{ value: "", label: "Không dùng (để trống)" }, ...hostOpts] : hostOpts} onChange={(e) => set((x) => ({ ...x, host: e.target.value }))} />
        </Fld>
        <Fld label="Thời gian chờ tối đa (ms)" htmlFor="pl-timeout" hint="Từ 500 đến 15.000 ms.">
          <input id="pl-timeout" className="input" type="number" min={500} max={15000} step={500} value={f.timeout_ms}
            onChange={(e) => set((x) => ({ ...x, timeout_ms: e.target.value }))} />
        </Fld>
        <Fld label="Xác thực" wide>
          <div className="segmented" role="radiogroup" aria-label="Xác thực">
            {Object.entries(AUTH_TEXT).map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={f.auth_type === k}
              className={f.auth_type === k ? "on" : ""} onClick={() => set((x) => ({ ...x, auth_type: k }))}>{t}</button>)}
          </div>
        </Fld>
        {f.auth_type === "header" && <Fld label="Tên header" htmlFor="pl-header" required>
          <input id="pl-header" className="input mono" value={f.auth_header} placeholder="vd: X-API-Key" onChange={(e) => set((x) => ({ ...x, auth_header: e.target.value }))} />
        </Fld>}
        {(f.auth_type === "bearer" || f.auth_type === "header") && <Fld label="Bí mật xác thực" required wide
          hint={f.secret_source === "env" ? "Chỉ nhập TÊN biến; giá trị do quản trị hạ tầng đặt ở môi trường máy chủ."
            : "Giá trị được mã hóa trong kho bí mật, không hiện lại. Tạo, thay giá trị ở thẻ Bí mật kết nối của trang Plugin."}>
          <div className="segmented two" style={{ maxWidth: 380, marginBottom: 8 }} role="radiogroup" aria-label="Nguồn bí mật">
            {[["vault", "Kho bí mật"], ["env", "Biến môi trường máy chủ"]].map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={f.secret_source === k}
              className={f.secret_source === k ? "on" : ""} onClick={() => set((x) => ({ ...x, secret_source: k }))}>{t}</button>)}
          </div>
          {f.secret_source === "env" ? <div className="pl-inline">
            <input id="pl-secret" className="input mono" aria-label="Tên biến bí mật" value={f.secret_env} placeholder="TTHC_PLUGIN_SECRET_..." onChange={(e) => set((x) => ({ ...x, secret_env: e.target.value }))} />
            {!f.secret_env && <button type="button" className="btn sm" onClick={suggestSecret}>Gợi ý tên</button>}
          </div> : <Select value={f.secret_ref} ariaLabel="Bí mật trong kho" placeholder={opts.secrets.length ? "Chọn bí mật" : "Kho chưa có bí mật — tạo ở thẻ Bí mật kết nối"}
            options={[...opts.secrets.map((x) => ({ value: x.name, label: `${x.label} (${x.name})` })),
              ...(f.secret_ref && !opts.secrets.some((x) => x.name === f.secret_ref) ? [{ value: f.secret_ref, label: `${f.secret_ref} (chưa có trong kho)` }] : [])]}
            onChange={(e) => set((x) => ({ ...x, secret_ref: e.target.value }))} />}
        </Fld>}
      </div>

      <h4>Điểm lấy dữ liệu</h4>
      <div className="pl-grid">
        <Fld label="Phương thức">
          <div className="segmented two" role="radiogroup" aria-label="Phương thức">
            {["GET", "POST"].map((m) => <button key={m} type="button" role="radio" aria-checked={f.method === m} className={f.method === m ? "on" : ""}
              onClick={() => set((x) => ({ ...x, method: m }))}>{m}</button>)}
          </div>
        </Fld>
        <Fld label="Đường dẫn" htmlFor="pl-path" required={!opt} hint={host && f.path ? <>Sẽ gọi: <span className="mono">{host.base_url}{f.path}</span></> : "Bắt đầu bằng “/”, không ghi địa chỉ đầy đủ."}>
          <input id="pl-path" className="input mono" value={f.path} placeholder="vd: /api/v1/business-trips" onChange={(e) => set((x) => ({ ...x, path: e.target.value }))} />
        </Fld>
        <Fld label="Đường dẫn tới danh sách bản ghi" htmlFor="pl-items" hint="Vị trí mảng bản ghi trong JSON trả về, vd data.items. Bỏ trống nếu JSON trả về chính là mảng.">
          <input id="pl-items" className="input mono" value={f.items_path} placeholder="vd: data.items" onChange={(e) => set((x) => ({ ...x, items_path: e.target.value }))} />
        </Fld>
      </div>
      <div className="af">
        <span className="af-label">Tham số gửi kèm {f.method === "POST" ? <span className="muted">(gửi trong thân JSON)</span> : <span className="muted">(gửi trên địa chỉ)</span>}</span>
        <div className="table-wrap"><table className="table small pl-table">
          <thead><tr><th>Tên tham số</th><th>Giá trị</th><th className="actions" /></tr></thead>
          <tbody>
            {f.params.length === 0 && <tr><td colSpan={3} className="muted">Chưa có tham số.{(!opt || f.host || f.path) && <> Lời gọi phải truyền {"{employee}"} để hệ thống ngoài chỉ trả dữ liệu của nhân viên cần kiểm tra.</>}</td></tr>}
            {f.params.map((p, i) => <tr key={i}>
              <td><input className="input mono" aria-label={`Tên tham số ${i + 1}`} value={p.k} placeholder="vd: emp" onChange={(e) => setParam(i, "k", e.target.value)} /></td>
              <td><input className="input mono" aria-label={`Giá trị tham số ${i + 1}`} value={p.v} placeholder="vd: {employee}"
                onFocus={(e) => { lastParam.current = { i, el: e.currentTarget }; }} onChange={(e) => setParam(i, "v", e.target.value)} /></td>
              <td className="actions"><button type="button" className="icon-btn" aria-label={`Xóa tham số ${p.k || i + 1}`}
                onClick={() => set((x) => ({ ...x, params: x.params.filter((_, j) => j !== i) }))}><Icon name="trash" size={16} /></button></td>
            </tr>)}
          </tbody></table></div>
        <div className="pl-row">
          <button type="button" className="btn sm" onClick={() => set((x) => ({ ...x, params: [...x.params, { k: "", v: "" }] }))}><Icon name="plus" size={16} /> Thêm tham số</button>
          <TokenButtons label="Chèn vào ô giá trị đang chọn:" tokens={PLACEHOLDER_TOKENS} onInsert={insert} />
        </div>
      </div>
    </div>
  );
}

// ---------------- 2. Nhận dữ liệu chủ động (webhook) ----------------
export function WebhookSection({ f, set }: P) {
  const w = f.webhook;
  const setW = (p: Partial<Form["webhook"]>) => set((x) => ({ ...x, webhook: { ...x.webhook, ...p } }));
  return (
    <div className="pl-sec">
      <h4>Nguồn dữ liệu dùng khi kiểm tra hồ sơ</h4>
      <div className="pl-source" role="radiogroup" aria-label="Nguồn dữ liệu">
        {Object.entries(SOURCE_TEXT).map(([k, t]) => (
          <label key={k} className={`pl-source-opt ${f.data_source === k ? "on" : ""}`}>
            <input type="radio" name="pl-source" checked={f.data_source === k}
              onChange={() => set((x) => ({ ...x, data_source: k, webhook: k === "webhook" ? { ...x.webhook, enabled: true } : x.webhook }))} />
            <span><b>{t.label}</b><small>{t.hint}</small></span>
          </label>))}
      </div>
      <label className="sv-confirm"><input type="checkbox" className="cb" checked={w.enabled} disabled={f.data_source === "webhook" && w.enabled}
        onChange={(e) => setW({ enabled: e.target.checked })} />
        <span><b>Nhận webhook</b><small>{f.data_source === "webhook" ? "Bắt buộc bật khi nguồn dữ liệu là webhook."
          : "Có thể bật cả khi nguồn là gọi API: sự kiện nhận được dùng để làm mới lưu ý của hồ sơ và lưu bản sao."}</small></span></label>
      {w.enabled && <div className="pl-grid fade-in">
        <div className="sick-note wide"><Icon name="key" size={16} /><span>Khóa ký do quản trị <b>tạo ở mục “Khóa ký” của khối Webhook</b> (bên dưới, sau khi lưu nháp);
          một plugin có thể có nhiều khóa, mỗi khóa có thời hạn hoặc vô thời hạn và thu hồi được.</span></div>
        <Fld label="Độ lệch thời gian cho phép (giây)" htmlFor="pl-wh-tol" hint="Từ 60 đến 600 giây (mặc định 300). Sự kiện có dấu thời gian lệch quá mức này bị từ chối để chống phát lại.">
          <input id="pl-wh-tol" className="input" type="number" min={60} max={600} step={30} value={w.tolerance_s} onChange={(e) => setW({ tolerance_s: e.target.value })} />
        </Fld>
        <Fld label="Đường dẫn tới dữ liệu trong sự kiện" htmlFor="pl-wh-items" hint="Mặc định data. Trỏ tới một bản ghi (đối tượng) hoặc danh sách bản ghi; ánh xạ trường ở phần 3 áp lên từng bản ghi.">
          <input id="pl-wh-items" className="input mono" value={w.items_path} placeholder="data" onChange={(e) => setW({ items_path: e.target.value })} />
        </Fld>
        <Fld label="Loại sự kiện xóa" hint="Sự kiện có type thuộc danh sách này xóa bản ghi tương ứng khỏi bản sao.">
          <StringList value={w.delete_event_types} onChange={(v) => setW({ delete_event_types: v })} placeholder="vd: trip.deleted" addText="Thêm loại sự kiện" itemLabel="Loại sự kiện xóa" mono />
        </Fld>
        <Fld label="Loại sự kiện bỏ qua" hint="Nhận và ghi nhật ký nhưng không xử lý (vd ping).">
          <StringList value={w.ignore_event_types} onChange={(v) => setW({ ignore_event_types: v })} placeholder="vd: ping" addText="Thêm loại sự kiện" itemLabel="Loại sự kiện bỏ qua" mono />
        </Fld>
      </div>}
    </div>
  );
}

// ---------------- 3. Ánh xạ trường ----------------
export function MappingSection({ f, set, dtype }: P) {
  if (!dtype) return <p className="muted">Chọn loại dữ liệu chuẩn ở phần Kết nối trước.</p>;
  const std = dtype.fields.filter((x) => !x.extra);
  const enums = dtype.fields.filter((x) => x.type === "enum");
  const setVm = (k: string, rows: Form["value_mapping"][string]) => set((x) => ({ ...x, value_mapping: { ...x.value_mapping, [k]: rows } }));
  const setFm = (k: string, v: string) => set((x) => ({ ...x, field_mapping: { ...x.field_mapping, [k]: v } }));
  const stdKeys = new Set(std.map((x) => x.key));
  const keyProblem = (x: ExtraField, i: number) => {
    const k = x.key.trim();
    if (!k) return "Cần mã trường";
    if (!/^[a-z][a-z0-9_]{1,40}$/.test(k)) return "Mã chỉ gồm chữ thường không dấu, số, gạch dưới; bắt đầu bằng chữ";
    if (stdKeys.has(k)) return "Trùng mã một trường chuẩn";
    if (f.extra_fields.some((y, j) => j !== i && y.key.trim() === k)) return "Trùng mã trường bổ sung khác";
    return "";
  };
  return (
    <div className="pl-sec">
      <p className="small muted">Mỗi dòng là một trường mà ứng dụng cần. Nhập tên trường tương ứng bên hệ thống ngoài (theo JSON trả về).
        Ví dụ ứng dụng cần “Tên”, hệ thống ngoài trả <span className="mono">FullName</span> → nhập <span className="mono">FullName</span>.
        Trường lồng nhau dùng dấu chấm (<span className="mono">Owner.Code</span>); lấy từ từng phần tử của mảng dùng <span className="mono">[]</span> (<span className="mono">Members[].EmpCode</span>).</p>
      <h4>Trường chuẩn của loại dữ liệu “{dtype.name}”</h4>
      <div className="table-wrap"><table className="table small pl-table">
        <thead><tr><th>Trường chuẩn</th><th>Kiểu</th><th>Bắt buộc</th><th>Trường bên hệ thống ngoài</th></tr></thead>
        <tbody>{std.map((fd) => (
          <tr key={fd.key}>
            <td><b>{fd.label}</b>{fd.identity && <small>Danh sách định danh nhân viên; đối chiếu với trường định danh đã chọn</small>}</td>
            <td>{TYPE_TEXT[fd.type] ?? fd.type}</td>
            <td>{fd.required ? <span className="chip chip-info">Bắt buộc</span> : <span className="small muted">Không</span>}</td>
            <td><input className={`input mono ${fd.required && !f.field_mapping[fd.key]?.trim() ? "pl-missing" : ""}`} aria-label={`Trường bên ngoài cho ${fd.label}`}
              value={f.field_mapping[fd.key] ?? ""} placeholder={fd.type === "list" ? "vd: Members[].EmpCode" : "vd: FullName"}
              onChange={(e) => setFm(fd.key, e.target.value)} /></td>
          </tr>))}</tbody></table></div>
      <ExtraFields f={f} set={set} keyProblem={keyProblem} />
      <DedupeBlock f={f} set={set} dtype={dtype} />
      {enums.map((fd) => {
        const rows = f.value_mapping[fd.key] ?? [];
        const stdOpts = Object.entries(fd.enum ?? {}).map(([k, l]) => ({ value: k, label: l }));
        return (
          <div className="sub-card" key={fd.key}>
            <h4>Ánh xạ giá trị: {fd.label}{fd.extra && <span className="chip chip-plain">Trường bổ sung</span>}</h4>
            <p className="small muted">Giá trị bên hệ thống ngoài → giá trị chuẩn. Giá trị chưa ánh xạ sẽ được báo khi kiểm tra kết nối.</p>
            <div className="table-wrap"><table className="table small pl-table">
              <thead><tr><th>Giá trị bên hệ thống ngoài</th><th>Giá trị chuẩn</th><th className="actions" /></tr></thead>
              <tbody>
                {rows.length === 0 && <tr><td colSpan={3} className="muted">Chưa có ánh xạ.</td></tr>}
                {rows.map((r, i) => <tr key={i}>
                  <td><input className="input mono" aria-label={`Giá trị bên ngoài ${i + 1} của ${fd.label}`} value={r.ext} placeholder="vd: Approved"
                    onChange={(e) => setVm(fd.key, rows.map((x, j) => (j === i ? { ...x, ext: e.target.value } : x)))} /></td>
                  <td><Select value={r.std} ariaLabel={`Giá trị chuẩn ${i + 1} của ${fd.label}`} placeholder="Chọn giá trị chuẩn" options={stdOpts}
                    onChange={(e) => setVm(fd.key, rows.map((x, j) => (j === i ? { ...x, std: e.target.value } : x)))} /></td>
                  <td className="actions"><button type="button" className="icon-btn" aria-label="Xóa dòng ánh xạ"
                    onClick={() => setVm(fd.key, rows.filter((_, j) => j !== i))}><Icon name="trash" size={16} /></button></td>
                </tr>)}
              </tbody></table></div>
            <button type="button" className="btn sm" onClick={() => setVm(fd.key, [...rows, { ext: "", std: "" }])}><Icon name="plus" size={16} /> Thêm giá trị</button>
          </div>
        );
      })}
    </div>
  );
}

const DEDUPE_TEXT: Record<string, { label: string; hint: string }> = {
  default: { label: "Mặc định", hint: "Cùng nội dung (tiêu đề, không phân biệt hoa thường, khoảng trắng) và cùng thời gian là một." },
  fields: { label: "Theo trường chọn", hint: "Cùng giá trị ở mọi trường đã chọn là một, ví dụ mã liên thông mà hai hệ thống cùng dùng." },
  off: { label: "Không gộp", hint: "Luôn hiện lưu ý riêng của plugin này, kể cả khi plugin khác đã nêu cùng bản ghi." },
};

/** Đối chiếu trùng với plugin khác cùng loại dữ liệu chuẩn (hai hệ thống cùng chứa một lịch/việc → một lưu ý). */
function DedupeBlock({ f, set, dtype }: { f: Form; set: SetForm; dtype: DataType }) {
  const opts = dtype.fields.map((x) => ({ value: x.key, label: x.label }));
  return (
    <div className="sub-card">
      <h4>Đối chiếu trùng với plugin khác cùng loại</h4>
      <p className="small muted">Khi nhiều plugin “{dtype.name}” cùng chạy cho một thủ tục, cùng một bản ghi có thể có ở nhiều hệ thống.
        Bản ghi được coi là một thì chỉ hiện ở lưu ý của plugin ưu tiên hơn (phần Kết nối → Thứ tự ưu tiên).</p>
      <div className="segmented" style={{ maxWidth: 460 }} role="radiogroup" aria-label="Cách đối chiếu trùng">
        {Object.entries(DEDUPE_TEXT).map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={f.dedupe_mode === k}
          className={f.dedupe_mode === k ? "on" : ""} onClick={() => set((x) => ({ ...x, dedupe_mode: k }))}>{t.label}</button>)}
      </div>
      <p className="small muted">{DEDUPE_TEXT[f.dedupe_mode]?.hint}</p>
      {f.dedupe_mode === "fields" && <CheckGroup ariaLabel="Trường dùng để đối chiếu" options={opts} value={f.dedupe_fields}
        onChange={(v) => set((x) => ({ ...x, dedupe_fields: v }))} />}
    </div>
  );
}

const EXTRA_TYPES: { value: FieldType; label: string }[] = [
  { value: "string", label: TYPE_TEXT.string }, { value: "date", label: TYPE_TEXT.date },
  { value: "enum", label: TYPE_TEXT.enum }, { value: "list", label: TYPE_TEXT.list },
];

/** Trường bổ sung: thêm/sửa/xóa. Đổi mã trường thì ánh xạ và điều kiện lọc đang dùng mã cũ đi theo. */
function ExtraFields({ f, set, keyProblem }: { f: Form; set: SetForm; keyProblem: (x: ExtraField, i: number) => string }) {
  const rename = (x: Form, from: string, to: string): Form => {
    if (!from || from === to) return x;
    const mv = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k === from ? to : k, v]));
    return { ...x, field_mapping: mv(x.field_mapping), value_mapping: mv(x.value_mapping),
      facts: x.facts.map((fa) => ({ ...fa, filter: fa.filter.map((c) => (c.field === from ? { ...c, field: to } : c)) })) };
  };
  const upd = (i: number, p: Partial<ExtraField>) => set((x) => {
    const old = x.extra_fields[i];
    const nw = { ...old, ...p };
    if (p.label !== undefined && old.autoKey) nw.key = slug(p.label);
    if (p.key !== undefined) nw.autoKey = false;
    let out: Form = { ...x, extra_fields: x.extra_fields.map((y, j) => (j === i ? nw : y)) };
    out = rename(out, old.key.trim(), nw.key.trim());
    if (old.type === "enum" && nw.type !== "enum") { const { [nw.key.trim()]: _, ...vm } = out.value_mapping; out = { ...out, value_mapping: vm }; }
    return out;
  });
  const remove = (i: number) => set((x) => {
    const k = x.extra_fields[i].key.trim();
    const { [k]: _a, ...fm } = x.field_mapping; const { [k]: _b, ...vm } = x.value_mapping;
    return { ...x, extra_fields: x.extra_fields.filter((_, j) => j !== i), field_mapping: fm, value_mapping: vm };
  });
  const used = (k: string) => f.facts.some((fa) => fa.filter.some((c) => c.field === k));
  return (
    <div className="sub-card">
      <h4>Trường bổ sung <span className="small muted">(không có trong chuẩn)</span></h4>
      <p className="small muted">Thêm khi hệ thống ngoài có thông tin cần dùng mà loại dữ liệu chuẩn chưa có, ví dụ <i>Đơn vị chủ trì</i>, <i>Hình thức</i> (trực tiếp/trực tuyến).
        Trường bổ sung không bắt buộc; dùng được để lọc ở phần Dữ kiện (kiểu văn bản, liệt kê) và trả về cho trợ lý.
        Nếu mọi plugin cùng loại đều cần trường này, hãy đề nghị bổ sung vào chuẩn.</p>
      {f.extra_fields.length === 0 ? <p className="small muted">Chưa có trường bổ sung.</p> : (
        <div className="table-wrap"><table className="table small pl-table">
          <thead><tr><th>Tên hiển thị</th><th>Mã trường</th><th>Kiểu</th><th>Trường bên hệ thống ngoài</th><th className="actions" /></tr></thead>
          <tbody>{f.extra_fields.map((x, i) => {
            const k = x.key.trim(), prob = keyProblem(x, i);
            return [
              <tr key={`r${i}`}>
                <td><input className={`input ${!x.label.trim() ? "pl-missing" : ""}`} aria-label={`Tên trường bổ sung ${i + 1}`} value={x.label}
                  placeholder="vd: Đơn vị chủ trì" onChange={(e) => upd(i, { label: e.target.value })} /></td>
                <td><input className={`input mono ${prob ? "pl-missing" : ""}`} aria-label={`Mã trường bổ sung ${i + 1}`} value={x.key}
                  placeholder="vd: don_vi_chu_tri" title={prob || undefined} onChange={(e) => upd(i, { key: e.target.value })} />
                  {prob && <small className="af-err">{prob}</small>}</td>
                <td><Select value={x.type} ariaLabel={`Kiểu trường bổ sung ${i + 1}`} options={EXTRA_TYPES}
                  onChange={(e) => upd(i, { type: e.target.value as FieldType })} /></td>
                <td><input className="input mono" aria-label={`Trường bên ngoài cho ${x.label || `trường bổ sung ${i + 1}`}`} value={f.field_mapping[k] ?? ""}
                  disabled={!k} placeholder={x.type === "list" ? "vd: Members[].FullName" : "vd: HostUnit"}
                  onChange={(e) => set((y) => ({ ...y, field_mapping: { ...y.field_mapping, [k]: e.target.value } }))} /></td>
                <td className="actions"><button type="button" className="icon-btn" aria-label={`Xóa trường bổ sung ${x.label || i + 1}`}
                  title={used(k) ? "Đang dùng trong điều kiện lọc của dữ kiện: xóa xong cần sửa dữ kiện" : undefined}
                  onClick={() => remove(i)}><Icon name="trash" size={16} /></button></td>
              </tr>,
              x.type === "enum" && <tr key={`e${i}`} className="pl-subrow"><td colSpan={5}>
                <span className="af-label">Giá trị chuẩn của “{x.label || "trường này"}”</span>
                <div className="pl-list">
                  {x.values.map((v, j) => <div className="pl-inline" key={j}>
                    <input className="input" aria-label={`Giá trị chuẩn ${j + 1} của ${x.label}`} value={v.label} placeholder="vd: Trực tiếp"
                      onChange={(e) => upd(i, { values: x.values.map((y, m) => (m === j ? { ...y, label: e.target.value } : y)) })} />
                    <span className="small muted mono" title="Mã giá trị (dùng trong ánh xạ và điều kiện lọc)">{v.key || slug(v.label) || "—"}</span>
                    <button type="button" className="icon-btn" aria-label={`Xóa giá trị ${v.label || j + 1}`}
                      onClick={() => upd(i, { values: x.values.filter((_, m) => m !== j) })}><Icon name="trash" size={16} /></button>
                  </div>)}
                  {x.values.length === 0 && <span className="small muted">Kiểu liệt kê cần ít nhất một giá trị chuẩn.</span>}
                  <div><button type="button" className="btn sm" onClick={() => upd(i, { values: [...x.values, { key: "", label: "" }] })}>
                    <Icon name="plus" size={16} /> Thêm giá trị chuẩn</button></div>
                </div>
              </td></tr>,
            ];
          })}</tbody></table></div>
      )}
      <div><button type="button" className="btn sm" onClick={() => set((x) => ({ ...x,
        extra_fields: [...x.extra_fields, { key: "", label: "", type: "string", values: [], autoKey: true, rest: {} }] }))}>
        <Icon name="plus" size={16} /> Thêm trường bổ sung</button></div>
    </div>
  );
}

// ---------------- 4. Dữ kiện ----------------
export function FactsSection({ f, set, dtype }: P) {
  if (!dtype) return <p className="muted">Chọn loại dữ liệu chuẩn ở phần Kết nối trước.</p>;
  const filterable = dtype.fields.filter((x) => x.type === "enum" || x.type === "string");
  const label = (k?: string) => dtype.fields.find((x) => x.key === k)?.label ?? k;
  const upd = (i: number, fn: (x: FactForm) => FactForm) => set((x) => {
    const old = x.facts[i], nw = fn(old);
    // Đổi mã dữ kiện thì quy tắc đang dùng mã cũ đi theo.
    const rules = old.key !== nw.key ? x.rules.map((r) => (r.fact === old.key ? { ...r, fact: nw.key } : r)) : x.rules;
    return { ...x, facts: x.facts.map((y, j) => (j === i ? nw : y)), rules };
  });
  return (
    <div className="pl-sec">
      <div className="sick-note"><Icon name="info" size={16} /><span>Dữ kiện = <b>số bản ghi</b> của chính nhân viên có thời gian
        ({label(dtype.period.start)} – {label(dtype.period.end)}) <b>giao với khoảng thời gian của hồ sơ</b> (khoảng nghỉ, thời hạn quyền… tùy thủ tục của quy tắc), sau khi lọc theo các điều kiện bên dưới.
        Quy tắc ở phần 6 so sánh dữ kiện với một số.</span></div>
      {f.facts.length === 0 && <p className="muted">Chưa có dữ kiện.</p>}
      {f.facts.map((fa, i) => (
        <div className="sub-card" key={i}>
          <div className="pl-grid">
            <Fld label="Mã dữ kiện" required hint="Chữ thường không dấu, số, gạch dưới.">
              <input className="input mono" aria-label="Mã dữ kiện" value={fa.key} placeholder="vd: so_lich_cong_tac_trung" onChange={(e) => upd(i, (x) => ({ ...x, key: e.target.value }))} />
            </Fld>
            <Fld label="Tên dữ kiện" required>
              <input className="input" aria-label="Tên dữ kiện" value={fa.label} placeholder="vd: Số lịch công tác trùng khoảng nghỉ" onChange={(e) => upd(i, (x) => ({ ...x, label: e.target.value }))} />
            </Fld>
          </div>
          <span className="af-label">Điều kiện lọc <span className="muted">(tất cả điều kiện cùng thỏa)</span></span>
          {fa.filter.length === 0 && <p className="small muted">Không lọc: đếm mọi bản ghi giao với khoảng nghỉ.</p>}
          {fa.filter.map((c, k) => {
            const fd = dtype.fields.find((x) => x.key === c.field);
            const multi = c.op === "in" || c.op === "not_in";
            const setC = (p: Partial<typeof c>) => upd(i, (x) => ({ ...x, filter: x.filter.map((y, j) => (j === k ? { ...y, ...p } : y)) }));
            const enumOpts = Object.entries(fd?.enum ?? {}).map(([v, l]) => ({ value: v, label: l }));
            return (
              <div className="pl-cond" key={k}>
                <Select value={c.field} ariaLabel="Trường lọc" placeholder="Chọn trường" options={filterable.map((x) => ({ value: x.key, label: x.label }))}
                  onChange={(e) => setC({ field: e.target.value, value: [] })} />
                <Select value={c.op} ariaLabel="Phép lọc" options={FILTER_OPS} onChange={(e) => setC({ op: e.target.value, value: e.target.value === "in" || e.target.value === "not_in" ? c.value : c.value.slice(0, 1) })} />
                <div className="pl-cond-val">
                  {!fd ? <span className="small muted">Chọn trường trước.</span>
                    : fd.type === "enum" ? (multi
                      ? <CheckGroup ariaLabel="Giá trị lọc" options={enumOpts} value={c.value} onChange={(v) => setC({ value: v })} />
                      : <Select value={c.value[0] ?? ""} ariaLabel="Giá trị lọc" placeholder="Chọn giá trị" options={enumOpts} onChange={(e) => setC({ value: [e.target.value] })} />)
                    : <input className="input" aria-label="Giá trị lọc" value={multi ? c.value.join(", ") : c.value[0] ?? ""}
                      placeholder={multi ? "Nhiều giá trị cách nhau bởi dấu phẩy" : "Giá trị"}
                      onChange={(e) => setC({ value: multi ? e.target.value.split(",").map((s) => s.trim()).filter(Boolean) : [e.target.value] })} />}
                </div>
                <button type="button" className="icon-btn" aria-label="Xóa điều kiện" onClick={() => upd(i, (x) => ({ ...x, filter: x.filter.filter((_, j) => j !== k) }))}><Icon name="trash" size={16} /></button>
              </div>
            );
          })}
          <div className="pl-row">
            <button type="button" className="btn sm" onClick={() => upd(i, (x) => ({ ...x, filter: [...x.filter, { field: "", op: "in", value: [] }] }))}><Icon name="plus" size={16} /> Thêm điều kiện</button>
            <span className="grow" />
            <button type="button" className="btn sm danger-outline" onClick={() => set((x) => ({ ...x, facts: x.facts.filter((_, j) => j !== i) }))}><Icon name="trash" size={16} /> Xóa dữ kiện</button>
          </div>
        </div>
      ))}
      <div><button type="button" className="btn" onClick={() => set((x) => ({ ...x, facts: [...x.facts, { key: "", label: "", filter: [], rest: {} }] }))}><Icon name="plus" /> Thêm dữ kiện</button></div>
    </div>
  );
}

// ---------------- 5. Thao tác cho trợ lý ----------------
export function AgentSection({ f, set }: P) {
  const a = f.agent;
  const setA = (p: Partial<Form["agent"]>) => set((x) => ({ ...x, agent: { ...x.agent, ...p } }));
  return (
    <div className="pl-sec">
      <label className="sv-confirm"><input type="checkbox" className="cb" checked={a.enabled} onChange={(e) => setA({ enabled: e.target.checked })} />
        <span><b>Bật thao tác cho trợ lý</b><small>Trợ lý chỉ đọc dữ liệu của chính người hỏi. Khi kích hoạt plugin, mọi nhân viên dùng được thao tác này.</small></span></label>
      {a.enabled && <div className="pl-grid fade-in">
        <Fld label="Tên thao tác" htmlFor="pl-ao-title" required>
          <input id="pl-ao-title" className="input" value={a.title} placeholder="vd: Xem lịch công tác của tôi" onChange={(e) => setA({ title: e.target.value })} />
        </Fld>
        <Fld label="Mô tả" htmlFor="pl-ao-desc" required wide hint="Trợ lý dựa vào mô tả này để biết khi nào dùng thao tác.">
          <textarea id="pl-ao-desc" className="input" rows={2} value={a.description} onChange={(e) => setA({ description: e.target.value })} />
        </Fld>
        <div className="af wide">
          <span className="af-label">Ví dụ câu hỏi</span>
          {a.examples.map((ex, i) => <div className="pl-inline" key={i}>
            <input className="input" aria-label={`Ví dụ ${i + 1}`} value={ex} placeholder="vd: Tuần sau tôi có lịch công tác không?"
              onChange={(e) => setA({ examples: a.examples.map((y, j) => (j === i ? e.target.value : y)) })} />
            <button type="button" className="icon-btn" aria-label="Xóa ví dụ" onClick={() => setA({ examples: a.examples.filter((_, j) => j !== i) })}><Icon name="trash" size={16} /></button>
          </div>)}
          <div><button type="button" className="btn sm" onClick={() => setA({ examples: [...a.examples, ""] })}><Icon name="plus" size={16} /> Thêm ví dụ</button></div>
        </div>
      </div>}
    </div>
  );
}

// ---------------- 6. Quy tắc đi kèm ----------------
function RuleCard({ r, i, f, set, opts }: { r: RuleForm; i: number } & P) {
  const msgRef = useRef<HTMLTextAreaElement>(null);
  const upd = (p: Partial<RuleForm>) => set((x) => ({ ...x, rules: x.rules.map((y, j) => (j === i ? { ...y, ...p } : y)) }));
  const fact = f.facts.find((x) => x.key === r.fact);
  const op = RULE_OPS.find((o) => o.value === r.op)?.label.split(" ")[0] ?? r.op;
  return (
    <div className="sub-card">
      <div className="pl-grid">
        <Fld label="Mã quy tắc" required hint="Chữ thường không dấu, số, gạch dưới.">
          <input className="input mono" aria-label="Mã quy tắc" value={r.code} placeholder="vd: trung_lich_cong_tac" onChange={(e) => upd({ code: e.target.value })} />
        </Fld>
        <Fld label="Thủ tục áp dụng">
          <Select value={r.procedure} ariaLabel="Thủ tục áp dụng" options={opts.procedures.map((x) => ({ value: x.key, label: x.label }))}
            onChange={(e) => upd({ procedure: e.target.value, exceptions: {} })} />
        </Fld>
      </div>
      <span className="af-label">Điều kiện</span>
      <div className="pl-cond">
        <Select value={r.fact} ariaLabel="Dữ kiện" placeholder={f.facts.length ? "Chọn dữ kiện" : "Chưa có dữ kiện (phần 4)"}
          options={f.facts.filter((x) => x.key).map((x) => ({ value: x.key, label: x.label || x.key }))} onChange={(e) => upd({ fact: e.target.value })} />
        <Select value={r.op} ariaLabel="Phép so sánh" options={RULE_OPS} onChange={(e) => upd({ op: e.target.value })} />
        <input className="input" type="number" aria-label="Giá trị so sánh" value={r.value} onChange={(e) => upd({ value: e.target.value })} />
      </div>
      {fact && <p className="small muted">Khi kiểm tra hồ sơ “{opts.procedures.find((x) => x.key === r.procedure)?.label ?? r.procedure}”: nếu “{fact.label || fact.key}” (tính trên {opts.procedures.find((x) => x.key === r.procedure)?.period_label ?? "khoảng thời gian của hồ sơ"}) {op} {r.value || "…"} thì gắn kết quả “{LEVEL_SHORT[r.level] ?? r.level}”, trừ các ngoại lệ dưới đây.</p>}
      <div className="pl-grid">
        <RuleOutcome procs={opts.procedures} procedure={r.procedure} exceptions={r.exceptions} onExceptions={(v) => upd({ exceptions: v })}
          levels={opts.levels} level={r.level} onLevel={(v) => upd({ level: v })} unchecked={r.on_unchecked} onUnchecked={(v) => upd({ on_unchecked: v })}
          uncheckedOpts={opts.on_unchecked} />
        <Fld label="Hiệu lực từ ngày" hint="Bỏ trống: áp dụng ngay khi kích hoạt.">
          <DateField value={r.valid_from} onChange={(e) => upd({ valid_from: e.target.value })} />
        </Fld>
        <div className="af wide">
          <label className="af-label" htmlFor={`pl-msg-${i}`}>Thông điệp <span className="req-star">*</span></label>
          <textarea id={`pl-msg-${i}`} ref={msgRef} className="input" rows={3} value={r.message} onChange={(e) => upd({ message: e.target.value })}
            placeholder="vd: Khoảng nghỉ trùng {so_luong} lịch công tác: {danh_sach}." />
          <TokenButtons label="Chèn biến:" onInsert={(t) => insertToken(msgRef.current, r.message, t, (v) => upd({ message: v }))}
            tokens={(opts.message_vars.length ? opts.message_vars : Object.keys(VAR_TEXT)).map((k) => ({ token: `{${k}}`, title: VAR_TEXT[k] ?? k }))} />
          <span className="af-hint">{Object.entries(VAR_TEXT).map(([k, t]) => `{${k}}: ${t}`).join(" · ")}. Nguồn hiển thị: Bộ cấu hình vận hành của ứng dụng.</span>
        </div>
      </div>
      <div className="pl-row"><span className="grow" />
        <button type="button" className="btn sm danger-outline" onClick={() => set((x) => ({ ...x, rules: x.rules.filter((_, j) => j !== i) }))}><Icon name="trash" size={16} /> Xóa quy tắc</button></div>
    </div>
  );
}

export function RulesSection(p: P) {
  const { f, set } = p;
  return (
    <div className="pl-sec">
      <p className="small muted">Quy tắc chạy khi kiểm tra hồ sơ nghỉ. Kết quả là lưu ý cho người duyệt, không chặn gửi; người nộp và người duyệt cùng thấy.</p>
      {f.rules.length === 0 && <p className="muted">Chưa có quy tắc.</p>}
      {f.rules.map((r, i) => <RuleCard key={i} r={r} i={i} {...p} />)}
      <div><button type="button" className="btn" onClick={() => set((x) => ({ ...x, rules: [...x.rules, emptyRule(x.facts[0]?.key ?? "")] }))}><Icon name="plus" /> Thêm quy tắc</button></div>
    </div>
  );
}
