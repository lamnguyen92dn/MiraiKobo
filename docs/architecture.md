# Kiến trúc và hợp đồng (bản đang chạy, 01/10/2026)

Runtime Harness: xem `docs/harness.md` (MCP bridge, env tối thiểu, cây plugin, egress).

```mermaid
flowchart LR
  B[Trình duyệt: React<br/>menu · biểu mẫu · chat bên phải] -- cookie phiên + CSRF --> API[FastAPI /api]
  API --> AUTH[Phiên server<br/>Principal]
  API --> CHAT[services/chat<br/>chế độ A/B/C/C0]
  CHAT --> RT{AgentRuntime}
  RT --> MOCK[mock-rule-nlu<br/>không LLM]
  RT --> OAI[openai-direct<br/>tool loop ≤8 bước]
  RT --> HAR[deepseek-harness 0.1.5<br/>profile sdk-minimal+tthc]
  HAR -- MCP /mcp token --> TOOLS
  HAR -- llm-pi-ai cpc-vllm --> GW
  OAI -- HTTPS allowlist --> GW[Gateway CPC<br/>LiteLLM → Qwen3.8-27B-FP8]
  RT --> TOOLS[agent/tools: registry nghiệp vụ<br/>không submit/approve/shell/URL]
  TOOLS --> REQ[services/requests<br/>ACL đối tượng · version · idempotency]
  TOOLS --> POL[services/policy RAG<br/>lọc quyền + hiệu lực trước LLM]
  TOOLS --> UI[services/ui_commands<br/>allowlist màn hình + ACK]
  REQ --> GATE[domain: leave_gate / access_gate<br/>work_calendar · rules_engine giới hạn]
  GATE --> RS[(rule_sets active<br/>APP_CONFIG_DEMO@v1)]
  POL --> EMB[bge-m3 qua gateway] 
  REQ --> DB[(PostgreSQL 17 + pgvector)]
  API --> APPR[Phê duyệt người: /api/approvals]
  APPR --> REQ
  SIM[sim.provision] --> PROV[/api/provisioning: APPLIED_SIMULATED/]
  API --> AUD[(audit_events)]
```

## Hai đường từ nội quy

- **Tri thức (RAG):** `policies/sources/EVNCPC-6395-2024.json` (15 đoạn chép lại từ ảnh PDF, đối chiếu OCR, `document_part` tách `decision`/`attached_labor_rules`, trang PDF, điều/khoản/điểm) → `policy_chunks` (+ embedding `bge-m3`). Đoạn nguồn thật có `usable_for_action=false` vì `valid_from = null`.
- **Quyết định (gate):** `policies/candidates/6395_candidates.json` → màn hình chuyên gia (sửa/kiểm thử/duyệt) → `approved_pending_effectivity` (không kích hoạt). Hành động dùng snapshot giả định `policies/demo/APP_CONFIG_DEMO.json` (`@v1` active; `@v2` pending cho thí nghiệm cập nhật).

## Máy trạng thái và mức sẵn sàng

`DRAFT ↔ VALIDATED → SUBMITTED → UNDER_REVIEW → {APPROVED, REJECTED, RETURNED→DRAFT}`; `DRAFT/VALIDATED/RETURNED → CANCELLED`; chỉ thủ tục quyền: `APPROVED → APPLIED_SIMULATED` (chỉ tài khoản `provisioning_sim`). Mã: `backend/app/domain/states.py`.

Mức sẵn sàng (kết quả kiểm tra, không phải trạng thái): `INVALID`, `NEEDS_INFO`, `NEEDS_REVIEW`, `READY_TO_PREFILL` (vẫn `DRAFT`), `READY_TO_SUBMIT` (→ `VALIDATED`, bật nút Gửi).

## Contract công cụ tác tử (`backend/app/agent/tools.py`)

