# Thiết kế: plugin dữ liệu ngoài và quy tắc ràng buộc liên module (01/11/2026)

Mục tiêu: cắm plugin **Lịch công tác** và **Công việc** (dữ liệu nằm ở hệ thống có sẵn khác) bằng giao diện khai báo; mỗi plugin kèm bộ quy tắc của nó; sau một lần mở rộng lõi, thêm plugin và quy tắc mới **không sửa mã**.

## 1. Quyết định nghiệp vụ đã chốt (01/11/2026)

| # | Nội dung | Quyết định |
|---|---|---|
| 1 | Mức xử lý | Không chặn cứng. Hồ sơ vẫn lập và gửi được; người nộp và người duyệt cùng thấy lưu ý kèm danh sách lịch/việc bị trùng; người duyệt quyết định |
| 2 | Căn cứ | Không thuộc Nội quy 6395; là quy ước vận hành của đơn vị, ghi nguồn là bộ cấu hình vận hành của ứng dụng |
| 3 | Nguồn dữ liệu | Hệ thống có sẵn khác (ứng dụng chỉ đọc qua kết nối) |
| 4 | Ngoại lệ | Nghỉ ốm; nghỉ việc riêng hưởng lương do vợ sinh con, người thân trực hệ mất, ông bà hoặc anh chị em mất. Danh sách ngoại lệ khai báo được trên giao diện theo từng quy tắc |
| 5 | Quyền riêng tư | Tác tử và người nộp đơn được thấy chi tiết lịch công tác, công việc |
| 6 | Giao diện | Có trang khai báo plugin và các quy tắc đi kèm |

Bổ sung (01/11/2026, lượt trao đổi thứ hai):

| # | Nội dung | Quyết định |
|---|---|---|
| 7 | Định danh nhân viên | Khai báo trong từng plugin (mã nhân viên, email hoặc tên đăng nhập) |
| 8 | Chuẩn và ánh xạ | Ứng dụng đưa ra chuẩn (`docs/chuan_plugin.md`); hệ thống ngoài được ánh xạ trường và giá trị khi khai báo; API thiếu thì báo lại để bổ sung |
| 9 | Việc trong khoảng nghỉ | Khoảng thực hiện [bắt đầu, hạn] giao với khoảng nghỉ |
| 10 | Trạng thái lịch công tác được tính | Toàn bộ (dự kiến, đã lên lịch, đã duyệt); lịch đã hủy không tính |
| 11 | Vai trò | Quản trị khai báo, kiểm tra và kích hoạt; bắt buộc chạy thử đúng bản khai báo trước khi kích hoạt; mọi bước ghi nhật ký |
| 12 | Webhook | Làm sau khi xong plugin dạng gọi API |

## 2. Hiện trạng mã và khoảng trống

- Thêm module (thao tác cho tác tử) đã khai báo được, không sửa lõi (module thử đặt phòng họp).
- Bộ kiểm tra nghỉ phép (`domain/leave_gate.py`) gọi từng loại quy tắc bằng mã (`rs.by_kind("no_overlap")`…); bộ quy tắc chỉ cấp tham số.
- Bộ thông dịch điều kiện (`domain/rules_engine.py`) chỉ cho 8 trường cố định (`ALLOWED_FIELDS`), không đọc dữ liệu module khác.
- Mức `NEEDS_REVIEW` **chặn** gửi theo luồng thường (`leave_gate.py` dòng 149–150; `ui_commands.OPENABLE`). Không có mức "lưu ý không chặn".
- Kết nối HTTP nội bộ (`capabilities/adapters.py`, `internal_http`) đòi dịch vụ đích nói đúng hợp đồng của ứng dụng (`POST /operations/{handler}`); địa chỉ dịch vụ lấy từ biến môi trường.

## 3. Mở rộng lõi (làm một lần)

