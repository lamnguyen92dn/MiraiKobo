"""Danh mục hiệu lực của MỘT principal ở MỘT thời điểm:

  module đã publish + binding đã triển khai trong tiến trình
∩ module đang bật / khỏe / operation không bị tắt
∩ permission hiện tại (authz, đọc DB mỗi lần, có hạn theo đồng hồ server)
∩ chính sách mode/actor (server: A không tool; B chỉ đọc; C/C0 đọc/kiểm tra/ghi nháp/UI; human_only không bao giờ do agent)
∩ khả năng UI (adapter frontend báo phiên bản tương thích) cho thao tác UI.

Không quyền → operation/capability KHÔNG xuất hiện (không lộ metadata). Có quyền nhưng tắt → hiện available=false + lý do."""
from __future__ import annotations

import hashlib
import json
import threading
from collections import OrderedDict
from dataclasses import dataclass, field

from .. import modes as _modes
from ..services import authz
from . import bindings, catalog, loader, manifest

MODE_KINDS = {"A": set(), "B": {"read"}, "C": {"read", "check", "write_draft", "ui"}, "C0": {"read", "check", "write_draft", "ui"}}


@dataclass
class OpView:
    op: dict
    module_id: str
    capability_id: str | None
    available: bool
    reason: str | None           # DISABLED | UNAVAILABLE | UI_NOT_AVAILABLE
    executable: bool
    exec_reason: str | None      # HUMAN_ONLY | MODE_NOT_ALLOWED


@dataclass
class EffectiveCatalog:
    eff: authz.Effective
    mode: str
    catalog_rev: int | None
    catalog_revision: str
    permission_revision: str
    ops: dict[str, OpView] = field(default_factory=dict)
    caps: list[dict] = field(default_factory=list)
    screens: dict[str, dict] = field(default_factory=dict)
    modules: dict[str, dict] = field(default_factory=dict)

    def agent_enabled(self) -> bool:
        return any(v.executable and v.available for v in self.ops.values())


def _major(v: str) -> str:
    return str(v).split(".")[0]


def ui_supported(screen: dict, ui_adapters: dict | None) -> bool | None:
    """True/False khi frontend đã báo danh sách adapter; None khi client không báo (API thuần) — không giả định hỗ trợ."""
    if ui_adapters is None:
        return None
    v = ui_adapters.get(screen.get("adapter_id"))
    return v is not None and _major(v) == _major(screen.get("ui_contract_version", "0"))


_cache: "OrderedDict[str, EffectiveCatalog]" = OrderedDict()
_lock = threading.Lock()


