"""Thông tin phụ trợ trang 'Đăng ký nghỉ phép' theo ảnh giao diện thực tế (RUI-06..10, 19..28):
tóm tắt nguồn phép theo NĂM XEM, danh mục hình thức nghỉ/địa điểm/người duyệt, xuất Word từ snapshot.
Năm xem chỉ lọc hiển thị; đồng hồ nghiệp vụ và gate thời gian không đổi (RUI-08)."""
from __future__ import annotations

import datetime as dt
import io
import zipfile
from xml.sax.saxutils import escape

from .. import clock, db
from ..domain import leave_balance, leave_gate, rulesets, states
from ..domain.labels import label
from ..errors import AppError, NOT_FOUND
from . import audit, requests
from .auth import Principal

MIN_YEAR, MAX_YEAR = 2000, 2100


def _year(y) -> int:
    try:
        n = int(y)
    except (TypeError, ValueError):
        raise AppError("INVALID_INPUT", "Năm không hợp lệ", 422, field="year", reason="NOT_INTEGER") from None
    if not MIN_YEAR <= n <= MAX_YEAR:
        raise AppError("INVALID_INPUT", "Năm ngoài phạm vi", 422, field="year", reason="OUT_OF_RANGE")
    return n


def summary(p: Principal, year=None) -> dict:
    with db.tx() as conn:
        today = clock.today(conn)
        y = _year(year) if year is not None else today.year
        prof = db.one(conn, """SELECT industry_start_date, agency_start_date, prior_state_service, prior_state_service_unit,
                                      recognized_service_years FROM employee_hr_profiles WHERE user_id=%s""", (p.id,)) or {}
        sm = leave_balance.summary(conn, p.id, y, today)
        rows = db.all_(conn, """SELECT id, code, status, data, submitted_at, route, version FROM requests
                                WHERE owner_id=%s AND procedure='leave' AND status NOT IN ('DRAFT','VALIDATED','CANCELLED')
                                  AND left(data->>'start_date',4)=%s ORDER BY data->>'start_date' DESC""", (p.id, str(y)))
        out = []
        for r in rows:
            alloc = db.all_(conn, """SELECT b.source_type, sum(CASE a.op WHEN 'USE' THEN a.days WHEN 'RESERVE' THEN a.days
                                     WHEN 'RELEASE' THEN -a.days END) d FROM leave_allocations a JOIN leave_buckets b ON b.id=a.bucket_id
                                     WHERE a.request_id=%s AND a.cycle=(SELECT submission_cycle FROM requests WHERE id=%s)
                                     GROUP BY b.source_type""", (r["id"], r["id"]))
            lv = (r["data"] or {})
            out.append({"id": r["id"], "code": r["code"], "status": r["status"], "status_label": states_label(r["status"]),
                        "submitted_at": r["submitted_at"].isoformat() if r["submitted_at"] else None,
                        "start_date": lv.get("start_date"), "end_date": lv.get("end_date"), "leave_type": lv.get("leave_type"),
                        "reason": lv.get("reason"), "route": r["route"], "version": r["version"],
                        "days_by_source": {a["source_type"]: float(a["d"]) for a in alloc if a["d"]},
                        # RUI-26/27: thao tác thật được phép trên hồ sơ (không suy từ biểu tượng của ảnh)
                        "actions": {"export_word": True, "edit": r["status"] == states.RETURNED, "cancel": False,
                                    "delete": False, "note": None if r["status"] == states.RETURNED else
                                    "Hồ sơ đã gửi/đã có kết quả: chưa hỗ trợ sửa/hủy/xóa (cần quy trình điều chỉnh và duyệt lại)."}})
    carry_used = sum(x["days_by_source"].get("CARRYOVER", 0) for x in out if x["status"] in (states.APPROVED, states.UNDER_REVIEW))
    return {"year": y, "business_date": today.isoformat(), "hr_profile": {k: (v.isoformat() if isinstance(v, dt.date) else
                                                                             (float(v) if v is not None and k == "prior_state_service" else v))
                                                                         for k, v in prof.items()},
            "balance": sm, "registered_with_carryover": carry_used, "requests": out,
            "note": "Năm xem chỉ lọc tóm tắt/danh sách; kiểm tra ngày đăng ký luôn theo ngày hiện tại của máy chủ."}


def states_label(s: str) -> str:
    return {"UNDER_REVIEW": "Chờ duyệt", "APPROVED": "Đã được duyệt", "REJECTED": "Từ chối", "RETURNED": "Trả lại bổ sung",
            "SUBMITTED": "Đã gửi"}.get(s, s)


