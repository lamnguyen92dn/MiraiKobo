"""Module "access" — đề nghị cấp/thay đổi/thu hồi quyền truy cập (mô phỏng). Schema trường từ DTO canonical (access)."""
from __future__ import annotations

from ... import clock, db
from ...domain import access_gate
from .. import drafts
from ..bindings import ExecContext, bind, register, Binding

M = "access"
_P = "access.request"


@bind(M, "access", "get_catalog", "read")
def get_catalog(ectx: ExecContext, a: dict) -> dict:
    p = ectx.principal
    with db.tx() as conn:
        today = clock.today(conn)
        systems = db.all_(conn, "SELECT id, name FROM access_systems ORDER BY id")
        roles = db.all_(conn, "SELECT system_id, id, name, sensitivity, max_days FROM access_roles ORDER BY system_id, id")
        mine = [{"system_id": s, "role_id": r, "valid_until": g["valid_until"].isoformat() if g["valid_until"] else None}
                for s in {x["id"] for x in systems} for r, g in access_gate.current_grants(conn, p.id, s, today).items()]
        members = db.all_(conn, """SELECT u.id, u.full_name FROM users u JOIN units un ON un.id=u.unit_id
                                   WHERE un.manager_id=%s AND u.id<>%s""", (p.id, p.id))
    return {"data": {"systems": [{**s, "roles": [r for r in roles if r["system_id"] == s["id"]]} for s in systems],
                     "my_current_roles": sorted(mine, key=lambda x: (x["system_id"], x["role_id"])),
                     "members_i_can_request_for": members},
            "meta": {"source": "access catalog + simulated_grants", "freshness": "LIVE", "scope": {"key": "SELF", "label": "Danh mục và quyền hiện có của bạn"}}}


bind(M, "access", "create_draft", "write_draft", side_effects="create_draft")(lambda e, a: drafts.create("access", e, a))
bind(M, "access", "update_draft", "write_draft", side_effects="update_draft")(lambda e, a: drafts.update("access", e, a))
bind(M, "access", "precheck", "check")(lambda e, a: drafts.precheck("access", e, a))
register(Binding(M, "access", "submit", "human_only", "human_only", None, "submit_request"))

_X = {"exposure": {"modes": ["C", "C0"]}, "execution_policy": {"timeout_ms": 15000, "max_retries": 0}}

