# 5a · Bộ Giao việc

- **Mockup:** [docs/mockups/src/screens/GvPack.jsx](../mockups/src/screens/GvPack.jsx)
- **Giai đoạn:** G7 (mục 6 G7: "Kho tính năng và giao gói", "Gói phụ thuộc và mở rộng gói khác"), G2 (kết nối PostgreSQL chỉ đọc, đồng bộ); §11.3, §11.4 của kế hoạch
- **Gói:** bộ gói "Bộ Giao việc", gồm 10 gói: `giao_viec`, `nhac_han`, `bao_cao_tuan`, `du_an`, `diem_k`, `knl`, `hoi_to`, `tai_lieu`, `bao_cao_tong_hop`, `muc_do_dung_ai`.
- **Người dùng:**
  - Quản trị hệ thống (mẫu: Trần Minh Quân · Quản trị hệ thống · Phòng CNTT): cài, cập nhật, gỡ gói; giao gói cho đơn vị; chạy chuyển dữ liệu.
  - Người thuộc đơn vị có quyền **Quản lý** một gói: xem bộ gói, đổi cài đặt gói theo đơn vị của đơn vị mình và đơn vị con (2d).
  - Lãnh đạo, Chuyên viên, Giám đốc: không mở màn này.
- **Đường vào:** thanh bên "Quản trị › Bộ Giao việc" (menu của quản trị hệ thống: Không gian · Ứng dụng · Dữ liệu · Quản trị gồm Kho tính năng, Quản lý gói, Bộ Giao việc, Quản trị Giao việc, Trình dựng trang, Cấu hình menu, Phân quyền, Nhật ký); thẻ bộ gói "Bộ Giao việc" ở Kho tính năng (2b).

## Mục đích
Quản trị thấy cả Bộ Giao việc trên một màn: 10 gói, gói nào cần gói nào, gói nào mở rộng gói nào. Từ đây quản trị giao từng gói cho từng đơn vị; lỗi phụ thuộc hiện ngay trên ô. Màn cũng chuyển dữ liệu từ GIAOVIEC sang bảng của các gói. Màn thay trang bật/tắt 9 module theo đơn vị của GIAOVIEC.

## Bố cục
- **Đầu trang:** "Quản trị › Kho tính năng › Bộ Giao việc"; tiêu đề "Bộ Giao việc" kèm chip "10/10 gói đã cài"; mô tả "Giao việc, báo cáo tuần, dự án, Điểm K tháng và nhắc hạn. Mỗi gói giao cho đơn vị và cập nhật riêng."; nút "Xuất bộ gói", "Giao cho đơn vị".
- **Dải số:** gói đã cài (10/10), gói có bản cập nhật (2: Giao việc, Hồi tố), đơn vị dùng Giao việc (37/38), gói cần Giao việc (6), lỗi khi giao gói (số đỏ khi > 0).
- **Thẻ:** "Các gói", "Giao theo đơn vị", "Chuyển dữ liệu".
- **Thẻ "Các gói":**
  - "Phụ thuộc giữa các gói": sơ đồ, `giao_viec` ở giữa ("gói chính", "Có bản 1.1.0"); Hồi tố "v1.0.0 · có bản 1.1.0"; chú giải "Cần gói" (mũi tên liền), "Mở rộng khi có" (mũi tên đứt);
  - "Thông tin bộ gói": Phiên bản, Gói chính, Đã cài ("10/10 gói"), Vai trò của gói, Dùng chung ("Tài khoản, cây đơn vị, phân quyền, thông báo"); hộp cảnh báo "Hồi tố 1.1.0 cần Giao việc 1.1.0: cập nhật kèm Giao việc 1.0.2 → 1.1.0."; nút "Mở Quản lý gói". Kênh nhắn tin (Zalo, eOffice) thuộc lõi nên không liệt kê ở đây;
  - 10 thẻ gói: biểu tượng, chip trạng thái ("Đã cài", "Có bản 1.1.0"), tên (mở màn của gói), "v{phiên bản} · n/38 đơn vị", mô tả, chip phụ thuộc ("Cần Giao việc 1.0", "Mở rộng: Dự án", "6 gói cần gói này", "Bản 1.1.0 cần Giao việc 1.1.0").
