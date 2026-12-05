# 3a · Bảng dữ liệu

- **Mockup:** [docs/mockups/src/screens/Tables.jsx](../mockups/src/screens/Tables.jsx)
- **Giai đoạn:** G1 (§6 G1; lưu trữ §4.2; quyền §4.5). Bộ lọc lồng nhóm Và/Hoặc, gom nhóm và dòng tóm tắt chân cột trên mockup là phần của G4, vẽ sẵn trên lưới G1 (G1 chỉ có bộ lọc một tầng và sắp xếp).
- **Gói:** Không có (màn nền tảng). Bảng mẫu thuộc gói Đặt phòng họp.
- **Người dùng:** người có quyền xem bộ dữ liệu theo chuỗi kiểm quyền (§4.5). Ba mức dùng trong tài liệu này:
  - *người xem*: thấy bảng, chỉ thấy các trường được cấp;
  - *người sửa*: sửa ô, thêm dòng, bình luận;
  - *người quản lý bảng*: đơn vị được giao gói với quyền Quản lý (mockup: Phòng Tổng hợp) hoặc được cấp quyền quản lý trên bộ dữ liệu. Sửa trường, kiểu xem chung, quyền.
- **Đường vào:** thanh bên › nhóm của đơn vị › "Bảng dữ liệu", rồi chọn bảng trong cây.

## Mục đích
Cho đơn vị xem và sửa dữ liệu của bảng nội bộ trên lưới như Airtable (D1). Mở chi tiết từng dòng để xem lịch sử và bình luận có nhắc tên.

## Bố cục
- **Đầu trang:** đường dẫn "Phòng Tổng hợp › Bảng dữ liệu › Hành chính", tên bảng, nhãn "Thuộc gói Đặt phòng họp", dòng mô tả "Bảng nội bộ của Phòng Tổng hợp. Phòng khác chỉ xem được 6 trường.", nút "Quyền".
- **Cây "Nhóm bảng"** (cột trái):
  - nhóm bảng Hành chính (biểu tượng thư mục, nút ⋯) gồm 5 bảng: Danh mục phòng họp (7 dòng), Lịch đặt phòng (128 dòng), Văn phòng phẩm, Yêu cầu sửa chữa (41 dòng), Nhà cung cấp; rồi "+ Tạo bảng";
  - nhóm "Nhân sự (nguồn ngoài)" có dấu 🔒, gồm bảng đồng bộ Nhân viên, Phòng ban;
  - cuối cây là mục "Thùng rác".
- **Thanh công cụ kiểu xem:** nút chọn kiểu xem "Lưới · Tất cả phòng"; các nút "Lọc 3", "Sắp xếp", "Gom nhóm 1", "Ẩn 3 trường", "Chiều cao", "Chia sẻ kiểu xem"; ô "Tìm trong kiểu xem". Mỗi nút mở một hộp nổi:
  - Lọc dòng: điều kiện Khi / Và / Hoặc, có nhóm lồng (G4; ở G1 chỉ có một tầng điều kiện); các nút "Chép từ kiểu xem khác", "+ Thêm điều kiện", "+ Thêm nhóm điều kiện", "+ Thêm điều kiện vào nhóm";
  - Sắp xếp: "Chưa sắp xếp", ô "Chọn trường để sắp xếp";
  - Gom nhóm theo: trường và thứ tự (A → Z), "+ Thêm cấp gom nhóm" (G4);
  - Ẩn trường: ô "Tìm trường", công tắc từng trường, "Ẩn hết", "Hiện hết";
  - Chiều cao dòng: Nhỏ / Vừa / Lớn;
  - "Chia sẻ kiểu xem trong công ty": nhãn 🔒 "Cần đăng nhập", đường dẫn trong MiraiKobo `kobo.local/v/phong-hop-tat-ca` (đường dẫn nội bộ, mở ra vẫn qua màn đăng nhập) và nút "Chép", ô "Hết hạn" (31/12/2026), nút "Thu hồi liên kết".
- **Lưới:**
  - cột "#" kèm nút mở rộng dòng; cột chính "Tên phòng" cố định; mỗi cột có biểu tượng kiểu trường; cột "+" để thêm trường;
  - dòng tiêu đề nhóm "Tầng N · n dòng · tổng X chỗ"; dòng "+" để thêm dòng;
  - chân lưới tóm tắt từng cột (dòng tóm tắt là phần G4): "7 dòng", "Duy nhất 4", "Tổng 144", "Có giá trị 100%", "Duy nhất 2", "TB 13,3", "Trống 3".
- **Hộp chi tiết dòng** (bấm một dòng):
  - đầu hộp: "Danh mục phòng họp · dòng N", tên dòng, các nút Dòng trước, Dòng sau, ⋯, Đóng;
  - bên trái: trường kèm kiểu ("Tầng · Chọn một", "Lượt đặt tháng này · Đếm, từ liên kết Lịch đặt phòng"…). Trường tính toán chỉ đọc. Phần "▾ Trường ẩn trong kiểu xem này (3)" (Bảo trì đến, Lịch đặt phòng, Ghi chú nội bộ), rồi nút "+ Thêm trường";
  - bên phải: thẻ "Bình luận (n)" và "Lịch sử (n)".
