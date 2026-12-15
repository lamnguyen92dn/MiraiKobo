# 1a · Kết nối CSDL và đồng bộ bảng

- **Mockup:** [docs/mockups/src/screens/Main.jsx](../mockups/src/screens/Main.jsx)
- **Giai đoạn:** G2 (mục 6 G2; §4.2, §4.4, §4.7; bảng `data_connections`, `dataset_sources`, `sync_runs` ở §5). Chế độ "Đồng bộ" và "Nhập một lần" cần bảng nội bộ của G1.
- **Gói:** Không có (màn nền tảng).
- **Người dùng:** quản trị hệ thống (mockup: Trần Minh Quân · Quản trị hệ thống · Phòng CNTT). Chỉ quản trị tạo, sửa kết nối, đặt lại bí mật và duyệt khác biệt cấu trúc. Người khác không thấy mục "Nguồn dữ liệu".
- **Đường vào:** thanh bên "Dữ liệu › Nguồn dữ liệu", chọn một kết nối (mockup: "CSDL nhân sự"). Nút "Tạo bảng" ở đầu trang hoặc "Tạo bảng" ở cuối cột trái mở khối tạo bảng.

## Mục đích
Quản trị nối một CSDL PostgreSQL hoặc MySQL ngoài ở chế độ chỉ đọc, chọn bảng hoặc view, chọn cột, rồi tạo bộ dữ liệu theo một trong ba chế độ lấy dữ liệu. Màn cũng là nơi theo dõi, cấu hình đồng bộ và duyệt khác biệt cấu trúc của từng bảng đã tạo.

## Bố cục
- **Thanh bên:** NAV quản trị hệ thống (Không gian · Ứng dụng · Dữ liệu · Quản trị), mục đang chọn "Nguồn dữ liệu".
- **Đầu trang:** đường dẫn "Dữ liệu / Nguồn dữ liệu", tên kết nối, trạng thái "Đã kết nối · 38 ms", dữ kiện ngắn (PostgreSQL 16, máy chủ `hrm_csdl`, CSDL `hrm · public`), nút "Hướng dẫn", nút "Sửa kết nối", nút chính "Tạo bảng". Không hiện tên máy, cổng hay tài khoản CSDL. Mô tả kết nối, chế độ chỉ đọc, ba cách lấy dữ liệu, cột khóa, khác biệt cấu trúc và quy tắc lỗi liên tiếp nằm trong ngăn kéo Hướng dẫn.
- **Cột trái:**
  - khối "Bảng đã tạo": bộ dữ liệu của kết nối, biểu tượng đồng bộ hoặc mắt (đọc trực tiếp), dòng phụ là lần đồng bộ cuối hoặc "Đọc trực tiếp"; bảng vừa tạo có chip "Mới"; bảng có khác biệt cấu trúc chờ duyệt có chip "Chờ duyệt"; liên kết "+ Tạo bảng".
