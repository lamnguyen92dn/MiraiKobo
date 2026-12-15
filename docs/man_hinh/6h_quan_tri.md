# 6h · Quản trị

- **Mockup:** [docs/mockups/src/screens/GvAdmin.jsx](../mockups/src/screens/GvAdmin.jsx)
- **Giai đoạn:** G7 (giao gói theo cây đơn vị, kiểm phụ thuộc, cài đặt gói theo đơn vị, móc của gói vào sự kiện lõi); G1 cho bảng danh mục; G3 cho giá trị theo ngày hiệu lực; G6 cho kênh gửi; mục 11.1, 11.2, 11.4 của kế hoạch
- **Gói:** theo mục.
  - Danh mục thuộc gói: Phân loại công việc (`giao_viec`), Tiêu chí Điểm K (`diem_k`), Danh mục KNL và KNL cá nhân (`knl`).
  - Hồ sơ "Bàn giao khi chuyển phòng" thuộc `giao_viec`.
  - Cài đặt gói theo đơn vị (`pack_unit_settings`): ngưỡng cảnh báo (`giao_viec`), giờ nhắc và kênh (`nhac_han`), hạn nộp báo cáo tuần (`bao_cao_tuan`).
  - Màn lõi, không thuộc gói: Người dùng & phân quyền, Tính năng theo đơn vị (giao gói G7), Nhắn tin & kênh, Vận hành hệ thống, Đăng nhập SSO (§11.2, §11.4).
- **Người dùng:**
  - Quản trị hệ thống (mockup vẽ Trần Minh Quân · Quản trị hệ thống · Phòng CNTT): mọi mục, khai máy chủ, Vận hành, SSO.
  - Quản trị đơn vị (quyền quản trị của lõi): danh mục, giao gói và kênh gửi cho đơn vị mình và đơn vị con.
  - Lãnh đạo phòng: KNL cá nhân của phòng mình.
  - Người dùng thường chỉ thấy phần "Liên kết Zalo của tôi"; người chưa có vai trò thấy trang "Chưa phân quyền".
- **Đường vào:** thanh bên của quản trị hệ thống, nhóm Quản trị › Quản trị Giao việc. Menu trái chia 4 nhóm: Danh mục, Người dùng & đơn vị, Kênh nhắn tin, Hệ thống. Từ Vận hành có nút "Xem 3 người chờ kích hoạt".

## Mục đích
Một chỗ để quản trị Giao việc. Quản trị sửa danh mục của các gói, cấp vai trò và chuyển phòng có bàn giao, giao 10 gói cho từng đơn vị, chọn kênh nhắn tin, theo dõi đồng bộ và lỗi, cấu hình đăng nhập.

