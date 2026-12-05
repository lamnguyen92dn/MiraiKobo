# 7h · Triển khai phiên bản

- **Mockup:** [docs/mockups/src/screens/PackRollout.jsx](../mockups/src/screens/PackRollout.jsx)
- **Giai đoạn:** G9 (triển khai theo đợt, số liệu dùng theo phiên bản; mục 4.8; ADR 0012, 0014; bảng `pack_rollouts`, `pack_version_changes`, `pack_schema_steps`, `pack_usage_daily` ở §5). Cách "Tự động ban đêm" và "Đơn vị chọn ngày" có từ G7.
- **Người dùng:**
  - quản trị hệ thống (mockup: Trần Minh Quân · Quản trị hệ thống · Phòng CNTT): mọi lần triển khai;
  - chủ gói và người bảo trì: lần triển khai của gói mình, cùng các nút. Họ chỉ thấy số gộp theo đơn vị.
- **Đường vào:**
  - thanh bên "Quản trị › Triển khai phiên bản";
  - nút "Mở triển khai" ở 2d (thẻ Phiên bản) và 7g (phần Phiên bản đang dùng);
  - thông báo "Triển khai <gói> <bản> đã tự dừng".

## Mục đích
Đưa bản mới của một gói tới các đơn vị mà không cắt ngang người đang dùng, và biết chắc bản mới không tệ hơn bản cũ. Màn này cho thấy:
- đơn vị nào đang ở bản nào, đợt nào đã xong, đợt nào sắp chạy;
- bản mới so với bản cũ ra sao: lỗi, thời gian xử lý, tỉ lệ bỏ dở biểu mẫu, báo lỗi;
- các bước đổi dữ liệu của bản lớn: mở rộng, cầu nối, thu gọn.

Khi có vấn đề, người phụ trách tạm dừng triển khai hoặc hạ đơn vị về bản trước. Hạ bản không mất dữ liệu.

## Bố cục
- **Mockup mở sẵn:** lần triển khai Nghỉ phép 2.3.0 → 2.4.0 đang chọn, vào lúc 05/12/2026 10:30.
- **Đầu trang:**
  - đường dẫn "Quản trị › Triển khai phiên bản", tiêu đề "Triển khai phiên bản";
  - dòng phụ "Bản mới có hiệu lực ở lần mở trang kế tiếp. Chỉ chuyển đơn vị trong khung 20:00–06:00.";
  - bộ lọc "Đang chạy 3" · "Đã xong" · "Tất cả".
- **Cột trái: danh sách lần triển khai.**
  - Nghỉ phép 2.3.0 → 2.4.0 · Bản nhỏ · Theo đợt · "Đợt 2/3" · "10/38 đơn vị" (đang chọn);
  - Dự án 1.0.0 → 1.1.0 · Bản nhỏ · Theo đợt · "Đợt 1/3" · "2/30 đơn vị" (Phòng Tổng hợp, Phòng PTPM);
  - Đặt phòng họp 1.2.0 → 2.0.0 · Bản lớn · Đơn vị chọn ngày · "Hạn 31/12" · "9/38 đơn vị";
  - nhóm "Đã xong": Nhắc hạn 1.0.0 → 1.0.1 · Bản vá · Tự động ban đêm · "Xong 02/12" · "37/37".
