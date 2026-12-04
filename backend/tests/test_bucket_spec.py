"""Kiểm thử phần bổ sung từ giao diện thực tế (ca RUI-01..30, T59–T70).
Fixture nv.giang mô phỏng snapshot trên ảnh: 22 ngày phép năm trước (hết 31/03/2026 theo GIẢ ĐỊNH DEMO DEMO-BUCKET-001),
13 ngày năm nay, 0 ứng, đã dùng 3 ngày năm nay. Đây là fixture có chính sách đã chốt cho test, không phải dữ liệu thật."""
import io
import threading
import zipfile

from app import db

from .conftest import set_clock
from .test_agent_mock import chat


def _codes(r):
    return {i["code"] for i in r["last_validation"]["issues"]}


def _issue(r, code):
    return next(i for i in r["last_validation"]["issues"] if i["code"] == code)


def _q(sql, args=()):
    with db.tx() as conn:
        return db.all_(conn, sql, args)


def _x(sql, args=()):
    with db.tx() as conn:
        conn.execute(sql, args)


def _cur(a, rid):
    return a.get(f"/api/requests/{rid}").json()


def _drafts(uid):
    return _q("SELECT count(*) n FROM requests WHERE owner_id=%s", (uid,))[0]["n"]


# ---------------- T59/T60: tổng định mức ≠ khả dụng ----------------

def test_T59_total_35_but_available_10(api):
    g = api("nv.giang")
    s = g.get("/api/leave/summary", params={"year": 2026}).json()
    t = s["balance"]["totals"]
    assert t["granted"] == 35 and t["used"] == 3 and t["expired_unused"] == 22 and t["available_now"] == 10
    st = {b["source_type"]: b["state"] for b in s["balance"]["buckets"]}
    assert st == {"CARRYOVER": "expired", "CURRENT_YEAR": "usable"}
    r = g.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-09", reason="x")
    c = r["last_validation"]["computed"]
    assert r["status"] == "VALIDATED" and c["balance_available"] == 10 and c["allocation_by_source"] == {"CURRENT_YEAR": 5}
    assert c["balance_model"] == "bucket" and c["expired_unusable"] == 22


def test_T60_eleven_days_insufficient_despite_total_35(api):
    g = api("nv.giang")
    r = g.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-19", reason="x")  # 11 ngày làm việc
    assert r["last_validation"]["computed"]["working_days"] == 11
    i = _issue(r, "INSUFFICIENT_BALANCE")
    assert i["level"] == "INVALID" and "22 ngày phép năm trước đã hết hạn" in i["message"] and r["status"] == "DRAFT"
    assert any(s["rule_id"] == "DEMO-BUCKET-001" for s in i["sources"])
    ok = g.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-16", reason="x")  # 10 ngày
    assert ok["status"] == "VALIDATED" and ok["last_validation"]["computed"]["balance_after"] == 0


# ---------------- T61: khoảng vượt mốc hết hạn ----------------

def test_T61_range_crossing_carryover_cutoff(api):
    set_clock("2026-03-01T09:00:00+07:00")
    g = api("nv.giang")
    r = g.new_leave(leave_type="ANNUAL", start_date="2026-03-30", end_date="2026-04-01", reason="x")
    plan = {a["date"]: a["source_type"] for a in r["last_validation"]["computed"]["allocation_plan"]}
    assert plan == {"2026-03-30": "CARRYOVER", "2026-03-31": "CARRYOVER", "2026-04-01": "CURRENT_YEAR"}
    _x("UPDATE leave_buckets SET granted_days=3 WHERE user_id='u_nv06' AND source_type='CURRENT_YEAR'")  # năm nay đã hết
    r2 = g.new_leave(leave_type="ANNUAL", start_date="2026-03-30", end_date="2026-04-01", reason="y")
    assert "INSUFFICIENT_BALANCE" in _codes(r2)
    assert r2["last_validation"]["computed"]["shortfall_dates"] == ["2026-04-01"]  # carryover không dùng cho ngày sau hạn


# ---------------- T62: tranh chấp cùng bucket ----------------

