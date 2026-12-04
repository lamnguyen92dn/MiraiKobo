"""Loại dữ liệu chuẩn do quản trị khai báo (trang Plugin → Loại dữ liệu chuẩn). Ứng dụng đưa ra chuẩn; plugin ánh xạ hệ thống
ngoài về chuẩn. Mỗi loại có: các trường (mã, tên, kiểu văn bản/ngày/liệt kê/danh sách, bắt buộc, giá trị chuẩn nếu liệt kê),
đúng một trường danh sách định danh nhân viên, trường mã bản ghi, trường tiêu đề, và kỳ (từ ngày → đến ngày) dùng để giao với
khoảng thời gian của hồ sơ. Loại đang được plugin dùng chỉ sửa được theo hướng THÊM (thêm trường không bắt buộc, thêm giá trị
liệt kê, sửa tên/mô tả, bỏ bắt buộc) để không làm hỏng ánh xạ và dữ liệu đã nhận."""
from __future__ import annotations

import re
from typing import Any

from .. import db
from ..db import J
from ..errors import AppError, NOT_FOUND
from ..services import audit
from ..services.auth import Principal
from . import definition, engine
from .service import _need

TYPES = {"string", "date", "enum", "list"}
FIELD_KEY = re.compile(r"^[a-z][a-z0-9_]{1,40}$")
MAX_FIELDS = 40


def validate(t: Any) -> list[str]:
    errs: list[str] = []
    if not isinstance(t, dict):
        return ["Loại dữ liệu phải là một đối tượng"]
    if not definition.CODE.match(str(t.get("code", ""))):
        errs.append("Mã loại dữ liệu chỉ gồm chữ thường không dấu, số, gạch dưới (3–34 ký tự), bắt đầu bằng chữ")
    if not str(t.get("name", "")).strip():
        errs.append("Thiếu tên loại dữ liệu")
    fields = t.get("fields")
    if not isinstance(fields, list) or not fields:
        return errs + ["Cần ít nhất một trường"]
    if len(fields) > MAX_FIELDS:
        errs.append(f"Tối đa {MAX_FIELDS} trường")
    seen: dict[str, dict] = {}
    for i, f in enumerate(fields, 1):
        if not isinstance(f, dict):
            errs.append(f"Trường {i} sai dạng")
            continue
        k, lb = str(f.get("key", "")), str(f.get("label", "")).strip()
        nm = f"'{lb or k or i}'"
        if not FIELD_KEY.match(k):
            errs.append(f"Trường {nm}: mã chỉ gồm chữ thường không dấu, số, gạch dưới (2–41 ký tự), bắt đầu bằng chữ")
        elif k in seen:
            errs.append(f"Trường {nm}: mã '{k}' bị trùng")
        if not lb:
            errs.append(f"Trường {i}: thiếu tên")
        if f.get("type") not in TYPES:
            errs.append(f"Trường {nm}: kiểu phải là văn bản, ngày, liệt kê hoặc danh sách")
        if f.get("type") == "enum":
            en = f.get("enum")
            if not isinstance(en, dict) or not en or not all(str(a).strip() and str(b).strip() for a, b in en.items()):
                errs.append(f"Trường {nm}: kiểu liệt kê cần ít nhất một giá trị chuẩn (mã và tên)")
        if f.get("identity") and f.get("type") != "list":
            errs.append(f"Trường {nm}: trường định danh nhân viên phải có kiểu danh sách")
        seen[k] = f
    ids = [k for k, f in seen.items() if f.get("identity")]
    if len(ids) != 1:
        errs.append("Cần đúng một trường danh sách định danh nhân viên (ví dụ Người tham gia, Người được giao)")
    elif not seen[ids[0]].get("required"):
        errs.append("Trường định danh nhân viên phải bắt buộc")
    for role, name in (("id_field", "mã bản ghi"), ("title_field", "tiêu đề")):
        k = t.get(role)
        if k not in seen or seen[k].get("type") != "string":
            errs.append(f"Trường {name} phải là một trường kiểu văn bản của loại này")
        elif role == "id_field" and not seen[k].get("required"):
            errs.append("Trường mã bản ghi phải bắt buộc (dùng để nhận diện bản ghi khi cập nhật, xóa qua webhook)")
    per = t.get("period") or {}
    for role, name in (("start", "Từ ngày"), ("end", "Đến ngày")):
        k = per.get(role)
        if k not in seen or seen[k].get("type") != "date":
            errs.append(f"Kỳ: '{name}' phải là một trường kiểu ngày")
    fb = per.get("start_fallback")
    if fb and (fb not in seen or seen[fb].get("type") != "date"):
        errs.append("Kỳ: trường thay thế khi thiếu ngày bắt đầu phải là trường kiểu ngày")
    return errs


def _users(conn, code: str) -> list[dict]:
    return db.all_(conn, "SELECT code, name, status FROM plugins WHERE data_type=%s ORDER BY code", (code,))


