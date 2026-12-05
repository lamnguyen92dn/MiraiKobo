# 2d · Quản lý gói

- **Mockup:** [docs/mockups/src/screens/PackManage.jsx](../mockups/src/screens/PackManage.jsx)
- **Giai đoạn:** G7 (mục 6 G7: giao diện kho theo kho mẫu của Baserow, giao quyền theo cây đơn vị, duyệt gói đơn vị gửi, "Gói phụ thuộc và mở rộng gói khác", cài đặt gói theo đơn vị, bộ gói, gỡ gói; §4.5 bước 2; §11.4; bảng `feature_packs`, `feature_pack_versions`, `pack_assignments`, `pack_reviews`, `feature_pack_dependencies`, `pack_extensions`, `feature_pack_bundles`, `pack_unit_settings`, `snapshots`, `pack_version_changes` ở §5; phiên bản theo đơn vị: mục 4.8, ADR 0012)
- **Gói:** Không có (màn quản trị gói).
- **Người dùng:**
  - quản trị hệ thống (mockup: Trần Minh Quân · Quản trị hệ thống · Phòng CNTT): cài, cập nhật, gỡ, giao gói cho mọi đơn vị, duyệt gói đơn vị gửi;
  - đơn vị có mức Quản lý với gói: đặt cài đặt gói cho đơn vị mình và đơn vị con; gửi gói tự làm lên để duyệt;
  - người khác không mở được màn này.
- **Đường vào:** thanh bên "Quản trị › Quản lý gói"; từ 2b ("+ Giao thêm đơn vị", "Xem thử"); thẻ "Chờ duyệt" cho việc duyệt.

## Mục đích
Quản trị duyệt danh sách gói theo nguồn và danh mục, xem bên trong một gói có gì, cài, cập nhật (kể cả cập nhật kèm gói cần), giao gói cho cây đơn vị với mức Kế thừa / Quản lý / Sử dụng / Ẩn, đặt cài đặt gói theo đơn vị, xem trước, theo dõi phiên bản, gỡ gói và duyệt gói do đơn vị gửi lên. Màn chặn những lần giao làm hỏng phụ thuộc giữa các gói.

## Bố cục
- **Đầu trang:** "Quản trị › Quản lý gói", tiêu đề "Quản lý gói", câu mô tả "Cài, cập nhật, giao gói cho đơn vị và duyệt gói đơn vị gửi lên."; nút chọn "Gói chính thức" / "Gói đơn vị chia sẻ" / "Chờ duyệt 3"; nút "Nhập gói từ tệp". (Màn 2b giữ tên "Kho tính năng".)
- **Danh sách gói** (hai thẻ đầu):
  - trái: ô "Tìm gói…", danh mục "Tất cả gói", "Hành chính", "Nhân sự", "Công nghệ thông tin", "Thông tin chung", "Giao việc" kèm số gói; một câu nói nguồn gói;
  - phải: mỗi danh mục một nhóm thẻ: tên, nguồn, mô tả, chip trạng thái và chip phụ thuộc ("Cần Giao việc", "Mở rộng: Giao việc, Dự án"). Nhóm "Giao việc" có thẻ "Bộ Giao việc" (chip "10/10 gói đã cài") và 10 gói của bộ (nguồn "MiraiKobo · Bộ Giao việc").
