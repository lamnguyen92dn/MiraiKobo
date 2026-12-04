# Chuẩn khai báo plugin dữ liệu ngoài (phiên bản 1.0, 01/11/2026)

Ứng dụng TTHC đưa ra chuẩn; hệ thống ngoài (tự xây dựng hay mua ngoài) không phải sửa theo ứng dụng mà được **ánh xạ** về chuẩn khi khai báo plugin trên trang **Plugin** (vai trò quản trị). Thiết kế tổng thể: `docs/thiet_ke_plugin_rang_buoc.md`. Mẫu khai báo: `config/plugin_mau/`.

## 1. Yêu cầu tối thiểu với API của hệ thống ngoài

| # | Yêu cầu | Ghi chú |
|---|---|---|
| 1 | Có một điểm gọi HTTP (GET hoặc POST) trả **JSON** | Danh sách bản ghi nằm ở gốc hoặc ở một đường dẫn (ví dụ `data.items`, `result`) |
| 2 | Lọc được theo **một nhân viên** | Truyền bằng tham số hoặc thân yêu cầu; giá trị lấy từ mã nhân viên, email hoặc tên đăng nhập (chọn khi khai báo) |
| 3 | Lọc được theo **khoảng ngày** (từ ngày, đến ngày) | Không bắt buộc nhưng nên có; nếu không có, ứng dụng tự lọc |
| 4 | Mỗi bản ghi có đủ các **trường bắt buộc** của loại dữ liệu chuẩn (mục 2) | Tên trường tùy hệ thống; ánh xạ khi khai báo |
| 5 | Xác thực bằng **Bearer token** hoặc **khóa trong header** | Bí mật lưu trong **kho bí mật** trên trang Plugin (mã hóa khi lưu, không hiện lại; mục 8), hoặc ở biến môi trường máy chủ `TTHC_PLUGIN_SECRET_<TÊN>` |
| 6 | Thời gian phản hồi dưới 15 giây, dữ liệu dưới 1 MB, tối đa 500 bản ghi một lần gọi | Quá giới hạn → lưu ý "chưa kiểm tra được" |

Nếu thiếu một trong các yêu cầu 1, 2, 4 hoặc 5, nút **Kiểm tra kết nối** sẽ báo cụ thể (thiếu trường nào, giá trị nào chưa ánh xạ, lỗi xác thực…). Khi đó cần đề nghị đơn vị quản lý hệ thống ngoài bổ sung API theo bảng trên trước khi kích hoạt plugin.

## 2. Loại dữ liệu chuẩn

**Lịch công tác** (`lich_cong_tac`) — kỳ dùng để giao với khoảng nghỉ: Từ ngày → Đến ngày.

| Trường chuẩn | Kiểu | Bắt buộc |
|---|---|---|
| Mã lịch | văn bản | có |
| Nội dung công tác | văn bản | có |
| Địa điểm | văn bản | không |
| Từ ngày, Đến ngày | ngày (năm-tháng-ngày, ngày/tháng/năm hoặc ISO có giờ) | có |
| Trạng thái | liệt kê: Dự kiến, Đã lên lịch, Đã duyệt, Đã hủy | không |
| Người tham gia | danh sách mã định danh nhân viên | có |

**Công việc** (`cong_viec`) — kỳ: Ngày bắt đầu (không có thì dùng Hạn) → Hạn hoàn thành.

| Trường chuẩn | Kiểu | Bắt buộc |
|---|---|---|
| Mã công việc, Tên công việc | văn bản | có |
| Mức độ | liệt kê: Thường xuyên, Đột xuất, Quan trọng, Khẩn cấp | có |
| Ngày bắt đầu | ngày | không |
| Hạn hoàn thành | ngày | có |
| Trạng thái | liệt kê: Chưa bắt đầu, Đang thực hiện, Hoàn thành, Hủy | có |
| Người được giao | danh sách mã định danh nhân viên | có |

## 3. Ánh xạ

