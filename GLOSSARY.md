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

**Trạng thái hồ sơ**:
Một trong: Nháp, Chờ duyệt, Đã duyệt, Đã trả lại, Từ chối, Đã hủy (người lập rút), Đã đóng vì việc bị hủy (lõi tự đóng khi dòng gốc bị hủy). Hồ sơ chỉ sửa được khi Nháp hoặc Đã trả lại. Thay đổi sau khi duyệt là một hồ sơ mới trỏ tới hồ sơ cũ.
_Tránh_: Bị trả lại, Đang sửa, về Nháp (khi nói hồ sơ đã trả lại)

**Mã hồ sơ**:
Tiền tố do loại hồ sơ khai cộng số tự tăng theo loại, ví dụ GH-0034. Tiền tố không trùng mã dòng của bảng nào.
_Tránh_: số phiếu, mã yêu cầu

**Dòng gắn kèm**:
Dòng của một bảng mà loại hồ sơ khai là gắn với hồ sơ, như dòng Công việc của hồ sơ Gia hạn. Lõi hồ sơ đổi trạng thái của dòng khi gửi, trả lại, tự đóng; khi duyệt chỉ luồng Áp kết quả của loại đó được đổi dòng.
_Tránh_: bản ghi liên quan

**Áp kết quả**:
Luồng của một loại hồ sơ, chạy sau khi người duyệt bấm duyệt, ghi kết quả vào dòng gắn kèm, ví dụ "Áp kết quả gia hạn" đặt Hạn mới. Không bao giờ duyệt hay gửi hồ sơ.
_Tránh_: luồng duyệt, tự duyệt

**Hồ sơ chờ duyệt**:
Hộp của người duyệt, gồm các hàng chờ theo loại hồ sơ có hồ sơ đang chờ chính người đó duyệt. Là mục menu của lõi.
_Tránh_: inbox, việc chờ (khi nói hồ sơ)

**Ủy quyền duyệt**:
Một người duyệt giao quyền duyệt của mình cho người khác trong một khoảng ngày, cho một loại hồ sơ hay mọi loại. Lịch sử hồ sơ ghi người duyệt thay.
_Tránh_: duyệt hộ (khi không có ủy quyền)

**Sửa khi duyệt**:
Người duyệt sửa những trường mà loại hồ sơ cho phép trước khi duyệt; hồ sơ lưu cả bản trước và bản sau.
_Tránh_: duyệt có điều chỉnh (khi không sửa trường)

### Người và vai trò

**Đơn vị**:
Một nút trong cây tổ chức của lõi (`units`), như Phòng Tổng hợp hay Tổ Lễ tân. Đơn vị con thuộc đơn vị cha qua `units.parent_id`.
_Tránh_: phòng ban (khi nói chung), department

**Đơn vị đang làm việc**:
Đơn vị mà người dùng đang thao tác cho nó. Người kiêm nhiệm chọn ở đầu thanh bên; quyền, gói và menu tính theo đơn vị này.
_Tránh_: đơn vị mặc định, đơn vị chính (khi nói lúc đang làm)

**Vai trò theo đơn vị**:
Vai trò của một người ở một đơn vị trong một khoảng ngày (`unit_roles`): Lãnh đạo, Chuyên viên, Giám đốc, Quản trị đơn vị; từ G9 thêm quyền dựng gói. Người có vai trò ở nhiều đơn vị là người kiêm nhiệm.
_Tránh_: chức danh (chức danh chỉ để hiện)

**Lãnh đạo**:
Trưởng hoặc phó của một đơn vị. Duyệt hồ sơ của đơn vị theo tuyến duyệt, giao việc.
_Tránh_: quản lý (dễ lẫn với mức Quản lý của gói)

**Chuyên viên**:
Người của đơn vị không phải lãnh đạo. Nhận việc, lập và gửi hồ sơ, không duyệt hồ sơ.
_Tránh_: nhân viên, cộng tác viên, thực tập sinh (khi nói vai trò)

