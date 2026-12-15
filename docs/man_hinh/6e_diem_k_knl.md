# 6e · Điểm K và đánh giá năng lực

- **Mockup:** [docs/mockups/src/screens/GvEvaluation.jsx](../mockups/src/screens/GvEvaluation.jsx)
- **Giai đoạn:** G5 (biểu mẫu, hồ sơ "Duyệt K" và "Xét duyệt phiếu KNL", quy tắc, sửa khi duyệt), G6 (luồng nhắc), G7 (trang); mục 11 của kế hoạch
- **Gói:** `diem_k` (phần Điểm K), `knl` (phần Đánh giá KNL 6 tháng). Hai gói giao riêng; phần nào không có gói thì ẩn nút chọn phân hệ tương ứng
- **Người dùng:**
  - Lãnh đạo phòng (Nguyễn Văn An, hoặc Vũ Thị Lan khi được ủy quyền): mở, đóng, mở lại, chốt lại kỳ K và kỳ KNL; xem K phòng; xét duyệt phiếu KNL; xem lịch sử KNL của cả phòng.
  - Chuyên viên: lập hồ sơ K (cá nhân, K phòng); điền phiếu tự đánh giá KNL; xem lịch sử KNL của mình. Chuyên viên không duyệt hồ sơ.
  - Giám đốc: không thao tác ở màn này (xem tổng hợp ở 6f).
- **Đường vào:** thanh bên Giao việc › Điểm K tháng (phân hệ Điểm K, mục đang chọn là "Điểm K tháng") và Giao việc › Đánh giá KNL (phân hệ KNL, mục đang chọn là "Đánh giá KNL"). Nút "Mở Duyệt K · n hồ sơ chờ" dẫn sang 5f. Thông báo nhắc đề xuất K ngày 5 và thông báo phiếu KNL bị trả lại.

## Mục đích
Quản lý kỳ chấm Điểm K tháng và kỳ đánh giá KNL 6 tháng của phòng: mở và đóng kỳ có lý do, xem hồ sơ K theo tiêu chí và công việc, tự đánh giá KNL rồi Lãnh đạo phòng duyệt, xem lịch sử năng lực.

## Bố cục
- **Thanh bên:** menu của Nguyễn Văn An (Không gian; Giao việc gồm Hồ sơ chờ duyệt có huy hiệu 9; nhóm Phòng Tổng hợp). Riêng tab Phiếu tự đánh giá là phiên của người được đánh giá: khối người dùng là Phạm Thu Hà · Chuyên viên · Phòng Tổng hợp và menu Chuyên viên (không có Hồ sơ chờ duyệt, không có nhóm Phòng Tổng hợp).
- **Đầu trang:** đường dẫn "Giao việc", tiêu đề, dòng dữ kiện (Phòng Tổng hợp, kỳ đang mở); nút "Hướng dẫn" mở ngăn kéo giải thích quy tắc kỳ, trần điểm, cách tự đánh giá và duyệt KNL; bộ chọn phân hệ "Điểm K" / "Đánh giá KNL 6 tháng".
- **Tab con:** Điểm K: Mở kỳ · K phòng · Chi tiết hồ sơ K. KNL: Kỳ đánh giá · Phiếu tự đánh giá · Xét duyệt phiếu · Lịch sử KNL. Tab có số đếm chờ (3 hồ sơ chờ duyệt ở Mở kỳ, số phiếu chờ duyệt ở Xét duyệt phiếu).
- **Thông báo nhanh** sau thao tác, tự ẩn.
- **Mở kỳ (K):**
  - dải 4 số: Tháng đã quản lý, Đang thực hiện, Hồ sơ đang chờ, Điểm ròng Tháng 11/2026 (kèm thưởng, phạt);
  - bảng "Tháng K của Phòng Tổng hợp": nút "Mở tháng K mới" (hàng Năm, Tháng kèm dấu hỏi quy tắc, Tên kỳ, "Hủy", "Tạo kỳ"); cột Tháng K, Kỳ hạn, Hồ sơ / chờ, Trạng thái, Lần đổi gần nhất, nút "Đóng kỳ" / "Mở lại" / "Chốt lại";
  - khung bên: kỳ đang chọn (Kỳ hạn, Hạn đề xuất, Nhắc hạn, Hồ sơ, Thưởng / phạt, Điểm ròng), "Điều kiện để đóng kỳ", "Lịch sử kỳ", nút "Mở Duyệt K · n hồ sơ chờ".
