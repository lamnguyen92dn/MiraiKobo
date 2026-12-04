"""Mô tả cho quy tắc plugin của các thủ tục có sẵn (xem procedures.PluginHooks). Thủ tục mới khai báo PluginHooks của mình
ngay khi đăng ký trong module của nó; không cần sửa tệp này hay mã plugin."""
from __future__ import annotations

import datetime as dt

from .. import db
from .procedures import PluginHooks


def _date(v) -> dt.date | None:
    try:
        return dt.date.fromisoformat(str(v)[:10]) if v else None
    except ValueError:
        return None


def personal_events(conn) -> list[dict]:
    r = db.one(conn, """SELECT r.body FROM rules r JOIN rule_sets s ON s.id=r.rule_set_id
                        WHERE s.status='active' AND r.rule_kind='personal_paid_entitlement' ORDER BY s.version DESC LIMIT 1""")
    ev = ((r or {}).get("body") or {}).get("events") or {}
    return [{"key": k, "label": v.get("label", k)} for k, v in ev.items()]


# ---------------- Nghỉ phép: khoảng nghỉ, chủ hồ sơ; ngoại lệ theo loại nghỉ, trường hợp nghỉ việc riêng ----------------
def _leave_fields(conn) -> list[dict]:
    from .leave_gate import LEAVE_TYPES
    return [{"key": "leave_type", "label": "Loại nghỉ", "options": [{"key": k, "label": v} for k, v in LEAVE_TYPES.items()]},
            {"key": "personal_event", "label": "Trường hợp nghỉ việc riêng", "options": personal_events(conn)}]


def _leave_period(data: dict, today: dt.date):
    d0, d1 = _date(data.get("start_date")), _date(data.get("end_date"))
    return (d0, d1) if d0 and d1 and d0 <= d1 else None


LEAVE = PluginHooks("khoảng nghỉ", _leave_period, lambda d, owner: owner, _leave_fields,
                    lambda d, c: {"leave_type": d.get("leave_type"), "personal_event": d.get("personal_event")},
                    {"leave_types": "leave_type", "personal_events": "personal_event"})


# ---------------- Yêu cầu quyền: từ hôm nay tới hết thời hạn, người hưởng quyền; ngoại lệ theo thao tác, hệ thống, mức nhạy cảm ----
ACTIONS = {"GRANT": "Cấp mới", "CHANGE": "Thay đổi", "REVOKE": "Thu hồi"}
SENSITIVITY = {"normal": "Thông thường", "elevated": "Nâng cao", "admin": "Quản trị"}


def _access_fields(conn) -> list[dict]:
    systems = db.all_(conn, "SELECT id, name FROM access_systems ORDER BY name")
    return [{"key": "action", "label": "Thao tác", "options": [{"key": k, "label": v} for k, v in ACTIONS.items()]},
            {"key": "system_id", "label": "Hệ thống", "options": [{"key": s["id"], "label": s["name"]} for s in systems]},
            {"key": "sensitivity", "label": "Mức nhạy cảm của quyền", "options": [{"key": k, "label": v} for k, v in SENSITIVITY.items()]}]


def _access_period(data: dict, today: dt.date):
    if not data.get("action") or not data.get("system_id"):
        return None
    vu = _date(data.get("valid_until"))
    return today, (vu if vu and vu >= today and data.get("action") != "REVOKE" else today)


ACCESS = PluginHooks("thời hạn quyền", _access_period, lambda d, owner: d.get("beneficiary_id") or owner, _access_fields,
                     lambda d, c: {"action": d.get("action"), "system_id": d.get("system_id"), "sensitivity": c.get("sensitivity")})
