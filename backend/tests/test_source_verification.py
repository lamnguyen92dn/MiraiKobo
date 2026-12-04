"""Xác minh hiệu lực nguồn quy định thật (QĐ 6395: hiệu lực = ngày tiếp nhận hồ sơ đăng ký + 15 ngày).
Đồng hồ nghiệp vụ test: 01/10/2026."""
import base64

from app import db
from app.agent import tools
from app.agent.runtime import fmt_sources
from app.capabilities import dispatcher
from app.services import auth as auth_svc, policy

DOC = "EVNCPC-6395-2024"
PDF = b"%PDF-1.4\n% giay xac nhan tiep nhan (gia lap)\n%%EOF"
GOOD = {"receipt_date": "2024-10-01", "receipt_ref": "123/GXN-SLĐTBXH", "receiving_agency": "Sở Lao động – Thương binh và Xã hội (giả lập)",
        "confirm": True}


def P(a):
    return auth_svc.principal_from_token(a.c.cookies.get("tthc_session"))


def src(a):
    return next(d for d in a.get("/api/expert/sources").json() if d["id"] == DOC)


def doc_row():
    with db.tx() as conn:
        return db.one(conn, "SELECT valid_from, effective_date_status FROM policy_documents WHERE id=%s", (DOC,))


def approve_candidate(cg, cid="EVNCPC-6395-ANNUAL-BASE"):
    cg.post(f"/api/expert/candidates/{cid}/test")
    return cg.post(f"/api/expert/candidates/{cid}/review", {"decision": "approve"}).json()["review_status"]


def test_initial_state_and_who_can_verify(api):
    cg, an = api("cg.lan"), api("nv.an")
    d = src(cg)
    assert d["effectivity"]["state"] == "NEEDS_VERIFICATION" and d["verifiable"] and d["effectivity_rule"]["offset_days"] == 15
    assert d["effectivity_clause"]["id"] == "6395-QD-D2" and "15 ngày" in d["effectivity_clause"]["text_verified"]
    # nhân viên: không vào được trang/API xác minh, nhưng Tổng quan vẫn thấy trạng thái
    assert an.get("/api/expert/sources").status_code == 403
    assert an.post(f"/api/expert/sources/{DOC}/verify", GOOD).status_code == 403
    st = an.get("/api/system/status").json()
    assert next(x for x in st["policy_documents"] if x["id"] == DOC)["effectivity"]["label"] == "Cần xác minh hiệu lực"
    # menu theo catalog: chỉ người có rules.verify_source thấy trang Hiệu lực nguồn
    route = "/chuyen-gia/hieu-luc-nguon"
    assert route in {m["route"] for m in cg.get("/api/capabilities/effective").json()["menu"]}
    assert route not in {m["route"] for m in an.get("/api/capabilities/effective").json()["menu"]}


def test_validation_errors(api):
    cg = api("cg.lan")
    r = cg.post(f"/api/expert/sources/{DOC}/verify", {"confirm": True})
    assert r.status_code == 422 and {x["field"] for x in r.json()["error"]["details"]} == {"receipt_date", "receipt_ref", "receiving_agency"}
    assert cg.post(f"/api/expert/sources/{DOC}/verify", {**GOOD, "receipt_date": "2026-10-02"}).json()["error"]["field"] == "receipt_date"  # sau hôm nay
    assert cg.post(f"/api/expert/sources/{DOC}/verify", {**GOOD, "receipt_date": "2024-09-01"}).json()["error"]["field"] == "receipt_date"  # trước ngày ban hành
    assert cg.post(f"/api/expert/sources/{DOC}/verify", {**GOOD, "confirm": False}).json()["error"]["code"] == "CONFIRM_REQUIRED"
    bad_type = {**GOOD, "attachment": {"name": "x.exe", "type": "application/x-msdownload", "content_base64": base64.b64encode(b"MZ").decode()}}
    assert cg.post(f"/api/expert/sources/{DOC}/verify", bad_type).json()["error"]["field"] == "attachment"
    fake_pdf = {**GOOD, "attachment": {"name": "a.pdf", "type": "application/pdf", "content_base64": base64.b64encode(b"<html>").decode()}}
    assert "không khớp" in cg.post(f"/api/expert/sources/{DOC}/verify", fake_pdf).json()["error"]["message"]
    assert cg.post("/api/expert/sources/APP_CONFIG_DEMO/verify", GOOD).json()["error"]["code"] == "NOT_VERIFIABLE"
    assert doc_row()["valid_from"] is None   # không lần nào ghi được


