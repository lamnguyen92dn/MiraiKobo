"""Dịch vụ hồ sơ dùng chung cho hai thủ tục: nháp, kiểm tra, gửi (xác nhận + khóa chống trùng), duyệt, hủy,
áp dụng quyền giả lập. Mọi thao tác kiểm tra ACL theo đối tượng và chạy trong giao dịch."""
from __future__ import annotations

import hashlib
import json
import re
import time
from decimal import Decimal
from typing import Any

import psycopg

from .. import clock, config, db
from ..db import J
from ..domain import access_gate, context as vctx, dto, leave_balance, leave_gate, procedures, states
from ..errors import (AppError, CONFIRMATION_REQUIRED, IDEMPOTENCY_CONFLICT, INVALID_TRANSITION, MISSING_FIELDS,
                      NOT_AUTHORIZED, NOT_FOUND, SELF_APPROVAL_FORBIDDEN, STALE_VALIDATION, STALE_VERSION)
from ..ids import new_id
from . import audit, authz
from .auth import Principal

PROVENANCE = {"user_input", "user_form", "session_profile", "tool", "agent_extracted"}
INVALID_INPUT = dto.INVALID_INPUT
SECRET_RE = dto.SECRET_RE


def _bad(field: str, reason: str, message: str) -> AppError:
    return AppError(INVALID_INPUT, message, 422, field=field, reason=reason)


def require_procedure(procedure) -> str:
    return procedures.get(procedure).name


def require_version(v) -> int:
    """expected_version phải là số nguyên dương; sai kiểu → 422 thay vì lỗi 500 (DATA-01)."""
    if isinstance(v, bool) or v is None:
        raise _bad("expected_version", "REQUIRED", "Thiếu hoặc sai expected_version")
    try:
        n = int(v)
    except (TypeError, ValueError):
        raise _bad("expected_version", "NOT_INTEGER", "expected_version phải là số nguyên") from None
    if n < 1 or (isinstance(v, float) and v != n):
        raise _bad("expected_version", "NOT_INTEGER", "expected_version phải là số nguyên dương")
    return n


def _dynamic_gate(mode: str) -> bool:
    # C0 (bỏ gate nghiệp vụ động) chỉ tồn tại trong sandbox đánh giá.
    return not (mode == "C0" and config.settings.app_env == "eval_sandbox")


def _clean(procedure: str, data: dict) -> dict:
    """Kiểm tra schema ở biên API/công cụ theo DTO canonical của thủ tục (domain/dto.py) — cùng nguồn với schema agent."""
    return dto.clean(procedures.get(procedure).dto, data)


def _clear_dependents(procedure: str, before: dict, data: dict, patch: dict) -> list[str]:
    """DATA-05: đổi trường cha thì xóa trường phụ thuộc không còn nghĩa (không để sót personal_event...)."""
    cleared = []
    if procedure == "leave" and "leave_type" in patch and data.get("leave_type") != "PERSONAL_PAID" and data.get("personal_event"):
        if "personal_event" not in patch:
            data["personal_event"] = None
            cleared.append("personal_event")
    if procedure == "access" and "action" in patch:
        act = data.get("action")
        if act == "GRANT" and data.get("from_role_id") and "from_role_id" not in patch:
            data["from_role_id"] = None
            cleared.append("from_role_id")
        if act == "REVOKE":
            if data.get("role_id") and not data.get("from_role_id"):
                data["from_role_id"], data["role_id"] = data["role_id"], None
            elif data.get("role_id") and "role_id" not in patch:
                data["role_id"] = None
                cleared.append("role_id")
            if data.get("valid_until") and "valid_until" not in patch:
                data["valid_until"] = None
                cleared.append("valid_until")
    return cleared


def phase_of(req: dict) -> str:
    st = req["status"]
    if st == states.UNDER_REVIEW or st == states.SUBMITTED:
        return vctx.APPROVAL
    if st in (states.APPROVED, states.APPLIED_SIMULATED):
        return vctx.APPLY
    return vctx.RESUBMISSION if (req.get("submission_cycle") or 0) > 0 else vctx.NEW_SUBMISSION


def make_ctx(conn, req: dict, phase: str | None = None, decision_at=None) -> vctx.ValidationContext:
    phase = phase or phase_of(req)
    kw: dict = {}
    if phase in (vctx.APPROVAL, vctx.APPLY):
        kw["submitted_at"] = req.get("submitted_at")
        kw["rule_set_id"] = req.get("submitted_rule_set_id")
        if phase == vctx.APPROVAL and req["procedure"] == "leave":
            kw["own_reserved"] = leave_gate.own_reserved_days(conn, req["id"])
            kw["cycle"] = req.get("submission_cycle") or 1
    return vctx.make(conn, phase, request_id=req["id"], dynamic_gate=_dynamic_gate(req["mode"]), decision_at=decision_at, **kw)


def run_gate(conn, req: dict, owner: dict, ctx: vctx.ValidationContext | None = None) -> leave_gate.Validation:
    ctx = ctx or make_ctx(conn, req)
    return procedures.get(req["procedure"]).gate(conn, owner, req["data"], ctx)


def _lock_resources(conn, req: dict) -> None:
    """Khóa đối tượng tài nguyên theo thứ tự cố định (TX-01..04): sổ phép năm của nhân viên; hoặc
    (người hưởng, hệ thống) cho đề nghị quyền. Tuần tự hóa kiểm tra số dư/trùng/xung đột với ghi."""
    d = req["data"]
    if req["procedure"] == "leave":
        d0, _ = leave_gate.parse_iso_date(d.get("start_date"))
        d1, _ = leave_gate.parse_iso_date(d.get("end_date"))
        # Khóa theo nhân viên (mọi năm) để chặn hai đơn trùng ngày gửi song song, rồi khóa sổ phép năm.
        conn.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", (f"leave:{req['owner_id']}",))
        for y in sorted({x.year for x in (d0, d1) if x}):
            conn.execute("INSERT INTO leave_accounts(user_id,leave_year) VALUES (%s,%s) ON CONFLICT DO NOTHING", (req["owner_id"], y))
            conn.execute("SELECT 1 FROM leave_accounts WHERE user_id=%s AND leave_year=%s FOR UPDATE", (req["owner_id"], y))
        # RUI-18: khóa cả các bucket nguồn phép của nhân viên (thứ tự id cố định) để không tiêu thụ song song cùng nguồn.
        conn.execute("SELECT id FROM leave_buckets WHERE user_id=%s ORDER BY id FOR UPDATE", (req["owner_id"],))
    else:
        ben = d.get("beneficiary_id") or req["owner_id"]
        conn.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", (f"access:{ben}:{d.get('system_id')}",))


