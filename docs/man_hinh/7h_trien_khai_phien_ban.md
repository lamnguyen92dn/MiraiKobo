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
- **Mockup mở sẵn:** lần triển khai Nghỉ phép 2.3.0 → 2.4.0 đang chọn, vào lúc 05/12/2026 10:30. `#/PackRollout?r=du_an` (hoặc `room`, `nhac_han`) mở sẵn lần triển khai khác; 7g dùng đường này cho nút "Mở triển khai".
- **Đầu trang:**
  - đường dẫn "Quản trị › Triển khai phiên bản", tiêu đề "Triển khai phiên bản";
  - dòng phụ "Bản mới có hiệu lực ở lần mở trang kế tiếp. Chỉ chuyển đơn vị trong khung 20:00–06:00.";
  - bộ lọc "Tất cả 4" · "Đang chạy 3" · "Đã xong 1", mặc định "Tất cả" (để thấy cả nhóm "Đã xong").
- **Cột trái, thẻ trên: danh sách lần triển khai.** Mỗi dòng: tên gói, "bản cũ → bản mới · loại bản", cách triển khai, chặng (góc phải), thanh tiến độ và "n/N đơn vị".
  - nhóm "Đang chạy":
    - Nghỉ phép 2.3.0 → 2.4.0 · Bản nhỏ · Theo đợt · "Đợt 2/3" · "10/38 đơn vị" (đang chọn);
    - Dự án 1.0.0 → 1.1.0 · Bản nhỏ · Theo đợt · "Đợt 1/3" · "2/30 đơn vị" (Phòng Tổng hợp, Phòng PTPM);
    - Đặt phòng họp 1.2.0 → 2.0.0 · Bản lớn · Đơn vị chọn ngày · "Hạn 31/12" · "9/38 đơn vị";
  - nhóm "Đã xong": Nhắc hạn 1.0.0 → 1.0.1 · Bản vá · Tự động ban đêm · "Xong 02/12" · "37/37".
  - Lần triển khai đang tạm dừng có chip vàng "Tạm dừng" thay cho chặng.
- **Cột trái, thẻ dưới: "Lịch chuyển"** (dòng phụ "Đơn vị đổi bản trong khung 20:00–06:00"): các lần chuyển sắp tới của mọi lần triển khai đang chạy, theo ngày; bấm một dòng thì chọn lần triển khai đó.
  - "Hôm nay 20:00": Nghỉ phép · đợt 3 (28 đơn vị lên 2.4.0), Dự án · đợt 2 (9 đơn vị lên 1.1.0);
  - "07/12": Dự án · đợt 3 (19 đơn vị, dự kiến);
  - Đặt phòng họp theo ngày đơn vị đã hẹn: 08/12 Phòng Kế hoạch, 10/12 Phòng Kế toán, 12/12 Phòng An toàn, 15/12 Phòng Kỹ thuật, 18/12 Phòng Pháp chế, 22/12 Phòng Vận hành hệ thống;
  - "31/12": 23 đơn vị chưa chọn ngày (Đặt phòng họp 2.0.0 · hết hạn).
  - Lần triển khai tạm dừng: các dòng của nó xuống cuối, chip "Dừng", "Tạm dừng, chờ tiếp tục". Đơn vị được giữ ở bản cũ không tính vào số đơn vị sắp chuyển.
