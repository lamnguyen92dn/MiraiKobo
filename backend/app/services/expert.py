"""Màn hình chuyên gia quy định: xem ứng viên cạnh đoạn nguồn, sửa, kiểm thử, duyệt; kích hoạt snapshot demo.
Ứng viên từ nguồn thật chưa xác minh hiệu lực chỉ có thể ở 'approved_pending_effectivity', không kích hoạt."""
from __future__ import annotations

import datetime as dt
import math

from .. import db
from ..db import J
from ..domain.rules_engine import RuleSchemaError
from ..errors import AppError, NOT_AUTHORIZED, NOT_FOUND
from . import audit
from .auth import Principal


def _need(p: Principal) -> None:
    from .authz import require_tx
    require_tx(p, "rules.manage", "Chỉ chuyên gia quy định")
    if False:
        raise AppError(NOT_AUTHORIZED, "Chỉ chuyên gia quy định", 403)


def list_candidates(p: Principal) -> list[dict]:
    _need(p)
    with db.tx() as conn:
        return db.all_(conn, "SELECT id, document_id, chunk_ids, rule_kind, review_status, proposed_by, reviewed_at FROM rule_candidates ORDER BY id")


def get_candidate(p: Principal, cid: str) -> dict:
    _need(p)
    with db.tx() as conn:
        c = db.one(conn, "SELECT * FROM rule_candidates WHERE id=%s", (cid,))
        if c is None:
            raise AppError(NOT_FOUND, "Không có ứng viên", 404)
        chunks = db.all_(conn, """SELECT id, heading, article, clause, point, pdf_page, text_verified, text_ocr, verification
                                  FROM policy_chunks WHERE id = ANY(%s)""", (c["chunk_ids"],))
        doc = db.one(conn, "SELECT id, title, valid_from, effective_date_status, file_ref FROM policy_documents WHERE id=%s", (c["document_id"],))
    return {**c, "chunks": chunks, "document": doc}


def _eval_candidate(kind: str, body: dict, inp: dict):
    """Bộ chạy giới hạn theo rule_kind; không thực thi chuỗi công thức."""
    if kind == "entitlement_calculation":
        if not inp.get("full_year_service"):
            return None
        return body["mapping"].get(inp.get("verified_work_condition"))
    if kind == "seniority_bonus":
        y = inp.get("recognized_service_years")
        return "NEEDS_REVIEW" if y is None else math.floor(float(y) / 5)
    if kind == "part_year_entitlement":
        if "counted_months" in inp:
            v = (inp["base_days"] + inp.get("seniority_days", 0)) / 12 * inp["counted_months"]
            return round(v, 6) if body.get("rounding") is None else v
        return "month_counted" if inp["worked_plus_paid_leave_days"] >= 0.5 * inp["normal_working_days_in_month"] else "month_not_counted"
    if kind == "personal_paid_entitlement":
        return body["events"].get(inp.get("event"))
    if kind == "carryover_agreement":
        if inp.get("agreement") != "agreed":
            return "no_carryover"
        return "allowed_up_to_3_years" if inp.get("years", 0) <= body.get("max_years_combined", 0) else "exceeds_limit"
    if kind == "effectivity":
        r = inp.get("registration_receipt_date")
        return None if r is None else (dt.date.fromisoformat(r) + dt.timedelta(days=15)).isoformat()
    raise RuleSchemaError(f"rule_kind không hỗ trợ: {kind}")


def run_tests(p: Principal, cid: str) -> dict:
    _need(p)
    with db.tx() as conn:
        c = db.one(conn, "SELECT * FROM rule_candidates WHERE id=%s FOR UPDATE", (cid,))
        if c is None:
            raise AppError(NOT_FOUND, "Không có ứng viên", 404)
        body = c["edited_body"] or c["proposed_body"]
        results = []
        for t in c["test_cases"]:
            try:
                got = _eval_candidate(c["rule_kind"], body, t["input"])
                ok = (abs(got - t["expect"]) < 1e-6) if isinstance(got, float) and isinstance(t["expect"], (int, float)) else got == t["expect"]
            except (RuleSchemaError, KeyError, TypeError, ValueError) as e:
                got, ok = f"lỗi: {e}", False
            results.append({"name": t["name"], "expect": t["expect"], "got": got, "pass": ok})
        summary = {"passed": sum(r["pass"] for r in results), "total": len(results), "results": results,
                   "body": "edited" if c["edited_body"] else "proposed", "at": dt.datetime.now(dt.timezone.utc).isoformat()}
        conn.execute("UPDATE rule_candidates SET last_test_result=%s WHERE id=%s", (J(summary), cid))
        audit.log(conn, "RULE_TESTED", "expert", actor_id=p.id, reason=cid, decision=f"{summary['passed']}/{summary['total']}")
        return summary


