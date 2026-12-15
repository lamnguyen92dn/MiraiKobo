# 1b · Nguồn dữ liệu API

- **Mockup:** [docs/mockups/src/screens/ApiSource.jsx](../mockups/src/screens/ApiSource.jsx)
- **Giai đoạn:** G2 (mục 6 G2: nguồn API, lớp Dịch vụ dùng chung, mục "Dùng ở"; §4.7; bảng `dataset_sources`, `services` ở §5)
- **Gói:** Không có (màn nền tảng). Kết nối mẫu "Danh mục thiết bị" thuộc riêng gói Đặt phòng họp.
- **Người dùng:**
  - quản trị hệ thống (mockup: Trần Minh Quân · Quản trị hệ thống · Phòng CNTT): tạo, sửa mọi nguồn và kết nối "Toàn công ty";
  - đơn vị có quyền Quản lý với một gói: tạo nguồn và kết nối riêng gói đó, chỉ chọn máy chủ đã khai và bí mật có sẵn;
  - người khác không mở được màn này.
- **Đường vào:** "Dữ liệu › Nguồn dữ liệu", chọn một nguồn API; hoặc từ hộp "Tạo bảng mới" của 1a chọn "Nguồn API" rồi bấm "Mở trình kết nối API".

## Mục đích
Khai một nguồn dữ liệu đọc từ máy chủ đã khai: chọn kết nối, đặt yêu cầu GET và tham số, chạy thử để thấy phản hồi thật, chọn danh sách bản ghi, nhận diện trường, chọn cách lấy dữ liệu và kiểu hiển thị mặc định. Nguồn lưu thành bộ dữ liệu và một dịch vụ dùng chung ("Lịch công tác tuần") cho trang, luồng, Trang của tôi và trợ lý; mỗi nơi dùng tự truyền giá trị tham số.

## Bố cục
- **Thanh bên:** NAV quản trị hệ thống, mục đang chọn "Nguồn dữ liệu".
- **Đầu trang:** đường dẫn "Dữ liệu / Nguồn dữ liệu", tên nguồn, chip "Dịch vụ dùng chung", dữ kiện "4 nơi dùng" (liên kết xuống "Dùng ở") và "Sửa lần cuối 04/12 08:51 bởi Trần Minh Quân", nút "Hướng dẫn" (dịch vụ dùng chung, kết nối và bí mật, tham số, chạy thử), nút "Nhân bản", nút chính "Lưu".
- **Hỏi lại khi lưu** (hộp thoại "Lưu thay đổi?", sau khi bấm "Lưu"): "Lưu thay đổi? Có hiệu lực ngay ở 4 nơi: trang “Lịch họp phòng PTPM”, luồng “Nhắc họp sáng thứ Hai”, tiện ích “Lịch tuần này”, công cụ trợ lý `lich_cong_tac.tim`." với nút "Hủy", "Lưu". Lưu xong, thông báo nhanh: "Đã lưu. 4 nơi dùng nhận cấu hình mới."
- **Cột trái "Cấu hình nguồn dữ liệu":**
  - Tên ("Lịch công tác tuần"), Hành động ("Gọi HTTP · lấy dữ liệu (GET)");
  - Kết nối: ô chọn nhóm "Toàn công ty" và "Riêng gói Đặt phòng họp", mỗi mục có tên và mã máy chủ (`lich_cong_tac`, `hrm_api`, `thiet_bi_api`); mục "+ Thêm kết nối mới"; dòng tóm tắt xác thực của kết nối đang chọn;
  - khung "Kết nối mới" (khi bấm thêm): Tên kết nối, "Máy chủ đã khai" (ô chọn, mẫu `thiet_bi_api · Danh mục thiết bị`), Xác thực (Không / Bearer / Khóa API / Tài khoản), Bí mật (tên bí mật), công tắc "Dùng cho toàn công ty"; lời nhắc tách thành chú giải (?) cạnh "Máy chủ đã khai" và "Bí mật"; nút "Hủy";
  - "Yêu cầu": phương thức GET, chip mã máy chủ của kết nối cộng đường dẫn (`/api/v1/events`); "Tham số" (chú giải (?): "Gửi kèm địa chỉ dạng ?from=…&to=…&room=…. Nơi dùng truyền giá trị khi gọi.") là bảng Tên, Kiểu, Giá trị chạy thử, nút "Thêm tham số"; "Tiêu đề" (chú giải: giá trị bị bỏ khi xuất gói); "Thời gian chờ";
  - "Bản ghi trong phản hồi": chọn đoạn "Một bản ghi" hoặc "Danh sách bản ghi" kèm mô tả của lựa chọn; với danh sách có "Đường dẫn tới danh sách" và "Phân trang";
  - "Cách lấy dữ liệu": Đọc trực tiếp / Đồng bộ 15 phút / Nhập một lần, kèm mô tả.
