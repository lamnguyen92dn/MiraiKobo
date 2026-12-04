"""Phiên đăng nhập phía server. Danh tính/vai trò chỉ lấy từ phiên, không từ hội thoại."""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass

from .. import config, db
from ..errors import AppError, NOT_AUTHORIZED
from ..security import new_token, token_hash, verify_password


@dataclass(frozen=True)
class Principal:
    id: str
    username: str
    full_name: str
    unit_id: str
    roles: tuple[str, ...]
    clearance: int
    session_id: str
    session_hash: str | None = None   # để kiểm lại phiên (hết hạn/đăng xuất) ở mỗi lần thực thi thao tác

    def has(self, role: str) -> bool:
        return role in self.roles

    def as_owner(self) -> dict:
        return {"id": self.id, "unit_id": self.unit_id}

    def public(self) -> dict:
        return {"id": self.id, "username": self.username, "full_name": self.full_name, "unit_id": self.unit_id,
                "roles": list(self.roles)}


def login(username: str, password: str) -> tuple[str, str, dict]:
    with db.tx() as conn:
        u = db.one(conn, "SELECT * FROM users WHERE username=%s", (username,))
        if u is None or not verify_password(password, u["password_hash"]):
            raise AppError(NOT_AUTHORIZED, "Sai tài khoản hoặc mật khẩu", 401)
        tok, csrf = new_token(), new_token()
        conn.execute("INSERT INTO auth_sessions(token_hash,user_id,csrf_token,expires_at) VALUES (%s,%s,%s,%s)",
                     (token_hash(tok), u["id"], csrf,
                      dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=config.settings.session_ttl_hours)))
        return tok, csrf, {"id": u["id"], "username": u["username"], "full_name": u["full_name"], "roles": u["roles"]}


def principal_from_token(tok: str | None, csrf: str | None = None, require_csrf: bool = False) -> Principal:
    if not tok:
        raise AppError(NOT_AUTHORIZED, "Chưa đăng nhập", 401)
    with db.tx() as conn:
        r = db.one(conn, """SELECT s.csrf_token, s.token_hash, u.* FROM auth_sessions s JOIN users u ON u.id=s.user_id
                             WHERE s.token_hash=%s AND s.expires_at > now()""", (token_hash(tok),))
    if r is None:
        raise AppError(NOT_AUTHORIZED, "Phiên hết hạn", 401)
    if require_csrf and csrf != r["csrf_token"]:
        raise AppError(NOT_AUTHORIZED, "Thiếu/sai CSRF token", 403)
    return Principal(r["id"], r["username"], r["full_name"], r["unit_id"], tuple(r["roles"]), r["clearance"],
                     r["token_hash"][:12], r["token_hash"])


def logout(tok: str) -> None:
    with db.tx() as conn:
        conn.execute("DELETE FROM auth_sessions WHERE token_hash=%s", (token_hash(tok),))
