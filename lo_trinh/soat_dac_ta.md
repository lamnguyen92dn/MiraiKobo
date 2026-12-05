# Báo cáo soát mâu thuẫn đặc tả (kế hoạch 13.6, bước 2)

- **Ngày soát:** 05/12/2026. Nhánh `g0/xuong-phat-trien`, commit `4e2ef41`.
- **Phạm vi:** `docs/ke_hoach_nen_tang_du_lieu.md` (1.044 dòng), 16 ADR, `GLOSSARY.md`, 43 mô tả màn trong `docs/man_hinh/`, 42 mã màn mockup trong `docs/mockups/src/screens/`, `lo_trinh/yeu_cau.json` (517 mã NT, khớp đặc tả theo `python -m xuong.cong.sinh_yeu_cau --kiem`), `lo_trinh/do_thi.json`. Có đối chiếu thêm với mã đang chạy khi đặc tả dựa vào nó: `xuong/dieu_phoi/chay.py`, `xuong/cong/gan_ma_nt.py`, `backend/migrations/`, `data/demo/fixtures.json`, `mock_ngoai/`.
- **Cách làm:** soát chung (đồ thị giai đoạn, mã NT, §5, GLOSSARY, quy tắc giữa kế hoạch và ADR) và soát từng nhóm màn (hàng 7 với 2b, 2d, 2e; hàng 5–6 với 5a, 6h; hàng 1–4), so mô tả màn với mã mockup. Mỗi mục có tệp và dòng; các mục ở danh sách "quan trọng nhất" đã được kiểm lại trực tiếp.
- **Không sửa tệp đặc tả nào.**

**Cách đọc:**
- "KH:382" là dòng 382 của kế hoạch. "5c:74" là dòng 74 của `docs/man_hinh/5c_*.md`. Tệp `.jsx` nằm ở `docs/mockups/src/screens/`.
- Mã mục: P = Phải sửa, N = Nên sửa, G = Ghi nhận. Chữ sau P/N cho nhóm: C chung, N nền tảng (hàng 1–4), K gói và kho (2b, 2d, 2e, hàng 7), V Bộ Giao việc (hàng 5–6).
- Loại: 1 Quy tắc mâu thuẫn; 2 Số liệu, tên vênh; 3 Nghiệm thu không kiểm được; 4 Thiếu; 5 Phụ thuộc giai đoạn. Mục có nhiều loại thì đếm theo loại ghi đầu tiên.
- Thứ bậc khi vênh (AGENTS.md, ADR 0016): kế hoạch §1, §2 > ADR đã chốt > kế hoạch > mô tả màn > mockup. Đề nghị sửa đi theo thứ bậc này, trừ khi ghi khác.

## Tóm tắt

| Mức | Loại 1 Quy tắc | Loại 2 Số liệu, tên | Loại 3 Không kiểm được | Loại 4 Thiếu | Loại 5 Phụ thuộc | Cộng |
|---|---|---|---|---|---|---|
| Phải sửa trước khi đóng băng | 41 | 23 | 6 | 6 | 8 | **84** |
| Nên sửa | 24 | 22 | 15 | 19 | 4 | **84** |
| Ghi nhận | 1 | 22 | 1 | 3 | 2 | **29** |
| **Cộng** | 66 | 67 | 22 | 28 | 14 | **197** |

| Mức | Chung | Nền tảng (hàng 1–4) | Gói, kho (2b, 2d, 2e, hàng 7) | Bộ Giao việc (hàng 5–6) |
|---|---|---|---|---|
| Phải sửa | 19 | 18 | 19 | 28 |
| Nên sửa | 18 | 22 | 23 | 21 |
| Ghi nhận | 29 (không chia nhóm) | | | |

Ghi chú: nhiều mục gộp vài chỗ vênh cùng gốc (ví dụ P-C03 gồm hơn 30 mã NT, chi tiết ở Phụ lục A). Số mã NT bị ảnh hưởng lớn hơn nhiều so với số mục.

## Mười lăm mục nên sửa trước tiên

Theo mức làm xưởng kẹt hoặc làm sai:

1. **P-C01** G3 không nằm trên đường tới G6–G9 và GV: điều phối có thể mở G6 khi chưa có công thức, và cổng GV không qua được. Thêm G3 vào phụ thuộc của G6.
2. **P-C03** Hơn 30 mã NT cần phần nền của giai đoạn sau mà điều phối không cho hoãn (NT-G2-05 cần trang, luồng, tiện ích ngay ở G2): cổng G2 không bao giờ qua, kéo theo G6–GV.
3. **P-C02** G2 cần bảng nội bộ của G1 nhưng đồ thị cho G2 chỉ cần G0.
4. **P-C04** 10 mã của 4d (trung tâm thông báo, email gom, Ctrl+K) đang tính ở G0, giai đoạn đang mở.
5. **P-C05** Chưa có dữ liệu mẫu chuẩn; người, đơn vị, mã máy chủ, đồng hồ vênh giữa các màn và với dữ liệu lõi đã có (Trưởng phòng Tổng hợp là Trần Văn Tuấn ở lõi, Nguyễn Văn An ở đặc tả).
6. **P-C13** Không có dữ liệu GIAOVIEC và máy giả lập cho `giaoviec_csdl`, `hrm_csdl`, `zalo_gateway`, `eoffice_api`, `cpc_analytics`, mà cổng và nhiều mã cần.
7. **P-C07** Lõi hồ sơ chưa định dòng đổi gì khi gửi, khi trả lại, và có sửa hồ sơ đã gửi không; 5c, 5g, 6b, 6d, 6e mỗi màn một cách, có đường vòng bỏ qua duyệt.
8. **P-C06** Vai trò Lãnh đạo, Chuyên viên, Giám đốc, quản trị đơn vị không có trong lõi; §12.1 vênh G9, §12.4 và các màn về ai tạm dừng gói, ai giao gói, ai dừng triển khai.
9. **P-C09** Luồng của gói (có từ G7) chạy với danh tính nào trước G9; phụ thuộc ADR 0011 đang đề xuất.
10. **P-K01, P-K02** Hàng 7 trái ADR 0012 ở hai chỗ: "cài bản sao" theo đơn vị, và bản lớn dùng "bước chuyển dữ liệu" một chiều thay cho cầu nối hai chiều.
11. **P-C12** Mã kiểm câu trả lời của trợ lý (NT-G1-04, NT-G8-03…) chỉ đạt được nếu dạy trợ lý giả đúng câu của kiểm thử, tức điều cổng chống gian lận phải chặn.
12. **P-C10** Đơn vị mức Quản lý sửa thẳng công thức, quy trình, luồng của gói và áp cho mọi đơn vị, trái ADR 0012.
13. **P-C11** Dịch vụ "tổng hợp SQL do quản trị gói khai" trái ADR 0006, và không giai đoạn nào làm, dù GV cần.
14. **P-C08** G5 phải khai thủ tục mới "trong gói" khi chưa có gói; §5 không có bảng loại hồ sơ, tuyến duyệt, ủy quyền.
15. **P-C16** Nền phiên bản gói của G1 (cột hệ thống, `objects_for`, Chuyển đơn vị) không có mã NT nào, nên có thể không được lập việc.

Đề nghị thứ tự xử lý: (1) chốt ADR 0010, 0011 và các quyết định ở P-C06, P-C07, P-C08 (phần cần người); (2) sửa `do_thi.json` và các dòng "Giai đoạn" theo P-C01..C04 và Phụ lục A, rồi chạy lại `python -m xuong.cong.sinh_yeu_cau`; (3) viết `docs/du_lieu_mau.md` (P-C05, P-C13); (4) sửa phần còn lại theo nhóm màn; (5) xóa các mục "Cần bổ sung" theo Phụ lục C.


## 1. Phải sửa trước khi đóng băng

### 1.1. Chung: đồ thị giai đoạn, dữ liệu mẫu, vai trò, lõi hồ sơ, điều kiện để kiểm

**P-C01 · Loại 5 · G3 không nằm trên đường phụ thuộc của G6, G7, G8, G9, GV**
- Bằng chứng: `lo_trinh/do_thi.json` cho G6 `phu_thuoc: ["G1","G2","G5"]`, GV `["G7"]`; không giai đoạn nào cần G3. KH:684 viết "G6 … dùng cú pháp công thức của G3 cho điều kiện" nhưng không coi là phụ thuộc; sơ đồ KH:691–694 để G3 là nhánh cụt.
- Vênh với: những chỗ cần bộ dịch công thức và trường tính toán của G3:
  - G6: KH:459 (điều kiện lỗi bằng công thức), KH:469 (ô công thức); NT-G6-01 dùng dịch vụ "Phiếu quá hạn" lọc theo trường công thức (NT-LT-03);
  - G7: KH:496, :498 (nội dung và điều kiện hiển thị bằng công thức); G9: KH:215 (cầu nối viết bằng công thức);
  - GV: Tình trạng thời hạn (KH:781), `unit_setting()` (KH:782, :825), trường liên kết, đếm, số tự tăng (G3 ở KH:397). Gần như mọi mã của 5b–6i cần G3, ví dụ NT-5b-01..10, NT-5d-01..06, NT-5e-01..09, NT-6a-04, -05, -08, NT-6b-04, -06, NT-6c-01..06, NT-6d-13, -15, NT-6g-01..10, NT-6i-05, -06, -08, NT-GV-05.
  - Theo `xuong/dieu_phoi/chay.py:141`, mã giai đoạn GV không hoãn được đi đâu (GV đứng cuối danh sách), nên nếu G3 chưa xong thì cổng GV không qua được.
- Đề nghị: `do_thi.json` G6 `phu_thuoc: ["G1","G2","G3","G5"]` (G7, G8, G9, GV nhận G3 qua G6). KH:684 đổi thành "G6 cần G1, G2 (lớp Dịch vụ), G3 (cú pháp và bộ tính công thức) và G5". Sơ đồ KH:691–694 vẽ thêm G3 → G6. Ghi thêm ở G4: "kiểu xem cây dựa trên trường liên kết (G3); nếu G3 chưa xong thì làm ở G7".

**P-C02 · Loại 5 · G2 chỉ phụ thuộc G0, nhưng nhiều mã G2 cần bảng nội bộ của G1 và không hoãn ngược được**
- Bằng chứng: `do_thi.json` G2 `phu_thuoc: ["G0"]`, chỉ ghi chú "phần đồng bộ và nhập cần G1" (điều phối không đọc ghi chú). KH:679–680 cho phần đồng bộ và nhập của G2 cần G1.
- Vênh với: NT-1a-01, NT-1a-06..12, NT-1b-13, NT-1c-04, NT-G2-01, NT-G2-03 cần bảng nội bộ, phạm vi dòng hoặc thùng rác của G1. `chay.py:142` chỉ cho hoãn sang giai đoạn muộn hơn; G1 sớm hơn G2.
- Đề nghị: `do_thi.json` G2 `phu_thuoc: ["G0","G1"]`; KH:678 sửa thành "G1 cần G0; G2 cần G0 và G1" (bỏ ý làm song song). Cách khác: tách G2 thành G2a (kết nối, xem trước, đọc trực tiếp, Dịch vụ; ← G0) và G2b (đồng bộ, nhập; ← G1, G2a), rồi chia mã 1a, 1b, 1c theo hai phần.

**P-C03 · Loại 5 · Nhiều mã NT cần phần nền của giai đoạn sau mà không hoãn được, sẽ chặn cổng giai đoạn**
- Bằng chứng: cổng giai đoạn đòi mọi mã của giai đoạn đạt (KH:996). `chay.py:141–142` chỉ hoãn sang giai đoạn có trong `giai_doan_lien_quan` của mã và muộn hơn. Mã của kế hoạch có `giai_doan_lien_quan` chỉ là chính giai đoạn đó (`xuong/cong/gan_ma_nt.py:142`); mã của màn lấy từ dòng "Giai đoạn" (`gan_ma_nt.py:72–85`), mà nhiều dòng thiếu giai đoạn.
- Các trường hợp nặng nhất (đủ danh sách ở Phụ lục A):
  - NT-G2-05 (KH:393) cần một trang (G7), một luồng (G6), một tiện ích (G8) ngay ở G2. Cổng G2 không qua được thì G6, G7, G8, G9, GV đều kẹt.
  - NT-G4-01 (KH:424) "hiện đúng ở 6 kiểu xem" gồm cả Biểu mẫu (G5).
  - 2d, 2e (G7, liên quan chỉ ["G7"]) chứa phần của G9 (NT-2d-06 Theo đợt, NT-2d-14 kiểm tự động), G8 (Ctrl+K trong NT-2e-10) và nội dung Bộ Giao việc chỉ có ở GV (NT-2d-09, -11, -12, -13).
  - 1b (liên quan ["G2"]): NT-1b-07, -08, -09 cần G6, G7, G8; NT-1b-03, -11, -12 cần G7.
  - 3a, 3b, 3c, 3d, 4b, 4c: NT-3a-03, -05, NT-3b-04, -09, -11, NT-3c-06, NT-3d-11, NT-4b-03, -05, -07, NT-4c-11, NT-1a-09, -13, NT-2b-10.
  - NT-6h-14 (đồng bộ eOffice/HRM của lõi) và NT-6h-15 (SSO, trang "Chưa phân quyền") thuộc phần mà KH:819 ghi "ngoài kế hoạch này".
- Đề nghị: sửa từng dòng theo Phụ lục A (viết lại dòng cho làm được ở giai đoạn chính, chuyển dòng sang màn khác, hoặc thêm giai đoạn vào dòng "Giai đoạn" của màn để vai lập kế hoạch hoãn được). Riêng NT-G2-05: bỏ khỏi G2 (NT-LT-05, NT-LT-08 và NT-1d-07 đã kiểm ở G8), thay bằng "một dịch vụ Tìm dòng được hai nơi gọi qua API với tham số khác nhau; đổi bộ lọc thì cả hai thấy kết quả mới; 'Dùng ở' liệt kê cả hai". Riêng NT-G4-01: "cùng một bộ dữ liệu hiện đúng 9/41 phiếu ở lưới, thẻ, kanban, lịch, dòng thời gian".

**P-C04 · Loại 5 · 10 trong 11 mã của 4d đang tính ở G0, giai đoạn đang mở**
- Bằng chứng: 4d:4 bắt đầu bằng "G0 (khung thông báo trong ứng dụng), G8 (…)", nên `gan_ma_nt.py:85` lấy G0 làm giai đoạn chính cho cả 11 mã. Chỉ NT-4d-07 thật sự thuộc G0. NT-4d-01..06, -08..11 cần bình luận (G1), biểu mẫu hồ sơ (G5), luồng (G6), email gom, trung tâm thông báo, Ctrl+K (G8). `do_thi.json`: G0 `"trang_thai": "mo"`.
- Đề nghị: đổi 4d:4 thành "G8 (trung tâm thông báo, email gom, tìm kiếm Ctrl K); khung thông báo trong ứng dụng có từ G0; tìm toàn văn trong một bảng ở G4" để giai đoạn chính là G8. Khung thông báo G0 đã có NT-G0-07, NT-G0-08 và bảng `notifications` (KH:278); nếu cần một mã G0 riêng thì thêm vào KH:344 "`NT-G0-09` tạo một thông báo trong ứng dụng qua API, người nhận đọc được và đánh dấu đã đọc".

**P-C05 · Loại 2, 4 · Chưa có "dữ liệu mẫu chuẩn"; người, đơn vị, mã máy chủ, đồng hồ vênh giữa các màn và với dữ liệu đã có trong kho**
- Bằng chứng:
  - Vai viết kiểm thử được dặn "Dùng dữ liệu mẫu chuẩn (Công ty Demo, các phòng, người dùng mẫu)" (`xuong/vai/viet_kiem_thu.md:18`); KH:930 nói `init.sh` "nạp dữ liệu mẫu chuẩn". Không tệp đặc tả nào định nghĩa bộ dữ liệu này, và `init.sh` không có bước nạp.
  - Dữ liệu lõi đã có (`data/demo/fixtures.json`, `backend/migrations/010_bo_nhan_thu_nghiem.sql:20`) có 4 đơn vị (U-ROOT, U-PTPM, U-VH, U-TH) và Trưởng phòng Tổng hợp là Trần Văn Tuấn. Đặc tả dùng khoảng 19 đơn vị theo cây ở 6f:44 (mã eOffice CTD.*), Trưởng phòng Tổng hợp là Nguyễn Văn An (`docs/mockups/src/shared/nav.js` WHO; 1d:9 và NT-1d-04 dùng `units.manager_id`). NT-G0-01 đòi kiểm thử cũ vẫn qua, nên không đổi được dữ liệu cũ.
  - Người ngoài danh sách WHO mà nghiệm thu dùng: Vũ Thị Lan (Phó phòng Tổng hợp, được ủy quyền: 3d:38, 3d:75, 6b:7, 6d:8, 6e:7), Vũ Hoàng Nam (Phòng PTPM: 2c, 4d:85, NT-2c-04), Hoàng Gia Huy, Bùi Đức Thắng, Trịnh Thu Trang, Đặng Quang Vinh, Lý Thanh Sơn (GvAdmin.jsx), Lê Thị Hoa, Ngô Quốc Khánh, Hoàng Văn Em (Main.jsx:79, ApiSource.jsx:608).
  - Số người, số đơn vị vênh: "Phòng Tổng hợp và Tổ Lễ tân 23 người" (2e:65, :113) so với 12 + 3 (2d:47) và 12 + 3 + 4 (7h:77); cây ở 2d:47 thiếu 9 đơn vị mà 7h dùng; Giao việc "37/38 đơn vị" (5a:17, 7g:36–37, 7h:32) trong khi mức giao mẫu cho Ẩn ở Phòng Kinh doanh và Chi nhánh Miền Trung cùng 2 đơn vị con (2d:49, 2b:51), tức tối đa 34/38; số của Giám đốc ở 5e (212 việc, 5 phòng) khác cây ở 6f (484 việc, 17 phòng).
  - Mã máy chủ ngoài danh sách KH:189 (hrm_csdl, giaoviec_csdl, lich_cong_tac, zalo_gateway, eoffice_api, kho_vat_tu): `hrm_api`, `thiet_bi_api` (1b:21, 1c:31), `smtp_noi_bo` (3e:57), `tai_san`, `teams_hanh_chinh` (4c:18, :49), `cpc_analytics` (6i:39). Kho mã đã dùng `he_thong_lich_cong_tac` cho cùng hệ thống lịch (`.env.example:38`, `config/plugin_mau/lich_cong_tac.json`).
  - "Hôm nay" khác nhau: thứ Sáu 04/12/2026 khoảng 09:00 (3a–6i), 05/12/2026 10:30 (2d:48, 7h, 7e); 7e tính "Quá hạn 1 ngày" vào thứ Bảy 05/12.
- Đề nghị: trước khi đóng băng, thêm một tệp đặc tả `docs/du_lieu_mau.md` (và một tệp nạp được, ví dụ `data/mau_chuan/*.json`, do `init.sh` nạp) gồm:
  - cây đơn vị lấy theo 6f:44 (tên, mã eOffice, đơn vị cha, số người), và chốt số người của Phòng Tổng hợp, Tổ Lễ tân, Tổ Văn thư – Lưu trữ;
  - danh sách người: họ tên, tên đăng nhập, đơn vị, chức danh, vai trò (theo P-C06), ai kiêm quản trị đơn vị; thêm Vũ Thị Lan, Vũ Hoàng Nam và một người kiêm nhiệm (cho NT-2e-11);
  - cách sống chung với dữ liệu cũ: thêm mới, không sửa U-TH và Trần Văn Tuấn; hoặc chốt Phòng Tổng hợp của đặc tả là đơn vị mới mã CTD.PTH;
  - danh sách mã máy chủ đầy đủ (bổ sung KH:189 sáu mã ở trên, chọn một mã cho lịch công tác), mỗi mã có loại, địa chỉ của máy giả lập;
  - gói, phiên bản, mức giao mẫu (lấy 5a làm chuẩn), chỉnh các số 37/38;
  - các bảng mẫu dùng chung: Danh mục phòng họp, Lịch đặt phòng, Yêu cầu sửa chữa (P-N02), Công việc GV-xxxx (P-V19);
  - đồng hồ chuẩn: dùng bảng `app_clock` có sẵn, mặc định thứ Sáu 04/12/2026 09:00 (+07:00); màn nào dùng giờ khác (2d, 7e, 7h) thì ghi rõ trong màn.

**P-C06 · Loại 1, 4 · Vai trò và "ai làm gì" chưa có định nghĩa chung**
- Bằng chứng:
  - KH:854 "vai trò Lãnh đạo / Chuyên viên / Giám đốc lấy từ lõi", nhưng lõi chỉ có `employee`, `approver`, `admin`, `policy_expert`, `researcher`, `provisioning_sim` (`backend/migrations/006_capability_catalog.sql:92–98`). "Quản trị đơn vị" (KH:539 "quyền quản trị của lõi") không có: `admin` là quyền toàn hệ thống (`012_plugin.sql:68`). "Người được đơn vị cấp quyền dựng" (KH:596), "nhóm duyệt kho", "chủ dữ liệu", "nhóm an toàn thông tin" không có bảng hay định nghĩa.
  - §12.1 vênh với G9, §12.4 và các màn: tạm dừng gói là Nhóm duyệt kho (KH:877) hay Quản trị hệ thống (KH:652, :904, 7g:104); dừng triển khai là Nhóm duyệt kho (KH:877) hay Chủ gói và quản trị hệ thống (KH:903, 7h:122); giao gói là Quản trị đơn vị (KH:879, 6h:12, :72) hay chỉ quản trị hệ thống (2d:7–9, :63–64, 5a:63); sửa ngưỡng là Chủ gói (7h:127) hay quản trị hệ thống (ADR 0012:41, PackRollout.jsx:468); 7h:126 cho quản trị đơn vị "Giữ ở bản cũ" nhưng 7h:5–7 không cho họ vào màn; 2d:58 cho chủ gói "Triển khai" nhưng 2d:6–9 không có chủ gói.
  - Nhiều bảng Thao tác chỉ ghi "Quản trị" (2b, 2d:55–72, 7f, 7g:103, :107, 7h:121–128), không rõ hệ thống hay đơn vị.
  - Mức Quản lý của gói: các màn viết "người thuộc đơn vị có quyền Quản lý gói" (5a:8, 5b:10, 5c:7, 5d:7, 5e:13, 5g:11), tức cả Chuyên viên, nhưng 5c:9, 5b:85, NT-5c-13, NT-5b-08 chặn Chuyên viên; 3c:9, :71, NT-3c-06, 3e:6, 4c:6 dùng "người quản lý gói" ở G4–G6, trước khi có gói (KH:272); mọi mockup hàng 3 đăng nhập bằng Phạm Thu Hà (Chuyên viên) làm việc của người quản lý.
- Đề nghị:
  - Thêm vào §5 G1 bảng `unit_roles` (người, đơn vị, vai trò: `lanh_dao`, `chuyen_vien`, `giam_doc`, `quan_tri_don_vi`; từ ngày, đến ngày) và định nghĩa ở GLOSSARY các mục: Lãnh đạo, Chuyên viên, Giám đốc, Quản trị hệ thống (= vai trò `admin` của lõi), Quản trị đơn vị, Nhóm duyệt kho, Chủ dữ liệu, Người dựng.
  - Sửa §12.1:877 thành ba dòng: "Duyệt kho | Nhóm duyệt kho"; "Tạm dừng gói, đặt hạn mức | Quản trị hệ thống"; "Dừng triển khai, hạ bản, sửa ngưỡng | Chủ gói, quản trị hệ thống". Sửa §12.1:879: "Giao gói cho đơn vị mình và đơn vị con, chọn ngày nâng bản | Quản trị đơn vị; giao cho mọi đơn vị | Quản trị hệ thống".
  - Thêm vào 2d:6–9 "quản trị đơn vị: giao gói, chọn ngày nâng cho đơn vị mình và đơn vị con"; 7h:127 "Chủ gói, quản trị hệ thống"; 7h:126 bỏ "quản trị đơn vị" (hoặc cho họ vào màn); 2d:58 "Quản trị hệ thống (G7); chủ gói từ G9".
  - Thay mọi chữ "Quản trị" trong cột "Ai" bằng "Quản trị hệ thống" hoặc "Quản trị đơn vị".
  - Thêm vào 5a mục Quy tắc và GLOSSARY:132: "Quyền sửa cấu hình gói ở đơn vị = đơn vị đang làm việc có mức Quản lý và người đó là Lãnh đạo hoặc quản trị đơn vị."
  - Thêm vào 3c, 3e, 4c: "Trước G7, 'người quản lý' = người có quyền quản lý trên bộ dữ liệu (§4.5 bước 3)"; viết lại NT-3c-06 với người cụ thể (Lê Minh Tâm chỉ xem, Nguyễn Văn An quản lý).

