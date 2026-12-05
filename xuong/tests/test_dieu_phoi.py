"""Kiểm thử phần quyết định của điều phối (hàm thuần) và tệp việc."""
import copy
import json

from xuong.chung import DO_THI, doc_cau_hinh
from xuong.dieu_phoi import tac_tu
from xuong.dieu_phoi.trang_thai import kiem_ke_hoach_may, mo_khoa, quyet_dinh
from xuong.dieu_phoi.viec import Viec, doc_viec, ghi_viec

CH = doc_cau_hinh()
DO_THI_MAU = json.loads(DO_THI.read_text(encoding="utf-8"))


def yc(*ma, gd="G0", tt="chua_lam"):
    return {"muc": {m: {"giai_doan": gd, "trang_thai": tt, "giai_doan_lien_quan": [gd]} for m in ma}}


def v(ma, tt, **kw):
    return Viec(ma=ma, giai_doan=kw.pop("giai_doan", "G0"), tieu_de=ma, trang_thai=tt,
                ma_nt=kw.pop("ma_nt", ["NT-G0-01"]), pham_vi=kw.pop("pham_vi", ["backend/**"]), **kw)


def test_mo_khoa_theo_do_thi():
    d = copy.deepcopy(DO_THI_MAU)
    assert mo_khoa(d) == []
    d["giai_doan"][0]["trang_thai"] = "dat"
    assert mo_khoa(d) == ["G1"]  # G2 cần G0 và G1 (đồ thị sau soát đặc tả)
    assert mo_khoa(d) == []


def test_chua_co_viec_thi_lap_ke_hoach():
    assert quyet_dinh(DO_THI_MAU, yc("NT-G0-01"), [], CH).loai == "lap_ke_hoach"


def test_uu_tien_viec_dang_do():
    ds = [v("G0-001", "cho"), v("G0-002", "lap_trinh"), v("G0-003", "danh_gia")]
    assert quyet_dinh(DO_THI_MAU, yc("NT-G0-01"), ds, CH).viec.ma == "G0-003"
    ds[2].trang_thai = "xong"
    assert quyet_dinh(DO_THI_MAU, yc("NT-G0-01"), ds, CH).loai == "lap_trinh"


def test_bat_dau_khi_du_viec_can_truoc():
    ds = [v("G0-001", "cho"), v("G0-002", "cho", can_truoc=["G0-001"])]
    hd = quyet_dinh(DO_THI_MAU, yc("NT-G0-01"), ds, CH)
    assert (hd.loai, hd.viec.ma) == ("bat_dau", "G0-001")
    ds[0].trang_thai = "xong"
    assert quyet_dinh(DO_THI_MAU, yc("NT-G0-01"), ds, CH).viec.ma == "G0-002"


def test_xong_het_viec_nhung_nt_chua_dat():
    ds = [v("G0-001", "xong")]
    assert quyet_dinh(DO_THI_MAU, yc("NT-G0-01"), ds, CH).loai == "bo_sung_ke_hoach"
    assert quyet_dinh(DO_THI_MAU, yc("NT-G0-01", tt="dat"), ds, CH).loai == "cong_giai_doan"


def test_ngan_sach():
    ds = [v("G0-001", "lap_trinh", chi_phi_usd=CH["ngan_sach"]["usd_moi_viec"])]
    assert quyet_dinh(DO_THI_MAU, yc("NT-G0-01"), ds, CH).loai == "ket"
    ds = [v("G0-001", "lap_trinh", chi_phi_usd=CH["ngan_sach"]["usd_moi_giai_doan"])]
    assert quyet_dinh(DO_THI_MAU, yc("NT-G0-01"), ds, CH).loai == "dung"


def test_viec_cho_nguoi_khong_chan():
    ds = [v("G0-001", "cho_nguoi"), v("G0-002", "cho")]
    assert quyet_dinh(DO_THI_MAU, yc("NT-G0-01"), ds, CH).viec.ma == "G0-002"


def test_kiem_ke_hoach_may():
    y = yc("NT-G0-01", "NT-G0-02")
    y["muc"]["NT-G1-01"] = {"giai_doan": "G1", "trang_thai": "chua_lam"}
    ds = [v("G0-001", "nhap", ma_nt=["NT-G0-01", "NT-G1-01"], can_truoc=["G0-002"]),
          v("G0-002", "nhap", ma_nt=[], can_truoc=["G0-001"], pham_vi=[])]
    loi = " | ".join(kiem_ke_hoach_may(y, "G0", ds))
    assert "NT-G0-02 chưa thuộc việc nào" in loi
    assert "NT-G1-01 thuộc G1" in loi
    assert "vòng" in loi and "chưa có phạm vi" in loi


def test_tep_viec_ghi_roi_doc(tmp_path):
    x = v("G0-009", "cho", phan_hoi='có "ngoặc" và\nxuống dòng', than="## Mục tiêu\nLàm.\n")
    p = ghi_viec(x, tmp_path)
    y = doc_viec(p)
    assert (y.ma, y.trang_thai, y.phan_hoi, y.pham_vi, y.than) == (x.ma, x.trang_thai, x.phan_hoi, x.pham_vi, x.than)


def test_doc_json_cuoi():
    assert tac_tu.doc_json_cuoi('a ```json\n{"x": 1}\n``` b ```json\n{"dat": true}\n```') == {"dat": True}
    assert tac_tu.doc_json_cuoi("không có") is None


def test_doc_ket_qua_claude():
    vb, cp = tac_tu._doc_ket_qua('{"type":"result","result":"xong","total_cost_usd":1.25}')
    assert (vb, cp) == ("xong", 1.25)


def test_lenh_theo_vai():
    assert tac_tu.lenh("lap_trinh", CH)[0] == "claude"
    assert tac_tu.lenh("danh_gia", CH)[0] == "codex"
    # vai đánh giá khác hãng với vai lập trình
    assert CH["vai"]["danh_gia"]["hang"] != CH["vai"]["lap_trinh"]["hang"]
