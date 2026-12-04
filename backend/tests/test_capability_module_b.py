"""Module thử B (sandbox_modules/room_booking.py) — chứng minh đường mở rộng: thêm module bằng tệp khai báo + handler +
quyền, KHÔNG sửa lõi agent/system prompt/intent switch (DYN-02). B chỉ nạp qua TTHC_CAPABILITY_MODULE_PATHS."""
import copy
import pathlib
import sys

import pytest

from app import db
from app.agent import tools
from app.capabilities import bindings, catalog, dispatcher, loader
from app.domain import procedures
from app.services import auth as auth_svc, authz

SANDBOX = pathlib.Path(__file__).resolve().parents[1] / "sandbox_modules"


def P(a):
    return auth_svc.principal_from_token(a.c.cookies.get("tthc_session"))


def T(a, mode="C", ui=None):
    return tools.ToolContext(P(a), "HT-B", mode, "test", 1, ui_context=ui or {})


def grant(uid, key="rooms.book"):
    with db.tx() as conn:
        authz.grant(conn, uid, key, by="test-admin")


def revoke(uid, key="rooms.book"):
    with db.tx() as conn:
        authz.revoke(conn, uid, key, by="test-admin")


@pytest.fixture
def module_b(monkeypatch):
    monkeypatch.setenv("TTHC_CAPABILITY_MODULE_PATHS", str(SANDBOX))
    loader.load_all()
    with db.tx() as conn:
        res = catalog.publish(conn, by="test", note="thêm module B")
    assert res["status"] == "active", res
    yield res
    # gỡ B khỏi tiến trình để các test khác chỉ thấy module có sẵn
    loader._loaded.pop("rooms", None)
    loader._files.discard(str(SANDBOX / "room_booking.py"))
    bindings.unregister_module("rooms")
    procedures._REG.pop("room_booking", None)
    sys.modules.pop("tthc_ext_module_sandbox_modules_room_booking", None)


