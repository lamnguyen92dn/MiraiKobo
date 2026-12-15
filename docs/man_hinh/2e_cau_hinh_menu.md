# 2e · Cấu hình menu

- **Mockup:** [docs/mockups/src/screens/MenuConfig.jsx](../mockups/src/screens/MenuConfig.jsx)
- **Giai đoạn:** G7 (mục "Menu động, cấu hình được" của G7; bảng `nav_items`, `nav_layouts`, `user_nav_prefs`, `snapshots` ở §5; §4.5 chuỗi kiểm quyền; §11.4 cho các gói mẫu; ADR 0009)
- **Gói:** Không có (màn nền tảng). Mục mẫu đến từ lõi, Bộ Giao việc (`giao_viec`, `bao_cao_tuan`, `du_an`, `diem_k`, `knl`, `tai_lieu`, `bao_cao_tong_hop`, `muc_do_dung_ai`, `nhac_han` cho huy hiệu), các gói lõi Nghỉ phép, Quyền truy cập, Đặt phòng họp.
- **Người dùng:**
  - quản trị hệ thống (mockup: Trần Minh Quân · Quản trị · Phòng CNTT): sửa bố cục Toàn tổ chức và bố cục của mọi đơn vị;
  - người có quyền quản lý menu của một đơn vị: sửa bố cục đơn vị mình; xem bố cục Toàn tổ chức ở chế độ chỉ đọc;
  - mọi người dùng: tab "Menu của tôi" (tùy chỉnh riêng). Người không có quyền quản lý menu chỉ thấy tab này.
- **Đường vào:** thanh bên "Quản trị › Cấu hình menu". Tab "Menu của tôi" cũng mở được từ chỗ cài đặt cá nhân.

## Mục đích
Quản trị sắp xếp nhóm và mục trên thanh bên cho toàn tổ chức hoặc từng đơn vị. Họ xem trước menu theo vai trò hoặc theo một người, rồi xuất bản thành phiên bản khôi phục được. Mỗi người dùng tự ghim, ẩn, thu gọn và đổi thứ tự mục trên menu của mình, trong giới hạn đơn vị cho phép.

## Bố cục
- **Đầu trang:** đường dẫn "Quản trị", tiêu đề "Cấu hình menu", nút "Hướng dẫn" (ngăn kéo: phạm vi, ai thấy mục nào và tên đầy đủ của LĐ, CV, GĐ, QT, nháp và xuất bản, mục mới từ gói, huy hiệu, menu của tôi), thẻ "Bố cục menu | Menu của tôi".
- **Tab Bố cục menu, thanh công cụ:**
  - ô phạm vi: "Phòng Tổng hợp · Kế thừa từ Toàn tổ chức · đặt riêng 3 mục" hoặc "Toàn tổ chức · Bố cục gốc · Công ty Demo, 1.240 người". Danh sách "Bố cục của" có hai phạm vi và nút "Đặt riêng cho đơn vị khác…";
  - chip trạng thái "Nháp" (vàng) hoặc "Đã xuất bản" (xanh), kèm dòng "1 thay đổi chưa xuất bản · đã lưu lúc 09:40" hoặc "v13 · 04/12/2026 09:50";
  - nút "Lịch sử phiên bản": danh sách phiên bản (số, nội dung, thời điểm, người xuất bản), bản đang dùng có chip "Đang dùng", bản khác có "Khôi phục";
  - nút "Lưu nháp", nút chính "Xuất bản" (mở hộp xác nhận).
