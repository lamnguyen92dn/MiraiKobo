"""Nhận dữ liệu chủ động qua webhook theo đặc tả Standard Webhooks (https://www.standardwebhooks.com).

Bên gửi ký mỗi sự kiện: chữ ký = base64(HMAC-SHA256(khóa, "<webhook-id>.<webhook-timestamp>.<thân yêu cầu thô>")), gửi trong các
header webhook-id, webhook-timestamp, webhook-signature ("v1,<chữ ký>", có thể nhiều chữ ký cách nhau bởi dấu cách khi xoay
khóa). Khóa dạng "whsec_<base64>" do quản trị tạo trên trang Plugin (keys.py): nhiều khóa, có thời hạn hoặc vô thời hạn;
chữ ký khớp BẤT KỲ khóa nào còn hiệu lực là đạt (xoay khóa không gián đoạn). Bên nhận (ở đây):
- kiểm chữ ký trên thân thô, so sánh thời gian hằng; từ chối sự kiện lệch quá độ lệch cho phép (mặc định 300 giây);
- bỏ trùng theo webhook-id (bên gửi gửi lại khi chưa nhận được 2xx);
- ánh xạ dữ liệu về loại dữ liệu chuẩn bằng CÙNG phần ánh xạ của plugin dạng gọi API, lưu bản sao (plugin_records);
- bỏ qua sự kiện cũ hơn bản đã lưu (sự kiện đến không theo thứ tự);
- sau khi lưu, làm mới lưu ý của các hồ sơ nghỉ đang xử lý của những nhân viên bị ảnh hưởng để người duyệt thấy xung đột mới.
Header tiền tố "svix-" được chấp nhận như "webhook-" (cùng đặc tả)."""
from __future__ import annotations

import base64
import datetime as dt
import hashlib
import hmac
import json
import time

from .. import clock, db
from ..db import J
from ..services import audit
from . import connector, definition, engine, keys, procs

MAX_BODY = 1_000_000
LIVE_STATUSES = ("DRAFT", "VALIDATED", "SUBMITTED", "UNDER_REVIEW", "RETURNED")


class Rejected(Exception):
    def __init__(self, status: int, code: str, message: str):
        super().__init__(message)
        self.status, self.code, self.message = status, code, message


def sign(key: bytes, msg_id: str, ts: int, body: bytes) -> str:
    mac = hmac.new(key, f"{msg_id}.{ts}.".encode() + body, hashlib.sha256).digest()
    return "v1," + base64.b64encode(mac).decode()


def verify(keys_: list[tuple[str, bytes]], headers: dict, body: bytes, tolerance_s: int, now: float | None = None) -> tuple[str, int, str]:
    """Trả (webhook-id, timestamp, mã khóa đã khớp)."""
    h = {k.lower(): v for k, v in headers.items()}
    get = lambda n: h.get("webhook-" + n) or h.get("svix-" + n)  # noqa: E731
    msg_id, ts_raw, sigs = get("id"), get("timestamp"), get("signature")
    if not msg_id or not ts_raw or not sigs:
        raise Rejected(400, "MISSING_HEADERS", "Thiếu header webhook-id, webhook-timestamp hoặc webhook-signature")
    try:
        ts = int(ts_raw)
    except ValueError:
        raise Rejected(400, "BAD_TIMESTAMP", "webhook-timestamp phải là số giây Unix") from None
    now = time.time() if now is None else now
    if abs(now - ts) > tolerance_s:
        raise Rejected(401, "TIMESTAMP_OUT_OF_TOLERANCE", "Sự kiện quá cũ hoặc ở tương lai (chống phát lại)")
    given = [sig for ver, _, sig in (part.partition(",") for part in sigs.split(" ")) if ver == "v1"]
    for kid, key in keys_:
        expected = sign(key, msg_id, ts, body).split(",", 1)[1].encode()
        if any(hmac.compare_digest(s.encode(), expected) for s in given):
            return msg_id, ts, kid
    raise Rejected(401, "BAD_SIGNATURE", "Chữ ký không khớp khóa nào còn hiệu lực")


def _active_plugin(conn, code: str) -> dict | None:
    return next((p for p in engine.active(conn) if p["code"] == code and (p["definition"].get("webhook") or {}).get("enabled")), None)


def _items(payload, items_path: str) -> list[dict]:
    v = connector._get(payload, items_path) if items_path else payload
    if isinstance(v, dict):
        return [v]
    if isinstance(v, list) and all(isinstance(x, dict) for x in v):
        return v
    raise Rejected(400, "NO_ITEMS", "Không tìm thấy dữ liệu ở đường dẫn đã khai báo trong sự kiện")


def _ident_key(dtype: dict) -> str | None:
    return next((f["key"] for f in dtype["fields"] if f.get("identity")), None)


