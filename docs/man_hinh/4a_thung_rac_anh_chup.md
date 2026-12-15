# 4a · Thùng rác và ảnh chụp

- **Mockup:** [docs/mockups/src/screens/Trash.jsx](../mockups/src/screens/Trash.jsx)
- **Giai đoạn:** G1 cho thùng rác (`trash_items`), G7 cho ảnh chụp (`snapshots`) (§5, §6 G1, G7)
- **Gói:** Không có (màn nền tảng)
- **Người dùng:** người trong đơn vị, chỉ thấy mục của đơn vị mình.
  - Khôi phục: người có quyền sửa nơi chứa mục đó.
  - Dọn thùng rác, xóa hẳn, ảnh chụp: người quản lý của đơn vị (quyền Quản lý gói hoặc quản lý đối tượng).
  - Đổi thời hạn 72 giờ: chỉ quản trị viên hệ thống.
- **Đường vào:**
  - mục "Thùng rác" cuối cây bảng ở 3a;
  - nút "Hoàn tác lần nhập" ở 4b.
  - Đường dẫn trên mockup: "Phòng Tổng hợp / Bảng dữ liệu"; mục "Bảng dữ liệu" trên thanh bên đang chọn.

## Mục đích
Cho đơn vị lấy lại thứ đã xóa trong 72 giờ. Cho đơn vị quay về một ảnh chụp cũ của nhóm bảng, nhóm trang hay gói, dưới dạng bản sao mới, không đụng bản đang dùng. Ảnh chụp gồm cấu hình và dữ liệu các bảng nội bộ liên quan, giữ 30 ngày.

## Bố cục
- **Đầu trang:** tiêu đề, nút "Hướng dẫn" (ngăn kéo: thời hạn 72 giờ, chỉ thấy mục của đơn vị mình, quy tắc khôi phục, ảnh chụp gồm gì và giữ bao lâu).
- **Thẻ:** "Thùng rác" / "Ảnh chụp", kèm số mục.
- **Thẻ Thùng rác, cột trái "Đơn vị":**
  - các mục Phòng Tổng hợp, Nhóm bảng Hành chính, Trang của đơn vị, Luồng tự động, Biểu mẫu, Nhóm bảng Khảo sát 2025 (đã xóa, gạch ngang), mỗi mục có số mục trong thùng rác;
  - gợi ý (?) cạnh "Đơn vị": "Nguồn ngoài (CSDL nhân sự) chỉ đọc nên không có thùng rác."
- **Thẻ Thùng rác, vùng chính:**
  - tiêu đề "Thùng rác của …", số mục;
  - nút dọn theo nơi đang chọn: "Dọn thùng rác của đơn vị", "Dọn thùng rác của nhóm bảng", "Dọn thùng rác của mục này", hoặc "Xóa hẳn nhóm bảng" (với nhóm bảng Khảo sát 2025 đã xóa);
  - mỗi mục gồm: ảnh đại diện, câu "<Người> đã xóa <loại> <tên> <khỏi đâu>", lúc xóa, chip "còn N giờ" (= lúc xóa + 72 giờ − bây giờ, làm tròn xuống), phần phụ (gồm gì, "… và 9 dòng nữa"), dòng cảnh báo phụ thuộc (trường đang làm khối trang báo lỗi) hoặc lưu ý khi khôi phục (luồng về Nháp), nút "Khôi phục". Khôi phục xong thì nút đổi thành chip "Đã khôi phục" và liên kết "Mở";
  - nhóm bảng Khảo sát 2025 đã xóa: khung cảnh báo, chữ "Phòng Tổng hợp" trong khung là liên kết chọn mục đó;
  - chân: "Giữ trong thùng rác 72 giờ. Quá hạn thì xóa hẳn.", chip "Chỉ quản trị viên đổi được".
- **Thẻ Ảnh chụp, cột trái "Chụp gì":**
  - Nhóm bảng Hành chính, Trang của đơn vị, Gói Đặt phòng họp, kèm số ảnh;
  - gợi ý (?) cạnh "Chụp gì": "Ảnh chụp tự xóa sau 30 ngày. Dữ liệu nguồn ngoài không nằm trong ảnh chụp."