## Bố cục
- **Thanh bên:** menu của quản trị hệ thống. Nhóm Không gian (Trang của tôi), Ứng dụng (Nghỉ phép, Quyền truy cập, Đặt phòng họp, Hồ sơ của tôi, Giao việc), Dữ liệu (Nguồn dữ liệu, Bộ dữ liệu), Quản trị (Kho tính năng, Quản lý gói, Bộ Giao việc, Quản trị Giao việc đang chọn, Trình dựng trang, Cấu hình menu, Phân quyền, Nhật ký). Chân thanh bên là người đăng nhập Trần Minh Quân.
- **Đầu trang:** đường dẫn "Quản trị / Quản trị Giao việc / {nhóm}", tiêu đề theo mục, nút "Hướng dẫn" riêng cho từng mục (mô tả và quy tắc của mục); tab của mục nằm ngay dưới tiêu đề. Menu trái 9 mục, nhãn nhóm viết thường.
- **Phân loại công việc:** danh sách "Loại công việc · n" (Đang hoạt động / Đã tạm ngừng, "Thêm loại"); bảng "Trường mở rộng" của loại đang chọn (Trường · mã · lựa chọn, Kiểu, Bắt buộc, Trạng thái Đang dùng / Ngừng, nút "Ngừng" / "Dùng lại", "Thêm trường"); "Xem trước biểu mẫu Giao việc".
- **Tiêu chí Điểm K:** bảng "Tiêu chí · 33", lọc Tất cả / Thưởng / Phạt (Mã, Tên · phạm vi, Loại, Tối đa, Trạng thái), "Thêm tiêu chí", chân "Đang hiện n / 33 tiêu chí · 19 thưởng · 14 phạt · 1 đã vô hiệu hóa"; khung "Sửa tiêu chí" (Tên, Mô tả, Điểm tối đa, Loại, Phạm vi K cá nhân / K phòng / Cả hai, "Đã dùng" số hồ sơ, "Vô hiệu hóa" / "Kích hoạt lại", "Lưu"). Mặc định chọn K21.
- **Danh mục KNL:** bảng "Khung năng lực · 7" (Mã, Tên KNL, Hiệu lực, Trạng thái Đang dùng / Mới từ 01/07); khung chi tiết (Hiệu lực từ / đến, Còn hiệu lực, Đang phân bổ, "Mức KNL · 9 mức" P1+ … P3-, "Vô hiệu hóa", "Lưu").
- **KNL cá nhân:** đầu trang ghi Phòng Tổng hợp; bảng "KNL và hệ số Pi cá nhân" (Cán bộ, KNL, Pi, Từ ngày, Đến ngày, Tình trạng), chân bảng "Đang hiện 4 / 12 người của phòng"; dải "Thêm giai đoạn" mở ngay trên bảng; hộp thoại xác nhận "Sao chép từ kỳ trước?".
- **Người dùng & phân quyền:**
  - tab "Tất cả người dùng 1.240" / "Chờ kích hoạt 3";
  - danh sách (tìm "Tìm tên, mã nhân viên, phòng"), chân "Đang hiện 8 / 1.240 người dùng · 38 đơn vị", "Đồng bộ eOffice/HRM 01:00 hằng ngày";
  - khung người dùng với 3 trục: Vai trò nghiệp vụ (Lãnh đạo / Chuyên viên / Giám đốc), Quyền quản trị (Không / QT đơn vị / QT hệ thống), Đơn vị công tác theo thời gian, nút "Gán / chuyển đơn vị";
  - khung "Bàn giao khi chuyển phòng"; bảng chờ kích hoạt với nút kích hoạt hàng loạt.
- **Tính năng theo đơn vị:**
  - chọn đơn vị: Công ty Demo, Ban Giám đốc, Phòng Tổng hợp, Tổ Văn thư – Lưu trữ, Phòng Kế hoạch, Phòng Kế toán, Phòng Kinh doanh, Phòng Kỹ thuật;
  - bảng gói của đơn vị (Gói, Mức tại đơn vị, Hiệu lực): 10 gói, mỗi gói một ô mức (Kế thừa / Sử dụng / Quản lý / Ẩn) và cột "Hiệu lực" kèm đơn vị quyết định; đơn vị cha và mã eOffice cạnh tên đơn vị; chân "Bộ Giao việc · 10/10 gói đã cài", "Mở Quản lý gói";
  - khung "Cài đặt theo đơn vị": Giao việc (Ngưỡng cảnh báo), Nhắc hạn (Giờ nhắc, Kênh, Gửi nhắc), Báo cáo tuần (Hạn nộp); nút "Đặt giờ riêng" / "Dùng giờ của cấp trên".
- **Nhắn tin & kênh theo đơn vị:**
  - tab "Kết nối kênh": khung eOffice (`eoffice_api`, chính thức) và khung Zalo (qua cổng `zalo_gateway`, đăng nhập tài khoản gửi bằng QR); mỗi thẻ ghi đơn vị đang chọn kênh;
  - tab "Kênh gửi theo đơn vị": cây đơn vị, Kế thừa / Chỉ trong ứng dụng / Chọn kênh (eOffice, Zalo, Email, Teams);
  - tab "Liên kết Zalo & nhật ký gửi": "Liên kết Zalo của tôi" (3 bước theo thứ tự, mã 6 số) ở trên, bảng "Nhật ký gửi" bên dưới.
- **Vận hành hệ thống:** tab "Đồng bộ eOffice / HRM" (các lần chạy, "Chạy ngay", "Mở nguồn ngoài", "Ghép đơn vị eOffice") · "Nhật ký thao tác" (lọc Dữ liệu / Quản trị / Đồng bộ) · "Nhật ký lỗi" (số lỗi chưa xử lý trên tab) · "Tình trạng hệ thống" (dòng Tổng trạng thái và bảng 7 thành phần).
- **Đăng nhập SSO & Chưa phân quyền:** chip "SSO đang hoạt động" / "SSO đang gián đoạn" cạnh tiêu đề; xem trước 4 trang (Trang đăng nhập, Đăng nhập dự phòng, Lỗi phiên SSO, Chưa phân quyền); khung "Cấu hình đăng nhập", danh sách "Đang chờ cấp quyền".

