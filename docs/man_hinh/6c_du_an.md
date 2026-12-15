# 6c · Dự án

- **Mockup:** [docs/mockups/src/screens/GvProjects.jsx](../mockups/src/screens/GvProjects.jsx)
- **Giai đoạn:** G4 (kiểu xem thẻ, dòng thời gian, xuất Excel), G7 (trang Tổng quan dự án, Chi tiết dự án); G3 cho công thức; mục 11 của kế hoạch
- **Gói:** `du_an`. Thẻ Báo cáo tuần là phần mở rộng của `bao_cao_tuan`; thẻ Tài liệu là phần mở rộng của `tai_lieu`; biểu đồ theo KNL và thẻ Thành viên – KNL cần `knl`
- **Người dùng:**
  - Lãnh đạo phòng (Nguyễn Văn An): xem mọi dự án của phòng, rà soát báo cáo tuần, xuất Excel, mở lại hồ sơ Đề nghị dự án để điều chỉnh, "Giao dự án".
  - Chủ trì dự án (DA-07: Phạm Thu Hà): báo cáo tiến độ, báo cáo tuần, xin gia hạn dự án, đề nghị nghiệm thu dự án.
  - Thành viên dự án: xem, gửi báo cáo tuần.
  - Giám đốc: theo dõi theo cây đơn vị, không có nút tạo dự án.
- **Đường vào:** thanh bên Giao việc › Dự án. KPI "Dự án đang triển khai" ở Tổng quan (5e). Liên kết "‹ Chi tiết dự án" và "Về Danh sách dự án" ở 6d.

## Mục đích
Theo dõi dự án của phòng: tiến độ, dự án cần chú ý, việc chi tiết, thành viên, báo cáo tuần và tài liệu của từng dự án; từ đây Chủ trì lập hồ sơ Gia hạn dự án và Nghiệm thu dự án.

## Bố cục
- **Thanh bên:** menu của Nguyễn Văn An (ADR 0009), mục "Dự án" đang chọn, khớp đường dẫn. Khi xem trước vai trò Chủ trì dự án: người đăng nhập là Phạm Thu Hà · Chuyên viên · Phòng Tổng hợp, menu bỏ "Hồ sơ chờ duyệt" và nhóm Phòng Tổng hợp.
- **Đầu trang:** đường dẫn "Giao việc", tiêu đề theo tab, dòng phụ "Phòng Tổng hợp · năm 2026" (Danh sách thêm số dự án), nút "Hướng dẫn" (cách tính tiến độ, tình trạng tiến độ, đi sâu, việc chi tiết bị khóa, vai trò), nút chính "Giao dự án" (Lãnh đạo) hoặc "Đề nghị dự án" (Chủ trì, Chuyên viên), cùng mở 6d. Về Danh sách dự án qua thẻ hoặc đường dẫn.
- **Tab:** Tổng quan dự án · Danh sách dự án · Chi tiết dự án DA-07. Trang Chi tiết thay hàng tab này bằng đường dẫn "Giao việc / Tổng quan dự án / Danh sách dự án / DA-07".
- **Tổng quan dự án:**
  - dải 4 số: Dự án đang triển khai, Tiến độ trung bình, Dự án cần chú ý, Việc chi tiết hoàn thành;
  - "Danh mục dự án trọng điểm": mỗi dự án đang triển khai có mã, chip tình trạng (rê chuột xem lý do), tên, Chủ trì, Hạn, số việc chi tiết, thanh tiến độ, nút "Chi tiết"; liên kết "Xem tất cả";
  - "Cơ cấu việc chi tiết": phần trăm đã hoàn thành, thanh, Hoàn thành / Chưa hoàn thành;
  - "Đi sâu vào dự án" (một khung, các phần tách bằng đường kẻ): chọn DA-07 / DA-09 / Cả hai (gộp); 4 ô số bấm được (Tiến độ thực tế, Việc chi tiết hoàn thành, Quá hạn, Sắp hết thời lượng) mở bảng lọc sẵn 6 cột, hạn gần lên trước, nút "Đóng"; "Tiến độ theo khung năng lực (KNL)"; "Tiến độ theo thành viên"; "Xu hướng tiến độ theo tuần" (10 tuần, "Tuần 30/11 – 06/12: 67%"; dấu hỏi "Nguồn số liệu": Bảng Tiến độ dự án theo tuần, chụp 07:00 thứ Hai).
