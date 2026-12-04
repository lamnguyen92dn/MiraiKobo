"""P1: luồng nghỉ phép bằng biểu mẫu và các ca biên bắt buộc (fixture giả lập)."""
import threading

from app import db

from .conftest import set_clock


def _issues(req):
    return {i["code"] for i in req["last_validation"]["issues"]}


def _balance(uid, year=2026):
    with db.tx() as conn:
        return float(db.one(conn, "SELECT coalesce(sum(days),0) s FROM leave_ledger WHERE user_id=%s AND leave_year=%s", (uid, year))["s"])


def test_full_flow_prefill_submit_once_and_approve(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06")
    v = r["last_validation"]
    assert v["readiness"] == "READY_TO_PREFILL" and r["status"] == "DRAFT"
    assert v["computed"]["working_days"] == 2 and v["missing_for_submit"] == ["reason"]
    assert an.submit(r).json()["error"]["code"] == "CONFIRMATION_REQUIRED"

    r = an.patch(f"/api/requests/{r['id']}", {"expected_version": r["version"], "data": {"reason": "Việc gia đình"}}).json()
    assert r["status"] == "VALIDATED" and r["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    s1 = an.submit(r, "key-A")
    assert s1.status_code == 200 and s1.json()["code"].startswith("NP-2026-")
    again = an.submit(r, "key-A").json()             # retry sau timeout: cùng khóa → cùng kết quả
    assert again["code"] == s1.json()["code"] and again["replayed"] is True
    other = an.submit(r, "key-B")                     # phiên khác/khóa khác → không tạo hồ sơ thứ hai
    assert other.status_code == 409 and other.json()["error"]["code"] == "ALREADY_SUBMITTED"
    assert an.get(f"/api/requests/submission-status?key=key-A").json()["result"]["code"] == s1.json()["code"]
    assert _balance("u_nv01") == 3  # 5 - 2 giữ chỗ

    hoa = api("ld.hoa")
    inbox = hoa.get("/api/approvals").json()
    assert [x["id"] for x in inbox] == [r["id"]]
    cur = an.get(f"/api/requests/{r['id']}").json()
    d = hoa.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": cur["version"]}).json()
    assert d["status"] == "UNDER_REVIEW" and d["route_step"] == 2   # v5: lãnh đạo phòng → lãnh đạo công ty
    assert an.approve_all(api, an, r["id"]).json()["status"] == "APPROVED"
    assert _balance("u_nv01") == 3
    with db.tx() as conn:
        n = db.one(conn, "SELECT count(*) n FROM requests WHERE owner_id='u_nv01' AND code IS NOT NULL")["n"]
    assert n == 1


def test_insufficient_balance_invalid_no_unpaid_conversion(api):
    b = api("nv.binh")
    r = b.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    assert r["last_validation"]["readiness"] == "INVALID" and "INSUFFICIENT_BALANCE" in _issues(r)
    assert r["data"]["leave_type"] == "ANNUAL" and r["status"] == "DRAFT"
    msg = [i["message"] for i in r["last_validation"]["issues"] if i["code"] == "INSUFFICIENT_BALANCE"][0]
    assert "không tự chuyển sang nghỉ không hưởng lương" in msg


def test_insufficient_with_unknown_agreement_needs_review(api):
    r = api("nv.em").new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    assert r["last_validation"]["readiness"] == "NEEDS_REVIEW"


def test_missing_fields_ask_without_guessing(api):
    an = api("nv.an")
    r = an.new_leave(start_date="2026-10-05", end_date="2026-10-06")
    assert r["last_validation"]["readiness"] == "NEEDS_INFO" and r["last_validation"]["missing_info"] == ["leave_type"]
    assert "leave_type" not in r["data"] or r["data"]["leave_type"] is None
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05")
    assert r["last_validation"]["missing_info"] == ["end_date"]


def test_year_2020_kept_and_clarified_not_retroactive(api):
    r = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2020-01-01", end_date="2020-06-30")
    v = r["last_validation"]
    assert r["data"]["start_date"] == "2020-01-01" and r["data"]["end_date"] == "2020-06-30"
    # Từ 01/10/2026 (đặc tả logic): ngày đã qua bị chặn bởi DEMO-LEAVE-TIME-001 kể cả khi không có ruleset nội dung.
    assert v["readiness"] == "INVALID" and "PAST_LEAVE_DATE" in _issues(r) and r["status"] == "DRAFT"
    assert "2020" in v["clarification"] and "nhập nhầm" in v["clarification"]
    assert v["rule_set_id"] is None  # không áp bộ quy tắc 2026 hồi tố


def test_future_year_without_policy_or_calendar_needs_review(api):
    r = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2027-03-01", end_date="2027-03-02")
    assert r["last_validation"]["readiness"] == "NEEDS_REVIEW"


def test_calendars_40h_48h_shift_and_holidays(api):
    sat_40h = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-10-03", end_date="2026-10-03", reason="x")
    assert sat_40h["last_validation"]["computed"]["working_days"] == 0 and "NO_WORKING_DAYS" in _issues(sat_40h)
    sat_48h = api("nv.dung").new_leave(leave_type="ANNUAL", start_date="2026-10-03", end_date="2026-10-03", reason="x")
    assert sat_48h["last_validation"]["computed"]["working_days"] == 1
    assert sat_48h["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    # T57: fixture lễ tháng 9 kiểm thử với đồng hồ đặt TRƯỚC ngày đăng ký, không tắt rule thời gian.
    set_clock("2026-08-01T09:00:00+07:00")
    hol = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-08-31", end_date="2026-09-02", reason="x")
    set_clock()
    c = hol["last_validation"]["computed"]
    assert c["working_days"] == 1 and {e["date"] for e in c["day_count"]["excluded"]} == {"2026-09-01", "2026-09-02"}
    cuong = api("nv.cuong")
    shift = cuong.new_leave(leave_type="ANNUAL", start_date="2026-10-03", end_date="2026-10-06", reason="x")
    assert shift["last_validation"]["computed"]["working_days"] == 2   # 03–04 OFF theo lịch ca, không theo thứ
    missing = cuong.new_leave(leave_type="ANNUAL", start_date="2026-10-19", end_date="2026-10-22", reason="x")
    assert missing["last_validation"]["readiness"] == "NEEDS_REVIEW" and "MISSING_SHIFT_ROSTER" in _issues(missing)


def test_child_marriage_personal_leave_not_deducted(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="PERSONAL_PAID", personal_event="CHILD_MARRIAGE", start_date="2026-10-05",
                     end_date="2026-10-06", reason="Con kết hôn")
    v = r["last_validation"]
    assert v["readiness"] == "READY_TO_SUBMIT" and v["computed"]["entitlement_days"] == 2
    assert v["computed"]["deduct_annual_balance"] is False
    an.submit(r)
    assert _balance("u_nv01") == 5
    over = an.new_leave(leave_type="PERSONAL_PAID", personal_event="CHILD_MARRIAGE", start_date="2026-10-12", end_date="2026-10-14", reason="x")
    assert over["last_validation"]["readiness"] == "INVALID"
    amb = an.new_leave(leave_type="PERSONAL_PAID", personal_event="CHILD_MARRIAGE", start_date="2026-10-16", end_date="2026-10-19", reason="x")
    assert amb["last_validation"]["readiness"] == "NEEDS_REVIEW" and "PERSONAL_DAY_UNIT_AMBIGUOUS" in _issues(amb)


def test_unpaid_requires_agreement(api):
    r = api("nv.an").new_leave(leave_type="UNPAID", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    assert r["last_validation"]["readiness"] == "NEEDS_REVIEW"


def test_object_acl_and_no_self_approval(api):
    an, binh, hoa, khanh = api("nv.an"), api("nv.binh"), api("ld.hoa"), api("ld.khanh")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    assert binh.get(f"/api/requests/{r['id']}").status_code == 404
    assert binh.patch(f"/api/requests/{r['id']}", {"expected_version": 1, "data": {"reason": "hack"}}).status_code == 404
    assert hoa.get(f"/api/requests/{r['id']}").status_code == 404      # người duyệt không xem nháp chưa gửi
    an.submit(r)
    cur = an.get(f"/api/requests/{r['id']}").json()
    assert an.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": cur["version"]}).status_code in (403, 404)
    assert khanh.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": cur["version"]}).status_code == 404
    # trưởng phòng tự xin nghỉ → tuyến lên cấp trên, không tự duyệt
    own = hoa.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    assert own["last_validation"]["computed"]["approver_id"] == "u_gd01"
    with db.tx() as conn:
        n = db.one(conn, "SELECT count(*) n FROM audit_events WHERE event_type='ACCESS_DENIED'")["n"]
    assert n >= 2


def test_edit_invalidates_validation_and_stale_version(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    assert r["status"] == "VALIDATED"
    r2 = an.patch(f"/api/requests/{r['id']}", {"expected_version": r["version"], "data": {"end_date": "2026-10-07"}}).json()
    assert r2["version"] == r["version"] + 1 and r2["last_validation"]["computed"]["working_days"] == 3
    assert an.submit(r).json()["error"]["code"] == "STALE_VERSION"
    assert an.patch(f"/api/requests/{r['id']}", {"expected_version": r["version"], "data": {"reason": "y"}}).status_code == 409


def test_balance_change_after_validation_blocks_submit(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    with db.tx() as conn:  # HR điều chỉnh sổ phép sau khi người dùng đã xem
        conn.execute("INSERT INTO leave_ledger(user_id,leave_year,entry_type,days,note) VALUES ('u_nv01',2026,'ADJUST',-4,'test')")
    s = an.submit(r)
    assert s.status_code == 409 and s.json()["error"]["code"] == "STALE_VALIDATION"
    assert an.get(f"/api/requests/{r['id']}").json()["status"] == "DRAFT"


def test_two_drafts_compete_for_balance(api):
    an = api("nv.an")
    a = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-07", reason="x")
    b = an.new_leave(leave_type="ANNUAL", start_date="2026-10-12", end_date="2026-10-14", reason="x")
    assert a["status"] == b["status"] == "VALIDATED"
    assert an.submit(a, "a").status_code == 200
    sb = an.submit(b, "b")
    assert sb.status_code == 409 and sb.json()["error"]["validation"]["readiness"] == "INVALID"
    assert _balance("u_nv01") == 2


def test_concurrent_submits_create_single_record(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    out = []

    def go(k):
        out.append(api("nv.an").submit(r, k).status_code)
    ts = [threading.Thread(target=go, args=(f"k{i}",)) for i in range(4)]
    [t.start() for t in ts]
    [t.join() for t in ts]
    assert sorted(out) == [200, 409, 409, 409]
    with db.tx() as conn:
        assert db.one(conn, "SELECT count(*) n FROM submit_confirmations WHERE request_id=%s", (r["id"],))["n"] == 1
        assert db.one(conn, "SELECT count(*) n FROM leave_ledger WHERE request_id=%s AND entry_type='RESERVE'", (r["id"],))["n"] == 1


def test_overlap_with_submitted(api):
    an = api("nv.an")
    a = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    an.submit(a)
    b = an.new_leave(leave_type="ANNUAL", start_date="2026-10-06", end_date="2026-10-06", reason="x")
    assert "OVERLAPPING_REQUEST" in _issues(b)


def test_ruleset_update_requires_revalidation(api):
    an, cg = api("nv.an"), api("cg.lan")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-07", reason="x")
    assert r["status"] == "VALIDATED"
    assert an.post("/api/expert/rulesets/APP_CONFIG_DEMO@v6/activate").status_code == 403
    # v2 đã ngừng dùng (điều kiện bàn giao không giới hạn loại nghỉ) → thay bằng v4 (LEAVE-07)
    assert cg.post("/api/expert/rulesets/APP_CONFIG_DEMO@v2/activate", {"note": "x"}).json()["error"]["code"] == "RULESET_DEPRECATED"
    assert cg.post("/api/expert/rulesets/APP_CONFIG_DEMO@v4/activate", {"note": "x"}).json()["error"]["code"] == "RULESET_DEPRECATED"
    act = cg.post("/api/expert/rulesets/APP_CONFIG_DEMO@v6/activate", {"note": "thí nghiệm cập nhật"}).json()
    assert act["status"] == "active" and act["invalidated_validated_requests"] == 1
    assert an.submit(r).json()["error"]["code"] == "CONFIRMATION_REQUIRED"
    v = an.post(f"/api/requests/{r['id']}/validate").json()
    assert v["last_validation"]["rule_set_id"] == "APP_CONFIG_DEMO@v6"
    assert "handover_note" in v["last_validation"]["missing_for_submit"]


def test_return_releases_reserve(api):
    an, hoa = api("nv.an"), api("ld.hoa")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    an.submit(r)
    cur = an.get(f"/api/requests/{r['id']}").json()
    assert hoa.post(f"/api/approvals/{r['id']}/decide", {"decision": "RETURN", "expected_version": cur["version"]}).status_code == 422
    d = hoa.post(f"/api/approvals/{r['id']}/decide", {"decision": "RETURN", "reason": "bổ sung", "expected_version": cur["version"]}).json()
    assert d["status"] == "RETURNED" and _balance("u_nv01") == 5
