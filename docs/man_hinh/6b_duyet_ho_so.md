# 6b · Duyệt hồ sơ

- **Mockup:** [docs/mockups/src/screens/GvApprovals.jsx](../mockups/src/screens/GvApprovals.jsx)
- **Giai đoạn:** G5 (hồ sơ, tuyến duyệt, quy tắc kiểm tra), G6 (luồng áp kết quả); mục 11.1, 11.2 của kế hoạch
- **Gói:** `giao_viec` (4 loại hồ sơ: Đề xuất công việc, Điều chỉnh công việc, Hoàn thành công việc, Gia hạn công việc)
- **Người dùng:**
  - Lãnh đạo phòng (cấp duyệt của tuyến; Phòng Tổng hợp: Nguyễn Văn An, hoặc Vũ Thị Lan khi được ủy quyền): Duyệt hoặc Trả lại kèm lý do, sửa phần được phép trước khi duyệt.
  - Người gửi (Chủ trì, Chuyên viên): xem hồ sơ của mình, chỉ đọc.
  - Người không nằm trên tuyến: không thấy hồ sơ, không có nút.
- **Đường vào:** thanh bên Giao việc › Hồ sơ chờ duyệt (huy hiệu 9, mục đang chọn), rồi bấm một trong 4 thẻ hàng chờ công việc (trang 8 hàng ở 5c). Thông báo "có hồ sơ chờ duyệt".
- **Người đăng nhập trên mockup:** Nguyễn Văn An · Trưởng phòng · Phòng Tổng hợp; thanh bên đủ nhóm Không gian, Giao việc, Phòng Tổng hợp (không có nhóm Quản trị).

## Mục đích
Lãnh đạo phòng xử lý bốn loại hồ sơ công việc: xem nội dung, sửa phần được phép, rồi Duyệt hoặc Trả lại kèm lý do. Kết quả được luồng tự động áp vào công việc sau khi người duyệt bấm.

## Bố cục
- **Đầu trang:** đường dẫn `Giao việc`, tiêu đề "Hồ sơ chờ duyệt", dữ kiện "Người duyệt Nguyễn Văn An · Trưởng phòng", nút Hướng dẫn (loại hồ sơ của từng thẻ, quy tắc quyết định, sửa trước khi duyệt, gia hạn).
- **4 thẻ hàng chờ (tab trong đầu trang):** Duyệt công việc (1) · Điều chỉnh (0) · Hoàn thành (1) · Gia hạn (1); số là hồ sơ chờ tôi duyệt. Loại hồ sơ của từng thẻ (Đề xuất công việc, Điều chỉnh công việc, Hoàn thành công việc, Gia hạn công việc) nằm trong ngăn kéo Hướng dẫn.
- **Ba cột:**
  - trái: danh sách hồ sơ của loại đang chọn, chia nhóm (Chờ tôi duyệt, Chờ Chủ trì gửi lại, Đã xử lý). Mỗi mục: mã, chip trạng thái, tên, người, thời điểm. Dưới danh sách là khung "Hàng chờ khác" (mỗi dòng là liên kết kèm số): Phê duyệt dự án 1, Hoàn thành việc chi tiết 2 (6d), Xét duyệt phiếu KNL 0 (6e), Duyệt K 3 (5f), Hồi tố 0 (6a). Cộng 4 thẻ là 9, đúng huy hiệu.
  - giữa: chi tiết hồ sơ: mã, tên, chip; dòng thông tin (người gửi, lúc gửi, loại hoặc hạn); các bước của hồ sơ (Gửi hồ sơ → Lãnh đạo phòng duyệt → Áp kết quả; hồ sơ trả lại: → Sửa và gửi lại; GV-0138: Mở lại công việc → Chủ trì gửi hồ sơ → Lãnh đạo phòng duyệt); phần riêng theo loại (bên dưới).
  - phải: khung "Quyết định" (ô ghi chú / lý do, "Lý do thường dùng", nút "Duyệt" và "Trả lại"; "Sau khi duyệt: …" ở biểu tượng (?) cạnh tiêu đề); khung "Lịch sử hồ sơ" (dòng thời gian).
