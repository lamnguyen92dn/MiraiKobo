// Mô hình biểu mẫu của trình khai báo plugin ↔ khai báo (definition) mà máy chủ nhận (config/plugin_mau/*.json).
// Người dùng chỉ thao tác trên biểu mẫu; khai báo JSON được dựng lại từ biểu mẫu khi lưu/xuất. Khóa lạ trong khai báo nhập
// từ tệp được giữ nguyên (không mất dữ liệu khi lưu lại).

export type FieldType = "string" | "date" | "enum" | "list";
export interface DtField { key: string; label: string; type: FieldType; required?: boolean; enum?: Record<string, string>; identity?: boolean; extra?: boolean }
export interface DataType { code: string; name: string; description: string; fields: DtField[]; period: Record<string, string>;
  id_field?: string; title_field?: string; builtin?: boolean }
/** Thủ tục mà quy tắc plugin áp dụng được (máy chủ đọc từ sổ đăng ký thủ tục: chức năng mới tự xuất hiện). */
export interface ProcField { key: string; label: string; options: KeyLabel[] }
export interface ProcDesc { key: string; label: string; period_label: string; fields: ProcField[] }
export interface KeyLabel { key: string; label: string }
export interface Options {
  data_types: DataType[]; hosts: { id: string; base_url: string }[]; user_fields: KeyLabel[]; leave_types: KeyLabel[];
  personal_events: KeyLabel[]; levels: KeyLabel[]; message_vars: string[];
  procedures: ProcDesc[]; on_unchecked: KeyLabel[]; secrets: { name: string; label: string }[];
}
/** Khóa ngoại lệ cũ (khai báo trước 01/11/2026) → trường của thủ tục. */
const LEGACY_EX: Record<string, string> = { leave_types: "leave_type", personal_events: "personal_event" };
export function normEx(ex: any): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [k, v] of Object.entries((ex ?? {}) as Record<string, any>)) {
    if (!Array.isArray(v)) continue;
    const key = LEGACY_EX[k] ?? k;
    out[key] = [...new Set([...(out[key] ?? []), ...v.map(String)])];
  }
  return out;
}
const exOut = (ex: Record<string, string[]>) => Object.fromEntries(Object.entries(ex).filter(([, v]) => v.length));
export const BLOCKING = ["INVALID", "NEEDS_INFO", "NEEDS_REVIEW"];
export const LEVEL_TONE: Record<string, string> = { INVALID: "err", NEEDS_INFO: "warn", NEEDS_REVIEW: "warn", APPROVER_ATTENTION: "info" };
export const LEVEL_SHORT: Record<string, string> = { INVALID: "Không hợp lệ", NEEDS_INFO: "Cần bổ sung", NEEDS_REVIEW: "Cần xem xét", APPROVER_ATTENTION: "Lưu ý người duyệt" };
export interface PluginRow { code: string; name: string; data_type: string; status: string; active_version: number | null; latest_version: number | null; updated_at: string }
export interface PluginDetail extends PluginRow {
  definition: Record<string, any>; last_test: { connection?: any; dry_run?: any } | null;
  versions: { version: number; definition_hash: string; activated_by: string | null; activated_at: string; note: string | null }[];
  errors: string[]; definition_hash: string;
  /** Quy tắc kết hợp đang kích hoạt dùng dữ kiện của plugin này. */
  used_by_combined?: { code: string; name: string }[];
}

