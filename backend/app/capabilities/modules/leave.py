"""Module "leave" — đăng ký nghỉ phép/nghỉ việc riêng. Schema trường lấy từ DTO canonical (domain/dto.py: leave)."""
from __future__ import annotations

from ... import clock, db
from ...domain import leave_balance
from ...services import leave_info
from .. import drafts
from ..bindings import ExecContext, bind, register, Binding

M = "leave"


@bind(M, "leave", "get_context", "read")
def get_context(ectx: ExecContext, a: dict) -> dict:
    p = ectx.principal
    with db.tx() as conn:
        today = clock.today(conn)
        year = int(a.get("year") or today.year)
        prof = db.one(conn, "SELECT schedule_type, carryover_agreement FROM employee_hr_profiles WHERE user_id=%s", (p.id,))
        cal = db.one(conn, "SELECT status FROM holiday_calendars WHERE year=%s", (year,))
        sm = leave_balance.summary(conn, p.id, year, today)
    return {"data": {"year": year, "available_now_days": sm["totals"]["available_now"] if sm["buckets"] else None,
                     "totals": sm["totals"], "definitions": sm["definitions"],
                     "buckets": [{k: b[k] for k in ("label", "granted", "used", "reserved", "remaining", "valid_until", "state")} for b in sm["buckets"]],
                     "schedule_type": prof and prof["schedule_type"], "carryover_agreement": prof and prof["carryover_agreement"],
                     "holiday_calendar_status": cal and ("approved" if str(cal["status"]).startswith("approved") else cal["status"]), "unmapped_ledger_entries": len(sm["unmapped_ledger_entries"]),
                     },
            "meta": {"source": "leave_balance.summary", "freshness": "LIVE", "scope": {"key": "SELF", "label": "Nguồn phép của chính bạn"},
                     "observed_at": sm["as_of"]}}


@bind(M, "leave", "get_options", "read")
def get_options(ectx: ExecContext, a: dict) -> dict:
    o = leave_info.options(ectx.principal)
    return {"data": o, "meta": {"source": "leave_info.options", "freshness": "LIVE"}}


bind(M, "leave", "precheck", "check")(lambda e, a: drafts.precheck("leave", e, a))
bind(M, "leave", "create_draft", "write_draft", side_effects="create_draft")(lambda e, a: drafts.create("leave", e, a))
bind(M, "leave", "update_draft", "write_draft", side_effects="update_draft")(lambda e, a: drafts.update("leave", e, a))
bind(M, "leave", "validate_draft", "check")(drafts.validate)
register(Binding(M, "leave", "submit", "human_only", "human_only", None, "submit_request"))

_P = "leave.request"
_OPS = lambda **kw: {"exposure": {"modes": ["C", "C0"]}, "execution_policy": {"timeout_ms": 15000, "max_retries": 0}, **kw}  # noqa: E731