**P-C07 · Loại 1 · Lõi hồ sơ chưa định ba điều: dòng đổi gì khi gửi, khi trả lại, và có sửa hay mở lại hồ sơ đã gửi không**
- Bằng chứng:
  - Khi gửi: 5c:74, 5g:61, 6a:156, 6b:43 "gửi đề xuất thì tạo dòng Công việc ở Chờ duyệt (GV-0147)"; 5g:63, 6d:78, NT-6d-14 gửi báo hoàn thành thì việc "sang Chờ duyệt hoàn thành"; GvApprovals.jsx:101 vẽ việc này bằng chấm luồng. ADR 0004:12 chỉ cho luồng chạy "sau khi người đã duyệt". 6c:48 cho DA-11 đã là dòng Chờ duyệt, còn 5d:57 và 6d:56 "tạo Dự án" sau duyệt.
  - Khi trả lại, ba bản: 5c:85 "công việc giữ nguyên trạng thái trước khi nộp"; GvWorkflow.jsx:108 "Trạng thái = Nháp"; GvProcesses.jsx:107 "dòng vẫn Chờ duyệt"; 6b:45 và 6d:58 cho luồng Áp kết quả xử lý cả Trả lại, nhưng 5d:54, :58 chỉ kích hoạt khi "Đã duyệt".
  - Sửa sau khi gửi: 6b:75 "Hồ sơ đã khóa", 6d:97, NT-6b-11; nhưng 6e:58 và GvEvaluation.jsx:402, :783 cho "Sửa hồ sơ" khi Chờ duyệt; 6e:69 và GvEvaluation.jsx:165 mở lại kỳ thì "lãnh đạo duyệt lại" hồ sơ đã ghi nhận.
  - Tên trạng thái hồ sơ: "Đã trả lại" (5c:90, 6b:85, 5f:89), "Bị trả lại" (5g:39, GvProcesses.jsx 8 chỗ), "Đang sửa" (GvProcesses.jsx:120), "về Nháp" (6d:90, :96, :115). GLOSSARY không có danh sách trạng thái hồ sơ.
  - Không có quy tắc nào chặn một luồng do đơn vị tự dựng ghi Trạng thái = Hoàn thành (5b:59 chỉ chặn API), nên có đường vòng bỏ qua duyệt (ADR 0003, §2.1).
- Đề nghị: thêm vào G5, mục "Bổ sung từ bài thử GIAOVIEC" (KH:445), và GLOSSARY:
  - "Loại hồ sơ khai dòng gắn kèm và trạng thái của dòng khi gửi, khi trả lại, khi tự đóng. Lõi hồ sơ (không phải luồng) tạo hoặc đổi dòng trong cùng giao dịch gửi, trả lại. Khi duyệt, chỉ luồng Áp kết quả của loại đó được đổi dòng. Lớp dữ liệu từ chối mọi lần ghi trường trạng thái không khớp một bước chuyển đã khai, kể cả từ luồng tự dựng."
  - "Hồ sơ chỉ sửa được khi Nháp hoặc Đã trả lại. Thay đổi sau khi duyệt là hồ sơ mới trỏ tới hồ sơ cũ."
  - GLOSSARY thêm mục "Trạng thái hồ sơ": Nháp, Chờ duyệt, Đã duyệt, Đã trả lại, Đã đóng vì việc bị hủy.
  - Theo đó sửa: GvWorkflow.jsx:108, GvProcesses.jsx:107, :120 và các chữ "Bị trả lại"; 6b:45, 6d:58 ("trạng thái khi trả lại" do lõi đặt); 5d:57, 6d:56 ("chuyển DA-11 từ Chờ duyệt sang Đang thực hiện"); NT-6d-02 ("có dòng DA-12 ở Chờ duyệt"); 6e:58 (bỏ "Chờ duyệt"); 6e:69 và GvEvaluation.jsx:165 (mở lại kỳ thì lập hồ sơ điều chỉnh mới); 6d:90, :96, :115 ("Đã trả lại"). Thêm NT-5c-15: "Gửi Báo hoàn thành cho GV-0141: dòng sang Chờ duyệt hoàn thành, không luồng nào chạy; Trả lại: dòng về Đang thực hiện; luồng tự dựng ghi Trạng thái = Hoàn thành bị từ chối."

**P-C08 · Loại 1, 4 · G5 phải khai được thủ tục và loại hồ sơ mới "trong gói", nhưng gói chỉ có từ G7 và §5 không có chỗ lưu**
- Bằng chứng: KH:433 "Thủ tục mới khai báo được trong gói, không sửa lõi"; 3d:5 "Thủ tục mẫu 'Cấp văn phòng phẩm' khai trong gói"; NT-G5-01, NT-3d-01 cần thủ tục này ở G5. Gói chỉ có từ G7 (KH:296). Thủ tục hiện là mã trong registry (`backend/migrations/006_capability_catalog.sql:6–7`, `domain/procedures.py`), không phải cấu hình. §5 G5 chỉ có `forms` (KH:292); không có bảng loại hồ sơ, tuyến duyệt có người theo dõi, ủy quyền duyệt (KH:443), trong khi ADR 0015:17 coi "loại hồ sơ của gói" là đối tượng cấu hình phải mang khoảng phiên bản.
- Đề nghị: thêm vào §5 G5 bảng `request_types` (mã, tên, đơn vị sở hữu, trường, quy tắc kiểm, tuyến duyệt gồm cấp duyệt và người theo dõi, trường được sửa khi duyệt, dòng gắn kèm và trạng thái khi gửi, khi trả lại; cộng `pack_id`, `from_version_id`, `to_version_id`, `stable_key`) và `approval_delegations` (người ủy quyền, người nhận, loại hồ sơ hay mọi loại, từ ngày, đến ngày). Sửa KH:433 thành "Loại hồ sơ mới khai được bằng cấu hình (quản trị đơn vị ở G5, trong gói từ G7), không sửa lõi"; sửa 3d:5 cho khớp.

**P-C09 · Loại 1, 5 · Luồng của gói chạy với danh tính nào trong khoảng G7–G8 (trước G9); luồng ghi chéo bảng của gói khác (phụ thuộc ADR 0011 đang đề xuất)**
- Bằng chứng: KH:182 "luồng của gói đã cài: danh tính gói, chỉ với quyền quản trị đã cấp lúc cài (G9, ADR 0011)"; `pack_permissions`, `pack_install_grants` ở G9 (KH:312–313). Nhưng gói và luồng của gói có từ G7: NT-G7-17 (luồng Nhắc lịch họp của gói Đặt phòng họp), Bộ Giao việc 25 luồng (KH:798), NT-GV-05, NT-5d-14, NT-6a-04, -08, -12, NT-6b-03..06, NT-6d-04, -11, -13, -15, NT-6e-09, -12, NT-6c-10, -11, -14, NT-6g-05, -12, NT-6i-09. ADR 0007:10 và GLOSSARY:90 chỉ nói luồng "chạy với quyền của người xuất bản"; gói đã cài không có người xuất bản. ADR 0011:11 và KH:629 cho luồng của gói "chỉ ghi được bảng của gói", trong khi "Áp kết quả hồi tố" (`hoi_to`) tạo dòng Công việc của `giao_viec` (6a:159), "Áp kết quả đề xuất", "Áp kết quả đề nghị dự án" ghi Phân bổ KNL của `knl` (6a:153, 6d:53, 5d:55).
- Đề nghị (nếu chốt ADR 0011): thêm vào G7 "Luồng của gói chạy bằng danh tính gói từ G7. Ở G7, danh tính gói ghi được bảng của gói và bảng của gói trong `requires`, `enhances` mà manifest khai quyền ghi; đọc được bảng mà manifest khai. Danh sách quyền xin và cấp từng quyền lúc cài thêm ở G9." Sửa KH:182 bỏ "(G9 …)"; sửa ADR 0011:11 và KH:629 thành "chỉ ghi được bảng của gói và bảng của gói khác đã khai quyền ghi"; sửa ADR 0007:10 và GLOSSARY:90 thành "luồng của đơn vị chạy với quyền người xuất bản; luồng của gói chạy bằng danh tính gói". Nếu không chốt ADR 0011: ghi "luồng của gói chạy với quyền của quản trị hệ thống đã cài gói" và bỏ NT-G9-03.

**P-C10 · Loại 1, 5 · Đơn vị có mức Quản lý sửa thẳng cấu hình gói và áp cho mọi đơn vị, trái ADR 0012**
- Bằng chứng: 5c:59 "Lưu quy trình … áp cho mọi đơn vị dùng gói", 5c:58 "+ Thêm cấp", NT-5g-09; 5b:49 "Lưu công thức … tính lại mọi dòng" (NT-5b-10); 5d:77 Xuất bản luồng của gói; 6h:44, :65 quản trị đơn vị thêm trường thật vào bảng Công việc dùng chung (NT-6h-01, -02; 6h:138 tự ghi "kế hoạch chưa nói phạm vi"). ADR 0012:17 (accepted) "Bản đã phát hành không sửa"; sửa gói ở đơn vị là lớp tùy biến (KH:646, `pack_customizations` KH:316), thuộc G9, mà GV không phụ thuộc G9.
- Đề nghị: thêm vào 5a mục Quy tắc và KH:511: "Ở GV và G7, mức Quản lý của đơn vị chỉ sửa được cài đặt gói theo đơn vị (`pack_unit_settings`), trang của gói (thành trang của đơn vị) và dòng danh mục. Công thức, sơ đồ trạng thái, tuyến duyệt, luồng, trường của gói chỉ đổi bằng bản mới của gói. Lớp tùy biến có từ G9." Viết lại 5b:48–49, 5c:54–60, 5d:72–78, 6h:65 và NT-5b-10, NT-5c-13, NT-5g-09, NT-6h-01, NT-6h-02 thành kịch bản "bản mới của gói". (Cách khác: thêm G9 vào phụ thuộc của GV.)

**P-C11 · Loại 1, 5 · Dịch vụ "tổng hợp SQL do quản trị gói khai" trái ADR 0006 và §4.7, và không giai đoạn nào làm, dù GV cần**
- Bằng chứng: KH:810 "G2: loại dịch vụ 'tổng hợp SQL' do quản trị gói khai"; KH:811 dịch vụ gom theo cây đơn vị (G2 + G7); KH:830 "phải xong trước Bộ Giao việc". Trái ADR 0006 (chỉ dịch từ cây cú pháp, giá trị là tham số), KH:96 (không sinh lệnh từ chuỗi người dùng nhập), KH:178 "Không nơi nào tự viết truy vấn"; câu SQL viết tay không đi qua phạm vi dòng của `access.py`. Mục G2 (KH:371–393) không có việc hay NT nào cho hai dịch vụ này. 6f:80, 6i:103 còn trích một câu không có trong KH ("chỉ làm khi có gói thứ hai cần"). Mã cần: NT-6f-06, -07, -09, lưới 7 × 24 ở 6i.
- Đề nghị: KH:810 đổi thành "G2: loại dịch vụ tổng hợp khai báo (nhóm theo, hàm gộp, xếp hạng, tỉ lệ so với tổng nhóm, hệ số tra bảng), dịch từ cây cú pháp, chạy trên tập dòng đã áp phạm vi dòng và quyền theo trường; không nhận chuỗi SQL". Thêm vào G2 mục "Bổ sung từ bài thử GIAOVIEC" hai việc này cùng `NT-G2-06` (tổng hợp khai báo cho ra đúng hệ số Pi và xếp hạng ở 6f; cấu hình chứa chuỗi SQL bị từ chối lúc lưu) và `NT-G2-07` (dịch vụ gom theo cây trả đúng số của 6f:44 cho Công ty Demo). Thêm hai loại vào `service_types` (KH:73). Xóa 6f:80, 6i:103.

**P-C12 · Loại 3 · Nghiệm thu dựa vào câu trả lời của mô hình ngôn ngữ, không kiểm tự động được mà không phạm luật chống gian lận**
- Bằng chứng: NT-G1-04 và NT-3a-10 "trợ lý trả lời đúng câu 'phòng nào chứa trên 10 người'"; NT-G8-03 và NT-2c-04 "câu 'thêm lịch họp tuần này của phòng tôi' tạo đúng khối"; NT-1b-10; NT-1c-10. Kiểm thử chạy với trợ lý giả theo luật (`backend/tests/test_agent_mock.py:13` "runtime == mock-rule-nlu"); môi trường xưởng không có bí mật thật (KH:1020). Dạy trợ lý giả nhận đúng câu của kiểm thử là "viết mã riêng cho đúng đầu vào của kiểm thử", thứ mà cổng phải chặn (NT-G0-06, KH:1007).
- Đề nghị: viết lại các mã này để kiểm phần hệ thống, không kiểm hiểu câu:
  - NT-G1-04, NT-3a-10: "Công cụ đọc tự sinh của bảng 'Danh mục phòng họp', gọi với điều kiện Sức chứa > 10, trả đúng Phòng họp 1A, 3A, Hội trường; người không xem được bảng thì không có công cụ này."
  - NT-G8-03, NT-2c-04: "Công cụ thêm tiện ích, gọi với (dịch vụ 'Lịch công tác tuần', điều kiện Đơn vị tham dự chứa đơn vị người hỏi), dựng khối nháp có nhãn 'Trợ lý vừa thêm'; `home_layouts` không đổi cho tới khi bấm Xong; Hủy thì bỏ."
  - Thêm vào §4.6: "Việc hiểu câu hỏi được vai đánh giá kiểm trên môi trường thử với mô hình thật, không nằm trong kiểm thử đã khóa."

**P-C13 · Loại 3 · Thiếu dữ liệu và máy giả lập để kiểm các mã có hệ thống ngoài và các mã "khớp GIAOVIEC"**
- Bằng chứng:
  - KH:869 "Kết quả phải khớp GIAOVIEC trên cùng dữ liệu"; KH:1000, :1006 và ADR 0016:46 đặt đối chiếu GIAOVIEC vào cổng giai đoạn. Kho không có GIAOVIEC hay dữ liệu của nó; xưởng chạy cách ly (KH:1020).
  - `mock_ngoai/` chỉ giả lập lịch công tác và ServiceDesk (`mock_ngoai/app.py:7`). Không có giả lập cho `giaoviec_csdl` (NT-5a-11..13), `hrm_csdl` (NT-G2-01 "CSDL nhân sự thử nghiệm", NT-1a-*), `zalo_gateway`, `eoffice_api` (NT-5d-01, -13), `cpc_analytics` (NT-6i-01..11), `kho_vat_tu`, `tai_san` (4c), MySQL (G2).
  - NT-5a-12 đòi "số hồ sơ đang chờ khớp nguồn", nhưng nguồn mẫu có loại hồ sơ chờ không được ghép (Duyệt K, Đề nghị dự án, Hoàn thành việc chi tiết; 5a:50).
- Đề nghị: thêm vào đặc tả (ví dụ trong `docs/du_lieu_mau.md`) danh sách máy giả lập: mỗi mã máy chủ có điểm cuối hoặc lược đồ, dữ liệu mẫu, và nhật ký yêu cầu để kiểm "không có lệnh ghi" (NT-G2-04). Riêng `giaoviec_csdl`: lược đồ tối thiểu và dữ liệu cho ra 46 / 31 / 11 / 3 / 2 và đúng số hồ sơ chờ từng loại. Đổi KH:869 thành "khớp số đối soát ở §11.3 bước 3 và số ghi trong mô tả màn"; đổi KH:1000 và ADR 0016:46 cho khớp. Ghép đủ các loại hồ sơ chờ ở 5a:50, hoặc sửa NT-5a-12.

**P-C14 · Loại 3, 4 · Mã nguồn Baserow mà G1–G7 phải chép và NT-G3-01 dùng làm chuẩn không có trong môi trường của xưởng**
- Bằng chứng: KH:20 (Baserow develop, a26c5ce), KH:66, :107–109, :357, :373, :401, :434, :452, :491 chép mã MIT của Baserow; NT-G3-01 (KH:406) lấy "bộ ví dụ trong kiểm thử MIT của Baserow làm chuẩn". Kho không có bản Baserow (`git ls-files` không có), và tác tử chạy cách ly (KH:1020). Không có bản gốc thì tác tử viết lại theo trí nhớ, không ghi đúng nguồn (D0, KH:751) và không có chuẩn đối chiếu cho NT-G3-01.
- Đề nghị: ở bước 3 của 13.6 (hạ tầng), đặt bản Baserow a26c5ce (chỉ phần ngoài `premium/`, `enterprise/`) vào một thư mục chỉ đọc mà tác tử đọc được, ví dụ `third_party/baserow-a26c5ce/`, không nằm trong mã chạy; ghi đường dẫn vào AGENTS.md và KH:20. Cách khác: cho môi trường cách ly đọc được `gitlab.com/baserow/baserow` ở commit đó.

**P-C15 · Loại 4, 1 · 14 màn còn mục "Cần bổ sung" trong phần Liên quan: một nửa đã được kế hoạch giải, một nửa còn mở**
- Bằng chứng: xem Phụ lục C (1c:70, 2c:95, 2d:132, 2e:136–140, 3b:109, 3e:109, 4a:92, 4d:99, 5f:99–100, 6b:95–96, 6c:108–110, 6d:125–128, 6e:95–97, 6f:79–81, 6g:103–105, 6h:134–138, 6i:102–104). Tác tử đọc màn sẽ coi các mục này là quyết định chưa có, rồi hoặc dừng, hoặc đoán.
- Đề nghị: với mục đã giải, xóa và dẫn về dòng kế hoạch; với mục còn mở, chốt theo đề nghị ở Phụ lục C rồi ghi vào kế hoạch hoặc màn.

**P-C16 · Loại 4 · Nền cho phiên bản gói của G1 (ADR 0015) không có dòng nghiệm thu nào; thao tác "Chuyển đơn vị" không có ở màn nào**
- Bằng chứng: KH:347 đặt vào G1 cột hệ thống `_unit_id`, `_created_*`, `_updated_*`, `_pack_version_id`, cột `pack_id`, khoảng phiên bản, `stable_key`, hàm `config.objects_for`, thao tác "Chuyển đơn vị". Trong 517 mã không mã nào nhắc tới các thứ này. Vai lập kế hoạch chỉ tạo việc cho mã NT (KH:953–954), nên phần này có thể bị bỏ, đúng điều ADR 0015:11 cảnh báo. Không màn nào có "Chuyển đơn vị" (grep `docs/man_hinh`); ADR 0015:26 "nhập tệp thì quản trị chọn đơn vị" nhưng 4b:24 không có ô chọn đơn vị.
- Đề nghị: thêm vào KH:365–369:
  - `NT-G1-05` mọi bảng nội bộ mới có đủ cột hệ thống; API không xóa hay sửa được chúng; mọi bảng cấu hình G1 có `pack_id`, `from_version_id`, `to_version_id`, `stable_key` (để trống);
  - `NT-G1-06` `_unit_id` của dòng: người tạo thì là đơn vị đang làm việc, luồng tạo thì là đơn vị của sự kiện, nhập tệp thì là đơn vị quản trị chọn;
  - `NT-G1-07` "Chuyển đơn vị" một dòng: có kiểm quyền, ghi `audit_events`, đổi phạm vi dòng;
  - `NT-G1-08` đọc bảng cấu hình ngoài `config.objects_for` bị luật kiến trúc chặn.
  - Thêm "Chuyển đơn vị (menu ⋯ của dòng)" vào bảng Thao tác của 3a và ô "Đơn vị sở hữu dòng" vào bước 1 của 4b.

**P-C17 · Loại 1 · Một số chỗ còn cho nhập địa chỉ máy chủ tùy ý, trái §2 nguyên tắc 5**
- Bằng chứng:
  - KH:382 "biểu mẫu kết nối PostgreSQL giống Baserow (máy chủ, cổng, CSDL, schema, người dùng, mật khẩu, 6 chế độ SSL)", trái KH:39 và 1a:67 ("không có ô gõ tên máy, cổng hay địa chỉ"); không nơi nào liệt kê 6 chế độ SSL.
  - MenuConfig.jsx:64, :83, :84, :368 dùng "https://eoffice.congtydemo.vn", "hrm.congtydemo.vn", "lich.congtydemo.vn" cho mục menu kiểu Liên kết; 2e:31, :108 không nói địa chỉ lấy từ đâu.
  - "Chuyển tới đường dẫn" sau khi gửi biểu mẫu (3d:32, KH:430, :437) và phần tử "Khung nhúng", "Liên kết" của trang (KH:75, PageBuilder.jsx:57) không giới hạn địa chỉ.
- Đề nghị: KH:382 thành "biểu mẫu kết nối theo Baserow, nhưng máy chủ và cổng thay bằng ô chọn mã máy chủ đã khai, người dùng và mật khẩu thay bằng ô chọn tên bí mật; giữ CSDL, lược đồ, chế độ SSL (disable, allow, prefer, require, verify-ca, verify-full; mặc định require)". Thêm vào 2e: "Liên kết lưu mã máy chủ đã khai và đường dẫn con; địa chỉ lấy từ trường 'địa chỉ trang web' của máy chủ"; sửa MenuConfig.jsx theo. Thêm vào 3d và 2a: "chuyển trang, khung nhúng, liên kết chỉ nhận đường dẫn trong MiraiKobo hoặc trên máy chủ đã khai; khung nhúng không nhận HTML" kèm một mã nghiệm thu chặn địa chỉ lạ.

**P-C18 · Loại 3 · Ba mã đòi "mở được trong Outlook"**
- Bằng chứng: NT-G4-03 (KH:426), NT-3c-09, NT-4b-09. Kiểm thử tự động không mở Outlook.
- Đề nghị: đổi cả ba thành "tệp ICS đọc được bằng thư viện `icalendar` (RFC 5545), có đúng N sự kiện VEVENT, DTSTART kiểu ngày bằng Hạn, UID không đổi giữa hai lần xuất" (N = 9 với kiểu xem "Lịch hạn xử lý", xem P-N14).

**P-C19 · Loại 5 · Bảng ở §5 xếp ở giai đoạn muộn hơn nơi cần nó**
- Bằng chứng:
  - `snapshots` ở G7 (KH:304), nhưng tự chụp trước khi nhập (4b:35, :54, G1), trước khi đổi kiểu trường (3b:75, KH:726), trước khi áp khác biệt cấu trúc (KH:377, G2).
  - `views` ở G4 (KH:291), nhưng lưới G1 đã có chọn kiểu xem, lọc một tầng, sắp xếp, ẩn trường (KH:359–361, 3a:47, :61); NT-4a-01 cho "2 kiểu xem" vào thùng rác ở G1.
  - `pack_rollouts` ở G9 (KH:318), nhưng cách triển khai "Tự động ban đêm", "Đơn vị chọn ngày" có từ G7 (KH:530) và cần chỗ lưu.
  - "Gần đây" của menu (G7, KH:546) lấy từ "nhật ký mở trang", mà `usage_events` ở G9 (KH:319).
- Đề nghị: chuyển `snapshots` sang G1 (chụp và khôi phục bảng; G7 thêm ảnh gói, trang) và thêm "đổi kiểu trường" vào danh sách tự chụp ở KH:304; chuyển `views` sang G1 (G4 mở rộng); chuyển `pack_rollouts` sang G7 (cách triển khai, hạn chuyển, trạng thái; đợt và ngưỡng thêm ở G9); thêm vào `user_nav_prefs` (KH:303) "3 trang mở gần nhất", cập nhật mỗi lần mở trang.

### 1.2. Nền tảng (hàng 1–4)

**P-N01 · Loại 2 · Luồng "Nhắc phiếu quá hạn": 1d và 1c gửi thông báo theo một cấu trúc, 3e theo cấu trúc khác**
- Bằng chứng: 1d:35, :69–70, NT-1d-04, 1c:45, LinkMap.jsx:4: mỗi phiếu một thông báo tới Phụ trách (kể cả YC-0393 tới Lê Minh Tâm), phiếu Khẩn thêm một email tới trưởng đơn vị. Automations.jsx (3e): nhánh Khẩn gửi thông báo và email cho trưởng đơn vị (:64–73), chỉ nhánh mặc định mới báo Phụ trách (:74–76); 3e:27–28 cũng vậy. Theo 3e, Lê Minh Tâm nhận 0 thông báo, nên NT-1d-04 trượt. Số dòng của lần chạy ở Automations.jsx:103, :104 không khớp dữ liệu 1d.
- Đề nghị: lấy cấu trúc của 1d; ghi rõ ở 1d:35 các nút "Kích hoạt → Tìm dòng → Lặp → [Gửi thông báo tới Phụ trách; Rẽ nhánh Khẩn → Gửi email trưởng đơn vị] → Sửa dòng hàng loạt"; sửa 3e:27–28 và `NODES` trong Automations.jsx theo; sửa Automations.jsx:103 thành 3 dòng, :104 thành 2 dòng.

**P-N02 · Loại 2 · Bảng mẫu "Yêu cầu sửa chữa" có dữ liệu khác nhau ở 1d, 3a, 3c, 3e, 4b, 4c, 4d**
- Bằng chứng: số dòng và trường: 1d:30, Journey.jsx:69 "5 dòng, 7 trường"; 3a:18, 4b:25 "41 dòng", 4b:25 "9 trường"; 3c:49–50 và 3e:55 mỗi màn một bộ trường. YC-0390, YC-0386: 3c:48 cho "đã Hoàn thành hoặc Đã hủy", 3e:56 và 1d:43–44 cho "Đang xử lý", quá hạn (nên số "9 / 41" ở NT-3c-01, -03 sai). Phụ trách YC-0393: Đỗ Văn Long (Views.jsx:96, 3e:56, Automations.jsx:70) hay Lê Minh Tâm (1d:45, NT-1d-04). YC-0390: "Thường · quá hạn 2 ngày" (Automations.jsx:57) hay "Bình thường, 3 ngày" (1d:44). Mức độ: "Khẩn/Thường/Thấp" (3c:49) hay "Bình thường, Khẩn" (1d:30). YC-0398, YC-0401 khác tên và trạng thái giữa Views.jsx:97–98 và 1d:46–47. Tình trạng "Đúng hạn" (Notifications.jsx:63) hay "Trong hạn" (1d:33). 1c:47 dùng trường "Đã nhận vật tư lúc" không có trong bảng.
- Đề nghị: chốt một bảng duy nhất (đề nghị đặt ở `docs/du_lieu_mau.md`, P-C05): đủ trường (gộp "Tên" và "Nội dung"), Mức độ "Bình thường, Khẩn", và mã, trạng thái, hạn, phụ trách của mọi phiếu được nhắc. Ghi ở 1d:39 rằng NT-1d dùng đúng 5 dòng của 1d. Sửa 3c, 3e, 4b, 4c, 4d, Views.jsx:96–98, Automations.jsx, Notifications.jsx:63 theo bảng đó; bỏ "Đã nhận vật tư lúc" ở 1c:47 hoặc thêm vào bảng.

