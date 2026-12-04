"""Plugin tổng quát: loại dữ liệu chuẩn do quản trị tạo, quy tắc cho mọi thủ tục có PluginHooks (nghỉ phép, yêu cầu quyền…),
đủ các mức (chặn gửi / lưu ý), xử lý khi không kiểm tra được, kho bí mật quản lý trên giao diện."""
import copy

from app import db
from app.domain import procedures
from app.plugins import connector, engine, procs

from .test_plugins import LCT, SD, _activate, _leave, _transport, ext, mock  # noqa: F401


def _put(admin, url, key, d):
    return admin.c.put(url, json={key: d}, headers={"X-CSRF-Token": admin.csrf})


def _access(a, **data):
    r = a.post("/api/requests", {"procedure": "access", "data": data, "mode": "A"})
    assert r.status_code == 200, r.text
    return r.json(), {i["code"]: i for i in r.json()["last_validation"]["issues"]}


# ---------------- cấu trúc: mọi thủ tục đăng ký kèm PluginHooks đều được bọc bước plugin ----------------
def test_every_registered_procedure_with_hooks_gets_plugin_step():
    assert procs.names() == {p.name for p in procedures.all_() if p.plugin is not None} >= {"leave", "access"}
    assert all(hasattr(p.gate, "raw") for p in procedures.all_() if p.plugin is not None)
    from app.plugins import step
    assert step.apply in procedures._GATE_HOOKS                     # gói plugin tự đăng ký vào điểm móc
    import ast, pathlib                                              # miền không nhập gói plugin (phụ thuộc hướng vào miền)
    for f in pathlib.Path(procedures.__file__).parent.glob("*.py"):
        for n in ast.walk(ast.parse(f.read_text())):
            if isinstance(n, ast.ImportFrom):
                assert "plugins" not in (n.module or ""), f.name


# ---------------- loại dữ liệu chuẩn do quản trị tạo ----------------
CA = {"code": "lich_truc", "name": "Lịch trực", "description": "Ca trực vận hành.", "id_field": "so_ca", "title_field": "ten_ca",
      "period": {"start": "tu", "end": "den"},
      "fields": [{"key": "so_ca", "label": "Số ca", "type": "string", "required": True},
                 {"key": "ten_ca", "label": "Tên ca", "type": "string", "required": True},
                 {"key": "tu", "label": "Từ ngày", "type": "date", "required": True},
                 {"key": "den", "label": "Đến ngày", "type": "date", "required": True},
                 {"key": "nguoi_truc", "label": "Người trực", "type": "list", "required": True, "identity": True}]}


def test_admin_creates_data_type_and_plugin_uses_its_own_id_and_title_fields(api):
    admin = api("ht.owner")
    bad = copy.deepcopy(CA) | {"id_field": "khong_co"}
    bad["fields"][4]["identity"] = False
    r = _put(admin, "/api/admin/plugin-types", "data_type", bad)
    assert r.status_code == 422 and "định danh" in r.text and "mã bản ghi" in r.text
    assert _put(admin, "/api/admin/plugin-types", "data_type", CA).status_code == 200
    plug = copy.deepcopy(LCT) | {"code": "lich_truc_vh", "name": "Lịch trực vận hành", "data_type": "lich_truc", "extra_fields": []}
    plug["field_mapping"] = {"so_ca": "TripId", "ten_ca": "Subject", "tu": "FromDate", "den": "ToDate", "nguoi_truc": "Members[].EmpCode"}
    plug["value_mapping"] = {}
    plug["facts"] = [{"key": "so_ca_trung", "label": "Số ca trực trùng", "filter": []}]
    plug["rules"][0] |= {"code": "trung_ca_truc", "fact": "so_ca_trung", "message": "Trùng {so_luong} ca trực: {danh_sach}."}
    plug["agent_operation"] = {"enabled": False}
    _activate(admin, plug)
    _, iss = _leave(api("nv.an"), "2026-11-16", "2026-11-17")
    assert "Kiểm tra vận hành" in iss["PLUGIN_RULE:lich_truc_vh.trung_ca_truc"]["message"]       # tiêu đề lấy từ ten_ca
    # đang được dùng: chỉ sửa theo hướng thêm
    gone = copy.deepcopy(CA)
    gone["fields"] = gone["fields"][:4] + [gone["fields"][4]]
    gone["fields"].pop(1)
    gone["title_field"] = "so_ca"
    r = _put(admin, "/api/admin/plugin-types", "data_type", gone)
    assert r.status_code == 409 and "Không xóa được trường" in r.text
    more = copy.deepcopy(CA)
    more["fields"].append({"key": "ghi_chu", "label": "Ghi chú", "type": "string", "required": False})
    assert _put(admin, "/api/admin/plugin-types", "data_type", more).status_code == 200
    assert admin.c.delete("/api/admin/plugin-types/lich_truc", headers={"X-CSRF-Token": admin.csrf}).status_code == 409
    assert admin.c.delete("/api/admin/plugin-types/cong_viec", headers={"X-CSRF-Token": admin.csrf}).status_code == 409
    assert api("nv.an").get("/api/admin/plugin-types").status_code == 403


