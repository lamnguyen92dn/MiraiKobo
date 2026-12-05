# 7d · Kiểm tra và gửi lên kho

- **Mockup:** [docs/mockups/src/screens/MakerSubmit.jsx](../mockups/src/screens/MakerSubmit.jsx)
- **Giai đoạn:** G9 (kiểm tự động, tầng phát hành, duyệt kho; bảng `pack_check_runs`, `feature_pack_versions`, `pack_reviews` ở §5)
- **Người dùng:** người dựng và người bảo trì của gói (mockup: Phạm Thu Hà).
- **Đường vào:** nút "Kiểm tra và gửi" ở 7b; "Xem phiếu kiểm" ở 7b.

## Mục đích
Trước khi một phiên bản đến tay đơn vị khác, máy kiểm toàn bộ gói và ra phiếu kiểm. Người dựng chọn tầng phát hành, ghi nhật ký thay đổi và gửi. Tầng rộng, tức Toàn công ty và Chính thức, phải qua duyệt kho.

## Bố cục
- **Đầu trang:**
  - đường dẫn "Dựng gói › Đăng ký suất ăn › Kiểm tra và gửi", tiêu đề "Kiểm tra và gửi lên kho";
  - chip "1.0.0 · bản lớn";
  - nút "Chạy lại kiểm tra".
- **Cột trái, "Phiếu kiểm tự động":**
  - tóm tắt "Chạy lúc 03/12 10:14 · 11 đạt · 1 cảnh báo · 0 lỗi";
  - các nhóm, mỗi dòng có biểu tượng đạt, cảnh báo hoặc lỗi kèm câu giải thích:
    - **"Luật D3, D4":**
      - "Không gửi hay duyệt hồ sơ thay người": Đạt;
      - "Không ghi vào nguồn ngoài": Đạt;
      - "Chỉ gọi máy chủ đã khai": "1 máy chủ: zalo_gateway";
      - "Không chạy mã": Đạt;
    - **"Quyền":**
      - "Mọi truy cập ra ngoài gói có trong quyền xin": "5 quyền";
      - "Trường nhạy cảm đã đánh dấu": "Không có trường nhạy cảm";
    - **"Chi phí":**
      - "Công thức không lồng quá sâu": "Sâu nhất 2 / 8";
      - "Luồng trong giới hạn": "2 luồng, ước tính 44 lượt mỗi ngày mỗi đơn vị";
      - cảnh báo "Truy vấn có chỉ mục": "Bộ lọc theo Ngày ở trang Suất ăn hôm nay chưa có chỉ mục. Máy tạo chỉ mục khi cài.";
    - **"Phụ thuộc":**
      - "Gói cần có trong kho, đúng phiên bản": "Không cần gói nào";
      - "Tên không trùng": Đạt;
    - **"Kịch bản thử":**
      - "Đăng ký rồi chốt danh sách": "Đạt · 12 bước";
      - "Hủy suất sau giờ chốt bị chặn": "Đạt · 4 bước".
- **Cột phải, "Gửi phiên bản":**
  - **"Tầng phát hành"**, bốn thẻ chọn, mỗi thẻ ghi điều kiện:
    - "Trong đơn vị": "Phòng Tổng hợp và đơn vị con · quản trị đơn vị bật";
    - "Chia sẻ có mời": "Đơn vị được mời đồng ý cài · đang ở tầng này (0.9.2)";
    - "Toàn công ty": "Mọi đơn vị, ở thẻ Gói đơn vị chia sẻ · cần duyệt kho", đang chọn;
    - "Chính thức": "Cần đội CNTT nhận bảo trì", khóa, kèm chữ "Gửi đề nghị cho Phòng CNTT";
  - **"Phiên bản":** "1.0.0 · bản lớn: đổi kiểu trường Món", "Có bước chuyển dữ liệu";
  - **"Nhật ký thay đổi"** (bắt buộc), mockup đã điền:
    - "Món chọn từ Thực đơn tuần thay vì gõ tay.";
    - "Gửi danh sách cho bếp qua Zalo lúc chốt.";
    - "Thêm trang Thực đơn tuần.";
  - **"Ai sẽ duyệt":**
    - "Kho tính năng: nhóm duyệt kho";
    - "An toàn thông tin: vì gói gửi qua máy chủ zalo_gateway";
    - dòng "Không tự duyệt vì: bản lớn; thêm quyền Gửi qua kênh Zalo.";
  - **"Hạn duyệt":** "3 ngày làm việc, đến 08/12/2026";
  - **nút chính** "Gửi duyệt".
- **Sau khi gửi:** khung xanh "Đã gửi 03/12 10:20. Chờ duyệt kho, hạn 08/12. Bạn nhận thông báo khi có kết quả." Nút "Gửi duyệt" thành "Rút lại".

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
- **Đang kiểm:** thanh tiến độ "Đang chạy kịch bản thử 1/2".
- **Có lỗi:** dòng lỗi đỏ, nút "Gửi duyệt" khóa.
- **Đã gửi:** như phần Bố cục.
- **Bị trả lại:** khung đỏ kèm lý do của người duyệt, nút "Mở xưởng để sửa".

## Liên quan
7b, 7e, 2d (thẻ Chờ duyệt); D3, D4; ADR 0010, 0011; G9.

## Nghiệm thu
- [ ] Gói có bước gọi máy chủ chưa khai thì phiếu kiểm báo lỗi và không gửi được.
- [ ] Bản chỉ thêm trường, không thêm quyền thì được tự duyệt.
- [ ] Gói gọi máy chủ ngoài thì có thêm người duyệt an toàn thông tin.