- **Thẻ "Giao theo đơn vị":**
  - "Giao gói theo đơn vị", dòng phụ "Bấm ô để đổi mức. Quản lý: đơn vị tự chỉnh biểu mẫu, tuyến duyệt và cài đặt gói (ngưỡng cảnh báo, giờ nhắc, hạn nộp báo cáo tuần). 30 đơn vị khác kế thừa đơn vị cha.";
  - chú giải Kế thừa, Sử dụng, Quản lý, Ẩn, "Thiếu gói cần có";
  - ma trận: dòng theo cây đơn vị, thụt lề theo cấp: Công ty Demo › Ban Giám đốc, Phòng Tổng hợp (› Tổ Văn thư – Lưu trữ, Tổ Lễ tân), Phòng Kế toán, Phòng Kỹ thuật, Phòng Kinh doanh (8 trong 38 đơn vị; đơn vị không hiện kế thừa đơn vị cha); cột là 10 gói, dưới tên ghi "Gói chính", "Cần Giao việc" hoặc "Tùy chọn"; ô Kế thừa ghi thêm mức thực nhận theo đơn vị cha gần nhất (ghi "Ẩn" khi Giao việc đang Ẩn ở đơn vị);
  - hộp lỗi dưới ma trận; dòng ghi chú lưu; nút "Hủy thay đổi", "Lưu thay đổi";
  - "Vai trò nghiệp vụ ở Phòng Tổng hợp": Người, Vai trò của gói, Được làm. Nguyễn Văn An và Vũ Thị Lan (khi được ủy quyền) là Lãnh đạo; Phạm Thu Hà, Đỗ Văn Long, Lê Minh Tâm là Chuyên viên; Trần Quốc Bảo là Giám đốc;
  - "Cài đặt gói theo đơn vị · Phòng Tổng hợp": Ngưỡng cảnh báo (Giao việc) "25% … kế thừa Công ty Demo"; Giờ nhắc hạn (Nhắc hạn) "07:00 · kế thừa Công ty Demo. Phòng Kỹ thuật đặt riêng 07:30"; Kênh nhắc (Nhắc hạn) "Trong ứng dụng và Zalo qua `zalo_gateway` · kế thừa Công ty Demo"; Hạn nộp báo cáo tuần (Báo cáo tuần) "17:00 thứ Sáu, nhắc lúc 15:00 · kế thừa Công ty Demo"; nút "Mở Quản lý gói".
- **Thẻ "Chuyển dữ liệu"** (§11.3):
  - dải 4 bước: Kết nối nguồn, Ghép bảng, Chạy thử, Nhập và đồng bộ;
  - "Ghép bảng nguồn với bảng của gói": bảng nguồn → bảng đích, số dòng, cách xử lý; "Ghép giá trị Trạng thái (nguồn → trường Chọn một)";
  - "Kết nối nguồn": Loại (PostgreSQL 16), Máy chủ đã khai (`giaoviec_csdl`), Đăng nhập ("Đã lưu bí mật", chip "chỉ đọc"; không hiện tài khoản), kết quả kiểm kết nối;
  - "Chạy thử": nút "Chạy thử" / "Chạy lại", danh sách kiểm đạt hoặc lệch, gồm "14 hồ sơ đang chờ nhập được";
  - "Lịch chuyển: nhập một lần, đồng bộ một chiều đến ngày chuyển": 04/12 chạy thử; 05/12 22:00 nhập một lần (hồ sơ đã xử lý thành hồ sơ đã đóng, hồ sơ đang chờ vẫn chờ duyệt, giữ người gửi, người duyệt, lịch sử); 06/12 → 30/12 đồng bộ 15 phút/lần; 31/12 ngày chuyển: khóa ghi hệ thống nguồn, đồng bộ lần cuối, đối soát số liệu Tổng quan (46 / 31 / 11 / 3 / 2) và số hồ sơ đang chờ, rồi mới mở ghi trên MiraiKobo và bật gói cho từng đơn vị.

