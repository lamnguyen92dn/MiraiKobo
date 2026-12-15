# 6g · Kho tài liệu

- **Mockup:** [docs/mockups/src/screens/GvDocuments.jsx](../mockups/src/screens/GvDocuments.jsx)
- **Giai đoạn:** G1 (bảng, trường tệp, thùng rác), G4 (kiểu xem cây, chia sẻ có hạn, xuất); G5 biểu mẫu xác nhận, G6 luồng, G7 trang; mục 11.1, 11.2, 11.4 của kế hoạch
- **Gói:** `tai_lieu` (không cần gói nào khác; có `giao_viec`, `du_an` thì mở rộng). Tab "Tài liệu" trong Chi tiết công việc và Chi tiết dự án là phần mở rộng của gói, chỉ có khi đơn vị có thêm `giao_viec` hoặc `du_an`
- **Người dùng:**
  - Mọi người trong phòng: xem, tìm, tải về.
  - Người phụ trách thư mục: tải lên, sửa, xóa trong nhánh của mình; xác nhận rà soát.
  - Lãnh đạo phòng: phân người phụ trách, mở và đóng kỳ rà soát, xem báo cáo cả phòng.
  - Quản trị: dựng cây, Khung thư mục (khung chung: quản trị hệ thống; khung của đơn vị: quản trị đơn vị).
- **Đường vào:** thanh bên Giao việc › Kho tài liệu. Tab "Tài liệu" của Chi tiết công việc (5e) và Chi tiết dự án (6c). Đường dẫn chia sẻ. Thông báo kỳ rà soát.

## Mục đích
Giữ hồ sơ tài liệu của phòng theo cây thư mục và các ngăn chuẩn. Biết hồ sơ nào đang thiếu ngăn, ai chưa cập nhật, kỳ rà soát đã xác nhận tới đâu. Chia sẻ một tệp hoặc thư mục có hạn dùng.

## Bố cục
- **Thanh bên:** menu Giao việc của Nguyễn Văn An · Trưởng phòng · Phòng Tổng hợp, mục "Kho tài liệu" đang chọn. Khi "Xem trước với vai trò" ở Báo cáo theo dõi hồ sơ là "Người phụ trách": người đăng nhập là Đỗ Văn Long · Chuyên viên, menu bỏ "Hồ sơ chờ duyệt" và nhóm Phòng Tổng hợp.
- **Đầu trang:** đường dẫn Giao việc, tiêu đề "Kho tài liệu", phòng (ở Báo cáo theo dõi hồ sơ: "Kho dùng chung · Phòng Tổng hợp"); nút Hướng dẫn (quy tắc tải lên, người phụ trách, kỳ rà soát, chia sẻ, cách đếm, khung); nút "Báo cáo theo dõi hồ sơ" (ở tab báo cáo thay bằng "Xem trước với": Lãnh đạo / Người phụ trách), "Tải file lên".
- **Tab:** Kho tài liệu · Chi tiết thư mục · Chia sẻ có hạn · Báo cáo theo dõi hồ sơ · Tài liệu của công việc · Khung thư mục.
- **Kho tài liệu:**
  - trái: cây "Thư mục" (2 kho: "Kho dùng chung · Phòng Tổng hợp", "Kho riêng · Nguyễn Văn An"), số mục mỗi nút, ngăn trống ghi "trống";
  - phải: đường dẫn thư mục; "Thêm thư mục", "Tải file lên";
  - băng kỳ rà soát khi người đăng nhập còn hồ sơ chưa xác nhận: "Rà soát hồ sơ 2026, hạn 15/12/2026: bạn còn 1 hồ sơ chưa xác nhận (Văn bản đến – đi 2026)", nút "Mở để xác nhận";
  - đầu bảng: ô "Tìm trong thư mục này" (tìm cả thư mục con), chọn "Cập nhật" (Mọi lúc, Hôm nay, 7 ngày, 30 ngày, Năm 2026, Năm 2025) và "Loại tệp" (Tất cả, PDF, Word, Excel, Ảnh), số mục; dải "Đang lọc" với chip gỡ được, "Xóa hết";
  - bảng: Tên thư mục / tệp (chip "Đang thiếu"), Kích thước, Cập nhật, Phụ trách (nhãn "thừa kế") hoặc Nằm trong (khi lọc), Rà soát, nút thao tác (⋯);
  - vùng thả tệp, khung "Đang tải lên"; menu thao tác mở ngay dưới dòng; hộp "Xác nhận rà soát" mở dưới nút "Xác nhận…".
