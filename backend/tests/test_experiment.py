"""Hạ tầng thực nghiệm: phiên do người điều phối tạo, điều kiện áp từ máy chủ, mốc nhiệm vụ,
bộ quy tắc nháp, trích rút LLM (giả lập lời gọi), kiểm thử chấp nhận ẩn."""
import json

from app import db
from app.services import expert


def _session(api, **kw):
    nc = api("nghiencuu")
    r = nc.post("/api/experiment/sessions", {"kind": "user_study", "participant_code": "P05", "condition": "A",
                                             "username": "nv.an", "task_code": "T1", **kw})
    assert r.status_code == 200, r.text
    return nc, r.json()


def test_participant_cannot_manage_sessions(api):
    r = api("nv.an").post("/api/experiment/sessions", {"participant_code": "P01", "condition": "A", "username": "nv.an"})
    assert r.status_code == 403


def test_condition_enforced_by_server(api):
    nc, s = _session(api)
    an = api("nv.an")
    cur = an.get("/api/experiment/current").json()["session"]
    assert cur["condition"] == "A" and cur["participant_code"] == "P05" and cur["task_code"] == "T1"
    # trình duyệt xin chế độ C nhưng phiên đang ở A: trợ lý tắt
    assert an.get("/api/capabilities/effective?mode=C").json()["agent_enabled"] is False
    assert nc.patch(f"/api/experiment/sessions/{s['id']}", {"condition": "C"}).status_code == 200
    assert an.get("/api/capabilities/effective?mode=A").json()["agent_enabled"] is True
    r = an.post("/api/chat", {"message": "Tôi còn bao nhiêu ngày phép?", "mode": "A"})
    assert r.status_code == 200, r.text
    with db.tx() as conn:
        conv = db.one(conn, "SELECT mode FROM conversations WHERE id=%s", (r.json()["conversation_id"],))
        tagged = db.one(conn, "SELECT count(*) AS n FROM audit_events WHERE run_id=%s", (s["id"],))["n"]
    assert conv["mode"] == "C" and tagged > 0


def test_task_timing_ends_on_user_submit(api):
    nc, s = _session(api)
    an = api("nv.an")
    assert an.post("/api/experiment/task/start").status_code == 200
    assert an.post("/api/experiment/task/start").status_code == 409          # không chạy chồng
    assert nc.patch(f"/api/experiment/sessions/{s['id']}", {"condition": "B"}).status_code == 409  # không đổi giữa nhiệm vụ
    req = an.new_leave(leave_type="ANNUAL", start_date="2026-10-05", end_date="2026-10-06", reason="Việc gia đình")
    assert an.submit(req).status_code == 200
    with db.tx() as conn:
        t = db.one(conn, "SELECT * FROM experiment_task_runs WHERE session_id=%s", (s["id"],))
    assert t["end_kind"] == "SUBMITTED" and t["request_id"] == req["id"] and t["duration_ms"] >= 0
    csv = nc.get("/api/experiment/export.csv?participant=P05").text
    assert "P05" in csv and "SUBMITTED" in csv and ",A,T1," in csv
    assert nc.post(f"/api/experiment/sessions/{s['id']}/end").status_code == 200
    assert an.get("/api/experiment/current").json()["session"] is None


def _rule_session(api, condition, tmp_path, monkeypatch):
    monkeypatch.setattr(expert, "ACCEPT_DIR", tmp_path)
    (tmp_path / "x.jsonl").write_text("\n".join(json.dumps(c, ensure_ascii=False) for c in [
        {"name": "con kết hôn 3 ngày", "user": "nv.an", "data": {"leave_type": "PERSONAL_PAID", "personal_event": "CHILD_MARRIAGE",
         "start_date": "2026-10-05", "end_date": "2026-10-07", "reason": "x", "location_id": "LOC-NOI-TINH"},
         "expect": {"issue_codes_absent": ["PERSONAL_DAYS_EXCEEDED"], "entitlement_days": 3}},
    ]), encoding="utf-8")
    nc = api("nghiencuu")
    r = nc.post("/api/experiment/sessions", {"kind": "rule_update", "participant_code": "U1", "condition": condition,
                                             "username": "cg.lan", "task_code": "X", "acceptance_file": "x.jsonl"})
    assert r.status_code == 200, r.text
    return nc, r.json(), api("cg.lan")


