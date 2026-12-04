"""Nghỉ ốm theo Luật BHXH 41/2024/QH15 (bộ quy tắc demo v7): số ngày tối đa/năm (Điều 43 k1), giấy tờ (Điều 47), hạn nộp
45 ngày sau khi trở lại làm việc (Điều 48 k1), không trừ phép năm, BHXH chi trả (Điều 45 k2). Ca chạy thử: "đăng ký nghỉ ốm
hôm nay". Đồng hồ test: 01/10/2026 (thứ Năm). nv.an: đóng BHXH 7 năm, điều kiện bình thường → 30 ngày/năm."""
from app import db
from app.capabilities import dispatcher
from app.agent import tools
from app.services import auth as auth_svc, policy

LAW = "VN-LUAT-BHXH-41-2024"


def _ledger(uid="u_nv01"):
    with db.tx() as conn:
        return db.one(conn, "SELECT count(*) n FROM leave_ledger WHERE user_id=%s", (uid,))["n"]


def _codes(r):
    return {i["code"] for i in r["last_validation"]["issues"]}


def _issue(r, code):
    return next(i for i in r["last_validation"]["issues"] if i["code"] == code)


def sick(a, start, end, **kw):
    r = a.post("/api/requests", {"procedure": "leave", "mode": "A", "data": {"leave_type": "SICK", "start_date": start, "end_date": end,
                                                                           "reason": "ốm", **kw}})
    assert r.status_code == 200, r.text
    return r.json()


def test_chat_sick_leave_today_opens_draft_not_submitted(api):
    an = api("nv.an")
    before = _ledger()
    c = an.post("/api/chat", {"message": "đăng ký nghỉ ốm hôm nay", "mode": "C", "ui_context": {"screen": "DASHBOARD"}}).json()
    ev = c["ui_events"]
    assert len(ev) == 1 and ev[0]["type"] == "OPEN_LEAVE_DRAFT"
    d = an.get(f"/api/requests/{ev[0]['draft_id']}").json()
    assert d["data"]["leave_type"] == "SICK" and d["data"]["start_date"] == d["data"]["end_date"] == "2026-10-01"
    # Nghỉ ốm: chính hình thức nghỉ là lý do (DEMO-LEAVE-SUBMIT-002) → sẵn sàng gửi nhưng trợ lý KHÔNG gửi; không bịa lý do.
    assert d["status"] in ("DRAFT", "VALIDATED") and d["code"] is None and "reason" not in d["data"]
    assert d["last_validation"]["readiness"] == "READY_TO_SUBMIT" and "reason" not in d["last_validation"]["missing_for_submit"]
    comp = d["last_validation"]["computed"]
    assert comp["deduct_annual_balance"] is False and comp["sick_max_days"] == 30 and comp["working_days"] == 1
    assert _ledger() == before


