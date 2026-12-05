# MiraiKobo

Nền tảng nội bộ cho đơn vị: lập và duyệt hồ sơ thủ tục có trợ lý, cộng với bảng dữ liệu, biểu mẫu, trang và luồng tự động do đơn vị tự dựng, đóng thành gói tính năng giao cho từng đơn vị.

## Ngôn ngữ

### Hồ sơ và quyết định của người

**Thủ tục**:
Một loại việc hành chính có quy định riêng, như nghỉ phép hay cấp quyền truy cập. Thủ tục xác định hồ sơ cần những gì và đi qua tuyến duyệt nào.
_Tránh_: quy trình (khi nói về một thủ tục cụ thể), dịch vụ công

**Hồ sơ**:
Một yêu cầu cụ thể của một người theo một thủ tục hoặc một loại hồ sơ của gói. Hồ sơ được kiểm quy tắc, người lập tự bấm gửi, người duyệt tự bấm duyệt hoặc trả lại.
_Tránh_: đơn, phiếu, request, ticket

**Loại hồ sơ**:
Khuôn của một nhóm hồ sơ do gói khai, ví dụ Gia hạn công việc. Gồm các trường, quy tắc và tuyến duyệt.
_Tránh_: mẫu hồ sơ, form type

**Tuyến duyệt**:
Thứ tự những người hoặc vai trò phải duyệt một hồ sơ, mỗi bước là một cấp duyệt.
_Tránh_: luồng duyệt, workflow duyệt

**Người theo dõi**:
Người có tên trên tuyến duyệt để nhận thông báo và xem hồ sơ, không có quyền duyệt hay trả lại. Ví dụ Giám đốc với hồ sơ Đề nghị dự án.
_Tránh_: người duyệt cấp 2 (khi không duyệt), CC

**Quy tắc**:
Điều kiện kiểm trên hồ sơ trước khi gửi và khi duyệt. Kết quả là đạt, chặn hoặc lưu ý người duyệt.
_Tránh_: ràng buộc, validation rule

**Trả lại**:
Người duyệt chuyển hồ sơ về cho người lập sửa, luôn kèm lý do.
_Tránh_: từ chối (từ chối là kết thúc hồ sơ), reject

### Dữ liệu

**Kết nối**:
Một máy chủ chọn theo mã đã khai, kèm bí mật đăng nhập. Loại: PostgreSQL, MySQL, REST, và nội bộ.
_Tránh_: integration, data source (khi nói về máy chủ)

**Máy chủ đã khai**:
Máy chủ có mã trong cấu hình hệ thống. Kết nối, luồng và trang chỉ được gọi tới máy chủ loại này.
_Tránh_: endpoint, URL tùy ý

**Bộ dữ liệu**:
Tập bản ghi có danh sách trường. Có bốn loại: bảng nội bộ, bảng hoặc view của CSDL ngoài, API, bản ghi plugin cũ.
_Tránh_: dataset, table (khi chưa rõ loại)

**Nhóm bảng**:
Thư mục để xếp các bộ dữ liệu của một đơn vị, ví dụ nhóm Hành chính. Không mang quyền riêng.
_Tránh_: CSDL, database, không gian làm việc

**Bảng nội bộ**:
Bộ dữ liệu do MiraiKobo lưu và cho sửa. Dữ liệu đồng bộ hoặc nhập một lần cũng nằm ở đây.
_Tránh_: bảng Airtable, sheet

**Đơn vị sở hữu dòng**:
Đơn vị mà một dòng của bảng nội bộ thuộc về, lưu ở cột hệ thống của dòng. Dùng cho phạm vi dòng, chọn bản gói xử lý sự kiện và số liệu theo đơn vị. Chỉ đổi qua thao tác Chuyển đơn vị.
_Tránh_: phòng của người tạo (khi nói về dòng)

**Chế độ lấy dữ liệu**:
Cách một bộ dữ liệu có dữ liệu từ nguồn: đọc trực tiếp, đồng bộ hoặc nhập một lần.
_Tránh_: sync mode