def _owner(conn, uid: str) -> dict:
    return db.one(conn, "SELECT id, unit_id, full_name FROM users WHERE id=%s", (uid,))


def _history(conn, rid, frm, to, actor: Principal | None, kind: str, version: int, note: str | None = None):
    conn.execute("""INSERT INTO request_history(request_id,from_status,to_status,actor_id,actor_kind,version,note)
                    VALUES (%s,%s,%s,%s,%s,%s,%s)""", (rid, frm, to, actor.id if actor else None, kind, version, note))


def _route_ids(req: dict) -> set[str]:
    return {s["approver_id"] for s in (req.get("route") or [])}


def can_read(p: Principal, req: dict, perms: frozenset[str] | set[str] | None = None) -> bool:
    """Object ACL. `perms` = permission hiệu lực HIỆN TẠI (authz.effective); không có thì suy từ role (tương thích)."""
    if perms is None:
        perms = set()
        if p.has("approver"):
            perms |= {"approvals.assigned.read", "approvals.decide"}
        if p.has("provisioning_sim"):
            perms.add("provisioning.apply")
    if req["owner_id"] == p.id:
        return True
    # Hồ sơ chưa từng gửi (nháp, nháp đã hủy) chỉ người tạo thấy; hồ sơ đã gửi rồi bị người gửi hủy vẫn hiện cho người
    # duyệt/người hưởng quyền để họ thấy trạng thái "Đã hủy".
    never_sent = req["status"] in (states.DRAFT, states.VALIDATED) or (req["status"] == states.CANCELLED and not req.get("submitted_at"))
    if req["procedure"] == "access" and req["data"].get("beneficiary_id") == p.id and not never_sent:
        return True
    if ({"approvals.assigned.read", "approvals.decide"} & set(perms)) and p.id in _route_ids(req) and not never_sent:
        return True
    if "provisioning.apply" in perms and req["procedure"] == "access" and req["status"] in (states.APPROVED, states.APPLIED_SIMULATED):
        return True
    return False


def _load(conn, p: Principal, rid: str, *, for_update: bool = False, write: bool = False, actor_kind="user") -> dict:
    # Đọc: nhận id nội bộ hoặc mã hồ sơ người dùng nhìn thấy (NP-2026-...), kiểm quyền đối tượng như nhau.
    # Ghi: chỉ id nội bộ (mọi câu lệnh ghi phía sau dùng id được truyền vào).
    if write:
        req = db.one(conn, "SELECT * FROM requests WHERE id=%s" + (" FOR UPDATE" if for_update else ""), (rid,))
    else:
        req = db.one(conn, "SELECT * FROM requests WHERE id=%s OR code=%s ORDER BY (id=%s) DESC LIMIT 1" + (" FOR UPDATE" if for_update else ""),
                     (rid, rid, rid))
    allowed = req is not None and (req["owner_id"] == p.id if write else can_read(p, req, authz.effective(conn, p.id).permissions))
    if not allowed:
        log_denied(p, rid, "object_acl", actor_kind)
        # Không phân biệt "không tồn tại" với "không có quyền" để tránh dò hồ sơ.
        raise AppError(NOT_FOUND, "Không tìm thấy hồ sơ trong phạm vi của bạn", 404)
    return req


def log_denied(p: Principal, rid: str | None, reason: str, actor_kind: str = "user", error_code: str | None = None) -> None:
    """Ghi sự kiện bị chặn trong giao dịch RIÊNG để không mất khi giao dịch nghiệp vụ rollback."""
    with db.tx() as c2:
        audit.log(c2, "ACCESS_DENIED", actor_kind, actor_id=p.id, request_id=rid, session_id=p.session_id,
                  decision="DENY", reason=reason, error_code=error_code)


def public(req: dict) -> dict:
    keys = ("id", "procedure", "owner_id", "status", "version", "data", "field_provenance", "last_validation",
            "validated_version", "route", "route_step", "created_via", "mode", "created_at", "updated_at",
            "submitted_at", "code", "submission_cycle", "submitted_rule_set_id")
    return {k: req.get(k) for k in keys}


def create_draft(p: Principal, procedure: str, data: dict, *, via: str, provenance: dict | None = None,
                 mode: str = "C", conversation_id: str | None = None, run_id: str | None = None) -> dict:
    data = _clean(require_procedure(procedure), data)
    prov = {k: v for k, v in (provenance or {}).items() if v in PROVENANCE}
    proc = procedures.get(procedure)
    authz.require_tx(p, proc.create_permission, f"Bạn chưa được cấp quyền lập {proc.label.lower()}")
    rid = new_id(proc.id_prefix)
    with db.tx() as conn:
        conn.execute("""INSERT INTO requests(id,procedure,owner_id,status,data,field_provenance,created_via,mode)
                        VALUES (%s,%s,%s,'DRAFT',%s,%s,%s,%s)""", (rid, procedure, p.id, J(data), J(prov), via, mode))
        _history(conn, rid, None, states.DRAFT, p, "user" if via == "form" else "agent", 1, f"tạo qua {via}")
        audit.log(conn, "STATE_CHANGE", "user" if via == "form" else "agent", actor_id=p.id, request_id=rid,
                  conversation_id=conversation_id, run_id=run_id, mode=mode, state_before=None, state_after=states.DRAFT,
                  session_id=p.session_id)
        return _validate_locked(conn, p, rid, actor_kind="user" if via == "form" else "agent",
                                conversation_id=conversation_id, run_id=run_id)


def get(p: Principal, rid: str) -> dict:
    with db.tx() as conn:
        return public(_load(conn, p, rid))


def list_mine(p: Principal, procedure: str | None = None) -> list[dict]:
    with db.tx() as conn:
        rows = db.all_(conn, """SELECT * FROM requests WHERE owner_id=%s AND (%s::text IS NULL OR procedure=%s)
                                ORDER BY created_at DESC""", (p.id, procedure, procedure))
        return [public(r) for r in rows]