- **Danh sách dự án:**
  - thanh lọc: ô tìm "Tìm mã, tên dự án, Chủ trì…", lọc trạng thái (Tất cả, Đang thực hiện, Chờ duyệt, Hoàn thành), "Đặt lại", chọn kiểu xem Thẻ / Dòng thời gian;
  - Thẻ: mã, tên, chip tình trạng, Chủ trì dự án, Đơn vị, Thời hạn kèm tình trạng thời hạn, việc chi tiết hoàn thành, chip trạng thái, tiến độ, nút "Chi tiết", "Báo cáo tiến độ";
  - Dòng thời gian: hàng năm (2026, 2027) và hàng tháng 01/26 đến 10/27, tháng hiện tại tô xanh; thanh đi từ Bắt đầu tới Hạn, màu theo tình trạng, phần đậm là tiến độ.
- **Chi tiết dự án DA-07:**
  - đầu trang: đường dẫn về Tổng quan dự án, Danh sách dự án; tiêu đề, chip trạng thái; "Xem trước với" vai trò (Lãnh đạo phòng / Chủ trì dự án) cạnh nút chính;
  - dải 5 ô: Chủ trì dự án, Thời gian, Tiến độ thực tế, Việc chi tiết, Tình trạng tiến độ (chip kèm lý do);
  - nút theo vai trò, bên phải hàng thẻ. Chủ trì: "Báo cáo tuần", "Xin gia hạn dự án", "Nghiệm thu dự án", "Báo cáo tiến độ chi tiết" (mở 6d). Lãnh đạo: "Xuất Excel tiến độ", "Hàng chờ hoàn thành việc chi tiết (2)" (mở 6d);
  - hộp thoại "Xin gia hạn dự án DA-07" (biểu mẫu hồ sơ "Gia hạn dự án"): Hạn hiện tại 31/12/2026 (khóa), Hạn đề nghị, Số lần đã gia hạn (khóa), Lý do; chữ quy tắc ở chân hộp thoại; nút "Gửi duyệt"; nút "Đóng";
  - hộp thoại "Nghiệm thu dự án DA-07" (biểu mẫu hồ sơ "Nghiệm thu dự án"): Sản phẩm bàn giao, Biên bản nghiệm thu; bảng kiểm 3 mục; nút "Gửi đề nghị nghiệm thu" bị khóa kèm lý do;
  - 5 thẻ:
    - Tổng quan: Thông tin chung, Mục tiêu và phạm vi, Khung năng lực của dự án (4 KNL);
    - Việc chi tiết: đầu khung có chip "Đã khóa" kèm dấu hỏi giải thích (Lãnh đạo có nút "Mở lại để điều chỉnh"), bảng 10 cột (STT, Nội dung công việc, Phòng chủ trì, Phòng phối hợp, Từ ngày, Đến ngày, Số ngày, Nhân sự thực hiện, Tiến độ, Trạng thái), dòng nhóm thu gọn được;
    - Thành viên – KNL: bảng thành viên, khung "Kiểm tra phân bổ";
    - Báo cáo tuần: biểu mẫu "Gửi báo cáo tuần" (Chủ trì), danh sách báo cáo có nút "Rà soát" (Lãnh đạo);
    - Tài liệu: "Tài liệu dự án", 7 tệp, cột Ngăn, nút "Mở kho tài liệu".

