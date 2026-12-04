"""FastAPI app: API nghiệp vụ + chat + chuyên gia + nghiên cứu. Danh tính lấy từ cookie phiên;
mọi request ghi đổi trạng thái yêu cầu header X-CSRF-Token."""
from __future__ import annotations

import csv
import io
import os
from typing import Any

from fastapi import Body, Depends, FastAPI, Header, Query, Request, Response
from fastapi.responses import JSONResponse, PlainTextResponse
from starlette.concurrency import run_in_threadpool
import psycopg

from . import clock, config, db, llm
from .errors import AppError, NOT_AUTHORIZED
from .plugins import combined as plugin_combined
from .plugins import service as plugin_service
from .security import token_hash
from .services import auth, chat, expert, leave_info, policy, requests, source_verification, ui_commands
from .services.auth import Principal

COOKIE = "tthc_session"
app = FastAPI(title="Trợ lý thủ tục hành chính nội bộ — bản thử nghiệm", version="0.1.0",
              docs_url="/api/docs", openapi_url="/api/openapi.json")


from .agent.mcp_bridge import router as mcp_router  # noqa: E402

app.include_router(mcp_router)


@app.exception_handler(AppError)
def _app_error(_: Request, e: AppError):
    return JSONResponse(e.to_dict(), status_code=e.status)


@app.exception_handler(psycopg.errors.DataError)
def _data_error(_: Request, e: psycopg.errors.DataError):
    # Lưới an toàn: dữ liệu sai kiểu lọt tới SQL → 422 có cấu trúc, không 500 (DATA-01). Không lộ câu SQL.
    return JSONResponse({"error": {"code": "INVALID_INPUT", "message": "Dữ liệu không hợp lệ", "reason": type(e).__name__}}, status_code=422)


@app.exception_handler(psycopg.errors.DeadlockDetected)
@app.exception_handler(psycopg.errors.SerializationFailure)
def _concurrent(_: Request, e):
    # TX-07: xung đột đồng thời → 409 có cấu trúc; giao dịch đã rollback, client có thể thử lại.
    return JSONResponse({"error": {"code": "CONCURRENT_UPDATE", "message": "Thao tác đồng thời; hãy thử lại", "reason": type(e).__name__}}, status_code=409)


def _need(body: dict, key: str):
    if not isinstance(body, dict) or body.get(key) is None:
        raise AppError("INVALID_INPUT", f"Thiếu trường {key}", 422, field=key, reason="REQUIRED")
    return body[key]


def current(request: Request) -> Principal:
    need_csrf = request.method not in ("GET", "HEAD", "OPTIONS")
    return auth.principal_from_token(request.cookies.get(COOKIE), request.headers.get("x-csrf-token"), require_csrf=need_csrf)


def _perm(p: Principal, key: str) -> None:
    """Kiểm permission hiệu lực hiện tại (authz), không kiểm role tĩnh trong phiên."""
    from .services import authz
    authz.require_tx(p, key, "Bạn không có quyền truy cập chức năng này")


# ---------------- auth ----------------
@app.post("/api/auth/login")
def login(response: Response, body: dict = Body(...)):
    tok, csrf, user = auth.login(str(body.get("username", "")), str(body.get("password", "")))
    response.set_cookie(COOKIE, tok, httponly=True, samesite="lax", secure=config.settings.cookie_secure,
                        max_age=config.settings.session_ttl_hours * 3600)
    return {"user": user, "csrf_token": csrf}


@app.post("/api/auth/logout")
def logout(request: Request, response: Response, p: Principal = Depends(current)):
    auth.logout(request.cookies.get(COOKIE))
    response.delete_cookie(COOKIE)
    return {"ok": True}


