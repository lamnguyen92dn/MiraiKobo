"""Dispatcher chung cho MỌI runtime (mock, openai-direct, harness/MCP): discover → describe → execute.

Execute luôn: kiểm phiên → dựng danh mục hiệu lực TỪ QUYỀN HIỆN TẠI → operation phải được phép khám phá → khả dụng
→ actor/mode cho phép → contract/revision khớp → tham số hợp lệ theo descriptor chính thức → (UI) frontend hỗ trợ →
gọi adapter (local/internal) → KIỂM QUYỀN LẦN NỮA trước khi giao kết quả → envelope có scope/nguồn/độ mới/số lượng
+ provenance + vết kiểm toán. Danh tính/phạm vi do server gắn, không do mô hình điền."""
from __future__ import annotations

import hashlib
import json
import time

from .. import clock, db
from ..db import J
from ..errors import AppError
from ..services import audit
from . import adapters, bindings, effective, jsonschema_lite as js, retrieval
from .bindings import ExecContext

STATUS_MAP = {401: "UNAUTHENTICATED", 403: "FORBIDDEN", 404: "NOT_FOUND", 409: "CONFLICT", 422: "VALIDATION_ERROR",
              503: "UNAVAILABLE", 504: "TIMEOUT", 502: "UNAVAILABLE"}
TOP_CODES = {"FORBIDDEN", "UNAUTHENTICATED", "UNSUPPORTED", "DISABLED", "UNAVAILABLE", "TIMEOUT", "PARTIAL", "CONTRACT_CHANGED",
             "VALIDATION_ERROR", "CONFLICT", "NOT_FOUND", "HUMAN_ONLY", "MODE_NOT_ALLOWED", "UI_NOT_AVAILABLE", "DESCRIBE_REQUIRED"}
MESSAGES = {
    "UNSUPPORTED": "Không có thao tác này trong phạm vi chức năng của bạn.",
    "DISABLED": "Chức năng đang tạm tắt.",
    "UNAVAILABLE": "Chức năng tạm thời không khả dụng (dịch vụ chưa sẵn sàng).",
    "HUMAN_ONLY": "Thao tác này chỉ người dùng tự thực hiện trên giao diện sau khi xác nhận; trợ lý không thực hiện thay.",
    "MODE_NOT_ALLOWED": "Chế độ hội thoại hiện tại không cho phép trợ lý thực hiện loại thao tác này.",
    "CONTRACT_CHANGED": "Contract của thao tác đã thay đổi; cần gọi describe_operation để lấy contract mới rồi lập lại tham số.",
    "DESCRIBE_REQUIRED": "Cần gọi describe_operation trong lượt này trước khi thực thi.",
    "UI_NOT_AVAILABLE": "Giao diện của chức năng này chưa có hoặc chưa tương thích trên trình duyệt hiện tại; dữ liệu vẫn đọc được nếu có quyền.",
}


def _err(op_id: str | None, code: str, message: str | None = None, *, retryable: bool = False, **extra) -> dict:
    return {"status": "ERROR", "operation_id": op_id, "error": {"code": code, "message": message or MESSAGES.get(code, code),
                                                                  "retryable": retryable, **extra}}


def _ui_adapters(tool_ctx) -> dict | None:
    ui = getattr(tool_ctx, "ui_context", None) or {}
    a = ui.get("adapters")
    return {str(k): str(v) for k, v in a.items()} if isinstance(a, dict) else None


def _ec(conn, tool_ctx):
    return effective.build(conn, tool_ctx.principal, tool_ctx.mode, _ui_adapters(tool_ctx))