- **Chi tiết gói:**
  - cột trái: "Quay lại danh sách"; tên, nguồn · phiên bản; mô tả; chip danh mục và trạng thái; cây "Bên trong có" (Bảng, Công thức, Biểu mẫu, Loại hồ sơ, Luồng tự động, Trang, Dịch vụ, Tiện ích, Kiểu xem, Cần nguồn, Cài đặt theo đơn vị…); các phần phụ thuộc (§11.4):
    - "Cần gói": mỗi dòng "<gói> <phiên bản> trở lên", ✓ "Đã cài 1.0.2", ✗ "Chưa cài"; nếu bản mới cần gói khác mới hơn thì thêm dòng chờ "Bản 1.1.0 cần Giao việc 1.1.0 trở lên · Cập nhật kèm Giao việc 1.0.2 → 1.1.0";
    - "Mở rộng": chỗ được mở rộng ("Giao việc › bảng Công việc", "Dự án, khi có") và phần thêm vào; gói đích chưa cài thì thêm "(bật khi cài <gói>)";
    - "Gói liên quan": "Gói cần gói này", "Gói mở rộng gói này";
  - cuối cột trái: "Cài vào" ("Công ty Demo (toàn hệ thống)"); nút chính ("Cài gói", "Triển khai bản 1.1.0…", "Lưu quyền đã giao"; với bộ gói "Giao cả bộ", hoặc "Cài gói còn thiếu (n)" khi bộ chưa đủ); một dòng ghi chú; nút "Gỡ gói" (chỉ gói đã cài, không có ở bộ gói);
  - cột phải, các thẻ:
    - "Giao cho đơn vị": tiêu đề "Giao <gói> cho đơn vị", tóm tắt "Sử dụng: n đơn vị · Quản lý: n · Ẩn: n", nút "+ Thêm đơn vị hoặc nhóm"; bảng cây đơn vị (Đơn vị, Số người, Quyền với gói, **Phiên bản**), mỗi ô quyền có nút chọn mức và dòng nguồn; khung lỗi phụ thuộc nếu có; lời nhắc kế thừa;
      - cột **Phiên bản**: chip số bản đơn vị đang ghim và dòng nguồn ("Kế thừa từ Công ty Demo", "Đặt riêng", "Đợt 1 · nâng 03/12"); đơn vị Ẩn hay chưa giao thì "–"; menu "⋯" ở ô: "Nâng lên <bản mới>", "Hạ về <bản trước>", "Lịch sử đổi bản";
      - mockup (gói Dự án, đang triển khai 1.0.0 → 1.1.0 theo đợt): Phòng Tổng hợp và Phòng PTPM ở 1.1.0 ("Đợt 1 · nâng 03/12"), các đơn vị khác 1.0.0 ("Kế thừa từ Công ty Demo"); trên bảng có dải "Đang triển khai 1.1.0 theo đợt · đợt 1/3 · 2/30 đơn vị" với liên kết "Mở triển khai" (7h);
    - "Cài đặt theo đơn vị" (gói có khai: Giao việc, Nhắc hạn, Báo cáo tuần): câu giải thích, bảng cây đơn vị với một cột mỗi khóa ("Ngưỡng cảnh báo"; "Giờ nhắc", "Kênh"; "Hạn nộp báo cáo tuần"), mỗi ô có giá trị và dòng nguồn; chân bảng "Công thức và luồng của gói dùng giá trị của đơn vị phụ trách công việc.";
    - "Xem trước": "Xem trước trang chính", chip "Dữ liệu mẫu", khung trang mẫu với menu các trang của gói và bảng dữ liệu mẫu;
    - "Phiên bản": danh sách phiên bản, ngày, ghi chú, loại bản ("Bản vá", "Bản nhỏ", "Bản lớn"), số đơn vị đang ghim, chip trạng thái ("Hiện hành", "Đang triển khai · đợt n/3", "Cũ · hạn chuyển dd/mm", "Đã thu gọn", "Mới nhất"); bản đang triển khai có liên kết "Mở triển khai" (7h);
    - với bộ gói chỉ có "Các gói trong bộ" và "Phiên bản". "Các gói trong bộ": tóm tắt "10/10 gói đã cài", nút "Mở trang Bộ Giao việc" (5a), bảng Gói, Cần gói ("Cần Giao việc 1.0", "Tùy chọn", "Gói chính"), Trạng thái ("Đã cài", "Có bản 1.1.0"), Phiên bản; bấm một dòng mở gói đó ở thẻ "Giao cho đơn vị".
