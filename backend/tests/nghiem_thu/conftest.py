"""Kiểm thử nghiệm thu: chọn kiểm thử theo trạng thái mã NT (xem xuong/pytest_nt.py).

Fixture dùng chung (CSDL mẫu, Api) lấy từ backend/tests/conftest.py.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))

from xuong.pytest_nt import pytest_collection_modifyitems, pytest_configure  # noqa: E402,F401