- **Ánh xạ trường**: mỗi trường chuẩn nhập tên trường bên hệ thống ngoài. Trường lồng dùng dấu chấm (`Owner.Code`); lấy một trường từ mảng dùng `[]` (`Members[].EmpCode`). Ví dụ: chuẩn cần "Tên", ServiceDesk có `FullName` → nhập `FullName`.
- **Ánh xạ giá trị** (trường liệt kê): giá trị bên ngoài → giá trị chuẩn, ví dụ `Critical` → Khẩn cấp, `High` → Quan trọng.
- **Trường bổ sung** (`extra_fields`): thông tin hệ thống ngoài có mà loại dữ liệu chuẩn chưa có (ví dụ Đơn vị chủ trì, Hình thức trực tiếp/trực tuyến). Mỗi trường gồm mã (chữ thường không dấu, không trùng trường chuẩn), tên hiển thị, kiểu (văn bản, ngày, liệt kê, danh sách) và, với kiểu liệt kê, danh sách giá trị chuẩn. Trường bổ sung được ánh xạ như trường chuẩn, không bắt buộc, không làm định danh; dùng được để lọc dữ kiện (kiểu văn bản, liệt kê) và được trả về cho trợ lý. Nếu mọi plugin cùng loại đều cần một trường bổ sung, nên đưa trường đó vào chuẩn.
- Giá trị chưa ánh xạ không bị bỏ qua âm thầm: bộ kiểm tra gắn lưu ý "dữ liệu chưa đầy đủ để kết luận".

## 4. Dữ kiện và quy tắc

- Dữ kiện = số bản ghi chuẩn giao với khoảng nghỉ, sau khi lọc (bằng / khác / thuộc / không thuộc) trên trường văn bản hoặc liệt kê.
- Quy tắc = so sánh dữ kiện với một số; ngoại lệ theo loại nghỉ và sự kiện việc riêng; mức **Lưu ý người duyệt** (không chặn gửi); thông điệp dùng biến `{so_luong}`, `{danh_sach}`, `{ten_plugin}`; nguồn là bộ cấu hình vận hành của ứng dụng.
- Không lấy được dữ liệu → lưu ý "chưa kiểm tra được"; không bao giờ coi là đạt.

## 4a. Nhiều plugin cho một chức năng

- **Đánh giá độc lập, cộng dồn lưu ý.** Mỗi plugin kiểm theo dữ kiện và quy tắc của chính nó; mã lưu ý gồm mã plugin nên không đè nhau. Mọi lưu ý ở mức Lưu ý người duyệt, không chặn gửi. Plugin nào không lấy được dữ liệu thì chỉ plugin đó báo "chưa kiểm tra được".
- **Gọi song song.** Các plugin gọi API được gọi đồng thời (tối đa 8 lời gọi cùng lúc), nên thời gian chờ xấp xỉ thời gian của plugin chậm nhất chứ không cộng dồn; plugin nguồn webhook đọc bản sao trong CSDL. Kết quả gọi API được lưu đệm 60 giây.
- **Gộp lưu ý trùng giữa các plugin cùng loại dữ liệu chuẩn.** Khi hai hệ thống cùng chứa một lịch/việc, bản ghi chỉ được liệt kê ở lưu ý của plugin có **thứ tự ưu tiên** cao hơn (`priority`, số nhỏ hơn; mặc định 100). Plugin còn lại không lặp lưu ý; lưu ý đã có được ghi thêm "Cũng ghi nhận trong: …". Nếu chỉ một phần bản ghi trùng, lưu ý của plugin sau chỉ liệt kê phần mới, kèm "và N mục đã nêu ở lưu ý trên". Cách đối chiếu (`dedupe`): mặc định là cùng nội dung và cùng thời gian; `{"mode": "fields", "fields": [...]}` để đối chiếu theo trường chọn (ví dụ mã liên thông, có thể là trường bổ sung); `{"mode": "off"}` để không gộp. Thiếu giá trị đối chiếu thì không gộp.
- **Quy tắc kết hợp** (trang Plugin → Quy tắc kết hợp nhiều plugin): điều kiện trên dữ kiện của ít nhất hai plugin, nối bằng "tất cả" (VÀ) hoặc "một trong" (HOẶC), ví dụ "trùng lịch công tác VÀ có việc quan trọng/khẩn cấp". Có ngoại lệ, mức, thông điệp (`{so_luong}`, `{danh_sach}`, `{ten_plugin}`) và vòng đời như plugin (lưu nháp → chạy thử → kích hoạt → tạm tắt / dùng lại phiên bản). Kích hoạt đòi mọi plugin được tham chiếu đang kích hoạt và phiên bản đang chạy có dữ kiện đó. Đánh giá theo logic ba trị: plugin chưa kích hoạt, không lấy được dữ liệu hoặc dữ liệu chưa đầy đủ làm điều kiện "không xác định"; nếu kết quả phụ thuộc vào điều kiện đó thì gắn lưu ý "chưa kiểm tra được quy tắc kết hợp", không bao giờ coi là đạt. Trang plugin cảnh báo khi tạm tắt plugin đang được quy tắc kết hợp dùng.

