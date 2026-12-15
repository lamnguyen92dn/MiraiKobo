# 4b · Nhập và xuất dữ liệu

- **Mockup:** [docs/mockups/src/screens/ImportExport.jsx](../mockups/src/screens/ImportExport.jsx)
- **Giai đoạn:** G1 cho nhập, G4 cho xuất (§6 G1, G4)
- **Gói:** Không có (màn nền tảng)
- **Người dùng:**
  - Nhập vào bảng có sẵn: người có quyền thêm dòng vào bảng đích.
  - Nhập thành bảng mới: người quản lý trong nhóm bảng của đơn vị.
  - Xuất: người có quyền xem bảng hoặc kiểu xem. Chỉ xuất phần người đó được thấy.
- **Đường vào:**
  - Bảng dữ liệu (đường dẫn trên mockup: "Phòng Tổng hợp / Bảng dữ liệu / Hành chính", tức nhóm bảng Hành chính);
  - menu ⋮ của kiểu xem › "Xuất kiểu xem (CSV, Excel)" (3c);
  - hộp "Tạo bảng mới" › nhập CSV/Excel (1a).

## Mục đích
Đưa dữ liệu từ tệp hoặc bảng tính vào bảng nội bộ, có xem trước, ánh xạ cột và hoàn tác. Xuất một bảng hoặc một kiểu xem ra tệp, chỉ gồm phần người xuất được thấy.

## Bố cục
- **Đầu trang:** tiêu đề "Nhập và xuất dữ liệu", nút "Hướng dẫn" (ngăn kéo: giới hạn tệp, dữ liệu chỉ ghi khi bấm Nhập, ảnh chụp và hoàn tác, nguồn chỉ đọc, quy tắc xuất).
- **Thẻ:** "Nhập dữ liệu" / "Xuất dữ liệu".
- **Nhập, thanh 5 bước** (bấm được): Định dạng và đích; Tải tệp; Xem trước; Ánh xạ cột; Kết quả. Chân khối có nút "Quay lại" và nút chính "Tiếp tục". Ở bước 4 nút chính là "Nhập 126 dòng", ở bước 5 là "Đã xong".
- **Bước 1:**
  - "Nhập từ định dạng nào?": CSV, Excel (.xlsx .xls .ods), JSON, "Dán từ bảng tính" (Ctrl + V), mỗi loại có mô tả ngắn;
  - "Nhập vào đâu?": Bảng có sẵn / Bảng mới;
  - danh sách bảng kèm số dòng, số trường: Yêu cầu sửa chữa (41 dòng · 9 trường), Danh mục phòng họp (7 dòng · 10 trường), Lịch đặt phòng (128 dòng · 7 trường). Bảng "Nhân viên (đồng bộ từ CSDL nhân sự)" bị tắt, có biểu tượng khóa, ghi "chỉ đọc";
  - nếu chọn bảng mới: ô "Tên bảng mới trong nhóm bảng Hành chính", chữ gợi ý dưới ô về kiểu trường được đoán.
- **Bước 2:**
  - tên, cỡ, số dòng của tệp, nút "Chọn tệp <định dạng> khác", dòng giới hạn "Tệp tối đa 15 MB, mỗi lần tối đa 5.000 dòng."; hoặc ô dán dữ liệu;
  - tùy chọn theo định dạng: dấu phân cách, mã hóa, trang tính, định dạng ngày, kiểu dữ liệu JSON;
  - công tắc "Dòng đầu là tiêu đề" (gợi ý (?) khi tắt);
  - dòng tiến trình "Đã xử lý": Đọc tệp, Giải mã, Phân tích, Chuẩn bị dữ liệu, mỗi mục có dấu kiểm.
