"""Băm mật khẩu demo (PBKDF2) và token phiên. Không lưu token thô trong DB."""
from __future__ import annotations

import hashlib
import hmac
import secrets

_ITER = 200_000


def hash_password(pw: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(8)
    d = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), _ITER).hex()
    return f"pbkdf2${_ITER}${salt}${d}"


def verify_password(pw: str, stored: str) -> bool:
    try:
        _, it, salt, d = stored.split("$")
    except ValueError:
        return False
    calc = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), int(it)).hex()
    return hmac.compare_digest(calc, d)


def new_token() -> str:
    return secrets.token_urlsafe(32)


def token_hash(tok: str) -> str:
    return hashlib.sha256(tok.encode()).hexdigest()


REDACT_KEYS = {"authorization", "api_key", "password", "token", "csrf", "cookie"}


def redact(obj):
    if isinstance(obj, dict):
        return {k: ("***" if k.lower() in REDACT_KEYS else redact(v)) for k, v in obj.items()}
    if isinstance(obj, list):
        return [redact(v) for v in obj]
    return obj