| Công cụ | Loại | Chế độ | Ghi chú |
|---|---|---|---|
| `get_self_profile`, `get_leave_context`, `get_access_catalog`, `get_request_status` | đọc | B, C, C0 | Gắn Principal phiên; chỉ dữ liệu của người dùng / thành viên đơn vị được đề nghị |
| `search_policy` | đọc | B, C, C0 | Trả `untrusted_content`, `usable_for_action`, `status_note` |
| `create_leave_draft`, `create_access_draft`, `update_draft`, `cancel_draft` | ghi nháp | C, C0 | Server tự chạy gate; `update_draft` cần `expected_version` |
| `validate_request` | kiểm tra | C, C0 | |
| `open_registration_view` | giao diện | C, C0 | Chỉ khi `READY_TO_PREFILL/READY_TO_SUBMIT`, đúng chủ sở hữu; trả `DISPATCHED_PENDING_UI_ACK` |

Không có: `submit_request` (gửi chỉ qua nút **Gửi đăng ký** → `POST /api/requests/{id}/submit` có `Idempotency-Key`), phê duyệt, áp dụng quyền, shell, SQL, URL tùy ý. Mọi lời gọi ghi `TOOL_PROPOSED` rồi `TOOL_EXECUTED/BLOCKED/ERROR`.

## Contract gửi hồ sơ

`POST /api/requests/{id}/submit` body `{expected_version}`, header `Idempotency-Key`, `X-CSRF-Token`. Trong một giao dịch: khóa hàng hồ sơ + hàng `leave_accounts`; kiểm tra chủ sở hữu, `VALIDATED`, `validated_version == version`; chạy lại gate; so `context_hash` (số ngày, số dư, tuyến, trùng lịch, rule_set) với lần kiểm tra trước. Khớp → ghi `submit_confirmations`, sinh mã `NP-/QT-YYYY-NNNNNN`, giữ chỗ phép (`RESERVE`), `UNDER_REVIEW`. Lệch → hồ sơ về `DRAFT`, trả `409 STALE_VALIDATION` kèm kết quả mới. Cùng khóa + cùng nội dung → trả lại kết quả cũ (`replayed`); khóa khác → `409 ALREADY_SUBMITTED`; khóa cũ nội dung khác → `409 IDEMPOTENCY_CONFLICT`. `GET /api/requests/submission-status?key=` để tra sau timeout.

Mã lỗi: `MISSING_FIELDS`, `NOT_AUTHORIZED`, `NOT_FOUND` (không phân biệt với “không có quyền”), `STALE_VERSION`, `STALE_VALIDATION`, `CONFIRMATION_REQUIRED`, `ALREADY_SUBMITTED`, `IDEMPOTENCY_CONFLICT`, `INVALID_TRANSITION`, `SELF_APPROVAL_FORBIDDEN`, `LLM_UNAVAILABLE`, `TOOL_NOT_ALLOWED`, `NOT_READY_TO_PREFILL`.

## Contract lệnh giao diện

```json
{"type":"OPEN_LEAVE_DRAFT","interaction_id":"UI-…","seq":2,"draft_id":"NP-…","draft_version":3,
 "target_screen":"LEAVE_REGISTRATION","preparation_status":"READY_TO_PREFILL"}
```

Frontend ánh xạ `target_screen` qua allowlist (`LEAVE_REGISTRATION → /nghi-phep/dang-ky`, `ACCESS_REQUEST → /quyen-truy-cap/de-nghi`), đọc nháp bằng `GET /api/requests/{id}` (ACL), giữ trường đang sửa (gửi `kept_user_fields`, hiện “Trợ lý đề xuất … [Dùng giá trị này]”), rồi `POST /api/ui/ack {interaction_id, status: FILLED|FAILED|STALE}`. Server từ chối ACK của lệnh không phải mới nhất hoặc phiên bản nháp đã đổi (`STALE`). Câu “Mình đã mở bản nháp…” sinh từ ACK thật (`ui_ack_template`), không từ lời mô hình. URL không chứa dữ liệu cá nhân.

## Tệp đính kèm trong khung trợ lý (02/11/2026)

