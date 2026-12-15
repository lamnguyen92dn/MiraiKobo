# 6i · Mức độ dùng AI

- **Mockup:** [docs/mockups/src/screens/GvAI.jsx](../mockups/src/screens/GvAI.jsx)
- **Giai đoạn:** G2 (nguồn API chỉ đọc, đồng bộ vào bảng, dịch vụ), G7 (trang, phần tử, thẻ mở rộng); G4 kiểu xem và xuất, G5 biểu mẫu gắn phiên, G6 luồng; mục 11.1, 11.2, 11.4 của kế hoạch
- **Gói:** `muc_do_dung_ai` (không cần gói nào khác; có `giao_viec` thì mở rộng). Tab "Phiên chưa gắn" và thẻ "Mức độ dùng AI" trong Chi tiết công việc là phần mở rộng, chỉ có khi đơn vị có thêm `giao_viec`
- **Người dùng:**
  - Chuyên viên: Tổng quan và số liệu của chính mình, phiên của mình, gắn phiên vào việc của mình.
  - Lãnh đạo phòng: thêm số liệu của thành viên phòng mình (không thấy phòng khác), tab Báo cáo, thêm và sửa Giấy phép AI của phòng.
  - Quản trị cổng AI: Báo cáo, Quản trị. Vai trò này cấp trên cổng AI, tách với quyền quản trị Giao việc.
- **Đường vào:** thanh bên Giao việc › Mức độ dùng AI; nút "Gắn phiên vào việc · n phiên của tôi chưa gắn"; tab "Mức độ dùng AI" của Chi tiết công việc (5e).

## Mục đích
Cho đơn vị thấy ai dùng Claude Code, dùng bao nhiêu, dùng skill nào, tốn bao nhiêu, gắn với công việc nào. Toàn bộ số liệu đọc từ cổng AI. MiraiKobo không lưu nội dung hội thoại. Số liệu chỉ phản ánh mức dùng công cụ, không dùng để đánh giá cán bộ.

## Bố cục
- **Thanh bên:** menu Giao việc của Nguyễn Văn An · Trưởng phòng · Phòng Tổng hợp, mục "Mức độ dùng AI" đang chọn. Ở Báo cáo, "Xem trước với" Chuyên viên (đầu trang) đổi người đăng nhập thành Lê Minh Tâm · Chuyên viên và menu Chuyên viên (bỏ "Hồ sơ chờ duyệt", nhóm Phòng Tổng hợp).
- **Đầu trang:** đường dẫn "Giao việc / Mức độ dùng AI", tiêu đề theo mục, dòng phụ "Đồng bộ lần cuối 04/12 08:30 · 30 phút/lần", nút "Hướng dẫn" mở ngăn kéo giải thích mục đang xem (mô tả mục, cách tính, ghi chú số liệu). Nút chính theo mục: Tổng quan có "Gắn phiên vào việc · n phiên của tôi chưa gắn"; Báo cáo có "Xem trước với" Lãnh đạo phòng / Chuyên viên.
- **Tab:** CPCIT Claude · AI hub · Phiên chưa gắn (kèm số phiên chưa gắn) · Theo công việc · Nguồn & đồng bộ. Hai tab đầu có tab con dạng nhóm nút; khoảng 7 / 30 / 90 ngày nằm cùng hàng tab con.
- **CPCIT Claude:**
  - Tổng quan: chọn 7 / 30 / 90 ngày; dải 4 ô số (Người dùng hoạt động hôm nay 2 / 5, Số phiên 129 trong 30 ngày, Chi phí ước tính 30 ngày 110 USD, Skill được dùng 8); "Số phiên theo ngày" của Phòng Tổng hợp (cột vàng là ngày có người chạm hạn mức); "Token theo model"; "Tỷ lệ phiên có dùng skill" (chú giải cách tính); "Chỉ số sử dụng" (Độ phủ, Chiều sâu, Dùng skill chuẩn, Đều đặn); "Mức dùng theo người" (bảng Thành viên, Phiên, Nhịp 30 ngày).
  - Thành viên: bảng "Thành viên" kèm số 5, hàng đang chọn tô nền, chỉ người của Phòng Tổng hợp có tài khoản cổng (Nguyễn Văn An 22 phiên, Phạm Thu Hà 61, Vũ Thị Lan 0, Đỗ Văn Long 34, Lê Minh Tâm 12); bảng (Nhóm, Phiên, Chấp nhận, Dòng mã, Chi phí có chú giải, Skill, Nhịp 30 ngày; chân bảng "5 thành viên · 30 ngày gần nhất"), biểu đồ theo ngày của người đang chọn, "Các phiên gần đây" (rỗng: "Chưa có phiên nào trong 30 ngày.").
  - Phiên: khung "Phiên 03/12/2026 08:41 – 09:31" (dòng trên "Phạm Thu Hà · phiên P-24187", chip "Đã gắn GV-0141"), 9 ô số liệu, "Dòng thời gian"; khung "Nội dung phiên" với "Mở phiên này trên cổng AI".
  - Báo cáo: "Giờ hay chạm giới hạn" (lưới 7 ngày × 24 giờ, 7 lần trong 30 ngày, cao nhất T4 10 giờ), "Tổng hợp theo tháng" của phòng (Tháng, Người dùng, Phiên, Chi phí ước tính, Chạm hạn mức; 10/2026, 11/2026, 12/2026 đến 04/12), "Xuất Excel".
  - Skill: bảng "Thư viện skill" có hàng nhóm (Trên web, Nhạy cảm, Mức dùng 30 ngày), "Chờ xuất bản" kèm số 2, bảng "Skill lạ" (lệnh hệ thống gạch ngang, "lệnh hệ thống, đã lọc"); hai khung sau có chú giải.
  - Công việc AI: bảng công việc khai trên cổng kèm mã Giao việc; chi tiết và "Phiên đã gắn".
  - Thiết bị: "Thiết bị của tôi" ("Cấp token mới trên cổng AI", chú giải về token), "Bối cảnh tác nhân" (Lệnh, Được gửi, Không gửi; chú giải).
  - Quản trị: bảng "Quản trị cổng AI" 5 dòng (Mục, Nội dung, "Mở trên cổng AI"; chú giải ở tiêu đề), bảng "Nhật ký đồng bộ và gán phiên" (Lúc, Nội dung), "Cấu hình cổng AI" chỉ đọc.
