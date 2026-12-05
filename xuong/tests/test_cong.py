"""Kiểm thử các kiểm của cổng (không cần mạng hay CSDL)."""
import xml.etree.ElementTree as ET

from xuong.chung import MA_NT, khop
from xuong.cong.bao_ve import kiem as kiem_bao_ve
from xuong.cong.gan_ma_nt import giai_doan_man, xu_ly_ke_hoach, xu_ly_man
from xuong.cong.ghi_ket_qua import ap_dung, chi_kiem, doc_junit
from xuong.cong.ma_bam import BO_QUA
from xuong.cong.migration import NGUY_HIEM
from xuong.cong.sinh_yeu_cau import hop_nhat

MAN = """# 2d · Quản lý gói

- **Giai đoạn:** G7 (mục 6 G7), cần G4

## Nghiệm thu
- [ ] Dòng một.
- [ ] `NT-2d-07` Dòng đã có mã.
- [ ] Dòng ba.

## Khác
- [ ] Không phải nghiệm thu.
"""

KE_HOACH = """### G0. Nền móng (L)
- **Việc:**
  - việc a;
- **Nghiệm thu:**
  - toàn bộ kiểm thử cũ vẫn qua;
    - dòng con không gắn;
  - tải lên một tệp.

### G1. Bảng (XL)
- **Nghiệm thu:**
  - bảng chạy.

### Nghiệm thu liên thông (mockup 1d)
1. Bảng nội bộ.
2. Công thức.

### 11.5. Nghiệm thu
- giao việc;
- Giám đốc chỉ xem.

Kết quả phải khớp.
"""


def test_ma_nt():
    assert MA_NT.findall("x NT-2d-05, NT-G7-08 NT-LT-01 NT-GV-12 NT-ab-01") == ["NT-2d-05", "NT-G7-08", "NT-LT-01", "NT-GV-12"]


def test_gan_man_giu_ma_cu_va_danh_so_tiep():
    moi, muc = xu_ly_man(MAN, "2d", "docs/man_hinh/2d_x.md")
    assert [m.ma for m in muc] == ["NT-2d-08", "NT-2d-07", "NT-2d-09"]
    assert "- [ ] `NT-2d-08` Dòng một." in moi
    assert "Không phải nghiệm thu" in moi and "`NT-2d-10`" not in moi
    assert muc[1].noi_dung == "Dòng đã có mã."
    assert {m.giai_doan for m in muc} == {"G7"}
    # chạy lại không đổi gì
    lai, muc2 = xu_ly_man(moi, "2d", "x")
    assert lai == moi and [m.ma for m in muc2] == [m.ma for m in muc]


def test_giai_doan_man():
    assert giai_doan_man("- **Giai đoạn:** G1 cho trường thường, G3 cho trường tính", "3b")[0] == "G1"
    assert giai_doan_man("- **Giai đoạn:** G1–G8 (mục 6)", "1d")[0] == "G8"
    assert giai_doan_man("- **Giai đoạn:** G5 (biểu mẫu), G7", "6a")[0] == "GV"


def test_gan_ke_hoach():
    moi, muc = xu_ly_ke_hoach(KE_HOACH)
    assert [m.ma for m in muc] == ["NT-G0-01", "NT-G0-02", "NT-G1-01", "NT-LT-01", "NT-LT-02", "NT-GV-01", "NT-GV-02"]
    assert "  - `NT-G0-01` toàn bộ kiểm thử cũ vẫn qua;" in moi
    assert "    - dòng con không gắn;" in moi
    assert "1. `NT-LT-01` Bảng nội bộ." in moi
    assert "- việc a" not in moi.replace("  - việc a;", "")  # dòng Việc không bị gắn
    assert next(m for m in muc if m.ma == "NT-LT-01").giai_doan == "G8"
    assert xu_ly_ke_hoach(moi)[0] == moi


def test_hop_nhat_giu_trang_thai_va_danh_dau_doi():
    _, muc = xu_ly_man(MAN, "2d", "x")
    cu = {"muc": {"NT-2d-07": {"noi_dung": "Nội dung cũ.", "trang_thai": "dat", "kiem_thu": ["t"], "bang_chung": {}, "hoan": None},
                  "NT-2d-01": {"noi_dung": "Đã bỏ", "trang_thai": "chua_lam"}}}
    moi = hop_nhat(cu, muc)["muc"]
    assert moi["NT-2d-07"]["trang_thai"] == "can_kiem_lai"
    assert moi["NT-2d-07"]["kiem_thu"] == ["t"]
    assert moi["NT-2d-01"]["trang_thai"] == "da_bo"
    assert moi["NT-2d-08"]["trang_thai"] == "chua_lam"


