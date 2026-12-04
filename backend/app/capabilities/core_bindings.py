"""Binding UI dùng chung (module_id "core"): mở form nháp / mở màn hình đã đăng ký. Màn hình đích lấy từ
`presentation` của operation trong catalog, KHÔNG từ tham số mô hình (không URL, không selector)."""
from __future__ import annotations

from .. import db
from ..errors import AppError
from ..services import ui_commands
from .bindings import ExecContext, bind
from . import effective


def _screen(ectx: ExecContext, draft_procedure: str | None = None) -> dict:
    pres = ectx.operation.get("presentation") or {}
    sid = pres.get("screen_id")
    if draft_procedure and pres.get("screen_by_procedure"):
        sid = pres["screen_by_procedure"].get(draft_procedure)
    with db.tx() as conn:
        ec = effective.build(conn, ectx.principal, ectx.mode, (getattr(ectx.tool_ctx, "ui_context", None) or {}).get("adapters"))
    s = ec.screens.get(sid or "")
    if s is None or not s["available"]:
        raise AppError("UI_NOT_AVAILABLE", "Màn hình chưa khả dụng cho bạn", 409)
    if s["ui_supported"] is False:
        raise AppError("UI_NOT_AVAILABLE", "Trình duyệt chưa có giao diện tương thích cho màn hình này", 409)
    return s


@bind("core", "ui_commands", "open_draft_form", "ui", side_effects="ui_navigation")
def open_draft_form(ectx: ExecContext, args: dict) -> dict:
    tc = ectx.tool_ctx
    with db.tx() as conn:
        req = db.one(conn, "SELECT procedure, owner_id FROM requests WHERE id=%s", (args["draft_id"],))
    screen = _screen(ectx, req["procedure"] if req and req["owner_id"] == ectx.principal.id else None)
    with db.tx() as conn:
        ev = ui_commands.dispatch(conn, ectx.principal, tc.conversation_id, args["draft_id"], screen=screen, runtime=tc.runtime, mode=tc.mode)
    tc.ui_events.append(ev)
    return {"data": {"status": "DISPATCHED_PENDING_UI_ACK", "interaction_id": ev["interaction_id"], "target_screen": ev["target_screen"],
                     "draft_id": args["draft_id"]},
            "meta": {"note": "Giao diện chưa xác nhận đã mở/điền. Chỉ nói 'đã mở' khi có ACK."}}


@bind("core", "ui_commands", "open_registered_screen", "ui", side_effects="ui_navigation")
def open_registered_screen(ectx: ExecContext, args: dict) -> dict:
    tc = ectx.tool_ctx
    screen = _screen(ectx)
    with db.tx() as conn:
        ev = ui_commands.dispatch_navigate(conn, ectx.principal, tc.conversation_id, screen=screen, runtime=tc.runtime, mode=tc.mode)
    tc.ui_events.append(ev)
    return {"data": {"status": "DISPATCHED_PENDING_UI_ACK", "interaction_id": ev["interaction_id"], "target_screen": ev["target_screen"]},
            "meta": {"note": "Giao diện chưa xác nhận đã mở."}}
