"""Registry binding ĐƯỢC TIN CẬY (do mã module đăng ký lúc nạp, không do manifest hay chat).

Binding xác định độc lập với mô tả trong manifest: loại thao tác (read/check/write_draft/ui/human_only) và chính sách
actor (agent được gọi hay chỉ người dùng qua luồng đã xác thực). Validator đối chiếu manifest với binding: manifest
không thể gắn nhãn `read` cho handler gửi/duyệt/áp dụng để vượt chính sách (DYN-22)."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Callable

KINDS = ("read", "check", "write_draft", "ui", "human_only")
ACTORS = ("agent", "human_only")


@dataclass(frozen=True)
class Binding:
    module_id: str
    service_id: str
    handler_key: str
    kind: str
    actor: str
    fn: Callable | None          # None = thực thi ở dịch vụ khác (internal_http) hoặc chỉ người dùng (human_only)
    side_effects: str = "none"


@dataclass
class ExecContext:
    """Ngữ cảnh một lần thực thi: Principal dựng lại từ quyền HIỆN TẠI, không phải snapshot đầu lượt."""
    principal: Any
    effective: Any
    mode: str
    operation: dict
    tool_ctx: Any = None
    notes: list[str] = field(default_factory=list)


_REG: dict[tuple[str, str], Binding] = {}


def register(b: Binding) -> None:
    if b.kind not in KINDS or b.actor not in ACTORS:
        raise ValueError(f"binding {b.service_id}.{b.handler_key}: kind/actor không hợp lệ")
    if b.kind == "human_only" and b.actor != "human_only":
        raise ValueError("binding human_only phải có actor human_only")
    old = _REG.get((b.service_id, b.handler_key))
    if old is not None and old.module_id != b.module_id:
        raise ValueError(f"binding {b.service_id}.{b.handler_key} đã thuộc module {old.module_id}")
    _REG[(b.service_id, b.handler_key)] = b


def bind(module_id: str, service_id: str, handler_key: str, kind: str, actor: str = "agent", side_effects: str = "none"):
    def deco(fn):
        register(Binding(module_id, service_id, handler_key, kind, actor, fn, side_effects))
        return fn
    return deco


def declare_remote(module_id: str, service_id: str, handler_key: str, kind: str, actor: str = "agent", side_effects: str = "none") -> None:
    """Binding chạy ở dịch vụ nội bộ khác: chính sách vẫn khai ở đây (server), đường đi do cấu hình hạ tầng."""
    register(Binding(module_id, service_id, handler_key, kind, actor, None, side_effects))


def get(service_id: str, handler_key: str) -> Binding | None:
    return _REG.get((service_id, handler_key))


def unregister_module(module_id: str) -> None:
    for k in [k for k, b in _REG.items() if b.module_id == module_id]:
        _REG.pop(k, None)
