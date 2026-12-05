# AGENTS.md: bản đồ cho tác tử

MiraiKobo: nền tảng nội bộ (FastAPI, PostgreSQL, React 19 + Vite) đang được mở rộng theo `docs/ke_hoach_nen_tang_du_lieu.md`, giai đoạn G0–G9. Mã do tác tử AI viết trong **xưởng phát triển tự động** (kế hoạch mục 13, ADR 0016). Tệp này là bản đồ; chi tiết nằm ở các tài liệu được trỏ tới.

## Đặc tả: đọc trước khi làm
Khi vênh nhau, theo thứ bậc: kế hoạch §1, §2 > ADR đã chốt > kế hoạch > mô tả màn > mockup.

| Cần | Ở đâu |
|---|---|
| Quyết định, nguyên tắc không đổi | Kế hoạch §1, §2 |
| Kiến trúc: danh sách loại, bảng nội bộ, công thức, hàng đợi, chuỗi kiểm quyền, dịch vụ, phiên bản gói | Kế hoạch §4 |
| Bảng dữ liệu | Kế hoạch §5 (cột hệ thống: ADR 0015) |
| Việc và nghiệm thu từng giai đoạn | Kế hoạch §6 |
| Lý do các quyết định | `docs/adr/` |
| Thuật ngữ, từ phải tránh | `GLOSSARY.md` |
| Màn hình: mục đích, bố cục, quy tắc, nghiệm thu | `docs/man_hinh/<mã>_*.md` |
| Hình và chữ trên màn | `docs/mockups/anh/`, `docs/mockups/src/screens/` |
| Làm rõ đặc tả của trọng tài | `docs/quyet_dinh_tac_tu/` |
| Mã nghiệm thu và trạng thái | `lo_trinh/yeu_cau.json` |

## Chạy
- `./init.sh`: dựng CSDL, cài phụ thuộc, nạp dữ liệu mẫu, chạy kiểm thử khói. Chạy đầu mỗi phiên.
- Kiểm thử backend: trong `backend/`, chạy `python -m pytest -q`.
- Kiểm thử nghiệm thu của một việc: `XUONG_NT_DANG_LAM=NT-G0-07,NT-G0-08 python -m pytest tests/nghiem_thu`.
- Frontend: trong `frontend/`, chạy `npm run typecheck && npm run test:unit && npm run build`; giao diện thì `npx playwright test e2e/nghiem_thu`.
- Kiểm của cổng chạy được ở máy: `python -m xuong.cong.bao_ve --base origin/main --viec <tệp việc>`, `python -m xuong.cong.ma_bam kiem`, `python -m xuong.cong.migration --base origin/main`.

## Quy tắc của kho
1. **Mọi đọc, ghi dữ liệu đi qua `backend/app/data/access.py`** (chuỗi kiểm quyền). Mọi đọc cấu hình đi qua `config.objects_for`.
2. **Không có hành động gửi hay duyệt hồ sơ thay người** (D3). Gọi HTTP chỉ tới máy chủ đã khai, theo mã. Không ghi vào nguồn ngoài (D4).
3. **SQL công thức chỉ sinh từ cây cú pháp;** giá trị luôn là tham số.
4. **Migration chỉ thêm,** từ 018, số tiếp theo. Không sửa migration cũ.
5. **Giữ nguyên `frontend/src/styles.css`;** giao diện dùng lớp có sẵn.
6. **Chữ trên giao diện tiếng Việt,** đúng thuật ngữ, đúng mô tả màn và mockup.
7. **Mã chép từ Baserow (MIT)** giữ dòng bản quyền và ghi vào `THIRD_PARTY_NOTICES.md`. Không chép mã NocoDB.
8. **Mỗi kiểm thử nghiệm thu ghi mã NT:** `@pytest.mark.nt("NT-…")` hoặc tên Playwright bắt đầu bằng mã.

## Không được sửa
- `frontend/src/styles.css`.
- Đặc tả: `docs/adr/`, kế hoạch, `docs/man_hinh/`, `docs/mockups/`, `GLOSSARY.md`. Chỉ đổi qua trọng tài.
- Tệp của xưởng: `xuong/`, `lo_trinh/`, `.github/`, `AGENTS.md`, `CLAUDE.md`, tệp việc trong `exec-plans/active/` và `completed/`.
- Kiểm thử đã khóa: các tệp trong `lo_trinh/khoa_kiem_thu.json`. Không thêm `skip`, `xfail`, `only`.
- Tệp ngoài `pham_vi` của việc đang làm. Riêng `tien_do.md` và `exec-plans/nhat_ky/<mã việc>.md` thì luôn được ghi.

## Xong là gì
Không do tác tử tuyên bố. Một việc xong khi PR qua cổng máy (kiểm thử, kiểm thử giấu, mã băm, luật kiến trúc, đột biến, phạm vi, bảo mật), được vai đánh giá khác hãng đồng ý, và được điều phối gộp. Chỉ CI ghi trạng thái đạt vào `lo_trinh/yeu_cau.json`.

## Gặp đặc tả mơ hồ hay mâu thuẫn
Không lách, không đoán. Ghi trong câu trả lời cuối:

```json
{"bao_dac_ta_loi": [{"ma": "NT-…", "van_de": "…", "de_nghi": "…"}]}
```

Điều phối chuyển cho trọng tài đặc tả. Phần không bị ảnh hưởng thì làm tiếp.

## Cuối mỗi phiên
Kho mã sạch, chạy được. Ghi một mục vào `tien_do.md`: ngày, việc, đã làm, còn lại, lưu ý cho phiên sau.
