"""Tập con JSON Schema đủ cho contract của operation (không phụ thuộc thư viện ngoài):
type, enum, const, format(date, date-time), minimum/maximum, minLength/maxLength, pattern, required,
properties, additionalProperties, items, maxItems. `check_schema` từ chối từ khóa lạ để manifest không mang
nội dung thực thi (không có $ref ngoài, không có biểu thức)."""
from __future__ import annotations

import datetime as dt
import re

ALLOWED_KEYS = {"type", "title", "description", "enum", "const", "format", "minimum", "maximum", "minLength", "maxLength",
                "pattern", "required", "properties", "additionalProperties", "items", "maxItems", "default", "x-enum-labels",
                "x-depends-on", "examples", "x-dto"}
TYPES = {"string", "integer", "number", "boolean", "object", "array", "null"}


class SchemaError(ValueError):
    pass


def check_schema(s, path: str = "$") -> None:
    if not isinstance(s, dict):
        raise SchemaError(f"{path}: schema phải là object")
    bad = set(s) - ALLOWED_KEYS
    if bad:
        raise SchemaError(f"{path}: từ khóa không hỗ trợ {sorted(bad)}")
    t = s.get("type")
    for x in ([t] if isinstance(t, str) else (t or [])):
        if x not in TYPES:
            raise SchemaError(f"{path}: type không hợp lệ {x}")
    if "pattern" in s:
        try:
            re.compile(s["pattern"])
        except re.error as e:
            raise SchemaError(f"{path}: pattern lỗi ({e})") from None
    if "enum" in s and not isinstance(s["enum"], list):
        raise SchemaError(f"{path}: enum phải là danh sách")
    for k, sub in (s.get("properties") or {}).items():
        check_schema(sub, f"{path}.{k}")
    if isinstance(s.get("additionalProperties"), dict):
        check_schema(s["additionalProperties"], f"{path}.*")
    if "items" in s:
        check_schema(s["items"], f"{path}[]")
    req = s.get("required") or []
    if not isinstance(req, list) or any(r not in (s.get("properties") or {}) for r in req):
        raise SchemaError(f"{path}: required tham chiếu trường không có")


def _type_ok(v, t: str) -> bool:
    return {"string": isinstance(v, str), "integer": isinstance(v, int) and not isinstance(v, bool),
            "number": isinstance(v, (int, float)) and not isinstance(v, bool), "boolean": isinstance(v, bool),
            "object": isinstance(v, dict), "array": isinstance(v, list), "null": v is None}[t]


def validate(v, s: dict, path: str = "") -> list[dict]:
    """Trả danh sách lỗi {field, reason, message}; rỗng = hợp lệ."""
    errs: list[dict] = []
    name = path or "arguments"
    t = s.get("type")
    if t is not None:
        ts = [t] if isinstance(t, str) else list(t)
        if not any(_type_ok(v, x) for x in ts):
            return [{"field": name, "reason": "TYPE", "message": f"{name} phải có kiểu {'/'.join(ts)}"}]
    if v is None:
        return errs
    if "const" in s and v != s["const"]:
        errs.append({"field": name, "reason": "CONST", "message": f"{name} phải bằng {s['const']}"})
    if "enum" in s and v not in s["enum"]:
        errs.append({"field": name, "reason": "ENUM", "message": f"{name} không thuộc danh mục cho phép"})
    if isinstance(v, str):
        if "maxLength" in s and len(v) > s["maxLength"]:
            errs.append({"field": name, "reason": "TOO_LONG", "message": f"{name} dài quá {s['maxLength']}"})
        if "minLength" in s and len(v) < s["minLength"]:
            errs.append({"field": name, "reason": "TOO_SHORT", "message": f"{name} ngắn hơn {s['minLength']}"})
        if "pattern" in s and not re.search(s["pattern"], v):
            errs.append({"field": name, "reason": "PATTERN", "message": f"{name} sai định dạng"})
        fmt = s.get("format")
        try:
            if fmt == "date":
                if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", v):
                    raise ValueError
                dt.date.fromisoformat(v)
            elif fmt == "date-time":
                dt.datetime.fromisoformat(v)
        except ValueError:
            errs.append({"field": name, "reason": "FORMAT", "message": f"{name} không đúng định dạng {fmt}"})
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        if "minimum" in s and v < s["minimum"]:
            errs.append({"field": name, "reason": "MIN", "message": f"{name} nhỏ hơn {s['minimum']}"})
        if "maximum" in s and v > s["maximum"]:
            errs.append({"field": name, "reason": "MAX", "message": f"{name} lớn hơn {s['maximum']}"})
    if isinstance(v, dict):
        props = s.get("properties") or {}
        for r in s.get("required") or []:
            if r not in v or v[r] is None:
                errs.append({"field": f"{path}.{r}".lstrip("."), "reason": "REQUIRED", "message": f"Thiếu {r}"})
        for k, val in v.items():
            if k in props:
                errs += validate(val, props[k], f"{path}.{k}".lstrip("."))
            elif s.get("additionalProperties") is False:
                errs.append({"field": f"{path}.{k}".lstrip("."), "reason": "UNKNOWN_FIELD", "message": f"Trường {k} không thuộc contract"})
            elif isinstance(s.get("additionalProperties"), dict):
                errs += validate(val, s["additionalProperties"], f"{path}.{k}".lstrip("."))
    if isinstance(v, list):
        if "maxItems" in s and len(v) > s["maxItems"]:
            errs.append({"field": name, "reason": "TOO_MANY", "message": f"{name} quá {s['maxItems']} phần tử"})
        if "items" in s:
            for i, x in enumerate(v):
                errs += validate(x, s["items"], f"{path}[{i}]")
    return errs
