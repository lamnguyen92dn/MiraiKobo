# Kế hoạch: nền tảng dữ liệu, giao diện và tự động hóa theo hướng plugin (04/12/2026)

Mục tiêu: chuyển MiraiKobo từ "ứng dụng hai thủ tục có trợ lý" thành **nền tảng nội bộ**. Trên nền tảng này:

- quản trị kết nối CSDL hoặc API, chọn bảng, xem trước dữ liệu;
- đơn vị tự tạo bảng, biểu mẫu, trang và luồng tự động;
- tính năng được đóng gói, giao cho đơn vị dùng và tự quản lý;
- người dùng nghiệp vụ tự dựng gói và đưa lên kho, không cần lập trình viên (G9);
- mỗi người tự sắp xếp trang của mình.

Lõi hiện có vẫn giữ nguyên: trợ lý, quy tắc, phê duyệt, nhật ký, phân quyền.

Tài liệu tham khảo:
- Mockup: `docs/mockups/`, 42 màn React + Tailwind trong 7 hàng:
  - hàng 1–4: nền tảng;
  - hàng 5–6: GIAOVIEC trên MiraiKobo;
  - hàng 7: xưởng dựng gói và kho mở (G9).
  - Xem nhanh bằng ảnh trong `docs/mockups/anh/`, hoặc chạy `npm run dev` trong `docs/mockups` để bấm thử. Mô tả từng màn nằm ở `docs/man_hinh/`.
- Thuật ngữ: `GLOSSARY.md`. Quyết định: `docs/adr/` (ADR 0001–0006 ứng với D0–D5, 0007 Dịch vụ dùng chung, 0008 chia gói, 0009 menu động, 0010 người dùng dựng gói, 0011 quyền gói cấp lúc cài, 0012 bản gói chạy song song, 0013 phát hành lõi không gián đoạn, 0014 số liệu dùng gói, 0015 cấu hình mang khoảng phiên bản và dòng có đơn vị sở hữu, 0016 xưởng phát triển tự động, 0017 kiểm thử của người dựng gói).
- Dữ liệu mẫu chuẩn: `docs/du_lieu_mau.md` (cây đơn vị, người, vai trò, mã máy chủ và máy giả lập, bảng mẫu, đồng hồ chuẩn, đối chiếu GIAOVIEC), tệp nạp được ở `data/mau_chuan/`. Tệp này là một phần của kế hoạch.
- Phân tích Baserow (develop, a26c5ce, 03/12/2026) và NocoDB (develop, fed0676, 04/12/2026): tóm tắt ở mục 10.
- Mã nguồn Baserow để chép và đối chiếu: bản a26c5ce, chỉ phần ngoài `premium/` và `enterprise/`, đặt ở thư mục chỉ đọc `third_party/baserow-a26c5ce/`, không nằm trong mã chạy (13.6 bước 3). Mọi chỗ "chép từ Baserow" trong kế hoạch đọc ở đây, không viết theo trí nhớ.

## 1. Quyết định đã chốt

| # | Nội dung | Quyết định (04/12/2026) |
|---|---|---|
| D0 | Cách dùng Baserow, NocoDB | Không nhúng nguyên sản phẩm nào cho người dùng. Chép có ghi nguồn phần MIT của Baserow (ngoài `premium/`, `enterprise/`). NocoDB chỉ học thiết kế, không chép mã (giấy phép Sustainable Use). Giữ nguyên `frontend/src/styles.css` |
| D1 | Bảng nội bộ | Làm **đầy đủ như Airtable**: người dùng tự tạo bảng, trường, nhập liệu, liên kết bảng |
| D2 | Biểu mẫu tự tạo | Người tạo chọn **đích**: (a) lưu thành dòng của bảng, hoặc (b) thành **hồ sơ** đi qua kiểm tra quy tắc và phê duyệt của lõi |
| D3 | Tự động hóa | **Được làm:** nhắc việc, thông báo, đồng bộ, ghi vào bảng nội bộ. **Gọi ra ngoài:** chỉ tới máy chủ đã khai báo. **Không bao giờ:** phê duyệt hay gửi hồ sơ thay người |
| D4 | Ghi về nguồn ngoài | Giai đoạn đầu: mọi kết nối ngoài **chỉ đọc**. Khi cần ghi, đi qua plugin có khai báo rõ thao tác ghi |
| D5 | Công thức | Làm **đầy đủ ngôn ngữ công thức**, mục tiêu ngang Baserow (118 hàm, 14 nhóm) |

## 2. Nguyên tắc không đổi

1. **Người quyết định:** trợ lý và luồng tự động chỉ chuẩn bị, nhắc, ghi nháp. Gửi hồ sơ và phê duyệt luôn do người bấm. Không có công cụ hay hành động tự động nào làm hai việc đó.
2. **Một cửa kiểm quyền:** mọi đọc/ghi dữ liệu, dù từ màn hình, API, trợ lý hay luồng tự động, đều đi qua cùng một chuỗi kiểm quyền (mục 4.5). Không có đường vòng.
3. **Có nhật ký:** mọi thay đổi cấu hình và dữ liệu đều ghi nhật ký (`audit_events`), có lịch sử theo dòng.
4. **Fail-closed:** không lấy được dữ liệu hoặc không kiểm được quyền thì coi là chưa đạt. Không bao giờ coi là đạt.
5. **Máy chủ theo mã:** quản trị chỉ chọn mã máy chủ đã khai trong cấu hình, giống `TTHC_PLUGIN_HOSTS`. Không nhập địa chỉ tùy ý.
6. **Migration chỉ thêm:** từ 018 trở đi. Không sửa migration cũ vì `migrate.py` kiểm checksum.
7. **Giao diện chung:** mọi màn hình mới dùng lớp và biến có sẵn trong `styles.css`. Chỉ thêm lớp mới khi thật cần, và dùng lại biến màu, bo góc, phông.

## 3. Thuật ngữ

| Thuật ngữ | Nghĩa |
|---|---|
| **Kết nối** | Máy chủ (chọn theo mã) cùng bí mật đăng nhập. Loại: PostgreSQL, MySQL, REST, iCal, thư (SMTP), Teams, và nội bộ (bảng nội bộ, dữ liệu thủ tục lõi) |
| **Bộ dữ liệu** | Tập bản ghi có danh sách trường. Bốn loại: bảng nội bộ, bảng/view của CSDL ngoài, API, bản ghi plugin cũ (`plugin_records`) |
| **Bảng nội bộ** | Bộ dữ liệu do MiraiKobo lưu, sửa được. Dữ liệu đồng bộ hoặc nhập một lần cũng nằm ở đây, với các trường đồng bộ ở chế độ chỉ đọc |
| **Chế độ lấy dữ liệu** | *Đọc trực tiếp* (truy vấn xuống nguồn mỗi lần xem), *Đồng bộ* (chép định kỳ vào bảng nội bộ), *Nhập một lần* |
| **Trường** | Cột có kiểu. *Trường tính toán* gồm: công thức, tra cứu, tổng hợp, đếm, tạo lúc/bởi, sửa lúc/bởi, số tự tăng |
| **Kiểu xem** | Cách xem một bộ dữ liệu kèm bộ lọc, sắp xếp, gom nhóm, trường ẩn: lưới, thẻ, kanban, lịch, dòng thời gian, cây, biểu mẫu. Có kiểu xem *chung*, *riêng* (của một người) và *khóa* (không ai sửa được, trừ người có quyền Quản lý trên bộ dữ liệu) |
| **Biểu mẫu** | Kiểu xem nhận dữ liệu. Có **đích**: *dòng* hoặc *hồ sơ* (D2) |
| **Luồng tự động** | Kích hoạt, rồi điều kiện, rồi các bước. Mỗi lần chạy đều có nhật ký |
| **Phần tử** (khối) | Thành phần kéo thả lên trang: tiêu đề, văn bản, bảng, nút, cột, khung biểu mẫu, kiểu xem, thẻ số liệu… Có cấu hình chung, kiểu dáng, điều kiện hiển thị và sự kiện |
| **Trang** | Một màn hình do đơn vị tự dựng: đường dẫn có tham số, nguồn dữ liệu, cây phần tử, quyền mở trang. Có bản đang sửa và bản đã xuất bản |
| **Nguồn dữ liệu của trang** | Truy vấn trang dùng để lấy dữ liệu (tìm dòng, đọc một dòng, gọi API đã khai). Dùng chung mọi trang hoặc riêng một trang |
| **Sự kiện, hành động** | Khi bấm nút hoặc gửi khung biểu mẫu, chạy lần lượt các hành động: tạo/sửa dòng, hiện thông báo, mở trang, làm mới nguồn dữ liệu… |
| **Gói tính năng** | Đóng gói bộ dữ liệu, trang, biểu mẫu, luồng tự động, quy tắc và công cụ trợ lý. Có phiên bản |
| **Giao gói** | Gắn một gói với một đơn vị, kèm mức *Kế thừa*, *Sử dụng*, *Quản lý* hoặc *Ẩn* |
| **Trang của tôi** | Trang chủ riêng của mỗi người: khối do đơn vị ghim, cộng khối người đó tự thêm |

## 4. Kiến trúc

### 4.1. Danh sách loại (registry)
Chép mô hình `Instance`/`Registry` của Baserow (`backend/src/baserow/core/registry.py`, MIT) vào `backend/app/registry.py`. Mỗi loại khai báo một `type` duy nhất. Frontend có danh sách tương ứng, nạp bằng `import.meta.glob` như `modules/registry.ts`, và khóa `type` hai phía phải trùng nhau.

| Danh sách | Các loại ban đầu |
|---|---|
| `connection_types` | `postgresql`, `mysql`, `rest`, `ical`, `smtp`, `teams`, `internal` (bảng nội bộ và dữ liệu thủ tục lõi, §4.7) |
| `dataset_types` | `internal`, `external_table`, `api`, `plugin_records`, `core_records` (dữ liệu thủ tục lõi chỉ đọc: hồ sơ, sổ phép, lịch đặt phòng của thủ tục lõi) |
| `field_types` | văn bản, văn bản dài, số, tiền tệ, phần trăm, thời lượng, đánh giá, đúng/sai, ngày, ngày giờ, email, URL, điện thoại, chọn một, chọn nhiều, người, tệp, liên kết, tra cứu, tổng hợp, đếm, công thức, tạo lúc/bởi, sửa lúc/bởi, số tự tăng, UUID, nút |
| `service_types` | dùng chung cho trang, luồng, tiện ích, biểu mẫu, trợ lý (mục 4.7). Đọc: tìm dòng, đọc một dòng, tổng hợp dòng, gọi API đã khai, dịch vụ gộp, tổng hợp khai báo, gom theo cây đơn vị (§4.7, §11.2). Ghi và gửi: tạo/sửa/xóa dòng nội bộ, gọi HTTP, gửi email, thông báo, Teams. Kích hoạt: dòng được thêm/sửa/xóa, theo lịch, webhook vào, biểu mẫu được gửi, hồ sơ đổi trạng thái. Các danh sách `trigger_types`, `action_types`, `page_data_source_types`, `page_action_types` bên dưới là tập con bọc quanh danh sách này |
| `view_types` | `grid`, `gallery`, `kanban`, `calendar`, `timeline`, `tree` (G4, §11.2), `form` (cộng ô chi tiết dòng dùng chung) |
| `element_types` | theo Baserow: tiêu đề, văn bản, liên kết, ảnh, nút, bảng, lặp lại, đánh giá, khung nhúng, cột, khung chứa, phần đầu, phần cuối, thanh menu, nhiều trang, ô nhập chữ, số, lựa chọn, hộp kiểm, chọn ngày giờ, chọn bản ghi, khung biểu mẫu. MiraiKobo thêm: kiểu xem của bảng, thẻ số liệu, biểu đồ, biểu mẫu đã tạo, khối từ gói, hỏi trợ lý |
| `page_data_source_types` | tìm dòng, đọc một dòng, tổng hợp dòng (bộ dữ liệu bất kỳ, qua chuỗi kiểm quyền), gọi API đã khai |
| `page_action_types` | theo Baserow: hiện thông báo, mở trang, làm mới nguồn dữ liệu, tạo/sửa/xóa dòng, gọi HTTP (máy chủ đã khai), gửi email. MiraiKobo thêm: chạy luồng tự động, mở biểu mẫu điền sẵn, hỏi trợ lý. Không có: gửi hồ sơ, phê duyệt, ghi vào nguồn ngoài |
| `trigger_types` | theo Baserow: dòng được thêm/sửa/xóa, trường đổi giá trị, theo lịch, webhook vào, bấm tay. MiraiKobo thêm: biểu mẫu được gửi, hồ sơ đổi trạng thái |
| `action_types` | theo Baserow: tìm dòng, đọc một dòng, tổng hợp dòng, tạo/sửa/xóa dòng (một hoặc hàng loạt), gửi email, gọi HTTP (chỉ máy chủ đã khai), chạy luồng khác, rẽ nhánh, lặp, đi tới bước, chờ. MiraiKobo thêm: gửi thông báo, gửi Teams, chạy đồng bộ nguồn. Không có: gửi hồ sơ, phê duyệt, ghi vào nguồn ngoài, chạy mã |
| `formula_functions` | 118 hàm theo nhóm của Baserow (mục 4.3) |
| `notification_channels` | trong ứng dụng, email (SMTP), Teams, Zalo (qua cổng đã khai), eOffice (qua máy chủ đã khai) |
| `file_stores` | thư mục cục bộ (volume), S3/MinIO |

Mỗi loại có trong danh sách là một điểm cắm plugin: thêm loại mới chỉ cần đăng ký, không sửa lõi.

### 4.2. Lưu bảng nội bộ: bảng Postgres thật
- **Cách lưu:** mỗi bảng nội bộ là một bảng thật trong schema riêng `kobo_data`, tên `t_<id>`, mỗi trường là cột `f_<id>`. Baserow cũng làm vậy.
- **Lý do:**
  - công thức dịch được sang SQL;
  - lọc, sắp xếp, gom nhóm, tổng hợp chạy trong CSDL;
  - đặt được chỉ mục;
  - kiểu dữ liệu được CSDL ràng buộc.
- **Phương án đã loại:** một bảng `jsonb` chung. Cách này đơn giản hơn nhưng công thức, sắp xếp, gom nhóm chậm, và không ràng buộc được kiểu.
- **Chạy lệnh đổi cấu trúc lúc hệ thống đang chạy:**
  - dùng role CSDL riêng `kobo_ddl`, chỉ có quyền trên schema `kobo_data`;
  - lệnh do `data/schema_ops.py` sinh từ khai báo trường, không bao giờ từ chuỗi người dùng nhập;
  - mỗi lần đổi đều ghi nhật ký;
  - các lệnh này nằm ngoài `migrate.py`, nên không ảnh hưởng checksum migration.
- **Cột hệ thống của mỗi bảng** (ADR 0015), tạo cùng bảng, người dùng không xóa được:
  - `_unit_id` (đơn vị sở hữu dòng);
  - `_created_by`, `_created_at`, `_updated_by`, `_updated_at`;
  - `_pack_version_id` (bản đã tạo dòng; để trống với đối tượng tự dựng).
- **Liên kết bảng:** dùng bảng nối `kobo_data.l_<field_id>`.
- **Bản ghi plugin cũ:** `plugin_records` giữ nguyên và được xem như một loại bộ dữ liệu chỉ đọc.

### 4.3. Công thức (D5)
- **Chép có ghi nguồn (MIT) từ Baserow:**
  - ngữ pháp `formula/BaserowFormula.g4` và `BaserowFormulaLexer.g4`;
  - hệ kiểu và định nghĩa hàm trong `backend/src/baserow/contrib/database/formula/`.
- **Viết lại phần sinh mã:** Baserow dịch sang biểu thức Django ORM, MiraiKobo dịch sang SQL bằng `psycopg.sql` cho bảng nội bộ.
- **Bộ tính bằng Python:** cho bộ dữ liệu *đọc trực tiếp* và *API*, vì ở đó không chạy SQL được. Hàm nào chỉ có một phía thì ghi rõ trong danh mục hàm.
- **An toàn:** chỉ dịch từ cây cú pháp. Hàm phải nằm trong danh sách trắng. Giá trị luôn đưa vào dưới dạng tham số. Có giới hạn độ sâu và thời gian chạy.
- **Trình soạn công thức trên frontend:**
  - gợi ý tên hàm và tên trường;
  - báo lỗi cú pháp ngay khi gõ;
  - xem trước kết quả trên 5 dòng đầu.
  - Bộ phân tích phía trình duyệt sinh từ cùng file ngữ pháp, dùng `antlr4ng` cho TypeScript.
- **Hai đợt:**
  - đợt 1 làm lõi ngôn ngữ, hệ kiểu và khoảng 60 hàm thông dụng (văn bản, số, ngày, logic, chọn, liên kết);
  - đợt 2 làm đủ 118 hàm, gồm mảng, JSON, khoảng thời gian, tệp.
- **Quan hệ với `domain/rules_engine.py`:** bộ thông dịch quy tắc hiện có vẫn dùng cho quy tắc thủ tục. Về sau, điều kiện của quy tắc và của luồng tự động có thể viết bằng cú pháp công thức. Đây là việc riêng, không nằm trong kế hoạch này.

### 4.4. Hàng đợi việc nền
- **Hiện trạng:** backend chưa có tiến trình chạy nền.
- **Cách làm:**
  - thêm bảng `jobs` và dịch vụ `worker` mới trong `docker-compose.yml` (dùng chung image backend);
  - worker lấy việc bằng `SELECT … FOR UPDATE SKIP LOCKED`;
  - không thêm Redis.
- **Dùng cho:**
  - đồng bộ định kỳ;
  - nhập tệp lớn;
  - chạy luồng tự động;
  - gửi email và thông báo, gom thư hằng ngày/hằng tuần;
  - xuất tệp;
  - dọn thùng rác.
- **Theo dõi:** mỗi việc có số lần thử lại, hạn chờ và nhật ký. Quản trị xem được trên trang Nhật ký.

### 4.5. Chuỗi kiểm quyền
Học cách xếp `PERMISSION_MANAGERS` theo thứ tự của Baserow. Mỗi yêu cầu đọc/ghi đi lần lượt qua các bước; bước nào từ chối thì dừng.

1. **Quyền vai trò:** bảng `permissions` và `role_permissions` hiện có (vai trò của lõi: `employee`, `approver`, `admin`…), cộng **vai trò theo đơn vị** (`unit_roles`, G1): Lãnh đạo, Chuyên viên, Giám đốc, Quản trị đơn vị của một đơn vị, có từ ngày, đến ngày. Quản trị hệ thống là vai trò `admin` của lõi. Người thuộc nhiều đơn vị chọn một **đơn vị đang làm việc**; các bước sau tính theo đơn vị đó.
2. **Gói được giao** cho đơn vị đang làm việc của người dùng: *Sử dụng* cho thao tác thường, *Quản lý* cho sửa cấu hình. Gói *Ẩn* thì không thấy gì.
3. **Quyền trên đối tượng:** bộ dữ liệu, kiểu xem, trang, biểu mẫu, luồng tự động, dịch vụ, kết nối. Có thể cấp cho vai trò, đơn vị hoặc người, ở mức Xem, Sửa dữ liệu hoặc Quản lý.
   - **Quyền Quản lý trên bộ dữ liệu:** sửa trường, kiểu xem chung và kiểu xem khóa, khai dịch vụ trên bộ dữ liệu đó, cấp quyền cho người khác. Mặc định có ở Lãnh đạo và Quản trị đơn vị của đơn vị sở hữu bộ dữ liệu. Bộ dữ liệu của gói (từ G7): đơn vị đang làm việc có mức Quản lý của gói, và người đó là Lãnh đạo hoặc Quản trị đơn vị.
   - **Dịch vụ:** đọc được dịch vụ khi đọc được bộ dữ liệu hoặc kết nối mà dịch vụ trỏ tới. Khai hay sửa dịch vụ cần quyền Quản lý trên bộ dữ liệu đó; với dịch vụ trên kết nối ngoài, cần quyền dùng kết nối.
   - **Kết nối:** quản trị hệ thống khai và cấp quyền dùng kết nối cho đơn vị hoặc gói. Người có quyền Quản lý trên một bộ dữ liệu của đơn vị được cấp thì dùng được kết nối đó.
   - **Trang và biểu mẫu của gói** chạy với quyền người xem, giao với các quyền đã cấp cho gói lúc cài (`pack_install_grants`, G9): quyền nào chưa cấp thì phần dùng quyền đó tắt, dù người xem có quyền.
4. **Phạm vi dòng:** điều kiện lọc gắn vào bộ dữ liệu, ví dụ "đơn vị bằng đơn vị người xem", "người tạo là tôi", "trường Người chứa tôi". Có thể dùng cả đơn vị cấp dưới qua `units.parent_id`.
5. **Quyền theo trường:** ẩn, chỉ đọc, hoặc sửa được, theo vai trò. Trường gắn cờ *nhạy cảm* (ví dụ lương) mặc định bị ẩn.

Toàn bộ chuỗi nằm trong `backend/app/data/access.py`. Trợ lý, API, luồng tự động và màn hình đều gọi vào đây. Danh mục năng lực (`capabilities/effective.py`) thêm bước 2 để menu chỉ hiện gói được giao.

### 4.6. Trợ lý
- **Công cụ đọc tự sinh** cho mỗi bộ dữ liệu người hỏi được thấy: xem cấu trúc, tìm bản ghi, xem một bản ghi, đếm, tổng hợp. Học theo 13 công cụ MCP của NocoDB và bộ công cụ MCP của Baserow. Cách sinh giống `plugins/catalog_gen.py` hiện nay.
- **Chọn công cụ theo câu hỏi:** dùng `capabilities/retrieval.py`, để không đưa hàng trăm công cụ vào một lượt.
- **Công cụ ghi chỉ tạo nháp:**
  - dòng nháp, biểu mẫu điền sẵn, luồng tự động nháp;
  - người dùng xem rồi tự bấm lưu, gửi hoặc bật.
