// Chạy: node --test tests/  (Node 24 tự bỏ kiểu TypeScript; không thêm dependency)
import { test } from "node:test";
import assert from "node:assert/strict";
import { dateSteps, deleteSchedule, graphemes, typingSchedule } from "../src/motion/graphemes.ts";
import { buildPlan } from "../src/agent/plan.ts";

test("grapheme giữ nguyên dấu tiếng Việt tổ hợp và emoji", () => {
  const s = "Nghỉ phép năm 👨‍👩‍👧 về quê"; // có emoji ZWJ
  const nfd = "Việc riêng".normalize("NFD");    // dấu tách rời (combining)
  assert.equal(graphemes(s).join(""), s);
  assert.ok(graphemes(s).includes("👨‍👩‍👧"));
  assert.equal(graphemes(nfd).length, "Việc riêng".length);
  for (let i = 1; i <= graphemes(nfd).length; i++) {
    const prefix = graphemes(nfd).slice(0, i).join("");
    assert.equal(prefix.normalize("NFC").length, i); // không có prefix nào chỉ có nửa ký tự
  }
});

test("lịch gõ không vượt giới hạn thời gian và kết thúc đủ chuỗi", () => {
  const long = graphemes("x".repeat(400));
  const steps = typingSchedule(long, 26, 70, 1800);
  assert.equal(steps.at(-1)![0], 400);
  assert.ok(steps.reduce((a, [, d]) => a + d, 0) <= 1800 + 26);
  const short = typingSchedule(graphemes("Về quê."), 26, 70, 1800);
  assert.equal(short.length, 7);
  assert.equal(short.at(-1)![1], 26 + 70);
});

test("xóa gọn và các bước ngày", () => {
  const d = deleteSchedule(30, 360);
  assert.equal(d.at(-1)![0], 0);
  assert.ok(d.length <= 9);
  assert.deepEqual(dateSteps("2026-10-05"), ["05", "05/10", "05/10/2026"]);
  assert.deepEqual(dateSteps("05/10/2026"), []);
});

test("kế hoạch: theo thứ tự, bỏ trường trống, giữ trường người dùng sửa thành đề xuất", () => {
  const specs = [
    { name: "leave_type", kind: "select" as const, label: "Loại nghỉ" },
    { name: "start_date", kind: "date" as const, label: "Từ ngày" },
    { name: "end_date", kind: "date" as const, label: "Đến ngày" },
    { name: "reason", kind: "textarea" as const, label: "Lý do" },
  ];
  const target = { leave_type: "ANNUAL", start_date: "2026-10-05", end_date: "2026-10-06", reason: null };
  const p = buildPlan(specs, {}, new Set(), target, false);
  assert.deepEqual(p.items.map((x) => x.name), ["leave_type", "start_date", "end_date"]);
  const dirty = buildPlan(specs, { end_date: "2026-10-09" }, new Set(["end_date"]), target, false);
  assert.deepEqual(dirty.kept, ["end_date"]);
  assert.equal(dirty.suggestions.end_date, "2026-10-06");
  const delta = buildPlan(specs, { leave_type: "ANNUAL", start_date: "2026-10-05", end_date: "2026-10-06" }, new Set(),
                          { ...target, end_date: "2026-10-07" }, true);
  assert.deepEqual(delta.items.map((x) => [x.name, x.mode]), [["end_date", "replace"]]);
});
