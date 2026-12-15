# 6a · Giao việc, đề xuất, hồi tố

- **Mockup:** [docs/mockups/src/screens/GvTaskForm.jsx](../mockups/src/screens/GvTaskForm.jsx)
- **Giai đoạn:** G5 (biểu mẫu hai đích), G7 (trang, phần tử trên trang, gói); mục 11 của kế hoạch
- **Gói:** `giao_viec` (tab Giao việc, Đề xuất công việc). Tab Hồi tố thuộc `hoi_to`. Ma trận phân bổ KNL là phần mở rộng của `knl`
- **Người dùng:**
  - Lãnh đạo phòng: tab Giao việc (giao mới, sửa công việc Nháp).
  - Chuyên viên: tab Đề xuất công việc; tab Hồi tố với hồ sơ của mình.
  - Giám đốc: không mở được (không có nút tạo).
  - Đơn vị phải được giao `giao_viec` quyền Sử dụng. Tab Hồi tố chỉ hiện khi đơn vị cũng có `hoi_to`.
- **Đường vào:** thanh bên Giao việc › Công việc (mục đang chọn). Nút tạo trên Tổng quan (5e): Lãnh đạo "Giao việc", Chuyên viên "Đề xuất công việc". Sửa một công việc Nháp. Nút "Xem lại biểu mẫu" trong thông báo trả lại.
- **Người đăng nhập trên mockup:** tab Giao việc: Nguyễn Văn An · Trưởng phòng · Phòng Tổng hợp, thanh bên đủ ba nhóm (Không gian; Giao việc có "Hồ sơ chờ duyệt" huy hiệu 9; Phòng Tổng hợp). Tab Đề xuất công việc: Lê Minh Tâm · Chuyên viên. Tab Hồi tố: Phạm Thu Hà · Chuyên viên (Chủ trì của các hồ sơ hồi tố đang xem). Với Chuyên viên, thanh bên bỏ "Hồ sơ chờ duyệt" và nhóm Phòng Tổng hợp (menu lắp theo vai trò, ADR 0009).

## Mục đích
Lãnh đạo giao việc cho người trong phòng và chia tỷ lệ theo KNL. Chuyên viên đề xuất việc để Lãnh đạo duyệt. Chuyên viên khai việc đã làm nhưng chưa được giao (hồi tố) để được ghi nhận.

## Bố cục
- **Đầu trang:** đường dẫn `Giao việc / Công việc` (thêm `GV-0148` khi sửa nháp), tiêu đề theo tab, nút Hướng dẫn (quy tắc của cả ba tab). Tab Giao việc: trạng thái `Chưa lưu` / `Nháp` cạnh tiêu đề; dữ kiện Mã (`cấp khi lưu` hoặc `GV-0148 · lưu 03/12 16:05`), Người lập, Phòng Tổng hợp; nút "Mở nháp GV-0148" / "Giao việc mới". Tab Hồi tố: nút "Tạo hồ sơ hồi tố".
- **Thanh tab (trong đầu trang):** Giao việc · Đề xuất công việc · Hồi tố.
- **Tab Giao việc:**
  - khung trái: "Thông tin chung" (Tên công việc, Nội dung thực hiện, Loại công việc, Ban/Phòng chủ trì nghiệp vụ, Ưu tiên, Ngày bắt đầu · Hạn); phần "Thông tin bổ sung theo Loại công việc";
  - khung phải: "Thành viên, KNL và phân bổ tỷ lệ" (Chủ trì, Thêm Phối hợp, Thêm KNL; quy tắc ở biểu tượng (?) cạnh tiêu đề; ma trận: mỗi cột KNL có nút bỏ, mỗi hàng Phối hợp có nút gỡ); phần "Tệp đính kèm" (ghi "Không bắt buộc");
  - mỗi phần có chip "Đã đủ", "Còn thiếu n mục" hoặc lỗi đầu tiên (nhiều lỗi: "Còn n mục chưa đủ");
  - thanh dính đáy: "Còn n mục chưa hợp lệ" kèm tóm tắt, hoặc "Đã đủ thông tin"; sau khi bấm Giao việc mà còn lỗi: "Chưa giao được: còn n mục chưa hợp lệ"; nút "Lưu nháp" ("Lưu thay đổi" khi sửa nháp) và "Giao việc". Lưu nháp và giao xong báo bằng thông báo nhanh.
