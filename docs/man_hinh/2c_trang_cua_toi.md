# 2c · Trang của tôi

- **Mockup:** [docs/mockups/src/screens/Workspace.jsx](../mockups/src/screens/Workspace.jsx)
- **Giai đoạn:** G8 (mục 6 G8; §4.6, §4.7; bảng `home_layouts`, `unit_pinned_blocks` ở §5)
- **Gói:** Không có (màn nền tảng).
- **Người dùng:** mọi người đã đăng nhập (mockup: Vũ Hoàng Nam · Nhân viên · Phòng PTPM). Mỗi người chỉ sửa bố cục của mình. Tiện ích ghim do quản trị đơn vị đặt ở chế độ "Bố cục đơn vị" của chính màn này; nhân viên không bỏ được.
- **Đường vào:** thanh bên "Không gian › Trang của tôi". Là trang chủ sau khi đăng nhập.

## Mục đích
Trang chủ riêng của mỗi người: tiện ích do đơn vị ghim cộng tiện ích người đó tự thêm. Mỗi tiện ích lấy dữ liệu từ đúng một dịch vụ mà người xem được đọc. Người dùng tự sắp xếp, đổi cỡ, lọc theo thời gian, hoặc nhờ trợ lý dựng tiện ích rồi tự bấm "Xong" để lưu.

## Bố cục
- **Thanh bên:** Không gian (Trang của tôi), Ứng dụng (Nghỉ phép, Quyền truy cập, Đặt phòng họp, Hồ sơ của tôi, Giao việc). Khối người dùng: Vũ Hoàng Nam · Nhân viên · Phòng PTPM.
- **Đầu trang:** ngày ("Thứ Sáu, 04/12/2026"), lời chào ("Xin chào, Nam"), một câu tóm tắt việc cần chú ý ("Bạn có 1 hồ sơ chờ duyệt và 1 yêu cầu hỗ trợ đang mở."). Nút "Tùy chỉnh trang"; trong chế độ sửa thành "Xong" (nút chính) và có thêm "Hủy", "Đặt lại mặc định", "Thêm tiện ích". Khi có tiện ích chưa lưu, cạnh các nút có dòng "1 tiện ích mới chưa lưu".
- **Thanh bộ lọc trang:** "Thời gian" với Hôm nay / Tuần này / Tháng này và khoảng ngày ("04/12", "30/11 – 06/12", "01/12 – 31/12"). Trong chế độ sửa có "Áp dụng cho 1 tiện ích".
- **Lưới tiện ích 6 cột.** Mỗi tiện ích có tiêu đề, mô tả, nội dung, chân ghi dịch vụ ("Dịch vụ …"). Chế độ sửa thêm tay kéo ⋮⋮, góc đổi cỡ, menu ··· và một ô trống nét đứt "+ Thêm tiện ích" ở cuối lưới. Nhãn phụ: "Lọc: Tuần này", "Đơn vị ghim", "Trợ lý vừa thêm". Tiện ích mẫu theo thứ tự:
  - Phép năm còn lại (số tổng hợp, rộng 2): 9 ngày;
  - Hồ sơ chờ duyệt (số tổng hợp, rộng 2): 1 hồ sơ;
  - Yêu cầu hỗ trợ đang mở (số tổng hợp, rộng 2): 1 phiếu, "SD-20419 · Cấp lại mật khẩu VPN";
  - Thông báo của đơn vị (danh sách, rộng 3, đơn vị ghim);
  - Lịch tuần này (danh sách, rộng 3, đơn vị ghim): cuộc họp Nam tham dự 30/11 – 06/12;
  - Giờ làm 7 ngày làm việc gần nhất (biểu đồ cột, rộng 4);
  - Tháng 12/2026 (lịch, rộng 2): "Ngày bạn có họp hoặc đi công tác", chú giải "Có họp", "Đi công tác";
  - Lịch họp của phòng (danh sách, rộng 3, nhận bộ lọc trang): tiện ích trợ lý vừa dựng, nhãn "Trợ lý vừa thêm", chưa lưu.