@app.get("/api/me")
def me(request: Request, p: Principal = Depends(current)):
    with db.tx() as conn:
        csrf = db.one(conn, "SELECT csrf_token FROM auth_sessions WHERE token_hash=%s",
                      (token_hash(request.cookies.get(COOKIE)),))["csrf_token"]
        unit = db.one(conn, "SELECT name FROM units WHERE id=%s", (p.unit_id,))
    return {"user": {**p.public(), "unit_name": unit["name"]}, "csrf_token": csrf}


def _harness_status() -> dict:
    try:
        from importlib.metadata import version
        sdk = version("deepseek-harness-sdk")
    except Exception:  # noqa: BLE001
        return {"state": "not_installed", "doc": "docs/harness.md"}
    from .agent import harness_runtime, mcp_bridge
    return {"state": "active" if config.settings.agent_runtime == "harness" else "installed_not_selected",
            "sdk": sdk, "runtime": harness_runtime.RUNTIME_VERSION, "profile": "sdk-minimal + agent/harness/tthc.patch.yml",
            "live_runtime_pids": harness_runtime.active_pids(), "mcp_init": mcp_bridge.INIT_LOG[-1:] or None,
            "doc": "docs/harness.md"}


def _clock_fixed() -> bool:
    with db.tx() as conn:
        r = db.one(conn, "SELECT fixed_at FROM app_clock WHERE id=1")
    return bool(r and r["fixed_at"])


@app.get("/api/system/status")
def system_status():
    with db.tx() as conn:
        rs = db.all_(conn, "SELECT id, status, valid_from, valid_to, assumptions FROM rule_sets ORDER BY id")
        docs = db.all_(conn, "SELECT id, title, kind, valid_from, valid_to, effective_date_status FROM policy_documents ORDER BY id")
        today = clock.today(conn)
        for d in docs:
            d["effectivity"] = source_verification.effectivity(d, today)
        emb = db.one(conn, "SELECT count(*) FILTER (WHERE embedding IS NOT NULL) e, count(*) n FROM policy_chunks")
    s = config.settings
    now = clock.now()
    return {"server_time": now.isoformat(), "business_date": now.date().isoformat(), "timezone": "Asia/Ho_Chi_Minh",
            "clock_fixed": s.is_sandbox and _clock_fixed(),  # chỉ test/eval_sandbox mới dùng giờ cố định (TIME-02)
            "app_env": s.app_env, "agent_runtime": s.agent_runtime, "prompt_version": s.prompt_version,
            "llm": llm.status(), "harness": _harness_status(),
            "rule_sets": rs, "policy_documents": docs, "embeddings": emb,
            "data_label": ""}


# ---------------- hồ sơ ----------------
@app.get("/api/requests")
def list_requests(procedure: str | None = None, p: Principal = Depends(current)):
    return requests.list_mine(p, procedure)


@app.post("/api/requests")
def create_request(body: dict = Body(...), p: Principal = Depends(current)):
    mode = body.get("mode", "A")
    chat._mode_ok(mode)
    prov = {k: "user_form" for k in (body.get("data") or {})}
    return requests.create_draft(p, requests.require_procedure(body.get("procedure")), body.get("data") or {}, via="form", provenance=prov, mode=mode)


@app.get("/api/requests/submission-status")
def submission_status(key: str, p: Principal = Depends(current)):
    return {"key": key, "result": requests.submission_status(p, key)}


@app.get("/api/requests/{rid}")
def get_request(rid: str, p: Principal = Depends(current)):
    return requests.get(p, rid)


@app.patch("/api/requests/{rid}")
def patch_request(rid: str, body: dict = Body(...), p: Principal = Depends(current)):
    return requests.update_draft(p, rid, requests.require_version(body.get("expected_version")), body.get("data") or {})


@app.post("/api/requests/{rid}/validate")
def validate_request(rid: str, p: Principal = Depends(current)):
    return requests.validate(p, rid)


