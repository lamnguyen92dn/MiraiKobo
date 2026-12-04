"""Plugin dữ liệu ngoài và ràng buộc liên module (docs/thiet_ke_plugin_rang_buoc.md).
Hai hệ thống ngoài giả lập (mock_ngoai/he_thong.py) dùng tên trường, định dạng ngày, mã trạng thái và cách xác thực khác chuẩn
của ứng dụng; plugin mẫu (config/plugin_mau/) ánh xạ về chuẩn. Không mở mạng thật: transport giả gọi thẳng hàm xử lý."""
import copy
import importlib.util
import json
import pathlib

import httpx
import pytest

from app import db
from app.agent import tools
from app.plugins import connector, engine
from app.services import auth as auth_svc

ROOT = pathlib.Path(__file__).resolve().parents[2]
_spec = importlib.util.spec_from_file_location("mock_he_thong", ROOT / "mock_ngoai" / "he_thong.py")
mock = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(mock)
LCT = json.loads((ROOT / "config/plugin_mau/lich_cong_tac.json").read_text())
SD = json.loads((ROOT / "config/plugin_mau/servicedesk_cong_viec.json").read_text())
CALLS = []


def _transport(fail=None):
    def handler(req: httpx.Request) -> httpx.Response:
        CALLS.append(req.url.path)
        if fail == "timeout":
            raise httpx.ReadTimeout("chậm", request=req)
        body = json.loads(req.content) if req.content else None
        st, data = mock.handle(req.method, req.url.path, dict(req.url.params), dict(req.headers), body)
        return httpx.Response(st, json=data)
    return httpx.MockTransport(handler)


@pytest.fixture(autouse=True)
def ext(monkeypatch):
    monkeypatch.setenv("TTHC_PLUGIN_HOSTS", "he_thong_lich_cong_tac=http://lct.test,servicedesk=http://sd.test")
    monkeypatch.setenv("TTHC_PLUGIN_SECRET_LICH_CONG_TAC", mock.TOKEN_LCT)
    monkeypatch.setenv("TTHC_PLUGIN_SECRET_SERVICEDESK", mock.KEY_SD)
    connector.TRANSPORTS.update({"he_thong_lich_cong_tac": _transport(), "servicedesk": _transport()})
    engine.clear_cache()
    CALLS.clear()
    yield
    connector.TRANSPORTS.clear()
    engine.clear_cache()


def _activate(admin, defn):
    r = admin.c.put("/api/admin/plugins", json={"definition": defn}, headers={"X-CSRF-Token": admin.csrf})
    assert r.status_code == 200 and r.json()["errors"] == [], r.text
    assert admin.post(f"/api/admin/plugins/{defn['code']}/dry-run").json()["ok"] is True
    a = admin.post(f"/api/admin/plugins/{defn['code']}/activate", {"note": "kiểm thử"})
    assert a.status_code == 200, a.text
    return a.json()


def _leave(an, d0, d1, **kw):
    r = an.new_leave(leave_type=kw.pop("leave_type", "ANNUAL"), start_date=d0, end_date=d1, reason="Việc gia đình", **kw)
    return r, {i["code"]: i for i in r["last_validation"]["issues"]}


def test_only_admin_manages_plugins(api):
    assert api("nv.an").get("/api/admin/plugins").status_code == 403
    assert api("ht.owner").get("/api/admin/plugins").status_code == 200


def test_validation_requires_standard_fields_and_safe_connection(api):
    admin = api("ht.owner")
    bad = copy.deepcopy(LCT)
    del bad["field_mapping"]["bat_dau"]
    bad["connection"]["auth"]["secret_env"] = "CPC_LLM_API_KEY"      # không được đọc bí mật ngoài tiền tố plugin
    bad["endpoint"]["path"] = "http://evil.example/x"
    errs = admin.c.put("/api/admin/plugins", json={"definition": bad}, headers={"X-CSRF-Token": admin.csrf}).json()["errors"]
    joined = " | ".join(errs)
    assert "Từ ngày" in joined and "TTHC_PLUGIN_SECRET_" in joined and "Đường dẫn" in joined
    assert admin.post("/api/admin/plugins/lich_cong_tac/activate").json()["error"]["code"] == "PLUGIN_INVALID"


def test_connection_maps_foreign_fields_dates_and_codes(api):
    admin = api("ht.owner")
    admin.c.put("/api/admin/plugins", json={"definition": LCT}, headers={"X-CSRF-Token": admin.csrf})
    t = admin.post("/api/admin/plugins/lich_cong_tac/test-connection",
                   {"user": "nv.an", "from_date": "2026-11-01", "to_date": "2026-12-31"}).json()
    assert t["ok"] is True and t["raw_sample"]["TripId"]
    trip = next(x for x in t["mapped"] if x["ma"] == "LCT-2026-118")
    assert trip["bat_dau"] == "2026-11-16" and trip["trang_thai"] == "da_duyet" and "NV01" in trip["nguoi_tham_gia"]
    assert t["facts"]["so_lich_cong_tac_trung"] == 3          # bỏ lịch đã hủy (23–24/11)


