# 4d · Thông báo và tìm kiếm

- **Mockup:** [docs/mockups/src/screens/Notifications.jsx](../mockups/src/screens/Notifications.jsx)
- **Giai đoạn:** G0 (khung thông báo trong ứng dụng), G8 (trung tâm thông báo, email gom hằng ngày, hằng tuần, tìm kiếm chung Ctrl K). Tìm kiếm toàn văn trong một bảng ở G4. (§5 G0, §6 G0, G4, G8)
- **Gói:** Không có (màn nền tảng)
- **Người dùng:** mọi người đã đăng nhập. Mỗi người chỉ thấy thông báo của mình. Kết quả tìm kiếm lọc theo quyền của người tìm.
- **Đường vào:**
  - biểu tượng chuông có số chưa đọc;
  - phím Ctrl K để mở tìm kiếm;
  - liên kết "Mở trung tâm thông báo" trong email.
  - Mockup gộp hai phần thành một màn "Thông báo và tìm kiếm". Đây không phải mục menu nên thanh bên không sáng mục nào. Người đăng nhập: Phạm Thu Hà · Chuyên viên · Phòng Tổng hợp.

## Mục đích
Gom mọi tin cần người dùng chú ý vào một chỗ: nhắc tên, được giao, hồ sơ chờ duyệt, luồng lỗi. Mỗi người tự chọn kênh và nhịp nhận. Tìm nhanh mọi bảng, dòng, trang, biểu mẫu, luồng mà người đó được xem.

## Bố cục
- **Đầu trang:** tiêu đề "Thông báo và tìm kiếm", nút "Hướng dẫn" (ngăn kéo: hai phần của màn, quy tắc kênh, phạm vi tìm kiếm).
- **Bảng "Thông báo"** (trái):
  - đầu bảng: tiêu đề, huy hiệu số chưa đọc, nút bánh răng "Cài đặt thông báo";
  - lọc "Tất cả" / "Chưa đọc", nút "Đánh dấu đã đọc hết" (mờ khi không còn chưa đọc);
  - băng "Có thông báo mới" kèm "Làm mới";
  - danh sách theo ngày ("Hôm nay", "Hôm qua"). Mỗi mục có: chữ viết tắt của người, hoặc biểu tượng (cảnh báo cho luồng lỗi, webhook tắt; mũi tên lên cho gói có bản cập nhật); câu có phần in đậm; trích dẫn nếu có; "giờ · nơi"; chấm chưa đọc;
  - chân: "Xóa hết" (hộp xác nhận "Xóa hết thông báo?" / "Mọi thông báo của bạn sẽ bị xóa. Không hoàn tác được."), "Cài đặt thông báo".
- **Cài đặt thông báo** (thay danh sách khi bấm bánh răng; nút quay lại ở đầu bảng):
  - bảng 7 loại thông báo × "Trong ứng dụng" / "Email" / "Teams". Loại hồ sơ ghi "Hồ sơ: chờ duyệt, kết quả duyệt", ô trong ứng dụng ghi "Luôn bật" kèm gợi ý (?);
  - "Gửi email": Ngay / Hằng ngày / Hằng tuần / Không gửi, kèm ghi chú theo lựa chọn;
  - nút "Quay lại", "Lưu cài đặt".
- **Tìm kiếm** (phải trên):
  - tiêu đề "Tìm kiếm Ctrl K"; "Tìm gần đây" và các nút từ khóa;
  - hộp tìm: ô "Tìm mọi thứ…", phím Esc;
  - chưa gõ: nhóm "Xem gần đây";
  - có kết quả: nhóm theo loại kèm số, phần khớp được tô. Từ khóa mẫu:
    - "phòng họp": Mục menu (Đặt phòng họp), Bảng (Danh mục phòng họp · Nhóm bảng Hành chính · 7 dòng; Lịch đặt phòng · Nhóm bảng Hành chính · 128 dòng), Trang (Chi tiết phòng họp), Biểu mẫu (Đặt phòng họp nhanh), Dòng (Phòng họp 3A, Phòng họp 2B);
    - "YC-0393": Dòng, Bình luận, Lần chạy luồng (Nhắc phiếu quá hạn, lần 04/12 08:00, nhánh Khẩn);
    - "quá hạn" (mặc định): Trường (Số ngày quá hạn, Tình trạng), Dịch vụ (Phiếu quá hạn, dịch vụ dùng chung), Luồng tự động (Nhắc phiếu quá hạn), Tiện ích (Phiếu quá hạn);
    - "lương": không có kết quả;
  - chân: "↑ ↓ Di chuyển", "↵ Mở", "Esc Đóng" và một dòng ghi chú.
- **"Bản tin qua email"** (phải dưới): nhãn nhịp gửi, mẫu email (Từ, Tiêu đề, lời chào, danh sách tin, liên kết "Mở trung tâm thông báo" · "Đổi nhịp gửi").
- Danh sách rỗng và tìm không thấy dùng khối trống có biểu tượng.

