"""Chế độ hội thoại (điều kiện thực nghiệm) và ngữ nghĩa phía máy chủ của từng chế độ — một nơi duy nhất.

  A  : không có trợ lý (quy trình thủ công).
  B  : trợ lý chỉ đọc.
  C  : trợ lý đọc/kiểm tra/ghi nháp/mở biểu mẫu; bộ kiểm tra ràng buộc nghiệp vụ động BẬT và máy chủ CƯỠNG CHẾ hệ quả
       của mức sẵn sàng (bản nháp chưa ở mức mở được thì không mở/điền biểu mẫu).
  C0 : (chỉ eval_sandbox) như C nhưng TẮT kiểm tra động (requests._dynamic_gate); quy tắc dạng văn bản nối vào prompt
       (openai_runtime.system_prompt, tệp C0_RULES_FILE).
  CT : (chỉ eval_sandbox) "C tư vấn": kiểm tra động chạy đầy đủ như C, kết quả (mức sẵn sàng, thông điệp vi phạm, nguồn
       quy tắc) và prompt đưa cho mô hình y như C; máy chủ KHÔNG cưỡng chế hệ quả dựa trên mức sẵn sàng ở phía tác tử
       (advisory_gate). Dùng để tách tác dụng của THÔNG TIN từ bộ kiểm tra với tác dụng của CƯỠNG CHẾ.

Bất biến hệ thống giữ nguyên ở mọi chế độ: không tự gửi/duyệt/áp dụng (human_only), phân quyền theo đối tượng, schema/
contract, trạng thái hồ sơ cho phép sửa, kiểm tra lại toàn bộ khi người dùng bấm gửi."""
from __future__ import annotations

from . import config

MODES = {"A", "B", "C", "C0", "CT"}
SANDBOX_ONLY = {"C0", "CT"}


def policy_mode(mode: str) -> str:
    """Chế độ dùng cho chính sách công cụ/loại thao tác/exposure của catalog và cho ngữ cảnh mô hình nhìn thấy.
    CT dùng nguyên chính sách và ngữ cảnh của C (catalog không cần khai báo thêm chế độ)."""
    return "C" if mode == "CT" else mode


def advisory_gate(mode: str) -> bool:
    """True khi máy chủ chỉ TƯ VẤN theo mức sẵn sàng (không chặn mở/điền biểu mẫu). Chỉ CT trong eval_sandbox."""
    return mode == "CT" and config.settings.app_env == "eval_sandbox"
