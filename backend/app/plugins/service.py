"""Quản trị plugin (trang Plugin): lưu nháp, kiểm tra kết nối, chạy thử quy tắc, kích hoạt, tạm tắt, quay lại phiên bản.
Chỉ người có quyền plugins.manage (vai trò quản trị). Mọi thay đổi trạng thái ghi nhật ký kiểm toán.
Kích hoạt bắt buộc có lần chạy thử thành công trên ĐÚNG bản khai báo đang kích hoạt (so băm)."""
from __future__ import annotations

import datetime as dt

from .. import clock, db
from ..db import J
from ..errors import AppError, NOT_FOUND
from ..services import audit
from ..services.auth import Principal
from . import catalog_gen, connector, definition, engine

LIVE_STATUSES = ("DRAFT", "VALIDATED", "SUBMITTED", "UNDER_REVIEW", "RETURNED")


def _need(p: Principal) -> None:
    from ..services.authz import require_tx
    require_tx(p, "plugins.manage", "Chỉ quản trị được khai báo plugin")


def _row(conn, code: str, lock: bool = False) -> dict:
    r = db.one(conn, "SELECT * FROM plugins WHERE code=%s" + (" FOR UPDATE" if lock else ""), (code,))
    if r is None:
        raise AppError(NOT_FOUND, "Không có plugin này", 404)
    return r


def _personal_events(conn) -> list[dict]:
    from ..domain.plugin_hooks import personal_events
    return personal_events(conn)


def vctx(conn) -> dict:
    """Danh mục cho bộ kiểm tra khai báo: tên trong kho bí mật, trường ngoại lệ của từng thủ tục."""
    from . import secrets
    return {"secret_names": secrets.names(conn), "proc_fields": definition.proc_fields(conn)}


def simulate(procedures: set[str], **check_kw) -> dict:
    """Chạy thử: áp quy tắc lên hồ sơ đang xử lý của các thủ tục được nhắm tới; KHÔNG ghi gì vào hồ sơ."""
    from . import procs
    flagged, checked, unchecked = [], 0, 0
    engine.clear_cache()
    with db.tx() as conn:
        today = clock.today(conn)
        reqs = db.all_(conn, """SELECT q.id, q.code, q.status, q.owner_id, q.procedure, u.full_name, q.data, q.last_validation
                                FROM requests q JOIN users u ON u.id=q.owner_id
                                WHERE q.procedure = ANY(%s) AND q.status = ANY(%s) ORDER BY q.created_at DESC LIMIT 300""",
                       (sorted(procedures & procs.names()), list(LIVE_STATUSES)))
        for q in reqs:
            hooks = procs.get(q["procedure"]).plugin
            try:
                span = hooks.period(q["data"] or {}, today)
            except Exception:  # noqa: BLE001
                span = None
            if not span:
                continue
            subj = hooks.subject(q["data"] or {}, q["owner_id"])
            issues, _ = engine.check(conn, {"id": subj}, q["data"], span[0], span[1], q["procedure"],
                                     computed=(q["last_validation"] or {}).get("computed") or {}, **check_kw)
            if check_kw.get("only_combined"):
                issues = [i for i in issues if i.code.startswith("PLUGIN_COMBINED")]
            checked += 1
            if any("UNCHECKED" in i.code for i in issues):
                unchecked += 1
            if issues:
                flagged.append({"id": q["id"], "code": q["code"], "status": q["status"], "owner": q["full_name"],
                                "procedure": q["procedure"], "procedure_label": procs.label(q["procedure"]),
                                "start_date": span[0].isoformat(), "end_date": span[1].isoformat(),
                                "issues": [{"code": i.code, "level": i.level, "message": i.message} for i in issues]})
    engine.clear_cache()
    return {"checked": checked, "flagged_count": len(flagged), "unchecked": unchecked, "flagged": flagged[:50],
            "blocking_count": sum(1 for f in flagged if any(i["level"] in definition.BLOCKING for i in f["issues"]))}