### 3.1. Mức kết quả mới: Lưu ý người duyệt
- Thêm mức `APPROVER_ATTENTION` cho từng vấn đề (issue). Không nằm trong nhóm chặn: hồ sơ vẫn đạt Sẵn sàng gửi nếu không có lỗi khác.
- Lưu ý được lưu cùng kết quả kiểm tra; hiển thị ở biểu mẫu (người nộp), ở hàng đợi phê duyệt (người duyệt) và được tác tử nêu trong câu trả lời.
- Bộ kiểm tra chạy lại ở bước gửi và bước duyệt (đã có), nên người duyệt luôn thấy xung đột theo dữ liệu mới nhất.

### 3.2. Nguồn dữ liệu ngoài khai báo được
- **Kết nối** (người quản trị khai báo): tên, địa chỉ gốc, phương thức xác thực. Địa chỉ chỉ chọn trong danh sách máy chủ được phép do hạ tầng cấu hình (chống gọi tới địa chỉ tùy ý); bí mật xác thực tham chiếu theo tên biến môi trường, không nhập trên giao diện, không lưu DB.
- **Điểm lấy dữ liệu**: đường dẫn, tham số (mã nhân viên, từ ngày, đến ngày), thời gian chờ tối đa.
- **Ánh xạ trường**: từ JSON trả về sang lược đồ chuẩn của plugin. Ví dụ lịch công tác: mã, tiêu đề, địa điểm, bắt đầu, kết thúc, trạng thái, người tham gia. Công việc: mã, tiêu đề, mức (thường xuyên/đột xuất/quan trọng/khẩn cấp), bắt đầu, hạn, trạng thái, người được giao.
- **Ánh xạ danh tính**: trường định danh nhân viên phía hệ thống ngoài (mã nhân viên hoặc email) ↔ hồ sơ nhân sự của ứng dụng.
- Lõi có một bộ kết nối chung `declared_http` đọc theo khai báo trên; không viết handler riêng cho từng plugin.

### 3.3. Dữ kiện (fact) do plugin cung cấp
- Dữ kiện khai báo được trên giao diện theo dạng: *đếm/liệt kê bản ghi của nguồn S giao với khoảng nghỉ, lọc theo điều kiện trên trường chuẩn*.
  - `so_lich_cong_tac_trung` = số lịch công tác (trạng thái đã duyệt/đã lên lịch) có người tham gia là người nộp và giao với [từ ngày, đến ngày].
  - `so_viec_quan_trong_khan_cap` = số việc chưa hoàn thành, giao cho người nộp, mức thuộc {quan trọng, khẩn cấp}, có khoảng [bắt đầu, hạn] giao với khoảng nghỉ.
- Mỗi dữ kiện trả kèm danh sách bản ghi để hiển thị chi tiết.
- Danh sách trường được phép của bộ thông dịch = 8 trường lõi + dữ kiện của các plugin đang kích hoạt (kiểm khi kích hoạt).
- **Fail-closed**: nguồn lỗi, quá thời gian hoặc trả sai lược đồ → không bao giờ "đạt nhờ thiếu dữ liệu"; sinh lưu ý "Chưa kiểm tra được lịch công tác/công việc" ở mức Lưu ý người duyệt và ghi nhật ký.

### 3.4. Loại quy tắc chung: ràng buộc liên module
Một quy tắc gồm: thủ tục áp dụng (nghỉ), điều kiện trên dữ kiện (cùng ngôn ngữ all/any/not hiện có), ngoại lệ (loại nghỉ, sự kiện việc riêng), mức kết quả (Lưu ý người duyệt; về sau có thể Không hợp lệ), mẫu thông điệp, nguồn (bộ cấu hình vận hành), hiệu lực từ ngày.

Hai quy tắc ban đầu:
- **Trùng lịch công tác**: khi `so_lich_cong_tac_trung > 0` và không thuộc ngoại lệ → Lưu ý người duyệt: "Khoảng nghỉ trùng N lịch công tác (…); theo quy ước của đơn vị, đơn nghỉ trùng lịch công tác thường không được duyệt."
- **Việc quan trọng/khẩn cấp**: khi `so_viec_quan_trong_khan_cap > 0` và không thuộc ngoại lệ → Lưu ý người duyệt: "Trong khoảng nghỉ có N việc quan trọng/khẩn cấp (…); theo quy ước của đơn vị, đơn nghỉ trong trường hợp này không được duyệt."

