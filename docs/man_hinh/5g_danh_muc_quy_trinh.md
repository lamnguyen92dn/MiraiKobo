# 5g · Danh mục quy trình

- **Mockup:** [docs/mockups/src/screens/GvProcesses.jsx](../mockups/src/screens/GvProcesses.jsx)
- **Giai đoạn:** G5 (biểu mẫu, hồ sơ, tuyến duyệt, quy tắc), G6 (luồng); G7 (gói, phần mở rộng); §11.1, §11.2, §11.4 của kế hoạch
- **Gói:** trang của Bộ Giao việc ở đơn vị. Mỗi quy trình thuộc gói của nó; danh sách xếp theo gói và đầu khung sơ đồ ghi mã gói:
  - `giao_viec`: Giao việc, Đề xuất công việc, Điều chỉnh công việc, Gia hạn, Báo hoàn thành, Hủy công việc, Mở lại / Nhập lại hồ sơ, Bàn giao khi chuyển phòng;
  - `nhac_han`: Nhắc hạn; `bao_cao_tuan`: Báo cáo tuần; `du_an`: Đề nghị dự án, Việc chi tiết, Gia hạn, nghiệm thu dự án;
  - `diem_k`: Điểm K tháng; `knl`: Đánh giá KNL 6 tháng; `hoi_to`: Hồi tố; `tai_lieu`: Tài liệu;
  - lõi (không thuộc gói, chỉ xem): Đồng bộ nhân sự eOffice.
- **Người dùng:**
  - Người thuộc đơn vị có quyền **Quản lý** gói (mẫu: Nguyễn Văn An, Lãnh đạo Phòng Tổng hợp): xem danh mục, bấm "Sửa quy trình".
  - Đội phát triển, kiểm thử, người chuyển dữ liệu: dùng làm bản so với hệ thống cũ.
  - Chuyên viên, Giám đốc: không có nhóm Phòng Tổng hợp trên thanh bên, không mở màn này.
- **Đường vào:** thanh bên "Phòng Tổng hợp › Quy trình" (mục đang chọn "Quy trình"); "Sửa quy trình" mở 5c.

## Mục đích
Một trang chỉ đọc gom mọi quy trình của Bộ Giao việc. Mỗi quy trình có sơ đồ trạng thái và bảng bước. Bảng ghi rõ bước nào là **hồ sơ** (người duyệt), **luồng** (máy làm), **quy tắc** (hệ thống kiểm) hay **nhập dòng** (ghi thẳng). Người đọc thấy ngay luồng không duyệt thay người (D3) và kết quả duyệt đi qua luồng "Áp kết quả…" (ADR 0004).

## Bố cục
- **Đầu trang:** "Phòng Tổng hợp › Quy trình", tiêu đề "Quy trình", dòng thông tin "18 quy trình · 17 đang áp dụng · 1 bản nháp"; nút "Hướng dẫn" (mô tả trang, nghĩa bốn loại bước); ô tìm "Tìm quy trình, hồ sơ, luồng…"; nút "Sửa quy trình" (mở 5c).
- **Dải lọc loại bước** (nhóm nút, mỗi nút kèm mẫu nét; số đếm trên toàn danh mục): Tất cả bước 92, Hồ sơ 35, Luồng tự động 26, Quy tắc 12, Nhập dòng 19.
- **Cột trái:** 9 nhóm theo gói, đầu nhóm "{tên gói} · {mã gói}" và số quy trình: Giao việc · giao_viec (8), Nhắc hạn · nhac_han (1), Báo cáo tuần · bao_cao_tuan (1), Dự án · du_an (3), Điểm K tháng · diem_k (1), Khung năng lực và đánh giá KNL · knl (1), Hồi tố · hoi_to (1), Kho tài liệu · tai_lieu (1), "Lõi · không thuộc gói" (1). Mỗi mục: tên, chấm trạng thái, "n bước · n hồ sơ · n luồng".
- **Sơ đồ** (nền chấm):
  - đầu khung: tên, mô tả, mã gói (ví dụ `giao_viec`; quy trình của lõi ghi `lõi`), chip "Đang áp dụng" hoặc "Bản nháp";
  - nút trạng thái tô theo tình trạng (xanh, vàng, xanh lá, đỏ, nháp, mờ); nút luồng viền đứt xanh, ghi "Luồng: …" với đúng tên luồng ở 5d; nút có huy hiệu ("1 hồ sơ chờ/việc", "5 quy tắc", "≤ điểm tối đa", "DA-11");
  - mũi tên phân biệt theo loại bước bằng kiểu nét (Hồ sơ liền xanh, Luồng đứt xanh, Quy tắc liền xám đậm, Nhập dòng liền xám nhạt, Trả lại đứt đỏ), nhãn có số bước;
  - chú giải: Hồ sơ, Luồng tự động, Quy tắc, Nhập dòng, Trả lại.
