---
status: accepted
---
# Trang, luồng, tiện ích và trợ lý dùng chung Dịch vụ

Không nơi nào tự viết truy vấn. Nơi dùng chỉ giữ khóa trỏ tới một Dịch vụ (tìm dòng, đọc dòng, tổng hợp, gọi HTTP) cấu hình trên một Kết nối, theo mô hình `core/integrations` và `core/services` của Baserow.

## Mọi dịch vụ chạy qua chuỗi kiểm quyền của lõi
- **Trang và Trang của tôi:** chạy với quyền người xem.
- **Luồng tự động của đơn vị:** chạy với quyền người xuất bản, kiểm lại mỗi lần chạy.
- **Luồng của gói:** chạy bằng danh tính gói (ADR 0011), có từ G7.
- **Biểu mẫu đích dòng:** chạy với quyền người gửi.
- **Trợ lý:** chạy với quyền người hỏi.

## Hệ quả
- **Sửa một dịch vụ** là đổi cùng lúc trang, luồng và tiện ích dùng nó. Vì vậy màn sửa phải liệt kê nơi dùng trước khi lưu.
- **Ví dụ:** trang Tổng quan và luồng Nhắc hạn của gói Giao việc cùng dùng dịch vụ "Việc cần nhắc". Điều kiện riêng của luồng, như "chưa nhắc hôm nay", đặt trong luồng, không đặt trong dịch vụ.
