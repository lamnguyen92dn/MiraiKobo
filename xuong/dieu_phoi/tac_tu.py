"""Gọi tác tử không giao diện (Claude Code, Codex) cho một vai, có trần thời gian và ghi chi phí."""
from __future__ import annotations

import json
import subprocess
import time
from dataclasses import dataclass
from pathlib import Path

from xuong.chung import GOC

VAI = GOC / "xuong" / "vai"
NHAT_KY = GOC / "lo_trinh" / "phien"


@dataclass
class KetQua:
    van_ban: str
    chi_phi_usd: float
    giay: float
    nhat_ky: str
    ma_thoat: int


def lenh(vai: str, cau_hinh: dict) -> list[str]:
    v = cau_hinh["vai"][vai]
    hang = cau_hinh["hang"][v["hang"]]
    return [x.format(mo_hinh=v["mo_hinh"], so_luot=v["so_luot"], thu_muc=str(GOC)) for x in cau_hinh["lenh"][hang]]


def loi_nhac(vai: str, ngu_canh: str) -> str:
    """Lời nhắc = quy tắc chung (AGENTS.md) + lời nhắc của vai + bối cảnh của việc."""
    chung = (GOC / "AGENTS.md").read_text(encoding="utf-8")
    rieng = (VAI / f"{vai}.md").read_text(encoding="utf-8")
    return f"{chung}\n\n---\n\n{rieng}\n\n---\n\n# Bối cảnh lần chạy này\n\n{ngu_canh}\n"


def _doc_ket_qua(out: str) -> tuple[str, float]:
    """Claude --output-format json: một đối tượng có result, total_cost_usd.
    Codex --json: nhiều dòng sự kiện; lấy tin nhắn cuối của tác tử."""
    out = out.strip()
    try:
        d = json.loads(out)
        return str(d.get("result", "")), float(d.get("total_cost_usd") or 0.0)
    except json.JSONDecodeError:
        pass
    van_ban, chi_phi = "", 0.0
    for dong in out.splitlines():
        try:
            e = json.loads(dong)
        except json.JSONDecodeError:
            continue
        msg = e.get("msg", e)
        if isinstance(msg, dict):
            van_ban = msg.get("message") or msg.get("last_agent_message") or msg.get("text") or van_ban
            chi_phi = float(msg.get("total_cost_usd") or chi_phi)
    return van_ban or out[-20000:], chi_phi


def chay(vai: str, ngu_canh: str, cau_hinh: dict, ma: str, thu: bool = False) -> KetQua:
    cmd = lenh(vai, cau_hinh)
    prompt = loi_nhac(vai, ngu_canh)
    if thu:
        print(f"[thử] {vai}: {' '.join(cmd)}  (lời nhắc {len(prompt)} ký tự)")
        return KetQua("", 0.0, 0.0, "", 0)
    # Nhật ký phiên không vào kho mã (kho công khai): CI lưu thành artifact của lần chạy.
    NHAT_KY.mkdir(parents=True, exist_ok=True)
    nk = NHAT_KY / f"{time.strftime('%Y%m%d-%H%M%S')}-{ma}-{vai}.log"
    gioi_han = float(cau_hinh["ngan_sach"]["gio_moi_viec"]) * 3600
    t0 = time.time()
    try:
        p = subprocess.run(cmd, input=prompt, cwd=GOC, capture_output=True, text=True, encoding="utf-8", timeout=gioi_han)
        out, err, rc = p.stdout, p.stderr, p.returncode
    except subprocess.TimeoutExpired as e:
        out, err, rc = (e.stdout or ""), f"quá {gioi_han:.0f} giây", 124
        out = out.decode() if isinstance(out, bytes) else out
    giay = time.time() - t0
    nk.write_text(f"$ {' '.join(cmd)}\n\n--- stdout ---\n{out}\n--- stderr ---\n{err}\n", encoding="utf-8")
    van_ban, chi_phi = _doc_ket_qua(out)
    return KetQua(van_ban, chi_phi, giay, nk.relative_to(GOC).as_posix(), rc)


def doc_json_cuoi(van_ban: str) -> dict | None:
    """Lấy khối JSON cuối cùng (```json … ```) trong câu trả lời của tác tử."""
    phan = van_ban.split("```json")
    for khoi in reversed(phan[1:]):
        try:
            return json.loads(khoi.split("```", 1)[0])
        except json.JSONDecodeError:
            continue
    return None
