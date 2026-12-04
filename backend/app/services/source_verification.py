"""Xác minh hiệu lực nguồn quy định thật.

Người có quyền `rules.verify_source` nhập căn cứ (ngày cơ quan có thẩm quyền nhận hồ sơ đăng ký, số giấy xác nhận, cơ quan
tiếp nhận, tệp đính kèm nếu có). Hệ thống chỉ tính ngày hiệu lực theo quy tắc hiệu lực ghi trong chính văn bản
(`policy_documents.effectivity_rule`, ví dụ QĐ 6395 Điều 2: +15 ngày). Không tự suy từ ngày ban hành.

Hệ quả khi xác minh: nguồn có `valid_from`; khi tới ngày đó, đoạn trích mới được coi là căn cứ (policy.usability); ứng viên
quy tắc đã duyệt ở trạng thái `approved_pending_effectivity` chuyển sang `approved`. Bộ quy tắc từ nguồn thật vẫn chưa
kích hoạt được qua màn hình này. Thu hồi xác minh đưa mọi thứ về trạng thái cũ và giữ lịch sử."""
from __future__ import annotations

import base64
import binascii
import datetime as dt
import hashlib

from .. import clock, db
from ..db import J
from ..errors import AppError, NOT_FOUND
from . import audit
from .auth import Principal
from .authz import require

PERM = "rules.verify_source"
MAX_ATTACHMENT = 10 * 1024 * 1024
ATTACHMENT_TYPES = {"application/pdf": ".pdf", "image/png": ".png", "image/jpeg": ".jpg"}
_PUBLIC = """id, document_id, basis, checked_source, receipt_date, receipt_ref, receiving_agency, offset_days, valid_from, note, attachment_name,
             attachment_type, attachment_sha256, octet_length(attachment) AS attachment_bytes, verified_by, verified_at, status,
             revoked_by, revoked_at, revoke_reason"""


def effectivity(doc: dict, today: dt.date) -> dict:
    """Trạng thái hiệu lực hiển thị (dùng chung cho Tổng quan, trang xác minh và agent)."""
    if doc["kind"] == "demo_config":
        return {"state": "DEMO_ASSUMPTION", "label": "Cấu hình ứng dụng"}
    if doc["kind"] == "test_fixture":
        return {"state": "TEST_FIXTURE", "label": "Tài liệu kiểm thử"}
    vf = doc.get("valid_from")
    if vf is None:
        return {"state": "NEEDS_VERIFICATION", "label": "Cần xác minh hiệu lực"}
    if vf > today:
        return {"state": "VERIFIED_NOT_YET_EFFECTIVE", "label": f"Đã xác minh · hiệu lực từ {vf:%d/%m/%Y}"}
    if doc.get("valid_to") is not None and doc["valid_to"] < today:
        return {"state": "EXPIRED", "label": f"Hết hiệu lực từ {doc['valid_to']:%d/%m/%Y}"}
    return {"state": "EFFECTIVE", "label": f"Đã xác minh · có hiệu lực từ {vf:%d/%m/%Y}"}


def _doc(conn, doc_id: str, lock: bool = False) -> dict:
    d = db.one(conn, "SELECT * FROM policy_documents WHERE id=%s" + (" FOR UPDATE" if lock else ""), (doc_id,))
    if d is None:
        raise AppError(NOT_FOUND, "Không có tài liệu", 404)
    return d


def _view(conn, d: dict, today: dt.date) -> dict:
    hist = db.all_(conn, f"SELECT {_PUBLIC} FROM policy_document_verifications WHERE document_id=%s ORDER BY id DESC", (d["id"],))
    names = {u["id"]: u["full_name"] for u in db.all_(conn, "SELECT id, full_name FROM users WHERE id = ANY(%s)",
                                                       ([h["verified_by"] for h in hist] + [h["revoked_by"] for h in hist if h["revoked_by"]],))}
    for h in hist:
        h["verified_by_name"] = names.get(h["verified_by"])
        h["revoked_by_name"] = names.get(h["revoked_by"])
    rule = d.get("effectivity_rule")
    clause = None
    if rule and rule.get("source_chunk_id"):
        clause = db.one(conn, "SELECT id, heading, pdf_page, text_verified FROM policy_chunks WHERE id=%s", (rule["source_chunk_id"],))
    pending = db.one(conn, "SELECT count(*) n FROM rule_candidates WHERE document_id=%s AND review_status='approved_pending_effectivity'",
                     (d["id"],))["n"]
    return {"id": d["id"], "title": d["title"], "issuer": d["issuer"], "kind": d["kind"], "issued_on": d["issued_on"],
            "valid_from": d["valid_from"], "valid_to": d["valid_to"], "effective_date_status": d["effective_date_status"],
            "effectivity_rule": rule, "effectivity_clause": clause, "effectivity": effectivity(d, today), "verifiable": bool(rule),
            "active_verification": next((h for h in hist if h["status"] == "active"), None), "history": hist,
            "candidates_waiting_effectivity": pending}


