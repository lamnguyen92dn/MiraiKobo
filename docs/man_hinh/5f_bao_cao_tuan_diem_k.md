# 5f · Báo cáo tuần và Điểm K

- **Mockup:** [docs/mockups/src/screens/GvReportK.jsx](../mockups/src/screens/GvReportK.jsx)
- **Giai đoạn:** G5 (biểu mẫu đích dòng và đích hồ sơ), G7 (trang, phần mở rộng); §11.1, §11.4 của kế hoạch
- **Gói:** hai trang của hai gói.
  - `bao_cao_tuan`: bảng Báo cáo tuần, trang "Báo cáo tuần" và "Chưa báo cáo", luồng Nhắc báo cáo tuần. Dòng của dự án (DA-07, DA-09) chỉ có khi đơn vị cũng dùng `du_an` (enhances).
  - `diem_k`: bảng Kỳ K, Tiêu chí K, Hồ sơ K; loại hồ sơ "Duyệt K"; luồng Nhắc hạn đề xuất K; trang "Điểm K tháng".
- **Người dùng:**
  - Lãnh đạo phòng: rà soát báo cáo tuần, "Nhắc ngay", duyệt hoặc trả lại hồ sơ K, "Đóng kỳ".
  - Chuyên viên: lập hồ sơ K cho việc mình là thành viên; xem tổng quan kỳ của phòng.
  - Giám đốc: xem số liệu, không rà soát, không duyệt.
- **Đường vào:** thanh bên "Giao việc › Báo cáo tuần" và "Giao việc › Điểm K tháng" (cùng một màn, đổi bằng nhóm nút ở đầu trang; mục đang chọn trên thanh bên đổi theo). Thẻ "Gửi báo cáo tuần" ở Chi tiết công việc (5e) ghi vào cùng bảng. Thông báo nhắc mở thẳng trang.
- **Người đăng nhập trong mockup:** Nguyễn Văn An · Trưởng phòng · Phòng Tổng hợp (Báo cáo tuần, Tổng quan kỳ, Duyệt K). Thẻ "Lập hồ sơ K" vẽ theo Phạm Thu Hà · Chuyên viên (người lập, Chủ trì GV-0134): thanh bên bản Chuyên viên, không có thẻ "Duyệt K" và nút "Đóng kỳ"; Lãnh đạo không tự lập rồi tự duyệt.

## Mục đích
- Lãnh đạo xem ai đã nộp báo cáo tuần, rà soát từng báo cáo hoặc cả loạt, nhắc người chưa nộp.
- Chuyên viên lập hồ sơ K: chia điểm thưởng, phạt theo tiêu chí cho từng người trên một công việc.
- Lãnh đạo duyệt hồ sơ K, có thể giảm điểm từng người, và theo dõi điểm ròng của phòng theo kỳ.

## Bố cục
- **Đầu trang:** đường dẫn "Giao việc", tiêu đề kèm dòng thông tin "Phòng Tổng hợp"; nút "Hướng dẫn" (mô tả và quy tắc của phân hệ đang mở); nhóm nút "Báo cáo tuần" / "Điểm K tháng"; ở Điểm K tháng thêm nút "Đóng kỳ" (chỉ Lãnh đạo).
- **Báo cáo tuần:**
  - dải tuần "Tuần 30/11 – 06/12/2026" có nút lùi, tới; ghi chú "Hạn nộp 17:00 thứ Sáu · tự động nhắc lúc 15:00 hôm nay";
  - dải 4 số trong một khung: Phải nộp 9, Đã nộp 6 (67%), Chờ rà soát 4, Chưa báo cáo 3;
  - thẻ "Đã nộp" (số 6), "Chưa báo cáo" (số 3).
  - **Thẻ Đã nộp:** ô "Chọn tất cả chờ rà soát", nút "Đánh dấu đã rà soát (n)"; hai nhóm "Chờ rà soát · n" và "Đã rà soát · n"; cột: ô chọn, Mã, Công việc (kèm chip tình trạng), Người báo cáo, Tiến độ, Gửi lúc. Bảng bên: mã · tuần, chip trạng thái, tên, người · giờ gửi, 6 trường ("Nội dung báo cáo", "Kết quả đạt được", "Tiến độ cá nhân", "Khó khăn / vướng mắc", "Đề xuất / kiến nghị", "Tệp đính kèm"; cùng nhãn với biểu mẫu ở 5e), ô "Ghi chú rà soát (tùy chọn)", nút "Đánh dấu đã rà soát".
  - **Thẻ Chưa báo cáo:** tiêu đề "Chưa báo cáo tuần 30/11 – 06/12", dòng phụ "3 việc đang thực hiện chưa có báo cáo tuần này"; cột Người, Mã, Công việc / dự án, Báo cáo gần nhất, nút "Nhắc ngay"; chú thích "Người chưa gửi sẽ được nhắc tự động lúc 15:00 hôm nay."