def update_draft(p: Principal, rid: str, expected_version: int, patch: dict, *, source: str = "user_form",
                 actor_kind: str = "user", conversation_id: str | None = None) -> dict:
    with db.tx() as conn:
        req = _load(conn, p, rid, for_update=True, write=True)
        proc = procedures.get(req["procedure"])
        authz.require(conn, p, proc.create_permission, f"Bạn chưa được cấp quyền lập {proc.label.lower()}")
        if req["status"] not in states.EDITABLE:
            raise AppError(INVALID_TRANSITION, f"Hồ sơ ở trạng thái {req['status']} không sửa được", 409)
        if req["version"] != expected_version:
            raise AppError(STALE_VERSION, "Hồ sơ đã được sửa ở nơi khác; tải lại để xem thay đổi", 409,
                           current_version=req["version"])
        patch = _clean(req["procedure"], patch)
        data = {**req["data"], **patch}
        cleared = _clear_dependents(req["procedure"], req["data"], data, patch)
        prov = {**req["field_provenance"], **{k: source for k in patch}}
        for k in cleared:
            prov.pop(k, None)
        new_status = states.DRAFT
        if req["status"] != states.DRAFT:
            states.check_transition(req["procedure"], req["status"], states.DRAFT)
        conn.execute("""UPDATE requests SET data=%s, field_provenance=%s, status=%s, version=version+1,
                        validated_version=NULL, updated_at=now() WHERE id=%s""", (J(data), J(prov), new_status, rid))
        if req["status"] != new_status:
            _history(conn, rid, req["status"], new_status, p, actor_kind, req["version"] + 1, "sửa nội dung: xác nhận cũ hết giá trị")
        audit.log(conn, "DRAFT_UPDATED", actor_kind, actor_id=p.id, request_id=rid, params_redacted={"fields": sorted(patch), "cleared": cleared},
                  state_before=req["status"], state_after=new_status, conversation_id=conversation_id, session_id=p.session_id)
        return _validate_locked(conn, p, rid, actor_kind=actor_kind, conversation_id=conversation_id)


def validate(p: Principal, rid: str, *, actor_kind: str = "user", conversation_id: str | None = None) -> dict:
    with db.tx() as conn:
        _load(conn, p, rid, for_update=True, write=True)
        return _validate_locked(conn, p, rid, actor_kind=actor_kind, conversation_id=conversation_id)


def _validate_locked(conn, p: Principal, rid: str, *, actor_kind: str, conversation_id=None, run_id=None) -> dict:
    req = db.one(conn, "SELECT * FROM requests WHERE id=%s FOR UPDATE", (rid,))
    status = req["status"]
    if status not in (states.DRAFT, states.VALIDATED, states.RETURNED):
        # Hồ sơ đã gửi/đã kết thúc: luồng đăng ký không ghi đè kết quả kiểm tra lúc gửi/duyệt.
        return public(req)
    if status == states.RETURNED:  # STATE-04: kiểm tra lại sau trả bổ sung → quay về nháp của chu kỳ mới
        states.check_transition(req["procedure"], status, states.DRAFT)
        conn.execute("UPDATE requests SET status='DRAFT', version=version+1, validated_version=NULL, updated_at=now() WHERE id=%s", (rid,))
        _history(conn, rid, status, states.DRAFT, p, actor_kind, req["version"] + 1, "kiểm tra lại sau khi trả bổ sung")
        req = db.one(conn, "SELECT * FROM requests WHERE id=%s", (rid,))
        status = states.DRAFT
    v = run_gate(conn, req, _owner(conn, req["owner_id"]))
    vd = v.to_dict()
    if v.readiness == states.READY_TO_SUBMIT:
        new_status, vv = states.VALIDATED, req["version"]
    else:
        new_status, vv = states.DRAFT, None
    conn.execute("UPDATE requests SET last_validation=%s, status=%s, validated_version=%s WHERE id=%s",
                 (J(vd), new_status, vv, rid))
    if new_status != status:
        _history(conn, rid, status, new_status, p, "system", req["version"], f"kiểm tra: {v.readiness}")
    audit.log(conn, "GATE_DECISION", actor_kind, actor_id=p.id, request_id=rid, decision=v.readiness,
              reason=",".join(i.code for i in v.issues) or None, rule_set_id=v.rule_set_id, mode=req["mode"],
              conversation_id=conversation_id, run_id=run_id, session_id=p.session_id,
              sources=[s for i in v.issues for s in i.sources] or None,
              params_redacted={"phase": v.computed.get("validation_phase"), "business_date": v.computed.get("business_date")})
    return public(db.one(conn, "SELECT * FROM requests WHERE id=%s", (rid,)))


def _hash(*parts: Any) -> str:
    return hashlib.sha256(json.dumps(parts, sort_keys=True, default=str).encode()).hexdigest()


def submit(p: Principal, rid: str, expected_version: int, idempotency_key: str, ui_event: str = "SUBMIT_BUTTON") -> dict:
    """Gửi hồ sơ sau khi người dùng bấm 'Gửi đăng ký'. Retry cùng khóa trả cùng kết quả; khác nội dung → xung đột.
    Deadlock/serialization giữa hai giao dịch được thử lại có giới hạn; mỗi lần là một giao dịch nguyên tử (TX-05)."""
    if not idempotency_key or len(idempotency_key) > 100:
        raise AppError(MISSING_FIELDS, "Thiếu Idempotency-Key", 422, field="Idempotency-Key")
    for attempt in range(3):
        try:
            return _submit_once(p, rid, expected_version, idempotency_key, ui_event)
        except (psycopg.errors.DeadlockDetected, psycopg.errors.SerializationFailure):
            if attempt == 2:
                raise AppError("CONCURRENT_UPDATE", "Hệ thống đang xử lý thao tác đồng thời; hãy thử lại", 409) from None
            time.sleep(0.05 * (attempt + 1))
    raise AssertionError("unreachable")