def store(conn, p: dict, rec: dict, *, source: str, event_id: str | None, event_at: dt.datetime | None,
          deleted: bool = False) -> tuple[bool, set[str]]:
    """Lưu một bản ghi chuẩn. Trả (đã ghi?, định danh bị ảnh hưởng gồm cả định danh cũ). Bỏ qua nếu bản đã lưu mới hơn."""
    key = engine.rec_id(p["dtype"], rec)
    old = db.one(conn, "SELECT identities, event_at FROM plugin_records WHERE code=%s AND record_key=%s FOR UPDATE", (p["code"], key))
    if old and old["event_at"] and event_at and old["event_at"] > event_at:
        return False, set()
    ik = _ident_key(p["dtype"])
    idents = set(rec.get(ik) or []) if ik else set()
    s, e = engine._period(rec, p["dtype"]["period"])
    data = {k: (v.isoformat() if isinstance(v, dt.date) else v) for k, v in rec.items()}
    conn.execute("""INSERT INTO plugin_records(code,record_key,data,identities,period_start,period_end,deleted,source,event_id,event_at)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                    ON CONFLICT (code, record_key) DO UPDATE SET data=EXCLUDED.data, identities=EXCLUDED.identities,
                    period_start=EXCLUDED.period_start, period_end=EXCLUDED.period_end, deleted=EXCLUDED.deleted,
                    source=EXCLUDED.source, event_id=EXCLUDED.event_id, event_at=EXCLUDED.event_at, updated_at=now()""",
                 (p["code"], key, J(data), sorted(idents), s, e, deleted, source, event_id, event_at))
    return True, idents | set((old or {}).get("identities") or [])


def map_items(p: dict, items: list[dict], *, delete: bool) -> tuple[list[dict], list[str]]:
    recs, probs = [], []
    for i, item in enumerate(items):
        rec, pr = connector.map_record(item, p["definition"], p["dtype"])
        if not engine.rec_id(p["dtype"], rec):
            probs.append(f"Bản ghi {i + 1}: thiếu mã, bỏ qua")
            continue
        if not delete:
            probs += [f"Bản ghi {engine.rec_id(p['dtype'], rec)}: {x}" for x in pr]
        recs.append(rec)
    return recs, probs


def receive(code: str, headers: dict, body: bytes) -> tuple[int, dict]:
    if len(body) > MAX_BODY:
        return 413, {"error": {"code": "TOO_LARGE", "message": "Sự kiện vượt giới hạn 1 MB"}}
    with db.tx() as conn:
        p = _active_plugin(conn, code)
    if p is None:
        return 404, {"error": {"code": "NOT_FOUND", "message": "Không có điểm nhận webhook này"}}
    wh = p["definition"]["webhook"]
    with db.tx() as conn:
        usable = keys.usable(conn, code)
    if not usable:
        with db.tx() as conn:
            audit.log(conn, "PLUGIN_WEBHOOK_REJECTED", "system", reason=code, decision="NO_VALID_KEY")
        return 401, {"error": {"code": "NO_VALID_KEY", "message": "Plugin không còn khóa ký nào hiệu lực"}}
    try:
        msg_id, ts, key_id = verify(usable, headers, body, int(wh.get("tolerance_s", 300)))
    except Rejected as e:
        with db.tx() as conn:
            audit.log(conn, "PLUGIN_WEBHOOK_REJECTED", "system", reason=code, decision=e.code)
        return e.status, {"error": {"code": e.code, "message": e.message}}
    sent_at = dt.datetime.fromtimestamp(ts, dt.timezone.utc)
    affected: set[str] = set()
    with db.tx() as conn:
        keys.mark_used(conn, key_id)
        first = conn.execute("""INSERT INTO plugin_webhook_events(code,webhook_id,status,sent_at,key_id) VALUES (%s,%s,'processed',%s,%s)
                                ON CONFLICT DO NOTHING RETURNING webhook_id""", (code, msg_id, sent_at, key_id)).fetchone()
        if first is None:
            return 200, {"status": "duplicate", "webhook_id": msg_id}
        try:
            payload = json.loads(body)
            etype = payload.get("type") if isinstance(payload, dict) else None
            if etype and etype in (wh.get("ignore_event_types") or []):
                recs, probs, written = [], [], 0
            else:
                delete = bool(etype) and etype in (wh.get("delete_event_types") or [])
                recs, probs = map_items(p, _items(payload, wh.get("items_path", "data")), delete=delete)
                written = 0
                for rec in recs:
                    ok, idents = store(conn, p, rec, source="webhook", event_id=msg_id, event_at=sent_at, deleted=delete)
                    written += ok
                    affected |= idents
            status = "processed" if not probs else ("partial" if written else "rejected")
        except (ValueError, Rejected) as e:
            etype, written, probs, status = None, 0, [getattr(e, "message", "Thân sự kiện không phải JSON")], "rejected"
        conn.execute("""UPDATE plugin_webhook_events SET event_type=%s, status=%s, records=%s, problems=%s
                        WHERE code=%s AND webhook_id=%s""", (etype, status, written, J(probs[:20]), code, msg_id))
        audit.log(conn, "PLUGIN_WEBHOOK_RECEIVED", "system", reason=code, decision=status,
                  params_redacted={"webhook_id": msg_id, "type": etype, "records": written, "problems": len(probs), "key_id": key_id})
    engine.clear_cache()
    refreshed = refresh_attention(p, affected) if affected else 0
    # Dữ liệu sai do bên gửi (không ánh xạ được) vẫn trả 2xx để bên gửi không gửi lại vô hạn; quản trị xem ở nhật ký sự kiện.
    return 200, {"status": status, "webhook_id": msg_id, "records": written, "problems": probs[:20], "refreshed_requests": refreshed}