- **Chi tiết thư mục:** thẻ thông tin (Thư mục cha, Đường dẫn, Gắn với, Khung đã áp, Tổng số tệp, Đang thiếu, Cập nhật gần nhất, Kỳ rà soát); "Các ngăn" (Ngăn cấp 2, Tệp, Tình trạng); "Người phụ trách" với "Phân người quản lý…", "Gỡ" (quy tắc quyền ở chú giải cạnh tiêu đề); "Kỳ rà soát"; "Lịch sử".
- **Chia sẻ có hạn:** trái: chia sẻ với "Một người" / "Cả phòng" / "Đường dẫn", "Mức quyền", "Hạn dùng", nút "Chia sẻ", danh sách "Đang chia sẻ" ("Chép link", "Thu hồi"). Phải: "Xem trước như người nhận" (Còn hạn, Hết hạn, Đã thu hồi).
- **Báo cáo theo dõi hồ sơ:**
  - chọn Tổng quan / Chi tiết, thứ tự theo vai trò; "Xem trước với" ở đầu trang: Lãnh đạo / Người phụ trách;
  - "Coi là chưa cập nhật sau" 3 tháng / 6 tháng / 1 năm; "Xuất Excel"; "Đóng kỳ rà soát" (hỏi xác nhận trước khi chốt số liệu) / "Mở kỳ rà soát";
  - dải 7 ô số bấm để lọc: Tổng hồ sơ, Đang thiếu ngăn, Chưa dựng khung, Chưa cập nhật, Chưa xác nhận (chỉ khi kỳ mở), Chưa phân người phụ trách, Tệp;
  - Tổng quan: tiến độ kỳ và "Còn những ai" (nút "Nhắc"; giờ tự nhắc ở chú giải), "Thiếu theo loại hồ sơ", bảng "Theo người phụ trách";
  - Chi tiết: ô "Tìm mã, tên hồ sơ, người phụ trách, tên ngăn đang thiếu", chip lọc, bảng (STT, Hồ sơ, Người phụ trách, Đang thiếu, Tệp, Cập nhật gần nhất, Tình trạng, Kỳ rà soát).
- **Tài liệu của công việc:** dòng tóm tắt GV-0144; tab của Chi tiết công việc với "Tài liệu 4" đang chọn; "Hồ sơ của công việc" theo 4 ngăn; thẻ "Tệp đính kèm từ biểu mẫu".
- **Khung thư mục:** danh sách khung ("Tạo khung mới", chip "Đang tắt"); bảng ngăn có cột Thứ tự (1, 2, 2.1…), Ngăn, Cấp, thao tác (lên, xuống, ra ngoài, vào trong một cấp, "Ngăn con", "Nhân bản"); "Sửa", "Áp cho phòng…" mở hộp thoại xem trước số ngăn tạo mới và giữ nguyên; mục "Đã áp cho".

