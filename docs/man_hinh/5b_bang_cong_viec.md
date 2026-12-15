# 5b · Bảng Công việc

- **Mockup:** [docs/mockups/src/screens/GvData.jsx](../mockups/src/screens/GvData.jsx)
- **Giai đoạn:** G1, G3, G4 (mục 6 G1, G3, G4; §11.1 ba hàng đầu; §11.4 của kế hoạch)
- **Gói:** `giao_viec` (bảng Công việc, Loại việc, Phiên bản công việc; công thức Tình trạng thời hạn; 4 kiểu xem)
- **Người dùng:**
  - Lãnh đạo (mẫu đăng nhập: Nguyễn Văn An · Trưởng phòng · Phòng Tổng hợp): đọc việc của phòng mình và đơn vị cấp dưới, mở biểu mẫu Giao việc.
  - Chuyên viên: chỉ đọc việc mình là Chủ trì hoặc Phối hợp; mở biểu mẫu từ thẻ "Của tôi".
  - Giám đốc: đọc mọi phòng, chỉ đọc.
  - Người thuộc đơn vị có quyền **Quản lý** gói `giao_viec`: sửa công thức, ngưỡng cảnh báo, kiểu xem chung, quyền của bảng.
- **Đường vào:** thanh bên "Giao việc › Công việc"; thẻ số và liên kết "Xem trong Công việc" trên Tổng quan (5e).

## Mục đích
Lãnh đạo và chuyên viên xem, lọc công việc ở bốn kiểu xem, nhận ra ngay việc sắp và quá hạn. Người quản lý gói đọc và sửa công thức "Tình trạng thời hạn", đổi ngưỡng cảnh báo và xem trước dòng nào đổi trước khi lưu.

## Bố cục
- **Đầu trang:** "Giao việc › Công việc" (mục đang chọn trên thanh bên: Giao việc › Công việc), tiêu đề "Công việc" kèm chip "Thuộc gói Giao việc", nút "Hướng dẫn" (cách đọc bảng, công thức 5 nhánh, ngưỡng cảnh báo), "Quyền", "Giao việc".
- **Dải tab bảng:** chỉ các bảng của gói `giao_viec`: Công việc (21 trường), Loại việc (4), Phiên bản công việc (8). Bảng của gói khác (Dự án, Báo cáo tuần, Hồ sơ K…) mở ở màn của gói đó hoặc ở "Bảng dữ liệu" của đơn vị.
- **Thanh công cụ:** kiểu xem "Danh sách", "Của tôi", "Theo trạng thái", "Dòng thời gian"; nút "Lọc n", "Sắp xếp 1", "Tô màu: Tình trạng thời hạn", "Ẩn 4 trường".
- **Dải chip lọc:** mỗi điều kiện một chip có nút × ("Đơn vị là Phòng Tổng hợp", "Hạn từ 01/10/2026"), nút "+ Thêm bộ lọc". Ở "Của tôi" thêm chip "Chủ trì hoặc Phối hợp là Người đang xem" và nhóm nút "Xem trước với" (3 chuyên viên).
- **Vùng kiểu xem:**
  - Danh sách (lưới): #, Mã, Tên, Chủ trì, Bắt đầu, Hạn, Trạng thái, Tiến độ, ƒ Còn %, ƒ Tình trạng thời hạn, ƒ Trễ, Hồ sơ chờ. Dòng Quá hạn và Hoàn thành muộn nền đỏ nhạt. Dòng cuối: số dòng, "Tiến độ trung bình n%", số việc theo từng tình trạng.
  - Của tôi (thẻ): mã, chip tình trạng, tên, hạn và thời gian còn lại, tiến độ, chip trạng thái, ghi chú, nút thao tác.
  - Theo trạng thái (kanban): 6 cột theo Trạng thái, thẻ có mã, tên, chủ trì, chip tình trạng.
  - Dòng thời gian: tháng 10–12, thanh Bắt đầu → Hạn tô theo tình trạng, đoạn đỏ cho phần trễ, đoạn "→ 10/12" cho hồ sơ gia hạn đang chờ, vạch "Hôm nay 04/12".
