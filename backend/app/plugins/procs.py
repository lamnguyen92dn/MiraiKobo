"""Thủ tục mà quy tắc plugin áp dụng được = mọi thủ tục trong sổ đăng ký (domain/procedures) có khai báo PluginHooks.
Không có danh sách cố định ở đây: chức năng mới đăng ký thủ tục kèm PluginHooks là dùng được."""
from __future__ import annotations

from ..domain import procedures as registry
from ..errors import AppError


def names() -> set[str]:
    return {p.name for p in registry.all_() if p.plugin is not None}


def get(name: str) -> registry.Procedure:
    p = next((x for x in registry.all_() if x.name == name and x.plugin is not None), None)
    if p is None:
        raise AppError("VALIDATION_ERROR", f"Thủ tục '{name}' chưa hỗ trợ quy tắc plugin", 422)
    return p


def label(name: str) -> str:
    p = next((x for x in registry.all_() if x.name == name), None)
    return p.label if p else name


def exceptions_of(rule: dict, procedure: str) -> dict[str, list]:
    """Ngoại lệ dạng chuẩn {trường: [giá trị]}; nhận cả khóa cũ của thủ tục (vd leave_types, personal_events)."""
    ex = dict(rule.get("exceptions") or {})
    p = next((x for x in registry.all_() if x.name == procedure and x.plugin is not None), None)
    for old, new in (p.plugin.legacy if p else {}).items():
        if old in ex:
            ex[new] = list(dict.fromkeys([*(ex.get(new) or []), *(ex.pop(old) or [])]))
    return {k: v for k, v in ex.items() if isinstance(v, list)}


def describe(conn) -> list[dict]:
    return [{"key": p.name, "label": p.label, "period_label": p.plugin.period_label, "fields": p.plugin.fields(conn)}
            for p in registry.all_() if p.plugin is not None]