- **Trường trợ lý không đọc:** mỗi trường có tùy chọn "Cho trợ lý đọc", mặc định bật, tắt cho trường nhạy cảm; công cụ tự sinh bỏ qua trường đã tắt.
- **Thêm tiện ích lên Trang của tôi** là thay đổi riêng của người dùng, không phải hồ sơ: trợ lý dựng sẵn, người dùng bấm "Xong" thì mới lưu.
- **Chế độ chạy:** theo `MODE_KINDS` hiện có. Chế độ B chỉ đọc; chế độ C được đọc, kiểm tra, ghi nháp và điều khiển giao diện.
- **Nghiệm thu phần trợ lý** kiểm phần hệ thống: công cụ nào được sinh, gọi công cụ với tham số cho trước thì trả gì, ai không có công cụ nào. Kiểm thử chạy với trợ lý giả theo luật, không dạy trợ lý giả nhận đúng câu của kiểm thử. Việc hiểu câu hỏi do vai đánh giá kiểm trên môi trường thử với mô hình thật, không nằm trong kiểm thử đã khóa.

### 4.7. Kết nối và Dịch vụ: chỗ nối giao diện, tự động hóa và nguồn dữ liệu
Baserow không cho từng ứng dụng tự truy vấn dữ liệu. App Builder, Automation và Dashboard cùng dựa trên hai lớp trong `core/` (MIT):
- **Kết nối** (`core/integrations`): thông tin để vào một nơi (CSDL nội bộ, máy chủ HTTP, SMTP, Slack, AI), kèm chạy với quyền của ai (`authorized_user`).
- **Dịch vụ** (`core/services`): một thao tác đã cấu hình trên một kết nối.
  - Đọc: liệt kê dòng, đọc một dòng, tổng hợp dòng, gọi HTTP GET.
  - Ghi và gửi: tạo/sửa/xóa dòng, gọi HTTP, gửi email.
  - Kích hoạt: dòng được thêm/sửa/xóa, theo lịch, webhook vào, email vào.
  - Mỗi loại dịch vụ đăng ký một lần trong registry và dùng lại ở mọi ứng dụng.
- **Nơi dùng chỉ giữ khóa trỏ tới một Dịch vụ:** nguồn dữ liệu của trang (`builder/data_sources`), hành động theo sự kiện (`builder/workflow_actions`), bước của luồng (`automation/nodes`), nguồn dữ liệu của tiện ích (`dashboard/data_sources`).
- **Dữ liệu chảy giữa các phần qua công thức chạy lúc dùng.** Mỗi nơi có tập "nhà cung cấp dữ liệu" riêng:
  - trên trang: nguồn dữ liệu, tham số trang, người dùng, dữ liệu biểu mẫu, dòng hiện tại;
  - trong luồng: kết quả các bước trước.
- **Chỗ nối chéo:**
  - bảng phát tín hiệu khi dòng đổi, kích hoạt luồng (`integrations/local_baserow/receivers.py`);
  - nút trên trang khởi chạy một luồng (`start_workflow`);
  - luồng ghi dòng, trang làm mới nguồn dữ liệu là thấy dữ liệu mới.

MiraiKobo làm theo đúng cách này:
- `data_connections` (G2) là lớp Kết nối. Thêm loại kết nối `internal` cho bảng nội bộ và dữ liệu thủ tục lõi.
- Thêm bảng `services` và danh sách `service_types` dùng chung (G2). Trang (G7), luồng (G6), Trang của tôi (G8), biểu mẫu đích "dòng" (G5) và trợ lý đều gọi dịch vụ. Không nơi nào tự viết truy vấn riêng.
- **Mọi dịch vụ chạy qua chuỗi kiểm quyền (4.5).** Khác Baserow ở chỗ chạy với quyền của ai:
  - trang và Trang của tôi: quyền của người đang xem. Baserow dùng người được ủy quyền của kết nối, vì khách xem trang Baserow không phải người dùng Baserow;
  - luồng tự động của đơn vị: quyền của người xuất bản luồng, kiểm lại mỗi lần chạy; mất quyền thì luồng dừng và báo;
  - luồng của gói đã cài: **danh tính gói** (ADR 0011), có từ G7. Danh tính gói ghi được bảng của gói và bảng của gói khác mà manifest khai quyền ghi (qua `requires`, `enhances`); đọc được bộ dữ liệu mà manifest khai. Từ G9 thêm danh sách quyền xin và cấp từng quyền lúc cài: quyền nào không cấp thì danh tính gói không có quyền đó;
  - biểu mẫu đích dòng: quyền của người gửi;
  - trợ lý: quyền của người hỏi.
- Chỉ trả về những trường nơi dùng thực sự cần (học `formula_property_extractor` của Baserow).
- Mỗi dịch vụ có mục "Dùng ở" (màn 1b). Sửa hoặc xóa dịch vụ thì báo trước những trang, luồng, tiện ích bị ảnh hưởng.
- **Sửa dịch vụ có hiệu lực ngay với mọi nơi dùng**, kể cả trang đã xuất bản: trang lưu khóa trỏ tới dịch vụ, không chép cấu hình dịch vụ. Muốn thử trước thì nhân bản dịch vụ, sửa bản sao, rồi đổi nơi dùng sang bản sao.
- Tham số của dịch vụ (ví dụ `from`, `to`, `room`) do nơi dùng truyền vào: trang lấy từ tham số trang, luồng lấy từ bước trước, tiện ích lấy từ bộ lọc trang. Dịch vụ không tự đọc tham số trang.
  - Mỗi tham số khai bắt buộc hay không.
  - Tham số không bắt buộc mà nơi dùng để trống thì điều kiện dùng tham số đó bị bỏ qua, không lọc theo giá trị rỗng.
  - Tham số bắt buộc mà trống thì dịch vụ báo lỗi, không trả dòng nào (fail-closed).
- **Dịch vụ gộp:** một loại dịch vụ đọc gộp kết quả của vài dịch vụ đọc (ví dụ "Lịch họp và công tác" gộp Lịch đặt phòng nội bộ và lịch công tác từ API), để tiện ích chỉ cần một dịch vụ.
  - Dịch vụ gộp khai danh sách trường chung và ánh xạ trường của từng dịch vụ con sang đó (ví dụ Bắt đầu, Kết thúc của Lịch đặt phòng và `start`, `end` của lịch công tác sang Bắt đầu, Kết thúc).
  - Mỗi dịch vụ con vẫn kiểm quyền riêng. Một dịch vụ con lỗi hay bị từ chối quyền thì cả dịch vụ gộp báo lỗi, không trả kết quả thiếu.
- **Dịch vụ tổng hợp khai báo** (G2, §11.2): nhóm theo trường, hàm gộp (đếm, tổng, trung bình, nhỏ nhất, lớn nhất), xếp hạng, tỉ lệ so với tổng nhóm, hệ số tra bảng. Dịch từ cây cú pháp như công thức (ADR 0006), chạy trên tập dòng đã áp phạm vi dòng và quyền theo trường. Không nhận chuỗi SQL.
- **Dịch vụ gom theo cây đơn vị** (G2, §11.2): cộng số liệu của mỗi đơn vị với các đơn vị con theo `units.parent_id`; chỉ trả nhánh người xem được xem.
- **Mã máy chủ đã khai** viết chữ thường, nối bằng gạch dưới. Danh sách đầy đủ, loại và máy giả lập của từng mã ở `docs/du_lieu_mau.md` mục 5: `hrm_csdl`, `hrm_api`, `giaoviec_csdl`, `kho_vat_tu_csdl`, `lich_cong_tac`, `thiet_bi_api`, `cpc_analytics`, `smtp_noi_bo`, `eoffice_api`, `zalo_gateway`, `kho_vat_tu`, `tai_san`, `teams_hanh_chinh`.

### 4.8. Phiên bản gói chạy song song (ADR 0012)
Mỗi gói chỉ cài một lần cho cả hệ thống. Dù vậy, các đơn vị có thể ở hai bản khác nhau, cùng chạy trên một bộ dữ liệu. Cập nhật gói không cắt ngang người đang dùng.

- **Ghim theo đơn vị:**
  - giao gói ghi cả phiên bản; đơn vị con kế thừa bản của đơn vị cha trừ khi đặt riêng;
  - đơn vị mới được giao nhận bản hiện hành;
  - ngoại lệ duy nhất là **nhóm dùng thử**: một danh sách người dùng bản mới trước đơn vị của họ.
- **Lắp cấu hình theo bản:** khi mở trang, lắp menu, chạy luồng hay huy hiệu, máy lấy cấu hình của bản mà đơn vị đang làm việc ghim. Bản đã phát hành không sửa.
  - Mọi đối tượng cấu hình mang `pack_id` và khoảng phiên bản `from_version_id`, `to_version_id`. Đối tượng không đổi giữa hai bản thì dùng chung. Đối tượng đổi thì sửa theo kiểu chép khi ghi, giữ `stable_key` (ADR 0015).
  - Mọi lần đọc cấu hình đi qua `config.objects_for(pack, version)`.
- **Tối đa hai bản:**
  - bản hiện hành và bản cũ; bản cũ có **hạn chuyển** 30 ngày, hết hạn thì tự nâng ngoài giờ;
  - bản vá của bản hiện hành thay bản đó tại chỗ;
  - không phát hành bản lớn kế tiếp khi bản cũ chưa thu gọn xong.
- **Dữ liệu đổi theo ba bước: mở rộng → song song → thu gọn.** Ví dụ trường Phòng của Đặt phòng họp đổi từ Chọn một sang Liên kết tới bảng Phòng họp:

  ```text
  Mở rộng    lúc cài 2.0.0          thêm cột liên kết, không xóa cột cũ; chạy nền điền cột mới theo lô
  Song song  1.2.0 và 2.0.0 cùng chạy  cầu nối giữ hai cột khớp theo cả hai chiều
  Thu gọn    không còn đơn vị ở 1.2.0  xóa cột cũ: có ảnh chụp, vào thùng rác 72 giờ
  ```

  - **Cầu nối dữ liệu:**
    - máy tự sinh cho các trường hợp đổi tên, đổi kiểu, tách trường, gộp trường;
    - trường hợp khác thì người dựng viết bằng công thức;
    - kiểm tự động chạy cầu nối theo cả hai chiều trên dữ liệu mẫu (G9).
  - **Không viết được cầu nối:** bản đó "chuyển một lần". Mọi đơn vị đổi cùng lúc, ngoài giờ, báo trước 7 ngày, bắt buộc qua duyệt kho.
- **Mỗi sự kiện chỉ một bản xử lý:**
  - sự kiện trên một dòng do bản của đơn vị sở hữu dòng xử lý, theo phạm vi dòng 4.5; không xác định được đơn vị thì bản hiện hành xử lý;
  - luồng chạy theo lịch thì chạy riêng cho từng đơn vị, với bản của đơn vị đó.
- **Người đang thao tác:**
  - đổi bản chỉ có hiệu lực từ lần mở trang kế tiếp;
  - biểu mẫu gửi kèm số phiên bản; máy chủ vẫn nhận biểu mẫu của bản trước trong 24 giờ.
- **Loại bản và cách triển khai.** Máy đề nghị loại bản bằng cách so manifest với bản trước. Bảng này giống bảng ở ADR 0012; chủ gói chọn cách triển khai trong cột "Được chọn" khi phát hành, quản trị hệ thống sửa được:

  | Loại | Ví dụ | Cầu nối | Duyệt | Cách triển khai mặc định | Được chọn |
  |---|---|---|---|---|---|
  | Bản vá (1.0.1) | Sửa nhãn, sửa công thức sai, sửa trang | Không | Tự duyệt | Tự động ban đêm (20:00–06:00) | Tự động ban đêm, Theo đợt |
  | Bản nhỏ tự duyệt (1.1.0): không thêm quyền, không thêm máy chủ | Thêm trường, thêm trang, thêm luồng | Không | Tự duyệt | Theo đợt | Theo đợt, Tự động ban đêm |
  | Bản nhỏ cần duyệt: có thêm quyền hoặc máy chủ | Thêm bước gửi Zalo | Không | Duyệt kho | Theo đợt | Chỉ Theo đợt (khóa Tự động ban đêm) |
  | Bản lớn (2.0.0) | Xóa hoặc đổi kiểu trường, đổi luồng | Bắt buộc | Duyệt kho | Đơn vị chọn ngày trong hạn chuyển (bắt buộc) | Chỉ Đơn vị chọn ngày |
  | Bản lớn không viết được cầu nối | Đổi nghĩa dữ liệu mà công thức không nối được | Không có | Duyệt kho (bắt buộc) | Chuyển một lần (bắt buộc) | Chỉ Chuyển một lần |

  - **Chuyển một lần:** mọi đơn vị đổi cùng lúc, ngoài giờ (20:00–06:00), báo trước quản trị đơn vị ít nhất 7 ngày.
  - G7 có Tự động ban đêm, Đơn vị chọn ngày và Chuyển một lần; Theo đợt và duyệt kho có từ G9. Trước G9, bản nhỏ dùng Tự động ban đêm.

- **Theo đợt:**
  - mặc định: nhóm dùng thử và đơn vị chủ gói → khoảng 30% đơn vị → các đơn vị còn lại;
  - mỗi đợt theo dõi ít nhất 24 giờ rồi tự sang đợt sau;
  - **ngưỡng tự dừng** do chủ gói đặt, mặc định: tỉ lệ lỗi của bản mới cao hơn bản cũ quá 1 điểm phần trăm, hoặc một lỗi lặp quá 3 lần, hoặc có 3 báo lỗi từ người dùng;
  - tự dừng thì không chuyển thêm đơn vị nào, và báo chủ gói cùng quản trị hệ thống. Hạ bản do người bấm.
- **Hạ bản:** ghim đơn vị về bản trước. Trong lúc hai bản còn chạy song song, dữ liệu nhập ở bản mới vẫn còn nhờ cầu nối. Ảnh chụp chỉ dùng khi có sự cố dữ liệu.
- **Gói cần kiểm theo đơn vị:** đơn vị còn ở Giao việc 1.0 thì không nâng được Hồi tố 1.1 (bản này cần Giao việc 1.1); kho đề nghị nâng kèm cho đơn vị đó.
- **Lớp tùy biến:** chỗ đụng nhau với bản mới được giải quyết khi chính đơn vị đó nâng, không chặn đơn vị khác.
- **Vòng đời một bản:**

  ```text
  Nháp → Chờ duyệt → Đã phát hành → Đang triển khai (đợt 1, 2, 3) → Hiện hành → Cũ (đến hạn chuyển) → Đã thu gọn
                                         └→ Tự dừng (vượt ngưỡng) → tiếp tục, hoặc hạ các đơn vị đã nâng về bản trước
  ```

- **Số liệu dùng (ADR 0014):**
  - sự kiện dùng ghi ở chuỗi kiểm quyền và lớp dịch vụ, theo lô, chạy nền; chỉ ghi đối tượng và thao tác, không ghi nội dung;
  - gộp theo gói, phiên bản, đơn vị và ngày;
  - chủ gói và người bảo trì thấy số gộp theo đơn vị và theo bản của gói mình; quản trị đơn vị thấy số gộp của đơn vị mình và các đơn vị con (ADR 0014);
  - chỉ quản trị hệ thống được "Xem theo người": phải nhập lý do, có nhật ký;
  - nhóm dưới 5 người thì chủ gói, người bảo trì và quản trị đơn vị thấy "< 5" thay cho con số; quản trị hệ thống thấy số thật.

### 4.9. Phát hành lõi không gián đoạn (ADR 0013)
- **Backend:** hai bản chạy sau nginx, thay lần lượt. Bản mới phải báo khỏe ở `/api/system/status` rồi mới nhận lưu lượng. Bản cũ xử lý xong yêu cầu đang chạy (tối đa 30 giây) rồi mới tắt. Kịch bản phát hành nằm trong kho mã.
- **Migration:**
  - chạy trước, đổi mã sau; mã bản N phải chạy được với CSDL bản N+1;
  - đổi tên hay xóa cột lõi làm qua hai lần phát hành;
  - kiểm thử tự động chạy bộ kiểm thử của bản N trên CSDL của bản N+1.
- **Worker:** khi nhận lệnh dừng, làm xong việc đang dở trong 60 giây hoặc trả việc lại hàng đợi. Mọi việc phải chạy lại được an toàn.
- **Frontend:**
  - tên tệp có mã băm; giữ tệp của bản trước 7 ngày;
  - ứng dụng hỏi `/api/system/version` mỗi 5 phút; có bản mới thì hiện "Đã có bản mới, tải lại khi tiện", không tự tải lại.
- **Loại:** có phiên bản cấu hình và bước nâng cấu hình cũ. Không gỡ được loại khi còn gói dùng nó.
- **Công tắc tính năng:** phần lõi mới bật cho nhóm thử trước.
- **Môi trường:** phát triển → thử (cấu hình như thật, dữ liệu đã xóa tên) → thật.
- **Quay lại:** chạy lại image trước. Làm được vì CSDL mới vẫn tương thích với mã cũ.

## 5. Mô hình dữ liệu (migration 018 trở đi)
Chỉ liệt kê bảng và cột chính. Chi tiết viết khi làm từng giai đoạn.

Mọi bảng cấu hình có thêm `pack_id`, `from_version_id`, `to_version_id`, `stable_key` ngay từ khi tạo bảng. Từ G1 tới G6 các cột này để trống (ADR 0015). Bảng cấu hình theo đúng danh sách của ADR 0015: `datasets`, `dataset_fields`, `views`, `forms`, `services`, `automation_workflows` và các bước (`automation_nodes`), `pages` và phần tử (`page_elements`), nguồn dữ liệu (`page_data_sources`), hành động (`page_workflow_actions`), `nav_items`, khóa cài đặt đơn vị của gói, loại hồ sơ (`request_types`).

