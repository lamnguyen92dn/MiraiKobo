"""Bộ kiểm tra độc lập cho đơn nghỉ phép/nghỉ việc riêng — theo PHASE (domain/context.py).
Mọi số ngày, số dư, tuyến lấy từ dữ liệu cấu trúc + quy tắc đã duyệt; không lấy từ văn bản LLM.
Thứ tự mức (STATE-02): INVALID > NEEDS_INFO > NEEDS_REVIEW > READY_TO_PREFILL > READY_TO_SUBMIT; lỗi đã biết
(ngày sai/đảo/quá khứ) được thu thập TRƯỚC khi dừng vì thiếu loại nghỉ hay thiếu ngày còn lại."""
from __future__ import annotations

import datetime as dt
import hashlib
import json
import re
from dataclasses import dataclass, field as dc_field
from decimal import Decimal

from .. import db
from . import context as vctx
from . import leave_balance as lb, rulesets, states, work_calendar
from .labels import label
from .rules_engine import evaluate

LEAVE_TYPES = {"ANNUAL": "Nghỉ phép năm", "PERSONAL_PAID": "Nghỉ việc riêng hưởng lương", "UNPAID": "Nghỉ không hưởng lương",
               # Danh mục hình thức nghỉ quan sát trên ảnh giao diện thực tế (RUI-02); mã nội bộ, chưa có mã hệ thống nguồn.
               "SICK": "Ốm", "CHILD_SICK": "Con Ốm", "MATERNITY": "Thai sản", "ACCIDENT": "Tai nạn",
               "CONFERENCE_STUDY": "Hội nghị, học tập", "COMPENSATORY_OFF": "Nghỉ bù", "WORK_STOPPAGE": "Ngừng việc",
               "PUBLIC_DUTY": "Lao động nghĩa vụ", "CONVALESCENCE": "Nghỉ dưỡng"}
SUPPORTED_DEFAULT = ["ANNUAL", "PERSONAL_PAID", "UNPAID"]
# Nghỉ ốm (Luật BHXH 41/2024/QH15): hình thức điều trị và loại giấy tờ theo Điều 47 khoản 1 (nội trú), khoản 2 (ngoại trú).
SICK_TREATMENTS = {"INPATIENT": "Điều trị nội trú", "OUTPATIENT": "Điều trị ngoại trú"}
SICK_EVIDENCE = {"DISCHARGE_PAPER": "Giấy ra viện", "MEDICAL_RECORD_SUMMARY": "Bản tóm tắt hồ sơ bệnh án",
                 "OTHER_INPATIENT_PROOF": "Giấy tờ khác chứng minh quá trình điều trị nội trú",
                 "BHXH_SICK_LEAVE_CERT": "Giấy chứng nhận nghỉ việc hưởng bảo hiểm xã hội",
                 "DISCHARGE_PAPER_OUTPATIENT": "Giấy ra viện có ghi chỉ định thời gian điều trị ngoại trú",
                 "MEDICAL_RECORD_SUMMARY_OUTPATIENT": "Bản tóm tắt hồ sơ bệnh án có ghi chỉ định thời gian điều trị ngoại trú"}
ISO_DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
MAX_ORG_DEPTH = 20


@dataclass
class Issue:
    code: str
    level: str          # một trong các mức sẵn sàng
    message: str
    field: str | None = None
    sources: list[dict] = dc_field(default_factory=list)

    def to_dict(self):
        return self.__dict__


@dataclass
class Validation:
    readiness: str
    issues: list[Issue]
    computed: dict
    rule_set_id: str | None
    missing_for_submit: list[str]
    missing_info: list[str]
    clarification: str | None = None
    dynamic_gate: bool = True

    @property
    def context_hash(self) -> str:
        """Fingerprint dữ liệu quyết định theo thủ tục (STATE-06); fallback các khóa cũ nếu chưa có."""
        fp = self.computed.get("fingerprint")
        if fp is None:
            fp = {k: self.computed.get(k) for k in ("working_days", "calendar_days", "balance_available",
                                                     "approver_id", "entitlement_days", "overlaps", "route")}
        payload = {"fp": fp, "rule_set_id": self.rule_set_id}
        return hashlib.sha256(json.dumps(payload, sort_keys=True, default=str).encode()).hexdigest()[:16]

    def to_dict(self) -> dict:
        return {"readiness": self.readiness, "issues": [i.to_dict() for i in self.issues], "computed": self.computed,
                "rule_set_id": self.rule_set_id, "missing_for_submit": self.missing_for_submit,
                "missing_info": self.missing_info, "clarification": self.clarification,
                "context_hash": self.context_hash, "dynamic_gate": self.dynamic_gate}


def parse_iso_date(d) -> tuple[dt.date | None, str | None]:
    """(ngày, mã lỗi). Chỉ nhận YYYY-MM-DD có thật trên lịch (TIME-03, DATA-04)."""
    if d in (None, ""):
        return None, None
    if isinstance(d, dt.date):
        return d, None
    if not isinstance(d, str) or not ISO_DATE.match(d.strip()):
        return None, "INVALID_DATE"
    try:
        return dt.date.fromisoformat(d.strip()), None
    except ValueError:
        return None, "INVALID_DATE"


def _parse(d) -> dt.date | None:  # giữ API cũ cho mã khác
    return parse_iso_date(d)[0]


def fmt(d: dt.date) -> str:
    return d.strftime("%d/%m/%Y")


def leave_balance(conn, user_id: str, year: int) -> Decimal | None:
    r = db.one(conn, "SELECT count(*) AS n, coalesce(sum(days),0) AS s FROM leave_ledger WHERE user_id=%s AND leave_year=%s",
               (user_id, year))
    return None if r["n"] == 0 else Decimal(r["s"])


