# 5e · Tổng quan và chi tiết công việc

- **Mockup:** [docs/mockups/src/screens/GvInterface.jsx](../mockups/src/screens/GvInterface.jsx)
- **Giai đoạn:** G7 (mục 6 G7: trình dựng trang), §4.7, §11.1, §11.4 của kế hoạch
- **Gói:** `giao_viec` (trang "Tổng quan Giao việc", "Chi tiết công việc"). Phần tử từ phần mở rộng của gói khác:
  - `bao_cao_tuan`: nút và thẻ "Gửi báo cáo tuần", thẻ "Báo cáo tiến độ";
  - `du_an`: thẻ số "Dự án đang triển khai", hàng chờ Phê duyệt dự án, Hoàn thành việc chi tiết;
  - `knl`: "Phần trăm theo khung năng lực", "Phân bổ khung năng lực", hàng chờ Xét duyệt phiếu KNL;
  - `diem_k`: hàng chờ Duyệt K;
  - `bao_cao_tong_hop`: "Tổng hợp đơn vị" cho Giám đốc.
- **Người dùng:**
  - Mọi người thuộc đơn vị được giao `giao_viec` mức Sử dụng hoặc Quản lý. Lãnh đạo, Chuyên viên, Giám đốc thấy ba bản khác nhau của cùng trang; dữ liệu theo quyền người xem.
  - Nút "Sửa trang": chỉ đơn vị có quyền Quản lý gói.
- **Đường vào:** thanh bên "Giao việc › Tổng quan" (trang chủ của gói). Chi tiết công việc: bấm dòng ở "Việc sắp và quá hạn" hoặc ở bảng Công việc (5b); đường dẫn có tham số Mã; mục đang chọn trên thanh bên là "Công việc".
- **Người đăng nhập theo vai trò xem trước:** Lãnh đạo → Nguyễn Văn An · Trưởng phòng · Phòng Tổng hợp; Chuyên viên → Phạm Thu Hà · Chuyên viên (Chủ trì của GV-0136); Giám đốc → Trần Quốc Bảo · Giám đốc · Ban Giám đốc. Thanh bên đổi theo: Chuyên viên không có "Hồ sơ chờ duyệt" và nhóm Phòng Tổng hợp; Giám đốc thêm "Tổng hợp đơn vị", không có nhóm Phòng Tổng hợp.

## Mục đích
Mỗi người mở một trang và thấy đúng phần của mình: số liệu, việc sắp và quá hạn, hồ sơ cần xử lý. Trang chi tiết cho chủ trì báo cáo tuần, báo hoàn thành, xin gia hạn, và cho lãnh đạo xem hồ sơ của việc. Cả hai trang dựng bằng trình dựng trang, không viết mã.

