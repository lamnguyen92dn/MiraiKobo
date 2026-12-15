# 3b · Trường và công thức

- **Mockup:** [docs/mockups/src/screens/Fields.jsx](../mockups/src/screens/Fields.jsx)
- **Giai đoạn:** G1 cho trường thường, G3 cho trường tính toán và công thức (§6 G1, G3; §4.3)
- **Gói:** Không có (màn nền tảng)
- **Người dùng:** người quản lý bảng: đơn vị có quyền Quản lý gói, hoặc người được cấp quyền quản lý trên bộ dữ liệu (§4.5 bước 2–3). Người khác không thấy cột "+".
- **Đường vào:** cột "+" cuối hàng tiêu đề của lưới (3a), hoặc nút "+ Thêm trường" trong hộp chi tiết dòng.

## Mục đích
Thêm và cấu hình trường của bảng nội bộ: chọn kiểu, đặt cấu hình riêng của từng kiểu, đặt quyền theo trường. Viết công thức bằng trình soạn có gợi ý và báo lỗi ngay khi gõ (D5).

## Bố cục
- **Đầu trang:** "Phòng Tổng hợp › Bảng dữ liệu › Hành chính", tên bảng "Danh mục phòng họp", nút "Hướng dẫn" (kiểu trường nhập tay và tính toán, bắt buộc, liên kết tới bảng đồng bộ, trình soạn công thức).
- **Lưới thu gọn:** dòng "Lưới · Tất cả phòng · Lọc 3 · Gom nhóm 1 · Ẩn 3 trường" (Bảo trì đến, Lịch đặt phòng, Ghi chú nội bộ); 7 phòng như 3a; cột "+" đang được chọn.
- **Hộp "Tạo trường"** có hai thẻ Cơ bản và Nâng cao. Chân hộp có nút "Hủy" và "Tạo trường".
- **Thẻ Cơ bản:**
  - ô tên trường;
  - ô chọn kiểu: danh sách có ô "Tìm kiểu trường" và 29 kiểu kèm biểu tượng (Văn bản một dòng, Văn bản dài, Liên kết tới bảng, Số, Tiền tệ, Phần trăm, Đánh giá, Đúng / sai, Ngày, Ngày giờ, Thời lượng, URL, Email, Tệp, Chọn một, Chọn nhiều, Số điện thoại, Người, Nút, Công thức, Đếm, Tổng hợp, Tra cứu, Tạo lúc, Tạo bởi, Sửa lần cuối lúc, Sửa lần cuối bởi, UUID, Số tự tăng);
  - phần cấu hình theo kiểu (bảng dưới);
  - hai công tắc chung cho mọi kiểu:
    - "Bắt buộc": "Không lưu được dòng khi trường này trống." (các đường nhập áp dụng nằm trong Hướng dẫn). Với trường tính toán (công thức, đếm, tổng hợp, tra cứu, tạo/sửa lúc/bởi, UUID, số tự tăng) công tắc bị khóa, chữ nhỏ "Trường tính toán do hệ thống điền.";
    - "Cho trợ lý đọc trường này", mặc định bật. Chữ nhỏ ở trường công thức: "Trả lời câu như “phòng nào đang trống”"; ở kiểu khác: "Tắt với trường nhạy cảm để trợ lý bỏ qua trường này.";
  - nút "+ Thêm mô tả".
  - Nút "Tạo trường" bị khóa khi công thức đang lỗi (gợi ý "Sửa lỗi công thức trước khi tạo trường").
- **Thẻ Nâng cao:**
  - công tắc "Đánh chỉ mục", "Không cho trùng giá trị", "Trường nhạy cảm";
  - khối "Ai thấy, ai sửa" theo mức giao gói: "Phòng Tổng hợp (Quản lý gói)" Sửa được; "Toàn công ty (Sử dụng gói)" Chỉ xem.
