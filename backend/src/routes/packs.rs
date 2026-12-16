use std::time::Duration;
use actix_web::{web, HttpRequest, HttpResponse};
use serde::Deserialize;
use serde_json::json;
use tokio::net::TcpStream;

use crate::error::ApiResult;
use crate::models::{SavePackAssignmentInput, UpdatePackPolicyInput};
use crate::routes::auth::{require_admin, require_user};
use crate::AppState;

#[derive(Deserialize, Default)]
struct InstallPayload {
    #[serde(default)]
    install_dependencies: bool,
}

#[derive(Deserialize, Default)]
struct UninstallPayload {
    #[serde(default)]
    cascade: bool,
}

#[derive(Deserialize)]
struct TogglePayload {
    enabled: bool,
    #[serde(default)]
    cascade: bool,
}

#[derive(Deserialize)]
struct AssignmentQuery {
    pack_code: Option<String>,
}

async fn list_packs(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_packs_for_user(&user).await?))
}

async fn update_pack_policy(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<UpdatePackPolicyInput>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let result = state
        .store
        .update_pack_policy(&path.into_inner(), &body.company_policy, body.cascade, &user)
        .await?;
    Ok(HttpResponse::Ok().json(result))
}

async fn user_install_pack(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: Option<web::Json<InstallPayload>>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    let install_deps = body.map(|b| b.install_dependencies).unwrap_or(false);
    let result = state
        .store
        .user_install_pack(&path.into_inner(), install_deps, &user)
        .await?;
    Ok(HttpResponse::Ok().json(result))
}

async fn user_uninstall_pack(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: Option<web::Json<UninstallPayload>>,
) -> ApiResult<HttpResponse> {
    let user = require_user(&req, &state).await?;
    let cascade = body.map(|b| b.cascade).unwrap_or(false);
    let result = state
        .store
        .user_uninstall_pack(&path.into_inner(), cascade, &user)
        .await?;
    Ok(HttpResponse::Ok().json(result))
}

async fn install_pack(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: Option<web::Json<InstallPayload>>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let install_deps = body.map(|b| b.install_dependencies).unwrap_or(false);
    let result = state
        .store
        .install_pack(&path.into_inner(), install_deps, &user)
        .await?;
    Ok(HttpResponse::Ok().json(result))
}

async fn uninstall_pack(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: Option<web::Json<UninstallPayload>>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let cascade = body.map(|b| b.cascade).unwrap_or(false);
    let result = state
        .store
        .uninstall_pack(&path.into_inner(), cascade, &user)
        .await?;
    Ok(HttpResponse::Ok().json(result))
}

async fn toggle_pack(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<TogglePayload>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let result = state
        .store
        .toggle_pack(&path.into_inner(), body.enabled, body.cascade, &user)
        .await?;
    Ok(HttpResponse::Ok().json(result))
}

async fn list_assignments(
    req: HttpRequest,
    state: web::Data<AppState>,
    query: web::Query<AssignmentQuery>,
) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let items = state
        .store
        .list_pack_assignments(query.pack_code.as_deref())
        .await?;
    Ok(HttpResponse::Ok().json(items))
}

async fn save_assignment(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<SavePackAssignmentInput>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let saved = state
        .store
        .save_pack_assignment(&path.into_inner(), body.into_inner(), &user)
        .await?;
    Ok(HttpResponse::Ok().json(saved))
}

async fn langbot_status(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let url = state.config.langbot_url.clone();
    let host_port = url
        .trim_start_matches("http://")
        .trim_start_matches("https://")
        .split('/')
        .next()
        .unwrap_or("127.0.0.1:5300")
        .to_string();
    let reachable = tokio::time::timeout(Duration::from_millis(600), TcpStream::connect(&host_port))
        .await
        .map(|r| r.is_ok())
        .unwrap_or(false);

    Ok(HttpResponse::Ok().json(json!({
        "code": "langbot",
        "instance_url": url,
        "reachable": reachable,
        "cli": "lbctl",
    })))
}

pub fn routes(cfg: &mut web::ServiceConfig) {
    cfg.route("/packs", web::get().to(list_packs))
        .route("/packs/assignments", web::get().to(list_assignments))
        .route("/packs/langbot/status", web::get().to(langbot_status))
        .route("/packs/{code}/install", web::post().to(install_pack))
        .route("/packs/{code}/uninstall", web::post().to(uninstall_pack))
        .route("/packs/{code}/toggle", web::post().to(toggle_pack))
        .route("/packs/{code}/policy", web::put().to(update_pack_policy))
        .route("/packs/{code}/user-install", web::post().to(user_install_pack))
        .route("/packs/{code}/user-uninstall", web::post().to(user_uninstall_pack))
        .route("/packs/{code}/assignments", web::put().to(save_assignment));
}