- **Vùng chính**, một trong bốn trạng thái:
  - **Khối "Tạo bảng mới"** (thay vùng chính, nút đóng quay về bảng đang xem):
    - "Lấy dữ liệu từ đâu?": Bảng trống, Nhập CSV, Excel, JSON, Đồng bộ PostgreSQL, Đồng bộ MySQL, Đồng bộ lịch iCal, Nguồn API, Bảng nội bộ khác, "Jira, GitLab… qua gói" (mờ). Chọn loại khác PostgreSQL thì hiện một dòng mô tả; "Nguồn API" có nút "Mở trình kết nối API" (sang 1b).
    - **Đồng bộ lịch iCal:** "Máy chủ đã khai" (ô chọn, mẫu `lich_cong_tac · Lịch công tác`), "Đường dẫn tệp lịch" (mẫu `/ical/cong-tac-cong-ty.ics`, gợi ý "Tính từ địa chỉ của máy chủ đã chọn."), nút "Kiểm tra" kèm chip "Đọc được · 86 sự kiện", nút "Tiếp". Không có ô dán đường dẫn tự do.
    - PostgreSQL có thanh 3 bước: "Kết nối" (Máy chủ, bí mật), "Chọn bảng và trường" (Cột nào, kiểu gì), "Đồng bộ" (Tạo bộ dữ liệu).
    - Bước Kết nối: ô chọn "Kết nối" dùng lại được ("CSDL nhân sự · hrm_csdl (dùng chung)"), chú giải (?) "Kết nối lưu mã máy chủ và bí mật đăng nhập một lần, dùng lại được cho nhiều bảng."; lưới "Máy chủ đã khai" (ô chọn theo mã, nhóm PostgreSQL: `hrm_csdl · CSDL nhân sự`, `giaoviec_csdl · CSDL Giao việc`), "Cơ sở dữ liệu", "Lược đồ", "Bí mật đăng nhập" (ô chọn tên bí mật, mẫu `HRM_CSDL_DOC`), "Chế độ SSL"; chân khối: nút "Kiểm tra kết nối" (chú giải lời nhắc chỉ đọc) kèm chip kết quả, nút "Tiếp".
    - Bước Chọn bảng và trường: trái là "Bảng nguồn" (lược đồ public) có ô "Tìm bảng…", mỗi bảng có số dòng, số cột, chip "Đã có" hoặc "Nhạy cảm"; phải là bảng cột: Dùng (công tắc), Cột nguồn, Kiểu nguồn, → Kiểu trường, Lưu ý, đếm "x / y cột". Dưới: "Cách lấy dữ liệu" (Đọc trực tiếp / Đồng bộ / Nhập một lần) kèm mô tả; công tắc "Tự thêm cột mới xuất hiện ở nguồn", "Xóa dòng khi nguồn xóa hoặc ẩn", "Đồng bộ hai chiều" (khóa). Chân hộp: "Quay lại", dòng "Tạo bộ dữ liệu <tên> · mặc định chỉ quản trị thấy", nút "Tạo và đồng bộ bảng".
  - **Thẻ bảng đã tạo**: tên, chip "Đồng bộ" hoặc "Đọc trực tiếp", nút "Đồng bộ ngay" (không có với đọc trực tiếp), "Cấu hình đồng bộ"; dòng thông tin (lịch, lần cuối, số dòng); banner khác biệt cấu trúc khi có (xem dưới); lưới xem trước (cột nguồn có biểu tượng ổ khóa, cột riêng không khóa); chân khối: dòng "Dùng ở" với các chip và chú thích "Cột nguồn, chỉ đọc" kèm (?) giải thích trường riêng.
  - **Hộp "Khác biệt cấu trúc · <bảng>"** (mở từ nút "Xem khác biệt" trên banner): dòng phụ "Bảng nguồn `nhan_vien` · phát hiện lúc 04/12 08:45 khi đồng bộ định kỳ"; bảng thay đổi với cột: chọn, Thay đổi (chip "Đổi kiểu" / "Cột mới"), Cột nguồn, Trước, Sau, Trường (kiểu trường cũ → mới, kèm ghi chú ngắn). Thay đổi kiểu luôn được chọn; cột mới bỏ chọn được. Chân hộp: "Tự chụp ảnh bảng trước khi áp dụng.", nút "Để sau", nút chính "Áp dụng".
  - **Hộp "Cấu hình đồng bộ"**: menu trái "Trường đồng bộ", "Cài đặt đồng bộ", "Lịch sử đồng bộ", "Đồng bộ định kỳ".
    - Trường đồng bộ: bảng cột như bước chọn, (?) ở cột "Dùng" nói hậu quả khi tắt cột; công tắc "Đồng bộ ngay khi lưu".
    - Cài đặt đồng bộ: Máy chủ đã khai (kèm (?) về đặt lại bí mật), Cơ sở dữ liệu, Lược đồ, Bảng nguồn (chỉ đọc).
    - Lịch sử đồng bộ: bảng, mỗi lần chạy có lúc chạy, ai hoặc lịch nào, số dòng thêm/sửa/xóa hoặc lỗi, thời lượng, chip "Hoàn thành" / "Lỗi" / "Chờ duyệt" / "Đã duyệt".
    - Đồng bộ định kỳ: "Khoảng đồng bộ" (Bấm tay / Mỗi 15 phút / Mỗi giờ / Hằng ngày), "Chạy vào phút", lời nhắc tự tắt khi lỗi.

