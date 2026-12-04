"""Module "policy" — tra cứu quy định (RAG). Dùng để tìm đoạn quy định, KHÔNG làm nguồn số hồ sơ/số dư/trạng thái."""
from __future__ import annotations

from ...services import policy
from ..bindings import ExecContext, bind

M = "policy"


@bind(M, "policy", "search", "read")
def search(ectx: ExecContext, a: dict) -> dict:
    r = policy.search(ectx.principal, str(a.get("query") or ""), k=int(a.get("k") or 5))
    r.pop("_stats", None)
    return {"data": r, "meta": {"source": "policy.search (đoạn quy định đã nạp)", "freshness": "INDEXED",
                                "scope": {"key": "AUTHORIZED_SOURCES", "label": "Nguồn quy định bạn được xem"},
                                "note": "Kết quả là dữ liệu tham khảo; usable_for_action=false không dùng làm căn cứ hành động."}}


DECLARATION = {
    "manifest_schema_version": "1.0", "module_id": M, "module_version": "1.0.0", "lifecycle": "active", "title": "Tra cứu quy định",
    "permissions": [{"key": "policy.search", "description": "Tra cứu đoạn quy định nội bộ theo mức truy cập"}],
    "capabilities": [
        {"id": "policy.lookup", "title": "Tra cứu quy định, nội quy",
         "description": "Tìm đoạn quy định (nội quy lao động, nghỉ phép, thời giờ làm việc, quy định của ứng dụng) kèm nguồn và trạng thái hiệu lực.",
         "intent_examples": ["Quy định nghỉ phép năm được bao nhiêu ngày?", "Nghỉ việc riêng khi kết hôn được mấy ngày?", "Nội quy nói gì về thời giờ làm việc?"],
         "keywords": ["quy định", "nội quy", "điều khoản", "được bao nhiêu ngày", "căn cứ", "văn bản"],
         "synonyms": ["luật", "chính sách", "quy chế"], "operation_ids": ["policy.search"], "permission_keys": ["policy.search"]},
    ],
    "operations": [
        {"id": "policy.search", "contract_version": "1.0.0", "kind": "read", "title": "Tìm đoạn quy định",
         "description": "Tìm kiếm lai (từ khóa + vector nếu có) trên đoạn quy định được phép; trả đoạn, nguồn, hiệu lực.",
         "input_schema": {"type": "object", "properties": {"query": {"type": "string", "minLength": 2, "maxLength": 500},
                                                           "k": {"type": "integer", "minimum": 1, "maximum": 10, "default": 5}},
                          "required": ["query"], "additionalProperties": False},
         "output": {"type": "object"}, "authorization": {"all_of": ["policy.search"], "scope_key": "AUTHORIZED_SOURCES"},
         "exposure": {"modes": ["B", "C", "C0"]}, "binding": {"adapter": "local_service", "service_id": "policy", "handler_key": "search"},
         "execution_policy": {"timeout_ms": 20000, "max_retries": 1}},
    ],
    "screens": [],
}