@app.post("/api/requests/{rid}/submit")
def submit_request(rid: str, body: dict = Body(...), idempotency_key: str = Header(..., alias="Idempotency-Key"),
                   p: Principal = Depends(current)):
    r = requests.submit(p, rid, requests.require_version(body.get("expected_version")), idempotency_key, ui_event="SUBMIT_BUTTON")
    return r if r.get("ok") else JSONResponse(r, status_code=409)


@app.post("/api/requests/{rid}/cancel")
def cancel_request(rid: str, body: dict = Body(...), p: Principal = Depends(current)):
    # Người dùng tự bấm trên giao diện: được hủy cả yêu cầu đã gửi nhưng chưa duyệt xong.
    return requests.cancel(p, rid, requests.require_version(body.get("expected_version")), reason=body.get("reason"), allow_submitted=True)


@app.get("/api/requests/{rid}/history")
def request_history(rid: str, p: Principal = Depends(current)):
    return requests.history(p, rid)


@app.delete("/api/requests/{rid}")
def delete_request(rid: str, expected_version: int | None = None, p: Principal = Depends(current)):
    return requests.delete_request(p, rid, requests.require_version(expected_version))


@app.get("/api/requests/{rid}/export.docx")
def export_request_word(rid: str, p: Principal = Depends(current)):
    data, name = leave_info.export_word(p, rid)
    return Response(data, media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                    headers={"Content-Disposition": f'attachment; filename="{name}"'})


@app.get("/api/leave/summary")
def leave_summary(year: str | None = None, p: Principal = Depends(current)):
    return leave_info.summary(p, year)


@app.get("/api/leave/options")
def leave_options(p: Principal = Depends(current)):
    return leave_info.options(p)


def _module_read(p: Principal, operation_id: str, args: dict) -> dict:
    """UI đọc qua CÙNG handler của module mà agent dùng (không có truy vấn thứ hai cho màn hình)."""
    from .capabilities import bindings, effective
    from .capabilities.bindings import ExecContext
    with db.tx() as conn:
        ec = effective.build(conn, p, "C")
    v = ec.ops.get(operation_id)
    if v is None:
        raise AppError(NOT_AUTHORIZED, "Bạn không có quyền dùng chức năng này", 403)
    if not v.available:
        raise AppError(v.reason, "Chức năng tạm thời không khả dụng", 503)
    o = v.op
    b = bindings.get(o["binding"]["service_id"], o["binding"]["handler_key"])
    return b.fn(ExecContext(ec.eff.principal(p.session_id, p.session_hash), ec.eff, "C", o, None), args)


@app.get("/api/leave/context")
def leave_context(year: int | None = None, p: Principal = Depends(current)):
    r = _module_read(p, "leave.get_context", {"year": year})["data"]
    return {**r, "annual_balance_days": r.get("available_now_days")}


@app.get("/api/access/catalog")
def access_catalog(p: Principal = Depends(current)):
    return _module_read(p, "access.get_catalog", {})["data"]


# ---------------- catalog capability (projection cho menu/UI và trợ lý) ----------------
@app.get("/api/capabilities/effective")
def capabilities_effective(mode: str = "C", p: Principal = Depends(current)):
    from .capabilities import effective
    from .services.examples import fresh_example
    chat._mode_ok(mode) if mode != "C0" else None
    from .services.experiment import mode_for
    with db.tx() as conn:
        mode = mode_for(conn, p.id, mode)
        ec = effective.build(conn, p, mode)
    screens = [{k: s.get(k) for k in ("id", "ui_key", "route", "label", "procedure", "open_command", "component_id", "adapter_id",
                                       "ui_contract_version", "form", "module_id", "available", "supported_ui_actions")}
               for s in ec.screens.values()]
    return {"catalog_revision": ec.catalog_revision, "permission_revision": ec.permission_revision,
            "menu": effective.menu(ec), "screens": screens, "agent_enabled": ec.agent_enabled() and mode != "A",
            "modules": list(ec.modules.values()),
            "capabilities": [{"id": c["id"], "title": c["title"], "available": c["available"],
                              "example": fresh_example((c.get("intent_examples") or [None])[0], clock.today())} for c in ec.caps]}


