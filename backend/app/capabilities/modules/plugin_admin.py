"""Module "plugin_admin" — khai báo plugin dữ liệu ngoài và quy tắc kết hợp qua Trợ lý hành chính (quyền plugins.manage
của vai trò quản trị). Trợ lý soạn đề xuất từ hội thoại và tệp đính kèm (plugins/assist.py), máy chủ kiểm tra bằng bộ xác thực
khai báo rồi LƯU BẢN NHÁP và mở trang Plugin; chạy thử và kích hoạt là thao tác của người (human_only), như gửi đơn nghỉ.
Bản nháp không ảnh hưởng phiên bản đang chạy: máy chủ chỉ áp dụng phiên bản đã kích hoạt (plugin_versions)."""
from __future__ import annotations

import re

from ... import db
from ...errors import AppError, NOT_FOUND
from ...plugins import assist
from ...plugins import combined as combined_svc
from ...plugins import service as plugin_svc
from ...services import chat_attachments, ui_commands
from ..bindings import Binding, ExecContext, bind, register
from ..core_bindings import _screen

M = "plugin_admin"
_P = "plugins.manage"
CODE = re.compile(r"^[a-z][a-z0-9_]{2,60}$")
HISTORY = 12            # số lượt gần nhất của hội thoại gửi cho bộ soạn đề xuất
DEADLINE_S = 24         # công cụ của trợ lý bị ngắt sau 30 giây: chỉ tự sửa khi còn thời gian


def _messages(ectx: ExecContext, request: str) -> list[dict]:
    """Lịch sử hội thoại hiện tại (lượt người dùng và trợ lý) + tóm tắt yêu cầu do trợ lý hành chính gửi kèm."""
    tc = ectx.tool_ctx
    rows = []
    if tc is not None and getattr(tc, "conversation_id", None):
        with db.tx() as conn:
            rows = db.all_(conn, """SELECT role, content FROM messages WHERE conversation_id=%s AND role IN ('user','assistant')
                                    ORDER BY id DESC LIMIT %s""", (tc.conversation_id, HISTORY))
    msgs = [{"role": r["role"], "content": r["content"]} for r in reversed(rows)]
    while msgs and msgs[0]["role"] != "user":
        msgs.pop(0)
    note = f"Tóm tắt yêu cầu (do Trợ lý hành chính ghi): {request.strip()}" if request.strip() else ""
    if msgs and msgs[-1]["role"] == "user":
        if note:
            msgs[-1] = {"role": "user", "content": msgs[-1]["content"] + "\n\n" + note}
    elif note:
        msgs.append({"role": "user", "content": note})
    if not msgs:
        raise AppError("VALIDATION_ERROR", "Cần mô tả yêu cầu khai báo", 422, field="request")
    return msgs[-assist.MAX_MESSAGES:]


def _current(ectx: ExecContext, kind: str, code: str | None) -> dict | None:
    """Khai báo làm nền: biểu mẫu đang mở trên trang Plugin (kể cả phần chưa lưu) nếu đúng loại và đúng mã; không thì bản đã lưu."""
    ui = (getattr(ectx.tool_ctx, "ui_context", None) or {}).get("plugin_editor")
    if isinstance(ui, dict) and ui.get("kind") == kind and isinstance(ui.get("definition"), dict) \
            and (not code or ui.get("code") == code or ui["definition"].get("code") == code):
        return ui["definition"]
    if not code:
        return None
    table = "plugins" if kind == "plugin" else "plugin_combined_rules"
    with db.tx() as conn:
        r = db.one(conn, f"SELECT definition FROM {table} WHERE code=%s", (code,))
    if r is None:
        raise AppError(NOT_FOUND, f"Chưa có {'plugin' if kind == 'plugin' else 'quy tắc kết hợp'} mã {code}", 404, field="code")
    return r["definition"]