- **Phần riêng theo loại:**
  - Duyệt công việc (đề xuất): Nội dung thực hiện; Ưu tiên (Thấp, Trung bình, Cao, Khẩn); Hạn (`31/12/2026 · đề xuất`, `26/12/2026`); Thành viên kèm "Thêm Phối hợp"; nhãn "Đã sửa" bên cạnh ô đã đổi; ma trận KNL (KNL01 Tổng hợp – báo cáo 60%, KNL04 Nhân sự – đào tạo 40%); tài liệu; khi đã sửa, ô tóm tắt chỗ sửa (bản trước → bản sau).
  - Điều chỉnh: lý do điều chỉnh; bộ chọn "Hiện tại ↔ Đề xuất điều chỉnh" / "Chủ trì đề xuất ↔ Lãnh đạo hiệu chỉnh"; bảng chỉ các trường khác nhau; dòng đếm ("4 trên 11 trường thay đổi.").
  - Công việc đã mở lại nhưng chưa có hồ sơ (GV-0138): Đang chờ (Đỗ Văn Long gửi hồ sơ Điều chỉnh), Lý do mở lại, Đã báo Chủ trì, Tình trạng thời hạn, nút "Nhắc lại Đỗ Văn Long".
  - Hoàn thành: nội dung, kết quả, Tự đánh giá (sao chỉ đọc), "Đánh giá mức độ hoàn thành *" (1–5 sao), tệp minh chứng, dòng "Nếu duyệt: …".
  - Gia hạn: GH-0034 của GV-0136 (gửi 02/12 16:45). "Ngày kết thúc hiện tại" 03/12/2026 → "Ngày kết thúc đề xuất" 10/12/2026, Số lần gia hạn, Lý do; "Ngày kết thúc được duyệt *" (08/12, 10/12 · đề xuất, 12/12); 2 mục kiểm tra; dòng "Nếu duyệt: …".
  - Hồ sơ đã xử lý (GV-0146, GV-0129, GH-0029): bảng thông tin chỉ đọc.

## Dữ liệu
- **Lõi hồ sơ** (`services/requests.py`, G5): hồ sơ, tuyến duyệt, kết quả kiểm tra quy tắc, lịch sử hồ sơ. Màn này là hộp thư hồ sơ lọc theo loại.
- **4 loại hồ sơ** của `giao_viec` (§11.4):
  - Đề xuất công việc: các trường của biểu mẫu 6a. Tuyến cho người duyệt sửa Ưu tiên, Hạn, Thành viên, tỷ lệ KNL. Mỗi chỗ sửa ghi vào lịch sử hồ sơ.
  - Điều chỉnh công việc: hồ sơ giữ bản "Hiện tại" lúc gửi và bản đề xuất; cột "Lãnh đạo hiệu chỉnh" khi người duyệt sửa. Bản cũ lưu vào bảng Phiên bản công việc.
  - Hoàn thành công việc: nội dung, kết quả, tự đánh giá (sao), tệp minh chứng; trường Sao duyệt 1–5 của người duyệt.
  - Gia hạn công việc: hạn cũ, ngày đề xuất, lý do, ngày kết thúc được duyệt (người duyệt chọn).
