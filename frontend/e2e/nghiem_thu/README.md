# Kiểm thử nghiệm thu (giao diện, Playwright)

- Tên tệp: `<chủ đề>.spec.ts`. Tên kiểm thử bắt đầu bằng mã NT: `test("NT-2d-05 Lưu quyền đã giao bị khóa khi còn ô lỗi", …)`.
- Chạy trên ứng dụng dựng bằng `./init.sh`, với dữ liệu mẫu chuẩn.
- So với mockup: chụp màn bằng `page.screenshot` và lưu vào thư mục kết quả. Vai đánh giá đặt ảnh này cạnh ảnh `docs/mockups/anh/` để so. Kiểm thử chỉ kiểm chữ, thành phần và hành vi, không so từng điểm ảnh.
- Playwright được dựng trong G0 (việc của xưởng). Tới lúc đó thư mục này chỉ có tệp này.