def list_sources(p: Principal) -> list[dict]:
    with db.tx() as conn:
        require(conn, p, PERM, "Chỉ người được giao xác minh hiệu lực nguồn")
        today = clock.today(conn)
        return [_view(conn, d, today) for d in db.all_(conn, "SELECT * FROM policy_documents WHERE kind='real_source' ORDER BY id")]


def status_overview(conn) -> list[dict]:
    """Trạng thái hiệu lực của nguồn thật — không kèm căn cứ/tệp (ai đăng nhập cũng xem được, như chip ở Tổng quan)."""
    today = clock.today(conn)
    return [{"id": d["id"], "title": d["title"], "issued_on": d["issued_on"], "valid_from": d["valid_from"],
             "effectivity": effectivity(d, today)}
            for d in db.all_(conn, "SELECT * FROM policy_documents WHERE kind='real_source' ORDER BY id")]


def _attachment(a: dict | None) -> tuple[str | None, str | None, bytes | None]:
    if not a:
        return None, None, None
    name, ctype, b64 = (a.get("name") or "").strip()[:200], a.get("type"), a.get("content_base64") or ""
    if ctype not in ATTACHMENT_TYPES:
        raise AppError("VALIDATION_ERROR", "Tệp đính kèm chỉ nhận PDF, PNG hoặc JPEG", 422, field="attachment")
    try:
        raw = base64.b64decode(b64, validate=True)
    except (binascii.Error, ValueError):
        raise AppError("VALIDATION_ERROR", "Tệp đính kèm không đọc được", 422, field="attachment") from None
    if not raw:
        raise AppError("VALIDATION_ERROR", "Tệp đính kèm rỗng", 422, field="attachment")
    if len(raw) > MAX_ATTACHMENT:
        raise AppError("VALIDATION_ERROR", "Tệp đính kèm vượt 10 MB", 422, field="attachment")
    magic = {"application/pdf": b"%PDF", "image/png": b"\x89PNG", "image/jpeg": b"\xff\xd8"}[ctype]
    if not raw.startswith(magic):
        raise AppError("VALIDATION_ERROR", "Nội dung tệp không khớp định dạng đã chọn", 422, field="attachment")
    return name or "can-cu" + ATTACHMENT_TYPES[ctype], ctype, raw


def verify(p: Principal, doc_id: str, body: dict) -> dict:
    with db.tx() as conn:
        require(conn, p, PERM, "Chỉ người được giao xác minh hiệu lực nguồn")
        today = clock.today(conn)
        d = _doc(conn, doc_id, lock=True)
        rule = d.get("effectivity_rule")
        if d["kind"] != "real_source" or not rule:
            raise AppError("NOT_VERIFIABLE", "Tài liệu này không có quy tắc hiệu lực để xác minh", 409)
        if db.one(conn, "SELECT 1 FROM policy_document_verifications WHERE document_id=%s AND status='active'", (doc_id,)):
            raise AppError("ALREADY_VERIFIED", "Nguồn đã được xác minh; muốn sửa căn cứ thì thu hồi xác minh hiện tại trước", 409)
        basis = rule.get("basis", "registration_receipt")
        errors = []
        receipt = ref = agency = checked = None
        if basis == "registration_receipt":
            try:
                receipt = dt.date.fromisoformat(str(body.get("receipt_date") or ""))
            except ValueError:
                errors.append(("receipt_date", "Chưa có ngày tiếp nhận hồ sơ hợp lệ"))
            if receipt and d["issued_on"] and receipt < d["issued_on"]:
                errors.append(("receipt_date", f"Ngày tiếp nhận không thể trước ngày ban hành {d['issued_on']:%d/%m/%Y}"))
            if receipt and receipt > today:
                errors.append(("receipt_date", f"Ngày tiếp nhận không thể sau hôm nay ({today:%d/%m/%Y})"))
            ref = (body.get("receipt_ref") or "").strip()
            agency = (body.get("receiving_agency") or "").strip()
            if not ref:
                errors.append(("receipt_ref", "Chưa có số/ký hiệu giấy xác nhận tiếp nhận"))
            if not agency:
                errors.append(("receiving_agency", "Chưa có cơ quan tiếp nhận"))
            if len(ref) > 200 or len(agency) > 300:
                errors.append(("note", "Nội dung quá dài"))
        elif basis == "stated_date":
            # Ngày hiệu lực ghi trong chính văn bản; xác minh = đối chiếu nội dung đã chép với văn bản chính thức.
            checked = (body.get("checked_source") or "").strip()
            if not checked:
                errors.append(("checked_source", "Chưa ghi văn bản chính thức đã đối chiếu (số Công báo, vbpl.vn...)"))
            elif len(checked) > 500:
                errors.append(("checked_source", "Nội dung quá dài"))
        else:
            raise AppError("NOT_VERIFIABLE", f"Chưa hỗ trợ căn cứ hiệu lực '{basis}'", 409)
        if len(body.get("note") or "") > 2000:
            errors.append(("note", "Nội dung quá dài"))
        if errors:
            raise AppError("VALIDATION_ERROR", errors[0][1], 422, field=errors[0][0],
                           details=[{"field": f, "message": m} for f, m in errors])
        if not body.get("confirm"):
            raise AppError("CONFIRM_REQUIRED", "Cần xác nhận đã đối chiếu bản gốc/văn bản chính thức", 422, field="confirm")
        name, ctype, raw = _attachment(body.get("attachment"))
        if basis == "registration_receipt":
            offset = int(rule["offset_days"])
            valid_from = receipt + dt.timedelta(days=offset)
        else:
            offset = 0
            valid_from = dt.date.fromisoformat(rule["date"])
        v = conn.execute("""INSERT INTO policy_document_verifications(document_id,basis,checked_source,receipt_date,receipt_ref,receiving_agency,
                            offset_days,valid_from,note,attachment_name,attachment_type,attachment_sha256,attachment,verified_by)
                            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING id""",
                         (doc_id, basis, checked, receipt, ref, agency, offset, valid_from, (body.get("note") or "").strip() or None, name, ctype,
                          hashlib.sha256(raw).hexdigest() if raw else None, raw, p.id)).fetchone()["id"]
        conn.execute("UPDATE policy_documents SET valid_from=%s, effective_date_status='verified' WHERE id=%s", (valid_from, doc_id))
        moved = _move_candidates(conn, p, doc_id, "approved_pending_effectivity", "approved", f"xác minh hiệu lực #{v}")
        audit.log(conn, "SOURCE_VERIFIED", "expert", actor_id=p.id, reason=doc_id, decision=valid_from.isoformat(),
                  params_redacted={"verification_id": v, "basis": basis, "receipt_date": receipt and receipt.isoformat(), "offset_days": offset,
                                   "has_attachment": raw is not None, "candidates_approved": moved})
        return {**_view(conn, _doc(conn, doc_id), today), "candidates_moved": moved}


