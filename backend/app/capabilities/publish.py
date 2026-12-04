"""CLI của publisher catalog (chỉ người vận hành/CI chạy trên máy chủ; chat không có đường tới đây).

  python -m app.capabilities.publish                     # xác thực + publish module đã nạp (không đổi → 'unchanged')
  python -m app.capabilities.publish --validate          # chỉ xác thực, không ghi
  python -m app.capabilities.publish --list              # các revision gần đây
  python -m app.capabilities.publish --rollback 7        # bật lại revision 7
  python -m app.capabilities.publish --disable leave     # tắt module (feature flag); --enable để bật lại
  python -m app.capabilities.publish --unhealthy leave   # đánh dấu không khỏe; --healthy để khôi phục
"""
from __future__ import annotations

import argparse
import json

from .. import db
from . import catalog, loader, manifest


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m app.capabilities.publish")
    ap.add_argument("--validate", action="store_true")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--rollback", type=int)
    for k in ("disable", "enable", "unhealthy", "healthy"):
        ap.add_argument(f"--{k}", metavar="MODULE")
    ap.add_argument("--note")
    ap.add_argument("--by", default="operator")
    a = ap.parse_args(argv)
    if a.validate:
        _, errs = manifest.compile_catalog(loader.declarations())
        print(json.dumps({"valid": not errs, "errors": errs}, ensure_ascii=False, indent=2))
        return 1 if errs else 0
    with db.tx() as conn:
        if a.list:
            rows = db.all_(conn, "SELECT revision, status, content_hash, published_by, note, created_at FROM capability_catalog ORDER BY revision DESC LIMIT 20")
            print(json.dumps(rows, ensure_ascii=False, indent=2, default=str))
            return 0
        if a.rollback:
            print(json.dumps(catalog.rollback(conn, a.rollback, by=a.by, note=a.note), ensure_ascii=False))
            return 0
        for flag, kw in (("disable", {"enabled": False}), ("enable", {"enabled": True}), ("unhealthy", {"health": "unhealthy"}),
                         ("healthy", {"health": "ok"})):
            mid = getattr(a, flag)
            if mid:
                catalog.set_module_state(conn, mid, by=a.by, **kw)
                print(json.dumps({"module": mid, **kw, "catalog_revision": catalog.revision_label(conn)}, ensure_ascii=False))
                return 0
        res = catalog.publish(conn, by=a.by, note=a.note)
        print(json.dumps(res, ensure_ascii=False))
        return 1 if res["status"] == "rejected" else 0


if __name__ == "__main__":
    try:
        rc = main()
    finally:
        db.close_pool()
    raise SystemExit(rc)
