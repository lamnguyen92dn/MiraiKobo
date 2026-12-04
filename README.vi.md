[English](README.md) | **Tiếng Việt**

# Trợ lý hồ sơ hành chính nội bộ: gói triển khai

Ứng dụng web nội bộ có trợ lý trò chuyện ở khung bên phải. Trợ lý giúp người dùng lập và kiểm tra hồ sơ cho hai thủ tục:

- nghỉ phép, nghỉ việc riêng, nghỉ ốm hưởng bảo hiểm xã hội;
- đề nghị cấp, thay đổi, thu hồi quyền truy cập hệ thống. Ứng dụng chỉ tạo đề nghị, không đổi quyền thật.

Trợ lý mở đúng biểu mẫu, điền sẵn và giải thích kết quả kiểm tra theo quy tắc. Người dùng luôn là người bấm gửi. Trợ lý không có công cụ duyệt hồ sơ.

## 1. Đọc trước khi đưa người dùng thật vào

Bản này chạy ổn định ở mức thử nghiệm. Muốn dùng thật cần xử lý các điểm sau:

| Điểm | Hiện trạng | Việc cần làm |
|---|---|---|
| Tài khoản | Lần khởi động đầu, backend nạp 16 tài khoản mẫu từ `data/demo/fixtures.json`, dùng chung mật khẩu `demo123`. Ứng dụng chưa có chức năng quản lý tài khoản, đổi mật khẩu hay đăng nhập một lần. | Tối thiểu: sửa `demo_password` và danh sách `users` trong `fixtures.json` **trước lần khởi động đầu**. Lâu dài: nối SSO hoặc hệ thống nhân sự. |
| Dữ liệu nghiệp vụ | Đơn vị, hồ sơ nhân sự, lịch làm việc, sổ phép, lịch lễ, danh mục hệ thống và quyền đều là dữ liệu giả lập trong `fixtures.json`. | Thay bằng dữ liệu thật, hoặc nối nguồn thật qua plugin dữ liệu ngoài (mục 7). |
| Quy định | Hành động dựa trên bộ quy tắc giả định `APP_CONFIG_DEMO`. Nguồn QĐ 6395 có trong `policies/` nhưng chưa xác minh hiệu lực nên không làm căn cứ hành động. | Chuyên gia quy định rà và kích hoạt bộ quy tắc thật trên trang Chuyên gia. |
| Áp dụng quyền | Tài khoản `sim.provision` áp dụng quyền giả lập sau khi đề nghị được duyệt. | Nối hệ thống cấp quyền thật nếu cần, hoặc dừng ở bước đề nghị. |
| Runtime tác tử | DeepSeek Harness 0.2.1-rc.5, bản tiền phát hành (wheel SDK đặt sẵn ở `backend/vendor/`). | Theo dõi bản phát hành chính thức. Có thể chuyển `AGENT_RUNTIME=openai` (gọi thẳng gateway) nếu Harness gặp lỗi. |
| HTTPS | Container web phục vụ http ở cổng 80 bên trong. | Đặt sau proxy HTTPS của đơn vị và bật `COOKIE_SECURE=1` (mục 6). |

Danh sách đầy đủ các quyết định và khoảng trống: `docs/decisions_and_gaps.md`.

## 2. Thành phần

```text
docker-compose.yml   4 dịch vụ: db, backend, web, mock-ngoai (chỉ khi --profile demo)
.env.example         mẫu cấu hình nơi triển khai; chép thành .env
backend/             FastAPI (Python 3.14)
  app/domain/        máy trạng thái hồ sơ, kiểm tra nghỉ phép và quyền, lịch làm việc, bộ máy quy tắc
  app/services/      xác thực, hồ sơ (phân quyền, phiên bản), truy xuất quy định, lệnh giao diện, trò chuyện, nhật ký
  app/agent/         công cụ nghiệp vụ, runtime mock / openai / harness, prompt có phiên bản
  app/capabilities/  sổ đăng ký module (menu, công cụ, thủ tục); thêm chức năng mới theo khai báo ở đây
  app/plugins/       plugin dữ liệu ngoài, webhook, quy tắc kết hợp
  migrations/        SQL chạy tuần tự 001–017; initdb/ tạo CSDL kiểm thử
  sandbox_modules/   module mẫu (đặt phòng họp) minh họa cách thêm chức năng
  tests/             pytest
  vendor/            wheel DeepSeek Harness SDK 0.2.1rc5
frontend/            React 19 + TypeScript + Vite; dựng tĩnh rồi phục vụ bằng nginx, /api chuyển sang backend
mock_ngoai/          hai hệ thống ngoài giả lập (lịch công tác, ServiceDesk) để thử plugin
config/              danh sách gói đã khóa phiên bản, lockfile runtime dsh, mẫu khai báo plugin
data/demo/           dữ liệu khởi tạo (giả lập)
policies/            nguồn quy định, ứng viên quy tắc, bộ quy tắc APP_CONFIG_DEMO
docs/                kiến trúc, chuẩn plugin, Harness, chuyển động giao diện
```

