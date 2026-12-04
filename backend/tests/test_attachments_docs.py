"""Tài liệu Word/Excel đính kèm và liên kết Google Docs/Sheets, OneDrive, SharePoint trong khung Trợ lý hành chính: đọc thành
Markdown theo nội dung tệp; liên kết chỉ đọc khi hạ tầng bật danh sách tên miền, kiểm từng bước chuyển hướng; không mở mạng thật."""
import base64
import io

import httpx
import pytest

from app import db
from app.services import chat as chat_svc, chat_attachments, doc_text, link_fetch

from .test_capability_dyn import P, T, op

HOSTS = "docs.google.com,drive.google.com,*.googleusercontent.com,1drv.ms,onedrive.live.com,api.onedrive.com,*.1drv.com,*.sharepoint.com"


def _docx() -> bytes:
    from docx import Document
    d = Document()
    d.add_heading("QUYẾT ĐỊNH Về việc cán bộ đi nước ngoài", level=1)
    d.add_paragraph("Đồng ý để ông Trần Văn An đi Nhật Bản trong thời gian nghỉ phép.")
    d.add_paragraph("Thời gian: từ ngày 07/12/2026 đến ngày 09/12/2026", style="List Bullet")
    t = d.add_table(rows=2, cols=2)
    t.cell(0, 0).text, t.cell(0, 1).text, t.cell(1, 0).text, t.cell(1, 1).text = "Họ tên", "Ngày", "Trần Văn An", "07/12/2026"
    b = io.BytesIO(); d.save(b)
    return b.getvalue()


def _xlsx() -> bytes:
    import datetime as dt
    from openpyxl import Workbook
    wb = Workbook(); ws = wb.active; ws.title = "Danh sách"
    ws.append(["Mã NV", "Họ tên", "Từ ngày", "Số ngày"])
    ws.append(["NV01", "Trần Văn An", dt.date(2026, 12, 7), 3.0])
    ws2 = wb.create_sheet("Ghi chú"); ws2.append(["Nguồn: Ban TCNS"])
    b = io.BytesIO(); wb.save(b)
    return b.getvalue()


