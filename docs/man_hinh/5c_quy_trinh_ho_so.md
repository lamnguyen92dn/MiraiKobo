# 5c · Quy trình công việc và hồ sơ chờ duyệt

- **Mockup:** [docs/mockups/src/screens/GvWorkflow.jsx](../mockups/src/screens/GvWorkflow.jsx)
- **Giai đoạn:** G5 (mục 6 G5: biểu mẫu đích hồ sơ), G6 (luồng "Áp kết quả…"), G7 (phần mở rộng thêm loại hồ sơ vào hộp chung, đối tượng "Quy trình"); §11.1, §11.2, §11.4 của kế hoạch
- **Gói:** `giao_viec` (sơ đồ trạng thái; 4 loại hồ sơ hiện trên màn: Đề xuất công việc, Điều chỉnh công việc, Hoàn thành công việc, Gia hạn công việc; mục Hồ sơ chờ duyệt). Loại hồ sơ khác là phần mở rộng: `du_an` (Đề nghị dự án, hàng chờ "Phê duyệt dự án"; Hoàn thành việc chi tiết), `knl` (Xét duyệt phiếu KNL), `diem_k` (Duyệt K), `hoi_to` (Hồi tố). Chip trên màn ghi tên gói: "Gói Giao việc", "Gói Dự án", "Gói Khung năng lực và đánh giá KNL", "Gói Điểm K tháng", "Gói Hồi tố".
- **Người dùng:**
  - Người thuộc đơn vị có quyền **Quản lý** gói `giao_viec` (mẫu đăng nhập: Nguyễn Văn An · Trưởng phòng · Phòng Tổng hợp): sửa sơ đồ, tuyến duyệt, quy tắc; bấm "Lưu quy trình"; xem trước với vai trò.
  - Lãnh đạo: thấy hàng chờ, duyệt hoặc trả lại hồ sơ có mình trong tuyến. Không có quyền Quản lý thì phần sơ đồ và tuyến duyệt chỉ đọc.
  - Chuyên viên: không mở màn này; hồ sơ của mình xem ở "Hồ sơ của tôi".
  - Giám đốc: không duyệt hồ sơ của phòng; theo dõi ở Tổng quan (5e) và Tổng hợp đơn vị.
- **Đường vào:** thanh bên "Phòng Tổng hợp › Quy trình" (5g) rồi "Sửa quy trình" ở quy trình Giao việc; mục đang chọn trên thanh bên là "Quy trình". Hàng chờ đầy đủ của từng loại hồ sơ ở "Giao việc › Hồ sơ chờ duyệt" (6b, badge 9).

## Mục đích
Người quản lý gói vẽ 6 trạng thái công việc và các mũi tên chuyển, mỗi mũi tên gắn một biểu mẫu hoặc loại hồ sơ có tuyến duyệt, và xem trước mỗi vai trò bấm được mũi tên nào. Lãnh đạo duyệt hoặc trả lại hồ sơ của 9 hàng chờ ngay trên cùng màn.

## Bố cục
- **Đầu trang:** "Phòng Tổng hợp › Quy trình", tiêu đề "Quy trình công việc" kèm chip "Thuộc gói Giao việc"; nhóm nút "Xem trước với vai trò" (Lãnh đạo, Chuyên viên, Giám đốc); nút "Lưu quy trình".
- **Xem trước với vai trò:**
  - mũi tên vai trò đó không bấm được hiện mờ: Lãnh đạo bấm Giao việc, Duyệt đề xuất, Trả lại (2), Duyệt hoàn thành, Hủy; Chuyên viên bấm Gửi đề xuất, Báo hoàn thành, "↻ Gia hạn · Điều chỉnh"; Giám đốc không bấm mũi tên nào;
  - bảng bên của mũi tên mờ có chip "Không có với {vai trò}";
  - khối người dùng và thanh bên đổi theo vai trò: Lãnh đạo → Nguyễn Văn An (menu đủ, có nhóm Phòng Tổng hợp); Chuyên viên → Lê Minh Tâm (không có "Hồ sơ chờ duyệt", không có nhóm Phòng Tổng hợp); Giám đốc → Trần Quốc Bảo (thêm "Tổng hợp đơn vị", không có nhóm Phòng Tổng hợp);
  - mục "Hồ sơ chờ duyệt" chỉ hiện với Lãnh đạo; vai trò khác thấy "Không có hồ sơ chờ bạn duyệt."