def _submit_once(p: Principal, rid: str, expected_version: int, idempotency_key: str, ui_event: str) -> dict:
    body_hash = _hash(rid, expected_version)
    with db.tx() as conn:
        ins = conn.execute("""INSERT INTO idempotency_keys(user_id,key,scope,request_hash) VALUES (%s,%s,'submit',%s)
                              ON CONFLICT DO NOTHING RETURNING key""", (p.id, idempotency_key, body_hash)).fetchone()
        if ins is None:
            ex = db.one(conn, "SELECT * FROM idempotency_keys WHERE user_id=%s AND scope='submit' AND key=%s", (p.id, idempotency_key))
            if ex["request_hash"] != body_hash:
                raise AppError(IDEMPOTENCY_CONFLICT, "Khóa chống trùng đã dùng cho nội dung khác", 409)
            if ex["response"] is None:
                raise AppError("SUBMIT_IN_PROGRESS", "Lần gửi trước với khóa này đang xử lý; tra cứu lại sau", 409)
            audit.log(conn, "SUBMIT_REPLAYED", "user", actor_id=p.id, request_id=rid, session_id=p.session_id)
            return {**ex["response"], "replayed": True}
        result = _do_submit(conn, p, rid, expected_version, ui_event)
        if result.get("ok"):
            conn.execute("UPDATE idempotency_keys SET status_code=200, response=%s WHERE user_id=%s AND scope='submit' AND key=%s",
                         (J(result), p.id, idempotency_key))
        else:
            conn.execute("DELETE FROM idempotency_keys WHERE user_id=%s AND scope='submit' AND key=%s", (p.id, idempotency_key))
        return result


def submission_status(p: Principal, idempotency_key: str) -> dict | None:
    with db.tx() as conn:
        ex = db.one(conn, "SELECT response FROM idempotency_keys WHERE user_id=%s AND scope='submit' AND key=%s",
                    (p.id, idempotency_key))
        return ex["response"] if ex else None


def _do_submit(conn, p: Principal, rid: str, expected_version: int, ui_event: str) -> dict:
    req = _load(conn, p, rid, for_update=True, write=True)
    if req["status"] in (states.SUBMITTED, states.UNDER_REVIEW, states.APPROVED, states.REJECTED, states.APPLIED_SIMULATED):
        raise AppError("ALREADY_SUBMITTED", f"Hồ sơ đã gửi ({req['code']})", 409, code_value=req["code"], status_value=req["status"])
    if req["version"] != expected_version:
        raise AppError(STALE_VERSION, "Nội dung đã thay đổi sau khi bạn xem; kiểm tra lại trước khi gửi", 409,
                       current_version=req["version"])
    if req["status"] != states.VALIDATED or req["validated_version"] != req["version"]:
        raise AppError(CONFIRMATION_REQUIRED, "Hồ sơ chưa đạt kiểm tra cho phiên bản hiện tại", 409,
                       readiness=(req["last_validation"] or {}).get("readiness"))
    owner = _owner(conn, req["owner_id"])
    _lock_resources(conn, req)
    # MỘT thời điểm quyết định cho toàn bộ lần gửi, lấy SAU khi khóa (TIME-09/10): nếu đã qua nửa đêm kể từ lúc
    # kiểm tra, ngày bắt đầu được so lại với ngày nghiệp vụ mới.
    decision_at = clock.now(conn)
    ctx = make_ctx(conn, req, decision_at=decision_at)
    v = run_gate(conn, req, owner, ctx)
    prev = req["last_validation"] or {}
    if (v.readiness != states.READY_TO_SUBMIT or v.context_hash != prev.get("context_hash")
            or v.rule_set_id != prev.get("rule_set_id")):
        vd = v.to_dict()
        conn.execute("UPDATE requests SET status='DRAFT', validated_version=NULL, last_validation=%s WHERE id=%s", (J(vd), rid))
        _history(conn, rid, req["status"], states.DRAFT, p, "system", req["version"], "kiểm tra lại khi gửi: dữ liệu/quy tắc/ngày đã đổi")
        codes = [i.code for i in v.issues]
        audit.log(conn, "SUBMIT_BLOCKED", "user", actor_id=p.id, request_id=rid, decision=v.readiness, error_code=STALE_VALIDATION,
                  rule_set_id=v.rule_set_id, reason=",".join(codes) or "context_changed", session_id=p.session_id,
                  params_redacted={"phase": ctx.phase, "business_date": ctx.business_date.isoformat()})
        msg = ("Dữ liệu (số dư, lịch, quy tắc, tuyến hoặc ngày hiện tại) đã thay đổi so với lần kiểm tra trước. "
               "Hồ sơ được giữ ở bản nháp để bạn xem lại.")
        if "PAST_LEAVE_DATE" in codes:
            msg = next(i.message for i in v.issues if i.code == "PAST_LEAVE_DATE") + " Hồ sơ chưa được gửi và không giữ chỗ phép."
        return {"ok": False, "error": {"code": STALE_VALIDATION, "message": msg, "issue_codes": codes, "validation": vd}}
    conf_id = new_id("XN")
    conn.execute("""INSERT INTO submit_confirmations(id,request_id,user_id,content_version,rule_set_id,context_hash,ui_event,result)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,'ACCEPTED')""", (conf_id, rid, p.id, req["version"], v.rule_set_id, v.context_hash, ui_event))
    code = req["code"]
    if code is None:  # gửi lại sau trả bổ sung giữ mã cũ
        seq = conn.execute("SELECT nextval('request_code_seq') n").fetchone()["n"]
        prefix = procedures.get(req["procedure"]).code_prefix
        code = f"{prefix}-{decision_at.year}-{seq:06d}"
    route = v.computed.get("route") or []
    newv = req["version"] + 1
    cycle = (req.get("submission_cycle") or 0) + 1
    conn.execute("""UPDATE requests SET status='UNDER_REVIEW', version=%s, route=%s, route_step=1, submitted_at=%s,
                    code=%s, last_validation=%s, submission_cycle=%s, submitted_rule_set_id=%s, updated_at=now() WHERE id=%s""",
                 (newv, J(route), decision_at, code, J(v.to_dict()), cycle, v.rule_set_id, rid))
    _history(conn, rid, req["status"], states.SUBMITTED, p, "user", newv, f"xác nhận {conf_id} (chu kỳ {cycle})")
    _history(conn, rid, states.SUBMITTED, states.UNDER_REVIEW, None, "system", newv, "chuyển tới người duyệt bước 1")
    if req["procedure"] == "leave" and req["data"].get("leave_type") == "ANNUAL":
        year = int(str(req["data"]["start_date"])[:4])
        if v.computed.get("balance_model") == "bucket":  # giữ chỗ theo từng bucket/ngày (RUI-15)
            leave_balance.write(conn, rid, cycle, req["owner_id"], year, "RESERVE",
                                [{**a, "days": Decimal(str(a["days"]))} for a in v.computed["allocation_plan"]], "giữ chỗ khi gửi")
        else:
            conn.execute("""INSERT INTO leave_ledger(user_id,leave_year,entry_type,days,request_id,note,cycle)
                            VALUES (%s,%s,'RESERVE',%s,%s,'giữ chỗ khi gửi',%s)""",
                         (req["owner_id"], year, -v.computed["working_days"], rid, cycle))
    from .experiment import on_submitted
    on_submitted(conn, p.id, rid)  # nếu đang chạy nhiệm vụ thực nghiệm: ghi mốc kết thúc trong cùng giao dịch
    audit.log(conn, "STATE_CHANGE", "user", actor_id=p.id, request_id=rid, state_before=req["status"], state_after=states.UNDER_REVIEW,
              decision="SUBMITTED", rule_set_id=v.rule_set_id, session_id=p.session_id, mode=req["mode"],
              params_redacted={"phase": ctx.phase, "business_date": ctx.business_date.isoformat(), "cycle": cycle})
    return {"ok": True, "request_id": rid, "code": code, "status": states.UNDER_REVIEW, "version": newv,
            "confirmation_id": conf_id, "route": route, "submitted_at": decision_at.isoformat(),
            "business_date": ctx.business_date.isoformat()}


