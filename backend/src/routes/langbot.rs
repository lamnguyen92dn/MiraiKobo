use std::time::Duration;
use actix_web::{web, HttpRequest, HttpResponse};
use chrono::Utc;
use serde::Deserialize;
use serde_json::{json, Value};
use uuid::Uuid;

use crate::error::{ApiError, ApiResult};
use crate::models::{
    CreateLangBotInput, CreateTaskInput, DecideApprovalInput, DecideLeaveInput,
    ExecuteLangBotActionInput, LangBotChatMessage, LangBotItem, LangBotSuggestedAction,
    SavePackBotBindingInput, SendLangBotChatInput, UpdateLangBotInput, User,
};
use crate::routes::auth::require_user;
use crate::store::resolve_effective_bot_bindings;
use crate::AppState;

const DEFAULT_SHARED_PIPELINE: &str = "749a0bc0-5c7f-4bfa-9c12-9c94a51ae525";
const MAX_CHAT_MESSAGE_CHARS: usize = 4000;

#[derive(Deserialize, Default)]
struct MessagesQuery {
    #[serde(default)]
    pack_code: String,
}

#[derive(Deserialize, Default)]
struct BindingDeleteQuery {
    #[serde(default = "default_user_scope")]
    scope: String,
}

fn default_user_scope() -> String {
    "user".to_string()
}

fn http_client(timeout_secs: u64) -> reqwest::Client {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(timeout_secs))
        .build()
        .unwrap_or_else(|_| reqwest::Client::new())
}

async fn ensure_langbot_active(state: &AppState, user: &User) -> ApiResult<()> {
    let packs = state.store.list_packs_for_user(user).await?;
    let is_admin = user.roles.iter().any(|r| r == "admin");
    if let Some(lb) = packs.iter().find(|p| p.code == "langbot") {
        if lb.effective_available || (is_admin && lb.company_policy != "blocked") {
            return Ok(());
        }
    }
    Err(ApiError::Forbidden(
        "Gói tính năng LangBot chưa được kích hoạt cho tài khoản của bạn. Hãy kích hoạt trong Kho tính năng.".into(),
    ))
}

async fn langbot_op(
    state: &AppState,
    op_id: &str,
    payload: Value,
    timeout_secs: u64,
) -> Result<Value, String> {
    let api_key = state
        .config
        .langbot_api_key
        .as_deref()
        .filter(|k| !k.is_empty())
        .ok_or_else(|| "Chưa cấu hình kết nối máy chủ LangBot.".to_string())?;
    let base = state.config.langbot_url.trim_end_matches('/');
    let url = format!("{base}/api/v1/operations/{op_id}");
    let mut last_err = String::new();
    for attempt in 0..2 {
        match http_client(timeout_secs)
            .post(&url)
            .header("X-API-Key", api_key)
            .json(&payload)
            .send()
            .await
        {
            Ok(resp) => {
                let status = resp.status();
                let val: Value = resp
                    .json()
                    .await
                    .map_err(|_| "Phản hồi từ dịch vụ LangBot không hợp lệ.".to_string())?;
                if !status.is_success() || val.get("code").and_then(|c| c.as_i64()) != Some(0) {
                    let msg = val
                        .get("msg")
                        .and_then(|m| m.as_str())
                        .unwrap_or("Dịch vụ LangBot trả về lỗi.");
                    return Err(format!("Dịch vụ LangBot tạm thời không xử lý được yêu cầu ({msg})."));
                }
                return Ok(val.get("data").cloned().unwrap_or(Value::Null));
            }
            Err(e) => {
                eprintln!("[langbot] op `{op_id}` attempt {} failed: {e}", attempt + 1);
                last_err = "LangBot đang bận hoặc tạm gián đoạn kết nối. Vui lòng thử lại sau vài giây.".to_string();
                if attempt == 0 {
                    tokio::time::sleep(Duration::from_millis(400)).await;
                }
            }
        }
    }
    Err(last_err)
}

async fn create_core_pipeline(
    state: &AppState,
    name: &str,
    description: &str,
    model_uuid: &str,
    system_prompt: &str,
) -> Option<String> {
    let created = langbot_op(
        state,
        "pipeline.create",
        json!({
            "pipeline_data": {
                "name": name,
                "description": description,
                "extensions_preferences": {
                    "enable_all_plugins": false,
                    "enable_all_mcp_servers": false,
                    "enable_all_skills": false
                }
            }
        }),
        15,
    )
    .await
    .ok()?;
    let puuid = created.as_str()?.to_string();
    sync_core_pipeline(state, &puuid, name, description, model_uuid, system_prompt).await;
    Some(puuid)
}

async fn sync_core_pipeline(
    state: &AppState,
    pipeline_uuid: &str,
    name: &str,
    description: &str,
    model_uuid: &str,
    system_prompt: &str,
) {
    let Ok(existing) = langbot_op(
        state,
        "pipeline.get",
        json!({ "pipeline_uuid": pipeline_uuid }),
        10,
    )
    .await
    else {
        return;
    };
    let mut cfg = existing
        .get("config")
        .cloned()
        .unwrap_or_else(|| json!({}));
    if let Some(runner_cfg) = cfg
        .get_mut("ai")
        .and_then(|a| a.get_mut("runner_config"))
        .and_then(|rc| rc.as_object_mut())
    {
        for (_runner_id, conf) in runner_cfg.iter_mut() {
            if let Some(obj) = conf.as_object_mut() {
                if !model_uuid.trim().is_empty() {
                    if let Some(m) = obj.get_mut("model").and_then(|x| x.as_object_mut()) {
                        m.insert("primary".into(), json!(model_uuid.trim()));
                    }
                }
                if !system_prompt.trim().is_empty() {
                    obj.insert(
                        "prompt".into(),
                        json!([{ "role": "system", "content": system_prompt.trim() }]),
                    );
                }
            }
        }
    }
    let _ = langbot_op(
        state,
        "pipeline.update",
        json!({
            "pipeline_uuid": pipeline_uuid,
            "pipeline_data": {
                "name": name,
                "description": description,
                "config": cfg
            }
        }),
        15,
    )
    .await;
}

