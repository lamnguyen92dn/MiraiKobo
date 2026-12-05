---
status: accepted
---
# Công thức đầy đủ, dịch sang SQL từ cây cú pháp

## Ngôn ngữ
MiraiKobo làm ngôn ngữ công thức ngang Baserow: 118 hàm, 14 nhóm, chia hai đợt. Ngữ pháp và hệ kiểu chép từ Baserow (MIT).

## Cách chạy
- **Bảng nội bộ:** phần sinh mã viết lại, dịch sang SQL bằng `psycopg.sql`.
- **Bộ dữ liệu đọc trực tiếp và API:** dùng bộ tính bằng Python.

## An toàn
- Chỉ dịch từ cây cú pháp.
- Hàm phải nằm trong danh sách trắng.
- Giá trị luôn là tham số.
- Có giới hạn độ sâu và thời gian chạy.

## Lý do
Công thức là chỗ nối dữ liệu, luồng và trang (ví dụ Tình trạng thời hạn của gói Giao việc). Nếu chỉ tính ở trình duyệt thì không lọc, nhắc hay tổng hợp được trên máy chủ.