def options(p: Principal) -> dict:
    """Danh mục cho biểu mẫu: hình thức nghỉ (kèm trạng thái hỗ trợ), địa điểm, ứng viên lãnh đạo theo vị trí."""
    with db.tx() as conn:
        types = db.all_(conn, "SELECT code, label, module, workflow_status, deducts_annual, external_code FROM leave_type_catalog ORDER BY sort")
        locs = db.all_(conn, "SELECT id, name FROM leave_locations WHERE active ORDER BY id")
        owner = db.one(conn, "SELECT id, unit_id, full_name FROM users WHERE id=%s", (p.id,))
        today = clock.today(conn)
        rs = rulesets.rule_set_for_period(conn, today, today)
        approver = {"route": [], "options": {}}
        if rs and rs.by_kind("approval_route_leave") and "steps" in rs.by_kind("approval_route_leave")["body"]:
            comp: dict = {}
            leave_gate._route_positions(conn, owner, {}, rs.by_kind("approval_route_leave"), comp, [], [])
            approver = {"route": comp.get("route", []), "options": comp.get("approver_options", {}),
                        "steps": [{"field": s["field"], "label": s["label"]} for s in rs.by_kind("approval_route_leave")["body"]["steps"]]}
        # Trạng thái hỗ trợ lấy từ bộ quy tắc ĐANG áp dụng (leave_type_support), không từ bảng tĩnh: thêm/bớt hình thức = đổi ruleset.
        sup = (rs.by_kind("leave_type_support") if rs else None)
        if sup:
            supported = set(sup["body"].get("supported", []))
            deduct = set(sup["body"].get("deduct_annual", []))
            for t in types:
                t["workflow_status"] = "supported" if t["code"] in supported else "not_supported"
                t["deducts_annual"] = t["code"] in deduct
        if rs and rs.by_kind("sick_leave_documents"):
            docs = rs.by_kind("sick_leave_documents")["body"]
            sick = {"treatments": [{"value": k, "label": v} for k, v in leave_gate.SICK_TREATMENTS.items()],
                    "evidence": {tr: [{"value": e, "label": leave_gate.SICK_EVIDENCE[e]} for e in lst] for tr, lst in docs["evidence"].items()},
                    "deadline_days_after_return": docs["deadline_days_after_return"]}
        else:
            sick = None
    return {"leave_types": types, "locations": locs, "approvers": approver, "sick": sick,
            "note": "Mã hình thức là mã nội bộ của ứng dụng."}


# ---------------- Xuất Word (RUI-28) ----------------
def _docx(paragraphs: list[str]) -> bytes:
    body = "".join(f'<w:p><w:r><w:t xml:space="preserve">{escape(t)}</w:t></w:r></w:p>' for t in paragraphs)
    doc = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
           '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
           f'<w:body>{body}<w:sectPr/></w:body></w:document>')
    ct = ('<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
          '<Default Extension="xml" ContentType="application/xml"/>'
          '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
    rels = ('<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            '</Relationships>')
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", ct)
        z.writestr("_rels/.rels", rels)
        z.writestr("word/document.xml", doc)
    return buf.getvalue()


def _f(d) -> str:
    return "/".join(reversed(str(d).split("-"))) if d else "—"


def export_word(p: Principal, rid: str) -> tuple[bytes, str]:
    """Từ SNAPSHOT đã lưu trên máy chủ (đúng version/trạng thái/tuyến), không từ giá trị đang hiển thị trên form."""
    with db.tx() as conn:
        req = db.one(conn, "SELECT * FROM requests WHERE id=%s", (rid,))
        if req is None or not requests.can_read(p, req) or req["procedure"] != "leave":
            requests.log_denied(p, rid, "object_acl")
            raise AppError(NOT_FOUND, "Không tìm thấy hồ sơ trong phạm vi của bạn", 404)
        owner = db.one(conn, "SELECT u.full_name, un.name unit FROM users u JOIN units un ON un.id=u.unit_id WHERE u.id=%s", (req["owner_id"],))
        d = req["data"]
        loc = db.one(conn, "SELECT name FROM leave_locations WHERE id=%s", (d.get("location_id"),)) if d.get("location_id") else None
        apps = db.all_(conn, """SELECT a.step, a.decision, a.at, u.full_name FROM approvals a JOIN users u ON u.id=a.approver_id
                                WHERE a.request_id=%s AND a.cycle=%s ORDER BY a.step""", (rid, req["submission_cycle"] or 1))
        audit.log(conn, "EXPORT_WORD", "user", actor_id=p.id, request_id=rid, params_redacted={"version": req["version"]})
    lines = ["ĐƠN ĐĂNG KÝ NGHỈ PHÉP",
             f"Mã hồ sơ: {req['code'] or '(chưa gửi)'} — phiên bản {req['version']} — trạng thái: {states_label(req['status'])}",
             f"Người đăng ký: {owner['full_name']} — {owner['unit']}",
             f"Hình thức: {leave_gate.LEAVE_TYPES.get(d.get('leave_type'), d.get('leave_type'))}",
             f"Thời gian: từ ngày {_f(d.get('start_date'))} đến ngày {_f(d.get('end_date'))}",
             f"Số ngày làm việc: {((req['last_validation'] or {}).get('computed') or {}).get('working_days', '—')}",
             f"Địa điểm: {loc['name'] if loc else '—'}", f"Lý do: {d.get('reason') or '—'}"]
    for s in (req["route"] or []):
        done = next((a for a in apps if a["step"] == s["step"]), None)
        lines.append(f"{s.get('label') or label('dept_approver_id')}: {s.get('approver_name') or s['approver_id']}"
                     + (f" — {done['decision']} {done['at']:%d/%m/%Y}" if done else " — chưa duyệt"))
    lines.append(f"Ngày gửi: {req['submitted_at']:%d/%m/%Y}" if req["submitted_at"] else "Chưa gửi")
    return _docx(lines), f"{req['code'] or req['id']}_v{req['version']}.docx"
