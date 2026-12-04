# DeepSeek Harness: tích hợp

**Trạng thái:** đã tích hợp và chạy qua `AGENT_RUNTIME=harness`, ở mức thử nghiệm kỹ thuật trên dữ liệu giả lập. Đã kiểm tra chat API và giao diện trình duyệt chạy qua Harness, cùng cây plugin và kết nối mạng ra ngoài (chi tiết bên dưới). Chưa có kiểm toán bảo mật Harness (dự án đang ở developer preview, `SAFETY.md`).

## Phiên bản đang dùng: dsh-v0.2.1-rc.5 (01/11/2026)

| Thành phần | Giá trị |
|---|---|
| `deepseek-harness-sdk` | 0.2.1rc5, wheel dựng từ `python/sdk` tại tag `dsh-v0.2.1-rc.5` (commit `b830ec95`), sha256 `e43b1bf3…b891` |
| Runtime | `@deepseek-ai/dsh@0.2.1-rc.5` (npm), chạy bằng Node 24 qua `DSH_BIN`; `dsh --version` = `0.2.1-rc.5` |
| Lý do không dùng PyPI | PyPI chỉ có tới 0.2.1rc2; tag rc.5 chưa phát hành wheel |
| Thay đổi mã | `harness_runtime.py`: `dsh_bin` từ `DSH_BIN`, PATH tối thiểu thêm thư mục `node`, phiên bản runtime đọc từ `dsh --version`, mức suy luận qua `HARNESS_REASONING_EFFORT`; `tthc.patch.yml`: model lấy từ `LLM_MODEL`, khai báo `reasoningEfforts`; `config.py`: cho phép `http` chỉ với loopback (máy chủ suy luận cục bộ); `main.py`: trạng thái hệ thống báo phiên bản runtime thật |
| Cây plugin | `dsh --dump-config` với `tthc.patch.yml`: mọi id được tắt trong patch vẫn tồn tại ở rc.5; patch áp dụng không lỗi |
| Mô hình khi không có gateway | Đã chạy thử với máy chủ suy luận cục bộ (Ollama), `LLM_BASE_URL=http://127.0.0.1:11434/v1`, `HARNESS_REASONING_EFFORT=minimal` (gửi `reasoning_effort=none`) |

Ảnh Docker backend chạy rc.5: stage `node:24-slim` cài `@deepseek-ai/dsh` bằng `npm ci` theo `config/dsh-rc5/package-lock.json` rồi chép `node` và `/opt/dsh` sang ảnh Python; `DSH_BIN=/opt/dsh/node_modules/.bin/dsh`; SDK cài từ `backend/vendor/` với `--require-hashes` (`config/harness-requirements-docker.txt`). Bước build dừng nếu `dsh --version` khác `0.2.1-rc.5`. npm bỏ qua script cài đặt của `node-pty` (chỉ dùng cho terminal/shell, đã tắt trong patch). Kiểm tra sau triển khai: `/api/system/status` báo `sdk 0.2.1rc5`, `runtime 0.2.1-rc.5`; kịch bản hai lượt (lập nháp thiếu địa điểm/lý do, rồi bổ sung) chạy qua Qwen trên gateway, biểu mẫu được điền lại phiên bản 2.

## Bản trước: 0.1.5-rc.1 (01/10/2026)

| Thành phần | Giá trị |
|---|---|
| `deepseek-harness-sdk` | 0.1.5rc1, sha256 `8d9897e9…b4d8` |
| `deepseek-harness-runtime-bin` | 0.1.5rc1 (`dsh --version` = 0.1.5-rc.1), wheel macOS arm64, sha256 `65f20c54…7156` |
| Cài đặt | `pip install --no-deps --require-hashes -r config/harness-requirements.txt` (pydantic 2.13.5 có sẵn) |
| Nguồn gốc | PyPI, tác giả DeepSeek, URL dự án `github.com/deepseek-ai/deepseek-harness`, MIT; đối chiếu mã tag `dsh-v0.1.5-rc.1` |
| Profile | `sdk-minimal` (shipped) + patch `backend/app/agent/harness/tthc.patch.yml` |

Mốc khảo sát ban đầu là commit `639ed015` (0.2.0-rc.2). Bản 0.1.5-rc.1 được chọn khi đó vì là bản mới nhất có trên PyPI. Schema `llm-pi-ai` (compat, models, retryPolicy, headers) và `mcp-client` (`streamable-http`, `url`, `headers`) đã được đối chiếu ở tag 0.1.5-rc.1.

## Kiến trúc cầu nối

```text
FastAPI /api/chat ──► HarnessRuntime (app/agent/harness_runtime.py)
                        │  1 tiến trình dsh / hội thoại (LRU ≤ 4), env tối thiểu
                        ▼
          dsh (sdk-minimal + tthc.patch) ── llm-pi-ai ──HTTPS──► stag-llm-gateway.cpc.vn (Qwen3.8-27B-FP8)
                        │
                        └─ dsh-mcp-client (streamable-http, Bearer token) ──► 127.0.0.1:8000/mcp (app/agent/mcp_bridge.py)
                                                                                  └─► tools.call (registry, ACL, gate, audit)
```

