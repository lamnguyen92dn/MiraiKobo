"""Nguồn phép theo bucket có hạn và phân bổ ngày nghỉ theo bucket (RUI-09..18).

Nguồn chuẩn cho KHẢ NĂNG SỬ DỤNG là `leave_buckets` + `leave_allocations`; `leave_ledger` giữ làm nhật ký tổng.
Còn lại của bucket = granted − USE − RESERVE + RELEASE. Một bucket chỉ dùng được cho NGÀY NGHỈ nằm trong
[valid_from, valid_until] và khi approval_status='approved' (DEMO-BUCKET-001: phép năm trước hết 31/03 theo ngày nghỉ,
không gia hạn, nguồn hết hạn sớm dùng trước). Hoàn (RELEASE) về bucket gốc không làm bucket đã hết hạn dùng lại được,
vì điều kiện dùng xét theo ngày của khoảng nghỉ mới."""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass, field
from decimal import Decimal

from .. import db

SOURCE_LABEL = {"CARRYOVER": "Phép năm trước chuyển sang", "CURRENT_YEAR": "Phép năm nay theo quy định",
                "ADVANCE_NEXT_YEAR": "Phép ứng của năm sau"}
DEFAULT_RANK = {"CARRYOVER": 1, "CURRENT_YEAR": 2, "ADVANCE_NEXT_YEAR": 3}


def buckets(conn, user_id: str, *, exclude_request: str | None = None, exclude_cycle: int | None = None,
            for_update: bool = False) -> list[dict]:
    """Bucket kèm số đã dùng/đang giữ (loại phần của CHÍNH hồ sơ ở chu kỳ đang xét nếu được chỉ định — BAL-07)."""
    rows = db.all_(conn, "SELECT * FROM leave_buckets WHERE user_id=%s ORDER BY valid_until, id" + (" FOR UPDATE" if for_update else ""),
                   (user_id,))
    for b in rows:
        agg = db.one(conn, """SELECT
              coalesce(sum(days) FILTER (WHERE op='USE'),0) used,
              coalesce(sum(days) FILTER (WHERE op='RESERVE'),0) - coalesce(sum(days) FILTER (WHERE op='RELEASE'),0) reserved
            FROM leave_allocations WHERE bucket_id=%s
              AND NOT (request_id IS NOT DISTINCT FROM %s AND cycle IS NOT DISTINCT FROM %s AND %s::text IS NOT NULL)""",
                         (b["id"], exclude_request, exclude_cycle, exclude_request))
        b["used"] = Decimal(agg["used"])
        b["reserved"] = Decimal(agg["reserved"])
        b["remaining"] = Decimal(b["granted_days"]) - b["used"] - b["reserved"]
    return rows


def _usable(b: dict, d: dt.date) -> bool:
    return b["approval_status"] == "approved" and b["valid_from"] <= d <= b["valid_until"] and b["remaining"] > 0


@dataclass
class Plan:
    allocations: list[dict] = field(default_factory=list)   # {date, bucket_id, source_type, days}
    shortfall_dates: list[str] = field(default_factory=list)
    available_for_range: Decimal = Decimal(0)
    expired_unusable: Decimal = Decimal(0)
    pending_not_usable: Decimal = Decimal(0)
    bucket_rows: list[dict] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.shortfall_dates

    def by_source(self) -> dict[str, float]:
        out: dict[str, float] = {}
        for a in self.allocations:
            out[a["source_type"]] = out.get(a["source_type"], 0) + float(a["days"])
        return out


def plan(conn, user_id: str, dates: list[str], policy: dict | None, *, exclude_request: str | None = None,
         exclude_cycle: int | None = None) -> Plan:
    """Phân bổ từng ngày làm việc vào bucket đủ điều kiện cho CHÍNH ngày đó (RUI-16), theo thứ tự chính sách (RUI-14)."""
    rank = (policy or {}).get("source_type_rank") or DEFAULT_RANK
    bs = buckets(conn, user_id, exclude_request=exclude_request, exclude_cycle=exclude_cycle)
    left = {b["id"]: b["remaining"] for b in bs}
    p = Plan(bucket_rows=bs)
    ds = sorted(dt.date.fromisoformat(x) for x in dates)
    if ds:
        d0, d1 = ds[0], ds[-1]
        for b in bs:
            if b["remaining"] <= 0:
                continue
            overlaps = b["valid_from"] <= d1 and b["valid_until"] >= d0
            if b["approval_status"] != "approved":
                p.pending_not_usable += b["remaining"] if overlaps else 0
            elif overlaps:
                p.available_for_range += b["remaining"]
            elif b["valid_until"] < d0 and b["valid_until"].year >= d0.year - 1:
                p.expired_unusable += b["remaining"]
    for d in ds:
        cands = [b for b in bs if b["approval_status"] == "approved" and b["valid_from"] <= d <= b["valid_until"] and left[b["id"]] > 0]
        cands.sort(key=lambda b: (b["valid_until"], rank.get(b["source_type"], 9), b["id"]))  # hết hạn sớm dùng trước
        if not cands:
            p.shortfall_dates.append(d.isoformat())
            continue
        b = cands[0]
        take = min(Decimal(1), left[b["id"]])
        if take < 1:  # phần lẻ: không ghép nửa ngày từ hai nguồn (đơn chỉ hỗ trợ cả ngày) — coi là thiếu
            p.shortfall_dates.append(d.isoformat())
            continue
        left[b["id"]] -= take
        p.allocations.append({"date": d.isoformat(), "bucket_id": b["id"], "source_type": b["source_type"], "days": take})
    return p