def own_reserved_days(conn, request_id: str) -> Decimal:
    """Phần giữ chỗ còn lại của CHÍNH hồ sơ (RESERVE âm + RELEASE dương)."""
    r = db.one(conn, "SELECT coalesce(sum(days),0) s FROM leave_ledger WHERE request_id=%s AND entry_type IN ('RESERVE','RELEASE')",
               (request_id,))
    return -Decimal(r["s"])


def walk_managers(conn, unit_id: str, exclude: set[str]) -> tuple[dict | None, str | None]:
    """Tìm trưởng đơn vị gần nhất không thuộc `exclude`. Phát hiện vòng lặp/độ sâu (AUTH-07)."""
    seen: set[str] = set()
    unit = db.one(conn, "SELECT * FROM units WHERE id=%s", (unit_id,))
    depth = 0
    while unit is not None:
        if unit["id"] in seen or depth > MAX_ORG_DEPTH:
            return None, "ORG_CYCLE"
        seen.add(unit["id"])
        depth += 1
        if unit["manager_id"] and unit["manager_id"] not in exclude:
            u = db.one(conn, "SELECT id, full_name, unit_id, roles FROM users WHERE id=%s", (unit["manager_id"],))
            return u, None
        unit = db.one(conn, "SELECT * FROM units WHERE id=%s", (unit["parent_id"],)) if unit["parent_id"] else None
    return None, "NO_MANAGER"


def resolve_leave_approver(conn, owner: dict) -> dict | None:
    return walk_managers(conn, owner["unit_id"], {owner["id"]})[0]


def _src(rule: dict | None) -> list[dict]:
    return [rulesets.source_ref(rule)] if rule else []


def temporal_rule(rs: rulesets.RuleSet | None, kind: str = "submission_temporal") -> dict:
    r = rs.by_kind(kind) if rs else None
    return r or (vctx.DEFAULT_LEAVE_TIME if kind == "submission_temporal" else vctx.DEFAULT_ACCESS_TIME)


def _past_clar(issues) -> str | None:
    """Câu làm rõ cho tác tử/giao diện khi ngày đã qua (giữ nguyên năm người dùng nhập, không tự sửa)."""
    return next((i.message for i in issues if i.code == "PAST_LEAVE_DATE"), None)


def _result(issues, computed, rs_id, missing_submit, missing_info, ctx, clar=None) -> Validation:
    clar = clar or _past_clar(issues)
    blocking = [i.level for i in issues if i.level in (states.INVALID, states.NEEDS_INFO, states.NEEDS_REVIEW)]
    readiness = states.worst(blocking) if blocking else states.READY_TO_SUBMIT
    computed.update(ctx.meta())
    return Validation(readiness, issues, computed, rs_id, missing_submit, missing_info, clar, ctx.dynamic_gate)