## Dữ liệu
- `data_connections`: loại `postgresql` hoặc `mysql`, mã máy chủ đã khai, tham chiếu bí mật, cờ chỉ đọc. Bí mật lưu mã hóa, không bao giờ trả về giao diện; giao diện chỉ hiện tên bí mật.
- `datasets`: loại `external_table`, tên, đơn vị sở hữu, chế độ lấy dữ liệu (`live`, `sync`, `once`), cờ chỉ đọc. Chế độ đồng bộ và nhập một lần ghi vào bảng thật `kobo_data.t_<id>` (§4.2).
- `dataset_fields`: mỗi cột bật thành một trường, kiểu ánh xạ theo `column_type_to_baserow_field_type`. Cột nguồn chỉ đọc; trường tự thêm (liên kết, công thức) không bị ghi đè.
- `dataset_sources`: kết nối, lược đồ, bảng (hoặc mã máy chủ cộng đường dẫn với iCal), lịch đồng bộ, ảnh chụp cấu trúc lần cuối, tùy chọn tự thêm cột và xóa dòng.
- `sync_runs`: lúc chạy, người hoặc lịch, số dòng thêm/sửa/xóa, lỗi, khác biệt cấu trúc (từng cột: loại thay đổi, kiểu trước, kiểu sau), trạng thái chờ duyệt, người duyệt, thời lượng. Mỗi lần đồng bộ là một việc trong `jobs` (§4.4).
- `snapshots`: ảnh chụp bảng tự tạo trước khi áp dụng khác biệt cấu trúc (§5).
- "Dùng ở": các `services` và nơi dùng của chúng, trang, luồng, công cụ trợ lý đang trỏ tới bộ dữ liệu (§4.6, §4.7).
- Dữ liệu mẫu:
  - kết nối "CSDL nhân sự": máy chủ `hrm_csdl`, CSDL `hrm`, lược đồ `public`, bí mật `HRM_CSDL_DOC`;
  - đã có `nhan_vien` (1.240 dòng), `don_vi` (38 dòng, mã đơn vị theo eOffice: `CTD`, `CTD.PTH`, `CTD.PTPM`, `CTD.PVH`…), `v_tong_hop_phep`; tạo mới `cham_cong` (184.502 dòng); `luong_thang` là bảng nhạy cảm;
  - khác biệt cấu trúc mẫu ở `nhan_vien`: `ngay_vao_lam` đổi `date` → `timestamp` (Ngày → Ngày giờ), cột mới `email_cong_viec` `varchar(120)`;
  - "Dùng ở" của Chấm công: dịch vụ "Đi muộn hôm nay" (trang "Chấm công phòng tôi", luồng "Nhắc đi muộn") và công cụ `cham_cong.tim`.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn máy chủ đã khai | Quản trị | Chỉ chọn trong danh sách mã theo loại kết nối; không có ô gõ tên máy hay địa chỉ |
| Kiểm tra kết nối | Quản trị | Mở kết nối trong giao dịch chỉ đọc, có giới hạn thời gian; hiện chip phiên bản và độ trễ, hoặc lỗi |
| Chọn bảng nguồn | Quản trị | Tải danh sách cột và kiểu trường sẽ nhận |
| Bật/tắt cột | Quản trị | Đổi số cột được đồng bộ; cột khóa chính không tắt được |
| Chọn "Cách lấy dữ liệu" | Quản trị | Đổi chế độ và dòng mô tả bên dưới |
| Tạo và đồng bộ bảng | Quản trị | Tạo bộ dữ liệu, xếp việc đồng bộ đầu tiên vào hàng đợi, mở thẻ bảng kèm thông báo nhanh kết quả |
| Đồng bộ ngay | Quản trị, người quản lý kết nối | Xếp một việc nền; nút thành "Đang đồng bộ…"; thêm một dòng ở Lịch sử đồng bộ |
| Xem khác biệt | Quản trị | Mở hộp "Khác biệt cấu trúc" của bảng |
| Áp dụng khác biệt | Quản trị | Chụp ảnh bảng, đổi kiểu trường và thêm trường đã chọn, đồng bộ lại; thông báo nhanh "Đã áp dụng 2 thay đổi cấu trúc và đồng bộ lại 1.240 dòng."; lịch sử có dòng "Áp dụng … thay đổi cấu trúc", dòng chờ chuyển "Đã duyệt"; chip "Chờ duyệt" ở cột trái mất |
| Để sau | Quản trị | Đóng hộp; đồng bộ định kỳ vẫn tạm dừng, dữ liệu giữ nguyên |
| Tắt cột trong "Trường đồng bộ" | Quản trị | Lần đồng bộ sau xóa trường và chuyển vào thùng rác |
| Đổi khoảng đồng bộ | Quản trị | Đổi lịch của việc nền; ghi nhật ký |
| Sửa kết nối | Quản trị | Mở bước Kết nối; đổi máy chủ thì phải đặt lại bí mật đăng nhập |
| Mở trình kết nối API | Quản trị | Chuyển sang màn 1b |

