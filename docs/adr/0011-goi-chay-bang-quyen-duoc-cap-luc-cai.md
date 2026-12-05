---
status: accepted
---
# Gói chạy bằng danh tính gói với quyền được cấp lúc cài, không bằng quyền người dựng

Khi gói do người dùng dựng được cả công ty cài, luồng của gói không thể chạy bằng quyền của người dựng như luồng tự dựng của đơn vị. Người dựng có thể nghỉ việc hay đổi đơn vị, và quyền của một người ở đơn vị này không nên đi theo gói sang đơn vị khác.

Vì vậy:
- manifest của gói liệt kê **quyền gói xin**: bộ dữ liệu ngoài gói, máy chủ đã khai, kênh gửi, tên bí mật, công cụ trợ lý ghi nháp;
- lúc cài, người cài (quản trị hệ thống; với tầng Trong đơn vị và Chia sẻ có mời là quản trị đơn vị) cấp từng quyền. Quyền nào không cấp thì phần dùng quyền đó tắt;
- luồng của gói chạy bằng **danh tính gói**: chỉ ghi được bảng của gói và bảng của gói khác đã khai quyền ghi, và chỉ dùng quyền đã cấp;
- trang và biểu mẫu của gói vẫn chạy với quyền người xem, giao với các quyền đã cấp cho gói.

Danh tính gói có từ G7, khi gói và luồng của gói bắt đầu có: ở G7 danh tính gói có các quyền mà manifest khai (ghi bảng của gói và bảng của gói khác qua `requires`, `enhances`; đọc bộ dữ liệu manifest khai). Danh sách quyền xin, hộp cấp từng quyền lúc cài và thu hồi quyền thêm ở G9.

Bản cập nhật xin thêm quyền thì phải duyệt kho, và người cài phải cấp thêm mới dùng được phần mới.

Phương án đã loại: luồng của gói chạy bằng quyền người xuất bản. Cách này đơn giản nhưng gói hỏng khi người đó mất quyền, và người cài không biết gói thực sự đụng tới dữ liệu nào.