- **Trình soạn công thức nâng cao** (mở khi bấm ô công thức):
  - ô mã nhiều dòng, tô màu hàm, trường, chuỗi;
  - dòng trạng thái có dấu kiểm xanh "Công thức hợp lệ · Kết quả: Văn bản · Phụ thuộc: …";
  - khi lỗi: chữ sai được gạch chân đỏ ngay trong ô mã, dòng trạng thái đổi thành dải lỗi "Dòng 1, cột 10: bảng này không có trường “Bảo tri đến”." kèm nút "Sửa thành “Bảo trì đến”"; chip ở thẻ Cơ bản đổi thành "Lỗi ở dòng 1, cột 10";
  - phần xem trước 5 dòng đầu: cột #, Tên phòng, Bảo trì đến, Tình trạng (Phòng họp 1A Trống, Phòng khách tầng 1 Có lịch, Phòng họp 2B Trống, Phòng họp 2C 09/12/2026 Bảo trì, Phòng họp 3A Có lịch). Khi công thức lỗi, phần này thay bằng "Sửa lỗi công thức để xem trước kết quả trên 5 dòng đầu.";
  - cột trái: ô "Lọc theo chỗ con trỏ", ba nhóm "Trường", "Hàm · 118 hàm", "Toán tử";
  - cột phải: mô tả mục đang chọn gồm loại, mô tả, "Cú pháp", "Ví dụ";
  - chân: "Tab: tự hoàn thành · Enter: xong", nút "Xong".

| Kiểu | Phần cấu hình trên mockup |
|---|---|
| Công thức | Ô công thức, chip "Cú pháp đúng" (khi lỗi: "Lỗi ở dòng 1, cột 10") và "Kết quả: Văn bản" |
| Liên kết tới bảng | "Chọn bảng để liên kết"; "Tạo trường liên quan ở bảng kia"; "Cho phép nhiều liên kết"; "Giới hạn lựa chọn theo kiểu xem" |
| Tra cứu | "Qua trường liên kết", "Chọn trường để tra cứu", dòng "Xem trước · Phòng họp 3A: Nguyễn Văn An, Lê Minh Tâm, +4" |
| Đếm | "Đếm các dòng liên kết qua trường", dòng "Xem trước · Phòng họp 3A: 27 lượt đặt" |
| Tổng hợp | Trường liên kết, "Chọn trường để tổng hợp", "Hàm tổng hợp" (ví dụ avg) |
| Chọn một, Chọn nhiều | Danh sách lựa chọn kéo để sắp xếp, có màu; "+ Thêm lựa chọn" |
| Kiểu khác (kể cả Tiền tệ, Phần trăm, Ngày giờ) | "Giá trị mặc định". Gợi ý của kiểu (nhập tay hay hệ thống tự điền) hiện khi rê chuột ở danh sách kiểu |

## Dữ liệu
- `dataset_fields`: kiểu, tên, thứ tự, cấu hình (lựa chọn, định dạng, công thức), cờ bắt buộc, cờ nhạy cảm, cờ cho trợ lý đọc, quyền theo vai trò (§5 G1).
- Tạo trường là thêm cột `f_<id>` vào `kobo_data.t_<id>`. Lệnh do `data/schema_ops.py` sinh, chạy bằng role `kobo_ddl` (§4.2, ADR 0002). Liên kết tạo bảng nối `l_<field_id>`. Chỉ mục và ràng buộc duy nhất là chỉ mục, ràng buộc Postgres thật.
- Danh sách `field_types` và `formula_functions` (§4.1). Mô tả hàm dịch từ `formula/functions.js` của Baserow.
- Công thức (§4.3, ADR 0006):
  - phân tích bằng ngữ pháp chép từ Baserow;
  - dịch sang SQL bằng `psycopg.sql` cho bảng nội bộ, bộ tính Python cho nguồn đọc trực tiếp và API;
  - trình duyệt dùng bộ phân tích `antlr4ng` sinh từ cùng ngữ pháp.
