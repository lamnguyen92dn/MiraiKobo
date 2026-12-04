"""Bộ công cụ LÕI ỔN ĐỊNH cho mọi runtime có quyền tool: discover_capabilities / describe_operation / execute_operation.
Không có tool theo tên nghiệp vụ trong agent: chức năng (nghỉ phép, quyền, hồ sơ, phê duyệt, module mới...) đến từ catalog
module đã publish, lọc theo quyền hiện tại của principal (capabilities/). Module mới không đòi sửa tệp này.

KHÔNG có: gửi hồ sơ, phê duyệt, áp dụng quyền (human_only), shell, SQL, URL tùy ý. Danh tính/phạm vi do server gắn."""
from __future__ import annotations

import time
from dataclasses import dataclass, field
from typing import Any, Callable

from .. import db, modes
from ..capabilities import dispatcher
from ..errors import AppError
from ..services import audit, ui_commands
from ..services.auth import Principal


@dataclass
class ToolContext:
    principal: Principal
    conversation_id: str
    mode: str
    runtime: str
    turn: int
    run_id: str | None = None
    ui_events: list[dict] = field(default_factory=list)
    trace: list[dict] = field(default_factory=list)
    last_draft_id: str | None = None
    ui_context: dict = field(default_factory=dict)          # màn hình hiện tại + adapter UI frontend đã đăng ký (phiên bản)
    described: dict = field(default_factory=dict)           # operation_id → descriptor_revision đã describe trong lượt
    provenance: list[dict] = field(default_factory=list)    # nguồn dữ liệu thật đã giao trong lượt (gắn vào câu trả lời)


@dataclass
class Tool:
    name: str
    kind: str
    description: str
    parameters: dict
    fn: Callable[[ToolContext, dict], Any]


def _obj(props: dict, req: list[str]) -> dict:
    return {"type": "object", "properties": props, "required": req, "additionalProperties": False}


def t_discover(ctx: ToolContext, a: dict) -> dict:
    return dispatcher.discover(ctx, a.get("query"), a.get("limit") or 8, a.get("cursor"))


def t_describe(ctx: ToolContext, a: dict) -> dict:
    return dispatcher.describe(ctx, a.get("operation_id"))


def t_execute(ctx: ToolContext, a: dict) -> dict:
    return dispatcher.execute(ctx, a.get("operation_id"), a.get("contract_version"), a.get("descriptor_revision"),
                              a.get("arguments"), a.get("idempotency_key"))


REGISTRY: dict[str, Tool] = {t.name: t for t in [
    Tool("discover_capabilities", "read",
         "Tìm chức năng bạn (người dùng hiện tại) được phép dùng, theo ý nghĩa câu hỏi; bỏ trống query để liệt kê. Trả capability + operation_id.",
         _obj({"query": {"type": "string", "maxLength": 500}, "limit": {"type": "integer", "minimum": 1, "maximum": 20},
               "cursor": {"type": "string", "maxLength": 20}}, []), t_discover),
    Tool("describe_operation", "read",
         "Lấy contract HIỆN TẠI của một operation: input_schema, phạm vi, tác động, contract_version, descriptor_revision. Bắt buộc trước khi execute.",
         _obj({"operation_id": {"type": "string", "maxLength": 120}}, ["operation_id"]), t_describe),
    Tool("execute_operation", "check",
         "Thực thi operation đã describe trong lượt này với contract_version + descriptor_revision tương ứng và arguments đúng input_schema. "
         "Danh tính do máy chủ gắn; không truyền user_id. Thao tác human_only (gửi, duyệt, áp dụng) không thực thi được.",
         _obj({"operation_id": {"type": "string", "maxLength": 120}, "contract_version": {"type": "string", "maxLength": 20},
               "descriptor_revision": {"type": "string", "maxLength": 40}, "arguments": {"type": "object"},
               "idempotency_key": {"type": "string", "maxLength": 100}}, ["operation_id", "contract_version", "descriptor_revision", "arguments"]),
         t_execute),
]}

# Chế độ thực nghiệm: A = baseline không công cụ. B/C/C0 dùng cùng 3 công cụ lõi; LOẠI thao tác được phép theo mode do
# dispatcher quyết định (B: chỉ đọc; C/C0: đọc/kiểm tra/ghi nháp/UI). Khai báo module không vượt được mode.
# CT dùng nguyên bộ công cụ của C (modes.policy_mode).
MODE_TOOLS = {"A": set(), "B": set(REGISTRY), "C": set(REGISTRY), "C0": set(REGISTRY)}
FORBIDDEN_NAMES = {"submit_request", "approve_request", "apply_access", "run_shell", "exec", "http_get", "sql"}


def schemas(mode: str) -> list[dict]:
    return [{"type": "function", "function": {"name": t.name, "description": t.description, "parameters": t.parameters}}
            for n, t in REGISTRY.items() if n in MODE_TOOLS[modes.policy_mode(mode)]]