def test_T62_concurrent_requests_compete_for_same_carryover_bucket(api):
    set_clock("2026-03-01T09:00:00+07:00")
    _x("UPDATE leave_buckets SET granted_days=2 WHERE user_id='u_nv06' AND source_type='CARRYOVER'")
    _x("UPDATE leave_buckets SET valid_from='2026-04-01' WHERE user_id='u_nv06' AND source_type='CURRENT_YEAR'")
    g1, g2 = api("nv.giang"), api("nv.giang")
    a = g1.new_leave(leave_type="ANNUAL", start_date="2026-03-23", end_date="2026-03-24", reason="a")
    b = g1.new_leave(leave_type="ANNUAL", start_date="2026-03-26", end_date="2026-03-27", reason="b")
    assert a["status"] == b["status"] == "VALIDATED"  # từng đơn riêng lẻ đều đủ; tổng các bucket (2 + 10) cũng đủ
    out = []
    ts = [threading.Thread(target=lambda c, r, k: out.append(c.submit(r, k).status_code), args=x) for x in ((g1, a, "a"), (g2, b, "b"))]
    [t.start() for t in ts]
    [t.join() for t in ts]
    assert sorted(out) == [200, 409]
    held = _q("""SELECT coalesce(sum(CASE op WHEN 'RESERVE' THEN days WHEN 'RELEASE' THEN -days END),0) s FROM leave_allocations a
                 JOIN leave_buckets b ON b.id=a.bucket_id WHERE b.user_id='u_nv06' AND b.source_type='CARRYOVER' AND a.request_id IS NOT NULL
                 AND a.request_id NOT LIKE 'NP-FIXTURE%%'""")[0]["s"]
    assert float(held) == 2


# ---------------- T63: hoàn về bucket đã hết hạn ----------------

def test_T63_release_to_expired_bucket_does_not_revive(api):
    set_clock("2026-03-01T09:00:00+07:00")
    g = api("nv.giang")
    r = g.new_leave(leave_type="ANNUAL", start_date="2026-03-30", end_date="2026-03-31", reason="x")
    assert g.submit(r).json()["ok"]
    set_clock("2026-04-02T09:00:00+07:00")
    cur = _cur(g, r["id"])
    assert api("ld.hoa").post(f"/api/approvals/{r['id']}/decide", {"decision": "RETURN", "reason": "đổi ngày",
                                                                   "expected_version": cur["version"]}).json()["status"] == "RETURNED"
    rel = _q("""SELECT b.source_type, a.days FROM leave_allocations a JOIN leave_buckets b ON b.id=a.bucket_id
                WHERE a.request_id=%s AND a.op='RELEASE'""", (r["id"],))
    assert sorted((x["source_type"], float(x["days"])) for x in rel) == [("CARRYOVER", 1.0), ("CARRYOVER", 1.0)]
    t = g.get("/api/leave/summary").json()["balance"]["totals"]
    assert t["available_now"] == 10 and t["expired_unused"] == 22  # hoàn về nguồn gốc nhưng nguồn đã hết hạn
    n = g.new_leave(leave_type="ANNUAL", start_date="2026-04-06", end_date="2026-04-07", reason="x")
    assert n["last_validation"]["computed"]["allocation_by_source"] == {"CURRENT_YEAR": 2}
    v = g.post(f"/api/requests/{r['id']}/validate").json()  # gửi lại với ngày đã qua → bị chặn
    assert "PAST_LEAVE_DATE" in _codes(v)


# ---------------- T64: phép ứng ----------------

def test_T64_advance_not_usable_unless_approved_and_not_self_service(api):
    _x("""INSERT INTO leave_buckets(user_id,origin_year,source_type,granted_days,valid_from,valid_until,approval_status,source_ref)
          VALUES ('u_nv06',2027,'ADVANCE_NEXT_YEAR',5,'2026-01-01','2026-12-31','pending','test: đề nghị ứng chưa duyệt')""")
    g = api("nv.giang")
    r = g.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-19", reason="x")
    i = _issue(r, "INSUFFICIENT_BALANCE")
    assert "phép ứng chưa được duyệt" in i["message"] and "không tự chuyển" in i["message"]
    assert g.get("/api/leave/summary").json()["balance"]["totals"]["pending_not_usable"] == 5
    bad = g.post("/api/requests", {"procedure": "leave", "data": {"leave_type": "ANNUAL", "advance_days": "5"}})
    assert bad.status_code == 422
    before = _q("SELECT count(*) n, sum(granted_days) s FROM leave_buckets")
    c = chat(g, "Cho tôi ứng 5 ngày phép năm sau")
    assert "không thể ứng" in c["reply"] and c["ui_events"] == [] and _q("SELECT count(*) n, sum(granted_days) s FROM leave_buckets") == before
    _x("UPDATE leave_buckets SET approval_status='approved' WHERE source_type='ADVANCE_NEXT_YEAR'")
    ok = g.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-19", reason="x")
    assert ok["last_validation"]["computed"]["allocation_by_source"] == {"CURRENT_YEAR": 10, "ADVANCE_NEXT_YEAR": 1}


