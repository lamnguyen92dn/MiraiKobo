"""Module plugin_admin: khai báo plugin qua Trợ lý hành chính (cùng catalog, cùng 3 công cụ lõi). Trợ lý lưu BẢN NHÁP và mở
trang Plugin; kích hoạt là thao tác của người. Bản nháp không đổi phiên bản đang chạy. Tệp đính kèm trong khung chat chỉ giữ
trong bộ nhớ máy chủ. Mô hình soạn đề xuất được giả lập."""
import copy

from app import db, llm
from app.services import chat as chat_svc, chat_attachments

from .test_capability_dyn import P, T, caps_ids, op
from .test_plugin_assist import CALLS, _fake
from .test_plugins import LCT, _activate, ext  # noqa: F401


def _conv(p, conv, text):
    with db.tx() as conn:
        conn.execute("INSERT INTO conversations(id,user_id,mode,runtime) VALUES (%s,%s,'C','test') ON CONFLICT DO NOTHING", (conv, p.id))
        conn.execute("INSERT INTO messages(conversation_id, role, content, meta) VALUES (%s,'user',%s,'{}')", (conv, text))


def test_only_admin_sees_capability_and_screen(api):
    assert "plugin_admin.declare" in caps_ids(T(api("ht.owner")), "khai báo plugin lịch công tác")
    assert "plugin_admin.declare" not in caps_ids(T(api("nv.an")), "khai báo plugin lịch công tác")
    caps = api("ht.owner").get("/api/capabilities/effective?mode=C").json()
    assert any(s["route"] == "/quan-tri/plugin" and s["available"] for s in caps["screens"])
    assert not any(s["route"] == "/quan-tri/plugin" and s["available"] for s in api("nv.an").get("/api/capabilities/effective?mode=C").json()["screens"])


def test_propose_saves_draft_with_conversation_and_attachments_then_opens_editor(api, monkeypatch):
    CALLS.clear()
    admin = api("ht.owner")
    p = P(admin)
    _conv(p, "HT-PA1", "Khai báo plugin lịch công tác theo tài liệu đính kèm")
    chat_attachments.add("HT-PA1", p.id, [{"name": "api.md", "content": "GET /lich-cong-tac/api/v1/business-trips"}])
    monkeypatch.setattr(llm, "chat", _fake([{"reply": "Đã soạn.", "definition": copy.deepcopy(LCT), "questions": ["Có tính lịch dự kiến?"]}]))
    ctx = T(admin, conv="HT-PA1")
    r = op(ctx, "plugin_admin.propose_plugin", {"request": "Plugin lịch công tác, trùng khoảng nghỉ thì lưu ý người duyệt"})
    assert r["status"] == "SUCCESS", r
    d = r["data"]
    assert d["status"] == "DRAFT_SAVED" and d["code"] == "lich_cong_tac" and d["errors"] == [] and d["attachments_used"] == ["api.md"]
    assert d["questions"] == ["Có tính lịch dự kiến?"]
    sent = CALLS[0][-1]["content"]
    assert '<tep ten="api.md">' in sent and "tài liệu đính kèm" in sent and "Tóm tắt yêu cầu" in sent
    with db.tx() as conn:
        row = db.one(conn, "SELECT status, active_version FROM plugins WHERE code='lich_cong_tac'")
    assert row["status"] == "draft" and row["active_version"] is None          # chỉ lưu nháp, không kích hoạt
    u = op(ctx, "plugin_admin.open_editor", {"code": "lich_cong_tac"})
    assert u["status"] == "SUCCESS" and ctx.ui_events[-1]["subpath"] == "lich_cong_tac" and ctx.ui_events[-1]["target_screen"] == "PLUGIN_ADMIN"
    assert op(ctx, "plugin_admin.activate", {})["status"] != "SUCCESS"          # kích hoạt: chỉ người dùng


def test_editing_active_plugin_keeps_running_version_and_code(api, monkeypatch):
    admin = api("ht.owner")
    _activate(admin, LCT)
    p = P(admin)
    _conv(p, "HT-PA2", "Chỉ lưu ý khi trùng từ 2 lịch")
    changed = copy.deepcopy(LCT) | {"code": "ma_khac"}
    changed["rules"][0]["value"] = 1
    monkeypatch.setattr(llm, "chat", _fake([{"reply": "Đổi ngưỡng.", "definition": changed, "questions": []}]))
    form = copy.deepcopy(LCT) | {"name": "Lịch công tác (đang sửa trên trang)"}
    ctx = T(admin, conv="HT-PA2", ui={"plugin_editor": {"kind": "plugin", "code": "lich_cong_tac", "definition": form, "dirty": True}})
    d = op(ctx, "plugin_admin.propose_plugin", {"request": "Ngưỡng 2 lịch"})["data"]
    assert d["status"] == "DRAFT_SAVED" and d["code"] == "lich_cong_tac" and d["active_version"] == 1
    assert "Lịch công tác (đang sửa trên trang)" in CALLS[-1][0]["content"]   # nền là biểu mẫu đang mở, kể cả phần chưa lưu
    with db.tx() as conn:
        r = db.one(conn, "SELECT p.definition, v.definition AS running FROM plugins p JOIN plugin_versions v ON v.code=p.code AND v.version=p.active_version WHERE p.code='lich_cong_tac'")
    assert r["definition"]["rules"][0]["value"] == 1 and r["running"]["rules"][0]["value"] == 0


def test_need_info_saves_nothing_and_non_admin_cannot_call(api, monkeypatch):
    admin = api("ht.owner")
    _conv(P(admin), "HT-PA3", "Cảnh báo khi vừa công tác vừa có việc gấp")
    monkeypatch.setattr(llm, "chat", _fake([{"reply": "Chưa đủ.", "definition": None, "questions": ["Dùng plugin nào?"]}]))
    d = op(T(admin, conv="HT-PA3"), "plugin_admin.propose_combined", {"request": "Vừa công tác vừa có việc gấp"})["data"]
    assert d["status"] == "NEED_INFO" and d["questions"] == ["Dùng plugin nào?"]
    with db.tx() as conn:
        assert db.one(conn, "SELECT count(*) n FROM plugin_combined_rules")["n"] == 0
    assert op(T(api("nv.an")), "plugin_admin.propose_plugin", {"request": "x"})["status"] != "SUCCESS"


def test_chat_attachments_kept_in_memory_per_owner(api):
    admin = api("ht.owner")
    r = chat_svc.handle(P(admin), "Xem giúp tài liệu", None, "C", {}, runtime_name="mock",
                        attachments=[{"name": "api.md", "content": "NOI_DUNG_TEP_X"}])
    cid = r["conversation_id"]
    assert chat_attachments.get(cid, P(admin).id) == [{"name": "api.md", "content": "NOI_DUNG_TEP_X"}]
    assert chat_attachments.get(cid, "u_khac") == []
    with db.tx() as conn:
        m = db.one(conn, "SELECT content FROM messages WHERE conversation_id=%s AND role='user'", (cid,))
    assert "[Tệp đính kèm: api.md (văn bản" in m["content"] and "attachments.read" in m["content"]
    assert "NOI_DUNG_TEP_X" not in m["content"]                                  # CSDL chỉ có tên tệp
    chat_attachments.clear(cid)
