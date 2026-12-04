"""Đọc tệp người dùng đính kèm trong khung Trợ lý hành chính thành Markdown, nhận dạng theo nội dung (không theo đuôi tên):
PDF → OpenDataLoader PDF (services/pdf_text.py); Word .docx → python-docx (giữ thứ tự đoạn và bảng, tiêu đề, danh sách);
Excel .xlsx → openpyxl (mỗi trang tính một bảng, giá trị đã tính, không công thức). Định dạng cũ .doc/.xls không đọc:
người dùng lưu lại thành .docx/.xlsx. Chạy cục bộ trên máy chủ, không gửi tệp ra ngoài."""
from __future__ import annotations

import datetime as dt
import io
import re
import zipfile

from ..errors import AppError

MAX_BYTES = 10 * 1024 * 1024
MAX_ROWS = 500          # mỗi trang tính
MAX_COLS = 40
KIND_TEXT = {"pdf": "PDF", "docx": "Word", "xlsx": "Excel"}


def detect(data: bytes) -> str | None:
    if data.startswith(b"%PDF"):
        return "pdf"
    if data.startswith(b"PK"):
        try:
            names = set(zipfile.ZipFile(io.BytesIO(data)).namelist())
        except zipfile.BadZipFile:
            return None
        if "word/document.xml" in names:
            return "docx"
        if "xl/workbook.xml" in names:
            return "xlsx"
    if data[:8] == b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1":
        return "ole"          # .doc/.xls đời cũ
    return None


def _cell(s: str) -> str:
    return re.sub(r"\s+", " ", s.replace("|", "\\|")).strip()


def _table_md(rows: list[list[str]]) -> str:
    rows = [r for r in rows if any(c.strip() for c in r)]
    if not rows:
        return ""
    n = max(len(r) for r in rows)
    rows = [r + [""] * (n - len(r)) for r in rows]
    out = ["| " + " | ".join(_cell(c) for c in rows[0]) + " |", "|" + "---|" * n]
    out += ["| " + " | ".join(_cell(c) for c in r) + " |" for r in rows[1:]]
    return "\n".join(out)


def docx_to_markdown(data: bytes) -> dict:
    from docx import Document
    from docx.table import Table
    from docx.text.paragraph import Paragraph
    doc = Document(io.BytesIO(data))
    parts: list[str] = []
    for el in doc.element.body.iterchildren():
        tag = el.tag.rsplit("}", 1)[-1]
        if tag == "p":
            p = Paragraph(el, doc)
            text = p.text.strip()
            if not text:
                continue
            style = (p.style.name if p.style is not None else "") or ""
            m = re.search(r"(?:Heading|Tiêu đề|Title)\s*(\d)?", style, re.I)
            if m:
                parts.append("#" * min(int(m.group(1) or 1), 6) + " " + text)
            elif re.search(r"List|Danh sách", style, re.I):
                parts.append("- " + text)
            else:
                parts.append(text)
        elif tag == "tbl":
            rows = []
            for r in Table(el, doc).rows:
                cells, last = [], None
                for c in r.cells:            # ô gộp ngang lặp lại cùng đối tượng: chỉ lấy một lần
                    if c._tc is last:
                        continue
                    last = c._tc
                    cells.append(c.text)
                rows.append(cells)
            t = _table_md(rows)
            if t:
                parts.append(t)
    return {"content": "\n\n".join(parts), "pages": None}


def _val(v) -> str:
    if v is None:
        return ""
    if isinstance(v, dt.datetime):
        return v.strftime("%d/%m/%Y %H:%M") if (v.hour or v.minute) else v.strftime("%d/%m/%Y")
    if isinstance(v, dt.date):
        return v.strftime("%d/%m/%Y")
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v)


def xlsx_to_markdown(data: bytes) -> dict:
    from openpyxl import load_workbook
    wb = load_workbook(io.BytesIO(data), read_only=True, data_only=True)
    parts: list[str] = []
    for ws in wb.worksheets:
        if getattr(ws, "sheet_state", "visible") != "visible":
            continue
        rows, cut = [], False
        for i, r in enumerate(ws.iter_rows(values_only=True)):
            if i >= MAX_ROWS:
                cut = True
                break
            rows.append([_val(v) for v in r[:MAX_COLS]])
        while rows and not any(c.strip() for c in rows[-1]):
            rows.pop()
        if rows:                                   # bỏ cột trống hoàn toàn ở cuối
            width = max((max((j + 1 for j, c in enumerate(r) if c.strip()), default=0) for r in rows), default=0)
            rows = [r[:width] for r in rows]
        t = _table_md(rows)
        parts.append(f"## Trang tính: {ws.title}\n\n" + (t or "(trống)") + (f"\n\n(Chỉ đọc {MAX_ROWS} dòng đầu.)" if cut else ""))
    wb.close()
    return {"content": "\n\n".join(parts), "pages": len(parts)}


def to_markdown(data: bytes, name: str) -> dict:
    """Tệp (bytes) → {"content", "pages", "kind"}; lỗi → AppError có thông điệp cho người dùng."""
    if len(data) > MAX_BYTES:
        raise AppError("BAD_ATTACHMENT", f"Tệp {name} quá lớn (tối đa 10 MB)", 422)
    kind = detect(data)
    if kind == "ole":
        raise AppError("BAD_ATTACHMENT", f"Tệp {name} là định dạng Word/Excel cũ (.doc/.xls); hãy lưu lại thành .docx/.xlsx", 422)
    if kind is None:
        raise AppError("BAD_ATTACHMENT", f"Tệp {name} không phải PDF, Word (.docx) hay Excel (.xlsx)", 422)
    if kind == "pdf":
        from . import pdf_text
        got = pdf_text.to_markdown(data, name)
    else:
        try:
            got = docx_to_markdown(data) if kind == "docx" else xlsx_to_markdown(data)
        except Exception:  # noqa: BLE001 — tệp hỏng/có mật khẩu: báo lỗi cho người dùng, không lộ chi tiết
            raise AppError("BAD_ATTACHMENT", f"Không đọc được tệp {name} (tệp hỏng hoặc có mật khẩu)", 422) from None
        if not got["content"].strip():
            raise AppError("BAD_ATTACHMENT", f"Tệp {name} không có nội dung chữ", 422)
    return {**got, "kind": kind}
