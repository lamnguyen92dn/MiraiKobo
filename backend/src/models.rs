use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;

fn default_true() -> bool {
    true
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct User {
    pub id: String,
    pub username: String,
    pub full_name: String,
    pub avatar: String,
    pub title: String,
    pub unit_id: String,
    pub unit_name: String,
    pub roles: Vec<String>,
    #[serde(default = "default_true")]
    pub active: bool,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateUserInput {
    pub username: String,
    pub full_name: String,
    pub password: String,
    pub title: String,
    pub unit_id: String,
    pub roles: Vec<String>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct UpdateUserInput {
    pub full_name: Option<String>,
    pub title: Option<String>,
    pub unit_id: Option<String>,
    pub roles: Option<Vec<String>>,
    pub active: Option<bool>,
    pub reset_password: Option<String>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct ChangePasswordInput {
    pub current_password: String,
    pub new_password: String,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateUnitInput {
    pub code: String,
    pub name: String,
    pub head_name: String,
}

#[derive(Clone, Debug)]
pub struct UserRecord {
    pub user: User,
    pub password_hash: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SessionInfo {
    pub token: String,
    pub csrf_token: String,
    pub user: User,
    pub expires_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct DataConnection {
    pub id: String,
    pub name: String,
    pub kind: String,
    pub host_code: String,
    pub endpoint: String,
    pub sync_mode: String,
    pub status: String,
    pub tables_synced: i32,
    pub last_sync_at: Option<DateTime<Utc>>,
    pub created_by: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateConnectionInput {
    pub name: String,
    pub kind: String,
    pub host_code: String,
    pub endpoint: String,
    #[serde(default = "default_sync_mode")]
    pub sync_mode: String,
}

fn default_sync_mode() -> String {
    "sync".to_string()
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct DatasetField {
    pub key: String,
    pub label: String,
    pub field_type: String,
    #[serde(default)]
    pub required: bool,
    #[serde(default)]
    pub read_only: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Dataset {
    pub id: String,
    pub code: String,
    pub name: String,
    pub kind: String,
    pub unit_id: String,
    pub pack_code: Option<String>,
    pub fields: Vec<DatasetField>,
    pub row_count: i64,
    pub created_by: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateDatasetInput {
    pub code: String,
    pub name: String,
    #[serde(default = "default_dataset_kind")]
    pub kind: String,
    pub pack_code: Option<String>,
    #[serde(default)]
    pub fields: Vec<DatasetField>,
}

fn default_dataset_kind() -> String {
    "internal".to_string()
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct DatasetRow {
    pub id: String,
    pub dataset_id: String,
    pub unit_id: String,
    pub data: Value,
    pub created_by: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct UpsertRowInput {
    pub data: Value,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct PackLink {
    pub code: String,
    pub note: String,
}

fn default_company_policy() -> String {
    "self_service".to_string()
}

fn default_install_source() -> String {
    "none".to_string()
}

fn default_unit_level() -> String {
    "use".to_string()
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct FeaturePack {
    pub code: String,
    pub name: String,
    pub category: String,
    pub version: String,
    pub publisher: String,
    pub status: String,
    pub installed: bool,
    pub enabled: bool,
    pub units_count: i32,
    pub screens: Vec<String>,
    pub summary: String,
    pub integration_url: Option<String>,
    #[serde(default)]
    pub open_screen: Option<String>,
    #[serde(default)]
    pub standalone: bool,
    #[serde(default)]
    pub requires: Vec<String>,
    #[serde(default)]
    pub enhances: Vec<PackLink>,
    /// Company-wide governance policy: "preinstalled" | "self_service" | "blocked"
    #[serde(default = "default_company_policy")]
    pub company_policy: String,
    /// Whether the current user has self-installed this pack
    #[serde(default)]
    pub user_installed: bool,
    /// Whether the current user can actively use/open this pack right now
    #[serde(default)]
    pub effective_available: bool,
    /// Origin of availability for current user: "company" | "self" | "none" | "blocked" | "unit_hidden"
    #[serde(default = "default_install_source")]
    pub install_source: String,
    /// Resolved unit assignment level for current user: "use" | "manage" | "hide"
    #[serde(default = "default_unit_level")]
    pub unit_level: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct UpdatePackPolicyInput {
    pub company_policy: String,
    #[serde(default)]
    pub cascade: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct PackActionResult {
    #[serde(flatten)]
    pub pack: FeaturePack,
    pub affected: Vec<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct TaskItem {
    pub id: String,
    pub code: String,
    pub title: String,
    #[serde(default)]
    pub description: String,
    pub assignee_name: String,
    pub unit_name: String,
    pub priority: String,
    pub status: String,
    pub due_date: String,
    pub progress: i32,
    #[serde(default)]
    pub project_id: Option<String>,
    pub project_name: Option<String>,
    pub created_by: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateTaskInput {
    pub title: String,
    #[serde(default)]
    pub description: String,
    pub assignee_name: String,
    pub unit_name: Option<String>,
    #[serde(default = "default_priority")]
    pub priority: String,
    pub due_date: String,
    pub project_id: Option<String>,
    pub project_name: Option<String>,
}

fn default_priority() -> String {
    "medium".to_string()
}

#[derive(Clone, Debug, Deserialize)]
pub struct UpdateTaskInput {
    pub title: Option<String>,
    pub description: Option<String>,
    pub assignee_name: Option<String>,
    pub due_date: Option<String>,
    pub status: Option<String>,
    pub progress: Option<i32>,
    pub priority: Option<String>,
    pub project_id: Option<String>,
    pub project_name: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct TaskComment {
    pub id: String,
    pub task_id: String,
    pub author_id: String,
    pub author_name: String,
    pub body: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateCommentInput {
    pub body: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct TaskChecklistItem {
    pub id: String,
    pub task_id: String,
    pub title: String,
    pub done: bool,
    pub position: i32,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateChecklistInput {
    pub title: String,
}

#[derive(Clone, Debug, Deserialize)]
pub struct UpdateChecklistInput {
    pub done: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ApprovalItem {
    pub id: String,
    pub code: String,
    pub kind: String,
    pub title: String,
    pub requester_name: String,
    pub unit_name: String,
    pub status: String,
    #[serde(default)]
    pub payload: Value,
    pub submitted_at: DateTime<Utc>,
    pub decided_by: Option<String>,
    pub decision_note: Option<String>,
    pub decided_at: Option<DateTime<Utc>>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateApprovalInput {
    pub kind: String,
    pub title: String,
    pub unit_name: Option<String>,
    #[serde(default)]
    pub payload: Value,
}

#[derive(Clone, Debug, Deserialize)]
pub struct DecideApprovalInput {
    pub decision: String,
    pub note: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct OrgUnit {
    pub id: String,
    pub code: String,
    pub name: String,
    pub parent_id: Option<String>,
    pub head_name: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct PackAssignment {
    pub pack_code: String,
    pub unit_id: String,
    pub level: String,
    #[serde(default)]
    pub permissions: Value,
    pub updated_by: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct SavePackAssignmentInput {
    pub unit_id: String,
    pub level: String,
    #[serde(default)]
    pub permissions: Option<Value>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct ProjectItem {
    pub id: String,
    pub code: String,
    pub name: String,
    pub lead_name: String,
    pub unit_id: String,
    pub unit_name: String,
    pub status: String,
    pub health: String,
    pub start_date: String,
    pub end_date: String,
    pub progress: i32,
    pub tasks_done: i32,
    pub tasks_total: i32,
    #[serde(default)]
    pub weekly_trend: Vec<i32>,
    pub created_by: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateProjectInput {
    pub name: String,
    pub lead_name: String,
    pub unit_name: Option<String>,
    pub start_date: String,
    pub end_date: String,
    #[serde(default)]
    pub tasks_total: i32,
}

#[derive(Clone, Debug, Deserialize)]
pub struct UpdateProjectInput {
    pub name: Option<String>,
    pub lead_name: Option<String>,
    pub end_date: Option<String>,
    pub status: Option<String>,
    pub health: Option<String>,
    pub progress: Option<i32>,
    pub tasks_done: Option<i32>,
    pub tasks_total: Option<i32>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct DocumentItem {
    pub id: String,
    pub folder: String,
    pub code: String,
    pub title: String,
    pub file_name: String,
    pub mime_type: String,
    pub size_bytes: i64,
    pub unit_id: String,
    pub unit_name: String,
    pub linked_task_code: Option<String>,
    pub linked_project_code: Option<String>,
    #[serde(default)]
    pub storage_path: Option<String>,
    pub uploaded_by: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateDocumentInput {
    pub folder: String,
    pub title: String,
    pub file_name: String,
    pub content_base64: Option<String>,
    pub mime_type: Option<String>,
    pub linked_task_code: Option<String>,
    pub linked_project_code: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct WeeklyReportItem {
    pub id: String,
    pub week_label: String,
    pub task_code: String,
    pub task_title: String,
    pub author_name: String,
    pub unit_id: String,
    pub unit_name: String,
    pub progress: i32,
    pub summary: String,
    pub blockers: String,
    pub status: String,
    pub reviewed_by: Option<String>,
    pub submitted_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateWeeklyReportInput {
    pub week_label: String,
    pub task_code: String,
    pub task_title: String,
    pub progress: i32,
    pub summary: String,
    #[serde(default)]
    pub blockers: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct KScoreItem {
    pub id: String,
    pub period: String,
    pub employee_name: String,
    pub unit_id: String,
    pub unit_name: String,
    pub tasks_completed: i32,
    pub on_time_rate: f64,
    pub score: f64,
    pub grade: String,
    pub status: String,
    pub approved_by: Option<String>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct UpdateKScoreInput {
    pub score: Option<f64>,
    pub status: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct KnlEvaluationItem {
    pub id: String,
    pub period: String,
    pub employee_name: String,
    pub unit_id: String,
    pub unit_name: String,
    pub level_code: String,
    pub pi_index: f64,
    pub self_score: f64,
    pub manager_score: Option<f64>,
    pub status: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct UpdateKnlInput {
    pub manager_score: Option<f64>,
    pub level_code: Option<String>,
    pub status: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AutomationItem {
    pub id: String,
    pub name: String,
    pub trigger_kind: String,
    pub schedule_cron: Option<String>,
    pub action_kind: String,
    pub unit_id: String,
    pub enabled: bool,
    pub last_run_at: Option<DateTime<Utc>>,
    pub last_status: String,
    pub run_count: i32,
    pub error_count: i32,
    pub created_by: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateAutomationInput {
    pub name: String,
    pub trigger_kind: String,
    pub schedule_cron: Option<String>,
    pub action_kind: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct TrashItem {
    pub id: String,
    pub resource_type: String,
    pub resource_id: String,
    pub title: String,
    pub snapshot: Value,
    pub deleted_by: String,
    pub deleted_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct WebhookDelivery {
    pub id: String,
    pub webhook_id: String,
    pub event_name: String,
    pub status_code: Option<i32>,
    pub success: bool,
    pub response_excerpt: String,
    pub attempted_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct WebhookEndpoint {
    pub id: String,
    pub name: String,
    pub target_url: String,
    pub events: Vec<String>,
    pub enabled: bool,
    pub last_status: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateWebhookInput {
    pub name: String,
    pub target_url: String,
    #[serde(default)]
    pub events: Vec<String>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct ToggleWebhookInput {
    pub enabled: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct MenuItem {
    pub key: String,
    pub label: String,
    pub icon: String,
    pub screen: String,
    pub badge: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct MenuGroup {
    pub id: String,
    pub label: String,
    pub items: Vec<MenuItem>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AuditEvent {
    pub id: String,
    pub actor_id: String,
    pub actor_name: String,
    pub action: String,
    pub resource_type: String,
    pub resource_id: String,
    pub detail: Value,
    pub created_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SearchHit {
    pub kind: String,
    pub id: String,
    pub title: String,
    pub subtitle: String,
    pub screen: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct NotificationItem {
    pub id: String,
    pub user_id: String,
    pub title: String,
    pub body: String,
    pub kind: String,
    pub link_screen: String,
    pub is_read: bool,
    pub created_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct DataSyncRun {
    pub id: String,
    pub connection_id: String,
    pub dataset_id: Option<String>,
    pub source_table: String,
    pub status: String,
    pub rows_synced: i32,
    pub message: String,
    pub ran_by: String,
    pub ran_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct LeaveRequestItem {
    pub id: String,
    pub code: String,
    pub employee_id: String,
    pub employee_name: String,
    pub unit_name: String,
    pub leave_type: String,
    pub start_date: String,
    pub end_date: String,
    pub days: f64,
    pub reason: String,
    pub status: String,
    pub reviewed_by: Option<String>,
    pub decision_note: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateLeaveRequestInput {
    pub leave_type: String,
    pub start_date: String,
    pub end_date: String,
    pub days: f64,
    #[serde(default)]
    pub reason: String,
}

#[derive(Clone, Debug, Deserialize)]
pub struct DecideLeaveInput {
    pub decision: String,
    pub note: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct RoomBookingItem {
    pub id: String,
    pub code: String,
    pub room_name: String,
    pub title: String,
    pub booked_by_id: String,
    pub booked_by_name: String,
    pub unit_name: String,
    pub booking_date: String,
    pub start_time: String,
    pub end_time: String,
    pub attendees: i32,
    pub status: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateRoomBookingInput {
    pub room_name: String,
    pub title: String,
    pub booking_date: String,
    pub start_time: String,
    pub end_time: String,
    #[serde(default = "default_attendees")]
    pub attendees: i32,
}

fn default_attendees() -> i32 {
    4
}

fn default_bot_scope() -> String {
    "personal".to_string()
}

fn default_binding_scope() -> String {
    "user".to_string()
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct LangBotItem {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub description: String,
    /// "company" | "unit" | "personal"
    pub scope: String,
    pub unit_id: Option<String>,
    pub unit_name: Option<String>,
    pub owner_user_id: String,
    pub owner_name: String,
    #[serde(default)]
    pub model_uuid: String,
    #[serde(default)]
    pub model_name: String,
    #[serde(default)]
    pub system_prompt: String,
    pub pipeline_uuid: Option<String>,
    pub enabled: bool,
    /// Computed for the requesting user (not persisted)
    #[serde(default)]
    pub can_manage: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct CreateLangBotInput {
    pub name: String,
    #[serde(default)]
    pub description: String,
    #[serde(default = "default_bot_scope")]
    pub scope: String,
    pub unit_id: Option<String>,
    #[serde(default)]
    pub model_uuid: String,
    #[serde(default)]
    pub model_name: String,
    #[serde(default)]
    pub system_prompt: String,
}

#[derive(Clone, Debug, Deserialize)]
pub struct UpdateLangBotInput {
    pub name: Option<String>,
    pub description: Option<String>,
    pub model_uuid: Option<String>,
    pub model_name: Option<String>,
    pub system_prompt: Option<String>,
    pub enabled: Option<bool>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct PackBotBinding {
    pub id: String,
    pub pack_code: String,
    /// "user" | "unit" | "company"
    pub scope: String,
    pub target_id: String,
    pub bot_id: String,
    pub enabled: bool,
    pub updated_by: String,
    pub updated_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct SavePackBotBindingInput {
    pub bot_id: String,
    #[serde(default = "default_binding_scope")]
    pub scope: String,
    #[serde(default = "default_true")]
    pub enabled: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct LangBotChatMessage {
    pub id: String,
    pub user_id: String,
    pub bot_id: String,
    pub pack_code: String,
    pub role: String,
    pub content: String,
    pub created_at: DateTime<Utc>,
}

#[derive(Clone, Debug, Deserialize)]
pub struct SendLangBotChatInput {
    pub message: String,
    #[serde(default)]
    pub pack_code: String,
    #[serde(default)]
    pub screen_title: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct LangBotSuggestedAction {
    pub action: String,
    pub label: String,
    #[serde(default)]
    pub params: Value,
}

#[derive(Clone, Debug, Deserialize)]
pub struct ExecuteLangBotActionInput {
    pub action: String,
    #[serde(default)]
    pub params: Value,
}