def edit(p: Principal, cid: str, edited_body: dict, note: str | None) -> dict:
    _need(p)
    with db.tx() as conn:
        c = db.one(conn, "SELECT * FROM rule_candidates WHERE id=%s FOR UPDATE", (cid,))
        if c is None:
            raise AppError(NOT_FOUND, "Không có ứng viên", 404)
        hist = c["history"] + [{"at": dt.datetime.now(dt.timezone.utc).isoformat(), "by": p.id, "action": "edit",
                                "before": c["edited_body"] or c["proposed_body"], "note": note}]
        conn.execute("""UPDATE rule_candidates SET edited_body=%s, history=%s, review_status='pending_business_review',
                        last_test_result=NULL WHERE id=%s""", (J(edited_body), J(hist), cid))
        audit.log(conn, "RULE_EDITED", "expert", actor_id=p.id, reason=cid)
    return get_candidate(p, cid)


def review(p: Principal, cid: str, decision: str, note: str | None) -> dict:
    _need(p)
    with db.tx() as conn:
        c = db.one(conn, "SELECT * FROM rule_candidates WHERE id=%s FOR UPDATE", (cid,))
        if c is None:
            raise AppError(NOT_FOUND, "Không có ứng viên", 404)
        doc = db.one(conn, "SELECT valid_from, effective_date_status FROM policy_documents WHERE id=%s", (c["document_id"],))
        if decision == "approve":
            t = c["last_test_result"]
            if not t or t["passed"] != t["total"]:
                raise AppError("TESTS_REQUIRED", "Cần chạy kiểm thử và đạt toàn bộ trước khi duyệt", 409)
            status = "approved" if doc["valid_from"] is not None else "approved_pending_effectivity"
        elif decision == "reject":
            status = "rejected"
        elif decision == "needs_review":
            status = "needs_review"
        else:
            raise AppError("BAD_DECISION", "Quyết định không hợp lệ", 422)
        hist = c["history"] + [{"at": dt.datetime.now(dt.timezone.utc).isoformat(), "by": p.id, "action": decision, "note": note}]
        conn.execute("""UPDATE rule_candidates SET review_status=%s, reviewer_id=%s, reviewed_at=now(), review_note=%s, history=%s
                        WHERE id=%s""", (status, p.id, note, J(hist), cid))
        audit.log(conn, "RULE_REVIEWED", "expert", actor_id=p.id, reason=cid, decision=status)
    return get_candidate(p, cid)


def list_rule_sets(p: Principal) -> list[dict]:
    _need(p)
    with db.tx() as conn:
        rs = db.all_(conn, "SELECT * FROM rule_sets ORDER BY code, version")
        for r in rs:
            r["rules"] = db.all_(conn, "SELECT id, rule_kind, body, source, review_status FROM rules WHERE rule_set_id=%s ORDER BY id", (r["id"],))
    return rs


