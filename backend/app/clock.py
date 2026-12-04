"""Đồng hồ nghiệp vụ. Mặc định là đồng hồ server theo Asia/Ho_Chi_Minh.
Chỉ môi trường test/eval_sandbox mới được cố định thời điểm (bảng app_clock)."""
from __future__ import annotations

import datetime as dt
from zoneinfo import ZoneInfo

from . import config, db

TZ = ZoneInfo("Asia/Ho_Chi_Minh")


def now(conn=None) -> dt.datetime:
    if config.settings.is_sandbox:
        def _read(c):
            r = db.one(c, "SELECT fixed_at FROM app_clock WHERE id=1")
            return r["fixed_at"] if r else None
        fixed = _read(conn) if conn is not None else None
        if conn is None:
            with db.tx() as c:
                fixed = _read(c)
        if fixed:
            return fixed.astimezone(TZ)
    return dt.datetime.now(TZ)


def today(conn=None) -> dt.date:
    return now(conn).date()