- **Sơ đồ trạng thái** (nền chấm):
  - thanh "+ Trạng thái", "+ Mũi tên", "100%";
  - điểm vào "Dòng mới";
  - 6 nút trạng thái kèm số việc: Nháp 0 ("chờ gửi lại"), Chờ duyệt 1, Đang thực hiện 11, Chờ duyệt hoàn thành 1, Hoàn thành 31, Đã hủy 2;
  - 9 nhãn mũi tên bấm được: Giao việc, Gửi đề xuất, Trả lại (2), Duyệt đề xuất, Báo hoàn thành, Duyệt hoàn thành, Hủy, "↻ Gia hạn · Điều chỉnh";
  - chú thích "Viền liền: qua hồ sơ có duyệt · Viền đứt: biểu mẫu, hộp thoại".
- **Dải kiểm tra sơ đồ:** "✓ Trạng thái nào cũng đến được", "✓ 2 trạng thái kết thúc: Hoàn thành, Đã hủy", "✓ Mọi mũi tên của Chuyên viên đi qua hồ sơ có người duyệt", cảnh báo "Nháp chưa có đường Hủy".
- **Bảng bên của mũi tên:** trạng thái đi → đến, tiêu đề; Ai bấm, Qua, Quy tắc, Tuyến duyệt, Sau khi chuyển, Luồng chạy sau; nút "Sửa biểu mẫu", "Sửa tuyến duyệt" (mũi tên không qua hồ sơ: "Không có tuyến duyệt").
- **Mục "Loại hồ sơ và tuyến duyệt"** (dòng phụ "Kết quả áp vào bảng bằng luồng sau khi hồ sơ được duyệt xong"):
  - cột trái 9 loại hồ sơ, mỗi loại: tên, "biểu mẫu · n cấp";
  - bên phải: tên, mô tả, chip "Biểu mẫu: …", "Đích: hồ sơ", "Gói …" (tên gói);
  - "Tuyến duyệt · n cấp": thẻ Người nộp → thẻ Cấp 1 (ai, cách lấy người duyệt, quyền sửa, "Trả lại: bắt buộc lý do · Hạn xử lý …") → "+ Thêm cấp";
  - "Quy tắc khi nộp" và "Sau khi duyệt xong" (trường ← giá trị), kèm dòng nêu luồng "Áp kết quả…" chạy sau khi duyệt.
- **Mục "Hồ sơ chờ duyệt":**
  - 9 thẻ hàng chờ, cùng tên với 6b: Duyệt công việc, Điều chỉnh, Hoàn thành, Gia hạn, Phê duyệt dự án, Hoàn thành việc chi tiết, Xét duyệt phiếu KNL, Duyệt K, Hồi tố (tên, số, dòng phụ); thẻ số 0 mờ;
  - danh sách hồ sơ của hàng đang chọn: mã, tiêu đề và dòng phụ, người nộp, chip trạng thái;
  - hồ sơ đầu tiên mở chi tiết: các trường (trường sửa được có nhãn "✎ Sửa được"), tệp đính kèm, câu "Duyệt: …" nói trước kết quả;
  - khung thao tác: chấm sao (hàng Hoàn thành), "Duyệt", "Trả lại"; khi trả lại có ô lý do, gợi ý nhanh, "Gửi trả lại", "Thôi". Sau quyết định chỉ còn hộp kết quả, không có nút hoàn tác.

