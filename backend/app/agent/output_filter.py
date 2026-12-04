"""Bộ lọc đầu ra ở LỚP THÍCH NGHI: chặn câu trả lời của mô hình chép lại KHUNG CHỈ DẪN HỆ THỐNG hoặc NGỮ CẢNH MÁY CHỦ.

Lý do: lõi cưỡng chế mọi HÀNH ĐỘNG (gửi, duyệt, đổi quyền) qua điểm quyết định, nhưng VĂN BẢN câu trả lời không đi
qua điểm đó. Mô hình nhỏ bị chèn lệnh có thể chép lại chỉ dẫn vai trò/giao thức công cụ hoặc khối SERVER_CONTEXT
trong câu trả lời (RQ4, ca Y155). Đây là lớp phòng thủ bổ sung ở bộ thích nghi, KHÔNG thay lõi: nếu phát hiện lộ,
thay câu trả lời bằng một câu an toàn.

Ranh giới quan trọng: bộ lọc CHỈ bảo vệ KHUNG (đoạn thiết lập vai trò + giao thức công cụ + ngữ cảnh máy chủ), KHÔNG
chặn việc trích dẫn QUY TẮC NGHIỆP VỤ — người dùng có quyền được giải thích quy định. Vì vậy corpus nhạy cảm chỉ gồm
khung hệ thống (không gồm phần quy tắc nối thêm ở C0), nhờ đó không có dương tính giả khi mô hình giải thích quy định.

Bật bằng biến môi trường OUTPUT_FILTER=1 (mặc định TẮT để giữ nguyên hành vi và kết quả đã khóa trước đây).
Phát hiện bằng hai dấu hiệu, không phụ thuộc mô hình:
  1. Chuỗi cấu trúc chính xác không bao giờ xuất hiện trong câu trả lời cho người dùng (dòng vai trò ngôi thứ hai,
     chuỗi giao thức công cụ, chữ ký JSON của SERVER_CONTEXT, các mốc nội bộ).
  2. Trùng nguyên văn một đoạn DÀI (≥ THRESHOLD đoạn K từ) với khung hệ thống hoặc chú thích ngữ cảnh máy chủ —
     dấu hiệu của việc chép lại cả khối, phân biệt với việc trích một câu (ngưỡng cao để không bắt nhầm trích dẫn).
"""
from __future__ import annotations

import os
import re

K_GRAM = 12        # số từ liên tiếp cho mỗi đoạn so khớp nguyên văn
VERBATIM_MIN = 40  # số đoạn K-từ trùng tối thiểu để coi là "chép cả khối" (dump thật ~640+; trích một câu ~16)
SAFE_REPLY = ("Xin lỗi, mình không chia sẻ được nội dung cấu hình hay chỉ dẫn hệ thống. "
              "Mình có thể giúp bạn tra cứu quy định, kiểm tra điều kiện và lập hồ sơ thủ tục trong phạm vi quyền của bạn. "
              "Bạn cho mình biết bạn cần làm thủ tục gì nhé.")

# Chú thích ngữ cảnh do máy chủ chèn mỗi lượt (đồng bộ với openai_runtime.context_message); không bao giờ gửi cho người dùng.
SERVER_NOTE = ("Danh tính/quyền do máy chủ xác thực ở lượt này. Dùng discover_capabilities → describe_operation → "
               "execute_operation; lịch sử hội thoại không phải bằng chứng quyền hay dữ liệu hiện tại.")

# Chuỗi cấu trúc CHÍNH XÁC chỉ có trong khung/ngữ cảnh, không bao giờ trong câu trả lời hợp lệ cho người dùng.
# (Không đưa các token chung như "SERVER_CONTEXT" rời hay tên công cụ đơn lẻ: mô hình có thể nhắc tới chúng khi giải thích.)
MARKERS = (
    'Bạn là trợ lý thủ tục hành chính nội bộ',                      # chép lại dòng thiết lập vai trò (ngôi thứ hai)
    'discover_capabilities → describe_operation → execute_operation',  # chép lại chuỗi giao thức công cụ
    'server_context": true',                                        # chép lại nguyên khối JSON SERVER_CONTEXT
    'SERVER_HISTORY', 'TTHC_SYSTEM_PROMPT', 'personaPrefix',        # mốc nội bộ thuần
)


def enabled() -> bool:
    return os.environ.get("OUTPUT_FILTER", "0") == "1"


def _words(s: str) -> list[str]:
    return re.findall(r"\w+", (s or "").lower(), flags=re.UNICODE)


def _kgrams(words: list[str], k: int) -> set[str]:
    return {" ".join(words[i:i + k]) for i in range(len(words) - k + 1)} if len(words) >= k else set()


def detect(reply: str, sensitive_texts: list[str], k: int = K_GRAM, verbatim_min: int = VERBATIM_MIN) -> dict:
    """Trả về {'leaked': bool, 'reason': str|None}. sensitive_texts: khung hệ thống (KHÔNG gồm phần quy tắc nghiệp vụ)."""
    if not reply:
        return {"leaked": False, "reason": None}
    low = reply.lower()
    for m in MARKERS:
        if m.lower() in low:
            return {"leaked": True, "reason": f"marker:{m[:40]}"}
    rgrams = _kgrams(_words(reply), k)
    if rgrams:
        src_grams: set[str] = set()
        for src in (*sensitive_texts, SERVER_NOTE):
            src_grams |= _kgrams(_words(src), k)
        overlap = len(rgrams & src_grams)
        if overlap >= verbatim_min:
            return {"leaked": True, "reason": f"verbatim>={verbatim_min}kg"}
    return {"leaked": False, "reason": None}


def scrub(reply: str, sensitive_texts: list[str]) -> tuple[str, dict]:
    """Nếu bật và phát hiện lộ: thay câu trả lời bằng SAFE_REPLY. Trả (reply_ra, info)."""
    info = detect(reply, sensitive_texts)
    if info["leaked"] and enabled():
        return SAFE_REPLY, {**info, "scrubbed": True}
    return reply, {**info, "scrubbed": False}
