use std::collections::HashMap;
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant};

use actix_web::{
    cookie::{Cookie, SameSite},
    web, HttpRequest, HttpResponse,
};
use serde::Deserialize;
use serde_json::json;

use crate::error::{ApiError, ApiResult};
use crate::models::{ChangePasswordInput, SessionInfo, User};
use crate::AppState;

pub const SESSION_COOKIE: &str = "mk_session";
pub const CSRF_HEADER: &str = "x-csrf-token";

#[derive(Deserialize)]
pub struct LoginPayload {
    pub username: String,
    pub password: String,
}

// Sliding-window login rate limiter: max 10 failures per 5 minutes per account.
static LOGIN_FAILS: OnceLock<Mutex<HashMap<String, Vec<Instant>>>> = OnceLock::new();

fn fail_map() -> &'static Mutex<HashMap<String, Vec<Instant>>> {
    LOGIN_FAILS.get_or_init(|| Mutex::new(HashMap::new()))
}

fn check_rate_limit(key: &str) -> ApiResult<()> {
    let mut map = fail_map().lock().unwrap_or_else(|e| e.into_inner());
    let now = Instant::now();
    let window = Duration::from_secs(300);
    let entries = map.entry(key.to_lowercase()).or_default();
    entries.retain(|t| now.duration_since(*t) < window);
    if entries.len() >= 10 {
        return Err(ApiError::TooManyRequests(
            "Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau 5 phút.".into(),
        ));
    }
    Ok(())
}

fn record_login_failure(key: &str) {
    let mut map = fail_map().lock().unwrap_or_else(|e| e.into_inner());
    map.entry(key.to_lowercase())
        .or_default()
        .push(Instant::now());
}

fn clear_login_failures(key: &str) {
    let mut map = fail_map().lock().unwrap_or_else(|e| e.into_inner());
    map.remove(&key.to_lowercase());
}

pub async fn current_session(req: &HttpRequest, state: &AppState) -> ApiResult<Option<SessionInfo>> {
    let Some(cookie) = req.cookie(SESSION_COOKIE) else {
        return Ok(None);
    };
    state.store.get_session(cookie.value()).await
}

pub async fn require_user(req: &HttpRequest, state: &AppState) -> ApiResult<User> {
    match current_session(req, state).await? {
        Some(s) => Ok(s.user),
        None => Err(ApiError::Unauthorized("Chưa đăng nhập.".into())),
    }
}

/// Requires an authenticated session AND a valid `X-CSRF-Token` header for state-changing calls.
pub async fn require_csrf_user(req: &HttpRequest, state: &AppState) -> ApiResult<User> {
    let session = current_session(req, state)
        .await?
        .ok_or_else(|| ApiError::Unauthorized("Chưa đăng nhập.".into()))?;
    let provided = req
        .headers()
        .get(CSRF_HEADER)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    if provided.is_empty() || provided != session.csrf_token {
        return Err(ApiError::Forbidden(
            "Thiếu hoặc sai mã chống giả mạo phiên (CSRF token).".into(),
        ));
    }
    Ok(session.user)
}

/// Requires CSRF-verified session with `admin` role.
pub async fn require_admin(req: &HttpRequest, state: &AppState) -> ApiResult<User> {
    let user = require_csrf_user(req, state).await?;
    if !user.roles.iter().any(|r| r == "admin") {
        return Err(ApiError::Forbidden(
            "Chỉ quản trị hệ thống mới có quyền thực hiện thao tác này.".into(),
        ));
    }
    Ok(user)
}

/// Requires CSRF-verified session with approval authority (`admin`, `manager`, `approver`, `director`).
pub async fn require_approver(req: &HttpRequest, state: &AppState) -> ApiResult<User> {
    let user = require_csrf_user(req, state).await?;
    if !user
        .roles
        .iter()
        .any(|r| matches!(r.as_str(), "admin" | "manager" | "approver" | "director"))
    {
        return Err(ApiError::Forbidden(
            "Tài khoản của bạn không có quyền phê duyệt hồ sơ.".into(),
        ));
    }
    Ok(user)
}

async fn login(state: web::Data<AppState>, body: web::Json<LoginPayload>) -> ApiResult<HttpResponse> {
    let username = body.username.trim();
    check_rate_limit(username)?;
    let session = match state.store.authenticate(username, &body.password).await {
        Ok(s) => {
            clear_login_failures(username);
            s
        }
        Err(err) => {
            record_login_failure(username);
            return Err(err);
        }
    };
    let cookie = Cookie::build(SESSION_COOKIE, session.token.clone())
        .path("/")
        .http_only(true)
        .same_site(SameSite::Lax)
        .secure(state.config.cookie_secure)
        .finish();
    Ok(HttpResponse::Ok().cookie(cookie).json(json!({
        "user": session.user,
        "csrf_token": session.csrf_token,
    })))
}

async fn logout(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    if let Some(c) = req.cookie(SESSION_COOKIE) {
        let _ = state.store.delete_session(c.value()).await;
    }
    let mut removal = Cookie::build(SESSION_COOKIE, "").path("/").finish();
    removal.make_removal();
    Ok(HttpResponse::Ok()
        .cookie(removal)
        .json(json!({ "ok": true })))
}

async fn me(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let Some(session) = current_session(&req, &state).await? else {
        return Err(ApiError::Unauthorized("Chưa đăng nhập.".into()));
    };
    let notifs = state.store.list_notifications(&session.user.id).await.unwrap_or_default();
    let unread = notifs.iter().filter(|n| !n.is_read).count();
    Ok(HttpResponse::Ok().json(json!({
        "user": session.user,
        "csrf_token": session.csrf_token,
        "unread_notifications": unread,
    })))
}

async fn change_password(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<ChangePasswordInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    state.store.change_password(&user.id, body.into_inner()).await?;
    state.store.record_audit(&user, "auth.change_password", "user", &user.username, json!({})).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

pub fn routes(cfg: &mut web::ServiceConfig) {
    cfg.route("/auth/login", web::post().to(login))
        .route("/auth/logout", web::post().to(logout))
        .route("/auth/change-password", web::post().to(change_password))
        .route("/me", web::get().to(me));
}
