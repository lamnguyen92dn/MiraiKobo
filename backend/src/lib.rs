pub mod config;
pub mod error;
pub mod models;
pub mod registry;
pub mod routes;
pub mod store;

use std::sync::Arc;
use actix_web::{middleware::DefaultHeaders, web};

use crate::config::AppConfig;
use crate::store::Store;

pub struct AppState {
    pub config: AppConfig,
    pub store: Arc<dyn Store>,
}

pub fn security_headers() -> DefaultHeaders {
    DefaultHeaders::new()
        .add(("X-Content-Type-Options", "nosniff"))
        .add(("X-Frame-Options", "DENY"))
        .add(("Referrer-Policy", "strict-origin-when-cross-origin"))
        .add(("Permissions-Policy", "camera=(), microphone=(), geolocation=()"))
}

pub fn configure_app(cfg: &mut web::ServiceConfig, state: web::Data<AppState>) {
    cfg.app_data(state).configure(routes::configure_api);
}

#[cfg(test)]
mod tests {
    use super::*;
    use actix_web::{http::StatusCode, test, App};
    use serde_json::{json, Value};

    use crate::store::memory::MemoryStore;

    fn test_state() -> web::Data<AppState> {
        web::Data::new(AppState {
            config: AppConfig {
                host: "127.0.0.1".into(),
                port: 8000,
                app_env: "test".into(),
                database_url: None,
                cookie_secure: false,
                langbot_url: "http://127.0.0.1:5300".into(),
                langbot_api_key: None,
                upload_dir: "./target/test_uploads".into(),
            },
            store: Arc::new(MemoryStore::seeded()),
        })
    }

    macro_rules! login_as {
        ($app:expr, $username:expr) => {{
            let req = test::TestRequest::post()
                .uri("/api/auth/login")
                .set_json(json!({ "username": $username, "password": "miraikobo123" }))
                .to_request();
            let resp = test::call_service(&$app, req).await;
            assert_eq!(resp.status(), StatusCode::OK);
            let cookie = resp.response().cookies().next().unwrap().into_owned();
            let body: Value = test::read_body_json(resp).await;
            let csrf = body["csrf_token"].as_str().unwrap().to_string();
            (cookie, csrf)
        }};
    }

    #[actix_web::test]
    async fn health_and_registries_work() {
        let state = test_state();
        let app = test::init_service(
            App::new()
                .wrap(security_headers())
                .configure(|c| configure_app(c, state.clone())),
        )
        .await;

        let req = test::TestRequest::get().uri("/api/health").to_request();
        let resp = test::call_service(&app, req).await;
        assert_eq!(resp.status(), StatusCode::OK);
        assert_eq!(resp.headers().get("x-frame-options").unwrap(), "DENY");
        let body: Value = test::read_body_json(resp).await;
        assert_eq!(body["status"], "ok");

        let req = test::TestRequest::get().uri("/api/registries").to_request();
        let body: Value = test::call_and_read_body_json(&app, req).await;
        assert!(body["field_types"].as_array().unwrap().len() >= 10);
    }

    #[actix_web::test]
    async fn csrf_and_rbac_are_strictly_enforced() {
        let state = test_state();
        let app = test::init_service(App::new().configure(|c| configure_app(c, state.clone()))).await;

        // 1. Unauthenticated blocked
        let unauth = test::TestRequest::get().uri("/api/packs").to_request();
        assert_eq!(test::call_service(&app, unauth).await.status(), StatusCode::UNAUTHORIZED);

        // 2. Employee login -> missing CSRF rejected (403)
        let (emp_cookie, emp_csrf) = login_as!(app, "ha.pt");
        let no_csrf = test::TestRequest::post()
            .uri("/api/tasks")
            .cookie(emp_cookie.clone())
            .set_json(json!({ "title": "No CSRF", "assignee_name": "Phạm Thu Hà", "due_date": "2026-12-30" }))
            .to_request();
        assert_eq!(test::call_service(&app, no_csrf).await.status(), StatusCode::FORBIDDEN);

        // 3. Employee WITH CSRF cannot install packs (admin only -> 403)
        let emp_pack = test::TestRequest::post()
            .uri("/api/packs/langbot/install")
            .cookie(emp_cookie.clone())
            .insert_header(("X-CSRF-Token", emp_csrf.clone()))
            .to_request();
        assert_eq!(test::call_service(&app, emp_pack).await.status(), StatusCode::FORBIDDEN);

        // 4. Employee WITH CSRF cannot decide approvals (approver only -> 403)
        let emp_ap = test::TestRequest::post()
            .uri("/api/approvals/ap-1/decide")
            .cookie(emp_cookie)
            .insert_header(("X-CSRF-Token", emp_csrf))
            .set_json(json!({ "decision": "APPROVE" }))
            .to_request();
        assert_eq!(test::call_service(&app, emp_ap).await.status(), StatusCode::FORBIDDEN);
    }

    #[actix_web::test]
    async fn full_admin_lifecycle_and_approval_side_effects_work() {
        let state = test_state();
        let app = test::init_service(App::new().configure(|c| configure_app(c, state.clone()))).await;
        let (cookie, csrf) = login_as!(app, "quan.tm");

        // Install standalone LangBot pack
        let install_req = test::TestRequest::post()
            .uri("/api/packs/langbot/install")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .to_request();
        let installed: Value = test::call_and_read_body_json(&app, install_req).await;
        assert_eq!(installed["installed"], true);

        // Approving a task proposal (`ap-1`) automatically creates a real task!
        let before_tasks: Vec<Value> = test::call_and_read_body_json(
            &app,
            test::TestRequest::get().uri("/api/tasks").cookie(cookie.clone()).to_request(),
        )
        .await;

        let dec_req = test::TestRequest::post()
            .uri("/api/approvals/ap-1/decide")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({ "decision": "APPROVE", "note": "Đồng ý triển khai" }))
            .to_request();
        let decided: Value = test::call_and_read_body_json(&app, dec_req).await;
        assert_eq!(decided["status"], "approved");

        let after_tasks: Vec<Value> = test::call_and_read_body_json(
            &app,
            test::TestRequest::get().uri("/api/tasks").cookie(cookie.clone()).to_request(),
        )
        .await;
        assert_eq!(after_tasks.len(), before_tasks.len() + 1);

        // Soft-delete a task -> appears in Trash -> restore returns it to tasks!
        let target_id = after_tasks[0]["id"].as_str().unwrap().to_string();
        let del_resp = test::call_service(
            &app,
            test::TestRequest::delete()
                .uri(&format!("/api/tasks/{target_id}"))
                .cookie(cookie.clone())
                .insert_header(("X-CSRF-Token", csrf.clone()))
                .to_request(),
        )
        .await;
        assert_eq!(del_resp.status(), StatusCode::OK);

        let trash: Vec<Value> = test::call_and_read_body_json(
            &app,
            test::TestRequest::get().uri("/api/trash").cookie(cookie.clone()).to_request(),
        )
        .await;
        assert!(!trash.is_empty());
        let tr_id = trash[0]["id"].as_str().unwrap();

        let restore_resp = test::call_service(
            &app,
            test::TestRequest::post()
                .uri(&format!("/api/trash/{tr_id}/restore"))
                .cookie(cookie)
                .insert_header(("X-CSRF-Token", csrf))
                .to_request(),
        )
        .await;
        assert_eq!(restore_resp.status(), StatusCode::OK);
    }
}
