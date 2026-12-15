# 7b · Xưởng dựng gói

- **Mockup:** [docs/mockups/src/screens/MakerStudio.jsx](../mockups/src/screens/MakerStudio.jsx)
- **Giai đoạn:** G9 (xưởng dựng gói, quyền gói xin, phiên bản; ADR 0010, 0011; bảng `pack_workspaces`, `pack_permissions`, `feature_pack_versions` ở §5)
- **Người dùng:** người dựng và người bảo trì của gói (mockup: Phạm Thu Hà). Người được mời thử chỉ chạy thử, không sửa.
- **Đường vào:** bấm một gói ở 7a; "Tạo gói nháp" ở 7c.

## Mục đích
Nơi dựng một gói từ các loại có sẵn, không viết mã: xem gói gồm những gì, gói cần đụng tới đâu ngoài gói, tham số người cài phải nhập, chạy thử với từng vai trò trên dữ liệu mẫu, và chuẩn bị phiên bản mới. Bản nháp dùng bảng thử trong schema `kobo_dev` với dữ liệu mẫu, không đụng dữ liệu thật.

## Bố cục
- **Đầu trang:**
  - đường dẫn "Dựng gói › Gói của tôi › Đăng ký suất ăn", tiêu đề "Đăng ký suất ăn";
  - chip "Nháp 1.0.0", dòng "Đang chạy 0.9.2 · Chia sẻ có mời" và "Bảng thử" (rê chuột: "Bản nháp ghi vào bảng thử trong kobo_dev với 40 dòng dữ liệu mẫu, không đụng dữ liệu thật."); nút "Hướng dẫn";
  - chữ "Đã lưu nháp 10:14", nút "Chạy thử" (mở thẻ Chạy thử) và nút chính "Kiểm tra và gửi" (sang 7d).
- **Cột trái, "Bên trong gói"** (cây, bấm để sửa bằng trình dựng tương ứng):
  - Bảng: Suất ăn, Thực đơn;
  - Biểu mẫu: Đăng ký suất ăn;
  - Luồng tự động: Tổng hợp gửi bếp, Nhắc đăng ký;
  - Trang: Suất ăn hôm nay, Thực đơn tuần;
  - Mục menu: Suất ăn;
  - Cài đặt theo đơn vị: Giờ chốt danh sách, Đơn giá suất;
  - Công cụ trợ lý: Đếm suất ăn hôm nay (chỉ đọc);
  - Dữ liệu mẫu: 40 dòng;
  - chấm xanh lá "Mới ở 1.0.0" (Thực đơn tuần), chấm xanh "Đã sửa" (Suất ăn, Tổng hợp gửi bếp), chú giải ở cuối cây.
- **Giữa, các thẻ:** "Phụ thuộc và quyền" · "Chạy thử" · "Phiên bản" · "Manifest".
  - **"Phụ thuộc và quyền"** (mặc định):
    - "Gói cần": "Không cần gói nào. Chỉ dùng phần lõi: Tài khoản, Cây đơn vị.", nút "Thêm gói cần";
    - "Quyền gói xin", nút "Thêm quyền", mỗi dòng có lý do:
      - "Đọc bảng lõi Tài khoản (tên, đơn vị)": "Hiện tên người đăng ký";
      - "Đọc Cây đơn vị": "Tổng hợp suất ăn theo phòng";
      - "Gửi qua kênh Zalo, máy chủ đã khai zalo_gateway": "Gửi danh sách cho bếp lúc chốt", chip "Mới ở 1.0.0";
      - "Tên bí mật zalo_bep_token": "Không mang giá trị; người cài chọn bí mật của họ";
      - "Công cụ trợ lý chỉ đọc": "Đếm suất ăn hôm nay";
    - hai khối cạnh nhau:
      - "Tham số khi cài": "Người nhận bản tổng hợp" (người, bắt buộc); "Số Zalo của bếp" (văn bản, bắt buộc);
      - "Cài đặt theo đơn vị": "Giờ chốt danh sách" (giờ, mặc định 09:30); "Đơn giá suất" (số tiền, mặc định 35.000 đ).
  - **"Chạy thử":**
    - chọn vai trò: "Nhân viên", "Trưởng phòng", "Người nhận bản tổng hợp";
    - khung xem trang "Suất ăn hôm nay · Thứ Năm, 03/12/2026 · chốt lúc 09:30" với dữ liệu mẫu theo vai trò đã chọn. Tên trong dữ liệu mẫu đã xóa ("Người dùng mẫu 01"…):
      - Nhân viên: suất hôm nay "Cơm gà xối mỡ", nút "Đổi món" và "Hủy suất" (khóa vì đã qua 09:30), bảng 3 dòng của mình;
      - Trưởng phòng: "9 suất hôm nay", "2 chưa đăng ký", "315.000 đ", bảng dòng của Phòng Tổng hợp;
      - Người nhận bản tổng hợp: Phòng Tổng hợp 9 suất, Phòng Kỹ thuật 17 suất, cộng 26 suất · 910.000 đ; số suất theo món; chip "Đã gửi bếp qua Zalo lúc 09:30";
    - "Kịch bản thử": "Đăng ký rồi chốt danh sách" (12 bước) và "Hủy suất sau giờ chốt bị chặn" (4 bước), mỗi kịch bản có nút "Chạy" và kết quả lần chạy gần nhất ("Đạt · 03/12 10:14"); nút "Ghi kịch bản".
  - **"Phiên bản":**
    - máy đề nghị "1.0.0 · bản lớn", lý do "Trường Món đổi kiểu từ Văn bản sang Liên kết tới Thực đơn", kèm các thay đổi so với 0.9.2 và mức của từng thay đổi: đổi kiểu trường Món (bản lớn), xóa trường Ghi chú bếp (bản lớn), thêm trang Thực đơn tuần (bản nhỏ), thêm bước Gửi Zalo ở luồng Tổng hợp gửi bếp (bản nhỏ), thêm quyền Gửi qua kênh Zalo và tên bí mật zalo_bep_token (cần duyệt). Cùng 5 thay đổi này hiện ở 7d và thẻ "So với 0.9.2" của 7e;
    - "Bước chuyển dữ liệu": "Ghép Món theo tên vào Thực đơn. 3 dòng không khớp để trống và báo người bảo trì.";
    - ô "Nhật ký thay đổi" (bắt buộc khi gửi), đã ghi ba dòng như ở 7d;
    - danh sách bản trước: 0.9.2 (18/11, đang chạy, Chia sẻ có mời), 0.9.1 (05/11), 0.9.0 (22/10), mỗi bản một dòng thay đổi.
  - **"Manifest":** manifest do máy sinh, xem dạng cây hoặc văn bản (YAML), chip "Chỉ đọc" (rê chuột: "Manifest tự sinh từ các đối tượng của gói. Không sửa tay."), nút "Sao chép" và "Tải tệp".
