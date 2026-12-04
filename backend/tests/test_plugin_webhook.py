"""Webhook của plugin theo Standard Webhooks (app/plugins/webhook.py). Sự kiện được ký bằng chính hàm ký của hệ thống giả lập
(mock_ngoai/he_thong.py) — độc lập với phần kiểm chữ ký phía ứng dụng."""
import base64
import copy
import importlib.util
import json
import pathlib
import time

import pytest

from app import db
from app.plugins import connector, engine

from .test_plugins import _activate, _leave, _transport, ext, mock  # noqa: F401 — ext: fixture máy chủ giả

ROOT = pathlib.Path(__file__).resolve().parents[2]
WH = json.loads((ROOT / "config/plugin_mau/lich_cong_tac_webhook.json").read_text())
URL = "/api/webhooks/plugins/lich_cong_tac"
TRIP = {"TripId": "LCT-2026-200", "Subject": "Nghiệm thu hệ thống SCADA", "Place": "Kon Tum", "FromDate": "25/11/2026",
        "ToDate": "26/11/2026", "Status": "Planned", "Members": [{"EmpCode": "NV01", "FullName": "Trần Văn An"}]}


KEY = {}


@pytest.fixture(autouse=True)
def wh_env(ext):
    KEY.clear()
    yield


def new_key(admin, **kw):
    r = admin.post("/api/admin/plugins/lich_cong_tac/webhook-keys", {"label": kw.pop("label", "Hệ thống lịch công tác"), **kw})
    assert r.status_code == 200, r.text
    return r.json()


def setup(api, activate=True):
    """Lưu khai báo, tạo khóa ký (quản trị tạo trên trang Plugin), kích hoạt."""
    admin = api("ht.owner")
    admin.c.put("/api/admin/plugins", json={"definition": WH}, headers={"X-CSRF-Token": admin.csrf})
    KEY.update(new_key(admin))
    if activate:
        _activate(admin, WH)
    return admin


def send(client, payload, secret=None, msg_id=None, ts=None, tamper=False):
    body, headers = mock.signed_request(secret or KEY["secret"], payload, msg_id, ts)
    if tamper:
        body = body.replace(b"Kon Tum", b"Gia Lai")
    return client.c.post(URL, content=body, headers=headers)


def ev(t="trip.updated", trip=None):
    return {"type": t, "timestamp": "2026-11-01T10:00:00Z", "data": trip or TRIP}


def test_signature_replay_and_duplicate(api):
    setup(api)
    anon = api("nv.an")                     # cookie không liên quan: điểm nhận chỉ tin chữ ký
    assert send(anon, ev(), secret="whsec_" + base64.b64encode(b"x" * 32).decode()).json()["error"]["code"] == "BAD_SIGNATURE"
    assert send(anon, ev(), tamper=True).status_code == 401
    assert send(anon, ev(), ts=int(time.time()) - 3600).json()["error"]["code"] == "TIMESTAMP_OUT_OF_TOLERANCE"
    assert anon.c.post(URL, content=b"{}", headers={"content-type": "application/json"}).status_code == 400
    r = send(anon, ev(), msg_id="msg_1")
    assert r.status_code == 200 and r.json()["status"] == "processed" and r.json()["records"] == 1
    assert send(anon, ev(), msg_id="msg_1").json()["status"] == "duplicate"
    with db.tx() as conn:
        assert db.one(conn, "SELECT count(*) n FROM plugin_webhook_events WHERE code='lich_cong_tac'")["n"] == 1


def test_webhook_data_drives_leave_check_and_delete(api):
    setup(api)
    an = api("nv.an")
    _, iss = _leave(an, "2026-11-25", "2026-11-26")
    assert not [c for c in iss if c.startswith("PLUGIN_")]          # chưa nhận sự kiện nào
    send(an, ev())
    _, iss = _leave(an, "2026-11-25", "2026-11-26")
    assert "SCADA" in iss["PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac"]["message"]
    send(an, ev("trip.deleted"))
    _, iss = _leave(an, "2026-11-25", "2026-11-26")
    assert not [c for c in iss if c.startswith("PLUGIN_")]


def test_out_of_order_event_is_ignored(api):
    setup(api)
    an = api("nv.an")
    now = int(time.time())
    send(an, ev(trip={**TRIP, "Status": "Cancelled"}), ts=now)
    send(an, ev(trip={**TRIP, "Status": "Approved"}), ts=now - 60)   # đến sau nhưng cũ hơn
    with db.tx() as conn:
        assert db.one(conn, "SELECT data FROM plugin_records WHERE record_key='LCT-2026-200'")["data"]["trang_thai"] == "da_huy"