## Dữ liệu
- `notifications` (người nhận, loại, liên kết, đã đọc) và `notification_prefs` (kênh, nhịp) (§5 G0).
- `notification_channels`: trong ứng dụng, email (SMTP), Teams (§4.1). Gửi email và gom thư chạy bằng `jobs` (§4.4).
- 7 loại thông báo và nguồn sinh:

| Loại | Nguồn | Mặc định trên mockup (app / email / Teams) |
|---|---|---|
| Nhắc tên trong bình luận | `row_comments` (3a) | bật / bật / bật |
| Được giao vào dòng | trường Người (3a) | bật / bật / tắt |
| Biểu mẫu có người gửi | `forms`, người nhận (3d) | bật / tắt / tắt |
| Hồ sơ: chờ duyệt, kết quả duyệt | lõi hồ sơ, tuyến duyệt (hồ sơ chờ mình duyệt, hồ sơ của mình đổi trạng thái) | Luôn bật / bật / bật |
| Luồng tự động lỗi | `automation_workflow_runs` (3e) | bật / bật / tắt |
| Webhook bị tắt | `webhook_deliveries` (4c) | bật / bật / tắt |
| Gói có bản cập nhật | `feature_pack_versions` (2b) | bật / tắt / tắt |

- Tìm kiếm chung Ctrl K (§6 G8): mục menu, trang, bảng, dòng, hồ sơ, người. Mockup còn vẽ thêm trường, dịch vụ, biểu mẫu, luồng, tiện ích, bình luận và lần chạy luồng (xem "Cần bổ sung"). Kết quả lọc qua chuỗi kiểm quyền (§4.5, `data/access.py`), chỉ trả về thứ người tìm được mở. Trường bị ẩn hoặc nhạy cảm không tìm được.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Bấm một thông báo | Người nhận | Đánh dấu đã đọc, mở liên kết tới đối tượng |
| Tất cả / Chưa đọc | Người nhận | Lọc danh sách |
| "Đánh dấu đã đọc hết" | Người nhận | Mọi thông báo thành đã đọc, huy hiệu về 0 |
| "Làm mới" | Người nhận | Nạp thông báo mới vào danh sách |
| "Xóa hết" | Người nhận | Hộp xác nhận, rồi xóa thông báo của chính mình |
| Bánh răng, "Cài đặt thông báo" | Người nhận | Mở cài đặt |
| Tick kênh, chọn nhịp, "Lưu cài đặt" | Người nhận | Lưu `notification_prefs` |
| Ctrl K, gõ từ khóa | Mọi người | Hiện kết quả theo nhóm |
| ↑ ↓, ↵, Esc | Mọi người | Di chuyển, mở kết quả, đóng hộp |
| Bấm nút "Tìm gần đây" | Mọi người | Chạy lại từ khóa đó |

## Quy tắc và thông báo
- Cài đặt: ô trong ứng dụng của loại hồ sơ ghi "Luôn bật", gợi ý "Thông báo trong ứng dụng về hồ sơ không tắt được." Câu "Chọn kênh cho từng loại thông báo…" nằm trong ngăn kéo Hướng dẫn.
- Ghi chú nhịp email:
  - Ngay: "Mỗi thông báo gửi một email ngay khi có.";
  - Hằng ngày: "Gom các thông báo chưa đọc, gửi một email lúc 17:00 các ngày làm việc.";
  - Hằng tuần: "Gom các thông báo chưa đọc, gửi một email lúc 17:00 thứ Sáu.";
  - Không gửi: "Không gửi email. Thông báo chỉ hiện trong ứng dụng và Teams nếu đã chọn."
- Email đã tắt: "Bạn đã tắt email. Thông báo vẫn hiện trong ứng dụng; thông báo về hồ sơ luôn hiện trong ứng dụng."
- Danh sách rỗng: "Không còn thông báo chưa đọc" (sau "Xóa hết": "Không có thông báo nào") / "Chúng tôi sẽ báo khi có người nhắc tên bạn, hồ sơ chờ duyệt hoặc luồng tự động gặp lỗi."
- Tìm không thấy: "Không tìm thấy kết quả cho “<từ khóa>”" / "Kết quả chỉ gồm những gì bạn có quyền xem."
- Ghi chú chân hộp tìm: "Gõ để tìm mục menu, trang, bảng, dòng, hồ sơ, người"; "N kết quả bạn được xem"; "Đã lọc theo quyền của bạn".
- Email gửi từ "MiraiKobo (thư tự động)" qua máy chủ thư đã khai; không hiện địa chỉ hay tên miền.
- Nội dung thông báo và email không chứa trường người nhận không được thấy. Ví dụ: trích dẫn của "Biểu mẫu có người gửi" chỉ gồm trường người nhận được xem.
- Thông báo mẫu, chép đúng (hôm nay là 04/12):
  - Hôm nay: "Lê Minh Tâm nhắc tên bạn trong bình luận dòng YC-0393 của bảng Yêu cầu sửa chữa" (10:42); "Biểu mẫu Đăng ký tham gia đào tạo có người gửi trong bảng Đăng ký đào tạo" (09:15, trích "Họ tên: Vũ Hoàng Nam …"); "Hồ sơ Đề nghị cấp văn phòng phẩm của bạn đã gửi, đang chờ Nguyễn Văn An duyệt cấp 1" (08:30, hồ sơ của chính chị Hà; chuyên viên không duyệt hồ sơ);
  - Hôm qua: "Webhook Báo sang kho vật tư đã tự tắt vì 5 sự kiện liên tiếp đều gửi lỗi" (17:40, khớp nhật ký 4c); "Đỗ Văn Long giao bạn vào trường Phụ trách của dòng YC-0409 trong bảng Yêu cầu sửa chữa" (14:05); "Gói Lịch công tác có bản cập nhật 1.3…" (09:00); "Luồng Nhắc phiếu quá hạn lỗi ở bước Gửi email: máy chủ thư không phản hồi sau 3 lần thử" (08:16, khớp lần chạy 03/12 08:00 ở 3e).

