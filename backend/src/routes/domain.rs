use std::path::PathBuf;
use actix_web::{http::header, web, HttpRequest, HttpResponse};
use base64::{engine::general_purpose::STANDARD as B64, Engine as _};
use serde::Deserialize;
use serde_json::json;
use uuid::Uuid;

use crate::error::{ApiError, ApiResult};
use crate::models::{
    CreateAutomationInput, CreateDocumentInput, CreateLeaveRequestInput, CreateProjectInput,
    CreateRoomBookingInput, CreateUnitInput, CreateUserInput, CreateWeeklyReportInput,
    DecideLeaveInput, UpdateKScoreInput, UpdateKnlInput, UpdateProjectInput, UpdateUserInput,
};
use crate::routes::auth::{require_admin, require_approver, require_csrf_user, require_user};
use crate::AppState;

#[derive(Deserialize)]
struct ToggleInput {
    enabled: bool,
}

async fn ensure_pack_enabled(state: &AppState, code: &str) -> ApiResult<()> {
    let packs = state.store.list_packs().await?;
    let active = packs.iter().any(|p| p.code == code && p.installed && p.enabled);
    if !active {
        return Err(ApiError::Forbidden(format!(
            "Gói tính năng `{code}` hiện chưa cài đặt hoặc đang tắt trong Kho tính năng."
        )));
    }
    Ok(())
}

// ---------- Users & Units ----------

async fn list_users(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_users().await?))
}

async fn create_user(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateUserInput>,
) -> ApiResult<HttpResponse> {
    let actor = require_admin(&req, &state).await?;
    let mut input = body.into_inner();
    input.username = input.username.trim().to_string();
    input.full_name = input.full_name.trim().to_string();
    input.title = input.title.trim().to_string();
    if input.username.len() < 2 || input.username.len() > 48
        || !input.username.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
    {
        return Err(ApiError::BadRequest(
            "Tên đăng nhập phải từ 2–48 ký tự, chỉ gồm chữ cái không dấu, số và . _ -".into(),
        ));
    }
    if input.full_name.is_empty() || input.full_name.len() > 120 {
        return Err(ApiError::BadRequest("Họ và tên không được để trống (tối đa 120 ký tự).".into()));
    }
    if input.password.trim().len() < 6 {
        return Err(ApiError::BadRequest("Mật khẩu khởi tạo phải tối thiểu 6 ký tự (không chỉ khoảng trắng).".into()));
    }
    if input.roles.is_empty() {
        return Err(ApiError::BadRequest("Cần chọn ít nhất 1 vai trò phân quyền.".into()));
    }
    let u = state.store.create_user(input, &actor).await?;
    Ok(HttpResponse::Created().json(u))
}

async fn update_user(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<UpdateUserInput>,
) -> ApiResult<HttpResponse> {
    let actor = require_admin(&req, &state).await?;
    let target_id = path.into_inner();
    let mut input = body.into_inner();
    if let Some(ref name) = input.full_name {
        let trimmed = name.trim();
        if trimmed.is_empty() || trimmed.len() > 120 {
            return Err(ApiError::BadRequest("Họ và tên không được để trống (tối đa 120 ký tự).".into()));
        }
        input.full_name = Some(trimmed.to_string());
    }
    if let Some(ref roles) = input.roles {
        if roles.is_empty() {
            return Err(ApiError::BadRequest("Tài khoản phải có ít nhất 1 vai trò phân quyền.".into()));
        }
        if target_id == actor.id && !roles.iter().any(|r| r == "admin") {
            return Err(ApiError::BadRequest("Không thể tự gỡ quyền Quản trị hệ thống khỏi tài khoản đang đăng nhập.".into()));
        }
    }
    if target_id == actor.id && input.active == Some(false) {
        return Err(ApiError::BadRequest("Không thể tự khóa tài khoản đang đăng nhập.".into()));
    }
    if let Some(ref pw) = input.reset_password {
        if pw.trim().len() < 6 {
            return Err(ApiError::BadRequest("Mật khẩu đặt lại phải tối thiểu 6 ký tự.".into()));
        }
    }
    let u = state.store.update_user(&target_id, input, &actor).await?;
    Ok(HttpResponse::Ok().json(u))
}

async fn list_units(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_units().await?))
}

