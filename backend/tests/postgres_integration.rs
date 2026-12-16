use std::sync::Arc;
use actix_web::{http::StatusCode, test, web, App};
use serde_json::{json, Value};

use miraikobo_backend::config::AppConfig;
use miraikobo_backend::store::postgres::PostgresStore;
use miraikobo_backend::store::Store;
use miraikobo_backend::{configure_app, security_headers, AppState};

#[actix_web::test]
async fn postgres_17_end_to_end_persistence_security_and_ddl() {
    let _ = dotenvy::dotenv();
    let db_url = match std::env::var("DATABASE_URL") {
        Ok(url) if !url.trim().is_empty() => url,
        _ => {
            eprintln!("Skipping postgres_integration: DATABASE_URL not set");
            return;
        }
    };

    let pg = PostgresStore::connect_and_migrate(&db_url)
        .await
        .expect("connect and run all migrations against PostgreSQL 17");
    let store: Arc<dyn Store> = Arc::new(pg);

    let state = web::Data::new(AppState {
        config: AppConfig {
            host: "127.0.0.1".into(),
            port: 8000,
            app_env: "test".into(),
            database_url: Some(db_url.clone()),
            cookie_secure: false,
            langbot_url: "http://127.0.0.1:5300".into(),
            langbot_api_key: None,
            upload_dir: "./target/pg_test_uploads".into(),
        },
        store,
    });

    let app = test::init_service(
        App::new()
            .wrap(security_headers())
            .configure(|c| configure_app(c, state.clone())),
    )
    .await;

    // 1. Health + Security headers
    let resp = test::call_service(&app, test::TestRequest::get().uri("/api/health").to_request()).await;
    assert_eq!(resp.status(), StatusCode::OK);
    assert_eq!(resp.headers().get("x-frame-options").unwrap(), "DENY");
    assert_eq!(resp.headers().get("x-content-type-options").unwrap(), "nosniff");

    // 2. Argon2id login as employee -> CSRF missing blocked -> Admin endpoint blocked
    let emp_resp = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/auth/login")
            .set_json(json!({ "username": "ha.pt", "password": "miraikobo123" }))
            .to_request(),
    )
    .await;
    assert_eq!(emp_resp.status(), StatusCode::OK);
    let emp_cookie = emp_resp.response().cookies().next().unwrap().into_owned();
    let emp_body: Value = test::read_body_json(emp_resp).await;
    let emp_csrf = emp_body["csrf_token"].as_str().unwrap().to_string();

    let no_csrf = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/projects")
            .cookie(emp_cookie.clone())
            .set_json(json!({ "name": "Blocked", "lead_name": "Phạm Thu Hà", "unit_name": "Phòng CNTT", "start_date": "2026-12-01", "end_date": "2026-12-31", "tasks_total": 3 }))
            .to_request(),
    )
    .await;
    assert_eq!(no_csrf.status(), StatusCode::FORBIDDEN);

    let emp_install = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/packs/langbot/install")
            .cookie(emp_cookie)
            .insert_header(("X-CSRF-Token", emp_csrf))
            .to_request(),
    )
    .await;
    assert_eq!(emp_install.status(), StatusCode::FORBIDDEN);

    // 3. Argon2id login as admin (`quan.tm`)
    let adm_resp = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/auth/login")
            .set_json(json!({ "username": "quan.tm", "password": "miraikobo123" }))
            .to_request(),
    )
    .await;
    assert_eq!(adm_resp.status(), StatusCode::OK);
    let cookie = adm_resp.response().cookies().next().unwrap().into_owned();
    let adm_body: Value = test::read_body_json(adm_resp).await;
    let csrf = adm_body["csrf_token"].as_str().unwrap().to_string();

    // 4. Create dynamic table in PostgreSQL `kobo_data` + add SQL column + import rows
    let unique = uuid::Uuid::new_v4().simple().to_string();
    let code = format!("pg_test_{}", &unique[..8]);
    let tbl: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri("/api/tables")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "code": code,
                "name": "Bảng kiểm thử PG17",
                "kind": "internal",
                "fields": [
                    { "key": "ma", "label": "Mã", "field_type": "text", "required": true, "read_only": false }
                ]
            }))
            .to_request(),
    )
    .await;
    let tbl_id = tbl["id"].as_str().unwrap().to_string();

    let updated_tbl: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri(&format!("/api/tables/{tbl_id}/fields"))
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "key": "diem_so",
                "label": "Điểm số",
                "field_type": "number",
                "required": false,
                "read_only": false
            }))
            .to_request(),
    )
    .await;
    assert_eq!(updated_tbl["fields"].as_array().unwrap().len(), 2);

    let import_res: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri(&format!("/api/tables/{tbl_id}/import"))
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "rows": [
                    { "ma": "PG-01", "diem_so": 95 },
                    { "ma": "PG-02", "diem_so": 88 }
                ]
            }))
            .to_request(),
    )
    .await;
    assert_eq!(import_res["imported"], 2);

    // 5. Domain CRUD: Create Task -> Soft delete -> Appears in Trash -> Restore!
    let created_task: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri("/api/tasks")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "title": "Kiểm thử PostgreSQL 17 End-to-End",
                "assignee_name": "Phạm Thu Hà",
                "unit_name": "Phòng CNTT",
                "priority": "high",
                "due_date": "2026-12-30"
            }))
            .to_request(),
    )
    .await;
    let task_id = created_task["id"].as_str().unwrap().to_string();

    let del_res = test::call_service(
        &app,
        test::TestRequest::delete()
            .uri(&format!("/api/tasks/{task_id}"))
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .to_request(),
    )
    .await;
    assert_eq!(del_res.status(), StatusCode::OK);

    let trash: Vec<Value> = test::call_and_read_body_json(
        &app,
        test::TestRequest::get().uri("/api/trash").cookie(cookie.clone()).to_request(),
    )
    .await;
    let found_trash = trash
        .iter()
        .find(|item| item["resource_id"].as_str() == Some(task_id.as_str()))
        .expect("deleted task must be recorded in trash_items");
    let trash_id = found_trash["id"].as_str().unwrap();

    let restore_res = test::call_service(
        &app,
        test::TestRequest::post()
            .uri(&format!("/api/trash/{trash_id}/restore"))
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .to_request(),
    )
    .await;
    assert_eq!(restore_res.status(), StatusCode::OK);

    // 6. Verify seeded domain APIs return real PG17 data
    for ep in [
        "/api/units",
        "/api/projects",
        "/api/documents",
        "/api/weekly-reports",
        "/api/k-scores",
        "/api/knl",
        "/api/automations",
        "/api/packs/assignments",
    ] {
        let items: Value = test::call_and_read_body_json(
            &app,
            test::TestRequest::get().uri(ep).cookie(cookie.clone()).to_request(),
        )
        .await;
        assert!(items.as_array().map(|a| !a.is_empty()).unwrap_or(false), "{ep} must return seeded PG rows");
    }

    // 7. Workspace live unit_chart aggregation
    let ws: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::get().uri("/api/workspace").cookie(cookie.clone()).to_request(),
    )
    .await;
    assert!(!ws["unit_chart"].as_array().unwrap().is_empty());

    // 8. Admin creates user -> user logs in -> changes password -> logs in with new password
    let uname = format!("e2e_{}", &unique[..6]);
    let created_user: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri("/api/users")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "username": uname,
                "full_name": "Kiểm thử Nhân sự",
                "password": "OldPassword123",
                "title": "Chuyên viên",
                "unit_id": "P-CNTT",
                "roles": ["employee"]
            }))
            .to_request(),
    )
    .await;
    assert_eq!(created_user["username"], uname);

    let new_login = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/auth/login")
            .set_json(json!({ "username": uname, "password": "OldPassword123" }))
            .to_request(),
    )
    .await;
    assert_eq!(new_login.status(), StatusCode::OK);
    let u_cookie = new_login.response().cookies().next().unwrap().into_owned();
    let u_body: Value = test::read_body_json(new_login).await;
    let u_csrf = u_body["csrf_token"].as_str().unwrap().to_string();

    let chpw = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/auth/change-password")
            .cookie(u_cookie)
            .insert_header(("X-CSRF-Token", u_csrf))
            .set_json(json!({ "current_password": "OldPassword123", "new_password": "NewPassword456" }))
            .to_request(),
    )
    .await;
    assert_eq!(chpw.status(), StatusCode::OK);

    let relogin = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/auth/login")
            .set_json(json!({ "username": uname, "password": "NewPassword456" }))
            .to_request(),
    )
    .await;
    assert_eq!(relogin.status(), StatusCode::OK);

    // 9. Real PostgreSQL Data Source Discover + Sync (`units` -> synced dataset + sync run log)
    let disc: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri("/api/data-sources/conn-pg-local/discover")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .to_request(),
    )
    .await;
    assert!(disc["tables"].as_array().unwrap().iter().any(|t| t["name"] == "units"));

    let sync_res: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri("/api/data-sources/conn-pg-local/sync")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({ "source_table": "units" }))
            .to_request(),
    )
    .await;
    assert!(sync_res["rows_synced"].as_i64().unwrap() >= 4);

    // 10. Project + Task + Checklist Rollup (completing task checklist auto-updates project to 100%)
    let proj: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri("/api/projects")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "name": format!("Dự án Rollup {}", &unique[..6]),
                "lead_name": "Trần Minh Quân",
                "unit_name": "Phòng CNTT",
                "start_date": "2026-12-01",
                "end_date": "2026-12-31",
                "tasks_total": 1
            }))
            .to_request(),
    )
    .await;
    let pid = proj["id"].as_str().unwrap().to_string();

    let ptask: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri("/api/tasks")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "title": "Đầu việc kiểm thử Rollup",
                "assignee_name": "Trần Minh Quân",
                "unit_name": "Phòng CNTT",
                "due_date": "2026-12-30",
                "project_id": pid
            }))
            .to_request(),
    )
    .await;
    let ptid = ptask["id"].as_str().unwrap().to_string();

    let ck: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri(&format!("/api/tasks/{ptid}/checklists"))
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({ "title": "Hoàn thành 100%" }))
            .to_request(),
    )
    .await;
    let ckid = ck["id"].as_str().unwrap();

    let ck_toggle = test::call_service(
        &app,
        test::TestRequest::patch()
            .uri(&format!("/api/tasks/{ptid}/checklists/{ckid}"))
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({ "done": true }))
            .to_request(),
    )
    .await;
    assert_eq!(ck_toggle.status(), StatusCode::OK);

    let pdetail: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::get().uri(&format!("/api/projects/{pid}/detail")).cookie(cookie.clone()).to_request(),
    )
    .await;
    assert_eq!(pdetail["project"]["progress"], 100);
    assert_eq!(pdetail["project"]["tasks_done"], 1);

    // 11. Real Binary Document Upload + Byte-for-Byte Download
    let doc: Value = test::call_and_read_body_json(
        &app,
        test::TestRequest::post()
            .uri("/api/documents")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "folder": "Kiểm thử",
                "title": "Tệp kiểm thử nhị phân",
                "file_name": "verify.txt",
                "mime_type": "text/plain",
                "content_base64": "TWlyYWlLb2JvIFByb2R1Y3Rpb24gT0s="
            }))
            .to_request(),
    )
    .await;
    let doc_id = doc["id"].as_str().unwrap();
    let dl = test::call_service(
        &app,
        test::TestRequest::get().uri(&format!("/api/documents/{doc_id}/download")).cookie(cookie.clone()).to_request(),
    )
    .await;
    assert_eq!(dl.status(), StatusCode::OK);
    let dl_bytes = test::read_body(dl).await;
    assert_eq!(dl_bytes.as_ref(), b"MiraiKobo Production OK");

    // 12. Pack 14 (`phong_hop`) Install + Booking + Double-Booking 409 Conflict Guard
    let _ = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/packs/phong_hop/install")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .to_request(),
    )
    .await;
    let year = 2030 + ((u32::from_str_radix(&unique[..4], 16).unwrap_or(1)) % 50);
    let month = 1 + ((u32::from_str_radix(&unique[4..6], 16).unwrap_or(0)) % 12);
    let day = 1 + ((u32::from_str_radix(&unique[6..8], 16).unwrap_or(0)) % 25);
    let slot_date = format!("{year:04}-{month:02}-{day:02}");
    let b1 = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/room-bookings")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "room_name": "Phòng họp A (Tầng 5)",
                "title": "Họp kiểm thử 1",
                "booking_date": slot_date,
                "start_time": "10:00",
                "end_time": "11:00",
                "attendees": 5
            }))
            .to_request(),
    )
    .await;
    assert_eq!(b1.status(), StatusCode::CREATED);
    let b1_body: Value = test::read_body_json(b1).await;
    let b1_id = b1_body["id"].as_str().unwrap().to_string();

    let b2 = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/room-bookings")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({
                "room_name": "Phòng họp A (Tầng 5)",
                "title": "Họp bị trùng giờ",
                "booking_date": slot_date,
                "start_time": "10:30",
                "end_time": "11:30",
                "attendees": 4
            }))
            .to_request(),
    )
    .await;
    assert_eq!(b2.status(), StatusCode::CONFLICT);

    let _ = test::call_service(
        &app,
        test::TestRequest::delete()
            .uri(&format!("/api/room-bookings/{b1_id}"))
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .to_request(),
    )
    .await;

    // 13. Pack Uninstall + Reverse Dependency Guard (409) + Clean Uninstall & Reinstall
    let blocked_uninstall = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/packs/giao_viec/uninstall")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({ "cascade": false }))
            .to_request(),
    )
    .await;
    assert_eq!(blocked_uninstall.status(), StatusCode::CONFLICT);

    let uninst_resp = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/packs/phong_hop/uninstall")
            .cookie(cookie.clone())
            .insert_header(("X-CSRF-Token", csrf.clone()))
            .set_json(json!({ "cascade": false }))
            .to_request(),
    )
    .await;
    assert_eq!(uninst_resp.status(), StatusCode::OK);
    let uninst_body: Value = test::read_body_json(uninst_resp).await;
    assert_eq!(uninst_body["installed"], false);
    assert_eq!(uninst_body["status"], "available");

    // Re-install phong_hop so DB stays ready for Staging
    let reinst_resp = test::call_service(
        &app,
        test::TestRequest::post()
            .uri("/api/packs/phong_hop/install")
            .cookie(cookie)
            .insert_header(("X-CSRF-Token", csrf))
            .set_json(json!({ "install_dependencies": false }))
            .to_request(),
    )
    .await;
    assert_eq!(reinst_resp.status(), StatusCode::OK);
}