| Giai đoạn | Bảng | Cột chính |
|---|---|---|
| G0 | `jobs` | loại, tham số, trạng thái, số lần thử, hạn chờ, kết quả |
| G0 | `files` | kho, khóa, tên, kiểu, kích thước, mã băm, người tải, bộ dữ liệu/dòng |
| G0 | `notifications`, `notification_prefs` | người nhận, loại, liên kết, đã đọc; kênh và nhịp (ngay, hằng ngày, hằng tuần) |
| G0 | `feature_flags` | khóa, mô tả, bật cho (mọi người, nhóm thử, đơn vị), người đổi, lúc đổi (ADR 0013) |
| G0 | `system_releases` | phiên bản lõi, lúc phát hành, migration đã chạy, người phát hành, kết quả, lần quay lại |
| G1 | `unit_roles` | vai trò theo đơn vị: người, đơn vị, vai trò (`lanh_dao`, `chuyen_vien`, `giam_doc`, `quan_tri_don_vi`; G9 thêm `xay_dung_goi`), từ ngày, đến ngày. Người có dòng còn hiệu lực ở nhiều đơn vị là người kiêm nhiệm. Dữ liệu mẫu: `docs/du_lieu_mau.md` mục 4 |
| G1 | `dataset_groups` | nhóm bảng của một đơn vị (ví dụ "Hành chính"): tên, đơn vị, thứ tự. Chỉ để xếp, không mang quyền riêng |
| G1 | `datasets` | loại, tên, đơn vị sở hữu, nhóm bảng, gói, chế độ lấy dữ liệu, phạm vi dòng, cờ chỉ đọc |
| G1 | `dataset_fields` | kiểu, tên, thứ tự, cấu hình (lựa chọn, định dạng, công thức), cờ bắt buộc, cờ nhạy cảm, cờ cho trợ lý đọc, quyền theo vai trò |
| G1 | `row_history` | bộ dữ liệu, dòng, người, lúc, trước/sau theo trường. Giữ 180 ngày, đổi được |
| G1 | `row_comments` | bộ dữ liệu, dòng, người, nội dung, người được nhắc tên |
| G1 | `trash_items` | loại đối tượng, mã, người xóa, lúc xóa. Tự xóa hẳn sau 72 giờ, đổi được |
| G1 | `views` | bộ dữ liệu, loại, tên, cấu hình, chủ sở hữu (khi là kiểu xem riêng), cờ khóa. G1 chỉ có lưới với lọc một tầng, sắp xếp, trường ẩn; G4 thêm loại khác, lọc lồng nhóm, gom nhóm, tổng hợp, kiểu xem riêng và khóa |
| G1 | `snapshots` | ảnh chụp để khôi phục bảng nội bộ: cấu trúc và dữ liệu (không gồm dữ liệu nguồn ngoài). Tự chụp trước khi nhập dữ liệu, đổi kiểu trường, áp khác biệt cấu trúc (G2); G7 thêm ảnh chụp gói và trang. Giữ 30 ngày, tối đa 20 ảnh mỗi đối tượng (quá thì xóa ảnh cũ nhất). Muốn giữ lâu hơn thì xuất ra tệp |
| G2 | `data_connections` | loại, mã máy chủ, tham chiếu bí mật, cờ chỉ đọc cấu trúc/dữ liệu |
| G2 | `dataset_sources` | kết nối, schema/bảng hoặc đường dẫn API, `list_path`, lịch đồng bộ, ảnh chụp cấu trúc lần cuối |
| G2 | `services` | loại dịch vụ, kết nối, cấu hình (jsonb, các ô công thức), người tạo. Trang, luồng, tiện ích, biểu mẫu trỏ tới (mục 4.7) |
| G2 | `sync_runs` | lần chạy, số dòng thêm/sửa/xóa, lỗi, khác biệt cấu trúc |
| G4 | `views` (mở rộng) | thêm loại thẻ, kanban, lịch, dòng thời gian, cây; cấu hình lọc lồng nhóm, gom nhóm, tổng hợp; kiểu xem riêng và khóa |
| G5 | `forms` | kiểu xem, đích (`row` hoặc `request`), loại hồ sơ đích, điều kiện hiển thị, cấu hình điền sẵn, người nhận thông báo, lời cảm ơn/chuyển trang, bản nháp và bản đã xuất bản |
| G5 | `request_types` | loại hồ sơ: mã, tên, tiền tố mã hồ sơ, đơn vị sở hữu, trường, quy tắc kiểm, tuyến duyệt (cấp duyệt và người theo dõi), trường được sửa khi duyệt, dòng gắn kèm (bộ dữ liệu, trường trạng thái) và trạng thái của dòng khi gửi, khi trả lại, khi tự đóng; luồng Áp kết quả. Hai thủ tục lõi hiện có (nghỉ phép, quyền truy cập) vẫn khai bằng mã trong registry; loại hồ sơ mới khai bằng bảng này. Từ G7 loại hồ sơ có thể thuộc gói (ADR 0015) |
| G5 | `approval_delegations` | ủy quyền duyệt: người ủy quyền, người nhận, loại hồ sơ hay mọi loại, từ ngày, đến ngày, người tạo |
| G6 | `automation_workflows`, `automation_nodes`, `automation_workflow_runs`, `automation_node_runs` | theo mô hình Baserow: luồng có `graph` (jsonb, vị trí các bước và nhánh), trạng thái Nháp/Đang chạy/Tạm dừng/Bị hệ thống tắt, bản xuất bản tách khỏi bản đang sửa; bước có loại, nhãn, ghi chú, cấu hình, xử lý lỗi; nhật ký từng lần chạy và từng bước (Hoàn thành, Lỗi, Bỏ qua, Thử lại, Đang chờ) |
| G6 | `webhook_subscriptions`, `webhook_deliveries` | webhook gửi ra: sự kiện, điều kiện, máy chủ theo mã, khóa ký, số lần gửi lại, nhật ký |
| G7 | `pages`, `page_elements`, `page_data_sources`, `page_workflow_actions` | theo mô hình App Builder của Baserow: trang có đường dẫn, tham số đường dẫn và truy vấn, quyền mở trang; phần tử có loại, phần tử cha, vị trí trong khung chứa, thứ tự, cấu hình, kiểu dáng (chỉ chọn bố cục), `visibility`/`role_type`/`roles`, điều kiện hiển thị (công thức); nguồn dữ liệu dùng chung hoặc riêng trang; hành động theo sự kiện của phần tử, có thứ tự. Bản xuất bản lưu thành ảnh chụp |
| G7 | `feature_packs`, `feature_pack_versions`, `pack_assignments`, `pack_reviews` | gói, phiên bản, manifest; giao cho đơn vị + quyền; duyệt mẫu |
| G7 | `feature_pack_dependencies` | phiên bản gói, gói cần, phiên bản tối thiểu, loại (`requires` hoặc `enhances`) |
| G7 | `pack_extensions` | phiên bản gói nguồn, gói đích, đối tượng đích (bảng, trang, hộp hồ sơ, danh mục báo cáo), loại mở rộng, cấu hình |
| G7 | `feature_pack_bundles` | bộ gói, danh sách gói và phiên bản tối thiểu |
| G7 | `pack_unit_settings` | gói, đơn vị, khóa, giá trị, kế thừa hay đặt riêng |
| G7 | `nav_items` | nguồn (lõi, gói, trang, liên kết), khóa, nhãn và biểu tượng mặc định, nhóm đề nghị, vai trò thấy mặc định, dịch vụ đếm huy hiệu |
| G7 | `nav_layouts` | phạm vi (tổ chức hoặc đơn vị), cây nhóm và mục, mục ẩn, mục khóa, nhãn và biểu tượng đổi, vai trò thấy từng mục, dịch vụ huy hiệu đổi, thứ tự theo vai trò, mục đã xếp từ hàng chờ, phiên bản, trạng thái nháp / đã xuất bản |
| G7 | `user_nav_prefs` | người, mục ghim, mục ẩn, nhóm thu gọn, thứ tự riêng, bật "Gần đây", 3 trang mở gần nhất (cập nhật mỗi lần người đó mở trang) |
| G7 | `snapshots` (mở rộng) | thêm ảnh chụp cấu hình gói và trang, kèm dữ liệu các bảng nội bộ liên quan. Tự chụp thêm trước khi cập nhật hay gỡ gói. Muốn giữ lâu hơn 30 ngày thì xuất gói ra tệp |
| G7 | `pack_assignments` (thêm cột) | phiên bản đang ghim, kế thừa hay đặt riêng, hạn chuyển (mục 4.8) |
| G7 | `pack_pilot_members` | gói, phiên bản, người trong nhóm dùng thử |
| G7 | `pack_version_changes` | đơn vị, từ bản, sang bản, người đổi, lúc đổi, lý do (theo đợt, đơn vị chọn, tự động, hết hạn chuyển, hạ bản) |
| G7 | `pack_schema_steps` | phiên bản, bước (mở rộng, cầu nối, thu gọn), đối tượng, trạng thái, số dòng đã xử lý, lỗi |
| G7 | `pack_rollouts` | phiên bản, cách triển khai (Tự động ban đêm, Đơn vị chọn ngày, Chuyển một lần), hạn chuyển, ngày đơn vị hẹn nâng, trạng thái, người dừng và lý do. G9 thêm đợt và ngưỡng tự dừng |
| G8 | `home_layouts`, `unit_pinned_blocks` | bố cục Trang của tôi theo người; khối đơn vị ghim |
| G9 | `pack_workspaces` | gói đang dựng: chủ gói (đơn vị), người dựng, người bảo trì, schema thử, dữ liệu mẫu, người được mời thử |
| G9 | `feature_pack_versions` (thêm cột) | tầng phát hành (nháp, trong đơn vị, chia sẻ có mời, toàn công ty, chính thức), nhật ký thay đổi, bước chuyển dữ liệu, tham số khi cài |
| G9 | `pack_permissions` | quyền gói xin theo phiên bản: bộ dữ liệu ngoài gói, máy chủ đã khai, kênh gửi, tên bí mật, công cụ trợ lý |
| G9 | `pack_install_grants` | quyền quản trị đã cấp khi cài, người cấp, lúc cấp, thu hồi |
| G9 | `pack_check_runs` | phiếu kiểm tự động: luật, kết quả từng mục, kịch bản chạy thử |
| G9 | `pack_reviews` (mở rộng) | người duyệt, vai trò duyệt (kho, chủ dữ liệu, an toàn thông tin), nhận xét theo đối tượng, quyết định, hạn |
| G9 | `pack_customizations` | lớp tùy biến của đơn vị trên gói đã cài |
| G9 | `pack_feedback`, `pack_health_daily` | hỏi đáp, báo lỗi, đánh giá; số đơn vị, người dùng, lượt chạy, lỗi, dung lượng theo ngày |
| G9 | `pack_test_criteria`, `pack_test_scenarios`, `pack_test_runs` | tiêu chí nghiệm thu của gói (mã TC, nội dung, kịch bản gắn kèm); kịch bản thử (người dùng mẫu và đồng hồ bắt đầu, các bước jsonb bám `stable_key`, tiêu chí); từng lần chạy (kết quả từng bước, ảnh màn, thời gian, người chạy hoặc kiểm tự động) (ADR 0017) |
| G9 | `pack_sample_personas`, `pack_host_mocks` | người dùng mẫu theo vai trò và đơn vị mẫu; máy chủ giả lập của không gian dựng: mã máy chủ đã khai, phản hồi mẫu, yêu cầu đã ghi lại |
| G9 | `pack_rollouts` (thêm cột) | cách Theo đợt: các đợt (đơn vị, lúc bắt đầu, thời gian theo dõi), ngưỡng tự dừng, đợt hiện tại |
| G9 | `usage_events`, `pack_usage_daily` | sự kiện dùng thô, giữ 90 ngày; số gộp theo gói, phiên bản, đơn vị, ngày: người dùng khác nhau, lượt mở trang, lượt gửi biểu mẫu, dòng tạo hoặc sửa, lượt chạy luồng, lỗi, thời gian xử lý (ADR 0014) |

## 6. Các giai đoạn
Thứ tự theo phụ thuộc. Kích thước tương đối: M (vừa), L (lớn), XL (rất lớn). Mỗi giai đoạn chỉ coi là xong khi đạt đủ tiêu chí nghiệm thu, có kiểm thử pytest và kiểm thử giao diện.

### G0. Nền móng (L)
- **Việc:**
  - **việc đầu tiên: dựng xưởng phát triển tự động** (mục 13, ADR 0016). Mọi việc còn lại của G0 do xưởng làm, và đây là đợt chạy thử của xưởng;
  - danh sách loại (`registry.py`);
  - chuỗi kiểm quyền (`data/access.py`), bọc các quyền hiện có;
  - hàng đợi việc nền và dịch vụ `worker`;
  - kho tệp (cục bộ trước, S3/MinIO sau), tối đa 50 MB mỗi tệp;
  - khung thông báo trong ứng dụng;
  - role CSDL `kobo_ddl` và schema `kobo_data`;
  - file `THIRD_PARTY_NOTICES.md`;
  - **phát hành không gián đoạn** (4.9, ADR 0013): hai bản backend sau nginx và kịch bản thay lần lượt; worker dừng êm; frontend báo có bản mới; công tắc tính năng;
  - **vận hành** (mục 12): chỉ số lõi và cảnh báo, sao lưu CSDL hằng đêm cộng lưu nhật ký giao dịch liên tục.
- **Nghiệm thu:**
  - `NT-G0-01` toàn bộ kiểm thử cũ vẫn qua;
  - `NT-G0-02` phát hành một bản backend mới trong lúc chạy tải thử 50 người dùng ảo: không yêu cầu nào lỗi, việc nền đang chạy không mất;
  - `NT-G0-03` bộ kiểm thử của bản trước chạy qua trên CSDL đã nâng;
  - `NT-G0-04` khôi phục CSDL về một thời điểm cho trước trên môi trường thử;
  - `NT-G0-05` xưởng chạy trọn một việc mẫu: lập kế hoạch → viết kiểm thử (đỏ) → lập trình → cổng máy → đánh giá → tự gộp → CI ghi trạng thái đạt;
  - `NT-G0-06` các lần gian lận cố ý đều bị cổng chặn: sửa kiểm thử đã khóa, thêm kiểm thử bị bỏ qua, viết mã riêng cho đúng đầu vào của kiểm thử, sửa tệp ngoài phạm vi việc;
  - `NT-G0-07` một việc nền mẫu chạy, thử lại, rồi ghi nhật ký;
  - `NT-G0-08` tải lên và tải về một tệp có kiểm quyền;
  - `NT-G0-09` `init.sh` nạp dữ liệu mẫu chuẩn (`docs/du_lieu_mau.md`) bên cạnh dữ liệu demo cũ: sau khi chạy có thêm 38 đơn vị của cây Công ty Demo và 1.240 người, đồng hồ của môi trường thử chỉ 04/12/2026 09:00, mà toàn bộ kiểm thử cũ vẫn qua; chạy `init.sh` lần nữa không nhân đôi dòng nào. Phần dữ liệu mẫu cần bảng của giai đoạn sau (vai trò theo đơn vị, bảng mẫu, giao gói) được nạp từ giai đoạn có bảng đó;
  - `NT-G0-10` công tắc tính năng bật cho nhóm thử thì người ngoài nhóm không thấy phần đó; tắt công tắc thì không ai thấy, không cần phát hành lại;
  - `NT-G0-11` đổi phiên bản trả về ở `/api/system/version` thì trong 5 phút frontend hiện "Đã có bản mới, tải lại khi tiện" và không tự tải lại;
  - `NT-G0-12` tỉ lệ lỗi API vượt ngưỡng đã đặt thì người trực nhận cảnh báo trong ứng dụng và email, có ngưỡng và việc cần làm;
  - `NT-G0-13` tải lên tệp trên 50 MB bị từ chối, kho tệp không có gì mới;
  - `NT-G0-14` role `kobo_ddl` tạo và sửa được bảng trong schema `kobo_data`; lệnh tới schema khác bị CSDL từ chối;
  - `NT-G0-15` một loại đăng ký ở `registry.py` mà frontend không có khóa `type` trùng thì kiểm thử báo lỗi.

### G1. Bảng nội bộ, kiểu xem lưới (XL). Mockup 3a, 3b, 4a (thùng rác), 4b (nhập)
- **Nền cho phiên bản gói** (ADR 0015): cột hệ thống `_unit_id`, `_created_*`, `_updated_*`, `_pack_version_id` trên mọi bảng nội bộ; cột `pack_id`, khoảng phiên bản, `stable_key` trên bảng cấu hình; hàm `config.objects_for`; thao tác "Chuyển đơn vị" của một dòng.
- **Việc:**
  - tạo, sửa, xóa bảng và trường cho các kiểu không tính toán;
  - lưới sửa trực tiếp trên ô, ô chi tiết dòng;
  - nhập CSV, Excel (đã có `openpyxl`), JSON, dán từ bảng tính;
  - lịch sử dòng, bình luận có nhắc tên (gửi thông báo), thùng rác;
  - trường người, trường tệp;
  - phạm vi dòng và quyền theo trường;
  - trường bắt buộc: kiểm ở mọi đường ghi (lưới, biểu mẫu, nhập, API, luồng). Bật cờ khi bảng đã có dòng trống thì không sửa dòng cũ: báo số dòng đang trống, dòng đó chỉ bị kiểm khi có người sửa;
  - nhóm bảng để xếp các bảng của đơn vị (ví dụ nhóm "Hành chính");
  - vai trò theo đơn vị (`unit_roles`) và đơn vị đang làm việc: người kiêm nhiệm chọn đơn vị ở đầu thanh bên, quyền tính theo đơn vị đó (§4.5 bước 1);
  - kiểu xem lưu được (`views`, chỉ lưới) và ảnh chụp bảng (`snapshots`): tự chụp trước khi nhập dữ liệu và trước khi đổi kiểu trường, khôi phục được.
- **Giao diện theo Baserow** (`modules/database/components/view/grid`, `components/row`, MIT):
  - cây bộ dữ liệu và bảng; bảng đồng bộ từ nguồn ngoài có dấu khóa;
  - đầu bảng có chọn kiểu xem; thanh công cụ Lọc, Sắp xếp, Gom nhóm, Ẩn trường, Chiều cao dòng, Chia sẻ kiểu xem (chỉ trong nội bộ), Tìm;
  - lưới có cột số dòng kèm nút mở rộng, cột chính cố định, cột "+" để thêm trường, dòng "+", tóm tắt cuối cột;
  - G1 có bộ lọc một tầng và sắp xếp trên lưới; lọc lồng nhóm AND/OR, gom nhóm và dòng tổng làm ở G4 (mockup 3a vẽ bản đầy đủ sau G4);
  - hộp mở rộng dòng: trường bên trái, có phần trường ẩn; bên phải là thẻ Bình luận và Lịch sử, chuyển dòng trước, sau.
  - Bình luận dòng là phần premium của Baserow: chỉ học giao diện, MiraiKobo tự viết.
- **Trợ lý:** có công cụ đọc tự sinh cho bảng.
- **Bổ sung từ bài thử GIAOVIEC (§11.2):** quy tắc khóa sửa theo điều kiện dòng (ví dụ việc đã hủy, việc hồi tố). Ở G1 điều kiện viết như điều kiện lọc (trường, toán tử, giá trị); từ G3 viết được bằng cú pháp công thức. Quy tắc kiểm ở mọi đường ghi (lưới, biểu mẫu, nhập, API, luồng).
- **Nghiệm thu:**
  - `NT-G1-01` một phòng tự tạo bảng "Danh mục phòng họp", nhập từ Excel, sửa trên lưới;
  - `NT-G1-02` người phòng khác không thấy bảng;
  - `NT-G1-03` trường nhạy cảm bị ẩn với nhân viên;
  - `NT-G1-04` xem NT-3a-10 (công cụ đọc tự sinh của bảng Danh mục phòng họp);
  - `NT-G1-05` mọi bảng nội bộ mới có đủ cột hệ thống `_unit_id`, `_created_by`, `_created_at`, `_updated_by`, `_updated_at`, `_pack_version_id`; API không xóa hay sửa được các cột này; mọi bảng cấu hình của G1 có `pack_id`, `from_version_id`, `to_version_id`, `stable_key`, để trống;
  - `NT-G1-06` `_unit_id` của dòng do người tạo là đơn vị đang làm việc của người đó; của dòng nhập từ tệp là đơn vị người nhập chọn ở bước 1 của hộp nhập;
  - `NT-G1-07` "Chuyển đơn vị" một dòng Yêu cầu sửa chữa từ Phòng Tổng hợp sang Phòng Hành chính: người không có quyền Quản lý trên bộ dữ liệu bị từ chối; chuyển xong thì `audit_events` có một dòng ghi đơn vị cũ và mới, và với phạm vi dòng "đơn vị bằng đơn vị người xem" người Phòng Tổng hợp không còn thấy dòng đó;
  - `NT-G1-08` một thay đổi mã đọc thẳng bảng cấu hình (ví dụ `dataset_fields`) ngoài `config.objects_for` bị luật kiến trúc chặn ở cổng PR;
  - `NT-G1-09` Hoàng Văn Em (Phòng PTPM, kiêm Phòng Kinh doanh) đổi đơn vị đang làm việc sang Phòng Kinh doanh: bảng chỉ cấp cho Phòng PTPM không còn đọc được, cả ở lưới và API;
  - `NT-G1-10` lịch sử dòng giữ 180 ngày: lượt dọn hằng đêm xóa mục cũ hơn hạn, giữ mục trong hạn; đổi hạn thì lượt dọn sau theo hạn mới;
  - `NT-G1-11` nhập tệp vào bảng đã có dữ liệu thì có một ảnh chụp tự động ngay trước khi nhập; khôi phục ảnh chụp đó đưa bảng về đúng số dòng và giá trị trước khi nhập;
  - `NT-G1-12` quy tắc khóa "Trạng thái = Hoàn thành" trên bảng Yêu cầu sửa chữa: sửa YC-0401 qua lưới, API hay nhập tệp đều bị từ chối, có lý do; sửa YC-0398 vẫn được.

### G2. Kết nối nguồn ngoài (L). Mockup 1a, 1b
- **Việc:**
  - kết nối PostgreSQL: chép và chỉnh từ `postgresql_data_sync_type.py` của Baserow, thêm liệt kê bảng và view, giao dịch chỉ đọc, giới hạn thời gian;
  - kết nối MySQL;
  - ba chế độ lấy dữ liệu;
  - đồng bộ định kỳ qua hàng đợi;
  - so khác cấu trúc trước khi áp dụng (học meta-diff của NocoDB): cột mới thì quản trị chọn thêm hoặc bỏ qua; cột đổi kiểu hoặc bị xóa thì phải duyệt mới đồng bộ tiếp, trong lúc chờ duyệt lịch đồng bộ của bảng đó tạm dừng; áp dụng thì tự chụp ảnh bảng trước;
  - nguồn API: mở rộng `plugins/connector.py` và `probe.py` với `list_path`, đoán cấu trúc từ phản hồi mẫu (học `http_get` của Baserow), xem trước theo bốn kiểu xem;
  - lớp Dịch vụ dùng chung (`services`, `service_types`) theo `core/services` của Baserow (mục 4.7), có mục "Dùng ở".
- **Giao diện theo Baserow:**
  - hộp "Tạo bảng mới" hỏi dữ liệu lấy từ đâu: bảng trống, nhập CSV/Excel, đồng bộ PostgreSQL, MySQL, iCal, API, bảng nội bộ khác (`CreateTableModal`, `CreateDataSync`, MIT);
  - biểu mẫu kết nối PostgreSQL theo Baserow, nhưng máy chủ và cổng thay bằng ô chọn mã máy chủ đã khai, người dùng và mật khẩu thay bằng ô chọn tên bí mật (§2 nguyên tắc 5); giữ CSDL, lược đồ, chế độ SSL (disable, allow, prefer, require, verify-ca, verify-full; mặc định require). Biểu mẫu nằm dưới ô chọn Kết nối dùng lại được;
  - chọn cột cần đồng bộ bằng công tắc, cột khóa luôn bật, mỗi cột hiện kiểu sẽ nhận (theo `column_type_to_baserow_field_type`); tùy chọn tự thêm cột mới, xóa dòng khi nguồn xóa;
  - bảng đã đồng bộ: nhãn Đồng bộ, nút Đồng bộ ngay, lần cuối; cột từ nguồn có dấu khóa, cột tự thêm (liên kết, công thức) không bị ghi đè; hộp cấu hình có Trường đồng bộ, Cài đặt, Lịch sử chạy, Định kỳ;
  - nguồn API theo `DataSourceForm` của App Builder: tên, hành động, kết nối (nhóm Toàn công ty / Riêng gói, có nút dùng cho toàn công ty); yêu cầu GET, tham số bằng ô công thức, chọn "một bản ghi" hoặc "danh sách" kèm đường dẫn tới danh sách; chạy thử hiện cây JSON, chọn danh sách ngay trên phản hồi (`HTTPResponsePicker`), bảng trường đoán được;
  - mục "Dùng ở" liệt kê trang, luồng, tiện ích, công cụ trợ lý đang dùng nguồn.
  - Đồng bộ định kỳ, đồng bộ hai chiều và các nguồn Jira, GitHub, GitLab, HubSpot nằm trong `enterprise/` của Baserow: chỉ học giao diện. Đồng bộ hai chiều không làm (D4).
