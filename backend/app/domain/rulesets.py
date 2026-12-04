"""Nạp bộ quy tắc đang hiệu lực. Chỉ rule_set status=active và rule review_status approved_in_demo/approved
được dùng cho HÀNH ĐỘNG. Nguồn thật chưa xác minh hiệu lực không bao giờ tạo rule_set active."""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass

from .. import db

ACTIONABLE_REVIEW = ("approved_in_demo", "approved")


@dataclass
class RuleSet:
    id: str
    code: str
    version: int
    valid_from: dt.date | None
    valid_to: dt.date | None
    assumptions: str
    rules: dict[str, dict]

    def by_kind(self, kind: str, procedure: str | None = None) -> dict | None:
        for r in self.rules.values():
            if r["rule_kind"] == kind and (procedure is None or r["body"].get("procedure") in (None, procedure)):
                return r
        return None

    def covers(self, d0: dt.date, d1: dt.date) -> bool:
        return (self.valid_from is None or self.valid_from <= d0) and (self.valid_to is None or d1 <= self.valid_to)


def active_rule_sets(conn) -> list[RuleSet]:  # sắp xếp xác định
    out = []
    for rs in db.all_(conn, "SELECT * FROM rule_sets WHERE status='active' ORDER BY code, version DESC"):
        rows = db.all_(conn, "SELECT * FROM rules WHERE rule_set_id=%s AND review_status = ANY(%s)",
                       (rs["id"], list(ACTIONABLE_REVIEW)))
        out.append(RuleSet(rs["id"], rs["code"], rs["version"], rs["valid_from"], rs["valid_to"], rs["assumptions"],
                           {r["id"]: r for r in rows}))
    return out


def rule_sets_for_period(conn, d0: dt.date, d1: dt.date) -> list[RuleSet]:
    return [rs for rs in active_rule_sets(conn) if rs.covers(d0, d1)]


def rule_set_for_period(conn, d0: dt.date, d1: dt.date) -> RuleSet | None:
    """Một bộ quy tắc duy nhất; nhiều bộ cùng bao phủ thì KHÔNG chọn tùy thứ tự query (POLICY-05) — dùng
    rule_sets_for_period để phát hiện xung đột."""
    found = rule_sets_for_period(conn, d0, d1)
    return found[0] if len(found) == 1 else None


def rule_set_by_id(conn, rs_id: str) -> RuleSet | None:
    """Nạp bộ quy tắc theo id (kể cả đã superseded) — dùng khi duyệt hồ sơ theo bộ quy tắc lúc gửi."""
    rs = db.one(conn, "SELECT * FROM rule_sets WHERE id=%s", (rs_id,))
    if rs is None:
        return None
    rows = db.all_(conn, "SELECT * FROM rules WHERE rule_set_id=%s AND review_status = ANY(%s)", (rs_id, list(ACTIONABLE_REVIEW)))
    return RuleSet(rs["id"], rs["code"], rs["version"], rs["valid_from"], rs["valid_to"], rs["assumptions"], {r["id"]: r for r in rows})


def missing_kinds(rs: RuleSet, kinds: list[tuple[str, str | None]]) -> list[str]:
    """POLICY-04: liệt kê rule_kind bắt buộc bị thiếu (không dereference None)."""
    return [k for k, proc in kinds if rs.by_kind(k, proc) is None]


def source_ref(rule: dict) -> dict:
    """Nguồn hiển thị cho người dùng: phân biệt giả định demo và điều khoản gốc."""
    s = rule["source"]
    ref = {"rule_id": rule["id"], "document_id": s.get("document_id"), "kind": "demo_assumption"
           if s.get("document_id") == "APP_CONFIG_DEMO" else "source"}
    if s.get("derived_from"):
        ref["derived_from"] = s["derived_from"]
    if s.get("note"):
        ref["note"] = s["note"]
    return ref