- **Thẻ bên:** "Bước n / N", nhãn loại có biểu tượng ("Hồ sơ · cần duyệt", "Luồng · tự động", "Quy tắc · kiểm tra", "Dòng · nhập trực tiếp"), tên bước; Vai trò, Biểu mẫu / hồ sơ, Tuyến duyệt, Quy tắc, Luồng tự động.
- **Bảng "Các bước: {tên}"** (bảng có thứ tự, mỗi dòng một bước kèm số và nhãn loại): dòng đếm "n bước · n hồ sơ · n luồng · n quy tắc · n dòng"; cột Bước, Vai trò, Biểu mẫu / hồ sơ, Tuyến duyệt, Quy tắc, Luồng tự động.

## Dữ liệu
- Trang chỉ đọc. Nội dung lấy từ đối tượng đã cài của từng gói: sơ đồ trạng thái và mũi tên (5c), biểu mẫu (`forms`, G5), loại hồ sơ và tuyến duyệt, quy tắc khi nộp, luồng (`automation_workflows`, G6), quyền theo trường.
- Trạng thái quy trình: "Đang áp dụng" khi mọi đối tượng của nó đã xuất bản; "Bản nháp" khi còn đối tượng nháp hoặc thiếu khối nền tảng (Tài liệu chờ kiểu xem cây, chia sẻ có hạn).
- Số đếm theo loại bước tính trên các bước đã khai.
- **Mẫu (quy trình mở sẵn: Gia hạn):** 5 bước · 3 hồ sơ · 1 luồng · 1 quy tắc · 0 dòng.
  1. Chủ trì xin gia hạn;
  2. Chặn trước khi gửi;
  3. Lãnh đạo duyệt;
  4. Trả lại (hồ sơ Bị trả lại, hạn giữ nguyên);
  5. Áp kết quả gia hạn.
- **Tên luồng dùng chung với 5c và 5d:** Báo người được giao, Đẩy việc sang eOffice, Báo hủy, Báo mở lại hồ sơ, Áp kết quả đề xuất, Áp kết quả điều chỉnh, Áp kết quả gia hạn, Áp kết quả hoàn thành, Áp kết quả bàn giao, Nhắc hạn, Nhắc báo cáo tuần, Áp kết quả đề nghị dự án, Áp kết quả hoàn thành việc chi tiết, Áp kết quả gia hạn dự án, Áp kết quả nghiệm thu dự án, Chụp tiến độ dự án hằng tuần, Nhắc hạn đề xuất K, Áp kết quả Duyệt K, Áp kết quả phiếu KNL, Áp kết quả hồi tố, các luồng của Kho tài liệu; Đồng bộ nhân sự eOffice là luồng của lõi.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Chọn quy trình ở cột trái | Quản lý gói | Đổi sơ đồ và bảng, về bước 1 |
| Chọn bộ lọc loại bước | Quản lý gói | Làm mờ mũi tên, nhãn, dòng bảng không cùng loại |
| Bấm nhãn mũi tên hoặc dòng bảng | Quản lý gói | Thẻ bên hiện bước đó, dòng bảng được tô |
| Gõ ô tìm | Quản lý gói | Lọc quy trình có tên, hồ sơ, luồng khớp |
| "Sửa quy trình" | Quản lý gói | Mở 5c ở đúng sơ đồ hoặc loại hồ sơ |

## Quy tắc và thông báo
- Trang không sửa gì. Mọi thay đổi làm ở 5c (sơ đồ, tuyến), 3d (biểu mẫu), 3e hoặc 5d (luồng).
- **Bất biến kiểm khi dựng danh mục** (sai thì hiện cảnh báo ở quy trình đó):
  - bước loại Luồng không có thao tác duyệt, trả lại, gửi hồ sơ (D3);
  - mỗi luồng "Áp …" chỉ có kích hoạt "khi hồ sơ Đã duyệt" (ADR 0004);
  - mỗi bước Hồ sơ có tuyến duyệt; trả lại có lý do bắt buộc;
  - luồng gọi ra ngoài chỉ tới máy chủ đã khai; không ghi vào nguồn ngoài (D4).