## 5. Vòng đời

Lưu nháp → Kiểm tra kết nối → Chạy thử quy tắc (trên các hồ sơ đang xử lý, không ghi gì) → Kích hoạt (bắt buộc đã chạy thử đúng bản khai báo này) → Tạm tắt / Dùng lại phiên bản cũ. Mọi bước ghi nhật ký kiểm toán; kích hoạt tạo phiên bản catalog mới để trợ lý thấy thao tác đọc của plugin.

## 5a. Khai báo từng bước (02/11/2026)

Trang khai báo mặc định ở chế độ **Từng bước**; chế độ **Chi tiết** (sáu phần như trên) vẫn giữ cho tùy chọn hiếm. Hai chế độ dùng chung một biểu mẫu nên chuyển qua lại không mất dữ liệu, và mở một khai báo có sẵn không làm đổi khai báo.
1. Hệ thống ngoài: tên (mã sinh từ tên), loại dữ liệu, cách nhận dữ liệu (ứng dụng hỏi qua API hoặc hệ thống ngoài gửi webhook), trường nhận biết nhân viên.
2. Kết nối và dữ liệu mẫu: máy chủ, đường dẫn, GET/POST, khóa truy cập (chọn hoặc thêm ngay vào kho bí mật), tên ba tham số chuẩn (nhân viên, từ ngày, đến ngày). Nút **Lấy dữ liệu mẫu** gọi `POST /api/admin/plugins/probe` với khai báo đang soạn (chưa cần lưu, chưa cần ánh xạ): máy chủ tự tìm danh sách bản ghi, liệt kê trường (kể cả `A.B`, `A[].B`) kèm giá trị ví dụ và gợi ý ghép theo tên, kiểu dữ liệu, giá trị định danh của nhân viên dùng để lấy mẫu. Với nguồn webhook, dán một sự kiện mẫu (JSON) thay cho lời gọi. Vẫn chỉ gọi máy chủ trong danh sách được phép; không ghi gì vào hồ sơ; ghi nhật ký `PLUGIN_PROBED`.
3. Ghép trường: chọn trường bên ngoài từ danh sách tìm được (hoặc nhập tay), ghép giá trị liệt kê đã thấy trong mẫu; trường khác trong mẫu thêm được làm trường bổ sung bằng một nút.
4. Quy tắc và trợ lý: mỗi quy tắc là một câu “Khi kiểm tra <thủ tục>, nếu người nộp có từ N <loại dữ liệu> trở lên trùng <khoảng thời gian> (chỉ tính bản ghi thỏa điều kiện lọc) thì <mức kết quả>, không áp dụng khi …”; dữ kiện tương ứng được tạo và đặt mã tự động.

Các tùy chọn chỉ có ở chế độ chi tiết: thứ tự ưu tiên, đối chiếu trùng, thời gian chờ, tham số tùy chỉnh, độ lệch thời gian và loại sự kiện của webhook, sửa/xóa trường bổ sung, phép so sánh khác “từ N trở lên”, dữ kiện dùng chung cho nhiều quy tắc.

## 5b. Khai báo qua Trợ lý hành chính (02/11/2026)

Không còn khung trợ lý khai báo riêng trên trang Plugin: quản trị nhờ thẳng **Trợ lý hành chính** (khung trợ lý bên phải, mọi trang), có thể đính kèm tài liệu API (PDF, Markdown, JSON…). Trang Plugin là màn hình của module `plugin_admin` trong catalog (quyền `plugins.manage`), như mọi module khác.
- `plugin_admin.list` (đọc), `plugin_admin.propose_plugin` / `plugin_admin.propose_combined` (lập nháp): máy chủ gửi lịch sử hội thoại, tệp đính kèm và biểu mẫu đang mở (kể cả phần chưa lưu, qua `ui_context.plugin_editor`) cho bộ soạn đề xuất `plugins/assist.py`, kiểm tra bằng bộ xác thực khai báo, tự sửa trong ngân sách 24 giây (công cụ của trợ lý bị ngắt sau 30 giây), gỡ giá trị trông như bí mật, rồi **lưu bản nháp** và trả tóm tắt đúng nội dung đã lưu (`declaration_summary`).
- `plugin_admin.open_editor` (giao diện): mở trang Plugin tại khai báo vừa lưu (đường dẫn con do máy chủ dựng từ mã có trong CSDL); trang tải lại bản đã lưu và báo "Trợ lý hành chính đã lưu bản nháp này".
- `plugin_admin.activate` là `human_only`: chạy thử và kích hoạt do quản trị bấm. Bản nháp không ảnh hưởng phiên bản đang chạy (máy chủ áp dụng `plugin_versions` đã kích hoạt).