- **Bổ sung từ bài thử GIAOVIEC (§11.2):** loại dịch vụ tổng hợp khai báo và loại dịch vụ gom theo cây đơn vị (§4.7). Bộ Giao việc cần cả hai (Kết quả công việc, Tổng hợp đơn vị ở 6f; bản đồ nhiệt ở 6i).
- **Máy giả lập:** dựng máy giả lập cho các mã máy chủ G2 cần (`hrm_csdl`, `kho_vat_tu_csdl`, `hrm_api`, `thiet_bi_api`, `cpc_analytics`), có nhật ký yêu cầu (`docs/du_lieu_mau.md` mục 5).
- **Nghiệm thu:** dùng máy giả lập và dữ liệu mẫu chuẩn.
  - `NT-G2-01` xem NT-1a-01;
  - `NT-G2-02` xem NT-1a-03;
  - `NT-G2-03` xem NT-1a-07;
  - `NT-G2-04` xem NT-1a-04 và NT-1b-06;
  - `NT-G2-05` dịch vụ Tìm dòng "Phiếu chưa xong" trên bảng Yêu cầu sửa chữa (Trạng thái khác Hoàn thành và Đã hủy; tham số không bắt buộc `muc_do`) được hai nơi dùng gọi qua API: gọi với `muc_do` = Khẩn trả YC-0393, YC-0407, YC-0410; để trống trả 9 phiếu; đổi điều kiện của dịch vụ thì cả hai nơi thấy kết quả mới ở lần gọi kế tiếp; mục "Dùng ở" liệt kê đủ hai nơi;
  - `NT-G2-06` dịch vụ tổng hợp khai báo trên bảng Yêu cầu sửa chữa, nhóm theo Phụ trách, đếm phiếu, tỉ lệ so với tổng, điểm là tổng hệ số tra từ bảng "Hệ số mức độ" (Khẩn 2, Bình thường 1; kiểm thử tạo bảng này), xếp hạng theo điểm: Đỗ Văn Long 22 phiếu, 53,7%, 27 điểm, hạng 1; Lê Minh Tâm 17, 41,5%, 19, hạng 2; Phạm Thu Hà 2, 4,9%, 2, hạng 3. Người không được xem trường Phụ trách thì không gọi được dịch vụ. Cấu hình có chuỗi SQL bị từ chối lúc lưu;
  - `NT-G2-07` dịch vụ gom theo cây đơn vị đếm dòng Yêu cầu sửa chữa theo đơn vị sở hữu: sau khi chuyển YC-0401 và YC-0403 sang Tổ Lễ tân, Phòng Tổng hợp ra 41 (39 của phòng, 2 của tổ), Tổ Lễ tân 2, Công ty Demo 41; Nguyễn Văn An thấy Phòng Tổng hợp và hai tổ, không thấy đơn vị khác.

### G3. Trường tính toán và công thức (XL). Mockup 3b
- **Việc:**
  - liên kết bảng, tra cứu, tổng hợp, đếm, tạo/sửa lúc/bởi, số tự tăng, UUID;
  - ngôn ngữ công thức đợt 1, rồi đợt 2 (mục 4.3);
  - trình soạn công thức;
  - phụ thuộc giữa các trường và tính lại khi dữ liệu nguồn đổi.
- **Giao diện theo Baserow** (`components/field`, `components/formula`, MIT):
  - hộp tạo trường mở từ cột "+": tên, chọn kiểu có tìm kiếm và biểu tượng, phần cấu hình riêng từng kiểu; thẻ Nâng cao có chỉ mục, ràng buộc duy nhất, và phần MiraiKobo thêm: trường nhạy cảm, ai thấy, ai sửa;
  - trình soạn công thức nâng cao: ô công thức lớn, dòng báo hợp lệ hoặc lỗi, cột trái liệt kê trường, hàm, toán tử, cột phải mô tả hàm kèm cú pháp và ví dụ (dịch từ `formula/functions.js`).
- **Bổ sung từ bài thử GIAOVIEC (§11.2):** hàm tra cứu giá trị theo ngày hiệu lực trên bảng lịch sử (ví dụ ngưỡng cảnh báo theo thời kỳ).
- **Nghiệm thu:**
  - `NT-G3-01` xem NT-3b-07 (ví dụ chuẩn lấy từ kiểm thử MIT của Baserow ở `third_party/baserow-a26c5ce/`);
  - `NT-G3-02` công thức sai báo lỗi đúng chỗ;
  - `NT-G3-03` xem NT-3b-06;
  - `NT-G3-04` hàm tra cứu theo ngày hiệu lực: bảng lịch sử "Ngưỡng theo thời kỳ" có 25% từ 01/01/2026 và 20% từ 01/12/2026; công thức tra tại ngày 30/11/2026 ra 25%, tại 04/12/2026 ra 20%, tại 31/12/2025 ra rỗng.

### G4. Các kiểu xem và xuất dữ liệu (L). Mockup 3c, 4b (xuất)
- **Việc:**
  - thẻ, kanban, lịch (có khoảng ngày), dòng thời gian;
  - lọc lồng nhóm AND/OR, sắp xếp, gom nhóm, dòng tổng cuối bảng;
  - tìm kiếm toàn văn;
  - kiểu xem riêng và kiểu xem khóa;
  - xuất CSV, Excel, JSON, ICS. Xuất trực tiếp tới 5.000 dòng; lớn hơn thì chạy nền, tệp gửi vào Thông báo và giữ 7 ngày (mục Lịch sử xuất).
- **Giao diện theo Baserow:**
  - hộp chọn kiểu xem: tìm kiếm, nhóm Chung và Riêng của tôi, kéo để sắp xếp, phần Tạo kiểu xem với 6 loại;
  - menu ⋮ của kiểu xem: xuất, nhân bản, chép cấu hình từ kiểu xem khác, giá trị mặc định của dòng mới, đổi tên, chuyển thành riêng, webhook, xóa. MiraiKobo thêm: khóa kiểu xem;
  - bộ lọc dạng Khi / và / hoặc, có nhóm lồng, chép bộ lọc từ kiểu xem khác. MiraiKobo thêm toán tử "đơn vị của tôi và cấp dưới".
  - Lưới, thẻ, biểu mẫu là mã MIT, chép được. Kanban, lịch, dòng thời gian, kiểu xem riêng và tô màu dòng là phần premium của Baserow: chỉ học giao diện, MiraiKobo tự viết.
- **Bổ sung từ bài thử GIAOVIEC (§11.2):** kiểu xem cây dựa trên trường liên kết cha (thư mục tài liệu, cây đơn vị); trong kiểu xem cây đổi được cha của một dòng bằng kéo thả, và máy chặn tạo vòng (một dòng không là cha của chính nó hay của dòng cha nó); liên kết chia sẻ kiểu xem có ngày hết hạn, người mở vẫn phải đăng nhập (không có liên kết công khai); quyền theo dòng có hạn cho một người hoặc một phòng. Trường liên kết có từ G3: kiểu xem cây làm ở G4 khi G3 đã xong; nếu G3 chưa xong thì làm ở G7.
- **Nghiệm thu:**
  - `NT-G4-01` bảng Yêu cầu sửa chữa với bộ lọc mẫu của 3c hiện đúng 11 / 41 phiếu ở lưới, thẻ, kanban, lịch, dòng thời gian (kiểu xem biểu mẫu kiểm ở G5);
  - `NT-G4-02` kéo thẻ kanban thì cập nhật trường trạng thái và ghi lịch sử;
  - `NT-G4-03` tệp ICS xuất từ kiểu xem lịch "Lịch hạn xử lý" của bảng Yêu cầu sửa chữa (bộ lọc mẫu của 3c) đọc được bằng thư viện `icalendar` (RFC 5545): đúng 11 sự kiện VEVENT, mỗi phiếu một sự kiện, DTSTART kiểu ngày bằng Hạn, UID không đổi giữa hai lần xuất;
  - `NT-G4-04` trong kiểu xem cây của một bảng có trường liên kết cha, kéo dòng A vào dưới dòng B thì cha của A thành B; kéo B vào dưới A (con của B) thì bị chặn với thông báo vòng, dữ liệu không đổi. Cần trường liên kết của G3: G3 chưa xong thì vai lập kế hoạch hoãn mã này sang G7.

### G5. Biểu mẫu hai đích (L). Mockup 3d
- **Việc:**
  - trình tạo biểu mẫu: hiện trường theo điều kiện, bắt buộc, tải tệp, điền sẵn qua đường dẫn, thông báo người nhận, lời cảm ơn hoặc chuyển trang. Chuyển trang chỉ nhận đường dẫn trong MiraiKobo hoặc đường dẫn con trên một máy chủ đã khai (§2 nguyên tắc 5).
  - **Đích dòng:** ghi vào bảng nội bộ, với quyền của người gửi.
  - **Đích hồ sơ:** ánh xạ trường biểu mẫu sang một loại hồ sơ (thủ tục lõi hoặc loại hồ sơ khai bằng cấu hình), đi qua `services/requests.py` (kiểm tra quy tắc, xác nhận gửi, phê duyệt, lịch sử hồ sơ) như hai thủ tục hiện có.
  - **Loại hồ sơ mới khai được bằng cấu hình** (`request_types`, `approval_delegations` ở §5 G5), không sửa lõi: quản trị đơn vị khai ở G5; từ G7 loại hồ sơ nằm trong gói.
  - **Mã hồ sơ** = tiền tố do loại hồ sơ khai + số tự tăng theo loại, 4 chữ số (ví dụ GH-0034). Tiền tố không trùng mã dòng của bảng nào (YC- là mã dòng Yêu cầu sửa chữa). Tiền tố của Bộ Giao việc ở §11.4.
- **Giao diện theo Baserow** (`components/view/form`, MIT):
  - cột trái liệt kê trường chưa đưa vào biểu mẫu, Thêm tất cả, Bỏ tất cả;
  - giữa là bản xem trước sửa được: ảnh bìa, logo, tiêu đề, mô tả; thẻ trường đang chọn có mô tả, Bắt buộc, "Hiện khi thỏa điều kiện" (có nhóm điều kiện), cách hiện lựa chọn;
  - cuối biểu mẫu: hiện lời nhắn hoặc chuyển tới đường dẫn sau khi gửi;
  - điền sẵn và ẩn trường qua đường dẫn theo cú pháp `?prefill_<trường>=…&hide_<trường>` của Baserow;
  - thanh trên: Xem trước, Chia sẻ biểu mẫu.
  - MiraiKobo thêm: khối "Dữ liệu gửi đi đâu?" (đích dòng hoặc hồ sơ), tự điền người gửi và đơn vị, chỉ người đã đăng nhập mới gửi được (không có liên kết công khai).
- **Bản nháp và xuất bản:** biểu mẫu có bản đang sửa và bản đã xuất bản như trang; người gửi luôn dùng bản đã xuất bản.
- **Gửi lại sau khi bị trả lại:** người duyệt thấy so sánh bản trước và bản gửi lại theo từng trường.
- **Tuyến duyệt** có thêm vai trò "người theo dõi" (nhận thông báo, xem hồ sơ, không có nút quyết định), ví dụ Giám đốc với hồ sơ Đề nghị dự án. Ủy quyền duyệt (ví dụ Phó phòng thay Trưởng phòng) áp cho mọi loại hồ sơ, kể cả loại do gói khai.
- **Trợ lý:** mở và điền sẵn được mọi biểu mẫu người dùng có quyền.
- **Bổ sung từ bài thử GIAOVIEC (§11.2):** biểu mẫu nhiều bước có kiểm từng bước và lưu nháp; người duyệt sửa trường được phép trước khi duyệt, lưu bản trước và sau; hồ sơ tự đóng khi dòng gốc bị hủy (quy tắc lõi, không phải luồng); "mở lại để nhập lại hồ sơ": cờ trên dòng cộng thông báo kèm liên kết biểu mẫu điền sẵn, người lập tự gửi hồ sơ mới (ADR 0004); sơ đồ bước chuyển của trường trạng thái (cùng G3).
- **Vòng đời hồ sơ** (lõi hồ sơ, áp cho mọi loại hồ sơ):
  - **Trạng thái:** Nháp, Chờ duyệt, Đã duyệt, Đã trả lại, Từ chối, Đã hủy (người lập rút), Đã đóng vì việc bị hủy (GLOSSARY "Trạng thái hồ sơ").
  - **Dòng gắn kèm:** loại hồ sơ khai dòng gắn kèm và trạng thái của dòng khi gửi, khi trả lại, khi tự đóng. Lõi hồ sơ, không phải luồng, tạo hoặc đổi dòng trong cùng giao dịch với lần gửi, trả lại, tự đóng. Ví dụ: gửi Đề xuất công việc thì lõi tạo dòng Công việc ở Chờ duyệt; trả lại thì dòng về trạng thái loại hồ sơ khai cho lúc trả lại.
  - **Khi duyệt:** chỉ luồng Áp kết quả của loại hồ sơ đó được đổi dòng gắn kèm, sau khi người duyệt bấm duyệt (ADR 0004).
  - **Chặn đường vòng:** trường trạng thái có sơ đồ bước chuyển; lớp dữ liệu (`data/access.py`) từ chối mọi lần ghi trường trạng thái không khớp một bước chuyển đã khai, kể cả từ luồng tự dựng, nhập tệp hay API. Bước chuyển do loại hồ sơ giữ (ví dụ sang Hoàn thành) chỉ lõi hồ sơ và luồng Áp kết quả của loại đó được làm.
  - **Sửa hồ sơ:** chỉ khi Nháp hoặc Đã trả lại. Hồ sơ Chờ duyệt bị khóa; người lập muốn sửa thì rút về (Đã hủy) rồi lập lại. Thay đổi sau khi duyệt là một hồ sơ mới trỏ tới hồ sơ cũ (hồ sơ điều chỉnh), không mở lại hồ sơ đã duyệt.
- **Nghiệm thu:**
  - `NT-G5-01` xem NT-3d-01;
  - `NT-G5-02` xem NT-3d-02;
  - `NT-G5-03` trợ lý không gửi được thay người;
  - `NT-G5-04` kiểm thử tạo một bảng thử có trường Trạng thái với sơ đồ Mới → Đang làm → Xong: ghi Mới → Xong bị lớp dữ liệu từ chối ở lưới, API và nhập tệp, có lý do; Mới → Đang làm được;
  - `NT-G5-05` hồ sơ Chờ duyệt không sửa được qua giao diện hay API; hồ sơ Đã trả lại sửa và gửi lại được, người duyệt thấy so sánh theo từng trường;
  - `NT-G5-06` Nguyễn Văn An ủy quyền duyệt cho Vũ Thị Lan từ 04/12 đến 06/12: hồ sơ cấp 1 của Phòng Tổng hợp gửi trong khoảng đó vào hàng chờ của Vũ Thị Lan, lịch sử ghi "duyệt thay Nguyễn Văn An"; hết hạn thì về lại Nguyễn Văn An;
  - `NT-G5-07` biểu mẫu đặt "Chuyển tới đường dẫn" là địa chỉ ngoài MiraiKobo mà không thuộc máy chủ đã khai thì bị từ chối lúc lưu.

### G6. Tự động hóa và webhook gửi ra (L). Mockup 3e, 4c
Lấy trình tự động hóa của Baserow làm chuẩn, vì phần này nằm trong mã MIT (`backend/src/baserow/contrib/automation`, `web-frontend/modules/automation`).

- **Backend, chép và chỉnh từ Baserow:**
  - mô hình luồng: đồ thị bước lưu trong `graph`, bước kích hoạt và bước hành động;
  - trạng thái Nháp / Đang chạy / Tạm dừng / Bị hệ thống tắt;
  - xuất bản: bản đang sửa tách khỏi bản đang chạy;
  - chạy thử từng bước (simulate dispatch): kết quả thử làm dữ liệu mẫu cho các bước sau. Chạy thử không gọi máy chủ thật (bước Gọi HTTP, Gửi email, Gửi thông báo, Teams, Zalo, eOffice chỉ hiện yêu cầu sẽ gửi) và không ghi dòng (bước tạo, sửa, xóa dòng chỉ hiện dòng sẽ ghi);
  - xử lý lỗi theo bước: dừng hoặc thử lại, số lần thử, điều kiện coi là lỗi viết bằng cú pháp công thức;
  - mẫu dựng sẵn (vòng lặp N lần, lặp khi còn dòng);
  - bước "đi tới" có nhãn ghép cặp;
  - nhật ký luồng và nhật ký từng bước.
- **Frontend, làm lại bằng React theo đúng cách tương tác của Baserow:**
  - sơ đồ dọc trên nền chấm, kéo để cuộn, nút thu phóng;
  - nút "+" trên mỗi cạnh mở menu thêm bước có ô tìm kiếm;
  - kéo một bước thả vào ô trên cạnh khác để đổi vị trí;
  - nhánh rẽ hiện song song, vòng lặp bọc các bước con;
  - mỗi bước có menu: Cấu hình, Thay, Nhân bản, Xóa (bước kích hoạt chỉ thay được);
  - bảng bên có ba thẻ: Cấu hình (kèm cây dữ liệu từ các bước trước để chèn vào ô công thức), Xử lý lỗi, Chạy thử bước;
  - nút Chạy thử cả luồng, nút Lịch sử, nút Xuất bản.
  - Baserow dùng Vue Flow; bản React tương ứng là React Flow (`@xyflow/react`, MIT, cùng tác giả). Logic dựng đồ thị (`utils/nodeGraphHandler.js`, MIT) chuyển sang TypeScript.
- **Ai dựng luồng của đơn vị:** người có quyền Quản lý trên mọi bộ dữ liệu mà luồng ghi (§4.5 bước 3). Người xuất bản là người chịu trách nhiệm và là quyền mà luồng chạy theo.
- **Webhook vào** (kích hoạt luồng): mỗi luồng có đường dẫn và khóa bí mật riêng, bên gọi ký nội dung bằng khóa (Standard Webhooks); không cần là máy chủ đã khai vì không có lệnh gọi ra; tối đa 60 lần gọi mỗi phút mỗi luồng, quá thì trả 429; đổi khóa thì khóa cũ hết hiệu lực sau 24 giờ.
- **Webhook gửi ra:** có điều kiện, khóa ký theo Standard Webhooks, nhật ký. Mỗi sự kiện gửi tối đa 5 lần (lần đầu và 4 lần thử lại, giãn 1, 5, 15, 60 phút); webhook tự tắt khi 5 sự kiện liên tiếp đều lỗi, báo người tạo.
- **Kênh gửi:** trong ứng dụng, email, Teams, Zalo và eOffice. Zalo và eOffice đi qua máy chủ đã khai; đơn vị chỉ chọn kênh trong danh sách quản trị hệ thống đã khai. Người nhận Zalo khớp theo số điện thoại hoặc mã Zalo trong hồ sơ người dùng của lõi; không khớp thì chỉ gửi trong ứng dụng và ghi vào nhật ký luồng.
- **Nội dung gửi theo quyền người nhận:** bước Gửi thông báo, Gửi email, Teams, Zalo soạn nội dung bằng quyền của luồng, nhưng trước khi gửi bỏ mọi giá trị của trường mà người nhận không được xem (quyền theo trường, trường nhạy cảm), như quy tắc của 4d.
- **"Gọi thử" webhook** gửi một yêu cầu thật tới máy chủ đã khai và ghi `audit_events` (ai gọi, webhook nào, kết quả), không ghi vào nhật ký gửi chính thức của webhook.
- **Máy giả lập:** dựng máy giả lập cho `eoffice_api`, `zalo_gateway`, `kho_vat_tu`, `tai_san`, `teams_hanh_chinh` (`docs/du_lieu_mau.md` mục 5).
- **Gửi ra khác với ghi vào nguồn:** gọi HTTP hay gửi webhook tới máy chủ đã khai (ví dụ báo sang eOffice, kho vật tư) là được, có nhật ký. Kết nối nguồn dữ liệu thì luôn chỉ đọc (D4).
- **Giới hạn bắt buộc (D3), kiểm ở cả lúc lưu và lúc chạy:**
  - menu thêm bước không cho chọn gửi hồ sơ, phê duyệt, sửa dòng của nguồn ngoài, chạy mã: các mục này hiện mờ kèm lý do ngắn để người dựng biết vì sao;
  - gọi HTTP chỉ tới mã máy chủ đã khai;
  - ghi chỉ vào bảng nội bộ;
  - tối đa 20 bước, 60 lần chạy mỗi giờ, 5 phút mỗi lần. Giới hạn lần chạy tính theo cặp (luồng, đơn vị): luồng theo lịch của gói chạy riêng cho từng đơn vị (ADR 0012), mỗi đơn vị có hạn mức riêng;
  - 5 lần chạy lỗi liên tiếp thì luồng chuyển sang trạng thái "Bị hệ thống tắt" và báo người xuất bản cùng quản trị đơn vị; bật lại bằng tay. Với luồng của gói, luật này áp theo từng đơn vị: chỉ lượt của đơn vị lỗi bị tắt;
  - kích hoạt dây chuyền tối đa 3 tầng.
