# 1c · Kết nối và dịch vụ dùng chung

- **Mockup:** [docs/mockups/src/screens/LinkMap.jsx](../mockups/src/screens/LinkMap.jsx)
- **Giai đoạn:** G2 (lớp Kết nối và Dịch vụ, §4.7; bảng `data_connections`, `services` ở §5). G5, G6, G7, G8 dùng lại, không tự viết truy vấn.
- **Gói:** Không có (sơ đồ kiến trúc).
- **Người dùng:** đây là sơ đồ kiến trúc, không phải màn của ứng dụng. Dành cho đội phát triển và người duyệt thiết kế. Không có quyền riêng.
- **Đường vào:** không có trên thanh bên. Mở trên canvas mockup, hàng 1.

## Mục đích
Cho đội phát triển thấy mọi nơi dùng dữ liệu (trang, luồng tự động, Trang của tôi, biểu mẫu đích "dòng", trợ lý) chỉ trỏ tới một dịch vụ dùng chung. Dịch vụ đi qua chuỗi kiểm quyền và một kết nối để tới nguồn. Sơ đồ là hợp đồng kiến trúc mà G2 làm ra và các giai đoạn sau phải theo.

## Bố cục
- **Đầu trang:** "Kiến trúc", tiêu đề "Trang, luồng và nguồn dữ liệu nối với nhau qua Kết nối và Dịch vụ", một câu tóm tắt.
- **Thanh tình huống:** "Xem một tình huống:" với các nút "Cả sơ đồ", "Đặt phòng từ trang", "Nhắc phiếu quá hạn", "Tiện ích trên Trang của tôi", "Trao đổi với kho vật tư", "Trợ lý trả lời".
- **Sơ đồ 4 cột**, đọc từ phải sang trái:
  - "Nơi dùng": Trang (nguồn dữ liệu, sự kiện → hành động · 2a), Luồng tự động (bước kích hoạt, bước hành động · 3e), Trang của tôi (nguồn dữ liệu của tiện ích · 2c), Biểu mẫu (đích "dòng" · 3d), Trợ lý (công cụ đọc, ghi nháp);
  - "Dịch vụ dùng chung" ("mỗi loại khai một lần, dùng ở mọi nơi"), ba nhóm:
    - ĐỌC: Tìm dòng, Đọc một dòng, Tổng hợp dòng, Gọi API đã khai;
    - GHI VÀ GỬI: Tạo, sửa, xóa dòng nội bộ; Gọi HTTP tới máy chủ đã khai; Gửi thông báo, email, Teams;
    - KÍCH HOẠT: Khi dòng được thêm, sửa, xóa; Theo lịch; Webhook vào; Khi biểu mẫu gửi, hồ sơ đổi trạng thái;
  - dải dọc "Chuỗi kiểm quyền" nằm giữa dịch vụ và kết nối;
  - "Kết nối": Kết nối nội bộ, Kết nối CSDL (mật khẩu mã hóa), Kết nối HTTP (mã máy chủ, khóa bí mật), Kết nối thư, Teams;
  - "Nguồn dữ liệu": Bảng nội bộ (kobo_data, ghi được), Thủ tục lõi (hồ sơ, nghỉ phép, phòng họp), CSDL ngoài (đồng bộ hoặc đọc trực tiếp, chỉ đọc), Máy chủ HTTP đã khai (đọc API, nhận lời gọi gửi ra), Máy chủ thư, Teams (kênh gửi), và ở dưới cùng Hệ thống ngoài gọi vào (gọi địa chỉ webhook của luồng).
