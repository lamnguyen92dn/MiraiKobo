use std::collections::HashSet;
use async_trait::async_trait;
use chrono::{Duration, Utc};
use serde_json::{json, Value};
use sqlx::{PgPool, Row};
use uuid::Uuid;

use crate::error::{ApiError, ApiResult};
use crate::models::{
    ApprovalItem, AuditEvent, AutomationItem, ChangePasswordInput, CreateApprovalInput,
    CreateAutomationInput, CreateChecklistInput, CreateCommentInput, CreateConnectionInput,
    CreateDatasetInput, CreateDocumentInput, CreateLeaveRequestInput, CreateProjectInput,
    CreateRoomBookingInput, CreateTaskInput, CreateUnitInput, CreateUserInput, CreateWebhookInput,
    CreateWeeklyReportInput, DataConnection, DataSyncRun, Dataset, DatasetField, DatasetRow,
    DecideApprovalInput, DecideLeaveInput, DocumentItem, FeaturePack, KScoreItem,
    KnlEvaluationItem, LangBotChatMessage, LangBotItem, LeaveRequestItem, MenuGroup,
    NotificationItem, OrgUnit, PackActionResult, PackAssignment, PackBotBinding, PackLink,
    ProjectItem, RoomBookingItem, SavePackAssignmentInput, SavePackBotBindingInput, SearchHit,
    SessionInfo, TaskChecklistItem, TaskComment, TaskItem, TrashItem, UpdateKScoreInput,
    UpdateKnlInput, UpdateLangBotInput, UpdateProjectInput, UpdateTaskInput, UpdateUserInput,
    UpsertRowInput, User, WebhookDelivery, WebhookEndpoint, WeeklyReportItem,
};
use crate::store::memory::{default_menu, MemoryStore};
use crate::store::{
    analyze_user_install_deps, bot_manageable_by_user, bot_visible_to_user,
    collect_active_dependents, collect_installed_dependents, collect_missing_dependencies,
    collect_non_blocked_dependents, collect_policy_prerequisites,
    collect_user_installed_dependents, compute_user_pack_views, format_pack_names, hash_password,
    sanitize_sql_ident, validate_company_policy, verify_password, Store,
};

pub struct PostgresStore {
    pool: PgPool,
}

fn pg_col_type(field_type: &str) -> &'static str {
    match field_type {
        "number" | "currency" | "percent" => "DOUBLE PRECISION",
        "boolean" => "BOOLEAN",
        "date" => "DATE",
        "datetime" => "TIMESTAMPTZ",
        _ => "TEXT",
    }
}

impl PostgresStore {
    pub async fn connect_and_migrate(database_url: &str) -> Result<Self, sqlx::Error> {
        let pool = PgPool::connect(database_url).await?;
        sqlx::migrate!("./migrations").run(&pool).await?;
        let store = Self { pool };
        store.seed_if_empty().await?;
        Ok(store)
    }

    async fn ensure_kobo_table(&self, code: &str, fields: &[DatasetField]) -> Result<(), sqlx::Error> {
        let safe_tbl = match sanitize_sql_ident(code) {
            Ok(s) => s,
            Err(_) => return Ok(()),
        };
        let mut cols = vec!["id TEXT PRIMARY KEY".to_string(), "created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()".to_string()];
        for f in fields {
            if let Ok(col) = sanitize_sql_ident(&f.key) {
                if col != "id" && col != "created_at" {
                    cols.push(format!("\"f_{col}\" {}", pg_col_type(&f.field_type)));
                }
            }
        }
        let ddl = format!(
            "CREATE TABLE IF NOT EXISTS kobo_data.\"t_{safe_tbl}\" ({})",
            cols.join(", ")
        );
        sqlx::query(&ddl).execute(&self.pool).await?;
        Ok(())
    }

    async fn recalc_project_rollup(&self, project_id: Option<&str>, project_name: Option<&str>) {
        let proj_row = if let Some(pid) = project_id.filter(|s| !s.trim().is_empty()) {
            sqlx::query("SELECT id, name, weekly_trend FROM projects WHERE id = $1 OR code = $1")
                .bind(pid)
                .fetch_optional(&self.pool)
                .await
                .ok()
                .flatten()
        } else if let Some(pname) = project_name.filter(|s| !s.trim().is_empty()) {
            sqlx::query("SELECT id, name, weekly_trend FROM projects WHERE name = $1")
                .bind(pname)
                .fetch_optional(&self.pool)
                .await
                .ok()
                .flatten()
        } else {
            None
        };
        let Some(pr) = proj_row else { return; };
        let pid: String = pr.try_get("id").unwrap_or_default();
        let pname: String = pr.try_get("name").unwrap_or_default();
        let mut trend: Vec<i32> = pr
            .try_get::<Value, _>("weekly_trend")
            .ok()
            .and_then(|v| serde_json::from_value(v).ok())
            .unwrap_or_default();
        if let Ok(stats) = sqlx::query(
            "SELECT COUNT(*)::INT AS total,
                    COUNT(*) FILTER (WHERE status = 'done')::INT AS done,
                    COALESCE(AVG(progress), 0)::DOUBLE PRECISION AS avg_prog
             FROM tasks
             WHERE deleted_at IS NULL AND (project_id = $1 OR project_name = $2)",
        )
        .bind(&pid)
        .bind(&pname)
        .fetch_one(&self.pool)
        .await
        {
            let total: i32 = stats.try_get("total").unwrap_or(0);
            if total > 0 {
                let done: i32 = stats.try_get("done").unwrap_or(0);
                let avg_prog: f64 = stats.try_get("avg_prog").unwrap_or(0.0);
                let progress = avg_prog.round().clamp(0.0, 100.0) as i32;
                let status = if done >= total { "completed" } else { "in_progress" };
                if trend.last().copied() != Some(progress) {
                    trend.push(progress);
                    if trend.len() > 12 {
                        trend.remove(0);
                    }
                }
                let _ = sqlx::query(
                    "UPDATE projects SET tasks_total = $1, tasks_done = $2, progress = $3, status = $4, weekly_trend = $5, updated_at = NOW() WHERE id = $6",
                )
                .bind(total)
                .bind(done)
                .bind(progress)
                .bind(status)
                .bind(serde_json::to_value(&trend).unwrap_or_else(|_| json!([])))
                .bind(&pid)
                .execute(&self.pool)
                .await;
            }
        }
    }

    async fn notify_by_full_name(&self, full_name: &str, title: &str, body: &str, kind: &str, link_screen: &str) {
        if let Ok(Some(uid)) = sqlx::query_scalar::<_, String>("SELECT id FROM users WHERE full_name = $1 LIMIT 1")
            .bind(full_name)
            .fetch_optional(&self.pool)
            .await
        {
            let _ = sqlx::query(
                "INSERT INTO notifications (id, user_id, title, body, kind, link_screen, is_read, created_at)
                 VALUES ($1,$2,$3,$4,$5,$6,FALSE,NOW())",
            )
            .bind(format!("ntf-{}", Uuid::new_v4().simple()))
            .bind(&uid)
            .bind(title)
            .bind(body)
            .bind(kind)
            .bind(link_screen)
            .execute(&self.pool)
            .await;
        }
    }

