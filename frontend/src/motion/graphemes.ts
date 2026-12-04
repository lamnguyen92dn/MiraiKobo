// Tách chuỗi theo grapheme (giữ nguyên dấu tiếng Việt tổ hợp và emoji), không cắt theo code unit.
let segmenter: Intl.Segmenter | null = null;

export function graphemes(s: string): string[] {
  if (!s) return [];
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    segmenter ??= new Intl.Segmenter("vi", { granularity: "grapheme" });
    return Array.from(segmenter.segment(s), (x) => x.segment);
  }
  // Dự phòng: gom ký tự cơ sở + dấu kết hợp (U+0300–U+036F) và cặp surrogate.
  const out: string[] = [];
  for (const ch of Array.from(s)) {
    if (out.length && /[̀-ͯ‍️]/.test(ch)) out[out.length - 1] += ch;
    else out.push(ch);
  }
  return out;
}

const PUNCT = /^[.,;:!?…)\]]$/;

/** Lịch gõ: danh sách [prefixLength, delayMs] — gom nhiều grapheme/bước khi chuỗi dài để không vượt maxMs. */
export function typingSchedule(gs: string[], charMs: number, punctPause: number, maxMs: number): Array<[number, number]> {
  if (gs.length === 0) return [];
  const raw = gs.length * charMs + gs.filter((g) => PUNCT.test(g)).length * punctPause;
  const batch = Math.max(1, Math.ceil(raw / maxMs));
  const steps: Array<[number, number]> = [];
  for (let i = batch; i < gs.length + batch; i += batch) {
    const n = Math.min(i, gs.length);
    const pause = PUNCT.test(gs[n - 1]) && batch === 1 ? punctPause : 0;
    steps.push([n, charMs + pause]);
  }
  return steps;
}

/** Lịch xóa: rút ngắn nội dung cũ trong tối đa maxMs (vài bước gọn). */
export function deleteSchedule(len: number, maxMs: number, stepMs = 40): Array<[number, number]> {
  if (len === 0) return [];
  const steps = Math.max(1, Math.min(len, Math.floor(maxMs / stepMs)));
  const out: Array<[number, number]> = [];
  for (let i = 1; i <= steps; i++) out.push([Math.round(len * (1 - i / steps)), stepMs]);
  return out;
}

/** Các bước trình bày ngày ISO YYYY-MM-DD: "05" → "05/10" → "05/10/2026". */
export function dateSteps(iso: string): string[] {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return [];
  const [, y, mo, d] = m;
  return [d, `${d}/${mo}`, `${d}/${mo}/${y}`];
}