- **Mũi tên:** "trỏ tới dịch vụ"; "khởi chạy luồng" (từ cả nhóm kích hoạt sang luồng); "nút khởi chạy luồng" (từ trang sang luồng); "chỉ đọc" (kết nối CSDL); mũi tên đứt "tín hiệu khi dòng đổi" (từ bảng nội bộ sang kích hoạt "Khi dòng được thêm, sửa, xóa"); mũi tên đứt "webhook vào, kiểm khóa bí mật" (từ hệ thống ngoài sang kích hoạt "Webhook vào").
- **Dải dưới:** "Công thức chạy lúc dùng" nối dữ liệu giữa các phần: tham số trang, người dùng hiện tại, dữ liệu biểu mẫu, kết quả bước trước.
- **Chữ nhỏ trên sơ đồ:** "Kết nối nguồn ngoài chỉ đọc." "Ghi dữ liệu chỉ vào bảng nội bộ." "Gọi ra chỉ tới máy chủ đã khai." "Một kết nối dùng cho nhiều dịch vụ."
- **Chú thích:** "Mũi tên liền: lời gọi. Mũi tên đứt: tín hiệu vào, từ bảng nội bộ hoặc từ hệ thống ngoài gọi webhook. Khối vàng: mọi lời gọi tới nguồn đều qua chuỗi kiểm quyền, với quyền của người xem (trang), người xuất bản (luồng) hoặc người hỏi (trợ lý)."
- **Thẻ bước:** tiêu đề "Đọc sơ đồ" với 5 câu chung, hoặc tên tình huống với các bước đánh số.

## Dữ liệu
- `data_connections` (G2): lớp Kết nối. Thêm loại `internal` cho bảng nội bộ và dữ liệu thủ tục lõi (§4.7). Kết nối HTTP và CSDL chỉ chọn mã máy chủ đã khai (ví dụ `hrm_csdl`, `hrm_api`, `eoffice_api`), không nhập địa chỉ.
- `services` (G2): loại dịch vụ, kết nối, cấu hình `jsonb` có các ô công thức, người tạo. Danh sách `service_types` trong `registry.py` (§4.1); `trigger_types`, `action_types`, `page_data_source_types`, `page_action_types` là tập con bọc quanh danh sách này. Sơ đồ vẽ các loại ban đầu; loại "tổng hợp SQL" chỉ đọc do quản trị gói khai và dịch vụ gom theo cây đơn vị (§11.2) thêm vào cùng danh sách khi làm.
- Nơi dùng chỉ giữ khóa tới `services`: `page_data_sources`, `page_workflow_actions` (G7), `automation_nodes` (G6), tiện ích trong `home_layouts`, `unit_pinned_blocks` (G8), `forms` đích `row` (G5). Công cụ đọc của trợ lý sinh theo bộ dữ liệu (§4.6).
- Tham số dịch vụ (ví dụ `from`, `to`, `room` của dịch vụ "Lịch công tác tuần" ở 1b) do nơi dùng truyền vào: trang lấy từ tham số trang, luồng lấy từ bước trước, tiện ích lấy từ bộ lọc của Trang của tôi (§4.7).
- Chuỗi kiểm quyền: `backend/app/data/access.py` (§4.5).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn một tình huống | Người xem sơ đồ | Làm sáng khối và mũi tên của tình huống, làm mờ phần còn lại, hiện các bước của tình huống |
| Chọn "Cả sơ đồ" | Người xem sơ đồ | Bỏ làm sáng, hiện 5 bước "Đọc sơ đồ" |

