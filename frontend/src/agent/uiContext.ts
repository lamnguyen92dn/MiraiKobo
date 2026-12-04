// Ngữ cảnh giao diện gửi kèm mỗi lượt chat, do trang đang mở tự đăng ký (ví dụ khai báo plugin đang soạn trên biểu mẫu,
// kể cả phần chưa lưu). Khung trợ lý không biết trang cụ thể; máy chủ dùng như dữ liệu tham khảo, quyền vẫn do máy chủ kiểm.
const providers = new Map<string, () => unknown>();

export function provideUiContext(key: string, fn: () => unknown): () => void {
  providers.set(key, fn);
  return () => { if (providers.get(key) === fn) providers.delete(key); };
}

export function collectUiContext(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, fn] of providers) {
    try { const v = fn(); if (v !== undefined && v !== null) out[k] = v; } catch { /* trang đang dựng lại: bỏ qua */ }
  }
  return out;
}
