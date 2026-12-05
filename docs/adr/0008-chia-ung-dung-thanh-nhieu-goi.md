---
status: accepted
---
# Một ứng dụng lớn được chia thành nhiều gói có gói cần và phần mở rộng

Ngày 04/12/2026 chọn chia GIAOVIEC thành 10 gói trong kho tính năng thay vì một gói lớn có công tắc từng phần. 10 gói: Giao việc, Nhắc hạn, Báo cáo tuần, Dự án, Điểm K tháng, KNL, Hồi tố, Kho tài liệu, Báo cáo tổng hợp, Mức độ dùng AI. Thêm "Bộ Giao việc" để cài cả 10 gói một lần.

## Cơ chế
- **Manifest:** khai `requires` (gói cần) và `enhances` (gói tùy chọn).
- **Phần mở rộng:** khai thêm trường, thẻ trang, loại hồ sơ hay báo cáo vào gói khác. Phần mở rộng chỉ chạy khi cả hai gói cùng được cài và cùng được giao cho đơn vị.
- **Kiểm phụ thuộc:** khi cài, gỡ và giao gói cho đơn vị.

## Lý do
- Đơn vị cài đúng phần mình cần.
- Gói cập nhật độc lập.
- Gói khác dùng lại được gói lõi Giao việc.

## Phương án đã loại
Một gói có công tắc từng phần, như GIAOVIEC đang làm. Cách này đơn giản hơn nhưng phần nào cũng phải đi cùng phiên bản gói lớn, và không gói nào khác dùng lại được.

## Hệ quả
- **Bảng mới:** cần `feature_pack_dependencies`, `pack_extensions`, `pack_unit_settings` (G7).
- **Thứ tự cập nhật:** cập nhật gói lõi phải giữ tương thích với phần mở rộng của gói khác, hoặc nâng phiên bản tối thiểu.
