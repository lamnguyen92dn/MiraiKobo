-- 012: plugin dữ liệu ngoài khai báo được (lịch công tác, công việc…) và quy tắc ràng buộc liên module.
-- Chỉ thêm; không xóa dữ liệu. Thiết kế: docs/thiet_ke_plugin_rang_buoc.md.

-- Định danh nhân viên dùng để đối chiếu với hệ thống ngoài (plugin chọn trường nào khi khai báo).
ALTER TABLE users ADD COLUMN IF NOT EXISTS employee_code text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email text;
UPDATE users SET employee_code = upper(substr(id, 3)) WHERE employee_code IS NULL AND id LIKE 'u\_%';
UPDATE users SET email = username || '@tthc.local' WHERE email IS NULL;

-- Chuẩn dữ liệu do ứng dụng định nghĩa: plugin phải ánh xạ dữ liệu của hệ thống ngoài về đúng chuẩn này.
CREATE TABLE IF NOT EXISTS plugin_data_types (
    code        text PRIMARY KEY,
    name        text NOT NULL,
    description text NOT NULL,
    fields      jsonb NOT NULL,          -- [{key,label,type(string|date|enum|list),required,enum?,identity?}]
    period      jsonb NOT NULL           -- {"start": key, "end": key, "end_fallback"?: key} dùng khi giao với khoảng nghỉ
);

INSERT INTO plugin_data_types(code, name, description, fields, period) VALUES
('lich_cong_tac', 'Lịch công tác', 'Lịch công tác có người tham gia, thời gian và trạng thái.',
 '[{"key":"ma","label":"Mã lịch","type":"string","required":true},
   {"key":"tieu_de","label":"Nội dung công tác","type":"string","required":true},
   {"key":"dia_diem","label":"Địa điểm","type":"string","required":false},
   {"key":"bat_dau","label":"Từ ngày","type":"date","required":true},
   {"key":"ket_thuc","label":"Đến ngày","type":"date","required":true},
   {"key":"trang_thai","label":"Trạng thái","type":"enum","required":false,
    "enum":{"du_kien":"Dự kiến","da_len_lich":"Đã lên lịch","da_duyet":"Đã duyệt","da_huy":"Đã hủy"}},
   {"key":"nguoi_tham_gia","label":"Người tham gia","type":"list","required":true,"identity":true}]',
 '{"start":"bat_dau","end":"ket_thuc"}'),
('cong_viec', 'Công việc', 'Công việc được giao, có mức độ, thời hạn và trạng thái.',
 '[{"key":"ma","label":"Mã công việc","type":"string","required":true},
   {"key":"tieu_de","label":"Tên công việc","type":"string","required":true},
   {"key":"muc_do","label":"Mức độ","type":"enum","required":true,
    "enum":{"thuong_xuyen":"Thường xuyên","dot_xuat":"Đột xuất","quan_trong":"Quan trọng","khan_cap":"Khẩn cấp"}},
   {"key":"bat_dau","label":"Ngày bắt đầu","type":"date","required":false},
   {"key":"han","label":"Hạn hoàn thành","type":"date","required":true},
   {"key":"trang_thai","label":"Trạng thái","type":"enum","required":true,
    "enum":{"chua_bat_dau":"Chưa bắt đầu","dang_thuc_hien":"Đang thực hiện","hoan_thanh":"Hoàn thành","huy":"Hủy"}},
   {"key":"nguoi_duoc_giao","label":"Người được giao","type":"list","required":true,"identity":true}]',
 '{"start":"bat_dau","end":"han","start_fallback":"han"}')
ON CONFLICT (code) DO NOTHING;

-- Plugin: bản đang soạn (definition) + phiên bản đã kích hoạt (plugin_versions) để quay lại.
CREATE TABLE IF NOT EXISTS plugins (
    code            text PRIMARY KEY,
    name            text NOT NULL,
    data_type       text NOT NULL REFERENCES plugin_data_types(code),
    status          text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','disabled')),
    definition      jsonb NOT NULL,          -- bản đang soạn
    active_version  int,                     -- phiên bản đang chạy (NULL khi chưa kích hoạt)
    last_test       jsonb,                   -- kết quả kiểm tra kết nối / chạy thử gần nhất
    updated_by      text REFERENCES users(id),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS plugin_versions (
    code          text NOT NULL REFERENCES plugins(code),
    version       int  NOT NULL,
    definition    jsonb NOT NULL,
    definition_hash text NOT NULL,
    activated_by  text REFERENCES users(id),
    activated_at  timestamptz NOT NULL DEFAULT now(),
    note          text,
    PRIMARY KEY (code, version)
);

-- Vai trò quản trị: khai báo, kiểm tra, kích hoạt plugin (quyết định 01/11/2026: quản trị làm tất cả).
INSERT INTO role_permissions(role, permission_key) VALUES ('admin', 'plugins.manage') ON CONFLICT DO NOTHING;
INSERT INTO permissions(key, module_id, description) VALUES ('plugins.manage', 'core', 'Khai báo, kiểm tra và kích hoạt plugin')
ON CONFLICT (key) DO NOTHING;
UPDATE users SET roles = array_append(roles, 'admin') WHERE username = 'ht.owner' AND NOT ('admin' = ANY(roles));
