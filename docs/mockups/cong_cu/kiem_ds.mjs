// Kiểm tra các màn theo hệ thiết kế (src/ds.css, src/app.css). Chạy từ docs/mockups:
//   node cong_cu/kiem_ds.mjs                 # báo lỗi và cảnh báo cho mọi màn
//   node cong_cu/kiem_ds.mjs --fix           # tự đổi cỡ chữ, bo góc, mã màu lẻ sang token, rồi báo phần còn lại
//   node cong_cu/kiem_ds.mjs Main GvPack     # chỉ vài màn (tên file trong src/screens)
// Cảnh báo (banner, callout, ngăn kéo Hướng dẫn, HelpTip, af-hint…) là chỗ cần rà: chữ giải thích chỉ giữ khi có rủi ro,
// điều kiện bắt buộc, lỗi, ảnh hưởng hệ thống đang chạy hoặc điều người dùng không tự suy ra được.
// Thoát mã 1 nếu còn lỗi (cỡ chữ, bo góc, mã màu lẻ ngoài danh sách cho phép).
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DIR = new URL("../src/screens/", import.meta.url);
const args = process.argv.slice(2);
const FIX = args.includes("--fix");
const only = args.filter((a) => !a.startsWith("--"));

// Cỡ chữ lẻ → 5 bậc của thang chữ
const TEXT = (px) => (px < 12.75 ? "text-xs" : px < 13.75 ? "text-sm" : px < 15.5 ? "text-base" : px < 18.5 ? "text-lg" : px < 23 ? "text-xl" : "text-2xl");
// Bo góc lẻ → sm 4 · md 6 · lg 8
const RADIUS = (px) => (px <= 5 ? "sm" : px <= 9 ? "md" : "lg");
// Mã màu lẻ → token (src/app.css)
const COLOR = {
  "text-[#4b5563]": "text-subtle", "text-[#4b5260]": "text-subtle", "text-[#5b4210]": "text-warning",
  "text-[#9aa1ad]": "text-muted", "text-[#8a909b]": "text-muted", "text-[#b8bec8]": "text-faint", "text-[#b0b6c0]": "text-faint",
  "text-[#a12a2a]": "text-error", "text-[#0f6b4e]": "text-success", "text-[#0f7b5f]": "text-success", "text-[#8a5300]": "text-warning",
  "bg-[#e8edf8]": "bg-primary-100", "bg-[#f2f5fc]": "bg-primary-50", "bg-[#f7f9fd]": "bg-primary-50", "bg-[#f6f8fd]": "bg-primary-50",
  "bg-[#fbfbfc]": "bg-subtle-bg", "bg-[#f9fafb]": "bg-subtle-bg", "bg-[#fafbfc]": "bg-subtle-bg", "bg-[#f7f8fa]": "bg-subtle-bg", "bg-[#f5f6f8]": "bg-subtle-bg",
  "bg-[#eef0f3]": "bg-sunken", "bg-[#f1f3f6]": "bg-sunken", "bg-[#e6e8ec]": "bg-sunken", "bg-[#eceef2]": "bg-sunken",
  "bg-[#e3f4ec]": "bg-success-bg", "bg-[#fdf1dc]": "bg-warning-bg", "bg-[#fffaf0]": "bg-warning-bg", "bg-[#fde7e7]": "bg-error-bg", "bg-[#fff7f7]": "bg-error-bg",
  "bg-[#d9dee7]": "bg-line-strong", "bg-[#d4d8df]": "bg-line-strong", "bg-[#0f6b4e]": "bg-success", "bg-[#f2a600]": "bg-warning-solid", "bg-[#a12a2a]": "bg-error",
  "border-[#b9c6e4]": "border-primary-200", "border-[#c9d3ea]": "border-primary-200", "border-[#c9d6f0]": "border-primary-200",
  "border-[#c3c8d1]": "border-line-strong", "border-[#c9d0dc]": "border-line-strong", "border-[#d5dbe6]": "border-line-strong", "border-[#9aa1ad]": "border-line-strong",
};

const files = readdirSync(DIR).filter((f) => f.endsWith(".jsx") && (!only.length || only.includes(f.replace(/\.jsx$/, ""))));
let errors = 0;
for (const f of files) {
  const path = join(DIR.pathname.replace(/^\/([A-Za-z]:)/, "$1"), f);
  let src = readFileSync(path, "utf8");
  if (FIX) {
    const before = src;
    src = src.replace(/text-\[(\d+(?:\.\d+)?)px\]/g, (_, n) => TEXT(Number(n)));
    src = src.replace(/rounded(-[tblrse]{1,2})?-\[(\d+(?:\.\d+)?)px\]/g, (_, side, n) => `rounded${side || ""}-${RADIUS(Number(n))}`);
    for (const [k, v] of Object.entries(COLOR)) src = src.split(k).join(v);
    if (src !== before) writeFileSync(path, src);
  }
  const count = (re) => (src.match(re) || []).length;
  const err = {
    "cỡ chữ lẻ text-[Npx]": count(/text-\[\d+(?:\.\d+)?px\]/g),
    "bo góc lẻ rounded-[Npx]": count(/rounded(?:-[tblrse]{1,2})?-\[\d+(?:\.\d+)?px\]/g),
    "chuyển động transition-all": count(/\btransition-all\b/g),
  };
  const warn = {
    "mã màu lẻ": count(/(?:text|bg|border)-\[#[0-9a-fA-F]{3,8}\]/g),
    "banner": count(/\bbanner\b/g),
    "callout": count(/\bcallout\b/g),
    "tiêu đề phụ .sub": count(/className="[^"]*\bsub\b/g),
    "eyebrow": count(/\beyebrow\b/g),
    "card": count(/["'` ]card["'` ]/g),
    "ngăn kéo Hướng dẫn": count(/\bhelp=\{|<Help[\s>]/g),
    "HelpTip": count(/<HelpTip\b/g),
    "Tip": count(/<Tip\b/g),
    "chữ gợi ý af-hint": count(/\baf-hint\b/g),
  };
  const e = Object.entries(err).filter(([, n]) => n);
  errors += e.reduce((a, [, n]) => a + n, 0);
  const w = Object.entries(warn).filter(([, n]) => n);
  if (e.length || w.length) console.log(`${f.padEnd(20)} ${e.map(([k, n]) => `LỖI ${k}: ${n}`).join(" · ")}${e.length && w.length ? " · " : ""}${w.map(([k, n]) => `${k}: ${n}`).join(" · ")}`);
}
console.log(errors ? `\n${errors} lỗi.` : "\nKhông có lỗi.");
process.exit(errors ? 1 : 0);
