"""Module "profile" — hồ sơ cá nhân của người dùng hiện tại (danh tính do server gắn, không nhận user_id từ mô hình)."""
from __future__ import annotations

from ... import db
from ..bindings import ExecContext, bind

M = "profile"


@bind(M, "profile", "get_self", "read")
def get_self(ectx: ExecContext, a: dict) -> dict:
    p = ectx.principal
    with db.tx() as conn:
        u = db.one(conn, """SELECT u.full_name, u.title, un.name unit_name, h.schedule_type FROM users u JOIN units un ON un.id=u.unit_id
                            LEFT JOIN employee_hr_profiles h ON h.user_id=u.id WHERE u.id=%s""", (p.id,))
    return {"data": {"user_id": p.id, "full_name": u["full_name"], "title": u["title"], "unit": u["unit_name"],
                     "schedule_type": u["schedule_type"]},
            "meta": {"source": "users + employee_hr_profiles", "freshness": "LIVE", "scope": {"key": "SELF", "label": "Thông tin của bạn"}}}


DECLARATION = {
    "manifest_schema_version": "1.0", "module_id": M, "module_version": "1.0.0", "lifecycle": "active", "title": "Hồ sơ cá nhân",
    "permissions": [{"key": "profile.read", "description": "Xem thông tin cá nhân, đơn vị, lịch làm việc của chính mình"}],
    "capabilities": [
        {"id": "profile.self", "title": "Thông tin cá nhân của tôi", "description": "Họ tên, chức danh, đơn vị, chế độ làm việc của người dùng hiện tại.",
         "intent_examples": ["Tôi thuộc đơn vị nào?", "Lịch làm việc của tôi là gì?"],
         "keywords": ["thông tin của tôi", "đơn vị của tôi", "chức danh", "lịch làm việc", "chế độ làm việc"],
         "synonyms": ["hồ sơ cá nhân"], "operation_ids": ["profile.get_self"], "permission_keys": ["profile.read"]},
    ],
    "operations": [
        {"id": "profile.get_self", "contract_version": "1.0.0", "kind": "read", "title": "Thông tin cá nhân",
         "description": "Đọc thông tin cá nhân của người dùng hiện tại.",
         "input_schema": {"type": "object", "properties": {}, "additionalProperties": False}, "output": {"type": "object"},
         "authorization": {"all_of": ["profile.read"], "scope_key": "SELF"}, "exposure": {"modes": ["B", "C", "C0"]},
         "binding": {"adapter": "local_service", "service_id": "profile", "handler_key": "get_self"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}},
    ],
    "screens": [],
}
