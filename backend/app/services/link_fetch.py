"""Đọc tài liệu từ liên kết người dùng dán vào khung Trợ lý hành chính: Google Docs, Google Sheets, tệp trên Google Drive,
OneDrive cá nhân (1drv.ms, onedrive.live.com) và OneDrive/SharePoint của tổ chức (*.sharepoint.com). Liên kết phải được
chia sẻ "Bất kỳ ai có liên kết"; liên kết chỉ mở trong tổ chức cần đăng nhập nên không đọc được (báo rõ cho người dùng).

Máy chủ tải tệp bằng đường xuất/tải của chính dịch vụ (Google: export docx/xlsx; OneDrive: shares API; SharePoint: download=1)
rồi đọc như tệp đính kèm (services/doc_text.py). Chống lợi dụng máy chủ gọi vào mạng nội bộ (SSRF): chỉ HTTPS, chỉ tên miền
trong danh sách cho phép TTHC_ATTACH_LINK_HOSTS (hạ tầng cấu hình; trống = tắt tính năng), kiểm lại từng bước chuyển hướng,
từ chối tên miền phân giải ra địa chỉ riêng/nội bộ, giới hạn kích thước và thời gian. Không gửi dữ liệu người dùng đi đâu,
chỉ gửi yêu cầu tải theo liên kết người dùng đã dán."""
from __future__ import annotations

import base64
import ipaddress
import os
import re
import socket
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

import httpx

from .doc_text import MAX_BYTES

TIMEOUT_S = 20
MAX_REDIRECTS = 6
MAX_LINKS = 3
URL_RE = re.compile(r"https://[^\s<>\"')\]]+", re.I)
_GDOC = re.compile(r"^/document/d/([A-Za-z0-9_-]{10,})")
_GSHEET = re.compile(r"^/spreadsheets/d/([A-Za-z0-9_-]{10,})")
_GFILE = re.compile(r"^/file/d/([A-Za-z0-9_-]{10,})")
UA = "TTHC-Agent/1.0 (doc-reader)"


class LinkError(Exception):
    pass


def allowed_hosts() -> list[str]:
    return [h.strip().lower() for h in (os.environ.get("TTHC_ATTACH_LINK_HOSTS") or "").split(",") if h.strip()]


def enabled() -> bool:
    return bool(allowed_hosts())


def _host_ok(host: str) -> bool:
    host = (host or "").lower().rstrip(".")
    for h in allowed_hosts():
        if h.startswith("*."):
            if host == h[2:] or host.endswith(h[1:]):
                return True
        elif host == h:
            return True
    return False


def _public(host: str) -> bool:
    """Mọi địa chỉ tên miền phân giải ra đều phải là địa chỉ công cộng (không loopback, riêng, link-local…)."""
    try:
        infos = socket.getaddrinfo(host, 443, proto=socket.IPPROTO_TCP)
    except socket.gaierror:
        return False
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if not ip.is_global:
            return False
    return bool(infos)


def kind_of(url: str) -> str | None:
    """Liên kết thuộc loại được hỗ trợ → nhãn loại; không thì None (không đọc)."""
    u = urlparse(url)
    host = (u.hostname or "").lower()
    if host == "docs.google.com" and _GDOC.match(u.path):
        return "google_doc"
    if host == "docs.google.com" and _GSHEET.match(u.path):
        return "google_sheet"
    if host == "drive.google.com" and (_GFILE.match(u.path) or (u.path == "/open" and "id" in parse_qs(u.query))):
        return "google_drive"
    if host in ("1drv.ms", "onedrive.live.com"):
        return "onedrive"
    if host.endswith(".sharepoint.com"):
        return "sharepoint"
    return None


def find(text: str) -> list[str]:
    out = []
    for m in URL_RE.finditer(text or ""):
        url = m.group(0).rstrip(".,;:!?")
        if kind_of(url) and url not in out:
            out.append(url)
    return out[:MAX_LINKS]