## Dữ liệu
- **Gói và phiên bản:** `feature_packs`, `feature_pack_versions` (manifest). Danh sách 10 gói, `requires`, `enhances` và phần bên trong: bảng §11.4.
- **Phụ thuộc:** `feature_pack_dependencies` (gói cần, phiên bản tối thiểu, `requires` hoặc `enhances`). Mẫu: `hoi_to` 1.0.0 (đang cài) cần `giao_viec` 1.0, bản 1.1.0 cần `giao_viec` 1.1.0; các gói cần khác cần 1.0.
- **Phần mở rộng:** `pack_extensions` (gói nguồn, gói đích, đối tượng đích: bảng, trang, hộp hồ sơ, danh mục báo cáo). Ví dụ:
  - `knl` thêm bảng con Phân bổ KNL vào biểu mẫu Giao việc và Đề nghị dự án;
  - `bao_cao_tuan` thêm trường đếm và thẻ vào Chi tiết công việc;
  - `du_an` thêm trường Dự án vào bảng Công việc.
- **Giao cho đơn vị:** `pack_assignments` (đơn vị, gói, mức). Đơn vị con kế thừa đơn vị cha theo `units.parent_id`. Mẫu: Hồi tố Ẩn ở Công ty Demo, Sử dụng ở Phòng Tổng hợp (hai tổ con kế thừa).
- **Cài đặt gói theo đơn vị:** `pack_unit_settings` (gói, đơn vị, khóa, giá trị, kế thừa hay đặt riêng). Mẫu: Công ty Demo đặt ngưỡng cảnh báo 25%, giờ nhắc 07:00, kênh trong ứng dụng và Zalo qua `zalo_gateway`, hạn nộp báo cáo tuần 17:00 thứ Sáu; Phòng Tổng hợp kế thừa cả bốn (như 5d, §11.5); Phòng Kỹ thuật đặt riêng giờ nhắc 07:30. Kênh chỉ chọn trong danh sách máy chủ quản trị hệ thống đã khai (§11.2).
- **Vai trò:** Lãnh đạo, Chuyên viên, Giám đốc lấy từ lõi; người mới vào phòng nhận Chuyên viên.
- **Bộ gói:** `feature_pack_bundles` (bộ gói, danh sách gói và phiên bản tối thiểu).
- **Chuyển dữ liệu:** `data_connections` (PostgreSQL, cờ chỉ đọc, mã máy chủ, tham chiếu bí mật), `dataset_sources`, `sync_runs`. Ghép theo §11.1 và §11.4:
  - `cv_cong_viec` → Công việc (`giao_viec`); `cv_bao_cao_tuan` → Báo cáo tuần (`bao_cao_tuan`); dự án, việc chi tiết, tiêu chí K (33), kỳ K, hồ sơ K về bảng của gói tương ứng (8 bảng);
  - các bảng yêu cầu (đề xuất, điều chỉnh, hoàn thành, gia hạn, hồi tố) → hồ sơ của gói: 503 đã đóng, 14 đang chờ giữ nguyên người gửi, người duyệt, lịch sử (§11.3 bước 4);
  - phòng ban và `cau_hinh_canh_bao_phong` → dòng "Cài đặt gói theo đơn vị" (`pack_unit_settings` của `giao_viec`: ngưỡng; `nhac_han`: giờ nhắc), ghép với cây đơn vị có sẵn; gói không có bảng phòng ban;
  - người dùng, phòng ban → ghép với tài khoản và cây đơn vị của lõi, không tạo bảng mới;
  - thông báo, nhật ký, phiên đăng nhập: không chuyển, xuất ra tệp lưu trữ.