- **Bảng bên "Cài đặt tiện ích"** (chỉ ở chế độ sửa): loại và tiêu đề; với tiện ích trợ lý vừa dựng có dòng "Trợ lý dựng tiện ích này từ câu “thêm lịch họp tuần này của phòng tôi”. Bấm Xong để lưu vào trang của bạn, hoặc Hủy để bỏ."; Tiêu đề, Mô tả; nhóm "Dữ liệu" (Dịch vụ, Bộ dữ liệu, Tham số truyền vào, Gộp từ, Trường, Tóm tắt, Cột hiện, Sắp xếp, Số dòng… tùy loại); "Bộ lọc của tiện ích" (các điều kiện nối bằng "Và", "+ Thêm điều kiện"); công tắc "Nhận bộ lọc trang “Thời gian”"; nút "Xem dữ liệu nguồn", "Xóa tiện ích".
- **Hộp "Thêm tiện ích":** ô "Tìm tiện ích và bộ lọc…"; nhóm "Tiện ích" (Số tổng hợp, Biểu đồ, Biểu đồ tròn, Danh sách "Dòng lấy từ một dịch vụ", Lịch "Ngày lấy từ một dịch vụ", Từ gói được giao) và "Bộ lọc" (Lọc theo giá trị, Lọc theo ngày, Lối tắt); dòng "Chỉ hiện dịch vụ bạn được đọc. Bạn cũng có thể nhờ Trợ lý: “thêm lịch họp tuần này của phòng tôi”."

## Dữ liệu
- `home_layouts`: theo người; mỗi tiện ích có loại, vị trí, rộng (2, 3 hoặc 4 cột), tiêu đề, mô tả, khóa tới **đúng một** dịch vụ (§4.7), cách truyền tham số vào dịch vụ, kiểu xem, trường, cách tóm tắt, bộ lọc riêng, cờ nhận bộ lọc trang, nhãn nguồn tạo (người dùng hay trợ lý).
- `unit_pinned_blocks`: đơn vị, tiện ích, vị trí mặc định. Người dùng chỉ lưu vị trí và cỡ của tiện ích ghim trong `home_layouts`.
- `services`: tiện ích không tự truy vấn; chạy dịch vụ với quyền người đang xem. Dịch vụ của các tiện ích mẫu:

| Tiện ích | Dịch vụ | Loại | Dữ liệu |
|---|---|---|---|
| Phép năm còn lại | Phép năm của tôi | Tổng hợp dòng | Bộ dữ liệu Tổng hợp phép (đồng bộ từ CSDL nhân sự `hrm_csdl`, 1a) |
| Hồ sơ chờ duyệt | Hồ sơ của tôi | Tổng hợp dòng | Hồ sơ thủ tục lõi |
| Yêu cầu hỗ trợ đang mở | Phiếu hỗ trợ của tôi | Tổng hợp dòng | Bản ghi plugin ServiceDesk (`plugin_records`) |
| Thông báo của đơn vị | Thông báo đang hiệu lực | Tìm dòng | Bảng nội bộ Thông báo đơn vị |
| Lịch tuần này | Lịch công tác tuần (1b) | Gọi API đã khai | API Lịch công tác; tiện ích truyền `from, to` = tuần này, `room` để trống; lọc "Người tham dự chứa tôi" |
| Giờ làm 7 ngày | Giờ làm theo ngày | Tổng hợp dòng | Bộ dữ liệu Chấm công (đồng bộ từ CSDL nhân sự, 1a) |
| Tháng 12/2026 | Lịch họp và công tác | Dịch vụ gộp | Gộp Lịch đặt phòng họp và Lịch công tác tuần; tiện ích truyền `from, to` = tháng đang xem |
| Lịch họp của phòng | Lịch công tác tuần (1b) | Gọi API đã khai | Tiện ích truyền `from, to` từ bộ lọc trang "Thời gian", `room` để trống; lọc "Đơn vị tham dự chứa Phòng PTPM" |