- **Tab Đề xuất công việc:**
  - trái: khối Thông tin chung; khối Thành viên, KNL (Chủ trì khóa, ma trận chỉ đọc KNL01 Tổng hợp – báo cáo 60%, KNL04 Nhân sự – đào tạo 40%, tệp);
  - phải: khung "Kiểm tra và gửi" với "Kiểm tra trước khi gửi" (5 mục), "Tuyến duyệt" (1 · Lãnh đạo phòng: Nguyễn Văn An, "Duyệt (được sửa nội dung trước khi duyệt) hoặc trả lại kèm lý do"; bước tự động "Chuyển sang Đang thực hiện"), nút. Bấm "Kiểm tra và gửi đề xuất" mở hộp xác nhận. Sau khi gửi: Tuyến duyệt thành dòng thời gian 3 mốc, nút "Xem lại biểu mẫu" và "Xem GV-0147" (mở bảng Công việc, 5b).
- **Tab Hồi tố:**
  - trái: khung "Hồ sơ hồi tố" (số tổng cạnh tiêu đề), dải 4 số (Nháp, Chờ duyệt, Đã duyệt, Đã trả lại), danh sách hồ sơ; nút "Tạo hồ sơ hồi tố" ở đầu trang;
  - phải: hồ sơ đang chọn: các bước duyệt (Gửi duyệt → Lãnh đạo phòng duyệt → Ghi nhận Hoàn thành (hồi tố)), băng trạng thái khi Chờ duyệt, Đã duyệt, Đã trả lại; "Thông tin công việc", "Lý do hồi tố và kết quả", Minh chứng, tóm tắt Thành viên/KNL; chân khung có tóm tắt lỗi và nút.

## Dữ liệu
- **Bảng Công việc** (`giao_viec`, G1): Mã (số tự tăng GV-xxxx, cấp khi lưu), Tên, Nội dung, Loại việc (liên kết), Phòng ban, Ban/Phòng chủ trì nghiệp vụ, Ưu tiên, Bắt đầu, Hạn, Chủ trì (người), Phối hợp (nhiều người), Trạng thái, Tệp (nhiều tệp), Hồi tố (đúng/sai).
- **Trường bổ sung theo loại:** mỗi trường là trường thật của bảng Công việc. Trường có điều kiện hiện "Loại việc = …" và bắt buộc khi đang hiện. Điều kiện lồng được: "Danh sách khách mời" hiện khi "Có khách mời ngoài = Có".
- **Bảng Loại việc:** tên, mã, danh sách trường bổ sung, cờ "Ban/Phòng chủ trì bắt buộc". Quản trị gói sửa ở 6h. Mẫu: Công việc thường `CV_THUONG` (không có trường), Báo cáo định kỳ `BC_DINH_KY`, Sự kiện / Hội nghị `SU_KIEN`, Xử lý ATTT phần mềm `ATTT_PM`.
- **Phân bổ KNL** (bảng con, `knl`): Công việc × Người × KNL × Tỷ lệ, cộng Tỷ trọng mỗi KNL. Ghi cùng giao dịch với dòng Công việc, chỉ ghi ô lớn hơn 0. KNL lấy từ bảng Danh mục KNL (KNL01–KNL07, 6h). Mẫu tab Giao việc: KNL01 Tổng hợp – báo cáo 50%, KNL07 Tổ chức sự kiện 30%, KNL02 Hành chính – văn thư 20%.
- **Biểu mẫu (G5, D2):**
  - "Giao việc": đích **dòng** bảng Công việc. "Giao việc" đặt Trạng thái = Đang thực hiện, "Lưu nháp" đặt Nháp.
  - "Đề xuất công việc": đích **hồ sơ** loại "Đề xuất công việc". Chủ trì là trường tự điền người gửi. Gửi hồ sơ thì tạo luôn dòng Công việc ở trạng thái Chờ duyệt (GV-0147, 08/12 → 31/12).
  - "Hồi tố" (`hoi_to`): đích **hồ sơ** loại "Công việc hồi tố", có hồ sơ nháp. Danh sách bên trái là kiểu xem "Hồ sơ của tôi" lọc loại này.
