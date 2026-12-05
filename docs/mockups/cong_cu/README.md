# Công cụ mockup

Chạy trong Git Bash, từ thư mục `docs/mockups`.

| Lệnh | Việc |
|---|---|
| `python -I cong_cu/kiem_tra_lop.py ../../frontend/src/styles.css <Màn>.dc.html` | Kiểm lớp CSS không có trong `styles.css` hay `<helmet>`, `sc-for`/`sc-if` nằm trong bảng, thẻ không cân. Phải in `ok` |
| `node cong_cu/kiem_tra_cho_trong.js <Màn>.dc.html` | Kiểm mọi `{{chỗ trống}}` đều có giá trị. Chỉ được còn `false true` |
| `node cong_cu/chay_thu.js <Màn>.dc.html '[{}, {"tab":"x"}]'` | Chạy logic của màn với từng trạng thái, báo lỗi nếu có |
| `sh cong_cu/xuat_anh.sh [Màn ...]` | Tạo lại `xem_tinh/` và `anh/` (cần Node.js và Edge) |
| `python -I cong_cu/xep_canvas.py canvas.json .` | Xếp lại `canvas.json` theo 6 hàng, tiêu đề và chiều cao lấy từ từng màn |

Thêm màn mới thì thêm một dòng vào danh sách hàng trong `xep_canvas.py`. Chiều cao màn là `"$preview":{"width":1440,"height":…}` trong file `.dc.html`.