def _compat(old: dict, new: dict) -> list[str]:
    """Loại đang được dùng: chỉ cho thay đổi theo hướng thêm."""
    errs = []
    of, nf = {f["key"]: f for f in old["fields"]}, {f["key"]: f for f in new["fields"]}
    for k, f in of.items():
        g = nf.get(k)
        if g is None:
            errs.append(f"Không xóa được trường '{f['label']}' ({k}) khi loại đang được plugin dùng")
            continue
        if g.get("type") != f.get("type"):
            errs.append(f"Không đổi kiểu trường '{f['label']}' khi loại đang được plugin dùng")
        if bool(g.get("identity")) != bool(f.get("identity")):
            errs.append("Không đổi trường định danh nhân viên khi loại đang được plugin dùng")
        if g.get("required") and not f.get("required"):
            errs.append(f"Không chuyển trường '{f['label']}' thành bắt buộc khi loại đang được plugin dùng (plugin cũ có thể chưa ánh xạ)")
        if f.get("type") == "enum":
            gone = set(f.get("enum") or {}) - set(g.get("enum") or {})
            if gone:
                errs.append(f"Không bỏ giá trị liệt kê {', '.join(sorted(gone))} của '{f['label']}' khi loại đang được plugin dùng")
    for k, g in nf.items():
        if k not in of and g.get("required"):
            errs.append(f"Trường mới '{g['label']}' phải không bắt buộc khi loại đang được plugin dùng")
    if (old.get("id_field"), old.get("title_field"), old.get("period")) != (new.get("id_field"), new.get("title_field"), new.get("period")):
        errs.append("Không đổi trường mã bản ghi, tiêu đề hay kỳ khi loại đang được plugin dùng")
    return errs


def _clean(t: dict) -> dict:
    fields = []
    for f in t.get("fields") or []:
        g = {"key": str(f.get("key", "")).strip(), "label": str(f.get("label", "")).strip(), "type": f.get("type"),
             "required": bool(f.get("required"))}
        if f.get("identity"):
            g["identity"] = True
        if f.get("type") == "enum":
            g["enum"] = {str(a).strip(): str(b).strip() for a, b in (f.get("enum") or {}).items()}
        fields.append(g)
    per = {"start": (t.get("period") or {}).get("start"), "end": (t.get("period") or {}).get("end")}
    if (t.get("period") or {}).get("start_fallback"):
        per["start_fallback"] = t["period"]["start_fallback"]
    return {"code": str(t.get("code", "")).strip(), "name": str(t.get("name", "")).strip(),
            "description": str(t.get("description") or "").strip(), "fields": fields, "period": per,
            "id_field": t.get("id_field"), "title_field": t.get("title_field")}


def list_types(p: Principal) -> list[dict]:
    _need(p)
    with db.tx() as conn:
        rows = db.all_(conn, """SELECT t.code, t.name, t.description, t.fields, t.period, t.id_field, t.title_field, t.builtin, t.updated_at,
                                       (SELECT count(*) FROM plugins x WHERE x.data_type=t.code) AS plugin_count
                                FROM plugin_data_types t ORDER BY t.builtin DESC, t.name""")
    return rows


def get(p: Principal, code: str) -> dict:
    _need(p)
    with db.tx() as conn:
        t = db.one(conn, "SELECT * FROM plugin_data_types WHERE code=%s", (code,))
        if t is None:
            raise AppError(NOT_FOUND, "Không có loại dữ liệu này", 404)
        return {**t, "used_by": _users(conn, code)}


def save(p: Principal, body: dict) -> dict:
    _need(p)
    t = _clean(body if isinstance(body, dict) else {})
    errs = validate(t)
    if errs:
        raise AppError("VALIDATION_ERROR", "Loại dữ liệu chưa hợp lệ: " + "; ".join(errs[:6]), 422, errors=errs)
    with db.tx() as conn:
        old = db.one(conn, "SELECT * FROM plugin_data_types WHERE code=%s FOR UPDATE", (t["code"],))
        if old is not None:
            used = _users(conn, t["code"])
            if used:
                bad = _compat(old, t)
                if bad:
                    raise AppError("TYPE_IN_USE", "Loại dữ liệu đang được plugin dùng ("
                                   + ", ".join(u["name"] for u in used) + "): " + "; ".join(bad[:5]), 409, errors=bad)
            conn.execute("""UPDATE plugin_data_types SET name=%s, description=%s, fields=%s, period=%s, id_field=%s, title_field=%s,
                            updated_by=%s, updated_at=now() WHERE code=%s""",
                         (t["name"], t["description"], J(t["fields"]), J(t["period"]), t["id_field"], t["title_field"], p.id, t["code"]))
        else:
            conn.execute("""INSERT INTO plugin_data_types(code,name,description,fields,period,id_field,title_field,builtin,updated_by)
                            VALUES (%s,%s,%s,%s,%s,%s,%s,false,%s)""",
                         (t["code"], t["name"], t["description"], J(t["fields"]), J(t["period"]), t["id_field"], t["title_field"], p.id))
        audit.log(conn, "PLUGIN_TYPE_SAVED", "admin", actor_id=p.id, reason=t["code"],
                  params_redacted={"fields": len(t["fields"]), "new": old is None})
    engine.clear_cache()
    return get(p, t["code"])


def delete(p: Principal, code: str) -> dict:
    _need(p)
    with db.tx() as conn:
        t = db.one(conn, "SELECT builtin FROM plugin_data_types WHERE code=%s FOR UPDATE", (code,))
        if t is None:
            raise AppError(NOT_FOUND, "Không có loại dữ liệu này", 404)
        if t["builtin"]:
            raise AppError("TYPE_BUILTIN", "Loại dữ liệu có sẵn không xóa được", 409)
        used = _users(conn, code)
        if used:
            raise AppError("TYPE_IN_USE", "Loại dữ liệu đang được plugin dùng: " + ", ".join(u["name"] for u in used), 409)
        conn.execute("DELETE FROM plugin_data_types WHERE code=%s", (code,))
        audit.log(conn, "PLUGIN_TYPE_DELETED", "admin", actor_id=p.id, reason=code)
    return {"ok": True}