## Dữ liệu
- Bảng **Thư mục**: tên, Thư mục cha (liên kết chính bảng), Người phụ trách (nhiều người, kế thừa từ thư mục cha), Khung, Công việc hoặc Dự án gắn với.
- Bảng **Tài liệu**: trường tệp, Thư mục, Hồ sơ (cấp 1), Ngăn (cấp 2), người tải, ngày cập nhật.
- Bảng **Khung thư mục** và Ngăn mẫu (Ngăn cha, Thứ tự); khung chung hoặc khung của đơn vị; cờ Đang tắt.
- Bảng **Chia sẻ**: đối tượng, người nhận / phòng / đường dẫn, mức quyền (Xem; Xem và tải về; Xem, tải về và sửa), hạn dùng (bắt buộc), công thức Còn hiệu lực = hạn > hiện tại và chưa thu hồi. Chia sẻ cho người hoặc phòng là quyền theo dòng có hạn; đường dẫn luôn bắt người mở đăng nhập, không có liên kết công khai.
- Bảng **Kỳ rà soát**, **Xác nhận rà soát** (Đã cập nhật / Không có bản mới, nhận xét), **Ảnh chụp kỳ** (số liệu chốt khi đóng kỳ).
- Đủ 7 bảng của gói theo §11.4: Thư mục, Tài liệu, Khung thư mục, Chia sẻ, Kỳ rà soát, Xác nhận rà soát, Ảnh chụp kỳ. Kiểu xem cây trên Thư mục (trường liên kết cha).
- Công thức:
  - tệp cả nhánh đếm theo Hồ sơ và Ngăn;
  - "Đang thiếu" = tên các ngăn cấp 2 có 0 tệp cả nhánh;
  - "Chưa cập nhật" = số ngày từ lần cập nhật cuối > ngưỡng đang chọn.
- Luồng (4 luồng của gói theo §11.4):
  - "Tạo thư mục cho công việc mới": khi thêm Công việc (hoặc Dự án), dựng thư mục "Mã · Tên" theo khung "Hồ sơ công việc", Người phụ trách = Chủ trì;
  - "Áp khung thư mục": chạy từ nút "Áp cho phòng…" hoặc sau luồng trên, chỉ thêm ngăn còn thiếu;
  - "Hết hạn chia sẻ": hằng ngày đổi trạng thái, nhắc người chia sẻ trước 1 ngày;
  - "Nhắc kỳ rà soát": báo người phụ trách khi mở kỳ, nhắc 08:00 ba ngày trước hạn.
- Đóng kỳ là nút trên trang của Lãnh đạo phòng: chốt số liệu vào Ảnh chụp kỳ ("đã lưu ảnh chụp kỳ").
- Tab "Tệp đính kèm từ biểu mẫu" tra cứu tệp của Báo cáo tuần và hồ sơ công việc, không chép sang kho.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn nút cây, đường dẫn | Mọi người trong phòng | Mở thư mục, nhánh tự giãn |
| Lọc nhanh, loại tệp, tìm | Mọi người trong phòng | Tìm cả nhánh; cột thứ năm thành "Nằm trong" |
| Kéo thả tệp, "Tải file lên" | Người phụ trách nhánh | Mỗi tệp thành một dòng Tài liệu trong thư mục đang mở |
| Menu ⋮: Mở, Tải về, Chia sẻ, Đổi tên, Nhân bản…, Phân người quản lý…, Di chuyển tới…, Xóa | Theo quyền | Xóa vào thùng rác (72 giờ); Phân người quản lý chỉ Lãnh đạo phòng và quản trị |
| "Xác nhận…" → "Gửi xác nhận" | Người phụ trách | Ghi Đã cập nhật hoặc Không có bản mới cho kỳ |
| "Chia sẻ" | Chủ sở hữu tệp | Thêm dòng Đang chia sẻ có hạn |
| "Thu hồi", "Chép link" | Chủ sở hữu tệp | Đường dẫn hết dùng ngay; chép mã |
| Bấm thẻ số, loại hồ sơ, "Xem hồ sơ" | Lãnh đạo | Sang tab Chi tiết với bộ lọc sẵn |
| "Nhắc" | Lãnh đạo | Gửi nhắc, chip "Đã gửi nhắc" |
| "Mở kỳ rà soát" / "Đóng kỳ rà soát" | Lãnh đạo phòng | Mở kỳ, luồng "Nhắc kỳ rà soát" báo người phụ trách / chốt số liệu vào Ảnh chụp kỳ |
| "Áp cho phòng…" → "Áp khung" | Quản trị | Tạo ngăn còn thiếu ở kho của phòng; thông báo nhanh, thêm dòng ở "Đã áp cho" |