## Quy tắc và thông báo
- **Chỉ đọc (D4):** mọi truy vấn tới nguồn chạy trong giao dịch chỉ đọc, có giới hạn thời gian. Không gửi lệnh ghi hay đổi cấu trúc tới nguồn. Lời nhắc (chú giải của nút "Kiểm tra kết nối" và trong Hướng dẫn): "Nguồn chỉ đọc: mọi truy vấn chạy trong giao dịch chỉ đọc, không ghi ngược về nguồn." Công tắc "Đồng bộ hai chiều" luôn khóa, chú thích "Nguồn chỉ đọc".
- **Máy chủ theo mã (§2 nguyên tắc 5):** "Máy chủ đã khai" là ô chọn trong danh sách mã máy chủ trong cấu hình (lọc theo loại kết nối). Không có ô gõ tên máy, cổng hay địa chỉ; máy chủ lạ bị từ chối lúc lưu. Cổng và địa chỉ là thuộc tính của mã máy chủ, không hiện trên màn.
- **iCal:** tệp `.ics` lấy từ máy chủ đã khai cộng đường dẫn ("Tính từ địa chỉ của máy chủ đã chọn."). Đường dẫn trỏ ra máy chủ khác bị từ chối lúc kiểm tra và lúc lưu.
- **Bí mật:** chỉ hiện tên bí mật (`HRM_CSDL_DOC`), không hiện tài khoản hay mật khẩu. "Đổi máy chủ thì phải đặt lại bí mật đăng nhập. Bí mật lưu mã hóa, không hiện lại."
- **Cột khóa chính** luôn bật, ghi chú "Khóa chính, bắt buộc".
- **Bảng nhạy cảm** không chọn được: "Bảng nhạy cảm" / "luong_thang chỉ đồng bộ được khi quản trị cấp cao duyệt và gắn quyền xem riêng."
- **Bảng đã đồng bộ** không tạo lần thứ hai: "Bảng này đã được đồng bộ" / "Mở bảng đó ở cột bên trái rồi chọn “Cấu hình đồng bộ” để đổi cột."
- Nút "Tạo và đồng bộ bảng" khóa khi không có cột nào để đồng bộ.
- **Cột nhạy cảm, dữ liệu cá nhân** tắt sẵn: "Dữ liệu nhạy cảm: tắt mặc định" (`luong_co_ban`), "Dữ liệu cá nhân: không đồng bộ" (`so_cccd`). Bật cột nhạy cảm thì trường mang cờ nhạy cảm và mặc định bị ẩn (§4.5 bước 5).
- **Gợi ý kiểu** chỉ là gợi ý, không tự áp dụng: "Gợi ý: thêm liên kết tới Nhân sự", "Gợi ý: đổi thành Chọn một (3 giá trị)".
- **Ba chế độ** (đúng chữ trên mockup):
  - Đọc trực tiếp: "Mỗi lần xem truy vấn xuống nguồn. Hợp bảng nhỏ, cần số liệu tức thời."
  - Đồng bộ: "Chép vào bảng của hệ thống theo lịch (mặc định 15 phút). Hợp bảng lớn như chấm công."
  - Nhập một lần: "Chép một lần rồi thành bảng nội bộ sửa được, không nối với nguồn nữa."
