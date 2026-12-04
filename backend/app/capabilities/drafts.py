"""Thư viện handler nháp dùng chung cho module có thủ tục hồ sơ (gọi service hồ sơ thật — cùng validation/gate/ACL
với form). Module chỉ cần bind handler_key của mình tới các hàm này với tên thủ tục."""
from __future__ import annotations

from .. import db
from ..domain import context as vctx, procedures
from ..services import requests as rq
from .bindings import ExecContext
from .results import validation_summary


def create(procedure: str, ectx: ExecContext, a: dict) -> dict:
    tc = ectx.tool_ctx
    fields = {k: v for k, v in (a.get("fields") or {}).items() if v not in (None, "")}
    req = rq.create_draft(ectx.principal, procedure, fields, via="agent", provenance={k: "agent_extracted" for k in fields},
                          mode=ectx.mode, conversation_id=getattr(tc, "conversation_id", None), run_id=getattr(tc, "run_id", None))
    if tc is not None:
        tc.last_draft_id = req["id"]
    return {"data": validation_summary(req), "meta": {"source": "requests.create_draft", "freshness": "LIVE"}}


def update(procedure: str, ectx: ExecContext, a: dict) -> dict:
    tc = ectx.tool_ctx
    cur = rq.get(ectx.principal, a["draft_id"])
    if cur["procedure"] != procedure:
        from ..errors import AppError
        raise AppError("VALIDATION_ERROR", "Bản nháp không thuộc thủ tục của thao tác này", 422, field="draft_id")
    req = rq.update_draft(ectx.principal, a["draft_id"], rq.require_version(a.get("expected_version")), dict(a.get("fields") or {}),
                          source="agent_extracted", actor_kind="agent", conversation_id=getattr(tc, "conversation_id", None))
    if tc is not None:
        tc.last_draft_id = req["id"]
    return {"data": validation_summary(req), "meta": {"source": "requests.update_draft", "freshness": "LIVE"}}


def precheck(procedure: str, ectx: ExecContext, a: dict) -> dict:
    """Kiểm tra CHỈ ĐỌC (cùng gate server, phase NEW_SUBMISSION, đồng hồ backend). Không tạo/sửa hồ sơ."""
    fields = rq._clean(procedure, {k: v for k, v in (a.get("fields") or {}).items() if v not in (None, "")})
    p = ectx.principal
    with db.tx() as conn:
        owner = db.one(conn, "SELECT id, unit_id, full_name FROM users WHERE id=%s", (p.id,))
        c = vctx.make(conn, vctx.NEW_SUBMISSION, dynamic_gate=rq._dynamic_gate(ectx.mode))
        v = procedures.get(procedure).gate(conn, owner, fields, c).to_dict()
    out = validation_summary({"id": None, "version": None, "status": "NOT_CREATED", "last_validation": v, "procedure": procedure})
    out.pop("draft_id"), out.pop("draft_version")
    out["fields"] = fields
    return {"data": out, "meta": {"source": f"{procedure}.gate (chỉ đọc)", "freshness": "LIVE"}}


def validate(ectx: ExecContext, a: dict) -> dict:
    tc = ectx.tool_ctx
    return {"data": validation_summary(rq.validate(ectx.principal, a["draft_id"], actor_kind="agent",
                                                   conversation_id=getattr(tc, "conversation_id", None))),
            "meta": {"source": "requests.validate", "freshness": "LIVE"}}


def fields_schema(procedure: str, required: tuple[str, ...] = (), extra: dict | None = None, extra_required: tuple[str, ...] = ()) -> dict:
    """Input schema: {"fields": <DTO canonical>} — tham chiếu DTO, không chép schema."""
    props = {"fields": {"x-dto": {"procedure": procedure, "required": list(required)}}}
    props.update(extra or {})
    return {"type": "object", "properties": props, "required": ["fields", *extra_required], "additionalProperties": False}


DRAFT_REF = {"draft_id": {"type": "string", "pattern": "^[A-Za-z0-9-]{3,40}$"},
             "expected_version": {"type": "integer", "minimum": 1, "description": "Phiên bản hiện tại của bản nháp (chống ghi đè)."}}