export const STATUS_TEXT: Record<string, { text: string; tone: string }> = {
  draft: { text: "Nháp", tone: "plain" }, active: { text: "Đang hoạt động", tone: "ok" }, disabled: { text: "Tạm tắt", tone: "warn" },
};
export const AUTH_TEXT: Record<string, string> = { none: "Không xác thực", bearer: "Mã truy cập (Bearer)", header: "Khóa trong header" };
export const FILTER_OPS: { value: string; label: string }[] = [
  { value: "eq", label: "bằng" }, { value: "ne", label: "khác" }, { value: "in", label: "thuộc" }, { value: "not_in", label: "không thuộc" },
];
export const RULE_OPS: { value: string; label: string }[] = [
  { value: "gt", label: "> lớn hơn" }, { value: "gte", label: "≥ lớn hơn hoặc bằng" }, { value: "lt", label: "< nhỏ hơn" },
  { value: "lte", label: "≤ nhỏ hơn hoặc bằng" }, { value: "eq", label: "= bằng" }, { value: "ne", label: "≠ khác" },
];
export const TYPE_TEXT: Record<FieldType, string> = { string: "Văn bản", date: "Ngày", enum: "Liệt kê", list: "Danh sách" };
export const PROCEDURES = [{ value: "leave", label: "Nghỉ phép" }];
export const SOURCE_TEXT: Record<string, { label: string; hint: string }> = {
  api: { label: "Gọi API", hint: "Mỗi lần kiểm tra hồ sơ, ứng dụng gọi API của hệ thống ngoài để lấy dữ liệu mới nhất." },
  webhook: { label: "Webhook", hint: "Hệ thống ngoài chủ động gửi sự kiện khi dữ liệu thay đổi; ứng dụng kiểm tra trên bản sao đã nhận. Kết nối API (nếu có) chỉ dùng để đối soát." },
};
export const WEBHOOK_STATUS: Record<string, { text: string; tone: string }> = {
  processed: { text: "Đã xử lý", tone: "ok" }, partial: { text: "Xử lý một phần", tone: "warn" }, rejected: { text: "Từ chối", tone: "err" },
};
export const KEY_STATE: Record<string, { text: string; tone: string }> = {
  valid: { text: "Đang hiệu lực", tone: "ok" }, pending: { text: "Chưa đến hiệu lực", tone: "info" },
  expired: { text: "Hết hạn", tone: "plain" }, revoked: { text: "Đã thu hồi", tone: "err" },
};
export interface WebhookKey {
  id: string; label: string; fingerprint: string; valid_from: string; valid_until: string | null; status: string; state: string;
  created_by: string | null; created_at: string; revoked_by: string | null; revoked_at: string | null; last_used_at: string | null;
}
/** Ô datetime-local (giờ máy người dùng) ↔ ISO có múi giờ gửi máy chủ. */
export const localToIso = (v: string) => (v ? new Date(v).toISOString() : null);
export function isoToLocal(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso), p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
export const VAR_TEXT: Record<string, string> = { so_luong: "số lượng", danh_sach: "danh sách bản ghi", ten_plugin: "tên plugin" };
// Nhãn dự phòng khi danh mục máy chủ chỉ trả mã loại nghỉ (khớp domain/leave_gate.LEAVE_TYPES).
const LEAVE_FALLBACK: Record<string, string> = {
  ANNUAL: "Nghỉ phép năm", PERSONAL_PAID: "Nghỉ việc riêng hưởng lương", UNPAID: "Nghỉ không hưởng lương", SICK: "Nghỉ ốm",
  CHILD_SICK: "Con ốm", MATERNITY: "Thai sản", ACCIDENT: "Tai nạn", CONFERENCE_STUDY: "Hội nghị, học tập", COMPENSATORY_OFF: "Nghỉ bù",
  WORK_STOPPAGE: "Ngừng việc", PUBLIC_DUTY: "Lao động nghĩa vụ", CONVALESCENCE: "Nghỉ dưỡng",
};
export const leaveLabel = (o: KeyLabel) => (o.label && o.label !== o.key ? o.label : LEAVE_FALLBACK[o.key] ?? o.key);

export interface ParamRow { k: string; v: string }
/** Trường bổ sung của riêng plugin (khai báo extra_fields): thông tin hệ thống ngoài có mà loại dữ liệu chuẩn chưa có.
 * Giá trị liệt kê: mỗi dòng một giá trị chuẩn; mã giá trị (key) giữ nguyên khi đổi tên để dữ kiện đang lọc không bị lệch. */
