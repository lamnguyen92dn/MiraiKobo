# Dữ liệu mẫu chuẩn

Bộ dữ liệu giả lập dùng chung cho mô tả màn, mockup và kiểm thử nghiệm thu. Tệp này là một phần của kế hoạch (§13.1): mô tả màn hay mockup ghi khác thì sửa màn, không sửa tệp này.

- **Tệp nạp được:** `data/mau_chuan/` (JSON, UTF-8). `init.sh` nạp sau dữ liệu demo cũ (NT-G0-09).
- **Sống chung với dữ liệu cũ:** chỉ thêm. Không sửa `data/demo/fixtures.json`, các đơn vị U-ROOT, U-PTPM, U-VH, U-TH, người cũ (Trần Văn Tuấn, `nv.an`…) hay kiểm thử cũ. Cây đơn vị mới có gốc riêng là Công ty Demo (`CTD`). Người mới có `id` bắt đầu bằng `ctd_` và tên đăng nhập không trùng người cũ.
- **Thời điểm của dữ liệu:** mọi dòng là trạng thái lúc thứ Sáu 04/12/2026 09:00. Mã NT nào dựng lại từ đầu (ví dụ NT-3a-01 nhập `phong_hop.xlsx` rồi sửa Sức chứa) thì tự tạo dữ liệu của mình trong kiểm thử.
- **Dữ liệu Giao việc:** màn hàng 5–6 dùng dữ liệu minh họa của chính các màn đó (mục 9). Đối chiếu GIAOVIEC dùng bộ dữ liệu đối chiếu, chạy trên chính GIAOVIEC (mục 10), không nằm trong kho mã.

| Tệp | Nội dung |
|---|---|
| `dong_ho.json` | Đồng hồ chuẩn |
| `don_vi.json` | 38 đơn vị (bảng `units`) |
| `nguoi_dung.json` | 18 người có tên trong đặc tả (bảng `users`) |
| `nguoi_nen.json` | 1.222 người mẫu còn lại, đủ 1.240 người |
| `vai_tro_don_vi.json` | Vai trò theo đơn vị (`unit_roles`), nhóm hệ thống, vị trí duyệt của lõi (`approver_positions`) |
| `may_chu.json` | Mã máy chủ đã khai và địa chỉ máy giả lập |
| `bi_mat.json` | Tên bí mật (không có giá trị) |
| `giao_goi.json` | Mức giao và cài đặt theo đơn vị của Bộ Giao việc |
| `bang/danh_muc_phong_hop.json`, `bang/lich_dat_phong.json`, `bang/yeu_cau_sua_chua.json` | Ba bảng nội bộ mẫu của Phòng Tổng hợp |

Tệp được sinh bằng một kịch bản và kiểm số tổng ngay khi sinh (38 đơn vị, 1.240 người, 128 lịch đặt, 41 phiếu). Sửa tay thì giữ đúng các số này.

## 1. Đồng hồ chuẩn

- **Mặc định:** thứ Sáu 04/12/2026 09:00 (+07:00). Ghi vào bảng `app_clock` có sẵn (`fixed_at`), chỉ ở môi trường test và eval_sandbox.
- Mọi mốc giờ trong nghiệm thu tính theo đồng hồ này. "Hôm nay" là 04/12, "hôm qua" là 03/12, "tuần này" là 30/11–06/12.
- Màn dùng giờ khác (2d, 7e, 7g, 7h dùng 05/12/2026 10:30) phải ghi rõ ở đầu phần Dữ liệu của màn, và kiểm thử của màn đó tự đặt `app_clock`.
- Kiểm thử cần thời gian trôi (lịch chạy, hạn, nhịp email) thì tiến đồng hồ giả, không chờ giờ thật.
- **Ngày làm việc:** thứ Hai đến thứ Sáu, trừ ngày nghỉ trong lịch lễ của lõi (`holiday_calendars`, năm 2026 có sẵn ở dữ liệu demo). Hạn tính bằng ngày làm việc thì đếm từ ngày làm việc sau ngày gửi.

## 2. Cây đơn vị

- 38 đơn vị, kể cả Công ty Demo. Tổng 1.240 người. Mã đơn vị cũng là mã eOffice và là `units.id`.
- "Số người" là người của riêng đơn vị, không cộng đơn vị con. Công ty Demo không có người riêng: Giám đốc thuộc Ban Giám đốc.
- Trưởng đơn vị là `units.manager_id`. Đơn vị không có trưởng có tên trong đặc tả thì người mẫu số 001 của đơn vị là trưởng đơn vị.
- Màn nào nói "38 đơn vị" là cả cây này. Cây ở 6f chỉ hiện 19 đơn vị đầu bảng; 19 đơn vị còn lại (từ `CTD.PNS`) không màn nào nêu tên.
- `CTD.CNMT.PKD` không phải đơn vị: đây là mã phòng trong dữ liệu nguồn cố ý chưa ghép với cây (5a, 6h).