## Quy tắc và thông báo
- Tệp tối đa 50 MB: "Tệp quá 50 MB không tải lên được."; dòng tải lỗi ghi "Vượt 50 MB".
- Xóa: "vào thùng rác, khôi phục được trong 72 giờ". Nhân bản thư mục: "sao chép cấu trúc thư mục con, không kèm tệp".
- Người phụ trách: "Người phụ trách được tải lên, sửa, xóa trong thư mục này và mọi thư mục con. Người khác trong phòng chỉ xem và tải về." Người phụ trách thừa kế chỉ gỡ ở thư mục giao ("gỡ ở thư mục giao").
- Rà soát: "Chọn “Không có bản mới” nếu hồ sơ không thay đổi trong kỳ." Không có bản mới vẫn tính là đã xác nhận.
- Chia sẻ:
  - "Người được chia sẻ thấy cả những mục nằm bên trong thư mục. Chỉ chủ sở hữu mới chia sẻ tiếp được.";
  - Một người: "Chọn một người trong công ty. Người đó thấy mục này đến hết hạn dùng.";
  - Cả phòng: "Chia sẻ cho toàn bộ một phòng: mọi người trong phòng đó thấy mục này đến hết hạn dùng.";
  - Đường dẫn: "Tạo một đường dẫn có hạn dùng: người trong công ty có đường dẫn mở được sau khi đăng nhập MiraiKobo, không cần chia sẻ đích danh."; ô đường dẫn ghi "chỉ mở sau khi đăng nhập MiraiKobo"; mở thẳng tệp, không lộ thư mục cha;
  - mọi chia sẻ phải có Hạn dùng;
  - "Chia sẻ tự hết hiệu lực khi đến hạn. Người chia sẻ được nhắc trước 1 ngày.";
  - người nhận: "Không mở được đường dẫn chia sẻ" kèm "Đường dẫn này đã hết hạn dùng từ 10/12/2026. Hãy nhờ người chia sẻ gửi lại đường dẫn mới." hoặc "Người chia sẻ đã thu hồi đường dẫn này."
- Kỳ rà soát: "Tự động nhắc người chưa xác nhận lúc 08:00, 3 ngày trước hạn." Đóng kỳ: "Đóng lúc 04/12/2026 · đã chốt số liệu: n/m hồ sơ đã xác nhận · đã lưu ảnh chụp kỳ." và "Phòng chưa mở kỳ rà soát mới. Khi mở kỳ, mọi người phụ trách sẽ nhận thông báo."
- Báo cáo: dòng "4. Biên bản nghiệm thu, bàn giao" ghi "7/8 thiếu"; ngăn có tệp ở thư mục con không tính là trống.
- Khung (ngăn kéo Hướng dẫn, chú giải cột Cấp): "Nhân bản và xóa áp dụng cho cả ngăn con. Chỉ ngăn cấp 2 được tính khi theo dõi hồ sơ thiếu." Áp khung chỉ thêm ngăn thiếu; hộp thoại ghi "Tạo mới: 2 ngăn", "Giữ nguyên: 4 ngăn đã có; tài liệu đã có không bị ảnh hưởng."
- Rỗng: "Thư mục trống. Kéo tệp từ máy thả vào đây, hoặc bấm “Tải file lên”."; lọc rỗng: "Không tìm thấy mục nào khớp bộ lọc hiện tại."; báo cáo: "Không có hồ sơ nào khớp bộ lọc."

## Trạng thái
- **Mặc định:** tab Kho tài liệu, mở DA-07 (ngăn "4. Biên bản nghiệm thu, bàn giao" trống).
- **Đang lọc:** dải "Đang lọc" và "n kết quả trong cả nhánh"; danh sách dài: "Đang hiện n / m mục · trang 1".
- **Đang tải lên:** tiến độ từng tệp (Đã tải lên, Đang tải n%, Vượt 50 MB); tệp lỗi chip đỏ.
- **Kỳ rà soát:** đang mở (có cột Rà soát, thẻ Chưa xác nhận) hoặc đã đóng (ẩn cả hai).
- **Người nhận chia sẻ:** còn hạn (chỉ xem, "Hạn dùng tới 10/12 · còn 6 ngày"), hết hạn, đã thu hồi.
- **Không có quyền:** người không phụ trách không thấy "Tải file lên", "Xóa" trong nhánh; người ngoài phòng không thấy kho; Khung thư mục chỉ quản trị.
- **Đang tải, lỗi tải:** mockup không vẽ.