def test_manual_update_flow(api, tmp_path, monkeypatch):
    nc, s, lan = _rule_session(api, "MANUAL", tmp_path, monkeypatch)
    assert lan.post("/api/expert/extract", {"rule_id": "DEMO-PERSONAL-001", "change_text": "x"}).status_code == 403
    assert lan.post("/api/experiment/task/start").status_code == 200
    body = next(r for rs in lan.get("/api/expert/rulesets").json() if rs["status"] == "active" for r in rs["rules"]
                if r["id"] == "DEMO-PERSONAL-001")["body"]
    bad = lan.post("/api/expert/rulesets/draft", {"rule_id": "DEMO-PERSONAL-001", "body": {"events": {}, "thua": 1}})
    assert bad.status_code == 422
    rs_id = lan.post("/api/expert/rulesets/draft", {"rule_id": "DEMO-PERSONAL-001", "body": body}).json()["rule_set_id"]
    assert lan.post(f"/api/expert/rulesets/{rs_id}/acceptance").json() == {"rule_set_id": rs_id, "passed": 0, "total": 1}
    body["events"]["CHILD_MARRIAGE"]["days"] = 3
    again = lan.post("/api/expert/rulesets/draft", {"rule_id": "DEMO-PERSONAL-001", "body": body, "source_ref": "Văn bản X (giả lập)"})
    assert again.json()["rule_set_id"] == rs_id                               # cập nhật cùng bộ nháp
    assert lan.post(f"/api/expert/rulesets/{rs_id}/acceptance").json()["passed"] == 1
    assert lan.post(f"/api/expert/rulesets/{rs_id}/activate", {"note": "thử"}).status_code == 200
    with db.tx() as conn:
        t = db.one(conn, "SELECT * FROM experiment_task_runs WHERE session_id=%s", (s["id"],))
    assert t["end_kind"] == "RULESET_ACTIVATED" and t["rule_set_id"] == rs_id


def test_assisted_extraction_saves_raw_output(api, tmp_path, monkeypatch):
    from app import llm
    nc, s, lan = _rule_session(api, "ASSISTED", tmp_path, monkeypatch)
    cur = next(r for rs in lan.get("/api/expert/rulesets").json() if rs["status"] == "active" for r in rs["rules"]
               if r["id"] == "DEMO-PERSONAL-001")["body"]
    new = json.loads(json.dumps(cur))
    new["events"]["CHILD_MARRIAGE"]["days"] = 3
    monkeypatch.setattr(llm, "chat", lambda *a, **k: {"choices": [{"message": {"content": "```json\n" + json.dumps(new) + "\n```"}}]})
    r = lan.post("/api/expert/extract", {"rule_id": "DEMO-PERSONAL-001", "change_text": "Con kết hôn được nghỉ 03 ngày."}).json()
    assert r["error"] is None and r["body"]["events"]["CHILD_MARRIAGE"]["days"] == 3
    with db.tx() as conn:
        x = db.one(conn, "SELECT * FROM rule_extractions WHERE id=%s", (r["extraction_id"],))
    assert x["session_id"] == s["id"] and "```json" in x["raw_output"] and x["prompt_version"] == "rule_extract_v1"
    monkeypatch.setattr(llm, "chat", lambda *a, **k: {"choices": [{"message": {"content": '{"events": 1}'}}]})
    assert lan.post("/api/expert/extract", {"rule_id": "DEMO-PERSONAL-001", "change_text": "x"}).json()["error"]