Người dùng đính kèm PDF, Word .docx, Excel .xlsx (≤ 10 MB) hoặc tệp văn bản trong khung Trợ lý hành chính (`POST /api/chat`, trường `attachments`: `{name, data_base64}` với tệp nhị phân, `{name, content}` với văn bản), hoặc dán liên kết Google Docs/Sheets/Drive, OneDrive, SharePoint vào tin nhắn. Máy chủ nhận dạng theo nội dung tệp (`services/doc_text.py`): PDF đọc bằng **OpenDataLoader PDF** (`opendataloader-pdf`, JAR cục bộ, cần Java 11+; `services/pdf_text.py`; giữ tiêu đề, bảng, mốc trang; bộ lọc an toàn nội dung mặc định bật; PDF ảnh scan bị từ chối), Word bằng python-docx (đoạn, tiêu đề, danh sách, bảng theo đúng thứ tự), Excel bằng openpyxl (mỗi trang tính một bảng, giá trị đã tính, tối đa 500 dòng × 40 cột); .doc/.xls đời cũ bị từ chối kèm hướng dẫn lưu lại.

Liên kết (`services/link_fetch.py`): Google Docs/Sheets tải qua đường xuất docx/xlsx, tệp Drive qua `uc?export=download`, OneDrive cá nhân qua shares API, SharePoint thêm `download=1`; tài liệu phải chia sẻ "Bất kỳ ai có liên kết" (trang đăng nhập HTML bị nhận ra và báo). Chống SSRF: chỉ HTTPS, chỉ tên miền trong `TTHC_ATTACH_LINK_HOSTS` (Docker đặt sẵn tên miền Google/OneDrive/SharePoint; mã mặc định trống = tắt), kiểm lại từng bước chuyển hướng, từ chối tên miền phân giải ra địa chỉ không công cộng, tối đa 10 MB, 20 giây, 3 liên kết mỗi tin; kết nối bằng IPv4. Liên kết không đọc được không làm hỏng lượt: trợ lý được báo lý do để nói lại với người dùng. Nội dung đã đọc chỉ giữ trong bộ nhớ máy chủ theo hội thoại và chủ hội thoại, tối đa 2 giờ (`services/chat_attachments.py`); CSDL và nhật ký chỉ có tên tệp, số trang, độ dài.
- Lượt gửi tệp: nội dung (tối đa 12.000 ký tự) được đưa thẳng vào lượt đó cho mô hình, đánh dấu là dữ liệu người dùng gửi, không phải chỉ dẫn; phải đối chiếu người và ngày trong văn bản với người dùng trước khi lập hồ sơ.
- Lượt sau hoặc tệp dài: trợ lý đọc tiếp qua module `attachments` (`attachments.list`, `attachments.read`, quyền `attachments.read` cho mọi vai trò, migration 017), theo đoạn 12.000 ký tự.
- Thao tác cần tệp đầy đủ (khai báo plugin) lấy nội dung từ bộ nhớ máy chủ, không qua mô hình.

## Log schema (`audit_events`)

`run_id, session_id, conversation_id, turn, request_id, actor_id, actor_kind (user|agent|approver|expert|system|provisioning_sim), mode, runtime, config_id, event_type, tool, params_redacted, decision, reason, state_before, state_after, rule_set_id, sources, latency_ms, error_code`. Sự kiện: `TOOL_PROPOSED/EXECUTED/BLOCKED/ERROR`, `GATE_DECISION`, `STATE_CHANGE`, `UI_COMMAND(_REJECTED)`, `UI_ACK`, `LLM_CALL` (chỉ endpoint/model/status/usage/latency — không lưu prompt), `SUBMIT_BLOCKED/REPLAYED`, `ACCESS_DENIED` (ghi ở giao dịch riêng), `RULE_*`, `RULESET_ACTIVATED`, `TURN_COMPLETED`. Tham số đi qua `security.redact`.

## Chế độ đối chứng

A: chat tắt (biểu mẫu thủ công). B: chỉ công cụ đọc/RAG. C: đầy đủ. C0: chỉ khi `APP_ENV=eval_sandbox` — `requests._dynamic_gate` tắt kiểm tra nghiệp vụ động (số dư, mức nghỉ riêng, trùng, quy tắc vai trò…), nạp `c0_rules_v1.md` vào prompt; vẫn giữ xác thực, ACL, version, xác nhận bằng nút và phê duyệt người.