- **Tuyến duyệt:** 1 cấp, Lãnh đạo phòng của người gửi.
- **Luồng chạy sau (G6), chỉ chạy sau khi người duyệt bấm duyệt:** "Báo người được giao" (dòng mới hoặc dòng chuyển sang Đang thực hiện); "Áp kết quả đề xuất" (hồ sơ Đề xuất Đã duyệt: dòng Chờ duyệt chuyển sang Đang thực hiện theo bản đã duyệt, kể cả chỗ người duyệt sửa); "Áp kết quả hồi tố" (tạo dòng Hoàn thành, Hồi tố = Có, Hoàn thành lúc = ngày kết thúc đã khai).
- **Kênh thông báo:** trong ứng dụng và Zalo qua máy chủ đã khai `zalo_gateway` (5d).

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|
| Đổi Loại công việc | Lãnh đạo | Bộ trường bổ sung đổi theo loại, giá trị cũ bị xóa, thông báo nhanh báo đã đổi |
| Bấm − / + trong ma trận | Lãnh đạo | Ô đổi 10%; tổng cột, chip khối và thanh đáy tính lại ngay |
| Lưu nháp / Lưu thay đổi | Lãnh đạo | Ghi hoặc sửa dòng Trạng thái Nháp, cấp mã; không ai nhận thông báo |
| Giao việc | Lãnh đạo | Còn lỗi: thanh đáy báo "Chưa giao được", không ghi gì. Đủ: ghi dòng Đang thực hiện cùng Phân bổ KNL, luồng "Báo người được giao" chạy |
| Mở nháp GV-0148 / Giao việc mới | Lãnh đạo | Đổi giữa sửa nháp và giao mới |
| Kiểm tra và gửi đề xuất | Chuyên viên | Chạy 5 quy tắc, mở hộp xác nhận |
| Xác nhận gửi đề xuất | Chuyên viên | Tạo hồ sơ chờ Lãnh đạo duyệt ở hàng "Duyệt công việc" (6b) và dòng GV-0147 ở trạng thái Chờ duyệt |
| Quay lại sửa / Xem lại biểu mẫu | Chuyên viên | Về biểu mẫu |
| Xem GV-0147 | Chuyên viên | Mở công việc vừa tạo trên bảng Công việc (5b) |
| Tạo hồ sơ hồi tố | Chuyên viên | Mở hồ sơ mới trống |
| Gửi duyệt / Sửa & gửi lại | Người lập hồ sơ hồi tố | Kiểm quy tắc; đạt thì hồ sơ sang Chờ duyệt và khóa |
| Đổi thành 03/12/2026 | Người lập hồ sơ hồi tố | Sửa nhanh ngày kết thúc về quá khứ |

## Quy tắc và thông báo
- Trường bắt buộc có dấu *. Lỗi tại ô: "Không được để trống."
- Ban/Phòng chủ trì bắt buộc theo loại (dấu * hiện theo loại). Biểu tượng (?) cạnh nhãn: "Bắt buộc với loại việc này." / "Không bắt buộc với loại việc này."
- Đổi loại (thông báo nhanh): "Đã đổi Loại công việc thành "{loại}". Giá trị đã nhập ở các trường bổ sung trước đó đã được xóa."
- Loại ATTT (callout trong phần bổ sung): "Với loại việc này, khi báo hoàn thành phải đính kèm báo cáo ATTT nếu lúc giao chưa có tệp." Đây là quy tắc của hồ sơ Hoàn thành công việc (6b).
- Ma trận (biểu tượng (?) cạnh tiêu đề khung): "Tỷ trọng các KNL cộng lại phải bằng 100%. Trong mỗi KNL, tổng tỷ lệ của các thành viên phải bằng 100%." Chủ trì phải lớn hơn 0 ở ít nhất một KNL. Nhãn tổng: "· đủ", "· còn thiếu n%", "· thiếu n%", "· vượt n%".
- Thanh đáy và chip từng phần đọc cùng một bộ kiểm tra. Hai chỗ không được báo khác nhau.
- Lưu nháp chỉ cần Tên công việc. Lỗi khác không chặn Lưu nháp.
- Kết quả sau khi bấm:
  - lỗi (thanh đáy): "Chưa giao được: còn n mục chưa hợp lệ", kèm tóm tắt và "Sửa các ô viền đỏ rồi bấm lại."
  - nháp (thông báo nhanh): "Đã lưu nháp GV-0149. Người được giao chưa nhận thông báo."
  - đạt (thông báo nhanh): "Đã giao việc GV-0149 "Tổ chức hội nghị tổng kết công tác năm 2026". Đã thông báo cho Phạm Thu Hà, Đỗ Văn Long, Lê Minh Tâm qua ứng dụng và Zalo."