Luồng mạng: trình duyệt chỉ nói chuyện với `web`. `web` chuyển `/api/` sang `backend`. Điểm `/mcp` của backend chỉ nhận kết nối loopback bên trong container, không công bố ra ngoài. Backend chỉ gọi LLM tới các máy trong `LLM_ALLOWED_HOSTS`, qua HTTPS, không có nhà cung cấp dự phòng bên ngoài.

## 3. Yêu cầu

- Docker Engine và Docker Compose v2 (đã kiểm cú pháp với Compose 5.6).
- Khi dựng image cần Internet: Docker Hub, PyPI, npm, kho gói Debian. Image nền khóa theo digest.
- Khi chạy cần tới được gateway LLM. Gateway CPC (`stag-llm-gateway.cpc.vn`) chỉ tới được trong mạng nội bộ hoặc qua VPN.
- Khóa API của gateway (`CPC_LLM_API_KEY`), lấy từ kho bí mật của đơn vị.

## 4. Triển khai lần đầu

```bash
cd /duong-dan/SanPham
cp .env.example .env
# Sửa .env: đặt POSTGRES_PASSWORD (chỉ chữ và số), WEB_BIND, WEB_PORT, địa chỉ LLM nếu khác mặc định.
# Nếu dùng thật: sửa data/demo/fixtures.json trước bước dưới (mục 1).

export CPC_LLM_API_KEY=...        # chỉ đặt trong phiên shell, không ghi vào tệp
docker compose up -d --build
docker compose logs -f backend    # lần đầu: chạy migration, nạp dữ liệu, tính embedding bge-m3
```

Trên Windows PowerShell:

```powershell
Copy-Item .env.example .env
$env:CPC_LLM_API_KEY = "..."
docker compose up -d --build
```

Kiểm tra sau khi chạy:

```bash
curl -s http://127.0.0.1:8080/api/system/status
```

Cần thấy `"app_env": "production"`, `"llm": {..., "secret_present": true, "state": "configured"}` và `embeddings.e` bằng `embeddings.n`. Sau đó mở `http://<WEB_BIND>:<WEB_PORT>` và đăng nhập (tài khoản mẫu: `data/demo/README.md`).

Lần khởi động đầu (CSDL trống), backend tự chạy migration và nạp dữ liệu khởi tạo. Các lần sau chỉ chạy migration còn thiếu và công bố danh mục module của bản mã hiện tại. Nếu thiếu khóa mà `AGENT_RUNTIME` là `harness` hoặc `openai`, backend dừng hẳn với mã 64 thay vì chạy âm thầm không có LLM.

## 5. Cấu hình