- **Giữa: chi tiết lần triển khai đang chọn.**
  - **Đầu:**
    - "Nghỉ phép 2.3.0 → 2.4.0", chip "Bản nhỏ", "Theo đợt", "Đang chạy";
    - dòng "Gói chính thức · chủ gói Phòng CNTT · tự duyệt 01/12 · bắt đầu 01/12 20:00";
    - nhật ký thay đổi: "Thêm loại nghỉ Nghỉ bù."; "Trang Đơn nghỉ của tôi hiện số ngày phép còn lại theo tháng."; "Thêm trường Người nhận bàn giao (không bắt buộc).";
    - nút: "Tạm dừng triển khai", "Chuyển đợt tiếp ngay", "Hạ bản…".
  - **Các đợt** (dòng thời gian ngang, ba chặng):
    - Đợt 1 · Nhóm dùng thử: Phòng CNTT, Phòng Tổng hợp (gồm Tổ Lễ tân, Tổ Văn thư – Lưu trữ) · 4 đơn vị · bắt đầu 01/12 20:00 · theo dõi 48 giờ · "Xong, trong ngưỡng";
    - Đợt 2 · Ban Giám đốc, Văn phòng Công ty, Phòng Kế toán, Phòng Kỹ thuật, Phòng PTPM, Phòng Kinh doanh · 6 đơn vị · bắt đầu 03/12 20:00 · "Đang theo dõi, còn 9 giờ 30 phút";
    - Đợt 3 · Chi nhánh Miền Trung và 27 đơn vị khác · 28 đơn vị · "Tự bắt đầu 05/12 20:00 nếu trong ngưỡng".
  - **"So bản mới với bản cũ"** (từ 01/12):

    | Chỉ số | 2.4.0 | 2.3.0 |
    |---|---|---|
    | Đơn vị · người dùng | 10 · 396 | 28 · 808 |
    | Lỗi luồng | 0 / 612 lượt (0,0%) | 1 / 768 lượt (0,1%) |
    | Thời gian xử lý trung bình | 0,6 s | 0,6 s |
    | Bỏ dở biểu mẫu Đơn nghỉ | 3,8% | 4,4% |
    | Báo lỗi từ người dùng | 0 | 0 |

    Dưới bảng: "Biểu mẫu của bản 2.3.0 gửi sau khi đơn vị đã đổi bản: 7, đã nhận (trong 24 giờ)."
  - **"Ngưỡng tự dừng"**, chip xanh "Trong ngưỡng":
    - "Lỗi của bản mới cao hơn bản cũ quá 1 điểm %";
    - "Một lỗi lặp quá 3 lần";
    - "Từ 3 báo lỗi của người dùng".
    - Nút "Sửa ngưỡng".
  - **"Dữ liệu":** "Bản nhỏ: chỉ thêm, không cần cầu nối." và bước "Mở rộng · thêm cột Người nhận bàn giao, thêm lựa chọn Nghỉ bù · xong 01/12 19:42".
  - **"Đơn vị"**, bảng: Đơn vị, Đợt, Phiên bản (chip), Đổi lúc, Người dùng 30 ngày, nút "⋯".
    - Đợt 1 và đợt 2 hiện từng đơn vị. Đợt 3 gộp thành "Chi nhánh Miền Trung và 27 đơn vị khác", bấm thì mở ra.
    - Số người lấy theo cây đơn vị của 2d, ví dụ Phòng CNTT 22, Phòng Kỹ thuật 64.
    - Cộng các đơn vị ra đúng 38 đơn vị và 1.204 người.
    - Menu "⋯": "Nâng ngay", "Hạ về 2.3.0", "Giữ ở 2.3.0 đến…" (tối đa đến hạn chuyển).
- **Chọn lần triển khai bản lớn** (Đặt phòng họp 1.2.0 → 2.0.0) thì phần "Dữ liệu" hiện ba bước:
  - "Mở rộng: thêm cột Phòng họp (liên kết tới bảng Phòng họp), điền 4.212 dòng · xong 28/11";
  - "Song song: cầu nối hai chiều Phòng ↔ Phòng họp · 4.212/4.212 dòng khớp · 0 lỗi";
  - "Thu gọn: chờ · khi 38/38 đơn vị ở 2.0.0 hoặc hết hạn 31/12".

  Thay cho các đợt là bảng đơn vị có cột "Ngày nâng" (đã nâng, hẹn ngày, chưa chọn), ví dụ "Phòng Tổng hợp · đã nâng 28/11", "Phòng Kế toán · hẹn 10/12", "Chi nhánh Miền Trung · chưa chọn ngày". Có nút "Nhắc đơn vị chưa chọn ngày".
- **Cột phải:**
  - **"Phiên bản của gói"**: 2.4.0 "Đang triển khai", 2.3.0 "Hiện hành, thành Cũ khi xong đợt 3, hạn chuyển 04/01/2027";
  - **"Nhật ký"**:
    - "03/12 20:14 Đã chuyển 6 đơn vị đợt 2";
    - "03/12 20:00 Hết 48 giờ theo dõi đợt 1, trong ngưỡng";
    - "01/12 20:06 Đã chuyển 4 đơn vị đợt 1";
    - "01/12 19:42 Xong bước mở rộng";
    - "01/12 14:10 Bản 2.4.0 tự duyệt".
- **Hộp "Hạ bản Nghỉ phép"**:
  - chọn đơn vị: mặc định mọi đơn vị đang ở 2.4.0, có ô chọn từng đơn vị;
  - ô "Lý do" (bắt buộc);
  - câu "Đơn vị về 2.3.0 từ lần mở trang kế tiếp. Dữ liệu nhập ở 2.4.0 giữ nguyên; trường mới chỉ ẩn ở bản 2.3.0.";
  - nút "Hủy", "Hạ n đơn vị về 2.3.0".
- **Hộp "Sửa ngưỡng"**: ba ngưỡng trên, cộng "Theo dõi mỗi đợt" (24, 48, 72 giờ); nút "Hủy", "Lưu".

