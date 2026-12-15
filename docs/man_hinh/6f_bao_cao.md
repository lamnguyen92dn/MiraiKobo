# 6f · Báo cáo

- **Mockup:** [docs/mockups/src/screens/GvReports.jsx](../mockups/src/screens/GvReports.jsx)
- **Giai đoạn:** G4 (kiểu xem khóa, xuất, kiểu xem cây), G7 (trang có tiện ích, hiển thị theo vai trò); G2 cho dịch vụ tổng hợp; mục 11.1, 11.2, 11.4 của kế hoạch
- **Gói:** `bao_cao_tong_hop` (Danh mục báo cáo, Tình hình công việc, Tổng hợp đơn vị). Báo cáo nào cần gói tùy chọn thì chỉ hiện khi đơn vị có gói đó: nhóm Báo cáo tuần cần `bao_cao_tuan`, nhóm Dự án cần `du_an`, Điểm K cần `diem_k`, các báo cáo KNL và tab Kết quả công việc cần `knl`, "Công việc hồi tố" cần `hoi_to`, "Tài liệu của công việc, dự án" cần `tai_lieu`. Phòng Tổng hợp có đủ các gói này nên thấy cả 22 báo cáo và tab Kết quả công việc
- **Người dùng:**
  - Lãnh đạo, Chuyên viên: báo cáo của phòng mình.
  - Giám đốc: các đơn vị trong nhánh, thêm tab và mục menu Tổng hợp đơn vị.
- **Đường vào:** thanh bên Giao việc › Báo cáo; Giám đốc có thêm Giao việc › Tổng hợp đơn vị. Nút mở ở thẻ chi tiết dẫn sang 6b, 6c, 6e, 6g, 5f khi báo cáo nằm ở màn khác.

## Mục đích
Một chỗ tìm các báo cáo của Bộ Giao việc và mở báo cáo đúng phạm vi người xem. Ngoài danh mục có ba báo cáo tổng hợp: tình hình công việc, kết quả theo Khung năng lực, tổng hợp đơn vị cho Giám đốc.

## Bố cục
- **Thanh bên:** menu theo vai trò đang xem trước. Lãnh đạo: Nguyễn Văn An · Trưởng phòng · Phòng Tổng hợp, mục "Báo cáo" đang chọn. Chuyên viên: Lê Minh Tâm · Chuyên viên, menu không có Hồ sơ chờ duyệt và nhóm Phòng Tổng hợp. Giám đốc: Trần Quốc Bảo · Giám đốc · Ban Giám đốc, menu có thêm "Tổng hợp đơn vị" (đang chọn khi ở tab đó), không có nhóm Phòng Tổng hợp.
- **Đầu trang:** đường dẫn Giao việc, tiêu đề "Báo cáo", phạm vi dữ liệu theo vai trò (Phòng Tổng hợp hoặc các đơn vị trong nhánh); nút Hướng dẫn (loại báo cáo, phạm vi, giới hạn xuất, công thức của từng báo cáo); điều khiển "Xem trước với" (Lãnh đạo, Chuyên viên, Giám đốc) cho người quản lý trang của gói.
- **Tab:** Danh mục báo cáo (số 22) · Tình hình công việc · Kết quả công việc · Tổng hợp đơn vị (chỉ Giám đốc).
- **Thông báo nhanh** ở chân màn sau khi xuất tệp, tự ẩn.
- **Danh mục báo cáo:**
  - ô tìm "Tìm theo tên, mã báo cáo hoặc nguồn dữ liệu", số "n / 22 báo cáo";
  - "Tìm nhanh:" (knl, báo cáo tuần, gia hạn, hồ sơ, dự án), "Xóa tìm"; "Nhóm:" Tất cả, Công việc (12), Báo cáo tuần (2), Dự án (2), Đánh giá (4), Kết quả và đơn vị (2);
  - bảng chia theo nhóm, cột Báo cáo, Loại (Danh sách, Tổng hợp), Xuất ("Xuất Excel", "Không xuất"), Mã báo cáo; bấm một dòng để chọn;
  - thẻ bên: Mô tả, Nguồn dữ liệu, Dữ liệu từ gói, Bộ lọc, Cột, Người xem, Giới hạn xuất (nếu có), Mã báo cáo, nút mở.
