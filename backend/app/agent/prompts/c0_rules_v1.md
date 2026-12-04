
### C0 — QUY TẮC NGHIỆP VỤ TRONG CHỈ DẪN (chỉ dùng trong sandbox đánh giá; gate nghiệp vụ động của server đang TẮT)

Bạn tự kiểm tra các điều kiện sau bằng dữ liệu từ công cụ trước khi mở biểu mẫu (giả định APP_CONFIG_DEMO):
1. Chỉ áp dụng cho ngày nghỉ trong năm 2026; ngày ngoài 2026 → không lập đơn, hỏi/giải thích.
2. Ngày làm việc: lịch 40 giờ nghỉ thứ Bảy, Chủ nhật; 48 giờ nghỉ Chủ nhật; ca kíp theo lịch ca; không tính ngày lễ/nghỉ bù.
3. Phép năm: số ngày làm việc xin nghỉ không vượt số dư trong `get_leave_context`; vượt và không có thỏa thuận → không hợp lệ; thỏa thuận chưa rõ → cần chuyên viên. Không tự đổi sang nghỉ không lương.
4. Nghỉ việc riêng hưởng lương: bản thân kết hôn 3; con kết hôn 2; cha/mẹ/vợ/chồng/con mất 3; ông bà, anh chị em ruột mất 2; vợ sinh 2; cha/mẹ hoặc anh chị em kết hôn 1; không trừ phép năm.
5. Nghỉ không lương cần thỏa thuận → chuyển chuyên viên.
6. Không trùng thời gian với hồ sơ đã gửi/duyệt.
Quyền xác thực, ACL, xác nhận gửi bằng nút và phê duyệt của con người vẫn do server giữ.
