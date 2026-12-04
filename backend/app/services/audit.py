"""Nhật ký kiểm toán ghi nối tiếp; tham số đã che bí mật."""
from __future__ import annotations

from typing import Any

from .. import config
from ..db import J
from ..security import redact

FIELDS = ("run_id", "session_id", "conversation_id", "turn", "request_id", "actor_id", "actor_kind", "mode", "runtime",
          "config_id", "event_type", "tool", "params_redacted", "decision", "reason", "state_before", "state_after",
          "rule_set_id", "sources", "latency_ms", "error_code")


def log(conn, event_type: str, actor_kind: str, **kw: Any) -> None:
    kw.setdefault("config_id", config.settings.config_id())
    row = {k: kw.get(k) for k in FIELDS}
    if row["run_id"] is None and row["actor_id"]:  # tài khoản đang trong phiên thực nghiệm: gắn mã phiên (dữ liệu phân tích)
        from .experiment import run_id_for
        row["run_id"] = run_id_for(conn, row["actor_id"])
    row["event_type"], row["actor_kind"] = event_type, actor_kind
    for k in ("params_redacted", "sources"):
        if row[k] is not None:
            row[k] = J(redact(row[k]))
    cols = ",".join(row)
    conn.execute(f"INSERT INTO audit_events({cols}) VALUES ({','.join(['%s'] * len(row))})", list(row.values()))
