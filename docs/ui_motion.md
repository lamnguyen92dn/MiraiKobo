# Giao diện và chuyển động thao tác của trợ lý

Triển khai ngày 01/10/2026, dựa trên bộ thiết kế gồm 9 ảnh mockup và `DESIGN_SYSTEM.md` (không kèm trong repo). Đủ 9 trang: đăng nhập, tổng quan, nghỉ phép, đề nghị quyền, hồ sơ của tôi, phê duyệt, chuyên gia quy định, nghiên cứu và nhật ký, áp dụng quyền giả lập. Không thêm dependency: dùng CSS transition/animation, `Intl.Segmenter` và `setTimeout`/`requestAnimationFrame`.

## 1. Thành phần

| Tệp | Vai trò |
|---|---|
| `frontend/src/motion/tokens.ts` | Motion tokens dùng chung (ms): chuyển trang 170 + 230, chỉ báo 200, nhấn sáng 160, 26 ms/grapheme (tối đa 1,8 s/trường), chọn option ≤ 520 ms, ngày 3 × 190 ms, nghỉ giữa trường 140 ms, kết thúc trường 210 ms, kết thúc lượt 300 ms. Đọc `prefers-reduced-motion` và tùy chọn “Hiệu ứng thao tác” trên topbar. |
| `motion/graphemes.ts` | Tách grapheme (giữ dấu tiếng Việt tổ hợp, emoji ZWJ), lịch gõ có nghỉ ở dấu câu và gom grapheme khi chuỗi dài, lịch xóa gọn, bước ngày `dd → dd/mm → dd/mm/yyyy`. |
| `motion/runner.ts` | Bộ chờ hủy được (AbortSignal), có tạm dừng/tiếp tục và “hoàn tất ngay”, cùng `waitFor` theo frame cho DOM hoặc option. Dùng `setTimeout` để đồng hồ kiểm thử điều khiển được. |
| `agent/plan.ts` | Lập kế hoạch điền (hàm thuần): theo thứ tự đọc và phụ thuộc; bỏ trường không có giá trị kiểm chứng; trường người dùng đang sửa chuyển thành đề xuất; cùng bản nháp thì chỉ thao tác phần thay đổi. |
| `agent/AgentDirector.tsx` | **Bộ điều phối dùng chung** (state machine, nhận lệnh, chuyển cảnh, chạy adapter theo loại trường, ACK, telemetry). |
| `components/useDraftForm.ts` | Biểu mẫu và adapter đăng ký với bộ điều phối. Tách 3 lớp dữ liệu: snapshot server, giá trị đang trình bày, thay đổi của người dùng. |
| `components/fields/AgentField.tsx`, `AgentIndicator.tsx`, `AgentStatusBar.tsx` | Khung trường (viền sáng, nhãn “Đang điền”/“Trợ lý đã điền”/“Bạn đang sửa”, đề xuất), preview ngày, danh sách chọn trình bày, chỉ báo vị trí, thanh trạng thái và các nút điều khiển. |

## 2. Một lượt thao tác

`idle → preparing → transitioning → filling → awaiting_ack → ready`, kèm các nhánh `paused` (cờ trong filling), `interrupted`, `failed`, `stale`. Pha `ready` chỉ có nghĩa là phần trình bày đã xong; nó không thay thế mức `READY_TO_SUBMIT` của nghiệp vụ.

1. **Tiếp nhận.** Trong lúc chờ API, chat chỉ hiện “Đang xử lý yêu cầu…”, vì API chat trả một response duy nhất và không có stream tiến độ. Không dùng timer để giả các mốc tiến độ.
2. **Nhận lệnh.** Bộ điều phối kiểm tra lệnh trước khi làm gì:
   - `interaction_id` đã thấy thì bỏ qua hoàn toàn (không điều hướng, không ACK);
   - `seq` không lớn hơn `seq` cuối của hội thoại thì ACK `STALE`, không điều hướng;
   - `target_screen` nằm ngoài allowlist `LEAVE_REGISTRATION`/`ACCESS_REQUEST` thì ACK `FAILED unknown_screen`.

   Lệnh hợp lệ đến khi đang có lượt khác thì lượt cũ bị hủy và được ACK `STALE`; mỗi thời điểm chỉ có một animator.
3. **Đọc bản nháp.** Gọi `GET /api/requests/{id}` (ACL ở server) và kiểm tra thủ tục cùng `version == draft_version`. Lỗi tải thì ACK `FAILED draft_load_failed`; phiên bản lệch thì ACK `STALE`. Không điền từ lời chat.
4. **Chuyển cảnh.** Mục menu đích được nhấn mạnh (“Trợ lý đang mở”). Vùng nội dung exit (opacity 0, −10px) → điều hướng → enter (+10px → 0). Shell và chat giữ nguyên. Nếu đã ở đúng trang thì không diễn lại chuyển cảnh. Nếu cùng trang nhưng khác bản nháp và đang có sửa chưa lưu, bộ điều phối hỏi “Giữ tạm & mở bản nháp mới / Hủy lệnh” chứ không bỏ sửa đổi âm thầm.
5. **Chuẩn bị.** Lập kế hoạch từ snapshot; các trường sẽ điền được xóa trống trước. Thanh trạng thái hiện “Trợ lý đang điền bản nháp · 0/N trường”, với N đúng bằng số trường thực sự thao tác.
6. **Điền tuần tự** (adapter theo loại trường):
   - text/textarea: viền sáng → caret → prefix theo grapheme ngay trong input thật. Trường đã có giá trị thì xóa gọn trước rồi mới gõ.
   - select: danh sách trình bày (`aria-hidden`), vệt sáng chạy tới option đích, rồi commit vào select gốc. Không giả làm select gốc đang mở, không gõ tên option vào value.
   - segmented (Loại đề nghị): vệt sáng chạy qua các nút, rồi chọn.
   - date: preview `dd` → `dd/mm` → `dd/mm/yyyy` trong lớp phủ `aria-hidden`; input gốc chỉ nhận ISO hợp lệ khi xong.
   - Trường phụ thuộc (ví dụ “Trường hợp” sau khi chọn nghỉ việc riêng, hay nhóm quyền theo hệ thống): chờ DOM hoặc option thật sẵn sàng bằng `waitFor`, không dùng delay đoán.