- **K phòng:** đầu bảng "Điểm K phòng · Tháng 11/2026", chip trạng thái kỳ, dòng "4 hồ sơ · 3 người lập · 3 chờ điểm công ty", "Lập hồ sơ K phòng", "Xuất Excel bảng K phòng"; lọc "Người lập"; bảng 9 cột (Hồ sơ, Tiêu chí kèm loại · điểm tối đa · phạm vi, Công việc, Diễn giải, Đề xuất, Điểm HĐ, Công ty duyệt, Người lập, Trạng thái) có dòng tổng; khung "Điểm đã dùng theo tiêu chí và công việc" kèm dấu hỏi cách tính (thanh xếp chồng theo người, số đã dùng / điểm tối đa).
- **Chi tiết hồ sơ K:** trái: danh sách hồ sơ tháng (mã, người lập, loại, số tiêu chí, chip); phải: loại hồ sơ, tiêu đề, "Sửa hồ sơ", "Xuất Excel", chip; bảng thông tin (Tháng K, Người lập, Đối tượng, Người xét duyệt, Ý kiến người duyệt, Loại hồ sơ); bảng dòng (#, Tiêu chí, Tối đa, Công việc, Lý do, Đề xuất, Đã duyệt) với dòng "Tổng (thưởng trừ phạt)"; "Lịch sử hồ sơ"; "Kiểm tra khi gửi".
- **Kỳ đánh giá (KNL):** dải 3 số; bảng kỳ (#, Kỳ đánh giá, Thời hạn, Phiếu / Đã nộp / Hoàn tất, Trạng thái, nút); nút "Mở kỳ đánh giá mới" mờ khi đã có kỳ mở; khung bên: chi tiết kỳ (Phạm vi "Phòng Tổng hợp · danh mục 7 KNL"), "Lịch sử kỳ".
- **Phiếu tự đánh giá:** tiêu đề, chip trạng thái phiếu; Kỳ đánh giá, Người được đánh giá; băng vàng khi bị trả lại hoặc dòng khóa phiếu (biểu tượng khóa); bảng 5 KNL được giao của Phạm Thu Hà (Khung năng lực kèm mã, Mức KNL, Tỷ trọng trong kỳ, Yêu cầu, Tự đánh giá 0–5, Nhận xét kèm "Chèn nhận xét gợi ý"); "Nhận xét chung *" kèm chèn nhanh; lỗi ngay dưới mức chưa chọn và dưới ô Nhận xét chung, tóm tắt lỗi cạnh nút gửi; thanh nút "Lưu nháp", "Gửi phiếu tự đánh giá" / "Gửi lại phiếu".
- **Xét duyệt phiếu:** trái: "Phiếu chờ duyệt", "Đã xử lý"; phải: người gửi, tuyến duyệt (Tự đánh giá → Lãnh đạo phòng duyệt → Ghi vào Lịch sử KNL), "Tự nhận xét", bảng (Khung năng lực, Mức, Yêu cầu, Tự đánh giá, Kỳ trước, Mức duyệt −/+, Nhận xét của lãnh đạo; dòng có mức sửa tô xanh nhạt); nút "Trả lại", "Hoàn tất" mở hộp thoại xác nhận (Trả lại có ô lý do bắt buộc kèm chèn nhanh; Hoàn tất có câu xác nhận); "Hủy", "Xác nhận trả lại" / "Xác nhận hoàn tất". Rỗng có nút "Mở phiếu tự đánh giá".
- **Lịch sử KNL:** lọc "Người", "Xuất Excel"; dải 3 số (Kỳ có kết quả, Mức trung bình gần nhất, So với kỳ trước); bảng "Mức KNL theo kỳ": mỗi dòng một KNL, mỗi cột một kỳ (thanh mức và số), dòng cuối "Kết quả kỳ" (trung bình, kỳ đã đóng hay chưa).
- **Hộp thoại đổi trạng thái kỳ:** tiêu đề ("Đóng Tháng 11/2026"…), mô tả hệ quả, danh sách điều kiện, "Lý do *" kèm chèn nhanh và "Xóa lý do", nút "Hủy" và nút xác nhận.

## Dữ liệu
- **`diem_k` (§11.4):**
  - Bảng Kỳ K: phòng, tháng, tên, trạng thái (Đang thực hiện, Đang điều chỉnh, Đã đóng), hạn đề xuất (ngày 5 tháng sau, trước 17:00), lịch sử đổi trạng thái kèm lý do. Mỗi phòng một kỳ cho mỗi tháng. Kỳ hiện tại: Tháng 11/2026, Đang thực hiện, đóng kỳ 05/12; 14 hồ sơ, 3 chờ duyệt.
  - Bảng Tiêu chí K: 33 tiêu chí mã K01–K33, mỗi tiêu chí là Thưởng hoặc Phạt, điểm tối đa 1–5, phạm vi (cá nhân; cá nhân và phòng; chỉ K phòng). Quản trị ở 6h. Tiêu chí dùng trên màn: K07 "Hoàn thành trước hạn" (Thưởng, tối đa 3,0), K05 "Chất lượng báo cáo tốt" (Thưởng, 2,0), K12 "Sáng kiến được áp dụng" (Thưởng, 5,0), K18 "Hỗ trợ đơn vị khác" (Thưởng, 2,0), K21 "Trễ hạn không báo cáo" (Phạt, 2,0), K10 "Hoàn thành nhiệm vụ cấp trên giao" (Thưởng, 5,0, chỉ K phòng), K25 "Thành tích chung của phòng" (Thưởng, 4,0, chỉ K phòng).
  - Bảng Hồ sơ K: mã K-1101…, kỳ, loại (K cá nhân / K phòng), người lập, đối tượng, trạng thái (Nháp, Chờ duyệt, Đã ghi nhận, Đã trả lại, Đã từ chối), ý kiến người duyệt; dòng: tiêu chí, công việc (liên kết Công việc hoặc Dự án), người, lý do, điểm đề xuất, điểm duyệt (Điểm HĐ), điểm công ty duyệt (Lãnh đạo nhập sau).
  - Hồ sơ mẫu Tháng 11/2026: chờ duyệt K-1107 (Phạm Thu Hà, GV-0127, 4 dòng), K-1109 (Đỗ Văn Long, GV-0125), K-1110 (Lê Minh Tâm, GV-0130), trùng hàng chờ Duyệt K ở 5f; đã ghi nhận K-1101, K-1102, K-1103, K-1104 (có lần trả lại và gửi lại), K-1105, K-1106.
  - Công thức: tổng thưởng, tổng phạt, điểm ròng của kỳ (Tháng 11/2026: +18,5 / −4,0 / +14,5); điểm đã dùng theo Tiêu chí × Công việc, cộng mọi hồ sơ trong kỳ (điểm duyệt với hồ sơ đã duyệt, điểm đề xuất với hồ sơ đang chờ).
  - Hồ sơ "Duyệt K", tuyến 1 cấp Lãnh đạo phòng; duyệt ở 5f.
  - Luồng "Nhắc hạn đề xuất K": 07:00 ngày 5 hằng tháng, nhắc mọi chuyên viên.
- **`knl` (§11.4):**
  - Bảng Danh mục KNL: 7 KNL, KNL01 Tổng hợp – báo cáo · KNL02 Hành chính – văn thư · KNL03 An toàn lao động · KNL04 Nhân sự – đào tạo · KNL05 Pháp chế – quy chế · KNL06 Lưu trữ hồ sơ · KNL07 Tổ chức sự kiện.
  - Bảng KNL cá nhân: người, KNL, mức (P2+, P2…), mức yêu cầu. Phạm Thu Hà có 5 KNL: KNL01, KNL02, KNL03, KNL06, KNL07.
  - Bảng Kỳ KNL: phòng, tên, thời hạn 6 tháng, trạng thái (Đang mở, Đang điều chỉnh, Đã đóng), lịch sử kèm lý do.
  - Bảng Phiếu KNL: kỳ, người, trạng thái (Nháp, Đã gửi · chờ duyệt, Đã trả lại, Hoàn tất), nhận xét chung; dòng: KNL, tỷ trọng trong kỳ, tự đánh giá 0–5, nhận xét, mức duyệt, nhận xét lãnh đạo.
  - Tỷ trọng trong kỳ: tổng hợp từ Phân bổ KNL của các công việc trong kỳ (mẫu: 13 việc) qua liên kết; cộng 100%.
  - Hồ sơ "Xét duyệt phiếu KNL", tuyến 1 cấp Lãnh đạo phòng. Lãnh đạo sửa mức duyệt (trường được sửa khi duyệt, lưu bản trước và sau: G5). Hoàn tất ghi mức duyệt vào kết quả KNL để hiện ở Lịch sử KNL.
- Xuất Excel theo kiểu xem (G4).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| "Mở tháng K mới" → "Tạo kỳ" | Lãnh đạo | Tạo kỳ Đang thực hiện, ghi "Mở kỳ" vào Lịch sử kỳ |
| "Đóng kỳ" / "Mở lại" / "Chốt lại" | Lãnh đạo | Mở hộp thoại; đủ điều kiện và có lý do thì đổi trạng thái, ghi lịch sử |
| Chọn kỳ | Mọi người trong phòng | Khung bên hiện chi tiết kỳ |
| "Lập hồ sơ K phòng" | Chuyên viên | Mở biểu mẫu lập hồ sơ (5f) |
| Lọc người lập, bấm một dòng | Người xem | Lọc bảng; mở Chi tiết hồ sơ K |
| "Sửa hồ sơ" | Người lập | Sửa khi hồ sơ Nháp, Đã trả lại hoặc Chờ duyệt |
| "Xuất Excel", "Xuất Excel bảng K phòng" | Người xem | Tải tệp; nút thành "Đã xuất · tải lại" |
| Chọn mức 0–5, chèn nhận xét, "Gửi phiếu tự đánh giá" | Chuyên viên | Kiểm đủ; gửi thì phiếu khóa, vào hàng chờ Xét duyệt phiếu |
| Mức duyệt −/+ | Lãnh đạo | Đổi mức, hiện chênh so với tự đánh giá |
| "Trả lại" → "Xác nhận trả lại" | Lãnh đạo | Cần lý do; phiếu về Đã trả lại, mở lại để sửa |
| "Hoàn tất" → "Xác nhận hoàn tất" | Lãnh đạo | Phiếu Hoàn tất, mức duyệt vào Lịch sử KNL |
| Lọc người ở Lịch sử KNL | Lãnh đạo; Chuyên viên chỉ xem mình | Đổi bảng mức theo kỳ và dải số |

## Quy tắc và thông báo
- Đổi trạng thái kỳ luôn cần lý do: "Nhập lý do trước khi xác nhận. Lý do được ghi vào Lịch sử kỳ."
- Kỳ K: chỉ đóng khi không còn hồ sơ chờ duyệt. Điều kiện: "Còn 3 hồ sơ chờ duyệt. Duyệt hết hồ sơ trước khi đóng kỳ."; lỗi: "Chưa đóng được: còn 3 hồ sơ chờ duyệt."
- Mô tả hộp thoại K: Đóng: "Đóng kỳ thì không ai lập hay sửa hồ sơ K của tháng này nữa; điểm đã ghi nhận được chốt để tổng hợp toàn Công ty." Mở lại: "Kỳ chuyển sang Đang điều chỉnh: người lập sửa được hồ sơ, lãnh đạo duyệt lại." Chốt lại: "Kết thúc điều chỉnh, kỳ về Đã đóng."
- Mở kỳ (dấu hỏi cạnh ô Tháng): "Mỗi phòng có một kỳ cho mỗi tháng. Kỳ mới mở ở trạng thái Đang thực hiện." Đã có (nút "Tạo kỳ" mờ): "Phòng đã có kỳ Tháng 12/2026."
- Điều kiện ở khung bên: "Kỳ đang điều chỉnh: dùng Chốt lại", "Kỳ đã đóng · Mở lại cần lý do", "Người đóng là Lãnh đạo của phòng".
- Hồ sơ K, "Kiểm tra khi gửi": kỳ đang thực hiện; tiêu chí đúng phạm vi (cá nhân hoặc K phòng); trần điểm: tổng điểm của một tiêu chí trên một công việc trong kỳ, cộng mọi hồ sơ, không vượt điểm tối đa ("Tổng K07 trên GV-0127 cả kỳ = 3,0 ≤ 3,0", "Tổng K10 trên GV-0133 cả kỳ = 4,5 ≤ 5,0"); không trùng Người lập + Công việc + Tiêu chí. Thẻ trần: "K-1105, K-1106 · hồ sơ mới trên tiêu chí này tối đa 0,5 điểm", "K-1103, K-1108 · trần tính trên tổng mọi hồ sơ trong kỳ".
- Tổng hồ sơ = thưởng trừ phạt. Dòng phạt hiện dấu "−".
- Kỳ KNL: mỗi phòng chỉ một kỳ mở. Tooltip nút mờ: "Phòng đang có kỳ đánh giá mở. Đóng kỳ hiện tại trước khi mở kỳ mới." Ngăn kéo Hướng dẫn: "Chỉ Lãnh đạo phòng được mở, đóng và mở lại kỳ."
- Đóng kỳ KNL không bị chặn, chỉ cảnh báo: "Còn n phiếu chưa hoàn tất. Phiếu chưa gửi sẽ bị khóa khi đóng kỳ."
- Phiếu: mỗi KNL phải có mức và phải có Nhận xét chung. Lỗi: "Còn n mục chưa hợp lệ:", "Chưa tự đánh giá “{KNL}”", "Chưa có Nhận xét chung".
- Phiếu khóa: "Kỳ đã đóng: phiếu chỉ xem, không gửi được." / "Đã gửi lúc {giờ}, đang chờ Nguyễn Văn An duyệt. Phiếu khóa cho tới khi được trả lại." / "Phiếu đã hoàn tất. Mức duyệt nằm ở tab Lịch sử KNL." Bị trả lại: "Lãnh đạo đã trả lại phiếu: {lý do}. Sửa rồi gửi lại."
- Xét duyệt: trả lại bắt buộc lý do ("Nhập lý do trả lại trước khi xác nhận."); hoàn tất: "Mức duyệt sẽ được ghi vào Lịch sử KNL. Người gửi thấy các mức đã được sửa so với tự đánh giá."
- Thông báo nhanh, ví dụ: "Đã mở Tháng 12/2026 · trạng thái Đang thực hiện · ghi “Mở kỳ” vào Lịch sử kỳ.", "Đã gửi phiếu tự đánh giá tới Nguyễn Văn An để duyệt.", "Đã trả lại phiếu của Phạm Thu Hà kèm lý do · phiếu mở lại để sửa.", "Đã hoàn tất phiếu của Phạm Thu Hà · mức duyệt ghi vào bảng Kết quả KNL."
- D3: luồng chỉ nhắc; không luồng nào gửi hồ sơ K, gửi phiếu hay duyệt thay người.

## Trạng thái
- **Mặc định:** phân hệ Điểm K, tab Mở kỳ, Tháng 11/2026 Đang thực hiện (14 hồ sơ, 3 chờ); Tháng 10/2026 Đang điều chỉnh; các tháng trước Đã đóng. Chi tiết hồ sơ K mặc định mở K-1107.
- **Hộp thoại:** bình thường; bị chặn (nút xác nhận mờ); thiếu lý do (ô viền đỏ).
- **Phiếu tự đánh giá:** Nháp (mặc định 3/5 KNL, chưa có nhận xét chung), Đã gửi, Đã trả lại, Hoàn tất, kỳ đã đóng.
- **Xét duyệt phiếu:** không có phiếu ("Chưa có phiếu KNL nào chờ duyệt", "Phiếu xuất hiện ở đây khi chuyên viên trong phòng gửi phiếu tự đánh giá."); có phiếu; hộp thoại Trả lại (thiếu lý do: ô viền đỏ) hoặc Hoàn tất đang mở.
- **Lịch sử KNL:** kỳ mới hoàn tất là cột đầu, nền xanh nhạt; dòng "Kết quả kỳ" ghi "Mới hoàn tất hôm nay · kỳ chưa đóng".
- **Không có quyền:** Chuyên viên không thấy nút đổi trạng thái kỳ và tab Xét duyệt phiếu; chỉ thấy phiếu và lịch sử của mình (phạm vi dòng). Đơn vị thiếu `diem_k` hoặc `knl` thì không có phân hệ tương ứng.
- **Đang tải, lỗi tải:** mockup không vẽ.

## Liên quan
- 5f Báo cáo tuần và Điểm K (dashboard, lập hồ sơ K, Duyệt K); 6b hộp thư hồ sơ; 6h Tiêu chí Điểm K, Danh mục KNL, KNL cá nhân; 6a ma trận KNL (nguồn tỷ trọng); 6f báo cáo K tháng, phân bổ KNL, lịch sử KNL; 5d luồng nhắc.
- D3, §11.1, §11.2 (sửa khi duyệt), §11.4, §11.5 (lập hồ sơ K vượt trần bị chặn).
- Màn GIAOVIEC cũ: `/k/months`, `/k/department-proposals`, `/k/proposals/:id`, `/knl/periods`, `/knl/self-review`, `/knl/approvals`, `/knl/history`.
- Cần bổ sung:
  - bảng kết quả KNL đã duyệt (nguồn của Lịch sử KNL và báo cáo Lịch sử KNL cá nhân ở 6f): §11.4 chưa liệt kê riêng trong `knl`;
  - điểm "Công ty duyệt" của K phòng do ai nhập và nhập ở đâu (hồ sơ K hay bảng riêng): kế hoạch chưa nói.

## Nghiệm thu
- [ ] "Đóng kỳ" Tháng 11/2026 khi còn 3 hồ sơ chờ: hộp thoại báo điều kiện không đạt (dấu x đỏ), xác nhận báo "Chưa đóng được: còn 3 hồ sơ chờ duyệt.", kỳ không đổi.
- [ ] "Mở lại" Tháng 09/2026 không lý do bị chặn; có lý do thì kỳ thành Đang điều chỉnh và Lịch sử kỳ ghi người, giờ, lý do.
- [ ] "Tạo kỳ" Tháng 12/2026 lần hai bị chặn (mỗi phòng một kỳ mỗi tháng).
- [ ] Lập hồ sơ K phòng mới với K10 trên GV-0133 quá 0,5 điểm bị chặn khi gửi (trần 5,0, đã dùng 4,5 qua K-1105 và K-1106).
- [ ] Lập hồ sơ mới với K07 trên GV-0127 bị chặn (K-1107 đang chờ đã dùng đủ 3,0).
- [ ] Lập hồ sơ trùng Người lập + Công việc + Tiêu chí bị chặn.
- [ ] Bảng K phòng (Tất cả): 4 hồ sơ, tổng Đề xuất 10,5, Điểm HĐ 10,5, Công ty duyệt 3,5; lọc Phạm Thu Hà còn 2 hồ sơ.
- [ ] Ba hồ sơ chờ duyệt (K-1107, K-1109, K-1110) trùng hàng chờ Duyệt K của Nguyễn Văn An ở 5f và 6b.
- [ ] Luồng "Nhắc hạn đề xuất K" chạy 07:00 ngày 5, gửi mọi chuyên viên của phòng; không tạo hay gửi hồ sơ nào.
- [ ] "Mở kỳ đánh giá mới" không dùng được khi phòng còn kỳ KNL mở.
- [ ] Gửi phiếu khi mới chấm 3/5 KNL: báo "Còn 3 mục chưa hợp lệ"; chấm đủ và có nhận xét chung thì gửi được, phiếu khóa, hàng chờ Xét duyệt phiếu thành 1.
- [ ] Lãnh đạo hạ mức An toàn lao động 1 bậc rồi Hoàn tất: Lịch sử KNL của Phạm Thu Hà có kỳ 6 tháng cuối năm 2026 với mức đã duyệt; người gửi thấy mức bị sửa (bản trước và sau được lưu).
- [ ] Trả lại phiếu không có lý do bị chặn; có lý do thì phiếu Đã trả lại, Phạm Thu Hà thấy lý do và sửa được.
- [ ] Chuyên viên gọi API đóng kỳ hoặc xét duyệt phiếu bị từ chối; chỉ xem được lịch sử KNL của chính mình.
