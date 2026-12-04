"""Phiên thực nghiệm: người điều phối tạo phiên cho một tài khoản nhiệm vụ; khi phiên mở,
máy chủ áp điều kiện của phiên cho tài khoản đó, gắn run_id = id phiên vào nhật ký kiểm toán, và ghi mốc bắt đầu/kết thúc
từng nhiệm vụ. Kết thúc nhiệm vụ được ghi TỰ ĐỘNG khi người tham gia gửi hồ sơ (user_study) hoặc kích hoạt bộ quy tắc
(rule_update); người điều phối có thể đánh dấu bỏ dở."""
from __future__ import annotations

import csv
import io
import re

from .. import db
from ..errors import AppError, NOT_FOUND
from ..ids import new_id
from . import audit
from .auth import Principal

CONDITIONS = {"user_study": ("A", "B", "C"), "rule_update": ("MANUAL", "ASSISTED")}
CODE_RE = re.compile(r"^[A-Z][A-Z0-9]{1,9}$")
TASK_RE = re.compile(r"^[A-Z0-9]{1,8}$")
ACCEPT_RE = re.compile(r"^[a-z0-9_\-]{1,60}\.jsonl$")


def _need(p: Principal) -> None:
    from .authz import require_tx
    require_tx(p, "research.read", "Chỉ người điều phối nghiên cứu")


def open_session_for(conn, user_id: str) -> dict | None:
    return db.one(conn, "SELECT * FROM experiment_sessions WHERE user_id=%s AND ended_at IS NULL", (user_id,))


def _open_task(conn, sid: str) -> dict | None:
    return db.one(conn, "SELECT * FROM experiment_task_runs WHERE session_id=%s AND ended_at IS NULL", (sid,))


def _view(conn, s: dict | None) -> dict | None:
    if s is None:
        return None
    t = _open_task(conn, s["id"])
    return {"id": s["id"], "kind": s["kind"], "participant_code": s["participant_code"], "condition": s["condition"],
            "task_code": s["task_code"], "task_running": bool(t), "task_started_at": t["started_at"] if t else None,
            "created_at": s["created_at"]}


def mode_for(conn, user_id: str, requested: str) -> str:
    """Điều kiện thực nghiệm đè lựa chọn phía trình duyệt khi tài khoản đang trong phiên user_study."""
    s = open_session_for(conn, user_id)
    return s["condition"] if s and s["kind"] == "user_study" else requested


def create(p: Principal, kind: str, participant_code: str, condition: str, username: str,
           task_code: str | None = None, acceptance_file: str | None = None) -> dict:
    _need(p)
    if kind not in CONDITIONS or condition not in CONDITIONS[kind]:
        raise AppError("BAD_CONDITION", "Loại phiên hoặc điều kiện không hợp lệ", 422)
    participant_code = (participant_code or "").strip().upper()
    if not CODE_RE.match(participant_code):
        raise AppError("BAD_PARTICIPANT", "Mã người tham gia: chữ hoa và số, 2–10 ký tự, bắt đầu bằng chữ (ví dụ P05)", 422)
    if task_code and not TASK_RE.match(task_code):
        raise AppError("BAD_TASK", "Mã nhiệm vụ không hợp lệ", 422)
    if acceptance_file and not ACCEPT_RE.match(acceptance_file):
        raise AppError("BAD_ACCEPTANCE", "Tên tệp kiểm thử chấp nhận không hợp lệ", 422)
    with db.tx() as conn:
        u = db.one(conn, "SELECT id, username FROM users WHERE username=%s", (username,))
        if u is None:
            raise AppError(NOT_FOUND, "Không có tài khoản nhiệm vụ", 404)
        old = open_session_for(conn, u["id"])
        if old:
            raise AppError("SESSION_OPEN", f"Tài khoản {username} đang có phiên {old['id']} chưa kết thúc", 409)
        sid = new_id("TN")
        conn.execute("""INSERT INTO experiment_sessions(id,kind,participant_code,condition,user_id,task_code,acceptance_file,created_by)
                        VALUES (%s,%s,%s,%s,%s,%s,%s,%s)""",
                     (sid, kind, participant_code, condition, u["id"], task_code, acceptance_file, p.id))
        audit.log(conn, "EXPERIMENT_SESSION_START", "system", actor_id=p.id, run_id=sid, mode=condition,
                  reason=participant_code, params_redacted={"kind": kind, "user": username, "task_code": task_code})
        return _view(conn, db.one(conn, "SELECT * FROM experiment_sessions WHERE id=%s", (sid,)))