- **AI hub:**
  - Dashboard: dải 4 ô số, "Skill có mức độ sử dụng cao", "Skill được đánh giá tích cực", "Người đóng góp skill".
  - Skills: bảng "Kho skill" (Skill, Phần việc, Mức ATTT, Điều kiện) có hàng nhóm; xem "Theo công việc" / "Tất cả skill" ở đầu khung.
  - Danh mục công việc: bảng cây 4 cấp Phạm vi → Nhóm việc → Phần việc → Skill (thụt lề theo cấp, nhãn cấp chữ thường), cột Mức ATTT và điều kiện.
  - Giấy phép: dải 4 ô số (Tổng giấy phép, Đang hiệu lực, Sắp hết hạn (30 ngày), Cần gia hạn trong 90 ngày), lọc Tất cả / Sắp hết hạn / Chưa dùng, "Thêm giấy phép", bảng "Giấy phép AI" của Phòng Tổng hợp; chú giải ở cột Hết hạn "Tự nhắc người được cấp và Lãnh đạo phòng 30 ngày trước khi hết hạn.", ở Chi phí/tháng và Dùng gần nhất.
- **Phiên chưa gắn:** bảng "Phiên của tôi" (Bắt đầu, Thời lượng, Thư mục, Skill đã dùng, Gán vào công việc), chip "n chưa gắn · n vừa gắn", nút chọn việc và "Gán", "Hoàn tác"; chú giải ở tiêu đề và cột Gán vào công việc.
- **Theo công việc:** chọn GV-0141 / GV-0144; dòng mã, tên, trạng thái, chủ trì, hạn, "Mở trang Chi tiết công việc"; khung "Mức độ dùng AI" như trong Chi tiết công việc (4 ô số, skill đã dùng, bảng theo người).
- **Nguồn & đồng bộ:** khung nguồn "CPC Analytics" (máy chủ đã khai, xác thực, lịch, múi giờ, phạm vi "Cả công ty · Lãnh đạo phòng chỉ thấy thành viên phòng mình", nội dung hội thoại), "Lần đồng bộ gần đây" (08:30, 08:00, 07:30 có lỗi, 07:00), bảng "Bảng của gói" (Nguồn, Bảng, Trường).
- Chân trang luôn hiện (chữ nhỏ, cũng nhắc lại trong Hướng dẫn): "MiraiKobo chỉ đồng bộ số liệu phiên, không lưu nội dung hội thoại. Số liệu phản ánh mức sử dụng công cụ, không dùng để đánh giá cán bộ."