## 6. Nhận dữ liệu chủ động qua webhook (Standard Webhooks)

Khi hệ thống ngoài có khả năng chủ động gửi dữ liệu, plugin bật **Nhận dữ liệu chủ động (webhook)**. Ứng dụng nhận theo đặc tả mở Standard Webhooks (standardwebhooks.com).

**Bên gửi cần làm:**
- Gửi `POST` tới địa chỉ nhận hiển thị trên trang Plugin (`/api/webhooks/plugins/<mã plugin>`), thân JSON dạng `{"type": "<loại sự kiện>", "timestamp": "<ISO 8601>", "data": {…bản ghi…}}` (`data` là một bản ghi hoặc danh sách; đường dẫn khai báo được).
- Ký mỗi sự kiện: header `webhook-id` (mã duy nhất, giữ nguyên khi gửi lại), `webhook-timestamp` (giây Unix), `webhook-signature` = `v1,` + base64(HMAC-SHA256(khóa, `webhook-id` + `.` + `webhook-timestamp` + `.` + thân thô)). Khóa dạng `whsec_<base64>` do quản trị TTHC **tạo trên trang Plugin** (mục Webhook → Khóa ký) và trao cho bên gửi qua kênh an toàn; khóa chỉ hiển thị một lần lúc tạo. Mỗi khóa có hiệu lực từ – đến hoặc vô thời hạn, thu hồi được; nhiều khóa có thể cùng hiệu lực để **xoay khóa** không gián đoạn (tạo khóa mới → bên gửi chuyển sang → thu hồi khóa cũ). Trong lúc chuyển, bên gửi có thể gửi nhiều chữ ký cách nhau bởi dấu cách.
- Gửi lại (có giãn cách) khi không nhận được mã 2xx.
- Gửi loại sự kiện xóa (khai báo được, ví dụ `trip.deleted`) khi bản ghi bị xóa; bản ghi hủy có thể gửi như cập nhật với trạng thái hủy.

**Ứng dụng làm:** kiểm chữ ký trên thân thô với mọi khóa còn hiệu lực của plugin (so sánh thời gian hằng; khóa lưu mã hóa AES-256-GCM, ghi lần dùng gần nhất); từ chối sự kiện lệch quá độ lệch cho phép (mặc định 300 giây) để chống phát lại; bỏ trùng theo `webhook-id`; ánh xạ bằng cùng bảng ánh xạ trường và giá trị của plugin; bỏ qua sự kiện cũ hơn bản đã lưu; ghi nhật ký sự kiện; làm mới lưu ý của các hồ sơ nghỉ đang xử lý của nhân viên bị ảnh hưởng. Dữ liệu sai do bên gửi vẫn trả 2xx (để không gửi lại vô hạn) và hiện ở nhật ký sự kiện cho quản trị.

**Nguồn dữ liệu:** chọn *Gọi API* (mặc định; webhook nếu bật chỉ để làm mới lưu ý) hoặc *Webhook* (kiểm tra dùng bản sao nhận qua webhook; điểm gọi API nếu có dùng để **đối soát** — kéo lại dữ liệu phòng khi webhook bị mất, chạy bằng nút trên trang Plugin).

Mẫu: `config/plugin_mau/lich_cong_tac_webhook.json`.

## 8. Mở rộng (01/11/2026)