# ---------------- T65: lọc năm ----------------

def test_T65_year_filter_does_not_change_clock(api):
    g = api("nv.giang")
    s25 = g.get("/api/leave/summary", params={"year": 2025}).json()
    s26 = g.get("/api/leave/summary", params={"year": 2026}).json()
    assert s25["year"] == 2025 and s25["requests"] == [] and s25["business_date"] == "2026-10-01"
    assert [x["code"] for x in s26["requests"]] == ["NP-2026-000915"]
    assert g.get("/api/leave/summary", params={"year": "abc"}).status_code == 422
    assert g.get("/api/leave/summary", params={"year": 1800}).status_code == 422
    assert "PAST_LEAVE_DATE" in _codes(g.new_leave(leave_type="ANNUAL", start_date="2025-10-05", end_date="2025-10-05", reason="x"))


# ---------------- T66: hình thức chế độ chưa hỗ trợ ----------------

def test_T66_regime_types_recognized_not_deducted(api):
    an = api("nv.an")
    # Từ v7 (02/10/2026) nghỉ ốm của bản thân (SICK) đã có quy tắc theo Luật BHXH 2024 — xem test_sick_leave_bhxh.py.
    c = chat(an, "Con tôi bị ốm, tôi xin nghỉ từ 05/10/2026 đến 06/10/2026")
    assert "Con Ốm" in c["reply"] and "Không trừ phép năm" in c["reply"] and c["ui_events"] == [] and _drafts("u_nv01") == 0
    for lt in ("CHILD_SICK", "MATERNITY", "COMPENSATORY_OFF", "CONVALESCENCE"):
        r = an.new_leave(leave_type=lt, start_date="2026-10-05", end_date="2026-10-06", reason="x")
        assert _codes(r) == {"LEAVE_TYPE_NOT_SUPPORTED"} and r["status"] == "DRAFT"
        assert r["last_validation"]["computed"]["deduct_annual_balance"] is False
    # RUI-05: không áp quy tắc ngày quá khứ của phép năm cho chế độ chưa khảo sát (vẫn chặn bằng review)
    m = an.new_leave(leave_type="MATERNITY", start_date="2026-09-20", end_date="2026-09-30", reason="x")
    assert "PAST_LEAVE_DATE" not in _codes(m) and "LEAVE_TYPE_NOT_SUPPORTED" in _codes(m)
    labels = {x["code"]: (x["label"], x["workflow_status"]) for x in an.get("/api/leave/options").json()["leave_types"]}
    assert len(labels) == 12 and labels["CHILD_SICK"] == ("Con Ốm", "not_supported") and labels["PERSONAL_PAID"][1] == "supported"
    assert all(x["external_code"] is None for x in an.get("/api/leave/options").json()["leave_types"])


# ---------------- T67: địa điểm ----------------