async fn create_unit(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateUnitInput>,
) -> ApiResult<HttpResponse> {
    let actor = require_admin(&req, &state).await?;
    let mut input = body.into_inner();
    input.code = input.code.trim().to_string();
    input.name = input.name.trim().to_string();
    input.head_name = input.head_name.trim().to_string();
    if input.code.is_empty() || input.code.len() > 32
        || !input.code.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-'))
    {
        return Err(ApiError::BadRequest(
            "Mã đơn vị không hợp lệ (1–32 ký tự, chỉ dùng chữ không dấu, số và . _ -).".into(),
        ));
    }
    if input.name.is_empty() || input.name.len() > 120 {
        return Err(ApiError::BadRequest("Tên đơn vị không được để trống (tối đa 120 ký tự).".into()));
    }
    let unit = state.store.create_unit(input, &actor).await?;
    Ok(HttpResponse::Created().json(unit))
}

// ---------- Projects ----------

async fn list_projects(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_projects().await?))
}

async fn project_detail(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let id = path.into_inner();
    let project = state
        .store
        .list_projects()
        .await?
        .into_iter()
        .find(|p| p.id == id || p.code == id)
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy dự án.".into()))?;
    let tasks: Vec<_> = state
        .store
        .list_tasks()
        .await?
        .into_iter()
        .filter(|t| {
            t.project_id.as_deref() == Some(project.id.as_str())
                || t.project_name.as_deref() == Some(project.name.as_str())
        })
        .collect();
    let documents: Vec<_> = state
        .store
        .list_documents()
        .await?
        .into_iter()
        .filter(|d| d.linked_project_code.as_deref() == Some(project.code.as_str()))
        .collect();
    Ok(HttpResponse::Ok().json(json!({
        "project": project,
        "tasks": tasks,
        "documents": documents,
    })))
}

async fn create_project(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateProjectInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let mut input = body.into_inner();
    input.name = input.name.trim().to_string();
    if input.name.is_empty() || input.name.len() > 160 {
        return Err(ApiError::BadRequest("Tên dự án không được để trống (tối đa 160 ký tự).".into()));
    }
    if !input.start_date.is_empty() && !input.end_date.is_empty() && input.end_date < input.start_date {
        return Err(ApiError::BadRequest("Hạn kết thúc dự án không được nhỏ hơn ngày bắt đầu.".into()));
    }
    let p = state.store.create_project(input, &user).await?;
    Ok(HttpResponse::Created().json(p))
}

async fn update_project(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<UpdateProjectInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let p = state
        .store
        .update_project(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Ok().json(p))
}

async fn delete_project(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_approver(&req, &state).await?;
    state.store.delete_project(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

// ---------- Documents (Real Binary Storage & Download) ----------

async fn list_documents(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_documents().await?))
}

async fn create_document(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateDocumentInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let input = body.into_inner();

    let raw_bytes = if let Some(b64) = input.content_base64.as_deref().filter(|s| !s.trim().is_empty()) {
        let cleaned = b64.split(',').next_back().unwrap_or(b64).trim();
        B64.decode(cleaned)
            .map_err(|_| ApiError::BadRequest("Nội dung tệp base64 không hợp lệ.".into()))?
    } else {
        format!("MiraiKobo Document\nTitle: {}\nFile: {}\n", input.title.trim(), input.file_name.trim()).into_bytes()
    };

    if raw_bytes.len() > 15 * 1024 * 1024 {
        return Err(ApiError::BadRequest("Tệp tải lên vượt quá giới hạn 15 MB.".into()));
    }

    let safe_name: String = input
        .file_name
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '.' || c == '-' || c == '_' { c } else { '_' })
        .collect();
    let dir = PathBuf::from(&state.config.upload_dir);
    tokio::fs::create_dir_all(&dir)
        .await
        .map_err(|e| ApiError::Internal(format!("Không tạo được thư mục lưu tệp: {e}")))?;
    let stored_name = format!("{}_{}", Uuid::new_v4().simple(), if safe_name.is_empty() { "file.bin" } else { &safe_name });
    let full_path = dir.join(&stored_name);
    tokio::fs::write(&full_path, &raw_bytes)
        .await
        .map_err(|e| ApiError::Internal(format!("Không ghi được tệp: {e}")))?;

    let size_bytes = raw_bytes.len() as i64;
    let doc = state
        .store
        .create_document(input, Some(stored_name), size_bytes, &user)
        .await?;
    Ok(HttpResponse::Created().json(doc))
}

