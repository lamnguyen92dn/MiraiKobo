"""Tệp đính kèm trong khung Trợ lý hành chính: PDF đọc bằng OpenDataLoader PDF (cần Java; bỏ qua nếu máy chạy kiểm thử chưa
có), trợ lý đọc qua thao tác attachments.read (cùng catalog, chỉ tệp của chính mình), nội dung không vào CSDL."""
import base64

import pytest

from app import db
from app.services import chat as chat_svc, chat_attachments, pdf_text

from .test_capability_dyn import P, T, caps_ids, op


def _pdf(lines: list[str]) -> bytes:
    """PDF một trang tối giản có lớp chữ (Helvetica, ASCII)."""
    text = "BT /F1 12 Tf 50 750 Td 16 TL " + " ".join(f"({x}) '" for x in lines) + " ET"
    objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
            "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
            f"<< /Length {len(text)} >>\nstream\n{text}\nendstream", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
    out, offs = b"%PDF-1.4\n", []
    for i, o in enumerate(objs, 1):
        offs.append(len(out))
        out += f"{i} 0 obj\n{o}\nendobj\n".encode()
    x = len(out)
    out += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode() + b"".join(f"{o:010d} 00000 n \n".encode() for o in offs)
    out += f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{x}\n%%EOF\n".encode()
    return out


needs_reader = pytest.mark.skipif(not pdf_text.available(), reason="chưa có Java/OpenDataLoader PDF trên máy chạy kiểm thử")


@needs_reader
def test_pdf_attachment_is_read_and_agent_reads_it(api):
    an = api("nv.an")
    pdf = _pdf(["GIAY MOI HOI NGHI", "Thoi gian: 16/11/2026 den 17/11/2026", "Dia diem: Da Nang"])
    r = chat_svc.handle(P(an), "Đăng ký theo giấy mời đính kèm", None, "C", {}, runtime_name="mock",
                        attachments=[{"name": "giay_moi.pdf", "data_base64": base64.b64encode(pdf).decode()}])
    cid = r["conversation_id"]
    with db.tx() as conn:
        m = db.one(conn, "SELECT content FROM messages WHERE conversation_id=%s AND role='user'", (cid,))
    assert "giay_moi.pdf (PDF 1 trang" in m["content"] and "16/11/2026" not in m["content"]   # CSDL chỉ có tên, số trang
    ctx = T(an, conv=cid)
    assert "attachments.files" in caps_ids(ctx, "đọc tệp pdf đính kèm")
    got = op(ctx, "attachments.read", {})
    assert got["status"] == "SUCCESS" and "16/11/2026" in got["data"]["content"] and "<!-- trang 1 -->" in got["data"]["content"]
    assert op(T(api("ld.hoa"), conv=cid), "attachments.read", {})["status"] != "SUCCESS"      # người khác không đọc được
    chat_attachments.clear(cid)


def test_bad_pdf_and_scan_rejected(api, monkeypatch):
    with pytest.raises(Exception):
        chat_attachments.clean([{"name": "x.pdf", "data_base64": base64.b64encode(b"khong phai pdf").decode()}])
    with pytest.raises(Exception):
        chat_attachments.clean([{"name": "x.pdf", "data_base64": "@@@"}])


def test_read_pages_through_offset(api):
    an = api("nv.an")
    cid = "HT-ATT1"
    with db.tx() as conn:
        conn.execute("INSERT INTO conversations(id,user_id,mode,runtime) VALUES (%s,%s,'C','test') ON CONFLICT DO NOTHING", (cid, P(an).id))
    chat_attachments.add(cid, P(an).id, [{"name": "dai.txt", "content": "a" * 20_000, "kind": "text", "pages": None, "truncated": False}])
    ctx = T(an, conv=cid)
    a = op(ctx, "attachments.read", {"name": "dai.txt"})["data"]
    b = op(ctx, "attachments.read", {"name": "dai.txt", "offset": a["next_offset"]})["data"]
    assert len(a["content"]) == 12_000 and b["next_offset"] is None and len(b["content"]) == 8_000
    assert op(ctx, "attachments.list", {})["data"]["items"][0]["chars"] == 20_000
    chat_attachments.clear(cid)