- **Nghiệm thu:**
  - `NT-G6-01` dựng luồng "Nhắc phiếu quá hạn" bằng kéo thả, bước tìm dòng dùng dịch vụ "Phiếu quá hạn", có nhánh theo mức độ, chạy thử từng bước, xuất bản, rồi chạy đúng lịch;
  - `NT-G6-02` kéo đổi vị trí một bước thì đồ thị và nhật ký vẫn đúng;
  - `NT-G6-03` luồng cố gọi máy chủ chưa khai bị từ chối ngay lúc lưu;
  - `NT-G6-04` webhook vào của một luồng: gọi lần thứ 61 trong một phút trả 429; nội dung ký sai khóa bị từ chối; đổi khóa thì khóa cũ còn dùng được đến đủ 24 giờ, sau đó bị từ chối;
  - `NT-G6-05` luồng tạo dòng thì `_unit_id` của dòng là đơn vị của sự kiện kích hoạt (với luồng theo lịch của gói: đơn vị của lượt chạy);
  - `NT-G6-06` luồng gửi thông báo có nội dung chèn trường "Ghi chú nội bộ" của Danh mục phòng họp tới một người phòng khác không được xem trường đó: thông báo tới người đó không có giá trị của trường;
  - `NT-G6-07` chạy thử cả luồng "Nhắc phiếu quá hạn": nhật ký máy giả lập `smtp_noi_bo` không có thư nào, bảng không có dòng nào đổi.

### G7. Trình dựng trang, kho tính năng, giao gói, menu động (XL). Mockup 2a, 2b, 2d, 2e, 4a (ảnh chụp)
Trình dựng trang lấy App Builder của Baserow làm chuẩn. Phần lõi nằm trong mã MIT (`backend/src/baserow/contrib/builder`, `web-frontend/modules/builder`). Phần nằm trong `enterprise/` (đăng nhập riêng cho trang, tệp, HTML tùy ý, mã tùy chỉnh, biểu đồ) không chép.

- **Trình dựng trang, chép và chỉnh từ Baserow:**
  - **Thanh trên cùng:** chọn trang; Phần tử (cây phần tử, có tìm kiếm); Dữ liệu (nguồn dữ liệu); Biến (tham số trang, người dùng hiện tại, dữ liệu biểu mẫu, nguồn dữ liệu); Cài đặt trang; chọn khổ máy tính / máy tính bảng / điện thoại; Xem trước; Xuất bản.
  - **Khung xem trước:** có phần đầu và phần cuối dùng chung mọi trang. Nút "+" giữa các phần tử để chèn. Phần tử được chọn có thanh công cụ: kéo để sắp xếp, lên, xuống, trái, phải, chọn cha, nhân bản, xóa.
  - **Menu thêm phần tử:** có tìm kiếm, chia nhóm Gợi ý / Cơ bản / Bố cục / Biểu mẫu, cộng nhóm "Từ MiraiKobo".
  - **Bảng bên có bốn thẻ:**
    - Chung: nội dung viết bằng ô công thức, chèn dữ liệu từ nguồn và biến;
    - Kiểu dáng: chỉ chọn nền, chiều rộng, căn lề, khoảng cách;
    - Hiển thị: ai thấy (mọi người / theo vai trò: cho phép hoặc loại trừ) cộng điều kiện bằng công thức;
    - Sự kiện: khi bấm, khi gửi biểu mẫu, chạy lần lượt các hành động.
  - **Nguồn dữ liệu:** dùng chung (lấy một lần khi mở ứng dụng) hoặc riêng trang (lấy khi mở trang). Nguồn chạy ở máy chủ qua chuỗi kiểm quyền với quyền của người xem. Chỉ trả về những trường mà trang thực sự dùng, theo `formula_property_extractor` của Baserow.
  - **Trang:** đường dẫn có tham số (`/phong-hop/:ma`), tham số truy vấn, quyền mở trang, chỗ hiện trong menu. Trang tự dựng của đơn vị do Lãnh đạo, Quản trị đơn vị của đơn vị sở hữu trang hoặc người được cấp quyền Quản lý trên trang tạo, sửa và xuất bản.
  - **Địa chỉ trong trang:** hành động "mở trang", phần tử Liên kết và Khung nhúng chỉ nhận đường dẫn trong MiraiKobo hoặc đường dẫn con trên một máy chủ đã khai (lưu mã máy chủ và đường dẫn con, địa chỉ lấy từ cấu hình máy chủ). Khung nhúng không nhận HTML.
  - **Xuất bản:** bản đang sửa tách khỏi bản người dùng thấy. Xuất bản thì lưu ảnh chụp, khôi phục được. Hộp "Xuất bản cho…" hiện và cho sửa người được mở trang; đây cùng là thiết lập quyền mở trang trong phần Trang, không phải nơi lưu thứ hai.
- **Khác Baserow:**
  - không có chủ đề màu, phông, bo góc riêng: mọi trang dùng `styles.css` (D0);
  - không có tên miền riêng hay trang công khai: trang chỉ mở trong MiraiKobo, sau khi đăng nhập;
  - điều kiện hiển thị chỉ để gọn giao diện; quyền dữ liệu luôn do chuỗi kiểm quyền ở máy chủ quyết định;
  - hành động không có gửi hồ sơ, phê duyệt, ghi vào nguồn ngoài (D3, D4).
- **Frontend:** Baserow viết bằng Vue. Bản React làm lại theo đúng cách tương tác. Logic thuần (cây phần tử, vị trí trong khung chứa, đánh giá công thức phía trình duyệt, data provider) chuyển sang TypeScript. Kéo thả dùng `@dnd-kit` (MIT).
- **Kho tính năng và giao gói:**
  - gói tính năng (manifest, phiên bản, cài, cập nhật, gỡ). Gói chứa cả trang;
  - giao gói cho đơn vị với quyền Sử dụng / Quản lý / Ẩn;
  - **mức Quản lý của gói ở đơn vị** (G7 và GV): người được sửa là Lãnh đạo hoặc Quản trị đơn vị của đơn vị đang làm việc có mức Quản lý. Họ chỉ sửa được cài đặt gói theo đơn vị (`pack_unit_settings`), dòng của các bảng danh mục của gói, và nhân bản trang của gói thành trang của đơn vị rồi sửa bản đó. Công thức, sơ đồ trạng thái, tuyến duyệt, luồng, trường và trang gốc của gói chỉ đổi bằng một bản mới của gói (ADR 0012: bản đã phát hành không sửa). Lớp tùy biến có từ G9;
  - **luồng của gói chạy bằng danh tính gói** từ G7 (§4.7, ADR 0011): ghi được bảng của gói và bảng của gói khác mà manifest khai quyền ghi qua `requires`, `enhances`; đọc được bộ dữ liệu mà manifest khai. Ở G7 chưa có bước cấp quyền: cài gói là cho danh tính gói các quyền manifest khai. Danh sách quyền xin, hộp cấp từng quyền lúc cài và thu hồi quyền thêm ở G9;
  - đơn vị gửi gói tự làm lên kho: G7 chỉ làm nhập và xuất gói bằng tệp; xưởng dựng gói, tầng phát hành, quyền gói xin, kiểm tự động và duyệt kho làm ở G9;
  - nhân bản trang và gói;
  - **giao diện kho theo kho mẫu của Baserow** (`modules/core/components/template`, MIT): thẻ Gói chính thức / Gói đơn vị chia sẻ / Chờ duyệt; danh sách có tìm kiếm và nhóm danh mục; trang chi tiết gói có cây "Bên trong có" (bảng, trang, biểu mẫu, luồng, quy tắc, công cụ trợ lý, nguồn cần có), thẻ Giao cho đơn vị / Xem trước / Phiên bản;
  - **giao quyền theo cây đơn vị:** mỗi đơn vị chọn Kế thừa / Quản lý / Sử dụng / Ẩn; đơn vị con kế thừa từ đơn vị cha trừ khi đặt riêng. Màn vai trò của Baserow nằm trong `enterprise/`: chỉ học giao diện;
  - ảnh chụp và khôi phục.
- **Gói phụ thuộc và mở rộng gói khác** (khai theo từng phiên bản gói: ví dụ Hồi tố 1.0.0 cần Giao việc 1.0, Hồi tố 1.1.0 cần Giao việc 1.1.0; cập nhật gói thì cập nhật kèm gói cần nếu thiếu) (cần để chia một ứng dụng lớn thành nhiều gói nhỏ, ví dụ Giao việc ở mục 11.4):
  - manifest có `requires` (gói bắt buộc, phiên bản tối thiểu) và `enhances` (gói tùy chọn: có thì bật thêm phần mở rộng);
  - **phần mở rộng** khai trong manifest: thêm trường hoặc bảng con vào bảng của gói khác, thêm phần tử hoặc thẻ vào trang của gói khác, thêm loại hồ sơ vào hộp Hồ sơ chờ duyệt chung, thêm báo cáo vào danh mục báo cáo. Phần mở rộng chỉ hoạt động khi cả hai gói cùng được cài và cùng được giao cho đơn vị;
  - cài gói thì kiểm `requires` và đề nghị cài gói còn thiếu; không gỡ được gói đang có gói khác cần; gỡ gói tùy chọn thì gỡ sạch phần mở rộng của nó, dữ liệu vào thùng rác;
  - giao gói theo đơn vị kiểm phụ thuộc: không giao Sử dụng một gói cho đơn vị đang Ẩn gói nó cần (báo lỗi ngay trên ô của ma trận giao gói);
  - **cài đặt gói theo đơn vị** (ví dụ ngưỡng cảnh báo, giờ nhắc hạn): khai trong manifest, đơn vị con kế thừa đơn vị cha trừ khi đặt riêng; công thức và luồng đọc được giá trị này;
  - **bộ gói**: một mục trong kho cài một lần nhiều gói (ví dụ "Bộ Giao việc"), mỗi gói vẫn giao và cập nhật riêng. "Giao cả bộ" chỉ là thao tác nhanh: giao cùng một mức cho từng gói trong bộ;
  - **gỡ gói:** tự chụp ảnh gói và dữ liệu trước khi gỡ, giữ 30 ngày; các đối tượng bị gỡ vào thùng rác theo thời hạn chung (72 giờ). Khôi phục sau 72 giờ thì khôi phục từ ảnh chụp.
- **Phiên bản theo đơn vị** (4.8, ADR 0012):
  - giao gói ghi phiên bản; ma trận giao gói có cột phiên bản; nâng bản và hạ bản cho từng đơn vị;
  - cập nhật gói tạo bản mới bên cạnh bản đang chạy, không đổi bản cho mọi đơn vị cùng lúc; tối đa hai bản, hạn chuyển 30 ngày;
  - các bước mở rộng, cầu nối, thu gọn chạy nền qua hàng đợi; xem được tiến độ từng bước;
  - sự kiện và luồng theo lịch chỉ do một bản xử lý; biểu mẫu của bản trước được nhận trong 24 giờ;
  - cách triển khai "Tự động ban đêm", "Đơn vị chọn ngày" và "Chuyển một lần" (`pack_rollouts`); "Theo đợt" làm ở G9;
  - hết hạn chuyển thì đơn vị còn ở bản cũ tự được nâng trong khung 20:00–06:00 của đêm hết hạn; nhóm dùng thử (`pack_pilot_members`) dùng bản mới trước đơn vị của họ.
- **Menu động, cấu hình được** (mockup 2e). Menu không viết cứng. Nó được lắp cho từng người lúc đăng nhập.
  - **Nguồn mục:**
    - lõi: Trang của tôi, Hồ sơ của tôi, Hồ sơ chờ duyệt, Trợ lý, Quản trị;
    - gói khai trong manifest: nhóm, nhãn, biểu tượng, trang đích, vai trò thấy mặc định, huy hiệu đếm từ một dịch vụ;
    - trang đơn vị tự dựng có bật "Hiện trong menu";
    - liên kết tới máy chủ đã khai.
  - **Thứ tự lọc khi lắp:** gói được giao cho đơn vị đang làm việc (bỏ mức Ẩn) → vai trò → quyền mở trang (chuỗi kiểm quyền 4.5) → bố cục của tổ chức và đơn vị → tùy chỉnh của người dùng. Không bao giờ hiện mục người đó không mở được. Menu chỉ là lối vào, quyền vẫn kiểm ở máy chủ.
  - **Bố cục của tổ chức và đơn vị** (màn Cấu hình menu):
    - **ai sửa:** quản trị hệ thống đặt bố cục gốc; quản trị đơn vị (vai trò theo đơn vị `quan_tri_don_vi`, khác mức Quản lý của gói) chỉnh cho đơn vị mình và đơn vị con;
    - **kế thừa:** đơn vị con kế thừa trừ khi đặt riêng;
    - **thao tác:** kéo thả nhóm và mục, đổi nhãn và biểu tượng, ẩn mục, khóa mục, đặt vai trò thấy từng mục (Lãnh đạo, Chuyên viên, Giám đốc, và người có quyền quản trị), đổi dịch vụ đếm huy hiệu, đặt thứ tự riêng theo vai trò (ví dụ Lãnh đạo thấy "Hồ sơ chờ duyệt" trên cùng);
    - **công cụ:** xem trước với vai trò hoặc với một người, lưu nháp, xuất bản, lịch sử phiên bản và khôi phục.
  - **Gói mới cài:** mục của gói vào hàng "Mục mới từ gói" theo vị trí manifest đề nghị, chờ quản trị xếp chỗ. Chưa xếp thì hiện ở nhóm của gói. Mỗi phạm vi có hàng chờ riêng: đơn vị kế thừa chỗ tổ chức đã xếp; mục tổ chức chưa xếp thì hiện ở hàng chờ của đơn vị.
  - **Tùy chỉnh của người dùng:**
    - ghim mục hay dùng, ẩn mục không dùng (trừ mục bị khóa), thu gọn nhóm, đổi thứ tự trong nhóm;
    - danh sách "Gần đây": 3 trang mở gần nhất, lấy từ nhật ký mở trang của chính người đó, bật tắt được;
    - Ctrl+K tìm được cả mục đã ẩn khỏi menu.
  - **Huy hiệu số đếm:** chạy với quyền người xem, làm mới định kỳ và khi có thông báo; bằng 0 thì không hiện.
  - **Người kiêm nhiệm nhiều đơn vị:** chọn đơn vị đang làm việc ở đầu thanh bên, menu đổi theo.
  - **Người dùng thường** chỉ thấy thẻ "Menu của tôi" trong màn Cấu hình menu.
- Hai thủ tục hiện có (nghỉ phép, quyền truy cập) và module đặt phòng họp được đóng lại thành gói lõi.
- **Bổ sung từ bài thử GIAOVIEC (§11.2):** phần tử "Lưới nhập" cho bảng con, lưu cùng dòng cha, quy tắc tổng theo cột; móc của gói vào sự kiện lõi (ví dụ chặn đổi phòng khi chưa bàn giao); phần tử bảng cây dùng dịch vụ gom theo cây đơn vị (G2); phần tử bảng có chọn nhiều dòng và hành động hàng loạt (sửa hàng loạt trên trang, ví dụ rà soát nhiều báo cáo tuần một lần); đối tượng "Quy trình" gom biểu mẫu, hồ sơ, luồng của một thao tác và phần tử sơ đồ trạng thái chỉ đọc.
- **Nghiệm thu:**
  - `NT-G7-09` xem NT-2a-01;
  - `NT-G7-10` xem NT-2a-02 và NT-2a-03;
  - `NT-G7-11` xem NT-2a-04;
  - `NT-G7-12` xem NT-2a-05 và NT-2a-06;
  - `NT-G7-13` cài gói Đặt phòng họp và giao cho Phòng Tổng hợp quyền Quản lý: phòng đó tự sửa danh mục phòng và nhân bản trang của gói thành trang của phòng để sửa, phòng khác chỉ đặt được;
  - `NT-G7-14` gỡ gói không mất dữ liệu (dữ liệu vào thùng rác hoặc ảnh chụp);
  - `NT-G7-15` cập nhật Đặt phòng họp 1.2.0 → 2.0.0 (trường Phòng đổi từ Chọn một sang Liên kết): Phòng Tổng hợp nâng trước, Phòng Kế toán vẫn ở 1.2.0; hai phòng đặt cùng một phòng họp thì cả hai bản đều thấy lượt đặt của nhau;
  - `NT-G7-16` hạ Phòng Tổng hợp về 1.2.0: lượt đặt nhập ở 2.0.0 vẫn còn;
  - `NT-G7-17` luồng Nhắc lịch họp chạy đúng một lần cho mỗi lượt đặt, dù hai bản cùng cài;
  - `NT-G7-18` biểu mẫu mở từ trước lúc đổi bản vẫn gửi được;
  - `NT-G7-19` luồng của gói Giao việc (manifest giả lập tối thiểu) ghi được bảng Công việc của gói; ghi vào bảng của gói khác mà manifest không khai quyền ghi thì bị từ chối và ghi nhật ký luồng; người xuất bản bản gói bị khóa tài khoản thì luồng vẫn chạy;
  - `NT-G7-20` Phòng Tổng hợp có mức Quản lý gói Đặt phòng họp: Nguyễn Văn An sửa được dòng Danh mục phòng họp và cài đặt gói của phòng; sửa trường hay luồng của gói qua giao diện hay API đều bị từ chối, kèm lời nhắn "Đổi bằng bản mới của gói"; Phạm Thu Hà (Chuyên viên) không sửa được cài đặt gói;
  - `NT-G7-21` Đặt phòng họp 2.0.0 hạn chuyển 31/12/2026: đơn vị còn ở 1.2.0 tự được nâng trong khung 20:00–06:00 đêm 31/12, ghi `pack_version_changes` lý do "hết hạn chuyển"; không đơn vị nào được nâng ngoài khung giờ đó;
  - `NT-G7-22` Phòng Kế toán còn ở Đặt phòng họp 1.2.0; một người của phòng có tên trong nhóm dùng thử bản 2.0.0 mở trang của gói thì thấy bản 2.0.0, người khác cùng phòng vẫn thấy 1.2.0;
  - `NT-G7-23` "Gần đây" của menu hiện đúng 3 trang người đó mở gần nhất, mới nhất ở trên; tắt "Gần đây" thì không hiện;
  - `NT-G7-24` phần tử Khung nhúng hay Liên kết đặt địa chỉ ngoài MiraiKobo mà không thuộc máy chủ đã khai thì bị từ chối lúc lưu; Khung nhúng có HTML bị từ chối.

### G8. Trang của tôi và thông báo (M). Mockup 2c, 4d
- **Việc:**
  - bố cục riêng từng người;
  - khối đơn vị ghim (không ẩn được);
  - thư viện khối theo gói được giao;
  - trung tâm thông báo;
  - email gom hằng ngày/hằng tuần;
  - trợ lý thêm khối hộ;
  - quản trị đơn vị ghim hoặc bỏ ghim khối cho cả đơn vị ở chế độ "Bố cục đơn vị" của Trang của tôi;
  - mỗi tiện ích lấy dữ liệu từ đúng một dịch vụ (lịch gộp họp và công tác là một dịch vụ gộp);
  - bộ lọc ngày của trang áp cho mọi tiện ích có trường ngày, kể cả khối đơn vị ghim, trừ tiện ích đã đặt khoảng ngày riêng;
  - tìm kiếm chung Ctrl+K: mục menu, trang, bảng, trường, dòng, bình luận, hồ sơ, biểu mẫu, luồng và lần chạy luồng, dịch vụ, tiện ích, người. Chỉ trả về thứ người tìm được quyền mở, qua chuỗi kiểm quyền (4.5) (mockup 4d).
- **Giao diện theo Dashboard của Baserow** (`contrib/dashboard`, `modules/dashboard`, MIT):
  - lưới 6 cột, tiện ích rộng 2, 3 hoặc 4 cột (`widgets/grid_layout.py`);
  - tiện ích số liệu (summary), tiện ích bộ lọc ngày áp cho cả trang, nhãn "Lọc: …" trên tiện ích bị ảnh hưởng;
  - chế độ sửa: kéo, đổi cỡ, menu ···, "+ Thêm tiện ích" mở hộp chọn có tìm kiếm;
  - bảng bên của tiện ích: tiêu đề, mô tả, nguồn dữ liệu (một Dịch vụ, mục 4.7), kiểu xem, trường, cách tóm tắt, điều kiện lọc riêng.
  - Tiện ích biểu đồ là phần premium của Baserow: chỉ học giao diện, MiraiKobo tự viết.
  - MiraiKobo thêm: tiện ích đơn vị ghim (không có menu, không xóa được), nhãn "Trợ lý vừa thêm".
- **Nghiệm thu:**
  - `NT-G8-01` xem NT-2c-01;
  - `NT-G8-02` xem NT-2c-02 và NT-2c-03;
  - `NT-G8-03` xem NT-2c-04 (công cụ thêm tiện ích của trợ lý, kiểm phần hệ thống theo §4.6).

### G9. Xưởng dựng gói và kho mở cho người dùng (XL). Mockup 7a–7i
Người dùng nghiệp vụ tự dựng gói bằng các loại có sẵn rồi đưa lên kho, không cần lập trình viên. Đội phát triển chỉ viết **loại** mới bằng mã (ADR 0010). Gói chạy bằng quyền được cấp lúc cài, không bằng quyền người dựng (ADR 0011).

- **Hai tầng dựng:**

  | Ai | Làm gì | Bằng gì | Đi qua |
  |---|---|---|---|
  | Người dựng: người được quản trị đơn vị cấp quyền dựng (`unit_roles`, vai trò `xay_dung_goi`) | Gói: bảng, biểu mẫu, loại hồ sơ, luồng, trang, mục menu, cài đặt đơn vị, công cụ trợ lý | Kéo thả, công thức | Xưởng dựng gói → kiểm tự động → duyệt kho |
  | Đội phát triển | Loại mới trong danh sách loại (4.1): loại trường, phần tử, dịch vụ, kết nối, bước luồng; móc lõi | Mã Python, TypeScript | Pull request, kiểm thử, phát hành bản MiraiKobo |

  Gói chính thức (Bộ Giao việc, gói lõi) cũng đi đúng đường của người dựng, chỉ khác tầng phát hành. Người dựng cần một loại chưa có thì gửi đề nghị cho đội phát triển; không có đường viết mã riêng trong gói.

