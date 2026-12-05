# 7c · Đóng gói từ có sẵn

- **Mockup:** [docs/mockups/src/screens/MakerPackage.jsx](../mockups/src/screens/MakerPackage.jsx)
- **Giai đoạn:** G9 (xưởng dựng gói: đóng gói từ những gì đơn vị đã dựng, máy dò phụ thuộc, tham số khi cài)
- **Người dùng:** người dựng có quyền dựng trên đơn vị sở hữu các đối tượng (mockup: Phạm Thu Hà, Phòng Tổng hợp).
- **Đường vào:** nút "Đóng gói từ có sẵn" ở 7a.

## Mục đích
Biến những gì đơn vị đã tự dựng (bảng, biểu mẫu, luồng, trang) thành một gói mà đơn vị khác cài được. Máy dò mọi thứ gắn chặt với đơn vị gốc, như người cụ thể, giá trị riêng, máy chủ, bí mật, dữ liệu thật, rồi đề nghị cách xử lý từng thứ.

## Bố cục
- **Đầu trang:**
  - đường dẫn "Dựng gói › Đóng gói từ có sẵn", tiêu đề "Đóng gói từ có sẵn";
  - các bước: "1 Chọn đối tượng" · "2 Phụ thuộc và tham số" · "3 Thông tin gói". Mockup mở bước 2.
- **Bước 1, chọn đối tượng:**
  - danh sách đối tượng của Phòng Tổng hợp, có ô chọn;
  - đã chọn:
    - Bảng Suất ăn (412 dòng);
    - Bảng Thực đơn, chip "Thêm tự động vì Suất ăn liên kết tới";
    - Biểu mẫu Đăng ký suất ăn;
    - Luồng Tổng hợp gửi bếp, Luồng Nhắc đăng ký;
    - Trang Suất ăn hôm nay, Trang Thực đơn tuần;
  - không chọn:
    - Bảng Chấm công, chip "Thuộc gói Theo dõi chấm công";
    - Trang Lịch phòng họp.
- **Bước 2, phụ thuộc và tham số.** Bảng "Máy phát hiện" với cột Phát hiện, Ở đâu, Cách xử lý (chọn):

  | Phát hiện | Ở đâu | Cách xử lý (đang chọn) |
  |---|---|---|
  | Người cụ thể: Vũ Thị Lan | Luồng Tổng hợp gửi bếp › bước Gửi bản tổng hợp | Tham số khi cài "Người nhận bản tổng hợp" |
  | Giá trị riêng: 09:30 | Luồng Tổng hợp gửi bếp › lịch chạy | Cài đặt theo đơn vị "Giờ chốt danh sách" |
  | Giá trị riêng: 35.000 đ | Công thức Thành tiền | Cài đặt theo đơn vị "Đơn giá suất" |
  | Máy chủ đã khai: zalo_gateway | Luồng Tổng hợp gửi bếp › bước Gửi Zalo | Quyền gói xin "Gửi qua kênh Zalo" |
  | Bí mật: zalo_bep_token | Luồng Tổng hợp gửi bếp › bước Gửi Zalo | Quyền xin tên bí mật; người cài chọn bí mật của họ |
  | Bảng lõi: Tài khoản (tên, đơn vị) | Trường Người đăng ký | Quyền gói xin "Đọc Tài khoản" |
  | Bảng lõi: Cây đơn vị | Trang Suất ăn hôm nay › nhóm theo phòng | Quyền gói xin "Đọc Cây đơn vị" |
  | Bảng của gói khác: Chấm công | Trường Ca làm (tra cứu) | Bỏ trường (phương án khác: thêm "Theo dõi chấm công 1.0" vào Gói cần) |
  | Dữ liệu thật: 412 dòng | Bảng Suất ăn | Không mang theo; tạo 40 dòng mẫu đã xóa tên |

  Dưới bảng: "Còn 0 mục chưa xử lý." Nút "Quay lại" và nút chính "Tiếp: Thông tin gói".
- **Bước 3, thông tin gói:** tên gói, mô tả, danh mục, biểu tượng, chủ gói ("Phòng Tổng hợp"), người bảo trì.
- **Cột phải, "Gói sẽ gồm"** (cập nhật theo lựa chọn):
  - "2 bảng · 1 biểu mẫu · 2 luồng · 2 trang";
  - "Quyền gói xin: 4" (Tài khoản, Cây đơn vị, Gửi qua kênh Zalo, tên bí mật). Công cụ trợ lý thêm sau ở xưởng (7b) là quyền thứ 5;
  - "Tham số khi cài: 2" ("Người nhận bản tổng hợp", "Số Zalo của bếp");
  - "Cài đặt theo đơn vị: 2";
  - "Gói cần: không";
  - "Dữ liệu: 40 dòng mẫu";
  - nút "Tạo gói nháp" ở bước 3, sang 7b.

## Dữ liệu
Đọc các đối tượng của đơn vị: bảng, trường, công thức, biểu mẫu, luồng, trang, ở G1–G8. Máy dò bằng cây cú pháp của công thức (D5) và cấu hình từng bước luồng. Kết quả ghi vào `pack_workspaces` và `pack_permissions` khi bấm "Tạo gói nháp".

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn hoặc bỏ đối tượng | Người dựng | Máy thêm đối tượng bị liên kết tới, có chip "Thêm tự động" |
| Chọn cách xử lý một phát hiện | Người dựng | Cột "Gói sẽ gồm" cập nhật |
| Tiếp | Người dựng | Sang bước sau. Khóa khi còn mục chưa xử lý |
| Tạo gói nháp | Người dựng | Chép đối tượng sang bảng thử `kobo_dev`, tạo dữ liệu mẫu, mở 7b. Đối tượng gốc của đơn vị không đổi |

## Quy tắc và thông báo
- Người cụ thể và giá trị riêng của đơn vị không được nằm cứng trong gói. Phải đổi thành tham số khi cài, hoặc cài đặt theo đơn vị.
- Máy chủ, kênh gửi, bí mật, bảng ngoài gói phải thành quyền gói xin.
- Dữ liệu thật không bao giờ đi theo gói. Dữ liệu mẫu tạo từ cấu trúc bảng, không chép tên người.
- Bảng của gói khác:
  - thêm gói đó vào "Gói cần", kèm phiên bản tối thiểu;
  - hoặc bỏ trường dùng bảng đó.
- Còn mục chưa xử lý: nút "Tiếp" khóa, kèm chữ "Còn n mục chưa xử lý."

## Trạng thái
- **Không có đối tượng nào:** "Đơn vị chưa có bảng, biểu mẫu hay luồng nào để đóng gói."
- **Đối tượng đã thuộc một gói:** không chọn được, chip "Thuộc gói <tên>".

## Liên quan
7a, 7b; G1–G8 (đối tượng nguồn); D5 (đọc công thức bằng cây cú pháp); ADR 0010, 0011.

## Nghiệm thu
- [ ] Đóng gói "Đăng ký suất ăn" phát hiện đủ 9 mục như bảng trên.
- [ ] Gói nháp không chứa tên người thật hay dữ liệu thật.
- [ ] Đối tượng gốc của Phòng Tổng hợp vẫn chạy như cũ sau khi đóng gói.
