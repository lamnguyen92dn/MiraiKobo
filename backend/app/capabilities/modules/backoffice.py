"""Các màn hình nghiệp vụ không có thao tác cho agent (chuyên gia quy định, nghiên cứu, áp dụng quyền mô phỏng):
khai báo để menu/điều hướng dùng CÙNG projection quyền; thao tác chính là human_only."""
from __future__ import annotations

from ..bindings import Binding, register

for mid, key in (("rules", "manage"), ("research", "view"), ("provisioning", "apply")):
    register(Binding(mid, mid, key, "human_only", "human_only", None, "backoffice"))


def _mod(mid, title, perm, perm_desc, screen_id, ui_key, route, label, icon, order, op_title, op_desc):
    return {"manifest_schema_version": "1.0", "module_id": mid, "module_version": "1.0.0", "lifecycle": "active", "title": title,
            "permissions": [{"key": perm, "description": perm_desc}],
            "capabilities": [{"id": f"{mid}.workspace", "title": title, "description": op_desc, "keywords": [title.lower()],
                              "operation_ids": [f"{mid}.{op_title}"], "permission_keys": [perm]}],
            "operations": [{"id": f"{mid}.{op_title}", "contract_version": "1.0.0", "kind": "human_only", "title": title,
                            "description": op_desc, "input_schema": {"type": "object", "properties": {}, "additionalProperties": False},
                            "output": {"type": "explanation"}, "authorization": {"all_of": [perm], "scope_key": "BACKOFFICE"},
                            "exposure": {"modes": []}, "binding": {"adapter": "local_service", "service_id": mid,
                                                                   "handler_key": {"rules": "manage", "research": "view", "provisioning": "apply"}[mid]},
                            "presentation": {"related_screen_id": screen_id}}],
            "screens": [{"id": screen_id, "ui_key": ui_key, "route": route, "label": label, "component_id": f"{mid}.page",
                         "adapter_id": f"{mid}.page_adapter", "ui_contract_version": "1.0.0",
                         "menu": {"label": title, "icon_id": icon, "order": order, "group": "manage"}, "permission_keys": [perm],
                         "supported_ui_actions": ["navigate"]}]}


DECLARATIONS = [
    _mod("rules", "Chuyên gia quy định", "rules.manage", "Thẩm định ứng viên quy tắc, kích hoạt bộ quy tắc", "rules.workspace_screen",
         "EXPERT", "/chuyen-gia", "trang Chuyên gia quy định", "book", 60, "manage",
         "Thẩm định và kích hoạt quy tắc do chuyên gia thực hiện trên trang riêng."),
    _mod("research", "Nghiên cứu", "research.read", "Xem nhật ký thực thi và kết quả thực nghiệm", "research.workspace_screen",
         "RESEARCH", "/nghien-cuu", "trang Nghiên cứu", "flask", 80, "view", "Nhật ký thực thi, xuất CSV."),
    _mod("provisioning", "Áp dụng quyền", "provisioning.apply", "Áp dụng quyền đã duyệt (ghi nhận trong ứng dụng)", "provisioning.queue_screen",
         "PROVISIONING", "/ap-dung-quyen", "trang Áp dụng quyền", "key", 70, "apply",
         "Áp dụng quyền đã duyệt do dịch vụ áp dụng quyền thực hiện, không qua trợ lý."),
]