def activate_rule_set(p: Principal, rs_id: str, note: str | None) -> dict:
    """Kích hoạt snapshot demo mới (thí nghiệm cập nhật). Bản cũ chuyển 'superseded';
    hồ sơ đã VALIDATED theo bản cũ sẽ bị chặn khi gửi và phải kiểm tra lại."""
    _need(p)
    with db.tx() as conn:
        rs = db.one(conn, "SELECT * FROM rule_sets WHERE id=%s FOR UPDATE", (rs_id,))
        if rs is None:
            raise AppError(NOT_FOUND, "Không có bộ quy tắc", 404)
        if rs["kind"] != "demo_snapshot":
            raise AppError("REAL_SOURCE_NOT_ACTIVATABLE", "Nguồn thật chưa xác minh hiệu lực không được kích hoạt", 409)
        if rs["status"] == "active":
            return rs
        if rs["status"] == "inactive":
            raise AppError("RULESET_DEPRECATED", "Bộ quy tắc đã ngừng dùng (ví dụ v2: điều kiện không giới hạn loại nghỉ); dùng bản thay thế", 409)
        missing = [k for k in ("submission_temporal", "access_temporal")
                   if not db.one(conn, "SELECT 1 FROM rules WHERE rule_set_id=%s AND rule_kind=%s", (rs_id, k))]
        if missing:  # POLICY-06: không kích hoạt bộ thiếu chính sách thời gian (gate vẫn dùng mặc định, nhưng ghi rõ)
            raise AppError("RULESET_INCOMPLETE", f"Bộ quy tắc thiếu rule bắt buộc: {', '.join(missing)}", 409)
        conn.execute("UPDATE rule_sets SET status='superseded' WHERE code=%s AND status='active'", (rs["code"],))
        conn.execute("UPDATE rules SET review_status='approved_in_demo' WHERE rule_set_id=%s", (rs_id,))
        conn.execute("UPDATE rule_sets SET status='active', activated_by=%s, activated_at=now() WHERE id=%s", (p.id, rs_id))
        stale = db.all_(conn, """SELECT id, version FROM requests WHERE status='VALIDATED'
                                 AND last_validation->>'rule_set_id' IS DISTINCT FROM %s FOR UPDATE""", (rs_id,))
        for r in stale:  # giữ lịch sử từng hồ sơ bị vô hiệu xác nhận (POLICY-07)
            conn.execute("""INSERT INTO request_history(request_id,from_status,to_status,actor_id,actor_kind,version,note)
                            VALUES (%s,'VALIDATED','DRAFT',%s,'system',%s,%s)""", (r["id"], p.id, r["version"], f"kích hoạt {rs_id}: cần kiểm tra lại"))
        n = conn.execute("UPDATE requests SET status='DRAFT', validated_version=NULL WHERE id = ANY(%s)",
                         ([r["id"] for r in stale],)).rowcount
        audit.log(conn, "RULESET_ACTIVATED", "expert", actor_id=p.id, rule_set_id=rs_id, reason=note,
                  params_redacted={"invalidated_validated_requests": n})
        from .experiment import on_ruleset_activated
        on_ruleset_activated(conn, p.id, rs_id)
        return {**db.one(conn, "SELECT * FROM rule_sets WHERE id=%s", (rs_id,)), "invalidated_validated_requests": n}


# ---------------- Thí nghiệm cập nhật quy định ----------------
# Bộ quy tắc NHÁP = bản sao bộ đang hiệu lực, thay thân một quy tắc; chạy kiểm thử chấp nhận ẩn trên bản nháp; kích hoạt
# bằng activate_rule_set như mọi phiên bản khác (hồ sơ VALIDATED theo bản cũ phải kiểm tra lại).
import json as _json  # noqa: E402
import os as _os  # noqa: E402
import pathlib as _pathlib  # noqa: E402
import re as _re  # noqa: E402
import time as _time  # noqa: E402

EXTRACT_PROMPT_VERSION = "rule_extract_v1"
ACCEPT_DIR = _pathlib.Path(_os.environ.get("TTHC_ACCEPTANCE_DIR",
                                           str(_pathlib.Path(__file__).resolve().parents[3] / "evaluation" / "update_exp")))


def _active_demo(conn) -> dict:
    rs = db.one(conn, "SELECT * FROM rule_sets WHERE code='APP_CONFIG_DEMO' AND status='active'")
    if rs is None:
        raise AppError(NOT_FOUND, "Không có bộ quy tắc đang hiệu lực", 404)
    return rs


def _same_shape(old, new, path="") -> str | None:
    """Thân quy tắc mới phải giữ cấu trúc: cùng khóa cấp 1, cùng kiểu giá trị. Bên trong từ điển con được thêm/bớt mục."""
    if not isinstance(new, dict):
        return "Thân quy tắc phải là một đối tượng JSON"
    if set(old) != set(new):
        return f"Khóa cấp 1 phải giữ nguyên: thiếu {sorted(set(old) - set(new))}, thừa {sorted(set(new) - set(old))}"
    for k in old:
        if type(old[k]) is not type(new[k]) and not (isinstance(old[k], (int, float)) and isinstance(new[k], (int, float))) \
                and old[k] is not None and new[k] is not None:
            return f"Kiểu giá trị của '{k}' đổi từ {type(old[k]).__name__} sang {type(new[k]).__name__}"
    return None