# ---------------- mức chặn gửi và xử lý khi không kiểm tra được ----------------
def test_blocking_level_and_on_unchecked(api):
    admin = api("ht.owner")
    d = copy.deepcopy(LCT)
    d["rules"][0]["level"] = "INVALID"
    _activate(admin, d)
    an = api("nv.an")
    r, iss = _leave(an, "2026-11-16", "2026-11-17")
    assert iss["PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac"]["level"] == "INVALID"
    assert r["last_validation"]["readiness"] == "INVALID"
    connector.TRANSPORTS["he_thong_lich_cong_tac"] = _transport(fail="timeout")
    engine.clear_cache()
    r, iss = _leave(an, "2026-11-25", "2026-11-26")
    assert iss["PLUGIN_UNCHECKED:lich_cong_tac"]["level"] == "NEEDS_REVIEW", iss
    assert r["last_validation"]["readiness"] == "NEEDS_REVIEW", iss
    d["rules"][0]["on_unchecked"] = "attention"
    connector.TRANSPORTS["he_thong_lich_cong_tac"] = _transport()
    _activate(admin, d)
    connector.TRANSPORTS["he_thong_lich_cong_tac"] = _transport(fail="timeout")
    engine.clear_cache()
    r, iss = _leave(an, "2026-11-25", "2026-11-26")
    assert iss["PLUGIN_UNCHECKED:lich_cong_tac"]["level"] == "APPROVER_ATTENTION" and r["last_validation"]["readiness"] == "READY_TO_SUBMIT"


# ---------------- thủ tục khác: yêu cầu quyền ----------------
def test_rule_on_access_procedure_with_its_own_exceptions(api):
    admin = api("ht.owner")
    d = copy.deepcopy(SD)
    d["facts"].append({"key": "so_viec_dang_lam", "label": "Số việc chưa xong trong thời hạn quyền",
                       "filter": [{"field": "trang_thai", "op": "not_in", "value": ["hoan_thanh", "huy"]}]})
    d["rules"].append({"code": "quyen_cao_can_viec", "procedure": "access", "fact": "so_viec_dang_lam", "op": "eq", "value": 0,
                       "exceptions": {"sensitivity": ["normal"], "action": ["REVOKE"]}, "level": "NEEDS_REVIEW",
                       "message": "Quyền nâng cao cần gắn với công việc đang giao, nhưng trong thời hạn quyền không có việc nào chưa xong."})
    bad = copy.deepcopy(d)
    bad["rules"][-1]["exceptions"] = {"leave_type": ["SICK"]}
    errs = _put(admin, "/api/admin/plugins", "definition", bad).json()["errors"]
    assert any("leave_type" in e for e in errs)
    _activate(admin, d)
    an = api("nv.an")
    r, iss = _access(an, action="GRANT", system_id="GIT-DEMO", role_id="maintainer", purpose="Phát triển", valid_until="2026-10-31")
    assert iss["PLUGIN_RULE:servicedesk_cong_viec.quyen_cao_can_viec"]["level"] == "NEEDS_REVIEW"
    assert r["last_validation"]["readiness"] == "NEEDS_REVIEW", {k: (v["level"], v["message"]) for k, v in iss.items()}
    _, iss = _access(an, action="GRANT", system_id="QLVB-DEMO", role_id="viewer", purpose="Tra cứu", valid_until="2026-10-31")
    assert "PLUGIN_RULE:servicedesk_cong_viec.quyen_cao_can_viec" not in iss                       # quyền thường: ngoại lệ
    _, iss = _access(an, action="GRANT", system_id="GIT-DEMO", role_id="maintainer", purpose="Phát triển", valid_until="2026-12-31")
    assert "PLUGIN_RULE:servicedesk_cong_viec.quyen_cao_can_viec" not in iss                       # có việc trong thời hạn
    opts = admin.get("/api/admin/plugins/options").json()
    assert {p["key"] for p in opts["procedures"]} >= {"leave", "access"} and len(opts["levels"]) == 4


# ---------------- kho bí mật ----------------
def test_secret_vault(api, monkeypatch):
    monkeypatch.delenv("TTHC_PLUGIN_SECRET_LICH_CONG_TAC")
    admin = api("ht.owner")
    d = copy.deepcopy(LCT)
    d["connection"]["auth"] = {"type": "bearer", "secret_ref": "LICH_CONG_TAC_TOKEN"}
    assert any("Kho bí mật chưa có" in e for e in _put(admin, "/api/admin/plugins", "definition", d).json()["errors"])
    r = admin.post("/api/admin/plugin-secrets", {"name": "LICH_CONG_TAC_TOKEN", "label": "Hệ thống lịch công tác", "value": mock.TOKEN_LCT})
    assert r.status_code == 200 and all("value" not in x and "secret_enc" not in x for x in r.json())
    with db.tx() as conn:
        assert mock.TOKEN_LCT not in db.one(conn, "SELECT secret_enc FROM plugin_secrets")["secret_enc"]
    _activate(admin, d)
    an = api("nv.an")
    assert "PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac" in _leave(an, "2026-11-16", "2026-11-17")[1]
    assert admin.get("/api/admin/plugin-secrets").json()[0]["used_by"][0]["code"] == "lich_cong_tac"
    admin.patch("/api/admin/plugin-secrets/LICH_CONG_TAC_TOKEN", {"value": "sai-roi"})
    assert "PLUGIN_UNCHECKED:lich_cong_tac" in _leave(an, "2026-11-16", "2026-11-17")[1]
    assert admin.c.delete("/api/admin/plugin-secrets/LICH_CONG_TAC_TOKEN", headers={"X-CSRF-Token": admin.csrf}).status_code == 409
