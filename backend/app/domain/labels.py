"""Nhãn tiếng Việt của trường biểu mẫu (hiển thị cho người dùng)."""
FIELD_LABELS = {
    "leave_type": "loại nghỉ", "personal_event": "trường hợp nghỉ việc riêng", "start_date": "ngày bắt đầu",
    "end_date": "ngày kết thúc", "reason": "lý do", "handover_note": "bàn giao công việc",
    "action": "thao tác", "system_id": "hệ thống", "role_id": "nhóm quyền", "from_role_id": "quyền hiện tại",
    "beneficiary_id": "người hưởng quyền", "purpose": "mục đích", "valid_until": "thời hạn",
    "location_id": "địa điểm", "dept_approver_id": "lãnh đạo phòng duyệt", "company_approver_id": "lãnh đạo công ty duyệt",
    "note": "ghi chú", "treatment_type": "hình thức điều trị", "evidence_type": "giấy tờ chứng minh", "evidence_no": "số giấy tờ",
}


def label(f: str) -> str:
    return FIELD_LABELS.get(f, f)