- **Thẻ Ảnh chụp, vùng chính:**
  - "Ảnh chụp của <đối tượng>", gợi ý (?) ảnh chụp gồm gì, ví dụ "Gồm cấu trúc, kiểu xem và dữ liệu của 5 bảng trong nhóm. Mỗi ảnh chụp giữ 30 ngày.";
  - ô "Tên ảnh chụp", nút "Chụp ngay";
  - lọc Tất cả / Tự động / Thủ công, số "n ảnh chụp";
  - bảng ảnh chụp, cột Tên, Người chụp, Lúc chụp, Thời hạn;
  - khi đang chụp: dòng đầu bảng có thanh tiến độ "Đang chụp · 64% · Bạn có thể đóng trang này", nút "Hủy";
  - mỗi ảnh gồm: tên, chip "Tự động" (nếu hệ thống chụp), người chụp, lúc chụp, thời hạn "Giữ tới <lúc chụp + 30 ngày>" (ví dụ chụp 04/12 08:12 thì "Giữ tới 03/01/2027"), nút "Khôi phục", nút xóa;
  - lọc không còn ảnh nào: "Chưa có ảnh chụp", nút "Chụp ngay";
  - chân: "Tự chụp trước khi đổi kiểu trường, nhập dữ liệu, cập nhật hoặc gỡ gói. Ảnh tự động cũng giữ 30 ngày.", chip "Luôn bật".
- **Hộp xác nhận:** Dọn thùng rác, Xóa hẳn nhóm bảng, Khôi phục ảnh chụp, Xóa ảnh chụp.

## Dữ liệu
- `trash_items`: loại đối tượng, mã, người xóa, lúc xóa. Tự xóa hẳn sau 72 giờ, thời hạn đổi được.
- `snapshots`: ảnh chụp nhóm bảng, nhóm trang, gói để khôi phục: cấu hình kèm dữ liệu các bảng nội bộ liên quan, không gồm dữ liệu nguồn ngoài. Giữ 30 ngày. Tự chụp trước khi đổi kiểu trường (§8), nhập dữ liệu, cập nhật hay gỡ gói, và khi xuất bản trang (G7). Chụp, dọn thùng rác, xóa hẳn đều chạy bằng `jobs` (§4.4).
- Loại mục trong thùng rác:
  - nhóm bảng (kèm bảng, dòng, kiểu xem), gói gỡ cài đặt (kèm bảng, trang, luồng), bảng;
  - trường, dòng (nhiều dòng xóa cùng lúc gom thành một mục), kiểu xem;
  - trang (kèm phần tử, nguồn dữ liệu riêng trang), luồng, biểu mẫu.
- Cảnh báo phụ thuộc lấy từ đồ thị phụ thuộc trường (G3) và mục "Dùng ở" của dịch vụ (§4.7).
- Dữ liệu mẫu, giờ hiện tại 04/12/2026 khoảng 09:00, thời hạn 72 giờ:
  - nhóm bảng Khảo sát 2025 (Nguyễn Văn An xóa hôm qua 11:00, còn 50 giờ), gói Khảo sát nội bộ (Trần Minh Quân gỡ hôm qua 15:40, còn 54 giờ);
  - bảng Nhà cung cấp cũ (3 giờ trước, còn 69 giờ), trường Mã tài sản của Danh mục phòng họp (hôm qua 16:20, còn 55 giờ), 12 dòng Yêu cầu sửa chữa (hôm qua 09:05, còn 48 giờ), kiểu xem Báo cáo tháng 11 (01/12 15:10, còn 6 giờ);
  - trang Lịch trực lễ tân (2 giờ trước, còn 70 giờ), luồng Nhắc gia hạn hợp đồng (01/12 11:20, còn 2 giờ), bảng Phiếu nháp trong nhóm Khảo sát 2025 (02/12 08:40, còn 23 giờ).