- **Điểm K tháng:**
  - dải kỳ "Tháng 11/2026" có nút lùi, tới; chip "Đang thực hiện" (sau khi đóng: "Đã đóng"), "Đóng kỳ 05/12 17:00", ghi chú "Nhắc hạn đề xuất K: 07:00 ngày 05/12, nhắc mọi chuyên viên";
  - thẻ "Tổng quan kỳ", "Lập hồ sơ K", "Duyệt K (n)".
  - **Tổng quan kỳ:** dải 4 số (Tổng thưởng +18,5; Tổng phạt −4,0; Điểm ròng của phòng +14,5, "tháng 10: +13,0"; Hồ sơ chờ duyệt 3); "Thưởng và phạt theo cá nhân · Tháng 11/2026" (thanh hai chiều phạt, thưởng, ròng); "Điểm theo tiêu chí tháng này" (mã và tên tiêu chí: K07, K05, K12, K18 thưởng; K21, K24 phạt); "Xu hướng Điểm K ròng của phòng · 6 tháng" (T6–T11), chú thích "Tháng 11 tạm tính, gồm 3 hồ sơ chờ duyệt theo điểm đề xuất."
  - **Lập hồ sơ K:** chip "Người lập: Phạm Thu Hà"; Công việc, Thành viên của việc; mỗi tiêu chí một khối: chip Thưởng hoặc Phạt, tên, "tối đa n điểm trên một công việc", mỗi người một nút tăng giảm 0,5, dòng hạn mức; nút "+ Thêm tiêu chí (33 tiêu chí K01–K33)"; "Ghi chú chung của hồ sơ"; nút "Lưu nháp", "Gửi hồ sơ". Bảng bên: "Người duyệt" và "Quy định" (4 điều).
  - **Lập hồ sơ K, trạng thái mặc định:** GV-0134, "K07 Hoàn thành trước hạn" tối đa 3: Phạm Thu Hà 1,5, Đỗ Văn Long 0,5, Lê Minh Tâm 0,5 ("Đã phân bổ 2,5/3 điểm · chia thiếu vẫn hợp lệ"); "K05 Chất lượng báo cáo tốt" tối đa 2: Phạm Thu Hà 1,5. Trạng thái vượt trần vẽ riêng (Lê Minh Tâm 1,5 → 3,5/3, không gửi được).
  - **Duyệt K:** mỗi hồ sơ một khối: mã, công việc, người lập, chip trạng thái; cột Tiêu chí (mã + tên, kèm "· tối đa n"), Người, Đề xuất, Điểm duyệt (nút tăng giảm), "Ghi chú của lãnh đạo"; chân khối: dòng kiểm trần, "Tổng điểm duyệt", nút "Trả lại", "Duyệt hồ sơ". Bấm "Trả lại" mở ô "Lý do trả lại (bắt buộc)", chân khối đổi thành "Thôi", "Gửi trả lại".
  - **Mẫu Duyệt K:** K-1107 (GV-0127, Phạm Thu Hà lập 03/12): K07 tối đa 3,0 · Phạm Thu Hà 1,5 · Đỗ Văn Long 0,5 · Lê Minh Tâm 1,0 (3,0 / 3,0); K05 Chất lượng báo cáo tốt tối đa 2,0 · Phạm Thu Hà 2,0; Điểm duyệt mặc định bằng đề xuất, tổng +5,0. K-1109 (GV-0125, Đỗ Văn Long lập 02/12): K12 Sáng kiến được áp dụng tối đa 5,0 · Đỗ Văn Long 2,0. K-1110 (GV-0130, Lê Minh Tâm lập 04/12): K18 Hỗ trợ đơn vị khác tối đa 2,0 · Lê Minh Tâm 1,5. Cùng số liệu với 6e.