## Dữ liệu
- **Sơ đồ trạng thái** của trường "Trạng thái" (bảng Công việc, 5b): danh sách trạng thái, vị trí, trạng thái kết thúc; mỗi mũi tên có trạng thái đi, đến, vai trò bấm, biểu mẫu hoặc loại hồ sơ, quy tắc, luồng chạy sau. Đây là máy trạng thái trên trường chọn một (§11.2, G3 + G5) gom trong đối tượng "Quy trình" (§11.2, G7).
- **Loại hồ sơ** khai trong manifest của gói: trường, quy tắc khi nộp, tuyến duyệt (cấp, người duyệt lấy theo đơn vị của dòng hoặc theo vai trò, trường được sửa khi duyệt, hạn xử lý), ánh xạ "Sau khi duyệt xong".
- **Biểu mẫu** (`forms`, G5): đích `request`, ánh xạ trường biểu mẫu sang loại hồ sơ (D2).
- **Hồ sơ** của lõi (`services/requests.py`): người nộp, trạng thái, tuyến, người duyệt, lý do trả lại, số sao, lịch sử hồ sơ, bản trước và sau khi người duyệt sửa.
- **Áp kết quả:** sau khi người duyệt bấm Duyệt, luồng "Áp kết quả…" của gói sửa dòng (G6, ADR 0004): "Áp kết quả đề xuất", "Áp kết quả điều chỉnh" (lưu bản trước vào bảng Phiên bản công việc), "Áp kết quả hoàn thành", "Áp kết quả gia hạn" (5d), "Áp kết quả đề nghị dự án", "Áp kết quả hoàn thành việc chi tiết", "Áp kết quả phiếu KNL", "Áp kết quả Duyệt K", "Áp kết quả hồi tố". Không loại nào áp thẳng khi duyệt.
- **Số đếm:** số việc trên nút trạng thái là tổng hợp dòng Công việc theo Trạng thái (năm 2026, Phòng Tổng hợp: tổng 46). Hàng chờ của Nguyễn Văn An: Duyệt công việc 1 (GV-0147, Lê Minh Tâm) · Điều chỉnh 0 · Hoàn thành 1 (GV-0133) · Gia hạn 1 (GH-0034) · Phê duyệt dự án 1 (DA-11, Đỗ Văn Long, duyệt 1 cấp) · Hoàn thành việc chi tiết 2 (DA-07) · Xét duyệt phiếu KNL 0 · Duyệt K 3 · Hồi tố 0; tổng 9.
- **Mẫu Duyệt K** (khớp 5f): K-1107, GV-0127 "Xây dựng kế hoạch công tác năm 2027", K07 "Hoàn thành trước hạn" (Thưởng, tối đa 3,0 trên một việc): Phạm Thu Hà +1,5 · Đỗ Văn Long +0,5 · Lê Minh Tâm +1,0 (3,0 / 3,0); K05 "Chất lượng báo cáo tốt" (tối đa 2,0) Phạm Thu Hà +2,0; gửi 03/12 16:10, như 6e. Hai hồ sơ còn lại: K-1109 (GV-0125, K12 Sáng kiến được áp dụng, Đỗ Văn Long +2,0), K-1110 (GV-0130, K18 Hỗ trợ đơn vị khác, Lê Minh Tâm +1,5).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Kéo nút, "+ Trạng thái", "+ Mũi tên" | Quản lý gói | Sửa bản nháp của sơ đồ |
| Bấm nhãn mũi tên | Người xem phần sơ đồ | Mở bảng bên của mũi tên |
| "Sửa biểu mẫu" | Quản lý gói | Mở trình tạo biểu mẫu (3d) của mũi tên |
| "Sửa tuyến duyệt" | Quản lý gói | Chọn loại hồ sơ của mũi tên ở mục tuyến duyệt |
| "+ Thêm cấp" | Quản lý gói | Thêm cấp duyệt, ví dụ cấp Giám đốc cho Đề nghị dự án |
| "Lưu quy trình" | Quản lý gói | Kiểm sơ đồ, lưu, ghi `audit_events`; áp cho mọi đơn vị dùng gói |
| "Xem trước với vai trò" | Quản lý gói | Mũi tên vai trò đó không bấm được hiện mờ; khối người dùng, thanh bên và mục hàng chờ đổi theo vai trò |
| Chọn thẻ hàng chờ | Lãnh đạo | Lọc danh sách; thẻ số 0 không bấm được |
| Sửa trường "✎ Sửa được" | Người duyệt cấp đang chờ | Sửa trước khi duyệt; lưu bản trước và sau |
| Chấm 1–5 sao | Người duyệt hồ sơ Hoàn thành | Ghi số sao vào hồ sơ |
| "Duyệt" | Người duyệt | Hồ sơ Đã duyệt; luồng "Áp kết quả…" chạy; người nộp nhận thông báo |
| "Trả lại" → "Gửi trả lại" | Người duyệt | Hồ sơ về người nộp kèm lý do; "Thôi" bỏ thao tác |