export interface EnumRow { key: string; label: string }
export interface ExtraField { key: string; label: string; type: FieldType; values: EnumRow[]; autoKey: boolean; rest: Record<string, any> }
export interface ValueRow { ext: string; std: string }
export interface FilterRow { field: string; op: string; value: string[] }
export interface FactForm { key: string; label: string; filter: FilterRow[]; rest: Record<string, any> }
export interface RuleForm {
  code: string; procedure: string; fact: string; op: string; value: string;
  /** Ngoại lệ theo trường của thủ tục: {trường: [giá trị]}. */
  exceptions: Record<string, string[]>;
  level: string; on_unchecked: string; message: string; valid_from: string; rest: Record<string, any>;
}
export interface Form {
  base: Record<string, any>;
  code: string; name: string; description: string; data_type: string;
  host: string; auth_type: string; auth_header: string; secret_env: string; timeout_ms: string;
  /** Nguồn bí mật: "vault" = kho bí mật trên giao diện (secret_ref), "env" = biến môi trường máy chủ (secret_env). */
  secret_source: string; secret_ref: string;
  method: string; path: string; params: ParamRow[]; items_path: string; user_field: string;
  extra_fields: ExtraField[];
  /** Thứ tự ưu tiên khi nhiều plugin cùng loại ghi nhận một bản ghi (số nhỏ hiện lưu ý, plugin sau ghi "cũng ghi nhận trong"). */
  priority: string;
  /** Đối chiếu trùng với plugin khác cùng loại: default = nội dung + thời gian; fields = theo trường chọn; off = không gộp. */
  dedupe_mode: string; dedupe_fields: string[];
  field_mapping: Record<string, string>; value_mapping: Record<string, ValueRow[]>;
  facts: FactForm[];
  agent: { enabled: boolean; title: string; description: string; examples: string[]; rest: Record<string, any> };
  rules: RuleForm[];
  /** Nguồn dữ liệu: "api" (gọi API khi kiểm tra) | "webhook" (bản sao nhận qua webhook; API chỉ để đối soát). */
  data_source: string;
  webhook: WebhookForm;
}
export interface WebhookForm {
  /** Khóa ký không nằm trong khai báo: quản trị tạo ở khối Webhook (API webhook-keys). secret_env của tệp cũ giữ trong rest. */
  enabled: boolean; tolerance_s: string; items_path: string;
  delete_event_types: string[]; ignore_event_types: string[]; rest: Record<string, any>;
}

const str = (v: any) => (v === undefined || v === null ? "" : String(v));
const omit = (o: Record<string, any> | undefined, keys: string[]) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => !keys.includes(k)));

export function emptyRule(fact = ""): RuleForm {
  return { code: "", procedure: "leave", fact, op: "gt", value: "0", exceptions: {}, level: "APPROVER_ATTENTION", on_unchecked: "",
    message: "", valid_from: "", rest: {} };
}

export function toForm(d: Record<string, any>): Form {
  const con = d.connection ?? {}, auth = con.auth ?? {}, ep = d.endpoint ?? {}, ao = d.agent_operation ?? {};
  const wh = d.webhook ?? {};
  const vm: Record<string, ValueRow[]> = {};
  for (const [k, m] of Object.entries((d.value_mapping ?? {}) as Record<string, Record<string, string>>))
    vm[k] = Object.entries(m ?? {}).map(([ext, std]) => ({ ext, std: str(std) }));
  return {
    base: d,
    code: str(d.code), name: str(d.name), description: str(d.description), data_type: str(d.data_type),
    host: str(con.host), auth_type: str(auth.type || "none"), auth_header: str(auth.header), secret_env: str(auth.secret_env),
    secret_source: auth.secret_env && !auth.secret_ref ? "env" : "vault", secret_ref: str(auth.secret_ref),
    timeout_ms: str(con.timeout_ms ?? 5000),
    method: str(ep.method || "GET"), path: str(ep.path),
    params: Object.entries(ep.params ?? {}).map(([k, v]) => ({ k, v: str(v) })), items_path: str(ep.items_path),
    user_field: str(d.identity?.user_field),
    priority: str(d.priority ?? ""), dedupe_mode: str(d.dedupe?.mode || "default"), dedupe_fields: (d.dedupe?.fields ?? []).map(str),
    extra_fields: (Array.isArray(d.extra_fields) ? d.extra_fields : []).map((x: any) => ({
      key: str(x?.key), label: str(x?.label), type: (["string", "date", "enum", "list"].includes(x?.type) ? x.type : "string") as FieldType,
      values: Object.entries((x?.enum ?? {}) as Record<string, string>).map(([key, label]) => ({ key, label: str(label) })),
      autoKey: false, rest: omit(x, ["key", "label", "type", "enum"]) })),
    field_mapping: Object.fromEntries(Object.entries(d.field_mapping ?? {}).map(([k, v]) => [k, str(v)])),
    value_mapping: vm,
    facts: (d.facts ?? []).map((f: any) => ({
      key: str(f.key), label: str(f.label), rest: omit(f, ["key", "label", "filter"]),
      filter: (f.filter ?? []).map((c: any) => ({ field: str(c.field), op: str(c.op || "eq"),
        value: (Array.isArray(c.value) ? c.value : c.value === undefined || c.value === null ? [] : [c.value]).map(str) })),
    })),
    agent: { enabled: !!ao.enabled, title: str(ao.title), description: str(ao.description), examples: (ao.examples ?? []).map(str),
      rest: omit(ao, ["enabled", "title", "description", "examples"]) },
    rules: (d.rules ?? []).map((r: any) => ({
      code: str(r.code), procedure: str(r.procedure || "leave"), fact: str(r.fact), op: str(r.op || "gt"), value: str(r.value),
      exceptions: normEx(r.exceptions), level: str(r.level || "APPROVER_ATTENTION"), on_unchecked: str(r.on_unchecked ?? ""),
      message: str(r.message), valid_from: str(r.valid_from),
      rest: omit(r, ["code", "procedure", "fact", "op", "value", "exceptions", "level", "on_unchecked", "message", "valid_from"]),
    })),
    data_source: str(d.data_source || "api"),
    webhook: { enabled: !!wh.enabled, tolerance_s: str(wh.tolerance_s ?? 300), items_path: str(wh.items_path ?? "data"),
      delete_event_types: (wh.delete_event_types ?? []).map(str), ignore_event_types: (wh.ignore_event_types ?? []).map(str),
      rest: omit(wh, ["enabled", "tolerance_s", "items_path", "delete_event_types", "ignore_event_types"]) },
  };
}