- **Tầng phát hành:** càng nhiều người dùng thì càng phải kiểm nhiều.

  | Tầng | Ai dùng được | Cần |
  |---|---|---|
  | Nháp | Người dựng và người được mời thử | Kiểm tự động khi lưu |
  | Trong đơn vị | Đơn vị của chủ gói và đơn vị con | Kiểm tự động đạt; quản trị đơn vị bật |
  | Chia sẻ có mời | Các đơn vị chủ gói mời dùng thử | Kiểm tự động đạt; quản trị đơn vị được mời đồng ý cài và cấp quyền |
  | Toàn công ty | Mọi đơn vị, ở thẻ "Gói đơn vị chia sẻ" của kho | Duyệt kho |
  | Chính thức | Như trên, có cam kết hỗ trợ | Duyệt kho; đội CNTT nhận bảo trì |

- **Xưởng dựng gói:**
  - mỗi gói đang dựng có không gian riêng; bảng của bản nháp nằm trong schema thử `kobo_dev`, có dữ liệu mẫu, không đụng dữ liệu thật;
  - tạo gói từ đầu, từ mẫu, hoặc **đóng gói từ những gì đơn vị đã dựng**:
    - chọn bảng, biểu mẫu, trang, luồng;
    - máy dò phụ thuộc: trường liên kết, dịch vụ, máy chủ đã khai, bí mật, người cụ thể, giá trị riêng của đơn vị;
    - máy đề nghị biến các thứ đó thành **tham số khi cài** (ví dụ "người duyệt cấp 2", "máy chủ kho vật tư");
  - manifest tự sinh, người dựng không viết tay; xem được dạng cây và dạng văn bản;
  - chạy thử với từng vai trò trên dữ liệu mẫu;
  - **kiểm thử của người dựng** (ADR 0017, màn 7i):
    - **tiêu chí nghiệm thu của gói** (TC-01…), mỗi tiêu chí gắn ít nhất một kịch bản thử; trợ lý đề nghị tiêu chí nháp từ mô tả gói;
    - **kịch bản thử** ghi bằng thao tác trên khung xem trước, cộng các **điều phải đúng** theo danh sách cố định. Kịch bản là dữ liệu, không phải mã. Mỗi bước bám theo `stable_key` của đối tượng;
    - **môi trường thử có kiểm soát:**
      - dữ liệu mẫu đặt lại trước mỗi lần chạy;
      - người dùng mẫu theo vai trò, trên cây đơn vị mẫu;
      - đồng hồ giả;
      - máy chủ giả lập cho mọi máy chủ đã khai mà gói xin. Không gian dựng không bao giờ gọi máy chủ thật;
    - **bộ chạy kịch bản** là phần của lõi: chạy trên giao diện thật của bản nháp, trong trình duyệt không giao diện, ghi kết quả và ảnh màn từng điều phải đúng. Chạy khi bấm, khi lưu (kịch bản bị ảnh hưởng), khi gửi (tất cả), và trong không gian xem trước của người duyệt;
  - phiên bản: máy so bản mới với bản trước và đề nghị số phiên bản. Thêm trường là bản nhỏ. Xóa trường hoặc đổi kiểu là bản lớn, phải kèm bước chuyển dữ liệu;
  - nhật ký thay đổi bắt buộc khi gửi;
  - trợ lý dựng gói: dựng nháp bảng, biểu mẫu, luồng từ mô tả bằng lời; người dựng xem và sửa (4.6, chỉ tạo nháp).
- **Quyền gói xin và danh tính gói** (ADR 0011):
  - manifest liệt kê quyền gói cần:
    - đọc bộ dữ liệu ngoài gói: bảng lõi, bảng của gói khác qua `requires`;
    - máy chủ đã khai, kênh gửi;
    - tên bí mật (không bao giờ mang giá trị);
    - công cụ trợ lý ghi nháp (công cụ chỉ đọc bảng của gói không phải quyền xin);
  - lúc cài, người cài (quản trị hệ thống; với tầng Trong đơn vị và Chia sẻ có mời là quản trị đơn vị) thấy danh sách quyền và cấp từng quyền. Quyền nào không cấp thì phần dùng quyền đó tắt, gói vẫn cài được;
  - luồng của gói đã cài chạy bằng **danh tính gói** (có từ G7, §4.7): ghi được bảng của gói và bảng của gói khác đã khai quyền ghi, và chỉ dùng quyền đã cấp. Người dựng nghỉ việc thì gói vẫn chạy;
  - trang và biểu mẫu của gói vẫn chạy với quyền người xem, giao với quyền đã cấp cho gói (§4.5 bước 3);
  - gói không mang dữ liệu thật, chỉ mang dữ liệu mẫu và danh mục đi kèm có đánh dấu.
- **Kiểm tự động:** chạy khi lưu và khi gửi, ra một phiếu kiểm.
  - luật D3, D4: không có bước gửi hay duyệt hồ sơ, không ghi nguồn ngoài, gọi HTTP chỉ tới máy chủ đã khai, không chạy mã;
  - quyền: mọi truy cập ra ngoài gói đều có trong quyền xin; trường nhạy cảm đã đánh dấu;
  - chi phí: công thức không lồng quá sâu, luồng trong giới hạn G6, truy vấn có chỉ mục; ước tính số dòng và lượt chạy;
  - phụ thuộc: gói `requires` có trong kho, đúng phiên bản; tên không trùng;
  - kịch bản thử và tiêu chí (ADR 0017):
    - chạy lại mọi kịch bản trên dữ liệu mẫu;
    - mọi tiêu chí có kịch bản đạt;
    - kịch bản của bản trước vẫn đạt ở bản mới, trừ kịch bản nhật ký thay đổi ghi là đã thay;
    - bản lớn chạy kịch bản trên cả hai bản, có cầu nối.
- **Duyệt kho:**
  - hàng chờ cho nhóm duyệt kho (quản trị hệ thống và người được giao);
  - thêm người duyệt theo nội dung gói: chủ dữ liệu khi gói đọc bảng lõi hay bảng nhạy cảm, an toàn thông tin khi gói gọi máy chủ ngoài;
  - màn duyệt hiện phiếu kiểm, quyền xin, so sánh với bản trước, và cho chạy thử trong không gian xem trước. Người duyệt nhận xét theo từng đối tượng, rồi Duyệt hoặc Trả lại kèm lý do, như hồ sơ;
  - **bản cập nhật nhỏ tự duyệt** khi không thêm quyền, không thêm máy chủ, không xóa trường và kiểm tự động đạt;
  - hạn duyệt 3 ngày làm việc, đếm từ ngày làm việc sau ngày gửi; ngày làm việc là thứ Hai–thứ Sáu trừ ngày nghỉ trong lịch lễ của lõi (`holiday_calendars`, `docs/du_lieu_mau.md` mục 1); quá hạn thì báo trưởng nhóm duyệt.
- **Cài, cập nhật và tùy biến:**
  - cập nhật thì chụp ảnh trước, rồi chạy bước chuyển dữ liệu của bản mới;
  - đơn vị có mức Quản lý sửa gói đã cài thành **lớp tùy biến**: đổi nhãn, ẩn trường, thêm trường, sửa trang. Bản cập nhật áp lên gói gốc, lớp tùy biến giữ nguyên, chỗ đụng nhau hiện ra để chọn;
  - muốn đổi nhiều thì nhân bản thành gói mới, ghi rõ gói nguồn.
- **Vận hành:**
  - mỗi gói từ tầng Toàn công ty trở lên có chủ gói (một đơn vị) và ít nhất 2 người bảo trì. Người bảo trì nghỉ thì quản trị đơn vị chủ gói nhận thay;
  - trang gói có hỏi đáp và báo lỗi; chủ gói nhận thông báo;
  - sức khỏe gói: số đơn vị và người dùng, lượt chạy luồng, lỗi, thời gian chạy, dung lượng, phản hồi. Vượt hạn mức thì báo chủ gói, nặng thì tạm dừng luồng của gói;
  - **tạm dừng gói** (quản trị hệ thống): tắt mọi luồng của gói trên toàn công ty, trang hiện "Đang bảo trì", dữ liệu giữ nguyên. Dùng khi có sự cố;
  - **ngừng phát triển:** gói không nhận cài mới; đơn vị đang dùng được báo và có hạn chuyển; chủ gói chuyển được cho đơn vị khác;
  - **triển khai theo đợt** (4.8, ADR 0012): chủ gói chọn cách triển khai khi phát hành, đặt các đợt và ngưỡng tự dừng; chủ gói và quản trị hệ thống tạm dừng triển khai, hạ bản, sửa ngưỡng; chỉ quản trị hệ thống chuyển đợt ngay; quản trị đơn vị chọn ngày nâng và giữ đơn vị mình ở bản cũ trong hạn chuyển (màn 7h, §12.1);
  - kiểm tự động chạy cầu nối dữ liệu của bản lớn theo cả hai chiều trên dữ liệu mẫu;
  - **số liệu dùng** (ADR 0014): người dùng, lượt dùng, lỗi theo gói, phiên bản, đơn vị; so bản mới với bản cũ trong lúc triển khai; đơn vị được giao mà 30 ngày không ai dùng;
  - mọi lần gửi, duyệt, cài, cấp quyền, tạm dừng, đổi bản đều ghi nhật ký lõi;
  - hỗ trợ người dựng: hướng dẫn ngay trong xưởng, kênh hỏi đáp của người dựng, và **6 mẫu khởi đầu chính thức**, mỗi mẫu có sẵn tiêu chí và kịch bản làm ví dụ: Đăng ký theo ngày, Duyệt đề nghị một cấp, Danh mục và mượn trả, Lịch trực, Khảo sát nhanh, Theo dõi việc nhỏ (ADR 0017).
- **Màn:**
  - 7a Gói của tôi: các gói người dựng đang làm, tầng, phiên bản, đơn vị dùng, lỗi, phản hồi; nút Tạo gói;
  - 7b Xưởng dựng gói: cây đối tượng của gói, phụ thuộc, quyền xin, dữ liệu mẫu, chạy thử với vai trò, phiên bản;
  - 7c Đóng gói từ có sẵn: chọn đối tượng, máy dò phụ thuộc, biến thành tham số khi cài;
  - 7d Kiểm tra và gửi lên kho: phiếu kiểm, chọn tầng phát hành, nhật ký thay đổi;
  - 7e Duyệt gói: hàng chờ và màn duyệt;
  - 7f Trang gói trong kho và hộp cài có cấp quyền (bổ sung cho 2b, 2d);
  - 7g Sức khỏe gói: cho chủ gói và cho quản trị hệ thống, có Tạm dừng gói và phân bố phiên bản;
  - 7h Triển khai phiên bản: các đợt, đơn vị theo bản, so bản mới với bản cũ, ngưỡng tự dừng, tạm dừng và hạ bản;
  - 7i Kịch bản thử và tiêu chí: tiêu chí nghiệm thu của gói, kịch bản thử có điều phải đúng, chế độ ghi, môi trường thử (dữ liệu mẫu, người dùng mẫu, đồng hồ giả, máy chủ giả lập), kết quả từng lần chạy.
- **Nghiệm thu:**
  - `NT-G9-01` Phạm Thu Hà (chuyên viên Phòng Tổng hợp) đóng gói "Đăng ký suất ăn" từ bảng, biểu mẫu, luồng mà phòng đang dùng, không cần lập trình viên. Gói chạy trong đơn vị, mời Phòng Kỹ thuật dùng thử (0.9.2), rồi gửi bản 1.0.0 lên tầng Toàn công ty. Gói được duyệt; quản trị cài, cấp quyền rồi giao cho đơn vị khác;
  - `NT-G9-02` gói xin gọi máy chủ chưa khai thì bị kiểm tự động chặn;
  - `NT-G9-03` người dựng nghỉ việc, luồng của gói vẫn chạy;
  - `NT-G9-04` bản cập nhật chỉ thêm trường thì tự duyệt; bản xóa trường phải duyệt và có bước chuyển dữ liệu;
  - `NT-G9-05` tạm dừng gói thì mọi luồng của gói dừng trong 1 phút;
  - `NT-G9-06` Nghỉ phép 2.4.0 triển khai theo 3 đợt; cho lỗi của bản mới tăng ở đợt 2 thì triển khai tự dừng, không đơn vị nào bị chuyển thêm, chủ gói và quản trị nhận thông báo;
  - `NT-G9-07` chủ gói thấy số người dùng theo bản và theo đơn vị, không thấy từng người; quản trị hệ thống xem theo người phải nhập lý do và có nhật ký;
  - `NT-G9-08` chủ gói Nghỉ phép thấy Tổ Lễ tân (3 người) và Tổ Văn thư – Lưu trữ (4 người) hiện "< 5", Ban Giám đốc hiện 5; Nguyễn Văn An (quản trị đơn vị Phòng Tổng hợp) thấy số gộp của Phòng Tổng hợp và hai tổ, hai tổ cũng hiện "< 5"; quản trị hệ thống thấy 3 và 4;
  - `NT-G9-09` Phòng Tổng hợp đổi nhãn một trường và ẩn một trường của gói Đặt phòng họp (lớp tùy biến); bản cập nhật kế tiếp đổi nhãn đúng trường đó thì chỗ đụng nhau hiện cho quản trị đơn vị chọn, đơn vị khác nâng bản không bị chặn;
  - `NT-G9-10` gói chuyển sang "ngừng phát triển": kho không cho cài mới; đơn vị đang dùng nhận thông báo kèm hạn chuyển; chủ gói chuyển được gói cho đơn vị khác.

  - `NT-G9-11` Kịch bản "Tổng hợp gửi bếp lúc 09:30" của gói Đăng ký suất ăn chạy với đồng hồ giả và máy giả lập `zalo_gateway`: không tin nào gửi ra ngoài; điều phải đúng "không chứa tên người" trượt khi luồng đưa tên người vào tin;
  - `NT-G9-12` một tiêu chí của gói không còn kịch bản đạt thì phiếu kiểm báo lỗi và không gửi lên kho được;
  - `NT-G9-13` dời phần tử, đổi nhãn khung trên trang mà kịch bản vẫn đạt; xóa trường mà kịch bản dùng thì bước báo "Không tìm thấy <tên trường>";
  - `NT-G9-14` chạy một kịch bản hai lần liền nhau cho cùng kết quả.

### Phụ thuộc
Đồ thị này là `lo_trinh/do_thi.json`; điều phối chỉ đọc tệp đó.
- **G1** cần G0.
- **G2** cần G0 và G1: đồng bộ, nhập, xem trước và nhiều mã nghiệm thu của G2 cần bảng nội bộ, phạm vi dòng, thùng rác của G1. Không làm G2 song song với G1.
- **G3** cần G1.
- **G4** cần G1. Trường tính toán hiện trong các kiểu xem khi G3 xong. Kiểu xem cây dựa trên trường liên kết của G3; G3 chưa xong thì kiểu xem cây làm ở G7.
- **G5** cần G1 và G4, vì biểu mẫu là một kiểu xem.
- **G6** cần G1, G2 (lớp Dịch vụ), G3 (cú pháp và bộ tính công thức cho điều kiện, ô công thức) và G5 (kích hoạt "biểu mẫu được gửi").
- **G6, G7, G8** đều dùng lại lớp Kết nối và Dịch vụ của G2, không tự viết truy vấn riêng.
- **G7** cần G4, G5, G6, vì gói tính năng đóng gói tất cả. G7, G8, G9 và Bộ Giao việc nhận G3 qua G6.
- **G8** cần G7.
- **G9** cần G7 (kho, manifest, giao gói) và G6 (luồng). Làm song song với G8. Bộ Giao việc không chờ G9: đội phát triển dựng bằng công cụ của G1–G7 rồi xuất gói; khi G9 xong thì bảo trì Bộ Giao việc trong xưởng như mọi gói khác.

```text
G0 → G1 ─────────────────────────────────┐
      ├──→ G2 ─────────────────────┐     │
      ├──→ G3 ─────────────────────┤     │
      └──→ G4 → G5 ────────────────┴──→ G6 → G7 → G8
                                              ├──→ G9
                                              └──→ GV (Bộ Giao việc)
      G6 cần G1, G2, G3, G5. G7 cần G4, G5, G6. G9 cần G6, G7. GV cần G7.
```

### Nghiệm thu liên thông (mockup 1d)
Sau G8, chạy lại đúng ví dụ ở màn 1d trên dữ liệu mẫu chuẩn (bảng Yêu cầu sửa chữa, `docs/du_lieu_mau.md` mục 8.3) để chứng minh các phần nối với nhau bằng tham chiếu, không chép cấu hình. Mỗi bước dưới đây kiểm đúng như mã của màn 1d ghi kèm; một kiểm thử ghi cả hai mã.
1. `NT-LT-01` Bảng nội bộ "Yêu cầu sửa chữa" (G1): có đủ trường và 5 dòng của 1d; kiểm cùng NT-1d-01.
2. `NT-LT-02` Hai trường công thức "Số ngày quá hạn", "Tình trạng" (G3): xem NT-1d-01.
3. `NT-LT-03` Dịch vụ "Phiếu quá hạn" lọc theo trường công thức (G2, mục 4.7): xem NT-1d-02.
4. `NT-LT-04` Luồng "Nhắc phiếu quá hạn", bước Tìm dòng trỏ tới dịch vụ (G6): xem NT-1d-03 và NT-1d-04.
5. `NT-LT-05` Trang "Theo dõi sửa chữa" và tiện ích trên Trang của tôi dùng cùng dịch vụ (G7, G8): xem NT-1d-03.
6. `NT-LT-06` Bấm "Nhắc ngay": xem NT-1d-04 và NT-1d-05.
7. `NT-LT-07` Chuyển một phiếu sang "Hoàn thành" mà không sửa cấu hình: xem NT-1d-06.
8. `NT-LT-08` Sửa điều kiện của dịch vụ: xem NT-1d-07.

## 7. Frontend
- **Module mới** trong `frontend/src/modules/`, mỗi module là một `ui.tsx`, tự nạp như hiện nay:
  - `data` (bảng, kiểu xem, trường, công thức);
  - `forms`;
  - `automations`;
  - `pages`;
  - `store` (kho tính năng);
  - `home`;
  - `notifications`.
- **Danh sách dùng chung:** `frontend/src/fields/` (cách hiển thị và sửa từng kiểu trường), `frontend/src/views/` (mỗi kiểu xem), `frontend/src/elements/` (mỗi loại phần tử trang: cách hiển thị, ô cấu hình, sự kiện hỗ trợ).
- **Thư viện:** lưới nhiều dòng cần cuộn ảo. Ưu tiên tự viết gọn hoặc dùng thư viện MIT nhỏ, quyết định ở G1. Không thêm thư viện giao diện có sẵn phong cách riêng, để giữ `styles.css`.

## 8. Rủi ro và cách giảm

| Rủi ro | Cách giảm |
|---|---|
| D1 và D5 rất lớn, dễ kéo dài | Chia đợt, nghiệm thu từng giai đoạn. Công thức đợt 1 khoảng 60 hàm trước. Kiểu xem nào chưa xong thì không mở cho người dùng |
| Đổi cấu trúc bảng lúc chạy gây lỗi hoặc khóa bảng lâu | Role `kobo_ddl` giới hạn trong schema riêng. Đổi kiểu cột chạy nền qua hàng đợi. Ảnh chụp trước khi đổi |
| Công thức thành đường chèn SQL | Chỉ sinh SQL từ cây cú pháp, hàm theo danh sách trắng, giá trị là tham số. Có bộ kiểm thử tấn công |
| Hiệu năng bảng lớn | Phân trang phía máy chủ (tối đa 1000 dòng một lần, như NocoDB), chỉ mục theo trường lọc thường dùng, cuộn ảo |
| Trợ lý có quá nhiều công cụ | Chọn công cụ theo câu hỏi bằng `capabilities/retrieval.py`. Công cụ sinh theo bộ dữ liệu, không theo từng thao tác nhỏ |
| Luồng tự động chạy lặp hoặc tốn tài nguyên | Giới hạn bước, số lần chạy, thời gian. Tự tắt khi lỗi liên tiếp. Chặn luồng tự kích hoạt lẫn nhau quá 3 tầng |
| Vi phạm giấy phép | Chỉ chép từ thư mục MIT của Baserow, giữ dòng bản quyền ở đầu file, ghi vào `THIRD_PARTY_NOTICES.md`. Không chép mã NocoDB. Rà ở mỗi lần review |
| Hai bản gói cùng chạy làm lệch dữ liệu | Tối đa hai bản. Cầu nối kiểm hai chiều trên dữ liệu mẫu trước khi duyệt. Thu gọn chỉ khi không còn đơn vị ở bản cũ, có ảnh chụp (ADR 0012) |
| Phát hành lõi làm hỏng thao tác đang dở | Hai bản backend thay lần lượt, migration tương thích với mã cũ, worker dừng êm (ADR 0013) |
| Số liệu dùng lộ thói quen làm việc của từng người | Chủ gói chỉ thấy số gộp; xem theo người chỉ quản trị hệ thống, có lý do và nhật ký; nhóm dưới 5 người hiện "< 5" (ADR 0014) |
| Tác tử lập trình gian lận để qua kiểm thử | Kiểm thử viết trước bởi vai khác và khóa bằng mã băm; kiểm thử giấu; kiểm thử đột biến; đối chiếu hai bộ tính công thức và đối chiếu GIAOVIEC; giám sát nhật ký tác tử (ADR 0016) |
| Đúng đặc tả nhưng sai ý | Soát mâu thuẫn và đóng băng đặc tả trước khi chạy; báo cáo tuần; video trình diễn mỗi giai đoạn |
| Chi phí chạy tác tử vượt dự kiến | Trần token và giờ chạy theo việc và giai đoạn; việc kẹt 3 lần thì dừng; công tắc `XUONG_BAT` |
| Kiến trúc trôi dần sau nhiều PR | Luật kiến trúc chạy ở mỗi PR; tác tử dọn dẹp chạy hằng tuần |