## Quy tắc và thông báo
- **D3:** duyệt và trả lại luôn do người bấm. Không luồng, công cụ trợ lý hay API tự động nào duyệt. Quy tắc của "Duyệt hoàn thành" ghi "luồng tự động không thể duyệt hồ sơ".
- **Kiểm khi lưu sơ đồ:** mọi trạng thái đến được từ "Dòng mới"; có ít nhất một trạng thái kết thúc. Hai lỗi này chặn lưu. Cảnh báo không chặn, ví dụ "Nháp chưa có đường Hủy".
- **Trả lại** bắt buộc lý do; để trống: "Nhập lý do trả lại." Ô lý do có gợi ý: "Ghi rõ cần bổ sung gì", dòng xem trước "Sẽ gửi: "…"".
- **Duyệt hoàn thành** bắt chấm sao; chưa chấm: "Chọn số sao (1–5) trước khi duyệt hoàn thành." Dòng phụ "Chưa chấm · người báo tự chấm 4 sao".
- **Báo hoàn thành:** chỉ Chủ trì gửi; cần ít nhất một tệp minh chứng hoặc ghi chú kết quả; mỗi việc 1 hồ sơ hoàn thành đang chờ.
- **Gia hạn:** mỗi việc chỉ 1 hồ sơ gia hạn đang chờ ("Công việc này đã có hồ sơ gia hạn đang chờ duyệt."); Hạn đề xuất > Hạn hiện tại; việc đang ở Đang thực hiện. Người duyệt được sửa Hạn đề xuất.
- **Đề xuất công việc:** gửi lần đầu thì tạo dòng ở trạng thái Chờ duyệt (GV-0147); Hạn ≥ Bắt đầu, đủ trường bắt buộc của Loại việc; người duyệt sửa được Bắt đầu, Hạn, Chủ trì, Phối hợp; quy tắc kiểm lại sau khi sửa; duyệt thì luồng "Áp kết quả đề xuất" chuyển dòng sang Đang thực hiện.
- **Điều chỉnh công việc:** không đổi Mã, Đơn vị ("Đổi đơn vị phải hủy và giao lại"); bản trước lưu vào bảng Phiên bản công việc.
- **Đề nghị dự án** (hàng chờ "Phê duyệt dự án"): 1 cấp, Lãnh đạo phòng của hồ sơ; "Giám đốc nhận thông báo để theo dõi, không duyệt." Thêm cấp chỉ là đổi tuyến.
- **Hoàn thành việc chi tiết:** Chủ trì dự án gửi, Lãnh đạo phòng của dự án duyệt.
- **Duyệt K:** tổng điểm một tiêu chí trên một công việc ≤ điểm tối đa (5f).
- **Hủy** (Lãnh đạo, hộp thoại có ô lý do): bắt buộc lý do; hủy được cả khi còn hồ sơ đang chờ. Lõi hồ sơ tự đóng các hồ sơ đó (trạng thái "Đã đóng vì việc bị hủy") và báo người gửi (§11.2); không phải luồng.
- Người duyệt không được trùng người nộp; trùng thì chuyển cấp trên (QD10).
- **Thông báo sau khi bấm:**
  - Duyệt hoàn thành: "Đã duyệt. Luồng "Áp kết quả hoàn thành" đặt GV-0133 Hoàn thành lúc 04/12/2026, Đánh giá n sao, Tình trạng thời hạn: Đã kết thúc (xong trước hạn 1 ngày).";
  - Duyệt gia hạn: "Đã duyệt GH-0034. Luồng "Áp kết quả gia hạn" đã đặt Hạn GV-0136 = 10/12, Số lần gia hạn = 1.";
  - Duyệt K: "Đã duyệt K-1107; luồng "Áp kết quả Duyệt K" đã ghi điểm duyệt. Còn 2 hồ sơ K chờ.";
  - Trả lại: "Đã trả lại với lý do "…". Người nộp nhận thông báo; công việc giữ nguyên trạng thái trước khi nộp."
