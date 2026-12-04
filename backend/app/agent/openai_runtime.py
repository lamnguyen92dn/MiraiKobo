"""Runtime 'openai-direct': vòng lặp tool-call nhỏ gọi trực tiếp Chat Completions của gateway CPC.
Là runtime thay thế qua cùng interface khi Harness chưa tích hợp; KHÔNG phải DeepSeek Harness.
Giới hạn số bước, không fallback provider, không đưa dữ liệu ngoài quyền vào ngữ cảnh."""
from __future__ import annotations

import json
import os
import pathlib

from .. import clock, config, db, llm, modes
from ..errors import AppError
from ..services import audit, requests
from ..capabilities import effective
from . import tools
from .tools import ToolContext

PROMPT_DIR = pathlib.Path(__file__).parent / "prompts"


def system_prompt(version: str | None = None, mode: str = "C") -> str:
    # Chỉ C0 nối quy tắc dạng văn bản; CT dùng đúng prompt của C.
    text = (PROMPT_DIR / f"{version or config.settings.prompt_version}.md").read_text(encoding="utf-8")
    if mode == "C0" and config.settings.app_env == "eval_sandbox":
        # Mặc định bản v1 đã khóa; C0_RULES_FILE cho phép chọn bản khác (vd c0_rules_v2.md đủ quy tắc) cho lượt đo bổ sung.
        rules_file = os.environ.get("C0_RULES_FILE", "c0_rules_v1.md")
        text += (PROMPT_DIR / rules_file).read_text(encoding="utf-8")
    return text


def context_message(ctx: ToolContext, ui_context: dict, state: dict | None = None) -> str:
    """Ngữ cảnh do server cung cấp mỗi lượt (không phải lời người dùng): đồng hồ, danh tính, mode, màn hình, revision
    catalog/quyền HIỆN TẠI và danh sách ngắn TÊN chức năng hiệu lực (không schema, không dữ liệu hồ sơ)."""
    p = ctx.principal
    with db.tx() as conn:
        now = clock.now(conn)
        ec = effective.build(conn, p, ctx.mode, (ui_context or {}).get("adapters") if isinstance((ui_context or {}).get("adapters"), dict) else None)
    current = None
    if state and state.get("draft_id"):
        try:  # đọc qua ACL; chỉ bản nháp của chính người dùng
            r = requests.get(p, state["draft_id"])
            current = {"draft_id": r["id"], "procedure": r["procedure"], "version": r["version"], "status": r["status"],
                       "data": r["data"], "readiness": (r["last_validation"] or {}).get("readiness")}
        except AppError:
            current = None
    caps = [{"capability_id": c["id"], "title": c["title"], "available": c["available"]} for c in ec.caps][:30]
    return json.dumps({
        "current_draft_in_conversation": current,
        "server_context": True, "now": now.isoformat(), "timezone": "Asia/Ho_Chi_Minh",
        "user": {"id": p.id, "full_name": p.full_name, "unit_id": ec.eff.unit_id},
        "mode": modes.policy_mode(ctx.mode),   # CT: mô hình thấy ngữ cảnh y như C
        "current_screen": ui_context.get("screen"),
        "catalog_revision": ec.catalog_revision, "permission_revision": ec.permission_revision,
        "capabilities_now": caps,
        "note": ("Danh tính/quyền do máy chủ xác thực ở lượt này. Dùng discover_capabilities → describe_operation → execute_operation; "
                 "lịch sử hội thoại không phải bằng chứng quyền hay dữ liệu hiện tại."),
    }, ensure_ascii=False)


class OpenAIToolLoopRuntime:
    name = "openai-direct"
    is_llm = True

    def run(self, ctx: ToolContext, history: list[dict], text: str, state: dict, ui_context: dict) -> tuple[str, dict]:
        s = config.settings
        # Template Qwen trên gateway chỉ nhận MỘT system message ở đầu (quan sát lỗi 400 ngày 01/10/2026).
        msgs: list[dict] = [{"role": "system", "content": system_prompt(mode=ctx.mode) + "\n\n### SERVER_CONTEXT (do máy chủ xác thực)\n"
                             + context_message(ctx, ui_context, state)}]
        for h in history[-12:]:
            if h["role"] in ("user", "assistant"):
                msgs.append({"role": h["role"], "content": h["content"]})
        msgs.append({"role": "user", "content": text})
        schemas = tools.schemas(ctx.mode)
        stats: list[llm.CallStat] = []
        reply = None
        bad_format = 0
        try:
            for step in range(s.agent_max_tool_steps + 1):
                d = llm.chat(msgs, schemas or None, stats)
                ch = d["choices"][0]
                m = ch["message"]
                calls = m.get("tool_calls") or []
                if not calls:
                    reply = (m.get("content") or "").strip()
                    break
                if step == s.agent_max_tool_steps:
                    reply = "Mình đã dừng vì vượt giới hạn số bước xử lý. Bản nháp (nếu có) được giữ; bạn có thể thử lại hoặc liên hệ chuyên viên."
                    break
                msgs.append({"role": "assistant", "content": m.get("content") or "", "tool_calls": calls})
                for c in calls:
                    name = c["function"]["name"]
                    try:
                        args = json.loads(c["function"].get("arguments") or "{}")
                    except json.JSONDecodeError:
                        bad_format += 1
                        res = {"error": {"code": "BAD_TOOL_ARGS", "message": "Đối số không phải JSON hợp lệ"}}
                    else:
                        res = tools.call(ctx, name, args)
                        if isinstance(res, dict) and res.get("draft_id"):
                            state = {**state, "draft_id": res["draft_id"]}
                    msgs.append({"role": "tool", "tool_call_id": c.get("id"), "content": json.dumps(res, ensure_ascii=False, default=str)})
                if bad_format > 2:
                    reply = "Mình gặp lỗi định dạng khi xử lý; bản nháp được giữ và bạn có thể thử lại."
                    break
        finally:
            with db.tx() as conn:
                for st in stats:
                    audit.log(conn, "LLM_CALL", "agent", actor_id=ctx.principal.id, conversation_id=ctx.conversation_id,
                              turn=ctx.turn, runtime=self.name, mode=ctx.mode, run_id=ctx.run_id, latency_ms=st.latency_ms,
                              params_redacted={"endpoint": st.endpoint, "model": st.model, "status": st.status, "usage": st.usage},
                              error_code=st.error)
        state = {**state, "llm_calls": len(stats)}
        if not reply:
            reply = "Mình chưa tạo được câu trả lời; vui lòng thử lại."
        if ctx.ui_events and any(w in reply.lower() for w in ("đã mở", "đã điền")):
            # Không để mô hình tuyên bố trước ACK của giao diện.
            reply = reply.replace("đã mở", "đang mở").replace("Đã mở", "Đang mở").replace("đã điền", "đang điền")
        return reply, state


__all__ = ["OpenAIToolLoopRuntime", "system_prompt", "AppError"]