- "Tự thêm cột mới xuất hiện ở nguồn": "Chỉ khi đang đồng bộ mọi cột". "Xóa dòng khi nguồn xóa hoặc ẩn": "Tắt thì giữ lại và dùng lại khi dòng xuất hiện lại".
- **Khác biệt cấu trúc** (học meta-diff của NocoDB): mỗi lần đồng bộ so cấu trúc nguồn với ảnh chụp cấu trúc lần cuối. Có cột đổi kiểu, hoặc cột mới khi "Tự thêm cột mới" đang tắt, thì lần đồng bộ dừng, ghi khác biệt vào `sync_runs` ("Dừng: nguồn đổi cấu trúc, 2 thay đổi chờ duyệt", chip "Chờ duyệt") và chờ quản trị duyệt. Banner: "Nguồn đổi cấu trúc: 2 thay đổi. Đồng bộ định kỳ tạm dừng đến khi áp dụng; dữ liệu hiện có giữ nguyên." Thay đổi kiểu phải áp dụng mới đồng bộ tiếp được (ô chọn khóa, gợi ý "Cần áp dụng để tiếp tục đồng bộ"); cột mới bỏ chọn được ("Bỏ chọn thì không đồng bộ cột này"). Áp dụng thì tự chụp ảnh bảng trước, đổi kiểu chạy nền qua hàng đợi.
- **Trường riêng:** "Cột có ổ khóa được đồng bộ từ nguồn và chỉ đọc. Bạn vẫn thêm được trường riêng; lần đồng bộ sau không ghi đè trường riêng."
- **Tắt cột:** "Tắt một cột thì trường tương ứng bị xóa ở lần đồng bộ sau và chuyển vào thùng rác."
- **Lỗi liên tiếp:** lỗi ghi vào lịch sử kèm số lần ("lỗi 1/5"). "Sau 5 lần lỗi liên tiếp, đồng bộ định kỳ tự tắt và người quản lý kết nối nhận thông báo. Đồng bộ ngay thành công sẽ bật lại."
- **Bộ dữ liệu mới** mặc định chỉ quản trị thấy. Muốn đơn vị dùng thì cấp quyền trên đối tượng (§4.5 bước 3) hoặc đưa vào gói.
- Thành công khi tạo (thông báo nhanh): "Đã tạo bảng và đồng bộ xong 184.502 dòng trong 41 giây."
- Mọi thao tác tạo, sửa kết nối, tạo bộ dữ liệu, đổi cột, đổi lịch, đồng bộ tay, áp dụng khác biệt cấu trúc đều ghi `audit_events`.

## Trạng thái
- **Chưa có bảng:** "Bảng đã tạo" rỗng, chỉ còn "+ Tạo bảng".
- **Danh sách máy chủ mở:** ô "Máy chủ đã khai" mở danh sách mã nhóm PostgreSQL, mục đang chọn có dấu tích.
- **Kiểm tra kết nối lỗi:** chip lỗi kèm lý do (sai bí mật, quá thời gian, máy chủ chưa khai). Chưa kiểm tra thành công thì không sang bước 2.
- **Chưa tải cột:** khung trống "Chưa tải cột".
- **Đang đồng bộ:** vòng quay, nhãn "Đang đồng bộ…", nút khóa.
- **Chờ duyệt khác biệt cấu trúc:** chip "Chờ duyệt" ở cột trái, banner cảnh báo trên thẻ bảng, dòng "Chờ duyệt" ở Lịch sử đồng bộ; đồng bộ định kỳ tạm dừng.
- **Đã áp dụng khác biệt:** thông báo nhanh "Đã áp dụng 2 thay đổi cấu trúc và đồng bộ lại 1.240 dòng." (hoặc 1 thay đổi khi bỏ chọn cột mới); Trường đồng bộ hiện kiểu mới.
- **Bảng đọc trực tiếp:** không có "Đồng bộ ngay". Lịch sử rỗng: "Không có lần đồng bộ" / "Bảng này đọc trực tiếp: mỗi lần xem truy vấn xuống nguồn, không chép dữ liệu."
- **Đồng bộ lỗi:** chip "Lỗi" ở lịch sử; sau 5 lần thì đồng bộ định kỳ tắt.
- **Nguồn lỗi khi đọc trực tiếp:** báo lỗi, không trả về bảng rỗng như thể không có dòng (§2 nguyên tắc 4).
- **Không có quyền:** không thấy mục trên thanh bên; gọi API trả lỗi quyền và ghi nhật ký.