- Hai tiện ích "Lịch tuần này" và "Lịch họp của phòng" dùng chung một dịch vụ; mỗi tiện ích tự truyền tham số của mình. Mục "Dùng ở" của 1b liệt kê tiện ích ghim "Lịch tuần này" (Phòng PTPM ghim cho 46 người).
- Thư viện "Từ gói được giao": khối do các gói giao cho đơn vị của người dùng khai (G7).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Tùy chỉnh trang | Người dùng | Vào chế độ sửa |
| Xong | Người dùng | Lưu bố cục, kể cả tiện ích trợ lý vừa dựng; ra chế độ xem |
| Hủy | Người dùng | Bỏ mọi thay đổi chưa lưu, kể cả tiện ích trợ lý vừa dựng; ra chế độ xem |
| Chọn Hôm nay / Tuần này / Tháng này | Người dùng | Truyền khoảng ngày vào tham số `from`, `to` của dịch vụ ở các tiện ích bật "Nhận bộ lọc trang"; nhãn "Lọc: …" đổi theo |
| Kéo, đổi cỡ tiện ích | Người dùng | Đổi vị trí, rộng 2/3/4 cột; áp dụng cả với tiện ích ghim |
| Bấm vào tiện ích (chế độ sửa) | Người dùng | Mở cài đặt tiện ích ở bảng bên |
| Sửa tiêu đề, dịch vụ, bộ lọc | Người dùng | Đổi tiện ích của mình; tiện ích ghim chỉ đọc |
| Bật/tắt "Nhận bộ lọc trang “Thời gian”" | Người dùng | Tiện ích nhận hoặc không nhận khoảng ngày của trang |
| Thêm tiện ích (nút hoặc ô "+ Thêm tiện ích") | Người dùng | Mở hộp chọn; chọn một mục thì thêm tiện ích mới, lưu khi bấm "Xong" |
| Xem dữ liệu nguồn | Người dùng | Mở dịch vụ hoặc bộ dữ liệu của tiện ích, theo quyền người xem |
| Xóa tiện ích | Người dùng | Bỏ tiện ích tự thêm; khóa với tiện ích ghim |
| Đặt lại mặc định | Người dùng | Bố cục về mặc định của đơn vị; tiện ích tự thêm bị bỏ |
| Nhờ trợ lý thêm tiện ích | Người dùng, trợ lý | Trợ lý mở chế độ sửa và dựng tiện ích với nhãn "Trợ lý vừa thêm"; chưa lưu cho tới khi người dùng bấm "Xong" |
| Ghim, bỏ ghim tiện ích cho cả đơn vị | Quản trị đơn vị | Ở chế độ "Bố cục đơn vị" của Trang của tôi (không vẽ ở mockup này, vì Nam không có quyền); lưu vào `unit_pinned_blocks`, mọi người trong đơn vị thấy ngay |

## Quy tắc và thông báo
- **Một tiện ích, một dịch vụ (§4.7, G8):** mỗi tiện ích trỏ tới đúng một dịch vụ. Lịch cần nhiều nguồn thì dùng một dịch vụ gộp (ví dụ "Lịch họp và công tác"), không gắn hai nguồn vào một tiện ích.
- **Tham số do tiện ích truyền:** dịch vụ không tự đọc bộ lọc trang. Tiện ích truyền `from`, `to` từ bộ lọc "Thời gian" hoặc giá trị cố định; ghi chú công tắc: "Truyền khoảng ngày vào tham số from, to của dịch vụ". Tắt thì: "Đang tắt: tiện ích không đổi theo bộ lọc trang".
- **Quyền người xem:** mọi tiện ích chạy dịch vụ qua chuỗi kiểm quyền với quyền người đang xem. "Chỉ hiện dịch vụ bạn được đọc."
- **Tiện ích ghim:** không có menu ···, không xóa, không sửa nguồn, không đổi cờ nhận bộ lọc trang. "Do Phòng PTPM ghim cho cả phòng. Bạn đổi được vị trí và kích thước; không xóa, không sửa nguồn được."
- **Ai ghim:** quản trị đơn vị ghim hoặc bỏ ghim ở chế độ "Bố cục đơn vị" của Trang của tôi (G8). Nhân viên không có chế độ này.
- **Bố cục riêng:** đổi bố cục chỉ ghi vào `home_layouts` của người đó.
- **Lưới:** 6 cột; tiện ích rộng 2, 3 hoặc 4 cột.
- **Trợ lý (§4.6, chế độ C):** thêm tiện ích là thay đổi riêng của người dùng, không phải hồ sơ. Trợ lý chỉ dựng tiện ích trong bố cục đang sửa của chính người hỏi, với dịch vụ người đó đọc được; người dùng bấm "Xong" thì mới lưu, bấm "Hủy" thì bỏ. Trợ lý không ghim cho đơn vị, không sửa tiện ích ghim.
- **Thư viện khối** chỉ gồm khối của gói được giao cho đơn vị người dùng (chuỗi kiểm quyền bước 2).
- **Biểu đồ** tự viết, chỉ học giao diện tiện ích biểu đồ trả phí của Baserow (§9).
- **Fail-closed:** dịch vụ lỗi hoặc mất quyền thì tiện ích báo lỗi, không hiện số 0 hay danh sách rỗng.
- Danh sách trống trong khoảng lọc: "Không có cuộc họp trong khoảng này."

