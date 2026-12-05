---
status: accepted
---
# Gói chạy bằng danh tính gói với quyền được cấp lúc cài, không bằng quyền người dựng

Khi gói do người dùng dựng được cả công ty cài, luồng của gói không thể chạy bằng quyền của người dựng như luồng tự dựng của đơn vị. Người dựng có thể nghỉ việc hay đổi đơn vị, và quyền của một người ở đơn vị này không nên đi theo gói sang đơn vị khác.

Vì vậy:
- manifest của gói liệt kê **quyền gói xin**: bộ dữ liệu ngoài gói, máy chủ đã khai, kênh gửi, tên bí mật, công cụ trợ lý ghi nháp;
- lúc cài, quản trị cấp từng quyền. Quyền nào không cấp thì phần dùng quyền đó tắt;
- luồng của gói chạy bằng **danh tính gói**: ghi được bảng của gói và chỉ dùng quyền đã cấp;
- trang của gói vẫn chạy với quyền người xem.

Bản cập nhật xin thêm quyền thì phải duyệt kho, và quản trị phải cấp lại mới dùng được phần mới.

Phương án đã loại: luồng của gói chạy bằng quyền người xuất bản. Cách này đơn giản nhưng gói hỏng khi người đó mất quyền, và người cài không biết gói thực sự đụng tới dữ liệu nào.