- **Sửa khi duyệt (G5):** người duyệt sửa trường được phép (Ưu tiên, Hạn, Thành viên, tỷ lệ KNL của đề xuất; ngày được duyệt của gia hạn; hiệu chỉnh của điều chỉnh). Hồ sơ lưu bản trước và bản sau; lịch sử ghi "Nguyễn Văn An sửa trước khi duyệt" kèm từng chỗ sửa.
- **So sánh bản (G5):** hồ sơ gửi lại sau khi bị trả lại, và hồ sơ Điều chỉnh, hiện bảng so sánh theo từng trường, chỉ các trường khác nhau.
- **Bảng Công việc:** Trạng thái, Hạn, Số lần gia hạn, Hoàn thành lúc, Phiên bản, cờ Yêu cầu điều chỉnh (đặt khi Lãnh đạo mở lại). Công thức Tình trạng thời hạn, % thời gian còn lại, Ngưỡng cảnh báo (Phòng Tổng hợp 25%).
- **Luồng áp kết quả (G6), chỉ chạy sau quyết định của người:**
  - "Áp kết quả đề xuất": dòng GV-0147 (tạo ở Chờ duyệt lúc gửi) chuyển sang Đang thực hiện theo bản đã duyệt, rồi "Báo người được giao";
  - "Áp kết quả điều chỉnh": sửa dòng theo bản duyệt, Phiên bản + 1;
  - "Áp kết quả hoàn thành": Trạng thái Hoàn thành, Hoàn thành lúc, Sao. Trả lại thì Trạng thái về Đang thực hiện và báo Chủ trì;
  - "Áp kết quả gia hạn": Hạn = ngày được duyệt, Số lần gia hạn + 1, báo người đề xuất;
  - "Báo mở lại hồ sơ": thông báo kèm đường dẫn biểu mẫu điền sẵn.
- **Số đếm:** hồ sơ đang chờ người xem duyệt. Tổng mọi hàng (8 hàng của 5c, cộng Hồi tố vì Phòng Tổng hợp có `hoi_to`) là huy hiệu trên menu: 1 + 0 + 1 + 1 + 1 + 2 + 0 + 3 + 0 = 9.
- **Lý do thường dùng:** danh sách gợi ý theo loại hồ sơ.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn thẻ hàng chờ, chọn hồ sơ | Người duyệt | Đổi danh sách, chi tiết và bố cục theo loại |
| Đổi Ưu tiên, Hạn, "+ Thêm Phối hợp" | Người duyệt (đề xuất đang chờ) | Nhãn "đã sửa", tóm tắt "Bạn đã sửa n chỗ so với bản đề xuất", ghi lịch sử khi duyệt |
| Chọn "Ngày kết thúc được duyệt" | Người duyệt (gia hạn) | Dòng "Nếu duyệt" tính lại Tình trạng thời hạn |
| Chấm sao | Người duyệt (hoàn thành) | Bắt buộc trước khi Duyệt |
| Bấm một lý do thường dùng | Người duyệt | Điền vào ô lý do |
| Duyệt | Người duyệt | Hộp xác nhận (nêu việc xảy ra sau khi duyệt). Xác nhận: hồ sơ Đã duyệt và khóa; thông báo nhanh kết quả; lịch sử thêm lượt duyệt và luồng áp kết quả |
| Trả lại | Người duyệt | Cần lý do; hộp xác nhận. Xác nhận: hồ sơ về người gửi sửa và gửi lại, công việc theo quy tắc của loại |
| Đổi chế độ so sánh | Người duyệt | Đổi cặp cột của bảng so sánh |
| Nhắc lại Đỗ Văn Long | Người duyệt | Gửi lại thông báo; nút thành "Đã nhắc lại Đỗ Văn Long lúc 10:30" |