- **Cột phải "Chạy thử":**
  - chưa chạy: trạng thái rỗng "Chưa chạy thử" và nút "Chạy thử nguồn dữ liệu";
  - đã chạy: "Phản hồi gần nhất", nút "Chạy thử lại", chip kết quả, số bản ghi, thời điểm và giá trị tham số đã dùng; ba thẻ "Phản hồi" (cây JSON có nút chọn, "Mở rộng" / "Thu gọn"), "Trường nhận diện được" (Dùng, Đường dẫn, Kiểu, Dùng làm), "Tiêu đề phản hồi".
- **Khối "Kiểu hiển thị mặc định":** chọn đoạn 4 lựa chọn Lưới, Thẻ, Lịch tuần, Danh sách và chi tiết (mô tả từng kiểu hiện khi rê chuột); khung xem trước dữ liệu mẫu (tuần 07–11/12) theo kiểu đang chọn.
- **Bảng "Dùng ở":** số nơi dùng, chú giải (?) "Thay đổi có hiệu lực ngay ở mọi nơi dưới đây. Mỗi nơi tự truyền giá trị tham số."; mỗi dòng một nơi dùng: loại (Trang, Luồng tự động, Trang của tôi, Trợ lý), tên, cách dùng, bảng giá trị truyền cho `from`, `to`, `room`, liên kết mở nơi đó.

## Dữ liệu
- `data_connections` loại `rest`: tên, mã máy chủ đã khai, kiểu xác thực, tham chiếu bí mật, phạm vi (toàn công ty hoặc riêng một gói).
- `services`: loại "gọi API đã khai", kết nối, cấu hình (đường dẫn, danh sách tham số có tên, kiểu và giá trị chạy thử, tiêu đề, thời gian chờ, một bản ghi hay danh sách, `list_path`, phân trang), người tạo. Dịch vụ không tự đọc tham số trang.
- Nơi dùng (`page_data_sources`, `automation_nodes`, tiện ích Trang của tôi, công cụ trợ lý) giữ khóa trỏ tới dịch vụ cộng ánh xạ giá trị cho từng tham số (công thức theo nhà cung cấp dữ liệu của nơi đó, §4.7).
- `datasets` loại `api` và `dataset_sources` (`list_path`, lịch đồng bộ); `dataset_fields` từ bảng trường nhận diện được (đường dẫn, kiểu, vai trò, ánh xạ giá trị).
- Chế độ "Đồng bộ 15 phút" và "Nhập một lần" ghi vào bảng nội bộ; `sync_runs` ghi mỗi lần chạy.
- Dữ liệu mẫu:
  - kết nối "Lịch công tác" (máy chủ `lich_cong_tac`, Bearer, bí mật `LCT_TOKEN`); đường dẫn `/api/v1/events`;
  - tham số `from` (Ngày, chạy thử 07/12/2026), `to` (Ngày, chạy thử 11/12/2026), `room` (Văn bản, trống: mọi phòng); phản hồi 12 bản ghi trong `data`, phân trang `paging.page`;
  - giá trị nơi dùng truyền:

