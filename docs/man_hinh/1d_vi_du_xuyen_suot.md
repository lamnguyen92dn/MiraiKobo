# 1d · Từ công thức đến giao diện: phiếu quá hạn

- **Mockup:** [docs/mockups/src/screens/Journey.jsx](../mockups/src/screens/Journey.jsx)
- **Giai đoạn:** G1–G8 (mục 6 "Nghiệm thu liên thông (mockup 1d)"; §4.7)
- **Gói:** Không có (tình huống minh họa).
- **Người dùng:** đây là tình huống minh họa, không phải màn của ứng dụng. Nhân vật trong tình huống, đều ở Phòng Tổng hợp:
  - Phòng Tổng hợp sở hữu bảng "Yêu cầu sửa chữa" trong nhóm bảng "Hành chính";
  - Phạm Thu Hà (Chuyên viên, được phòng giao mức Quản lý dữ liệu của phòng): dựng và xuất bản luồng; luồng chạy với quyền của chị;
  - Nguyễn Văn An (Trưởng phòng): bấm "Nhắc ngay" ở chặng 6; là trưởng đơn vị nên nhận email khi phiếu khẩn quá hạn;
  - Đỗ Văn Long, Lê Minh Tâm (Chuyên viên): người phụ trách phiếu, nhận thông báo; cũng thấy nút "Nhắc ngay".
- **Đường vào:** không có trên thanh bên. Mở trên canvas mockup, hàng 1.

## Mục đích
Theo một phiếu sửa chữa quá hạn đi qua 6 chặng: bảng, công thức, dịch vụ, luồng, giao diện, chạy thật. Chứng minh các phần nối với nhau bằng tham chiếu, không chép cấu hình. Sau G8, tình huống này là kịch bản nghiệm thu liên thông chạy trên dữ liệu thật.

## Bố cục
- **Đầu trang:** đường dẫn "Tình huống xuyên suốt", tiêu đề "Từ công thức tới luồng tự động và giao diện", bên cạnh là "Phòng Tổng hợp" và "04/12/2026"; nút "Hướng dẫn" mở ngăn kéo gồm lời dẫn tình huống, cách xem và cách thử chặng 6.
- **Thanh chặng:** 6 nút, mỗi nút có số chặng trong vòng tròn và loại (Nguồn, Công thức, Tự động lọc, Luồng, Giao diện, Chạy thật), mỗi nút có tên và số liệu ngắn ("5 dòng · 7 trường", "3 phiếu quá hạn", "trả về 3 dòng", "08:00 T2–T6 · gọi được từ trang", "+ tiện ích Trang của tôi", "chưa chạy" / "đã chạy xong"). Giữa hai chặng là mũi tên có nhãn: "thêm trường tính", "lọc theo Tình trạng", "bước Tìm dòng trỏ tới", "nguồn dữ liệu và nút chạy luồng", "người dùng bấm".
- **Vùng chính theo chặng:**
  1. Lưới "Bảng dữ liệu › Hành chính › Yêu cầu sửa chữa" (Bảng nội bộ): Mã, Nội dung, Mức độ, Trạng thái, Hạn, Phụ trách, Đã nhắc lúc.
  2. Hai thẻ "Thêm trường" ("Số ngày quá hạn" · Công thức · số; "Tình trạng" · Công thức · văn bản) có công thức và dòng có dấu tích "Hợp lệ · kết quả: … · phụ thuộc: …"; lưới có thêm hai cột ƒ.
  3. Dịch vụ dùng chung "Phiếu quá hạn" (Tìm dòng, "Kết nối: Nội bộ"): Bảng, Điều kiện, Sắp xếp, Trả về các trường; "Chạy thử: 3 dòng", chip "Thành công · 38 ms", bảng kết quả.
  4. Luồng "Nhắc phiếu quá hạn" (chip "Đang chạy", "Chạy với quyền: Phạm Thu Hà (người xuất bản)"): sơ đồ dọc 5 bước.
  5. Trang "Theo dõi sửa chữa · Phòng Tổng hợp" (Bản nháp): 3 thẻ số, bảng, nút "Nhắc ngay" đang chọn; bên cạnh là thẻ "Sự kiện: Khi bấm" và thẻ tiện ích Trang của tôi.
  6. Trang đã xuất bản với nút "Nhắc ngay"; dưới trang là "Thông báo của Đỗ Văn Long · 2 mới" gồm hai thẻ thông báo, mỗi phiếu một thẻ; thẻ "Lần chạy #31 · khởi chạy từ trang Theo dõi sửa chữa" kèm dòng thời gian 5 bước.
