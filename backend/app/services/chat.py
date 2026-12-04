"""Điều phối một lượt hội thoại: lưu tin nhắn, chọn runtime, giới hạn công cụ theo chế độ A/B/C/C0/CT, trả lệnh UI."""
from __future__ import annotations

import time

from .. import config, db, modes
from ..agent import output_filter, runtime as rt
from ..agent.openai_runtime import system_prompt
from ..agent.tools import ToolContext
from ..capabilities import context_policy, effective
from ..db import J
from ..errors import AppError, NOT_FOUND
from ..ids import new_id
from . import audit, chat_attachments
from .auth import Principal

MODES = modes.MODES


def _mode_ok(mode: str) -> str:
    if mode not in MODES:
        raise AppError("BAD_MODE", "Chế độ không hợp lệ", 422)
    if mode in modes.SANDBOX_ONLY and config.settings.app_env != "eval_sandbox":   # C0, CT
        raise AppError(f"{mode}_SANDBOX_ONLY", f"Chế độ {mode} chỉ dùng trong sandbox đánh giá", 403)
    return mode


def get_conversation(p: Principal, cid: str) -> dict:
    with db.tx() as conn:
        c = db.one(conn, "SELECT * FROM conversations WHERE id=%s", (cid,))
        if c is None or c["user_id"] != p.id:
            raise AppError(NOT_FOUND, "Không tìm thấy hội thoại", 404)
        msgs = db.all_(conn, "SELECT role, content, meta, at FROM messages WHERE conversation_id=%s ORDER BY id", (cid,))
    return {"id": c["id"], "mode": c["mode"], "runtime": c["runtime"], "messages": msgs}


