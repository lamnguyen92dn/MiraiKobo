"""Cấu hình ứng dụng từ biến môi trường. Không chứa giá trị secret."""
from __future__ import annotations

import os
from dataclasses import dataclass, field
from urllib.parse import urlparse


def _env(name: str, default: str | None = None) -> str | None:
    v = os.environ.get(name)
    return v if v not in (None, "") else default


@dataclass(frozen=True)
class Settings:
    app_env: str = field(default_factory=lambda: _env("APP_ENV", "demo"))  # demo | test | eval_sandbox
    database_url: str = field(default_factory=lambda: _env(
        "DATABASE_URL", "postgresql://tthc:tthc_demo_only@127.0.0.1:55432/tthc"))
    timezone: str = "Asia/Ho_Chi_Minh"
    # Runtime tác tử: mock (NLU luật, không LLM) | openai (tool loop trực tiếp tới gateway) | harness
    agent_runtime: str = field(default_factory=lambda: _env("AGENT_RUNTIME", "mock"))
    llm_provider_id: str = field(default_factory=lambda: _env("LLM_PROVIDER_ID", "cpc-vllm"))
    llm_base_url: str = field(default_factory=lambda: _env("LLM_BASE_URL", "https://stag-llm-gateway.cpc.vn/v1"))
    llm_model: str = field(default_factory=lambda: _env("LLM_MODEL", "Qwen/Qwen3.8-27B-FP8"))
    # Chỉ các host nội bộ đã duyệt; không có fallback ra nhà cung cấp bên ngoài.
    llm_allowed_hosts: tuple[str, ...] = field(default_factory=lambda: tuple(
        h.strip() for h in (_env("LLM_ALLOWED_HOSTS", "stag-llm-gateway.cpc.vn") or "").split(",") if h.strip()))
    llm_api_key_env: str = "CPC_LLM_API_KEY"  # tên biến; giá trị chỉ đọc lúc gọi, không log
    llm_ca_bundle: str | None = field(default_factory=lambda: _env("CPC_LLM_CA_BUNDLE"))
    llm_timeout_s: float = field(default_factory=lambda: float(_env("LLM_TIMEOUT_S", "60")))
    llm_max_retries: int = field(default_factory=lambda: int(_env("LLM_MAX_RETRIES", "2")))
    llm_max_tokens: int = field(default_factory=lambda: int(_env("LLM_MAX_TOKENS", "1024")))
    # "0" (mặc định, tất định nhất) hoặc "gateway_default" (không gửi temperature, như Harness 0.1.5 qua SDK)
    llm_temperature: str = field(default_factory=lambda: _env("LLM_TEMPERATURE", "0"))
    agent_max_tool_steps: int = field(default_factory=lambda: int(_env("AGENT_MAX_TOOL_STEPS", "8")))
    session_ttl_hours: int = 12
    cookie_secure: bool = field(default_factory=lambda: _env("COOKIE_SECURE", "0") == "1")
    prompt_version: str = field(default_factory=lambda: _env("PROMPT_VERSION", "system_v6"))

    @property
    def is_sandbox(self) -> bool:
        return self.app_env in ("eval_sandbox", "test")

    def llm_route_ok(self) -> tuple[bool, str]:
        u = urlparse(self.llm_base_url)
        loopback = u.hostname in ("127.0.0.1", "localhost", "::1")
        if u.scheme != "https" and not (u.scheme == "http" and loopback):
            return False, "LLM_ROUTE_NOT_HTTPS"   # http chỉ được phép tới máy chủ suy luận cục bộ trên loopback
        if u.hostname not in self.llm_allowed_hosts:
            return False, "LLM_ROUTE_NOT_ALLOWED"
        return True, "OK"

    def config_id(self) -> str:
        temp = "gwdefault" if self.agent_runtime == "harness" else f"t={self.llm_temperature}"
        effort = _env("HARNESS_REASONING_EFFORT") if self.agent_runtime == "harness" else None
        return f"{self.agent_runtime}|{self.llm_provider_id}|{self.llm_model}|{self.prompt_version}|{temp}" + (f"|re={effort}" if effort else "")


settings = Settings()


def reload_settings() -> Settings:
    global settings
    settings = Settings()
    return settings
