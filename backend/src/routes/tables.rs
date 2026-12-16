use std::collections::HashSet;
use actix_web::{web, HttpRequest, HttpResponse};
use serde::Deserialize;
use serde_json::{json, Value};

use crate::error::{ApiError, ApiResult};
use crate::models::{CreateDatasetInput, DatasetField, UpsertRowInput};
use crate::routes::auth::{require_admin, require_csrf_user, require_user};
use crate::store::sanitize_sql_ident;
use crate::AppState;

#[derive(Deserialize)]
struct ImportRowsPayload {
    rows: Vec<Value>,
}

async fn list_tables(req: HttpRequest, state: web::Data<AppState>) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    Ok(HttpResponse::Ok().json(state.store.list_datasets().await?))
}

async fn create_table(
    req: HttpRequest,
    state: web::Data<AppState>,
    body: web::Json<CreateDatasetInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let mut input = body.into_inner();
    input.name = input.name.trim().to_string();
    if input.name.is_empty() || input.name.len() > 120 {
        return Err(ApiError::BadRequest("Tên bảng không được để trống (tối đa 120 ký tự).".into()));
    }
    input.code = sanitize_sql_ident(&input.code)?;
    if input.fields.is_empty() {
        return Err(ApiError::BadRequest("Bảng cần ít nhất 1 cột dữ liệu.".into()));
    }
    let mut seen = HashSet::new();
    for f in &mut input.fields {
        let key = sanitize_sql_ident(&f.key)?;
        if !seen.insert(key.clone()) {
            return Err(ApiError::BadRequest(format!("Mã cột `{key}` bị trùng lặp.")));
        }
        f.key = key;
        if f.label.trim().is_empty() {
            f.label = f.key.clone();
        }
    }
    let ds = state.store.create_dataset(input, &user).await?;
    Ok(HttpResponse::Created().json(ds))
}

async fn add_field(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<DatasetField>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let mut field = body.into_inner();
    field.key = sanitize_sql_ident(&field.key)?;
    if field.label.trim().is_empty() {
        return Err(ApiError::BadRequest("Tên hiển thị của cột không được để trống.".into()));
    }
    let ds = state
        .store
        .add_dataset_field(&path.into_inner(), field, &user)
        .await?;
    Ok(HttpResponse::Ok().json(ds))
}

async fn get_table(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let _user = require_user(&req, &state).await?;
    let id = path.into_inner();
    let dataset = state.store.get_dataset(&id).await?;
    let rows = state.store.list_rows(&dataset.id).await?;
    Ok(HttpResponse::Ok().json(json!({ "dataset": dataset, "rows": rows })))
}

async fn create_row(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<UpsertRowInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let row = state.store.create_row(&path.into_inner(), body.into_inner(), &user).await?;
    Ok(HttpResponse::Created().json(row))
}

async fn import_rows(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
    body: web::Json<ImportRowsPayload>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let table_id = path.into_inner();
    let rows = body.into_inner().rows;
    if rows.is_empty() {
        return Err(ApiError::BadRequest("Danh sách dòng nhập không được rỗng.".into()));
    }
    if rows.len() > 1000 {
        return Err(ApiError::BadRequest("Mỗi lượt nhập hỗ trợ tối đa 1.000 dòng.".into()));
    }
    let mut imported = 0usize;
    for data in rows {
        state
            .store
            .create_row(&table_id, UpsertRowInput { data }, &user)
            .await?;
        imported += 1;
    }
    Ok(HttpResponse::Created().json(json!({ "imported": imported })))
}

async fn update_row(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<(String, String)>,
    body: web::Json<UpsertRowInput>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let (table_id, row_id) = path.into_inner();
    let row = state.store.update_row(&table_id, &row_id, body.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(row))
}

async fn delete_row(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<(String, String)>,
) -> ApiResult<HttpResponse> {
    let user = require_csrf_user(&req, &state).await?;
    let (table_id, row_id) = path.into_inner();
    state.store.delete_row(&table_id, &row_id, &user).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

async fn delete_table(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<String>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    state.store.delete_dataset(&path.into_inner(), &user).await?;
    Ok(HttpResponse::Ok().json(json!({ "ok": true })))
}

async fn delete_field(
    req: HttpRequest,
    state: web::Data<AppState>,
    path: web::Path<(String, String)>,
) -> ApiResult<HttpResponse> {
    let user = require_admin(&req, &state).await?;
    let (table_id, key) = path.into_inner();
    let ds = state.store.delete_dataset_field(&table_id, &key, &user).await?;
    Ok(HttpResponse::Ok().json(ds))
}

pub fn routes(cfg: &mut web::ServiceConfig) {
    cfg.route("/tables", web::get().to(list_tables))
        .route("/tables", web::post().to(create_table))
        .route("/tables/{id}", web::get().to(get_table))
        .route("/tables/{id}", web::delete().to(delete_table))
        .route("/tables/{id}/fields", web::post().to(add_field))
        .route("/tables/{id}/fields/{key}", web::delete().to(delete_field))
        .route("/tables/{id}/rows", web::post().to(create_row))
        .route("/tables/{id}/import", web::post().to(import_rows))
        .route("/tables/{id}/rows/{row_id}", web::patch().to(update_row))
        .route("/tables/{id}/rows/{row_id}", web::delete().to(delete_row));
}