# ---------------- discover ----------------
def discover(tool_ctx, query: str | None = None, limit: int = 8, cursor: str | None = None) -> dict:
    limit = max(1, min(int(limit or 8), 20))
    offset = int(cursor) if cursor and str(cursor).isdigit() else 0
    with db.tx() as conn:
        ec = _ec(conn, tool_ctx)
        caps = [c for c in ec.caps if any(ec.ops[o].executable or ec.ops[o].exec_reason == "HUMAN_ONLY" for o in c["operation_ids"])]
        if query and query.strip():
            ranked = retrieval.rank(query, caps, limit=len(caps), min_score=1.0)
            picked = [(s, c) for s, c in ranked]
            mode_note = "ranked"
        else:
            picked = [(0.0, c) for c in sorted(caps, key=lambda c: c["id"])]
            mode_note = "browse"
        page = picked[offset: offset + limit]
        items = []
        for s, c in page:
            ops = []
            for oid in c["operation_ids"]:
                v = ec.ops[oid]
                ops.append({"operation_id": oid, "kind": v.op["kind"], "title": v.op["title"], "available": v.available,
                            "agent_executable": v.executable, "reason": v.reason or v.exec_reason})
            items.append({"capability_id": c["id"], "title": c["title"], "description": c["description"], "score": s,
                          "available": c["available"], "limits": c.get("limits"), "operations": ops})
        res = {"status": "SUCCESS", "meta": {"query": query, "match": mode_note, "returned_count": len(items),
                                             "total": len(picked), "total_is_exact": True,
                                             "has_more": offset + limit < len(picked),
                                             "next_cursor": str(offset + limit) if offset + limit < len(picked) else None,
                                             "catalog_revision": ec.catalog_revision, "permission_revision": ec.permission_revision,
                                             "note": "Chỉ gồm chức năng bạn có quyền khám phá; không có kết quả nghĩa là không có chức năng phù hợp trong phạm vi được phép."},
               "data": {"capabilities": items}}
        _trace(conn, tool_ctx, "CAPABILITY_DISCOVER", None, ec, {"query_len": len(query or ""), "returned": len(items)}, "SUCCESS")
        return res


# ---------------- describe ----------------
def describe(tool_ctx, operation_id: str) -> dict:
    with db.tx() as conn:
        ec = _ec(conn, tool_ctx)
        d = effective.describe(conn, ec, str(operation_id or ""))
        if d is None:
            _trace(conn, tool_ctx, "OPERATION_DESCRIBE", operation_id, ec, {}, "UNSUPPORTED")
            return _err(operation_id, "UNSUPPORTED")
        described = getattr(tool_ctx, "described", None)
        if described is not None:
            described[d["operation_id"]] = d["descriptor_revision"]
        _trace(conn, tool_ctx, "OPERATION_DESCRIBE", operation_id, ec, {"revision": d["descriptor_revision"]}, "SUCCESS")
        return {"status": "SUCCESS", "data": d}


# ---------------- execute ----------------
def _idem_hash(op_id: str, args: dict) -> str:
    return hashlib.sha256(json.dumps([op_id, args], sort_keys=True, default=str).encode()).hexdigest()