- **Hộp thoại:** triển khai bản mới, cập nhật kèm gói cần, cài kèm gói còn thiếu, Giao cả bộ, không gỡ được, xác nhận gỡ (nội dung ở phần Quy tắc).
- **Chờ duyệt:** trái là bảng Gói, Đơn vị gửi, Trạng thái, Gửi lúc; phải là chi tiết: đơn vị · phiên bản, tên, mô tả, "Kiểm tra tự động" (danh sách kiểm), lý do trả lại nếu có, nút "Trả lại kèm lý do" và "Duyệt, đưa lên kho", ghi chú cuối.

## Dữ liệu
- `feature_packs`, `feature_pack_versions`: nguồn (chính thức, đơn vị chia sẻ), danh mục, phiên bản, manifest.
- `pack_assignments`: gói, đơn vị, mức (`manage`, `use`, `hide`; không có dòng nghĩa là Kế thừa, ở gốc là Chưa giao).
- `feature_pack_dependencies`: phụ thuộc gắn với từng phiên bản (Hồi tố 1.0.0 cần Giao việc 1.0; Hồi tố 1.1.0 cần Giao việc 1.1.0). `pack_extensions`: biết phần mở rộng nào bật ở đơn vị nào.
- `feature_pack_bundles`: "Bộ Giao việc" gồm 10 gói.
- `pack_unit_settings`: gói, đơn vị, khóa, giá trị, kế thừa hay đặt riêng. Công thức đọc bằng `unit_setting('Ngưỡng cảnh báo')`; luồng đọc được giá trị này. Gói không có bảng "Phòng ban".
- `pack_reviews`: gói, phiên bản, đơn vị gửi, kết quả từng kiểm tra, người duyệt, lý do trả lại.
- `snapshots`: chụp gói và dữ liệu bảng nội bộ liên quan trước khi gỡ, trước bước thu gọn của bản lớn, giữ 30 ngày.
- `pack_assignments` (cột phiên bản, kế thừa hay đặt riêng, hạn chuyển), `pack_version_changes` (lịch sử đổi bản theo đơn vị), `pack_rollouts` (lần triển khai, G9).
- Cây đơn vị và số người lấy từ lõi (`units.parent_id`). Dữ liệu mẫu (theo cây chung): Công ty Demo (1.240), Ban Giám đốc (5), Văn phòng Công ty (18), Phòng Tổng hợp (12) với Tổ Lễ tân (3), Phòng Kỹ thuật (64), Phòng CNTT (22), Phòng PTPM (46), Phòng Kinh doanh (35), Chi nhánh Miền Trung (120).
- Mức giao mẫu: Giao việc: Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý, Phòng Kinh doanh Ẩn, Chi nhánh Miền Trung Ẩn. Dự án: Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý, Phòng PTPM Quản lý (cộng ô Phòng Kinh doanh Sử dụng đang sửa, chưa lưu được). Hồi tố: Phòng Tổng hợp Sử dụng. Các gói khác: như bảng ở 2b.
- Cài đặt mẫu: ngưỡng cảnh báo Công ty Demo 25%, Phòng Tổng hợp kế thừa 25%, Phòng Kỹ thuật đặt riêng 20%; giờ nhắc Công ty Demo 07:00, Phòng Tổng hợp kế thừa 07:00, Phòng Kỹ thuật đặt riêng 07:30; kênh "Trong ứng dụng, Zalo" (Zalo qua cổng đã khai `zalo_gateway`) cho cả công ty; hạn nộp báo cáo tuần 17:00 thứ Sáu cho cả công ty.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn nguồn gói, danh mục, tìm | Quản trị | Lọc danh sách |
| Mở một gói | Quản trị | Sang chi tiết gói |
| Cài gói | Quản trị | Đủ `requires` thì cài ngay; thiếu thì mở hộp "Cài <gói>"; cài vào toàn hệ thống; chưa đơn vị nào thấy |
| Triển khai bản x… | Quản trị, chủ gói | Mở hộp "Triển khai <gói> <x>"; cần gói khác mới hơn thì mở hộp "Cập nhật <gói> lên <x>" trước. Bắt đầu thì sang 7h |
| Nâng hoặc hạ bản cho một đơn vị | Quản trị | Ghim đơn vị vào bản đã chọn, có hiệu lực ở lần mở trang kế tiếp; ghi `pack_version_changes` |
| Giao cả bộ (bộ gói) | Quản trị | Mở hộp "Giao cả bộ": chọn đơn vị, chọn mức; bấm "Giao n gói" thì đặt mức đó cho từng gói trong bộ |
| Cài gói còn thiếu (n) (bộ gói chưa đủ) | Quản trị | Mở hộp "Cài gói còn thiếu" với mọi gói chưa cài và gói cần nâng cấp |
| Chọn mức cho một đơn vị | Quản trị | Mở danh sách: Kế thừa (mức cha), Quản lý, Sử dụng, Ẩn; ở gốc: Quản lý, Sử dụng, Chưa giao. Kiểm phụ thuộc ngay trên ô |
| Lưu quyền đã giao | Quản trị | Ghi `pack_assignments`; thanh bên của người dùng đổi theo. Khóa khi còn ô lỗi ("Còn ô báo lỗi trong quyền đã giao") |
| + Thêm đơn vị hoặc nhóm | Quản trị | Thêm một dòng đặt riêng vào bảng |
| Đặt cài đặt gói cho đơn vị | Quản trị, đơn vị Quản lý | Đặt riêng hoặc trả về kế thừa |
| Xem trước | Quản trị | Hiện trang chính với dữ liệu mẫu, không ghi gì |
| Gỡ gói | Quản trị | Còn gói khác cần thì mở hộp "Không gỡ được <gói>"; không thì hộp "Gỡ <gói>?", bấm "Gỡ gói" thì chụp ảnh, gỡ phần mở rộng, đối tượng bị gỡ vào thùng rác |
| Mở trang Bộ Giao việc | Quản trị | Sang 5a |
| Duyệt, đưa lên kho | Quản trị | Gói vào "Gói đơn vị chia sẻ"; ghi `pack_reviews` |
| Trả lại kèm lý do | Quản trị | Bắt buộc nhập lý do; trạng thái "Bị trả lại"; đơn vị gửi nhận thông báo, sửa rồi gửi lại |
| Nhập gói từ tệp | Quản trị | Tải tệp; gói vào hàng chờ duyệt như gói đơn vị gửi |

