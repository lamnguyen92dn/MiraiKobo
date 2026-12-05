# 7i · Kịch bản thử và tiêu chí

- **Mockup:** [docs/mockups/src/screens/MakerTests.jsx](../mockups/src/screens/MakerTests.jsx)
- **Giai đoạn:** G9 (kiểm thử của người dựng; ADR 0017; bảng `pack_test_criteria`, `pack_test_scenarios`, `pack_test_runs`, `pack_sample_personas`, `pack_host_mocks` ở §5)
- **Người dùng:**
  - người dựng và người bảo trì của gói (mockup: Phạm Thu Hà · Chuyên viên · Phòng Tổng hợp);
  - người được mời thử: chỉ xem và chạy kịch bản, không sửa;
  - người duyệt kho xem cùng nội dung ở thẻ "Kiểm thử" của 7e.
- **Đường vào:** thẻ "Kiểm thử" ở 7b (thay thẻ "Chạy thử" cũ); dòng "Tiêu chí nghiệm thu" ở phiếu kiểm 7d.

## Mục đích
Người dựng chứng minh gói làm đúng điều nó hứa mà không viết mã:
- ghi tiêu chí nghiệm thu bằng lời thường;
- ghi kịch bản thử bằng cách thao tác như người dùng thật, rồi thêm các điều phải đúng;
- chạy lại bất cứ lúc nào, trên dữ liệu mẫu, với người dùng mẫu, đồng hồ giả và máy chủ giả lập.

Kiểm tự động và người duyệt kho dùng chính các kịch bản này.

## Bố cục
- **Mockup mở sẵn:** gói Đăng ký suất ăn, nháp 1.0.0, lúc 03/12/2026 10:14. Kịch bản "Tổng hợp gửi bếp lúc 09:30" đang chọn, lần chạy cuối đạt.
- **Đầu trang:**
  - đường dẫn "Dựng gói › Gói của tôi › Đăng ký suất ăn › Kiểm thử", tiêu đề "Kiểm thử Đăng ký suất ăn", chip "Nháp 1.0.0";
  - dòng tóm tắt "5 tiêu chí · 5 kịch bản · 5/5 tiêu chí có kịch bản đạt · chạy lúc 10:14";
  - nút "Chạy tất cả" và nút chính "Ghi kịch bản mới".
- **Cột trái, "Tiêu chí nghiệm thu".** Mỗi tiêu chí có mã, nội dung, kịch bản gắn kèm và chip kết quả:
  - TC-01 "Nhân viên đăng ký suất ăn cho ngày mai trước giờ chốt" → "Đăng ký rồi chốt danh sách", Đạt;
  - TC-02 "Sau giờ chốt không đăng ký hay hủy suất được, có câu báo" → "Hủy suất sau giờ chốt bị chặn", Đạt;
  - TC-03 "Lúc chốt, bếp nhận danh sách gộp theo phòng, không có tên người" → "Tổng hợp gửi bếp lúc 09:30", Đạt;
  - TC-04 "Nhân viên chỉ thấy suất của mình; trưởng phòng thấy cả phòng" → "Phạm vi xem theo vai trò", Đạt;
  - TC-05 "Thành tiền tính theo đơn giá của đơn vị" → "Thành tiền theo đơn giá của đơn vị", Đạt.

  Cuối cột có nút "+ Thêm tiêu chí" và gợi ý của trợ lý "Đề nghị tiêu chí từ mô tả gói" (nháp).
