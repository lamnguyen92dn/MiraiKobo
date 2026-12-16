## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for lamnguyen92dn/MiraiKobo, via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Quy chuẩn kiến trúc & giao diện (bắt buộc)

### Biểu đồ, đồ thị và so sánh (`Chart.js` — ADR 0018)

- Toàn bộ biểu đồ (cột, thanh ngang, so sánh đa chuỗi, vành khuyên/tròn, đường xu hướng, biểu đồ kết hợp) trong Frontend **bắt buộc dùng `chart.js`** thông qua `frontend/src/shared/charts.jsx` (`BarChart`, `HorizontalBarChart`, `DoughnutChart`, `LineChart`, `ChartCanvas`). Không tự vẽ biểu đồ bằng `<div>` CSS hoặc `<svg>` thủ công.
- **Tránh lỗi khi triển khai:**
  - Dùng đăng ký tree-shakable `Chart.register(...)` trong `shared/charts.jsx` (không import `chart.js/auto`).
  - Luôn bọc `<canvas>` trong thẻ `relative w-full min-w-0` có `height` tường minh + `maintainAspectRatio: false` để không bị lỗi co giãn trong CSS Grid/Flex.
  - Luôn gọi `chart.destroy()` trong `useEffect` cleanup để tránh lỗi `"Canvas is already in use"` với React 19 StrictMode / HMR.
  - Dùng `CHART_COLORS`, font `Be Vietnam Pro` và định dạng số `vi-VN` (`fmtVi`).

### Kho tính năng độc lập & Đồ thị phụ thuộc (ADR 0017)

- Không dùng mô hình gói gộp `"Bộ Giao việc"`; tách nhỏ từng tính năng thành gói độc lập ngang hàng trong Kho tính năng với đồ thị phụ thuộc `requires` (bắt buộc), `enhances` (liên kết mở rộng tùy chọn) và reverse dependency guard khi tắt/gỡ.
- Không tích hợp Trợ lý AI vào lõi sản phẩm; `LangBot` là một gói tính năng độc lập trong Kho tính năng vận hành qua CLI `lbctl`.

### Motion Design System (`motion/react` — ADR 0019)

- Dùng `motion/react` thông qua `frontend/src/shared/motion.jsx` (`MotionRoot`, `PageMotion`, `AnimatedNumber`, `MotionBanner`, `MOTION_VARIANTS`, `MOTION_TRANSITION`, các thành phần `*Skeleton`) kết hợp Tailwind/CSS cho micro-interaction đơn giản.
- Luôn ưu tiên `transform` và `opacity`, tôn trọng `prefers-reduced-motion` (`<MotionConfig reducedMotion="user">`), không dùng bounce, parallax hay animation làm chậm thao tác nghiệp vụ.

### Chuẩn Tương tác UI/UX & Lớp nổi (ADR 0020)

- Mọi lớp nổi (`PopoverMenu`, dropdown, `Modal`, `ConfirmDialog`, `Drawer`, `CommandPalette`, `LangBotDrawer`, mobile drawer) **bắt buộc** dùng tầng chuẩn tại `frontend/src/shared/overlay.jsx` (`useDismissableLayer`, `PopoverMenu`, `useBackdropPointerClose`) và `frontend/src/shared/ui.jsx`. Không tự viết `Escape` listener hay `onClick` nền mờ rời rạc.
- **Quy tắc bất biến:**
  - **Light dismiss:** Popover/Menu bắt buộc đóng khi `pointerdown` (capture phase) ra ngoài vùng menu & nút mở (không kéo lại focus), khi `Tab` rời menu và khi đổi route (`hashchange`). Render qua `Portal` kèm kẹp mép khung nhìn (viewport clamping) để không bị cắt bởi `overflow: hidden`.
  - **LIFO `Escape` Stack:** Bấm `Escape` chỉ đóng **duy nhất lớp nổi trên cùng** và trả focus về nút kích hoạt.
  - **Backdrop Drag-Select Guard:** Không dùng `onClick` trên nền mờ; chỉ đóng khi `pointerdown` bắt đầu trực tiếp trên nền mờ (tránh bôi đen chữ kéo ra ngoài làm mất form).
  - **Scroll Lock & Z-Index:** Dùng thang biến `--z-popover (1000) < --z-drawer (1100/1110) < --z-modal (1200) < --z-tooltip (1300) < --z-toast (1400)` và khóa cuộn nền đếm tham chiếu.
  - **Keyboard APG:** Đầy đủ `aria-haspopup`, `aria-expanded`, `aria-controls`, điều hướng `ArrowDown`/`ArrowUp`/`Home`/`End` trong menu và Command Palette.
- **Cổng QA bắt buộc:** Mọi thay đổi tính năng/giao diện phải kiểm thử qua **Unit + Playwright E2E + 3 Subagent đối kháng** (Chuyên gia sử dụng, Người khờ khờ, Người phá hoại) → sửa hết lỗi → xác minh lại trước khi hoàn tất.