def test_activation_requires_dry_run_on_same_definition(api):
    admin = api("ht.owner")
    admin.c.put("/api/admin/plugins", json={"definition": LCT}, headers={"X-CSRF-Token": admin.csrf})
    assert admin.post("/api/admin/plugins/lich_cong_tac/activate").json()["error"]["code"] == "DRY_RUN_REQUIRED"
    assert admin.post("/api/admin/plugins/lich_cong_tac/dry-run").json()["ok"] is True
    changed = copy.deepcopy(LCT)
    changed["rules"][0]["message"] += " (sửa)"
    admin.c.put("/api/admin/plugins", json={"definition": changed}, headers={"X-CSRF-Token": admin.csrf})
    assert admin.post("/api/admin/plugins/lich_cong_tac/activate").json()["error"]["code"] == "DRY_RUN_REQUIRED"


def test_business_trip_overlap_is_attention_not_block(api):
    _activate(api("ht.owner"), LCT)
    an = api("nv.an")
    r, iss = _leave(an, "2026-11-16", "2026-11-17")
    i = iss["PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac"]
    assert i["level"] == "APPROVER_ATTENTION" and "LCT-2026-118" not in i["message"] and "Kiểm tra vận hành" in i["message"]
    assert i["sources"][0]["kind"] == "operational_config"
    assert r["last_validation"]["readiness"] == "READY_TO_SUBMIT"          # không chặn gửi
    s = an.submit(r)
    assert s.status_code == 200, s.text
    # Người duyệt thấy lưu ý (bộ kiểm tra chạy lại ở bước gửi)
    hoa = api("ld.hoa")
    cur = hoa.get(f"/api/requests/{r['id']}").json()
    assert any(x["level"] == "APPROVER_ATTENTION" for x in cur["last_validation"]["issues"])


def test_exceptions_sick_and_birth(api):
    _activate(api("ht.owner"), LCT)
    an = api("nv.an")
    _, iss = _leave(an, "2026-11-16", "2026-11-17", leave_type="PERSONAL_PAID", personal_event="WIFE_GIVES_BIRTH")
    assert not [c for c in iss if c.startswith("PLUGIN_")]
    _, iss = _leave(an, "2026-11-23", "2026-11-24")                        # chỉ trùng lịch đã hủy
    assert not [c for c in iss if c.startswith("PLUGIN_")]


def test_important_or_urgent_task_rule(api):
    _activate(api("ht.owner"), SD)
    an = api("nv.an")
    _, iss = _leave(an, "2026-11-19", "2026-11-20")
    msg = iss["PLUGIN_RULE:servicedesk_cong_viec.viec_quan_trong_khan_cap"]["message"]
    assert "cổng thanh toán" in msg and "tài liệu hướng dẫn" not in msg      # việc mức thấp không tính
    _, iss = _leave(an, "2026-11-12", "2026-11-13")                        # việc đã xong không tính
    assert not [c for c in iss if c.startswith("PLUGIN_")]


def test_unreachable_system_fails_closed_as_attention(api):
    _activate(api("ht.owner"), LCT)
    connector.TRANSPORTS["he_thong_lich_cong_tac"] = _transport(fail="timeout")
    engine.clear_cache()
    r, iss = _leave(api("nv.an"), "2026-11-16", "2026-11-17")
    assert iss["PLUGIN_UNCHECKED:lich_cong_tac"]["level"] == "APPROVER_ATTENTION"
    assert r["last_validation"]["readiness"] == "READY_TO_SUBMIT"


def test_unmapped_value_is_reported_not_silently_passed(api):
    d = copy.deepcopy(LCT)
    del d["value_mapping"]["trang_thai"]["Draft"]
    _activate(api("ht.owner"), d)
    _, iss = _leave(api("nv.an"), "2026-12-09", "2026-12-10")
    assert "PLUGIN_INCOMPLETE:lich_cong_tac" in iss


def test_agent_reads_plugin_data_through_core_tools(api):
    _activate(api("ht.owner"), LCT)
    an = api("nv.an")
    p = auth_svc.principal_from_token(an.c.cookies.get("tthc_session"))
    ctx = tools.ToolContext(p, "HT-PL", "C", "test", 1)
    caps = tools.call(ctx, "discover_capabilities", {"query": "lịch công tác"})
    assert "plugin_lich_cong_tac.list_mine" in json.dumps(caps, ensure_ascii=False)
    r = tools.run_operation(ctx, "plugin_lich_cong_tac.list_mine", {"from_date": "2026-11-01", "to_date": "2026-11-30"})
    assert r["status"] == "SUCCESS" and {x["code"] for x in r["data"]["items"]} == {"LCT-2026-118", "LCT-2026-102"}


