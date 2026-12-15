# 3d · Biểu mẫu

- **Mockup:** [docs/mockups/src/screens/FormBuilder.jsx](../mockups/src/screens/FormBuilder.jsx)
- **Giai đoạn:** G5 (§6 G5; D2)
- **Gói:** Không có (màn nền tảng). Thủ tục mẫu "Cấp văn phòng phẩm" khai trong gói.
- **Người dùng:**
  - *Người sửa biểu mẫu:* người có quyền quản lý trên bảng hoặc gói (mockup: Phòng Tổng hợp).
  - *Người điền:* người đã đăng nhập và có quyền mở biểu mẫu (§4.5 bước 3). Không có liên kết công khai.
- **Đường vào:** thanh bên › "Biểu mẫu" (mục đang chọn); hoặc chọn một kiểu xem loại Biểu mẫu trong danh sách kiểu xem (3c). Đường dẫn: "Phòng Tổng hợp › Biểu mẫu › Văn phòng phẩm" (bảng Văn phòng phẩm trong nhóm bảng Hành chính).

## Mục đích
Cho đơn vị tự dựng biểu mẫu nhập liệu và chọn nơi dữ liệu đến: ghi thành dòng của bảng, hoặc tạo hồ sơ đi qua quy tắc và tuyến duyệt của lõi (D2).

## Bố cục
- **Đầu trang:**
  - đường dẫn "Phòng Tổng hợp / Biểu mẫu / Văn phòng phẩm", tiêu đề "Đề nghị cấp văn phòng phẩm", nút ▾ "Chọn biểu mẫu khác", nhãn "Có thay đổi chưa xuất bản";
  - dữ kiện "Đã xuất bản 28/11/2026" (gợi ý khi rê chuột: "Người điền đang dùng bản xuất bản 28/11/2026");
  - nút "Hướng dẫn" (ngăn kéo: đích của biểu mẫu, xuất bản, trường tự điền và chỉ đọc, trường hiện theo điều kiện, điền sẵn bằng đường dẫn, ai mở được), "Chia sẻ", ⋯ "Tùy chọn biểu mẫu", "Xuất bản";
  - thẻ "Thiết kế" / "Xem trước".
- **Băng khi xem trước:** "Đang xem trước như người điền. Dữ liệu nhập ở đây không được lưu."
- **Cột trái "Trường":**
  - nút "Thêm tất cả", "Bỏ tất cả"; danh sách trường chưa đưa vào biểu mẫu (Mã ngân sách, Ghi chú cấp phát). Hết trường thì hiện "Mọi trường nhập được đã có trong biểu mẫu.";
  - nhóm "Không đưa vào được" (gợi ý: "Trường chỉ đọc không hiện trong biểu mẫu."): Số phiếu (tự tăng), Còn trong định mức (công thức);
  - nhóm "Tự điền khi gửi" (gợi ý: "Lấy từ tài khoản đang đăng nhập. Người điền không sửa được."): Người đề nghị, Đơn vị, Ngày gửi;
  - liên kết "Điền sẵn hoặc ẩn trường bằng đường dẫn". Ví dụ `?prefill_Loại+vật+phẩm=Giấy+A4&prefill_Số+lượng=5&hide_Đính+kèm` nằm trong ngăn kéo Hướng dẫn.
- **Giữa, bản xem trước sửa được:**
  - thanh trên: "Chế độ: Biểu mẫu", "Thêm ảnh bìa", "Thêm logo";
  - tiêu đề, mô tả "Văn phòng phẩm cấp theo định mức tháng của đơn vị. Đề nghị vượt định mức vẫn gửi được, người duyệt sẽ thấy lưu ý.";
  - các trường: Loại vật phẩm*, Số lượng* (kèm "ram · định mức còn 3 ram trong tháng"), Lý do*, Cần gấp? (Không / Có), Ngày cần* (chip "Hiện khi Cần gấp? = Có"), Đính kèm ("Kéo tệp vào đây hoặc bấm để chọn · tối đa 10 MB");
  - trường đang chọn có nút Chuyển lên, Chuyển xuống, Bỏ khỏi biểu mẫu và phần tùy chọn: ô mô tả, "Hiện dạng" (Danh sách thả / Nút chọn) và "Lựa chọn" với trường chọn, công tắc "Bắt buộc", "Hiện khi thỏa điều kiện", dòng điều kiện, "Thêm điều kiện", "Thêm nhóm điều kiện";
  - nút gửi: "Kiểm tra và gửi đề nghị" kèm "Bạn sẽ xem kết quả kiểm tra trước khi xác nhận gửi." (đích hồ sơ), hoặc "Gửi" (đích dòng).