## Quy tắc và thông báo
- **Bốn mức** (đúng mô tả trên mockup):
  - Quản lý: "Sửa danh mục, trang, biểu mẫu, luồng của gói cho đơn vị mình và đơn vị con";
  - Sử dụng: "Dùng màn hình, biểu mẫu và trợ lý của gói; dữ liệu theo quyền từng người";
  - Ẩn: "Không thấy gói, kể cả khi đơn vị cha được giao";
  - Kế thừa: "Theo quyền của đơn vị cha". Ở gốc, không giao là "Chưa giao": "Gói không hiện với đơn vị này".
- **Kế thừa:** "Đơn vị con kế thừa quyền của đơn vị cha, trừ khi được đặt riêng. Quyền với gói không thay đổi quyền xem dữ liệu của từng người." Dòng nguồn: "Kế thừa từ <đơn vị>", "Đặt ở cấp công ty", "Đặt riêng cho đơn vị này".
- **Kiểm phụ thuộc khi giao** (mục 6 G7), mockup mở sẵn gói Dự án. Chữ phân biệt gói cần đang "Ẩn" với "Chưa giao":
  - ô đặt riêng Sử dụng hay Quản lý ở đơn vị mà gói cần đang Ẩn hoặc chưa giao: ô viền đỏ, dòng "Cần gói Giao việc (đang Ẩn ở đơn vị này)" hoặc "Cần gói Giao việc (chưa giao cho đơn vị này)"; khung lỗi "Chưa lưu được: Dự án cần gói Giao việc, nhưng Giao việc đang Ẩn ở Phòng Kinh doanh. Giao gói cần có cho đơn vị đó, hoặc đổi ô báo lỗi về Kế thừa hay Ẩn."; không lưu được;
  - đơn vị chỉ kế thừa mức: ô hiện "Không dùng được", dòng "Giao việc đang Ẩn ở đơn vị này" (hoặc "Giao việc chưa giao cho đơn vị này"); không chặn lưu (mockup: Chi nhánh Miền Trung);
  - ở gói được cần (Giao việc), ô Ẩn của đơn vị đang được giao gói phụ thuộc chỉ cảnh báo "Dự án đang được giao cho đơn vị này".