| Mã | Tên | Đơn vị cha | Số người | Trưởng đơn vị |
|---|---|---|---|---|
| `CTD` | Công ty Demo | — | 0 | Trần Quốc Bảo (Giám đốc) |
| `CTD.BGD` | Ban Giám đốc | `CTD` | 5 | Trần Quốc Bảo (Giám đốc) |
| `CTD.VP` | Văn phòng Công ty | `CTD` | 18 | Người mẫu VP 001 (Chánh Văn phòng) |
| `CTD.PTH` | Phòng Tổng hợp | `CTD` | 12 | Nguyễn Văn An (Trưởng phòng) |
| `CTD.PTH.VT` | Tổ Văn thư – Lưu trữ | `CTD.PTH` | 4 | Người mẫu PTH.VT 001 (Tổ trưởng) |
| `CTD.PTH.LT` | Tổ Lễ tân | `CTD.PTH` | 3 | Người mẫu PTH.LT 001 (Tổ trưởng) |
| `CTD.PHC` | Phòng Hành chính | `CTD` | 31 | Người mẫu PHC 001 (Trưởng phòng) |
| `CTD.PPC` | Phòng Pháp chế | `CTD` | 9 | Người mẫu PPC 001 (Trưởng phòng) |
| `CTD.PKH` | Phòng Kế hoạch | `CTD` | 17 | Người mẫu PKH 001 (Trưởng phòng) |
| `CTD.PKTO` | Phòng Kế toán | `CTD` | 14 | Người mẫu PKTO 001 (Trưởng phòng) |
| `CTD.PKD` | Phòng Kinh doanh | `CTD` | 35 | Người mẫu PKD 001 (Trưởng phòng) |
| `CTD.PKT` | Phòng Kỹ thuật | `CTD` | 64 | Hoàng Gia Huy (Trưởng phòng) |
| `CTD.PAT` | Phòng An toàn | `CTD` | 26 | Người mẫu PAT 001 (Trưởng phòng) |
| `CTD.CNTT` | Phòng CNTT | `CTD` | 22 | Người mẫu CNTT 001 (Trưởng phòng) |
| `CTD.PTPM` | Phòng PTPM | `CTD` | 46 | Lê Thị Hoa (Trưởng phòng) |
| `CTD.PVH` | Phòng Vận hành hệ thống | `CTD` | 58 | Ngô Quốc Khánh (Trưởng phòng) |
| `CTD.CNMT` | Chi nhánh Miền Trung | `CTD` | 120 | Người mẫu CNMT 001 (Giám đốc chi nhánh) |
| `CTD.CNMT.PKT` | Phòng Kỹ thuật Chi nhánh | `CTD.CNMT` | 47 | Người mẫu CNMT.PKT 001 (Trưởng phòng) |
| `CTD.CNMT.PHC` | Phòng Hành chính Chi nhánh | `CTD.CNMT` | 18 | Người mẫu CNMT.PHC 001 (Trưởng phòng) |
| `CTD.PNS` | Phòng Tổ chức – Nhân sự | `CTD` | 21 | Người mẫu PNS 001 (Trưởng phòng) |
| `CTD.PDT` | Phòng Đầu tư | `CTD` | 12 | Người mẫu PDT 001 (Trưởng phòng) |
| `CTD.PVT` | Phòng Vật tư | `CTD` | 30 | Người mẫu PVT 001 (Trưởng phòng) |
| `CTD.PKS` | Phòng Kiểm tra – Giám sát | `CTD` | 10 | Người mẫu PKS 001 (Trưởng phòng) |
| `CTD.PTT` | Phòng Truyền thông | `CTD` | 8 | Người mẫu PTT 001 (Trưởng phòng) |
| `CTD.BQLDA` | Ban Quản lý dự án | `CTD` | 33 | Người mẫu BQLDA 001 (Trưởng ban) |
| `CTD.TTKH` | Trung tâm Dịch vụ khách hàng | `CTD` | 110 | Người mẫu TTKH 001 (Giám đốc trung tâm) |
| `CTD.TTDD` | Trung tâm Điều độ | `CTD` | 60 | Người mẫu TTDD 001 (Giám đốc trung tâm) |
| `CTD.XSC` | Xưởng Sửa chữa | `CTD` | 20 | Người mẫu XSC 001 (Quản đốc) |
| `CTD.XSC.SCD` | Tổ Sửa chữa điện | `CTD.XSC` | 35 | Người mẫu XSC.SCD 001 (Tổ trưởng) |
| `CTD.XSC.SCCK` | Tổ Sửa chữa cơ khí | `CTD.XSC` | 30 | Người mẫu XSC.SCCK 001 (Tổ trưởng) |
| `CTD.CNMB` | Chi nhánh Miền Bắc | `CTD` | 60 | Người mẫu CNMB 001 (Giám đốc chi nhánh) |
| `CTD.CNMB.PKT` | Phòng Kỹ thuật Chi nhánh Miền Bắc | `CTD.CNMB` | 52 | Người mẫu CNMB.PKT 001 (Trưởng phòng) |
| `CTD.CNMB.PHC` | Phòng Hành chính Chi nhánh Miền Bắc | `CTD.CNMB` | 15 | Người mẫu CNMB.PHC 001 (Trưởng phòng) |
| `CTD.CNMB.PKD` | Phòng Kinh doanh Chi nhánh Miền Bắc | `CTD.CNMB` | 26 | Người mẫu CNMB.PKD 001 (Trưởng phòng) |
| `CTD.CNMN` | Chi nhánh Miền Nam | `CTD` | 65 | Người mẫu CNMN 001 (Giám đốc chi nhánh) |
| `CTD.CNMN.PKT` | Phòng Kỹ thuật Chi nhánh Miền Nam | `CTD.CNMN` | 58 | Người mẫu CNMN.PKT 001 (Trưởng phòng) |
| `CTD.CNMN.PHC` | Phòng Hành chính Chi nhánh Miền Nam | `CTD.CNMN` | 16 | Người mẫu CNMN.PHC 001 (Trưởng phòng) |
| `CTD.CNMN.PKD` | Phòng Kinh doanh Chi nhánh Miền Nam | `CTD.CNMN` | 30 | Người mẫu CNMN.PKD 001 (Trưởng phòng) |

