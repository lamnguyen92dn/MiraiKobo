# 3c · Kiểu xem và bộ lọc

- **Mockup:** [docs/mockups/src/screens/Views.jsx](../mockups/src/screens/Views.jsx)
- **Giai đoạn:** G4 (§6 G4)
- **Gói:** Không có (màn nền tảng)
- **Người dùng:** người có quyền xem bộ dữ liệu.
  - Kiểu xem chung: mọi người xem được bảng đều thấy; chỉ người có quyền quản lý mới tạo và sửa.
  - Kiểu xem riêng: mọi người xem được bảng đều tạo được; chỉ chủ sở hữu thấy.
  - Kiểu xem khóa: chỉ người quản lý gói sửa bộ lọc và cột.
- **Đường vào:** Bảng dữ liệu (3a) › nút chọn kiểu xem ở đầu thanh công cụ.

## Mục đích
Cho người dùng xem cùng một bảng theo nhiều cách: lưới, thẻ, kanban, lịch, dòng thời gian, biểu mẫu. Mỗi kiểu xem giữ bộ lọc, sắp xếp, trường hiện và cách tô màu riêng.

## Bố cục
- **Đầu trang:** "Phòng Tổng hợp › Bảng dữ liệu", tiêu đề "Yêu cầu sửa chữa", nút "Hướng dẫn" (kiểu xem chung và riêng, kiểu xem đã khóa, kéo đổi thứ tự), nút "Thêm yêu cầu".
- **Thanh công cụ kiểu xem:**
  - nút tên kiểu xem đang mở, nút ⋯ "Tùy chọn kiểu xem", nhãn "Chung", "Đã khóa" (có biểu tượng khóa) hoặc "Riêng của tôi";
  - nút "N bộ lọc", "1 sắp xếp";
  - nút riêng theo loại. Kanban: "Xếp theo Trạng thái", "Tùy chỉnh thẻ", "Tô màu 1". Lịch: "Hiện theo trường “Hạn”", "Nhãn", "Tô màu". Dòng thời gian: "Cài đặt ngày", "Nhãn", "Theo ngày" (mở danh sách), "Tô màu". Thẻ: "Tùy chỉnh thẻ", "Tô màu";
  - nút "Chia sẻ kiểu xem", nút tìm.
- **Hộp "Chọn kiểu xem":**
  - ô "Tìm kiểu xem…";
  - nhóm Chung: Tất cả (Lưới), Theo trạng thái (Kanban), Lịch hạn xử lý (Lịch), Tiến độ (Dòng thời gian), Ảnh hiện trường (Thẻ), Báo hỏng (Biểu mẫu), Báo cáo tuần (Đã khóa);
  - nhóm Riêng của tôi: Việc tôi phụ trách (Kanban);
  - mỗi mục có tay nắm để kéo đổi thứ tự;
  - phần "Tạo kiểu xem" với 6 loại: Lưới, Thẻ, Biểu mẫu, Kanban, Lịch, Dòng thời gian.
- **Hộp "Tạo kiểu xem <loại> mới":**
  - ô "Tên", mặc định "Kanban 2"…;
  - "Ai thấy kiểu xem này": Chung / Riêng của tôi;
  - tùy chọn theo loại: Thẻ có "Ảnh bìa"; Kanban có "Xếp cột theo trường (một lựa chọn)"; Lịch có "Hiện theo trường ngày"; Dòng thời gian có "Ngày bắt đầu", "Ngày kết thúc";
  - nút "Tạo kiểu xem", "Hủy".
- **Menu ⋮:** "Xuất kiểu xem (CSV, Excel, JSON)" (ở kiểu Lịch là "Xuất kiểu xem (CSV, Excel, JSON, ICS)"), "Nhân bản kiểu xem", "Chép cấu hình từ kiểu xem khác", "Giá trị mặc định khi thêm dòng", "Đổi tên", "Chuyển thành riêng của tôi", "Khóa kiểu xem", "Webhook", "Xóa kiểu xem".
- **Hộp Bộ lọc:**
  - mỗi dòng gồm: Khi / và / hoặc, trường, toán tử, giá trị, nút xóa; có nhóm lồng;
  - các nút "+ Thêm bộ lọc vào nhóm", "+ Thêm bộ lọc", "+ Thêm nhóm bộ lọc", "Chép từ kiểu xem khác";
  - số dòng khớp trên tổng số dòng của bảng: "9 / 41 dòng khớp" ở các kiểu xem chung, "2 / 41 dòng khớp" ở kiểu xem riêng.
  - Bộ lọc mẫu của các kiểu xem chung (4 bộ lọc): Khi Đơn vị yêu cầu thuộc "đơn vị của tôi và cấp dưới"; và Trạng thái khác Đã hủy; và nhóm (Khi Trạng thái khác Hoàn thành, hoặc Hạn trong 7 ngày qua). Kiểu xem riêng thêm điều kiện đầu "Phụ trách là tôi (người đang xem)" (5 bộ lọc).
