// Tra thuộc tính CSS mà một lớp Tailwind đặt, theo đúng theme của mockup (src/app.css).
//   import { loadProps } from "./tw_props.mjs"; const propsOf = await loadProps(); propsOf("px-2.5")
//   → { variant: "", props: Set{"padding-left","padding-right"} }, hoặc null nếu không phải lớp Tailwind.
// Dùng để gộp lớp mà không để hai lớp cùng đặt một thuộc tính (thứ tự lớp Tailwind không theo thứ tự viết).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const req = createRequire(path.join(root, "package.json"));

const SIDES = ["top", "right", "bottom", "left"];
const CORNERS = ["top-left", "top-right", "bottom-right", "bottom-left"];
const EXPAND = {
  padding: SIDES.map((s) => "padding-" + s), "padding-inline": ["padding-left", "padding-right"], "padding-block": ["padding-top", "padding-bottom"],
  "padding-inline-start": ["padding-left"], "padding-inline-end": ["padding-right"], "padding-block-start": ["padding-top"], "padding-block-end": ["padding-bottom"],
  margin: SIDES.map((s) => "margin-" + s), "margin-inline": ["margin-left", "margin-right"], "margin-block": ["margin-top", "margin-bottom"],
  "margin-inline-start": ["margin-left"], "margin-inline-end": ["margin-right"], "margin-block-start": ["margin-top"], "margin-block-end": ["margin-bottom"],
  inset: SIDES, "inset-inline": ["left", "right"], "inset-block": ["top", "bottom"], "inset-inline-start": ["left"], "inset-inline-end": ["right"],
  gap: ["row-gap", "column-gap"], overflow: ["overflow-x", "overflow-y"],
  "border-radius": CORNERS.map((c) => `border-${c}-radius`),
  "border-start-start-radius": ["border-top-left-radius"], "border-start-end-radius": ["border-top-right-radius"], "border-end-end-radius": ["border-bottom-right-radius"], "border-end-start-radius": ["border-bottom-left-radius"],
  "border-width": SIDES.map((s) => `border-${s}-width`), "border-style": SIDES.map((s) => `border-${s}-style`), "border-color": SIDES.map((s) => `border-${s}-color`),
  "border-inline-width": ["border-left-width", "border-right-width"], "border-block-width": ["border-top-width", "border-bottom-width"],
  "border-inline-style": ["border-left-style", "border-right-style"], "border-block-style": ["border-top-style", "border-bottom-style"],
  "border-inline-color": ["border-left-color", "border-right-color"], "border-block-color": ["border-top-color", "border-bottom-color"],
  border: SIDES.flatMap((s) => [`border-${s}-width`, `border-${s}-style`, `border-${s}-color`]),
  ...Object.fromEntries(SIDES.map((s) => [`border-${s}`, [`border-${s}-width`, `border-${s}-style`, `border-${s}-color`]])),
  font: ["font-family", "font-size", "font-weight", "font-style", "line-height"],
  background: ["background-color", "background-image"], flex: ["flex-grow", "flex-shrink", "flex-basis"],
  "place-items": ["align-items", "justify-items"], "place-content": ["align-content", "justify-content"], "place-self": ["align-self", "justify-self"],
  "text-decoration": ["text-decoration-line"], outline: ["outline-style", "outline-width", "outline-color"],
};
const expand = (p) => EXPAND[p] || [p];

// phần biến thể của lớp (hover:, max-[720px]:, [&_b]:) — chữ trước dấu ":" cuối cùng nằm ngoài ngoặc vuông
export function variantOf(token) {
  let depth = 0, cut = -1;
  for (let i = 0; i < token.length; i++) { const c = token[i]; if (c === "[") depth++; else if (c === "]") depth--; else if (c === ":" && depth === 0) cut = i; }
  return cut < 0 ? "" : token.slice(0, cut + 1);
}

export async function loadProps() {
  const mod = await import(pathToFileURL(req.resolve("tailwindcss")).href);
  const tw = mod.default?.__unstable__loadDesignSystem ? mod.default : mod["module.exports"] || mod;
  const appCss = fs.readFileSync(path.join(root, "src/app.css"), "utf8");
  const themes = [...appCss.matchAll(/@theme(?: inline)? \{[\s\S]*?\n\}/g)].map((m) => m[0]).join("\n");
  const loadStylesheet = async (id) => { const p = req.resolve(id === "tailwindcss" ? "tailwindcss/index.css" : id); return { path: p, base: path.dirname(p), content: fs.readFileSync(p, "utf8") }; };
  const ds = await tw.__unstable__loadDesignSystem(`@import "tailwindcss";\n${themes}`, { base: root, loadStylesheet });
  const cache = new Map();
  return function propsOf(token) {
    if (cache.has(token)) return cache.get(token);
    const css = ds.candidatesToCss([token])[0];
    let res = null;
    if (css) {
      const body = css.replace(/@property[^{]*\{[^}]*\}/g, "");
      const props = new Set();
      for (const m of body.matchAll(/(?:^|[;{\s])([a-z-]+)\s*:/g)) if (!m[1].startsWith("--")) expand(m[1]).forEach((p) => props.add(p));
      res = props.size ? { variant: variantOf(token), props } : null;
    }
    cache.set(token, res);
    return res;
  };
}

// Gộp lớp mới (theo thứ tự luật CSS) vào lớp đang có:
// - lớp đang có luôn thắng (chúng đến từ style viết thẳng);
// - trong các lớp mới, lớp sau đè lớp trước khi bao trọn thuộc tính của lớp trước.
// Lớp mới bị bỏ khi mọi thuộc tính của nó đã có lớp đang có đặt (cùng biến thể).
export function mergeClasses(propsOf, existing, added) {
  const fixed = new Map();
  for (const t of existing) { const p = propsOf(t); if (!p) continue; const set = fixed.get(p.variant) || new Set(); p.props.forEach((x) => set.add(x)); fixed.set(p.variant, set); }
  const out = [];
  for (const t of added) {
    const p = propsOf(t);
    if (!p) { out.push(t); continue; }
    const fx = fixed.get(p.variant);
    if (fx && [...p.props].every((x) => fx.has(x))) continue;
    for (let i = out.length - 1; i >= 0; i--) {
      const q = propsOf(out[i]);
      if (q && q.variant === p.variant && [...q.props].every((x) => p.props.has(x))) out.splice(i, 1);
    }
    out.push(t);
  }
  return out;
}
