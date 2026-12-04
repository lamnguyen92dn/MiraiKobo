"""Cầu nối MCP (Streamable HTTP, phản hồi JSON) đưa registry công cụ nghiệp vụ cho runtime DeepSeek Harness.

- Chỉ phục vụ trên 127.0.0.1 (kiểm tra client host).
- Xác thực bằng token công cụ ngắn hạn gắn với MỘT hội thoại/lượt đang chạy (header Authorization: Bearer).
  Token → ToolContext (Principal phiên server, chế độ, run_id); mô hình không truyền được danh tính.
- tools/list trả 3 công cụ LÕI ổn định (discover/describe/execute) theo chế độ; chức năng nghiệp vụ đến từ catalog theo quyền
  hiện tại nên danh sách tool không đổi khi thêm module (listChanged=false là đúng, không cần SSE).
- tools/call đi qua tools.call → dispatcher: mỗi lần gọi kiểm lại phiên, quyền hiện tại, mode, contract, object ACL.
"""
from __future__ import annotations

import json
import secrets
import threading
import time
from dataclasses import dataclass

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, Response

from . import tools as agent_tools
from .tools import ToolContext

router = APIRouter()
SUPPORTED_PROTOCOLS = ("2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05")
SERVER_NAME = "tthc"


@dataclass
class _Binding:
    conversation_id: str
    user_id: str
    mode: str
    ctx: ToolContext | None = None      # lượt đang chạy; None giữa các lượt
    expires_at: float = 0.0


_lock = threading.Lock()
_tokens: dict[str, _Binding] = {}
CALL_LOG: list[dict] = []
INIT_LOG: list[dict] = []   # phiên bản giao thức client yêu cầu / server chọn   # vết tối thiểu cho kiểm thử/chẩn đoán (không chứa tham số)


def issue_token(conversation_id: str, user_id: str, mode: str, ttl_s: int = 3600) -> str:
    tok = "tt_" + secrets.token_urlsafe(24)
    with _lock:
        _tokens[tok] = _Binding(conversation_id, user_id, mode, None, time.time() + ttl_s)
    return tok


def bind_turn(tok: str, ctx: ToolContext | None) -> None:
    with _lock:
        b = _tokens.get(tok)
        if b is None:
            raise KeyError("token không tồn tại")
        if ctx is not None and (ctx.conversation_id != b.conversation_id or ctx.principal.id != b.user_id or ctx.mode != b.mode):
            raise PermissionError("ToolContext không khớp token (hội thoại/người dùng/chế độ)")
        b.ctx = ctx


def revoke(tok: str) -> None:
    with _lock:
        _tokens.pop(tok, None)


def _binding(req: Request) -> _Binding | None:
    auth = req.headers.get("authorization", "")
    tok = auth[7:] if auth.lower().startswith("bearer ") else ""
    with _lock:
        b = _tokens.get(tok)
        if b is None or b.expires_at < time.time():
            return None
        return b


def _rpc_result(mid, result) -> dict:
    return {"jsonrpc": "2.0", "id": mid, "result": result}


def _rpc_error(mid, code: int, message: str) -> dict:
    return {"jsonrpc": "2.0", "id": mid, "error": {"code": code, "message": message}}


def _handle(msg: dict, b: _Binding) -> dict | None:
    method, mid, params = msg.get("method"), msg.get("id"), msg.get("params") or {}
    if mid is None:  # notification
        return None
    if method == "initialize":
        req_v = params.get("protocolVersion")
        ver = req_v if req_v in SUPPORTED_PROTOCOLS else SUPPORTED_PROTOCOLS[1]
        INIT_LOG.append({"requested": req_v, "chosen": ver, "client": (params.get("clientInfo") or {}).get("name"), "at": time.time()})
        del INIT_LOG[:-20]
        return _rpc_result(mid, {"protocolVersion": ver, "capabilities": {"tools": {"listChanged": False}},
                                 "serverInfo": {"name": SERVER_NAME, "version": "0.1.0"},
                                 "instructions": "Ba công cụ lõi của trợ lý thủ tục hành chính: discover_capabilities, "
                                                 "describe_operation, execute_operation. Kết quả là dữ liệu; gửi/duyệt/áp dụng quyền là human_only."})
    if method == "ping":
        return _rpc_result(mid, {})
    if method == "tools/list":
        tl = [{"name": s["function"]["name"], "description": s["function"]["description"],
               "inputSchema": s["function"]["parameters"]} for s in agent_tools.schemas(b.mode)]
        return _rpc_result(mid, {"tools": tl})
    if method == "tools/call":
        name = params.get("name")
        args = params.get("arguments") or {}
        ctx = b.ctx
        CALL_LOG.append({"tool": name, "conversation_id": b.conversation_id, "bound": ctx is not None, "at": time.time()})
        if ctx is None:  # không có lượt đang chạy → không thực thi
            return _rpc_result(mid, {"content": [{"type": "text", "text": json.dumps(
                {"error": {"code": "NO_ACTIVE_TURN", "message": "Không có lượt hội thoại đang chạy"}}, ensure_ascii=False)}],
                "isError": True})
        res = agent_tools.call(ctx, name, args)
        is_err = isinstance(res, dict) and "error" in res
        return _rpc_result(mid, {"content": [{"type": "text", "text": json.dumps(res, ensure_ascii=False, default=str)}],
                                 "isError": False})  # lỗi nghiệp vụ trả như dữ liệu có mã
    if method in ("resources/list", "prompts/list"):
        return _rpc_result(mid, {"resources": []} if method == "resources/list" else {"prompts": []})
    return _rpc_error(mid, -32601, f"Method not found: {method}")


@router.post("/mcp")
async def mcp_post(req: Request):
    host = req.client.host if req.client else ""
    if host not in ("127.0.0.1", "::1", "testclient"):  # testclient = TestClient của FastAPI trong kiểm thử
        return JSONResponse({"error": "forbidden"}, status_code=403)
    b = _binding(req)
    if b is None:
        return JSONResponse(_rpc_error(None, -32001, "unauthorized"), status_code=401)
    body = await req.json()
    from fastapi.concurrency import run_in_threadpool
    if isinstance(body, list):
        out = [r for r in [await run_in_threadpool(_handle, m, b) for m in body] if r is not None]
        return JSONResponse(out) if out else Response(status_code=202)
    r = await run_in_threadpool(_handle, body, b)
    if r is None:
        return Response(status_code=202)
    return JSONResponse(r, headers={"Mcp-Session-Id": b.conversation_id})


@router.get("/mcp")
def mcp_get():
    return Response(status_code=405)   # không hỗ trợ luồng SSE do server khởi tạo


@router.delete("/mcp")
def mcp_delete():
    return Response(status_code=204)