- **Phần mở rộng** chỉ hoạt động ở đơn vị được giao cả hai gói, và khi cả hai gói đều đã cài.
- **Triển khai bản mới** (mục 4.8, ADR 0012): hộp "Triển khai <gói> <x>":
  - dòng "<bản cũ> → <x> · Bản nhỏ" và nhật ký thay đổi;
  - chọn cách: "Tự động ban đêm" (mọi đơn vị, 20:00–06:00), "Theo đợt" (mặc định cho bản nhỏ: nhóm dùng thử và đơn vị chủ gói → khoảng 30% đơn vị → còn lại, theo dõi 24 giờ mỗi đợt), "Đơn vị chọn ngày" (bắt buộc cho bản lớn, hạn chuyển 30 ngày);
  - câu "Đơn vị đang dùng không bị cắt ngang: bản mới có hiệu lực ở lần mở trang kế tiếp. Hạ bản không mất dữ liệu trong lúc hai bản cùng chạy.";
  - nút "Hủy", "Bắt đầu triển khai" (sang 7h).
- **Cập nhật kèm gói cần:** hộp "Cập nhật Hồi tố lên 1.1.0", câu "Hồi tố 1.1.0 cần Giao việc 1.1.0 trở lên. Đơn vị nào nâng Hồi tố thì được nâng kèm Giao việc 1.0.2 → 1.1.0 trước."; dòng "Hồi tố 1.0.0 → 1.1.0" ("Gói bạn chọn", chip "Cập nhật") và "Giao việc 1.0.2 → 1.1.0" ("Giữ nguyên dữ liệu và phần đơn vị đã sửa", chip "Cập nhật kèm"); nút "Hủy", "Triển khai 2 gói". Ghi chú dưới nút chính: "Bản 1.1.0 cần Giao việc 1.1.0 trở lên: nâng kèm Giao việc 1.0.2 → 1.1.0."
- **Cài gói thiếu gói cần:** hộp "Cài <gói>" (bộ gói: "Cài gói còn thiếu"), câu "<gói> cần <gói cần> <bản> trở lên. Các gói sau sẽ được cài cùng lúc:", dòng gói cần (chip "Nâng cấp" nếu đang cài bản thấp, "Cài thêm" nếu chưa cài) và gói được chọn (chip "Cài"); nút "Hủy", "Cài n gói".
- **Giao cả bộ:** hộp "Giao cả bộ", câu "Đặt cùng một mức cho từng gói trong Bộ Giao việc. Sau đó vẫn sửa riêng được từng gói."; chọn Đơn vị (danh sách cây) và Mức (Kế thừa / Quản lý / Sử dụng / Ẩn; ở gốc: Quản lý / Sử dụng / Chưa giao); danh sách 10 gói, mỗi dòng "Hiện tại: <mức>" và chip mức mới hoặc "Không đổi"; nút "Hủy", "Giao n gói". Không có dòng giao riêng cho bộ; kết quả là các dòng giao của từng gói.
- **Cài đặt gói theo đơn vị:** khai trong manifest; đơn vị con kế thừa đơn vị cha trừ khi đặt riêng. Dòng nguồn như phần kế thừa. Đơn vị không dùng gói: "Không áp dụng" với "Gói đang Ẩn ở đơn vị này", "Gói chưa giao cho đơn vị này" hoặc "Giao việc đang Ẩn ở đơn vị này". Câu giải thích: "Còn bấy nhiêu phần trăm thời gian thì việc chuyển sang Sắp hết thời lượng." (Giao việc); "Mỗi ngày nhắc một lần vào giờ này, chỉ việc sắp hết thời lượng và quá hạn. Zalo gửi qua cổng đã khai zalo_gateway." (Nhắc hạn); "Người được giao việc nộp báo cáo tuần trước giờ này; quá hạn thì vào danh sách Chưa báo cáo." (Báo cáo tuần). Đơn vị chỉ chọn kênh trong danh sách quản trị hệ thống đã khai.
- **Ghi chú theo trạng thái gói:**
  - chưa cài: "Cài xong chưa ai thấy gói cho tới khi bạn giao cho đơn vị."; thiếu gói cần: "Cần <gói> <bản> trở lên. Hệ thống đề nghị cài cùng lúc.";
  - có bản mới: "Có 2 thay đổi: thêm tiện ích lịch tháng, sửa lỗi múi giờ." (Lịch công tác), "Có 2 thay đổi: chặn đổi phòng khi người dùng còn việc chưa bàn giao, thêm chỗ nối cho gói Hồi tố." (Giao việc);
  - bộ gói: "Mỗi gói trong bộ giao cho đơn vị và cập nhật riêng.";
  - đã cài: "Gói đang chạy. Khi gỡ, hệ thống chụp ảnh gói và dữ liệu (giữ 30 ngày); đối tượng bị gỡ vào thùng rác 72 giờ."