def validate_leave(conn, owner: dict, data: dict, today_or_ctx, *, request_id: str | None = None,
                   dynamic_gate: bool = True) -> Validation:
    ctx = today_or_ctx if isinstance(today_or_ctx, vctx.ValidationContext) else vctx.ValidationContext(
        vctx.NEW_SUBMISSION, dt.datetime.combine(today_or_ctx, dt.time(9)), today_or_ctx, today_or_ctx, request_id, dynamic_gate)
    request_id = ctx.request_id or request_id
    issues: list[Issue] = []
    computed: dict = {}
    missing_info: list[str] = []
    lt = data.get("leave_type")

    # ---- 1) Loại nghỉ ----
    if lt in (None, ""):
        missing_info.append("leave_type")
        issues.append(Issue("MISSING_LEAVE_TYPE", states.NEEDS_INFO, "Chưa xác định loại nghỉ (phép năm, việc riêng hưởng lương, không lương).", "leave_type"))
    elif lt not in LEAVE_TYPES:
        issues.append(Issue("INVALID_LEAVE_TYPE", states.INVALID, f"Loại nghỉ '{lt}' không thuộc danh mục.", "leave_type"))
    if lt == "PERSONAL_PAID" and not data.get("personal_event"):
        missing_info.append("personal_event")
        issues.append(Issue("MISSING_PERSONAL_EVENT", states.NEEDS_INFO, "Chưa rõ trường hợp nghỉ việc riêng (kết hôn, tang, vợ sinh...).", "personal_event"))

    # ---- 2) Ngày: tồn tại, thứ tự, giới hạn kỹ thuật ----
    d0, e0 = parse_iso_date(data.get("start_date"))
    d1, e1 = parse_iso_date(data.get("end_date"))
    for f, v, err in (("start_date", d0, e0), ("end_date", d1, e1)):
        if err:
            issues.append(Issue("INVALID_DATE", states.INVALID, f"{label(f).capitalize()} không phải ngày hợp lệ theo dạng YYYY-MM-DD.", f))
        elif v is None:
            missing_info.append(f)
            issues.append(Issue("MISSING_DATE", states.NEEDS_INFO, "Chưa có " + label(f) + ".", f))
    if d0 and d1 and d1 < d0:
        issues.append(Issue("DATE_RANGE_REVERSED", states.INVALID, f"Ngày kết thúc {fmt(d1)} trước ngày bắt đầu {fmt(d0)}.", "end_date"))
    max_range = vctx.DEFAULT_LEAVE_TIME["body"]["max_range_days"]
    if d0 and d1 and d1 >= d0 and (d1 - d0).days + 1 > max_range:
        issues.append(Issue("RANGE_TOO_LONG", states.INVALID,
                            f"Khoảng nghỉ vượt giới hạn kỹ thuật {max_range} ngày của ứng dụng; hãy tách thành nhiều đơn.", "end_date"))

    # ---- 3) Chính sách thời gian — độc lập với ruleset nội dung (TIME-05..08) ----
    covering = rulesets.rule_sets_for_period(conn, d0, d1) if d0 and d1 and d1 >= d0 else []
    if ctx.rule_set_id:
        forced = rulesets.rule_set_by_id(conn, ctx.rule_set_id)
        covering = [forced] if forced else []
    active = rulesets.active_rule_sets(conn)
    trule = temporal_rule(covering[0] if len(covering) == 1 else (active[0] if len(active) == 1 else None))
    tb = trule["body"]
    computed["temporal_classification"] = vctx.classify(d0 or d1, ctx.reference_date)
    computed["temporal_rule_id"] = trule["id"]
    _rs_for_type = covering[0] if len(covering) == 1 else (active[0] if len(active) == 1 else None)
    trule_types = (_rs_for_type.by_kind("leave_type_support") if _rs_for_type else None)
    supported = (trule_types or {}).get("body", {}).get("supported", SUPPORTED_DEFAULT)
    temporal_types = (trule_types or {}).get("body", {}).get("temporal_policy_applies_to", SUPPORTED_DEFAULT)
    if lt in LEAVE_TYPES and lt not in supported:
        # RUI-03..05: nhận diện đúng hình thức nhưng chưa có quy tắc → không trừ phép năm, không áp quy tắc thời gian của phép năm.
        issues.append(Issue("LEAVE_TYPE_NOT_SUPPORTED", states.NEEDS_REVIEW,
                            f"Hình thức \"{LEAVE_TYPES[lt]}\" thuộc nghỉ chế độ, ứng dụng chưa có quy trình (nguồn ngày, chứng từ, hạn nộp, chi trả, duyệt). "
                            "Không trừ phép năm và không gửi theo luồng thường; vui lòng làm theo quy trình của đơn vị hoặc liên hệ chuyên viên.",
                            "leave_type", _src(trule_types)))
        computed.update({"leave_type_label": LEAVE_TYPES[lt], "deduct_annual_balance": False, "workflow_supported": False})
        return _result(issues, computed, None, [], missing_info, ctx)
    if ctx.dynamic_gate and lt in (None, "", *temporal_types):
        if ctx.phase in vctx.INTAKE_PHASES and ctx.phase in tb.get("phases", list(vctx.INTAKE_PHASES)):
            first = d0 or d1  # chỉ có ngày kết thúc mà đã qua thì ngày bắt đầu chắc chắn cũng đã qua
            if first and first < ctx.reference_date and not tb.get("allow_retroactive"):
                issues.append(Issue("PAST_LEAVE_DATE", states.INVALID,
                                    f"Ngày bắt đầu {fmt(first)} đã qua so với ngày hiện tại {fmt(ctx.reference_date)}. "
                                    "Luồng đăng ký thông thường không hỗ trợ đăng ký hồi tố; nếu nhập nhầm, hãy sửa ngày. "
                                    "Hồ sơ lịch sử/hồi tố cần quy trình riêng (chưa hỗ trợ).",
                                    "start_date" if d0 else "end_date", _src(trule)))
            adv = tb.get("min_advance_days") or 0
            if d0 and adv and ctx.reference_date <= d0 and (d0 - ctx.reference_date).days < adv:
                issues.append(Issue("ADVANCE_NOTICE_REQUIRED", states.INVALID, f"Cần đăng ký trước ít nhất {adv} ngày lịch.", "start_date", _src(trule)))
            mx = tb.get("max_advance_days")
            if d0 and mx is not None and (d0 - ctx.reference_date).days > mx:
                issues.append(Issue("TOO_FAR_IN_FUTURE", states.INVALID, f"Chỉ nhận đăng ký trong vòng {mx} ngày tới.", "start_date", _src(trule)))
        elif ctx.phase == vctx.APPROVAL and d0 and d0 < ctx.reference_date and not tb.get("allow_retroactive"):
            # Duyệt: căn cứ ngày GỬI (TIME-11). Hồ sơ gửi đúng hạn không bị chặn vì hôm nay đã sang ngày mới.
            issues.append(Issue("SUBMITTED_AFTER_START", states.INVALID,
                                f"Hồ sơ được gửi ngày {fmt(ctx.reference_date)}, sau ngày bắt đầu nghỉ {fmt(d0)}.", "start_date", _src(trule)))

    # Không đủ dữ liệu để đi tiếp → trả kết quả với các lỗi đã biết.
    if missing_info or any(i.code in ("INVALID_DATE", "DATE_RANGE_REVERSED", "RANGE_TOO_LONG", "INVALID_LEAVE_TYPE") for i in issues):
        return _result(issues, computed, None, [], missing_info, ctx)

    # ---- 4) Bộ quy tắc nội dung theo ngày nghỉ (POLICY-02..05) ----
    if len(covering) > 1:
        issues.append(Issue("RULESET_CONFLICT", states.NEEDS_REVIEW, "Có nhiều bộ quy tắc cùng hiệu lực cho khoảng này; cần chuyên gia xác định thứ tự ưu tiên.", "start_date"))
        return _result(issues, computed, None, [], [], ctx)
    rs = covering[0] if covering else None
    if rs is None:
        if not any(i.code == "PAST_LEAVE_DATE" for i in issues):
            issues.append(Issue("NO_APPLICABLE_POLICY_FOR_PERIOD", states.NEEDS_REVIEW,
                                "Không có bộ quy tắc đã duyệt áp dụng cho khoảng ngày này; không áp dụng hồi tố quy định ban hành sau.", "start_date"))
        computed["period"] = [d0.isoformat(), d1.isoformat()]
        return _result(issues, computed, None, [], [], ctx)
    needed = [("work_calendar", None), ("holiday_exclusion", None), ("no_overlap", None), ("approval_route_leave", None),
              ("submit_precondition", "leave")]
    needed += {"ANNUAL": [("annual_balance", None)], "PERSONAL_PAID": [("personal_paid_entitlement", None)],
               "UNPAID": [("unpaid_requires_agreement", None)],
               "SICK": [("sick_leave_entitlement", None), ("sick_leave_documents", None), ("sick_leave_benefit", None)]}[lt]
    miss = rulesets.missing_kinds(rs, needed)
    if miss:
        issues.append(Issue("RULESET_INCOMPLETE", states.NEEDS_REVIEW, f"Bộ quy tắc {rs.id} thiếu quy tắc bắt buộc: {', '.join(miss)}.", None))
        return _result(issues, computed, rs.id, [], [], ctx)
    if d0.year != d1.year:
        issues.append(Issue("SPANS_LEAVE_YEARS", states.NEEDS_REVIEW,
                            "Khoảng nghỉ qua hai năm phép; cần tách thành đơn riêng cho từng năm (sổ phép tính theo năm).", "end_date"))

    # ---- 5) Lịch làm việc ----
    cal_rule, hol_rule = rs.by_kind("work_calendar"), rs.by_kind("holiday_exclusion")
    count = work_calendar.count_days(conn, owner["id"], d0, d1, cal_rule, hol_rule)
    computed.update({"working_days": count.working_days, "calendar_days": count.calendar_days, "day_count": count.to_dict(),
                     "schedule_type": count.schedule_type})
    cal_src = _src(cal_rule) + _src(hol_rule)
    if count.schedule_type is None:
        issues.append(Issue("NO_WORK_SCHEDULE", states.NEEDS_REVIEW, "Chưa có dữ liệu chế độ làm việc của bạn.", None, cal_src))
    if count.unknown_schedule:
        issues.append(Issue("UNKNOWN_SCHEDULE", states.NEEDS_REVIEW, f"Chế độ làm việc '{count.schedule_type}' chưa có quy tắc lịch; không dùng lịch mặc định.", None, cal_src))
    if count.missing_calendar_years:
        issues.append(Issue("MISSING_HOLIDAY_CALENDAR", states.NEEDS_REVIEW,
                            f"Chưa có lịch lễ/Tết/nghỉ bù được duyệt cho năm {', '.join(map(str, count.missing_calendar_years))}.", None, cal_src))
    if count.missing_roster_dates:
        issues.append(Issue("MISSING_SHIFT_ROSTER", states.NEEDS_REVIEW,
                            f"Chưa có lịch ca cho {len(count.missing_roster_dates)} ngày (từ {count.missing_roster_dates[0]}); không thể tính ngày làm việc.",
                            None, cal_src))
    for r in count.review_dates:
        issues.append(Issue("SHIFT_ON_HOLIDAY", states.NEEDS_REVIEW, f"{r['date']}: {r['reason']} — cần đơn vị xác nhận cách tính.", None, cal_src))

    calendar_ok = count.complete
    y = d0.year
    loc = data.get("location_id")
    if loc:
        lr = db.one(conn, "SELECT name, active FROM leave_locations WHERE id=%s", (loc,))
        if lr is None or not lr["active"]:
            issues.append(Issue("UNKNOWN_LOCATION", states.INVALID, "Địa điểm không có trong danh mục.", "location_id"))
        else:
            computed["location_name"] = lr["name"]
    bucket_rule = rs.by_kind("leave_bucket_policy")
    if ctx.dynamic_gate and calendar_ok:
        if lt == "ANNUAL" and bucket_rule is not None:
            _annual_buckets(conn, owner, rs, bucket_rule, count, ctx, computed, issues, cal_src, y)
        elif lt == "ANNUAL":  # bộ quy tắc cũ (v1/v3) không có bucket: giữ cách tính sổ phép tổng cho hồ sơ gửi theo bản cũ
            rule = rs.by_kind("annual_balance")
            bal = leave_balance(conn, owner["id"], y)
            prof = db.one(conn, "SELECT carryover_agreement FROM employee_hr_profiles WHERE user_id=%s", (owner["id"],))
            if bal is not None and ctx.phase == vctx.APPROVAL:
                bal = bal + ctx.own_reserved  # BAL-07: loại giữ chỗ của CHÍNH hồ sơ, vẫn tính giữ chỗ của hồ sơ khác
                computed["own_reserved_days"] = float(ctx.own_reserved)
            computed["balance_available"] = float(bal) if bal is not None else None
            if count.working_days == 0:
                issues.append(Issue("NO_WORKING_DAYS", states.INVALID, "Khoảng đã chọn không có ngày làm việc theo lịch của bạn, không cần đăng ký phép.", "start_date", cal_src))
            elif bal is None:
                issues.append(Issue("NO_LEAVE_LEDGER", states.NEEDS_REVIEW, f"Chưa có sổ phép năm {y}; không coi là số dư 0.", None, _src(rule)))
            else:
                after = bal - count.working_days
                computed["balance_after"] = float(after)
                if ctx.phase == vctx.APPROVAL and ctx.own_reserved and Decimal(count.working_days) != ctx.own_reserved:
                    issues.append(Issue("CALENDAR_CHANGED_SINCE_SUBMIT", states.NEEDS_REVIEW,
                                        f"Số ngày làm việc hiện tính ({count.working_days}) khác số ngày đã giữ chỗ khi gửi ({float(ctx.own_reserved):g}); cần xem lại.", None, cal_src))
                if after < 0:
                    agreement = (prof or {}).get("carryover_agreement", "unknown")
                    level = rule["body"]["on_insufficient"].get(agreement, states.NEEDS_REVIEW)
                    if level == states.INVALID:
                        msg = (f"Số ngày làm việc xin nghỉ ({count.working_days}) lớn hơn số dư phép được công nhận ({float(bal):g}); "
                               "không có thỏa thuận nghỉ gộp hoặc nguồn phép bổ sung. Bạn có thể rút ngắn khoảng nghỉ hoặc hỏi chuyên viên "
                               "về phương án khác. Hệ thống không tự chuyển sang nghỉ không hưởng lương.")
                    else:
                        msg = (f"Số ngày xin nghỉ ({count.working_days}) lớn hơn số dư ({float(bal):g}); thỏa thuận nghỉ gộp "
                               f"{'chưa rõ' if agreement == 'unknown' else 'cần chuyên viên xác nhận'} nên chưa đủ căn cứ kết luận.")
                    issues.append(Issue("INSUFFICIENT_BALANCE", level, msg, "end_date", _src(rule)))
        elif lt == "PERSONAL_PAID":
            rule = rs.by_kind("personal_paid_entitlement")
            ev = rule["body"]["events"].get(data.get("personal_event"))
            if ev is None:
                issues.append(Issue("UNKNOWN_PERSONAL_EVENT", states.INVALID, "Trường hợp nghỉ việc riêng không thuộc danh mục hưởng lương.", "personal_event", _src(rule)))
            else:
                n = ev["days"]
                computed.update({"entitlement_days": n, "personal_event_label": ev["label"], "deduct_annual_balance": False,
                                 "event_verification": "not_verified"})
                wd, cd = count.working_days, count.calendar_days
                if wd > n and cd > n:
                    issues.append(Issue("PERSONAL_EXCEEDS_ENTITLEMENT", states.INVALID,
                                        f"{ev['label']}: được nghỉ {n} ngày hưởng lương; khoảng đã chọn vượt mức này. Phần vượt không tự chuyển sang loại nghỉ khác.",
                                        "end_date", _src(rule)))
                elif wd > n or cd > n:
                    issues.append(Issue("PERSONAL_DAY_UNIT_AMBIGUOUS", states.NEEDS_REVIEW,
                                        f"{ev['label']}: nguồn quy định {n} ngày nhưng chưa nói rõ tính theo ngày làm việc hay ngày lịch; "
                                        f"khoảng này là {wd} ngày làm việc / {cd} ngày lịch nên cần chuyên viên xác nhận.", "end_date", _src(rule)))
                # LEAVE-04: chưa có định danh sự kiện → nếu đã có đơn cùng loại sự kiện trong năm thì cần xem xét.
                same = db.all_(conn, """SELECT id, code FROM requests WHERE owner_id=%s AND procedure='leave' AND id IS DISTINCT FROM %s
                                        AND status IN ('SUBMITTED','UNDER_REVIEW','APPROVED') AND data->>'leave_type'='PERSONAL_PAID'
                                        AND data->>'personal_event'=%s AND left(data->>'start_date',4)=%s""",
                               (owner["id"], request_id, data.get("personal_event"), str(y)))
                if same:
                    issues.append(Issue("PERSONAL_EVENT_POSSIBLY_REUSED", states.NEEDS_REVIEW,
                                        f"Đã có hồ sơ nghỉ cùng loại sự kiện trong năm ({', '.join(x['code'] or x['id'] for x in same)}); "
                                        "chưa có định danh sự kiện để đối chiếu nên cần chuyên viên xem xét.", "personal_event", _src(rule)))
        elif lt == "SICK":
            _sick(conn, owner, rs, count, ctx, computed, issues, data, request_id, d0, d1, cal_src)
        elif lt == "UNPAID":
            rule = rs.by_kind("unpaid_requires_agreement")
            issues.append(Issue("UNPAID_REQUIRES_AGREEMENT", states.NEEDS_REVIEW,
                                "Nghỉ không hưởng lương cần thỏa thuận với người sử dụng lao động; ứng dụng chưa có luồng xử lý thỏa thuận nên không gửi theo luồng thường — hãy liên hệ chuyên viên.",
                                "leave_type", _src(rule)))

        ov_rule = rs.by_kind("no_overlap")
        ov = db.all_(conn, """SELECT id, code FROM requests
                              WHERE owner_id=%s AND procedure='leave' AND status = ANY(%s) AND id IS DISTINCT FROM %s
                              AND (data->>'start_date')::date <= %s AND (data->>'end_date')::date >= %s ORDER BY id""",
                     (owner["id"], ov_rule["body"]["statuses"], request_id, d1, d0))
        computed["overlaps"] = [o["code"] or o["id"] for o in ov]
        if ov:
            issues.append(Issue("OVERLAPPING_REQUEST", states.INVALID,
                                f"Trùng thời gian với hồ sơ đã gửi/duyệt: {', '.join(computed['overlaps'])}.", "start_date", _src(ov_rule)))

        # Ràng buộc liên module do plugin khai báo: không gọi ở đây — sổ đăng ký thủ tục bọc bộ kiểm tra này bằng
        # plugins/step.apply (áp dụng chung cho mọi thủ tục có PluginHooks).

    # ---- 6) Tuyến duyệt (AUTH-04/07; RUI-21..24 khi rule có nhiều cấp) ----
    route_rule = rs.by_kind("approval_route_leave")
    route_missing: list[str] = []
    if "steps" in route_rule["body"]:
        approver = _route_positions(conn, owner, data, route_rule, computed, issues, route_missing)
    else:
        approver, why = walk_managers(conn, owner["unit_id"], {owner["id"]})
        if approver and "approver" not in (approver.get("roles") or []):
            issues.append(Issue("APPROVER_NOT_AUTHORIZED", states.NEEDS_REVIEW, f"Người duyệt {approver['full_name']} chưa có vai trò phê duyệt.", None, _src(route_rule)))
        if approver:
            computed["approver_id"] = approver["id"]
            computed["approver_name"] = approver["full_name"]
            computed["route"] = [{"step": 1, "approver_id": approver["id"], "approver_name": approver["full_name"]}]
        else:
            msg = "Cây đơn vị có vòng lặp; không xác định được người duyệt." if why == "ORG_CYCLE" else "Không xác định được người duyệt."
            issues.append(Issue("ORG_CYCLE" if why == "ORG_CYCLE" else "ROUTE_UNRESOLVED", states.NEEDS_REVIEW, msg, None, _src(route_rule)))

    # ---- 7) Trường bắt buộc khi gửi (LEAVE-07: điều kiện có phạm vi leave_type) ----
    submit_rule = rs.by_kind("submit_precondition", "leave")
    required = list(submit_rule["body"]["required_fields"])
    for cr in submit_rule["body"].get("conditional_required", []):
        if evaluate(cr["when"], {"working_days": computed.get("working_days"), "calendar_days": computed.get("calendar_days"), "leave_type": lt}):
            required.append(cr["field"])
    missing_submit = [f for f in required if not str(data.get(f) or "").strip()]
    for f in missing_submit:
        if f not in ("leave_type", "start_date", "end_date"):
            issues.append(Issue("MISSING_SUBMIT_FIELD", states.READY_TO_PREFILL, f"Cần bổ sung {label(f)} trước khi gửi.", f, _src(submit_rule)))
    for f in route_missing:  # nhiều người đồng thẩm quyền, chưa có mặc định → người dùng chọn (RUI-24)
        missing_submit.append(f)
        issues.append(Issue("MISSING_SUBMIT_FIELD", states.READY_TO_PREFILL, f"Cần chọn {label(f)} trong danh sách người đủ thẩm quyền.", f, _src(route_rule)))

    blocking = [i.level for i in issues if i.level in (states.INVALID, states.NEEDS_INFO, states.NEEDS_REVIEW)]
    if not calendar_ok and not blocking:
        blocking.append(states.NEEDS_REVIEW)
    facts = {"required_fields_complete": not missing_submit, "business_validation_passed": not blocking,
             "approval_route_resolved": approver is not None}
    if blocking:
        readiness = states.worst(blocking)
    elif evaluate(submit_rule["body"]["condition"], facts):
        readiness = states.READY_TO_SUBMIT
    else:
        readiness = states.READY_TO_PREFILL
    computed["facts"] = facts
    computed["rule_set_assumptions"] = rs.assumptions
    computed["fingerprint"] = {
        "procedure": "leave",  # ngày nghiệp vụ KHÔNG nằm trong fingerprint: qua nửa đêm, gate chạy lại sẽ tự chặn nếu ngày đã qua
        "temporal_rule": trule["id"], "working_days": computed.get("working_days"), "calendar_days": computed.get("calendar_days"),
        "counted": count.counted, "schedule_type": count.schedule_type, "balance_available": computed.get("balance_available"),
        "entitlement_days": computed.get("entitlement_days"), "overlaps": computed.get("overlaps"), "route": computed.get("route"),
        "leave_type": lt, "personal_event": data.get("personal_event"), "allocation": computed.get("allocation_plan"),
        "sick": [computed.get(k) for k in ("sick_max_days", "sick_used_days", "sick_document_deadline")] if lt == "SICK" else None,
        "unmapped": computed.get("unmapped_ledger_entries"), "location": data.get("location_id"),
    }
    computed.update(ctx.meta())
    return Validation(readiness, issues, computed, rs.id, missing_submit, [], _past_clar(issues), ctx.dynamic_gate)


