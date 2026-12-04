"""Bước kiểm tra quy tắc plugin, chạy SAU bộ kiểm tra của mọi thủ tục có PluginHooks (sổ đăng ký thủ tục tự bọc gate).
Gộp vấn đề của plugin vào kết quả và hạ mức sẵn sàng theo vấn đề chặn (Không hợp lệ / Cần bổ sung / Cần xem xét);
Lưu ý người duyệt không đổi mức sẵn sàng. Chỉ chạy khi kiểm tra động (chế độ có cổng) và thủ tục đủ dữ liệu để xác định khoảng."""
from __future__ import annotations

from ..domain import states
from . import engine

BLOCKING = (states.INVALID, states.NEEDS_INFO, states.NEEDS_REVIEW)


def apply(conn, proc, owner: dict, data: dict, ctx, v):
    if not getattr(ctx, "dynamic_gate", True) or proc.plugin is None:
        return v
    try:
        span = proc.plugin.period(data or {}, ctx.business_date)
    except Exception:  # noqa: BLE001 — dữ liệu chưa đủ/sai dạng: bộ kiểm tra của thủ tục đã báo
        span = None
    if not span:
        return v
    subject = proc.plugin.subject(data or {}, owner["id"])
    issues, details = engine.check(conn, {"id": subject}, data or {}, span[0], span[1], proc.name, computed=v.computed)
    if details:
        v.computed["plugin_checks"] = details
    if not issues:
        return v
    v.issues.extend(issues)
    lv = [i.level for i in issues if i.level in BLOCKING]
    if lv:
        v.readiness = states.worst([v.readiness, *lv])
        if isinstance(v.computed.get("facts"), dict):
            v.computed["facts"]["business_validation_passed"] = False
    return v
