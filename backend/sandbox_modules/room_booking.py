"""Module thử B — "Đặt phòng họp (thử nghiệm)". CHỈ để chứng minh đường mở rộng (DYN-02): toàn bộ chức năng nằm trong
tệp này (DTO, bộ kiểm tra, thủ tục, handler, binding, manifest) + UI ở frontend/src/modules/rooms/. Không sửa lõi agent,
system prompt hay intent switch. Chỉ nạp khi hạ tầng khai TTHC_CAPABILITY_MODULE_PATHS trỏ tới thư mục này (test/sandbox);
quyền `rooms.book` được cấp bằng hệ thống phân quyền (authz), không có role nào mặc định có quyền này.
Danh mục phòng là dữ liệu mô phỏng trong module."""
from __future__ import annotations

from app import clock, db
from app.capabilities import drafts
from app.capabilities.bindings import Binding, ExecContext, bind, register
from app.domain import procedures, states
from app.domain import dto as dto_mod
from app.domain.leave_gate import Issue, Validation, fmt, parse_iso_date, walk_managers

M = "rooms"
PERM = "rooms.book"
BUILDINGS = {"TOA_A": "Tòa A", "TOA_B": "Tòa B"}
ROOMS = {"A101": ("TOA_A", "Phòng họp A101", 8), "A201": ("TOA_A", "Phòng họp A201", 20),
         "B101": ("TOA_B", "Phòng họp B101", 6)}
SLOTS = {"SANG": "Buổi sáng", "CHIEU": "Buổi chiều"}
ACTIVE = ("SUBMITTED", "UNDER_REVIEW", "APPROVED")

DTO = dto_mod.Dto("room_booking", {
    "meeting_date": dto_mod.Field("Ngày họp", type="date", ui_kind="date"),
    "slot": dto_mod.Field("Buổi", enum=tuple(SLOTS), enum_labels=SLOTS, upper=True, ui_kind="select"),
    "building": dto_mod.Field("Tòa nhà", enum=tuple(BUILDINGS), enum_labels=BUILDINGS, upper=True, ui_kind="select"),
    "room_id": dto_mod.Field("Phòng", enum=tuple(ROOMS), enum_labels={k: v[1] for k, v in ROOMS.items()}, upper=True,
                             ui_kind="select", depends_on=("building",), description="Phòng phải thuộc tòa nhà đã chọn."),
    "attendees": dto_mod.Field("Số người", pattern=r"^[0-9]{1,3}$", max_length=3, ui_kind="text"),
    "purpose": dto_mod.Field("Mục đích", ui_kind="textarea"),
})


def _booked(conn, d, slot, room, exclude=None) -> list[str]:
    return [r["code"] or r["id"] for r in db.all_(conn, """SELECT id, code FROM requests WHERE procedure='room_booking' AND status = ANY(%s)
                AND data->>'meeting_date'=%s AND data->>'slot'=%s AND data->>'room_id'=%s AND id IS DISTINCT FROM %s""",
                                                    (list(ACTIVE), d, slot, room, exclude))]


def gate(conn, owner, data, ctx) -> Validation:
    issues, computed, missing = [], {}, []
    for k in ("meeting_date", "slot", "building", "room_id"):
        if not data.get(k):
            missing.append(k)
            issues.append(Issue("MISSING_" + k.upper(), states.NEEDS_INFO, f"Chưa có {DTO.fields[k].label.lower()}.", k))
    d, err = parse_iso_date(data.get("meeting_date"))
    if err:
        issues.append(Issue("INVALID_DATE", states.INVALID, "Ngày họp không hợp lệ.", "meeting_date"))
    elif d and ctx.dynamic_gate and d < ctx.reference_date:
        issues.append(Issue("PAST_DATE", states.INVALID, f"Ngày họp {fmt(d)} đã qua so với hôm nay {fmt(ctx.reference_date)}.", "meeting_date"))
    room = ROOMS.get(data.get("room_id") or "")
    if room and data.get("building") and room[0] != data["building"]:
        issues.append(Issue("ROOM_NOT_IN_BUILDING", states.INVALID, f"{room[1]} không thuộc {BUILDINGS.get(data['building'], data['building'])}.", "room_id"))
    if room and data.get("attendees") and int(data["attendees"]) > room[2]:
        issues.append(Issue("OVER_CAPACITY", states.INVALID, f"{room[1]} chỉ chứa {room[2]} người.", "attendees"))
    if not missing and d and room and ctx.dynamic_gate:
        clash = _booked(conn, d.isoformat(), data["slot"], data["room_id"], ctx.request_id)
        if clash:
            issues.append(Issue("ROOM_TAKEN", states.INVALID, f"Phòng đã có đặt chỗ ở buổi này ({', '.join(clash)}).", "room_id"))
    mgr, _ = walk_managers(conn, owner["unit_id"], {owner["id"]})
    route = [{"step": 1, "approver_id": mgr["id"], "approver_name": mgr["full_name"], "label": "Trưởng đơn vị"}] if mgr else []
    computed.update({"route": route, "room_name": room and room[1], "fingerprint": {"d": data, "route": route}})
    computed.update(ctx.meta())
    missing_submit = [] if data.get("purpose") else ["purpose"]
    blocking = [i.level for i in issues if i.level in (states.INVALID, states.NEEDS_INFO, states.NEEDS_REVIEW)]
    readiness = states.worst(blocking) if blocking else (states.READY_TO_SUBMIT if not missing_submit else states.READY_TO_PREFILL)
    if not route and not blocking:
        readiness = states.NEEDS_REVIEW
    return Validation(readiness, issues, computed, None, missing_submit, missing, None, ctx.dynamic_gate)