| Nơi dùng | `from` | `to` | `room` |
|---|---|---|---|
| Trang "Lịch họp phòng PTPM" (phần tử Bảng "Lịch tuần này") | Bộ chọn tuần › ngày đầu | Bộ chọn tuần › ngày cuối | Tham số trang › phong |
| Luồng "Nhắc họp sáng thứ Hai" (bước 2, lặp theo từng phòng) | `start_of_week(today())` | `end_of_week(today())` | Bước 1 › Phòng họp › mã |
| Tiện ích "Lịch tuần này" (Phòng PTPM ghim cho 46 người, người tham dự = người xem) | Bộ lọc ngày của trang › từ | Bộ lọc ngày của trang › đến | Trống |
| Công cụ trợ lý `lich_cong_tac.tim` | Theo câu hỏi | Theo câu hỏi | Theo câu hỏi |

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn kết nối | Người khai nguồn | Đổi mã máy chủ trên dòng yêu cầu và dòng tóm tắt xác thực |
| + Thêm kết nối mới | Người khai nguồn | Mở khung "Kết nối mới"; ô chọn hiện "Kết nối mới (chưa lưu)" |
| Bật "Dùng cho toàn công ty" | Quản trị | Kết nối chuyển sang nhóm "Toàn công ty"; từ đó chỉ quản trị sửa hoặc xóa |
| Thêm, xóa tham số; đặt giá trị chạy thử | Người khai nguồn | Đổi danh sách tham số của dịch vụ; giá trị chạy thử chỉ dùng khi chạy thử |
| Chọn "Một bản ghi" / "Danh sách bản ghi" | Người khai nguồn | Đổi cách đọc phản hồi; đường dẫn trường đổi `data[].` thành `data[0].` |
| Chạy thử nguồn dữ liệu / Chạy thử lại | Người khai nguồn | Gọi máy chủ đã khai bằng cấu hình đang soạn và giá trị chạy thử (chưa cần lưu); hiện phản hồi, trường đoán được, tiêu đề phản hồi |
| Bấm "Chọn danh sách" trên cây JSON | Người khai nguồn | Đặt "Đường dẫn tới danh sách" theo dòng được chọn |
| Bỏ chọn trường | Người khai nguồn | Trường không vào bộ dữ liệu; trường khóa không bỏ được |
| Chọn cách lấy dữ liệu, kiểu hiển thị | Người khai nguồn | Đổi chế độ; đổi khung xem trước |
| Lưu | Người khai nguồn | Hiện hộp thoại hỏi lại liệt kê 4 nơi dùng; bấm "Lưu" thì dịch vụ đổi ngay ở mọi nơi dùng |
| Nhân bản | Người khai nguồn | Tạo bản sao dịch vụ để thử; muốn dùng thì đổi từng nơi dùng sang bản sao |
| Bấm liên kết ở "Dùng ở" | Người khai nguồn | Mở trình dựng trang, luồng, Trang của tôi hoặc danh mục công cụ |

