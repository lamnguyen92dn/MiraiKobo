"""Truy vết mã NT → kiểm thử (kế hoạch 13.4).

    python -m xuong.cong.truy_vet --bao-cao                 # bảng theo giai đoạn
    python -m xuong.cong.truy_vet --giai-doan G0            # thoát 1 nếu mã NT nào của G0 chưa có kiểm thử
    python -m xuong.cong.truy_vet --ma NT-G0-05 NT-G0-07    # thoát 1 nếu mã nào chưa có kiểm thử
"""
from __future__ import annotations

import argparse
import sys
from collections import defaultdict
from pathlib import Path

from xuong.chung import GOC, MA_NT, YEU_CAU, doc_json

THU_MUC_KIEM_THU = ["backend/tests", "frontend/e2e", "frontend/tests"]
DUOI = {".py", ".ts", ".tsx", ".js"}


def quet(goc: Path = GOC) -> dict[str, list[str]]:
    """Mã NT → các tệp kiểm thử có nhắc tới mã đó."""
    kq: dict[str, set[str]] = defaultdict(set)
    for td in THU_MUC_KIEM_THU:
        for p in (goc / td).rglob("*"):
            if p.suffix in DUOI and p.is_file() and "node_modules" not in p.parts:
                for ma in MA_NT.findall(p.read_text(encoding="utf-8", errors="replace")):
                    kq[ma].add(p.relative_to(goc).as_posix())
    return {k: sorted(v) for k, v in kq.items()}


def bao_cao(yc: dict, tv: dict) -> str:
    dong = ["| Giai đoạn | Mã NT | Có kiểm thử | Đạt |", "|---|---|---|---|"]
    nhom = defaultdict(lambda: [0, 0, 0])
    for ma, e in yc.get("muc", {}).items():
        if e["trang_thai"] == "da_bo":
            continue
        g = nhom[e["giai_doan"]]
        g[0] += 1
        g[1] += ma in tv
        g[2] += e["trang_thai"] == "dat"
    for gd in sorted(nhom, key=lambda x: (x[0] != "G", x)):
        t, k, d = nhom[gd]
        dong.append(f"| {gd} | {t} | {k} | {d} |")
    return "\n".join(dong)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--bao-cao", action="store_true")
    ap.add_argument("--giai-doan")
    ap.add_argument("--ma", nargs="*", default=[])
    a = ap.parse_args(argv)
    yc = doc_json(YEU_CAU, {"muc": {}})
    tv = quet()
    la = [m for m in tv if m not in yc["muc"]]
    if la:
        print("Kiểm thử nhắc tới mã NT không có trong đặc tả:", ", ".join(sorted(la)))
        return 1
    can = list(a.ma)
    if a.giai_doan:
        can += [m for m, e in yc["muc"].items() if e["giai_doan"] == a.giai_doan and e["trang_thai"] != "da_bo"]
    thieu = [m for m in can if m not in tv]
    if a.bao_cao or not can:
        print(bao_cao(yc, tv))
    if thieu:
        print("Mã NT chưa có kiểm thử:", ", ".join(thieu))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