procedures.register(procedures.Procedure("room_booking", "Đặt phòng họp (thử nghiệm)", "PH", "PH", DTO, gate, PERM, M))


@bind(M, "rooms", "list_available", "read")
def list_available(ectx: ExecContext, a: dict) -> dict:
    with db.tx() as conn:
        observed = clock.now(conn).isoformat()
        items = []
        for rid, (b, name, cap) in sorted(ROOMS.items()):
            if a.get("building") and b != a["building"]:
                continue
            taken = bool(_booked(conn, a["meeting_date"], a["slot"], rid))
            if not taken:
                items.append({"id": rid, "code": rid, "name": name, "summary": f"({BUILDINGS[b]}, {cap} chỗ)", "building": b, "capacity": cap})
    return {"data": {"items": items},
            "meta": {"scope": {"key": "ROOMS_AVAILABLE", "label": f"Phòng còn trống {SLOTS[a['slot']].lower()} ngày {fmt(parse_iso_date(a['meeting_date'])[0])}"},
                     "item_noun": "phòng",
                     "filters": {k: a.get(k) for k in ("meeting_date", "slot", "building")}, "source": "rooms catalog (mô phỏng) + đặt chỗ đang hiệu lực",
                     "observed_at": observed, "total": len(items), "total_is_exact": True, "has_more": False, "next_cursor": None,
                     "complete": True, "freshness": "LIVE"}}


bind(M, "rooms", "create_draft", "write_draft", side_effects="create_draft")(lambda e, a: drafts.create("room_booking", e, a))
bind(M, "rooms", "update_draft", "write_draft", side_effects="update_draft")(lambda e, a: drafts.update("room_booking", e, a))
register(Binding(M, "rooms", "submit", "human_only", "human_only", None, "submit_request"))

