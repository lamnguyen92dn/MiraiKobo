"""Kho bí mật gọi API ra ngoài (trang Plugin → Bí mật kết nối). Quản trị nhập/thay giá trị trên giao diện; giá trị được mã hóa
AES-256-GCM khi lưu bằng khóa chủ của máy chủ (cùng khóa chủ với khóa ký webhook, keys._master_key), AAD = "secret:<tên>".
Giá trị KHÔNG BAO GIỜ được trả lại qua API; danh sách chỉ có tên, nhãn, dấu vân tay, plugin đang dùng.
Khai báo plugin tham chiếu bằng connection.auth.secret_ref = <tên>; cách cũ secret_env (biến môi trường) vẫn dùng được."""
from __future__ import annotations

import base64
import re
import secrets as _rnd

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from .. import db
from ..errors import AppError, NOT_FOUND
from ..services import audit
from ..services.auth import Principal
from .keys import _master_key, fingerprint

NAME = re.compile(r"^[A-Z][A-Z0-9_]{2,60}$")
MAX_LEN = 4096


def _enc(name: str, value: str) -> str:
    nonce = _rnd.token_bytes(12)
    return base64.b64encode(nonce + AESGCM(_master_key()).encrypt(nonce, value.encode(), f"secret:{name}".encode())).decode()


def _dec(name: str, blob: str) -> str:
    raw = base64.b64decode(blob)
    return AESGCM(_master_key()).decrypt(raw[:12], raw[12:], f"secret:{name}".encode()).decode()


def names(conn) -> set[str]:
    try:
        return {r["name"] for r in db.all_(conn, "SELECT name FROM plugin_secrets")}
    except Exception:  # noqa: BLE001 — CSDL chưa có migration 016
        return set()


def resolve(name: str) -> str | None:
    """Giá trị bí mật để gọi API (dùng trong luồng gọi, có thể chạy song song: mở kết nối CSDL riêng)."""
    with db.tx() as conn:
        r = db.one(conn, "SELECT secret_enc FROM plugin_secrets WHERE name=%s", (name,))
        if r is None:
            return None
        conn.execute("UPDATE plugin_secrets SET last_used_at=now() WHERE name=%s", (name,))
    return _dec(name, r["secret_enc"])


def _users(conn) -> dict[str, list[dict]]:
    """Tên bí mật → plugin đang tham chiếu (bản đang soạn hoặc phiên bản đang chạy)."""
    out: dict[str, list[dict]] = {}
    rows = db.all_(conn, """SELECT p.code, p.name, p.status, p.definition->'connection'->'auth'->>'secret_ref' AS draft_ref,
                                   v.definition->'connection'->'auth'->>'secret_ref' AS live_ref
                            FROM plugins p LEFT JOIN plugin_versions v ON v.code=p.code AND v.version=p.active_version""")
    for r in rows:
        for ref, live in ((r["live_ref"], True), (r["draft_ref"], False)):
            if ref and not any(x["code"] == r["code"] for x in out.get(ref, [])):
                out.setdefault(ref, []).append({"code": r["code"], "name": r["name"], "running": live and r["status"] == "active"})
    return out


def _need(p: Principal) -> None:
    from .service import _need as need
    need(p)


def list_secrets(p: Principal) -> list[dict]:
    _need(p)
    with db.tx() as conn:
        used = _users(conn)
        rows = db.all_(conn, """SELECT name, label, fingerprint, created_by, created_at, updated_by, updated_at, last_used_at
                                FROM plugin_secrets ORDER BY name""")
    return [{**r, "used_by": used.get(r["name"], [])} for r in rows]


def _check_value(value) -> str:
    if not isinstance(value, str) or not value.strip() or len(value) > MAX_LEN:
        raise AppError("VALIDATION_ERROR", f"Giá trị bí mật không được trống, tối đa {MAX_LEN} ký tự", 422)
    return value.strip()


def create(p: Principal, body: dict) -> list[dict]:
    _need(p)
    name, label = str(body.get("name", "")).strip(), str(body.get("label", "")).strip()
    if not NAME.match(name):
        raise AppError("VALIDATION_ERROR", "Tên bí mật gồm chữ HOA không dấu, số, gạch dưới (3–61 ký tự), bắt đầu bằng chữ, ví dụ SERVICEDESK_API_KEY", 422)
    if not label or len(label) > 100:
        raise AppError("VALIDATION_ERROR", "Cần nhãn (tối đa 100 ký tự), ví dụ hệ thống dùng bí mật này", 422)
    value = _check_value(body.get("value"))
    with db.tx() as conn:
        if db.one(conn, "SELECT 1 FROM plugin_secrets WHERE name=%s", (name,)):
            raise AppError("CONFLICT", "Đã có bí mật cùng tên; dùng Thay giá trị", 409)
        conn.execute("""INSERT INTO plugin_secrets(name,label,secret_enc,fingerprint,created_by,updated_by)
                        VALUES (%s,%s,%s,%s,%s,%s)""", (name, label, _enc(name, value), fingerprint(value.encode()), p.id, p.id))
        audit.log(conn, "PLUGIN_SECRET_CREATED", "admin", actor_id=p.id, reason=name)
    return list_secrets(p)


def update(p: Principal, name: str, body: dict) -> list[dict]:
    """Thay giá trị (xoay bí mật) và/hoặc sửa nhãn. Plugin đang tham chiếu dùng giá trị mới từ lần gọi kế tiếp."""
    _need(p)
    with db.tx() as conn:
        if not db.one(conn, "SELECT 1 FROM plugin_secrets WHERE name=%s FOR UPDATE", (name,)):
            raise AppError(NOT_FOUND, "Không có bí mật này", 404)
        if body.get("value") is not None:
            v = _check_value(body["value"])
            conn.execute("UPDATE plugin_secrets SET secret_enc=%s, fingerprint=%s, updated_by=%s, updated_at=now() WHERE name=%s",
                         (_enc(name, v), fingerprint(v.encode()), p.id, name))
        lb = str(body.get("label") or "").strip()
        if lb:
            conn.execute("UPDATE plugin_secrets SET label=%s, updated_by=%s, updated_at=now() WHERE name=%s", (lb[:100], p.id, name))
        audit.log(conn, "PLUGIN_SECRET_UPDATED", "admin", actor_id=p.id, reason=name,
                  params_redacted={"value_changed": body.get("value") is not None})
    from . import engine
    engine.clear_cache()
    return list_secrets(p)


def delete(p: Principal, name: str) -> list[dict]:
    _need(p)
    with db.tx() as conn:
        used = _users(conn).get(name, [])
        if used:
            raise AppError("SECRET_IN_USE", "Bí mật đang được plugin tham chiếu: " + ", ".join(u["name"] for u in used)
                           + ". Đổi khai báo các plugin đó trước khi xóa.", 409)
        n = conn.execute("DELETE FROM plugin_secrets WHERE name=%s", (name,)).rowcount
        if not n:
            raise AppError(NOT_FOUND, "Không có bí mật này", 404)
        audit.log(conn, "PLUGIN_SECRET_DELETED", "admin", actor_id=p.id, reason=name)
    return list_secrets(p)