def _sick(conn, owner, rs, count, ctx, computed, issues, data, request_id, d0, d1, cal_src) -> None:
    """Nghỉ ốm theo Luật BHXH 2024: số ngày tối đa/năm (Điều 43 k1), giấy tờ (Điều 47) và hạn nộp (Điều 48 k1),
    không trừ phép năm, BHXH chi trả (Điều 45 k2). Ứng dụng KHÔNG xét điều kiện loại trừ của Điều 42 k2 (tự gây thương tích,
    ma túy...) và KHÔNG tính tiền trợ cấp — bộ phận BHXH của đơn vị xử lý."""
    ent, docs, ben = rs.by_kind("sick_leave_entitlement"), rs.by_kind("sick_leave_documents"), rs.by_kind("sick_leave_benefit")
    eb, db_, bb = ent["body"], docs["body"], ben["body"]
    computed.update({"deduct_annual_balance": bb.get("deduct_annual_balance", False), "benefit_payer": bb.get("payer"),
                     "benefit_rate_percent": bb.get("rate_percent")})
    wd = count.working_days
    if wd == 0:
        issues.append(Issue("NO_WORKING_DAYS", states.INVALID, "Khoảng đã chọn không có ngày làm việc; ngày nghỉ lễ, tết, nghỉ hằng tuần "
                            "không tính vào thời gian hưởng chế độ ốm đau.", "start_date", _src(ent) + cal_src))
        return
    prof = db.one(conn, "SELECT work_condition, bhxh_contribution_years FROM employee_hr_profiles WHERE user_id=%s", (owner["id"],)) or {}
    years = prof.get("bhxh_contribution_years")
    cond = eb["work_condition_map"].get(prof.get("work_condition") or "")
    if years is None or cond is None:
        issues.append(Issue("SICK_ENTITLEMENT_DATA_MISSING", states.NEEDS_REVIEW,
                            "Chưa có số năm đóng BHXH bắt buộc hoặc điều kiện làm việc của bạn trong hồ sơ nhân sự nên chưa xác định được "
                            "số ngày tối đa hưởng chế độ ốm đau; cần bộ phận nhân sự cập nhật.", None, _src(ent)))
    else:
        band = next(b for b in eb["max_days_per_year"][cond]
                    if float(years) >= b["min_years"] and (b["below_years"] is None or float(years) < b["below_years"]))
        mx = band["days"]
        statuses = eb.get("count_statuses", ["SUBMITTED", "UNDER_REVIEW", "APPROVED"])
        used = db.one(conn, """SELECT coalesce(sum((last_validation->'computed'->>'working_days')::numeric),0) n FROM requests
                               WHERE owner_id=%s AND procedure='leave' AND data->>'leave_type'='SICK' AND status = ANY(%s)
                               AND id IS DISTINCT FROM %s AND left(data->>'start_date',4)=%s""",
                      (owner["id"], statuses, request_id, str(d0.year)))["n"]
        computed.update({"sick_max_days": mx, "sick_used_days": float(used), "sick_remaining_after": float(mx - used - wd),
                         "bhxh_contribution_years": float(years), "sick_work_condition": cond, "entitlement_days": mx})
        if used + wd > mx:
            issues.append(Issue("SICK_EXCEEDS_YEARLY_MAX", states.NEEDS_REVIEW,
                                f"Năm {d0.year} bạn đã có {float(used):g} ngày nghỉ ốm; thêm {wd} ngày làm việc sẽ vượt mức tối đa {mx} ngày "
                                f"(đóng BHXH {float(years):g} năm, điều kiện {'bình thường' if cond == 'normal' else 'nặng nhọc, độc hại'}). "
                                "Phần vượt chỉ được hưởng tiếp nếu là bệnh thuộc danh mục cần chữa trị dài ngày — cần chuyên viên xem xét.",
                                "end_date", _src(ent)))
    # Giấy tờ và hạn nộp: ngày trở lại làm việc (giả định) = ngày sau ngày nghỉ cuối; hạn = +45 ngày (Điều 48 khoản 1).
    back = d1 + dt.timedelta(days=1)
    deadline = back + dt.timedelta(days=int(db_["deadline_days_after_return"]))
    computed["sick_document_deadline"] = deadline.isoformat()
    tr, ev = data.get("treatment_type"), data.get("evidence_type")
    if tr and tr not in SICK_TREATMENTS:
        issues.append(Issue("UNKNOWN_TREATMENT_TYPE", states.INVALID, "Hình thức điều trị không hợp lệ.", "treatment_type"))
    elif ev and ev not in SICK_EVIDENCE:
        issues.append(Issue("UNKNOWN_EVIDENCE_TYPE", states.INVALID, "Loại giấy tờ không hợp lệ.", "evidence_type"))
    elif tr and ev and ev not in db_["evidence"][tr]:
        issues.append(Issue("EVIDENCE_NOT_FOR_TREATMENT", states.INVALID,
                            f"{SICK_EVIDENCE[ev]} không thuộc giấy tờ cho {SICK_TREATMENTS[tr].lower()} theo Điều 47; hãy chọn lại.",
                            "evidence_type", _src(docs)))
    if ctx.dynamic_gate and ctx.reference_date > deadline:
        issues.append(Issue("SICK_DOCUMENT_DEADLINE_PASSED", states.NEEDS_REVIEW,
                            f"Đã quá hạn nộp hồ sơ hưởng chế độ ốm đau ({fmt(deadline)}, 45 ngày kể từ ngày trở lại làm việc); cần chuyên viên xem xét.",
                            "end_date", _src(docs)))
    elif not (ev and data.get("evidence_no")):
        allowed = db_["evidence"].get(tr) if tr else db_["evidence"]["INPATIENT"] + db_["evidence"]["OUTPATIENT"]
        issues.append(Issue("SICK_EVIDENCE_PENDING", states.READY_TO_SUBMIT,
                            f"Chưa có thông tin giấy tờ. Bạn nộp một trong các giấy: {'; '.join(SICK_EVIDENCE[x] for x in allowed)} "
                            f"cho đơn vị chậm nhất {fmt(deadline)} để được giải quyết chế độ ốm đau.", "evidence_type", _src(docs)))
    issues.append(Issue("SICK_NOT_DEDUCTED", states.READY_TO_SUBMIT,
                        f"Nghỉ ốm không trừ phép năm; trợ cấp ốm đau bằng {bb.get('rate_percent')}% tiền lương làm căn cứ đóng BHXH do quỹ BHXH chi trả "
                        "(ứng dụng không tính tiền trợ cấp).", None, _src(ent) + _src(ben)))


