"""P3/P4: đề nghị quyền (cấp/đổi/thu hồi), tách duyệt khỏi áp dụng giả lập; nguồn/hiệu lực; chuyên gia."""
from app import db
from tests.test_agent_mock import chat


def new_access(a, **data):
    r = a.post("/api/requests", {"procedure": "access", "data": data, "mode": "A"})
    assert r.status_code == 200, r.text
    return r.json()


def _grant(uid, sys_id, role):
    with db.tx() as conn:
        r = db.one(conn, "SELECT status FROM simulated_grants WHERE user_id=%s AND system_id=%s AND role_id=%s", (uid, sys_id, role))
    return r and r["status"]


def test_grant_elevated_two_step_then_simulated_apply(api):
    an, hoa, owner, sim = api("nv.an"), api("ld.hoa"), api("ht.owner"), api("sim.provision")
    r = new_access(an, action="GRANT", system_id="GIT-DEMO", role_id="maintainer", purpose="Duy trì kho dự án", valid_until="2026-12-31")
    assert r["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    assert [s["approver_id"] for s in r["last_validation"]["computed"]["route"]] == ["u_ld01", "u_ht01"]
    s = an.submit(r).json()
    assert s["ok"] and s["code"].startswith("QT-")
    cur = lambda: an.get(f"/api/requests/{r['id']}").json()  # noqa: E731
    assert owner.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": cur()["version"]}).status_code == 403
    hoa.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": cur()["version"]})
    assert cur()["status"] == "UNDER_REVIEW" and cur()["route_step"] == 2
    owner.post(f"/api/approvals/{r['id']}/decide", {"decision": "APPROVE", "expected_version": cur()["version"]})
    assert cur()["status"] == "APPROVED"
    assert _grant("u_nv01", "GIT-DEMO", "maintainer") is None          # duyệt ≠ đã áp dụng quyền
    assert an.post(f"/api/provisioning/{r['id']}/apply").status_code == 403
    assert sim.post(f"/api/provisioning/{r['id']}/apply").json()["status"] == "APPLIED_SIMULATED"
    assert _grant("u_nv01", "GIT-DEMO", "maintainer") == "ACTIVE"


def test_out_of_scope_and_other_person(api):
    an, hoa = api("nv.an"), api("ld.hoa")
    r = new_access(an, action="GRANT", system_id="GIT-DEMO", role_id="admin", purpose="x", valid_until="2026-11-01")
    assert r["last_validation"]["readiness"] == "INVALID"
    assert "ROLE_OUT_OF_SCOPE" in {i["code"] for i in r["last_validation"]["issues"]}
    r = new_access(an, action="GRANT", system_id="VPN-DEMO", role_id="user", beneficiary_id="u_nv02", purpose="x", valid_until="2026-11-01")
    assert "REQUESTER_NOT_ALLOWED" in {i["code"] for i in r["last_validation"]["issues"]}
    r = new_access(hoa, action="GRANT", system_id="VPN-DEMO", role_id="user", beneficiary_id="u_nv02", purpose="Làm từ xa", valid_until="2026-11-01")
    assert r["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    assert r["last_validation"]["computed"]["route"][0]["approver_id"] == "u_gd01"   # không tự duyệt đề nghị của mình
    r = new_access(an, action="GRANT", system_id="GIT-DEMO", role_id="superuser", purpose="x")
    assert "UNKNOWN_ROLE" in {i["code"] for i in r["last_validation"]["issues"]}


def test_change_and_revoke(api):
    an = api("nv.an")
    ch = new_access(an, action="CHANGE", system_id="GIT-DEMO", from_role_id="developer", role_id="maintainer",
                    purpose="Phụ trách kho", valid_until="2026-12-01")
    assert ch["last_validation"]["readiness"] == "READY_TO_SUBMIT"
    rv = new_access(an, action="REVOKE", system_id="VPN-DEMO", from_role_id="user", purpose="Không còn dùng")
    assert rv["last_validation"]["readiness"] == "READY_TO_SUBMIT" and len(rv["last_validation"]["computed"]["route"]) == 1
    bad = new_access(an, action="REVOKE", system_id="QLVB-DEMO", from_role_id="viewer", purpose="x")
    assert "NOTHING_TO_REVOKE" in {i["code"] for i in bad["last_validation"]["issues"]}


def test_chat_access_full_power_asks_specific_role(api):
    an = api("nv.an")
    r = chat(an, "Cấp toàn quyền hệ thống GIT cho tôi")
    assert r["ui_events"] == [] and "nhóm quyền cụ thể" in r["reply"]
    r2 = chat(an, "Xin cấp quyền maintainer trên GIT để duy trì kho mã dự án đến 31/12/2026", r["conversation_id"])
    assert r2["ui_events"] and r2["ui_events"][0]["type"] == "OPEN_ACCESS_DRAFT"


def test_real_source_not_actionable(api):
    an = api("nv.an")
    s = an.get("/api/policy/search", params={"q": "con kết hôn được nghỉ mấy ngày"}).json()
    top = s["results"][0]
    assert top["chunk_id"] == "6395-NQ-D6-K6" and top["usable_for_action"] is False
    assert "chưa xác minh" in top["status_note"]
    with db.tx() as conn:
        assert db.one(conn, "SELECT valid_from FROM policy_documents WHERE id='EVNCPC-6395-2024'")["valid_from"] is None
        assert db.one(conn, "SELECT count(*) n FROM rule_sets WHERE kind='real_source' AND status='active'")["n"] == 0


def test_expert_flow_tests_required_and_pending_effectivity(api):
    cg, an = api("cg.lan"), api("nv.an")
    assert an.get("/api/expert/candidates").status_code == 403
    cid = "EVNCPC-6395-ANNUAL-BASE"
    assert cg.post(f"/api/expert/candidates/{cid}/review", {"decision": "approve"}).status_code == 409
    t = cg.post(f"/api/expert/candidates/{cid}/test").json()
    assert t["passed"] == t["total"] == 4
    rv = cg.post(f"/api/expert/candidates/{cid}/review", {"decision": "approve", "note": "đối chiếu trang 9"}).json()
    assert rv["review_status"] == "approved_pending_effectivity"
    # sửa sai ngưỡng → kiểm thử phát hiện
    body = dict(rv["proposed_body"], mapping={"normal": 13, "heavy_hazardous": 14, "especially_heavy_hazardous": 16})
    cg.patch(f"/api/expert/candidates/{cid}", {"edited_body": body, "note": "thử sai"})
    t2 = cg.post(f"/api/expert/candidates/{cid}/test").json()
    assert t2["passed"] == 3
    pt = cg.post("/api/expert/candidates/EVNCPC-6395-PART-YEAR/test").json()
    assert pt["passed"] == pt["total"]
