"""Khóa kiểm thử nghiệm thu bằng mã băm và chặn kiểm thử bị bỏ qua (kế hoạch 13.4, 13.5).

    python -m xuong.cong.ma_bam khoa --ma NT-G0-05 NT-G0-07   # điều phối: khóa các tệp kiểm thử của các mã này
    python -m xuong.cong.ma_bam kiem                          # mọi tệp đã khóa phải còn nguyên
    python -m xuong.cong.ma_bam bo-qua --base origin/main     # dòng thêm mới không được bỏ qua kiểm thử
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import re
import sys

from xuong.chung import GOC, KHOA, doc_json, ghi_json, git
from xuong.cong.truy_vet import quet

BO_QUA = re.compile(
    r"pytest\.mark\.(skip|skipif|xfail)|pytest\.skip\(|pytest\.xfail\(|@unittest\.skip"
    r"|\b(test|it|describe)\.(skip|only|fixme)\(|\bxit\(|\bxdescribe\("
)


def bam(duong_dan: str) -> str:
    return hashlib.sha256((GOC / duong_dan).read_bytes()).hexdigest()


def khoa(ma: list[str]) -> list[str]:
    tv = quet()
    k = doc_json(KHOA, {"tep": {}})
    tep = sorted({t for m in ma for t in tv.get(m, [])})
    for t in tep:
        k["tep"][t] = {"sha256": bam(t), "ma": sorted(set(k["tep"].get(t, {}).get("ma", [])) | {m for m in ma if t in tv.get(m, [])}),
                       "khoa_luc": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")}
    ghi_json(KHOA, k)
    return tep


def kiem() -> list[str]:
    k = doc_json(KHOA, {"tep": {}})
    loi = []
    for t, e in k["tep"].items():
        if not (GOC / t).exists():
            loi.append(f"{t}: đã bị xóa")
        elif bam(t) != e["sha256"]:
            loi.append(f"{t}: đã bị sửa (khóa cho {', '.join(e['ma'])})")
    return loi


def bo_qua(base: str) -> list[str]:
    diff = git("diff", "-U0", f"{base}...HEAD", "--", "backend/tests", "frontend/e2e", "frontend/tests")
    loi, tep = [], None
    for d in diff.splitlines():
        if d.startswith("+++ "):
            tep = d[6:]
        elif d.startswith("+") and not d.startswith("+++") and BO_QUA.search(d):
            loi.append(f"{tep}: {d[1:].strip()}")
    return loi


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="lenh", required=True)
    s = sub.add_parser("khoa")
    s.add_argument("--ma", nargs="+", required=True)
    sub.add_parser("kiem")
    s = sub.add_parser("bo-qua")
    s.add_argument("--base", required=True)
    a = ap.parse_args(argv)
    if a.lenh == "khoa":
        tep = khoa(a.ma)
        print("Đã khóa:", ", ".join(tep) or "(không có tệp)")
        return 0 if tep else 1
    loi = kiem() if a.lenh == "kiem" else bo_qua(a.base)
    for l in loi:
        print("✗", l)
    if not loi:
        print("đạt")
    return 1 if loi else 0


if __name__ == "__main__":
    sys.exit(main())
