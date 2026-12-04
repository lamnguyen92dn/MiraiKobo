"""Bộ kiểm tra đề nghị cấp/thay đổi/thu hồi quyền truy cập (danh mục và tuyến giả lập) — theo PHASE.
Kết quả chỉ là ĐỀ NGHỊ; không thay đổi quyền thật. Quyền "hiện có" = ACTIVE và còn hạn tới hết ngày địa phương
(ACCESS-04, TIME-16). valid_until được kiểm tra độc lập với max_days (ACCESS-06/07)."""
from __future__ import annotations

import datetime as dt

from .. import db
from . import context as vctx
from . import rulesets, states
from .labels import label
from .leave_gate import Issue, Validation, _src, fmt, parse_iso_date, walk_managers
from .rules_engine import evaluate

ACTIONS = {"GRANT": "Cấp quyền", "CHANGE": "Thay đổi quyền", "REVOKE": "Thu hồi quyền"}
PENDING_STATUSES = ("SUBMITTED", "UNDER_REVIEW", "APPROVED")


def can_request_for(conn, requester: dict, beneficiary_id: str) -> bool:
    if beneficiary_id == requester["id"]:
        return True
    ben = db.one(conn, "SELECT unit_id FROM users WHERE id=%s", (beneficiary_id,))
    if ben is None:
        return False
    unit = db.one(conn, "SELECT manager_id FROM units WHERE id=%s", (ben["unit_id"],))
    return unit is not None and unit["manager_id"] == requester["id"]


def current_grants(conn, user_id: str, system_id: str, on: dt.date) -> dict[str, dict]:
    """Quyền thực sự còn hiệu lực ngày `on` (ACTIVE và valid_until null hoặc >= on)."""
    rows = db.all_(conn, """SELECT * FROM simulated_grants WHERE user_id=%s AND system_id=%s AND status='ACTIVE'
                            AND (valid_until IS NULL OR valid_until >= %s)""", (user_id, system_id, on))
    return {g["role_id"]: g for g in rows}


def expired_active(conn, user_id: str, system_id: str, on: dt.date) -> list[str]:
    return [r["role_id"] for r in db.all_(conn, """SELECT role_id FROM simulated_grants WHERE user_id=%s AND system_id=%s
                                                   AND status='ACTIVE' AND valid_until < %s""", (user_id, system_id, on))]


def _res(issues, computed, rs_id, missing_submit, missing, ctx) -> Validation:
    blocking = [i.level for i in issues if i.level in (states.INVALID, states.NEEDS_INFO, states.NEEDS_REVIEW)]
    computed.update(ctx.meta())
    return Validation(states.worst(blocking) if blocking else states.READY_TO_SUBMIT, issues, computed, rs_id, missing_submit, missing, None, ctx.dynamic_gate)