- **Bước 3:** "Xem trước" (gợi ý (?) "Ô nào không đọc được sẽ hiện ở bước Kết quả. Dữ liệu chưa được ghi cho tới khi bấm Nhập."; "Xem trước 5 trên 126 dòng"), bảng 5 dòng đầu. Tệp mẫu là sổ yêu cầu sửa chữa tháng 11 ghi bằng Excel trước khi có bảng: mã YC-0245 đến YC-0370.
- **Bước 4, bảng có sẵn:** "Ánh xạ cột vào bảng <tên>" (gợi ý (?) về cách tự ghép), bảng có cột Cột trong tệp, Trường trong bảng, Kết quả. Mỗi hàng gồm Cột trong tệp → Trường trong bảng (ô chọn, ghi kiểu và "Bắt buộc" nếu trường có cờ bắt buộc, ví dụ "Phụ trách · Người · Bắt buộc") → Kết quả: "Khớp", "“Rất gấp” không có trong lựa chọn: để trống", "Đọc theo dd/mm/yyyy", "Khớp theo tên; “Ng. V. A” không có trong danh bạ", "Bỏ qua".
- **Bước 4, bảng mới:** "Kiểu trường cho bảng mới" (gợi ý "Đoán từ 126 dòng. Cột đầu tiên thành trường chính."), bảng Cột trong tệp, Kiểu trường, Căn cứ (ví dụ "có dòng trên 80 ký tự").
- **Bước 4, chung:** dòng cố định "Tự chụp ảnh “Trước khi nhập <tệp>” trước khi nhập" (gợi ý "Hệ thống chụp nhóm bảng Hành chính để quay lại nếu nhập sai. Ảnh giữ 30 ngày.", chip "Luôn bật") và công tắc "Chạy luồng “Khi dòng được thêm” cho các dòng nhập" (mặc định tắt).
- **Bước 5:**
  - "Đã nhập 123 / 126 dòng vào …", chip "3 dòng lỗi", dòng "Xong lúc 09:07 · 4,2 giây" và ghi chú lịch sử dòng;
  - "Các dòng không nhập được": bảng Dòng, Lý do;
  - nút "Tải báo cáo lỗi (CSV)", "Mở bảng", "Hoàn tác lần nhập" (gợi ý "Đưa cả 123 dòng vào thùng rác thành một mục, khôi phục được trong 72 giờ."). "Hoàn tác lần nhập" mở hộp xác nhận "Hoàn tác lần nhập?" / "Cả 123 dòng vừa nhập vào <bảng> sẽ vào thùng rác thành một mục, khôi phục được trong 72 giờ." / nút "Hoàn tác". Xong thì chip "Đã hoàn tác", thông báo nhanh "Đã đưa 123 dòng vào thùng rác." kèm liên kết "Mở thùng rác".
- **Cột phải khi nhập:** "Tóm tắt" (Định dạng, Tệp, Nhập vào, Dòng đầu, Ánh xạ), dòng "Bạn có thể đóng trang trong khi nhập. Xong sẽ có thông báo." Chú thích về bảng đồng bộ nằm trong ngăn kéo Hướng dẫn.
- **Xuất:**
  - "Xuất Yêu cầu sửa chữa", gợi ý (?) "Chọn kiểu xem để xuất. Bộ lọc, sắp xếp, trường ẩn của kiểu xem được giữ nguyên.";
  - danh sách nguồn xuất: Xuất cả bảng, Lưới · Tất cả phiếu, Kanban · Theo trạng thái, Lịch · Hạn xử lý, Riêng tôi · Việc tôi phụ trách, mỗi mục kèm số dòng;
  - "Xuất ra định dạng nào?": CSV, Excel, JSON, ICS, tùy chọn theo định dạng. ICS có Trường ngày và Tiêu đề sự kiện viết bằng công thức;
  - công tắc "Kèm tên trường làm dòng tiêu đề" (CSV, Excel), "Kèm mã dòng" (gợi ý "Thêm cột mã dòng nội bộ, tiện khi nhập ngược lại.");
  - ô thông tin về phạm vi quyền; chân khối có dòng "Tới 5.000 dòng thì tải ngay. Nhiều hơn thì xuất chạy nền, xong sẽ gửi tệp vào Thông báo."; nút "Xuất". Xuất xong hiện "Đã xuất xong <n> dòng" (n theo kiểu xem đã chọn), nút "Tải về <tệp>", chữ "Tệp được giữ 7 ngày trong Lịch sử xuất."
- **Cột phải khi xuất:** "Lịch sử xuất": tên tệp, nút "Tải về" (tệp còn hạn), người · lúc · số dòng, chip "Giữ tới dd/mm" (lúc xuất + 7 ngày) hoặc "Hết hạn".

