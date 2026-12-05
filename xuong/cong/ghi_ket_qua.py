"""Ghi trạng thái đạt của mã NT từ kết quả kiểm thử dạng JUnit (chỉ chạy trong CI trên nhánh chính).

Một mã NT đạt khi có ít nhất một kiểm thử ghi mã đó và mọi kiểm thử ghi mã đó đều qua.
Mã đang đạt mà nay trượt thì thành "hong".

    python -m xuong.cong.ghi_ket_qua --junit ket_qua/*.xml --lan-chay <đường dẫn lần chạy CI>
"""
from __future__ import annotations

import argparse
import datetime as dt
import glob
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict

from xuong.chung import MA_NT, YEU_CAU, doc_json, ghi_json


def doc_junit(tep: list[str]) -> dict[str, list[tuple[str, bool]]]:
    """Mã NT → [(tên kiểm thử, qua?)]. Mã lấy từ tên kiểm thử hoặc thuộc tính "nt" (plugin pytest_nt)."""
    kq: dict[str, list[tuple[str, bool]]] = defaultdict(list)
    for t in tep:
        for tc in ET.parse(t).getroot().iter("testcase"):
            ten = f"{tc.get('classname', '')}::{tc.get('name', '')}"
            ma = set(MA_NT.findall(ten))
            for p in tc.iter("property"):
                if p.get("name") == "nt":
                    ma.add(p.get("value"))
            if not ma:
                continue
            bo_qua = tc.find("skipped") is not None
            if bo_qua:
                continue
            qua = tc.find("failure") is None and tc.find("error") is None
            for m in ma:
                kq[m].append((ten, qua))
    return kq


def ap_dung(yc: dict, kq: dict, lan_chay: str) -> list[str]:
    doi = []
    luc = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    for ma, ds in kq.items():
        e = yc["muc"].get(ma)
        if not e or e["trang_thai"] == "da_bo":
            continue
        dat = all(q for _, q in ds)
        cu = e["trang_thai"]
        moi = "dat" if dat else ("hong" if cu in ("dat", "hong") else cu)
        e["kiem_thu"] = sorted({t for t, _ in ds})
        if dat:
            e["bang_chung"] = {"lan_chay": lan_chay, "luc": luc, "so_kiem_thu": len(ds)}
        if moi != cu:
            e["trang_thai"] = moi
            doi.append(f"{ma}: {cu} → {moi}")
    return doi


def chi_kiem(kq: dict, ma: list[str]) -> list[str]:
    """Cổng PR: mỗi mã NT của việc phải có kiểm thử thật sự chạy và qua (không bị bỏ qua)."""
    loi = []
    for m in ma:
        ds = kq.get(m, [])
        if not ds:
            loi.append(f"{m}: không có kiểm thử nào chạy (bị bỏ qua hoặc chưa có)")
        loi += [f"{m}: trượt {t}" for t, q in ds if not q]
    return loi


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--junit", nargs="+", required=True)
    ap.add_argument("--lan-chay", default="")
    ap.add_argument("--chi-kiem", nargs="*", help="chỉ kiểm các mã NT này đã chạy và qua, không ghi gì")
    a = ap.parse_args(argv)
    tep = [t for m in a.junit for t in glob.glob(m)]
    if a.chi_kiem is not None:
        loi = chi_kiem(doc_junit(tep), a.chi_kiem)
        print("\n".join(f"✗ {l}" for l in loi) or "đạt")
        return 1 if loi else 0
    yc = doc_json(YEU_CAU)
    doi = ap_dung(yc, doc_junit(tep), a.lan_chay)
    ghi_json(YEU_CAU, yc)
    print("\n".join(doi) or "không đổi")
    return 1 if any(d.endswith("→ hong") for d in doi) else 0


if __name__ == "__main__":
    sys.exit(main())
