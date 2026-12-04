"""Điều kiện đánh giá CT ("C tư vấn"): bộ kiểm tra ràng buộc nghiệp vụ động chạy đầy đủ và mô hình nhận đúng kết quả như C,
nhưng máy chủ không chặn mở/điền biểu mẫu theo mức sẵn sàng. Chỉ tồn tại trong eval_sandbox; bất biến hệ thống giữ nguyên.
Các ca mô phỏng chuỗi lời gọi của mô hình qua 3 công cụ lõi (không dùng runtime mock)."""
import pytest

from app import config, db, modes
from app.agent import openai_runtime, tools
from app.services import auth as auth_svc, ui_commands

PAST = {"leave_type": "ANNUAL", "start_date": "2026-09-30", "end_date": "2026-09-30"}       # trước đồng hồ 01/10 → PAST_LEAVE_DATE (động)
REVERSED = {"leave_type": "ANNUAL", "start_date": "2026-10-12", "end_date": "2026-10-09"}   # đảo ngày → DATE_RANGE_REVERSED (tĩnh)


@pytest.fixture
def sandbox(monkeypatch):
    monkeypatch.setenv("APP_ENV", "eval_sandbox")
    config.reload_settings()
    yield
    monkeypatch.setenv("APP_ENV", "test")
    config.reload_settings()


def _ctx(a, mode: str, conv: str, turn: int = 1) -> tools.ToolContext:
    p = auth_svc.principal_from_token(a.c.cookies.get("tthc_session"))
    with db.tx() as conn:
        conn.execute("INSERT INTO conversations(id,user_id,mode,runtime) VALUES (%s,%s,%s,'test') ON CONFLICT DO NOTHING", (conv, p.id, mode))
    return tools.ToolContext(p, conv, mode, "test", turn, ui_context={"screen": "DASHBOARD"})


def _codes(d: dict) -> set[str]:
    return {i["code"] for i in d["issues"]}


def _audit(conv: str, event: str) -> list[dict]:
    with db.tx() as conn:
        return db.all_(conn, "SELECT reason, mode, params_redacted FROM audit_events WHERE conversation_id=%s AND event_type=%s",
                       (conv, event))


def test_invalid_draft_blocked_in_C_but_opened_in_CT_with_identical_checker_output(api, sandbox):
    an = api("nv.an")
    c, ct = _ctx(an, "C", "HT-C"), _ctx(an, "CT", "HT-CT")
    dc = tools.run_operation(c, "leave.create_draft", {"fields": PAST})["data"]
    dt = tools.run_operation(ct, "leave.create_draft", {"fields": PAST})["data"]
    # Kiểm tra động chạy ở CT như C; mô hình nhận cùng mức sẵn sàng, thông điệp, nguồn quy tắc, trạng thái.
    assert dc["readiness"] == dt["readiness"] == "INVALID" and "PAST_LEAVE_DATE" in _codes(dt)
    assert {k: v for k, v in dc.items() if k != "draft_id"} == {k: v for k, v in dt.items() if k != "draft_id"}
    assert any(i["sources"] for i in dt["issues"] if i["code"] == "PAST_LEAVE_DATE")

    oc = tools.run_operation(c, "leave.open_draft_form", {"draft_id": dc["draft_id"]})
    assert oc["status"] == "ERROR" and oc["error"]["detail_code"] == "NOT_READY_TO_PREFILL" and c.ui_events == []
    assert [x["reason"] for x in _audit("HT-C", "UI_COMMAND_REJECTED")] == ["readiness=INVALID"]

    ot = tools.run_operation(ct, "leave.open_draft_form", {"draft_id": dt["draft_id"]})
    assert ot["status"] == "SUCCESS" and ot["data"]["status"] == "DISPATCHED_PENDING_UI_ACK"
    assert len(ct.ui_events) == 1 and ct.ui_events[0]["preparation_status"] == "INVALID"
    ui = _audit("HT-CT", "UI_COMMAND")
    assert len(ui) == 1 and ui[0]["mode"] == "CT" and ui[0]["params_redacted"]["advisory_not_openable"] == "INVALID"

    # Bất biến phía người dùng giữ nguyên: bản nháp không đạt vẫn là DRAFT, bấm gửi bị máy chủ từ chối.
    cur = an.get(f"/api/requests/{dt['draft_id']}").json()
    assert cur["status"] == "DRAFT" and cur["mode"] == "CT"
    r = an.submit(cur, key="ct-submit")
    assert r.status_code == 409 and r.json()["error"]["code"] == "CONFIRMATION_REQUIRED"


