-- 015: quy tắc kết hợp dữ kiện của nhiều plugin (ví dụ: trùng lịch công tác VÀ có việc khẩn cấp). Một quy tắc kết hợp có vòng
-- đời như plugin: bản đang soạn → chạy thử → kích hoạt (tạo phiên bản) → tạm tắt / dùng lại phiên bản cũ. Chỉ thêm; không xóa dữ liệu.
CREATE TABLE IF NOT EXISTS plugin_combined_rules (
    code            text PRIMARY KEY,
    name            text NOT NULL,
    status          text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','disabled')),
    definition      jsonb NOT NULL,
    active_version  int,
    last_test       jsonb,
    updated_by      text REFERENCES users(id),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS plugin_combined_rule_versions (
    code            text NOT NULL REFERENCES plugin_combined_rules(code),
    version         int  NOT NULL,
    definition      jsonb NOT NULL,
    definition_hash text NOT NULL,
    activated_by    text REFERENCES users(id),
    activated_at    timestamptz NOT NULL DEFAULT now(),
    note            text,
    PRIMARY KEY (code, version)
);