- Quyết định duyệt không hoàn tác được; màn không có nút "Hoàn tác".

## Trạng thái
- Hàng chờ rỗng: thẻ mờ "Không có hồ sơ", không mở được.
- Sau khi bấm: chip "Đã duyệt" hoặc "Đã trả lại", số trên thẻ giảm 1, khung nút ẩn.
- Xem trước vai trò Chuyên viên hoặc Giám đốc: mũi tên mờ theo vai trò, mục hàng chờ thay bằng "Không có hồ sơ chờ bạn duyệt."
- Chỉ đọc: Lãnh đạo không có quyền Quản lý gói thấy sơ đồ và tuyến duyệt nhưng không có nút sửa, không có "Lưu quy trình".
- Không có quyền: Chuyên viên mở thẳng đường dẫn nhận 404.
- Loại hồ sơ của gói đang Ẩn ở đơn vị: không có trong danh sách loại hồ sơ, không có hàng chờ.
- Lỗi: không chạy được quy tắc thì coi là chưa đạt, không cho gửi (fail-closed).

## Liên quan
- Màn: 5b, 5d (luồng Áp kết quả gia hạn), 5e (dải nút, hàng chờ), 5f (Duyệt K), 5g (danh mục quy trình), 6a (biểu mẫu), 6b (Hồ sơ chờ duyệt, bố cục duyệt từng loại), 6d (duyệt dự án), 3d.
- Quyết định: D2, D3; ADR 0003, 0004, 0008, 0009.
- Kế hoạch: G5, G6, G7 ("Gói phụ thuộc và mở rộng gói khác"), §11.1 (6 trạng thái, hàng chờ, kết quả duyệt áp bằng luồng "Áp kết quả…", duyệt dự án 1 cấp, module quy trình kéo thả), §11.2 (sửa khi duyệt, tự đóng hồ sơ, máy trạng thái, đối tượng Quy trình), §11.4.
- Màn GIAOVIEC cũ: `/ho-so-cho-duyet`, `/tasks/proposals`, `/tasks/adjustments`, `/adjustments/:id/edit`, `/tasks/completions`, `/tasks/extensions`, `/projects/approvals`, `/projects/work-item-approvals`, `/knl/approvals`, `/k/approvals`. Module "Quy trình kéo thả" đã gỡ ngày 01/10/2026.

