# ADR 0020: Chuẩn Tương tác UI/UX & Lớp nổi (Enterprise Interaction Standard)

- **Trạng thái:** Đã phê duyệt & bắt buộc áp dụng (2026-12-16)
- **Phạm vi:** Toàn bộ Frontend MiraiKobo (`frontend/src/`)
- **Tham chiếu chuẩn ngành:**
  - WAI-ARIA Authoring Practices Guide (APG) — Menu Button, Dialog (Modal), Disclosure & Popover Patterns
  - Radix UI `DismissableLayer` & React Aria Overlay Stack Architecture
  - WCAG 2.2 (Focus Appearance, Target Size Minimum, Keyboard No-Trap)
  - Nielsen Norman Group (NN/g) Enterprise SaaS Interaction & Progressive Disclosure Guidelines

## 1. Bối cảnh & Nguyên nhân gốc rễ

Trong quá trình kiểm thử thực tế, các lỗi tương tác lặp lại (ví dụ: bấm `+ Tạo mới` rồi bấm ra ngoài nhưng menu không đóng; mở `Modal`/`CommandPalette` khi đang mở `Drawer` bị đè sai thứ tự `z-index` hoặc bấm `Esc` đóng cùng lúc cả 2 lớp; kéo bôi đen chữ trong input rồi thả chuột ra ngoài nền mờ làm đóng mất biểu mẫu; menu trong thanh điều hướng thu gọn 60px bị cắt bởi `overflow: hidden`) đều xuất phát từ **một nguyên nhân duy nhất**: từng màn hình/component tự viết `useState` + `window.addEventListener("keydown")` + `onClick` rời rạc thay vì dùng **một tầng quản lý lớp nổi (Overlay Layering System) thống nhất**.

## 2. Chuẩn bắt buộc cho mọi Lớp nổi (Overlay Contract)

Mọi thành phần nổi trên giao diện (`PopoverMenu`, `Modal`, `ConfirmDialog`, `Drawer`, `CommandPalette`, `LangBotDrawer`, `MobileNavDrawer`) **bắt buộc** đi qua `frontend/src/shared/overlay.jsx` (`useDismissableLayer`, `PopoverMenu`, `useBackdropPointerClose`) hoặc các thành phần bao bọc chuẩn trong `frontend/src/shared/ui.jsx`. **Cấm tự viết lại `window.addEventListener("keydown")` cho `Escape` hoặc `onClick` nền mờ ở từng màn hình.**

### 2.1. Quy tắc Light Dismiss (Bấm ra ngoài)
- Mọi **Popover / Menu / Dropdown** không chặn nền (`non-modal`) phải lắng nghe `pointerdown` ở **capture phase** (`document.addEventListener("pointerdown", handler, true)`). Dùng capture phase đảm bảo kể cả khi card, bảng hoặc biểu đồ gọi `stopPropagation()`, bấm ra ngoài vẫn đóng menu 100%.
- Bỏ qua các cú bấm nằm bên trong `containerRef` hoặc `triggerRef`.
- Khi đóng do bấm ra ngoài, **không kéo lại focus về nút mở (no focus theft)** để người dùng tương tác trực tiếp với mục họ vừa bấm.

### 2.2. Ngăn xếp `Escape` theo chuẩn LIFO (Top-most Layer Only)
- Toàn ứng dụng dùng **một ngăn xếp lớp nổi dùng chung (`overlayStack`)**.
- Khi bấm phím `Escape`, **chỉ lớp trên cùng (top-most layer)** được đóng và chặn lan truyền (`preventDefault` + `stopPropagation`).
- Ví dụ: đang mở `Drawer` (lớp 1) -> mở `ConfirmDialog` hoặc `CommandPalette` (lớp 2) -> bấm `Escape` lần 1 chỉ đóng lớp 2 và giữ nguyên lớp 1; bấm `Escape` lần 2 mới đóng lớp 1.
- Đóng bằng `Escape` bắt buộc trả focus về nút kích hoạt (`triggerRef` hoặc `document.activeElement` trước khi mở).

### 2.3. Bảo vệ thao tác kéo chọn chữ trên Nền mờ (Backdrop Drag-Select Guard)
- **Cấm dùng `onClick={onClose}` trực tiếp trên lớp nền mờ (backdrop)** của `Modal` / `Drawer`.
- Bắt buộc kiểm tra cú nhấn bắt đầu (`onPointerDown`) có nằm trực tiếp trên chính backdrop (`e.target === e.currentTarget`) hay không. Nếu người dùng nhấn chuột trong ô `<input>` bên trong modal để bôi đen văn bản rồi kéo thả ra ngoài backdrop, hộp thoại **tuyệt đối không được đóng**.

### 2.4. Tự động đóng theo ngữ cảnh (Tab & Route Change)
- **Non-modal Popover/Menu:** Khi bấm `Tab` để chuyển focus ra khỏi menu, menu phải tự đóng và để trình duyệt chuyển focus tự nhiên sang phần tử kế tiếp (không bẫy focus).
- **Mọi lớp nổi:** Tự động đóng khi tuyến đường (`hashchange`) thay đổi để không bao giờ để lại menu/drawer mồ côi trên màn hình mới.

### 2.5. Portal & Chống cắt mép khung hình (Viewport Collision Clamping)
- Mọi `PopoverMenu` nổi trên khu vực có thể bị cắt (`sidebar` có `overflow: hidden`, `table-card`, thanh cuộn dọc) phải render qua `createPortal(..., document.body)` và định vị theo `getBoundingClientRect()` của nút kích hoạt, tự động kẹp tọa độ (`clamp`) trong khung nhìn (viewport) kể cả khi thanh điều hướng đang thu gọn `60px` hoặc trên màn hình hẹp.

