"""Hàm dùng chung của xưởng. Chỉ dùng thư viện chuẩn."""
from __future__ import annotations

import fnmatch
import json
import re
import subprocess
import tomllib
from pathlib import Path

GOC = Path(__file__).resolve().parents[1]

# Mã nghiệm thu: NT-<màn hoặc giai đoạn>-<số>. Ví dụ NT-2d-05, NT-G7-08, NT-LT-03, NT-GV-01.
MA_NT = re.compile(r"\bNT-(?:[0-9][a-z]|G[0-9]|GV|LT)-\d{2}\b")

YEU_CAU = GOC / "lo_trinh" / "yeu_cau.json"
DO_THI = GOC / "lo_trinh" / "do_thi.json"
KHOA = GOC / "lo_trinh" / "khoa_kiem_thu.json"
CAU_HINH = GOC / "xuong" / "cau_hinh.toml"


def doc_json(p: Path, mac_dinh=None):
    if not p.exists():
        return mac_dinh
    return json.loads(p.read_text(encoding="utf-8"))


def ghi_json(p: Path, du_lieu) -> None:
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(du_lieu, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def doc_cau_hinh(p: Path = CAU_HINH) -> dict:
    return tomllib.loads(p.read_text(encoding="utf-8"))


def khop(duong_dan: str, mau: list[str]) -> bool:
    """So đường dẫn (dấu /) với các mẫu; ** khớp qua nhiều thư mục."""
    d = duong_dan.replace("\\", "/")
    return any(fnmatch.fnmatchcase(d, m.replace("**", "*")) for m in mau)


def git(*args: str, cwd: Path = GOC) -> str:
    return subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True, text=True, encoding="utf-8").stdout


def tep_doi(base: str, cwd: Path = GOC) -> list[tuple[str, str]]:
    """Các tệp đổi so với base: [(trạng thái, đường dẫn)], trạng thái A/M/D/R…"""
    out = git("diff", "--name-status", "--find-renames", f"{base}...HEAD", cwd=cwd)
    kq = []
    for dong in out.splitlines():
        phan = dong.split("\t")
        if not phan or not phan[0]:
            continue
        tt = phan[0][0]
        kq.append((tt, phan[-1]))
        if tt == "R":
            kq.append(("D", phan[1]))
    return kq


def nhan_pr() -> set[str]:
    """Nhãn của PR, CI đưa vào biến NHAN_PR (cách nhau bằng dấu phẩy)."""
    import os
    return {n.strip() for n in os.environ.get("NHAN_PR", "").split(",") if n.strip()}