## Dữ liệu
- **Nguồn API "CPC Analytics"** (D4): qua máy chủ đã khai `cpc_analytics`, khóa dịch vụ chỉ đọc, 30 phút một lần, múi giờ Asia/Ho_Chi_Minh. Luồng đồng bộ bỏ lệnh hệ thống (clear, model, help…) trước khi ghi.
- **Bảng đồng bộ chỉ đọc** (đúng §11.4), mỗi điểm cuối một bảng:
  - Phiên AI (`/sessions`): mã phiên, người dùng, bắt đầu/kết thúc, model, lượt, công cụ, token, chi phí, chạm hạn mức, thư mục (tên cuối), mã công việc;
  - Thành viên (`/members`): tài khoản cổng, người dùng MiraiKobo, đơn vị, vai trò ở cổng, ngày tham gia. Dùng để lọc theo đơn vị của người xem;
  - Kỹ năng (`/skills`): tên, phạm vi / nhóm việc / phần việc, mức ATTT, nhạy cảm, trên web, xuất bản;
  - Thiết bị (`/devices`): người, thiết bị, hệ điều hành, ngày cấp token, dùng gần nhất (không có token);
  - Lượt dùng kỹ năng (`/skill-usage`): phiên, kỹ năng, người, lúc, đánh giá.
- **Đọc trực tiếp, không lưu:** Công việc AI (`/tasks`) cho tab con Công việc AI.
- **Bảng nội bộ:**
  - Gắn phiên AI: Phiên AI, Công việc, Người gắn, Lúc gắn. Ghi khi người dùng bấm "Gán"; cổng AI không biết (§11.2, D4);
  - Giấy phép AI: người được cấp, gói, đơn vị, ngày cấp, hết hạn, chi phí/tháng; Lãnh đạo phòng thêm, sửa.
- **Công thức:**
  - trạng thái giấy phép theo hạn và hôm nay: Chưa dùng / Hết hạn / Sắp hết hạn (≤ 30 ngày) / Đang hiệu lực;
  - "Dùng gần nhất" tra cứu từ Thiết bị.
- **Dịch vụ:** "Phiên theo mã", "Dùng AI theo công việc" (Phiên AI theo mã việc cộng Gắn phiên AI), "Số phiên theo ngày" (gom Phiên AI), "Chạm hạn mức theo giờ" (lưới 7 × 24), "Tổng hợp theo tháng". Mọi dịch vụ lọc theo đơn vị của người xem qua bảng Thành viên.
- **Luồng:** đồng bộ nguồn "CPC Analytics" 30 phút một lần (lịch đồng bộ của nguồn, G2); "Nhắc giấy phép sắp hết" lúc 08:00, trước hạn 30 ngày (ví dụ 01/12 08:00 gửi Nguyễn Văn An, Phạm Thu Hà).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn 7 / 30 / 90 ngày | Người xem | Đổi mọi biểu đồ và thẻ số; 90 ngày gom theo tuần |
| Bấm thành viên, bấm phiên | Lãnh đạo phòng; Chuyên viên với chính mình | Xem số phiên theo ngày; mở chi tiết phiên |
| "Mở phiên này trên cổng AI" | Người có quyền trên cổng | Mở cổng AI, MiraiKobo không hiện nội dung |
| "Xuất Excel" (Báo cáo) | Lãnh đạo phòng, quản trị cổng AI | Tải bảng tổng hợp theo tháng của phòng |
| Chọn việc → "Gán" | Chủ phiên | Tạo dòng Gắn phiên AI; số liệu vào thẻ của việc đó |
| "Hoàn tác" | Chủ phiên | Xóa dòng gắn vừa tạo |
| "Thêm giấy phép", lọc giấy phép | Lãnh đạo phòng | Thêm dòng Giấy phép AI; lọc theo trạng thái |
| Quản trị "Mở trên cổng AI", "Cấp token mới trên cổng AI" | Quản trị cổng AI; người dùng | Chuyển sang cổng AI; MiraiKobo không ghi gì |