- **Cột trái "Nhóm và mục":**
  - đầu cột: số nhóm và mục ("9 nhóm · 25 mục"), nút "Thêm nhóm", nút "Thêm mục" mở danh sách "Thêm vào nhóm {nhóm của mục đang chọn}" gồm ba loại: "Trang của đơn vị", "Mục từ gói đã cài", "Liên kết";
  - phần "Mục mới từ gói" ngay dưới đầu cột (một dải trong khối, không khung riêng): chip "2 chờ xếp chỗ", dòng "Gói Dự án vừa cập nhật lên 2.1.0. Mục chưa xếp chỗ tạm hiện ở cuối nhóm Dự án.", mỗi mục có tên, gói, vai trò thấy và nút "Đặt vào nhóm" (danh sách nhóm, nhóm gói đề nghị có chữ "Gói đề nghị");
  - lưới cây có hàng tiêu đề "Mục · Nguồn · LĐ · CV · GĐ · QT" (rê chuột vào chữ viết tắt thấy tên vai trò). Mỗi nhóm có tay kéo, nút thu gọn, tên và số mục. Mỗi mục có: tay kéo; biểu tượng; nhãn (bút chì khi đã đổi tên, chú thích "Đã đổi tên · tên gốc: …"); chip nguồn ("Lõi", "Gói {tên gói}", "Trang đơn vị", "Liên kết"); bốn ô vai trò bật/tắt được; biểu tượng trạng thái (gói đang Ẩn, đã ẩn khỏi menu, đã khóa). Vạch xanh bên trái nghĩa là mục đặt riêng cho đơn vị. Mục đang chọn có nút lên/xuống;
  - mặc định thu gọn nhóm Dự án, Đánh giá, Quản trị.
- **Cột giữa, thuộc tính mục đang chọn** (mặc định "Hồ sơ chờ duyệt"):
  - biểu tượng, nhãn, chip nguồn; chip "Kế thừa từ Toàn tổ chức" hoặc "Đặt riêng cho Phòng Tổng hợp";
  - "Nhãn" (ô nhập, dòng "Tên gốc: … · Dùng tên gốc" khi đã đổi);
  - "Biểu tượng" (lưới 12 biểu tượng);
  - "Trang đích" (đường dẫn, dòng "Trang hệ thống", "Trang của gói …", "Trang của Phòng Tổng hợp, đã bật Hiện trong menu" hoặc "Máy chủ đã khai · mở ở thẻ mới");
  - "Nhóm" (chọn nhóm), nút lên/xuống, dòng "Vị trí 3 trên 3 trong nhóm";
  - "Hiện với vai trò" (4 ô chọn);
  - "Thứ tự riêng theo vai trò": mỗi vai trò nghiệp vụ đang thấy mục có segmented "Theo nhóm | Đầu nhóm | Đầu menu";
  - "Huy hiệu": "Không hiện", "Hồ sơ chờ tôi duyệt" (dịch vụ của hệ thống), "Việc cần nhắc" (dịch vụ của gói Nhắc hạn); biểu tượng (?) cạnh nhãn: "Số đếm tính theo quyền của từng người xem, làm mới khi có thông báo.";
  - công tắc "Ẩn khỏi menu" và "Khóa · Người dùng không ẩn được";
  - cuối thẻ: "Dùng lại cấu hình của Toàn tổ chức" (mục đặt riêng có ở bố cục gốc), "Gỡ khỏi menu" (trang đơn vị, liên kết).