**Giám đốc**:
Vai trò xem và theo dõi mọi đơn vị trong nhánh của mình, như Tổng hợp đơn vị; là người theo dõi trên tuyến của hồ sơ Đề nghị dự án.
_Tránh_: ban giám đốc (đó là một đơn vị)

**Quản trị hệ thống**:
Người có vai trò `admin` của lõi: khai máy chủ và kênh gửi, cài và giao gói cho mọi đơn vị, tạm dừng gói, xem nhật ký quản trị.
_Tránh_: quản trị (khi không rõ hệ thống hay đơn vị), admin (khi nói với người dùng)

**Quản trị đơn vị**:
Người được giao quản trị một đơn vị: giao gói, chọn ngày nâng bản, cài đặt gói, bố cục menu và khối ghim cho đơn vị mình và đơn vị con. Đơn vị không có quản trị đơn vị riêng thì quản trị đơn vị gần nhất ở cấp trên làm thay.
_Tránh_: quản trị (khi không rõ), người quản lý gói, người có quyền quản lý menu

**Nhóm duyệt kho**:
Nhóm cấp hệ thống duyệt gói gửi lên tầng Toàn công ty trở lên (quản trị hệ thống và người được giao).
_Tránh_: hội đồng duyệt, reviewer

**Nhóm an toàn thông tin**:
Nhóm cấp hệ thống duyệt thêm gói gọi máy chủ ngoài và rà quyền gói định kỳ.
_Tránh_: bộ phận bảo mật

**Chủ dữ liệu**:
Lãnh đạo của đơn vị sở hữu một bộ dữ liệu; duyệt thêm gói muốn đọc bộ dữ liệu đó khi nó là bảng lõi hay bảng nhạy cảm.
_Tránh_: chủ bảng, data owner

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

**Chuỗi kiểm quyền**:
Năm bước mọi lần đọc, ghi đều đi qua (`data/access.py`): quyền vai trò, gói được giao, quyền trên đối tượng, phạm vi dòng, quyền theo trường. Bước nào từ chối thì dừng.
_Tránh_: middleware quyền, phân quyền (khi nói cả chuỗi)

**Quyền Quản lý trên bộ dữ liệu**:
Quyền sửa trường, kiểu xem chung và khóa, khai dịch vụ và cấp quyền trên một bộ dữ liệu. Mặc định có ở Lãnh đạo và Quản trị đơn vị của đơn vị sở hữu.
_Tránh_: quyền quản lý dữ liệu của phòng, chủ bảng

**Phạm vi dòng**:
Điều kiện gắn vào bộ dữ liệu quyết định người xem thấy dòng nào, như "đơn vị bằng đơn vị người xem".
_Tránh_: row-level security, lọc quyền

**Quyền theo trường**:
Mỗi trường ẩn, chỉ đọc hay sửa được theo vai trò.
_Tránh_: phân quyền cột

**Trường nhạy cảm**:
Trường gắn cờ nhạy cảm, như lương: mặc định ẩn, trợ lý không đọc, không tìm được bằng Ctrl K.
_Tránh_: trường bí mật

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

**Dùng ở**:
Danh sách trang, luồng, tiện ích, công cụ trợ lý đang dùng một dịch vụ hay nguồn; hiện trước khi sửa hay xóa.
_Tránh_: tham chiếu, phụ thuộc (khi nói nơi dùng dịch vụ)

**Dịch vụ gộp**:
Dịch vụ đọc gộp kết quả của vài dịch vụ đọc, có ánh xạ trường của từng dịch vụ con. Một dịch vụ con lỗi thì cả dịch vụ báo lỗi.
_Tránh_: union, dịch vụ tổng

**Dịch vụ tổng hợp khai báo**:
Dịch vụ nhóm, gộp, xếp hạng, tính tỉ lệ khai bằng cấu hình và dịch từ cây cú pháp; không nhận chuỗi SQL.
_Tránh_: tổng hợp SQL, truy vấn tự viết

**Kiểu xem riêng**:
Kiểu xem chỉ người tạo thấy và sửa.
_Tránh_: view cá nhân

