# Xử lý báo cáo soát đặc tả (kế hoạch 13.6, bước 2)

Mỗi nhóm ghi phần của mình theo `lo_trinh/soat_dac_ta.md`. "KH" là `docs/ke_hoach_nen_tang_du_lieu.md`.

## Nhóm Chung

### Quyết định chung mà các nhóm sau dựa vào

- **Đồ thị giai đoạn:** G2 cần G0, G1; G6 cần G1, G2, G3, G5 (`lo_trinh/do_thi.json`, KH §6 "Phụ thuộc"). G7, G8, G9, GV nhận G3 qua G6.
- **Dữ liệu mẫu chuẩn:** `docs/du_lieu_mau.md` + `data/mau_chuan/` là một phần của kế hoạch; màn vênh thì sửa màn. Chỉ thêm, không sửa dữ liệu demo cũ.
  - 38 đơn vị **kể cả Công ty Demo** (`CTD`, gốc, 0 người riêng), tổng 1.240 người; mã đơn vị = mã eOffice `CTD.*`. 18 đơn vị có tên trên màn + 19 đơn vị nền (từ `CTD.PNS`). Chi nhánh Miền Trung có đúng 2 đơn vị con. `CTD.CNMT.PKD` không phải đơn vị (mã cố ý chưa ghép).
  - Số người riêng từng đơn vị theo 7h/2d: Phòng Tổng hợp 12 (1 trưởng, 1 phó, 10 chuyên viên), Tổ Lễ tân 3, Tổ Văn thư – Lưu trữ 4, Phòng Vận hành hệ thống 58…; Phòng Tổng hợp + Tổ Lễ tân = 15 người.
  - 18 người có tên (Trần Quốc Bảo, Nguyễn Văn An, Vũ Thị Lan, Phạm Thu Hà, Đỗ Văn Long, Lê Minh Tâm, Trần Minh Quân, Phan Thị Ngọc (mới, nhóm an toàn thông tin), Hoàng Gia Huy, Phạm Đức Cường, Bùi Đức Thắng, Trịnh Thu Trang, Đặng Quang Vinh, Lê Thị Hoa, Vũ Hoàng Nam, Hoàng Văn Em, Ngô Quốc Khánh, Lý Thanh Sơn) với tên đăng nhập, mã NV `NV-0000`, đơn vị, vai trò; còn lại là "Người mẫu <mã> <số>".
  - Mã NV theo 6h (GvAdmin): An NV-0107, Hà NV-0412…; Lê Thị Hoa NV-0047, Phạm Đức Cường NV-0105, Hoàng Văn Em NV-0158 (thêm gạch ngang).
  - Người kiêm nhiệm: Hoàng Văn Em (Phòng PTPM, kiêm Phòng Kinh doanh). Quản trị đơn vị: Nguyễn Văn An (Phòng Tổng hợp), Hoàng Gia Huy (Phòng Kỹ thuật). Nhóm duyệt kho: Trần Minh Quân. Nhóm an toàn thông tin: Phan Thị Ngọc. Người dựng: Phạm Thu Hà. Gói chính thức: chủ gói Phòng CNTT, người bảo trì Người mẫu CNTT 002, 003.
  - Giao gói Bộ Giao việc lấy 5a làm chuẩn: Giao việc chỉ Ẩn ở Phòng Kinh doanh, **37/38 đơn vị**; Chi nhánh Miền Trung không Ẩn gói nào của bộ. Nhắc hạn, Báo cáo tuần, Điểm K, Dự án cũng 37 đơn vị.
  - Bảng mẫu: Danh mục phòng họp (7 dòng, 10 trường, 3A sức chứa 12), Lịch đặt phòng (128 dòng, 7 trường: Bắt đầu, Kết thúc là ngày giờ; "Ngày, Khung giờ" chỉ là cách hiện), Yêu cầu sửa chữa (41 dòng, 10 trường gốc; 5 dòng của 1d là chuẩn; YC-0393 do Lê Minh Tâm phụ trách; Mức độ chỉ Bình thường, Khẩn; bộ lọc mẫu 3c cho **11 / 41**, kanban Mới 3, Đang xử lý 4, Chờ vật tư 2, Hoàn thành 2; Hà phụ trách YC-0409, YC-0412).
  - 13 mã máy chủ đã khai kèm loại, máy giả lập, giai đoạn cần; mã lịch công tác là `lich_cong_tac`. Tên bí mật hệ thống viết hoa, tên bí mật gói xin viết thường.
