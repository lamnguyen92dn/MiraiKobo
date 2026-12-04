"""Quy tắc kết hợp dữ kiện của nhiều plugin (trang Plugin → Quy tắc kết hợp). Ví dụ: "trùng lịch công tác VÀ có việc khẩn cấp".
Vòng đời như plugin: lưu nháp → chạy thử trên hồ sơ đang xử lý → kích hoạt (bắt buộc đã chạy thử đúng bản này, mọi plugin
được tham chiếu đang kích hoạt và có dữ kiện đó) → tạm tắt / dùng lại phiên bản cũ. Đánh giá ở engine.check (logic ba trị,
fail-closed: plugin thiếu hoặc không lấy được dữ liệu → lưu ý "chưa kiểm tra được")."""
from __future__ import annotations

import datetime as dt
import re
from typing import Any

from .. import db
from ..db import J
from ..errors import AppError, NOT_FOUND
from ..services import audit
from ..services.auth import Principal
from . import connector, definition, engine
from .service import _need, _personal_events, simulate

MAX_CONDITIONS = 10


def _facts_of(defn: dict) -> dict[str, str]:
    return {str(f.get("key")): str(f.get("label") or f.get("key")) for f in defn.get("facts") or []}


def _plugins(conn) -> dict[str, dict]:
    """Mọi plugin: trạng thái và dữ kiện của PHIÊN BẢN đang chạy (dùng để tham chiếu) và của bản đang soạn (để gợi ý)."""
    rows = db.all_(conn, """SELECT p.code, p.name, p.status, p.data_type, p.active_version, p.definition AS draft, v.definition AS live
                            FROM plugins p LEFT JOIN plugin_versions v ON v.code=p.code AND v.version=p.active_version ORDER BY p.code""")
    return {r["code"]: {"code": r["code"], "name": r["name"], "status": r["status"], "data_type": r["data_type"],
                        "active_version": r["active_version"], "facts": _facts_of(r["live"] or {}),
                        "draft_facts": _facts_of(r["draft"] or {})} for r in rows}


def validate(d: Any, plugins: dict[str, dict], *, for_activation: bool = False, proc_fields: dict | None = None) -> list[str]:
    errs: list[str] = []
    if not isinstance(d, dict):
        return ["Quy tắc kết hợp phải là một đối tượng"]
    if not definition.CODE.match(str(d.get("code", ""))):
        errs.append("Mã quy tắc chỉ gồm chữ thường không dấu, số, gạch dưới (3–34 ký tự), bắt đầu bằng chữ")
    if not str(d.get("name", "")).strip():
        errs.append("Thiếu tên quy tắc")
    if d.get("match", "all") not in ("all", "any"):
        errs.append("Cách kết hợp phải là 'tất cả điều kiện' hoặc 'một trong các điều kiện'")
    conds = d.get("conditions")
    if not isinstance(conds, list) or len(conds) < 2:
        errs.append("Quy tắc kết hợp cần ít nhất hai điều kiện (một điều kiện thì khai báo ngay trong plugin)")
        conds = conds if isinstance(conds, list) else []
    if len(conds) > MAX_CONDITIONS:
        errs.append(f"Tối đa {MAX_CONDITIONS} điều kiện")
    used = set()
    for i, c in enumerate(conds, 1):
        if not isinstance(c, dict):
            errs.append(f"Điều kiện {i} sai dạng")
            continue
        pc, fk = c.get("plugin"), c.get("fact")
        pl = plugins.get(pc)
        if pl is None:
            errs.append(f"Điều kiện {i}: plugin '{pc}' không tồn tại")
        else:
            facts = pl["facts"] if for_activation else {**pl["draft_facts"], **pl["facts"]}
            if for_activation and pl["status"] != "active":
                errs.append(f"Điều kiện {i}: plugin “{pl['name']}” chưa kích hoạt")
            elif fk not in facts:
                errs.append(f"Điều kiện {i}: plugin “{pl['name']}” {'(phiên bản đang chạy) ' if for_activation else ''}không có dữ kiện '{fk}'")
        if (pc, fk) in used:
            errs.append(f"Điều kiện {i}: lặp lại dữ kiện đã dùng")
        used.add((pc, fk))
        if c.get("op") not in definition.RULE_OPS or isinstance(c.get("value"), bool) or not isinstance(c.get("value"), (int, float)):
            errs.append(f"Điều kiện {i}: phải là phép so sánh dữ kiện với một số")
    if len({c.get("plugin") for c in conds if isinstance(c, dict)}) < 2 and len(conds) >= 2:
        errs.append("Quy tắc kết hợp phải dùng dữ kiện của ít nhất hai plugin")
    definition.validate_rule_common(d, "Quy tắc kết hợp", errs, proc_fields)
    return errs


