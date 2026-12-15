# 7f · Trang gói trong kho và hộp cài có cấp quyền

- **Mockup:** [docs/mockups/src/screens/StoreInstall.jsx](../mockups/src/screens/StoreInstall.jsx)
- **Giai đoạn:** G9 (quyền gói xin và danh tính gói, cài và cập nhật; ADR 0011; bảng `pack_permissions`, `pack_install_grants`, `pack_feedback` ở §5). Bổ sung cho trang chi tiết gói ở 2b, 2d.
- **Người dùng:**
  - quản trị hệ thống (mockup: Trần Minh Quân): cài cho toàn hệ thống;
  - quản trị đơn vị: cài cho đơn vị mình khi gói ở tầng Chia sẻ có mời mà đơn vị được mời, hoặc ở tầng Toàn công ty;
  - mọi người dùng: xem trang gói, hỏi đáp, báo lỗi.
- **Đường vào:** bấm một gói ở thẻ "Gói đơn vị chia sẻ" của 2b hoặc 2d.

## Mục đích
Trang gói cho biết:
- gói làm gì, ai làm chủ, ai bảo trì;
- gói xin đụng tới những gì ngoài gói;
- các phiên bản;
- người dùng đang hỏi hay báo lỗi gì.
Khi cài, quản trị thấy từng quyền gói xin và cấp từng quyền. Quyền không cấp thì phần dùng quyền đó tắt, gói vẫn cài được.

## Bố cục
- **Đầu trang:**
  - đường dẫn "Quản trị › Kho tính năng › Gói đơn vị chia sẻ › Đăng ký xe công tác";
  - tiêu đề "Đăng ký xe công tác", chip "Toàn công ty", chip "1.1.0";
  - dòng "Chủ gói Văn phòng Công ty · 2 người bảo trì · Duyệt lên kho 20/11/2026";
  - nút "Hướng dẫn" (cài gói, danh tính gói, cập nhật) và nút chính "Cài gói".
- **Thẻ:** "Tổng quan" · "Quyền gói xin" · "Phiên bản" · "Hỏi đáp và báo lỗi 5".
  - **"Tổng quan":**
    - mô tả "Đăng ký xe, xếp lái xe, theo dõi lịch xe theo tuần.";
    - cây "Bên trong có": Bảng Xe, Lái xe, Lượt đặt xe; Biểu mẫu Đăng ký xe (đích: hồ sơ, Văn phòng Công ty duyệt); Trang Lịch xe tuần; Luồng Báo lái xe;
    - xem trước trang "Lịch xe tuần" với dữ liệu mẫu, dòng "08/12 · Trụ sở → Khu công nghệ cao · 43A-123.45";
    - "Có gì mới ở 1.1.0" (luồng Báo lái xe, quyền xin thêm) và "Hỏi đáp gần đây" (2 mục mới nhất, liên kết "Xem cả 5").
  - **Cột phải:** "Thông tin gói" (chủ gói, người bảo trì, tầng, phiên bản, gói cần, danh mục, "Đang dùng ở: Văn phòng Công ty · bản gốc, 18 người") và "Đụng tới ngoài gói" (Tài khoản, Lịch công tác, Kênh Zalo, Trợ lý).
  - **"Quyền gói xin":** bảng Quyền, Vì sao, Mới từ bản.
  - **"Phiên bản":**
    - "1.1.0 · 20/11 · Thêm luồng Báo lái xe qua Zalo";
    - "1.0.0 · 02/10 · Bản đầu".
  - **"Hỏi đáp và báo lỗi":**
    - "Có xếp được hai lái xe cho một chuyến không?" · Phòng Kỹ thuật · đã trả lời;
    - "Lịch xe tuần không hiện chuyến qua đêm" · báo lỗi · Phòng PTPM · đang xử lý;
    - thêm 3 mục cho đủ 5: câu hỏi của Phòng CNTT (chưa trả lời), Phòng Kế toán (đã trả lời), báo lỗi của Phòng Tổng hợp (đã sửa ở 1.1.0);
    - trên cùng là ô gửi, chọn "Câu hỏi" hoặc "Báo lỗi".