- Đồ thị phụ thuộc giữa các trường. Dữ liệu nguồn đổi thì tính lại (G3).
- Công thức mẫu "Tình trạng": `if(field('Bảo trì đến') >= today(), 'Bảo trì', if(count(filter(lookup('Lịch đặt phòng','Bắt đầu'), and(lookup('Lịch đặt phòng','Bắt đầu') < today() + date_interval('1 day'), lookup('Lịch đặt phòng','Kết thúc') > now()))) > 0, 'Có lịch', 'Trống'))`. Nghĩa: đang bảo trì; hoặc còn lượt đặt chưa kết thúc trong hôm nay; hoặc trống. Phụ thuộc: Bảo trì đến, Lịch đặt phòng › Bắt đầu, Kết thúc.
- Cờ "Cho trợ lý đọc trường này" quyết định trường có vào công cụ đọc tự sinh của trợ lý hay không (§4.6).
- Cờ "Bắt buộc" ở mức bảng, kiểm ở mọi đường ghi: lưới, biểu mẫu, nhập (4b), API, luồng (§6 G1).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Bấm cột "+" | Người quản lý bảng | Mở hộp "Tạo trường", thẻ Cơ bản |
| Chọn kiểu trong danh sách | Người quản lý bảng | Đổi phần cấu hình theo kiểu |
| Bấm ô công thức | Người quản lý bảng | Mở trình soạn nâng cao |
| Bấm trường, hàm hoặc toán tử ở cột trái | Người quản lý bảng | Hiện mô tả bên phải, chèn vào chỗ con trỏ |
| Tab trong ô công thức | Người quản lý bảng | Tự hoàn thành tên hàm hoặc tên trường |
| "Xong" hoặc Enter | Người quản lý bảng | Đóng trình soạn, giữ công thức |
| Gõ sai tên trường | Người quản lý bảng | Gạch chân chỗ sai, dòng lỗi có vị trí; xem trước ẩn; "Tạo trường" bị khóa |
| "Sửa thành “Bảo trì đến”" | Người quản lý bảng | Thay chữ sai bằng tên trường gợi ý, hết lỗi |
| Bật "Bắt buộc" | Người quản lý bảng | Từ đó dòng trống trường này không lưu được ở mọi đường ghi. Dòng cũ đang trống vẫn giữ, nhưng sửa dòng đó phải điền |
| Tắt "Cho trợ lý đọc trường này" | Người quản lý bảng | Công cụ đọc tự sinh bỏ qua trường |
| "Tạo trường" | Người quản lý bảng | Thêm cột, trường hiện trên lưới, ghi `audit_events`. Với liên kết: tạo cả trường liên quan ở bảng kia nếu bật |
| "Hủy" | Người quản lý bảng | Đóng hộp, không lưu |
| Đổi kiểu một trường đã có dữ liệu | Người quản lý bảng | Chạy nền qua hàng đợi, tự chụp ảnh bảng trước khi đổi (§8, 4a) |

## Quy tắc và thông báo
- Gợi ý theo kiểu:
  - trường thường: "Nhập trên lưới, biểu mẫu hoặc qua API.";
  - trường hệ thống (Tạo lúc, Tạo bởi, Sửa lần cuối lúc, Sửa lần cuối bởi, UUID, Số tự tăng): "Hệ thống tự điền, không sửa tay được."
- Công thức chỉ dịch từ cây cú pháp. Hàm phải nằm trong danh sách trắng, giá trị luôn là tham số. Có giới hạn độ sâu và thời gian chạy.
- Công thức sai báo lỗi đúng chỗ ngay khi gõ, và không tạo được trường:
  - gạch chân đỏ đúng đoạn sai trong ô mã;
  - dòng lỗi ghi dòng, cột và lý do: "✕ Dòng 1, cột 10: bảng này không có trường “Bảo tri đến”.", có nút sửa nhanh khi đoán được tên đúng;
  - chip "Lỗi ở dòng 1, cột 10"; nút "Tạo trường" khóa với gợi ý "Sửa lỗi công thức trước khi tạo trường".
- Không cho tạo vòng phụ thuộc giữa các trường công thức.
- Xem trước kết quả trên 5 dòng đầu của kiểu xem đang mở (§4.3), tính lại mỗi khi công thức đổi. Lỗi thì không xem trước.
- "Bắt buộc" khóa với trường tính toán: "Trường tính toán do hệ thống điền."
- Liên kết:
  - "Giới hạn lựa chọn theo kiểu xem": "Chỉ để gọn danh sách chọn, không phải quyền";
  - "Có thể liên kết tới bảng đồng bộ chỉ đọc, như bảng Nhân viên."