**Kiểu xem khóa**:
Kiểu xem không ai sửa cấu hình được, trừ người có quyền Quản lý trên bộ dữ liệu. Báo cáo dạng danh sách là kiểu xem khóa.
_Tránh_: báo cáo (khi chỉ là một kiểu xem)

**Thùng rác**:
Nơi giữ đối tượng và dòng đã xóa 72 giờ trước khi xóa hẳn; khôi phục được.
_Tránh_: lưu trữ, archive

**Ảnh chụp**:
Bản lưu cấu trúc và dữ liệu của một bảng, trang hay gói tại một lúc, giữ 30 ngày, để khôi phục khi có sự cố dữ liệu.
_Tránh_: backup (sao lưu là của cả CSDL), phiên bản

### Biểu mẫu, trang và tự động hóa

**Biểu mẫu**:
Kiểu xem để nhập dữ liệu, có đích là dòng (ghi vào bảng) hoặc hồ sơ (đi qua quy tắc và tuyến duyệt).
_Tránh_: form (khi nói với người dùng)

**Đích**:
Nơi một biểu mẫu gửi dữ liệu tới: dòng hoặc hồ sơ.
_Tránh_: target, destination

**Luồng tự động**:
Một kích hoạt, rồi điều kiện, rồi các bước. Luồng của đơn vị chạy với quyền của người xuất bản; luồng của gói chạy bằng danh tính gói. Không bao giờ duyệt hay gửi hồ sơ thay người.
_Tránh_: workflow, automation (khi nói với người dùng), bot

**Webhook**:
Gửi một sự kiện của bảng ra máy chủ đã khai (webhook gửi ra), hoặc địa chỉ có khóa để hệ thống ngoài kích hoạt một luồng (webhook vào).
_Tránh_: callback, API gọi ra (khi là webhook)

**Quy trình**:
Đối tượng của gói gom biểu mẫu, loại hồ sơ, luồng của một thao tác trên dòng, như "Gia hạn công việc", kèm sơ đồ trạng thái chỉ đọc.
_Tránh_: quy trình (khi nói một thủ tục cụ thể), workflow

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

**Bố cục đơn vị**:
Chế độ của Trang của tôi để quản trị đơn vị ghim hay bỏ ghim khối cho mọi người của đơn vị.
_Tránh_: trang đơn vị

**Mục menu**:
Một lối vào trên thanh bên, từ lõi, gói, trang tự dựng hay liên kết tới máy chủ đã khai. Menu lắp cho từng người; menu chỉ là lối vào, quyền vẫn kiểm ở máy chủ.
_Tránh_: tab, link (khi nói mục menu)

**Huy hiệu**:
Số đếm cạnh mục menu, lấy từ một dịch vụ với quyền người xem; bằng 0 thì không hiện.
_Tránh_: badge (khi nói với người dùng)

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

**Mức Quản lý của gói**:
Mức giao cho phép Lãnh đạo hoặc Quản trị đơn vị của đơn vị đó sửa cài đặt gói theo đơn vị, dòng danh mục của gói và bản nhân bản trang của gói. Công thức, trạng thái, tuyến duyệt, luồng, trường của gói chỉ đổi bằng bản mới của gói; lớp tùy biến có từ G9.
_Tránh_: quyền quản lý gói (khi nói về một người), người quản lý gói

**Cài đặt gói theo đơn vị**:
Giá trị gói cho từng đơn vị tự đặt, như ngưỡng cảnh báo hay giờ nhắc hạn, kế thừa theo cây đơn vị.
_Tránh_: cấu hình phòng

**Người dựng**:
Người được quản trị đơn vị cấp quyền dựng gói bằng các loại có sẵn, không viết mã (G9).
_Tránh_: dev, citizen developer, lập trình viên (khi không viết mã)

**Chủ gói**:
Đơn vị chịu trách nhiệm một gói trong kho. Từ tầng Toàn công ty trở lên, chủ gói có ít nhất hai người bảo trì.
_Tránh_: tác giả gói (khi nói về trách nhiệm)

