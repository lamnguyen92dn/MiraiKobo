"""Quyết định bước kế tiếp của xưởng. Hàm thuần: không gọi mạng, không ghi tệp, để kiểm thử được.

Mỗi lần chạy, điều phối làm đúng một bước, nên mỗi lúc chỉ có một tác tử chạy (không chạy song song).
"""
from __future__ import annotations

from dataclasses import dataclass

from xuong.dieu_phoi.viec import Viec

# Thứ tự ưu tiên trong một giai đoạn: làm cho xong việc đang dở trước khi mở việc mới.
UU_TIEN = [
    ("danh_gia", "danh_gia"),
    ("cho_cong", "kiem_ci"),
    ("ket", "trong_tai"),
    ("lap_trinh", "lap_trinh"),
    ("viet_kiem_thu", "viet_kiem_thu"),
]


@dataclass
class HanhDong:
    loai: str
    giai_doan: str | None = None
    viec: Viec | None = None
    ly_do: str = ""

    def __str__(self) -> str:
        phan = [self.loai]
        if self.giai_doan:
            phan.append(self.giai_doan)
        if self.viec:
            phan.append(self.viec.ma)
        return " · ".join(phan) + (f" ({self.ly_do})" if self.ly_do else "")


def mo_khoa(do_thi: dict) -> list[str]:
    """Mở các giai đoạn đã đủ giai đoạn cần trước. Trả về mã các giai đoạn vừa mở."""
    dat = {g["ma"] for g in do_thi["giai_doan"] if g["trang_thai"] == "dat"}
    mo = []
    for g in do_thi["giai_doan"]:
        if g["trang_thai"] == "khoa" and all(p in dat for p in g["phu_thuoc"]):
            g["trang_thai"] = "mo"
            mo.append(g["ma"])
    return mo


def nt_cua(yc: dict, gd: str) -> list[str]:
    return [m for m, e in yc.get("muc", {}).items() if e["giai_doan"] == gd and e["trang_thai"] != "da_bo"]


def quyet_dinh(do_thi: dict, yc: dict, ds_viec: list[Viec], cau_hinh: dict) -> HanhDong:
    ns = cau_hinh["ngan_sach"]
    for g in [g for g in do_thi["giai_doan"] if g["trang_thai"] == "mo"]:
        gd = g["ma"]
        vg = [v for v in ds_viec if v.giai_doan == gd and v.trang_thai != "huy"]
        chi = sum(v.chi_phi_usd for v in vg)
        if chi >= ns["usd_moi_giai_doan"]:
            return HanhDong("dung", gd, ly_do=f"giai đoạn đã tiêu {chi:.0f} USD, trần {ns['usd_moi_giai_doan']:.0f}")
        for tt, loai in UU_TIEN:
            for v in vg:
                if v.trang_thai != tt:
                    continue
                if tt in ("lap_trinh", "viet_kiem_thu") and v.chi_phi_usd >= ns["usd_moi_viec"]:
                    return HanhDong("ket", gd, v, f"việc đã tiêu {v.chi_phi_usd:.0f} USD, trần {ns['usd_moi_viec']:.0f}")
                return HanhDong(loai, gd, v)
        if any(v.trang_thai == "nhap" for v in vg):
            return HanhDong("kiem_ke_hoach", gd)
        xong = {v.ma for v in ds_viec if v.trang_thai == "xong"}
        for v in vg:
            if v.trang_thai == "cho" and all(c in xong for c in v.can_truoc):
                return HanhDong("bat_dau", gd, v)
        if not vg:
            return HanhDong("lap_ke_hoach", gd)
        if all(v.trang_thai == "xong" for v in vg):
            con = [m for m in nt_cua(yc, gd) if yc["muc"][m]["trang_thai"] != "dat"]
            if con:
                return HanhDong("bo_sung_ke_hoach", gd, ly_do=f"{len(con)} mã NT chưa đạt: {', '.join(con[:5])}")
            return HanhDong("cong_giai_doan", gd)
        # Còn việc chờ người hoặc chờ việc đang kẹt: sang giai đoạn mở khác.
    return HanhDong("khong_co_viec", ly_do="không giai đoạn mở nào có việc làm được")


def kiem_ke_hoach_may(yc: dict, gd: str, vg: list[Viec]) -> list[str]:
    """Phần kiểm kế hoạch bằng luật (trước khi hỏi vai kiểm kế hoạch)."""
    loi = []
    ma_viec = {v.ma for v in vg}
    phu = {m for v in vg for m in v.ma_nt}
    for m in nt_cua(yc, gd):
        if m not in phu:
            loi.append(f"{m} chưa thuộc việc nào")
    for v in vg:
        for m in v.ma_nt:
            e = yc["muc"].get(m)
            if not e:
                loi.append(f"{v.ma}: {m} không có trong đặc tả")
            elif e["giai_doan"] != gd:
                loi.append(f"{v.ma}: {m} thuộc {e['giai_doan']}, không thuộc {gd}")
        for c in v.can_truoc:
            if c not in ma_viec:
                loi.append(f"{v.ma}: cần trước {c} không có trong giai đoạn")
        if not v.pham_vi:
            loi.append(f"{v.ma}: chưa có phạm vi tệp")
    # vòng phụ thuộc
    ke = {v.ma: v.can_truoc for v in vg}
    tham, dang = set(), set()

    def vong(x: str) -> bool:
        if x in dang:
            return True
        if x in tham:
            return False
        dang.add(x)
        if any(vong(c) for c in ke.get(x, []) if c in ke):
            return True
        dang.discard(x)
        tham.add(x)
        return False

    if any(vong(x) for x in ke):
        loi.append("phụ thuộc giữa các việc có vòng")
    return loi
