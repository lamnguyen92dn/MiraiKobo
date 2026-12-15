# 4c · Webhook

- **Mockup:** [docs/mockups/src/screens/Webhooks.jsx](../mockups/src/screens/Webhooks.jsx)
- **Giai đoạn:** G6, phần webhook gửi ra (§6 G6; §5 `webhook_subscriptions`, `webhook_deliveries`)
- **Gói:** Không có (màn nền tảng)
- **Người dùng:** người quản lý bảng (đơn vị có quyền Quản lý gói hoặc quyền quản lý trên bộ dữ liệu). Webhook chạy với quyền của người tạo, được kiểm lại mỗi lần gửi.
- **Đường vào:**
  - nút "Webhook N" trên thanh công cụ của bảng;
  - menu ⋮ của kiểu xem › "Webhook" (3c).
  - Đường dẫn trên mockup: "Phòng Tổng hợp / Bảng dữ liệu / Yêu cầu sửa chữa"; thanh bên sáng mục "Bảng dữ liệu".

## Mục đích
Báo cho hệ thống khác khi dòng, trường hoặc kiểu xem của một bảng thay đổi. Chỉ gửi tới máy chủ đã khai. Mỗi lần gửi đều được ký và ghi nhật ký.

## Bố cục
- **Đầu trang:** tiêu đề "Webhook", "3 / 10 webhook của bảng", nút "Hướng dẫn" (ngăn kéo: mục đích, "Giới hạn an toàn", gọi thử), nút "Tạo webhook".
- **Thanh công cụ bảng:** "Lưới · Tất cả phiếu", Lọc, Sắp xếp, Gom nhóm, Ẩn trường, Chia sẻ kiểu xem, "Webhook 3" (đang chọn).
- **Danh sách webhook** (bảng, bấm một dòng để mở): "Báo hệ thống quản lý tài sản" (`tai_san`), "Đẩy tin sang Teams kênh Hành chính" (`teams_hanh_chinh`), "Báo sang kho vật tư" (POST tới `kho_vat_tu`, đã tự tắt). Cột:
  - Tên; Đích "phương thức · mã máy chủ › đường dẫn";
  - Sự kiện: "Gửi mọi sự kiện" hoặc "Gửi khi có N sự kiện";
  - Lần gọi cuối: lúc và mã kết quả;
  - Trạng thái: "Đang bật", "Đang tắt" hoặc "Đã tự tắt".
- **Chi tiết webhook:** tên, chip trạng thái, thẻ "Sửa" / "Nhật ký gọi" (kèm số lần gọi).
- **Thẻ Sửa:**
  - khi tự tắt: ô cảnh báo "Webhook đã tự tắt" (có liên kết mở nhật ký gọi) và nút "Bật lại";
  - ô Tên, công tắc "Đang bật"; Phương thức, "Máy chủ đã khai" (chỉ hiện mã, chọn trong danh sách), Đường dẫn trên một hàng;
  - công tắc "Dùng tên trường thay cho mã trong dữ liệu gửi" (gợi ý (?) có ví dụ);
  - "Sự kiện nào gửi webhook?": nút chọn "Gửi mọi sự kiện" / "Tự chọn từng sự kiện". Chế độ mọi sự kiện ghi "Gửi mọi sự kiện của dòng, trường và kiểu xem trong bảng. Trường nhạy cảm vẫn không được gửi.";
  - 10 sự kiện có ô chọn, xếp ba cột Dòng, Trường, Kiểu xem: `rows.created`, `rows.updated` (lọc "Chỉ khi các trường này đổi…", ví dụ "Khi đổi: Trạng thái, Phụ trách"), `rows.deleted`, `field.created`, `field.updated`, `field.deleted`, `view.created`, `view.updated`, `view.deleted`, `view.rows_entered` ("Chọn kiểu xem…");
  - "Tiêu đề bổ sung" (gợi ý (?) về mã hóa): các cặp tên và giá trị, nút xóa, hàng trống để thêm;
  - "Ký và gửi lại": Khóa ký `whsec_••••••••3f2a` · trong kho bí mật · "Xoay khóa"; Tiêu đề ký `webhook-id · webhook-timestamp · webhook-signature`; Gửi lại khi lỗi; Tự tắt;
  - chân khối: nút "Gọi thử", "Xóa webhook" (hộp xác nhận "Xóa webhook?" / "Webhook “<tên>” sẽ bị xóa và ngừng gửi sự kiện. Không hoàn tác được."), nút "Lưu".