- **Gỡ gói:**
  - còn gói đã cài cần nó: hộp "Không gỡ được Giao việc", câu "6 gói đang cần Giao việc. Gỡ các gói này trước rồi gỡ Giao việc." (Nhắc hạn, Báo cáo tuần, Dự án, Điểm K tháng, Hồi tố, Báo cáo tổng hợp), mỗi gói một dòng "Cần Giao việc 1.0 trở lên", chip "Đang cài"; chỉ có nút "Đóng";
  - không còn: hộp "Gỡ <gói>?", câu "Trước khi gỡ, hệ thống chụp ảnh gói và dữ liệu, giữ 30 ngày. Đối tượng bị gỡ vào thùng rác, khôi phục được trong 72 giờ."; liệt kê phần mở rộng của gói (chip "Gỡ cùng") và gói đang mở rộng gói này ("Tắt phần mở rộng cho <gói>", chip "Vẫn chạy"); nút "Hủy", "Gỡ gói";
  - khôi phục sau 72 giờ thì khôi phục từ ảnh chụp (còn trong 30 ngày).
- **Xem trước:** "Dữ liệu mẫu đi kèm gói, chưa ghi gì vào hệ thống". "Sau khi cài, đơn vị có quyền Quản lý mở trang này trong Trình dựng trang để sửa theo ý mình."
- **Phiên bản:** "Bản mới chạy bên cạnh bản cũ, tối đa hai bản. Mỗi đơn vị ở một bản; đơn vị con kế thừa bản của đơn vị cha. Hạ bản không mất dữ liệu trong lúc hai bản cùng chạy."
- **Duyệt gói (D3):** máy tự kiểm "Chỉ gọi máy chủ đã khai" (lỗi mẫu: "Luồng “Đồng bộ chứng chỉ” gọi một địa chỉ không có trong danh sách máy chủ đã khai"), "Không gửi hồ sơ, không phê duyệt hộ", "Chỉ ghi vào bảng nội bộ của gói", "Công cụ trợ lý chỉ đọc hoặc tạo nháp"; bản cập nhật kiểm thêm "Tương thích bản trước"; gói có `requires` kiểm gói cần có trong kho. "Dữ liệu mẫu không có thông tin cá nhân" do người duyệt xem ("Cần người duyệt xem lại 12 dòng mẫu"). Có một kiểm tra lỗi thì nút "Duyệt, đưa lên kho" khóa.
- **Trả lại:** luôn kèm lý do, ví dụ "Lý do trả lại: phiếu bình chọn lưu tên người bầu, trái với mô tả “ẩn danh”. Sửa rồi gửi lại."
- **Sau khi duyệt:** "Gói được duyệt hiện ở thẻ “Gói đơn vị chia sẻ”. Đơn vị khác cài bản sao, không sửa được bản gốc."
- **Câu nói nguồn gói:** "Gói do MiraiKobo và plugin đã cài cung cấp." / "Gói do đơn vị tự làm, đã qua duyệt. Cài bản sao; đơn vị làm gói vẫn giữ bản gốc."
- **Bên trong có của bộ gói:** "Gói: 10 gói: Giao việc và 9 gói đi kèm", "Dùng chung từ lõi: Người dùng, cây đơn vị, vai trò". Kênh nhắn tin (Zalo, eOffice) là máy chủ đã khai của lõi, không liệt kê trong gói hay bộ.
- Mọi thay đổi mức giao, cài đặt, cài, cập nhật, gỡ, duyệt ghi `audit_events`.

