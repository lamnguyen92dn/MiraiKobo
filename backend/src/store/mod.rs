pub mod memory;
pub mod postgres;

use std::collections::{HashMap, HashSet};
use argon2::{
    password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use async_trait::async_trait;
use rand_core::OsRng;
use serde_json::Value;
use sha2::{Digest, Sha256};

use crate::error::{ApiError, ApiResult};
use crate::models::{
    ApprovalItem, AuditEvent, AutomationItem, ChangePasswordInput, CreateApprovalInput,
    CreateAutomationInput, CreateChecklistInput, CreateCommentInput, CreateConnectionInput,
    CreateDatasetInput, CreateDocumentInput, CreateLeaveRequestInput, CreateProjectInput,
    CreateRoomBookingInput, CreateTaskInput, CreateUnitInput, CreateUserInput, CreateWebhookInput,
    CreateWeeklyReportInput, DataConnection, DataSyncRun, Dataset, DatasetField, DatasetRow,
    DecideApprovalInput, DecideLeaveInput, DocumentItem, FeaturePack, KScoreItem,
    KnlEvaluationItem, LangBotChatMessage, LangBotItem, LeaveRequestItem, MenuGroup,
    NotificationItem, OrgUnit, PackActionResult, PackAssignment, PackBotBinding, ProjectItem,
    RoomBookingItem, SavePackAssignmentInput, SavePackBotBindingInput, SearchHit, SessionInfo,
    TaskChecklistItem, TaskComment, TaskItem, TrashItem, UpdateKScoreInput, UpdateKnlInput,
    UpdateLangBotInput, UpdateProjectInput, UpdateTaskInput, UpdateUserInput, UpsertRowInput, User,
    WebhookDelivery, WebhookEndpoint, WeeklyReportItem,
};

/// Hashes password using Argon2id with a cryptographically random salt.
pub fn hash_password(raw: &str) -> String {
    let salt = SaltString::generate(&mut OsRng);
    Argon2::default()
        .hash_password(raw.as_bytes(), &salt)
        .map(|h| h.to_string())
        .expect("Argon2id password hashing failed")
}

/// Verifies password against Argon2id PHC hash (with safe fallback for legacy hex SHA-256).
pub fn verify_password(raw: &str, stored: &str) -> bool {
    if stored.starts_with("$argon2") {
        if let Ok(parsed) = PasswordHash::new(stored) {
            return Argon2::default()
                .verify_password(raw.as_bytes(), &parsed)
                .is_ok();
        }
        return false;
    }
    let mut hasher = Sha256::new();
    hasher.update(raw.as_bytes());
    hex::encode(hasher.finalize()) == stored
}

/// Validates a safe SQL identifier for `kobo_data` dynamic tables/columns (ADR 0002).
pub fn sanitize_sql_ident(raw: &str) -> ApiResult<String> {
    let cleaned: String = raw
        .trim()
        .to_lowercase()
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '_' { c } else { '_' })
        .collect();
    let trimmed = cleaned.trim_matches('_').to_string();
    if trimmed.is_empty() || trimmed.len() > 48 || trimmed.chars().next().unwrap().is_ascii_digit() {
        return Err(ApiError::BadRequest(format!(
            "Mã định danh SQL không hợp lệ: `{raw}` (chỉ dùng chữ cái a-z, số 0-9 và dấu gạch dưới)."
        )));
    }
    Ok(trimmed)
}