Số hay dùng, suy từ bảng trên:
- Phòng Tổng hợp 12 người: Trưởng phòng, Phó phòng và 10 chuyên viên. Cả nhánh Phòng Tổng hợp (kể hai tổ) là 19 người; Phòng Tổng hợp với Tổ Lễ tân là 15 người.
- Chi nhánh Miền Trung có đúng hai đơn vị con.

## 3. Người

- **Mật khẩu:** như dữ liệu demo cũ (`demo_password` trong `data/demo/fixtures.json`), chỉ cho môi trường cục bộ và thử.
- **Email:** `<tên đăng nhập>@ctd.local`. Không dùng tên miền thật.
- **Mã nhân viên** (`employee_code`) dạng `NV-0000`, cũng là mã nhân viên ở nguồn nhân sự `hrm_csdl`.
- **Người mẫu** (`nguoi_nen.json`): họ tên "Người mẫu <mã đơn vị bỏ CTD.> <số>", ví dụ "Người mẫu PKT 001"; tên đăng nhập `mau.<mã>.<số>`, ví dụ `mau.pkt.001`. Người số 001 là trưởng đơn vị khi đơn vị chưa có trưởng có tên. Bốn người mẫu của Ban Giám đốc là Phó Giám đốc. Còn lại là Chuyên viên.

| Họ tên | Tên đăng nhập | Đơn vị | Chức danh | Mã NV | Vai trò theo đơn vị | Vai trò lõi |
|---|---|---|---|---|---|---|
| Trần Quốc Bảo | `bao.tq` | Ban Giám đốc | Giám đốc | NV-0021 | Giám đốc (cả Công ty Demo); Lãnh đạo Ban Giám đốc | employee, approver |
| Nguyễn Văn An | `an.nv` | Phòng Tổng hợp | Trưởng phòng | NV-0107 | Lãnh đạo; Quản trị đơn vị Phòng Tổng hợp | employee, approver |
| Vũ Thị Lan | `lan.vt` | Phòng Tổng hợp | Phó phòng | NV-0215 | Lãnh đạo | employee, approver |
| Phạm Thu Hà | `ha.pt` | Phòng Tổng hợp | Chuyên viên | NV-0412 | Chuyên viên; quyền dựng gói (G9) do Nguyễn Văn An cấp | employee |
| Đỗ Văn Long | `long.dv` | Phòng Tổng hợp | Chuyên viên | NV-0388 | Chuyên viên (Phòng Kế hoạch 15/08/2019–28/02/2022, Phòng Tổng hợp từ 01/03/2022) | employee |
| Lê Minh Tâm | `tam.lm` | Phòng Tổng hợp | Chuyên viên | NV-0455 | Chuyên viên | employee |
| Trần Minh Quân | `quan.tm` | Phòng CNTT | Chuyên viên quản trị hệ thống | NV-0302 | Chuyên viên; nhóm duyệt kho | employee, admin (Quản trị hệ thống) |
| Phan Thị Ngọc | `ngoc.pt` | Phòng CNTT | Chuyên viên an toàn thông tin | NV-0318 | Chuyên viên; nhóm an toàn thông tin | employee |
| Hoàng Gia Huy | `huy.hg` | Phòng Kỹ thuật | Trưởng phòng | NV-0230 | Lãnh đạo; Quản trị đơn vị Phòng Kỹ thuật từ 03/12/2026 | employee, approver |
| Phạm Đức Cường | `cuong.pd` | Phòng Kỹ thuật | Kỹ thuật viên | NV-0105 | Chuyên viên | employee |
| Bùi Đức Thắng | `thang.bd` | Phòng Kỹ thuật | Kỹ thuật viên | NV-0611 | Chưa có: người mới đồng bộ về, chờ gán vai trò (6h) | employee |
| Trịnh Thu Trang | `trang.tt` | Phòng Kỹ thuật | Kỹ thuật viên | NV-0612 | Chưa có (như trên) | employee |
| Đặng Quang Vinh | `vinh.dq` | Phòng Kỹ thuật | Kỹ thuật viên | NV-0613 | Chưa có (như trên) | employee |
| Lê Thị Hoa | `hoa.lt` | Phòng PTPM | Trưởng phòng | NV-0047 | Lãnh đạo | employee, approver |
| Vũ Hoàng Nam | `nam.vh` | Phòng PTPM | Kỹ sư phần mềm | NV-0520 | Chuyên viên | employee |
| Hoàng Văn Em | `em.hv` | Phòng PTPM | Kỹ sư phần mềm | NV-0158 | Chuyên viên ở Phòng PTPM, kiêm Chuyên viên Phòng Kinh doanh từ 01/11/2026 (người kiêm nhiệm, NT-2e-11) | employee |
| Ngô Quốc Khánh | `khanh.nq` | Phòng Vận hành hệ thống | Trưởng phòng | NV-0061 | Lãnh đạo | employee, approver |
| Lý Thanh Sơn | `son.lt` | Chi nhánh Miền Trung | Chuyên viên kinh doanh | NV-0733 | Chuyên viên. Ở nguồn, mã phòng là `CTD.CNMT.PKD` (chưa ghép) | employee |