**P-N03 · Loại 2 · NT-1d-06 sai số: thứ Hai 07/12 còn 3 phiếu quá hạn, không phải 2**
- Bằng chứng: YC-0398 có Hạn 06/12, trạng thái Mới (1d:46); ngày 07/12 phiếu này quá hạn 1 ngày, nên lần chạy 08:00 ngày 07/12 tìm được YC-0390, YC-0386, YC-0398. Chỗ ghi 2: NT-1d-06 (1d:90), 1d:55, Journey.jsx:520.
- Đề nghị: đổi Hạn của YC-0398 thành 11/12 ở 1d:46 và Journey.jsx:9.

**P-N04 · Loại 3 · NT-1d-04 "lịch sử luồng có đủ 5 bước" không kiểm được**
- Bằng chứng: năm bước ở 1d:69 gồm "Khởi chạy từ trang" và "Làm mới nguồn dữ liệu"; bước sau là hành động của trang (1d:36), không có trong `automation_node_runs`. Luồng ở 3e có 8 nút (Automations.jsx:51–80).
- Đề nghị: NT-1d-04 thành "lần chạy có `automation_node_runs` Hoàn thành cho: Kích hoạt, Tìm dòng (3 dòng), Lặp (3 lần), Gửi thông báo (3), Gửi email (1), Sửa dòng hàng loạt (3 dòng); hành động Làm mới nguồn dữ liệu của trang chạy sau khi luồng xong".

**P-N05 · Loại 1 · Công cụ trợ lý có được tính là "nơi dùng" của dịch vụ không: 1d nói 4 nơi, kế hoạch và 3e nói 3**
- Bằng chứng: 1d:66 "báo trước 4 nơi", NT-1d-07, Journey.jsx:75 (công cụ "phiếu quá hạn của phòng"); 1b:48 tính `lich_cong_tac.tim` là nơi dùng. NT-LT-08 (KH:707) và Automations.jsx:56 tính 3. KH:150 và 1c:48 nói công cụ đọc của trợ lý sinh theo bộ dữ liệu, không theo dịch vụ.
- Đề nghị: thêm vào §4.6 (KH:150): "Dịch vụ đọc có tùy chọn 'Cho trợ lý dùng'; bật thì sinh một công cụ trỏ tới dịch vụ, và công cụ đó hiện ở 'Dùng ở'". Sửa NT-LT-08 và Automations.jsx:56 thành 4 nơi.

**P-N06 · Loại 2, 3 · NT-LT-08 kiểm "sửa công thức", NT-1d-07 kiểm "sửa điều kiện dịch vụ"; 1d nói đổi công thức thì không hỏi gì**
- Bằng chứng: KH:707 "Sửa công thức hoặc điều kiện của dịch vụ: màn sửa liệt kê đủ …"; 1d:65 "đổi công thức thì … thấy kết quả mới mà không phải sửa gì"; 3b không có quy tắc liệt kê nơi dùng; 1d:64 nói "đổi tên trường … liệt kê và hỏi lại" mà không màn nào định nghĩa.
- Đề nghị: NT-LT-08 thành "Sửa điều kiện của dịch vụ: màn sửa liệt kê đủ luồng, trang, tiện ích, công cụ trợ lý bị ảnh hưởng trước khi lưu" (khớp NT-1d-07). Ghi ở 3b: tham chiếu lưu theo mã trường, đổi tên trường không làm hỏng công thức hay dịch vụ; bỏ "đổi tên" ở 1d:64.

**P-N07 · Loại 1 · NT-1d-09 đòi máy chủ từ chối "Chạy luồng" của Phạm Thu Hà, nhưng không có quy tắc nào làm việc đó**
- Bằng chứng: 1d:61 và 2a:62 nói điều kiện hiển thị không phải phân quyền; 1d:60 chỉ ghi "kiểm quyền người bấm". Hà là người xuất bản luồng và có "mức Quản lý dữ liệu của phòng" (1d:8). "Người phụ trách" là quan hệ theo dòng, còn nút ở mức trang (Journey.jsx:397).
- Đề nghị: thêm vào Quy tắc 2a: "Trước khi chạy hành động, máy chủ đánh giá lại `visibility`/`roles` và điều kiện hiển thị của phần tử với người gọi; phần tử ẩn với người gọi thì từ chối (403) và ghi nhật ký. 'Chạy luồng' còn cần quyền Chạy trên luồng (§4.5 bước 3)." Ghi công thức điều kiện cụ thể ở 1d:61 (ví dụ "Người dùng hiện tại là Trưởng đơn vị").

**P-N08 · Loại 2 · "Dùng ở" của dịch vụ "Lịch công tác tuần" thiếu hai nơi dùng**
- Bằng chứng: 1b:17, :18, :62, :89, NT-1b-07..09, ApiSource.jsx:191, :225 ghi "4 nơi". 2a:20, :41, NT-2a-08, PageBuilder.jsx:201–207 cho trang "Chi tiết phòng họp" cũng dùng dịch vụ này; dịch vụ gộp "Lịch họp và công tác" (2c:41) cũng gộp nó.
- Đề nghị: thêm hai dòng vào bảng 1b:44–48 (trang "Chi tiết phòng họp": from, to = tuần này, room = tham số trang `ma`; dịch vụ gộp "Lịch họp và công tác"); đổi "4 nơi" thành "6 nơi" ở mọi chỗ trên; ghi ở 1c:58 rằng "Dùng ở" liệt kê cả dịch vụ gộp chứa dịch vụ này.

**P-N09 · Loại 2 · Tham số của tiện ích "Lịch tuần này" và quy tắc bộ lọc ngày vênh ở ba chỗ**
- Bằng chứng: 1b:47, ApiSource.jsx:75, 1c:46: from, to lấy theo bộ lọc ngày của trang. 2c:39, Workspace.jsx:47–49: cố định tuần này, không nhận bộ lọc trang. KH:575 cho bộ lọc áp mọi tiện ích có trường ngày, kể cả khối ghim; 2c:57 lại có công tắc bật/tắt.
- Đề nghị: KH:575 thành "bộ lọc ngày truyền from, to vào tiện ích bật 'Nhận bộ lọc trang'; tiện ích mới có tham số ngày mặc định bật; với khối ghim, cờ này do quản trị đơn vị đặt"; 1b:47 và ApiSource.jsx:75 thành "Tuần này › đầu / cuối"; 1c:46: người truyền bộ lọc là tiện ích "Lịch họp của phòng".

**P-N10 · Loại 2 · Tiện ích lọc theo người và đơn vị tham dự, mà bộ dữ liệu API không có trường đó**
- Bằng chứng: 2c:39 "Người tham dự chứa tôi", 1b:47 "người tham dự = người xem", 2c:42 và NT-2c-04 "Đơn vị tham dự chứa Phòng PTPM". Nhưng 1b:74, ApiSource.jsx:53 để `data[].attendees` tắt sẵn, kiểu "Danh sách mã"; 7 trường nhận diện không có đơn vị tham dự. NT-1b-10 cần phạm vi dòng trên bộ dữ liệu này, mà 1b không khai.
- Đề nghị: ở 1b, bật `attendees` và ánh xạ mã nhân viên sang trường Người (ghép theo mã nhân viên trong hồ sơ người dùng, như `identity.user_field` ở `config/plugin_mau/lich_cong_tac.json`); thêm trường "Đơn vị tham dự" vào phản hồi mẫu và sửa "7 trường" ở NT-1b-01; khai phạm vi dòng cho bộ dữ liệu này.

**P-N11 · Loại 2 · Công thức "Số ngày quá hạn" dùng `max` hai đối số**
- Bằng chứng: 1d:32, Journey.jsx:201 `max(0, date_diff(...))`; theo danh mục hàm Baserow (D5) `max` là hàm gộp một đối số, so hai số dùng `greatest`; GvData.jsx:553, :561 dùng `greatest(0, …)`. NT-1d-01 đòi công thức "đúng như mockup".
- Đề nghị: đổi thành `greatest(0, …)` ở 1d:32 và Journey.jsx:201.

**P-N12 · Loại 1 · 1a cho cột mới làm dừng đồng bộ và không nói cột bị xóa, ngược kế hoạch**
- Bằng chứng: KH:377: cột mới thì quản trị chọn thêm hay bỏ qua; cột đổi kiểu hoặc bị xóa thì phải duyệt, lịch đồng bộ tạm dừng. 1a:81 cho cột mới (khi tắt "Tự thêm cột mới") cũng dừng đồng bộ; Main.jsx:96–97 chỉ có "Đổi kiểu" và "Cột mới".
- Đề nghị: sửa 1a:81 theo KH:377; thêm chip "Bị xóa" vào hộp khác biệt; thêm NT-1a-14 "xóa cột `ghi_chu` ở nguồn thì lần đồng bộ sau dừng và chờ duyệt; áp dụng thì trường vào thùng rác".

**P-N13 · Loại 2 · Trường Đếm "Lượt đặt" không khớp số lịch đặt liên kết**
- Bằng chứng: Tables.jsx:115–131 có `bookings` 14/9/21/6/27/11/5 (tổng 93) nhưng `links` 19/12/29/8/37/15/8 (tổng 128); Tables.jsx:503 "Lượt đặt tháng này · Đếm"; 3a:43, :45 nói đếm qua liên kết, 7 phòng có 128 lịch đặt. Trường Đếm không lọc theo tháng, nên phòng 3A phải là 37, không phải 27 như NT-3b-08 và 3b:42; "TB 13,3" ở NT-3a-06 là 93/7.
- Đề nghị (chọn một): (a) đổi Lượt đặt thành công thức đếm có lọc tháng (G3), ghi công thức; (b) giữ kiểu Đếm và sửa số: 3A là 37 rồi 38 ở NT-3b-08, "TB 18,3" ở NT-3a-06 và Tables.jsx:455.

**P-N14 · Loại 2 · Số dòng xuất ở 4b vênh với bộ lọc ở 3c**
- Bằng chứng: ImportExport.jsx:70–72 ghi Kanban 41, Lịch 38, Riêng tôi 9; 4b:93 và NT-4b-09 "38 sự kiện". 3c:37–38, NT-3c-01, NT-3c-04: mọi kiểu xem chung 9/41, kiểu xem riêng 2/41; NT-3c-09 (ICS từ "Lịch hạn xử lý") hiểu là 9 sự kiện.
- Đề nghị: đổi 4b và ImportExport.jsx thành Kanban 9, Lịch 9, Riêng tôi 2; NT-4b-09 thành "9 sự kiện" (hoặc ghi rõ 4b xuất từ kiểu xem chưa lọc và đổi tên kiểu xem cho khỏi trùng 3c).

**P-N15 · Loại 2, 1 · Giới hạn "5 phút mỗi lần chạy" mâu thuẫn với cấu hình thử lại của chính mẫu**
- Bằng chứng: Automations.jsx:546 "3 lần, cách nhau 5 phút"; lần chạy 03/12 08:00 lỗi "sau 3 lần thử" (3e:48), thông báo lúc 08:16 (4d:86), tức khoảng 16 phút, vượt "5 phút/lần" (3e:23, :87, NT-3e-06, KH:480). Lần chạy 04/12 có bước "Thử lại" mà tổng chỉ 2,1 giây (Automations.jsx:102). Bước "Chờ" (3e:37) không nói có tính vào 5 phút không.
- Đề nghị: ghi ở KH:480 và 3e: "5 phút là thời gian xử lý của một lần chạy, không tính thời gian chờ thử lại hay bước Chờ" (hoặc ngược lại); sửa mẫu cho khớp (ví dụ thử lại cách 1 phút, thông báo lúc 08:03).

**P-N16 · Loại 1 · Luồng lỗi: ai nhận thông báo, khi nào, và trạng thái khi mất quyền**
- Bằng chứng: KH:481 báo "người xuất bản cùng quản trị đơn vị"; 3e:90, NT-3e-07, 5d:84, NT-5d-11 chỉ báo người xuất bản hoặc "người quản lý gói". 4d:86 và NT-4d-06 báo mỗi lần chạy lỗi, 3e chỉ báo khi tự tắt. Mất quyền: 3e:19 chuyển "Bị hệ thống tắt", KH:181 chỉ ghi "dừng và báo"; NT-3e-08, NT-4c-08 không nói trạng thái sau đó.
- Đề nghị: thêm "và quản trị đơn vị" vào 3e:90, NT-3e-07, 5d:84, NT-5d-11; ghi rõ có thông báo cho mỗi lần chạy lỗi hay chỉ khi tự tắt; chốt "mất quyền → Bị hệ thống tắt" ở KH:181 và ghi vào NT-3e-08, NT-4c-08.

**P-N17 · Loại 1 · Quyền theo trường: theo vai trò (kế hoạch) hay theo đơn vị, mức giao gói (màn)**
- Bằng chứng: KH:145 và :283 "theo vai trò". 3b:27 theo mức giao gói ("Phòng Tổng hợp (Quản lý gói)" / "Toàn công ty (Sử dụng gói)"); 3a:46 "chỉ Phòng Tổng hợp thấy"; 3a:16 "phòng khác chỉ xem được 6 trường" (không liệt kê 6 trường nào).
- Đề nghị: chốt chủ thể của quyền theo trường giống §4.5 bước 3 (vai trò, đơn vị hoặc người); sửa KH:145, :283 cho khớp; liệt kê 6 trường ở 3a:16.

**P-N18 · Loại 1, 4 · Danh sách 7 loại thông báo ở 4d thiếu loại mà các màn khác sinh ra**
- Bằng chứng: 4d:43–51 nói đây là đủ các loại và nguồn sinh; nhưng 4b:40, :46, :54, :69 sinh thông báo nhập xong, xuất xong có tệp; 3e:27–28 có bước "Gửi thông báo" của luồng; luồng, webhook mất quyền cũng báo.
- Đề nghị: thêm loại "Việc nền xong (nhập, xuất)" và "Thông báo từ luồng tự động" vào bảng 4d và ma trận Notifications.jsx:38–44, kèm kênh mặc định.

### 1.3. Gói, phiên bản, kho (2b, 2d, 2e, 7a–7h)

**P-K01 · Loại 1 · Cài gói "bản sao / bản gốc" theo đơn vị, trái ADR 0012**
- Bằng chứng:
  - ADR 0012:6 (accepted), KH:192: "Mỗi gói chỉ cài một lần cho cả hệ thống".
  - Ngược lại: 7f:7 cho quản trị đơn vị "cài cho đơn vị mình khi gói ở tầng Chia sẻ có mời … hoặc ở tầng Toàn công ty"; KH:607 "quản trị đơn vị được mời đồng ý cài"; 7b:55 "Phòng Kỹ thuật (Đã cài 0.9.2 · 64 người)"; 2d:111–112 "Đơn vị khác cài bản sao, không sửa được bản gốc"; FeatureStore.jsx:59, :61; StoreInstall.jsx:224 "Bản gốc · 18 người".
  - Hệ quả: 7c:64 và NT-7c-03 giữ "đối tượng gốc của Phòng Tổng hợp không đổi", nên không rõ Phòng Tổng hợp dùng gói hay dùng đối tượng gốc; 7a:32 vẫn đếm Phòng Tổng hợp trong "2 đơn vị · 76 người"; 2b:48 ghi Đăng ký xe công tác "Chưa cài" còn 7f:29 ghi "Đang dùng ở: Văn phòng Công ty".
- Đề nghị:
  - Thêm sau KH:609: "Ở mọi tầng, mỗi gói chỉ có một lần cài cho cả hệ thống (ADR 0012). Phát hành ở tầng Trong đơn vị tạo lần cài đó, chỉ giao được cho đơn vị chủ gói và đơn vị con. Ở Chia sẻ có mời, giao thêm được cho đơn vị đã nhận lời mời; quản trị đơn vị đó cấp quyền gói xin cho đơn vị mình. Lên Toàn công ty thì quản trị hệ thống cấp quyền cho toàn hệ thống."
  - Thêm cột "đơn vị (trống = toàn hệ thống)" vào `pack_install_grants` (KH:313).
  - Bỏ "hoặc ở tầng Toàn công ty" ở 7f:7; bỏ mọi chữ "bản gốc / bản sao" ở 2d:111–112, FeatureStore.jsx:59, :61, StoreInstall.jsx:224.
  - Thêm vào 7c bước "chuyển Phòng Tổng hợp sang dùng gói": đối tượng gốc tắt; chốt 412 dòng thật chuyển vào bảng của gói hay ở lại; sửa NT-7c-03 theo.

**P-K02 · Loại 1 · Bản lớn dùng "bước chuyển dữ liệu" một chiều, trái ADR 0012 (mở rộng → song song → thu gọn, cầu nối hai chiều)**
- Bằng chứng: ADR 0012:27–33 (accepted), KH:213–216, :655, GLOSSARY:176–181 (tránh chữ "migration"). Ngược lại: 7b:48 "Bước chuyển dữ liệu: Ghép Món theo tên vào Thực đơn. 3 dòng không khớp để trống" (chỉ một chiều); 7b:81, NT-7b-02, NT-G9-04, KH:619, :645, §5 KH:311 đều dùng "bước chuyển dữ liệu"; MakerStudio.jsx:149 `migrations: map_by_name(...)`; phiếu 12 mục ở 7d:18–36 không có mục cầu nối; StoreReview.jsx:96 "Xóa trường Ghi chú bếp: dữ liệu cũ … còn trong ảnh chụp" (xóa cột ngay lúc cập nhật, trong khi ADR chỉ xóa ở bước thu gọn). Số vênh: StoreReview.jsx:95 "40/40 dòng khớp" so với 7b:48 "3 dòng không khớp".
- Đề nghị:
  - Đổi "bước chuyển dữ liệu" thành "cầu nối dữ liệu" ở 7b:48, 7b:81, NT-7b-02, NT-G9-04, KH:619, KH:645, KH:311.
  - 7b:48 ghi cả hai chiều: "Văn bản → Liên kết: ghép theo tên, 3 dòng không khớp để trống. Liên kết → Văn bản: lấy tên món."
  - Thêm mục kiểm "Cầu nối dữ liệu chạy đạt hai chiều trên 40 dòng mẫu" vào 7d; phiếu thành 13 mục (12 đạt, 1 cảnh báo); đổi số ở 7b:53, 7d:17–18, 7e:41, MakerSubmit.jsx:37, StoreReview.jsx:56.
  - StoreReview.jsx:96 thành "Cột Ghi chú bếp giữ tới bước thu gọn"; thống nhất 3 dòng không khớp.

**P-K03 · Loại 1 · Tự duyệt có thể đưa gói lên tầng Toàn công ty lần đầu mà không ai duyệt**
- Bằng chứng: 7d:79–84 và KH:642 chỉ có bốn điều kiện tự duyệt, không có "bản trước đã qua duyệt kho ở tầng này". Ví dụ Sổ trực lễ tân 0.2.0 ở tầng Nháp (7a:40) ra một bản chỉ thêm trường rồi gửi Toàn công ty thì được tự duyệt. Bản vá không có trong quy tắc 7d, dù KH:228 cho bản vá tự duyệt và 7e:29 có ví dụ bản vá.
- Đề nghị: thêm vào 7d:79–84 và KH:642 điều kiện thứ năm "bản trước của gói đã qua duyệt kho ở tầng đang gửi hoặc cao hơn"; đổi "bản cập nhật nhỏ" thành "bản vá và bản nhỏ"; thêm nghiệm thu "Sổ trực lễ tân 0.3.0 chỉ thêm trường, gửi lần đầu lên Toàn công ty: không tự duyệt, có lượt ở 7e".

**P-K04 · Loại 1 · Tầng Trong đơn vị và Chia sẻ có mời phát hành bản lớn, bản thêm quyền mà không qua duyệt kho (phụ thuộc ADR 0011)**
- Bằng chứng: ADR 0011:14 "Bản cập nhật xin thêm quyền thì phải duyệt kho" (không giới hạn tầng); KH:230 bản lớn "Duyệt kho". Ngược lại 7d:57–58, :73: ở hai tầng này "Không cần duyệt kho", "Phát hành ngay"; MakerSubmit.jsx:342 cho Phòng Kỹ thuật nhận 1.0.0 (bản lớn, thêm quyền Zalo).
- Đề nghị: thêm vào KH sau :609 và ADR 0011:14: "Duyệt kho cho bản thêm quyền hay bản lớn chỉ áp khi phát hành ở tầng Toàn công ty trở lên. Ở Trong đơn vị và Chia sẻ có mời, phần dùng quyền mới tắt cho tới khi quản trị đơn vị dùng gói cấp quyền." Ghi chú cột "Duyệt" ở KH:226: "(từ tầng Toàn công ty)".

**P-K05 · Loại 1 · Người duyệt "chủ dữ liệu": kế hoạch và 7d nói khác, và chưa ai là chủ dữ liệu**
- Bằng chứng: KH:640 "chủ dữ liệu khi gói đọc bảng lõi hay bảng nhạy cảm"; 7d:86 "khi gói đọc bảng lõi nhạy cảm hay bảng nhạy cảm". Đăng ký suất ăn đọc bảng lõi Tài khoản (7b:31) nên theo KH phải có chủ dữ liệu, nhưng 7d:52–56, 7e:37–39 không có; Sổ tài sản, Bình chọn, Theo dõi đào tạo cũng vậy (StoreReview.jsx:113, :133, :152). Không nơi nào nói ai là chủ dữ liệu của một bảng lõi.
- Đề nghị: KH:640 thành "khi gói đọc trường nhạy cảm của bảng lõi hay bảng nhạy cảm" (khớp 7d:86); thêm "Chủ dữ liệu" vào GLOSSARY và cấu hình chủ dữ liệu cho từng bảng lõi vào §5 G9; thêm nghiệm thu "gói đọc trường nhạy cảm của bảng lõi Nhân sự có người duyệt Chủ dữ liệu; Đăng ký suất ăn (chỉ đọc tên, đơn vị) thì không".

**P-K06 · Loại 1 · Lượt "Bị chặn bởi kiểm tự động" vẫn vào hàng chờ, dù 7d không cho gửi khi phiếu có lỗi**
- Bằng chứng: 7d:77 và NT-7d-01 "không gửi được"; nhưng 7e:26, StoreReview.jsx:109–112 có phiếu lỗi lúc 02/12 16:38 mà gói vẫn gửi lúc 16:40; PackManage.jsx:236–237 và NT-2d-14 cũng có lượt này. Câu lỗi "gọi một địa chỉ không có trong danh sách máy chủ đã khai" (StoreReview.jsx:112, PackManage.jsx:237, 2d:109) ngụ ý nhập được địa chỉ tùy ý (§2.5).
- Đề nghị: thêm vào 7d sau :77: "Gửi duyệt chạy lại phiếu ở máy chủ; có lỗi (ví dụ máy chủ bị gỡ khỏi cấu hình giữa hai lần kiểm) thì lượt vẫn được tạo ở trạng thái 'Bị chặn bởi kiểm tự động'." Đổi câu lỗi ở ba chỗ thành "gọi mã máy chủ `<mã>` không còn trong danh sách máy chủ đã khai".

**P-K07 · Loại 1, 4 · Trang gói 7f mở cho mọi người dùng nhưng chỉ có đường vào dành cho quản trị**
- Bằng chứng: 7f:8 "mọi người dùng: xem trang gói, hỏi đáp, báo lỗi"; 7a:72 bấm số phản hồi thì mở 7f. Nhưng 7f:9 chỉ vào từ 2b, 2d, mà người không phải quản trị không mở được hai màn này (2b:6, 2d:9, NT-2b-13).
- Đề nghị: thêm vào 7f:9 đường vào từ 7a, 7g và mục "Về gói này" trên trang của gói; ghi rõ người dùng mở được trang gói của gói đã giao cho đơn vị mình hoặc gói ở tầng Toàn công ty, nút "Cài gói" chỉ hiện với quản trị hệ thống; thêm nghiệm thu "Phạm Thu Hà mở thẻ Hỏi đáp của Đăng ký suất ăn từ 7a, không thấy nút Cài".

**P-K08 · Loại 2 · Số quyền gói xin: 5 ở 7b–7e, 4 ở 7f**
- Bằng chứng: 7b:30–35, 7d:25, 7e:42 "5 quyền" (tính cả tên bí mật `zalo_bep_token`); 7c:59 "Quyền gói xin: 4 (… tên bí mật)"; nhưng 7f:57, :81 "Cài và cấp 3/4 quyền", "cấp n/4", StoreInstall.jsx:57–60 có 4 quyền, bí mật là ô chọn gắn với quyền Zalo.
- Đề nghị (chọn một): (a) tên bí mật là phần của quyền dùng nó, không đếm riêng: gộp 7b:33–34, 7c:59 thành "3 … quyền thứ 4", 7d:25 "4 quyền", 7e:42 "4 dòng", gộp StoreReview.jsx:88–89 và :173–174; (b) đổi 7f:57, :81 thành "3/5", "n/5". Đề nghị (a).

