# Quyết định triển khai và khoảng trống

## Quyết định (01/10/2026)

| Mã | Quyết định | Lý do | Ghi chú |
|---|---|---|---|
| QD01 | Dùng psycopg3 + SQL thuần, migration SQL đánh số (không ORM) | Kiểm soát giao dịch/khóa hàng rõ ràng cho gửi/duyệt | Không |
| QD02 | Gửi hồ sơ không phải công cụ của tác tử; chỉ qua nút Gửi + API có `Idempotency-Key` | Người dùng luôn tự bấm gửi; giảm bề mặt tấn công | System prompt phụ lục ghi rõ |
| QD03 | Hai runtime LLM qua cùng `AgentRuntime`: `openai-direct` (tool loop nhỏ) và `deepseek-harness` (SDK + MCP bridge) | SDK Harness không có tool callback Python → công cụ qua MCP `/mcp` với token theo hội thoại | Nhật ký ghi `runtime` của từng lượt |
| QD04 | Embedding `BAAI/bge-m3` qua cùng gateway nội bộ; cột vector 1024 (migration 003) | Quan sát `/v1/models` và `/v1/embeddings` ngày 01/10/2026 | Truy xuất lai (từ khóa + véc-tơ, trọng số 0,5/0,5); rerank có sẵn nhưng chưa dùng |
| QD05 | Một system message duy nhất (prompt + SERVER_CONTEXT) | Gateway LiteLLM/Qwen trả 400 “System message must be at the beginning” với 2 system message | Không |
| QD06 | “Lý do” bắt buộc khi gửi là giả định `APP_CONFIG_DEMO`, không gán QĐ 6395 | Không gán cho quy định thật những điều kiện do ứng dụng tự đặt | Hiển thị “giả định demo” trên form |
| QD07 | Nghỉ việc riêng: kiểm tra cả ngày lịch và ngày làm việc; lệch → NEEDS_REVIEW | Nguồn không nói đơn vị ngày | Không |
| QD08 | Ca kíp trùng ngày lễ → NEEDS_REVIEW | Chế độ bố trí/bù cần đơn vị xác nhận | Không |
| QD09 | Không trả 403 khi đọc hồ sơ người khác mà trả 404 | Tránh dò tồn tại hồ sơ; ghi `ACCESS_DENIED` | Không |
| QD10 | Đề nghị quyền: bước duyệt rơi vào người đề nghị/hưởng → chuyển cấp trên | Không tự duyệt (lỗi phát hiện trong test) | Tuyến giả lập |
| QD11 | Đồng hồ cố định chỉ ở `test`/`eval_sandbox` (bảng `app_clock`); demo dùng đồng hồ server | Kiểm thử cần ngày nghiệp vụ cố định | Không |
| QD12 | Prompt có phiên bản (`backend/app/agent/prompts/`) | Truy vết thay đổi hành vi của trợ lý | Lịch sử trong `CHANGELOG.md` cùng thư mục |
| QD13 | Harness: tiến trình runtime nhận env tối thiểu (`ScrubbedHarnessClient`), một tiến trình/hội thoại, profile sdk-minimal + patch tắt log/inventory/shell/sandbox | SDK gốc kế thừa toàn bộ env; header MCP tĩnh lúc boot | Tốn tài nguyên theo số hội thoại (LRU 4) |
| QD14 | Thêm `LLM_TEMPERATURE` (`0` hoặc `gateway_default`) cho `openai-direct` | Harness không gửi temperature | So sánh hai runtime phải cố định cùng sampling |

## Khoảng trống còn lại (cần đầu vào hoặc chưa làm)

| Khoảng trống | Trạng thái | Việc vẫn làm được |
|---|---|---|
| DeepSeek Harness | Đã tích hợp và chạy (API, giao diện) trên dữ liệu giả lập; chưa đặt được temperature, chưa đo tải/hủy lượt, chưa kiểm toán bảo mật | Xin bên vận hành đặt mặc định sampling trên LiteLLM; theo dõi bản phát hành chính thức |
| Hồ sơ hạ tầng gateway (vị trí, log, route, không fallback ra ngoài) | Chỉ có quan sát HTTP; LiteLLM báo `Fallbacks=None` cho model group | Xin xác nhận từ bên vận hành |
| Kiểm soát egress mạng | Đã quan sát bằng `lsof` (chỉ gateway+loopback); chưa có log firewall/proxy | Chạy dưới proxy ghi log host đích |
| Ngày nhận hồ sơ đăng ký 6395, văn bản sửa đổi | Không có → `valid_from = null` | Giữ snapshot demo |
| Quy trình/biểu mẫu/tuyến duyệt/ủy quyền thật; lịch lễ/ca thật; sổ phép/thâm niên/thỏa thuận thật; ma trận quyền thật | Không có → fixture | Thêm fixture đa dạng hơn |
| Công thức chưa đủ năm trong gate | Có ở ứng viên/kiểm thử chuyên gia; gate dùng sổ phép fixture đã tính | Bổ sung công cụ tính định mức khi có dữ liệu ngày vào làm |
| Đi đường (điểm d), làm rõ ngày tương đối kiểu “thứ Sáu tuần sau” | Chưa cài | — |
| Mô hình tự tính số ngày nghỉ | Có lúc mô hình kết luận số ngày nghỉ từ đoạn nguồn chưa xác minh thay vì để máy chủ tính | Cân nhắc thêm ràng buộc trong prompt |