def options(p: Principal) -> dict:
    """Danh mục cho trình khai báo: loại dữ liệu chuẩn, máy chủ được phép, trường định danh, loại nghỉ, sự kiện việc riêng."""
    _need(p)
    with db.tx() as conn:
        types = db.all_(conn, """SELECT code, name, description, fields, period, id_field, title_field, builtin
                                 FROM plugin_data_types ORDER BY code""")
        events = _personal_events(conn)
        from . import procs
        procedures = procs.describe(conn)
        secret_list = db.all_(conn, "SELECT name, label FROM plugin_secrets ORDER BY name")
    return {"data_types": types, "hosts": [{"id": k, "base_url": v} for k, v in definition.hosts().items()],
            "user_fields": definition.describe_user_fields(), "leave_types": definition.leave_type_options(),
            "personal_events": events, "levels": [{"key": k, "label": v} for k, v in definition.LEVELS.items()],
            "on_unchecked": [{"key": k, "label": v} for k, v in definition.ON_UNCHECKED.items()],
            "procedures": procedures, "secrets": secret_list, "message_vars": sorted(definition.MESSAGE_VARS)}


def list_plugins(p: Principal) -> list[dict]:
    _need(p)
    with db.tx() as conn:
        rows = db.all_(conn, """SELECT p.code, p.name, p.data_type, p.status, p.active_version, p.updated_at, p.updated_by,
                                       (SELECT max(version) FROM plugin_versions v WHERE v.code=p.code) AS latest_version
                                FROM plugins p ORDER BY p.code""")
    return rows


def get(p: Principal, code: str) -> dict:
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code)
        versions = db.all_(conn, """SELECT version, definition_hash, activated_by, activated_at, note FROM plugin_versions
                                    WHERE code=%s ORDER BY version DESC""", (code,))
        dtype = engine.data_type(conn, r["data_type"])
        from .combined import dependents
        used_by = dependents(conn, code)
        vc = vctx(conn)
    errs = definition.validate(r["definition"], dtype, **vc)
    return {**r, "versions": versions, "errors": errs, "definition_hash": engine.definition_hash(r["definition"]),
            "used_by_combined": used_by}


def save(p: Principal, defn: dict) -> dict:
    """Lưu bản khai báo đang soạn (cho phép lưu khi còn lỗi để soạn tiếp; lỗi trả về để hiển thị)."""
    _need(p)
    if not isinstance(defn, dict) or not definition.CODE.match(str(defn.get("code", ""))):
        raise AppError("VALIDATION_ERROR", "Mã plugin không hợp lệ", 422)
    with db.tx() as conn:
        dtype = engine.data_type(conn, str(defn.get("data_type", "")))
        if dtype is None:
            raise AppError("VALIDATION_ERROR", "Loại dữ liệu chuẩn không tồn tại", 422)
        cur = db.one(conn, "SELECT data_type FROM plugins WHERE code=%s FOR UPDATE", (defn["code"],))
        if cur and cur["data_type"] != defn["data_type"]:
            raise AppError("VALIDATION_ERROR", "Không đổi loại dữ liệu chuẩn của plugin đã có; hãy tạo plugin mới", 422)
        conn.execute("""INSERT INTO plugins(code,name,data_type,definition,updated_by) VALUES (%s,%s,%s,%s,%s)
                        ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name, definition=EXCLUDED.definition,
                        updated_by=EXCLUDED.updated_by, updated_at=now()""",
                     (defn["code"], str(defn.get("name") or defn["code"]), defn["data_type"], J(defn), p.id))
        audit.log(conn, "PLUGIN_SAVED", "admin", actor_id=p.id, reason=defn["code"],
                  params_redacted={"hash": engine.definition_hash(defn)})
    return get(p, defn["code"])


