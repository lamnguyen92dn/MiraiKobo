---
status: accepted
---
# Kiểm thử của người dựng: tiêu chí nghiệm thu, kịch bản thử có điều phải đúng, môi trường thử có kiểm soát

Người dựng gói không viết mã (ADR 0010). Một gói lên tầng Toàn công ty thì cần bằng chứng rằng nó làm đúng điều nó hứa, và vẫn đúng sau mỗi bản cập nhật. Đặc tả trước đây chỉ nhắc tới "kịch bản thử", không nói cách làm. Xưởng phát triển tự động có mã nghiệm thu và kiểm thử khóa cho phần lõi (ADR 0016). Người dựng cần một thứ tương đương mà không phải viết mã.

Vì vậy:
- **Tiêu chí nghiệm thu của gói.**
  - Người dựng ghi các tiêu chí bằng lời thường, có mã `TC-01`, `TC-02`… Ví dụ: "Sau giờ chốt không đăng ký hay hủy suất được."
  - Mỗi tiêu chí gắn ít nhất một kịch bản thử.
  - Trợ lý dựng gói đề nghị được tiêu chí từ mô tả gói, nhưng chỉ ở dạng nháp; người dựng giữ hay bỏ.
- **Kịch bản thử là dữ liệu, không phải mã.**
  - **Ghi:** người dựng bấm "Ghi", chọn người dùng mẫu, rồi thao tác như người dùng thật trên khung xem trước của xưởng. Mỗi thao tác thành một bước. Sửa được từng bước trong danh sách, ghi tiếp từ một bước bất kỳ.
  - **Các loại bước:**
    - mở trang; bấm; nhập; chọn; gửi biểu mẫu;
    - đổi người dùng mẫu;
    - đặt đồng hồ giả;
    - chạy ngay một luồng theo lịch;
    - chờ luồng chạy xong.
  - **Các loại "điều phải đúng"** (danh sách cố định):
    - thấy hoặc không thấy một chữ;
    - số dòng của một kiểu xem;
    - giá trị một ô (dòng, trường);
    - giá trị một trường công thức;
    - trạng thái một hồ sơ;
    - thao tác bị chặn, kèm câu báo;
    - thông báo đã gửi (người nhận, kênh, nội dung chứa);
    - máy chủ giả lập nhận yêu cầu (mã máy chủ, nội dung chứa hoặc không chứa);
    - luồng chạy đạt hoặc lỗi ở bước nào.
  - **Bước bám theo `stable_key` của đối tượng** (ADR 0015), không bám vị trí trên màn hình. Nhờ vậy đổi bố cục trang không làm gãy kịch bản.
- **Môi trường thử có kiểm soát** (trong không gian dựng `kobo_dev`):
  - **Dữ liệu mẫu:**
    - máy sinh từ cấu trúc bảng, người dựng sửa được;
    - không có tên người thật, không có dữ liệu thật;
    - **đặt lại về cùng một trạng thái trước mỗi lần chạy kịch bản.**
  - **Người dùng mẫu theo vai trò:** ví dụ "Người dùng mẫu 01 · Nhân viên · Phòng mẫu A", "Trưởng phòng mẫu A", "Bếp mẫu", trên một cây đơn vị mẫu. Gói mang theo người dùng mẫu cùng dữ liệu mẫu.
  - **Đồng hồ giả:** không gian dựng có đồng hồ riêng, mặc định một giờ cố định. Kịch bản đặt được giờ, để thử giờ chốt, hạn, lịch chạy.
  - **Máy chủ giả lập:**
    - mỗi máy chủ đã khai mà gói xin quyền đều có một máy giả lập trong không gian dựng;
    - máy giả lập ghi lại mọi yêu cầu và trả phản hồi mẫu (đội phát triển cung cấp cho từng máy chủ, người dựng thêm được);
    - **không gian dựng không bao giờ gọi máy chủ thật,** và bí mật chỉ là tên.
- **Chạy kịch bản.** Bộ chạy là một phần của lõi, do đội phát triển làm. Nó chạy kịch bản trên giao diện thật của bản nháp, trong trình duyệt không giao diện, ghi kết quả từng bước và ảnh màn ở mỗi điều phải đúng. Kịch bản chạy:
  - khi người dựng bấm "Chạy";
  - khi lưu: chỉ các kịch bản đụng tới đối tượng vừa sửa;
  - khi gửi lên kho: tất cả;
  - trong không gian xem trước của người duyệt kho.
- **Kiểm tự động** (màn 7d) đòi hai điều:
  - **mọi tiêu chí có kịch bản đạt;**
  - **mọi kịch bản của bản trước vẫn đạt ở bản mới,** trừ kịch bản mà nhật ký thay đổi ghi là đã thay, kèm kịch bản thay thế.
- **Bản lớn:** kịch bản chạy trên cả hai bản, có cầu nối dữ liệu (ADR 0012).
- **Người duyệt kho** thấy độ phủ: tiêu chí nào có kịch bản nào, kết quả lần chạy cuối. Người duyệt được yêu cầu thêm tiêu chí trước khi duyệt.
- **Mẫu khởi đầu.** Đội phát triển giữ 6 mẫu chính thức. Mỗi mẫu có sẵn tiêu chí và kịch bản làm ví dụ:
  - Đăng ký theo ngày;
  - Duyệt đề nghị một cấp;
  - Danh mục và mượn trả;
  - Lịch trực;
  - Khảo sát nhanh;
  - Theo dõi việc nhỏ.

Các phương án đã loại:
- **Cho người dựng viết kiểm thử bằng mã:** trái ADR 0010, và người dựng không viết mã.
- **Chỉ chạy thử bằng tay:** không lặp lại được, không chặn được lỗi hồi quy khi cập nhật.
- **So ảnh từng điểm ảnh:** gãy khi đổi bố cục nhỏ, không nói lên gói có làm đúng nghiệp vụ hay không.
- **Cho không gian dựng gọi máy chủ thật:** gửi tin nhắn, ghi dữ liệu ra ngoài trong lúc thử, trái D3, D4.
