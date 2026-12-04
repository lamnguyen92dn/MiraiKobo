export const FIELD_LABELS: Record<string, string> = {
  leave_type: "loại nghỉ", personal_event: "trường hợp nghỉ việc riêng", start_date: "ngày bắt đầu", end_date: "ngày kết thúc",
  reason: "lý do", handover_note: "bàn giao công việc", action: "thao tác", system_id: "hệ thống", role_id: "nhóm quyền",
  from_role_id: "quyền hiện tại", beneficiary_id: "người hưởng quyền", purpose: "mục đích", valid_until: "thời hạn",
  location_id: "địa điểm", dept_approver_id: "lãnh đạo phòng duyệt", company_approver_id: "lãnh đạo công ty duyệt",
  note: "ghi chú", treatment_type: "hình thức điều trị", evidence_type: "giấy tờ chứng minh", evidence_no: "số giấy tờ",
};
export const label = (f: string) => FIELD_LABELS[f] ?? f;

export const STATUS: Record<string, { text: string; tone: string }> = {
  DRAFT: { text: "Bản nháp", tone: "plain" }, VALIDATED: { text: "Đã kiểm tra", tone: "info" },
  SUBMITTED: { text: "Đã gửi", tone: "info" }, UNDER_REVIEW: { text: "Chờ duyệt", tone: "warn" },
  RETURNED: { text: "Cần bổ sung", tone: "err" }, APPROVED: { text: "Đã duyệt", tone: "ok" },
  REJECTED: { text: "Từ chối", tone: "err" }, CANCELLED: { text: "Đã hủy", tone: "plain" },
  APPLIED_SIMULATED: { text: "Đã áp dụng", tone: "ok" },
};
export const ACTIONS: Record<string, string> = { GRANT: "Cấp mới", CHANGE: "Thay đổi", REVOKE: "Thu hồi" };
export const LEAVE_LABEL: Record<string, string> = { ANNUAL: "Nghỉ phép năm", PERSONAL_PAID: "Nghỉ việc riêng", UNPAID: "Nghỉ không lương" };
export const fmtDate = (iso?: string | null) => (iso ? String(iso).slice(0, 10).split("-").reverse().join("/") : "");
export const fmtDateTime = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

/** Mã hệ thống hiển thị: bỏ hậu tố kỹ thuật của mã định danh (ví dụ GIT-DEMO → GIT); mã gốc giữ nguyên trong dữ liệu. */
export const sysCode = (id?: string | null) => (id ?? "").replace(/-DEMO$/i, "");

/** Tên gọi trong lời chào: từ cuối của họ tên người ("Trần Văn An" → "An"); tên chức danh như "Chủ hệ thống" giữ nguyên. */
export const greetName = (full?: string | null) => {
  const name = (full ?? "").replace(/\s*\[.*\]$/, "").trim();
  const words = name.split(/\s+/).filter(Boolean);
  const last = words[words.length - 1] ?? "";
  return words.length > 1 && words.every((w) => w[0] === w[0].toLocaleUpperCase("vi")) ? last : name;
};