## Dữ liệu
- **Bảng Báo cáo tuần** (`bao_cao_tuan`): Công việc (liên kết; có cả Dự án khi dùng `du_an`), Người báo cáo, Tuần (từ–đến), Nội dung báo cáo, Kết quả đạt được, Tiến độ cá nhân, Khó khăn / vướng mắc, Đề xuất / kiến nghị, Tệp đính kèm, Rà soát (Chưa / Đã rà soát), Ghi chú rà soát, Người rà soát, Rà soát lúc. Rà soát là sửa trường của dòng, không phải hồ sơ.
- **Phần mở rộng vào `giao_viec`:** trường đếm "∑ Báo cáo tuần này" trên bảng Công việc (5b).
- **Dịch vụ "Việc chưa báo cáo tuần":** Đang thực hiện và ∑ Báo cáo tuần này = 0 (dùng chung với luồng Nhắc báo cáo tuần, 5d).
- **Bảng Kỳ K** (`diem_k`): Tháng, Trạng thái (Đang thực hiện / Đã đóng / Đang điều chỉnh), Hạn đóng. Mẫu: "Tháng 11/2026", Đang thực hiện, đóng 05/12.
- **Bảng Tiêu chí K:** 33 tiêu chí K01–K33, Loại (Thưởng / Phạt), Điểm tối đa trên một công việc (1–5). Mẫu: K07 Hoàn thành trước hạn (Thưởng, 3,0); K12 Sáng kiến được áp dụng (Thưởng, 5,0); K21 Trễ hạn không báo cáo (Phạt, 2,0). Trần tính theo tiêu chí trên một công việc, cộng mọi hồ sơ của việc đó.
- **Hồ sơ "Duyệt K":** Kỳ, Công việc, Người lập, các dòng (Tiêu chí × Người × Điểm đề xuất), ghi chú. Mã hồ sơ K-1101, K-1102…. Sau khi duyệt, luồng "Áp kết quả Duyệt K" ghi các dòng vào bảng Hồ sơ K với Điểm duyệt (ADR 0004, §11.1).
- **Số liệu tổng quan:** tổng hợp dòng Hồ sơ K của kỳ theo người và tiêu chí; tháng chưa đóng cộng thêm hồ sơ đang chờ theo điểm đề xuất.
- **Dữ liệu mẫu:** 6 báo cáo đã nộp (GV-0136, GV-0141, GV-0139, DA-07 chờ rà soát; GV-0142, GV-0135 đã rà soát); 3 chưa báo cáo (Đỗ Văn Long GV-0138; Lê Minh Tâm GV-0144, DA-09); hồ sơ K-1107 (GV-0127), K-1109 (GV-0125), K-1110 (GV-0130); hồ sơ đang lập cho GV-0134.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Đổi tuần, đổi kỳ | Mọi người mở được màn | Nạp lại số liệu của tuần hoặc kỳ |
| Bấm dòng báo cáo | Lãnh đạo | Mở báo cáo ở bảng bên |
| "Đánh dấu đã rà soát" | Lãnh đạo phòng | Rà soát = Đã rà soát, ghi người và giờ; báo cáo thành chỉ đọc với người gửi |
| Chọn nhiều dòng → "Đánh dấu đã rà soát (n)" | Lãnh đạo phòng | Rà soát cả loạt; dòng đã rà soát không chọn được |
| "Nhắc ngay" | Lãnh đạo phòng | Gửi thông báo cho người đó với quyền người bấm; nút thành "Đã nhắc lúc 10:32" |
| Tăng, giảm điểm một người | Người lập | Tính lại dòng hạn mức của tiêu chí |
| "+ Thêm tiêu chí" | Người lập | Chọn tiêu chí trong 33 tiêu chí K01–K33 |
| "Lưu nháp" | Người lập | Lưu hồ sơ ở trạng thái nháp |
| "Gửi hồ sơ" | Người lập | Kiểm trần; đạt thì tạo hồ sơ "Duyệt K" chờ Lãnh đạo phòng |
| Sửa Điểm duyệt, ghi chú | Lãnh đạo phòng | Đổi điểm từng người trong trần; lưu bản đề xuất và bản duyệt |
| "Duyệt hồ sơ" | Lãnh đạo phòng | Hồ sơ "Đã duyệt 04/12"; luồng "Áp kết quả Duyệt K" ghi Điểm duyệt |
| "Trả lại" → "Gửi trả lại" | Lãnh đạo phòng | "Trả lại" mở ô "Lý do trả lại (bắt buộc)"; "Gửi trả lại" khi trống hiện "Nhập lý do trả lại."; có lý do thì hồ sơ "Đã trả lại", dòng chân "Đã trả lại với lý do “…”. Người lập nhận thông báo."; "Thôi" đóng ô |
| "Đóng kỳ" | Lãnh đạo phòng | Hộp xác nhận "Đóng kỳ Tháng 11/2026?" (nêu số hồ sơ còn chờ); xác nhận thì kỳ thành Đã đóng; không lập, không duyệt thêm |