## Quy tắc và thông báo
- Quyết định chỉ có Duyệt hoặc Trả lại. Trả lại bắt buộc lý do. Lỗi: "Vui lòng nhập lý do trả lại."
- Nhãn ô: "Nội dung chỉ đạo / lý do trả lại" (đề xuất), "Nhận xét / lý do trả lại" (hoàn thành, điều chỉnh), "Chỉ đạo / lý do trả lại" (gia hạn). Gợi ý: "Tùy chọn khi Duyệt · bắt buộc khi Trả lại".
- Duyệt hoàn thành cần sao: "Vui lòng chấm sao đánh giá trước khi duyệt."
- Gia hạn: mỗi việc chỉ 1 hồ sơ gia hạn đang chờ ("Không có yêu cầu gia hạn khác đang chờ"); ngày đề xuất phải sau hạn cũ ("Ngày đề xuất sau hạn cũ"); người gửi là Chủ trì. Quy tắc kiểm lúc gửi và chạy lại lúc duyệt.
- Quyết định không hoàn tác nên luôn hỏi xác nhận: "Duyệt {mã}?" / "Trả lại {mã}?", kèm "Quyết định không hoàn tác. Hồ sơ khóa; mọi thay đổi tiếp theo phải là hồ sơ mới."
- Thông báo nhanh sau khi quyết định:
  - đề xuất, duyệt: "Đã duyệt GV-0147. Công việc chuyển sang Đang thực hiện theo bản đã sửa (n chỗ sửa); đã thông báo Lê Minh Tâm, Phạm Thu Hà." (phần "theo bản đã sửa" và tên người thêm chỉ hiện khi có sửa);
  - đề xuất, trả lại: "Đã trả lại GV-0147 cho Lê Minh Tâm. Lý do: "…". Công việc giữ trạng thái Chờ duyệt; người gửi sửa và gửi lại.";
  - hoàn thành: "Đã duyệt hoàn thành GV-0133 với n sao. Công việc Hoàn thành ngày 04/12, đúng hạn." / "Đã trả lại GV-0133. Công việc về Đang thực hiện; đã thông báo Đỗ Văn Long. Lý do: "…".";
  - gia hạn: "Đã duyệt GH-0034. GV-0136 có hạn mới 10/12/2026 · Tình trạng thời hạn: Sắp hết thời lượng; đã thông báo Phạm Thu Hà." / "Đã trả lại GH-0034 cho Phạm Thu Hà. Hạn giữ 03/12 (Quá hạn 1 ngày); người gửi sửa và gửi lại. Lý do: "…".".
- GH-0029 (gia hạn GV-0138) đã trả lại 25/11: "Đã trả lại ngày 25/11. Hạn giữ nguyên; thay đổi hạn và người phối hợp đi qua hồ sơ Điều chỉnh."
- Sau quyết định: "Đã quyết định lúc 04/12 10:30. Hồ sơ đã khóa; mọi thay đổi tiếp theo phải là hồ sơ mới."
- Mở lại công việc không tạo hồ sơ thay người (D3). Lãnh đạo đặt cờ trên dòng và gửi thông báo kèm biểu mẫu điền sẵn. Khi chưa có hồ sơ: "Chưa có hồ sơ để duyệt. Có thể duyệt khi Chủ trì gửi hồ sơ Điều chỉnh."
- Không luồng hay trợ lý nào duyệt, trả lại thay người (D3). Bước duyệt rơi vào chính người gửi thì chuyển cấp trên (QD10).
- Hồ sơ bị trả lại được sửa và gửi lại trên chính hồ sơ đó; lịch sử giữ lý do; người duyệt thấy so sánh bản trước và bản gửi lại.
- Công việc bị hủy khi còn hồ sơ chờ: lõi tự đóng hồ sơ (trạng thái "Đã đóng vì việc bị hủy") và báo người gửi. Đây là quy tắc lõi, không phải luồng, không cấm hủy. Mockup không vẽ trạng thái này.

## Trạng thái
- **Có hồ sơ chờ (mặc định):** tab Duyệt công việc, GV-0147 Chờ duyệt.
- **Hàng chờ 0:** thẻ Điều chỉnh có số 0; tab mở ĐC-0031 đã duyệt để xem so sánh phiên bản. Danh sách báo "Không có hồ sơ chờ duyệt · Không có yêu cầu điều chỉnh nào chờ duyệt."
- **Chờ nhập lại (GV-0138):** nút Duyệt / Trả lại bị khóa.
- **Đã quyết định:** thông báo nhanh kết quả, nút khóa kèm dòng khóa, chip đổi sang Đã duyệt hoặc Đã trả lại.
- **Lỗi nhập:** ô lý do hoặc vùng sao viền đỏ, kèm chữ lỗi.
- **Không có quyền:** hồ sơ ngoài tuyến không có trong danh sách; mở đường dẫn trực tiếp trả 404 và ghi `ACCESS_DENIED` (QD09).
- **Đang tải, lỗi tải:** mockup không vẽ. Không đọc được dữ liệu để kiểm quy tắc thì mục đó coi là chưa đạt (§2, nguyên tắc 4).