/// Computes all transitive `requires` for `target` that are NOT currently installed & enabled,
/// returned in topological installation order (foundational packs first).
pub fn collect_missing_dependencies(packs: &[FeaturePack], target: &str) -> ApiResult<Vec<String>> {
    let map: HashMap<&str, &FeaturePack> = packs.iter().map(|p| (p.code.as_str(), p)).collect();
    if !map.contains_key(target) {
        return Err(ApiError::NotFound("Không tìm thấy gói tính năng.".into()));
    }
    let mut visiting = HashSet::new();
    let mut visited = HashSet::new();
    let mut ordered = Vec::new();

    fn dfs<'a>(
        code: &'a str,
        target: &str,
        map: &HashMap<&'a str, &'a FeaturePack>,
        visiting: &mut HashSet<&'a str>,
        visited: &mut HashSet<&'a str>,
        ordered: &mut Vec<String>,
    ) -> ApiResult<()> {
        if visited.contains(code) {
            return Ok(());
        }
        if !visiting.insert(code) {
            return Err(ApiError::Conflict(format!(
                "Phát hiện phụ thuộc vòng tròn liên quan tới gói `{code}`."
            )));
        }
        let pack = map
            .get(code)
            .ok_or_else(|| ApiError::Conflict(format!("Thiếu khai báo gói phụ thuộc `{code}`.")))?;
        for req in &pack.requires {
            dfs(req.as_str(), target, map, visiting, visited, ordered)?;
        }
        visiting.remove(code);
        visited.insert(code);
        if code != target && !(pack.installed && pack.enabled) {
            ordered.push(code.to_string());
        }
        Ok(())
    }

    dfs(target, target, &map, &mut visiting, &mut visited, &mut ordered)?;
    Ok(ordered)
}

/// Computes all currently active (`installed && enabled`) packs that transitively depend on `target`.
pub fn collect_active_dependents(packs: &[FeaturePack], target: &str) -> Vec<String> {
    collect_dependents_filtered(packs, target, |p| p.installed && p.enabled)
}

/// Computes all currently installed packs (enabled or disabled) that transitively depend on `target`.
pub fn collect_installed_dependents(packs: &[FeaturePack], target: &str) -> Vec<String> {
    collect_dependents_filtered(packs, target, |p| p.installed)
}

fn collect_dependents_filtered<F>(packs: &[FeaturePack], target: &str, pred: F) -> Vec<String>
where
    F: Fn(&FeaturePack) -> bool,
{
    let mut rev: HashMap<&str, Vec<&str>> = HashMap::new();
    for p in packs {
        if pred(p) {
            for req in &p.requires {
                rev.entry(req.as_str()).or_default().push(p.code.as_str());
            }
        }
    }
    let mut seen = HashSet::new();
    let mut stack = vec![target];
    let mut out = Vec::new();
    while let Some(cur) = stack.pop() {
        if let Some(children) = rev.get(cur) {
            for &ch in children {
                if seen.insert(ch) {
                    out.push(ch.to_string());
                    stack.push(ch);
                }
            }
        }
    }
    out
}

pub fn format_pack_names(packs: &[FeaturePack], codes: &[String]) -> String {
    codes
        .iter()
        .map(|c| {
            packs
                .iter()
                .find(|p| &p.code == c)
                .map(|p| p.name.clone())
                .unwrap_or_else(|| c.clone())
        })
        .collect::<Vec<_>>()
        .join(", ")
}

/// Validates allowed values for `company_policy`.
pub fn validate_company_policy(policy: &str) -> ApiResult<&'static str> {
    match policy.trim() {
        "preinstalled" => Ok("preinstalled"),
        "self_service" => Ok("self_service"),
        "blocked" => Ok("blocked"),
        other => Err(ApiError::BadRequest(format!(
            "Chính sách công ty không hợp lệ: `{other}`. Chọn preinstalled, self_service hoặc blocked."
        ))),
    }
}

/// Resolves the effective unit assignment level for `(pack_code, unit_id)` by walking up `parent_id`.
pub fn resolve_unit_level(
    pack_code: &str,
    unit_id: &str,
    assignments: &[PackAssignment],
    units: &[OrgUnit],
) -> String {
    let unit_map: HashMap<&str, &OrgUnit> = units.iter().map(|u| (u.id.as_str(), u)).collect();
    let mut cur = Some(unit_id);
    let mut seen = HashSet::new();
    while let Some(uid) = cur {
        if !seen.insert(uid) {
            break;
        }
        if let Some(a) = assignments
            .iter()
            .find(|a| a.pack_code == pack_code && a.unit_id == uid)
        {
            if a.level != "inherit" {
                return a.level.clone();
            }
        }
        cur = unit_map
            .get(uid)
            .and_then(|u| u.parent_id.as_deref());
    }
    "use".to_string()
}

