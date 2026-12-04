"""Catalog capability: publish NGUYÊN TỬ một revision đã xác thực; bản lỗi bị ghi 'rejected' và KHÔNG thay bản đang
hoạt động; rollback bật lại một revision cũ; trạng thái module (feature flag/health/tắt từng operation) là lớp riêng.

catalog_revision hiệu lực = "<revision catalog>.<revision trạng thái module>" để agent/UI phát hiện mọi thay đổi."""
from __future__ import annotations

import threading

from .. import db
from ..db import J
from ..errors import AppError
from ..services import audit
from . import loader, manifest

_cache_lock = threading.Lock()
_content_cache: dict[tuple, dict] = {}


def _active_row(conn) -> dict | None:
    return db.one(conn, "SELECT revision, content_hash, created_at FROM capability_catalog WHERE status='active'")


def active(conn) -> tuple[int, dict] | tuple[None, None]:
    r = _active_row(conn)
    if r is None:
        return None, None
    rev, key = r["revision"], (r["revision"], r["content_hash"])   # khóa theo cả hash: revision có thể đánh lại sau reset CSDL
    with _cache_lock:
        c = _content_cache.get(key)
    if c is None:
        c = db.one(conn, "SELECT content FROM capability_catalog WHERE revision=%s", (rev,))["content"]
        with _cache_lock:
            _content_cache[key] = c
    return rev, c


def active_hash(conn) -> str | None:
    r = _active_row(conn)
    return r and r["content_hash"]


def state_revision(conn) -> int:
    return db.one(conn, "SELECT coalesce(max(revision),0) r FROM capability_module_state")["r"]


def module_states(conn) -> dict[str, dict]:
    return {r["module_id"]: r for r in db.all_(conn, "SELECT * FROM capability_module_state")}


def revision_label(conn) -> str:
    rev, _ = active(conn)
    return f"cat-{rev or 0}.{state_revision(conn)}"


_LOCK_KEY = 0x7474_6863  # khóa advisory cho mọi thao tác ghi catalog (publish/bootstrap/rollback)


def _lock(conn) -> None:
    conn.execute("SELECT pg_advisory_xact_lock(%s)", (_LOCK_KEY,))


def publish(conn, modules: list[dict] | None = None, *, by: str = "system", note: str | None = None) -> dict:
    """Xác thực toàn bộ module rồi ghi một revision mới ở trạng thái active trong CÙNG giao dịch với việc hạ bản cũ.
    Lỗi → ghi một dòng 'rejected' kèm lỗi (để truy vết), bản active cũ giữ nguyên."""
    modules = loader.declarations() if modules is None else modules
    content, errs = manifest.compile_catalog(modules)
    h = manifest.content_hash(content)
    _lock(conn)
    cur = _active_row(conn)
    if errs:
        r = conn.execute("""INSERT INTO capability_catalog(content,content_hash,status,errors,published_by,note)
                            VALUES (%s,%s,'rejected',%s,%s,%s) RETURNING revision""", (J(content), h, J(errs), by, note)).fetchone()
        audit.log(conn, "CATALOG_PUBLISH_REJECTED", "system", actor_id=None, reason=f"rev {r['revision']}",
                  params_redacted={"errors": errs[:20], "kept_active": cur and cur["revision"]})
        return {"status": "rejected", "revision": r["revision"], "errors": errs, "active_revision": cur and cur["revision"]}
    if cur and cur["content_hash"] == h:
        return {"status": "unchanged", "revision": cur["revision"]}
    conn.execute("UPDATE capability_catalog SET status='superseded' WHERE status='active'")
    r = conn.execute("""INSERT INTO capability_catalog(content,content_hash,status,published_by,note)
                        VALUES (%s,%s,'active',%s,%s) RETURNING revision""", (J(content), h, by, note)).fetchone()
    for mid, m in content["modules"].items():
        for p in m.get("permissions", []):
            conn.execute("""INSERT INTO permissions(key,module_id,description) VALUES (%s,%s,%s) ON CONFLICT (key) DO UPDATE
                            SET module_id=EXCLUDED.module_id, description=EXCLUDED.description, updated_at=now()""",
                         (p["key"], mid, p["description"]))
        conn.execute("INSERT INTO capability_module_state(module_id, updated_by) VALUES (%s,%s) ON CONFLICT DO NOTHING", (mid, by))
    audit.log(conn, "CATALOG_PUBLISHED", "system", reason=f"rev {r['revision']}",
              params_redacted={"modules": sorted(content["modules"]), "hash": h, "previous": cur and cur["revision"], "note": note})
    return {"status": "active", "revision": r["revision"], "hash": h}


def publish_tx(**kw) -> dict:
    with db.tx() as conn:
        return publish(conn, **kw)


def ensure_published(conn) -> None:
    """Lần chạy đầu (CSDL chưa có catalog) thì publish từ module đã nạp. Không ghi đè bản active đã có (rollback được giữ)."""
    if _active_row(conn) is None:
        _lock(conn)   # nhiều request đồng thời sau khi CSDL trống: chỉ một bên bootstrap, bên kia thấy bản vừa publish
        if _active_row(conn) is not None:
            return
        res = publish(conn, by="bootstrap", note="publish lần đầu")
        if res["status"] == "rejected":
            raise AppError("CATALOG_INVALID", "Catalog module không hợp lệ: " + "; ".join(res["errors"][:5]), 500)


def rollback(conn, revision: int, *, by: str, note: str | None = None) -> dict:
    _lock(conn)
    row = db.one(conn, "SELECT revision, status FROM capability_catalog WHERE revision=%s", (revision,))
    if row is None or row["status"] == "rejected":
        raise AppError("NOT_FOUND", "Không có revision hợp lệ để rollback", 404)
    cur = _active_row(conn)
    conn.execute("UPDATE capability_catalog SET status='rolled_back' WHERE status='active'")
    conn.execute("UPDATE capability_catalog SET status='active' WHERE revision=%s", (revision,))
    audit.log(conn, "CATALOG_ROLLBACK", "system", reason=f"{cur and cur['revision']} → {revision}", params_redacted={"by": by, "note": note})
    return {"status": "active", "revision": revision, "previous": cur and cur["revision"]}


def set_module_state(conn, module_id: str, *, by: str, enabled: bool | None = None, health: str | None = None,
                     disabled_operations: list[str] | None = None) -> None:
    conn.execute("INSERT INTO capability_module_state(module_id, updated_by) VALUES (%s,%s) ON CONFLICT DO NOTHING", (module_id, by))
    conn.execute("""UPDATE capability_module_state SET enabled=coalesce(%s,enabled), health=coalesce(%s,health),
                    disabled_operations=coalesce(%s,disabled_operations), revision=nextval('capability_state_seq'),
                    updated_by=%s, updated_at=now() WHERE module_id=%s""", (enabled, health, disabled_operations, by, module_id))
    audit.log(conn, "MODULE_STATE_CHANGED", "system", reason=module_id,
              params_redacted={"enabled": enabled, "health": health, "disabled_operations": disabled_operations, "by": by})
