"""Registry thủ tục hồ sơ: mỗi module nghiệp vụ đăng ký thủ tục của mình (DTO, bộ kiểm tra, tiền tố mã, quyền).
Dịch vụ hồ sơ (`services/requests.py`) đọc từ đây thay vì `if procedure == ...` rải rác. Leave và access là thủ tục
có sẵn; module mới (ví dụ sandbox) tự gọi `register` trong tệp module của nó."""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass, field, replace
from typing import Callable

from ..errors import AppError
from . import dto as dto_mod


@dataclass(frozen=True)
class PluginHooks:
    """Mô tả thủ tục cho quy tắc plugin (ràng buộc liên module). Thủ tục đăng ký kèm mô tả này thì TỰ ĐỘNG: xuất hiện trong
    trang Plugin (thủ tục áp dụng, trường ngoại lệ) và được kiểm tra quy tắc plugin sau bộ kiểm tra của chính nó
    (register bọc gate) — không phải sửa mã plugin hay mã bộ kiểm tra."""
    period_label: str                                               # "khoảng nghỉ", "thời hạn quyền"…
    period: Callable[[dict, dt.date], tuple[dt.date, dt.date] | None]   # khoảng giao với dữ liệu ngoài; None = chưa đủ để kiểm
    subject: Callable[[dict, str], str]                             # (dữ liệu, chủ hồ sơ) → người cần kiểm tra
    fields: Callable[[object], list[dict]]                          # conn → [{key, label, options:[{key,label}]}] dùng làm ngoại lệ
    values: Callable[[dict, dict], dict]                            # (dữ liệu, computed của bộ kiểm tra) → {trường: giá trị}
    legacy: dict = field(default_factory=dict)                      # khóa ngoại lệ cũ → trường


@dataclass(frozen=True)
class Procedure:
    name: str
    label: str
    id_prefix: str
    code_prefix: str
    dto: dto_mod.Dto
    gate: Callable          # (conn, owner, data, ctx) -> Validation
    create_permission: str  # quyền cần để lập/sửa nháp thủ tục này (kiểm ở service, không chỉ ở agent)
    module_id: str
    plugin: PluginHooks | None = None   # có → quy tắc plugin áp dụng được cho thủ tục này


_REG: dict[str, Procedure] = {}


# Bước chạy sau bộ kiểm tra của mọi thủ tục có PluginHooks. Gói miền chỉ giữ điểm móc; gói plugin tự đăng ký khi được nạp
# (plugins/__init__.py), nên phụ thuộc vẫn hướng vào miền: miền không nhập gói plugin hay dịch vụ.
_GATE_HOOKS: list[Callable] = []


def add_gate_hook(fn: Callable) -> None:
    """fn(conn, procedure, owner, data, ctx, validation) -> validation."""
    if fn not in _GATE_HOOKS:
        _GATE_HOOKS.append(fn)


def _with_plugins(p: Procedure) -> Callable:
    raw = p.gate

    def gate(conn, owner, data, ctx):
        v = raw(conn, owner, data, ctx)
        for hook in _GATE_HOOKS:
            v = hook(conn, p, owner, data, ctx, v)
        return v
    gate.raw = raw  # type: ignore[attr-defined]
    return gate


def register(p: Procedure) -> None:
    old = _REG.get(p.name)
    if old is not None and old.module_id != p.module_id:
        raise ValueError(f"Thủ tục {p.name} đã do module {old.module_id} đăng ký")
    if p.plugin is not None and not hasattr(p.gate, "raw"):
        p = replace(p, gate=_with_plugins(p))
    _REG[p.name] = p


def all_() -> list[Procedure]:
    return [_REG[k] for k in sorted(_REG)]


def get(name) -> Procedure:
    p = _REG.get(name) if isinstance(name, str) else None
    if p is None:
        raise AppError("INVALID_INPUT", "Thủ tục không hợp lệ", 422, field="procedure", reason="UNKNOWN_PROCEDURE")
    return p


def names() -> list[str]:
    return sorted(_REG)


def _builtin() -> None:
    from . import access_gate, leave_gate, plugin_hooks
    register(Procedure("leave", "Đơn nghỉ phép", "NP", "NP", dto_mod.get("leave"), leave_gate.validate_leave, "leave.request", "leave",
                       plugin_hooks.LEAVE))
    register(Procedure("access", "Đề nghị quyền truy cập", "QT", "QT", dto_mod.get("access"), access_gate.validate_access,
                       "access.request", "access", plugin_hooks.ACCESS))


_builtin()
