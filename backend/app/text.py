"""Chuẩn hóa văn bản tiếng Việt cho tìm kiếm từ khóa (bỏ dấu, chữ thường)."""
from __future__ import annotations

import re
import unicodedata


def fold(s: str) -> str:
    s = s.replace("đ", "d").replace("Đ", "D")
    s = unicodedata.normalize("NFD", s)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = s.lower()
    return re.sub(r"\s+", " ", s).strip()


def tokens(s: str) -> list[str]:
    return [t for t in re.findall(r"[a-z0-9]+", fold(s)) if len(t) > 1]
