# 3e · Tự động hóa

- **Mockup:** [docs/mockups/src/screens/Automations.jsx](../mockups/src/screens/Automations.jsx)
- **Giai đoạn:** G6 (§6 G6; §4.7; D3)
- **Gói:** Không có (màn nền tảng)
- **Người dùng:** người có quyền Quản lý gói hoặc quyền quản lý trên luồng (§4.5 bước 3). Người đó dựng, chạy thử, xuất bản và đổi trạng thái luồng. Luồng chạy với quyền của người xuất bản, được kiểm lại mỗi lần chạy.
- **Đường vào:** thanh bên › "Tự động hóa". Bấm ▾ cạnh tên luồng trên đầu trang để chọn luồng khác (gợi ý "Chọn luồng khác · 4 luồng"). Đường dẫn: "Phòng Tổng hợp / Tự động hóa".

## Mục đích
Cho đơn vị dựng luồng tự động bằng kéo thả: nhắc việc, thông báo, đồng bộ, ghi bảng nội bộ. Luồng có chạy thử từng bước, xuất bản và lịch sử chạy. Luồng không bao giờ duyệt hay gửi hồ sơ thay người (D3).

## Bố cục
- **Đầu trang:**
  - tên luồng "Nhắc phiếu quá hạn", nút ▾ "Chọn luồng khác"; nhãn "Có thay đổi chưa xuất bản"; dữ kiện "Đã xuất bản 03/12 16:40";
  - ô chọn trạng thái (chip màu + ▾) cạnh tên luồng. Danh sách 4 trạng thái, mỗi trạng thái có một dòng giải thích:
    - Nháp: "Không chạy theo lịch, chỉ chạy thử";
    - Đang chạy: "Chạy bản đã xuất bản theo kích hoạt";
    - Tạm dừng: "Giữ cấu hình, không nhận kích hoạt mới";
    - Bị hệ thống tắt: "Hệ thống tự đặt khi lỗi liên tiếp hoặc người xuất bản mất quyền" (người dùng không tự chọn; chọn Đang chạy để bật lại);
  - nút "Hướng dẫn" (ngăn kéo: trạng thái luồng, xuất bản, giới hạn an toàn, sửa sơ đồ), "Chạy thử", "Xuất bản";
  - khi luồng bị hệ thống tắt: băng đỏ "Hệ thống đã tắt luồng này vì 5 lần chạy liên tiếp đều lỗi ở bước “Gửi email”. Sửa bước lỗi, chạy thử, rồi chọn Đang chạy để bật lại."
- **Sơ đồ luồng** (dọc):
  - nhãn "Giới hạn an toàn: 20 bước · 60 lần/giờ · 5 phút/lần" (gợi ý "Kiểm tra lúc lưu và lúc chạy");
  - bước kích hoạt "Bắt đầu khi · Theo lịch · 08:00 · thứ Hai đến thứ Sáu", chip "Đã thử";
  - "Sau đó · Tìm dòng · Phiếu quá hạn · Dịch vụ dùng chung". Bước không tự giữ bảng hay điều kiện;
  - khung lặp "Với mỗi mục · Lặp qua các dòng tìm được · 3 mục ở lần chạy thử". Bên trong là bước "Rẽ theo 1 trong 2 nhánh · Theo Mức độ của phiếu";
  - nhánh "Nếu Mức độ là Khẩn": "Gửi thông báo" tới Trưởng đơn vị của người phụ trách (chip "Đã thử"), rồi "Gửi email" tới Trưởng đơn vị, kèm đường dẫn phiếu;
  - nhánh "Nếu không nhánh nào khớp": "Gửi thông báo" tới người phụ trách phiếu;
  - sau vòng lặp: "Sửa dòng hàng loạt · Đã nhắc lúc = thời điểm chạy";
  - nút "+" trên mỗi cạnh, tay nắm kéo trên mỗi bước hành động, nút Phóng to, Thu nhỏ, Vừa khung;
  - **đang kéo một bước** (bấm giữ tay nắm): bước đó mờ, viền nét đứt; mọi cạnh đổi thành ô "Thả vào đây", trừ hai cạnh sát bước đang kéo (thả vào đó không đổi gì); nhãn góc trên đổi thành "Thả “<tên bước>” vào một ô trên cạnh để đổi vị trí · Esc để hủy".
- **Menu "Thêm bước <vị trí>":**
  - ô "Tìm hành động…";
  - nhóm Dữ liệu nội bộ: Tìm dòng, Đọc một dòng, Tổng hợp dòng, "Tạo, sửa, xóa dòng (một hoặc hàng loạt)";
  - nhóm Thông báo: Gửi thông báo, Gửi email, "Gửi tin Teams, Zalo, eOffice" (Zalo, eOffice qua máy chủ đã khai);
  - nhóm Kết nối: "Gọi HTTP tới máy chủ đã khai", "Chạy đồng bộ nguồn dữ liệu", "Chạy luồng khác";
  - nhóm Điều khiển: Rẽ nhánh, Lặp, Đi tới bước, Chờ;
  - nhóm Mẫu dựng sẵn: "Vòng lặp lặp N lần", "Lặp khi còn dòng cần xử lý";
  - mục bị chặn hiện mờ kèm lý do (xem Quy tắc).