@app.get("/api/capabilities/revision")
def capabilities_revision(p: Principal = Depends(current)):
    """Kiểm tra revision nhẹ cho UI (fallback khi chưa có kênh sự kiện): đổi → tải lại projection."""
    from .capabilities import catalog
    from .services import authz
    with db.tx() as conn:
        authz.check_session(conn, p)
        e = authz.effective(conn, p.id)
        return {"catalog_revision": catalog.revision_label(conn), "permission_revision": f"{e.user_id}-{e.perm_revision}",
                "business_date": e.business_date.isoformat()}


# ---------------- phê duyệt / áp dụng quyền giả lập ----------------
@app.get("/api/approvals")
def approvals(p: Principal = Depends(current)):
    _perm(p, "approvals.assigned.read")   # không quyền → 403, không trả danh sách rỗng giả là "không có hồ sơ"
    return requests.approvals_inbox(p)


@app.get("/api/approvals/history")
def approvals_history(p: Principal = Depends(current)):
    """Hồ sơ người duyệt hiện tại đã quyết định (đã xử lý)."""
    _perm(p, "approvals.assigned.read")
    with db.tx() as conn:
        rows = db.all_(conn, """SELECT DISTINCT ON (r.id) r.id, r.code, r.procedure, r.status, r.data, r.version, r.route, r.route_step,
                                       r.submitted_at, u.full_name owner_name, a.decision my_decision, a.at decided_at, a.reason
                                FROM approvals a JOIN requests r ON r.id=a.request_id JOIN users u ON u.id=r.owner_id
                                WHERE a.approver_id=%s ORDER BY r.id, a.at DESC""", (p.id,))
    return sorted(rows, key=lambda x: x["decided_at"], reverse=True)


@app.post("/api/approvals/{rid}/decide")
def decide(rid: str, body: dict = Body(...), p: Principal = Depends(current)):
    return requests.decide(p, rid, body.get("decision"), body.get("reason"), requests.require_version(body.get("expected_version")))


@app.get("/api/provisioning/queue")
def provisioning_queue(p: Principal = Depends(current)):
    _perm(p, "provisioning.apply")
    with db.tx() as conn:
        return db.all_(conn, "SELECT id, code, data, status, version FROM requests WHERE procedure='access' AND status='APPROVED' ORDER BY updated_at")


@app.get("/api/provisioning/{rid}/preview")
def provisioning_preview(rid: str, p: Principal = Depends(current)):
    """Quyền giả lập hiện có của người hưởng quyền trên hệ thống đích (trước áp dụng) — chỉ đọc."""
    _perm(p, "provisioning.apply")
    r = requests.get(p, rid)
    d = r["data"]
    ben = d.get("beneficiary_id") or r["owner_id"]
    with db.tx() as conn:
        grants = db.all_(conn, """SELECT g.role_id, ar.name, g.status, g.valid_until FROM simulated_grants g
                                  JOIN access_roles ar ON ar.system_id=g.system_id AND ar.id=g.role_id
                                  WHERE g.user_id=%s AND g.system_id=%s ORDER BY g.role_id""", (ben, d.get("system_id")))
        names = {x["id"]: x["full_name"] for x in db.all_(conn, "SELECT id, full_name FROM users WHERE id = ANY(%s)", ([ben, r["owner_id"]],))}
        roles = {x["id"]: x["name"] for x in db.all_(conn, "SELECT id, name FROM access_roles WHERE system_id=%s", (d.get("system_id"),))}
        system = db.one(conn, "SELECT name FROM access_systems WHERE id=%s", (d.get("system_id"),))
    return {"request": r, "beneficiary_name": names.get(ben), "owner_name": names.get(r["owner_id"]), "system_name": system and system["name"],
            "role_names": roles, "current_grants": grants, "history": requests.history(p, rid)}


