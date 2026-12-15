# Mockup

Mockup các màn MiraiKobo, viết bằng React + Tailwind. Thư mục này là nơi sửa mockup; không dùng canvas trên claude.ai.

## Xem

- Ảnh: `anh/` có ảnh PNG trạng thái mặc định của từng màn, rộng 1440 px, dùng để chèn vào slide. Tên file bắt đầu bằng mã màn (1a, 2b, 7c…), giống mã trong `docs/man_hinh/`.
- Bấm thử: cần Node.js. Chạy trong `docs/mockups`:
  ```sh
  npm install
  npm run dev        # mở http://127.0.0.1:5180
  ```
  Trang đầu là danh sách màn theo hàng. Mỗi màn có địa chỉ `#/<Tên>`, ví dụ `#/GvPack`. Bấm `Esc` để về danh sách.

## Cấu trúc

| Thư mục / file | Nội dung |
|---|---|
| `src/screens/<Tên>.jsx` | Một màn. Dữ liệu mẫu là hằng số đầu file; trạng thái (thẻ, hộp thoại, lựa chọn) dùng `useState` / `useMergeState` |
| `src/screens.js` | Danh sách màn theo hàng: tên file, mã, tên màn, chiều cao ảnh chụp |
| `src/shared/Shell.jsx` | Khung trang: thanh trên di động, menu trái (tìm kiếm, nhóm mục, Trợ lý, người đăng nhập) |
| `src/shared/ui.jsx` | Thành phần dùng chung: `PageHeader`, `Help` (ngăn kéo hướng dẫn), `Tip`, `HelpTip`, `Badge`, `Stepper`, `Drawer`, `Modal`, `ConfirmDialog`, `EmptyState`, `Section`, `Toolbar`, `SearchInput`, `Toast`, `Skeleton` |
| `src/ds.css` | Hệ thiết kế của mockup: token trung tính và trạng thái, cỡ, bo góc; chỉnh các lớp của `styles.css` cho gọn |
| `src/shared/nav.js` | Menu trái dùng chung cho màn mới (quản trị hệ thống, người dùng Giao việc, người dựng gói) |
| `src/shared/dc.js` | `useMergeState` (state gộp như `setState`), `css()` (chuỗi style thành object) |
| `src/app.css` | Theme Tailwind lấy từ biến của `styles.css` và `ds.css`; khoảng cách 4px một bậc; chữ 5 bậc |
| `anh/` | Ảnh PNG của từng màn |
| `cong_cu/` | Chụp ảnh, so ảnh, đổi CSS sang lớp Tailwind. Xem `cong_cu/README.md` |

## Hệ thiết kế

Ứng dụng nghiệp vụ dùng hằng ngày: sáng, gọn, mật độ cao. Mọi màn dùng chung một bộ token và thành phần.

- **Màu**: trắng và thang slate cho nền, chữ, viền; một màu nhấn xanh (`--primary` của `styles.css`). Xanh lá, hổ phách, đỏ chỉ cho trạng thái nghiệp vụ (`chip-ok`, `chip-warn`, `chip-err`). Lớp Tailwind: `text-strong / fg / subtle / muted / faint`, `bg-subtle-bg / sunken / primary-50 / primary-100`, `border-line / line-strong / primary-200`.
- **Chữ**: 5 bậc, không dùng cỡ lẻ `text-[13.5px]`. `text-xs` 12 phụ, nhãn cột, huy hiệu · `text-sm` 13 ô điều khiển, ô bảng · `text-base` 14 thân · `text-lg` 16 tiêu đề khối · `text-xl` 20 tiêu đề trang, số liệu. Số dùng `tabular-nums`.
- **Hình khối**: nút và ô nhập cao 32px (`sm` 28px), bo 6px; khối bo 8px, viền 1px, không bóng; huy hiệu bo 4px. Không lồng khối có viền trong khối có viền: trong một khối, chia bằng đường kẻ hoặc nền `bg-subtle-bg`.
- **Đầu trang**: `PageHeader` gồm đường dẫn, tiêu đề, trạng thái, dữ kiện ngắn, thao tác, nút Hướng dẫn, thẻ. Không có câu mô tả dưới tiêu đề. Mỗi vùng tối đa một nút chính.
- **Nội dung**: màn mở ra là thấy dữ liệu và thao tác, không phải đoạn giải thích.
  - Hướng dẫn dài của màn: prop `help` của `PageHeader` (ngăn kéo bên phải).
  - Giải thích ngắn cho một trường, cột, nút: `HelpTip` hoặc `Tip`.
  - Banner trên màn chỉ cho: rủi ro mất dữ liệu, thao tác không hoàn tác, điều kiện bắt buộc, lỗi dữ liệu, ảnh hưởng hệ thống đang chạy.
  - Lỗi nhập hiện ngay dưới ô. Danh sách rỗng dùng `EmptyState` nói thao tác tiếp theo.
  - Câu chữ ngắn, rõ, hướng tới thao tác. Không lặp lại tiêu đề, không giải thích cách hệ thống chạy bên trong, không emoji.

## Quy ước

- Kiểu dáng là lớp của `frontend/src/styles.css` (giữ nguyên, không sửa từ đây), lớp của `src/ds.css` và lớp tiện ích Tailwind. Không tạo file CSS riêng cho màn.
- Thứ tự lớp: `styles.css` < `ds.css` < tiện ích Tailwind. Quy tắc trong `ds.css` thắng mọi biến thể của `styles.css` bất kể độ cụ thể, nên khi chỉnh lớp chung (ví dụ `.btn`) phải đặt lại các biến thể bị ảnh hưởng.
- Tailwind không bật preflight, vì `styles.css` đã là nền.
- Màn trông như sản phẩm thật: không có câu hướng dẫn hay chú thích cho người xem mockup.
- Dữ liệu mẫu theo bộ chuẩn: Công ty Demo, các phòng và người dùng trong `src/shared/nav.js`.
- Thêm màn:
  1. Tạo `src/screens/<Tên>.jsx`.
  2. Thêm một dòng vào `src/screens.js`.
  3. Viết mô tả ở `docs/man_hinh/`.
  4. Kiểm tra: `node cong_cu/kiem_ds.mjs <Tên>`, `npx vite build`, `node cong_cu/do_man.mjs --write <Tên>`.
  5. Chụp ảnh bằng `sh cong_cu/chup_anh.sh <Tên>`.