## Trạng thái
- **Chế độ xem:** không có tay kéo, menu, bảng bên, ô "+ Thêm tiện ích"; nút "Tùy chỉnh trang".
- **Chế độ sửa:** nút "Xong" (chính), "Hủy", "Đặt lại mặc định", "Thêm tiện ích"; bảng bên mở.
- **Trợ lý vừa dựng tiện ích (mặc định của mockup):** chế độ sửa, tiện ích "Lịch họp của phòng" ở cuối lưới có nhãn "Trợ lý vừa thêm", đầu trang ghi "1 tiện ích mới chưa lưu". Bấm "Xong": tiện ích được lưu, nhãn mất. Bấm "Hủy": tiện ích biến mất.
- **Chưa chọn tiện ích:** "Chưa chọn tiện ích nào" / "Bấm vào một tiện ích để xem và sửa cài đặt của nó."
- **Tiện ích ghim được chọn:** ô cài đặt chỉ đọc, "Xóa tiện ích" khóa, công tắc bộ lọc trang khóa.
- **Danh sách rỗng:** câu riêng của tiện ích.
- **Dữ liệu đang tính:** biểu đồ ghi "Hôm nay đang tính tới 12:00", cột hôm nay vẽ khác màu.
- **Đang tải, lỗi dịch vụ, mất quyền:** từng tiện ích hiện trạng thái riêng; các tiện ích khác không bị ảnh hưởng.
- **Người mới:** bố cục mặc định gồm tiện ích ghim của đơn vị.

## Liên quan
- Màn: 1a (Chấm công, Tổng hợp phép), 1b (dịch vụ "Lịch công tác tuần", mục "Dùng ở"), 1c (tình huống "Tiện ích trên Trang của tôi"), 1d (tiện ích "Phiếu quá hạn"), 2b, 2d (gói được giao, "Khối từ gói"), 4d (thông báo, email gom).
- Quyết định: §4.5, §4.6, §4.7. Mục 6 G8.
- Học từ Baserow (MIT): `contrib/dashboard`, `modules/dashboard` (tiện ích số liệu, bộ lọc ngày, nhãn "Lọc: …").
- Chưa có mockup cho chế độ "Bố cục đơn vị" (quản trị đơn vị ghim, bỏ ghim, đặt vị trí mặc định).
- Loại "dịch vụ gộp" chưa có trong danh sách `service_types` ở §4.1; cần khai khi làm G8.

## Nghiệm thu
- [ ] `NT-2c-01` Nam kéo, đổi cỡ, xóa tiện ích; Trang của tôi của người khác cùng Phòng PTPM không đổi.
- [ ] `NT-2c-02` Nam không xóa được "Thông báo của đơn vị" và "Lịch tuần này": nút "Xóa tiện ích" khóa và API xóa trả lỗi quyền.
- [ ] `NT-2c-03` Quản trị Phòng PTPM ghim một tiện ích mới ở chế độ "Bố cục đơn vị" thì mọi người trong phòng thấy ngay, không ẩn được; bỏ ghim thì tiện ích biến mất ở mọi người.
- [ ] `NT-2c-04` Công cụ thêm tiện ích của trợ lý, gọi với dịch vụ "Lịch công tác tuần" và điều kiện "Đơn vị tham dự chứa Phòng PTPM", dựng tiện ích Danh sách nháp có nhãn "Trợ lý vừa thêm"; `home_layouts` không đổi cho tới khi Nam bấm "Xong"; bấm "Hủy" thì không lưu. Việc hiểu câu "thêm lịch họp tuần này của phòng tôi" do vai đánh giá kiểm (§4.6).
- [ ] `NT-2c-05` Mỗi tiện ích trong `home_layouts` trỏ tới đúng một dịch vụ; tiện ích Tháng 12/2026 dùng dịch vụ gộp "Lịch họp và công tác".
- [ ] `NT-2c-06` Chọn "Hôm nay": tiện ích Lịch họp của phòng chỉ còn "Họp nhanh dự án HRM"; dịch vụ nhận `from` = `to` = 04/12; các tiện ích không nhận bộ lọc trang giữ nguyên.
- [ ] `NT-2c-07` Đổi bộ lọc của dịch vụ "Lịch công tác tuần" ở 1b: cả "Lịch tuần này" và "Lịch họp của phòng" thấy kết quả mới ngay.
- [ ] `NT-2c-08` Tiện ích "Phép năm còn lại" của Nam trả 9 ngày; dữ liệu trả về chỉ có dòng của Nam.
- [ ] `NT-2c-09` Hộp "Thêm tiện ích" chỉ liệt kê dịch vụ Nam đọc được; mục "Từ gói được giao" chỉ có khối của gói giao cho Phòng PTPM.
- [ ] `NT-2c-10` Không lưu được tiện ích rộng 1, 5 hay 6 cột.
- [ ] `NT-2c-11` API Lịch công tác lỗi: hai tiện ích dùng "Lịch công tác tuần" và tiện ích lịch tháng báo lỗi; các tiện ích khác vẫn hiện.
- [ ] `NT-2c-12` "Đặt lại mặc định" đưa bố cục về mặc định của đơn vị và giữ đủ tiện ích ghim.