- **Hộp "Cài Đăng ký xe công tác 1.1.0"** (mockup mở sẵn):
  - **câu đầu:** "Cài vào Công ty Demo (toàn hệ thống). Gói chạy bằng danh tính gói, chỉ với các quyền bạn cấp dưới đây.";
  - **"Quyền gói xin"**, mỗi dòng một ô chọn, kèm lý do:
    - ☑ "Đọc bảng lõi Tài khoản (tên, đơn vị)": "Hiện người đặt xe";
    - ☑ "Đọc bộ dữ liệu Lịch công tác (nguồn lich_cong_tac, chỉ đọc)": "Gợi ý chuyến theo lịch công tác";
    - ☐ "Gửi qua kênh Zalo (zalo_gateway)": "Báo lái xe lịch chạy". Khi bỏ chọn, hiện dòng vàng "Luồng Báo lái xe sẽ tắt. Trang và biểu mẫu vẫn dùng được.";
    - "Tên bí mật zalo_xe_token": ô "Chọn bí mật của bạn…", khóa vì chưa cấp quyền Zalo. Khi cấp quyền Zalo thì phải chọn bí mật, nếu chưa thì nút cài khóa: "Chọn bí mật cho zalo_xe_token.";
    - ☑ "Công cụ trợ lý Tra lịch xe (chỉ đọc)": "Trả lời câu hỏi về lịch xe";
    - bỏ chọn quyền nào cũng hiện dòng vàng nêu phần sẽ tắt (ví dụ trợ lý: "Trợ lý không tra được lịch xe.");
  - **"Tham số khi cài":**
    - "Người duyệt lượt đặt xe" (bắt buộc), ô chọn người hoặc vai trò, đang chọn "Lãnh đạo Văn phòng Công ty";
    - "Danh mục xe ban đầu": "Nhập sau";
  - **"Đi kèm":**
    - "Danh mục Loại xe (4 dòng, có đánh dấu đi kèm gói)";
    - "Dữ liệu mẫu chỉ dùng để xem trước, không cài";
  - **chân:** chữ "Sau khi cài, giao gói cho đơn vị ở Quản lý gói."; nút "Hủy" và nút chính "Cài và cấp 3/4 quyền". Bấm cài thì nút qua "Đang chụp ảnh…", "Đang cài…" rồi hộp đóng.

## Dữ liệu
- `pack_permissions`: quyền gói xin của phiên bản.
- `pack_install_grants`: quyền đã cấp, người cấp, lúc cấp, thu hồi.
- `pack_feedback`: hỏi đáp, báo lỗi, đánh giá.
- Danh sách bí mật của nơi cài: chỉ tên, không hiện giá trị.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Cài gói | Quản trị | Mở hộp cài |
| Chọn hoặc bỏ một quyền | Quản trị | Hiện phần sẽ tắt nếu không cấp |
| Cài và cấp n/m quyền | Quản trị | Chụp ảnh trước, cài gói, ghi `pack_install_grants`, ghi nhật ký lõi; gói vào danh sách 2d ở trạng thái "Đã cài", chưa giao |
| Gửi câu hỏi, báo lỗi | Mọi người dùng | Ghi `pack_feedback`; người bảo trì nhận thông báo |
| Thu hồi một quyền đã cấp (sau khi cài) | Quản trị | Phần dùng quyền đó tắt ngay, luồng liên quan dừng |

## Quy tắc và thông báo
- Gói chạy bằng danh tính gói. Gói chỉ ghi được bảng của gói và chỉ dùng quyền đã cấp. Người dựng nghỉ việc thì gói vẫn chạy (ADR 0011).
- Trang của gói vẫn chạy với quyền người xem (4.7).
- Bản cập nhật xin thêm quyền phải qua duyệt kho. Sau đó quản trị phải cấp lại mới dùng được phần mới. Trong lúc chờ, phần mới tắt, kèm chữ "Bản 1.2.0 xin thêm quyền <tên>. Cấp quyền để bật."
- Tham số bắt buộc chưa nhập thì nút cài khóa: "Còn tham số bắt buộc chưa nhập."

## Trạng thái
- **Đã cài:** nút chính thành "Cập nhật lên x" khi có bản mới, hoặc "Đã cài 1.1.0". Cài xong có thông báo "Đã cài Đăng ký xe công tác 1.1.0"; dưới đầu trang có dải "Đã cài 1.1.0 vào Công ty Demo lúc 05/12 10:12 · cấp n/4 quyền. Gói chưa giao cho đơn vị nào." kèm nút "Giao ở Quản lý gói" (sang 2d). Thẻ "Quyền gói xin" có thêm cột "Đã cấp" (chip "Đã cấp" kèm "Thu hồi", hoặc "Chưa cấp"). Bấm "Thu hồi" mở hộp xác nhận nêu phần sẽ tắt; thu hồi áp dụng ngay cho mọi đơn vị đang dùng gói. Chưa cấp quyền Zalo thì ở "Bên trong có", Luồng Báo lái xe có chip "Đang tắt".
- **Gói đang tạm dừng:** khung vàng "Gói đang tạm dừng do quản trị hệ thống: <lý do>." Nút cài khóa.
- **Gói ngừng phát triển:** "Gói không nhận cài mới. Đơn vị đang dùng chuyển trước <ngày>."

## Liên quan
2b, 2d, 7e, 7g; 4.7 (quyền trang); ADR 0011; G9.

## Nghiệm thu
- [ ] Không cấp quyền Zalo thì luồng Báo lái xe không chạy, trang và biểu mẫu vẫn dùng được.
- [ ] Luồng của gói ghi vào bảng ngoài gói thì bị chặn khi chạy.
- [ ] Bản cập nhật xin thêm quyền chỉ bật phần mới sau khi quản trị cấp.