**P-K09 · Loại 2 · Ví dụ đóng gói ở 7c vênh với lịch sử gói ở 7b, 7d, 7e; NT-G9-01 không có bộ dữ liệu thống nhất**
- Bằng chứng: 7c:35–36 phát hiện bước Gửi Zalo, `zalo_bep_token`, tham số "Số Zalo của bếp"; 7c:20 thêm Thực đơn; 7c:23 chọn Trang Thực đơn tuần. Nhưng theo 7b:47, 7e:43–48 Zalo, liên kết Món → Thực đơn và trang Thực đơn tuần mới có ở 1.0.0 (so với 0.9.2). MakerPackage.jsx:57, :121 đặt 7c sau khi gói đã tồn tại mà bảng Suất ăn không mang chip "Thuộc gói". "Tạo gói nháp" dẫn sang 7b đang ở "Nháp 1.0.0 · Đang chạy 0.9.2".
- Đề nghị: thêm vào 7c sau :9: "Ví dụ của màn là bộ dữ liệu kiểm riêng cho NT-7c-01..03: Phòng Tổng hợp có các đối tượng ở bước 1 và chưa có gói Đăng ký suất ăn; không nối với lịch sử 0.9.x ở 7b. Bản đầu của gói mới là 0.1.0." Ghi ở KH:669 rằng NT-G9-01 dùng bộ dữ liệu của 7c, các số phiên bản chỉ là ví dụ. (Cách khác: lùi 7c về 22/10, bỏ hai dòng Zalo ở 7c:35–36, bỏ Thực đơn tuần; NT-7c-01 thành "7 mục".)

**P-K10 · Loại 2 · Nội dung gói Theo dõi chấm công vênh giữa 2b/2d và 7a/7c/7g**
- Bằng chứng: FeatureStore.jsx:59, PackManage.jsx:88–89: gói chỉ có "2 trang, 1 tiện ích", Chấm công là "Cần nguồn". Nhưng 7a:38, 7g:41, :47 có luồng Nhắc chấm công 2.520 lượt mỗi tuần; 7c:25, MakerPackage.jsx:59 ghi "Bảng Chấm công … Thuộc gói Theo dõi chấm công"; 7c:39 đề nghị thêm gói này vào "Gói cần".
- Đề nghị: sửa FeatureStore.jsx:59, PackManage.jsx:89 thành "1 bảng (Chấm công, đồng bộ từ `hrm_csdl`) · 2 trang · 1 tiện ích · 1 luồng (Nhắc chấm công)", "Nguồn cần có" chỉ còn Nhân sự.

**P-K11 · Loại 5, 2 · Thẻ "Chờ duyệt" của 2d (G7) chứa duyệt kho và kiểm tự động của G9, và vênh phiếu 7d**
- Bằng chứng: KH:512 "G7 chỉ làm nhập và xuất gói bằng tệp; … kiểm tự động và duyệt kho làm ở G9"; `pack_check_runs` ở G9 (KH:314); 7e:4 "mở rộng thẻ Chờ duyệt của 2d". Ngược lại 2d:4 "duyệt gói đơn vị gửi", 2d:8 "gửi gói tự làm lên để duyệt", 2d:109 danh sách kiểm tự động 5 mục (khác tên 12 mục của 7d), NT-2d-14 (G7, liên quan chỉ ["G7"]) trùng NT-G9-02. PackManage.jsx:235 cho Đăng ký suất ăn "Không có bước gọi HTTP", trong khi 7d:22 ghi "1 máy chủ: zalo_gateway"; "12 dòng mẫu" so với 40 dòng ở 7d. Mục "Dữ liệu mẫu không có thông tin cá nhân" (2d:109, PackManage.jsx:240–241) không có trong KH:632–637 và 7d. Đồng thời KH:514 và §5 KH:296 cho G7 thẻ "Chờ duyệt" và `pack_reviews` "duyệt mẫu", và NT-G7-15 cập nhật bản lớn ở G7 mà KH:230 đòi duyệt kho.
- Đề nghị: ghi ở 2d: "G7: hàng chờ chỉ gồm gói nhập từ tệp (kể cả bản lớn của gói chính thức); quản trị hệ thống Duyệt hoặc Trả lại kèm lý do; G7 kiểm bốn luật D3 khi nhập. Từ G9, thẻ hiện phiếu `pack_check_runs` của 7d." Bỏ "gửi gói tự làm lên để duyệt" ở 2d:8. Thêm G9 vào 2d:4 và hoãn NT-2d-14 sang G9 (tách vế "trả lại không có lý do thì không gửi được" thành một mã G7). Sửa PackManage.jsx:235 theo 7d:18–36. Chốt mục "Dữ liệu mẫu không có thông tin cá nhân": thêm vào KH:634 và 7d, hoặc bỏ ở 2d.

**P-K12 · Loại 1 · 2b chưa theo ADR 0012 (phiên bản theo đơn vị, làm ở G7)**
- Bằng chứng: 2b:66, :78 mô tả cập nhật là đổi bản một lần ("hai gói cập nhật cùng lúc"); NT-2b-02 "sau khi xác nhận cả hai ở 1.1.0", trong khi NT-2d-05 "đơn vị nào nâng Hồi tố thì Giao việc của đơn vị đó lên 1.1.0 trước"; NT-2b-09 "khôi phục được bản cũ" (GLOSSARY:189–193: đó là "hạ bản"; "khôi phục" là lấy từ ảnh chụp); 2b:4 không nhắc mục 4.8, ADR 0012, dù KH:525–530 đặt chúng ở G7. 2b:40, :42 thiếu "Đang triển khai 2.4.0" của Nghỉ phép và "2.0.0 hiện hành · 1.2.0 cũ" của Đặt phòng họp, trái 2d:129.
- Đề nghị: 2b:4 thêm "mục 4.8, ADR 0012"; 2b:66, :78: "Cập nhật lên x" mở hộp "Triển khai <gói> <x>" của 2d (2d:58); NT-2b-02 thành "… hộp nêu nâng kèm Giao việc 1.0.2 → 1.1.0; đơn vị nào lên Hồi tố 1.1.0 thì Giao việc của đơn vị đó ở 1.1.0; Hủy thì không gói nào đổi"; NT-2b-09 thành "Cập nhật Lịch công tác 1.3.0: có ảnh chụp trước; trang đơn vị đã sửa giữ nguyên; hạ một đơn vị về 1.2.0 thì dữ liệu nhập ở 1.3.0 còn"; thêm hai trạng thái vào 2b:40, :42.

**P-K13 · Loại 5, 1 · "Theo đợt" (G9) đang là mặc định trong 2d (G7); G7 chưa định mặc định cho bản nhỏ**
- Bằng chứng: KH:530 "'Theo đợt' làm ở G9"; `pack_rollouts` ở G9 (KH:318). Nhưng 2d:88 "'Theo đợt' (mặc định cho bản nhỏ…)", PackManage.jsx:209, :505; NT-2d-06 "Triển khai Dự án 1.1.0 theo đợt…" (G7, liên quan chỉ ["G7"]). KH:229 và ADR 0012:46 cho bản nhỏ mặc định Theo đợt; ADR 0012:45 cho "Tự động ban đêm" với "bản vá, bản nhỏ được tự duyệt" — mà tự duyệt cũng ở G9.
- Đề nghị: thêm vào KH:530 và 2d:88: "Ở G7 (chưa có duyệt kho, tự duyệt, Theo đợt): mọi bản do quản trị hệ thống nhập bằng tệp và duyệt; bản vá và bản nhỏ mặc định Tự động ban đêm, bản lớn Đơn vị chọn ngày." Viết lại NT-2d-06: "Nâng Phòng Tổng hợp và Phòng PTPM lên Dự án 1.1.0 ở cột Phiên bản: hai phòng ở 1.1.0, đơn vị khác vẫn 1.0.0; người đang mở trang Dự án không bị tải lại."

**P-K14 · Loại 4, 5 · "Đơn vị chọn ngày" (G7) không có thao tác, chỗ lưu và nghiệm thu; hạn chuyển 30 ngày không có NT**
- Bằng chứng: ADR 0012:47, KH:879 giao chọn ngày cho quản trị đơn vị; 2d:28 hiện "Hẹn nâng 15/12" (PackManage.jsx:181), 7h:93 "Đã hẹn ngày 6". Không màn nào có thao tác chọn ngày; `pack_assignments` (KH:305) không có cột ngày hẹn; `pack_rollouts` ở G9. Không mã G7 nào kiểm hết hạn chuyển thì tự nâng ngoài giờ (ADR 0012:23) hay chặn thu gọn khi còn đơn vị ở bản cũ (NT-7h-05 ở G9). Nút "Mở triển khai" ở 2d:25, :30 dẫn sang 7h (G9).
- Đề nghị: thêm vào bảng Thao tác 2d "Chọn ngày nâng | Quản trị đơn vị (đơn vị mình và đơn vị con), quản trị hệ thống | ngày trong hạn chuyển; đổi bản trong khung 20:00–06:00; ghi `pack_version_changes` lý do 'đơn vị chọn'"; §5: thêm cột "ngày hẹn nâng" vào `pack_assignments`, chuyển `pack_rollouts` sang G7 (cách triển khai, hạn chuyển, trạng thái; các đợt và ngưỡng thêm ở G9); thêm NT-2d-17 (G7): "Đặt phòng họp 1.2.0 → 2.0.0, hạn 31/12: Phòng Kế toán hẹn 10/12; `app_clock` tới 10/12 20:00 thì Phòng Kế toán ở 2.0.0; đêm 31/12 các đơn vị chưa chọn được nâng; Thu gọn không chạy khi còn đơn vị ở 1.2.0"; nút "Mở triển khai" chỉ hiện từ G9.

**P-K15 · Loại 1 · Đơn vị con trong đợt triển khai: hai màn làm hai cách**
- Bằng chứng: Nghỉ phép (7h:47, :77): Tổ Lễ tân, Tổ Văn thư – Lưu trữ kế thừa Phòng Tổng hợp, lên cùng đợt 1. Dự án (2d:30, PackManage.jsx:188): Tổ Lễ tân "Giữ ở 1.0.0 khi Phòng Tổng hợp lên 1.1.0; nâng ở đợt 3". ADR 0012:19, GLOSSARY:167 chỉ nói đơn vị con kế thừa trừ khi đặt riêng; NT-2d-06 dựa vào cách thứ hai.
- Đề nghị: thêm sau KH:234 "Đợt chứa đơn vị cha thì đơn vị con chưa đặt riêng bản đi cùng đợt"; sửa 2d:30, PackManage.jsx:188 cho Tổ Lễ tân lên ở đợt 1; cập nhật số đơn vị đợt 1 của Dự án ở 7h:30, :82, 7g:57 (2 → 3).

**P-K16 · Loại 1 · "Nhóm dùng thử" là danh sách người, nhưng 7h dùng cho đơn vị; Dự án đợt 1 thiếu đơn vị chủ gói**
- Bằng chứng: GLOSSARY:171, ADR 0012:21, KH:197, `pack_pilot_members` (KH:306) định nghĩa nhóm dùng thử là người. 7h:47, :82 (PackRollout.jsx:91, :147) ghi "Đợt 1 · Nhóm dùng thử: Phòng CNTT, Phòng Tổng hợp… 4 đơn vị". KH:233 cho đợt 1 có đơn vị chủ gói; Dự án có chủ gói Phòng CNTT nhưng Phòng CNTT nằm ở đợt 2 (7h:82). Không màn nào sửa `pack_pilot_members`.
- Đề nghị: đổi nhãn đợt 1 thành "Đợt 1 · Đơn vị chủ gói và đơn vị thử"; thêm vào 7h "Nhóm dùng thử (n người) dùng bản mới từ lúc bắt đầu, trước đợt 1"; đưa Phòng CNTT vào đợt 1 của Dự án (hoặc ghi "chủ gói đặt đợt khác mặc định"); nêu màn sửa nhóm dùng thử (đề nghị 7h).

**P-K17 · Loại 1 · Nâng kèm gói cần trong lúc triển khai: ba cách khác nhau**
- Bằng chứng: 7h:134 đơn vị chưa đủ gói cần thì "đứng ngoài đợt… đề nghị nâng kèm"; 2d:59, :94, NT-2d-05: đơn vị nâng Hồi tố thì tự nâng kèm Giao việc trước, nhưng mockup tạo lần triển khai Giao việc cho cả 37 đơn vị (2d:91 "0/37 đơn vị", PackManage.jsx:508–510); NT-2b-02 "cả hai ở 1.1.0" (cả công ty); KH:238 "đề nghị nâng kèm cho đơn vị đó".
- Đề nghị: chốt "Triển khai một gói chỉ nâng gói cần ở chính đơn vị nâng gói đó, ngay trước gói đó, trong cùng khung đêm; gói cần đã có hai bản thì không nâng kèm được, hộp báo lỗi". Sửa 2d:91 ("0/3 đơn vị dùng Hồi tố"), 7h:134 ("được nâng kèm trong cùng đợt"), NT-2b-02.

**P-K18 · Loại 2, 1 · 2e ghi Dự án 2.1.0, các màn khác ghi 1.0.0 → 1.1.0; mục menu mới không theo bản đơn vị ghim**
- Bằng chứng: 2e:24, NT-2e-08, MenuConfig.jsx:449 "2.1.0"; 2d, 7g, 7h "1.0.0 → 1.1.0"; thay đổi của 1.1.0 ở 7h:82 không có mục menu. KH:198 lắp menu theo bản đơn vị ghim, nhưng mockup 2e cho Trần Minh Quân (Phòng CNTT, còn 1.0.0) thấy mục "Mới".
- Đề nghị: đổi "2.1.0" thành "1.1.0" ở 2e:24, NT-2e-08, MenuConfig.jsx:449; thêm "Thêm mục menu Việc chi tiết của tôi, Tiến độ dự án" vào 7h:82; thêm vào 2e:105 "Mục của bản mới chỉ hiện ở đơn vị ghim bản đó"; thêm vào NT-2e-08 "Phòng Tổng hợp (1.1.0) thấy hai mục Mới; Phòng CNTT (1.0.0) không thấy".

**P-K19 · Loại 1, 2 · Chưa có quy tắc khi nào bản mới thành "Hiện hành", nên hạn chuyển tính khác nhau**
- Bằng chứng: ADR 0012:23 hạn chuyển tính từ lúc bản mới thành hiện hành. Đặt phòng họp: 7h:84 "bắt đầu 28/11", 7h:98 "01/12 00:00 2.0.0 thành bản hiện hành" (không giải thích); hộp triển khai 2d (PackManage.jsx:508) bắt đầu 05/12 thì hạn 04/01/2027 (hiện hành ngay); Theo đợt: hiện hành khi xong đợt 3 (7h:68).
- Đề nghị: thêm sau KH:245 và vào Quy tắc 7h: "Đơn vị chọn ngày: hiện hành lúc bắt đầu triển khai; Theo đợt: khi xong đợt cuối; Tự động ban đêm: khi xong đêm chuyển." Sửa mẫu Đặt phòng họp cho khớp.

### 1.4. Bộ Giao việc (hàng 5–6)

**P-V01 · Loại 1, 2 · Sơ đồ trạng thái mẫu của Giao việc không qua được kiểm tra của chính nó; nghĩa của "Nháp" không thống nhất**
- Bằng chứng: GvWorkflow.jsx:103–120: mũi tên "Gửi đề xuất" đi từ Nháp, không có mũi tên Dòng mới → Chờ duyệt, nên Nháp và Chờ duyệt không đến được từ Dòng mới; thế mà 5c:29 vẫn ghi "✓ Trạng thái nào cũng đến được", còn 5c:69 và NT-5c-13 nói lỗi này chặn lưu. Nháp là "chờ gửi lại" (GvWorkflow.jsx:95) hay là bản Lãnh đạo "Lưu nháp" rồi "Giao việc" (GvProcesses.jsx:89–93).
- Đề nghị: ghi vào 5c một bảng mũi tên đầy đủ làm nguồn sự thật, có "Gửi đề xuất: Dòng mới → Chờ duyệt (Chuyên viên)" và "Gửi lại: Nháp → Chờ duyệt"; chốt Lãnh đạo có "Lưu nháp" khi giao việc không (có thì thêm hai mũi tên vào 5c; không thì bỏ ở GvProcesses.jsx:89–93).

**P-V02 · Loại 1 · Hủy việc: "không có luồng" mâu thuẫn với luồng "Báo hủy"; người được hủy vênh**
- Bằng chứng: NT-5c-06 (5c:109) "không có luồng nào chạy cho việc này", GvWorkflow.jsx:118 "Luồng chạy sau: Không"; nhưng 5d:49 có luồng "Báo hủy" khi Trạng thái → Đã hủy, 5g:41, GvProcesses.jsx:147–153, NT-5d-12 đều đếm luồng này. Người hủy: "Lãnh đạo" (5c:19, :79), "Lãnh đạo phòng" (GvWorkflow.jsx:118), "Người giao" (5e:80 `user() = field('Người giao')`, 5g:64).
- Đề nghị: NT-5c-06 thành "… người gửi nhận thông báo; việc đóng hồ sơ do lõi làm; chỉ luồng Báo hủy chạy (báo Chủ trì, Phối hợp)"; GvWorkflow.jsx:118 thành "Luồng chạy sau: Báo hủy"; thống nhất người hủy là "Người giao" ở 5c:19, :79, và ghi Người giao của việc tạo từ đề xuất là người duyệt đề xuất.

**P-V03 · Loại 1, 2 · "Hoàn thành lúc" định nghĩa vênh, làm sai số ngày trễ**
- Bằng chứng: GvWorkflow.jsx:116, :134 "Hoàn thành lúc = lúc duyệt", GvAutomation.jsx:245 `get('Hồ sơ.Duyệt lúc')`, NT-5c-01, NT-6b-04 (GV-0133 báo 03/12, duyệt 04/12, Hoàn thành lúc 04/12). Nhưng GV-0129 ở GvData.jsx có Hoàn thành lúc 28/11 mà 5b:76 ghi "Đã duyệt 29/11 · xong sau hạn 3 ngày" (Hạn 25/11): theo định nghĩa trên phải trễ 4, trái NT-5b-01 "Trễ = 3". Hồi tố: "= ngày khai" (GvWorkflow.jsx:152) hay "= ngày kết thúc đã khai" (GvProcesses.jsx:173, 6a:45).
- Đề nghị: ghi vào Dữ liệu của 5b "Hoàn thành lúc = thời điểm người duyệt bấm Duyệt hồ sơ Hoàn thành; với hồi tố = ngày kết thúc đã khai"; đổi "Đã duyệt 29/11" ở 5b:76 thành "Đã duyệt 28/11"; sửa GvWorkflow.jsx:152.

**P-V04 · Loại 1, 2 · "Hoàn thành muộn (vẫn đếm là quá hạn)" không khớp số đối soát**
- Bằng chứng: 5b:62; nếu đếm vậy thì thẻ Quá hạn của Phòng Tổng hợp ≥ 3 (cộng GV-0129). Mọi chỗ khác cho 2 và đếm riêng: KH:835 "46 / 31 / 11 / 3 / 2", NT-5e-01, NT-5a-12, GvData.jsx:215 "Quá hạn 2 · Hoàn thành muộn 1", GvInterface.jsx:114.
- Đề nghị: xóa "(vẫn đếm là quá hạn)" ở 5b:62; thêm vào Dữ liệu của 5e "Thẻ Quá hạn chỉ đếm Tình trạng = Quá hạn; Hoàn thành muộn chỉ tính vào tỉ lệ hoàn thành đúng hạn".

**P-V05 · Loại 4, 2 · 12 loại hồ sơ nhưng chỉ 9 hàng chờ; hồ sơ đang chờ HS-2026-0415 không nằm trong hàng chờ nào; số loại đếm khác nhau**
- Bằng chứng: KH:797 có 12 loại; hàng chờ có 9 (5c:37, 6b:19, :48, KH:847). Không có hàng chờ cho Gia hạn dự án, Nghiệm thu dự án (`du_an`, KH:844), Bàn giao khi chuyển phòng (`giao_viec`). HS-2026-0415 (Gia hạn dự án DA-07) "đang chờ" Nguyễn Văn An (5d:59, 5g:70, 6c:88, GvAutomation.jsx:263) nhưng tổng hàng chờ 1+0+1+1+1+2+0+3+0 = 9 và huy hiệu 9 (NT-5c-09, NT-6b-01, nav.js) không tính nó. 5c:5 và 6b:5 nói `giao_viec` có 4 loại (KH:841: 5); GvPack.jsx:146 "duyệt 8 loại", GvPack.jsx:164 "Hồ sơ (6 loại)" trong khi 5a:50 kể 5; 5e:29, GvInterface.jsx:76 có 8 thẻ, thiếu Hồi tố.
- Đề nghị: ghi vào 5c bảng đủ 12 loại, mỗi loại kèm hàng chờ (thêm hàng "Dự án khác" cho Gia hạn dự án, Nghiệm thu dự án và hàng "Bàn giao"); chốt HS-2026-0415 có trong dữ liệu gốc hay không (có thì huy hiệu và tổng là 10, sửa NT-5c-09, NT-6b-01, nav.js; không thì bỏ "đang chờ" ở 5d:59, 5g:70); thêm thẻ Hồi tố vào 5e:5–10, :29; sửa 5c:5, 6b:5 thành "5 loại (4 loại hiện trên màn)", GvPack.jsx:146, :164.

**P-V06 · Loại 1 · Người duyệt Đề xuất công việc được sửa trường nào: mỗi nơi một danh sách**
- Bằng chứng: 5c:74 "Bắt đầu, Hạn, Chủ trì, Phối hợp"; 6b:35, :39 "Ưu tiên, Hạn, Thành viên, tỷ lệ KNL"; GvApprovals.jsx:211–213 Ưu tiên, Hạn, Phối hợp, KNL04; GvWorkflow.jsx:110 không có Bắt đầu; GvProcesses.jsx:106 "loại việc, thành viên, tỷ lệ KNL, hạn". NT-6b-03 đổi Ưu tiên, trường mà 5c không cho. Người duyệt lấy theo đơn vị của dòng (GvWorkflow.jsx:124) hay đơn vị người gửi (GvProcesses.jsx:106). Điều chỉnh: người duyệt không sửa được (GvWorkflow.jsx:124) hay được (GvProcesses.jsx:114, :119).
- Đề nghị: chốt một danh sách ở 5c:74 và 6b:35 (đề nghị "Bắt đầu, Hạn, Ưu tiên, Chủ trì, Phối hợp, tỷ lệ KNL"); chốt người duyệt theo đơn vị của dòng; lấy 5c làm nguồn sự thật cho mọi quy tắc quy trình và thêm vào 5g "Quy tắc chép từ 5c; vênh thì theo 5c". Thêm NT-6b-13 "sửa Tên công việc qua API khi duyệt bị từ chối".

**P-V07 · Loại 1 · Hồ sơ K có trạng thái riêng trên bảng và có "Đã từ chối", trái ADR 0003 và 6b**
- Bằng chứng: 5f:43, 5d:63: bảng Hồ sơ K chỉ nhận dòng do "Áp kết quả Duyệt K" ghi sau khi duyệt; 5f:89 dùng Nháp, Chờ duyệt, Đã duyệt, Đã trả lại. Nhưng 6e:36, GvEvaluation.jsx:189 cho bảng Hồ sơ K tự có trạng thái "Nháp, Chờ duyệt, Đã ghi nhận, Đã trả lại, Đã từ chối". "Từ chối" trái 6b:65 "Quyết định chỉ có Duyệt hoặc Trả lại".
- Đề nghị: trạng thái hồ sơ K là trạng thái của lõi; bảng Hồ sơ K chỉ giữ dòng điểm đã duyệt; bỏ "Đã từ chối", đổi "Đã ghi nhận" thành "Đã duyệt" ở 6e:36, :37, GvEvaluation.jsx:189.

**P-V08 · Loại 1 · Khóa chống trùng hồ sơ K khác nhau giữa 5f và 6e**
- Bằng chứng: 5f:77, NT-5f-07 "mỗi người chỉ nhận một tiêu chí một lần trên mỗi công việc" (theo người nhận); 6e:72, NT-6e-06, GvEvaluation.jsx:417 "Không trùng Người lập + Công việc + Tiêu chí".
- Đề nghị: chọn khóa theo người nhận (K phòng có người nhận "Cả phòng"); sửa 6e:72, NT-6e-06, GvEvaluation.jsx:417.

**P-V09 · Loại 1, 2 · "Đóng kỳ" K có hai quy tắc; hai trang cùng nhận là "Điểm K tháng"**
- Bằng chứng: 5f:62 "Đóng kỳ → Kỳ thành Đã đóng", không lý do, không điều kiện; 6e:67–68 phải có lý do và không còn hồ sơ chờ. NT-5f-12 "sau Đóng kỳ Tháng 11/2026, không lập và không duyệt thêm" dùng đúng dữ liệu mà NT-6e-01 nói Đóng kỳ bị chặn (còn 3 hồ sơ chờ). Mục menu "Điểm K tháng" trỏ GvReportK (GvEvaluation.jsx:43) trong khi 6e:10 cũng nhận là đường vào; KH:845 chỉ có một "trang Điểm K".
- Đề nghị: nút Đóng kỳ ở 5f mở cùng hộp thoại của 6e; NT-5f-12 thành "duyệt hoặc trả lại hết 3 hồ sơ; Đóng kỳ có lý do; sau đó API lập hoặc gửi hồ sơ K của Tháng 11/2026 bị chặn"; ghi rõ phần Điểm K ở 6e là thẻ con của trang 5f, hoặc là mục menu riêng "Kỳ K".

**P-V10 · Loại 2 · Điểm ròng của phòng theo tháng vênh giữa 5f và 6e**
- Bằng chứng: 5f (GvReportK.jsx:85, :239; 5f:31) T6–T11: 9 / 11,5 / 10 / 12,5 / 13 / 14,5; 6e (GvEvaluation.jsx:135–146): 10,0 / 12,0 / 14,5 / 16,0 / 13,5 / 14,5.
- Đề nghị: lấy số của 6e; sửa GvReportK.jsx:85, :239 và 5f:31 thành "tháng 10: +13,5", ghi đủ 6 giá trị vào 5f.

