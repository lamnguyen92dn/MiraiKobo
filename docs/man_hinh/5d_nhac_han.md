# 5d · Tự động hóa: nhắc hạn và thông báo

- **Mockup:** [docs/mockups/src/screens/GvAutomation.jsx](../mockups/src/screens/GvAutomation.jsx)
- **Giai đoạn:** G6 (mục 6 G6), §4.7, §11.1, §11.4 của kế hoạch
- **Gói:** `nhac_han` (luồng Nhắc hạn, dịch vụ "Việc cần nhắc", cài đặt đơn vị giờ nhắc và kênh). Màn liệt kê đủ 25 luồng của Bộ Giao việc, xếp theo gói, mỗi nhóm ghi mã gói: `nhac_han` 1, `giao_viec` 9, `bao_cao_tuan` 1, `du_an` 5, `diem_k` 2, `knl` 1, `hoi_to` 1, `tai_lieu` 4, `muc_do_dung_ai` 1 (bảng ở mục Dữ liệu). Đồng bộ nhân sự eOffice là luồng của lõi, không có trong danh sách (§11.4).
- **Người dùng:**
  - Người thuộc đơn vị có quyền **Quản lý** gói: xem, sửa, chạy thử, xuất bản, đổi trạng thái luồng của đơn vị mình.
  - Đơn vị chỉ có quyền Sử dụng: không thấy mục "Tự động hóa" của gói.
  - Chuyên viên: không mở màn này; chỉ nhận thông báo.
- **Đường vào:** thanh bên "Phòng Tổng hợp › Tự động hóa"; từ Bộ Giao việc (5a) và Quản lý gói (2d).

## Mục đích
Người quản lý gói ở đơn vị xem và chỉnh các luồng tự động của Bộ Giao việc: nhắc hạn theo giờ nhắc của đơn vị, báo người được giao, đẩy việc sang eOffice, nhắc báo cáo tuần, các luồng "Áp kết quả…" chạy sau khi duyệt, nhắc hạn đề xuất K. Màn cho thấy rõ luồng chỉ nhắc, thông báo, ghi bảng nội bộ; không duyệt hay gửi hồ sơ thay người (D3).

## Bố cục
- **Đầu trang:** "Phòng Tổng hợp › Tự động hóa", tên luồng đang chọn, nút trạng thái mở danh sách "Nháp / Đang chạy / Tạm dừng", chip mã gói của luồng (ví dụ `nhac_han`), dòng thông tin "Chạy với quyền Nguyễn Văn An"; nút "Hướng dẫn", "Chạy thử", "Xuất bản".
- **Cột trái "Luồng của Bộ Giao việc"** (25): nhóm theo gói, đầu nhóm ghi tên gói, mã gói và số luồng, bấm để mở hoặc gập (mặc định mở `nhac_han`, `giao_viec` và nhóm của luồng đang chọn). Mỗi luồng: tên, chấm trạng thái (tên trạng thái khi rê chuột), kích hoạt; luồng đang chọn thêm lần gần nhất và tỉ lệ thành công. Câu "Đồng bộ nhân sự eOffice là luồng của lõi, do quản trị hệ thống quản lý." chuyển vào Hướng dẫn.
- **Giữa, sơ đồ dọc**, đầu khung là mô tả của luồng. Luồng Nhắc hạn:
  1. "Bắt đầu khi" Theo lịch: "Mỗi 30 phút (phút 00 và 30) · giờ Việt Nam" (để chạy được giờ nhắc đặt riêng như 07:30 của Phòng Kỹ thuật);
  2. "Chỉ tiếp tục khi" Đúng giờ nhắc của đơn vị: "Cài đặt gói · Phòng Tổng hợp: 07:00", điều kiện `time(now()) = unit_setting('Giờ nhắc hạn')`;
  3. "Sau đó" Tìm dòng · "Việc cần nhắc": "Dịch vụ dùng chung · 4 việc ở lần thử";
  4. "Với mỗi mục" Lặp qua từng việc;
  5. Rẽ theo Tình trạng thời hạn, 2 nhánh "Nếu là Quá hạn", "Nếu không (Sắp hết thời lượng)", mỗi nhánh một bước Gửi thông báo "Ứng dụng + Zalo";
  6. "Sau đó" Sửa dòng: "Nhắc gần nhất = hôm nay";
  7. "Nếu đơn vị dùng gói Dự án" Tìm dòng · "Dự án cần nhắc" (1 việc chi tiết của DA-07 ở lần thử), rồi Gửi thông báo cho Chủ trì dự án. Đơn vị không có `du_an` thì không có nhánh này.
