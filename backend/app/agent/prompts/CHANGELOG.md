# Phiên bản system prompt

| Phiên bản | Ngày | Thay đổi | Lý do |
|---|---|---|---|
| system_v1 | 01/10/2026 | Bản đầu: vai trò trợ lý và phụ lục vận hành công cụ (không có công cụ gửi, đọc readiness, chỉ mở giao diện khi trạng thái READY_*) | Thiết kế ban đầu; chạy thử với gateway |
| system_v2 | 01/10/2026 | Thêm quy tắc dùng `update_draft` khi ngữ cảnh máy chủ đã có bản nháp hiện tại | Ca "đổi ngày sau khi mở nháp" |
| system_v3 | 01/10/2026 | Không mặc định ANNUAL khi người dùng chỉ nói "nghỉ"; không tự thêm năm cho ngày thiếu năm | Lỗi quan sát khi chạy thử |
| system_v4 | 01/10/2026 | "nghỉ phép" = ANNUAL, không hỏi lại; lập nháp trong cùng lượt | Lỗi quan sát khi dùng thử giao diện bản Docker |
| system_v5 | 02/10/2026 | Prompt lõi cho catalog capability động: chỉ quy tắc discover/describe/execute, phạm vi dữ liệu, lỗi có mã; bỏ phụ lục theo tên công cụ/chức năng. Ở READY_TO_PREFILL lập nháp và mở biểu mẫu ngay thay vì hỏi trước; xưng hô trung tính | Bộ công cụ chuyển sang 3 công cụ lõi |
| system_v6 | 02/10/2026 | Như v5, bỏ câu "APP_CONFIG_DEMO là giả định thử nghiệm / môi trường mô phỏng"; không thêm ghi chú về bộ quy tắc/phiên bản đã dùng, không nhắc mã nội bộ của bộ quy tắc, gọi hệ thống/nhóm quyền bằng tên | Triển khai trong công ty: bỏ nhãn giả lập/demo khỏi chữ hiển thị. Nội dung nghiệp vụ không đổi so với v5 |

`c0_rules_v*`: phụ lục quy tắc, chỉ nạp ở chế độ C0 khi `APP_ENV=eval_sandbox`.

SHA-256: system_v1 `2aa3e312…40e7`; system_v2 `bfdd7e32…4d1c`; system_v3 `9a5defe5…807e`; system_v4 `7ccec91d…`; system_v5 `06e8e2c3…` (bản đầu `ab914d89…`); system_v6 `527dc4de…`; c0_rules_v1 `a876f18c…b5b2`.