def draft_rule_set(p: Principal, rule_id: str, body: dict, note: str | None, source_ref: str | None) -> dict:
    """Tạo (hoặc cập nhật) bộ nháp v(n+1) từ bộ đang hiệu lực với thân mới cho rule_id."""
    _need(p)
    with db.tx() as conn:
        base = _active_demo(conn)
        draft = db.one(conn, """SELECT * FROM rule_sets WHERE code='APP_CONFIG_DEMO' AND status='pending_review'
                                AND assumptions LIKE %s ORDER BY version DESC LIMIT 1 FOR UPDATE""", (f"[nháp từ {base['id']}]%",))
        if draft is None:
            ver = db.one(conn, "SELECT max(version) AS v FROM rule_sets WHERE code='APP_CONFIG_DEMO'")["v"] + 1
            rs_id = f"APP_CONFIG_DEMO@v{ver}"
            conn.execute("""INSERT INTO rule_sets(id,code,version,kind,status,valid_from,valid_to,assumptions)
                            VALUES (%s,'APP_CONFIG_DEMO',%s,'demo_snapshot','pending_review',%s,%s,%s)""",
                         (rs_id, ver, base["valid_from"], base["valid_to"], f"[nháp từ {base['id']}] {note or ''}".strip()))
            conn.execute("""INSERT INTO rules(id,rule_set_id,rule_kind,body,source,review_status)
                            SELECT id,%s,rule_kind,body,source,review_status FROM rules WHERE rule_set_id=%s""", (rs_id, base["id"]))
            draft = db.one(conn, "SELECT * FROM rule_sets WHERE id=%s", (rs_id,))
        old = db.one(conn, "SELECT * FROM rules WHERE rule_set_id=%s AND id=%s FOR UPDATE", (draft["id"], rule_id))
        if old is None:
            raise AppError(NOT_FOUND, "Không có quy tắc trong bộ nháp", 404)
        base_rule = db.one(conn, "SELECT body FROM rules WHERE rule_set_id=%s AND id=%s", (base["id"], rule_id))
        err = _same_shape(base_rule["body"] if base_rule else old["body"], body)
        if err:
            raise AppError("RULE_SHAPE", err, 422)
        src = dict(old["source"] or {})
        if source_ref:
            src["change_ref"] = source_ref[:300]
        src["note"] = (f"{src.get('note', '')} · sửa trong bộ nháp {draft['id']}: {note or ''}").strip(" ·:")
        conn.execute("UPDATE rules SET body=%s, source=%s WHERE rule_set_id=%s AND id=%s",
                     (J(body), J(src), draft["id"], rule_id))
        audit.log(conn, "RULESET_DRAFT_SAVED", "expert", actor_id=p.id, rule_set_id=draft["id"], reason=rule_id)
        return {"rule_set_id": draft["id"], "base": base["id"], "rule_id": rule_id, "body": body}


