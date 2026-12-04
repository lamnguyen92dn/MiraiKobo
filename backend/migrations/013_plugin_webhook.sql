-- 013: nhận dữ liệu chủ động từ hệ thống ngoài qua webhook theo đặc tả Standard Webhooks (standardwebhooks.com).
-- Chỉ thêm; không xóa dữ liệu. Thiết kế: docs/thiet_ke_plugin_rang_buoc.md mục 8.

-- Bản sao dữ liệu ĐÃ ÁNH XẠ về loại dữ liệu chuẩn, nhận qua webhook hoặc đối soát. Dùng khi plugin chọn nguồn dữ liệu webhook.
CREATE TABLE IF NOT EXISTS plugin_records (
    code          text NOT NULL REFERENCES plugins(code),
    record_key    text NOT NULL,                 -- trường chuẩn "ma"
    data          jsonb NOT NULL,                -- bản ghi chuẩn (ngày dạng năm-tháng-ngày)
    identities    text[] NOT NULL DEFAULT '{}',  -- giá trị trường định danh (người tham gia / người được giao)
    period_start  date,
    period_end    date,
    deleted       boolean NOT NULL DEFAULT false,
    source        text NOT NULL CHECK (source IN ('webhook','reconcile')),
    event_id      text,
    event_at      timestamptz,                   -- thời điểm sự kiện theo bên gửi (webhook-timestamp)
    updated_at    timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (code, record_key)
);
CREATE INDEX IF NOT EXISTS plugin_records_ident ON plugin_records USING gin (identities);

-- Nhật ký sự kiện webhook: chống xử lý trùng (bên gửi có thể gửi lại cùng webhook-id) và để quản trị theo dõi.
CREATE TABLE IF NOT EXISTS plugin_webhook_events (
    code          text NOT NULL REFERENCES plugins(code),
    webhook_id    text NOT NULL,
    event_type    text,
    status        text NOT NULL CHECK (status IN ('processed','partial','rejected')),
    records       int  NOT NULL DEFAULT 0,
    problems      jsonb NOT NULL DEFAULT '[]',
    sent_at       timestamptz,
    received_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (code, webhook_id)
);
