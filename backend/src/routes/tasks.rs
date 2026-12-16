use actix_web::{web, HttpRequest, HttpResponse};
use serde_json::json;

use crate::error::{ApiError, ApiResult};
use crate::models::{
    CreateApprovalInput, CreateChecklistInput, CreateCommentInput, CreateTaskInput,
    DecideApprovalInput, UpdateChecklistInput, UpdateTaskInput,
};
use crate::routes::auth::{require_approver, require_csrf_user, require_user};
use crate::AppState;

async fn list_tasks(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_tasks().await?))
}

async fn create_task(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateTaskInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let item = state.store.create_task(body.into_inner(), &user).await?;
    Ok(HttpResponse::Created().json(item))
}

async fn update_task(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<UpdateTaskInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let item = state
        .store
        .update_task(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Ok().json(item))
}

async fn delete_task(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    state.store.delete_task(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

async fn list_approvals(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_approvals().await?))
}

async fn create_approval(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateApprovalInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let item = state.store.create_approval(body.into_inner(), &user).await?;
    Ok(HttpResponse::Created().json(item))
}

async fn decide_approval(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<DecideApprovalInput>,
) -> ApiResult<HttpResponse> {
    let user = require_approver(&req, &state).await?;
    let item = state
        .store
        .decide_approval(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Ok().json(item))
}

async fn task_detail(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let id = path.into_inner();
    let task = state
        .store
        .list_tasks()
        .await?
        .into_iter()
        .find(|t| t.id == id || t.code == id)
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy công việc.".into()))?;
    let comments = state.store.list_task_comments(&task.id).await?;
    let checklists = state.store.list_task_checklists(&task.id).await?;
    let documents: Vec<_> = state
        .store
        .list_documents()
        .await?
        .into_iter()
        .filter(|d| d.linked_task_code.as_deref() == Some(task.code.as_str()))
        .collect();
    Ok(HttpResponse::Ok().json(json!({
        "task": task,
        "comments": comments,
        "checklists": checklists,
        "documents": documents,
    })))
}

async fn add_comment(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<CreateCommentInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let item = state
        .store
        .add_task_comment(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Created().json(item))
}

async fn add_checklist(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<CreateChecklistInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let item = state
        .store
        .add_task_checklist(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Created().json(item))
}

async fn toggle_checklist(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<(String, String)>,
    body: web::Json<UpdateChecklistInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let (task_id, item_id) = path.into_inner();
    let item = state
        .store
        .toggle_task_checklist(&task_id, &item_id, body.done, &user)
        .await?;
    Ok(HttpResponse::Ok().json(item))
}

async fn delete_checklist(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<(String, String)>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let (task_id, item_id) = path.into_inner();
    state
        .store
        .delete_task_checklist(&task_id, &item_id, &user)
        .await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

pub fn routes(cfg: &mut web::ServiceConfig) {
    cfg.route("/tasks", web::get().to(list_tasks))
        .route("/tasks", web::post().to(create_task))
        .route("/tasks/{id}", web::patch().to(update_task))
        .route("/tasks/{id}", web::delete().to(delete_task))
        .route("/tasks/{id}/detail", web::get().to(task_detail))
        .route("/tasks/{id}/comments", web::post().to(add_comment))
        .route("/tasks/{id}/checklists", web::post().to(add_checklist))
        .route("/tasks/{id}/checklists/{cid}", web::patch().to(toggle_checklist))
        .route("/tasks/{id}/checklists/{cid}", web::delete().to(delete_checklist))
        .route("/approvals", web::get().to(list_approvals))
        .route("/approvals", web::post().to(create_approval))
        .route("/approvals/{id}/decide", web::post().to(decide_approval));
}