**Trường**:
Một cột có kiểu của bộ dữ liệu. Trường tính toán gồm công thức, tra cứu, tổng hợp, đếm, các trường tạo lúc / sửa lúc và số tự tăng.
_Tránh_: cột (khi nói ở mức người dùng), field

**Kiểu xem**:
Một cách xem bộ dữ liệu kèm bộ lọc, sắp xếp, gom nhóm và trường ẩn: lưới, thẻ, kanban, lịch, dòng thời gian, cây, biểu mẫu. Có kiểu xem chung, riêng và khóa.
_Tránh_: view, báo cáo (khi chỉ là một kiểu xem)

**Dịch vụ**:
Một thao tác đã cấu hình trên một kết nối, như tìm dòng, đọc một dòng, tổng hợp, gọi HTTP. Trang, luồng, tiện ích và trợ lý dùng chung dịch vụ thay vì tự truy vấn.
_Tránh_: query, API call (khi đã cấu hình thành dịch vụ)

### Biểu mẫu, trang và tự động hóa

**Biểu mẫu**:
Kiểu xem để nhập dữ liệu, có đích là dòng (ghi vào bảng) hoặc hồ sơ (đi qua quy tắc và tuyến duyệt).
_Tránh_: form (khi nói với người dùng)

**Đích**:
Nơi một biểu mẫu gửi dữ liệu tới: dòng hoặc hồ sơ.
_Tránh_: target, destination

**Luồng tự động**:
Một kích hoạt, rồi điều kiện, rồi các bước, chạy với quyền của người xuất bản. Không bao giờ duyệt hay gửi hồ sơ thay người.
_Tránh_: workflow, automation (khi nói với người dùng), bot

**Trang**:
Một màn hình đơn vị tự dựng bằng phần tử kéo thả, có nguồn dữ liệu, sự kiện, quyền mở, bản đang sửa và bản đã xuất bản.
_Tránh_: page, giao diện (khi nói một trang cụ thể)

**Phần tử**:
Một khối đặt lên trang, như tiêu đề, bảng, nút, khung biểu mẫu, thẻ số liệu.
_Tránh_: widget (khi ở trên trang), component

**Tiện ích**:
Một khối trên Trang của tôi, lấy dữ liệu từ một dịch vụ.
_Tránh_: widget, card

**Trang của tôi**:
Trang chủ riêng của mỗi người, gồm khối do đơn vị ghim và khối người đó tự thêm.
_Tránh_: dashboard, trang chủ (khi nói của một người)

### Gói tính năng

**Gói tính năng**:
Một đơn vị cài đặt gồm bộ dữ liệu, biểu mẫu, loại hồ sơ, luồng, trang, quy tắc và công cụ trợ lý, có phiên bản.
_Tránh_: module, plugin (plugin là kết nối dữ liệu ngoài kiểu cũ), app

**Kho tính năng**:
Nơi liệt kê các gói để cài, cập nhật và giao cho đơn vị.
_Tránh_: marketplace, store

**Bộ gói**:
Một mục trong kho cài một lần nhiều gói, ví dụ Bộ Giao việc. Mỗi gói trong bộ vẫn giao và cập nhật riêng.
_Tránh_: gói lớn, suite

**Gói cần**:
Gói phải có trước thì một gói khác mới cài và giao được.
_Tránh_: dependency (khi nói với người dùng)

**Phần mở rộng**:
Phần một gói thêm vào gói khác, như một trường, một thẻ trên trang hay một loại hồ sơ. Chỉ hoạt động khi cả hai gói cùng có.
_Tránh_: plugin con, add-on

**Giao gói**:
Gắn một gói với một đơn vị kèm mức Kế thừa, Sử dụng, Quản lý hoặc Ẩn. Đơn vị con kế thừa đơn vị cha trừ khi đặt riêng.
_Tránh_: bật/tắt tính năng, phân quyền gói