/// Enriches raw `FeaturePack` entries with user-scoped availability, policy source, and unit level.
pub fn compute_user_pack_views(
    packs: &[FeaturePack],
    assignments: &[PackAssignment],
    units: &[OrgUnit],
    user_installs: &HashSet<String>,
    user: &User,
) -> Vec<FeaturePack> {
    packs
        .iter()
        .map(|raw| {
            let mut p = raw.clone();
            let unit_level = resolve_unit_level(&p.code, &user.unit_id, assignments, units);
            let user_installed = user_installs.contains(&p.code);
            let (effective_available, install_source) = if p.company_policy == "blocked" {
                (false, "blocked".to_string())
            } else if unit_level == "hide" {
                (false, "unit_hidden".to_string())
            } else if p.company_policy == "preinstalled" {
                if p.installed && p.enabled {
                    (true, "company".to_string())
                } else {
                    (false, "none".to_string())
                }
            } else if user_installed {
                (true, "self".to_string())
            } else {
                (false, "none".to_string())
            };
            p.user_installed = user_installed;
            p.effective_available = effective_available;
            p.install_source = install_source;
            p.unit_level = unit_level;
            p
        })
        .collect()
}

/// Collects all transitive `requires` for a user self-install.
/// Returns `(blocked_or_hidden_codes, missing_self_service_codes)`.
pub fn analyze_user_install_deps(
    user_packs: &[FeaturePack],
    target: &str,
) -> ApiResult<(Vec<String>, Vec<String>)> {
    let map: HashMap<&str, &FeaturePack> =
        user_packs.iter().map(|p| (p.code.as_str(), p)).collect();
    if !map.contains_key(target) {
        return Err(ApiError::NotFound("Không tìm thấy gói tính năng.".into()));
    }
    let mut visiting = HashSet::new();
    let mut visited = HashSet::new();
    let mut blocked = Vec::new();
    let mut missing = Vec::new();

    fn dfs<'a>(
        code: &'a str,
        target: &str,
        map: &HashMap<&'a str, &'a FeaturePack>,
        visiting: &mut HashSet<&'a str>,
        visited: &mut HashSet<&'a str>,
        blocked: &mut Vec<String>,
        missing: &mut Vec<String>,
    ) -> ApiResult<()> {
        if visited.contains(code) {
            return Ok(());
        }
        if !visiting.insert(code) {
            return Err(ApiError::Conflict(format!(
                "Phát hiện phụ thuộc vòng tròn liên quan tới gói `{code}`."
            )));
        }
        let pack = map
            .get(code)
            .ok_or_else(|| ApiError::Conflict(format!("Thiếu khai báo gói phụ thuộc `{code}`.")))?;
        for req in &pack.requires {
            dfs(req.as_str(), target, map, visiting, visited, blocked, missing)?;
        }
        visiting.remove(code);
        visited.insert(code);
        if code != target && !pack.effective_available {
            if pack.company_policy == "blocked"
                || pack.unit_level == "hide"
                || (pack.company_policy == "preinstalled" && !(pack.installed && pack.enabled))
            {
                blocked.push(code.to_string());
            } else {
                missing.push(code.to_string());
            }
        }
        Ok(())
    }

    dfs(
        target,
        target,
        &map,
        &mut visiting,
        &mut visited,
        &mut blocked,
        &mut missing,
    )?;
    Ok((blocked, missing))
}

/// Collects all transitive dependents that the user has self-installed.
pub fn collect_user_installed_dependents(user_packs: &[FeaturePack], target: &str) -> Vec<String> {
    collect_dependents_filtered(user_packs, target, |p| p.user_installed)
}

/// Collects all transitive dependents whose policy is NOT `blocked` (used when blocking a pack).
pub fn collect_non_blocked_dependents(packs: &[FeaturePack], target: &str) -> Vec<String> {
    collect_dependents_filtered(packs, target, |p| p.company_policy != "blocked")
}

