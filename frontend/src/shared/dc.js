import { useCallback, useState } from "react";

/* State gộp như this.setState cũ: setState({ a: 1 }) chỉ đổi khóa a. */
export function useMergeState(init) {
  const [state, set] = useState(init);
  const setState = useCallback((patch) => set((prev) => ({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) })), []);
  return [state, setState];
}

/* Chuỗi style tính trong logic ("width: 40%; background: #fff") thành object cho React. */
export function css(text) {
  const out = {};
  if (!text) return out;
  for (const part of String(text).split(";")) {
    const i = part.indexOf(":");
    if (i < 0) continue;
    const prop = part.slice(0, i).trim();
    const val = part.slice(i + 1).trim();
    if (!prop) continue;
    const key = prop.startsWith("--") ? prop : prop.replace(/^-ms-/, "ms-").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[key] = val;
  }
  return out;
}