DECLARATION = {
    "manifest_schema_version": "1.0", "module_id": M, "module_version": "1.0.0", "lifecycle": "active", "title": "Quyền truy cập",
    "permissions": [{"key": _P, "description": "Lập đề nghị cấp/thay đổi/thu hồi quyền truy cập (cho mình hoặc thành viên đơn vị mình quản lý)"}],
    "capabilities": [
        {"id": "access.request", "title": "Đề nghị quyền truy cập hệ thống",
         "description": "Tra danh mục hệ thống/nhóm quyền, lập bản nháp đề nghị cấp mới / thay đổi / thu hồi quyền, mở biểu mẫu. Người dùng tự gửi.",
         "intent_examples": ["Xin quyền developer trên GIT", "Thu hồi quyền VPN của tôi", "Tôi đang có quyền gì?", "Cấp quyền xem văn bản cho nhân viên"],
         "keywords": ["quyền truy cập", "cấp quyền", "thu hồi quyền", "đổi quyền", "nhóm quyền", "tài khoản hệ thống", "quyền hiện có"],
         "synonyms": ["phân quyền", "mở quyền", "gỡ quyền"],
         "operation_ids": ["access.get_catalog", "access.precheck", "access.create_draft", "access.update_draft", "access.open_draft_form", "access.submit"],
         "permission_keys": [_P], "limits": "Chỉ trong danh mục; 'toàn quyền' chưa đủ để xác định nhóm quyền."},
    ],
    "operations": [
        {"id": "access.get_catalog", "contract_version": "1.0.0", "kind": "read", "title": "Danh mục quyền và quyền hiện có",
         "description": "Hệ thống, nhóm quyền (độ nhạy, thời hạn tối đa), quyền còn hiệu lực của tôi, thành viên tôi được đề nghị hộ.",
         "input_schema": {"type": "object", "properties": {}, "additionalProperties": False}, "output": {"type": "object"},
         "authorization": {"all_of": [_P], "scope_key": "SELF"}, "exposure": {"modes": ["B", "C", "C0"]},
         "binding": {"adapter": "local_service", "service_id": "access", "handler_key": "get_catalog"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}},
        {**_X, "id": "access.precheck", "contract_version": "1.0.0", "kind": "check", "title": "Kiểm tra đề nghị quyền (chỉ đọc)",
         "description": "Chạy bộ kiểm tra của server cho đề nghị quyền mà không tạo hồ sơ.", "input_schema": drafts.fields_schema("access"),
         "output": {"type": "validation"}, "authorization": {"all_of": [_P], "scope_key": "SELF"},
         "binding": {"adapter": "local_service", "service_id": "access", "handler_key": "precheck"}},
        {**_X, "id": "access.create_draft", "contract_version": "1.0.0", "kind": "write_draft", "title": "Lập bản nháp đề nghị quyền",
         "description": "Tạo bản nháp với các trường đã biết; system_id/role_id phải lấy từ danh mục (access.get_catalog).",
         "side_effects": "create_draft", "input_schema": drafts.fields_schema("access"), "output": {"type": "validation"},
         "authorization": {"all_of": [_P], "scope_key": "SELF"},
         "binding": {"adapter": "local_service", "service_id": "access", "handler_key": "create_draft"}},
        {**_X, "id": "access.update_draft", "contract_version": "1.0.0", "kind": "write_draft", "title": "Sửa bản nháp đề nghị quyền",
         "description": "Sửa trường của bản nháp hiện tại (cần expected_version). Nếu bản nháp đang hiển thị trên biểu mẫu, máy chủ tự điền lại biểu mẫu theo phiên bản mới.", "side_effects": "update_draft",
         "input_schema": drafts.fields_schema("access", extra=drafts.DRAFT_REF, extra_required=("draft_id", "expected_version")),
         "output": {"type": "validation"}, "authorization": {"all_of": [_P], "scope_key": "OWN_DRAFT", "object_acl_required": True},
         "binding": {"adapter": "local_service", "service_id": "access", "handler_key": "update_draft"}},
        {**_X, "id": "access.open_draft_form", "contract_version": "1.0.0", "kind": "ui", "title": "Mở biểu mẫu đề nghị quyền",
         "description": "Mở trang đề nghị quyền và điền bản nháp đã kiểm tra. Không gửi.", "side_effects": "ui_navigation",
         "input_schema": {"type": "object", "properties": {"draft_id": drafts.DRAFT_REF["draft_id"]}, "required": ["draft_id"], "additionalProperties": False},
         "output": {"type": "ui_dispatch"}, "authorization": {"all_of": [_P], "scope_key": "OWN_DRAFT", "object_acl_required": True},
         "binding": {"adapter": "local_service", "service_id": "ui_commands", "handler_key": "open_draft_form"},
         "presentation": {"screen_id": "access.request_form", "requires_ui_ack": True}},
        {"id": "access.submit", "contract_version": "1.0.0", "kind": "human_only", "title": "Gửi đề nghị quyền",
         "description": "Người dùng tự bấm 'Gửi đề nghị'. Áp dụng quyền chỉ do dịch vụ áp dụng quyền sau khi duyệt đủ.",
         "side_effects": "submit_request", "input_schema": {"type": "object", "properties": {}, "additionalProperties": False},
         "output": {"type": "explanation"}, "authorization": {"all_of": [_P], "scope_key": "OWN_DRAFT"}, "exposure": {"modes": []},
         "binding": {"adapter": "local_service", "service_id": "access", "handler_key": "submit"},
         "presentation": {"related_screen_id": "access.request_form"}},
    ],
    "screens": [
        {"id": "access.request_form", "ui_key": "ACCESS_REQUEST", "route": "/quyen-truy-cap/de-nghi", "label": "biểu mẫu đề nghị quyền truy cập",
         "procedure": "access", "open_command": "OPEN_ACCESS_DRAFT", "component_id": "access.AccessForm", "adapter_id": "access.form_adapter",
         "ui_contract_version": "1.0.0", "form": {"dto": "access"},
         "menu": {"label": "Yêu cầu quyền", "icon_id": "key", "order": 30}, "permission_keys": [_P],
         "supported_ui_actions": ["navigate", "focus", "fill", "select", "date", "reveal", "scroll"]},
    ],
}