- **Trình soạn công thức** (mở, đóng khi bấm tiêu đề cột ƒ Tình trạng thời hạn): công thức 6 dòng tô màu cú pháp, "Kết quả: văn bản · Tô màu theo giá trị", chú giải 5 giá trị, khối "Trường công thức được dùng" (% thời gian còn lại, Ngưỡng cảnh báo, Số ngày trễ), nút "Hủy" (đóng trình soạn), "Lưu".
- **Ô "Ngưỡng cảnh báo · Phòng Tổng hợp":** nút giải thích (cài đặt gói theo đơn vị; xem trước các dòng đổi tình trạng trước khi lưu), ghi chú "Kế thừa 25% của Công ty Demo"; chọn 20% / 25% / 40% / 60% (nhãn phụ "đang dùng", "xem trước"), danh sách dòng đổi tình trạng, nút "Đặt riêng cho phòng" (chỉ hiện khi chọn giá trị khác).
- **"Bảng liên kết với Công việc":** bảng 8 quan hệ, cột Bảng, Quan hệ, Nội dung, Tác động (Phiên bản công việc, Loại việc, Dự án, Báo cáo tuần, Hồ sơ của gói, Hồ sơ K, Tài khoản, Việc chi tiết). Gói không có bảng phòng ban: đơn vị lấy từ cây đơn vị của lõi.

## Dữ liệu
- **Bảng nội bộ "Công việc"** (`datasets`, bảng thật `kobo_data.t_<id>`, G1, ADR 0002): Mã (số tự tăng GV-xxxx), Tên, Loại việc (liên kết), Đơn vị (đơn vị lõi), Ưu tiên, Chủ trì (người), Phối hợp (nhiều người), Người giao, Bắt đầu, Hạn, Trạng thái (chọn một, 6 giá trị), Tiến độ %, Hoàn thành lúc, Nhắc gần nhất, Số lần gia hạn.
- **Bảng "Phiên bản công việc":** bản cũ của dòng Công việc, lưu mỗi lần hồ sơ Điều chỉnh công việc được duyệt.
- **Trường từ phần mở rộng:** Dự án (liên kết, `du_an`), ∑ Báo cáo tuần này (đếm, `bao_cao_tuan`).
- **Trường tính (G3, D5):**
  - ƒ Ngưỡng cảnh báo: `unit_setting('Ngưỡng cảnh báo')`, đọc cài đặt gói theo đơn vị của `giao_viec` (`pack_unit_settings`; Công ty Demo 25%, Phòng Tổng hợp kế thừa 25%).
  - ƒ % thời gian còn lại, ƒ Tình trạng thời hạn, ƒ Số ngày trễ: đúng công thức trên mockup (dịch `DueDateStatusResolver`, 5 nhánh).
  - ⋯ Hồ sơ đang chờ: đếm hồ sơ của gói gắn với dòng, hiện mã hoặc loại (GH-0034, Hoàn thành, Đề xuất).