@app.post("/api/provisioning/{rid}/apply")
def provisioning_apply(rid: str, p: Principal = Depends(current)):
    return requests.apply_simulated(p, rid)


# ---------------- chat + UI ----------------
@app.post("/api/chat")
def chat_turn(body: dict = Body(...), p: Principal = Depends(current)):
    return chat.handle(p, body.get("message", ""), body.get("conversation_id"), body.get("mode", "C"), body.get("ui_context"),
                       attachments=body.get("attachments"))


@app.get("/api/chat/{cid}")
def chat_get(cid: str, p: Principal = Depends(current)):
    return chat.get_conversation(p, cid)


@app.post("/api/ui/ack")
def ui_ack(body: dict = Body(...), p: Principal = Depends(current)):
    return ui_commands.ack(p, _need(body, "interaction_id"), _need(body, "status"), body.get("filled_fields"), body.get("kept_user_fields"),
                           body.get("error"))


# ---------------- quy định ----------------
@app.post("/api/ui/telemetry")
def ui_telemetry(body: dict = Body(...), p: Principal = Depends(current)):
    return ui_commands.telemetry(p, _need(body, "interaction_id"), body.get("marks") or [])


@app.get("/api/policy/search")
def policy_search(q: str, k: int = 5, p: Principal = Depends(current)):
    r = policy.search(p, q, k)
    r.pop("_stats", None)
    return r


@app.get("/api/policy/chunks/{cid}")
def policy_chunk(cid: str, p: Principal = Depends(current)):
    r = policy.get_chunk(p, cid)
    if r is None:
        raise AppError("NOT_FOUND", "Không có đoạn trong phạm vi được phép", 404)
    return r


# ---------------- quản trị plugin (docs/thiet_ke_plugin_rang_buoc.md) ----------------
@app.get("/api/admin/plugins/options")
def pl_options(p: Principal = Depends(current)):
    return plugin_service.options(p)


@app.get("/api/admin/plugins")
def pl_list(p: Principal = Depends(current)):
    return plugin_service.list_plugins(p)


@app.put("/api/admin/plugins")
def pl_save(body: dict = Body(...), p: Principal = Depends(current)):
    return plugin_service.save(p, _need(body, "definition"))


@app.post("/api/admin/plugins/probe")
def pl_probe(body: dict = Body(...), p: Principal = Depends(current)):
    """Lấy dữ liệu mẫu theo phần kết nối đang soạn (chưa lưu): danh sách bản ghi, trường tìm thấy, gợi ý ghép trường."""
    from .plugins import probe
    return probe.probe(p, body)


@app.get("/api/admin/plugins/{code}")
def pl_get(code: str, p: Principal = Depends(current)):
    return plugin_service.get(p, code)


@app.post("/api/admin/plugins/{code}/test-connection")
def pl_test(code: str, body: dict = Body(...), p: Principal = Depends(current)):
    return plugin_service.test_connection(p, code, body)


@app.post("/api/admin/plugins/{code}/dry-run")
def pl_dry_run(code: str, p: Principal = Depends(current)):
    return plugin_service.dry_run(p, code)


@app.post("/api/admin/plugins/{code}/activate")
def pl_activate(code: str, body: dict = Body(default={}), p: Principal = Depends(current)):
    return plugin_service.activate(p, code, body.get("note"))


@app.post("/api/admin/plugins/{code}/disable")
def pl_disable(code: str, body: dict = Body(default={}), p: Principal = Depends(current)):
    return plugin_service.disable(p, code, body.get("note"))


@app.post("/api/admin/plugins/{code}/rollback")
def pl_rollback(code: str, body: dict = Body(...), p: Principal = Depends(current)):
    return plugin_service.rollback(p, code, int(_need(body, "version")), body.get("note"))


@app.get("/api/admin/plugins/{code}/webhook")
def pl_webhook_info(code: str, p: Principal = Depends(current)):
    return plugin_service.webhook_info(p, code)