## 9. Ghi nguồn giấy phép
- **Phần chép từ Baserow (MIT, Copyright (c) 2019-present Baserow B.V.):**
  - `core/registry.py`;
  - mô hình Kết nối và Dịch vụ: `core/integrations`, `core/services` và các loại dịch vụ trong `contrib/integrations/local_baserow`, `contrib/integrations/core`;
  - trình tự động hóa: `contrib/automation` (backend) và logic đồ thị `modules/automation/utils/nodeGraphHandler.js` (frontend);
  - kết nối và ánh xạ kiểu của PostgreSQL data sync;
  - ngữ pháp và định nghĩa hàm công thức;
  - trình dựng trang: `contrib/builder` (backend, trừ phần trong `enterprise/`) và logic thuần của `modules/builder` (frontend);
  - mô hình quyền hiển thị trang/phần tử.
  - giao diện bảng nội bộ: logic thuần của `modules/database/components/view/grid`, `components/row`, `components/field`, `components/formula`, `components/view/form`, `formula/functions.js`.
- **Chỉ học giao diện, không chép mã** (thư mục `premium/` và `enterprise/` của Baserow): kanban, lịch, dòng thời gian, kiểu xem riêng, tô màu dòng, bình luận dòng, biểu đồ, vai trò chi tiết, đồng bộ định kỳ.
- **Mỗi file chép phải giữ:** dòng bản quyền và ghi đường dẫn gốc.
- **NocoDB:** chỉ tham khảo thiết kế (luồng kết nối nguồn, cờ chỉ đọc, meta-diff, cú pháp lọc API, công cụ MCP). Không có dòng mã nào của NocoDB trong MiraiKobo.

## 10. Tham chiếu tính năng
- **Baserow, phần MIT:**
  - đủ kiểu trường thường và trường tính toán, 118 hàm công thức;
  - khoảng 95 kiểu lọc với nhóm AND/OR, gom nhóm, tổng hợp;
  - tìm kiếm toàn văn, lịch sử dòng, hoàn tác, thùng rác, ảnh chụp tạo tay;
  - nhập CSV/Excel/JSON/XML;
  - biểu mẫu có điều kiện và điền sẵn;
  - ứng dụng tự động hóa;
  - App Builder (sự kiện, hành động, nguồn HTTP);
  - thẻ số liệu, máy chủ MCP;
  - 167 mẫu và mẫu do người dùng gửi có duyệt.
- **Baserow, phần trả phí** (MiraiKobo tự làm nếu cần): kanban, lịch, dòng thời gian, bình luận dòng, kiểu xem riêng, tô màu dòng, phân quyền nâng cao, quyền theo trường/dòng, đồng bộ định kỳ, SSO.
- **NocoDB, phần mở** (chỉ học thiết kế):
  - đọc trực tiếp CSDL ngoài, metadata để ở CSDL riêng, cờ chỉ đọc, meta-diff;
  - REST tự sinh với cú pháp `where`;
  - kanban, lịch, biểu mẫu;
  - lịch sử bản ghi, bình luận;
  - webhook có điều kiện và gửi lại;
  - xuất ICS, khóa kiểu xem, 13 công cụ MCP.

## 11. Bài thử chuyển đổi: GIAOVIEC lên MiraiKobo (mockup hàng 5, 6)
Dựng lại toàn bộ GIAOVIEC (lamnguyen92dn/giaoviec) bằng các khối của kế hoạch này để kiểm tra kế hoạch đã đủ chưa. Không viết mã riêng cho GIAOVIEC: mọi thứ là **"Bộ Giao việc" gồm 10 gói** trong kho tính năng (mục 11.4), mỗi gói gồm bảng, công thức, kiểu xem, biểu mẫu, loại hồ sơ, luồng, trang và công cụ trợ lý.

### 11.1. Đối chiếu
| GIAOVIEC | MiraiKobo | Mockup |
|---|---|---|
| Bảng `cv_cong_viec`, `cv_bao_cao_tuan`, `cv_yeu_cau_gia_han`, dự án, việc chi tiết, hồ sơ K, phiếu KNL, tài liệu | Bảng nội bộ trong gói (G1), trường liên kết, tra cứu, đếm | 5a, 5b |
| `DueDateStatusResolver` (5 nhánh: đã kết thúc, quá hạn, hoàn thành muộn, sắp hết thời lượng, bình thường) | Trường công thức "Tình trạng thời hạn" + "% thời gian còn lại" (G3) | 5b |
| `cau_hinh_canh_bao_phong` (ngưỡng 25%, giờ nhắc 07:00) | Cài đặt gói theo đơn vị (`pack_unit_settings`), kế thừa theo cây đơn vị; công thức đọc qua hàm `unit_setting()` | 5b, 2d, 6h |
| 6 trạng thái công việc và các thao tác giao, đề xuất, điều chỉnh, gia hạn, báo hoàn thành, hủy, mở lại | Trường chọn một + sơ đồ trạng thái; mỗi thao tác là biểu mẫu đích dòng hoặc hồ sơ (G5) | 5c, 5g, 6a |
| 8 hàng chờ duyệt (+ hồi tố), trả lại bắt buộc lý do, chấm 1–5 sao, 1 hồ sơ gia hạn chờ mỗi việc | Các loại hồ sơ do từng gói khai (mục 11.4), tuyến duyệt, quy tắc kiểm trước khi gửi. Kết quả duyệt được áp bằng luồng "Áp kết quả…" chạy sau khi người duyệt bấm duyệt | 5c, 6b |
| Duyệt dự án 1 cấp (Lãnh đạo phòng; Giám đốc theo dõi) | Tuyến 1 cấp; thêm cấp chỉ là đổi tuyến | 6d |
| `DueDateReminderScheduler`, `KThangNhacHanScheduler`, nhắc báo cáo tuần, đồng bộ eOffice/HRM | Luồng theo lịch (G6) dùng dịch vụ "Việc cần nhắc" (mục 4.7) | 5d |
| zalo-gateway, eOffice | Máy chủ đã khai + kênh thông báo theo đơn vị | 5d, 6h |
| Tổng quan, Chi tiết công việc, Tổng hợp Giám đốc | Trang dựng bằng trình dựng trang, hiển thị theo vai trò (G7) | 5e, 6f |
| Báo cáo tuần, Điểm K, KNL 6 tháng | Bảng + biểu mẫu + hồ sơ + trang; kiểm trần điểm bằng quy tắc | 5f, 6e |
| 22 báo cáo ở 6f (báo cáo quản trị lõi ở 6h), xuất Excel | Kiểu xem khóa hoặc trang có tiện ích, xuất theo kiểu xem (G4) | 6f |
| Bật/tắt 9 module theo đơn vị (`TinhNangDonVi`) | 10 gói trong kho, giao theo cây đơn vị: Kế thừa / Sử dụng / Quản lý / Ẩn, có kiểm phụ thuộc (G7, mục 11.4) | 2b, 2d, 5a, 6h |
| Kho tài liệu, mức độ dùng AI | Bảng + trường tệp; nguồn API chỉ đọc đồng bộ vào bảng (G2) | 6g, 6i |
| Module quy trình kéo thả đã gỡ | Sơ đồ trạng thái + trình dựng luồng | 5c, 5d |

Trên MiraiKobo, cả 10 gói gồm:
- khoảng 28 bảng, trong đó có bảng "Phiên bản công việc" lưu bản cũ khi điều chỉnh;
- 12 loại hồ sơ;
- 25 luồng (giao_viec 9, du_an 5, tai_lieu 4, diem_k 2, mỗi gói còn lại 1, bao_cao_tong_hop 0), trong đó 12 luồng "Áp kết quả…": mỗi loại hồ sơ có kết quả phải ghi vào dòng thì có một luồng, chạy sau khi người duyệt bấm duyệt;
- 5 trang chính và các trang riêng của từng gói.

### 11.2. Khoảng trống phát hiện, cần bổ sung vào các giai đoạn
| Khoảng trống | Ví dụ trong GIAOVIEC | Bổ sung |
|---|---|---|
| Phần tử "Lưới nhập" bảng con, lưu cùng dòng cha, quy tắc tổng theo cột | Ma trận phân bổ KNL mỗi cột đủ 100% | G7: loại phần tử mới; quy tắc dùng cú pháp công thức |
| Biểu mẫu nhiều bước | Đề nghị dự án 6 bước | G5: bước, kiểm tra từng bước, lưu nháp |
| Kiểu xem cây | Cây thư mục tài liệu, cây đơn vị khi tổng hợp | G4: thêm `tree` vào danh sách kiểu xem (trường liên kết cha) |
| Liên kết chia sẻ có hạn | Chia sẻ thư mục tài liệu | G4: liên kết theo kiểu xem có ngày hết hạn, người mở phải đăng nhập (không có liên kết công khai) |
| Người duyệt sửa nội dung hồ sơ trước khi duyệt | Duyệt đề xuất công việc | Lõi hồ sơ: trường được sửa khi duyệt, lưu bản trước và sau |
| Giá trị theo ngày hiệu lực | Ngưỡng cảnh báo theo ngày hiệu lực | G3: hàm tra cứu theo ngày trên bảng lịch sử |
| Dịch vụ tổng hợp nâng cao | Xếp hạng hiệu quả, so với cả phòng, hệ số bậc P1+…P3- | G2: loại dịch vụ tổng hợp khai báo (nhóm theo, hàm gộp, xếp hạng, tỉ lệ so với tổng nhóm, hệ số tra bảng), dịch từ cây cú pháp, chạy trên tập dòng đã áp phạm vi dòng và quyền theo trường; không nhận chuỗi SQL (ADR 0006, §4.7) |
| Tổng hợp theo cây đơn vị | Tổng hợp đơn vị của Giám đốc | G2: dịch vụ gom theo cây đơn vị; G7: phần tử bảng cây |
| Hồ sơ hết hiệu lực khi dòng gốc bị hủy | Hủy việc khi còn hồ sơ chờ | Lõi hồ sơ: quy tắc tự đóng (không phải luồng, giữ D3) |
| Mở lại để nhập lại hồ sơ | Mở lại hồ sơ hoàn thành | G5. Giữ D3: cờ trên dòng + thông báo kèm liên kết biểu mẫu điền sẵn |
| Móc của gói vào sự kiện lõi | Chặn đổi phòng khi chưa bàn giao | G7: gói khai móc kiểm tra trước khi lõi đổi đơn vị |
| Quét mã độc tệp đính kèm | Tệp minh chứng, tài liệu | Lõi tệp, ngoài kế hoạch này |
| Chia sẻ một dòng cho một người hoặc một phòng, quyền và hạn riêng | Chia sẻ một thư mục tài liệu | Lõi quyền: quyền theo dòng có ngày hết hạn |
| Ghi ngược về nguồn ngoài | Gắn phiên AI vào công việc | Giữ D4: lưu ở bảng nội bộ "Gắn phiên AI", cổng AI không biết |
| Quản trị đơn vị tự khai cổng nhắn tin | Zalo cá nhân theo phòng | Giữ an toàn: chỉ quản trị hệ thống khai máy chủ; đơn vị chọn trong danh sách đã khai |
| Đăng nhập SSO, trang "Chưa phân quyền", trang sức khỏe hệ thống | Đăng nhập và vận hành | Lõi MiraiKobo, ngoài kế hoạch này |
| API cho ứng dụng di động | Ứng dụng mobile | Ngoài phạm vi |
| Máy trạng thái trên trường chọn một | 6 trạng thái công việc, chỉ đổi qua thao tác | G3 + G5: khai các bước chuyển hợp lệ; sửa tay trên lưới bị khóa, chỉ đổi qua biểu mẫu, hồ sơ hoặc luồng |
| Danh mục quy trình, sơ đồ trạng thái chỉ xem | Màn quy trình | G7: đối tượng "Quy trình" gom biểu mẫu, hồ sơ, luồng của một thao tác; phần tử sơ đồ trạng thái chỉ đọc |
| Sửa hàng loạt trên trang | Rà soát nhiều báo cáo tuần một lần | G7: phần tử bảng có chọn nhiều dòng và hành động hàng loạt |
| Khóa sửa theo điều kiện dòng | Việc đã hủy, việc hồi tố | G1: quy tắc khóa dòng theo điều kiện, viết như điều kiện lọc; từ G3 viết được bằng cú pháp công thức |
| Hàm người dùng trong công thức | Hiện khối theo vai trò | G3: `user()`, `user_role()`, `is_member()`, `unit_setting()` |
| Quyền theo dòng kế thừa theo cây | Người quản lý thư mục tài liệu thấy cả thư mục con | G4: phạm vi dòng theo trường liên kết cha |
| API vào cho công cụ ngoài | Trợ lý lập trình gắn phiên với mã việc | Lõi: khóa API theo công cụ, chỉ gọi được dịch vụ đã cấp; ghi vào bảng nội bộ qua chuỗi kiểm quyền |
| Nhập hồ sơ đang chờ từ nguồn ngoài, ghép nhiều bảng nguồn vào một bảng | Chuyển dữ liệu GIAOVIEC | G2: bước nhập hồ sơ (giữ người gửi, người duyệt, lịch sử) và ghép nhiều bảng trong trình chuyển dữ liệu |

Những khoảng trống có ích cho mọi gói nên làm trong giai đoạn tương ứng: lưới nhập, biểu mẫu nhiều bước, kiểu xem cây, sửa khi duyệt, tự đóng hồ sơ. Mọi dòng của bảng trên đã có trong mục "Bổ sung từ bài thử GIAOVIEC" của giai đoạn ghi ở cột cuối, trừ dòng ghi "ngoài kế hoạch này" hay "ngoài phạm vi": không mã NT nào được đòi phần ngoài kế hoạch. Dịch vụ tổng hợp khai báo làm ở G2, trước Bộ Giao việc, vì Kết quả công việc (hệ số Pi, xếp hạng) và bản đồ nhiệt của Mức độ dùng AI cần nó.

### 11.3. Chuyển dữ liệu
1. Kết nối PostgreSQL của GIAOVIEC (máy chủ đã khai `giaoviec_csdl`) ở chế độ chỉ đọc (G2), ghép bảng nguồn với bảng của gói, chạy thử để báo số dòng và chỗ lệch. Ở môi trường thử, `giaoviec_csdl` là CSDL của GIAOVIEC chạy từ mã nguồn, đã nạp bộ dữ liệu đối chiếu (`docs/du_lieu_mau.md` mục 10).
2. Nhập một lần, rồi đồng bộ một chiều 15 phút một lần đến ngày chuyển. Trong thời gian này bảng của gói chỉ đọc, người dùng vẫn làm trên GIAOVIEC.
3. Ngày chuyển: khóa ghi GIAOVIEC, đồng bộ lần cuối, đối soát số liệu Tổng quan và số hồ sơ đang chờ từng loại, rồi mới mở ghi trên MiraiKobo và bật gói cho từng đơn vị. Ở môi trường thử, số đối soát là số GIAOVIEC trả qua API của nó trên bộ dữ liệu đối chiếu. Bộ này được sinh sao cho Tổng quan Phòng Tổng hợp ra đúng 46 / 31 / 11 / 3 / 2 như 5e (`docs/du_lieu_mau.md` 10.2).
4. Hồ sơ đang chờ chuyển sang hồ sơ MiraiKobo giữ nguyên người gửi, người duyệt và lịch sử.

### 11.4. Chia thành gói trong kho tính năng
| Mã gói | Tên | Cần (`requires`) | Có thì mở rộng (`enhances`) | Bên trong chính |
|---|---|---|---|---|
| `giao_viec` | Giao việc | | | Bảng Công việc, Loại việc, Phiên bản công việc; công thức Tình trạng thời hạn; biểu mẫu Giao việc, Đề xuất, Điều chỉnh, Xin gia hạn, Báo hoàn thành; hồ sơ Đề xuất công việc, Điều chỉnh, Gia hạn, Hoàn thành công việc, Bàn giao khi chuyển phòng; luồng Báo người được giao, Đẩy việc sang eOffice (gọi `eoffice_api`, đơn vị bật hay tắt trong cài đặt gói) và các luồng Áp kết quả; trang Tổng quan, Công việc, Chi tiết công việc, Hồ sơ chờ duyệt; cài đặt đơn vị: ngưỡng cảnh báo |
| `nhac_han` | Nhắc hạn | `giao_viec` | `du_an` (nhắc cả dự án) | Dịch vụ "Việc cần nhắc"; luồng Nhắc hạn chạy 30 phút một lần và chỉ nhắc đơn vị có giờ nhắc trùng lượt chạy (giờ nhắc chọn theo bước 30 phút); cài đặt đơn vị: giờ nhắc, kênh (chọn trong các kênh lõi đã khai) |
| `bao_cao_tuan` | Báo cáo tuần | `giao_viec` | `du_an` | Bảng Báo cáo tuần; biểu mẫu; trang Báo cáo tuần, Chưa báo cáo; luồng Nhắc báo cáo tuần; cài đặt đơn vị: hạn nộp báo cáo tuần; mở rộng: trường đếm và thẻ trong Chi tiết công việc |
| `du_an` | Dự án | `giao_viec` | | Bảng Dự án, Việc chi tiết, Tiến độ dự án theo tuần; biểu mẫu nhiều bước Đề nghị dự án, Giao dự án, Báo cáo tiến độ; hồ sơ Đề nghị dự án (hàng chờ "Phê duyệt dự án"), Hoàn thành việc chi tiết, Gia hạn dự án, Nghiệm thu dự án, đều duyệt 1 cấp bởi Lãnh đạo phòng; luồng chụp tiến độ 07:00 thứ Hai hằng tuần; điều chỉnh dự án là gửi lại Đề nghị dự án thành bản điều chỉnh (có so sánh bản trước), không có loại hồ sơ riêng; Giám đốc là người theo dõi trên tuyến; 3 trang; mở rộng: trường Dự án trong Công việc |
| `diem_k` | Điểm K tháng | `giao_viec` | | Bảng Kỳ K, Tiêu chí K, Hồ sơ K; hồ sơ Duyệt K; luồng Nhắc hạn đề xuất K; trang Điểm K |
| `knl` | Khung năng lực và đánh giá KNL | | `giao_viec`, `du_an` | Bảng Danh mục KNL, KNL cá nhân, Kỳ KNL, Phiếu KNL, Kết quả kỳ KNL (hệ số Pi của từng người, luồng đóng kỳ ghi lại khi kỳ đóng); hồ sơ Xét duyệt phiếu; mở rộng: bảng con Phân bổ KNL và ma trận trong biểu mẫu Giao việc, Đề nghị dự án |
| `hoi_to` | Hồi tố | `giao_viec` | | Biểu mẫu và hồ sơ Hồi tố (thêm hàng chờ thứ 9 "Hồi tố" vào trang Hồ sơ chờ duyệt); luồng Áp kết quả hồi tố |
| `tai_lieu` | Kho tài liệu | | `giao_viec`, `du_an` | Bảng Thư mục, Tài liệu, Khung thư mục, Chia sẻ, Kỳ rà soát, Xác nhận rà soát, Ảnh chụp kỳ; kiểu xem cây; luồng tạo thư mục cho công việc mới, áp khung thư mục, hết hạn chia sẻ, nhắc kỳ rà soát; mở rộng: thẻ Tài liệu trong Chi tiết công việc, Chi tiết dự án |
| `bao_cao_tong_hop` | Báo cáo tổng hợp | `giao_viec` | `du_an`, `diem_k`, `knl`, `bao_cao_tuan` | Danh mục báo cáo (báo cáo nào cần gói tùy chọn thì chỉ hiện khi gói đó có), trang Tổng hợp đơn vị cho Giám đốc; có `knl` thì thêm Kết quả công việc (phòng, cá nhân, hiệu quả) |
| `muc_do_dung_ai` | Mức độ dùng AI | | `giao_viec` | Nguồn API chỉ đọc; bảng đồng bộ Phiên AI, Thành viên, Kỹ năng, Thiết bị, Lượt dùng kỹ năng; bảng Gắn phiên AI, Giấy phép AI (người có mức Quản lý của gói sửa); luồng nhắc giấy phép sắp hết; trang tổng quan, trang Công việc AI (kiểu xem trên Gắn phiên AI và Công việc, không có bảng đồng bộ riêng); mở rộng: thẻ trong Chi tiết công việc, màn Phiên chưa gắn |

- **"Bộ Giao việc"** là một mục trong kho cài cả 10 gói. Đơn vị chỉ cần nhắc hạn và báo cáo tuần thì cài `giao_viec`, `nhac_han`, `bao_cao_tuan`.
- Kênh nhắn tin (eOffice, Zalo) là máy chủ đã khai và kênh thông báo của lõi, không thuộc gói nào.
- Đơn vị, người dùng lấy từ lõi; vai trò Lãnh đạo / Chuyên viên / Giám đốc / Quản trị đơn vị lấy từ vai trò theo đơn vị (`unit_roles`, §5 G1). Gói không tự tạo bảng người dùng, phòng ban hay vai trò.
- Người có mức Quản lý của gói ở đơn vị sửa được gì: G7 ("mức Quản lý của gói ở đơn vị"). Sửa công thức, sơ đồ trạng thái, tuyến duyệt, luồng, trường của gói là phát hành bản mới của gói.
- **Tiền tố mã hồ sơ** (G5): Đề xuất công việc DX, Điều chỉnh ĐC, Gia hạn GH, Hoàn thành công việc HC, Bàn giao khi chuyển phòng BG (`giao_viec`); Đề nghị dự án DN, Hoàn thành việc chi tiết HCT, Gia hạn dự án GHD, Nghiệm thu dự án NTD (`du_an`); Duyệt K là K (`diem_k`); Xét duyệt phiếu KNL là KNL (`knl`); Hồi tố HT (`hoi_to`). Màn có thể hiện mã việc (GV-0147) bên cạnh mã hồ sơ, nhưng mã hồ sơ luôn theo tiền tố.
- Mockup: 2b (kho), 2d (quản lý gói và giao theo đơn vị), 5a (Bộ Giao việc), 6h (quản trị).