## Dữ liệu
- **Loại công việc** (`giao_viec`): Mã, Tên, Bắt buộc Ban/Phòng chủ trì, Áp dụng cho (Tất cả / Công việc / Dự án), Đang dùng. Mỗi trường mở rộng là một trường thật của bảng Công việc (6 kiểu), hiện và bắt buộc có điều kiện "Loại = mã loại" trên biểu mẫu (G5).
- **Tiêu chí K** (`diem_k`): 33 tiêu chí mã K01–K33; Mã, Tên, Mô tả, Loại (Thưởng / Phạt), Điểm tối đa 1–5, Phạm vi, Đang dùng; đếm số hồ sơ K đã dùng trong năm. Ví dụ: K07 "Hoàn thành trước hạn" (Thưởng, tối đa 3,0), K12 "Sáng kiến được áp dụng" (Thưởng, tối đa 5,0), K21 "Trễ hạn không báo cáo" (Phạt, tối đa 2,0).
- **Danh mục KNL** (`knl`): KNL01 Tổng hợp – báo cáo · KNL02 Hành chính – văn thư · KNL03 An toàn lao động · KNL04 Nhân sự – đào tạo · KNL05 Pháp chế – quy chế · KNL06 Lưu trữ hồ sơ · KNL07 Tổ chức sự kiện. Trường: Mã, Tên, Mô tả, Hiệu lực từ / đến, công thức Còn hiệu lực, số công việc đang phân bổ; Mức KNL 9 giá trị.
- **KNL cá nhân** (`knl`): giai đoạn gồm Cán bộ, Phòng (tra cứu), KNL, Pi, Từ ngày, Đến ngày; giá trị theo ngày hiệu lực (G3). Pi hiện tại khớp Kết quả công việc (6f): Phạm Thu Hà 1,12 · Lê Minh Tâm 1,05 · Đỗ Văn Long 0,94.
- **Lõi:**
  - người dùng (1.240), đơn vị (38) và vai trò Lãnh đạo / Chuyên viên / Giám đốc, đồng bộ từ eOffice/HRM; phân công đơn vị có thời hạn;
  - cây đơn vị và mã eOffice theo dữ liệu chung, ví dụ Công ty Demo `CTD`, Phòng Tổng hợp `CTD.PTH`, Tổ Văn thư – Lưu trữ `CTD.PTH.VT`, Phòng Kế hoạch `CTD.PKH`, Phòng Kế toán `CTD.PKTO`, Phòng Kinh doanh `CTD.PKD`, Phòng Kỹ thuật `CTD.PKT`, Phòng Kỹ thuật Chi nhánh `CTD.CNMT.PKT`;
  - giao gói `pack_assignments`, cài đặt gói theo đơn vị `pack_unit_settings` (§5); gói không có bảng "Phòng ban", công thức đọc giá trị bằng `unit_setting()`;
  - kênh thông báo và máy chủ đã khai (`eoffice_api`, `zalo_gateway`); bí mật trong kho bí mật; nhật ký gửi; nhật ký quản trị; nhật ký chạy luồng.
- **Giá trị trên mockup:**
  - ngưỡng cảnh báo: Công ty Demo 25%, Phòng Tổng hợp kế thừa 25%;
  - giờ nhắc: Công ty Demo 07:00, Phòng Tổng hợp kế thừa 07:00, Phòng Kỹ thuật đặt riêng 07:30;
  - kênh: Công ty Demo chọn Zalo, Phòng Tổng hợp kế thừa (trong ứng dụng + Zalo qua `zalo_gateway`), Ban Giám đốc chọn eOffice, Phòng Kỹ thuật chỉ trong ứng dụng;
  - hạn nộp báo cáo tuần: 17:00 thứ Sáu, đặt ở cấp công ty;
  - giao gói: Phòng Tổng hợp Quản lý 6 gói, Hồi tố Sử dụng (gói đã cài 1.0.0, công ty để Ẩn), Mức độ dùng AI Sử dụng; Phòng Kinh doanh để Giao việc Ẩn và Báo cáo tuần Sử dụng (ô báo lỗi).
