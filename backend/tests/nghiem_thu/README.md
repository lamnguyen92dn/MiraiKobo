# Kiểm thử nghiệm thu (backend)

Vai viết kiểm thử viết các kiểm thử ở đây, **trước khi** có mã. Sau đó điều phối khóa chúng bằng mã băm (`lo_trinh/khoa_kiem_thu.json`). Từ lúc khóa, tác tử lập trình không được sửa.

- Mỗi kiểm thử ghi mã NT: `@pytest.mark.nt("NT-G0-07")`. Một kiểm thử có thể ghi nhiều mã.
- Kiểm thử chỉ chạy khi mã NT của nó đã đạt (để kiểm hồi quy), hoặc đang được làm (`XUONG_NT_DANG_LAM`), hoặc khi `XUONG_CHAY_TAT_CA=1`. Mã chưa tới lượt thì bỏ qua, để nhánh chính luôn xanh.
- Dùng fixture và dữ liệu mẫu của `backend/tests/conftest.py`.
- Một phần kiểm thử nằm ở kho kiểm thử giấu. Chỉ CI chạy phần đó.
