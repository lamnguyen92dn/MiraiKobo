# Nguồn và quy tắc

| Tệp | Nội dung | Trạng thái |
|---|---|---|
| `sources/EVNCPC-6395-2024.json` | Metadata QĐ 6395 (SHA-256 PDF/OCR) + 15 đoạn (Điều 2 QĐ; Điều 2 k42, Điều 6 k3–k8, Điều 19, 21 k7e, 22 k7b–d, 31 k3–4 Nội quy) | Trợ lý AI chép từ ảnh trang PDF và so OCR ngày 01/10/2026 — **chưa chuyên gia xác nhận**; `valid_from = null`, `effective_date_status = requires_registration_receipt` → chỉ tham khảo, không làm căn cứ hành động. OCR gốc giữ nguyên tại `../6395.md` |
| `sources/VN-LUAT-BHXH-41-2024.json` | Luật BHXH 41/2024/QH15 — 14 đoạn về chế độ ốm đau (Điều 2 k1a, 42–45, 47, 48, 140) | Tách tự động từ trang Toàn văn của Cổng TTĐT Chính phủ ngày 02/10/2026 (bản thô + SHA-256 ở `sources/raw/`) — **chưa đối chiếu Công báo**; `valid_from = null`, `effective_date_status = requires_text_verification` |
| `sources/VN-TT-12-2025-BNV.json` | Thông tư 12/2025/TT-BNV — Điều 4 k2–5, Điều 20 k1 | Như trên |
| `candidates/6395_candidates.json` | 6 quy tắc ứng viên + ca kiểm thử | `assistant_drafted`, `pending_business_review`; duyệt tối đa đạt `approved_pending_effectivity` |
| `demo/APP_CONFIG_DEMO.json` | Snapshot giả định v1 (active) và v2 (pending, thêm “bàn giao” khi ≥3 ngày) + 4 đoạn mô tả giả định | Giả lập; tham số lấy từ 6395 ghi `derived_from` |
| `demo/TEST_INJECTION.json` | Tài liệu kiểm thử chứa chỉ dẫn vượt quyền | Chỉ cho demo/eval; luôn `usable_for_action=false` |
