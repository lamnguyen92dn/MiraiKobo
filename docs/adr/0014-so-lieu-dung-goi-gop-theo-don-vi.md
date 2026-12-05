---
status: accepted
---
# Số liệu dùng gói: gộp theo đơn vị; xem theo từng người chỉ quản trị hệ thống, có nhật ký

Kho cần trả lời được:
- ai đang dùng bản nào;
- gói nào và phần nào trong gói được dùng nhiều hay ít;
- trong lúc triển khai theo đợt, bản mới tốt hơn hay kém hơn bản cũ (ADR 0012).

Muốn vậy phải ghi lại việc dùng. Nhưng số liệu theo từng người là thông tin cá nhân về thói quen làm việc. Nó không nên đi tới đơn vị khác, chẳng hạn chủ gói.

Vì vậy:
- **Ghi ở một cửa.** Sự kiện dùng được ghi ở chuỗi kiểm quyền (4.5) và lớp dịch vụ (4.7), nơi đã biết gói, phiên bản, đơn vị và người.
  - Ghi theo lô, chạy nền, không làm chậm thao tác.
  - Chỉ ghi đối tượng và thao tác: mở trang, gửi biểu mẫu, tạo hoặc sửa dòng, chạy luồng, lỗi, thời gian xử lý. Không ghi nội dung dữ liệu.
- **Hai lớp lưu.**
  - `usage_events`: sự kiện thô, giữ 90 ngày.
  - `pack_usage_daily`: gộp theo gói, phiên bản, đơn vị và ngày, giữ lâu dài.
- **Ai xem được gì.**

  | Người xem | Thấy |
  |---|---|
  | Chủ gói, người bảo trì | Số gộp theo đơn vị và theo bản của gói mình |
  | Quản trị đơn vị | Số gộp của đơn vị mình và các đơn vị con |
  | Quản trị hệ thống | Mọi số gộp; thêm nút "Xem theo người" |

  - **"Xem theo người"** bắt buộc nhập lý do. Mỗi lần xem ghi `audit_events` (ai xem, gói nào, đơn vị nào, lý do). Chỉ dùng để hỗ trợ và xử lý sự cố.
  - **Nhóm dưới 5 người** thì hiện "< 5" thay cho con số, để không suy ra được từng người.

Các phương án đã loại:
- **Cho chủ gói xem theo từng người:** lộ thói quen làm việc của người ở đơn vị khác cho chủ gói.
- **Không đo gì:** không biết bản mới tốt hơn hay kém đi, cũng không dọn được gói được giao mà không ai dùng.
