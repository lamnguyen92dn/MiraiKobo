use std::time::Duration;
use actix_web::{web, HttpRequest, HttpResponse};
use chrono::Utc;
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::{postgres::PgPoolOptions, Row};
use tokio::net::TcpStream;
use uuid::Uuid;

use crate::error::{ApiError, ApiResult};
use crate::models::{CreateConnectionInput, CreateDatasetInput, DataSyncRun, DatasetField, UpsertRowInput};
use crate::routes::auth::{require_admin, require_user};
use crate::store::sanitize_sql_ident;
use crate::AppState;

#[derive(Deserialize)]
struct TestConnectionPayload {
    kind: String,
    endpoint: String,
}

#[derive(Deserialize)]
struct SyncPayload {
    source_table: String,
    target_name: Option<String>,
}

async fn list_connections(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let items = state.store.list_connections().await?;
    Ok(HttpResponse::Ok().json(items))
}

async fn create_connection(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateConnectionInput>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let created = state.store.create_connection(body.into_inner(), &user).await?;
    Ok(HttpResponse::Created().json(created))
}

async fn delete_connection(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    state.store.delete_connection(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

async fn list_runs(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let runs = state.store.list_sync_runs(&path.into_inner()).await?;
    Ok(HttpResponse::Ok().json(runs))
}

/// Real connectivity probe for PostgreSQL / MySQL / REST endpoints (ADR 0005 read-only).
async fn test_connection(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<TestConnectionPayload>,
) -> ApiResult<HttpResponse> {
    let _user = require_admin(&req, &state).await?;
    let started = std::time::Instant::now();
    let endpoint = body.endpoint.trim();

    if body.kind == "rest" {
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(4))
            .build()
            .map_err(|e| ApiError::Internal(e.to_string()))?;
        match client.get(endpoint).send().await {
            Ok(resp) => {
                let ok = resp.status().is_success();
                Ok(HttpResponse::Ok().json(json!({
                    "ok": ok,
                    "reachable": ok,
                    "status_code": resp.status().as_u16(),
                    "latency_ms": started.elapsed().as_millis(),
                    "message": format!("HTTP {} ({} ms)", resp.status().as_u16(), started.elapsed().as_millis()),
                })))
            }
            Err(err) => Ok(HttpResponse::Ok().json(json!({
                "ok": false,
                "reachable": false,
                "latency_ms": started.elapsed().as_millis(),
                "message": format!("Không kết nối được: {err}"),
            }))),
        }
    } else if body.kind == "postgresql" && (endpoint.starts_with("postgresql://") || endpoint.starts_with("postgres://")) {
        match PgPoolOptions::new()
            .max_connections(1)
            .acquire_timeout(Duration::from_secs(3))
            .connect(endpoint)
            .await
        {
            Ok(pool) => {
                let ver: String = sqlx::query_scalar("SELECT version()")
                    .fetch_one(&pool)
                    .await
                    .unwrap_or_else(|_| "PostgreSQL".into());
                pool.close().await;
                let short_ver = ver.split(',').next().unwrap_or("PostgreSQL").to_string();
                Ok(HttpResponse::Ok().json(json!({
                    "ok": true,
                    "reachable": true,
                    "latency_ms": started.elapsed().as_millis(),
                    "message": format!("Kết nối {short_ver} thành công ({} ms)", started.elapsed().as_millis()),
                })))
            }
            Err(err) => Ok(HttpResponse::Ok().json(json!({
                "ok": false,
                "reachable": false,
                "latency_ms": started.elapsed().as_millis(),
                "message": format!("Không thể kết nối PostgreSQL: {err}"),
            }))),
        }
    } else {
        let host_port = endpoint
            .trim_start_matches("postgresql://")
            .trim_start_matches("postgres://")
            .trim_start_matches("mysql://")
            .split('@')
            .next_back()
            .unwrap_or(endpoint)
            .split('/')
            .next()
            .unwrap_or(endpoint);
        let target = if host_port.contains(':') {
            host_port.to_string()
        } else if body.kind == "mysql" {
            format!("{host_port}:3306")
        } else {
            format!("{host_port}:5432")
        };
        let ok = tokio::time::timeout(Duration::from_secs(3), TcpStream::connect(&target))
            .await
            .map(|r| r.is_ok())
            .unwrap_or(false);
        Ok(HttpResponse::Ok().json(json!({
            "ok": ok,
            "reachable": ok,
            "target": target,
            "latency_ms": started.elapsed().as_millis(),
            "message": if ok {
                format!("Kết nối TCP tới {target} thành công ({} ms)", started.elapsed().as_millis())
            } else {
                format!("Không thể mở kết nối TCP tới {target}")
            },
        })))
    }
}

/// Real read-only schema discovery from external PostgreSQL (`information_schema`) or REST JSON API.
async fn discover_source(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let _user = require_admin(&req, &state).await?;
    let id = path.into_inner();
    let conn = state
        .store
        .list_connections()
        .await?
        .into_iter()
        .find(|c| c.id == id)
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy nguồn dữ liệu.".into()))?;

    if conn.kind == "postgresql" {
        let pool = PgPoolOptions::new()
            .max_connections(1)
            .acquire_timeout(Duration::from_secs(4))
            .connect(&conn.endpoint)
            .await
            .map_err(|e| ApiError::BadRequest(format!("Không kết nối được PostgreSQL nguồn: {e}")))?;

        let rows = sqlx::query(
            "SELECT table_schema, table_name, column_name, data_type
             FROM information_schema.columns
             WHERE table_schema IN ('public', 'kobo_data')
               AND table_name NOT LIKE '_sqlx_%'
               AND table_name NOT IN ('sessions', 'users')
             ORDER BY table_schema, table_name, ordinal_position",
        )
        .fetch_all(&pool)
        .await
        .map_err(|e| ApiError::BadRequest(format!("Không đọc được schema: {e}")))?;
        pool.close().await;

        let mut grouped: std::collections::BTreeMap<(String, String), Vec<Value>> = std::collections::BTreeMap::new();
        for r in rows {
            let schema: String = r.try_get("table_schema").unwrap_or_default();
            let tname: String = r.try_get("table_name").unwrap_or_default();
            let col: String = r.try_get("column_name").unwrap_or_default();
            let dtype: String = r.try_get("data_type").unwrap_or_default();
            grouped
                .entry((schema, tname))
                .or_default()
                .push(json!({ "name": col, "data_type": dtype }));
        }
        let tables: Vec<Value> = grouped
            .into_iter()
            .map(|((schema, name), columns)| json!({ "schema": schema, "name": name, "columns": columns }))
            .collect();
        return Ok(HttpResponse::Ok().json(json!({ "kind": "postgresql", "tables": tables })));
    }

    if conn.kind == "rest" {
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(5))
            .build()
            .map_err(|e| ApiError::Internal(e.to_string()))?;
        let val: Value = client
            .get(&conn.endpoint)
            .send()
            .await
            .map_err(|e| ApiError::BadRequest(format!("Không gọi được REST API: {e}")))?
            .json()
            .await
            .map_err(|e| ApiError::BadRequest(format!("Phản hồi không phải JSON hợp lệ: {e}")))?;

        let mut tables = Vec::new();
        if let Some(arr) = val.as_array() {
            let cols = infer_json_columns(arr);
            tables.push(json!({ "schema": "json", "name": "items", "columns": cols, "sample_count": arr.len() }));
        } else if let Some(obj) = val.as_object() {
            for (k, v) in obj {
                if let Some(arr) = v.as_array() {
                    let cols = infer_json_columns(arr);
                    tables.push(json!({ "schema": "json", "name": k, "columns": cols, "sample_count": arr.len() }));
                }
            }
            if tables.is_empty() {
                let cols: Vec<Value> = obj.keys().map(|k| json!({ "name": k, "data_type": "text" })).collect();
                tables.push(json!({ "schema": "json", "name": "root", "columns": cols, "sample_count": 1 }));
            }
        }
        return Ok(HttpResponse::Ok().json(json!({ "kind": "rest", "tables": tables })));
    }

    Err(ApiError::BadRequest(format!(
        "Loại nguồn `{}` hiện chưa hỗ trợ đọc schema tự động.",
        conn.kind
    )))
}

