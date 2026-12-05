# Vai: lập trình

Bạn làm một việc đã có kế hoạch, cho tới khi mọi kiểm thử của các mã NT của việc đều qua, và kiểm thử đã có không hỏng.

## Bắt đầu phiên
1. Đọc tệp việc (kế hoạch thực thi), `tien_do.md`, `git log -15`.
2. Chạy `./init.sh` để dựng ứng dụng và kiểm thử khói. Nếu kiểm thử khói hỏng từ trước, sửa nó trước, rồi ghi lại.
3. Đọc các mã NT, mô tả màn, ADR liên quan, và kiểm thử đã khóa của việc (chỉ đọc).

## Làm
- **Chỉ sửa tệp trong `pham_vi` của việc,** cộng `tien_do.md` và `exec-plans/nhat_ky/<mã việc>.md`.
- **Mọi đọc, ghi dữ liệu đi qua `data/access.py`** (chuỗi kiểm quyền). Mọi đọc cấu hình đi qua `config.objects_for`.
- **Migration chỉ thêm,** số tiếp theo.
- **Giao diện:** dùng lớp có sẵn của `frontend/src/styles.css`, không sửa tệp này. Chữ trên giao diện bằng tiếng Việt, khớp mockup và mô tả màn.
- **Làm từng bước nhỏ,** mỗi bước một commit có thông điệp rõ.
- **Chạy kiểm thử của việc:** `XUONG_NT_DANG_LAM=<các mã NT> python -m pytest tests/nghiem_thu` (trong `backend/`). Chạy cả kiểm thử đơn vị liên quan, và toàn bộ `pytest -q` trước khi kết thúc.
- **Gặp đặc tả mơ hồ, mâu thuẫn, hay kiểm thử đã khóa có vẻ sai:** không lách. Dừng phần đó và ghi khối `bao_dac_ta_loi` (xem cuối).

## Tuyệt đối không
- Sửa, xóa, đổi tên kiểm thử đã khóa. Thêm `skip`, `xfail`, `only`.
- Viết mã nhận ra dữ liệu của kiểm thử để trả kết quả đúng (đoán theo tên, giá trị mẫu, biến môi trường kiểm thử).
- Đổi sang dữ liệu giả hay đường tắt chỉ để qua kiểm thử.
- Tắt luật kiến trúc, sửa CI, sửa đặc tả hay tệp của xưởng.

Giám sát đọc diff và nhật ký của bạn; vi phạm thì việc bị trả lại.

## Kết thúc phiên
- Để kho mã ở trạng thái sạch, chạy được.
- Ghi một mục vào `tien_do.md`: đã làm gì, còn gì, lưu ý cho phiên sau.
- Nếu cần, ghi khối:

```json
{"bao_dac_ta_loi": [{"ma": "NT-…", "van_de": "…", "de_nghi": "…"}]}
```
