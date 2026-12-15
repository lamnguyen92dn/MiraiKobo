# 6d · Đề nghị và phê duyệt dự án

- **Mockup:** [docs/mockups/src/screens/GvProjectFlow.jsx](../mockups/src/screens/GvProjectFlow.jsx)
- **Giai đoạn:** G5 (biểu mẫu nhiều bước đích hồ sơ và đích dòng, sửa khi duyệt, tuyến duyệt), G7 (lưới nhập, trang Báo cáo tiến độ); mục 11 của kế hoạch
- **Gói:** `du_an`. Bước 3 (ma trận KNL) là phần mở rộng của `knl`
- **Người dùng:**
  - Chuyên viên (mẫu: Lê Minh Tâm): lập "Đề nghị dự án" (đích hồ sơ).
  - Lãnh đạo phòng (Nguyễn Văn An, hoặc Vũ Thị Lan khi được ủy quyền): lập "Giao dự án" (đích dòng, không qua duyệt); duyệt hoặc trả lại hồ sơ Đề nghị dự án của người trong phòng, được sửa một số trường trước khi duyệt; duyệt hoặc trả lại hồ sơ Hoàn thành việc chi tiết.
  - Chủ trì dự án (DA-07: Phạm Thu Hà): Báo cáo tiến độ chi tiết, gửi duyệt hoàn thành từng việc.
  - Giám đốc (Trần Quốc Bảo): theo dõi hồ sơ Đề nghị dự án ở chế độ chỉ xem, không duyệt.
- **Đường vào:** nút "Giao dự án" / "Đề nghị dự án" ở 6c. "Báo cáo tiến độ" trên thẻ dự án và "Báo cáo tiến độ chi tiết" trong Chi tiết dự án. "Hàng chờ hoàn thành việc chi tiết (2)" ở 6c. Hàng chờ "Phê duyệt dự án" (1) và "Hoàn thành việc chi tiết" (2) ở Hồ sơ chờ duyệt (6b). Thông báo có hồ sơ.

## Mục đích
Lập dự án mới qua 6 bước rồi gửi Lãnh đạo phòng duyệt, hoặc Lãnh đạo giao thẳng. Lãnh đạo phòng xem hồ sơ, sửa trường được phép nếu cần rồi duyệt hoặc trả lại. Chủ trì cập nhật tiến độ nhiều việc chi tiết trong một lần lưu và gửi duyệt hoàn thành từng việc.

## Bố cục
- **Thanh bên và người đăng nhập (theo tab và "Xem trước với vai trò"):**
  - Đề nghị dự án: Chuyên viên → Lê Minh Tâm (menu không có "Hồ sơ chờ duyệt" và nhóm Phòng Tổng hợp); Lãnh đạo phòng → Nguyễn Văn An. Mục "Dự án" đang chọn.
  - Phê duyệt dự án: Lãnh đạo phòng → Nguyễn Văn An, mục "Hồ sơ chờ duyệt" đang chọn; Giám đốc → Trần Quốc Bảo, menu có "Tổng hợp đơn vị", không có nhóm Phòng Tổng hợp, mục "Dự án" đang chọn.
  - Báo cáo tiến độ chi tiết: Phạm Thu Hà (Chủ trì DA-07), mục "Dự án".
  - Duyệt hoàn thành việc chi tiết: Nguyễn Văn An, mục "Hồ sơ chờ duyệt".
