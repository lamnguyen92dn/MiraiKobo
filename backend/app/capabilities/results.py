"""Helper dựng kết quả theo hợp đồng chung (dùng bởi handler của module, không phải agent)."""
from __future__ import annotations

from ..domain import procedures

STATUS_LABEL = {"DRAFT": "Bản nháp", "VALIDATED": "Đã kiểm tra", "SUBMITTED": "Đã gửi", "UNDER_REVIEW": "Chờ duyệt",
                "RETURNED": "Trả lại bổ sung", "APPROVED": "Đã duyệt", "REJECTED": "Từ chối", "CANCELLED": "Đã hủy",
                "APPLIED_SIMULATED": "Đã áp dụng"}


def request_item(r: dict, *, with_owner: bool = False) -> dict:
    """Chỉ trường cần thiết cho mô hình/UI (không đưa toàn bộ nội dung hồ sơ)."""
    d = r.get("data") or {}
    try:
        plabel = procedures.get(r["procedure"]).label
    except Exception:  # noqa: BLE001
        plabel = r["procedure"]
    summary = None
    if d.get("start_date") or d.get("end_date"):
        summary = f"{d.get('start_date') or '?'} → {d.get('end_date') or '?'}"
    elif d.get("system_id"):
        sid = str(d.get("system_id") or "").removesuffix("-DEMO")   # mã hiển thị: bỏ hậu tố kỹ thuật của mã định danh
        summary = f"{d.get('action') or ''} {sid}/{d.get('role_id') or d.get('from_role_id') or ''}".strip()
    item = {"id": r["id"], "code": r.get("code"), "procedure": r["procedure"], "procedure_label": plabel, "status": r["status"],
            "status_label": STATUS_LABEL.get(r["status"], r["status"]), "summary": summary,
            "submitted_at": r["submitted_at"].isoformat() if r.get("submitted_at") else None,
            "route_step": r.get("route_step"), "version": r.get("version")}
    if with_owner:
        item["owner_name"] = r.get("owner_name")
    return item


def list_result(page: dict, *, source: str, filters: dict, with_owner: bool = False, freshness: str = "LIVE") -> dict:
    items = [request_item(r, with_owner=with_owner) for r in page["items"]]
    return {"data": {"items": items},
            "meta": {"scope": {"key": page["scope"], "label": page["scope_label"]}, "filters": filters, "source": source,
                     "observed_at": page["observed_at"], "total": page["total"], "total_is_exact": True,
                     "returned_count": len(items), "has_more": page["has_more"], "next_cursor": page["next_cursor"],
                     "complete": True, "freshness": freshness,
                     "complete_meaning": "Trang yêu cầu và tổng số đã đọc thành công từ nguồn; has_more cho biết còn trang."}}


def validation_summary(req: dict) -> dict:
    v = req.get("last_validation") or {}
    c = v.get("computed") or {}
    return {
        "draft_id": req["id"], "draft_version": req["version"], "status": req["status"], "procedure": req.get("procedure"),
        "readiness": v.get("readiness"), "rule_set_id": v.get("rule_set_id"),
        "issues": [{"code": i["code"], "level": i["level"], "message": i["message"], "field": i.get("field"),
                    "sources": i.get("sources")} for i in v.get("issues", [])],
        "computed": {k: c.get(k) for k in ("working_days", "calendar_days", "balance_available", "balance_after",
                                            "entitlement_days", "personal_event_label", "approver_name", "schedule_type",
                                            "system_name", "role_name", "sensitivity", "route", "business_date", "timezone",
                                            "temporal_classification", "validation_phase", "allocation_by_source") if c.get(k) is not None},
        "missing_for_submit": v.get("missing_for_submit"), "missing_info": v.get("missing_info"),
        "clarification": v.get("clarification"),
    }
