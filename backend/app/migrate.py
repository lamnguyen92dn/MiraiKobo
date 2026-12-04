"""Chạy migration SQL theo thứ tự tên tệp; ghi vào bảng schema_migrations."""
from __future__ import annotations

import hashlib
import pathlib
import sys

import psycopg

from . import config

MIG_DIR = pathlib.Path(__file__).resolve().parent.parent / "migrations"


def migrate(database_url: str | None = None, reset: bool = False) -> list[str]:
    url = database_url or config.settings.database_url
    applied: list[str] = []
    with psycopg.connect(url, autocommit=True) as conn:
        if reset:
            conn.execute("DROP SCHEMA public CASCADE; CREATE SCHEMA public;")
        conn.execute("""CREATE TABLE IF NOT EXISTS schema_migrations(
            name text PRIMARY KEY, sha256 text NOT NULL, applied_at timestamptz DEFAULT now())""")
        done = {r[0]: r[1] for r in conn.execute("SELECT name, sha256 FROM schema_migrations")}
        for f in sorted(MIG_DIR.glob("*.sql")):
            sql = f.read_text(encoding="utf-8")
            digest = hashlib.sha256(sql.encode()).hexdigest()
            if f.name in done:
                if done[f.name] != digest:
                    raise RuntimeError(f"Migration {f.name} đã chạy nhưng nội dung đổi; tạo migration mới thay vì sửa.")
                continue
            with conn.transaction():
                conn.execute(sql)
                conn.execute("INSERT INTO schema_migrations(name, sha256) VALUES (%s,%s)", (f.name, digest))
            applied.append(f.name)
    return applied


if __name__ == "__main__":
    print(migrate(reset="--reset" in sys.argv))