- **Ghép Trạng thái:** DRAFT → Nháp, PENDING_APPROVAL → Chờ duyệt, IN_PROGRESS → Đang thực hiện, PENDING_COMPLETION → Chờ duyệt hoàn thành, COMPLETED → Hoàn thành, CANCELLED → Đã hủy.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Cài hoặc cập nhật một gói | Quản trị | Kiểm `requires` và phiên bản tối thiểu; thiếu thì đề nghị cài hoặc nâng gói còn thiếu (cập nhật Hồi tố 1.1.0 thì cập nhật kèm Giao việc 1.0.2 → 1.1.0) |
| Gỡ một gói | Quản trị | Bị chặn nếu gói khác đang cần; gỡ được thì tự chụp ảnh gói và dữ liệu (giữ 30 ngày), gỡ sạch phần mở rộng, đối tượng bị gỡ vào thùng rác 72 giờ |
| "Xuất bộ gói" | Quản trị | Xuất manifest của 10 gói |
| "Giao cho đơn vị" | Quản trị | Mở thẻ "Giao theo đơn vị" |
| Bấm ô ma trận | Quản trị | Đổi mức theo vòng Kế thừa → Sử dụng → Quản lý → Ẩn (Công ty Demo: Sử dụng → Quản lý → Ẩn); kiểm phụ thuộc ngay |
| "Lưu thay đổi" | Quản trị | Ghi `pack_assignments`; menu của người dùng lắp lại theo gói được giao (2e) |
| "Hủy thay đổi" | Quản trị | Về mức đã lưu |
| "Mở Quản lý gói" | Quản trị, Quản lý gói | Mở 2d để đổi cài đặt theo đơn vị, phiên bản |
| "Chạy thử" / "Chạy lại" | Quản trị | Chạy trên bản sao; báo số dòng và chỗ lệch, không đổi dữ liệu của gói |
| Nhập một lần, bật đồng bộ | Quản trị | Nhập toàn bộ, kể cả hồ sơ đang chờ; sau đó đồng bộ một chiều 15 phút một lần |
| Ngày chuyển | Quản trị | Khóa ghi GIAOVIEC, đồng bộ lần cuối, đối soát số liệu Tổng quan và số hồ sơ đang chờ; khớp thì mới mở ghi trên MiraiKobo và bật gói cho từng đơn vị |

## Quy tắc và thông báo
- **Cài và gỡ:** cài gói thì kiểm `requires` và phiên bản tối thiểu; không gỡ được gói đang có gói khác cần (ví dụ `giao_viec`); gỡ gói tùy chọn (`knl`, `tai_lieu`, `muc_do_dung_ai`) thì tự chụp ảnh gói và dữ liệu (giữ 30 ngày), gỡ sạch phần mở rộng, đối tượng bị gỡ vào thùng rác 72 giờ (4a).
- Hộp cảnh báo khi bản mới của một gói cần bản mới của gói khác: "Hồi tố 1.1.0 cần Giao việc 1.1.0: cập nhật kèm Giao việc 1.0.2 → 1.1.0."
- **Giao theo đơn vị:**
  - không giao Sử dụng hay Quản lý một gói cho đơn vị đang Ẩn gói nó cần. Ô đặt riêng vi phạm tô đỏ, ghi "Cần Giao việc", chú thích "Cần gói Giao việc cho đơn vị này";
  - ô Kế thừa mà gói cần đang Ẩn: ghi "Ẩn", chú thích "Giao việc đang Ẩn ở đơn vị này", không tính là lỗi;
  - hộp lỗi: "{Đơn vị}: {Gói} cần gói Giao việc cho đơn vị này. Đổi ô Giao việc của đơn vị đó sang Sử dụng, hoặc đổi ô báo lỗi về Kế thừa hay Ẩn." Nhiều lỗi nối bằng dấu chấm phẩy;
  - còn lỗi: ghi chú "Sửa ô báo lỗi rồi lưu.", nút "Lưu thay đổi" khóa, chú thích "Còn ô báo lỗi trong ma trận". Không lỗi: "Thay đổi áp dụng khi lưu.";
  - máy chủ kiểm lại khi lưu, không chỉ trên giao diện.