- Mọi lần khôi phục, dọn, xóa hẳn ghi `audit_events`.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn nơi ở cột trái | Người trong đơn vị | Hiện các mục đã xóa ở nơi đó |
| "Khôi phục" một mục | Người có quyền sửa nơi chứa | Mục về chỗ cũ, hiện "Đã khôi phục" và "Mở". Luồng về trạng thái Nháp. Gói được cài lại cùng dữ liệu cũ |
| Nút dọn thùng rác | Người quản lý | Hộp xác nhận liệt kê các mục. "Dọn thùng rác" xóa hẳn |
| "Xóa hẳn nhóm bảng" (Khảo sát 2025) | Người quản lý | Hộp xác nhận, rồi xóa hẳn nhóm bảng và mọi thứ bên trong |
| "Chụp ngay" | Người quản lý đối tượng | Chụp chạy nền, đóng trang được. "Hủy" dừng việc chụp |
| "Khôi phục" một ảnh chụp | Người quản lý đối tượng | Hộp xác nhận, rồi dựng bản sao mới. Bản đang dùng không đổi |
| Xóa ảnh chụp | Người quản lý đối tượng | Hộp xác nhận, rồi xóa hẳn ảnh |
| Lọc Tất cả / Tự động / Thủ công | Người quản lý đối tượng | Lọc danh sách ảnh |

## Quy tắc và thông báo
- Chỉ thấy mục của đơn vị mình. Nguồn ngoài không có thùng rác.
- Mục bên trong một nhóm bảng đã xóa chỉ khôi phục được sau khi khôi phục nhóm bảng: "Cả nhóm bảng này đang nằm trong thùng rác (xóa hôm qua 11:00, còn 50 giờ). Khôi phục ở mục “Phòng Tổng hợp”, hoặc xóa hẳn bằng nút bên phải."
- "còn N giờ" tính từ lúc xóa cộng 72 giờ. Chip chuyển đỏ khi sắp hết. Mockup tô đỏ các mục "còn 6 giờ", "còn 2 giờ".
- Cảnh báo phụ thuộc: "Trang “Chi tiết phòng họp” đang hiện trường này nên khối đó đang báo lỗi. Khôi phục trường để hết lỗi."
- Luồng: "Khôi phục thì luồng về trạng thái Nháp, không tự chạy lại. Cần bấm Xuất bản."
- Gói: "Gồm 2 bảng, 1 trang, 1 luồng. Khôi phục sẽ cài lại gói cùng dữ liệu cũ. Ảnh chụp trước khi gỡ giữ tới 02/01/2027." Quá 72 giờ thì khôi phục gói từ ảnh chụp đó (§6 G7).
- Hộp dọn: "Dọn thùng rác của <nơi>?" / "Các mục dưới đây sẽ bị xóa hẳn và không khôi phục được. Nhật ký vẫn ghi lại người đã dọn." / nút "Dọn thùng rác".
- Hộp xóa hẳn: "Xóa hẳn nhóm bảng Khảo sát 2025?" / "Nhóm bảng cùng các bảng, trường, dòng bên trong sẽ bị xóa hẳn. Trang, luồng đang trỏ tới các bảng này sẽ báo lỗi nguồn dữ liệu." / nút "Xóa hẳn".
- Hộp khôi phục ảnh: "Khôi phục ảnh chụp thành bản sao mới?" / "Ảnh chụp “…” sẽ được dựng lại thành một <nhóm bảng | nhóm trang | gói> mới. Bản đang dùng không bị đổi. Luồng tự động trong bản sao ở trạng thái Nháp." / nút "Khôi phục".
- Sau khi khôi phục ảnh: thông báo nhanh "Đã khôi phục thành <…> mới “<tên> (khôi phục 04/12)”. Luồng tự động trong bản sao ở trạng thái Nháp."; dòng ảnh có chip "Đã khôi phục" (gợi ý cùng nội dung).
- Hộp xóa ảnh: "Xóa ảnh chụp “…”?" / "Ảnh chụp bị xóa hẳn. Bản đang dùng không bị ảnh hưởng." / nút "Xóa".
- Gỡ gói không mất dữ liệu: dữ liệu vào thùng rác (72 giờ) và ảnh chụp (30 ngày) (§6 G7).
- Ảnh chụp giữ 30 ngày rồi tự xóa, dù tự động hay chụp tay.