- **Cột phải:**
  - "Dữ liệu gửi đi đâu?", hai lựa chọn: "Lưu thành dòng" ("Ghi vào bảng nội bộ. Không qua phê duyệt.") và "Tạo hồ sơ thủ tục" ("Kiểm tra quy tắc, xác nhận gửi, phê duyệt nhiều cấp, có lịch sử hồ sơ.");
  - đích dòng: ô "Ghi vào bảng" (Hành chính › Văn phòng phẩm);
  - đích hồ sơ: ô "Thủ tục" (Cấp văn phòng phẩm); "Quy tắc kiểm tra trước khi gửi" có 2 quy tắc mức lưu ý và nút "Thêm quy tắc"; "Tuyến phê duyệt":
    - cấp 1 "Trưởng đơn vị của người đề nghị", dòng nhỏ "Với bạn: Nguyễn Văn An" (người đang sửa là Phạm Thu Hà, Phòng Tổng hợp);
    - cấp 2 "Phó phòng Tổng hợp (cấp phát)", dòng nhỏ "Vũ Thị Lan";
  - "Khi biểu mẫu được gửi": "Hiện thông báo" / "Chuyển tới đường dẫn", ô nội dung; công tắc "Nhận thông báo khi có người gửi".

## Dữ liệu
- `forms`: kiểu xem, đích (`row` hoặc `request`), ánh xạ sang thủ tục, điều kiện hiển thị, cấu hình điền sẵn, người nhận thông báo, lời cảm ơn hoặc đường dẫn chuyển tới, bản nháp và bản đã xuất bản. Biểu mẫu là một bản ghi `views` loại `form`.
- Bảng "Văn phòng phẩm" (nhóm bảng Hành chính, Phòng Tổng hợp):
  - Loại vật phẩm (chọn một: Giấy A4, Bút bi, Sổ, Mực in, Kẹp tài liệu), Số lượng, Lý do, Cần gấp?, Ngày cần, Đính kèm (tệp, `files`);
  - Mã ngân sách, Ghi chú cấp phát;
  - Số phiếu (số tự tăng), Còn trong định mức (công thức);
  - Người đề nghị, Đơn vị, Ngày gửi (tự điền).
- Đích hồ sơ đi qua `services/requests.py` như hai thủ tục hiện có. Thủ tục và quy tắc khai trong gói, không sửa lõi.
- Gửi biểu mẫu phát kích hoạt "biểu mẫu được gửi" cho luồng tự động (`trigger_types`, 3e).
- Người nhận thông báo nhận loại "Biểu mẫu có người gửi" (4d).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Bấm trường ở cột trái | Người sửa biểu mẫu | Thêm trường vào cuối biểu mẫu và chọn trường đó |
| "Thêm tất cả" / "Bỏ tất cả" | Người sửa biểu mẫu | Đưa mọi trường nhập được vào biểu mẫu / đưa về cột trái |
| Bấm một trường trong biểu mẫu | Người sửa biểu mẫu | Mở phần tùy chọn của trường |
| Chuyển lên, Chuyển xuống, Bỏ khỏi biểu mẫu | Người sửa biểu mẫu | Đổi thứ tự / bỏ trường khỏi biểu mẫu |
| Chọn đích | Người sửa biểu mẫu | Đổi cột phải và chữ trên nút gửi |
| Chọn thủ tục, "Thêm quy tắc" | Người sửa biểu mẫu | Gắn thủ tục và quy tắc kiểm tra |
| Thẻ "Xem trước" | Người sửa biểu mẫu | Ẩn hai cột bên, hiện như người điền, áp điều kiện hiện. Không lưu gì |
| "Chia sẻ" | Người sửa biểu mẫu | Lấy đường dẫn nội bộ, có tham số điền sẵn nếu cần |
| "Xuất bản" | Người sửa biểu mẫu | Bản đang sửa thành bản người điền thấy. Trước khi bấm, người điền vẫn dùng bản xuất bản trước |
| "Gửi" (đích dòng) | Người điền | Ghi một dòng, hiện "Cảm ơn bạn, đề nghị đã được ghi nhận." |
| "Kiểm tra và gửi đề nghị" (đích hồ sơ) | Người điền | Tạo hồ sơ, chạy quy tắc, hiện kết quả. Người điền tự bấm xác nhận gửi. Xong hiện "Đã tạo hồ sơ đề nghị. Bạn theo dõi tiến độ duyệt trong “Hồ sơ của tôi”." |
| Mở biểu mẫu điền sẵn theo câu hỏi | Trợ lý | Mở biểu mẫu đã điền. Không gửi |

## Quy tắc và thông báo
- Chỉ người đã đăng nhập mới mở và gửi được. Không có liên kết công khai.
- Người đề nghị, Đơn vị, Ngày gửi do máy chủ điền từ tài khoản. Tham số `prefill_` không ghi đè được các trường này.
- Trường chỉ đọc không đưa vào biểu mẫu được: "Trường chỉ đọc không hiện trong biểu mẫu".
- Trường hiện theo điều kiện chỉ bắt buộc khi đang hiện: "Bắt buộc khi đang hiện".
- Quy tắc của đích hồ sơ:
  - "Vượt định mức tháng của đơn vị", mức "Lưu ý người duyệt · không chặn". Khớp với mô tả trên biểu mẫu: đề nghị vượt định mức vẫn gửi được, người duyệt thấy lưu ý;
  - "Cần gấp nhưng Ngày cần quá 3 ngày làm việc", mức "Lưu ý người duyệt · không chặn".