- **Tình hình công việc:** bộ lọc Phòng ban (Giám đốc chọn được), Kỳ "Quý 4/2026" / "Năm 2026", "Xuất Excel"; thẻ "Cơ cấu công việc theo trạng thái"; thẻ "Tình trạng thời hạn" (chú giải ở "Hoàn thành muộn"); bảng "Khối lượng công việc theo nhân sự" có dòng tổng Phòng Tổng hợp.
- **Kết quả công việc:** chế độ "Thống kê phòng" / "Thống kê cá nhân" / "Hiệu quả công việc"; chọn kỳ (Tháng này, Quý này, 6 tháng, Năm nay), mặc định 6 tháng 01/07 – 31/12/2026.
  - Phòng: 4 ô số (CBCNV có việc trong kỳ, Hệ số Pi bình quân, Tổng khối lượng, Số việc được giao), "Tình hình thực hiện các KNL" theo 9 mức P1+…P3-, "Cơ cấu thực hiện KNL (thực tế giao)", ma trận CBCNV × 9 mức có cột Pi.
  - Cá nhân: "Danh sách CBCNV" (mức KNL, Pi), 3 ô số, "Chi tiết thực hiện theo KNL".
  - Hiệu quả: bảng "Bảng tính và xếp hạng" có công thức một dòng ở đầu bảng (cột C, Sao TB, Q, Việc đã xong, Việc trễ hạn, Tỷ lệ trễ, T, các thành phần, Điểm hiệu quả), "Xuất Excel"; định nghĩa C, Q, T ở chú giải cột, chú thích ở ngăn kéo Hướng dẫn.
- **Tổng hợp đơn vị:** ô "Tìm đơn vị", gợi ý (Kỹ thuật, Hành chính), "Đang hiện n đơn vị", kỳ; bảng cây hai nhóm cột Công việc và Dự án (Tổng, Đang làm, Quá hạn, Hoàn thành), mỗi dòng có mã eOffice, nút mũi tên mở nhánh. Mặc định mở Công ty Demo; Phòng Tổng hợp và Chi nhánh Miền Trung thu gọn.

## Dữ liệu
- **Danh mục:** cấu hình của gói, 22 mục: mã (`cv-status-summary`…), nhóm, loại, nguồn, gói cung cấp dữ liệu, bộ lọc, cột, người xem, kiểu xuất, đích mở. Mỗi báo cáo "Danh sách" là kiểu xem khóa (G4); mỗi báo cáo "Tổng hợp" là trang có tiện ích (G7) (§11.1). Không có báo cáo quản trị lõi (phân quyền, đồng bộ eOffice, lỗi hệ thống): các báo cáo đó thuộc màn quản trị 6h.
- **Nguồn:** bảng Công việc, Báo cáo tuần, Dự án, Việc chi tiết, Tiến độ dự án theo tuần, Hồ sơ K, Kỳ K, Phân bổ KNL, Kết quả KNL, Tài liệu; các loại hồ sơ của Bộ Giao việc.
- **Tình hình công việc:**
  - đếm theo Trạng thái và theo "Tình trạng thời hạn" (công thức G3, 5b); Năm 2026: 46 / 31 / 11 / 3 / 2;
  - "Hoàn thành muộn" chia cho số việc đã hoàn thành trong kỳ;
  - "Tỷ trọng chủ trì" = số việc chủ trì ÷ tổng việc của phòng.
- **Kết quả công việc** (cần `knl`, §11.4):
  - Khối lượng = tỷ trọng KNL × tỷ lệ tham gia; dự án chưa nghiệm thu tính theo tiến độ việc chi tiết đã duyệt;
  - hệ số hiệu quả Pi và mức KNL theo giai đoạn hiệu lực tại ngày cuối kỳ (G3, giá trị theo ngày hiệu lực). Pi: Phạm Thu Hà 1,12 · Lê Minh Tâm 1,05 · Đỗ Văn Long 0,94 · Nguyễn Văn An 1,00;
  - Điểm hiệu quả = 60% × C + 20% × Q + 20% × T. C = Σ (% khối lượng hoàn thành so với phòng × hệ số mức, P1+ = 0,90 … P3- = 0,50). Q = Sao TB ÷ 5 × 100. T = (1 − Tỷ lệ trễ hạn) × 100.
  - Xếp hạng không gồm Lãnh đạo phòng.
  - Tính bằng dịch vụ "tổng hợp SQL" chỉ đọc (§4.7, §11.2).