## Quy tắc và thông báo
- Câu giải thích dưới đây không hiện sẵn trên trang: nằm ở chú giải (biểu tượng ? cạnh tiêu đề khung hoặc cột) và trong "Hướng dẫn". Lỗi "Chọn một công việc trước khi gán." hiện ngay dưới dòng phiên.
- MiraiKobo chỉ đọc nguồn. Mọi thao tác ghi (cấp vai trò, token, nhập CSV, cấu hình, xuất bản skill) làm trên cổng AI: "Cấp vai trò, cấp token, nhập CSV và đổi cấu hình thực hiện trên cổng AI. Vai trò ở cổng AI được cấp riêng với quyền quản trị Giao việc."
- Không lưu nội dung: "MiraiKobo chỉ lưu số liệu phiên. Nội dung hội thoại chỉ xem được trên cổng AI." Nguồn ghi "Nội dung hội thoại: Không đồng bộ".
- Lãnh đạo phòng chỉ thấy thành viên phòng mình: danh sách người, biểu đồ, thẻ số, báo cáo, giấy phép, công việc AI và người đóng góp skill đều chỉ gồm Phòng Tổng hợp.
- Không xếp hạng người: danh sách người và người đóng góp "sắp theo tên".
- Lệnh hệ thống: "Lệnh hệ thống (clear, model, help…) không được tính vào mức dùng skill."; tỷ lệ dùng skill "Không tính lệnh hệ thống (clear, model…)".
- Báo cáo: người không đủ quyền thấy "Bạn không có quyền xem báo cáo này" và "Báo cáo này dành cho Lãnh đạo phòng và quản trị cổng AI. Bạn vẫn xem được Tổng quan và số liệu của chính mình."
- Gắn phiên:
  - mỗi phiên chỉ gắn một việc;
  - chỉ chọn được việc mình giao, chủ trì hoặc phối hợp: "Chỉ hiện việc bạn giao, chủ trì hoặc phối hợp.";
  - gợi ý theo tên thư mục: "Ô viền đứt là gợi ý theo tên thư mục.";
  - chưa chọn việc: "Chọn một công việc trước khi gán.";
  - nhắc: "Lần sau, gõ /cpcit-task kèm mã việc khi bắt đầu phiên để tự gắn."
- Thẻ trong Chi tiết công việc: "Gồm phiên gõ /cpcit-task {mã} và phiên được gán bù." Rỗng: "Chưa ghi nhận phiên AI nào cho công việc này." kèm hướng dẫn gõ `/cpcit-task` hoặc gán bù.
- Bối cảnh tác nhân: gửi "Mã · Tên · Trạng thái · Hạn · Chủ trì · Phối hợp" theo quyền người gõ; không gửi "Báo cáo tuần, tài liệu, điểm K, ghi chú hồ sơ".
- Token: "Token chỉ hiện một lần lúc cấp trên cổng AI." MiraiKobo không lưu token.
- Chi phí: "Chi phí là ước tính của cổng AI".
- Đồng bộ lỗi một phần vẫn ghi phần còn lại, ví dụ "2 phiên chưa ghép được người dùng".

## Trạng thái
- **Mặc định:** CPCIT Claude › Tổng quan, 30 ngày.
- **Rỗng:** việc chưa có phiên (GV-0144); hết phiên chưa gắn ("0 chưa gắn"); thành viên chưa có phiên (Vũ Thị Lan).
- **Đã gắn:** dòng phiên hiện biểu tượng dấu tích, "Đã gắn GV-xxxx" và "Hoàn tác"; số ở tab Phiên chưa gắn giảm theo.
- **Không có quyền:** Chuyên viên ở tab Báo cáo (xem trước với Chuyên viên: Lê Minh Tâm); Chuyên viên chỉ thấy dòng của mình ở Thành viên. Đơn vị thiếu `giao_viec` không có tab Phiên chưa gắn và thẻ trong Chi tiết công việc.
- **Đồng bộ:** Thành công, Có lỗi; nguồn không phản hồi thì giữ số liệu cũ.
- **Đang tải:** mockup không vẽ.