- Tuyến duyệt chỉ gồm lãnh đạo. Chuyên viên không duyệt. Hồ sơ của người Phòng Tổng hợp: cấp 1 là Nguyễn Văn An (hoặc Vũ Thị Lan khi được ủy quyền), cấp 2 là Vũ Thị Lan. Người duyệt trả lại hồ sơ để sửa thì bấm "Trả lại", luôn kèm lý do.
- Quy tắc chạy lại lúc duyệt theo cơ chế của lõi. Người duyệt luôn là người.
- Trợ lý chỉ mở và điền sẵn, không có công cụ gửi (QD02, D3).
- Tệp đính kèm tối đa 10 MB.
- Biểu mẫu có bản đang sửa và bản đã xuất bản như trang; người gửi luôn dùng bản đã xuất bản (§6 G5).

## Trạng thái
- Có thay đổi chưa xuất bản / đã xuất bản hết. Chế độ sửa / xem trước.
- Đích dòng / đích hồ sơ.
- Cột trái hết trường.
- Ngày cần ẩn khi Cần gấp? = Không, hiện khi Có.
- Sau khi gửi: hiện thông báo hoặc chuyển tới đường dẫn.
- Kết quả kiểm có lỗi chặn: không gửi được. Chỉ có lưu ý: vẫn gửi được (cả hai quy tắc của biểu mẫu mẫu đều là lưu ý).
- Không có quyền mở biểu mẫu: không hiện trong menu, đường dẫn trả lỗi quyền.

## Liên quan
- Màn: 3c (biểu mẫu là một kiểu xem), 3e (kích hoạt "biểu mẫu được gửi"), 4d (thông báo "Biểu mẫu có người gửi", "Hồ sơ chờ duyệt"), 2a (phần tử "biểu mẫu đã tạo"), 5c, 6b (hồ sơ và duyệt).
- Quyết định: D2, D3; ADR 0003, 0004; QD02 (gửi hồ sơ chỉ qua nút Gửi). Mức Lưu ý người duyệt (`APPROVER_ATTENTION`) ở `docs/thiet_ke_plugin_rang_buoc.md` §3.1.
- Kế hoạch: §4.6 (trợ lý điền sẵn), §5 (G5 `forms`), §6 G5.
- Biểu mẫu nhiều bước (kiểm từng bước, lưu nháp) và người duyệt sửa trường trước khi duyệt đã có trong G5 (bổ sung từ §11.2); vẽ ở 6d (Đề nghị dự án) và 6b (Duyệt hồ sơ), màn này không vẽ.

## Nghiệm thu
- [ ] Biểu mẫu "Đề nghị cấp văn phòng phẩm" (đích hồ sơ) đi đủ tuyến duyệt hai cấp. Hồ sơ của Phạm Thu Hà: cấp 1 Nguyễn Văn An, cấp 2 Vũ Thị Lan. Có lịch sử hồ sơ.
- [ ] Biểu mẫu "Đăng ký tham gia đào tạo" (đích dòng) ghi một dòng vào bảng Đăng ký đào tạo. Người nhận có thông báo ở 4d.
- [ ] Số lượng 5 ram khi định mức còn 3: hiện lưu ý "Vượt định mức tháng của đơn vị", hồ sơ vẫn gửi được, người duyệt cấp 1 thấy lưu ý.
- [ ] Cần gấp? = Có, Ngày cần quá 3 ngày làm việc: hồ sơ vẫn gửi được, người duyệt thấy lưu ý.
- [ ] Ngày cần chỉ hiện và chỉ bắt buộc khi Cần gấp? = Có.
- [ ] Đường dẫn có `prefill_Người+đề+nghị=…` không đổi được người đề nghị. Ba trường tự điền luôn lấy từ tài khoản.
- [ ] Người chưa đăng nhập mở đường dẫn biểu mẫu thì bị chuyển tới trang đăng nhập.
- [ ] Trợ lý mở được biểu mẫu điền sẵn nhưng không gửi được. Hồ sơ chỉ được gửi khi người dùng bấm xác nhận gửi.
- [ ] Gửi ở chế độ xem trước không tạo dòng hay hồ sơ nào.
- [ ] Sửa biểu mẫu mà chưa bấm "Xuất bản": người điền vẫn thấy bản xuất bản trước.
- [ ] Gửi biểu mẫu đích dòng kích hoạt đúng luồng "biểu mẫu được gửi" một lần.