## Dữ liệu
- `pack_rollouts`: phiên bản, cách triển khai, các đợt, ngưỡng tự dừng, đợt hiện tại, trạng thái, người dừng và lý do.
- `pack_assignments`: phiên bản đang ghim của từng đơn vị, hạn chuyển.
- `pack_version_changes`: lịch sử đổi bản của từng đơn vị.
- `pack_schema_steps`: các bước mở rộng, cầu nối, thu gọn của bản lớn.
- `pack_usage_daily`: số gộp theo gói, phiên bản, đơn vị, ngày (ADR 0014).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn lần triển khai | Quản trị, chủ gói | Hiện chi tiết |
| Tạm dừng triển khai | Quản trị, chủ gói | Không chuyển thêm đơn vị; đơn vị đã nâng giữ nguyên; nút đổi thành "Tiếp tục" |
| Chuyển đợt tiếp ngay | Quản trị | Bỏ phần thời gian theo dõi còn lại; đơn vị của đợt kế được chuyển trong khung 20:00–06:00 gần nhất |
| Hạ bản… | Quản trị, chủ gói | Lý do bắt buộc. Ghim đơn vị đã chọn về bản cũ; ghi `pack_version_changes`, nhật ký lõi; báo quản trị các đơn vị đó |
| Nâng ngay một đơn vị | Quản trị | Đơn vị đó sang bản mới, có hiệu lực ở lần mở trang kế tiếp |
| Giữ ở bản cũ đến… | Quản trị, quản trị đơn vị | Đơn vị không bị chuyển theo đợt cho tới ngày chọn, không quá hạn chuyển |
| Sửa ngưỡng | Chủ gói | Lưu ngưỡng mới cho các đợt chưa xong |
| Nhắc đơn vị chưa chọn ngày | Quản trị, chủ gói | Thông báo tới quản trị các đơn vị chưa hẹn ngày nâng bản lớn |

## Quy tắc và thông báo
- **Tối đa hai bản** trên một lần cài. Bản cũ có hạn chuyển 30 ngày, tính từ lúc bản mới thành hiện hành. Hết hạn thì đơn vị tự được nâng trong khung 20:00–06:00.
- **Tự dừng:** vượt một ngưỡng thì triển khai tự dừng, không chuyển thêm đơn vị nào, và báo chủ gói cùng quản trị hệ thống: "Triển khai Nghỉ phép 2.4.0 đã tự dừng ở đợt 2: lỗi bản mới 2,3%, bản cũ 0,1%." Hạ bản do người bấm.
- **Bản lớn:** chỉ thu gọn khi mọi đơn vị đã ở bản mới. Thu gọn có ảnh chụp trước, cột cũ vào thùng rác 72 giờ.
- **Gói cần:** đơn vị chưa đủ gói cần cho bản mới thì đứng ngoài đợt, kèm dòng "Cần Giao việc 1.1.0 trở lên, đề nghị nâng kèm".
- Chủ gói chỉ thấy số gộp. Số liệu theo từng người chỉ quản trị hệ thống xem được ở 7g, có lý do và nhật ký (ADR 0014).
- Mọi lần đổi bản, tạm dừng, hạ bản, sửa ngưỡng đều ghi nhật ký lõi.

## Trạng thái
- **Tự dừng:** dải đỏ ở đầu chi tiết, nêu ngưỡng bị vượt; nút "Tiếp tục" và "Hạ bản…".
- **Đã xong:** chỉ đọc; "Đã chuyển 37/37 đơn vị · xong 02/12".
- **Không có lần triển khai nào:** "Không có bản nào đang triển khai."
- **Chủ gói:** chỉ thấy lần triển khai của gói mình; không có "Chuyển đợt tiếp ngay".

## Liên quan
2d (Phiên bản, ma trận giao có cột phiên bản), 7g (Phiên bản đang dùng), 7d, 7e (bản mới từ duyệt kho); mục 4.8, 12 của kế hoạch; ADR 0012, 0014; G7, G9.

## Nghiệm thu
- [ ] Đợt 2 chỉ bắt đầu khi đợt 1 đã theo dõi đủ thời gian và trong ngưỡng.
- [ ] Cho lỗi bản mới tăng quá ngưỡng thì triển khai tự dừng, không đơn vị nào bị chuyển thêm, chủ gói và quản trị nhận thông báo.
- [ ] Hạ Phòng Kỹ thuật về 2.3.0: đơn nghỉ tạo ở 2.4.0 vẫn còn và vẫn duyệt được; trường Người nhận bàn giao không hiện ở 2.3.0.
- [ ] Người đang mở trang Đơn nghỉ lúc đơn vị đổi bản vẫn gửi được đơn của bản cũ.
- [ ] Đặt phòng họp 2.0.0: bước thu gọn không chạy khi còn đơn vị ở 1.2.0.
