# Công cụ mockup

Chạy trong Git Bash, từ thư mục `docs/mockups`, sau khi đã `npm install`.

| Lệnh | Việc |
|---|---|
| `sh cong_cu/chup_anh.sh [Tên ...]` | Dựng app, chạy bản xem trước ở cổng 5181, chụp `anh/<mã>_<Tên>.png` bằng Edge. Chiều cao lấy từ `src/screens.js`. `OUT=<thư mục>` để chụp ra chỗ khác |
| `python -I cong_cu/so_anh.py <thư mục ảnh cũ> <thư mục ảnh mới> [thư mục ảnh khác biệt]` | So từng điểm ảnh hai bộ ảnh cùng tên, in tỉ lệ lệch; ảnh khác biệt tô đỏ chỗ lệch. Cần Pillow |
| `node cong_cu/tw.mjs "padding:1px 8px;color:#6b7280"` | Đổi khai báo CSS sang lớp Tailwind theo theme của mockup (`py-px px-2 text-muted`) |
| `cong_cu/tw_props.mjs` | Thư viện: tra thuộc tính CSS của một lớp Tailwind (`loadProps`) và gộp lớp không trùng thuộc tính (`mergeClasses`) |

Sửa một màn thì chụp lại ảnh của màn đó. Muốn chắc không đổi giao diện ngoài ý muốn, chụp trước khi sửa ra một thư mục khác rồi so bằng `so_anh.py`.