CH = {"bao_ve": {"khong_bao_gio": ["frontend/src/styles.css"], "can_nhan_doi_dac_ta": ["docs/adr/**"],
                 "chi_dieu_phoi": ["lo_trinh/**", "xuong/**"]}}


def test_bao_ve():
    doi = [("M", "frontend/src/styles.css"), ("M", "docs/adr/0001.md"), ("M", "lo_trinh/yeu_cau.json"),
           ("A", "backend/app/jobs/runner.py"), ("A", "backend/app/khac.py"), ("M", "tien_do.md")]
    loi = kiem_bao_ve(doi, CH, set(), ["backend/app/jobs/**"])
    assert len(loi) == 4 and any("khac.py" in l for l in loi) and not any("tien_do" in l for l in loi)
    assert len(kiem_bao_ve(doi[1:3], CH, {"doi-dac-ta", "dieu-phoi"}, None)) == 0
    assert len(kiem_bao_ve(doi[:1], CH, {"doi-dac-ta", "dieu-phoi"}, None)) == 1


def test_khop():
    assert khop("backend/app/jobs/a/b.py", ["backend/app/jobs/**"])
    assert not khop("backend/app/jobsx.py", ["backend/app/jobs/**"])


def test_bo_qua():
    for d in ["@pytest.mark.skip(reason='x')", "pytest.skip('x')", "test.only('NT', ...)", "@pytest.mark.xfail", "describe.skip("]:
        assert BO_QUA.search(d), d
    assert not BO_QUA.search("def test_skip_list_is_empty():")


def test_migration_nguy_hiem():
    assert NGUY_HIEM.search("ALTER TABLE x DROP COLUMN y;")
    assert NGUY_HIEM.search("alter table x alter column y type int;")
    assert NGUY_HIEM.search("ALTER TABLE a RENAME TO b;")
    assert not NGUY_HIEM.search("ALTER TABLE x ADD COLUMN y int;")


def _junit(tmp_path, ca):
    root = ET.Element("testsuite")
    for ten, kq, nt in ca:
        tc = ET.SubElement(root, "testcase", classname="tests.nghiem_thu.test_a", name=ten)
        if nt:
            props = ET.SubElement(tc, "properties")
            ET.SubElement(props, "property", name="nt", value=nt)
        if kq == "fail":
            ET.SubElement(tc, "failure")
        elif kq == "skip":
            ET.SubElement(tc, "skipped")
    p = tmp_path / "j.xml"
    ET.ElementTree(root).write(p)
    return str(p)


def test_ghi_ket_qua(tmp_path):
    j = _junit(tmp_path, [("test_a", "pass", "NT-G0-01"), ("test_b", "fail", "NT-G0-02"), ("test_c", "pass", "NT-G0-02"),
                          ("NT-G0-03 tải lên", "pass", None), ("test_d", "skip", "NT-G0-04")])
    kq = doc_junit([j])
    assert set(kq) == {"NT-G0-01", "NT-G0-02", "NT-G0-03"}
    yc = {"muc": {m: {"trang_thai": "dat" if m == "NT-G0-02" else "dang_lam"} for m in ["NT-G0-01", "NT-G0-02", "NT-G0-03", "NT-G0-04"]}}
    doi = ap_dung(yc, kq, "run/1")
    assert yc["muc"]["NT-G0-01"]["trang_thai"] == "dat"
    assert yc["muc"]["NT-G0-02"]["trang_thai"] == "hong"
    assert yc["muc"]["NT-G0-04"]["trang_thai"] == "dang_lam"
    assert any("hong" in d for d in doi)
    assert chi_kiem(kq, ["NT-G0-01"]) == []
    assert len(chi_kiem(kq, ["NT-G0-02", "NT-G0-04"])) == 2


def test_nhan_giai_doan_rieng():
    man = MAN.replace("- [ ] Dòng ba.", "- [ ] `NT-2d-09` **[G9]** Dòng ba.")
    _, muc = xu_ly_man(man, "2d", "x")
    m = next(x for x in muc if x.ma == "NT-2d-09")
    assert (m.giai_doan, m.noi_dung) == ("G9", "Dòng ba.") and "G9" in m.giai_doan_lien_quan
    kh = KE_HOACH.replace("  - tải lên một tệp.", "  - **[G8]** tải lên một tệp.")
    moi, muc = xu_ly_ke_hoach(kh)
    m = next(x for x in muc if x.ma == "NT-G0-02")
    assert m.giai_doan == "G8" and "`NT-G0-02` **[G8]** tải lên" in moi