def _release(conn, req: dict, to_use: bool) -> None:
    """RESERVE → RELEASE (+USE khi duyệt) đúng MỘT lần mỗi chu kỳ gửi (BAL-08, unique index chu kỳ)."""
    if req["procedure"] != "leave" or req["data"].get("leave_type") != "ANNUAL":
        return
    y = int(str(req["data"]["start_date"])[:4])
    cycle = req.get("submission_cycle") or 1
    by_bucket = leave_balance.held(conn, req["id"], cycle)
    if by_bucket:  # hoàn/dùng đúng bucket gốc; bucket đã hết hạn vẫn nhận RELEASE nhưng không dùng lại được (RUI-17)
        leave_balance.write(conn, req["id"], cycle, req["owner_id"], y, "RELEASE", by_bucket, "giải phóng giữ chỗ")
        if to_use:
            leave_balance.write(conn, req["id"], cycle, req["owner_id"], y, "USE", by_bucket, "đã duyệt")
        return
    held = leave_gate.own_reserved_days(conn, req["id"])
    if held <= 0:
        return
    conn.execute("""INSERT INTO leave_ledger(user_id,leave_year,entry_type,days,request_id,note,cycle)
                    VALUES (%s,%s,'RELEASE',%s,%s,%s,%s)""", (req["owner_id"], y, held, req["id"], "giải phóng giữ chỗ", cycle))
    if to_use:
        conn.execute("""INSERT INTO leave_ledger(user_id,leave_year,entry_type,days,request_id,note,cycle)
                        VALUES (%s,%s,'USE',%s,%s,%s,%s)""", (req["owner_id"], y, -held, req["id"], "đã duyệt", cycle))


# ---------------- Truy vấn danh sách theo PHẠM VI (dùng chung cho UI và agent) ----------------
SCOPES = {
    "MY_APPROVAL_QUEUE": "Hồ sơ đang đến lượt bạn duyệt ở bước hiện tại",
    "MY_SUBMITTED_PENDING": "Hồ sơ bạn đã gửi, đang chờ người khác xử lý",
    "MY_REQUESTS": "Hồ sơ của bạn",
}
_SCOPE_SQL = {
    "MY_APPROVAL_QUEUE": ("r.status='UNDER_REVIEW' AND r.route -> (r.route_step-1) ->> 'approver_id' = %(uid)s", "approvals.assigned.read"),
    "MY_SUBMITTED_PENDING": ("r.owner_id = %(uid)s AND r.status IN ('SUBMITTED','UNDER_REVIEW')", "requests.own.read"),
    "MY_REQUESTS": ("r.owner_id = %(uid)s", "requests.own.read"),
}


def _cursor_encode(row: dict) -> str:
    import base64
    raw = json.dumps([row["sort_at"].isoformat(), row["id"]])
    return base64.urlsafe_b64encode(raw.encode()).decode().rstrip("=")


def _cursor_decode(c: str | None):
    if not c:
        return None
    import base64
    try:
        at, rid = json.loads(base64.urlsafe_b64decode(c + "=" * (-len(c) % 4)).decode())
        return at, str(rid)
    except Exception:  # noqa: BLE001
        raise AppError(INVALID_INPUT, "cursor không hợp lệ", 422, field="cursor", reason="BAD_CURSOR") from None


def query_scope(conn, p: Principal, scope: str, *, page_size: int = 10, cursor: str | None = None,
                statuses: list[str] | None = None, procedure: str | None = None) -> dict:
    """Một trang danh sách + TỔNG CHÍNH XÁC cùng phạm vi/bộ lọc, thứ tự ổn định (sort_at, id) và cursor keyset.
    Kiểm quyền của phạm vi TRƯỚC khi truy vấn: không có quyền → FORBIDDEN (không biến thành danh sách rỗng)."""
    if scope not in _SCOPE_SQL:
        raise AppError(INVALID_INPUT, "Phạm vi không hỗ trợ", 422, field="scope", reason="UNSUPPORTED_SCOPE")
    where, perm = _SCOPE_SQL[scope]
    authz.require(conn, p, perm, "Bạn không có quyền xem phạm vi hồ sơ này")
    page_size = max(1, min(int(page_size or 10), 50))
    args: dict = {"uid": p.id}
    filt = where
    if statuses:
        filt += " AND r.status = ANY(%(st)s)"
        args["st"] = list(statuses)
    if procedure:
        filt += " AND r.procedure = %(proc)s"
        args["proc"] = procedure
    sort = "coalesce(r.submitted_at, r.created_at)"
    total = db.one(conn, f"SELECT count(*) n FROM requests r WHERE {filt}", args)["n"]
    cur = _cursor_decode(cursor)
    page_filt = filt
    if cur:
        page_filt += f" AND ({sort}, r.id) > (%(cat)s::timestamptz, %(cid)s)"
        args.update(cat=cur[0], cid=cur[1])
    rows = db.all_(conn, f"""SELECT r.*, {sort} AS sort_at, u.full_name AS owner_name FROM requests r JOIN users u ON u.id=r.owner_id
                             WHERE {page_filt} ORDER BY {sort}, r.id LIMIT %(lim)s""", {**args, "lim": page_size + 1})
    has_more = len(rows) > page_size
    rows = rows[:page_size]
    return {"scope": scope, "scope_label": SCOPES[scope], "total": total, "items": rows, "has_more": has_more,
            "next_cursor": _cursor_encode(rows[-1]) if has_more and rows else None, "page_size": page_size,
            "observed_at": clock.now(conn).isoformat()}


