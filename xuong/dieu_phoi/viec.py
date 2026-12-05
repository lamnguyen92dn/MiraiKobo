"""Tệp việc: exec-plans/active/<mã>.md, phần đầu TOML giữa hai dòng "+++", sau đó là kế hoạch thực thi.

+++
ma = "G0-003"
giai_doan = "G0"
tieu_de = "Hàng đợi việc nền: bảng jobs và worker"
ma_nt = ["NT-G0-07"]
pham_vi = ["backend/app/jobs/**", "backend/migrations/018_*.sql", "backend/tests/test_jobs*.py"]
can_truoc = ["G0-001"]
trang_thai = "cho"
so_lan_truot = 0
pr = 0
chi_phi_usd = 0.0
phan_hoi = ""
+++
## Mục tiêu …
"""
from __future__ import annotations

import json
import tomllib
from dataclasses import asdict, dataclass, field
from pathlib import Path

from xuong.chung import GOC

ACTIVE = GOC / "exec-plans" / "active"
COMPLETED = GOC / "exec-plans" / "completed"

# nhap → (kiểm kế hoạch) → cho → viet_kiem_thu → lap_trinh → cho_cong → danh_gia → xong
# trượt: → lap_trinh (so_lan_truot + 1); quá ngưỡng → ket → trọng tài; cần người → cho_nguoi; bị thay thế → huy
TRANG_THAI = ["nhap", "cho", "viet_kiem_thu", "lap_trinh", "cho_cong", "danh_gia", "xong", "ket", "cho_nguoi", "huy"]


@dataclass
class Viec:
    ma: str
    giai_doan: str
    tieu_de: str
    ma_nt: list[str] = field(default_factory=list)
    pham_vi: list[str] = field(default_factory=list)
    can_truoc: list[str] = field(default_factory=list)
    trang_thai: str = "nhap"
    so_lan_truot: int = 0
    pr: int = 0
    chi_phi_usd: float = 0.0
    phan_hoi: str = ""
    than: str = ""
    duong_dan: str = ""

    @property
    def nhanh(self) -> str:
        return f"xuong/{self.ma}"


def _gia_tri(v) -> str:
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return repr(v)
    return json.dumps(v, ensure_ascii=False)


def doc_viec(p: Path) -> Viec:
    text = p.read_text(encoding="utf-8")
    if not text.startswith("+++"):
        raise ValueError(f"{p}: thiếu phần đầu +++")
    _, dau, than = text.split("+++", 2)
    d = tomllib.loads(dau)
    if d.get("trang_thai", "nhap") not in TRANG_THAI:
        raise ValueError(f"{p}: trạng thái lạ {d.get('trang_thai')}")
    v = Viec(**{k: d[k] for k in d if k in Viec.__dataclass_fields__})
    v.than = than.lstrip("\n")
    v.duong_dan = p.relative_to(GOC).as_posix() if p.is_relative_to(GOC) else str(p)
    return v


def ghi_viec(v: Viec, thu_muc: Path | None = None) -> Path:
    thu_muc = thu_muc or (COMPLETED if v.trang_thai in ("xong", "huy") else ACTIVE)
    p = thu_muc / f"{v.ma}.md"
    for cu in (ACTIVE / f"{v.ma}.md", COMPLETED / f"{v.ma}.md"):
        if cu != p and cu.exists():
            cu.unlink()
    d = {k: x for k, x in asdict(v).items() if k not in ("than", "duong_dan")}
    dau = "\n".join(f"{k} = {_gia_tri(x)}" for k, x in d.items())
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(f"+++\n{dau}\n+++\n{v.than}", encoding="utf-8")
    v.duong_dan = p.relative_to(GOC).as_posix() if p.is_relative_to(GOC) else str(p)
    return p


def tat_ca_viec() -> list[Viec]:
    ds = []
    for td in (ACTIVE, COMPLETED):
        ds += [doc_viec(p) for p in sorted(td.glob("*.md")) if p.name != "README.md"]
    return ds
