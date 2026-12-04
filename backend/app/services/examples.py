"""Câu ví dụ có ngày cụ thể (gợi ý trong khung trợ lý, câu hỏi lại của runtime luật) được đổi sang ngày còn hiệu lực
lúc hiển thị: các ngày dd/mm/yyyy khác nhau trong câu lần lượt thành thứ Hai, thứ Ba… của tuần kế tiếp theo ngày nghiệp vụ.
Catalog giữ nguyên câu gốc (không sinh revision mới mỗi ngày); chỉ chữ hiển thị đổi."""
from __future__ import annotations

import datetime as dt
import re

DATE_RE = re.compile(r"\b(\d{2})/(\d{2})/(\d{4})\b")


def fresh_example(text: str | None, today: dt.date) -> str | None:
    if not text:
        return text
    found: list[str] = []
    for m in DATE_RE.finditer(text):
        if m.group(0) not in found:
            found.append(m.group(0))
    if not found:
        return text
    monday = today + dt.timedelta(days=7 - today.weekday())
    days, d = [], monday
    while len(days) < len(found):
        if d.weekday() < 5:
            days.append(d)
        d += dt.timedelta(days=1)
    mapping = dict(zip(found, (x.strftime("%d/%m/%Y") for x in days)))
    return DATE_RE.sub(lambda m: mapping[m.group(0)], text)