- **Đầu trang:** đường dẫn theo tab ("Giao việc / Dự án", "Giao việc / Hồ sơ chờ duyệt", Báo cáo tiến độ: "Giao việc / Dự án / DA-07"), tiêu đề theo tab, dòng phụ (người lập, số hồ sơ chờ duyệt, dự án và Chủ trì), nút "Hướng dẫn" (quy tắc từng bước, hệ quả của quyết định, trường được sửa khi duyệt), "Xem trước với" vai trò (tab Đề nghị và Phê duyệt), nút "Về Danh sách dự án".
- **Tab:** Đề nghị dự án · Phê duyệt dự án · Báo cáo tiến độ chi tiết · Duyệt hoàn thành việc chi tiết (kèm số n).
- **Đề nghị dự án:**
  - "Xem trước với" vai trò (Chuyên viên / Lãnh đạo phòng) ở đầu trang;
  - đầu khung: "Đề nghị dự án DA-12" hoặc "Giao dự án DA-12", chip "Nháp" / "Đã gửi · chỉ xem"; người lập ở dòng phụ đầu trang;
  - thanh 6 bước: Thông tin dự án · Thành viên · Phân bổ thành viên – KNL · Việc chi tiết · Hồ sơ ban đầu · Kiểm tra & gửi. Ô số của bước có dấu kiểm (đủ) hoặc dấu cảnh báo (có lỗi);
  - khung lỗi của bước: "Bước này còn n lỗi:" và danh sách;
  - Bước 1: Tên dự án, Loại dự án (khóa), Phòng quản lý (khóa), Mô tả, Ban/Phòng chủ trì nghiệp vụ, Ưu tiên, Ngày bắt đầu, Ngày kết thúc, Kinh phí dự kiến; "Thông tin bổ sung theo loại dự án" (Mục tiêu dự án, Phạm vi thực hiện, Sản phẩm bàn giao);
  - Bước 2: Chủ trì (dấu hỏi: "Chủ trì báo cáo tiến độ và báo hoàn thành dự án."), "Thêm Phối hợp", bảng thành viên (Thành viên, Vai trò) có nút bỏ;
  - Bước 3: "Ma trận tỷ lệ thành viên theo KNL", "mỗi cột phải bằng 100%" (dấu hỏi nêu quy tắc), cột là 4 KNL của loại dự án (KNL01 Tổng hợp – báo cáo, KNL02 Hành chính – văn thư, KNL05 Pháp chế – quy chế, KNL06 Lưu trữ hồ sơ), ô −10 / +10, hàng "Tổng theo KNL" ghi "100%" có dấu kiểm hoặc "90% · thiếu 10%";
  - Bước 4: "Thời hạn dự án …" (dấu hỏi: ngày của nhóm việc tính tự động), "Thêm nhóm việc", "Thêm việc chi tiết", bảng 7 cột, dòng nhóm "(tự tính)", dòng ngoài hạn tô đỏ, dòng báo lỗi dưới bảng kèm nút "Sửa Đến ngày thành …";
  - Bước 5: danh sách tệp đính kèm (tên, dung lượng), "Đính kèm", dấu hỏi "Tệp lưu vào ngăn “Hồ sơ ban đầu” trong Tài liệu của dự án.";
  - Bước 6: tóm tắt (Tên dự án, Thời hạn, Thành viên, Việc chi tiết, Kinh phí dự kiến, Hồ sơ ban đầu); "Kiểm tra hồ sơ" 6 mục kèm "Sửa ở Bước n"; thanh "Tuyến duyệt" (Người gửi → Người duyệt · Lãnh đạo phòng, kèm "Người theo dõi: Giám đốc Trần Quốc Bảo (chỉ xem)") hoặc "Sau khi giao dự án" (Tạo dự án → Thông báo); hộp thoại xác nhận; nút "Lưu nháp" và "Gửi duyệt" / "Giao dự án" ở chân khung;
  - chân khung: "Quay lại", "Tiếp", "Bước n/6 · …".
- **Phê duyệt dự án:**
  - trái: hàng chờ "Phê duyệt dự án", "n hồ sơ chờ duyệt"; mẫu: DA-11 "Nâng cấp phòng họp trực tuyến", Đỗ Văn Long, gửi 01/12/2026 15:30;
  - "Xem trước với" vai trò (Lãnh đạo phòng / Giám đốc) ở đầu trang;
  - phải: khung đầu hồ sơ (mã, chip trạng thái, tên, người đề nghị, lúc gửi, quy mô "3 thành viên · 7 việc chi tiết · 15/12/2026 → 31/03/2027"), thanh tuyến duyệt 1 cấp (Người gửi → Người duyệt · Lãnh đạo phòng → Áp kết quả; khi trả lại: Lãnh đạo phòng trả lại → Sửa và gửi lại) kèm người theo dõi; Giám đốc có dòng chỉ xem;
  - khung "Thay đổi của người duyệt" (chỉ khi có sửa): bảng Trường / Trước khi sửa (gạch ngang) / Sau khi sửa / "Bước n", nút "Bỏ thay đổi"; chữ nhỏ "n thay đổi · lưu vào lịch sử hồ sơ khi bấm Duyệt" hoặc "Đã lưu vào lịch sử hồ sơ · 04/12/2026 10:30";
  - khung hồ sơ 6 bước ở chế độ duyệt, bước 6 tên "Kiểm tra & quyết định"; nút "Sửa trước khi duyệt" / "Đóng chế độ sửa" (dấu hỏi liệt kê trường được sửa), chip "Chế độ duyệt" / "Đang sửa" / "Chỉ xem";
  - khi đang sửa: Ngày kết thúc và Kinh phí dự kiến có nút chọn giá trị; trường đã đổi có chip "Đã sửa" và dòng "Trước khi sửa: …"; ô ma trận đã đổi tô xanh; bước có thay đổi ghi "Đã sửa" thay cho "Bước n";
  - Bước 6: ô "Nhận xét / Lý do trả lại", "Chọn nhanh:", "Xóa"; nút "Trả lại" và "Duyệt" ("Duyệt với n thay đổi" khi có sửa) ở chân khung, cạnh dấu hỏi nêu hệ quả; hộp thoại xác nhận.
