"""Ranh giới AgentRuntime: thay adapter (mock / openai-direct / harness) mà không đổi quy tắc nghiệp vụ.
Mọi runtime chỉ thao tác qua tools.call (registry + kiểm tra server)."""
from __future__ import annotations

from typing import Protocol

from .. import config
from .tools import ToolContext


class AgentRuntime(Protocol):
    name: str
    is_llm: bool

    def run(self, ctx: ToolContext, history: list[dict], text: str, state: dict, ui_context: dict) -> tuple[str, dict]:
        ...


def _source_status(doc_id: str) -> str:
    """Nhãn hiệu lực HIỆN TẠI của nguồn thật (đã/chưa xác minh) — không ghi cứng trong câu trả lời."""
    from .. import clock, db
    from ..services.source_verification import effectivity
    with db.tx() as conn:
        d = db.one(conn, "SELECT kind, valid_from, valid_to FROM policy_documents WHERE id=%s", (doc_id,))
        today = clock.today(conn)
    return effectivity(d, today)["label"].lower() if d else "chưa rõ hiệu lực"


def fmt_sources(sources: list[dict] | None) -> str:
    out = []
    status: dict[str, str] = {}
    for s in sources or []:
        d = s.get("derived_from")
        if d and d.get("document_id") == "EVNCPC-6395-2024":
            loc = f"Điều {d.get('article')}"
            if d.get("clause"):
                loc += f" khoản {d['clause']}"
            if d.get("point"):
                loc += f" điểm {d['point']}"
            st = status.setdefault(d["document_id"], _source_status(d["document_id"]))
            out.append(f"{loc} Nội quy kèm QĐ 6395 (trang PDF {d.get('pdf_page')}; nguồn {st})")
        elif d and d.get("short"):  # nguồn thật khác (ví dụ Luật BHXH 2024)
            loc = f"Điều {d.get('article')}" + (f" khoản {d['clause']}" if d.get("clause") else "") + (f" điểm {d['point']}" if d.get("point") else "")
            st = status.setdefault(d["document_id"], _source_status(d["document_id"]))
            out.append(f"{loc} {d['short']} (nguồn {st})")
    return "; ".join(dict.fromkeys(out))


def get_runtime(name: str | None = None) -> AgentRuntime:
    name = name or config.settings.agent_runtime
    if name == "mock":
        from .mock_runtime import MockRuleRuntime
        return MockRuleRuntime()
    if name == "openai":
        from .openai_runtime import OpenAIToolLoopRuntime
        return OpenAIToolLoopRuntime()
    if name == "harness":
        from .harness_runtime import HarnessRuntime
        return HarnessRuntime()
    raise ValueError(f"Runtime không hỗ trợ: {name}")
