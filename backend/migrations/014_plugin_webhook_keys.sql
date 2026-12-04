-- 014: khóa ký webhook do quản trị tạo trên trang Plugin (thay cho biến môi trường). Một plugin có nhiều khóa; mỗi khóa có
-- khoảng hiệu lực (đến ngày để trống = vô thời hạn), thu hồi được. Khóa được mã hóa AES-GCM khi lưu (khóa chủ ở máy chủ),
-- chỉ hiển thị một lần lúc tạo. Chỉ thêm; không xóa dữ liệu.
CREATE TABLE IF NOT EXISTS plugin_webhook_keys (
    id            text PRIMARY KEY,                    -- whk_<ngẫu nhiên>
    code          text NOT NULL REFERENCES plugins(code),
    label         text NOT NULL,
    secret_enc    text NOT NULL,                       -- base64(nonce || AES-GCM(khóa)), AAD = mã plugin + mã khóa
    fingerprint   text NOT NULL,                       -- 8 ký tự đầu SHA-256 của khóa, để đối chiếu với bên gửi
    valid_from    timestamptz NOT NULL DEFAULT now(),
    valid_until   timestamptz,                         -- NULL = vô thời hạn
    status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active','revoked')),
    created_by    text REFERENCES users(id),
    created_at    timestamptz NOT NULL DEFAULT now(),
    revoked_by    text REFERENCES users(id),
    revoked_at    timestamptz,
    last_used_at  timestamptz,
    CHECK (valid_until IS NULL OR valid_until > valid_from)
);
CREATE INDEX IF NOT EXISTS plugin_webhook_keys_code ON plugin_webhook_keys(code);

ALTER TABLE plugin_webhook_events ADD COLUMN IF NOT EXISTS key_id text;