## Bố cục
- **Đầu trang:** đường dẫn ("Giao việc" hoặc "Giao việc › Công việc"), tiêu đề (Chi tiết: dòng thông tin "Mã GV-0136"; khi sửa: chip "Đang sửa bản nháp"); nút "Hướng dẫn" (mô tả hai trang, xem trước, sửa trang); nhóm "Xem trước với" (Lãnh đạo, Chuyên viên, Giám đốc); nút "Sửa trang" (khi sửa: "Xong"); hai thẻ trang "Tổng quan", "Chi tiết công việc".
- **Thanh sửa** (khi sửa trang): "+ Phần tử", "Nguồn dữ liệu · 6" (Chi tiết: 4), "Sự kiện", gợi ý "Chọn phần tử để chỉnh thuộc tính" hoặc "Tham số trang: Mã = GV-0136", chọn khổ máy tính hoặc điện thoại, "Xuất bản". Phần tử đang chọn có nhãn tên kèm nút chuyển lên, chuyển xuống.
- **Trang Tổng quan:**
  - lời chào "Chào buổi sáng, {tên}", phạm vi, chip khoảng ngày "01/01/2026 – 31/12/2026";
  - nút tạo: "+ Giao việc" (Lãnh đạo) hoặc "+ Đề xuất công việc" (Chuyên viên);
  - 6 thẻ số: Tổng công việc, Hoàn thành, Đang thực hiện, Sắp hết thời lượng, Quá hạn, Dự án đang triển khai;
  - "Tình hình công việc": vành khuyên theo 6 trạng thái, giữa là tỉ lệ hoàn thành;
  - "Việc sắp và quá hạn": Mã, Tên công việc, Chủ trì (Chuyên viên: Vai trò; Giám đốc: Phòng), Hạn, Tình trạng thời hạn, Tiến độ; nhãn "Gia hạn chờ duyệt"; liên kết "Xem trong Công việc", "Xem việc của tôi" hoặc "Xem tất cả 15";
  - "Công việc lãnh đạo cần xử lý" (Giám đốc: "Hồ sơ đang chờ duyệt trong đơn vị"): lưới 8 ô đếm theo loại hồ sơ (ô số 0 mờ), tổng "n hồ sơ";
  - "Phần trăm theo khung năng lực": thanh ngang;
  - "Công việc theo nhân sự": Nhân sự, Đang thực hiện, Sắp hết thời lượng, Quá hạn, Hoàn thành, Tỉ lệ hoàn thành đúng hạn;
  - "Tổng hợp đơn vị" (Giám đốc): Phòng, Tổng, Hoàn thành, Đang thực hiện, Sắp hết thời lượng, Quá hạn, Hồ sơ chờ duyệt; 5 phòng (Phòng Tổng hợp, Phòng Kỹ thuật, Phòng Kinh doanh, Phòng Kế toán, Phòng An toàn) và dòng Tổng.
- **Trang Chi tiết công việc** (mẫu GV-0136):
  - đầu trang công việc: mã, chip "Đang thực hiện", "Quá hạn 1 ngày", "Hồ sơ gia hạn tới 10/12 đang chờ"; tên; Chủ trì, Phối hợp, Người giao, Hạn; thanh tiến độ 80%;
  - dải nút theo vai trò, ghi chú "Vai trò của bạn: …": Người giao (Lãnh đạo) có "Hủy việc", "Xem hồ sơ gia hạn (1)"; Chủ trì có "Gửi báo cáo tuần", "Báo hoàn thành", "Xin gia hạn" (mờ), "Đề nghị điều chỉnh"; Giám đốc chỉ có chip "Chỉ xem";
  - hộp thoại "Hủy công việc GV-0136?": "Hồ sơ gia hạn GH-0034 đang chờ duyệt sẽ tự đóng (“Đã đóng vì việc bị hủy”) và Phạm Thu Hà nhận thông báo. Chủ trì, Phối hợp được báo việc đã hủy.", ô "Lý do hủy (bắt buộc)", nút "Thôi", "Xác nhận hủy";
  - cột trái: "Thông tin chung" (10 trường), "Trường bổ sung · Báo cáo định kỳ", "Phân bổ khung năng lực";
  - cột phải: thẻ "Báo cáo tiến độ", "Gửi báo cáo tuần", "Báo hoàn thành", "Hồ sơ (1)" hoặc "Hồ sơ của việc (1)". Biểu mẫu báo cáo tuần có đúng các trường như 5f: Nội dung báo cáo, Kết quả đạt được, Tiến độ cá nhân, Khó khăn / vướng mắc, Đề xuất / kiến nghị, Tệp đính kèm.
- **Bảng bên khi sửa trang:** loại và tên phần tử; "Nguồn dữ liệu"; "Hiển thị" (chip 3 vai trò, công thức điều kiện, "Hiện/Ẩn với vai trò …"); "Điều kiện từng nút" (dải nút); "Sự kiện → hành động". Phần tử ẩn với vai trò đang xem hiện thành khung mờ có biểu tượng mắt gạch "Ẩn với vai trò … · {tên phần tử}".