/// Collects all transitive `requires` that are currently `blocked` or (when promoting to `preinstalled`) not active.
pub fn collect_policy_prerequisites(
    packs: &[FeaturePack],
    target: &str,
    require_active: bool,
) -> ApiResult<Vec<String>> {
    let map: HashMap<&str, &FeaturePack> = packs.iter().map(|p| (p.code.as_str(), p)).collect();
    if !map.contains_key(target) {
        return Err(ApiError::NotFound("Không tìm thấy gói tính năng.".into()));
    }
    let mut visiting = HashSet::new();
    let mut visited = HashSet::new();
    let mut ordered = Vec::new();
    fn dfs<'a>(
        code: &'a str,
        target: &str,
        require_active: bool,
        map: &HashMap<&'a str, &'a FeaturePack>,
        visiting: &mut HashSet<&'a str>,
        visited: &mut HashSet<&'a str>,
        ordered: &mut Vec<String>,
    ) -> ApiResult<()> {
        if visited.contains(code) {
            return Ok(());
        }
        if !visiting.insert(code) {
            return Err(ApiError::Conflict(format!(
                "Phát hiện phụ thuộc vòng tròn liên quan tới gói `{code}`."
            )));
        }
        let pack = map
            .get(code)
            .ok_or_else(|| ApiError::Conflict(format!("Thiếu khai báo gói phụ thuộc `{code}`.")))?;
        for req in &pack.requires {
            dfs(
                req.as_str(),
                target,
                require_active,
                map,
                visiting,
                visited,
                ordered,
            )?;
        }
        visiting.remove(code);
        visited.insert(code);
        if code != target {
            let needs_fix = if require_active {
                pack.company_policy == "blocked" || !(pack.installed && pack.enabled)
            } else {
                pack.company_policy == "blocked"
            };
            if needs_fix {
                ordered.push(code.to_string());
            }
        }
        Ok(())
    }
    dfs(
        target,
        target,
        require_active,
        &map,
        &mut visiting,
        &mut visited,
        &mut ordered,
    )?;
    Ok(ordered)
}

/// Returns true if `user` is allowed to see and use `bot`.
pub fn bot_visible_to_user(bot: &LangBotItem, user: &User) -> bool {
    let is_admin = user.roles.iter().any(|r| r == "admin");
    match bot.scope.as_str() {
        "company" => true,
        "unit" => is_admin || bot.unit_id.as_deref() == Some(user.unit_id.as_str()),
        "personal" => bot.owner_user_id == user.id,
        _ => false,
    }
}

/// Returns true if `user` is allowed to edit/delete `bot`.
pub fn bot_manageable_by_user(bot: &LangBotItem, user: &User) -> bool {
    let is_admin = user.roles.iter().any(|r| r == "admin");
    let is_mgr = user
        .roles
        .iter()
        .any(|r| r == "manager" || r == "director");
    match bot.scope.as_str() {
        "company" => is_admin,
        "unit" => {
            is_admin || (is_mgr && bot.unit_id.as_deref() == Some(user.unit_id.as_str()))
        }
        "personal" => bot.owner_user_id == user.id,
        _ => false,
    }
}

/// Resolves the effective PackBotBinding per `pack_code` for `user` (`user` > `unit` > `company`),
/// ignoring bindings whose bot is no longer visible to `user`.
pub fn resolve_effective_bot_bindings(
    bindings: &[PackBotBinding],
    visible_bots: &[LangBotItem],
    user: &User,
) -> HashMap<String, PackBotBinding> {
    let visible_ids: HashSet<&str> = visible_bots.iter().map(|b| b.id.as_str()).collect();
    let mut rank_map: HashMap<String, (u8, PackBotBinding)> = HashMap::new();
    for b in bindings {
        if !b.enabled || !visible_ids.contains(b.bot_id.as_str()) {
            continue;
        }
        let rank = match b.scope.as_str() {
            "user" if b.target_id == user.id => 3,
            "unit" if b.target_id == user.unit_id => 2,
            "company" => 1,
            _ => continue,
        };
        match rank_map.get(&b.pack_code) {
            Some((cur_rank, _)) if *cur_rank >= rank => {}
            _ => {
                rank_map.insert(b.pack_code.clone(), (rank, b.clone()));
            }
        }
    }
    rank_map.into_iter().map(|(k, (_, v))| (k, v)).collect()
}