def _parse_period(a: dict, today: dt.date) -> tuple[dt.date, dt.date]:
    try:
        d0 = connector.parse_date(a.get("from_date")) or today
        d1 = connector.parse_date(a.get("to_date")) or (d0 + dt.timedelta(days=30))
    except ValueError:
        raise AppError("VALIDATION_ERROR", "Ngày không hợp lệ", 422) from None
    if d1 < d0 or (d1 - d0).days > 366:
        raise AppError("VALIDATION_ERROR", "Khoảng ngày không hợp lệ (tối đa 366 ngày)", 422)
    return d0, d1


def _draft_plugin(r: dict, dtype: dict) -> dict:
    return {"code": r["code"], "name": r["name"], "data_type": r["data_type"], "version": 0, "definition": r["definition"],
            "dtype": engine.dtype_of(dtype, r["definition"])}


def test_connection(p: Principal, code: str, body: dict) -> dict:
    """Gọi thử hệ thống ngoài với một nhân viên và khoảng ngày; trả dữ liệu thô mẫu, dữ liệu đã ánh xạ, vấn đề, dữ kiện."""
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code)
        dtype = engine.data_type(conn, r["data_type"])
        user = db.one(conn, "SELECT id, username, full_name, employee_code, email FROM users WHERE id=%s OR username=%s",
                      (body.get("user"), body.get("user")))
        d0, d1 = _parse_period(body, clock.today(conn))
        vc = vctx(conn)
    if user is None:
        raise AppError("VALIDATION_ERROR", "Không tìm thấy nhân viên để thử", 422)
    errs = definition.validate(r["definition"], dtype, **vc)
    if errs:
        return {"ok": False, "errors": errs}
    plug = _draft_plugin(r, dtype)
    if not (r["definition"].get("endpoint") or {}).get("path"):
        return {"ok": False, "error": {"code": "NO_API", "message": "Plugin chỉ nhận webhook, không có điểm gọi API; dùng Thử sự kiện webhook"}}
    try:
        got = connector.fetch(r["definition"], plug["dtype"], user, d0, d1)
    except connector.FetchError as e:
        res = {"ok": False, "error": {"code": e.code, "message": e.message}}
    else:
        values, items, unsure = engine.compute_facts(plug, got["records"], d0, d1)
        ser = lambda x: {k: (v.isoformat() if isinstance(v, dt.date) else v) for k, v in x.items()}  # noqa: E731
        res = {"ok": True, "raw_count": got["raw_count"], "raw_sample": got["raw_sample"],
               "mapped": [ser(x) for x in got["records"][:20]], "problems": got["problems"][:20], "facts": values,
               "fact_items": {k: [ser(x) for x in v[:10]] for k, v in items.items()}, "unsure": unsure[:20]}
    res.update({"user": {"id": user["id"], "username": user["username"], "name": user["full_name"]}, "from_date": d0.isoformat(), "to_date": d1.isoformat(),
                "definition_hash": engine.definition_hash(r["definition"]), "at": dt.datetime.now(dt.timezone.utc).isoformat()})
    with db.tx() as conn:
        lt = (db.one(conn, "SELECT last_test FROM plugins WHERE code=%s", (code,))["last_test"] or {})
        conn.execute("UPDATE plugins SET last_test=%s WHERE code=%s", (J({**lt, "connection": res}), code))
        audit.log(conn, "PLUGIN_TESTED", "admin", actor_id=p.id, reason=code, decision="OK" if res["ok"] else "FAILED")
    return res