## Dữ liệu
- **Bảng Dự án** (`du_an`): Mã DA, Tên, Loại dự án (Dự án cấp phòng), Đơn vị chủ trì, Ban/Phòng chủ trì nghiệp vụ, Ưu tiên, Chủ trì, Bắt đầu, Hạn, Trạng thái (Nháp, Chờ duyệt, Đang thực hiện, Hoàn thành, Đã hủy), Mô tả, Mục tiêu, Phạm vi, Sản phẩm bàn giao.
  - ∑ Việc chi tiết xong / tổng: trường đếm qua liên kết.
  - ƒ Tiến độ = việc chi tiết lá Hoàn thành / việc lá không Ngừng × 100, làm tròn 2 chữ số. Không phải trung bình phần trăm các việc. DA-07: 12/18 = 66,67%. DA-09: 5/9 = 55,56%.
  - ƒ Tình trạng thời hạn: cùng công thức với Công việc, ngưỡng đọc bằng `unit_setting('Ngưỡng cảnh báo')` (Phòng Tổng hợp kế thừa 25% của công ty).
  - ƒ Tình trạng tiến độ ("Sức khỏe"): Nháp, Chờ duyệt, Đã hủy → Chưa triển khai; Hoàn thành → Đúng tiến độ; Quá hạn → Rủi ro cao; Sắp hết thời lượng → Cần chú ý; còn lại → Đúng tiến độ.
- **Dữ liệu mẫu:** DA-07 "Số hóa hồ sơ lưu trữ 2026" (Phạm Thu Hà, 12/18, Cần chú ý); DA-09 "Chuyển đổi số văn phòng" (Lê Minh Tâm, 5/9, Đúng tiến độ); DA-11 "Nâng cấp phòng họp trực tuyến" (Đỗ Văn Long, Chờ duyệt, 7 việc, 15/12/2026 → 31/03/2027, hồ sơ đang ở hàng chờ "Phê duyệt dự án"); DA-04 "Chuẩn hóa mẫu biểu hành chính" (Hoàn thành). DA-07 có 2 việc 100% đang chờ duyệt hoàn thành: 2.4 "Quét hồ sơ lưu trữ năm 2019", 2.5 "Lập chỉ mục hồ sơ năm 2020".
- **Bảng Việc chi tiết** (`du_an`): Dự án, STT, Tên, liên kết cha (nhóm việc), Phòng chủ trì, Phòng phối hợp, Từ ngày, Đến ngày, Người thực hiện, Tiến độ %, Trạng thái (Chưa bắt đầu, Đang làm, Chờ duyệt hoàn thành, Hoàn thành, Ngừng), KNL. Dòng nhóm dùng trường tổng hợp: ngày nhỏ nhất, lớn nhất, trung bình tiến độ việc con. Phòng chủ trì / phối hợp lấy từ cây đơn vị của lõi (Phòng Tổng hợp, Tổ Văn thư – Lưu trữ, Phòng CNTT, Phòng Kế toán, Phòng Pháp chế).
- **Bảng con:** Thành viên dự án (người, vai trò, tham gia từ); Phân bổ KNL (`knl`). Loại "Dự án cấp phòng" dùng 4 KNL cố định lấy từ Danh mục KNL (KNL01–KNL07): KNL01 Tổng hợp – báo cáo, KNL02 Hành chính – văn thư, KNL05 Pháp chế – quy chế, KNL06 Lưu trữ hồ sơ.
- **Hồ sơ của `du_an` dùng ở màn này:**
  - "Gia hạn dự án": Hạn hiện tại, Hạn đề nghị, Số lần đã gia hạn, Lý do; tuyến 1 cấp Lãnh đạo phòng; luồng "Áp kết quả…" sửa Hạn và tăng Số lần gia hạn sau khi duyệt. Mã mẫu HS-2026-0415.
  - "Nghiệm thu dự án": Sản phẩm bàn giao, Biên bản nghiệm thu (tệp); tuyến 1 cấp Lãnh đạo phòng; luồng "Áp kết quả…" chuyển dự án sang Hoàn thành sau khi duyệt.
