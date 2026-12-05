---
status: accepted
---
# Phát hành lõi không làm gián đoạn người dùng

Lõi MiraiKobo (backend, frontend, worker, các loại mới) hiện chạy một container backend. Mỗi lần phát hành, `docker compose up -d --build` tạo lại container nên có một khoảng ngừng. Khi cả công ty làm việc trên nền tảng, khoảng ngừng đó làm hỏng thao tác đang dở và luồng đang chạy.

Vì vậy:
- **Chạy hai bản backend sau nginx và thay lần lượt.**
  - Bật bản mới, chờ `/api/system/status` báo khỏe rồi mới chuyển lưu lượng sang.
  - Bản cũ chỉ tắt sau khi xử lý xong các yêu cầu đang chạy, chờ tối đa 30 giây.
  - Kịch bản phát hành là một tệp trong kho mã, không làm tay.
- **Migration chạy trước, mã đổi sau.**
  - Mã bản N phải chạy được với CSDL đã nâng lên N+1.
  - Đổi tên hay xóa cột lõi phải làm qua hai lần phát hành: thêm cột mới, dùng nó, rồi mới xóa cột cũ.
  - Kiểm thử tự động chạy bộ kiểm thử của bản N trên CSDL của bản N+1.
  - Cách này khớp với nguyên tắc "migration chỉ thêm".
- **Worker dừng êm.**
  - Khi nhận lệnh dừng, worker làm xong việc đang dở trong 60 giây, hoặc trả việc lại hàng đợi.
  - Mọi việc phải chạy lại được an toàn: chạy hai lần cho cùng kết quả.
  - `SKIP LOCKED` đã cho worker khác nhận việc bị trả lại.
- **Tab trình duyệt đang mở không hỏng.**
  - Tên tệp frontend có mã băm. Tệp của bản trước giữ thêm 7 ngày.
  - Ứng dụng hỏi `/api/system/version` mỗi 5 phút. Có bản mới thì hiện "Đã có bản mới, tải lại khi tiện", không tự tải lại.
- **Loại có phiên bản cấu hình.**
  - Loại đổi cấu hình thì kèm bước nâng cấu hình cũ, chạy khi phát hành.
  - Không gỡ được loại khi còn gói dùng nó: kho kiểm việc này.
- **Công tắc tính năng.** Phần lõi mới được bật cho nhóm thử trước, rồi mới bật cho mọi người.
- **Ba môi trường:** phát triển → thử → thật. Môi trường thử có cấu hình như thật, dữ liệu đã xóa tên.
- **Quay lại.** Phát hành lỗi thì chạy lại image trước. Làm được vì CSDL mới vẫn tương thích với mã cũ.

Các phương án đã loại:
- **Khung bảo trì định kỳ:** dễ làm, nhưng mọi đơn vị cùng dừng, và lỗi chỉ lộ ra sau khi đã mở lại cho người dùng.
- **Dựng nguyên một môi trường thứ hai, kể cả CSDL, rồi chuyển hẳn sang** (blue/green): tốn gấp đôi hạ tầng, và hai CSDL không giữ đồng bộ được trong lúc chuyển.