def refresh_attention(p: dict, identities: set[str]) -> int:
    """Dữ liệu ngoài của các nhân viên này vừa đổi → tính lại kết quả plugin cho hồ sơ đang xử lý của MỌI thủ tục có PluginHooks
    mà họ là người cần kiểm tra. Nháp (DRAFT/VALIDATED): chạy lại toàn bộ bộ kiểm tra (quy tắc chặn có thể đổi mức sẵn sàng;
    hết sẵn sàng thì về nháp). Đã gửi/đang duyệt/trả bổ sung: chỉ thay vấn đề của plugin (lúc duyệt bộ kiểm tra chạy lại đầy đủ)."""
    from ..domain import states
    from ..services import requests as req_svc
    field = (p["definition"].get("identity") or {}).get("user_field")
    if field not in definition.USER_FIELDS or not identities:
        return 0
    names = procs.names()
    n = 0
    with db.tx() as conn:
        users = {r["id"] for r in db.all_(conn, f"SELECT id FROM users WHERE {field} = ANY(%s)", (sorted(identities),))}
        if not users:
            return 0
        reqs = db.all_(conn, """SELECT * FROM requests WHERE procedure = ANY(%s) AND status = ANY(%s)
                                AND (owner_id = ANY(%s) OR data->>'beneficiary_id' = ANY(%s)) FOR UPDATE""",
                       (sorted(names), list(LIVE_STATUSES), sorted(users), sorted(users)))
        today = clock.today(conn)
        for q in reqs:
            proc = procs.get(q["procedure"])
            if proc.plugin.subject(q["data"] or {}, q["owner_id"]) not in users:
                continue
            lv = q["last_validation"] or {}
            if not lv.get("dynamic_gate", True):
                continue
            old = [(i.get("code"), i.get("level"), i.get("message")) for i in lv.get("issues") or [] if str(i.get("code", "")).startswith("PLUGIN_")]
            if q["status"] in (states.DRAFT, states.VALIDATED):
                v = req_svc.run_gate(conn, q, db.one(conn, "SELECT * FROM users WHERE id=%s", (q["owner_id"],)))
                new = [(i.code, i.level, i.message) for i in v.issues if i.code.startswith("PLUGIN_")]
                if new == old and v.readiness == lv.get("readiness"):
                    continue
                ready = v.readiness == states.READY_TO_SUBMIT
                conn.execute("UPDATE requests SET last_validation=%s, status=%s, validated_version=%s WHERE id=%s",
                             (J(v.to_dict()), states.VALIDATED if ready else states.DRAFT, q["version"] if ready else None, q["id"]))
                codes = [c for c, _, _ in new]
            else:
                span = proc.plugin.period(q["data"] or {}, today)
                if not span:
                    continue
                subj = proc.plugin.subject(q["data"] or {}, q["owner_id"])
                issues, details = engine.check(conn, {"id": subj}, q["data"], span[0], span[1], q["procedure"], computed=lv.get("computed") or {})
                new_d = [i.to_dict() for i in issues]
                if [(i["code"], i["level"], i["message"]) for i in new_d] == old:
                    continue
                lv["issues"] = [i for i in lv.get("issues") or [] if not str(i.get("code", "")).startswith("PLUGIN_")] + new_d
                lv.setdefault("computed", {})["plugin_checks"] = details
                conn.execute("UPDATE requests SET last_validation=%s WHERE id=%s", (J(lv), q["id"]))
                codes = [i["code"] for i in new_d]
            audit.log(conn, "PLUGIN_ATTENTION_REFRESHED", "system", request_id=q["id"], reason=p["code"], params_redacted={"issues": codes})
            n += 1
    return n