- **Giữa: kịch bản đang chọn.**
  - **Đầu:** tên, tiêu chí gắn kèm, "Bắt đầu: Người dùng mẫu 01 · Nhân viên · Phòng mẫu A · đồng hồ 04/12/2026 08:50"; nút "Chạy", "Ghi tiếp", "Thêm điều phải đúng", "Nhân bản".
  - **Danh sách bước.** Điều phải đúng có dấu ✓ và ảnh màn thu nhỏ khi đã chạy:
    1. Đặt đồng hồ 04/12/2026 08:50.
    2. Đăng nhập là Người dùng mẫu 01 (Phòng mẫu A).
    3. Mở trang "Suất ăn hôm nay".
    4. Bấm "Đăng ký", chọn món "Cơm gà xối mỡ", gửi biểu mẫu.
    5. ✓ Kiểu xem "Suất của tôi" có 1 dòng.
    6. Đăng nhập là Người dùng mẫu 05 (Phòng mẫu B), đăng ký 1 suất.
    7. Đặt đồng hồ 09:30, chạy ngay luồng theo lịch "Tổng hợp gửi bếp".
    8. ✓ Luồng "Tổng hợp gửi bếp" chạy đạt.
    9. ✓ Máy chủ giả lập `zalo_gateway` nhận 1 tin, nội dung chứa "Phòng mẫu A: 1 suất" và "Phòng mẫu B: 1 suất".
    10. ✓ Nội dung tin không chứa "Người dùng mẫu" (không có tên người).
  - **Kết quả lần chạy cuối:** "Đạt · 03/12 10:14 · 10 bước · 3,2 giây"; mỗi bước có thời gian.
- **Cột phải, "Môi trường thử":**
  - "Dữ liệu mẫu": "40 dòng · đặt lại trước mỗi lần chạy", liên kết "Sửa dữ liệu mẫu";
  - "Người dùng mẫu": Người dùng mẫu 01–04 (Nhân viên, Phòng mẫu A), Người dùng mẫu 05–06 (Nhân viên, Phòng mẫu B), Trưởng phòng mẫu A, Bếp mẫu;
  - "Đồng hồ giả": "Mặc định 04/12/2026 09:00; kịch bản tự đặt giờ";
  - "Máy chủ giả lập": `zalo_gateway`, "Ghi lại tin nhắn · trả 'đã gửi'", "2 phản hồi mẫu", liên kết "Xem tin đã nhận";
  - "Lần chạy gần đây": 5 lần cuối, có người chạy và kết quả.
- **Chế độ ghi** (bấm "Ghi kịch bản mới" hoặc "Ghi tiếp"):
  - dải đỏ "Đang ghi · Người dùng mẫu 01", khung xem trước trang của gói, thanh nổi "Thêm điều phải đúng", "Đổi người dùng mẫu", "Đặt đồng hồ", "Dừng ghi";
  - mỗi thao tác hiện ngay thành một bước mới ở danh sách.
- **Hộp "Thêm điều phải đúng":** chọn loại theo danh sách cố định của ADR 0017; chọn đối tượng (trang, kiểu xem, trường, luồng, máy chủ giả lập) theo tên; nhập giá trị mong đợi; nút "Hủy", "Thêm".
- **Kịch bản trượt** (chọn lần chạy trượt trong "Lần chạy gần đây"):
  - bước trượt viền đỏ, "Mong đợi: … · Thực tế: …", ảnh màn lúc trượt;
  - chip tiêu chí liên quan đổi thành "Trượt", tóm tắt đầu trang giảm theo.