async fn download_document(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let doc = state.store.get_document(&path.into_inner()).await?;
    let bytes = if let Some(rel) = doc.storage_path.as_deref() {
        let clean = PathBuf::from(rel)
            .file_name()
            .map(|f| f.to_string_lossy().to_string())
            .unwrap_or_default();
        let full = PathBuf::from(&state.config.upload_dir).join(clean);
        match tokio::fs::read(&full).await {
            Ok(data) => data,
            Err(_) => format!(
                "MiraiKobo Document Snapshot\nCode: {}\nTitle: {}\nFile: {}\nUploaded by: {}\n",
                doc.code, doc.title, doc.file_name, doc.uploaded_by
            )
            .into_bytes(),
        }
    } else {
        format!(
            "MiraiKobo Seeded Document\nCode: {}\nTitle: {}\nFile: {}\nUnit: {}\nUploaded by: {}\n",
            doc.code, doc.title, doc.file_name, doc.unit_name, doc.uploaded_by
        )
        .into_bytes()
    };

    let safe_disp: String = doc
        .file_name
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '.' || c == '-' || c == '_' { c } else { '_' })
        .collect();
    Ok(HttpResponse::Ok()
        .insert_header((header::CONTENT_TYPE, doc.mime_type))
        .insert_header((
            header::CONTENT_DISPOSITION,
            format!("attachment; filename=\"{}\"", if safe_disp.is_empty() { "document.bin" } else { &safe_disp }),
        ))
        .body(bytes))
}

async fn delete_document(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    state.store.delete_document(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

// ---------- Weekly Reports, K-Scores, KNL ----------

async fn list_weekly_reports(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_weekly_reports().await?))
}

async fn create_weekly_report(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateWeeklyReportInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let r = state.store.create_weekly_report(body.into_inner(), &user).await?;
    Ok(HttpResponse::Created().json(r))
}

async fn review_weekly_report(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_approver(&req, &state).await?;
    let r = state.store.review_weekly_report(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(r))
}

async fn list_k_scores(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_k_scores().await?))
}

async fn update_k_score(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<UpdateKScoreInput>,
) -> ApiResult<HttpResponse> {
    let user = require_approver(&req, &state).await?;
    let k = state
        .store
        .update_k_score(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Ok().json(k))
}

async fn list_knl(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_knl_evaluations().await?))
}

async fn update_knl(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<UpdateKnlInput>,
) -> ApiResult<HttpResponse> {
    let user = require_approver(&req, &state).await?;
    let k = state
        .store
        .update_knl_evaluation(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Ok().json(k))
}

// ---------- Automations & Personal Notifications ----------

async fn list_automations(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_automations().await?))
}

async fn create_automation(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateAutomationInput>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let a = state.store.create_automation(body.into_inner(), &user).await?;
    Ok(HttpResponse::Created().json(a))
}

async fn toggle_automation(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<ToggleInput>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let a = state
        .store
        .toggle_automation(&path.into_inner(), body.enabled, &user)
        .await?;
    Ok(HttpResponse::Ok().json(a))
}

async fn run_automation(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let a = state.store.run_automation(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(a))
}

async fn list_notifications(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    let items = state.store.list_notifications(&user.id).await?;
    let unread = items.iter().filter(|n| !n.is_read).count();
    Ok(HttpResponse::Ok().json(json!({ "items": items, "unread_count": unread })))
}

