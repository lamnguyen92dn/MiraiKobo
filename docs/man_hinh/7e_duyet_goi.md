# 7e · Duyệt gói

- **Mockup:** [docs/mockups/src/screens/StoreReview.jsx](../mockups/src/screens/StoreReview.jsx)
- **Giai đoạn:** G9 (duyệt kho; bảng `pack_reviews`, `pack_check_runs`, `pack_permissions` ở §5). Màn này mở rộng thẻ "Chờ duyệt" của 2d.
- **Người dùng:**
  - nhóm duyệt kho (mockup: Trần Minh Quân · Quản trị hệ thống · Phòng CNTT);
  - người duyệt theo nội dung gói: chủ dữ liệu, an toàn thông tin. Họ chỉ thấy lượt duyệt có tên mình.
- **Đường vào:** thanh bên "Quản trị › Duyệt gói" (huy hiệu số lượt chờ); thẻ "Chờ duyệt" ở 2d; thông báo "Có gói chờ bạn duyệt".

## Mục đích
Người duyệt xem đủ mọi thứ cần để quyết định một phiên bản có lên kho hay không:
- phiếu kiểm của máy;
- gói xin những quyền gì, và quyền nào mới;
- bản này khác bản trước ở đâu;
- chạy thử trong không gian xem trước.
Xong thì người duyệt nhận xét theo từng đối tượng và Duyệt hoặc Trả lại kèm lý do, giống duyệt hồ sơ.

## Bố cục
- **Đầu trang:**
  - đường dẫn "Quản trị › Duyệt gói", tiêu đề "Duyệt gói";
  - nút "Hướng dẫn" (gói gửi lên tầng Toàn công ty hoặc Chính thức, hạn duyệt 3 ngày làm việc, quy tắc duyệt);
  - thẻ lọc "Chờ tôi duyệt 2" · "Tất cả đang chờ 3" · "Đã xử lý".
- **Cột trái, hàng chờ** (cùng dữ liệu với 2d), mockup mở ở bộ lọc "Tất cả đang chờ":
  - nhóm "Đang chờ" (3):
    - "Đăng ký suất ăn · 1.0.0 · Phòng Tổng hợp · Chờ duyệt · 03/12", đang chọn;
    - "Theo dõi đào tạo · 0.3.0 · Phòng PTPM · Bị chặn bởi kiểm tự động · 02/12";
    - "Sổ tài sản · 0.9.0 → 1.0.0 · Phòng Kế toán · Chờ duyệt · 01/12", chip "Quá hạn" (hạn 04/12);
  - nhóm "Chờ đơn vị gửi lại": "Bình chọn nhân viên tháng · 1.0.0 · Phòng PTPM · Bị trả lại · 24/11";
  - nhóm "Tự duyệt gần đây": "Theo dõi chấm công 1.0.1 → 1.0.2 · 28/11 · chỉ sửa trang, không thêm quyền".
  - Bộ lọc "Chờ tôi duyệt" chỉ có Đăng ký suất ăn, Sổ tài sản. Bộ lọc "Đã xử lý": Bình chọn nhân viên tháng (trả lại 24/11), Đăng ký xe công tác 1.1.0 (duyệt 20/11, xem 7f).