7. **ACK.** Chỉ gửi khi trang đã mount, kế hoạch đã xong và giá trị cuối khớp snapshot. `filled_fields` gồm các trường thực sự thao tác; `kept_user_fields` gồm các trường người dùng giữ, không lặp với `filled_fields`.
   - Thông điệp hoàn tất do backend sinh từ ACK và chỉ hiện khi `accepted`.
   - Máy chủ đổi thành `STALE` thì khóa gửi và tải lại bản nháp.
   - Lỗi mạng thì thử lại cùng `interaction_id`; nếu nhận `already_acked` thì dùng trạng thái đã ghi và không thêm tin nhắn.

## 3. Quyền chủ động của người dùng

- Trường đã dirty được giữ nguyên; trợ lý chỉ hiện “Trợ lý đề xuất … [Dùng giá trị này]”.
- Người dùng gõ vào trường đang được điền (sự kiện `onChange`) hoặc bắt đầu gõ IME (`compositionstart`): animation của trường đó dừng ngay, chữ người dùng gõ được giữ, phần còn lại của trợ lý thành đề xuất. Enter trong lúc soạn IME không gửi chat.
- Bộ điều phối không tự lấy focus. Nó chỉ cuộn khi trường đích nằm ngoài vùng nhìn và người dùng không vừa tự cuộn (wheel/touch/phím) trong 1,5 s.
- **Tạm dừng/Tiếp tục** giữ đúng vị trí trong chuỗi và không ACK trong lúc dừng. **Hoàn tất ngay** bỏ phần hiệu ứng còn lại rồi ACK như luồng thường. **Dừng thao tác** đưa trường đang dở về giá trị trước animation, giữ các trường đã điền xong, rồi ACK `FAILED user_stopped` (không bao giờ `FILLED`); backend trả thông điệp riêng cho trường hợp này.
- Người dùng tự rời trang thì ACK `FAILED user_left`, không kéo họ quay lại. Đăng xuất thì hủy lượt, không để callback cũ chạy.
- Tự mở hồ sơ cũ (từ Hồ sơ của tôi) hiển thị dữ liệu bình thường, không diễn lại animation.

**Nút gửi** chỉ bật khi đủ tất cả điều kiện sau; backend vẫn kiểm tra lại khi gửi (CSRF, `expected_version`, `Idempotency-Key`):
- không có lượt đang chuyển, điền hoặc chờ ACK;
- không ở trạng thái stale hay tạm dừng;
- bản nháp `VALIDATED` và `validated_version == version`;
- không có thay đổi chưa lưu;
- giá trị hiển thị khớp snapshot;
- không bận.

## 4. Telemetry trình bày

`POST /api/ui/telemetry {interaction_id, marks:[{name, t_ms, field?}]}` ghi sự kiện `UI_PRESENTATION` vào `audit_events`. Mốc chỉ được chọn trong danh sách cho phép: `command_received`, `navigation_started/completed`, `field_started/completed`, `presentation_completed`, `ack_sent/confirmed`, `paused`, `resumed`, `finished_now`, `stopped`, `user_took_field`, `cancelled`. Không lưu giá trị trường; server bỏ mọi khóa lạ. Trang Nghiên cứu hiển thị **tách riêng** thời gian backend/LLM và thời gian trình bày UI.

## 5. Accessibility và responsive

- Label gắn đúng input. Preview ngày, danh sách chọn trình bày và chỉ báo vị trí đều `aria-hidden`.
- Có một live region `polite` báo bắt đầu/hoàn tất từng trường (không đọc từng ký tự).
- Với `prefers-reduced-motion` hoặc khi tắt “Hiệu ứng thao tác”: giá trị được điền thẳng, vẫn giữ nhãn trạng thái và ACK.
- Màn hình hẹp hơn 1100px: chat thành ngăn kéo, giữ nguyên hội thoại. Hẹp hơn 720px: menu thành thanh ngang.
- Theo `DESIGN_SYSTEM.md`, trang phê duyệt, chuyên gia, nghiên cứu và áp dụng quyền không hiện chat nhân viên.

## 6. Kiểm chứng

| Lệnh | Kết quả |
|---|---|
| `npm run typecheck`, `npm run build` | Đạt |
| `npm run test:unit` (Node 24, tự bỏ kiểu TS) | 4/4: grapheme (NFD, emoji ZWJ), lịch gõ/xóa/ngày, kế hoạch (thứ tự, dirty → đề xuất, delta) |
| `backend pytest` | 46 passed (thêm ACK lý do, retry, telemetry không lưu giá trị) |

## 7. Giới hạn

- Không có stream tiến độ công cụ theo thời gian thực từ backend, nên trong lúc chờ chỉ hiện trạng thái “đang xử lý”.
- Native `select` không mở danh sách bằng script được, nên dùng danh sách trình bày `aria-hidden` thay thế.
- Thời lượng điền thực đo ≈ 4 s cho 3 trường và ≈ 6,5 s cho 5 trường (mock).
- Ở bản dùng LLM thật, chất lượng trường do mô hình quyết định; giao diện chỉ trình bày đúng snapshot server.