- **Hồ sơ** "Bàn giao khi chuyển phòng" (`giao_viec`, tuyến 1 cấp: Lãnh đạo phòng cũ) và luồng "Áp kết quả bàn giao" chạy sau khi duyệt (D3). Gói khai móc kiểm tra trước khi lõi đổi đơn vị: còn việc dở thì chưa đổi được (§11.2, G7).
- **Nguồn "Nhân sự eOffice"** chỉ đọc (D4); đồng bộ 01:00 hằng ngày là luồng của lõi, không thuộc gói.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Thêm loại, thêm trường, Ngừng / Đang dùng | Quản trị đơn vị | Sửa biểu mẫu Giao việc; Ngừng chỉ ẩn trường |
| Sửa, "Vô hiệu hóa" tiêu chí K, KNL | Quản trị đơn vị | Lưu; tiêu chí hay KNL đã dùng chỉ vô hiệu hóa được |
| "Thêm giai đoạn" → "Lưu giai đoạn" | Quản trị, Lãnh đạo phòng | Kiểm Pi và ngày; giai đoạn đang mở cùng KNL tự đóng; thông báo nhanh |
| "Sao chép từ kỳ trước" → xác nhận "Chạy sao chép" | Quản trị, Lãnh đạo phòng | Tạo giai đoạn kỳ mới, bỏ qua người đã có; thông báo nhanh |
| Đổi vai trò, quyền quản trị | Quản trị hệ thống; quản trị đơn vị trong đơn vị mình | Ghi nhật ký quản trị |
| "Gán / chuyển đơn vị" → "Gửi hồ sơ bàn giao" | Quản trị | Gửi hồ sơ "Bàn giao khi chuyển phòng" (thông báo nhanh, chip "Chờ duyệt"); đơn vị và người chủ trì chỉ đổi sau khi Lãnh đạo phòng cũ duyệt |
| "Kích hoạt 3 người đã chọn" | Quản trị | Mở tài khoản mới đồng bộ; thông báo nhanh |
| Bấm ô gói của đơn vị | Quản trị đơn vị, quản trị hệ thống | Đổi Kế thừa → Sử dụng → Quản lý → Ẩn; kiểm phụ thuộc ngay trên ô |
| "Đặt giờ riêng" / "Dùng giờ của cấp trên" | Quản trị đơn vị | Đặt hoặc bỏ giờ nhắc riêng |
| Chọn kênh của đơn vị | Quản trị đơn vị | Lưu kênh; đơn vị con kế thừa |
| "Đăng nhập Zalo bằng QR", "Đăng xuất" | Quản trị hệ thống | Mở hoặc đóng phiên của tài khoản gửi trên cổng Zalo |
| "Lấy mã liên kết" → "Tôi đã gửi mã" | Mọi người dùng | Liên kết Zalo của chính mình |
| "Chạy ngay", "Chọn đơn vị…", "Đánh dấu đã xử lý" | Quản trị hệ thống | Đồng bộ lại, ghép mã đơn vị, đóng lỗi |
| "Cấp quyền", "Thử lại" | Quản trị hệ thống; người chờ quyền | Người được cấp vào Trang của tôi |

## Quy tắc và thông báo
- Trường mở rộng (ngăn kéo Hướng dẫn): "Ngừng = ẩn khỏi biểu mẫu, dữ liệu cũ vẫn giữ và vẫn lọc được"; "6 kiểu: Chữ · Số · Ngày · Đúng/Sai · Chọn 1 · Chọn nhiều". Loại không có trường: "Loại này không có trường mở rộng: biểu mẫu chỉ có các trường chung."
- Tiêu chí K:
  - mã không trùng, điểm tối đa từ 1 đến 5;
  - quy tắc trần (Hướng dẫn): "Điểm tối đa là trần cho tổng điểm của tiêu chí trên một công việc trong kỳ, cộng mọi hồ sơ."; gợi ý dưới ô: "Điểm tối đa từ 1 đến 5; điểm phạt nhập số dương.";
  - đã dùng: "Đã dùng: 77 hồ sơ K trong năm 2026", chú giải "Tiêu chí đã có hồ sơ K dùng nên không xóa được, chỉ vô hiệu hóa. Hồ sơ cũ giữ nguyên."
