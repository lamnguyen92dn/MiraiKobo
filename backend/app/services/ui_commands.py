"""Lệnh giao diện có schema (OPEN_LEAVE_DRAFT/OPEN_ACCESS_DRAFT) và phản hồi ACK từ frontend.
Trang đích lấy từ allowlist phía server; không nhận URL/JS do LLM sinh."""
from __future__ import annotations

from .. import db, modes
from ..db import J
from ..domain import states
from ..domain.labels import label
from ..errors import AppError, NOT_FOUND
from ..ids import new_id
from . import audit
from .auth import Principal

OPENABLE = {states.READY_TO_PREFILL, states.READY_TO_SUBMIT}


def openable(readiness: str | None, mode: str) -> bool:
    """Điểm cưỡng chế theo mức sẵn sàng phía tác tử: C/C0 chỉ mở/điền bản nháp ở mức mở được.
    CT (chỉ eval_sandbox) không chặn theo mức sẵn sàng — mô hình vẫn nhận đúng mức và thông điệp như C."""
    return readiness in OPENABLE or modes.advisory_gate(mode)


def _rejected(p: Principal, conversation_id: str, draft_id: str | None, reason: str) -> None:
    with db.tx() as c2:  # giao dịch riêng: giữ vết kể cả khi lời gọi bị rollback
        audit.log(c2, "UI_COMMAND_REJECTED", "agent", actor_id=p.id, conversation_id=conversation_id, request_id=draft_id,
                  reason=reason)


