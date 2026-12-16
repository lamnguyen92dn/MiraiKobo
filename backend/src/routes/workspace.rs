use actix_web::{web, HttpRequest, HttpResponse};
use serde_json::json;

use crate::error::{ApiError, ApiResult};
use crate::models::MenuGroup;
use crate::routes::auth::{require_admin, require_user};
use crate::AppState;

async fn workspace_summary(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    let connections = state.store.list_connections().await?;
    let datasets = state.store.list_datasets().await?;
    let packs = state.store.list_packs_for_user(&user).await?;
    let tasks = state.store.list_tasks().await?;
    let approvals = state.store.list_approvals().await?;
    let projects = state.store.list_projects().await?;
    let documents = state.store.list_documents().await?;
    let pending_approvals = approvals.iter().filter(|a| a.status == "pending").count();
    let active_packs = packs.iter().filter(|p| p.effective_available).count();

    // Real task distribution by status & unit for workspace charts (zero hardcoded demo numbers)
    let mut unit_counts: std::collections::BTreeMap<String, (i32, i32)> = std::collections::BTreeMap::new();
    for t in &tasks {
        let entry = unit_counts.entry(t.unit_name.clone()).or_insert((0, 0));
        entry.0 += 1;
        if t.status == "done" {
            entry.1 += 1;
        }
    }
    let unit_chart: Vec<_> = unit_counts
        .into_iter()
        .map(|(unit, (total, done))| json!({ "unit": unit, "total": total, "done": done }))
        .collect();

    Ok(HttpResponse::Ok().json(json!({
        "user": user,
        "metrics": {
            "connections": connections.len(),
            "datasets": datasets.len(),
            "active_packs": active_packs,
            "total_packs": packs.len(),
            "open_tasks": tasks.iter().filter(|t| t.status != "done").count(),
            "done_tasks": tasks.iter().filter(|t| t.status == "done").count(),
            "pending_approvals": pending_approvals,
            "projects": projects.len(),
            "documents": documents.len(),
        },
        "unit_chart": unit_chart,
        "recent_tasks": tasks.into_iter().take(6).collect::<Vec<_>>(),
        "pending_approvals": approvals.into_iter().filter(|a| a.status == "pending").take(5).collect::<Vec<_>>(),
    })))
}

async fn get_menu(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let menu = state.store.get_menu().await?;
    Ok(HttpResponse::Ok().json(menu))
}

async fn save_menu(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<Vec<MenuGroup>>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let groups = body.into_inner();
    if groups.is_empty() {
        return Err(ApiError::BadRequest("Thanh điều hướng phải có ít nhất 1 nhóm menu.".into()));
    }
    let mut total_items = 0usize;
    for g in &groups {
        if g.label.trim().is_empty() {
            return Err(ApiError::BadRequest("Tên nhóm menu không được để trống.".into()));
        }
        total_items += g.items.len();
    }
    if total_items == 0 {
        return Err(ApiError::BadRequest("Thanh điều hướng phải giữ lại ít nhất 1 màn hình.".into()));
    }
    let saved = state.store.save_menu(groups, &user).await?;
    Ok(HttpResponse::Ok().json(saved))
}

pub fn routes(cfg: &mut web::ServiceConfig) {
    cfg.route("/workspace", web::get().to(workspace_summary))
        .route("/menu", web::get().to(get_menu))
        .route("/menu", web::put().to(save_menu));
}