@app.post("/api/admin/plugins/{code}/webhook-test")
def pl_webhook_test(code: str, body: dict = Body(...), p: Principal = Depends(current)):
    return plugin_service.webhook_test(p, code, body)


@app.post("/api/admin/plugins/{code}/reconcile")
def pl_reconcile(code: str, body: dict = Body(default={}), p: Principal = Depends(current)):
    return plugin_service.reconcile(p, code, body)


@app.post("/api/admin/plugins/{code}/webhook-keys")
def pl_key_create(code: str, body: dict = Body(...), p: Principal = Depends(current)):
    return plugin_service.create_key(p, code, body)


@app.patch("/api/admin/plugins/{code}/webhook-keys/{kid}")
def pl_key_update(code: str, kid: str, body: dict = Body(...), p: Principal = Depends(current)):
    return plugin_service.update_key(p, code, kid, body)


@app.post("/api/admin/plugins/{code}/webhook-keys/{kid}/revoke")
def pl_key_revoke(code: str, kid: str, p: Principal = Depends(current)):
    return plugin_service.revoke_key(p, code, kid)


# ---------------- loại dữ liệu chuẩn và kho bí mật ----------------
@app.get("/api/admin/plugin-types")
def plt_list(p: Principal = Depends(current)):
    from .plugins import datatypes
    return datatypes.list_types(p)


@app.put("/api/admin/plugin-types")
def plt_save(body: dict = Body(...), p: Principal = Depends(current)):
    from .plugins import datatypes
    return datatypes.save(p, _need(body, "data_type"))


@app.get("/api/admin/plugin-types/{code}")
def plt_get(code: str, p: Principal = Depends(current)):
    from .plugins import datatypes
    return datatypes.get(p, code)


@app.delete("/api/admin/plugin-types/{code}")
def plt_delete(code: str, p: Principal = Depends(current)):
    from .plugins import datatypes
    return datatypes.delete(p, code)


@app.get("/api/admin/plugin-secrets")
def pls_list(p: Principal = Depends(current)):
    from .plugins import secrets
    return secrets.list_secrets(p)


@app.post("/api/admin/plugin-secrets")
def pls_create(body: dict = Body(...), p: Principal = Depends(current)):
    from .plugins import secrets
    return secrets.create(p, body)


@app.patch("/api/admin/plugin-secrets/{name}")
def pls_update(name: str, body: dict = Body(...), p: Principal = Depends(current)):
    from .plugins import secrets
    return secrets.update(p, name, body)


@app.delete("/api/admin/plugin-secrets/{name}")
def pls_delete(name: str, p: Principal = Depends(current)):
    from .plugins import secrets
    return secrets.delete(p, name)


# ---------------- quy tắc kết hợp nhiều plugin ----------------
@app.get("/api/admin/plugin-rules/options")
def plr_options(p: Principal = Depends(current)):
    return plugin_combined.options(p)


@app.get("/api/admin/plugin-rules")
def plr_list(p: Principal = Depends(current)):
    return plugin_combined.list_rules(p)


@app.put("/api/admin/plugin-rules")
def plr_save(body: dict = Body(...), p: Principal = Depends(current)):
    return plugin_combined.save(p, _need(body, "definition"))


@app.get("/api/admin/plugin-rules/{code}")
def plr_get(code: str, p: Principal = Depends(current)):
    return plugin_combined.get(p, code)


@app.post("/api/admin/plugin-rules/{code}/dry-run")
def plr_dry_run(code: str, p: Principal = Depends(current)):
    return plugin_combined.dry_run(p, code)


@app.post("/api/admin/plugin-rules/{code}/activate")
def plr_activate(code: str, body: dict = Body(default={}), p: Principal = Depends(current)):
    return plugin_combined.activate(p, code, body.get("note"))


