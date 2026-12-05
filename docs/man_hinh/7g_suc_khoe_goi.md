# 7g · Sức khỏe gói

- **Mockup:** [docs/mockups/src/screens/PackHealth.jsx](../mockups/src/screens/PackHealth.jsx)
- **Giai đoạn:** G9 (vận hành: sức khỏe gói, hạn mức, tạm dừng gói, ngừng phát triển, số liệu theo phiên bản; bảng `pack_health_daily`, `pack_usage_daily` ở §5; ADR 0012, 0014)
- **Người dùng:**
  - quản trị hệ thống (mockup mặc định: Trần Minh Quân, menu Quản trị): mọi gói đã cài, có nút "Tạm dừng gói";
  - chủ gói và người bảo trì: chỉ gói của đơn vị mình (mockup: Phạm Thu Hà, menu Dựng gói, mở bằng `#/PackHealth?view=owner`).
  - Không có nút đổi góc nhìn trên trang: mỗi người thấy đúng góc nhìn theo quyền của mình.
- **Đường vào:**
  - quản trị hệ thống: thanh bên "Quản trị › Sức khỏe gói";
  - người dựng: thanh bên "Dựng gói › Sức khỏe gói", số lỗi ở 7a;
  - mọi người: thông báo "Gói <tên> vượt hạn mức".

## Mục đích
Theo dõi mọi gói đang chạy:
- bao nhiêu đơn vị và người dùng;
- luồng chạy bao nhiêu lượt, lỗi bao nhiêu, chạy mất bao lâu;
- dung lượng, phản hồi còn mở.
Gói vượt hạn mức thì báo chủ gói. Có sự cố thì quản trị hệ thống tạm dừng mọi luồng của gói trên toàn công ty mà không mất dữ liệu.

## Bố cục
- **Mockup mở sẵn:** góc nhìn quản trị hệ thống, bộ lọc "Tất cả", khoảng "7 ngày", dòng Theo dõi chấm công đang chọn.
- **Đầu trang:**
  - đường dẫn "Quản trị › Sức khỏe gói", tiêu đề "Sức khỏe gói", dòng phụ "Mọi gói đang chạy trên Công ty Demo. Số liệu đến hết 04/12.";
  - bên phải: bộ lọc "Tất cả 17" · "Cần chú ý 1" · "Tạm dừng 0" (Cần chú ý là gói có chip "Cảnh báo");
  - chọn khoảng "7 ngày" · "30 ngày": đổi hàng số liệu, cột "Lượt chạy …", "Lỗi …" của bảng, biểu đồ (14 ngày hoặc 30 ngày) và danh sách lỗi.
- **Hàng số liệu:**
  - "17 gói đã cài" (5 gói chính thức ngoài bộ, 10 gói Bộ Giao việc, Theo dõi chấm công, Đăng ký suất ăn);
  - "1 gói cảnh báo";
  - "0 gói tạm dừng";
  - "9.870 lượt chạy luồng 7 ngày";
  - "4 lỗi 7 ngày".
  - Bấm ô "gói cảnh báo" hay "gói tạm dừng" thì bật bộ lọc tương ứng.
- **Bảng gói.** Cột: Gói (tên, phiên bản), Nguồn, Chủ gói, Đơn vị dùng, Người dùng 30 ngày, Lượt chạy 7 ngày, Lỗi 7 ngày, Thời gian chạy TB, Dung lượng, Trạng thái. Bấm một dòng thì khung chi tiết đổi theo.
  - **Chính thức** (chủ gói Phòng CNTT):
    - Giao việc: 37 đơn vị, 1.120 người, 0 lượt, 0 lỗi, "–", 420 MB, "Ổn định";
    - Nhắc hạn: 37, 1.120, 4.212 lượt, 0 lỗi, 0,8 s, 12 MB, "Ổn định";
    - Nghỉ phép (dưới tên "2.3.0 · 2.4.0", chip nhỏ xanh "Đang triển khai"): 38, 1.204, 1.380 lượt, 1 lỗi, 0,6 s, 64 MB, "Ổn định";
    - Đặt phòng họp (dưới tên "1.2.0 · 2.0.0", chip nhỏ xám "Hai bản"): 38, 860, 412 lượt, 0 lỗi, 0,4 s, 18 MB, "Ổn định";
  - **Đơn vị chia sẻ:**
    - Theo dõi chấm công: Phòng Tổng hợp, 38, 1.180, 2.520 lượt, 3 lỗi, 1,2 s, 180 MB, "Cảnh báo", dòng đang chọn;
    - Đăng ký suất ăn (0.9.2): Phòng Tổng hợp, 2, 76, 308 lượt, 0 lỗi, 0,5 s, 6 MB, "Ổn định";
  - dòng cuối "+ 11 gói khác", dòng phụ "Bộ Giao việc (8) và 3 gói khác": 8 gói còn lại của Bộ Giao việc, Quyền truy cập hệ thống, Lịch công tác, Yêu cầu hỗ trợ CNTT; Chính thức, Phòng CNTT, 3–38 đơn vị, 1.038 lượt, 0 lỗi, 480 MB, "Ổn định". Gộp lại vì số liệu Bộ Giao việc đã có ở 5a; bấm thì mở ra từng gói (số đơn vị như 5a; riêng Dự án 30 đơn vị như 2d, dưới tên "1.0.0 · 1.1.0" và chip "Đang triển khai"), bấm lần nữa "Thu gọn 11 gói khác".