- **Thẻ Nhật ký gọi:**
  - "N lần gọi gần nhất · M thành công", "Giữ nhật ký 30 ngày";
  - bảng lần gọi, cột Sự kiện, Đích, Lúc, Lần thử, Kết quả. Mỗi lần gọi gồm: loại sự kiện, "mã máy chủ › đường dẫn", lúc · lần thử ("lần n/5"), mã kết quả. Lần lỗi ghi lúc gửi lại kế tiếp ("Sẽ gửi lại sau 15 phút."); lần cuối của sự kiện thứ 5 lỗi liên tiếp ghi "Đã gửi đủ 5 lần. 5 sự kiện liên tiếp đều lỗi: webhook tự tắt.";
  - webhook đã tự tắt thì dòng tóm tắt thêm "· 5 sự kiện lỗi liên tiếp";
  - mở ra thì thấy Yêu cầu (có tiêu đề ký; giá trị `Authorization` hiện "••••••") và Phản hồi.
- **Cột phải:**
  - "Gọi thử": kết quả, yêu cầu, phản hồi; chưa gọi thì ghi "Chưa gọi thử." kèm câu hướng dẫn;
  - "Mẫu dữ liệu gửi": JSON `rows.updated` theo tên trường hoặc mã trường: `table_id`, `group_id` (nhóm bảng), `unit_id` (đơn vị), `webhook_id`, `event_id`, `event_type`, `items` (Mã, Nội dung, Trạng thái, Mức độ, Phụ trách, Hạn của YC-0393) và `old_items`.
- **"Giới hạn an toàn"** (4 dòng) nằm trong ngăn kéo Hướng dẫn.

## Dữ liệu
- `webhook_subscriptions`: bảng nguồn, sự kiện, điều kiện (trường cần đổi, kiểu xem), mã máy chủ, đường dẫn, phương thức, cách đặt tên trường, khóa ký, số lần gửi lại, trạng thái, người tạo.
- `webhook_deliveries`: từng lần gọi, lần thử, yêu cầu, phản hồi, thời gian. Giữ 30 ngày.
- Gửi lại: mỗi sự kiện gửi tối đa 5 lần (lần đầu và 4 lần gửi lại, giãn 1, 5, 15, 60 phút). Webhook tự tắt khi 5 sự kiện liên tiếp đều lỗi (§6 G6).
- Dữ liệu gửi nói nhóm bảng và đơn vị bằng `group_id`, `unit_id` (không dùng `database_id`, `workspace_id`).
- Gửi và gửi lại chạy bằng `jobs` (§4.4).
- Máy chủ đã khai lấy từ cấu hình hệ thống (nguyên tắc 5), ví dụ `tai_san`, `teams_hanh_chinh`, `kho_vat_tu`.
- Khóa ký và giá trị tiêu đề lưu mã hóa bằng khóa chủ của máy chủ, cùng cơ chế với kho bí mật của plugin (`docs/chuan_plugin.md` §6, kho bí mật).
- Ký theo Standard Webhooks: `webhook-signature = v1,` + base64(HMAC-SHA256). `webhook-id` giữ nguyên khi gửi lại.
- Dữ liệu dòng đọc qua `data/access.py` với quyền người tạo. Trường nhạy cảm luôn bị bỏ.
- Webhook tự tắt sinh thông báo loại "Webhook bị tắt" (4d).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| "Tạo webhook" | Người quản lý bảng | Thêm webhook mới, mở thẻ Sửa |
| Bấm một webhook | Người quản lý bảng | Mở chi tiết |
| Chọn máy chủ, nhập đường dẫn | Người quản lý bảng | Chỉ chọn trong danh sách mã máy chủ đã khai |
| Đổi chế độ sự kiện, tick sự kiện, chọn trường hoặc kiểu xem | Người quản lý bảng | Đổi điều kiện gửi |
| Bật/tắt "Dùng tên trường thay cho mã" | Người quản lý bảng | Đổi "Mẫu dữ liệu gửi" |
| "Xoay khóa" | Người quản lý bảng | Tạo khóa ký mới trong kho bí mật |
| "Gọi thử" | Người quản lý bảng | Gửi một dòng mẫu, hiện yêu cầu và phản hồi |
| "Bật lại" rồi "Lưu" | Người quản lý bảng | Webhook đang tự tắt được bật lại |
| Công tắc "Đang bật" rồi "Lưu" | Người quản lý bảng | Bật hoặc tắt webhook |
| "Xóa webhook" | Người quản lý bảng | Hộp xác nhận, rồi xóa webhook |
| Mở một lần gọi trong nhật ký | Người quản lý bảng | Xem yêu cầu và phản hồi |