fn approval_kind_vi(kind: &str) -> &'static str {
    match kind {
        "complete" => "Nghiệm thu hoàn thành công việc",
        "extend" => "Xin gia hạn công việc",
        "propose" => "Đề xuất công việc mới",
        "retroactive" => "Khai báo hồi tố",
        "project" => "Đề nghị dự án",
        _ => "Hồ sơ nghiệp vụ",
    }
}

fn role_vi(role: &str) -> &'static str {
    match role {
        "admin" => "Quản trị hệ thống",
        "director" => "Ban Giám đốc",
        "manager" => "Trưởng phòng",
        "approver" => "Người phê duyệt",
        "employee" => "Chuyên viên",
        _ => "Thành viên",
    }
}

fn fmt_vn_time(dt: chrono::DateTime<Utc>) -> String {
    (dt + chrono::Duration::hours(7)).format("%H:%M %d/%m/%Y").to_string()
}

async fn build_feature_context(state: &AppState, pack_code: &str, user: &User) -> String {
    let roles_str = user
        .roles
        .iter()
        .map(|r| role_vi(r))
        .collect::<Vec<_>>()
        .join(", ");
    let can_approve = user
        .roles
        .iter()
        .any(|r| matches!(r.as_str(), "admin" | "manager" | "director" | "approver"));

    let mut lines = vec![format!(
        "[NGỮ CẢNH HỆ THỐNG MIRAIKOBO — DỮ LIỆU THẬT TỪ POSTGRESQL (Giờ Việt Nam UTC+7)]\nNgười dùng: {} ({} · Đơn vị: {} · Vai trò: {} · Quyền duyệt hồ sơ: {}).",
        user.full_name,
        user.title,
        user.unit_name,
        roles_str,
        if can_approve { "CÓ" } else { "KHÔNG" }
    )];

    match pack_code {
        "phe_duyet_viec" => {
            lines.push("Nghiệp vụ: Hồ sơ phê duyệt công việc & quy trình nội bộ (nghiệm thu hoàn thành, gia hạn, đề xuất việc mới, hồi tố — KHÔNG PHẢI tuyển dụng/CV).".into());
            if let Ok(aps) = state.store.list_approvals().await {
                let pending: Vec<_> = aps.iter().filter(|a| a.status == "pending").collect();
                let approved = aps.iter().filter(|a| a.status == "approved").count();
                let returned = aps.iter().filter(|a| a.status == "returned").count();
                let rejected = aps.iter().filter(|a| a.status == "rejected").count();
                lines.push(format!(
                    "Tổng hồ sơ: {} (Chờ duyệt: {} | Đã duyệt: {} | Trả bổ sung: {} | Từ chối: {}).",
                    aps.len(),
                    pending.len(),
                    approved,
                    returned,
                    rejected
                ));
                lines.push("Danh sách chi tiết hồ sơ ĐANG CHỜ DUYỆT (tối đa 25 hồ sơ mới nhất):".into());
                for a in pending.iter().take(25) {
                    let note = a
                        .payload
                        .get("reason")
                        .or_else(|| a.payload.get("note"))
                        .or_else(|| a.payload.get("summary"))
                        .and_then(|v| v.as_str())
                        .unwrap_or("");
                    let note_part = if note.is_empty() {
                        String::new()
                    } else {
                        format!(" | Ghi chú: {note}")
                    };
                    lines.push(format!(
                        "- id={} | Mã: {} | Loại: {} | Tiêu đề: {} | Người trình: {} ({}) | Nộp lúc: {}{}",
                        a.id,
                        a.code,
                        approval_kind_vi(&a.kind),
                        a.title,
                        a.requester_name,
                        a.unit_name,
                        fmt_vn_time(a.submitted_at),
                        note_part
                    ));
                }
            }
            if let Ok(tasks) = state.store.list_tasks().await {
                lines.push(format!("Công việc liên quan (top 10 / tổng {}):", tasks.len()));
                for t in tasks.iter().take(10) {
                    lines.push(format!(
                        "- {} | {} | Phụ trách: {} | Trạng thái: {} ({}%) | Hạn: {} | Ưu tiên: {}",
                        t.code, t.title, t.assignee_name, t.status, t.progress, t.due_date, t.priority
                    ));
                }
            }
        }
        "giao_viec" | "nhac_han" | "hoi_to" => {
            lines.push("Nghiệp vụ: Quản lý công việc, tiến độ, thời hạn và nhắc hạn nội bộ.".into());
            if let Ok(tasks) = state.store.list_tasks().await {
                let done = tasks.iter().filter(|t| t.status == "done").count();
                let review = tasks.iter().filter(|t| t.status == "review").count();
                let in_prog = tasks.iter().filter(|t| t.status == "in_progress").count();
                let todo = tasks.iter().filter(|t| t.status == "todo").count();
                lines.push(format!(
                    "Tổng số công việc: {} (Chưa làm: {} | Đang làm: {} | Chờ duyệt: {} | Hoàn thành: {}).",
                    tasks.len(), todo, in_prog, review, done
                ));
                lines.push("Chi tiết công việc (tối đa 25 việc gần nhất):".into());
                for t in tasks.iter().take(25) {
                    lines.push(format!(
                        "- id={} | {} | {} | Phụ trách: {} ({}) | Ưu tiên: {} | Trạng thái: {} ({}%) | Hạn: {}",
                        t.id, t.code, t.title, t.assignee_name, t.unit_name, t.priority, t.status, t.progress, t.due_date
                    ));
                }
            }
        }
        "du_an" => {
            lines.push("Nghiệp vụ: Quản lý danh mục dự án, tiến độ và đầu việc gắn dự án.".into());
            if let Ok(projs) = state.store.list_projects().await {
                lines.push(format!("Tổng số dự án: {}.", projs.len()));
                for p in projs.iter().take(20) {
                    lines.push(format!(
                        "- id={} | {} | {} | Chủ trì: {} ({}) | Tiến độ: {}% ({}/{} việc) | Trạng thái: {}",
                        p.id, p.code, p.name, p.lead_name, p.unit_name, p.progress, p.tasks_done, p.tasks_total, p.status
                    ));
                }
            }
        }
        "bao_cao_tuan" | "diem_k" => {
            lines.push("Nghiệp vụ: Báo cáo tuần và đánh giá Điểm K tháng.".into());
            if let Ok(wrs) = state.store.list_weekly_reports().await {
                lines.push(format!("Báo cáo tuần ({} bản ghi):", wrs.len()));
                for w in wrs.iter().take(15) {
                    lines.push(format!(
                        "- {} | {} ({}) | Tác giả: {} ({}) | Tiến độ: {}% | Trạng thái: {} | Vướng mắc: {}",
                        w.week_label, w.task_code, w.task_title, w.author_name, w.unit_name, w.progress, w.status, w.blockers
                    ));
                }
            }
            if let Ok(ks) = state.store.list_k_scores().await {
                lines.push(format!("Hồ sơ Điểm K tháng ({} bản ghi):", ks.len()));
                for k in ks.iter().take(15) {
                    lines.push(format!(
                        "- {} | {} ({}) | Hoàn thành: {} việc | Đúng hạn: {}% | Điểm K: {:.2} (Xếp loại {}) | {}",
                        k.period, k.employee_name, k.unit_name, k.tasks_completed, k.on_time_rate, k.score, k.grade, k.status
                    ));
                }
            }
        }
        "bao_cao_tong_hop" => {
            lines.push("Nghiệp vụ: Báo cáo tổng hợp điều hành Ban Giám đốc.".into());
            if let Ok(tasks) = state.store.list_tasks().await {
                let done = tasks.iter().filter(|t| t.status == "done").count();
                lines.push(format!("Công việc toàn công ty: {} tổng số ({} hoàn thành, {} đang mở).", tasks.len(), done, tasks.len().saturating_sub(done)));
            }
            if let Ok(projs) = state.store.list_projects().await {
                lines.push(format!("Dự án: {} dự án.", projs.len()));
                for p in projs.iter().take(10) {
                    lines.push(format!("- {} ({}): {}% ({}/{})", p.code, p.name, p.progress, p.tasks_done, p.tasks_total));
                }
            }
            if let Ok(ks) = state.store.list_k_scores().await {
                lines.push(format!("Điểm K tháng: {} hồ sơ.", ks.len()));
            }
        }
        "knl" => {
            lines.push("Nghiệp vụ: Khung năng lực (KNL) thang điểm 0–5 và chỉ số Pi.".into());
            if let Ok(knls) = state.store.list_knl_evaluations().await {
                lines.push(format!("Phiếu đánh giá KNL ({} phiếu):", knls.len()));
                for k in knls.iter().take(20) {
                    let mgr_txt = k
                        .manager_score
                        .map(|v| format!("{v:.1}/5"))
                        .unwrap_or_else(|| "chưa chấm".into());
                    lines.push(format!(
                        "- {} | {} ({}) | Bậc: {} | Pi: {:.2} | Tự chấm: {:.1}/5 | QL chấm: {} | {}",
                        k.period, k.employee_name, k.unit_name, k.level_code, k.pi_index, k.self_score, mgr_txt, k.status
                    ));
                }
            }
        }
        "bang_du_lieu" | "nhap_xuat" => {
            lines.push("Nghiệp vụ: Bảng dữ liệu động PostgreSQL (schema kobo_data) và Nhập/Xuất CSV/JSON.".into());
            if let Ok(ds) = state.store.list_datasets().await {
                lines.push(format!("Danh sách bảng dữ liệu ({} bảng):", ds.len()));
                for d in ds.iter().take(10) {
                    let cols: Vec<_> = d.fields.iter().map(|f| f.label.as_str()).collect();
                    lines.push(format!(
                        "- Bảng '{}' (mã: {}) · {} dòng · Các cột: [{}]",
                        d.name,
                        d.code,
                        d.row_count,
                        cols.join(", ")
                    ));
                    if let Ok(rows) = state.store.list_rows(&d.id).await {
                        for r in rows.iter().take(3) {
                            lines.push(format!("    * Dòng mẫu: {}", r.data));
                        }
                    }
                }
            }
        }
        "nguon_du_lieu" => {
            lines.push("Nghiệp vụ: Kết nối và đồng bộ Nguồn dữ liệu (PostgreSQL / REST API).".into());
            if let Ok(conns) = state.store.list_connections().await {
                lines.push(format!("Nguồn dữ liệu ({} kết nối):", conns.len()));
                for c in conns.iter().take(10) {
                    lines.push(format!(
                        "- {} ({}) | Endpoint: {} | Chế độ: {} | Trạng thái: {} | Đã đồng bộ {} bảng",
                        c.name, c.kind, c.endpoint, c.sync_mode, c.status, c.tables_synced
                    ));
                }
            }
        }
        "tu_dong_hoa" | "nhap_xuat_webhook" => {
            lines.push("Nghiệp vụ: Tự động hóa quy trình (Cron / Event) và Standard Webhooks.".into());
            if let Ok(autos) = state.store.list_automations().await {
                lines.push(format!("Luồng tự động hóa ({}):", autos.len()));
                for a in autos.iter().take(15) {
                    lines.push(format!(
                        "- id={} | {} | Trigger: {} | Hành động: {} | Bật: {} | Đã chạy: {} lần | Trạng thái cuối: {}",
                        a.id, a.name, a.trigger_kind, a.action_kind, a.enabled, a.run_count, a.last_status
                    ));
                }
            }
            if let Ok(whs) = state.store.list_webhooks().await {
                lines.push(format!("Webhooks ({}):", whs.len()));
                for w in whs.iter().take(10) {
                    lines.push(format!("- {} | URL: {} | Bật: {} | Sự kiện: {:?}", w.name, w.target_url, w.enabled, w.events));
                }
            }
        }
        "thung_rac" => {
            lines.push("Nghiệp vụ: Thùng rác & Khôi phục dữ liệu xóa mềm.".into());
            if let Ok(items) = state.store.list_trash().await {
                lines.push(format!("Bản ghi trong Thùng rác ({}):", items.len()));
                for it in items.iter().take(20) {
                    lines.push(format!(
                        "- id={} | Loại: {} | Tên: {} | Xóa bởi: {} lúc {}",
                        it.id, it.resource_type, it.title, it.deleted_by, fmt_vn_time(it.deleted_at)
                    ));
                }
            }
        }
        "tai_lieu" => {
            lines.push("Nghiệp vụ: Kho tài liệu đơn vị.".into());
            if let Ok(docs) = state.store.list_documents().await {
                lines.push(format!("Tài liệu hiện có ({} tệp):", docs.len()));
                for d in docs.iter().take(20) {
                    lines.push(format!(
                        "- {} | {} | Thư mục: {} | Đơn vị: {} | Tệp: {} | Người tải: {}",
                        d.code, d.title, d.folder, d.unit_name, d.file_name, d.uploaded_by
                    ));
                }
            }
        }
        "nghi_phep" => {
            lines.push("Nghiệp vụ: Quản lý Nghỉ phép và phê duyệt đơn nghỉ phép.".into());
            if let Ok(lvs) = state.store.list_leave_requests().await {
                lines.push(format!("Đơn nghỉ phép ({} đơn):", lvs.len()));
                for l in lvs.iter().take(20) {
                    lines.push(format!(
                        "- id={} | {} | {} ({}) | {} ({} ngày: {} → {}) | Lý do: {} | Trạng thái: {}",
                        l.id, l.code, l.employee_name, l.unit_name, l.leave_type, l.days, l.start_date, l.end_date, l.reason, l.status
                    ));
                }
            }
        }
        "phong_hop" => {
            lines.push("Nghiệp vụ: Quản lý & đặt phòng họp.".into());
            if let Ok(rbs) = state.store.list_room_bookings().await {
                lines.push(format!("Lịch phòng họp ({} lịch):", rbs.len()));
                for r in rbs.iter().take(20) {
                    lines.push(format!(
                        "- {} | {} | {} | Ngày {} ({}-{}) | {} người | Đặt bởi: {}",
                        r.code, r.room_name, r.title, r.booking_date, r.start_time, r.end_time, r.attendees, r.booked_by_name
                    ));
                }
            }
        }
        _ => {
            // General workspace chat (#/LangBot): provide concise live cross-module snapshot
            lines.push("Nghiệp vụ: Tổng quan toàn doanh nghiệp MiraiKobo.".into());
            if let Ok(tasks) = state.store.list_tasks().await {
                let open = tasks.iter().filter(|t| t.status != "done").count();
                lines.push(format!("Công việc: {} tổng số ({} đang mở).", tasks.len(), open));
                for t in tasks.iter().filter(|t| t.status != "done").take(6) {
                    lines.push(format!("- {} | {} | {} | {} ({}%) | Hạn {}", t.code, t.title, t.assignee_name, t.status, t.progress, t.due_date));
                }
            }
            if let Ok(aps) = state.store.list_approvals().await {
                let pending: Vec<_> = aps.iter().filter(|a| a.status == "pending").collect();
                lines.push(format!("Hồ sơ chờ duyệt: {} hồ sơ.", pending.len()));
                for a in pending.iter().take(8) {
                    lines.push(format!("- id={} | {} | {} | {} ({})", a.id, a.code, approval_kind_vi(&a.kind), a.title, a.requester_name));
                }
            }
            if let Ok(projs) = state.store.list_projects().await {
                lines.push(format!("Dự án: {} dự án.", projs.len()));
            }
            if let Ok(lvs) = state.store.list_leave_requests().await {
                let lp = lvs.iter().filter(|l| l.status == "pending").count();
                lines.push(format!("Đơn nghỉ phép chờ duyệt: {} đơn.", lp));
            }
        }
    }

    lines.push(
        "\n[QUY TẮC TRẢ LỜI BẮT BUỘC]\n\
        1. Chỉ sử dụng DỮ LIỆU THẬT ở trên (múi giờ Việt Nam UTC+7). Tuyệt đối KHÔNG bịa dữ liệu không có, KHÔNG yêu cầu người dùng tự copy/dán danh sách khi dữ liệu đã có sẵn, KHÔNG nhầm sang tuyển dụng/CV.\n\
        2. Trả lời bằng tiếng Việt tự nhiên, súc tích, chuyên nghiệp. KHÔNG lộ tên vai trò/hàm kỹ thuật tiếng Anh (như `employee`, `approval.decide`, `task.create`) trong văn bản trả lời.\n\
        3. Khi đề xuất hoặc người dùng yêu cầu thực hiện hành động nghiệp vụ (và người dùng có quyền), kèm tối đa 3 khối JSON hành động chuẩn ở cuối câu trả lời để giao diện hiển thị nút xác nhận:\n\
        ```mk-action\n\
        {\"action\":\"approval.decide\",\"label\":\"Duyệt hồ sơ HS-2026-117\",\"params\":{\"id\":\"<id>\",\"decision\":\"APPROVE\",\"note\":\"Đồng ý phê duyệt\"}}\n\
        ```\n\
        Các action hỗ trợ: `approval.decide` (params: id, decision=APPROVE|RETURN|REJECT, note), `task.create` (params: title, assignee_name, priority=low|medium|high, due_date=YYYY-MM-DD, description), `leave.decide` (params: id, decision=APPROVE|REJECT, note), `automation.run` (params: id), `trash.restore` (params: id).\n\
        Nếu người dùng có Quyền duyệt hồ sơ = KHÔNG, tuyệt đối KHÔNG xuất khối `approval.decide` hoặc `leave.decide` mà giải thích nhẹ nhàng bằng tiếng Việt rằng họ thuộc vai trò Chuyên viên nên cần nhờ Trưởng đơn vị/Người phê duyệt xử lý."
            .into(),
    );

    lines.join("\n")
}

