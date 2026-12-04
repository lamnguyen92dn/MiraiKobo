"""Công cụ lịch: đếm ngày làm việc theo lịch của TỪNG nhân viên (40h/48h/ca kíp) và lịch lễ được duyệt.
Không mặc định thứ Bảy nghỉ cho mọi người; thiếu lịch/lịch lạ thì báo, không đoán (CAL-02..06).
Precedence (lịch hành chính, chính sách test/demo): HOLIDAY/COMPENSATORY > WORKING_SWAP (làm bù) > nghỉ hằng tuần."""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass, field

from .. import db

MAX_RANGE_DAYS = 366  # giới hạn KỸ THUẬT của ứng dụng (DATA-08), không phải giới hạn phép của công ty


@dataclass
class DayCount:
    schedule_type: str | None
    calendar_days: int = 0
    working_days: int = 0
    counted: list[str] = field(default_factory=list)
    excluded: list[dict] = field(default_factory=list)          # {date, reason}
    missing_calendar_years: list[int] = field(default_factory=list)
    missing_roster_dates: list[str] = field(default_factory=list)
    review_dates: list[dict] = field(default_factory=list)      # cần chuyên viên xác nhận
    unknown_schedule: bool = False

    @property
    def complete(self) -> bool:
        return (self.schedule_type is not None and not self.unknown_schedule and not self.missing_calendar_years
                and not self.missing_roster_dates and not self.review_dates)

    def to_dict(self) -> dict:
        d = {k: getattr(self, k) for k in ("schedule_type", "calendar_days", "working_days", "counted", "excluded",
                                            "missing_calendar_years", "missing_roster_dates", "review_dates", "unknown_schedule")}
        d["complete"] = self.complete
        return d


def _daterange(d0: dt.date, d1: dt.date):
    while d0 <= d1:
        yield d0
        d0 += dt.timedelta(days=1)


def count_days(conn, user_id: str, d0: dt.date, d1: dt.date, cal_rule: dict, holiday_rule: dict) -> DayCount:
    prof = db.one(conn, "SELECT schedule_type FROM employee_hr_profiles WHERE user_id=%s", (user_id,))
    res = DayCount(schedule_type=prof["schedule_type"] if prof else None)
    if prof is None or d1 < d0 or (d1 - d0).days > MAX_RANGE_DAYS:
        return res
    sched = prof["schedule_type"]
    sched_rule = cal_rule["body"].get(sched)
    if sched_rule is None:  # lịch không có trong quy tắc: không dùng lịch mặc định
        res.unknown_schedule = True
        return res
    allowed_status = holiday_rule["body"]["calendar_status_required"]
    exclude_kinds = set(holiday_rule["body"]["exclude_kinds"])
    years = list(range(d0.year, d1.year + 1))
    cals = {r["year"]: r for r in db.all_(conn, "SELECT * FROM holiday_calendars WHERE year = ANY(%s)", (years,))}
    for y in years:
        if y not in cals or cals[y]["status"] not in allowed_status:
            res.missing_calendar_years.append(y)
    approved_years = [y for y in years if y not in res.missing_calendar_years]
    hol = {r["day"]: r for r in db.all_(conn, "SELECT * FROM holidays WHERE day BETWEEN %s AND %s AND year = ANY(%s)",
                                         (d0, d1, approved_years))}
    roster = {}
    if sched == "SHIFT":
        roster = {r["work_date"]: r for r in db.all_(
            conn, "SELECT * FROM shift_rosters WHERE user_id=%s AND work_date BETWEEN %s AND %s", (user_id, d0, d1))}
    weekly_off = set(sched_rule.get("weekly_off", []))

    for d in _daterange(d0, d1):
        res.calendar_days += 1
        iso = d.isoformat()
        h = hol.get(d)
        if sched == "SHIFT":
            r = roster.get(d)
            if r is None:
                res.missing_roster_dates.append(iso)
                continue
            if r["kind"] == "OFF":
                res.excluded.append({"date": iso, "reason": "Ngày nghỉ theo lịch ca"})
                continue
            if h is not None and h["kind"] in exclude_kinds:
                # Ca làm việc trùng lễ: chế độ bố trí/nghỉ bù cần đơn vị xác nhận, không tự quyết (CAL-06).
                res.review_dates.append({"date": iso, "reason": f"Ca làm việc trùng {h['name']}"})
                continue
            res.working_days += 1
            res.counted.append(iso)
            continue
        if d.year in res.missing_calendar_years:
            continue  # không biết lễ năm đó: không đếm, đã báo thiếu lịch (CAL-05)
        if h is not None and h["kind"] in exclude_kinds:
            res.excluded.append({"date": iso, "reason": h["name"]})
            continue
        if h is not None and h["kind"] == "WORKING_SWAP":
            res.working_days += 1  # làm bù theo lịch đã duyệt: là ngày làm việc kể cả rơi vào ngày nghỉ hằng tuần (CAL-03)
            res.counted.append(iso)
            continue
        if d.weekday() in weekly_off:
            res.excluded.append({"date": iso, "reason": "Ngày nghỉ hằng tuần theo lịch " + sched})
            continue
        res.working_days += 1
        res.counted.append(iso)
    return res
