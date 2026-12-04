"""Đọc tệp PDF người dùng đính kèm trong khung Trợ lý hành chính thành Markdown bằng OpenDataLoader PDF (gói
`opendataloader-pdf`, chạy JAR cục bộ trên máy chủ, cần Java 11+). Không gửi tệp ra ngoài; tệp tạm xóa ngay sau khi đọc.
Giữ nguyên tiêu đề, danh sách và bảng; chèn mốc trang để trợ lý dẫn được trang. Bộ lọc an toàn nội dung mặc định của
OpenDataLoader (bỏ chữ ẩn, chữ ngoài trang…) được giữ bật."""
from __future__ import annotations

import importlib.resources as resources
import os
import re
import shutil
import subprocess
import tempfile

from ..errors import AppError

MAX_BYTES = 10 * 1024 * 1024
TIMEOUT_S = 60
PAGE_MARK = "<!-- trang %page-number% -->"
_JAR = "opendataloader-pdf-cli.jar"


def _java() -> str | None:
    home = os.environ.get("JAVA_HOME")
    if home and os.path.exists(os.path.join(home, "bin", "java")):
        return os.path.join(home, "bin", "java")
    return shutil.which("java")


_OK: bool | None = None


def available() -> bool:
    """Có gói OpenDataLoader PDF và Java chạy được (macOS có /usr/bin/java giả khi chưa cài Java: phải chạy thử)."""
    global _OK
    if _OK is None:
        try:
            java = _java()
            _OK = bool(java) and resources.files("opendataloader_pdf").joinpath("jar", _JAR).is_file() \
                and subprocess.run([java, "-version"], capture_output=True, timeout=20).returncode == 0
        except (ModuleNotFoundError, OSError, subprocess.TimeoutExpired):
            _OK = False
    return _OK


def to_markdown(data: bytes, name: str = "tep.pdf") -> dict:
    """PDF (bytes) → {"content": markdown, "pages": số trang}. Lỗi đọc → AppError có thông điệp cho người dùng."""
    if not data.startswith(b"%PDF"):
        raise AppError("BAD_ATTACHMENT", f"Tệp {name} không phải PDF", 422)
    if len(data) > MAX_BYTES:
        raise AppError("BAD_ATTACHMENT", f"Tệp {name} quá lớn (tối đa 10 MB)", 422)
    java = _java()
    if java is None or not available():
        raise AppError("PDF_READER_UNAVAILABLE", "Máy chủ chưa cài bộ đọc PDF (OpenDataLoader PDF, cần Java)", 503)
    with tempfile.TemporaryDirectory(prefix="tthc-pdf-") as tmp:
        src = os.path.join(tmp, "in.pdf")
        with open(src, "wb") as f:
            f.write(data)
        with resources.as_file(resources.files("opendataloader_pdf").joinpath("jar", _JAR)) as jar:
            cmd = [java, "-Djava.awt.headless=true", f"-Djava.io.tmpdir={tmp}", "-jar", str(jar), "--to-stdout", "-f", "markdown", "-q",
                   "--image-output", "off", "--markdown-page-separator", PAGE_MARK, src]
            try:
                r = subprocess.run(cmd, capture_output=True, timeout=TIMEOUT_S, cwd=tmp)
            except subprocess.TimeoutExpired:
                raise AppError("BAD_ATTACHMENT", f"Đọc tệp {name} quá thời gian cho phép", 422) from None
    if r.returncode != 0:
        raise AppError("BAD_ATTACHMENT", f"Không đọc được tệp {name} (PDF hỏng hoặc có mật khẩu)", 422)
    text = r.stdout.decode("utf-8", errors="replace").strip()
    pages = text.count("<!-- trang ")
    body = re.sub(r"<!-- trang \d+ -->", "", text).strip()
    if len(body) < 30 * max(pages, 1):
        raise AppError("BAD_ATTACHMENT", f"Tệp {name} gần như không có lớp chữ (có thể là ảnh scan); hãy gửi bản PDF có chữ", 422)
    return {"content": text, "pages": pages}