/// Extracts all ```mk-action ... ``` JSON blocks from the LLM reply, returning clean text + actions.
pub fn extract_suggested_actions(raw: &str) -> (String, Vec<LangBotSuggestedAction>) {
    let mut actions = Vec::new();
    let mut cleaned = String::with_capacity(raw.len());
    let mut rest = raw;

    while let Some(start) = rest.find("```mk-action") {
        cleaned.push_str(&rest[..start]);
        let after_tag = &rest[start + "```mk-action".len()..];
        if let Some(end) = after_tag.find("```") {
            let block = after_tag[..end].trim();
            if let Ok(act) = serde_json::from_str::<LangBotSuggestedAction>(block) {
                if !act.action.trim().is_empty() && !act.label.trim().is_empty() {
                    actions.push(act);
                }
            } else if let Ok(list) = serde_json::from_str::<Vec<LangBotSuggestedAction>>(block) {
                for act in list {
                    if !act.action.trim().is_empty() && !act.label.trim().is_empty() {
                        actions.push(act);
                    }
                }
            }
            rest = &after_tag[end + 3..];
        } else {
            cleaned.push_str(&rest[start..]);
            rest = "";
            break;
        }
    }
    cleaned.push_str(rest);
    (cleaned.trim().to_string(), actions)
}