- **Cột phải:**
  - **"Kiểm tự động khi lưu":** "11 đạt · 1 cảnh báo · 0 lỗi" kèm thanh màu, dòng cảnh báo "Truy vấn có chỉ mục: Bộ lọc theo Ngày ở trang Suất ăn hôm nay chưa có chỉ mục." (khớp 7d), nút "Xem phiếu kiểm" (sang 7d);
  - **"Người bảo trì":** Phạm Thu Hà, Lê Minh Tâm, nút "+ Thêm" (hộp chọn người);
  - **"Mời dùng thử":** Phòng Kỹ thuật ("Đã cài 0.9.2 · 64 người"), nút "+ Mời đơn vị" (hộp chọn đơn vị; đơn vị mới hiện "chờ đồng ý");
  - **"Trợ lý dựng gói":** chip "Chỉ dựng nháp", ô nhập "Mô tả việc bạn muốn thêm…", gợi ý "Thêm báo cáo suất ăn theo tháng cho từng phòng". Trợ lý chỉ dựng nháp (§4.6): gửi xong hiện khung "Nháp từ trợ lý" (Trang Báo cáo suất ăn tháng; Kiểu xem Suất ăn theo phòng và tháng) với nút "Giữ" và "Bỏ"; giữ thì trang mới vào cây.

## Dữ liệu
- `pack_workspaces`: gói, chủ gói, người dựng, người bảo trì, schema thử `kobo_dev`, dữ liệu mẫu, người được mời thử.
- `pack_permissions`: quyền gói xin theo phiên bản.
- `feature_pack_versions`: số phiên bản, nhật ký thay đổi, bước chuyển dữ liệu, tham số khi cài.
- Đối tượng của gói: bảng, biểu mẫu, luồng, trang, mục menu, cài đặt đơn vị, công cụ trợ lý, của G1–G8.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Bấm một đối tượng trong cây | Người dựng | Mở trình dựng tương ứng (3a, 3d, 3e, 2a) trên bảng thử |
| Chọn vai trò ở "Chạy thử" | Người dựng, người được mời thử | Khung xem đổi theo quyền của vai trò |
| Chạy kịch bản thử | Người dựng | Chạy trên dữ liệu mẫu; ghi kết quả; kiểm tự động chạy lại các kịch bản mỗi lần gửi |
| Lưu | Người dựng | Lưu nháp và chạy kiểm tự động |
| Kiểm tra và gửi | Người dựng | Sang 7d |
| + Thêm người bảo trì, + Mời đơn vị | Người dựng | Thêm người hoặc đơn vị |
| Gửi mô tả cho trợ lý dựng gói | Người dựng | Trợ lý dựng nháp bảng, biểu mẫu hay luồng; người dựng xem rồi giữ hoặc bỏ |

## Quy tắc và thông báo
- Gói chỉ là cấu hình ghép từ các loại có sẵn. Không có chỗ viết mã trong gói (ADR 0010).
- Mọi truy cập ra ngoài gói phải có trong "Quyền gói xin". Thiếu thì kiểm tự động báo lỗi khi lưu.
- Tên bí mật không bao giờ mang giá trị.
- Phiên bản do máy đề nghị:
  - thêm trường hay thêm trang là bản nhỏ;
  - xóa trường hay đổi kiểu là bản lớn, phải có bước chuyển dữ liệu.
- Gói không mang dữ liệu thật, chỉ mang dữ liệu mẫu và danh mục đi kèm có đánh dấu.

## Trạng thái
- **Người được mời thử:** chỉ thẻ "Chạy thử"; cây và các nút sửa bị khóa.
- **Phiên bản đang chờ duyệt:** chip "1.0.0 chờ duyệt kho". Sửa tiếp thì tạo nháp 1.0.1 hoặc 1.1.0.
- **Kiểm tự động có lỗi:** khung đỏ ở cột phải; nút "Kiểm tra và gửi" vẫn mở được để xem lỗi.

## Liên quan
7a, 7c, 7d; 3a, 3d, 3e, 2a (trình dựng); §4.6 (trợ lý chỉ tạo nháp); ADR 0010, 0011.

## Nghiệm thu
- [ ] Bản nháp chỉ ghi vào bảng thử trong `kobo_dev`; dữ liệu thật không đổi.
- [ ] Đổi kiểu trường thì máy đề nghị bản lớn và đòi bước chuyển dữ liệu.
- [ ] Thêm một bước gọi máy chủ chưa có trong quyền xin thì kiểm tự động báo lỗi khi lưu.
- [ ] Chạy thử với vai trò Nhân viên chỉ thấy dòng của mình.
