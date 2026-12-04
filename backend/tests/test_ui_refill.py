"""Biểu mẫu đang mở phải được điền lại khi tác tử sửa bản nháp ở lượt sau (lỗi quan sát 01/11/2026 trên bản Docker:
lượt 1 lập nháp thiếu địa điểm/lý do và mở form; lượt 2 người dùng bổ sung, mô hình chỉ gọi update_draft rồi kết thúc lượt
nên form vẫn hiện phiên bản 1). Ca mô phỏng đúng chuỗi lời gọi của mô hình qua 3 công cụ lõi, không dùng runtime mock."""
from app import db
from app.agent import tools
from app.services import auth as auth_svc

FILL = {"reason": "việc cá nhân", "location_id": "LOC-NOI-TINH"}


def _ctx(a, turn, screen, conv="HT-REFILL"):
    p = auth_svc.principal_from_token(a.c.cookies.get("tthc_session"))
    with db.tx() as conn:
        conn.execute("INSERT INTO conversations(id,user_id,mode,runtime) VALUES (%s,%s,'C','test') ON CONFLICT DO NOTHING", (conv, p.id))
    return tools.ToolContext(p, conv, "C", "test", turn, ui_context={"screen": screen})


def _turn1_open_and_ack(an):
    c1 = _ctx(an, 1, "DASHBOARD")
    r = tools.run_operation(c1, "leave.create_draft", {"fields": {"leave_type": "ANNUAL", "start_date": "2026-10-12", "end_date": "2026-10-13"}})
    d = r["data"]
    assert d["readiness"] == "READY_TO_PREFILL" and d["missing_for_submit"]
    o = tools.run_operation(c1, "leave.open_draft_form", {"draft_id": d["draft_id"]})
    assert o["status"] == "SUCCESS" and len(c1.ui_events) == 1
    ack = an.post("/api/ui/ack", {"interaction_id": c1.ui_events[0]["interaction_id"], "status": "FILLED",
                                  "filled_fields": ["leave_type", "start_date", "end_date"], "kept_user_fields": []}).json()
    assert ack["accepted"] is True
    return d


def _update(c2, d):
    fields = {k: v for k, v in FILL.items() if k in d["missing_for_submit"]}
    return tools.run_operation(c2, "leave.update_draft", {"draft_id": d["draft_id"], "expected_version": 1, "fields": fields})


def test_update_of_open_draft_refills_form_without_model_calling_open(api):
    an = api("nv.an")
    d = _turn1_open_and_ack(an)
    c2 = _ctx(an, 2, "LEAVE_REGISTRATION")
    u = _update(c2, d)
    assert u["status"] == "SUCCESS" and u["data"]["readiness"] == "READY_TO_SUBMIT"
    assert len(c2.ui_events) == 1, "máy chủ phải tự gửi lệnh điền lại"
    ev = c2.ui_events[0]
    assert ev["type"] == "OPEN_LEAVE_DRAFT" and ev["draft_id"] == d["draft_id"] and ev["draft_version"] == 2
    assert u["meta"]["ui_refill"]["interaction_id"] == ev["interaction_id"]
    with db.tx() as conn:
        rows = db.all_(conn, "SELECT seq, draft_version FROM ui_commands WHERE conversation_id='HT-REFILL' ORDER BY seq")
    assert [(x["seq"], x["draft_version"]) for x in rows] == [(1, 1), (2, 2)]
    # Mô hình vẫn gọi mở biểu mẫu sau đó: lệnh mới thay lệnh cũ (seq lớn nhất được áp dụng), không lỗi.
    assert tools.run_operation(c2, "leave.open_draft_form", {"draft_id": d["draft_id"]})["status"] == "SUCCESS"


def test_no_refill_when_user_left_the_form(api):
    an = api("nv.an")
    d = _turn1_open_and_ack(an)
    c2 = _ctx(an, 2, "MY_REQUESTS")
    u = _update(c2, d)
    assert u["status"] == "SUCCESS" and c2.ui_events == [] and "ui_refill" not in (u.get("meta") or {})


def test_no_refill_when_draft_was_never_opened(api):
    an = api("nv.an")
    c1 = _ctx(an, 1, "LEAVE_REGISTRATION")
    d = tools.run_operation(c1, "leave.create_draft", {"fields": {"leave_type": "ANNUAL", "start_date": "2026-10-12", "end_date": "2026-10-13"}})["data"]
    u = _update(_ctx(an, 2, "LEAVE_REGISTRATION"), d)
    assert u["status"] == "SUCCESS" and "ui_refill" not in (u.get("meta") or {})


def test_no_refill_in_read_only_mode_B(api):
    an = api("nv.an")
    d = _turn1_open_and_ack(an)
    p = auth_svc.principal_from_token(an.c.cookies.get("tthc_session"))
    cb = tools.ToolContext(p, "HT-REFILL", "B", "test", 2, ui_context={"screen": "LEAVE_REGISTRATION"})
    u = _update(cb, d)
    assert u["status"] != "SUCCESS" and cb.ui_events == []