- **Cột phải "Xem trước":** chip "Bản nháp" hoặc "Đã xuất bản"; chọn vai trò (Lãnh đạo / Chuyên viên / Giám đốc); ô "Hoặc chọn một người…" (Nguyễn Văn An, Phạm Thu Hà, Lê Minh Tâm của Phòng Tổng hợp; "Xem theo vai trò" để bỏ chọn). Bên dưới là thanh bên thu nhỏ: tên đơn vị, mục "Đầu menu" không có nhãn nhóm, "Đã ghim" (khi xem theo người), các nhóm, huy hiệu đỏ, chip "Mới" cho mục chưa xếp chỗ, dòng người xem. Cuối cột là danh sách "Không hiện" kèm lý do.
- **Tab Menu của tôi:**
  - thẻ "Mục trên menu của bạn": dòng "Theo bố cục của Phòng CNTT", nút "Khôi phục mặc định của đơn vị" (sau khi bấm có thông báo nhanh "Đã khôi phục mặc định của đơn vị"). Câu "thay đổi chỉ áp dụng cho bạn và hiện ngay ở thanh bên" nằm trong Hướng dẫn. Mỗi nhóm có công tắc "Thu gọn trên menu". Mỗi mục có nút ghim, nút lên/xuống, công tắc "Hiện". Mục khóa có biểu tượng khóa và công tắc mờ;
  - thẻ "Đã ghim" (bỏ ghim bằng ✕; rỗng: trạng thái trống "Chưa ghim mục nào" / "Bấm biểu tượng ghim ở danh sách để đưa mục lên đầu menu.");
  - thẻ "Gần đây" (5 trang mở gần nhất, giờ mở, "Ghim"/"Bỏ ghim"), công tắc "Hiện Gần đây trên menu · 3 trang mở gần nhất, ngay dưới mục đã ghim";
  - biểu tượng (?) cạnh cột "Hiện": "Mục đã ẩn vẫn tìm được bằng Ctrl+K. Mục đơn vị đã khóa thì không ẩn được.";
  - thanh bên thật của người đang đăng nhập đổi ngay theo các thao tác này.

## Dữ liệu
- `nav_items` (§5): nguồn (lõi, gói, trang, liên kết), khóa, nhãn và biểu tượng mặc định, nhóm đề nghị, vai trò thấy mặc định, dịch vụ đếm huy hiệu. Nguồn mục:
  - lõi: Trang của tôi, Hồ sơ của tôi, Hồ sơ chờ duyệt, Trợ lý, các mục Quản trị, mục dựng của đơn vị (Bảng dữ liệu, Biểu mẫu, Quy trình, Tự động hóa, Trang của đơn vị);
  - gói: khai trong manifest (nhóm, nhãn, biểu tượng, trang đích, vai trò mặc định, huy hiệu);
  - trang đơn vị có bật "Hiện trong menu" (2a, `pages`);
  - liên kết tới máy chủ đã khai (D3, §4.7).
- `nav_layouts` (§5): phạm vi (tổ chức hoặc đơn vị), cây nhóm và mục, mục ẩn, mục khóa, nhãn đổi, thứ tự theo vai trò, phiên bản, trạng thái nháp / đã xuất bản. Bố cục đơn vị chỉ lưu phần đặt riêng ("đặt riêng 3 mục"), phần còn lại đọc từ đơn vị cha.
- `user_nav_prefs` (§5): người, mục ghim, mục ẩn, nhóm thu gọn, thứ tự riêng trong nhóm.
- `pack_assignments` (2d): gói Ẩn với đơn vị thì mục của gói bị bỏ ở bước lọc đầu.
- Quyền mở trang: bước 3 của chuỗi kiểm quyền (§4.5) trên `pages`.
- Dịch vụ huy hiệu: "Hồ sơ chờ tôi duyệt" (lõi, hộp hồ sơ chờ duyệt chung), "Việc cần nhắc" (`nhac_han`, §11.4). Chạy với quyền người xem.
- `snapshots`: mỗi lần xuất bản lưu một bản; "Khôi phục" nạp bản đó vào nháp.
- `audit_events`: lưu nháp, xuất bản, khôi phục.
- Dữ liệu mẫu:
  - Phòng Tổng hợp đặt riêng 3 mục: thêm trang "Chi tiết phòng họp", đổi nhãn "Báo cáo tuần" thành "Báo cáo tuần của phòng", ẩn "Đặt phòng họp";
  - mục khóa: Trang của tôi, Hồ sơ chờ duyệt, Công việc;
  - thứ tự riêng: Lãnh đạo thấy "Hồ sơ chờ duyệt" ở đầu menu; Giám đốc thấy "Tổng hợp đơn vị" ở đầu menu;
  - huy hiệu: Lãnh đạo (Nguyễn Văn An) 9 hồ sơ chờ, 6 việc cần nhắc; Giám đốc 2 hồ sơ chờ; Chuyên viên 4 việc cần nhắc; Trần Minh Quân 2;
  - Lê Minh Tâm không có quyền mở trang Kho tài liệu; Phạm Thu Hà ghim "Báo cáo tuần của phòng", tự ẩn "Văn bản eOffice";
  - phiên bản: Phòng Tổng hợp v10–v12, Toàn tổ chức v6–v8; Phòng Tổng hợp và Tổ Lễ tân 23 người.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Đổi phạm vi | Quản trị; quản lý menu đơn vị (chỉ đơn vị mình) | Cây, thuộc tính, xem trước, trạng thái, lịch sử theo phạm vi mới |
