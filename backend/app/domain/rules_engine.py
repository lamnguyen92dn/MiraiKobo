"""Bộ diễn giải điều kiện giới hạn: chỉ all/any/not và toán tử so sánh trên tập trường được phép.
Không eval, không thực thi mã do mô hình sinh. Fail-closed: thiếu dữ kiện hoặc sai kiểu → điều kiện KHÔNG đạt
(kể cả với ne/not_in và khi nằm trong `not`), không bao giờ làm một điều kiện an toàn "đạt nhờ thiếu dữ liệu"."""
from __future__ import annotations

from typing import Any

ALLOWED_FIELDS = {
    "required_fields_complete", "business_validation_passed", "approval_route_resolved",
    "working_days", "calendar_days", "leave_type", "sensitivity", "action",
}
NUMERIC_OPS = {"gt", "gte", "lt", "lte"}
OPS = {"eq", "ne", "gt", "gte", "lt", "lte", "in", "not_in"}
MAX_DEPTH = 6


class RuleSchemaError(ValueError):
    pass


class _Undetermined(Exception):
    """Thiếu dữ kiện hoặc sai kiểu toán hạng: kết quả không xác định → toàn điều kiện không đạt."""


def validate_condition(cond: Any, depth: int = 0, extra_fields: frozenset[str] = frozenset()) -> None:
    """extra_fields: dữ kiện do plugin đang kích hoạt khai báo (ràng buộc liên module), cộng thêm vào ALLOWED_FIELDS."""
    if depth > MAX_DEPTH:
        raise RuleSchemaError("Điều kiện lồng quá sâu")
    if not isinstance(cond, dict) or len(cond) == 0:
        raise RuleSchemaError("Điều kiện phải là object")
    if "all" in cond or "any" in cond:
        key = "all" if "all" in cond else "any"
        if set(cond) != {key} or not isinstance(cond[key], list) or not cond[key]:
            raise RuleSchemaError(f"'{key}' phải là danh sách khác rỗng")
        for c in cond[key]:
            validate_condition(c, depth + 1, extra_fields)
        return
    if "not" in cond:
        if set(cond) != {"not"}:
            raise RuleSchemaError("'not' chỉ chứa một điều kiện")
        validate_condition(cond["not"], depth + 1, extra_fields)
        return
    if set(cond) != {"field", "op", "value"}:
        raise RuleSchemaError("Điều kiện lá cần đúng field/op/value")
    if cond["field"] not in ALLOWED_FIELDS and cond["field"] not in extra_fields:
        raise RuleSchemaError(f"Trường không được phép: {cond['field']}")
    op, val = cond["op"], cond["value"]
    if op not in OPS:
        raise RuleSchemaError(f"Toán tử không được phép: {op}")
    if op in NUMERIC_OPS and (isinstance(val, bool) or not isinstance(val, (int, float))):
        raise RuleSchemaError(f"Toán tử {op} cần giá trị số")
    if op in ("in", "not_in") and not isinstance(val, list):
        raise RuleSchemaError(f"Toán tử {op} cần danh sách")


def evaluate(cond: dict, facts: dict, extra_fields: frozenset[str] = frozenset()) -> bool:
    validate_condition(cond, extra_fields=extra_fields)
    try:
        return _eval(cond, facts)
    except _Undetermined:
        return False


def _leaf(cond: dict, facts: dict) -> bool:
    op, want = cond["op"], cond["value"]
    if cond["field"] not in facts or facts[cond["field"]] is None:
        raise _Undetermined(cond["field"])
    got = facts[cond["field"]]
    if op in NUMERIC_OPS:
        if isinstance(got, bool) or not isinstance(got, (int, float)):
            raise _Undetermined(cond["field"])
        return {"gt": got > want, "gte": got >= want, "lt": got < want, "lte": got <= want}[op]
    if op in ("eq", "ne"):
        if type(got) is not type(want) and not (isinstance(got, (int, float)) and isinstance(want, (int, float))):
            raise _Undetermined(cond["field"])
        return (got == want) if op == "eq" else (got != want)
    return (got in want) if op == "in" else (got not in want)


def _eval(cond: dict, facts: dict) -> bool:
    if "all" in cond:
        return all(_eval(c, facts) for c in cond["all"])
    if "any" in cond:
        # any: một nhánh không xác định không làm cả nhóm sai nếu nhánh khác đạt chắc chắn
        undetermined = False
        for c in cond["any"]:
            try:
                if _eval(c, facts):
                    return True
            except _Undetermined:
                undetermined = True
        if undetermined:
            raise _Undetermined("any")
        return False
    if "not" in cond:
        return not _eval(cond["not"], facts)  # _Undetermined lan ra ngoài → không đạt
    return _leaf(cond, facts)
