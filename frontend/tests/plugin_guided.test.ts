// Trình khai báo từng bước: sinh mã từ tên, tham số chuẩn, áp gợi ý lấy mẫu không ghi đè, thêm quy tắc kèm dữ kiện hợp lệ,
// và khai báo dựng từ chế độ từng bước vẫn là khai báo của chế độ chi tiết (cùng biểu mẫu).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { addRule, applySuggestions, codeOf, setTokenParam, stepIssues, tokenParam } from "../src/pages/plugin/guided_model.ts";
import { newForm, stable, toDefinition, toForm, type DataType, type Options } from "../src/pages/plugin/model.ts";

const DT: DataType = { code: "cong_viec", name: "Công việc", description: "", period: { start: "bat_dau", end: "han" }, fields: [
  { key: "ma", label: "Mã", type: "string", required: true }, { key: "tieu_de", label: "Tên", type: "string", required: true },
  { key: "han", label: "Hạn", type: "date", required: true }, { key: "nguoi", label: "Người", type: "list", required: true, identity: true },
  { key: "muc_do", label: "Mức độ", type: "enum", required: false, enum: { khan_cap: "Khẩn cấp" } }] };
const OPTS = { procedures: [{ key: "leave", label: "Đơn nghỉ phép", period_label: "khoảng nghỉ", fields: [] }] } as unknown as Options;

test("mã sinh từ tên tiếng Việt, đủ độ dài", () => {
  assert.equal(codeOf("Công việc ServiceDesk"), "cong_viec_servicedesk");
  assert.equal(codeOf("Ab"), "ab_plugin");
  assert.equal(codeOf("Đơn vị chủ trì của Tổng công ty Điện lực miền Trung"), "don_vi_chu_tri_cua_tong_cong_ty_di");
  assert.equal(codeOf("!!!"), "");
});

test("tham số chuẩn: thêm, đổi tên, xóa theo biến; giữ tham số khác", () => {
  let f = { ...newForm(), params: [{ k: "fixed", v: "1" }] };
  f = setTokenParam(f, "{employee}", "assignee");
  f = setTokenParam(f, "{from}", "due From");          // ký tự không hợp lệ bị bỏ
  assert.equal(tokenParam(f, "{employee}"), "assignee");
  assert.equal(tokenParam(f, "{from}"), "dueFrom");
  f = setTokenParam(f, "{employee}", "emp");
  f = setTokenParam(f, "{from}", "");
  assert.deepEqual(f.params, [{ k: "fixed", v: "1" }, { k: "emp", v: "{employee}" }]);
});

test("áp gợi ý chỉ điền chỗ trống, cộng giá trị liệt kê chưa có", () => {
  const f = { ...newForm(), field_mapping: { ma: "Id" }, value_mapping: { muc_do: [{ ext: "High", std: "khan_cap" }] } };
  const { form, n } = applySuggestions(f, { ok: true, suggested_mapping: { ma: "key", han: "dueDate" },
    suggested_values: { muc_do: { High: "x", Critical: "khan_cap" } } });
  assert.equal(n, 1);
  assert.deepEqual(form.field_mapping, { ma: "Id", han: "dueDate" });
  assert.deepEqual(form.value_mapping.muc_do, [{ ext: "High", std: "khan_cap" }, { ext: "Critical", std: "khan_cap" }]);
});

test("thêm quy tắc kèm dữ kiện, mã không trùng, điều kiện từ 1 trở lên", () => {
  let f = { ...newForm(), code: "sd" };
  f = addRule(addRule(f, DT, OPTS), DT, OPTS);
  assert.equal(f.rules.length, 2);
  assert.notEqual(f.rules[0].code, f.rules[1].code);
  assert.deepEqual(f.rules.map((r) => r.fact), f.facts.map((x) => x.key));
  assert.equal(f.rules[0].op, "gte"); assert.equal(f.rules[0].value, "1");
  for (const r of f.rules) assert.match(r.code, /^[a-z][a-z0-9_]{2,60}$/);
  for (const x of f.facts) assert.match(x.key, /^[a-z][a-z0-9_]{2,60}$/);
  assert.match(f.rules[0].message, /\{so_luong\}.*\{danh_sach\}/);
  const d = toDefinition(f, DT);
  assert.equal(d.rules[0].value, 1);                    // số, như máy chủ yêu cầu
});

test("việc còn thiếu theo bước", () => {
  const f = newForm();
  const s = stepIssues(f, null, false);
  assert.ok(s[0].length >= 3 && s[2].length === 1 && s[3].length === 1);
  const g = { ...f, name: "SD", code: "sd_plugin", data_type: "cong_viec", user_field: "email", host: "h", path: "/x",
    params: [{ k: "a", v: "{employee}" }], field_mapping: { ma: "a", tieu_de: "b", han: "c", nguoi: "d" }, agent: { ...f.agent, enabled: true } };
  assert.deepEqual(stepIssues(g, DT, false), [[], [], [], []]);
});

test("mở khai báo mẫu ở chế độ từng bước không làm đổi khai báo", () => {
  for (const n of ["lich_cong_tac", "servicedesk_cong_viec", "lich_cong_tac_webhook"]) {
    const d = JSON.parse(readFileSync(new URL(`../../config/plugin_mau/${n}.json`, import.meta.url), "utf8"));
    assert.equal(stable(toDefinition(toForm(d))), stable(d));
  }
});