- **Bảng bên:** chọn đoạn "Bước đang chọn" / "Lịch sử chạy" ở trên cùng.
- **Bảng bên khi chọn một bước:**
  - loại và tên bước, ô "Nhãn";
  - thẻ "Cấu hình": các ô theo loại bước. Ô công thức chứa các "viên" dữ liệu. Khối "Dữ liệu từ các bước trước" (gợi ý: "Bấm một ô để chèn vào trường đang sửa. Giá trị mẫu lấy từ lần chạy thử gần nhất.") là cây Theo lịch / Tìm dòng · Phiếu quá hạn / Lặp › Mục hiện tại (Mã, Nội dung, Mức độ, Số ngày quá hạn, Đã nhắc lúc, Phụ trách › Tên, Email, Trưởng đơn vị);
  - bước Tìm dòng: ô "Dịch vụ dùng chung" (viên "Phiếu quá hạn" · Tìm dòng · Kết nối: Nội bộ), "Dịch vụ đang lọc" (Yêu cầu sửa chữa · Tình trạng = Quá hạn · Số ngày quá hạn giảm dần, chỉ đọc; gợi ý "Bảng và điều kiện nằm trong dịch vụ, bước này không tự giữ."), "Dùng ở" (Luồng này · Trang “Theo dõi sửa chữa” · Tiện ích “Phiếu quá hạn”), nút "Mở dịch vụ" (gợi ý "Sửa dịch vụ thì có hiệu lực ngay ở mọi nơi đang dùng."), "Đổi dịch vụ khác";
  - thẻ "Xử lý lỗi": "Khi bước này lỗi" (Dừng luồng / Thử lại), "Số lần thử lại", "Coi là lỗi khi (tùy chọn)" (gợi ý "Viết bằng cú pháp công thức.");
  - thẻ "Chạy thử bước": nút "Chạy thử bước này" (gợi ý: dùng dữ liệu từ lần thử của các bước trước, kết quả thành dữ liệu mẫu cho các bước sau), kết quả "Lần thử 04/12 10:20 · Thành công" kèm giá trị trả về.
- **Bảng bên ở "Lịch sử chạy":**
  - "30 lần chạy gần nhất · 27 lần thành công / 30";
  - danh sách lần chạy (giờ, ghi chú, trạng thái): 04/12 08:00 Hoàn thành (3 mục); 03/12 08:00 Lỗi ("Máy chủ thư không phản hồi sau 3 lần thử", khớp thông báo ở 4d); 02/12 08:00 Hoàn thành (1 mục, nhánh Khẩn); 01/12 08:00 Hoàn thành ("Không có phiếu quá hạn");
  - "Từng bước của lần …" với trạng thái từng bước.

