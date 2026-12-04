-- 007: Xác minh hiệu lực nguồn quy định thật (người có quyền rules.verify_source nhập căn cứ; hệ thống tính ngày hiệu lực
-- theo quy tắc hiệu lực ghi trong chính văn bản). Không tự suy ngày hiệu lực từ ngày ban hành.

-- Quy tắc hiệu lực của văn bản, lấy từ điều khoản hiệu lực của nó. QĐ 6395, Điều 2: "có hiệu lực thi hành sau 15 ngày kể
-- từ ngày cơ quan nhà nước có thẩm quyền nhận được hồ sơ đăng ký Nội quy lao động".
ALTER TABLE policy_documents ADD COLUMN IF NOT EXISTS effectivity_rule jsonb;
UPDATE policy_documents SET effectivity_rule = '{"basis": "registration_receipt", "offset_days": 15, "source_chunk_id": "6395-QD-D2",
    "label": "Hiệu lực sau 15 ngày kể từ ngày cơ quan nhà nước có thẩm quyền nhận được hồ sơ đăng ký Nội quy lao động"}'::jsonb
 WHERE id = 'EVNCPC-6395-2024' AND effectivity_rule IS NULL;

CREATE TABLE IF NOT EXISTS policy_document_verifications (
    id                 bigserial PRIMARY KEY,
    document_id        text NOT NULL REFERENCES policy_documents(id),
    receipt_date       date NOT NULL,             -- ngày cơ quan có thẩm quyền nhận hồ sơ đăng ký
    receipt_ref        text NOT NULL,             -- số/ký hiệu giấy xác nhận tiếp nhận
    receiving_agency   text NOT NULL,             -- cơ quan tiếp nhận
    offset_days        int NOT NULL,              -- theo effectivity_rule tại thời điểm xác minh
    valid_from         date NOT NULL,             -- = receipt_date + offset_days
    note               text,
    attachment_name    text,
    attachment_type    text,
    attachment_sha256  text,
    attachment         bytea,
    verified_by        text NOT NULL REFERENCES users(id),
    verified_at        timestamptz NOT NULL DEFAULT now(),
    status             text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
    revoked_by         text REFERENCES users(id),
    revoked_at         timestamptz,
    revoke_reason      text
);
CREATE UNIQUE INDEX IF NOT EXISTS policy_document_verifications_one_active
    ON policy_document_verifications(document_id) WHERE status = 'active';

-- Quyền riêng cho xác minh hiệu lực (khác thẩm định quy tắc). Mặc định: vai trò chuyên gia quy định.
INSERT INTO permissions(key, module_id, description)
VALUES ('rules.verify_source', 'sources', 'Xác minh hiệu lực nguồn quy định (nhập căn cứ tiếp nhận hồ sơ đăng ký)')
ON CONFLICT (key) DO NOTHING;
INSERT INTO role_permissions(role, permission_key) VALUES ('policy_expert', 'rules.verify_source') ON CONFLICT DO NOTHING;
