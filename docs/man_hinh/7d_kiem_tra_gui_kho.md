# 7d · Kiểm tra và gửi lên kho

- **Mockup:** [docs/mockups/src/screens/MakerSubmit.jsx](../mockups/src/screens/MakerSubmit.jsx)
- **Giai đoạn:** G9 (kiểm tự động, tầng phát hành, duyệt kho; bảng `pack_check_runs`, `feature_pack_versions`, `pack_reviews` ở §5)
- **Người dùng:** người dựng và người bảo trì của gói (mockup: Phạm Thu Hà).
- **Đường vào:** nút "Kiểm tra và gửi" ở 7b; "Xem phiếu kiểm" ở 7b.

## Mục đích
Trước khi một phiên bản đến tay đơn vị khác, máy kiểm toàn bộ gói và ra phiếu kiểm. Người dựng chọn tầng phát hành, ghi nhật ký thay đổi và gửi. Tầng rộng, tức Toàn công ty và Chính thức, phải qua duyệt kho.

## Bố cục
- **Đầu trang:**
  - đường dẫn "Dựng gói › Gói của tôi › Đăng ký suất ăn › Kiểm tra và gửi" ("Gói của tôi" về 7a, "Đăng ký suất ăn" về 7b), tiêu đề "Kiểm tra và gửi lên kho";
  - chip "1.0.0 · bản lớn"; sau khi gửi thêm chip "Chờ duyệt kho";
  - thanh bước "Kiểm tự động" · "Gửi duyệt" · "Duyệt kho" · "Phát hành" (tầng tự phát hành chỉ có "Kiểm tự động" · "Phát hành");
  - nút "Mở xưởng để sửa" (sang 7b) và nút "Chạy lại kiểm tra".
- **Cột trái, "Phiếu kiểm tự động":**
  - tóm tắt "Chạy lúc 03/12 10:14 · 11 đạt · 1 cảnh báo · 0 lỗi", kèm thanh màu; chip "Không có lỗi" ở đầu thẻ;
  - phiếu có 12 mục kiểm, chia nhóm; mỗi nhóm ghi "n/m đạt". Mỗi dòng có biểu tượng đạt, cảnh báo hoặc lỗi, câu giải thích, và chữ "Đạt", "Cảnh báo" hoặc "Lỗi" ở bên phải:
    - **"Luật D3, D4":**
      - "Không gửi hay duyệt hồ sơ thay người": "Không có bước gửi hay duyệt hồ sơ";
      - "Không ghi vào nguồn ngoài": "Chỉ ghi vào bảng Suất ăn, Thực đơn của gói";
      - "Chỉ gọi máy chủ đã khai": "1 máy chủ: zalo_gateway";
      - "Không chạy mã": "Không có bước chạy mã";
    - **"Quyền":**
      - "Mọi truy cập ra ngoài gói có trong quyền xin": "5 quyền";
      - "Trường nhạy cảm đã đánh dấu": "Không có trường nhạy cảm";
    - **"Chi phí":**
      - "Công thức không lồng quá sâu": "Sâu nhất 2 / 8";
      - "Luồng trong giới hạn": "2 luồng, ước tính 44 lượt mỗi ngày mỗi đơn vị";
      - cảnh báo "Truy vấn có chỉ mục": "Bộ lọc theo Ngày ở trang Suất ăn hôm nay chưa có chỉ mục. Máy tạo chỉ mục khi cài.";
    - **"Phụ thuộc":**
      - "Gói cần có trong kho, đúng phiên bản": "Không cần gói nào";
      - "Tên không trùng": "Không trùng tên hay mã gói nào trong kho";
    - **"Kịch bản thử":** một mục "Kịch bản thử chạy đạt", "2 kịch bản trên 40 dòng dữ liệu mẫu", bên dưới liệt kê:
      - "Đăng ký rồi chốt danh sách": "Đạt · 12 bước";
      - "Hủy suất sau giờ chốt bị chặn": "Đạt · 4 bước".
