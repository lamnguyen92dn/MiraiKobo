# 2b · Kho tính năng

- **Mockup:** [docs/mockups/src/screens/FeatureStore.jsx](../mockups/src/screens/FeatureStore.jsx)
- **Giai đoạn:** G7 (mục 6 G7 "Kho tính năng và giao gói", "Gói phụ thuộc và mở rộng gói khác"; §11.4; bảng `feature_packs`, `feature_pack_versions`, `pack_assignments`, `feature_pack_dependencies`, `pack_extensions`, `feature_pack_bundles` ở §5)
- **Gói:** Không có (màn quản trị gói).
- **Người dùng:** quản trị hệ thống (mockup: Trần Minh Quân · Quản trị hệ thống · Phòng CNTT): cài, cập nhật, giao gói. Người khác không thấy nhóm "Quản trị" trên thanh bên.
- **Đường vào:** thanh bên "Quản trị › Kho tính năng". Màn anh em: "Quản trị › Quản lý gói" (2d).

## Mục đích
Quản trị xem mọi gói tính năng ở dạng lưới (đã cài, có bản cập nhật, chưa cài), cài một gói hoặc một bộ gói, cập nhật, và xem nhanh gói đang giao cho đơn vị nào. Giao đầy đủ theo cây đơn vị, cài đặt theo đơn vị, xem trước, phiên bản, gỡ gói và duyệt gói làm ở 2d.

## Bố cục
- **Đầu trang:** đường dẫn "Quản trị", tiêu đề "Kho tính năng", nút "Hướng dẫn" và "Nhập gói từ tệp". Ngăn kéo Hướng dẫn giữ câu mô tả "Gói đóng sẵn: bảng, trang, biểu mẫu, luồng, quy tắc, công cụ trợ lý. Cài một lần, rồi giao cho đơn vị dùng hoặc tự quản lý." cùng tóm tắt mức giao, phụ thuộc giữa các gói và bộ gói.
- **Thanh lọc** (dưới tiêu đề): thẻ "Tất cả 21", "Đã cài 17", "Có bản cập nhật 3", "Chưa cài 4" (số đếm từ dữ liệu, hiện trong ô số cạnh tên thẻ; bấm để lọc lưới); ô "Tìm tính năng…" ở bên phải.
- **Lưới thẻ gói (2 cột):** biểu tượng, tên, nguồn ("Gói lõi", "Gói mẫu", "Plugin ServiceDesk", tên đơn vị với gói đơn vị chia sẻ, "Bộ gói · 10 gói", "Bộ Giao việc"), chip trạng thái ("Đã cài · v2.3.0", "Có bản 1.3.0", "Chưa cài", "10/10 gói đã cài"), mô tả. Hàng chip: chip phụ thuộc trước ("Cần: Giao việc" hoặc "Mở rộng: Giao việc, Dự án"), rồi các chip "Gồm có". Thẻ đang chọn có viền xanh.
- **Thẻ bộ gói "Bộ Giao việc"** (§11.4): nguồn "Bộ gói · 10 gói", chip "10/10 gói đã cài", chip "10 gói". Đây là thẻ chọn sẵn khi mở màn.
- **Bảng bên (gói đang chọn):**
  - tên, nguồn, chip trạng thái, mô tả; ngay dưới là nút chính theo trạng thái ("Lưu thay đổi", "Cập nhật lên <x>", "Cài và giao", với bộ gói "Giao cả bộ") và nút "Xem thử";
  - "Gồm có": số bảng, biểu mẫu, loại hồ sơ, trang, luồng, dịch vụ, tiện ích, công cụ trợ lý, quy tắc;
  - "Các gói trong bộ" (chỉ với bộ gói): mỗi gói một dòng "<tên> v<x> · cần Giao việc" (hoặc "tùy chọn", "gói chính") và chip "Đã cài" hoặc "Có bản 1.1.0";
  - "Cần gói" (`requires`): mỗi dòng "<gói> <phiên bản> trở lên" với ✓ "Đã cài 1.0.2". Nếu bản mới của gói cần phiên bản cao hơn, thêm một dòng chờ, ví dụ "Bản 1.1.0 cần Giao việc 1.1.0 trở lên · Cập nhật kèm Giao việc 1.0.2 → 1.1.0";
  - "Mở rộng khi có" (`enhances`): tên gói và phần mở rộng, ví dụ "Giao việc · Phân bổ KNL trong biểu mẫu Giao việc";
  - "Nguồn cần có": danh sách kiểm, ✓ kèm nơi có dữ liệu ("Đồng bộ từ CSDL nhân sự", "Bảng của gói", "Nguồn API · lich_cong_tac", "Có sẵn trong lõi") hoặc ✗ kèm gợi ý ("Chưa có: tạo mới khi cài");
  - "Giao cho" (không có ở bộ gói): đơn vị kèm mức (Sử dụng, Quản lý, Ẩn); gói chưa giao hiện khối trống "Chưa giao cho đơn vị nào"; nút "Giao thêm đơn vị" mở 2d;
  - mục "Quản lý": ai tự quản lý gì.

