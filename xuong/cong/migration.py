"""Migration chỉ thêm (nguyên tắc 6, ADR 0013).

- Không sửa, xóa hay đổi tên migration đã có (migrate.py kiểm checksum).
- Migration mới đánh số tiếp theo, từ 018.
- Migration mới không xóa hay đổi kiểu cột, không đổi tên. Bước thu gọn của ADR 0013 cần nhãn PR "thu-gon-loi".

    python -m xuong.cong.migration --base origin/main
"""
from __future__ import annotations

import argparse
import re
import sys

from xuong.chung import GOC, git, nhan_pr, tep_doi

THU_MUC = "backend/migrations/"
SO = re.compile(r"^(\d{3})_[a-z0-9_]+\.sql$")
NGUY_HIEM = re.compile(r"\b(DROP\s+(TABLE|COLUMN|SCHEMA|TYPE)|ALTER\s+COLUMN\s+\S+\s+(SET\s+DATA\s+)?TYPE|RENAME\s+(TO|COLUMN))\b", re.I)


def kiem(base: str) -> list[str]:
    loi = []
    co = [p for p in git("ls-tree", "--name-only", base, THU_MUC).split() if SO.match(p.rsplit("/", 1)[-1])]
    lon_nhat = max((int(SO.match(p.rsplit("/", 1)[-1]).group(1)) for p in co), default=17)
    so_moi = []
    for tt, t in tep_doi(base):
        if not t.startswith(THU_MUC) or "/initdb/" in t:
            continue
        ten = t.rsplit("/", 1)[-1]
        if tt != "A":
            loi.append(f"{t}: migration đã có không được sửa, xóa hay đổi tên")
            continue
        m = SO.match(ten)
        if not m:
            loi.append(f"{t}: tên phải dạng NNN_ten.sql")
            continue
        so_moi.append(int(m.group(1)))
        if NGUY_HIEM.search((GOC / t).read_text(encoding="utf-8")) and "thu-gon-loi" not in nhan_pr():
            loi.append(f"{t}: có lệnh xóa, đổi kiểu hoặc đổi tên; chỉ bước thu gọn mới được (nhãn thu-gon-loi)")
    mong = list(range(max(lon_nhat, 17) + 1, max(lon_nhat, 17) + 1 + len(so_moi)))
    if sorted(so_moi) != mong:
        loi.append(f"số migration mới phải là {mong}, đang có {sorted(so_moi)}")
    return loi


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--base", required=True)
    a = ap.parse_args(argv)
    loi = kiem(a.base)
    for l in loi:
        print("✗", l)
    if not loi:
        print("đạt")
    return 1 if loi else 0


if __name__ == "__main__":
    sys.exit(main())