## Dữ liệu
- Bảng: `automation_workflows` (`graph` jsonb, trạng thái, bản xuất bản tách khỏi bản đang sửa), `automation_nodes` (loại, nhãn, ghi chú, cấu hình, xử lý lỗi), `automation_workflow_runs`, `automation_node_runs`.
- Danh sách `trigger_types`, `action_types` (§4.1). Luồng chạy trên `jobs` và dịch vụ `worker` (§4.4).
- Bước đọc không tự viết truy vấn mà giữ khóa trỏ tới `services` (§4.7, ADR 0007). Bước "Tìm dòng" trỏ tới dịch vụ dùng chung "Phiếu quá hạn" (loại Tìm dòng, kết nối Nội bộ): điều kiện Tình trạng = 'Quá hạn', sắp xếp Số ngày quá hạn giảm dần; trả về Mã, Nội dung, Mức độ, Số ngày quá hạn, Phụ trách, Đã nhắc lúc (1d, bước 3–4). Luồng không chép bảng hay điều kiện. Sửa dịch vụ có hiệu lực ngay với luồng, trang "Theo dõi sửa chữa" và tiện ích "Phiếu quá hạn".
- Bảng Yêu cầu sửa chữa (nhóm bảng Hành chính, 41 dòng): Mã, Nội dung, Trạng thái, Hạn, Mức độ, Phụ trách, Số ngày quá hạn và Tình trạng (công thức), Đã nhắc lúc.
- Lần chạy thử (04/12): 3 dòng YC-0393 "Sửa cửa kho tầng 1" (Khẩn, quá hạn 3 ngày, Đỗ Văn Long), YC-0390, YC-0386. Thông báo nhánh Khẩn gửi Nguyễn Văn An (Trưởng phòng Tổng hợp, trưởng đơn vị của Đỗ Văn Long); email gửi tới email trong hồ sơ người dùng của anh.
- Kênh gửi: `notification_channels` (trong ứng dụng, email, Teams, Zalo, eOffice). Email đi qua máy chủ thư đã khai `smtp_noi_bo`; Zalo, eOffice qua máy chủ đã khai.
- Điều kiện và ô giá trị viết bằng cú pháp công thức G3, ví dụ `get('Lặp.mục_hiện_tại.Mức độ') = 'Khẩn'`.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Bấm "+" trên một cạnh | Người quản lý luồng | Mở menu thêm bước tại vị trí đó |
| Chọn một mục trong menu | Người quản lý luồng | Thêm bước, mở bảng bên ở thẻ Cấu hình |
| Kéo tay nắm của bước | Người quản lý luồng | Hiện ô "Thả vào đây" trên các cạnh hợp lệ |
| Thả vào ô trên cạnh khác | Người quản lý luồng | Đổi vị trí bước, cập nhật `graph` |
| Esc khi đang kéo | Người quản lý luồng | Hủy kéo, giữ nguyên sơ đồ |
| "Mở dịch vụ" ở bước Tìm dòng | Người có quyền sửa dịch vụ | Mở dịch vụ "Phiếu quá hạn" (1c), có mục "Dùng ở" |
| "Đổi dịch vụ khác" | Người quản lý luồng | Chọn dịch vụ Tìm dòng khác cho bước |
| Bấm một bước | Người quản lý luồng | Mở bảng bên của bước |
| Bấm một ô trong "Dữ liệu từ các bước trước" | Người quản lý luồng | Chèn ô đó vào trường đang sửa |
| "Chạy thử bước này" | Người quản lý luồng | Chạy bước với dữ liệu thử của các bước trước. Kết quả thành dữ liệu mẫu cho các bước sau |
| "Chạy thử" | Người quản lý luồng | Chạy thử cả luồng, không gửi thật |
| "Lịch sử chạy" ở bảng bên | Người quản lý luồng | Bảng bên chuyển sang lịch sử chạy |
| "Xuất bản" | Người quản lý luồng | Kiểm D3 và giới hạn. Đạt thì bản đang sửa thành bản chạy, ghi người xuất bản |
| Ô chọn trạng thái: Nháp / Đang chạy / Tạm dừng | Người quản lý luồng | Đổi trạng thái luồng. "Bị hệ thống tắt" chỉ hệ thống đặt; chọn Đang chạy để bật lại |
| Menu bước: Cấu hình, Thay, Nhân bản, Xóa | Người quản lý luồng | Theo §6 G6. Mockup chưa vẽ menu này |

## Quy tắc và thông báo
- Menu thêm bước không cho chọn các mục bị chặn. Mỗi mục có chữ lý do và chú thích:
  - "Gửi hồ sơ, phê duyệt": "Chỉ người dùng" ("Luồng tự động không thể gửi hay duyệt hồ sơ");
  - "Ghi vào nguồn ngoài": "Nguồn chỉ đọc" ("Nguồn ngoài chỉ đọc, luồng không ghi được");
  - "Chạy mã tùy ý": "Không hỗ trợ" ("Luồng không chạy mã tùy ý").
- Các luật D3 kiểm cả lúc lưu và lúc chạy, kể cả khi tạo bước qua API:
  - gọi HTTP chỉ tới mã máy chủ đã khai. Máy chủ chưa khai bị từ chối ngay lúc lưu;
  - chỉ ghi vào bảng nội bộ;
  - tối đa 20 bước, 60 lần chạy mỗi giờ, 5 phút mỗi lần chạy;
  - kích hoạt dây chuyền tối đa 3 tầng.
- Bước kích hoạt chỉ thay được, không xóa được: "Theo lịch (chỉ thay được, không xóa được)". Lịch mẫu: "Hằng ngày lúc 08:00, bỏ thứ Bảy, Chủ Nhật và ngày lễ", múi "Giờ Việt Nam (UTC+7)".
- Xử lý lỗi: "Nếu 5 lần chạy liên tiếp đều lỗi, hệ thống sẽ tắt luồng và báo người xuất bản." Trạng thái chuyển sang Bị hệ thống tắt.
- Chạy thử: "Chạy thử không gửi thật: thông báo và email chỉ ghi vào nhật ký thử."
- Cây dữ liệu: "Bấm một ô để chèn vào trường đang sửa. Giá trị mẫu lấy từ lần chạy thử gần nhất."
- Bản đang sửa không ảnh hưởng bản đang chạy cho tới khi bấm "Xuất bản".
- Người xuất bản mất quyền đọc hoặc ghi: lần chạy kế tiếp dừng và báo (§4.7).

