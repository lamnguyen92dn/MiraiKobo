-- Tệp đính kèm trong khung Trợ lý hành chính (02/11/2026): mọi vai trò được cho trợ lý đọc tệp CHÍNH MÌNH gửi trong hội thoại
-- (module attachments). Nội dung tệp chỉ giữ trong bộ nhớ máy chủ, không có bảng lưu tệp.
INSERT INTO permissions(key, module_id, description) VALUES ('attachments.read', 'attachments', 'Cho trợ lý đọc tệp chính mình đính kèm trong hội thoại')
ON CONFLICT (key) DO NOTHING;
INSERT INTO role_permissions(role, permission_key)
SELECT DISTINCT role, 'attachments.read' FROM role_permissions ON CONFLICT DO NOTHING;