**P-V11 · Loại 4 · Điều chỉnh dự án đã duyệt không có thao tác, trạng thái hay nghiệm thu**
- Bằng chứng: KH:844 "điều chỉnh dự án là gửi lại Đề nghị dự án thành bản điều chỉnh (có so sánh bản trước)"; 6d không có thao tác hay mã nào cho việc này; 6c:109 vẫn ghi "Cần chốt"; gửi lại hồ sơ đã duyệt vướng khóa ở 6b:75, 6d:97.
- Đề nghị: thêm vào 6d thao tác "Đề nghị điều chỉnh": tạo hồ sơ Đề nghị dự án mới gắn DA-07, điền sẵn bản hiện hành, so sánh theo trường; "Áp kết quả…" sửa dòng DA-07, không tạo dòng mới. Thêm NT-6d-17; xóa 6c:109.

**P-V12 · Loại 1, 4 · "Phải nộp" báo cáo tuần có hai định nghĩa và dựa vào trường chưa có**
- Bằng chứng: 5f:68 "việc Đang thực hiện có yêu cầu báo cáo tuần" (trường này chỉ có ở GvReportK.jsx:218, không có ở 6a:150); 5f:40, 5d:39: dịch vụ "Việc chưa báo cáo tuần" = Đang thực hiện và ∑ = 0, không gồm Dự án, dù DA-09 nằm trong danh sách. 5c:26 có 11 việc Đang thực hiện nhưng Phải nộp là 9 (7 việc + 2 dự án). Trường "∑ Báo cáo tuần này" không trả lời được khi "Đổi tuần". GLOSSARY:222 "người … mình tham gia", dữ liệu mẫu chỉ Chủ trì viết. NT-5f-01, NT-5f-04 không tái lập được.
- Đề nghị: thêm trường "Yêu cầu báo cáo tuần (Có/Không)" cho Công việc và Dự án; định nghĩa Phải nộp = (Công việc hoặc Dự án Đang thực hiện, có yêu cầu) × Chủ trì × tuần, dịch vụ nhận tham số tuần; GLOSSARY:222 thành "Chủ trì viết"; NT-5f-04 ghi số cụ thể 7 / 5 / 3 / 2.

**P-V13 · Loại 1, 2 · Kết quả KNL và hệ số Pi: kế hoạch và ba màn mô tả ba nơi lưu**
- Bằng chứng: KH:846 "Kết quả kỳ KNL (hệ số Pi của từng người, luồng đóng kỳ ghi lại khi kỳ đóng)"; 6e:47, :79 "Hoàn tất ghi mức duyệt vào bảng Kết quả KNL", hiện cả khi kỳ chưa đóng (6e:87); 5d:64 "Áp kết quả phiếu KNL … Ghi Lịch sử KNL"; 6h:26, :47, :67 Pi nhập tay theo giai đoạn hiệu lực, theo (người, KNL); 6f:40 mỗi người một Pi (GvReports.jsx:174–177, :295, :311); 6f:81 nói "§11.4 chưa ghi" (sai).
- Đề nghị: chốt một bảng "Kết quả KNL" do "Áp kết quả phiếu KNL" ghi mức duyệt từng KNL; Pi nhập tay theo ngày hiệu lực ở bảng KNL cá nhân, theo người; sửa KH:846 ("Kết quả KNL (mức duyệt từng KNL); hệ số Pi nhập tay theo ngày hiệu lực ở KNL cá nhân") và 6e, 6f cho khớp; xóa 6f:81, 6e:96.

**P-V14 · Loại 1 · Kênh nhắc lưu ở hai chỗ**
- Bằng chứng: KH:842 (`nhac_han`: "cài đặt đơn vị: giờ nhắc, kênh"), 5a:29, :45, 5d:40, 6h:8, :35 coi kênh là cài đặt gói; KH:787, :853 "kênh thông báo của lõi, không thuộc gói nào", 6h:38 có tab lõi "Kênh gửi theo đơn vị"; 6h:137 tự ghi "cần chốt một chỗ lưu".
- Đề nghị: chốt kênh lưu ở lõi ("Kênh gửi theo đơn vị"); bỏ "kênh" khỏi cài đặt đơn vị của `nhac_han` ở KH:842, 5a:29, :45, 5d:5, :40, 6h:8, :35; luồng Nhắc hạn gửi "theo kênh của đơn vị"; xóa 6h:137.

**P-V15 · Loại 1 · Bật/tắt đẩy việc sang eOffice: kế hoạch nói là cài đặt gói, màn nói là tạm dừng luồng**
- Bằng chứng: KH:841 "Đẩy việc sang eOffice (… đơn vị bật hay tắt trong cài đặt gói)"; 5d:48, 5g:74 "Đơn vị không dùng eOffice thì tạm dừng luồng"; 5a:29, :45, 6h:8, :35 không có khóa cài đặt này.
- Đề nghị: thêm khóa "Đẩy việc sang eOffice (Có/Không)" của `giao_viec` vào 5a:29, :45, 6h:8, :35; thêm bước "chỉ tiếp tục khi `unit_setting('Đẩy việc sang eOffice') = Có`" vào 5d:48; bỏ "tạm dừng luồng" ở 5d:48, 5g:74; thêm nghiệm thu "đơn vị đặt Không thì việc sang Đang thực hiện mà không có lệnh gọi `eoffice_api`".

**P-V16 · Loại 2 · Giờ chụp tiến độ dự án: 06:00 hay 07:00 thứ Hai**
- Bằng chứng: 07:00 ở KH:844, 6c:24, :57, NT-6c-14, GvProjects.jsx:601; 06:00 ở 5d:61, GvAutomation.jsx:273–279, GvProcesses.jsx:220.
- Đề nghị: đổi thành 07:00 ở 5d:61, GvAutomation.jsx:273, :275, :279, GvProcesses.jsx:220; xóa 6c:110.

**P-V17 · Loại 1 · Phạm vi dòng không cho Giám đốc thấy mọi phòng**
- Bằng chứng: 5b:9 "Giám đốc: đọc mọi phòng"; 6c:10, :101 "theo cây đơn vị"; NT-6f-09 mong Giám đốc thấy cả Công ty Demo. Nhưng quy tắc ở 5b:78 và §4.5 bước 4 (KH:144) là "đơn vị người xem và cấp dưới qua `units.parent_id`", mà Trần Quốc Bảo thuộc Ban Giám đốc (CTD.BGD), ngang cấp các phòng (6f:44). Phụ thuộc: NT-5e-03, 5e:47, NT-6f-09.
- Đề nghị: thêm vào 5b:78, 6f:66, 6c:101: "Vai trò Giám đốc: phạm vi là cả cây từ đơn vị gốc (Công ty Demo)"; thêm nghiệm thu "Trần Quốc Bảo đọc được GV-0138 của Phòng Tổng hợp".

**P-V18 · Loại 2 · Số của Giám đốc ở 5e vênh với cây đơn vị ở 6f, và số dự án Phòng Tổng hợp vênh 6c**
- Bằng chứng: 5e:32, :47, GvInterface.jsx:134–145 "212 · toàn công ty", 6 quá hạn, "Dự án đang triển khai 7 · ở 4 phòng", chỉ 5 phòng (Kỹ thuật 54, Kinh doanh 41, Kế toán 38, An toàn 33). 6f (GvReports.jsx:189–209, NT-6f-09): 484 việc, 15 quá hạn, 26 dự án ở 10 đơn vị, 17 phòng (Kỹ thuật 44, Kinh doanh 52, Kế toán 33, An toàn 21). Phòng Tổng hợp: Dự án Tổng = 3 (GvReports.jsx:193), 6c có 4 dự án (DA-04, 07, 09, 11). 6f:44 "46 đã gồm hai tổ" nhưng bảng nhân sự chỉ có 4 người chủ trì đủ 46 việc (GvReports.jsx:165).
- Đề nghị: lấy cây và số ở 6f làm chuẩn (đưa vào P-C05); tính lại 5e:32, :47, GvInterface.jsx:134–145; ghi kỳ của Tổng hợp đơn vị (Năm 2026); ghi "Tổng dự án" có tính Chờ duyệt không (đổi 3 thành 4, hoặc ghi quy tắc loại trừ); ghi việc của tổ có thuộc số Phòng Tổng hợp không.

**P-V19 · Loại 4, 2 · Bảng Công việc thiếu những trường mà luồng và nghiệm thu dùng**
- Bằng chứng: 5b:31 kể 15 trường gốc; các màn dùng thêm Đã gửi eOffice (5d:42, :48, NT-5d-13), Yêu cầu điều chỉnh (5d:50, 6b:41), Phiên bản (5d:52, 6b:41), Đánh giá (5c:82, GvAutomation.jsx:245), Hồi tố (5d:65, 5g:66), Lý do hủy (5e:36), Mã eOffice (GvAutomation.jsx:204), Yêu cầu báo cáo tuần (P-V12), Người giao (P-V02). "21 trường" (5b:18, GvData.jsx:143) không cộng ra (15 + 2 mở rộng + 5 tính = 22). "Loại việc (4)" ở 5b:18, 6h:44 kể 5 trường.
- Đề nghị: thêm các trường trên vào 5b:31 kèm kiểu, đếm lại ở 5b:18, GvData.jsx:143; ghi danh sách trường của Loại việc và Phiên bản công việc.

**P-V20 · Loại 2 · Số luồng của `knl`, `du_an` không khớp tổng 25**
- Bằng chứng: KH:798 "25 luồng (… du_an 5, … mỗi gói còn lại 1)", nhưng KH:846 cho `knl` thêm "luồng đóng kỳ" ngoài Áp kết quả (thành 2); 6d:57 thêm luồng "Khởi động việc chi tiết" cho `du_an`, 6d:52 cần "Báo người được giao" cho Dự án. `giao_viec` 9 luồng mà KH:841 chỉ kể tên 2 luồng cộng 5 Áp kết quả. 5d:109 còn ghi "khoảng 20 luồng, khoảng 10 luồng Áp kết quả".
- Đề nghị: KH:846 đổi "luồng đóng kỳ ghi lại khi kỳ đóng" thành "thao tác Đóng kỳ của Lãnh đạo ghi lại" (giữ 25), hoặc đổi tổng ở KH:798, 5d:5, :16, NT-5d-12; liệt kê đủ tên 9 luồng của `giao_viec` ở KH:841; chốt hai luồng ở 6d:52, :57 có thuộc 5 luồng của `du_an` không; 5d:109 thành "25 luồng, 12 luồng Áp kết quả".

**P-V21 · Loại 1 · Ngưỡng cảnh báo: GLOSSARY nói "dưới", đặc tả dùng "≤"**
- Bằng chứng: GLOSSARY:218 "dưới mức đó công việc là Sắp hết thời lượng"; 5b:65, GvData.jsx:155, GvApprovals.jsx:217 dùng `<=`; 6c ghi "≤ 25%"; NT-5b-02 đòi GV-0141 còn đúng 25,00% vẫn là Sắp hết.
- Đề nghị: GLOSSARY:218 thành "bằng hoặc dưới mức đó".

**P-V22 · Loại 2 · Tài liệu của DA-07 vênh giữa 6c, 6g, 6d**
- Bằng chứng: 6c:40 "7 tệp", ngăn "Hồ sơ ban đầu / Khảo sát / Sản phẩm / Minh chứng" (GvProjects.jsx:232–240); 6g cho DA-07 84 tệp và 4 ngăn của khung "Hồ sơ công việc" (GvDocuments.jsx:86, :94, :207–214), tên tệp khác hẳn; 6c:55, 6d:33, NT-6d-12 ghi tệp vào ngăn "Hồ sơ ban đầu" mà khung 6g không có; 6c:55 "Tài liệu lọc Dự án = DA-07" nhưng bảng Tài liệu (6g:40) không có trường Dự án.
- Đề nghị: chọn một bộ ngăn cho thư mục dự án (thêm khung "Hồ sơ dự án" có ngăn "Hồ sơ ban đầu", hoặc đổi 6c, 6d sang ngăn của 6g); thẻ Tài liệu ở 6c đọc cùng dữ liệu với 6g (84 tệp, cả nhánh); 6c:55 thành "Tài liệu trong thư mục gắn với DA-07 (cả nhánh)".

**P-V23 · Loại 1 · Tab "Công việc AI" đọc trực tiếp `/tasks`, trái §11.4**
- Bằng chứng: 6i:46, GvAI.jsx:296 "Công việc AI (`/tasks`) đọc trực tiếp, không lưu"; KH:850 "trang Công việc AI (kiểu xem trên Gắn phiên AI và Công việc, không có bảng đồng bộ riêng)"; 6i:104 vẫn ghi "chưa có trong §11.4".
- Đề nghị: theo KH:850: bỏ `/tasks` ở 6i:46, GvAI.jsx:296; tab lấy dữ liệu từ Gắn phiên AI và Công việc; xóa 6i:104.

**P-V24 · Loại 1 · Ai được sửa Giấy phép AI**
- Bằng chứng: 6i:8, :49, :65, GvAI.jsx:298 "Lãnh đạo phòng thêm, sửa"; KH:850 "người có mức Quản lý của gói sửa"; không có nghiệm thu về quyền này.
- Đề nghị: thống nhất "Lãnh đạo hoặc quản trị đơn vị của đơn vị có mức Quản lý gói" (theo P-C06) ở 6i và KH:850; thêm NT "Chuyên viên gọi API thêm hoặc sửa Giấy phép AI bị từ chối".

**P-V25 · Loại 3, 1 · NT-6i-06 mâu thuẫn với NT-6i-05**
- Bằng chứng: 6i:77 "chỉ chọn được việc mình giao, chủ trì hoặc phối hợp"; NT-6i-06 bỏ "giao"; NT-6i-05 cho Nguyễn Văn An gắn phiên vào GV-0141, mà Chủ trì việc này là Phạm Thu Hà (An có lẽ là Người giao). Làm đúng chữ NT-6i-06 thì NT-6i-05 trượt.
- Đề nghị: NT-6i-06 thành "không gắn được phiên vào việc mình không giao, không chủ trì, không phối hợp; gọi API cũng bị từ chối"; ghi vai trò của An trên GV-0141 trong 6i.

**P-V26 · Loại 2 · Số ảnh trong "Ảnh chụp kho tầng 2": 3 hay 6**
- Bằng chứng: NT-6g-01 "3 ảnh ở thư mục con"; GvDocuments.jsx:213 "6 ở thư mục con", :223 "tải lên 6 ảnh" (EXTRA 'd07-3a' = 3 ở :119 cộng 3 tệp ở :111); lọc "Ảnh" (NT-6g-02) chỉ ra 3.
- Đề nghị: thống nhất 3: bỏ EXTRA của d07-3a, đổi GvDocuments.jsx:213, :223 thành 3.

**P-V27 · Loại 2, 3 · Khung "Hồ sơ công việc" có 4 hay 6 ngăn**
- Bằng chứng: NT-6g-05 "4 ngăn"; GvDocuments.jsx:235 khung có 4 ngăn cấp 2 và 2 ngăn cấp 3; 6g:87 "Tạo mới 2 ngăn · 4 ngăn đã có"; DA-07 "Khung đã áp: 4 ngăn cấp 2". NT-6g-13 ("lần hai") không nêu trạng thái ban đầu của Phòng Kế hoạch, không nói áp ở gốc kho hay từng thư mục.
- Đề nghị: NT-6g-05 thành "6 ngăn (4 cấp 2, 2 cấp 3)" (hoặc bỏ ngăn cấp 3 khỏi khung); NT-6g-13 ghi trạng thái ban đầu và nơi áp khung.

**P-V28 · Loại 5, 1 · G4 thiếu những phần 6g cần**
- Bằng chứng: KH:826 giao "phạm vi dòng theo trường liên kết cha" cho G4 nhưng mục G4 (KH:422) không có; 6g:39, :75, :78, NT-6g-04 cần. G4 chỉ có "liên kết chia sẻ kiểu xem" (KH:422, :807), còn 6g chia sẻ một tệp hoặc thư mục, "mở thẳng tệp, không lộ thư mục cha" (6g:81), có mức "sửa" (6g:42). KH:816 đặt quyền theo dòng có hạn ở "Lõi quyền", KH:422 ở G4. Không có NT-G4 cho cây, chia sẻ, quyền có hạn.
- Đề nghị: thêm vào G4 (KH:422) "phạm vi dòng kế thừa theo liên kết cha" và "liên kết chia sẻ một dòng và nhánh con, có hạn, bắt đăng nhập, mức xem hoặc sửa"; sửa KH:816 thành "G4"; thêm NT-G4-04..06 cho ba phần này.

## 2. Nên sửa

### 2.1. Chung

**N-C01 · Loại 4 · Danh sách loại ở §4.1 thiếu loại mà kế hoạch và màn đã dùng**
- `view_types` (KH:74) và §3 "Kiểu xem" (KH:52) thiếu `tree`, trong khi GLOSSARY:72 và KH:806 có cây. `connection_types` (KH:70, §3 KH:47) thiếu `internal` (KH:177, GLOSSARY:40), kết nối thư và Teams (1c:22), iCal (KH:381, 1a:21). `dataset_types` (KH:71) không có loại cho dữ liệu thủ tục lõi (1c:23, 2c:36). `service_types` (KH:73) thiếu dịch vụ gộp (KH:188, 2c:95), tổng hợp khai báo (KH:810), gom theo cây đơn vị (KH:811).
- Đề nghị: thêm các loại trên vào §4.1 và §3.

**N-C02 · Loại 1 · Bảng cách triển khai ở ADR 0012 và ở §4.8 khác nhau; thiếu "chuyển một lần"**
- ADR 0012:45–46: "Tự động ban đêm" cho "bản vá, bản nhỏ được tự duyệt", "Theo đợt" cho "bản nhỏ (mặc định)"; KH:228–229: bản vá Tự động ban đêm, bản nhỏ Theo đợt. KH:230 "Đơn vị chọn ngày" là mặc định của bản lớn, 2d:88, PackManage.jsx:515 ghi "Bắt buộc". Bản không viết được cầu nối phải "chuyển một lần" (KH:217, ADR 0012:33) nhưng không có trong hai bảng, hộp 2d hay 7h.
- Đề nghị: một bảng chung ở KH:226–230 và ADR 0012:43–47, có thêm dòng "Chuyển một lần"; ghi "mặc định" hay "bắt buộc" cho từng ô; khóa Tự động ban đêm với bản nhỏ không tự duyệt.

**N-C03 · Loại 1 · Số liệu dùng (ADR 0014): ai thấy gì, "< 5" áp cho ai**
- ADR 0014:25 "quản trị đơn vị: số gộp của đơn vị mình và các đơn vị con"; KH:250 chỉ "đơn vị mình". Không màn nào cho quản trị đơn vị xem số gộp (7g:120). 7g:87, PackHealth.jsx:428 chỉ áp "< 5" cho chủ gói, nhưng 7h:77 hiện Tổ Lễ tân 3, Tổ Văn thư 4 cho chủ gói xem. NT-7g-05, NT-G9-07 không kiểm "< 5". 6i cho Lãnh đạo xem số liệu dùng AI theo từng người (6i:20–21, :71, GvAI.jsx:533, :946), không lý do, không nhật ký.
- Đề nghị: KH:250 khớp ADR 0014:25; ghi "chủ gói, người bảo trì, quản trị đơn vị thấy '< 5'; quản trị hệ thống thấy số thật"; thêm NT-7h-06 "chủ gói Nghỉ phép thấy Tổ Lễ tân, Tổ Văn thư hiện '< 5', Ban Giám đốc hiện 5"; thêm góc nhìn quản trị đơn vị vào 7g; thêm vào 6i một câu nói ADR 0014 có áp cho số liệu cổng AI không.

**N-C04 · Loại 4 · §5 liệt kê bảng cấu hình hẹp hơn ADR 0015**
- KH:272 chỉ kể bộ dữ liệu, trường, kiểu xem, biểu mẫu, dịch vụ, luồng, trang, mục menu; ADR 0015:17 còn có các bước của luồng (`automation_nodes`), phần tử, nguồn dữ liệu, hành động của trang, khóa cài đặt đơn vị, loại hồ sơ của gói. Bảng tạo ở G5–G7 mà thiếu bốn cột thì G7 phải chuyển đổi lại.
- Đề nghị: chép đúng danh sách ADR 0015:17 vào KH:272.

**N-C05 · Loại 4 · Việc của G0 và quy tắc đã chốt không có dòng nghiệm thu**
- G0 (KH:327–335) không có mã cho: danh sách loại `registry.py`, công tắc tính năng (`feature_flags`), "Đã có bản mới, tải lại khi tiện" (KH:263), chỉ số lõi và cảnh báo (KH:889), role `kobo_ddl`, giới hạn 50 MB.
- Quy tắc không có mã nào: lịch sử dòng giữ 180 ngày (KH:284), hạn chuyển 30 ngày tự nâng ngoài giờ (ADR 0012:23, xem P-K14), lớp tùy biến (KH:646), ngừng phát triển (KH:653), nhóm dùng thử (`pack_pilot_members`), "Gần đây" 3 trang (KH:546), webhook vào 60 lần/phút, 429, khóa cũ 24 giờ (KH:472; chỉ NT-1c-07 kiểm khóa).
- Đề nghị: thêm mã cho từng mục vào giai đoạn tương ứng (ví dụ `NT-G0-09` công tắc tính năng bật cho nhóm thử thì người ngoài nhóm không thấy; `NT-G0-10` frontend hiện "Đã có bản mới…" khi `/api/system/version` đổi; `NT-G0-11` vượt ngưỡng tỉ lệ lỗi API thì người trực nhận cảnh báo).

**N-C06 · Loại 1 · Giới hạn "60 lần chạy mỗi giờ" với luồng theo lịch chạy riêng từng đơn vị**
- KH:480 giới hạn 60 lần chạy mỗi giờ cho một luồng; KH:220, ADR 0012:37 cho luồng theo lịch chạy riêng cho từng đơn vị; luồng Nhắc hạn chạy 30 phút một lần (KH:842). Với 38 đơn vị, mỗi giờ có thể có 76 lượt. Chưa rõ ai "xuất bản" luồng ở đơn vị chỉ có mức Sử dụng (5d:8), và việc của đơn vị con có bị lượt của đơn vị cha nhắc trùng không (dịch vụ lọc "đơn vị và cấp dưới"). Chưa rõ "Bị hệ thống tắt" sau 5 lỗi áp cho cả gói hay từng đơn vị.
- Đề nghị: ghi ở KH:480 "giới hạn tính theo (luồng, đơn vị)"; ghi ở 5d "mỗi đơn vị được giao `nhac_han` có một lượt riêng, chỉ xét việc có `_unit_id` đúng đơn vị đó"; ghi luật tự tắt áp theo đơn vị.

**N-C07 · Loại 3 · Nghiệm thu phụ thuộc thời gian thật mà không nói cách đặt đồng hồ; "ngày làm việc" chưa định nghĩa**
- Mã phụ thuộc thời gian: NT-3a-08, NT-3b-01, NT-3c-12, NT-3e-01, -06, NT-4a-02, -04, -06, -10, NT-4b-06, -12, NT-4c-04, NT-4d-04, NT-7h-01, -02, -04, NT-7g-01, NT-2d-09, NT-GV-05. 4a:49 ghi "khoảng 09:00". "Ngày làm việc" và lịch lễ (3e:89, 4d:75, 3d "3 ngày làm việc", KH:643 hạn duyệt 3 ngày làm việc) không có nguồn; StoreReview.jsx:54 đếm ngày lịch.
- Đề nghị: ghi ở `docs/man_hinh/README.md` "mọi mốc giờ trong nghiệm thu dùng đồng hồ giả `app_clock`, mặc định thứ Sáu 04/12/2026 09:00 (+07:00)"; sửa 4a:49 thành "09:00"; thêm vào KH:643 "ngày làm việc là thứ Hai–thứ Sáu trừ ngày lễ trong lịch lễ của lõi (`holiday_calendars`); hạn tính từ ngày sau ngày gửi"; viết lại các mã trên với mốc giờ cụ thể (ví dụ NT-7h-01 "đợt 1 bắt đầu 01/12 20:00, theo dõi 48 giờ; 03/12 19:59 chưa chuyển đơn vị nào, 20:00 chuyển 6 đơn vị").

**N-C08 · Loại 1 · Cổng giai đoạn ở ADR 0016 đòi kịch bản liên thông và đối chiếu GIAOVIEC ngay từ G0**
- ADR 0016:46 "kịch bản xuyên suốt và đối chiếu GIAOVIEC đều đạt" không điều kiện; KH:1000 "(từ G8)", "(từ khi có Bộ Giao việc)". ADR đã chốt đứng trên kế hoạch.
- Đề nghị: ADR 0016:46 thêm "(kịch bản 1d từ G8; đối chiếu GIAOVIEC từ khi có Bộ Giao việc)".

**N-C09 · Loại 3 · Nhiều mã kế hoạch trùng mã màn**
- NT-G1-04 = NT-3a-10; NT-G2-01 = NT-1a-01; NT-G2-02 = NT-1a-03; NT-G2-03 = NT-1a-07; NT-G2-04 = NT-1a-04, NT-1b-06; NT-G3-01 = NT-3b-07; NT-G3-03 = NT-3b-06; NT-G5-01 = NT-3d-01; NT-G5-02 = NT-3d-02; NT-G7-09 = NT-2a-01; NT-G7-10 = NT-2a-02, -03; NT-G7-11 = NT-2a-04; NT-G7-12 = NT-2a-05, -06; NT-G8-01 = NT-2c-01; NT-G8-02 = NT-2c-02, -03; NT-G8-03 = NT-2c-04; NT-LT-02..07 = NT-1d-01..06; NT-LT-08 ≈ NT-1d-07 (khác ở hai điểm, P-N05, P-N06). Hai mã cho một kiểm thì hai kiểm thử, và khi chữ khác nhau thì xưởng không biết theo bên nào.
- Đề nghị: giữ mã của màn (có số cụ thể); ở KH:389–392, :554–557, :585–587, :700–707 thay nội dung bằng "xem NT-…" hoặc thêm trường `trung_voi` vào `yeu_cau.json` để truy vết đếm một lần.

