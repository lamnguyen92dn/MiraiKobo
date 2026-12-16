use serde::Serialize;

#[derive(Clone, Debug, Serialize)]
pub struct RegistryItem {
    pub r#type: &'static str,
    pub label: &'static str,
    pub category: &'static str,
}

#[derive(Clone, Debug, Serialize)]
pub struct PlatformRegistries {
    pub connection_types: Vec<RegistryItem>,
    pub dataset_types: Vec<RegistryItem>,
    pub field_types: Vec<RegistryItem>,
    pub view_types: Vec<RegistryItem>,
    pub action_types: Vec<RegistryItem>,
    pub notification_channels: Vec<RegistryItem>,
}

pub fn default_registries() -> PlatformRegistries {
    PlatformRegistries {
        connection_types: vec![
            RegistryItem { r#type: "postgresql", label: "PostgreSQL", category: "database" },
            RegistryItem { r#type: "mysql", label: "MySQL", category: "database" },
            RegistryItem { r#type: "rest", label: "REST API", category: "api" },
        ],
        dataset_types: vec![
            RegistryItem { r#type: "internal", label: "Bảng nội bộ", category: "storage" },
            RegistryItem { r#type: "external_table", label: "Bảng CSDL ngoài", category: "external" },
            RegistryItem { r#type: "api", label: "Nguồn API", category: "external" },
        ],
        field_types: vec![
            RegistryItem { r#type: "text", label: "Văn bản", category: "basic" },
            RegistryItem { r#type: "long_text", label: "Văn bản dài", category: "basic" },
            RegistryItem { r#type: "number", label: "Số", category: "basic" },
            RegistryItem { r#type: "currency", label: "Tiền tệ", category: "basic" },
            RegistryItem { r#type: "percent", label: "Phần trăm", category: "basic" },
            RegistryItem { r#type: "boolean", label: "Đúng / Sai", category: "basic" },
            RegistryItem { r#type: "date", label: "Ngày", category: "date" },
            RegistryItem { r#type: "datetime", label: "Ngày giờ", category: "date" },
            RegistryItem { r#type: "single_select", label: "Chọn một", category: "choice" },
            RegistryItem { r#type: "multi_select", label: "Chọn nhiều", category: "choice" },
            RegistryItem { r#type: "user", label: "Người dùng", category: "relation" },
            RegistryItem { r#type: "link_row", label: "Liên kết bảng", category: "relation" },
            RegistryItem { r#type: "lookup", label: "Tra cứu", category: "computed" },
            RegistryItem { r#type: "rollup", label: "Tổng hợp", category: "computed" },
            RegistryItem { r#type: "formula", label: "Công thức", category: "computed" },
        ],
        view_types: vec![
            RegistryItem { r#type: "grid", label: "Lưới", category: "data" },
            RegistryItem { r#type: "gallery", label: "Thẻ", category: "data" },
            RegistryItem { r#type: "kanban", label: "Kanban", category: "workflow" },
            RegistryItem { r#type: "calendar", label: "Lịch", category: "schedule" },
            RegistryItem { r#type: "timeline", label: "Dòng thời gian", category: "schedule" },
            RegistryItem { r#type: "form", label: "Biểu mẫu", category: "input" },
        ],
        // ADR 0004: Tự động hóa không bao giờ phê duyệt hoặc gửi hồ sơ thay người.
        action_types: vec![
            RegistryItem { r#type: "query_rows", label: "Tìm dòng", category: "data" },
            RegistryItem { r#type: "upsert_row", label: "Tạo / sửa dòng nội bộ", category: "data" },
            RegistryItem { r#type: "send_notification", label: "Gửi thông báo", category: "notify" },
            RegistryItem { r#type: "send_email", label: "Gửi email", category: "notify" },
            RegistryItem { r#type: "http_call", label: "Gọi HTTP (máy chủ đã khai báo)", category: "integration" },
            RegistryItem { r#type: "sync_source", label: "Đồng bộ nguồn dữ liệu", category: "data" },
        ],
        notification_channels: vec![
            RegistryItem { r#type: "in_app", label: "Trong ứng dụng", category: "core" },
            RegistryItem { r#type: "email", label: "Email (SMTP)", category: "external" },
            RegistryItem { r#type: "langbot", label: "LangBot (Chat Apps)", category: "pack" },
            RegistryItem { r#type: "webhook", label: "Webhook", category: "external" },
        ],
    }
}
