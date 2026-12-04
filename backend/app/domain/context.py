"""Ngữ cảnh kiểm tra theo PHASE (đặc tả mục 3) và chính sách thời gian của ứng dụng demo.

Phase: NEW_SUBMISSION (nháp/đăng ký mới), RESUBMISSION (gửi lại sau trả bổ sung), APPROVAL (duyệt hồ sơ đã gửi),
APPLY (áp dụng quyền giả lập). Mỗi quyết định lấy MỘT decision_at từ đồng hồ backend (Asia/Ho_Chi_Minh).
Chính sách thời gian là GIẢ ĐỊNH ỨNG DỤNG DEMO (DEMO-LEAVE-TIME-001 / DEMO-ACCESS-TIME-001), không phải điều khoản
QĐ 6395; được đánh giá độc lập với việc tìm bộ quy tắc nội dung (TIME-08, POLICY-03)."""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass, field
from decimal import Decimal

from .. import clock

NEW_SUBMISSION, RESUBMISSION, APPROVAL, APPLY = "NEW_SUBMISSION", "RESUBMISSION", "APPROVAL", "APPLY"
INTAKE_PHASES = {NEW_SUBMISSION, RESUBMISSION}
TZ_NAME = "Asia/Ho_Chi_Minh"

# Mặc định khi bộ quy tắc đang hiệu lực chưa có rule thời gian (ví dụ snapshot v1 cũ): cùng giá trị với
# DEMO-LEAVE-TIME-001 trong APP_CONFIG_DEMO@v3 — để quy tắc tiếp nhận không phụ thuộc việc tìm thấy ruleset.
DEFAULT_LEAVE_TIME = {"id": "DEMO-LEAVE-TIME-001", "rule_kind": "submission_temporal", "review_status": "approved_in_demo",
                      "body": {"allow_retroactive": False, "min_advance_days": 0, "max_advance_days": None,
                               "max_range_days": 366, "day_unit": "calendar_day", "phases": [NEW_SUBMISSION, RESUBMISSION]},
                      "source": {"document_id": "APP_CONFIG_DEMO", "note": "Chính sách ứng dụng demo theo yêu cầu học viên (mặc định tích hợp)"}}
DEFAULT_ACCESS_TIME = {"id": "DEMO-ACCESS-TIME-001", "rule_kind": "access_temporal", "review_status": "approved_in_demo",
                       "body": {"valid_until_not_past": True, "valid_until_inclusive_end_of_day": True,
                                "max_days_inclusive": True, "actions": ["GRANT", "CHANGE"]},
                       "source": {"document_id": "APP_CONFIG_DEMO", "note": "Chính sách ứng dụng demo (mặc định tích hợp)"}}


@dataclass
class ValidationContext:
    phase: str
    decision_at: dt.datetime
    business_date: dt.date      # ngày nghiệp vụ tại thời điểm quyết định
    reference_date: dt.date     # mốc so sánh thời gian: hôm nay (tiếp nhận) hoặc ngày đã gửi (duyệt/áp dụng)
    request_id: str | None = None
    dynamic_gate: bool = True
    rule_set_id: str | None = None          # cố định bộ quy tắc khi duyệt (grandfather theo lúc gửi)
    own_reserved: Decimal = field(default_factory=lambda: Decimal(0))  # giữ chỗ của CHÍNH hồ sơ (APPROVAL)
    cycle: int | None = None                # chu kỳ gửi của hồ sơ (loại phân bổ của chính chu kỳ khi duyệt)

    def meta(self) -> dict:
        return {"business_date": self.business_date.isoformat(), "timezone": TZ_NAME, "validation_phase": self.phase,
                "decision_at": self.decision_at.isoformat(), "reference_date": self.reference_date.isoformat()}


def local_date(ts) -> dt.date | None:
    if ts is None:
        return None
    if isinstance(ts, str):
        ts = dt.datetime.fromisoformat(ts)
    return ts.astimezone(clock.TZ).date()


def make(conn, phase: str, *, request_id: str | None = None, dynamic_gate: bool = True,
         submitted_at=None, rule_set_id: str | None = None, own_reserved: Decimal | None = None,
         decision_at: dt.datetime | None = None, cycle: int | None = None) -> ValidationContext:
    now = decision_at or clock.now(conn)
    today = now.date()
    ref = today
    if phase in (APPROVAL, APPLY) and submitted_at is not None:
        ref = local_date(submitted_at) or today
    return ValidationContext(phase, now, today, ref, request_id, dynamic_gate, rule_set_id, own_reserved or Decimal(0), cycle)


def classify(d: dt.date | None, ref: dt.date) -> str | None:
    if d is None:
        return None
    return "PAST" if d < ref else "TODAY" if d == ref else "FUTURE"
