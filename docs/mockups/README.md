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
| `src/shared/Shell.jsx` | Khung trang: thanh trên di động, menu trái, chân menu người đăng nhập |
| `src/shared/nav.js` | Menu trái dùng chung cho màn mới (quản trị hệ thống, người dùng Giao việc, người dựng gói) |
| `src/shared/dc.js` | `useMergeState` (state gộp như `setState`), `css()` (chuỗi style thành object) |
| `src/app.css` | Theme Tailwind lấy từ biến của `styles.css`; khoảng cách 4px một bậc |
| `anh/` | Ảnh PNG của từng màn |
| `cong_cu/` | Chụp ảnh, so ảnh, đổi CSS sang lớp Tailwind. Xem `cong_cu/README.md` |

## Quy ước

- Kiểu dáng là lớp của `frontend/src/styles.css` (giữ nguyên, không sửa từ đây) cộng lớp tiện ích Tailwind. Không tạo file CSS riêng cho màn.
- Tailwind không bật preflight, vì `styles.css` đã là nền. Lớp tiện ích luôn thắng `styles.css`.
- Màn trông như sản phẩm thật: không có câu hướng dẫn hay chú thích cho người xem mockup.
- Dữ liệu mẫu theo bộ chuẩn: Công ty Demo, các phòng và người dùng trong `src/shared/nav.js`.
- Thêm màn:
  1. Tạo `src/screens/<Tên>.jsx`.
  2. Thêm một dòng vào `src/screens.js`.
  3. Viết mô tả ở `docs/man_hinh/`.
  4. Chụp ảnh bằng `sh cong_cu/chup_anh.sh <Tên>`.
