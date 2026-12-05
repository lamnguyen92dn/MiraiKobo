"""Chặn PR sửa đường dẫn được bảo vệ hoặc sửa ngoài phạm vi việc (kế hoạch 13.4).

    python -m xuong.cong.bao_ve --base origin/main [--viec exec-plans/active/G0-003.md]

Nhãn PR (biến NHAN_PR) mở khóa: "doi-dac-ta" cho đặc tả (trọng tài đã quyết), "dieu-phoi" cho tệp của xưởng.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from xuong.chung import GOC, doc_cau_hinh, khop, nhan_pr, tep_doi
from xuong.dieu_phoi.viec import doc_viec

# Tác tử được ghi nhật ký tiến độ và nhật ký quyết định của việc mình, không được sửa tệp việc (do điều phối giữ).
LUON_DUOC = ["tien_do.md", "exec-plans/nhat_ky/**"]


def kiem(doi: list[tuple[str, str]], cau_hinh: dict, nhan: set[str], pham_vi: list[str] | None) -> list[str]:
    bv = cau_hinh["bao_ve"]
    loi = []
    for _, t in doi:
        if khop(t, bv["khong_bao_gio"]):
            loi.append(f"{t}: không bao giờ được sửa")
        elif khop(t, bv["can_nhan_doi_dac_ta"]) and "doi-dac-ta" not in nhan:
            loi.append(f"{t}: là đặc tả; đổi đặc tả phải qua trọng tài (nhãn doi-dac-ta)")
        elif khop(t, bv["chi_dieu_phoi"]) and "dieu-phoi" not in nhan:
            loi.append(f"{t}: chỉ điều phối được sửa")
        elif pham_vi is not None and not khop(t, pham_vi + LUON_DUOC):
            loi.append(f"{t}: nằm ngoài phạm vi của việc")
    return loi


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--base", required=True)
    ap.add_argument("--viec")
    a = ap.parse_args(argv)
    pham_vi = doc_viec(Path(GOC / a.viec)).pham_vi if a.viec else None
    loi = kiem(tep_doi(a.base), doc_cau_hinh(), nhan_pr(), pham_vi)
    for l in loi:
        print("✗", l)
    if not loi:
        print("đạt")
    return 1 if loi else 0


if __name__ == "__main__":
    sys.exit(main())