_X = {"exposure": {"modes": ["C", "C0"]}, "execution_policy": {"timeout_ms": 10000, "max_retries": 0}}
DECLARATION = {
    "manifest_schema_version": "1.0", "module_id": M, "module_version": "1.0.0", "lifecycle": "active",
    "title": "Đặt phòng họp (thử nghiệm)",
    "permissions": [{"key": PERM, "description": "Đặt phòng họp (module thử nghiệm)"}],
    "capabilities": [
        {"id": "rooms.booking", "title": "Đặt phòng họp (thử nghiệm)",
         "description": "Xem phòng họp còn trống theo ngày/buổi và lập bản nháp đặt phòng; người dùng tự gửi.",
         "intent_examples": ["Còn phòng họp nào trống chiều 06/10/2026?", "Đặt phòng họp A101 sáng 06/10/2026"],
         "keywords": ["phòng họp", "đặt phòng", "phòng trống", "họp", "tòa nhà"], "synonyms": ["book phòng", "mượn phòng họp"],
         "operation_ids": ["rooms.list_available", "rooms.create_draft", "rooms.update_draft", "rooms.open_draft_form", "rooms.open_booking_form", "rooms.submit"],
         "permission_keys": [PERM], "limits": "Dữ liệu phòng mô phỏng; mỗi đặt chỗ là một buổi."},
    ],
    "operations": [
        {"id": "rooms.list_available", "contract_version": "1.0.0", "kind": "read", "title": "Phòng họp còn trống",
         "description": "Liệt kê phòng họp còn trống ở một buổi của một ngày (lọc theo tòa nhà).",
         "input_schema": {"type": "object", "properties": {
             "meeting_date": {"type": "string", "format": "date", "title": "Ngày họp"},
             "slot": {"type": "string", "enum": list(SLOTS), "x-enum-labels": SLOTS, "title": "Buổi"},
             "building": {"type": ["string", "null"], "enum": list(BUILDINGS) + [None], "x-enum-labels": BUILDINGS, "title": "Tòa nhà"}},
             "required": ["meeting_date", "slot"], "additionalProperties": False},
         "output": {"type": "list"}, "authorization": {"all_of": [PERM], "scope_key": "ROOMS_AVAILABLE"},
         "exposure": {"modes": ["B", "C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "rooms", "handler_key": "list_available"},
         "execution_policy": {"timeout_ms": 10000, "max_retries": 1}, "presentation": {"related_screen_id": "rooms.booking_form"}},
        {**_X, "id": "rooms.create_draft", "contract_version": "1.0.0", "kind": "write_draft", "title": "Lập bản nháp đặt phòng",
         "description": "Tạo bản nháp đặt phòng với các trường đã biết; server kiểm tra trùng chỗ, sức chứa, ngày đã qua.",
         "side_effects": "create_draft", "input_schema": drafts.fields_schema("room_booking"), "output": {"type": "validation"},
         "authorization": {"all_of": [PERM], "scope_key": "SELF"},
         "binding": {"adapter": "local_service", "service_id": "rooms", "handler_key": "create_draft"}},
        {**_X, "id": "rooms.update_draft", "contract_version": "1.0.0", "kind": "write_draft", "title": "Sửa bản nháp đặt phòng",
         "description": "Sửa trường của bản nháp đặt phòng (cần expected_version).", "side_effects": "update_draft",
         "input_schema": drafts.fields_schema("room_booking", extra=drafts.DRAFT_REF, extra_required=("draft_id", "expected_version")),
         "output": {"type": "validation"}, "authorization": {"all_of": [PERM], "scope_key": "OWN_DRAFT", "object_acl_required": True},
         "binding": {"adapter": "local_service", "service_id": "rooms", "handler_key": "update_draft"}},
        {**_X, "id": "rooms.open_draft_form", "contract_version": "1.0.0", "kind": "ui", "title": "Mở biểu mẫu đặt phòng",
         "description": "Mở trang đặt phòng họp và điền bản nháp.", "side_effects": "ui_navigation",
         "input_schema": {"type": "object", "properties": {"draft_id": drafts.DRAFT_REF["draft_id"]}, "required": ["draft_id"], "additionalProperties": False},
         "output": {"type": "ui_dispatch"}, "authorization": {"all_of": [PERM], "scope_key": "OWN_DRAFT"},
         "binding": {"adapter": "local_service", "service_id": "ui_commands", "handler_key": "open_draft_form"},
         "presentation": {"screen_id": "rooms.booking_form", "requires_ui_ack": True}},
        {**_X, "id": "rooms.open_booking_form", "contract_version": "1.0.0", "kind": "ui", "title": "Mở trang đặt phòng họp",
         "description": "Chuyển tới trang đặt phòng họp (biểu mẫu trống) khi người dùng yêu cầu mở.", "side_effects": "ui_navigation",
         "input_schema": {"type": "object", "properties": {}, "additionalProperties": False}, "output": {"type": "ui_dispatch"},
         "authorization": {"all_of": [PERM], "scope_key": "SELF"},
         "binding": {"adapter": "local_service", "service_id": "ui_commands", "handler_key": "open_registered_screen"},
         "presentation": {"screen_id": "rooms.booking_form", "requires_ui_ack": True}},
        {"id": "rooms.submit", "contract_version": "1.0.0", "kind": "human_only", "title": "Gửi đặt phòng",
         "description": "Người dùng tự bấm Gửi trên biểu mẫu.", "side_effects": "submit_request",
         "input_schema": {"type": "object", "properties": {}, "additionalProperties": False}, "output": {"type": "explanation"},
         "authorization": {"all_of": [PERM], "scope_key": "OWN_DRAFT"}, "exposure": {"modes": []},
         "binding": {"adapter": "local_service", "service_id": "rooms", "handler_key": "submit"},
         "presentation": {"related_screen_id": "rooms.booking_form"}},
    ],
    "screens": [
        {"id": "rooms.booking_form", "ui_key": "ROOM_BOOKING", "route": "/thu-nghiem/dat-phong-hop", "label": "biểu mẫu đặt phòng họp",
         "procedure": "room_booking", "open_command": "OPEN_ROOM_DRAFT", "component_id": "rooms.RoomBookingForm",
         "adapter_id": "rooms.form_adapter", "ui_contract_version": "1.0.0", "form": {"dto": "room_booking"},
         "menu": {"label": "Đặt phòng họp (thử)", "icon_id": "calendar", "order": 90}, "permission_keys": [PERM],
         "supported_ui_actions": ["navigate", "focus", "fill", "select", "date", "reveal", "scroll"]},
    ],
}