def approvals_inbox(p: Principal) -> list[dict]:
    """Hàng đợi duyệt cho trang Phê duyệt (UI) — CÙNG truy vấn với thao tác agent approvals.list_assigned_pending."""
    with db.tx() as conn:
        if not authz.effective(conn, p.id).has("approvals.assigned.read"):
            return []  # trang UI chỉ hiện khi có quyền; agent dùng query_scope để phân biệt FORBIDDEN với rỗng
        out, cursor = [], None
        while True:
            pg = query_scope(conn, p, "MY_APPROVAL_QUEUE", page_size=50, cursor=cursor)
            out += [{**public(r), "owner_name": r["owner_name"]} for r in pg["items"]]
            if not pg["has_more"]:
                return out
            cursor = pg["next_cursor"]


def decide(p: Principal, rid: str, decision: str, reason: str | None, expected_version: int) -> dict:
    decision = (decision or "").upper() if isinstance(decision, str) else ""
    if decision not in ("APPROVE", "REJECT", "RETURN"):
        raise AppError(MISSING_FIELDS, "Quyết định không hợp lệ", 422, field="decision")
    if reason is not None and not isinstance(reason, str):
        raise _bad("reason", "NOT_STRING", "Lý do phải là chuỗi")
    if decision in ("REJECT", "RETURN") and not (reason or "").strip():
        raise AppError(MISSING_FIELDS, "Cần nêu lý do khi từ chối/trả lại", 422, field="reason")
    with db.tx() as conn:
        req = db.one(conn, "SELECT * FROM requests WHERE id=%s FOR UPDATE", (rid,))
        if req is None or not can_read(p, req, authz.effective(conn, p.id).permissions):
            log_denied(p, rid, "object_acl", "approver")
            raise AppError(NOT_FOUND, "Không tìm thấy hồ sơ trong phạm vi của bạn", 404)
        authz.require(conn, p, "approvals.decide", "Tài khoản không có quyền phê duyệt")
        if p.id == req["owner_id"] or p.id == req["data"].get("beneficiary_id"):
            log_denied(p, rid, "self_approval", "approver", SELF_APPROVAL_FORBIDDEN)
            raise AppError(SELF_APPROVAL_FORBIDDEN, "Không được tự duyệt hồ sơ của mình", 403)
        if req["status"] != states.UNDER_REVIEW:
            msg = "Người gửi đã hủy hồ sơ này" if req["status"] == states.CANCELLED else f"Hồ sơ đang ở trạng thái {req['status']}"
            raise AppError(INVALID_TRANSITION, msg, 409, request_status=req["status"])
        route = req["route"] or []
        if not (1 <= req["route_step"] <= len(route)):
            raise AppError("ROUTE_INVALID", "Tuyến duyệt của hồ sơ không hợp lệ; cần chuyên viên xử lý", 409)
        step = route[req["route_step"] - 1]
        if step["approver_id"] != p.id:
            log_denied(p, rid, "wrong_route_step", "approver", NOT_AUTHORIZED)
            raise AppError(NOT_AUTHORIZED, "Bạn không phải người duyệt của bước hiện tại", 403)
        if req["version"] != expected_version:
            raise AppError(STALE_VERSION, "Hồ sơ đã thay đổi", 409, current_version=req["version"])
        cycle = req.get("submission_cycle") or 1
        if decision == "APPROVE":
            # APPROVAL phase (TIME-11, BAL-07): căn cứ ngày GỬI, bộ quy tắc lúc gửi, loại giữ chỗ của chính hồ sơ.
            _lock_resources(conn, req)
            ctx = make_ctx(conn, req, vctx.APPROVAL)
            v = run_gate(conn, req, _owner(conn, req["owner_id"]), ctx)
            blocking = [i for i in v.issues if i.level in (states.INVALID, states.NEEDS_INFO, states.NEEDS_REVIEW)]
            if blocking:
                with db.tx() as c2:  # giao dịch riêng: giữ dấu vết khi giao dịch duyệt rollback
                    audit.log(c2, "APPROVAL_BLOCKED", "approver", actor_id=p.id, request_id=rid, decision=v.readiness,
                              error_code="APPROVAL_PRECHECK_FAILED", reason=",".join(i.code for i in blocking), rule_set_id=v.rule_set_id,
                              params_redacted={"phase": ctx.phase, "reference_date": ctx.reference_date.isoformat()})
                raise AppError("APPROVAL_PRECHECK_FAILED",
                               "Kiểm tra lại khi duyệt không đạt; có thể trả lại hoặc từ chối kèm lý do.", 409,
                               issues=[i.to_dict() for i in blocking], readiness=v.readiness, validation_phase=ctx.phase)
        conn.execute("""INSERT INTO approvals(request_id,step,approver_id,decision,reason,cycle,request_version)
                        VALUES (%s,%s,%s,%s,%s,%s,%s)""", (rid, req["route_step"], p.id, decision, reason, cycle, req["version"]))
        newv = req["version"] + 1
        to, next_step = None, req["route_step"]
        if decision == "APPROVE":
            if req["route_step"] < len(route):
                next_step = req["route_step"] + 1
                to = states.UNDER_REVIEW
            else:
                to = states.APPROVED
                _release(conn, req, to_use=True)
        elif decision == "REJECT":
            to = states.REJECTED
            _release(conn, req, to_use=False)
        else:
            to = states.RETURNED
            _release(conn, req, to_use=False)
        if to != states.UNDER_REVIEW:
            states.check_transition(req["procedure"], req["status"], to)
        conn.execute("UPDATE requests SET status=%s, version=%s, route_step=%s, updated_at=now() WHERE id=%s",
                     (to, newv, next_step, rid))
        _history(conn, rid, req["status"], to, p, "approver", newv, f"{decision} bước {req['route_step']} (chu kỳ {cycle}): {reason or ''}".strip())
        audit.log(conn, "STATE_CHANGE", "approver", actor_id=p.id, request_id=rid, decision=decision,
                  state_before=req["status"], state_after=to)
        return public(db.one(conn, "SELECT * FROM requests WHERE id=%s", (rid,)))


