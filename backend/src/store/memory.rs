use std::collections::{HashMap, HashSet};
use async_trait::async_trait;
use chrono::{Duration, Utc};
use serde_json::{json, Value};
use tokio::sync::RwLock;
use uuid::Uuid;

use crate::error::{ApiError, ApiResult};
use crate::models::{
    ApprovalItem, AuditEvent, AutomationItem, ChangePasswordInput, CreateApprovalInput,
    CreateAutomationInput, CreateChecklistInput, CreateCommentInput, CreateConnectionInput,
    CreateDatasetInput, CreateDocumentInput, CreateLeaveRequestInput, CreateProjectInput,
    CreateRoomBookingInput, CreateTaskInput, CreateUnitInput, CreateUserInput, CreateWebhookInput,
    CreateWeeklyReportInput, DataConnection, DataSyncRun, Dataset, DatasetField, DatasetRow,
    DecideApprovalInput, DecideLeaveInput, DocumentItem, FeaturePack, KScoreItem,
    KnlEvaluationItem, LangBotChatMessage, LangBotItem, LeaveRequestItem, MenuGroup, MenuItem,
    NotificationItem, OrgUnit, PackActionResult, PackAssignment, PackBotBinding, PackLink,
    ProjectItem, RoomBookingItem, SavePackAssignmentInput, SavePackBotBindingInput, SearchHit,
    SessionInfo, TaskChecklistItem, TaskComment, TaskItem, TrashItem, UpdateKScoreInput,
    UpdateKnlInput, UpdateLangBotInput, UpdateProjectInput, UpdateTaskInput, UpdateUserInput,
    UpsertRowInput, User, UserRecord, WebhookDelivery, WebhookEndpoint, WeeklyReportItem,
};
use crate::store::{
    analyze_user_install_deps, bot_manageable_by_user, bot_visible_to_user,
    collect_active_dependents, collect_installed_dependents, collect_missing_dependencies,
    collect_non_blocked_dependents, collect_policy_prerequisites,
    collect_user_installed_dependents, compute_user_pack_views, format_pack_names, hash_password,
    sanitize_sql_ident, validate_company_policy, verify_password, Store,
};

struct Inner {
    users: HashMap<String, UserRecord>,
    sessions: HashMap<String, SessionInfo>,
    units: Vec<OrgUnit>,
    connections: Vec<DataConnection>,
    sync_runs: Vec<DataSyncRun>,
    datasets: Vec<Dataset>,
    rows: HashMap<String, Vec<DatasetRow>>,
    packs: Vec<FeaturePack>,
    pack_assignments: Vec<PackAssignment>,
    user_pack_installs: HashMap<String, HashSet<String>>,
    tasks: Vec<TaskItem>,
    task_comments: Vec<TaskComment>,
    task_checklists: Vec<TaskChecklistItem>,
    approvals: Vec<ApprovalItem>,
    projects: Vec<ProjectItem>,
    documents: Vec<DocumentItem>,
    weekly_reports: Vec<WeeklyReportItem>,
    k_scores: Vec<KScoreItem>,
    knl_evaluations: Vec<KnlEvaluationItem>,
    automations: Vec<AutomationItem>,
    notifications: Vec<NotificationItem>,
    leave_requests: Vec<LeaveRequestItem>,
    room_bookings: Vec<RoomBookingItem>,
    trash_items: Vec<TrashItem>,
    webhooks: Vec<WebhookEndpoint>,
    webhook_deliveries: Vec<WebhookDelivery>,
    menu: Vec<MenuGroup>,
    audit: Vec<AuditEvent>,
    langbot_bots: Vec<LangBotItem>,
    pack_bot_bindings: Vec<PackBotBinding>,
    langbot_messages: Vec<LangBotChatMessage>,
}

pub struct MemoryStore {
    inner: RwLock<Inner>,
}