- **Luồng khác** vẽ dạng chuỗi bước đơn. Nút "+" trên mọi cạnh mở menu "Thêm bước". Dịch vụ dùng chung trên thẻ bước có biểu tượng liên kết.
- **Menu "Thêm bước":**
  - Dữ liệu: Tìm dòng, Tạo, sửa dòng, Gọi HTTP tới máy chủ đã khai, Gọi tới địa chỉ khác (mờ, "Chưa khai"), Sửa dòng nguồn ngoài (mờ, "Chỉ đọc");
  - Thông báo: Gửi thông báo (ứng dụng, eOffice, Zalo), Gửi email;
  - Điều khiển: Rẽ nhánh, Lặp, Chờ;
  - Hồ sơ: Duyệt hồ sơ (mờ, "Cần người duyệt"), Gửi hồ sơ thay người (mờ, "Cần người gửi"). Bước bị cấm luôn hiện mờ kèm lý do ngắn, không ẩn.
- **Bảng bên phải:** nhóm nút "Bước đang chọn" / "Lịch sử chạy";
  - Bước đang chọn: loại bước, tên, thẻ "Cấu hình", "Xử lý lỗi", "Chạy thử bước";
  - Lịch sử chạy: "Lịch sử chạy" (lần chạy, ghi chú, chip kết quả) và "Từng bước của lần …".

## Dữ liệu
- **Luồng:** `automation_workflows`, `automation_nodes`, `automation_workflow_runs`, `automation_node_runs` (G6). Luồng khai trong manifest của gói, cài thành bản của từng đơn vị; bản đang sửa tách bản đang chạy.
- **Dịch vụ "Việc cần nhắc"** (`services`, §4.7): bảng Công việc, Tình trạng thời hạn ∈ {Sắp hết thời lượng, Quá hạn} và Trạng thái = Đang thực hiện. "Dùng ở": luồng này và phần tử "Việc sắp và quá hạn" trên Tổng quan (5e). Điều kiện "Nhắc gần nhất < hôm nay" nằm ở bước lọc của luồng, không nằm trong dịch vụ.
- **Dịch vụ "Việc chưa báo cáo tuần"** (`bao_cao_tuan`): Đang thực hiện và ∑ Báo cáo tuần này = 0.
- **Cài đặt gói theo đơn vị** của `nhac_han` (`pack_unit_settings`, G7), đọc bằng `unit_setting()`: giờ nhắc (Công ty Demo 07:00, Phòng Tổng hợp kế thừa 07:00, Phòng Kỹ thuật đặt riêng 07:30), kênh (trong ứng dụng và Zalo qua `zalo_gateway`).
- **Máy chủ đã khai:** `zalo_gateway` (gửi Zalo), `eoffice_api` (đẩy việc sang eOffice). Bước chỉ chọn mã máy chủ; xác thực nằm ở máy chủ đã khai, luồng không hiện.
- **Ghi:** Nhắc gần nhất, Đã gửi eOffice (bảng Công việc), kết quả các luồng Áp kết quả (Hạn, Trạng thái, Phiên bản công việc, Hồ sơ K, Lịch sử KNL…), Tiến độ dự án theo tuần, `notifications`, nhật ký chạy. Lịch chạy qua `jobs` (G0).

