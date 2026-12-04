"""Kiểm thử theo đặc tả logic nghiệp vụ (ca T01–T58).
Đồng hồ nghiệp vụ cố định 01/10/2026 09:00 +07 (chỉ APP_ENV=test). Mọi dữ liệu là fixture giả lập.
Tên hàm gắn mã ca kiểm thử để truy vết."""
import datetime as dt
import json
import pathlib
import threading

import pytest

from app import clock, config, db
from app.agent import tools
from app.domain import context as vctx, leave_gate, rules_engine, work_calendar
from app.domain.rules_engine import RuleSchemaError, evaluate
from app.services import audit
from app.services.auth import Principal

from .conftest import set_clock
from .test_agent_mock import chat

ROOT = pathlib.Path(__file__).resolve().parents[2]


def _codes(req):
    return {i["code"] for i in req["last_validation"]["issues"]}


def _issue(req, code):
    return next(i for i in req["last_validation"]["issues"] if i["code"] == code)


def _q(sql, args=()):
    with db.tx() as conn:
        return db.all_(conn, sql, args)


def _balance(uid, year=2026):
    return float(_q("SELECT coalesce(sum(days),0) s FROM leave_ledger WHERE user_id=%s AND leave_year=%s", (uid, year))[0]["s"])


def _leave(a, **data):
    return a.post("/api/requests", {"procedure": "leave", "data": data, "mode": "A"})


def _access(a, **data):
    r = a.post("/api/requests", {"procedure": "access", "data": data, "mode": "A"})
    assert r.status_code == 200, r.text
    return r.json()


def _cur(a, rid):
    return a.get(f"/api/requests/{rid}").json()


def _decide(a, owner_api, rid, decision="APPROVE", reason=None):
    return a.post(f"/api/approvals/{rid}/decide", {"decision": decision, "reason": reason,
                                                   "expected_version": _cur(owner_api, rid)["version"]})


def _principal(uid):
    with db.tx() as conn:
        u = db.one(conn, "SELECT * FROM users WHERE id=%s", (uid,))
    return Principal(id=u["id"], username=u["username"], full_name=u["full_name"], unit_id=u["unit_id"],
                     roles=tuple(u["roles"]), clearance=u["clearance"], session_id="test")


def _n_drafts(uid="u_nv01"):
    return _q("SELECT count(*) n FROM requests WHERE owner_id=%s", (uid,))[0]["n"]


# ============================ TIME / DATA ============================

