"""Bộ kết nối chung `declared_http`: gọi hệ thống ngoài theo khai báo plugin rồi ánh xạ dữ liệu về loại dữ liệu chuẩn.
Không có handler riêng cho từng plugin. Chỉ gọi máy chủ trong danh sách được phép; bí mật lấy từ môi trường máy chủ."""
from __future__ import annotations

import datetime as dt
import os
import re
from typing import Any

import httpx

from . import definition

MAX_BYTES = 1_000_000
MAX_ITEMS = 500
# Kiểm thử gắn transport giả theo mã máy chủ (không mở mạng thật).
TRANSPORTS: dict[str, httpx.BaseTransport] = {}


class FetchError(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code, self.message = code, message


def _get(obj: Any, path: str) -> Any:
    """Lấy giá trị theo đường dẫn chấm; 'A[].B' trả danh sách B của từng phần tử trong mảng A."""
    cur: list[Any] = [obj]
    many = False
    for part in path.split("."):
        is_list = part.endswith("[]")
        key = part[:-2] if is_list else part
        nxt: list[Any] = []
        for c in cur:
            v = c.get(key) if isinstance(c, dict) else None
            if is_list:
                many = True
                nxt.extend(v if isinstance(v, list) else [])
            else:
                nxt.append(v)
        cur = nxt
    return cur if many else (cur[0] if cur else None)


def parse_date(v: Any) -> dt.date | None:
    if v in (None, ""):
        return None
    s = str(v).strip()
    m = re.match(r"^(\d{4})-(\d{2})-(\d{2})", s)
    if m:
        return dt.date(int(m[1]), int(m[2]), int(m[3]))
    m = re.match(r"^(\d{1,2})/(\d{1,2})/(\d{4})", s)
    if m:
        return dt.date(int(m[3]), int(m[2]), int(m[1]))
    raise ValueError(s)


def map_record(raw: dict, defn: dict, dtype: dict) -> tuple[dict, list[str]]:
    """Một bản ghi ngoài → bản ghi chuẩn. Trả (bản ghi, vấn đề). Vấn đề: thiếu trường bắt buộc, sai ngày, giá trị chưa ánh xạ."""
    rec: dict = {}
    probs: list[str] = []
    fm, vm = defn.get("field_mapping") or {}, defn.get("value_mapping") or {}
    for f in dtype["fields"]:
        k, src = f["key"], fm.get(f["key"])
        v = _get(raw, src) if src else None
        if f["type"] == "date":
            try:
                v = parse_date(v)
            except ValueError:
                probs.append(f"{f['label']}: ngày không đọc được ({v})")
                v = None
        elif f["type"] == "list":
            v = [str(x) for x in (v if isinstance(v, list) else ([] if v in (None, "") else [v])) if x not in (None, "")]
        elif f["type"] == "enum" and v not in (None, ""):
            mapped = (vm.get(k) or {}).get(str(v), str(v))
            if mapped not in f["enum"]:
                probs.append(f"{f['label']}: giá trị '{v}' chưa được ánh xạ")
                mapped = None
            v = mapped
        elif v is not None:
            v = str(v)
        if f.get("required") and v in (None, "", []):
            probs.append(f"Thiếu {f['label']}")
        rec[k] = v
    return rec, probs


def employee_ref(user: dict, defn: dict) -> str | None:
    return user.get((defn.get("identity") or {}).get("user_field") or "")


def _render(s: str, emp: str, d0: dt.date, d1: dt.date) -> str:
    return s.replace("{employee}", emp).replace("{from}", d0.isoformat()).replace("{to}", d1.isoformat())


def fetch_raw(defn: dict, emp: str, d0: dt.date, d1: dt.date) -> list[dict]:
    ep = defn["endpoint"]
    body = request_body(defn, emp, d0, d1)
    items = _get(body, ep["items_path"]) if ep.get("items_path") else body
    if not isinstance(items, list) or not all(isinstance(x, dict) for x in items):
        raise FetchError("ITEMS_NOT_LIST", "Không tìm thấy danh sách bản ghi ở đường dẫn đã khai báo")
    return items[:MAX_ITEMS]


def request_body(defn: dict, emp: str, d0: dt.date, d1: dt.date) -> Any:
    """Gọi điểm lấy dữ liệu theo khai báo, trả JSON nguyên dạng (chưa tách danh sách bản ghi)."""
    con, ep = defn["connection"], defn["endpoint"]
    base = definition.hosts().get(con["host"])
    if base is None:
        raise FetchError("HOST_NOT_ALLOWED", "Máy chủ của plugin không nằm trong danh sách được phép")
    headers = {"Accept": "application/json"}
    auth = con.get("auth") or {"type": "none"}
    if auth.get("type") in ("bearer", "header"):
        if auth.get("secret_ref"):                       # kho bí mật quản lý trên giao diện (mã hóa khi lưu)
            from . import secrets
            secret = secrets.resolve(str(auth["secret_ref"]))
            if not secret:
                raise FetchError("SECRET_MISSING", f"Kho bí mật chưa có '{auth['secret_ref']}'")
        else:                                            # cách cũ: biến môi trường máy chủ
            if not definition.SECRET_ENV.match(str(auth.get("secret_env", ""))):
                raise FetchError("SECRET_NAME_INVALID", "Tên biến bí mật không hợp lệ")
            secret = os.environ.get(auth["secret_env"])
            if not secret:
                raise FetchError("SECRET_MISSING", f"Máy chủ chưa có giá trị cho {auth['secret_env']}")
        if auth["type"] == "bearer":
            headers["Authorization"] = "Bearer " + secret
        else:
            headers[auth["header"]] = secret
    params = {k: _render(str(v), emp, d0, d1) for k, v in (ep.get("params") or {}).items()}
    path = _render(ep["path"], emp, d0, d1)
    timeout = (con.get("timeout_ms") or 5000) / 1000
    try:
        with httpx.Client(base_url=base, transport=TRANSPORTS.get(con["host"]), timeout=timeout, follow_redirects=False) as c:
            r = c.post(path, json=params, headers=headers) if ep.get("method") == "POST" else c.get(path, params=params, headers=headers)
    except httpx.TimeoutException:
        raise FetchError("TIMEOUT", "Hệ thống ngoài không phản hồi kịp") from None
    except httpx.HTTPError as e:
        raise FetchError("UNREACHABLE", f"Không kết nối được hệ thống ngoài ({type(e).__name__})") from None
    if r.status_code >= 400:
        raise FetchError("HTTP_" + str(r.status_code), f"Hệ thống ngoài trả lỗi {r.status_code}")
    if len(r.content) > MAX_BYTES:
        raise FetchError("TOO_LARGE", "Dữ liệu trả về vượt giới hạn")
    try:
        return r.json()
    except ValueError:
        raise FetchError("NOT_JSON", "Hệ thống ngoài không trả JSON") from None


def fetch(defn: dict, dtype: dict, user: dict, d0: dt.date, d1: dt.date) -> dict:
    """Lấy và ánh xạ. Trả {"records": [...], "problems": [...], "raw_sample": {...}|None}. Lỗi kết nối → FetchError."""
    emp = employee_ref(user, defn)
    if not emp:
        raise FetchError("NO_EMPLOYEE_REF", "Nhân viên chưa có giá trị cho trường định danh đã chọn")
    raw = fetch_raw(defn, emp, d0, d1)
    records, problems = [], []
    ident = next((f["key"] for f in dtype["fields"] if f.get("identity")), None)
    for i, item in enumerate(raw):
        rec, probs = map_record(item, defn, dtype)
        if ident and emp not in (rec.get(ident) or []):
            continue          # chỉ giữ bản ghi có chính nhân viên này (hệ thống ngoài có thể trả thừa)
        records.append(rec)
        problems += [f"Bản ghi {rec.get(dtype.get('id_field') or 'ma') or i + 1}: {p}" for p in probs]
    return {"records": records, "problems": problems, "raw_sample": raw[0] if raw else None, "raw_count": len(raw)}