Đặt trong `.env`. Riêng `CPC_LLM_API_KEY` truyền qua biến môi trường khi chạy lệnh.

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `POSTGRES_PASSWORD` | (bắt buộc) | Mật khẩu CSDL. Chỉ chữ và số. Ghi vào volume ở lần khởi tạo đầu; đổi sau đó phải đổi cả trong CSDL. |
| `CPC_LLM_API_KEY` | (bắt buộc với harness/openai) | Khóa gateway LLM. Không ghi vào tệp. |
| `WEB_BIND`, `WEB_PORT` | `127.0.0.1`, `8080` | Địa chỉ và cổng mở giao diện web trên máy chủ. `0.0.0.0` để máy khác truy cập. |
| `DB_PORT` | `55432` | Cổng CSDL, chỉ trên loopback. Đổi nếu trùng với một bản khác đang chạy cùng máy. |
| `COOKIE_SECURE` | `0` | Đặt `1` khi truy cập qua HTTPS. Đặt `1` mà vẫn dùng http thì không đăng nhập được. |
| `AGENT_RUNTIME` | `harness` | `harness` (DeepSeek Harness, công cụ qua MCP), `openai` (vòng gọi công cụ trực tiếp tới gateway), `mock` (không LLM, chỉ để thử giao diện). |
| `LLM_BASE_URL`, `LLM_MODEL`, `LLM_ALLOWED_HOSTS` | gateway CPC, `Qwen/Qwen3.8-27B-FP8` | Máy chủ suy luận tương thích OpenAI. Tên máy của `LLM_BASE_URL` phải có trong `LLM_ALLOWED_HOSTS`. Gateway cần có `BAAI/bge-m3` và `BAAI/bge-reranker-v2-m3` cho truy xuất quy định. |
| `PROMPT_VERSION` | `system_v6` | Phiên bản prompt hệ thống (`backend/app/agent/prompts/`). |
| `HARNESS_REASONING_EFFORT` | trống | Mức suy nghĩ của mô hình khi chạy Harness. |
| `APP_ENV` | `production` | `production` khóa nút "Đặt lại dữ liệu demo" và chặn chế độ thực nghiệm. `demo` mở lại nút đặt lại, chỉ dùng khi trình diễn. |
| `RESET_DEMO_ON_START` | `0` | `1` sẽ **xóa sạch CSDL** và nạp lại dữ liệu mẫu mỗi lần backend khởi động. Không bật trên bản thật. |
| `TTHC_PLUGIN_HOSTS` | trống | Máy chủ ngoài mà plugin được phép gọi, dạng `ma=https://dia-chi-goc`, cách nhau bằng dấu phẩy. |
| `TTHC_PLUGIN_SECRET_<TÊN>` | trống | Bí mật plugin đặt qua biến môi trường. Cách khuyến nghị là kho bí mật trên trang Plugin. Thêm biến mới thì thêm dòng tương ứng vào `docker-compose.yml`. |
| `TTHC_ATTACH_LINK_HOSTS` | Google Docs/Drive, OneDrive, SharePoint | Tên miền được phép đọc khi người dùng dán liên kết tài liệu vào khung trợ lý. Đặt rỗng để tắt. |
| `SANPHAM_TAG` | `2026.12.04` | Nhãn image khi dựng. |

Các biến khác của backend (thời gian chờ, số lần thử lại, số bước công cụ tối đa) có giá trị mặc định trong `backend/app/config.py` và mô tả trong `config/app.example.env`.

## 6. Mở cho mạng nội bộ và HTTPS

Cách khuyến nghị: giữ `WEB_BIND=127.0.0.1`, đặt proxy HTTPS của đơn vị (nginx, IIS, Traefik) trước cổng `WEB_PORT`, rồi đặt `COOKIE_SECURE=1`. Proxy cần chuyển tiếp header `Host` và `X-Forwarded-For`, và cho thời gian chờ đọc từ 300 giây trở lên vì một lượt trợ lý có thể kéo dài.

Nếu chưa có proxy, đặt `WEB_BIND=0.0.0.0` để máy khác truy cập trực tiếp qua http, và giữ `COOKIE_SECURE=0`.

## 7. Plugin dữ liệu ngoài

Plugin cho phép đối chiếu hồ sơ với hệ thống khác (ví dụ lịch công tác, ServiceDesk) trước khi gửi. Quản trị viên khai báo plugin trên trang `/quan-tri/plugin` theo chế độ từng bước hoặc nhờ trợ lý soạn nháp. Kích hoạt luôn do người bấm.

1. Thêm máy chủ của hệ thống ngoài vào `TTHC_PLUGIN_HOSTS` rồi tạo lại backend (mục 8).
2. Tạo bí mật kết nối trên trang Plugin, mục Bí mật kết nối.
3. Khai báo plugin. Chuẩn khai báo: `docs/chuan_plugin.md`. Mẫu: `config/plugin_mau/`.

Thử với hệ thống giả lập: bỏ dấu `#` ở khối cuối `.env.example` khi chép sang `.env`, rồi chạy `docker compose --profile demo up -d --build`.

## 8. Vận hành

```bash
docker compose ps
docker compose logs -f backend
docker compose restart backend
docker compose down                 # dừng, giữ dữ liệu trong volume
```

Lưu ý quan trọng: mọi lệnh `docker compose up` có tạo lại backend phải có `CPC_LLM_API_KEY` trong môi trường. Nếu thiếu, backend dừng và báo lỗi. Khi chỉ cập nhật giao diện, dùng `--no-deps` để không đụng backend:

```bash
docker compose up -d --build --no-deps web
```

Cập nhật mã backend: sao lưu CSDL (mục 9), thay mã, rồi `CPC_LLM_API_KEY=... docker compose up -d --build backend`. Migration mới tự chạy khi backend khởi động. Nếu khóa đang nằm trong container cũ mà không có sẵn trong phiên shell, đọc ra ngay trong lệnh, không in và không lưu:

```bash
CPC_LLM_API_KEY="$(docker exec sanpham-backend printenv CPC_LLM_API_KEY)" docker compose up -d --build backend
```

