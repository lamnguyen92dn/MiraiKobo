"""Lấy dữ liệu mẫu cho trình khai báo từng bước (POST /api/admin/plugins/probe): chưa lưu, chưa ánh xạ vẫn lấy được mẫu,
tự tìm danh sách bản ghi, liệt kê trường kể cả trường trong mảng, gợi ý ghép trường chuẩn và giá trị liệt kê."""
import copy

from app.plugins import probe as probe_mod
from tests.test_plugins import LCT, SD, ext  # noqa: F401  (ext: transport giả + biến môi trường, tự dùng)


def _bare(defn):
    """Chỉ giữ phần kết nối, như khi người khai báo vừa xong bước kết nối."""
    d = copy.deepcopy(defn)
    for k in ("field_mapping", "value_mapping", "facts", "rules", "agent_operation", "extra_fields"):
        d.pop(k, None)
    d["endpoint"].pop("items_path", None)
    return d


def _probe(admin, d, user="nv.an"):
    return admin.post("/api/admin/plugins/probe", {"definition": d, "user": user, "from_date": "2026-11-01", "to_date": "2026-12-31"}).json()


def test_probe_finds_items_fields_and_suggests_mapping(api):
    admin = api("ht.owner")
    r = _probe(admin, _bare(LCT))
    assert r["ok"] is True, r
    assert r["items_path"] == "data.items" and r["record_count"] == 4
    paths = {f["path"]: f for f in r["fields"]}
    assert paths["FromDate"]["kind"] == "date" and paths["Members[].EmpCode"]["kind"] == "list"
    assert {"Approved", "Planned", "Draft", "Cancelled"} == {v["value"] for v in paths["Status"]["values"]}
    fm = r["suggested_mapping"]
    assert fm["bat_dau"] == "FromDate" and fm["ket_thuc"] == "ToDate" and fm["ma"] == "TripId"
    assert fm["nguoi_tham_gia"] == "Members[].EmpCode"          # chứa chính mã nhân viên dùng để lấy mẫu
    assert fm["tieu_de"] == "Subject" and fm["trang_thai"] == "Status" and fm["dia_diem"] == "Place"
    assert r["suggested_values"]["trang_thai"] == LCT["value_mapping"]["trang_thai"]


def test_probe_servicedesk_post_and_value_suggestions(api):
    admin = api("ht.owner")
    r = _probe(admin, _bare(SD))
    assert r["ok"] is True, r
    assert r["items_path"] == "result"
    fm = r["suggested_mapping"]
    assert fm["han"] == "dueDate" and fm["bat_dau"] == "startDate" and fm["nguoi_duoc_giao"] == "assignees"
    assert fm["trang_thai"] == "state" and fm["muc_do"] == "priority" and fm["ma"] == "key"
    assert r["suggested_values"]["muc_do"] == {"Critical": "khan_cap", "High": "quan_trong", "Low": "thuong_xuyen"}
    assert r["suggested_values"]["trang_thai"] == {"In Progress": "dang_thuc_hien", "Open": "chua_bat_dau", "Done": "hoan_thanh"}


def test_probe_reports_missing_connection_parts_without_calling(api):
    admin = api("ht.owner")
    d = _bare(LCT)
    d["endpoint"]["params"] = {"from": "{from}"}
    d["identity"] = {}
    r = _probe(admin, d)
    assert r["ok"] is False and any("{employee}" in e for e in r["errors"]) and any("nhận diện" in e for e in r["errors"])


def test_probe_admin_only(api):
    assert api("nv.an").post("/api/admin/plugins/probe", {"definition": _bare(LCT), "user": "nv.an"}).status_code == 403


def test_list_paths_and_tokens():
    assert probe_mod.list_paths([{"a": 1}]) == [{"path": "", "count": 1}]
    assert probe_mod.list_paths({"meta": {"x": [1]}, "data": {"rows": [{"a": 1}, {"a": 2}]}})[0] == {"path": "data.rows", "count": 2}
    assert {"start", "date", "startdate"} <= probe_mod.tokens("StartDate")
    assert probe_mod.suggest_values({"enum": {"da_duyet": "Đã duyệt", "da_huy": "Đã hủy"}}, ["Đã duyệt", "da_huy", "Approved"]) == \
        {"Đã duyệt": "da_duyet", "da_huy": "da_huy", "Approved": "da_duyet"}


def test_probe_pasted_sample_without_connection(api):
    admin = api("ht.owner")
    d = {"code": "lich_moi", "data_type": "lich_cong_tac", "data_source": "webhook", "webhook": {"enabled": True, "items_path": "data"}}
    ev = {"type": "trip.updated", "timestamp": "2026-11-02T08:00:00Z",
          "data": {"TripId": "X-1", "Subject": "Họp", "FromDate": "16/11/2026", "ToDate": "17/11/2026", "Members": [{"EmpCode": "NV01"}]}}
    r = admin.post("/api/admin/plugins/probe", {"definition": d, "sample": ev}).json()
    assert r["ok"] is True and r["source"] == "sample" and r["record_count"] == 1 and r["items_path"] == "data"
    assert r["suggested_mapping"]["bat_dau"] == "FromDate" and r["suggested_mapping"]["nguoi_tham_gia"] == "Members[].EmpCode"
    bad = admin.post("/api/admin/plugins/probe", {"definition": d, "sample": "{khong phai json"}).json()
    assert bad["ok"] is False