- **Băng thông tin:** hiện khi mở kiểu xem khóa hoặc kiểu xem riêng.
- **Vùng nội dung theo loại:**
  - Kanban: cột Mới (2), Đang xử lý (2), Chờ vật tư (3), Hoàn thành (2); kiểu xem riêng chỉ còn YC-0412 ở Mới và YC-0409 ở Đang xử lý. Thẻ có mã, tên, nơi, mức độ, "Hạn dd/mm" (đỏ khi quá hạn và chưa xong), người phụ trách. Phiếu Khẩn chưa xong có viền đỏ bên trái. Nút "+ Thêm thẻ", "+ Thêm cột";
  - Lịch: "Tháng 12 2026", nút Tháng trước, "Hôm nay", Tháng sau. Ô hôm nay ghi "· hôm nay". Phiếu nằm ở ngày Hạn, tô màu theo trạng thái;
  - Dòng thời gian: 27/11 đến 16/12, mỗi phiếu là một thanh từ Ngày báo tới Hạn (phiếu báo trước 27/11 như YC-0393 bắt đầu từ mép trái), cột hôm nay tô xanh;
  - Thẻ: ảnh bìa (số ảnh), mã, tên, nơi, trạng thái.

## Dữ liệu
- `views`: bộ dữ liệu, loại, tên, cấu hình (lọc lồng nhóm, sắp xếp, gom nhóm, trường ẩn, tổng hợp), chủ sở hữu khi là kiểu xem riêng, cờ khóa. Danh sách `view_types`: grid, gallery, kanban, calendar, timeline, form (§4.1).
- Bảng mẫu "Yêu cầu sửa chữa" (nhóm bảng Hành chính, 41 dòng). Bộ lọc mẫu giữ 9 phiếu: YC-0393, YC-0398, YC-0401, YC-0403, YC-0405, YC-0407, YC-0409, YC-0410, YC-0412. Các dòng còn lại đã Hoàn thành trước đó hoặc Đã hủy. Trường:
  - Mã, Tên, Vị trí, Trạng thái (chọn một: Mới, Đang xử lý, Chờ vật tư, Hoàn thành, Đã hủy), Mức độ (Khẩn, Thường, Thấp);
  - Ngày báo, Hạn, Phụ trách (người), Đơn vị yêu cầu, Ảnh hiện trường (tệp).
- Toán tử MiraiKobo thêm:
  - "đơn vị của tôi và cấp dưới", đi theo `units.parent_id`;
  - "tôi (người đang xem)".
- Bộ lọc của kiểu xem chạy ở máy chủ, sau phạm vi dòng của chuỗi kiểm quyền (§4.5 bước 4).
- Kéo thẻ hoặc kéo thanh là sửa dòng, ghi `row_history`.
- Xuất theo kiểu xem ở 4b; webhook ở 4c.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn kiểu xem, tìm kiểu xem | Người xem | Mở kiểu xem đó |
| Kéo tay nắm trong danh sách | Người quản lý (nhóm Chung), chủ sở hữu (nhóm Riêng) | Đổi thứ tự kiểu xem |
| Tạo kiểu xem Chung | Người quản lý | Kiểu xem mới hiện với mọi người xem được bảng |
| Tạo kiểu xem Riêng của tôi | Người xem | Kiểu xem chỉ người tạo thấy |
| Sửa bộ lọc, "Chép từ kiểu xem khác" | Người có quyền sửa kiểu xem đó | Lưu cấu hình, cập nhật số dòng khớp |
| Kéo thẻ kanban sang cột khác | Người sửa được trường Trạng thái | Đổi Trạng thái, ghi lịch sử dòng |
| Kéo cột kanban | Người quản lý | Đổi thứ tự lựa chọn của trường |
| Kéo phiếu trên lịch sang ngày khác | Người sửa được trường Hạn | Đổi Hạn |
| Kéo hai đầu thanh dòng thời gian | Người sửa được hai trường ngày | Đổi Ngày báo hoặc Hạn |
| "Thêm yêu cầu", "+ Thêm thẻ" | Người sửa | Thêm dòng, điền "Giá trị mặc định khi thêm dòng" của kiểu xem |
| "Khóa kiểu xem" | Người quản lý gói | Kiểu xem thành khóa |
| "Chuyển thành riêng của tôi" | Người có quyền sửa kiểu xem | Kiểu xem chuyển sang nhóm Riêng |
| "Xóa kiểu xem" | Người có quyền sửa kiểu xem | Vào thùng rác 4a |
| "Chia sẻ kiểu xem" | Người có quyền chia sẻ kiểu xem | Lấy liên kết trong công ty, có ngày hết hạn; người mở phải đăng nhập và có quyền xem bảng (như 3a) |
| "Xuất kiểu xem", "Webhook" | Theo quyền ở 4b, 4c | Mở 4b hoặc 4c. Ở kiểu Lịch, xuất được tệp ICS để mở trong Outlook |