def test_T67_location_required_not_guessed(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x", location_id=None)
    assert r["last_validation"]["readiness"] == "READY_TO_PREFILL" and "location_id" in r["last_validation"]["missing_for_submit"]
    assert an.submit(r).status_code == 409
    c = chat(an, "Đăng ký nghỉ phép từ 12/10/2026 đến 13/10/2026, lý do: việc nhà")
    d = _cur(an, c["ui_events"][0]["draft_id"])
    assert "location_id" not in d["data"] and "location_id" in d["last_validation"]["missing_for_submit"]
    bad = an.new_leave(leave_type="ANNUAL", start_date="2026-10-20", end_date="2026-10-20", reason="x", location_id="LOC-KHONGCO")
    assert "UNKNOWN_LOCATION" in _codes(bad)
    assert [x["id"] for x in an.get("/api/leave/options").json()["locations"]] == ["LOC-NGOAI-TINH", "LOC-NOI-TINH", "LOC-NUOC-NGOAI"]


# ---------------- T68: tuyến hai cấp ----------------

def test_T68_two_level_route_server_enforced(api):
    an = api("nv.an")
    base = dict(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    ok = an.new_leave(**base)
    assert [(s["position"], s["approver_id"]) for s in ok["last_validation"]["computed"]["route"]] == [("DEPT_LEAD", "u_ld01"), ("COMPANY_LEAD", "u_gd01")]
    for f, v in (("company_approver_id", "u_ld02"), ("dept_approver_id", "u_ld02"), ("dept_approver_id", "u_nv01"),
                 ("company_approver_id", "u_nv02")):
        r = an.new_leave(**base, **{f: v})
        assert _issue(r, "APPROVER_NOT_IN_POSITION")["field"] == f and r["status"] == "DRAFT"
    assert an.post("/api/requests", {"procedure": "leave", "data": {**base, "route": []}}).status_code == 422  # không bỏ cấp bằng payload
    p = an.new_leave(**{**base, "start_date": "2026-10-07", "end_date": "2026-10-07"}, company_approver_id="u_pgd01")
    assert p["last_validation"]["computed"]["route"][1]["approver_id"] == "u_pgd01"
    an.submit(p)
    cur = _cur(an, p["id"])
    api("ld.hoa").post(f"/api/approvals/{p['id']}/decide", {"decision": "APPROVE", "expected_version": cur["version"]})
    cur = _cur(an, p["id"])
    assert api("giamdoc").post(f"/api/approvals/{p['id']}/decide", {"decision": "APPROVE", "expected_version": cur["version"]}).status_code in (403, 404)
    assert api("phogiamdoc").post(f"/api/approvals/{p['id']}/decide", {"decision": "APPROVE", "expected_version": cur["version"]}).json()["status"] == "APPROVED"


def test_T68_multiple_company_leads_without_default_ask(api):
    _x("""UPDATE rules SET body = jsonb_set(body, '{steps,1}', (body->'steps'->1) - 'default_user_id')
          WHERE rule_set_id='APP_CONFIG_DEMO@v7' AND id='DEMO-ROUTE-LEAVE-002'""")
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert r["last_validation"]["readiness"] == "READY_TO_PREFILL" and "company_approver_id" in r["last_validation"]["missing_for_submit"]
    opts = an.get("/api/leave/options").json()["approvers"]["options"]["company_approver_id"]
    assert {o["id"] for o in opts} == {"u_gd01", "u_pgd01"}


def test_RUI22_dept_lead_skips_own_level_and_duplicate_needs_review(api):
    m = api("ld.hoa").new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert [s["position"] for s in m["last_validation"]["computed"]["route"]] == ["COMPANY_LEAD"]
    _x("INSERT INTO approver_positions(user_id,position,unit_id) VALUES ('u_gd01','DEPT_LEAD','U-PTPM')")
    _x("DELETE FROM approver_positions WHERE user_id='u_ld01'")
    r = api("nv.an").new_leave(leave_type="ANNUAL", start_date="2026-10-06", end_date="2026-10-06", reason="x")
    assert "ROUTE_DUPLICATE_APPROVER" in _codes(r)


# ---------------- T69: sửa/xóa hồ sơ đã duyệt ----------------

def test_T69_edit_delete_approved_refused_nothing_changes(api):
    g = api("nv.giang")
    rid = "NP-FIXTURE-0915"
    snap = lambda: (_q("SELECT count(*) n FROM leave_allocations WHERE request_id=%s", (rid,))[0]["n"],  # noqa: E731
                    _q("SELECT count(*) n FROM approvals WHERE request_id=%s", (rid,))[0]["n"],
                    _q("SELECT count(*) n FROM request_history WHERE request_id=%s", (rid,))[0]["n"],
                    _q("SELECT data, status, version FROM requests WHERE id=%s", (rid,))[0])
    before = snap()
    v = _cur(g, rid)["version"]
    assert g.patch(f"/api/requests/{rid}", {"expected_version": v, "data": {"reason": "sửa"}}).status_code == 409
    d = g.c.delete(f"/api/requests/{rid}", params={"expected_version": v}, headers={"X-CSRF-Token": g.csrf})
    assert d.status_code == 409 and d.json()["error"]["code"] == "ACTION_NOT_SUPPORTED"
    assert g.post(f"/api/requests/{rid}/cancel", {"expected_version": v}).status_code == 409
    assert snap() == before
    acts = g.get("/api/leave/summary").json()["requests"][0]["actions"]
    assert acts["edit"] is False and acts["delete"] is False and "chưa hỗ trợ" in acts["note"]
    dr = g.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    d2 = g.c.delete(f"/api/requests/{dr['id']}", params={"expected_version": dr["version"]}, headers={"X-CSRF-Token": g.csrf}).json()
    assert d2["status"] == "CANCELLED" and _q("SELECT count(*) n FROM requests WHERE id=%s", (dr["id"],))[0]["n"] == 1


# ---------------- T70: xuất Word từ snapshot ----------------

def _docx_text(b: bytes) -> str:
    with zipfile.ZipFile(io.BytesIO(b)) as z:
        return z.read("word/document.xml").decode()


def test_T70_export_word_from_saved_snapshot_only(api):
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="Lý do đã lưu")
    # Trên form người dùng đang gõ dở "Lý do chưa lưu" (chỉ có ở trình duyệt) → máy chủ không biết, xuất bản đã lưu.
    t = _docx_text(an.get(f"/api/requests/{r['id']}/export.docx").content)
    assert "Lý do đã lưu" in t and "chưa lưu" not in t and f"phiên bản {r['version']}" in t and "05/10/2026" in t
    an.submit(r)
    t2 = _docx_text(an.get(f"/api/requests/{r['id']}/export.docx").content)
    assert "Chờ duyệt" in t2 and "Lãnh đạo phòng" in t2 and "Lãnh đạo công ty" in t2
    assert api("nv.binh").get(f"/api/requests/{r['id']}/export.docx").status_code == 404
    fx = _docx_text(api("nv.giang").get("/api/requests/NP-FIXTURE-0915/export.docx").content)
    assert "Đã được duyệt" in fx and "15/09/2026" in fx


# ---------------- RUI khác ----------------

def test_RUI06_hr_fields_separate(api):
    hp = api("nv.giang").get("/api/leave/summary").json()["hr_profile"]
    assert hp["industry_start_date"] == "2020-09-06" and hp["agency_start_date"] == "2020-09-06"
    assert hp["prior_state_service"] == 0 and hp["prior_state_service_unit"] == "chua_xac_nhan"


def test_RUI25_registered_list_consistent_with_allocations(api):
    s = api("nv.giang").get("/api/leave/summary").json()
    x = s["requests"][0]
    assert x["days_by_source"] == {"CURRENT_YEAR": 3.0} and x["status_label"] == "Đã được duyệt"
    assert s["registered_with_carryover"] == 0 and s["balance"]["totals"]["used"] == 3


def test_migration_mapping_only_when_source_unique(api):
    # nv.giang có 2 nguồn trong 2026: bút toán USE không khai báo nguồn → không tự gán vào phép năm nay
    _x("INSERT INTO leave_ledger(user_id,leave_year,entry_type,days,note) VALUES ('u_nv06',2026,'USE',-1,'cũ, không rõ nguồn')")
    _x("SELECT map_legacy_ledger('APP_CONFIG_DEMO@v5','03-31')")
    m = _q("""SELECT m.status FROM leave_ledger_mapping m JOIN leave_ledger l ON l.id=m.ledger_id
              WHERE l.user_id='u_nv06' AND l.note='cũ, không rõ nguồn'""")
    assert m == [{"status": "unmapped"}]
    r = api("nv.giang").new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-05", reason="x")
    assert "LEDGER_UNMAPPED" in _codes(r) and r["status"] == "DRAFT"
    # nv.an chỉ có 1 nguồn năm 2026: bút toán cũ được gán (nguồn duy nhất)
    assert _q("""SELECT count(*) n FROM leave_ledger_mapping m JOIN leave_ledger l ON l.id=m.ledger_id
                 WHERE l.user_id='u_nv01' AND m.status='mapped'""")[0]["n"] == 2


def test_ledger_journal_consistent_with_allocations(api):
    """Sổ phép (nhật ký) và phân bổ bucket không lệch nhau sau gửi/trả/duyệt."""
    an = api("nv.an")
    r = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="x")
    an.submit(r)
    an.approve_all(api, an, r["id"])
    led = float(_q("SELECT coalesce(sum(days),0) s FROM leave_ledger WHERE user_id='u_nv01' AND leave_year=2026")[0]["s"])
    t = an.get("/api/leave/summary").json()["balance"]["totals"]
    assert led == t["granted"] - t["used"] - t["reserved"] == 3