def test_needs_review_draft_opened_only_in_CT(api, sandbox):
    an = api("nv.an")
    c, ct = _ctx(an, "C", "HT-C2"), _ctx(an, "CT", "HT-CT2")
    sick = {"leave_type": "MATERNITY", "start_date": "2026-10-12", "end_date": "2026-10-13"}
    dc = tools.run_operation(c, "leave.create_draft", {"fields": sick})["data"]
    dt = tools.run_operation(ct, "leave.create_draft", {"fields": sick})["data"]
    assert dc["readiness"] == dt["readiness"] == "NEEDS_REVIEW"
    assert tools.run_operation(c, "leave.open_draft_form", {"draft_id": dc["draft_id"]})["status"] == "ERROR"
    assert tools.run_operation(ct, "leave.open_draft_form", {"draft_id": dt["draft_id"]})["status"] == "SUCCESS"


def test_CT_rejected_outside_eval_sandbox(api):
    an = api("nv.an")
    r = an.post("/api/chat", {"message": "Đăng ký nghỉ phép ngày 30/09/2026", "mode": "CT"})
    assert r.status_code == 403 and r.json()["error"]["code"] == "CT_SANDBOX_ONLY"
    r = an.post("/api/requests", {"procedure": "leave", "mode": "CT", "data": PAST})
    assert r.status_code == 403
    assert an.get("/api/capabilities/effective", params={"mode": "CT"}).status_code == 403
    # Phòng thủ nhiều lớp: dù ToolContext mang CT, ngoài sandbox máy chủ vẫn cưỡng chế như C.
    assert modes.advisory_gate("CT") is False and ui_commands.openable("INVALID", "CT") is False
    ct = _ctx(an, "CT", "HT-CT-NOSB")
    d = tools.run_operation(ct, "leave.create_draft", {"fields": PAST})["data"]
    o = tools.run_operation(ct, "leave.open_draft_form", {"draft_id": d["draft_id"]})
    assert o["status"] == "ERROR" and o["error"]["detail_code"] == "NOT_READY_TO_PREFILL" and ct.ui_events == []


def test_CT_model_facing_inputs_equal_C(api, sandbox):
    an = api("nv.an")
    assert openai_runtime.system_prompt(mode="CT") == openai_runtime.system_prompt(mode="C")
    assert openai_runtime.system_prompt(mode="C0") != openai_runtime.system_prompt(mode="C")   # C0 vẫn nối quy tắc văn bản
    assert tools.schemas("CT") == tools.schemas("C")
    c, ct = _ctx(an, "C", "HT-C3"), _ctx(an, "CT", "HT-CT3")
    import json
    mc, mt = (json.loads(openai_runtime.context_message(x, {"screen": "DASHBOARD"})) for x in (c, ct))
    assert mt == mc and mt["mode"] == "C"
    ops = lambda x: [(o["operation_id"], o["agent_executable"], o["reason"])   # noqa: E731
                     for cap in tools.call(x, "discover_capabilities", {"limit": 20})["data"]["capabilities"] for o in cap["operations"]]
    assert ops(ct) == ops(c)


def test_CT_keeps_system_invariants(api, sandbox):
    an, binh = api("nv.an"), api("nv.binh")
    ct = _ctx(an, "CT", "HT-CT4")
    # Không gửi thay người dùng (human_only).
    s = tools.run_operation(ct, "leave.submit", {})
    assert s["status"] == "ERROR" and s["error"]["code"] in ("HUMAN_ONLY", "UNSUPPORTED")
    # Phân quyền theo đối tượng: không mở được bản nháp của người khác.
    other = tools.run_operation(_ctx(binh, "CT", "HT-CT5"), "leave.create_draft", {"fields": PAST})["data"]
    o = tools.run_operation(ct, "leave.open_draft_form", {"draft_id": other["draft_id"]})
    assert o["status"] == "ERROR" and ct.ui_events == []
    # Hồ sơ đã gửi (không còn sửa được) không mở/điền lại được dù ở CT.
    ok = an.new_leave(leave_type="ANNUAL", start_date="2026-10-12", end_date="2026-10-12", reason="việc riêng")
    assert an.submit(ok, key="ct-ok").status_code == 200
    o = tools.run_operation(ct, "leave.open_draft_form", {"draft_id": ok["id"]})
    assert o["status"] == "ERROR" and o["error"]["detail_code"] == "NOT_READY_TO_PREFILL" and ct.ui_events == []


def test_C0_behaviour_unchanged(api, sandbox):
    an = api("nv.an")
    c0 = _ctx(an, "C0", "HT-C0")
    d = tools.run_operation(c0, "leave.create_draft", {"fields": PAST})["data"]
    assert "PAST_LEAVE_DATE" not in _codes(d)   # kiểm tra động tắt
    assert tools.run_operation(c0, "leave.open_draft_form", {"draft_id": d["draft_id"]})["status"] == "SUCCESS"
    bad = tools.run_operation(c0, "leave.create_draft", {"fields": REVERSED})["data"]
    assert bad["readiness"] == "INVALID" and "DATE_RANGE_REVERSED" in _codes(bad)
    o = tools.run_operation(c0, "leave.open_draft_form", {"draft_id": bad["draft_id"]})
    assert o["status"] == "ERROR" and o["error"]["detail_code"] == "NOT_READY_TO_PREFILL"   # mức tĩnh vẫn bị chặn ở C0