## Quy tắc và thông báo
- **Báo cáo tuần:**
  - người gửi sửa được tới khi báo cáo được rà soát (5e);
  - chỉ Lãnh đạo phòng của việc được đổi trường Rà soát (quyền theo trường, §4.5);
  - "Phải nộp" = việc Đang thực hiện có yêu cầu báo cáo tuần trong tuần đó; "Chưa báo cáo" = phải nộp mà chưa có dòng.
- **Nhắc:** luồng Nhắc báo cáo tuần chạy thứ Sáu 15:00, một tin mỗi người (5d). "Nhắc ngay" là thao tác "Gửi thông báo" của trang, chạy với quyền người bấm (§4.7).
- **Kiểm trần khi lập và khi duyệt K:**
  - dòng hạn mức: "Đã phân bổ x/y điểm · chia thiếu vẫn hợp lệ", "Đã phân bổ x/y điểm · vừa đủ điểm tối đa", "Đã phân bổ x/y điểm: vượt quá y điểm tối đa của tiêu chí, phải giảm bớt";
  - gửi khi vượt: "Không gửi được. Tiêu chí “K07 Hoàn thành trước hạn” đang phân bổ 3,5 điểm, vượt quá điểm tối đa 3.";
  - gửi được (thông báo nhanh): "Đã gửi hồ sơ K-1111. Hồ sơ đang chờ Nguyễn Văn An duyệt. Theo dõi trong Hồ sơ của tôi.";
  - khi duyệt: "Trong trần điểm của mọi tiêu chí" hoặc "Điểm duyệt vượt trần ở “…”"; vượt trần thì nút "Duyệt hồ sơ" mờ, không bấm được.
- **Quy định khi lập** (chép từ mockup):
  1. Tổng điểm một tiêu chí trên một công việc không vượt điểm tối đa; chia thiếu vẫn hợp lệ.
  2. Mỗi người chỉ nhận một tiêu chí một lần trên mỗi công việc trong kỳ.
  3. Chỉ lập hồ sơ cho kỳ đang thực hiện.
  4. Người được chọn mà để 0 điểm sẽ được cảnh báo trước khi gửi.
- **Phạm vi lập:** "Chỉ chọn được việc của kỳ đang mở mà bạn là thành viên."
- Bước điểm 0,5; kiểm trần ở máy chủ, không chỉ trên giao diện.
- **Nhắc hạn đề xuất K:** 07:00 ngày 5 hằng tháng, nhắc mọi chuyên viên (Đính chính đặc tả, 5d).
- Duyệt và gửi luôn do người bấm (D3). Trả lại bắt buộc lý do (GLOSSARY "Trả lại").

## Trạng thái
- Báo cáo: Chờ rà soát, Đã rà soát. Tất cả đã rà soát thì thẻ số "Chờ rà soát" ghi "đã rà soát hết", nút hàng loạt mờ.
- Chưa báo cáo rỗng: mọi người đã nộp (mockup chưa vẽ).
- Kỳ K: Đang thực hiện, Đã đóng (chỉ đọc), Đang điều chỉnh (6e).
- Hồ sơ K: Nháp, Chờ duyệt, Đã duyệt, Đã trả lại. Không còn hồ sơ chờ thì thẻ "Duyệt K (0)".
- Chỉ đọc: Giám đốc không có nút rà soát, "Nhắc ngay", "Duyệt hồ sơ", "Đóng kỳ".
- Gói chưa giao cho đơn vị: mục thanh bên của gói đó không có; mở thẳng đường dẫn trả 404.