def test_disable_and_rollback(api):
    admin = api("ht.owner")
    _activate(admin, LCT)
    d2 = copy.deepcopy(LCT)
    d2["rules"][0]["message"] = "Trùng {so_luong} lịch công tác (bản 2)."
    _activate(admin, d2)
    an = api("nv.an")
    assert "(bản 2)" in _leave(an, "2026-11-16", "2026-11-17")[1]["PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac"]["message"]
    assert admin.post("/api/admin/plugins/lich_cong_tac/rollback", {"version": 1}).json()["active_version"] == 1
    engine.clear_cache()
    assert "(bản 2)" not in _leave(an, "2026-12-03", "2026-12-04")[1]["PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac"]["message"]
    assert admin.post("/api/admin/plugins/lich_cong_tac/disable").json()["status"] == "disabled"
    _, iss = _leave(an, "2026-12-09", "2026-12-10")
    assert not [c for c in iss if c.startswith("PLUGIN_")]
    with db.tx() as conn:
        ev = {r["event_type"] for r in db.all_(conn, "SELECT event_type FROM audit_events WHERE event_type LIKE 'PLUGIN_%%'")}
    assert {"PLUGIN_SAVED", "PLUGIN_DRY_RUN", "PLUGIN_ACTIVATED", "PLUGIN_ROLLED_BACK", "PLUGIN_DISABLED"} <= ev


def test_extra_fields_are_mapped_filtered_and_shown_to_agent(api):
    """Trường bổ sung (không có trong chuẩn): ánh xạ như trường chuẩn, lọc được trong dữ kiện, trả về cho trợ lý."""
    admin = api("ht.owner")
    d = copy.deepcopy(LCT)
    d["facts"][0]["filter"].append({"field": "hinh_thuc", "op": "eq", "value": "truc_tiep"})   # họp trực tuyến không tính
    admin.c.put("/api/admin/plugins", json={"definition": d}, headers={"X-CSRF-Token": admin.csrf})
    t = admin.post("/api/admin/plugins/lich_cong_tac/test-connection",
                   {"user": "nv.an", "from_date": "2026-11-01", "to_date": "2026-12-31"}).json()
    hoi_thao = next(x for x in t["mapped"] if x["ma"] == "LCT-2026-131")
    assert hoi_thao["hinh_thuc"] == "truc_tuyen" and hoi_thao["don_vi_chu_tri"] == "Văn phòng Tổng công ty"
    assert t["facts"]["so_lich_cong_tac_trung"] == 2 and not t["problems"]
    _activate(admin, d)
    an = api("nv.an")
    assert not [c for c in _leave(an, "2026-12-03", "2026-12-04")[1] if c.startswith("PLUGIN_")]   # chỉ có hội thảo trực tuyến
    assert "PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac" in _leave(an, "2026-11-16", "2026-11-17")[1]
    ctx = tools.ToolContext(auth_svc.principal_from_token(an.c.cookies.get("tthc_session")), "HT-PL", "C", "test", 1)
    r = tools.run_operation(ctx, "plugin_lich_cong_tac.list_mine", {"from_date": "2026-11-01", "to_date": "2026-11-30"})
    trip = next(x for x in r["data"]["items"] if x["code"] == "LCT-2026-118")
    assert trip["don_vi_chu_tri"] == "Ban Kỹ thuật" and trip["hinh_thuc"] == "truc_tiep"


def test_extra_fields_validation(api):
    admin = api("ht.owner")
    d = copy.deepcopy(LCT)
    d["extra_fields"] += [{"key": "tieu_de", "label": "Trùng chuẩn", "type": "string"},
                          {"key": "Sai Ma", "label": "Mã sai", "type": "string"},
                          {"key": "muc_uu_tien", "label": "Mức ưu tiên", "type": "enum", "enum": {}},
                          {"key": "don_vi_chu_tri", "label": "Lặp", "type": "string"}]
    d["value_mapping"]["don_vi_chu_tri"] = {"A": "b"}                       # chỉ trường liệt kê mới ánh xạ giá trị
    d["value_mapping"]["hinh_thuc"]["Hybrid"] = "ket_hop"                   # giá trị chuẩn chưa khai báo
    errs = " | ".join(admin.c.put("/api/admin/plugins", json={"definition": d}, headers={"X-CSRF-Token": admin.csrf}).json()["errors"])
    for s in ("trùng trường chuẩn", "Mã sai", "ít nhất một giá trị", "bị trùng", "'don_vi_chu_tri' không phải", "ket_hop"):
        assert s in errs, (s, errs)
