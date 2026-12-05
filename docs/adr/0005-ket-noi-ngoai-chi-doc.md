---
status: accepted
---
# Mọi kết nối tới nguồn ngoài chỉ đọc

Giai đoạn đầu, CSDL và API ngoài chỉ được đọc: đọc trực tiếp, đồng bộ vào bảng nội bộ, hoặc nhập một lần.

## Khi cần ghi ra ngoài
- **Ghi dữ liệu:** phải đi qua một plugin khai báo rõ thao tác ghi.
- **Gửi tới máy chủ:** hoặc dùng bước gọi HTTP tới máy chủ đã khai.

## Lưu dữ liệu mình thêm
Dữ liệu MiraiKobo tự thêm cho nguồn ngoài nằm ở bảng nội bộ. Ví dụ: gắn phiên AI vào công việc.

## Lý do
Ghi ngược vào hệ thống khác cần quyền, đối soát và xử lý xung đột mà giai đoạn này chưa làm.
