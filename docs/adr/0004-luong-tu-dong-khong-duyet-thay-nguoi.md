---
status: accepted
---
# Luồng tự động không duyệt, không gửi hồ sơ thay người

## Được và không được
- **Được làm:** nhắc việc, thông báo, đồng bộ, ghi vào bảng nội bộ, gọi HTTP tới máy chủ đã khai.
- **Không có bước nào:** duyệt hồ sơ, gửi hồ sơ thay người, ghi vào nguồn ngoài.
- **Kiểm khi duyệt gói:** gói do đơn vị gửi lên bị kiểm các luật này, có lỗi thì không duyệt được.

## Khi việc cần đổi theo hồ sơ
Luồng chỉ phản ứng **sau khi** người đã duyệt, bằng các luồng "Áp kết quả…".

## Hệ quả ở gói Giao việc
- **"Mở lại để nhập lại hồ sơ":** thành một cờ trên dòng cộng một thông báo kèm liên kết biểu mẫu điền sẵn.
- **Hồ sơ đang chờ của việc bị hủy:** do lõi hồ sơ tự đóng, không do luồng.

## Lý do
Đây là nguyên tắc "Người quyết định" của lõi. Đã có luồng tự duyệt thì không còn ai chịu trách nhiệm về quyết định.
