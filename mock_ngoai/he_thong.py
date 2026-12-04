"""Hai hệ thống ngoài GIẢ LẬP để kiểm thử và trình diễn plugin khi chưa nối hệ thống thật.
Cố ý dùng tên trường, định dạng ngày, mã trạng thái và cách xác thực KHÁC chuẩn của ứng dụng để kiểm tra phần ánh xạ:

- Hệ thống lịch công tác (nội bộ xây dựng): GET /lich-cong-tac/api/v1/business-trips?emp=<mã NV>&from=&to=
  → {"data": {"items": [{TripId, Subject, Place, FromDate "dd/mm/yyyy", ToDate, Status, HostUnit, Mode Onsite|Online,
                         Members:[{EmpCode, FullName}]}]}}   (HostUnit, Mode: không có trong chuẩn → trường bổ sung của plugin)
  Xác thực: Bearer token.
- ServiceDesk (mua ngoài): POST /servicedesk/rest/tasks/search {"assignee": email, "dueFrom", "dueTo"}
  → {"result": [{key, summary, priority Critical|High|Medium|Low, startDate ISO, dueDate, state, assignees:[email]}]}
  Xác thực: header X-API-Key.
Dữ liệu là dữ liệu giả lập; không phải dữ liệu thật của đơn vị."""
from __future__ import annotations

import base64
import datetime as dt
import hashlib
import hmac
import json
import os
import time
import urllib.request
import uuid

TRIPS = [
    {"TripId": "LCT-2026-118", "Subject": "Kiểm tra vận hành hệ thống đo đếm tại Điện lực Quảng Nam", "Place": "Quảng Nam",
     "FromDate": "16/11/2026", "ToDate": "17/11/2026", "Status": "Approved", "HostUnit": "Ban Kỹ thuật", "Mode": "Onsite",
     "Members": [{"EmpCode": "NV01", "FullName": "Trần Văn An"}, {"EmpCode": "NV02", "FullName": "Ngô Thị Bình"}]},
    {"TripId": "LCT-2026-131", "Subject": "Hội thảo chuyển đổi số khu vực miền Trung", "Place": "Đà Nẵng",
     "FromDate": "03/12/2026", "ToDate": "04/12/2026", "Status": "Planned", "HostUnit": "Văn phòng Tổng công ty", "Mode": "Online",
     "Members": [{"EmpCode": "NV01", "FullName": "Trần Văn An"}]},
    {"TripId": "LCT-2026-140", "Subject": "Khảo sát hạ tầng mạng trạm 110kV", "Place": "Quảng Ngãi",
     "FromDate": "09/12/2026", "ToDate": "11/12/2026", "Status": "Draft", "HostUnit": "Ban Viễn thông – Công nghệ thông tin", "Mode": "Onsite",
     "Members": [{"EmpCode": "NV05", "FullName": "Hồ Văn Em"}, {"EmpCode": "NV01", "FullName": "Trần Văn An"}]},
    {"TripId": "LCT-2026-102", "Subject": "Đào tạo người dùng phần mềm quản lý văn bản", "Place": "Huế",
     "FromDate": "23/11/2026", "ToDate": "24/11/2026", "Status": "Cancelled", "HostUnit": "Ban Tổ chức nhân sự", "Mode": "Onsite",
     "Members": [{"EmpCode": "NV01", "FullName": "Trần Văn An"}]},
]

TASKS = [
    {"key": "SD-4512", "summary": "Khắc phục sự cố chậm cổng thanh toán trực tuyến", "priority": "Critical",
     "startDate": "2026-11-18T08:00:00+07:00", "dueDate": "2026-11-20", "state": "In Progress", "assignees": ["nv.an@tthc.local"]},
    {"key": "SD-4520", "summary": "Nâng cấp phiên bản cơ sở dữ liệu môi trường thử nghiệm", "priority": "High",
     "startDate": "2026-11-30T08:00:00+07:00", "dueDate": "2026-12-02", "state": "Open", "assignees": ["nv.an@tthc.local", "nv.em@tthc.local"]},
    {"key": "SD-4498", "summary": "Cập nhật tài liệu hướng dẫn sử dụng", "priority": "Low",
     "startDate": "2026-11-16T08:00:00+07:00", "dueDate": "2026-11-27", "state": "Open", "assignees": ["nv.an@tthc.local"]},
    {"key": "SD-4470", "summary": "Rà soát quyền truy cập hệ thống quý IV", "priority": "High",
     "startDate": "2026-11-09T08:00:00+07:00", "dueDate": "2026-11-13", "state": "Done", "assignees": ["nv.an@tthc.local"]},
]