## Dữ liệu
- `feature_packs`, `feature_pack_versions`: mã gói, tên, nguồn (chính thức, đơn vị chia sẻ), danh mục, phiên bản, manifest (bảng, trang, biểu mẫu, luồng, quy tắc, công cụ trợ lý, nguồn cần có, `requires`, `enhances`, phần mở rộng, cài đặt theo đơn vị).
- `feature_pack_dependencies`: phiên bản gói, gói cần, phiên bản tối thiểu, loại `requires` hoặc `enhances`. Phụ thuộc gắn với từng phiên bản: Hồi tố 1.0.0 cần Giao việc 1.0, Hồi tố 1.1.0 cần Giao việc 1.1.0.
- `pack_extensions`: phần mở rộng một gói thêm vào gói khác (trường, bảng con, phần tử, thẻ trang, loại hồ sơ, báo cáo).
- `feature_pack_bundles`: bộ gói "Bộ Giao việc" với danh sách 10 gói và phiên bản tối thiểu.
- `pack_assignments`: gói, đơn vị, mức. "Giao cho" ở màn này là bản tóm tắt các dòng đặt riêng; sửa theo cây đơn vị ở 2d.
- `datasets`: kiểm "Nguồn cần có". Người dùng, cây đơn vị, vai trò lấy từ lõi; gói không tự tạo bảng người dùng hay phòng ban.
- `snapshots`: chụp gói và dữ liệu trước khi cập nhật hoặc gỡ.
- Dữ liệu mẫu trên mockup (khớp 2d):

| Gói | Nguồn | Trạng thái | Giao cho |
|---|---|---|---|
| Nghỉ phép | Gói lõi | Đã cài 2.3.0 | Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý |
| Quyền truy cập hệ thống | Gói lõi | Đã cài 1.8.0 | Công ty Demo Sử dụng, Phòng CNTT Quản lý |
| Đặt phòng họp | Gói lõi | Đã cài 1.2.0, đang dùng | Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý |
| Lịch công tác | Gói mẫu | Đã cài 1.2.0, có bản 1.3.0 | Công ty Demo Sử dụng, Văn phòng Công ty Quản lý |
| Yêu cầu hỗ trợ CNTT | Plugin ServiceDesk | Đã cài 3.0.1 | Công ty Demo Sử dụng, Phòng CNTT Quản lý |
| Văn bản đến và đi | Gói mẫu | Chưa cài | Văn phòng Công ty Quản lý (đặt trước) |
| Khảo sát nội bộ | Gói mẫu | Chưa cài | Phòng Tổng hợp Quản lý (đặt trước) |
| Theo dõi chấm công | Gói đơn vị chia sẻ, Phòng Tổng hợp | Đã cài 1.0.2 | Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý |
| Đăng ký xe công tác | Gói đơn vị chia sẻ, Văn phòng Công ty | Chưa cài | Văn phòng Công ty Quản lý (đặt trước) |
| Sổ tài sản | Gói đơn vị chia sẻ, Phòng Kế toán | Chưa cài | Chưa giao |
| Bộ Giao việc | Bộ gói | 10/10 gói đã cài | Giao từng gói |
| Giao việc | Bộ Giao việc | Đã cài 1.0.2, có bản 1.1.0 | Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý, Phòng Kinh doanh Ẩn, Chi nhánh Miền Trung Ẩn |
| Nhắc hạn, Báo cáo tuần, Điểm K tháng | Bộ Giao việc | Đã cài | Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý |
| Dự án | Bộ Giao việc | Đã cài 1.0.0 | Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý, Phòng PTPM Quản lý |
| Khung năng lực và đánh giá KNL | Bộ Giao việc | Đã cài 1.0.0 | Phòng Tổng hợp Quản lý, Phòng PTPM Sử dụng |
| Hồi tố | Bộ Giao việc | Đã cài 1.0.0, có bản 1.1.0, đang dùng | Phòng Tổng hợp Sử dụng |
| Kho tài liệu | Bộ Giao việc | Đã cài 1.1.0 | Công ty Demo Sử dụng, Văn phòng Công ty Quản lý |
| Báo cáo tổng hợp | Bộ Giao việc | Đã cài 1.0.0 | Công ty Demo Sử dụng, Ban Giám đốc Quản lý |
| Mức độ dùng AI | Bộ Giao việc | Đã cài 1.0.0 | Phòng Tổng hợp Sử dụng, Phòng PTPM Sử dụng |

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn thẻ lọc, tìm | Quản trị | Lọc lưới gói |
| Chọn một gói | Quản trị | Mở bảng bên của gói |
| Cài và giao | Quản trị | Kiểm `requires` và nguồn cần có; thiếu gói thì đề nghị cài kèm; cài xong mở 2d ở thẻ "Giao cho đơn vị" |
| Cập nhật lên x | Quản trị | Kiểm phiên bản tối thiểu mà bản mới cần; thiếu thì cập nhật kèm gói cần (hộp xác nhận ở 2d, ví dụ "cập nhật kèm Giao việc 1.0.2 → 1.1.0"); chụp ảnh trước; giữ dữ liệu và phần đơn vị đã sửa |
| Giao cả bộ (bộ gói) | Quản trị | Thao tác nhanh: chọn đơn vị và một mức, hệ thống đặt mức đó cho từng gói trong bộ (hộp "Giao cả bộ" ở 2d). Sau đó vẫn sửa riêng từng gói |
| Gỡ gói | Quản trị | Không có nút ở màn này; gỡ ở chi tiết gói (2d) |
| Giao thêm đơn vị | Quản trị | Mở 2d, thẻ "Giao cho đơn vị" |
| Lưu thay đổi | Quản trị | Lưu mức đã giao |
| Xem thử | Quản trị | Mở 2d, thẻ "Xem trước" (dữ liệu mẫu, không ghi gì) |
| Nhập gói từ tệp | Quản trị | Tải tệp gói; gói vào hàng chờ duyệt và đi qua cùng bộ kiểm tra tự động như gói đơn vị gửi (2d) |