- **Khung chi tiết gói đang chọn**, "Theo dõi chấm công 1.0.2":
  - **đầu khung:** chip "Toàn công ty", "Cảnh báo"; dòng "Đơn vị chia sẻ · chủ gói Phòng Tổng hợp · 38 đơn vị · 1.180 người · tự duyệt 28/11"; nút bên phải;
  - **dải vàng "Cảnh báo":** "Luồng Nhắc chấm công lỗi 3 lần liên tiếp lúc 07:00 ngày 04/12. Hệ thống đã báo chủ gói lúc 07:01. Lỗi liên tục quá 1 giờ thì luồng tự tạm dừng.";
  - **biểu đồ cột "Lượt chạy và lỗi 14 ngày":** dòng phụ "Luồng Nhắc chấm công · 2.520 lượt tuần này, tuần trước 2.483 (+1,5%)"; cột lượt chạy theo ngày (cuối tuần màu nhạt), chấm đỏ kèm số lỗi ở ngày có lỗi (04/12: 3), vạch đứt ngày lên bản mới (28/11: 1.0.2); rê chuột lên cột hiện ngày, số lượt, số lỗi. Gói không có luồng (Giao việc) thì hiện "Gói không có luồng tự động…" thay cho biểu đồ;
  - **"Lỗi gần đây":** "04/12 07:00 · Luồng Nhắc chấm công · lặp 3 lần", nội dung "Nguồn Chấm công chưa đồng bộ xong: máy chủ hrm_csdl quá thời gian chờ.";
  - **"Hạn mức":**
    - "Lượt chạy 2.520 / 10.000 mỗi tuần";
    - "Dung lượng 180 MB / 1 GB";
    - "Thời gian chạy TB 1,2 s / giới hạn 30 s mỗi lượt";
  - **"Phiên bản đang dùng"** (cột trái của khung, sau "Lỗi gần đây"; dòng phụ "số gộp theo đơn vị"): bảng nhỏ Bản, Trạng thái (chip), Đơn vị dùng, Người dùng 30 ngày, Lỗi 7 ngày; dòng cuối "Mở triển khai" (sang `#/PackRollout?r=<gói>`, 7h mở sẵn lần triển khai đó) khi gói có lần triển khai đang chạy. Số đơn vị và người dùng của các bản cộng lại bằng số của gói.
    - Theo dõi chấm công: "1.0.2 · Hiện hành · 38 đơn vị · 1.180 người · 3 lỗi".
    - Nghỉ phép: "2.4.0 · Đang triển khai, đợt 2/3 · 10 đơn vị · 223 người · 0 lỗi" và "2.3.0 · Hiện hành · 28 đơn vị · 981 người · 1 lỗi".
    - Đặt phòng họp: "2.0.0 · Hiện hành · 9 đơn vị · 157 người · 0 lỗi" và "1.2.0 · Cũ, hạn chuyển 31/12 · 29 đơn vị · 703 người · 0 lỗi".
    - Dự án: "1.1.0 · Đang triển khai, đợt 1/3 · 2 đơn vị · 58 người · 0 lỗi" và "1.0.0 · Hiện hành · 28 đơn vị · 922 người · 0 lỗi".
    - Quản trị hệ thống có thêm nút "Xem theo người…" ở đầu phần này; chủ gói không có.
    - Biểu đồ của gói có hai bản vẽ hai vạch đứt: Nghỉ phép 18/11 "2.3.0" và 01/12 "2.4.0"; Đặt phòng họp 26/11 "1.2.0" và 28/11 "2.0.0".
  - **"Người phụ trách":** "Chủ gói Phòng Tổng hợp · người bảo trì Phạm Thu Hà, Lê Minh Tâm". Gói chính thức: chủ gói Phòng CNTT, người bảo trì "Đội phát triển, Phòng CNTT";
  - **"Phản hồi mở: 1":** "Lịch tháng không tô ngày nghỉ bù";
  - **"Nhật ký":**
    - "04/12 07:01 Hệ thống báo chủ gói: Nhắc chấm công lỗi 3 lần";
    - "28/11 Bản 1.0.2 tự duyệt";
    - "15/11 Trần Minh Quân cấp quyền đọc bộ dữ liệu Chấm công";
  - **nút:** "Báo chủ gói", "Ngừng phát triển…", và nút đỏ "Tạm dừng gói".
  - Gói khác có chi tiết riêng: Đăng ký suất ăn (2 đơn vị Phòng Tổng hợp, Phòng Kỹ thuật; "1.0.0 chờ duyệt kho" dẫn tới 7e; phản hồi mở "Đăng ký hộ cho khách đến làm việc được không?"), Nghỉ phép (lỗi 02/12 14:05 luồng Nhắc người duyệt sau 24 giờ), các gói còn lại theo cùng khuôn.
  - Nhật ký khớp 7h: Nghỉ phép thêm "03/12 20:14 Chuyển 6 đơn vị đợt 2 lên 2.4.0", "01/12 14:10 Bản 2.4.0 tự duyệt, triển khai theo đợt"; Đặt phòng họp (dòng phụ "2.0.0 hiện hành từ 01/12") thêm "04/12 20:05 Phòng Kinh doanh, Phòng Hành chính nâng lên 2.0.0", "01/12 2.0.0 thành bản hiện hành; 1.2.0 hạn chuyển 31/12", "28/11 Bản 2.0.0 qua duyệt kho, xong bước mở rộng"; Dự án thêm "03/12 20:05 Chuyển 2 đơn vị đợt 1 lên 1.1.0"; Nhắc hạn (dòng phụ "cập nhật 02/12") thêm "02/12 02:14 Bản vá 1.0.1 thay 1.0.0 ở 37/37 đơn vị, tự động ban đêm".