- **Cột phải: chi tiết lần triển khai đang chọn** (một thẻ).
  - **Đầu:**
    - "Nghỉ phép 2.3.0 → 2.4.0", chip "Bản nhỏ", "Theo đợt", "Đang chạy";
    - dòng "Gói chính thức · chủ gói Phòng CNTT · tự duyệt 01/12 · bắt đầu 01/12 20:00";
    - "Thay đổi ở 2.4.0": "Thêm loại nghỉ Nghỉ bù."; "Trang Đơn nghỉ của tôi hiện số ngày phép còn lại theo tháng."; "Thêm trường Người nhận bàn giao (không bắt buộc).";
    - nút: "Tạm dừng triển khai", "Chuyển đợt tiếp ngay", "Hạ bản…".
  - **Các đợt** (dòng thời gian ngang, ba chặng; dòng phụ "Theo dõi 48 giờ mỗi đợt, trong ngưỡng thì tự sang đợt sau"):
    - Đợt 1 · Nhóm dùng thử: Phòng CNTT, Phòng Tổng hợp (gồm Tổ Lễ tân, Tổ Văn thư – Lưu trữ) · 4 đơn vị · 41 người · bắt đầu 01/12 20:00 · theo dõi 48 giờ · "Xong, trong ngưỡng";
    - Đợt 2 · Ban Giám đốc, Văn phòng Công ty, Phòng Kế toán, Phòng Kỹ thuật, Phòng PTPM, Phòng Kinh doanh · 6 đơn vị · 182 người · bắt đầu 03/12 20:00 · "Đang theo dõi, còn 9 giờ 30 phút" và thanh thời gian theo dõi;
    - Đợt 3 · Chi nhánh Miền Trung và 27 đơn vị khác · 28 đơn vị · 981 người · "Tự bắt đầu 05/12 20:00 nếu trong ngưỡng".
  - **"So bản mới với bản cũ"** (từ 01/12 20:00). Ô lỗi luồng ghi tỉ lệ, dưới là số lượt; ô của bản mới có dòng chênh lệch (xanh khi tốt hơn):

    | Chỉ số | 2.4.0 | 2.3.0 |
    |---|---|---|
    | Đơn vị · người dùng | 10 · 223 | 28 · 981 |
    | Lỗi luồng | 0,0% (0 / 68 lượt) | 0,1% (1 / 712 lượt) |
    | Thời gian xử lý trung bình | 0,6 s (bằng nhau) | 0,6 s |
    | Bỏ dở biểu mẫu Đơn nghỉ | 3,8% (−0,6 điểm) | 4,4% |
    | Báo lỗi từ người dùng | 0 | 0 |

    Dưới bảng: "Biểu mẫu của bản 2.3.0 gửi sau khi đơn vị đã đổi bản: 7, đã nhận (trong 24 giờ)." Dòng "Đơn vị · người dùng" đổi theo khi nâng hay hạ đơn vị.
  - **"Ngưỡng tự dừng"**, chip xanh "Trong ngưỡng", nút "Sửa ngưỡng"; mỗi ngưỡng một dòng kèm giá trị hiện tại:
    - "Lỗi của bản mới cao hơn bản cũ quá 1 điểm %" · "hiện −0,1 điểm";
    - "Một lỗi lặp quá 3 lần" · "hiện 0 lần";
    - "Từ 3 báo lỗi của người dùng" · "hiện 0".
    - Dưới: "Vượt một ngưỡng thì triển khai tự dừng, không chuyển thêm đơn vị, báo chủ gói và quản trị hệ thống."
  - **"Dữ liệu":** "Bản nhỏ: chỉ thêm, không cần cầu nối." và bước "Mở rộng" (chip "Xong") · "Thêm cột Người nhận bàn giao, thêm lựa chọn Nghỉ bù." · "Xong 01/12 19:42".
  - **Bên phải trong thẻ:**
    - **"Phiên bản của gói"**: 2.4.0 "Đang triển khai" · "Bản nhỏ · tự duyệt 01/12" · 10 đơn vị; 2.3.0 "Hiện hành" · "Thành Cũ khi xong đợt 3, hạn chuyển 04/01/2027" · 28 đơn vị;
    - **"Nhật ký"**:
      - "03/12 20:14 Đã chuyển 6 đơn vị đợt 2";
      - "03/12 20:00 Hết 48 giờ theo dõi đợt 1, trong ngưỡng";
      - "01/12 20:06 Đã chuyển 4 đơn vị đợt 1";
      - "01/12 19:42 Xong bước mở rộng";
      - "01/12 14:10 Bản 2.4.0 tự duyệt".