Người cũ của dữ liệu demo (Lê Thị Hoa [giả lập], Trần Văn Tuấn…) giữ nguyên và không thuộc cây `CTD`. Màn và kiểm thử của kế hoạch này chỉ dùng người ở bảng trên và người mẫu.

## 4. Vai trò theo đơn vị

Định nghĩa ở GLOSSARY ("Vai trò theo đơn vị") và §5 G1 của kế hoạch (`unit_roles`). Dữ liệu mẫu:

- **Lãnh đạo:** trưởng và phó của mỗi đơn vị (Nguyễn Văn An, Vũ Thị Lan ở Phòng Tổng hợp), bốn Phó Giám đốc ở Ban Giám đốc.
- **Chuyên viên:** mọi người còn lại có vai trò. Không dùng "Nhân viên", "Cộng tác viên", "Thực tập sinh" làm vai trò; màn nào viết vậy thì hiểu là Chuyên viên.
- **Giám đốc:** chỉ Trần Quốc Bảo, gắn ở Công ty Demo, nên thấy mọi đơn vị.
- **Quản trị đơn vị:** Nguyễn Văn An (Phòng Tổng hợp), Hoàng Gia Huy (Phòng Kỹ thuật). Đơn vị khác không có quản trị đơn vị riêng: việc của quản trị đơn vị ở đó do quản trị đơn vị gần nhất ở cấp trên làm, không có thì do quản trị hệ thống.
- **Quản trị hệ thống:** Trần Minh Quân (vai trò lõi `admin`). Người cũ `ht.owner` cũng có `admin` nhưng thuộc cây cũ.
- **Nhóm duyệt kho:** Trần Minh Quân. **Nhóm an toàn thông tin:** Phan Thị Ngọc. Hai nhóm dùng từ G9.
- **Chủ dữ liệu:** Lãnh đạo của đơn vị sở hữu bộ dữ liệu. Với dữ liệu nhân sự đồng bộ từ `hrm_csdl`: Lãnh đạo Phòng Tổ chức – Nhân sự.
- **Người kiêm nhiệm:** Hoàng Văn Em (Phòng PTPM và Phòng Kinh doanh). Phòng Kinh doanh Ẩn gói Giao việc, nên đổi đơn vị đang làm việc thì menu mất nhóm Giao việc.
- **Ủy quyền duyệt:** dữ liệu mẫu không có ủy quyền nào đang hiệu lực. Màn cần ủy quyền (Nguyễn Văn An ủy quyền cho Vũ Thị Lan) thì kiểm thử tự tạo.
- `approver_positions` của lõi có thêm một dòng `DEPT_LEAD` cho trưởng mỗi đơn vị mới và `COMPANY_LEAD` cho Trần Quốc Bảo, để các thủ tục cũ chạy được với người mới.

## 5. Máy chủ đã khai và máy giả lập

Mỗi mã là một máy chủ đã khai (§2 nguyên tắc 5). Ở môi trường thử, mã trỏ tới máy giả lập; môi trường thật khai địa chỉ thật. Mã cho lịch công tác là `lich_cong_tac`. Plugin cũ vẫn dùng mã `he_thong_lich_cong_tac` trong `.env.example`; mã đó giữ nguyên, cùng trỏ tới máy giả lập lịch công tác.