**N-C10 · Loại 3 · NT-GV-01..04, -06..09 chỉ là một câu, không có đầu vào hay kết quả**
- KH:859–867 ("giao việc;", "đề nghị dự án 6 bước;"…), KH:858 dẫn "các kịch bản của mockup 5g".
- Đề nghị: trỏ từng mã sang mã màn: GV-01 → NT-6a-01, -08; GV-02 → NT-6a-08 + NT-6b-03; GV-03 → NT-6b-07; GV-04 → NT-6b-04; GV-06 → NT-5c-06, NT-5e-08; GV-07 → NT-5f-05, -06, NT-6e-04, -05; GV-08 → NT-6d-01, -02; GV-09 → NT-6d-05, NT-5f-10.

**N-C11 · Loại 2 · Mã hồ sơ không có quy ước**
- Đề xuất và Hoàn thành gọi bằng mã việc (GV-0147, GV-0133); các loại khác dùng GH-0034, ĐC-0031, HT-0013, K-1107, HS-2026-0412 / 0415 / 0918, YC-0031 / 0032 (6d:59; "YC-" đã là mã dòng Yêu cầu sửa chữa). Tháng 11 có "14 hồ sơ K" (6e:34, GvEvaluation.jsx:134) nhưng chỉ có mã K-1101…K-1110 mà mã kế tiếp là K-1111 (NT-5f-05).
- Đề nghị: ghi vào G5 hoặc §5 "mã hồ sơ = tiền tố do loại hồ sơ khai + số tự tăng theo loại", liệt kê tiền tố từng loại; đổi YC-0031/0032 ở 6d:59; sửa "14 hồ sơ" thành 10 ở 6e:34, :83, GvEvaluation.jsx:134.

**N-C12 · Loại 1 · Quyền "đọc được dịch vụ", quyền dùng kết nối, "mức Quản lý dữ liệu của phòng" không có trong chuỗi kiểm quyền**
- NT-2c-09, 2c:68 ("dịch vụ bạn được đọc"), 1b:67, 2a:53; 1d:8, 2a:7 dùng "mức Quản lý dữ liệu của phòng"; §4.5 bước 3 (KH:143) không có dịch vụ hay kết nối; 2a:7–9 chỉ nói ai sửa trang của gói, không nói trang tự dựng.
- Đề nghị: thêm vào §4.5 bước 3 "đọc được dịch vụ khi đọc được bộ dữ liệu hoặc kết nối nó trỏ tới; khai dịch vụ cần quyền Quản lý trên bộ dữ liệu"; định nghĩa "quyền Quản lý trên bộ dữ liệu" ở §4.5 và GLOSSARY; thêm vào 2a ai tạo, sửa, xuất bản trang tự dựng và luồng của đơn vị.

**N-C13 · Loại 1 · Trang và biểu mẫu của gói có bị giới hạn bởi quyền đã cấp lúc cài không (phụ thuộc ADR 0011)**
- KH:630, ADR 0011:12, 7f:76: trang của gói chạy với quyền người xem; nhưng bỏ quyền thì trang và biểu mẫu đổi (StoreInstall.jsx:57–58 "Lịch xe tuần … không hiện tên người đặt"). §4.5 (KH:141–145) không có bước kiểm quyền đã cấp cho gói.
- Đề nghị: thêm vào KH:630 và §4.5: "trang và biểu mẫu của gói chạy với quyền người xem, giao với các quyền đã cấp cho gói ở `pack_install_grants`".

**N-C14 · Loại 1 · Nội dung thông báo do luồng soạn có thể lộ trường mà người nhận không được xem**
- 4d:83 nói nội dung không chứa trường người nhận không được thấy; luồng soạn nội dung bằng quyền người xuất bản rồi gửi cho người khác (3e:27, :42, KH:181).
- Đề nghị: ghi rõ quy tắc 4d:83 áp cho bước "Gửi thông báo", "Gửi email" của luồng (lọc theo quyền người nhận), thêm một mã nghiệm thu.

**N-C15 · Loại 1 · Chạy thử luồng và "Gọi thử" webhook: có gửi thật, có ghi nhật ký không**
- 3e:91 nói chạy thử không gửi thông báo, email, nhưng không nói bước Gọi HTTP, Sửa dòng hàng loạt (NT-3e-02); 4c:79, NT-4c-10 "Gọi thử" gửi một dòng thật ra ngoài mà "không ghi vào nhật ký chính thức", trái §2.3 và KH:475.
- Đề nghị: ghi rõ chạy thử không gọi máy chủ thật và không ghi dòng; "Gọi thử" ghi `audit_events`.

**N-C16 · Loại 4 · Tham số bắt buộc và dịch vụ gộp chưa đủ định nghĩa**
- 1b:23 không có cột Bắt buộc; 1b:72 nói mọi tham số trống thì không gửi; KH:187 chỉ bỏ qua tham số không bắt buộc. Dịch vụ gộp (KH:188) chưa nói khi một dịch vụ con lỗi hay bị từ chối quyền thì sao; "cùng cấu trúc" chưa khớp (Lịch đặt phòng: Ngày, Khung giờ ở 2a:73 hay Bắt đầu, Kết thúc ở 3b:56; Lịch công tác: `start`, `end`).
- Đề nghị: thêm cột "Bắt buộc"; ghi "tham số bắt buộc mà trống thì dịch vụ báo lỗi (fail-closed)"; dịch vụ gộp khai ánh xạ trường của từng dịch vụ con, một dịch vụ con lỗi thì cả dịch vụ báo lỗi; thống nhất trường của Lịch đặt phòng; thêm NT-2c-13.

**N-C17 · Loại 4 · GLOSSARY thiếu thuật ngữ dùng nhiều; vài chỗ dùng chữ GLOSSARY bảo tránh**
- Thiếu (số màn dùng trong ngoặc): Ảnh chụp (11), Thùng rác (10), Phạm vi dòng (10), Trường nhạy cảm (8), Quyền theo trường (5), Chuỗi kiểm quyền (11), Áp kết quả (10), Hàng chờ / Hồ sơ chờ duyệt (15), Quy trình (6, là đối tượng G7 ở KH:822, trong khi GLOSSARY:11 bảo tránh "quy trình"), Webhook (7), Dùng ở (10), Huy hiệu (7), Mục menu, Bố cục đơn vị, Đơn vị đang làm việc, Kiểu xem khóa, Kiểu xem riêng, Dịch vụ gộp, Quản trị hệ thống, Quản trị đơn vị, Nhóm duyệt kho, Chủ dữ liệu, Duyệt kho, Kiểm tự động, Phiếu kiểm, Tự duyệt, Tham số khi cài, Người bảo trì, Dữ liệu mẫu, Kịch bản thử, Bản hiện hành, Bản cũ, Mở rộng – song song – thu gọn, Cách triển khai, Ngưỡng tự dừng, Tạm dừng gói, Ngừng phát triển, Hạn mức, Trạng thái hồ sơ, Trạng thái công việc, Người giao, Rà soát, Sửa khi duyệt, Ủy quyền duyệt, Kỳ K, Hồ sơ K, Phân bổ KNL, Dự án, Khung thư mục, Ngăn, Phiên AI, Gắn phiên AI, Giấy phép AI, Pi, Điểm hiệu quả.
- Dùng chữ cần tránh hoặc trùng nghĩa: "Báo cáo tiến độ" làm tên thẻ của `bao_cao_tuan` (5e:6; GLOSSARY:223); kiểu xem tên "Báo cáo tuần" (3c; GLOSSARY:73); "Hồ sơ" chỉ thư mục cấp 1 ở 6g; "Thành viên dự án" (6c) và bảng "Thành viên" (6i) trong khi GLOSSARY:211 bảo tránh "thành viên"; bảng "Kỹ năng" (6i:43–45) trong khi GLOSSARY:235 bảo tránh "kỹ năng"; "Hạn chuyển" dùng cho hạn ngừng dùng gói (7g:76).
- Đề nghị: thêm các mục trên; đổi "Báo cáo tiến độ" ở 5e:6 thành "Báo cáo tuần của việc", "Hồ sơ" ở 6g thành "Hồ sơ tài liệu", "Kỹ năng" ở 6i thành "Skill AI", 7g:76 thành "Hạn ngừng dùng"; sửa GLOSSARY:144 "có ít nhất hai người bảo trì" thành "từ tầng Toàn công ty có ít nhất hai người bảo trì" (KH:649).

**N-C18 · Loại 5 · Mục §11.2 chưa vào danh sách việc của giai đoạn**
- "Khóa sửa theo điều kiện dòng" (KH:824, giao G1) không có trong G1 (KH:349–356), mà NT-5f-02, NT-6a-12 cần. "Mở lại để nhập lại hồ sơ" (KH:813) chưa gắn giai đoạn. "Sửa hàng loạt trên trang" (KH:823, G7) chưa có trong G7 (KH:552).
- Đề nghị: thêm ba mục này vào "Bổ sung từ bài thử GIAOVIEC" của G1, G5, G7.

### 2.2. Nền tảng (hàng 1–4)

**N-N01 · Loại 4 · 4a thiếu giới hạn 20 ảnh mỗi đối tượng** — KH:304 đã có "tối đa 20 ảnh mỗi đối tượng (quá thì xóa ảnh cũ nhất)"; 4a không có và 4a:92 còn ghi kế hoạch chưa có. Đề nghị: thêm quy tắc vào 4a, thêm NT "ảnh thứ 21 của nhóm bảng Hành chính làm ảnh cũ nhất bị xóa".

**N-N02 · Loại 5 · Thẻ Nâng cao của hộp tạo trường, kiểu "Nút", "trường hệ thống" chưa rõ giai đoạn** — KH:402 đặt chỉ mục, duy nhất, nhạy cảm, ai thấy, ai sửa vào giao diện G3, nhưng G1 đã cần cờ nhạy cảm và quyền theo trường (KH:354, NT-G1-03, NT-3a-04, NT-3b-10 ở G1). Kiểu "Nút" không có trong G1 (KH:349) lẫn G3 (KH:397). "Trường hệ thống" Tạo lúc, Tạo bởi (3b:80, NT-3b-12), trường tự điền "Đơn vị" (3d:46) chưa nói quan hệ với cột `_created_*`, `_unit_id`. Đề nghị: ghi "hộp tạo trường, thẻ Cơ bản và Nâng cao cho kiểu thường: G1; G3 thêm kiểu tính toán"; gán "Nút" vào G6; đổi "trường hệ thống" thành "trường tự điền" và ghi nguồn cột.

**N-N03 · Loại 4 · Bật "Bắt buộc" khi bảng đã có dòng trống: thiếu thông báo và nghiệm thu** — KH:355 đòi "báo số dòng đang trống"; 3b:71 không có. Đề nghị: thêm chữ "Có N dòng đang để trống trường này…" và NT "bật Bắt buộc cho Phụ trách khi 2 dòng trống: báo 2 dòng; hai dòng vẫn còn; sửa một dòng mà không điền thì bị chặn".

**N-N04 · Loại 2 · Công thức "Tình trạng" của phòng họp vênh mô tả** — 3a:44, Tables.jsx ghi "Có lịch hh:mm", công thức 3b:56 trả 'Có lịch'; NT-3b-01 "Bảo trì đến còn sau hôm nay" nhưng công thức dùng `>= today()`. Đề nghị: thống nhất giá trị trả về; NT-3b-01 thành "Bảo trì đến từ hôm nay trở đi".

**N-N05 · Loại 3 · Nghiệm thu thiếu đầu vào** — NT-3a-04, NT-3b-09, NT-4b-10, NT-4c-07, NT-4d-10 không nói trường nhạy cảm nào ở bảng nào; NT-3a-03 không nói 6 trường nào; NT-3c-07 không có đơn vị con; NT-3d-02 bảng "Đăng ký đào tạo" không được mô tả; NT-3d-03 không có dữ liệu định mức ("Còn trong định mức" là công thức G3); NT-3d-04 không có ngày; NT-4b-02 không nói dòng 17, 58, 102 có tính dòng tiêu đề không; NT-1a-06, -10 không nói cột ở bảng nào (`luong_co_ban` ở `hop_dong`, `so_cccd` ở `nhan_vien`). Đề nghị: bổ sung các đầu vào đó ngay trong dòng nghiệm thu.

**N-N06 · Loại 1 · Ủy quyền có thể cho một người duyệt cả hai cấp** — 3d:75: cấp 1 là "Vũ Thị Lan khi được ủy quyền", cấp 2 cũng là Vũ Thị Lan. Đề nghị: ghi cách xử lý (đề nghị: người đã duyệt một cấp không duyệt cấp sau; tuyến chuyển lên người kế tiếp) và thêm NT.

**N-N07 · Loại 5 · Tiêu đề sự kiện ICS viết bằng công thức ở G4** — 4b:44; G4 không phụ thuộc G3. Đề nghị: ở G4 chọn trường làm tiêu đề; ô công thức bật khi có G3.

**N-N08 · Loại 2 · 4d nhắc danh sách cũ** — 4d:55, :81, :99 ghi Ctrl K chỉ gồm "mục menu, trang, bảng, dòng, hồ sơ, người", KH:576 đã có thêm trường, bình luận, biểu mẫu, luồng, lần chạy luồng, dịch vụ, tiện ích; 4d:42 thiếu Zalo, eOffice (KH:81). Đề nghị: cập nhật 4d theo KH:576; ghi Zalo, eOffice chỉ do luồng gửi.

**N-N09 · Loại 4 · §5 thiếu bảng cho dữ liệu màn cần** — liên kết chia sẻ kiểu xem có hạn và thu hồi (3a:27, 3c:74), Lịch sử xuất (4b:47, :70), lô nhập để "Hoàn tác lần nhập" (4b:68), định mức văn phòng phẩm (3d), khóa webhook vào của luồng (KH:472). Đề nghị: thêm bảng hoặc ghi rõ dùng `jobs`, `files`, `row_history`; thêm cột khóa vào `automation_workflows`.

**N-N10 · Loại 1 · 3a coi "Sử dụng gói" là chỉ đọc** — 3a:85; §4.5 (KH:142) cho Sử dụng làm thao tác thường, NT-G7-13 cho phòng khác vẫn đặt phòng được. Đề nghị: 3a:85 thành "chỉ đọc khi quyền theo trường đặt Chỉ xem".

**N-N11 · Loại 2 · Giới hạn tệp khác nhau** — 4b:74 dùng 15 MB và 5.000 dòng mỗi lần nhập, 3d:78 dùng 10 MB, KH:330 chỉ có 50 MB. Đề nghị: ghi ba giới hạn này vào KH (G0, G1, G5).

**N-N12 · Loại 2 · Tiện ích số của 1d trỏ dịch vụ Tìm dòng, 2c chỉ cho Số tổng hợp dùng Tổng hợp dòng** — 1d:37, Journey.jsx:400–405, NT-1d-03 so với 2c:35–38, Workspace.jsx:38–45. Đề nghị: ghi ở 2c "Số tổng hợp nhận cả dịch vụ Tìm dòng với cách tóm tắt Đếm dòng, đếm ở máy chủ".

**N-N13 · Loại 1 · Nhóm "Bộ lọc" và "Lối tắt" trong hộp Thêm tiện ích trái quy tắc "mỗi tiện ích đúng một dịch vụ"** — 2c:26, Workspace.jsx:70–72 so với 2c:29, NT-2c-05, KH:574. Đề nghị: giới hạn quy tắc cho tiện ích dữ liệu và mô tả hành vi bộ lọc, lối tắt (hoặc bỏ nhóm này).

**N-N14 · Loại 3 · NT-1d-08 có thể đạt mà không chứng minh gì** — 1d không khai phạm vi dòng của bảng, không nói người phòng khác có mở được trang không. Đề nghị: thêm vào 1d:30 "phạm vi dòng: đơn vị sở hữu dòng = đơn vị người xem"; NT-1d-08 thành "người của đơn vị khác được cấp quyền mở trang thì nhận 0 dòng, thẻ số 0, không báo lỗi".

**N-N15 · Loại 3 · NT-1d-05 "tiện ích không cần tải lại" không có cơ chế** — tiện ích ở Trang của tôi, màn khác; G8 không có cơ chế đẩy. Đề nghị: "mở Trang của tôi sau lần chạy thì tiện ích hiện giá trị mới".

**N-N16 · Loại 3 · Thứ tự sắp xếp thứ hai không ghi chiều** — 1d:34 "…rồi Mức độ"; NT-1d-02 đòi Khẩn trước Bình thường. Đề nghị: "rồi Mức độ giảm dần (Khẩn trước)" ở 1d:34, Journey.jsx:258.

**N-N17 · Loại 2 · Tổng hợp phép: 1a đọc trực tiếp, 2c ghi là đồng bộ** — Main.jsx:81 so với 2c:35, Workspace.jsx:39; NT-2c-08 cần ghép người dùng với `ma_nv` chưa khai. Đề nghị: 2c:35 thành "đọc trực tiếp"; khai phạm vi dòng `ma_nv` = mã nhân viên của người xem và dòng mẫu của Vũ Hoàng Nam (14 / 5 / 9).

**N-N18 · Loại 3 · "Người quản lý kết nối" chưa định nghĩa** — 1a:56, :84, NT-1a-11. Đề nghị: thay bằng "người tạo kết nối và quản trị hệ thống".

**N-N19 · Loại 3 · NT-1c-01 không nói thư mục nào được phép truy vấn** — kho đã có `backend/app/services/` và `plugins/connector.py`; KH không ghi thư mục của lớp Dịch vụ mới. Đề nghị: ghi danh sách thư mục được phép (ví dụ `backend/app/data/**`, `plugins/connector.py`) và chạy lại kiểm thử này ở cổng G5–G8.

**N-N20 · Loại 3 · NT-2a-03, NT-2a-07 thiếu điều kiện đầu vào** — NT-2a-03 đổi Tình trạng phòng (trường công thức, 3b:56, không đổi trực tiếp); NT-2a-07 cần Ban Giám đốc được giao gói Đặt phòng họp mà 2a không nói. Đề nghị: NT-2a-03 "đặt 'Bảo trì đến' của P3A ≥ hôm nay"; thêm vào 2a:39–42 "Văn phòng Công ty và Ban Giám đốc được giao mức Sử dụng".

**N-N21 · Loại 3 · Phân trang và bộ nhớ đệm của nguồn API chưa đủ để kiểm** — 1b:24 không nói tham số trang, điểm dừng; mẫu chỉ có 1 trang (ApiSource.jsx:134) mà NT-1b-04 đòi 3 trang; NT-1b-05 không nói khóa đệm. Đề nghị: "gửi `page=n`, đọc `paging.total`"; máy giả lập trả 45 bản ghi, 20 mỗi trang; khóa đệm = dịch vụ + giá trị tham số, phạm vi dòng áp sau đệm.

**N-N22 · Loại 4 · Thao tác không có dòng nghiệm thu (hàng 1–4)**
- 1a: kiểm tra kết nối lỗi thì không sang bước 2 (1a:92); bảng đã đồng bộ không tạo lần hai (1a:72); đổi máy chủ thì phải đặt lại bí mật (1a:62); MySQL, iCal (86 sự kiện); ghi `audit_events` (1a:87).
- 1b: chỉ lưu được khi đã chạy thử thành công (1b:79); xóa dịch vụ còn nơi dùng (1b:80).
- 2a: nhân bản phần tử; xem trước theo quyền người sửa. 2c: API từ chối sửa nguồn của tiện ích ghim (2c:56, :69).
- 3a: tìm trong kiểu xem (G1 hay G4: KH:359 và :414); thông báo khi được giao vào trường Người (4d:45).
- 3c: kéo phiếu trên lịch, kéo thanh dòng thời gian, giá trị mặc định khi thêm dòng, nhân bản, chuyển thành riêng, kéo cột kanban.
- 3d: `hide_`, người đăng nhập nhưng không có quyền mở biểu mẫu, giới hạn 10 MB, trả lại kèm lý do.
- 3e: trạng thái Tạm dừng và Nháp, lần chạy thứ 61 trong giờ bị bỏ hay xếp hàng, các mục mờ trong menu thêm bước kèm lý do (KH:477), bước kích hoạt không xóa được.
- 4a: Hủy khi đang chụp, xóa ảnh, mục trong nhóm bảng đã xóa.
- "Bảng nội bộ khác" (1a:20) cần kiểu xem G4 nhưng đang nằm ở G2.
- Đề nghị: thêm mã cho từng mục (NT-1a-15…, NT-1b-14, -15, NT-2c-14, NT-3c-13…, NT-3e-13…); ghi "Bảng nội bộ khác" làm từ G4.

### 2.3. Gói, phiên bản, kho

**N-K01 · Loại 4 · Chủ gói không có chỗ chọn cách triển khai khi phát hành** — ADR 0012:41, KH:654: "chủ gói chọn khi phát hành"; 7d:38–60 không có ô chọn; 2d:9 không cho chủ gói mở 2d. Đề nghị: thêm khối "Cách triển khai" vào cột phải 7d (mặc định theo loại bản; với bản lớn cố định "Đơn vị chọn ngày · hạn chuyển 30 ngày"), thêm dòng Thao tác và một NT.

**N-K02 · Loại 2 · Sổ tài sản 0.9.0 → 1.0.0 vênh** — FeatureStore.jsx:61, PackManage.jsx:96–97: 0.9.0 đã có luồng Nhắc bảo dưỡng và bảng Bàn giao; StoreReview.jsx:136–137 ghi luồng này "Mới" ở 1.0.0; bản "chỉ thêm, không thêm quyền" (StoreReview.jsx:138) lại `major: true` và vào hàng chờ. Đề nghị: cho 1.0.0 một thay đổi lớn thật (ví dụ đổi kiểu trường Người giữ từ Văn bản sang Người, có cầu nối) và bỏ luồng khỏi 0.9.0 ở 2b, 2d.

**N-K03 · Loại 1 · Bảng phân loại bản ở 7b chưa đủ** — 7b:79–81 chỉ nói thêm, xóa, đổi kiểu trường hay trang; KH:230 coi "đổi luồng" là bản lớn còn 7b:47 coi "thêm bước Gửi Zalo" là bản nhỏ; KH:228 coi "sửa trang" là bản vá mà 7b không nói tới bản vá. Đề nghị: chép bảng KH:226–230 vào 7b:79 và ghi thêm: thêm bước vào luồng có sẵn là bản nhỏ, đổi hay xóa bước là bản lớn; xóa trang, xóa luồng, thêm quyền thuộc loại nào; bản đầu là 0.1.0; người dựng chỉ được nâng loại bản.

**N-K04 · Loại 4, 1 · Chữ "mời thử" mang ba nghĩa** — người được mời chạy thử bản Nháp trên dữ liệu mẫu (KH:605, 7a:55); đơn vị được mời cài thật ở tầng Chia sẻ có mời (KH:607, 7b:55 "Đã cài 0.9.2 · 64 người"); nhóm dùng thử của ADR 0012:21. §5 (KH:310) chỉ có "người được mời thử". Đề nghị: thêm vào GLOSSARY "Người được mời thử (Nháp)", "Đơn vị được mời (Chia sẻ có mời)"; tách khối 7b:55; thêm bảng `pack_invitations` (gói, đơn vị, tầng, trạng thái, lúc).

**N-K05 · Loại 1 · "Duyệt gói như duyệt hồ sơ" và tự duyệt có thể bị đọc là trái §2.1** — 7e:16, KH:641. Đề nghị: thêm "Lượt duyệt gói không phải hồ sơ của lõi (bảng `pack_reviews`); 'như hồ sơ' chỉ nói cách thao tác."

**N-K06 · Loại 1, 4 · Người duyệt theo nội dung chưa đủ định nghĩa** — 7d:87, NT-7e-01 dùng "máy chủ ngoài" không định nghĩa (Đăng ký xe đọc `lich_cong_tac` mà an toàn thông tin chỉ duyệt vì Zalo, StoreReview.jsx:168); 7e:8 vào qua "Quản trị › Duyệt gói" mà người ngoài nhóm quản trị không thấy nhóm này; chưa định nghĩa thành viên các nhóm duyệt, "trưởng nhóm duyệt" (7e:78); chưa có quy tắc người gửi không tự duyệt lượt của mình. Đề nghị: 7d:87 "khi bản này thêm quyền gửi qua kênh hay gọi tới máy chủ đã khai; đọc bộ dữ liệu có sẵn thì không tính"; thêm mục "Duyệt gói" trên thanh bên cho thành viên nhóm duyệt; thêm bảng nhóm duyệt vào §5; thêm quy tắc "người gửi không duyệt lượt của mình".

**N-K07 · Loại 4 · Đường lên tầng Chính thức không rõ** — 7d:42 thẻ Chính thức bị khóa, chỉ có "Gửi đề nghị cho Phòng CNTT"; 7d:73 "Chính thức: tạo lượt duyệt"; 7e:21. Đề nghị: ghi "Đề nghị → Phòng CNTT nhận bảo trì → lượt duyệt kho tầng Chính thức"; thêm dòng Thao tác, bảng `pack_official_requests`, một NT.

