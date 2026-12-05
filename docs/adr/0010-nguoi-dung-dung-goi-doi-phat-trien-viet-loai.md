---
status: proposed
---
# Người dùng dựng gói bằng loại có sẵn; chỉ đội phát triển viết loại mới bằng mã

Kho tính năng phải mở cho người dùng nghiệp vụ tự dựng gói và đưa lên, nếu không mọi nhu cầu đều dồn về lập trình viên. Đường vào được chia hai tầng:
- **Người dựng** ghép gói từ các loại có sẵn: bảng, trường, công thức, biểu mẫu, loại hồ sơ, luồng, trang, mục menu, công cụ trợ lý. Họ không viết mã. Gói đi qua xưởng dựng gói, kiểm tự động và duyệt kho.
- **Đội phát triển** viết loại mới trong danh sách loại (loại trường, phần tử, dịch vụ, kết nối, bước luồng) và móc lõi, bằng pull request có kiểm thử. Loại mới có ngay cho mọi người dựng.

Gói chính thức, như Bộ Giao việc, cũng đi đường của người dựng.

Vì gói chỉ là cấu hình, máy kiểm được hết trước khi duyệt: không gửi hay duyệt hồ sơ thay người, không ghi nguồn ngoài, chỉ gọi máy chủ đã khai, có quyền xin đầy đủ. Đó là lý do mở kho cho người dựng mà vẫn an toàn.

Phương án đã loại: cho gói kèm mã riêng (script, hàm tùy chỉnh) chạy trong hộp cát. Cách này linh hoạt hơn, nhưng không kiểm được bằng máy, cần người đọc mã khi duyệt, mở đường vượt luật D3 và D4, và khó vận hành khi người viết rời đi.
