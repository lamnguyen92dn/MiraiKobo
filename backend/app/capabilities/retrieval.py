"""Tìm capability theo metadata (tiêu đề, mô tả, ví dụ câu hỏi, từ khóa, từ đồng nghĩa) — bỏ dấu tiếng Việt, khớp
token + cụm từ. Chạy TRÊN danh mục đã lọc quyền (không đưa tên chức năng bị cấm vào xếp hạng). Không có bảng từ khóa
theo tính năng trong agent: mọi tín hiệu đến từ khai báo của module (DYN-16)."""
from __future__ import annotations

from ..text import fold, tokens

STOP = {"toi", "co", "khong", "nao", "cho", "cua", "la", "va", "the", "mot", "nhung", "duoc", "can", "muon", "minh", "em",
        "giup", "xem", "hay", "vui", "long", "ban", "nay", "do", "di", "a", "o", "voi", "khi", "thi", "ra", "len"}


def _keep(t: str) -> bool:
    # Số (ngày, tháng, năm, số lượng) không mang tín hiệu chức năng: "07/10/2026" không được khớp ví dụ có ngày của module khác.
    return t not in STOP and not t.isdigit()


def _toks(s: str) -> set[str]:
    return {t for t in tokens(s) if _keep(t)}


def _bigrams(s: str) -> set[str]:
    t = [x for x in tokens(s) if _keep(x)]
    return {f"{a} {b}" for a, b in zip(t, t[1:])}


def score(query: str, cap: dict) -> float:
    q, qb, qf = _toks(query), _bigrams(query), fold(query)
    if not q:
        return 0.0
    fields = [(cap.get("title", ""), 3.0), (" ".join(cap.get("keywords", [])), 2.5), (" ".join(cap.get("synonyms", [])), 2.5),
              (" ".join(cap.get("intent_examples", [])), 2.0), (cap.get("description", ""), 1.0)]
    s, strong, phrase_hit = 0.0, set(), False
    for text, w in fields:
        t, tb = _toks(text), _bigrams(text)
        s += w * len(q & t) / (len(q) ** 0.5)
        s += 1.5 * w * len(qb & tb)
        phrase_hit = phrase_hit or bool(qb & tb)
        if w >= 2.0:
            strong |= q & t
    for phrase in cap.get("keywords", []) + cap.get("synonyms", []):   # cụm từ khóa nhiều chữ nằm nguyên trong câu hỏi
        f = fold(phrase)
        if len(f) > 3 and f in qf:
            s += 3.0
            phrase_hit = True
    # Đủ tín hiệu: một cụm từ khớp nguyên, hoặc ≥ 2 từ (câu một từ: 1 từ) khớp ở tiêu đề/từ khóa/đồng nghĩa/ví dụ.
    # Một từ chung ("còn", "xem") khớp lẻ không đủ để coi là đúng chức năng.
    if not phrase_hit and len(strong) < min(2, len(q)):
        return 0.0
    return round(s, 3)


def rank(query: str, caps: list[dict], limit: int = 5, min_score: float = 1.0) -> list[tuple[float, dict]]:
    scored = sorted(((score(query, c), c) for c in caps), key=lambda x: (-x[0], x[1]["id"]))
    return [(s, c) for s, c in scored if s >= min_score][:limit]