| Chọn mục | Người sửa bố cục | Thuộc tính mục hiện ở cột giữa, mục có nút lên/xuống |
| Bật/tắt ô vai trò (cây hoặc thuộc tính) | Người sửa bố cục | Đổi vai trò thấy mục; ở bố cục đơn vị, mục thành đặt riêng |
| Đổi nhãn, biểu tượng, huy hiệu, thứ tự theo vai trò | Người sửa bố cục | Lưu vào nháp; nhãn khác gốc thì có bút chì |
| Ẩn khỏi menu, Khóa | Người sửa bố cục | Ẩn: mục không hiện với ai trong phạm vi. Khóa: người dùng không ẩn được |
| Lên/xuống, chọn Nhóm | Người sửa bố cục | Đổi thứ tự trong nhóm hoặc chuyển nhóm (kéo thả cho kết quả như nhau) |
| Đặt vào nhóm (phần Mục mới từ gói) | Người sửa bố cục | Mục rời hàng chờ, vào cuối nhóm đã chọn |
| Thêm nhóm | Người sửa bố cục | Thêm "Nhóm mới" trước nhóm Quản trị |
| Thêm mục | Người sửa bố cục | Thêm sau mục đang chọn: trang đơn vị (chỉ ở bố cục đơn vị), mục gói chưa có trên menu, liên kết tới máy chủ đã khai |
| Dùng lại cấu hình của Toàn tổ chức | Người sửa bố cục đơn vị | Bỏ phần đặt riêng của mục, đưa mục về vị trí ở bố cục gốc |
| Gỡ khỏi menu | Người sửa bố cục | Bỏ trang đơn vị hoặc liên kết khỏi bố cục |
| Xem trước với vai trò / một người | Người sửa bố cục | Thanh bên thu nhỏ lắp theo năm lớp lọc với bản nháp |
| Lưu nháp | Người sửa bố cục | Lưu bản nháp; người dùng vẫn thấy bản đã xuất bản |
| Xuất bản | Người sửa bố cục | Hộp xác nhận; xuất bản tạo phiên bản mới, chip "Đã xuất bản" |
| Khôi phục (Lịch sử phiên bản) | Người sửa bố cục | Nạp phiên bản cũ vào nháp, chip về "Nháp" |
| Ghim, bỏ ghim | Mọi người dùng | Mục lên nhóm "Đã ghim" đầu thanh bên |
| Ẩn mục (công tắc Hiện) | Mọi người dùng | Mục rời thanh bên, vẫn tìm được bằng Ctrl+K; mục khóa không tắt được |
| Thu gọn trên menu | Mọi người dùng | Nhóm chỉ còn nhãn và mũi tên trên thanh bên; bấm nhãn nhóm để mở lại |
| Lên/xuống trong nhóm | Mọi người dùng | Đổi thứ tự riêng của người đó |
| Hiện Gần đây trên menu | Mọi người dùng | Thêm nhóm "Gần đây" (3 trang) dưới "Đã ghim" |
| Khôi phục mặc định của đơn vị | Mọi người dùng | Xóa tùy chỉnh riêng, menu theo bố cục đơn vị |

