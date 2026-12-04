-- 016: (1) loại dữ liệu chuẩn do quản trị tạo/sửa trên trang Plugin: trường mã bản ghi và trường tiêu đề khai báo được (thay vì
-- cố định "ma"/"tieu_de"), cờ loại có sẵn, người sửa. (2) Kho bí mật gọi API ra ngoài quản lý trên giao diện (mã hóa AES-GCM khi
-- lưu bằng khóa chủ của máy chủ, chỉ ghi/thay, không bao giờ trả lại giá trị). Chỉ thêm; không xóa dữ liệu.
ALTER TABLE plugin_data_types ADD COLUMN IF NOT EXISTS id_field    text NOT NULL DEFAULT 'ma';
ALTER TABLE plugin_data_types ADD COLUMN IF NOT EXISTS title_field text NOT NULL DEFAULT 'tieu_de';
ALTER TABLE plugin_data_types ADD COLUMN IF NOT EXISTS builtin     boolean NOT NULL DEFAULT false;
ALTER TABLE plugin_data_types ADD COLUMN IF NOT EXISTS updated_by  text REFERENCES users(id);
ALTER TABLE plugin_data_types ADD COLUMN IF NOT EXISTS updated_at  timestamptz NOT NULL DEFAULT now();
UPDATE plugin_data_types SET builtin = true WHERE code IN ('lich_cong_tac', 'cong_viec');

CREATE TABLE IF NOT EXISTS plugin_secrets (
    name          text PRIMARY KEY,                 -- tên tham chiếu trong khai báo plugin (connection.auth.secret_ref)
    label         text NOT NULL,
    secret_enc    text NOT NULL,                    -- base64(nonce || AES-GCM(giá trị)), AAD = "secret:" + tên
    fingerprint   text NOT NULL,                    -- 8 ký tự đầu SHA-256, để đối chiếu khi thay
    created_by    text REFERENCES users(id),
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_by    text REFERENCES users(id),
    updated_at    timestamptz NOT NULL DEFAULT now(),
    last_used_at  timestamptz
);