def _summary(kind: str, d: dict) -> list[str]:
    """Tóm tắt đúng nội dung khai báo đã lưu (để trợ lý trả lời theo dữ kiện, không suy diễn thêm)."""
    if kind == "combined":
        conds = [f"{c.get('plugin')}.{c.get('fact')} {c.get('op')} {c.get('value')}" for c in d.get("conditions") or []]
        return [f"Tên: {d.get('name')}", f"Thủ tục: {d.get('procedure')}", f"Kết hợp ({d.get('match')}): " + "; ".join(conds),
                f"Mức: {d.get('level')}", f"Ngoại lệ: {d.get('exceptions') or 'không'}", f"Thông điệp: {d.get('message')}"]
    con, ep, auth = d.get("connection") or {}, d.get("endpoint") or {}, (d.get("connection") or {}).get("auth") or {}
    out = [f"Tên: {d.get('name')}; loại dữ liệu: {d.get('data_type')}; nguồn: {d.get('data_source') or 'api'}"]
    if ep.get("path"):
        out.append(f"Gọi {ep.get('method', 'GET')} {ep.get('path')} trên máy chủ {con.get('host')}; tham số: {ep.get('params') or {}}; "
                   f"danh sách bản ghi ở: {ep.get('items_path') or '(gốc)'}")
    out.append(f"Xác thực: {auth.get('type', 'none')}" + (f", khóa: {auth.get('secret_ref') or auth.get('secret_env') or '(chưa chọn)'}"
                                                          if auth.get("type") not in (None, "none") else ""))
    out.append(f"Nhận biết nhân viên bằng: {(d.get('identity') or {}).get('user_field')}")
    out.append("Ghép trường: " + ", ".join(f"{k}←{v}" for k, v in (d.get("field_mapping") or {}).items()))
    for k, m in (d.get("value_mapping") or {}).items():
        out.append(f"Ghép giá trị {k}: " + ", ".join(f"{a}→{b}" for a, b in m.items()))
    facts = {f.get("key"): f for f in d.get("facts") or []}
    for r in d.get("rules") or []:
        f = facts.get(r.get("fact")) or {}
        out.append(f"Quy tắc {r.get('code')}: thủ tục {r.get('procedure')}, nếu {f.get('label') or r.get('fact')} {r.get('op')} {r.get('value')}"
                   f" (lọc: {f.get('filter') or 'không'}) thì {r.get('level')}; ngoại lệ: {r.get('exceptions') or 'không'}; "
                   f"thông điệp: {r.get('message')}" + (f"; hiệu lực từ {r['valid_from']}" if r.get("valid_from") else ""))
    if (d.get("agent_operation") or {}).get("enabled"):
        out.append(f"Thao tác cho trợ lý: {(d.get('agent_operation') or {}).get('title')}")
    return out


def _propose(ectx: ExecContext, kind: str, a: dict) -> dict:
    p = ectx.principal
    code = (a.get("code") or "").strip() or None
    if code and not CODE.match(code):
        raise AppError("VALIDATION_ERROR", "Mã không hợp lệ", 422, field="code")
    current = _current(ectx, kind, code)
    files, room = [], assist.MAX_ATTACH_CHARS        # tệp mới nhất trước, vừa giới hạn của bộ soạn đề xuất
    for f in reversed(chat_attachments.get(getattr(ectx.tool_ctx, "conversation_id", None), p.id)):
        if room <= 0:
            break
        files.insert(0, {"name": f["name"], "content": f["content"][:room]})
        room -= len(files[0]["content"])
    res = assist.assist(p, {"kind": kind, "messages": _messages(ectx, str(a.get("request") or "")), "attachments": files,
                            "current": current, "deadline_s": DEADLINE_S})
    d = res.get("definition")
    base = {"reply": res.get("reply") or "", "questions": res.get("questions") or [], "warnings": res.get("warnings") or [],
            "changes": [c["label"] for c in res.get("changes") or []][:20], "attachments_used": [f["name"] for f in files]}
    meta = {"source": "plugins.assist", "freshness": "LIVE", "scope": {"key": "ADMIN", "label": "Khai báo plugin (quản trị)"},
            "note": "Trả lời người dùng CHỈ theo declaration_summary, questions, errors, warnings của kết quả; không thêm chi tiết khác."}
    if not isinstance(d, dict):
        return {"data": {"status": "NEED_INFO", **base, "errors": res.get("errors") or []}, "meta": meta}
    if current and current.get("code"):            # sửa khai báo đang có: giữ mã (và loại dữ liệu chuẩn của plugin)
        d["code"] = current["code"]
        if kind == "plugin" and current.get("data_type"):
            d["data_type"] = current["data_type"]
    try:
        saved = (plugin_svc.save if kind == "plugin" else combined_svc.save)(p, d)
    except AppError as e:
        return {"data": {"status": "NEED_INFO", **base, "errors": [e.message] + list(res.get("errors") or [])}, "meta": meta}
    return {"data": {"status": "DRAFT_SAVED", "kind": kind, "code": saved["code"], "name": saved.get("name"),
                     "declaration_summary": _summary(kind, saved.get("definition") or d),
                     "plugin_status": saved.get("status"), "active_version": saved.get("active_version"), **base,
                     "errors": saved.get("errors") or [],
                     "next_step": "Mở trang Plugin bằng plugin_admin.open_editor; quản trị tự xem lại, chạy thử và kích hoạt."},
            "meta": meta}