def _annual_buckets(conn, owner, rs, bucket_rule, count, ctx, computed, issues, cal_src, y) -> None:
    """Phép năm theo bucket có hạn (RUI-10/14/16): phân bổ từng ngày làm việc vào nguồn đủ điều kiện cho chính ngày đó."""
    rule = rs.by_kind("annual_balance")
    src = _src(bucket_rule) + _src(rule)
    if count.working_days == 0:
        issues.append(Issue("NO_WORKING_DAYS", states.INVALID, "Khoảng đã chọn không có ngày làm việc theo lịch của bạn, không cần đăng ký phép.", "start_date", cal_src))
        return
    if not db.one(conn, "SELECT 1 FROM leave_buckets WHERE user_id=%s", (owner["id"],)):
        issues.append(Issue("NO_LEAVE_LEDGER", states.NEEDS_REVIEW, f"Chưa có nguồn phép (sổ phép) năm {y}; không coi là số dư 0.", None, src))
        return
    n_unmapped = lb.unmapped_count(conn, owner["id"], y)
    if n_unmapped:
        computed["unmapped_ledger_entries"] = n_unmapped
        issues.append(Issue("LEDGER_UNMAPPED", states.NEEDS_REVIEW,
                            f"Có {n_unmapped} bút toán sổ phép năm {y} chưa xác định được nguồn phép (năm trước/năm nay/ứng); cần chuyên viên đối chiếu trước khi tính.",
                            None, src))
        return
    excl = (ctx.request_id, ctx.cycle) if ctx.phase == vctx.APPROVAL else (None, None)
    p = lb.plan(conn, owner["id"], count.counted, bucket_rule["body"], exclude_request=excl[0], exclude_cycle=excl[1])
    computed.update({"balance_available": float(p.available_for_range), "allocation_plan": [{**a, "days": float(a["days"])} for a in p.allocations],
                     "allocation_by_source": p.by_source(), "expired_unusable": float(p.expired_unusable),
                     "pending_not_usable": float(p.pending_not_usable), "balance_model": "bucket"})
    if ctx.phase == vctx.APPROVAL:
        mine = db.one(conn, """SELECT coalesce(sum(CASE op WHEN 'RESERVE' THEN days WHEN 'RELEASE' THEN -days ELSE 0 END),0) s
                               FROM leave_allocations WHERE request_id=%s AND cycle=%s""", (ctx.request_id, ctx.cycle))["s"]
        computed["own_reserved_days"] = float(mine)
        if mine and Decimal(count.working_days) != Decimal(mine):
            issues.append(Issue("CALENDAR_CHANGED_SINCE_SUBMIT", states.NEEDS_REVIEW,
                                f"Số ngày làm việc hiện tính ({count.working_days}) khác số ngày đã giữ chỗ khi gửi ({float(mine):g}); cần xem lại.", None, cal_src))
    if p.ok:
        computed["balance_after"] = float(p.available_for_range - count.working_days)
        return
    prof = db.one(conn, "SELECT carryover_agreement FROM employee_hr_profiles WHERE user_id=%s", (owner["id"],))
    agreement = (prof or {}).get("carryover_agreement", "unknown")
    level = rule["body"]["on_insufficient"].get(agreement, states.NEEDS_REVIEW)
    extra = []
    if p.expired_unusable > 0:
        extra.append(f"{float(p.expired_unusable):g} ngày phép năm trước đã hết hạn sử dụng nên không được tính")
    if p.pending_not_usable > 0:
        extra.append(f"{float(p.pending_not_usable):g} ngày phép ứng chưa được duyệt nên chưa dùng được")
    first = fmt(dt.date.fromisoformat(p.shortfall_dates[0]))
    msg = (f"Không đủ số dư phép khả dụng cho {len(p.shortfall_dates)}/{count.working_days} ngày làm việc (từ {first}); "
           f"khả dụng cho khoảng này: {float(p.available_for_range):g} ngày" + (f" ({'; '.join(extra)})" if extra else "") + ". "
           "Hệ thống không tự chuyển sang nghỉ không hưởng lương hay tự ứng phép năm sau.")
    if level != states.INVALID:
        msg += " Thỏa thuận nghỉ gộp chưa rõ nên cần chuyên viên xác nhận."
    computed["shortfall_dates"] = p.shortfall_dates
    issues.append(Issue("INSUFFICIENT_BALANCE", level, msg, "end_date", src))


