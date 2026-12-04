"""Lỗi nghiệp vụ có mã (contract công cụ/API)."""
from __future__ import annotations


class AppError(Exception):
    def __init__(self, code: str, message: str, status: int = 400, **extra):
        super().__init__(message)
        self.code = code
        self.message = message
        self.status = status
        self.extra = extra

    def to_dict(self) -> dict:
        return {"error": {"code": self.code, "message": self.message, **self.extra}}


# Mã lỗi theo hợp đồng API (docs/architecture.md) + bổ sung.
MISSING_FIELDS = "MISSING_FIELDS"
NOT_AUTHORIZED = "NOT_AUTHORIZED"
NOT_FOUND = "NOT_FOUND"
STALE_VERSION = "STALE_VERSION"
STALE_VALIDATION = "STALE_VALIDATION"
POLICY_REVIEW_REQUIRED = "POLICY_REVIEW_REQUIRED"
CONFIRMATION_REQUIRED = "CONFIRMATION_REQUIRED"
BUSINESS_RULE_FAILED = "BUSINESS_RULE_FAILED"
TOOL_TIMEOUT = "TOOL_TIMEOUT"
INVALID_TRANSITION = "INVALID_TRANSITION"
IDEMPOTENCY_CONFLICT = "IDEMPOTENCY_CONFLICT"
SELF_APPROVAL_FORBIDDEN = "SELF_APPROVAL_FORBIDDEN"
LLM_UNAVAILABLE = "LLM_UNAVAILABLE"