export function newForm(): Form {
  return toForm({ schema_version: "1.0", connection: { auth: { type: "none" }, timeout_ms: 5000 }, endpoint: { method: "GET", params: {} },
    agent_operation: { enabled: false } });
}

/** Tên hiển thị → mã không dấu (chữ thường, số, gạch dưới), vd "Đơn vị chủ trì" → "don_vi_chu_tri". */
export function slug(s: string): string {
  const t = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase()
    .replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return (/^[a-z]/.test(t) ? t : t ? `t_${t}` : "").slice(0, 41);
}
const enumOf = (x: ExtraField) => Object.fromEntries(x.values.filter((v) => v.label.trim()).map((v) => [v.key.trim() || slug(v.label) || v.label.trim(), v.label.trim()]));

/** Loại dữ liệu chuẩn + trường bổ sung của plugin (giống definition.with_extra phía máy chủ). */
export function withExtra(dt: DataType | null | undefined, extra: ExtraField[]): DataType | null {
  if (!dt) return null;
  const seen = new Set(dt.fields.map((x) => x.key));
  const add: DtField[] = [];
  for (const x of extra) {
    const k = x.key.trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    add.push({ key: k, label: x.label.trim() || k, type: x.type, extra: true, ...(x.type === "enum" ? { enum: enumOf(x) } : {}) });
  }
  return add.length ? { ...dt, fields: [...dt.fields, ...add] } : dt;
}

const num = (s: string) => (s.trim() !== "" && Number.isFinite(Number(s)) ? Number(s) : s);