def _row(conn, code: str, lock: bool = False) -> dict:
    r = db.one(conn, "SELECT * FROM plugin_combined_rules WHERE code=%s" + (" FOR UPDATE" if lock else ""), (code,))
    if r is None:
        raise AppError(NOT_FOUND, "Không có quy tắc kết hợp này", 404)
    return r


def options(p: Principal) -> dict:
    _need(p)
    with db.tx() as conn:
        pls = list(_plugins(conn).values())
        events = _personal_events(conn)
        from . import procs
        procedures = procs.describe(conn)
    return {"plugins": pls, "leave_types": definition.leave_type_options(), "personal_events": events, "procedures": procedures,
            "levels": [{"key": k, "label": v} for k, v in definition.LEVELS.items()],
            "on_unchecked": [{"key": k, "label": v} for k, v in definition.ON_UNCHECKED.items()],
            "message_vars": sorted(definition.MESSAGE_VARS), "max_conditions": MAX_CONDITIONS}


def list_rules(p: Principal) -> list[dict]:
    _need(p)
    with db.tx() as conn:
        return db.all_(conn, """SELECT c.code, c.name, c.status, c.active_version, c.updated_at, c.definition->'conditions' AS conditions,
                                       (SELECT max(version) FROM plugin_combined_rule_versions v WHERE v.code=c.code) AS latest_version
                                FROM plugin_combined_rules c ORDER BY c.code""")


def get(p: Principal, code: str) -> dict:
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code)
        versions = db.all_(conn, """SELECT version, definition_hash, activated_by, activated_at, note FROM plugin_combined_rule_versions
                                    WHERE code=%s ORDER BY version DESC""", (code,))
        pls = _plugins(conn)
        pf = definition.proc_fields(conn)
    return {**r, "versions": versions, "errors": validate(r["definition"], pls, proc_fields=pf),
            "activation_errors": validate(r["definition"], pls, for_activation=True, proc_fields=pf),
            "definition_hash": engine.definition_hash(r["definition"])}


def save(p: Principal, defn: dict) -> dict:
    _need(p)
    if not isinstance(defn, dict) or not definition.CODE.match(str(defn.get("code", ""))):
        raise AppError("VALIDATION_ERROR", "Mã quy tắc không hợp lệ", 422)
    with db.tx() as conn:
        conn.execute("""INSERT INTO plugin_combined_rules(code,name,definition,updated_by) VALUES (%s,%s,%s,%s)
                        ON CONFLICT (code) DO UPDATE SET name=EXCLUDED.name, definition=EXCLUDED.definition,
                        updated_by=EXCLUDED.updated_by, updated_at=now()""",
                     (defn["code"], str(defn.get("name") or defn["code"]), J(defn), p.id))
        audit.log(conn, "PLUGIN_COMBINED_SAVED", "admin", actor_id=p.id, reason=defn["code"],
                  params_redacted={"hash": engine.definition_hash(defn)})
    return get(p, defn["code"])