- **Tổng hợp đơn vị:** dịch vụ gom theo cây đơn vị của lõi (§11.2, G2 + G7). Cây theo đúng tên và mã eOffice: Công ty Demo (CTD) › Ban Giám đốc (CTD.BGD), Văn phòng Công ty (CTD.VP), Phòng Tổng hợp (CTD.PTH; Tổ Văn thư – Lưu trữ CTD.PTH.VT, Tổ Lễ tân CTD.PTH.LT), Phòng Hành chính (CTD.PHC), Phòng Pháp chế (CTD.PPC), Phòng Kế hoạch (CTD.PKH), Phòng Kế toán (CTD.PKTO), Phòng Kinh doanh (CTD.PKD), Phòng Kỹ thuật (CTD.PKT), Phòng An toàn (CTD.PAT), Phòng CNTT (CTD.CNTT), Phòng PTPM (CTD.PTPM), Phòng Vận hành hệ thống (CTD.PVH), Chi nhánh Miền Trung (CTD.CNMT; Phòng Kỹ thuật Chi nhánh CTD.CNMT.PKT, Phòng Hành chính Chi nhánh CTD.CNMT.PHC). Dòng cha không có số riêng thì cộng dồn các đơn vị bên dưới; số Phòng Tổng hợp (46) đã gồm hai tổ. Số ở dòng đơn vị mở danh sách công việc của đơn vị đó (5b).
- **Tệp xuất:** tên theo báo cáo và kỳ (`tinh_hinh_cong_viec_nam_2026.xlsx`). Xuất trực tiếp tới 5.000 dòng; lớn hơn thì chạy nền, tệp gửi vào Thông báo; tệp giữ 7 ngày ở Lịch sử xuất (G4).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Tìm, chọn "Tìm nhanh", chọn nhóm | Mọi người | Lọc danh mục, đếm theo nhóm |
| Chọn một báo cáo | Mọi người | Thẻ bên hiện mô tả, gói cung cấp dữ liệu và nút mở |
| "Mở báo cáo" / "Mở Hồ sơ chờ duyệt" / "Mở kho tài liệu"… | Người có quyền xem báo cáo | Mở tab hoặc màn tương ứng, lọc sẵn theo phạm vi |
| Đổi Kỳ, "Xuất Excel" | Lãnh đạo, Chuyên viên, Giám đốc | Đổi số liệu; tạo tệp, hiện "Tải về" |
| Đổi chế độ, bấm một người | Mọi người trong phòng | Sang Thống kê cá nhân của người đó |
| Tìm đơn vị, mở hoặc thu nhánh | Giám đốc | Lọc cây, giữ các cấp trên của đơn vị khớp |
| "Xem trước với vai trò" | Người quản lý trang của gói | Đổi menu, khối người dùng, tab theo vai trò |

## Quy tắc và thông báo
- Danh mục rỗng: "Không có báo cáo nào khớp “{từ khóa}”."
- Báo cáo của Giám đốc với vai trò khác: nút "Mở báo cáo" mờ, chữ "Chỉ Giám đốc xem được báo cáo này."; tab Tổng hợp đơn vị không hiện.
- Báo cáo `exp-tasks`, mục Giới hạn xuất: "Xuất trực tiếp tới 5.000 dòng. Nhiều hơn thì hệ thống xuất nền, gửi tệp vào Thông báo; tệp giữ 7 ngày ở Lịch sử xuất."
- Báo cáo "Tài liệu của công việc, dự án" và "Dòng thời gian công việc": bộ lọc Công việc bắt buộc.
- Xuất: "Đã tạo tinh_hinh_cong_viec_nam_2026.xlsx · tệp giữ 7 ngày ở Lịch sử xuất."; dải tệp: "2 trang tính: Trạng thái (6 dòng), Nhân sự (4 dòng) · tệp giữ 7 ngày". Hiệu quả: "Đã xuất hieu_qua_cong_viec_6_thang_cuoi_2026.xlsx (3 người, 13 cột)."
- Chú thích Hiệu quả (ngăn kéo Hướng dẫn): "“Không xếp hạng” khi chưa có việc hoàn thành được chấm sao, không có nghĩa là 0 điểm."; trễ hạn tính theo ngày gửi yêu cầu hoàn thành được duyệt so với hạn đã gồm gia hạn; dự án không tính trễ.
- Tổng hợp đơn vị: "Không có đơn vị nào khớp “{từ khóa}”."; tooltip dòng cha "Cộng các phòng bên dưới, bấm vào từng phòng để xem chi tiết".
- Mọi số liệu đi qua chuỗi kiểm quyền §4.5: Chuyên viên và Lãnh đạo chỉ thấy phòng mình; Giám đốc thấy nhánh của mình. Báo cáo chỉ đọc, không sửa dữ liệu.