- KNL đã phân bổ: "Đang phân bổ: 41 công việc chưa xong", chú giải "KNL đang phân bổ trên công việc chưa xong nên không xóa được, chỉ vô hiệu hóa. Phân bổ cũ giữ nguyên."
- Pi:
  - chú giải cạnh Pi và Hướng dẫn: "Pi lớn hơn 0 và nhỏ hơn 2, tối đa 2 chữ số thập phân. Giai đoạn đang mở của cùng KNL tự đóng vào ngày trước Từ ngày mới.";
  - lỗi: "Không lưu được: Pi phải lớn hơn 0 và nhỏ hơn 2, tối đa 2 chữ số thập phân.", "Không lưu được: nhập Từ ngày theo dạng dd/mm/yyyy.", "Không lưu được: trùng với giai đoạn 01/06/2026 – 31/10/2026 đã có. Chọn Từ ngày sau 31/10/2026.";
  - hợp lệ: "Hợp lệ. Giai đoạn đang mở của Đỗ Văn Long cho KNL05 (Pi 0,94 từ 01/01/2026) sẽ tự đóng vào 30/11/2026.";
  - đã lưu (thông báo nhanh): "Đã lưu. Giai đoạn Pi 0,94 của KNL05 đã đóng vào 30/11/2026.";
  - sao chép (hộp thoại): "Sẽ tạo 11 giai đoạn, bỏ qua 1 người (Nguyễn Văn An đã có giai đoạn từ 01/01/2027)."
- Chuyển phòng:
  - chú giải "Đơn vị công tác": "Gán đơn vị mới thì phân công hiện tại tự kết thúc vào ngày trước đó.";
  - cảnh báo: "“Đỗ Văn Long” còn 4 việc chưa xong ở “Phòng Tổng hợp”. Chưa đổi phòng được cho tới khi hồ sơ bàn giao được duyệt. Các việc ở lại phòng và chuyển cho người nhận, giữ nguyên vai trò và tỷ lệ % KNL.";
  - người nhận "Mặc định là trưởng phòng.";
  - 3 bước: gửi hồ sơ "Bàn giao khi chuyển phòng"; Lãnh đạo Phòng Tổng hợp duyệt (tuyến 1 cấp, được đổi người nhận trước khi duyệt); luồng "Áp kết quả bàn giao" chạy sau khi duyệt;
  - sau khi gửi (thông báo nhanh): "Đã gửi hồ sơ HS-2026-0918 “Bàn giao khi chuyển phòng”. Chờ Lãnh đạo Phòng Tổng hợp duyệt."; phòng và người chủ trì chỉ đổi sau khi duyệt.
- Kích hoạt (Hướng dẫn): "Kích hoạt chỉ mở tài khoản. Muốn dùng Giao việc, đơn vị phải được giao gói Giao việc và người đó phải có vai trò nghiệp vụ." Người chưa có vai trò thấy trang "Chưa phân quyền".
- Vai trò nghiệp vụ: Lãnh đạo "duyệt hồ sơ của phòng, xem trang Tổng quan phòng"; Chuyên viên "nhận việc, báo cáo tuần, gửi hồ sơ"; Giám đốc "theo dõi dự án, xem Tổng hợp đơn vị".
- Giao gói (§11.4, G7):
  - mức chỉ có Kế thừa / Sử dụng / Quản lý / Ẩn; đơn vị con kế thừa đơn vị cha trừ khi đặt riêng; ô Kế thừa ghi mức hiệu lực và đơn vị quyết định;
  - không giao Sử dụng hoặc Quản lý một gói cho đơn vị đang Ẩn gói nó cần; báo lỗi ngay trên ô: "Báo cáo tuần cần gói Giao việc cho Phòng Kinh doanh. Đổi Giao việc sang Sử dụng, hoặc đổi ô báo lỗi về Kế thừa hay Ẩn.";
  - cần `giao_viec`: `nhac_han`, `bao_cao_tuan`, `du_an`, `diem_k`, `hoi_to`, `bao_cao_tong_hop`. Không cần gói nào (chỉ mở rộng gói khác): `knl`, `tai_lieu`, `muc_do_dung_ai`. Trên ô ghi "Cần Giao việc" hoặc "Không cần gói khác".
