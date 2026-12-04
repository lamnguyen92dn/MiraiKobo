"""Khóa ký webhook của plugin (Standard Webhooks): quản trị tạo trên trang Plugin, nhiều khóa, có thời hạn hoặc vô thời hạn.

HMAC cần chính khóa gốc để kiểm chữ ký nên không lưu được dạng băm; khóa được mã hóa AES-256-GCM khi lưu, với khóa chủ của
máy chủ: biến môi trường TTHC_PLUGIN_KEY_ENCRYPTION_KEY (base64, 32 byte) hoặc tệp TTHC_PLUGIN_KEY_FILE (mặc định
/data/plugin-keys/master.key, tự tạo quyền 600 ở lần đầu). Khóa chỉ trả về MỘT LẦN lúc tạo; danh sách chỉ có dấu vân tay."""
from __future__ import annotations

import base64
import datetime as dt
import hashlib
import os
import pathlib
import secrets
import threading

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from .. import db
from ..errors import AppError, NOT_FOUND

_lock = threading.Lock()
_master: bytes | None = None


def _master_key() -> bytes:
    global _master
    with _lock:
        if _master is not None:
            return _master
        env = os.environ.get("TTHC_PLUGIN_KEY_ENCRYPTION_KEY")
        if env:
            k = base64.b64decode(env)
        else:
            path = pathlib.Path(os.environ.get("TTHC_PLUGIN_KEY_FILE", "/data/plugin-keys/master.key"))
            try:
                if not path.exists():
                    path.parent.mkdir(parents=True, exist_ok=True)
                    fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
                    with os.fdopen(fd, "w") as f:
                        f.write(base64.b64encode(secrets.token_bytes(32)).decode())
                k = base64.b64decode(path.read_text().strip())
            except OSError as e:
                raise AppError("KEY_STORE_UNAVAILABLE", f"Máy chủ chưa có nơi lưu khóa chủ cho khóa ký webhook ({type(e).__name__})", 503) from None
        if len(k) != 32:
            raise AppError("KEY_STORE_UNAVAILABLE", "Khóa chủ của máy chủ phải dài 32 byte", 503)
        _master = k
        return k


def reset_master_cache() -> None:   # kiểm thử
    global _master
    with _lock:
        _master = None


def _encrypt(code: str, key_id: str, secret: bytes) -> str:
    nonce = secrets.token_bytes(12)
    return base64.b64encode(nonce + AESGCM(_master_key()).encrypt(nonce, secret, f"{code}:{key_id}".encode())).decode()


def _decrypt(code: str, key_id: str, blob: str) -> bytes:
    raw = base64.b64decode(blob)
    return AESGCM(_master_key()).decrypt(raw[:12], raw[12:], f"{code}:{key_id}".encode())


def fingerprint(secret: bytes) -> str:
    return hashlib.sha256(secret).hexdigest()[:8]


def state(k: dict, now: dt.datetime) -> str:
    if k["status"] == "revoked":
        return "revoked"
    if k["valid_from"] > now:
        return "pending"
    if k["valid_until"] is not None and k["valid_until"] <= now:
        return "expired"
    return "valid"


def _parse_ts(v, name: str) -> dt.datetime | None:
    if v in (None, ""):
        return None
    try:
        t = dt.datetime.fromisoformat(str(v))
    except ValueError:
        raise AppError("VALIDATION_ERROR", f"{name} không đúng dạng ngày giờ", 422) from None
    return t if t.tzinfo else t.replace(tzinfo=dt.timezone(dt.timedelta(hours=7)))


def create(conn, code: str, label: str, valid_from, valid_until, by: str) -> dict:
    label = (label or "").strip()
    if not label or len(label) > 100:
        raise AppError("VALIDATION_ERROR", "Khóa cần nhãn (tối đa 100 ký tự), ví dụ tên hệ thống gửi", 422)
    vf = _parse_ts(valid_from, "Hiệu lực từ") or dt.datetime.now(dt.timezone.utc)
    vu = _parse_ts(valid_until, "Hiệu lực đến")
    if vu is not None and vu <= vf:
        raise AppError("VALIDATION_ERROR", "Hiệu lực đến phải sau hiệu lực từ", 422)
    raw = secrets.token_bytes(32)
    kid = "whk_" + secrets.token_hex(8)
    conn.execute("""INSERT INTO plugin_webhook_keys(id,code,label,secret_enc,fingerprint,valid_from,valid_until,created_by)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)""", (kid, code, label, _encrypt(code, kid, raw), fingerprint(raw), vf, vu, by))
    return {"id": kid, "label": label, "secret": "whsec_" + base64.b64encode(raw).decode(), "fingerprint": fingerprint(raw),
            "valid_from": vf.isoformat(), "valid_until": vu.isoformat() if vu else None}


def list_keys(conn, code: str) -> list[dict]:
    now = dt.datetime.now(dt.timezone.utc)
    rows = db.all_(conn, """SELECT id, label, fingerprint, valid_from, valid_until, status, created_by, created_at, revoked_by,
                                   revoked_at, last_used_at FROM plugin_webhook_keys WHERE code=%s ORDER BY created_at DESC""", (code,))
    return [{**r, "state": state(r, now)} for r in rows]


def get_key(conn, code: str, kid: str) -> dict:
    r = db.one(conn, "SELECT * FROM plugin_webhook_keys WHERE code=%s AND id=%s FOR UPDATE", (code, kid))
    if r is None:
        raise AppError(NOT_FOUND, "Không có khóa này", 404)
    return r


def update_validity(conn, code: str, kid: str, valid_until, label: str | None) -> None:
    k = get_key(conn, code, kid)
    if k["status"] == "revoked":
        raise AppError("INVALID_TRANSITION", "Khóa đã thu hồi, không sửa được", 409)
    vu = _parse_ts(valid_until, "Hiệu lực đến")
    if vu is not None and vu <= k["valid_from"]:
        raise AppError("VALIDATION_ERROR", "Hiệu lực đến phải sau hiệu lực từ", 422)
    conn.execute("UPDATE plugin_webhook_keys SET valid_until=%s, label=coalesce(%s,label) WHERE id=%s",
                 (vu, (label or "").strip() or None, kid))


def revoke(conn, code: str, kid: str, by: str) -> None:
    k = get_key(conn, code, kid)
    if k["status"] == "revoked":
        return
    conn.execute("UPDATE plugin_webhook_keys SET status='revoked', revoked_by=%s, revoked_at=now() WHERE id=%s", (by, kid))


def usable(conn, code: str, now: dt.datetime | None = None) -> list[tuple[str, bytes]]:
    """Các khóa còn hiệu lực tại thời điểm nhận: (mã khóa, khóa gốc)."""
    now = now or dt.datetime.now(dt.timezone.utc)
    rows = db.all_(conn, """SELECT id, secret_enc FROM plugin_webhook_keys WHERE code=%s AND status='active'
                            AND valid_from <= %s AND (valid_until IS NULL OR valid_until > %s)""", (code, now, now))
    return [(r["id"], _decrypt(code, r["id"], r["secret_enc"])) for r in rows]


def mark_used(conn, kid: str) -> None:
    conn.execute("UPDATE plugin_webhook_keys SET last_used_at=now() WHERE id=%s", (kid,))