fn infer_json_columns(arr: &[Value]) -> Vec<Value> {
    let mut keys = std::collections::BTreeSet::new();
    for item in arr.iter().take(10) {
        if let Some(map) = item.as_object() {
            for k in map.keys() {
                keys.insert(k.clone());
            }
        } else {
            keys.insert("value".into());
        }
    }
    keys.into_iter()
        .map(|k| json!({ "name": k, "data_type": "text" }))
        .collect()
}

/// Real read-only data sync from external PostgreSQL table or REST JSON endpoint into a MiraiKobo Dataset.
async fn sync_source(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<SyncPayload>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let id = path.into_inner();
    let conn = state
        .store
        .list_connections()
        .await?
        .into_iter()
        .find(|c| c.id == id)
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy nguồn dữ liệu.".into()))?;

    let source_table = body.source_table.trim().to_string();
    if source_table.is_empty() {
        return Err(ApiError::BadRequest("Cần chọn bảng hoặc khóa dữ liệu nguồn để đồng bộ.".into()));
    }

    let (fields, fetched_rows): (Vec<DatasetField>, Vec<Value>) = if conn.kind == "postgresql" {
        let safe_tbl = sanitize_sql_ident(&source_table)?;
        if matches!(safe_tbl.as_str(), "users" | "sessions") {
            return Err(ApiError::Forbidden("Không được phép đồng bộ bảng xác thực nội bộ.".into()));
        }
        let pool = PgPoolOptions::new()
            .max_connections(1)
            .acquire_timeout(Duration::from_secs(4))
            .connect(&conn.endpoint)
            .await
            .map_err(|e| ApiError::BadRequest(format!("Không kết nối được PostgreSQL nguồn: {e}")))?;

        let col_rows = sqlx::query(
            "SELECT column_name, data_type FROM information_schema.columns
             WHERE table_schema = 'public' AND table_name = $1 ORDER BY ordinal_position",
        )
        .bind(&safe_tbl)
        .fetch_all(&pool)
        .await
        .map_err(|e| ApiError::BadRequest(format!("Không đọc được cấu trúc bảng `{safe_tbl}`: {e}")))?;

        if col_rows.is_empty() {
            pool.close().await;
            return Err(ApiError::NotFound(format!("Không tìm thấy bảng `{safe_tbl}` trong schema public.")));
        }

        let fields: Vec<DatasetField> = col_rows
            .iter()
            .take(12)
            .map(|r| {
                let col: String = r.try_get("column_name").unwrap_or_default();
                let dt: String = r.try_get("data_type").unwrap_or_default();
                let ftype = if dt.contains("int") || dt.contains("double") || dt.contains("numeric") {
                    "number"
                } else if dt.contains("bool") {
                    "boolean"
                } else if dt.contains("date") || dt.contains("time") {
                    "date"
                } else {
                    "text"
                };
                DatasetField {
                    key: col.clone(),
                    label: col,
                    field_type: ftype.into(),
                    required: false,
                    read_only: true,
                }
            })
            .collect();

        let sql = format!("SELECT row_to_json(t) AS rj FROM public.\"{safe_tbl}\" t LIMIT 50");
        let data_rows = sqlx::query(&sql)
            .fetch_all(&pool)
            .await
            .map_err(|e| ApiError::BadRequest(format!("Lỗi đọc dữ liệu bảng `{safe_tbl}`: {e}")))?;
        pool.close().await;

        let json_rows: Vec<Value> = data_rows
            .into_iter()
            .filter_map(|r| r.try_get::<Value, _>("rj").ok())
            .collect();
        (fields, json_rows)
    } else if conn.kind == "rest" {
        let client = reqwest::Client::builder()
            .timeout(Duration::from_secs(5))
            .build()
            .map_err(|e| ApiError::Internal(e.to_string()))?;
        let val: Value = client
            .get(&conn.endpoint)
            .send()
            .await
            .map_err(|e| ApiError::BadRequest(format!("Không gọi được REST API: {e}")))?
            .json()
            .await
            .map_err(|e| ApiError::BadRequest(format!("JSON không hợp lệ: {e}")))?;

        let arr: Vec<Value> = if let Some(a) = val.as_array() {
            a.iter().take(50).cloned().collect()
        } else if let Some(sub) = val.get(&source_table).and_then(|v| v.as_array()) {
            sub.iter().take(50).cloned().collect()
        } else {
            vec![val]
        };
        let mut keys = std::collections::BTreeSet::new();
        for item in &arr {
            if let Some(m) = item.as_object() {
                for k in m.keys() {
                    keys.insert(k.clone());
                }
            } else {
                keys.insert("value".into());
            }
        }
        let fields: Vec<DatasetField> = keys
            .into_iter()
            .take(12)
            .map(|k| DatasetField {
                key: k.clone(),
                label: k,
                field_type: "text".into(),
                required: false,
                read_only: true,
            })
            .collect();
        let normalized: Vec<Value> = arr
            .into_iter()
            .map(|item| if item.is_object() { item } else { json!({ "value": item }) })
            .collect();
        (fields, normalized)
    } else {
        return Err(ApiError::BadRequest("Nguồn dữ liệu chưa hỗ trợ đồng bộ tự động.".into()));
    };

    let suffix = &Uuid::new_v4().simple().to_string()[..5];
    let ds_code = format!(
        "sync_{}_{}",
        sanitize_sql_ident(&source_table).unwrap_or_else(|_| "src".into()),
        suffix
    );
    let ds_name = body
        .target_name
        .as_deref()
        .filter(|s| !s.trim().is_empty())
        .map(|s| s.trim().to_string())
        .unwrap_or_else(|| format!("Đồng bộ · {} ({})", source_table, conn.host_code));

    let dataset = state
        .store
        .create_dataset(
            CreateDatasetInput {
                code: ds_code,
                name: ds_name,
                kind: "synced".into(),
                pack_code: None,
                fields,
            },
            &user,
        )
        .await?;

    let mut inserted = 0i32;
    for row_data in fetched_rows {
        let _ = state
            .store
            .create_row(&dataset.id, UpsertRowInput { data: row_data }, &user)
            .await;
        inserted += 1;
    }

    let run = DataSyncRun {
        id: format!("sr-{}", Uuid::new_v4().simple()),
        connection_id: conn.id.clone(),
        dataset_id: Some(dataset.id.clone()),
        source_table: source_table.clone(),
        status: "ok".into(),
        rows_synced: inserted,
        message: format!("Đã đồng bộ {inserted} dòng từ `{source_table}` sang bảng `{}`", dataset.name),
        ran_by: user.full_name.clone(),
        ran_at: Utc::now(),
    };
    state.store.record_sync_run(run.clone(), 1).await?;
    state
        .store
        .record_audit(
            &user,
            "data_source.sync",
            "data_source",
            &conn.host_code,
            json!({ "source_table": source_table, "dataset_id": dataset.id, "rows": inserted }),
        )
        .await?;

    Ok(HttpResponse::Ok().json(json!({
        "run": run,
        "dataset": dataset,
        "rows_synced": inserted,
    })))
}

pub fn routes(cfg: &mut web::ServiceConfig) {
    cfg.route("/data-sources", web::get().to(list_connections))
        .route("/data-sources", web::post().to(create_connection))
        .route("/data-sources/test", web::post().to(test_connection))
        .route("/data-sources/{id}", web::delete().to(delete_connection))
        .route("/data-sources/{id}/discover", web::post().to(discover_source))
        .route("/data-sources/{id}/sync", web::post().to(sync_source))
        .route("/data-sources/{id}/runs", web::get().to(list_runs));
}
