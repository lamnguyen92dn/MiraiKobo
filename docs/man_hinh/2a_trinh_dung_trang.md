# 2a · Trình dựng trang

- **Mockup:** [docs/mockups/src/screens/PageBuilder.jsx](../mockups/src/screens/PageBuilder.jsx)
- **Giai đoạn:** G7 (mục 6 G7 "Trình dựng trang"; §4.1 `element_types`, `page_data_source_types`, `page_action_types`; §4.7; bảng `pages`, `page_elements`, `page_data_sources`, `page_workflow_actions`, `snapshots` ở §5)
- **Gói:** Không có (màn nền tảng). Trang mẫu thuộc gói Đặt phòng họp.
- **Người dùng:**
  - thành viên đơn vị có quyền Quản lý với gói chứa trang (mockup: Phạm Thu Hà · Chuyên viên · Phòng Tổng hợp; Phòng Tổng hợp được giao gói Đặt phòng họp mức Quản lý và giao chị quản lý dữ liệu của phòng): sửa trang của gói cho đơn vị mình;
  - quản trị hệ thống: sửa mọi trang;
  - người chỉ có quyền Sử dụng: không mở được trình dựng, chỉ xem trang đã xuất bản.
- **Đường vào:** thanh bên "<Đơn vị> › Trang của đơn vị" (mockup: "Phòng Tổng hợp › Trang của đơn vị"); quản trị: "Quản trị › Trình dựng trang"; liên kết "Mở trình dựng trang" ở mục "Dùng ở" của 1b; tab "Xem trước" của 2d.

## Mục đích
Đơn vị tự dựng và sửa trang của gói bằng kéo thả: đặt phần tử, gắn nguồn dữ liệu, dùng biến, gắn sự kiện với hành động, đặt ai thấy phần tử. Xem trước ở ba khổ màn hình rồi xuất bản thành bản người dùng thấy.

## Bố cục
- **Đầu trang:** đường dẫn "Phòng Tổng hợp / Trang của đơn vị / Gói Đặt phòng họp", tiêu đề "Trình dựng trang", chip "Có thay đổi chưa xuất bản", bên cạnh là "Lưu tự động lúc 09:42" và "Xuất bản lần cuối 02/12 bởi Phạm Thu Hà"; bên phải là "Hướng dẫn" (ngăn kéo tóm tắt cách dùng trình dựng, bản sửa và bản xuất bản, nguồn dữ liệu và biến, hiển thị) và nút chính "Xuất bản cho…".
- **Thanh công cụ:**
  - chọn trang ("Trang: Chi tiết phòng họp");
  - "Phần tử": ô "Tìm phần tử…", cây phần tử (Phần đầu chung (mọi trang), Tiêu đề, Văn bản, Cột (2) gồm Bảng và Khung biểu mẫu với các ô con, Phần cuối chung), phần tử đang chọn được tô; nút "Thêm phần tử";
  - "Dữ liệu 4": nhóm "Dùng chung mọi trang" ("Lấy một lần khi mở ứng dụng.") và "Riêng trang này" ("Lấy khi người dùng mở trang."), ghi ngay sau tên nhóm; mỗi nguồn có tên, loại (Tìm dòng, Đọc một dòng, Gọi API đã khai), tóm tắt hoặc các ô truyền tham số; nút "Thêm nguồn dữ liệu". Nguồn "Lịch công tác" trỏ tới dịch vụ dùng chung "Lịch công tác tuần" (1b) và ghi rõ tham số trang truyền vào: `room` = "Tham số trang › ma", `from, to` = Tuần này;
  - "Biến": dấu (?) cạnh tên hộp ghi "Biến dùng trong mọi ô công thức của trang. Giá trị mẫu theo phần xem trước." Cây: Tham số trang, Người dùng hiện tại (Tên, Đơn vị, Vai trò, Trưởng đơn vị), Dữ liệu biểu mẫu, Nguồn dữ liệu;
  - "Cài đặt trang": Tên trang, Đường dẫn, Tham số, Tham số truy vấn, "Ai mở được trang" ("Mọi vai trò được giao gói" / "Chọn vai trò, đơn vị"; chọn "Mọi vai trò…" thì ghi "Mọi người ở đơn vị được giao gói Đặt phòng họp.", chọn "Chọn vai trò, đơn vị" thì hiện chip từng mục, ví dụ Phòng Tổng hợp, Văn phòng Công ty, Ban Giám đốc, mỗi chip có nút bỏ, và "Thêm vai trò, đơn vị"), "Hiện trong menu";
  - cuối thanh: chọn khổ Máy tính / Máy tính bảng / Điện thoại và "Xem trước".
  - Mỗi hộp của thanh công cụ có tiêu đề và nút đóng.
