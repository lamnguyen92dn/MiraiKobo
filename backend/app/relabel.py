"""Bảo trì: bỏ nhãn "giả lập / demo / mô phỏng" khỏi dữ liệu CHỤP NHANH đang hiển thị của hồ sơ (tuyến duyệt, kết quả kiểm tra
đã lưu). Không đổi mã định danh, không đụng lịch sử hội thoại/nhật ký kiểm toán. Chạy lặp an toàn.
  python -m app.relabel            # áp dụng
  python -m app.relabel --dry-run  # chỉ đếm"""
from __future__ import annotations

import sys

from psycopg.rows import dict_row

from . import db
from .db import J
from .textlabels import clean_tree


def run(conn, dry: bool = False) -> dict:
    n = 0
    rows = conn.cursor(row_factory=dict_row).execute("SELECT id, route, last_validation FROM requests").fetchall()
    for r in rows:
        route, lv = clean_tree(r["route"]), clean_tree(r["last_validation"])
        if route != r["route"] or lv != r["last_validation"]:
            n += 1
            if not dry:
                conn.execute("UPDATE requests SET route=%s, last_validation=%s WHERE id=%s", (J(route), J(lv), r["id"]))
    return {"requests_relabeled": n, "dry_run": dry}


if __name__ == "__main__":
    try:
        with db.tx() as c:
            print(run(c, "--dry-run" in sys.argv))
    finally:
        db.close_pool()