- **Hộp "Xem số liệu theo người"** (chỉ quản trị hệ thống, ADR 0014):
  - câu "Số liệu theo từng người là thông tin cá nhân. Chỉ xem khi cần hỗ trợ hoặc xử lý sự cố. Lần xem này được ghi vào nhật ký.";
  - dòng phụ "<gói> · <n> đơn vị · <n> người dùng 30 ngày"; câu trên nằm trong dải vàng;
  - ô "Lý do" (bắt buộc); nút "Hủy", "Xem" (khóa khi chưa có lý do);
  - xem xong: hộp đổi thành "Số liệu theo người", dòng phụ "<gói> · lần xem đã ghi nhật ký lúc 05/12 10:30", dòng "Lý do: …"; bảng Người, Đơn vị, Phiên bản, Lượt mở trang 7 ngày, Lần dùng gần nhất, sắp theo lần dùng gần nhất. Mockup dùng người có trong dữ liệu mẫu, đều ở Phòng Tổng hợp: Phạm Thu Hà 14 lượt (04/12 16:52), Lê Minh Tâm 11 (04/12 08:05), Đỗ Văn Long 9 (04/12 07:58), Nguyễn Văn An 6 (03/12 17:20), Vũ Thị Lan 3 (02/12 08:10); cột Phiên bản là bản Phòng Tổng hợp đang ghim (Nghỉ phép 2.4.0, Đặt phòng họp 2.0.0, Dự án 1.1.0). Chân bảng "Sắp theo lần dùng gần nhất · 5 trong <n> người dùng 30 ngày"; nút "Đóng";
  - nhật ký của gói thêm dòng "Trần Minh Quân xem số liệu theo người · lý do: …".
- **Hộp "Báo chủ gói Theo dõi chấm công":** "Gửi tới" Phạm Thu Hà, Lê Minh Tâm; "Kèm lỗi" là lỗi gần nhất trong 7 ngày; ô "Lời nhắn" điền sẵn; nút "Hủy", "Gửi thông báo". Gửi xong: thông báo nổi "Đã gửi thông báo cho Phạm Thu Hà, Lê Minh Tâm.", nút đổi thành "Đã báo 10:30", nhật ký thêm một dòng.
- **Hộp "Ngừng phát triển Theo dõi chấm công?":** câu "Gói không nhận cài mới. Đơn vị đang dùng được báo và dùng tiếp đến hạn chuyển. Chủ gói chuyển được gói cho đơn vị khác bảo trì."; "Hạn chuyển" (31/01/2027, 28/02/2027, 31/03/2027); "Lý do" (bắt buộc); nút "Hủy", "Ngừng phát triển". Xong thì có chip "Ngừng phát triển" và dòng "không nhận cài mới, hạn chuyển …".
- **Hộp "Tạm dừng Theo dõi chấm công?":**
  - câu "Mọi luồng của gói dừng trên toàn công ty trong 1 phút. Trang của gói hiện Đang bảo trì. Dữ liệu giữ nguyên.";
  - hai dòng: "Báo chủ gói Phòng Tổng hợp và quản trị 38 đơn vị đang dùng.", "Khi bật lại, luồng chạy từ lần kích hoạt kế tiếp, không chạy bù.";
  - ô "Lý do" (bắt buộc, nút chưa bấm được khi trống);
  - nút "Hủy" và nút đỏ "Tạm dừng gói".
  - Tạm dừng xong: dòng gói có chip đỏ "Tạm dừng" và dải "Tạm dừng 05/12 10:30 · Trần Minh Quân · Lý do: …" với nút "Bật lại"; khung chi tiết có dải đỏ, nút đỏ đổi thành "Bật lại"; ô "gói tạm dừng" thành 1, "gói cảnh báo" thành 0; nhật ký thêm dòng.