## Liên quan
- 5e Chi tiết công việc (tab Tài liệu), 6c Chi tiết dự án, 6f báo cáo "Tài liệu của công việc, dự án", 5f Báo cáo tuần (tệp đính kèm), 4a thùng rác, 3c kiểu xem, 4b xuất.
- §4.5 chuỗi kiểm quyền; G4 (kiểu xem cây, liên kết chia sẻ có hạn, quyền theo dòng có hạn, phạm vi dòng theo trường liên kết cha); §11.1, §11.2, §11.4.
- Màn GIAOVIEC cũ: `/tai-lieu`, `/tai-lieu/:id`, `/tai-lieu/chia-se/:maLink`, `/tai-lieu/bao-cao`, `/tai-lieu/bao-cao/:id`, `/tasks/:id/docs`, `/admin/document-folder-templates`.
- Cần bổ sung:
  - giới hạn kích thước tệp (50 MB mỗi tệp): kế hoạch chưa ghi; bảng `files` (G0) chỉ lưu kích thước;
  - trình soạn Khung thư mục (đổi bậc ↑ ↓ ← →, ngăn con, nhân bản cả nhánh) dựa trên kiểu xem cây: G4 chưa ghi thao tác đổi cha và chặn vòng.

## Nghiệm thu
- [ ] Mở DA-07: cây giãn tới DA-07; ngăn "4. Biên bản nghiệm thu, bàn giao" ghi "trống"; ngăn "3. Sản phẩm, báo cáo" không trống vì có 3 ảnh ở thư mục con.
- [ ] Lọc "Ảnh" ở DA-07 tìm cả nhánh, cột "Nằm trong" ghi "Ảnh chụp kho tầng 2".
- [ ] Tải tệp 60 MB bị chặn ("Vượt 50 MB"); tệp hợp lệ thành một dòng Tài liệu với Hồ sơ = DA-07 và Ngăn điền đúng.
- [ ] Đỗ Văn Long (không phụ trách DA-07) không tải lên, xóa được trong DA-07, vẫn xem và tải về được.
- [ ] Giao việc mới tạo thư mục "GV-xxxx · Tên" với 4 ngăn theo khung "Hồ sơ công việc", Người phụ trách = Chủ trì.
- [ ] Báo cáo theo dõi (ngưỡng 6 tháng): Tổng 10, Đang thiếu ngăn 7, Chưa dựng khung 2, Chưa cập nhật 2, Chưa xác nhận 6, Chưa phân người phụ trách 1, Tệp 182.
- [ ] Kỳ "Rà soát hồ sơ 2026": 3 / 9 đã xác nhận, còn 4 người. Nguyễn Văn An xác nhận "Không có bản mới" cho "Văn bản đến – đi 2026" thì thành 4 / 9.
- [ ] Bấm "4. Biên bản nghiệm thu, bàn giao" ở Thiếu theo loại: tab Chi tiết lọc còn 7 hồ sơ; tìm "bàn giao" khớp theo tên ngăn đang thiếu.
- [ ] Đóng kỳ rà soát chốt số liệu; mở lại kỳ cũ vẫn thấy đúng số đã chốt.
- [ ] Đường dẫn 7QK2-M9TD sau 10/12/2026 hoặc sau "Thu hồi" không mở được tệp; người chưa đăng nhập không mở được; không tạo được chia sẻ thiếu Hạn dùng.
- [ ] Xóa một tệp: tệp vào thùng rác, khôi phục được trong 72 giờ.
- [ ] Đóng kỳ rà soát ghi một dòng Ảnh chụp kỳ; luồng "Nhắc kỳ rà soát" chạy khi mở kỳ và 08:00 ba ngày trước hạn.
- [ ] Áp khung "Hồ sơ công việc" cho Phòng Kế hoạch lần hai không tạo thêm ngăn, không đổi tên hay xóa ngăn và tài liệu đã có.
