# 7g · Sức khỏe gói

- **Mockup:** [docs/mockups/src/screens/PackHealth.jsx](../mockups/src/screens/PackHealth.jsx)
- **Giai đoạn:** G9 (vận hành: sức khỏe gói, hạn mức, tạm dừng gói, ngừng phát triển; bảng `pack_health_daily` ở §5)
- **Người dùng:**
  - quản trị hệ thống (mockup: Trần Minh Quân): mọi gói đã cài, có nút "Tạm dừng gói";
  - chủ gói và người bảo trì: gói của mình, góc nhìn "Chủ gói" (mockup: Phạm Thu Hà).
- **Đường vào:**
  - quản trị hệ thống: thanh bên "Quản trị › Sức khỏe gói";
  - người dựng: số lỗi ở 7a;
  - mọi người: thông báo "Gói <tên> vượt hạn mức".

## Mục đích
Theo dõi mọi gói đang chạy:
- bao nhiêu đơn vị và người dùng;
- luồng chạy bao nhiêu lượt, lỗi bao nhiêu, chạy mất bao lâu;
- dung lượng, phản hồi còn mở.
Gói vượt hạn mức thì báo chủ gói. Có sự cố thì quản trị hệ thống tạm dừng mọi luồng của gói trên toàn công ty mà không mất dữ liệu.

## Bố cục
- **Đầu trang:**
  - đường dẫn "Quản trị › Sức khỏe gói", tiêu đề "Sức khỏe gói";
  - nút chọn góc nhìn "Quản trị hệ thống" · "Chủ gói";
  - chọn khoảng "7 ngày" · "30 ngày".
- **Hàng số liệu:**
  - "16 gói đã cài";
  - "1 gói cảnh báo";
  - "0 gói tạm dừng";
  - "9.870 lượt chạy luồng 7 ngày";
  - "4 lỗi 7 ngày".
- **Bảng gói.** Cột: Gói, Nguồn, Chủ gói, Đơn vị dùng, Người dùng 30 ngày, Lượt chạy 7 ngày, Lỗi 7 ngày, Thời gian chạy TB, Dung lượng, Trạng thái.
  - **Chính thức** (chủ gói Phòng CNTT):
    - Giao việc: 37 đơn vị, 1.120 người, 0 lượt, 0 lỗi, "–", 420 MB, "Ổn định";
    - Nhắc hạn: 37, 1.120, 4.212 lượt, 0 lỗi, 0,8 s, 12 MB, "Ổn định";
    - Nghỉ phép: 38, 1.204, 1.380 lượt, 1 lỗi, 0,6 s, 64 MB, "Ổn định";
    - Đặt phòng họp: 38, 860, 412 lượt, 0 lỗi, 0,4 s, 18 MB, "Ổn định";
  - **Đơn vị chia sẻ:**
    - Theo dõi chấm công: Phòng Tổng hợp, 38, 1.180, 2.520 lượt, 3 lỗi, 1,2 s, 180 MB, "Cảnh báo", dòng đang chọn;
    - Đăng ký suất ăn (0.9.2): Phòng Tổng hợp, 2, 76, 308 lượt, 0 lỗi, 0,5 s, 6 MB, "Ổn định";
  - dòng cuối "+ 10 gói khác của Bộ Giao việc". Gộp lại, vì số liệu đã có ở 5a.
- **Khung chi tiết gói đang chọn**, "Theo dõi chấm công 1.0.2":
  - **biểu đồ cột "Lượt chạy và lỗi 14 ngày":** cột lượt chạy theo ngày, chấm đỏ ngày có lỗi; ngày 04/12 có 3 lỗi;
  - **"Lỗi gần đây":** "04/12 07:00 · Luồng Nhắc chấm công · Nguồn Chấm công chưa đồng bộ xong (hrm_csdl quá thời gian chờ) · lặp 3 lần";
  - **"Hạn mức":**
    - "Lượt chạy 2.520 / 10.000 mỗi tuần";
    - "Dung lượng 180 MB / 1 GB";
    - "Thời gian chạy TB 1,2 s / giới hạn 30 s mỗi lượt";
  - **"Người phụ trách":** "Chủ gói Phòng Tổng hợp · người bảo trì Phạm Thu Hà, Lê Minh Tâm";
  - **"Phản hồi mở: 1":** "Lịch tháng không tô ngày nghỉ bù";
  - **"Nhật ký":**
    - "04/12 07:01 Hệ thống báo chủ gói: Nhắc chấm công lỗi 3 lần";
    - "28/11 Bản 1.0.2 tự duyệt";
    - "15/11 Trần Minh Quân cấp quyền đọc bộ dữ liệu Chấm công";
  - **nút:** "Báo chủ gói", "Ngừng phát triển…", và nút đỏ "Tạm dừng gói".