**Người bảo trì**:
Người của đơn vị chủ gói sửa lỗi, trả lời phản hồi và phát hành bản mới của gói. Người bảo trì nghỉ thì quản trị đơn vị chủ gói nhận thay.
_Tránh_: maintainer (khi nói với người dùng)

**Kiểm tự động**:
Bộ kiểm máy chạy khi lưu và khi gửi gói (luật D3, D4, quyền xin, chi phí, phụ thuộc, kịch bản thử), ra một phiếu kiểm.
_Tránh_: CI (khi nói về gói), lint

**Duyệt kho**:
Bước người của nhóm duyệt kho xem phiếu kiểm, quyền xin, so sánh với bản trước rồi duyệt hay trả lại một bản gói.
_Tránh_: kiểm duyệt, review gói (khi là máy kiểm)

**Tự duyệt**:
Bản cập nhật nhỏ không thêm quyền, không thêm máy chủ, không xóa trường và kiểm tự động đạt thì được duyệt không cần người.
_Tránh_: duyệt tự động (khi nói hồ sơ: hồ sơ không bao giờ tự duyệt)

**Tham số khi cài**:
Giá trị gói để trống và người cài điền, như người duyệt cấp 2 hay máy chủ kho vật tư.
_Tránh_: biến môi trường, cấu hình cứng

**Kịch bản thử**:
Chuỗi thao tác người dựng khai cho gói (ví dụ gửi hồ sơ rồi duyệt), kiểm tự động chạy lại trên dữ liệu mẫu của gói mỗi lần gửi.
_Tránh_: test case (khi nói với người dựng)

**Xưởng dựng gói**:
Nơi người dựng tạo, thử và gửi gói, với bảng thử và dữ liệu mẫu tách khỏi dữ liệu thật.
_Tránh_: môi trường dev, sandbox

**Tầng phát hành**:
Phạm vi một phiên bản gói được dùng: nháp, trong đơn vị, chia sẻ có mời, toàn công ty, chính thức. Tầng càng rộng càng phải kiểm nhiều.
_Tránh_: kênh phát hành, môi trường

**Quyền gói xin**:
Những thứ ngoài gói mà gói cần đụng tới, như bảng lõi, máy chủ đã khai, kênh gửi, tên bí mật, công cụ trợ lý ghi nháp. Người cài cấp từng quyền lúc cài (G9).
_Tránh_: permission (khi nói với người dùng)

**Danh tính gói**:
Danh tính luồng của gói dùng khi chạy, có từ G7: ghi được bảng của gói và bảng của gói khác đã khai quyền ghi; từ G9 chỉ có các quyền được cấp lúc cài. Không phụ thuộc người dựng.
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

**Bản hiện hành, bản cũ**:
Hai bản tối đa của một gói đang chạy: bản hiện hành nhận đơn vị mới được giao; bản cũ chỉ còn đơn vị chưa nâng, đến hạn chuyển.
_Tránh_: bản mới nhất (khi bản đó chưa thành hiện hành), bản trước

**Mở rộng, song song, thu gọn**:
Ba bước đổi dữ liệu của bản lớn: thêm cột mới, chạy hai bản với cầu nối dữ liệu, rồi xóa cột cũ khi không còn đơn vị ở bản cũ.
_Tránh_: migrate một lần

**Cách triển khai**:
Cách bản mới đến các đơn vị: Tự động ban đêm, Theo đợt, Đơn vị chọn ngày, Chuyển một lần. Loại bản quyết định cách nào được chọn.
_Tránh_: chiến lược phát hành

**Ngưỡng tự dừng**:
Điều kiện chủ gói đặt cho triển khai theo đợt (tỉ lệ lỗi, lỗi lặp, số báo lỗi); vượt thì triển khai tự dừng, không chuyển thêm đơn vị.
_Tránh_: ngưỡng cảnh báo (đó là của Giao việc)

**Tạm dừng gói**:
Quản trị hệ thống tắt mọi luồng của gói trên toàn công ty và cho trang hiện "Đang bảo trì"; dữ liệu giữ nguyên.
_Tránh_: gỡ gói, ngừng phát triển