| Luồng | Gói | Kích hoạt | Bước chính |
|---|---|---|---|
| Nhắc hạn | `nhac_han` | Mỗi 30 phút, lọc theo giờ nhắc của đơn vị | Như sơ đồ ở trên |
| Báo người được giao | `giao_viec` | Dòng Công việc được thêm hoặc sửa, Trạng thái → Đang thực hiện | Gửi thông báo Chủ trì, Phối hợp theo kênh của đơn vị |
| Đẩy việc sang eOffice | `giao_viec` | Trạng thái → Đang thực hiện | Gọi HTTP tới `eoffice_api` (mã, tên, hạn, chủ trì, `unit_id`) → Sửa dòng: Đã gửi eOffice = Có. Đơn vị không dùng eOffice thì tạm dừng luồng |
| Báo hủy | `giao_viec` | Trạng thái → Đã hủy | Báo Chủ trì, Phối hợp. Hồ sơ đang chờ do lõi tự đóng, không qua luồng |
| Báo mở lại hồ sơ | `giao_viec` | Yêu cầu điều chỉnh → Có | Gửi Chủ trì liên kết biểu mẫu Điều chỉnh điền sẵn |
| Áp kết quả đề xuất | `giao_viec` | Hồ sơ Đề xuất công việc Đã duyệt | Dòng Chờ duyệt → Đang thực hiện theo bản đã duyệt |
| Áp kết quả điều chỉnh | `giao_viec` | Hồ sơ Điều chỉnh công việc Đã duyệt | Lưu bản cũ vào Phiên bản công việc, sửa dòng, Phiên bản + 1 |
| Áp kết quả gia hạn | `giao_viec` | Hồ sơ Gia hạn công việc Đã duyệt | Sửa Hạn, Số lần gia hạn + 1 → báo người đề xuất |
| Áp kết quả hoàn thành | `giao_viec` | Hồ sơ Hoàn thành công việc Đã duyệt | Hoàn thành, giờ xong, sao duyệt |
| Áp kết quả bàn giao | `giao_viec` | Hồ sơ Bàn giao khi chuyển phòng Đã duyệt | Chuyển Chủ trì, Phối hợp, Phân bổ KNL sang người nhận |
| Nhắc báo cáo tuần | `bao_cao_tuan` | Thứ Sáu 15:00 | Tìm "Việc chưa báo cáo tuần" → lặp theo người → gửi một tin mỗi người |
| Áp kết quả đề nghị dự án | `du_an` | Hồ sơ Đề nghị dự án Đã duyệt (1 cấp) | Tạo Dự án Đang thực hiện và việc chi tiết |
| Áp kết quả hoàn thành việc chi tiết | `du_an` | Hồ sơ Hoàn thành việc chi tiết Đã duyệt | Việc chi tiết Hoàn thành, tiến độ dự án tính lại |
| Áp kết quả gia hạn dự án | `du_an` | Hồ sơ Gia hạn dự án Đã duyệt | Sửa ngày kết thúc dự án (chưa chạy thật; HS-2026-0415 của DA-07 đang chờ) |
| Áp kết quả nghiệm thu dự án | `du_an` | Hồ sơ Nghiệm thu dự án Đã duyệt | Dự án Hoàn thành (gần nhất DA-04) |
| Chụp tiến độ dự án hằng tuần | `du_an` | Thứ Hai 06:00 | Tìm dự án Đang thực hiện → tạo dòng Tiến độ dự án theo tuần |
| Nhắc hạn đề xuất K | `diem_k` | 07:00 ngày 5 hằng tháng | Tìm kỳ K đang thực hiện → lặp mọi chuyên viên (10 người ở Phòng Tổng hợp) → gửi thông báo |
| Áp kết quả Duyệt K | `diem_k` | Hồ sơ Duyệt K Đã duyệt | Ghi Điểm duyệt vào bảng Hồ sơ K (gần nhất K-1106) |
| Áp kết quả phiếu KNL | `knl` | Hồ sơ Xét duyệt phiếu KNL Đã duyệt | Ghi Lịch sử KNL |
| Áp kết quả hồi tố | `hoi_to` | Hồ sơ Hồi tố Đã duyệt | Tạo việc Hoàn thành, Hồi tố = Có |
| Tạo thư mục cho công việc mới, Áp khung thư mục, Hết hạn chia sẻ, Nhắc kỳ rà soát | `tai_lieu` | Theo sự kiện hoặc lịch | Ở Phòng Tổng hợp đang Nháp, như quy trình Tài liệu ở 5g |
| Nhắc giấy phép AI sắp hết | `muc_do_dung_ai` | 08:00 ngày 1 hằng tháng | Tìm giấy phép còn ≤ 30 ngày → nhắc người phụ trách (01/12: Nguyễn Văn An, Phạm Thu Hà, như 6i) |

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn luồng ở cột trái | Quản lý gói | Hiện sơ đồ, đóng menu, về thẻ Cấu hình |
| Chọn bước | Quản lý gói | Bảng bên hiện cấu hình bước |
| Bấm "+" trên cạnh | Quản lý gói | Mở menu "Thêm bước"; mục khóa không chọn được |
| Đổi "Nháp / Đang chạy / Tạm dừng" | Quản lý gói | Đổi trạng thái luồng của đơn vị |
| "Chạy thử bước này", "Chạy thử" | Quản lý gói | Đọc dữ liệu thật; tin chỉ ghi vào nhật ký thử; kết quả làm dữ liệu mẫu cho bước sau |
| "Xuất bản" | Quản lý gói | Bản đang sửa thành bản chạy; người xuất bản thành người chạy luồng |
| "Lịch sử chạy", chọn một lần chạy | Quản lý gói | Xem từng bước và kết quả của lần đó |

