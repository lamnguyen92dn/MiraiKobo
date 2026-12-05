"""Chạy riêng một vai không gắn với việc: dọn dẹp, kiểm toán, soát mâu thuẫn đặc tả.

    python -m xuong.dieu_phoi.vai_le soat_dac_ta [--thu]
    python -m xuong.dieu_phoi.vai_le don_dep
    python -m xuong.dieu_phoi.vai_le kiem_toan
"""
from __future__ import annotations

import argparse
import os
import sys

from xuong.chung import doc_cau_hinh
from xuong.dieu_phoi import tac_tu
from xuong.dieu_phoi.bao_cao import lap

BOI_CANH = {
    "soat_dac_ta": "Soát toàn bộ đặc tả trước khi đóng băng. Ghi báo cáo vào lo_trinh/soat_dac_ta.md.",
    "don_dep": "Lượt dọn dẹp hằng tuần trên nhánh chính hiện tại.",
    "kiem_toan": None,  # lấy báo cáo số liệu tuần làm bối cảnh
}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("vai", choices=sorted(BOI_CANH))
    ap.add_argument("--thu", action="store_true")
    a = ap.parse_args(argv)
    if not a.thu and os.environ.get("XUONG_BAT") != "true" and a.vai != "soat_dac_ta":
        print("XUONG_BAT chưa bật.")
        return 0
    ctx = BOI_CANH[a.vai] or ("Báo cáo số liệu tuần:\n\n" + lap())
    kq = tac_tu.chay(a.vai, ctx, doc_cau_hinh(), a.vai, thu=a.thu)
    print(kq.van_ban)
    print(f"\nchi phí {kq.chi_phi_usd:.2f} USD · {kq.giay:.0f} giây · nhật ký {kq.nhat_ky}")
    return kq.ma_thoat


if __name__ == "__main__":
    sys.exit(main())