## Trạng thái
- **Danh sách:** có chưa đọc (huy hiệu, chấm); không còn chưa đọc (rỗng); có thông báo mới chưa nạp (băng "Có thông báo mới").
- **Cài đặt:** đang mở; nhịp email là một trong 4 lựa chọn.
- **Tìm kiếm:** chưa gõ ("Xem gần đây"); có kết quả; không có kết quả.
- **Bản tin email:** theo nhịp; ẩn mẫu email khi "Không gửi".

## Liên quan
- Màn: 3a (bình luận nhắc tên, trường Người), 3d (biểu mẫu có người gửi), 3e (luồng lỗi; bước "Gửi thông báo"), 4c (webhook bị tắt), 2b, 2d (gói có bản cập nhật), 2c (Trang của tôi), 5c, 6b (hồ sơ chờ duyệt), 5d (nhắc hạn).
- Quyết định: D3 (thông báo là việc luồng được làm).
- Kế hoạch: §4.1 (`notification_channels`), §4.4, §4.5, §5 G0, §6 G0, G4 ("tìm kiếm toàn văn"), G8 ("trung tâm thông báo", "email gom hằng ngày/hằng tuần").
- Kế hoạch: tìm kiếm chung Ctrl K ở §6 G8.
- Cần bổ sung: danh sách loại đối tượng của Ctrl K ở G8 (mục menu, trang, bảng, dòng, hồ sơ, người) chưa gồm trường, dịch vụ, biểu mẫu, luồng, tiện ích, bình luận, lần chạy luồng mà mockup đang vẽ. Cần chốt có đánh chỉ mục các loại này không. Ngược lại, mockup chưa có ví dụ kết quả loại "Hồ sơ" và "Người".

## Nghiệm thu
- [ ] Lê Minh Tâm bình luận "@Phạm Thu Hà …" ở dòng YC-0393: Phạm Thu Hà nhận thông báo trong ứng dụng, và nhận email, Teams theo cài đặt của mình.
- [ ] Phạm Thu Hà gửi hồ sơ Đề nghị cấp văn phòng phẩm: chị nhận thông báo "đang chờ Nguyễn Văn An duyệt cấp 1"; Nguyễn Văn An nhận thông báo hồ sơ chờ duyệt. Chuyên viên không bao giờ nhận thông báo chờ mình duyệt.
- [ ] Không tắt được kênh "Trong ứng dụng" của "Hồ sơ chờ duyệt", ở cả giao diện và API.
- [ ] Nhịp Hằng ngày gửi đúng một email lúc 17:00 ngày làm việc, gom các thông báo chưa đọc. Hằng tuần: 17:00 thứ Sáu. Không gửi: không có email nào.
- [ ] "Đánh dấu đã đọc hết": huy hiệu về 0, lọc "Chưa đọc" hiện trạng thái rỗng.
- [ ] Luồng lỗi ở bước Gửi email tạo thông báo cho người xuất bản luồng; webhook tự tắt (5 sự kiện liên tiếp lỗi) tạo thông báo cho người tạo webhook. Cả hai có liên kết tới luồng hoặc webhook.
- [ ] Mỗi người chỉ đọc được thông báo của mình. Gọi API với mã thông báo của người khác thì bị từ chối.
- [ ] Tìm "phòng họp" ra bảng Danh mục phòng họp (7 dòng) và Lịch đặt phòng (128 dòng) trong nhóm bảng Hành chính, mục menu Đặt phòng họp, trang Chi tiết phòng họp.
- [ ] Tìm "quá hạn" ra trường, dịch vụ, luồng, tiện ích liên quan. Người không có quyền trên bảng Yêu cầu sửa chữa không thấy các kết quả đó.
- [ ] Nhân viên không có quyền trường nhạy cảm tìm "lương" thì thấy "Không tìm thấy kết quả cho “lương”".
- [ ] Ctrl K mở hộp tìm; ↑ ↓ đổi kết quả đang chọn; ↵ mở; Esc đóng.