def build(conn, principal, mode: str, ui_adapters: dict | None = None) -> EffectiveCatalog:
    authz.check_session(conn, principal)
    eff = authz.effective(conn, principal.id)
    # Catalog có thể do process khác publish (entrypoint/CLI): process này vẫn phải import module để có binding tin cậy.
    loader.load_all()
    catalog.ensure_published(conn)
    rev, content = catalog.active(conn)
    srev = catalog.state_revision(conn)
    key = json.dumps([principal.id, principal.session_id, mode, rev, catalog.active_hash(conn), srev, eff.perm_revision, eff.business_date.isoformat(),
                      sorted((ui_adapters or {}).items()) if ui_adapters is not None else None, sorted(eff.permissions)])
    key = hashlib.sha256(key.encode()).hexdigest()
    with _lock:
        hit = _cache.get(key)
        if hit is not None:
            _cache.move_to_end(key)
            return hit
    states = catalog.module_states(conn)
    ec = EffectiveCatalog(eff, mode, rev, f"cat-{rev or 0}.{srev}", f"{eff.user_id}-{eff.perm_revision}")
    perms = eff.permissions
    pmode = _modes.policy_mode(mode)   # CT dùng chính sách loại thao tác/exposure của C
    for mid, m in (content or {}).get("modules", {}).items():
        st = states.get(mid) or {"enabled": True, "health": "ok", "disabled_operations": []}
        ec.modules[mid] = {"module_id": mid, "module_version": m["module_version"], "title": m.get("title", mid),
                           "lifecycle": m.get("lifecycle"), "enabled": st["enabled"], "health": st["health"]}
        cap_of = {oid: c["id"] for c in m.get("capabilities", []) for oid in c.get("operation_ids", [])}
        for o in m.get("operations", []):
            need = set((o.get("authorization") or {}).get("all_of", []))
            if not need <= perms:
                continue   # không quyền: không lộ
            reason = None
            b = bindings.get((o.get("binding") or {}).get("service_id", ""), (o.get("binding") or {}).get("handler_key", ""))
            if not st["enabled"] or o["id"] in (st.get("disabled_operations") or []):
                reason = "DISABLED"
            elif st["health"] != "ok" or b is None or (b.fn is None and o["binding"]["adapter"] == "local_service" and o["kind"] != "human_only"):
                reason = "UNAVAILABLE"
            exec_reason = None
            if o["kind"] == "human_only" or (b is not None and b.actor == "human_only"):
                exec_reason = "HUMAN_ONLY"
            elif o["kind"] not in MODE_KINDS.get(pmode, set()) or pmode not in set((o.get("exposure") or {}).get("modes", [])):
                exec_reason = "MODE_NOT_ALLOWED"
            ec.ops[o["id"]] = OpView(o, mid, cap_of.get(o["id"]), reason is None, reason, exec_reason is None, exec_reason)
        for c in m.get("capabilities", []):
            visible_ops = [oid for oid in c.get("operation_ids", []) if oid in ec.ops]
            if visible_ops and set(c.get("permission_keys", [])) <= perms:
                ec.caps.append({**c, "module_id": mid, "operation_ids": visible_ops,
                                "available": any(ec.ops[x].available for x in visible_ops)})
        for s in m.get("screens", []):
            if set(s.get("permission_keys", [])) <= perms:
                sup = ui_supported(s, ui_adapters)
                ec.screens[s["id"]] = {**s, "module_id": mid, "available": bool(st["enabled"] and st["health"] == "ok"),
                                       "ui_supported": sup}
    with _lock:
        _cache[key] = ec
        while len(_cache) > 256:
            _cache.popitem(last=False)
    return ec


def describe(conn, ec: EffectiveCatalog, op_id: str) -> dict | None:
    v = ec.ops.get(op_id)
    if v is None:
        return None
    o = v.op
    schema = manifest.resolve_schema(o.get("input_schema") or {"type": "object", "properties": {}, "additionalProperties": False}, conn)
    pres = dict(o.get("presentation") or {})
    sid = pres.get("screen_id")
    ui = None
    if sid:
        s = ec.screens.get(sid)
        ui = {"screen_id": sid, "ui_key": s and s.get("ui_key"), "available": bool(s and s["available"]), "ui_supported": s and s["ui_supported"]}
    rel = ec.screens.get(pres.get("related_screen_id") or "")
    return {"operation_id": o["id"], "capability_id": v.capability_id, "module_id": v.module_id, "title": o["title"],
            "description": o["description"], "when_to_use": o.get("when_to_use"), "kind": o["kind"],
            "contract_version": o["contract_version"], "descriptor_revision": manifest.descriptor_revision(o, schema),
            "input_schema": schema, "output": o.get("output"), "side_effects": o.get("side_effects", "none"),
            "scope": {"key": (o.get("authorization") or {}).get("scope_key"), "object_acl": (o.get("authorization") or {}).get("object_acl_required", False)},
            "result_semantics": o.get("result_semantics"), "limits": o.get("limits"), "ui": ui,
            "related_ui_key": rel and rel.get("ui_key"),
            "available": v.available, "unavailable_reason": v.reason, "agent_executable": v.executable, "not_executable_reason": v.exec_reason,
            "catalog_revision": ec.catalog_revision, "permission_revision": ec.permission_revision}


def menu(ec: EffectiveCatalog) -> list[dict]:
    items = []
    for s in ec.screens.values():
        if s.get("menu") and s["available"]:
            items.append({"screen_id": s["id"], "route": s["route"], "label": s["menu"]["label"], "icon": s["menu"].get("icon_id", "file"),
                          "order": s["menu"].get("order", 100), "module_id": s["module_id"],
                          "group": s["menu"].get("group", "work")})
    return sorted(items, key=lambda x: (x["order"], x["label"]))