## Liên quan
- 1b Nguồn dữ liệu API, 1c Kết nối và dịch vụ, 5e Chi tiết công việc, 6g kiểu xem cây, 6h máy chủ đã khai.
- D3 (không ghi thay người, cổng AI giữ thao tác ghi), D4 (nguồn chỉ đọc), §4.6, §4.7, §11.1, §11.2 ("Ghi ngược về nguồn ngoài" → bảng "Gắn phiên AI"), §11.4.
- Màn GIAOVIEC cũ:
  - CPCIT Claude: `/cpcit-claude/tong-quan`, `/cpcit-claude/thanh-vien`, `/cpcit-claude/thanh-vien/:id`, `/cpcit-claude/thanh-vien/:id/phien/:sid`, `/cpcit-claude/bao-cao`, `/cpcit-claude/skill`, `/cpcit-claude/skill/:ten`, `/cpcit-claude/cong-viec-ai`, `/cpcit-claude/cong-viec-ai/:id`, `/cpcit-claude/thiet-bi`, `/cpcit-claude/boi-canh`, `/cpcit-claude/admin/nguoi-dung`, `/cpcit-claude/admin/token`, `/cpcit-claude/admin/nhap-csv`, `/cpcit-claude/admin/nhat-ky`, `/cpcit-claude/admin/cau-hinh`;
  - AI hub: `/ai-hub/dashboard`, `/ai-hub/skills`, `/ai-hub/skills/:ten`, `/ai-hub/danh-muc-cong-viec`, `/ai-hub/licenses`;
  - khác: `/ai-usage/phien-chua-gan`, thẻ trong `/tasks/:id`.
- Cần bổ sung:
  - lưới 7 × 24, chỉ số sử dụng (độ phủ, đều đặn) cần loại dịch vụ "tổng hợp SQL" (§11.2, G2); kế hoạch hoãn loại này tới khi có gói thứ hai cần, và `muc_do_dung_ai` là gói đó: cần chốt làm trong G2 hay G7;
  - Công việc AI (`/tasks`) chưa có trong §11.4: màn đọc trực tiếp từ nguồn, không lưu bảng; cần chốt giữ cách này hay thêm bảng đồng bộ.

## Nghiệm thu
- [ ] Bảng Phiên AI không có cột nội dung hội thoại; API đồng bộ không đọc điểm cuối nội dung.
- [ ] Tạo, sửa, xóa dòng ở bảng đồng bộ bị chặn (chỉ đọc); khóa nguồn không hiện trên giao diện.
- [ ] Lệnh hệ thống `clear`, `model`, `help` không vào Skill AI và không tính vào tỷ lệ dùng skill.
- [ ] Phạm Thu Hà (Chuyên viên) mở Báo cáo thấy "Bạn không có quyền xem báo cáo này"; ở Thành viên chỉ thấy dòng của mình. Gọi API phiên của người khác trả 404.
- [ ] Nguyễn Văn An gắn phiên 01/12 10:02 vào GV-0141: thẻ GV-0141 từ 14 phiên, 6 giờ 40 phút, 9 ngày thành 15 phiên, 7 giờ 05 phút, 10 ngày. "Hoàn tác" trả về như cũ.
- [ ] Không gắn được phiên vào việc mình không phải Chủ trì hay Phối hợp; một phiên không gắn được hai việc.
- [ ] Sau khi gắn, dữ liệu cổng AI không đổi. Dòng gắn chỉ nằm ở bảng Gắn phiên AI (D4).
- [ ] Giấy phép ngày 04/12/2026: An và Hà "Sắp hết hạn", Vũ Thị Lan "Chưa dùng", Long và Tâm "Đang hiệu lực"; thẻ "Cần gia hạn trong 90 ngày" = 4.
- [ ] Luồng "Nhắc giấy phép sắp hết" 08:00 chỉ gửi thông báo, không tự gia hạn (D3).
- [ ] Nguyễn Văn An (Trưởng phòng Phòng Tổng hợp) chỉ thấy 5 thành viên của phòng; tổng số phiên 30 ngày (129) bằng tổng cột Phiên ở Thành viên.
- [ ] Lần đồng bộ có 2 phiên chưa ghép người dùng vẫn ghi các dòng còn lại và ghi vào nhật ký.
- [ ] Danh sách người và người đóng góp luôn sắp theo tên, không có cột hạng.