#[async_trait]
pub trait Store: Send + Sync {
    fn backend_kind(&self) -> &'static str;

    async fn authenticate(&self, username: &str, password: &str) -> ApiResult<SessionInfo>;
    async fn get_session(&self, token: &str) -> ApiResult<Option<SessionInfo>>;
    async fn delete_session(&self, token: &str) -> ApiResult<()>;
    async fn change_password(&self, user_id: &str, input: ChangePasswordInput) -> ApiResult<()>;

    async fn list_users(&self) -> ApiResult<Vec<User>>;
    async fn create_user(&self, input: CreateUserInput, actor: &User) -> ApiResult<User>;
    async fn update_user(&self, id: &str, input: UpdateUserInput, actor: &User) -> ApiResult<User>;

    async fn list_units(&self) -> ApiResult<Vec<OrgUnit>>;
    async fn create_unit(&self, input: CreateUnitInput, actor: &User) -> ApiResult<OrgUnit>;

    async fn list_connections(&self) -> ApiResult<Vec<DataConnection>>;
    async fn create_connection(&self, input: CreateConnectionInput, actor: &User) -> ApiResult<DataConnection>;
    async fn delete_connection(&self, id: &str, actor: &User) -> ApiResult<()>;
    async fn list_sync_runs(&self, connection_id: &str) -> ApiResult<Vec<DataSyncRun>>;
    async fn record_sync_run(&self, run: DataSyncRun, tables_synced_delta: i32) -> ApiResult<()>;

    async fn list_datasets(&self) -> ApiResult<Vec<Dataset>>;
    async fn get_dataset(&self, id: &str) -> ApiResult<Dataset>;
    async fn create_dataset(&self, input: CreateDatasetInput, actor: &User) -> ApiResult<Dataset>;
    async fn delete_dataset(&self, id: &str, actor: &User) -> ApiResult<()>;
    async fn add_dataset_field(&self, dataset_id: &str, field: DatasetField, actor: &User) -> ApiResult<Dataset>;
    async fn delete_dataset_field(&self, dataset_id: &str, key: &str, actor: &User) -> ApiResult<Dataset>;
    async fn list_rows(&self, dataset_id: &str) -> ApiResult<Vec<DatasetRow>>;
    async fn create_row(&self, dataset_id: &str, input: UpsertRowInput, actor: &User) -> ApiResult<DatasetRow>;
    async fn update_row(&self, dataset_id: &str, row_id: &str, input: UpsertRowInput, actor: &User) -> ApiResult<DatasetRow>;
    async fn delete_row(&self, dataset_id: &str, row_id: &str, actor: &User) -> ApiResult<()>;

    async fn list_packs(&self) -> ApiResult<Vec<FeaturePack>>;
    async fn list_packs_for_user(&self, user: &User) -> ApiResult<Vec<FeaturePack>>;
    async fn install_pack(&self, code: &str, install_dependencies: bool, actor: &User) -> ApiResult<PackActionResult>;
    async fn uninstall_pack(&self, code: &str, cascade: bool, actor: &User) -> ApiResult<PackActionResult>;
    async fn toggle_pack(&self, code: &str, enabled: bool, cascade: bool, actor: &User) -> ApiResult<PackActionResult>;
    async fn update_pack_policy(&self, code: &str, company_policy: &str, cascade: bool, actor: &User) -> ApiResult<PackActionResult>;
    async fn user_install_pack(&self, code: &str, install_dependencies: bool, actor: &User) -> ApiResult<PackActionResult>;
    async fn user_uninstall_pack(&self, code: &str, cascade: bool, actor: &User) -> ApiResult<PackActionResult>;
    async fn list_pack_assignments(&self, pack_code: Option<&str>) -> ApiResult<Vec<PackAssignment>>;
    async fn save_pack_assignment(&self, pack_code: &str, input: SavePackAssignmentInput, actor: &User) -> ApiResult<PackAssignment>;