## Dữ liệu
- **Trang:** `pages`, `page_elements`, `page_data_sources`, `page_workflow_actions` (G7). Trang Chi tiết có tham số đường dẫn Mã. Xuất bản lưu ảnh chụp (`snapshots`).
- **Nguồn dữ liệu Tổng quan** (6 dịch vụ dùng chung, §4.7): Đếm công việc theo tình trạng (tổng hợp dòng, cùng cho thẻ số và vành khuyên), Việc cần nhắc (dùng chung với luồng Nhắc hạn, 5d), Hồ sơ chờ tôi duyệt, Phân bổ KNL theo việc, Công việc theo nhân sự, Tổng hợp đơn vị (gom theo cây đơn vị của lõi, `units.parent_id`; không dùng bảng Phòng ban). Cộng nhà cung cấp "Người xem" (tên, đơn vị, vai trò) và khoảng ngày của trang.
- **Nguồn dữ liệu Chi tiết** (4): Công việc theo mã, Báo cáo tuần của việc, Hồ sơ của việc, Phân bổ KNL của việc.
- **Biểu mẫu mở từ trang:** Giao việc (đích dòng), Đề xuất công việc, Báo hoàn thành, Xin gia hạn, Điều chỉnh công việc (đích hồ sơ), Báo cáo tuần (đích dòng bảng Báo cáo tuần).
- **KNL:** tên theo danh mục 7 KNL (KNL01–KNL07); Lãnh đạo Phòng Tổng hợp thấy 38 / 24 / 21 / 17% cho KNL01–04.
- **Số liệu mẫu:** Lãnh đạo 46 / 31 / 11 / 3 / 2 / 2; Chuyên viên Phạm Thu Hà 17 / 12 / 4 / 1 / 1 / 1; Giám đốc 212 / 148 / 49 / 9 / 6 / 7.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Bấm thẻ số | Mọi người | Mở Công việc (5b) lọc theo thẻ |
| Bấm phần vành khuyên | Mọi người | Mở Công việc lọc theo Trạng thái của phần đó |
| Bấm dòng "Việc sắp và quá hạn" | Mọi người | Mở Chi tiết công việc, Mã = dòng › Mã |
| Bấm thẻ hàng chờ | Lãnh đạo | Mở Hồ sơ chờ duyệt (6b) lọc theo loại; Giám đốc chỉ xem |
| Bấm dòng "Công việc theo nhân sự" | Lãnh đạo | Mở Công việc lọc Chủ trì = người đó |
| Bấm dòng "Tổng hợp đơn vị" | Giám đốc | Mở Tổng quan của phòng đó, chỉ xem |
| "+ Giao việc", "+ Đề xuất công việc" | Lãnh đạo, Chuyên viên | Mở biểu mẫu tương ứng (6a) |
| "Gửi báo cáo tuần" → "Lưu báo cáo tuần" | Chủ trì, Phối hợp | Thêm hoặc sửa dòng bảng Báo cáo tuần |
| "Báo hoàn thành" → "Gửi hồ sơ" | Chủ trì | Tạo hồ sơ "Hoàn thành công việc"; "Lưu nháp" giữ bản nháp |
| "Xin gia hạn" | Chủ trì | Mở biểu mẫu "Xin gia hạn"; khóa khi đã có hồ sơ chờ |
| "Hủy việc" → "Xác nhận hủy" | Người giao | Bắt buộc lý do; Trạng thái = Đã hủy; lõi tự đóng hồ sơ đang chờ của việc ("Đã đóng vì việc bị hủy") và báo người gửi; hiện thông báo nhanh "Đã hủy GV-0136. GH-0034 đã đóng vì việc bị hủy; Phạm Thu Hà và Lê Minh Tâm nhận thông báo."; chip trạng thái thành "Đã hủy" |
| "Đề nghị điều chỉnh" | Chủ trì | Mở biểu mẫu "Điều chỉnh công việc", đích hồ sơ |
| "Xem hồ sơ gia hạn (1)", "Duyệt", "Trả lại" | Lãnh đạo | Mở thẻ hồ sơ; Duyệt, Trả lại dẫn tới Hồ sơ chờ duyệt (6b) |
| "Sửa trang", chọn phần tử, "Xuất bản" | Quản lý gói | Sửa bản nháp; xuất bản thành bản người dùng thấy |
| "Xem trước với vai trò" | Quản lý gói | Xem trang như vai trò đã chọn; khối người dùng và thanh bên đổi theo |