@bind(M, "plugin_admin", "propose_plugin", "write_draft", side_effects="create_draft")
def propose_plugin(ectx: ExecContext, a: dict) -> dict:
    return _propose(ectx, "plugin", a)


@bind(M, "plugin_admin", "propose_combined", "write_draft", side_effects="create_draft")
def propose_combined(ectx: ExecContext, a: dict) -> dict:
    return _propose(ectx, "combined", a)


@bind(M, "plugin_admin", "list", "read")
def list_declarations(ectx: ExecContext, a: dict) -> dict:
    pl = plugin_svc.list_plugins(ectx.principal)
    cb = combined_svc.list_rules(ectx.principal)
    return {"data": {"items": [{"kind": "plugin", "code": r["code"], "name": r["name"], "status": r["status"],
                                "active_version": r["active_version"]} for r in pl]
                     + [{"kind": "combined", "code": r["code"], "name": r["name"], "status": r["status"],
                         "active_version": r["active_version"]} for r in cb]},
            "meta": {"source": "plugins.service", "freshness": "LIVE", "total": len(pl) + len(cb)}}


@bind(M, "plugin_admin", "open_editor", "ui", side_effects="ui_navigation")
def open_editor(ectx: ExecContext, a: dict) -> dict:
    """Mở trang Plugin tại khai báo vừa lập (đường dẫn con do máy chủ dựng từ mã đã có trong CSDL, không từ mô hình)."""
    tc, kind, code = ectx.tool_ctx, a.get("kind") or "plugin", str(a.get("code") or "")
    table = "plugins" if kind == "plugin" else "plugin_combined_rules"
    with db.tx() as conn:
        if not CODE.match(code) or db.one(conn, f"SELECT 1 FROM {table} WHERE code=%s", (code,)) is None:
            raise AppError(NOT_FOUND, "Chưa có khai báo này", 404, field="code")
    screen = _screen(ectx)
    with db.tx() as conn:
        ev = ui_commands.dispatch_navigate(conn, ectx.principal, tc.conversation_id, screen=screen, runtime=tc.runtime, mode=tc.mode)
    ev["subpath"] = code if kind == "plugin" else f"quy-tac/{code}"
    tc.ui_events.append(ev)
    return {"data": {"status": "DISPATCHED_PENDING_UI_ACK", "interaction_id": ev["interaction_id"], "target_screen": ev["target_screen"]},
            "meta": {"note": "Giao diện chưa xác nhận đã mở."}}


register(Binding(M, "plugin_admin", "activate", "human_only", "human_only", None, "activate_plugin"))