- **Phần mở rộng** chỉ hoạt động khi cả hai gói cùng được cài và cùng được giao cho đơn vị. Ví dụ: đơn vị Ẩn `knl` thì biểu mẫu Giao việc ở đơn vị đó không có Phân bổ KNL.
- **Bộ gói** chỉ là cách cài nhiều gói một lần; sau đó mỗi gói giao và cập nhật riêng. Đơn vị chỉ cần nhắc hạn và báo cáo tuần thì dùng `giao_viec`, `nhac_han`, `bao_cao_tuan`.
- **Không thuộc gói nào:** kênh eOffice, Zalo (máy chủ đã khai, kênh thông báo của lõi); đơn vị, người dùng, vai trò (vai trò theo đơn vị `unit_roles` của lõi, §5 G1). Gói không tự tạo bảng người dùng hay phòng ban.
- **Mức Quản lý của gói ở đơn vị** (§6 G7): người sửa được là Lãnh đạo hoặc Quản trị đơn vị của đơn vị đang làm việc có mức Quản lý; Chuyên viên không sửa được. Ở GV và G7, họ chỉ sửa cài đặt gói theo đơn vị (`pack_unit_settings`), dòng danh mục của gói, và nhân bản trang của gói thành trang của đơn vị. Công thức, sơ đồ trạng thái, tuyến duyệt, luồng, trường của gói chỉ đổi bằng bản mới của gói (ADR 0012). Lớp tùy biến có từ G9.
- **Chuyển dữ liệu:**
  - kết nối nguồn chỉ đọc (D4, ADR 0005): "Nguồn chỉ đọc, không ghi gì vào CSDL nguồn"; màn hiện mã máy chủ đã khai và tham chiếu bí mật, không hiện mật khẩu;
  - chạy thử: "Chạy trên bản sao, không ảnh hưởng dữ liệu của gói.";
  - người dùng chưa khớp email: "Ghép tay trước ngày nhập, nếu không hồ sơ của họ mang tên "Người dùng chưa ghép"";
  - việc có Hạn trước Bắt đầu: "Nhập nguyên trạng; % thời gian còn lại tính bằng 0";
  - trong thời gian đồng bộ, bảng của gói chỉ đọc, người dùng vẫn làm trên GIAOVIEC;
  - hồ sơ đã xử lý nhập thành hồ sơ đã đóng; hồ sơ đang chờ chuyển thành hồ sơ đang chờ, giữ người gửi, người duyệt, lịch sử (§11.3 bước 4);
  - ngày chuyển chỉ mở ghi trên MiraiKobo khi số liệu Tổng quan và số hồ sơ đang chờ khớp nguồn.

## Trạng thái
- Gói: Đã cài, Có bản cập nhật. Cả 10 gói đã cài ở dữ liệu mẫu.
- Ô ma trận: Kế thừa (kèm mức thực), Sử dụng, Quản lý, Ẩn, lỗi "Cần Giao việc".
- Ma trận có thay đổi chưa lưu; có lỗi (nút lưu khóa).
- Chuyển dữ liệu: bước đang làm (✓ cho bước xong); chạy thử chưa chạy, có lệch, đạt; đồng bộ đang chạy, lượt lỗi (`sync_runs`); đã chuyển. Lỗi kết nối nguồn: dừng ở bước 1.
- Không có quyền: người không phải Quản trị và không có quyền Quản lý gói nào nhận 404.

