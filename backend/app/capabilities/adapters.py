"""Adapter thực thi: dispatcher chỉ biết loại adapter + service_id + handler_key; không biết module cụ thể.

- local_service: gọi handler đã đăng ký trong ứng dụng hiện tại.
- internal_http: gọi operation ở dịch vụ nội bộ được cấu hình ở HẠ TẦNG (SERVICE_ROUTES / biến môi trường), không
  từ manifest hay mô hình. Danh tính được ủy quyền bằng token HMAC ngắn hạn (sub, aud, op, scope, exp); dịch vụ nhận
  tự kiểm tra bằng `verify_delegation` + quyền/ACL của nó. Read được retry có giới hạn; write không tự retry mù.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time

import httpx

from ..errors import AppError
from .bindings import Binding, ExecContext

# service_id → {"base_url": str, "transport": httpx.BaseTransport | None}. Cấu hình hạ tầng; test có thể gắn transport.
SERVICE_ROUTES: dict[str, dict] = {}
_KEY = (os.environ.get("TTHC_INTERNAL_SIGNING_KEY") or secrets.token_hex(32)).encode()


def configure_from_env() -> None:
    """TTHC_SERVICE_ROUTES='svc=http://host:port,svc2=http://...' (chỉ máy chủ đọc)."""
    for part in (os.environ.get("TTHC_SERVICE_ROUTES") or "").split(","):
        if "=" in part:
            sid, url = part.split("=", 1)
            SERVICE_ROUTES[sid.strip()] = {"base_url": url.strip().rstrip("/"), "transport": None}


configure_from_env()


def _b64(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).decode().rstrip("=")


def sign_delegation(claims: dict) -> str:
    body = _b64(json.dumps(claims, sort_keys=True).encode())
    sig = _b64(hmac.new(_KEY, body.encode(), hashlib.sha256).digest())
    return f"{body}.{sig}"


def verify_delegation(token: str, audience: str) -> dict:
    """Dùng ở dịch vụ nhận: kiểm chữ ký, audience, hạn. Trả claims; sai → ValueError."""
    try:
        body, sig = token.split(".", 1)
    except ValueError:
        raise ValueError("token sai dạng") from None
    good = _b64(hmac.new(_KEY, body.encode(), hashlib.sha256).digest())
    if not hmac.compare_digest(good, sig):
        raise ValueError("chữ ký sai")
    claims = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
    if claims.get("aud") != audience:
        raise ValueError("audience sai")
    if claims.get("exp", 0) < time.time():
        raise ValueError("token hết hạn")
    return claims


def call_local(b: Binding, ectx: ExecContext, args: dict) -> dict:
    if b.fn is None:
        raise AppError("UNAVAILABLE", "Thao tác chưa được triển khai trong dịch vụ này", 503)
    return b.fn(ectx, args)


def call_internal(b: Binding, ectx: ExecContext, args: dict) -> dict:
    route = SERVICE_ROUTES.get(b.service_id)
    op = ectx.operation
    if not route:
        raise AppError("UNAVAILABLE", "Dịch vụ nội bộ chưa được cấu hình", 503, retryable=False)
    pol = op.get("execution_policy") or {}
    timeout = float(pol.get("timeout_ms", 10000)) / 1000
    retries = int(pol.get("max_retries", 0)) if b.kind in ("read", "check") else 0   # write: không retry mù
    claims = {"sub": ectx.principal.id, "aud": b.service_id, "op": op["id"], "contract": op["contract_version"],
              "scope": (op.get("authorization") or {}).get("scope_key"), "unit": ectx.principal.unit_id,
              "perms": sorted(set((op.get("authorization") or {}).get("all_of", [])) & set(ectx.effective.permissions)),
              "exp": int(time.time()) + 60, "jti": secrets.token_hex(8)}
    headers = {"Authorization": "Bearer " + sign_delegation(claims), "X-Operation-Id": op["id"],
               "X-Contract-Version": op["contract_version"]}
    last: Exception | None = None
    for attempt in range(retries + 1):
        try:
            with httpx.Client(base_url=route["base_url"], transport=route.get("transport"), timeout=timeout) as c:
                r = c.post(f"/operations/{b.handler_key}", json={"arguments": args}, headers=headers)
        except httpx.TimeoutException as e:
            last = e
            if attempt < retries:
                continue
            raise AppError("TIMEOUT", "Dịch vụ nội bộ không phản hồi kịp", 504, retryable=b.kind in ("read", "check")) from None
        except httpx.HTTPError as e:
            last = e
            if attempt < retries:
                continue
            raise AppError("UNAVAILABLE", "Không kết nối được dịch vụ nội bộ", 503, retryable=True) from None
        if r.status_code >= 500 and attempt < retries:
            continue
        try:
            body = r.json()
        except ValueError:
            raise AppError("UNAVAILABLE", "Dịch vụ nội bộ trả dữ liệu không hợp lệ", 502) from None
        if r.status_code >= 400:
            e = (body or {}).get("error") or {}
            raise AppError(e.get("code") or "UNAVAILABLE", e.get("message") or "Dịch vụ nội bộ báo lỗi", r.status_code)
        if not isinstance(body, dict) or "data" not in body or not isinstance(body.get("meta", {}), dict):
            raise AppError("UNAVAILABLE", "Phản hồi dịch vụ nội bộ sai contract", 502)
        return body
    raise AppError("UNAVAILABLE", f"Dịch vụ nội bộ lỗi ({type(last).__name__ if last else 'unknown'})", 503)


ADAPTERS = {"local_service": call_local, "internal_http": call_internal}