## Liên quan
- 5c trang Hồ sơ chờ duyệt 8 hàng và trình sửa tuyến duyệt; 6a biểu mẫu gửi; 6d Phê duyệt dự án, Hoàn thành việc chi tiết; 6e Xét duyệt phiếu KNL, Duyệt K; 5d luồng áp kết quả và nhắc hạn; 5g kịch bản đề xuất rồi duyệt có sửa, gia hạn bị chặn, báo hoàn thành chấm sao.
- D3, QD09, QD10, §11.1, §11.5.
- Màn GIAOVIEC cũ: `/tasks/proposals`, `/tasks/adjustments`, `/adjustments/:id/edit`, `/tasks/completions`, `/tasks/extensions`; gửi gia hạn từ `/tasks/:id`.
- G5: sửa khi duyệt (lưu bản trước và sau), so sánh bản gửi lại sau khi bị trả lại, hồ sơ tự đóng khi dòng gốc bị hủy.
- Cần bổ sung:
  - mở lại để nhập lại hồ sơ (cờ trên dòng, thông báo kèm biểu mẫu điền sẵn): mới có ở §11.2, chưa gắn vào giai đoạn nào.

## Nghiệm thu
- [ ] Huy hiệu menu của Nguyễn Văn An bằng tổng các hàng chờ (8 hàng và Hồi tố) là 9; thẻ Điều chỉnh hiện 0.
- [ ] Trả lại GV-0147 khi ô lý do trống: báo "Vui lòng nhập lý do trả lại.", hồ sơ không đổi trạng thái.
- [ ] Đổi Ưu tiên thành Cao, thêm Phạm Thu Hà rồi Duyệt: GV-0147 chuyển từ Chờ duyệt sang Đang thực hiện theo bản đã sửa (KNL04: Tâm 60%, Hà 40%); hồ sơ lưu bản trước và sau; lịch sử hồ sơ ghi từng chỗ sửa; Tâm và Hà nhận thông báo.
- [ ] Duyệt GV-0133 khi chưa chấm sao bị chặn; chấm 4 sao rồi duyệt: Hoàn thành, Hoàn thành lúc 04/12, Tình trạng thời hạn Đã kết thúc.
- [ ] Trả lại GV-0133: công việc về Đang thực hiện, Đỗ Văn Long được báo.
- [ ] Duyệt GH-0034 với 10/12: Hạn 10/12/2026, Số lần gia hạn 1, Tình trạng thời hạn Sắp hết thời lượng (còn 24%, ngưỡng 25%). Chọn 12/12 thì thành Bình thường.
- [ ] Khi GH-0034 đang chờ, Phạm Thu Hà gửi thêm hồ sơ gia hạn cho GV-0136 bị chặn ở bước kiểm tra.
- [ ] Trả lại GH-0034: hạn giữ 03/12, Phạm Thu Hà sửa và gửi lại được trên chính hồ sơ; người duyệt thấy so sánh bản trước và bản gửi lại.
- [ ] Không lưu được luồng có bước duyệt hồ sơ (D3); lịch sử mọi hồ sơ đã duyệt luôn ghi tên người bấm.
- [ ] GV-0138 đã mở lại: không có hồ sơ nào được tạo tự động; nút Duyệt / Trả lại không bấm được.
- [ ] Gọi API duyệt lần hai trên hồ sơ đã quyết định bị chặn.
- [ ] Người ngoài tuyến mở đường dẫn hồ sơ nhận 404, nhật ký có `ACCESS_DENIED`.