- **Hộp "Xuất bản cho…":** tiêu đề "Xuất bản “Chi tiết phòng họp”"; ô "Ai mở được trang" giống hệt ô trong Cài đặt trang (cùng hai lựa chọn, cùng danh sách chip); dòng "Đây là quyền mở trang trong Cài đặt trang: đổi ở đây là đổi ở đó."; "Trong menu: Ứng dụng › Đặt phòng họp"; "Bản đang dùng (xuất bản 02/12) được lưu thành ảnh chụp, khôi phục được trong 30 ngày."; nút "Hủy", "Xuất bản".
- **Hộp "Thêm phần tử":** ô "Tìm phần tử…", nhóm Gợi ý, Cơ bản, Bố cục, Biểu mẫu, Từ MiraiKobo.
- **Khung xem trước:** "Phần đầu chung" (thanh menu của gói: "Đặt phòng họp" · Danh mục phòng họp · Lịch đặt phòng · Lượt đặt của tôi), nội dung trang, "Phần cuối chung". Nút "+" giữa các phần tử để chèn. Phần tử đang chọn có viền xanh và thanh nút biểu tượng: kéo, lên, xuống (hoặc sang trái, sang phải trong cột), "Chọn cha", nhân bản, xóa. Mỗi phần tử có nhãn loại ("Tiêu đề · công thức", "Cột (2)", "Khung biểu mẫu").
- **Bảng bên "Thuộc tính phần tử":** "Phần tử đang chọn" và tên; bốn thẻ:
  - Chung: các ô của phần tử, nội dung là ô công thức có thẻ dữ liệu;
  - Kiểu dáng: Nền (Không / Thẻ / Nhấn mạnh), Chiều rộng (Tự động / Toàn khung), Căn lề (Trái / Giữa / Phải), Khoảng cách trên, dưới (Nhỏ / Vừa / Lớn);
  - Hiển thị: "Ai thấy phần tử này" ("Mọi người mở được trang" / "Theo vai trò"), Cho phép, Trừ, "Chỉ hiện khi" (dấu (?): "Điều kiện hiển thị không thay cho phân quyền dữ liệu."), công tắc "Xem thử như phòng đang bảo trì";
  - Sự kiện: tên sự kiện, chip "3 hành động · chạy lần lượt", danh sách hành động có số thứ tự và các ô ánh xạ, "Thêm hành động". Phần tử không có sự kiện thì thẻ này hiện khối trống.

## Dữ liệu
- `pages`: tên, đường dẫn có tham số (`/phong-hop/:ma`), tham số truy vấn (`ngay`), quyền mở trang, chỗ hiện trong menu, bản đang sửa và bản đã xuất bản. Quyền mở trang chỉ lưu một chỗ; Cài đặt trang và hộp "Xuất bản cho…" cùng đọc, ghi chỗ đó.
- `page_elements`: loại, phần tử cha, vị trí trong khung chứa, thứ tự, cấu hình (ô công thức), kiểu dáng (chỉ bố cục), `visibility` / `role_type` / `roles`, điều kiện hiển thị (công thức). Phần đầu, phần cuối dùng chung mọi trang của gói.
- `page_data_sources`: dùng chung hoặc riêng trang; mỗi nguồn trỏ tới một dịch vụ (§4.7) và giữ cách truyền tham số của trang vào dịch vụ, không chép cấu hình dịch vụ.
- `page_workflow_actions`: phần tử, sự kiện, thứ tự, loại hành động, cấu hình.
- `snapshots`: ảnh chụp mỗi lần xuất bản.
- Dữ liệu mẫu (gói Đặt phòng họp):
  - nguồn dùng chung "Danh mục phòng" (Tìm dòng, bỏ phòng Ngừng dùng);
  - nguồn riêng trang "Phòng" (Đọc một dòng, Mã dòng = "Tham số trang › ma"), "Lịch đặt của phòng" (Tìm dòng, Phòng = tham số ma, tuần này), "Lịch công tác" (dịch vụ dùng chung "Lịch công tác tuần" gọi API đã khai, xem 1b; trang truyền `room` = "Tham số trang › ma", `from, to` = tuần này);
  - tham số `ma` = P3A cho phần xem trước.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn trang | Người sửa trang | Mở trang khác của gói |
