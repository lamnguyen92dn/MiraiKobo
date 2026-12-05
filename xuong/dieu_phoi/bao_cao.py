"""Báo cáo tuần của xưởng (kế hoạch 13.8).

    python -m xuong.dieu_phoi.bao_cao                 # in báo cáo
    python -m xuong.dieu_phoi.bao_cao --ghi --dang    # ghi lo_trinh/bao_cao/<ngày>.md và bình luận vào issue #2
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from collections import Counter, defaultdict

from xuong.chung import DO_THI, GOC, YEU_CAU, doc_json
from xuong.cong.truy_vet import bao_cao as bang_truy_vet, quet
from xuong.dieu_phoi.kho import Kho
from xuong.dieu_phoi.viec import tat_ca_viec

NHAT_KY = GOC / "lo_trinh" / "nhat_ky.jsonl"


def doc_nhat_ky(tu: dt.datetime) -> list[dict]:
    if not NHAT_KY.exists():
        return []
    ds = [json.loads(d) for d in NHAT_KY.read_text(encoding="utf-8").splitlines() if d.strip()]
    return [d for d in ds if dt.datetime.fromisoformat(d["luc"]) >= tu]


def lap(so_ngay: int = 7) -> str:
    nay = dt.datetime.now(dt.timezone.utc)
    tu = nay - dt.timedelta(days=so_ngay)
    do_thi, yc, ds_viec = doc_json(DO_THI), doc_json(YEU_CAU, {"muc": {}}), tat_ca_viec()
    nk = doc_nhat_ky(tu)
    tt_viec = Counter(v.trang_thai for v in ds_viec)
    chi = sum(d.get("chi_phi_usd", 0) for d in nk)
    gop = [d for d in nk if d["buoc"] == "danh_gia" and d["ket_qua"] == "đã gộp"]
    truot = [d for d in nk if "trượt" in d["ket_qua"]]
    gian_lan = [d for d in nk if "giám sát" in d["ket_qua"]]
    qd = [d for d in nk if d["buoc"] == "trong_tai"]
    lan_dau = defaultdict(int)
    for d in nk:
        if d["buoc"] in ("kiem_ci", "danh_gia") and d.get("viec"):
            lan_dau[d["viec"]] += "trượt" in d["ket_qua"]
    dong = [
        f"# Báo cáo xưởng {nay:%d/%m/%Y} ({so_ngay} ngày qua)",
        "",
        "## Giai đoạn",
        "| Giai đoạn | Trạng thái |",
        "|---|---|",
        *[f"| {g['ma']} · {g['ten']} | {g['trang_thai']} |" for g in do_thi["giai_doan"]],
        "",
        "## Mã nghiệm thu",
        bang_truy_vet(yc, quet()),
        "",
        "## Việc",
        ", ".join(f"{k}: {n}" for k, n in sorted(tt_viec.items())) or "chưa có việc",
        "",
        f"- PR đã gộp: {len(gop)}; qua cổng ngay lần đầu: {sum(1 for v in {d['viec'] for d in gop} if lan_dau[v] == 0)}",
        f"- Lần trượt: {len(truot)}; cảnh báo gian lận: {len(gian_lan)}; quyết định trọng tài: {len(qd)}",
        f"- Chi phí: {chi:.2f} USD",
        f"- Mã NT hỏng (đã đạt rồi trượt): {sum(e['trang_thai'] == 'hong' for e in yc['muc'].values())}",
        "",
        "## Chờ người",
        "\n".join(f"- {v.ma}: {v.tieu_de} ({v.phan_hoi[:200]})" for v in ds_viec if v.trang_thai == "cho_nguoi") or "Không có.",
    ]
    return "\n".join(dong) + "\n"


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--ghi", action="store_true")
    ap.add_argument("--dang", action="store_true")
    a = ap.parse_args(argv)
    bc = lap()
    print(bc)
    if a.ghi:
        p = GOC / "lo_trinh" / "bao_cao" / f"{dt.date.today():%Y-%m-%d}.md"
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(bc, encoding="utf-8")
        Kho().ghi_nhanh_chinh("xuong: báo cáo tuần", ["lo_trinh/bao_cao"])
    if a.dang:
        Kho().binh_luan(2, bc, la_issue=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
