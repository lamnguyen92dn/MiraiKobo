use std::time::Duration;
use actix_web::{web, HttpRequest, HttpResponse};
use chrono::Utc;
use hmac::{Hmac, Mac};
use serde::Deserialize;
use serde_json::json;
use sha2::Sha256;
use uuid::Uuid;

use crate::error::{ApiError, ApiResult};
use crate::models::{CreateWebhookInput, ToggleWebhookInput, WebhookDelivery};
use crate::registry::default_registries;
use crate::routes::auth::{require_admin, require_user};
use crate::AppState;

type HmacSha256 = Hmac<Sha256>;

#[derive(Deserialize)]
struct SearchQuery {
    q: Option<String>,
}

#[derive(Deserialize)]
struct AuditQuery {
    limit: Option<usize>,
}

async fn health(state: web::Data<AppState>) -> HttpResponse {
    HttpResponse::Ok().json(json!({
        "status": "ok",
        "service": "miraikobo-backend",
        "runtime": "rust-actix-web",
        "storage": state.store.backend_kind(),
        "server_time": Utc::now().to_rfc3339(),
    }))
}

async fn registries() -> HttpResponse {
    HttpResponse::Ok().json(default_registries())
}

async fn search(
    req: HttpRequest,
    state: web::Data<AppState>,
    query: web::Query<SearchQuery>,
) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let hits = state.store.search(query.q.as_deref().unwrap_or("")).await?;
    Ok(HttpResponse::Ok().json(hits))
}

async fn audit(
    req: HttpRequest,
    state: web::Data<AppState>,
    query: web::Query<AuditQuery>,
) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let limit = query.limit.unwrap_or(50).clamp(1, 200);
    let events = state.store.list_audit(limit).await?;
    Ok(HttpResponse::Ok().json(events))
}

async fn list_webhooks(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_webhooks().await?))
}

async fn create_webhook(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateWebhookInput>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let hook = state.store.create_webhook(body.into_inner(), &user).await?;
    Ok(HttpResponse::Created().json(hook))
}

async fn toggle_webhook(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<ToggleWebhookInput>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let hook = state
        .store
        .toggle_webhook(&path.into_inner(), body.enabled, &user)
        .await?;
    Ok(HttpResponse::Ok().json(hook))
}

async fn delete_webhook(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    state.store.delete_webhook(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

async fn list_deliveries(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let list = state.store.list_webhook_deliveries(&path.into_inner()).await?;
    Ok(HttpResponse::Ok().json(list))
}

/// Real HMAC-SHA256 signed HTTP POST delivery test with persisted delivery log.
async fn test_webhook(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let id = path.into_inner();
    let hooks = state.store.list_webhooks().await?;
    let hook = hooks
        .into_iter()
        .find(|w| w.id == id)
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy webhook.".into()))?;

    let payload = json!({
        "event": "webhook.ping",
        "timestamp": Utc::now().to_rfc3339(),
        "actor": user.username,
        "webhook_id": hook.id,
    });
    let payload_str = payload.to_string();
    let mut mac = HmacSha256::new_from_slice(b"miraikobo-webhook-signing-secret")
        .map_err(|e| ApiError::Internal(e.to_string()))?;
    mac.update(payload_str.as_bytes());
    let sig = hex::encode(mac.finalize().into_bytes());

    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(4))
        .build()
        .map_err(|e| ApiError::Internal(e.to_string()))?;

    let delivery = match client
        .post(&hook.target_url)
        .header("Content-Type", "application/json")
        .header("X-MiraiKobo-Event", "webhook.ping")
        .header("X-MiraiKobo-Signature", format!("sha256={sig}"))
        .body(payload_str)
        .send()
        .await
    {
        Ok(resp) => {
            let code = resp.status().as_u16() as i32;
            let ok = resp.status().is_success();
            let text = resp.text().await.unwrap_or_default();
            WebhookDelivery {
                id: format!("del-{}", Uuid::new_v4().simple()),
                webhook_id: hook.id.clone(),
                event_name: "webhook.ping".into(),
                status_code: Some(code),
                success: ok,
                response_excerpt: text.chars().take(180).collect(),
                attempted_at: Utc::now(),
            }
        }
        Err(err) => WebhookDelivery {
            id: format!("del-{}", Uuid::new_v4().simple()),
            webhook_id: hook.id.clone(),
            event_name: "webhook.ping".into(),
            status_code: None,
            success: false,
            response_excerpt: err.to_string().chars().take(180).collect(),
            attempted_at: Utc::now(),
        },
    };

    state.store.record_webhook_delivery(delivery.clone()).await?;
    state
        .store
        .record_audit(
            &user,
            "webhook.test",
            "webhook",
            &hook.id,
            json!({ "success": delivery.success, "status_code": delivery.status_code }),
        )
        .await?;

    Ok(HttpResponse::Ok().json(delivery))
}

pub fn routes(cfg: &mut web::ServiceConfig) {
    cfg.route("/health", web::get().to(health))
        .route("/system/status", web::get().to(health))
        .route("/registries", web::get().to(registries))
        .route("/search", web::get().to(search))
        .route("/audit", web::get().to(audit))
        .route("/webhooks", web::get().to(list_webhooks))
        .route("/webhooks", web::post().to(create_webhook))
        .route("/webhooks/{id}", web::patch().to(toggle_webhook))
        .route("/webhooks/{id}", web::delete().to(delete_webhook))
        .route("/webhooks/{id}/test", web::post().to(test_webhook))
        .route("/webhooks/{id}/deliveries", web::get().to(list_deliveries));
}