async fn mark_notification_read(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    state.store.mark_notification_read(&user.id, &path.into_inner()).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

async fn mark_all_notifications_read(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    state.store.mark_all_notifications_read(&user.id).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

// ---------- Pack 13: Leave Requests (nghi_phep) ----------

async fn list_leave_requests(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    ensure_pack_enabled(&state, "nghi_phep").await?;
    Ok(HttpResponse::Ok().json(state.store.list_leave_requests().await?))
}

async fn create_leave_request(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateLeaveRequestInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    ensure_pack_enabled(&state, "nghi_phep").await?;
    let mut input = body.into_inner();
    input.reason = input.reason.trim().to_string();
    if input.start_date.trim().is_empty() || input.end_date.trim().is_empty() {
        return Err(ApiError::BadRequest("Vui lòng chọn ngày bắt đầu và ngày kết thúc.".into()));
    }
    if input.end_date < input.start_date {
        return Err(ApiError::BadRequest("Ngày kết thúc không được nhỏ hơn ngày bắt đầu.".into()));
    }
    if !input.days.is_finite() || input.days <= 0.0 || input.days > 365.0 {
        return Err(ApiError::BadRequest("Số ngày nghỉ phải lớn hơn 0 và không vượt quá 365.".into()));
    }
    if input.reason.is_empty() {
        return Err(ApiError::BadRequest("Vui lòng nhập lý do nghỉ phép.".into()));
    }
    let item = state.store.create_leave_request(input, &user).await?;
    Ok(HttpResponse::Created().json(item))
}

async fn decide_leave_request(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<DecideLeaveInput>,
) -> ApiResult<HttpResponse> {
    let user = require_approver(&req, &state).await?;
    ensure_pack_enabled(&state, "nghi_phep").await?;
    let item = state
        .store
        .decide_leave_request(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Ok().json(item))
}

// ---------- Pack 14: Room Bookings (phong_hop) ----------

async fn list_room_bookings(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    ensure_pack_enabled(&state, "phong_hop").await?;
    Ok(HttpResponse::Ok().json(state.store.list_room_bookings().await?))
}

async fn create_room_booking(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateRoomBookingInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    ensure_pack_enabled(&state, "phong_hop").await?;
    let mut input = body.into_inner();
    input.title = input.title.trim().to_string();
    if input.title.is_empty() || input.title.len() > 160 {
        return Err(ApiError::BadRequest("Nội dung cuộc họp không được để trống (tối đa 160 ký tự).".into()));
    }
    if input.booking_date.trim().is_empty() || input.start_time.trim().is_empty() || input.end_time.trim().is_empty() {
        return Err(ApiError::BadRequest("Vui lòng chọn đầy đủ ngày họp và khung giờ.".into()));
    }
    if input.end_time <= input.start_time {
        return Err(ApiError::BadRequest("Giờ kết thúc phải lớn hơn giờ bắt đầu.".into()));
    }
    if input.attendees < 1 || input.attendees > 500 {
        return Err(ApiError::BadRequest("Số người tham dự phải từ 1 đến 500.".into()));
    }
    let item = state.store.create_room_booking(input, &user).await?;
    Ok(HttpResponse::Created().json(item))
}

async fn delete_room_booking(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    ensure_pack_enabled(&state, "phong_hop").await?;
    state.store.delete_room_booking(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

// ---------- Trash ----------

async fn list_trash(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_trash().await?))
}

async fn restore_trash(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    state.store.restore_trash(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

pub fn routes(cfg: &mut web::ServiceConfig) {
    cfg.route("/users", web::get().to(list_users))
        .route("/users", web::post().to(create_user))
        .route("/users/{id}", web::patch().to(update_user))
        .route("/units", web::get().to(list_units))
        .route("/units", web::post().to(create_unit))
        .route("/projects", web::get().to(list_projects))
        .route("/projects", web::post().to(create_project))
        .route("/projects/{id}/detail", web::get().to(project_detail))
        .route("/projects/{id}", web::patch().to(update_project))
        .route("/projects/{id}", web::delete().to(delete_project))
        .route("/documents", web::get().to(list_documents))
        .route("/documents", web::post().to(create_document))
        .route("/documents/{id}/download", web::get().to(download_document))
        .route("/documents/{id}", web::delete().to(delete_document))
        .route("/weekly-reports", web::get().to(list_weekly_reports))
        .route("/weekly-reports", web::post().to(create_weekly_report))
        .route("/weekly-reports/{id}/review", web::post().to(review_weekly_report))
        .route("/k-scores", web::get().to(list_k_scores))
        .route("/k-scores/{id}", web::patch().to(update_k_score))
        .route("/knl", web::get().to(list_knl))
        .route("/knl/{id}", web::patch().to(update_knl))
        .route("/automations", web::get().to(list_automations))
        .route("/automations", web::post().to(create_automation))
        .route("/automations/{id}", web::patch().to(toggle_automation))
        .route("/automations/{id}/run", web::post().to(run_automation))
        .route("/notifications", web::get().to(list_notifications))
        .route("/notifications/read-all", web::post().to(mark_all_notifications_read))
        .route("/notifications/{id}/read", web::post().to(mark_notification_read))
        .route("/leave-requests", web::get().to(list_leave_requests))
        .route("/leave-requests", web::post().to(create_leave_request))
        .route("/leave-requests/{id}/decide", web::post().to(decide_leave_request))
        .route("/room-bookings", web::get().to(list_room_bookings))
        .route("/room-bookings", web::post().to(create_room_booking))
        .route("/room-bookings/{id}", web::delete().to(delete_room_booking))
        .route("/trash", web::get().to(list_trash))
        .route("/trash/{id}/restore", web::post().to(restore_trash));
}