TOKEN_LCT = os.environ.get("MOCK_TOKEN_LCT", "demo-lich-cong-tac")
KEY_SD = os.environ.get("MOCK_KEY_SERVICEDESK", "demo-servicedesk")


def _d(s: str) -> dt.date:
    if "/" in s:
        d, m, y = s.split("/")
        return dt.date(int(y), int(m), int(d))
    return dt.date.fromisoformat(s[:10])


def handle(method: str, path: str, query: dict, headers: dict, body: dict | None) -> tuple[int, dict]:
    h = {k.lower(): v for k, v in headers.items()}
    if path == "/lich-cong-tac/api/v1/business-trips" and method == "GET":
        if h.get("authorization") != f"Bearer {TOKEN_LCT}":
            return 401, {"error": "unauthorized"}
        emp, d0, d1 = query.get("emp"), _d(query.get("from", "1900-01-01")), _d(query.get("to", "2999-12-31"))
        items = [t for t in TRIPS if any(m["EmpCode"] == emp for m in t["Members"])
                 and _d(t["FromDate"]) <= d1 and _d(t["ToDate"]) >= d0]
        return 200, {"data": {"items": items, "total": len(items)}}
    if path == "/servicedesk/rest/tasks/search" and method == "POST":
        if h.get("x-api-key") != KEY_SD:
            return 403, {"errorMessages": ["Forbidden"]}
        b = body or {}
        who, d0, d1 = b.get("assignee"), _d(b.get("dueFrom") or "1900-01-01"), _d(b.get("dueTo") or "2999-12-31")
        res = [t for t in TASKS if who in t["assignees"] and _d(t["startDate"]) <= d1 and _d(t["dueDate"]) >= d0]
        return 200, {"result": res, "count": len(res)}
    return 404, {"error": "not found"}


# ---------------- Webhook (Standard Webhooks) của hệ thống lịch công tác giả lập ----------------
# Khóa ký dạng whsec_<base64>: quản trị TTHC tạo trên trang Plugin rồi dán vào đây (POST /lich-cong-tac/admin/khoa-ky),
# giống thao tác cấu hình webhook ở hệ thống gửi thật. Địa chỉ nhận đặt qua biến môi trường.
WEBHOOK_SECRET_LCT = os.environ.get("MOCK_WEBHOOK_SECRET_LCT", "")
WEBHOOK_TARGET_LCT = os.environ.get("MOCK_WEBHOOK_TARGET_LCT", "")


def signed_request(secret: str, payload: dict, msg_id: str | None = None, ts: int | None = None) -> tuple[bytes, dict]:
    body = json.dumps(payload, ensure_ascii=False).encode()
    msg_id = msg_id or "msg_" + uuid.uuid4().hex
    ts = int(time.time()) if ts is None else ts
    key = base64.b64decode(secret.removeprefix("whsec_"))
    sig = base64.b64encode(hmac.new(key, f"{msg_id}.{ts}.".encode() + body, hashlib.sha256).digest()).decode()
    return body, {"webhook-id": msg_id, "webhook-timestamp": str(ts), "webhook-signature": "v1," + sig, "content-type": "application/json"}


def set_secret(secret: str) -> dict:
    global WEBHOOK_SECRET_LCT
    if not secret.startswith("whsec_"):
        return {"ok": False, "error": "Khóa phải có dạng whsec_..."}
    WEBHOOK_SECRET_LCT = secret
    return {"ok": True, "fingerprint": hashlib.sha256(base64.b64decode(secret.removeprefix("whsec_"))).hexdigest()[:8]}


def emit_trip(event_type: str, trip: dict) -> dict:
    """Cập nhật dữ liệu giả lập rồi gửi sự kiện tới ứng dụng TTHC (thử lại tối đa 3 lần nếu chưa nhận 2xx)."""
    global TRIPS
    if not WEBHOOK_SECRET_LCT:
        return {"delivered": False, "error": "Chưa cấu hình khóa ký (POST /lich-cong-tac/admin/khoa-ky)"}
    TRIPS = [t for t in TRIPS if t["TripId"] != trip["TripId"]] + ([] if event_type == "trip.deleted" else [trip])
    payload = {"type": event_type, "timestamp": dt.datetime.now(dt.timezone.utc).isoformat(), "data": trip}
    body, headers = signed_request(WEBHOOK_SECRET_LCT, payload)
    last = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(WEBHOOK_TARGET_LCT, data=body, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=10) as r:
                return {"delivered": True, "status": r.status, "response": json.loads(r.read() or b"{}"), "webhook_id": headers["webhook-id"]}
        except Exception as e:  # noqa: BLE001
            last = str(e)
            time.sleep(1 + attempt)
    return {"delivered": False, "error": last, "webhook_id": headers["webhook-id"]}