- **Đồng hồ chuẩn:** thứ Sáu 04/12/2026 09:00 (+07:00) ở `app_clock`. Màn dùng giờ khác (2d, 7e, 7g, 7h: 05/12/2026 10:30) phải ghi rõ ở đầu phần Dữ liệu. Ngày làm việc: thứ Hai–thứ Sáu trừ `holiday_calendars` (README màn, KH G9, GLOSSARY).
- **Đối chiếu GIAOVIEC** (quyết định 4, đã cập nhật: người duyệt đưa mã nguồn GIAOVIEC thay cho bộ dữ liệu): chạy GIAOVIEC từ mã nguồn trong CI trên bộ dữ liệu đối chiếu do xưởng sinh; mã GIAOVIEC chỉ ở kho riêng tư `KHO_GIAOVIEC`; CSDL của nó là `giaoviec_csdl`; xem `docs/du_lieu_mau.md` mục 10; KH §11.3, §11.5 (thêm NT-GV-10..12), §13.4, §13.5, ADR 0016. Dữ liệu minh họa của màn 5–6 khác bộ dữ liệu GIAOVIEC; NT của màn 5–6 kiểm trên dữ liệu minh họa.
- **Vai trò:** GLOSSARY mục "Người và vai trò"; `unit_roles` ở KH §5 G1 (`lanh_dao`, `chuyen_vien`, `giam_doc`, `quan_tri_don_vi`, G9 thêm `xay_dung_goi`); §4.5 bước 1; bảng phân vai KH §12.1. Không dùng "Quản trị" trơn trong cột "Ai"; không dùng "Nhân viên", "Cộng tác viên", "Thực tập sinh" làm vai trò.
- **Quyền Quản lý trên bộ dữ liệu** (§4.5 bước 3, GLOSSARY): thay cho "người quản lý gói" ở G4–G6 và "mức Quản lý dữ liệu của phòng".
- **Mức Quản lý của gói ở đơn vị** (KH G7, 5a Quy tắc, GLOSSARY): Lãnh đạo hoặc Quản trị đơn vị; chỉ sửa cài đặt gói theo đơn vị, dòng danh mục, nhân bản trang của gói. Công thức, sơ đồ trạng thái, tuyến duyệt, luồng, trường của gói chỉ đổi bằng bản mới. Lớp tùy biến từ G9.
- **Vòng đời hồ sơ** (KH G5 "Vòng đời hồ sơ", GLOSSARY "Trạng thái hồ sơ", "Dòng gắn kèm", "Áp kết quả"): trạng thái Nháp, Chờ duyệt, Đã duyệt, Đã trả lại, Từ chối, Đã hủy, Đã đóng vì việc bị hủy; lõi hồ sơ đổi dòng gắn kèm khi gửi, trả lại, tự đóng; khi duyệt chỉ luồng Áp kết quả đổi dòng; lớp dữ liệu chặn ghi trạng thái ngoài bước chuyển đã khai; chỉ sửa hồ sơ khi Nháp hoặc Đã trả lại; Chờ duyệt thì khóa (muốn sửa thì rút về Đã hủy); sau duyệt là hồ sơ mới trỏ tới hồ sơ cũ.
- **Loại hồ sơ, ủy quyền, mã hồ sơ:** bảng `request_types`, `approval_delegations` ở §5 G5. Mã hồ sơ = tiền tố + 4 chữ số theo loại; tiền tố Bộ Giao việc ở KH §11.4: DX, ĐC, GH, HC, BG, DN, HCT, GHD, NTD, K, KNL, HT.
- **Danh tính gói** (ADR 0011 chốt): luồng của gói chạy bằng danh tính gói từ G7, ghi được bảng của gói và bảng của gói khác đã khai quyền ghi; quyền xin và hộp cấp quyền thêm ở G9. Trang và biểu mẫu của gói chạy với quyền người xem giao với quyền đã cấp.
- **Dịch vụ:** tổng hợp khai báo và gom theo cây đơn vị là loại dịch vụ của G2 (không nhận SQL); dịch vụ gộp có ánh xạ trường, một dịch vụ con lỗi thì cả dịch vụ lỗi; tham số bắt buộc mà trống thì lỗi.
- **Cách triển khai:** bảng chung ở KH §4.8 và ADR 0012: thêm "Chuyển một lần"; bản lớn bắt buộc "Đơn vị chọn ngày"; bản nhỏ cần duyệt khóa "Tự động ban đêm".
- **Mã kế hoạch trùng mã màn:** mã kế hoạch ghi "xem NT-…", một kiểm thử ghi cả hai mã (GLOSSARY "Mã nghiệm thu").
- **Nghiệm thu trợ lý:** kiểm phần hệ thống, không kiểm hiểu câu (§4.6).