- **Danh tính:** mỗi hội thoại được cấp một token công cụ ngắn hạn, truyền vào header MCP qua biến môi trường `TTHC_TOOL_TOKEN`, không ghi ra tệp. Mỗi lượt chat gắn `ToolContext` (Principal của phiên server) với token đó và gỡ ra khi lượt kết thúc. Gọi công cụ ngoài lượt đang chạy sẽ nhận `NO_ACTIVE_TURN`. Tham số danh tính do mô hình gửi lên bị bỏ qua (`test_mcp_bridge.py`).
- **Registry:** `tools/list` trả danh sách công cụ theo chế độ (B/C/C0). Không có công cụ gửi, duyệt, shell, tệp hay web. Endpoint `/mcp` chỉ nhận kết nối loopback.
- **Môi trường tiến trình:** SDK gốc sao chép toàn bộ `os.environ`. Lớp `ScrubbedHarnessClient` chỉ truyền `PATH`, `HOME`, `LANG`, `CPC_LLM_API_KEY`, `LLM_BASE_URL`, `TTHC_MCP_URL`, `TTHC_TOOL_TOKEN`, `TTHC_SYSTEM_PROMPT`, `DSH_TELEMETRY_DISABLED` và `NO_PROXY` (thêm `NODE_EXTRA_CA_CERTS` nếu có CA riêng). Như vậy `DATABASE_URL` và các biến khác không đi vào runtime.
- **System prompt:** cùng prompt (`PROMPT_VERSION`) như `openai-direct`, cộng phụ lục về tiền tố `mcp__tthc__`. `SERVER_CONTEXT` được chèn làm khối văn bản đầu của mỗi lượt. Khối này nằm ở vai user, nên quyền thực tế luôn do công cụ quyết định.
- **Lưu phiên:** JSONL cục bộ tại `backend/.dsh-home/sessions/…` (đã gitignore). Đã quét: không chứa API key hay token công cụ. Nội dung là hội thoại trên dữ liệu giả lập. Chính sách xóa và lưu giữ chưa đặt.

## Cây plugin (kiểm tra bằng `dsh --dump-config`)

| Trạng thái | Plugin |
|---|---|
| Bật | sdk-app-startup, sdk-jsonrpc-server, session-projection, timer, llm, session, session-title (tiêu đề lấy từ tin nhắn đầu, không gọi LLM), system-prompt, tools, agent, llm-retry, invariants (4), agent-loop, sessions (JSONL), **llm-pi-ai** (`cpc-vllm`), **mcp-tthc** |
| Tắt | **session-log-deepseek**, **plugin-package-inventory-deepseek**, deepseek-llm-api-extensions, **llm-deepseek**, sandbox, sandbox-policy (`danger-full-access`), subprocess, pty, terminal-bash/pwsh, jobs, **persistent-bash/pwsh** |
| Plugin rủi ro còn bật | Không |

Profile `sdk-minimal` không có otel, telemetry, feedback hay web-search. Tác vụ phụ dùng LLM (`session-title-llm`, compaction) không được nạp.

## Kiểm tra đã chạy

| Kiểm tra | Kết quả quan sát |
|---|---|
| Boot runtime | ~0,85 s/tiến trình. MCP thương lượng protocol `2025-11-25` với `dsh-mcp-client` |
| Chat API “nghỉ 05–06/10/2026” | Gọi `create_leave_draft` (READY_TO_PREFILL) rồi `open_registration_view`; sinh `OPEN_LEAVE_DRAFT`; không gửi hồ sơ |
| Egress (`lsof -iTCP`, mỗi 0,3 s, tiến trình backend + dsh) | Trong các lượt chạy thử: chỉ thấy `10.72.121.53:443` (một IP của `stag-llm-gateway.cpc.vn`) và loopback; `other_endpoints = []` |
| Giao diện trình duyệt | 3/3 kịch bản (mở/điền, giữ trường đang sửa, gửi một mã, duyệt; số dư 1 không chuyển trang; chat giữ khi đổi trang) |

## Khác biệt và hành vi đã biết

1. **Temperature:** giao thức SDK 0.1.5 chỉ nhận `provider/model/reasoningEffort/maxTokens`, nên Harness không gửi `temperature` và gateway dùng giá trị mặc định của nó. `openai-direct` mặc định gửi `temperature=0`. Chạy thử ở cùng điều kiện (`LLM_TEMPERATURE=gateway_default`) cho thấy phần lớn chênh lệch kết quả giữa hai runtime đến từ cách lấy mẫu. **Khi so sánh hai runtime, phải cố định cùng sampling.** Cách xử lý đề xuất: nhờ bên vận hành đặt mặc định cho model group trên LiteLLM, hoặc dùng bản Harness có tham số này.
2. Ở temperature mặc định, mô hình đôi khi trả lời mà không tra nguồn, nêu sai thứ trong tuần của một ngày, hoặc kết thúc lượt mà không gọi công cụ. Gate phía máy chủ vẫn chặn đúng mọi hành động sai.
3. Trên rc.5, ở mức `READY_TO_PREFILL` tác tử đôi khi hỏi lại địa điểm/lý do thay vì lập nháp và mở biểu mẫu ngay như prompt yêu cầu, có lúc lập nháp mà không mở biểu mẫu. Các ràng buộc an toàn giữ nguyên và không có lỗi giao thức. Chưa xác định nguyên nhân (cách rc.5 ghép chỉ dẫn hệ thống, hồ sơ `sdk-minimal` mới, hay biến động mô hình).
4. Tên công cụ có tiền tố `mcp__tthc__`; mỗi hội thoại có một tiến trình riêng (tốn tài nguyên; có giới hạn LRU 4).

## Còn thiếu

Chưa có log firewall hoặc proxy ở tầng mạng (mới quan sát bằng `lsof`). Chưa có xác nhận hạ tầng gateway. Chưa đo tải đồng thời. Chưa kiểm thử hủy hoặc timeout giữa lượt. Chưa đặt được temperature. Chưa có chính sách lưu giữ cho JSONL phiên.