| Thêm phần tử ("+", "Thêm phần tử") | Người sửa trang | Chèn phần tử vào vị trí đã chọn |
| Kéo, lên, xuống, sang trái, sang phải, Chọn cha, nhân bản, xóa | Người sửa trang | Đổi vị trí hoặc cây phần tử; lưu tự động |
| Sửa ô ở thẻ Chung | Người sửa trang | Nội dung lấy từ nguồn dữ liệu và biến qua công thức |
| Đặt Hiển thị | Người sửa trang | Ẩn hoặc hiện phần tử theo vai trò và điều kiện |
| Thêm, sắp xếp hành động ở thẻ Sự kiện | Người sửa trang | Hành động chạy lần lượt khi sự kiện xảy ra |
| Thêm, sửa nguồn dữ liệu | Người sửa trang | Chọn dịch vụ có sẵn hoặc khai dịch vụ mới |
| Sửa Cài đặt trang | Người sửa trang | Đổi đường dẫn, tham số, quyền mở trang, chỗ trong menu |
| Đổi "Ai mở được trang" (ở Cài đặt trang hoặc hộp "Xuất bản cho…") | Người sửa trang | Đổi cùng một thiết lập quyền mở trang; mở chỗ kia thấy ngay giá trị mới |
| Đổi khổ màn hình | Người sửa trang | Khung xem trước đổi rộng: 100%, 620px, 380px; cột xếp lại |
| Xem trước | Người sửa trang | Mở trang như người dùng thấy, dữ liệu theo quyền người sửa |
| Xuất bản cho… → Xuất bản | Người sửa trang | Xem lại và sửa người được mở trang, rồi xuất bản: bản đang dùng được lưu ảnh chụp, bản mới thay bản người dùng đang thấy |

## Quy tắc và thông báo
- **Không chủ đề riêng (D0, §2 nguyên tắc 7):** Kiểu dáng chỉ chọn bố cục. Không có ô màu, phông, bo góc; mọi trang dùng `styles.css`.
- **Hiển thị không phải phân quyền:** "Điều kiện hiển thị không thay cho phân quyền dữ liệu." Nguồn dữ liệu chạy ở máy chủ qua chuỗi kiểm quyền với quyền người xem. Phần tử bị loại trừ không được gửi xuống trình duyệt.
- **Hành động có sẵn** (§4.1 `page_action_types`): hiện thông báo, mở trang, làm mới nguồn dữ liệu, tạo/sửa/xóa dòng nội bộ, gọi HTTP tới máy chủ đã khai, gửi email, chạy luồng tự động, mở biểu mẫu điền sẵn, hỏi trợ lý. **Không có:** gửi hồ sơ, phê duyệt, ghi vào nguồn ngoài (D3, D4). Kiểm cả lúc lưu và lúc chạy.
- **Chỉ trả trường trang dùng:** nguồn chỉ trả các trường được phần tử tham chiếu (`formula_property_extractor`).
- **Nguồn dùng chung** lấy một lần khi mở ứng dụng; **nguồn riêng trang** lấy khi mở trang.
- **Trang chỉ mở trong MiraiKobo** sau khi đăng nhập. Không trang công khai, không tên miền riêng.
- **Ai mở được trang:** chỉ trong số vai trò, đơn vị được giao gói (chuỗi kiểm quyền bước 2). "Chọn vai trò, đơn vị" thu hẹp thêm.
- **"Xuất bản cho…" là quyền mở trang:** hộp xuất bản hiện và cho sửa đúng thiết lập "Ai mở được trang" của Cài đặt trang, không phải nơi lưu thứ hai (mục 6 G7 "Xuất bản"). Chữ trên hộp: "Đây là quyền mở trang trong Cài đặt trang: đổi ở đây là đổi ở đó."
- **Dịch vụ dùng chung đổi là trang đổi:** trang chỉ giữ khóa trỏ tới dịch vụ, nên sửa dịch vụ (ví dụ bộ lọc của "Lịch công tác tuần" ở 1b) có hiệu lực ngay với trang, kể cả bản đã xuất bản. Tham số `from`, `to`, `room` do trang truyền vào; dịch vụ không tự đọc tham số trang (§4.7).
- **Bản sửa tách bản xuất bản:** chip "Có thay đổi chưa xuất bản" khi bản sửa khác bản đã xuất bản. Xuất bản lưu ảnh chụp bản đang dùng, giữ 30 ngày, khôi phục được.
- **Điều kiện mẫu:** `get('data_source.Phòng.Tình trạng') != 'Bảo trì'`. Khi ẩn, khung xem trước ghi: "Phòng đang bảo trì: khung này đang ẩn theo điều kiện hiển thị."
- **Sự kiện mẫu** "Khi gửi biểu mẫu (nút gửi)":
  1. Tạo dòng: Bảng Lịch đặt phòng; Phòng = "Tham số trang › ma"; Ngày, khung giờ = "Biểu mẫu › Ngày", "Khung giờ"; Người đặt = "Người dùng hiện tại";
  2. Hiện thông báo “Đã đặt phòng họp 3A chiều 08/12”;
  3. Làm mới nguồn dữ liệu "Lịch đặt của phòng".
