# Phiên bản đã khóa (01/10/2026)

| Thành phần | Phiên bản | Nguồn khóa |
|---|---|---|
| PostgreSQL + pgvector | `pgvector/pgvector:0.8.1-pg17@sha256:3e8b3adf…0b21` | `docker-compose.yml` |
| Python | 3.14.7 (Homebrew) | máy phát triển |
| Gói Python | xem `requirements.lock.txt` (cryptography 50.0.2 cho mã hóa khóa ký webhook, fastapi 0.142.2, psycopg 3.3.6, pydantic 2.13.5, httpx 0.28.1, uvicorn 0.54.0, pytest 9.1.1; playwright 1.63.0 cho kiểm thử UI) | `config/requirements.lock.txt` |
| Node.js | 24.21.0 | máy phát triển |
| Frontend | react 19.3.0, react-router-dom 7.18.4, vite 8.3.1, @vitejs/plugin-react 6.1.1, typescript 5.9.3 | `frontend/package.json` + `package-lock.json` |
| Model chat | `Qwen/Qwen3.8-27B-FP8` qua `https://stag-llm-gateway.cpc.vn/v1` | `config/app.example.env` |
| Embedding/Rerank | `BAAI/bge-m3` (1024 chiều), `BAAI/bge-reranker-v2-m3` (cùng gateway) | quan sát `/v1/models` 01/10/2026 |
| System prompt | `system_v3` (sha256 xem `backend/app/agent/prompts/CHANGELOG.md`) | mã nguồn |
| Ảnh Docker | `tthc-agent-backend:0.13.1`, `tthc-agent-web:0.12.0`, `tthc-mock-ngoai:0.3.1` (01/11/2026: plugin dữ liệu ngoài, webhook theo Standard Webhooks, khóa ký do quản trị tạo, trường bổ sung, gọi song song, gộp lưu ý trùng, quy tắc kết hợp, trợ lý khai báo, loại dữ liệu chuẩn do quản trị tạo, quy tắc cho mọi thủ tục có PluginHooks, đủ các mức, kho bí mật; migration 012–016, xem `docs/thiet_ke_plugin_rang_buoc.md`, `docs/chuan_plugin.md`). Từ 0.7.0: Harness 0.2.1-rc.5 (Node 24 + `@deepseek-ai/dsh` theo `config/dsh-rc5/package-lock.json`, SDK từ `backend/vendor/` kiểm SHA-256 qua `config/harness-requirements-docker.txt`) và máy chủ tự điền lại biểu mẫu đang mở khi tác tử sửa bản nháp (`tests/test_ui_refill.py`) | `docker-compose.yml`, `backend/Dockerfile` |
| DeepSeek Harness (từ 01/11/2026) | SDK 0.2.1rc5 dựng từ tag `dsh-v0.2.1-rc.5` (commit `b830ec95`), runtime `@deepseek-ai/dsh@0.2.1-rc.5` từ npm qua `DSH_BIN`; xem `config/harness-requirements.txt` | máy phát triển và ảnh Docker 0.7.0 |
| DeepSeek Harness (01/10–31/10/2026) | `deepseek-harness-sdk==0.1.5rc1` + `deepseek-harness-runtime-bin==0.1.5rc1` (runtime 0.1.5-rc.1), có SHA-256; khảo sát mã tại `639ed015` và tag `dsh-v0.1.5-rc.1` | `config/harness-requirements.txt`, `docs/harness.md` |

Ghi chú: `fastapi 0.142.2` kéo theo `opentelemetry-api` (chỉ API, không có SDK/exporter nên không gửi dữ liệu); ứng dụng không cấu hình exporter.
Không cài “latest” khi chạy nghiên cứu; cập nhật lock có chủ đích và ghi tại đây.