## Liên quan
- Màn: 1b (nguồn API), 1c (Kết nối và Dịch vụ), 3a (bảng đồng bộ có dấu khóa), 3b (thêm trường công thức "Đi muộn"), 4a (thùng rác nhận trường bị tắt, ảnh chụp trước khi áp dụng khác biệt), 4b (lựa chọn "Nhập CSV, Excel, JSON"), 2c (tiện ích Giờ làm dùng dữ liệu Chấm công).
- Cây đơn vị khi giao gói (2d) lấy từ lõi (đồng bộ nhân sự eOffice), không lấy từ bộ dữ liệu `don_vi` của màn này; `don_vi` dùng cùng mã đơn vị eOffice để ghép được.
- Quyết định: D0 (chép có ghi nguồn `postgresql_data_sync_type.py` của Baserow, MIT), D4. §2 nguyên tắc 4, 5. §4.2, §4.4, §4.7. §10 (meta-diff của NocoDB). §8 (ảnh chụp trước khi đổi kiểu cột).
- §11.3: chuyển dữ liệu GIAOVIEC dùng chính luồng kết nối PostgreSQL chỉ đọc (máy chủ `giaoviec_csdl`), nhập một lần rồi đồng bộ 15 phút.

## Nghiệm thu
- [ ] Nối được CSDL nhân sự thử nghiệm qua máy chủ `hrm_csdl`, tạo được 3 bảng và 1 view (`nhan_vien`, `don_vi`, `cham_cong`, `v_tong_hop_phep`).
- [ ] Màn không có ô gõ tên máy, cổng, địa chỉ hay tài khoản CSDL; "Máy chủ đã khai" chỉ liệt kê mã trong cấu hình đúng loại kết nối.
- [ ] `luong_thang` có chip "Nhạy cảm", không chọn được, nút "Tạo và đồng bộ bảng" khóa.
- [ ] Log truy vấn phía nguồn chỉ có lệnh đọc trong giao dịch chỉ đọc, sau khi tạo bảng, "Đồng bộ ngay", đổi cột và áp dụng khác biệt cấu trúc (D4).
- [ ] Lưu kết nối với máy chủ không có trong danh sách mã đã khai bị từ chối; đường dẫn iCal trỏ ra máy chủ khác bị từ chối.
- [ ] Cột khóa chính không tắt được; `luong_co_ban`, `so_cccd` tắt sẵn. Bật `luong_co_ban` thì trường có cờ nhạy cảm và nhân viên không thấy.
- [ ] Đổi kiểu `ngay_vao_lam` ở nguồn: lần đồng bộ sau dừng, ghi khác biệt vào `sync_runs`, bảng có chip "Chờ duyệt" và banner; dữ liệu cũ không đổi cho tới khi bấm "Áp dụng".
- [ ] Bấm "Áp dụng": có ảnh chụp bảng, trường đổi sang Ngày giờ, cột mới đã chọn thành trường mới, đồng bộ lại; bỏ chọn cột mới thì cột đó không vào bộ dữ liệu.
- [ ] Thêm trường công thức "Đi muộn" vào Chấm công, bấm "Đồng bộ ngay": giá trị trường riêng không bị ghi đè.
- [ ] Tắt cột `ghi_chu` trong "Trường đồng bộ": lần đồng bộ sau trường vào thùng rác và khôi phục được.
- [ ] Cho nguồn lỗi 5 lần liên tiếp: đồng bộ định kỳ tự tắt, người quản lý kết nối nhận thông báo; "Đồng bộ ngay" thành công thì bật lại.
- [ ] Bộ dữ liệu vừa tạo chỉ quản trị đọc được; nhân viên gọi API đọc nhận lỗi quyền.
- [ ] Bí mật không xuất hiện trong phản hồi API, nhật ký hay tệp xuất gói.
