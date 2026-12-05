// Đổi khai báo CSS sang lớp Tailwind 4, dùng khi chuyển CSS riêng của màn sang tiện ích.
//   node cong_cu/tw.mjs "padding:1px 8px;border-radius:999px;color:#6b7280"
//   → py-px px-2 rounded-full text-muted
// Thứ gì không có tiện ích tương ứng thì ra thuộc tính tùy ý [prop:value], nên kết quả luôn đúng CSS gốc.
// Màu trùng biến của styles.css ra tên màu của theme (src/app.css).

export const COLOR_TOKENS = {
  "#1746a2": "primary", "#123a87": "primary-hover", "#f5f6f8": "bg", "#ffffff": "white", "#2b2f36": "fg",
  "#141820": "strong", "#6b7280": "muted", "#eceef2": "line", "#e3e6eb": "line-strong", "#f3f4f7": "hover",
  "#007a55": "success", "#ecfdf5": "success-bg", "#a65f00": "warning", "#fffbeb": "warning-bg", "#fde68a": "warning-line",
  "#c10007": "error", "#fef2f2": "error-bg", "#ffc9c9": "error-line", "#c70036": "danger", "#000000": "black",
};
const RADIUS = { "0": "none", "0px": "none", "2px": "xs", "4px": "sm", "6px": "md", "8px": "lg", "12px": "xl", "16px": "2xl", "24px": "3xl", "999px": "full", "9999px": "full", "100px": "full" };
const WEIGHT = { "100": "thin", "200": "extralight", "300": "light", "400": "normal", normal: "normal", "500": "medium", "600": "semibold", "700": "bold", bold: "bold", "800": "extrabold", "900": "black" };
const MONO = /^ui-monospace,\s*SFMono-Regular,\s*Menlo,\s*Consolas,\s*monospace$/;

const arb = (v) => v.trim().replace(/_/g, "\\_").replace(/\s*,\s*/g, ",").replace(/\s+/g, "_");
const raw = (p, v) => `[${p}:${arb(v)}]`;