def dry_run(p: Principal, code: str) -> dict:
    """Áp quy tắc của bản đang soạn lên các hồ sơ đang xử lý của các thủ tục mà quy tắc nhắm tới; KHÔNG ghi gì vào hồ sơ.
    Bắt buộc trước khi kích hoạt."""
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code)
        dtype = engine.data_type(conn, r["data_type"])
        errs = definition.validate(r["definition"], dtype, for_activation=True, **vctx(conn)) + _key_errors(conn, r)
    if errs:
        return {"ok": False, "errors": errs}
    plug = _draft_plugin(r, dtype)
    sim = simulate({x.get("procedure") for x in r["definition"].get("rules") or []}, plugins=[plug], combined=[])
    res = {"ok": True, **sim, "definition_hash": engine.definition_hash(r["definition"]), "at": dt.datetime.now(dt.timezone.utc).isoformat()}
    with db.tx() as conn:
        lt = (db.one(conn, "SELECT last_test FROM plugins WHERE code=%s", (code,))["last_test"] or {})
        conn.execute("UPDATE plugins SET last_test=%s WHERE code=%s", (J({**lt, "dry_run": res}), code))
        audit.log(conn, "PLUGIN_DRY_RUN", "admin", actor_id=p.id, reason=code,
                  params_redacted={"checked": sim["checked"], "flagged": sim["flagged_count"], "unchecked": sim["unchecked"]})
    return res


def _key_errors(conn, r: dict) -> list[str]:
    if not (r["definition"].get("webhook") or {}).get("enabled"):
        return []
    from . import keys
    return [] if keys.usable(conn, r["code"]) else ["Webhook: chưa có khóa ký nào còn hiệu lực; tạo khóa ở mục Webhook"]


def _republish(conn, p: Principal, note: str) -> dict:
    from ..capabilities import catalog, loader
    res = catalog.publish(conn, loader.load_all() + catalog_gen.declarations(conn), by=p.id, note=note)
    if res["status"] == "rejected":
        raise AppError("CATALOG_INVALID", "Catalog sau khi đổi plugin không hợp lệ: " + "; ".join(res["errors"][:5]), 409)
    return res


def activate(p: Principal, code: str, note: str | None = None) -> dict:
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code, lock=True)
        dtype = engine.data_type(conn, r["data_type"])
        errs = definition.validate(r["definition"], dtype, for_activation=True, **vctx(conn)) + _key_errors(conn, r)
        if errs:
            raise AppError("PLUGIN_INVALID", "Khai báo chưa hợp lệ: " + "; ".join(errs[:5]), 409)
        h = engine.definition_hash(r["definition"])
        dr = (r["last_test"] or {}).get("dry_run") or {}
        if not dr.get("ok") or dr.get("definition_hash") != h:
            raise AppError("DRY_RUN_REQUIRED", "Cần chạy thử quy tắc trên đúng bản khai báo này trước khi kích hoạt", 409)
        v = (db.one(conn, "SELECT coalesce(max(version),0)+1 v FROM plugin_versions WHERE code=%s", (code,)))["v"]
        conn.execute("""INSERT INTO plugin_versions(code,version,definition,definition_hash,activated_by,note)
                        VALUES (%s,%s,%s,%s,%s,%s)""", (code, v, J(r["definition"]), h, p.id, note))
        conn.execute("UPDATE plugins SET status='active', active_version=%s, updated_at=now() WHERE code=%s", (v, code))
        if (r["definition"].get("agent_operation") or {}).get("enabled"):
            conn.execute("INSERT INTO role_permissions(role, permission_key) VALUES ('employee', %s) ON CONFLICT DO NOTHING",
                         (catalog_gen.permission(code),))
        cat = _republish(conn, p, f"kích hoạt plugin {code} v{v}")
        audit.log(conn, "PLUGIN_ACTIVATED", "admin", actor_id=p.id, reason=note or code,
                  params_redacted={"plugin": code, "version": v, "hash": h, "catalog": cat.get("revision"),
                                   "dry_run_flagged": dr.get("flagged_count")})
    engine.clear_cache()
    return get(p, code)


def disable(p: Principal, code: str, note: str | None = None) -> dict:
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code, lock=True)
        if r["status"] != "active":
            raise AppError("INVALID_TRANSITION", "Plugin không ở trạng thái đang kích hoạt", 409)
        conn.execute("UPDATE plugins SET status='disabled', updated_at=now() WHERE code=%s", (code,))
        cat = _republish(conn, p, f"tạm tắt plugin {code}")
        audit.log(conn, "PLUGIN_DISABLED", "admin", actor_id=p.id, reason=note or code,
                  params_redacted={"plugin": code, "version": r["active_version"], "catalog": cat.get("revision")})
    engine.clear_cache()
    return get(p, code)