## Quy tắc và thông báo
- **D3, kiểm lúc lưu và lúc chạy:** không có bước duyệt hồ sơ, gửi hồ sơ thay người, ghi vào nguồn ngoài, chạy mã. Mục khóa có chú thích "Luồng tự động không thể duyệt hồ sơ", "Luồng tự động không thể gửi hồ sơ thay người", "Nguồn dữ liệu ngoài chỉ đọc".
- **Gọi ra ngoài:** chỉ tới mã máy chủ đã khai; mã chưa khai bị từ chối ngay lúc lưu.
- **Giới hạn (G6):** tối đa 20 bước, 60 lần chạy mỗi giờ, 5 phút mỗi lần; dây chuyền tối đa 3 tầng.
- **Lỗi:** "Lỗi 5 lần chạy liên tiếp thì hệ thống tắt luồng (Bị hệ thống tắt) và báo người quản lý gói." Bước gửi mặc định "Thử lại", "3 lần, cách nhau 5 phút"; một kênh lỗi thì "Vẫn gửi các kênh còn lại, ghi lỗi theo người nhận × kênh".
- **Chạy thử:** "Chạy thử không gửi thật: tin chỉ ghi vào nhật ký thử."
- **Quyền chạy (§4.7):** luồng chạy với quyền người xuất bản, kiểm lại mỗi lần; mất quyền thì luồng dừng và báo.
- **Nhắc hạn:**
  - chỉ việc Đang thực hiện (bỏ qua Chờ duyệt hoàn thành);
  - không nhắc trùng trong ngày (Nhắc gần nhất < hôm nay);
  - giờ nhắc lấy từ cài đặt gói của đơn vị, không tra bảng nào của gói;
  - người nhận là Chủ trì và Phối hợp đang hoạt động, đã liên kết Zalo;
  - tin Quá hạn: "[Quá hạn] {Mã} {Tên} đã quá hạn {Số ngày trễ} ngày ({Tình trạng thời hạn}). Hạn: {Hạn}.";
  - tin Sắp hết: "[Sắp đến hạn] {Mã} {Tên}: {Tình trạng thời hạn}, hạn {Hạn}. Tiến độ {Tiến độ %}.";
  - đơn vị dùng cả `du_an`: nhánh "Dự án cần nhắc" nhắc Chủ trì dự án khi việc chi tiết sắp hoặc quá hạn (§11.4, `nhac_han` enhances `du_an`); tin "[Dự án] {Mã dự án}: việc chi tiết {Tên} {Tình trạng thời hạn}, hạn {Hạn}." Không dùng `du_an` thì không có nhánh này.
- **Nhắc hạn đề xuất K:** "Hạn cuối trước 17h hôm nay, hoàn thành đề xuất K hằng tháng {Kỳ › Tháng}!" (Đính chính của đặc tả).
- **Áp kết quả…:** mọi luồng áp kết quả chỉ chạy sau khi người duyệt bấm Duyệt; không có kích hoạt trước khi duyệt (ADR 0004).
- **Đẩy việc sang eOffice:** gọi HTTP chỉ tới `eoffice_api` đã khai; lần gọi hết thời gian chờ thì thử lại theo thẻ "Xử lý lỗi".

## Trạng thái
- Luồng: Nháp, Đang chạy, Tạm dừng, Bị hệ thống tắt.
- Lần chạy và bước: Hoàn thành, Lỗi, Bỏ qua, Thử lại, Đang chờ.
- Lịch sử rỗng: luồng chưa chạy lần nào (mockup chưa vẽ).
- Chỉ đọc: người xem không có quyền Quản lý gói thì không có nút sửa, Chạy thử, Xuất bản.
- Không có quyền: gói Ẩn ở đơn vị thì luồng không chạy và không hiện trong danh sách.

