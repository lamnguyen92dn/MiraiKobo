-- Chạy một lần khi khởi tạo volume CSDL trống. CSDL của ứng dụng là `tthc` (POSTGRES_DB trong docker-compose.yml).
-- Tạo thêm CSDL riêng cho kiểm thử tự động (backend/tests); pytest xóa và nạp lại CSDL này, không đụng `tthc`.
CREATE DATABASE tthc_test;