### Từng mục

- P-C01: đã sửa: G6 cần thêm G3; KH "Phụ thuộc" và sơ đồ vẽ lại; ghi chú kiểu xem cây ở G4 (G3 chưa xong thì làm ở G7) (`lo_trinh/do_thi.json`, KH §6).
- P-C02: đã sửa theo phương án đầu: G2 cần G0, G1; bỏ ý làm song song (`lo_trinh/do_thi.json`, KH §6). Hệ quả: `xuong/tests/test_dieu_phoi.py::test_mo_khoa_theo_do_thi` trượt vì còn ghi cứng `mo_khoa == ["G1", "G2"]` sau G0; nhóm này không được sửa `xuong/`. Cần sửa dòng 27 thành `["G1"]` (G2, G3, G4 mở sau G1).
- P-C03: đã sửa phần kế hoạch: NT-G2-05 viết lại cho G2 (dịch vụ "Phiếu chưa xong" hai nơi dùng gọi qua API); NT-G4-01 bỏ kiểu xem biểu mẫu; mã GV cần G3 giải bằng P-C01. Các dòng màn của Phụ lục A (1a, 1b, 2b, 2d, 2e, 3a, 3b, 3c, 3d, 4b, 4c, 6h, 5b, 5c, 5g) do nhóm màn sửa (xem dưới).
- P-C04: đã sửa: dòng "Giai đoạn" của 4d lấy G8 làm chính; NT-4d-07 gắn nhãn **[G0]** (4d). Không thêm NT-G0 riêng cho thông báo vì NT-4d-07 đã ở G0.
- P-C05: đã sửa: viết `docs/du_lieu_mau.md` và `data/mau_chuan/` (đơn vị, người, người mẫu, vai trò, máy chủ, bí mật, giao gói, ba bảng mẫu, đồng hồ); thêm NT-G0-09 "`init.sh` nạp dữ liệu mẫu chuẩn mà kiểm thử cũ vẫn qua"; KH §4.7 danh sách mã máy chủ trỏ về tệp này; README màn ghi quy tắc dùng dữ liệu mẫu và đồng hồ. Số vênh trên các màn: xem "Còn cần sửa theo".
- P-C06: đã sửa: `unit_roles` ở §5 G1; §4.5 bước 1; GLOSSARY mục "Người và vai trò" (Lãnh đạo, Chuyên viên, Giám đốc, Quản trị hệ thống, Quản trị đơn vị, Nhóm duyệt kho, Nhóm an toàn thông tin, Chủ dữ liệu, Đơn vị đang làm việc, Vai trò theo đơn vị); §12.1 viết lại theo đề nghị; KH G7 menu và G9 (người dựng, người cài, ai dừng triển khai); 5a Quy tắc (mức Quản lý). Màn 2d, 7h, 3c, 3e, 4c, cột "Ai" còn cần sửa theo.
- P-C07: đã sửa: "Vòng đời hồ sơ" ở KH G5; GLOSSARY "Trạng thái hồ sơ", "Dòng gắn kèm", "Áp kết quả"; thêm NT-5c-15; 5g:39 "Đã trả lại". Các chỗ còn lại ở màn và mockup hàng 5–6 còn cần sửa theo.
- P-C08: đã sửa: `request_types`, `approval_delegations` ở §5 G5; KH G5 "Loại hồ sơ mới khai được bằng cấu hình (quản trị đơn vị ở G5, trong gói từ G7)"; 3d:5 (3d). Hai thủ tục lõi cũ vẫn khai bằng mã.
- P-C09: đã sửa theo nhánh chốt ADR 0011: KH §4.7, G7 (danh tính gói từ G7), G9; ADR 0011 (thêm biểu mẫu, đoạn G7/G9), ADR 0007:10, GLOSSARY "Luồng tự động", "Danh tính gói", "Quyền gói xin"; 1c:52. NT-G9-03 giữ; thêm NT-G7-19.
- P-C10: đã sửa phần chung: KH G7 "mức Quản lý của gói ở đơn vị", §11.4, 5a Quy tắc, GLOSSARY; NT-G7-13 sửa cho khớp (nhân bản trang), thêm NT-G7-20. Viết lại 5b:48–49, 5c:54–60, 5d:72–78, 6h:65 và NT-5b-10, NT-5c-13, NT-5g-09, NT-6h-01, NT-6h-02 thành kịch bản "bản mới của gói": nhóm Bộ Giao việc.
- P-C11: đã sửa: KH §11.2, §11.2 đoạn cuối, §4.1 `service_types`, §4.7 (định nghĩa hai loại), G2 "Bổ sung từ GIAOVIEC" và NT-G2-06, NT-G2-07. Quyết định riêng: hai mã G2 kiểm trên bảng Yêu cầu sửa chữa của dữ liệu mẫu chuẩn, không trên số của 6f (6f cần dữ liệu Giao việc chỉ có ở GV; số 6f do NT-6f-* kiểm). Xóa 6f:80, 6i:103 và đổi "tổng hợp SQL" ở 6f:57: nhóm Bộ Giao việc.
- P-C12: đã sửa: §4.6 thêm quy tắc; NT-3a-10, NT-2c-04 viết lại theo đề nghị (3a, 2c); NT-G1-04, NT-G8-03 trỏ tới hai mã đó. NT-1b-10, NT-1c-10 còn cần viết lại cùng kiểu: nhóm nền tảng.
- P-C13: đã sửa theo quyết định 4: `docs/du_lieu_mau.md` mục 5 (máy giả lập, nhật ký yêu cầu, giai đoạn dựng) và mục 10 (bộ dữ liệu GIAOVIEC); KH §11.3, §11.5 (giữ "khớp GIAOVIEC trên cùng dữ liệu", thêm NT-GV-10..12), §13.1, §13.4, §13.5, §13.6, ADR 0016:46; G2, G6 có việc dựng máy giả lập. NT-5a-12 (số 46/31/11/3/2 → `doi_soat.json`) và việc ghép đủ loại hồ sơ chờ ở 5a:50: nhóm Bộ Giao việc.
- P-C14: đã sửa: KH đầu tệp, §13.1, §13.6 bước 3 ghi `third_party/baserow-a26c5ce/`; NT-G3-01 trỏ tới đó. Chưa làm: đặt mã Baserow vào kho và ghi đường dẫn vào AGENTS.md (việc hạ tầng của người, nhóm này không được sửa AGENTS.md).
- P-C15: không sửa ở nhóm này: Phụ lục C thuộc các nhóm màn. Phần cần kế hoạch đã làm: 2c:95 (N-C01), 3b:109 (NT-G3-04), 5f:99–100 (G7), 6b:95–96 (G5), 6d:125–128 hai ý đầu (P-C08), 6f:79–81 và 6i:102–104 (P-C11), 6g:103–105 (G4, NT-G4-04), 6h:134–138 ý 3 (P-C10), 2e:136–140 phần "Gần đây" (P-C19). Còn "Kinh phí dự kiến" ở `du_an` (KH §11.4): nhóm Bộ Giao việc.
- P-C16: đã sửa: NT-G1-05..08 (cột hệ thống, `_unit_id`, Chuyển đơn vị, `objects_for`), NT-G6-05 (đơn vị của dòng do luồng tạo). Thêm "Chuyển đơn vị" vào Thao tác 3a và ô "Đơn vị sở hữu dòng" ở bước 1 của 4b: nhóm nền tảng.
- P-C17: đã sửa: KH:382 (biểu mẫu kết nối theo mã máy chủ, tên bí mật, 6 chế độ SSL), G5 (chuyển trang), G7 (mở trang, Liên kết, Khung nhúng không nhận HTML) kèm NT-G5-07, NT-G7-24. 2e (Liên kết lưu mã máy chủ + đường dẫn con), MenuConfig.jsx, 3d, 2a: nhóm màn.
- P-C18: đã sửa NT-G4-03 (icalendar, 11 sự kiện theo bộ lọc mẫu mới). NT-3c-09, NT-4b-09: nhóm nền tảng, dùng 11.
- P-C19: đã sửa §5: `snapshots`, `views` sang G1 (G4, G7 mở rộng), `pack_rollouts` sang G7 (G9 thêm đợt, ngưỡng), `user_nav_prefs` thêm 3 trang gần nhất; G1 việc và NT-G1-11.
- N-C01: đã sửa §3 (Kết nối, Kiểu xem có cây) và §4.1 (`connection_types` thêm `ical`, `smtp`, `teams`, `internal`; `dataset_types` thêm `core_records`; `service_types` thêm dịch vụ gộp, tổng hợp khai báo, gom theo cây; `view_types` thêm `tree`).
- N-C02: đã sửa: bảng chung ở KH §4.8 và ADR 0012 (thêm Chuyển một lần, cột mặc định và được chọn, khóa Tự động ban đêm với bản nhỏ cần duyệt; bản lớn bắt buộc Đơn vị chọn ngày). Hộp 2d, 7h thêm "Chuyển một lần": nhóm gói và kho.
- N-C03: đã sửa KH §4.8 (quản trị đơn vị thấy đơn vị mình và đơn vị con; ai thấy "< 5"); mã kiểm "< 5" đặt ở kế hoạch là NT-G9-08 thay cho NT-7h-06. Góc nhìn quản trị đơn vị ở 7g: nhóm gói và kho; câu về ADR 0014 với số liệu AI ở 6i: nhóm Bộ Giao việc.
- N-C04: đã sửa KH §5 đầu bảng theo ADR 0015:17.
- N-C05: đã sửa: NT-G0-10..15 (công tắc tính năng, "Đã có bản mới", cảnh báo, 50 MB, `kobo_ddl`, registry), NT-G1-10 (lịch sử 180 ngày), NT-G6-04 (webhook vào), NT-G7-21 (hết hạn chuyển), NT-G7-22 (nhóm dùng thử), NT-G7-23 (Gần đây), NT-G9-09 (lớp tùy biến), NT-G9-10 (ngừng phát triển).
- N-C06: đã sửa KH G6 (giới hạn theo cặp luồng, đơn vị; tự tắt theo đơn vị). Ghi ở 5d "mỗi đơn vị một lượt riêng, chỉ xét việc có `_unit_id` đúng đơn vị": nhóm Bộ Giao việc.
- N-C07: đã sửa: README màn (đồng hồ, ngày làm việc), `docs/du_lieu_mau.md` mục 1, KH G9 (hạn duyệt 3 ngày làm việc), NT-4d-04, NT-GV-05. Các mã phụ thuộc thời gian khác: nhóm màn (xem dưới).
- N-C08: đã sửa ADR 0016:46.
- N-C09: đã sửa: NT-G1-04, NT-G2-01..04, NT-G3-01, -03, NT-G5-01, -02, NT-G7-09..12, NT-G8-01..03, NT-LT-01..08 thành "xem NT-…" của màn; GLOSSARY ghi một kiểm thử ghi cả hai mã. Không thêm trường `trung_voi` (phải sửa `xuong/`). Hai điểm khác giữa NT-LT-08 và NT-1d-07 (P-N05, P-N06): nhóm nền tảng.
- N-C10: đã sửa NT-GV-01..04, -06..09 trỏ sang mã màn theo đúng đề nghị.
- N-C11: đã sửa: quy ước mã hồ sơ ở KH G5 và `request_types`; tiền tố 12 loại ở KH §11.4; GLOSSARY "Mã hồ sơ". Đổi YC-0031/0032 ở 6d:59, HS-2026-xxxx, mã Đề xuất/Hoàn thành, "14 hồ sơ" → 10 ở 6e:34, :83, GvEvaluation.jsx:134: nhóm Bộ Giao việc.
- N-C12: đã sửa §4.5 bước 3 (quyền Quản lý trên bộ dữ liệu, dịch vụ, kết nối), GLOSSARY, KH G6 (ai dựng luồng), G7 (ai dựng trang). 2a ghi theo: nhóm gói và kho.
- N-C13: đã sửa §4.5 bước 3, KH G9, ADR 0011.
- N-C14: đã sửa KH G6 ("Nội dung gửi theo quyền người nhận") và 4d:83; thêm NT-G6-06.
- N-C15: đã sửa KH G6 (chạy thử không gọi thật, không ghi dòng; "Gọi thử" ghi `audit_events`); thêm NT-G6-07. 3e:91, 4c:79, NT-4c-10: nhóm nền tảng.
- N-C16: đã sửa KH §4.7 (cờ bắt buộc, fail-closed, dịch vụ gộp có ánh xạ và lỗi cả khối); trường Lịch đặt phòng chốt Bắt đầu, Kết thúc (`docs/du_lieu_mau.md` 8.2). Cột "Bắt buộc" ở 1b:23, 2a:73, NT-2c-13: nhóm màn.
- N-C17: đã sửa GLOSSARY: thêm khoảng 60 mục (vai trò, hồ sơ, quyền, dữ liệu, trang, gói, Giao việc, phát triển), sửa "Chủ gói" (hai người bảo trì từ tầng Toàn công ty). Không thêm "Rà soát", "Ngăn" vì chưa chắc nghĩa; nhóm Bộ Giao việc thêm nếu cần. Đổi tên ở 5e:6, 6g, 6i, 7g:76: nhóm màn.
- N-C18: đã sửa: khóa sửa theo điều kiện dòng ở G1 (điều kiện như bộ lọc, công thức từ G3) kèm NT-G1-12; mở lại để nhập lại hồ sơ ở G5; sửa hàng loạt trên trang ở G7; §11.2 cập nhật cột giai đoạn.
- G-01: đã sửa ví dụ NT-G7-08 → NT-G7-09 (KH §13.6, ADR 0016, GLOSSARY). Không đánh lại số NT-G7.
- G-02: đã sửa: chép lại cột "Giai đoạn" của `docs/man_hinh/README.md` theo tệp màn (chính, trong ngoặc là liên quan). Nhóm nào sửa dòng "Giai đoạn" của màn thì sửa cột này theo.
- G-03: không sửa: dòng "Giai đoạn" của 5b, 5d, 5f, 6a, 6b, 6c, 6d thuộc nhóm Bộ Giao việc.
- G-04: đã sửa KH §3 thêm "Kế thừa".
- G-05: đã sửa KH §11.1 "22 báo cáo ở 6f (báo cáo quản trị lõi ở 6h)" (không ghi số báo cáo của 6h vì chưa chắc).
- G-17: đã sửa: dữ liệu mẫu ghi Nguyễn Văn An là quản trị đơn vị Phòng Tổng hợp.
- G-18: đã sửa KH G9: công cụ chỉ đọc bảng của gói không phải quyền xin. 7b:35: nhóm gói và kho.
- G-24: đã sửa §4.7, ADR 0007 (biểu mẫu đích dòng chạy với quyền người gửi), 1c:52 (luồng của gói).
- G-25: đã sửa: dữ liệu mẫu 38 đơn vị kể cả gốc; cây 6f là phần đầu; `CTD.CNMT.PKD` không là đơn vị.
- G-28: đã sửa: tên bí mật ở `docs/du_lieu_mau.md` mục 5, 6 và `data/mau_chuan/bi_mat.json`.
- G-29: đã sửa: GLOSSARY "Chuyên viên" tránh "nhân viên, cộng tác viên, thực tập sinh"; dữ liệu mẫu mục 4. NT-2a-02 cần viết lại với vai trò có thật: nhóm gói và kho.
- G-06 đến G-16, G-19 đến G-23, G-26, G-27: không sửa ở nhóm này, thuộc nhóm màn (G-10 dùng người bảo trì đã chốt ở dữ liệu mẫu mục 7).
- Phụ lục A, phần kế hoạch và 4d: đã sửa NT-G2-05, NT-G4-01 (viết lại), mã GV cần G3 (P-C01), NT-4d-01..06, -08..11 (G0 → G8 bằng dòng "Giai đoạn"), NT-4d-07 giữ G0 bằng nhãn. Mã kế hoạch mới có thể cần hoãn: NT-G4-04 (kiểu xem cây cần trường liên kết của G3) ghi sẵn "G3 chưa xong thì hoãn sang G7".
- Phụ lục B: đã sửa theo nhánh "ADR 0010, 0011 đã chốt": không còn chỗ nào ghi ADR này là đề xuất; KH:182, :622–631, §4.5, §4.7, G7, G9, ADR 0007, 0011, GLOSSARY như P-C09, N-C13, G-18. ADR 0010 không cần sửa gì thêm.