def update(p: Principal, sid: str, condition: str | None = None, task_code: str | None = None) -> dict:
    """Đổi điều kiện (sang khối tiếp theo) hoặc nhiệm vụ hiện tại. Không đổi khi đang có nhiệm vụ chạy."""
    _need(p)
    with db.tx() as conn:
        s = db.one(conn, "SELECT * FROM experiment_sessions WHERE id=%s AND ended_at IS NULL FOR UPDATE", (sid,))
        if s is None:
            raise AppError(NOT_FOUND, "Không có phiên đang mở", 404)
        if _open_task(conn, sid):
            raise AppError("TASK_RUNNING", "Đang có nhiệm vụ chạy; kết thúc hoặc đánh dấu bỏ dở trước", 409)
        if condition is not None and condition not in CONDITIONS[s["kind"]]:
            raise AppError("BAD_CONDITION", "Điều kiện không hợp lệ", 422)
        if task_code is not None and task_code and not TASK_RE.match(task_code):
            raise AppError("BAD_TASK", "Mã nhiệm vụ không hợp lệ", 422)
        conn.execute("UPDATE experiment_sessions SET condition=COALESCE(%s, condition), task_code=COALESCE(%s, task_code) WHERE id=%s",
                     (condition, task_code or None, sid))
        audit.log(conn, "EXPERIMENT_SESSION_UPDATE", "system", actor_id=p.id, run_id=sid, mode=condition or s["condition"],
                  params_redacted={"condition": condition, "task_code": task_code})
        return _view(conn, db.one(conn, "SELECT * FROM experiment_sessions WHERE id=%s", (sid,)))


def _close_task(conn, t: dict, end_kind: str, request_id: str | None = None, rule_set_id: str | None = None) -> None:
    conn.execute("""UPDATE experiment_task_runs SET ended_at=now(), end_kind=%s, request_id=%s, rule_set_id=%s,
                    duration_ms=(EXTRACT(EPOCH FROM (now()-started_at))*1000)::int WHERE id=%s""",
                 (end_kind, request_id, rule_set_id, t["id"]))
    row = db.one(conn, "SELECT * FROM experiment_task_runs WHERE id=%s", (t["id"],))
    audit.log(conn, "TASK_END", "system", run_id=t["session_id"], mode=t["condition"], decision=end_kind,
              reason=t["task_code"], request_id=request_id, rule_set_id=rule_set_id, latency_ms=row["duration_ms"])


def end(p: Principal, sid: str) -> dict:
    _need(p)
    with db.tx() as conn:
        s = db.one(conn, "SELECT * FROM experiment_sessions WHERE id=%s AND ended_at IS NULL FOR UPDATE", (sid,))
        if s is None:
            raise AppError(NOT_FOUND, "Không có phiên đang mở", 404)
        t = _open_task(conn, sid)
        if t:
            _close_task(conn, t, "SESSION_ENDED")
        conn.execute("UPDATE experiment_sessions SET ended_at=now() WHERE id=%s", (sid,))
        audit.log(conn, "EXPERIMENT_SESSION_END", "system", actor_id=p.id, run_id=sid, mode=s["condition"])
    return {"ended": sid}


def abandon(p: Principal, sid: str) -> dict:
    """Người điều phối đánh dấu nhiệm vụ đang chạy là bỏ dở (hết giờ, người tham gia dừng)."""
    _need(p)
    with db.tx() as conn:
        t = _open_task(conn, sid)
        if t is None:
            raise AppError(NOT_FOUND, "Không có nhiệm vụ đang chạy", 404)
        _close_task(conn, t, "ABANDONED")
    return {"abandoned": sid}


def list_sessions(p: Principal, open_only: bool = False) -> list[dict]:
    _need(p)
    with db.tx() as conn:
        rows = db.all_(conn, f"""SELECT s.*, u.username FROM experiment_sessions s JOIN users u ON u.id=s.user_id
                                 {'WHERE s.ended_at IS NULL' if open_only else ''} ORDER BY s.created_at DESC LIMIT 200""")
        return [{**_view(conn, r), "username": r["username"], "ended_at": r["ended_at"]} for r in rows]