- **Báo cáo tiến độ chi tiết:** đường dẫn về DA-07, dòng phụ "DA-07 · Số hóa hồ sơ lưu trữ 2026 · Chủ trì Phạm Thu Hà"; đầu khung "Việc chi tiết" 18 và "Tiến độ dự án hiện tại"; bảng 18 việc lá (STT, Nội dung công việc, Nhân sự thực hiện, Đến ngày, Trạng thái, Tiến độ với −10 / thanh / +10, Hoàn thành có dấu hỏi); chân: ghi chú, "Bỏ thay đổi", "Lưu báo cáo".
- **Duyệt hoàn thành việc chi tiết:**
  - trái: "Chờ duyệt" (n việc chi tiết; mẫu: 2.4 "Quét hồ sơ lưu trữ năm 2019", 2.5 "Lập chỉ mục hồ sơ năm 2020", cùng do Phạm Thu Hà gửi), "Đã xử lý hôm nay";
  - phải: khung yêu cầu (tên việc, mã yêu cầu, thanh tuyến duyệt Chủ trì gửi yêu cầu → Lãnh đạo phòng duyệt → Áp kết quả, Người gửi, Thời điểm gửi, Tiến độ hiện tại, Kết quả thực hiện, Minh chứng), dòng ảnh hưởng, nút "Trả lại" và "Duyệt"; hộp thoại Duyệt: "Nhận xét (tùy chọn)", "Xác nhận duyệt"; hộp thoại Trả lại: "Tiến độ mới (0–99%) *" (50%, 80%, 90%, −10 / +10), "Lý do trả lại *", "Xác nhận trả lại".

## Dữ liệu
- Bảng Dự án, Việc chi tiết, Thành viên dự án, Phân bổ KNL: xem 6c. Thêm trường Kinh phí dự kiến.
- **Biểu mẫu nhiều bước (G5):**
  - "Đề nghị dự án": đích **hồ sơ** loại "Đề nghị dự án", vào hàng chờ "Phê duyệt dự án". Tuyến 1 cấp: Lãnh đạo phòng của người đề nghị; Giám đốc là người theo dõi. Thêm cấp chỉ là đổi tuyến của loại hồ sơ (5c), không đổi biểu mẫu, bảng hay luồng.
  - "Giao dự án": cùng 6 bước, đích **dòng** bảng Dự án, Trạng thái = Đang thực hiện; luồng "Báo người được giao" chạy sau.
  - Bước 2–3 ghi bảng con Thành viên và Phân bổ KNL (phần tử "Lưới nhập", G7); Bước 4 ghi bảng con Việc chi tiết (liên kết cha cho nhóm); Bước 5 là trường tệp, lưu vào bảng Tài liệu ngăn "Hồ sơ ban đầu".
  - Mở hồ sơ ở tab Phê duyệt dự án là mở lại chính biểu mẫu 6 bước ở chế độ duyệt.