### Mã NT

- **Thêm 40:** NT-G0-09..15, NT-G1-05..12, NT-G2-06, -07, NT-G3-04, NT-G4-04, NT-G5-04..07, NT-G6-04..07, NT-G7-19..24, NT-G9-08..10, NT-GV-10..12, NT-5c-15. Tổng 557 mã.
- **Bỏ 0.**
- **Đổi giai đoạn 10:** NT-4d-01..06, NT-4d-08..11 từ G0 sang G8. NT-4d-07 vẫn G0, nay bằng nhãn **[G0]**.
- **Đổi nội dung 45** (đều đang `chua_lam`): 32 mã thành "xem NT-…" (NT-G1-04, NT-G2-01..04, NT-G3-01, -03, NT-G5-01, -02, NT-G7-09..12, NT-G8-01..03, NT-LT-01..08, NT-GV-01..04, -06..09); viết lại NT-G2-05, NT-G4-01, NT-G4-03, NT-3a-10, NT-2c-04, NT-4d-04, NT-GV-05, NT-G7-13; sửa dấu câu NT-G0-08, NT-G5-03, NT-G6-03, NT-G7-18, NT-G9-07.

### Còn cần sửa theo ở màn (cho các nhóm sau)

Nhóm nền tảng (hàng 1–4):
- 1a: Main.jsx mã NV theo dạng `NV-0000` và theo dữ liệu mẫu (Phạm Thu Hà NV-0412, Nguyễn Văn An NV-0107); Phòng Vận hành hệ thống 58 người (không phải 38); bảng `don_vi` 38 dòng gồm cả `CTD`.
- 1b: cột "Bắt buộc" của tham số (N-C16); NT-1b-10 viết lại kiểu P-C12.
- 1c: NT-1c-10 viết lại kiểu P-C12; 1c:47 bỏ "Đã nhận vật tư lúc" (không có trong bảng mẫu).
- 1d: 1d:30 "7 trường" → bảng có 10 trường gốc (5 dòng của 1d vẫn là chuẩn); P-N05, P-N06.
- 2c: tiện ích "Lịch họp và công tác" ánh xạ Bắt đầu, Kết thúc; NT-2c-13 (dịch vụ gộp lỗi một nhánh).
- 3a: thêm "Chuyển đơn vị" vào Thao tác; dữ liệu 3a khớp `docs/du_lieu_mau.md` 8.1.
- 3c: dữ liệu Yêu cầu sửa chữa theo mục 8.3 (11 / 41; kanban 3 · 4 · 2 · 2; YC-0393 phụ trách Lê Minh Tâm; YC-0398, YC-0401 theo 1d; Mức độ Bình thường, Khẩn); NT-3c-01, -03 đổi 9 thành 11; NT-3c-09 theo P-C18 với 11 sự kiện; "người quản lý" trước G7 = người có quyền Quản lý trên bộ dữ liệu; viết lại NT-3c-06 (Lê Minh Tâm chỉ xem, Nguyễn Văn An quản lý); Views.jsx theo.
- 3d: quy tắc chuyển trang chỉ nhận đường dẫn nội bộ hoặc máy chủ đã khai (đã có NT-G5-07 ở kế hoạch).
- 3e, 4c: "người quản lý" như 3c; YC-0393 phụ trách Lê Minh Tâm (3e:56, Automations.jsx); 3e:91 chạy thử không gọi thật; 4c:79, NT-4c-10 "Gọi thử" ghi `audit_events`; NT-4c-02 nói trạng thái ban đầu theo mục 8.3.
- 4a: 4a:49 "khoảng 09:00" → "09:00"; `snapshots`, `views` nay ở G1 (P-C19).
- 4b: ô "Đơn vị sở hữu dòng" ở bước 1; Yêu cầu sửa chữa 41 dòng · 10 trường; NT-4b-09 theo P-C18 với 11 sự kiện; ImportExport.jsx theo (P-N14 với số 11).
- Mã phụ thuộc thời gian cần ghi mốc giờ theo đồng hồ chuẩn: NT-3a-08, NT-3b-01, NT-3c-12, NT-3e-01, -06, NT-4a-02, -04, -06, -10, NT-4b-06, -12, NT-4c-04.
- Cột "Ai": thay "Quản trị" bằng "Quản trị hệ thống" hoặc "Quản trị đơn vị".