- **Quy tắc nghiệp vụ chính** (chép từ mockup):
  - Gia hạn: "Chỉ 1 hồ sơ gia hạn đang chờ mỗi việc · ngày đề xuất > hạn cũ · lý do bắt buộc"; không duyệt thì "Trả lại", không dùng "Từ chối".
  - Đề xuất: gửi lần đầu tạo dòng Công việc ở Chờ duyệt (như GV-0147); Lãnh đạo sửa trước khi duyệt; luồng "Áp kết quả đề xuất" chuyển dòng sang Đang thực hiện.
  - Điều chỉnh: "Lý do điều chỉnh bắt buộc · phải khác bản hiện tại ít nhất 1 trường · KNL đủ 100%"; luồng "Áp kết quả điều chỉnh" lưu bản cũ vào Phiên bản công việc, Phiên bản + 1.
  - Báo hoàn thành: chỉ Chủ trì; ít nhất một tệp minh chứng hoặc ghi chú kết quả; loại "Xử lý ATTT phần mềm" thêm bắt buộc tệp báo cáo ATTT; gửi thì Trạng thái sang Chờ duyệt hoàn thành theo bước chuyển hợp lệ; duyệt bắt buộc chấm 1–5 sao.
  - Hủy: "Chỉ Người giao · chỉ khi Đang thực hiện · Lý do hủy bắt buộc"; không cấm hủy khi còn hồ sơ chờ: lõi tự đóng hồ sơ đó ("Đã đóng vì việc bị hủy") và báo người gửi, không phải luồng; dòng Đã hủy chỉ đọc.
  - Mở lại: "Tách vai trò: Lãnh đạo không gửi thay Chủ trì".
  - Hồi tố: "Ngày bắt đầu/kết thúc phải ở quá khứ"; dòng Hồi tố = Có chỉ đọc.
  - Báo cáo tuần: mỗi người 1 báo cáo mỗi việc mỗi tuần.
  - Đề nghị dự án: hồ sơ "Đề nghị dự án", hàng chờ "Phê duyệt dự án", 1 cấp Lãnh đạo phòng, Giám đốc theo dõi; đang chờ DA-11 của Đỗ Văn Long; "Giao dự án" ghi thẳng.
  - Hoàn thành việc chi tiết: Chủ trì dự án gửi, Lãnh đạo phòng duyệt. Ngừng việc chi tiết là sửa dòng có lý do.
  - Gia hạn, nghiệm thu dự án: hồ sơ Gia hạn dự án (HS-2026-0415 của DA-07, đề nghị 31/01/2027, đang chờ) và Nghiệm thu dự án, 1 cấp Lãnh đạo phòng; luồng "Chụp tiến độ dự án hằng tuần" ghi bảng Tiến độ dự án theo tuần.
  - Điểm K: kỳ Tháng 11/2026 Đang thực hiện, đóng 05/12; tổng điểm một tiêu chí trên một công việc, cộng mọi hồ sơ, ≤ điểm tối đa (K07 tối đa 3,0); trả lại thì hồ sơ Đã trả lại; mở lại kỳ phải có lý do.
  - Bàn giao: hồ sơ "Bàn giao khi chuyển phòng", Lãnh đạo phòng cũ duyệt; gói chặn đổi phòng khi chưa có hồ sơ đã duyệt; luồng "Áp kết quả bàn giao" chuyển việc, giữ vai trò và tỷ lệ % KNL.
  - Nhắc hạn: quét mỗi 30 phút theo giờ nhắc trong cài đặt gói của đơn vị (Phòng Tổng hợp 07:00, Phòng Kỹ thuật 07:30); chỉ Đang thực hiện, "Nhắc gần nhất < hôm nay: không nhắc trùng trong ngày"; có `du_an` thì thêm nhánh nhắc Chủ trì dự án.
  - Đẩy việc sang eOffice: gọi HTTP tới máy chủ đã khai `eoffice_api` (cùng luồng ở 5d); đơn vị không dùng eOffice thì tạm dừng luồng.

## Trạng thái
- Quy trình Đang áp dụng (chấm xanh) hoặc Bản nháp (chấm xám, chip "Bản nháp").
- Bộ lọc khác "Tất cả bước": bước khác loại mờ, không ẩn.
- Tìm không ra: danh sách rỗng (mockup chưa vẽ).
- Gói chưa cài: quy trình của gói đó không có trong danh mục.
- Không có quyền: người không có quyền Quản lý gói nhận 404.
- Quy trình của lõi (Đồng bộ nhân sự eOffice): chỉ xem, "Sửa quy trình" không áp dụng.