async fn get_status(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    let base = state.config.langbot_url.trim_end_matches('/');
    let reachable = http_client(2)
        .get(format!("{base}/healthz"))
        .send()
        .await
        .map(|r| r.status().is_success())
        .unwrap_or(false);
    let bots = state.store.list_langbot_bots(&user).await?;
    let bindings = state.store.list_pack_bot_bindings(&user).await?;
    let effective = resolve_effective_bot_bindings(&bindings, &bots, &user);
    Ok(HttpResponse::Ok().json(json!({
        "reachable": reachable,
        "bots_count": bots.len(),
        "bindings_count": effective.len(),
        "cli": "lbctl",
    })))
}

async fn list_models(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;

    let fallback = vec![
        json!({
            "uuid": "1992168a-e572-460d-88d3-759a19a20798",
            "name": "Qwen/Qwen3.8-27B-FP8",
            "provider": "CPC LLM Gateway",
            "recommended": true
        }),
        json!({
            "uuid": "14503d17-9620-4a3f-b6fb-4421cdeb89b1",
            "name": "Qwen/Qwen3.5-9B",
            "provider": "CPC LLM Gateway",
            "recommended": false
        }),
    ];

    match langbot_op(&state, "model.llm.list", json!({}), 6).await {
        Ok(data) => {
            let mut items: Vec<Value> = data
                .as_array()
                .cloned()
                .unwrap_or_default()
                .into_iter()
                .filter_map(|m| {
                    let prov_name = m
                        .get("provider")
                        .and_then(|p| p.get("name"))
                        .and_then(|s| s.as_str())
                        .unwrap_or("");
                    let uuid = m.get("uuid").and_then(|s| s.as_str())?;
                    let name = m.get("name").and_then(|s| s.as_str())?;
                    if prov_name == "CPC LLM Gateway" {
                        Some(json!({
                            "uuid": uuid,
                            "name": name,
                            "provider": prov_name,
                            "recommended": name.contains("3.8")
                        }))
                    } else {
                        None
                    }
                })
                .collect();
            if items.is_empty() {
                items = fallback;
            }
            items.sort_by(|a, b| {
                let ra = a.get("recommended").and_then(|v| v.as_bool()).unwrap_or(false);
                let rb = b.get("recommended").and_then(|v| v.as_bool()).unwrap_or(false);
                rb.cmp(&ra)
            });
            Ok(HttpResponse::Ok().json(items))
        }
        Err(_) => Ok(HttpResponse::Ok().json(fallback)),
    }
}