## Quy tắc và thông báo
- Chỉ gửi tới mã máy chủ đã khai. Không có ô URL tự do, chỉ có đường dẫn sau máy chủ.
- Chú thích sự kiện: "“Dòng được sửa” chỉ gửi khi giá trị của các trường đã chọn thay đổi."
- Chú thích tên trường: "Bật: "Trạng thái": "Chờ vật tư". Tắt: "field_1024": "Chờ vật tư"."
- Tiêu đề bổ sung: "Giá trị tiêu đề lưu mã hóa và không đi theo khi xuất gói. Muốn dùng mã bí mật thì chọn từ kho bí mật."
- Gửi lại khi lỗi: "Mỗi sự kiện gửi tối đa 5 lần: lần đầu và 4 lần gửi lại sau 1, 5, 15, 60 phút".
- Tự tắt: "Khi 5 sự kiện liên tiếp đều lỗi, báo người tạo webhook".
- Cảnh báo khi tự tắt: "Webhook đã tự tắt vì 5 sự kiện liên tiếp đều gửi lỗi. Xem nhật ký gọi để tìm nguyên nhân, rồi bấm Bật lại. Nhớ bấm Lưu sau khi bật."
- Công tắc bật (gợi ý (?)): "Tắt thì sự kiện mới không được gửi; sự kiện đã xếp hàng vẫn ghi vào nhật ký là Bỏ qua."
- Gọi thử: "Bấm “Gọi thử” để gửi một dữ liệu mẫu tới máy chủ đã khai và xem phản hồi. Lần gọi thử không ghi vào nhật ký chính thức."
- Gọi thử vẫn lỗi: "Máy chủ <mã> vẫn trả lỗi. Chưa nên bật lại."
- "Giới hạn an toàn" (ngăn kéo Hướng dẫn):
  - "Chỉ gửi tới máy chủ đã khai trong cấu hình hệ thống.";
  - "Không gửi trường nhạy cảm (như Lương), kể cả khi chọn “Gửi mọi sự kiện”.";
  - "Tối đa 10 webhook mỗi bảng, 200 sự kiện mỗi lần gửi; dữ liệu lớn hơn được chia lô.";
  - "Webhook chạy với quyền của người tạo, kiểm lại mỗi lần gửi."
- Webhook chỉ báo tin ra ngoài (ví dụ "Báo sang kho vật tư" là POST tới `kho_vat_tu`, không phải đồng bộ). Mọi kết nối nguồn ngoài vẫn chỉ đọc (D4, ADR 0005).

## Trạng thái
- **Webhook:** "Đang bật", "Đang tắt", "Đã tự tắt" (kèm cảnh báo và "Bật lại").
- **Gọi thử:** chưa gọi, thành công ("200 OK · 176 ms"), lỗi ("503 · 1,2 giây").
- **Chế độ:** mọi sự kiện hoặc tự chọn. Dữ liệu gửi theo tên trường hoặc theo mã.
- **Nhật ký:** từng lần gọi đóng hoặc mở; mã thành công hoặc lỗi; lần thử "n/5".
- **Không có quyền:** không thấy nút "Webhook" trên thanh công cụ.

## Liên quan
- Màn: 3c (menu ⋮ › Webhook), 3a, 3e (webhook vào là một kích hoạt của luồng; gọi HTTP là một bước), 1c (máy chủ đã khai), 4d (thông báo "Webhook bị tắt").
- Tài liệu lõi: nhận webhook cho plugin, khóa ký, xoay khóa, kho bí mật (`docs/thiet_ke_plugin_rang_buoc.md` §8, §8.1; `docs/chuan_plugin.md` §6).
- Quyết định: D3, D4; ADR 0004, 0005.
- Kế hoạch: §4.4, §5 (G6), §6 G6 ("Webhook gửi ra"), §10 (webhook có điều kiện và gửi lại, học NocoDB).
- Cần bổ sung: Không có.

## Nghiệm thu
- [ ] Không tạo được webhook tới địa chỉ ngoài danh sách máy chủ đã khai. Giao diện không có ô URL; API từ chối.
- [ ] Đổi Trạng thái YC-0393 từ "Đang xử lý" sang "Chờ vật tư": webhook "Báo hệ thống quản lý tài sản" gửi `rows.updated` có `items` và `old_items`. Đổi trường Vị trí thì không gửi.
- [ ] Chữ ký kiểm đúng bằng thư viện Standard Webhooks với khóa đang dùng. Sau "Xoay khóa", chữ ký dùng khóa mới.
- [ ] Máy chủ trả 502: gửi lại sau 1, 5, 15, 60 phút, tối đa 5 lần mỗi sự kiện, giữ nguyên `webhook-id`, nhật ký ghi "lần n/5" cho từng lần.
- [ ] 5 sự kiện liên tiếp đều lỗi (mỗi sự kiện đã gửi đủ 5 lần): webhook tự tắt; người tạo nhận thông báo "Webhook bị tắt" ở 4d. Một sự kiện gửi được ở giữa thì đếm lại từ 0.
- [ ] Dữ liệu gửi có `group_id`, `unit_id`, không có `database_id`, `workspace_id`.
- [ ] Trường nhạy cảm không có trong dữ liệu gửi, kể cả ở chế độ "Gửi mọi sự kiện".
- [ ] Người tạo mất quyền xem bảng: lần gửi kế tiếp không gửi dữ liệu và ghi nhật ký.
- [ ] Bảng đã có 10 webhook thì không tạo thêm được.
- [ ] "Gọi thử" không thêm mục nào vào thẻ "Nhật ký gọi".
- [ ] Giá trị tiêu đề và khóa ký không bao giờ trả về qua API, không có trong tệp xuất gói.