**Cài đặt gói theo đơn vị**:
Giá trị gói cho từng đơn vị tự đặt, như ngưỡng cảnh báo hay giờ nhắc hạn, kế thừa theo cây đơn vị.
_Tránh_: cấu hình phòng

**Người dựng**:
Người được đơn vị cấp quyền dựng gói bằng các loại có sẵn, không viết mã.
_Tránh_: dev, citizen developer, lập trình viên (khi không viết mã)

**Chủ gói**:
Đơn vị chịu trách nhiệm một gói trong kho, có ít nhất hai người bảo trì.
_Tránh_: tác giả gói (khi nói về trách nhiệm)

**Xưởng dựng gói**:
Nơi người dựng tạo, thử và gửi gói, với bảng thử và dữ liệu mẫu tách khỏi dữ liệu thật.
_Tránh_: môi trường dev, sandbox

**Tầng phát hành**:
Phạm vi một phiên bản gói được dùng: nháp, trong đơn vị, chia sẻ có mời, toàn công ty, chính thức. Tầng càng rộng càng phải kiểm nhiều.
_Tránh_: kênh phát hành, môi trường

**Quyền gói xin**:
Những thứ ngoài gói mà gói cần đụng tới, như bảng lõi, máy chủ đã khai, kênh gửi. Quản trị cấp từng quyền lúc cài.
_Tránh_: permission (khi nói với người dùng)

**Danh tính gói**:
Danh tính luồng của gói dùng khi chạy, chỉ có quyền được cấp lúc cài, không phụ thuộc người dựng.
_Tránh_: tài khoản dịch vụ, bot

**Lớp tùy biến**:
Những chỗ đơn vị sửa trên gói đã cài. Bản cập nhật gói áp lên gói gốc và giữ nguyên lớp này.
_Tránh_: bản sửa riêng, fork (khi chưa nhân bản thành gói mới)

**Phiên bản đang ghim**:
Bản của một gói mà một đơn vị đang dùng. Đơn vị con kế thừa bản của đơn vị cha trừ khi đặt riêng. Một gói chạy tối đa hai bản cùng lúc.
_Tránh_: bản cài (khi nói về một đơn vị), version

**Nhóm dùng thử**:
Danh sách người được dùng bản mới của một gói trước đơn vị của họ.
_Tránh_: beta tester, người thử nghiệm

**Bản vá, bản nhỏ, bản lớn**:
Ba loại phiên bản gói. Bản vá chỉ sửa lỗi. Bản nhỏ chỉ thêm. Bản lớn đổi hoặc xóa thứ đã có, như đổi kiểu một trường, nên phải có cầu nối dữ liệu.
_Tránh_: breaking change, bản nâng cấp (khi chưa rõ loại)

**Cầu nối dữ liệu**:
Quy tắc giữ cột của bản cũ và cột của bản mới khớp nhau theo cả hai chiều, trong lúc hai bản cùng chạy.
_Tránh_: migration (khi nói với người dùng), đồng bộ (đồng bộ là chép từ nguồn ngoài)

**Đợt triển khai**:
Một nhóm đơn vị được nâng lên bản mới cùng lúc, có thời gian theo dõi và ngưỡng tự dừng.
_Tránh_: rollout, canary

**Hạn chuyển**:
Ngày cuối cùng một đơn vị còn được ở bản cũ của gói. Hết hạn thì đơn vị tự được nâng ngoài giờ. Mặc định 30 ngày.
_Tránh_: deadline nâng cấp

**Hạ bản**:
Ghim một đơn vị về bản trước của gói. Trong lúc hai bản còn chạy song song thì không mất dữ liệu.
_Tránh_: rollback, khôi phục (khôi phục là lấy lại từ ảnh chụp)

**Loại**:
Một thứ có trong danh sách loại của lõi, như loại trường, loại phần tử, loại dịch vụ. Chỉ đội phát triển thêm loại mới bằng mã; người dựng ghép các loại có sẵn.
_Tránh_: plugin (plugin là kết nối dữ liệu ngoài kiểu cũ), component