    async fn list_tasks(&self) -> ApiResult<Vec<TaskItem>>;
    async fn create_task(&self, input: CreateTaskInput, actor: &User) -> ApiResult<TaskItem>;
    async fn update_task(&self, id: &str, input: UpdateTaskInput, actor: &User) -> ApiResult<TaskItem>;
    async fn delete_task(&self, id: &str, actor: &User) -> ApiResult<()>;
    async fn list_task_comments(&self, task_id: &str) -> ApiResult<Vec<TaskComment>>;
    async fn add_task_comment(&self, task_id: &str, input: CreateCommentInput, actor: &User) -> ApiResult<TaskComment>;
    async fn list_task_checklists(&self, task_id: &str) -> ApiResult<Vec<TaskChecklistItem>>;
    async fn add_task_checklist(&self, task_id: &str, input: CreateChecklistInput, actor: &User) -> ApiResult<TaskChecklistItem>;
    async fn toggle_task_checklist(&self, task_id: &str, item_id: &str, done: bool, actor: &User) -> ApiResult<TaskChecklistItem>;
    async fn delete_task_checklist(&self, task_id: &str, item_id: &str, actor: &User) -> ApiResult<()>;

    async fn list_approvals(&self) -> ApiResult<Vec<ApprovalItem>>;
    async fn create_approval(&self, input: CreateApprovalInput, actor: &User) -> ApiResult<ApprovalItem>;
    async fn decide_approval(&self, id: &str, input: DecideApprovalInput, actor: &User) -> ApiResult<ApprovalItem>;

    async fn list_projects(&self) -> ApiResult<Vec<ProjectItem>>;
    async fn create_project(&self, input: CreateProjectInput, actor: &User) -> ApiResult<ProjectItem>;
    async fn update_project(&self, id: &str, input: UpdateProjectInput, actor: &User) -> ApiResult<ProjectItem>;
    async fn delete_project(&self, id: &str, actor: &User) -> ApiResult<()>;

    async fn list_documents(&self) -> ApiResult<Vec<DocumentItem>>;
    async fn get_document(&self, id: &str) -> ApiResult<DocumentItem>;
    async fn create_document(&self, input: CreateDocumentInput, storage_path: Option<String>, size_bytes: i64, actor: &User) -> ApiResult<DocumentItem>;
    async fn delete_document(&self, id: &str, actor: &User) -> ApiResult<()>;

    async fn list_weekly_reports(&self) -> ApiResult<Vec<WeeklyReportItem>>;
    async fn create_weekly_report(&self, input: CreateWeeklyReportInput, actor: &User) -> ApiResult<WeeklyReportItem>;
    async fn review_weekly_report(&self, id: &str, actor: &User) -> ApiResult<WeeklyReportItem>;

    async fn list_k_scores(&self) -> ApiResult<Vec<KScoreItem>>;
    async fn update_k_score(&self, id: &str, input: UpdateKScoreInput, actor: &User) -> ApiResult<KScoreItem>;

    async fn list_knl_evaluations(&self) -> ApiResult<Vec<KnlEvaluationItem>>;
    async fn update_knl_evaluation(&self, id: &str, input: UpdateKnlInput, actor: &User) -> ApiResult<KnlEvaluationItem>;

    async fn list_automations(&self) -> ApiResult<Vec<AutomationItem>>;
    async fn create_automation(&self, input: CreateAutomationInput, actor: &User) -> ApiResult<AutomationItem>;
    async fn toggle_automation(&self, id: &str, enabled: bool, actor: &User) -> ApiResult<AutomationItem>;
    async fn run_automation(&self, id: &str, actor: &User) -> ApiResult<AutomationItem>;
    async fn run_scheduled_automations(&self) -> ApiResult<usize>;