def dry_run(p: Principal, code: str) -> dict:
    """Áp bản đang soạn lên hồ sơ đang xử lý của thủ tục được nhắm tới, dùng dữ liệu của các plugin ĐANG KÍCH HOẠT; không ghi gì."""
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code)
        errs = validate(r["definition"], _plugins(conn), for_activation=True, proc_fields=definition.proc_fields(conn))
    if errs:
        return {"ok": False, "errors": errs}
    draft = {"code": r["code"], "name": r["name"], "version": 0, "definition": r["definition"]}
    sim = simulate({r["definition"].get("procedure")}, combined=[draft], only_combined=True)
    res = {"ok": True, **sim, "definition_hash": engine.definition_hash(r["definition"]), "at": dt.datetime.now(dt.timezone.utc).isoformat()}
    with db.tx() as conn:
        conn.execute("UPDATE plugin_combined_rules SET last_test=%s WHERE code=%s", (J({"dry_run": res}), code))
        audit.log(conn, "PLUGIN_COMBINED_DRY_RUN", "admin", actor_id=p.id, reason=code,
                  params_redacted={"checked": sim["checked"], "flagged": sim["flagged_count"], "unchecked": sim["unchecked"]})
    return res


def activate(p: Principal, code: str, note: str | None = None) -> dict:
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code, lock=True)
        errs = validate(r["definition"], _plugins(conn), for_activation=True, proc_fields=definition.proc_fields(conn))
        if errs:
            raise AppError("RULE_INVALID", "Quy tắc chưa hợp lệ: " + "; ".join(errs[:5]), 409)
        h = engine.definition_hash(r["definition"])
        dr = (r["last_test"] or {}).get("dry_run") or {}
        if not dr.get("ok") or dr.get("definition_hash") != h:
            raise AppError("DRY_RUN_REQUIRED", "Cần chạy thử trên đúng bản quy tắc này trước khi kích hoạt", 409)
        v = db.one(conn, "SELECT coalesce(max(version),0)+1 v FROM plugin_combined_rule_versions WHERE code=%s", (code,))["v"]
        conn.execute("""INSERT INTO plugin_combined_rule_versions(code,version,definition,definition_hash,activated_by,note)
                        VALUES (%s,%s,%s,%s,%s,%s)""", (code, v, J(r["definition"]), h, p.id, note))
        conn.execute("UPDATE plugin_combined_rules SET status='active', active_version=%s, updated_at=now() WHERE code=%s", (v, code))
        audit.log(conn, "PLUGIN_COMBINED_ACTIVATED", "admin", actor_id=p.id, reason=note or code,
                  params_redacted={"rule": code, "version": v, "hash": h, "dry_run_flagged": dr.get("flagged_count")})
    return get(p, code)


def disable(p: Principal, code: str, note: str | None = None) -> dict:
    _need(p)
    with db.tx() as conn:
        r = _row(conn, code, lock=True)
        if r["status"] != "active":
            raise AppError("INVALID_TRANSITION", "Quy tắc không ở trạng thái đang kích hoạt", 409)
        conn.execute("UPDATE plugin_combined_rules SET status='disabled', updated_at=now() WHERE code=%s", (code,))
        audit.log(conn, "PLUGIN_COMBINED_DISABLED", "admin", actor_id=p.id, reason=note or code,
                  params_redacted={"rule": code, "version": r["active_version"]})
    return get(p, code)


def rollback(p: Principal, code: str, version: int, note: str | None = None) -> dict:
    _need(p)
    with db.tx() as conn:
        _row(conn, code, lock=True)
        old = db.one(conn, "SELECT definition FROM plugin_combined_rule_versions WHERE code=%s AND version=%s", (code, version))
        if not old:
            raise AppError(NOT_FOUND, "Không có phiên bản này", 404)
        errs = validate(old["definition"], _plugins(conn), for_activation=True)
        if errs:
            raise AppError("RULE_INVALID", "Phiên bản này không còn chạy được: " + "; ".join(errs[:5]), 409)
        conn.execute("UPDATE plugin_combined_rules SET status='active', active_version=%s, updated_at=now() WHERE code=%s", (version, code))
        audit.log(conn, "PLUGIN_COMBINED_ROLLED_BACK", "admin", actor_id=p.id, reason=note or code,
                  params_redacted={"rule": code, "version": version})
    return get(p, code)


def dependents(conn, plugin_code: str) -> list[dict]:
    """Quy tắc kết hợp đang kích hoạt dùng dữ kiện của plugin này (cảnh báo trước khi tạm tắt plugin)."""
    return [{"code": c["code"], "name": c["name"]} for c in engine.active_combined(conn)
            if any(x.get("plugin") == plugin_code for x in c["definition"].get("conditions") or [])]
