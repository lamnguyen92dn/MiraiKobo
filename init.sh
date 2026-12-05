#!/usr/bin/env bash
# Dựng môi trường làm việc cho tác tử: CSDL, phụ thuộc, dữ liệu mẫu, kiểm thử khói.
# Chạy từ gốc kho mã. Dùng lại được: chạy nhiều lần không hỏng gì.
set -euo pipefail
cd "$(dirname "$0")"

echo "== CSDL"
if [ -z "${TEST_DATABASE_URL:-}" ]; then
  [ -f .env ] || { cp config/app.example.env .env 2>/dev/null || true; }
  docker compose up -d db
  for _ in $(seq 1 60); do docker compose exec -T db pg_isready -U tthc -d tthc >/dev/null 2>&1 && break; sleep 1; done
  export TEST_DATABASE_URL="postgresql://tthc:${POSTGRES_PASSWORD:-tthc_demo_only}@127.0.0.1:${DB_PORT:-55432}/tthc_test"
fi

echo "== Backend"
cd backend
[ -d .venv ] || python3 -m venv .venv
PY=.venv/bin/python; [ -x "$PY" ] || PY=.venv/Scripts/python.exe
"$PY" -m pip install -q -r ../config/requirements.lock.txt
"$PY" -m pip install -q --no-deps vendor/deepseek_harness_sdk-0.2.1rc5-py3-none-any.whl
cd ..

echo "== Frontend"
(cd frontend && npm ci --no-audit --no-fund >/dev/null)

echo "== Kiểm thử khói"
(cd backend && TEST_DATABASE_URL="$TEST_DATABASE_URL" "$PY" -m pytest -q -x tests/test_logic_spec.py)
(cd frontend && npm run -s typecheck)
python3 -m xuong.cong.ma_bam kiem

echo "Sẵn sàng. TEST_DATABASE_URL=$TEST_DATABASE_URL"
