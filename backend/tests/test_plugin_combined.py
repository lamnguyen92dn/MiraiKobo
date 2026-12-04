"""Nhiều plugin cho một chức năng: gọi song song, gộp lưu ý trùng giữa plugin cùng loại, quy tắc kết hợp nhiều plugin."""
import copy
import time

import httpx

from app.plugins import connector, engine

from .test_plugins import LCT, SD, _activate, _leave, _transport, ext, mock  # noqa: F401 — ext: fixture máy chủ giả

COMBINED = {"schema_version": "1.0", "code": "lich_va_viec_gap", "name": "Vừa đi công tác vừa có việc gấp", "procedure": "leave",
            "match": "all",
            "conditions": [{"plugin": "lich_cong_tac", "fact": "so_lich_cong_tac_trung", "op": "gt", "value": 0},
                           {"plugin": "servicedesk_cong_viec", "fact": "so_viec_quan_trong_khan_cap", "op": "gt", "value": 0}],
            "exceptions": {"leave_types": ["SICK"]}, "level": "APPROVER_ATTENTION",
            "message": "Khoảng nghỉ vừa trùng lịch công tác vừa có việc quan trọng/khẩn cấp ({so_luong} mục: {danh_sach}).",
            "valid_from": "2026-11-01"}


def _put(admin, url, d):
    r = admin.c.put(url, json={"definition": d}, headers={"X-CSRF-Token": admin.csrf})
    assert r.status_code == 200, r.text
    return r.json()


def _combined(admin, d=COMBINED):
    _put(admin, "/api/admin/plugin-rules", d)
    assert admin.post(f"/api/admin/plugin-rules/{d['code']}/dry-run").json()["ok"] is True
    r = admin.post(f"/api/admin/plugin-rules/{d['code']}/activate", {"note": "kiểm thử"})
    assert r.status_code == 200, r.text
    return r.json()


def _slow(delay):
    inner = _transport()

    def handler(req):
        time.sleep(delay)
        return inner.handle_request(req)
    return httpx.MockTransport(handler)


def test_api_plugins_are_fetched_in_parallel(api):
    admin = api("ht.owner")
    _activate(admin, LCT)
    _activate(admin, SD)
    connector.TRANSPORTS.update({"he_thong_lich_cong_tac": _slow(0.6), "servicedesk": _slow(0.6)})
    engine.clear_cache()
    t = time.monotonic()
    _, iss = _leave(api("nv.an"), "2026-11-16", "2026-11-18")
    took = time.monotonic() - t
    assert "PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac" in iss and "PLUGIN_RULE:servicedesk_cong_viec.viec_quan_trong_khan_cap" in iss
    assert took < 1.1, took                     # tuần tự sẽ mất ≥ 1,2 giây


def test_same_trip_from_two_systems_is_one_note(api):
    admin = api("ht.owner")
    _activate(admin, LCT)
    second = copy.deepcopy(LCT) | {"code": "lich_cong_tac_vp", "name": "Lịch công tác văn phòng", "priority": 200}
    second["agent_operation"] = {"enabled": False}
    _activate(admin, second)
    _, iss = _leave(api("nv.an"), "2026-11-16", "2026-11-17")
    notes = [c for c in iss if c.startswith("PLUGIN_RULE:")]
    assert notes == ["PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac"], notes
    assert "Cũng ghi nhận trong: Lịch công tác văn phòng" in iss[notes[0]]["message"]
    second["dedupe"] = {"mode": "off"}
    _activate(admin, second)
    _, iss = _leave(api("nv.an"), "2026-11-16", "2026-11-17")
    assert len([c for c in iss if c.startswith("PLUGIN_RULE:")]) == 2


def test_dedupe_by_declared_fields_and_validation(api):
    admin = api("ht.owner")
    d = copy.deepcopy(LCT) | {"dedupe": {"mode": "fields", "fields": ["khong_co"]}, "priority": 0}
    errs = " | ".join(_put(admin, "/api/admin/plugins", d)["errors"])
    assert "khong_co" in errs and "Thứ tự ưu tiên" in errs


def test_combined_rule_lifecycle_and_evaluation(api):
    admin = api("ht.owner")
    _activate(admin, LCT)
    _activate(admin, SD)
    one = copy.deepcopy(COMBINED) | {"code": "chi_mot_plugin"}
    one["conditions"][1] = {"plugin": "lich_cong_tac", "fact": "khong_co", "op": "gt", "value": 0}
    assert any("hai plugin" in e or "khong_co" in e for e in _put(admin, "/api/admin/plugin-rules", one)["errors"])
    _put(admin, "/api/admin/plugin-rules", COMBINED)
    assert admin.post("/api/admin/plugin-rules/lich_va_viec_gap/activate").json()["error"]["code"] == "DRY_RUN_REQUIRED"
    _combined(admin)
    an = api("nv.an")
    r, iss = _leave(an, "2026-11-16", "2026-11-18")                 # chuyến 16–17/11 + việc khẩn cấp 18–20/11
    c = iss["PLUGIN_COMBINED:lich_va_viec_gap"]
    assert c["level"] == "APPROVER_ATTENTION" and "Kiểm tra vận hành" in c["message"] and "cổng thanh toán" in c["message"]
    assert r["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    assert "PLUGIN_COMBINED:lich_va_viec_gap" not in _leave(an, "2026-11-16", "2026-11-17")[1]   # chỉ có việc mức thấp
    assert not [k for k in _leave(an, "2026-11-16", "2026-11-18", leave_type="SICK")[1] if k.startswith("PLUGIN_")]


def test_combined_rule_fails_closed(api):
    admin = api("ht.owner")
    _activate(admin, LCT)
    _activate(admin, SD)
    _combined(admin)
    an = api("nv.an")
    connector.TRANSPORTS["servicedesk"] = _transport(fail="timeout")
    engine.clear_cache()
    _, iss = _leave(an, "2026-11-16", "2026-11-18")
    assert "PLUGIN_COMBINED_UNCHECKED:lich_va_viec_gap" in iss and "Công việc (ServiceDesk)" in iss["PLUGIN_COMBINED_UNCHECKED:lich_va_viec_gap"]["message"]
    assert "PLUGIN_COMBINED_UNCHECKED:lich_va_viec_gap" not in _leave(an, "2026-11-25", "2026-11-26")[1]   # không trùng lịch → chắc chắn không đạt
    connector.TRANSPORTS["servicedesk"] = _transport()
    assert admin.get("/api/admin/plugins/servicedesk_cong_viec").json()["used_by_combined"][0]["code"] == "lich_va_viec_gap"
    admin.post("/api/admin/plugins/servicedesk_cong_viec/disable")
    _, iss = _leave(an, "2026-11-16", "2026-11-18")
    assert "chưa kích hoạt" in iss["PLUGIN_COMBINED_UNCHECKED:lich_va_viec_gap"]["message"]
    assert admin.post("/api/admin/plugin-rules/lich_va_viec_gap/disable").status_code == 200
    assert not [k for k in _leave(an, "2026-11-16", "2026-11-18")[1] if k.startswith("PLUGIN_COMBINED")]


def test_only_admin_manages_combined_rules(api):
    assert api("nv.an").get("/api/admin/plugin-rules").status_code == 403