- **Hộp "Tạm dừng Theo dõi chấm công?":**
  - câu "Mọi luồng của gói dừng trên toàn công ty trong 1 phút. Trang của gói hiện Đang bảo trì. Dữ liệu giữ nguyên.";
  - ô "Lý do" (bắt buộc);
  - nút "Hủy" và nút đỏ "Tạm dừng gói".
- **Góc nhìn "Chủ gói":**
  - chỉ các gói của Phòng Tổng hợp;
  - không có nút "Tạm dừng gói";
  - có nút "Mở xưởng dựng" (7b) và "Trả lời phản hồi".

## Dữ liệu
- `pack_health_daily`: theo ngày, mỗi gói có số đơn vị, người dùng, lượt chạy luồng, lỗi, thời gian chạy, dung lượng.
- Hạn mức theo gói: mặc định của hệ thống. Quản trị hệ thống nâng được cho từng gói.
- Nhật ký lõi: gửi, duyệt, cài, cấp quyền, tạm dừng.
- `pack_feedback`: phản hồi còn mở.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn một gói | Quản trị, chủ gói | Hiện khung chi tiết |
| Báo chủ gói | Quản trị | Gửi thông báo cho chủ gói và người bảo trì, kèm lỗi đang chọn |
| Tạm dừng gói | Quản trị hệ thống | Bắt buộc lý do. Tắt mọi luồng của gói trên toàn công ty trong 1 phút; trang hiện "Đang bảo trì"; ghi nhật ký; báo chủ gói và quản trị các đơn vị đang dùng |
| Bật lại | Quản trị hệ thống | Luồng chạy lại từ lần kích hoạt kế tiếp; không chạy bù |
| Ngừng phát triển… | Quản trị hệ thống, chủ gói | Gói không nhận cài mới; đơn vị đang dùng được báo, có hạn chuyển; chủ gói chuyển được cho đơn vị khác |

## Quy tắc và thông báo
- **Vượt hạn mức:**
  - nhẹ: báo chủ gói, chip "Cảnh báo";
  - nặng (gấp đôi hạn mức hoặc lỗi liên tục quá 1 giờ): tự tạm dừng luồng của gói, báo quản trị hệ thống.
- Tạm dừng chỉ dừng luồng và khóa trang. Dữ liệu và quyền đã cấp giữ nguyên.
- Gói ở tầng Toàn công ty trở lên luôn có ít nhất 2 người bảo trì. Người bảo trì nghỉ việc thì quản trị đơn vị chủ gói nhận thay.

## Trạng thái
- **Gói tạm dừng:** chip đỏ "Tạm dừng", lý do, người tạm dừng, nút "Bật lại".
- **Chưa có số liệu:** gói mới cài, "Chưa đủ một ngày số liệu".
- **Không có quyền:** người không phải quản trị hay chủ gói không mở được màn này.

## Liên quan
7a, 7b, 7f; 5a (số liệu Bộ Giao việc); 3e, 5d (luồng); ADR 0011; G9.

## Nghiệm thu
- [ ] Tạm dừng gói thì mọi luồng của gói dừng trong 1 phút, trang hiện "Đang bảo trì", dữ liệu giữ nguyên.
- [ ] Luồng lỗi 3 lần thì chủ gói nhận thông báo.
- [ ] Góc nhìn "Chủ gói" chỉ thấy gói của đơn vị mình, không có nút Tạm dừng.
