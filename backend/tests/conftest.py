import os

os.environ["APP_ENV"] = "test"
os.environ["DATABASE_URL"] = os.environ.get("TEST_DATABASE_URL", "postgresql://tthc:tthc_demo_only@127.0.0.1:55432/tthc_test")
os.environ["AGENT_RUNTIME"] = "mock"
# Khóa chủ mã hóa khóa ký webhook (chỉ cho kiểm thử; máy chủ thật dùng tệp hoặc biến riêng).
os.environ["TTHC_PLUGIN_KEY_ENCRYPTION_KEY"] = "dGh0Yy10ZXN0LW1hc3Rlci1rZXktMzItYnl0ZXMhISE="
os.environ.pop("CPC_LLM_API_KEY", None) if os.environ.get("KEEP_LLM_KEY") != "1" else None

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import db  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import seed  # noqa: E402

# Thời điểm cố định CHỈ dùng cho kiểm thử (tái lập ca demo), không phải đồng hồ hệ thống.
TEST_NOW = "2026-10-01T09:00:00+07:00"


@pytest.fixture(autouse=True)
def fresh_db():
    db.close_pool()
    seed(os.environ["DATABASE_URL"])
    with db.tx() as conn:
        conn.execute("UPDATE app_clock SET fixed_at=%s, note='test fixture' WHERE id=1", (TEST_NOW,))
    yield
    db.close_pool()


def set_clock(ts: str = TEST_NOW) -> None:
    """Chỉ dùng trong test (APP_ENV=test): đặt đồng hồ nghiệp vụ cố định."""
    with db.tx() as conn:
        conn.execute("UPDATE app_clock SET fixed_at=%s, note='test fixture' WHERE id=1", (ts,))


class Api:
    def __init__(self, username: str):
        self.c = TestClient(app)
        r = self.c.post("/api/auth/login", json={"username": username, "password": "demo123"})
        assert r.status_code == 200, r.text
        self.csrf = r.json()["csrf_token"]
        self.user = r.json()["user"]

    def get(self, url, **kw):
        return self.c.get(url, **kw)

    def post(self, url, json=None, headers=None):
        return self.c.post(url, json=json or {}, headers={"X-CSRF-Token": self.csrf, **(headers or {})})

    def patch(self, url, json=None):
        return self.c.patch(url, json=json or {}, headers={"X-CSRF-Token": self.csrf})

    # tiện ích nghiệp vụ
    def new_leave(self, **data):
        # Từ APP_CONFIG_DEMO@v5 địa điểm bắt buộc với phép năm/việc riêng (RUI-19). Ca không kiểm tra địa điểm dùng giá trị
        # danh mục mặc định; ca kiểm tra thiếu địa điểm truyền location_id=None tường minh.
        if data.get("leave_type") in ("ANNUAL", "PERSONAL_PAID"):
            data.setdefault("location_id", "LOC-NOI-TINH")
        data = {k: v for k, v in data.items() if v is not None}
        r = self.post("/api/requests", {"procedure": "leave", "data": data, "mode": "A"})
        assert r.status_code == 200, r.text
        return r.json()

    def approve_all(self_or_none, api, owner, rid):
        """Duyệt hết các bước của tuyến hiện tại (tuyến nghỉ hai cấp từ v5)."""
        ids = {"u_ld01": "ld.hoa", "u_ld02": "ld.khanh", "u_ld03": "ld.tuan", "u_gd01": "giamdoc", "u_pgd01": "phogiamdoc",
               "u_ht01": "ht.owner", "u_at01": "cv.attt"}
        last = None
        while True:
            cur = owner.get(f"/api/requests/{rid}").json()
            if cur["status"] != "UNDER_REVIEW":
                return last
            ap = api(ids[cur["route"][cur["route_step"] - 1]["approver_id"]])
            last = ap.post(f"/api/approvals/{rid}/decide", {"decision": "APPROVE", "expected_version": cur["version"]})
            if last.status_code != 200:
                return last

    def submit(self, req, key="k1"):
        return self.post(f"/api/requests/{req['id']}/submit", {"expected_version": req["version"]}, {"Idempotency-Key": key})


@pytest.fixture
def api():
    return Api