| Mã | Loại | Dùng cho | Máy giả lập | Bí mật | Giai đoạn cần |
|---|---|---|---|---|---|
| `hrm_csdl` | PostgreSQL | CSDL nhân sự, chỉ đọc (1a) | `db-ngoai:5432/hrm` | `HRM_CSDL_DOC` | G2 |
| `kho_vat_tu_csdl` | MySQL | CSDL kho vật tư, chỉ đọc (kết nối MySQL của G2) | `mysql-ngoai:3306/kho_vat_tu` | `KHO_VAT_TU_CSDL_DOC` | G2 |
| `hrm_api` | REST | API nhân sự (1b) | `mock-ngoai:9100/hrm` | `HRM_API_KEY` | G2 |
| `lich_cong_tac` | REST | Lịch công tác (1b, 2c) | `mock-ngoai:9100/lich-cong-tac` (đã có) | `LCT_TOKEN` | G2 |
| `thiet_bi_api` | REST | Danh mục thiết bị, riêng gói Đặt phòng họp (1b) | `mock-ngoai:9100/thiet-bi` | không | G2 |
| `cpc_analytics` | REST | Số liệu dùng AI, chỉ đọc (6i) | `mock-ngoai:9100/cpc-analytics` | `CPC_ANALYTICS_KEY` | G2 |
| `smtp_noi_bo` | SMTP | Gửi email (3e, 4d) | `mock-ngoai:1025` | `SMTP_NOI_BO` | G0 |
| `eoffice_api` | REST | Đẩy việc và thông báo sang eOffice (5d) | `mock-ngoai:9100/eoffice` | `EOFFICE_API_KEY` | G6 |
| `zalo_gateway` | REST | Gửi tin Zalo (5d, 6h, 7b) | `mock-ngoai:9100/zalo` | `ZALO_GATEWAY_KEY` | G6 |
| `kho_vat_tu` | REST | Nhận webhook (4c) | `mock-ngoai:9100/kho-vat-tu` | `KHO_VAT_TU_KEY` | G6 |
| `tai_san` | REST | Nhận webhook (4c) | `mock-ngoai:9100/tai-san` | `TAI_SAN_KEY` | G6 |
| `teams_hanh_chinh` | Teams | Kênh Teams Hành chính (4c) | `mock-ngoai:9100/teams/hanh-chinh` | `TEAMS_HANH_CHINH_URL` | G6 |
| `giaoviec_csdl` | PostgreSQL | CSDL GIAOVIEC, chỉ đọc (5a) | `db-ngoai:5432/giaoviec`, CSDL của GIAOVIEC chạy từ mã nguồn trong CI, đã nạp bộ dữ liệu đối chiếu (mục 10) | `GIAOVIEC_CSDL_DOC` | GV |

Yêu cầu chung của máy giả lập:
- **Ai dựng:** giai đoạn ở cột "Giai đoạn cần" dựng máy giả lập của mình trong `mock_ngoai/` (máy HTTP, SMTP) hoặc `docker-compose.yml` (máy CSDL), như một việc của giai đoạn đó.
- **Nhật ký yêu cầu:** mọi máy giả lập ghi lại từng yêu cầu nhận được. Máy HTTP trả nhật ký ở `GET /<mã>/_nhat_ky`; máy CSDL bật ghi mọi câu lệnh. Kiểm thử dùng nhật ký này để kiểm "không có lệnh ghi nào tới nguồn" (NT-G2-04, NT-5a-11), "không gửi thật khi chạy thử" (NT-3e-02) và nội dung đã gửi.
- **Dữ liệu:** `hrm_csdl` và `hrm_api` có đúng 1.240 nhân viên và 38 đơn vị của mục 2, 3 (bảng `nhan_vien`, `don_vi`, view `v_tong_hop_phep`, bảng `cham_cong`). `lich_cong_tac` dùng dữ liệu có sẵn của `mock_ngoai`. Máy khác chỉ cần nhận yêu cầu và trả lời đúng khuôn.
- **Bật lỗi:** máy HTTP có đường quản trị để giả lỗi (trả 500, chậm quá hạn chờ) cho các mã NT về thử lại và tự tắt.

## 6. Tên bí mật

- Bí mật của hệ thống viết hoa, gắn với một mã máy chủ: cột "Bí mật" ở mục 5.
- Tên bí mật gói xin viết thường, không mang giá trị; người cài chọn bí mật hệ thống nào gắn vào: `zalo_bep_token` (gói Đăng ký suất ăn), `zalo_xe_token` (gói Đăng ký xe công tác).
- Ở môi trường thử, giá trị là chuỗi giả đặt bằng biến môi trường cùng tên. Không ghi giá trị vào kho mã.

## 7. Gói và giao gói

- **Danh sách gói, phiên bản đang cài:** theo bảng ở 2b. Lần triển khai phiên bản mẫu: theo 7h (lúc 05/12/2026 10:30).
- **Gói chính thức** (Bộ Giao việc, Nghỉ phép, Đặt phòng họp, Nhắc hạn…): chủ gói Phòng CNTT; hai người bảo trì là Người mẫu CNTT 002 và Người mẫu CNTT 003 ("Đội phát triển, Phòng CNTT").
- **Bộ Giao việc** (`giao_goi.json`), lấy 5a làm chuẩn:

| Gói | Mức giao (ô không ghi là Kế thừa) |
|---|---|
| `giao_viec` | Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý, Phòng Kinh doanh Ẩn |
| `nhac_han`, `bao_cao_tuan`, `diem_k` | Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý |
| `du_an` | Công ty Demo Sử dụng, Phòng Tổng hợp Quản lý, Phòng PTPM Quản lý |
| `knl` | Phòng Tổng hợp Quản lý, Phòng PTPM Sử dụng |
| `hoi_to` | Công ty Demo Ẩn, Phòng Tổng hợp Sử dụng |
| `tai_lieu` | Công ty Demo Sử dụng, Văn phòng Công ty Quản lý |
| `bao_cao_tong_hop`, `muc_do_dung_ai` | Chưa giao |

- Hệ quả: Giao việc dùng ở **37/38 đơn vị** (chỉ Phòng Kinh doanh Ẩn). Chi nhánh Miền Trung không Ẩn gói nào của Bộ Giao việc. Gói cần Giao việc mà kế thừa mức Sử dụng ở Phòng Kinh doanh thì mức thực là Ẩn (5a), nên Nhắc hạn, Báo cáo tuần, Điểm K, Dự án cũng dùng ở 37 đơn vị.
- **Cài đặt theo đơn vị:** ngưỡng cảnh báo Công ty Demo 25%, Phòng Kỹ thuật 20%; giờ nhắc Công ty Demo 07:00, Phòng Kỹ thuật 07:30; kênh nhắc của Công ty Demo: trong ứng dụng và Zalo (`zalo_gateway`); hạn nộp báo cáo tuần 17:00 thứ Sáu. Đơn vị khác kế thừa.

## 8. Bảng nội bộ mẫu

Ba bảng thuộc nhóm bảng Hành chính của Phòng Tổng hợp. Mọi dòng có đơn vị sở hữu `CTD.PTH`.

### 8.1. Danh mục phòng họp (7 dòng, 10 trường)

- **Trường:** Tên phòng (văn bản, trường chính), Tầng (chọn một), Sức chứa (số), Thiết bị (chọn nhiều), Phụ trách (người), Bảo trì đến (ngày), Ghi chú nội bộ (văn bản dài, chỉ Phòng Tổng hợp thấy); từ G3 thêm Lịch đặt phòng (liên kết), Lượt đặt (đếm), Tình trạng (công thức: Trống / Có lịch hh:mm / Bảo trì).

| Tên phòng | Tầng | Sức chứa | Thiết bị | Phụ trách | Bảo trì đến | Số lịch đặt |
|---|---|---|---|---|---|---|
| Phòng họp 1A | Tầng 1 | 20 | Máy chiếu, Họp trực tuyến | Phạm Thu Hà | | 19 |
| Phòng khách tầng 1 | Tầng 1 | 6 | Màn hình | Phạm Thu Hà | | 12 |
| Phòng họp 2B | Tầng 2 | 8 | Màn hình | Đỗ Văn Long | | 29 |
| Phòng họp 2C | Tầng 2 | 10 | Máy chiếu | Đỗ Văn Long | 09/12/2026 | 8 |
| Phòng họp 3A | Tầng 3 | 12 | Họp trực tuyến, Màn hình | Đỗ Văn Long | | 37 |
| Phòng họp 3B | Tầng 3 | 8 | Màn hình | Đỗ Văn Long | | 15 |
| Hội trường | Tầng 4 | 80 | Âm thanh, Máy chiếu | Phạm Thu Hà | | 8 |

- Tổng sức chứa 144. Phòng chứa trên 10 người: Phòng họp 1A, Phòng họp 3A, Hội trường. Sức chứa Phòng họp 3A đã được Phạm Thu Hà sửa từ 10 thành 12 ngày 28/11.

### 8.2. Lịch đặt phòng (128 dòng, 7 trường)

- **Trường:** Phòng (văn bản ở G1, liên kết tới Danh mục phòng họp từ G3), Nội dung (trường chính), Bắt đầu (ngày giờ), Kết thúc (ngày giờ), Người đặt (người), Số người (số), Trạng thái (Đã đặt, Đã hủy).
- Màn hiện "Ngày, Khung giờ" là cách hiện của Bắt đầu – Kết thúc, không phải trường riêng. Dịch vụ gộp với Lịch công tác ánh xạ Bắt đầu, Kết thúc sang `start`, `end`.
- Lịch từ 01/10 đến 17/12/2026, các ngày làm việc. Ngày 04/12 có đúng ba lịch: Phòng khách tầng 1 10:00–11:00, Phòng họp 3A 13:30–15:00, Hội trường 15:00–17:00. Phòng họp 2C không có lịch 01/12–09/12.

### 8.3. Yêu cầu sửa chữa (41 dòng, 10 trường)

