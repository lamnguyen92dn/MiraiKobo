---
status: accepted
---
# Menu được lắp động cho từng người, không viết cứng

Khi đơn vị cài nhiều gói, menu cố định sẽ hoặc quá dài hoặc thiếu mục. Vì vậy menu được lắp lúc đăng nhập, lọc theo năm lớp:
1. gói được giao cho đơn vị;
2. vai trò;
3. quyền mở trang;
4. bố cục do tổ chức và đơn vị cấu hình (kế thừa theo cây đơn vị);
5. tùy chỉnh của người dùng.

Mục menu do lõi, gói (manifest), trang đơn vị tự dựng và liên kết tới máy chủ đã khai cung cấp.

Menu chỉ là lối vào. Quyền vẫn do chuỗi kiểm quyền ở máy chủ quyết định, và menu không hiện mục người dùng không mở được.

Phương án đã loại: mỗi gói tự chèn mục vào một menu chung theo thứ tự cài. Cách này nhanh nhưng tổ chức không sắp xếp được, và menu đổi khó lường mỗi lần cài gói.