Lệnh quản trị trong container backend:

```bash
docker exec sanpham-backend python -m app.cli status   # trạng thái CSDL và quy định
docker exec sanpham-backend python -m app.cli embed    # tính lại embedding cho đoạn quy định
```

`python -m app.cli seed` xóa sạch CSDL và nạp lại dữ liệu mẫu. Chỉ dùng khi chủ ý làm lại từ đầu, và sao lưu trước.

## 9. Sao lưu và khôi phục

Cần sao lưu hai thứ: CSDL và volume khóa chủ plugin (`sanpham_pluginkeys`). Khóa chủ mã hóa các khóa ký webhook và các bí mật kết nối lưu trong CSDL. Mất volume này thì những giá trị đó không giải mã được nữa, phải tạo lại hết. Bản sao lưu khóa chủ cần cất riêng, không để cùng chỗ với bản sao lưu CSDL.

```bash
mkdir -p backups
# CSDL
docker exec sanpham-db pg_dump -U tthc -d tthc -Fc > backups/tthc-$(date +%Y%m%d-%H%M).dump
# Khóa chủ plugin
docker run --rm -v sanpham_pluginkeys:/k:ro -v "$PWD/backups":/b alpine tar czf /b/pluginkeys-$(date +%Y%m%d-%H%M).tgz -C /k .
```

Khôi phục CSDL (dừng backend trước):

```bash
docker compose stop backend
docker exec -i sanpham-db pg_restore -U tthc -d tthc --clean --if-exists < backups/tthc-YYYYMMDD-HHMM.dump
CPC_LLM_API_KEY=... docker compose up -d backend
```

Trên Windows PowerShell, chuyển hướng `>` có thể đổi mã hóa tệp nhị phân. Khi đó chạy `pg_dump` với `-f /tmp/tthc.dump` trong container rồi lấy ra bằng `docker cp sanpham-db:/tmp/tthc.dump backups/`.

## 10. Kiểm thử và môi trường phát triển

Cần Python 3.14, Node 24, Java 21 (cho ca đọc PDF). CSDL lấy từ chính `docker compose up -d db`; CSDL `tthc_test` được tạo sẵn khi khởi tạo volume.

```bash
# Backend
cd backend
python -m venv .venv
.venv/bin/pip install -r ../config/requirements.lock.txt
.venv/bin/pip install --no-deps vendor/deepseek_harness_sdk-0.2.1rc5-py3-none-any.whl   # chỉ khi chạy runtime harness
TEST_DATABASE_URL=postgresql://tthc:<POSTGRES_PASSWORD>@127.0.0.1:55432/tthc_test .venv/bin/python -m pytest -q

# Frontend
cd ../frontend
npm ci
npm run typecheck && npm run test:unit && npm run build
npm run dev                          # http://127.0.0.1:5173, chuyển /api sang backend dev (VITE_API_TARGET)
```

Trên Windows, thay `.venv/bin/` bằng `.venv\Scripts\`. pytest xóa và nạp lại `tthc_test` ở mỗi lượt, không đụng CSDL `tthc` của ứng dụng. `tests/test_live_gateway.py` gọi LLM thật và cần `KEEP_LLM_KEY=1 CPC_LLM_API_KEY=...`.

Chạy backend dev không qua Docker (runtime mock, không cần khóa):

```bash
cd backend
DATABASE_URL=postgresql://tthc:<POSTGRES_PASSWORD>@127.0.0.1:55432/tthc_dev APP_ENV=demo AGENT_RUNTIME=mock \
  .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

CSDL `tthc_dev` phải tạo trước (`docker exec sanpham-db createdb -U tthc tthc_dev`) và nạp bằng `python -m app.cli seed` với cùng `DATABASE_URL`. Không trỏ bản dev vào CSDL `tthc` đang phục vụ người dùng.

## 11. Tài liệu kèm theo

- `docs/architecture.md`: kiến trúc, hợp đồng API, máy trạng thái hồ sơ.
- `docs/chuan_plugin.md`, `docs/thiet_ke_plugin_rang_buoc.md`: plugin dữ liệu ngoài và quy tắc ràng buộc.
- `docs/harness.md`: tích hợp DeepSeek Harness qua MCP.
- `docs/ui_motion.md`: chuyển động thao tác của trợ lý trên giao diện.
- `docs/decisions_and_gaps.md`: quyết định triển khai và khoảng trống.
- `config/VERSIONS.md`: phiên bản đã khóa.
- `data/demo/README.md`: tài khoản mẫu và tình huống thử.