## Dữ liệu
- `pack_test_criteria`: gói, phiên bản, mã TC, nội dung, kịch bản gắn kèm.
- `pack_test_scenarios`: gói, phiên bản, tên, người dùng mẫu bắt đầu, đồng hồ bắt đầu, các bước (jsonb: loại bước, đối tượng theo `stable_key`, giá trị), tiêu chí.
- `pack_test_runs`: kịch bản, phiên bản, lúc, người chạy hoặc "kiểm tự động", kết quả từng bước, ảnh màn, thời gian.
- `pack_sample_personas`: gói, mã, tên mẫu, vai trò, đơn vị mẫu.
- `pack_host_mocks`: gói, mã máy chủ đã khai, phản hồi mẫu, yêu cầu đã ghi lại.
- Dữ liệu mẫu và không gian `kobo_dev` như 7b.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chạy, Chạy tất cả | Người dựng, người được mời thử | Đặt lại dữ liệu mẫu, chạy kịch bản trên bản nháp, ghi `pack_test_runs` |
| Ghi kịch bản mới, Ghi tiếp | Người dựng | Vào chế độ ghi; mỗi thao tác thành một bước |
| Thêm điều phải đúng | Người dựng | Thêm bước kiểm vào vị trí đang chọn |
| Sửa, xóa, đổi thứ tự bước | Người dựng | Lưu kịch bản; kiểm tự động chạy lại kịch bản đó |
| Thêm tiêu chí, gắn kịch bản | Người dựng | Lưu tiêu chí; tiêu chí chưa có kịch bản đạt hiện chip "Chưa có kịch bản" |
| Đề nghị tiêu chí từ mô tả gói | Người dựng | Trợ lý tạo tiêu chí nháp; người dựng giữ hay bỏ |
| Sửa dữ liệu mẫu, thêm phản hồi mẫu | Người dựng | Lưu vào không gian dựng; lần chạy sau dùng bản mới |

## Quy tắc và thông báo
- **Gửi lên kho cần cả ba điều sau:**
  - mọi tiêu chí có ít nhất một kịch bản đạt;
  - mọi kịch bản đều đạt;
  - kịch bản của bản trước vẫn đạt, trừ kịch bản nhật ký thay đổi ghi là đã thay.

  Thiếu thì phiếu kiểm 7d báo lỗi, ví dụ "TC-06 chưa có kịch bản đạt".
- **Không gian dựng không gọi máy chủ thật.** Mọi yêu cầu tới máy chủ đã khai đi vào máy giả lập. Bí mật chỉ là tên.
- **Dữ liệu mẫu và người dùng mẫu không có tên người thật.**
- **Bước bám theo đối tượng,** không bám vị trí trên màn hình. Đối tượng bị xóa thì bước báo "Không tìm thấy <tên>", kịch bản trượt.
- **Bản lớn:** kịch bản chạy trên cả bản cũ và bản mới, có cầu nối dữ liệu (ADR 0012).

## Trạng thái
- **Chưa có tiêu chí:** "Ghi điều gói phải làm được, mỗi điều một tiêu chí. Trợ lý có thể đề nghị từ mô tả gói."
- **Đang chạy:** thanh tiến độ theo bước; nút "Chạy" thành "Dừng".
- **Người được mời thử:** không có nút ghi, sửa, thêm.

## Liên quan
7b, 7d, 7e; 3e (chạy thử luồng), 2a (khung xem trước); ADR 0010, 0012, 0015, 0017; G9.

## Nghiệm thu
- [ ] `NT-7i-01` Kịch bản "Tổng hợp gửi bếp lúc 09:30" chạy với đồng hồ giả và máy giả lập `zalo_gateway`; không có tin nào gửi ra ngoài; điều phải đúng "không chứa tên người" trượt khi luồng đưa tên người vào tin.
- [ ] `NT-7i-02` Gửi lên kho khi TC-05 không còn kịch bản đạt: phiếu kiểm báo lỗi, nút "Gửi duyệt" khóa.
- [ ] `NT-7i-03` Đổi bố cục trang "Suất ăn hôm nay" (dời phần tử, đổi nhãn khung) mà kịch bản vẫn đạt; xóa trường Món thì bước liên quan báo "Không tìm thấy Món".
- [ ] `NT-7i-04` Hai lần chạy liền nhau cho cùng kết quả: dữ liệu mẫu được đặt lại trước mỗi lần chạy.
- [ ] `NT-7i-05` Bản 1.1.0 làm kịch bản "Phạm vi xem theo vai trò" của 1.0.0 trượt: phiếu kiểm báo lỗi, trừ khi nhật ký thay đổi ghi kịch bản đó đã được thay.
