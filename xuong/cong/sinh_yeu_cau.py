"""Sinh lo_trinh/yeu_cau.json từ đặc tả đã gắn mã NT, giữ nguyên trạng thái đã có.

trang_thai: chua_lam | dang_lam | dat | hong (đã đạt, nay trượt) | can_kiem_lai (đặc tả đổi sau khi đạt) | da_bo
hoan: {"den": "G8", "ly_do": "…", "boi": "QĐ-007"} khi vai lập kế hoạch hoãn mục sang giai đoạn liên quan muộn hơn.

    python -m xuong.cong.sinh_yeu_cau            # ghi tệp
    python -m xuong.cong.sinh_yeu_cau --kiem     # thoát 1 nếu tệp chưa khớp đặc tả
"""
from __future__ import annotations

import argparse
import sys

from xuong.chung import YEU_CAU, doc_json, ghi_json
from xuong.cong.gan_ma_nt import tat_ca

GIU = ("trang_thai", "kiem_thu", "bang_chung", "hoan")


def hop_nhat(cu: dict, muc) -> dict:
    cu_muc = (cu or {}).get("muc", {})
    moi: dict[str, dict] = {}
    for m in muc:
        e = {
            "giai_doan": m.giai_doan,
            "giai_doan_lien_quan": m.giai_doan_lien_quan,
            "nguon": m.nguon,
            "noi_dung": m.noi_dung,
            "trang_thai": "chua_lam",
            "kiem_thu": [],
            "bang_chung": None,
            "hoan": None,
        }
        if m.ma in cu_muc:
            c = cu_muc[m.ma]
            for k in GIU:
                if k in c:
                    e[k] = c[k]
            if c.get("noi_dung") != m.noi_dung and e["trang_thai"] == "dat":
                e["trang_thai"] = "can_kiem_lai"
            if e["trang_thai"] == "da_bo":
                e["trang_thai"] = "chua_lam"
        if e["hoan"]:
            e["giai_doan"] = e["hoan"]["den"]
        moi[m.ma] = e
    for ma, c in cu_muc.items():
        if ma not in moi:
            moi[ma] = {**c, "trang_thai": "da_bo"}
    return {
        "ghi_chu": "Sinh bởi xuong.cong.sinh_yeu_cau từ đặc tả. Chỉ CI ghi tệp này (ADR 0016).",
        "ban_dac_ta": (cu or {}).get("ban_dac_ta", "chua-dong-bang"),
        "muc": dict(sorted(moi.items(), key=lambda kv: _khoa_sap(kv[0]))),
    }


def _khoa_sap(ma: str):
    _, vung, so = ma.split("-")
    return (vung[0] != "G", vung, int(so))


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--kiem", action="store_true")
    a = ap.parse_args(argv)
    muc, doi = tat_ca(ghi=False)
    if doi:
        print("Còn dòng nghiệm thu chưa có mã NT. Chạy trước: python -m xuong.cong.gan_ma_nt")
        return 1
    cu = doc_json(YEU_CAU, {})
    moi = hop_nhat(cu, muc)
    if a.kiem:
        if moi != cu:
            print("lo_trinh/yeu_cau.json chưa khớp đặc tả. Chạy: python -m xuong.cong.sinh_yeu_cau")
            return 1
        print("yeu_cau.json khớp đặc tả")
        return 0
    ghi_json(YEU_CAU, moi)
    print(f"yeu_cau.json: {len(moi['muc'])} mục")
    return 0


if __name__ == "__main__":
    sys.exit(main())