### 2.6. Khóa cuộn nền (Reference-Counted Body Scroll Lock)
- Các lớp chặn nền (`Modal`, `ConfirmDialog`, `Drawer`, `CommandPalette`, `LangBotDrawer`, `MobileNavDrawer`) phải bật `lockBodyScroll: true`.
- Bộ khóa cuộn đếm tham chiếu (reference-counted) và bù `padding-right` bằng đúng độ rộng thanh cuộn để tránh giật ngang giao diện, đồng thời không mở khóa sớm khi đóng modal con trong lúc drawer cha vẫn đang mở.

### 2.7. Điều hướng bàn phím chuẩn WAI-ARIA APG
- **Nút mở Menu:** bắt buộc có `aria-haspopup="menu"`, `aria-expanded={open}`, `aria-controls={menuId}`.
- **Bên trong `PopoverMenu` (`role="menu"`):** hỗ trợ đầy đủ `ArrowDown`, `ArrowUp`, `Home`, `End` (xoay vòng qua các `role="menuitem"` không bị vô hiệu hóa), `Escape` đóng & trả focus, `Tab` đóng & đi tiếp.
- **`CommandPalette` (`Ctrl+K`):** hỗ trợ `ArrowDown`, `ArrowUp`, `Enter` chọn mục đang nổi bật, `Escape` đóng & trả focus.
- **`Modal` / `Drawer`:** `role="dialog"`, `aria-modal="true"`, `aria-label`, tự đưa focus vào hộp thoại khi mở (nếu chưa có phần tử `autoFocus` bên trong) và trả focus về phần tử kích hoạt khi đóng.

### 2.8. Thang phân tầng Z-Index thống nhất (`frontend/src/ds.css`)

Mọi lớp nổi bắt buộc dùng biến CSS chuẩn thay vì số `z-index` tùy tiện:

| Token CSS | Giá trị | Thành phần áp dụng |
|---|---:|---|
| `--z-sticky` | `100` | Header bảng cố định, thanh ngữ cảnh dính |
| `--z-nav-mobile` | `900` / `910` | Lớp mờ & thanh điều hướng trượt trên di động |
| `--z-popover` | `1000` | `PopoverMenu`, dropdown, lịch chọn ngày (`+ Tạo mới`, bộ lọc) |
| `--z-drawer` | `1100` / `1110` | `Drawer`, `FeatureStore` drawer, `LangBotDrawer` |
| `--z-modal` | `1200` | `Modal`, `ConfirmDialog`, `CommandPalette` (luôn nằm trên `Drawer`) |
| `--z-tooltip` | `1300` | `Tip` / `HelpTip` chú giải ngắn |
| `--z-toast` | `1400` | `Toast` thông báo nhanh sau thao tác |

## 3. Chuẩn Biểu mẫu, Phản hồi & Tinh gọn Giao diện

1. **Thông báo lỗi nội tuyến đúng chỗ:** Mọi lỗi validation hoặc lỗi API trong `Modal`/`Drawer` phải hiển thị ngay **bên trong** `Modal`/`Drawer` đó (có `role="alert"`), không đẩy ra banner phía sau nền mờ.
2. **Chống gửi trùng (Double-submit Guard):** Mọi nút lưu/gửi bất đồng bộ phải chuyển trạng thái `disabled` + nhãn `"Đang lưu…"` trong lúc chờ API.
3. **Show, Don't Tell:** Không đặt khối giải thích dài, callout vàng/xanh mô tả cách dùng phần mềm trên màn hình chính. Dùng đúng bố cục tự giải thích và `HelpTip` / `Help` drawer khi cần.
4. **Hiệu ứng Motion (`ADR 0019`):** Mọi lớp nổi xuất hiện/ẩn bằng `motion/react` (`transform` + `opacity`), tôn trọng `prefers-reduced-motion`, không bounce hay trễ thao tác.

## 4. Cổng kiểm thử bắt buộc trước khi bàn giao (Verification Gate)

Mọi thay đổi UI/UX chỉ được xem là hoàn tất khi vượt qua đủ 3 tầng kiểm chứng:
1. **Unit Tests (Vitest):** Kiểm thử `useDismissableLayer` & `PopoverMenu` (bấm ngoài ở capture phase, ngăn xếp `Escape` lồng nhau, phím mũi tên, `Tab`, `hashchange`, kéo chọn trên backdrop).
2. **E2E Tests (Playwright trên bản staging thực tế):** Xác nhận trực tiếp trên trình duyệt hành vi bấm ra ngoài, `Escape`, `Ctrl+K`, modal/drawer và không có lỗi console/network.
3. **Kiểm thử đối kháng 3 Subagent (3-Persona Adversarial QA):**
   - **Chuyên gia sử dụng (`Expert User QA`):** Kiểm tra phím tắt, luồng làm việc tốc độ cao, đóng/mở lồng nhau, thu gọn thanh điều hướng.
   - **Người khờ khờ (`Confused Novice QA`):** Bấm thử lung tung ra vùng trống/tiêu đề/bảng khi menu đang mở, kéo chọn chữ trong form, kiểm tra độ dễ hiểu.
   - **Người phá hoại (`Chaos Saboteur QA`):** Kiểm thử điều kiện biên, đóng mở liên tục, mở chồng nhiều lớp nổi, đổi tuyến đường giữa chừng, co khung hình hẹp/di động.
   - Mọi lỗi phát hiện phải được sửa triệt để và kiểm chứng lại trước khi chốt bàn giao.