**Ngừng phát triển**:
Gói không nhận cài mới; đơn vị đang dùng được báo và có hạn ngừng dùng.
_Tránh_: tạm dừng gói, hạn chuyển (hạn chuyển là giữa hai bản)

**Hạn mức**:
Giới hạn tài nguyên của một gói (lượt chạy, dung lượng) do quản trị hệ thống đặt; vượt thì báo chủ gói, nặng thì tạm dừng luồng của gói.
_Tránh_: quota (khi nói với người dùng)

**Hạn chuyển**:
Ngày cuối cùng một đơn vị còn được ở bản cũ của gói. Hết hạn thì đơn vị tự được nâng ngoài giờ. Mặc định 30 ngày.
_Tránh_: deadline nâng cấp

**Hạ bản**:
Ghim một đơn vị về bản trước của gói. Trong lúc hai bản còn chạy song song thì không mất dữ liệu.
_Tránh_: rollback, khôi phục (khôi phục là lấy lại từ ảnh chụp)

**Tiêu chí nghiệm thu của gói**:
Một điều gói phải làm được, do người dựng ghi bằng lời thường, có mã TC-01, TC-02… Mỗi tiêu chí gắn ít nhất một kịch bản thử; gói chỉ gửi lên kho được khi mọi tiêu chí có kịch bản đạt.
_Tránh_: yêu cầu (khi nói về gói), test case

**Kịch bản thử**:
Chuỗi bước người dựng ghi bằng cách thao tác như người dùng thật trên khung xem trước của xưởng, cộng các điều phải đúng. Là dữ liệu, không phải mã; chạy lại được bất cứ lúc nào trên dữ liệu mẫu.
_Tránh_: test, script

**Điều phải đúng**:
Một bước kiểm trong kịch bản thử, chọn từ danh sách cố định: thấy chữ, số dòng, giá trị ô, trạng thái hồ sơ, thao tác bị chặn, thông báo đã gửi, máy chủ giả lập nhận yêu cầu, luồng chạy đạt.
_Tránh_: assert, kỳ vọng (khi nói với người dùng)

**Người dùng mẫu**:
Người giả theo vai trò trong không gian dựng, ví dụ "Người dùng mẫu 01 · Nhân viên · Phòng mẫu A", dùng để chạy thử và chạy kịch bản. Không bao giờ là người thật.
_Tránh_: tài khoản thử, user test

**Máy chủ giả lập**:
Bản giả của một máy chủ đã khai trong không gian dựng hay môi trường thử: ghi lại mọi yêu cầu, trả phản hồi mẫu, không gửi gì ra ngoài.
_Tránh_: mock (khi nói với người dùng), máy chủ thử

**Đồng hồ giả**:
Giờ riêng của không gian dựng, mặc định cố định; kịch bản thử đặt được giờ để thử giờ chốt, hạn và lịch chạy.
_Tránh_: giờ hệ thống (khi nói về không gian dựng)

**Mẫu khởi đầu**:
Gói mẫu chính thức để người dựng bắt đầu, có sẵn tiêu chí và kịch bản thử làm ví dụ.
_Tránh_: template (khi nói với người dùng)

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

**Trạng thái công việc**:
Một trong 6: Nháp, Chờ duyệt, Đang thực hiện, Chờ duyệt hoàn thành, Hoàn thành, Đã hủy. Chỉ đổi qua biểu mẫu, hồ sơ hoặc luồng Áp kết quả, không sửa tay trên lưới.
_Tránh_: tình trạng (tình trạng thời hạn là khái niệm khác)

**Người giao**:
Lãnh đạo giao một công việc cho chủ trì; người được hủy hay điều chỉnh việc đó.
_Tránh_: người tạo (khi việc do đề xuất mà có)

**Dự án**:
Một nhóm việc chi tiết có đề nghị, duyệt 1 cấp bởi Lãnh đạo phòng, theo dõi tiến độ theo tuần.
_Tránh_: công việc lớn, chương trình

**Kỳ K**:
Một tháng tính Điểm K, có hạn đề xuất và trạng thái mở hay đã đóng.
_Tránh_: đợt K