**N-K08 · Loại 4 · Dữ liệu được nhắc mà §5 không có** — quyền dựng (7a:49–53, :63, 7d:44–45), đề nghị loại mới (7a:56), không gian xem trước tự xóa sau 24 giờ (7e:49), kịch bản thử (7b:45), trạng thái tạm dừng và ngừng phát triển của gói (7g:76, :82), hạn mức theo gói (7g:49–52), "giữ ở bản cũ đến" (7h:80). Đề nghị: thêm `pack_builder_grants`, `pack_type_requests`, `pack_preview_spaces`, `pack_quotas`; thêm cột trạng thái vận hành vào `feature_packs`, cột "giữ đến" vào `pack_assignments`; ghi kịch bản thử nằm trong manifest; chỉ màn để quản trị đơn vị cấp quyền dựng.

**N-K09 · Loại 2, 4 · Liên kết giữa 2b và 7e, 7f** — 7e:72, 7f:9 nói tới thẻ "Gói đơn vị chia sẻ" của 2b, nhưng thẻ đó ở 2d; bảng Thao tác 2b (2b:60–72) không dẫn tới 7f; 2b:82 "kênh nhắn tin … không liệt kê trong gói" nhưng từ G9 kênh gửi là quyền gói xin (KH:625, 7f:47). Đề nghị: sửa 7e:72, 7f:9; thêm vào 2b "từ G9, chọn gói đơn vị chia sẻ thì mở 7f; 'Cài và giao' gói có quyền xin thì mở hộp cài của 7f"; 2b:82 thành "không liệt kê ở 'Nguồn cần có'; từ G9 nằm trong 'Quyền gói xin'".

**N-K10 · Loại 3 · Một số mã hàng 7 chưa kiểm được bằng máy** — NT-7a-02, NT-7c-01, -02, -03, NT-7d-01 (theo §2.5 không tạo được bước gọi máy chủ chưa khai, cần nêu cách tạo tình huống: gỡ `zalo_gateway` khỏi cấu hình sau khi lưu), NT-7d-02 (nêu gói và tầng), NT-7f-02, -03; mục kiểm "Trường nhạy cảm đã đánh dấu" (StoreReview.jsx:151) chưa nói máy nhận ra bằng cách nào. Đề nghị: viết lại theo các câu mẫu trong báo cáo nhóm (ví dụ NT-7d-02 "Theo dõi chấm công 1.0.2 (Toàn công ty) → 1.1.0 thêm một trường: nút 'Phát hành', không tạo lượt chờ, hiện ở 'Tự duyệt gần đây'"); định nghĩa luật nhận trường nhạy cảm (kiểu Người, Email, Số điện thoại, hoặc danh sách từ khóa).

**N-K11 · Loại 4 · 7a–7h có ít dòng nghiệm thu (3–5 mỗi màn), nhiều thao tác và quy tắc chặn chưa có mã**
- 7a: chip "Thiếu người bảo trì" chặn gửi bản mới; "Tạo gói › Từ đầu" tạo không gian có bảng thử trong `kobo_dev`; đề nghị loại mới; mở đường dẫn khi chưa có quyền dựng; người bảo trì nghỉ thì quản trị đơn vị chủ gói nhận thay.
- 7b: manifest chỉ đọc; người được mời thử chỉ có thẻ Chạy thử; nháp của trợ lý chưa "Giữ" thì cây không đổi; sửa trong lúc 1.0.0 chờ duyệt thì tạo nháp mới; tệp manifest không chứa giá trị bí mật.
- 7c: chọn Suất ăn thì Thực đơn được thêm và khóa; bảng Chấm công không chọn được; còn mục chưa xử lý thì "Tiếp" khóa (API cũng từ chối).
- 7d: nhật ký thay đổi trống thì nút khóa; cảnh báo không chặn gửi; hạn duyệt 08/12 cho lượt gửi 03/12 10:20; "Rút lại"; ghi `audit_events`.
- 7e: an toàn thông tin chỉ thấy lượt có tên mình; quá hạn thì báo trưởng nhóm; bản tự duyệt không vào hàng chờ; không gian xem trước không ghi bảng thật, xóa sau 24 giờ.
- 7f: cấp quyền Zalo mà chưa chọn bí mật thì nút cài khóa; cài xong có ảnh chụp, có dòng `pack_install_grants`, ghi `audit_events`; "Thu hồi" tắt ngay phần dùng quyền đó; gói tạm dừng thì nút cài khóa.
- 7g: Bật lại (không chạy bù), Ngừng phát triển, vượt hạn mức nặng thì tự tạm dừng luồng.
- 7h: Tạm dừng triển khai, Chuyển đợt tiếp ngay, Nâng ngay, Giữ ở bản cũ đến…, Sửa ngưỡng, Nhắc đơn vị chưa chọn ngày.
- 2d: Nhập gói từ tệp và Xuất gói (đường gửi gói duy nhất ở G7, chưa có cả thao tác); Lịch sử đổi bản; Cài gói còn thiếu. 2e: Gần đây 3 trang, Thêm nhóm, Gỡ khỏi menu.
- Đề nghị: thêm mã cho từng mục (mọi mã hàng 7 ở G9, không cần hoãn); tối thiểu "2d (G7): Xuất Dự án 1.0.0 ra tệp, nhập lại: gói vào Chờ duyệt; duyệt xong có cùng manifest" và "2e (G7): bật Gần đây: đúng 3 trang mở gần nhất, nằm dưới Đã ghim".

**N-K12 · Loại 1 · Hộp cài cho "Chép từ Văn phòng Công ty" làm danh mục ban đầu** — StoreInstall.jsx:64; trái 7c:80 và KH:631 ("gói không mang dữ liệu thật"); 7f:53 chỉ ghi "Nhập sau". Đề nghị: bỏ lựa chọn này, giữ "Nhập sau" và "Nhập từ tệp Excel".

**N-K13 · Loại 4 · Hai bảng số liệu có thể vênh** — `pack_health_daily` (KH:317) và `pack_usage_daily` (KH:319) cùng có người dùng, lượt chạy, lỗi theo ngày; 7a:61 đọc bảng đầu, 7g, 7h đọc bảng sau. Đề nghị: KH:317 "`pack_health_daily` chỉ giữ dung lượng và thời gian chạy; người dùng, lượt, lỗi lấy từ `pack_usage_daily`".

**N-K14 · Loại 2 · Đợt "khoảng 30%" và thời gian theo dõi** — Nghỉ phép đợt 2 là 6/38 đơn vị (16%), Dự án đợt 2 là 9/30 (30%); 7h:46, PackRollout.jsx:81 theo dõi 48 giờ, 2d:88 và KH:234 ghi 24 giờ. Đề nghị: KH:233 "đợt 2 ≈ 30% số đơn vị dùng gói, không tính đợt 1"; sửa đợt 2 của Nghỉ phép hoặc ghi "chủ gói đặt"; 7h:46 thêm "(mặc định 24 giờ; lần này chủ gói chọn 48 giờ)".

**N-K15 · Loại 1, 3 · Quy tắc báo lỗi luồng của gói (NT-7g-02) chưa có, vênh luật G6** — 7g:111–113 chỉ nói vượt hạn mức và "lỗi liên tục quá 1 giờ" (không định nghĩa); KH:481 tắt luồng sau 5 lần lỗi và báo người xuất bản, mà luồng của gói không có người xuất bản. Đề nghị: thêm vào 7g "lỗi 3 lần liên tiếp: báo chủ gói và người bảo trì; lỗi ở mọi lượt trong 60 phút liền: tự tạm dừng luồng, báo quản trị hệ thống"; NT-7g-02 thêm đầu vào cụ thể.

**N-K16 · Loại 2 · Tên trạng thái của một bản vênh vòng đời** — 2d:33 có "Đã thay", "Mới nhất", không có "Đã phát hành", "Tạm dừng", "Tự dừng" (KH:243); PackManage.jsx:195–196 gắn "Đã thu gọn" cho bản nhỏ 2.2.1, 1.1.0 (bản nhỏ không có bước thu gọn). Đề nghị: KH:243 thêm "Đã thay" và nhánh "Tạm dừng"; đổi "Mới nhất" thành "Đã phát hành"; sửa PackManage.jsx:195–196.

**N-K17 · Loại 4 · Không có lối ra khi triển khai hỏng** — hạ hết đơn vị thì 2.4.0 vẫn chiếm chỗ bản thứ hai (ADR 0012:22); bản vá chỉ dành cho bản hiện hành (ADR 0012:24). Đề nghị: thêm "Hủy triển khai" vào 7h (khi 0 đơn vị ở bản mới) và quy tắc "bản vá của bản đang triển khai thay bản đó tại chỗ", kèm NT.

**N-K18 · Loại 1 · 7g: quyền vào màn mâu thuẫn** — 7g:12 "mọi người" nhận thông báo vượt hạn mức, 7g:120 chỉ cho quản trị và chủ gói mở màn; 7g:7 "chủ gói và người bảo trì: gói của đơn vị mình" (mọi người trong đơn vị hay chỉ người bảo trì). Đề nghị: 7g:12 "chủ gói, người bảo trì, quản trị hệ thống"; 7g:7 "người bảo trì của gói và quản trị đơn vị chủ gói".

**N-K19 · Loại 2 · 2e số liệu vênh** — 2e:23 "9 nhóm · 25 mục", mockup ra 27 (MenuConfig.jsx:444); 2e:65, :113 "23 người ở Phòng Tổng hợp và Tổ Lễ tân" (12 + 3 + 4 = 19, xem P-C05). Đề nghị: "27 mục", "19 người ở Phòng Tổng hợp, Tổ Lễ tân và Tổ Văn thư – Lưu trữ"; ghi cột "Số người" ở 2d có gồm đơn vị con không.

**N-K20 · Loại 1, 3 · 2e: xem trước theo vai trò, theo người, và người kiêm nhiệm** — NT-2e-03, -05 nói Giám đốc "trong Phòng Tổng hợp" mà Giám đốc thuộc Ban Giám đốc; xem trước theo vai trò dùng số đếm cố định, xem trước theo người thấy số đếm tính bằng quyền người khác (§2.2); NT-2e-11 không có người kiêm nhiệm trong dữ liệu mẫu. Đề nghị: xem trước theo vai trò thì huy hiệu hiện "–"; xem trước theo người chạy với quyền người đó và ghi `audit_events`; NT-2e-05 dùng Trần Quốc Bảo ở bố cục Toàn tổ chức; NT-2e-11 thêm người mẫu kiêm nhiệm (P-C05).

**N-K21 · Loại 2 · Ngày vênh** — bản 2.0.0 qua duyệt kho 27/11 (PackRollout.jsx:191, :246) hay 28/11 (7g:68, PackHealth.jsx:122); cài Bộ Giao việc 06/11 (MenuConfig.jsx:115) hay 20/11 (PackHealth.jsx:97, PackManage.jsx:197, GvPack.jsx:364); bản menu v11 (14/11) đổi nhãn "Báo cáo tuần" trước ngày cài gói (MenuConfig.jsx:120); lịch sử đổi bản ở 2d:93 trộn Nghỉ phép vào hộp của Dự án. Đề nghị: thống nhất 27/11 và 20/11, v11 từ 20/11 trở đi; sửa 2d:93.

**N-K22 · Loại 2 · Gói ngoài §11.4 chỉ có mã mockup** — leave, room, access, att, meal… (7h:22 `r=room`); "Quyền truy cập" (2e) và "Quyền truy cập hệ thống" (7g, 2b). Đề nghị: thêm mã `nghi_phep`, `quyen_truy_cap`, `dat_phong_hop` vào KH:551; thống nhất tên "Quyền truy cập hệ thống".

**N-K23 · Loại 1 · ADR 0010, 0011 còn "đề xuất" mà phần lớn G9 dựa vào** — xem Phụ lục B. Đề nghị: chốt ở bước 3 của 13.6; nếu chốt, sửa ADR 0011:11 "ghi được bảng của gói" theo P-C09.

### 2.4. Bộ Giao việc

**N-V01 · Loại 2 · Mốc chuyển dữ liệu ở 5a sau ngày các màn khác đã chạy thật** — 5a:35, GvPack.jsx:585–593: chạy thử 04/12, nhập 05/12 22:00, mở ghi 31/12; nhưng các màn khác cho MiraiKobo chạy thật từ trước (nhắc 07:00 ngày 04/12, gói cài 20/11, Dự án nâng 03/12); NT-5a-13 ngầm hiểu đã chuyển xong. Đề nghị: dời lịch ở 5a:35 về trước 20/11 (ví dụ chạy thử 03/11, nhập 05/11, ngày chuyển 19/11), hoặc ghi rõ là kịch bản riêng với đồng hồ riêng.

**N-V02 · Loại 2 · Dữ liệu mẫu Giao việc vênh giữa các màn** — phân bố trạng thái 46 việc: Nháp 0, Đã hủy 2 (5c:26, GvWorkflow.jsx:95–100) hay Nháp 1, Đã hủy 1 (GvInterface.jsx:109); GV-0146 "Đã trả lại 28/11", Đỗ Văn Long đề xuất (GvApprovals.jsx:82) hay duyệt 01/12, Lê Minh Tâm đề xuất, đã đẩy eOffice (GvAutomation.jsx:198–237, NT-5d-13); NT-6h-07 kể 4 việc của Long (GV-0138, -0133, -0141, -0144) mà GvData.jsx cho Chủ trì GV-0141 là Hà, GV-0144 là Tâm, không đâu có dữ liệu Phối hợp (NT-5b-07, NT-6h-07 không kiểm được); ma trận giao gói: Ban Giám đốc × Dự án là Quản lý (GvPack.jsx) hay Kế thừa → Sử dụng (GvAdmin.jsx); 2b:53–58 dùng Phòng PTPM ở chỗ 5a, 6h dùng Phòng Kỹ thuật; 5a:17 "gói có bản cập nhật: 2" nhưng 2d:48 có Dự án đang triển khai 1.1.0; GV-0148 "lưu 03/12 16:05" (6a:135) sớm hơn GV-0147 tạo 03/12 16:20 (6a:196); GvWorkflow.jsx:166 "Đề xuất 02/12 · Loại việc: Khảo sát" trái 6a, 6b; K-1103 "Tổng K07 trên GV-0133 = 3,0" (GvEvaluation.jsx:225) so với thẻ trần "2,5 / 3,0" (:387), "Báo hoàn thành 28/11" (:226) so với 03/12 (GvApprovals.jsx:101); K-1108 nhắc ở GvEvaluation.jsx:226, :389 mà không có ở 6e:37. Đề nghị: đưa bộ dữ liệu Giao việc vào `docs/du_lieu_mau.md` (P-C05), có cột Chủ trì, Phối hợp, Người giao; lấy ma trận ở 5a làm chuẩn; sửa từng chỗ trên theo bộ đó.

**N-V03 · Loại 1 · Ma trận giao gói ở 5a, 6h thiếu cột phiên bản; câu báo lỗi khác nhau** — KH:526, ADR 0012: ma trận có cột phiên bản; 5a:26, 6h:34 không có; câu lỗi ở 5a:77, GvPack.jsx:234 khác 6h:102. Đề nghị: ghi ở 5a, 6h rằng phiên bản theo đơn vị ở 2d (thành phần dùng chung); dùng một câu lỗi (5a:77).

**N-V04 · Loại 3 · Thẻ số của Tổng quan chưa định nghĩa** — thẻ "Sắp hết thời lượng 3" tính GV-0133 (đang chờ duyệt hoàn thành) mà danh sách bỏ việc này (GvInterface.jsx:108, :111, NT-5e-02); hàng chờ của Giám đốc lấy "Hồ sơ chờ tôi duyệt" (5e:43, GvInterface.jsx:153) mà lại hiện hồ sơ mọi phòng (25), trong khi Giám đốc chỉ là người theo dõi. Đề nghị: thêm vào 5e "thẻ Sắp hết, Quá hạn đếm mọi trạng thái trừ Hoàn thành, Đã hủy; danh sách dùng dịch vụ Việc cần nhắc (chỉ Đang thực hiện)"; thêm dịch vụ "Hồ sơ chờ duyệt trong đơn vị" (chỉ đếm) và ghi Giám đốc có mở được hồ sơ không.

**N-V05 · Loại 1 · Người nhận Zalo khác kế hoạch** — KH:474: ghép người nhận theo số điện thoại hoặc mã Zalo trong hồ sơ người dùng, không ghép được thì chỉ gửi trong ứng dụng; 5d:91 viết người nhận là người "đã liên kết Zalo" (người chưa liên kết bị bỏ); 6h:136 nói kế hoạch "chưa nói cách ghép" (sai). Đề nghị: 5d:91 "Chủ trì, Phối hợp; ai chưa liên kết Zalo chỉ nhận trong ứng dụng"; 6h:136 "mã 6 số là cách đưa mã Zalo vào hồ sơ người dùng (KH:474)".

**N-V06 · Loại 2 · Tên bảng loại việc và tên một luồng chưa thống nhất** — "Loại việc" (5b, KH:841), "Loại công việc", "Phân loại công việc" (6h:6, :23, :44); "Nhắc giấy phép AI sắp hết" (5d:67) và "Nhắc giấy phép sắp hết" (6i:54), mà NT-5d-12 đòi tên trùng. Đề nghị: dùng "Loại việc"; 6i:54 thành "Nhắc giấy phép AI sắp hết".

**N-V07 · Loại 2 · Vũ Thị Lan và ủy quyền duyệt không có nghiệm thu** — Lan có ở 6b:7, 6d:8, 6e:7, 3d:38 (Phó phòng), GvAdmin.jsx:190; KH:443 có ủy quyền nhưng không mã nào kiểm. Đề nghị: thêm Lan vào dữ liệu mẫu (P-C05); ghi "Lãnh đạo phòng trên tuyến = Trưởng phòng; Phó phòng duyệt khi được ủy quyền"; thêm NT-6b-14 "An ủy quyền cho Lan; Lan thấy hàng chờ, duyệt GV-0147; lịch sử ghi 'Vũ Thị Lan (ủy quyền của Nguyễn Văn An)'".

**N-V08 · Loại 1, 4 · Điểm K: các điểm chưa định** — trần của tiêu chí "cá nhân và phòng" (K07, K21) tính chung hay tách giữa K cá nhân và K phòng (5f:42 cộng mọi hồ sơ, GvEvaluation.jsx:384, :387 tách); "việc của kỳ" chưa định nghĩa (5f:80); hồ sơ K liên kết Dự án (6e:36; K-1102, K-1104) mà KH:845 không cho `diem_k` mở rộng `du_an`; "+ Lập hồ sơ K phòng" (6e:56) dẫn sang 5f mà 5f không có biểu mẫu K phòng; "Điểm HĐ" (6e:24, :36) và "Điểm duyệt" (5f:34) là một trường; điểm "Công ty duyệt" ai nhập, nhập ở đâu (6e:97) mà NT-6e-07 vẫn kiểm "Công ty duyệt 3,5". Đề nghị: chốt từng điểm; thêm `du_an` vào enhances của `diem_k`; thêm biểu mẫu K phòng vào 5f; dùng "Điểm duyệt"; "Công ty duyệt" thành bảng riêng của `diem_k` (đích dòng, Lãnh đạo nhập) hoặc bỏ khỏi NT-6e-07.

**N-V09 · Loại 3 · Mã dựa vào "trạng thái mặc định" của mockup hoặc thiếu thao tác** — NT-6a-01, NT-6d-01, NT-6e-11 (biểu mẫu thật mở ra trống); NT-6b-03 (tỉ lệ 60/40 do mockup tự đặt, GvApprovals.jsx:213); NT-6a-07 quá rộng (Lãnh đạo vẫn phải đặt cờ Yêu cầu điều chỉnh, luồng Áp kết quả vẫn ghi dòng Đang thực hiện). Đề nghị: ghi giá trị nhập vào cho từng mã; NT-6b-03 "thêm Phạm Thu Hà, đặt KNL04 Tâm 60%, Hà 40%, rồi Duyệt…"; NT-6a-07 "người dùng sửa trường nội dung của việc Đang thực hiện qua API bị từ chối; cờ Yêu cầu điều chỉnh và luồng Áp kết quả vẫn ghi được".

**N-V10 · Loại 1 · "Xem trước với vai trò" trên biểu mẫu của Chuyên viên** — 6d:17, :25, :38, GvProjectFlow.jsx:666: nếu dựng thật, người dùng tự đổi vai trò hiển thị. Đề nghị: ghi "công cụ của mockup, không dựng", hoặc chỉ cho người Quản lý gói (như 5c:60); NT-6a-09 viết theo người đăng nhập.

**N-V11 · Loại 4 · Thao tác Giao việc chưa có mã** — 5a: Xuất bộ gói, Hủy thay đổi, ảnh chụp khi gỡ; 5b: Xem trước với, Quyền, lọc chip; 5d: đổi Nháp / Đang chạy / Tạm dừng, Lịch sử, Xuất bản; 5e: bấm thẻ số, bấm dòng bảng nhân sự và đơn vị, Đề nghị điều chỉnh; 5f: Nhắc ngay, Lưu nháp hồ sơ K; 5g: ô tìm; 6a: sửa nháp GV-0148; 6b: đổi chế độ so sánh, Nhắc lại; 6c: Xuất Excel tiến độ, kéo ngày trên dòng thời gian (dữ liệu mẫu không có dự án Nháp), phần xem của Giám đốc; 6d: Bỏ thay đổi của người duyệt; 6e: Chốt lại, Sửa hồ sơ; 6f: tìm đơn vị; 6g: Nhắc, Phân người quản lý, Nhân bản không kèm tệp, nhắc chia sẻ sắp hết hạn, ngưỡng 3 tháng và 1 năm; 6h: Sao chép từ kỳ trước, Kích hoạt, chọn kênh đơn vị; 6i: Xuất Excel, 90 ngày theo tuần, lưới 7 × 24. NT-5a-09 "nhắc hạn và báo cáo tuần chạy đủ" quá mơ hồ. Đề nghị: thêm mã cho từng mục; NT-5a-09 thành "lượt 07:00 nhắc đúng danh sách việc và lượt 15:00 thứ Sáu gửi đúng người chưa báo cáo".

**N-V12 · Loại 1 · 6i: phạm vi dòng của bảng đồng bộ AI và vai trò "Quản trị cổng AI"** — 6i:42, :53 lọc theo đơn vị trong dịch vụ, không phải phạm vi dòng §4.5; không nói `_unit_id` của Phiên AI lấy từ đâu; phiên chưa ghép người dùng thuộc đơn vị nào; vai trò "Quản trị cổng AI" (6i:9) không có trong `permissions`. Đề nghị: gán `_unit_id` lúc đồng bộ theo người dùng MiraiKobo; phạm vi dòng trên bảng; phiên chưa ghép chỉ quản trị cổng AI thấy; chốt vai trò đó là vai trò lõi gán tay.

**N-V13 · Loại 2, 1 · 6i: lệnh hệ thống, trạng thái giấy phép, trường người đóng góp** — 6i:39 "bỏ lệnh hệ thống trước khi ghi" nhưng "Skill lạ" vẫn hiện clear 96, model 18, help 7 (GvAI.jsx:241); lọc khi đồng bộ cần thêm một luồng (trái 1 luồng của `muc_do_dung_ai`); trạng thái "Chưa dùng" cần dữ liệu dùng (GvAI.jsx:367 tính từ phiên, 6i:52 từ bảng Thiết bị); thẻ "Đang hiệu lực" = 5 trong khi chip chỉ 2 người (GvAI.jsx:429); "Người đóng góp skill" (GvAI.jsx:253, :417) không có trường nguồn (6i:43). Đề nghị: chốt lệnh hệ thống ghi kèm cờ và bị loại khỏi chỉ số (hoặc bỏ khi đồng bộ và bỏ khỏi "Skill lạ"); viết công thức trạng thái giấy phép có thứ tự ưu tiên và nguồn "Dùng gần nhất"; đổi thẻ thành "Còn hạn"; thêm trường "Người đóng góp".

**N-V14 · Loại 5, 1 · "Bối cảnh tác nhân" và `/cpcit-task` cần "API vào cho công cụ ngoài" không thuộc giai đoạn nào** — 6i:82, GvAI.jsx:876–883; KH:827 giao cho "Lõi", không có NT; 6i:41, :81 lại lấy mã công việc từ cổng. Đề nghị: ghi "Bối cảnh tác nhân ngoài phạm vi GV, chỉ hiển thị", hoặc giao cho một giai đoạn và thêm NT.

**N-V15 · Loại 2 · 6c: cách gộp "Cả hai", DA-09 dùng KNL04** — "Cả hai (gộp)" lấy trung bình hai tỉ lệ (GvProjects.jsx:288, :291, :299), quy tắc 6c:82 là cộng tử và mẫu; DA-09 dùng KNL04 (GvProjects.jsx:194) trái 6c:50 "dự án cấp phòng dùng 4 KNL cố định". Đề nghị: ghi rõ 61,11% hay 62,96% (17/27) và thêm vào NT-6c-06; đổi KNL04 thành KNL01 hoặc ghi loại dự án của DA-09.

**N-V16 · Loại 2 · 6f: danh sách gói mà `bao_cao_tong_hop` mở rộng, báo cáo `adjustment`, công thức điểm hiệu quả, xuất nhiều trang tính** — 6f:5 cần `hoi_to`, `tai_lieu` mà KH:849, GvPack.jsx:127 không có; báo cáo "Điều chỉnh công việc, dự án" chỉ lấy hồ sơ Điều chỉnh công việc (GvReports.jsx:133); 6f:41 chỉ ghi hai đầu bảng hệ số P1+ … P3-; 6f:63 cần tệp "2 trang tính" mà G4 chỉ xuất theo kiểu xem (KH:416). Đề nghị: thêm `hoi_to`, `tai_lieu` vào KH:849 (hoặc bỏ hai báo cáo); đổi tên báo cáo thành "Điều chỉnh công việc"; ghi đủ công thức và bảng 9 hệ số để tái lập C = 94,25 của Phạm Thu Hà; thêm vào G7 "xuất trang có tiện ích, mỗi tiện ích bảng một trang tính", hoặc chuyển các báo cáo đó thành kiểu xem khóa.