## Trạng thái
- **Danh mục rỗng:** nhóm không hiện.
- **Mức kế thừa:** nút mức hiện nhạt, dòng "Kế thừa từ …".
- **Ô mức lỗi phụ thuộc:** ô viền đỏ, khung lỗi đỏ; gói đã cài thì nút "Lưu quyền đã giao" khóa. Ô kế thừa không dùng được: chip "Không dùng được", dòng cảnh báo.
- **Gói chưa cài:** đặt trước được mức giao; nút chính "Cài gói"; không có "Gỡ gói".
- **Gói có bản mới cần gói khác mới hơn:** dòng chờ trong "Cần gói"; nút "Triển khai bản <x>…" mở hộp cập nhật kèm.
- **Gói đang triển khai:** dải "Đang triển khai <x> · đợt n/3" trên bảng giao; nút chính "Mở triển khai"; không bắt đầu lần triển khai mới khi đã có hai bản.
- **Bộ gói:** không có thẻ "Giao cho đơn vị", không có "Gỡ gói"; đủ 10 gói thì nút chính "Giao cả bộ", còn thiếu thì "Cài gói còn thiếu (n)".
- **Phần mở rộng chờ gói đích:** dòng "Mở rộng" thêm "(bật khi cài <gói>)".
- **Hồ sơ duyệt:** "Chờ duyệt", "Bị trả lại" (hiện "Lý do trả lại: …"); kiểm tra đang chờ người xem có biểu tượng chờ.
- **Không có quyền:** người không phải quản trị không mở được; đơn vị Quản lý chỉ thấy phần cài đặt của đơn vị mình.

## Liên quan
- Màn: 7h (triển khai phiên bản), 7g (phiên bản đang dùng), 2b (Kho tính năng dạng lưới; cùng trạng thái, phiên bản, nguồn và mức giao của từng gói), 5a (Bộ Giao việc), 6h (quản trị Giao việc: ngưỡng cảnh báo, kênh theo đơn vị), 2a (sửa trang của gói), 2e (mục menu của gói được giao), 1a và 1b (nguồn cần có), 4a (ảnh chụp, thùng rác).
- Kế hoạch: mục 6 G7; §4.5 bước 2 (`capabilities/effective.py`); §11.1 (dòng "Bật/tắt 9 module theo đơn vị"); §11.4; §11.5 (lượt nhắc 07:00 Phòng Tổng hợp kế thừa, Phòng Kỹ thuật 07:30). Quyết định D3. ADR 0008 (chia gói).
- Học từ Baserow: kho mẫu `modules/core/components/template` (MIT); màn vai trò trong `enterprise/` chỉ học giao diện.
- Cần bổ sung: giá trị cài đặt theo ngày hiệu lực, ví dụ ngưỡng cảnh báo theo thời kỳ (§11.2, G3) chưa có chỗ hiện trên thẻ "Cài đặt theo đơn vị".