- **Cột phải, "Gửi phiên bản":**
  - **"Tầng phát hành"**, bốn thẻ chọn (lưới 2 × 2), mỗi thẻ ghi điều kiện:
    - "Trong đơn vị": "Phòng Tổng hợp và đơn vị con", "Quản trị đơn vị bật";
    - "Chia sẻ có mời": "Đơn vị được mời đồng ý cài", chip "Đang ở tầng này · 0.9.2";
    - "Toàn công ty": "Mọi đơn vị", "Ở thẻ Gói đơn vị chia sẻ", chip "Cần duyệt kho", đang chọn;
    - "Chính thức": "Cần đội CNTT nhận bảo trì", khóa, kèm liên kết "Gửi đề nghị cho Phòng CNTT". Liên kết mở hộp "Đề nghị lên tầng Chính thức" (ô "Lý do đề nghị", nút "Gửi đề nghị"); gửi xong thẻ ghi "Đã gửi đề nghị 03/12";
  - dưới các thẻ, **điều kiện của tầng đang chọn** (đổi theo tầng):
    - Trong đơn vị: "Kiểm tự động không có lỗi", "Bạn có quyền dựng trên Phòng Tổng hợp", "Quản trị đơn vị bật gói cho từng đơn vị con";
    - Chia sẻ có mời: "Kiểm tự động không có lỗi", "Quyền dựng của bạn cho tự phát hành tới tầng này", "Phòng Kỹ thuật đang dùng 0.9.2, nhận lời mời cập nhật";
    - Toàn công ty: "Kiểm tự động không có lỗi", "Có 2 người bảo trì: Phạm Thu Hà, Lê Minh Tâm", "Qua duyệt kho trước khi lên thẻ Gói đơn vị chia sẻ";
  - **"Phiên bản":** "1.0.0", "Bản lớn: đổi kiểu trường Món", "So với 0.9.2 · 5 thay đổi", chip "Có bước chuyển dữ liệu";
  - **"Nhật ký thay đổi"** (bắt buộc), mockup đã điền:
    - "Món chọn từ Thực đơn tuần thay vì gõ tay.";
    - "Gửi danh sách cho bếp qua Zalo lúc chốt.";
    - "Thêm trang Thực đơn tuần.";
  - **"Ai sẽ duyệt"** (đổi theo tầng):
    - Toàn công ty:
      - "Kho tính năng", "Nhóm duyệt kho", chip "Luôn có";
      - "An toàn thông tin", "Nhóm an toàn thông tin, Phòng CNTT", "Vì gói gửi qua máy chủ zalo_gateway", chip "Theo nội dung";
      - dòng "Không tự duyệt vì: bản lớn; thêm quyền Gửi qua kênh Zalo.";
    - Trong đơn vị, Chia sẻ có mời: "Không cần duyệt kho" kèm một câu giải thích;
  - **"Hạn duyệt":** "3 ngày làm việc, đến 08/12/2026". Ở tầng Trong đơn vị và Chia sẻ có mời, dòng này thành "Phát hành: Ngay khi bấm, phiếu kiểm đã đạt";
  - **nút chính** "Gửi duyệt"; ở tầng Trong đơn vị và Chia sẻ có mời là "Phát hành". Nút khóa khi nhật ký trống ("Cần ghi nhật ký thay đổi trước khi gửi.") hoặc đang kiểm.
- **Sau khi gửi:** thông báo "Đã gửi duyệt bản 1.0.0"; chân cột phải ghi "Đã gửi 03/12 10:20. Chờ duyệt kho, hạn 08/12. Bạn nhận thông báo khi có kết quả." Nút "Gửi duyệt" thành "Rút lại". Thẻ tầng và nhật ký khóa. Bấm "Rút lại" thì về như trước, kèm dòng "Đã rút lại lượt duyệt lúc 10:24."
- **Sau khi phát hành** (tầng Trong đơn vị, Chia sẻ có mời): bấm "Phát hành" mở hộp xác nhận "Phát hành 1.0.0 ở tầng …?"; xong thì chân cột phải ghi "Đã phát hành 03/12 10:20 ở tầng …", nút "Về Gói của tôi".

## Dữ liệu
- `pack_check_runs`: luật, kết quả từng mục, kịch bản chạy thử, thời điểm.
- `feature_pack_versions`: tầng đề nghị, nhật ký thay đổi, bước chuyển dữ liệu.
- `pack_reviews`: lượt duyệt mới, người duyệt theo nội dung gói, hạn.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chạy lại kiểm tra | Người dựng | Tạo phiếu kiểm mới |
| Chọn tầng | Người dựng | Đổi điều kiện và danh sách người duyệt |
| Gửi duyệt | Người dựng | Tầng Trong đơn vị, Chia sẻ có mời: phát hành ngay khi kiểm đạt. Toàn công ty, Chính thức: tạo lượt duyệt, gói vào hàng chờ (7e, 2d) |
| Rút lại | Người dựng | Hủy lượt duyệt đang chờ |

## Quy tắc và thông báo
- Phiếu có lỗi thì không gửi được: "Còn n lỗi trong phiếu kiểm. Sửa rồi chạy lại."
- Cảnh báo không chặn gửi, nhưng người duyệt thấy.
- **Tự duyệt:** bản cập nhật nhỏ tự duyệt khi đủ bốn điều kiện:
  - không thêm quyền;
  - không thêm máy chủ;
  - không xóa trường;
  - kiểm tự động đạt.
  Có tự duyệt thì nút đổi thành "Phát hành" và ghi "Bản này được tự duyệt vì chỉ thêm trường, không thêm quyền."
- **Người duyệt thêm theo nội dung:**
  - chủ dữ liệu, khi gói đọc bảng lõi nhạy cảm hay bảng nhạy cảm;
  - an toàn thông tin, khi gói gọi máy chủ ngoài.
- Gói ở tầng Toàn công ty trở lên cần ít nhất 2 người bảo trì.

## Trạng thái
- **Đang kiểm:** thanh tiến độ "Đang chạy kịch bản thử 1/2", rồi 2/2; nút "Chạy lại kiểm tra" thành "Đang kiểm…", nút "Gửi duyệt" khóa.
- **Có lỗi:** dòng lỗi đỏ, chip "n lỗi", điều kiện đầu của tầng thành "Phiếu kiểm còn n lỗi", nút "Gửi duyệt" khóa kèm "Còn n lỗi trong phiếu kiểm. Sửa rồi chạy lại."
- **Đã gửi:** như phần Bố cục.
- **Bị trả lại:** khung đỏ kèm lý do của người duyệt. Nút "Mở xưởng để sửa" ở đầu trang luôn có. Mockup chưa vẽ trạng thái này.

## Liên quan
7b, 7e, 2d (thẻ Chờ duyệt); D3, D4; ADR 0010, 0011; G9.

## Nghiệm thu
- [ ] Gói có bước gọi máy chủ chưa khai thì phiếu kiểm báo lỗi và không gửi được.
- [ ] Bản chỉ thêm trường, không thêm quyền thì được tự duyệt.
- [ ] Gói gọi máy chủ ngoài thì có thêm người duyệt an toàn thông tin.