## Quy tắc và thông báo
- **Mức giao gói** (§3, §4.5 bước 2): Kế thừa, Sử dụng, Quản lý, Ẩn; đơn vị con kế thừa đơn vị cha trừ khi đặt riêng (2d). Không có mức nào khác. Quyền riêng trong gói (ví dụ người được ưu tiên đặt phòng họp) là cài đặt của gói, không phải mức giao.
- **Cài xong chưa ai thấy** gói cho tới khi giao cho đơn vị.
- **Gói bắt buộc (`requires`):** cài gói thì kiểm `requires`, gồm phiên bản tối thiểu, và đề nghị cài gói còn thiếu. Không đồng ý thì không cài gì.
- **Phụ thuộc theo phiên bản:** bản mới của một gói có thể cần bản mới hơn của gói khác. Bảng bên hiện dòng chờ "Bản 1.1.0 cần Giao việc 1.1.0 trở lên · Cập nhật kèm Giao việc 1.0.2 → 1.1.0"; bấm "Cập nhật lên 1.1.0" thì hai gói cập nhật cùng lúc sau khi xác nhận.
- **Gói tùy chọn (`enhances`):** phần mở rộng chỉ hoạt động khi cả hai gói cùng được cài và cùng được giao cho đơn vị. Ví dụ: `knl` cài được khi chưa có `giao_viec`; ma trận KNL trong biểu mẫu Giao việc chỉ bật khi có cả hai.
- **Gỡ gói** làm ở 2d: không gỡ được gói đang có gói khác cần; gỡ gói tùy chọn thì gỡ sạch phần mở rộng của nó; hệ thống tự chụp ảnh gói và dữ liệu, giữ 30 ngày; đối tượng bị gỡ vào thùng rác 72 giờ.
- **Bộ gói:** "Bộ Giao việc" cài một lần 10 gói; mỗi gói vẫn giao và cập nhật riêng. Chip đếm gói đã cài, viết một kiểu: "10/10 gói đã cài". "Giao cả bộ" chỉ là thao tác nhanh, không có dòng giao riêng cho bộ. Đơn vị chỉ cần nhắc hạn và báo cáo tuần thì cài `giao_viec`, `nhac_han`, `bao_cao_tuan`.
- **Nguồn cần có:** thiếu thì không cài được cho tới khi chọn cách có dữ liệu ("Chưa có: tạo mới khi cài"). Người dùng và cây đơn vị luôn "Có sẵn trong lõi". Kênh nhắn tin (Zalo, eOffice) là máy chủ đã khai và kênh thông báo của lõi, không liệt kê trong gói.
- **Gói nhập từ tệp** phải qua kiểm tra tự động như gói đơn vị gửi lên (chỉ máy chủ đã khai, không gửi hay duyệt thay người, chỉ ghi bảng nội bộ, công cụ trợ lý chỉ đọc hoặc nháp).
- **Mục "Quản lý"** nói rõ đơn vị nào tự quản lý gì, ví dụ "Phòng Tổng hợp tự sửa loại nghỉ, tuyến duyệt và lịch lễ, không cần nhờ quản trị.", với bộ gói "Giao cả bộ đặt cùng một mức cho từng gói trong bộ. Sau đó mỗi gói vẫn giao và cập nhật riêng."
- Cài, cập nhật, gỡ, giao đều chạy qua hàng đợi việc nền khi lâu (§4.4) và ghi `audit_events`.

