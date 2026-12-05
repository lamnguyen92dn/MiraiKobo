---
status: accepted
---
# Chép có ghi nguồn phần MIT của Baserow, NocoDB chỉ học thiết kế

Ngày 04/12/2026 chọn không nhúng nguyên Baserow hay NocoDB cho người dùng.

- **Baserow:** chép có ghi nguồn phần mã MIT, tức ngoài thư mục `premium/` và `enterprise/`. Gồm registry, Kết nối và Dịch vụ, công thức, tự động hóa, trình dựng trang. Mỗi file chép giữ dòng bản quyền và ghi vào `THIRD_PARTY_NOTICES.md`.
- **NocoDB:** chỉ học thiết kế, không chép dòng mã nào, vì giấy phép Sustainable Use.
- **Giao diện:** giữ nguyên `frontend/src/styles.css`. Mã Vue của Baserow được làm lại bằng React.

Nhúng nguyên sản phẩm sẽ có hai hệ phân quyền, hai giao diện, và không đi qua chuỗi kiểm quyền của lõi.

Các tính năng nằm trong phần trả phí của Baserow (kanban, lịch, dòng thời gian, vai trò chi tiết…): MiraiKobo tự viết, chỉ học cách tương tác.