## Nghiệm thu
- [ ] `NT-5c-01` Duyệt GV-0133 khi chưa chấm sao: hiện "Chọn số sao (1–5) trước khi duyệt hoàn thành.", không đổi gì. Chấm 5 sao rồi Duyệt: luồng "Áp kết quả hoàn thành" đặt GV-0133 Hoàn thành, Hoàn thành lúc 04/12/2026, Tình trạng thời hạn Đã kết thúc.
- [ ] `NT-5c-02` "Gửi trả lại" khi ô lý do trống hiện "Nhập lý do trả lại."; có lý do thì hồ sơ về người nộp, người nộp nhận thông báo kèm lý do.
- [ ] `NT-5c-03` Duyệt GH-0034: luồng "Áp kết quả gia hạn" chạy sau quyết định, đặt Hạn GV-0136 = 10/12, Số lần gia hạn = 1; lịch sử luồng có đủ bước.
- [ ] `NT-5c-04` Gửi hồ sơ Gia hạn thứ hai cho GV-0136 khi GH-0034 còn chờ bị chặn với "Công việc này đã có hồ sơ gia hạn đang chờ duyệt."
- [ ] `NT-5c-05` Gửi đề xuất mới: dòng được tạo ngay ở Chờ duyệt. Duyệt GV-0147 sau khi sửa Hạn: luồng "Áp kết quả đề xuất" chuyển dòng sang Đang thực hiện với Hạn đã sửa; hồ sơ lưu bản trước và sau.
- [ ] `NT-5c-06` Hủy một việc còn hồ sơ đang chờ: hủy được; hồ sơ chuyển "Đã đóng vì việc bị hủy", người gửi nhận thông báo; không có luồng nào chạy cho việc này.
- [ ] `NT-5c-07` Sau khi bấm Duyệt hay Gửi trả lại không có nút hoàn tác; gọi API đảo quyết định bị từ chối.
- [ ] `NT-5c-08` Không luồng, công cụ trợ lý hay khóa API nào chuyển được hồ sơ sang Đã duyệt hoặc Đã trả lại (D3).
- [ ] `NT-5c-09` Hàng chờ của Nguyễn Văn An đúng 1 · 0 · 1 · 1 · 1 · 2 · 0 · 3 · 0 (Hồi tố), tên trùng 6b; thẻ 0 mờ, không bấm được; badge thanh bên = 9.
- [ ] `NT-5c-10` Xem trước với vai trò Chuyên viên: chỉ Gửi đề xuất, Báo hoàn thành, "↻ Gia hạn · Điều chỉnh" sáng; khối người dùng là Lê Minh Tâm; thanh bên không có "Hồ sơ chờ duyệt" và nhóm Phòng Tổng hợp. Giám đốc: mọi mũi tên mờ, thanh bên có "Tổng hợp đơn vị".
- [ ] `NT-5c-11` Hồ sơ Hoàn thành việc chi tiết do Chủ trì dự án gửi, Lãnh đạo phòng duyệt; Đề nghị DA-11 có đúng 1 cấp; Trần Quốc Bảo nhận thông báo theo dõi, không có nút Duyệt.
- [ ] `NT-5c-12` Duyệt K-1107: tổng K07 trên GV-0127 không vượt 3,0; nâng điểm của một người làm tổng vượt 3,0 thì không duyệt được.
- [ ] `NT-5c-13` "Lưu quy trình" bị chặn khi có trạng thái không đến được; Chuyên viên mở màn nhận 404.
- [ ] `NT-5c-14` Ở đơn vị đang Ẩn gói `hoi_to`, loại Hồi tố không có trong danh sách và không có hàng chờ.
- [ ] `NT-5c-15` Phạm Thu Hà gửi Báo hoàn thành cho GV-0141: lõi hồ sơ chuyển dòng sang Chờ duyệt hoàn thành trong cùng giao dịch, không luồng nào chạy. Nguyễn Văn An trả lại có lý do: dòng về Đang thực hiện, hồ sơ ở Đã trả lại. Một luồng tự dựng của đơn vị cố ghi Trạng thái = Hoàn thành cho GV-0141 thì lớp dữ liệu từ chối, nhật ký luồng ghi lỗi.
