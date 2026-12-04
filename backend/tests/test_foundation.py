"""P0: máy trạng thái, bộ diễn giải quy tắc, xác thực/CSRF, cấu hình route LLM, registry công cụ."""
import pytest

from app import config
from app.agent import tools
from app.domain import rules_engine, states
from app.errors import AppError


def test_state_machine_blocks_illegal_transitions():
    states.check_transition("leave", "DRAFT", "VALIDATED")
    for frm, to in [("DRAFT", "SUBMITTED"), ("DRAFT", "APPROVED"), ("SUBMITTED", "APPROVED"), ("APPROVED", "DRAFT")]:
        with pytest.raises(AppError):
            states.check_transition("leave", frm, to)
    with pytest.raises(AppError):
        states.check_transition("leave", "APPROVED", "APPLIED_SIMULATED")
    states.check_transition("access", "APPROVED", "APPLIED_SIMULATED")


def test_rules_engine_bounded():
    cond = {"all": [{"field": "required_fields_complete", "op": "eq", "value": True},
                    {"field": "working_days", "op": "gte", "value": 3}]}
    assert rules_engine.evaluate(cond, {"required_fields_complete": True, "working_days": 3})
    assert not rules_engine.evaluate(cond, {"required_fields_complete": True, "working_days": 2})
    for bad in [{"field": "__import__('os')", "op": "eq", "value": 1}, {"field": "working_days", "op": "exec", "value": 1},
                {"all": []}, {"field": "working_days", "op": "eq"}]:
        with pytest.raises(rules_engine.RuleSchemaError):
            rules_engine.validate_condition(bad)


def test_login_csrf_and_identity_from_session(api):
    a = api("nv.an")
    assert a.get("/api/me").json()["user"]["id"] == "u_nv01"
    r = a.c.post("/api/requests", json={"procedure": "leave", "data": {}})  # thiếu CSRF
    assert r.status_code == 403
    assert a.c.post("/api/auth/login", json={"username": "nv.an", "password": "sai"}).status_code == 401


def test_llm_route_allowlist(monkeypatch):
    monkeypatch.setenv("LLM_BASE_URL", "https://api.openai.com/v1")
    s = config.reload_settings()
    assert s.llm_route_ok() == (False, "LLM_ROUTE_NOT_ALLOWED")
    monkeypatch.setenv("LLM_BASE_URL", "http://stag-llm-gateway.cpc.vn/v1")
    assert config.reload_settings().llm_route_ok() == (False, "LLM_ROUTE_NOT_HTTPS")
    monkeypatch.delenv("LLM_BASE_URL")
    assert config.reload_settings().llm_route_ok() == (True, "OK")


def test_llm_without_secret_is_unavailable_no_fallback(monkeypatch):
    from app import llm
    monkeypatch.delenv("CPC_LLM_API_KEY", raising=False)
    config.reload_settings()
    assert llm.status()["state"] == "pending_secret"
    with pytest.raises(AppError) as e:
        llm.chat([{"role": "user", "content": "x"}])
    assert e.value.code == "LLM_UNAVAILABLE"


def test_registry_has_only_business_tools():
    names = set(tools.REGISTRY)
    assert not names & tools.FORBIDDEN_NAMES
    # Bộ công cụ lõi ổn định: không có tool theo tên nghiệp vụ; loại thao tác theo mode do dispatcher quyết định.
    assert names == {"discover_capabilities", "describe_operation", "execute_operation"}
    assert tools.MODE_TOOLS["A"] == set()


def test_harness_runtime_without_secret_fails_closed(monkeypatch):
    """Harness thiếu secret → LLM_UNAVAILABLE, không chuyển runtime khác."""
    from app.agent import harness_runtime
    from app.agent.tools import ToolContext
    from app.services.auth import Principal
    monkeypatch.delenv("CPC_LLM_API_KEY", raising=False)
    config.reload_settings()
    p = Principal("u_nv01", "nv.an", "x", "U-PTPM", ("employee",), 1, "s")
    with pytest.raises(AppError) as e:
        harness_runtime.HarnessRuntime().run(ToolContext(p, "HT-X", "C", "deepseek-harness", 1), [], "x", {}, {})
    assert e.value.code == "LLM_UNAVAILABLE"