## Liên quan
- Màn: 3e (trình tự động hóa chung), 1c (dịch vụ dùng chung), 5a (cài đặt gói theo đơn vị), 5b (Nhắc gần nhất, ngưỡng), 5c (hồ sơ và luồng Áp kết quả), 5e (phần tử dùng chung dịch vụ), 5f (Nhắc báo cáo tuần, Nhắc hạn đề xuất K), 5g (danh mục quy trình, cùng tên luồng), 6c (dự án), 6h (kênh theo đơn vị), 6i (giấy phép AI).
- Quyết định: D3, D4; ADR 0004, 0005, 0007.
- Kế hoạch: G6; §4.7; §11.1 (khoảng 20 luồng, khoảng 10 luồng Áp kết quả); §11.2 (`unit_setting()`); §11.4 (`nhac_han` enhances `du_an`); §11.5 (lượt nhắc 07:00).
- Màn GIAOVIEC cũ: không có màn, tác vụ chạy ngầm (`DueDateReminderScheduler`, `KThangNhacHanScheduler`). Giờ nhắc ở `/admin/unit-features`, kênh ở `/admin/nhan-tin`, `/admin/kenh-don-vi`.
- Kế hoạch đã có: kênh Zalo và eOffice qua máy chủ đã khai (`notification_channels`, §4.1); đơn vị chỉ chọn trong danh sách đã khai (§11.2).

## Nghiệm thu
- [ ] Lượt 07:00 ngày 04/12 ở Phòng Tổng hợp nhắc đúng 4 việc: GV-0138, GV-0136 (nhánh Quá hạn), GV-0141, GV-0139 (nhánh Sắp hết); không nhắc GV-0133.
- [ ] Lượt 06:30 và 08:00 dừng ở bước "Đúng giờ nhắc của đơn vị" với kết quả Bỏ qua, ghi chú lần chạy khớp bước bị bỏ qua; chạy lại trong ngày không nhắc trùng.
- [ ] Phòng Kỹ thuật (đặt riêng 07:30) được nhắc ở lượt 07:30; Phòng Tổng hợp và Tổ Văn thư – Lưu trữ (kế thừa 07:00) ở lượt 07:00.
- [ ] Lượt 07:00 ngày 04/12 có nhánh dự án: nhắc Phạm Thu Hà 1 việc chi tiết của DA-07; đơn vị không dùng `du_an` không có nhánh này.
- [ ] Sau lượt 07:00, 4 dòng có Nhắc gần nhất = 04/12/2026; phần tử "Việc sắp và quá hạn" trên Tổng quan vẫn hiện đủ 4 việc.
- [ ] Đặt riêng giờ nhắc của Phòng Tổng hợp là 08:00: lượt 07:00 hôm sau bỏ qua, lượt 08:00 chạy; đơn vị khác không bị ảnh hưởng.
- [ ] Sửa điều kiện dịch vụ "Việc cần nhắc": màn sửa liệt kê luồng Nhắc hạn và trang Tổng quan trước khi lưu.
- [ ] Không thêm được bước Duyệt hồ sơ, Gửi hồ sơ thay người, Sửa dòng nguồn ngoài; luồng nhập từ tệp có các bước này bị từ chối lúc lưu và lúc chạy.
- [ ] Bước gọi HTTP tới mã máy chủ chưa khai bị từ chối ngay khi lưu.
- [ ] Chạy thử bước Gửi thông báo không gửi tin thật, chỉ ghi nhật ký thử.
- [ ] Luồng lỗi 5 lần liên tiếp chuyển Bị hệ thống tắt và báo người quản lý gói.
- [ ] Danh sách có đúng 25 luồng xếp theo 9 gói, không có Đồng bộ nhân sự eOffice; tên luồng trùng với 5c và 5g.
- [ ] "Đẩy việc sang eOffice" chỉ chọn được máy chủ `eoffice_api` đã khai; GV-0146 chuyển sang Đang thực hiện thì eOffice nhận việc và dòng có Đã gửi eOffice = Có.
- [ ] Người xuất bản mất quyền đọc bảng Công việc: lượt kế tiếp dừng, báo lỗi, không gửi tin nào.