Năm tình huống (đúng nội dung trên mockup, rút gọn):
- **Đặt phòng từ trang:** bấm "Đặt phòng" trên trang 2a → hành động Tạo dòng gọi dịch vụ ghi → kiểm quyền người đang xem → dòng mới vào bảng qua kết nối nội bộ → bảng phát tín hiệu "dòng được thêm", kích hoạt luồng báo người phụ trách phòng → luồng gọi Gửi thông báo → trang làm mới nguồn, Tìm dòng trả về dòng mới.
- **Nhắc phiếu quá hạn:** kích hoạt Theo lịch 08:00 thứ Hai đến thứ Sáu, khởi chạy luồng "Nhắc phiếu quá hạn" → bước Tìm dòng trỏ tới dịch vụ "Phiếu quá hạn", chạy với quyền người xuất bản, kiểm lại mỗi lần chạy → với mỗi phiếu gửi một thông báo tới người phụ trách, phiếu khẩn thêm một email → email qua kết nối thư → Sửa dòng hàng loạt ghi "Đã nhắc lúc" (xem 1d).
- **Tiện ích trên Trang của tôi:** tiện ích "Phiếu quá hạn" trỏ tới dịch vụ Tìm dòng "Phiếu quá hạn", cùng dịch vụ với trang "Theo dõi sửa chữa" và luồng "Nhắc phiếu quá hạn", chạy với quyền người xem; tiện ích "Lịch tuần này" trỏ tới dịch vụ "Lịch công tác tuần" (Gọi API đã khai) và tự truyền `from`, `to` theo bộ lọc ngày, trang và luồng dùng cùng dịch vụ nhưng truyền tham số của mình, 1b liệt kê đủ ở "Dùng ở"; sửa dịch vụ thì mọi nơi thấy kết quả mới ngay; chỉ trường tiện ích hiển thị được trả về trình duyệt.
- **Trao đổi với kho vật tư:** phiếu sửa chữa chuyển "Chờ vật tư" → tín hiệu "dòng được sửa" khởi chạy luồng đề nghị vật tư → luồng gọi dịch vụ Gọi HTTP, gửi phiếu tới máy chủ đã khai của kho vật tư qua kết nối HTTP có khóa bí mật; luồng gọi tới máy chủ chưa khai bị từ chối ngay lúc lưu → khi xuất vật tư, kho gọi địa chỉ webhook của luồng nhận vật tư; kích hoạt "Webhook vào" kiểm khóa bí mật rồi khởi chạy luồng → luồng sửa dòng nội bộ (Trạng thái về "Đang xử lý", ghi "Đã nhận vật tư lúc"); không có lệnh ghi nào vào CSDL của kho.
- **Trợ lý trả lời:** chọn công cụ theo câu hỏi; mỗi công cụ đọc là một dịch vụ đọc sinh theo bộ dữ liệu; chạy với quyền người hỏi; muốn ghi thì chỉ tạo nháp.

## Quy tắc và thông báo
- **Không đường vòng (§2 nguyên tắc 2):** nơi dùng chỉ giữ khóa tới dịch vụ, không tự viết truy vấn. Mọi lời gọi qua `access.py` rồi qua một kết nối.
- **Chạy với quyền của ai (§4.7):** trang và Trang của tôi: người đang xem; luồng của đơn vị: người xuất bản, kiểm lại mỗi lần chạy, mất quyền thì luồng dừng và báo; luồng của gói: danh tính gói (từ G7, ADR 0011); trợ lý: người hỏi; biểu mẫu đích dòng: người gửi.
- **Sửa dịch vụ có hiệu lực ngay** ở mọi nơi dùng, kể cả trang đã xuất bản (§4.7). Muốn thử trước thì nhân bản dịch vụ, sửa bản sao, rồi đổi nơi dùng sang bản sao.
- **Chỉ đọc nguồn ngoài (D4)**, **chỉ ghi bảng nội bộ (D3)**. Gọi HTTP và webhook gửi ra chỉ tới mã máy chủ đã khai (§2 nguyên tắc 5); đây là gửi ra có nhật ký, không phải ghi vào nguồn dữ liệu (G6 "Gửi ra khác với ghi vào nguồn").
- **Không có dịch vụ** gửi hồ sơ, phê duyệt hay ghi vào nguồn ngoài (D3, §2 nguyên tắc 1). Kiểm cả lúc lưu và lúc chạy.
- **Chỉ trả trường cần dùng:** học `formula_property_extractor` của Baserow; dịch vụ chỉ trả các trường mà nơi dùng tham chiếu.
- **Tín hiệu dòng đổi và webhook vào** khởi chạy luồng qua dịch vụ kích hoạt. Kích hoạt dây chuyền tối đa 3 tầng (G6).
- **Dùng ở:** mỗi dịch vụ biết nơi đang dùng mình. Sửa hoặc xóa dịch vụ thì báo trước trang, luồng, tiện ích bị ảnh hưởng (màn 1b).
- **Thêm loại mới không sửa lõi:** loại kết nối, loại dịch vụ mới chỉ cần đăng ký vào registry (§4.1).