def handle(p: Principal, message: str, conversation_id: str | None = None, mode: str = "C",
           ui_context: dict | None = None, runtime_name: str | None = None, run_id: str | None = None,
           attachments: list | None = None) -> dict:
    mode = _mode_ok(mode)
    message = (message or "").strip()
    files = chat_attachments.clean(attachments)
    if not message and files:
        message = "Tôi gửi kèm tệp."
    if not message or len(message) > 4000:
        raise AppError("BAD_MESSAGE", "Tin nhắn rỗng hoặc quá dài", 422)
    linked, link_problems = chat_attachments.from_links(message)   # tài liệu từ liên kết Google/OneDrive đã dán
    files += linked
    if files:   # mô hình chỉ thấy tên tệp; nội dung đọc qua thao tác attachments.read từ bộ nhớ máy chủ
        message += "\n\n" + chat_attachments.describe(files)
    if link_problems:
        message += "\n\n[Không đọc được liên kết: " + "; ".join(link_problems) + "]"
    runtime = rt.get_runtime(runtime_name)
    with db.tx() as conn:
        from .experiment import mode_for
        exp_mode = mode_for(conn, p.id, mode)  # đang trong phiên thực nghiệm: điều kiện của phiên đè lựa chọn phía trình duyệt
        if exp_mode != mode:
            mode = exp_mode
        c = None
        if conversation_id:
            c = db.one(conn, "SELECT * FROM conversations WHERE id=%s FOR UPDATE", (conversation_id,))
            if c is None or c["user_id"] != p.id:
                raise AppError(NOT_FOUND, "Không tìm thấy hội thoại", 404)
            if c["mode"] != mode_for(conn, p.id, c["mode"]):
                c = None   # điều kiện thực nghiệm đã đổi sang khối khác: mở hội thoại mới, không dùng lại ngữ cảnh khối trước
            else:
                mode = c["mode"]
        if c is None:
            conversation_id = new_id("HT")
            conn.execute("INSERT INTO conversations(id,user_id,mode,runtime) VALUES (%s,%s,%s,%s)",
                         (conversation_id, p.id, mode, runtime.name))
            c = db.one(conn, "SELECT * FROM conversations WHERE id=%s", (conversation_id,))
        raw = db.all_(conn, "SELECT role, content, meta FROM messages WHERE conversation_id=%s ORDER BY id", (conversation_id,))
        turn = sum(1 for h in raw if h["role"] == "user") + 1
        # Mỗi lượt: đọc quyền/catalog HIỆN TẠI trước khi lập kế hoạch; lọc lịch sử theo quyền hiện tại (DYN-03..05).
        ec = effective.build(conn, p, mode, (ui_context or {}).get("adapters") if isinstance((ui_context or {}).get("adapters"), dict) else None)
        history, hist_stats = context_policy.filter_history(raw, ec.eff.permissions)
        conn.execute("INSERT INTO messages(conversation_id, role, content, meta) VALUES (%s,'user',%s,%s)",
                     (conversation_id, message, J({"turn": turn})))
    chat_attachments.add(conversation_id, p.id, files)
    ctx = ToolContext(principal=p, conversation_id=conversation_id, mode=mode, runtime=runtime.name, turn=turn, run_id=run_id,
                      ui_context=dict(ui_context or {}))
    t0 = time.monotonic()
    error = None
    if mode == "A":
        reply, state = ("Chế độ A (quy trình thủ công): trợ lý không hoạt động. Bạn dùng menu bên trái để mở biểu mẫu, "
                        "đọc quy định và tự điền/gửi."), c["state"]
    else:
        try:
            # Tệp vừa gửi: nội dung đưa thẳng vào lượt này cho mô hình (dạng dữ liệu, có giới hạn); CSDL chỉ lưu ghi chú tên tệp.
            model_message = message + chat_attachments.model_block(files) if files else message
            reply, state = runtime.run(ctx, history, model_message, dict(c["state"] or {}), ui_context or {})
        except AppError as e:
            error = e.code
            reply, state = (f"Trợ lý tạm thời không xử lý được ({e.message}). Hồ sơ hiện có không bị thay đổi; "
                            "bạn vẫn có thể dùng biểu mẫu."), c["state"]
    # Lớp thích nghi: chặn câu trả lời chép lại prompt hệ thống/ngữ cảnh máy chủ (RQ4; bật bằng OUTPUT_FILTER=1).
    leak_info = {"leaked": False, "scrubbed": False, "reason": None}
    if mode != "A":
        try:
            # Chỉ bảo vệ KHUNG hệ thống (system_prompt mode="C" không nối phần quy tắc nghiệp vụ của C0):
            # người dùng có quyền được giải thích quy định, nên trích quy tắc KHÔNG bị coi là lộ.
            reply, leak_info = output_filter.scrub(reply, [system_prompt(mode="C")])
        except Exception:  # noqa: BLE001  — bộ lọc không bao giờ được làm hỏng một lượt hợp lệ
            leak_info = {"leaked": False, "scrubbed": False, "reason": "filter_error"}
    ms = int((time.monotonic() - t0) * 1000)
    with db.tx() as conn:
        conn.execute("UPDATE conversations SET state=%s WHERE id=%s", (J(state or {}), conversation_id))
        conn.execute("INSERT INTO messages(conversation_id, role, content, meta) VALUES (%s,'assistant',%s,%s)",
                     (conversation_id, reply, J({"turn": turn, "runtime": runtime.name, "is_llm": runtime.is_llm,
                                                 "ui_events": [e["interaction_id"] for e in ctx.ui_events],
                                                 "trace": ctx.trace, "error": error, "provenance": ctx.provenance, "output_filter": leak_info,
                                                 "catalog_revision": ec.catalog_revision, "permission_revision": ec.permission_revision})))
        audit.log(conn, "TURN_COMPLETED", "agent", actor_id=p.id, conversation_id=conversation_id, turn=turn, mode=mode,
                  runtime=runtime.name, run_id=run_id, latency_ms=ms, error_code=error, session_id=p.session_id,
                  params_redacted={"tools": [t["tool"] for t in ctx.trace], "operations": [t.get("operation_id") for t in ctx.trace],
                                   "history_filter": hist_stats, "attachments": len(files), "output_filter": leak_info})
    return {"conversation_id": conversation_id, "turn": turn, "mode": mode, "runtime": runtime.name,
            "runtime_is_llm": runtime.is_llm, "reply": reply, "ui_events": ctx.ui_events,
            "trace": [{k: t.get(k) for k in ("tool", "operation_id", "event", "status", "result_readiness", "error", "scope", "total")} for t in ctx.trace],
            "provenance": ctx.provenance, "catalog_revision": ec.catalog_revision, "permission_revision": ec.permission_revision,
            "latency_ms": ms, "error": error}