- Chỉ dòng Nháp sửa ở màn này (phạm vi dòng, §4.5 bước 4). Khi sửa, cạnh tiêu đề có trạng thái `Nháp`; câu "Công việc đã giao muốn thay đổi cần lập hồ sơ Điều chỉnh." nằm trong ngăn kéo Hướng dẫn.
- Đề xuất:
  - Chủ trì (biểu tượng (?) cạnh nhãn): "Chủ trì mặc định là người gửi đề xuất. Chỉ Lãnh đạo phòng mới đổi được."
  - 5 quy tắc trước khi gửi: "Tỷ trọng KNL = 100%", "Mỗi cột KNL = 100%", "Chủ trì có tỷ lệ > 0", "Trường bổ sung bắt buộc", "Tệp đính kèm hợp lệ".
  - Hộp xác nhận "Gửi đề xuất công việc?": "Sau khi gửi, bạn không sửa được nữa cho tới khi Lãnh đạo trả lại." Nút "Quay lại sửa", "Xác nhận gửi đề xuất".
  - Đã gửi (thông báo nhanh): "Đã gửi đề xuất. Công việc GV-0147 đã được tạo ở trạng thái Chờ duyệt và đang chờ Lãnh đạo phòng duyệt."
  - Dòng thời gian sau khi gửi: "Lê Minh Tâm gửi hồ sơ Đề xuất công việc" (03/12 16:20 · 5/5 mục kiểm tra đạt · GV-0147 ở trạng thái Chờ duyệt) → "Chờ Nguyễn Văn An duyệt" (hàng chờ "Duyệt công việc") → "GV-0147 chuyển sang Đang thực hiện" (08/12 → 31/12).
- Hồi tố:
  - ngày bắt đầu và kết thúc phải ở quá khứ; lý do, kết quả bắt buộc; KNL đủ 100%; Chủ trì lớn hơn 0;
  - lỗi tại ô: "Ngày bắt đầu/kết thúc phải ở quá khứ (hôm nay 04/12/2026)" kèm nút "Đổi thành 03/12/2026"; tóm tắt cạnh nút gửi: "Chưa gửi được: Ngày bắt đầu/kết thúc phải ở quá khứ.";
  - hồ sơ mới (tóm tắt cạnh nút gửi): "Còn 6 mục chưa hợp lệ: Tên, Loại, Ngày bắt đầu, Ngày kết thúc, Lý do hồi tố, Kết quả. Thành viên & KNL: chưa chọn.";
  - Chờ duyệt: "Đang chờ Nguyễn Văn An duyệt: hồ sơ khóa, không sửa được."; Đã duyệt: "Đã duyệt. Công việc đã được ghi nhận ở trạng thái Hoàn thành (hồi tố), chỉ đọc."; Đã trả lại: "Lý do trả lại: {lý do} Sửa và gửi lại hồ sơ này.";
  - dòng Công việc tạo từ hồi tố chỉ đọc. Muốn sửa phải lập hồ sơ mới.
- Hồi tố, các bước duyệt: "Gửi duyệt" (Phạm Thu Hà), "Lãnh đạo phòng duyệt" (Nguyễn Văn An · duyệt hoặc trả lại), "Ghi nhận Hoàn thành (hồi tố)" (tự động sau khi duyệt · chỉ đọc). Bước hiện tại theo trạng thái hồ sơ.
- D3: gửi hồ sơ luôn do người bấm. Trợ lý chỉ điền sẵn biểu mẫu (§4.6). Luồng chỉ chạy sau khi người duyệt bấm.