**N-V17 · Loại 4, 2 · 6g: dịch vụ, cách điền Hồ sơ và Ngăn, người tải lên, chủ sở hữu tệp** — 6g không có mục Dịch vụ dù trang Báo cáo theo dõi có 7 thẻ số; không nói Hồ sơ, Ngăn được điền thế nào khi tải vào thư mục lồng nhau hay khi "Di chuyển tới…" (NT-6g-03 "Ngăn điền đúng"); Lê Minh Tâm tải tệp vào DA-07 (GvDocuments.jsx:109, :111, :223) mà không là người phụ trách; người phụ trách "giao 15/11" (:217) còn lịch sử đổi ngày 20/11 (:225); "Chủ sở hữu tệp" (6g:65–66, :78) không có trong mô hình dữ liệu. Đề nghị: thêm danh sách dịch vụ cho 6g; quy tắc "Hồ sơ, Ngăn tính từ chuỗi thư mục cha lúc tải lên hoặc di chuyển"; NT-6g-03 nêu thư mục và kết quả cụ thể; thêm Tâm làm người phụ trách (hoặc quy tắc "thành viên dự án được tải lên"); định nghĩa "Chủ sở hữu tệp".

**N-V18 · Loại 3 · NT-6g-09, -10, NT-6f-01, NT-6i-12 còn mơ hồ** — NT-6g-09 "mở lại kỳ cũ" (mở lại kỳ hay xem ảnh chụp kỳ); NT-6g-10 "sau 10/12/2026" (ngày 10/12 còn mở được không); NT-6f-01 không cho số báo cáo khớp khi gõ "knl", trường được tìm khác nhau giữa 6f:20 và GvReports.jsx:223; NT-6i-12 "sắp theo tên" không nói sắp theo từ cuối của họ tên. Đề nghị: NT-6g-09 "xem lại kỳ đã đóng thấy 3/9 như lúc chốt"; ghi hạn dùng hết lúc 23:59 ngày hạn; NT-6f-01 "5 báo cáo: cv-by-competency, knl-allocation, knl-history, knl-period-summary, ket-qua-cv"; NT-6i-12 "sắp theo tên riêng, so sánh tiếng Việt: An, Hà, Lan, Long, Tâm".

**N-V19 · Loại 2 · 5e thiếu phần mở rộng `tai_lieu`, `muc_do_dung_ai`; Chi tiết công việc dạng tab hay thẻ** — 5e:5–10; GvDocuments.jsx:1097–1102 vẽ dạng tab, 5e dạng cột; 6i:5 ghi "thẻ", 6i:10 "tab". Đề nghị: thêm hai phần mở rộng vào 5e và chọn một kiểu.

**N-V20 · Loại 4 · Bảng "Thành viên dự án" không có trong §11.4** — 6c:50; KH:844. Đề nghị: thêm vào `du_an` ở KH:844.

**N-V21 · Loại 2 · Người dùng để xem trước vai trò Chuyên viên ở 6i** — NT-6i-04 dùng Phạm Thu Hà; 6i:16, :91, GvAI.jsx:400 dùng Lê Minh Tâm. Đề nghị: dùng một người.

## 3. Ghi nhận

- **G-01 · Loại 4 ·** Mã NT-G7 bắt đầu từ 09: `gan_ma_nt.py` coi mã ví dụ "NT-G7-08" ở KH:1011 là mã đã có. Ví dụ ở KH:1011, ADR 0016:27, GLOSSARY:248 trỏ tới mã không tồn tại. Đề nghị: đổi ví dụ thành NT-G7-09, hoặc đánh lại số NT-G7 từ 01 (chưa có kiểm thử nên đánh lại an toàn).
- **G-02 · Loại 5 ·** Cột "Giai đoạn" ở `docs/man_hinh/README.md` khác dòng "Giai đoạn" của 14 màn: 1a, 1c, 3a, 4d, 5a, 5c, 5g, 6b, 6c, 6e, 6f, 6g, 6h, 6i (ví dụ README 6g "G1, G4", tệp "G1, G4, G5, G6, G7"). `gan_ma_nt.py` chỉ đọc tệp màn. Đề nghị: chép lại cột README theo tệp sau khi sửa Phụ lục A.
- **G-03 · Loại 5 ·** Dòng "Giai đoạn" thiếu giai đoạn mà màn có dùng: 5f, 6a, 6d thiếu G6; 6b thiếu G7; 6c thiếu G5, G6; 5b thiếu G7; 5d thiếu G3, G7. Không ảnh hưởng cổng (mã GV không hoãn được) nếu sửa P-C01; chỉ để ghi cho đủ.
- **G-04 · Loại 2 ·** KH §3 (KH:60) "Giao gói … Sử dụng, Quản lý hoặc Ẩn" thiếu "Kế thừa" (GLOSSARY:132).
- **G-05 · Loại 2 ·** KH:790 "khoảng 24 báo cáo", 6f có 22. Đề nghị: "22 báo cáo (2 báo cáo quản trị lõi ở 6h)".
- **G-06 · Loại 2 ·** Mockup chỉ vẽ, nhiều nút chưa có hành vi (GvPack, GvAdmin, GvData, GvAutomation); GvAutomation.jsx:152 dùng trạng thái 'Đang làm' không có thật; menu "Thêm bước" (GvAutomation.jsx:343–348) thiếu mục "Chạy mã" mà KH:477 đòi hiện mờ kèm lý do.
- **G-07 · Loại 2 ·** 6b:10, :91 "trang 8 hàng ở 5c" (5c có 9); 6b:19 "Cộng 4 thẻ là 9" (4 thẻ cộng lại là 3).
- **G-08 · Loại 2 ·** Menu quản trị ở 5a:10, 6h:21 chưa có "Duyệt gói", "Sức khỏe gói", "Triển khai phiên bản" như `shared/nav.js`.
- **G-09 · Loại 2 ·** Tên "CPCIT", "CPC Analytics", `/cpcit-task` (6i) không theo tên "Công ty Demo (CTD)" dùng ở mọi chỗ khác.
- **G-10 · Loại 2 ·** Người bảo trì gói chính thức là "Đội phát triển, Phòng CNTT" (7g:60), không phải hai người cụ thể như 7g:115 yêu cầu.
- **G-11 · Loại 2 ·** Hồi tố ở đơn vị gốc: "Chưa giao" (2d:49) hay "Ẩn" (5a:44, 6h:58).
- **G-12 · Loại 2 ·** Tên nhỏ vênh: "Công việc hồi tố" (6a:157) và "Hồi tố" (KH:847); "Xét duyệt phiếu" (KH:846) và "Xét duyệt phiếu KNL"; câu báo thiếu lý do trả lại khác nhau ở 6b, 6d, 5f, 6e; mở đường dẫn không có quyền trả 404 (6b:87, 5f:91) hay "bị từ chối" (6a:212).
- **G-13 · Loại 2 ·** Số người Phòng Tổng hợp ở 5d:62 (10 chuyên viên) và 6h:26 (12 người); mức KNL "Mức 3" (GvTaskForm.jsx:70) và "P2+" (6e:43).
- **G-14 · Loại 2 ·** Nhãn nhỏ hàng 3–4: 4b:12 "Xuất kiểu xem (CSV, Excel)" và Views.jsx:157 "(CSV, Excel, JSON)"; nút "Webhook N" (4c:8) không có trên thanh công cụ 3a:21; "Lưới · Tất cả phiếu" (4b, 4c) và "Tất cả" (3c); thiết bị phòng 1A khác giữa Tables.jsx:115 và Fields.jsx:72; NT-4d-03 "Hồ sơ chờ duyệt" và bảng 4d "Hồ sơ: chờ duyệt, kết quả duyệt".
- **G-15 · Loại 3 ·** Nghiệm thu yếu: NT-3a-06 (cả 7 dòng đều qua bộ lọc, không loại dòng nào); NT-3a-10 phụ thuộc trạng thái sau NT-3a-01 (3A từ 10 lên 12); NT-4c-02 không nói trạng thái ban đầu của YC-0393; NT-3b-07 "đợt 1 khoảng 60 hàm" không phải tiêu chí kiểm.
- **G-16 · Loại 2 ·** 7a: số phản hồi không có liên kết (MakerPacks.jsx:236–239) dù 7a:72 nói bấm thì mở 7f; hộp đề nghị loại mới có câu "trả lời trong 10 ngày làm việc" (MakerPacks.jsx:415) mà mô tả không có; 7g:85 nói hàng số "như 7a" nhưng mở đầu "2 gói đang chạy", 7a:20 "3 gói".
- **G-17 · Loại 2 ·** 7a:50 quyền dựng "Do Nguyễn Văn An cấp", 7a:63 nói quyền dựng do quản trị đơn vị cấp. Đề nghị: ghi trong dữ liệu mẫu An kiêm quản trị đơn vị Phòng Tổng hợp.
- **G-18 · Loại 1 ·** KH:627, ADR 0011:9 chỉ coi "công cụ trợ lý ghi nháp" là quyền xin; 7b:35 liệt kê "công cụ trợ lý chỉ đọc" là quyền.
- **G-19 · Loại 4 ·** Phiếu kiểm ở 7d thiếu "ước tính số dòng và lượt chạy" mà KH:635 yêu cầu.
- **G-20 · Loại 2 ·** Đăng ký suất ăn "2 đơn vị" (7a:32): nếu tầng Trong đơn vị gồm cả đơn vị con thì Tổ Lễ tân cũng tính, thành 3; "76 = 12 + 64" phụ thuộc 12 người có gồm Tổ Lễ tân không.
- **G-21 · Loại 2 ·** Phòng Kế toán (14 người, MakerStudio.jsx:206) không có trong cây 2d:47.
- **G-22 · Loại 2 ·** 2e:7 "Trần Minh Quân · Quản trị", danh sách chuẩn ghi "Quản trị hệ thống".
- **G-23 · Loại 2 ·** Tên tiện ích "Hồ sơ chờ duyệt" (2c:18, :36) trùng mục menu lõi cùng tên (hộp của người duyệt). Đề nghị: "Hồ sơ của tôi đang chờ duyệt".
- **G-24 · Loại 4 ·** 1c:52 không nhắc luồng của gói chạy bằng danh tính gói (KH:182); §4.7 và ADR 0007 thiếu dòng "biểu mẫu đích dòng chạy với quyền người gửi".
- **G-25 · Loại 2 ·** Cây ở 6f:44 có khoảng 19 đơn vị, trong khi các màn nói 38 đơn vị; mã `CTD.CNMT.PKD` là mã cố ý chưa ghép.
- **G-26 · Loại 2 ·** 6f:33, GvReports.jsx:147 gọi bảng "Kết quả KNL", KH:846 gọi "Kết quả kỳ KNL"; "Lượt sử dụng skill" 231 (GvAI.jsx:422) trong khi cộng từng skill được 223; GvAI.jsx:437 rút gọn tên việc.
- **G-27 · Loại 2 ·** Biểu mẫu báo cáo tuần ở 6c (GvProjects.jsx:930–950) ít trường hơn ở 5f. Đề nghị: ghi "dùng chung biểu mẫu Báo cáo tuần của 5f".
- **G-28 · Loại 2 ·** Tên bí mật không có danh sách chuẩn: `HRM_CSDL_DOC`, `GIAOVIEC_CSDL_DOC`, `LCT_TOKEN`, `HRM_API_KEY`, `TBI_TOKEN`, `zalo_bep_token`, `zalo_xe_token`. Đề nghị: đưa vào `docs/du_lieu_mau.md` (P-C05).
- **G-29 · Loại 2 ·** Vai trò "Cộng tác viên", "Thực tập sinh" (NT-2a-02), "Nhân viên" (2c) không có trong danh sách vai trò (P-C06).

## Phụ lục A. Mã NT cần đổi giai đoạn

Ràng buộc: `xuong/dieu_phoi/chay.py:141–142` chỉ hoãn một mã sang giai đoạn có trong `giai_doan_lien_quan` của mã đó và muộn hơn theo thứ tự G0…G9, GV. Mã kế hoạch có `giai_doan_lien_quan` chỉ là chính giai đoạn của nó. Mã màn hàng 5–6 (GV) không hoãn được đi đâu.

### A.1. Không hoãn được: phải sửa dòng hoặc sửa dòng "Giai đoạn" của màn trước khi đóng băng

| Mã NT | Giai đoạn chính [liên quan] | Cần phần nền của | Đề nghị |
|---|---|---|---|
| NT-G2-05 | G2 [G2] | G6, G7, G8 | Viết lại cho G2 (xem P-C03); phần trang, luồng, tiện ích đã có ở NT-LT-05, NT-LT-08, NT-1d-07 |
| NT-G4-01 | G4 [G4] | G5 (Biểu mẫu là kiểu xem thứ 6) | "Hiện đúng 9/41 phiếu ở lưới, thẻ, kanban, lịch, dòng thời gian"; NT-3c-01 sửa giống vậy |
| NT-1a-09 | G2 [G1, G2] | G3 (trường công thức) | Viết lại với một trường Văn bản tự thêm |
| NT-1a-13 | G2 [G1, G2] | G7 (tệp xuất gói) | Bỏ vế "tệp xuất gói" |
| NT-1b-03, -11, -12 | G2 [G2] | G7 (tệp gói, trang, người quản lý gói) | Thêm "G6, G7, G8" vào 1b:4, rồi hoãn sang G7 |
| NT-1b-07, -08, -09 | G2 [G2] | G6, G7, G8 ("Dùng ở" có trang, luồng, tiện ích) | Như trên, hoãn sang G8 |
| NT-2b-10 | G7 [G7] | G9 (kiểm tự động) | "Nhập tệp gói có bước gọi mã máy chủ chưa khai: bị từ chối khi nhập, nêu mã, không ghi gì"; sửa 2b:72, :83 "G7 kiểm bốn luật D3 khi nhập; từ G9 chạy phiếu kiểm đầy đủ" |
| NT-2d-06 | G7 [G7] | G9 (Theo đợt) | Viết lại theo P-K13 |
| NT-2d-09, -11, -12, -13 | G7 [G7] | GV (nội dung Bộ Giao việc) | Thêm "GV" vào 2d:4 rồi hoãn sang GV; hoặc ghi ở Dữ liệu 2d "ở G7 các mã gói Giao việc là manifest giả lập tối thiểu" và viết lại bốn mã không dùng nội dung gói |
| NT-2d-14 | G7 [G7] | G9 (kiểm tự động) | Thêm G9 vào 2d:4, hoãn sang G9; tách vế "trả lại không có lý do thì không gửi được" thành mã G7 mới |
| NT-2e-10 | G7 [G7] | G8 (Ctrl+K) | Bỏ vế Ctrl+K; thêm G8 vào 2e:4 và `NT-2e-12` (G8) "Phạm Thu Hà ẩn 'Văn bản eOffice', Ctrl+K vẫn ra mục này" |
| NT-2e-01..06, -08 | G7 [G7] | mã gói Bộ Giao việc | Ghi ở Dữ liệu 2e "ở G7 dùng manifest giả lập tối thiểu của các gói Giao việc (bảng, trang, mục menu, dịch vụ huy hiệu trả số cố định)" |
| NT-3a-03 | G1 [G1, G4] | G7 (giao gói), G3 (10 trường) | "Phòng khác được cấp quyền xem bảng (§4.5 bước 3) thấy đúng 6 trường đã cấp; Ghi chú nội bộ ẩn ở lưới, API, trợ lý"; ý giao gói để NT-G7-13 |
| NT-3a-05, NT-4b-05 | G1 [G1, G4] | G2 (bảng đồng bộ Nhân viên), G3 | Đổi "bảng Nhân viên" thành "bộ dữ liệu có cờ chỉ đọc"; phần "bảng đồng bộ thêm được trường công thức" chuyển sang 1a |
| NT-3b-04 | G1 [G1, G3] | G5, G6 | Thu hẹp còn lưới, nhập, API; thêm dòng tương ứng vào 3d (G5) và 3e (G6) |
| NT-3b-09 | G1 [G1, G3] | G4 (tệp xuất), G6 (webhook) | Bỏ "tệp xuất (4b), webhook (4c)" (đã có NT-4b-10, NT-4c-07) |
| NT-3b-11, NT-4b-03 | G1 [G1, G3] / [G1, G4] | G7 (ảnh chụp) | Bỏ phần ảnh chụp (NT-4a-11 đã kiểm), hoặc chuyển `snapshots` sang G1 (P-C19) |
| NT-3c-06 | G4 [G4] | G7 ("người quản lý gói") | Viết lại theo P-C06: Lê Minh Tâm chỉ xem, Nguyễn Văn An có quyền quản lý bộ dữ liệu |
| NT-3d-03 | G5 [G5] | G3 ("Còn trong định mức" là công thức) | Viết lại: định mức là trường số, quy tắc của loại hồ sơ kiểm "số đề nghị ≤ định mức còn lại" |
| NT-3d-11, NT-4b-07 | G5 [G5] / G1 [G1, G4] | G6 (luồng) | Chuyển sang 3e |
| NT-4c-11 | G6 [G6] | G7 (tệp xuất gói) | Bỏ vế "tệp xuất gói" hoặc thêm G7 vào 4c:4 |
| NT-6h-14, NT-6h-15 | GV | Phần lõi "ngoài kế hoạch này" (KH:819: SSO, trang "Chưa phân quyền"; đồng bộ eOffice/HRM của lõi) | Bỏ, hoặc chuyển sang một mục lõi riêng có giai đoạn |
| Mã GV cần G3 | GV | G3 | Sửa P-C01 (G6 ← G3) |
| NT-5b-10, NT-5c-13, NT-5g-09, NT-6h-01, NT-6h-02 | GV | G9 (lớp tùy biến) | Viết lại theo P-C10 |

### A.2. Hoãn được: đề nghị vai lập kế hoạch đặt sẵn trong `exec-plans/hoan.json`

| Mã NT | Từ → sang | Lý do |
|---|---|---|
| NT-4d-01..06, -08..11 | G0 → G8 | Bình luận (G1), hồ sơ (G5), luồng (G6), email gom, trung tâm thông báo, Ctrl+K (G8). Nên sửa ngay 4d:4 theo P-C04 thay vì hoãn |
| NT-3a-06, NT-3a-09 | G1 → G4 | Lọc lồng nhóm, gom nhóm, dòng tổng; liên kết chia sẻ có hạn |
| NT-3b-01, -02, -03, -06, -07, -08, -12 | G1 → G3 | Công thức, trường Đếm, liên kết, Tạo lúc, Số tự tăng |
| NT-3b-10 | G1 → G3 (hoặc giữ G1) | Tùy cách chốt thẻ Nâng cao (N-N02) |
| NT-4a-03, -05, -06, -09, -10, -11 | G1 → G7 | Trang, gói, ảnh chụp (nếu không chuyển `snapshots` sang G1) |
| NT-4a-01 | giữ G1 nếu `views` sang G1 (P-C19), nếu không thì G1 → G7 | "2 kiểu xem" vào thùng rác |
| NT-4b-09..13 | G1 → G4 | Xuất |
| NT-1c-02, -03, -08 | G2 → G8 | Tiện ích |
| NT-1c-05, -07, -09 | G2 → G6 | Luồng, webhook vào |
| NT-1c-10 | G2 → G6 | Công cụ ghi nháp; thêm việc này vào G6 trước |
| NT-1c-11 | G2 → G7 | Trang |
| NT-1c-06 | giữ G2 | Bỏ cụm "hay bước Gọi HTTP" (đã có NT-G6-03) |

## Phụ lục B. Chỗ phụ thuộc ADR 0010 và ADR 0011 (đang ở dạng đề xuất)

**ADR 0010 (người dùng dựng gói bằng loại có sẵn; chỉ đội phát triển viết loại mới):**
- Kế hoạch: KH:590–599 (hai tầng dựng), :611–621 (xưởng dựng gói), :633 (kiểm tự động "không chạy mã"); P-C11 (tổng hợp khai báo không nhận SQL thô).
- Màn: 7a (quyền dựng, đề nghị loại mới), 7b:76, 7d:23.
- Mã: NT-G9-01 ("không cần lập trình viên"), NT-G9-02, NT-7b-03.
- GLOSSARY: Người dựng, Loại, Xưởng dựng gói.
- Không chốt thì: KH:599 "không có đường viết mã riêng trong gói" mất căn cứ; kiểm tự động của G9 không đủ để duyệt gói.

**ADR 0011 (gói chạy bằng danh tính gói với quyền cấp lúc cài):**
- Kế hoạch: KH:182, :622–631; §5 `pack_permissions`, `pack_install_grants` (KH:312–313).
- Màn: 7a:78, 7b:30–35, :77, 7c:59, 7d:25, 7e:42, 7f:45–50, :75–77.
- Mã: NT-7b-03, NT-7f-01..03, NT-G9-01 (cấp quyền), NT-G9-03; và mọi mã có luồng của gói chạy từ G7 (P-C09: NT-G7-17, NT-GV-05, NT-5d-14, NT-6a-04, -08, -12, NT-6b-03..06, NT-6c-10, -11, -14, NT-6d-04, -11, -13, -15, NT-6e-09, -12, NT-6g-05, -12, NT-6i-09).
- Mục báo cáo phụ thuộc: P-C09, P-K04, N-C13, G-18.
- GLOSSARY: Quyền gói xin, Danh tính gói; mâu thuẫn với GLOSSARY:90 và ADR 0007:10 ("luồng chạy với quyền người xuất bản").
- Không chốt thì: phải ghi luồng của gói chạy với quyền ai (đề nghị thay thế ở P-C09), bỏ NT-G9-03, viết lại 7f.

## Phụ lục C. Mục "Cần bổ sung" trong mô tả màn

| Vị trí | Nội dung | Trạng thái | Đề nghị |
|---|---|---|---|
| 1c:70 | Xác thực và giới hạn của webhook vào | Đã giải ở KH:472 | Xóa; thêm mã nghiệm thu (N-C05) |
| 2c:95 | Dịch vụ gộp chưa có trong `service_types` | Còn mở | Thêm vào §4.1 (N-C01) |
| 2d:132 | Giá trị cài đặt theo ngày hiệu lực chưa có chỗ hiện | Còn mở | Thêm cột "Hiệu lực từ" vào thẻ Cài đặt theo đơn vị (G7), hoặc ghi chỉ sửa ở 6h |
| 2e:136–140 | Cột của `nav_layouts`, `user_nav_prefs`, quyền quản lý menu, hàng "Mục mới từ gói" | Đã giải ở KH:302–303, :539, :543, :546 (trừ chỗ lưu "Gần đây") | Xóa; chép cột từ KH vào Dữ liệu 2e; "người có quyền quản lý menu" (2e:8, :9, :70, :129, :130) đổi thành "quản trị đơn vị"; chỗ lưu Gần đây theo P-C19 |
| 3b:109 | Chưa vẽ ví dụ hàm tra cứu theo ngày hiệu lực | Ghi nhận | Thêm một mã G3 cho hàm này |
| 3e:109 | Tự tắt sau 5 lỗi, người nhận thông báo | Đã giải ở KH:481 (người nhận: P-N16) | Xóa |
| 4a:92 | Số ảnh tối đa, giữ lâu hơn 30 ngày | Đã giải ở KH:304 | Xóa (N-N01) |
| 4d:99 | Loại đối tượng của Ctrl K | Đã giải ở KH:576 | Xóa (N-N08) |
| 5f:99–100 | Sửa hàng loạt trên trang | Đã có ở KH:823 nhưng chưa vào G7 | Xóa; thêm vào G7 (N-C18) |
| 6b:95–96 | Mở lại để nhập lại hồ sơ | Còn mở (KH:813 chưa gắn giai đoạn) | Gắn vào G5 (N-C18) |
| 6c:108–110 | Điều chỉnh dự án; giờ chụp tiến độ | Đã giải ở KH:844 | Xóa; làm theo P-V11, P-V16 |
| 6d:125–128 | Người theo dõi, ủy quyền, Kinh phí dự kiến | Hai ý đầu đã có ở KH:443 nhưng chưa có bảng (P-C08) và mã (N-V07); Kinh phí còn mở | Xóa hai ý đầu; thêm "Kinh phí dự kiến" vào `du_an` ở KH:844 |
| 6e:95–97 | Bảng kết quả KNL; điểm "Công ty duyệt" | Ý 1 giải theo P-V13; ý 2 còn mở | Xóa ý 1; chốt ý 2 theo N-V08 |
| 6f:79–81 | Tổng hợp SQL; nơi lưu Pi | Trích câu không có trong KH; Pi đã ghi ở KH:846 | Xóa; làm theo P-C11, P-V13 |
| 6g:103–105 | 50 MB; trình soạn khung thư mục (đổi cha, chặn vòng) | 50 MB đã có ở KH:330; ý 2 còn mở | Xóa ý 1; thêm vào G4 "đổi cha trong kiểu xem cây, chặn vòng" kèm một mã |
| 6h:134–138 | Ghép người nhận Zalo; kênh theo đơn vị; thêm trường vào bảng của gói | Ý 1 đã có ở KH:474; ý 2, 3 còn mở | Xóa ý 1 (N-V05); ý 2 theo P-V14; ý 3 theo P-C10 |
| 6i:102–104 | Tổng hợp SQL; Công việc AI | Ý 2 đã chốt ở KH:850 | Xóa; làm theo P-C11, P-V23 |