## Liên quan
- Màn: 5b (trường đếm), 5c (hàng chờ Duyệt K), 5d (Nhắc báo cáo tuần, Nhắc hạn đề xuất K), 5e (thẻ Gửi báo cáo tuần), 6e (mở, đóng kỳ K; tiêu chí), 3d.
- Quyết định: D2, D3; ADR 0003, 0004, 0008.
- Kế hoạch: G5, G7; §4.5; §4.7; §11.1 (hàng Báo cáo tuần, Điểm K); §11.4 hàng `bao_cao_tuan`, `diem_k`; §11.5 (chặn lập hồ sơ K vượt trần).
- Màn GIAOVIEC cũ: `/weekly-reports`, `/weekly-reports/missing`, `/tasks/weekly-reports`, `/reports/weekly-report-compliance`; `/k/dashboard`, `/k/proposals`, `/k/proposals/:id`, `/k/approvals`, `/k/months`.
- Kế hoạch đã có: lưới nhập tiêu chí × người trong biểu mẫu, người duyệt sửa điểm từng dòng và lưu bản đề xuất, bản duyệt (§11.2).
- Cần bổ sung:
  - Chọn nhiều dòng trên trang rồi sửa một trường hàng loạt (rà soát hàng loạt): chưa có trong §11.2 và G7.

## Nghiệm thu
- [ ] Tuần 30/11–06/12 ở Phòng Tổng hợp hiện 9 / 6 / 4 / 3; thẻ Chưa báo cáo có đúng GV-0138, GV-0144, DA-09.
- [ ] Chọn tất cả rồi "Đánh dấu đã rà soát (4)": 4 dòng sang nhóm Đã rà soát, có người và giờ rà soát; Phạm Thu Hà không sửa được báo cáo GV-0136 nữa.
- [ ] Chuyên viên gọi API đổi trường Rà soát bị từ chối.
- [ ] Ở đơn vị không dùng `du_an`, DA-07 và DA-09 không xuất hiện, Phải nộp chỉ tính công việc.
- [ ] Lập hồ sơ GV-0134 với "K07 Hoàn thành trước hạn" 1,5 + 0,5 + 1,5 = 3,5: "Gửi hồ sơ" hiện "Không gửi được…" và không tạo hồ sơ; giảm Lê Minh Tâm còn 0,5 thì gửi được, hồ sơ K-1111 chờ Nguyễn Văn An.
- [ ] Gọi thẳng API tạo hồ sơ K vượt trần bị máy chủ chặn (§11.5).
- [ ] Hồ sơ thứ hai cho cùng người, cùng tiêu chí, cùng GV-0134 trong kỳ Tháng 11/2026 bị chặn; hồ sơ thứ hai cho người khác mà tổng K07 của GV-0134 vượt 3,0 cũng bị chặn.
- [ ] Duyệt K-1107 sau khi giảm Lê Minh Tâm 1,0 → 0,5: Tổng điểm duyệt từ +5,0 còn +4,5, luồng "Áp kết quả Duyệt K" ghi 0,5 vào bảng Hồ sơ K; hồ sơ giữ cả 1,0 đề xuất và 0,5 đã duyệt.
- [ ] Tăng Điểm duyệt để tổng một tiêu chí vượt trần: nút "Duyệt hồ sơ" mờ, API duyệt bị từ chối.
- [ ] "Gửi trả lại" khi lý do trống bị chặn; có lý do thì hồ sơ về người lập ở trạng thái Đã trả lại; Giám đốc không thấy "Duyệt hồ sơ", "Đóng kỳ", "Nhắc ngay".
- [ ] Nhãn trường báo cáo tuần ở 5e và 5f giống hệt nhau.
- [ ] Sau "Đóng kỳ" Tháng 11/2026, không lập và không duyệt thêm hồ sơ của kỳ đó.