**Loại dữ liệu chuẩn do quản trị tạo** (thẻ Loại dữ liệu chuẩn). Mỗi loại gồm các trường (mã, tên, kiểu văn bản/ngày/liệt kê/danh sách, bắt buộc, giá trị chuẩn nếu liệt kê), đúng một trường danh sách định danh nhân viên (bắt buộc), trường mã bản ghi (văn bản, bắt buộc; dùng nhận diện bản ghi khi cập nhật/xóa qua webhook), trường tiêu đề (hiện trong lưu ý và câu trả lời của trợ lý) và kỳ từ ngày → đến ngày (có thể khai báo trường thay thế khi thiếu ngày bắt đầu). Loại đang được plugin dùng chỉ sửa theo hướng thêm: thêm trường không bắt buộc, thêm giá trị liệt kê, sửa tên/mô tả, bỏ bắt buộc; không xóa trường, đổi kiểu, đổi trường định danh/mã/tiêu đề/kỳ. Loại có sẵn và loại đang dùng không xóa được.

**Áp dụng cho mọi thủ tục.** Quy tắc plugin chọn thủ tục áp dụng trong danh sách lấy từ sổ đăng ký thủ tục của ứng dụng (hiện có Nghỉ phép và Đề nghị quyền truy cập; không gồm chức năng quản trị). Mỗi thủ tục quy định:
- khoảng thời gian giao với dữ liệu ngoài: Nghỉ phép là khoảng nghỉ; Đề nghị quyền là từ hôm nay tới hết thời hạn quyền (thu hồi hoặc không thời hạn: hôm nay);
- người cần kiểm tra: chủ hồ sơ; người hưởng quyền với Đề nghị quyền;
- các trường làm ngoại lệ: Nghỉ phép là loại nghỉ, trường hợp nghỉ việc riêng; Đề nghị quyền là thao tác, hệ thống, mức nhạy cảm.

Ngoại lệ ghi dạng `{"<trường>": [giá trị]}`, ví dụ `{"leave_type": ["SICK"]}`. Khóa cũ `leave_types`/`personal_events` vẫn được nhận.

**Mức kết quả**: Không hợp lệ, Cần bổ sung thông tin, Cần chuyên viên xem xét (ba mức chặn gửi, và chặn cả khi duyệt vì hồ sơ được kiểm tra lại lúc duyệt) và Lưu ý người duyệt (không chặn). **Khi không kiểm tra được** (`on_unchecked`): `review` = chặn ở mức Cần chuyên viên xem xét, `attention` = chỉ lưu ý; mặc định `review` cho quy tắc mức chặn, `attention` cho quy tắc lưu ý. Khi dữ liệu ngoài đổi qua webhook, hồ sơ nháp của người liên quan được kiểm tra lại đầy đủ (có thể đổi mức sẵn sàng); hồ sơ đã gửi chỉ cập nhật phần kết quả của plugin.

**Kho bí mật** (thẻ Bí mật kết nối): tên (CHỮ_HOA), nhãn, giá trị. Giá trị mã hóa AES-256-GCM bằng khóa chủ của máy chủ (cùng khóa chủ với khóa ký webhook), không bao giờ trả lại; danh sách chỉ có dấu vân tay, plugin đang dùng, lần dùng gần nhất. Plugin tham chiếu bằng `connection.auth.secret_ref`. Thay giá trị có hiệu lực từ lần gọi kế tiếp. Bí mật đang được plugin tham chiếu không xóa được.

**Chức năng mới dùng được plugin mà không sửa mã plugin.** Module nghiệp vụ đăng ký thủ tục với sổ đăng ký (`domain/procedures.register`) kèm `PluginHooks`, gồm:
- `period_label`;
- `period(dữ liệu, ngày nghiệp vụ)`: trả khoảng giao với dữ liệu ngoài, `None` nếu chưa đủ dữ liệu;
- `subject(dữ liệu, chủ hồ sơ)`: trả người cần kiểm tra;
- `fields(conn)`: các trường ngoại lệ kèm danh mục giá trị;
- `values(dữ liệu, computed)`: giá trị của các trường đó trên hồ sơ.

Khi đó sổ đăng ký tự bọc bộ kiểm tra của thủ tục bằng bước plugin (`plugins/step.apply`): gộp kết quả và hạ mức sẵn sàng theo kết quả chặn. Thủ tục tự xuất hiện trong trang Plugin, quy tắc kết hợp và bộ soạn đề xuất của Trợ lý hành chính; chạy thử, làm mới qua webhook cũng tự áp dụng. Ví dụ ở `domain/plugin_hooks.py`.
