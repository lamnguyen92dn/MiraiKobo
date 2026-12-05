"""Plugin pytest cho kiểm thử nghiệm thu (kế hoạch 13.2).

Kiểm thử ghi mã NT bằng marker:  @pytest.mark.nt("NT-G0-07")

Chọn kiểm thử chạy theo lo_trinh/yeu_cau.json:
- mã đã "dat", "hong" hay "can_kiem_lai": luôn chạy (hồi quy);
- mã đang làm: chạy khi có trong biến XUONG_NT_DANG_LAM (CI của PR đặt theo việc);
- mã chưa tới lượt: bỏ qua, để nhánh chính luôn xanh;
- XUONG_CHAY_TAT_CA=1: chạy hết (CI ghi kết quả trên nhánh chính).
Mỗi kiểm thử được ghi thuộc tính "nt" vào JUnit để ghi_ket_qua đọc.
"""
from __future__ import annotations

import json
import os
from pathlib import Path

import pytest

YEU_CAU = Path(__file__).resolve().parents[1] / "lo_trinh" / "yeu_cau.json"
LUON_CHAY = {"dat", "hong", "can_kiem_lai"}


def pytest_configure(config):
    config.addinivalue_line("markers", "nt(*ma): mã nghiệm thu mà kiểm thử này chứng minh")


def _trang_thai() -> dict:
    if not YEU_CAU.exists():
        return {}
    return {k: v["trang_thai"] for k, v in json.loads(YEU_CAU.read_text(encoding="utf-8"))["muc"].items()}


def pytest_collection_modifyitems(config, items):
    tt = _trang_thai()
    dang_lam = {m.strip() for m in os.environ.get("XUONG_NT_DANG_LAM", "").split(",") if m.strip()}
    tat_ca = os.environ.get("XUONG_CHAY_TAT_CA") == "1"
    la: list[str] = []
    for item in items:
        ma = [m for mk in item.iter_markers("nt") for m in mk.args]
        if not ma:
            continue
        for m in ma:
            item.user_properties.append(("nt", m))
        la += [f"{item.nodeid}: {m}" for m in ma if m not in tt]
        if tat_ca or any(tt.get(m) in LUON_CHAY or m in dang_lam for m in ma):
            continue
        item.add_marker(pytest.mark.skip(reason=f"{', '.join(ma)} chưa tới lượt"))
    if la:
        raise pytest.UsageError("Kiểm thử ghi mã NT không có trong đặc tả:\n  " + "\n  ".join(la))