### 3.5. Thao tác cho tác tử sinh từ khai báo
Mỗi plugin tự sinh thao tác đọc (ví dụ "xem lịch công tác của tôi", "xem việc đang giao cho tôi"), phạm vi dữ liệu của chính người dùng, đi qua catalog động hiện có; không sửa prompt hay ba công cụ lõi.

## 4. Giao diện quản trị plugin

Trang **Plugin** (vai trò quản trị) gồm danh sách plugin và trình khai báo năm bước:
1. Kết nối và điểm lấy dữ liệu (chọn máy chủ được phép; nút Kiểm tra kết nối với một nhân viên và khoảng ngày mẫu).
2. Ánh xạ trường và danh tính (xem trước dữ liệu đã ánh xạ).
3. Dữ kiện (chọn nguồn, điều kiện lọc, cách giao với khoảng nghỉ).
4. Thao tác cho tác tử (tên, mô tả, quyền).
5. Quy tắc đi kèm (điều kiện, ngoại lệ, mức, thông điệp, nguồn, hiệu lực).

Vòng đời: Nháp → Chạy thử (áp quy tắc lên các hồ sơ hiện có, báo số hồ sơ sẽ bị gắn lưu ý, không ghi gì) → Chờ duyệt → Kích hoạt → Tạm tắt / Quay lại phiên bản trước. Người khai báo và người kích hoạt là hai người khác nhau. Kích hoạt tạo phiên bản mới của catalog và của bộ cấu hình vận hành; hồ sơ đang ở trạng thái Đã kiểm tra được đưa về Nháp để kiểm tra lại (cơ chế đã có). Mọi bước ghi nhật ký kiểm toán.

## 5. Phạm vi sửa mã

| Lớp | Thay đổi | Ghi chú |
|---|---|---|
| Lõi (một lần) | Mức Lưu ý người duyệt; bước ràng buộc liên module trong bộ kiểm tra; bộ thông dịch nhận dữ kiện động; bộ kết nối khai báo được; xác thực khai báo plugin; migration bảng plugin/kết nối/dữ kiện | Sau bước này thêm plugin không sửa lõi |
| Giao diện | Trang Plugin (năm bước, chạy thử, duyệt, kích hoạt); hiển thị lưu ý ở biểu mẫu và hàng đợi phê duyệt | |
| Thử nghiệm | Hai dịch vụ giả lập "hệ thống lịch công tác" và "hệ thống công việc" (chạy kèm Docker) để kiểm thử và trình diễn khi chưa nối hệ thống thật | Thay bằng địa chỉ thật khi có |
| Kiểm thử | Test lõi (fail-closed, ngoại lệ, không chặn gửi, chạy lại khi duyệt, quyền); test giao diện đầu-cuối khai báo → kích hoạt → đăng ký nghỉ trùng lịch | |

## 6. Câu hỏi còn mở

1. Hệ thống lịch công tác và hệ thống công việc định danh nhân viên bằng gì (mã nhân viên, email, tài khoản miền)?
2. Hai hệ thống có API trả JSON không; xác thực bằng gì (khóa API, OAuth2, tài khoản dịch vụ)? Có tài liệu API mẫu không?
3. "Việc trong khoảng nghỉ" tính thế nào: việc có hạn nằm trong khoảng nghỉ, hay việc có khoảng thực hiện giao với khoảng nghỉ (thiết kế đang dùng cách sau)?
4. Lịch công tác ở trạng thái nào thì tính (đã duyệt, đã lên lịch, dự kiến)?
5. Ai khai báo plugin, ai kích hoạt (đề xuất: quản trị khai báo kết nối, chuyên gia quy định khai báo quy tắc, một người khác kích hoạt)?

## 7. Trạng thái triển khai (01/11/2026)