def rollback(p: Principal, code: str, version: int, note: str | None = None) -> dict:
    """Chạy lại một phiên bản đã kích hoạt trước đây (bản đang soạn không đổi)."""
    _need(p)
    with db.tx() as conn:
        _row(conn, code, lock=True)
        if not db.one(conn, "SELECT 1 FROM plugin_versions WHERE code=%s AND version=%s", (code, version)):
            raise AppError(NOT_FOUND, "Không có phiên bản này", 404)
        conn.execute("UPDATE plugins SET status='active', active_version=%s, updated_at=now() WHERE code=%s", (version, code))
        cat = _republish(conn, p, f"quay lại plugin {code} v{version}")
        audit.log(conn, "PLUGIN_ROLLED_BACK", "admin", actor_id=p.id, reason=note or code,
                  params_redacted={"plugin": code, "version": version, "catalog": cat.get("revision")})
    engine.clear_cache()
    return get(p, code)


# ---------------- webhook (Standard Webhooks) ----------------
def webhook_info(p: Principal, code: str) -> dict:
    """Địa chỉ nhận, nhật ký sự kiện gần đây, số bản ghi đang lưu."""
    _need(p)
    with db.tx() as conn:
        _row(conn, code)
        events = db.all_(conn, """SELECT webhook_id, event_type, status, records, problems, sent_at, received_at
                                  FROM plugin_webhook_events WHERE code=%s ORDER BY received_at DESC LIMIT 50""", (code,))
        stats = db.one(conn, """SELECT count(*) FILTER (WHERE NOT deleted) AS active, count(*) FILTER (WHERE deleted) AS deleted,
                                max(updated_at) AS last_update FROM plugin_records WHERE code=%s""", (code,))
    with db.tx() as conn:
        from . import keys
        key_list = keys.list_keys(conn, code)
        act = next((x for x in engine.active(conn) if x["code"] == code), None)
    can_reconcile = bool(act and act["definition"].get("data_source") == "webhook" and (act["definition"].get("endpoint") or {}).get("path"))
    return {"path": f"/api/webhooks/plugins/{code}", "events": events, "records": stats, "keys": key_list, "can_reconcile": can_reconcile,
            "spec": "Standard Webhooks: header webhook-id, webhook-timestamp, webhook-signature = v1,base64(HMAC-SHA256(khóa, id.timestamp.thân))"}


def webhook_test(p: Principal, code: str, body: dict) -> dict:
    """Ánh xạ thử một sự kiện mẫu theo bản đang soạn; KHÔNG kiểm chữ ký, KHÔNG lưu. Để kiểm phần ánh xạ trước khi nối thật."""
    from . import webhook
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code)
        dtype = engine.data_type(conn, r["data_type"])
    wh = r["definition"].get("webhook") or {}
    payload = body.get("payload")
    if isinstance(payload, str):
        import json as _json
        try:
            payload = _json.loads(payload)
        except ValueError:
            return {"ok": False, "error": {"code": "NOT_JSON", "message": "Sự kiện mẫu không phải JSON"}}
    etype = payload.get("type") if isinstance(payload, dict) else None
    plug = _draft_plugin(r, dtype)
    try:
        items = webhook._items(payload, wh.get("items_path", "data"))
    except webhook.Rejected as e:
        return {"ok": False, "error": {"code": e.code, "message": e.message}}
    delete = bool(etype) and etype in (wh.get("delete_event_types") or [])
    ignored = bool(etype) and etype in (wh.get("ignore_event_types") or [])
    recs, probs = webhook.map_items(plug, items, delete=delete)
    ser = lambda x: {k: (v.isoformat() if isinstance(v, dt.date) else v) for k, v in x.items()}  # noqa: E731
    return {"ok": not probs, "event_type": etype, "action": "bỏ qua" if ignored else ("xóa" if delete else "thêm/cập nhật"),
            "mapped": [ser(x) for x in recs[:20]], "problems": probs[:20]}