def execute(tool_ctx, operation_id: str, contract_version: str | None, descriptor_revision: str | None, arguments: dict | None,
            idempotency_key: str | None = None) -> dict:
    t0 = time.monotonic()
    op_id = str(operation_id or "")
    args = arguments if isinstance(arguments, dict) else {}
    if arguments is not None and not isinstance(arguments, dict):
        return _err(op_id, "VALIDATION_ERROR", "arguments phải là object", details=[{"field": "arguments", "reason": "TYPE"}])
    with db.tx() as conn:
        try:
            ec = _ec(conn, tool_ctx)
        except AppError as e:
            return _err(op_id, STATUS_MAP.get(e.status, e.code), e.message)
        v = ec.ops.get(op_id)
        if v is None:   # không tồn tại HOẶC không có quyền: cùng một câu trả lời, không lộ tài nguyên
            _trace(conn, tool_ctx, "OPERATION_EXECUTE", op_id, ec, {}, "UNSUPPORTED", ms=t0)
            return _err(op_id, "UNSUPPORTED")
        o = v.op
        if not v.available:
            _trace(conn, tool_ctx, "OPERATION_EXECUTE", op_id, ec, {}, v.reason, ms=t0)
            return _err(op_id, v.reason, retryable=v.reason == "UNAVAILABLE")
        if not v.executable:
            pres = o.get("presentation") or {}
            _trace(conn, tool_ctx, "OPERATION_EXECUTE", op_id, ec, {}, v.exec_reason, ms=t0)
            return _err(op_id, v.exec_reason, ui_screen_id=pres.get("screen_id") or pres.get("related_screen_id"))
        cur = effective.describe(conn, ec, op_id)
        if not descriptor_revision or not contract_version:
            return _err(op_id, "DESCRIBE_REQUIRED", current_contract_version=cur["contract_version"])
        if str(contract_version).split(".")[0] != cur["contract_version"].split(".")[0]:
            _trace(conn, tool_ctx, "OPERATION_EXECUTE", op_id, ec, {"given": contract_version, "current": cur["contract_version"]},
                   "CONTRACT_CHANGED", ms=t0)
            return _err(op_id, "CONTRACT_CHANGED", current_contract_version=cur["contract_version"],
                        current_descriptor_revision=cur["descriptor_revision"])
        if descriptor_revision != cur["descriptor_revision"] and o["kind"] in ("write_draft", "ui"):
            # write/UI không bao giờ chạy với descriptor cũ: lập lại tham số theo contract mới (DYN-06)
            _trace(conn, tool_ctx, "OPERATION_EXECUTE", op_id, ec, {"given_rev": descriptor_revision}, "CONTRACT_CHANGED", ms=t0)
            return _err(op_id, "CONTRACT_CHANGED", current_contract_version=cur["contract_version"],
                        current_descriptor_revision=cur["descriptor_revision"])
        errs = js.validate(args, cur["input_schema"])
        if errs:
            _trace(conn, tool_ctx, "OPERATION_EXECUTE", op_id, ec, {"errors": [e["field"] for e in errs]}, "VALIDATION_ERROR", ms=t0)
            code = "CONTRACT_CHANGED" if descriptor_revision != cur["descriptor_revision"] else "VALIDATION_ERROR"
            return _err(op_id, code, "Tham số không khớp contract hiện tại" if code == "CONTRACT_CHANGED" else "Tham số không hợp lệ",
                        details=errs[:10], current_descriptor_revision=cur["descriptor_revision"])
        if o["kind"] == "ui" and cur["ui"] and (cur["ui"]["ui_supported"] is False or not cur["ui"]["available"]):
            return _err(op_id, "UI_NOT_AVAILABLE", screen_id=cur["ui"]["screen_id"])
        b = bindings.get(o["binding"]["service_id"], o["binding"]["handler_key"])
        if b is None or b.kind != o["kind"] or b.actor != "agent":   # chính sách server độc lập với manifest
            _trace(conn, tool_ctx, "OPERATION_EXECUTE", op_id, ec, {}, "FORBIDDEN", ms=t0)
            return _err(op_id, "FORBIDDEN", "Chính sách máy chủ không cho trợ lý gọi thao tác này")
        if idempotency_key and o["kind"] == "write_draft":
            ins = conn.execute("""INSERT INTO idempotency_keys(user_id,key,scope,request_hash) VALUES (%s,%s,'agent_op',%s)
                                  ON CONFLICT DO NOTHING RETURNING key""", (ec.eff.user_id, idempotency_key, _idem_hash(op_id, args))).fetchone()
            if ins is None:
                ex = db.one(conn, "SELECT * FROM idempotency_keys WHERE user_id=%s AND scope='agent_op' AND key=%s", (ec.eff.user_id, idempotency_key))
                if ex["request_hash"] != _idem_hash(op_id, args):
                    return _err(op_id, "CONFLICT", "Khóa chống trùng đã dùng cho tham số khác")
                if ex["response"] is not None:
                    return {**ex["response"], "replayed": True}
        principal = ec.eff.principal(tool_ctx.principal.session_id, getattr(tool_ctx.principal, "session_hash", None))
    # Gọi service NGOÀI giao dịch của dispatcher: service tự mở giao dịch + kiểm quyền/ACL của nó.
    ectx = ExecContext(principal, ec.eff, tool_ctx.mode, o, tool_ctx)
    try:
        res = adapters.ADAPTERS[o["binding"]["adapter"]](b, ectx, args)
        status = "SUCCESS"
    except AppError as e:
        code = e.code if e.code in TOP_CODES else STATUS_MAP.get(e.status, "UNAVAILABLE")
        out = _err(op_id, code, e.message, retryable=bool(e.extra.get("retryable")), detail_code=e.code,
                   **{k: v for k, v in e.extra.items() if k in ("field", "reason", "current_version", "permission")})
        with db.tx() as conn:
            _trace(conn, tool_ctx, "OPERATION_EXECUTE", op_id, ec, {"detail_code": e.code}, code, ms=t0)
            if idempotency_key and o["kind"] == "write_draft":
                conn.execute("DELETE FROM idempotency_keys WHERE user_id=%s AND scope='agent_op' AND key=%s", (ec.eff.user_id, idempotency_key))
        return out
    with db.tx() as conn:
        # Kiểm quyền LẦN NỮA trước khi giao kết quả cho mô hình/UI (DYN-05): thu hồi trong lúc service chạy → không giao.
        try:
            ec2 = _ec(conn, tool_ctx)
        except AppError as e:
            return _err(op_id, STATUS_MAP.get(e.status, e.code), e.message)
        v2 = ec2.ops.get(op_id)
        if v2 is None or not v2.executable or not v2.available:
            _trace(conn, tool_ctx, "OPERATION_RESULT_WITHHELD", op_id, ec2, {}, "FORBIDDEN", ms=t0)
            return _err(op_id, "FORBIDDEN", "Quyền đã thay đổi trong lúc xử lý; kết quả không được giao.")
        meta = dict(res.get("meta") or {})
        data = res.get("data")
        if isinstance(data, dict) and isinstance(data.get("items"), list):
            meta["returned_count"] = len(data["items"])       # luôn bằng số items thật (không envelope mâu thuẫn)
            if meta.get("total") is None:
                meta["total_is_exact"] = False
        meta.setdefault("observed_at", clock.now(conn).isoformat())
        meta.update({"catalog_revision": ec2.catalog_revision, "permission_revision": ec2.permission_revision})
        env = {"status": res.get("status", status), "operation_id": op_id, "contract_version": cur["contract_version"],
               "descriptor_revision": cur["descriptor_revision"], "meta": meta, "data": data}
        prov = {"operation_id": op_id, "contract_version": cur["contract_version"], "descriptor_revision": cur["descriptor_revision"],
                "permissions": sorted((o.get("authorization") or {}).get("all_of", [])), "scope": meta.get("scope", {}).get("key")
                if isinstance(meta.get("scope"), dict) else meta.get("scope"), "resource_ids": _resource_ids(data),
                "catalog_revision": ec2.catalog_revision, "permission_revision": ec2.permission_revision, "source": meta.get("source"),
                "observed_at": meta.get("observed_at")}
        if getattr(tool_ctx, "provenance", None) is not None:
            tool_ctx.provenance.append(prov)
        _trace(conn, tool_ctx, "OPERATION_EXECUTE", op_id, ec2, {"scope": prov["scope"], "source": meta.get("source"),
                                                                  "freshness": meta.get("freshness"), "total": meta.get("total"),
                                                                  "returned": meta.get("returned_count")}, env["status"], ms=t0)
        if idempotency_key and o["kind"] == "write_draft":
            conn.execute("UPDATE idempotency_keys SET status_code=200, response=%s WHERE user_id=%s AND scope='agent_op' AND key=%s",
                         (J(env), ec2.eff.user_id, idempotency_key))
        return env


def _resource_ids(data) -> list[str]:
    if isinstance(data, dict):
        if isinstance(data.get("items"), list):
            return [str(x.get("id")) for x in data["items"] if isinstance(x, dict) and x.get("id")][:50]
        if data.get("draft_id"):
            return [str(data["draft_id"])]
    return []


def _trace(conn, tool_ctx, event: str, op_id, ec, detail: dict, status: str, ms: float | None = None) -> None:
    """Vết nghiệp vụ thật bên trong generic execute (không ghi nội dung hồ sơ, tham số đã che)."""
    p = tool_ctx.principal
    audit.log(conn, event, "agent", actor_id=p.id, conversation_id=getattr(tool_ctx, "conversation_id", None),
              turn=getattr(tool_ctx, "turn", None), mode=tool_ctx.mode, runtime=getattr(tool_ctx, "runtime", None),
              run_id=getattr(tool_ctx, "run_id", None), session_id=p.session_id, tool=op_id, decision=status,
              error_code=None if status == "SUCCESS" else status,
              latency_ms=int((time.monotonic() - ms) * 1000) if ms else None,
              params_redacted={**detail, "catalog_revision": ec.catalog_revision if ec else None,
                               "permission_revision": ec.permission_revision if ec else None})