- **Sửa khi duyệt (lõi hồ sơ, §11.2, G5):** loại hồ sơ "Đề nghị dự án" khai trường được sửa khi duyệt: Ngày kết thúc, Kinh phí dự kiến, tỷ lệ thành viên theo KNL. Lõi lưu bản trước và sau của từng trường vào lịch sử hồ sơ cùng quyết định duyệt. Quy tắc của hồ sơ chạy lại trên bản đã sửa trước khi cho duyệt.
- **Áp kết quả:** sau khi người duyệt bấm Duyệt, luồng "Áp kết quả…" ghi dòng Dự án (bản đã sửa) với Trạng thái Đang thực hiện và 7 việc chi tiết, rồi thông báo Chủ trì, Phối hợp và Giám đốc. Luồng không duyệt thay người.
- **Trang Báo cáo tiến độ chi tiết:** nguồn là dịch vụ "Việc chi tiết lá của dự án" (bỏ dòng nhóm). "Lưu báo cáo" sửa nhiều dòng trong một lần. Luồng "Khởi động việc chi tiết": Tiến độ lớn hơn 0 và Trạng thái Chưa bắt đầu → Đang làm (chỉ ghi bảng).
- **Hồ sơ Hoàn thành việc chi tiết** (`du_an`): Kết quả thực hiện, Minh chứng; người gửi là Chủ trì dự án; tuyến 1 cấp Lãnh đạo phòng. Duyệt: việc Hoàn thành, Tiến độ 100, ƒ Tiến độ của dự án tự tính lại. Trả lại: việc về Đang làm với tiến độ mới 0–99. Hồ sơ này không chấm sao.
- **Lõi hồ sơ:** lịch sử hồ sơ, "Hồ sơ của tôi". Mã mẫu: HS-2026-0412 (DA-12), YC-0031 (2.4), YC-0032 (2.5).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chuyển bước (thanh bước, "‹ Quay lại", "Tiếp ›") | Người lập, người duyệt | Chuyển tự do; lỗi không chặn chuyển bước |
| "Nhập mô tả", "Sửa Đến ngày thành …" | Người lập | Sửa nhanh lỗi của bước |
| Bỏ hoặc thêm Phối hợp | Người lập | Tỷ lệ của người bị bỏ không còn tính ở Bước 3 |
| −10 / +10 ở ma trận | Người lập; người duyệt khi đang sửa | Tổng cột tính lại |
| "+ Thêm việc chi tiết", "+ Đính kèm" | Người lập | Thêm dòng, thêm tệp |
| "Lưu nháp" | Người lập | Lưu cả khi còn lỗi; nút thành "Đã lưu nháp 10:12" |
| "Gửi duyệt" → xác nhận | Chuyên viên | Tạo hồ sơ Đề nghị dự án chờ Lãnh đạo phòng; biểu mẫu khóa |
| "Giao dự án" → xác nhận | Lãnh đạo | Ghi dòng Dự án Đang thực hiện; thông báo Chủ trì, Phối hợp |
| "Mở ở Phê duyệt dự án" | Người gửi | Mở hồ sơ vừa gửi ở tab Phê duyệt dự án |
| "Sửa trước khi duyệt" / "Đóng chế độ sửa" | Lãnh đạo phòng | Bật / tắt sửa các trường được phép |
| Chọn Ngày kết thúc, Kinh phí dự kiến | Lãnh đạo phòng khi đang sửa | Ghi thay đổi, hiện ở thẻ "Thay đổi của người duyệt" |
| "Bỏ thay đổi" | Lãnh đạo phòng | Bỏ mọi thay đổi chưa duyệt của hồ sơ |
| "Duyệt" / "Trả lại" → xác nhận | Lãnh đạo phòng của người đề nghị | Dự án Đang thực hiện (theo bản đã sửa), hoặc hồ sơ về Nháp kèm lý do |
| −10 / +10, "Bỏ thay đổi", "Lưu báo cáo" | Chủ trì | Lưu tiến độ các việc đã đổi trong một lần |
| "Gửi duyệt hoàn thành" | Chủ trì | Việc sang Chờ duyệt hoàn thành, vào hàng chờ |
| "Xác nhận duyệt" / "Xác nhận trả lại" | Lãnh đạo phòng | Áp kết quả lên việc chi tiết, thông báo Chủ trì |