## Trạng thái
- Mặc định "Cả sơ đồ": không làm sáng khối nào, thẻ bước "Đọc sơ đồ".
- Đang chọn tình huống: nút tình huống tô đậm, khối không liên quan mờ.
- Rỗng, đang tải, lỗi, không có quyền: Không có (sơ đồ tĩnh).

## Liên quan
- Màn: 1a, 1b (Kết nối, tham số do nơi dùng truyền, mục "Dùng ở"), 1d (tình huống xuyên suốt dùng đúng cơ chế này), 2a (nguồn dữ liệu, sự kiện), 2c (tiện ích), 3d (biểu mẫu đích dòng), 3e (luồng), 4c (webhook gửi ra, ví dụ "Báo sang kho vật tư").
- Quyết định: D3, D4. §2 nguyên tắc 1, 2, 4, 5. §4.1, §4.5, §4.6, §4.7, §5 (`services`). Nghiệm thu G2 (dịch vụ "tìm dòng" dùng chung cho trang, luồng, tiện ích).
- Học từ Baserow (MIT): `core/integrations`, `core/services`, `integrations/local_baserow/receivers.py`, `start_workflow` (§4.7, §9).
- Cần bổ sung: kế hoạch có kích hoạt "webhook vào" (§4.1) nhưng chưa ghi cách xác thực lời gọi vào (khóa bí mật riêng mỗi luồng như sơ đồ vẽ, có giới hạn theo máy chủ đã khai hay không, nhật ký lời gọi bị từ chối) và giới hạn số lần gọi.

## Nghiệm thu
- [ ] `NT-1c-01` Kiểm thử tĩnh: ngoài `data/` và lớp dịch vụ, không module nào mở truy vấn tới schema `kobo_data` hay tới kết nối ngoài.
- [ ] `NT-1c-02` Một dịch vụ "tìm dòng" dùng cho một trang, một luồng, một tiện ích: đổi bộ lọc ở dịch vụ thì cả ba thấy kết quả mới ngay, không phải xuất bản lại; "Dùng ở" liệt kê đủ ba nơi.
- [ ] `NT-1c-03` Cùng một dịch vụ có tham số, trang, luồng và tiện ích truyền ba giá trị khác nhau và nhận ba kết quả khác nhau.
- [ ] `NT-1c-04` Cùng một dịch vụ, hai người xem ở hai đơn vị nhận hai tập dòng khác nhau theo phạm vi dòng.
- [ ] `NT-1c-05` Rút quyền ghi bảng của người xuất bản luồng: lần chạy kế tiếp dừng, luồng báo người xuất bản.
- [ ] `NT-1c-06` `service_types` không có loại gửi hồ sơ, phê duyệt, ghi nguồn ngoài, chạy mã; lưu dịch vụ hay bước Gọi HTTP tới máy chủ chưa khai bị từ chối.
- [ ] `NT-1c-07` Lời gọi webhook vào sai khóa bí mật bị từ chối và ghi nhật ký; đúng khóa thì luồng chạy với quyền người xuất bản.
- [ ] `NT-1c-08` Phản hồi dịch vụ cho tiện ích chỉ chứa trường tiện ích hiển thị (kiểm payload).
- [ ] `NT-1c-09` Thêm dòng vào bảng "Lịch đặt phòng" khởi chạy đúng luồng báo người phụ trách; dây chuyền kích hoạt quá 3 tầng bị chặn và ghi nhật ký.
- [ ] `NT-1c-10` Trợ lý gọi công cụ đọc với quyền người hỏi; công cụ ghi chỉ tạo nháp, không lưu thẳng.
- [ ] `NT-1c-11` Đăng ký một loại dịch vụ mẫu mới trong registry, dùng được ở trang và luồng mà không sửa mã lõi.