/** Biểu mẫu → khai báo gửi máy chủ. dtype (nếu biết) dùng để chỉ giữ ánh xạ cho trường có trong loại dữ liệu chuẩn hoặc trường bổ sung. */
export function toDefinition(f: Form, dtype?: DataType | null): Record<string, any> {
  const eff = withExtra(dtype, f.extra_fields);
  const fields = eff ? new Map(eff.fields.map((x) => [x.key, x])) : null;
  const auth: Record<string, any> = { ...omit(f.base.connection?.auth, ["type", "header", "secret_env", "secret_ref"]), type: f.auth_type || "none" };
  if (f.auth_type === "header") auth.header = f.auth_header.trim();
  if (f.auth_type === "bearer" || f.auth_type === "header") {
    if (f.secret_source === "env") auth.secret_env = f.secret_env.trim(); else auth.secret_ref = f.secret_ref.trim();
  }
  const fm = Object.fromEntries(Object.entries(f.field_mapping).map(([k, v]) => [k, v.trim()])
    .filter(([k, v]) => v && (!fields || fields.has(k))));
  const vm: Record<string, Record<string, string>> = {};
  for (const [k, rows] of Object.entries(f.value_mapping)) {
    if (fields && fields.get(k)?.type !== "enum") continue;
    const m = Object.fromEntries(rows.filter((r) => r.ext.trim()).map((r) => [r.ext.trim(), r.std]));
    if (Object.keys(m).length) vm[k] = m;
  }
  const out: Record<string, any> = {
    ...f.base,
    schema_version: f.base.schema_version ?? "1.0",
    code: f.code.trim(), name: f.name.trim(), description: f.description.trim(), data_type: f.data_type,
    connection: { ...omit(f.base.connection, ["host", "auth", "timeout_ms"]), host: f.host, auth, timeout_ms: num(f.timeout_ms) },
    endpoint: { ...omit(f.base.endpoint, ["method", "path", "params", "items_path"]), method: f.method, path: f.path.trim(),
      params: Object.fromEntries(f.params.filter((p) => p.k.trim()).map((p) => [p.k.trim(), p.v])), items_path: f.items_path.trim() },
    identity: { ...omit(f.base.identity, ["user_field"]), user_field: f.user_field },
    extra_fields: f.extra_fields.map((x) => ({ ...x.rest, key: x.key.trim(), label: x.label.trim(), type: x.type,
      ...(x.type === "enum" ? { enum: enumOf(x) } : {}) })),
    field_mapping: fm, value_mapping: vm,
    facts: f.facts.map((x) => ({ ...x.rest, key: x.key.trim(), label: x.label.trim(),
      filter: x.filter.map((c) => ({ field: c.field, op: c.op, value: c.op === "in" || c.op === "not_in" ? c.value : c.value[0] ?? "" })) })),
    agent_operation: { ...f.agent.rest, enabled: f.agent.enabled, title: f.agent.title.trim(), description: f.agent.description.trim(),
      examples: f.agent.examples.map((e) => e.trim()).filter(Boolean) },
    rules: f.rules.map((r) => {
      const o: Record<string, any> = { ...r.rest, code: r.code.trim(), procedure: r.procedure, fact: r.fact, op: r.op, value: num(r.value),
        exceptions: exOut(r.exceptions), level: r.level, message: r.message };
      if (r.on_unchecked) o.on_unchecked = r.on_unchecked;
      if (r.valid_from) o.valid_from = r.valid_from;
      return o;
    }),
  };
  // Nguồn dữ liệu và webhook: chỉ ghi khi khai báo gốc đã có hoặc khác mặc định (khai báo cũ dựng lại vẫn giống hệt).
  if ("data_source" in f.base || f.data_source !== "api") out.data_source = f.data_source;
  if ("webhook" in f.base || f.webhook.enabled) {
    const w = f.webhook;
    out.webhook = { ...w.rest, enabled: w.enabled, tolerance_s: num(w.tolerance_s), items_path: w.items_path.trim(),
      delete_event_types: w.delete_event_types.map((x) => x.trim()).filter(Boolean), ignore_event_types: w.ignore_event_types.map((x) => x.trim()).filter(Boolean) };
  }
  // Nguồn webhook không khai báo điểm gọi API: bỏ hẳn kết nối/điểm lấy dữ liệu (máy chủ chỉ kiểm phần này khi có máy chủ hoặc đường dẫn).
  if (f.data_source === "webhook" && !f.host && !f.path.trim()) { delete out.connection; delete out.endpoint; }
  if (!out.description) delete out.description;
  if (f.priority.trim() !== "") out.priority = num(f.priority); else delete out.priority;
  if (f.dedupe_mode !== "default" || "dedupe" in f.base)
    out.dedupe = { ...omit(f.base.dedupe, ["mode", "fields"]), mode: f.dedupe_mode, ...(f.dedupe_mode === "fields" ? { fields: f.dedupe_fields } : {}) };
  if (!out.extra_fields.length && !("extra_fields" in f.base)) delete out.extra_fields;
  if (out.endpoint && !out.endpoint.items_path) delete out.endpoint.items_path;
  return out;
}