- **Bảng Báo cáo tuần** (`bao_cao_tuan`, thêm liên kết Dự án): biểu mẫu "Báo cáo tuần" đích dòng; trường Rà soát. Hạn nộp lấy từ cài đặt đơn vị của `bao_cao_tuan` (17:00 thứ Sáu).
- **Bảng Tài liệu** (`tai_lieu`) lọc Dự án = DA-07, trường Ngăn. Ngăn "Hồ sơ ban đầu" đến từ Bước 5 của 6d.
- **Dịch vụ dùng chung (§4.7):** "Dự án đang triển khai" cho 4 thẻ số; "Việc chi tiết theo KNL / theo người" (tổng hợp) cho đi sâu; "Dự án theo mã" làm nguồn trang Chi tiết (tham số `:ma`).
- **Xu hướng tuần:** bảng nội bộ "Tiến độ dự án theo tuần" (`du_an`), ghi bởi luồng chụp tiến độ hằng tuần 07:00 thứ Hai (luồng chỉ ghi bảng).
- **Kiểu xem (G4):** "Thẻ dự án" (chung), "Dòng thời gian" của bảng Dự án. Xuất Excel theo kiểu xem.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn dự án đi sâu | Người xem | Thẻ số, biểu đồ, xu hướng theo dự án hoặc gộp |
| Bấm thẻ số đi sâu | Người xem | Mở danh sách lọc sẵn đúng nhóm; bấm lại hoặc "Đóng" để tắt |
| Lọc, tìm, "Đặt lại" | Người xem | Lọc thẻ dự án |
| Đổi kiểu xem Thẻ / Dòng thời gian | Người xem | Đổi kiểu xem |
| "Chi tiết" | Người xem | Mở trang Chi tiết dự án |
| "Giao dự án" / "Đề nghị dự án" | Lãnh đạo / Chuyên viên | Mở 6d |
| "Báo cáo tiến độ", "Báo cáo tiến độ chi tiết" | Chủ trì | Mở 6d, tab Báo cáo tiến độ chi tiết |
| "Hàng chờ hoàn thành việc chi tiết (2)" | Lãnh đạo | Mở 6d, tab Duyệt hoàn thành việc chi tiết |
| Bấm dòng nhóm việc | Người xem | Thu gọn / mở nhóm |
| "Gửi báo cáo" | Thành viên dự án | Ghi dòng Báo cáo tuần, chip "Đã gửi báo cáo tuần", nút "Đã gửi" |
| "Rà soát" | Lãnh đạo | Báo cáo thành "Đã rà soát" |
| "Mở lại để điều chỉnh" | Lãnh đạo | Đặt cờ mở lại trên dòng Dự án; Chủ trì nhận thông báo kèm biểu mẫu Đề nghị dự án điền sẵn (6d), sửa rồi gửi duyệt lại |
| "Xuất Excel tiến độ" | Lãnh đạo | Tải tệp theo kiểu xem |
| "Xin gia hạn dự án" → "Gửi duyệt" | Chủ trì | Tạo hồ sơ Gia hạn dự án chờ Lãnh đạo phòng; đóng hộp thoại, thông báo nhanh; mở lại thì nút thành "Đã gửi" |
| "Nghiệm thu dự án" → "Gửi đề nghị nghiệm thu" | Chủ trì | Tạo hồ sơ Nghiệm thu dự án khi đủ điều kiện; DA-07 hiện bị chặn |
| "Mở kho tài liệu" | Người xem | Mở 6g |