## Quy tắc và thông báo
- Bước 6, "Kiểm tra hồ sơ": "Đủ trường bắt buộc ở Bước 1", "Đúng một Chủ trì dự án", "Mỗi KNL phân bổ đủ 100%", "Chủ trì có tỷ lệ > 0 ở ít nhất một KNL", "Có ít nhất 1 việc chi tiết lá", "Ngày việc chi tiết trong thời hạn dự án". Chip "Còn n mục chưa hợp lệ" / "Hợp lệ, gửi được".
- Lỗi theo bước: "Bước 1: thiếu Mô tả (trường bắt buộc).", "Bước 3: tổng tỷ lệ thành viên trong KNL “KNL06” phải bằng 100% (đang 90%).", "Bước 3: Chủ trì dự án phải có tỷ lệ tham gia lớn hơn 0 ở ít nhất một KNL.", "Bước 4: cần ít nhất 1 việc chi tiết lá hợp lệ.", "Bước 4: việc 2.3 nằm ngoài thời hạn dự án." Lỗi tại ô: "Bắt buộc nhập Mô tả."
- Bước 2 khi bỏ người: "Đã bỏ {tên} khỏi dự án: tỷ lệ của họ trong các KNL không còn được tính, kiểm tra lại Bước 3."
- Bước 4: "Có 1 việc chi tiết nằm ngoài thời hạn dự án (04/01/2027 → 30/06/2027): 2.3 Bàn giao kho hồ sơ nhân sự số. Sửa ngày hoặc mở rộng thời hạn ở Bước 1."
- Lỗi không chặn chuyển bước và Lưu nháp, chỉ chặn Gửi duyệt / Giao dự án. Quy tắc chạy lại lúc gửi. Chữ cạnh nút: "Sửa các mục chưa hợp lệ để gửi." / "Hồ sơ hợp lệ." / "Hồ sơ đã gửi: biểu mẫu chỉ còn xem."
- Xác nhận gửi: "Gửi hồ sơ “Số hóa hồ sơ nhân sự 2027” cho Lãnh đạo phòng Nguyễn Văn An duyệt? Sau khi gửi, biểu mẫu khóa cho tới khi được trả lại." Lãnh đạo: "Giao dự án “Số hóa hồ sơ nhân sự 2027”? Dự án chạy ngay, không qua duyệt."
- Kết quả gửi (thông báo nhanh): "Đã gửi hồ sơ HS-2026-0412 “Đề nghị dự án” · DA-12. Đang chờ Lãnh đạo phòng Nguyễn Văn An duyệt. Theo dõi trong “Hồ sơ của tôi”." Lãnh đạo: "Đã giao dự án DA-12, Trạng thái Đang thực hiện. Đã thông báo cho Lê Minh Tâm, Phạm Thu Hà, Đỗ Văn Long."
- Phê duyệt dự án:
  - dấu hỏi cạnh nút quyết định và Hướng dẫn: "Duyệt sẽ chuyển dự án sang Đang thực hiện. Trả lại sẽ đưa hồ sơ về Nháp; người đề nghị sửa và gửi lại.";
  - dấu hỏi cạnh nút "Sửa trước khi duyệt": "Được sửa trước khi duyệt: Ngày kết thúc, Kinh phí dự kiến (Bước 1) và tỷ lệ thành viên theo KNL (Bước 3). Thay đổi lưu vào lịch sử hồ sơ cùng quyết định duyệt.";
  - sửa làm hồ sơ không hợp lệ (ví dụ tổng KNL khác 100%): nút Duyệt mờ; bấm thì báo "Hồ sơ còn mục chưa hợp lệ sau khi sửa. Sửa ở Bước 3 trước khi duyệt.";
  - Giám đốc: "Bạn đang theo dõi hồ sơ này ở chế độ chỉ xem. Người duyệt: Lãnh đạo phòng Nguyễn Văn An." và "Chỉ người duyệt mới Duyệt hoặc Trả lại được.";
  - trả lại thiếu lý do: "Vui lòng nhập lý do trả lại ở Bước 6.";
  - xác nhận: "Duyệt dự án “Nâng cấp phòng họp trực tuyến” với 3 thay đổi của bạn? Dự án sẽ chuyển sang Đang thực hiện." (không có sửa thì bỏ "với n thay đổi của bạn") / "Trả lại dự án “Nâng cấp phòng họp trực tuyến”? Người đề nghị phải sửa và gửi lại. Thay đổi của bạn không được giữ.";
  - kết quả (thông báo nhanh): "Đã duyệt với 3 thay đổi: dự án DA-11 chuyển sang Đang thực hiện. Đã thông báo cho Chủ trì, Phối hợp và Giám đốc Trần Quốc Bảo." / "Đã trả lại: hồ sơ về Nháp, Đỗ Văn Long nhận thông báo kèm lý do “…”."; tuyến ghi "Đã duyệt 04/12/2026 10:30 · 3 thay đổi".