def reconcile(p: Principal, code: str, body: dict) -> dict:
    """Đối soát: gọi API của hệ thống ngoài cho từng nhân viên trong khoảng ngày rồi cập nhật bản sao (phòng webhook bị mất).
    Chỉ cho plugin nguồn webhook có khai báo điểm gọi API."""
    from . import webhook
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code)
        if r["status"] != "active":
            raise AppError("INVALID_TRANSITION", "Chỉ đối soát plugin đang kích hoạt", 409)
        plug = next((x for x in engine.active(conn) if x["code"] == code), None)
        d0, d1 = _parse_period(body, clock.today(conn))
        users = db.all_(conn, "SELECT id, username, employee_code, email FROM users ORDER BY id")
    if plug is None or plug["definition"].get("data_source") != "webhook" or not (plug["definition"].get("endpoint") or {}).get("path"):
        raise AppError("VALIDATION_ERROR", "Chỉ đối soát plugin nguồn webhook có khai báo điểm gọi API", 409)
    now = dt.datetime.now(dt.timezone.utc)
    written, failed, affected = 0, [], set()
    for u in users:
        if not connector.employee_ref(u, plug["definition"]):
            continue
        try:
            got = connector.fetch(plug["definition"], plug["dtype"], u, d0, d1)
        except connector.FetchError as e:
            failed.append({"user": u["username"], "error": e.message})
            continue
        with db.tx() as conn:
            for rec in got["records"]:
                if not engine.rec_id(plug["dtype"], rec):
                    continue
                ok, idents = webhook.store(conn, plug, rec, source="reconcile", event_id=None, event_at=now)
                written += ok
                affected |= idents
    engine.clear_cache()
    refreshed = webhook.refresh_attention(plug, affected) if affected else 0
    with db.tx() as conn:
        audit.log(conn, "PLUGIN_RECONCILED", "admin", actor_id=p.id, reason=code,
                  params_redacted={"records": written, "failed_users": len(failed), "refreshed": refreshed})
    return {"ok": not failed, "records": written, "failed": failed[:20], "refreshed_requests": refreshed,
            "from_date": d0.isoformat(), "to_date": d1.isoformat()}


# ---------------- khóa ký webhook ----------------
def create_key(p: Principal, code: str, body: dict) -> dict:
    """Tạo khóa ký mới. Khóa (whsec_…) chỉ trả về MỘT LẦN trong phản hồi này để quản trị trao cho bên gửi."""
    from . import keys
    _need(p)
    with db.tx() as conn:
        _row(conn, code)
        k = keys.create(conn, code, body.get("label"), body.get("valid_from"), body.get("valid_until"), p.id)
        audit.log(conn, "PLUGIN_WEBHOOK_KEY_CREATED", "admin", actor_id=p.id, reason=code,
                  params_redacted={"key_id": k["id"], "fingerprint": k["fingerprint"], "valid_from": k["valid_from"],
                                   "valid_until": k["valid_until"]})
    return k


def update_key(p: Principal, code: str, kid: str, body: dict) -> list[dict]:
    from . import keys
    _need(p)
    with db.tx() as conn:
        keys.update_validity(conn, code, kid, body.get("valid_until"), body.get("label"))
        audit.log(conn, "PLUGIN_WEBHOOK_KEY_UPDATED", "admin", actor_id=p.id, reason=code,
                  params_redacted={"key_id": kid, "valid_until": body.get("valid_until")})
        return keys.list_keys(conn, code)


def revoke_key(p: Principal, code: str, kid: str) -> list[dict]:
    from . import keys
    _need(p)
    with db.tx() as conn:
        keys.revoke(conn, code, kid, p.id)
        audit.log(conn, "PLUGIN_WEBHOOK_KEY_REVOKED", "admin", actor_id=p.id, reason=code, params_redacted={"key_id": kid})
        return keys.list_keys(conn, code)