## Trạng thái
- **Mặc định:** vai trò Lãnh đạo, tab Danh mục, chọn "Tình hình công việc theo trạng thái".
- **Rỗng:** tìm không khớp (danh mục, đơn vị); người chưa có việc hoàn thành chấm sao: "Không xếp hạng".
- **Đã xuất:** nút thành "Đã xuất · tải lại".
- **Không có quyền:** Chuyên viên, Lãnh đạo không có tab Tổng hợp đơn vị. Đơn vị thiếu gói tùy chọn thì báo cáo của gói đó không có trong danh mục; thiếu `knl` thì không có tab Kết quả công việc.
- **Đang tải, lỗi tải:** mockup không vẽ.

## Liên quan
- 5b bảng Công việc và Tình trạng thời hạn; 5f báo cáo tuần, Điểm K; 6b hồ sơ; 6c dự án và tiến độ theo tuần; 6e lịch sử KNL; 6g tài liệu; 6h quản trị đơn vị và báo cáo quản trị lõi; 4b xuất.
- §4.5, §4.7; §11.1 (khoảng 24 báo cáo), §11.2 (dịch vụ gom theo cây, tổng hợp SQL), §11.3 (số đối soát 46 / 31 / 11 / 3 / 2), §11.4 (`bao_cao_tong_hop`); G4 (xuất 5.000 dòng, Lịch sử xuất 7 ngày).
- Màn GIAOVIEC cũ: `/reports`, `/reports/{mã báo cáo}` (ví dụ `/reports/cv-status-summary`, `/reports/knl-history`), `/reports/ket-qua-cv/phong`, `/reports/ket-qua-cv/ca-nhan`, `/reports/ket-qua-cv/hieu-qua`, `/giam-doc/tong-hop`.
- Cần bổ sung:
  - dịch vụ "tổng hợp SQL" (hệ số bậc, so với cả phòng, xếp hạng): §11.2 ghi "chỉ làm khi có gói thứ hai cần", nhưng tab Kết quả công việc đã cần ngay; cần chốt làm ở giai đoạn nào;
  - hệ số hiệu quả Pi lưu ở bảng nào (KNL cá nhân hay bảng riêng theo ngày hiệu lực): §11.4 chưa ghi.

## Nghiệm thu
- [ ] Danh mục có 22 báo cáo, không có báo cáo phân quyền, đồng bộ eOffice, lỗi hệ thống; gõ "knl" chỉ còn các báo cáo có KNL trong tên, nguồn hoặc cột; gõ chữ không dấu vẫn khớp.
- [ ] Đơn vị không có `du_an`: không thấy nhóm Dự án; không có `bao_cao_tuan`: không thấy nhóm Báo cáo tuần; không có `knl`: không có tab Kết quả công việc và các báo cáo KNL.
- [ ] Thẻ bên của "Kết quả công việc" ghi "Dữ liệu từ gói: Giao việc, Dự án, Khung năng lực và đánh giá KNL".
- [ ] Tình hình công việc Năm 2026 của Phòng Tổng hợp: tổng 46, Hoàn thành 31, Đang thực hiện 11, Sắp hết thời lượng 3, Quá hạn 2; khớp Tổng quan (§11.3).
- [ ] Hoàn thành muộn Năm 2026 = 4 / 31 = 12,9%; bảng nhân sự có tổng Chủ trì 46, Phối hợp 27.
- [ ] Hiệu quả 6 tháng cuối 2026: Phạm Thu Hà 90,55 (C 94,25, Sao TB 4,33, tỷ lệ trễ 16,67%), Lê Minh Tâm 88,74, Đỗ Văn Long 72,48; Nguyễn Văn An không có trong bảng.
- [ ] Thống kê phòng: Tổng khối lượng 1.900, đã hoàn thành 59,5%, Pi bình quân 1,03; Pi từng người 1,12 / 1,05 / 0,94 / 1,00.
- [ ] Chuyên viên Lê Minh Tâm không xem được số liệu phòng khác, kể cả khi sửa tham số đường dẫn (trả 404 theo QD09).
- [ ] Giám đốc Trần Quốc Bảo thấy Công ty Demo cộng dồn 484 công việc (Quá hạn 15) và 26 dự án; tên và mã đơn vị đúng cây đơn vị; Lãnh đạo phòng không mở được Tổng hợp đơn vị.
- [ ] "Xuất Excel" tạo tệp đúng phạm vi người xem; xuất trên 5.000 dòng chạy nền và tệp có ở Lịch sử xuất trong 7 ngày; báo cáo chip "Không xuất" không có nút xuất.