- **Trường:** Mã (văn bản, trường chính, dạng YC-0000), Nội dung, Vị trí, Mức độ (Bình thường, Khẩn), Trạng thái (Mới, Đang xử lý, Chờ vật tư, Hoàn thành, Đã hủy), Ngày báo, Hạn, Phụ trách (người, bắt buộc), Ảnh hiện trường (tệp), Đã nhắc lúc (ngày giờ). Từ G3 thêm Số ngày quá hạn, Tình trạng (công thức đúng như 1d).
- 11 dòng có tên trên màn (bảng dưới). 30 dòng nền (YC-0372 đến YC-0411, trừ các mã có tên) đều Hoàn thành, Hạn từ 10/11 đến 25/11, phụ trách Đỗ Văn Long hoặc Lê Minh Tâm.

| Mã | Nội dung | Vị trí | Mức độ | Trạng thái | Ngày báo | Hạn | Phụ trách | Đã nhắc lúc |
|---|---|---|---|---|---|---|---|---|
| YC-0386 | Sửa ổ cắm phòng họp 3A | Phòng họp 3A | Bình thường | Đang xử lý | 25/11 | 02/12 | Đỗ Văn Long | 04/12 08:00 |
| YC-0390 | Thay vòi nước phòng họp 2B | Phòng họp 2B | Bình thường | Đang xử lý | 24/11 | 01/12 | Đỗ Văn Long | 04/12 08:00 |
| YC-0393 | Sửa cửa kho tầng 1 | Kho tầng 1 | Khẩn | Chờ vật tư | 24/11 | 01/12 | Lê Minh Tâm | 04/12 08:00 |
| YC-0398 | Thay bóng đèn hành lang tầng 3 | Tầng 3 | Bình thường | Mới | 01/12 | 06/12 | Lê Minh Tâm | |
| YC-0401 | Bảo dưỡng điều hòa phòng 5A | Phòng 5A | Bình thường | Hoàn thành | 26/11 | 02/12 | Đỗ Văn Long | |
| YC-0403 | Bảo dưỡng thang máy | Tòa nhà | Khẩn | Hoàn thành | 30/11 | 02/12 | Đỗ Văn Long | |
| YC-0405 | Thay bóng đèn hành lang tầng 2 | Tầng 2 | Bình thường | Mới | 01/12 | 07/12 | Đỗ Văn Long | |
| YC-0407 | Điều hòa phòng họp 2C không lạnh | Phòng họp 2C | Khẩn | Đang xử lý | 02/12 | 09/12 | Đỗ Văn Long | |
| YC-0409 | Máy in tầng 3 kẹt giấy | Tầng 3 | Bình thường | Đang xử lý | 03/12 | 05/12 | Phạm Thu Hà | |
| YC-0410 | Rò nước nhà vệ sinh tầng 1 | Tầng 1 | Khẩn | Chờ vật tư | 03/12 | 08/12 | Đỗ Văn Long | |
| YC-0412 | Loa phòng họp 3A bị rè | Phòng họp 3A | Bình thường | Mới | 03/12 | 07/12 | Phạm Thu Hà | |

Số suy ra lúc 04/12/2026 09:00:
- **Quá hạn:** đúng 3 phiếu, theo thứ tự Số ngày quá hạn giảm dần rồi Mức độ: YC-0393 (3 ngày, Khẩn), YC-0390 (3 ngày), YC-0386 (2 ngày). 1d dùng đúng 5 dòng đầu.
- **Bộ lọc mẫu của 3c** ("đơn vị của tôi và cấp dưới", Trạng thái khác Đã hủy, và Trạng thái khác Hoàn thành hoặc Hạn trong 7 ngày qua): 11 / 41 dòng, là 11 dòng có tên. Kanban: Mới 3, Đang xử lý 4, Chờ vật tư 2, Hoàn thành 2.
- **Phạm Thu Hà phụ trách:** YC-0409, YC-0412 (2 / 41).

## 9. Dữ liệu Giao việc minh họa (màn hàng 5–6)

- Công việc (GV-xxxx), dự án (DA-xx), hồ sơ và số liệu của Bộ Giao việc trên các màn 5a–6i là dữ liệu minh họa của chính các màn đó. Danh sách trường của bảng Công việc ở 5b. Người, đơn vị lấy từ mục 2, 3 của tệp này.
- Mã NT của màn hàng 5–6 kiểm trên dữ liệu minh họa này, do kiểm thử tự tạo theo mô tả màn.
- Đối chiếu với GIAOVIEC (§11.3, §11.5, §13.4) dùng bộ dữ liệu đối chiếu và GIAOVIEC chạy từ mã nguồn (mục 10), không dùng dữ liệu minh họa.

## 10. Đối chiếu với GIAOVIEC

"Kết quả phải khớp GIAOVIEC trên cùng dữ liệu" (§11.5) được kiểm bằng cách chạy **chính GIAOVIEC từ mã nguồn** trong CI. Hai hệ thống dùng cùng một bộ dữ liệu giả lập. Không dùng dữ liệu thật.

