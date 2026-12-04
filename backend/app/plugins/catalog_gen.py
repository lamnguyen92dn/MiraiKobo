"""Sinh khai báo module cho catalog động từ các plugin đang kích hoạt: mỗi plugin bật "thao tác cho trợ lý" có một thao tác đọc
dữ liệu của chính người dùng, đi qua ba công cụ lõi như mọi module khác. Một binding chung cho mọi plugin."""
from __future__ import annotations

import datetime as dt

from .. import clock, db
from ..capabilities.bindings import ExecContext, bind
from ..errors import AppError
from . import connector, engine

PREFIX = "plugin_"


def module_id(code: str) -> str:
    return PREFIX + code


def permission(code: str) -> str:
    return f"{PREFIX}{code}.read"


def declaration(p: dict) -> dict | None:
    d = p["definition"]
    ao = d.get("agent_operation") or {}
    if not ao.get("enabled"):
        return None
    mid, perm = module_id(p["code"]), permission(p["code"])
    oid = f"{mid}.list_mine"
    return {
        "manifest_schema_version": "1.0", "module_id": mid, "module_version": f"1.{p['version']}.0", "lifecycle": "active",
        "title": p["name"],
        "permissions": [{"key": perm, "description": f"Xem {p['name'].lower()} của chính mình (plugin)"}],
        "capabilities": [{"id": f"{mid}.du_lieu", "title": p["name"], "description": ao["description"],
                          "intent_examples": ao.get("examples") or [ao["title"]],
                          "keywords": [p["name"].lower(), p["dtype"]["name"].lower()], "synonyms": [],
                          "operation_ids": [oid], "permission_keys": [perm],
                          "limits": "Dữ liệu đọc từ hệ thống ngoài qua plugin; chỉ của chính người dùng."}],
        "operations": [{
            "id": oid, "contract_version": "1.0.0", "kind": "read", "title": ao["title"], "description": ao["description"],
            "input_schema": {"type": "object", "properties": {
                "from_date": {"type": ["string", "null"], "format": "date", "title": "Từ ngày"},
                "to_date": {"type": ["string", "null"], "format": "date", "title": "Đến ngày"}},
                "required": [], "additionalProperties": False},
            "output": {"type": "list"}, "authorization": {"all_of": [perm], "scope_key": "SELF"},
            "exposure": {"modes": ["B", "C", "C0"]},
            "binding": {"adapter": "local_service", "service_id": "plugins", "handler_key": "list_mine"},
            "execution_policy": {"timeout_ms": 15000, "max_retries": 0}}],
        "screens": [],
    }


def declarations(conn) -> list[dict]:
    return [m for m in (declaration(p) for p in engine.active(conn)) if m]


def declarations_tx() -> list[dict]:
    try:
        with db.tx() as conn:
            return declarations(conn)
    except Exception:  # noqa: BLE001 — chưa có bảng plugin (CSDL cũ) hoặc chưa có pool: không có module plugin
        return []


@bind("core", "plugins", "list_mine", "read")
def list_mine(ectx: ExecContext, a: dict) -> dict:
    code = ectx.operation["id"].split(".")[0][len(PREFIX):]
    with db.tx() as conn:
        p = next((x for x in engine.active(conn) if x["code"] == code), None)
        today = clock.today(conn)
        observed = clock.now(conn).isoformat()
        user = db.one(conn, "SELECT id, username, employee_code, email FROM users WHERE id=%s", (ectx.principal.id,))
    if p is None:
        raise AppError("UNAVAILABLE", "Plugin không còn kích hoạt", 503)
    try:
        d0 = connector.parse_date(a.get("from_date")) or today
        d1 = connector.parse_date(a.get("to_date")) or (d0 + dt.timedelta(days=30))
    except ValueError:
        raise AppError("VALIDATION_ERROR", "Ngày không hợp lệ", 422) from None
    try:
        with db.tx() as conn:
            got = engine.load_records(conn, p, user, d0, d1)
    except connector.FetchError as e:
        raise AppError("UNAVAILABLE", e.message, 503) from None
    period = p["dtype"]["period"]
    items = []
    for r in got["records"]:
        s, e = engine._period(r, period)
        if s and e and not (s <= d1 and e >= d0):
            continue
        extra = {k: (v.isoformat() if isinstance(v, dt.date) else v) for k, v in r.items()}
        rid = engine.rec_id(p["dtype"], r)
        items.append({"id": rid, "code": rid, "name": engine.rec_title(p["dtype"], r), "summary": engine._fmt_item(r, p["dtype"]), **extra})
    return {"data": {"items": items},
            "meta": {"scope": {"key": "SELF", "label": f"{p['name']} của bạn từ {d0.strftime('%d/%m/%Y')} đến {d1.strftime('%d/%m/%Y')}"},
                     "item_noun": p["dtype"]["name"].lower(), "filters": {"from_date": d0.isoformat(), "to_date": d1.isoformat()},
                     "source": f"plugin {p['code']} phiên bản {p['version']}", "observed_at": observed, "total": len(items),
                     "total_is_exact": len(items) < connector.MAX_ITEMS, "has_more": False, "next_cursor": None,
                     "complete": not got["problems"], "freshness": "LIVE"}}