def test_retroactive_sick_leave_submitted_without_deduction(api):
    an = api("nv.an")
    before = _ledger()
    r = sick(an, "2026-09-29", "2026-09-30")                     # đã qua: luồng ốm cho phép (Điều 48 k1)
    assert "PAST_LEAVE_DATE" not in _codes(r) and r["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    pend = _issue(r, "SICK_EVIDENCE_PENDING")
    assert "15/11/2026" in pend["message"] and pend["sources"][0]["derived_from"]["chunk_id"] == "BHXH41-D48-K1"
    assert "75%" in _issue(r, "SICK_NOT_DEDUCTED")["message"]
    ent = r["last_validation"]["computed"]
    assert (ent["sick_max_days"], ent["sick_used_days"], ent["sick_remaining_after"]) == (30, 0, 28)
    s = an.submit(r, "sick-1").json()
    assert s["ok"] and s["code"].startswith("NP-2026-")
    assert _ledger() == before                                      # không giữ chỗ/trừ phép năm


def test_document_deadline_passed_needs_review(api):
    r = sick(api("nv.an"), "2026-08-03", "2026-08-03")             # trở lại 04/08 → hạn 18/09/2026
    assert r["last_validation"]["readiness"] == "NEEDS_REVIEW" and "18/09/2026" in _issue(r, "SICK_DOCUMENT_DEADLINE_PASSED")["message"]


def test_yearly_max_counts_other_sick_requests(api):
    an = api("nv.an")
    a = sick(an, "2026-10-05", "2026-10-30")                       # 20 ngày làm việc
    assert an.submit(a, "s-a").json()["ok"]
    b = sick(an, "2026-11-02", "2026-11-13")                       # 10 ngày → đủ 30
    assert b["last_validation"]["computed"]["sick_remaining_after"] == 0 and "SICK_EXCEEDS_YEARLY_MAX" not in _codes(b)
    assert an.submit(b, "s-b").json()["ok"]
    c = sick(an, "2026-11-16", "2026-11-16")
    assert c["last_validation"]["readiness"] == "NEEDS_REVIEW"
    msg = _issue(c, "SICK_EXCEEDS_YEARLY_MAX")
    assert "30 ngày" in msg["message"] and msg["sources"][0]["derived_from"]["chunk_id"] == "BHXH41-D43-K1"


def test_entitlement_by_years_and_condition(api):
    with db.tx() as conn:
        conn.execute("UPDATE employee_hr_profiles SET bhxh_contribution_years=31, work_condition='especially_heavy_hazardous' WHERE user_id='u_nv01'")
    assert sick(api("nv.an"), "2026-10-05", "2026-10-05")["last_validation"]["computed"]["sick_max_days"] == 70
    with db.tx() as conn:
        conn.execute("UPDATE employee_hr_profiles SET bhxh_contribution_years=15, work_condition='normal' WHERE user_id='u_nv01'")
    assert sick(api("nv.an"), "2026-10-06", "2026-10-06")["last_validation"]["computed"]["sick_max_days"] == 40   # từ đủ 15 năm
    r = sick(api("nv.em"), "2026-10-05", "2026-10-05")             # chưa có số năm đóng BHXH
    assert r["last_validation"]["readiness"] == "NEEDS_REVIEW" and "SICK_ENTITLEMENT_DATA_MISSING" in _codes(r)


def test_evidence_and_working_days(api):
    an = api("nv.an")
    bad = sick(an, "2026-10-05", "2026-10-05", treatment_type="INPATIENT", evidence_type="BHXH_SICK_LEAVE_CERT")
    assert bad["last_validation"]["readiness"] == "INVALID" and "EVIDENCE_NOT_FOR_TREATMENT" in _codes(bad)
    ok = sick(an, "2026-10-06", "2026-10-06", treatment_type="OUTPATIENT", evidence_type="BHXH_SICK_LEAVE_CERT", evidence_no="AB123")
    assert "SICK_EVIDENCE_PENDING" not in _codes(ok) and ok["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    wk = sick(an, "2026-10-03", "2026-10-04")                      # thứ Bảy–Chủ nhật
    assert wk["last_validation"]["readiness"] == "INVALID" and "NO_WORKING_DAYS" in _codes(wk)


def test_child_sick_still_not_supported(api):
    an = api("nv.an")
    c = an.post("/api/requests", {"procedure": "leave", "mode": "A", "data": {"leave_type": "CHILD_SICK", "start_date": "2026-10-05",
                                                                            "end_date": "2026-10-05", "reason": "con ốm"}}).json()
    assert {i["code"] for i in c["last_validation"]["issues"]} == {"LEAVE_TYPE_NOT_SUPPORTED"}


def test_sources_loaded_and_agent_schema(api):
    an = api("nv.an")
    p = auth_svc.principal_from_token(an.c.cookies.get("tthc_session"))
    hits = policy.search(p, "nghỉ ốm được hưởng tối đa bao nhiêu ngày một năm", use_vector=False)["results"]
    law = [h for h in hits if h["document_id"] == LAW]
    assert law and not law[0]["usable_for_action"]                 # chưa đối chiếu văn bản chính thức
    with db.tx() as conn:
        n = db.one(conn, "SELECT count(*) n FROM policy_chunks WHERE document_id=%s", (LAW,))["n"]
        d43 = db.one(conn, "SELECT text_verified FROM policy_chunks WHERE id='BHXH41-D43-K1'")["text_verified"]
    assert n == 14 and "30 ngày nếu đã đóng bảo hiểm xã hội bắt buộc dưới 15 năm" in d43
    ctx = tools.ToolContext(p, "HT-SICK", "C", "test", 1)
    d = dispatcher.describe(ctx, "leave.create_draft")["data"]
    props = d["input_schema"]["properties"]["fields"]["properties"]
    assert d["contract_version"] == "2.1.0" and set(props["treatment_type"]["enum"]) >= {"INPATIENT", "OUTPATIENT"}
    assert "BHXH_SICK_LEAVE_CERT" in props["evidence_type"]["enum"]


def test_verify_law_by_stated_date(api):
    cg = api("cg.lan")
    assert cg.post(f"/api/expert/sources/{LAW}/verify", {"confirm": True}).json()["error"]["field"] == "checked_source"
    r = cg.post(f"/api/expert/sources/{LAW}/verify", {"checked_source": "Công báo số 865+866, ngày 23/7/2024 (giả lập)", "confirm": True}).json()
    assert r["valid_from"] == "2025-07-01" and r["effectivity"]["state"] == "EFFECTIVE" and r["active_verification"]["basis"] == "stated_date"
    p = auth_svc.principal_from_token(cg.c.cookies.get("tthc_session"))
    hit = next(h for h in policy.search(p, "nghỉ ốm hưởng tối đa bao nhiêu ngày", use_vector=False)["results"] if h["document_id"] == LAW)
    assert hit["usable_for_action"]
    rv = cg.post(f"/api/expert/sources/{LAW}/revoke-verification", {"reason": "thử"}).json()
    assert rv["effective_date_status"] == "requires_text_verification"


def test_reason_optional_only_for_sick(api):
    an = api("nv.an")
    sk = an.post("/api/requests", {"procedure": "leave", "mode": "A", "data": {"leave_type": "SICK", "start_date": "2026-10-05",
                                                                              "end_date": "2026-10-05"}}).json()
    assert sk["last_validation"]["readiness"] == "READY_TO_SUBMIT" and an.submit(sk, "sick-noreason").json()["ok"]
    an_ = an.post("/api/requests", {"procedure": "leave", "mode": "A", "data": {"leave_type": "ANNUAL", "start_date": "2026-10-06",
                                                                               "end_date": "2026-10-06", "location_id": "LOC-NOI-TINH"}}).json()
    assert an_["last_validation"]["readiness"] == "READY_TO_PREFILL" and "reason" in an_["last_validation"]["missing_for_submit"]
