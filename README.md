# MiraiKobo

Nền tảng quản trị dữ liệu, quy trình và kho tính năng dạng mô-đun dành cho doanh nghiệp.

## Kiến trúc hệ thống

| Thành phần | Công nghệ | Đường dẫn |
|---|---|---|
| **Frontend** | React 19 · Vite 8 · Tailwind CSS v4 · Chart.js · Motion (`motion/react`) | [frontend/](file:///d:/SanPham/frontend) |
| **Backend** | Rust · Actix-web 4 · Tokio · SQLx 0.8 · Argon2id · HMAC-SHA256 | [backend/](file:///d:/SanPham/backend) |
| **Cơ sở dữ liệu** | PostgreSQL 17 (`APP_ENV=production` bắt buộc có `DATABASE_URL`; local dev hỗ trợ fallback) | [backend/migrations/](file:///d:/SanPham/backend/migrations) |
| **Triển khai & CI** | Docker Compose (`db` + `backend` + `web` Nginx) · GitHub Actions | [docker-compose.yml](file:///d:/SanPham/docker-compose.yml) |

## Nguyên tắc kiến trúc nổi bật

- **Kho tính năng độc lập & Đồ thị phụ thuộc ([ADR 0017](docs/adr/0017-tinh-nang-doc-lap-va-do-thi-phu-thuoc.md)):** Không dùng gói gộp `"Bộ Giao việc"`. Toàn bộ 14 tính năng là gói độc lập ngang hàng khai báo rõ `requires` (phụ thuộc bắt buộc), `enhances` (liên kết mở rộng tùy chọn), hỗ trợ cài theo thứ tự tô-pô (`install_dependencies: true`), bảo vệ tắt ngược (`cascade: true`) và phân quyền gói theo đơn vị (`PUT /api/packs/{code}/assignments`).
- **Biểu đồ & So sánh bằng Chart.js ([ADR 0018](docs/adr/0018-dung-chartjs-cho-toan-bo-bieu-do.md)):** Toàn bộ biểu đồ cột, thanh ngang, vành khuyên, đường xu hướng và so sánh đa chuỗi dùng `chart.js` thông qua lớp bọc chuẩn `frontend/src/shared/charts.jsx`.
- **Motion Design System ([ADR 0019](docs/adr/0019-motion-design-system-enterprise.md)):** Chuyển động chuẩn Modern Enterprise SaaS bằng `motion/react` (`frontend/src/shared/motion.jsx`), ưu tiên `transform`/`opacity` và hỗ trợ `prefers-reduced-motion`.
- **Bảo mật sản xuất:** Băm mật khẩu **Argon2id**, cookie phiên `HttpOnly` + bảo vệ **CSRF (`X-CSRF-Token`)**, giới hạn tần suất đăng nhập (`429`), phân quyền **RBAC** (admin / approver / user), chữ ký **HMAC-SHA256** cho Webhook, và security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).
- **LangBot là gói độc lập trong Kho tính năng:** Không tích hợp Trợ lý AI vào lõi; LangBot kết nối ứng dụng chat (Telegram, Discord, Slack, Lark, DingTalk, WeCom) qua CLI `lbctl`.
- **An toàn dữ liệu & phê duyệt ([ADR 0004](docs/adr/0004-luong-tu-dong-khong-duyet-thay-nguoi.md), [ADR 0005](docs/adr/0005-ket-noi-ngoai-chi-doc.md)):** Kết nối ngoài chỉ đọc; tự động hóa không bao giờ duyệt thay người; duyệt đề xuất/hồi tố/gia hạn/hoàn thành thực thi side effect nghiệp vụ trực tiếp trong PostgreSQL và ghi `audit_events`.

## Khởi chạy nhanh

### 1. Chạy phát triển cục bộ (không cần PostgreSQL)

**Backend Rust (`http://127.0.0.1:8000`):**
```powershell
cd backend
cargo run
```

**Frontend Vite (`http://127.0.0.1:5173`):**
```powershell
cd frontend
npm install
npm run dev
```

### 2. Triển khai sản xuất bằng Docker Compose (kèm PostgreSQL 17)

```powershell
docker compose up --build -d
# Ứng dụng chạy tại http://127.0.0.1:8080
```

## Tài khoản mẫu

Mật khẩu chung: `miraikobo123`

| Tài khoản | Họ tên | Vai trò / Đơn vị |
|---|---|---|
| `quan.tm` | Trần Minh Quân | Quản trị hệ thống · Phòng CNTT |
| `an.nv` | Nguyễn Văn An | Trưởng phòng · Phòng Tổng hợp |
| `ha.pt` | Phạm Thu Hà | Chuyên viên · Phòng Tổng hợp |
| `bao.tq` | Trần Quốc Bảo | Giám đốc · Ban Giám đốc |

## API chính (Rust Backend)

- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me`
- `GET /api/workspace`, `GET/PUT /api/menu`, `GET /api/search?q=...`, `GET /api/audit`, `GET /api/health`, `GET /api/registries`
- `GET /api/packs`, `POST /api/packs/{code}/install`, `POST /api/packs/{code}/toggle`, `GET /api/packs/langbot/status`
- `GET/POST /api/data-sources`, `DELETE /api/data-sources/{id}`
- `GET/POST /api/tables`, `GET /api/tables/{id}`, `POST /api/tables/{id}/rows`, `PATCH/DELETE /api/tables/{id}/rows/{row_id}`
- `GET/POST /api/tasks`, `PATCH/DELETE /api/tasks/{id}`
- `GET/POST /api/approvals`, `POST /api/approvals/{id}/decide`
- `GET/POST /api/webhooks`, `PATCH/DELETE /api/webhooks/{id}`

## Kiểm thử & Xác minh

```powershell
# 1. Backend Rust clippy (0 warnings) + unit + PostgreSQL 17 integration tests
cd backend
cargo clippy --all-targets -- -D warnings
cargo test -- --nocapture

# 2. Frontend unit tests (Vitest) & production build
cd frontend
npm test
npm run build

# 3. Playwright E2E trên Docker Compose Staging (http://127.0.0.1:8080)
cd frontend
$env:E2E_BASE_URL = "http://127.0.0.1:8080"
npm run test:e2e
```