- **Phần tử không có sự kiện:** "Phần tử này không có sự kiện. Chọn nút hoặc khung biểu mẫu để gắn hành động."
- **Trang của gói:** đơn vị Quản lý sửa trang cho đơn vị mình. Cập nhật gói giữ phần đơn vị đã sửa (xem 2d, thẻ Phiên bản).
- Mọi thay đổi cấu hình trang ghi `audit_events`.

## Trạng thái
- **Có thay đổi chưa xuất bản:** chip vàng ở tiêu đề; người dùng vẫn thấy bản cũ.
- **Hộp "Xuất bản cho…" mở:** hai chế độ của "Ai mở được trang" như Cài đặt trang; đổi ở hộp thì Cài đặt trang cũng đổi.
- **Đang xem khổ máy tính bảng, điện thoại:** khung hẹp lại; Cột (2) thành 1 cột ở điện thoại.
- **Chưa chọn phần tử có sự kiện:** câu "Phần tử này không có sự kiện…".
- **Phần tử ẩn theo điều kiện:** ghi chú thay cho phần tử trong khung xem trước.
- **Nguồn dữ liệu lỗi quyền:** phần tử vẫn nằm trên trang, nguồn trả lỗi quyền, phần tử báo không có quyền xem.
- **Không có quyền:** người chỉ có quyền Sử dụng không thấy mục "Trang của đơn vị"; mở đường dẫn trình dựng nhận lỗi quyền.

## Liên quan
- Màn: 1b (nguồn API, "Dùng ở"), 1c (tình huống "Đặt phòng từ trang"), 1d (trang "Theo dõi sửa chữa", nút chạy luồng), 3a (bảng Danh mục phòng họp, Lịch đặt phòng), 3d (phần tử "Biểu mẫu đã tạo"), 3e (hành động chạy luồng), 2b, 2d (gói, quyền Quản lý), 2c (phần tử "Khối từ gói"), 4a (ảnh chụp, khôi phục), 5e (trang Tổng quan Giao việc dựng bằng màn này).
- Quyết định: D0, D3, D4. §2 nguyên tắc 2, 7. §4.5, §4.7. Mục 6 G7 "Khác Baserow".
- Học từ Baserow (MIT): `contrib/builder`, logic thuần của `modules/builder`; phần trong `enterprise/` không chép.
- Kế hoạch G7 đã thêm phần tử "Lưới nhập" (bảng con lưu cùng dòng cha, quy tắc tổng theo cột), phần tử bảng cây và dịch vụ gom theo cây đơn vị (§11.2); trang mẫu này không dùng nên mockup không vẽ.

## Nghiệm thu
- [ ] Phòng Tổng hợp dựng trang "Chi tiết phòng họp" bằng kéo thả: tiêu đề lấy từ nguồn "Phòng" (`ma` = P3A cho "Phòng họp 3A"), bảng lịch đặt, khung biểu mẫu có sự kiện Tạo dòng rồi làm mới bảng; gửi biểu mẫu thì bảng hiện lượt mới.
- [ ] Người có vai trò "Cộng tác viên" hoặc "Thực tập sinh" không thấy phần tử bị loại trừ, kể cả trong dữ liệu trả về trình duyệt.
- [ ] Đổi Tình trạng phòng P3A thành "Bảo trì": khung biểu mẫu ẩn; đổi lại thì hiện.
- [ ] Người không có quyền đọc bảng "Lịch đặt phòng": nguồn dữ liệu trả lỗi quyền dù phần tử vẫn trên trang.
- [ ] Trang hiện đúng ở ba khổ: máy tính 2 cột, máy tính bảng 620px 2 cột, điện thoại 380px 1 cột.
- [ ] Xuất bản, sửa tiếp, rồi khôi phục bản trước từ ảnh chụp: người dùng thấy lại bản trước.
- [ ] Trong hộp "Xuất bản cho…" chuyển sang "Chọn vai trò, đơn vị" và bỏ Ban Giám đốc: mở Cài đặt trang thấy đúng danh sách mới; sau khi xuất bản, người Ban Giám đốc không mở được `/phong-hop/P3A`. Chỉ có một bản ghi quyền mở trang trong `pages`.
- [ ] Đổi bộ lọc của dịch vụ "Lịch công tác tuần" ở 1b: trang đã xuất bản thấy kết quả mới ngay, không cần xuất bản lại; `room` vẫn lấy từ tham số `ma` của trang.
- [ ] Menu "Thêm hành động" không có gửi hồ sơ, phê duyệt, ghi nguồn ngoài; gọi API lưu hành động như vậy bị từ chối.
- [ ] Phản hồi của nguồn "Phòng" chỉ chứa các trường trang dùng.
- [ ] Người chỉ có quyền Sử dụng với gói không mở được trình dựng; người của đơn vị không được giao gói không mở được `/phong-hop/P3A`.
- [ ] Thẻ Kiểu dáng không có ô màu, phông, bo góc.