def test_verify_effective_then_revoke(api):
    cg = api("cg.lan")
    assert approve_candidate(cg) == "approved_pending_effectivity"
    before = policy.search(P(cg), "nghỉ hằng năm 12 ngày làm việc", use_vector=False)["results"]
    assert not any(x["usable_for_action"] for x in before if x["document_id"] == DOC)
    att = {"name": "giay-xac-nhan.pdf", "type": "application/pdf", "content_base64": base64.b64encode(PDF).decode()}
    r = cg.post(f"/api/expert/sources/{DOC}/verify", {**GOOD, "note": "đối chiếu bản gốc", "attachment": att}).json()
    assert r["valid_from"] == "2024-10-16" and r["effectivity"]["state"] == "EFFECTIVE" and r["candidates_moved"] == 1
    assert doc_row() == {"valid_from": __import__("datetime").date(2024, 10, 16), "effective_date_status": "verified"}
    with db.tx() as conn:
        assert db.one(conn, "SELECT review_status FROM rule_candidates WHERE id='EVNCPC-6395-ANNUAL-BASE'")["review_status"] == "approved"
        ev = db.one(conn, "SELECT actor_id, decision, params_redacted FROM audit_events WHERE event_type='SOURCE_VERIFIED'")
        # bộ quy tắc nguồn thật vẫn không tự kích hoạt
        assert db.one(conn, "SELECT count(*) n FROM rule_sets WHERE kind='real_source' AND status='active'")["n"] == 0
    assert ev["actor_id"] == "u_cg01" and ev["decision"] == "2024-10-16" and ev["params_redacted"]["has_attachment"] is True
    after = policy.search(P(cg), "nghỉ hằng năm 12 ngày làm việc", use_vector=False)["results"]
    hit = next(x for x in after if x["document_id"] == DOC)
    assert hit["usable_for_action"] and "16/10/2024" in hit["status_note"]
    assert "có hiệu lực từ 16/10/2024" in fmt_sources([{"rule_id": "R1", "derived_from": {"document_id": DOC, "article": "6", "pdf_page": 9}}])
    # tệp căn cứ: tải lại đúng nội dung; người không có quyền không tải được
    v = r["active_verification"]
    assert v["attachment_bytes"] == len(PDF) and "attachment" not in v
    dl = cg.get(f"/api/expert/sources/verifications/{v['id']}/attachment")
    assert dl.status_code == 200 and dl.content == PDF and dl.headers["content-type"] == "application/pdf"
    assert api("nv.an").get(f"/api/expert/sources/verifications/{v['id']}/attachment").status_code == 403
    # đã xác minh → không ghi đè; phải thu hồi (có lý do) trước
    assert cg.post(f"/api/expert/sources/{DOC}/verify", GOOD).json()["error"]["code"] == "ALREADY_VERIFIED"
    assert cg.post(f"/api/expert/sources/{DOC}/revoke-verification", {}).status_code == 422
    rv = cg.post(f"/api/expert/sources/{DOC}/revoke-verification", {"reason": "nhập nhầm số giấy"}).json()
    assert rv["effectivity"]["state"] == "NEEDS_VERIFICATION" and rv["candidates_moved"] == 1
    assert doc_row() == {"valid_from": None, "effective_date_status": "requires_registration_receipt"}
    assert [h["status"] for h in rv["history"]] == ["revoked"]
    # xác minh lại với căn cứ đúng: lịch sử giữ cả bản đã thu hồi
    r2 = cg.post(f"/api/expert/sources/{DOC}/verify", {**GOOD, "receipt_ref": "124/GXN"}).json()
    assert [h["status"] for h in r2["history"]] == ["active", "revoked"] and r2["active_verification"]["attachment_name"] is None


def test_verified_but_not_yet_effective(api):
    cg = api("cg.lan")
    r = cg.post(f"/api/expert/sources/{DOC}/verify", {**GOOD, "receipt_date": "2026-09-26"}).json()
    assert r["valid_from"] == "2026-10-11" and r["effectivity"]["state"] == "VERIFIED_NOT_YET_EFFECTIVE"
    hit = next(x for x in policy.search(P(cg), "nghỉ hằng năm", use_vector=False)["results"] if x["document_id"] == DOC)
    assert not hit["usable_for_action"] and "chưa tới ngày" in hit["status_note"]


def test_agent_reads_status_and_never_verifies(api):
    an, cg = api("nv.an"), api("cg.lan")
    c = an.post("/api/chat", {"message": "Nội quy 6395 đã có hiệu lực chưa?", "mode": "C", "ui_context": {"screen": "DASHBOARD"}}).json()
    assert [t["operation_id"] for t in c["trace"] if t["tool"] == "execute_operation"] == ["sources.list_status"]
    assert "Cần xác minh hiệu lực" in c["reply"] and "trang 'Hiệu lực nguồn'" in c["reply"]
    ctx = tools.ToolContext(P(cg), "HT-SV", "C", "test", 1, ui_context={"adapters": {"sources.page_adapter": "1.0.0"}})
    caps = dispatcher.discover(ctx, "xác minh hiệu lực nguồn")["data"]["capabilities"]
    assert caps[0]["capability_id"] == "sources.effectivity"
    assert tools.run_operation(ctx, "sources.verify")["error"]["code"] == "HUMAN_ONLY"
    o = cg.post("/api/chat", {"message": "Mở trang xác minh hiệu lực nguồn", "mode": "C",
                              "ui_context": {"screen": "DASHBOARD", "adapters": {"sources.page_adapter": "1.0.0"}}}).json()
    assert [(e["type"], e["target_screen"]) for e in o["ui_events"]] == [("NAVIGATE", "SOURCE_VERIFY")]
    # nhân viên không có trang xác minh: không mở được
    assert tools.run_operation(tools.ToolContext(P(an), "HT-SV2", "C", "test", 1), "sources.open_verification")["error"]["code"] == "UNSUPPORTED"
    assert doc_row()["valid_from"] is None
