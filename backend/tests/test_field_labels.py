"""Mọi trường của DTO lõi (nghỉ, quyền) có nhãn tiếng Việt ở backend và frontend — không hiện mã trường thô cho người dùng."""
import pathlib
import re

from app.domain import dto, labels, procedures

FRONT = pathlib.Path(__file__).resolve().parents[2] / "frontend" / "src" / "labels.ts"


def _fields():
    out = set()
    for name in ("leave", "access"):
        out |= set(procedures.get(name).dto.fields)
    return out


def test_backend_labels_cover_dto_fields():
    missing = sorted(f for f in _fields() if f not in labels.FIELD_LABELS)
    assert not missing, missing


def test_frontend_labels_cover_dto_fields():
    block = FRONT.read_text(encoding="utf-8").split("FIELD_LABELS", 1)[1].split("};", 1)[0]
    keys = set(re.findall(r"\b([a-z_]+):", block))
    missing = sorted(f for f in _fields() if f not in keys)
    assert not missing, missing