def test_DYN02_new_module_found_and_called_without_core_change(api, module_b):
    an = api("nv.an")
    assert "rooms.booking" not in [c["capability_id"] for c in dispatcher.discover(T(an), "đặt phòng họp")["data"]["capabilities"]]
    grant("u_nv01")
    caps = dispatcher.discover(T(an), "Còn phòng họp nào trống chiều mai?")["data"]["capabilities"]
    assert caps[0]["capability_id"] == "rooms.booking"
    r = tools.run_operation(T(an), "rooms.list_available", {"meeting_date": "2026-10-06", "slot": "CHIEU"})
    assert r["status"] == "SUCCESS" and r["meta"]["total"] == 3 and r["meta"]["scope"]["key"] == "ROOMS_AVAILABLE"
    # Mock KHÔNG có nhánh cho phòng họp: đi đường chung theo metadata + schema của module
    c = an.post("/api/chat", {"message": "Còn phòng họp nào trống buổi chiều 06/10/2026?", "mode": "C", "ui_context": {"screen": "DASHBOARD"}}).json()
    assert c["reply"].startswith("Phòng còn trống buổi chiều ngày 06/10/2026: 3 phòng.") and "A201" in c["reply"]
    assert [t["operation_id"] for t in c["trace"] if t["tool"] == "execute_operation"] == ["rooms.list_available"]
    # thiếu tham số bắt buộc của thao tác đọc → hỏi lại theo nhãn trong schema, không gọi với tham số đoán
    c0 = an.post("/api/chat", {"message": "Còn phòng họp nào trống không?", "mode": "C", "ui_context": {}}).json()
    assert "Ngày họp, Buổi" in c0["reply"] and not [t for t in c0["trace"] if t["tool"] == "execute_operation"]
    c2 = an.post("/api/chat", {"message": "Đặt phòng họp A101 tòa A buổi sáng 06/10/2026, số người: 5, mục đích: họp dự án",
                               "mode": "C", "ui_context": {"screen": "DASHBOARD"}}).json()
    ev = c2["ui_events"]
    assert ev and ev[0]["type"] == "OPEN_ROOM_DRAFT" and ev[0]["target_screen"] == "ROOM_BOOKING"
    d = an.get(f"/api/requests/{ev[0]['draft_id']}").json()
    assert d["procedure"] == "room_booking" and d["data"]["room_id"] == "A101" and d["data"]["building"] == "TOA_A"
    assert d["data"]["meeting_date"] == "2026-10-06" and d["data"]["slot"] == "SANG" and d["data"]["purpose"] == "họp dự án"
    assert d["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    # gửi vẫn là human_only qua luồng xác thực (nút Gửi), generic execute không gửi được
    assert tools.run_operation(T(an), "rooms.submit")["error"]["code"] == "HUMAN_ONLY"
    s = an.submit(d, "b-1").json()
    assert s["ok"] and s["code"].startswith("PH-")
    # đặt trùng phòng/buổi → server chặn (bộ kiểm tra của module)
    dup = tools.run_operation(T(an), "rooms.create_draft", {"fields": {"meeting_date": "2026-10-06", "slot": "SANG", "building": "TOA_A", "room_id": "A101"}})
    assert "ROOM_TAKEN" in {i["code"] for i in dup["data"]["issues"]}


def test_DYN03_04_grant_revoke_B_same_session_menu_and_agent(api, module_b):
    an = api("nv.an")
    routes = lambda: {m["route"] for m in an.get("/api/capabilities/effective").json()["menu"]}  # noqa: E731
    assert "/thu-nghiem/dat-phong-hop" not in routes()
    c1 = an.post("/api/chat", {"message": "Còn phòng họp nào trống sáng 06/10/2026?", "mode": "C", "ui_context": {}}).json()
    assert "Phòng còn trống" not in c1["reply"] and not any((t.get("operation_id") or "").startswith("rooms.") for t in c1["trace"])
    grant("u_nv01")
    assert "/thu-nghiem/dat-phong-hop" in routes()
    c2 = an.post("/api/chat", {"message": "Còn phòng họp nào trống sáng 06/10/2026?", "conversation_id": c1["conversation_id"],
                               "mode": "C", "ui_context": {}}).json()
    assert "Phòng còn trống" in c2["reply"]
    d = dispatcher.describe(T(an), "rooms.list_available")["data"]
    revoke("u_nv01")
    assert "/thu-nghiem/dat-phong-hop" not in routes()
    assert dispatcher.execute(T(an), "rooms.list_available", d["contract_version"], d["descriptor_revision"],
                              {"meeting_date": "2026-10-06", "slot": "SANG"})["error"]["code"] == "UNSUPPORTED"
    c3 = an.post("/api/chat", {"message": "Còn phòng họp nào trống sáng 06/10/2026?", "conversation_id": c1["conversation_id"],
                               "mode": "C", "ui_context": {}}).json()
    assert "Phòng còn trống" not in c3["reply"]


def test_DYN06_upgrade_B_contract_in_same_conversation(api, module_b):
    an = api("nv.an")
    grant("u_nv01")
    old = dispatcher.describe(T(an), "rooms.create_draft")["data"]
    ds = copy.deepcopy(loader.declarations())
    b = next(m for m in ds if m["module_id"] == "rooms")
    b["module_version"] = "1.1.0"
    b["capabilities"][0]["description"] = "Xem phòng trống và lập bản nháp đặt phòng (bản nâng cấp)."
    next(o for o in b["operations"] if o["id"] == "rooms.create_draft")["contract_version"] = "2.0.0"
    with db.tx() as conn:
        assert catalog.publish(conn, ds, by="test", note="nâng B")["status"] == "active"
    caps = dispatcher.discover(T(an), "đặt phòng họp")["data"]["capabilities"]
    assert caps[0]["description"].endswith("(bản nâng cấp).")
    stale = dispatcher.execute(T(an), "rooms.create_draft", old["contract_version"], old["descriptor_revision"],
                               {"fields": {"meeting_date": "2026-10-06", "slot": "SANG", "building": "TOA_A", "room_id": "A101"}})
    assert stale["error"]["code"] == "CONTRACT_CHANGED" and stale["error"]["current_contract_version"] == "2.0.0"
    new = tools.run_operation(T(an), "rooms.create_draft", {"fields": {"meeting_date": "2026-10-06", "slot": "SANG", "building": "TOA_A", "room_id": "A101"}})
    assert new["status"] == "SUCCESS" and new["contract_version"] == "2.0.0"


def test_DYN16_B_vietnamese_phrasings(api, module_b):
    an = api("nv.an")
    grant("u_nv01")
    for q in ("mượn phòng họp chiều mai", "book phòng cho cuộc họp", "phòng nào còn trống sáng thứ hai", "đặt chỗ phòng họp tòa B"):
        assert dispatcher.discover(T(an), q)["data"]["capabilities"][0]["capability_id"] == "rooms.booking", q


def test_DYN07_B_disabled_and_deactivated(api, module_b):
    an = api("nv.an")
    grant("u_nv01")
    with db.tx() as conn:
        catalog.set_module_state(conn, "rooms", by="test", enabled=False)
    r = tools.run_operation(T(an), "rooms.list_available", {"meeting_date": "2026-10-06", "slot": "SANG"})
    assert r["error"]["code"] == "DISABLED"
    assert "/thu-nghiem/dat-phong-hop" not in {m["route"] for m in an.get("/api/capabilities/effective").json()["menu"]}


def test_DYN18_B_generic_multiturn_form_and_open(api, module_b):
    """Luồng form chung cho B: thiếu trường → hỏi lại; lượt sau bổ sung → bản nháp + lệnh UI; "mở trang" → NAVIGATE."""
    an = api("nv.an")
    grant("u_nv01")
    ui = {"screen": "DASHBOARD", "adapters": {"rooms.form_adapter": "1.0.0"}}
    c1 = an.post("/api/chat", {"message": "Đặt phòng họp tòa B ngày 07/10/2026", "mode": "C", "ui_context": ui}).json()
    assert "Buổi, Phòng" in c1["reply"] and c1["ui_events"] == []
    c2 = an.post("/api/chat", {"message": "buổi sáng, phòng B101", "conversation_id": c1["conversation_id"], "mode": "C", "ui_context": ui}).json()
    ev = c2["ui_events"][0]
    assert ev["type"] == "OPEN_ROOM_DRAFT" and "chưa được gửi" in c2["reply"]
    d = an.get(f"/api/requests/{ev['draft_id']}").json()
    assert {k: d["data"][k] for k in ("meeting_date", "slot", "building", "room_id")} == \
        {"meeting_date": "2026-10-07", "slot": "SANG", "building": "TOA_B", "room_id": "B101"}
    # phụ thuộc trường do server kiểm: phòng không thuộc tòa đã chọn
    bad = tools.run_operation(T(an), "rooms.create_draft", {"fields": {"meeting_date": "2026-10-07", "slot": "SANG", "building": "TOA_A", "room_id": "B101"}})
    assert "ROOM_NOT_IN_BUILDING" in {i["code"] for i in bad["data"]["issues"]}
    c3 = an.post("/api/chat", {"message": "mở trang đặt phòng họp", "mode": "C", "ui_context": ui}).json()
    assert [e["type"] for e in c3["ui_events"]] == ["NAVIGATE"] and c3["ui_events"][0]["target_screen"] == "ROOM_BOOKING"


def test_DYN19_B_frontend_adapter_missing(api, module_b):
    an = api("nv.an")
    grant("u_nv01")
    ctx = T(an, ui={"adapters": {"leave.form_adapter": "2.0.0"}})   # bản frontend chưa có module rooms
    r = tools.run_operation(ctx, "rooms.create_draft", {"fields": {"meeting_date": "2026-10-07", "slot": "SANG", "building": "TOA_A", "room_id": "A101"}})
    assert r["status"] == "SUCCESS"
    assert tools.run_operation(ctx, "rooms.open_draft_form", {"draft_id": r["data"]["draft_id"]})["error"]["code"] == "UI_NOT_AVAILABLE"
    assert ctx.ui_events == []
    assert tools.run_operation(ctx, "rooms.list_available", {"meeting_date": "2026-10-07", "slot": "SANG"})["status"] == "SUCCESS"


def test_DYN20_B_openai_runtime_uses_same_dispatcher(api, module_b, monkeypatch):
    """Runtime openai-direct với LLM giả lập: B được tìm và gọi qua đúng ba tool lõi; mất quyền giữa hội thoại → không thấy B."""
    import json
    from app import llm
    from app.services import chat as chat_svc

    def fake_chat(msgs, schemas, stats):
        assert sorted(s["function"]["name"] for s in schemas) == ["describe_operation", "discover_capabilities", "execute_operation"]
        tool_msgs = [m for m in msgs if m["role"] == "tool" and m.get("tool_call_id", "").startswith("b")]
        if not tool_msgs or msgs[-1]["role"] == "user":
            return {"choices": [{"message": {"tool_calls": [{"id": "b1", "function": {"name": "discover_capabilities",
                                                                                      "arguments": json.dumps({"query": "phòng họp trống"})}}]}}]}
        last = json.loads(tool_msgs[-1]["content"])
        caps = (last.get("data") or {}).get("capabilities")
        if caps is not None:
            if not caps or caps[0]["capability_id"] != "rooms.booking":
                return {"choices": [{"message": {"content": "Bạn chưa có chức năng đặt phòng họp."}}]}
            return {"choices": [{"message": {"tool_calls": [{"id": "b2", "function": {"name": "describe_operation",
                                                                                      "arguments": json.dumps({"operation_id": "rooms.list_available"})}}]}}]}
        if (last.get("data") or {}).get("descriptor_revision"):
            d = last["data"]
            return {"choices": [{"message": {"tool_calls": [{"id": "b3", "function": {"name": "execute_operation", "arguments": json.dumps(
                {"operation_id": d["operation_id"], "contract_version": d["contract_version"], "descriptor_revision": d["descriptor_revision"],
                 "arguments": {"meeting_date": "2026-10-06", "slot": "SANG"}})}}]}}]}
        return {"choices": [{"message": {"content": f"{last['meta']['scope']['label']}: {last['meta']['total']} phòng."}}]}
    monkeypatch.setattr(llm, "chat", fake_chat)
    an = api("nv.an")
    grant("u_nv01")
    p = P(an)
    r1 = chat_svc.handle(p, "Sáng 06/10 còn phòng họp nào?", None, "C", {"screen": "DASHBOARD"}, runtime_name="openai")
    assert r1["reply"] == "Phòng còn trống buổi sáng ngày 06/10/2026: 3 phòng."
    assert [t["operation_id"] for t in r1["trace"] if t["tool"] == "execute_operation"] == ["rooms.list_available"]
    revoke("u_nv01")
    r2 = chat_svc.handle(p, "Còn phòng nào nữa không?", r1["conversation_id"], "C", {"screen": "DASHBOARD"}, runtime_name="openai")
    assert r2["reply"] == "Bạn chưa có chức năng đặt phòng họp." and r2["permission_revision"] != r1["permission_revision"]