def test_docx_and_xlsx_to_markdown():
    d = doc_text.to_markdown(_docx(), "qd.docx")
    assert d["kind"] == "docx" and d["content"].startswith("# QUYẾT ĐỊNH") and "- Thời gian: từ ngày 07/12/2026" in d["content"]
    assert "| Họ tên | Ngày |" in d["content"] and "| Trần Văn An | 07/12/2026 |" in d["content"]
    x = doc_text.to_markdown(_xlsx(), "ds.xlsx")
    assert x["kind"] == "xlsx" and x["pages"] == 2 and "## Trang tính: Danh sách" in x["content"]
    assert "| NV01 | Trần Văn An | 07/12/2026 | 3 |" in x["content"] and "Nguồn: Ban TCNS" in x["content"]
    with pytest.raises(Exception, match="đời cũ|.doc"):
        doc_text.to_markdown(b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1" + b"0" * 100, "cu.doc")
    with pytest.raises(Exception):
        doc_text.to_markdown(b"PK\x03\x04hong", "hong.docx")


def test_chat_attachment_docx_readable_by_agent(api):
    an = api("nv.an")
    r = chat_svc.handle(P(an), "Đăng ký nghỉ theo quyết định đính kèm", None, "C", {}, runtime_name="mock",
                        attachments=[{"name": "qd.docx", "data_base64": base64.b64encode(_docx()).decode()}])
    got = op(T(an, conv=r["conversation_id"]), "attachments.read", {})
    assert got["status"] == "SUCCESS" and "07/12/2026" in got["data"]["content"]
    chat_attachments.clear(r["conversation_id"])


def test_link_kinds_and_find():
    assert link_fetch.kind_of("https://docs.google.com/document/d/1AbCdEfGhIjK_lm/edit?usp=sharing") == "google_doc"
    assert link_fetch.kind_of("https://docs.google.com/spreadsheets/d/1AbCdEfGhIjK_lm/edit#gid=0") == "google_sheet"
    assert link_fetch.kind_of("https://drive.google.com/file/d/1AbCdEfGhIjK_lm/view") == "google_drive"
    assert link_fetch.kind_of("https://1drv.ms/w/s!AbCdEf") == "onedrive"
    assert link_fetch.kind_of("https://evn.sharepoint.com/:x:/s/ban/EabC?e=1") == "sharepoint"
    assert link_fetch.kind_of("https://example.com/a.docx") is None
    assert link_fetch.find("xem https://docs.google.com/document/d/1AbCdEfGhIjK_lm/edit. và http://1drv.ms/x") == \
        ["https://docs.google.com/document/d/1AbCdEfGhIjK_lm/edit"]
    u, _ = link_fetch.download_url("https://1drv.ms/w/s!AbCdEf")
    assert u.startswith("https://api.onedrive.com/v1.0/shares/u!") and u.endswith("/root/content")
    u, _ = link_fetch.download_url("https://evn.sharepoint.com/:x:/s/ban/EabC?e=1")
    assert "download=1" in u and "e=1" in u


def _transport(routes):
    def h(req: httpx.Request):
        f = routes.get(f"{req.url.host}{req.url.path}")
        return f(req) if f else httpx.Response(404)
    return httpx.MockTransport(h)


def test_fetch_google_doc_follows_allowed_redirect_only(monkeypatch):
    monkeypatch.setenv("TTHC_ATTACH_LINK_HOSTS", HOSTS)
    docx = _docx()
    t = _transport({
        "docs.google.com/document/d/1AbCdEfGhIjK_lm/export": lambda r: httpx.Response(307, headers={"location": "https://doc-0s.googleusercontent.com/x"}),
        "doc-0s.googleusercontent.com/x": lambda r: httpx.Response(200, content=docx, headers={
            "content-type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "content-disposition": "attachment; filename*=UTF-8''Quy%E1%BA%BFt%20%C4%91%E1%BB%8Bnh.docx"}),
    })
    name, data = link_fetch.fetch("https://docs.google.com/document/d/1AbCdEfGhIjK_lm/edit", transport=t)
    assert name == "Quyết định.docx" and data == docx
    bad = _transport({"docs.google.com/document/d/1AbCdEfGhIjK_lm/export":
                      lambda r: httpx.Response(302, headers={"location": "https://169.254.169.254/latest/meta-data"})})
    with pytest.raises(link_fetch.LinkError, match="ngoài danh sách"):
        link_fetch.fetch("https://docs.google.com/document/d/1AbCdEfGhIjK_lm/edit", transport=bad)
    html = _transport({"docs.google.com/spreadsheets/d/1AbCdEfGhIjK_lm/export":
                       lambda r: httpx.Response(200, text="<html>Đăng nhập</html>", headers={"content-type": "text/html"})})
    with pytest.raises(link_fetch.LinkError, match="chia sẻ công khai"):
        link_fetch.fetch("https://docs.google.com/spreadsheets/d/1AbCdEfGhIjK_lm/edit", transport=html)


def test_links_off_by_default_and_reported(api, monkeypatch):
    monkeypatch.delenv("TTHC_ATTACH_LINK_HOSTS", raising=False)
    files, problems = chat_attachments.from_links("đọc https://docs.google.com/document/d/1AbCdEfGhIjK_lm/edit")
    assert files == [] and "chưa bật" in problems[0]


def test_link_in_chat_becomes_attachment(api, monkeypatch):
    monkeypatch.setenv("TTHC_ATTACH_LINK_HOSTS", HOSTS)
    xlsx = _xlsx()
    monkeypatch.setattr(link_fetch, "fetch", lambda url, transport=None: ("google-sheets-1AbCdEfG.xlsx", xlsx))
    an = api("nv.an")
    r = chat_svc.handle(P(an), "Tóm tắt bảng https://docs.google.com/spreadsheets/d/1AbCdEfGhIjK_lm/edit", None, "C", {}, runtime_name="mock")
    cid = r["conversation_id"]
    with db.tx() as conn:
        m = db.one(conn, "SELECT content FROM messages WHERE conversation_id=%s AND role='user'", (cid,))
    assert "google-sheets-1AbCdEfG.xlsx (Excel 2 trang tính, từ liên kết" in m["content"] and "NV01" not in m["content"]
    items = op(T(an, conv=cid), "attachments.list", {})["data"]["items"]
    assert items[0]["source"].startswith("https://docs.google.com/spreadsheets/")
    chat_attachments.clear(cid)