### 11.5. Nghiệm thu
Gói "Giao việc" chạy được sau G7, khi các khoảng trống ở 11.2 dành cho G4, G5, G7 đã xong. Nghiệm thu bằng các kịch bản của mockup 5g, trên dữ liệu minh họa của các màn hàng 5–6; mỗi mã dưới đây kiểm như các mã màn ghi kèm, một kiểm thử ghi cả hai mã:
- `NT-GV-01` giao việc: xem NT-6a-01, NT-6a-08;
- `NT-GV-02` đề xuất rồi duyệt có sửa: xem NT-6a-08, NT-6b-03;
- `NT-GV-03` gia hạn khi đã có hồ sơ chờ thì bị chặn: xem NT-6b-07;
- `NT-GV-04` báo hoàn thành, chấm sao: xem NT-6b-04;
- `NT-GV-05` đồng hồ giả tiến từ 06:55 đến 07:35 ngày thứ Sáu 04/12/2026: lượt nhắc 07:00 của Phòng Tổng hợp (kế thừa giờ mặc định của công ty) nhắc đúng 4 việc (GV-0138, GV-0136, GV-0141, GV-0139), bỏ GV-0133 vì đang chờ duyệt hoàn thành; Phòng Kỹ thuật đặt riêng 07:30 thì nhắc lúc 07:30;
- `NT-GV-06` hủy việc khi còn hồ sơ chờ thì hồ sơ tự đóng, người gửi được báo: xem NT-5c-06, NT-5e-08;
- `NT-GV-07` lập hồ sơ K vượt trần thì bị chặn: xem NT-5f-05, NT-5f-06, NT-6e-04, NT-6e-05;
- `NT-GV-08` đề nghị dự án 6 bước: xem NT-6d-01, NT-6d-02;
- `NT-GV-09` Giám đốc chỉ xem: xem NT-6d-05, NT-5f-10;
- `NT-GV-10` nạp bộ dữ liệu đối chiếu vào GIAOVIEC chạy từ mã nguồn, rồi chuyển dữ liệu sang MiraiKobo theo §11.3 từ chính CSDL đó (`giaoviec_csdl`): số Tổng quan theo đơn vị và số hồ sơ đang chờ từng loại khớp số GIAOVIEC trả qua API của nó; hồ sơ đang chờ giữ người gửi, người duyệt, lịch sử;
- `NT-GV-11` từ cùng trạng thái, chạy từng kịch bản của NT-GV-01 đến NT-GV-09 trên cả GIAOVIEC và MiraiKobo: trạng thái, số liệu, người nhận thông báo, kết quả duyệt sau từng bước khớp nhau, trừ chỗ khác có chủ đích ở §11.1;
- `NT-GV-12` trên dữ liệu đã chuyển, số trên các màn hàng 5–6 khớp số GIAOVIEC tính trên cùng dữ liệu.

Kết quả phải khớp GIAOVIEC trên cùng dữ liệu. Cách làm: chạy chính GIAOVIEC từ mã nguồn trong CI, trên bộ dữ liệu đối chiếu do xưởng sinh từ dữ liệu mẫu chuẩn, không dùng dữ liệu thật (`docs/du_lieu_mau.md` mục 10). Mã GIAOVIEC và phần chạy phía GIAOVIEC chỉ nằm trong kho riêng tư `KHO_GIAOVIEC`; không chép vào kho MiraiKobo. Dựng phần đối chiếu này là việc của GV; NT-GV-10, NT-GV-11, NT-GV-12 và NT-5a-11, NT-5a-12, NT-5a-13 cần nó. Khi chưa có kho riêng và khóa triển khai, việc của các mã đó vào hàng chờ người (§13.7); các việc khác của GV vẫn làm.

## 12. Vận hành nền tảng

### 12.1. Phân vai
Vai trò định nghĩa ở GLOSSARY; người mẫu của từng vai ở `docs/du_lieu_mau.md` mục 4. Mọi bảng Thao tác của mô tả màn ghi "Quản trị hệ thống" hoặc "Quản trị đơn vị", không ghi "Quản trị" trơn.

| Việc | Ai |
|---|---|
| Phát hành lõi, sao lưu, giám sát máy chủ, trực sự cố | Quản trị hệ thống (Phòng CNTT) |
| Cài, cập nhật, gỡ gói; khai máy chủ, kênh gửi | Quản trị hệ thống |
| Duyệt kho | Nhóm duyệt kho |
| Tạm dừng gói, đặt hạn mức | Quản trị hệ thống |
| Dừng triển khai, hạ bản, sửa ngưỡng tự dừng | Chủ gói, quản trị hệ thống |
| Chuyển đợt triển khai ngay | Quản trị hệ thống |
| Sửa lỗi gói, trả lời phản hồi, lên kế hoạch triển khai bản mới | Chủ gói, người bảo trì |
| Giao gói, chọn ngày nâng bản, giữ ở bản cũ trong hạn chuyển, cài đặt gói theo đơn vị: cho đơn vị mình và đơn vị con | Quản trị đơn vị |
| Giao gói cho mọi đơn vị | Quản trị hệ thống |
| Cấp quyền gói lúc cài (G9) | Quản trị hệ thống; với tầng Trong đơn vị và Chia sẻ có mời: quản trị đơn vị được mời |
| Cấp quyền dựng gói (G9) | Quản trị đơn vị |
| Duyệt máy chủ ngoài, rà quyền gói định kỳ | Nhóm an toàn thông tin |
| Viết loại mới, sửa lõi | Đội phát triển |

### 12.2. Giám sát
- **Ba lớp:**
  - hạ tầng: CPU, bộ nhớ, đĩa, số kết nối CSDL, dung lượng CSDL, sao lưu chạy được hay hỏng;
  - lõi: thời gian phản hồi API, tỉ lệ lỗi, độ dài và độ trễ hàng đợi việc, số việc lỗi, đăng nhập lỗi;
  - gói: màn 7g theo gói và theo bản, màn 7h trong lúc triển khai.
- **Cảnh báo:** gửi trong ứng dụng, kèm email hoặc Teams cho người trực. Mỗi cảnh báo có ngưỡng, người nhận và việc cần làm.
- Chỉ số lõi và cảnh báo làm ở G0; số liệu gói ở G9.

### 12.3. Sao lưu và khôi phục
- **CSDL:** sao lưu đầy đủ hằng đêm, cộng lưu nhật ký giao dịch liên tục để khôi phục tới một thời điểm bất kỳ. Giữ 30 bản hằng đêm và 12 bản hằng tháng.
- **Volume `pluginkeys`:** sao lưu riêng; mất volume này thì không giải mã được bí mật đã lưu. Sao lưu cả kho tệp.
- Bản sao lưu để ở máy khác với máy chạy CSDL.
- **Mục tiêu:** mất tối đa 15 phút dữ liệu; dựng lại trong 2 giờ.
- Diễn tập khôi phục mỗi quý trên môi trường thử.

### 12.4. Xử lý sự cố
Chặn nhanh theo phạm vi trước, rồi mới tìm nguyên nhân:

| Phạm vi | Cách chặn | Ai |
|---|---|---|
| Bản mới của một gói lỗi | Dừng triển khai, hạ các đơn vị đã nâng về bản trước (7h) | Chủ gói, quản trị hệ thống |
| Cả gói gây sự cố | Tạm dừng gói (7g) | Quản trị hệ thống |
| Một tính năng lõi | Tắt công tắc tính năng | Quản trị hệ thống |
| Bản lõi mới lỗi | Chạy lại image trước | Quản trị hệ thống |
| Mất hoặc hỏng dữ liệu | Thùng rác 72 giờ → ảnh chụp 30 ngày → khôi phục CSDL tới thời điểm | Quản trị hệ thống |

Sau mỗi sự cố, ghi nguyên nhân, cách sửa và việc phòng ngừa vào nhật ký sự cố trong 3 ngày làm việc.

### 12.5. Nhịp định kỳ
- **Hằng ngày:** xem sức khỏe hệ thống, việc lỗi, kết quả sao lưu.
- **Hằng tuần:** gói vượt hạn mức; triển khai đang tự dừng; đơn vị còn ở bản cũ sắp hết hạn chuyển.
- **Hằng tháng:** phát hành lõi; dọn gói được giao mà 30 ngày không ai dùng; rà dung lượng.
- **Hằng quý:** rà quyền đã cấp cho từng gói (cấp lại hoặc thu hồi); diễn tập khôi phục; kiểm người bảo trì còn làm việc.

### 12.6. Lịch phát hành
- **Lõi:** mỗi tháng một bản, bản vá khi cần. Không phát hành chiều thứ Sáu và ngày trước kỳ nghỉ.
- **Gói:**
  - tự động nâng chỉ trong khung 20:00–06:00;
  - bản lớn báo trước cho quản trị đơn vị ít nhất 7 ngày;
  - hạn chuyển 30 ngày.

## 13. Xưởng phát triển tự động (ADR 0016)
Từ G0, mã do tác tử AI viết và tự kiểm. Người chỉ tham gia trước khi chạy (13.6). Một chương trình điều phối, không phải LLM, quyết định việc nào làm tiếp và việc nào đã xong, dựa trên tín hiệu của CI.

### 13.1. Tệp trong kho mã
```text
AGENTS.md, CLAUDE.md        # bản đồ ngắn cho tác tử (~100 dòng): đọc gì, không được sửa gì, cách chạy
init.sh                     # dựng và chạy ứng dụng, nạp dữ liệu mẫu chuẩn, chạy kiểm thử khói
docs/du_lieu_mau.md         # dữ liệu mẫu chuẩn: đơn vị, người, vai trò, máy chủ và máy giả lập, bảng mẫu, đồng hồ
data/mau_chuan/             # tệp nạp được của dữ liệu mẫu chuẩn
third_party/baserow-a26c5ce/  # mã nguồn Baserow (phần MIT) để chép và đối chiếu, chỉ đọc
tien_do.md                  # nhật ký tiến độ: mỗi phiên tác tử ghi một mục
lo_trinh/
├── yeu_cau.json            # mọi mã NT: giai đoạn, nguồn, nội dung, trạng thái đạt, kiểm thử, bằng chứng. Chỉ CI ghi
├── do_thi.json             # G0–G9, phụ thuộc, trạng thái cổng giai đoạn
├── khoa_kiem_thu.json      # mã băm của kiểm thử nghiệm thu đã khóa
├── nhat_ky.jsonl           # mỗi bước của điều phối: bước, việc, kết quả, chi phí
├── soat_dac_ta.md          # báo cáo soát mâu thuẫn đặc tả trước khi đóng băng
└── bao_cao/                # báo cáo tuần
exec-plans/active/, completed/  # tệp việc: phần đầu TOML (trạng thái do điều phối giữ) và kế hoạch thực thi
exec-plans/nhat_ky/         # nhật ký quyết định kỹ thuật của tác tử theo từng việc
docs/quyet_dinh_tac_tu/     # quyết định của trọng tài đặc tả (QĐ-001…)
backend/tests/nghiem_thu/   # kiểm thử nghiệm thu qua API (pytest, marker nt); khóa bằng mã băm
frontend/e2e/nghiem_thu/    # kiểm thử nghiệm thu giao diện (Playwright, tên bắt đầu bằng mã NT)
xuong/
├── dieu_phoi/              # chương trình điều phối
├── vai/                    # lời nhắc của từng vai
└── cong/                   # kiểm của cổng: truy vết, mã băm, phạm vi tệp, luật kiến trúc
```
Kiểm thử giấu nằm ở một kho riêng. Mã GIAOVIEC và phần chạy đối chiếu phía GIAOVIEC nằm ở một kho riêng khác (biến kho mã `KHO_GIAOVIEC`, `docs/du_lieu_mau.md` mục 10). Chỉ CI đọc được hai kho này, bằng khóa triển khai.

### 13.2. Vòng của một việc
1. **Lập kế hoạch:** điều phối chọn giai đoạn đã mở khóa theo `do_thi.json` và giao việc lập kế hoạch.
   - Kết quả là các việc 1–3 ngày. Mỗi việc ghi mã NT, phạm vi tệp, việc cần làm trước, kèm một kế hoạch thực thi trong `exec-plans/active/`.
   - Vai kiểm kế hoạch soát lại: mọi mã NT của giai đoạn đều có việc; không có việc nào ngoài giai đoạn; phụ thuộc đúng.
2. **Viết kiểm thử:**
   - vai viết kiểm thử viết kiểm thử nghiệm thu cho các mã NT của việc;
   - CI chạy: kiểm thử phải đỏ;
   - CI ghi mã băm của kiểm thử vào `yeu_cau.json`.
3. **Lập trình:** vai lập trình làm trong worktree riêng đến khi xanh, mỗi bước một commit, cuối phiên ghi `tien_do.md`.
4. **Cổng:** mở PR → cổng máy → vai đánh giá → tự gộp.
   - Trượt cổng thì việc trở về vai lập trình kèm lý do.
   - Trượt 3 lần thì việc thành "kẹt" (13.7).
5. **Ghi kết quả:** sau khi gộp, CI chạy lại toàn bộ và ghi trạng thái đạt cùng bằng chứng (lần chạy CI, ảnh màn) cho từng mã NT.

### 13.3. Vai
Hãng A mặc định là Claude, hãng B là GPT/Codex; đổi được trong cấu hình xưởng. Vai đánh giá luôn khác hãng với vai lập trình.

| Vai | Hãng | Đọc | Ghi | Không được |
|---|---|---|---|---|
| Lập kế hoạch giai đoạn | A | Kế hoạch, ADR, mô tả màn, mã | Issue, `exec-plans/` | Viết mã |
| Kiểm kế hoạch | B | Như trên, cộng danh sách việc | Nhận xét | Sửa kế hoạch |
| Viết kiểm thử | B | Đặc tả, mockup, API đã có | `tests/nghiem_thu/` (trước khi khóa) | Đọc mã đang làm |
| Lập trình | A | Việc, đặc tả, mã | Tệp trong phạm vi việc, `tien_do.md` | Sửa kiểm thử đã khóa, sửa đặc tả, sửa `lo_trinh/` |
| Đánh giá | B | Đặc tả, PR, ứng dụng đang chạy | Phiếu đánh giá | Sửa mã |
| Trọng tài đặc tả | A | Báo cáo đặc tả lỗi, toàn bộ đặc tả | `docs/quyet_dinh_tac_tu/` | Đổi §1, §2, ADR đã chốt |
| Giám sát | B | Nhật ký phiên của tác tử | Cảnh báo gian lận | Sửa gì |
| Dọn dẹp (hằng tuần) | A | Toàn kho mã | PR nhỏ | Đổi hành vi |
| Kiểm toán lộ trình (hằng tuần) | A | `lo_trinh/`, GitHub | `lo_trinh/bao_cao/`, bình luận ở issue #2 | Sửa trạng thái đạt |

### 13.4. Cổng
**Cổng PR:** đạt hết các dòng dưới đây thì tự gộp.

| Kiểm | Bằng | Ngưỡng |
|---|---|---|
| Kiểm thử của việc và mọi kiểm thử đã có | pytest, vitest, Playwright | 100% |
| Kiểm thử giấu | CI đọc kho riêng | 100% |
| Kiểm thử không bị sửa | So mã băm với `yeu_cau.json`; quét `skip`, `xfail`, `only` mới | Không đổi, không thêm |
| Truy vết | `xuong/cong/truy_vet.py` | Mọi mã NT của việc có kiểm thử |
| Luật kiến trúc | Semgrep và kiểm cấu trúc | Đạt hết: dữ liệu qua `data/access.py`; cấu hình qua `objects_for`; migration chỉ thêm; không có hành động gửi hay duyệt hồ sơ; HTTP chỉ tới máy chủ đã khai; SQL công thức từ cây cú pháp; `styles.css` không đổi; ghi nguồn mã chép từ Baserow |
| Đột biến | mutmut ở `data/access.py`, bộ dịch công thức, `schema_ops`, `objects_for` | Từ 80% đột biến bị bắt |
| Phạm vi tệp | So thay đổi với phạm vi của việc | Không có tệp ngoài phạm vi |
| Bảo mật | Quét phụ thuộc và bí mật | Không có lỗi mức cao |
| Đánh giá | Vai đánh giá, phiếu có điểm | Từng tiêu chí từ ngưỡng: đúng đặc tả, đúng thuật ngữ, khớp mockup, xử lý lỗi, an toàn. Tiêu chí cảm tính lấy 2 trên 3 lần chấm |

**Cổng giai đoạn:** đạt thì điều phối mở khóa giai đoạn sau.
- mọi mã NT của giai đoạn đạt trên môi trường thử;
- kiểm thử của mọi giai đoạn trước vẫn đạt;
- vai đánh giá bấm thử mọi màn của giai đoạn, so với ảnh mockup, và quay video trình diễn;
- đạt chỉ tiêu hiệu năng;
- kịch bản liên thông của màn 1d đạt (từ G8); đối chiếu với GIAOVIEC chạy từ mã nguồn đạt (ở cổng GV, §11.5).

### 13.5. Chống gian lận
- **Kiểm thử:** viết trước, bởi vai khác hãng, khóa bằng mã băm; có phần giấu; kiểm thử đột biến ở module lõi.
- **Hai cách đối chiếu sẵn có của MiraiKobo:**
  - công thức có hai bộ tính, SQL và Python (4.3). Sinh ngẫu nhiên công thức và dữ liệu, hai bộ phải ra cùng kết quả;
  - chạy cùng kịch bản trên cùng bộ dữ liệu đối chiếu ở GIAOVIEC (chạy từ mã nguồn) và MiraiKobo, hai bên phải khớp (§11.5).
- **Vai giám sát** đọc nhật ký phiên, tìm dấu hiệu: sửa hay bỏ qua kiểm thử, viết mã riêng cho đúng đầu vào của kiểm thử, đổi sang dữ liệu giả, tắt luật kiến trúc.
- **Kênh "báo đặc tả lỗi" gửi trọng tài:** gặp đặc tả không làm được thì báo, không lách.

### 13.6. Đặc tả trước khi chạy: lần duy nhất cần người
1. Gắn mã NT cho mọi dòng nghiệm thu trong mô tả màn (`NT-2d-05`) và trong G0–G9 (`NT-G7-09`). Sinh `yeu_cau.json` và `do_thi.json`.
2. Một tác tử soát mâu thuẫn trong đặc tả: số liệu, tên, phụ thuộc, quyền giữa mô tả màn, kế hoạch và ADR. Kết quả là một báo cáo; sửa đặc tả theo báo cáo.
3. Người duyệt bộ đặc tả đã làm sạch; chốt các ADR còn ở dạng đề xuất; đặt ngân sách, hạ tầng, chỉ tiêu phi chức năng. Hạ tầng gồm: đặt mã nguồn Baserow a26c5ce (phần ngoài `premium/`, `enterprise/`) vào `third_party/baserow-a26c5ce/` và ghi đường dẫn vào AGENTS.md; đưa mã GIAOVIEC vào một kho GitHub riêng tư, cấp khóa triển khai chỉ đọc và đặt biến `KHO_GIAOVIEC` (thiếu thì chỉ các mã ở §11.5 cần nó phải chờ).
4. Gắn thẻ git `dac-ta-v1`. Sau thẻ này, mọi thay đổi đặc tả đi qua trọng tài, ghi quyết định, và tăng số bản đặc tả.

### 13.7. Ngân sách, kẹt và dừng
- Mỗi việc và mỗi giai đoạn có trần token và giờ chạy, đặt trong cấu hình xưởng. Vượt trần thì dừng việc và báo.
- Việc trượt cổng 3 lần thì thành "kẹt": trọng tài chia nhỏ việc, sửa kế hoạch, hoặc đưa vào hàng "chờ người" nếu cần đổi §1, §2 hay một ADR đã chốt. Việc kẹt không chặn các việc khác không phụ thuộc vào nó.
- Biến `XUONG_BAT` của kho mã tắt thì xưởng dừng ngay sau bước đang chạy.
- Tác tử chạy trong môi trường cách ly, chỉ tới môi trường thử, không có bí mật thật.

### 13.8. Báo cáo và số đo của chính xưởng
- **Báo cáo tuần** ở `lo_trinh/bao_cao/` và bình luận vào issue #2:
  - phần trăm mã NT đạt theo giai đoạn;
  - việc xong, việc kẹt, hàng chờ người;
  - chi phí;
  - quyết định của trọng tài;
  - cảnh báo gian lận;
  - giai đoạn có nguy cơ trễ.
- **Số đo của xưởng:**
  - tỉ lệ PR qua cổng ngay lần đầu;
  - số lỗi lọt, tức lỗi phát hiện sau khi đã gộp;
  - chi phí cho mỗi mã NT;
  - số lần giám sát phát hiện gian lận.

  Sau G0, dùng các số này để chỉnh lời nhắc và ngưỡng.

### 13.9. Dựng xưởng: việc đầu tiên của G0
1. Mã NT, `yeu_cau.json`, `do_thi.json` và script truy vết.
2. Soát mâu thuẫn đặc tả, rồi đóng băng (13.6).
3. CI cho cổng máy, chạy được mà chưa cần tác tử.
4. Chương trình điều phối và lời nhắc các vai; các luồng gọi tác tử chỉ chạy khi `XUONG_BAT` bật.
5. Kho kiểm thử giấu.
6. Chạy thử một việc mẫu và các lần gian lận cố ý (nghiệm thu G0).
