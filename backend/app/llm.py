"""Client OpenAI-compatible cho gateway nội bộ CPC (chat, embeddings, rerank).
- Chỉ gọi host trong LLM_ALLOWED_HOSTS qua HTTPS; không có fallback nhà cung cấp ngoài.
- Không tắt xác minh TLS; CA bổ sung qua CPC_LLM_CA_BUNDLE.
- Key đọc từ biến môi trường tại thời điểm gọi; không log key, không log nội dung prompt."""
from __future__ import annotations

import os
import time
from dataclasses import dataclass

import httpx

from . import config
from .errors import AppError, LLM_UNAVAILABLE

EMBED_MODEL = os.environ.get("EMBED_MODEL", "BAAI/bge-m3")
RERANK_MODEL = os.environ.get("RERANK_MODEL", "BAAI/bge-reranker-v2-m3")


@dataclass
class CallStat:
    endpoint: str
    model: str
    status: int | None
    latency_ms: int
    usage: dict | None = None
    error: str | None = None


def status() -> dict:
    s = config.settings
    ok, why = s.llm_route_ok()
    has_key = bool(os.environ.get(s.llm_api_key_env))
    return {"provider": s.llm_provider_id, "base_url": s.llm_base_url, "model": s.llm_model, "route_ok": ok,
            "route_check": why, "secret_present": has_key, "ca_bundle": bool(s.llm_ca_bundle),
            "state": "configured" if ok and has_key else ("pending_secret" if ok else "route_blocked")}


def _client() -> httpx.Client:
    s = config.settings
    ok, why = s.llm_route_ok()
    if not ok:
        raise AppError(LLM_UNAVAILABLE, f"Route LLM không được phép ({why})", 503)
    key = os.environ.get(s.llm_api_key_env)
    if not key:
        raise AppError(LLM_UNAVAILABLE, "Chưa cấp secret CPC_LLM_API_KEY cho tiến trình", 503)
    verify: str | bool = s.llm_ca_bundle or True
    return httpx.Client(base_url=s.llm_base_url, headers={"Authorization": f"Bearer {key}"}, verify=verify,
                        timeout=httpx.Timeout(s.llm_timeout_s, connect=10), follow_redirects=False)


def _post(path: str, payload: dict, stats: list[CallStat] | None) -> dict:
    s = config.settings
    last: Exception | None = None
    for attempt in range(s.llm_max_retries + 1):
        t = time.monotonic()
        try:
            with _client() as c:
                r = c.post(path, json=payload)
            st = CallStat(path, payload.get("model", ""), r.status_code, int((time.monotonic() - t) * 1000))
            if r.status_code >= 500 or r.status_code == 429:
                st.error = f"HTTP {r.status_code}"
                if stats is not None:
                    stats.append(st)
                last = AppError(LLM_UNAVAILABLE, f"Gateway trả {r.status_code}", 503)
                time.sleep(min(2 ** attempt, 4))
                continue
            if r.status_code != 200:
                st.error = f"HTTP {r.status_code}"
                if stats is not None:
                    stats.append(st)
                raise AppError(LLM_UNAVAILABLE, f"Gateway trả {r.status_code}", 502, detail=r.text[:300])
            d = r.json()
            st.usage = d.get("usage")
            if stats is not None:
                stats.append(st)
            return d
        except httpx.TimeoutException as e:
            last = e
            if stats is not None:
                stats.append(CallStat(path, payload.get("model", ""), None, int((time.monotonic() - t) * 1000), error="timeout"))
        except httpx.HTTPError as e:
            last = e
            if stats is not None:
                stats.append(CallStat(path, payload.get("model", ""), None, int((time.monotonic() - t) * 1000), error=type(e).__name__))
            break  # lỗi TLS/kết nối: không thử lại vô hạn, không tắt xác minh
    if isinstance(last, AppError):
        raise last
    raise AppError(LLM_UNAVAILABLE, f"Không kết nối được gateway nội bộ ({type(last).__name__ if last else 'unknown'})", 503)


def chat(messages: list[dict], tools: list[dict] | None = None, stats: list[CallStat] | None = None,
         max_tokens: int | None = None, temperature: float | None = None) -> dict:
    s = config.settings
    payload = {"model": s.llm_model, "messages": messages, "max_tokens": max_tokens or s.llm_max_tokens}
    if temperature is None and s.llm_temperature != "gateway_default":
        temperature = float(s.llm_temperature)
    if temperature is not None:
        payload["temperature"] = temperature
    if tools:
        payload["tools"] = tools
        payload["tool_choice"] = "auto"
    return _post("/chat/completions", payload, stats)


def embed(texts: list[str], stats: list[CallStat] | None = None) -> list[list[float]]:
    d = _post("/embeddings", {"model": EMBED_MODEL, "input": texts}, stats)
    return [x["embedding"] for x in sorted(d["data"], key=lambda x: x["index"])]


def rerank(query: str, docs: list[str], stats: list[CallStat] | None = None) -> list[float]:
    d = _post("/rerank", {"model": RERANK_MODEL, "query": query, "documents": docs}, stats)
    scores = [0.0] * len(docs)
    for x in d.get("results", []):
        scores[x["index"]] = x.get("relevance_score", 0.0)
    return scores