- Thẻ Nâng cao:
  - "Đánh chỉ mục": "Lọc nhanh hơn nhiều, nhưng thêm, sửa, xóa dòng chậm hơn";
  - "Không cho trùng giá trị": "Báo lỗi khi nhập giá trị đã có";
  - "Trường nhạy cảm": "Mặc định ẩn với mọi vai trò trừ người quản lý bảng".
- Quyền theo trường (ẩn, chỉ đọc, sửa được) do máy chủ áp ở mọi đường đọc (§4.5 bước 5).

## Trạng thái
- Hộp đóng; hộp mở ở thẻ Cơ bản hoặc Nâng cao; danh sách kiểu đang mở.
- Trình soạn công thức mở hoặc đóng. Công thức hợp lệ (có xem trước 5 dòng) hoặc có lỗi (bấm vào ô mã để vào trạng thái lỗi; bấm "Sửa thành “Bảo trì đến”" để quay lại).
- Công tắc "Bắt buộc" bật được (kiểu thường) hoặc bị khóa (trường tính toán).
- Đổi kiểu trường đang chạy nền.
- Không có quyền: lưới không có cột "+".

## Liên quan
- Màn: 3a (lưới, cột "+"), 4a (xóa trường thì báo công thức và trang phụ thuộc; tự chụp trước khi đổi cấu trúc), 1d (công thức Số ngày quá hạn, Tình trạng), 3e (điều kiện viết bằng cú pháp công thức), 4c, 4b (trường nhạy cảm không đi ra ngoài).
- Quyết định: D1, D5; ADR 0002, 0006.
- Kế hoạch: §4.1 (`field_types`), §4.3, §4.5, §6 G1, G3, §8 (đổi cấu trúc lúc chạy), §9.
- Hàm tra cứu giá trị theo ngày hiệu lực trên bảng lịch sử đã có trong G3 (bổ sung từ §11.2); màn này chưa vẽ ví dụ dùng hàm đó.

## Nghiệm thu
- [ ] Tạo trường công thức "Tình trạng" như mockup. Lưới hiện đúng Trống / Có lịch / Bảo trì; Phòng họp 2C hiện "Bảo trì" khi Bảo trì đến còn sau hôm nay.
- [ ] Công thức dùng trường không có, hoặc thiếu ")", báo lỗi đúng vị trí (dòng, cột, gạch chân) và không tạo được trường.
- [ ] Trình soạn hiện kết quả công thức trên 5 dòng đầu, đúng như lưới sau khi tạo trường.
- [ ] Bật "Bắt buộc" cho trường Phụ trách: thêm dòng trống Phụ trách bị chặn ở lưới, biểu mẫu, nhập tệp (4b), API và luồng.
- [ ] Tắt "Cho trợ lý đọc trường này": trợ lý không đọc được trường đó, kể cả khi người hỏi có quyền xem.
- [ ] Bộ kiểm thử tấn công: không chèn được SQL qua công thức hay giá trị.
- [ ] 118 hàm có kiểm thử đối chiếu với ví dụ trong kiểm thử MIT của Baserow. Đợt 1 khoảng 60 hàm.
- [ ] Trường Đếm của Phòng họp 3A là 27. Thêm một dòng Lịch đặt phòng liên kết tới 3A thì thành 28, không phải sửa cấu hình.
- [ ] Trường nhạy cảm không hiện với nhân viên ở lưới, chi tiết dòng, tệp xuất (4b), webhook (4c) và trợ lý.
- [ ] Đã bật "Không cho trùng giá trị": nhập giá trị đã có thì báo lỗi.
- [ ] Đổi kiểu một trường đã có dữ liệu thì chạy nền và tạo ảnh chụp "Trước khi đổi kiểu trường …" ở 4a.
- [ ] Trường hệ thống (Tạo lúc, Số tự tăng) không sửa được qua lưới hay API.
- [ ] Mọi lệnh đổi cấu trúc chạy bằng role `kobo_ddl` trong schema `kobo_data` và ghi `audit_events`.