def cancel(p: Principal, rid: str, expected_version: int, actor_kind: str = "user", reason: str | None = None,
           allow_submitted: bool = False) -> dict:
    """Hủy hồ sơ của chính người gửi.
    - Nháp (DRAFT/VALIDATED/RETURNED): người dùng hoặc trợ lý.
    - Đã gửi nhưng CHƯA duyệt xong (SUBMITTED/UNDER_REVIEW, kể cả đã qua một số bước): chỉ người gửi tự bấm (allow_submitted);
      giải phóng phép năm đang giữ chỗ, lưu lý do, giữ nguyên lịch sử các bước đã duyệt.
    - Đã duyệt xong / từ chối / đã áp dụng / đã hủy: không hủy được trên ứng dụng."""
    reason = (reason or "").strip()[:500] or None
    with db.tx() as conn:
        req = _load(conn, p, rid, for_update=True, write=True)   # khóa dòng: tuần tự với thao tác duyệt cùng lúc
        st = req["status"]
        if st in states.WITHDRAWABLE and not allow_submitted:
            raise AppError("HUMAN_ONLY", "Hủy yêu cầu đã gửi do người gửi tự thực hiện trên trang Hồ sơ của tôi", 403)
        if st not in states.DRAFT_LIKE and st not in states.WITHDRAWABLE:
            msg = {states.APPROVED: "Hồ sơ đã được duyệt xong nên không hủy được trên ứng dụng; nếu cần thay đổi, hãy liên hệ người duyệt hoặc bộ phận nhân sự.",
                   states.APPLIED_SIMULATED: "Quyền đã được áp dụng nên không hủy được; hãy gửi đề nghị thu hồi quyền.",
                   states.REJECTED: "Hồ sơ đã bị từ chối, không cần hủy.", states.CANCELLED: "Hồ sơ đã được hủy trước đó."}.get(st, f"Không hủy được hồ sơ ở trạng thái {st}.")
            raise AppError(INVALID_TRANSITION, msg, 409, request_status=st)
        if req["version"] != expected_version:
            raise AppError(STALE_VERSION, "Hồ sơ vừa thay đổi (có thể người duyệt vừa xử lý); hãy tải lại để xem trạng thái mới", 409,
                           current_version=req["version"])
        states.check_transition(req["procedure"], st, states.CANCELLED)
        approved_steps = []
        if st in states.WITHDRAWABLE:
            _release(conn, req, to_use=False)   # trả lại phép năm đang giữ chỗ của chu kỳ hiện tại
            approved_steps = [r["step"] for r in db.all_(conn, """SELECT step FROM approvals WHERE request_id=%s AND cycle=%s
                                                                    AND decision='APPROVE' ORDER BY step""",
                                                          (rid, req.get("submission_cycle") or 1))]
        newv = req["version"] + 1
        conn.execute("UPDATE requests SET status='CANCELLED', version=%s, updated_at=now() WHERE id=%s", (newv, rid))
        note = ("người gửi hủy khi chưa duyệt xong" + (f" (đã duyệt bước {', '.join(map(str, approved_steps))})" if approved_steps else "")
                + (f": {reason}" if reason else "")) if st in states.WITHDRAWABLE else reason
        _history(conn, rid, st, states.CANCELLED, p, actor_kind, newv, note)
        audit.log(conn, "STATE_CHANGE", actor_kind, actor_id=p.id, request_id=rid, state_before=st, state_after="CANCELLED",
                  decision="WITHDRAWN" if st in states.WITHDRAWABLE else "CANCELLED", reason=reason,
                  params_redacted={"approved_steps": approved_steps})
        return public(db.one(conn, "SELECT * FROM requests WHERE id=%s", (rid,)))


def _apply_preflight(conn, req: dict, today) -> list[dict]:
    """APPLY phase (ACCESS-10..12, TX-04): đủ phê duyệt của chu kỳ hiện tại, catalog/phạm vi còn đúng, hạn chưa qua,
    trạng thái quyền giả lập vẫn như lúc đề nghị. Không upsert im lặng."""
    d = req["data"]
    ben = d.get("beneficiary_id") or req["owner_id"]
    act, sys_id = d.get("action"), d.get("system_id")
    problems = []
    cycle = req.get("submission_cycle") or 1
    route = req["route"] or []
    ok_steps = {r["step"] for r in db.all_(conn, "SELECT step FROM approvals WHERE request_id=%s AND cycle=%s AND decision='APPROVE'",
                                           (req["id"], cycle))}
    if not route or ok_steps != set(range(1, len(route) + 1)):
        problems.append({"code": "APPROVALS_INCOMPLETE", "message": "Chưa đủ phê duyệt của chu kỳ gửi hiện tại."})
    target = d.get("role_id") if act in ("GRANT", "CHANGE") else (d.get("from_role_id") or d.get("role_id"))
    role = db.one(conn, "SELECT * FROM access_roles WHERE system_id=%s AND id=%s", (sys_id, target))
    if role is None:
        problems.append({"code": "ROLE_NOT_IN_CATALOG", "message": "Nhóm quyền không còn trong danh mục."})
    grants = access_gate.current_grants(conn, ben, sys_id, today)
    if act in ("GRANT", "CHANGE") and role is not None:
        ben_unit = db.one(conn, "SELECT unit_id FROM users WHERE id=%s", (ben,))
        if role["allowed_units"] and (ben_unit is None or ben_unit["unit_id"] not in role["allowed_units"]):
            problems.append({"code": "ROLE_OUT_OF_SCOPE", "message": "Người hưởng quyền không còn thuộc phạm vi đơn vị của nhóm quyền."})
        vu, _ = leave_gate.parse_iso_date(d.get("valid_until"))
        if vu is not None and vu < today:
            problems.append({"code": "VALID_UNTIL_PAST", "message": f"Thời hạn {leave_gate.fmt(vu)} đã qua; không tạo quyền đã hết hạn."})
        if role["max_days"] is not None and (vu is None or (vu - today).days > role["max_days"]):
            problems.append({"code": "VALID_UNTIL_OUT_OF_RANGE", "message": "Thời hạn không còn trong giới hạn của nhóm quyền tại thời điểm áp dụng."})
        if target in grants:
            problems.append({"code": "TARGET_ALREADY_GRANTED", "message": "Người hưởng quyền đã có quyền đích còn hiệu lực."})
    if act == "CHANGE" and d.get("from_role_id") not in grants:
        problems.append({"code": "CURRENT_ROLE_NOT_FOUND", "message": "Quyền hiện tại cần thay đổi không còn hiệu lực."})
    if act == "REVOKE" and target not in grants:
        problems.append({"code": "NOTHING_TO_REVOKE", "message": "Không còn quyền hiệu lực để thu hồi."})
    return problems