## Quy tắc và thông báo
- **Máy chủ đã khai (§2 nguyên tắc 5):** chỉ chọn mã máy chủ trong cấu hình; địa chỉ gốc do mã máy chủ quyết định và không hiện trên màn, người dùng chỉ sửa đường dẫn. Đường dẫn trỏ ra máy chủ khác bị từ chối lúc lưu và lúc chạy thử. Lời nhắc: "Chỉ dùng được máy chủ đã khai. Bí mật được mã hóa; người dựng trang dùng được kết nối nhưng không xem được giá trị."
- **Chỉ đọc (D4):** nguồn dữ liệu chỉ dùng GET. Không có thao tác ghi về API.
- **Bí mật:** chọn trong kho bí mật (mockup: "TBI_TOKEN · đặt lúc 02/12 bởi Trần Minh Quân"), không bao giờ trả về giao diện. "Giá trị tiêu đề bị bỏ khi xuất gói tính năng."
- **Kết nối riêng gói:** "Tắt thì chỉ gói Đặt phòng họp dùng được. Bật rồi thì chỉ quản trị sửa hoặc xóa."
- **Giới hạn:** thời gian chờ mặc định 10 giây, tối đa 30 ("10 giây (tối đa 30)"). Phân trang tự lấy hết các trang, "Tối đa 1.000 bản ghi mỗi lần đọc."
- **Tham số (§4.7):** dịch vụ chỉ khai tên, kiểu và giá trị chạy thử. Giá trị thật do nơi dùng truyền vào: trang lấy từ tham số trang hoặc phần tử trên trang, luồng lấy từ bước trước, tiện ích lấy từ bộ lọc của Trang của tôi, trợ lý điền theo câu hỏi. Tham số bỏ trống ("Trống: mọi phòng") thì không gửi lên máy chủ.
- **Đường dẫn danh sách:** "Các khóa cách nhau bằng dấu chấm. Để trống nếu phản hồi là danh sách."
- **Trường:** "Kiểu suy ra từ phản hồi thử. Bỏ chọn trường không cần dùng." Trường "Mã (khóa)" luôn dùng. Trường liệt kê có ánh xạ giá trị ("confirmed → Đã xác nhận · tentative → Chờ xác nhận"). `data[].attendees` tắt sẵn, gợi ý "Gợi ý: liên kết Nhân sự".
- **Ba chế độ** (đúng chữ trên mockup):
  - Đọc trực tiếp: "Gọi API mỗi lần xem, nhớ đệm 60 giây. Hợp dữ liệu đổi liên tục như lịch công tác."
  - Đồng bộ 15 phút: "Chép vào bảng của hệ thống theo lịch. Dùng khi API chậm hoặc giới hạn số lần gọi."
  - Nhập một lần: "Chép một lần thành bảng nội bộ, không gọi API nữa."
- **Chạy thử trước khi lưu:** "Lưu" chỉ bấm được khi cấu hình hiện tại đã chạy thử thành công, có danh sách bản ghi và trường khóa. Mỗi lần chạy thử ghi nhật ký.
- **Sửa có hiệu lực ngay (§4.7):** nơi dùng giữ khóa trỏ tới dịch vụ, không chép cấu hình, nên lưu là mọi nơi dùng (kể cả trang đã xuất bản) thấy cấu hình mới ngay. Trước khi lưu thay đổi hoặc xóa dịch vụ, hộp thoại liệt kê trang, luồng, tiện ích, công cụ trợ lý bị ảnh hưởng và hỏi lại. Muốn thử trước thì "Nhân bản", sửa bản sao, rồi đổi nơi dùng sang bản sao. Không có bản nháp riêng của dịch vụ.
- **Quyền khi chạy:** dịch vụ chạy qua chuỗi kiểm quyền với quyền người xem (trang, Trang của tôi), người xuất bản (luồng), người hỏi (trợ lý). Công cụ trợ lý tự sinh `lich_cong_tac.tim`: "Chỉ đọc · chỉ trả bản ghi người hỏi được xem".
- **Fail-closed (§2 nguyên tắc 4):** API lỗi hoặc quá thời gian thì nơi dùng báo lỗi, không hiện "không có dữ liệu".

## Trạng thái
- **Chưa chạy thử:** "Chưa chạy thử" / "Chạy thử để xem dữ liệu nguồn trả về và các trường dùng được." và nút "Chạy thử nguồn dữ liệu".
- **Chạy thử thành công:** chip "Thành công · 200 OK · 142 ms", "12 bản ghi" (hoặc "1 bản ghi"), "04/12 08:51 · from 07/12, to 11/12, room trống".
- **Chạy thử lỗi:** chip lỗi kèm mã HTTP hoặc "quá thời gian chờ"; không có bảng trường; "Lưu" khóa.
- **Kết nối mới chưa lưu:** ô chọn hiện "Kết nối mới (chưa lưu)"; dòng yêu cầu hiện mã máy chủ của kết nối mới.
- **Hỏi lại khi lưu / đã lưu:** hộp thoại liệt kê 4 nơi dùng; sau khi lưu là thông báo nhanh "Đã lưu. 4 nơi dùng nhận cấu hình mới."
- **Chưa có nơi dùng:** thẻ "Dùng ở" rỗng; lưu hoặc xóa nguồn không cần hỏi lại.
- **Không có quyền:** người không phải quản trị hoặc quản lý gói không mở được; kết nối "Toàn công ty" chỉ đọc với người quản lý gói.