def summary(conn, user_id: str, year: int, as_of: dt.date) -> dict:
    """Tóm tắt nguồn phép cho năm XEM (RUI-08/10). Năm xem chỉ lọc hiển thị, không đổi đồng hồ nghiệp vụ."""
    bs = [b for b in buckets(conn, user_id) if b["valid_from"].year <= year <= b["valid_until"].year]
    items = []
    tot = {"granted": Decimal(0), "used": Decimal(0), "reserved": Decimal(0), "expired_unused": Decimal(0),
           "pending_not_usable": Decimal(0), "available_now": Decimal(0)}
    for b in bs:
        expired = b["valid_until"] < as_of
        not_yet = b["valid_from"] > as_of
        state = ("pending" if b["approval_status"] != "approved" else "expired" if expired else "not_yet_valid" if not_yet else "usable")
        rem = max(b["remaining"], Decimal(0))
        items.append({"bucket_id": b["id"], "source_type": b["source_type"], "label": SOURCE_LABEL[b["source_type"]],
                      "origin_year": b["origin_year"], "granted": float(b["granted_days"]), "used": float(b["used"]),
                      "reserved": float(b["reserved"]), "remaining": float(rem), "valid_from": b["valid_from"].isoformat(),
                      "valid_until": b["valid_until"].isoformat(), "approval_status": b["approval_status"], "state": state})
        if b["approval_status"] == "approved":
            tot["granted"] += Decimal(b["granted_days"])
            tot["used"] += b["used"]
            tot["reserved"] += b["reserved"]
            if state == "expired":
                tot["expired_unused"] += rem
            elif state == "usable":
                tot["available_now"] += rem
        else:
            tot["pending_not_usable"] += rem
    unmapped = db.all_(conn, """SELECT l.id, l.entry_type, l.days, coalesce(m.reason, 'chưa đối chiếu') reason FROM leave_ledger l
                                LEFT JOIN leave_ledger_mapping m ON m.ledger_id=l.id
                                WHERE l.user_id=%s AND l.leave_year=%s AND (m.status IS NULL OR m.status='unmapped')""", (user_id, year))
    return {"year": year, "as_of": as_of.isoformat(), "buckets": items, "totals": {k: float(v) for k, v in tot.items()},
            "unmapped_ledger_entries": [{**u, "days": float(u["days"])} for u in unmapped],
            "definitions": {
                "granted": "Tổng nguồn đã được công nhận (đã duyệt) có hiệu lực trong năm xem, kể cả nguồn đã hết hạn",
                "used": "Ngày đã duyệt (USE)", "reserved": "Ngày đang giữ chỗ của hồ sơ đã gửi chưa có kết quả",
                "expired_unused": "Phần chưa dùng của nguồn đã hết hạn tại ngày hiện tại — không dùng được",
                "available_now": "Còn khả dụng tại ngày hiện tại (nguồn còn hạn, đã duyệt, trừ đã dùng và đang giữ)",
                "note": "Khi kiểm tra đơn, số phép dùng được cho một khoảng nghỉ được tính theo từng ngày nghỉ."}}


def unmapped_count(conn, user_id: str, year: int) -> int:
    """Bút toán chưa gán được nguồn: 'unmapped' hoặc ghi thẳng vào sổ mà chưa qua đối chiếu (không có mapping)."""
    return db.one(conn, """SELECT count(*) n FROM leave_ledger l LEFT JOIN leave_ledger_mapping m ON m.ledger_id=l.id
                           WHERE l.user_id=%s AND l.leave_year=%s AND (m.status IS NULL OR m.status='unmapped')""", (user_id, year))["n"]


def write(conn, request_id: str, cycle: int, user_id: str, year: int, op: str, allocs: list[dict], note: str) -> None:
    """Ghi phân bổ theo bucket + một bút toán tổng trên sổ phép (nhật ký), đánh dấu 'native'."""
    if not allocs:
        return
    total = sum(Decimal(a["days"]) for a in allocs)
    sign = Decimal(1) if op == "RELEASE" else Decimal(-1)
    lid = conn.execute("""INSERT INTO leave_ledger(user_id,leave_year,entry_type,days,request_id,note,cycle)
                          VALUES (%s,%s,%s,%s,%s,%s,%s) RETURNING id""", (user_id, year, op, sign * total, request_id, note, cycle)).fetchone()["id"]
    conn.execute("INSERT INTO leave_ledger_mapping(ledger_id,status,reason) VALUES (%s,'native','ghi kèm phân bổ bucket')", (lid,))
    for a in allocs:
        conn.execute("""INSERT INTO leave_allocations(request_id,cycle,bucket_id,leave_date,days,op,ledger_id,note)
                        VALUES (%s,%s,%s,%s,%s,%s,%s,%s)""", (request_id, cycle, a["bucket_id"], a.get("date"), a["days"], op, lid, note))


def held(conn, request_id: str, cycle: int) -> list[dict]:
    """Phần còn giữ chỗ của hồ sơ ở chu kỳ, theo bucket và ngày (để hoàn đúng nguồn gốc — RUI-17)."""
    return db.all_(conn, """SELECT bucket_id, leave_date AS date,
                                   sum(CASE op WHEN 'RESERVE' THEN days WHEN 'RELEASE' THEN -days ELSE 0 END) AS days
                            FROM leave_allocations WHERE request_id=%s AND cycle=%s
                            GROUP BY bucket_id, leave_date HAVING sum(CASE op WHEN 'RESERVE' THEN days WHEN 'RELEASE' THEN -days ELSE 0 END) > 0
                            ORDER BY leave_date NULLS FIRST, bucket_id""", (request_id, cycle))