def _route_positions(conn, owner, data, route_rule, computed, issues, route_missing) -> dict | None:
    """Tuyến nhiều cấp theo vị trí (RUI-21..23): ứng viên lấy từ approver_positions; lựa chọn của client phải thuộc
    đúng vị trí; không bỏ cấp bằng payload (tuyến do server dựng). Trả người duyệt bước đầu."""
    route, options = [], {}
    src = _src(route_rule)
    owner_unit = db.one(conn, "SELECT id, parent_id FROM units WHERE id=%s", (owner["unit_id"],))
    for st in route_rule["body"]["steps"]:
        fieldname = st["field"]
        if st["scope"] == "owner_unit":
            holds = db.one(conn, "SELECT 1 FROM approver_positions WHERE user_id=%s AND position=%s AND unit_id=%s",
                           (owner["id"], st["position"], owner["unit_id"]))
            if (holds and st.get("if_owner_holds_position") == "skip") or (owner_unit and owner_unit["parent_id"] is None):
                if data.get(fieldname):
                    issues.append(Issue("APPROVER_NOT_IN_POSITION", states.INVALID, f"Hồ sơ của bạn không có bước {st['label']}.", fieldname, src))
                continue
            cands = db.all_(conn, """SELECT u.id, u.full_name, u.roles FROM approver_positions ap JOIN users u ON u.id=ap.user_id
                                     WHERE ap.position=%s AND ap.unit_id=%s AND u.id<>%s ORDER BY u.id""",
                            (st["position"], owner["unit_id"], owner["id"]))
        else:
            cands = db.all_(conn, """SELECT DISTINCT u.id, u.full_name, u.roles FROM approver_positions ap JOIN users u ON u.id=ap.user_id
                                     WHERE ap.position=%s AND u.id<>%s ORDER BY u.id""", (st["position"], owner["id"]))
        options[fieldname] = [{"id": c["id"], "name": c["full_name"]} for c in cands]
        chosen = data.get(fieldname)
        pick = None
        if chosen:
            pick = next((c for c in cands if c["id"] == chosen), None)
            if pick is None:
                issues.append(Issue("APPROVER_NOT_IN_POSITION", states.INVALID,
                                    f"Người được chọn không thuộc danh sách {st['label']} đủ thẩm quyền.", fieldname, src))
                continue
        elif not cands:
            issues.append(Issue("ROUTE_UNRESOLVED", states.NEEDS_REVIEW, f"Không có người giữ vị trí {st['label']} để duyệt.", None, src))
            continue
        else:
            default = next((c for c in cands if c["id"] == st.get("default_user_id")), None)
            pick = default or (cands[0] if len(cands) == 1 else None)
            if pick is None:
                route_missing.append(fieldname)
                continue
        if "approver" not in (pick["roles"] or []):
            issues.append(Issue("APPROVER_NOT_AUTHORIZED", states.NEEDS_REVIEW, f"{pick['full_name']} chưa có vai trò phê duyệt.", None, src))
        route.append({"step": len(route) + 1, "approver_id": pick["id"], "approver_name": pick["full_name"], "label": st["label"],
                      "position": st["position"], "chosen_by": "user" if chosen else "default"})
    ids = [r["approver_id"] for r in route]
    if len(set(ids)) != len(ids):
        issues.append(Issue("ROUTE_DUPLICATE_APPROVER", states.NEEDS_REVIEW,
                            "Một người giữ hai cấp duyệt của hồ sơ; chưa có chính sách gộp cấp nên cần chuyên viên xử lý.", None, src))
    computed["approver_options"] = options
    if route:
        computed["route"] = route
        computed["approver_id"], computed["approver_name"] = route[0]["approver_id"], route[0]["approver_name"]
    return db.one(conn, "SELECT id, full_name, unit_id, roles FROM users WHERE id=%s", (route[0]["approver_id"],)) if route and not route_missing else None