- **Chân vùng chính:** "Chặng trước", "Chặng n / 6", "Chặng tiếp" (nút chính cho tới chặng 5; ở chặng 6 thành nút thường để "Nhắc ngay" là nút chính duy nhất).
- **Bảng bên "Liên kết ở chặng này":** tên chặng và lời dẫn; "Dùng lại từ chặng trước"; "Tạo ra ở chặng này"; "Nơi đang trỏ tới thứ vừa tạo" (dấu tích: đã nối; vòng tròn rỗng: "nối ở chặng n"); mục "Nếu sửa ở đây". Ở chặng 6 thêm "Thử ở chặng này": nút "Chạy từng bước (n/5)", "Làm lại", công tắc "Giả sử YC-0393 chuyển Hoàn thành".

## Dữ liệu
- **Bảng nội bộ "Yêu cầu sửa chữa"** (G1), nhóm bảng "Hành chính" của Phòng Tổng hợp, 7 trường: Mã, Nội dung, Mức độ (Bình thường, Khẩn), Trạng thái (Mới, Đang xử lý, Chờ vật tư, Hoàn thành), Hạn, Phụ trách (người), Đã nhắc lúc.
- **Trường công thức** (G3), đúng như mockup:
  - Số ngày quá hạn: `if(field('Trạng thái') = 'Hoàn thành', 0, max(0, date_diff('dd', field('Hạn'), today())))`;
  - Tình trạng: `if(field('Số ngày quá hạn') > 0, 'Quá hạn', 'Trong hạn')`.
- **Dịch vụ "Phiếu quá hạn"** (G2, `services`, loại Tìm dòng): điều kiện Tình trạng = 'Quá hạn'; sắp xếp Số ngày quá hạn giảm dần, rồi Mức độ; trả về Mã, Nội dung, Mức độ, Số ngày quá hạn, Phụ trách, Đã nhắc lúc.
- **Luồng "Nhắc phiếu quá hạn"** (G6, `automation_workflows`, `automation_nodes`): Theo lịch "08:00 thứ Hai đến thứ Sáu · hoặc khi được gọi từ trang" → Tìm dòng (dịch vụ Phiếu quá hạn) → với mỗi mục Gửi thông báo tới "Mục › Phụ trách", nội dung "Phiếu [Mã] đã quá hạn [Số ngày quá hạn] ngày" (mỗi phiếu một thông báo) → nếu Mức độ là Khẩn thì Gửi email tới trưởng đơn vị của người phụ trách → sau vòng lặp Sửa dòng hàng loạt "Đã nhắc lúc = now()".
- **Trang "Theo dõi sửa chữa"** (G7): nguồn dữ liệu là dịch vụ Phiếu quá hạn; thẻ số "Phiếu quá hạn", "Trong đó khẩn", "Đã nhắc hôm nay"; nút "Nhắc ngay" có 3 hành động: Chạy luồng Nhắc phiếu quá hạn, Hiện thông báo “Đã gửi nhắc”, Làm mới nguồn dữ liệu Phiếu quá hạn. Trang bật "Hiện trong menu" của Phòng Tổng hợp (2e).
- **Tiện ích Trang của tôi** (G8): số phiếu quá hạn của phòng, nguồn Phiếu quá hạn; được ghim cho cả phòng ở chế độ "Bố cục đơn vị" (2c).
- **Nhật ký:** `automation_workflow_runs`, `automation_node_runs`, `row_history`, `notifications`.
- **Dữ liệu mẫu** (hôm nay thứ Sáu 04/12/2026, khoảng 09:00; lần chạy theo lịch 08:00 sáng nay đã nhắc 3 phiếu):