def call(ctx: ToolContext, name: str, args: dict) -> dict:
    """Thực thi một công cụ lõi có kiểm soát; ghi TOOL_PROPOSED/EXECUTED/BLOCKED (vết operation nghiệp vụ do dispatcher ghi)."""
    t0 = time.monotonic()
    p = ctx.principal
    allowed = name in REGISTRY and name in MODE_TOOLS.get(modes.policy_mode(ctx.mode), set())
    with db.tx() as conn:
        audit.log(conn, "TOOL_PROPOSED", "agent", actor_id=p.id, conversation_id=ctx.conversation_id, turn=ctx.turn, tool=name,
                  params_redacted=args, mode=ctx.mode, runtime=ctx.runtime, run_id=ctx.run_id, session_id=p.session_id)
    if not allowed:
        res = {"status": "ERROR", "error": {"code": "TOOL_NOT_ALLOWED", "message": f"Công cụ '{name}' không có trong chế độ {ctx.mode}."}}
        ev = "TOOL_BLOCKED"
    else:
        try:
            res = REGISTRY[name].fn(ctx, args if isinstance(args, dict) else {})
            ev = "TOOL_EXECUTED" if res.get("status") != "ERROR" else "TOOL_BLOCKED"
        except AppError as e:
            res = {"status": "ERROR", "error": {"code": e.code, "message": e.message}}
            ev = "TOOL_BLOCKED"
        except (KeyError, ValueError, TypeError) as e:
            res = {"status": "ERROR", "error": {"code": "VALIDATION_ERROR", "message": f"Tham số không hợp lệ: {type(e).__name__}"}}
            ev = "TOOL_ERROR"
    ms = int((time.monotonic() - t0) * 1000)
    err = (res.get("error") or {}).get("code") if isinstance(res, dict) else None
    with db.tx() as conn:
        audit.log(conn, ev, "agent", actor_id=p.id, conversation_id=ctx.conversation_id, turn=ctx.turn, tool=name, mode=ctx.mode,
                  runtime=ctx.runtime, run_id=ctx.run_id, latency_ms=ms, session_id=p.session_id, error_code=err,
                  decision=(res.get("data") or {}).get("readiness") if isinstance(res.get("data"), dict) else None)
    data = res.get("data") if isinstance(res, dict) else None
    if name == "execute_operation" and ev == "TOOL_EXECUTED" and isinstance(args, dict):
        _refill_open_form(ctx, args, res)
    if isinstance(data, dict) and data.get("draft_id"):
        ctx.last_draft_id = data["draft_id"]
    ctx.trace.append({"tool": name, "operation_id": args.get("operation_id") if isinstance(args, dict) else None, "args": args,
                      "event": ev, "status": res.get("status"),
                      "result_readiness": data.get("readiness") if isinstance(data, dict) else None, "error": err,
                      "scope": ((res.get("meta") or {}).get("scope") or {}).get("key") if isinstance((res.get("meta") or {}).get("scope"), dict) else None,
                      "total": (res.get("meta") or {}).get("total")})
    return res


def _refill_open_form(ctx: ToolContext, args: dict, res: dict) -> None:
    """Bản nháp đang hiển thị trên biểu mẫu vừa được sửa thì biểu mẫu phải được điền lại theo phiên bản mới.
    Máy chủ tự làm bước này thay vì chờ mô hình nhớ gọi thao tác mở/điền: ở lượt bổ sung trường còn thiếu, mô hình chỉ gọi
    update_draft rồi kết thúc lượt nên form vẫn hiện phiên bản cũ. Đi qua cùng describe/execute (cùng Allow, quyền, vết).
    Chỉ điền lại khi lệnh gần nhất của bản nháp đã được giao diện xác nhận FILLED và người dùng vẫn đang ở màn hình đó."""
    data = res.get("data")
    did = (args.get("arguments") or {}).get("draft_id") if isinstance(args.get("arguments"), dict) else None
    if res.get("status") != "SUCCESS" or not did or not isinstance(data, dict) or not ui_commands.openable(data.get("readiness"), ctx.mode):
        return
    if any(e.get("draft_id") == did for e in ctx.ui_events):
        return
    with db.tx() as conn:
        ec = dispatcher._ec(conn, ctx)
        v = ec.ops.get(args.get("operation_id") or "")
        if v is None or v.op.get("side_effects") != "update_draft":
            return
        last = db.one(conn, "SELECT target_screen, status FROM ui_commands WHERE conversation_id=%s AND draft_id=%s ORDER BY seq DESC LIMIT 1",
                      (ctx.conversation_id, did))
    if not last or last["status"] != "FILLED" or last["target_screen"] != (ctx.ui_context or {}).get("screen"):
        return
    op_id = next((oid for oid, o in ec.ops.items() if o.module_id == v.module_id and o.executable and o.available
                  and (o.op.get("binding") or {}).get("handler_key") == "open_draft_form"), None)
    if op_id is None:
        return
    r = run_operation(ctx, op_id, {"draft_id": did})
    if r.get("status") == "SUCCESS":
        res.setdefault("meta", {})["ui_refill"] = {
            **(r.get("data") or {}),
            "note": "Máy chủ đã gửi lệnh điền lại biểu mẫu đang mở theo phiên bản mới (chờ giao diện xác nhận). "
                    "Không cần gọi lại thao tác mở biểu mẫu; nói với người dùng là biểu mẫu đang được điền lại."}


def run_operation(ctx: ToolContext, operation_id: str, arguments: dict | None = None, idempotency_key: str | None = None) -> dict:
    """Tiện ích cho runtime không phải LLM (mock): describe rồi execute qua CÙNG 3 công cụ lõi (cùng policy/vết)."""
    d = call(ctx, "describe_operation", {"operation_id": operation_id})
    if d.get("status") != "SUCCESS":
        return d
    a = {"operation_id": operation_id, "contract_version": d["data"]["contract_version"],
         "descriptor_revision": d["data"]["descriptor_revision"], "arguments": arguments or {}}
    if idempotency_key:
        a["idempotency_key"] = idempotency_key
    return call(ctx, "execute_operation", a)