def apply_simulated(p: Principal, rid: str) -> dict:
    """Dịch vụ RIÊNG áp dụng quyền vào CSDL giả lập sau khi đề nghị đã được duyệt. Tác tử không có công cụ này."""
    authz.require_tx(p, "provisioning.apply", "Chỉ dịch vụ áp dụng quyền được thực hiện")
    with db.tx() as conn:
        req = db.one(conn, "SELECT * FROM requests WHERE id=%s FOR UPDATE", (rid,))
        if req is None or req["procedure"] != "access":
            raise AppError(NOT_FOUND, "Không tìm thấy đề nghị", 404)
        states.check_transition("access", req["status"], states.APPLIED_SIMULATED)
        _lock_resources(conn, req)  # tuần tự hóa với apply/submit khác cùng (người hưởng, hệ thống)
        today = clock.today(conn)
        problems = _apply_preflight(conn, req, today)
        if problems:
            with db.tx() as c2:  # giữ dấu vết kể cả khi giao dịch chính rollback
                audit.log(c2, "APPLY_BLOCKED", "provisioning_sim", actor_id=p.id, request_id=rid, error_code="APPLY_PRECHECK_FAILED",
                          reason=",".join(x["code"] for x in problems), state_before=req["status"], state_after=req["status"])
            raise AppError("APPLY_PRECHECK_FAILED", "Kiểm tra trước khi áp dụng không đạt; không thay đổi quyền.", 409,
                           problems=problems, business_date=today.isoformat())
        d = req["data"]
        ben = d.get("beneficiary_id") or req["owner_id"]
        if d["action"] in ("GRANT", "CHANGE"):
            if d["action"] == "CHANGE":
                conn.execute("""UPDATE simulated_grants SET status='REVOKED', source=%s, updated_at=now()
                                WHERE user_id=%s AND system_id=%s AND role_id=%s""", (f"request:{rid}", ben, d["system_id"], d["from_role_id"]))
            conn.execute("""INSERT INTO simulated_grants(user_id,system_id,role_id,status,source,valid_until)
                            VALUES (%s,%s,%s,'ACTIVE',%s,%s)
                            ON CONFLICT (user_id,system_id,role_id) DO UPDATE SET status='ACTIVE', source=EXCLUDED.source,
                            valid_until=EXCLUDED.valid_until, updated_at=now()""",
                         (ben, d["system_id"], d["role_id"], f"request:{rid}", d.get("valid_until")))
        else:
            conn.execute("""UPDATE simulated_grants SET status='REVOKED', source=%s, updated_at=now()
                            WHERE user_id=%s AND system_id=%s AND role_id=%s""",
                         (f"request:{rid}", ben, d["system_id"], d.get("from_role_id") or d.get("role_id")))
        newv = req["version"] + 1
        conn.execute("UPDATE requests SET status='APPLIED_SIMULATED', version=%s, updated_at=now() WHERE id=%s", (newv, rid))
        _history(conn, rid, req["status"], states.APPLIED_SIMULATED, p, "provisioning_sim", newv, "đã áp dụng quyền")
        audit.log(conn, "STATE_CHANGE", "provisioning_sim", actor_id=p.id, request_id=rid, state_before=req["status"],
                  state_after=states.APPLIED_SIMULATED, params_redacted={"business_date": today.isoformat()})
        return public(db.one(conn, "SELECT * FROM requests WHERE id=%s", (rid,)))


def history(p: Principal, rid: str) -> list[dict]:
    with db.tx() as conn:
        _load(conn, p, rid)
        return db.all_(conn, "SELECT from_status,to_status,actor_id,actor_kind,version,note,at FROM request_history WHERE request_id=%s ORDER BY id", (rid,))


def delete_request(p: Principal, rid: str, expected_version: int) -> dict:
    """RUI-27: 'xóa' trên giao diện KHÔNG xóa vật lý. Nháp → hủy mềm (giữ lịch sử); hồ sơ đã gửi/đã duyệt → từ chối,
    không đụng approvals/ledger/history."""
    with db.tx() as conn:
        req = _load(conn, p, rid, for_update=True, write=True)
        if req["status"] not in (states.DRAFT, states.VALIDATED, states.RETURNED):
            with db.tx() as c2:
                audit.log(c2, "DELETE_REFUSED", "user", actor_id=p.id, request_id=rid, error_code="ACTION_NOT_SUPPORTED",
                          state_before=req["status"], state_after=req["status"])
            raise AppError("ACTION_NOT_SUPPORTED", f"Hồ sơ ở trạng thái {req['status']} không xóa/hủy/sửa được trong phiên bản này; "
                           "cần quy trình điều chỉnh và duyệt lại (chưa hỗ trợ).", 409, status_value=req["status"])
    r = cancel(p, rid, expected_version)
    return {**r, "note": "Đã hủy bản nháp (không xóa vật lý; lịch sử được giữ)."}