**Hồ sơ K**:
Bảng ghi điểm K đã duyệt của từng người theo công việc và kỳ K; điểm đề xuất đi qua hồ sơ Duyệt K.
_Tránh_: phiếu K

**Phân bổ KNL**:
Bảng con của Công việc hay Dự án ghi tỉ trọng từng năng lực theo người; mỗi cột cộng đủ 100%.
_Tránh_: phân công kỹ năng

**Pi**:
Hệ số hiệu quả của một người theo một năng lực, có giai đoạn hiệu lực.
_Tránh_: KPI, điểm năng lực

**Điểm hiệu quả**:
Điểm tổng hợp của một người trong kỳ: 60% khối lượng hoàn thành theo hệ số mức, 20% chất lượng theo sao, 20% đúng hạn (6f).
_Tránh_: điểm thi đua

**Khung thư mục**:
Mẫu cây thư mục áp cho công việc hay dự án mới của Kho tài liệu.
_Tránh_: template thư mục

**Phiên AI**:
Một lần dùng công cụ AI, đồng bộ chỉ đọc từ nguồn số liệu dùng AI.
_Tránh_: session

**Gắn phiên AI**:
Bảng nội bộ nối một phiên AI với một công việc; nguồn AI không biết việc gắn này.
_Tránh_: liên kết phiên (khi ghi về nguồn)

**Giấy phép AI**:
Bảng giấy phép dùng công cụ AI của từng người, có ngày hết hạn; luồng nhắc khi sắp hết.
_Tránh_: license (khi nói với người dùng)

### Phát triển

**Xưởng phát triển tự động**:
Cách MiraiKobo được làm từ G0: tác tử AI viết mã và tự kiểm, chương trình điều phối chọn việc và mở khóa giai đoạn theo tín hiệu của CI.
_Tránh_: AI tự làm (khi nói về cả hệ thống), pipeline

**Mã nghiệm thu**:
Mã của một dòng nghiệm thu, như NT-2d-05 hay NT-G7-09. Mỗi mã có ít nhất một kiểm thử ghi đúng mã đó; chỉ CI đánh dấu mã đã đạt. Mã kế hoạch ghi "xem NT-…" là cùng một kiểm với mã màn đó: một kiểm thử ghi cả hai mã.
_Tránh_: test case (khi nói về yêu cầu), ticket

**Dữ liệu mẫu chuẩn**:
Bộ dữ liệu giả lập dùng chung cho màn, mockup và kiểm thử: cây Công ty Demo 38 đơn vị, 1.240 người, vai trò, máy chủ đã khai, bảng mẫu (`docs/du_lieu_mau.md`, `data/mau_chuan/`).
_Tránh_: dữ liệu mẫu (khi nói dữ liệu mẫu của một gói trong xưởng dựng gói), fixture

**Đồng hồ chuẩn**:
Giờ giả của môi trường thử, mặc định thứ Sáu 04/12/2026 09:00 (+07:00), ghi ở `app_clock`. Mọi mốc giờ của nghiệm thu tính theo đồng hồ này.
_Tránh_: giờ hệ thống (khi nói trong kiểm thử)

**Ngày làm việc**:
Thứ Hai đến thứ Sáu, trừ ngày nghỉ trong lịch lễ của lõi.
_Tránh_: ngày (khi hạn tính bằng ngày làm việc)

**Máy giả lập**:
Máy chủ thay cho một máy chủ đã khai ở môi trường thử, có nhật ký mọi yêu cầu nhận được.
_Tránh_: mock (khi nói với người duyệt), stub

**Bộ dữ liệu GIAOVIEC**:
Dữ liệu GIAOVIEC thật đã xóa thông tin cá nhân, kèm kết quả GIAOVIEC tính trên chính dữ liệu đó; ở kho riêng chỉ CI đọc. Dùng để đối chiếu Bộ Giao việc.
_Tránh_: dữ liệu thật, dữ liệu minh họa (dữ liệu minh họa là của màn hàng 5–6)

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