- Lõi: `backend/migrations/012_plugin.sql`; `backend/app/plugins/` (definition, connector, engine, catalog_gen, service); mức `APPROVER_ATTENTION` (`domain/states.py`); bộ thông dịch nhận dữ kiện plugin (`domain/rules_engine.py`, tham số `extra_fields`); bước 5b trong `domain/leave_gate.py`; bộ nạp gộp module sinh từ plugin (`capabilities/loader.py`); API `/api/admin/plugins…` (`main.py`).
- Vai trò `admin` (quyền `plugins.manage`) cấp cho tài khoản `ht.owner`.
- Hệ thống ngoài giả lập: `mock_ngoai/` (dịch vụ `mock-ngoai` trong compose); plugin mẫu: `config/plugin_mau/`.
- Kiểm thử: `backend/tests/test_plugins.py` (11 ca: quyền, xác thực khai báo, ánh xạ, bắt buộc chạy thử, không chặn gửi, ngoại lệ, việc khẩn cấp, fail-closed, giá trị chưa ánh xạ, thao tác cho trợ lý, tạm tắt và quay lại phiên bản).

## 8. Webhook (Standard Webhooks, 01/11/2026)

- Migration `013_plugin_webhook.sql`: `plugin_records` (bản sao đã ánh xạ, có định danh, kỳ, cờ xóa, thời điểm sự kiện) và `plugin_webhook_events` (bỏ trùng theo `webhook-id`, nhật ký).
- `app/plugins/webhook.py`: kiểm chữ ký HMAC-SHA256 theo Standard Webhooks (chấp nhận cả tiền tố header `svix-`), độ lệch thời gian, bỏ trùng, sự kiện xóa/bỏ qua, bỏ qua sự kiện đến sai thứ tự, làm mới lưu ý hồ sơ đang xử lý.
- Điểm nhận `POST /api/webhooks/plugins/{mã}` không dùng phiên đăng nhập; chỉ plugin đang kích hoạt và bật webhook mới có điểm nhận (khác thì 404).
- Khai báo: `data_source` (`api`|`webhook`), `webhook` {enabled, secret_env, tolerance_s, items_path, delete_event_types, ignore_event_types}. Kích hoạt kiểm khóa dạng `whsec_`.
- Quản trị: thử sự kiện mẫu (ánh xạ, không lưu), nhật ký sự kiện, đối soát qua API.
- Hệ thống lịch công tác giả lập phát được sự kiện có ký (`mock_ngoai`, `POST /lich-cong-tac/admin/phat-su-kien`).
- Kiểm thử: `backend/tests/test_plugin_webhook.py` (9 ca).

### 8.1. Khóa ký do quản trị tạo (01/11/2026)

- Quyết định: khóa ký webhook do quản trị tạo khi khai báo plugin; tạo được nhiều lần; mỗi khóa có thời hạn hoặc vô thời hạn.
- Migration `014_plugin_webhook_keys.sql` (`plugin_webhook_keys`: nhãn, dấu vân tay, hiệu lực từ – đến, trạng thái, người tạo/thu hồi, lần dùng gần nhất; `plugin_webhook_events.key_id`).
- `app/plugins/keys.py`: tạo khóa ngẫu nhiên 32 byte, trả `whsec_…` một lần; lưu mã hóa AES-256-GCM (thư viện `cryptography`), dữ liệu liên kết = mã plugin + mã khóa; khóa chủ từ `TTHC_PLUGIN_KEY_ENCRYPTION_KEY` hoặc tệp trong volume `tthc_pluginkeys` (tự tạo, quyền 600). HMAC cần khóa gốc nên không lưu dạng băm được.
- Nhận sự kiện: chữ ký khớp bất kỳ khóa nào còn hiệu lực tại thời điểm nhận; không còn khóa → 401 `NO_VALID_KEY`. Kích hoạt plugin có webhook cần ít nhất một khóa còn hiệu lực.
- API: `POST/PATCH /api/admin/plugins/{mã}/webhook-keys[/{id}]`, `POST …/{id}/revoke`; danh sách khóa nằm trong `GET …/webhook` (không bao giờ có khóa).
- Kết nối gọi API ra ngoài (bearer/header) vẫn lấy bí mật từ biến môi trường `TTHC_PLUGIN_SECRET_*` vì đó là thông tin do hệ thống ngoài cấp.
