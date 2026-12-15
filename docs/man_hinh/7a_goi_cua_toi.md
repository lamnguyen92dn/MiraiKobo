# 7a · Gói của tôi

- **Mockup:** [docs/mockups/src/screens/MakerPacks.jsx](../mockups/src/screens/MakerPacks.jsx)
- **Giai đoạn:** G9 (xưởng dựng gói, tầng phát hành, vận hành; ADR 0010, 0011; bảng `pack_workspaces`, `feature_pack_versions`, `pack_feedback`, `pack_health_daily` ở §5)
- **Người dùng:**
  - người dựng (mockup: Phạm Thu Hà · Chuyên viên · Phòng Tổng hợp): thấy gói mình dựng hoặc bảo trì;
  - quản trị đơn vị: thấy thêm mọi gói mà đơn vị mình là chủ gói;
  - người không có quyền dựng không thấy mục này trên thanh bên.
- **Đường vào:** thanh bên "Dựng gói › Gói của tôi". Nhóm "Dựng gói" chỉ hiện với người được cấp quyền dựng.

## Mục đích
Một chỗ cho người dựng thấy mọi gói mình phụ trách: mỗi gói đang ở tầng nào, phiên bản nào chạy, phiên bản nào đang dựng hay chờ duyệt, bao nhiêu đơn vị dùng, có lỗi hay phản hồi nào cần xử lý. Từ đây mở xưởng dựng, đóng gói từ những gì đơn vị đã dựng, hoặc tạo gói mới.

## Bố cục
- **Đầu trang:**
  - đường dẫn "Dựng gói › Gói của tôi", tiêu đề "Gói của tôi";
  - nút "Hướng dẫn" mở ngăn giải thích tầng phát hành, người bảo trì, tạo gói, được mời thử và đề nghị loại mới;
  - nút "Đóng gói từ có sẵn" (sang 7c) và nút chính "Tạo gói" (menu: "Từ đầu", "Từ mẫu khởi đầu"). "Từ đầu" mở hộp nhập tên gói, chủ gói Phòng Tổng hợp; "Từ mẫu khởi đầu" mở hộp chọn một trong 6 mẫu.
- **Hàng số liệu:**
  - "3 gói đang dựng hoặc bảo trì";
  - "40 đơn vị đang dùng";
  - "2.828 lượt chạy luồng 7 ngày" (cộng lượt chạy của Theo dõi chấm công 2.520 và Đăng ký suất ăn 308 ở 7g);
  - "3 lỗi 7 ngày" (đỏ);
  - "2 phản hồi chưa trả lời" (mỗi gói đang chạy một câu).
- **Thẻ:** "Đang dựng và bảo trì" · "Được mời thử" · "Đề nghị loại mới".
- **Bảng gói** (thẻ đầu), rộng hết trang. Cột: Gói, Tầng, Phiên bản, Người bảo trì, Đơn vị dùng, Lỗi 7 ngày, Phản hồi, Việc tiếp theo.
  - Dưới tên gói có một dòng mô tả ngắn. Cột Phản hồi ghi tổng số và dòng nhỏ "n chưa trả lời". Số lỗi lớn hơn 0 hiện chip đỏ.
  - **Đăng ký suất ăn:**
    - tầng "Chia sẻ có mời";
    - phiên bản "0.9.2 đang chạy · 1.0.0 chờ duyệt kho";
    - người bảo trì Phạm Thu Hà, Lê Minh Tâm;
    - "2 đơn vị · 76 người", lỗi 0, phản hồi 2 (1 chưa trả lời);
    - việc tiếp theo "Chờ duyệt kho từ 03/12 · hạn 08/12".
  - **Theo dõi chấm công:**
    - tầng "Toàn công ty", phiên bản "1.0.2", dòng nhỏ "tự duyệt 28/11";
    - người bảo trì Phạm Thu Hà, Lê Minh Tâm;
    - "38 đơn vị · 1.180 người", lỗi 3 (đỏ), phản hồi 4 (1 chưa trả lời);
    - việc tiếp theo "Luồng Nhắc chấm công lỗi 3 lần ngày 04/12".
  - **Sổ trực lễ tân:**
    - tầng "Nháp", phiên bản "0.2.0 đang dựng";
    - người bảo trì Phạm Thu Hà;
    - "Mời thử: Tổ Lễ tân", lỗi "–", phản hồi 0;
    - việc tiếp theo "Kiểm tự động: 1 lỗi".