_AUTH = {"all_of": [_P], "scope_key": "ADMIN"}
_REQ = {"type": "string", "minLength": 1, "maxLength": 2000,
        "description": "Tóm tắt đầy đủ yêu cầu của người dùng bằng tiếng Việt (hệ thống ngoài, dữ liệu, quy tắc, ngoại lệ, mức kết quả). "
                       "Lịch sử hội thoại và tệp đính kèm được máy chủ tự gửi kèm."}
_CODE = {"type": ["string", "null"], "pattern": "^[a-z][a-z0-9_]{2,60}$",
         "description": "Mã khai báo cần sửa (lấy từ plugin_admin.list); bỏ trống khi tạo mới hoặc sửa khai báo đang mở trên trang Plugin."}

DECLARATION = {
    "manifest_schema_version": "1.0", "module_id": M, "module_version": "1.0.0", "lifecycle": "active", "title": "Plugin dữ liệu ngoài",
    "permissions": [{"key": _P, "description": "Khai báo, chạy thử, kích hoạt plugin dữ liệu ngoài và quy tắc kết hợp"}],
    "capabilities": [
        {"id": "plugin_admin.declare", "title": "Khai báo plugin dữ liệu ngoài",
         "description": "Soạn và lưu bản nháp khai báo plugin (kết nối hệ thống có sẵn như lịch công tác, công việc; ánh xạ trường; quy tắc "
                        "đi kèm cho thủ tục) hoặc quy tắc kết hợp nhiều plugin, từ mô tả của quản trị và tệp đính kèm (tài liệu API, "
                        "phản hồi JSON mẫu). Mở trang Plugin để quản trị xem lại; chạy thử và kích hoạt do quản trị bấm.",
         "intent_examples": ["Khai báo plugin lấy lịch công tác từ hệ thống lịch nội bộ", "Tạo plugin từ tài liệu API đính kèm",
                             "Thêm quy tắc: nghỉ trùng lịch công tác thì lưu ý người duyệt", "Sửa plugin ServiceDesk, bỏ ngoại lệ nghỉ ốm",
                             "Tạo quy tắc kết hợp: vừa đi công tác vừa có việc khẩn cấp"],
         "keywords": ["plugin", "khai báo plugin", "hệ thống ngoài", "tích hợp", "kết nối API", "quy tắc kết hợp", "webhook", "ánh xạ trường"],
         "synonyms": ["nối hệ thống", "dữ liệu ngoài", "lịch công tác", "servicedesk"],
         "operation_ids": ["plugin_admin.list", "plugin_admin.propose_plugin", "plugin_admin.propose_combined", "plugin_admin.open_editor",
                           "plugin_admin.activate"],
         "permission_keys": [_P],
         "limits": "Không chạy thử, không kích hoạt thay quản trị; không ghi giá trị bí mật (khóa, mật khẩu) vào khai báo."},
    ],
    "operations": [
        {"id": "plugin_admin.list", "contract_version": "1.0.0", "kind": "read", "title": "Danh sách plugin và quy tắc kết hợp",
         "description": "Mã, tên, trạng thái, phiên bản đang chạy của các plugin và quy tắc kết hợp đã khai báo.",
         "input_schema": {"type": "object", "properties": {}, "additionalProperties": False}, "output": {"type": "object"},
         "authorization": _AUTH, "exposure": {"modes": ["C", "C0"]},
         "binding": {"adapter": "local_service", "service_id": "plugin_admin", "handler_key": "list"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}},
        {"id": "plugin_admin.propose_plugin", "contract_version": "1.0.0", "kind": "write_draft", "title": "Soạn và lưu nháp khai báo plugin",
         "description": "Soạn khai báo plugin đầy đủ từ hội thoại và tệp đính kèm, máy chủ kiểm tra rồi lưu BẢN NHÁP (không kích hoạt, không "
                        "ảnh hưởng phiên bản đang chạy). Trả status DRAFT_SAVED kèm lỗi còn lại, câu hỏi, giả định; hoặc NEED_INFO.",
         "when_to_use": "Quản trị muốn tạo/sửa plugin nối hệ thống ngoài. Sau DRAFT_SAVED gọi plugin_admin.open_editor; trả lời ngắn theo "
                        "declaration_summary, nêu câu hỏi và lỗi còn lại; không thêm chi tiết không có trong kết quả.",
         "side_effects": "create_draft",
         "input_schema": {"type": "object", "properties": {"request": _REQ, "code": _CODE}, "required": ["request"], "additionalProperties": False},
         "output": {"type": "object"}, "authorization": _AUTH, "exposure": {"modes": ["C", "C0"]},
         "binding": {"adapter": "local_service", "service_id": "plugin_admin", "handler_key": "propose_plugin"},
         "execution_policy": {"timeout_ms": 30000, "max_retries": 0}},
        {"id": "plugin_admin.propose_combined", "contract_version": "1.0.0", "kind": "write_draft",
         "title": "Soạn và lưu nháp quy tắc kết hợp nhiều plugin",
         "description": "Soạn quy tắc kết hợp điều kiện của từ hai plugin trở lên (ví dụ trùng lịch công tác VÀ có việc khẩn cấp), kiểm tra rồi "
                        "lưu bản nháp. Trả DRAFT_SAVED hoặc NEED_INFO.",
         "when_to_use": "Quy tắc cần dữ kiện của nhiều plugin cùng lúc. Sau DRAFT_SAVED gọi plugin_admin.open_editor với kind=combined.",
         "side_effects": "create_draft",
         "input_schema": {"type": "object", "properties": {"request": _REQ, "code": _CODE}, "required": ["request"], "additionalProperties": False},
         "output": {"type": "object"}, "authorization": _AUTH, "exposure": {"modes": ["C", "C0"]},
         "binding": {"adapter": "local_service", "service_id": "plugin_admin", "handler_key": "propose_combined"},
         "execution_policy": {"timeout_ms": 30000, "max_retries": 0}},
        {"id": "plugin_admin.open_editor", "contract_version": "1.0.0", "kind": "ui", "title": "Mở trang Plugin tại khai báo",
         "description": "Mở trang Plugin tại plugin hoặc quy tắc kết hợp vừa lưu nháp để quản trị xem lại, chạy thử và kích hoạt.",
         "side_effects": "ui_navigation",
         "input_schema": {"type": "object", "properties": {"code": {"type": "string", "pattern": "^[a-z][a-z0-9_]{2,60}$"},
                                                           "kind": {"type": "string", "enum": ["plugin", "combined"]}},
                          "required": ["code"], "additionalProperties": False},
         "output": {"type": "ui_dispatch"}, "authorization": _AUTH, "exposure": {"modes": ["C", "C0"]},
         "binding": {"adapter": "local_service", "service_id": "plugin_admin", "handler_key": "open_editor"},
         "presentation": {"screen_id": "plugin_admin.workspace", "requires_ui_ack": True}},
        {"id": "plugin_admin.activate", "contract_version": "1.0.0", "kind": "human_only", "title": "Chạy thử và kích hoạt plugin",
         "description": "Quản trị tự chạy thử quy tắc và bấm Kích hoạt trên trang Plugin; trợ lý không kích hoạt thay.",
         "side_effects": "activate", "input_schema": {"type": "object", "properties": {}, "additionalProperties": False},
         "output": {"type": "explanation"}, "authorization": _AUTH, "exposure": {"modes": []},
         "binding": {"adapter": "local_service", "service_id": "plugin_admin", "handler_key": "activate"},
         "presentation": {"related_screen_id": "plugin_admin.workspace"}},
    ],
    "screens": [
        {"id": "plugin_admin.workspace", "ui_key": "PLUGIN_ADMIN", "route": "/quan-tri/plugin", "label": "trang Plugin",
         "component_id": "plugin_admin.page", "adapter_id": "plugin_admin.page_adapter", "ui_contract_version": "1.0.0",
         "menu": {"label": "Plugin", "icon_id": "plug", "order": 90, "group": "manage"}, "permission_keys": [_P], "supported_ui_actions": ["navigate"]},
    ],
}
