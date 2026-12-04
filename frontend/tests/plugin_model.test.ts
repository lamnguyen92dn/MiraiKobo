// Trình khai báo plugin: nhập tệp khai báo → biểu mẫu → dựng lại JSON phải giống hệt (không mất trường, kể cả webhook).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { newCombinedForm, newForm, slug, stable, toCombinedDef, toCombinedForm, toDefinition, toForm, withExtra } from "../src/pages/plugin/model.ts";

const SAMPLES = ["lich_cong_tac", "servicedesk_cong_viec", "lich_cong_tac_webhook"];
for (const n of SAMPLES) {
  test(`khai báo mẫu ${n} dựng lại giống hệt`, () => {
    const d = JSON.parse(readFileSync(new URL(`../../config/plugin_mau/${n}.json`, import.meta.url), "utf8"));
    assert.equal(stable(toDefinition(toForm(d))), stable(d));
  });
}

test("khóa lạ trong khai báo được giữ nguyên (kể cả webhook.secret_env của tệp cũ, không hiện trên biểu mẫu)", () => {
  const d = { code: "abc", name: "A", data_type: "x", extra: { a: 1 }, webhook: { enabled: true, secret_env: "S", tolerance_s: 300, items_path: "data",
    delete_event_types: [], ignore_event_types: [], future: true } };
  const out = toDefinition(toForm(d));
  assert.deepEqual(out.extra, { a: 1 });
  assert.equal(out.webhook.future, true);
  assert.equal(out.webhook.secret_env, "S");
  assert.equal("secret_env" in toForm(d).webhook, false);
});

test("plugin mới nguồn API không ghi data_source/webhook; nguồn webhook không có API thì bỏ kết nối", () => {
  const f = newForm();
  const a = toDefinition(f);
  assert.equal("data_source" in a, false);
  assert.equal("webhook" in a, false);
  const w = toDefinition({ ...f, data_source: "webhook", webhook: { ...f.webhook, enabled: true } });
  assert.equal(w.data_source, "webhook");
  assert.equal(w.webhook.enabled, true);
  assert.equal(w.webhook.tolerance_s, 300);
  assert.equal(w.webhook.items_path, "data");
  assert.equal("secret_env" in w.webhook, false);
  assert.equal("connection" in w, false);
  assert.equal("endpoint" in w, false);
});

test("trường bổ sung: giữ ánh xạ khi lọc theo loại dữ liệu chuẩn, mã giá trị không đổi khi sửa tên, mã tự sinh không dấu", () => {
  const dt = { code: "lich_cong_tac", name: "Lịch công tác", description: "", period: { start: "bat_dau", end: "ket_thuc" },
    fields: [{ key: "ma", label: "Mã lịch", type: "string" as const, required: true }] };
  const d = { code: "abc", name: "A", data_type: "lich_cong_tac",
    extra_fields: [{ key: "hinh_thuc", label: "Hình thức", type: "enum", enum: { truc_tiep: "Trực tiếp" } }],
    field_mapping: { ma: "Id", hinh_thuc: "Mode", la: "X" }, value_mapping: { hinh_thuc: { Onsite: "truc_tiep" } } };
  const f = toForm(d);
  const out = toDefinition(f, dt);
  assert.deepEqual(out.field_mapping, { ma: "Id", hinh_thuc: "Mode" });            // trường lạ "la" bị bỏ, trường bổ sung giữ
  assert.deepEqual(out.value_mapping, { hinh_thuc: { Onsite: "truc_tiep" } });
  f.extra_fields[0].values[0].label = "Trực tiếp tại đơn vị";
  f.extra_fields[0].values.push({ key: "", label: "Trực tuyến" });
  assert.deepEqual(toDefinition(f, dt).extra_fields[0].enum, { truc_tiep: "Trực tiếp tại đơn vị", truc_tuyen: "Trực tuyến" });
  assert.equal(withExtra(dt, f.extra_fields)!.fields.at(-1)!.extra, true);
  assert.equal(slug("Đơn vị chủ trì"), "don_vi_chu_tri");
  assert.equal(slug("2 người"), "t_2_nguoi");
  assert.equal("extra_fields" in toDefinition(newForm()), false);
});

test("thứ tự ưu tiên, đối chiếu trùng: chỉ ghi khi khác mặc định; quy tắc kết hợp dựng lại giống hệt", () => {
  const a = toDefinition(newForm());
  assert.equal("priority" in a, false);
  assert.equal("dedupe" in a, false);
  const f = { ...newForm(), priority: "200", dedupe_mode: "fields", dedupe_fields: ["ma"] };
  const b = toDefinition(f);
  assert.equal(b.priority, 200);
  assert.deepEqual(b.dedupe, { mode: "fields", fields: ["ma"] });
  assert.deepEqual(toDefinition(toForm(b)).dedupe, b.dedupe);
  const c = { schema_version: "1.0", code: "lich_va_viec_gap", name: "X", procedure: "leave", match: "any",
    conditions: [{ plugin: "a", fact: "f", op: "gt", value: 0 }, { plugin: "b", fact: "g", op: "gte", value: 2 }],
    exceptions: { leave_type: ["SICK"] }, level: "APPROVER_ATTENTION", message: "m", valid_from: "2026-11-01" };
  assert.equal(stable(toCombinedDef(toCombinedForm(c))), stable(c));
  assert.equal(newCombinedForm().conditions.length, 2);
});

test("ngoại lệ theo trường thủ tục: nhận khóa cũ, ghi dạng mới; bí mật từ kho hoặc biến môi trường", () => {
  const d = { code: "abc", name: "A", data_type: "x", connection: { host: "h", auth: { type: "bearer", secret_ref: "TOKEN_A" } },
    rules: [{ code: "r1", procedure: "leave", fact: "f", op: "gt", value: 0, exceptions: { leave_types: ["SICK"], personal_events: [] },
      level: "INVALID", on_unchecked: "attention", message: "m" }] };
  const out = toDefinition(toForm(d));
  assert.deepEqual(out.rules[0].exceptions, { leave_type: ["SICK"] });
  assert.equal(out.rules[0].level, "INVALID");
  assert.equal(out.rules[0].on_unchecked, "attention");
  assert.deepEqual(out.connection.auth, { type: "bearer", secret_ref: "TOKEN_A" });
  const env = toForm({ ...d, connection: { host: "h", auth: { type: "header", header: "X-Key", secret_env: "TTHC_PLUGIN_SECRET_A" } } });
  assert.equal(env.secret_source, "env");
  assert.deepEqual(toDefinition(env).connection.auth, { type: "header", header: "X-Key", secret_env: "TTHC_PLUGIN_SECRET_A" });
});