impl MemoryStore {
    pub fn seeded() -> Self {
        let now = Utc::now();
        let default_pw = hash_password("miraikobo123");

        let users_list = vec![
            User {
                id: "u-admin".into(),
                username: "quan.tm".into(),
                full_name: "Trần Minh Quân".into(),
                avatar: "TQ".into(),
                title: "Quản trị hệ thống".into(),
                unit_id: "P-CNTT".into(),
                unit_name: "Phòng CNTT".into(),
                roles: vec!["admin".into(), "maker".into(), "approver".into()],
                active: true,
            },
            User {
                id: "u-ld".into(),
                username: "an.nv".into(),
                full_name: "Nguyễn Văn An".into(),
                avatar: "NA".into(),
                title: "Trưởng phòng".into(),
                unit_id: "P-TH".into(),
                unit_name: "Phòng Tổng hợp".into(),
                roles: vec!["manager".into(), "approver".into(), "maker".into()],
                active: true,
            },
            User {
                id: "u-cv".into(),
                username: "ha.pt".into(),
                full_name: "Phạm Thu Hà".into(),
                avatar: "PH".into(),
                title: "Chuyên viên".into(),
                unit_id: "P-TH".into(),
                unit_name: "Phòng Tổng hợp".into(),
                roles: vec!["employee".into()],
                active: true,
            },
            User {
                id: "u-gd".into(),
                username: "bao.tq".into(),
                full_name: "Trần Quốc Bảo".into(),
                avatar: "TB".into(),
                title: "Giám đốc".into(),
                unit_id: "BGD".into(),
                unit_name: "Ban Giám đốc".into(),
                roles: vec!["director".into(), "approver".into()],
                active: true,
            },
        ];

        let mut users = HashMap::new();
        for u in users_list {
            users.insert(
                u.username.clone(),
                UserRecord {
                    user: u,
                    password_hash: default_pw.clone(),
                },
            );
        }

        let pg_endpoint = std::env::var("DATABASE_URL")
            .ok()
            .filter(|v| !v.trim().is_empty())
            .unwrap_or_else(|| "postgresql://miraikobo:miraikobo_dev@127.0.0.1:55432/miraikobo".into());
        let connections = vec![
            DataConnection {
                id: "conn-pg-local".into(),
                name: "CSDL MiraiKobo PostgreSQL 17 (Chỉ đọc)".into(),
                kind: "postgresql".into(),
                host_code: "PG17_READONLY".into(),
                endpoint: pg_endpoint,
                sync_mode: "sync".into(),
                status: "connected".into(),
                tables_synced: 2,
                last_sync_at: Some(now - Duration::minutes(12)),
                created_by: "Trần Minh Quân".into(),
                created_at: now - Duration::days(15),
            },
            DataConnection {
                id: "conn-rest-local".into(),
                name: "MiraiKobo Registries REST API".into(),
                kind: "rest".into(),
                host_code: "MK_REGISTRIES_API".into(),
                endpoint: "http://127.0.0.1:8000/api/registries".into(),
                sync_mode: "sync".into(),
                status: "connected".into(),
                tables_synced: 1,
                last_sync_at: Some(now - Duration::minutes(5)),
                created_by: "Trần Minh Quân".into(),
                created_at: now - Duration::days(4),
            },
        ];

        let ds_tasks_id = "ds-cong-viec".to_string();
        let ds_tickets_id = "ds-phieu-ho-tro".to_string();
        let datasets = vec![
            Dataset {
                id: ds_tasks_id.clone(),
                code: "cong_viec".into(),
                name: "Bảng Công việc".into(),
                kind: "internal".into(),
                unit_id: "P-TH".into(),
                pack_code: Some("giao_viec".into()),
                fields: vec![
                    DatasetField { key: "ma".into(), label: "Mã việc".into(), field_type: "text".into(), required: true, read_only: false },
                    DatasetField { key: "tieu_de".into(), label: "Nội dung công việc".into(), field_type: "text".into(), required: true, read_only: false },
                    DatasetField { key: "nguoi_lam".into(), label: "Người thực hiện".into(), field_type: "user".into(), required: true, read_only: false },
                    DatasetField { key: "han".into(), label: "Hạn hoàn thành".into(), field_type: "date".into(), required: true, read_only: false },
                    DatasetField { key: "trang_thai".into(), label: "Trạng thái".into(), field_type: "single_select".into(), required: false, read_only: false },
                ],
                row_count: 2,
                created_by: "Nguyễn Văn An".into(),
                updated_at: now - Duration::hours(2),
            },
            Dataset {
                id: ds_tickets_id.clone(),
                code: "phieu_ho_tro".into(),
                name: "Phiếu hỗ trợ CNTT".into(),
                kind: "api".into(),
                unit_id: "P-CNTT".into(),
                pack_code: None,
                fields: vec![
                    DatasetField { key: "ma_phieu".into(), label: "Mã phiếu".into(), field_type: "text".into(), required: true, read_only: true },
                    DatasetField { key: "tieu_de".into(), label: "Tiêu đề".into(), field_type: "text".into(), required: true, read_only: true },
                    DatasetField { key: "muc_do".into(), label: "Mức độ".into(), field_type: "single_select".into(), required: false, read_only: true },
                    DatasetField { key: "qua_han".into(), label: "Quá hạn".into(), field_type: "formula".into(), required: false, read_only: true },
                ],
                row_count: 2,
                created_by: "Trần Minh Quân".into(),
                updated_at: now - Duration::minutes(20),
            },
        ];

        let mut rows = HashMap::new();
        rows.insert(
            ds_tasks_id.clone(),
            vec![
                DatasetRow {
                    id: "r-1".into(),
                    dataset_id: ds_tasks_id.clone(),
                    unit_id: "P-TH".into(),
                    data: json!({ "ma": "CV-2026-101", "tieu_de": "Tổng hợp kế hoạch quý IV", "nguoi_lam": "Phạm Thu Hà", "han": "2026-12-20", "trang_thai": "Đang làm" }),
                    created_by: "Nguyễn Văn An".into(),
                    created_at: now - Duration::days(2),
                    updated_at: now - Duration::hours(3),
                },
                DatasetRow {
                    id: "r-2".into(),
                    dataset_id: ds_tasks_id.clone(),
                    unit_id: "P-TH".into(),
                    data: json!({ "ma": "CV-2026-102", "tieu_de": "Rà soát quy trình cấp quyền VPN", "nguoi_lam": "Lê Minh Tâm", "han": "2026-12-18", "trang_thai": "Chờ duyệt" }),
                    created_by: "Nguyễn Văn An".into(),
                    created_at: now - Duration::days(1),
                    updated_at: now - Duration::hours(1),
                },
            ],
        );
        rows.insert(
            ds_tickets_id.clone(),
            vec![
                DatasetRow {
                    id: "r-3".into(),
                    dataset_id: ds_tickets_id.clone(),
                    unit_id: "P-CNTT".into(),
                    data: json!({ "ma_phieu": "SD-4401", "tieu_de": "Mở cổng kết nối ERP", "muc_do": "Cao", "qua_han": false }),
                    created_by: "ServiceDesk Sync".into(),
                    created_at: now - Duration::hours(5),
                    updated_at: now - Duration::minutes(20),
                },
                DatasetRow {
                    id: "r-4".into(),
                    dataset_id: ds_tickets_id.clone(),
                    unit_id: "P-CNTT".into(),
                    data: json!({ "ma_phieu": "SD-4402", "tieu_de": "Khắc phục chứng thư nội bộ", "muc_do": "Khẩn cấp", "qua_han": true }),
                    created_by: "ServiceDesk Sync".into(),
                    created_at: now - Duration::days(3),
                    updated_at: now - Duration::minutes(20),
                },
            ],
        );

        let link = |code: &str, note: &str| PackLink {
            code: code.into(),
            note: note.into(),
        };

        let mk_pack = |code: &str,
                       name: &str,
                       category: &str,
                       version: &str,
                       publisher: &str,
                       status: &str,
                       installed: bool,
                       enabled: bool,
                       units_count: i32,
                       screens: Vec<&str>,
                       summary: &str,
                       integration_url: Option<&str>,
                       open_screen: Option<&str>,
                       standalone: bool,
                       requires: Vec<&str>,
                       enhances: Vec<PackLink>,
                       company_policy: &str,
                       updated_at| FeaturePack {
            code: code.into(),
            name: name.into(),
            category: category.into(),
            version: version.into(),
            publisher: publisher.into(),
            status: status.into(),
            installed,
            enabled,
            units_count,
            screens: screens.into_iter().map(String::from).collect(),
            summary: summary.into(),
            integration_url: integration_url.map(String::from),
            open_screen: open_screen.map(String::from),
            standalone,
            requires: requires.into_iter().map(String::from).collect(),
            enhances,
            company_policy: company_policy.into(),
            user_installed: false,
            effective_available: false,
            install_source: "none".into(),
            unit_level: "use".into(),
            updated_at,
        };

        let packs = vec![
            // --- Dữ liệu & Tự động hóa (tách độc lập, đưa toàn bộ vào Kho tính năng) ---
            mk_pack(
                "nguon_du_lieu",
                "Kết nối Nguồn dữ liệu",
                "Dữ liệu & Tự động hóa",
                "1.2.0",
                "Phòng CNTT",
                "active",
                true,
                true,
                6,
                vec!["Main", "ApiSource"],
                "Kết nối PostgreSQL và REST API ngoài, kiểm tra kết nối, duyệt schema và đồng bộ bảng dữ liệu thực tế.",
                None,
                Some("Main"),
                true,
                vec![],
                vec![
                    link("bang_du_lieu", "Đồng bộ bảng từ PostgreSQL / REST API thẳng vào Bảng dữ liệu động"),
                    link("tu_dong_hoa", "Kích hoạt luồng tự động hóa khi dữ liệu nguồn đồng bộ xong"),
                ],
                "preinstalled",
                now - Duration::days(2),
            ),
            mk_pack(
                "bang_du_lieu",
                "Bảng dữ liệu động",
                "Dữ liệu & Tự động hóa",
                "1.4.0",
                "Phòng CNTT",
                "active",
                true,
                true,
                14,
                vec!["Tables", "Fields", "Views"],
                "Tạo bảng dữ liệu trực tiếp trên PostgreSQL (schema kobo_data), tùy chỉnh cột, chế độ xem và nhập liệu tức thì.",
                None,
                Some("Tables"),
                true,
                vec![],
                vec![
                    link("nguon_du_lieu", "Nạp dữ liệu tự động từ Nguồn dữ liệu đã kết nối"),
                    link("thung_rac", "Chuyển bản ghi xóa mềm vào Thùng rác để khôi phục an toàn"),
                ],
                "preinstalled",
                now - Duration::days(2),
            ),
            mk_pack(
                "nhap_xuat",
                "Nhập & Xuất dữ liệu",
                "Dữ liệu & Tự động hóa",
                "1.1.0",
                "Phòng CNTT",
                "active",
                true,
                true,
                8,
                vec!["ImportExport"],
                "Nhập dữ liệu hàng loạt từ CSV/JSON và xuất báo cáo bảng dữ liệu ra tệp phục vụ đối soát.",
                None,
                Some("ImportExport"),
                false,
                vec!["bang_du_lieu"],
                vec![
                    link("nguon_du_lieu", "Đối soát tệp xuất với dữ liệu đồng bộ từ hệ thống ngoài"),
                ],
                "self_service",
                now - Duration::days(2),
            ),
            mk_pack(
                "tu_dong_hoa",
                "Tự động hóa quy trình",
                "Dữ liệu & Tự động hóa",
                "1.2.0",
                "Phòng CNTT",
                "active",
                true,
                true,
                5,
                vec!["Automations"],
                "Thiết lập luồng kích hoạt theo lịch Cron hoặc sự kiện nghiệp vụ để gửi thông báo và gọi HTTP/LangBot tự động.",
                None,
                Some("Automations"),
                true,
                vec![],
                vec![
                    link("bang_du_lieu", "Tự động kích hoạt khi dữ liệu trong bảng thay đổi"),
                    link("langbot", "Đẩy cảnh báo tự động tới Telegram, Slack, Lark qua LangBot"),
                    link("nhap_xuat_webhook", "Phát sự kiện chuẩn sang hệ thống tích hợp qua Webhook"),
                ],
                "self_service",
                now - Duration::days(1),
            ),
            mk_pack(
                "nhap_xuat_webhook",
                "Webhook & Đồng bộ sự kiện",
                "Dữ liệu & Tự động hóa",
                "1.1.0",
                "Phòng CNTT",
                "active",
                true,
                true,
                5,
                vec!["Webhooks"],
                "Đăng ký endpoint Standard Webhooks, gửi thử sự kiện thực và theo dõi lịch sử phản hồi HTTP.",
                None,
                Some("Webhooks"),
                true,
                vec![],
                vec![
                    link("tu_dong_hoa", "Nhận sự kiện từ các luồng Tự động hóa"),
                ],
                "self_service",
                now - Duration::days(2),
            ),
            mk_pack(
                "thung_rac",
                "Thùng rác & Khôi phục",
                "Dữ liệu & Tự động hóa",
                "1.0.0",
                "Phòng CNTT",
                "active",
                true,
                true,
                14,
                vec!["Trash"],
                "Lưu giữ các bản ghi công việc, tài liệu và dòng dữ liệu đã xóa mềm để kiểm tra và khôi phục an toàn.",
                None,
                Some("Trash"),
                false,
                vec!["bang_du_lieu"],
                vec![
                    link("giao_viec", "Khôi phục công việc đã xóa nhầm"),
                ],
                "preinstalled",
                now - Duration::days(3),
            ),
            // --- Công việc ---
            mk_pack(
                "giao_viec",
                "Tạo & Quản lý công việc",
                "Công việc",
                "1.1.0",
                "Gói nghiệp vụ",
                "active",
                true,
                true,
                14,
                vec!["GvInterface", "GvData", "GvTaskForm", "GvAdmin"],
                "Tạo việc, giao việc, theo dõi tiến độ và tình trạng thời hạn. Chạy độc lập hoàn chỉnh và làm nền cho các tính năng báo cáo, nhắc hạn, dự án.",
                None,
                Some("GvInterface"),
                true,
                vec![],
                vec![],
                "preinstalled",
                now - Duration::days(3),
            ),
            mk_pack(
                "phe_duyet_viec",
                "Phê duyệt & Quy trình việc",
                "Công việc",
                "1.0.2",
                "Gói nghiệp vụ",
                "active",
                true,
                true,
                12,
                vec!["GvApprovals", "GvWorkflow", "GvProcesses"],
                "Luồng đề xuất việc, điều chỉnh, xin gia hạn, duyệt hoàn thành và hàng chờ hồ sơ cần lãnh đạo duyệt.",
                None,
                Some("GvApprovals"),
                false,
                vec!["giao_viec"],
                vec![],
                "preinstalled",
                now - Duration::days(4),
            ),
            mk_pack(
                "du_an",
                "Quản lý Dự án",
                "Công việc",
                "1.2.0",
                "Gói nghiệp vụ",
                "active",
                true,
                true,
                8,
                vec!["GvProjects", "GvProjectFlow"],
                "Đề nghị dự án, phê duyệt chủ trương, theo dõi mốc tiến độ và gắn công việc chi tiết vào dự án.",
                None,
                Some("GvProjects"),
                false,
                vec!["giao_viec"],
                vec![],
                "preinstalled",
                now - Duration::days(6),
            ),
            mk_pack(
                "nhac_han",
                "Nhắc hạn tự động",
                "Công việc",
                "1.0.1",
                "Gói nghiệp vụ",
                "available",
                false,
                false,
                0,
                vec!["GvAutomation"],
                "Tự động cảnh báo việc sắp hết thời lượng và quá hạn theo giờ nhắc riêng của từng đơn vị.",
                None,
                Some("GvAutomation"),
                false,
                vec!["giao_viec"],
                vec![
                    link("du_an", "Nhắc cả hạn công việc chi tiết thuộc dự án"),
                    link("langbot", "Đẩy thông báo nhắc hạn trực tiếp tới Telegram, Slack, Lark"),
                ],
                "self_service",
                now - Duration::days(5),
            ),
            mk_pack(
                "hoi_to",
                "Khai báo Hồi tố",
                "Công việc",
                "1.1.0",
                "Gói nghiệp vụ",
                "available",
                false,
                false,
                0,
                vec!["GvTaskForm"],
                "Khai báo bổ sung công việc đã thực hiện trong quá khứ và đưa qua luồng phê duyệt trước khi ghi nhận hoàn thành.",
                None,
                Some("GvTaskForm"),
                false,
                vec!["giao_viec", "phe_duyet_viec"],
                vec![],
                "blocked",
                now - Duration::days(2),
            ),
            // --- Báo cáo & Đánh giá ---
            mk_pack(
                "bao_cao_tuan",
                "Báo cáo tuần",
                "Báo cáo & Đánh giá",
                "1.0.0",
                "Gói nghiệp vụ",
                "available",
                false,
                false,
                0,
                vec!["GvReportK"],
                "Chuyên viên nộp báo cáo tiến độ hằng tuần theo từng công việc, lãnh đạo rà soát và theo dõi danh sách chưa nộp.",
                None,
                Some("GvReportK"),
                false,
                vec!["giao_viec"],
                vec![link("du_an", "Tổng hợp báo cáo tuần gom theo từng dự án")],
                "self_service",
                now - Duration::days(7),
            ),
            mk_pack(
                "diem_k",
                "Đánh giá Điểm K tháng",
                "Báo cáo & Đánh giá",
                "1.0.0",
                "Gói nghiệp vụ",
                "available",
                false,
                false,
                0,
                vec!["GvReportK"],
                "Mở kỳ đánh giá tháng, lập hồ sơ điểm K theo tiêu chí hoàn thành công việc, xét duyệt và đóng kỳ.",
                None,
                Some("GvReportK"),
                false,
                vec!["giao_viec"],
                vec![link("bao_cao_tuan", "Tự đối chiếu tỷ lệ nộp báo cáo tuần khi chấm điểm K")],
                "self_service",
                now - Duration::days(7),
            ),
            mk_pack(
                "bao_cao_tong_hop",
                "Báo cáo tổng hợp",
                "Báo cáo & Đánh giá",
                "1.0.0",
                "Gói nghiệp vụ",
                "available",
                false,
                false,
                0,
                vec!["GvReports"],
                "Hệ thống báo cáo kết quả công việc và bảng tổng hợp đơn vị cho Ban Giám đốc; tự mở rộng biểu đồ theo các tính năng đang bật.",
                None,
                Some("GvReports"),
                false,
                vec!["giao_viec"],
                vec![
                    link("du_an", "Thêm báo cáo tiến độ dự án"),
                    link("diem_k", "Thêm báo cáo Điểm K theo đơn vị"),
                    link("knl", "Thêm báo cáo phân bổ Khung năng lực & hệ số Pi"),
                    link("bao_cao_tuan", "Thêm chỉ số tỷ lệ nộp báo cáo tuần"),
                ],
                "self_service",
                now - Duration::days(3),
            ),
            // --- Nhân sự & Tri thức ---
            mk_pack(
                "knl",
                "Khung năng lực (KNL)",
                "Nhân sự & Tri thức",
                "1.0.0",
                "Phòng Tổng hợp",
                "active",
                true,
                true,
                6,
                vec!["GvEvaluation"],
                "Quản lý danh mục năng lực, mở kỳ đánh giá và duyệt phiếu KNL cá nhân. Chạy độc lập hoàn chỉnh và tự liên kết khi có gói Công việc hoặc Dự án.",
                None,
                Some("GvEvaluation"),
                true,
                vec![],
                vec![
                    link("giao_viec", "Bật ma trận phân bổ KNL trong biểu mẫu và chi tiết công việc"),
                    link("du_an", "Bật phân bổ KNL trong hồ sơ Đề nghị dự án"),
                ],
                "self_service",
                now - Duration::days(8),
            ),
            mk_pack(
                "tai_lieu",
                "Kho tài liệu đơn vị",
                "Nhân sự & Tri thức",
                "1.3.0",
                "Văn phòng",
                "active",
                true,
                true,
                11,
                vec!["GvDocuments"],
                "Lưu trữ thư mục dạng cây, phân quyền văn bản và quản lý kỳ rà soát tài liệu. Chạy độc lập hoặc tự gắn thẻ tài liệu vào công việc và dự án.",
                None,
                Some("GvDocuments"),
                true,
                vec![],
                vec![
                    link("giao_viec", "Thêm thẻ Tài liệu đính kèm trong Chi tiết công việc"),
                    link("du_an", "Thêm thẻ Tài liệu dự án trong Chi tiết dự án"),
                ],
                "preinstalled",
                now - Duration::days(9),
            ),
            // --- Tích hợp & Bot ---
            mk_pack(
                "langbot",
                "LangBot",
                "Tích hợp & Bot",
                "4.12.3",
                "LangBot Open Source",
                "active",
                true,
                true,
                5,
                vec!["LangBot"],
                "Quản lý và trò chuyện trực tiếp với Bot Công ty, Bot Đơn vị và Bot Cá nhân ngay trong MiraiKobo; gắn kết Bot vào mọi tính năng nghiệp vụ.",
                None,
                Some("LangBot"),
                true,
                vec![],
                vec![
                    link("giao_viec", "Tra cứu, tóm tắt tiến độ và gợi ý xử lý công việc theo ngữ cảnh"),
                    link("bang_du_lieu", "Hỏi đáp và phân tích trực tiếp bảng dữ liệu động"),
                    link("nhac_han", "Chuyển tiếp cảnh báo nhắc hạn qua kênh chat nội bộ"),
                ],
                "preinstalled",
                now,
            ),
            // --- Hành chính nội bộ ---
            mk_pack(
                "nghi_phep",
                "Quản lý Nghỉ phép",
                "Hành chính nội bộ",
                "2.3.0",
                "Phòng Tổng hợp",
                "active",
                true,
                true,
                14,
                vec!["LeaveRequests"],
                "Đăng ký nghỉ phép, kiểm tra quỹ phép năm và phê duyệt nhiều cấp.",
                None,
                Some("LeaveRequests"),
                true,
                vec![],
                vec![],
                "preinstalled",
                now - Duration::days(11),
            ),
            mk_pack(
                "phong_hop",
                "Đặt phòng họp",
                "Hành chính nội bộ",
                "1.2.0",
                "Văn phòng",
                "available",
                false,
                false,
                0,
                vec!["MeetingRooms"],
                "Tra cứu phòng họp trống, đặt và hủy lịch họp theo đơn vị, chống đặt trùng khung giờ.",
                None,
                Some("MeetingRooms"),
                true,
                vec![],
                vec![],
                "self_service",
                now - Duration::days(12),
            ),
        ];

        // Ensure EVERY feature pack in the Feature Store supports optional LangBot integration
        let mut packs = packs;
        for p in &mut packs {
            if p.code != "langbot" && !p.enhances.iter().any(|e| e.code == "langbot") {
                let note = match p.code.as_str() {
                    "nguon_du_lieu" => "Gắn Bot để hỗ trợ kiểm tra schema, truy vấn và tóm tắt đồng bộ nguồn dữ liệu",
                    "bang_du_lieu" => "Gắn Bot để hỏi đáp, lọc và phân tích dữ liệu bảng ngay trong màn hình",
                    "nhap_xuat" => "Gắn Bot để kiểm tra lỗi định dạng và tóm tắt dữ liệu trước khi nhập/xuất",
                    "nhap_xuat_webhook" => "Gắn Bot để kiểm tra payload sự kiện và phân tích lỗi Webhook",
                    "thung_rac" => "Gắn Bot để rà soát nhanh bản ghi cần khôi phục theo ngữ cảnh",
                    "giao_viec" => "Gắn Bot Công ty/Đơn vị/Cá nhân để tóm tắt, tra cứu và đề xuất kế hoạch công việc",
                    "phe_duyet_viec" => "Gắn Bot hỗ trợ tóm tắt hồ sơ trình duyệt và kiểm tra tính đầy đủ",
                    "du_an" => "Gắn Bot theo dõi rủi ro, tóm tắt tiến độ mốc dự án theo thời gian thực",
                    "hoi_to" => "Gắn Bot hỗ trợ rà soát lý do và hồ sơ khai báo hồi tố",
                    "bao_cao_tuan" => "Gắn Bot tổng hợp nhanh báo cáo tuần từ các công việc đã xử lý",
                    "diem_k" => "Gắn Bot đối chiếu chỉ số hoàn thành khi lập hồ sơ Điểm K tháng",
                    "bao_cao_tong_hop" => "Gắn Bot phân tích xu hướng và soạn nhận xét tổng hợp cho Ban Giám đốc",
                    "knl" => "Gắn Bot gợi ý đánh giá năng lực và đối chiếu khung KNL",
                    "tai_lieu" => "Gắn Bot hỏi đáp nội dung và tóm tắt văn bản trong kho tài liệu",
                    "nghi_phep" => "Gắn Bot tra cứu quỹ phép và hỗ trợ soạn đơn nghỉ phép",
                    "phong_hop" => "Gắn Bot gợi ý khung giờ và phòng họp phù hợp cho đơn vị",
                    _ => "Kết nối trực tiếp với Bot LangBot của Công ty, Đơn vị hoặc Cá nhân",
                };
                p.enhances.push(PackLink {
                    code: "langbot".into(),
                    note: note.into(),
                });
            }
        }

        let tasks = vec![
            TaskItem {
                id: "t-1".into(),
                code: "CV-2026-101".into(),
                title: "Tổng hợp báo cáo thực hiện quý IV toàn công ty".into(),
                description: "Thu thập báo cáo từ 5 phòng ban, chuẩn hóa số liệu và trình Ban Giám đốc trước ngày 20/12.".into(),
                assignee_name: "Phạm Thu Hà".into(),
                unit_name: "Phòng Tổng hợp".into(),
                priority: "high".into(),
                status: "in_progress".into(),
                due_date: "2026-12-20".into(),
                progress: 65,
                project_id: Some("pr-2".into()),
                project_name: Some("Chuẩn hóa năng lực & đánh giá KNL 2026".into()),
                created_by: "Nguyễn Văn An".into(),
                updated_at: now - Duration::hours(2),
            },
            TaskItem {
                id: "t-2".into(),
                code: "CV-2026-102".into(),
                title: "Triển khai cổng đồng bộ CSDL PostgreSQL sang MiraiKobo".into(),
                description: "Thiết lập kết nối chỉ đọc, đọc schema tự động và kiểm thử đồng bộ định kỳ.".into(),
                assignee_name: "Trần Minh Quân".into(),
                unit_name: "Phòng CNTT".into(),
                priority: "urgent".into(),
                status: "review".into(),
                due_date: "2026-12-18".into(),
                progress: 90,
                project_id: Some("pr-1".into()),
                project_name: Some("Nền tảng dữ liệu MiraiKobo".into()),
                created_by: "Trần Quốc Bảo".into(),
                updated_at: now - Duration::hours(1),
            },
            TaskItem {
                id: "t-3".into(),
                code: "CV-2026-103".into(),
                title: "Kiểm thử tích hợp gói LangBot trên kênh chat nội bộ".into(),
                description: "Kiểm tra gửi cảnh báo nhắc hạn và tra cứu công việc qua LangBot CLI lbctl.".into(),
                assignee_name: "Lê Minh Tâm".into(),
                unit_name: "Phòng CNTT".into(),
                priority: "medium".into(),
                status: "todo".into(),
                due_date: "2026-12-24".into(),
                progress: 15,
                project_id: Some("pr-1".into()),
                project_name: Some("Nền tảng dữ liệu MiraiKobo".into()),
                created_by: "Trần Minh Quân".into(),
                updated_at: now - Duration::minutes(30),
            },
            TaskItem {
                id: "t-4".into(),
                code: "CV-2026-104".into(),
                title: "Rà soát quy chế chi tiêu nội bộ năm 2026".into(),
                description: "Đối soát định mức công tác phí và quy trình phê duyệt điện tử.".into(),
                assignee_name: "Đỗ Văn Long".into(),
                unit_name: "Phòng Tổng hợp".into(),
                priority: "high".into(),
                status: "in_progress".into(),
                due_date: "2026-12-10".into(),
                progress: 70,
                project_id: None,
                project_name: None,
                created_by: "Nguyễn Văn An".into(),
                updated_at: now - Duration::hours(5),
            },
            TaskItem {
                id: "t-5".into(),
                code: "CV-2026-105".into(),
                title: "Hoàn thiện bộ tiêu chí đánh giá KNL kỳ 2/2026".into(),
                description: "Chốt thang điểm năng lực 5 bậc và hệ số PI cho toàn công ty.".into(),
                assignee_name: "Phạm Thu Hà".into(),
                unit_name: "Phòng Tổng hợp".into(),
                priority: "medium".into(),
                status: "done".into(),
                due_date: "2026-12-05".into(),
                progress: 100,
                project_id: Some("pr-2".into()),
                project_name: Some("Chuẩn hóa năng lực & đánh giá KNL 2026".into()),
                created_by: "Nguyễn Văn An".into(),
                updated_at: now - Duration::days(1),
            },
            TaskItem {
                id: "t-6".into(),
                code: "CV-2026-106".into(),
                title: "Kiểm kê tài sản CNTT định kỳ cuối năm".into(),
                description: "Hoàn tất kiểm kê máy chủ, thiết bị mạng và máy trạm tại trụ sở chính.".into(),
                assignee_name: "Lê Minh Tâm".into(),
                unit_name: "Phòng CNTT".into(),
                priority: "low".into(),
                status: "done".into(),
                due_date: "2026-12-08".into(),
                progress: 100,
                project_id: Some("pr-1".into()),
                project_name: Some("Nền tảng dữ liệu MiraiKobo".into()),
                created_by: "Trần Minh Quân".into(),
                updated_at: now - Duration::days(2),
            },
        ];

        let approvals = vec![
            ApprovalItem {
                id: "ap-1".into(),
                code: "HS-2026-081".into(),
                kind: "Đề xuất công việc".into(),
                title: "Đề xuất tích hợp LangBot v4.0.0 gửi cảnh báo nhắc hạn".into(),
                requester_name: "Trần Minh Quân".into(),
                unit_name: "Phòng CNTT".into(),
                status: "pending".into(),
                payload: json!({ "assignee_name": "Lê Minh Tâm", "due_date": "2026-12-29", "priority": "high" }),
                submitted_at: now - Duration::hours(3),
                decided_by: None,
                decision_note: None,
                decided_at: None,
            },
            ApprovalItem {
                id: "ap-2".into(),
                code: "HS-2026-082".into(),
                kind: "Hoàn thành công việc".into(),
                title: "Nghiệm thu CV-2026-102 · Đồng bộ CSDL HRM".into(),
                requester_name: "Phạm Thu Hà".into(),
                unit_name: "Phòng Tổng hợp".into(),
                status: "pending".into(),
                payload: json!({ "task_code": "CV-2026-102" }),
                submitted_at: now - Duration::hours(1),
                decided_by: None,
                decision_note: None,
                decided_at: None,
            },
            ApprovalItem {
                id: "ap-3".into(),
                code: "HS-2026-083".into(),
                kind: "Gia hạn công việc".into(),
                title: "Xin gia hạn CV-2026-104 tới 2026-12-22 do chờ số liệu kế toán".into(),
                requester_name: "Đỗ Văn Long".into(),
                unit_name: "Phòng Tổng hợp".into(),
                status: "pending".into(),
                payload: json!({ "task_code": "CV-2026-104", "new_due_date": "2026-12-22" }),
                submitted_at: now - Duration::minutes(45),
                decided_by: None,
                decision_note: None,
                decided_at: None,
            },
        ];

        let units = vec![
            OrgUnit { id: "CTD".into(), code: "CTD".into(), name: "Toàn công ty".into(), parent_id: None, head_name: "Trần Quốc Bảo".into() },
            OrgUnit { id: "BGD".into(), code: "CTD.BGD".into(), name: "Ban Giám đốc".into(), parent_id: Some("CTD".into()), head_name: "Trần Quốc Bảo".into() },
            OrgUnit { id: "P-TH".into(), code: "CTD.PTH".into(), name: "Phòng Tổng hợp".into(), parent_id: Some("CTD".into()), head_name: "Nguyễn Văn An".into() },
            OrgUnit { id: "P-CNTT".into(), code: "CTD.CNTT".into(), name: "Phòng CNTT".into(), parent_id: Some("CTD".into()), head_name: "Trần Minh Quân".into() },
            OrgUnit { id: "P-PTPM".into(), code: "CTD.PTPM".into(), name: "Phòng PTPM".into(), parent_id: Some("CTD".into()), head_name: "Lê Thị Hoa".into() },
            OrgUnit { id: "P-KT".into(), code: "CTD.PKT".into(), name: "Phòng Kỹ thuật".into(), parent_id: Some("CTD".into()), head_name: "Phạm Đức Cường".into() },
        ];

        let default_perms = json!({
            "employee": ["view", "create"],
            "approver": ["view", "approve"],
            "manager": ["view", "create", "approve", "configure"]
        });
        let pack_assignments = vec![
            PackAssignment { pack_code: "giao_viec".into(), unit_id: "CTD".into(), level: "use".into(), permissions: default_perms.clone(), updated_by: "system".into(), updated_at: now },
            PackAssignment { pack_code: "giao_viec".into(), unit_id: "P-TH".into(), level: "manage".into(), permissions: default_perms.clone(), updated_by: "system".into(), updated_at: now },
            PackAssignment { pack_code: "phe_duyet_viec".into(), unit_id: "CTD".into(), level: "use".into(), permissions: default_perms.clone(), updated_by: "system".into(), updated_at: now },
            PackAssignment { pack_code: "du_an".into(), unit_id: "CTD".into(), level: "use".into(), permissions: default_perms.clone(), updated_by: "system".into(), updated_at: now },
            PackAssignment { pack_code: "du_an".into(), unit_id: "P-PTPM".into(), level: "manage".into(), permissions: default_perms.clone(), updated_by: "system".into(), updated_at: now },
            PackAssignment { pack_code: "knl".into(), unit_id: "P-TH".into(), level: "manage".into(), permissions: default_perms.clone(), updated_by: "system".into(), updated_at: now },
            PackAssignment { pack_code: "tai_lieu".into(), unit_id: "CTD".into(), level: "use".into(), permissions: default_perms, updated_by: "system".into(), updated_at: now },
        ];

        let projects = vec![
            ProjectItem {
                id: "pr-1".into(),
                code: "DA-07".into(),
                name: "Nền tảng dữ liệu MiraiKobo".into(),
                lead_name: "Trần Minh Quân".into(),
                unit_id: "P-CNTT".into(),
                unit_name: "Phòng CNTT".into(),
                status: "in_progress".into(),
                health: "on_track".into(),
                start_date: "2026-07-01".into(),
                end_date: "2026-12-31".into(),
                progress: 78,
                tasks_done: 7,
                tasks_total: 9,
                weekly_trend: vec![12, 20, 28, 35, 44, 52, 60, 66, 72, 78],
                created_by: "Trần Quốc Bảo".into(),
                updated_at: now - Duration::hours(2),
            },
            ProjectItem {
                id: "pr-2".into(),
                code: "DA-09".into(),
                name: "Chuẩn hóa năng lực & đánh giá KNL 2026".into(),
                lead_name: "Nguyễn Văn An".into(),
                unit_id: "P-TH".into(),
                unit_name: "Phòng Tổng hợp".into(),
                status: "in_progress".into(),
                health: "at_risk".into(),
                start_date: "2026-08-15".into(),
                end_date: "2026-12-25".into(),
                progress: 64,
                tasks_done: 4,
                tasks_total: 6,
                weekly_trend: vec![8, 14, 22, 29, 36, 42, 48, 54, 59, 64],
                created_by: "Trần Quốc Bảo".into(),
                updated_at: now - Duration::hours(5),
            },
        ];

        let documents = vec![
            DocumentItem {
                id: "doc-1".into(),
                folder: "Quy chế & Quy trình".into(),
                code: "TL-2026-001".into(),
                title: "Quy chế giao việc và tính Điểm K tháng năm 2026".into(),
                file_name: "Quy_che_Giao_viec_K_2026.pdf".into(),
                mime_type: "application/pdf".into(),
                size_bytes: 482_120,
                unit_id: "P-TH".into(),
                unit_name: "Phòng Tổng hợp".into(),
                linked_task_code: Some("CV-2026-101".into()),
                linked_project_code: Some("DA-09".into()),
                storage_path: None,
                uploaded_by: "Nguyễn Văn An".into(),
                updated_at: now - Duration::days(3),
            },
            DocumentItem {
                id: "doc-2".into(),
                folder: "Kiến trúc kỹ thuật".into(),
                code: "TL-2026-002".into(),
                title: "Tài liệu kết nối CSDL HRM chỉ đọc sang MiraiKobo".into(),
                file_name: "Kien_truc_dong_bo_HRM.md".into(),
                mime_type: "text/markdown".into(),
                size_bytes: 18_420,
                unit_id: "P-CNTT".into(),
                unit_name: "Phòng CNTT".into(),
                linked_task_code: Some("CV-2026-102".into()),
                linked_project_code: Some("DA-07".into()),
                storage_path: None,
                uploaded_by: "Trần Minh Quân".into(),
                updated_at: now - Duration::days(1),
            },
        ];

        let weekly_reports = vec![
            WeeklyReportItem {
                id: "wr-1".into(),
                week_label: "Tuần 50 (07/12 – 13/12)".into(),
                task_code: "CV-2026-101".into(),
                task_title: "Tổng hợp báo cáo thực hiện quý IV toàn công ty".into(),
                author_name: "Phạm Thu Hà".into(),
                unit_id: "P-TH".into(),
                unit_name: "Phòng Tổng hợp".into(),
                progress: 65,
                summary: "Đã tổng hợp 4/5 phòng ban, đang chờ đối soát số liệu cuối của Phòng Kỹ thuật.".into(),
                blockers: "Phòng Kỹ thuật nộp số liệu chậm 1 ngày.".into(),
                status: "submitted".into(),
                reviewed_by: None,
                submitted_at: now - Duration::hours(6),
            },
            WeeklyReportItem {
                id: "wr-2".into(),
                week_label: "Tuần 50 (07/12 – 13/12)".into(),
                task_code: "CV-2026-102".into(),
                task_title: "Triển khai cổng đồng bộ CSDL HRM sang MiraiKobo".into(),
                author_name: "Trần Minh Quân".into(),
                unit_id: "P-CNTT".into(),
                unit_name: "Phòng CNTT".into(),
                progress: 90,
                summary: "Hoàn tất migration PostgreSQL 17 và kiểm thử kết nối chỉ đọc HRM.".into(),
                blockers: "".into(),
                status: "reviewed".into(),
                reviewed_by: Some("Trần Quốc Bảo".into()),
                submitted_at: now - Duration::days(1),
            },
        ];

        let k_scores = vec![
            KScoreItem { id: "ks-1".into(), period: "12/2026".into(), employee_name: "Phạm Thu Hà".into(), unit_id: "P-TH".into(), unit_name: "Phòng Tổng hợp".into(), tasks_completed: 12, on_time_rate: 92.0, score: 1.08, grade: "A".into(), status: "pending".into(), approved_by: None, updated_at: now - Duration::hours(4) },
            KScoreItem { id: "ks-2".into(), period: "12/2026".into(), employee_name: "Đỗ Văn Long".into(), unit_id: "P-TH".into(), unit_name: "Phòng Tổng hợp".into(), tasks_completed: 10, on_time_rate: 90.0, score: 1.02, grade: "A".into(), status: "pending".into(), approved_by: None, updated_at: now - Duration::hours(4) },
            KScoreItem { id: "ks-3".into(), period: "12/2026".into(), employee_name: "Lê Minh Tâm".into(), unit_id: "P-CNTT".into(), unit_name: "Phòng CNTT".into(), tasks_completed: 9, on_time_rate: 100.0, score: 1.12, grade: "A+".into(), status: "approved".into(), approved_by: Some("Trần Minh Quân".into()), updated_at: now - Duration::days(1) },
        ];

        let knl_evaluations = vec![
            KnlEvaluationItem { id: "knl-1".into(), period: "Kỳ 2/2026".into(), employee_name: "Phạm Thu Hà".into(), unit_id: "P-TH".into(), unit_name: "Phòng Tổng hợp".into(), level_code: "KNL-4".into(), pi_index: 1.15, self_score: 4.4, manager_score: Some(4.3), status: "approved".into(), updated_at: now - Duration::days(2) },
            KnlEvaluationItem { id: "knl-2".into(), period: "Kỳ 2/2026".into(), employee_name: "Đỗ Văn Long".into(), unit_id: "P-TH".into(), unit_name: "Phòng Tổng hợp".into(), level_code: "KNL-3".into(), pi_index: 1.02, self_score: 4.1, manager_score: None, status: "pending".into(), updated_at: now - Duration::hours(5) },
            KnlEvaluationItem { id: "knl-3".into(), period: "Kỳ 2/2026".into(), employee_name: "Lê Minh Tâm".into(), unit_id: "P-CNTT".into(), unit_name: "Phòng CNTT".into(), level_code: "KNL-4".into(), pi_index: 1.10, self_score: 4.5, manager_score: Some(4.5), status: "approved".into(), updated_at: now - Duration::days(1) },
        ];

        let automations = vec![
            AutomationItem { id: "au-1".into(), name: "Nhắc việc sắp hết hạn hằng sáng".into(), trigger_kind: "schedule".into(), schedule_cron: Some("0 7 * * 1-5".into()), action_kind: "send_notification".into(), unit_id: "P-TH".into(), enabled: true, last_run_at: Some(now - Duration::hours(3)), last_status: "Thành công (4 việc)".into(), run_count: 24, error_count: 0, created_by: "Trần Minh Quân".into(), updated_at: now - Duration::hours(3) },
            AutomationItem { id: "au-2".into(), name: "Đồng bộ CSDL nhân sự HRM".into(), trigger_kind: "schedule".into(), schedule_cron: Some("*/15 * * * *".into()), action_kind: "sync_source".into(), unit_id: "P-CNTT".into(), enabled: true, last_run_at: Some(now - Duration::minutes(12)), last_status: "Thành công (1.240 dòng)".into(), run_count: 186, error_count: 1, created_by: "Trần Minh Quân".into(), updated_at: now - Duration::minutes(12) },
            AutomationItem { id: "au-3".into(), name: "Chuyển tiếp nhắc hạn sang LangBot".into(), trigger_kind: "task.overdue".into(), schedule_cron: None, action_kind: "http_call".into(), unit_id: "P-CNTT".into(), enabled: false, last_run_at: None, last_status: "Chưa chạy".into(), run_count: 0, error_count: 0, created_by: "Trần Minh Quân".into(), updated_at: now - Duration::days(1) },
        ];

        let webhooks = vec![
            WebhookEndpoint {
                id: "wh-1".into(),
                name: "LangBot Event Bridge".into(),
                target_url: "http://127.0.0.1:5300/webhook/miraikobo".into(),
                events: vec!["task.created".into(), "task.overdue".into(), "approval.decided".into()],
                enabled: true,
                last_status: "200 OK".into(),
                updated_at: now - Duration::hours(2),
            },
            WebhookEndpoint {
                id: "wh-2".into(),
                name: "eOffice Task Sync".into(),
                target_url: "https://eoffice.internal/api/hooks/tasks".into(),
                events: vec!["task.created".into(), "task.updated".into()],
                enabled: true,
                last_status: "200 OK".into(),
                updated_at: now - Duration::days(1),
            },
        ];

        let menu = default_menu();

        let audit = vec![AuditEvent {
            id: "ev-1".into(),
            actor_id: "u-admin".into(),
            actor_name: "Trần Minh Quân".into(),
            action: "system.bootstrap".into(),
            resource_type: "platform".into(),
            resource_id: "miraikobo".into(),
            detail: json!({ "runtime": "rust-actix-sqlx", "auth": "argon2id+csrf" }),
            created_at: now,
        }];

        Self {
            inner: RwLock::new(Inner {
                users,
                sessions: HashMap::new(),
                units,
                connections,
                sync_runs: vec![],
                datasets,
                rows,
                packs,
                pack_assignments,
                user_pack_installs: HashMap::new(),
                tasks,
                task_comments: vec![],
                task_checklists: vec![],
                approvals,
                projects,
                documents,
                weekly_reports,
                k_scores,
                knl_evaluations,
                automations,
                notifications: vec![
                    NotificationItem {
                        id: "ntf-1".into(),
                        user_id: "u-admin".into(),
                        title: "Hệ thống MiraiKobo sẵn sàng vận hành".into(),
                        body: "PostgreSQL 17, Argon2id và kiểm soát CSRF đang hoạt động bình thường.".into(),
                        kind: "info".into(),
                        link_screen: "Workspace".into(),
                        is_read: false,
                        created_at: now - Duration::minutes(10),
                    },
                ],
                leave_requests: vec![
                    LeaveRequestItem {
                        id: "lv-1".into(),
                        code: "NP-2026-001".into(),
                        employee_id: "u-cv".into(),
                        employee_name: "Phạm Thu Hà".into(),
                        unit_name: "Phòng Tổng hợp".into(),
                        leave_type: "Nghỉ phép năm".into(),
                        start_date: "2026-12-28".into(),
                        end_date: "2026-12-29".into(),
                        days: 2.0,
                        reason: "Việc gia đình cuối năm".into(),
                        status: "pending".into(),
                        reviewed_by: None,
                        decision_note: None,
                        created_at: now - Duration::hours(2),
                    },
                ],
                room_bookings: vec![
                    RoomBookingItem {
                        id: "rb-1".into(),
                        code: "PH-2026-001".into(),
                        room_name: "Phòng họp A (Tầng 5)".into(),
                        title: "Giao ban vận hành tuần 51".into(),
                        booked_by_id: "u-admin".into(),
                        booked_by_name: "Trần Minh Quân".into(),
                        unit_name: "Phòng CNTT".into(),
                        booking_date: "2026-12-17".into(),
                        start_time: "09:00".into(),
                        end_time: "10:30".into(),
                        attendees: 8,
                        status: "confirmed".into(),
                        created_at: now - Duration::hours(4),
                    },
                ],
                trash_items: vec![],
                webhooks,
                webhook_deliveries: vec![],
                menu,
                audit,
                langbot_bots: vec![
                    LangBotItem {
                        id: "bot-company-main".into(),
                        name: "Trợ lý Công ty (CPC Qwen3.8)".into(),
                        description: "Bot dùng chung toàn công ty vận hành trên CPC LLM Gateway (Qwen/Qwen3.8-27B-FP8).".into(),
                        scope: "company".into(),
                        unit_id: None,
                        unit_name: None,
                        owner_user_id: "u-admin".into(),
                        owner_name: "Trần Minh Quân".into(),
                        model_uuid: "1992168a-e572-460d-88d3-759a19a20798".into(),
                        model_name: "Qwen/Qwen3.8-27B-FP8".into(),
                        system_prompt: "Bạn là trợ lý nội bộ của doanh nghiệp trên nền tảng MiraiKobo. Trả lời ngắn gọn, chính xác, chuyên nghiệp bằng tiếng Việt.".into(),
                        pipeline_uuid: Some("749a0bc0-5c7f-4bfa-9c12-9c94a51ae525".into()),
                        enabled: true,
                        can_manage: false,
                        created_at: now - Duration::days(1),
                        updated_at: now - Duration::hours(2),
                    },
                    LangBotItem {
                        id: "bot-unit-cntt".into(),
                        name: "Bot Kỹ thuật Phòng CNTT".into(),
                        description: "Bot dùng chung trong Phòng CNTT hỗ trợ nguồn dữ liệu, bảng động, tự động hóa và webhook.".into(),
                        scope: "unit".into(),
                        unit_id: Some("P-CNTT".into()),
                        unit_name: Some("Phòng CNTT".into()),
                        owner_user_id: "u-admin".into(),
                        owner_name: "Trần Minh Quân".into(),
                        model_uuid: "1992168a-e572-460d-88d3-759a19a20798".into(),
                        model_name: "Qwen/Qwen3.8-27B-FP8".into(),
                        system_prompt: "Bạn là trợ lý kỹ thuật cho Phòng CNTT trên MiraiKobo. Tập trung phân tích dữ liệu, SQL, API và vận hành hệ thống.".into(),
                        pipeline_uuid: Some("749a0bc0-5c7f-4bfa-9c12-9c94a51ae525".into()),
                        enabled: true,
                        can_manage: false,
                        created_at: now - Duration::days(1),
                        updated_at: now - Duration::hours(2),
                    },
                    LangBotItem {
                        id: "bot-unit-th".into(),
                        name: "Bot Nghiệp vụ Phòng Tổng hợp".into(),
                        description: "Bot dùng chung trong Phòng Tổng hợp hỗ trợ giao việc, báo cáo tuần, điểm K và hành chính.".into(),
                        scope: "unit".into(),
                        unit_id: Some("P-TH".into()),
                        unit_name: Some("Phòng Tổng hợp".into()),
                        owner_user_id: "u-ld".into(),
                        owner_name: "Nguyễn Văn An".into(),
                        model_uuid: "14503d17-9620-4a3f-b6fb-4421cdeb89b1".into(),
                        model_name: "Qwen/Qwen3.5-9B".into(),
                        system_prompt: "Bạn là trợ lý điều phối cho Phòng Tổng hợp trên MiraiKobo. Hỗ trợ theo dõi công việc, báo cáo tuần, lịch họp và nghỉ phép.".into(),
                        pipeline_uuid: Some("749a0bc0-5c7f-4bfa-9c12-9c94a51ae525".into()),
                        enabled: true,
                        can_manage: false,
                        created_at: now - Duration::days(1),
                        updated_at: now - Duration::hours(2),
                    },
                ],
                pack_bot_bindings: vec![
                    PackBotBinding {
                        id: "pbb-company-gv".into(),
                        pack_code: "giao_viec".into(),
                        scope: "company".into(),
                        target_id: "ALL".into(),
                        bot_id: "bot-company-main".into(),
                        enabled: true,
                        updated_by: "Trần Minh Quân".into(),
                        updated_at: now - Duration::hours(1),
                    },
                    PackBotBinding {
                        id: "pbb-unit-cntt-tbl".into(),
                        pack_code: "bang_du_lieu".into(),
                        scope: "unit".into(),
                        target_id: "P-CNTT".into(),
                        bot_id: "bot-unit-cntt".into(),
                        enabled: true,
                        updated_by: "Trần Minh Quân".into(),
                        updated_at: now - Duration::hours(1),
                    },
                ],
                langbot_messages: vec![],
            }),
        }
    }
}

