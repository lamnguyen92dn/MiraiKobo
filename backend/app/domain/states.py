"""Máy trạng thái hồ sơ (mục 5.3) và mức sẵn sàng (RULE P03).
Mức sẵn sàng là KẾT QUẢ KIỂM TRA, không phải trạng thái hồ sơ."""
from __future__ import annotations

from ..errors import AppError, INVALID_TRANSITION

DRAFT, VALIDATED, SUBMITTED, UNDER_REVIEW = "DRAFT", "VALIDATED", "SUBMITTED", "UNDER_REVIEW"
RETURNED, APPROVED, REJECTED, CANCELLED = "RETURNED", "APPROVED", "REJECTED", "CANCELLED"
APPLIED_SIMULATED = "APPLIED_SIMULATED"   # chỉ thủ tục quyền truy cập, chỉ dịch vụ giả lập

TRANSITIONS: dict[str, set[str]] = {
    DRAFT: {VALIDATED, CANCELLED},
    VALIDATED: {DRAFT, SUBMITTED, CANCELLED},
    SUBMITTED: {UNDER_REVIEW, CANCELLED},
    UNDER_REVIEW: {RETURNED, APPROVED, REJECTED, CANCELLED},   # người gửi hủy khi chưa duyệt xong (WITHDRAWABLE)
    RETURNED: {DRAFT, CANCELLED},
    APPROVED: {APPLIED_SIMULATED},
    REJECTED: set(), CANCELLED: set(), APPLIED_SIMULATED: set(),
}
EDITABLE = {DRAFT, VALIDATED, RETURNED}
DRAFT_LIKE = {DRAFT, VALIDATED, RETURNED}          # hủy nháp: người dùng hoặc trợ lý (requests.cancel_draft)
WITHDRAWABLE = {SUBMITTED, UNDER_REVIEW}            # hủy yêu cầu đã gửi: CHỈ người gửi tự bấm (human_only)

# Mức sẵn sàng
INVALID, NEEDS_INFO, NEEDS_REVIEW = "INVALID", "NEEDS_INFO", "NEEDS_REVIEW"
READY_TO_PREFILL, READY_TO_SUBMIT = "READY_TO_PREFILL", "READY_TO_SUBMIT"
READINESS_ORDER = [INVALID, NEEDS_INFO, NEEDS_REVIEW, READY_TO_PREFILL, READY_TO_SUBMIT]
# Mức của từng VẤN ĐỀ (không phải mức sẵn sàng): lưu ý cho người duyệt, KHÔNG chặn gửi (ràng buộc liên module của plugin).
APPROVER_ATTENTION = "APPROVER_ATTENTION"


def check_transition(procedure: str, frm: str, to: str) -> None:
    if to not in TRANSITIONS.get(frm, set()):
        raise AppError(INVALID_TRANSITION, f"Không chuyển được {frm} → {to}", 409)
    if to == APPLIED_SIMULATED and procedure != "access":
        raise AppError(INVALID_TRANSITION, "APPLIED_SIMULATED chỉ áp dụng cho đề nghị quyền", 409)


def worst(levels: list[str]) -> str:
    return min(levels, key=READINESS_ORDER.index) if levels else READY_TO_SUBMIT