def test_new_trip_refreshes_attention_of_pending_request(api):
    setup(api)
    an = api("nv.an")
    r, _ = _leave(an, "2026-11-25", "2026-11-26")
    assert an.submit(r).status_code == 200
    out = send(an, ev()).json()
    assert out["refreshed_requests"] == 1
    cur = api("ld.hoa").get(f"/api/requests/{r['id']}").json()
    att = [i for i in cur["last_validation"]["issues"] if i["level"] == "APPROVER_ATTENTION"]
    assert att and "SCADA" in att[0]["message"] and cur["status"] in ("SUBMITTED", "UNDER_REVIEW")


def test_unmapped_payload_is_reported_with_2xx(api):
    setup(api)
    out = send(api("nv.an"), ev(trip={"Subject": "thiếu mã"})).json()
    assert out["status"] == "rejected" and out["problems"]


def test_admin_webhook_test_and_info(api):
    admin = setup(api, activate=False)
    t = admin.post("/api/admin/plugins/lich_cong_tac/webhook-test", {"payload": ev()}).json()
    assert t["ok"] and t["mapped"][0]["bat_dau"] == "2026-11-25" and t["action"] == "thêm/cập nhật"
    assert admin.post("/api/admin/plugins/lich_cong_tac/webhook-test", {"payload": ev("trip.deleted")}).json()["action"] == "xóa"
    info = admin.get("/api/admin/plugins/lich_cong_tac/webhook").json()
    assert info["path"] == URL and "webhook-signature" in info["spec"]


def test_activation_requires_a_valid_key(api):
    admin = api("ht.owner")
    admin.c.put("/api/admin/plugins", json={"definition": WH}, headers={"X-CSRF-Token": admin.csrf})
    assert "khóa ký" in " ".join(admin.post("/api/admin/plugins/lich_cong_tac/dry-run").json()["errors"])
    k = new_key(admin, valid_from="2020-01-01T00:00:00+07:00", valid_until="2021-01-01T00:00:00+07:00")   # đã hết hạn
    assert k["secret"].startswith("whsec_")
    assert "khóa ký" in " ".join(admin.post("/api/admin/plugins/lich_cong_tac/dry-run").json()["errors"])


def test_keys_rotation_expiry_revocation_and_secret_shown_once(api):
    admin = setup(api)
    an = api("nv.an")
    old = dict(KEY)
    new = new_key(admin, label="Khóa mới (xoay khóa)")                       # hai khóa cùng hiệu lực
    assert send(an, ev(), secret=old["secret"], msg_id="m1").status_code == 200
    assert send(an, ev(), secret=new["secret"], msg_id="m2").status_code == 200
    info = admin.get("/api/admin/plugins/lich_cong_tac/webhook").json()
    assert all("secret" not in k and "secret_enc" not in k for k in info["keys"])   # không bao giờ trả lại khóa
    assert {k["state"] for k in info["keys"]} == {"valid"} and all(k["last_used_at"] for k in info["keys"])
    admin.post(f"/api/admin/plugins/lich_cong_tac/webhook-keys/{old['id']}/revoke")
    assert send(an, ev(), secret=old["secret"], msg_id="m3").json()["error"]["code"] == "BAD_SIGNATURE"
    r = admin.c.patch(f"/api/admin/plugins/lich_cong_tac/webhook-keys/{new['id']}",
                      json={"valid_until": "2026-01-01T00:00:00+07:00"}, headers={"X-CSRF-Token": admin.csrf})
    assert r.status_code == 422                                                  # phải sau hiệu lực từ (hôm nay)
    with db.tx() as conn:
        conn.execute("UPDATE plugin_webhook_keys SET valid_from=now()-interval '2 day', valid_until=now()-interval '1 day' WHERE id=%s", (new["id"],))
        k = db.one(conn, "SELECT secret_enc FROM plugin_webhook_keys WHERE id=%s", (new["id"],))
    assert new["secret"].split("_", 1)[1] not in k["secret_enc"]                 # lưu dạng mã hóa
    assert send(an, ev(), secret=new["secret"], msg_id="m4").json()["error"]["code"] == "NO_VALID_KEY"
    assert admin.get("/api/admin/plugins/lich_cong_tac/webhook").json()["keys"][0]["state"] in ("expired", "revoked")


def test_reconcile_pulls_api_into_store(api):
    admin = setup(api)
    r = admin.post("/api/admin/plugins/lich_cong_tac/reconcile", {"from_date": "2026-11-01", "to_date": "2026-12-31"}).json()
    assert r["ok"] and r["records"] >= 4
    _, iss = _leave(api("nv.an"), "2026-11-16", "2026-11-17")
    assert "PLUGIN_RULE:lich_cong_tac.trung_lich_cong_tac" in iss


def test_unknown_or_inactive_plugin_endpoint_is_404(api):
    setup(api, activate=False)                       # có khóa nhưng plugin chưa kích hoạt
    assert send(api("nv.an"), ev()).status_code == 404