## Liên quan
- Màn: 1a (hộp "Tạo bảng mới", iCal dùng cùng máy chủ `lich_cong_tac`), 1c (sơ đồ Kết nối và Dịch vụ, tình huống "Tiện ích trên Trang của tôi"), 2a (nguồn dữ liệu của trang), 2c (tiện ích lịch dùng dịch vụ gộp "Lịch họp và công tác", gồm dịch vụ này), 3e (bước gọi dịch vụ trong luồng), 6i (nguồn API chỉ đọc của gói `muc_do_dung_ai`).
- Ô "Hành động" liệt kê các loại dịch vụ đọc của `service_types` (§4.1): tìm dòng, đọc một dòng, tổng hợp dòng, gọi API đã khai; thêm "tổng hợp SQL" và "gom theo cây đơn vị" khi các loại này được làm (§11.2).
- Quyết định: D4. §2 nguyên tắc 4, 5. §4.6 (công cụ đọc tự sinh), §4.7, §5 `services`. ADR 0007 (Dịch vụ dùng chung).
- Học từ Baserow: `DataSourceForm`, `HTTPResponsePicker` của App Builder, `http_get` (mục 6 G2). Plugin hiện có: `plugins/connector.py`, `probe.py` được mở rộng thêm `list_path` (G2); kho bí mật và cách lấy mẫu theo `docs/chuan_plugin.md` mục 5a, 8.

## Nghiệm thu
- [ ] Chạy thử nguồn mẫu với `from` 07/12, `to` 11/12 trả 12 bản ghi, chọn danh sách `data`, nhận diện 7 trường; `data[].id` không bỏ chọn được.
- [ ] Màn không hiện tên máy hay địa chỉ gốc; đường dẫn trỏ sang máy chủ chưa khai bị từ chối cả lúc chạy thử và lúc lưu.
- [ ] Phản hồi API và tệp xuất gói không chứa giá trị `LCT_TOKEN` hay giá trị tiêu đề.
- [ ] Phản hồi 3 trang được lấy hết; nguồn trả quá 1.000 bản ghi thì dừng và báo.
- [ ] Đọc trực tiếp: hai lần xem trong 60 giây chỉ gọi API một lần (log máy chủ giả).
- [ ] Log máy chủ giả chỉ có lệnh GET từ MiraiKobo (D4).
- [ ] "Dùng ở" liệt kê đủ 4 nơi kèm giá trị mỗi nơi truyền cho `from`, `to`, `room`; log máy chủ giả cho thấy trang gửi `room` theo tham số trang, luồng gửi từng mã phòng, tiện ích không gửi `room`.
- [ ] Đổi đường dẫn hoặc trường của dịch vụ rồi lưu: hộp thoại liệt kê 4 nơi trước khi lưu; sau khi lưu cả trang đã xuất bản, luồng và tiện ích dùng cấu hình mới ngay, không cần xuất bản lại.
- [ ] "Nhân bản" tạo dịch vụ mới không có nơi dùng; sửa bản sao không ảnh hưởng 4 nơi đang dùng bản gốc.
- [ ] Hai người khác phòng hỏi trợ lý cùng câu về lịch công tác: mỗi người chỉ nhận bản ghi mình được xem.
- [ ] API trả lỗi 500: chạy thử báo lỗi; trang dùng nguồn hiện lỗi, không hiện danh sách rỗng.
- [ ] Sau khi bật "Dùng cho toàn công ty", người quản lý gói Đặt phòng họp không sửa, không xóa được kết nối.
- [ ] Chế độ "Đồng bộ 15 phút" ghi dữ liệu vào bảng nội bộ và mỗi lần chạy có một dòng `sync_runs`.