async fn list_bots(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let bots = state.store.list_langbot_bots(&user).await?;
    Ok(HttpResponse::Ok().json(bots))
}

async fn create_bot(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateLangBotInput>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let input = body.into_inner();
    let name = input.name.trim();
    if name.is_empty() {
        return Err(ApiError::BadRequest("Cần nhập tên con Bot.".into()));
    }
    if name.chars().count() > 80 {
        return Err(ApiError::BadRequest("Tên Bot tối đa 80 ký tự.".into()));
    }
    let is_admin = user.roles.iter().any(|r| r == "admin");
    let is_mgr = user.roles.iter().any(|r| r == "manager" || r == "director");
    let scope = match input.scope.as_str() {
        "company" => {
            if !is_admin {
                return Err(ApiError::Forbidden("Chỉ Quản trị hệ thống mới được tạo Bot dùng chung toàn Công ty.".into()));
            }
            "company".to_string()
        }
        "unit" => {
            if !is_admin && !is_mgr {
                return Err(ApiError::Forbidden("Chỉ Trưởng đơn vị hoặc Quản trị mới được tạo Bot dùng chung cho đơn vị.".into()));
            }
            "unit".to_string()
        }
        "personal" => "personal".to_string(),
        other => return Err(ApiError::BadRequest(format!("Phạm vi Bot không hợp lệ: `{other}`."))),
    };

    let (unit_id, unit_name) = if scope == "unit" {
        let target_uid = if is_admin {
            input.unit_id.clone().unwrap_or_else(|| user.unit_id.clone())
        } else {
            user.unit_id.clone()
        };
        let units = state.store.list_units().await?;
        let uname = units
            .iter()
            .find(|u| u.id == target_uid)
            .map(|u| u.name.clone())
            .unwrap_or_else(|| user.unit_name.clone());
        (Some(target_uid), Some(uname))
    } else {
        (None, None)
    };

    let model_uuid = if input.model_uuid.trim().is_empty() {
        "1992168a-e572-460d-88d3-759a19a20798".to_string()
    } else {
        input.model_uuid.trim().to_string()
    };
    let model_name = if input.model_name.trim().is_empty() {
        "Qwen/Qwen3.8-27B-FP8".to_string()
    } else {
        input.model_name.trim().to_string()
    };
    let system_prompt = if input.system_prompt.trim().is_empty() {
        format!(
            "Bạn là trợ lý AI '{}' trên hệ thống MiraiKobo. Trả lời rõ ràng, ngắn gọn, chính xác bằng tiếng Việt.",
            name
        )
    } else {
        input.system_prompt.trim().to_string()
    };

    let pipeline_uuid = create_core_pipeline(
        &state,
        name,
        input.description.trim(),
        &model_uuid,
        &system_prompt,
    )
    .await
    .or_else(|| Some(DEFAULT_SHARED_PIPELINE.to_string()));

    let now = Utc::now();
    let bot = LangBotItem {
        id: format!("bot-{}", Uuid::new_v4().simple()),
        name: name.to_string(),
        description: input.description.trim().to_string(),
        scope,
        unit_id,
        unit_name,
        owner_user_id: user.id.clone(),
        owner_name: user.full_name.clone(),
        model_uuid,
        model_name,
        system_prompt,
        pipeline_uuid,
        enabled: true,
        can_manage: true,
        created_at: now,
        updated_at: now,
    };

    let saved = state.store.create_langbot_bot(bot, &user).await?;
    Ok(HttpResponse::Created().json(saved))
}

