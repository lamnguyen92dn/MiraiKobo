"""Nguồn phân quyền có thẩm quyền: permission hiệu lực của MỘT người = permission theo role (role_permissions)
∪ cấp riêng còn hạn − thu hồi riêng còn hạn. Đọc thẳng DB mỗi lần dùng (không tin snapshot Principal đầu lượt);
hạn dùng kiểm bằng đồng hồ nghiệp vụ của server. Không hardcode role nghiệp vụ trong agent."""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass

from .. import clock, db
from ..errors import AppError, NOT_AUTHORIZED
from .auth import Principal

UNAUTHENTICATED = "UNAUTHENTICATED"


@dataclass(frozen=True)
class Effective:
    user_id: str
    username: str
    full_name: str
    unit_id: str
    roles: tuple[str, ...]
    clearance: int
    permissions: frozenset[str]
    perm_revision: int
    business_date: dt.date

    def has(self, key: str) -> bool:
        return key in self.permissions

    def principal(self, session_id: str, session_hash: str | None = None) -> Principal:
        """Principal dựng lại từ trạng thái HIỆN TẠI (role/đơn vị mới nhất) để gọi service."""
        return Principal(self.user_id, self.username, self.full_name, self.unit_id, self.roles, self.clearance, session_id, session_hash)


def check_session(conn, p: Principal) -> None:
    """Phiên đã đăng xuất/hết hạn thì dừng thao tác (DYN-15/21). Principal dựng trong test (không có hash) bỏ qua."""
    if not p.session_hash:
        return
    r = db.one(conn, "SELECT 1 FROM auth_sessions WHERE token_hash=%s AND user_id=%s AND expires_at > now()", (p.session_hash, p.id))
    if r is None:
        raise AppError(UNAUTHENTICATED, "Phiên đăng nhập đã hết hạn hoặc bị thu hồi; vui lòng đăng nhập lại", 401)


def effective(conn, user_id: str) -> Effective:
    u = db.one(conn, "SELECT id, username, full_name, unit_id, roles, clearance, perm_revision FROM users WHERE id=%s", (user_id,))
    if u is None:
        raise AppError(UNAUTHENTICATED, "Tài khoản không còn tồn tại", 401)
    today = clock.today(conn)
    perms = {r["permission_key"] for r in db.all_(conn, "SELECT permission_key FROM role_permissions WHERE role = ANY(%s)", (u["roles"],))}
    for r in db.all_(conn, "SELECT permission_key, effect, valid_until FROM user_permissions WHERE user_id=%s", (user_id,)):
        if r["valid_until"] is not None and r["valid_until"] < today:
            continue  # quyền riêng đã hết hạn theo ngày nghiệp vụ: không còn tác dụng (kể cả khi không có giao dịch nào tăng revision)
        if r["effect"] == "grant":
            perms.add(r["permission_key"])
        else:
            perms.discard(r["permission_key"])
    return Effective(u["id"], u["username"], u["full_name"], u["unit_id"], tuple(u["roles"]), u["clearance"], frozenset(perms),
                     u["perm_revision"], today)


def has(conn, user_id: str, key: str) -> bool:
    return effective(conn, user_id).has(key)


def require(conn, p: Principal, key: str, message: str = "Bạn không có quyền thực hiện thao tác này") -> Effective:
    check_session(conn, p)
    e = effective(conn, p.id)
    if not e.has(key):
        raise AppError(NOT_AUTHORIZED, message, 403, permission=key)
    return e


def require_tx(p: Principal, key: str, message: str = "Bạn không có quyền thực hiện thao tác này") -> Effective:
    with db.tx() as conn:
        return require(conn, p, key, message)


def grant(conn, user_id: str, key: str, by: str, valid_until: dt.date | None = None, note: str | None = None) -> None:
    """Cấp quyền riêng (do hệ thống phân quyền/quản trị gọi — không phải agent). Revision tăng bằng trigger cùng giao dịch."""
    conn.execute("""INSERT INTO user_permissions(user_id,permission_key,effect,valid_until,granted_by,note) VALUES (%s,%s,'grant',%s,%s,%s)
                    ON CONFLICT (user_id,permission_key) DO UPDATE SET effect='grant', valid_until=EXCLUDED.valid_until,
                    granted_by=EXCLUDED.granted_by, note=EXCLUDED.note, at=now()""", (user_id, key, valid_until, by, note))


def revoke(conn, user_id: str, key: str, by: str, note: str | None = None) -> None:
    """Thu hồi: ghi 'deny' (thắng cả quyền theo role), không xóa lịch sử."""
    conn.execute("""INSERT INTO user_permissions(user_id,permission_key,effect,granted_by,note) VALUES (%s,%s,'deny',%s,%s)
                    ON CONFLICT (user_id,permission_key) DO UPDATE SET effect='deny', valid_until=NULL, granted_by=EXCLUDED.granted_by,
                    note=EXCLUDED.note, at=now()""", (user_id, key, by, note))


def reset(conn, user_id: str, key: str) -> None:
    conn.execute("DELETE FROM user_permissions WHERE user_id=%s AND permission_key=%s", (user_id, key))


def _cli(argv: list[str] | None = None) -> int:
    """Quản trị quyền (người vận hành, không qua chat):
    python -m app.services.authz grant <username> <permission> [--until YYYY-MM-DD]
    python -m app.services.authz revoke <username> <permission>
    python -m app.services.authz reset <username> <permission>
    python -m app.services.authz show <username>"""
    import argparse
    import json
    ap = argparse.ArgumentParser(prog="python -m app.services.authz")
    ap.add_argument("action", choices=["grant", "revoke", "reset", "show"])
    ap.add_argument("username")
    ap.add_argument("permission", nargs="?")
    ap.add_argument("--until")
    ap.add_argument("--by", default="operator")
    a = ap.parse_args(argv)
    with db.tx() as conn:
        u = db.one(conn, "SELECT id FROM users WHERE username=%s", (a.username,))
        if u is None:
            print("không có người dùng"); return 1
        if a.action == "grant":
            grant(conn, u["id"], a.permission, a.by, dt.date.fromisoformat(a.until) if a.until else None)
        elif a.action == "revoke":
            revoke(conn, u["id"], a.permission, a.by)
        elif a.action == "reset":
            reset(conn, u["id"], a.permission)
        e = effective(conn, u["id"])
        print(json.dumps({"user": a.username, "perm_revision": e.perm_revision, "permissions": sorted(e.permissions)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        rc = _cli()
    finally:
        db.close_pool()
    raise SystemExit(rc)
