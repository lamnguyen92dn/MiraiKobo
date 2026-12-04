"""Module "requests" — Hồ sơ của tôi: danh sách theo phạm vi, trạng thái một hồ sơ, hủy nháp, mở trang hồ sơ."""
from __future__ import annotations

from ... import db
from ...services import requests as rq
from ..bindings import Binding, ExecContext, bind, register
from ..results import STATUS_LABEL, list_result, validation_summary

M = "requests"
PAGE = {"page_size": {"type": "integer", "minimum": 1, "maximum": 50, "default": 10,
                      "description": "Số hồ sơ mỗi trang (mặc định 10). Dùng next_cursor để lấy trang sau; không coi một trang là toàn bộ."},
        "cursor": {"type": ["string", "null"], "maxLength": 512}}
STATUSES = list(STATUS_LABEL)


@bind(M, "requests", "list_my_pending", "read")
def list_my_pending(ectx: ExecContext, a: dict) -> dict:
    with db.tx() as conn:
        page = rq.query_scope(conn, ectx.principal, "MY_SUBMITTED_PENDING", page_size=a.get("page_size", 10), cursor=a.get("cursor"))
    return list_result(page, source="requests.query_scope(MY_SUBMITTED_PENDING)",
                       filters={"owner": "principal", "status": ["SUBMITTED", "UNDER_REVIEW"]})


@bind(M, "requests", "list_mine", "read")
def list_mine(ectx: ExecContext, a: dict) -> dict:
    with db.tx() as conn:
        page = rq.query_scope(conn, ectx.principal, "MY_REQUESTS", page_size=a.get("page_size", 10), cursor=a.get("cursor"),
                              statuses=a.get("statuses"), procedure=a.get("procedure"))
    return list_result(page, source="requests.query_scope(MY_REQUESTS)",
                       filters={"owner": "principal", "status": a.get("statuses"), "procedure": a.get("procedure")})


@bind(M, "requests", "get_status", "read")
def get_status(ectx: ExecContext, a: dict) -> dict:
    r = rq.get(ectx.principal, a["request_id"])   # object ACL ở service (404 nếu ngoài phạm vi)
    with db.tx() as conn:
        observed = db.one(conn, "SELECT now() n")["n"].isoformat()
    return {"data": {**validation_summary(r), "code": r["code"], "status_label": STATUS_LABEL.get(r["status"], r["status"]),
                     "route_step": r.get("route_step"), "route": r.get("route")},
            "meta": {"source": "requests.get", "freshness": "LIVE", "observed_at": observed, "scope": {"key": "OBJECT_ACL", "label": "Một hồ sơ trong phạm vi bạn được xem"}}}


# Hủy yêu cầu ĐÃ GỬI: chỉ người gửi (không có handler cho trợ lý).
register(Binding(M, "requests", "withdraw", "human_only", "human_only", None, "state_transition"))


@bind(M, "requests", "cancel_draft", "write_draft", side_effects="cancel_own_draft")
def cancel_draft(ectx: ExecContext, a: dict) -> dict:
    r = rq.cancel(ectx.principal, a["draft_id"], rq.require_version(a.get("expected_version")), actor_kind="agent")
    return {"data": {"draft_id": r["id"], "status": r["status"], "version": r["version"]}, "meta": {"source": "requests.cancel"}}