## Quy tắc và thông báo
- **Năm lớp lọc khi lắp menu** (ADR 0009, theo đúng thứ tự):
  1. gói được giao cho đơn vị đang làm việc (bỏ mức Ẩn);
  2. vai trò;
  3. quyền mở trang (chuỗi kiểm quyền §4.5);
  4. bố cục của tổ chức và đơn vị;
  5. tùy chỉnh của người dùng.
- **Không bao giờ hiện mục người đó không mở được.** Menu chỉ là lối vào; mở thẳng đường dẫn vẫn bị chuỗi kiểm quyền ở máy chủ chặn.
- **Kế thừa theo cây đơn vị:** đơn vị con dùng bố cục đơn vị cha cho tới khi đặt riêng. Bố cục đơn vị chỉ lưu phần khác. Sửa bố cục gốc thì mọi đơn vị chưa đặt riêng mục đó đổi theo. Dòng phụ ô phạm vi đếm số mục đặt riêng.
- **Gói Ẩn:** mục của gói không hiện với ai trong đơn vị, dù bố cục vẫn có mục. Khi gói đang Ẩn với đơn vị đang xem, trên cây mục mờ, có biểu tượng gói gạch chéo; thẻ thuộc tính báo "Gói … đang Ẩn với … nên mục này không hiện với ai trong đơn vị." kèm liên kết sang Quản lý gói (2d). Ở dữ liệu mẫu, Phòng Tổng hợp dùng đủ 10 gói Giao việc nên không có mục nào ở trạng thái này.
- **Mục khóa:** người dùng không ẩn được. Ở "Menu của tôi", công tắc mờ, chú thích "Đơn vị đã khóa mục này nên bạn không ẩn được". API lưu `user_nav_prefs` cũng từ chối.
- **Thứ tự riêng theo vai trò:** "Theo nhóm" giữ vị trí trong bố cục; "Đầu nhóm" đưa mục lên đầu nhóm; "Đầu menu" đưa mục lên trên mọi nhóm. Chỉ áp cho vai trò đang thấy mục. Không có vai trò nghiệp vụ nào thấy mục thì ghi: "Chỉ áp dụng cho Lãnh đạo, Chuyên viên, Giám đốc."
- **Huy hiệu:** dịch vụ đếm chạy với quyền người xem, không với quyền người cấu hình. Số 0 thì không hiện huy hiệu. Làm mới định kỳ và khi có thông báo (4d).
- **Mục mới từ gói:** cài hoặc cập nhật gói thì mục mới vào hàng "Mục mới từ gói", theo nhóm manifest đề nghị. Chưa xếp chỗ thì mục tạm hiện ở cuối nhóm của gói, có chip "Mới", cho đúng vai trò mặc định.
- **Thêm mục:**
  - trang đơn vị chỉ thêm được ở bố cục của một đơn vị ("Chỉ thêm khi sửa bố cục của một đơn vị") và trang phải bật "Hiện trong menu";
  - liên kết chỉ chọn trong máy chủ đã khai ("Chỉ tới máy chủ đã khai trong Kết nối"), không nhập địa chỉ tùy ý;
  - hết mục để thêm: "Mọi mục loại này đã có trên menu."
- **Kiểm tra tại chỗ:** "Nhãn không được để trống."; "Không vai trò nào thấy mục này."
- **Nút bị khóa:** "Lưu nháp" khi nháp đã lưu ("Bản nháp đã được lưu"); "Xuất bản" khi không có thay đổi ("Chưa có thay đổi để xuất bản").
- **Hộp xuất bản:**
  - đơn vị: "Xuất bản menu cho Phòng Tổng hợp?" / "23 người ở Phòng Tổng hợp và Tổ Lễ tân thấy menu mới ở lần tải trang tiếp theo." / "Bản v12 vẫn khôi phục được trong Lịch sử phiên bản.";
  - tổ chức: "Xuất bản menu cho toàn tổ chức?" / "1.240 người thấy menu mới ở lần tải trang tiếp theo. Đơn vị đã đặt riêng giữ nguyên phần đặt riêng.";
  - nội dung phiên bản mới ghép từ các thay đổi trong nháp ("Ẩn Đặt phòng họp; Đổi nhãn … và 8 thay đổi khác").