## Trạng thái
- Thùng rác trống: "Thùng rác trống", "Không có gì bị xóa trong 72 giờ qua." Nút dọn bị tắt.
- Mục đã khôi phục. Mục sắp hết hạn. Nhóm bảng đã xóa (mục gạch ở cột trái, kèm cảnh báo).
- Đang chụp ảnh.
- Không có quyền: không thấy nút dọn, nút khôi phục, thẻ Ảnh chụp.

## Liên quan
- Màn: 3a (mục Thùng rác, xóa dòng), 3b (xóa trường, đổi kiểu trường thì tự chụp), 3c (xóa kiểu xem), 4b (chụp trước khi nhập, hoàn tác lần nhập), 3e (luồng khôi phục về Nháp), 2a (ảnh chụp trước khi xuất bản trang), 2b, 2d (gỡ và cập nhật gói).
- Quyết định: D0. Thùng rác và ảnh chụp tạo tay theo phần MIT của Baserow. Ảnh chụp tự động nằm trong `enterprise/` của Baserow nên chỉ học giao diện, tự viết bằng hàng đợi việc nền.
- Kế hoạch: §4.4, §5 (G1 `trash_items`, `dataset_groups`, G7 `snapshots`), §6 G1, G7, §8 (ảnh chụp trước khi đổi cấu trúc), §10.
- Cần bổ sung: số ảnh chụp tối đa mỗi đối tượng hoặc hạn mức dung lượng, và có cho giữ một ảnh lâu hơn 30 ngày hay không. Kế hoạch chỉ ghi "giữ 30 ngày".

## Nghiệm thu
- [ ] Xóa bảng "Nhà cung cấp cũ" (6 trường, 2 kiểu xem, 23 dòng): mục hiện ở thùng rác của nhóm bảng Hành chính. "Khôi phục" trả lại đủ trường, kiểu xem, dòng.
- [ ] Hết 72 giờ, việc nền xóa hẳn mục. Quản trị viên đổi được thời hạn, người khác không đổi được.
- [ ] Xóa trường "Mã tài sản" của Danh mục phòng họp: khối hiện trường đó trên trang Chi tiết phòng họp báo lỗi, mục thùng rác có cảnh báo phụ thuộc. Khôi phục trường thì hết lỗi.
- [ ] Mọi chip "còn N giờ" đúng bằng lúc xóa + 72 giờ − giờ hiện tại.
- [ ] Khôi phục luồng "Nhắc gia hạn hợp đồng": luồng ở trạng thái Nháp, không chạy cho tới khi bấm Xuất bản.
- [ ] Gỡ gói "Khảo sát nội bộ": hệ thống tự chụp ảnh gói và dữ liệu (giữ 30 ngày), rồi 2 bảng, 1 trang, 1 luồng vào thùng rác. Khôi phục trong 72 giờ thì gói được cài lại với dữ liệu cũ; sau 72 giờ thì khôi phục từ ảnh chụp.
- [ ] Người phòng khác không thấy mục nào của Phòng Tổng hợp, ở cả giao diện và API.
- [ ] Dọn thùng rác có hỏi lại. Sau khi dọn, `audit_events` ghi người dọn.
- [ ] Khôi phục ảnh "Hành chính · cuối tháng 11" tạo nhóm bảng mới "Hành chính (khôi phục 04/12)" gồm cấu trúc và dữ liệu các bảng trong nhóm. Bản đang dùng không đổi, luồng trong bản sao ở trạng thái Nháp.
- [ ] Ảnh chụp quá 30 ngày tự bị xóa.
- [ ] Đổi kiểu trường Hạn tạo ảnh "Trước khi đổi kiểu trường Hạn" trước khi đổi; nhập dữ liệu (4b) tạo ảnh "Trước khi nhập …".