| Mã | Nội dung | Mức độ | Trạng thái | Hạn | Phụ trách | Quá hạn | Đã nhắc lúc |
|---|---|---|---|---|---|---|---|
| YC-0386 | Sửa ổ cắm phòng họp 3A | Bình thường | Đang xử lý | 02/12 | Đỗ Văn Long | 2 ngày | 04/12 08:00 |
| YC-0390 | Thay vòi nước phòng họp 2B | Bình thường | Đang xử lý | 01/12 | Đỗ Văn Long | 3 ngày | 04/12 08:00 |
| YC-0393 | Sửa cửa kho tầng 1 | Khẩn | Chờ vật tư | 01/12 | Lê Minh Tâm | 3 ngày | 04/12 08:00 |
| YC-0398 | Thay bóng đèn hành lang tầng 3 | Bình thường | Mới | 06/12 | Lê Minh Tâm | 0 | — |
| YC-0401 | Bảo dưỡng điều hòa phòng 5A | Bình thường | Hoàn thành | 02/12 | Đỗ Văn Long | 0 | — |

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Bấm một chặng, "Chặng trước", "Chặng tiếp" | Người xem | Đổi vùng chính và bảng bên |
| Bấm "Nhắc ngay" (chặng 6) | Trưởng phòng (trong tình huống: Nguyễn Văn An), người phụ trách phiếu | Chạy luồng một lần ngoài lịch lúc 09:05; dòng thời gian đủ 5 bước; hiện "Đã gửi nhắc"; "Đã nhắc lúc" của 3 phiếu thành 04/12 09:05; người phụ trách nhận mỗi phiếu một thông báo; trang và tiện ích làm mới |
| "Chạy từng bước (n/5)", "Làm lại" | Người xem | Đi qua từng bước của lần chạy #31, hoặc đặt lại |
| Bật "Giả sử YC-0393 chuyển Hoàn thành" | Người xem | Chỉ sửa một ô dữ liệu: số phiếu quá hạn ở chặng 2, 3, 5, 6 giảm từ 3 xuống 2 |

## Quy tắc và thông báo
- **Tham chiếu, không chép:** bước Tìm dòng, nguồn dữ liệu của trang, tiện ích và công cụ trợ lý cùng giữ khóa tới dịch vụ "Phiếu quá hạn". Dịch vụ lọc theo trường công thức, không chép công thức.
- **Sửa dịch vụ có hiệu lực ngay** ở luồng, trang, tiện ích và trợ lý (§4.7); không có bước xuất bản lại.
- **Quyền khi chạy:** người bấm được kiểm quyền trước khi khởi chạy ("đã kiểm quyền người bấm"); bước Tìm dòng chạy với quyền người xuất bản luồng (Phạm Thu Hà); trang và tiện ích chạy dịch vụ với quyền người xem: "trang chạy dịch vụ với quyền người xem: người phòng khác mở trang cũng không thấy dòng của Phòng Tổng hợp."
- **Hiển thị nút:** "Hiển thị: chỉ Trưởng phòng và người phụ trách." Đây chỉ là điều kiện hiển thị; máy chủ vẫn kiểm quyền khi chạy hành động.
- **D3:** "luồng tự động không thể gửi hay duyệt hồ sơ thay người; luồng chỉ ghi bảng nội bộ và gửi thông báo."
- **"Nếu sửa ở đây:"** (đúng chữ trên mockup):
  - chặng 1: "xóa hoặc đổi tên trường Hạn, Trạng thái thì hệ thống liệt kê công thức, dịch vụ, luồng, trang đang dùng và hỏi lại trước khi làm."
  - chặng 2: "đổi công thức thì cột tính lại ngay; dịch vụ, luồng, trang, tiện ích thấy kết quả mới mà không phải sửa gì."
  - chặng 3: "sửa điều kiện thì màn này báo trước 4 nơi bị ảnh hưởng; khi lưu, luồng, trang, tiện ích và trợ lý dùng điều kiện mới ngay."
  - chặng 4: "bản đang sửa không ảnh hưởng bản đang chạy cho tới khi bấm Xuất bản. Mất quyền ghi bảng thì luồng dừng và báo người xuất bản." (Đây là bản xuất bản của luồng, khác với dịch vụ.)
  - chặng 5: "trang chạy dịch vụ với quyền người xem: người phòng khác mở trang cũng không thấy dòng của Phòng Tổng hợp."
