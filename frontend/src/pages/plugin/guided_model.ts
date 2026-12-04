// Phần thuần (không giao diện) của trình khai báo từng bước: sinh mã từ tên, việc còn thiếu theo bước, tham số chuẩn,
// áp gợi ý của lần lấy dữ liệu mẫu, thêm quy tắc kèm dữ kiện. Tách riêng để kiểm thử đơn vị (tests/plugin_guided.test.ts).
import { emptyRule, slug, type DataType, type FactForm, type Form, type Options, type RuleForm } from "./model.ts";

export interface ProbeField { path: string; kind: string; example: any; values: { value: string; count: number }[]; distinct: number; present: number }
export interface Probe {
  ok: boolean; errors?: string[]; error?: { code: string; message: string }; source?: "api" | "sample";
  list_paths?: { path: string; count: number }[]; items_path?: string | null; record_count?: number; sample?: Record<string, any>[];
  fields?: ProbeField[]; suggested_mapping?: Record<string, string>; suggested_values?: Record<string, Record<string, string>>;
  user?: { username: string; name: string }; at?: string;
}
export const GUIDED_STEPS = ["Hệ thống ngoài", "Kết nối và dữ liệu mẫu", "Ghép trường", "Quy tắc và trợ lý"];
export const TOKENS = { employee: "{employee}", from: "{from}", to: "{to}" } as const;
export const lower = (s?: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : "");

/** Tên plugin → mã (3–34 ký tự, chữ thường không dấu). */
export function codeOf(name: string): string {
  let s = slug(name).slice(0, 34).replace(/_+$/, "");
  if (s && s.length < 3) s = `${s}_plugin`;
  return s;
}

export function stepIssues(f: Form, dtype: DataType | null, saved: boolean): string[][] {
  const s0: string[] = [], s1: string[] = [], s2: string[] = [], s3: string[] = [];
  if (!f.name.trim()) s0.push("Đặt tên plugin");
  else if (!saved && !/^[a-z][a-z0-9_]{2,33}$/.test(f.code)) s0.push("Tên cần có chữ cái để sinh mã plugin");
  if (!f.data_type) s0.push("Chọn loại dữ liệu");
  if (!f.user_field) s0.push("Chọn cách hệ thống ngoài nhận biết nhân viên");
  const api = f.data_source !== "webhook";
  if (api) {
    if (!f.host) s1.push("Chọn máy chủ");
    if (!f.path.trim()) s1.push("Nhập đường dẫn API");
    if ((f.auth_type === "bearer" || f.auth_type === "header") && !(f.secret_source === "env" ? f.secret_env : f.secret_ref)) s1.push("Chọn khóa truy cập");
    if (f.auth_type === "header" && !f.auth_header.trim()) s1.push("Nhập tên header chứa khóa");
    if (!f.params.some((p) => p.v.includes(TOKENS.employee)) && !f.path.includes(TOKENS.employee)) s1.push("Cho biết tham số nhận mã nhân viên");
  }
  if (!dtype) s2.push("Chọn loại dữ liệu ở bước 1");
  else {
    const miss = dtype.fields.filter((x) => x.required && !f.field_mapping[x.key]?.trim()).map((x) => x.label);
    if (miss.length) s2.push(`Chưa ghép: ${miss.join(", ")}`);
  }
  if (!f.rules.length && !f.agent.enabled) s3.push("Thêm ít nhất một quy tắc hoặc cho phép hỏi trợ lý");
  f.rules.forEach((r, i) => { if (!r.message.trim()) s3.push(`Quy tắc ${i + 1}: nhập nội dung hiển thị`); });
  return [s0, s1, s2, s3];
}

export function tokenParam(f: Form, token: string) { return f.params.find((p) => p.v === token)?.k ?? ""; }
export function setTokenParam(x: Form, token: string, name: string): Form {
  const i = x.params.findIndex((p) => p.v === token);
  const k = name.replace(/[^A-Za-z0-9_.-]/g, "");
  if (i < 0) return k ? { ...x, params: [...x.params, { k, v: token }] } : x;
  return { ...x, params: k ? x.params.map((p, j) => (j === i ? { ...p, k } : p)) : x.params.filter((_, j) => j !== i) };
}

/** Áp gợi ý của lần lấy mẫu vào các trường còn trống (không ghi đè lựa chọn đã có). */
export function applySuggestions(x: Form, r: Probe): { form: Form; n: number } {
  let n = 0;
  const fm = { ...x.field_mapping };
  for (const [k, v] of Object.entries(r.suggested_mapping ?? {})) if (!fm[k]?.trim()) { fm[k] = v; n++; }
  const vm = { ...x.value_mapping };
  for (const [k, m] of Object.entries(r.suggested_values ?? {})) {
    const rows = [...(vm[k] ?? [])];
    for (const [ext, std] of Object.entries(m)) if (!rows.some((row) => row.ext === ext)) rows.push({ ext, std });
    vm[k] = rows;
  }
  return { form: { ...x, field_mapping: fm, value_mapping: vm }, n };
}

export const factAuto = (dtype: DataType, period: string, filtered: boolean) => `Số ${lower(dtype.name)} trùng ${period}${filtered ? " (có điều kiện lọc)" : ""}`;
function uniq(base: string, taken: Set<string>) { let s = base, n = 2; while (taken.has(s)) s = `${base}_${n++}`; return s; }

export function addRule(x: Form, dtype: DataType, opts: Options): Form {
  const proc = opts.procedures.find((p) => p.key === "leave") ?? opts.procedures[0];
  const base = (x.code || "plugin").slice(0, 40);
  const rc = uniq(`${base}_quy_tac_${x.rules.length + 1}`, new Set(x.rules.map((r) => r.code)));
  const fk = uniq(`so_${base}_${x.rules.length + 1}`, new Set(x.facts.map((fa) => fa.key)));
  const period = proc?.period_label ?? "khoảng thời gian của hồ sơ";
  const fact: FactForm = { key: fk, label: factAuto(dtype, period, false), filter: [], rest: {} };
  const rule: RuleForm = { ...emptyRule(fk), code: rc, procedure: proc?.key ?? "leave", op: "gte", value: "1",
    message: `Trong ${period} có {so_luong} ${lower(dtype.name)}: {danh_sach}.` };
  return { ...x, facts: [...x.facts, fact], rules: [...x.rules, rule] };
}