## Dữ liệu
- Đích: `datasets` loại `internal`, `dataset_fields`, bảng `kobo_data.t_<id>`. Bảng mới thì tạo trường theo kiểu đoán được.
- Việc nền `jobs` cho nhập tệp và cho xuất trên 5.000 dòng (§4.4). Tệp lưu ở `files`. Tệp xuất giữ 7 ngày (§6 G4).
- Excel đọc bằng `openpyxl` (đã có).
- Mỗi dòng nhập có một mục `row_history` ghi nguồn: "nhập từ <tệp> bởi <người>".
- Hoàn tác tạo một mục `trash_items`. Trước khi nhập luôn tự tạo `snapshots` (cấu hình và dữ liệu các bảng nội bộ liên quan, giữ 30 ngày, 4a). Xong việc sinh `notifications` (4d).
- Cờ bắt buộc ở mức bảng (`dataset_fields`): dòng nhập thiếu trường bắt buộc bị từ chối, như ở mọi đường ghi khác (§6 G1).
- Xuất theo kiểu xem (`views`): giữ bộ lọc, sắp xếp, trường ẩn. Dữ liệu đọc qua `data/access.py` với quyền người xuất. Mỗi lần xuất ghi `audit_events`.
- Trường người khớp theo tên trong danh bạ người dùng của lõi.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn định dạng và đích | Người nhập | Bảng đồng bộ không chọn được |
| Chọn tệp hoặc dán | Người nhập | Đọc tệp, hiện tùy chọn và chip tiến trình |
| Bật/tắt "Dòng đầu là tiêu đề" | Người nhập | Tắt thì dòng đầu thành dữ liệu, cột đặt tên Trường 1, Trường 2… |
| Đổi trường đích ở bước 4 | Người nhập | Cập nhật cột Kết quả |
| "Nhập 126 dòng" | Người nhập | Chạy nền. Đóng trang được, xong thì có thông báo |
| "Tải báo cáo lỗi (CSV)" | Người nhập | Tải danh sách dòng lỗi kèm lý do |
| "Hoàn tác lần nhập" | Người nhập | Hộp xác nhận, rồi đưa các dòng vừa nhập vào thùng rác thành một mục (4a) |
| Chọn nguồn xuất và định dạng, bấm "Xuất" | Người xem | Tới 5.000 dòng: tạo tệp ngay, hiện "Tải về". Trên 5.000 dòng: chạy nền, tệp gửi vào Thông báo (4d) |
| Tải lại tệp trong "Lịch sử xuất" | Người đã xuất | Tải được trong 7 ngày |

## Quy tắc và thông báo
- Không nhập vào bảng đồng bộ hay nguồn ngoài (D4). Chú thích của bảng bị tắt: "Nguồn chỉ đọc, không nhập vào được".
- Giới hạn: "Tệp tối đa 15 MB, mỗi lần tối đa 5.000 dòng."
- "Ô nào không đọc được sẽ hiện ở bước Kết quả. Dữ liệu chưa được ghi cho tới khi bấm Nhập."
- Ánh xạ: "Đã tự ghép cột trong tệp với trường trong bảng theo tên. Đổi được ở dưới. Ô không hợp kiểu sẽ để trống."
- Giá trị không có trong lựa chọn thì để trống, không tự thêm lựa chọn mới.
- "Trường tính toán không nhận dữ liệu nhập: Số ngày quá hạn, Tình trạng tự tính lại sau khi nhập."
- Bảng mới: "Kiểu trường được đoán từ dữ liệu (văn bản, số, ngày, chọn một…). Đổi được sau khi nhập." và "Cột đầu tiên thành trường chính."
- Luồng: "Mặc định tắt để 126 dòng nhập không kích hoạt luồng 126 lần." Bật thì luồng vẫn chịu giới hạn 60 lần/giờ (3e).
- Ba lỗi mẫu:
  - "Hạn “31/02/2026” không phải ngày hợp lệ.";
  - "Mã dài hơn 255 ký tự (trường văn bản một dòng).";
  - "Phụ trách “Ng. V. A” không khớp người dùng nào, mà Phụ trách là trường bắt buộc của bảng."