## Trạng thái
- **Thẻ lọc rỗng:** lưới trống.
- **Tìm không thấy:** lưới trống.
- **Gói thiếu nguồn hoặc thiếu gói bắt buộc:** dòng ✗ trong bảng bên; nút chính vẫn bấm được và dẫn vào bước bổ sung.
- **Bản mới cần gói khác mới hơn:** dòng chờ trong "Cần gói"; nút "Cập nhật lên <x>".
- **Gói chưa giao:** "Giao cho" ghi "Chưa giao cho đơn vị nào".
- **Bộ gói còn thiếu gói:** chip "n/10 gói đã cài", nút chính "Cài gói còn thiếu (k)" (xử lý ở 2d).
- **Đang cài, đang cập nhật:** trạng thái chờ trên thẻ; lỗi thì quay về ảnh chụp trước và báo lỗi.
- **Không có quyền:** người không phải quản trị không thấy mục, gọi API nhận lỗi quyền.

## Liên quan
- Màn: 2d (danh sách theo danh mục, giao theo cây đơn vị, cài đặt theo đơn vị, xem trước, phiên bản, gỡ gói, duyệt gói, hộp cập nhật kèm và "Giao cả bộ"), 5a (Bộ Giao việc), 6h (quản trị Giao việc), 2a (sửa trang của gói), 2c (khối từ gói được giao), 4a (ảnh chụp, thùng rác), 1a và 1b (nguồn cần có: CSDL nhân sự `hrm_csdl`, API `lich_cong_tac`).
- Kế hoạch: mục 6 G7; §3 "Gói tính năng", "Giao gói"; §4.5 bước 2 (`capabilities/effective.py` chỉ hiện gói được giao); §11.1 (dòng "Bật/tắt 9 module theo đơn vị"); §11.4. Quyết định D3. ADR 0008 (chia gói).
- Học từ Baserow (MIT): kho mẫu `modules/core/components/template`, mẫu do người dùng gửi có duyệt.

## Nghiệm thu
- [ ] Cài "Bộ Giao việc": đủ 10 gói được cài, mỗi gói có phiên bản riêng và cập nhật riêng được; chip bộ gói đếm đúng ("10/10 gói đã cài").
- [ ] Cập nhật Hồi tố 1.0.0 lên 1.1.0 khi Giao việc đang 1.0.2: hệ thống báo cập nhật kèm Giao việc 1.0.2 → 1.1.0; sau khi xác nhận cả hai ở 1.1.0; bấm Hủy thì không gói nào đổi.
- [ ] Cài `nhac_han` khi chưa có `giao_viec`: hệ thống đề nghị cài kèm `giao_viec`; từ chối thì không có gì được cài.
- [ ] Cài `knl` khi chưa có `giao_viec`: cài được; ma trận KNL không có trong biểu mẫu Giao việc. Cài `giao_viec` rồi giao cả hai cho Phòng Tổng hợp: ma trận hiện.
- [ ] Chọn "Bộ Giao việc": "Các gói trong bộ" liệt kê đủ 10 gói với phiên bản, loại phụ thuộc và trạng thái đang cài thật.
- [ ] "Giao cả bộ" mức Sử dụng cho Phòng Kỹ thuật: cả 10 gói có dòng giao Sử dụng ở Phòng Kỹ thuật; sửa riêng một gói sau đó không ảnh hưởng 9 gói còn lại.
- [ ] Đơn vị chỉ cài `giao_viec`, `nhac_han`, `bao_cao_tuan`: các phần cần `du_an` không hiện; Danh mục báo cáo của `bao_cao_tong_hop` (nếu cài) ẩn báo cáo cần gói chưa có.
- [ ] Gói vừa cài không hiện trên thanh bên của đơn vị nào cho tới khi giao.
- [ ] Cập nhật "Lịch công tác" lên 1.3.0: có ảnh chụp trước; trang đơn vị đã sửa giữ nguyên; khôi phục được bản cũ.
- [ ] Gói nhập từ tệp có bước gọi máy chủ chưa khai bị từ chối ở bước kiểm tra tự động.
- [ ] Không lưu được mức ngoài Kế thừa, Sử dụng, Quản lý, Ẩn.
- [ ] Trạng thái, phiên bản và nguồn của mỗi gói giống hệt 2d.
- [ ] Người không phải quản trị không mở được Kho tính năng.