    async fn seed_if_empty(&self) -> Result<(), sqlx::Error> {
        let mem = MemoryStore::seeded();

        // 1. Users (Argon2id hashed)
        let user_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users")
            .fetch_one(&self.pool)
            .await?;
        if user_count == 0 {
            let pw = hash_password("miraikobo123");
            let seed_users = [
                ("u-admin", "quan.tm", "Trần Minh Quân", "TQ", "Quản trị hệ thống", "P-CNTT", "Phòng CNTT", json!(["admin","maker","approver"])),
                ("u-ld", "an.nv", "Nguyễn Văn An", "NA", "Trưởng phòng", "P-TH", "Phòng Tổng hợp", json!(["manager","approver","maker"])),
                ("u-cv", "ha.pt", "Phạm Thu Hà", "PH", "Chuyên viên", "P-TH", "Phòng Tổng hợp", json!(["employee"])),
                ("u-gd", "bao.tq", "Trần Quốc Bảo", "TB", "Giám đốc", "BGD", "Ban Giám đốc", json!(["director","approver"])),
            ];
            for (id, u, name, av, title, uid, uname, roles) in seed_users {
                sqlx::query(
                    "INSERT INTO users (id, username, full_name, password_hash, avatar, title, unit_id, unit_name, roles)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT DO NOTHING",
                )
                .bind(id).bind(u).bind(name).bind(&pw).bind(av).bind(title).bind(uid).bind(uname).bind(roles)
                .execute(&self.pool)
                .await?;
            }
        }

        // 2. Units
        if let Ok(units) = mem.list_units().await {
            for u in units {
                sqlx::query(
                    "INSERT INTO units (id, code, name, parent_id, head_name) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
                )
                .bind(&u.id).bind(&u.code).bind(&u.name).bind(&u.parent_id).bind(&u.head_name)
                .execute(&self.pool)
                .await?;
            }
        }

        // 3. Connections
        let conn_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM data_connections").fetch_one(&self.pool).await?;
        if conn_count == 0 {
            if let Ok(conns) = mem.list_connections().await {
                for c in conns {
                    sqlx::query(
                        "INSERT INTO data_connections (id, name, kind, host_code, endpoint, sync_mode, status, tables_synced, last_sync_at, created_by, created_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT DO NOTHING",
                    )
                    .bind(&c.id).bind(&c.name).bind(&c.kind).bind(&c.host_code).bind(&c.endpoint)
                    .bind(&c.sync_mode).bind(&c.status).bind(c.tables_synced).bind(c.last_sync_at)
                    .bind(&c.created_by).bind(c.created_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }

        // 4. Datasets + rows + real kobo_data SQL tables (ADR 0002)
        let ds_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM datasets").fetch_one(&self.pool).await?;
        if ds_count == 0 {
            if let Ok(datasets) = mem.list_datasets().await {
                for d in datasets {
                    sqlx::query(
                        "INSERT INTO datasets (id, code, name, kind, unit_id, pack_code, fields, created_by, created_at, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9) ON CONFLICT DO NOTHING",
                    )
                    .bind(&d.id).bind(&d.code).bind(&d.name).bind(&d.kind).bind(&d.unit_id)
                    .bind(&d.pack_code).bind(serde_json::to_value(&d.fields).unwrap_or_else(|_| json!([])))
                    .bind(&d.created_by).bind(d.updated_at)
                    .execute(&self.pool)
                    .await?;
                    let _ = self.ensure_kobo_table(&d.code, &d.fields).await;
                    if let Ok(rows) = mem.list_rows(&d.id).await {
                        for r in rows {
                            sqlx::query(
                                "INSERT INTO dataset_rows (id, dataset_id, unit_id, data, created_by, created_at, updated_at)
                                 VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING",
                            )
                            .bind(&r.id).bind(&r.dataset_id).bind(&r.unit_id).bind(&r.data)
                            .bind(&r.created_by).bind(r.created_at).bind(r.updated_at)
                            .execute(&self.pool)
                            .await?;
                        }
                    }
                }
            }
        }

        // 5. Packs & per-unit assignments
        if let Ok(packs) = mem.list_packs().await {
            for p in packs {
                sqlx::query(
                    "INSERT INTO packs (code, name, category, version, publisher, status, installed, enabled, units_count, screens, summary, integration_url, open_screen, standalone, requires, enhances, company_policy, updated_at)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
                     ON CONFLICT (code) DO UPDATE SET
                       name = EXCLUDED.name,
                       category = EXCLUDED.category,
                       screens = EXCLUDED.screens,
                       open_screen = EXCLUDED.open_screen,
                       summary = EXCLUDED.summary,
                       version = EXCLUDED.version,
                       standalone = EXCLUDED.standalone,
                       requires = EXCLUDED.requires,
                       enhances = EXCLUDED.enhances,
                       integration_url = EXCLUDED.integration_url",
                )
                .bind(&p.code).bind(&p.name).bind(&p.category).bind(&p.version).bind(&p.publisher)
                .bind(&p.status).bind(p.installed).bind(p.enabled).bind(p.units_count)
                .bind(serde_json::to_value(&p.screens).unwrap_or_else(|_| json!([])))
                .bind(&p.summary).bind(&p.integration_url).bind(&p.open_screen).bind(p.standalone)
                .bind(serde_json::to_value(&p.requires).unwrap_or_else(|_| json!([])))
                .bind(serde_json::to_value(&p.enhances).unwrap_or_else(|_| json!([])))
                .bind(&p.company_policy)
                .bind(p.updated_at)
                .execute(&self.pool)
                .await?;
            }
        }
        if let Ok(assigns) = mem.list_pack_assignments(None).await {
            for a in assigns {
                sqlx::query(
                    "INSERT INTO pack_assignments (pack_code, unit_id, level, updated_by, updated_at)
                     VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING",
                )
                .bind(&a.pack_code).bind(&a.unit_id).bind(&a.level).bind(&a.updated_by).bind(a.updated_at)
                .execute(&self.pool)
                .await?;
            }
        }

        // 6. Tasks, Approvals, Projects, Documents, Weekly Reports, K-Scores, KNL, Automations, Webhooks
        let task_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks").fetch_one(&self.pool).await?;
        if task_count == 0 {
            if let Ok(tasks) = mem.list_tasks().await {
                for t in tasks {
                    sqlx::query(
                        "INSERT INTO tasks (id, code, title, assignee_name, unit_name, priority, status, due_date, progress, project_name, created_by, created_at, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$12) ON CONFLICT DO NOTHING",
                    )
                    .bind(&t.id).bind(&t.code).bind(&t.title).bind(&t.assignee_name).bind(&t.unit_name)
                    .bind(&t.priority).bind(&t.status).bind(&t.due_date).bind(t.progress)
                    .bind(&t.project_name).bind(&t.created_by).bind(t.updated_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }

        let ap_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM approvals").fetch_one(&self.pool).await?;
        if ap_count == 0 {
            if let Ok(aps) = mem.list_approvals().await {
                for a in aps {
                    sqlx::query(
                        "INSERT INTO approvals (id, code, kind, title, requester_name, unit_name, status, payload, submitted_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT DO NOTHING",
                    )
                    .bind(&a.id).bind(&a.code).bind(&a.kind).bind(&a.title).bind(&a.requester_name)
                    .bind(&a.unit_name).bind(&a.status).bind(&a.payload).bind(a.submitted_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }

        let pr_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM projects").fetch_one(&self.pool).await?;
        if pr_count == 0 {
            if let Ok(projs) = mem.list_projects().await {
                for p in projs {
                    sqlx::query(
                        "INSERT INTO projects (id, code, name, lead_name, unit_id, unit_name, status, health, start_date, end_date, progress, tasks_done, tasks_total, weekly_trend, created_by, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) ON CONFLICT DO NOTHING",
                    )
                    .bind(&p.id).bind(&p.code).bind(&p.name).bind(&p.lead_name).bind(&p.unit_id).bind(&p.unit_name)
                    .bind(&p.status).bind(&p.health).bind(&p.start_date).bind(&p.end_date)
                    .bind(p.progress).bind(p.tasks_done).bind(p.tasks_total)
                    .bind(serde_json::to_value(&p.weekly_trend).unwrap_or_else(|_| json!([])))
                    .bind(&p.created_by).bind(p.updated_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }

        let doc_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM documents").fetch_one(&self.pool).await?;
        if doc_count == 0 {
            if let Ok(docs) = mem.list_documents().await {
                for d in docs {
                    sqlx::query(
                        "INSERT INTO documents (id, folder, code, title, file_name, mime_type, size_bytes, unit_id, unit_name, linked_task_code, linked_project_code, uploaded_by, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT DO NOTHING",
                    )
                    .bind(&d.id).bind(&d.folder).bind(&d.code).bind(&d.title).bind(&d.file_name)
                    .bind(&d.mime_type).bind(d.size_bytes).bind(&d.unit_id).bind(&d.unit_name)
                    .bind(&d.linked_task_code).bind(&d.linked_project_code).bind(&d.uploaded_by).bind(d.updated_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }

        let wr_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM weekly_reports").fetch_one(&self.pool).await?;
        if wr_count == 0 {
            if let Ok(wrs) = mem.list_weekly_reports().await {
                for w in wrs {
                    sqlx::query(
                        "INSERT INTO weekly_reports (id, week_label, task_code, task_title, author_name, unit_id, unit_name, progress, summary, blockers, status, reviewed_by, submitted_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT DO NOTHING",
                    )
                    .bind(&w.id).bind(&w.week_label).bind(&w.task_code).bind(&w.task_title).bind(&w.author_name)
                    .bind(&w.unit_id).bind(&w.unit_name).bind(w.progress).bind(&w.summary).bind(&w.blockers)
                    .bind(&w.status).bind(&w.reviewed_by).bind(w.submitted_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }

        let ks_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM k_scores").fetch_one(&self.pool).await?;
        if ks_count == 0 {
            if let Ok(kss) = mem.list_k_scores().await {
                for k in kss {
                    sqlx::query(
                        "INSERT INTO k_scores (id, period, employee_name, unit_id, unit_name, tasks_completed, on_time_rate, score, grade, status, approved_by, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT DO NOTHING",
                    )
                    .bind(&k.id).bind(&k.period).bind(&k.employee_name).bind(&k.unit_id).bind(&k.unit_name)
                    .bind(k.tasks_completed).bind(k.on_time_rate).bind(k.score).bind(&k.grade)
                    .bind(&k.status).bind(&k.approved_by).bind(k.updated_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }

        let knl_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM knl_evaluations").fetch_one(&self.pool).await?;
        if knl_count == 0 {
            if let Ok(knls) = mem.list_knl_evaluations().await {
                for k in knls {
                    sqlx::query(
                        "INSERT INTO knl_evaluations (id, period, employee_name, unit_id, unit_name, level_code, pi_index, self_score, manager_score, status, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT DO NOTHING",
                    )
                    .bind(&k.id).bind(&k.period).bind(&k.employee_name).bind(&k.unit_id).bind(&k.unit_name)
                    .bind(&k.level_code).bind(k.pi_index).bind(k.self_score).bind(k.manager_score)
                    .bind(&k.status).bind(k.updated_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }
        // Normalize any legacy 0–100 KNL scores to the 0.0–5.0 scale cleanly.
        let _ = sqlx::query(
            "UPDATE knl_evaluations SET self_score = ROUND((self_score / 20.0)::numeric, 1)::double precision WHERE self_score > 5.0",
        )
        .execute(&self.pool)
        .await;
        let _ = sqlx::query(
            "UPDATE knl_evaluations SET manager_score = ROUND((manager_score / 20.0)::numeric, 1)::double precision WHERE manager_score > 5.0",
        )
        .execute(&self.pool)
        .await;

        let auto_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM automations").fetch_one(&self.pool).await?;
        if auto_count == 0 {
            if let Ok(autos) = mem.list_automations().await {
                for a in autos {
                    sqlx::query(
                        "INSERT INTO automations (id, name, trigger_kind, schedule_cron, action_kind, unit_id, enabled, last_run_at, last_status, run_count, error_count, created_by, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT DO NOTHING",
                    )
                    .bind(&a.id).bind(&a.name).bind(&a.trigger_kind).bind(&a.schedule_cron).bind(&a.action_kind)
                    .bind(&a.unit_id).bind(a.enabled).bind(a.last_run_at).bind(&a.last_status)
                    .bind(a.run_count).bind(a.error_count).bind(&a.created_by).bind(a.updated_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }

        let wh_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM webhooks").fetch_one(&self.pool).await?;
        if wh_count == 0 {
            if let Ok(whs) = mem.list_webhooks().await {
                for w in whs {
                    sqlx::query(
                        "INSERT INTO webhooks (id, name, target_url, events, enabled, last_status, created_by, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,'system',$7) ON CONFLICT DO NOTHING",
                    )
                    .bind(&w.id).bind(&w.name).bind(&w.target_url)
                    .bind(serde_json::to_value(&w.events).unwrap_or_else(|_| json!([])))
                    .bind(w.enabled).bind(&w.last_status).bind(w.updated_at)
                    .execute(&self.pool)
                    .await?;
                }
            }
        }

        sqlx::query(
            "INSERT INTO menu_configs (id, groups, updated_by) VALUES ('default', $1, 'system') ON CONFLICT DO NOTHING",
        )
        .bind(serde_json::to_value(default_menu()).unwrap_or_else(|_| json!([])))
        .execute(&self.pool)
        .await?;

        // Ensure v2 upgrades apply smoothly to existing databases too:
        // 1. Wire open_screen/screens for nghi_phep & phong_hop so 14/14 packs are live
        let _ = sqlx::query(
            "UPDATE feature_packs SET open_screen = 'LeaveRequests', screens = '[\"LeaveRequests\"]'::jsonb WHERE code = 'nghi_phep' AND open_screen IS NULL",
        )
        .execute(&self.pool)
        .await;
        let _ = sqlx::query(
            "UPDATE feature_packs SET open_screen = 'MeetingRooms', screens = '[\"MeetingRooms\"]'::jsonb WHERE code = 'phong_hop' AND open_screen IS NULL",
        )
        .execute(&self.pool)
        .await;
        // 2. Ensure real reachable PG17 & REST API connections exist (replace legacy unreachable mock hosts if present)
        let _ = sqlx::query("DELETE FROM data_connections WHERE id IN ('conn-hrm','conn-erp','conn-sd')")
            .execute(&self.pool)
            .await;
        if let Ok(conns) = mem.list_connections().await {
            for c in conns {
                let _ = sqlx::query(
                    "INSERT INTO data_connections (id, name, kind, host_code, endpoint, sync_mode, status, tables_synced, last_sync_at, created_by, created_at)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
                     ON CONFLICT (id) DO UPDATE SET endpoint = EXCLUDED.endpoint",
                )
                .bind(&c.id).bind(&c.name).bind(&c.kind).bind(&c.host_code).bind(&c.endpoint)
                .bind(&c.sync_mode).bind(&c.status).bind(c.tables_synced).bind(c.last_sync_at)
                .bind(&c.created_by).bind(c.created_at)
                .execute(&self.pool)
                .await;
            }
        }
        // 3. Link existing seed tasks to projects if project_id is null
        let _ = sqlx::query(
            "UPDATE tasks t SET project_id = p.id FROM projects p WHERE t.project_id IS NULL AND t.project_name = p.name",
        )
        .execute(&self.pool)
        .await;
        // 4. Seed notifications, leave_requests, room_bookings, langbot_bots & pack_bot_bindings if empty
        let bot_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM langbot_bots").fetch_one(&self.pool).await.unwrap_or(0);
        if bot_count == 0 {
            let sys_admin = User {
                id: "u-admin".into(),
                username: "quan.tm".into(),
                full_name: "Trần Minh Quân".into(),
                avatar: "TQ".into(),
                title: "Quản trị hệ thống".into(),
                unit_id: "P-CNTT".into(),
                unit_name: "Phòng CNTT".into(),
                roles: vec!["admin".into()],
                active: true,
            };
            if let Ok(bots) = mem.list_langbot_bots(&sys_admin).await {
                for b in bots {
                    let _ = sqlx::query(
                        "INSERT INTO langbot_bots (id, name, description, scope, unit_id, unit_name, owner_user_id, owner_name, model_uuid, model_name, system_prompt, pipeline_uuid, enabled, created_at, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) ON CONFLICT DO NOTHING",
                    )
                    .bind(&b.id).bind(&b.name).bind(&b.description).bind(&b.scope)
                    .bind(&b.unit_id).bind(&b.unit_name).bind(&b.owner_user_id).bind(&b.owner_name)
                    .bind(&b.model_uuid).bind(&b.model_name).bind(&b.system_prompt)
                    .bind(&b.pipeline_uuid).bind(b.enabled).bind(b.created_at).bind(b.updated_at)
                    .execute(&self.pool)
                    .await;
                }
            }
            if let Ok(binds) = mem.list_pack_bot_bindings(&sys_admin).await {
                for bind in binds {
                    let _ = sqlx::query(
                        "INSERT INTO pack_bot_bindings (id, pack_code, scope, target_id, bot_id, enabled, updated_by, updated_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING",
                    )
                    .bind(&bind.id).bind(&bind.pack_code).bind(&bind.scope).bind(&bind.target_id)
                    .bind(&bind.bot_id).bind(bind.enabled).bind(&bind.updated_by).bind(bind.updated_at)
                    .execute(&self.pool)
                    .await;
                }
            }
        }
        let ntf_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM notifications").fetch_one(&self.pool).await.unwrap_or(0);
        if ntf_count == 0 {
            let _ = sqlx::query(
                "INSERT INTO notifications (id, user_id, title, body, kind, link_screen, is_read, created_at)
                 VALUES ('ntf-1','u-admin','Hệ thống MiraiKobo sẵn sàng vận hành','PostgreSQL 17, Argon2id, CSRF và Background Worker đang hoạt động.','info','Workspace',FALSE,NOW())
                 ON CONFLICT DO NOTHING",
            )
            .execute(&self.pool)
            .await;
        }
        let lv_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM leave_requests").fetch_one(&self.pool).await.unwrap_or(0);
        if lv_count == 0 {
            if let Ok(lvs) = mem.list_leave_requests().await {
                for l in lvs {
                    let _ = sqlx::query(
                        "INSERT INTO leave_requests (id, code, employee_id, employee_name, unit_name, leave_type, start_date, end_date, days, reason, status, reviewed_by, decision_note, created_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) ON CONFLICT DO NOTHING",
                    )
                    .bind(&l.id).bind(&l.code).bind(&l.employee_id).bind(&l.employee_name).bind(&l.unit_name)
                    .bind(&l.leave_type).bind(&l.start_date).bind(&l.end_date).bind(l.days).bind(&l.reason)
                    .bind(&l.status).bind(&l.reviewed_by).bind(&l.decision_note).bind(l.created_at)
                    .execute(&self.pool)
                    .await;
                }
            }
        }
        let rb_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM room_bookings").fetch_one(&self.pool).await.unwrap_or(0);
        if rb_count == 0 {
            if let Ok(rbs) = mem.list_room_bookings().await {
                for b in rbs {
                    let _ = sqlx::query(
                        "INSERT INTO room_bookings (id, code, room_name, title, booked_by_id, booked_by_name, unit_name, booking_date, start_time, end_time, attendees, status, created_at)
                         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT DO NOTHING",
                    )
                    .bind(&b.id).bind(&b.code).bind(&b.room_name).bind(&b.title).bind(&b.booked_by_id)
                    .bind(&b.booked_by_name).bind(&b.unit_name).bind(&b.booking_date).bind(&b.start_time)
                    .bind(&b.end_time).bind(b.attendees).bind(&b.status).bind(b.created_at)
                    .execute(&self.pool)
                    .await;
                }
            }
        }
        // 5. Ensure AdminUsers item is present in default menu_configs if missing
        if let Ok(Some(val)) = sqlx::query_scalar::<_, Value>("SELECT groups FROM menu_configs WHERE id = 'default'")
            .fetch_optional(&self.pool)
            .await
        {
            if let Ok(mut groups) = serde_json::from_value::<Vec<MenuGroup>>(val) {
                let has_users = groups.iter().any(|g| g.items.iter().any(|i| i.screen == "AdminUsers"));
                if !has_users {
                    if let Some(adm) = groups.iter_mut().find(|g| g.id == "admin") {
                        adm.items.insert(
                            1.min(adm.items.len()),
                            crate::models::MenuItem {
                                key: "users".into(),
                                label: "Nhân sự & Phòng ban".into(),
                                icon: "users".into(),
                                screen: "AdminUsers".into(),
                                badge: None,
                            },
                        );
                        let _ = sqlx::query("UPDATE menu_configs SET groups = $1 WHERE id = 'default'")
                            .bind(serde_json::to_value(&groups).unwrap_or_else(|_| json!([])))
                            .execute(&self.pool)
                            .await;
                    }
                }
            }
        }
        Ok(())
    }
}

#[async_trait]
impl Store for PostgresStore {
    fn backend_kind(&self) -> &'static str {
        "postgresql"
    }

    async fn authenticate(&self, username: &str, password: &str) -> ApiResult<SessionInfo> {
        let row = sqlx::query(
            "SELECT id, username, full_name, password_hash, avatar, title, unit_id, unit_name, roles, active FROM users WHERE username = $1",
        )
        .bind(username.trim())
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::Unauthorized("Sai tài khoản hoặc mật khẩu.".into()))?;

        let active: bool = row.try_get("active").unwrap_or(true);
        if !active {
            return Err(ApiError::Forbidden("Tài khoản đã bị vô hiệu hóa.".into()));
        }
        let stored_hash: String = row.try_get("password_hash")?;
        if !verify_password(password, &stored_hash) {
            return Err(ApiError::Unauthorized("Sai tài khoản hoặc mật khẩu.".into()));
        }
        let roles: Vec<String> = serde_json::from_value(row.try_get::<Value, _>("roles")?).unwrap_or_default();
        let user = User {
            id: row.try_get("id")?,
            username: row.try_get("username")?,
            full_name: row.try_get("full_name")?,
            avatar: row.try_get("avatar")?,
            title: row.try_get("title")?,
            unit_id: row.try_get("unit_id")?,
            unit_name: row.try_get("unit_name")?,
            roles,
            active,
        };
        let token = Uuid::new_v4().to_string();
        let csrf_token = Uuid::new_v4().to_string();
        let expires_at = Utc::now() + Duration::hours(12);
        sqlx::query("INSERT INTO sessions (token, user_id, csrf_token, expires_at) VALUES ($1,$2,$3,$4)")
            .bind(&token).bind(&user.id).bind(&csrf_token).bind(expires_at)
            .execute(&self.pool)
            .await?;
        self.record_audit(&user, "auth.login", "user", &user.username, json!({})).await?;
        Ok(SessionInfo { token, csrf_token, user, expires_at })
    }

    async fn get_session(&self, token: &str) -> ApiResult<Option<SessionInfo>> {
        let row = sqlx::query(
            "SELECT s.token, s.csrf_token, s.expires_at,
                    u.id, u.username, u.full_name, u.avatar, u.title, u.unit_id, u.unit_name, u.roles, u.active
             FROM sessions s JOIN users u ON u.id = s.user_id
             WHERE s.token = $1 AND s.expires_at > NOW() AND u.active = TRUE",
        )
        .bind(token)
        .fetch_optional(&self.pool)
        .await?;
        let Some(r) = row else { return Ok(None); };
        let roles: Vec<String> = serde_json::from_value(r.try_get::<Value, _>("roles")?).unwrap_or_default();
        Ok(Some(SessionInfo {
            token: r.try_get("token")?,
            csrf_token: r.try_get("csrf_token")?,
            expires_at: r.try_get("expires_at")?,
            user: User {
                id: r.try_get("id")?, username: r.try_get("username")?, full_name: r.try_get("full_name")?,
                avatar: r.try_get("avatar")?, title: r.try_get("title")?, unit_id: r.try_get("unit_id")?,
                unit_name: r.try_get("unit_name")?, roles, active: r.try_get("active").unwrap_or(true),
            },
        }))
    }

    async fn delete_session(&self, token: &str) -> ApiResult<()> {
        sqlx::query("DELETE FROM sessions WHERE token = $1").bind(token).execute(&self.pool).await?;
        Ok(())
    }

    async fn change_password(&self, user_id: &str, input: ChangePasswordInput) -> ApiResult<()> {
        if input.new_password.trim().len() < 6 {
            return Err(ApiError::BadRequest("Mật khẩu mới phải có ít nhất 6 ký tự.".into()));
        }
        let stored_hash: String = sqlx::query_scalar("SELECT password_hash FROM users WHERE id = $1")
            .bind(user_id)
            .fetch_optional(&self.pool)
            .await?
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy tài khoản.".into()))?;
        if !verify_password(&input.current_password, &stored_hash) {
            return Err(ApiError::BadRequest("Mật khẩu hiện tại không chính xác.".into()));
        }
        let new_hash = hash_password(&input.new_password);
        sqlx::query("UPDATE users SET password_hash = $1 WHERE id = $2")
            .bind(&new_hash).bind(user_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn list_users(&self) -> ApiResult<Vec<User>> {
        let rows = sqlx::query(
            "SELECT id, username, full_name, avatar, title, unit_id, unit_name, roles, active FROM users ORDER BY username",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(User {
                id: r.try_get("id")?, username: r.try_get("username")?, full_name: r.try_get("full_name")?,
                avatar: r.try_get("avatar")?, title: r.try_get("title")?, unit_id: r.try_get("unit_id")?,
                unit_name: r.try_get("unit_name")?,
                roles: serde_json::from_value(r.try_get::<Value, _>("roles")?).unwrap_or_default(),
                active: r.try_get("active").unwrap_or(true),
            }))
            .collect()
    }

    async fn create_user(&self, input: CreateUserInput, actor: &User) -> ApiResult<User> {
        let uname = input.username.trim().to_lowercase();
        if uname.is_empty() || input.full_name.trim().is_empty() || input.password.len() < 6 {
            return Err(ApiError::BadRequest("Cần nhập tài khoản, họ tên và mật khẩu >= 6 ký tự.".into()));
        }
        let exists: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users WHERE LOWER(username) = $1")
            .bind(&uname).fetch_one(&self.pool).await?;
        if exists > 0 {
            return Err(ApiError::Conflict(format!("Tài khoản `{uname}` đã tồn tại.")));
        }
        let unit_name: String = sqlx::query_scalar("SELECT name FROM units WHERE id = $1 OR code = $1 LIMIT 1")
            .bind(&input.unit_id)
            .fetch_optional(&self.pool)
            .await?
            .unwrap_or_else(|| "Phòng Tổng hợp".into());
        let initials: String = input.full_name.split_whitespace().filter_map(|w| w.chars().next()).take(2).collect::<String>().to_uppercase();
        let avatar = if initials.is_empty() { "MK".into() } else { initials };
        let title = if input.title.trim().is_empty() { "Chuyên viên".into() } else { input.title.trim().into() };
        let roles = if input.roles.is_empty() { vec!["employee".into()] } else { input.roles };
        let id = format!("u-{}", Uuid::new_v4().simple());
        let pw_hash = hash_password(&input.password);
        sqlx::query(
            "INSERT INTO users (id, username, full_name, password_hash, avatar, title, unit_id, unit_name, roles, active)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,TRUE)",
        )
        .bind(&id).bind(&uname).bind(input.full_name.trim()).bind(&pw_hash)
        .bind(&avatar).bind(&title).bind(&input.unit_id).bind(&unit_name)
        .bind(serde_json::to_value(&roles).unwrap_or_else(|_| json!(["employee"])))
        .execute(&self.pool)
        .await?;
        let user = User {
            id, username: uname.clone(), full_name: input.full_name.trim().into(),
            avatar, title, unit_id: input.unit_id, unit_name, roles: roles.clone(), active: true,
        };
        self.record_audit(actor, "user.create", "user", &uname, json!({ "roles": roles })).await?;
        Ok(user)
    }

    async fn update_user(&self, id: &str, input: UpdateUserInput, actor: &User) -> ApiResult<User> {
        let cur = self.list_users().await?.into_iter().find(|u| u.id == id || u.username == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy người dùng.".into()))?;
        let next_name = input.full_name.map(|s| s.trim().to_string()).unwrap_or(cur.full_name);
        let next_title = input.title.map(|s| s.trim().to_string()).unwrap_or(cur.title);
        let (next_uid, next_uname) = if let Some(uid) = input.unit_id {
            let uname = sqlx::query_scalar::<_, String>("SELECT name FROM units WHERE id = $1 OR code = $1 LIMIT 1")
                .bind(&uid).fetch_optional(&self.pool).await?.unwrap_or(cur.unit_name);
            (uid, uname)
        } else {
            (cur.unit_id, cur.unit_name)
        };
        let next_roles = input.roles.unwrap_or(cur.roles);
        let next_active = input.active.unwrap_or(cur.active);
        sqlx::query(
            "UPDATE users SET full_name = $1, title = $2, unit_id = $3, unit_name = $4, roles = $5, active = $6 WHERE id = $7",
        )
        .bind(&next_name).bind(&next_title).bind(&next_uid).bind(&next_uname)
        .bind(serde_json::to_value(&next_roles).unwrap_or_else(|_| json!([])))
        .bind(next_active).bind(&cur.id)
        .execute(&self.pool)
        .await?;
        if let Some(pw) = input.reset_password.filter(|s| s.len() >= 6) {
            sqlx::query("UPDATE users SET password_hash = $1 WHERE id = $2")
                .bind(hash_password(&pw)).bind(&cur.id)
                .execute(&self.pool)
                .await?;
        }
        if !next_active {
            let _ = sqlx::query("DELETE FROM sessions WHERE user_id = $1").bind(&cur.id).execute(&self.pool).await;
        }
        self.record_audit(actor, "user.update", "user", &cur.username, json!({ "active": next_active, "roles": next_roles })).await?;
        Ok(User {
            id: cur.id, username: cur.username, full_name: next_name, avatar: cur.avatar,
            title: next_title, unit_id: next_uid, unit_name: next_uname, roles: next_roles, active: next_active,
        })
    }

    async fn create_unit(&self, input: CreateUnitInput, actor: &User) -> ApiResult<OrgUnit> {
        if input.code.trim().is_empty() || input.name.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập mã và tên đơn vị.".into()));
        }
        let code = input.code.trim().to_uppercase();
        let id = format!("P-{}", code.replace('.', "_"));
        sqlx::query(
            "INSERT INTO units (id, code, name, parent_id, head_name) VALUES ($1,$2,$3,'CTD',$4)
             ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, head_name = EXCLUDED.head_name",
        )
        .bind(&id).bind(&code).bind(input.name.trim()).bind(input.head_name.trim())
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "unit.create", "unit", &code, json!({ "name": input.name.trim() })).await?;
        Ok(OrgUnit {
            id, code, name: input.name.trim().into(), parent_id: Some("CTD".into()), head_name: input.head_name.trim().into(),
        })
    }

    async fn list_sync_runs(&self, connection_id: &str) -> ApiResult<Vec<DataSyncRun>> {
        let rows = sqlx::query(
            "SELECT id, connection_id, dataset_id, source_table, status, rows_synced, message, ran_by, ran_at
             FROM data_sync_runs WHERE connection_id = $1 ORDER BY ran_at DESC LIMIT 20",
        )
        .bind(connection_id)
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(DataSyncRun {
                id: r.try_get("id")?, connection_id: r.try_get("connection_id")?,
                dataset_id: r.try_get("dataset_id")?, source_table: r.try_get("source_table")?,
                status: r.try_get("status")?, rows_synced: r.try_get("rows_synced")?,
                message: r.try_get("message")?, ran_by: r.try_get("ran_by")?, ran_at: r.try_get("ran_at")?,
            }))
            .collect()
    }

    async fn record_sync_run(&self, run: DataSyncRun, tables_synced_delta: i32) -> ApiResult<()> {
        sqlx::query(
            "INSERT INTO data_sync_runs (id, connection_id, dataset_id, source_table, status, rows_synced, message, ran_by, ran_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
        )
        .bind(&run.id).bind(&run.connection_id).bind(&run.dataset_id).bind(&run.source_table)
        .bind(&run.status).bind(run.rows_synced).bind(&run.message).bind(&run.ran_by).bind(run.ran_at)
        .execute(&self.pool)
        .await?;
        let next_status = if run.status == "ok" { "connected" } else { "error" };
        let _ = sqlx::query(
            "UPDATE data_connections SET last_sync_at = $1, tables_synced = GREATEST(0, tables_synced + $2), status = $3 WHERE id = $4",
        )
        .bind(run.ran_at).bind(tables_synced_delta).bind(next_status).bind(&run.connection_id)
        .execute(&self.pool)
        .await;
        Ok(())
    }

    async fn delete_dataset(&self, id: &str, actor: &User) -> ApiResult<()> {
        let ds = self.get_dataset(id).await?;
        sqlx::query("DELETE FROM dataset_rows WHERE dataset_id = $1").bind(&ds.id).execute(&self.pool).await?;
        sqlx::query("DELETE FROM datasets WHERE id = $1").bind(&ds.id).execute(&self.pool).await?;
        if let Ok(safe_tbl) = sanitize_sql_ident(&ds.code) {
            let _ = sqlx::query(&format!("DROP TABLE IF EXISTS kobo_data.\"t_{safe_tbl}\"")).execute(&self.pool).await;
        }
        self.record_audit(actor, "dataset.delete", "dataset", &ds.code, json!({ "name": ds.name })).await?;
        Ok(())
    }

    async fn delete_dataset_field(&self, dataset_id: &str, key: &str, actor: &User) -> ApiResult<Dataset> {
        let mut ds = self.get_dataset(dataset_id).await?;
        let before = ds.fields.len();
        ds.fields.retain(|f| f.key != key);
        if ds.fields.len() == before {
            return Err(ApiError::NotFound("Không tìm thấy cột.".into()));
        }
        sqlx::query("UPDATE datasets SET fields = $1 WHERE id = $2")
            .bind(serde_json::to_value(&ds.fields).unwrap_or_else(|_| json!([])))
            .bind(&ds.id)
            .execute(&self.pool)
            .await?;
        if let (Ok(safe_tbl), Ok(safe_col)) = (sanitize_sql_ident(&ds.code), sanitize_sql_ident(key)) {
            let _ = sqlx::query(&format!("ALTER TABLE kobo_data.\"t_{safe_tbl}\" DROP COLUMN IF EXISTS \"f_{safe_col}\""))
                .execute(&self.pool)
                .await;
        }
        self.record_audit(actor, "dataset.field_delete", "dataset", &ds.code, json!({ "key": key })).await?;
        Ok(ds)
    }

    async fn list_units(&self) -> ApiResult<Vec<OrgUnit>> {
        let rows = sqlx::query("SELECT id, code, name, parent_id, head_name FROM units ORDER BY code")
            .fetch_all(&self.pool)
            .await?;
        rows.into_iter()
            .map(|r| Ok(OrgUnit {
                id: r.try_get("id")?, code: r.try_get("code")?, name: r.try_get("name")?,
                parent_id: r.try_get("parent_id")?, head_name: r.try_get("head_name")?,
            }))
            .collect()
    }

    async fn list_connections(&self) -> ApiResult<Vec<DataConnection>> {
        let rows = sqlx::query(
            "SELECT id, name, kind, host_code, endpoint, sync_mode, status, tables_synced, last_sync_at, created_by, created_at
             FROM data_connections ORDER BY created_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(DataConnection {
                id: r.try_get("id")?, name: r.try_get("name")?, kind: r.try_get("kind")?,
                host_code: r.try_get("host_code")?, endpoint: r.try_get("endpoint")?,
                sync_mode: r.try_get("sync_mode")?, status: r.try_get("status")?,
                tables_synced: r.try_get("tables_synced")?, last_sync_at: r.try_get("last_sync_at")?,
                created_by: r.try_get("created_by")?, created_at: r.try_get("created_at")?,
            }))
            .collect()
    }

    async fn create_connection(&self, input: CreateConnectionInput, actor: &User) -> ApiResult<DataConnection> {
        let id = format!("conn-{}", Uuid::new_v4().simple());
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO data_connections (id, name, kind, host_code, endpoint, sync_mode, status, tables_synced, last_sync_at, created_by, created_at)
             VALUES ($1,$2,$3,$4,$5,$6,'connected',0,$7,$8,$7)",
        )
        .bind(&id).bind(input.name.trim()).bind(&input.kind).bind(input.host_code.trim())
        .bind(input.endpoint.trim()).bind(&input.sync_mode).bind(now).bind(&actor.full_name)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "connection.create", "connection", &id, json!({ "name": input.name.trim() })).await?;
        Ok(DataConnection {
            id, name: input.name.trim().into(), kind: input.kind, host_code: input.host_code.trim().into(),
            endpoint: input.endpoint.trim().into(), sync_mode: input.sync_mode, status: "connected".into(),
            tables_synced: 0, last_sync_at: Some(now), created_by: actor.full_name.clone(), created_at: now,
        })
    }

    async fn delete_connection(&self, id: &str, actor: &User) -> ApiResult<()> {
        let res = sqlx::query("DELETE FROM data_connections WHERE id = $1").bind(id).execute(&self.pool).await?;
        if res.rows_affected() == 0 {
            return Err(ApiError::NotFound("Không tìm thấy kết nối.".into()));
        }
        self.record_audit(actor, "connection.delete", "connection", id, json!({})).await?;
        Ok(())
    }

    async fn list_datasets(&self) -> ApiResult<Vec<Dataset>> {
        let rows = sqlx::query(
            "SELECT d.id, d.code, d.name, d.kind, d.unit_id, d.pack_code, d.fields, d.created_by, d.updated_at,
                    (SELECT COUNT(*) FROM dataset_rows r WHERE r.dataset_id = d.id) AS row_count
             FROM datasets d ORDER BY d.updated_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| {
                let fields: Vec<DatasetField> = serde_json::from_value(r.try_get::<Value, _>("fields")?).unwrap_or_default();
                Ok(Dataset {
                    id: r.try_get("id")?, code: r.try_get("code")?, name: r.try_get("name")?,
                    kind: r.try_get("kind")?, unit_id: r.try_get("unit_id")?, pack_code: r.try_get("pack_code")?,
                    fields, row_count: r.try_get("row_count")?, created_by: r.try_get("created_by")?,
                    updated_at: r.try_get("updated_at")?,
                })
            })
            .collect()
    }

    async fn get_dataset(&self, id: &str) -> ApiResult<Dataset> {
        let r = sqlx::query(
            "SELECT d.id, d.code, d.name, d.kind, d.unit_id, d.pack_code, d.fields, d.created_by, d.updated_at,
                    (SELECT COUNT(*) FROM dataset_rows r WHERE r.dataset_id = d.id) AS row_count
             FROM datasets d WHERE d.id = $1 OR d.code = $1",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy bảng dữ liệu.".into()))?;
        let fields: Vec<DatasetField> = serde_json::from_value(r.try_get::<Value, _>("fields")?).unwrap_or_default();
        Ok(Dataset {
            id: r.try_get("id")?, code: r.try_get("code")?, name: r.try_get("name")?,
            kind: r.try_get("kind")?, unit_id: r.try_get("unit_id")?, pack_code: r.try_get("pack_code")?,
            fields, row_count: r.try_get("row_count")?, created_by: r.try_get("created_by")?,
            updated_at: r.try_get("updated_at")?,
        })
    }

    async fn create_dataset(&self, input: CreateDatasetInput, actor: &User) -> ApiResult<Dataset> {
        let code = sanitize_sql_ident(&input.code)?;
        let id = format!("ds-{}", Uuid::new_v4().simple());
        let now = Utc::now();
        let fields_json = serde_json::to_value(&input.fields).unwrap_or_else(|_| json!([]));
        sqlx::query(
            "INSERT INTO datasets (id, code, name, kind, unit_id, pack_code, fields, created_by, created_at, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9)",
        )
        .bind(&id).bind(&code).bind(input.name.trim()).bind(&input.kind)
        .bind(&actor.unit_id).bind(&input.pack_code).bind(fields_json).bind(&actor.full_name).bind(now)
        .execute(&self.pool)
        .await?;
        // ADR 0002: Create real SQL table in `kobo_data` schema
        self.ensure_kobo_table(&code, &input.fields).await?;
        self.record_audit(actor, "dataset.create", "dataset", &code, json!({ "name": input.name.trim() })).await?;
        Ok(Dataset {
            id, code, name: input.name.trim().into(), kind: input.kind, unit_id: actor.unit_id.clone(),
            pack_code: input.pack_code, fields: input.fields, row_count: 0,
            created_by: actor.full_name.clone(), updated_at: now,
        })
    }

    async fn add_dataset_field(&self, dataset_id: &str, field: DatasetField, actor: &User) -> ApiResult<Dataset> {
        let mut ds = self.get_dataset(dataset_id).await?;
        let key = sanitize_sql_ident(&field.key)?;
        if ds.fields.iter().any(|f| f.key == key) {
            return Err(ApiError::Conflict(format!("Cột `{key}` đã tồn tại.")));
        }
        let col_type = pg_col_type(&field.field_type);
        let safe_tbl = sanitize_sql_ident(&ds.code)?;
        let alter_sql = format!(
            "ALTER TABLE kobo_data.\"t_{safe_tbl}\" ADD COLUMN IF NOT EXISTS \"f_{key}\" {col_type}"
        );
        let _ = self.ensure_kobo_table(&ds.code, &ds.fields).await;
        sqlx::query(&alter_sql).execute(&self.pool).await?;

        ds.fields.push(DatasetField { key: key.clone(), ..field });
        let fields_json = serde_json::to_value(&ds.fields).unwrap_or_else(|_| json!([]));
        sqlx::query("UPDATE datasets SET fields = $1, updated_at = NOW() WHERE id = $2")
            .bind(fields_json).bind(&ds.id)
            .execute(&self.pool)
            .await?;
        self.record_audit(actor, "dataset.add_field", "dataset", &ds.code, json!({ "field": key })).await?;
        self.get_dataset(&ds.id).await
    }

    async fn list_rows(&self, dataset_id: &str) -> ApiResult<Vec<DatasetRow>> {
        let ds = self.get_dataset(dataset_id).await?;
        let rows = sqlx::query(
            "SELECT id, dataset_id, unit_id, data, created_by, created_at, updated_at
             FROM dataset_rows WHERE dataset_id = $1 ORDER BY created_at DESC",
        )
        .bind(&ds.id)
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(DatasetRow {
                id: r.try_get("id")?, dataset_id: r.try_get("dataset_id")?, unit_id: r.try_get("unit_id")?,
                data: r.try_get("data")?, created_by: r.try_get("created_by")?,
                created_at: r.try_get("created_at")?, updated_at: r.try_get("updated_at")?,
            }))
            .collect()
    }

    async fn create_row(&self, dataset_id: &str, input: UpsertRowInput, actor: &User) -> ApiResult<DatasetRow> {
        let ds = self.get_dataset(dataset_id).await?;
        let id = format!("row-{}", Uuid::new_v4().simple());
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO dataset_rows (id, dataset_id, unit_id, data, created_by, created_at, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$6)",
        )
        .bind(&id).bind(&ds.id).bind(&actor.unit_id).bind(&input.data).bind(&actor.full_name).bind(now)
        .execute(&self.pool)
        .await?;
        Ok(DatasetRow {
            id, dataset_id: ds.id, unit_id: actor.unit_id.clone(), data: input.data,
            created_by: actor.full_name.clone(), created_at: now, updated_at: now,
        })
    }

    async fn update_row(&self, dataset_id: &str, row_id: &str, input: UpsertRowInput, _actor: &User) -> ApiResult<DatasetRow> {
        let ds = self.get_dataset(dataset_id).await?;
        let now = Utc::now();
        let r = sqlx::query(
            "UPDATE dataset_rows SET data = $1, updated_at = $2 WHERE id = $3 AND dataset_id = $4
             RETURNING id, dataset_id, unit_id, data, created_by, created_at, updated_at",
        )
        .bind(&input.data).bind(now).bind(row_id).bind(&ds.id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy dòng dữ liệu.".into()))?;
        Ok(DatasetRow {
            id: r.try_get("id")?, dataset_id: r.try_get("dataset_id")?, unit_id: r.try_get("unit_id")?,
            data: r.try_get("data")?, created_by: r.try_get("created_by")?,
            created_at: r.try_get("created_at")?, updated_at: r.try_get("updated_at")?,
        })
    }

    async fn delete_row(&self, dataset_id: &str, row_id: &str, _actor: &User) -> ApiResult<()> {
        let ds = self.get_dataset(dataset_id).await?;
        let res = sqlx::query("DELETE FROM dataset_rows WHERE id = $1 AND dataset_id = $2")
            .bind(row_id).bind(&ds.id)
            .execute(&self.pool)
            .await?;
        if res.rows_affected() == 0 {
            return Err(ApiError::NotFound("Không tìm thấy dòng dữ liệu.".into()));
        }
        Ok(())
    }

    async fn list_packs(&self) -> ApiResult<Vec<FeaturePack>> {
        let rows = sqlx::query(
            "SELECT code, name, category, version, publisher, status, installed, enabled, units_count, screens,
                    summary, integration_url, open_screen, standalone, requires, enhances, company_policy, updated_at
             FROM packs ORDER BY category, name",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| {
                let screens: Vec<String> = serde_json::from_value(r.try_get::<Value, _>("screens")?).unwrap_or_default();
                let requires: Vec<String> = serde_json::from_value(r.try_get::<Value, _>("requires")?).unwrap_or_default();
                let enhances: Vec<PackLink> = serde_json::from_value(r.try_get::<Value, _>("enhances")?).unwrap_or_default();
                let company_policy: String = r.try_get("company_policy").unwrap_or_else(|_| "self_service".to_string());
                Ok(FeaturePack {
                    code: r.try_get("code")?, name: r.try_get("name")?, category: r.try_get("category")?,
                    version: r.try_get("version")?, publisher: r.try_get("publisher")?,
                    status: r.try_get("status")?, installed: r.try_get("installed")?, enabled: r.try_get("enabled")?,
                    units_count: r.try_get("units_count")?, screens, summary: r.try_get("summary")?,
                    integration_url: r.try_get("integration_url")?, open_screen: r.try_get("open_screen")?,
                    standalone: r.try_get("standalone")?, requires, enhances,
                    company_policy,
                    user_installed: false,
                    effective_available: false,
                    install_source: "none".into(),
                    unit_level: "use".into(),
                    updated_at: r.try_get("updated_at")?,
                })
            })
            .collect()
    }

    async fn list_packs_for_user(&self, user: &User) -> ApiResult<Vec<FeaturePack>> {
        let packs = self.list_packs().await?;
        let assignments = self.list_pack_assignments(None).await?;
        let units = self.list_units().await?;
        let rows = sqlx::query("SELECT pack_code FROM user_pack_installs WHERE user_id = $1")
            .bind(&user.id)
            .fetch_all(&self.pool)
            .await?;
        let user_installs: HashSet<String> = rows
            .into_iter()
            .filter_map(|r| r.try_get::<String, _>("pack_code").ok())
            .collect();
        Ok(compute_user_pack_views(&packs, &assignments, &units, &user_installs, user))
    }

    async fn install_pack(&self, code: &str, install_dependencies: bool, actor: &User) -> ApiResult<PackActionResult> {
        let packs = self.list_packs().await?;
        let missing = collect_missing_dependencies(&packs, code)?;
        if !missing.is_empty() && !install_dependencies {
            let names = format_pack_names(&packs, &missing);
            let target_name = packs.iter().find(|p| p.code == code).map(|p| p.name.clone()).unwrap_or_else(|| code.into());
            return Err(ApiError::Conflict(format!(
                "Không thể cài \"{target_name}\" vì thiếu gói bắt buộc: {names}. Hãy cài/bật gói bắt buộc trước hoặc chọn cài kèm gói phụ thuộc."
            )));
        }
        let mut to_activate = missing;
        to_activate.push(code.to_string());
        for dep_code in &to_activate {
            sqlx::query(
                "UPDATE packs
                 SET installed = TRUE,
                     enabled = TRUE,
                     status = 'active',
                     company_policy = CASE WHEN company_policy = 'blocked' THEN 'preinstalled' ELSE company_policy END,
                     units_count = GREATEST(units_count, 1),
                     updated_at = NOW()
                 WHERE code = $1",
            )
            .bind(dep_code)
            .execute(&self.pool)
            .await?;
            self.record_audit(actor, "pack.install", "pack", dep_code, json!({ "triggered_by": code, "install_dependencies": install_dependencies })).await?;
        }
        let pack = self.list_packs_for_user(actor).await?.into_iter().find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack, affected: to_activate })
    }

    async fn uninstall_pack(&self, code: &str, cascade: bool, actor: &User) -> ApiResult<PackActionResult> {
        let packs = self.list_packs().await?;
        let target = packs.iter().find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        if !target.installed {
            return Err(ApiError::BadRequest(format!("Gói \"{}\" hiện chưa được cài đặt.", target.name)));
        }
        let target_name = target.name.clone();
        let dependents = collect_installed_dependents(&packs, code);
        if !dependents.is_empty() && !cascade {
            let names = format_pack_names(&packs, &dependents);
            return Err(ApiError::Conflict(format!(
                "Không thể gỡ cài đặt \"{target_name}\" vì đang có tính năng phụ thuộc đã cài: {names}."
            )));
        }
        let mut to_uninstall = dependents;
        to_uninstall.push(code.to_string());
        for dep_code in &to_uninstall {
            sqlx::query(
                "UPDATE packs
                 SET installed = FALSE,
                     enabled = FALSE,
                     status = 'available',
                     company_policy = CASE WHEN company_policy = 'preinstalled' THEN 'self_service' ELSE company_policy END,
                     units_count = 0,
                     updated_at = NOW()
                 WHERE code = $1",
            )
            .bind(dep_code)
            .execute(&self.pool)
            .await?;
            sqlx::query("DELETE FROM pack_assignments WHERE pack_code = $1")
                .bind(dep_code)
                .execute(&self.pool)
                .await?;
            sqlx::query("DELETE FROM user_pack_installs WHERE pack_code = $1")
                .bind(dep_code)
                .execute(&self.pool)
                .await?;
            self.record_audit(
                actor,
                "pack.uninstall",
                "pack",
                dep_code,
                json!({ "cascade": cascade, "triggered_by": code }),
            )
            .await?;
        }
        let pack = self.list_packs_for_user(actor).await?.into_iter().find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack, affected: to_uninstall })
    }

    async fn toggle_pack(&self, code: &str, enabled: bool, cascade: bool, actor: &User) -> ApiResult<PackActionResult> {
        let packs = self.list_packs().await?;
        let target_name = packs.iter().find(|p| p.code == code).map(|p| p.name.clone())
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        let affected = if enabled {
            let missing = collect_missing_dependencies(&packs, code)?;
            if !missing.is_empty() && !cascade {
                let names = format_pack_names(&packs, &missing);
                return Err(ApiError::Conflict(format!(
                    "Không thể bật \"{target_name}\" vì gói bắt buộc đang tắt hoặc chưa cài: {names}."
                )));
            }
            let mut to_enable = missing;
            to_enable.push(code.to_string());
            for dep_code in &to_enable {
                sqlx::query(
                    "UPDATE packs SET installed = TRUE, enabled = TRUE, status = 'active', units_count = GREATEST(units_count, 1), updated_at = NOW() WHERE code = $1",
                )
                .bind(dep_code)
                .execute(&self.pool)
                .await?;
                self.record_audit(actor, "pack.enable", "pack", dep_code, json!({ "enabled": true, "cascade": cascade, "triggered_by": code })).await?;
            }
            to_enable
        } else {
            let dependents = collect_active_dependents(&packs, code);
            if !dependents.is_empty() && !cascade {
                let names = format_pack_names(&packs, &dependents);
                return Err(ApiError::Conflict(format!(
                    "Không thể tạm tắt \"{target_name}\" vì đang có tính năng phụ thuộc đang bật: {names}."
                )));
            }
            let mut to_disable = dependents;
            to_disable.push(code.to_string());
            for dep_code in &to_disable {
                sqlx::query("UPDATE packs SET enabled = FALSE, status = 'disabled', updated_at = NOW() WHERE code = $1")
                    .bind(dep_code)
                    .execute(&self.pool)
                    .await?;
                self.record_audit(actor, "pack.disable", "pack", dep_code, json!({ "enabled": false, "cascade": cascade, "triggered_by": code })).await?;
            }
            to_disable
        };
        let pack = self.list_packs_for_user(actor).await?.into_iter().find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack, affected })
    }

    async fn update_pack_policy(&self, code: &str, company_policy: &str, cascade: bool, actor: &User) -> ApiResult<PackActionResult> {
        let policy = validate_company_policy(company_policy)?;
        let packs = self.list_packs().await?;
        let target_name = packs
            .iter()
            .find(|p| p.code == code)
            .map(|p| p.name.clone())
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        let affected = match policy {
            "blocked" => {
                let deps = collect_non_blocked_dependents(&packs, code);
                if !deps.is_empty() && !cascade {
                    let names = format_pack_names(&packs, &deps);
                    return Err(ApiError::Conflict(format!(
                        "Không thể cấm sử dụng \"{target_name}\" vì đang có tính năng phụ thuộc được cho phép: {names}."
                    )));
                }
                let mut to_block = deps;
                to_block.push(code.to_string());
                for dep_code in &to_block {
                    sqlx::query(
                        "UPDATE packs SET company_policy = 'blocked', enabled = FALSE, status = 'disabled', updated_at = NOW() WHERE code = $1",
                    )
                    .bind(dep_code)
                    .execute(&self.pool)
                    .await?;
                    self.record_audit(
                        actor,
                        "pack.policy",
                        "pack",
                        dep_code,
                        json!({ "company_policy": "blocked", "cascade": cascade, "triggered_by": code }),
                    )
                    .await?;
                }
                to_block
            }
            "preinstalled" => {
                let prereqs = collect_policy_prerequisites(&packs, code, true)?;
                if !prereqs.is_empty() && !cascade {
                    let names = format_pack_names(&packs, &prereqs);
                    return Err(ApiError::Conflict(format!(
                        "Không thể đặt \"{target_name}\" là Công ty cài sẵn vì thiếu hoặc đang khóa gói bắt buộc: {names}."
                    )));
                }
                let mut to_preinstall = prereqs;
                to_preinstall.push(code.to_string());
                for dep_code in &to_preinstall {
                    sqlx::query(
                        "UPDATE packs SET company_policy = 'preinstalled', installed = TRUE, enabled = TRUE, status = 'active', units_count = GREATEST(units_count, 1), updated_at = NOW() WHERE code = $1",
                    )
                    .bind(dep_code)
                    .execute(&self.pool)
                    .await?;
                    self.record_audit(
                        actor,
                        "pack.policy",
                        "pack",
                        dep_code,
                        json!({ "company_policy": "preinstalled", "cascade": cascade, "triggered_by": code }),
                    )
                    .await?;
                }
                to_preinstall
            }
            _ => {
                let blocked_prereqs = collect_policy_prerequisites(&packs, code, false)?;
                if !blocked_prereqs.is_empty() && !cascade {
                    let names = format_pack_names(&packs, &blocked_prereqs);
                    return Err(ApiError::Conflict(format!(
                        "Không thể cho phép tự cài \"{target_name}\" vì gói bắt buộc đang bị cấm: {names}."
                    )));
                }
                let mut to_allow = blocked_prereqs;
                to_allow.push(code.to_string());
                for dep_code in &to_allow {
                    sqlx::query(
                        "UPDATE packs
                         SET company_policy = 'self_service',
                             enabled = CASE WHEN installed THEN TRUE ELSE enabled END,
                             status = CASE WHEN installed THEN 'active' ELSE 'available' END,
                             updated_at = NOW()
                         WHERE code = $1",
                    )
                    .bind(dep_code)
                    .execute(&self.pool)
                    .await?;
                    self.record_audit(
                        actor,
                        "pack.policy",
                        "pack",
                        dep_code,
                        json!({ "company_policy": "self_service", "cascade": cascade, "triggered_by": code }),
                    )
                    .await?;
                }
                to_allow
            }
        };
        let pack = self.list_packs_for_user(actor).await?.into_iter().find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack, affected })
    }

    async fn user_install_pack(&self, code: &str, install_dependencies: bool, actor: &User) -> ApiResult<PackActionResult> {
        let views = self.list_packs_for_user(actor).await?;
        let target = views
            .iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        if target.company_policy == "blocked" {
            return Err(ApiError::Forbidden(format!(
                "Tính năng \"{}\" hiện chưa được Công ty cho phép sử dụng.",
                target.name
            )));
        }
        if target.unit_level == "hide" {
            return Err(ApiError::Forbidden(format!(
                "Tính năng \"{}\" hiện đang bị ẩn tại đơn vị {}.",
                target.name, actor.unit_name
            )));
        }
        if target.company_policy == "preinstalled" && target.effective_available {
            return Ok(PackActionResult {
                pack: target.clone(),
                affected: vec![],
            });
        }
        let (blocked_deps, missing_deps) = analyze_user_install_deps(&views, code)?;
        if !blocked_deps.is_empty() {
            let names = format_pack_names(&views, &blocked_deps);
            return Err(ApiError::Forbidden(format!(
                "Không thể tự cài \"{}\" vì gói bắt buộc hiện chưa được Công ty cho phép: {names}.",
                target.name
            )));
        }
        if !missing_deps.is_empty() && !install_dependencies {
            let names = format_pack_names(&views, &missing_deps);
            return Err(ApiError::Conflict(format!(
                "Cần cài kèm gói phụ thuộc trước khi dùng \"{}\": {names}.",
                target.name
            )));
        }
        let mut to_add = missing_deps;
        to_add.push(code.to_string());
        for dep_code in &to_add {
            sqlx::query(
                "INSERT INTO user_pack_installs (user_id, pack_code, installed_at)
                 VALUES ($1, $2, NOW()) ON CONFLICT DO NOTHING",
            )
            .bind(&actor.id)
            .bind(dep_code)
            .execute(&self.pool)
            .await?;
            self.record_audit(
                actor,
                "pack.user_install",
                "pack",
                dep_code,
                json!({ "triggered_by": code, "install_dependencies": install_dependencies }),
            )
            .await?;
        }
        let pack = self.list_packs_for_user(actor).await?.into_iter().find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack, affected: to_add })
    }

    async fn user_uninstall_pack(&self, code: &str, cascade: bool, actor: &User) -> ApiResult<PackActionResult> {
        let views = self.list_packs_for_user(actor).await?;
        let target = views
            .iter()
            .find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        if target.company_policy == "preinstalled" {
            return Err(ApiError::Forbidden(format!(
                "Tính năng \"{}\" do Công ty cài sẵn, không thể tự gỡ.",
                target.name
            )));
        }
        if !target.user_installed {
            return Err(ApiError::BadRequest(format!(
                "Bạn chưa cài đặt tính năng \"{}\".",
                target.name
            )));
        }
        let deps = collect_user_installed_dependents(&views, code);
        if !deps.is_empty() && !cascade {
            let names = format_pack_names(&views, &deps);
            return Err(ApiError::Conflict(format!(
                "Không thể gỡ \"{}\" vì bạn đang cài tính năng phụ thuộc: {names}.",
                target.name
            )));
        }
        let mut to_remove = deps;
        to_remove.push(code.to_string());
        for dep_code in &to_remove {
            sqlx::query("DELETE FROM user_pack_installs WHERE user_id = $1 AND pack_code = $2")
                .bind(&actor.id)
                .bind(dep_code)
                .execute(&self.pool)
                .await?;
            self.record_audit(
                actor,
                "pack.user_uninstall",
                "pack",
                dep_code,
                json!({ "cascade": cascade, "triggered_by": code }),
            )
            .await?;
        }
        let pack = self.list_packs_for_user(actor).await?.into_iter().find(|p| p.code == code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        Ok(PackActionResult { pack, affected: to_remove })
    }

    async fn list_pack_assignments(&self, pack_code: Option<&str>) -> ApiResult<Vec<PackAssignment>> {
        let rows = if let Some(code) = pack_code {
            sqlx::query("SELECT pack_code, unit_id, level, permissions, updated_by, updated_at FROM pack_assignments WHERE pack_code = $1")
                .bind(code)
                .fetch_all(&self.pool)
                .await?
        } else {
            sqlx::query("SELECT pack_code, unit_id, level, permissions, updated_by, updated_at FROM pack_assignments")
                .fetch_all(&self.pool)
                .await?
        };
        rows.into_iter()
            .map(|r| Ok(PackAssignment {
                pack_code: r.try_get("pack_code")?, unit_id: r.try_get("unit_id")?, level: r.try_get("level")?,
                permissions: r.try_get("permissions").unwrap_or_else(|_| json!({})),
                updated_by: r.try_get("updated_by")?, updated_at: r.try_get("updated_at")?,
            }))
            .collect()
    }

    async fn save_pack_assignment(&self, pack_code: &str, input: SavePackAssignmentInput, actor: &User) -> ApiResult<PackAssignment> {
        if !matches!(input.level.as_str(), "inherit" | "use" | "manage" | "hide") {
            return Err(ApiError::BadRequest("Mức phân bổ phải là inherit, use, manage hoặc hide.".into()));
        }
        let packs = self.list_packs().await?;
        let pack = packs.iter().find(|p| p.code == pack_code)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy gói tính năng.".into()))?;
        let assigns = self.list_pack_assignments(None).await?;
        if matches!(input.level.as_str(), "use" | "manage") {
            for req in &pack.requires {
                if assigns.iter().any(|a| a.pack_code == *req && a.unit_id == input.unit_id && a.level == "hide") {
                    return Err(ApiError::Conflict(format!(
                        "Không thể bật `{}` cho đơn vị vì gói bắt buộc `{req}` đang bị Ẩn ở đơn vị này.",
                        pack.name
                    )));
                }
            }
        } else if input.level == "hide" {
            for dep in packs.iter().filter(|p| p.installed && p.enabled && p.requires.iter().any(|r| r == pack_code)) {
                if assigns.iter().any(|a| a.pack_code == dep.code && a.unit_id == input.unit_id && matches!(a.level.as_str(), "use" | "manage")) {
                    return Err(ApiError::Conflict(format!(
                        "Không thể Ẩn `{}` tại đơn vị này vì gói `{}` đang được cấp quyền và phụ thuộc vào nó.",
                        pack.name, dep.name
                    )));
                }
            }
        }
        let existing_perms = assigns
            .iter()
            .find(|a| a.pack_code == pack_code && a.unit_id == input.unit_id)
            .map(|a| a.permissions.clone())
            .unwrap_or_else(|| json!({}));
        let perms = input.permissions.unwrap_or(existing_perms);
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO pack_assignments (pack_code, unit_id, level, permissions, updated_by, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6)
             ON CONFLICT (pack_code, unit_id) DO UPDATE SET
                level = EXCLUDED.level,
                permissions = EXCLUDED.permissions,
                updated_by = EXCLUDED.updated_by,
                updated_at = EXCLUDED.updated_at",
        )
        .bind(pack_code).bind(&input.unit_id).bind(&input.level).bind(&perms).bind(&actor.full_name).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "pack.assign", "pack", pack_code, json!({ "unit_id": input.unit_id, "level": input.level, "permissions": perms })).await?;
        Ok(PackAssignment {
            pack_code: pack_code.into(), unit_id: input.unit_id, level: input.level,
            permissions: perms, updated_by: actor.full_name.clone(), updated_at: now,
        })
    }

    async fn list_tasks(&self) -> ApiResult<Vec<TaskItem>> {
        let rows = sqlx::query(
            "SELECT id, code, title, description, assignee_name, unit_name, priority, status, due_date, progress, project_id, project_name, created_by, updated_at
             FROM tasks WHERE deleted_at IS NULL ORDER BY updated_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(TaskItem {
                id: r.try_get("id")?, code: r.try_get("code")?, title: r.try_get("title")?,
                description: r.try_get("description").unwrap_or_default(),
                assignee_name: r.try_get("assignee_name")?, unit_name: r.try_get("unit_name")?,
                priority: r.try_get("priority")?, status: r.try_get("status")?, due_date: r.try_get("due_date")?,
                progress: r.try_get("progress")?, project_id: r.try_get("project_id").ok().flatten(),
                project_name: r.try_get("project_name")?,
                created_by: r.try_get("created_by")?, updated_at: r.try_get("updated_at")?,
            }))
            .collect()
    }

    async fn create_task(&self, input: CreateTaskInput, actor: &User) -> ApiResult<TaskItem> {
        if input.title.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tên công việc.".into()));
        }
        let id = format!("t-{}", Uuid::new_v4().simple());
        let cnt: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks").fetch_one(&self.pool).await?;
        let code = format!("CV-2026-{}", cnt + 101);
        let unit = input.unit_name.unwrap_or_else(|| actor.unit_name.clone());
        let mut proj_id = input.project_id.clone();
        let mut proj_name = input.project_name.clone();
        if let Some(pid) = proj_id.as_deref() {
            if proj_name.is_none() {
                proj_name = sqlx::query_scalar("SELECT name FROM projects WHERE id = $1 OR code = $1 LIMIT 1")
                    .bind(pid)
                    .fetch_optional(&self.pool)
                    .await
                    .ok()
                    .flatten();
            }
        } else if let Some(pname) = proj_name.as_deref() {
            proj_id = sqlx::query_scalar("SELECT id FROM projects WHERE name = $1 LIMIT 1")
                .bind(pname)
                .fetch_optional(&self.pool)
                .await
                .ok()
                .flatten();
        }
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO tasks (id, code, title, description, assignee_name, unit_name, priority, status, due_date, progress, project_id, project_name, created_by, created_at, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,'todo',$8,0,$9,$10,$11,$12,$12)",
        )
        .bind(&id).bind(&code).bind(input.title.trim()).bind(input.description.trim())
        .bind(input.assignee_name.trim()).bind(&unit).bind(&input.priority).bind(&input.due_date)
        .bind(&proj_id).bind(&proj_name).bind(&actor.full_name).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "task.create", "task", &code, json!({ "title": input.title.trim(), "assignee": input.assignee_name.trim() })).await?;
        self.notify_by_full_name(
            input.assignee_name.trim(),
            &format!("Bạn được giao việc mới {code}"),
            &format!("{} · Hạn {} (do {} giao)", input.title.trim(), input.due_date, actor.full_name),
            "task",
            "GvData",
        )
        .await;
        self.recalc_project_rollup(proj_id.as_deref(), proj_name.as_deref()).await;
        Ok(TaskItem {
            id, code, title: input.title.trim().into(), description: input.description.trim().into(),
            assignee_name: input.assignee_name.trim().into(), unit_name: unit, priority: input.priority,
            status: "todo".into(), due_date: input.due_date, progress: 0, project_id: proj_id,
            project_name: proj_name, created_by: actor.full_name.clone(), updated_at: now,
        })
    }

    async fn update_task(&self, id: &str, input: UpdateTaskInput, actor: &User) -> ApiResult<TaskItem> {
        let next_progress = input.progress.map(|p| p.clamp(0, 100));
        let next_status = match (input.status, next_progress) {
            (Some(s), _) => Some(s),
            (None, Some(100)) => Some("done".to_string()),
            _ => None,
        };
        let r = sqlx::query(
            "UPDATE tasks SET
                title = COALESCE($1, title),
                description = COALESCE($2, description),
                assignee_name = COALESCE($3, assignee_name),
                due_date = COALESCE($4, due_date),
                status = COALESCE($5, status),
                progress = COALESCE($6, progress),
                priority = COALESCE($7, priority),
                project_id = COALESCE($8, project_id),
                project_name = COALESCE($9, project_name),
                updated_at = NOW()
             WHERE (id = $10 OR code = $10) AND deleted_at IS NULL
             RETURNING id, code, title, description, assignee_name, unit_name, priority, status, due_date, progress, project_id, project_name, created_by, updated_at",
        )
        .bind(input.title.map(|s| s.trim().to_string()))
        .bind(input.description)
        .bind(input.assignee_name.map(|s| s.trim().to_string()))
        .bind(input.due_date)
        .bind(next_status).bind(next_progress).bind(input.priority)
        .bind(input.project_id).bind(input.project_name)
        .bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy công việc.".into()))?;
        let out = TaskItem {
            id: r.try_get("id")?, code: r.try_get("code")?, title: r.try_get("title")?,
            description: r.try_get("description").unwrap_or_default(),
            assignee_name: r.try_get("assignee_name")?, unit_name: r.try_get("unit_name")?,
            priority: r.try_get("priority")?, status: r.try_get("status")?, due_date: r.try_get("due_date")?,
            progress: r.try_get("progress")?, project_id: r.try_get("project_id").ok().flatten(),
            project_name: r.try_get("project_name")?,
            created_by: r.try_get("created_by")?, updated_at: r.try_get("updated_at")?,
        };
        self.record_audit(actor, "task.update", "task", &out.code, json!({ "status": out.status, "progress": out.progress })).await?;
        self.recalc_project_rollup(out.project_id.as_deref(), out.project_name.as_deref()).await;
        Ok(out)
    }

    async fn delete_task(&self, id: &str, actor: &User) -> ApiResult<()> {
        let r = sqlx::query(
            "UPDATE tasks SET deleted_at = NOW() WHERE (id = $1 OR code = $1) AND deleted_at IS NULL
             RETURNING id, code, title, description, assignee_name, unit_name, priority, status, due_date, progress, project_id, project_name, created_by, updated_at",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy công việc.".into()))?;
        let task = TaskItem {
            id: r.try_get("id")?, code: r.try_get("code")?, title: r.try_get("title")?,
            description: r.try_get("description").unwrap_or_default(),
            assignee_name: r.try_get("assignee_name")?, unit_name: r.try_get("unit_name")?,
            priority: r.try_get("priority")?, status: r.try_get("status")?, due_date: r.try_get("due_date")?,
            progress: r.try_get("progress")?, project_id: r.try_get("project_id").ok().flatten(),
            project_name: r.try_get("project_name")?,
            created_by: r.try_get("created_by")?, updated_at: r.try_get("updated_at")?,
        };
        sqlx::query(
            "INSERT INTO trash_items (id, resource_type, resource_id, title, snapshot, deleted_by)
             VALUES ($1,'task',$2,$3,$4,$5)",
        )
        .bind(format!("tr-{}", Uuid::new_v4().simple())).bind(&task.id)
        .bind(format!("{} · {}", task.code, task.title))
        .bind(serde_json::to_value(&task).unwrap_or_else(|_| json!({})))
        .bind(&actor.full_name)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "task.delete", "task", &task.code, json!({ "title": task.title })).await?;
        self.recalc_project_rollup(task.project_id.as_deref(), task.project_name.as_deref()).await;
        Ok(())
    }

    async fn list_approvals(&self) -> ApiResult<Vec<ApprovalItem>> {
        let rows = sqlx::query(
            "SELECT id, code, kind, title, requester_name, unit_name, status, payload, submitted_at, decided_by, decision_note, decided_at
             FROM approvals ORDER BY submitted_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(ApprovalItem {
                id: r.try_get("id")?, code: r.try_get("code")?, kind: r.try_get("kind")?,
                title: r.try_get("title")?, requester_name: r.try_get("requester_name")?,
                unit_name: r.try_get("unit_name")?, status: r.try_get("status")?,
                payload: r.try_get("payload")?, submitted_at: r.try_get("submitted_at")?,
                decided_by: r.try_get("decided_by")?, decision_note: r.try_get("decision_note")?,
                decided_at: r.try_get("decided_at")?,
            }))
            .collect()
    }

    async fn create_approval(&self, input: CreateApprovalInput, actor: &User) -> ApiResult<ApprovalItem> {
        if input.title.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tiêu đề hồ sơ.".into()));
        }
        let id = format!("ap-{}", Uuid::new_v4().simple());
        let cnt: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM approvals").fetch_one(&self.pool).await?;
        let code = format!("HS-2026-{:03}", cnt + 81);
        let kind = if input.kind.trim().is_empty() { "Đề xuất công việc".to_string() } else { input.kind.trim().to_string() };
        let unit = input.unit_name.unwrap_or_else(|| actor.unit_name.clone());
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO approvals (id, code, kind, title, requester_name, unit_name, status, payload, submitted_at)
             VALUES ($1,$2,$3,$4,$5,$6,'pending',$7,$8)",
        )
        .bind(&id).bind(&code).bind(&kind).bind(input.title.trim())
        .bind(&actor.full_name).bind(&unit).bind(&input.payload).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "approval.submit", "approval", &code, json!({ "kind": kind, "title": input.title.trim() })).await?;
        Ok(ApprovalItem {
            id, code, kind, title: input.title.trim().into(), requester_name: actor.full_name.clone(),
            unit_name: unit, status: "pending".into(), payload: input.payload, submitted_at: now,
            decided_by: None, decision_note: None, decided_at: None,
        })
    }

    async fn decide_approval(&self, id: &str, input: DecideApprovalInput, actor: &User) -> ApiResult<ApprovalItem> {
        let status = match input.decision.as_str() {
            "APPROVE" => "approved",
            "REJECT" => "rejected",
            "RETURN" => "returned",
            _ => return Err(ApiError::BadRequest("Quyết định không hợp lệ.".into())),
        };
        if status != "approved" && input.note.as_deref().unwrap_or("").trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập ý kiến khi trả bổ sung hoặc từ chối.".into()));
        }
        let cur = sqlx::query("SELECT requester_name FROM approvals WHERE id = $1 OR code = $1")
            .bind(id)
            .fetch_optional(&self.pool)
            .await?
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy hồ sơ chờ duyệt.".into()))?;
        let requester: String = cur.try_get("requester_name")?;
        if requester == actor.full_name && !actor.roles.iter().any(|r| r == "admin") {
            return Err(ApiError::Forbidden("Không thể tự phê duyệt hồ sơ do chính mình gửi.".into()));
        }

        let r = sqlx::query(
            "UPDATE approvals SET status = $1, decided_by = $2, decision_note = $3, decided_at = NOW()
             WHERE id = $4 OR code = $4
             RETURNING id, code, kind, title, requester_name, unit_name, status, payload, submitted_at, decided_by, decision_note, decided_at",
        )
        .bind(status).bind(&actor.full_name).bind(&input.note).bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy hồ sơ chờ duyệt.".into()))?;
        let out = ApprovalItem {
            id: r.try_get("id")?, code: r.try_get("code")?, kind: r.try_get("kind")?,
            title: r.try_get("title")?, requester_name: r.try_get("requester_name")?,
            unit_name: r.try_get("unit_name")?, status: r.try_get("status")?,
            payload: r.try_get("payload")?, submitted_at: r.try_get("submitted_at")?,
            decided_by: r.try_get("decided_by")?, decision_note: r.try_get("decision_note")?,
            decided_at: r.try_get("decided_at")?,
        };

        // Real business side effects persisted directly in PostgreSQL
        if status == "approved" {
            let kind_l = out.kind.to_lowercase();
            if kind_l.contains("đề xuất") || kind_l.contains("hồi tố") {
                let is_retro = kind_l.contains("hồi tố");
                let cnt: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM tasks").fetch_one(&self.pool).await?;
                let tcode = format!("CV-2026-{}", cnt + 101);
                let assignee = out.payload.get("assignee_name").and_then(|v| v.as_str()).unwrap_or(&out.requester_name);
                let due = out.payload.get("due_date").and_then(|v| v.as_str()).unwrap_or("2026-12-30");
                let priority = out.payload.get("priority").and_then(|v| v.as_str()).unwrap_or("medium");
                let tstatus = if is_retro { "done" } else { "todo" };
                let prog = if is_retro { 100 } else { 0 };
                sqlx::query(
                    "INSERT INTO tasks (id, code, title, assignee_name, unit_name, priority, status, due_date, progress, created_by)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
                )
                .bind(format!("t-{}", Uuid::new_v4().simple())).bind(&tcode).bind(&out.title)
                .bind(assignee).bind(&out.unit_name).bind(priority).bind(tstatus).bind(due).bind(prog)
                .bind(&actor.full_name)
                .execute(&self.pool)
                .await?;
            } else if kind_l.contains("gia hạn") {
                if let (Some(tcode), Some(new_due)) = (
                    out.payload.get("task_code").and_then(|v| v.as_str()),
                    out.payload.get("new_due_date").and_then(|v| v.as_str()),
                ) {
                    sqlx::query("UPDATE tasks SET due_date = $1, extension_count = extension_count + 1, updated_at = NOW() WHERE code = $2 OR id = $2")
                        .bind(new_due).bind(tcode)
                        .execute(&self.pool)
                        .await?;
                }
            } else if kind_l.contains("hoàn thành") || kind_l.contains("nghiệm thu") {
                if let Some(tcode) = out.payload.get("task_code").and_then(|v| v.as_str()) {
                    if let Ok(Some(trow)) = sqlx::query(
                        "UPDATE tasks SET status = 'done', progress = 100, updated_at = NOW() WHERE code = $1 OR id = $1 RETURNING project_id, project_name",
                    )
                    .bind(tcode)
                    .fetch_optional(&self.pool)
                    .await
                    {
                        let pid: Option<String> = trow.try_get("project_id").ok().flatten();
                        let pname: Option<String> = trow.try_get("project_name").ok().flatten();
                        self.recalc_project_rollup(pid.as_deref(), pname.as_deref()).await;
                    }
                }
            }
        }

        let verb = match status {
            "approved" => "đã được phê duyệt",
            "returned" => "được trả bổ sung",
            _ => "đã bị từ chối",
        };
        self.notify_by_full_name(
            &out.requester_name,
            &format!("Hồ sơ {} {}", out.code, verb),
            &format!("{} (bởi {})", out.title, actor.full_name),
            if status == "approved" { "info" } else { "warning" },
            "GvApprovals",
        )
        .await;
        self.record_audit(actor, &format!("approval.{}", status), "approval", &out.code, json!({ "note": out.decision_note, "kind": out.kind })).await?;
        Ok(out)
    }