### 10.1. Mã GIAOVIEC

- GIAOVIEC gồm backend Java 17 (Spring Boot 3.2, PostgreSQL 16, lược đồ quản lý bằng Flyway) và frontend Angular 21. Kho mã của nó có sẵn cách chạy ở máy (`docker-local/`) và một tệp dữ liệu giả lập nhiều đơn vị.
- **Mã GIAOVIEC là mã nội bộ.** Nó chỉ nằm trong một kho GitHub riêng tư; biến kho mã `KHO_GIAOVIEC` ghi tên kho, CI đọc bằng khóa triển khai.
- **Không bao giờ chép vào kho MiraiKobo** (kho công khai): mã, lược đồ, địa chỉ máy chủ nội bộ hay bí mật của GIAOVIEC.
- **Phần chạy phía GIAOVIEC nằm trong kho riêng đó:** nạp dữ liệu vào lược đồ của GIAOVIEC, gọi API REST của GIAOVIEC để chạy kịch bản. Kho MiraiKobo chỉ chứa ba thứ:
  - định nghĩa kịch bản, viết theo nghiệp vụ;
  - bộ sinh dữ liệu đối chiếu;
  - phần chạy phía MiraiKobo.

### 10.2. Bộ dữ liệu đối chiếu

- **Do xưởng sinh** từ dữ liệu mẫu chuẩn: cây đơn vị ở mục 2, người ở mục 3, cộng dữ liệu Giao việc tổng hợp gồm công việc, dự án, việc chi tiết, báo cáo tuần, hồ sơ đang chờ đủ các loại ở §11.4, kỳ K, kỳ KNL, tài liệu.
- **Lượng dữ liệu:** đủ nhiều đơn vị và đủ trạng thái để mọi kịch bản ở §11.5 và của màn 5g có dữ liệu để chạy, và mọi số trên các màn hàng 5–6 khác 0.
- **Khớp số minh họa:** bộ sinh dựng sao cho Tổng quan Phòng Tổng hợp ra đúng 46 / 31 / 11 / 3 / 2 (5e), hồ sơ GH-0034 có thật (NT-5a-13), và các số minh họa khác của hàng 5–6 đúng như trên màn khi làm được. Số nào không dựng được thì ghi rõ trong định nghĩa kịch bản; khi đó so với số GIAOVIEC tính ra.
- **Không có tên người thật.** Cùng một hạt giống ngẫu nhiên thì luôn sinh ra cùng một bộ dữ liệu.
- **Cách nạp:**
  - nạp vào GIAOVIEC theo lược đồ Flyway của nó, bằng phần chạy ở kho riêng;
  - **chính CSDL đó là `giaoviec_csdl` của môi trường thử.** MiraiKobo chuyển dữ liệu từ đây theo §11.3 và 5a, nên bước chuyển dữ liệu cũng được kiểm thật.

### 10.3. Cách đối chiếu

1. Dựng GIAOVIEC từ mã nguồn, nạp bộ dữ liệu đối chiếu, đặt đồng hồ của cả hai hệ thống về cùng một thời điểm.
2. MiraiKobo chuyển dữ liệu từ `giaoviec_csdl` (NT-GV-10). Đối soát:
   - số Tổng quan theo đơn vị;
   - số hồ sơ đang chờ từng loại, so với số GIAOVIEC trả qua API của nó.
3. Từ cùng trạng thái, chạy từng kịch bản của NT-GV-01 đến NT-GV-09 trên cả hai hệ thống (NT-GV-11). Sau mỗi bước, so:
   - trạng thái công việc và hồ sơ;
   - số liệu;
   - người nhận thông báo;
   - kết quả duyệt.
4. So các số trên màn hàng 5–6 do hai bên tính trên cùng dữ liệu (NT-GV-12).
5. Chỗ khác nhau có chủ đích (§11.1) được liệt kê trong định nghĩa kịch bản và bỏ qua khi so. Mọi chỗ khác nhau khác đều là lỗi.

### 10.4. Máy giả lập `giaoviec_csdl`

- Là CSDL PostgreSQL của GIAOVIEC chạy trong CI.
- MiraiKobo đọc bằng tài khoản `GIAOVIEC_CSDL_DOC` chỉ có quyền SELECT. Máy ghi mọi câu lệnh (mục 5), để kiểm "không có lệnh ghi".
- Ngoài CI, ví dụ khi dựng ở máy, có thể chạy GIAOVIEC từ `docker-local/` của kho riêng.

### 10.5. Việc và điều kiện

- **Dựng phần chạy GIAOVIEC trong CI, bộ sinh dữ liệu đối chiếu và hai phần chạy kịch bản là việc của giai đoạn GV.**
- **Cần trước:** kho riêng `KHO_GIAOVIEC` và khóa triển khai (13.6 bước 3). Khi chưa có, các việc dùng chúng vào hàng "chờ người" (§13.7); các việc khác của GV vẫn làm.