## Liên quan
- Màn: 2b (kho, thẻ bộ gói), 2d (quản lý gói, cài đặt theo đơn vị), 2e (menu theo gói được giao), 6h (quản trị), 1a (kết nối CSDL), 4a (thùng rác, ảnh chụp), 5b–5g (nội dung các gói).
- Quyết định: D3, D4; ADR 0005, 0008, 0009.
- Kế hoạch: G2, G7; §5 (bảng G7); §11.1 hàng "Bật/tắt 9 module theo đơn vị"; §11.3; §11.4.
- Màn GIAOVIEC cũ: `/admin/unit-features` (TinhNangDonVi, bật tắt 9 module theo đơn vị). Chuyển dữ liệu không có màn cũ.

## Nghiệm thu
- [ ] `NT-5a-01` Cài "Bộ Giao việc" trên hệ thống chưa có gói nào: đủ 10 gói, mỗi gói có phiên bản riêng; cập nhật `giao_viec` không đổi phiên bản gói khác.
- [ ] `NT-5a-02` Cập nhật Hồi tố lên 1.1.0 khi Giao việc đang 1.0.2: màn báo "cập nhật kèm Giao việc 1.0.2 → 1.1.0"; không đồng ý thì không cập nhật, Hồi tố 1.0.0 vẫn chạy.
- [ ] `NT-5a-03` Gỡ `giao_viec` khi còn gói cần nó: bị chặn, thông báo nêu tên các gói đang cần.
- [ ] `NT-5a-04` Gỡ `knl`: Phân bổ KNL biến khỏi biểu mẫu Giao việc và Đề nghị dự án, dữ liệu vào thùng rác; giao việc vẫn chạy.
- [ ] `NT-5a-05` Phòng Kinh doanh Ẩn Giao việc, Báo cáo tuần đặt Sử dụng: ô báo "Cần Giao việc", hộp lỗi ghi "Phòng Kinh doanh: Báo cáo tuần cần gói Giao việc cho đơn vị này…", "Lưu thay đổi" khóa; gọi API lưu cũng bị từ chối.
- [ ] `NT-5a-06` Đổi ô đó về Kế thừa: hết lỗi, ô ghi mức thực "Ẩn", lưu được; Phòng Kinh doanh không dùng được Báo cáo tuần. `knl` không cần gói nào nên đặt Sử dụng được ở Phòng Kinh doanh.
- [ ] `NT-5a-07` Tổ Văn thư – Lưu trữ để Kế thừa: nhận mức của Phòng Tổng hợp (ví dụ Hồi tố Sử dụng), không phải của Công ty Demo.
- [ ] `NT-5a-08` Đơn vị Sử dụng `giao_viec` nhưng Ẩn `bao_cao_tuan`: Chi tiết công việc không có thẻ Báo cáo tuần, bảng Công việc không có trường đếm.
- [ ] `NT-5a-09` Đơn vị chỉ dùng `giao_viec`, `nhac_han`, `bao_cao_tuan`: nhắc hạn và báo cáo tuần chạy đủ; menu không có Dự án, Điểm K tháng.
- [ ] `NT-5a-10` Ngưỡng cảnh báo của Công ty Demo 25%: Phòng Tổng hợp để kế thừa nhận 25%. Giờ nhắc Công ty Demo 07:00: Phòng Tổng hợp kế thừa 07:00, Phòng Kỹ thuật đặt riêng 07:30; đổi giờ ở Công ty Demo không ghi đè 07:30.
- [ ] `NT-5a-11` Kết nối nguồn GIAOVIEC: mọi lệnh ghi vào nguồn bị từ chối; "Chạy thử" không đổi dữ liệu của gói.
- [ ] `NT-5a-12` Trong thời gian đồng bộ, sửa dòng Công việc trên MiraiKobo bị từ chối; mỗi lượt 15 phút có bản ghi `sync_runs`. Ngày chuyển: Tổng quan Phòng Tổng hợp khớp 46 / 31 / 11 / 3 / 2 và số hồ sơ đang chờ khớp nguồn thì mới mở ghi; lệch thì chưa mở ghi.
- [ ] `NT-5a-13` GH-0034 sau khi chuyển vẫn chờ Nguyễn Văn An duyệt, người gửi Phạm Thu Hà, lịch sử hồ sơ đủ.