- Hoàn tác: "Hoàn tác đưa cả 123 dòng vào thùng rác thành một mục, khôi phục được trong 72 giờ."
- Xuất: "Chỉ xuất dòng và trường bạn được thấy: bộ lọc của kiểu xem, phạm vi dòng của đơn vị, trường nhạy cảm bị bỏ nếu bạn không có quyền. Mỗi lần xuất được ghi nhật ký."
- Xuất: "Tới 5.000 dòng thì tải ngay. Nhiều hơn thì xuất chạy nền, xong sẽ gửi tệp vào Thông báo."
- Tệp xuất: "Tệp được giữ 7 ngày trong Lịch sử xuất."
- Định dạng: nhập CSV, Excel, JSON, dán từ bảng tính; xuất CSV, Excel, JSON, ICS. Không có XML.

## Trạng thái
- **Nhập:** bước 1 đến 5; đích có sẵn hoặc mới; định dạng dán; dòng đầu là dữ liệu ("Xem trước 5 trên 127 dòng (dòng tiêu đề thành dữ liệu)"); đang nhập; xong có dòng lỗi; đã hoàn tác.
- **Xuất:** chờ, đang xuất, "Đã xuất xong 41 dòng" (Lịch · Hạn xử lý: 38); tệp "Giữ tới …" hoặc "Hết hạn"; xuất chạy nền khi trên 5.000 dòng.
- **Không có quyền:** bảng không có trong danh sách đích; nguồn xuất không có trong danh sách.

## Liên quan
- Màn: 3a, 3c (xuất kiểu xem, ICS), 4a (ảnh chụp trước khi nhập, hoàn tác), 3e (luồng "Khi dòng được thêm"), 1a (tạo bảng mới từ tệp), 4d (thông báo xong việc).
- Quyết định: D1, D4; ADR 0005.
- Kế hoạch: §4.4, §4.5, §5, §6 G1 (nhập CSV, Excel, JSON, dán; trường bắt buộc), G4 (xuất CSV, Excel, JSON, ICS; tới 5.000 dòng xuất trực tiếp, tệp giữ 7 ngày), G7 (ảnh chụp trước khi nhập), §10.
- Cần bổ sung: Không có.

## Nghiệm thu
- [ ] Nhập `phong_hop.xlsx` thành bảng mới "Danh mục phòng họp": kiểu trường được đoán đúng, sửa được trên lưới ngay sau khi nhập.
- [ ] Nhập `yeu_cau_sua_chua_T11.xlsx` (126 dòng, YC-0245 đến YC-0370) vào Yêu cầu sửa chữa: 123 dòng vào; 3 dòng 17, 58, 102 lỗi đúng lý do (dòng 102 thiếu Phụ trách, trường bắt buộc của bảng); báo cáo lỗi CSV tải được.
- [ ] Trước khi ghi dòng nào, hệ thống đã tạo ảnh chụp "Trước khi nhập yeu_cau_sua_chua_T11.xlsx" ở 4a, giữ 30 ngày.
- [ ] Trước khi bấm "Nhập 126 dòng", bảng đích không có dòng mới nào.
- [ ] Bảng Nhân viên không chọn được làm đích. API nhập vào bảng đồng bộ bị từ chối.
- [ ] "Hoàn tác lần nhập" đưa 123 dòng vào thùng rác thành một mục, khôi phục được trong 72 giờ.
- [ ] Công tắc luồng tắt: luồng "Khi dòng được thêm" không chạy cho dòng nhập. Bật: luồng chạy và vẫn chịu giới hạn 60 lần/giờ.
- [ ] Tệp 16 MB hoặc 5.001 dòng bị từ chối, có thông báo giới hạn.
- [ ] Xuất "Lịch · Hạn xử lý" ra ICS được 38 sự kiện, mở được trong Outlook.
- [ ] Nhân viên không có quyền trường nhạy cảm bấm "Xuất cả bảng": tệp không có cột đó, không có dòng ngoài phạm vi dòng. Lần xuất ghi `audit_events`.
- [ ] Xuất tới 5.000 dòng tải được ngay; xuất 5.001 dòng chạy nền và gửi tệp vào Thông báo.
- [ ] Sau 7 ngày tệp xuất không tải được nữa, trạng thái là "Hết hạn".
- [ ] Không có lựa chọn XML ở cả nhập và xuất.