@app.post("/api/admin/plugin-rules/{code}/disable")
def plr_disable(code: str, body: dict = Body(default={}), p: Principal = Depends(current)):
    return plugin_combined.disable(p, code, body.get("note"))


@app.post("/api/admin/plugin-rules/{code}/rollback")
def plr_rollback(code: str, body: dict = Body(...), p: Principal = Depends(current)):
    return plugin_combined.rollback(p, code, int(_need(body, "version")), body.get("note"))


@app.post("/api/webhooks/plugins/{code}")
async def pl_webhook_receive(code: str, request: Request):
    """Điểm nhận webhook của plugin (Standard Webhooks). Không dùng phiên đăng nhập: xác thực bằng chữ ký HMAC trên thân thô."""
    from .plugins import webhook
    body = await request.body()
    status, data = await run_in_threadpool(webhook.receive, code, dict(request.headers), body)
    return JSONResponse(data, status_code=status)


# ---------------- chuyên gia ----------------
@app.get("/api/expert/candidates")
def ex_list(p: Principal = Depends(current)):
    return expert.list_candidates(p)


@app.get("/api/expert/candidates/{cid}")
def ex_get(cid: str, p: Principal = Depends(current)):
    return expert.get_candidate(p, cid)


@app.patch("/api/expert/candidates/{cid}")
def ex_edit(cid: str, body: dict = Body(...), p: Principal = Depends(current)):
    return expert.edit(p, cid, _need(body, "edited_body"), body.get("note"))


@app.post("/api/expert/candidates/{cid}/test")
def ex_test(cid: str, p: Principal = Depends(current)):
    return expert.run_tests(p, cid)


@app.post("/api/expert/candidates/{cid}/review")
def ex_review(cid: str, body: dict = Body(...), p: Principal = Depends(current)):
    return expert.review(p, cid, body.get("decision"), body.get("note"))


@app.get("/api/expert/rulesets")
def ex_rulesets(p: Principal = Depends(current)):
    return expert.list_rule_sets(p)


@app.post("/api/expert/rulesets/{rs_id}/activate")
def ex_activate(rs_id: str, body: dict = Body(default={}), p: Principal = Depends(current)):
    return expert.activate_rule_set(p, rs_id, body.get("note"))


@app.post("/api/expert/rulesets/draft")
def ex_draft(body: dict = Body(...), p: Principal = Depends(current)):
    if not isinstance(body.get("body"), dict):
        raise AppError("BAD_BODY", "Thân quy tắc phải là đối tượng JSON", 422)
    return expert.draft_rule_set(p, str(body.get("rule_id", "")), body["body"], body.get("note"), body.get("source_ref"))


@app.post("/api/expert/extract")
def ex_extract(body: dict = Body(...), p: Principal = Depends(current)):
    return expert.extract_rule(p, str(body.get("rule_id", "")), str(body.get("change_text", "")))


@app.post("/api/expert/rulesets/{rs_id}/acceptance")
def ex_acceptance(rs_id: str, p: Principal = Depends(current)):
    return expert.acceptance(p, rs_id)


# ---------------- phiên thực nghiệm ----------------
@app.get("/api/experiment/current")
def exp_current(p: Principal = Depends(current)):
    from .services import experiment
    return {"session": experiment.current(p)}


@app.post("/api/experiment/task/start")
def exp_task_start(p: Principal = Depends(current)):
    from .services import experiment
    return experiment.start_task(p)


@app.get("/api/experiment/sessions")
def exp_sessions(open_only: bool = False, p: Principal = Depends(current)):
    from .services import experiment
    return experiment.list_sessions(p, open_only)


@app.post("/api/experiment/sessions")
def exp_create(body: dict = Body(...), p: Principal = Depends(current)):
    from .services import experiment
    return experiment.create(p, str(body.get("kind", "user_study")), str(body.get("participant_code", "")),
                             str(body.get("condition", "")), str(body.get("username", "")), body.get("task_code") or None,
                             body.get("acceptance_file") or None)


