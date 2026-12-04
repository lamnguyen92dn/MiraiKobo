"""Module "Hiệu lực nguồn quy định": xem trạng thái hiệu lực của nguồn thật (đọc, cho người tra cứu quy định) và trang xác
minh (người được giao `rules.verify_source`). Nhập căn cứ xác minh và thu hồi xác minh chỉ do người dùng làm trên trang."""
from __future__ import annotations

from ... import clock, db
from ...services import source_verification as sv
from ..bindings import Binding, ExecContext, bind, register

M = "sources"
PERM = sv.PERM


@bind(M, "sources", "list_status", "read")
def list_status(ectx: ExecContext, a: dict) -> dict:
    with db.tx() as conn:
        observed = clock.now(conn).isoformat()
        docs = sv.status_overview(conn)
    items = [{"id": d["id"], "code": d["id"], "name": d["title"], "summary": f"({d['effectivity']['label']})",
              "effectivity_state": d["effectivity"]["state"], "valid_from": d["valid_from"] and d["valid_from"].isoformat()}
             for d in docs]
    guidance = None
    if any(d["effectivity"]["state"] == "NEEDS_VERIFICATION" for d in docs):
        guidance = ("Việc xác minh do người được giao (chuyên gia quy định) làm trên trang 'Hiệu lực nguồn': với nội quy, nhập ngày cơ quan "
                    "có thẩm quyền tiếp nhận hồ sơ đăng ký nội quy, số giấy xác nhận và cơ quan tiếp nhận; với luật/thông tư, ghi văn bản "
                    "chính thức đã đối chiếu. Hệ thống tính ngày hiệu lực theo điều khoản hiệu lực của văn bản. Trợ lý không xác minh thay.")
    return {"data": {"items": items},
            "meta": {"scope": {"key": "REAL_SOURCES", "label": "Hiệu lực các nguồn quy định thật"}, "filters": {"kind": "real_source"},
                     "source": "policy_documents + policy_document_verifications", "observed_at": observed, "total": len(items),
                     "total_is_exact": True, "returned_count": len(items), "has_more": False, "next_cursor": None, "complete": True,
                     "freshness": "LIVE", "item_noun": "nguồn", "guidance": guidance}}


register(Binding(M, "sources", "verify", "human_only", "human_only", None, "state_transition"))
register(Binding(M, "sources", "revoke_verification", "human_only", "human_only", None, "state_transition"))

_EMPTY = {"type": "object", "properties": {}, "additionalProperties": False}
DECLARATION = {
    "manifest_schema_version": "1.0", "module_id": M, "module_version": "1.0.0", "lifecycle": "active",
    "title": "Hiệu lực nguồn quy định",
    "permissions": [{"key": PERM, "description": "Xác minh hiệu lực nguồn quy định (nhập căn cứ tiếp nhận hồ sơ đăng ký)"}],
    "capabilities": [
        {"id": "sources.effectivity", "title": "Hiệu lực nguồn quy định",
         "description": "Cho biết nguồn quy định thật (Nội quy kèm QĐ 6395, Luật BHXH 2024, Thông tư 12/2025/TT-BNV) đã được xác minh hiệu lực chưa, hiệu lực từ ngày nào, "
                        "và việc xác minh làm ở đâu.",
         "intent_examples": ["Nội quy 6395 đã có hiệu lực chưa?", "Tài liệu cần xác minh hiệu lực thì xác minh ở đâu?",
                             "Mở trang xác minh hiệu lực nguồn"],
         "keywords": ["hiệu lực", "xác minh hiệu lực", "nguồn quy định", "nội quy lao động", "6395"],
         "synonyms": ["có hiệu lực chưa", "ngày hiệu lực", "căn cứ pháp lý"],
         "operation_ids": ["sources.list_status", "sources.open_verification", "sources.verify", "sources.revoke_verification"],
         "permission_keys": ["policy.search"],
         "limits": "Xác minh cần ngày tiếp nhận hồ sơ đăng ký do đơn vị cung cấp; trợ lý không xác minh thay."},
    ],
    "operations": [
        {"id": "sources.list_status", "contract_version": "1.0.0", "kind": "read", "title": "Trạng thái hiệu lực nguồn",
         "description": "Liệt kê nguồn quy định thật cùng trạng thái hiệu lực hiện tại (cần xác minh / đã xác minh, ngày hiệu lực).",
         "input_schema": _EMPTY, "output": {"type": "list"}, "authorization": {"all_of": ["policy.search"], "scope_key": "REAL_SOURCES"},
         "exposure": {"modes": ["B", "C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "sources", "handler_key": "list_status"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}, "presentation": {"related_screen_id": "sources.verification_screen"}},
        {"id": "sources.open_verification", "contract_version": "1.0.0", "kind": "ui", "title": "Mở trang Hiệu lực nguồn",
         "description": "Chuyển tới trang xác minh hiệu lực nguồn khi người dùng yêu cầu mở.", "side_effects": "ui_navigation",
         "input_schema": _EMPTY, "output": {"type": "ui_dispatch"}, "authorization": {"all_of": [PERM], "scope_key": "REAL_SOURCES"},
         "exposure": {"modes": ["C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "ui_commands", "handler_key": "open_registered_screen"},
         "presentation": {"screen_id": "sources.verification_screen", "requires_ui_ack": True}},
        {"id": "sources.verify", "contract_version": "1.0.0", "kind": "human_only", "title": "Xác minh hiệu lực nguồn",
         "description": "Người được giao nhập căn cứ tiếp nhận hồ sơ đăng ký và xác nhận trên trang; trợ lý không làm thay.",
         "side_effects": "state_transition", "input_schema": _EMPTY, "output": {"type": "explanation"},
         "authorization": {"all_of": [PERM], "scope_key": "REAL_SOURCES"}, "exposure": {"modes": []},
         "binding": {"adapter": "local_service", "service_id": "sources", "handler_key": "verify"},
         "presentation": {"related_screen_id": "sources.verification_screen"}},
        {"id": "sources.revoke_verification", "contract_version": "1.0.0", "kind": "human_only", "title": "Thu hồi xác minh",
         "description": "Thu hồi căn cứ xác minh (kèm lý do) trên trang; trợ lý không làm thay.",
         "side_effects": "state_transition", "input_schema": _EMPTY, "output": {"type": "explanation"},
         "authorization": {"all_of": [PERM], "scope_key": "REAL_SOURCES"}, "exposure": {"modes": []},
         "binding": {"adapter": "local_service", "service_id": "sources", "handler_key": "revoke_verification"},
         "presentation": {"related_screen_id": "sources.verification_screen"}},
    ],
    "screens": [
        {"id": "sources.verification_screen", "ui_key": "SOURCE_VERIFY", "route": "/chuyen-gia/hieu-luc-nguon",
         "label": "trang Hiệu lực nguồn", "component_id": "sources.page", "adapter_id": "sources.page_adapter",
         "ui_contract_version": "1.0.0", "menu": {"label": "Hiệu lực nguồn", "icon_id": "shield", "order": 61, "group": "manage"},
         "permission_keys": [PERM], "supported_ui_actions": ["navigate"]},
    ],
}