DECLARATION = {
    "manifest_schema_version": "1.0", "module_id": M, "module_version": "1.0.0", "lifecycle": "active", "title": "Hồ sơ của tôi",
    "permissions": [
        {"key": "requests.own.read", "description": "Xem hồ sơ do chính mình lập/gửi"},
        {"key": "requests.own.manage", "description": "Hủy bản nháp của chính mình"},
    ],
    "capabilities": [
        {"id": "requests.my_pending", "title": "Hồ sơ tôi đã gửi đang chờ xử lý",
         "description": "Đếm và liệt kê hồ sơ CỦA CHÍNH người dùng đã gửi, đang chờ người khác duyệt (MY_SUBMITTED_PENDING). Không phải hồ sơ đến lượt người dùng duyệt.",
         "intent_examples": ["Đơn của tôi đã được duyệt chưa?", "Tôi có hồ sơ nào đang chờ duyệt không?", "Hồ sơ tôi gửi đang chờ ai xử lý"],
         "keywords": ["đơn của tôi", "hồ sơ của tôi", "tôi đã gửi", "chờ duyệt", "đang chờ", "đã duyệt chưa"],
         "synonyms": ["đơn tôi nộp", "hồ sơ đã nộp"], "operation_ids": ["requests.list_my_pending"], "permission_keys": ["requests.own.read"]},
        {"id": "requests.my_requests", "title": "Tra cứu hồ sơ của tôi",
         "description": "Danh sách hồ sơ của chính người dùng (mọi trạng thái, lọc theo trạng thái/thủ tục), trạng thái chi tiết một hồ sơ, hủy bản nháp, mở trang Hồ sơ của tôi.",
         "intent_examples": ["Trạng thái hồ sơ NP-2026-001001", "Tôi có những bản nháp nào?", "Mở trang hồ sơ của tôi", "Hủy bản nháp"],
         "keywords": ["trạng thái", "hồ sơ của tôi", "bản nháp", "lịch sử", "hủy nháp", "tra cứu hồ sơ", "hủy yêu cầu", "hủy đơn"],
         "synonyms": ["đơn từ của tôi", "danh sách đơn", "rút đơn", "rút lại yêu cầu", "không nghỉ nữa"],
         "operation_ids": ["requests.list_mine", "requests.get_status", "requests.cancel_draft", "requests.withdraw", "requests.open_my_requests"],
         "permission_keys": ["requests.own.read"]},
    ],
    "operations": [
        {"id": "requests.list_my_pending", "contract_version": "1.0.0", "kind": "read", "title": "Đếm/liệt kê hồ sơ tôi đã gửi đang chờ",
         "description": "Trả tổng chính xác + một trang hồ sơ của người dùng ở trạng thái SUBMITTED/UNDER_REVIEW.",
         "when_to_use": "Người dùng hỏi về đơn CỦA HỌ đang chờ xử lý.",
         "input_schema": {"type": "object", "properties": PAGE, "additionalProperties": False},
         "output": {"type": "list", "item": "RequestSummary"},
         "authorization": {"all_of": ["requests.own.read"], "scope_key": "MY_SUBMITTED_PENDING", "object_acl_required": True},
         "exposure": {"modes": ["B", "C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "requests", "handler_key": "list_my_pending"},
         "result_semantics": {"count_policy": "exact_total_same_scope_filters", "pagination": "keyset_cursor_stable_order", "freshness": "read_source_each_call"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}, "presentation": {"related_screen_id": "requests.my_requests_screen"}},
        {"id": "requests.list_mine", "contract_version": "1.0.0", "kind": "read", "title": "Liệt kê hồ sơ của tôi",
         "description": "Tổng chính xác + một trang hồ sơ của người dùng; lọc theo trạng thái và thủ tục.",
         "input_schema": {"type": "object", "properties": {
             **PAGE, "statuses": {"type": ["array", "null"], "items": {"type": "string", "enum": STATUSES}, "maxItems": 9},
             "procedure": {"type": ["string", "null"], "pattern": "^[a-z_]{2,40}$",
                           "description": "Mã thủ tục (ví dụ leave, access); bỏ trống = mọi thủ tục."}}, "additionalProperties": False},
         "output": {"type": "list", "item": "RequestSummary"},
         "authorization": {"all_of": ["requests.own.read"], "scope_key": "MY_REQUESTS", "object_acl_required": True},
         "exposure": {"modes": ["B", "C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "requests", "handler_key": "list_mine"},
         "result_semantics": {"count_policy": "exact_total_same_scope_filters", "pagination": "keyset_cursor_stable_order"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}, "presentation": {"related_screen_id": "requests.my_requests_screen"}},
        {"id": "requests.get_status", "contract_version": "1.0.0", "kind": "read", "title": "Trạng thái một hồ sơ",
         "description": "Đọc trạng thái, kết quả kiểm tra, bước duyệt hiện tại của một hồ sơ trong phạm vi người dùng được xem.",
         "input_schema": {"type": "object", "properties": {"request_id": {"type": "string", "pattern": "^[A-Za-z0-9-]{3,40}$"}},
                          "required": ["request_id"], "additionalProperties": False},
         "output": {"type": "object"},
         "authorization": {"all_of": ["requests.own.read"], "scope_key": "OBJECT_ACL", "object_acl_required": True},
         "exposure": {"modes": ["B", "C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "requests", "handler_key": "get_status"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}},
        {"id": "requests.cancel_draft", "contract_version": "1.0.0", "kind": "write_draft", "title": "Hủy bản nháp của tôi",
         "description": "Hủy mềm một bản nháp còn sửa được của chính người dùng (giữ lịch sử). Cần expected_version.",
         "side_effects": "cancel_own_draft",
         "input_schema": {"type": "object", "properties": {"draft_id": {"type": "string", "pattern": "^[A-Za-z0-9-]{3,40}$"},
                                                           "expected_version": {"type": "integer", "minimum": 1}},
                          "required": ["draft_id", "expected_version"], "additionalProperties": False},
         "output": {"type": "object"},
         "authorization": {"all_of": ["requests.own.manage"], "scope_key": "OWN_DRAFT", "object_acl_required": True},
         "exposure": {"modes": ["C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "requests", "handler_key": "cancel_draft"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 0, "idempotency": "expected_version"}},
        {"id": "requests.withdraw", "contract_version": "1.0.0", "kind": "human_only", "title": "Hủy yêu cầu đã gửi",
         "description": "Hủy đơn nghỉ/đề nghị quyền đã gửi nhưng chưa duyệt xong (chờ duyệt, kể cả đã qua một số bước). Người gửi tự bấm "
                        "'Hủy yêu cầu' trên trang Hồ sơ của tôi hoặc trên biểu mẫu; phép năm đang giữ chỗ được trả lại. Hồ sơ đã duyệt xong, "
                        "đã từ chối hoặc đã áp dụng quyền thì không hủy được trên ứng dụng.",
         "side_effects": "state_transition", "input_schema": {"type": "object", "properties": {}, "additionalProperties": False},
         "output": {"type": "explanation"}, "authorization": {"all_of": ["requests.own.manage"], "scope_key": "OWN_REQUEST"},
         "exposure": {"modes": []}, "binding": {"adapter": "local_service", "service_id": "requests", "handler_key": "withdraw"},
         "presentation": {"related_screen_id": "requests.my_requests_screen"}},
        {"id": "requests.open_my_requests", "contract_version": "1.0.0", "kind": "ui", "title": "Mở trang Hồ sơ của tôi",
         "description": "Chuyển tới trang Hồ sơ của tôi khi người dùng yêu cầu mở/xem.", "side_effects": "ui_navigation",
         "input_schema": {"type": "object", "properties": {}, "additionalProperties": False}, "output": {"type": "ui_dispatch"},
         "authorization": {"all_of": ["requests.own.read"], "scope_key": "MY_REQUESTS"},
         "exposure": {"modes": ["C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "ui_commands", "handler_key": "open_registered_screen"},
         "presentation": {"screen_id": "requests.my_requests_screen", "requires_ui_ack": True}},
    ],
    "screens": [
        {"id": "requests.my_requests_screen", "ui_key": "MY_REQUESTS", "route": "/ho-so", "label": "trang Hồ sơ của tôi",
         "component_id": "requests.MyRequests", "adapter_id": "requests.list_adapter", "ui_contract_version": "1.0.0",
         "menu": {"label": "Hồ sơ của tôi", "icon_id": "folder", "order": 40}, "permission_keys": ["requests.own.read"],
         "supported_ui_actions": ["navigate", "reveal", "scroll"]},
    ],
}