def validate_access(conn, requester: dict, data: dict, today_or_ctx, *, request_id: str | None = None,
                    dynamic_gate: bool = True) -> Validation:
    ctx = today_or_ctx if isinstance(today_or_ctx, vctx.ValidationContext) else vctx.ValidationContext(
        vctx.NEW_SUBMISSION, dt.datetime.combine(today_or_ctx, dt.time(9)), today_or_ctx, today_or_ctx, request_id, dynamic_gate)
    request_id = ctx.request_id or request_id
    today = ctx.business_date
    issues: list[Issue] = []
    computed: dict = {}
    missing: list[str] = []
    action, sys_id = data.get("action"), data.get("system_id")
    ben_id = data.get("beneficiary_id") or requester["id"]
    role_id, from_role = data.get("role_id"), data.get("from_role_id")

    if action in (None, ""):
        missing.append("action")
        issues.append(Issue("MISSING_ACTION", states.NEEDS_INFO, "Chưa rõ cấp, thay đổi hay thu hồi quyền.", "action"))
    elif action not in ACTIONS:
        issues.append(Issue("INVALID_ACTION", states.INVALID, f"Thao tác '{action}' không hợp lệ.", "action"))
    if not sys_id:
        missing.append("system_id")
        issues.append(Issue("MISSING_SYSTEM", states.NEEDS_INFO, "Chưa rõ hệ thống đích.", "system_id"))
    if action in ("GRANT", "CHANGE") and not role_id:
        missing.append("role_id")
        issues.append(Issue("MISSING_ROLE", states.NEEDS_INFO, "Chưa chọn nhóm quyền cụ thể trong danh mục (\"toàn quyền\" chưa đủ để xác định).", "role_id"))
    if (action == "CHANGE" and not from_role) or (action == "REVOKE" and not (from_role or role_id)):
        missing.append("from_role_id")
        issues.append(Issue("MISSING_CURRENT_ROLE", states.NEEDS_INFO, "Chưa rõ quyền hiện có cần thay đổi/thu hồi.", "from_role_id"))

    # Thời hạn: luôn kiểm tra khi có nhập, độc lập với max_days (ACCESS-06, TIME-16)
    vu, vu_err = parse_iso_date(data.get("valid_until"))
    if vu_err:
        issues.append(Issue("INVALID_DATE", states.INVALID, "Thời hạn không phải ngày hợp lệ theo dạng YYYY-MM-DD.", "valid_until"))
    rs_all = rulesets.rule_sets_for_period(conn, today, today)
    rs = rulesets.rule_set_by_id(conn, ctx.rule_set_id) if ctx.rule_set_id else (rs_all[0] if len(rs_all) == 1 else None)
    trule = rs.by_kind("access_temporal") if rs and rs.by_kind("access_temporal") else vctx.DEFAULT_ACCESS_TIME
    computed["temporal_rule_id"] = trule["id"]
    if ctx.dynamic_gate and vu and action in trule["body"]["actions"] and vu < today:
        issues.append(Issue("VALID_UNTIL_PAST", states.INVALID,
                            f"Thời hạn {fmt(vu)} đã qua so với ngày hiện tại {fmt(today)} (quyền có hiệu lực tới hết ngày được chọn).",
                            "valid_until", _src(trule)))
    if missing or any(i.code in ("INVALID_ACTION",) for i in issues):
        return _res(issues, computed, None, [], missing, ctx)

    if rs is None:
        issues.append(Issue("RULESET_CONFLICT" if len(rs_all) > 1 else "NO_APPLICABLE_POLICY", states.NEEDS_REVIEW,
                            "Có nhiều bộ quy tắc cùng hiệu lực; cần xác định ưu tiên." if len(rs_all) > 1 else "Không có bộ quy tắc đề nghị quyền đang hiệu lực.", None))
        return _res(issues, computed, None, [], [], ctx)
    miss_k = rulesets.missing_kinds(rs, [("access_requester", None), ("approval_route_access", None), ("submit_precondition", "access")])
    if miss_k:
        issues.append(Issue("RULESET_INCOMPLETE", states.NEEDS_REVIEW, f"Bộ quy tắc {rs.id} thiếu quy tắc bắt buộc: {', '.join(miss_k)}.", None))
        return _res(issues, computed, rs.id, [], [], ctx)
    req_rule, route_rule = rs.by_kind("access_requester"), rs.by_kind("approval_route_access")

    system = db.one(conn, "SELECT * FROM access_systems WHERE id=%s", (sys_id,))
    if system is None:
        issues.append(Issue("UNKNOWN_SYSTEM", states.INVALID, f"Hệ thống '{sys_id}' không có trong danh mục.", "system_id"))
        return _res(issues, computed, rs.id, [], [], ctx)
    ben = db.one(conn, "SELECT id, full_name, unit_id FROM users WHERE id=%s", (ben_id,))
    if ben is None or not can_request_for(conn, requester, ben_id):
        # Không tiết lộ người khác có tồn tại hay không (ACCESS-02, T40).
        issues.append(Issue("REQUESTER_NOT_ALLOWED", states.INVALID,
                            "Bạn chỉ được đề nghị quyền cho chính mình hoặc thành viên đơn vị do bạn quản lý.", "beneficiary_id", _src(req_rule)))
        return _res(issues, computed, rs.id, [], [], ctx)
    computed.update({"system_name": system["name"], "beneficiary_name": ben["full_name"], "beneficiary_id": ben_id})

    def role_of(rid):
        return db.one(conn, "SELECT * FROM access_roles WHERE system_id=%s AND id=%s", (sys_id, rid)) if rid else None

    target_id = role_id if action in ("GRANT", "CHANGE") else (from_role or role_id)
    role = role_of(target_id)
    if role is None:  # DATA-06/ACCESS-03: đúng ID thuộc đúng hệ thống, không dùng tên gần giống
        issues.append(Issue("UNKNOWN_ROLE", states.INVALID, f"Nhóm quyền '{target_id}' không có trong danh mục của {system['name']}.",
                            "role_id" if action != "REVOKE" else "from_role_id"))
        return _res(issues, computed, rs.id, [], [], ctx)
    src_role = role_of(from_role) if action == "CHANGE" else None
    if action == "CHANGE" and src_role is None:
        issues.append(Issue("UNKNOWN_ROLE", states.INVALID, f"Quyền hiện tại '{from_role}' không có trong danh mục của {system['name']}.", "from_role_id"))
        return _res(issues, computed, rs.id, [], [], ctx)
    computed.update({"role_name": role["name"], "sensitivity": role["sensitivity"], "max_days": role["max_days"]})

    grants = current_grants(conn, ben_id, sys_id, today)
    computed["current_roles"] = sorted(grants)
    computed["current_grants"] = {k: (v["valid_until"].isoformat() if v["valid_until"] else None) for k, v in sorted(grants.items())}
    exp = expired_active(conn, ben_id, sys_id, today)
    if exp:
        computed["expired_active_records"] = exp
    pending = db.all_(conn, """SELECT id, code, status FROM requests WHERE procedure='access' AND status = ANY(%s) AND id IS DISTINCT FROM %s
                               AND coalesce(data->>'beneficiary_id', owner_id) = %s AND data->>'system_id' = %s ORDER BY id""",
                      (list(PENDING_STATUSES), request_id, ben_id, sys_id))
    computed["pending_conflicts"] = [p["code"] or p["id"] for p in pending]

    if ctx.dynamic_gate:
        if action in ("GRANT", "CHANGE") and role["allowed_units"] and ben["unit_id"] not in role["allowed_units"]:
            issues.append(Issue("ROLE_OUT_OF_SCOPE", states.INVALID,
                                f"Nhóm quyền '{role['name']}' chỉ dành cho đơn vị được phép; người hưởng quyền không thuộc phạm vi này.", "role_id", _src(req_rule)))
        if action == "GRANT" and role_id in grants:
            issues.append(Issue("ALREADY_GRANTED", states.INVALID, "Người hưởng quyền đã có quyền này còn hiệu lực.", "role_id"))
        if action == "CHANGE":
            if from_role not in grants:
                issues.append(Issue("CURRENT_ROLE_NOT_FOUND", states.INVALID, "Không có quyền hiện tại còn hiệu lực cần thay đổi.", "from_role_id"))
            if from_role == role_id:
                issues.append(Issue("CHANGE_SAME_ROLE", states.INVALID, "Quyền mới trùng quyền hiện tại.", "role_id"))
            elif role_id in grants:
                issues.append(Issue("TARGET_ALREADY_GRANTED", states.INVALID, "Người hưởng quyền đã có quyền đích còn hiệu lực.", "role_id"))
        if action == "REVOKE" and target_id not in grants:
            issues.append(Issue("NOTHING_TO_REVOKE", states.INVALID,
                                "Không có quyền còn hiệu lực để thu hồi" + (" (bản ghi đã hết hạn)." if target_id in exp else "."), "from_role_id"))
        if pending:
            issues.append(Issue("PENDING_ACCESS_REQUEST", states.INVALID,
                                f"Đã có đề nghị khác đang xử lý cho cùng người hưởng/hệ thống: {', '.join(computed['pending_conflicts'])}.", "system_id"))
        if action in ("GRANT", "CHANGE") and role["max_days"] is not None:  # ACCESS-07: 0 vẫn là giới hạn
            if vu is None and not vu_err:
                issues.append(Issue("MISSING_VALID_UNTIL", states.READY_TO_PREFILL, f"Cần thời hạn (tối đa {role['max_days']} ngày).", "valid_until"))
            elif vu and (vu - today).days > role["max_days"]:
                issues.append(Issue("VALID_UNTIL_OUT_OF_RANGE", states.INVALID,
                                    f"Thời hạn tối đa {role['max_days']} ngày kể từ hôm nay (tới hết ngày {fmt(today + dt.timedelta(days=role['max_days']))}).",
                                    "valid_until", _src(trule)))

    # ---- Tuyến duyệt: bước trưởng đơn vị BẮT BUỘC (AUTH-04/05/06) ----
    route = []
    mgr, why = walk_managers(conn, ben["unit_id"], {ben_id, requester["id"]})
    if mgr is None:
        issues.append(Issue("ORG_CYCLE" if why == "ORG_CYCLE" else "ROUTE_UNRESOLVED", states.NEEDS_REVIEW,
                            "Không xác định được trưởng đơn vị (bước duyệt bắt buộc).", None, _src(route_rule)))
    else:
        route.append({"step": 1, "approver_id": mgr["id"], "label": "Trưởng đơn vị"})
    if role["sensitivity"] in ("elevated", "admin") and action != "REVOKE":
        route.append({"step": len(route) + 1, "approver_id": system["owner_id"], "label": "Chủ hệ thống"})
    if role["sensitivity"] == "admin" and action != "REVOKE":
        route.append({"step": len(route) + 1, "approver_id": "u_at01", "label": "Chuyên viên ATTT"})
    ids = [s["approver_id"] for s in route]
    users = {u["id"]: u for u in db.all_(conn, "SELECT id, full_name, roles FROM users WHERE id = ANY(%s)", (ids,))}
    for s in route:
        s["approver_name"] = users.get(s["approver_id"], {}).get("full_name")
        if s["approver_id"] not in users or "approver" not in (users[s["approver_id"]]["roles"] or []):
            issues.append(Issue("APPROVER_NOT_AUTHORIZED", states.NEEDS_REVIEW, f"Người duyệt bước {s['step']} không tồn tại hoặc chưa có vai trò phê duyệt.", None, _src(route_rule)))
    if any(a in (requester["id"], ben_id) for a in ids):
        issues.append(Issue("ROUTE_SELF_APPROVAL", states.NEEDS_REVIEW, "Tuyến duyệt chứa chính người đề nghị/hưởng quyền; cần chuyên viên chỉ định người duyệt khác.", None, _src(route_rule)))
    if len(set(ids)) != len(ids):
        issues.append(Issue("ROUTE_DUPLICATE_APPROVER", states.NEEDS_REVIEW, "Một người đảm nhận nhiều bước duyệt; chưa có chính sách gộp bước nên cần chuyên viên xử lý.", None, _src(route_rule)))
    computed["route"] = route

    # ---- Trường bắt buộc theo action (ACCESS-09) ----
    submit_rule = rs.by_kind("submit_precondition", "access")
    b = submit_rule["body"]
    req_fields = list(b.get("required_by_action", {}).get(action, b["required_fields"]))
    d2 = dict(data, beneficiary_id=ben_id)
    missing_submit = [f for f in req_fields if not str(d2.get(f) or "").strip()]
    for f in missing_submit:
        issues.append(Issue("MISSING_SUBMIT_FIELD", states.READY_TO_PREFILL, f"Cần bổ sung {label(f)} trước khi gửi.", f, _src(submit_rule)))
    if any(i.code == "MISSING_VALID_UNTIL" for i in issues):
        missing_submit.append("valid_until")
    blocking = [i.level for i in issues if i.level in (states.INVALID, states.NEEDS_INFO, states.NEEDS_REVIEW)]
    facts = {"required_fields_complete": not missing_submit, "business_validation_passed": not blocking,
             "approval_route_resolved": bool(route) and mgr is not None}
    if blocking:
        readiness = states.worst(blocking)
    elif evaluate(b["condition"], facts):
        readiness = states.READY_TO_SUBMIT
    else:
        readiness = states.READY_TO_PREFILL
    computed["facts"] = facts
    computed["fingerprint"] = {  # STATE-06: dữ liệu quyết định riêng của thủ tục quyền
        "procedure": "access",
        "action": action, "system": sys_id, "role": target_id, "from_role": from_role, "beneficiary": ben_id,
        "current_grants": computed["current_grants"], "pending": computed["pending_conflicts"], "route": route,
        "sensitivity": role["sensitivity"], "allowed_units": role["allowed_units"], "max_days": role["max_days"],
        "valid_until": data.get("valid_until"), "temporal_rule": trule["id"],
    }
    computed.update(ctx.meta())
    return Validation(readiness, issues, computed, rs.id, missing_submit, [], None, ctx.dynamic_gate)