Nhóm gói và kho (2b, 2d, 2e, hàng 7):
- 2b:51, 2d:49: bỏ "Chi nhánh Miền Trung Ẩn" ở Giao việc (chuẩn là 5a: chỉ Phòng Kinh doanh Ẩn, 37/38).
- 2d:6–9 thêm quản trị đơn vị (giao gói, chọn ngày nâng cho đơn vị mình và đơn vị con); 2d:58 "Quản trị hệ thống (G7); chủ gói từ G9"; 2d:88, PackManage.jsx:515 khớp bảng cách triển khai mới, thêm "Chuyển một lần"; ghi giờ 05/12/2026 10:30 ở đầu Dữ liệu; trạng thái bản gói bị trả lại nên dùng "Đã trả lại" như hồ sơ (2d:71, :125, 7d:94, 7e:28, :73).
- 2e: 2e:65, :113 "23 người" → 15 (Phòng Tổng hợp 12 + Tổ Lễ tân 3); "người có quyền quản lý menu" → "quản trị đơn vị"; Liên kết lưu mã máy chủ + đường dẫn con (P-C17), MenuConfig.jsx theo; người kiêm nhiệm là Hoàng Văn Em (NT-2e-11); 2e:7 "Quản trị hệ thống".
- 2a: ai tạo, sửa, xuất bản trang tự dựng (KH G7); quy tắc địa chỉ (NT-G7-24); NT-2a-02 viết lại không dùng "Cộng tác viên", "Thực tập sinh"; 2a:73 Lịch đặt phòng dùng Bắt đầu, Kết thúc.
- 7b:35: bỏ "công cụ trợ lý chỉ đọc" khỏi quyền xin (G-18).
- 7g: Giao việc, Nhắc hạn 37 đơn vị (giữ); người bảo trì gói chính thức theo dữ liệu mẫu mục 7; thêm góc nhìn quản trị đơn vị (N-C03); 7g:76 "Hạn ngừng dùng".
- 7h: Dự án dùng ở 37 đơn vị theo mức giao (hiện ghi 30); 7h:126 bỏ "quản trị đơn vị" hoặc cho họ vào màn (KH G9 đã cho quản trị đơn vị giữ đơn vị mình ở bản cũ: nên cho vào màn); 7h:127 "Chủ gói, quản trị hệ thống"; thêm "Chuyển một lần".
- Mã phụ thuộc thời gian: NT-7h-01, -02, -04, NT-7g-01, NT-2d-09.
- Cột "Ai": thay "Quản trị" bằng "Quản trị hệ thống" hoặc "Quản trị đơn vị" (2b, 2d:55–72, 7f, 7g:103, :107, 7h:121–128).