## Liên quan
- Màn: 5a (Bộ Giao việc), 5b, 5c, 5d (cùng tên luồng), 5e (Hủy việc), 5f, 6a, 6b (hàng chờ), 6c, 6d (dự án), 6e (Điểm K, KNL), 6g, 6h.
- Quyết định: D2, D3, D4; ADR 0003, 0004, 0005, 0008.
- Kế hoạch: G5, G6, G7; §11.1; §11.2; §11.4.
- Màn GIAOVIEC cũ:
  - `/admin/quy-trinh` (module "Quy trình kéo thả", đã gỡ 01/10/2026), `/ho-so-cho-duyet`;
  - Giao việc `/tasks/create`, `/tasks/:id/edit`; Đề xuất `/tasks/proposals`; Điều chỉnh `/tasks/adjustments`, `/adjustments/:id/edit`; Gia hạn `/tasks/extensions`; Hoàn thành `/tasks/completions`; Hủy, Mở lại `/tasks/:id`; Hồi tố `/tasks/retrospective`;
  - Báo cáo tuần `/tasks/weekly-reports`, `/weekly-reports`, `/weekly-reports/missing`;
  - Dự án `/projects/create`, `/projects/approvals`, `/projects/:id/progress-report`, `/projects/work-item-approvals`;
  - Điểm K `/k/months`, `/k/department-proposals`, `/k/approvals`; KNL `/knl/periods`, `/knl/self-review`, `/knl/approvals`, `/knl/history`;
  - Tài liệu `/tai-lieu`, `/tai-lieu/chia-se/:maLink`; Bàn giao `/admin/users`; Đồng bộ `/system`, `/auth/chua-phan-quyen`; Nhắc hạn: tác vụ ngầm `DueDateReminderScheduler`.
- Kế hoạch đã có (§11.2): biểu mẫu nhiều bước, lưới nhập, kiểu xem cây, liên kết chia sẻ có hạn, chia sẻ một dòng có hạn; sửa khi duyệt; tự đóng hồ sơ khi việc bị hủy; mở lại bằng cờ trên dòng; móc của gói vào sự kiện lõi; máy trạng thái trên trường chọn một; đối tượng "Quy trình" và phần tử sơ đồ trạng thái chỉ đọc (G7); quy tắc khóa dòng theo điều kiện (G1).

## Nghiệm thu
- [ ] Mở trang: chọn sẵn Gia hạn, bước 1; bảng ghi "5 bước · 3 hồ sơ · 1 luồng · 1 quy tắc · 0 dòng".
- [ ] Dòng trạng thái ghi "18 quy trình · 17 đang áp dụng · 1 bản nháp"; bộ lọc ghi 92 / 35 / 26 / 12 / 19; danh sách xếp theo 9 nhóm gói, đầu khung ghi mã gói.
- [ ] Chọn "Luồng tự động": chỉ mũi tên, nhãn, dòng bảng loại luồng còn rõ; số đếm không đổi.
- [ ] Bấm nhãn số 3 ở Gia hạn: thẻ bên ghi "Bước 3 / 5", "Hồ sơ · cần duyệt", tuyến "Cấp 1: Lãnh đạo phòng".
- [ ] Ở cả 18 quy trình không có bước Luồng nào duyệt, trả lại hay gửi hồ sơ; mọi luồng "Áp kết quả…" chỉ chạy sau khi hồ sơ Đã duyệt; không còn tên "Tạo việc từ đề xuất", "Áp điều chỉnh", "Nhắc đóng kỳ K".
- [ ] Đề xuất công việc: gửi tạo GV-0147 ở Chờ duyệt; duyệt thì luồng "Áp kết quả đề xuất" chuyển sang Đang thực hiện.
- [ ] Hủy công việc không có luồng gắn nhãn hồ sơ; bước "Tự đóng hồ sơ đang chờ" là quy tắc của lõi.
- [ ] Tên luồng ở đây trùng tên ở 5d; "Đẩy việc sang eOffice" chỉ gọi `eoffice_api`.
- [ ] Đổi tuyến Phê duyệt dự án ở 5c (thêm cấp Giám đốc): Đề nghị dự án ở đây hiện 2 cấp mà không sửa tay.
- [ ] Đơn vị chưa cài `tai_lieu`: danh mục không có nhóm Kho tài liệu; số quy trình giảm còn 17.
- [ ] Người không có quyền Quản lý gói mở đường dẫn nhận 404; trang không có nút sửa nào ngoài "Sửa quy trình".
