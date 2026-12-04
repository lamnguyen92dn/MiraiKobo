#!/bin/sh
# Khởi động backend trong Docker: chờ DB, seed lần đầu (CSDL trống), tính embedding nếu có secret, rồi chạy uvicorn.
set -e
# Runtime cần LLM mà thiếu key → dừng hẳn (tránh chạy âm thầm khi `docker compose up` quên truyền key).
case "${AGENT_RUNTIME:-mock}" in
  harness|openai)
    if [ -z "${CPC_LLM_API_KEY:-}" ]; then
      echo "LỖI: AGENT_RUNTIME=${AGENT_RUNTIME} nhưng thiếu CPC_LLM_API_KEY. Chạy: CPC_LLM_API_KEY=... docker compose up -d backend" >&2
      exit 64
    fi ;;
esac
python - <<'PY'
import time, psycopg, os
url = os.environ["DATABASE_URL"]
for i in range(60):
    try:
        with psycopg.connect(url) as c:
            has = c.execute("SELECT to_regclass('public.users') IS NOT NULL").fetchone()[0]
        break
    except Exception:
        time.sleep(1)
else:
    raise SystemExit("Không kết nối được DB")
if not has or os.environ.get("RESET_DEMO_ON_START") == "1":
    from app.seed import seed
    print("seed:", seed(url), flush=True)
else:
    from app.migrate import migrate
    print("migrate:", migrate(url), flush=True)
# Deploy = publish catalog module của bản mã này (nguyên tử; không đổi → unchanged; lỗi → giữ bản active cũ).
from app.capabilities import catalog
from app.db import close_pool
print("catalog:", catalog.publish_tx(by="deploy", note="docker entrypoint"), flush=True)
close_pool()
if os.environ.get("CPC_LLM_API_KEY"):
    with psycopg.connect(url) as c:
        n = c.execute("SELECT count(*) FROM policy_chunks WHERE embedding IS NULL").fetchone()[0]
    if n:
        try:
            from app.services.policy import embed_all
            print("embed:", embed_all(), flush=True)
        except Exception as e:
            print("embed lỗi (RAG dùng từ khóa):", type(e).__name__, flush=True)
    from app.db import close_pool
    close_pool()
PY
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --proxy-headers
