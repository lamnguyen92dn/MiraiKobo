# Biên bản thẩm định — 01/10/2026

**Người thẩm định:** Nguyễn Quang Lâm (nhóm phát triển). Trạng thái ghi trong dữ liệu: `reviewed_by_student`. Chưa qua chuyên gia nghiệp vụ của đơn vị.

## 1. Đoạn nguồn QĐ 6395 (15 đoạn)

- Lượt 1: chép từ ảnh trang PDF 1, 5, 9, 10, 11, 12, 20, 24, 29, 36.
- Lượt 2: so cụm 3 từ (đã bỏ dấu) với OCR của trang tương ứng; tỷ lệ khớp 0,92–1,00. Mọi chỗ lệch đã kiểm lại trên ảnh PDF và đều là lỗi OCR: ký hiệu điểm `c)/e)/f)` bị đọc thành `©`/`Ð`, chữ viết tắt “NQLĐ”, dấu.
- **Không phát hiện lệch về số ngày, ngưỡng hay điều kiện.**
- **Hiệu lực:** chưa có ngày cơ quan có thẩm quyền nhận hồ sơ đăng ký → `valid_from = null`; thẩm định này không thay đổi điểm đó. Nguồn vẫn chỉ để tham khảo, không làm căn cứ cho hành động.

## 2. Quy tắc ứng viên (6)

| Ứng viên | Kết luận | Kiểm thử |
|---|---|---|
| ANNUAL-BASE | Khớp Điều 6 k4 b (tr. 9) | 4/4 |
| SENIORITY | Khớp k4 c (tr. 10); số năm phải do HR công nhận | 4/4 |
| PART-YEAR | Khớp k4 h (tr. 10); không làm tròn vì nguồn không quy định | 4/4 |
| PERSONAL-PAID | Khớp k6 a–d (tr. 11); đơn vị ngày chưa rõ | 2/2 |
| CARRYOVER | Khớp k4 f (tr. 10); gộp ≤ 3 năm chỉ khi có thỏa thuận | 2/2 |
| EFFECTIVE | Khớp Điều 2 QĐ (tr. 1) | 1/1 |

Trạng thái: `reviewed_by_student_pending_effectivity`. **Không kích hoạt** vì hiệu lực chưa xác minh. Kết quả kiểm thử: `candidate_tests_2026-10-01.json`.

## 3. Snapshot giả định `APP_CONFIG_DEMO`

- Các tham số lấy từ 6395 (lịch 40h/48h/ca, loại trừ lễ theo k4 i, mức nghỉ riêng, nghỉ không lương cần thỏa thuận) khớp với các ứng viên ở mục 2.
- Các điều kiện do ứng dụng tự đặt (lý do bắt buộc, tuyến duyệt, phạm vi năm 2026, bàn giao ở v2) đều được ghi rõ là giả định demo, không gán cho QĐ 6395. **Đạt.**
- Lịch lễ 2026 (fixture): Tết 16–20/02, Giỗ Tổ 26/04 (Chủ nhật) nghỉ bù 27/04, 30/04, 01/05, 01–02/09. Khớp với loại ngày lễ và quy tắc nghỉ bù ở k5. Ngày quy đổi âm lịch vẫn là giả lập, không phải thông báo của đơn vị.