def revoke(p: Principal, doc_id: str, reason: str | None) -> dict:
    with db.tx() as conn:
        require(conn, p, PERM, "Chỉ người được giao xác minh hiệu lực nguồn")
        today = clock.today(conn)
        _doc(conn, doc_id, lock=True)
        reason = (reason or "").strip()
        if not reason:
            raise AppError("VALIDATION_ERROR", "Cần nêu lý do thu hồi xác minh", 422, field="reason")
        v = db.one(conn, "SELECT id FROM policy_document_verifications WHERE document_id=%s AND status='active' FOR UPDATE", (doc_id,))
        if v is None:
            raise AppError("NOT_VERIFIED", "Nguồn chưa được xác minh", 409)
        conn.execute("""UPDATE policy_document_verifications SET status='revoked', revoked_by=%s, revoked_at=now(), revoke_reason=%s
                        WHERE id=%s""", (p.id, reason[:2000], v["id"]))
        basis = (_doc(conn, doc_id).get("effectivity_rule") or {}).get("basis")
        conn.execute("UPDATE policy_documents SET valid_from=NULL, effective_date_status=%s WHERE id=%s",
                     ("requires_text_verification" if basis == "stated_date" else "requires_registration_receipt", doc_id))
        moved = _move_candidates(conn, p, doc_id, "approved", "approved_pending_effectivity", f"thu hồi xác minh #{v['id']}")
        audit.log(conn, "SOURCE_VERIFICATION_REVOKED", "expert", actor_id=p.id, reason=doc_id,
                  params_redacted={"verification_id": v["id"], "reason": reason[:200], "candidates_back_to_pending": moved})
        return {**_view(conn, _doc(conn, doc_id), today), "candidates_moved": moved}


def attachment(p: Principal, vid: int) -> tuple[str, str, bytes]:
    with db.tx() as conn:
        require(conn, p, PERM, "Chỉ người được giao xác minh hiệu lực nguồn")
        r = db.one(conn, "SELECT attachment_name, attachment_type, attachment FROM policy_document_verifications WHERE id=%s", (vid,))
    if r is None or r["attachment"] is None:
        raise AppError(NOT_FOUND, "Không có tệp đính kèm", 404)
    return r["attachment_name"], r["attachment_type"], bytes(r["attachment"])


def _move_candidates(conn, p: Principal, doc_id: str, frm: str, to: str, note: str) -> int:
    rows = db.all_(conn, "SELECT id, history FROM rule_candidates WHERE document_id=%s AND review_status=%s FOR UPDATE", (doc_id, frm))
    for r in rows:
        hist = (r["history"] or []) + [{"at": dt.datetime.now(dt.timezone.utc).isoformat(), "by": p.id, "action": to, "note": note}]
        conn.execute("UPDATE rule_candidates SET review_status=%s, history=%s WHERE id=%s", (to, J(hist), r["id"]))
    return len(rows)