- **Thẻ "Đơn vị · Nghỉ phép 2.3.0 → 2.4.0"** (rộng hết trang, dưới cả hai cột), dòng phụ "10/38 đơn vị ở 2.4.0 · 223/1.204 người", nút "Mở trong Quản lý gói" (2d). Bảng: Đơn vị, Đợt, Phiên bản (chip), Đổi lúc, Người dùng 30 ngày, nút "⋯"; dòng cuối "Cộng 38 đơn vị" · "2.4.0: 10 · 2.3.0: 28" · 1.204.
  - Số người là số người dùng 30 ngày của riêng đơn vị đó (không cộng đơn vị con), lấy theo cây đơn vị của 2d, nên cộng các dòng ra đúng 38 đơn vị và 1.204 người:
    - đợt 1: Phòng CNTT 22, Phòng Tổng hợp 12, Tổ Lễ tân 3, Tổ Văn thư – Lưu trữ 4 (đơn vị con thụt vào, dòng phụ "Kế thừa từ Phòng Tổng hợp");
    - đợt 2: Ban Giám đốc 5, Văn phòng Công ty 18, Phòng Kế toán 14 (như 7b), Phòng Kỹ thuật 64, Phòng PTPM 46, Phòng Kinh doanh 35;
    - đợt 3 gộp thành "Chi nhánh Miền Trung và 27 đơn vị khác" (28 đơn vị · 981 người, "Dự kiến 05/12 20:00"), bấm thì mở ra: Chi nhánh Miền Trung 120, Phòng Kỹ thuật Chi nhánh 47, Phòng Hành chính Chi nhánh 18 (hai đơn vị con của chi nhánh), Phòng Vận hành hệ thống 58, Phòng Hành chính 31, Phòng An toàn 26, Phòng Kế hoạch 17, Phòng Pháp chế 9, và dòng "20 đơn vị khác" · 655 người với liên kết "Xem trong Quản lý gói".
  - Menu "⋯": tên đơn vị, "Đang ở <bản>"; "Nâng ngay lên 2.4.0" (khóa khi đã ở 2.4.0), "Hạ về 2.3.0" (khóa khi đang ở 2.3.0; mở hộp Hạ bản với riêng đơn vị đó), "Giữ ở 2.3.0 đến…" mở danh sách ngày 15/12/2026, 31/12/2026, 04/01/2027 (hạn chuyển). Đơn vị đang giữ có chip "Giữ đến dd/mm" ở cột Đổi lúc, menu đổi thành "Bỏ giữ ở 2.3.0".
  - Đơn vị vừa nâng hay hạ: cột Đổi lúc ghi "05/12 10:30" và dòng phụ "Nâng ngay" hoặc "Hạ bản".