def _insert(conn, p, conversation_id, ctype, target, draft_id, version, readiness, runtime, mode, extra: dict | None = None):
    seq = db.one(conn, "SELECT coalesce(max(seq),0)+1 n FROM ui_commands WHERE conversation_id=%s", (conversation_id,))["n"]
    iid = new_id("UI")
    conn.execute("""INSERT INTO ui_commands(interaction_id,conversation_id,user_id,seq,type,target_screen,draft_id,draft_version,
                    preparation_status) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
                 (iid, conversation_id, p.id, seq, ctype, target, draft_id, version, readiness))
    audit.log(conn, "UI_COMMAND", "agent", actor_id=p.id, conversation_id=conversation_id, request_id=draft_id,
              decision=ctype, runtime=runtime, mode=mode, params_redacted={"target_screen": target, "seq": seq, **(extra or {})})
    return iid, seq


def dispatch(conn, p: Principal, conversation_id: str, draft_id: str, *, screen: dict, runtime: str, mode: str) -> dict:
    """Lệnh mở + điền form nháp. Màn hình đích (ui_key/route/thủ tục/loại lệnh) do catalog của module quyết định."""
    req = db.one(conn, "SELECT * FROM requests WHERE id=%s", (draft_id,))
    if req is None or req["owner_id"] != p.id:
        _rejected(p, conversation_id, draft_id, "draft_not_owned")
        raise AppError(NOT_FOUND, "Không có bản nháp này trong phạm vi người dùng", 404)
    if screen.get("procedure") != req["procedure"]:
        _rejected(p, conversation_id, draft_id, "screen_procedure_mismatch")
        raise AppError("UI_NOT_AVAILABLE", "Bản nháp không thuộc biểu mẫu của màn hình này", 409)
    readiness = (req["last_validation"] or {}).get("readiness")
    # Trạng thái hồ sơ phải còn sửa được ở MỌI chế độ (bất biến); mức sẵn sàng chỉ được bỏ qua ở CT (tư vấn).
    if not openable(readiness, mode) or req["status"] not in states.EDITABLE:
        _rejected(p, conversation_id, draft_id, f"readiness={readiness}")
        raise AppError("NOT_READY_TO_PREFILL", f"Bản nháp chưa đủ điều kiện mở ({readiness})", 409)
    ctype, target = screen.get("open_command") or "OPEN_DRAFT", screen["ui_key"]
    # Vết cho phân tích: lệnh mà C sẽ chặn nhưng CT cho qua.
    extra = {"advisory_not_openable": readiness} if readiness not in OPENABLE else None
    iid, seq = _insert(conn, p, conversation_id, ctype, target, draft_id, req["version"], readiness, runtime, mode, extra)
    return {"type": ctype, "interaction_id": iid, "seq": seq, "draft_id": draft_id, "draft_version": req["version"],
            "target_screen": target, "screen_id": screen["id"], "preparation_status": readiness}


def dispatch_navigate(conn, p: Principal, conversation_id: str, *, screen: dict, runtime: str, mode: str) -> dict:
    """Lệnh chuyển tới một màn hình đã đăng ký (ví dụ hàng đợi duyệt). Không điền gì, không quyết định thay người dùng."""
    target = screen["ui_key"]
    iid, seq = _insert(conn, p, conversation_id, "NAVIGATE", target, None, None, "NAVIGATE", runtime, mode)
    return {"type": "NAVIGATE", "interaction_id": iid, "seq": seq, "draft_id": None, "draft_version": None,
            "target_screen": target, "screen_id": screen["id"], "preparation_status": None}


def ack(p: Principal, interaction_id: str, status: str, filled_fields: list[str] | None, kept_user_fields: list[str] | None,
        error: str | None = None) -> dict:
    status = status.upper()
    if status not in ("FILLED", "FAILED", "STALE", "OPENED"):
        raise AppError("BAD_ACK", "Trạng thái ACK không hợp lệ", 422)
    with db.tx() as conn:
        cmd = db.one(conn, "SELECT * FROM ui_commands WHERE interaction_id=%s FOR UPDATE", (interaction_id,))
        if cmd is None or cmd["user_id"] != p.id:
            raise AppError(NOT_FOUND, "Không tìm thấy lệnh giao diện", 404)
        if cmd["status"] != "DISPATCHED":
            # Retry sau timeout: trả trạng thái đã ghi, không tạo thêm thông điệp.
            return {"accepted": cmd["status"] == "FILLED", "reason": "already_acked", "status": cmd["status"], "message": None}
        latest = db.one(conn, "SELECT max(seq) m FROM ui_commands WHERE conversation_id=%s", (cmd["conversation_id"],))["m"]
        if cmd["type"] == "NAVIGATE":   # lệnh chuyển màn hình: chỉ OPENED/FAILED/STALE, không có bản nháp
            final = "STALE" if status in ("OPENED", "FILLED") and cmd["seq"] != latest else ("OPENED" if status == "FILLED" else status)
            conn.execute("UPDATE ui_commands SET status=%s, ack=%s, acked_at=now() WHERE interaction_id=%s",
                         (final, J({"error": error}), interaction_id))
            audit.log(conn, "UI_ACK", "user", actor_id=p.id, conversation_id=cmd["conversation_id"], decision=final, reason=error)
            msg = (f"Mình đã mở {screen_label(cmd['target_screen'])}." if final == "OPENED" else
                   "Lệnh mở màn hình đã cũ nên không được áp dụng." if final == "STALE" else
                   FAILED_REASONS.get(error or "", "Chưa mở được màn hình này; bạn có thể mở từ menu."))
            conn.execute("INSERT INTO messages(conversation_id, role, content, meta) VALUES (%s,'assistant',%s,%s)",
                         (cmd["conversation_id"], msg, J({"source": "ui_ack_template", "interaction_id": interaction_id, "provenance": []})))
            return {"accepted": final == "OPENED", "status": final, "message": msg}
        if status == "OPENED":
            raise AppError("BAD_ACK", "Lệnh mở biểu mẫu cần ACK FILLED/FAILED/STALE", 422)
        req = db.one(conn, "SELECT version, status, last_validation, data, procedure FROM requests WHERE id=%s", (cmd["draft_id"],))
        final = status
        reason = error
        if status == "FILLED" and (cmd["seq"] != latest or req["version"] != cmd["draft_version"]):
            final, reason = "STALE", "lệnh cũ hoặc phiên bản bản nháp đã đổi"
        conn.execute("UPDATE ui_commands SET status=%s, ack=%s, acked_at=now() WHERE interaction_id=%s",
                     (final, J({"filled_fields": filled_fields or [], "kept_user_fields": kept_user_fields or [], "error": reason}),
                      interaction_id))
        audit.log(conn, "UI_ACK", "user", actor_id=p.id, conversation_id=cmd["conversation_id"], request_id=cmd["draft_id"],
                  decision=final, reason=reason, params_redacted={"filled": filled_fields or [], "kept": kept_user_fields or []})
        msg = _followup(final, req, kept_user_fields or [], reason)
        if final == "FILLED":
            # T54/T55: hoạt cảnh xong KHÔNG đồng nghĩa hợp lệ — chạy lại gate chỉ đọc theo đồng hồ hiện tại.
            from . import requests as rq
            full = db.one(conn, "SELECT * FROM requests WHERE id=%s", (cmd["draft_id"],))
            owner = db.one(conn, "SELECT id, unit_id, full_name FROM users WHERE id=%s", (full["owner_id"],))
            now_v = rq.run_gate(conn, full, owner)
            if now_v.readiness not in OPENABLE:
                bad = [i.message for i in now_v.issues if i.level in (states.INVALID, states.NEEDS_INFO, states.NEEDS_REVIEW)]
                msg = msg.replace(_not_sent(req), "")
                msg += (f" Lưu ý: kiểm tra lại theo thời điểm hiện tại chưa đạt ({now_v.readiness}): {' '.join(bad)} "
                        "Hồ sơ CHƯA được gửi; bấm 'Kiểm tra' trên biểu mẫu để cập nhật trước khi gửi.")
        from ..domain import procedures
        prov = [{"operation_id": "ui.ack", "permissions": [procedures.get(req["procedure"]).create_permission], "resource_ids": [cmd["draft_id"]]}]
        conn.execute("INSERT INTO messages(conversation_id, role, content, meta) VALUES (%s,'assistant',%s,%s)",
                     (cmd["conversation_id"], msg, J({"source": "ui_ack_template", "interaction_id": interaction_id, "provenance": prov})))
        return {"accepted": final == "FILLED", "status": final, "message": msg}




def screen_label(ui_key: str) -> str:
    """Nhãn màn hình từ catalog đang hoạt động (không có bảng nhãn riêng ở đây)."""
    from ..capabilities import catalog
    with db.tx() as conn:
        _, content = catalog.active(conn)
    for m in (content or {}).get("modules", {}).values():
        for sc in m.get("screens", []):
            if sc.get("ui_key") == ui_key:
                return sc.get("label") or (sc.get("menu") or {}).get("label") or ui_key
    return "màn hình được yêu cầu"


FAILED_REASONS = {
    "user_stopped": "Bạn đã dừng thao tác điền của trợ lý. Các trường đã điền xong và nội dung bạn nhập được giữ; bản nháp vẫn được lưu, hồ sơ CHƯA được gửi.",
    "user_left": "Bạn đã rời trang trước khi trợ lý điền xong. Bản nháp vẫn được lưu; bạn có thể mở lại trong mục Hồ sơ của tôi.",
    "draft_load_failed": "Không tải được bản nháp để điền. Bản nháp vẫn được giữ; bạn có thể mở lại trong mục Hồ sơ của tôi.",
    "permission_revoked": "Thao tác của trợ lý đã dừng vì quyền truy cập của bạn vừa thay đổi. Dữ liệu đã lưu không bị xóa.",
    "ui_not_available": "Giao diện của chức năng này chưa có trên trình duyệt hiện tại (chưa triển khai hoặc chưa tương thích); trợ lý không mở được trang.",
    "screen_not_ready": "Màn hình chưa sẵn sàng nên trợ lý chưa mở được; bạn có thể mở từ menu.",
}


def _followup(status: str, req: dict, kept: list[str], reason: str | None = None) -> str:
    """Thông điệp sinh từ ACK thật của frontend (không phải lời tự báo của mô hình)."""
    if status == "FAILED":
        return FAILED_REASONS.get(reason or "", "Chưa mở được trang đăng ký. Bản nháp vẫn được giữ; bạn có thể bấm 'Mở lại bản nháp' trong mục Hồ sơ của tôi.")
    if status == "STALE":
        return "Lệnh mở biểu mẫu đã cũ so với bản nháp hiện tại nên không được áp dụng; biểu mẫu giữ nguyên nội dung bạn đang xem."
    v = req["last_validation"] or {}
    c = v.get("computed") or {}
    d = req["data"]
    if req["procedure"] == "leave":
        def f(x):
            return "/".join(reversed(str(x).split("-"))) if x else "?"
        kind = "nghỉ ốm " if d.get("leave_type") == "SICK" else ""
        parts = [f"Mình đã mở bản nháp đăng ký {kind or 'nghỉ '}{f(d.get('start_date'))}–{f(d.get('end_date'))}"]
        if c.get("working_days") is not None:
            parts.append(f", tính {c['working_days']} ngày làm việc theo lịch của bạn")
        if c.get("balance_after") is not None:
            parts.append(f" (số dư sau khi nghỉ dự kiến {c['balance_after']:g} ngày)")
        if c.get("sick_document_deadline"):
            parts.append(f"; nghỉ ốm không trừ phép năm, trợ cấp do BHXH chi trả — nhớ nộp giấy tờ (giấy chứng nhận nghỉ việc hưởng BHXH "
                         f"hoặc giấy ra viện) cho đơn vị chậm nhất {f(c['sick_document_deadline'])}")
        if c.get("personal_event_label"):
            parts.append(f"; loại nghỉ việc riêng: {c['personal_event_label']}, không trừ phép năm")
        s = "".join(parts) + "."
    elif req["procedure"] == "access":
        s = f"Mình đã mở bản nháp đề nghị quyền {c.get('role_name') or ''} trên {c.get('system_name') or ''}.".replace("  ", " ")
    else:
        from ..domain import procedures
        s = f"Mình đã mở bản nháp {procedures.get(req['procedure']).label.lower()} và điền các trường đã có."
    missing = v.get("missing_for_submit") or []
    if missing:
        s += f" Còn thiếu: {', '.join(label(m) for m in missing)} — bạn bổ sung trên biểu mẫu."
    if kept:
        s += f" Mình giữ nguyên các trường bạn đang sửa: {', '.join(label(k) for k in kept)}."
    return s + _not_sent(req)


def _not_sent(req: dict) -> str:
    # Nút gửi của biểu mẫu module khác có nhãn riêng: không gọi tên nút cụ thể.
    btn = "'Gửi đăng ký'" if req["procedure"] in ("leave", "access") else "nút gửi trên biểu mẫu"
    return f" Hồ sơ CHƯA được gửi; bạn kiểm tra và bấm {btn} khi đồng ý."


TELEMETRY_MARKS = {"command_received", "navigation_started", "navigation_completed", "field_started", "field_completed",
                   "presentation_completed", "ack_sent", "ack_confirmed", "paused", "resumed", "finished_now", "stopped",
                   "user_took_field", "cancelled"}


def telemetry(p: Principal, interaction_id: str, marks: list[dict]) -> dict:
    """Mốc trình bày UI (tên mốc, thời điểm tương đối ms, tên trường) — KHÔNG có giá trị trường.
    Tách khỏi thời gian xử lý backend/LLM."""
    clean = []
    for m in (marks or [])[:200]:
        name = str(m.get("name", ""))
        if name not in TELEMETRY_MARKS:
            continue
        item = {"name": name, "t_ms": int(m.get("t_ms") or 0)}
        if m.get("field"):
            item["field"] = str(m["field"])[:40]
        clean.append(item)
    with db.tx() as conn:
        cmd = db.one(conn, "SELECT conversation_id, draft_id, user_id FROM ui_commands WHERE interaction_id=%s", (interaction_id,))
        if cmd is None or cmd["user_id"] != p.id:
            raise AppError(NOT_FOUND, "Không tìm thấy lệnh giao diện", 404)
        total = max((m["t_ms"] for m in clean), default=0)
        audit.log(conn, "UI_PRESENTATION", "user", actor_id=p.id, conversation_id=cmd["conversation_id"],
                  request_id=cmd["draft_id"], latency_ms=total, params_redacted={"interaction_id": interaction_id, "marks": clean})
    return {"recorded": len(clean)}