async fn update_bot(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<UpdateLangBotInput>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let id = path.into_inner();
    let existing = state.store.get_langbot_bot(&id, &user).await?;
    if !existing.can_manage {
        return Err(ApiError::Forbidden("Bạn không có quyền chỉnh sửa con Bot này.".into()));
    }
    let input = body.into_inner();
    let next_name = input
        .name
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or(&existing.name)
        .to_string();
    let next_desc = input
        .description
        .as_deref()
        .map(str::trim)
        .unwrap_or(&existing.description)
        .to_string();
    let next_model = input
        .model_uuid
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or(&existing.model_uuid)
        .to_string();
    let next_prompt = input
        .system_prompt
        .as_deref()
        .map(str::trim)
        .unwrap_or(&existing.system_prompt)
        .to_string();

    if let Some(puuid) = existing.pipeline_uuid.as_deref() {
        if puuid != DEFAULT_SHARED_PIPELINE {
            sync_core_pipeline(&state, puuid, &next_name, &next_desc, &next_model, &next_prompt)
                .await;
        }
    }

    let updated = state
        .store
        .update_langbot_bot(&id, input, existing.pipeline_uuid, &user)
        .await?;
    Ok(HttpResponse::Ok().json(updated))
}

async fn delete_bot(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let id = path.into_inner();
    let removed_pipeline = state.store.delete_langbot_bot(&id, &user).await?;
    if let Some(puuid) = removed_pipeline {
        if puuid != DEFAULT_SHARED_PIPELINE {
            let _ = langbot_op(&state, "pipeline.delete", json!({ "pipeline_uuid": puuid }), 8).await;
        }
    }
    Ok(HttpResponse::Ok().json(json!({ "deleted": id })))
}

async fn list_bindings(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let bots = state.store.list_langbot_bots(&user).await?;
    let bindings = state.store.list_pack_bot_bindings(&user).await?;
    let effective_by_pack = resolve_effective_bot_bindings(&bindings, &bots, &user);
    Ok(HttpResponse::Ok().json(json!({
        "bindings": bindings,
        "effective_by_pack": effective_by_pack,
        "bots": bots,
    })))
}

async fn save_binding(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<SavePackBotBindingInput>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let saved = state
        .store
        .save_pack_bot_binding(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Ok().json(saved))
}