- **Nháp không đến tay người dùng:** người dùng, kể cả thanh bên của người cấu hình, chỉ thấy bản đã xuất bản.
- **Nhóm đơn vị:** ở bố cục gốc, nhóm "Đơn vị của tôi" có ghi chú "hiện bằng tên đơn vị". Người dùng thấy tên đơn vị đang làm việc ("Phòng Tổng hợp", "Phòng CNTT").
- **"Quản trị" trong cột vai trò** là người có quyền quản trị (hệ thống hoặc đơn vị), không phải vai trò nghiệp vụ (§11.4: vai trò nghiệp vụ là Lãnh đạo, Chuyên viên, Giám đốc). Xem trước chỉ có ba vai trò nghiệp vụ.
- **Người kiêm nhiệm nhiều đơn vị:** chọn đơn vị đang làm việc thì menu lắp lại theo gói và bố cục của đơn vị đó (mockup không vẽ bộ chọn).
- Mọi thay đổi bố cục ghi `audit_events`.

## Trạng thái
- **Nháp / Đã xuất bản:** chip ở thanh công cụ và ở cột Xem trước ("Bản nháp" / "Đã xuất bản"). Sửa bất kỳ thì về "Nháp"; Khôi phục cũng về "Nháp".
- **Hàng Mục mới từ gói:** ẩn hẳn khi không còn mục chờ.
- **Nhóm rỗng:** "Chưa có mục. Kéo mục vào đây hoặc chọn nhóm này ở ô Nhóm của một mục."
- **Mục đã ẩn trong bố cục:** nhãn gạch ngang, biểu tượng mắt gạch.
- **Đã ghim rỗng:** câu hướng dẫn ở thẻ "Đã ghim".
- **Sau khi khôi phục mặc định:** thông báo nhanh "Đã khôi phục mặc định của đơn vị", tự ẩn.
- **Chỉ đọc (không vẽ):** người quản lý menu đơn vị xem bố cục Toàn tổ chức; mọi ô và nút sửa bị khóa.
- **Không có quyền:** người không có quyền quản lý menu không thấy tab "Bố cục menu"; gọi API sửa `nav_layouts` bị từ chối.
- **Đang tải, lỗi (không vẽ):** cây và xem trước hiện khung chờ; lưu lỗi thì giữ nháp ở trình duyệt và báo lỗi tại thanh công cụ.

## Liên quan
- Màn: 2a (bật "Hiện trong menu", trang "Chi tiết phòng họp"), 2d (giao gói Kế thừa / Sử dụng / Quản lý / Ẩn), 1c (máy chủ đã khai), 2c (Trang của tôi, cùng cách "đơn vị ghim, người dùng không gỡ được"), 4d (Ctrl+K, làm mới huy hiệu khi có thông báo), 5c và 6b (hộp Hồ sơ chờ duyệt, nguồn huy hiệu), 6f (Tổng hợp đơn vị của Giám đốc), 6i (gói Mức độ dùng AI), 6h (quản trị đơn vị).
- Quyết định: ADR 0009 (menu lắp động cho từng người); D3 (chỉ máy chủ đã khai). §4.5, §4.7, §5, §11.4.
- Cần bổ sung:
  - `nav_layouts` ở §5 chưa ghi biểu tượng đổi, vai trò thấy đặt riêng và huy hiệu đặt riêng; mockup cho sửa cả ba (mục G7 có nói "đổi nhãn và biểu tượng");
  - `user_nav_prefs` chưa có danh sách "Gần đây" và cờ "Hiện Gần đây trên menu". Cần chốt Gần đây lấy từ đâu (nhật ký mở trang hay bảng riêng);
  - kế hoạch chưa định nghĩa "quyền quản lý menu" của đơn vị (khác quyền Quản lý của gói);
  - kế hoạch chưa nói hàng "Mục mới từ gói" thuộc bố cục gốc hay từng đơn vị. Mockup để mỗi phạm vi có hàng riêng.

