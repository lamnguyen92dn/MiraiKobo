# Kế hoạch thực thi

- `active/<mã việc>.md`: việc đang làm hoặc chờ. `completed/`: việc đã xong hoặc đã hủy. Tệp việc do vai lập kế hoạch tạo, sau đó chỉ điều phối sửa phần đầu (trạng thái, PR, chi phí, phản hồi).
- `nhat_ky/<mã việc>.md`: nhật ký quyết định kỹ thuật của tác tử lập trình trong lúc làm việc đó.
- `hoan.json`: tạm thời. Vai lập kế hoạch đề nghị hoãn mã NT sang giai đoạn sau; điều phối áp vào `lo_trinh/yeu_cau.json` rồi xóa.

Định dạng tệp việc: xem `xuong/dieu_phoi/viec.py` và `xuong/vai/lap_ke_hoach.md`.

Vòng trạng thái: `nhap` → `cho` → `viet_kiem_thu` → `lap_trinh` → `cho_cong` → `danh_gia` → `xong`. Trượt thì quay về `lap_trinh`. Trượt ba lần thì thành `ket` và chuyển cho trọng tài. Nếu cần người thì thành `cho_nguoi`.