function hex(v) {
  let h = v.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(h)) h = "#" + h.slice(1).split("").map((c) => c + c).join("");
  return /^#[0-9a-f]{6}$/.test(h) ? h : null;
}
export function color(v) {
  const t = v.trim();
  const h = hex(t);
  if (h) return COLOR_TOKENS[h] || `[${h}]`;
  if (t === "transparent") return "transparent";
  if (t === "currentColor" || t === "currentcolor") return "current";
  if (t === "inherit") return "inherit";
  if (/^(rgba?|hsla?|oklch|color-mix)\(/.test(t) || /^var\(/.test(t)) return `[${arb(t)}]`;
  return null;
}
// px → thang khoảng cách của Tailwind 4 (1 bậc = 4px). Trả null khi không đổi được.
export function space(v, { auto = false, neg = true } = {}) {
  const t = v.trim();
  if (t === "0" || t === "0px") return "0";
  if (auto && t === "auto") return "auto";
  const m = t.match(/^(-?)(\d+(?:\.\d+)?)px$/);
  if (m) {
    const px = parseFloat(m[2]);
    if (!Number.isInteger(px) || (m[1] && !neg)) return null; // Tailwind 4 chỉ sinh bội của 0.25 bậc (= 1px)
    const n = px / 4;
    const s = px === 1 ? "px" : String(+n.toFixed(4));
    return (m[1] ? "-" : "") + s;
  }
  return null;
}
const pre = (p, val) => (val.startsWith("-") ? `-${p}-${val.slice(1)}` : `${p}-${val}`);
function size(p, v) {
  const t = v.trim();
  const s = space(t, { auto: true, neg: false });
  if (s) return `${p}-${s}`;
  const named = { "100%": "full", "50%": "1/2", "100vh": "screen", "100vw": "screen", "fit-content": "fit", "max-content": "max", "min-content": "min", none: "none" };
  if (named[t] && !(t === "none" && !p.startsWith("max"))) return `${p}-${named[t]}`;
  return `${p}-[${arb(t)}]`;
}
function boxSides(p, v, opts) {
  const parts = v.trim().split(/\s+/);
  const [t, r = t, b = t, l = r] = parts;
  // Số lẻ px (9.5px) không có trên thang Tailwind: dùng giá trị tùy ý cho từng cạnh
  const conv = (x) => space(x, opts) ?? (/^-?\d+(\.\d+)?px$/.test(x) && !(x.startsWith("-") && opts && opts.neg === false) ? `[${x}]` : null);
  const T = conv(t), R = conv(r), B = conv(b), L = conv(l);
  if ([T, R, B, L].some((x) => x == null)) return null;
  if (T === R && R === B && B === L) return pre(p, T);
  if (T === B && R === L) return `${pre(p + "y", T)} ${pre(p + "x", R)}`;
  const out = [];
  if (R === L) out.push(pre(p + "x", R)); else out.push(pre(p + "r", R), pre(p + "l", L));
  if (T === B) out.unshift(pre(p + "y", T)); else out.unshift(pre(p + "t", T), pre(p + "b", B));
  return out.join(" ");
}
function border(side, v) {
  const t = v.trim();
  const sfx = side ? "-" + side : "";
  if (t === "none" || t === "0") return `border${sfx}-0`;
  const parts = t.split(/\s+(?![^(]*\))/);
  let w = null, st = null, c = null;
  for (const x of parts) {
    if (/^\d+(\.\d+)?px$/.test(x) || x === "0") w = x;
    else if (/^(solid|dashed|dotted|double|none)$/.test(x)) st = x;
    else c = x;
  }
  const out = [];
  if (w === "1px" || w == null) out.push(`border${sfx}`);
  else if (/^[02-8]px$/.test(w)) out.push(`border${sfx}-${parseInt(w)}`);
  else out.push(`border${sfx}-[${w}]`);
  if (st && st !== "solid") {
    // border-dashed đặt kiểu cho cả bốn cạnh (không có preflight thì ba cạnh kia hiện viền 3px): viền một cạnh dùng thuộc tính riêng
    const sides = { t: ["top"], r: ["right"], b: ["bottom"], l: ["left"], x: ["left", "right"], y: ["top", "bottom"] }[side];
    if (sides) sides.forEach((s) => out.push(`[border-${s}-style:${st}]`));
    else out.push(`border-${st}`);
  }
  if (c) { const cc = color(c); if (!cc) return null; out.push(`border${sfx}-${cc}`); }
  return out.join(" ");
}

export function declToTw(prop, value) {
  let v = value.trim();
  let imp = "";
  if (/!important$/.test(v)) { v = v.replace(/\s*!important$/, ""); imp = "!"; }
  const p = prop.trim().toLowerCase();
  const res = conv(p, v);
  const out = res == null ? raw(p, v) : res;
  return imp ? out.split(" ").map((c) => c + imp).join(" ") : out;
}

function conv(p, v) {
  const map = (table) => table[v] ?? null;
  switch (p) {
    case "display": return map({ flex: "flex", "inline-flex": "inline-flex", grid: "grid", "inline-grid": "inline-grid", block: "block", "inline-block": "inline-block", inline: "inline", none: "hidden", contents: "contents", table: "table", "table-cell": "table-cell", "list-item": "list-item" });
    case "flex-direction": return map({ column: "flex-col", row: "flex-row", "column-reverse": "flex-col-reverse", "row-reverse": "flex-row-reverse" });
    case "flex-wrap": return map({ wrap: "flex-wrap", nowrap: "flex-nowrap" });
    case "flex": return map({ "1": "flex-1", "1 1 0": "flex-1", "1 1 0%": "flex-1", none: "flex-none", auto: "flex-auto" }) ?? `flex-[${arb(v)}]`;
    case "flex-grow": return map({ "1": "grow", "0": "grow-0" });
    case "flex-shrink": return map({ "0": "shrink-0", "1": "shrink" });
    case "flex-basis": return size("basis", v);
    case "align-items": return map({ center: "items-center", "flex-start": "items-start", start: "items-start", "flex-end": "items-end", end: "items-end", baseline: "items-baseline", stretch: "items-stretch" });
    case "align-self": return map({ center: "self-center", "flex-start": "self-start", start: "self-start", "flex-end": "self-end", end: "self-end", stretch: "self-stretch", auto: "self-auto", baseline: "self-baseline" });
    case "justify-content": return map({ center: "justify-center", "space-between": "justify-between", "flex-start": "justify-start", start: "justify-start", "flex-end": "justify-end", end: "justify-end", "space-around": "justify-around", "space-evenly": "justify-evenly", stretch: "justify-stretch" });
    case "justify-self": return map({ center: "justify-self-center", start: "justify-self-start", end: "justify-self-end", stretch: "justify-self-stretch", auto: "justify-self-auto" });
    case "justify-items": return map({ center: "justify-items-center", start: "justify-items-start", end: "justify-items-end", stretch: "justify-items-stretch" });
    case "place-items": return map({ center: "place-items-center" });
    case "gap": { const parts = v.split(/\s+/); if (parts.length === 2) { const a = space(parts[0], { neg: false }), b = space(parts[1], { neg: false }); return a && b ? `gap-y-${a} gap-x-${b}` : null; } const s = space(v, { neg: false }); return s ? `gap-${s}` : null; }
    case "row-gap": { const s = space(v, { neg: false }); return s ? `gap-y-${s}` : null; }
    case "column-gap": { const s = space(v, { neg: false }); return s ? `gap-x-${s}` : null; }
    case "padding": return boxSides("p", v, { neg: false });
    case "margin": return boxSides("m", v, { auto: true });
    case "padding-top": case "padding-right": case "padding-bottom": case "padding-left": { const s = space(v, { neg: false }); return s ? `p${p[8]}-${s}` : null; }
    case "padding-inline": { const s = space(v, { neg: false }); return s ? `px-${s}` : null; }
    case "padding-block": { const s = space(v, { neg: false }); return s ? `py-${s}` : null; }
    case "margin-top": case "margin-right": case "margin-bottom": case "margin-left": { const s = space(v, { auto: true }); return s ? pre("m" + p[7], s) : null; }
    case "margin-inline": { const s = space(v, { auto: true }); return s ? pre("mx", s) : null; }
    case "margin-block": { const s = space(v, { auto: true }); return s ? pre("my", s) : null; }
    case "width": return size("w", v);
    case "height": return size("h", v);
    case "min-width": return size("min-w", v);
    case "min-height": return size("min-h", v);
    case "max-width": return size("max-w", v);
    case "max-height": return size("max-h", v);
    case "top": case "right": case "bottom": case "left": { const s = space(v, { auto: true }); if (s) return pre(p, s); if (v === "50%") return `${p}-1/2`; if (v === "100%") return `${p}-full`; return `${p}-[${arb(v)}]`; }
    case "inset": { const s = space(v, { auto: true }); return s ? pre("inset", s) : null; }
    case "position": return map({ relative: "relative", absolute: "absolute", fixed: "fixed", sticky: "sticky", static: "static" });
    case "z-index": return /^-?\d+$/.test(v) ? (["0", "10", "20", "30", "40", "50"].includes(v) ? `z-${v}` : `z-[${v}]`) : null;
    case "font-size": return /^[\d.]+(px|em|rem|%)$/.test(v) ? `text-[${arb(v)}]` : null;
    case "font-weight": return WEIGHT[v] ? `font-${WEIGHT[v]}` : null;
    case "line-height": return v === "1" ? "leading-none" : `leading-[${arb(v)}]`;
    case "letter-spacing": return `tracking-[${arb(v)}]`;
    case "color": { const c = color(v); return c ? `text-${c}` : null; }
    case "background": case "background-color": { const c = color(v); return c ? `bg-${c}` : (v === "none" && p === "background" ? "bg-transparent" : null); }
    case "border": return border("", v);
    case "border-top": return border("t", v);
    case "border-right": return border("r", v);
    case "border-bottom": return border("b", v);
    case "border-left": return border("l", v);
    case "border-color": { const c = color(v); return c ? `border-${c}` : null; }
    case "border-top-color": case "border-right-color": case "border-bottom-color": case "border-left-color": { const c = color(v); return c ? `border-${p[7]}-${c}` : null; }
    case "border-style": return map({ solid: "border-solid", dashed: "border-dashed", dotted: "border-dotted", none: "border-none", double: "border-double" });
    case "border-width": return v === "1px" ? "border" : /^[02-8]px$/.test(v) ? `border-${parseInt(v)}` : null;
    case "border-radius": { const t = v.trim(); if (RADIUS[t]) return `rounded-${RADIUS[t]}`; return `rounded-[${arb(t)}]`; }
    case "box-shadow": return v === "none" ? "shadow-none" : null;
    case "text-align": return map({ left: "text-left", center: "text-center", right: "text-right", justify: "text-justify", start: "text-start", end: "text-end" });
    case "white-space": return map({ nowrap: "whitespace-nowrap", normal: "whitespace-normal", "pre-wrap": "whitespace-pre-wrap", "pre-line": "whitespace-pre-line", pre: "whitespace-pre", "break-spaces": "whitespace-break-spaces" });
    case "overflow": return map({ hidden: "overflow-hidden", auto: "overflow-auto", visible: "overflow-visible", scroll: "overflow-scroll", clip: "overflow-clip" });
    case "overflow-x": return map({ hidden: "overflow-x-hidden", auto: "overflow-x-auto", visible: "overflow-x-visible", scroll: "overflow-x-scroll", clip: "overflow-x-clip" });
    case "overflow-y": return map({ hidden: "overflow-y-hidden", auto: "overflow-y-auto", visible: "overflow-y-visible", scroll: "overflow-y-scroll", clip: "overflow-y-clip" });
    case "text-overflow": return map({ ellipsis: "text-ellipsis", clip: "text-clip" });
    case "cursor": return map({ pointer: "cursor-pointer", default: "cursor-default", "not-allowed": "cursor-not-allowed", grab: "cursor-grab", move: "cursor-move", text: "cursor-text", help: "cursor-help", wait: "cursor-wait", "col-resize": "cursor-col-resize", "row-resize": "cursor-row-resize" });
    case "text-transform": return map({ uppercase: "uppercase", lowercase: "lowercase", capitalize: "capitalize", none: "normal-case" });
    case "font-variant-numeric": return map({ "tabular-nums": "tabular-nums", normal: "normal-nums" });
    case "font-style": return map({ italic: "italic", normal: "not-italic" });
    case "text-decoration": case "text-decoration-line": return map({ none: "no-underline", underline: "underline", "line-through": "line-through" });
    case "font-family": return MONO.test(v) ? "font-mono" : null;
    case "vertical-align": return map({ middle: "align-middle", top: "align-top", bottom: "align-bottom", baseline: "align-baseline", "text-top": "align-text-top", "text-bottom": "align-text-bottom", "-2px": "align-[-2px]" });
    case "list-style": case "list-style-type": return map({ none: "list-none", disc: "list-disc", decimal: "list-decimal" });
    case "opacity": { const n = parseFloat(v); return Number.isFinite(n) && Math.round(n * 100) === n * 100 ? `opacity-${Math.round(n * 100)}` : null; }
    case "grid-template-columns": { const m = v.match(/^repeat\((\d+),\s*minmax\(0,\s*1fr\)\)$/); return m ? `grid-cols-${m[1]}` : `grid-cols-[${arb(v)}]`; }
    case "grid-template-rows": { const m = v.match(/^repeat\((\d+),\s*minmax\(0,\s*1fr\)\)$/); return m ? `grid-rows-${m[1]}` : `grid-rows-[${arb(v)}]`; }
    case "grid-column": { const m = v.match(/^span (\d+)( \/ span \1)?$/); if (m) return `col-span-${m[1]}`; if (v.replace(/\s/g, "") === "1/-1") return "col-span-full"; return `col-[${arb(v)}]`; }
    case "word-break": return map({ "break-all": "break-all", "keep-all": "break-keep" });
    case "box-sizing": return map({ "border-box": "box-border", "content-box": "box-content" });
    case "pointer-events": return map({ none: "pointer-events-none", auto: "pointer-events-auto" });
    case "user-select": return map({ none: "select-none", all: "select-all", text: "select-text" });
    case "visibility": return map({ hidden: "invisible", visible: "visible" });
    case "object-fit": return map({ cover: "object-cover", contain: "object-contain" });
    case "isolation": return map({ isolate: "isolate" });
    default: return null;
  }
}

// Một chuỗi khai báo "a:b; c:d" → chuỗi lớp.
// Thứ tự lớp Tailwind không theo thứ tự viết, nên viết tắt (font: inherit) rồi viết riêng (font-size) sẽ đè sai.
// Vì vậy tách "font: inherit" thành từng thuộc tính, và mỗi thuộc tính chỉ giữ khai báo sau cùng.
const FONT_PARTS = ["font-family", "font-size", "font-weight", "font-style", "line-height"];
export function styleToTw(text) {
  const decls = [];
  for (const [p, v] of splitDecls(text)) {
    if (p.toLowerCase() === "font" && /^(inherit|initial|unset)$/.test(v.trim())) FONT_PARTS.forEach((fp) => decls.push([fp, v.trim()]));
    else decls.push([p.toLowerCase(), v]);
  }
  const last = new Map();
  decls.forEach(([p], i) => last.set(p, i));
  return decls.filter(([p], i) => last.get(p) === i).map(([p, v]) => declToTw(p, v)).join(" ");
}
export function splitDecls(text) {
  const out = [];
  let depth = 0, q = null, cur = "";
  for (const ch of text) {
    if (q) { if (ch === q) q = null; cur += ch; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === ";" && depth === 0) { push(); continue; }
    cur += ch;
  }
  push();
  return out;
  function push() { const i = cur.indexOf(":"); if (i > 0) { const p = cur.slice(0, i).trim(), v = cur.slice(i + 1).trim(); if (p && v) out.push([p, v]); } cur = ""; }
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, "/").replace(/^\//, "")}` || process.argv[1]?.endsWith("tw.mjs")) {
  if (process.argv[2]) console.log(styleToTw(process.argv.slice(2).join(" ")));
}