    async fn list_projects(&self) -> ApiResult<Vec<ProjectItem>> {
        let rows = sqlx::query(
            "SELECT id, code, name, lead_name, unit_id, unit_name, status, health, start_date, end_date, progress, tasks_done, tasks_total, weekly_trend, created_by, updated_at
             FROM projects ORDER BY updated_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| {
                let trend: Vec<i32> = serde_json::from_value(r.try_get::<Value, _>("weekly_trend")?).unwrap_or_default();
                Ok(ProjectItem {
                    id: r.try_get("id")?, code: r.try_get("code")?, name: r.try_get("name")?,
                    lead_name: r.try_get("lead_name")?, unit_id: r.try_get("unit_id")?, unit_name: r.try_get("unit_name")?,
                    status: r.try_get("status")?, health: r.try_get("health")?, start_date: r.try_get("start_date")?,
                    end_date: r.try_get("end_date")?, progress: r.try_get("progress")?, tasks_done: r.try_get("tasks_done")?,
                    tasks_total: r.try_get("tasks_total")?, weekly_trend: trend, created_by: r.try_get("created_by")?,
                    updated_at: r.try_get("updated_at")?,
                })
            })
            .collect()
    }

    async fn create_project(&self, input: CreateProjectInput, actor: &User) -> ApiResult<ProjectItem> {
        if input.name.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tên dự án.".into()));
        }
        let id = format!("pr-{}", Uuid::new_v4().simple());
        let cnt: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM projects").fetch_one(&self.pool).await?;
        let code = format!("DA-{:02}", cnt + 10);
        let unit_name = input.unit_name.unwrap_or_else(|| actor.unit_name.clone());
        let lead = if input.lead_name.trim().is_empty() { actor.full_name.clone() } else { input.lead_name.trim().into() };
        let total = input.tasks_total.max(1);
        let trend = vec![0, 5, 10];
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO projects (id, code, name, lead_name, unit_id, unit_name, status, health, start_date, end_date, progress, tasks_done, tasks_total, weekly_trend, created_by, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,'in_progress','on_track',$7,$8,0,0,$9,$10,$11,$12)",
        )
        .bind(&id).bind(&code).bind(input.name.trim()).bind(&lead).bind(&actor.unit_id).bind(&unit_name)
        .bind(&input.start_date).bind(&input.end_date).bind(total)
        .bind(serde_json::to_value(&trend).unwrap_or_else(|_| json!([])))
        .bind(&actor.full_name).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "project.create", "project", &code, json!({ "name": input.name.trim() })).await?;
        Ok(ProjectItem {
            id, code, name: input.name.trim().into(), lead_name: lead, unit_id: actor.unit_id.clone(), unit_name,
            status: "in_progress".into(), health: "on_track".into(), start_date: input.start_date, end_date: input.end_date,
            progress: 0, tasks_done: 0, tasks_total: total, weekly_trend: trend, created_by: actor.full_name.clone(), updated_at: now,
        })
    }

    async fn update_project(&self, id: &str, input: UpdateProjectInput, actor: &User) -> ApiResult<ProjectItem> {
        let cur = self.list_projects().await?.into_iter().find(|p| p.id == id || p.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy dự án.".into()))?;
        let mut trend = cur.weekly_trend.clone();
        let next_pr = input.progress.map(|v| v.clamp(0, 100));
        if let Some(v) = next_pr {
            if trend.last().copied() != Some(v) { trend.push(v); }
        }
        sqlx::query(
            "UPDATE projects SET
                name = COALESCE($1, name),
                lead_name = COALESCE($2, lead_name),
                end_date = COALESCE($3, end_date),
                status = COALESCE($4, status),
                health = COALESCE($5, health),
                progress = COALESCE($6, progress),
                tasks_done = COALESCE($7, tasks_done),
                tasks_total = COALESCE($8, tasks_total),
                weekly_trend = $9,
                updated_at = NOW()
             WHERE id = $10",
        )
        .bind(input.name.map(|s| s.trim().to_string()))
        .bind(input.lead_name.map(|s| s.trim().to_string()))
        .bind(input.end_date)
        .bind(input.status).bind(input.health).bind(next_pr).bind(input.tasks_done).bind(input.tasks_total)
        .bind(serde_json::to_value(&trend).unwrap_or_else(|_| json!([]))).bind(&cur.id)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "project.update", "project", &cur.code, json!({ "progress": next_pr })).await?;
        self.list_projects().await?.into_iter().find(|p| p.id == cur.id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy dự án.".into()))
    }

    async fn delete_project(&self, id: &str, actor: &User) -> ApiResult<()> {
        let cur = self.list_projects().await?.into_iter().find(|p| p.id == id || p.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy dự án.".into()))?;
        sqlx::query("DELETE FROM projects WHERE id = $1").bind(&cur.id).execute(&self.pool).await?;
        self.record_audit(actor, "project.delete", "project", &cur.code, json!({ "name": cur.name })).await?;
        Ok(())
    }

    async fn list_documents(&self) -> ApiResult<Vec<DocumentItem>> {
        let rows = sqlx::query(
            "SELECT id, folder, code, title, file_name, mime_type, size_bytes, unit_id, unit_name, linked_task_code, linked_project_code, storage_path, uploaded_by, updated_at
             FROM documents ORDER BY updated_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(DocumentItem {
                id: r.try_get("id")?, folder: r.try_get("folder")?, code: r.try_get("code")?,
                title: r.try_get("title")?, file_name: r.try_get("file_name")?, mime_type: r.try_get("mime_type")?,
                size_bytes: r.try_get("size_bytes")?, unit_id: r.try_get("unit_id")?, unit_name: r.try_get("unit_name")?,
                linked_task_code: r.try_get("linked_task_code")?, linked_project_code: r.try_get("linked_project_code")?,
                storage_path: r.try_get("storage_path").ok().flatten(),
                uploaded_by: r.try_get("uploaded_by")?, updated_at: r.try_get("updated_at")?,
            }))
            .collect()
    }

    async fn get_document(&self, id: &str) -> ApiResult<DocumentItem> {
        self.list_documents()
            .await?
            .into_iter()
            .find(|d| d.id == id || d.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy tài liệu.".into()))
    }

    async fn create_document(
        &self,
        input: CreateDocumentInput,
        storage_path: Option<String>,
        size_bytes: i64,
        actor: &User,
    ) -> ApiResult<DocumentItem> {
        if input.title.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tên tài liệu.".into()));
        }
        let id = format!("doc-{}", Uuid::new_v4().simple());
        let cnt: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM documents").fetch_one(&self.pool).await?;
        let code = format!("TL-2026-{:03}", cnt + 1);
        let folder = if input.folder.trim().is_empty() { "Chung".to_string() } else { input.folder.trim().to_string() };
        let file_name = if input.file_name.trim().is_empty() { "tai_lieu.txt".to_string() } else { input.file_name.trim().to_string() };
        let mime = input.mime_type.unwrap_or_else(|| "application/octet-stream".into());
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO documents (id, folder, code, title, file_name, mime_type, size_bytes, unit_id, unit_name, linked_task_code, linked_project_code, storage_path, uploaded_by, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)",
        )
        .bind(&id).bind(&folder).bind(&code).bind(input.title.trim()).bind(&file_name).bind(&mime).bind(size_bytes)
        .bind(&actor.unit_id).bind(&actor.unit_name).bind(&input.linked_task_code).bind(&input.linked_project_code)
        .bind(&storage_path).bind(&actor.full_name).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "document.create", "document", &code, json!({ "title": input.title.trim(), "size_bytes": size_bytes })).await?;
        Ok(DocumentItem {
            id, folder, code, title: input.title.trim().into(), file_name, mime_type: mime, size_bytes,
            unit_id: actor.unit_id.clone(), unit_name: actor.unit_name.clone(),
            linked_task_code: input.linked_task_code, linked_project_code: input.linked_project_code,
            storage_path, uploaded_by: actor.full_name.clone(), updated_at: now,
        })
    }

    async fn delete_document(&self, id: &str, actor: &User) -> ApiResult<()> {
        let doc = self.list_documents().await?.into_iter().find(|d| d.id == id || d.code == id)
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy tài liệu.".into()))?;
        sqlx::query("DELETE FROM documents WHERE id = $1").bind(&doc.id).execute(&self.pool).await?;
        sqlx::query(
            "INSERT INTO trash_items (id, resource_type, resource_id, title, snapshot, deleted_by)
             VALUES ($1,'document',$2,$3,$4,$5)",
        )
        .bind(format!("tr-{}", Uuid::new_v4().simple())).bind(&doc.id)
        .bind(format!("{} · {}", doc.code, doc.title))
        .bind(serde_json::to_value(&doc).unwrap_or_else(|_| json!({})))
        .bind(&actor.full_name)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "document.delete", "document", &doc.code, json!({})).await?;
        Ok(())
    }

    async fn list_weekly_reports(&self) -> ApiResult<Vec<WeeklyReportItem>> {
        let rows = sqlx::query(
            "SELECT id, week_label, task_code, task_title, author_name, unit_id, unit_name, progress, summary, blockers, status, reviewed_by, submitted_at
             FROM weekly_reports ORDER BY submitted_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(WeeklyReportItem {
                id: r.try_get("id")?, week_label: r.try_get("week_label")?, task_code: r.try_get("task_code")?,
                task_title: r.try_get("task_title")?, author_name: r.try_get("author_name")?,
                unit_id: r.try_get("unit_id")?, unit_name: r.try_get("unit_name")?, progress: r.try_get("progress")?,
                summary: r.try_get("summary")?, blockers: r.try_get("blockers")?, status: r.try_get("status")?,
                reviewed_by: r.try_get("reviewed_by")?, submitted_at: r.try_get("submitted_at")?,
            }))
            .collect()
    }

    async fn create_weekly_report(&self, input: CreateWeeklyReportInput, actor: &User) -> ApiResult<WeeklyReportItem> {
        let id = format!("wr-{}", Uuid::new_v4().simple());
        let prog = input.progress.clamp(0, 100);
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO weekly_reports (id, week_label, task_code, task_title, author_name, unit_id, unit_name, progress, summary, blockers, status, submitted_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'submitted',$11)",
        )
        .bind(&id).bind(&input.week_label).bind(&input.task_code).bind(&input.task_title)
        .bind(&actor.full_name).bind(&actor.unit_id).bind(&actor.unit_name).bind(prog)
        .bind(&input.summary).bind(&input.blockers).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "weekly_report.submit", "weekly_report", &input.task_code, json!({ "progress": prog })).await?;
        Ok(WeeklyReportItem {
            id, week_label: input.week_label, task_code: input.task_code, task_title: input.task_title,
            author_name: actor.full_name.clone(), unit_id: actor.unit_id.clone(), unit_name: actor.unit_name.clone(),
            progress: prog, summary: input.summary, blockers: input.blockers, status: "submitted".into(),
            reviewed_by: None, submitted_at: now,
        })
    }

    async fn review_weekly_report(&self, id: &str, actor: &User) -> ApiResult<WeeklyReportItem> {
        let r = sqlx::query(
            "UPDATE weekly_reports SET status = 'reviewed', reviewed_by = $1 WHERE id = $2
             RETURNING id, week_label, task_code, task_title, author_name, unit_id, unit_name, progress, summary, blockers, status, reviewed_by, submitted_at",
        )
        .bind(&actor.full_name).bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy báo cáo tuần.".into()))?;
        self.record_audit(actor, "weekly_report.review", "weekly_report", id, json!({})).await?;
        Ok(WeeklyReportItem {
            id: r.try_get("id")?, week_label: r.try_get("week_label")?, task_code: r.try_get("task_code")?,
            task_title: r.try_get("task_title")?, author_name: r.try_get("author_name")?,
            unit_id: r.try_get("unit_id")?, unit_name: r.try_get("unit_name")?, progress: r.try_get("progress")?,
            summary: r.try_get("summary")?, blockers: r.try_get("blockers")?, status: r.try_get("status")?,
            reviewed_by: r.try_get("reviewed_by")?, submitted_at: r.try_get("submitted_at")?,
        })
    }

    async fn list_k_scores(&self) -> ApiResult<Vec<KScoreItem>> {
        let rows = sqlx::query(
            "SELECT id, period, employee_name, unit_id, unit_name, tasks_completed, on_time_rate, score, grade, status, approved_by, updated_at
             FROM k_scores ORDER BY score DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(KScoreItem {
                id: r.try_get("id")?, period: r.try_get("period")?, employee_name: r.try_get("employee_name")?,
                unit_id: r.try_get("unit_id")?, unit_name: r.try_get("unit_name")?,
                tasks_completed: r.try_get("tasks_completed")?, on_time_rate: r.try_get("on_time_rate")?,
                score: r.try_get("score")?, grade: r.try_get("grade")?, status: r.try_get("status")?,
                approved_by: r.try_get("approved_by")?, updated_at: r.try_get("updated_at")?,
            }))
            .collect()
    }

    async fn update_k_score(&self, id: &str, input: UpdateKScoreInput, actor: &User) -> ApiResult<KScoreItem> {
        let grade = input.score.map(|sc| if sc >= 1.1 { "A+" } else if sc >= 1.0 { "A" } else if sc >= 0.85 { "B" } else { "C" }.to_string());
        let approver = if input.status.as_deref() == Some("approved") { Some(actor.full_name.clone()) } else { None };
        let r = sqlx::query(
            "UPDATE k_scores SET score = COALESCE($1, score), grade = COALESCE($2, grade), status = COALESCE($3, status),
             approved_by = COALESCE($4, approved_by), updated_at = NOW() WHERE id = $5
             RETURNING id, period, employee_name, unit_id, unit_name, tasks_completed, on_time_rate, score, grade, status, approved_by, updated_at",
        )
        .bind(input.score).bind(grade).bind(input.status).bind(approver).bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy hồ sơ điểm K.".into()))?;
        self.record_audit(actor, "k_score.update", "k_score", id, json!({})).await?;
        Ok(KScoreItem {
            id: r.try_get("id")?, period: r.try_get("period")?, employee_name: r.try_get("employee_name")?,
            unit_id: r.try_get("unit_id")?, unit_name: r.try_get("unit_name")?,
            tasks_completed: r.try_get("tasks_completed")?, on_time_rate: r.try_get("on_time_rate")?,
            score: r.try_get("score")?, grade: r.try_get("grade")?, status: r.try_get("status")?,
            approved_by: r.try_get("approved_by")?, updated_at: r.try_get("updated_at")?,
        })
    }

    async fn list_knl_evaluations(&self) -> ApiResult<Vec<KnlEvaluationItem>> {
        let rows = sqlx::query(
            "SELECT id, period, employee_name, unit_id, unit_name, level_code, pi_index, self_score, manager_score, status, updated_at
             FROM knl_evaluations ORDER BY employee_name",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(KnlEvaluationItem {
                id: r.try_get("id")?, period: r.try_get("period")?, employee_name: r.try_get("employee_name")?,
                unit_id: r.try_get("unit_id")?, unit_name: r.try_get("unit_name")?, level_code: r.try_get("level_code")?,
                pi_index: r.try_get("pi_index")?, self_score: r.try_get("self_score")?,
                manager_score: r.try_get("manager_score")?, status: r.try_get("status")?,
                updated_at: r.try_get("updated_at")?,
            }))
            .collect()
    }

    async fn update_knl_evaluation(&self, id: &str, input: UpdateKnlInput, actor: &User) -> ApiResult<KnlEvaluationItem> {
        let r = sqlx::query(
            "UPDATE knl_evaluations SET manager_score = COALESCE($1, manager_score), level_code = COALESCE($2, level_code),
             status = COALESCE($3, status), updated_at = NOW() WHERE id = $4
             RETURNING id, period, employee_name, unit_id, unit_name, level_code, pi_index, self_score, manager_score, status, updated_at",
        )
        .bind(input.manager_score).bind(input.level_code).bind(input.status).bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy phiếu KNL.".into()))?;
        self.record_audit(actor, "knl.update", "knl", id, json!({})).await?;
        Ok(KnlEvaluationItem {
            id: r.try_get("id")?, period: r.try_get("period")?, employee_name: r.try_get("employee_name")?,
            unit_id: r.try_get("unit_id")?, unit_name: r.try_get("unit_name")?, level_code: r.try_get("level_code")?,
            pi_index: r.try_get("pi_index")?, self_score: r.try_get("self_score")?,
            manager_score: r.try_get("manager_score")?, status: r.try_get("status")?,
            updated_at: r.try_get("updated_at")?,
        })
    }

    async fn list_automations(&self) -> ApiResult<Vec<AutomationItem>> {
        let rows = sqlx::query(
            "SELECT id, name, trigger_kind, schedule_cron, action_kind, unit_id, enabled, last_run_at, last_status, run_count, error_count, created_by, updated_at
             FROM automations ORDER BY updated_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(AutomationItem {
                id: r.try_get("id")?, name: r.try_get("name")?, trigger_kind: r.try_get("trigger_kind")?,
                schedule_cron: r.try_get("schedule_cron")?, action_kind: r.try_get("action_kind")?,
                unit_id: r.try_get("unit_id")?, enabled: r.try_get("enabled")?, last_run_at: r.try_get("last_run_at")?,
                last_status: r.try_get("last_status")?, run_count: r.try_get("run_count")?,
                error_count: r.try_get("error_count")?, created_by: r.try_get("created_by")?,
                updated_at: r.try_get("updated_at")?,
            }))
            .collect()
    }

    async fn create_automation(&self, input: CreateAutomationInput, actor: &User) -> ApiResult<AutomationItem> {
        let id = format!("au-{}", Uuid::new_v4().simple());
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO automations (id, name, trigger_kind, schedule_cron, action_kind, unit_id, enabled, last_status, run_count, error_count, created_by, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,TRUE,'Chưa chạy',0,0,$7,$8)",
        )
        .bind(&id).bind(input.name.trim()).bind(&input.trigger_kind).bind(&input.schedule_cron)
        .bind(&input.action_kind).bind(&actor.unit_id).bind(&actor.full_name).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "automation.create", "automation", &id, json!({ "name": input.name.trim() })).await?;
        Ok(AutomationItem {
            id, name: input.name.trim().into(), trigger_kind: input.trigger_kind, schedule_cron: input.schedule_cron,
            action_kind: input.action_kind, unit_id: actor.unit_id.clone(), enabled: true, last_run_at: None,
            last_status: "Chưa chạy".into(), run_count: 0, error_count: 0, created_by: actor.full_name.clone(), updated_at: now,
        })
    }

    async fn toggle_automation(&self, id: &str, enabled: bool, actor: &User) -> ApiResult<AutomationItem> {
        let r = sqlx::query(
            "UPDATE automations SET enabled = $1, updated_at = NOW() WHERE id = $2
             RETURNING id, name, trigger_kind, schedule_cron, action_kind, unit_id, enabled, last_run_at, last_status, run_count, error_count, created_by, updated_at",
        )
        .bind(enabled).bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy luồng tự động hóa.".into()))?;
        self.record_audit(actor, "automation.toggle", "automation", id, json!({ "enabled": enabled })).await?;
        Ok(AutomationItem {
            id: r.try_get("id")?, name: r.try_get("name")?, trigger_kind: r.try_get("trigger_kind")?,
            schedule_cron: r.try_get("schedule_cron")?, action_kind: r.try_get("action_kind")?,
            unit_id: r.try_get("unit_id")?, enabled: r.try_get("enabled")?, last_run_at: r.try_get("last_run_at")?,
            last_status: r.try_get("last_status")?, run_count: r.try_get("run_count")?,
            error_count: r.try_get("error_count")?, created_by: r.try_get("created_by")?,
            updated_at: r.try_get("updated_at")?,
        })
    }

    async fn run_automation(&self, id: &str, actor: &User) -> ApiResult<AutomationItem> {
        let cutoff = (Utc::now() + Duration::days(2)).format("%Y-%m-%d").to_string();
        let overdue_rows = sqlx::query(
            "SELECT code, title, assignee_name, due_date FROM tasks WHERE deleted_at IS NULL AND status != 'done' AND due_date <= $1",
        )
        .bind(&cutoff)
        .fetch_all(&self.pool)
        .await?;
        let mut notified = 0usize;
        for row in &overdue_rows {
            let tcode: String = row.try_get("code")?;
            let title: String = row.try_get("title")?;
            let assignee: String = row.try_get("assignee_name")?;
            let due: String = row.try_get("due_date")?;
            self.notify_by_full_name(
                &assignee,
                &format!("Nhắc hạn công việc {tcode}"),
                &format!("{title} · Hạn {due}"),
                "warning",
                "GvData",
            )
            .await;
            notified += 1;
        }
        // Also notify actor so manual run has immediate visible notification feedback
        let summary = format!("Đã quét {} việc sắp/quá hạn · gửi {} thông báo", overdue_rows.len(), notified);
        let _ = self
            .create_notification(&actor.id, "Thực thi tự động hóa thành công", &summary, "info", "Automations")
            .await;

        let r = sqlx::query(
            "UPDATE automations SET run_count = run_count + 1, last_run_at = NOW(), last_status = $1, updated_at = NOW()
             WHERE id = $2
             RETURNING id, name, trigger_kind, schedule_cron, action_kind, unit_id, enabled, last_run_at, last_status, run_count, error_count, created_by, updated_at",
        )
        .bind(&summary)
        .bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy luồng tự động hóa.".into()))?;
        self.record_audit(actor, "automation.run", "automation", id, json!({ "overdue_found": overdue_rows.len(), "notified": notified })).await?;
        Ok(AutomationItem {
            id: r.try_get("id")?, name: r.try_get("name")?, trigger_kind: r.try_get("trigger_kind")?,
            schedule_cron: r.try_get("schedule_cron")?, action_kind: r.try_get("action_kind")?,
            unit_id: r.try_get("unit_id")?, enabled: r.try_get("enabled")?, last_run_at: r.try_get("last_run_at")?,
            last_status: r.try_get("last_status")?, run_count: r.try_get("run_count")?,
            error_count: r.try_get("error_count")?, created_by: r.try_get("created_by")?,
            updated_at: r.try_get("updated_at")?,
        })
    }

    async fn run_scheduled_automations(&self) -> ApiResult<usize> {
        let cutoff = (Utc::now() + Duration::days(2)).format("%Y-%m-%d").to_string();
        let overdue_cnt: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM tasks WHERE deleted_at IS NULL AND status != 'done' AND due_date <= $1",
        )
        .bind(&cutoff)
        .fetch_one(&self.pool)
        .await
        .unwrap_or(0);
        let status_txt = format!("Tự động quét: {overdue_cnt} việc sắp/quá hạn");
        let res = sqlx::query(
            "UPDATE automations SET run_count = run_count + 1, last_run_at = NOW(), last_status = $1, updated_at = NOW()
             WHERE enabled = TRUE AND trigger_kind = 'schedule'",
        )
        .bind(&status_txt)
        .execute(&self.pool)
        .await?;
        Ok(res.rows_affected() as usize)
    }

    async fn list_trash(&self) -> ApiResult<Vec<TrashItem>> {
        let rows = sqlx::query("SELECT id, resource_type, resource_id, title, snapshot, deleted_by, deleted_at FROM trash_items ORDER BY deleted_at DESC")
            .fetch_all(&self.pool)
            .await?;
        rows.into_iter()
            .map(|r| Ok(TrashItem {
                id: r.try_get("id")?, resource_type: r.try_get("resource_type")?, resource_id: r.try_get("resource_id")?,
                title: r.try_get("title")?, snapshot: r.try_get("snapshot")?,
                deleted_by: r.try_get("deleted_by")?, deleted_at: r.try_get("deleted_at")?,
            }))
            .collect()
    }

    async fn restore_trash(&self, id: &str, actor: &User) -> ApiResult<()> {
        let r = sqlx::query("DELETE FROM trash_items WHERE id = $1 RETURNING resource_type, resource_id, title, snapshot")
            .bind(id)
            .fetch_optional(&self.pool)
            .await?
            .ok_or_else(|| ApiError::NotFound("Không tìm thấy mục trong thùng rác.".into()))?;
        let rtype: String = r.try_get("resource_type")?;
        let rid: String = r.try_get("resource_id")?;
        let title: String = r.try_get("title")?;
        let snap: Value = r.try_get("snapshot")?;
        if rtype == "task" {
            sqlx::query("UPDATE tasks SET deleted_at = NULL, updated_at = NOW() WHERE id = $1")
                .bind(&rid)
                .execute(&self.pool)
                .await?;
        } else if rtype == "document" {
            if let Ok(d) = serde_json::from_value::<DocumentItem>(snap) {
                sqlx::query(
                    "INSERT INTO documents (id, folder, code, title, file_name, mime_type, size_bytes, unit_id, unit_name, linked_task_code, linked_project_code, uploaded_by, updated_at)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW()) ON CONFLICT DO NOTHING",
                )
                .bind(&d.id).bind(&d.folder).bind(&d.code).bind(&d.title).bind(&d.file_name).bind(&d.mime_type)
                .bind(d.size_bytes).bind(&d.unit_id).bind(&d.unit_name).bind(&d.linked_task_code)
                .bind(&d.linked_project_code).bind(&d.uploaded_by)
                .execute(&self.pool)
                .await?;
            }
        }
        self.record_audit(actor, "trash.restore", &rtype, &rid, json!({ "title": title })).await?;
        Ok(())
    }

    async fn list_webhooks(&self) -> ApiResult<Vec<WebhookEndpoint>> {
        let rows = sqlx::query("SELECT id, name, target_url, events, enabled, last_status, updated_at FROM webhooks ORDER BY updated_at DESC")
            .fetch_all(&self.pool)
            .await?;
        rows.into_iter()
            .map(|r| {
                let events: Vec<String> = serde_json::from_value(r.try_get::<Value, _>("events")?).unwrap_or_default();
                Ok(WebhookEndpoint {
                    id: r.try_get("id")?, name: r.try_get("name")?, target_url: r.try_get("target_url")?,
                    events, enabled: r.try_get("enabled")?, last_status: r.try_get("last_status")?,
                    updated_at: r.try_get("updated_at")?,
                })
            })
            .collect()
    }

    async fn create_webhook(&self, input: CreateWebhookInput, actor: &User) -> ApiResult<WebhookEndpoint> {
        if input.name.trim().is_empty() || input.target_url.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập tên và URL đích cho webhook.".into()));
        }
        let id = format!("wh-{}", Uuid::new_v4().simple());
        let events = if input.events.is_empty() { vec!["task.created".into()] } else { input.events };
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO webhooks (id, name, target_url, events, enabled, last_status, created_by, updated_at)
             VALUES ($1,$2,$3,$4,TRUE,'Chưa gọi',$5,$6)",
        )
        .bind(&id).bind(input.name.trim()).bind(input.target_url.trim())
        .bind(serde_json::to_value(&events).unwrap_or_else(|_| json!([])))
        .bind(&actor.full_name).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "webhook.create", "webhook", &id, json!({ "name": input.name.trim() })).await?;
        Ok(WebhookEndpoint {
            id, name: input.name.trim().into(), target_url: input.target_url.trim().into(),
            events, enabled: true, last_status: "Chưa gọi".into(), updated_at: now,
        })
    }

    async fn toggle_webhook(&self, id: &str, enabled: bool, actor: &User) -> ApiResult<WebhookEndpoint> {
        let r = sqlx::query(
            "UPDATE webhooks SET enabled = $1, updated_at = NOW() WHERE id = $2
             RETURNING id, name, target_url, events, enabled, last_status, updated_at",
        )
        .bind(enabled).bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy webhook.".into()))?;
        self.record_audit(actor, if enabled { "webhook.enable" } else { "webhook.disable" }, "webhook", id, json!({ "enabled": enabled })).await?;
        let events: Vec<String> = serde_json::from_value(r.try_get::<Value, _>("events")?).unwrap_or_default();
        Ok(WebhookEndpoint {
            id: r.try_get("id")?, name: r.try_get("name")?, target_url: r.try_get("target_url")?,
            events, enabled: r.try_get("enabled")?, last_status: r.try_get("last_status")?,
            updated_at: r.try_get("updated_at")?,
        })
    }

    async fn delete_webhook(&self, id: &str, actor: &User) -> ApiResult<()> {
        let res = sqlx::query("DELETE FROM webhooks WHERE id = $1").bind(id).execute(&self.pool).await?;
        if res.rows_affected() == 0 {
            return Err(ApiError::NotFound("Không tìm thấy webhook.".into()));
        }
        self.record_audit(actor, "webhook.delete", "webhook", id, json!({})).await?;
        Ok(())
    }

    async fn record_webhook_delivery(&self, delivery: WebhookDelivery) -> ApiResult<()> {
        let status_label = match delivery.status_code {
            Some(c) if delivery.success => format!("{c} OK"),
            Some(c) => format!("HTTP {c}"),
            None => "Lỗi kết nối".into(),
        };
        sqlx::query("UPDATE webhooks SET last_status = $1, updated_at = NOW() WHERE id = $2")
            .bind(&status_label).bind(&delivery.webhook_id)
            .execute(&self.pool)
            .await?;
        sqlx::query(
            "INSERT INTO webhook_deliveries (id, webhook_id, event_name, status_code, success, response_excerpt, attempted_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7)",
        )
        .bind(&delivery.id).bind(&delivery.webhook_id).bind(&delivery.event_name)
        .bind(delivery.status_code).bind(delivery.success).bind(&delivery.response_excerpt)
        .bind(delivery.attempted_at)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn list_webhook_deliveries(&self, webhook_id: &str) -> ApiResult<Vec<WebhookDelivery>> {
        let rows = sqlx::query(
            "SELECT id, webhook_id, event_name, status_code, success, response_excerpt, attempted_at
             FROM webhook_deliveries WHERE webhook_id = $1 ORDER BY attempted_at DESC LIMIT 20",
        )
        .bind(webhook_id)
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(WebhookDelivery {
                id: r.try_get("id")?, webhook_id: r.try_get("webhook_id")?, event_name: r.try_get("event_name")?,
                status_code: r.try_get("status_code")?, success: r.try_get("success")?,
                response_excerpt: r.try_get("response_excerpt")?, attempted_at: r.try_get("attempted_at")?,
            }))
            .collect()
    }

    async fn get_menu(&self) -> ApiResult<Vec<MenuGroup>> {
        let row = sqlx::query("SELECT groups FROM menu_configs WHERE id = 'default'")
            .fetch_optional(&self.pool)
            .await?;
        if let Some(r) = row {
            Ok(serde_json::from_value(r.try_get::<Value, _>("groups")?).unwrap_or_else(|_| default_menu()))
        } else {
            Ok(default_menu())
        }
    }

    async fn save_menu(&self, groups: Vec<MenuGroup>, actor: &User) -> ApiResult<Vec<MenuGroup>> {
        let val = serde_json::to_value(&groups).unwrap_or_else(|_| json!([]));
        sqlx::query(
            "INSERT INTO menu_configs (id, groups, updated_by, updated_at) VALUES ('default', $1, $2, NOW())
             ON CONFLICT (id) DO UPDATE SET groups = EXCLUDED.groups, updated_by = EXCLUDED.updated_by, updated_at = NOW()",
        )
        .bind(val).bind(&actor.full_name)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "menu.update", "menu", "default", json!({ "group_count": groups.len() })).await?;
        Ok(groups)
    }

    async fn list_audit(&self, limit: usize) -> ApiResult<Vec<AuditEvent>> {
        let rows = sqlx::query(
            "SELECT id, actor_id, actor_name, action, resource_type, resource_id, detail, created_at
             FROM audit_events ORDER BY created_at DESC LIMIT $1",
        )
        .bind(limit as i64)
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(AuditEvent {
                id: r.try_get("id")?, actor_id: r.try_get("actor_id")?, actor_name: r.try_get("actor_name")?,
                action: r.try_get("action")?, resource_type: r.try_get("resource_type")?,
                resource_id: r.try_get("resource_id")?, detail: r.try_get("detail")?,
                created_at: r.try_get("created_at")?,
            }))
            .collect()
    }

    async fn record_audit(&self, actor: &User, action: &str, resource_type: &str, resource_id: &str, detail: Value) -> ApiResult<()> {
        sqlx::query(
            "INSERT INTO audit_events (id, actor_id, actor_name, action, resource_type, resource_id, detail)
             VALUES ($1,$2,$3,$4,$5,$6,$7)",
        )
        .bind(Uuid::new_v4().to_string()).bind(&actor.id).bind(&actor.full_name)
        .bind(action).bind(resource_type).bind(resource_id).bind(detail)
        .execute(&self.pool)
        .await?;
        Ok(())
    }

    async fn search(&self, query: &str) -> ApiResult<Vec<SearchHit>> {
        let raw_q = query.trim().to_lowercase();
        if raw_q.is_empty() { return Ok(vec![]); }
        let q = format!("%{raw_q}%");
        let mut hits = Vec::new();
        for p in self.list_packs().await? {
            if p.name.to_lowercase().contains(&raw_q) || p.code.contains(&raw_q) {
                hits.push(SearchHit {
                    kind: "pack".into(), id: p.code, title: p.name,
                    subtitle: format!("{} · v{}", p.category, p.version), screen: "FeatureStore".into(),
                });
            }
        }
        let tasks = sqlx::query("SELECT id, code, title, assignee_name, due_date FROM tasks WHERE deleted_at IS NULL AND (LOWER(title) LIKE $1 OR LOWER(code) LIKE $1) LIMIT 10")
            .bind(&q).fetch_all(&self.pool).await?;
        for t in tasks {
            hits.push(SearchHit {
                kind: "task".into(),
                id: t.try_get("id")?,
                title: format!("{} · {}", t.try_get::<String, _>("code")?, t.try_get::<String, _>("title")?),
                subtitle: format!("{} · Hạn {}", t.try_get::<String, _>("assignee_name")?, t.try_get::<String, _>("due_date")?),
                screen: "GvData".into(),
            });
        }
        let docs = sqlx::query("SELECT id, code, title, folder FROM documents WHERE LOWER(title) LIKE $1 OR LOWER(code) LIKE $1 LIMIT 8")
            .bind(&q).fetch_all(&self.pool).await?;
        for d in docs {
            hits.push(SearchHit {
                kind: "document".into(),
                id: d.try_get("id")?,
                title: format!("{} · {}", d.try_get::<String, _>("code")?, d.try_get::<String, _>("title")?),
                subtitle: format!("Thư mục {}", d.try_get::<String, _>("folder")?),
                screen: "GvDocuments".into(),
            });
        }
        Ok(hits)
    }

    async fn list_task_comments(&self, task_id: &str) -> ApiResult<Vec<TaskComment>> {
        let rows = sqlx::query(
            "SELECT id, task_id, author_id, author_name, body, created_at FROM task_comments WHERE task_id = $1 ORDER BY created_at ASC",
        )
        .bind(task_id)
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(TaskComment {
                id: r.try_get("id")?, task_id: r.try_get("task_id")?, author_id: r.try_get("author_id")?,
                author_name: r.try_get("author_name")?, body: r.try_get("body")?, created_at: r.try_get("created_at")?,
            }))
            .collect()
    }

    async fn add_task_comment(&self, task_id: &str, input: CreateCommentInput, actor: &User) -> ApiResult<TaskComment> {
        if input.body.trim().is_empty() {
            return Err(ApiError::BadRequest("Nội dung bình luận không được trống.".into()));
        }
        let id = format!("cm-{}", Uuid::new_v4().simple());
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO task_comments (id, task_id, author_id, author_name, body, created_at) VALUES ($1,$2,$3,$4,$5,$6)",
        )
        .bind(&id).bind(task_id).bind(&actor.id).bind(&actor.full_name).bind(input.body.trim()).bind(now)
        .execute(&self.pool)
        .await?;
        if let Ok(Some(trow)) = sqlx::query("SELECT code, assignee_name FROM tasks WHERE id = $1 LIMIT 1")
            .bind(task_id).fetch_optional(&self.pool).await
        {
            let tcode: String = trow.try_get("code").unwrap_or_default();
            let assignee: String = trow.try_get("assignee_name").unwrap_or_default();
            if assignee != actor.full_name {
                self.notify_by_full_name(
                    &assignee,
                    &format!("Bình luận mới tại {tcode}"),
                    &format!("{}: {}", actor.full_name, input.body.trim()),
                    "info",
                    "GvData",
                )
                .await;
            }
        }
        Ok(TaskComment {
            id, task_id: task_id.into(), author_id: actor.id.clone(), author_name: actor.full_name.clone(),
            body: input.body.trim().into(), created_at: now,
        })
    }

    async fn list_task_checklists(&self, task_id: &str) -> ApiResult<Vec<TaskChecklistItem>> {
        let rows = sqlx::query(
            "SELECT id, task_id, title, done, position FROM task_checklists WHERE task_id = $1 ORDER BY position ASC, created_at ASC",
        )
        .bind(task_id)
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(TaskChecklistItem {
                id: r.try_get("id")?, task_id: r.try_get("task_id")?, title: r.try_get("title")?,
                done: r.try_get("done")?, position: r.try_get("position")?,
            }))
            .collect()
    }

    async fn add_task_checklist(&self, task_id: &str, input: CreateChecklistInput, _actor: &User) -> ApiResult<TaskChecklistItem> {
        if input.title.trim().is_empty() {
            return Err(ApiError::BadRequest("Cần nhập nội dung đầu mục checklist.".into()));
        }
        let pos: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM task_checklists WHERE task_id = $1")
            .bind(task_id).fetch_one(&self.pool).await?;
        let id = format!("ck-{}", Uuid::new_v4().simple());
        sqlx::query("INSERT INTO task_checklists (id, task_id, title, done, position) VALUES ($1,$2,$3,FALSE,$4)")
            .bind(&id).bind(task_id).bind(input.title.trim()).bind(pos as i32)
            .execute(&self.pool)
            .await?;
        Ok(TaskChecklistItem {
            id, task_id: task_id.into(), title: input.title.trim().into(), done: false, position: pos as i32,
        })
    }

    async fn toggle_task_checklist(&self, task_id: &str, item_id: &str, done: bool, _actor: &User) -> ApiResult<TaskChecklistItem> {
        let r = sqlx::query(
            "UPDATE task_checklists SET done = $1 WHERE id = $2 AND task_id = $3
             RETURNING id, task_id, title, done, position",
        )
        .bind(done).bind(item_id).bind(task_id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy mục checklist.".into()))?;
        let stats = sqlx::query(
            "SELECT COUNT(*)::INT AS total, COUNT(*) FILTER (WHERE done = TRUE)::INT AS done_cnt FROM task_checklists WHERE task_id = $1",
        )
        .bind(task_id)
        .fetch_one(&self.pool)
        .await?;
        let total: i32 = stats.try_get("total")?;
        let done_cnt: i32 = stats.try_get("done_cnt")?;
        if let Some(pct) = (done_cnt * 100).checked_div(total) {
            if let Ok(Some(trow)) = sqlx::query(
                "UPDATE tasks SET progress = $1, status = CASE WHEN $1 = 100 THEN 'done' WHEN status = 'todo' AND $1 > 0 THEN 'in_progress' ELSE status END, updated_at = NOW()
                 WHERE id = $2 RETURNING project_id, project_name",
            )
            .bind(pct).bind(task_id)
            .fetch_optional(&self.pool)
            .await
            {
                let pid: Option<String> = trow.try_get("project_id").ok().flatten();
                let pname: Option<String> = trow.try_get("project_name").ok().flatten();
                self.recalc_project_rollup(pid.as_deref(), pname.as_deref()).await;
            }
        }
        Ok(TaskChecklistItem {
            id: r.try_get("id")?, task_id: r.try_get("task_id")?, title: r.try_get("title")?,
            done: r.try_get("done")?, position: r.try_get("position")?,
        })
    }

    async fn delete_task_checklist(&self, task_id: &str, item_id: &str, _actor: &User) -> ApiResult<()> {
        sqlx::query("DELETE FROM task_checklists WHERE id = $1 AND task_id = $2")
            .bind(item_id).bind(task_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn list_notifications(&self, user_id: &str) -> ApiResult<Vec<NotificationItem>> {
        let rows = sqlx::query(
            "SELECT id, user_id, title, body, kind, link_screen, is_read, created_at
             FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50",
        )
        .bind(user_id)
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(NotificationItem {
                id: r.try_get("id")?, user_id: r.try_get("user_id")?, title: r.try_get("title")?,
                body: r.try_get("body")?, kind: r.try_get("kind")?, link_screen: r.try_get("link_screen")?,
                is_read: r.try_get("is_read")?, created_at: r.try_get("created_at")?,
            }))
            .collect()
    }

    async fn create_notification(&self, user_id: &str, title: &str, body: &str, kind: &str, link_screen: &str) -> ApiResult<NotificationItem> {
        let id = format!("ntf-{}", Uuid::new_v4().simple());
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO notifications (id, user_id, title, body, kind, link_screen, is_read, created_at)
             VALUES ($1,$2,$3,$4,$5,$6,FALSE,$7)",
        )
        .bind(&id).bind(user_id).bind(title).bind(body).bind(kind).bind(link_screen).bind(now)
        .execute(&self.pool)
        .await?;
        Ok(NotificationItem {
            id, user_id: user_id.into(), title: title.into(), body: body.into(),
            kind: kind.into(), link_screen: link_screen.into(), is_read: false, created_at: now,
        })
    }

    async fn mark_notification_read(&self, user_id: &str, id: &str) -> ApiResult<()> {
        sqlx::query("UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2")
            .bind(id).bind(user_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn mark_all_notifications_read(&self, user_id: &str) -> ApiResult<()> {
        sqlx::query("UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE")
            .bind(user_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    async fn list_leave_requests(&self) -> ApiResult<Vec<LeaveRequestItem>> {
        let rows = sqlx::query(
            "SELECT id, code, employee_id, employee_name, unit_name, leave_type, start_date, end_date, days, reason, status, reviewed_by, decision_note, created_at
             FROM leave_requests ORDER BY created_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(LeaveRequestItem {
                id: r.try_get("id")?, code: r.try_get("code")?, employee_id: r.try_get("employee_id")?,
                employee_name: r.try_get("employee_name")?, unit_name: r.try_get("unit_name")?,
                leave_type: r.try_get("leave_type")?, start_date: r.try_get("start_date")?,
                end_date: r.try_get("end_date")?, days: r.try_get("days")?, reason: r.try_get("reason")?,
                status: r.try_get("status")?, reviewed_by: r.try_get("reviewed_by")?,
                decision_note: r.try_get("decision_note")?, created_at: r.try_get("created_at")?,
            }))
            .collect()
    }

    async fn create_leave_request(&self, input: CreateLeaveRequestInput, actor: &User) -> ApiResult<LeaveRequestItem> {
        let id = format!("lv-{}", Uuid::new_v4().simple());
        let cnt: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM leave_requests").fetch_one(&self.pool).await?;
        let code = format!("NP-2026-{:03}", cnt + 1);
        let days = input.days.max(0.5);
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO leave_requests (id, code, employee_id, employee_name, unit_name, leave_type, start_date, end_date, days, reason, status, created_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending',$11)",
        )
        .bind(&id).bind(&code).bind(&actor.id).bind(&actor.full_name).bind(&actor.unit_name)
        .bind(&input.leave_type).bind(&input.start_date).bind(&input.end_date).bind(days)
        .bind(&input.reason).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "leave.create", "leave", &code, json!({ "days": days })).await?;
        Ok(LeaveRequestItem {
            id, code, employee_id: actor.id.clone(), employee_name: actor.full_name.clone(),
            unit_name: actor.unit_name.clone(), leave_type: input.leave_type, start_date: input.start_date,
            end_date: input.end_date, days, reason: input.reason, status: "pending".into(),
            reviewed_by: None, decision_note: None, created_at: now,
        })
    }

    async fn decide_leave_request(&self, id: &str, input: DecideLeaveInput, actor: &User) -> ApiResult<LeaveRequestItem> {
        let st = match input.decision.as_str() {
            "APPROVE" => "approved",
            "REJECT" => "rejected",
            _ => return Err(ApiError::BadRequest("Quyết định phải là APPROVE hoặc REJECT.".into())),
        };
        let r = sqlx::query(
            "UPDATE leave_requests SET status = $1, reviewed_by = $2, decision_note = $3 WHERE id = $4 OR code = $4
             RETURNING id, code, employee_id, employee_name, unit_name, leave_type, start_date, end_date, days, reason, status, reviewed_by, decision_note, created_at",
        )
        .bind(st).bind(&actor.full_name).bind(&input.note).bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy đơn nghỉ phép.".into()))?;
        let out = LeaveRequestItem {
            id: r.try_get("id")?, code: r.try_get("code")?, employee_id: r.try_get("employee_id")?,
            employee_name: r.try_get("employee_name")?, unit_name: r.try_get("unit_name")?,
            leave_type: r.try_get("leave_type")?, start_date: r.try_get("start_date")?,
            end_date: r.try_get("end_date")?, days: r.try_get("days")?, reason: r.try_get("reason")?,
            status: r.try_get("status")?, reviewed_by: r.try_get("reviewed_by")?,
            decision_note: r.try_get("decision_note")?, created_at: r.try_get("created_at")?,
        };
        let _ = self
            .create_notification(
                &out.employee_id,
                &format!("Đơn nghỉ phép {} đã {}", out.code, if st == "approved" { "được duyệt" } else { "bị từ chối" }),
                &format!("Người duyệt: {}", actor.full_name),
                if st == "approved" { "info" } else { "warning" },
                "LeaveRequests",
            )
            .await;
        self.record_audit(actor, "leave.decide", "leave", &out.code, json!({ "status": st })).await?;
        Ok(out)
    }

    async fn list_room_bookings(&self) -> ApiResult<Vec<RoomBookingItem>> {
        let rows = sqlx::query(
            "SELECT id, code, room_name, title, booked_by_id, booked_by_name, unit_name, booking_date, start_time, end_time, attendees, status, created_at
             FROM room_bookings ORDER BY booking_date DESC, start_time ASC",
        )
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| Ok(RoomBookingItem {
                id: r.try_get("id")?, code: r.try_get("code")?, room_name: r.try_get("room_name")?,
                title: r.try_get("title")?, booked_by_id: r.try_get("booked_by_id")?,
                booked_by_name: r.try_get("booked_by_name")?, unit_name: r.try_get("unit_name")?,
                booking_date: r.try_get("booking_date")?, start_time: r.try_get("start_time")?,
                end_time: r.try_get("end_time")?, attendees: r.try_get("attendees")?,
                status: r.try_get("status")?, created_at: r.try_get("created_at")?,
            }))
            .collect()
    }

    async fn create_room_booking(&self, input: CreateRoomBookingInput, actor: &User) -> ApiResult<RoomBookingItem> {
        if input.start_time >= input.end_time {
            return Err(ApiError::BadRequest("Giờ kết thúc phải sau giờ bắt đầu.".into()));
        }
        let conflict: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM room_bookings
             WHERE status = 'confirmed' AND room_name = $1 AND booking_date = $2
               AND start_time < $3 AND $4 < end_time",
        )
        .bind(&input.room_name)
        .bind(&input.booking_date)
        .bind(&input.end_time)
        .bind(&input.start_time)
        .fetch_one(&self.pool)
        .await?;
        if conflict > 0 {
            return Err(ApiError::Conflict(format!(
                "Phòng `{}` đã có lịch đặt trùng khung giờ {}–{} ngày {}.",
                input.room_name, input.start_time, input.end_time, input.booking_date
            )));
        }
        let id = format!("rb-{}", Uuid::new_v4().simple());
        let cnt: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM room_bookings").fetch_one(&self.pool).await?;
        let code = format!("PH-2026-{:03}", cnt + 1);
        let attendees = input.attendees.max(1);
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO room_bookings (id, code, room_name, title, booked_by_id, booked_by_name, unit_name, booking_date, start_time, end_time, attendees, status, created_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'confirmed',$12)",
        )
        .bind(&id).bind(&code).bind(&input.room_name).bind(input.title.trim())
        .bind(&actor.id).bind(&actor.full_name).bind(&actor.unit_name)
        .bind(&input.booking_date).bind(&input.start_time).bind(&input.end_time).bind(attendees).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "room.book", "room_booking", &code, json!({ "room": input.room_name, "date": input.booking_date })).await?;
        Ok(RoomBookingItem {
            id, code, room_name: input.room_name, title: input.title.trim().into(),
            booked_by_id: actor.id.clone(), booked_by_name: actor.full_name.clone(),
            unit_name: actor.unit_name.clone(), booking_date: input.booking_date,
            start_time: input.start_time, end_time: input.end_time, attendees,
            status: "confirmed".into(), created_at: now,
        })
    }

    async fn delete_room_booking(&self, id: &str, actor: &User) -> ApiResult<()> {
        let res = sqlx::query("DELETE FROM room_bookings WHERE id = $1 OR code = $1")
            .bind(id)
            .execute(&self.pool)
            .await?;
        if res.rows_affected() == 0 {
            return Err(ApiError::NotFound("Không tìm thấy lịch đặt phòng.".into()));
        }
        self.record_audit(actor, "room.cancel", "room_booking", id, json!({})).await?;
        Ok(())
    }

    async fn list_langbot_bots(&self, user: &User) -> ApiResult<Vec<LangBotItem>> {
        let rows = sqlx::query(
            "SELECT id, name, description, scope, unit_id, unit_name, owner_user_id, owner_name,
                    model_uuid, model_name, system_prompt, pipeline_uuid, enabled, created_at, updated_at
             FROM langbot_bots ORDER BY CASE scope WHEN 'company' THEN 0 WHEN 'unit' THEN 1 ELSE 2 END, created_at DESC",
        )
        .fetch_all(&self.pool)
        .await?;
        let mut out = Vec::new();
        for r in rows {
            let mut b = LangBotItem {
                id: r.try_get("id")?,
                name: r.try_get("name")?,
                description: r.try_get("description")?,
                scope: r.try_get("scope")?,
                unit_id: r.try_get("unit_id")?,
                unit_name: r.try_get("unit_name")?,
                owner_user_id: r.try_get("owner_user_id")?,
                owner_name: r.try_get("owner_name")?,
                model_uuid: r.try_get("model_uuid")?,
                model_name: r.try_get("model_name")?,
                system_prompt: r.try_get("system_prompt")?,
                pipeline_uuid: r.try_get("pipeline_uuid")?,
                enabled: r.try_get("enabled")?,
                can_manage: false,
                created_at: r.try_get("created_at")?,
                updated_at: r.try_get("updated_at")?,
            };
            if bot_visible_to_user(&b, user) {
                b.can_manage = bot_manageable_by_user(&b, user);
                out.push(b);
            }
        }
        Ok(out)
    }

    async fn get_langbot_bot(&self, id: &str, user: &User) -> ApiResult<LangBotItem> {
        let r = sqlx::query(
            "SELECT id, name, description, scope, unit_id, unit_name, owner_user_id, owner_name,
                    model_uuid, model_name, system_prompt, pipeline_uuid, enabled, created_at, updated_at
             FROM langbot_bots WHERE id = $1",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await?
        .ok_or_else(|| ApiError::NotFound("Không tìm thấy con Bot LangBot.".into()))?;
        let mut b = LangBotItem {
            id: r.try_get("id")?,
            name: r.try_get("name")?,
            description: r.try_get("description")?,
            scope: r.try_get("scope")?,
            unit_id: r.try_get("unit_id")?,
            unit_name: r.try_get("unit_name")?,
            owner_user_id: r.try_get("owner_user_id")?,
            owner_name: r.try_get("owner_name")?,
            model_uuid: r.try_get("model_uuid")?,
            model_name: r.try_get("model_name")?,
            system_prompt: r.try_get("system_prompt")?,
            pipeline_uuid: r.try_get("pipeline_uuid")?,
            enabled: r.try_get("enabled")?,
            can_manage: false,
            created_at: r.try_get("created_at")?,
            updated_at: r.try_get("updated_at")?,
        };
        if !bot_visible_to_user(&b, user) {
            return Err(ApiError::Forbidden("Bạn không có quyền truy cập con Bot này.".into()));
        }
        b.can_manage = bot_manageable_by_user(&b, user);
        Ok(b)
    }

    async fn create_langbot_bot(&self, mut bot: LangBotItem, actor: &User) -> ApiResult<LangBotItem> {
        sqlx::query(
            "INSERT INTO langbot_bots (id, name, description, scope, unit_id, unit_name, owner_user_id, owner_name, model_uuid, model_name, system_prompt, pipeline_uuid, enabled, created_at, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)",
        )
        .bind(&bot.id).bind(&bot.name).bind(&bot.description).bind(&bot.scope)
        .bind(&bot.unit_id).bind(&bot.unit_name).bind(&bot.owner_user_id).bind(&bot.owner_name)
        .bind(&bot.model_uuid).bind(&bot.model_name).bind(&bot.system_prompt)
        .bind(&bot.pipeline_uuid).bind(bot.enabled).bind(bot.created_at).bind(bot.updated_at)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "langbot.bot.create", "langbot_bot", &bot.id, json!({ "name": bot.name, "scope": bot.scope, "unit_id": bot.unit_id })).await?;
        bot.can_manage = bot_manageable_by_user(&bot, actor);
        Ok(bot)
    }

    async fn update_langbot_bot(
        &self,
        id: &str,
        input: UpdateLangBotInput,
        pipeline_uuid: Option<String>,
        actor: &User,
    ) -> ApiResult<LangBotItem> {
        let mut cur = self.get_langbot_bot(id, actor).await?;
        if !cur.can_manage {
            return Err(ApiError::Forbidden("Bạn không có quyền chỉnh sửa con Bot này.".into()));
        }
        if let Some(name) = input.name.filter(|s| !s.trim().is_empty()) {
            cur.name = name.trim().to_string();
        }
        if let Some(desc) = input.description {
            cur.description = desc.trim().to_string();
        }
        if let Some(mu) = input.model_uuid {
            cur.model_uuid = mu.trim().to_string();
        }
        if let Some(mn) = input.model_name.filter(|s| !s.trim().is_empty()) {
            cur.model_name = mn.trim().to_string();
        }
        if let Some(sp) = input.system_prompt {
            cur.system_prompt = sp.trim().to_string();
        }
        if let Some(en) = input.enabled {
            cur.enabled = en;
        }
        if let Some(pu) = pipeline_uuid {
            cur.pipeline_uuid = Some(pu);
        }
        cur.updated_at = Utc::now();
        sqlx::query(
            "UPDATE langbot_bots SET name=$1, description=$2, model_uuid=$3, model_name=$4, system_prompt=$5, pipeline_uuid=$6, enabled=$7, updated_at=$8 WHERE id=$9",
        )
        .bind(&cur.name).bind(&cur.description).bind(&cur.model_uuid).bind(&cur.model_name)
        .bind(&cur.system_prompt).bind(&cur.pipeline_uuid).bind(cur.enabled).bind(cur.updated_at).bind(id)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "langbot.bot.update", "langbot_bot", id, json!({ "name": cur.name, "model_name": cur.model_name })).await?;
        Ok(cur)
    }

    async fn delete_langbot_bot(&self, id: &str, actor: &User) -> ApiResult<Option<String>> {
        let cur = self.get_langbot_bot(id, actor).await?;
        if !cur.can_manage {
            return Err(ApiError::Forbidden("Bạn không có quyền xóa con Bot này.".into()));
        }
        sqlx::query("DELETE FROM langbot_bots WHERE id = $1")
            .bind(id)
            .execute(&self.pool)
            .await?;
        self.record_audit(actor, "langbot.bot.delete", "langbot_bot", id, json!({ "name": cur.name })).await?;
        Ok(cur.pipeline_uuid)
    }

    async fn list_pack_bot_bindings(&self, user: &User) -> ApiResult<Vec<PackBotBinding>> {
        let is_admin = user.roles.iter().any(|r| r == "admin");
        let rows = sqlx::query(
            "SELECT id, pack_code, scope, target_id, bot_id, enabled, updated_by, updated_at FROM pack_bot_bindings",
        )
        .fetch_all(&self.pool)
        .await?;
        let mut out = Vec::new();
        for r in rows {
            let scope: String = r.try_get("scope")?;
            let target_id: String = r.try_get("target_id")?;
            let keep = match scope.as_str() {
                "company" => true,
                "unit" => is_admin || target_id == user.unit_id,
                "user" => target_id == user.id,
                _ => false,
            };
            if keep {
                out.push(PackBotBinding {
                    id: r.try_get("id")?,
                    pack_code: r.try_get("pack_code")?,
                    scope,
                    target_id,
                    bot_id: r.try_get("bot_id")?,
                    enabled: r.try_get("enabled")?,
                    updated_by: r.try_get("updated_by")?,
                    updated_at: r.try_get("updated_at")?,
                });
            }
        }
        Ok(out)
    }

    async fn save_pack_bot_binding(
        &self,
        pack_code: &str,
        input: SavePackBotBindingInput,
        actor: &User,
    ) -> ApiResult<PackBotBinding> {
        let is_admin = actor.roles.iter().any(|r| r == "admin");
        let is_mgr = actor.roles.iter().any(|r| r == "manager" || r == "director");
        let (scope, target_id) = match input.scope.as_str() {
            "company" => {
                if !is_admin {
                    return Err(ApiError::Forbidden("Chỉ Quản trị hệ thống mới được gắn Bot mặc định toàn Công ty.".into()));
                }
                ("company".to_string(), "ALL".to_string())
            }
            "unit" => {
                if !is_admin && !is_mgr {
                    return Err(ApiError::Forbidden("Chỉ Trưởng đơn vị hoặc Quản trị mới được gắn Bot mặc định cho đơn vị.".into()));
                }
                ("unit".to_string(), actor.unit_id.clone())
            }
            "user" => ("user".to_string(), actor.id.clone()),
            other => return Err(ApiError::BadRequest(format!("Phạm vi gắn Bot không hợp lệ: `{other}`."))),
        };
        let pack_exists: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM packs WHERE code = $1")
            .bind(pack_code)
            .fetch_one(&self.pool)
            .await?;
        if pack_exists == 0 {
            return Err(ApiError::NotFound("Không tìm thấy gói tính năng.".into()));
        }
        let bot = self.get_langbot_bot(&input.bot_id, actor).await?;
        if scope == "company" && bot.scope != "company" {
            return Err(ApiError::BadRequest("Gắn mặc định toàn Công ty chỉ chấp nhận Bot phạm vi Công ty.".into()));
        }
        if scope == "unit" && bot.scope == "personal" {
            return Err(ApiError::BadRequest("Không thể gắn Bot cá nhân làm mặc định cho cả đơn vị.".into()));
        }
        let id = format!("pbb-{}", Uuid::new_v4().simple());
        let now = Utc::now();
        sqlx::query(
            "INSERT INTO pack_bot_bindings (id, pack_code, scope, target_id, bot_id, enabled, updated_by, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
             ON CONFLICT (pack_code, scope, target_id) DO UPDATE SET
               bot_id = EXCLUDED.bot_id,
               enabled = EXCLUDED.enabled,
               updated_by = EXCLUDED.updated_by,
               updated_at = EXCLUDED.updated_at",
        )
        .bind(&id).bind(pack_code).bind(&scope).bind(&target_id)
        .bind(&input.bot_id).bind(input.enabled).bind(&actor.full_name).bind(now)
        .execute(&self.pool)
        .await?;
        self.record_audit(actor, "langbot.binding.save", "pack_bot_binding", pack_code, json!({ "bot_id": input.bot_id, "scope": scope, "enabled": input.enabled })).await?;
        Ok(PackBotBinding {
            id,
            pack_code: pack_code.to_string(),
            scope,
            target_id,
            bot_id: input.bot_id,
            enabled: input.enabled,
            updated_by: actor.full_name.clone(),
            updated_at: now,
        })
    }

    async fn delete_pack_bot_binding(&self, pack_code: &str, scope: &str, actor: &User) -> ApiResult<()> {
        let is_admin = actor.roles.iter().any(|r| r == "admin");
        let is_mgr = actor.roles.iter().any(|r| r == "manager" || r == "director");
        let target_id = match scope {
            "company" => {
                if !is_admin {
                    return Err(ApiError::Forbidden("Chỉ Quản trị hệ thống mới được gỡ liên kết toàn Công ty.".into()));
                }
                "ALL".to_string()
            }
            "unit" => {
                if !is_admin && !is_mgr {
                    return Err(ApiError::Forbidden("Chỉ Trưởng đơn vị hoặc Quản trị mới được gỡ liên kết đơn vị.".into()));
                }
                actor.unit_id.clone()
            }
            _ => actor.id.clone(),
        };
        sqlx::query("DELETE FROM pack_bot_bindings WHERE pack_code = $1 AND scope = $2 AND target_id = $3")
            .bind(pack_code)
            .bind(scope)
            .bind(&target_id)
            .execute(&self.pool)
            .await?;
        self.record_audit(actor, "langbot.binding.delete", "pack_bot_binding", pack_code, json!({ "scope": scope })).await?;
        Ok(())
    }

    async fn list_langbot_messages(
        &self,
        user_id: &str,
        bot_id: &str,
        pack_code: &str,
    ) -> ApiResult<Vec<LangBotChatMessage>> {
        let rows = sqlx::query(
            "SELECT id, user_id, bot_id, pack_code, role, content, created_at
             FROM langbot_chat_messages
             WHERE user_id = $1 AND bot_id = $2 AND pack_code = $3
             ORDER BY created_at ASC LIMIT 80",
        )
        .bind(user_id)
        .bind(bot_id)
        .bind(pack_code)
        .fetch_all(&self.pool)
        .await?;
        rows.into_iter()
            .map(|r| {
                Ok(LangBotChatMessage {
                    id: r.try_get("id")?,
                    user_id: r.try_get("user_id")?,
                    bot_id: r.try_get("bot_id")?,
                    pack_code: r.try_get("pack_code")?,
                    role: r.try_get("role")?,
                    content: r.try_get("content")?,
                    created_at: r.try_get("created_at")?,
                })
            })
            .collect()
    }

    async fn append_langbot_message(&self, msg: LangBotChatMessage) -> ApiResult<LangBotChatMessage> {
        sqlx::query(
            "INSERT INTO langbot_chat_messages (id, user_id, bot_id, pack_code, role, content, created_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7)",
        )
        .bind(&msg.id).bind(&msg.user_id).bind(&msg.bot_id).bind(&msg.pack_code)
        .bind(&msg.role).bind(&msg.content).bind(msg.created_at)
        .execute(&self.pool)
        .await?;
        Ok(msg)
    }

    async fn clear_langbot_messages(&self, user_id: &str, bot_id: &str, pack_code: &str) -> ApiResult<()> {
        sqlx::query("DELETE FROM langbot_chat_messages WHERE user_id = $1 AND bot_id = $2 AND pack_code = $3")
            .bind(user_id)
            .bind(bot_id)
            .bind(pack_code)
            .execute(&self.pool)
            .await?;
        Ok(())
    }
}
