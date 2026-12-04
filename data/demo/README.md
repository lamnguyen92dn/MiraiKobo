# Dữ liệu demo (fixture GIẢ LẬP)

`fixtures.json`: đơn vị, 13 tài khoản demo (mật khẩu demo chung `demo123` — chỉ cho môi trường cục bộ, không dùng lại ở môi trường thật), hồ sơ HR (lịch 40h/48h/ca, điều kiện công việc, thâm niên, thỏa thuận gộp phép), sổ phép 2026, lịch ca của `nv.cuong` 01–20/10/2026 (sau 20/10 cố ý thiếu), lịch lễ 2026 giả lập, danh mục hệ thống/quyền và quyền hiện có. Không phản ánh nhân sự, lịch, số dư hay quyền thật của EVNCPC/CPCIT.

Đặt lại: `cd backend && .venv/bin/python -m app.cli seed` (xóa schema, chạy migration, nạp lại), hoặc nút “Đặt lại dữ liệu demo” ở trang Nghiên cứu (`nghiencuu`). Sau reset, chạy `CPC_LLM_API_KEY=… .venv/bin/python -m app.cli embed` để tính lại embedding.

| Tài khoản | Ca kiểm tra |
|---|---|
| nv.an | 40h, số dư 5 → ca hợp lệ 05–06/10, con kết hôn, đề nghị quyền |
| nv.binh | số dư 1, không thỏa thuận → INVALID |
| nv.cuong | ca kíp (2 làm – 2 nghỉ), thiếu lịch sau 20/10 |
| nv.dung | 48h (thứ Bảy là ngày làm việc) |
| nv.em | số dư 0,5, thỏa thuận chưa rõ → NEEDS_REVIEW |
| ld.hoa / ld.khanh / giamdoc | người duyệt theo đơn vị |
| ht.owner / cv.attt | duyệt quyền nâng cao / quản trị |
| cg.lan | chuyên gia quy định |
| nghiencuu | người nghiên cứu (nhật ký, export, reset) |
| sim.provision | dịch vụ áp dụng quyền giả lập |