- **Dòng thời gian lần chạy:** "Khởi chạy từ trang" ("Nguyễn Văn An (Trưởng phòng) bấm “Nhắc ngay” · ngoài lịch 08:00 · đã kiểm quyền người bấm"), "Tìm dòng · Phiếu quá hạn", "Gửi thông báo" ("3 thông báo, mỗi phiếu một thông báo tới người phụ trách · 1 email tới trưởng đơn vị (phiếu khẩn)"), "Sửa dòng hàng loạt" ("Đã nhắc lúc = 04/12 09:05 · 3 dòng · đã ghi lịch sử dòng"), "Làm mới nguồn dữ liệu". Bước Sửa dòng ghi lịch sử dòng.
- **Thông báo mẫu** (mỗi phiếu một thông báo): Đỗ Văn Long nhận hai thông báo "Phiếu YC-0390 đã quá hạn 3 ngày" và "Phiếu YC-0386 đã quá hạn 2 ngày", mỗi thông báo ghi "Từ luồng Nhắc phiếu quá hạn · 09:05". Lê Minh Tâm nhận "Phiếu YC-0393 đã quá hạn 3 ngày" (mockup không vẽ).

## Trạng thái
- **Lần chạy:** "Chưa chạy" (chip xám), "Đang chạy" (chip xanh nhạt), "Hoàn thành" (chip xanh lá). Bước chưa tới hiện mờ.
- **Thông báo người phụ trách** chỉ hiện từ bước 3 trở đi.
- **Trước khi bấm:** "Đã nhắc lúc" là 04/12 08:00 (lần chạy theo lịch); sau khi chạy xong là 04/12 09:05.
- **Nơi chưa nối:** vòng tròn rỗng kèm "(nối ở chặng n)".
- **Bước lỗi trong lần chạy thật:** theo G6 (Lỗi, Thử lại, Bỏ qua), ghi ở nhật ký bước; mockup không vẽ.
- Rỗng, không có quyền: Không có (màn minh họa).

## Liên quan
- Màn: 1c (tình huống "Nhắc phiếu quá hạn"), 3a (bảng, nhóm bảng Hành chính, lịch sử dòng), 3b (trường công thức), 3e (luồng, lịch sử chạy), 2a (trang, sự kiện "Khi bấm"), 2c (tiện ích ghim ở Bố cục đơn vị), 2e (trang hiện trong menu của đơn vị).
- Kế hoạch: mục 6 "Nghiệm thu liên thông (mockup 1d)", nghiệm thu G6 (luồng "Nhắc phiếu quá hạn" có nhánh theo mức độ), §4.7. Quyết định D3, D5.

## Nghiệm thu
- [ ] Ngày 04/12/2026, hai trường công thức cho Số ngày quá hạn lần lượt 2, 3, 3, 0, 0 và Tình trạng "Quá hạn" cho YC-0386, YC-0390, YC-0393.
- [ ] Dịch vụ "Phiếu quá hạn" chạy thử trả 3 dòng theo thứ tự YC-0393, YC-0390, YC-0386.
- [ ] Trong CSDL, bước Tìm dòng, nguồn dữ liệu của trang và tiện ích cùng trỏ một bản ghi `services`; không nơi nào lưu bản sao điều kiện.
- [ ] Nguyễn Văn An (Trưởng phòng) bấm "Nhắc ngay": lịch sử luồng có đủ 5 bước; Đỗ Văn Long nhận 2 thông báo riêng cho YC-0390, YC-0386; Lê Minh Tâm nhận 1 thông báo cho YC-0393; Nguyễn Văn An (trưởng đơn vị của Lê Minh Tâm) nhận 1 email.
- [ ] Sau lần chạy, "Đã nhắc lúc" của 3 dòng bằng thời điểm chạy, lịch sử dòng ghi lại, trang và tiện ích hiện giá trị mới mà không tải lại tay.
- [ ] Chuyển YC-0393 sang "Hoàn thành", không sửa cấu hình: dịch vụ, trang, tiện ích và lần chạy 08:00 kế tiếp (thứ Hai 07/12) đều chỉ còn 2 phiếu.
- [ ] Sửa điều kiện dịch vụ: màn sửa liệt kê đủ luồng, trang, tiện ích, công cụ trợ lý bị ảnh hưởng trước khi lưu; sau khi lưu cả bốn nơi dùng điều kiện mới ngay.
- [ ] Người phòng khác mở trang "Theo dõi sửa chữa" không thấy dòng nào của Phòng Tổng hợp.
- [ ] Người không phải Trưởng phòng hay người phụ trách (ví dụ Phạm Thu Hà) không thấy nút; gọi thẳng hành động "Chạy luồng" bị máy chủ từ chối.
- [ ] Luồng không có bước nào gửi hay duyệt hồ sơ; thêm bước như vậy bị từ chối lúc lưu (D3).
