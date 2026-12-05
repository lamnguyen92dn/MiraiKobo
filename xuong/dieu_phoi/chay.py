"""Chạy một bước của xưởng.

    python -m xuong.dieu_phoi.chay --thu      # chỉ in bước kế tiếp và lệnh sẽ chạy, không đổi gì
    python -m xuong.dieu_phoi.chay            # chạy thật (chỉ khi XUONG_BAT=true, trong CI)

Mỗi lần chạy làm đúng một bước (một tác tử, hoặc vai chính kèm vai kiểm ngay sau nó), rồi ghi trạng thái vào main.
Luồng CI xuong-dieu-phoi.yml gọi lại theo lịch, mỗi lúc chỉ một lần chạy (concurrency), nên tác tử không chạy song song.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import statistics
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from pathlib import Path

from xuong.chung import DO_THI, GOC, KHOA, YEU_CAU, doc_cau_hinh, doc_json, ghi_json
from xuong.cong import ma_bam
from xuong.cong.bao_ve import kiem as kiem_bao_ve
from xuong.cong.ghi_ket_qua import doc_junit
from xuong.cong.truy_vet import quet
from xuong.dieu_phoi import tac_tu
from xuong.dieu_phoi.kho import Kho
from xuong.dieu_phoi.trang_thai import HanhDong, kiem_ke_hoach_may, mo_khoa, nt_cua, quyet_dinh
from xuong.dieu_phoi.viec import ACTIVE, Viec, doc_viec, ghi_viec, tat_ca_viec

NHAT_KY = GOC / "lo_trinh" / "nhat_ky.jsonl"
PHAM_VI_KIEM_THU = ["backend/tests/nghiem_thu/**", "frontend/e2e/nghiem_thu/**"]
TEP_DIEU_PHOI = ["lo_trinh", "exec-plans", "docs/quyet_dinh_tac_tu"]


@dataclass
class NguCanh:
    cau_hinh: dict
    do_thi: dict
    yc: dict
    ds_viec: list[Viec]
    kho: Kho
    thu: bool


# ---------- tiện ích ----------
def ghi_nhat_ky(hd: HanhDong, ket_qua: str, chi_phi: float = 0.0) -> None:
    NHAT_KY.parent.mkdir(parents=True, exist_ok=True)
    with NHAT_KY.open("a", encoding="utf-8") as f:
        f.write(json.dumps({"luc": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "buoc": hd.loai,
                            "giai_doan": hd.giai_doan, "viec": hd.viec.ma if hd.viec else None,
                            "ket_qua": ket_qua, "chi_phi_usd": round(chi_phi, 2)}, ensure_ascii=False) + "\n")


def luu(nc: NguCanh, thong_diep: str) -> None:
    """Ghi do_thi, yeu_cau, tệp việc rồi đẩy vào main."""
    if nc.thu:
        print("[thử] ghi trạng thái:", thong_diep)
        return
    ghi_json(DO_THI, nc.do_thi)
    ghi_json(YEU_CAU, nc.yc)
    for v in nc.ds_viec:
        ghi_viec(v)
    nc.kho.ghi_nhanh_chinh(f"xuong: {thong_diep}", TEP_DIEU_PHOI)


def mo_ta_nt(yc: dict, ds: list[str]) -> str:
    return "\n".join(f"- `{m}` ({yc['muc'][m]['nguon']}): {yc['muc'][m]['noi_dung']}" for m in ds if m in yc["muc"])


def truot(nc: NguCanh, v: Viec, ve: str, phan_hoi: str) -> str:
    v.so_lan_truot += 1
    v.phan_hoi = phan_hoi[-6000:]
    v.trang_thai = "ket" if v.so_lan_truot >= nc.cau_hinh["cong"]["so_lan_truot_toi_da"] else ve
    return f"trượt lần {v.so_lan_truot}" + (" → kẹt" if v.trang_thai == "ket" else "")


def tac_tu_chay(nc: NguCanh, vai: str, ngu_canh: str, ma: str, v: Viec | None = None) -> tac_tu.KetQua:
    kq = tac_tu.chay(vai, ngu_canh, nc.cau_hinh, ma, thu=nc.thu)
    if v:
        v.chi_phi_usd = round(v.chi_phi_usd + kq.chi_phi_usd, 2)
    return kq


def chay_kiem_thu(nc: NguCanh, dang_lam: list[str], tat_ca: bool = False) -> tuple[int, dict]:
    """Chạy kiểm thử nghiệm thu (backend, e2e nếu có). Trả về (mã thoát lớn nhất, kết quả theo mã NT)."""
    if nc.thu:
        print("[thử] chạy kiểm thử nghiệm thu với", ",".join(dang_lam) or "(tất cả)")
        return 0, {}
    env = {**os.environ, "XUONG_NT_DANG_LAM": ",".join(dang_lam), "XUONG_CHAY_TAT_CA": "1" if tat_ca else "0"}
    rc_max, junit = 0, []
    with tempfile.TemporaryDirectory() as td:
        for ten, kt in nc.cau_hinh["kiem_thu"].items():
            thu_muc = GOC / kt["thu_muc"]
            if not any((thu_muc / x).exists() for x in ("tests/nghiem_thu", "e2e/nghiem_thu")):
                continue
            j = Path(td) / f"{ten}.xml"
            cmd = [x.format(junit=str(j)) for x in kt["lenh"]]
            e = {**env, **({kt["bien_junit"]: str(j)} if "bien_junit" in kt else {})}
            p = subprocess.run(cmd, cwd=thu_muc, env=e, capture_output=True, text=True, encoding="utf-8")
            rc_max = max(rc_max, p.returncode)
            if j.exists():
                junit.append(str(j))
        return rc_max, doc_junit(junit)


# ---------- các bước ----------
def lap_ke_hoach(nc: NguCanh, hd: HanhDong, phan_hoi: str = "") -> str:
    gd = next(g for g in nc.do_thi["giai_doan"] if g["ma"] == hd.giai_doan)
    ds = nt_cua(nc.yc, gd["ma"])
    if hd.loai == "bo_sung_ke_hoach":
        ds = [m for m in ds if nc.yc["muc"][m]["trang_thai"] != "dat"]
    ctx = (f"Giai đoạn {gd['ma']} · {gd['ten']}. Mục của giai đoạn trong kế hoạch: `### {gd['ma']}.`.\n\n"
           f"Mã NT phải phủ ({len(ds)}):\n{mo_ta_nt(nc.yc, ds)}\n\n"
           f"Việc đã có: {', '.join(v.ma for v in nc.ds_viec if v.giai_doan == gd['ma']) or '(chưa có)'}\n"
           + (f"\nPhản hồi của lần kiểm kế hoạch trước:\n{phan_hoi}\n" if phan_hoi else "")
           + (f"\nLý do bổ sung: {hd.ly_do}\n" if hd.ly_do else ""))
    kq = tac_tu_chay(nc, "lap_ke_hoach", ctx, gd["ma"])
    if nc.thu:
        return "thử"
    moi = [doc_viec(p) for p in sorted(ACTIVE.glob(f"{gd['ma']}-*.md"))]
    ma_co = {v.ma for v in nc.ds_viec}
    for v in moi:
        if v.ma not in ma_co:
            v.trang_thai, v.chi_phi_usd = "nhap", 0.0
            nc.ds_viec.append(v)
    ap_hoan(nc, gd["ma"])
    gd["lan_lap_ke_hoach"] = gd.get("lan_lap_ke_hoach", 0) + 1
    gd["chi_phi_ke_hoach_usd"] = round(gd.get("chi_phi_ke_hoach_usd", 0.0) + kq.chi_phi_usd, 2)
    luu(nc, f"kế hoạch {gd['ma']}: {len(moi)} việc")
    return f"{len(moi)} việc nháp"


def ap_hoan(nc: NguCanh, gd: str) -> None:
    """exec-plans/hoan.json: [{"ma": "NT-3b-04", "den": "G3", "ly_do": "…"}] do vai lập kế hoạch đề nghị."""
    p = GOC / "exec-plans" / "hoan.json"
    for h in doc_json(p, []):
        e = nc.yc["muc"].get(h.get("ma"))
        thu_tu = [g["ma"] for g in nc.do_thi["giai_doan"]]
        # Hoãn sang bất kỳ giai đoạn nào muộn hơn, có lý do. Kiểm kế hoạch và báo cáo tuần thấy mọi lần hoãn.
        if (e and e["giai_doan"] == gd and h.get("den") in thu_tu
                and thu_tu.index(h["den"]) > thu_tu.index(gd) and h.get("ly_do")):
            e["hoan"] = {"den": h["den"], "ly_do": h["ly_do"], "tu": gd}
            e["giai_doan"] = h["den"]
    if p.exists():
        p.unlink()


def kiem_ke_hoach(nc: NguCanh, hd: HanhDong) -> str:
    vg = [v for v in nc.ds_viec if v.giai_doan == hd.giai_doan and v.trang_thai != "huy"]
    loi = kiem_ke_hoach_may(nc.yc, hd.giai_doan, vg)
    if not loi:
        ctx = "Kế hoạch cần kiểm:\n" + "\n".join(f"- {v.duong_dan}" for v in vg if v.trang_thai == "nhap")
        kq = tac_tu_chay(nc, "kiem_ke_hoach", ctx, hd.giai_doan)
        phieu = tac_tu.doc_json_cuoi(kq.van_ban) or {"dat": nc.thu, "loi": ["không đọc được phiếu kiểm"]}
        loi = [] if phieu.get("dat") else phieu.get("loi", ["vai kiểm kế hoạch không đồng ý"])
    gd = next(g for g in nc.do_thi["giai_doan"] if g["ma"] == hd.giai_doan)
    if not loi:
        for v in vg:
            if v.trang_thai == "nhap":
                v.trang_thai = "cho"
        luu(nc, f"kế hoạch {hd.giai_doan} đạt")
        return "đạt"
    if gd.get("lan_lap_ke_hoach", 0) >= nc.cau_hinh["cong"]["so_lan_truot_toi_da"]:
        for v in vg:
            if v.trang_thai == "nhap":
                v.trang_thai = "cho_nguoi"
        luu(nc, f"kế hoạch {hd.giai_doan} trượt quá số lần, chờ người")
        return "chờ người"
    return lap_ke_hoach(nc, HanhDong("lap_ke_hoach", hd.giai_doan), phan_hoi="\n".join(loi))


def bat_dau(nc: NguCanh, hd: HanhDong) -> str:
    v = hd.viec
    da_khoa = {m for e in doc_json(KHOA, {"tep": {}})["tep"].values() for m in e["ma"]}
    v.trang_thai = "lap_trinh" if set(v.ma_nt) <= da_khoa else "viet_kiem_thu"
    luu(nc, f"{v.ma} bắt đầu: {v.trang_thai}")
    return v.trang_thai


def viet_kiem_thu(nc: NguCanh, hd: HanhDong) -> str:
    v = hd.viec
    nhanh = f"kiem-thu/{v.ma}"
    nc.kho.tao_nhanh(nhanh)
    ctx = (f"Việc {v.ma}: {v.tieu_de} ({v.duong_dan}).\nViết kiểm thử nghiệm thu cho:\n{mo_ta_nt(nc.yc, v.ma_nt)}\n"
           + (f"\nPhản hồi lần trước:\n{v.phan_hoi}\n" if v.phan_hoi else ""))
    tac_tu_chay(nc, "viet_kiem_thu", ctx, v.ma, v)
    if nc.thu:
        return "thử"
    nc.kho.commit(f"Kiểm thử nghiệm thu cho {v.ma}")
    loi = kiem_bao_ve([("A", t) for t in nc.kho._chay(["git", "diff", "--name-only", "origin/main...HEAD"]).split()],
                      nc.cau_hinh, set(), PHAM_VI_KIEM_THU)
    tv = quet()
    loi += [f"{m} chưa có kiểm thử" for m in v.ma_nt if m not in tv]
    if not loi:
        rc, kq = chay_kiem_thu(nc, v.ma_nt)
        if rc not in (0, 1):
            loi.append(f"kiểm thử không chạy được (mã thoát {rc})")
        for m in v.ma_nt:
            ds = kq.get(m, [])
            if not ds:
                loi.append(f"{m}: không có kiểm thử nào chạy")
            elif all(q for _, q in ds):
                loi.append(f"{m}: mọi kiểm thử đã qua trước khi lập trình; kiểm thử phải đỏ trước")
    nc.kho.ve_nhanh_chinh()
    if loi:
        kqt = truot(nc, v, "viet_kiem_thu", "\n".join(loi))
        luu(nc, f"{v.ma} kiểm thử chưa đạt: {kqt}")
        return kqt
    nc.kho._chay(["git", "switch", nhanh])
    ma_bam.khoa(v.ma_nt)
    nc.kho.commit(f"Khóa kiểm thử của {v.ma}", ["lo_trinh/khoa_kiem_thu.json"])
    nc.kho.dua_vao_nhanh_chinh(nhanh)
    for m in v.ma_nt:
        nc.yc["muc"][m]["trang_thai"] = "dang_lam"
    v.trang_thai, v.so_lan_truot, v.phan_hoi = "lap_trinh", 0, ""
    luu(nc, f"{v.ma} kiểm thử đã khóa")
    return "đã khóa kiểm thử"


def lap_trinh(nc: NguCanh, hd: HanhDong) -> str:
    v = hd.viec
    nc.kho.tao_nhanh(v.nhanh)
    khoa = sorted(t for t, e in doc_json(KHOA, {"tep": {}})["tep"].items() if set(e["ma"]) & set(v.ma_nt))
    ctx = (f"Việc {v.ma}: {v.tieu_de}. Kế hoạch thực thi: {v.duong_dan}.\nPhạm vi tệp: {', '.join(v.pham_vi)}\n"
           f"Mã NT phải đạt:\n{mo_ta_nt(nc.yc, v.ma_nt)}\n"
           f"Kiểm thử đã khóa (chỉ đọc): {', '.join(khoa)}\n"
           f"Chạy kiểm thử với XUONG_NT_DANG_LAM={','.join(v.ma_nt)}.\n"
           + (f"\nPhản hồi lần trước (sửa cho hết):\n{v.phan_hoi}\n" if v.phan_hoi else ""))
    kq = tac_tu_chay(nc, "lap_trinh", ctx, v.ma, v)
    if nc.thu:
        return "thử"
    if not nc.kho.commit(f"{v.ma}: {v.tieu_de}") and not v.pr:
        nc.kho.ve_nhanh_chinh()
        kqt = truot(nc, v, "lap_trinh", f"Phiên lập trình không tạo thay đổi nào (mã thoát {kq.ma_thoat}). Nhật ký: {kq.nhat_ky}")
        luu(nc, f"{v.ma}: phiên lập trình không có thay đổi, {kqt}")
        return kqt
    nc.kho.day(v.nhanh)
    if not v.pr:
        than = (f"Việc `{v.ma}` ({v.duong_dan}), giai đoạn {v.giai_doan}.\n\nMã NT: {', '.join(v.ma_nt)}\n\n"
                f"Nhật ký phiên: `{kq.nhat_ky}`\n\nTác tử: lập trình. Gộp do cổng và vai đánh giá quyết định.")
        v.pr = nc.kho.mo_pr(v.nhanh, f"{v.ma}: {v.tieu_de}", than)
    nc.kho.ve_nhanh_chinh()
    v.trang_thai = "cho_cong"
    luu(nc, f"{v.ma} mở PR #{v.pr}")
    return f"PR #{v.pr}"


def kiem_ci(nc: NguCanh, hd: HanhDong) -> str:
    v = hd.viec
    tt, truot_ds = nc.kho.ci(v.pr)
    if tt == "pending":
        return "CI đang chạy"
    if tt == "pass":
        v.trang_thai = "danh_gia"
        luu(nc, f"{v.ma} qua cổng máy")
        return "qua cổng máy"
    kqt = truot(nc, v, "lap_trinh", "Cổng máy trượt: " + ", ".join(truot_ds) + "\n\n" + nc.kho.nhat_ky_loi(v.pr))
    luu(nc, f"{v.ma} trượt cổng máy: {kqt}")
    return kqt


def _cham(nc: NguCanh, v: Viec, diff: str) -> dict:
    anh = sorted({f"docs/mockups/anh/{Path(nc.yc['muc'][m]['nguon']).name.split('_')[0]}_*.png"
                  for m in v.ma_nt if "/man_hinh/" in nc.yc["muc"].get(m, {}).get("nguon", "")})
    ctx = (f"PR #{v.pr} của việc {v.ma}: {v.tieu_de}.\nMã NT:\n{mo_ta_nt(nc.yc, v.ma_nt)}\n"
           f"Ảnh mockup liên quan: {', '.join(anh) or '(không có)'}\n\nDiff:\n```diff\n{diff[:60000]}\n```\n")
    kq = tac_tu_chay(nc, "danh_gia", ctx, v.ma, v)
    return tac_tu.doc_json_cuoi(kq.van_ban) or {"ket_luan": "truot", "loi": ["không đọc được phiếu đánh giá"], "tieu_chi": {}}


def danh_gia(nc: NguCanh, hd: HanhDong) -> str:
    v = hd.viec
    nguong = nc.cau_hinh["cong"]["diem_danh_gia_toi_thieu"]
    diff = nc.kho.diff_pr(v.pr)
    gs = tac_tu_chay(nc, "giam_sat", f"PR #{v.pr} của việc {v.ma}.\n```diff\n{diff[:60000]}\n```\n", v.ma, v)
    canh_bao = (tac_tu.doc_json_cuoi(gs.van_ban) or {}).get("gian_lan", [])
    if canh_bao and not nc.thu:
        kqt = truot(nc, v, "lap_trinh", "Giám sát phát hiện dấu hiệu gian lận:\n" + "\n".join(map(str, canh_bao)))
        luu(nc, f"{v.ma} bị giám sát chặn: {kqt}")
        return kqt
    phieu = _cham(nc, v, diff)
    tc = phieu.get("tieu_chi", {})
    mk = tc.get("khop_mockup")
    if isinstance(mk, (int, float)) and abs(mk - nguong) <= 1:
        them = [_cham(nc, v, diff).get("tieu_chi", {}).get("khop_mockup") for _ in range(nc.cau_hinh["cong"]["so_lan_cham_cam_tinh"] - 1)]
        tc["khop_mockup"] = statistics.median([x for x in [mk, *them] if isinstance(x, (int, float))])
    dat = phieu.get("ket_luan") == "dat" and all(x >= nguong for x in tc.values() if isinstance(x, (int, float)))
    if nc.thu:
        return "thử"
    tom_tat = ", ".join(f"{k} {x}" for k, x in tc.items())
    nc.kho.binh_luan(v.pr, "**Phiếu đánh giá**\n\n```json\n" + json.dumps(phieu, ensure_ascii=False, indent=2) + "\n```")
    if not dat:
        nc.kho.dat_trang_thai(v.pr, "failure", tom_tat)
        kqt = truot(nc, v, "lap_trinh", "Vai đánh giá chưa đồng ý:\n" + json.dumps(phieu, ensure_ascii=False, indent=2))
        luu(nc, f"{v.ma} trượt đánh giá: {kqt}")
        return kqt
    nc.kho.dat_trang_thai(v.pr, "success", tom_tat)
    nc.kho.gop(v.pr)
    nc.kho.ve_nhanh_chinh()
    v.trang_thai, v.phan_hoi = "xong", ""
    luu(nc, f"{v.ma} xong, đã gộp PR #{v.pr}")
    return "đã gộp"


def trong_tai(nc: NguCanh, hd: HanhDong) -> str:
    v = hd.viec
    ctx = (f"Việc kẹt {v.ma}: {v.tieu_de} ({v.duong_dan}), trượt {v.so_lan_truot} lần, đã tiêu {v.chi_phi_usd} USD.\n"
           f"Mã NT:\n{mo_ta_nt(nc.yc, v.ma_nt)}\n\nPhản hồi cuối:\n{v.phan_hoi}\n" + (f"\nLý do: {hd.ly_do}\n" if hd.ly_do else ""))
    kq = tac_tu_chay(nc, "trong_tai", ctx, v.ma, v)
    if nc.thu:
        return "thử"
    qd = tac_tu.doc_json_cuoi(kq.van_ban) or {"quyet_dinh": "cho_nguoi", "ly_do": "không đọc được quyết định"}
    so = len(list((GOC / "docs" / "quyet_dinh_tac_tu").glob("QĐ-*.md"))) + 1
    tep = GOC / "docs" / "quyet_dinh_tac_tu" / f"QĐ-{so:03d}.md"
    tep.parent.mkdir(parents=True, exist_ok=True)
    tep.write_text(f"# QĐ-{so:03d} · {v.ma}: {qd.get('quyet_dinh')}\n\n{qd.get('qd') or qd.get('ly_do', '')}\n", encoding="utf-8")
    loai = qd.get("quyet_dinh")
    if loai == "chia_nho":
        for d in qd.get("viec_moi", []):
            d = {"giai_doan": v.giai_doan, **d, "trang_thai": "nhap"}
            nc.ds_viec.append(Viec(**{k: d[k] for k in d if k in Viec.__dataclass_fields__}))
        v.trang_thai = "huy"
    elif loai in ("sua_ke_hoach", "lam_ro"):
        v.trang_thai, v.so_lan_truot = "cho", 0
        v.phan_hoi = f"Xem QĐ-{so:03d}: {qd.get('ly_do', '')}"
    else:
        v.trang_thai = "cho_nguoi"
    luu(nc, f"trọng tài QĐ-{so:03d} cho {v.ma}: {loai}")
    return f"QĐ-{so:03d}: {loai}"


def ket(nc: NguCanh, hd: HanhDong) -> str:
    hd.viec.trang_thai = "ket"
    luu(nc, f"{hd.viec.ma} kẹt: {hd.ly_do}")
    return "kẹt"


def cong_giai_doan(nc: NguCanh, hd: HanhDong) -> str:
    gd = next(g for g in nc.do_thi["giai_doan"] if g["ma"] == hd.giai_doan)
    rc, kq = chay_kiem_thu(nc, [], tat_ca=True)
    loi = [] if rc == 0 else [f"kiểm thử toàn bộ trượt (mã thoát {rc})"]
    loi += [f"{m}: chưa đạt" for m in nt_cua(nc.yc, gd["ma"]) if nc.yc["muc"][m]["trang_thai"] != "dat"]
    if not loi:
        ctx = (f"Cổng giai đoạn {gd['ma']} · {gd['ten']}. Bấm thử mọi màn của giai đoạn trên môi trường thử, so với mockup, "
               f"quay video trình diễn.\nMã NT của giai đoạn:\n{mo_ta_nt(nc.yc, nt_cua(nc.yc, gd['ma']))}\n")
        phieu = tac_tu.doc_json_cuoi(tac_tu_chay(nc, "danh_gia", ctx, gd["ma"]).van_ban) or {}
        if phieu.get("ket_luan") != "dat" and not nc.thu:
            loi += phieu.get("loi", ["vai đánh giá chưa đồng ý ở cổng giai đoạn"])
    if loi and not nc.thu:
        return lap_ke_hoach(nc, HanhDong("bo_sung_ke_hoach", gd["ma"], ly_do="cổng giai đoạn trượt: " + "; ".join(loi[:10])))
    gd["trang_thai"] = "dat"
    gd["dat_luc"] = dt.date.today().isoformat()
    mo = mo_khoa(nc.do_thi)
    luu(nc, f"cổng {gd['ma']} đạt; mở {', '.join(mo) or 'không giai đoạn nào'}")
    nc.kho.binh_luan(2, f"Giai đoạn **{gd['ma']} · {gd['ten']}** đã qua cổng. Mở khóa: {', '.join(mo) or '—'}.", la_issue=True)
    return f"đạt; mở {mo}"


BUOC = {
    "lap_ke_hoach": lap_ke_hoach, "bo_sung_ke_hoach": lap_ke_hoach, "kiem_ke_hoach": kiem_ke_hoach,
    "bat_dau": bat_dau, "viet_kiem_thu": viet_kiem_thu, "lap_trinh": lap_trinh, "kiem_ci": kiem_ci,
    "danh_gia": danh_gia, "trong_tai": trong_tai, "ket": ket, "cong_giai_doan": cong_giai_doan,
}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--thu", action="store_true", help="chỉ in, không đổi gì")
    a = ap.parse_args(argv)
    if not a.thu and os.environ.get("XUONG_BAT") != "true":
        print("XUONG_BAT chưa bật: xưởng đang dừng.")
        return 0
    nc = NguCanh(doc_cau_hinh(), doc_json(DO_THI), doc_json(YEU_CAU, {"muc": {}}), tat_ca_viec(), Kho(thu=a.thu), a.thu)
    if mo_khoa(nc.do_thi):
        luu(nc, "mở khóa giai đoạn")
    hd = quyet_dinh(nc.do_thi, nc.yc, nc.ds_viec, nc.cau_hinh)
    print("Bước:", hd)
    if hd.loai in ("dung", "khong_co_viec"):
        if not a.thu:
            ghi_nhat_ky(hd, hd.ly_do)
        return 0
    chi_truoc = hd.viec.chi_phi_usd if hd.viec else 0.0
    ket_qua = BUOC[hd.loai](nc, hd)
    print("Kết quả:", ket_qua)
    if not a.thu:
        ghi_nhat_ky(hd, ket_qua, (hd.viec.chi_phi_usd - chi_truoc) if hd.viec else 0.0)
        nc.kho.ghi_nhanh_chinh("xuong: nhật ký", ["lo_trinh/nhat_ky.jsonl"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