- **Kiểu xem** (`views`, G4): 4 kiểu xem chung của gói, tô màu theo ƒ Tình trạng thời hạn.
- **Ghi:** `dataset_fields.config` khi lưu công thức; `pack_unit_settings` khi lưu ngưỡng; `row_history`, `audit_events` cho mọi thay đổi.
- **Dữ liệu mẫu:** 9 việc của Phòng Tổng hợp trong đặc tả, hôm nay 04/12/2026.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn kiểu xem | Mọi người mở được màn | Đổi vùng hiển thị, giữ bộ lọc chung |
| Gỡ chip, "+ Thêm bộ lọc" | Mọi người | Lọc lại; chỉ người được sửa kiểu xem mới lưu vào kiểu xem chung |
| Bấm dòng | Mọi người | Chọn dòng; nút mở rộng mở ô chi tiết dòng (G1) |
| Bấm tiêu đề "ƒ Tình trạng thời hạn" | Quản lý gói | Mở hoặc đóng trình soạn công thức |
| "Lưu" công thức | Quản lý gói | Kiểm cú pháp, tính lại mọi dòng, ghi nhật ký |
| Chọn một ngưỡng | Quản lý gói | Chỉ xem trước dòng đổi tình trạng, không ghi |
| "Đặt riêng cho phòng" | Quản lý gói ở đơn vị | Ghi `pack_unit_settings` của đơn vị ở chế độ đặt riêng; đơn vị con chưa đặt riêng kế thừa giá trị mới |
| "Xem trước với" | Quản lý gói | Xem "Của tôi" như chuyên viên đã chọn, chỉ đọc |
| Nút trên thẻ: "Báo cáo tuần", "Xin gia hạn", "Báo hoàn thành" | Chủ trì (Báo cáo tuần: cả Phối hợp) | Mở biểu mẫu tương ứng (6a, 5e) |
| "Xem hồ sơ", "Xem đề xuất", "Xem đánh giá" | Người nộp | Mở hồ sơ của việc |
| "Giao việc" | Lãnh đạo | Mở biểu mẫu "Giao việc", đích dòng (6a) |
| "Quyền" | Quản lý gói | Mở quyền của bảng: quyền trên đối tượng, phạm vi dòng, quyền theo trường (§4.5) |

## Quy tắc và thông báo
- **Trạng thái chỉ đổi qua quy trình (5c):** ô Trạng thái trên lưới chỉ đọc; thẻ kanban không kéo được, chú thích "Trạng thái do quy trình quản lý, không kéo được". API ghi thẳng Trạng thái bị từ chối.
- **Công thức Tình trạng thời hạn**, kiểm theo thứ tự:
  1. Đã hủy → Đã kết thúc;
  2. Hoàn thành và Hoàn thành lúc > Hạn → Hoàn thành muộn (vẫn đếm là quá hạn);
  3. Hoàn thành → Đã kết thúc;
  4. hôm nay > Hạn → Quá hạn;
  5. % thời gian còn lại ≤ Ngưỡng cảnh báo → Sắp hết thời lượng; còn lại → Bình thường.
- **% thời gian còn lại:** Hạn ≤ Bắt đầu thì 0; kẹp trong 0–100, làm tròn 2 chữ số.
- **Xem trước ngưỡng:**
  - mỗi dòng đổi hiện "GV-xxxx a → b" kèm "Còn x% thời gian, ≤ n%" hoặc "> n%";
  - ngưỡng đang dùng: "Đang dùng 25%. 3 việc Sắp hết thời lượng: GV-0141, GV-0139, GV-0133.";
  - không dòng nào đổi: "Không dòng nào đổi tình trạng ở ngưỡng n%.";
  - đã chọn ngưỡng khác: "Luồng Nhắc hạn dùng giá trị mới từ lần quét kế tiếp."
- **Thẻ "Của tôi":**
  - Đang thực hiện: "Báo cáo tuần", "Xin gia hạn", "Báo hoàn thành". Khi có hồ sơ gia hạn đang chờ thì ẩn "Xin gia hạn" và ghi "Hồ sơ gia hạn GH-0034 (đề nghị hạn 10/12) đang chờ Nguyễn Văn An duyệt.";
  - Chờ duyệt hoàn thành: "Đã báo hoàn thành 03/12, chờ Nguyễn Văn An duyệt và chấm sao.";
  - Chờ duyệt: "Đề xuất đang chờ lãnh đạo duyệt.";
  - Hoàn thành: "Đã duyệt 29/11 · ★★★★☆ · xong sau hạn 3 ngày.";
  - Đã hủy: "Đã hủy 15/10, lý do: gộp vào quy chế văn thư mới."
