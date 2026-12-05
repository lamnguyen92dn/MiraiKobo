"""Gắn mã nghiệm thu (NT) cho mọi dòng nghiệm thu trong đặc tả (kế hoạch 13.6).

Nguồn:
- docs/man_hinh/<mã màn>_*.md, mục "## Nghiệm thu", dòng "- [ ] …"        → NT-<mã màn>-NN
- kế hoạch, "### G<n>.", khối "- **Nghiệm thu:**", dòng con "  - …"     → NT-G<n>-NN
- kế hoạch, "### Nghiệm thu liên thông", dòng "1. …"                      → NT-LT-NN
- kế hoạch, "### 11.5. Nghiệm thu", dòng "- …"                           → NT-GV-NN

Mã đã có thì giữ nguyên; dòng mới nhận số kế tiếp (không đánh số lại). Mã ghi dạng `NT-2d-05` ngay đầu nội dung dòng.
Dòng thuộc giai đoạn khác giai đoạn chính của màn thì ghi nhãn ngay sau mã: `NT-2d-06` **[G9]** … (đặc tả quyết định, không phải xưởng).

    python -m xuong.cong.gan_ma_nt          # gắn mã vào tệp
    python -m xuong.cong.gan_ma_nt --kiem   # chỉ kiểm: thoát 1 nếu còn dòng nghiệm thu chưa có mã
"""
from __future__ import annotations

import argparse
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

from xuong.chung import GOC, MA_NT

KE_HOACH = GOC / "docs" / "ke_hoach_nen_tang_du_lieu.md"
MAN_HINH = GOC / "docs" / "man_hinh"


@dataclass
class Muc:
    ma: str
    giai_doan: str
    nguon: str
    noi_dung: str
    giai_doan_lien_quan: list[str] = field(default_factory=list)


def _so_tiep(ma_co: list[str], tien_to: str) -> int:
    so = [int(m.rsplit("-", 1)[1]) for m in ma_co if m.startswith(tien_to)]
    return max(so, default=0) + 1


# Nhãn giai đoạn riêng của một dòng, viết ngay sau mã: `NT-2d-06` **[G9]** …
NHAN_GD = re.compile(r"^\*\*\[(G\d|GV)\]\*\*\s*")


def _gan_dong(dong: str, mo_dau: re.Pattern, tien_to: str, ma_co: list[str]) -> tuple[str, str, str, str | None]:
    """Trả về (dòng mới, mã, nội dung không mã và nhãn, giai đoạn riêng hoặc None)."""
    m = mo_dau.match(dong)
    dau, than = dong[: m.end()], dong[m.end():]
    co = MA_NT.match(than.strip("` "))
    if co and than.lstrip().startswith("`"):
        ma = co.group(0)
        noi_dung = than.split("`", 2)[2].strip() if than.count("`") >= 2 else than
    else:
        ma = f"{tien_to}{_so_tiep(ma_co, tien_to):02d}"
        ma_co.append(ma)
        dong, noi_dung = f"{dau}`{ma}` {than.lstrip()}", than.strip()
    nhan = NHAN_GD.match(noi_dung)
    return dong, ma, (noi_dung[nhan.end():] if nhan else noi_dung), (nhan.group(1) if nhan else None)



def _tach(text: str) -> tuple[list[str], str]:
    nl = "\r\n" if "\r\n" in text else "\n"
    return text.split(nl), nl


# ---------- mô tả màn ----------
CHECK = re.compile(r"^- \[[ xX]\] ")
GD = re.compile(r"\bG(\d)\b")
GD_KHOANG = re.compile(r"\bG(\d)\s*[–-]\s*G(\d)\b")


def giai_doan_man(text: str, ma_man: str) -> tuple[str, list[str]]:
    """Giai đoạn chính của một màn: giai đoạn nêu đầu tiên ở dòng "Giai đoạn" (khoảng "G1–G8" thì lấy cuối khoảng).
    Màn hàng 5–6 thuộc Bộ Giao việc (GV). Vai lập kế hoạch được hoãn một mục sang giai đoạn liên quan muộn hơn,
    có ghi lý do (sinh_yeu_cau giữ trường "hoan")."""
    dong = next((d for d in text.splitlines() if d.startswith("- **Giai đoạn:**")), "")
    so = {int(x) for x in GD.findall(dong)}
    khoang = GD_KHOANG.search(dong)
    for a, b in GD_KHOANG.findall(dong):
        so |= set(range(int(a), int(b) + 1))
    lien_quan = [f"G{x}" for x in sorted(so)]
    if ma_man[0] in "56":
        return "GV", lien_quan
    dau = GD.search(dong)
    if not dau:
        return "GV", lien_quan
    if khoang and khoang.start() == dau.start():
        return f"G{khoang.group(2)}", lien_quan
    return f"G{dau.group(1)}", lien_quan


