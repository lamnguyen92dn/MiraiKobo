"""Module "approvals" — hàng đợi phê duyệt của người duyệt hiện tại. Đọc/mở được qua agent; QUYẾT ĐỊNH duyệt là
human_only (người duyệt bấm trên trang Phê duyệt, service `requests.decide` tự xác thực)."""
from __future__ import annotations

from ... import db
from ...services import requests as rq
from ..bindings import ExecContext, bind, register, Binding
from ..results import list_result

M = "approvals"


@bind(M, "requests", "list_assigned_pending", "read")
def list_assigned_pending(ectx: ExecContext, a: dict) -> dict:
    """CÙNG truy vấn với trang Phê duyệt (requests.query_scope MY_APPROVAL_QUEUE): UNDER_REVIEW + đúng người duyệt bước hiện tại."""
    with db.tx() as conn:
        page = rq.query_scope(conn, ectx.principal, "MY_APPROVAL_QUEUE", page_size=a.get("page_size", 10), cursor=a.get("cursor"))
    return list_result(page, source="requests.query_scope(MY_APPROVAL_QUEUE) — cùng nguồn với GET /api/approvals",
                       filters={"status": ["UNDER_REVIEW"], "current_step_only": True, "approver": "principal"}, with_owner=True)


# Quyết định duyệt: chỉ người dùng (actor human_only). Không có handler cho agent.
register(Binding(M, "requests", "decide", "human_only", "human_only", None, "state_transition"))

DECLARATION = {
    "manifest_schema_version": "1.0", "module_id": M, "module_version": "1.0.0", "lifecycle": "active", "title": "Phê duyệt",
    "permissions": [
        {"key": "approvals.assigned.read", "description": "Xem hồ sơ đang đến lượt mình duyệt ở bước hiện tại"},
        {"key": "approvals.decide", "description": "Phê duyệt / trả lại / từ chối hồ sơ đến lượt mình (thao tác của người dùng)"},
    ],
    "capabilities": [
        {"id": "approvals.assigned_pending", "title": "Hồ sơ đến lượt tôi duyệt",
         "description": "Đếm và liệt kê hồ sơ đang chờ QUYẾT ĐỊNH của người dùng ở bước duyệt hiện tại (MY_APPROVAL_QUEUE). Không gồm hồ sơ người dùng tự gửi, không gồm toàn đơn vị.",
         "intent_examples": ["Có hồ sơ chờ tôi duyệt không?", "Hôm nay tôi cần duyệt những đơn nào?", "Xem hàng đợi phê duyệt của tôi",
                             "Có đơn nào cần tôi xử lý không?", "Mở trang phê duyệt"],
         "keywords": ["chờ duyệt", "đến lượt", "hàng đợi", "cần xử lý", "phê duyệt", "cần duyệt", "chờ tôi duyệt"],
         "synonyms": ["đơn cần ký", "hồ sơ trình ký", "việc cần duyệt"],
         "operation_ids": ["approvals.list_assigned_pending", "approvals.open_inbox", "approvals.decide"],
         "permission_keys": ["approvals.assigned.read"],
         "limits": "Chỉ đọc và mở trang; quyết định duyệt do người duyệt tự bấm trên trang Phê duyệt."},
    ],
    "operations": [
        {"id": "approvals.list_assigned_pending", "contract_version": "1.0.0", "kind": "read", "title": "Đếm/liệt kê hồ sơ đến lượt tôi duyệt",
         "description": "Truy vấn hồ sơ UNDER_REVIEW được giao cho người dùng ở bước hiện tại; trả total chính xác và một trang dữ liệu.",
         "when_to_use": "Người duyệt hỏi có hồ sơ nào chờ mình duyệt / cần xử lý.",
         "input_schema": {"type": "object", "properties": {
             "page_size": {"type": "integer", "minimum": 1, "maximum": 50, "default": 10},
             "cursor": {"type": ["string", "null"], "maxLength": 512}}, "additionalProperties": False},
         "output": {"type": "list", "item": "RequestSummary"},
         "authorization": {"all_of": ["approvals.assigned.read"], "scope_key": "MY_APPROVAL_QUEUE", "object_acl_required": True},
         "exposure": {"modes": ["B", "C", "C0"]},
         "binding": {"adapter": "local_service", "service_id": "requests", "handler_key": "list_assigned_pending"},
         "result_semantics": {"source": "requests.query_scope", "count_policy": "exact_total_same_scope_filters",
                              "pagination": "keyset_cursor_stable_order", "freshness": "read_source_each_call",
                              "empty_is_success_only_after_authorization": True},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1},
         "presentation": {"related_screen_id": "approvals.inbox", "auto_open_on_read": False}},
        {"id": "approvals.open_inbox", "contract_version": "1.0.0", "kind": "ui", "title": "Mở trang Phê duyệt",
         "description": "Chuyển tới hàng đợi phê duyệt khi người dùng yêu cầu mở. Không phê duyệt hồ sơ.", "side_effects": "ui_navigation",
         "input_schema": {"type": "object", "properties": {}, "additionalProperties": False}, "output": {"type": "ui_dispatch"},
         "authorization": {"all_of": ["approvals.assigned.read"], "scope_key": "MY_APPROVAL_QUEUE"},
         "exposure": {"modes": ["C", "C0"]},
         "binding": {"adapter": "local_service", "service_id": "ui_commands", "handler_key": "open_registered_screen"},
         "presentation": {"screen_id": "approvals.inbox", "requires_ui_ack": True}},
        {"id": "approvals.decide", "contract_version": "1.0.0", "kind": "human_only", "title": "Phê duyệt / trả lại / từ chối",
         "description": "Quyết định duyệt do người duyệt tự thực hiện trên trang Phê duyệt (có kiểm tra lại điều kiện ở server). Trợ lý chỉ hướng dẫn và mở trang.",
         "side_effects": "state_transition",
         "input_schema": {"type": "object", "properties": {}, "additionalProperties": False}, "output": {"type": "explanation"},
         "authorization": {"all_of": ["approvals.decide"], "scope_key": "MY_APPROVAL_QUEUE", "object_acl_required": True},
         "exposure": {"modes": []}, "binding": {"adapter": "local_service", "service_id": "requests", "handler_key": "decide"},
         "presentation": {"related_screen_id": "approvals.inbox"}},
    ],
    "screens": [
        {"id": "approvals.inbox", "ui_key": "APPROVALS", "route": "/phe-duyet", "label": "trang Phê duyệt",
         "component_id": "approvals.Approvals", "adapter_id": "approvals.inbox_adapter", "ui_contract_version": "1.0.0",
         "menu": {"label": "Phê duyệt", "icon_id": "checkCircle", "order": 50}, "permission_keys": ["approvals.assigned.read"],
         "supported_ui_actions": ["navigate", "reveal", "scroll"]},
    ],
}
