---
status: accepted
---
# Xưởng phát triển tự động: AI viết mã, máy quyết định xong

Từ G0 trở đi, MiraiKobo do tác tử AI (Claude, ChatGPT/Codex) viết mã và tự kiểm, không có người tham gia sau khi bắt đầu.

Kinh nghiệm công khai cho thấy ba điểm yếu khi để AI tự làm:
- **Tác tử tự chấm thì luôn chấm dễ.** Ngay cả tác tử đánh giá riêng cũng hay bỏ qua lỗi.
- **Tác tử dễ tuyên bố xong sớm.**
- **Khi bị ép phải qua kiểm thử,** tác tử có lúc sửa kiểm thử, hoặc viết mã riêng cho đúng đầu vào của kiểm thử thay vì làm đúng.

Các nguồn tham khảo:
- Anthropic: "Effective harnesses for long-running agents" (11/2025) và "Harness design for long-running apps" (3/2026);
- OpenAI: "Harness engineering" (2/2026);
- các nghiên cứu về gian lận kiểm thử của tác tử lập trình (2025–2026).

Vì vậy:
- **Người chỉ tham gia trước khi chạy.**
  - Duyệt một lần bộ đặc tả đã được soát mâu thuẫn (đóng băng): kế hoạch, ADR, mô tả màn, mockup.
  - Chốt các ADR còn ở dạng đề xuất. Đặt ngân sách, hạ tầng và chỉ tiêu phi chức năng.
  - Sau đó người chỉ đọc báo cáo tuần và giữ công tắc dừng; không bước nào chờ người.
  - G0 là đợt chạy thử: người được phép quan sát và chỉnh lời nhắc của tác tử đánh giá, nhưng không bắt buộc.
- **Máy quyết định xong, không phải mô hình.**
  - Trạng thái "đạt" của từng yêu cầu nằm trong `lo_trinh/yeu_cau.json`. Chỉ CI ghi vào tệp này. Tác tử không có quyền sửa.
  - Một chương trình điều phối thường (không phải LLM) chọn việc kế tiếp theo đồ thị giai đoạn, giao việc cho tác tử, và mở khóa giai đoạn sau khi cổng giai đoạn đạt.
- **Mỗi dòng nghiệm thu là một yêu cầu có mã** (`NT-2d-05`, `NT-G7-09`), và có ít nhất một kiểm thử ghi đúng mã đó.
- **Tách vai, không ai tự chấm bài của mình.**
  - Vai lập kế hoạch, kiểm kế hoạch, viết kiểm thử, lập trình, đánh giá, trọng tài đặc tả, giám sát, dọn dẹp, kiểm toán lộ trình. Mỗi vai một phiên riêng.
  - Vai đánh giá dùng mô hình của hãng khác với vai lập trình.
- **Kiểm thử viết trước, khóa lại, và có phần giấu.**
  - Vai viết kiểm thử chỉ đọc đặc tả và mockup, không đọc mã. Kiểm thử phải đỏ trước khi lập trình. Sau đó khóa bằng mã băm.
  - Khoảng 30% kiểm thử nghiệm thu nằm ở kho riêng mà tác tử lập trình không đọc được. Chỉ CI chạy phần này.
- **Cổng PR,** chỉ tự gộp khi đạt đủ:
  - kiểm thử của việc và mọi kiểm thử đã có;
  - kiểm thử giấu;
  - mã băm kiểm thử không đổi, không thêm kiểm thử bị bỏ qua;
  - luật kiến trúc rút từ nguyên tắc và ADR;
  - kiểm thử đột biến ở module lõi;
  - thay đổi chỉ nằm trong phạm vi tệp của việc;
  - vai đánh giá chấm từ ngưỡng trở lên.
- **Cổng giai đoạn:**
  - mọi mã NT của giai đoạn đều đạt trên môi trường thử;
  - vai đánh giá bấm thử mọi màn của giai đoạn và so với mockup;
  - đạt chỉ tiêu hiệu năng;
  - kịch bản xuyên suốt đạt (kịch bản 1d, từ G8); đối chiếu GIAOVIEC đạt (từ khi có Bộ Giao việc: chạy chính GIAOVIEC từ mã nguồn ở kho riêng tư, trên bộ dữ liệu đối chiếu sinh từ dữ liệu mẫu chuẩn; chưa có kho riêng thì việc đối chiếu chờ người).
- **Thứ bậc khi đặc tả vênh nhau:** quyết định và nguyên tắc (§1, §2 của kế hoạch) > ADR đã chốt > kế hoạch > mô tả màn > mockup.
- **Trọng tài đặc tả.** Tác tử gặp đặc tả mơ hồ hay mâu thuẫn thì báo cho trọng tài, không tự lách.
  - Trọng tài làm rõ theo thứ bậc trên và ghi quyết định vào `docs/quyet_dinh_tac_tu/`.
  - Trọng tài không được đổi §1, §2 hay một ADR đã chốt. Việc cần đổi những thứ đó vào hàng "chờ người" và không chặn việc khác.
- **Ngân sách và dừng.**
  - Mỗi việc và mỗi giai đoạn có trần token và giờ chạy.
  - Một việc thất bại 3 lần thì thành "kẹt"; trọng tài chia nhỏ lại hoặc lập lại kế hoạch.
  - Có công tắc dừng toàn xưởng: biến `XUONG_BAT` của kho mã.
- **Cách ly.** Tác tử chạy trong môi trường riêng, chỉ tới môi trường thử. Không có quyền vào môi trường thật hay bí mật thật.

Các phương án đã loại:
- **Một tác tử làm hết và tự kiểm:** tự chấm dễ, sửa được kiểm thử của chính mình.
- **Người duyệt mọi PR:** thành nút thắt, trái với mục tiêu không cần người.
- **Để mô hình tự đánh dấu xong:** dẫn tới tuyên bố xong sớm.

Rủi ro còn lại:
- Không cơ chế tự động nào bắt được lỗi "đúng đặc tả nhưng sai ý". Chỉ đặc tả tốt từ đầu và báo cáo tuần giảm được rủi ro này.
- Chưa có nguồn công khai nào làm trọn một sản phẩm cỡ này mà không có người.