- **Nút "Trợ lý"** nổi góc dưới.

## Dữ liệu
- `dataset_groups`: nhóm bảng Hành chính của Phòng Tổng hợp, chỉ để xếp, không mang quyền riêng.
- `datasets` loại `internal` (đơn vị sở hữu, gói, phạm vi dòng, cờ chỉ đọc) và `dataset_fields`. Dữ liệu nằm ở bảng thật `kobo_data.t_<id>`, cột `f_<id>`; liên kết dùng bảng nối `l_<field_id>` (§4.2, ADR 0002).
- Bảng mẫu "Danh mục phòng họp", 7 dòng, 10 trường:
  - Tên phòng (trường chính, văn bản), Tầng (chọn một), Sức chứa (số), Thiết bị (chọn nhiều), Phụ trách (người);
  - Lượt đặt (đếm qua liên kết Lịch đặt phòng);
  - Tình trạng (công thức, xem 3b): Trống / Có lịch hh:mm / Bảo trì;
  - Bảo trì đến (ngày; Phòng họp 2C: 09/12/2026), Lịch đặt phòng (liên kết tới bảng Lịch đặt phòng; 7 phòng có tổng 128 lịch đặt);
  - Ghi chú nội bộ (văn bản dài, chỉ Phòng Tổng hợp thấy).
- Kiểu xem "Lưới · Tất cả phòng" (`views`): bộ lọc 3 điều kiện, gom theo Tầng, ẩn Bảo trì đến, Lịch đặt phòng và Ghi chú nội bộ, chiều cao dòng, phép tóm tắt chân cột.
- `row_history` giữ 180 ngày. `row_comments` lưu người được nhắc tên, sinh `notifications`. Xóa dòng ghi `trash_items`. Mọi thay đổi ghi `audit_events`.
- Bảng đồng bộ Nhân viên, Phòng ban: `dataset_sources`, cờ chỉ đọc (D4).
- Quyền: `backend/app/data/access.py`, đủ 5 bước của §4.5. Trợ lý dùng công cụ đọc tự sinh cho bảng (§4.6).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn bảng trong cây | Người xem | Lưới mở kiểu xem mặc định |
| Sửa ô, thêm dòng bằng dòng "+" | Người sửa | Ghi dòng, thêm một mục `row_history` |
| Bấm dòng hoặc nút mở rộng | Người xem | Mở hộp chi tiết dòng |
| Dòng trước / Dòng sau | Người xem | Chuyển dòng theo thứ tự của kiểu xem |
| Viết bình luận, gõ @ | Người sửa | Lưu bình luận, gửi thông báo cho người được nhắc (4d) |
| Xóa dòng (menu ⋯) | Người sửa | Dòng vào thùng rác 72 giờ (4a) |
| Lọc, Sắp xếp, Gom nhóm, Ẩn trường, Chiều cao | Người quản lý bảng với kiểu xem chung | Lưu vào cấu hình kiểu xem (quy tắc kiểu xem ở 3c) |
| Chia sẻ kiểu xem › Chép | Người xem | Chép đường dẫn nội bộ của kiểu xem; người mở phải đăng nhập |
| Chia sẻ kiểu xem › Hết hạn, Thu hồi liên kết | Người quản lý bảng | Đổi ngày hết hạn hoặc làm liên kết ngừng mở được ngay |
| Tìm trong kiểu xem | Người xem | Chỉ hiện dòng khớp trong kiểu xem đang mở |
| Cột "+" hoặc "+ Thêm trường" | Người quản lý bảng | Mở hộp tạo trường (3b) |
| "+ Tạo bảng" | Người quản lý bảng | Mở hộp "Tạo bảng mới" (1a) |
| Nút "Quyền" | Người quản lý bảng | Đặt quyền trên đối tượng, phạm vi dòng, quyền theo trường (§4.5 bước 3–5). Mockup chưa vẽ hộp này |
| Mục "Thùng rác" | Người xem | Mở 4a |

## Quy tắc và thông báo
- Bảng đồng bộ không sửa được dữ liệu, chỉ thêm được trường tính toán. Chú thích trên cây:
  - "Đồng bộ một chiều từ CSDL nhân sự, chỉ đọc";
  - "Bảng đồng bộ: không sửa được dữ liệu, chỉ thêm trường tính toán".