## Quy tắc và thông báo
- Tiến độ dự án chỉ tăng khi việc chi tiết được duyệt Hoàn thành. Việc đã 100% nhưng còn chờ duyệt (2.4, 2.5) không được tính.
- Gộp nhiều dự án: số đếm cộng dồn; phần trăm theo KNL và theo người cộng tử số, mẫu số rồi mới chia. Việc chưa gán KNL gom vào "Chưa gán KNL".
- Số trên thẻ và số dòng của danh sách lọc sẵn đếm cùng một điều kiện của dịch vụ.
- Tooltip tình trạng, ví dụ DA-07: "Còn 27/304 ngày (8,88%), dưới ngưỡng 25% thời lượng".
- Nút "Báo cáo tiến độ" trên thẻ chỉ hiện với dự án Đang thực hiện.
- Việc chi tiết của dự án đã duyệt (dấu hỏi cạnh chip "Đã khóa"): "Dự án đã được duyệt nên việc chi tiết bị khóa. Muốn thêm, sửa hoặc xóa việc, Lãnh đạo phòng mở lại hồ sơ Đề nghị dự án để Chủ trì điều chỉnh và gửi duyệt lại." Ngày quá hạn tô đỏ, tiến độ ghi "· quá hạn".
- Phân bổ (dấu hỏi cạnh "Kiểm tra phân bổ"): "Mỗi KNL phải có tổng tỷ lệ bằng 100%. Đổi phân bổ qua hồ sơ Đề nghị dự án được mở lại để điều chỉnh." Nhãn tổng có dấu kiểm khi đủ 100%, sai thì ghi "≠ 100%".
- Gia hạn dự án: "Hạn đề nghị phải sau hạn hiện tại. Mỗi dự án chỉ có một hồ sơ gia hạn đang chờ." Sau khi gửi, thông báo nhanh: "Đã gửi hồ sơ HS-2026-0415 “Gia hạn dự án” · DA-07, đề nghị hạn 31/01/2027. Đang chờ Lãnh đạo phòng Nguyễn Văn An duyệt."; hộp thoại mở lại ghi "Dự án đã có hồ sơ gia hạn đang chờ duyệt."
- Nghiệm thu dự án, bảng kiểm: "Mọi việc chi tiết đã Hoàn thành" (DA-07: "Còn 6 việc: 2.4, 2.5, 2.6, 2.7, 3.5, 4.3"), "Không còn hồ sơ Hoàn thành việc chi tiết đang chờ" ("2 hồ sơ chờ duyệt"), "Có biên bản nghiệm thu" ("Chưa có tệp"). Nút khóa với lý do "Còn 6 việc chi tiết chưa hoàn thành."
- Báo cáo tuần: "Hạn nộp 17:00 thứ Sáu 04/12"; Nội dung báo cáo và Khó khăn, vướng mắc bắt buộc.
- Chỉ Chủ trì dự án báo cáo tiến độ, xin gia hạn, đề nghị nghiệm thu. Nút hiện theo vai trò (G7) chỉ để gọn giao diện; quyền thật kiểm ở máy chủ (§4.5).
- Dòng thời gian: chỉ dự án Nháp được kéo đổi ngày.
- Rỗng: "Không có dự án phù hợp."

## Trạng thái
- **Mặc định:** tab Tổng quan, đi sâu DA-07, người đăng nhập Nguyễn Văn An.
- **Danh sách lọc sẵn:** đóng / mở.
- **Danh sách:** thẻ, dòng thời gian, rỗng.
- **Chi tiết:** vai trò Lãnh đạo hoặc Chủ trì; hộp thoại Xin gia hạn dự án (chưa gửi / đã gửi); hộp thoại Nghiệm thu dự án (bị chặn); nhóm việc thu gọn / mở (mũi tên ở cột STT); báo cáo tuần đã gửi hoặc chưa; Chưa rà soát / Đã rà soát.
- **Thiếu gói tùy chọn:** không có `bao_cao_tuan` thì không có thẻ Báo cáo tuần; không có `tai_lieu` thì không có thẻ Tài liệu; không có `knl` thì không có biểu đồ KNL và phần KNL. Phần mở rộng chỉ chạy khi cả hai gói được cài và giao cho đơn vị (G7).
- **Không có quyền:** gói Ẩn thì không có mục Dự án. Dữ liệu theo phạm vi dòng: đơn vị của người xem; Giám đốc theo cây đơn vị.
- **Đang tải, lỗi tải:** mockup không vẽ. Nguồn dữ liệu lỗi quyền thì phần tử báo lỗi, không hiện số.