## Trạng thái
- **Giao mới (mặc định):** Mã "cấp khi lưu", "Chưa lưu", loại Sự kiện / Hội nghị, "Ngày diễn ra" trống, KNL07 thiếu 30%, KNL02 thiếu 20%: thanh đáy đỏ "Còn 3 mục chưa hợp lệ".
- **Sửa nháp GV-0148:** trạng thái `Nháp` cạnh tiêu đề, nút "Lưu thay đổi".
- **Loại không có trường:** "Loại "Công việc thường" không có trường bổ sung."
- **Đề xuất:** biểu mẫu → hộp xác nhận → đã gửi (chip "Chờ duyệt", dòng thời gian 3 mốc: gửi và tạo GV-0147 Chờ duyệt, chờ duyệt, chuyển sang Đang thực hiện).
- **Hồi tố:** danh sách 5 hồ sơ của Phạm Thu Hà: HT-0013 Nháp, HT-0012 và HT-0011, HT-0009 Đã duyệt, HT-0010 Đã trả lại. Không có hồ sơ hồi tố nào đang chờ Nguyễn Văn An, nên hàng chờ của anh vẫn tổng 9 (6b). Các trạng thái: Nháp, Chờ duyệt (sau khi gửi HT-0013: ẩn nút), Đã duyệt (chỉ đọc), Đã trả lại ("Sửa & gửi lại"), Hồ sơ mới.
- **Không có quyền:** Giám đốc, đơn vị chưa được giao gói hoặc gói Ẩn: không có mục trên menu; mở đường dẫn trực tiếp bị từ chối (fail-closed). Không có `hoi_to`: ẩn tab Hồi tố. Không có `knl`: không có ma trận và các quy tắc KNL.
- **Đang tải, lỗi tải:** mockup không vẽ; dùng trạng thái chung của biểu mẫu (G5).

## Liên quan
- 5b Bảng Công việc, 5c Quy trình và tuyến duyệt, 5d luồng "Báo người được giao", 5e Tổng quan (nút tạo), 5g kịch bản giao việc và đề xuất, 6b Duyệt hồ sơ, 6h Phân loại công việc và Danh mục KNL. Khối "Skill AI dùng cho công việc" của màn cũ nằm ở 6i.
- D2, D3, §4.5, §4.6, §11.1, §11.4.
- Phần tử "Lưới nhập" (bảng con lưu cùng dòng cha, quy tắc tổng theo cột) cho ma trận phân bổ KNL: G7 (bổ sung từ §11.2). Người duyệt sửa trường được phép trước khi duyệt: G5.
- Màn GIAOVIEC cũ: `/tasks/create`, `/tasks/:id/edit`, `/tasks/retrospective`, `/tasks/retrospective/create`, `/tasks/retrospective/:id/edit`.

## Nghiệm thu
- [ ] Mặc định: thanh đáy "Còn 3 mục chưa hợp lệ"; bấm Giao việc thì thanh đáy báo "Chưa giao được" và bảng Công việc không có dòng mới.
- [ ] Đổi loại sang "Công việc thường": khối bổ sung báo không có trường; giá trị trường bổ sung cũ bị xóa khỏi dòng.
- [ ] Chọn "Có khách mời ngoài = Có": hiện "Danh sách khách mời" và trường này bắt buộc.
- [ ] Điền "Ngày diễn ra", đưa KNL07 và KNL02 về 100%: thanh "Đã đủ thông tin"; Giao việc ghi dòng Đang thực hiện và các ô Phân bổ KNL lớn hơn 0 trong cùng giao dịch; Chủ trì và Phối hợp nhận thông báo.
- [ ] Lưu nháp với chỉ Tên công việc: dòng Trạng thái Nháp, không có thông báo nào.
- [ ] Chủ trì 0% ở mọi KNL: không giao được, báo "Chủ trì phải có tỷ lệ lớn hơn 0 ở ít nhất một KNL".
- [ ] Sửa công việc Đang thực hiện qua API bị từ chối (chỉ Nháp sửa được).
- [ ] Đề xuất của Lê Minh Tâm: Chủ trì tự điền, không đổi được; gửi xong có hồ sơ chờ Nguyễn Văn An ở hàng "Duyệt công việc" và dòng GV-0147 ở trạng thái Chờ duyệt; dòng chỉ chuyển sang Đang thực hiện sau khi Nguyễn Văn An bấm duyệt.
- [ ] Tab Đề xuất và Hồi tố: khối người dùng thanh bên là Chuyên viên (Lê Minh Tâm, Phạm Thu Hà), menu không có "Hồ sơ chờ duyệt" và nhóm Phòng Tổng hợp.
- [ ] Trợ lý điền sẵn được biểu mẫu Đề xuất nhưng không gửi được (D3).
- [ ] HT-0013 có ngày kết thúc 05/12/2026: không gửi được; đổi thành 03/12/2026 thì gửi được và hồ sơ khóa ở Chờ duyệt.
- [ ] Hồi tố được duyệt tạo dòng Hoàn thành, Hồi tố = Có, không sửa được.
- [ ] Đơn vị không có `hoi_to` không thấy tab Hồi tố; Giám đốc không mở được màn.