## Trạng thái
- **Trạng thái luồng:** Nháp (chip xám), Đang chạy (xanh), Tạm dừng (vàng), Bị hệ thống tắt (đỏ, kèm băng cảnh báo).
- **Thay đổi chưa xuất bản:** hiện "Có thay đổi chưa xuất bản".
- **Bước:** đã chạy thử thì có chip "Đã thử"; đang được chọn; đang kéo (mờ, nét đứt, các cạnh thành ô thả).
- **Lần chạy:** Hoàn thành, Lỗi (ví dụ "Máy chủ thư không phản hồi sau 3 lần thử").
- **Từng bước của một lần chạy:** Hoàn thành, Lỗi, Thử lại, Bỏ qua, Đang chờ.
- **Lần chạy không có dữ liệu:** ví dụ "Không có phiếu quá hạn", bước Lặp và bước Sửa ghi Bỏ qua.
- **Không có quyền:** không sửa được luồng.

## Liên quan
- Màn: 1d (ví dụ xuyên suốt), 1b, 1c (dịch vụ dùng chung, mục "Dùng ở"), 3a, 3b (bảng, công thức Số ngày quá hạn), 3d (kích hoạt "biểu mẫu được gửi"), 4b (tắt kích hoạt khi nhập), 4a (luồng khôi phục về Nháp), 4c (webhook gửi ra), 4d (thông báo "Luồng tự động lỗi"), 2a (nút trên trang chạy luồng), 5d (luồng nhắc hạn của gói Giao việc).
- Quyết định: D3, D4; ADR 0004, 0005, 0007.
- Kế hoạch: §4.1, §4.4, §4.7, §5 (G6), §6 G6, §8, §9.
- Cần bổ sung: §6 G6 ghi "tự tạm dừng sau 5 lần lỗi liên tiếp", còn §5 có trạng thái "Bị hệ thống tắt". Mockup coi hai việc là một (lỗi liên tiếp hoặc mất quyền → Bị hệ thống tắt, báo người xuất bản). Cần chốt trong kế hoạch, kể cả người nhận thông báo. Menu của từng bước (Cấu hình, Thay, Nhân bản, Xóa) chưa vẽ.

## Nghiệm thu
- [ ] Dựng luồng "Nhắc phiếu quá hạn" bằng kéo thả, bước Tìm dòng dùng dịch vụ "Phiếu quá hạn", có nhánh theo Mức độ. Chạy thử từng bước, xuất bản, rồi luồng chạy đúng 08:00 các ngày làm việc, bỏ ngày lễ.
- [ ] Lần chạy thử có 3 phiếu quá hạn: nhánh Khẩn 1 mục (YC-0393), nhánh mặc định 2 mục (YC-0390, YC-0386). Không có thông báo hay email thật nào được gửi.
- [ ] Bước Tìm dòng chỉ lưu khóa dịch vụ. Sửa điều kiện của dịch vụ "Phiếu quá hạn": lần chạy kế tiếp dùng điều kiện mới mà không phải xuất bản lại luồng; màn sửa dịch vụ liệt kê luồng này trong "Dùng ở".
- [ ] Kéo tay nắm một bước: các cạnh hiện ô "Thả vào đây" (trừ hai cạnh sát bước), thả vào ô khác thì đổi vị trí; `graph` đúng, nhật ký các lần chạy sau vẫn đúng. Esc hủy kéo.
- [ ] Bước gọi HTTP tới máy chủ chưa khai bị từ chối ngay lúc lưu. Gọi API để tạo bước gửi hồ sơ hoặc phê duyệt bị từ chối.
- [ ] Luồng có bước thứ 21 không lưu được. Lần chạy quá 5 phút bị dừng và ghi nhật ký.
- [ ] Lỗi 5 lần chạy liên tiếp: luồng chuyển sang Bị hệ thống tắt, hiện băng cảnh báo, người xuất bản nhận thông báo "Luồng tự động lỗi" ở 4d. Chọn Đang chạy thì luồng bật lại.
- [ ] Thu quyền đọc bảng Yêu cầu sửa chữa của người xuất bản: lần chạy kế tiếp dừng và báo, không đọc dữ liệu bằng quyền cũ.
- [ ] Sửa luồng sau khi xuất bản: lần chạy theo lịch vẫn dùng bản đã xuất bản cho tới khi bấm "Xuất bản".
- [ ] Chuỗi luồng A kích hoạt B, B kích hoạt C, C kích hoạt D: tầng thứ tư bị chặn và ghi nhật ký.
- [ ] Chuyển một phiếu sang Hoàn thành: lần chạy kế tiếp không nhắc phiếu đó, không phải sửa cấu hình nào (1d bước 7).
- [ ] Sau mỗi lần chạy, cột "Đã nhắc lúc" của đúng các phiếu được nhắc có giá trị.