- Cài đặt gói theo đơn vị (Hướng dẫn): "Để trống thì dùng giá trị của đơn vị cấp trên."; nguồn giá trị ghi "đặt ở cấp công ty", "đặt riêng cho {đơn vị}" hoặc "kế thừa từ {đơn vị}"; Gửi nhắc = "Không · Nhắc hạn đang Ẩn" khi `nhac_han` Ẩn; gói đang Ẩn thì giá trị "Không áp dụng".
- Kênh:
  - chỉ quản trị hệ thống khai máy chủ, kể cả cổng Zalo; đơn vị chỉ chọn trong danh sách đã khai (§11.2, G6); Hướng dẫn: "Máy chủ do quản trị hệ thống khai; đơn vị chọn kênh ở “Kênh gửi theo đơn vị”.";
  - khóa bí mật (chip "Đã cấu hình", chú giải) "không bao giờ hiện lại; để trống = giữ nguyên"; đổi khóa ghi nhật ký nhưng không ghi giá trị;
  - "Thông báo trong ứng dụng luôn được lưu, kể cả khi mọi kênh ngoài lỗi"; "Kế thừa thì dùng kênh gửi của đơn vị cấp trên. Thông báo trong ứng dụng luôn được gửi.";
  - mã QR Zalo "Mã hết hạn sau 60 giây."; mã liên kết 6 số "Hết hạn sau 15 phút"; "Chỉ liên kết đã xác minh mới nhận được tin. Mã chỉ hiện cho chính chủ.";
  - nhật ký gửi: lượt nhắc 07:00 ngày 04/12 của Phòng Tổng hợp (GV-0138, GV-0139, GV-0136, GV-0141), lượt 07:30 của Phòng Kỹ thuật; mã kết quả `DA_GUI`, `LOI`, `BO_QUA_CHUA_LIEN_KET`, `BO_QUA_KHONG_DU_DIEU_KIEN`, `BO_QUA_KHONG_CO_DON_VI`, `BO_QUA_CHUA_CAU_HINH`, `BO_QUA_CHAN_OUTBOUND`.
- Đồng bộ:
  - dòng lỗi không chặn cả lần chạy: "2 lỗi: mã đơn vị eOffice CTD.CNMT.PKD chưa ghép với đơn vị nào (2 người)." "Các dòng khác vẫn ghi; 2 người này giữ nguyên dữ liệu cũ.";
  - nguồn không phản hồi: giữ bản cũ, báo quản trị hệ thống;
  - tài khoản mới về ở trạng thái "chưa được kích hoạt".
- SSO:
  - "Đăng nhập tài khoản nội bộ chỉ mở khi SSO gặp sự cố"; "SSO đang tạm gián đoạn. Vui lòng đăng nhập bằng tài khoản nội bộ.";
  - lỗi phiên: "Không nhận được phiên đăng nhập SSO";
  - chưa quyền: "Tài khoản chưa được phân quyền"; thử lại khi vẫn chưa có: "Vẫn chưa có quyền. Không gửi thêm thông báo cho quản trị trong 24 giờ."; báo quản trị tối đa 1 lần mỗi người trong 24 giờ.

## Trạng thái
- **Mặc định:** mục Phân loại công việc, loại "Tổ chức hội nghị, sự kiện" (5 trường, "Có khách mời ngoài đơn vị" đang Ngừng).
- **Rỗng:** loại không có trường mở rộng; "Chờ kích hoạt · 0" sau khi kích hoạt.
- **Giao gói:** ô Kế thừa, ô đặt riêng, ô lỗi phụ thuộc (Phòng Kinh doanh); gói đang Ẩn thì cài đặt "Không áp dụng".
- **Kênh:** cổng Zalo Chưa đăng nhập / Đang chờ quét / Đã đăng nhập; liên kết Zalo 3 bước.
- **Bàn giao:** chưa gửi; đã gửi, chờ duyệt.
- **Đồng bộ:** Thành công, Có lỗi, Thất bại.
- **Không có quyền:** quản trị đơn vị không thấy nhóm Hệ thống và không khai máy chủ; Lãnh đạo phòng chỉ thấy KNL cá nhân của phòng mình; Chuyên viên không thấy KNL cá nhân.
- **Đang tải, lỗi tải:** mockup không vẽ.