pub fn default_menu() -> Vec<MenuGroup> {
    vec![
        MenuGroup {
            id: "workspace".into(),
            label: "Không gian".into(),
            items: vec![
                MenuItem { key: "home".into(), label: "Trang của tôi".into(), icon: "home".into(), screen: "Workspace".into(), badge: None },
                MenuItem { key: "notify".into(), label: "Thông báo & Tìm kiếm".into(), icon: "inbox".into(), screen: "Notifications".into(), badge: None },
            ],
        },
        MenuGroup {
            id: "admin".into(),
            label: "Kho & Quản trị".into(),
            items: vec![
                MenuItem { key: "store".into(), label: "Kho tính năng".into(), icon: "store".into(), screen: "FeatureStore".into(), badge: None },
                MenuItem { key: "users".into(), label: "Nhân sự & Phòng ban".into(), icon: "users".into(), screen: "AdminUsers".into(), badge: None },
                MenuItem { key: "packs".into(), label: "Phân bổ theo đơn vị".into(), icon: "packs".into(), screen: "PackManage".into(), badge: None },
                MenuItem { key: "menu".into(), label: "Cấu hình menu".into(), icon: "list".into(), screen: "MenuConfig".into(), badge: None },
            ],
        },
    ]
}

#[async_trait]
impl Store for MemoryStore {
    fn backend_kind(&self) -> &'static str {
        "memory"
    }

    async fn authenticate(&self, username: &str, password: &str) -> ApiResult<SessionInfo> {
        let mut g = self.inner.write().await;
        let rec = g
            .users
            .get(username.trim())
            .ok_or_else(|| ApiError::Unauthorized("Sai tài khoản hoặc mật khẩu.".into()))?;
        if !rec.user.active {
            return Err(ApiError::Forbidden("Tài khoản đã bị vô hiệu hóa.".into()));
        }
        if !verify_password(password, &rec.password_hash) {
            return Err(ApiError::Unauthorized("Sai tài khoản hoặc mật khẩu.".into()));
        }
        let session = SessionInfo {
            token: Uuid::new_v4().to_string(),
            csrf_token: Uuid::new_v4().to_string(),
            user: rec.user.clone(),
            expires_at: Utc::now() + Duration::hours(12),
        };
        g.sessions.insert(session.token.clone(), session.clone());
        Ok(session)
    }

    async fn get_session(&self, token: &str) -> ApiResult<Option<SessionInfo>> {
        let g = self.inner.read().await;
        Ok(g.sessions.get(token).filter(|s| s.expires_at > Utc::now()).cloned())
    }

    async fn delete_session(&self, token: &str) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        g.sessions.remove(token);
        Ok(())
    }

    async fn change_password(&self, user_id: &str, input: ChangePasswordInput) -> ApiResult<()> {
        if input.new_password.trim().len() < 6 {
            return Err(ApiError::BadRequest("Mật khẩu mới phải có ít nhất 6 ký tự.".into()));
        }
        let mut g = self.inner.write().await;
        let rec = g
            .users
            .values_mut()
            .find(|r| r.user.id == user_id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy tài khoản.".into()))?;
        if !verify_password(&input.current_password, &rec.password_hash) {
            return Err(ApiError::BadRequest("Mật khẩu hiện tại không chính xác.".into()));
        }
        rec.password_hash = hash_password(&input.new_password);
        Ok(())
    }

    async fn list_users(&self) -> ApiResult<Vec<User>> {
        let g = self.inner.read().await;
        let mut out: Vec<User> = g.users.values().map(|r| r.user.clone()).collect();
        out.sort_by(|a, b| a.username.cmp(&b.username));
        Ok(out)
    }

    async fn create_user(&self, input: CreateUserInput, actor: &User) -> ApiResult<User> {
        let uname = input.username.trim().to_lowercase();
        if uname.is_empty() || input.full_name.trim().is_empty() || input.password.len() < 6 {
            return Err(ApiError::BadRequest("Cần nhập tên đăng nhập, họ tên và mật khẩu >= 6 ký tự.".into()));
        }
        let mut g = self.inner.write().await;
        if g.users.contains_key(&uname) {
            return Err(ApiError::Conflict(format!("Tài khoản `{uname}` đã tồn tại.")));
        }
        let unit_name = g
            .units
            .iter()
            .find(|u| u.id == input.unit_id || u.code == input.unit_id)
            .map(|u| u.name.clone())
            .unwrap_or_else(|| "Phòng Tổng hợp".into());
        let initials: String = input
            .full_name
            .split_whitespace()
            .filter_map(|w| w.chars().next())
            .take(2)
            .collect::<String>()
            .to_uppercase();
        let user = User {
            id: format!("u-{}", Uuid::new_v4().simple()),
            username: uname.clone(),
            full_name: input.full_name.trim().into(),
            avatar: if initials.is_empty() { "MK".into() } else { initials },
            title: if input.title.trim().is_empty() { "Chuyên viên".into() } else { input.title.trim().into() },
            unit_id: input.unit_id,
            unit_name,
            roles: if input.roles.is_empty() { vec!["employee".into()] } else { input.roles },
            active: true,
        };
        g.users.insert(
            uname,
            UserRecord {
                user: user.clone(),
                password_hash: hash_password(&input.password),
            },
        );
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "user.create".into(),
                resource_type: "user".into(),
                resource_id: user.username.clone(),
                detail: json!({ "full_name": user.full_name, "roles": user.roles }),
                created_at: Utc::now(),
            },
        );
        Ok(user)
    }

    async fn update_user(&self, id: &str, input: UpdateUserInput, actor: &User) -> ApiResult<User> {
        let mut g = self.inner.write().await;
        let units_clone = g.units.clone();
        let rec = g
            .users
            .values_mut()
            .find(|r| r.user.id == id || r.user.username == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy người dùng.".into()))?;
        if let Some(name) = input.full_name { rec.user.full_name = name.trim().into(); }
        if let Some(title) = input.title { rec.user.title = title.trim().into(); }
        if let Some(uid) = input.unit_id {
            if let Some(u) = units_clone.iter().find(|x| x.id == uid || x.code == uid) {
                rec.user.unit_id = u.id.clone();
                rec.user.unit_name = u.name.clone();
            }
        }
        if let Some(roles) = input.roles { rec.user.roles = roles; }
        if let Some(active) = input.active { rec.user.active = active; }
        if let Some(pw) = input.reset_password.filter(|s| s.len() >= 6) {
            rec.password_hash = hash_password(&pw);
        }
        let out = rec.user.clone();
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "user.update".into(),
                resource_type: "user".into(),
                resource_id: out.username.clone(),
                detail: json!({ "active": out.active, "roles": out.roles }),
                created_at: Utc::now(),
            },
        );
        Ok(out)
    }

    async fn create_unit(&self, input: CreateUnitInput, actor: &User) -> ApiResult<OrgUnit> {
        if input.code.trim().is_empty() || input.name.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập mã và tên đơn vị.".into()));
        }
        let mut g = self.inner.write().await;
        let unit = OrgUnit {
            id: format!("P-{}", input.code.trim().to_uppercase()),
            code: input.code.trim().to_uppercase(),
            name: input.name.trim().into(),
            parent_id: Some("CTD".into()),
            head_name: input.head_name.trim().into(),
        };
        g.units.push(unit.clone());
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "unit.create".into(),
                resource_type: "unit".into(),
                resource_id: unit.code.clone(),
                detail: json!({ "name": unit.name }),
                created_at: Utc::now(),
            },
        );
        Ok(unit)
    }

    async fn list_sync_runs(&self, connection_id: &str) -> ApiResult<Vec<DataSyncRun>> {
        let g = self.inner.read().await;
        Ok(g.sync_runs.iter().filter(|r| r.connection_id == connection_id).take(20).cloned().collect())
    }

    async fn record_sync_run(&self, run: DataSyncRun, tables_synced_delta: i32) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        if let Some(conn) = g.connections.iter_mut().find(|c| c.id == run.connection_id) {
            conn.last_sync_at = Some(run.ran_at);
            conn.tables_synced = (conn.tables_synced + tables_synced_delta).max(0);
            conn.status = if run.status == "ok" { "connected".into() } else { "error".into() };
        }
        g.sync_runs.insert(0, run);
        Ok(())
    }

    async fn delete_dataset(&self, id: &str, actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        let before = g.datasets.len();
        g.datasets.retain(|d| d.id != id && d.code != id);
        if g.datasets.len() == before {
            return Err(ApiError::NotFound("Không tìm thấy bảng dữ liệu.".into()));
        }
        g.rows.remove(id);
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "dataset.delete".into(),
                resource_type: "dataset".into(),
                resource_id: id.into(),
                detail: json!({}),
                created_at: Utc::now(),
            },
        );
        Ok(())
    }

    async fn delete_dataset_field(&self, dataset_id: &str, key: &str, actor: &User) -> ApiResult<Dataset> {
        let mut g = self.inner.write().await;
        let ds = g
            .datasets
            .iter_mut()
            .find(|d| d.id == dataset_id || d.code == dataset_id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy bảng dữ liệu.".into()))?;
        let before = ds.fields.len();
        ds.fields.retain(|f| f.key != key);
        if ds.fields.len() == before {
            return Err(ApiError::NotFound("Không tìm thấy cột.".into()));
        }
        let out = ds.clone();
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "dataset.field_delete".into(),
                resource_type: "dataset".into(),
                resource_id: out.code.clone(),
                detail: json!({ "key": key }),
                created_at: Utc::now(),
            },
        );
        Ok(out)
    }

    async fn list_units(&self) -> ApiResult<Vec<OrgUnit>> {
        Ok(self.inner.read().await.units.clone())
    }

    async fn list_connections(&self) -> ApiResult<Vec<DataConnection>> {
        Ok(self.inner.read().await.connections.clone())
    }

    async fn create_connection(&self, input: CreateConnectionInput, actor: &User) -> ApiResult<DataConnection> {
        if input.name.trim().is_empty() || input.host_code.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tên kết nối và mã máy chủ.".into()));
        }
        let now = Utc::now();
        let conn = DataConnection {
            id: format!("conn-{}", Uuid::new_v4().simple()),
            name: input.name.trim().to_string(),
            kind: input.kind,
            host_code: input.host_code.trim().to_uppercase(),
            endpoint: input.endpoint.trim().to_string(),
            sync_mode: input.sync_mode,
            status: "connected".into(),
            tables_synced: 0,
            last_sync_at: Some(now),
            created_by: actor.full_name.clone(),
            created_at: now,
        };
        let mut g = self.inner.write().await;
        g.connections.insert(0, conn.clone());
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "connection.create".into(),
                resource_type: "data_connection".into(),
                resource_id: conn.id.clone(),
                detail: json!({ "name": conn.name, "host_code": conn.host_code }),
                created_at: now,
            },
        );
        Ok(conn)
    }

    async fn delete_connection(&self, id: &str, actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        let before = g.connections.len();
        g.connections.retain(|c| c.id != id);
        if g.connections.len() == before {
            return Err(ApiError::NotFound("Không tìm thấy kết nối.".into()));
        }
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "connection.delete".into(),
                resource_type: "data_connection".into(),
                resource_id: id.to_string(),
                detail: json!({}),
                created_at: Utc::now(),
            },
        );
        Ok(())
    }

    async fn list_datasets(&self) -> ApiResult<Vec<Dataset>> {
        let g = self.inner.read().await;
        Ok(g.datasets
            .iter()
            .map(|d| {
                let mut item = d.clone();
                item.row_count = g.rows.get(&d.id).map(|r| r.len() as i64).unwrap_or(0);
                item
            })
            .collect())
    }

    async fn get_dataset(&self, id: &str) -> ApiResult<Dataset> {
        let g = self.inner.read().await;
        let mut d = g
            .datasets
            .iter()
            .find(|x| x.id == id || x.code == id)
            .cloned()
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy bảng dữ liệu.".into()))?;
        d.row_count = g.rows.get(&d.id).map(|r| r.len() as i64).unwrap_or(0);
        Ok(d)
    }

    async fn create_dataset(&self, input: CreateDatasetInput, actor: &User) -> ApiResult<Dataset> {
        let code = input.code.trim().to_lowercase();
        if code.is_empty() || input.name.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập mã và tên bảng dữ liệu.".into()));
        }
        let mut g = self.inner.write().await;
        if g.datasets.iter().any(|d| d.code == code) {
            return Err(ApiError::Conflict("Mã bảng dữ liệu đã tồn tại.".into()));
        }
        let now = Utc::now();
        let ds = Dataset {
            id: format!("ds-{}", Uuid::new_v4().simple()),
            code: sanitize_sql_ident(&code)?,
            name: input.name.trim().to_string(),
            kind: input.kind,
            unit_id: actor.unit_id.clone(),
            pack_code: input.pack_code,
            fields: input.fields,
            row_count: 0,
            created_by: actor.full_name.clone(),
            updated_at: now,
        };
        g.rows.insert(ds.id.clone(), vec![]);
        g.datasets.insert(0, ds.clone());
        Ok(ds)
    }

    async fn add_dataset_field(&self, dataset_id: &str, field: DatasetField, _actor: &User) -> ApiResult<Dataset> {
        let key = sanitize_sql_ident(&field.key)?;
        let mut g = self.inner.write().await;
        let ds = g
            .datasets
            .iter_mut()
            .find(|x| x.id == dataset_id || x.code == dataset_id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy bảng dữ liệu.".into()))?;
        if ds.fields.iter().any(|f| f.key == key) {
            return Err(ApiError::Conflict(format!("Cột `{key}` đã tồn tại.")));
        }
        ds.fields.push(DatasetField { key, ..field });
        ds.updated_at = Utc::now();
        let mut out = ds.clone();
        out.row_count = g.rows.get(&out.id).map(|r| r.len() as i64).unwrap_or(0);
        Ok(out)
    }

    async fn list_rows(&self, dataset_id: &str) -> ApiResult<Vec<DatasetRow>> {
        let g = self.inner.read().await;
        let ds = g
            .datasets
            .iter()
            .find(|x| x.id == dataset_id || x.code == dataset_id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy bảng dữ liệu.".into()))?;
        Ok(g.rows.get(&ds.id).cloned().unwrap_or_default())
    }

    async fn create_row(&self, dataset_id: &str, input: UpsertRowInput, actor: &User) -> ApiResult<DatasetRow> {
        let mut g = self.inner.write().await;
        let ds_id = g
            .datasets
            .iter()
            .find(|x| x.id == dataset_id || x.code == dataset_id)
            .map(|x| x.id.clone())
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy bảng dữ liệu.".into()))?;
        let now = Utc::now();
        let row = DatasetRow {
            id: format!("row-{}", Uuid::new_v4().simple()),
            dataset_id: ds_id.clone(),
            unit_id: actor.unit_id.clone(),
            data: input.data,
            created_by: actor.full_name.clone(),
            created_at: now,
            updated_at: now,
        };
        g.rows.entry(ds_id).or_default().insert(0, row.clone());
        Ok(row)
    }

    async fn update_row(&self, dataset_id: &str, row_id: &str, input: UpsertRowInput, _actor: &User) -> ApiResult<DatasetRow> {
        let mut g = self.inner.write().await;
        let ds_id = g
            .datasets
            .iter()
            .find(|x| x.id == dataset_id || x.code == dataset_id)
            .map(|x| x.id.clone())
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy bảng dữ liệu.".into()))?;
        let rows = g.rows.entry(ds_id).or_default();
        let row = rows
            .iter_mut()
            .find(|r| r.id == row_id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy dòng dữ liệu.".into()))?;
        row.data = input.data;
        row.updated_at = Utc::now();
        Ok(row.clone())
    }

    async fn delete_row(&self, dataset_id: &str, row_id: &str, _actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        let ds_id = g
            .datasets
            .iter()
            .find(|x| x.id == dataset_id || x.code == dataset_id)
            .map(|x| x.id.clone())
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy bảng dữ liệu.".into()))?;
        let rows = g.rows.entry(ds_id).or_default();
        let before = rows.len();
        rows.retain(|r| r.id != row_id);
        if rows.len() == before {
            return Err(ApiError::NotFound("Không tìm thấy dòng dữ liệu.".into()));
        }
        Ok(())
    }

    async fn list_packs(&self) -> ApiResult<Vec<FeaturePack>> {
        Ok(self.inner.read().await.packs.clone())
    }

    async fn list_packs_for_user(&self, user: &User) -> ApiResult<Vec<FeaturePack>> {
        let g = self.inner.read().await;
        let empty = HashSet::new();
        let u_inst = g.user_pack_installs.get(&user.id).unwrap_or(&empty);
        Ok(compute_user_pack_views(
            &g.packs,
            &g.pack_assignments,
            &g.units,
            u_inst,
            user,
        ))
    }

    async fn install_pack(
        &self,
        code: &str,
        install_dependencies: bool,
        actor: &User,
    ) -> ApiResult<PackActionResult> {
        let mut g = self.inner.write().await;
        let missing = collect_missing_dependencies(&g.packs, code)?;
        if !missing.is_empty() && !install_dependencies {
            let names = format_pack_names(&g.packs, &missing);
            let target_name = g
                .packs
                .iter()
                .find(|p| p.code == code)
                .map(|p| p.name.clone())
                .unwrap_or_else(|| code.to_string());
            return Err(ApiError::Conflict(format!(
                "Không thể cài \"{target_name}\" vì thiếu gói bắt buộc: {names}. Hãy cài/bật gói bắt buộc trước hoặc chọn cài kèm gói phụ thuộc."
            )));
        }

        let mut to_activate = missing;
        to_activate.push(code.to_string());
        let mut affected = Vec::new();
        let now = Utc::now();

        for dep_code in &to_activate {
            if let Some(pack) = g.packs.iter_mut().find(|p| &p.code == dep_code) {
                pack.installed = true;
                pack.enabled = true;
                pack.status = "active".into();
                if pack.company_policy == "blocked" {
                    pack.company_policy = "preinstalled".into();
                }
                if pack.units_count == 0 {
                    pack.units_count = 1;
                }
                pack.updated_at = now;
                let ver = pack.version.clone();
                affected.push(dep_code.clone());
                g.audit.insert(
                    0,
                    AuditEvent {
                        id: Uuid::new_v4().to_string(),
                        actor_id: actor.id.clone(),
                        actor_name: actor.full_name.clone(),
                        action: "pack.install".into(),
                        resource_type: "pack".into(),
                        resource_id: dep_code.clone(),
                        detail: json!({
                            "version": ver,
                            "triggered_by": code,
                            "install_dependencies": install_dependencies
                        }),
                        created_at: now,
                    },
                );
            }
        }

        let empty = HashSet::new();
        let u_inst = g.user_pack_installs.get(&actor.id).unwrap_or(&empty);
        let views = compute_user_pack_views(&g.packs, &g.pack_assignments, &g.units, u_inst, actor);
        let out = views
            .into_iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack: out, affected })
    }

    async fn uninstall_pack(
        &self,
        code: &str,
        cascade: bool,
        actor: &User,
    ) -> ApiResult<PackActionResult> {
        let mut g = self.inner.write().await;
        let target = g
            .packs
            .iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        if !target.installed {
            return Err(ApiError::BadRequest(format!(
                "Gói \"{}\" hiện chưa được cài đặt.",
                target.name
            )));
        }
        let target_name = target.name.clone();
        let dependents = collect_installed_dependents(&g.packs, code);
        if !dependents.is_empty() && !cascade {
            let names = format_pack_names(&g.packs, &dependents);
            return Err(ApiError::Conflict(format!(
                "Không thể gỡ cài đặt \"{target_name}\" vì đang có tính năng phụ thuộc đã cài: {names}."
            )));
        }

        let mut to_uninstall = dependents;
        to_uninstall.push(code.to_string());
        let now = Utc::now();
        let mut affected = Vec::new();

        for dep_code in &to_uninstall {
            if let Some(pack) = g.packs.iter_mut().find(|p| &p.code == dep_code) {
                pack.installed = false;
                pack.enabled = false;
                pack.status = "available".into();
                if pack.company_policy == "preinstalled" {
                    pack.company_policy = "self_service".into();
                }
                pack.units_count = 0;
                pack.updated_at = now;
                affected.push(dep_code.clone());
                g.pack_assignments.retain(|a| &a.pack_code != dep_code);
                for set in g.user_pack_installs.values_mut() {
                    set.remove(dep_code);
                }
                g.audit.insert(
                    0,
                    AuditEvent {
                        id: Uuid::new_v4().to_string(),
                        actor_id: actor.id.clone(),
                        actor_name: actor.full_name.clone(),
                        action: "pack.uninstall".into(),
                        resource_type: "pack".into(),
                        resource_id: dep_code.clone(),
                        detail: json!({ "cascade": cascade, "triggered_by": code }),
                        created_at: now,
                    },
                );
            }
        }

        let out = g
            .packs
            .iter()
            .find(|p| p.code == code)
            .cloned()
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack: out, affected })
    }

    async fn toggle_pack(
        &self,
        code: &str,
        enabled: bool,
        cascade: bool,
        actor: &User,
    ) -> ApiResult<PackActionResult> {
        let mut g = self.inner.write().await;
        let target_name = g
            .packs
            .iter()
            .find(|p| p.code == code)
            .map(|p| p.name.clone())
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;

        let now = Utc::now();
        let mut affected = Vec::new();

        if enabled {
            let missing = collect_missing_dependencies(&g.packs, code)?;
            if !missing.is_empty() && !cascade {
                let names = format_pack_names(&g.packs, &missing);
                return Err(ApiError::Conflict(format!(
                    "Không thể bật \"{target_name}\" vì gói bắt buộc đang tắt hoặc chưa cài: {names}."
                )));
            }
            let mut to_enable = missing;
            to_enable.push(code.to_string());
            for dep_code in &to_enable {
                if let Some(pack) = g.packs.iter_mut().find(|p| &p.code == dep_code) {
                    pack.installed = true;
                    pack.enabled = true;
                    pack.status = "active".into();
                    if pack.units_count == 0 {
                        pack.units_count = 1;
                    }
                    pack.updated_at = now;
                    affected.push(dep_code.clone());
                    g.audit.insert(
                        0,
                        AuditEvent {
                            id: Uuid::new_v4().to_string(),
                            actor_id: actor.id.clone(),
                            actor_name: actor.full_name.clone(),
                            action: "pack.enable".into(),
                            resource_type: "pack".into(),
                            resource_id: dep_code.clone(),
                            detail: json!({ "enabled": true, "cascade": cascade, "triggered_by": code }),
                            created_at: now,
                        },
                    );
                }
            }
        } else {
            let dependents = collect_active_dependents(&g.packs, code);
            if !dependents.is_empty() && !cascade {
                let names = format_pack_names(&g.packs, &dependents);
                return Err(ApiError::Conflict(format!(
                    "Không thể tạm tắt \"{target_name}\" vì đang có tính năng phụ thuộc đang bật: {names}."
                )));
            }
            let mut to_disable = dependents;
            to_disable.push(code.to_string());
            for dep_code in &to_disable {
                if let Some(pack) = g.packs.iter_mut().find(|p| &p.code == dep_code) {
                    pack.enabled = false;
                    pack.status = "disabled".into();
                    pack.updated_at = now;
                    affected.push(dep_code.clone());
                    g.audit.insert(
                        0,
                        AuditEvent {
                            id: Uuid::new_v4().to_string(),
                            actor_id: actor.id.clone(),
                            actor_name: actor.full_name.clone(),
                            action: "pack.disable".into(),
                            resource_type: "pack".into(),
                            resource_id: dep_code.clone(),
                            detail: json!({ "enabled": false, "cascade": cascade, "triggered_by": code }),
                            created_at: now,
                        },
                    );
                }
            }
        }

        let empty = HashSet::new();
        let u_inst = g.user_pack_installs.get(&actor.id).unwrap_or(&empty);
        let views = compute_user_pack_views(&g.packs, &g.pack_assignments, &g.units, u_inst, actor);
        let out = views
            .into_iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack: out, affected })
    }

    async fn update_pack_policy(
        &self,
        code: &str,
        company_policy: &str,
        cascade: bool,
        actor: &User,
    ) -> ApiResult<PackActionResult> {
        let policy = validate_company_policy(company_policy)?;
        let mut g = self.inner.write().await;
        let target_name = g
            .packs
            .iter()
            .find(|p| p.code == code)
            .map(|p| p.name.clone())
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;

        let now = Utc::now();
        let mut affected = Vec::new();

        match policy {
            "blocked" => {
                let deps = collect_non_blocked_dependents(&g.packs, code);
                if !deps.is_empty() && !cascade {
                    let names = format_pack_names(&g.packs, &deps);
                    return Err(ApiError::Conflict(format!(
                        "Không thể cấm sử dụng \"{target_name}\" vì đang có tính năng phụ thuộc được cho phép: {names}."
                    )));
                }
                let mut to_block = deps;
                to_block.push(code.to_string());
                for dep_code in &to_block {
                    if let Some(pack) = g.packs.iter_mut().find(|p| &p.code == dep_code) {
                        pack.company_policy = "blocked".into();
                        pack.enabled = false;
                        pack.status = "disabled".into();
                        pack.updated_at = now;
                        affected.push(dep_code.clone());
                        g.audit.insert(
                            0,
                            AuditEvent {
                                id: Uuid::new_v4().to_string(),
                                actor_id: actor.id.clone(),
                                actor_name: actor.full_name.clone(),
                                action: "pack.policy".into(),
                                resource_type: "pack".into(),
                                resource_id: dep_code.clone(),
                                detail: json!({ "company_policy": "blocked", "cascade": cascade, "triggered_by": code }),
                                created_at: now,
                            },
                        );
                    }
                }
            }
            "preinstalled" => {
                let prereqs = collect_policy_prerequisites(&g.packs, code, true)?;
                if !prereqs.is_empty() && !cascade {
                    let names = format_pack_names(&g.packs, &prereqs);
                    return Err(ApiError::Conflict(format!(
                        "Không thể đặt \"{target_name}\" là Công ty cài sẵn vì thiếu hoặc đang khóa gói bắt buộc: {names}."
                    )));
                }
                let mut to_preinstall = prereqs;
                to_preinstall.push(code.to_string());
                for dep_code in &to_preinstall {
                    if let Some(pack) = g.packs.iter_mut().find(|p| &p.code == dep_code) {
                        pack.company_policy = "preinstalled".into();
                        pack.installed = true;
                        pack.enabled = true;
                        pack.status = "active".into();
                        if pack.units_count == 0 {
                            pack.units_count = 1;
                        }
                        pack.updated_at = now;
                        affected.push(dep_code.clone());
                        g.audit.insert(
                            0,
                            AuditEvent {
                                id: Uuid::new_v4().to_string(),
                                actor_id: actor.id.clone(),
                                actor_name: actor.full_name.clone(),
                                action: "pack.policy".into(),
                                resource_type: "pack".into(),
                                resource_id: dep_code.clone(),
                                detail: json!({ "company_policy": "preinstalled", "cascade": cascade, "triggered_by": code }),
                                created_at: now,
                            },
                        );
                    }
                }
            }
            _ => {
                // self_service
                let blocked_prereqs = collect_policy_prerequisites(&g.packs, code, false)?;
                if !blocked_prereqs.is_empty() && !cascade {
                    let names = format_pack_names(&g.packs, &blocked_prereqs);
                    return Err(ApiError::Conflict(format!(
                        "Không thể cho phép tự cài \"{target_name}\" vì gói bắt buộc đang bị cấm: {names}."
                    )));
                }
                let mut to_allow = blocked_prereqs;
                to_allow.push(code.to_string());
                for dep_code in &to_allow {
                    if let Some(pack) = g.packs.iter_mut().find(|p| &p.code == dep_code) {
                        pack.company_policy = "self_service".into();
                        if !pack.installed {
                            pack.status = "available".into();
                        } else {
                            pack.enabled = true;
                            pack.status = "active".into();
                        }
                        pack.updated_at = now;
                        affected.push(dep_code.clone());
                        g.audit.insert(
                            0,
                            AuditEvent {
                                id: Uuid::new_v4().to_string(),
                                actor_id: actor.id.clone(),
                                actor_name: actor.full_name.clone(),
                                action: "pack.policy".into(),
                                resource_type: "pack".into(),
                                resource_id: dep_code.clone(),
                                detail: json!({ "company_policy": "self_service", "cascade": cascade, "triggered_by": code }),
                                created_at: now,
                            },
                        );
                    }
                }
            }
        }

        let empty = HashSet::new();
        let u_inst = g.user_pack_installs.get(&actor.id).unwrap_or(&empty);
        let views = compute_user_pack_views(&g.packs, &g.pack_assignments, &g.units, u_inst, actor);
        let out = views
            .into_iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack: out, affected })
    }

    async fn user_install_pack(
        &self,
        code: &str,
        install_dependencies: bool,
        actor: &User,
    ) -> ApiResult<PackActionResult> {
        let mut g = self.inner.write().await;
        let empty = HashSet::new();
        let cur_installs = g.user_pack_installs.get(&actor.id).cloned().unwrap_or(empty);
        let views = compute_user_pack_views(&g.packs, &g.pack_assignments, &g.units, &cur_installs, actor);
        let target = views
            .iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        if target.company_policy == "blocked" {
            return Err(ApiError::Forbidden(format!(
                "Tính năng \"{}\" hiện chưa được Công ty cho phép sử dụng.",
                target.name
            )));
        }
        if target.unit_level == "hide" {
            return Err(ApiError::Forbidden(format!(
                "Tính năng \"{}\" hiện đang bị ẩn tại đơn vị {}.",
                target.name, actor.unit_name
            )));
        }
        if target.company_policy == "preinstalled" && target.effective_available {
            return Ok(PackActionResult {
                pack: target.clone(),
                affected: vec![],
            });
        }
        let (blocked_deps, missing_deps) = analyze_user_install_deps(&views, code)?;
        if !blocked_deps.is_empty() {
            let names = format_pack_names(&views, &blocked_deps);
            return Err(ApiError::Forbidden(format!(
                "Không thể tự cài \"{}\" vì gói bắt buộc hiện chưa được Công ty cho phép: {names}.",
                target.name
            )));
        }
        if !missing_deps.is_empty() && !install_dependencies {
            let names = format_pack_names(&views, &missing_deps);
            return Err(ApiError::Conflict(format!(
                "Cần cài kèm gói phụ thuộc trước khi dùng \"{}\": {names}.",
                target.name
            )));
        }
        let mut to_add = missing_deps;
        to_add.push(code.to_string());
        let entry = g.user_pack_installs.entry(actor.id.clone()).or_default();
        let now = Utc::now();
        for dep_code in &to_add {
            entry.insert(dep_code.clone());
        }
        for dep_code in &to_add {
            g.audit.insert(
                0,
                AuditEvent {
                    id: Uuid::new_v4().to_string(),
                    actor_id: actor.id.clone(),
                    actor_name: actor.full_name.clone(),
                    action: "pack.user_install".into(),
                    resource_type: "pack".into(),
                    resource_id: dep_code.clone(),
                    detail: json!({ "triggered_by": code, "install_dependencies": install_dependencies }),
                    created_at: now,
                },
            );
        }
        let updated_installs = g.user_pack_installs.get(&actor.id).cloned().unwrap_or_default();
        let updated_views = compute_user_pack_views(&g.packs, &g.pack_assignments, &g.units, &updated_installs, actor);
        let out = updated_views
            .into_iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack: out, affected: to_add })
    }

    async fn user_uninstall_pack(
        &self,
        code: &str,
        cascade: bool,
        actor: &User,
    ) -> ApiResult<PackActionResult> {
        let mut g = self.inner.write().await;
        let cur_installs = g.user_pack_installs.get(&actor.id).cloned().unwrap_or_default();
        let views = compute_user_pack_views(&g.packs, &g.pack_assignments, &g.units, &cur_installs, actor);
        let target = views
            .iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        if target.company_policy == "preinstalled" {
            return Err(ApiError::Forbidden(format!(
                "Tính năng \"{}\" do Công ty cài sẵn, không thể tự gỡ.",
                target.name
            )));
        }
        if !target.user_installed {
            return Err(ApiError::BadRequest(format!(
                "Bạn chưa cài đặt tính năng \"{}\".",
                target.name
            )));
        }
        let deps = collect_user_installed_dependents(&views, code);
        if !deps.is_empty() && !cascade {
            let names = format_pack_names(&views, &deps);
            return Err(ApiError::Conflict(format!(
                "Không thể gỡ \"{}\" vì bạn đang cài tính năng phụ thuộc: {names}.",
                target.name
            )));
        }
        let mut to_remove = deps;
        to_remove.push(code.to_string());
        if let Some(entry) = g.user_pack_installs.get_mut(&actor.id) {
            for dep_code in &to_remove {
                entry.remove(dep_code);
            }
        }
        let now = Utc::now();
        for dep_code in &to_remove {
            g.audit.insert(
                0,
                AuditEvent {
                    id: Uuid::new_v4().to_string(),
                    actor_id: actor.id.clone(),
                    actor_name: actor.full_name.clone(),
                    action: "pack.user_uninstall".into(),
                    resource_type: "pack".into(),
                    resource_id: dep_code.clone(),
                    detail: json!({ "cascade": cascade, "triggered_by": code }),
                    created_at: now,
                },
            );
        }
        let updated_installs = g.user_pack_installs.get(&actor.id).cloned().unwrap_or_default();
        let updated_views = compute_user_pack_views(&g.packs, &g.pack_assignments, &g.units, &updated_installs, actor);
        let out = updated_views
            .into_iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack: out, affected: to_remove })
    }

    async fn list_tasks(&self) -> ApiResult<Vec<TaskItem>> {
        Ok(self.inner.read().await.tasks.clone())
    }

    async fn create_task(&self, input: CreateTaskInput, actor: &User) -> ApiResult<TaskItem> {
        if input.title.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tên công việc.".into()));
        }
        let mut g = self.inner.write().await;
        let seq = g.tasks.len() + 101;
        let task = TaskItem {
            id: format!("t-{}", Uuid::new_v4().simple()),
            code: format!("CV-2026-{}", seq),
            title: input.title.trim().to_string(),
            description: input.description.trim().to_string(),
            assignee_name: input.assignee_name.trim().to_string(),
            unit_name: input.unit_name.unwrap_or_else(|| actor.unit_name.clone()),
            priority: input.priority,
            status: "todo".into(),
            due_date: input.due_date,
            progress: 0,
            project_id: input.project_id,
            project_name: input.project_name,
            created_by: actor.full_name.clone(),
            updated_at: Utc::now(),
        };
        g.tasks.insert(0, task.clone());
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "task.create".into(),
                resource_type: "task".into(),
                resource_id: task.code.clone(),
                detail: json!({ "title": task.title, "assignee": task.assignee_name }),
                created_at: Utc::now(),
            },
        );
        Ok(task)
    }

    async fn update_task(&self, id: &str, input: UpdateTaskInput, actor: &User) -> ApiResult<TaskItem> {
        let mut g = self.inner.write().await;
        let task = g
            .tasks
            .iter_mut()
            .find(|t| t.id == id || t.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy công việc.".into()))?;
        if let Some(t) = input.title { task.title = t.trim().into(); }
        if let Some(d) = input.description { task.description = d; }
        if let Some(a) = input.assignee_name { task.assignee_name = a.trim().into(); }
        if let Some(due) = input.due_date { task.due_date = due; }
        if let Some(pid) = input.project_id { task.project_id = Some(pid); }
        if let Some(pname) = input.project_name { task.project_name = Some(pname); }
        if let Some(s) = input.status {
            task.status = s;
        }
        if let Some(p) = input.progress {
            task.progress = p.clamp(0, 100);
            if task.progress == 100 && task.status != "done" {
                task.status = "done".into();
            }
        }
        if let Some(pr) = input.priority {
            task.priority = pr;
        }
        task.updated_at = Utc::now();
        let out = task.clone();
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "task.update".into(),
                resource_type: "task".into(),
                resource_id: out.code.clone(),
                detail: json!({ "status": out.status, "progress": out.progress }),
                created_at: Utc::now(),
            },
        );
        Ok(out)
    }

    async fn delete_task(&self, id: &str, actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        let idx = g
            .tasks
            .iter()
            .position(|t| t.id == id || t.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy công việc.".into()))?;
        let removed = g.tasks.remove(idx);
        g.trash_items.insert(
            0,
            TrashItem {
                id: format!("tr-{}", Uuid::new_v4().simple()),
                resource_type: "task".into(),
                resource_id: removed.id.clone(),
                title: format!("{} · {}", removed.code, removed.title),
                snapshot: serde_json::to_value(&removed).unwrap_or_else(|_| json!({})),
                deleted_by: actor.full_name.clone(),
                deleted_at: Utc::now(),
            },
        );
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "task.delete".into(),
                resource_type: "task".into(),
                resource_id: removed.code,
                detail: json!({ "title": removed.title }),
                created_at: Utc::now(),
            },
        );
        Ok(())
    }

    async fn list_pack_assignments(&self, pack_code: Option<&str>) -> ApiResult<Vec<PackAssignment>> {
        let g = self.inner.read().await;
        Ok(g.pack_assignments
            .iter()
            .filter(|a| pack_code.map(|c| a.pack_code == c).unwrap_or(true))
            .cloned()
            .collect())
    }

    async fn save_pack_assignment(
        &self,
        pack_code: &str,
        input: SavePackAssignmentInput,
        actor: &User,
    ) -> ApiResult<PackAssignment> {
        if !matches!(input.level.as_str(), "inherit" | "use" | "manage" | "hide") {
            return Err(ApiError::BadRequest(
                "Mức phân bổ phải là inherit, use, manage hoặc hide.".into(),
            ));
        }
        let mut g = self.inner.write().await;
        let pack = g
            .packs
            .iter()
            .find(|p| p.code == pack_code)
            .cloned()
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        if matches!(input.level.as_str(), "use" | "manage") {
            for req in &pack.requires {
                let hidden = g
                    .pack_assignments
                    .iter()
                    .any(|a| a.pack_code == *req && a.unit_id == input.unit_id && a.level == "hide");
                if hidden {
                    return Err(ApiError::Conflict(format!(
                        "Không thể bật `{}` cho đơn vị vì gói bắt buộc `{req}` đang bị Ẩn ở đơn vị này.",
                        pack.name
                    )));
                }
            }
        } else if input.level == "hide" {
            for dep in g.packs.iter().filter(|p| p.installed && p.enabled && p.requires.iter().any(|r| r == pack_code)) {
                let dep_active = g
                    .pack_assignments
                    .iter()
                    .any(|a| a.pack_code == dep.code && a.unit_id == input.unit_id && matches!(a.level.as_str(), "use" | "manage"));
                if dep_active {
                    return Err(ApiError::Conflict(format!(
                        "Không thể Ẩn `{}` tại đơn vị này vì gói `{}` đang được cấp quyền và phụ thuộc vào nó.",
                        pack.name, dep.name
                    )));
                }
            }
        }
        let existing_perms = g
            .pack_assignments
            .iter()
            .find(|a| a.pack_code == pack_code && a.unit_id == input.unit_id)
            .map(|a| a.permissions.clone())
            .unwrap_or_else(|| json!({}));
        let perms = input.permissions.unwrap_or(existing_perms);
        let item = PackAssignment {
            pack_code: pack_code.into(),
            unit_id: input.unit_id.clone(),
            level: input.level.clone(),
            permissions: perms,
            updated_by: actor.full_name.clone(),
            updated_at: Utc::now(),
        };
        if let Some(existing) = g
            .pack_assignments
            .iter_mut()
            .find(|a| a.pack_code == pack_code && a.unit_id == input.unit_id)
        {
            *existing = item.clone();
        } else {
            g.pack_assignments.push(item.clone());
        }
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "pack.assign".into(),
                resource_type: "pack".into(),
                resource_id: pack_code.into(),
                detail: json!({ "unit_id": input.unit_id, "level": input.level }),
                created_at: Utc::now(),
            },
        );
        Ok(item)
    }

    async fn list_approvals(&self) -> ApiResult<Vec<ApprovalItem>> {
        Ok(self.inner.read().await.approvals.clone())
    }

    async fn create_approval(&self, input: CreateApprovalInput, actor: &User) -> ApiResult<ApprovalItem> {
        if input.title.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tiêu đề hồ sơ.".into()));
        }
        let mut g = self.inner.write().await;
        let seq = g.approvals.len() + 81;
        let now = Utc::now();
        let ap = ApprovalItem {
            id: format!("ap-{}", Uuid::new_v4().simple()),
            code: format!("HS-2026-{seq:03}"),
            kind: if input.kind.trim().is_empty() { "Đề xuất công việc".into() } else { input.kind.trim().into() },
            title: input.title.trim().into(),
            requester_name: actor.full_name.clone(),
            unit_name: input.unit_name.unwrap_or_else(|| actor.unit_name.clone()),
            status: "pending".into(),
            payload: input.payload,
            submitted_at: now,
            decided_by: None,
            decision_note: None,
            decided_at: None,
        };
        g.approvals.insert(0, ap.clone());
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "approval.submit".into(),
                resource_type: "approval".into(),
                resource_id: ap.code.clone(),
                detail: json!({ "kind": ap.kind, "title": ap.title }),
                created_at: now,
            },
        );
        Ok(ap)
    }

    async fn decide_approval(&self, id: &str, input: DecideApprovalInput, actor: &User) -> ApiResult<ApprovalItem> {
        let status = match input.decision.as_str() {
            "APPROVE" => "approved",
            "REJECT" => "rejected",
            "RETURN" => "returned",
            _ => return Err(ApiError::BadRequest("Quyết định không hợp lệ.".into())),
        };
        if status != "approved" && input.note.as_deref().unwrap_or("").trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập ý kiến khi trả bổ sung hoặc từ chối.".into()));
        }
        let mut g = self.inner.write().await;
        let idx = g
            .approvals
            .iter()
            .position(|a| a.id == id || a.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy hồ sơ chờ duyệt.".into()))?;
        if g.approvals[idx].requester_name == actor.full_name && !actor.roles.iter().any(|r| r == "admin") {
            return Err(ApiError::Forbidden("Không thể tự phê duyệt hồ sơ do chính mình gửi.".into()));
        }
        g.approvals[idx].status = status.into();
        g.approvals[idx].decided_by = Some(actor.full_name.clone());
        g.approvals[idx].decision_note = input.note;
        g.approvals[idx].decided_at = Some(Utc::now());
        let out = g.approvals[idx].clone();

        if status == "approved" {
            let kind_l = out.kind.to_lowercase();
            if kind_l.contains("đề xuất") || kind_l.contains("hồi tố") {
                let is_retro = kind_l.contains("hồi tố");
                let seq = g.tasks.len() + 101;
                let assignee = out
                    .payload
                    .get("assignee_name")
                    .and_then(|v| v.as_str())
                    .unwrap_or(&out.requester_name)
                    .to_string();
                let due = out
                    .payload
                    .get("due_date")
                    .and_then(|v| v.as_str())
                    .unwrap_or("2026-12-30")
                    .to_string();
                g.tasks.insert(
                    0,
                    TaskItem {
                        id: format!("t-{}", Uuid::new_v4().simple()),
                        code: format!("CV-2026-{seq}"),
                        title: out.title.clone(),
                        description: out.payload.get("note").and_then(|v| v.as_str()).unwrap_or("").into(),
                        assignee_name: assignee,
                        unit_name: out.unit_name.clone(),
                        priority: out
                            .payload
                            .get("priority")
                            .and_then(|v| v.as_str())
                            .unwrap_or("medium")
                            .to_string(),
                        status: if is_retro { "done".into() } else { "todo".into() },
                        due_date: due,
                        progress: if is_retro { 100 } else { 0 },
                        project_id: None,
                        project_name: None,
                        created_by: actor.full_name.clone(),
                        updated_at: Utc::now(),
                    },
                );
            } else if kind_l.contains("gia hạn") {
                if let (Some(tcode), Some(new_due)) = (
                    out.payload.get("task_code").and_then(|v| v.as_str()),
                    out.payload.get("new_due_date").and_then(|v| v.as_str()),
                ) {
                    if let Some(t) = g.tasks.iter_mut().find(|t| t.code == tcode || t.id == tcode) {
                        t.due_date = new_due.to_string();
                        t.updated_at = Utc::now();
                    }
                }
            } else if kind_l.contains("hoàn thành") || kind_l.contains("nghiệm thu") {
                if let Some(tcode) = out.payload.get("task_code").and_then(|v| v.as_str()) {
                    if let Some(t) = g.tasks.iter_mut().find(|t| t.code == tcode || t.id == tcode) {
                        t.status = "done".into();
                        t.progress = 100;
                        t.updated_at = Utc::now();
                    }
                }
            }
        }

        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: format!("approval.{}", status),
                resource_type: "approval".into(),
                resource_id: out.code.clone(),
                detail: json!({ "note": out.decision_note, "kind": out.kind }),
                created_at: Utc::now(),
            },
        );
        Ok(out)
    }

    async fn list_projects(&self) -> ApiResult<Vec<ProjectItem>> {
        Ok(self.inner.read().await.projects.clone())
    }

    async fn create_project(&self, input: CreateProjectInput, actor: &User) -> ApiResult<ProjectItem> {
        if input.name.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tên dự án.".into()));
        }
        let mut g = self.inner.write().await;
        let seq = g.projects.len() + 10;
        let item = ProjectItem {
            id: format!("pr-{}", Uuid::new_v4().simple()),
            code: format!("DA-{seq:02}"),
            name: input.name.trim().into(),
            lead_name: if input.lead_name.trim().is_empty() { actor.full_name.clone() } else { input.lead_name.trim().into() },
            unit_id: actor.unit_id.clone(),
            unit_name: input.unit_name.unwrap_or_else(|| actor.unit_name.clone()),
            status: "in_progress".into(),
            health: "on_track".into(),
            start_date: input.start_date,
            end_date: input.end_date,
            progress: 0,
            tasks_done: 0,
            tasks_total: input.tasks_total.max(1),
            weekly_trend: vec![0, 5, 10],
            created_by: actor.full_name.clone(),
            updated_at: Utc::now(),
        };
        g.projects.insert(0, item.clone());
        Ok(item)
    }

    async fn update_project(&self, id: &str, input: UpdateProjectInput, _actor: &User) -> ApiResult<ProjectItem> {
        let mut g = self.inner.write().await;
        let p = g
            .projects
            .iter_mut()
            .find(|x| x.id == id || x.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy dự án.".into()))?;
        if let Some(n) = input.name { p.name = n.trim().into(); }
        if let Some(l) = input.lead_name { p.lead_name = l.trim().into(); }
        if let Some(ed) = input.end_date { p.end_date = ed; }
        if let Some(s) = input.status { p.status = s; }
        if let Some(h) = input.health { p.health = h; }
        if let Some(pr) = input.progress {
            let v = pr.clamp(0, 100);
            p.progress = v;
            if p.weekly_trend.last().copied() != Some(v) {
                p.weekly_trend.push(v);
            }
        }
        if let Some(d) = input.tasks_done { p.tasks_done = d.max(0); }
        if let Some(t) = input.tasks_total { p.tasks_total = t.max(1); }
        p.updated_at = Utc::now();
        Ok(p.clone())
    }

    async fn delete_project(&self, id: &str, actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        let before = g.projects.len();
        g.projects.retain(|p| p.id != id && p.code != id);
        if g.projects.len() == before {
            return Err(ApiError::NotFound("Không tìm thấy dự án.".into()));
        }
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "project.delete".into(),
                resource_type: "project".into(),
                resource_id: id.into(),
                detail: json!({}),
                created_at: Utc::now(),
            },
        );
        Ok(())
    }

    async fn list_documents(&self) -> ApiResult<Vec<DocumentItem>> {
        Ok(self.inner.read().await.documents.clone())
    }

    async fn get_document(&self, id: &str) -> ApiResult<DocumentItem> {
        let g = self.inner.read().await;
        g.documents
            .iter()
            .find(|d| d.id == id || d.code == id)
            .cloned()
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy tài liệu.".into()))
    }

    async fn create_document(
        &self,
        input: CreateDocumentInput,
        storage_path: Option<String>,
        size_bytes: i64,
        actor: &User,
    ) -> ApiResult<DocumentItem> {
        if input.title.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tên tài liệu.".into()));
        }
        let mut g = self.inner.write().await;
        let seq = g.documents.len() + 1;
        let doc = DocumentItem {
            id: format!("doc-{}", Uuid::new_v4().simple()),
            folder: if input.folder.trim().is_empty() { "Chung".into() } else { input.folder.trim().into() },
            code: format!("TL-2026-{seq:03}"),
            title: input.title.trim().into(),
            file_name: if input.file_name.trim().is_empty() { "tai_lieu.txt".into() } else { input.file_name.trim().into() },
            mime_type: input.mime_type.unwrap_or_else(|| "application/octet-stream".into()),
            size_bytes,
            unit_id: actor.unit_id.clone(),
            unit_name: actor.unit_name.clone(),
            linked_task_code: input.linked_task_code,
            linked_project_code: input.linked_project_code,
            storage_path,
            uploaded_by: actor.full_name.clone(),
            updated_at: Utc::now(),
        };
        g.documents.insert(0, doc.clone());
        Ok(doc)
    }

    async fn delete_document(&self, id: &str, actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        let idx = g
            .documents
            .iter()
            .position(|d| d.id == id || d.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy tài liệu.".into()))?;
        let removed = g.documents.remove(idx);
        g.trash_items.insert(
            0,
            TrashItem {
                id: format!("tr-{}", Uuid::new_v4().simple()),
                resource_type: "document".into(),
                resource_id: removed.id.clone(),
                title: format!("{} · {}", removed.code, removed.title),
                snapshot: serde_json::to_value(&removed).unwrap_or_else(|_| json!({})),
                deleted_by: actor.full_name.clone(),
                deleted_at: Utc::now(),
            },
        );
        Ok(())
    }

    async fn list_weekly_reports(&self) -> ApiResult<Vec<WeeklyReportItem>> {
        Ok(self.inner.read().await.weekly_reports.clone())
    }

    async fn create_weekly_report(&self, input: CreateWeeklyReportInput, actor: &User) -> ApiResult<WeeklyReportItem> {
        let mut g = self.inner.write().await;
        let item = WeeklyReportItem {
            id: format!("wr-{}", Uuid::new_v4().simple()),
            week_label: input.week_label,
            task_code: input.task_code,
            task_title: input.task_title,
            author_name: actor.full_name.clone(),
            unit_id: actor.unit_id.clone(),
            unit_name: actor.unit_name.clone(),
            progress: input.progress.clamp(0, 100),
            summary: input.summary,
            blockers: input.blockers,
            status: "submitted".into(),
            reviewed_by: None,
            submitted_at: Utc::now(),
        };
        g.weekly_reports.insert(0, item.clone());
        Ok(item)
    }

    async fn review_weekly_report(&self, id: &str, actor: &User) -> ApiResult<WeeklyReportItem> {
        let mut g = self.inner.write().await;
        let r = g
            .weekly_reports
            .iter_mut()
            .find(|x| x.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy báo cáo tuần.".into()))?;
        r.status = "reviewed".into();
        r.reviewed_by = Some(actor.full_name.clone());
        Ok(r.clone())
    }

    async fn list_k_scores(&self) -> ApiResult<Vec<KScoreItem>> {
        Ok(self.inner.read().await.k_scores.clone())
    }

    async fn update_k_score(&self, id: &str, input: UpdateKScoreInput, actor: &User) -> ApiResult<KScoreItem> {
        let mut g = self.inner.write().await;
        let k = g
            .k_scores
            .iter_mut()
            .find(|x| x.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy hồ sơ điểm K.".into()))?;
        if let Some(sc) = input.score {
            k.score = sc;
            k.grade = if sc >= 1.1 { "A+".into() } else if sc >= 1.0 { "A".into() } else if sc >= 0.85 { "B".into() } else { "C".into() };
        }
        if let Some(st) = input.status {
            k.status = st.clone();
            if st == "approved" {
                k.approved_by = Some(actor.full_name.clone());
            }
        }
        k.updated_at = Utc::now();
        Ok(k.clone())
    }

    async fn list_knl_evaluations(&self) -> ApiResult<Vec<KnlEvaluationItem>> {
        Ok(self.inner.read().await.knl_evaluations.clone())
    }

    async fn update_knl_evaluation(&self, id: &str, input: UpdateKnlInput, _actor: &User) -> ApiResult<KnlEvaluationItem> {
        let mut g = self.inner.write().await;
        let k = g
            .knl_evaluations
            .iter_mut()
            .find(|x| x.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy phiếu KNL.".into()))?;
        if let Some(ms) = input.manager_score { k.manager_score = Some(ms); }
        if let Some(lc) = input.level_code { k.level_code = lc; }
        if let Some(st) = input.status { k.status = st; }
        k.updated_at = Utc::now();
        Ok(k.clone())
    }

    async fn list_automations(&self) -> ApiResult<Vec<AutomationItem>> {
        Ok(self.inner.read().await.automations.clone())
    }

    async fn create_automation(&self, input: CreateAutomationInput, actor: &User) -> ApiResult<AutomationItem> {
        let mut g = self.inner.write().await;
        let item = AutomationItem {
            id: format!("au-{}", Uuid::new_v4().simple()),
            name: input.name.trim().into(),
            trigger_kind: input.trigger_kind,
            schedule_cron: input.schedule_cron,
            action_kind: input.action_kind,
            unit_id: actor.unit_id.clone(),
            enabled: true,
            last_run_at: None,
            last_status: "Chưa chạy".into(),
            run_count: 0,
            error_count: 0,
            created_by: actor.full_name.clone(),
            updated_at: Utc::now(),
        };
        g.automations.insert(0, item.clone());
        Ok(item)
    }

    async fn toggle_automation(&self, id: &str, enabled: bool, _actor: &User) -> ApiResult<AutomationItem> {
        let mut g = self.inner.write().await;
        let a = g
            .automations
            .iter_mut()
            .find(|x| x.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy luồng tự động hóa.".into()))?;
        a.enabled = enabled;
        a.updated_at = Utc::now();
        Ok(a.clone())
    }

    async fn run_automation(&self, id: &str, actor: &User) -> ApiResult<AutomationItem> {
        let mut g = self.inner.write().await;
        let a = g
            .automations
            .iter_mut()
            .find(|x| x.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy luồng tự động hóa.".into()))?;
        let now = Utc::now();
        a.run_count += 1;
        a.last_run_at = Some(now);
        a.last_status = "Thành công (chạy thủ công)".into();
        a.updated_at = now;
        let out = a.clone();
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "automation.run".into(),
                resource_type: "automation".into(),
                resource_id: out.id.clone(),
                detail: json!({ "name": out.name }),
                created_at: now,
            },
        );
        Ok(out)
    }

    async fn list_trash(&self) -> ApiResult<Vec<TrashItem>> {
        Ok(self.inner.read().await.trash_items.clone())
    }

    async fn restore_trash(&self, id: &str, actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        let idx = g
            .trash_items
            .iter()
            .position(|t| t.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy mục trong thùng rác.".into()))?;
        let item = g.trash_items.remove(idx);
        if item.resource_type == "task" {
            if let Ok(task) = serde_json::from_value::<TaskItem>(item.snapshot.clone()) {
                g.tasks.insert(0, task);
            }
        } else if item.resource_type == "document" {
            if let Ok(doc) = serde_json::from_value::<DocumentItem>(item.snapshot.clone()) {
                g.documents.insert(0, doc);
            }
        }
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "trash.restore".into(),
                resource_type: item.resource_type,
                resource_id: item.resource_id,
                detail: json!({ "title": item.title }),
                created_at: Utc::now(),
            },
        );
        Ok(())
    }

    async fn list_webhooks(&self) -> ApiResult<Vec<WebhookEndpoint>> {
        Ok(self.inner.read().await.webhooks.clone())
    }

    async fn create_webhook(&self, input: CreateWebhookInput, actor: &User) -> ApiResult<WebhookEndpoint> {
        if input.name.trim().is_empty() || input.target_url.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tên và URL đích cho webhook.".into()));
        }
        let mut g = self.inner.write().await;
        let now = Utc::now();
        let hook = WebhookEndpoint {
            id: format!("wh-{}", Uuid::new_v4().simple()),
            name: input.name.trim().into(),
            target_url: input.target_url.trim().into(),
            events: if input.events.is_empty() { vec!["task.created".into()] } else { input.events },
            enabled: true,
            last_status: "Chưa gọi".into(),
            updated_at: now,
        };
        g.webhooks.insert(0, hook.clone());
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "webhook.create".into(),
                resource_type: "webhook".into(),
                resource_id: hook.id.clone(),
                detail: json!({ "name": hook.name, "url": hook.target_url }),
                created_at: now,
            },
        );
        Ok(hook)
    }

    async fn toggle_webhook(&self, id: &str, enabled: bool, actor: &User) -> ApiResult<WebhookEndpoint> {
        let mut g = self.inner.write().await;
        let hook = g
            .webhooks
            .iter_mut()
            .find(|w| w.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy webhook.".into()))?;
        hook.enabled = enabled;
        hook.updated_at = Utc::now();
        let out = hook.clone();
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: if enabled { "webhook.enable".into() } else { "webhook.disable".into() },
                resource_type: "webhook".into(),
                resource_id: out.id.clone(),
                detail: json!({ "enabled": enabled }),
                created_at: Utc::now(),
            },
        );
        Ok(out)
    }

    async fn delete_webhook(&self, id: &str, actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        let before = g.webhooks.len();
        g.webhooks.retain(|w| w.id != id);
        if g.webhooks.len() == before {
            return Err(ApiError::NotFound("Không tìm thấy webhook.".into()));
        }
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "webhook.delete".into(),
                resource_type: "webhook".into(),
                resource_id: id.into(),
                detail: json!({}),
                created_at: Utc::now(),
            },
        );
        Ok(())
    }

    async fn record_webhook_delivery(&self, delivery: WebhookDelivery) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        if let Some(wh) = g.webhooks.iter_mut().find(|w| w.id == delivery.webhook_id) {
            wh.last_status = match delivery.status_code {
                Some(c) if delivery.success => format!("{c} OK"),
                Some(c) => format!("HTTP {c}"),
                None => "Lỗi kết nối".into(),
            };
            wh.updated_at = delivery.attempted_at;
        }
        g.webhook_deliveries.insert(0, delivery);
        Ok(())
    }

    async fn list_webhook_deliveries(&self, webhook_id: &str) -> ApiResult<Vec<WebhookDelivery>> {
        let g = self.inner.read().await;
        Ok(g.webhook_deliveries
            .iter()
            .filter(|d| d.webhook_id == webhook_id)
            .take(20)
            .cloned()
            .collect())
    }

    async fn get_menu(&self) -> ApiResult<Vec<MenuGroup>> {
        Ok(self.inner.read().await.menu.clone())
    }

    async fn save_menu(&self, groups: Vec<MenuGroup>, actor: &User) -> ApiResult<Vec<MenuGroup>> {
        let mut g = self.inner.write().await;
        g.menu = groups.clone();
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "menu.update".into(),
                resource_type: "menu".into(),
                resource_id: "default".into(),
                detail: json!({ "group_count": groups.len() }),
                created_at: Utc::now(),
            },
        );
        Ok(groups)
    }

    async fn list_audit(&self, limit: usize) -> ApiResult<Vec<AuditEvent>> {
        Ok(self.inner.read().await.audit.iter().take(limit).cloned().collect())
    }

    async fn record_audit(&self, actor: &User, action: &str, resource_type: &str, resource_id: &str, detail: Value) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: action.to_string(),
                resource_type: resource_type.to_string(),
                resource_id: resource_id.to_string(),
                detail,
                created_at: Utc::now(),
            },
        );
        Ok(())
    }

    async fn search(&self, query: &str) -> ApiResult<Vec<SearchHit>> {
        let q = query.trim().to_lowercase();
        if q.is_empty() {
            return Ok(vec![]);
        }
        let g = self.inner.read().await;
        let mut hits = Vec::new();
        for p in &g.packs {
            if p.name.to_lowercase().contains(&q) || p.code.contains(&q) || p.summary.to_lowercase().contains(&q) {
                hits.push(SearchHit {
                    kind: "pack".into(),
                    id: p.code.clone(),
                    title: p.name.clone(),
                    subtitle: format!("{} · v{}", p.category, p.version),
                    screen: "FeatureStore".into(),
                });
            }
        }
        for d in &g.datasets {
            if d.name.to_lowercase().contains(&q) || d.code.contains(&q) {
                hits.push(SearchHit {
                    kind: "dataset".into(),
                    id: d.id.clone(),
                    title: d.name.clone(),
                    subtitle: format!("Bảng dữ liệu · {}", d.code),
                    screen: "Tables".into(),
                });
            }
        }
        for t in &g.tasks {
            if t.title.to_lowercase().contains(&q) || t.code.to_lowercase().contains(&q) {
                hits.push(SearchHit {
                    kind: "task".into(),
                    id: t.id.clone(),
                    title: format!("{} · {}", t.code, t.title),
                    subtitle: format!("{} · Hạn {}", t.assignee_name, t.due_date),
                    screen: "GvData".into(),
                });
            }
        }
        Ok(hits)
    }

    async fn list_task_comments(&self, task_id: &str) -> ApiResult<Vec<TaskComment>> {
        let g = self.inner.read().await;
        Ok(g.task_comments.iter().filter(|c| c.task_id == task_id).cloned().collect())
    }

    async fn add_task_comment(&self, task_id: &str, input: CreateCommentInput, actor: &User) -> ApiResult<TaskComment> {
        if input.body.trim().is_empty() {
            return Err(ApiError::BadRequest("Nội dung bình luận không được trống.".into()));
        }
        let mut g = self.inner.write().await;
        let item = TaskComment {
            id: format!("cm-{}", Uuid::new_v4().simple()),
            task_id: task_id.into(),
            author_id: actor.id.clone(),
            author_name: actor.full_name.clone(),
            body: input.body.trim().into(),
            created_at: Utc::now(),
        };
        g.task_comments.push(item.clone());
        Ok(item)
    }

    async fn list_task_checklists(&self, task_id: &str) -> ApiResult<Vec<TaskChecklistItem>> {
        let g = self.inner.read().await;
        Ok(g.task_checklists.iter().filter(|c| c.task_id == task_id).cloned().collect())
    }

    async fn add_task_checklist(&self, task_id: &str, input: CreateChecklistInput, _actor: &User) -> ApiResult<TaskChecklistItem> {
        if input.title.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập nội dung đầu mục.".into()));
        }
        let mut g = self.inner.write().await;
        let pos = g.task_checklists.iter().filter(|c| c.task_id == task_id).count() as i32;
        let item = TaskChecklistItem {
            id: format!("ck-{}", Uuid::new_v4().simple()),
            task_id: task_id.into(),
            title: input.title.trim().into(),
            done: false,
            position: pos,
        };
        g.task_checklists.push(item.clone());
        Ok(item)
    }

    async fn toggle_task_checklist(&self, task_id: &str, item_id: &str, done: bool, _actor: &User) -> ApiResult<TaskChecklistItem> {
        let mut g = self.inner.write().await;
        let item = g
            .task_checklists
            .iter_mut()
            .find(|c| c.id == item_id && c.task_id == task_id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy mục checklist.".into()))?;
        item.done = done;
        let out = item.clone();
        let total = g.task_checklists.iter().filter(|c| c.task_id == task_id).count();
        let done_cnt = g.task_checklists.iter().filter(|c| c.task_id == task_id && c.done).count();
        if let Some(pct) = (done_cnt * 100).checked_div(total) {
            if let Some(t) = g.tasks.iter_mut().find(|t| t.id == task_id) {
                t.progress = pct as i32;
                t.updated_at = Utc::now();
            }
        }
        Ok(out)
    }

    async fn delete_task_checklist(&self, task_id: &str, item_id: &str, _actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        g.task_checklists.retain(|c| !(c.id == item_id && c.task_id == task_id));
        Ok(())
    }

    async fn run_scheduled_automations(&self) -> ApiResult<usize> {
        let mut g = self.inner.write().await;
        let today = Utc::now().format("%Y-%m-%d").to_string();
        let overdue = g.tasks.iter().filter(|t| t.status != "done" && t.due_date <= today).count();
        let mut ran = 0usize;
        for a in g.automations.iter_mut().filter(|a| a.enabled && a.trigger_kind == "schedule") {
            a.run_count += 1;
            a.last_run_at = Some(Utc::now());
            a.last_status = format!("Đã quét {overdue} việc sắp/quá hạn");
            ran += 1;
        }
        Ok(ran)
    }

    async fn list_notifications(&self, user_id: &str) -> ApiResult<Vec<NotificationItem>> {
        let g = self.inner.read().await;
        Ok(g.notifications.iter().filter(|n| n.user_id == user_id).take(50).cloned().collect())
    }

    async fn create_notification(&self, user_id: &str, title: &str, body: &str, kind: &str, link_screen: &str) -> ApiResult<NotificationItem> {
        let mut g = self.inner.write().await;
        let item = NotificationItem {
            id: format!("ntf-{}", Uuid::new_v4().simple()),
            user_id: user_id.into(),
            title: title.into(),
            body: body.into(),
            kind: kind.into(),
            link_screen: link_screen.into(),
            is_read: false,
            created_at: Utc::now(),
        };
        g.notifications.insert(0, item.clone());
        Ok(item)
    }

    async fn mark_notification_read(&self, user_id: &str, id: &str) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        if let Some(n) = g.notifications.iter_mut().find(|n| n.id == id && n.user_id == user_id) {
            n.is_read = true;
        }
        Ok(())
    }

    async fn mark_all_notifications_read(&self, user_id: &str) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        for n in g.notifications.iter_mut().filter(|n| n.user_id == user_id) {
            n.is_read = true;
        }
        Ok(())
    }

    async fn list_leave_requests(&self) -> ApiResult<Vec<LeaveRequestItem>> {
        Ok(self.inner.read().await.leave_requests.clone())
    }

    async fn create_leave_request(&self, input: CreateLeaveRequestInput, actor: &User) -> ApiResult<LeaveRequestItem> {
        let mut g = self.inner.write().await;
        let seq = g.leave_requests.len() + 1;
        let item = LeaveRequestItem {
            id: format!("lv-{}", Uuid::new_v4().simple()),
            code: format!("NP-2026-{seq:03}"),
            employee_id: actor.id.clone(),
            employee_name: actor.full_name.clone(),
            unit_name: actor.unit_name.clone(),
            leave_type: input.leave_type,
            start_date: input.start_date,
            end_date: input.end_date,
            days: input.days.max(0.5),
            reason: input.reason,
            status: "pending".into(),
            reviewed_by: None,
            decision_note: None,
            created_at: Utc::now(),
        };
        g.leave_requests.insert(0, item.clone());
        Ok(item)
    }

    async fn decide_leave_request(&self, id: &str, input: DecideLeaveInput, actor: &User) -> ApiResult<LeaveRequestItem> {
        let st = match input.decision.as_str() {
            "APPROVE" => "approved",
            "REJECT" => "rejected",
            _ => return Err(ApiError::BadRequest("Quyết định phải là APPROVE hoặc REJECT.".into())),
        };
        let mut g = self.inner.write().await;
        let lv = g
            .leave_requests
            .iter_mut()
            .find(|x| x.id == id || x.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy đơn nghỉ phép.".into()))?;
        lv.status = st.into();
        lv.reviewed_by = Some(actor.full_name.clone());
        lv.decision_note = input.note;
        Ok(lv.clone())
    }

    async fn list_room_bookings(&self) -> ApiResult<Vec<RoomBookingItem>> {
        Ok(self.inner.read().await.room_bookings.clone())
    }

    async fn create_room_booking(&self, input: CreateRoomBookingInput, actor: &User) -> ApiResult<RoomBookingItem> {
        if input.start_time >= input.end_time {
            return Err(ApiError::BadRequest("Giờ kết thúc phải sau giờ bắt đầu.".into()));
        }
        let mut g = self.inner.write().await;
        let conflict = g.room_bookings.iter().any(|b| {
            b.status == "confirmed"
                && b.room_name == input.room_name
                && b.booking_date == input.booking_date
                && b.start_time < input.end_time
                && input.start_time < b.end_time
        });
        if conflict {
            return Err(ApiError::Conflict(format!(
                "Phòng `{}` đã có lịch đặt trùng khung giờ {}–{} ngày {}.",
                input.room_name, input.start_time, input.end_time, input.booking_date
            )));
        }
        let seq = g.room_bookings.len() + 1;
        let item = RoomBookingItem {
            id: format!("rb-{}", Uuid::new_v4().simple()),
            code: format!("PH-2026-{seq:03}"),
            room_name: input.room_name,
            title: input.title,
            booked_by_id: actor.id.clone(),
            booked_by_name: actor.full_name.clone(),
            unit_name: actor.unit_name.clone(),
            booking_date: input.booking_date,
            start_time: input.start_time,
            end_time: input.end_time,
            attendees: input.attendees.max(1),
            status: "confirmed".into(),
            created_at: Utc::now(),
        };
        g.room_bookings.insert(0, item.clone());
        Ok(item)
    }

    async fn delete_room_booking(&self, id: &str, _actor: &User) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        let before = g.room_bookings.len();
        g.room_bookings.retain(|b| b.id != id && b.code != id);
        if g.room_bookings.len() == before {
            return Err(ApiError::NotFound("Không tìm thấy lịch đặt phòng.".into()));
        }
        Ok(())
    }

    async fn list_langbot_bots(&self, user: &User) -> ApiResult<Vec<LangBotItem>> {
        let g = self.inner.read().await;
        Ok(g.langbot_bots
            .iter()
            .filter(|b| bot_visible_to_user(b, user))
            .map(|b| {
                let mut item = b.clone();
                item.can_manage = bot_manageable_by_user(b, user);
                item
            })
            .collect())
    }

    async fn get_langbot_bot(&self, id: &str, user: &User) -> ApiResult<LangBotItem> {
        let g = self.inner.read().await;
        let b = g
            .langbot_bots
            .iter()
            .find(|x| x.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy con Bot LangBot.".into()))?;
        if !bot_visible_to_user(b, user) {
            return Err(ApiError::Forbidden("Bạn không có quyền truy cập con Bot này.".into()));
        }
        let mut item = b.clone();
        item.can_manage = bot_manageable_by_user(b, user);
        Ok(item)
    }

    async fn create_langbot_bot(&self, mut bot: LangBotItem, actor: &User) -> ApiResult<LangBotItem> {
        let mut g = self.inner.write().await;
        bot.can_manage = bot_manageable_by_user(&bot, actor);
        g.langbot_bots.insert(0, bot.clone());
        g.audit.insert(
            0,
            AuditEvent {
                id: Uuid::new_v4().to_string(),
                actor_id: actor.id.clone(),
                actor_name: actor.full_name.clone(),
                action: "langbot.bot.create".into(),
                resource_type: "langbot_bot".into(),
                resource_id: bot.id.clone(),
                detail: json!({ "name": bot.name, "scope": bot.scope, "unit_id": bot.unit_id }),
                created_at: Utc::now(),
            },
        );
        Ok(bot)
    }

    async fn update_langbot_bot(
        &self,
        id: &str,
        input: UpdateLangBotInput,
        pipeline_uuid: Option<String>,
        actor: &User,
    ) -> ApiResult<LangBotItem> {
        let mut g = self.inner.write().await;
        let idx = g
            .langbot_bots
            .iter()
            .position(|x| x.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy con Bot LangBot.".into()))?;
        if !bot_manageable_by_user(&g.langbot_bots[idx], actor) {
            return Err(ApiError::Forbidden("Bạn không có quyền chỉnh sửa con Bot này.".into()));
        }
        let b = &mut g.langbot_bots[idx];
        if let Some(name) = input.name.filter(|s| !s.trim().is_empty()) {
            b.name = name.trim().to_string();
        }
        if let Some(desc) = input.description {
            b.description = desc.trim().to_string();
        }
        if let Some(mu) = input.model_uuid {
            b.model_uuid = mu.trim().to_string();
        }
        if let Some(mn) = input.model_name.filter(|s| !s.trim().is_empty()) {
            b.model_name = mn.trim().to_string();
        }
        if let Some(sp) = input.system_prompt {
            b.system_prompt = sp.trim().to_string();
        }
        if let Some(en) = input.enabled {
            b.enabled = en;
        }
        if let Some(pu) = pipeline_uuid {
            b.pipeline_uuid = Some(pu);
        }
        b.updated_at = Utc::now();
        let mut out = b.clone();
        out.can_manage = true;
        Ok(out)
    }

    async fn delete_langbot_bot(&self, id: &str, actor: &User) -> ApiResult<Option<String>> {
        let mut g = self.inner.write().await;
        let idx = g
            .langbot_bots
            .iter()
            .position(|x| x.id == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy con Bot LangBot.".into()))?;
        if !bot_manageable_by_user(&g.langbot_bots[idx], actor) {
            return Err(ApiError::Forbidden("Bạn không có quyền xóa con Bot này.".into()));
        }
        let removed = g.langbot_bots.remove(idx);
        g.pack_bot_bindings.retain(|b| b.bot_id != id);
        g.langbot_messages.retain(|m| m.bot_id != id);
        Ok(removed.pipeline_uuid)
    }

    async fn list_pack_bot_bindings(&self, user: &User) -> ApiResult<Vec<PackBotBinding>> {
        let g = self.inner.read().await;
        let is_admin = user.roles.iter().any(|r| r == "admin");
        Ok(g.pack_bot_bindings
            .iter()
            .filter(|b| match b.scope.as_str() {
                "company" => true,
                "unit" => is_admin || b.target_id == user.unit_id,
                "user" => b.target_id == user.id,
                _ => false,
            })
            .cloned()
            .collect())
    }

    async fn save_pack_bot_binding(
        &self,
        pack_code: &str,
        input: SavePackBotBindingInput,
        actor: &User,
    ) -> ApiResult<PackBotBinding> {
        let is_admin = actor.roles.iter().any(|r| r == "admin");
        let is_mgr = actor.roles.iter().any(|r| r == "manager" || r == "director");
        let (scope, target_id) = match input.scope.as_str() {
            "company" => {
                if !is_admin {
                    return Err(ApiError::Forbidden("Chỉ Quản trị hệ thống mới được gắn Bot mặc định toàn Công ty.".into()));
                }
                ("company".to_string(), "ALL".to_string())
            }
            "unit" => {
                if !is_admin && !is_mgr {
                    return Err(ApiError::Forbidden("Chỉ Trưởng đơn vị hoặc Quản trị mới được gắn Bot mặc định cho đơn vị.".into()));
                }
                ("unit".to_string(), actor.unit_id.clone())
            }
            "user" => ("user".to_string(), actor.id.clone()),
            other => return Err(ApiError::BadRequest(format!("Phạm vi gắn Bot không hợp lệ: `{other}`."))),
        };

        let mut g = self.inner.write().await;
        if !g.packs.iter().any(|p| p.code == pack_code) {
            return Err(ApiError::NotFound("Không tìm thấy gói tính năng.".into()));
        }
        let bot = g
            .langbot_bots
            .iter()
            .find(|b| b.id == input.bot_id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy con Bot LangBot đã chọn.".into()))?;
        if !bot_visible_to_user(bot, actor) {
            return Err(ApiError::Forbidden("Bạn không có quyền sử dụng con Bot này.".into()));
        }
        if scope == "company" && bot.scope != "company" {
            return Err(ApiError::BadRequest("Gắn mặc định toàn Công ty chỉ chấp nhận Bot phạm vi Công ty.".into()));
        }
        if scope == "unit" && bot.scope == "personal" {
            return Err(ApiError::BadRequest("Không thể gắn Bot cá nhân làm mặc định cho cả đơn vị.".into()));
        }

        let now = Utc::now();
        if let Some(existing) = g
            .pack_bot_bindings
            .iter_mut()
            .find(|x| x.pack_code == pack_code && x.scope == scope && x.target_id == target_id)
        {
            existing.bot_id = input.bot_id;
            existing.enabled = input.enabled;
            existing.updated_by = actor.full_name.clone();
            existing.updated_at = now;
            return Ok(existing.clone());
        }
        let item = PackBotBinding {
            id: format!("pbb-{}", Uuid::new_v4().simple()),
            pack_code: pack_code.to_string(),
            scope,
            target_id,
            bot_id: input.bot_id,
            enabled: input.enabled,
            updated_by: actor.full_name.clone(),
            updated_at: now,
        };
        g.pack_bot_bindings.push(item.clone());
        Ok(item)
    }

    async fn delete_pack_bot_binding(&self, pack_code: &str, scope: &str, actor: &User) -> ApiResult<()> {
        let is_admin = actor.roles.iter().any(|r| r == "admin");
        let is_mgr = actor.roles.iter().any(|r| r == "manager" || r == "director");
        let target_id = match scope {
            "company" => {
                if !is_admin {
                    return Err(ApiError::Forbidden("Chỉ Quản trị hệ thống mới được gỡ liên kết toàn Công ty.".into()));
                }
                "ALL".to_string()
            }
            "unit" => {
                if !is_admin && !is_mgr {
                    return Err(ApiError::Forbidden("Chỉ Trưởng đơn vị hoặc Quản trị mới được gỡ liên kết đơn vị.".into()));
                }
                actor.unit_id.clone()
            }
            _ => actor.id.clone(),
        };
        let mut g = self.inner.write().await;
        g.pack_bot_bindings
            .retain(|b| !(b.pack_code == pack_code && b.scope == scope && b.target_id == target_id));
        Ok(())
    }

    async fn list_langbot_messages(
        &self,
        user_id: &str,
        bot_id: &str,
        pack_code: &str,
    ) -> ApiResult<Vec<LangBotChatMessage>> {
        let g = self.inner.read().await;
        Ok(g.langbot_messages
            .iter()
            .filter(|m| m.user_id == user_id && m.bot_id == bot_id && m.pack_code == pack_code)
            .cloned()
            .collect())
    }

    async fn append_langbot_message(&self, msg: LangBotChatMessage) -> ApiResult<LangBotChatMessage> {
        let mut g = self.inner.write().await;
        g.langbot_messages.push(msg.clone());
        Ok(msg)
    }

    async fn clear_langbot_messages(&self, user_id: &str, bot_id: &str, pack_code: &str) -> ApiResult<()> {
        let mut g = self.inner.write().await;
        g.langbot_messages
            .retain(|m| !(m.user_id == user_id && m.bot_id == bot_id && m.pack_code == pack_code));
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn admin_actor() -> User {
        User {
            id: "u-admin".into(),
            username: "quan.tm".into(),
            full_name: "Trần Minh Quân".into(),
            avatar: "TQ".into(),
            title: "Quản trị hệ thống".into(),
            unit_id: "P-CNTT".into(),
            unit_name: "Phòng CNTT".into(),
            roles: vec!["admin".into()],
            active: true,
        }
    }

    #[tokio::test]
    async fn standalone_pack_installs_without_dependencies() {
        let store = MemoryStore::seeded();
        let actor = admin_actor();
        let res = store.install_pack("langbot", false, &actor).await.unwrap();
        assert!(res.pack.installed && res.pack.enabled);
        assert_eq!(res.affected, vec!["langbot".to_string()]);
    }

    #[tokio::test]
    async fn dependency_enforcement_and_cascade_work_end_to_end() {
        let store = MemoryStore::seeded();
        let actor = admin_actor();

        // 1. Disabling `giao_viec` without cascade must fail because `du_an` and `phe_duyet_viec` depend on it
        let err = store.toggle_pack("giao_viec", false, false, &actor).await;
        assert!(matches!(err, Err(ApiError::Conflict(_))));

        // 2. Disabling `giao_viec` with cascade disables all active dependents together
        let res = store.toggle_pack("giao_viec", false, true, &actor).await.unwrap();
        assert!(!res.pack.enabled);
        assert!(res.affected.contains(&"du_an".to_string()));
        assert!(res.affected.contains(&"phe_duyet_viec".to_string()));
        assert!(res.affected.contains(&"giao_viec".to_string()));

        // 3. Installing `bao_cao_tuan` without `install_dependencies` must fail when `giao_viec` is disabled
        let err2 = store.install_pack("bao_cao_tuan", false, &actor).await;
        assert!(matches!(err2, Err(ApiError::Conflict(_))));

        // 4. Installing `hoi_to` WITH `install_dependencies = true` activates `giao_viec` -> `phe_duyet_viec` -> `hoi_to`
        let res2 = store.install_pack("hoi_to", true, &actor).await.unwrap();
        assert!(res2.pack.installed && res2.pack.enabled);
        assert_eq!(
            res2.affected,
            vec!["giao_viec".to_string(), "phe_duyet_viec".to_string(), "hoi_to".to_string()]
        );
    }

    #[tokio::test]
    async fn company_policy_and_user_self_install_work_end_to_end() {
        let store = MemoryStore::seeded();
        let admin = admin_actor();
        let employee = User {
            id: "u-cv".into(),
            username: "ha.pt".into(),
            full_name: "Phạm Thu Hà".into(),
            avatar: "PH".into(),
            title: "Chuyên viên".into(),
            unit_id: "P-TH".into(),
            unit_name: "Phòng Tổng hợp".into(),
            roles: vec!["employee".into()],
            active: true,
        };

        // 1. Preinstalled pack (`bang_du_lieu`) is available to employee and cannot be self-uninstalled
        let packs = store.list_packs_for_user(&employee).await.unwrap();
        let bd = packs.iter().find(|p| p.code == "bang_du_lieu").unwrap();
        assert!(bd.effective_available);
        assert_eq!(bd.install_source, "company");
        let err = store.user_uninstall_pack("bang_du_lieu", false, &employee).await;
        assert!(matches!(err, Err(ApiError::Forbidden(_))));

        // 2. Blocked pack (`hoi_to`) cannot be self-installed by employee
        let err_blocked = store.user_install_pack("hoi_to", true, &employee).await;
        assert!(matches!(err_blocked, Err(ApiError::Forbidden(_))));

        // 3. Self-service pack (`nhap_xuat`) can be self-installed by employee (since `bang_du_lieu` is preinstalled)
        let res = store.user_install_pack("nhap_xuat", false, &employee).await.unwrap();
        assert!(res.pack.user_installed && res.pack.effective_available);
        assert_eq!(res.pack.install_source, "self");

        // 4. Employee can self-uninstall `nhap_xuat`
        let res_un = store.user_uninstall_pack("nhap_xuat", false, &employee).await.unwrap();
        assert!(!res_un.pack.user_installed && !res_un.pack.effective_available);

        // 5. Admin blocking `bang_du_lieu` without cascade must fail because `nhap_xuat` & `thung_rac` depend on it
        let err_block = store.update_pack_policy("bang_du_lieu", "blocked", false, &admin).await;
        assert!(matches!(err_block, Err(ApiError::Conflict(_))));

        // 6. Admin blocking with cascade blocks `bang_du_lieu`, `nhap_xuat`, and `thung_rac`
        let res_block = store.update_pack_policy("bang_du_lieu", "blocked", true, &admin).await.unwrap();
        assert_eq!(res_block.pack.company_policy, "blocked");
        assert!(res_block.affected.contains(&"nhap_xuat".to_string()));
        assert!(res_block.affected.contains(&"thung_rac".to_string()));
    }
}