## Quy tắc và thông báo
- **Hiển thị chỉ để gọn giao diện (G7):** quyền dữ liệu do chuỗi kiểm quyền ở máy chủ quyết định, trang chạy với quyền người xem. Phần tử ẩn thì trình duyệt không nhận dữ liệu của nó.
- **Điều kiện hiển thị:**
  - nút tạo: `user_role() != 'Giám đốc'`; nhãn `if(user_role() = 'Lãnh đạo', 'Giao việc', 'Đề xuất công việc')`. Giám đốc ẩn hẳn, không có nút mờ;
  - hàng chờ: `user_role() != 'Chuyên viên'`; với Giám đốc thêm dòng "Chỉ xem · hồ sơ do lãnh đạo từng phòng duyệt.";
  - "Công việc theo nhân sự": `user_role() != 'Giám đốc'`; "Tổng hợp đơn vị": `user_role() = 'Giám đốc'`;
  - "Trường bổ sung": Loại việc có trường bổ sung.
- **Điều kiện từng nút** (chép từ mockup):
  - Gửi báo cáo tuần: `is_member(field('Chủ trì'), field('Phối hợp')) and field('Trạng thái') = 'Đang thực hiện'`;
  - Báo hoàn thành: `user() = field('Chủ trì') and field('Trạng thái') = 'Đang thực hiện'`;
  - Xin gia hạn (khóa): `user() = field('Chủ trì')`, khóa khi count(Hồ sơ đang chờ, loại = 'Gia hạn') > 0;
  - Đề nghị điều chỉnh: `user() = field('Chủ trì')`;
  - Hủy việc: `user() = field('Người giao')`;
  - Xem hồ sơ gia hạn: `user_role() = 'Lãnh đạo' and field('Hồ sơ đang chờ') > 0`.
- **Xin gia hạn khi đã có hồ sơ chờ:** nút mờ, chú thích "Đã có hồ sơ gia hạn đang chờ duyệt"; bấm thì hiện "Không thể xin gia hạn. Công việc này đã có hồ sơ gia hạn đang chờ duyệt (GH-0034, hạn mới đề xuất 10/12)."
- **Hủy việc khi còn hồ sơ chờ:** được hủy; hộp xác nhận báo trước hồ sơ sẽ tự đóng; để trống lý do thì hiện "Nhập lý do hủy." Đóng hồ sơ là quy tắc của lõi hồ sơ, không phải luồng (§11.2).
- **Báo cáo tuần:** "Báo cáo tuần 30/11–06/12 đã gửi lúc 03/12 16:40. Bạn vẫn sửa được cho tới khi báo cáo được rà soát." Sau khi rà soát (5f) báo cáo chỉ đọc.
- **Báo hoàn thành:** chỉ Chủ trì; "Hồ sơ “Hoàn thành công việc” sẽ được gửi tới Nguyễn Văn An để duyệt và chấm sao. Cần ít nhất một tệp minh chứng hoặc ghi chú kết quả." Trường "Ghi chú kết quả", "Tệp minh chứng" (có một trong hai là đủ, như 5c); tự đánh giá 1–5 sao (Rất chưa đạt, Chưa đạt, Đạt, Tốt, Rất tốt). Gửi luôn do người bấm (D3).
- **Thẻ hồ sơ GH-0034:** "Khi được duyệt, hạn của công việc sẽ tự cập nhật." (luồng "Áp kết quả gia hạn", 5d).
- **Xuất bản:** bản đang sửa tách bản người dùng thấy; khôi phục được từ ảnh chụp.