- **Ba thẻ dưới bảng**, xếp cạnh nhau (bảng tám cột cần đủ bề rộng nên không đặt cột phải):
  - **"Việc cần làm"**, mỗi việc có ô đánh dấu xong, dòng nguồn và liên kết "Trả lời", "Xem lỗi", "Mở xưởng":
    - "Trả lời câu hỏi của Phòng Kỹ thuật về Đăng ký suất ăn";
    - "Xem lỗi luồng Nhắc chấm công (04/12 07:00)";
    - "Sổ trực lễ tân: đổi người trực cụ thể thành tham số khi cài".
  - **"Quyền dựng của tôi":**
    - "Do Nguyễn Văn An cấp ngày 15/10/2026";
    - "Phạm vi: Phòng Tổng hợp và đơn vị con";
    - "Tự phát hành tới tầng Chia sẻ có mời. Tầng Toàn công ty cần duyệt kho.";
    - thanh bốn tầng "Trong đơn vị", "Chia sẻ có mời" (xanh, "Tự phát hành"), "Toàn công ty", "Chính thức" (xám, "Cần duyệt kho").
  - **"Hỗ trợ người dựng":** "Hướng dẫn dựng gói", "Mẫu khởi đầu (6)", "Kênh hỏi đáp của người dựng".
- **Thẻ "Được mời thử":** gói của đơn vị khác mời Phòng Tổng hợp dùng thử. Mockup: "Theo dõi đào tạo 0.3.0 · Phòng PTPM", mời 01/12 đến 15/12, "Chưa chạy thử", nút "Từ chối" và "Mở chạy thử".
- **Thẻ "Đề nghị loại mới":** đề nghị gửi đội phát triển khi cần một loại chưa có. Mockup: "Phần tử Lịch tuần kéo thả · cho gói Sổ trực lễ tân · Đang xem xét · gửi 20/11". Nút "Gửi đề nghị loại mới" mở hộp: "Loại cần thêm" (bắt buộc), "Dùng để làm gì", "Cho gói"; gửi xong thêm một dòng "Đã gửi".

## Dữ liệu
- `pack_workspaces`: gói đang dựng, chủ gói (đơn vị), người dựng, người bảo trì, người được mời thử.
- `feature_pack_versions`: phiên bản, tầng phát hành, trạng thái duyệt.
- `pack_health_daily`: số đơn vị, người dùng, lượt chạy luồng, lỗi theo ngày.
- `pack_feedback`: hỏi đáp, báo lỗi, đánh giá, trạng thái trả lời.
- Quyền dựng: quyền của lõi, do quản trị đơn vị cấp, có phạm vi đơn vị.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Bấm một gói | Người dựng | Mở xưởng dựng gói của gói đó (7b) |
| Đóng gói từ có sẵn | Người dựng | Sang 7c |
| Tạo gói › Từ đầu / Từ mẫu khởi đầu | Người dựng | Tạo không gian dựng mới, bảng thử trong schema `kobo_dev` |
| Bấm số lỗi | Người dựng | Mở thẻ "Sức khỏe" của gói đó (7g, góc nhìn chủ gói) |
| Bấm số phản hồi | Người dựng | Mở thẻ "Hỏi đáp và báo lỗi" của trang gói (7f) |
| Gửi đề nghị loại mới | Người dựng | Ghi đề nghị cho đội phát triển; theo dõi ở thẻ "Đề nghị loại mới" |

## Quy tắc và thông báo
- Gói ở tầng Toàn công ty trở lên phải có ít nhất 2 người bảo trì. Thiếu thì dòng gói có chip "Thiếu người bảo trì" và không gửi được bản mới.
- Người dựng chỉ thấy gói mình dựng hoặc bảo trì; quản trị đơn vị thấy mọi gói của đơn vị mình.
- Người bảo trì nghỉ việc: quản trị đơn vị chủ gói nhận thay; gói vẫn chạy, vì gói chạy bằng danh tính gói (ADR 0011).

## Trạng thái
- **Rỗng:** "Bạn chưa dựng gói nào. Đóng gói từ bảng, biểu mẫu, luồng mà đơn vị đang dùng, hoặc bắt đầu từ mẫu."
- **Gói bị tạm dừng:** chip "Tạm dừng" kèm lý do của quản trị hệ thống.
- **Không có quyền dựng:** không thấy mục trên thanh bên; mở thẳng đường dẫn thì báo "Bạn chưa được cấp quyền dựng gói. Liên hệ quản trị đơn vị."

## Liên quan
7b, 7c, 7f, 7g; 2d (thẻ Chờ duyệt); ADR 0010, 0011; G9 ở kế hoạch.

## Nghiệm thu
- [ ] Người dựng thấy đúng các gói mình dựng hoặc bảo trì, kèm tầng và phiên bản.
- [ ] Số lỗi và phản hồi khớp với 7g và 7f.
- [ ] Người không có quyền dựng không thấy nhóm "Dựng gói".