- **Chọn Dự án 1.0.0 → 1.1.0:** cùng khuôn với Nghỉ phép. Thay đổi: "Thêm kiểu xem Tiến độ theo tuần cho Việc chi tiết.", "Thêm trường Ngân sách dự kiến (không bắt buộc).". Đợt 1 · Nhóm dùng thử: Phòng Tổng hợp, Phòng PTPM · 2 đơn vị · 58 người · bắt đầu 03/12 20:00 · "Đang theo dõi, còn 9 giờ 30 phút"; đợt 2: Ban Giám đốc, Văn phòng Công ty, Phòng CNTT, Phòng Kế toán, Phòng Kỹ thuật và 4 đơn vị khác · 9 đơn vị · 206 người · "Tự bắt đầu 05/12 20:00 nếu trong ngưỡng"; đợt 3: Phòng Vận hành hệ thống và 18 đơn vị khác · 19 đơn vị · 716 người · "Dự kiến 07/12 20:00". So sánh: 2 · 58 | 28 · 922; Bỏ dở biểu mẫu Đề nghị dự án ở 1.1.0 "chưa đủ số liệu". Bảng đơn vị: đợt 1 hiện từng đơn vị, đợt 2 và đợt 3 gộp (đợt chưa bắt đầu thì gộp).
- **Chọn lần triển khai bản lớn** (Đặt phòng họp 1.2.0 → 2.0.0):
  - đầu: "Gói chính thức · chủ gói Phòng CNTT · qua duyệt kho 27/11 · bắt đầu 28/11 · hạn chuyển 31/12"; không có "Chuyển đợt tiếp ngay";
  - thay cho các đợt là dải "Ngày nâng của các đơn vị" ("Hạn chuyển 31/12 · còn 26 ngày"): thanh ba màu và chú thích "Đã nâng 9", "Đã hẹn ngày 6", "Chưa chọn ngày 23"; "Hết hạn thì đơn vị còn lại tự được nâng đêm 31/12";
  - phần "Dữ liệu" hiện ba bước:
    - "Mở rộng" (Xong): "Thêm cột Phòng họp (liên kết tới bảng Phòng họp), điền 4.212 dòng." · "Xong 28/11";
    - "Song song" (Đang chạy): "Cầu nối hai chiều Phòng ↔ Phòng họp." · "4.212/4.212 dòng khớp · 0 lỗi";
    - "Thu gọn" (Chờ): "Xóa cột Phòng cũ; có ảnh chụp trước, cột cũ vào thùng rác 72 giờ." · "Chờ · khi 38/38 đơn vị ở 2.0.0 hoặc hết hạn 31/12".
  - so sánh (từ 28/11): 9 · 157 | 29 · 703; lỗi luồng 0,0% (0 / 34 lượt) | 0,0% (0 / 378 lượt); Bỏ dở biểu mẫu Đặt phòng 2,1% | 2,7%;
  - bảng đơn vị có cột "Ngày nâng", chia ba nhóm:
    - "Đã nâng 9": Phòng Tổng hợp 12, Tổ Lễ tân 3, Tổ Văn thư – Lưu trữ 4, Phòng CNTT 20 (đã nâng 28/11), Văn phòng Công ty 17, Ban Giám đốc 5 (02/12), Phòng PTPM 41 (03/12), Phòng Kinh doanh 29, Phòng Hành chính 26 (04/12);
    - "Đã hẹn ngày 6": Phòng Kế hoạch 15 (hẹn 08/12), Phòng Kế toán 12 (10/12), Phòng An toàn 19 (12/12), Phòng Kỹ thuật 52 (15/12), Phòng Pháp chế 8 (18/12), Phòng Vận hành hệ thống 34 (22/12);
    - "Chưa chọn ngày 23": gộp "Chi nhánh Miền Trung và 22 đơn vị khác" (563 người); mở ra: Chi nhánh Miền Trung 88, Phòng Kỹ thuật Chi nhánh 31, Phòng Hành chính Chi nhánh 14, "20 đơn vị khác" 430.
    - Cộng 38 đơn vị, 860 người (khớp 7g). Số ở đây là người dùng Đặt phòng họp 30 ngày, nên nhỏ hơn số người của đơn vị.
  - nút "Nhắc đơn vị chưa chọn ngày" ở đầu bảng; bấm xong thành "Đã nhắc 10:30", nhật ký thêm dòng.
  - "Phiên bản của gói": 2.0.0 "Hiện hành" · "Bản lớn · hiện hành từ 01/12"; 1.2.0 "Cũ" · "Hạn chuyển 31/12; hết hạn thì đơn vị tự được nâng".
  - nhật ký: "04/12 20:05 Phòng Kinh doanh, Phòng Hành chính đã nâng"; "03/12 20:04 Phòng PTPM đã nâng"; "02/12 20:03 Văn phòng Công ty, Ban Giám đốc đã nâng"; "01/12 00:00 2.0.0 thành bản hiện hành; 1.2.0 hạn chuyển 31/12"; "28/11 20:06 Phòng Tổng hợp, Phòng CNTT đã nâng"; "28/11 19:20 Xong bước mở rộng: điền 4.212 dòng"; "27/11 16:40 Bản 2.0.0 qua duyệt kho".