## Trạng thái
- Chế độ xem và chế độ sửa trang.
- Phần tử ẩn theo vai trò: không có ở chế độ xem, khung mờ ở chế độ sửa.
- Rỗng: "Việc sắp và quá hạn" không có dòng; hàng chờ toàn 0 (thẻ mờ).
- Lỗi quyền của nguồn dữ liệu: phần tử báo lỗi quyền, không hiện dữ liệu, phần tử khác vẫn chạy.
- Gói mở rộng chưa giao cho đơn vị: phần tử của gói đó không có trên trang.
- Chỉ đọc: Giám đốc, chip "Chỉ xem", không có nút thao tác.

## Liên quan
- Màn: 2a (trình dựng trang), 5b, 5c, 5d, 5f, 6a, 6f (báo cáo, Tổng hợp Giám đốc).
- Quyết định: D2, D3; ADR 0003, 0007, 0008, 0009.
- Kế hoạch: G7 (trình dựng trang, phần mở rộng), §4.7, §11.1 (hàng Tổng quan, Chi tiết, Tổng hợp Giám đốc), §11.3 (số đối soát 46 / 31 / 11 / 3 / 2), §11.4.
- Màn GIAOVIEC cũ: `/dashboard` (một màn, ẩn hiện theo vai trò trong mã), `/giam-doc/tong-hop`, `/tasks/:id`, `/weekly-reports/tasks/:taskId`.
- Kế hoạch đã có: dịch vụ gom theo cây đơn vị và phần tử bảng cây (§11.2, G2 + G7); hàm `user()`, `user_role()`, `is_member()`, `unit_setting()` (§11.2, G3).

## Nghiệm thu
- [ ] Lãnh đạo Phòng Tổng hợp thấy 46 / 31 / 11 / 3 / 2 / 2, vành khuyên 67,4% (31/46); khớp số đối soát §11.3.
- [ ] "Việc sắp và quá hạn" của Lãnh đạo có đúng GV-0138, GV-0136, GV-0139, GV-0141; không có GV-0133.
- [ ] Chuyên viên không thấy hàng chờ, nút tạo là "Đề xuất công việc"; Giám đốc không có nút tạo, thấy "Tổng hợp đơn vị" và hàng chờ chỉ xem (tổng 25).
- [ ] Chuyên viên gọi thẳng nguồn "Hồ sơ chờ tôi duyệt" hoặc "Tổng hợp đơn vị" bị máy chủ từ chối, dù phần tử đã ẩn.
- [ ] Phạm Thu Hà mở GV-0136: "Xin gia hạn" mờ; bấm thì hiện thông báo không thể xin gia hạn, không tạo hồ sơ nào.
- [ ] Gửi báo cáo tuần ghi một dòng bảng Báo cáo tuần; sửa được tới khi dòng được rà soát, sau đó chỉ đọc.
- [ ] "Gửi hồ sơ" Báo hoàn thành khi không có tệp minh chứng và không có ghi chú kết quả bị chặn; có một trong hai thì tạo hồ sơ Hoàn thành công việc chờ Nguyễn Văn An.
- [ ] Nguyễn Văn An hủy GV-0136 khi GH-0034 đang chờ: hộp xác nhận báo GH-0034 sẽ tự đóng; xác nhận có lý do thì GV-0136 Đã hủy, GH-0034 "Đã đóng vì việc bị hủy", Phạm Thu Hà nhận thông báo.
- [ ] Xem trước Chuyên viên: khối người dùng là Phạm Thu Hà, thanh bên không có "Hồ sơ chờ duyệt"; Giám đốc: Trần Quốc Bảo, thanh bên có "Tổng hợp đơn vị".
- [ ] Ở đơn vị chưa được giao `knl`, hai phần tử KNL không xuất hiện; chưa giao `du_an` thì không có thẻ "Dự án đang triển khai".
- [ ] Sửa trang rồi "Xuất bản": người dùng chỉ thấy bản mới sau khi xuất bản; khôi phục được bản trước.
- [ ] Đơn vị chỉ có quyền Sử dụng không thấy nút "Sửa trang"; gọi API sửa trang bị từ chối.