- **Góc nhìn chủ gói** (`#/PackHealth?view=owner`, Phạm Thu Hà):
  - đường dẫn "Dựng gói › Sức khỏe gói"; đầu trang chỉ có chọn khoảng, không có bộ lọc;
  - hàng số liệu như 7a: "2 gói đang chạy", "40 đơn vị đang dùng", "2.828 lượt chạy luồng 7 ngày", "3 lỗi 7 ngày", "2 phản hồi chưa trả lời";
  - bảng chỉ các gói của Phòng Tổng hợp (Theo dõi chấm công, Đăng ký suất ăn); cột Tầng thay cho Nguồn và Chủ gói, thêm cột Phản hồi mở;
  - phần "Phiên bản đang dùng" chỉ có số gộp theo đơn vị; không có "Xem theo người…"; nhóm dưới 5 người hiện "< 5" (dòng chú thích "Nhóm dưới 5 người hiện “< 5”." dưới bảng);
  - không có nút "Tạm dừng gói", "Báo chủ gói"; dải cảnh báo ghi "Hệ thống đã báo bạn và Lê Minh Tâm lúc 07:01.";
  - có nút "Ngừng phát triển…", "Mở xưởng dựng" (7b) và, ở từng phản hồi mở, "Trả lời phản hồi" (mở ô trả lời, "Hủy", "Gửi trả lời"; gửi xong chip "Đã trả lời", số phản hồi mở giảm).

## Dữ liệu
- `pack_health_daily`: theo ngày, mỗi gói có số đơn vị, người dùng, lượt chạy luồng, lỗi, thời gian chạy, dung lượng.
- Hạn mức theo gói: mặc định của hệ thống. Quản trị hệ thống nâng được cho từng gói.
- Nhật ký lõi: gửi, duyệt, cài, cấp quyền, tạm dừng.
- `pack_feedback`: phản hồi còn mở.
- `pack_usage_daily`: số gộp theo gói, phiên bản, đơn vị, ngày; `pack_assignments`: phiên bản đơn vị đang ghim (ADR 0012, 0014).
- Xem theo người đọc `usage_events` (giữ 90 ngày) và ghi `audit_events`.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn một gói | Quản trị, chủ gói | Hiện khung chi tiết |
| Báo chủ gói | Quản trị | Gửi thông báo cho chủ gói và người bảo trì, kèm lỗi đang chọn |
| Tạm dừng gói | Quản trị hệ thống | Bắt buộc lý do. Tắt mọi luồng của gói trên toàn công ty trong 1 phút; trang hiện "Đang bảo trì"; ghi nhật ký; báo chủ gói và quản trị các đơn vị đang dùng |
| Bật lại | Quản trị hệ thống | Luồng chạy lại từ lần kích hoạt kế tiếp; không chạy bù |
| Xem theo người… | Quản trị hệ thống | Lý do bắt buộc; hiện bảng theo người; ghi `audit_events` |
| Mở triển khai | Quản trị, chủ gói | Sang 7h, lần triển khai của bản đó |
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
7a, 7b, 7f, 7h; 2d; 5a (số liệu Bộ Giao việc); 3e, 5d (luồng); ADR 0011, 0012, 0014; G9.

## Nghiệm thu
- [ ] `NT-7g-01` Tạm dừng gói thì mọi luồng của gói dừng trong 1 phút, trang hiện "Đang bảo trì", dữ liệu giữ nguyên.
- [ ] `NT-7g-02` Luồng lỗi 3 lần thì chủ gói nhận thông báo.
- [ ] `NT-7g-03` Góc nhìn "Chủ gói" chỉ thấy gói của đơn vị mình, không có nút Tạm dừng.
- [ ] `NT-7g-04` Gói đang chạy hai bản hiện đủ hai bản, số đơn vị và người dùng của từng bản cộng lại bằng số của gói.
- [ ] `NT-7g-05` Chủ gói không xem được số liệu theo người; quản trị hệ thống xem phải nhập lý do, và lần xem có trong nhật ký.