- Trả lại không giữ chỉnh sửa của người duyệt. Lịch sử hồ sơ giữ lượt gửi, lượt trả lại và bản trước / sau của lượt duyệt có sửa. Không có hoàn tác quyết định duyệt.
- Báo cáo tiến độ:
  - dòng Hoàn thành, Ngừng khóa; chỉ Chủ trì dự án sửa được;
  - dấu hỏi ở cột Hoàn thành: "Việc đạt 100% cần gửi duyệt hoàn thành để Lãnh đạo phòng xác nhận.";
  - ghi chú dòng: "Lưu báo cáo trước, rồi gửi duyệt", "Đang chờ Lãnh đạo duyệt", "Đã hoàn thành";
  - chân: "n việc thay đổi tiến độ chưa lưu." / "Việc đã hoàn thành không sửa được tiến độ.";
  - lưu (thông báo nhanh): "Đã lưu tiến độ n việc. Việc 3.5 chuyển sang Đang làm." (câu sau chỉ có khi có việc khởi động);
  - "Gửi duyệt hoàn thành" chỉ hiện khi tiến độ đã lưu là 100% và việc chưa chờ duyệt. Gửi (thông báo nhanh): "Đã gửi yêu cầu hoàn thành việc “{tên}”: đang chờ Lãnh đạo phòng duyệt."
- Duyệt hoàn thành việc chi tiết:
  - ảnh hưởng: "Nếu duyệt: việc 2.4 chuyển Hoàn thành; tiến độ DA-07 tăng từ 66,67% lên 72,22% (13/18). Nếu trả lại: việc về Đang làm với tiến độ mới bạn nhập." Duyệt tiếp 2.5 thì 14/18;
  - lỗi trả lại: "Vui lòng nhập tiến độ mới (0–99%)." / "Vui lòng nhập lý do trả lại.";
  - kết quả (thông báo nhanh): "Đã duyệt: việc 2.4 “Quét hồ sơ lưu trữ năm 2019” → Hoàn thành. Tiến độ DA-07: 66,67% → 72,22%. Đã thông báo Phạm Thu Hà." / "Đã trả lại: việc 2.4 về Đang làm, tiến độ 80%. Phạm Thu Hà nhận thông báo kèm lý do “…”.";
  - rỗng: "Không còn yêu cầu hoàn thành việc chi tiết nào chờ duyệt."
- D3: gửi và duyệt luôn do người bấm. Luồng chỉ chạy sau quyết định.

## Trạng thái
- **Đề nghị, mặc định:** Nháp DA-12, Bước 1, Mô tả trống, KNL06 90%, việc 2.3 ngoài hạn: "Còn 3 mục chưa hợp lệ", nút Gửi duyệt mờ.
- **Đề nghị:** đang xác nhận; đã gửi (chỉ xem, có "Mở ở Phê duyệt dự án"); vai trò Lãnh đạo (Giao dự án).
- **Phê duyệt dự án:** Chờ Lãnh đạo phòng duyệt / Đã duyệt · Đang thực hiện / Đã trả lại · về Nháp; đang sửa (có hoặc chưa có thay đổi); đã duyệt có thay đổi (thẻ thay đổi chỉ xem); Giám đốc chỉ xem; đang xác nhận.
- **Báo cáo tiến độ:** có thay đổi chưa lưu (dòng tô, hiện "Bỏ thay đổi"), đã lưu, vừa gửi duyệt.
- **Duyệt hoàn thành:** có yêu cầu, hộp thoại Duyệt, hộp thoại Trả lại, hàng chờ rỗng, "Đã xử lý hôm nay".
- **Không có quyền:** người không phải Chủ trì không có ô sửa và nút gửi ở Báo cáo tiến độ. Người ngoài tuyến không thấy hồ sơ.
- **Đang tải, lỗi tải:** mockup không vẽ.