def download_url(url: str) -> tuple[str, str]:
    """(địa chỉ tải, tên gợi ý) theo loại liên kết."""
    u = urlparse(url)
    k = kind_of(url)
    if k == "google_doc":
        i = _GDOC.match(u.path).group(1)
        return f"https://docs.google.com/document/d/{i}/export?format=docx", f"google-docs-{i[:8]}.docx"
    if k == "google_sheet":
        i = _GSHEET.match(u.path).group(1)
        return f"https://docs.google.com/spreadsheets/d/{i}/export?format=xlsx", f"google-sheets-{i[:8]}.xlsx"
    if k == "google_drive":
        m = _GFILE.match(u.path)
        i = m.group(1) if m else parse_qs(u.query)["id"][0]
        return f"https://drive.google.com/uc?export=download&id={i}", f"google-drive-{i[:8]}"
    if k == "onedrive":
        token = "u!" + base64.urlsafe_b64encode(url.encode()).decode().rstrip("=")
        return f"https://api.onedrive.com/v1.0/shares/{token}/root/content", "onedrive"
    if k == "sharepoint":
        q = parse_qs(u.query)
        q["download"] = ["1"]
        return urlunparse(u._replace(query=urlencode({k2: v[0] for k2, v in q.items()}))), "sharepoint"
    raise LinkError("Liên kết chưa được hỗ trợ")


def _filename(resp: httpx.Response) -> str | None:
    cd = resp.headers.get("content-disposition") or ""
    m = re.search(r"filename\*=UTF-8''([^;]+)", cd, re.I) or re.search(r'filename="?([^";]+)"?', cd, re.I)
    if not m:
        return None
    from urllib.parse import unquote
    return unquote(m.group(1)).strip()[:120] or None


def fetch(url: str, transport: httpx.BaseTransport | None = None) -> tuple[str, bytes]:
    """Tải tài liệu theo liên kết đã dán → (tên tệp, nội dung). Lỗi → LinkError có thông điệp cho người dùng."""
    if not enabled():
        raise LinkError("Máy chủ chưa bật đọc tài liệu từ liên kết")
    target, name = download_url(url)
    # IPv4: mạng nội bộ có thể phân giải IPv6 nhưng không định tuyến được (kết nối treo tới hết thời gian chờ).
    transport = transport or httpx.HTTPTransport(local_address="0.0.0.0")
    try:
        return _fetch(target, name, transport)
    except httpx.TimeoutException:
        raise LinkError("Dịch vụ lưu trữ không phản hồi kịp") from None
    except httpx.HTTPError:
        raise LinkError("Không kết nối được tới dịch vụ lưu trữ") from None


def _fetch(target: str, name: str, transport: httpx.BaseTransport) -> tuple[str, bytes]:
    check_dns = isinstance(transport, httpx.HTTPTransport)
    with httpx.Client(timeout=TIMEOUT_S, follow_redirects=False, transport=transport, headers={"User-Agent": UA}) as c:
        for _ in range(MAX_REDIRECTS + 1):
            p = urlparse(target)
            if p.scheme != "https" or not _host_ok(p.hostname or ""):
                raise LinkError("Liên kết dẫn tới địa chỉ ngoài danh sách cho phép")
            if check_dns and not _public(p.hostname or ""):
                raise LinkError("Liên kết dẫn tới địa chỉ không hợp lệ")
            with c.stream("GET", target) as r:
                if r.status_code in (301, 302, 303, 307, 308):
                    loc = r.headers.get("location") or ""
                    target = str(httpx.URL(target).join(loc))
                    continue
                if r.status_code in (401, 403):
                    raise LinkError("Tài liệu chưa chia sẻ công khai (cần chế độ “Bất kỳ ai có liên kết”)")
                if r.status_code == 404:
                    raise LinkError("Không tìm thấy tài liệu (liên kết sai hoặc đã bị xóa)")
                if r.status_code >= 400:
                    raise LinkError(f"Dịch vụ lưu trữ trả lỗi {r.status_code}")
                buf = bytearray()
                for chunk in r.iter_bytes():
                    buf += chunk
                    if len(buf) > MAX_BYTES:
                        raise LinkError("Tài liệu quá lớn (tối đa 10 MB)")
                ctype = (r.headers.get("content-type") or "").lower()
                if "text/html" in ctype:
                    raise LinkError("Tài liệu chưa chia sẻ công khai hoặc cần đăng nhập (cần chế độ “Bất kỳ ai có liên kết”)")
                return _filename(r) or name, bytes(buf)
    raise LinkError("Liên kết chuyển hướng quá nhiều lần")