## Nghiệm thu
- [ ] Gói Đặt phòng họp (gói lõi, đã cài) giao Phòng Tổng hợp mức Quản lý: phòng đó tự sửa danh mục phòng và trang; phòng khác chỉ đặt được.
- [ ] Tổ Lễ tân hiện "Kế thừa từ Phòng Tổng hợp"; đặt riêng "Sử dụng" thì thắng mức kế thừa. Đơn vị đặt "Ẩn" không thấy gói trên thanh bên dù Công ty Demo được "Sử dụng".
- [ ] Dự án đặt riêng "Sử dụng" ở Phòng Kinh doanh khi Giao việc Ẩn ở đó: ô báo "Cần gói Giao việc (đang Ẩn ở đơn vị này)", nút "Lưu quyền đã giao" khóa, API lưu cũng trả lỗi. Cùng thao tác ở đơn vị chưa được giao Giao việc thì chữ là "chưa giao cho đơn vị này".
- [ ] Chi nhánh Miền Trung chỉ kế thừa "Sử dụng" Dự án nhưng Ẩn Giao việc: ô hiện "Không dùng được", người trong chi nhánh không thấy Dự án; lưu vẫn được.
- [ ] Cập nhật Hồi tố 1.0.0 → 1.1.0 khi Giao việc đang 1.0.2: hộp nêu "nâng kèm Giao việc 1.0.2 → 1.1.0", nút "Triển khai 2 gói"; đơn vị nào nâng Hồi tố thì Giao việc của đơn vị đó lên 1.1.0 trước; bấm "Hủy" thì không gói nào đổi.
- [ ] Triển khai Dự án 1.1.0 theo đợt: sau đợt 1, Phòng Tổng hợp và Phòng PTPM ở 1.1.0, đơn vị khác vẫn 1.0.0; ma trận giao hiện đúng bản từng đơn vị; người đang mở trang Dự án không bị tải lại.
- [ ] "Giao cả bộ" mức Sử dụng cho Phòng Kỹ thuật: 10 gói đều có dòng giao Sử dụng ở Phòng Kỹ thuật; không tạo dòng giao nào cho bộ.
- [ ] Gỡ Giao việc khi 6 gói đã cài đang cần: hộp "Không gỡ được Giao việc" nêu đủ 6 gói, chỉ có nút "Đóng"; API gỡ cũng bị chặn.
- [ ] Gỡ Kho tài liệu: hộp nêu thẻ Tài liệu ở Chi tiết công việc và Chi tiết dự án ("Gỡ cùng"); sau khi gỡ, hai thẻ biến mất, đối tượng vào thùng rác và khôi phục được trong 72 giờ; sau 72 giờ khôi phục được từ ảnh chụp (giữ 30 ngày).
- [ ] Phần mở rộng của `bao_cao_tuan` trong Chi tiết công việc chỉ hiện ở đơn vị được giao cả `giao_viec` và `bao_cao_tuan`.
- [ ] Ngưỡng cảnh báo Công ty Demo 25%, Phòng Kỹ thuật đặt riêng 20%: Tình trạng thời hạn của việc do Phòng Kỹ thuật phụ trách dùng 20%, việc của Phòng Tổng hợp dùng 25% (kế thừa).
- [ ] Giờ nhắc: Phòng Tổng hợp kế thừa 07:00, Phòng Kỹ thuật đặt riêng 07:30; luồng Nhắc hạn chạy đúng giờ của từng đơn vị.
- [ ] Hạn nộp báo cáo tuần 17:00 thứ Sáu đọc từ cài đặt gói theo đơn vị, không từ bảng nào trong gói.
- [ ] Gói "Theo dõi đào tạo" gọi máy chủ chưa khai: nút "Duyệt, đưa lên kho" khóa. "Trả lại kèm lý do" không nhập lý do thì không gửi được.
- [ ] Hạ Phòng Tổng hợp từ Dự án 1.1.0 về 1.0.0: dữ liệu nhập ở 1.1.0 còn nguyên; trang đơn vị đã sửa còn nguyên.
- [ ] Người của đơn vị Quản lý vẫn chỉ thấy dòng theo phạm vi dòng của mình (mức giao gói không mở rộng quyền dữ liệu).