## Nghiệm thu
- [ ] **Không hiện mục người dùng không mở được:** Lê Minh Tâm (Chuyên viên, Phòng Tổng hợp) không có quyền mở trang Kho tài liệu. Menu của Tâm, và phần xem trước với Tâm, không có "Kho tài liệu". Mở thẳng `/tai-lieu` vẫn bị máy chủ từ chối.
- [ ] **Kế thừa theo cây đơn vị:** ở Toàn tổ chức, ẩn "Dự án" rồi xuất bản. Phòng Tổng hợp và Tổ Lễ tân mất mục mà không phải sửa bố cục đơn vị. "Báo cáo tuần của phòng" (đặt riêng) giữ nhãn. Bấm "Dùng lại cấu hình của Toàn tổ chức" trên mục đó thì nhãn về "Báo cáo tuần" và số "đặt riêng" giảm 1.
- [ ] **Gói Ẩn thì mục biến mất:** ở 2d đặt gói Mức độ dùng AI thành Ẩn với Phòng Tổng hợp. Không ai trong đơn vị thấy "Mức độ dùng AI", kể cả Lãnh đạo và Giám đốc; cây mục hiện mục mờ có biểu tượng gói gạch chéo. Đổi gói về Sử dụng thì mục hiện lại, không phải sửa bố cục.
- [ ] **Mục khóa không ẩn được:** ở "Menu của tôi", công tắc Hiện của "Trang của tôi" và "Công việc" bị khóa, có chú thích. Gửi thẳng yêu cầu lưu `user_nav_prefs` ẩn "Công việc" bị từ chối.
- [ ] **Huy hiệu chạy với quyền người xem:** "Hồ sơ chờ duyệt" hiện 9 với Nguyễn Văn An, 2 với Giám đốc. Chuyên viên không thấy mục. Người cấu hình xem trước với An thấy 9, không phải số của mình. Có hồ sơ mới gửi An thì huy hiệu tăng sau thông báo, không cần tải lại trang.
- [ ] **Thứ tự theo vai trò:** xem trước với Lãnh đạo thì "Hồ sơ chờ duyệt" trên cùng; với Giám đốc thì "Tổng hợp đơn vị" trên cùng; Chuyên viên giữ thứ tự theo nhóm. Người dùng thật cùng vai trò thấy đúng như vậy sau khi xuất bản.
- [ ] **Nháp và phiên bản:** sửa và lưu nháp không đổi menu của người dùng. Xuất bản tạo v13 trong "Lịch sử phiên bản". Khôi phục v11 đưa bố cục về nháp; xuất bản tiếp thì người dùng thấy lại bản v11.
- [ ] **Mục mới từ gói:** cập nhật gói Dự án lên 2.1.0 thì "Việc chi tiết của tôi" và "Tiến độ dự án" vào hàng chờ. Trong lúc chờ, hai mục hiện cuối nhóm Dự án có chip "Mới", đúng vai trò mặc định. "Đặt vào nhóm…" chuyển mục và bỏ khỏi hàng chờ.
- [ ] **Nguồn mục hợp lệ:** "Thêm mục › Liên kết" chỉ liệt kê máy chủ đã khai. "Trang của đơn vị" bị khóa ở bố cục gốc và chỉ liệt kê trang đã bật "Hiện trong menu".
- [ ] **Tùy chỉnh cá nhân:** ghim, ẩn, thu gọn, đổi thứ tự của Trần Minh Quân đổi ngay thanh bên của Quân, không đổi menu của người khác. Mục đã ẩn vẫn ra khi tìm bằng Ctrl+K. "Khôi phục mặc định của đơn vị" xóa `user_nav_prefs` của Quân.
- [ ] **Người kiêm nhiệm:** người thuộc hai đơn vị đổi đơn vị đang làm việc thì menu lắp lại theo gói và bố cục của đơn vị kia.