- **Giữa, chi tiết lượt duyệt:**
  - **đầu:**
    - tên "Đăng ký suất ăn 1.0.0";
    - dòng "Phòng Tổng hợp · Phạm Thu Hà gửi 03/12 10:20 · tầng đề nghị Toàn công ty · hạn 08/12";
    - mô tả "Đăng ký suất ăn trưa theo ngày, tổng hợp gửi bếp lúc chốt.";
    - chip bên phải "Còn 2 ngày làm việc" (lượt quá hạn: "Quá hạn 1 ngày");
  - **"Người duyệt":**
    - "Kho tính năng · Nhóm duyệt kho · Trần Minh Quân (bạn) · Đang duyệt";
    - "An toàn thông tin · Nhóm an toàn thông tin, Phòng CNTT · Vì gói gửi qua máy chủ zalo_gateway · Đã đồng ý 04/12".
  - **các thẻ:** "Phiếu kiểm" · "Quyền xin" · "So với 0.9.2" · "Chạy thử".
    - **"Phiếu kiểm":** tóm tắt "11 đạt · 1 cảnh báo · 0 lỗi" và dòng cảnh báo chỉ mục (như 7d).
    - **"Quyền xin":** 5 dòng như 7b. Dòng "Gửi qua kênh Zalo, máy chủ đã khai zalo_gateway" có chip "Mới so với 0.9.2" và chữ "Cần An toàn thông tin duyệt".
    - **"So với 0.9.2"** (mặc định trong mockup). Trên cùng là "Nhật ký thay đổi" Phạm Thu Hà ghi khi gửi (như 7d). Dưới là bảng thay đổi tính từ hai manifest, gom theo đối tượng, mỗi dòng có chip loại thay đổi (Đổi kiểu, Xóa trường, Thêm bước, Mới, Quyền mới):
      - "Bảng Suất ăn: trường Món đổi kiểu Văn bản → Liên kết tới Thực đơn (có bước chuyển dữ liệu)";
      - "Bảng Suất ăn: xóa trường Ghi chú bếp";
      - "Luồng Tổng hợp gửi bếp: thêm bước Gửi Zalo";
      - "Trang Thực đơn tuần: mới";
      - "Quyền: thêm Gửi qua kênh Zalo, tên bí mật zalo_bep_token".
    - **"Chạy thử":** nút "Mở không gian xem trước" (gói cài tạm trên dữ liệu mẫu, xóa sau 24 giờ); chọn vai trò; bên dưới là kịch bản thử của người dựng (như 7d).
  - **"Nhận xét theo đối tượng":**
    - chuỗi nhận xét gắn vào "Luồng Tổng hợp gửi bếp";
    - Nhóm an toàn thông tin: "Tin nhắn gửi bếp chỉ có số suất theo phòng, không có tên người. Đồng ý.";
    - ô chọn đối tượng gắn vào, ô "Thêm nhận xét…", nút "Gửi".
  - **chân:** bên trái dòng trạng thái ("Mọi người duyệt khác đã đồng ý." hoặc "Còn chờ: <vai trò>."); nút "Trả lại kèm lý do" và nút chính "Duyệt, đưa lên kho" (mở hộp xác nhận trước khi duyệt). Duyệt xong, chân thành "Đã duyệt <lúc> · Trần Minh Quân" kèm nút "Xem ở Quản lý gói"; trả lại xong, chân hiện lý do và đối tượng liên quan.
- **Hộp "Trả lại kèm lý do":** ô lý do (bắt buộc), chọn đối tượng liên quan, nút "Hủy", "Trả lại".

## Dữ liệu
- `pack_reviews`:
  - người duyệt, vai trò duyệt (kho, chủ dữ liệu, an toàn thông tin);
  - nhận xét theo đối tượng;
  - quyết định, hạn.
- `pack_check_runs`: phiếu kiểm của phiên bản.
- `pack_permissions`: quyền xin của bản này và bản trước, để so.
- Bản so sánh tính từ hai manifest.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn một lượt trong hàng chờ | Người duyệt | Hiện chi tiết |
| Mở không gian xem trước | Người duyệt | Cài tạm gói trên dữ liệu mẫu, mở ở thẻ mới |
| Thêm nhận xét vào đối tượng | Người duyệt | Người dựng nhận thông báo |
| Duyệt, đưa lên kho | Người duyệt kho, sau khi mọi người duyệt khác đã đồng ý | Phiên bản lên tầng đề nghị; hiện ở thẻ "Gói đơn vị chia sẻ" của 2b, 2d; người dựng nhận thông báo |
| Trả lại kèm lý do | Bất kỳ người duyệt nào | Trạng thái "Bị trả lại"; người dựng thấy lý do ở 7d, 7a |

## Quy tắc và thông báo
- Lượt bị kiểm tự động chặn không duyệt được: "Kiểm tự động còn lỗi. Đơn vị gửi phải sửa rồi gửi lại."
- "Duyệt, đưa lên kho" khóa khi còn người duyệt chưa đồng ý: "Còn chờ: <vai trò>."
- Quá hạn 3 ngày làm việc: chip "Quá hạn" và báo trưởng nhóm duyệt.
- Bản cập nhật nhỏ đủ điều kiện tự duyệt không vào hàng chờ, chỉ hiện ở "Tự duyệt gần đây".

## Trạng thái
- **Rỗng:** "Không có gói nào chờ duyệt."
- **Người duyệt theo nội dung:** chỉ thấy lượt có tên mình; nút của họ là "Đồng ý" và "Trả lại kèm lý do".
- **Đã xử lý:** chỉ đọc, có người quyết định, thời điểm, lý do nếu trả lại.

## Liên quan
2d (thẻ Chờ duyệt), 7d, 7f; 6b (cách duyệt hồ sơ); ADR 0010, 0011; G9.

## Nghiệm thu
- [ ] Gói gọi máy chủ ngoài thì có người duyệt an toàn thông tin, và nút Duyệt khóa đến khi họ đồng ý.
- [ ] Thẻ "So với bản trước" nêu đúng trường bị xóa, trường đổi kiểu và quyền mới.
- [ ] Trả lại bắt buộc có lý do; người dựng thấy lý do.
