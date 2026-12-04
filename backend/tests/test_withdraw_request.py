"""Hủy yêu cầu đã gửi khi chưa duyệt xong (đơn nghỉ, đề nghị quyền). Người gửi tự bấm; trợ lý chỉ hủy được bản nháp.
Tuyến nghỉ của nv.an: ld.hoa (bước 1) → giamdoc (bước 2)."""
from app import db
from app.agent import tools
from app.services import auth as auth_svc

from .test_access_policy_expert import new_access


def _cur(a, rid):
    return a.get(f"/api/requests/{rid}").json()


def _avail(a):
    return a.get("/api/leave/context").json()["annual_balance_days"]


def _cancel(a, r, reason=None):
    return a.post(f"/api/requests/{r['id']}/cancel", {"expected_version": r["version"], **({"reason": reason} if reason else {})})


def _decide(a, owner, rid, decision="APPROVE", reason=None):
    return a.post(f"/api/approvals/{rid}/decide", {"decision": decision, "expected_version": _cur(owner, rid)["version"],
                                                    **({"reason": reason} if reason else {})})


def _submitted_leave(an, start="2026-10-05", end="2026-10-06"):
    d = an.new_leave(leave_type="ANNUAL", start_date=start, end_date=end, reason="việc gia đình")
    assert an.submit(d, f"k-{start}").json()["ok"]
    return _cur(an, d["id"])


def test_withdraw_before_any_approval_releases_balance(api):
    an, hoa = api("nv.an"), api("ld.hoa")
    before = _avail(an)
    r = _submitted_leave(an)
    assert _avail(an) == before - 2                                     # đang giữ chỗ 2 ngày
    assert r["id"] in [x["id"] for x in hoa.get("/api/approvals").json()]
    c = _cancel(an, r, "đổi kế hoạch")
    assert c.status_code == 200 and c.json()["status"] == "CANCELLED"
    assert _avail(an) == before                                          # trả lại phép đang giữ chỗ
    assert r["id"] not in [x["id"] for x in hoa.get("/api/approvals").json()]
    dec = _decide(hoa, an, r["id"])
    assert dec.status_code == 409 and "đã hủy" in dec.json()["error"]["message"]
    with db.tx() as conn:
        h = db.one(conn, "SELECT note, actor_kind FROM request_history WHERE request_id=%s AND to_status='CANCELLED'", (r["id"],))
        a = db.one(conn, "SELECT decision FROM audit_events WHERE request_id=%s AND state_after='CANCELLED'", (r["id"],))
    assert h["actor_kind"] == "user" and "đổi kế hoạch" in h["note"] and a["decision"] == "WITHDRAWN"


def test_withdraw_after_first_step_approved(api):
    an, hoa = api("nv.an"), api("ld.hoa")
    r = _submitted_leave(an)
    assert _decide(hoa, an, r["id"]).status_code == 200
    cur = _cur(an, r["id"])
    assert cur["status"] == "UNDER_REVIEW" and cur["route_step"] == 2
    assert _cancel(an, cur).json()["status"] == "CANCELLED"
    with db.tx() as conn:
        note = db.one(conn, "SELECT note FROM request_history WHERE request_id=%s AND to_status='CANCELLED'", (r["id"],))["note"]
        appr = db.one(conn, "SELECT count(*) n FROM approvals WHERE request_id=%s AND decision='APPROVE'", (r["id"],))["n"]
    assert "đã duyệt bước 1" in note and appr == 1                       # lịch sử duyệt giữ nguyên


def test_cannot_withdraw_when_fully_approved_or_rejected(api):
    an, hoa, gd = api("nv.an"), api("ld.hoa"), api("giamdoc")
    r = _submitted_leave(an)
    _decide(hoa, an, r["id"])
    _decide(gd, an, r["id"])
    cur = _cur(an, r["id"])
    assert cur["status"] == "APPROVED"
    c = _cancel(an, cur)
    assert c.status_code == 409 and "đã được duyệt xong" in c.json()["error"]["message"] and _cur(an, r["id"])["status"] == "APPROVED"
    r2 = _submitted_leave(an, "2026-10-12", "2026-10-12")
    _decide(hoa, an, r2["id"], "REJECT", "trùng lịch họp")
    assert "từ chối" in _cancel(an, _cur(an, r2["id"])).json()["error"]["message"]


def test_stale_version_and_other_user(api):
    an, hoa, binh = api("nv.an"), api("ld.hoa"), api("nv.binh")
    r = _submitted_leave(an)
    _decide(hoa, an, r["id"])                                            # người duyệt vừa xử lý bước 1
    c = _cancel(an, r)                                                   # người gửi bấm hủy với phiên bản cũ
    assert c.status_code == 409 and c.json()["error"]["code"] == "STALE_VERSION"
    assert _cancel(binh, _cur(an, r["id"])).status_code == 404           # không phải hồ sơ của mình
    assert _cur(an, r["id"])["status"] == "UNDER_REVIEW"


def test_returned_and_access_request(api):
    an, hoa = api("nv.an"), api("ld.hoa")
    r = _submitted_leave(an)
    _decide(hoa, an, r["id"], "RETURN", "bổ sung bàn giao")
    assert _cancel(an, _cur(an, r["id"])).json()["status"] == "CANCELLED"
    q = new_access(an, action="GRANT", system_id="GIT-DEMO", role_id="maintainer", purpose="Duy trì kho dự án", valid_until="2026-12-31")
    assert an.submit(q, "qa").json()["ok"]
    assert _cancel(an, _cur(an, q["id"]), "không cần nữa").json()["status"] == "CANCELLED"


def test_agent_cannot_withdraw_but_guides(api):
    an = api("nv.an")
    r = _submitted_leave(an)
    p = auth_svc.principal_from_token(an.c.cookies.get("tthc_session"))
    ctx = tools.ToolContext(p, "HT-WD", "C", "test", 1)
    res = tools.run_operation(ctx, "requests.cancel_draft", {"draft_id": r["id"], "expected_version": r["version"]})
    assert res["error"]["code"] == "HUMAN_ONLY"
    assert tools.run_operation(ctx, "requests.withdraw")["error"]["code"] == "HUMAN_ONLY"
    c = an.post("/api/chat", {"message": f"Hủy giúp tôi đơn nghỉ {r['code']}", "mode": "C", "ui_context": {"screen": "DASHBOARD"}}).json()
    assert "Hủy yêu cầu" in c["reply"] and "Hồ sơ của tôi" in c["reply"]
    assert _cur(an, r["id"])["status"] == "UNDER_REVIEW"
    # bản nháp: trợ lý vẫn hủy giúp được
    d = an.new_leave(leave_type="ANNUAL", start_date="2026-10-20", end_date="2026-10-20", reason="x")
    c2 = an.post("/api/chat", {"message": f"hủy bản nháp {d['id']}", "mode": "C", "ui_context": {}}).json()
    assert "Đã hủy bản nháp" in c2["reply"] and _cur(an, d["id"])["status"] == "CANCELLED"


def test_withdraw_sick_leave(api):
    an = api("nv.an")
    d = an.post("/api/requests", {"procedure": "leave", "mode": "A", "data": {"leave_type": "SICK", "start_date": "2026-09-30",
                                                                             "end_date": "2026-09-30", "reason": "sốt"}}).json()
    assert an.submit(d, "sk").json()["ok"]
    assert _cancel(an, _cur(an, d["id"])).json()["status"] == "CANCELLED"