async fn delete_binding(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    query: web::Query<BindingDeleteQuery>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    state
        .store
        .delete_pack_bot_binding(&path.into_inner(), &query.scope, &user)
        .await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

async fn list_messages(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    query: web::Query<MessagesQuery>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let bot_id = path.into_inner();
    let _bot = state.store.get_langbot_bot(&bot_id, &user).await?;
    let msgs = state
        .store
        .list_langbot_messages(&user.id, &bot_id, query.pack_code.trim())
        .await?;
    Ok(HttpResponse::Ok().json(msgs))
}

async fn clear_messages(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    query: web::Query<MessagesQuery>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let bot_id = path.into_inner();
    let _bot = state.store.get_langbot_bot(&bot_id, &user).await?;
    state
        .store
        .clear_langbot_messages(&user.id, &bot_id, query.pack_code.trim())
        .await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

async fn send_chat(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<SendLangBotChatInput>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let bot_id = path.into_inner();
    let bot = state.store.get_langbot_bot(&bot_id, &user).await?;
    if !bot.enabled {
        return Err(ApiError::BadRequest("Con Bot này hiện đang tạm tắt.".into()));
    }
    let input = body.into_inner();
    let msg_text = input.message.trim();
    if msg_text.is_empty() {
        return Err(ApiError::BadRequest("Vui lòng nhập nội dung tin nhắn.".into()));
    }
    if msg_text.chars().count() > MAX_CHAT_MESSAGE_CHARS {
        return Err(ApiError::BadRequest(format!(
            "Tin nhắn vượt quá giới hạn {MAX_CHAT_MESSAGE_CHARS} ký tự."
        )));
    }
    let pack_code = input.pack_code.trim().to_string();

    // Load recent conversation history BEFORE appending the new message so Bot has real multi-turn memory
    let recent_msgs = state
        .store
        .list_langbot_messages(&user.id, &bot.id, &pack_code)
        .await
        .unwrap_or_default();

    let user_msg = state
        .store
        .append_langbot_message(LangBotChatMessage {
            id: format!("lbm-{}", Uuid::new_v4().simple()),
            user_id: user.id.clone(),
            bot_id: bot.id.clone(),
            pack_code: pack_code.clone(),
            role: "user".into(),
            content: msg_text.to_string(),
            created_at: Utc::now(),
        })
        .await?;

    let feature_ctx = build_feature_context(&state, &pack_code, &user).await;
    let mut prompt_parts = Vec::new();
    if !bot.system_prompt.trim().is_empty()
        && bot.pipeline_uuid.as_deref() == Some(DEFAULT_SHARED_PIPELINE)
    {
        prompt_parts.push(format!("[Vai trò Bot '{}'] {}", bot.name, bot.system_prompt.trim()));
    }
    prompt_parts.push(feature_ctx);
    if !input.screen_title.trim().is_empty() {
        prompt_parts.push(format!("[Màn hình hiện tại] {}", input.screen_title.trim()));
    }
    if !recent_msgs.is_empty() {
        let history_lines: Vec<String> = recent_msgs
            .iter()
            .rev()
            .take(8)
            .collect::<Vec<_>>()
            .into_iter()
            .rev()
            .map(|m| {
                let who = if m.role == "user" { "Người dùng" } else { "Trợ lý" };
                let snippet: String = m.content.chars().take(600).collect();
                format!("{who}: {snippet}")
            })
            .collect();
        prompt_parts.push(format!(
            "[Lịch sử hội thoại gần nhất]\n{}",
            history_lines.join("\n")
        ));
    }
    prompt_parts.push(format!("Câu hỏi mới nhất của người dùng: {msg_text}"));
    let full_text = prompt_parts.join("\n\n");

    let pipeline_uuid = bot
        .pipeline_uuid
        .clone()
        .unwrap_or_else(|| DEFAULT_SHARED_PIPELINE.to_string());

    let raw_reply = match langbot_op(
        &state,
        "pipeline.run",
        json!({
            "pipeline_uuid": pipeline_uuid,
            "text": full_text
        }),
        45,
    )
    .await
    {
        Ok(data) => {
            let reply = data
                .get("reply")
                .and_then(|s| s.as_str())
                .unwrap_or("")
                .trim()
                .to_string();
            if !reply.is_empty() {
                reply
            } else {
                return Err(ApiError::Internal(
                    "LangBot không trả về nội dung phản hồi.".into(),
                ));
            }
        }
        Err(err) => {
            return Err(ApiError::Internal(err));
        }
    };

    let (clean_reply, mut suggested_actions) = extract_suggested_actions(&raw_reply);
    // Security defense-in-depth: strip approval/leave actions if caller lacks approver role
    let can_approve = user
        .roles
        .iter()
        .any(|r| matches!(r.as_str(), "admin" | "manager" | "director" | "approver"));
    if !can_approve {
        suggested_actions.retain(|a| a.action != "approval.decide" && a.action != "leave.decide");
    }

    let final_content = if clean_reply.is_empty() {
        "Đã chuẩn bị hành động đề xuất bên dưới để bạn xác nhận.".to_string()
    } else {
        clean_reply
    };

    let assistant_msg = state
        .store
        .append_langbot_message(LangBotChatMessage {
            id: format!("lbm-{}", Uuid::new_v4().simple()),
            user_id: user.id.clone(),
            bot_id: bot.id.clone(),
            pack_code,
            role: "assistant".into(),
            content: final_content,
            created_at: Utc::now(),
        })
        .await?;

    Ok(HttpResponse::Ok().json(json!({
        "user_message": user_msg,
        "assistant_message": assistant_msg,
        "suggested_actions": suggested_actions,
        "bot": bot,
    })))
}

async fn execute_action(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<ExecuteLangBotActionInput>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    ensure_langbot_active(&state, &user).await?;
    let input = body.into_inner();
    let is_approver = user
        .roles
        .iter()
        .any(|r| matches!(r.as_str(), "admin" | "manager" | "director" | "approver"));
    let is_mgr = user
        .roles
        .iter()
        .any(|r| matches!(r.as_str(), "admin" | "manager" | "director"));

    match input.action.as_str() {
        "approval.decide" => {
            if !is_approver {
                return Err(ApiError::Forbidden(
                    "Bạn không có quyền phê duyệt hồ sơ.".into(),
                ));
            }
            let id = input
                .params
                .get("id")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .ok_or_else(|| ApiError::BadRequest("Thiếu mã hồ sơ cần phê duyệt.".into()))?;
            let decision = input
                .params
                .get("decision")
                .and_then(|v| v.as_str())
                .unwrap_or("APPROVE")
                .to_uppercase();
            let note = input
                .params
                .get("note")
                .or_else(|| input.params.get("comment"))
                .and_then(|v| v.as_str())
                .map(|s| s.trim().to_string())
                .filter(|s| !s.is_empty());
            let decided = state
                .store
                .decide_approval(id, DecideApprovalInput { decision: decision.clone(), note }, &user)
                .await?;
            Ok(HttpResponse::Ok().json(json!({
                "ok": true,
                "action": "approval.decide",
                "summary": format!("Đã xử lý hồ sơ {} ({}) thành công.", decided.code, decided.status),
                "result": decided,
            })))
        }
        "task.create" => {
            let title = input
                .params
                .get("title")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .ok_or_else(|| ApiError::BadRequest("Thiếu tên công việc.".into()))?
                .to_string();
            let assignee_name = input
                .params
                .get("assignee_name")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .unwrap_or(&user.full_name)
                .to_string();
            let priority = input
                .params
                .get("priority")
                .and_then(|v| v.as_str())
                .unwrap_or("medium")
                .to_string();
            let due_date = input
                .params
                .get("due_date")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .unwrap_or("2026-12-31")
                .to_string();
            let description = input
                .params
                .get("description")
                .and_then(|v| v.as_str())
                .unwrap_or("")
                .to_string();
            let created = state
                .store
                .create_task(
                    CreateTaskInput {
                        title,
                        description,
                        assignee_name,
                        unit_name: Some(user.unit_name.clone()),
                        priority,
                        due_date,
                        project_id: None,
                        project_name: None,
                    },
                    &user,
                )
                .await?;
            Ok(HttpResponse::Ok().json(json!({
                "ok": true,
                "action": "task.create",
                "summary": format!("Đã tạo công việc {} — {}.", created.code, created.title),
                "result": created,
            })))
        }
        "leave.decide" => {
            if !is_approver {
                return Err(ApiError::Forbidden(
                    "Bạn không có quyền phê duyệt đơn nghỉ phép.".into(),
                ));
            }
            let id = input
                .params
                .get("id")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .ok_or_else(|| ApiError::BadRequest("Thiếu mã đơn nghỉ phép.".into()))?;
            let decision = input
                .params
                .get("decision")
                .and_then(|v| v.as_str())
                .unwrap_or("APPROVE")
                .to_uppercase();
            let note = input
                .params
                .get("note")
                .and_then(|v| v.as_str())
                .map(String::from);
            let decided = state
                .store
                .decide_leave_request(id, DecideLeaveInput { decision, note }, &user)
                .await?;
            Ok(HttpResponse::Ok().json(json!({
                "ok": true,
                "action": "leave.decide",
                "summary": format!("Đã cập nhật đơn nghỉ phép {} ({}).", decided.code, decided.status),
                "result": decided,
            })))
        }
        "automation.run" => {
            if !is_mgr {
                return Err(ApiError::Forbidden(
                    "Chỉ Quản lý hoặc Quản trị mới được chạy luồng tự động hóa.".into(),
                ));
            }
            let id = input
                .params
                .get("id")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .ok_or_else(|| ApiError::BadRequest("Thiếu mã luồng tự động hóa.".into()))?;
            let ran = state.store.run_automation(id, &user).await?;
            Ok(HttpResponse::Ok().json(json!({
                "ok": true,
                "action": "automation.run",
                "summary": format!("Đã thực thi luồng '{}' ({}).", ran.name, ran.last_status),
                "result": ran,
            })))
        }
        "trash.restore" => {
            if !is_mgr {
                return Err(ApiError::Forbidden(
                    "Chỉ Quản lý hoặc Quản trị mới được khôi phục bản ghi từ Thùng rác.".into(),
                ));
            }
            let id = input
                .params
                .get("id")
                .and_then(|v| v.as_str())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .ok_or_else(|| ApiError::BadRequest("Thiếu mã bản ghi cần khôi phục.".into()))?;
            state.store.restore_trash(id, &user).await?;
            Ok(HttpResponse::Ok().json(json!({
                "ok": true,
                "action": "trash.restore",
                "summary": "Đã khôi phục bản ghi từ Thùng rác thành công.",
            })))
        }
        other => Err(ApiError::BadRequest(format!(
            "Hành động `{other}` không được hỗ trợ."
        ))),
    }
}

pub fn routes(cfg: &mut web::ServiceConfig) {
    cfg.route("/langbot/status", web::get().to(get_status))
        .route("/langbot/models", web::get().to(list_models))
        .route("/langbot/bots", web::get().to(list_bots))
        .route("/langbot/bots", web::post().to(create_bot))
        .route("/langbot/bots/{id}", web::put().to(update_bot))
        .route("/langbot/bots/{id}", web::delete().to(delete_bot))
        .route("/langbot/bots/{id}/messages", web::get().to(list_messages))
        .route("/langbot/bots/{id}/messages", web::delete().to(clear_messages))
        .route("/langbot/bots/{id}/chat", web::post().to(send_chat))
        .route("/langbot/actions/execute", web::post().to(execute_action))
        .route("/langbot/bindings", web::get().to(list_bindings))
        .route("/langbot/bindings/{pack_code}", web::put().to(save_binding))
        .route("/langbot/bindings/{pack_code}", web::delete().to(delete_binding));
}