# ---------- phía người tham gia ----------
def current(p: Principal) -> dict | None:
    with db.tx() as conn:
        return _view(conn, open_session_for(conn, p.id))


def start_task(p: Principal) -> dict:
    with db.tx() as conn:
        s = open_session_for(conn, p.id)
        if s is None:
            raise AppError(NOT_FOUND, "Tài khoản này không trong phiên thực nghiệm", 404)
        if not s["task_code"]:
            raise AppError("NO_TASK", "Người điều phối chưa đặt nhiệm vụ", 409)
        if _open_task(conn, s["id"]):
            raise AppError("TASK_RUNNING", "Nhiệm vụ đang chạy", 409)
        conn.execute("INSERT INTO experiment_task_runs(session_id, task_code, condition) VALUES (%s,%s,%s)",
                     (s["id"], s["task_code"], s["condition"]))
        audit.log(conn, "TASK_START", "user", actor_id=p.id, run_id=s["id"], mode=s["condition"], reason=s["task_code"],
                  params_redacted={"participant": s["participant_code"], "kind": s["kind"]})
        return _view(conn, s)


# ---------- móc tự ghi kết thúc (gọi trong cùng giao dịch nghiệp vụ) ----------
def on_submitted(conn, user_id: str, request_id: str) -> None:
    s = open_session_for(conn, user_id)
    if s and s["kind"] == "user_study":
        t = _open_task(conn, s["id"])
        if t:
            _close_task(conn, t, "SUBMITTED", request_id=request_id)


def on_ruleset_activated(conn, user_id: str, rule_set_id: str) -> None:
    s = open_session_for(conn, user_id)
    if s and s["kind"] == "rule_update":
        t = _open_task(conn, s["id"])
        if t:
            _close_task(conn, t, "RULESET_ACTIVATED", rule_set_id=rule_set_id)


def run_id_for(conn, user_id: str | None) -> str | None:
    if not user_id:
        return None
    r = db.one(conn, "SELECT id FROM experiment_sessions WHERE user_id=%s AND ended_at IS NULL", (user_id,))
    return r["id"] if r else None


def export_csv(p: Principal, participant_code: str | None = None) -> str:
    """Một dòng mỗi nhiệm vụ: dữ liệu thô cho phân tích (thời lượng từ TASK_START tới gửi/kích hoạt)."""
    _need(p)
    with db.tx() as conn:
        rows = db.all_(conn, """SELECT s.participant_code, s.kind, t.condition, t.task_code, u.username, t.started_at, t.ended_at,
                                       t.end_kind, t.duration_ms, t.request_id, r.code AS request_code, t.rule_set_id, s.id AS session_id,
                                       (SELECT count(*) FROM audit_events a WHERE a.run_id=s.id AND a.at BETWEEN t.started_at AND COALESCE(t.ended_at, now())
                                          AND a.event_type IN ('STATE_CHANGE','RULE_EDITED','RULESET_DRAFT_SAVED')) AS edit_events,
                                       (SELECT count(*) FROM audit_events a WHERE a.run_id=s.id AND a.at BETWEEN t.started_at AND COALESCE(t.ended_at, now())
                                          AND a.event_type IN ('ACCEPTANCE_RUN')) AS acceptance_runs
                                FROM experiment_task_runs t JOIN experiment_sessions s ON s.id=t.session_id
                                JOIN users u ON u.id=s.user_id LEFT JOIN requests r ON r.id=t.request_id
                                WHERE (%s::text IS NULL OR s.participant_code=%s) ORDER BY t.started_at""",
                       (participant_code, participant_code))
    buf = io.StringIO()
    cols = ["participant_code", "kind", "condition", "task_code", "username", "started_at", "ended_at", "end_kind", "duration_ms",
            "request_code", "rule_set_id", "edit_events", "acceptance_runs", "session_id"]
    w = csv.DictWriter(buf, fieldnames=cols, extrasaction="ignore")
    w.writeheader()
    for r in rows:
        w.writerow(r)
    return buf.getvalue()