def extract_rule(p: Principal, rule_id: str, change_text: str) -> dict:
    """LLM đọc văn bản thay đổi + thân quy tắc hiện hành, trả thân mới theo cùng lược đồ. Lưu nguyên văn đầu ra.
    Không lưu vào bộ quy tắc: người làm phải xem, sửa và bấm lưu (draft_rule_set)."""
    _need(p)
    from .. import config, llm
    from .experiment import open_session_for
    change_text = (change_text or "").strip()
    if not change_text or len(change_text) > 8000:
        raise AppError("BAD_CHANGE_TEXT", "Văn bản thay đổi rỗng hoặc quá dài", 422)
    with db.tx() as conn:
        s = open_session_for(conn, p.id)
        if s and s["kind"] == "rule_update" and s["condition"] == "MANUAL":
            raise AppError("MANUAL_CONDITION", "Phiên này là cách làm thủ công: không dùng trích rút tự động", 403)
        base = _active_demo(conn)
        rule = db.one(conn, "SELECT * FROM rules WHERE rule_set_id=%s AND id=%s", (base["id"], rule_id))
        if rule is None:
            raise AppError(NOT_FOUND, "Không có quy tắc", 404)
    system = ("Bạn chuyển một văn bản thay đổi quy định nội bộ thành THÂN QUY TẮC JSON cho hệ thống kiểm tra hồ sơ. "
              "Bạn nhận: (1) loại quy tắc và thân quy tắc HIỆN HÀNH; (2) văn bản thay đổi. "
              "Trả về DUY NHẤT một đối tượng JSON là thân quy tắc MỚI: giữ nguyên mọi khóa cấp 1 và kiểu giá trị của thân hiện hành, "
              "chỉ đổi những gì văn bản thay đổi quy định, giữ nguyên phần không bị nhắc tới. Không giải thích, không markdown, "
              "không thêm khóa mới ở cấp 1. Nếu văn bản không đủ rõ để đổi một giá trị, giữ nguyên giá trị đó.\n\n"
              f"Loại quy tắc: {rule['rule_kind']}\nThân hiện hành:\n{_json.dumps(rule['body'], ensure_ascii=False, indent=1)}\n\n"
              f"Văn bản thay đổi:\n{change_text}")
    t0 = _time.monotonic()
    out = llm.chat([{"role": "system", "content": system}, {"role": "user", "content": "Trả về thân quy tắc mới."}],
                   max_tokens=2048, temperature=0)
    latency = int((_time.monotonic() - t0) * 1000)
    raw = (out.get("choices") or [{}])[0].get("message", {}).get("content") or ""
    parsed, perr = None, None
    m = _re.search(r"\{.*\}", raw, _re.S)
    try:
        parsed = _json.loads(m.group(0)) if m else None
        perr = None if parsed is not None else "Không thấy đối tượng JSON trong đầu ra"
        perr = perr or _same_shape(rule["body"], parsed)
    except ValueError as e:
        perr = f"JSON không hợp lệ: {e}"
    from ..ids import new_id
    xid = new_id("TR")
    with db.tx() as conn:
        s = open_session_for(conn, p.id)
        conn.execute("""INSERT INTO rule_extractions(id,actor_id,session_id,base_rule_set,rule_id,change_text,model,prompt_version,
                        raw_output,parsed_body,parse_error,latency_ms) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)""",
                     (xid, p.id, s["id"] if s else None, base["id"], rule_id, change_text, config.settings.llm_model,
                      EXTRACT_PROMPT_VERSION, raw, J(parsed) if parsed is not None else None, perr, latency))
        audit.log(conn, "RULE_EXTRACTED", "expert", actor_id=p.id, reason=rule_id, rule_set_id=base["id"], latency_ms=latency,
                  decision="OK" if not perr else "PARSE_ERROR")
    return {"extraction_id": xid, "body": parsed, "error": perr, "latency_ms": latency, "model": config.settings.llm_model}


def acceptance(p: Principal, rs_id: str) -> dict:
    """Chạy ca kiểm thử chấp nhận ẩn (tệp do người điều phối đặt cho phiên) trên bộ quy tắc rs_id; chỉ trả số ca đạt."""
    _need(p)
    from ..domain import context as vctx
    from ..domain import leave_gate
    from .experiment import open_session_for
    with db.tx() as conn:
        s = open_session_for(conn, p.id)
        fname = s["acceptance_file"] if s else None
        if not fname:
            raise AppError("NO_ACCEPTANCE", "Phiên chưa có tệp kiểm thử chấp nhận (người điều phối đặt khi tạo phiên)", 409)
        f = ACCEPT_DIR / fname
        if not f.is_file():
            raise AppError(NOT_FOUND, "Không tìm thấy tệp kiểm thử chấp nhận trên máy chủ", 404)
        if db.one(conn, "SELECT 1 FROM rule_sets WHERE id=%s", (rs_id,)) is None:
            raise AppError(NOT_FOUND, "Không có bộ quy tắc", 404)
        cases = [_json.loads(x) for x in f.read_text(encoding="utf-8").splitlines() if x.strip()]
        passed = 0
        for c in cases:
            owner = db.one(conn, "SELECT id, unit_id, full_name FROM users WHERE username=%s", (c["user"],))
            ctx = vctx.make(conn, vctx.NEW_SUBMISSION, rule_set_id=rs_id)
            try:
                v = leave_gate.validate_leave(conn, owner, c["data"], ctx)
            except Exception:  # noqa: BLE001 — một ca lỗi tính là trượt
                continue
            e = c["expect"]
            codes = {i.code for i in v.issues}
            ok = ("readiness" not in e or v.readiness == e["readiness"]) \
                and ("working_days" not in e or str(v.computed.get("working_days")) == str(e["working_days"])) \
                and ("entitlement_days" not in e or str(v.computed.get("entitlement_days")) == str(e["entitlement_days"])) \
                and all(x in codes for x in e.get("issue_codes", [])) and not any(x in codes for x in e.get("issue_codes_absent", []))
            passed += ok
        audit.log(conn, "ACCEPTANCE_RUN", "expert", actor_id=p.id, rule_set_id=rs_id, decision=f"{passed}/{len(cases)}")
    return {"rule_set_id": rs_id, "passed": passed, "total": len(cases)}