Nhóm Bộ Giao việc (hàng 5–6):
- P-C07: GvWorkflow.jsx:108, GvProcesses.jsx:107, :120 và mọi chữ "Bị trả lại"; 6b:45, 6d:58 (trạng thái khi trả lại do lõi đặt); 5d:57, 6d:56 ("chuyển DA-11 từ Chờ duyệt sang Đang thực hiện"); NT-6d-02 ("có dòng DA-12 ở Chờ duyệt"); 6e:58 (bỏ "Sửa hồ sơ" khi Chờ duyệt), 6e:69 và GvEvaluation.jsx:165, :402, :783 (mở lại kỳ thì lập hồ sơ điều chỉnh mới); 6d:90, :96, :115 ("Đã trả lại"); 5c:74, 5g:61, 6a:156, 6b:43 ghi rõ lõi hồ sơ tạo dòng khi gửi.
- P-C10: viết lại 5b:48–49, 5c:54–60, 5d:72–78, 6h:65 và NT-5b-10, NT-5c-13, NT-5g-09, NT-6h-01, NT-6h-02 thành kịch bản "bản mới của gói"; 6h:138 xóa.
- P-C06: 5a:8, 5b:10, 5c:7, 5d:7, 5e:13, 5g:11 "người thuộc đơn vị có quyền Quản lý gói" → "Lãnh đạo hoặc Quản trị đơn vị của đơn vị có mức Quản lý"; 5a:28 Vũ Thị Lan là Lãnh đạo (duyệt cấp 1 khi được ủy quyền).
- P-C11: 6f:57 "tổng hợp SQL" → "tổng hợp khai báo"; xóa 6f:80, 6i:103.
- P-C13: NT-5a-12 giữ số 46 / 31 / 11 / 3 / 2; bộ dữ liệu đối chiếu được sinh cho ra đúng số đó (du_lieu_mau 10.2); ghép đủ loại hồ sơ chờ ở 5a:50.
- N-C11: mã hồ sơ theo tiền tố ở KH §11.4 (HS-2026-xxxx, YC-0031/0032 ở 6d:59, mã Đề xuất/Hoàn thành); "14 hồ sơ" → 10 ở 6e:34, :83, GvEvaluation.jsx:134.
- N-C17: 5e:6 "Báo cáo tiến độ" → "Báo cáo tuần của việc"; 6g "Hồ sơ" (thư mục) → "Hồ sơ tài liệu"; 6i bảng "Kỹ năng" → "Skill AI"; "Thành viên dự án", bảng "Thành viên" (6c, 6i).
- N-C06: 5d ghi mỗi đơn vị được giao `nhac_han` có một lượt riêng.
- N-C03: 6i một câu nói ADR 0014 có áp cho số liệu cổng AI không.
- G-03: dòng "Giai đoạn" của 5b, 5d, 5f, 6a, 6b, 6c, 6d.
- Số trên màn theo dữ liệu mẫu: 5a:17 giữ 37/38; 5e Giám đốc (5 phòng) và cây 6f (17 phòng) dùng cùng cây 38 đơn vị; 6h:26 Phòng Tổng hợp 12 người, 5d:62 10 chuyên viên (đã khớp).
- Kinh phí dự kiến của `du_an` (Phụ lục C 6d).
- Màn 5a, 6h, 6i có máy chủ `giaoviec_csdl`, `cpc_analytics`, `zalo_gateway`, `eoffice_api`: dùng mã và tên bí mật ở dữ liệu mẫu mục 5.

### Kiểm sau khi sửa

- `python -m xuong.cong.gan_ma_nt --kiem`: 557 mã, đạt.
- `python -m xuong.cong.sinh_yeu_cau --kiem`: khớp.
- `python -m pytest -q xuong/tests`: 22 đạt, 1 trượt (`test_mo_khoa_theo_do_thi`, do P-C02 như ghi ở trên).
