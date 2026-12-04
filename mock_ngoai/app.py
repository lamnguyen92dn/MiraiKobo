"""Máy chủ HTTP cho hai hệ thống ngoài giả lập (xem he_thong.py). Chạy: uvicorn app:app --port 9100"""
from fastapi import Body, FastAPI, Request
from fastapi.responses import JSONResponse

from he_thong import emit_trip, handle, set_secret

app = FastAPI(title="Hệ thống ngoài giả lập (lịch công tác, ServiceDesk)")


@app.post("/lich-cong-tac/admin/phat-su-kien")
def phat_su_kien(b: dict = Body(...)):
    """Trình diễn: giả lập hệ thống lịch công tác có thay đổi và chủ động gửi webhook. Body: {"type": "trip.updated"|"trip.deleted", "trip": {...}}
    Hàm đồng bộ (chạy ở luồng riêng) để máy chủ giả lập vẫn trả lời được lời gọi API của ứng dụng trong lúc chờ gửi webhook."""
    return JSONResponse(emit_trip(b.get("type", "trip.updated"), b["trip"]))


@app.post("/lich-cong-tac/admin/khoa-ky")
def khoa_ky(b: dict = Body(...)):
    """Trình diễn: dán khóa ký do quản trị TTHC tạo (whsec_...). Trả dấu vân tay để đối chiếu với trang Plugin."""
    return JSONResponse(set_secret(str(b.get("secret", ""))))


@app.api_route("/{path:path}", methods=["GET", "POST"])
async def any_route(path: str, request: Request):
    body = None
    if request.method == "POST":
        try:
            body = await request.json()
        except ValueError:
            body = None
    status, data = handle(request.method, "/" + path, dict(request.query_params), dict(request.headers), body)
    return JSONResponse(data, status_code=status)