- **Chọn Nhắc hạn (đã xong):** chỉ đọc, không có nút; dải xanh "Đã chuyển 37/37 đơn vị · xong 02/12. Không vượt ngưỡng nào trong lúc chuyển."; dải "Tự động ban đêm" 37/37 đơn vị · 1.120 người; so sánh 1.0.1 (từ 02/12) với 1.0.0 (7 ngày trước); "Bản vá: không đổi dữ liệu."; không có thẻ Đơn vị.
- **Hộp "Hạ bản Nghỉ phép"** (dòng phụ "2.4.0 → 2.3.0"):
  - chọn đơn vị: mặc định mọi đơn vị đang ở 2.4.0, dòng đầu "Mọi đơn vị đang ở 2.4.0" chọn hoặc bỏ cả loạt, mỗi đơn vị một ô chọn kèm "Đợt n · x người"; góc phải "n/10 đơn vị · x người";
  - ô "Lý do" (bắt buộc);
  - câu "Đơn vị về 2.3.0 từ lần mở trang kế tiếp. Dữ liệu nhập ở 2.4.0 giữ nguyên; trường mới chỉ ẩn ở bản 2.3.0.";
  - ô chọn "Tạm dừng triển khai, không chuyển thêm đơn vị", bật sẵn (không hiện khi đang tạm dừng);
  - nút "Hủy", "Hạ n đơn vị về 2.3.0" (khóa khi chưa có lý do hoặc chưa chọn đơn vị).
  - Hạ xong: chip phiên bản của các đơn vị đó thành 2.3.0, số đếm ở danh sách, so sánh, "Phiên bản của gói", "Lịch chuyển" đổi theo; đợt có đơn vị bị hạ ghi thêm "n đã hạ về 2.3.0"; nhật ký thêm "Trần Minh Quân hạ … về 2.3.0 · lý do: …" (và "tạm dừng triển khai" nếu bật).
- **Hộp "Sửa ngưỡng tự dừng"** (dòng phụ "<gói> <bản cũ> → <bản mới> · áp dụng cho các đợt chưa xong"): ba ngưỡng trên, mỗi ngưỡng một ô số; "Theo dõi mỗi đợt" (24, 48, 72 giờ) kèm dòng "Hết thời gian theo dõi mà trong ngưỡng thì đợt sau bắt đầu ở khung 20:00–06:00 gần nhất."; nút "Hủy", "Lưu". Lưu 72 giờ thì đợt 2 "còn 33 giờ 30 phút", đợt 3 "Tự bắt đầu 06/12 20:00".
- **Tạm dừng triển khai:** chip "Tạm dừng", dải vàng "Tạm dừng 05/12 10:30 · Trần Minh Quân. Không chuyển thêm đơn vị; 10 đơn vị đã nâng giữ nguyên bản 2.4.0."; nút đổi thành "Tiếp tục"; đợt đang chạy "Tạm dừng, không chuyển thêm", đợt kế "Chờ tiếp tục triển khai".
- **Chuyển đợt tiếp ngay:** đợt đang theo dõi "Bỏ phần theo dõi còn lại", đợt kế "Chuyển lúc 05/12 20:00"; nút thành "Đợt 3 chuyển lúc 20:00" (khóa).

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
- [ ] `NT-7h-01` Đợt 2 chỉ bắt đầu khi đợt 1 đã theo dõi đủ thời gian và trong ngưỡng.
- [ ] `NT-7h-02` Cho lỗi bản mới tăng quá ngưỡng thì triển khai tự dừng, không đơn vị nào bị chuyển thêm, chủ gói và quản trị nhận thông báo.
- [ ] `NT-7h-03` Hạ Phòng Kỹ thuật về 2.3.0: đơn nghỉ tạo ở 2.4.0 vẫn còn và vẫn duyệt được; trường Người nhận bàn giao không hiện ở 2.3.0.
- [ ] `NT-7h-04` Người đang mở trang Đơn nghỉ lúc đơn vị đổi bản vẫn gửi được đơn của bản cũ.
- [ ] `NT-7h-05` Đặt phòng họp 2.0.0: bước thu gọn không chạy khi còn đơn vị ở 1.2.0.