## Quy tắc và thông báo
- Gợi ý của nhãn "Đã khóa" (rê chuột hoặc focus): "Kiểu xem đã khóa. Chỉ người quản lý gói sửa được bộ lọc và cột."
- Gợi ý của nhãn "Riêng của tôi": "Kiểu xem riêng, chỉ bạn thấy. Thay đổi bộ lọc ở đây không ảnh hưởng người khác."
- Biểu tượng (?) cạnh "Ai thấy kiểu xem này" trong hộp tạo: "Chung: mọi người có quyền xem bảng đều thấy, người có quyền quản lý mới sửa được. Riêng: chỉ bạn thấy."
- Điều kiện theo loại: kanban cần một trường chọn một; lịch cần một trường ngày; dòng thời gian cần ngày bắt đầu và ngày kết thúc.
- Bộ lọc không phải quyền. Bỏ hết bộ lọc vẫn không thấy dòng ngoài phạm vi dòng hay trường bị ẩn.
- Người chỉ được đọc một trường thì không kéo thẻ hay kéo thanh làm đổi trường đó.
- Kiểu xem nào chưa làm xong thì không mở cho người dùng (§8).
- Không có liên kết công khai hay đường dẫn đăng ký lịch không cần đăng nhập. Lịch ra Outlook bằng tệp ICS xuất từ kiểu xem.
- Kiểu xem cây chỉ có ở mục "Tạo kiểu xem" khi bảng có trường liên kết cha. Bảng Yêu cầu sửa chữa không có trường này nên danh sách tạo chỉ có 6 loại.

## Trạng thái
- Sáu loại kiểu xem; các hộp Chọn kiểu xem, Tạo kiểu xem, menu ⋮, Bộ lọc đóng hoặc mở.
- Kiểu xem khóa: bộ lọc và cột chỉ đọc với người không phải quản lý gói.
- Kiểu xem riêng: có thêm điều kiện "Phụ trách là tôi (người đang xem)".
- Không có dòng khớp, đang tải: chưa vẽ.
- Không có quyền xem bảng: không mở được kiểu xem nào.

## Liên quan
- Màn: 3a (lưới), 3d (kiểu xem Biểu mẫu "Báo hỏng"), 4b (xuất kiểu xem, ICS), 4c (webhook), 4a (kiểu xem đã xóa), 6f (báo cáo là kiểu xem khóa), 1d (dịch vụ lọc theo trường công thức).
- Quyết định: D0 (lưới, thẻ, biểu mẫu chép được từ Baserow; kanban, lịch, dòng thời gian, kiểu xem riêng, tô màu là premium nên tự viết); ADR 0001. Kiểu xem khóa học theo NocoDB.
- Kế hoạch: §4.1 (`view_types`), §4.5, §5 (G4 `views`), §6 G4, §9.
- Kiểu xem cây và liên kết chia sẻ có hạn (§6 G4, phần bổ sung từ §11.2) vẽ ở 6g (cây thư mục, chia sẻ có hạn).

## Nghiệm thu
- [ ] Bảng Yêu cầu sửa chữa (41 dòng) với bộ lọc mẫu hiện đúng 9 phiếu ở cả 6 kiểu xem.
- [ ] Kéo YC-0412 từ Mới sang Đang xử lý: Trạng thái đổi, lịch sử dòng ghi người và lúc. Người chỉ đọc trường Trạng thái không kéo được.
- [ ] Bộ lọc mẫu ("đơn vị của tôi và cấp dưới", Trạng thái khác Đã hủy, nhóm Trạng thái khác Hoàn thành hoặc Hạn trong 7 ngày qua) cho "9 / 41 dòng khớp", và kanban hiện đúng 9 thẻ đó. Ngày 04/12/2026: YC-0398 (Hạn 30/11) và YC-0403 (Hạn 02/12) đã Hoàn thành vẫn khớp nhờ Hạn trong 7 ngày qua.
- [ ] Kiểu xem riêng "Việc tôi phụ trách" của Phạm Thu Hà cho "2 / 41 dòng khớp": YC-0412 (Mới) và YC-0409 (Đang xử lý).
- [ ] Kiểu xem riêng "Việc tôi phụ trách" của Phạm Thu Hà không xuất hiện với người khác, kể cả qua API.
- [ ] Kiểu xem khóa "Báo cáo tuần": chuyên viên không sửa được bộ lọc và cột, người quản lý gói sửa được.
- [ ] Toán tử "đơn vị của tôi và cấp dưới" lấy đúng đơn vị con theo `units.parent_id`.
- [ ] Bỏ mọi bộ lọc vẫn không thấy dòng ngoài phạm vi dòng.
- [ ] Tệp ICS xuất từ kiểu xem "Lịch hạn xử lý" mở được trong Outlook, mỗi phiếu là một sự kiện ở ngày Hạn.
- [ ] Liên kết "Chia sẻ kiểu xem" bắt người mở đăng nhập và hết hiệu lực sau ngày hết hạn.
- [ ] "Chép cấu hình từ kiểu xem khác" chép đủ bộ lọc lồng nhóm, sắp xếp, trường ẩn.
- [ ] Xóa một kiểu xem: kiểu xem vào thùng rác 4a và khôi phục được trong 72 giờ.
