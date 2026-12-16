---
status: accepted
date: 2026-12-16
---
# Motion Design System chuẩn Modern Enterprise SaaS (`motion/react` + Tailwind CSS)

## 1. Quyết định
Sử dụng **[Motion (`motion/react`)](https://motion.dev/)** làm thư viện animation chính cho toàn bộ React Frontend thông qua hệ thống dùng chung [frontend/src/shared/motion.jsx](../../frontend/src/shared/motion.jsx), kết hợp Tailwind CSS / `ds.css` cho các micro-interaction đơn giản (`hover`, `focus`, `:active`).

## 2. Quy chuẩn Token (Duration, Easing, Variants)
- **Thời lượng (`MOTION_DURATION`):**
  - `micro = 0.12s` (nhấn nút, phản hồi vi mô)
  - `fast = 0.16s` (tab, thông báo nội tuyến, chuyển chi tiết danh sách)
  - `normal = 0.22s` (chuyển trang, hộp thoại modal, layout reflow thẻ)
  - `panel = 0.24s` (ngăn trượt drawer, thanh bên mobile)
  - `data = 0.30s` (cập nhật KPI `AnimatedNumber`, chuyển động tích hợp biểu đồ)
- **Đường cong (`MOTION_EASE`):**
  - `enter = [0.16, 1, 0.3, 1]` (giảm tốc gọn, dứt khoát, không nảy bounce)
  - `standard = [0.2, 0, 0, 1]` (chuyển bố cục layout mượt)
  - `exit = [0.4, 0, 1, 1]` (đóng nhanh gọn)
- **Thuộc tính tối ưu hiệu năng:** Chỉ animate các thuộc tính GPU-composited (`transform`, `opacity`). Không dùng `transition: all` và không animate `width`, `height`, `top`, `left`.
- **Giảm chuyển động (`prefers-reduced-motion`):**
  - Bọc gốc ứng dụng bằng `<MotionConfig reducedMotion="user">` (`MotionRoot`).
  - `AnimatedNumber` và `ChartCanvas` kiểm tra giảm chuyển động để tắt hoàn toàn interpolation / animation khi người dùng bật `prefers-reduced-motion: reduce`.
  - CSS `ds.css` có quy tắc `@media (prefers-reduced-motion: reduce)` vô hiệu hóa toàn bộ transition/pulse.

## 3. Thành phần chuẩn trong `shared/motion.jsx`
- `MotionRoot`: cấu hình toàn cục `reducedMotion="user"`.
- `PageMotion`: chuyển cảnh trang nhẹ (`opacity` + `y: 6 → 0`).
- `AnimatedNumber`: nội suy số KPI mượt mà (`tabular-nums`).
- `MotionBanner`: hiện/ẩn thông báo phản hồi mượt qua `AnimatePresence`.
- `KpiGridSkeleton`, `CardGridSkeleton`, `TableSkeleton`, `ListSkeleton`, `PageLoadingSkeleton`: khung xương nhịp `opacity` dịu mắt thay cho chữ `"Đang tải…"`.
- `Modal`, `Drawer`, `Toast` (`shared/ui.jsx`) và `CommandPalette`, chỉ báo mục đang chọn `layoutId="mk-sidebar-indicator"` (`shared/Shell.jsx`) tích hợp sẵn `AnimatePresence` + `MOTION_VARIANTS`.

## 4. Ràng buộc chống lạm dụng
- Không dùng bounce spring, parallax, hiệu ứng lặp vô hạn (ngoại trừ nhịp `opacity` dịu của skeleton khi đang tải thật), hay animation cản trở tốc độ thao tác nghiệp vụ.
- Biểu đồ tuân theo [ADR 0018](0018-dung-chartjs-cho-toan-bo-bieu-do.md): sử dụng animation tích hợp của thư viện biểu đồ (`Chart.js`, đồng bộ `duration: 280ms`, `easeOutQuart`, tôn trọng `prefers-reduced-motion`).