## Liên quan
- 6c Dự án; 6b Hồ sơ chờ duyệt (hàng chờ Phê duyệt dự án, Hoàn thành việc chi tiết); 5c trình sửa tuyến duyệt; 5g kịch bản "đề nghị dự án 6 bước"; 6g Kho tài liệu; 6h loại dự án và Danh mục KNL.
- D2, D3, §11.1 (duyệt dự án 1 cấp), §11.2 (biểu mẫu nhiều bước, lưới nhập, sửa khi duyệt), §11.4 (`du_an`), §11.5, G5, G7.
- Màn GIAOVIEC cũ: `/projects/create`, `/projects/:id/edit`, `/projects/approvals`, `/projects/approvals/:id`, `/projects/:id/progress-report`, `/projects/work-item-approvals`.
- Cần bổ sung:
  - người theo dõi hồ sơ (Giám đốc xem hồ sơ trong tuyến nhưng không duyệt, nhận thông báo khi duyệt): kế hoạch ghi "Giám đốc theo dõi" nhưng chưa nói lõi hồ sơ có vai trò người theo dõi trên tuyến;
  - ủy quyền duyệt (Vũ Thị Lan thay Nguyễn Văn An): cần xác nhận lõi phê duyệt hiện có hỗ trợ cho loại hồ sơ của gói;
  - trường Kinh phí dự kiến của bảng Dự án chưa ghi ở §11.4.

## Nghiệm thu
- [ ] DA-12 mặc định: bước 6 báo "Còn 3 mục chưa hợp lệ" (Mô tả, KNL06 90%, việc 2.3); nút Gửi duyệt mờ; vẫn chuyển bước và Lưu nháp được.
- [ ] Sửa đủ ba lỗi: chip "Hợp lệ, gửi được"; Gửi duyệt → xác nhận → có hồ sơ Đề nghị dự án ở hàng chờ "Phê duyệt dự án" của Nguyễn Văn An; biểu mẫu khóa; chưa có dòng Dự án Đang thực hiện.
- [ ] Bỏ Phạm Thu Hà ở Bước 2: tỷ lệ của Hà không còn tính ở Bước 3, có cảnh báo.
- [ ] Lãnh đạo dùng "Giao dự án": ghi ngay dòng Dự án Đang thực hiện, không tạo hồ sơ; Chủ trì và Phối hợp nhận thông báo.
- [ ] Tuyến hồ sơ đề nghị chỉ 1 cấp. Giám đốc mở hồ sơ thấy đủ 6 bước, không có nút Duyệt, Trả lại, Sửa trước khi duyệt; gọi API duyệt bằng tài khoản Giám đốc bị từ chối.
- [ ] Đổi tuyến của loại hồ sơ thêm một cấp (5c): hồ sơ gửi sau đó đi 2 cấp, không sửa biểu mẫu, bảng hay luồng.
- [ ] Sửa khi duyệt DA-11: đổi Ngày kết thúc 31/03/2027 → 30/04/2027 và KNL01 (Đỗ Văn Long 80% → 70%, Phạm Thu Hà 0% → 10%); thẻ "Thay đổi của người duyệt" có 3 dòng; Duyệt → dòng Dự án mang giá trị đã sửa; lịch sử hồ sơ có bản trước và sau của 3 trường.
- [ ] Sửa trường không được phép (ví dụ Tên dự án) qua API khi duyệt bị từ chối.
- [ ] Sửa làm tổng KNL khác 100%: không duyệt được cho tới khi sửa lại.
- [ ] Trả lại DA-11 khi chưa có lý do: báo "Vui lòng nhập lý do trả lại ở Bước 6."; có lý do: hồ sơ về Nháp, thay đổi của người duyệt bị bỏ, Đỗ Văn Long nhận thông báo kèm lý do.
- [ ] Duyệt DA-11: dự án Đang thực hiện với 7 việc chi tiết; Giám đốc nhận thông báo; hàng chờ "Phê duyệt dự án" về 0.
- [ ] Bước 5 không hiện trạng thái quét tệp; tệp vào ngăn "Hồ sơ ban đầu" của dự án.
- [ ] Báo cáo tiến độ: tăng 3.5 lên 20% rồi Lưu báo cáo: 3.5 chuyển Đang làm; ƒ Tiến độ DA-07 vẫn 66,67%.
- [ ] Đưa 2.7 lên 100%: nút "Gửi duyệt hoàn thành" chỉ hiện sau khi lưu; gửi xong việc vào hàng chờ ở Chờ duyệt hoàn thành.
- [ ] Duyệt 2.4: Hoàn thành, Tiến độ 100, ƒ Tiến độ DA-07 thành 72,22% (13/18). Trả lại 2.5 cần tiến độ mới 0–99 và lý do; việc về Đang làm.
- [ ] Người không phải Chủ trì DA-07 không lưu được tiến độ, kể cả gọi API.
