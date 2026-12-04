// Motion tokens dùng chung (ms). Mọi thời lượng animation lấy từ đây, không rải magic number.
export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export const T = {
  hover: 150,
  chatMessage: 190,
  pageExit: 170, // chuyển trang tổng 320–450ms = exit + enter
  pageEnter: 230,
  indicatorMove: 200,
  highlight: 160,
  charMs: 26, // ~20–35ms/grapheme
  punctuationPause: 70,
  textFieldMax: 1800,
  deleteMax: 360,
  selectOpen: 120,
  selectStep: 70,
  selectTotalMax: 520, // chuỗi chọn 350–550ms
  selectSettle: 120,
  dateStep: 190, // 3 bước ngày/tháng/năm ≈ 450–700ms
  fieldGap: 140,
  fieldDone: 210,
  turnDone: 300,
  waitMountMax: 3000, // chờ trường/option xuất hiện (sự kiện, không phải delay đoán)
} as const;

export type MotionPrefs = { enabled: boolean; scale: number };

const KEY = "tthc.motion";

/** Đọc ưu tiên: prefers-reduced-motion hoặc người dùng tắt hiệu ứng → enabled=false. scale chỉ để demo chậm. */
export function readMotionPrefs(): MotionPrefs {
  let stored: { enabled?: boolean; scale?: number } = {};
  try {
    stored = JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    stored = {};
  }
  const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const enabled = stored.enabled === undefined ? !reduce : stored.enabled && !reduce;
  const scale = typeof stored.scale === "number" && stored.scale > 0 && stored.scale <= 4 ? stored.scale : 1;
  return { enabled, scale };
}

export function writeMotionPrefs(p: Partial<MotionPrefs>): void {
  try {
    const cur = JSON.parse(localStorage.getItem(KEY) || "{}");
    localStorage.setItem(KEY, JSON.stringify({ ...cur, ...p }));
  } catch {
    /* bộ nhớ trình duyệt không khả dụng: giữ mặc định */
  }
}
