# Mô tả màn hình

Mỗi màn mockup có một file mô tả ở thư mục này. Mockup là màn React + Tailwind trong `docs/mockups/src/screens/`. Xem nhanh bằng ảnh `docs/mockups/anh/`, hoặc chạy `npm run dev` trong `docs/mockups` để bấm thử (xem `docs/mockups/README.md`).

Mockup chỉ vẽ giao diện. Mục đích, dữ liệu, quy tắc, quyền và cách nghiệm thu của từng màn ghi ở đây. Khi mockup và kế hoạch khác nhau, theo `docs/ke_hoach_nen_tang_du_lieu.md` và các ADR trong `docs/adr/`, rồi sửa lại mockup.

## Dữ liệu và đồng hồ

- Người, đơn vị, vai trò, mã máy chủ, bảng mẫu dùng trong mọi màn lấy từ dữ liệu mẫu chuẩn `docs/du_lieu_mau.md`. Màn ghi khác thì sửa màn theo tệp đó.
- Mọi mốc giờ trong nghiệm thu dùng đồng hồ giả `app_clock`, mặc định thứ Sáu 04/12/2026 09:00 (+07:00). Màn dùng giờ khác thì ghi rõ ở đầu phần Dữ liệu; kiểm thử của màn đó tự đặt đồng hồ.
- Ngày làm việc là thứ Hai đến thứ Sáu, trừ ngày nghỉ trong lịch lễ của lõi (`holiday_calendars`).
- Cột "Ai" của bảng Thao tác ghi "Quản trị hệ thống" hoặc "Quản trị đơn vị", không ghi "Quản trị" trơn (vai trò ở GLOSSARY, §12.1 của kế hoạch).

## Danh sách

Cột "Giai đoạn" chép từ dòng "Giai đoạn" của từng tệp: giai đoạn chính (giai đoạn mà mã NT của màn thuộc về), trong ngoặc là giai đoạn liên quan. Màn hàng 5–6 thuộc Bộ Giao việc (GV). Dòng nghiệm thu thuộc giai đoạn khác giai đoạn chính thì ghi nhãn ngay sau mã, ví dụ `` `NT-4d-07` **[G0]** ``. Sửa dòng "Giai đoạn" của màn thì sửa cột này theo.