- Trường tính toán (đếm, công thức) chỉ đọc ở lưới và ở hộp chi tiết.
- Trường ẩn theo quyền bị loại ngay ở máy chủ: không có trong lưới, chi tiết dòng, API, xuất, trợ lý. Trường nhạy cảm mặc định ẩn (§4.5 bước 5).
- Ẩn trường trong kiểu xem chỉ để gọn giao diện. Người có quyền vẫn thấy trường đó ở mục "Trường ẩn trong kiểu xem này".
- Chia sẻ kiểu xem không tạo liên kết công khai. Liên kết luôn bắt người mở đăng nhập và có hạn (§6 G4, §11.2): "Người mở phải đăng nhập MiraiKobo và có quyền xem bảng. Trường bị ẩn với họ vẫn ẩn. Hết hạn thì liên kết ngừng mở được."
- Hộp sắp xếp: "Sắp xếp theo một hay nhiều trường. Dòng mới vẫn hiện đúng chỗ."
- Thẻ Lịch sử: "Lịch sử thay đổi được lưu 180 ngày." Thời hạn đổi được (§5).
- Lưới phân trang ở máy chủ, tối đa 1000 dòng mỗi lần, có cuộn ảo (§8).

## Trạng thái
- **Hộp chi tiết:** đóng hoặc mở. Mở thẻ Lịch sử mặc định.
- **Bình luận rỗng:** "Chưa có bình luận về dòng này."
- **Chỉ đọc:** bảng đồng bộ (🔒); trường tính toán; người chỉ có quyền Sử dụng gói.
- **Không có quyền:** bảng không hiện trong cây, API trả lỗi quyền. Gói Ẩn thì không thấy cả nhóm.
- **Rỗng, đang tải, lỗi ô:** mockup chưa vẽ. Bảng rỗng vẫn hiện hàng tiêu đề và dòng "+". Giá trị sai kiểu báo lỗi ngay tại ô.

## Liên quan
- Màn: 3b (thêm trường), 3c (chọn kiểu xem, bộ lọc), 4a (thùng rác), 4b (nhập, xuất), 4c (webhook của bảng), 4d (thông báo nhắc tên), 1a (tạo bảng, bảng đồng bộ).
- Quyết định: D1, D4, D0 (bình luận dòng là phần premium của Baserow: MiraiKobo tự viết); ADR 0002, 0005.
- Kế hoạch: §4.2, §4.5, §4.6, §5 (G1: `dataset_groups`, `datasets`, `dataset_fields`), §6 G1, G4 (lọc lồng nhóm, gom nhóm, dòng tổng, liên kết chia sẻ có hạn, quyền theo dòng có hạn cho một người hoặc một phòng), §8, §11.2.
- Cần bổ sung: Không có.

## Nghiệm thu
- [ ] `NT-3a-01` Phòng Tổng hợp tạo bảng "Danh mục phòng họp", nhập `phong_hop.xlsx` (4b) rồi sửa Sức chứa Phòng họp 3A từ 10 thành 12. Thẻ Lịch sử có mục "Sức chứa 10 → 12" kèm người và lúc.
- [ ] `NT-3a-02` Chưa giao gói (G1): người phòng khác không thấy bảng trong cây, API trả lỗi quyền.
- [ ] `NT-3a-03` Sau khi giao gói Đặt phòng họp quyền Sử dụng (G7): phòng khác thấy đúng 6 trường. Ghi chú nội bộ không có ở lưới, chi tiết dòng, API và câu trả lời của trợ lý.
- [ ] `NT-3a-04` Trường nhạy cảm bị ẩn với nhân viên. Kiểm bằng gọi API, không chỉ nhìn giao diện.
- [ ] `NT-3a-05` Bảng Nhân viên không sửa được ô nào nhưng thêm được trường công thức. Log truy vấn không có lệnh ghi nào tới CSDL nhân sự.
- [ ] `NT-3a-06` Áp lọc "Sức chứa ≥ 6 và (Thiết bị có Màn hình hoặc có Máy chiếu)", gom theo Tầng: hiện 4 nhóm, chân lưới ra "Tổng 144" và "TB 13,3".
- [ ] `NT-3a-07` Bình luận "@Phạm Thu Hà …" ở Phòng họp 3A tạo thông báo cho Phạm Thu Hà ở 4d.
- [ ] `NT-3a-08` Xóa một dòng: dòng hiện ở thùng rác 4a và khôi phục được trong 72 giờ.
- [ ] `NT-3a-09` Người chưa đăng nhập hoặc không có quyền xem bảng không mở được đường dẫn chia sẻ kiểu xem. Quá ngày hết hạn hoặc sau "Thu hồi liên kết" thì không ai mở được.
- [ ] `NT-3a-10` Công cụ đọc tự sinh của bảng "Danh mục phòng họp", gọi với điều kiện Sức chứa > 10, trả đúng Phòng họp 1A, Phòng họp 3A, Hội trường (dữ liệu mẫu chuẩn, 3A sức chứa 12); người không xem được bảng thì không có công cụ này. Việc hiểu câu "phòng nào chứa trên 10 người" do vai đánh giá kiểm (§4.6).