DECLARATION = {
    "manifest_schema_version": "1.0", "module_id": M, "module_version": "2.1.0", "lifecycle": "active", "title": "Nghỉ phép",
    "permissions": [{"key": _P, "description": "Lập/sửa đơn nghỉ phép, nghỉ việc riêng của chính mình"}],
    "capabilities": [
        {"id": "leave.registration", "title": "Đăng ký nghỉ phép / nghỉ việc riêng",
         "description": "Kiểm tra điều kiện và lập bản nháp đơn nghỉ (phép năm, việc riêng hưởng lương, không lương), mở biểu mẫu và điền sẵn. Gửi đơn do người dùng bấm.",
         "intent_examples": ["Đăng ký nghỉ phép từ 05/10/2026 đến 06/10/2026", "Tôi muốn xin nghỉ ngày mai", "Con tôi kết hôn, tôi xin nghỉ",
                             "Đổi ngày kết thúc đơn nghỉ", "Ngày 30/09 đăng ký nghỉ được không?"],
         "keywords": ["nghỉ phép", "xin nghỉ", "đơn nghỉ", "phép năm", "việc riêng", "nghỉ không lương", "đăng ký nghỉ"],
         "synonyms": ["xin phép", "nghỉ việc riêng", "nghỉ cưới", "nghỉ tang"],
         "operation_ids": ["leave.precheck", "leave.create_draft", "leave.update_draft", "leave.validate_draft", "leave.open_draft_form",
                           "leave.get_options", "leave.submit"],
         "permission_keys": [_P],
         "limits": "Nghỉ chế độ (ốm, thai sản...) chưa có quy trình: server trả NEEDS_REVIEW. Không nghỉ nửa ngày; một khoảng liên tục mỗi đơn."},
        {"id": "leave.balance", "title": "Số dư / nguồn phép năm",
         "description": "Xem nguồn phép (năm trước chuyển sang, năm nay, ứng) và số còn khả dụng hôm nay của chính người dùng.",
         "intent_examples": ["Tôi còn bao nhiêu ngày phép?", "Phép năm trước của tôi còn dùng được không?"],
         "keywords": ["số dư phép", "còn bao nhiêu ngày phép", "nguồn phép", "phép còn lại", "phép tồn"],
         "synonyms": ["ngày phép còn lại"], "operation_ids": ["leave.get_context"], "permission_keys": [_P]},
    ],
    "operations": [
        {"id": "leave.get_context", "contract_version": "1.0.0", "kind": "read", "title": "Nguồn phép và số dư của tôi",
         "description": "Tổng định mức, đã dùng, giữ chỗ, hết hạn, còn khả dụng hôm nay (theo bucket) của chính người dùng.",
         "input_schema": {"type": "object", "properties": {"year": {"type": ["integer", "null"], "minimum": 2000, "maximum": 2100}},
                          "additionalProperties": False},
         "output": {"type": "object"}, "authorization": {"all_of": [_P], "scope_key": "SELF"},
         "exposure": {"modes": ["B", "C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "leave", "handler_key": "get_context"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}},
        {"id": "leave.get_options", "contract_version": "1.0.0", "kind": "read", "title": "Danh mục cho đơn nghỉ",
         "description": "Hình thức nghỉ (kèm trạng thái hỗ trợ), địa điểm, ứng viên lãnh đạo duyệt theo vị trí của người dùng.",
         "input_schema": {"type": "object", "properties": {}, "additionalProperties": False},
         "output": {"type": "object"}, "authorization": {"all_of": [_P], "scope_key": "SELF"},
         "exposure": {"modes": ["B", "C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "leave", "handler_key": "get_options"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}},
        _OPS(id="leave.precheck", contract_version="1.0.0", kind="check", title="Kiểm tra đơn nghỉ (chỉ đọc)",
             description="Chạy bộ kiểm tra của server cho các trường đã biết mà KHÔNG tạo hồ sơ (ngày đã qua, đảo ngày, số dư...).",
             when_to_use="Trước khi lập nháp, hoặc khi người dùng hỏi 'ngày này đăng ký được không'.",
             input_schema=drafts.fields_schema("leave"), output={"type": "validation"},
             authorization={"all_of": [_P], "scope_key": "SELF"},
             binding={"adapter": "local_service", "service_id": "leave", "handler_key": "precheck"}),
        _OPS(id="leave.create_draft", contract_version="2.1.0", kind="write_draft", title="Lập bản nháp đơn nghỉ",
             description="Tạo bản nháp với các trường ĐÃ BIẾT (không điền trường chưa biết); server kiểm tra và trả readiness.",
             side_effects="create_draft", input_schema=drafts.fields_schema("leave"), output={"type": "validation"},
             authorization={"all_of": [_P], "scope_key": "SELF"},
             binding={"adapter": "local_service", "service_id": "leave", "handler_key": "create_draft"},
             execution_policy={"timeout_ms": 15000, "max_retries": 0, "idempotency": "idempotency_key"}),
        _OPS(id="leave.update_draft", contract_version="2.1.0", kind="write_draft", title="Sửa bản nháp đơn nghỉ",
             description="Sửa các trường của bản nháp hiện tại (cần expected_version); trường không gửi được giữ nguyên. Nếu bản nháp đang hiển thị trên biểu mẫu, máy chủ tự điền lại biểu mẫu theo phiên bản mới.",
             side_effects="update_draft", input_schema=drafts.fields_schema("leave", extra=drafts.DRAFT_REF, extra_required=("draft_id", "expected_version")),
             output={"type": "validation"}, authorization={"all_of": [_P], "scope_key": "OWN_DRAFT", "object_acl_required": True},
             binding={"adapter": "local_service", "service_id": "leave", "handler_key": "update_draft"},
             execution_policy={"timeout_ms": 15000, "max_retries": 0, "idempotency": "expected_version"}),
        _OPS(id="leave.validate_draft", contract_version="1.0.0", kind="check", title="Kiểm tra lại bản nháp",
             description="Chạy lại bộ kiểm tra cho bản nháp đã lưu.",
             input_schema={"type": "object", "properties": {"draft_id": drafts.DRAFT_REF["draft_id"]}, "required": ["draft_id"], "additionalProperties": False},
             output={"type": "validation"}, authorization={"all_of": [_P], "scope_key": "OWN_DRAFT", "object_acl_required": True},
             binding={"adapter": "local_service", "service_id": "leave", "handler_key": "validate_draft"}),
        _OPS(id="leave.open_draft_form", contract_version="1.0.0", kind="ui", title="Mở biểu mẫu và điền bản nháp",
             description="Mở trang đăng ký nghỉ phép và điền bản nháp đã kiểm tra (READY_TO_PREFILL/READY_TO_SUBMIT). Không gửi hồ sơ.",
             side_effects="ui_navigation",
             input_schema={"type": "object", "properties": {"draft_id": drafts.DRAFT_REF["draft_id"]}, "required": ["draft_id"], "additionalProperties": False},
             output={"type": "ui_dispatch"}, authorization={"all_of": [_P], "scope_key": "OWN_DRAFT", "object_acl_required": True},
             binding={"adapter": "local_service", "service_id": "ui_commands", "handler_key": "open_draft_form"},
             presentation={"screen_id": "leave.registration_form", "requires_ui_ack": True}),
        {"id": "leave.submit", "contract_version": "1.0.0", "kind": "human_only", "title": "Gửi đơn nghỉ",
         "description": "Người dùng tự bấm 'Gửi đăng ký' trên biểu mẫu; server kiểm tra lại toàn bộ khi gửi. Trợ lý không gửi thay.",
         "side_effects": "submit_request", "input_schema": {"type": "object", "properties": {}, "additionalProperties": False},
         "output": {"type": "explanation"}, "authorization": {"all_of": [_P], "scope_key": "OWN_DRAFT"}, "exposure": {"modes": []},
         "binding": {"adapter": "local_service", "service_id": "leave", "handler_key": "submit"},
         "presentation": {"related_screen_id": "leave.registration_form"}},
    ],
    "screens": [
        {"id": "leave.registration_form", "ui_key": "LEAVE_REGISTRATION", "route": "/nghi-phep/dang-ky", "label": "biểu mẫu đăng ký nghỉ phép",
         "procedure": "leave", "open_command": "OPEN_LEAVE_DRAFT", "component_id": "leave.LeaveForm", "adapter_id": "leave.form_adapter",
         "ui_contract_version": "1.0.0", "form": {"dto": "leave"},
         "menu": {"label": "Nghỉ phép", "icon_id": "calendar", "order": 20}, "permission_keys": [_P],
         "supported_ui_actions": ["navigate", "focus", "fill", "select", "date", "reveal", "scroll"]},
    ],
}
