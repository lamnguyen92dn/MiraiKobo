-- 006: catalog capability động + lớp quyền theo permission (san_pham/logic/PROMPT_CLAUDE_KHA_NANG_DONG.md).
-- Chỉ thêm; không xóa dữ liệu. Role cũ được ánh xạ sang permission của module (role_permissions); quyền riêng từng
-- người (cấp/thu hồi, có hạn) ở user_permissions. Mọi thay đổi grant/role/đơn vị/độ mật làm tăng users.perm_revision
-- TRONG CÙNG giao dịch (trigger), để agent/UI phát hiện quyền đổi mà không cần đăng nhập lại.

-- Thủ tục hồ sơ giờ do registry module quyết định (domain/procedures.py), không cố định ở CHECK của DB.
ALTER TABLE requests DROP CONSTRAINT IF EXISTS requests_procedure_check;

ALTER TABLE users ADD COLUMN IF NOT EXISTS perm_revision bigint NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS permissions (
    key          text PRIMARY KEY,
    module_id    text NOT NULL,
    description  text NOT NULL,
    updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS role_permissions (
    role            text NOT NULL,
    permission_key  text NOT NULL,
    PRIMARY KEY (role, permission_key)
);

CREATE TABLE IF NOT EXISTS user_permissions (
    user_id         text NOT NULL REFERENCES users(id),
    permission_key  text NOT NULL,
    effect          text NOT NULL CHECK (effect IN ('grant','deny')),
    valid_until     date,                 -- hết hạn theo ngày nghiệp vụ; kiểm bằng đồng hồ server mỗi lần dùng
    granted_by      text,
    note            text,
    at              timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, permission_key)
);

CREATE OR REPLACE FUNCTION bump_perm_revision_user() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE users SET perm_revision = perm_revision + 1 WHERE id = OLD.user_id;
  ELSE
    UPDATE users SET perm_revision = perm_revision + 1 WHERE id = NEW.user_id;
    IF TG_OP = 'UPDATE' AND OLD.user_id <> NEW.user_id THEN
      UPDATE users SET perm_revision = perm_revision + 1 WHERE id = OLD.user_id;
    END IF;
  END IF;
  RETURN NULL;
END $$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION bump_perm_revision_role() RETURNS trigger AS $$
DECLARE r text;
BEGIN
  r := CASE WHEN TG_OP = 'DELETE' THEN OLD.role ELSE NEW.role END;
  UPDATE users SET perm_revision = perm_revision + 1 WHERE r = ANY(roles);
  IF TG_OP = 'UPDATE' AND OLD.role <> NEW.role THEN
    UPDATE users SET perm_revision = perm_revision + 1 WHERE OLD.role = ANY(roles);
  END IF;
  RETURN NULL;
END $$ LANGUAGE plpgsql;

-- Thay đổi vai trò, đơn vị, độ mật của chính người dùng cũng là thay đổi quyền hiệu lực.
CREATE OR REPLACE FUNCTION bump_perm_revision_self() RETURNS trigger AS $$
BEGIN
  IF NEW.roles IS DISTINCT FROM OLD.roles OR NEW.unit_id IS DISTINCT FROM OLD.unit_id OR NEW.clearance IS DISTINCT FROM OLD.clearance THEN
    NEW.perm_revision := OLD.perm_revision + 1;
  END IF;
  RETURN NEW;
END $$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS user_permissions_bump ON user_permissions;
CREATE TRIGGER user_permissions_bump AFTER INSERT OR UPDATE OR DELETE ON user_permissions
  FOR EACH ROW EXECUTE FUNCTION bump_perm_revision_user();
DROP TRIGGER IF EXISTS role_permissions_bump ON role_permissions;
CREATE TRIGGER role_permissions_bump AFTER INSERT OR UPDATE OR DELETE ON role_permissions
  FOR EACH ROW EXECUTE FUNCTION bump_perm_revision_role();
DROP TRIGGER IF EXISTS users_bump_self ON users;
CREATE TRIGGER users_bump_self BEFORE UPDATE OF roles, unit_id, clearance ON users
  FOR EACH ROW EXECUTE FUNCTION bump_perm_revision_self();
-- Cây đơn vị đổi trưởng đơn vị → phạm vi duyệt đổi → tăng revision của những người liên quan.
CREATE OR REPLACE FUNCTION bump_perm_revision_unit() RETURNS trigger AS $$
BEGIN
  UPDATE users SET perm_revision = perm_revision + 1
   WHERE id IN (OLD.manager_id, NEW.manager_id) OR unit_id = NEW.id;
  RETURN NULL;
END $$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS units_bump ON units;
CREATE TRIGGER units_bump AFTER UPDATE OF manager_id, parent_id ON units
  FOR EACH ROW EXECUTE FUNCTION bump_perm_revision_unit();
DROP TRIGGER IF EXISTS approver_positions_bump ON approver_positions;
CREATE TRIGGER approver_positions_bump AFTER INSERT OR UPDATE OR DELETE ON approver_positions
  FOR EACH ROW EXECUTE FUNCTION bump_perm_revision_user();

-- Ánh xạ role hiện có → permission của module (nguồn phân quyền của hệ thống, không nằm trong manifest).
INSERT INTO role_permissions(role, permission_key) VALUES
 ('employee','profile.read'), ('employee','policy.search'), ('employee','leave.request'), ('employee','access.request'),
 ('employee','requests.own.read'), ('employee','requests.own.manage'),
 ('approver','profile.read'), ('approver','policy.search'), ('approver','approvals.assigned.read'), ('approver','approvals.decide'),
 ('policy_expert','profile.read'), ('policy_expert','policy.search'), ('policy_expert','rules.manage'),
 ('researcher','profile.read'), ('researcher','research.read'),
 ('provisioning_sim','provisioning.apply')
ON CONFLICT DO NOTHING;

-- ---------- Catalog: mỗi lần publish là một revision nguyên tử ----------
CREATE TABLE IF NOT EXISTS capability_catalog (
    revision      bigserial PRIMARY KEY,
    content       jsonb NOT NULL,          -- toàn bộ module đã xác thực (không chứa user, secret, SQL, URL)
    content_hash  text NOT NULL,
    status        text NOT NULL CHECK (status IN ('active','superseded','rejected','rolled_back')),
    errors        jsonb,
    published_by  text NOT NULL,
    note          text,
    created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS capability_catalog_one_active ON capability_catalog ((status)) WHERE status = 'active';

CREATE SEQUENCE IF NOT EXISTS capability_state_seq;
CREATE TABLE IF NOT EXISTS capability_module_state (
    module_id   text PRIMARY KEY,
    enabled     boolean NOT NULL DEFAULT true,   -- feature flag của module
    health      text NOT NULL DEFAULT 'ok' CHECK (health IN ('ok','unhealthy')),
    disabled_operations text[] NOT NULL DEFAULT '{}',
    revision    bigint NOT NULL DEFAULT nextval('capability_state_seq'),
    updated_by  text,
    updated_at  timestamptz NOT NULL DEFAULT now()
);