/** Chuỗi ổn định (khóa sắp xếp) để so "đã sửa so với bản đã lưu". */
export function stable(v: any): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}`;
  return JSON.stringify(v ?? null);
}

/** Khóa trường chuẩn (mã kỹ thuật) → nhãn; mã dữ kiện → tên dữ kiện. */
export const fieldLabel = (dt: DataType | null | undefined, key: string) => dt?.fields.find((x) => x.key === key)?.label ?? key;
export const enumLabel = (dt: DataType | null | undefined, field: string, v: any) => dt?.fields.find((x) => x.key === field)?.enum?.[String(v)] ?? v;

export function fmtValue(dt: DataType | null | undefined, field: string, v: any): string {
  if (v === null || v === undefined || v === "") return "—";
  const f = dt?.fields.find((x) => x.key === field);
  if (Array.isArray(v)) return v.join(", ");
  if (f?.type === "date") return String(v).slice(0, 10).split("-").reverse().join("/");
  if (f?.type === "enum") return String(f.enum?.[String(v)] ?? v);
  return String(v);
}

export function download(name: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ---------------- Quy tắc kết hợp nhiều plugin (API /api/admin/plugin-rules) ----------------
export interface CombinedOptions {
  plugins: { code: string; name: string; status: string; data_type: string; active_version: number | null;
    facts: Record<string, string>; draft_facts: Record<string, string> }[];
  leave_types: KeyLabel[]; personal_events: KeyLabel[]; message_vars: string[]; max_conditions: number;
  procedures: ProcDesc[]; levels: KeyLabel[]; on_unchecked: KeyLabel[];
}
export interface CombinedRow { code: string; name: string; status: string; active_version: number | null; latest_version: number | null;
  updated_at: string; conditions: { plugin: string; fact: string }[] | null }
export interface CombinedDetail extends CombinedRow {
  definition: Record<string, any>; last_test: { dry_run?: any } | null; errors: string[]; activation_errors: string[]; definition_hash: string;
  versions: { version: number; definition_hash: string; activated_by: string | null; activated_at: string; note: string | null }[];
}
export interface CondForm { plugin: string; fact: string; op: string; value: string; rest: Record<string, any> }
export interface CombinedForm {
  base: Record<string, any>; code: string; name: string; description: string; procedure: string; match: string;
  conditions: CondForm[]; exceptions: Record<string, string[]>; level: string; on_unchecked: string; message: string; valid_from: string;
}
export const MATCH_TEXT: Record<string, string> = { all: "Tất cả điều kiện cùng đạt", any: "Một trong các điều kiện đạt" };

export function toCombinedForm(d: Record<string, any>): CombinedForm {
  return {
    base: d, code: str(d.code), name: str(d.name), description: str(d.description), procedure: str(d.procedure || "leave"),
    match: str(d.match || "all"),
    conditions: (d.conditions ?? []).map((c: any) => ({ plugin: str(c.plugin), fact: str(c.fact), op: str(c.op || "gt"), value: str(c.value ?? "0"),
      rest: omit(c, ["plugin", "fact", "op", "value"]) })),
    exceptions: normEx(d.exceptions), level: str(d.level || "APPROVER_ATTENTION"), on_unchecked: str(d.on_unchecked ?? ""),
    message: str(d.message), valid_from: str(d.valid_from),
  };
}

export function newCombinedForm(): CombinedForm {
  const e = { plugin: "", fact: "", op: "gt", value: "0", rest: {} };
  return { ...toCombinedForm({ schema_version: "1.0" }), conditions: [{ ...e }, { ...e }] };
}

export function toCombinedDef(f: CombinedForm): Record<string, any> {
  const out: Record<string, any> = {
    ...omit(f.base, ["valid_from", "description", "on_unchecked"]), schema_version: f.base.schema_version ?? "1.0",
    code: f.code.trim(), name: f.name.trim(), procedure: f.procedure, match: f.match,
    conditions: f.conditions.map((c) => ({ ...c.rest, plugin: c.plugin, fact: c.fact, op: c.op, value: num(c.value) })),
    exceptions: exOut(f.exceptions), level: f.level, message: f.message,
  };
  if (f.on_unchecked) out.on_unchecked = f.on_unchecked;
  if (f.description.trim()) out.description = f.description.trim();
  if (f.valid_from) out.valid_from = f.valid_from;
  return out;
}