def xu_ly_man(text: str, ma_man: str, nguon: str) -> tuple[str, list[Muc]]:
    dong, nl = _tach(text)
    gd, lien_quan = giai_doan_man(text, ma_man)
    tien_to = f"NT-{ma_man}-"
    ma_co = MA_NT.findall(text)
    muc: list[Muc] = []
    trong = False
    for i, d in enumerate(dong):
        if d.startswith("## "):
            trong = d.strip() == "## Nghiệm thu"
            continue
        if trong and CHECK.match(d):
            dong[i], ma, nd, rieng = _gan_dong(d, CHECK, tien_to, ma_co)
            muc.append(Muc(ma, rieng or gd, nguon, nd, sorted(set(lien_quan) | ({rieng} if rieng else set()))))
    return nl.join(dong), muc


# ---------- kế hoạch ----------
GD_TIEU_DE = re.compile(r"^### (G\d)\. ")
CON = re.compile(r"^  - ")
SO_THU_TU = re.compile(r"^\d+\. ")
GACH = re.compile(r"^- ")


def xu_ly_ke_hoach(text: str, nguon: str = "docs/ke_hoach_nen_tang_du_lieu.md") -> tuple[str, list[Muc]]:
    dong, nl = _tach(text)
    ma_co = MA_NT.findall(text)
    muc: list[Muc] = []
    vung = None          # ("G3", "gd") | ("LT", "lt") | ("GV", "gv")
    trong_nt = False
    for i, d in enumerate(dong):
        if d.startswith("#"):
            trong_nt = False
            m = GD_TIEU_DE.match(d)
            if m:
                vung = (m.group(1), "gd")
            elif d.startswith("### Nghiệm thu liên thông"):
                vung = ("LT", "lt")
            elif d.startswith("### 11.5. Nghiệm thu"):
                vung = ("GV", "gv")
            else:
                vung = None
            continue
        if vung is None:
            continue
        ma_vung, loai = vung
        if loai == "gd":
            if d.startswith("- **Nghiệm thu:**"):
                trong_nt = True
                continue
            if trong_nt and d and not d.startswith(" "):
                trong_nt = False
            if trong_nt and CON.match(d):
                dong[i], ma, nd, rieng = _gan_dong(d, CON, f"NT-{ma_vung}-", ma_co)
                muc.append(Muc(ma, rieng or ma_vung, nguon, nd, sorted({ma_vung} | ({rieng} if rieng else set()))))
        elif loai == "lt" and SO_THU_TU.match(d):
            dong[i], ma, nd, rieng = _gan_dong(d, SO_THU_TU, "NT-LT-", ma_co)
            muc.append(Muc(ma, rieng or "G8", nguon, nd, [f"G{x}" for x in range(1, 9)]))
        elif loai == "gv" and GACH.match(d):
            dong[i], ma, nd, rieng = _gan_dong(d, GACH, "NT-GV-", ma_co)
            muc.append(Muc(ma, rieng or "GV", nguon, nd, ["G7", "GV"]))
    return nl.join(dong), muc


def tat_ca(ghi: bool) -> tuple[list[Muc], list[str]]:
    """Đọc (và nếu ghi=True thì gắn mã vào) mọi nguồn. Trả về (mọi mục, tệp đã đổi)."""
    muc: list[Muc] = []
    doi: list[str] = []
    nguon = [(KE_HOACH, None)] + [(p, p.name.split("_", 1)[0]) for p in sorted(MAN_HINH.glob("[0-9][a-z]_*.md"))]
    for p, ma_man in nguon:
        cu = p.read_bytes().decode("utf-8")
        rel = p.relative_to(GOC).as_posix()
        moi, m = xu_ly_ke_hoach(cu, rel) if ma_man is None else xu_ly_man(cu, ma_man, rel)
        muc += m
        if moi != cu:
            doi.append(rel)
            if ghi:
                p.write_bytes(moi.encode("utf-8"))
    return muc, doi


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--kiem", action="store_true", help="chỉ kiểm, không ghi")
    a = ap.parse_args(argv)
    muc, doi = tat_ca(ghi=not a.kiem)
    trung = sorted({m.ma for m in muc if sum(x.ma == m.ma for x in muc) > 1})
    if trung:
        print("Mã NT trùng:", ", ".join(trung))
        return 1
    if a.kiem and doi:
        print("Còn dòng nghiệm thu chưa có mã NT trong:", ", ".join(doi))
        print("Chạy: python -m xuong.cong.gan_ma_nt")
        return 1
    print(f"{len(muc)} mã NT" + (f"; đã gắn mã mới vào {len(doi)} tệp" if doi and not a.kiem else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
