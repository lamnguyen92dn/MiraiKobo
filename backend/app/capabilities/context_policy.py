"""Chính sách ngữ cảnh hội thoại theo quyền HIỆN TẠI.

Lịch sử chat và tool result cũ KHÔNG phải bằng chứng quyền/dữ liệu hiện tại. Mỗi câu trả lời của trợ lý lưu
`provenance` (operation, permission cần, scope, resource IDs, revision). Khi dựng ngữ cảnh cho lượt mới:
- câu trả lời dựa trên operation mà người dùng không còn quyền → thay bằng ghi chú đã ẩn (không đưa nội dung cho mô hình);
- câu trả lời nghiệp vụ KIỂU CŨ (có gọi công cụ nhưng chưa có provenance) → loại khỏi ngữ cảnh (bảo thủ, buộc tái truy vấn);
- tin nhắn không gắn dữ liệu nghiệp vụ (provenance rỗng) giữ nguyên.
Lịch sử trong DB và nhật ký kiểm toán không bị xóa."""
from __future__ import annotations

WITHHELD = "[Nội dung trả lời trước đó đã được ẩn khỏi ngữ cảnh vì quyền truy cập đã thay đổi; hãy truy vấn lại nếu cần.]"
LEGACY = "[Câu trả lời cũ dựa trên dữ liệu nghiệp vụ không còn được dùng làm ngữ cảnh; hãy truy vấn lại dữ liệu hiện tại.]"


def filter_history(rows: list[dict], permissions: frozenset[str] | set[str]) -> tuple[list[dict], dict]:
    out, stats = [], {"withheld": 0, "legacy_dropped": 0, "kept": 0}
    for r in rows:
        if r["role"] != "assistant":
            out.append({"role": r["role"], "content": r["content"]})
            continue
        meta = r.get("meta") or {}
        prov = meta.get("provenance")
        if prov is None:
            if meta.get("trace"):   # thế hệ cũ: đã gọi công cụ nghiệp vụ, không có provenance → không tin
                stats["legacy_dropped"] += 1
                out.append({"role": "assistant", "content": LEGACY})
                continue
            out.append({"role": "assistant", "content": r["content"]})
            stats["kept"] += 1
            continue
        need = {p for e in prov for p in (e.get("permissions") or [])}
        if need <= set(permissions):
            out.append({"role": "assistant", "content": r["content"]})
            stats["kept"] += 1
        else:
            stats["withheld"] += 1
            out.append({"role": "assistant", "content": WITHHELD})
    return out, stats


def needs_rebuild(prev: dict | None, perms_now: frozenset[str] | set[str], catalog_revision: str) -> bool:
    """Runtime có trạng thái bền (Harness) phải dựng lại khi quyền bị THU HỒI hoặc catalog đổi."""
    if not prev:
        return False
    lost = set(prev.get("permissions") or []) - set(perms_now)
    return bool(lost) or prev.get("catalog_revision") != catalog_revision