- **Phạm vi dòng (§4.5 bước 4):** đơn vị người xem và cấp dưới qua `units.parent_id`; Chuyên viên thêm điều kiện "Chủ trì hoặc Phối hợp chứa tôi".
- Công thức sai cú pháp: báo lỗi đúng chỗ, không lưu (G3).

## Trạng thái
- Đang tải: lưới hiện dòng giữ chỗ.
- Rỗng: bộ lọc không ra dòng nào (mockup chưa vẽ).
- Lỗi: không đọc được dữ liệu thì báo lỗi, không hiện số cũ (fail-closed).
- Chỉ đọc: Chuyên viên, Giám đốc không thấy trình soạn công thức, ô Ngưỡng, nút "Giao việc", "Quyền".
- Không có quyền: gói Ẩn với đơn vị thì không có mục thanh bên; mở thẳng đường dẫn trả 404 (QD09).
- Riêng của màn: ngưỡng đang xem trước khác ngưỡng đã lưu; trình soạn công thức mở hoặc đóng.

## Liên quan
- Màn: 5c (sơ đồ trạng thái), 5d (luồng Nhắc hạn đọc ngưỡng), 5e (Tổng quan dùng cùng trường), 6a (biểu mẫu Giao việc), 3a, 3b, 3c (khối chung).
- Quyết định: D1, D5; ADR 0002, 0006, 0008.
- Kế hoạch: G1, G3, G4; §4.5; §11.1; §11.2 (máy trạng thái trên trường chọn một, giá trị theo ngày hiệu lực, hàm `unit_setting()`); §11.4 hàng `giao_viec`.
- Màn GIAOVIEC cũ: `/tasks` (danh sách), `/tasks/my` (của tôi). Ngưỡng cảnh báo không có màn, nằm ở bảng `cau_hinh_canh_bao_phong`.

## Nghiệm thu
- [ ] Với dữ liệu mẫu ngày 04/12/2026: GV-0138, GV-0136 Quá hạn; GV-0141, GV-0139, GV-0133 Sắp hết thời lượng; GV-0144, GV-0147 Bình thường; GV-0129 Hoàn thành muộn, Trễ = 3; GV-0120 Đã kết thúc.
- [ ] GV-0141 còn 25,00% nên Sắp hết ở ngưỡng 25%. Chọn 20%: xem trước báo GV-0141 → Bình thường. Chọn 60%: báo GV-0144 → Sắp hết thời lượng. Chưa lưu thì dữ liệu không đổi.
- [ ] GV-0147 (bắt đầu 08/12) có % còn lại = 100; việc có Hạn ≤ Bắt đầu có % còn lại = 0.
- [ ] Đặt riêng ngưỡng cho Phòng Tổng hợp: đơn vị con chưa đặt riêng nhận giá trị mới, lượt quét kế tiếp của luồng Nhắc hạn dùng giá trị mới, có bản ghi `audit_events`. Khi Phòng Tổng hợp còn kế thừa, đổi ngưỡng của Công ty Demo thì Phòng Tổng hợp nhận giá trị mới.
- [ ] Dải tab bảng chỉ có Công việc, Loại việc, Phiên bản công việc; không có bảng phòng ban.
- [ ] Không sửa được Trạng thái trên lưới; kéo thẻ kanban không đổi gì; gọi API ghi Trạng thái bị từ chối.
- [ ] Chuyên viên chỉ thấy việc mình là Chủ trì hoặc Phối hợp; người phòng khác không thấy dòng nào của Phòng Tổng hợp.
- [ ] Chuyên viên và Giám đốc không thấy trình soạn công thức, ô Ngưỡng, nút "Giao việc"; gọi API sửa trường công thức bị từ chối.
- [ ] Thẻ GV-0136 không có nút "Xin gia hạn" và hiện ghi chú về GH-0034.
- [ ] Công thức sai cú pháp báo lỗi đúng vị trí và "Lưu" không ghi gì.