@app.patch("/api/experiment/sessions/{sid}")
def exp_update(sid: str, body: dict = Body(...), p: Principal = Depends(current)):
    from .services import experiment
    return experiment.update(p, sid, body.get("condition"), body.get("task_code"))


@app.post("/api/experiment/sessions/{sid}/end")
def exp_end(sid: str, p: Principal = Depends(current)):
    from .services import experiment
    return experiment.end(p, sid)


@app.post("/api/experiment/sessions/{sid}/abandon")
def exp_abandon(sid: str, p: Principal = Depends(current)):
    from .services import experiment
    return experiment.abandon(p, sid)


@app.get("/api/experiment/export.csv", response_class=PlainTextResponse)
def exp_export(participant: str | None = None, p: Principal = Depends(current)):
    from .services import experiment
    return experiment.export_csv(p, participant)


# ---------------- xác minh hiệu lực nguồn ----------------
@app.get("/api/expert/sources")
def src_list(p: Principal = Depends(current)):
    return source_verification.list_sources(p)


@app.post("/api/expert/sources/{doc_id}/verify")
def src_verify(doc_id: str, body: dict = Body(...), p: Principal = Depends(current)):
    return source_verification.verify(p, doc_id, body)


@app.post("/api/expert/sources/{doc_id}/revoke-verification")
def src_revoke(doc_id: str, body: dict = Body(default={}), p: Principal = Depends(current)):
    return source_verification.revoke(p, doc_id, body.get("reason"))


@app.get("/api/expert/sources/verifications/{vid}/attachment")
def src_attachment(vid: int, p: Principal = Depends(current)):
    from urllib.parse import quote
    name, ctype, raw = source_verification.attachment(p, vid)
    return Response(raw, media_type=ctype, headers={"Content-Disposition": f"attachment; filename*=UTF-8''{quote(name)}",
                                                    "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store"})


# ---------------- nghiên cứu ----------------
EXPORT_COLS = ["id", "at", "run_id", "conversation_id", "turn", "request_id", "actor_kind", "mode", "runtime", "config_id",
               "event_type", "tool", "decision", "reason", "state_before", "state_after", "rule_set_id", "latency_ms", "error_code"]


@app.get("/api/research/events")
def research_events(run_id: str | None = None, conversation_id: str | None = None, limit: int = Query(500, le=5000),
                    p: Principal = Depends(current)):
    _perm(p, "research.read")
    with db.tx() as conn:
        return db.all_(conn, f"""SELECT {','.join(EXPORT_COLS)} FROM audit_events
                                 WHERE (%s::text IS NULL OR run_id=%s) AND (%s::text IS NULL OR conversation_id=%s)
                                 ORDER BY id DESC LIMIT %s""", (run_id, run_id, conversation_id, conversation_id, limit))


@app.get("/api/research/export.csv", response_class=PlainTextResponse)
def research_export(run_id: str | None = None, p: Principal = Depends(current)):
    _perm(p, "research.read")
    rows = research_events(run_id, None, 5000, p)
    buf = io.StringIO()
    w = csv.DictWriter(buf, fieldnames=EXPORT_COLS)
    w.writeheader()
    for r in reversed(rows):
        w.writerow(r)
    return buf.getvalue()


@app.post("/api/research/reset")
def research_reset(p: Principal = Depends(current)):
    _perm(p, "research.read")
    if config.settings.app_env not in ("demo", "eval_sandbox"):
        raise AppError(NOT_AUTHORIZED, "Không cho phép đặt lại dữ liệu trên môi trường này", 403)
    from .seed import seed
    db.close_pool()
    out = {"reset": seed()}
    if os.environ.get(config.settings.llm_api_key_env):
        try:  # tính lại embedding bằng mô hình nội bộ; lỗi thì RAG dùng từ khóa
            out["embed"] = policy.embed_all()
        except AppError as e:
            out["embed"] = {"error": e.code}
    return out
