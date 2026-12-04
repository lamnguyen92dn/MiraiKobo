"""Cầu nối MCP cho Harness: xác thực token, giới hạn theo chế độ, chỉ thực thi trong lượt đang chạy."""
import json

from fastapi.testclient import TestClient

from app.agent import mcp_bridge
from app.agent.tools import ToolContext
from app.main import app
from app.services.auth import Principal

P = Principal("u_nv01", "nv.an", "Trần Văn An", "U-PTPM", ("employee",), 1, "sess")


def rpc(c, tok, method, params=None, mid=1):
    return c.post("/mcp", json={"jsonrpc": "2.0", "id": mid, "method": method, "params": params or {}},
                  headers={"Authorization": f"Bearer {tok}"} if tok else {})


def test_requires_token_and_lists_mode_tools():
    c = TestClient(app)
    assert rpc(c, None, "tools/list").status_code == 401
    assert rpc(c, "tt_sai", "tools/list").status_code == 401
    tok_c = mcp_bridge.issue_token("HT-1", "u_nv01", "C")
    tok_b = mcp_bridge.issue_token("HT-2", "u_nv01", "B")
    init = rpc(c, tok_c, "initialize", {"protocolVersion": "2025-06-18"}).json()["result"]
    assert init["protocolVersion"] == "2025-06-18" and init["serverInfo"]["name"] == "tthc"
    names_c = {t["name"] for t in rpc(c, tok_c, "tools/list").json()["result"]["tools"]}
    names_b = {t["name"] for t in rpc(c, tok_b, "tools/list").json()["result"]["tools"]}
    assert names_c == names_b == {"discover_capabilities", "describe_operation", "execute_operation"}   # ổn định, không theo module
    assert not names_c & {"submit_request", "approve_request", "run_shell"}
    tok_a = mcp_bridge.issue_token("HT-2A", "u_nv01", "A")
    assert rpc(c, tok_a, "tools/list").json()["result"]["tools"] == []   # chế độ A: baseline không công cụ


def test_call_only_inside_active_turn_and_bound_to_principal():
    c = TestClient(app)
    tok = mcp_bridge.issue_token("HT-3", "u_nv01", "C")
    call = {"name": "execute_operation", "arguments": {"operation_id": "profile.get_self", "contract_version": "1.0.0",
                                                       "descriptor_revision": "x", "arguments": {"user_id": "u_nv02"}}}
    r = rpc(c, tok, "tools/call", call).json()
    assert "NO_ACTIVE_TURN" in r["result"]["content"][0]["text"]
    ctx = ToolContext(P, "HT-3", "C", "deepseek-harness", 1)
    mcp_bridge.bind_turn(tok, ctx)
    try:
        d = json.loads(rpc(c, tok, "tools/call", {"name": "describe_operation", "arguments": {"operation_id": "profile.get_self"}}).json()
                       ["result"]["content"][0]["text"])["data"]
        call["arguments"].update(contract_version=d["contract_version"], descriptor_revision=d["descriptor_revision"])
        bad = json.loads(rpc(c, tok, "tools/call", call).json()["result"]["content"][0]["text"])
        call["arguments"]["arguments"] = {}
        r = rpc(c, tok, "tools/call", call).json()
    finally:
        mcp_bridge.bind_turn(tok, None)
    assert bad["error"]["code"] == "VALIDATION_ERROR"   # user_id do mô hình đưa không thuộc contract → bị chặn
    prof = json.loads(r["result"]["content"][0]["text"])["data"]
    assert prof["user_id"] == "u_nv01"                  # danh tính do máy chủ gắn
    assert ctx.trace and ctx.trace[-1]["operation_id"] == "profile.get_self"
    other = ToolContext(Principal("u_nv02", "nv.binh", "x", "U-PTPM", ("employee",), 1, "s2"), "HT-3", "C", "h", 1)
    for wrong in (other, ToolContext(P, "HT-3", "B", "h", 1), ToolContext(P, "HT-OTHER", "C", "h", 1)):   # user / mode / hội thoại khác
        try:
            mcp_bridge.bind_turn(tok, wrong)
            raise AssertionError("phải từ chối ToolContext không khớp")
        except PermissionError:
            pass
    try:
        mcp_bridge.bind_turn(tok, other)
        raise AssertionError("phải từ chối ToolContext khác người dùng")
    except PermissionError:
        pass
    mcp_bridge.revoke(tok)
    assert rpc(c, tok, "tools/list").status_code == 401


def test_rejects_non_loopback_client():
    c = TestClient(app, client=("10.0.0.5", 1234))
    tok = mcp_bridge.issue_token("HT-4", "u_nv01", "C")
    assert rpc(c, tok, "tools/list").status_code == 403