def test_T01_past_single_day_blocked_form_and_submit(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-09-30", end_date="2026-09-30", reason="Việc gia đình")
    v = r["last_validation"]
    assert v["readiness"] == "INVALID" and r["status"] == "DRAFT" and r["validated_version"] is None
    i = _issue(r, "PAST_LEAVE_DATE")
    assert i["field"] == "start_date" and i["level"] == "INVALID"
    assert i["sources"][0]["rule_id"] == "DEMO-LEAVE-TIME-001" and i["sources"][0]["kind"] == "demo_assumption"
    assert "30/09/2026" in i["message"] and "01/10/2026" in i["message"] and "hồi tố" in i["message"]
    c = v["computed"]
    assert c["business_date"] == "2026-10-01" and c["timezone"] == "Asia/Ho_Chi_Minh"
    assert c["temporal_classification"] == "PAST" and c["validation_phase"] == "NEW_SUBMISSION"
    s = an.submit(r)
    assert s.status_code == 409 and s.json()["error"]["code"] == "CONFIRMATION_REQUIRED"
    assert _q("SELECT count(*) n FROM leave_ledger WHERE request_id=%s", (r["id"],))[0]["n"] == 0
    assert _q("SELECT count(*) n FROM submit_confirmations WHERE request_id=%s", (r["id"],))[0]["n"] == 0
    assert _balance("u_nv01") == 5


def test_T01_patch_existing_draft_to_past_is_blocked(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert r["status"] == "VALIDATED"
    r = an.patch(f"/api/requests/{r['id']}", {"expected_version": r["version"], "data": {"start_date": "2026-09-30", "end_date": "2026-09-30"}}).json()
    assert r["status"] == "DRAFT" and "PAST_LEAVE_DATE" in _codes(r)


def test_T02_range_starting_in_past_blocked(api):
    r = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-09-30", end_date="2026-10-02", reason="x")
    assert r["last_validation"]["readiness"] == "INVALID" and "PAST_LEAVE_DATE" in _codes(r)


def test_T03_same_day_is_valid(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-01", end_date="2026-10-01", reason="x")
    v = r["last_validation"]
    assert v["readiness"] == "READY_TO_SUBMIT" and r["status"] == "VALIDATED"
    assert v["computed"]["temporal_classification"] == "TODAY" and v["computed"]["working_days"] == 1
    assert an.submit(r).json()["ok"]


def test_T04_future_single_day(api):
    r = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert r["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    assert r["last_validation"]["computed"]["working_days"] == 1
    assert r["last_validation"]["computed"]["temporal_classification"] == "FUTURE"


def test_T05_reversed_range_form_api_chat(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-06", end_date="2026-10-05", reason="x")
    assert "DATE_RANGE_REVERSED" in _codes(r) and r["last_validation"]["readiness"] == "INVALID"
    n = _n_drafts()
    c = chat(an, "Đăng ký nghỉ phép từ 06/10/2026 đến 05/10/2026")
    assert c["ui_events"] == [] and "không tự đảo" in c["reply"] and _n_drafts() == n


@pytest.mark.parametrize("bad", ["2026-09-31", "2026-02-29", "30/09/2026", "2026-9-30", "2026-10-05T00:00"])
def test_T06_nonexistent_or_malformed_date_422(api, bad):
    r = _leave(api("nv.an"), leave_type="ANNUAL", start_date=bad, end_date="2026-10-06")
    assert r.status_code == 422
    e = r.json()["error"]
    assert e["code"] == "INVALID_INPUT" and e["field"] == "start_date" and e["reason"] == "INVALID_DATE"


def test_T06_chat_nonexistent_date(api):
    c = chat(api("nv.an"), "Đăng ký nghỉ phép từ 31/09/2026 đến 02/10/2026")
    assert c["ui_events"] == [] and "không phải ngày hợp lệ" in c["reply"] and _n_drafts() == 0


def test_T07_one_endpoint_missing_year_not_collapsed(api):
    c = chat(api("nv.an"), "Đăng ký nghỉ phép từ 05/10/2026 đến 06/10")
    assert c["ui_events"] == [] and "chưa có năm" in c["reply"] and _n_drafts() == 0


def test_T08_one_good_one_bad_endpoint(api):
    c = chat(api("nv.an"), "Đăng ký nghỉ phép từ 05/10/2026 đến 32/10/2026")
    assert c["ui_events"] == [] and "32/10/2026" in c["reply"] and _n_drafts() == 0


def test_T09_tomorrow_resolved_by_server_clock(api):
    an = api("nv.an")
    c = chat(an, "Đăng ký nghỉ phép ngày mai")
    assert "02/10/2026" in c["reply"]
    d = _cur(an, c["ui_events"][0]["draft_id"])
    assert d["data"]["start_date"] == d["data"]["end_date"] == "2026-10-02"


def test_T10_relative_weekday_asks(api):
    c = chat(api("nv.an"), "Đăng ký nghỉ phép thứ Sáu tuần sau")
    assert c["ui_events"] == [] and "dd/mm/yyyy" in c["reply"] and _n_drafts() == 0


def test_T11_change_only_end_date(api):
    an = api("nv.an")
    c = chat(an, "Đăng ký nghỉ phép từ 05/10/2026 đến 06/10/2026")
    did = c["ui_events"][0]["draft_id"]
    chat(an, "Đổi ngày kết thúc sang 07/10/2026", c["conversation_id"])
    d = _cur(an, did)
    assert d["data"]["start_date"] == "2026-10-05" and d["data"]["end_date"] == "2026-10-07" and _n_drafts() == 1


def test_T12_two_disjoint_ranges_ask_to_split(api):
    c = chat(api("nv.an"), "Đăng ký nghỉ phép 05/10/2026 đến 06/10/2026 và 12/10/2026 đến 13/10/2026")
    assert c["ui_events"] == [] and "khoảng" in c["reply"] and _n_drafts() == 0


def test_T13_validated_before_midnight_submitted_after(api):
    an = api("nv.an")
    set_clock("2026-10-01T23:59:00+07:00")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-01", end_date="2026-10-01", reason="x")
    assert r["status"] == "VALIDATED"
    set_clock("2026-10-02T00:01:00+07:00")
    s = an.submit(r, "mid-1")
    assert s.status_code == 409
    e = s.json()["error"]
    assert e["code"] == "STALE_VALIDATION" and "PAST_LEAVE_DATE" in e["issue_codes"] and "không giữ chỗ" in e["message"]
    d = _cur(an, r["id"])
    assert d["status"] == "DRAFT" and d["code"] is None
    assert _q("SELECT count(*) n FROM leave_ledger WHERE request_id=%s", (r["id"],))[0]["n"] == 0
    assert _q("SELECT count(*) n FROM idempotency_keys WHERE key='mid-1'")[0]["n"] == 0


def test_T13_future_date_still_submittable_after_midnight(api):
    an = api("nv.an")
    set_clock("2026-10-01T23:59:00+07:00")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    set_clock("2026-10-02T00:01:00+07:00")
    s = an.submit(r).json()
    assert s["ok"] and s["business_date"] == "2026-10-02" and s["submitted_at"].startswith("2026-10-02T00:01")


def test_T14_utc_server_date_vs_vietnam_business_date(api):
    set_clock("2026-09-30T18:30:00+00:00")  # = 01/10/2026 01:30 giờ Việt Nam
    assert clock.today() == dt.date(2026, 10, 1)
    an = api("nv.an")
    assert "PAST_LEAVE_DATE" in _codes(an.new_leave(leave_type="ANNUAL", start_date="2026-09-30", end_date="2026-09-30", reason="x"))
    assert an.new_leave(leave_type="ANNUAL", start_date="2026-10-01", end_date="2026-10-01", reason="x")["status"] == "VALIDATED"
    assert vctx.local_date("2026-09-30T18:30:00+00:00") == dt.date(2026, 10, 1)


def test_T15_demo_env_ignores_fixed_clock(api, monkeypatch):
    set_clock("2020-01-01T09:00:00+07:00")
    monkeypatch.setattr(config, "settings", config.Settings(app_env="demo"))
    real = dt.datetime.now(clock.TZ).date()
    assert clock.today() == real  # demo không dùng app_clock.fixed_at
    monkeypatch.setattr(config, "settings", config.Settings(app_env="test"))
    assert clock.today() == dt.date(2020, 1, 1)


def test_T16_on_time_request_approved_next_day(api):
    an, hoa = api("nv.an"), api("ld.hoa")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-01", end_date="2026-10-01", reason="x")
    assert an.submit(r).json()["ok"]
    set_clock("2026-10-02T09:00:00+07:00")
    d = an.approve_all(api, an, r["id"])  # hai cấp (v5), cả hai đều căn cứ ngày gửi
    assert d.status_code == 200 and d.json()["status"] == "APPROVED"


def test_T16_gate_approval_phase_uses_submitted_date():
    with db.tx() as conn:
        owner = db.one(conn, "SELECT id, unit_id, full_name FROM users WHERE id='u_nv01'")
        data = {"leave_type": "ANNUAL", "start_date": "2026-10-01", "end_date": "2026-10-01", "reason": "x"}
        ok_ctx = vctx.make(conn, vctx.APPROVAL, submitted_at="2026-10-01T08:00:00+07:00",
                           decision_at=dt.datetime(2026, 10, 5, 9, tzinfo=clock.TZ))
        assert "SUBMITTED_AFTER_START" not in {i.code for i in leave_gate.validate_leave(conn, owner, data, ok_ctx).issues}
        late = vctx.make(conn, vctx.APPROVAL, submitted_at="2026-10-02T08:00:00+07:00",
                         decision_at=dt.datetime(2026, 10, 5, 9, tzinfo=clock.TZ))
        assert "SUBMITTED_AFTER_START" in {i.code for i in leave_gate.validate_leave(conn, owner, data, late).issues}


def test_T17_retroactive_request_via_chat_not_supported(api):
    c = chat(api("nv.an"), "Lập bổ sung đơn nghỉ phép hôm qua")
    assert c["ui_events"] == [] and "hồi tố" in c["reply"] and "30/09/2026" in c["reply"] and _n_drafts() == 0


def test_T18_cross_year_needs_review_no_reserve(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-12-31", end_date="2027-01-02", reason="x")
    assert r["last_validation"]["readiness"] == "NEEDS_REVIEW" and r["status"] == "DRAFT"
    assert an.submit(r).status_code == 409


# ============================ CAL / BAL ============================

def test_T19_saturday_40h_vs_48h(api):
    a40 = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-10-03", end_date="2026-10-03", reason="x")
    a48 = api("nv.dung").new_leave(leave_type="ANNUAL", start_date="2026-10-03", end_date="2026-10-03", reason="x")
    assert a40["last_validation"]["computed"]["working_days"] == 0 and "NO_WORKING_DAYS" in _codes(a40) and a40["status"] == "DRAFT"
    assert a48["last_validation"]["computed"]["working_days"] == 1 and a48["status"] == "VALIDATED"


def test_T20_working_swap_saturday_counts(api):
    with db.tx() as conn:
        conn.execute("INSERT INTO holidays(year,day,kind,name) VALUES (2026,'2026-10-10','WORKING_SWAP','Làm bù (fixture test)')")
    r = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-10-10", end_date="2026-10-10", reason="x")
    assert r["last_validation"]["computed"]["working_days"] == 1


def test_T21_shift_roster_complete_and_missing(api):
    cu = api("nv.cuong")
    ok = cu.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    assert ok["last_validation"]["computed"]["day_count"]["complete"] is True
    miss = cu.new_leave(leave_type="ANNUAL", start_date="2026-10-20", end_date="2026-10-21", reason="x")
    assert miss["last_validation"]["readiness"] == "NEEDS_REVIEW"
    assert miss["last_validation"]["computed"]["day_count"]["complete"] is False


def test_T22_unapproved_calendar_not_applied(api):
    with db.tx() as conn:
        conn.execute("UPDATE holiday_calendars SET status='draft' WHERE year=2026")
    r = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert "MISSING_HOLIDAY_CALENDAR" in _codes(r) and r["last_validation"]["readiness"] == "NEEDS_REVIEW"


def test_T22_holiday_excluded_count_direct():
    """T57: kiểm thử lịch tháng 9 trực tiếp hàm đếm (đồng hồ tháng 10 không ảnh hưởng)."""
    with db.tx() as conn:
        rs = leave_gate.rulesets.active_rule_sets(conn)[0]
        c = work_calendar.count_days(conn, "u_nv01", dt.date(2026, 8, 31), dt.date(2026, 9, 2),
                                     rs.by_kind("work_calendar"), rs.by_kind("holiday_exclusion"))
    assert c.working_days == 1 and c.complete and {e["date"] for e in c.excluded} == {"2026-09-01", "2026-09-02"}


def test_T23_balance_equal_exceed_and_no_ledger(api):
    an = api("nv.an")
    eq = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-09", reason="x")
    assert eq["status"] == "VALIDATED" and eq["last_validation"]["computed"]["balance_after"] == 0
    over = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-12", reason="x")
    assert _issue(over, "INSUFFICIENT_BALANCE")["level"] == "INVALID"
    with db.tx() as conn:
        conn.execute("DELETE FROM leave_allocations WHERE bucket_id IN (SELECT id FROM leave_buckets WHERE user_id='u_nv04')")
        conn.execute("DELETE FROM leave_buckets WHERE user_id='u_nv04'")
        conn.execute("DELETE FROM leave_ledger_mapping WHERE ledger_id IN (SELECT id FROM leave_ledger WHERE user_id='u_nv04')")
        conn.execute("DELETE FROM leave_ledger WHERE user_id='u_nv04'")
    nl = api("nv.dung").new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert "NO_LEAVE_LEDGER" in _codes(nl) and nl["last_validation"]["readiness"] == "NEEDS_REVIEW"


def _parallel_submit(pairs):
    out = []

    def go(a, r, key):
        out.append(a.submit(r, key).status_code)
    ts = [threading.Thread(target=go, args=p) for p in pairs]
    [t.start() for t in ts]
    [t.join() for t in ts]
    return sorted(out)


def test_T24_concurrent_balance_competition(api):
    b1, b2 = api("nv.binh"), api("nv.binh")  # còn 1 ngày
    r1 = b1.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    r2 = b1.new_leave(leave_type="ANNUAL", start_date="2026-10-07", end_date="2026-10-07", reason="x")
    assert r1["status"] == r2["status"] == "VALIDATED"
    assert _parallel_submit([(b1, r1, "a"), (b2, r2, "b")]) == [200, 409]
    assert _balance("u_nv02") == 0


def test_T25_concurrent_overlapping_submit(api):
    a1, a2 = api("nv.an"), api("nv.an")
    r1 = a1.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    r2 = a1.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="y")
    assert _parallel_submit([(a1, r1, "a"), (a2, r2, "b")]) == [200, 409]
    assert _q("SELECT count(*) n FROM requests WHERE status='UNDER_REVIEW'")[0]["n"] == 1


def test_T26_approve_with_own_reservation(api):
    an, hoa = api("nv.an"), api("ld.hoa")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-09", reason="x")  # 5 = toàn bộ số dư
    assert an.submit(r).json()["ok"] and _balance("u_nv01") == 0
    d = an.approve_all(api, an, r["id"])
    assert d.status_code == 200 and d.json()["status"] == "APPROVED"
    rows = _q("SELECT entry_type, days FROM leave_ledger WHERE request_id=%s ORDER BY id", (r["id"],))
    assert [(x["entry_type"], float(x["days"])) for x in rows] == [("RESERVE", -5), ("RELEASE", 5), ("USE", -5)]
    assert _balance("u_nv01") == 0


def test_T26_approval_blocked_when_other_reservation_consumes_balance(api):
    """Duyệt vẫn tính giữ chỗ của hồ sơ KHÁC (chỉ loại phần của chính mình)."""
    an, hoa = api("nv.an"), api("ld.hoa")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    an.submit(r)
    with db.tx() as conn:  # HR giảm định mức đã công nhận sau khi gửi (fixture): 13 → 9, đã dùng 8 → còn 1 < 2
        conn.execute("UPDATE leave_buckets SET granted_days=9 WHERE user_id='u_nv01' AND source_type='CURRENT_YEAR'")
    d = _decide(hoa, an, r["id"])
    assert d.status_code == 409 and d.json()["error"]["code"] == "APPROVAL_PRECHECK_FAILED"
    assert "INSUFFICIENT_BALANCE" in {i["code"] for i in d.json()["error"]["issues"]}
    assert _q("SELECT count(*) n FROM approvals WHERE request_id=%s", (r["id"],))[0]["n"] == 0
    assert _q("SELECT count(*) n FROM audit_events WHERE request_id=%s AND event_type='APPROVAL_BLOCKED'", (r["id"],))[0]["n"] == 1
    # Trả lại vẫn luôn được phép
    assert _decide(hoa, an, r["id"], "RETURN", "Số dư đã đổi").json()["status"] == "RETURNED"


def test_T27_return_resubmit_cycles(api):
    an, hoa = api("nv.an"), api("ld.hoa")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    code = an.submit(r).json()["code"]
    assert _decide(hoa, an, r["id"], "RETURN", "bổ sung").json()["status"] == "RETURNED" and _balance("u_nv01") == 5
    assert _decide(hoa, an, r["id"], "RETURN", "lặp").status_code == 409  # không trả lại lần hai, không cộng phép lặp
    v = an.post(f"/api/requests/{r['id']}/validate").json()
    assert v["status"] == "VALIDATED" and v["last_validation"]["computed"]["validation_phase"] == "RESUBMISSION"
    s = an.submit(v, "k2").json()
    assert s["ok"] and s["code"] == code and _balance("u_nv01") == 3
    assert an.approve_all(api, an, r["id"]).json()["status"] == "APPROVED"
    ap = _q("SELECT cycle, step, decision FROM approvals WHERE request_id=%s ORDER BY id", (r["id"],))
    assert [(x["cycle"], x["step"], x["decision"]) for x in ap] == [(1, 1, "RETURN"), (2, 1, "APPROVE"), (2, 2, "APPROVE")]
    led = _q("SELECT cycle, entry_type FROM leave_ledger WHERE request_id=%s ORDER BY id", (r["id"],))
    assert [(x["cycle"], x["entry_type"]) for x in led] == [(1, "RESERVE"), (1, "RELEASE"), (2, "RESERVE"), (2, "RELEASE"), (2, "USE")]
    assert _balance("u_nv01") == 3


def test_T28_personal_paid_entitlement(api):
    an = api("nv.an")
    ok = an.new_leave(leave_type="PERSONAL_PAID", personal_event="SELF_MARRIAGE", start_date="2026-10-05", end_date="2026-10-07", reason="x")
    assert ok["status"] == "VALIDATED" and ok["last_validation"]["computed"]["deduct_annual_balance"] is False
    over = an.new_leave(leave_type="PERSONAL_PAID", personal_event="SELF_MARRIAGE", start_date="2026-10-05", end_date="2026-10-09", reason="x")
    assert "PERSONAL_EXCEEDS_ENTITLEMENT" in _codes(over) and over["data"]["leave_type"] == "PERSONAL_PAID"
    an.submit(ok)
    assert _balance("u_nv01") == 5


def test_T29_personal_day_unit_ambiguous(api):
    r = api("nv.an").new_leave(leave_type="PERSONAL_PAID", personal_event="SELF_MARRIAGE", start_date="2026-10-02", end_date="2026-10-05", reason="x")
    assert "PERSONAL_DAY_UNIT_AMBIGUOUS" in _codes(r) and r["last_validation"]["readiness"] == "NEEDS_REVIEW"


def test_T30_unpaid_requires_agreement(api):
    r = api("nv.an").new_leave(leave_type="UNPAID", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert "UNPAID_REQUIRES_AGREEMENT" in _codes(r) and r["status"] == "DRAFT"
    assert "liên hệ chuyên viên" in _issue(r, "UNPAID_REQUIRES_AGREEMENT")["message"]


def test_T31_type_switch_clears_dependent_field(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="PERSONAL_PAID", personal_event="SELF_MARRIAGE", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    r = an.patch(f"/api/requests/{r['id']}", {"expected_version": r["version"], "data": {"leave_type": "ANNUAL"}}).json()
    assert r["data"]["personal_event"] is None and r["last_validation"]["computed"]["balance_after"] == 3
    r = an.patch(f"/api/requests/{r['id']}", {"expected_version": r["version"], "data": {"leave_type": "PERSONAL_PAID"}}).json()
    assert "MISSING_PERSONAL_EVENT" in _codes(r)


def test_T32_handover_rule_scoped_to_annual(api):
    an, cg = api("nv.an"), api("cg.lan")
    assert cg.post("/api/expert/rulesets/APP_CONFIG_DEMO@v6/activate", {"note": "T32"}).json()["status"] == "active"
    p = an.new_leave(leave_type="PERSONAL_PAID", personal_event="SELF_MARRIAGE", start_date="2026-10-05", end_date="2026-10-07", reason="x")
    assert "handover_note" not in p["last_validation"]["missing_for_submit"] and p["status"] == "VALIDATED"
    a = an.new_leave(leave_type="ANNUAL", start_date="2026-10-12", end_date="2026-10-14", reason="x")
    assert "handover_note" in a["last_validation"]["missing_for_submit"]
    assert any(s["rule_id"] == "DEMO-LEAVE-SUBMIT-001" for s in _issue(a, "MISSING_SUBMIT_FIELD")["sources"])


# ============================ ACCESS ============================

def test_T33_past_valid_until_without_max_days(api):
    r = _access(api("nv.binh"), action="GRANT", system_id="QLVB-DEMO", role_id="viewer", purpose="Tra cứu", valid_until="2026-09-30")
    assert "VALID_UNTIL_PAST" in _codes(r) and r["last_validation"]["readiness"] == "INVALID"


def test_T34_invalid_and_missing_valid_until(api):
    b = api("nv.binh")
    for role, sys_id in (("viewer", "QLVB-DEMO"), ("user", "VPN-DEMO")):
        r = b.post("/api/requests", {"procedure": "access", "data": {"action": "GRANT", "system_id": sys_id, "role_id": role,
                                                                     "purpose": "x", "valid_until": "2026-13-01"}})
        assert r.status_code == 422 and r.json()["error"]["field"] == "valid_until"
    vpn = _access(b, action="GRANT", system_id="VPN-DEMO", role_id="user", purpose="Làm từ xa")
    assert "MISSING_VALID_UNTIL" in _codes(vpn) and "valid_until" in vpn["last_validation"]["missing_for_submit"]
    viewer = _access(b, action="GRANT", system_id="QLVB-DEMO", role_id="viewer", purpose="Tra cứu")
    assert "MISSING_VALID_UNTIL" not in _codes(viewer) and viewer["status"] == "VALIDATED"


def test_T35_max_days_boundary_inclusive(api):
    b = api("nv.binh")
    edge = _access(b, action="GRANT", system_id="VPN-DEMO", role_id="user", purpose="x", valid_until="2027-03-30")  # +180
    assert edge["status"] == "VALIDATED"
    b.post(f"/api/requests/{edge['id']}/cancel", {"expected_version": edge["version"]})
    over = _access(b, action="GRANT", system_id="VPN-DEMO", role_id="user", purpose="x", valid_until="2027-03-31")  # +181
    assert "VALID_UNTIL_OUT_OF_RANGE" in _codes(over)


def test_T36_expired_active_grant_not_current(api):
    with db.tx() as conn:
        conn.execute("UPDATE simulated_grants SET valid_until='2026-09-30' WHERE user_id='u_nv01' AND system_id='VPN-DEMO'")
    an = api("nv.an")
    g = _access(an, action="GRANT", system_id="VPN-DEMO", role_id="user", purpose="Gia hạn", valid_until="2026-12-31")
    assert "ALREADY_GRANTED" not in _codes(g) and g["status"] == "VALIDATED"
    assert g["last_validation"]["computed"]["expired_active_records"] == ["user"]
    an.post(f"/api/requests/{g['id']}/cancel", {"expected_version": g["version"]})
    rv = _access(an, action="REVOKE", system_id="VPN-DEMO", from_role_id="user")
    assert "NOTHING_TO_REVOKE" in _codes(rv) and "hết hạn" in _issue(rv, "NOTHING_TO_REVOKE")["message"]


def test_T37_change_errors(api):
    an = api("nv.an")
    assert "MISSING_CURRENT_ROLE" in _codes(_access(an, action="CHANGE", system_id="GIT-DEMO", role_id="maintainer", purpose="x"))
    assert "CHANGE_SAME_ROLE" in _codes(_access(an, action="CHANGE", system_id="GIT-DEMO", from_role_id="developer",
                                                role_id="developer", purpose="x"))
    with db.tx() as conn:
        conn.execute("INSERT INTO simulated_grants(user_id,system_id,role_id,status,source,valid_until) VALUES ('u_nv01','GIT-DEMO','maintainer','ACTIVE','seed','2026-12-31')")
    assert "TARGET_ALREADY_GRANTED" in _codes(_access(an, action="CHANGE", system_id="GIT-DEMO", from_role_id="developer",
                                                      role_id="maintainer", purpose="x", valid_until="2026-12-31"))
    assert "UNKNOWN_ROLE" in _codes(_access(an, action="CHANGE", system_id="GIT-DEMO", from_role_id="ghost",
                                            role_id="maintainer", purpose="x", valid_until="2026-12-31"))


def test_T38_revoke_not_held(api):
    r = _access(api("nv.an"), action="REVOKE", system_id="QLVB-DEMO", from_role_id="viewer")
    assert "NOTHING_TO_REVOKE" in _codes(r)


def test_T38_revoke_purpose_optional(api):
    r = _access(api("nv.an"), action="REVOKE", system_id="GIT-DEMO", from_role_id="developer")
    assert r["status"] == "VALIDATED" and "purpose" not in r["last_validation"]["missing_for_submit"]


def test_T39_role_of_other_system(api):
    r = _access(api("nv.an"), action="GRANT", system_id="GIT-DEMO", role_id="user", purpose="x", valid_until="2026-12-31")
    assert "UNKNOWN_ROLE" in _codes(r)


def test_T40_outside_unit_no_leak(api):
    an = api("nv.an")
    a = _access(an, action="GRANT", system_id="QLVB-DEMO", role_id="viewer", beneficiary_id="u_nv03", purpose="x")
    b = _access(an, action="GRANT", system_id="QLVB-DEMO", role_id="viewer", beneficiary_id="u_khongco", purpose="x")
    assert _issue(a, "REQUESTER_NOT_ALLOWED")["message"] == _issue(b, "REQUESTER_NOT_ALLOWED")["message"]
    assert "beneficiary_name" not in a["last_validation"]["computed"]


def test_T41_missing_manager_route_incomplete(api):
    with db.tx() as conn:
        conn.execute("UPDATE units SET manager_id=NULL WHERE id IN ('U-PTPM','U-ROOT')")
    r = _access(api("nv.an"), action="GRANT", system_id="GIT-DEMO", role_id="maintainer", purpose="x", valid_until="2026-12-31")
    assert "ROUTE_UNRESOLVED" in _codes(r) and r["status"] == "DRAFT"


def test_T42_system_owner_self_in_route(api):
    r = _access(api("ht.owner"), action="GRANT", system_id="GIT-DEMO", role_id="admin", purpose="Vận hành", valid_until="2026-12-01")
    assert "ROUTE_SELF_APPROVAL" in _codes(r) and r["last_validation"]["readiness"] == "NEEDS_REVIEW"
    m = api("ld.hoa").new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert m["last_validation"]["computed"]["approver_id"] == "u_gd01"


def test_T43_org_cycle_controlled(api):
    with db.tx() as conn:
        conn.execute("UPDATE units SET manager_id=NULL WHERE id IN ('U-PTPM','U-ROOT')")
        conn.execute("UPDATE units SET parent_id='U-PTPM' WHERE id='U-ROOT'")
    # Tuyến nghỉ (v5) lấy theo vị trí duyệt; tuyến đề nghị quyền vẫn dò cây đơn vị → kiểm tra vòng lặp ở đó.
    r = _access(api("nv.an"), action="GRANT", system_id="QLVB-DEMO", role_id="viewer", purpose="x")
    assert "ORG_CYCLE" in _codes(r) and r["last_validation"]["readiness"] == "NEEDS_REVIEW"


def test_T44_wrong_step_role_version(api):
    an, hoa, owner, binh = api("nv.an"), api("ld.hoa"), api("ht.owner"), api("nv.binh")
    r = _access(an, action="GRANT", system_id="GIT-DEMO", role_id="maintainer", purpose="x", valid_until="2026-12-31")
    an.submit(r)
    v = _cur(an, r["id"])["version"]
    assert owner.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": v}).status_code == 403
    assert binh.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": v}).status_code in (403, 404)
    assert hoa.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": v - 1}).status_code == 409
    assert hoa.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": "x"}).status_code == 422
    assert hoa.post(f"/api/approvals/{r['id']}/decide", {"decision": "OK", "expected_version": v}).status_code == 422
    assert _q("SELECT count(*) n FROM approvals WHERE request_id=%s", (r["id"],))[0]["n"] == 0


def _approved_access(api, **data):
    b, ld, sim = api("nv.binh"), api("ld.hoa"), api("sim.provision")
    r = _access(b, **data)
    assert r["status"] == "VALIDATED", r["last_validation"]["issues"]
    b.submit(r)
    for _ in r["last_validation"]["computed"]["route"]:
        step = _cur(b, r["id"])
        appr = {"u_ld01": ld, "u_ht01": api("ht.owner"), "u_at01": api("cv.attt")}[step["route"][step["route_step"] - 1]["approver_id"]]
        assert _decide(appr, b, r["id"]).status_code == 200
    assert _cur(b, r["id"])["status"] == "APPROVED"
    return r, sim


def test_T45_expired_before_apply(api):
    r, sim = _approved_access(api, action="GRANT", system_id="VPN-DEMO", role_id="user", purpose="x", valid_until="2026-10-05")
    set_clock("2026-10-06T09:00:00+07:00")
    a = sim.post(f"/api/provisioning/{r['id']}/apply")
    assert a.status_code == 409 and a.json()["error"]["code"] == "APPLY_PRECHECK_FAILED"
    assert "VALID_UNTIL_PAST" in {x["code"] for x in a.json()["error"]["problems"]}
    assert _q("SELECT count(*) n FROM simulated_grants WHERE user_id='u_nv02' AND system_id='VPN-DEMO'")[0]["n"] == 0
    assert _q("SELECT count(*) n FROM audit_events WHERE request_id=%s AND event_type='APPLY_BLOCKED'", (r["id"],))[0]["n"] == 1


def test_T46_grant_and_catalog_changed_between_approve_and_apply(api):
    r, sim = _approved_access(api, action="GRANT", system_id="QLVB-DEMO", role_id="viewer", purpose="x")
    with db.tx() as conn:
        conn.execute("INSERT INTO simulated_grants(user_id,system_id,role_id,status,source) VALUES ('u_nv02','QLVB-DEMO','viewer','ACTIVE','manual')")
        conn.execute("UPDATE access_roles SET allowed_units=ARRAY['U-TH'] WHERE system_id='QLVB-DEMO' AND id='viewer'")
    a = sim.post(f"/api/provisioning/{r['id']}/apply")
    assert a.status_code == 409 and {"TARGET_ALREADY_GRANTED", "ROLE_OUT_OF_SCOPE"} <= {x["code"] for x in a.json()["error"]["problems"]}
    assert _q("SELECT source FROM simulated_grants WHERE user_id='u_nv02' AND system_id='QLVB-DEMO'")[0]["source"] == "manual"


def test_T47_apply_twice_and_pending_conflict(api):
    r, sim = _approved_access(api, action="GRANT", system_id="QLVB-DEMO", role_id="viewer", purpose="x")
    dup = _access(api("nv.binh"), action="GRANT", system_id="QLVB-DEMO", role_id="viewer", purpose="y")
    assert "PENDING_ACCESS_REQUEST" in _codes(dup)
    out = []
    ts = [threading.Thread(target=lambda: out.append(sim.post(f"/api/provisioning/{r['id']}/apply").status_code)) for _ in range(2)]
    [t.start() for t in ts]
    [t.join() for t in ts]
    assert sorted(out) == [200, 409]
    assert _q("SELECT count(*) n FROM request_history WHERE request_id=%s AND to_status='APPLIED_SIMULATED'", (r["id"],))[0]["n"] == 1


# ============================ TX / STATE ============================

def test_T48_idempotency_variants(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    s1 = an.submit(r, "same").json()
    s2 = an.submit(r, "same").json()
    assert s2["replayed"] and s2["code"] == s1["code"]
    other = an.submit(r, "other")
    assert other.status_code == 409 and other.json()["error"]["code"] == "ALREADY_SUBMITTED"
    bad = an.post(f"/api/requests/{r['id']}/submit", {"expected_version": r["version"] + 7}, {"Idempotency-Key": "same"})
    assert bad.status_code == 409 and bad.json()["error"]["code"] == "IDEMPOTENCY_CONFLICT"
    assert _q("SELECT count(*) n FROM leave_ledger WHERE request_id=%s AND entry_type='RESERVE'", (r["id"],))[0]["n"] == 1


def test_T49_rules_engine_fail_closed():
    assert evaluate({"field": "working_days", "op": "gte", "value": 3}, {}) is False
    assert evaluate({"not": {"field": "working_days", "op": "gte", "value": 3}}, {}) is False  # thiếu dữ kiện không "đạt nhờ not"
    assert evaluate({"field": "working_days", "op": "ne", "value": 3}, {"working_days": None}) is False
    assert evaluate({"field": "working_days", "op": "gte", "value": 3}, {"working_days": "5"}) is False
    assert evaluate({"any": [{"field": "working_days", "op": "gte", "value": 3}, {"field": "leave_type", "op": "eq", "value": "ANNUAL"}]},
                    {"leave_type": "ANNUAL"}) is True
    for bad in ({"field": "x", "op": "eq", "value": 1}, {"field": "working_days", "op": "gte", "value": "3"},
                {"field": "leave_type", "op": "in", "value": "ANNUAL"}, {"all": []}):
        with pytest.raises(RuleSchemaError):
            rules_engine.validate_condition(bad)


def test_T49_ruleset_missing_rule_and_conflict(api):
    an = api("nv.an")
    with db.tx() as conn:
        conn.execute("DELETE FROM rules WHERE rule_set_id='APP_CONFIG_DEMO@v7' AND id='DEMO-CAL-001'")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert "RULESET_INCOMPLETE" in _codes(r) and r["last_validation"]["readiness"] == "NEEDS_REVIEW"
    with db.tx() as conn:
        conn.execute("UPDATE rule_sets SET status='active' WHERE id='APP_CONFIG_DEMO@v1'")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert "RULESET_CONFLICT" in _codes(r) and r["status"] == "DRAFT"
    a = _access(an, action="GRANT", system_id="QLVB-DEMO", role_id="viewer", purpose="x")
    assert "RULESET_CONFLICT" in _codes(a)


def test_T50_migrations_004_005_on_existing_data(api):
    """Mô phỏng CSDL có dữ liệu trước 004 (v1 active, v2 pending, nháp VALIDATED) rồi chạy lại 004 và 005:
    kết quả bộ quy tắc phải trùng đường seed, chạy lặp không đổi."""
    an = api("nv.an")
    ids = ("APP_CONFIG_DEMO@v3", "APP_CONFIG_DEMO@v4", "APP_CONFIG_DEMO@v5", "APP_CONFIG_DEMO@v6", "APP_CONFIG_DEMO@v7")
    q_rules = "SELECT rule_set_id, id, rule_kind, body, source, review_status FROM rules WHERE rule_set_id LIKE 'APP_CONFIG_DEMO@%%' ORDER BY 1, 2"
    q_sets = "SELECT id, status, assumptions FROM rule_sets ORDER BY id"
    seeded_rules, seeded_sets = _q(q_rules), _q(q_sets)
    with db.tx() as conn:
        conn.execute("DELETE FROM rules WHERE rule_set_id = ANY(%s)", (list(ids),))
        conn.execute("DELETE FROM rule_sets WHERE id = ANY(%s)", (list(ids),))
        conn.execute("UPDATE rule_sets SET status='active' WHERE id='APP_CONFIG_DEMO@v1'")
        conn.execute("UPDATE rule_sets SET status='pending_review', assumptions=split_part(assumptions,' NGỪNG DÙNG',1) WHERE id='APP_CONFIG_DEMO@v2'")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert r["status"] == "VALIDATED" and r["last_validation"]["rule_set_id"] == "APP_CONFIG_DEMO@v1"
    mig = ROOT / "backend" / "migrations"
    for _ in range(2):  # lần 2: idempotent
        for f in ("004_logic_phase.sql", "005_leave_buckets_real_ui.sql", "008_sick_leave_bhxh.sql", "009_sick_reason_optional.sql", "010_bo_nhan_thu_nghiem.sql"):
            with db.tx() as conn:
                conn.execute((mig / f).read_text(encoding="utf-8"))
    assert _q(q_sets) == seeded_sets and _q(q_rules) == seeded_rules
    assert _cur(an, r["id"])["status"] == "DRAFT"
    assert _q("SELECT count(*) n FROM request_history WHERE request_id=%s AND note LIKE 'migration 004%%'", (r["id"],))[0]["n"] == 1
    assert "PAST_LEAVE_DATE" in _codes(an.new_leave(leave_type="ANNUAL", start_date="2026-09-30", end_date="2026-09-30", reason="x"))


def test_T50_json_and_default_temporal_rule_consistent():
    cfg = json.loads((ROOT / "policies" / "demo" / "APP_CONFIG_DEMO.json").read_text(encoding="utf-8"))
    v3 = next(x for x in cfg["rule_sets"] if x["version"] == 3)  # DEMO-LEAVE-TIME-001 được v5 kế thừa nguyên
    rule = next(x for x in v3["override_rules"] if x["id"] == "DEMO-LEAVE-TIME-001")
    for k in ("allow_retroactive", "min_advance_days", "max_advance_days", "max_range_days"):
        assert rule["body"][k] == vctx.DEFAULT_LEAVE_TIME["body"][k]


def test_T51_unverified_source_not_active(api):
    assert not _q("SELECT id FROM rule_sets WHERE kind='real_source' AND status='active'")
    doc = _q("SELECT effective_date_status FROM policy_documents WHERE id='EVNCPC-6395-2024'")
    assert doc and doc[0]["effective_date_status"] != "verified"
    r = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-09-30", end_date="2026-09-30", reason="x")
    src = _issue(r, "PAST_LEAVE_DATE")["sources"][0]
    assert src["document_id"] == "APP_CONFIG_DEMO" and "6395" in src["note"]  # ghi rõ KHÔNG phải điều khoản 6395


def test_T52_backend_anti_bypass(api):
    an = api("nv.an")
    # mode C0 ngoài eval_sandbox không tắt gate động
    r = an.post("/api/requests", {"procedure": "leave", "mode": "C0",
                                  "data": {"leave_type": "ANNUAL", "start_date": "2026-09-30", "end_date": "2026-09-30", "reason": "x"}})
    assert r.status_code in (200, 403, 422)
    if r.status_code == 200:
        assert "PAST_LEAVE_DATE" in _codes(r.json())
    # trường lạ/giả danh, sai kiểu, sai thủ tục, sai version → 4xx có cấu trúc
    assert _leave(an, leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", owner_id="u_ld01").status_code == 422
    assert an.post("/api/requests", {"procedure": "leave", "data": {"start_date": 20261005}}).json()["error"]["reason"] == "NOT_STRING"
    assert an.post("/api/requests", {"procedure": "xyz", "data": {}}).status_code == 422
    assert an.post("/api/requests", {"data": {}}).status_code == 422
    ok = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert an.patch(f"/api/requests/{ok['id']}", {"expected_version": "abc", "data": {}}).status_code == 422
    assert an.patch(f"/api/requests/{ok['id']}", {"data": {}}).status_code == 422
    assert an.post(f"/api/requests/{ok['id']}/submit", {}, {"Idempotency-Key": "z"}).status_code == 422
    assert _leave(an, leave_type="FOO", start_date="2026-10-05", end_date="2026-10-05").json()["error"]["reason"] == "NOT_IN_ENUM"
    assert _leave(an, leave_type="ANNUAL", reason="key sk-abcdefghijklmnopqrstu").json()["error"]["reason"] == "SECRET_DETECTED"
    assert _leave(an, leave_type="ANNUAL", reason="x" * 1001).json()["error"]["reason"] == "TOO_LONG"
    # vai trò giả mạo: nhân viên không duyệt/áp dụng được
    an.submit(ok)
    v = _cur(an, ok["id"])["version"]
    assert an.post(f"/api/approvals/{ok['id']}/decide", {"decision": "APPROVE", "expected_version": v}).status_code == 403
    assert an.post(f"/api/provisioning/{ok['id']}/apply").status_code == 403
    # công cụ tác tử đi qua cùng schema/gate
    p = _principal("u_nv01")
    if True:
        ctx = tools.ToolContext(p, "conv-x", "C", "deepseek-harness", 1)
        res = tools.run_operation(ctx, "leave.create_draft", {"fields": {"leave_type": "ANNUAL", "start_date": "2026-09-30", "end_date": "2026-09-30"}})["data"]
        assert res["readiness"] == "INVALID" and "PAST_LEAVE_DATE" in {i["code"] for i in res["issues"]}
        bad = tools.run_operation(ctx, "leave.create_draft", {"fields": {"leave_type": "ANNUAL", "start_date": "2026-02-30"}})
        assert bad["error"]["code"] == "VALIDATION_ERROR"   # chặn ở contract của dispatcher trước khi tới service


def test_T53_policy_question_with_date_no_draft(api):
    c = chat(api("nv.an"), "Quy định nghỉ ngày 30/09 như thế nào?")
    assert c["ui_events"] == [] and _n_drafts() == 0


def test_T54_ack_after_readiness_turns_invalid(api):
    an = api("nv.an")
    set_clock("2026-10-01T23:58:00+07:00")
    c = chat(an, "Đăng ký nghỉ phép từ 01/10/2026 đến 01/10/2026")
    ev = c["ui_events"][0]
    set_clock("2026-10-02T00:02:00+07:00")
    ack = an.post("/api/ui/ack", {"interaction_id": ev["interaction_id"], "status": "FILLED", "filled_fields": ["start_date"]}).json()
    assert "chưa đạt" in ack["message"] and "INVALID" in ack["message"]
    assert "bấm 'Gửi đăng ký' khi đồng ý" not in ack["message"]


def test_T56_rollback_between_reserve_and_status(api, monkeypatch):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    real = audit.log

    def boom(conn, event_type, actor_kind, **kw):
        if kw.get("decision") == "SUBMITTED":
            raise RuntimeError("lỗi giả lập sau khi giữ chỗ")
        return real(conn, event_type, actor_kind, **kw)
    monkeypatch.setattr(audit, "log", boom)
    with pytest.raises(RuntimeError):
        an.submit(r, "crash")
    monkeypatch.setattr(audit, "log", real)
    d = _cur(an, r["id"])
    assert d["status"] == "VALIDATED" and d["code"] is None
    assert _q("SELECT count(*) n FROM leave_ledger WHERE request_id=%s", (r["id"],))[0]["n"] == 0
    assert an.get("/api/requests/submission-status", params={"key": "crash"}).json()["result"] is None
    s = an.submit(r, "crash").json()  # thử lại cùng khóa cho kết quả xác định
    assert s["ok"] and _balance("u_nv01") == 3


def test_T58_same_gate_regardless_of_runtime(api):
    """Gate/state không phụ thuộc runtime: cùng dữ liệu qua form và qua công cụ (runtime nhãn harness) cho cùng kết quả.
    Không gọi model thật ở đây (xem test_live_gateway.py, cần gateway)."""
    an = api("nv.an")
    form = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")["last_validation"]
    p = _principal("u_nv01")
    for rt in ("mock-rule-nlu", "openai-direct", "deepseek-harness"):
        res = tools.run_operation(tools.ToolContext(p, f"c-{rt}", "C", rt, 1), "leave.precheck",
                                  {"fields": {"leave_type": "ANNUAL", "start_date": "2026-10-05", "end_date": "2026-10-06", "reason": "x",
                                              "location_id": "LOC-NOI-TINH"}})["data"]
        assert res["readiness"] == "READY_TO_SUBMIT" and res["computed"]["working_days"] == form["computed"]["working_days"]


# ============================ bổ sung theo mã yêu cầu ============================

def test_TIME14_advance_notice_boundaries_when_configured(api):
    with db.tx() as conn:
        conn.execute("""UPDATE rules SET body = body || '{"min_advance_days": 2, "max_advance_days": 60}'::jsonb
                        WHERE rule_set_id='APP_CONFIG_DEMO@v7' AND id='DEMO-LEAVE-TIME-001'""")
    an = api("nv.an")
    assert "ADVANCE_NOTICE_REQUIRED" in _codes(an.new_leave(leave_type="ANNUAL", start_date="2026-10-02", end_date="2026-10-02", reason="x"))
    assert an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")["status"] == "VALIDATED"  # +4 ngày lịch
    assert "TOO_FAR_IN_FUTURE" in _codes(an.new_leave(leave_type="ANNUAL", start_date="2026-12-01", end_date="2026-12-01", reason="x"))  # +61
    assert "TOO_FAR_IN_FUTURE" not in _codes(an.new_leave(leave_type="ANNUAL", start_date="2026-11-30", end_date="2026-11-30", reason="x"))  # +60


def test_DATA08_technical_range_limit(api):
    r = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2027-12-31", reason="x")
    i = _issue(r, "RANGE_TOO_LONG")
    assert "kỹ thuật" in i["message"] and r["last_validation"]["readiness"] == "INVALID"


def test_CAL06_shift_on_holiday_needs_review(api):
    with db.tx() as conn:
        conn.execute("INSERT INTO holidays(year,day,kind,name) VALUES (2026,'2026-10-05','HOLIDAY','Lễ fixture test')")
    r = api("nv.cuong").new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert "SHIFT_ON_HOLIDAY" in _codes(r) and r["last_validation"]["readiness"] == "NEEDS_REVIEW"


def test_LEAVE04_same_personal_event_reuse_review(api):
    an = api("nv.an")
    a = an.new_leave(leave_type="PERSONAL_PAID", personal_event="SELF_MARRIAGE", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    an.submit(a)
    b = an.new_leave(leave_type="PERSONAL_PAID", personal_event="SELF_MARRIAGE", start_date="2026-10-12", end_date="2026-10-12", reason="x")
    assert "PERSONAL_EVENT_POSSIBLY_REUSED" in _codes(b) and b["last_validation"]["computed"]["event_verification"] == "not_verified"


def test_STATE09_apply_requires_approvals_of_current_cycle(api):
    b, sim = api("nv.binh"), api("sim.provision")
    r = _access(b, action="GRANT", system_id="QLVB-DEMO", role_id="viewer", purpose="x")
    b.submit(r)
    with db.tx() as conn:  # giả lập trạng thái bị sửa tay thành APPROVED mà không có phê duyệt
        conn.execute("UPDATE requests SET status='APPROVED' WHERE id=%s", (r["id"],))
    a = sim.post(f"/api/provisioning/{r['id']}/apply")
    assert a.status_code == 409 and "APPROVALS_INCOMPLETE" in {x["code"] for x in a.json()["error"]["problems"]}


def test_AUDIT04_c0_ablation_skips_dynamic_temporal_only():
    with db.tx() as conn:
        owner = db.one(conn, "SELECT id, unit_id, full_name FROM users WHERE id='u_nv01'")
        ctx = vctx.make(conn, vctx.NEW_SUBMISSION, dynamic_gate=False)
        v = leave_gate.validate_leave(conn, owner, {"leave_type": "ANNUAL", "start_date": "2026-09-30", "end_date": "2026-09-30"}, ctx)
    assert "PAST_LEAVE_DATE" not in {i.code for i in v.issues} and v.dynamic_gate is False
    # Ngoài eval_sandbox, mode C0 không tắt gate (xem T52); schema/ACL không phụ thuộc dynamic_gate.
    from app.services import requests as rq
    assert rq._dynamic_gate("C0") is True


def test_DATA05_access_action_switch_clears_fields(api):
    an = api("nv.an")
    r = _access(an, action="CHANGE", system_id="GIT-DEMO", from_role_id="developer", role_id="maintainer", purpose="x", valid_until="2026-12-31")
    r = an.patch(f"/api/requests/{r['id']}", {"expected_version": r["version"], "data": {"action": "GRANT"}}).json()
    assert r["data"]["from_role_id"] is None
    r = an.patch(f"/api/requests/{r['id']}", {"expected_version": r["version"], "data": {"action": "REVOKE", "from_role_id": "developer"}}).json()
    assert r["data"]["role_id"] is None and r["data"]["valid_until"] is None
    assert r["field_provenance"].get("role_id") is None
