# Mockup

Bản gốc của 34 màn MiraiKobo. Thư mục này là nơi sửa mockup; không còn dùng canvas trên claude.ai.

| Thư mục / file | Nội dung |
|---|---|
| `*.dc.html`, `canvas.json` | Bản gốc của từng màn và bố cục canvas (6 hàng). Logic màn nằm trong `<script type="text/x-dc">`, lớp kiểu dáng lấy từ `frontend/src/styles.css`, lớp riêng khai trong `<helmet>` |
| `xem_tinh/` | Mỗi màn một file HTML tĩnh, đã nhúng `styles.css`, mở thẳng bằng trình duyệt. Hiện trạng thái mặc định, không bấm được |
| `anh/` | Ảnh PNG trạng thái mặc định của từng màn, rộng 1440 px, dùng để chèn vào slide |

Tên file trong `xem_tinh/` và `anh/` bắt đầu bằng mã màn (1a, 2b, 5e…), giống mã trong `docs/man_hinh/`. Sửa một màn `.dc.html` thì tạo lại file tương ứng trong `xem_tinh/` và `anh/`.

Công cụ kiểm tra, xuất ảnh và xếp canvas: xem `cong_cu/README.md`.