## Liên quan
- 2b Kho tính năng, 2d Quản lý gói (ma trận giao gói), 5a Bộ Giao việc, 5d luồng nhắc, 6a biểu mẫu Giao việc, 6e Điểm K và KNL, 6f Kết quả công việc (Pi), 1b nguồn API, 4d thông báo.
- D3, D4; §4.5; G6 "Kênh gửi"; G7 "Gói phụ thuộc và mở rộng gói khác", "cài đặt gói theo đơn vị", móc của gói vào sự kiện lõi; G3 giá trị theo ngày hiệu lực; §11.1, §11.2, §11.4.
- Màn GIAOVIEC cũ: `/admin/task-types`, `/admin/k-criteria`, `/admin/knl-catalog`, `/admin/knl-ca-nhan`, `/admin/users`, `/admin/unit-features`, `/admin/nhan-tin`, `/admin/kenh-don-vi`, `/system`, `/auth/login`, `/auth/chua-phan-quyen`.
- Cần bổ sung:
  - SSO, trang "Chưa phân quyền", trang tình trạng hệ thống: lõi, ngoài kế hoạch (§11.2);
  - liên kết Zalo từng người (mã 6 số gửi cho tài khoản gửi) và phiên đăng nhập QR của cổng: kế hoạch chỉ nói Zalo đi qua máy chủ đã khai, chưa nói cách ghép người nhận;
  - kênh gửi theo đơn vị: §11.1 coi là kênh thông báo của lõi, §11.4 lại ghi "kênh" trong cài đặt đơn vị của `nhac_han`; cần chốt một chỗ lưu;
  - đơn vị có quyền Quản lý thêm trường vào bảng Công việc dùng chung của gói: kế hoạch chưa nói phạm vi (G7).

## Nghiệm thu
- [ ] Ngừng trường "Có khách mời ngoài đơn vị": biểu mẫu Giao việc loại HOI_NGHI không còn trường này; công việc cũ vẫn giữ giá trị và lọc được.
- [ ] Trường "Kỳ báo cáo" chỉ hiện và bắt buộc khi Loại = BAO_CAO.
- [ ] Không xóa được tiêu chí K21 (77 hồ sơ), chỉ vô hiệu hóa; biểu mẫu lập hồ sơ K (5f) không còn liệt kê tiêu chí đã vô hiệu hóa.
- [ ] Hai hồ sơ K cùng tiêu chí K07 trên một công việc trong kỳ, tổng vượt 3,0, thì hồ sơ sau bị chặn.
- [ ] Không xóa được KNL đang phân bổ trên công việc chưa xong, chỉ vô hiệu hóa.
- [ ] Thêm giai đoạn Pi 2,00 bị chặn; Pi 1,00 cho Đỗ Văn Long KNL05 từ 01/12/2026 lưu được và giai đoạn Pi 0,94 tự đóng ngày 30/11/2026.
- [ ] Chuyển Đỗ Văn Long sang Phòng Kế hoạch: lõi không đổi đơn vị trước khi hồ sơ "Bàn giao khi chuyển phòng" được duyệt; sau duyệt, 4 việc (GV-0138, GV-0133, GV-0141, GV-0144) sang người nhận, giữ vai trò và % KNL.
- [ ] Phòng Kinh doanh đặt `giao_viec` Ẩn: các ô `du_an`, `diem_k`, `nhac_han`, `bao_cao_tuan`, `hoi_to`, `bao_cao_tong_hop` không đặt được Sử dụng, báo lỗi trên ô; `tai_lieu`, `knl`, `muc_do_dung_ai` vẫn đặt được.
- [ ] Hồi tố hiện Sử dụng ở Phòng Tổng hợp, Tổ Văn thư – Lưu trữ kế thừa Sử dụng, các đơn vị khác kế thừa Ẩn từ Công ty Demo.
- [ ] Phòng con để Kế thừa nhận mức của đơn vị cha; đặt riêng rồi trả về Kế thừa thì mức hiệu lực đổi lại theo cha.
- [ ] Phòng Tổng hợp để trống giờ nhắc thì lượt nhắc chạy lúc 07:00 theo Công ty Demo; Phòng Kỹ thuật đặt 07:30 thì nhắc lúc 07:30.
- [ ] Hạn nộp báo cáo tuần của Phòng Tổng hợp hiện 17:00 thứ Sáu, kế thừa từ Công ty Demo.
- [ ] Quản trị đơn vị không sửa được máy chủ đã khai; khóa bí mật không bao giờ trả về giao diện hay nhật ký.
- [ ] Lần đồng bộ có mã đơn vị chưa ghép vẫn ghi các dòng khác; 2 người lỗi giữ dữ liệu cũ, Nhật ký lỗi có 1 dòng chưa xử lý.
- [ ] Người đăng nhập SSO chưa có vai trò vào trang "Chưa phân quyền"; bấm "Thử lại" nhiều lần trong 24 giờ chỉ gửi 1 thông báo cho quản trị.
