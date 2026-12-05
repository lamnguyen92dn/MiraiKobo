---
status: accepted
---
# Đối tượng cấu hình mang khoảng phiên bản; mỗi dòng dữ liệu có đơn vị sở hữu

ADR 0012 cho hai bản của một gói cùng chạy trên một bộ dữ liệu. Để làm được, ba việc phải có ngay từ thiết kế bảng ở G1:
- **Lắp cấu hình theo bản:** máy phải biết mỗi trường, kiểu xem, biểu mẫu, luồng, trang thuộc những bản nào.
- **Giữ cùng lúc cột cũ và cột mới** của một trường trong giai đoạn song song.
- **Biết dòng dữ liệu thuộc đơn vị nào**, để chọn đúng bản xử lý sự kiện.

Nếu G1 dựng bảng mà thiếu những thứ này thì đến G7 phải chuyển đổi lại mọi bảng cấu hình và mọi bảng dữ liệu.

Vì vậy:
- **Mọi đối tượng cấu hình có ba cột:**
  - `pack_id`: gói chứa đối tượng. Để trống nghĩa là đối tượng do đơn vị tự dựng, không thuộc gói nào.
  - `from_version_id` và `to_version_id`: khoảng phiên bản. Đối tượng có mặt ở bản V khi `from ≤ V` và (`to` trống hoặc `V < to`). Thứ tự phiên bản so bằng số thứ tự `seq` tăng dần trong từng gói, không so chuỗi.
  - Các đối tượng cấu hình gồm: `datasets`, `dataset_fields`, `views`, `forms`, `services`, `automation_workflows` và các bước, `pages` và phần tử, nguồn dữ liệu, hành động, `nav_items`, khóa cài đặt đơn vị, loại hồ sơ của gói.
- **Sửa theo kiểu chép khi ghi.**
  - Bản đã phát hành không sửa. Đối tượng không đổi giữa hai bản thì dùng chung, không nhân đôi.
  - Đối tượng đổi ở bản mới thì đóng khoảng của đối tượng cũ (`to` = bản mới) và tạo đối tượng mới (`from` = bản mới). Đối tượng mới giữ khóa ổn định `stable_key` của đối tượng cũ, để trang, luồng và quyền vẫn tìm đúng đối tượng ở bản nào cũng được.
- **Trường đổi kiểu hay đổi nghĩa là một trường mới có cột mới.** Hai trường nối với nhau bằng cầu nối dữ liệu (ADR 0012), lưu trong `pack_schema_steps`.
  - Cầu nối chạy ở tầng dữ liệu (`data/access.py`), trong cùng giao dịch với lần ghi, đúng nguyên tắc "một cửa". Không dùng trigger của CSDL.
  - Thu gọn là xóa cột của trường đã đóng khoảng, khi không còn đơn vị nào ở bản cũ.
- **Mọi lần đọc cấu hình đi qua một hàm duy nhất** `config.objects_for(pack, version)`. Có luật tự động cấm đọc thẳng các bảng cấu hình ở chỗ khác.
- **Mỗi bảng nội bộ `kobo_data.t_<id>` có các cột hệ thống**, tạo cùng bảng, người dùng không xóa được:
  - `_unit_id`: đơn vị sở hữu dòng. Người tạo dòng thì lấy đơn vị đang làm việc của người đó. Luồng tạo dòng thì lấy đơn vị của sự kiện kích hoạt. Nhập tệp thì quản trị chọn đơn vị.
  - `_created_by`, `_created_at`, `_updated_by`, `_updated_at`.
  - `_pack_version_id`: bản đã tạo ra dòng, để tra lỗi và kiểm cầu nối. Dòng của đối tượng tự dựng để trống cột này.
- **Đổi đơn vị sở hữu một dòng** chỉ qua thao tác "Chuyển đơn vị", có kiểm quyền và nhật ký.
- **Cột `_unit_id` được dùng cho:**
  - phạm vi dòng (4.5, bước 4);
  - chọn bản xử lý sự kiện (ADR 0012);
  - số liệu dùng theo đơn vị (ADR 0014);
  - xuất và gỡ dữ liệu theo đơn vị.
- **Từ G1 đến G6 chưa có gói.** Các cột `pack_id`, `from_version_id`, `to_version_id` để trống, nhưng đã có trong bảng và hàm `objects_for` đã dùng. Đến G7 chỉ việc bật lên, không phải chuyển đổi dữ liệu.

Các phương án đã loại:
- **Chép toàn bộ cấu hình cho mỗi bản:** dễ làm, nhưng mã của trang, trường, luồng đổi theo bản, nên các tham chiếu chéo và quyền gắn vào đối tượng bị gãy, và dữ liệu cấu hình nhân lên theo số bản.
- **Mỗi bản một schema dữ liệu riêng:** tách dữ liệu làm hai nguồn sự thật (đã loại ở ADR 0012).
- **Suy đơn vị sở hữu từ người tạo dòng:** người tạo đổi đơn vị thì dòng đổi chủ theo. Dòng do luồng hay do nhập tệp tạo ra thì không có người tạo để suy.