### Giao việc

**Công việc**:
Một việc lãnh đạo giao cho một người chủ trì, có hạn, trạng thái và tiến độ.
_Tránh_: task, nhiệm vụ

**Chủ trì**:
Người chịu trách nhiệm chính một công việc. Mỗi công việc có đúng một chủ trì.
_Tránh_: người thực hiện, assignee

**Phối hợp**:
Những người cùng làm công việc nhưng không chịu trách nhiệm chính.
_Tránh_: người hỗ trợ, thành viên

**Tình trạng thời hạn**:
Kết luận về hạn của công việc: Bình thường, Sắp hết thời lượng, Quá hạn, Hoàn thành muộn, Đã kết thúc. Tách khỏi trạng thái công việc.
_Tránh_: trạng thái hạn, deadline status

**Ngưỡng cảnh báo**:
Phần trăm thời gian còn lại mà dưới mức đó công việc là Sắp hết thời lượng. Mặc định 25%, đặt theo đơn vị.
_Tránh_: ngưỡng nhắc

**Báo cáo tuần**:
Báo cáo một người viết mỗi tuần cho một công việc hoặc dự án mình tham gia.
_Tránh_: báo cáo tiến độ (khi nói báo cáo tuần)

**Việc chi tiết**:
Một phần việc bên trong dự án, có người thực hiện, hạn và tiến độ riêng.
_Tránh_: công việc con, sub-task

**Điểm K**:
Điểm thưởng hoặc phạt hằng tháng gắn với tiêu chí và công việc cụ thể, do lãnh đạo duyệt.
_Tránh_: điểm KPI, điểm thi đua

**KNL**:
Khung năng lực: danh mục năng lực, mức của từng người và phân bổ năng lực trên công việc.
_Tránh_: kỹ năng, competency

**Hồi tố**:
Khai một việc đã làm trong quá khứ để được ghi nhận, qua hồ sơ có duyệt.
_Tránh_: bổ sung việc cũ

### Phát triển

**Xưởng phát triển tự động**:
Cách MiraiKobo được làm từ G0: tác tử AI viết mã và tự kiểm, chương trình điều phối chọn việc và mở khóa giai đoạn theo tín hiệu của CI.
_Tránh_: AI tự làm (khi nói về cả hệ thống), pipeline

**Mã nghiệm thu**:
Mã của một dòng nghiệm thu, như NT-2d-05 hay NT-G7-08. Mỗi mã có ít nhất một kiểm thử ghi đúng mã đó; chỉ CI đánh dấu mã đã đạt.
_Tránh_: test case (khi nói về yêu cầu), ticket

**Đặc tả đóng băng**:
Bộ kế hoạch, ADR, mô tả màn và mockup đã soát mâu thuẫn và được người duyệt trước khi xưởng chạy, gắn thẻ dac-ta-v1. Sau đó chỉ đổi qua trọng tài đặc tả.
_Tránh_: yêu cầu cuối cùng, spec chốt

**Cổng**:
Bộ kiểm do máy chạy, quyết định một PR được gộp hay một giai đoạn được coi là xong.
_Tránh_: review (khi do máy kiểm), quality gate

**Kiểm thử giấu**:
Phần kiểm thử nghiệm thu nằm ở kho riêng, tác tử lập trình không đọc được, chỉ CI chạy.
_Tránh_: holdout, test bí mật

**Trọng tài đặc tả**:
Vai tác tử làm rõ chỗ đặc tả mơ hồ hay mâu thuẫn theo thứ bậc của đặc tả, ghi lại quyết định. Không được đổi nguyên tắc hay ADR đã chốt.
_Tránh_: product owner, người quyết định

**Việc kẹt**:
Việc trượt cổng ba lần hoặc vượt ngân sách; trọng tài chia nhỏ hay lập lại kế hoạch, hoặc đưa vào hàng chờ người.
_Tránh_: blocked (khi chỉ là đang chờ việc khác)