    async fn list_notifications(&self, user_id: &str) -> ApiResult<Vec<NotificationItem>>;
    async fn create_notification(&self, user_id: &str, title: &str, body: &str, kind: &str, link_screen: &str) -> ApiResult<NotificationItem>;
    async fn mark_notification_read(&self, user_id: &str, id: &str) -> ApiResult<()>;
    async fn mark_all_notifications_read(&self, user_id: &str) -> ApiResult<()>;

    async fn list_leave_requests(&self) -> ApiResult<Vec<LeaveRequestItem>>;
    async fn create_leave_request(&self, input: CreateLeaveRequestInput, actor: &User) -> ApiResult<LeaveRequestItem>;
    async fn decide_leave_request(&self, id: &str, input: DecideLeaveInput, actor: &User) -> ApiResult<LeaveRequestItem>;

    async fn list_room_bookings(&self) -> ApiResult<Vec<RoomBookingItem>>;
    async fn create_room_booking(&self, input: CreateRoomBookingInput, actor: &User) -> ApiResult<RoomBookingItem>;
    async fn delete_room_booking(&self, id: &str, actor: &User) -> ApiResult<()>;

    async fn list_trash(&self) -> ApiResult<Vec<TrashItem>>;
    async fn restore_trash(&self, id: &str, actor: &User) -> ApiResult<()>;

    async fn list_webhooks(&self) -> ApiResult<Vec<WebhookEndpoint>>;
    async fn create_webhook(&self, input: CreateWebhookInput, actor: &User) -> ApiResult<WebhookEndpoint>;
    async fn toggle_webhook(&self, id: &str, enabled: bool, actor: &User) -> ApiResult<WebhookEndpoint>;
    async fn delete_webhook(&self, id: &str, actor: &User) -> ApiResult<()>;
    async fn record_webhook_delivery(&self, delivery: WebhookDelivery) -> ApiResult<()>;
    async fn list_webhook_deliveries(&self, webhook_id: &str) -> ApiResult<Vec<WebhookDelivery>>;

    async fn get_menu(&self) -> ApiResult<Vec<MenuGroup>>;
    async fn save_menu(&self, groups: Vec<MenuGroup>, actor: &User) -> ApiResult<Vec<MenuGroup>>;

    async fn list_audit(&self, limit: usize) -> ApiResult<Vec<AuditEvent>>;
    async fn record_audit(&self, actor: &User, action: &str, resource_type: &str, resource_id: &str, detail: Value) -> ApiResult<()>;
    async fn search(&self, query: &str) -> ApiResult<Vec<SearchHit>>;

    // In-app LangBot Multi-Scope Bots, Pack Bindings & Chat History
    async fn list_langbot_bots(&self, user: &User) -> ApiResult<Vec<LangBotItem>>;
    async fn get_langbot_bot(&self, id: &str, user: &User) -> ApiResult<LangBotItem>;
    async fn create_langbot_bot(&self, bot: LangBotItem, actor: &User) -> ApiResult<LangBotItem>;
    async fn update_langbot_bot(&self, id: &str, input: UpdateLangBotInput, pipeline_uuid: Option<String>, actor: &User) -> ApiResult<LangBotItem>;
    async fn delete_langbot_bot(&self, id: &str, actor: &User) -> ApiResult<Option<String>>;
    async fn list_pack_bot_bindings(&self, user: &User) -> ApiResult<Vec<PackBotBinding>>;
    async fn save_pack_bot_binding(&self, pack_code: &str, input: SavePackBotBindingInput, actor: &User) -> ApiResult<PackBotBinding>;
    async fn delete_pack_bot_binding(&self, pack_code: &str, scope: &str, actor: &User) -> ApiResult<()>;
    async fn list_langbot_messages(&self, user_id: &str, bot_id: &str, pack_code: &str) -> ApiResult<Vec<LangBotChatMessage>>;
    async fn append_langbot_message(&self, msg: LangBotChatMessage) -> ApiResult<LangBotChatMessage>;
    async fn clear_langbot_messages(&self, user_id: &str, bot_id: &str, pack_code: &str) -> ApiResult<()>;
}