## Liên quan
- 6d đề nghị, phê duyệt, báo cáo tiến độ, duyệt hoàn thành việc chi tiết; 6b hàng chờ Hồ sơ chờ duyệt; 5f rà soát báo cáo tuần hàng loạt; 6g Kho tài liệu; 5e Tổng quan; 6f báo cáo tiến độ dự án.
- §4.5, §4.7, §11.1, §11.2 (mở lại để nhập lại hồ sơ, kiểu xem cây, tổng hợp theo cây đơn vị), §11.4 (`du_an`), G3, G4, G7; ADR 0009.
- Màn GIAOVIEC cũ: `/projects/dashboard`, `/projects`, `/projects/:id`, `/projects/:id?tab=work-items`.
- Cần bổ sung:
  - điều chỉnh dự án đã duyệt: §11.4 không có hồ sơ "Điều chỉnh dự án"; mockup dùng mở lại hồ sơ Đề nghị dự án (cờ trên dòng + biểu mẫu điền sẵn, §11.2). Cần chốt cách này hay thêm loại hồ sơ;
  - giờ chạy luồng chụp tiến độ hằng tuần (mockup 07:00 thứ Hai) chưa ghi trong kế hoạch.
- Màn cũ có panel "Mốc kế hoạch" và "Rủi ro" nhưng không có dữ liệu, nên không dựng.

## Nghiệm thu
- [ ] Thẻ số Tổng quan: 2 dự án đang triển khai, tiến độ trung bình 61%, 1 dự án cần chú ý, 17/27 việc chi tiết hoàn thành.
- [ ] ƒ Tiến độ DA-07 = 66,67% (12/18); không đổi khi 2.4 lên 100% mà chưa duyệt; duyệt 2.4 ở 6d thì thành 72,22%.
- [ ] ƒ Tình trạng tiến độ: DA-07 Cần chú ý (còn 8,88% ≤ 25%), DA-09 Đúng tiến độ, DA-11 Chưa triển khai, DA-04 Đúng tiến độ.
- [ ] Đi sâu DA-07: thẻ "Quá hạn" 1 (2.6, hạn 30/11/2026), "Sắp hết thời lượng" 1 (2.7); bấm thẻ ra đúng bấy nhiêu dòng.
- [ ] Theo KNL, DA-07: KNL01 2/4, KNL02 3/3, KNL05 1/1, KNL06 5/7, Chưa gán KNL 1/3.
- [ ] Gộp DA-07 và DA-09: Phạm Thu Hà hiện 5/8, không lấy trung bình hai tỷ lệ.
- [ ] Lọc "Chờ duyệt" chỉ còn DA-11; thẻ DA-11 không có nút "Báo cáo tiến độ".
- [ ] Lưới Việc chi tiết: dòng nhóm II hiện 18/05/2026 → 31/12/2026 và "90% (tự động)", không sửa được; bấm dòng nhóm thì thu gọn.
- [ ] Dự án Đang thực hiện: API thêm, sửa, xóa việc chi tiết trực tiếp bị từ chối; "Mở lại để điều chỉnh" chỉ đặt cờ và gửi thông báo, không mở khóa lưới.
- [ ] Chủ trì gửi "Xin gia hạn dự án": có hồ sơ Gia hạn dự án chờ Nguyễn Văn An; gửi lần hai khi hồ sơ trước còn chờ bị chặn; hạn đề nghị không sau hạn hiện tại bị chặn.
- [ ] "Nghiệm thu dự án" bị chặn khi còn việc chi tiết chưa Hoàn thành hoặc chưa có biên bản; đủ điều kiện thì tạo hồ sơ Nghiệm thu dự án, duyệt xong dự án chuyển Hoàn thành.
- [ ] Lãnh đạo không phải thành viên DA-07 không thấy nút Báo cáo tiến độ, Xin gia hạn dự án, Nghiệm thu dự án; gọi API trực tiếp cũng bị từ chối.
- [ ] Chủ trì gửi báo cáo tuần: có dòng mới trong bảng Báo cáo tuần (Dự án = DA-07, Chưa rà soát); Lãnh đạo bấm Rà soát thì thành Đã rà soát.
- [ ] Biểu đồ xu hướng đọc từ bảng "Tiến độ dự án theo tuần"; tuần mới có thêm một điểm sau lượt chụp 07:00 thứ Hai.
- [ ] Đơn vị không có `tai_lieu` không thấy thẻ Tài liệu; không có `bao_cao_tuan` không thấy thẻ Báo cáo tuần.
- [ ] Người phòng khác không thấy dự án của Phòng Tổng hợp.
