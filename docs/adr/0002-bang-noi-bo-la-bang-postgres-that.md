---
status: accepted
---
# Bảng nội bộ là bảng Postgres thật trong schema riêng

Mỗi bảng nội bộ là một bảng thật `kobo_data.t_<id>`, mỗi trường là một cột `f_<id>`. Liên kết giữa hai bảng dùng bảng nối `l_<field_id>`.

Lý do: công thức dịch được sang SQL, lọc / sắp xếp / tổng hợp chạy trong CSDL, đặt được chỉ mục, và kiểu dữ liệu được CSDL ràng buộc.

## Cách đổi cấu trúc lúc đang chạy
- **Role:** dùng role riêng `kobo_ddl`, chỉ có quyền trên schema `kobo_data`.
- **Sinh lệnh:** lệnh sinh từ khai báo trường, không bao giờ từ chuỗi người dùng nhập.
- **Ngoài migration:** các lệnh này nằm ngoài `migrate.py`, nên checksum migration không đổi.

## Phương án đã loại
Một bảng `jsonb` chung. Phương án này đơn giản hơn nhưng công thức, sắp xếp, gom nhóm chậm và không ràng buộc được kiểu.