| Mã | Màn | Giai đoạn | File |
|---|---|---|---|
| 1a | Kết nối CSDL và đồng bộ bảng | G2 (G1) | [1a_ket_noi_csdl.md](1a_ket_noi_csdl.md) |
| 1b | Nguồn dữ liệu API | G2 | [1b_nguon_api.md](1b_nguon_api.md) |
| 1c | Kết nối và dịch vụ dùng chung | G2 (G5, G6, G7, G8) | [1c_ket_noi_dich_vu.md](1c_ket_noi_dich_vu.md) |
| 1d | Từ công thức đến giao diện: phiếu quá hạn | G8 (G1, G2, G3, G4, G5, G6, G7) | [1d_vi_du_xuyen_suot.md](1d_vi_du_xuyen_suot.md) |
| 2a | Trình dựng trang | G7 | [2a_trinh_dung_trang.md](2a_trinh_dung_trang.md) |
| 2b | Kho tính năng | G7 | [2b_kho_tinh_nang.md](2b_kho_tinh_nang.md) |
| 2c | Trang của tôi | G8 | [2c_trang_cua_toi.md](2c_trang_cua_toi.md) |
| 2d | Quản lý gói | G7 | [2d_quan_ly_goi.md](2d_quan_ly_goi.md) |
| 2e | Cấu hình menu | G7 | [2e_cau_hinh_menu.md](2e_cau_hinh_menu.md) |
| 3a | Bảng dữ liệu | G1 (G4) | [3a_bang_du_lieu.md](3a_bang_du_lieu.md) |
| 3b | Trường và công thức | G1 (G3) | [3b_truong_cong_thuc.md](3b_truong_cong_thuc.md) |
| 3c | Kiểu xem và bộ lọc | G4 | [3c_kieu_xem.md](3c_kieu_xem.md) |
| 3d | Biểu mẫu | G5 | [3d_bieu_mau.md](3d_bieu_mau.md) |
| 3e | Tự động hóa | G6 | [3e_tu_dong_hoa.md](3e_tu_dong_hoa.md) |
| 4a | Thùng rác và ảnh chụp | G1 (G7) | [4a_thung_rac_anh_chup.md](4a_thung_rac_anh_chup.md) |
| 4b | Nhập và xuất dữ liệu | G1 (G4) | [4b_nhap_xuat.md](4b_nhap_xuat.md) |
| 4c | Webhook | G6 | [4c_webhook.md](4c_webhook.md) |
| 4d | Thông báo và tìm kiếm | G8 (G0, G4) | [4d_thong_bao_tim_kiem.md](4d_thong_bao_tim_kiem.md) |
| 5a | Bộ Giao việc | GV (G2, G7) | [5a_bo_giao_viec.md](5a_bo_giao_viec.md) |
| 5b | Bảng Công việc | GV (G1, G3, G4) | [5b_bang_cong_viec.md](5b_bang_cong_viec.md) |
| 5c | Quy trình công việc và hồ sơ chờ duyệt | GV (G5, G6, G7) | [5c_quy_trinh_ho_so.md](5c_quy_trinh_ho_so.md) |
| 5d | Tự động hóa: nhắc hạn và thông báo | GV (G6) | [5d_nhac_han.md](5d_nhac_han.md) |
| 5e | Tổng quan và chi tiết công việc | GV (G7) | [5e_tong_quan_chi_tiet.md](5e_tong_quan_chi_tiet.md) |
| 5f | Báo cáo tuần và Điểm K | GV (G5, G7) | [5f_bao_cao_tuan_diem_k.md](5f_bao_cao_tuan_diem_k.md) |
| 5g | Danh mục quy trình | GV (G5, G6, G7) | [5g_danh_muc_quy_trinh.md](5g_danh_muc_quy_trinh.md) |
| 6a | Giao việc, đề xuất, hồi tố | GV (G5, G7) | [6a_giao_viec_de_xuat.md](6a_giao_viec_de_xuat.md) |
| 6b | Duyệt hồ sơ | GV (G5, G6) | [6b_duyet_ho_so.md](6b_duyet_ho_so.md) |
| 6c | Dự án | GV (G3, G4, G7) | [6c_du_an.md](6c_du_an.md) |
| 6d | Đề nghị và duyệt dự án | GV (G5, G7) | [6d_de_nghi_du_an.md](6d_de_nghi_du_an.md) |
| 6e | Điểm K và đánh giá năng lực | GV (G5, G6, G7) | [6e_diem_k_knl.md](6e_diem_k_knl.md) |
| 6f | Báo cáo | GV (G2, G4, G7) | [6f_bao_cao.md](6f_bao_cao.md) |
| 6g | Kho tài liệu | GV (G1, G4, G5, G6, G7) | [6g_kho_tai_lieu.md](6g_kho_tai_lieu.md) |
| 6h | Quản trị | GV (G1, G3, G6, G7) | [6h_quan_tri.md](6h_quan_tri.md) |
| 6i | Mức độ dùng AI | GV (G2, G4, G5, G6, G7) | [6i_muc_do_dung_ai.md](6i_muc_do_dung_ai.md) |
| 7a | Gói của tôi | G9 | [7a_goi_cua_toi.md](7a_goi_cua_toi.md) |
| 7b | Xưởng dựng gói | G9 | [7b_xuong_dung_goi.md](7b_xuong_dung_goi.md) |
| 7c | Đóng gói từ có sẵn | G9 | [7c_dong_goi_tu_co_san.md](7c_dong_goi_tu_co_san.md) |
| 7d | Kiểm tra và gửi lên kho | G9 | [7d_kiem_tra_gui_kho.md](7d_kiem_tra_gui_kho.md) |
| 7e | Duyệt gói | G9 | [7e_duyet_goi.md](7e_duyet_goi.md) |
| 7f | Trang gói trong kho và hộp cài có cấp quyền | G9 | [7f_trang_goi_hop_cai.md](7f_trang_goi_hop_cai.md) |
| 7g | Sức khỏe gói | G9 | [7g_suc_khoe_goi.md](7g_suc_khoe_goi.md) |
| 7h | Triển khai phiên bản | G9 (G7) | [7h_trien_khai_phien_ban.md](7h_trien_khai_phien_ban.md) |
| 7i | Kịch bản thử và tiêu chí | G9 | [7i_kich_ban_thu_tieu_chi.md](7i_kich_ban_thu_tieu_chi.md) |

## Khung một file mô tả

```markdown
# <mã> · <Tên màn>

- **Mockup:** [docs/mockups/src/screens/<File>.jsx](../mockups/src/screens/<File>.jsx)
- **Giai đoạn:** G… (mục … của kế hoạch)
- **Gói:** <mã gói> (chỉ với màn của gói)
- **Người dùng:** ai mở được màn này, với quyền nào
- **Đường vào:** mục trên thanh bên hoặc màn dẫn tới

## Mục đích
1–3 câu: màn này giúp ai làm việc gì.

## Bố cục
Các vùng chính theo thứ tự trên màn, mỗi vùng một gạch đầu dòng.

## Dữ liệu
Bộ dữ liệu, trường, công thức, dịch vụ, cài đặt mà màn đọc hoặc ghi.

## Thao tác
| Thao tác | Ai | Kết quả |
|---|---|---|

## Quy tắc và thông báo
Điều kiện kiểm, khi nào chặn, chữ thông báo đúng như trên mockup.

## Trạng thái
Rỗng, đang tải, lỗi, chỉ đọc, không có quyền, và các trạng thái riêng của màn.

## Liên quan
Màn khác, luồng, quyết định (D0–D5, ADR), mục trong kế hoạch.

## Nghiệm thu
- [ ] Từng điều kiện kiểm được bằng tay hoặc kiểm thử tự động.
```
