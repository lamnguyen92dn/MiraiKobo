---
status: accepted
---
# Bản gói chạy song song: ghim theo đơn vị, tối đa hai bản, mở rộng → song song → thu gọn

Mỗi gói chỉ cài một lần cho cả hệ thống. Trước đây, cập nhật gói đổi bản cho mọi đơn vị cùng lúc. Muốn quay lại thì chỉ có ảnh chụp, và như vậy mất dữ liệu nhập sau lúc chụp.

Gói cần được cập nhật theo cách khác:
- đơn vị đang dùng không bị cắt ngang;
- đơn vị mới giao gói thì dùng bản mới;
- bản mới đến các đơn vị theo đợt;
- quay lại bản cũ không mất dữ liệu.

Khó nhất là dữ liệu dùng chung: mọi bản cùng đọc và ghi một bảng Postgres thật (ADR 0002).

Vì vậy:
- **Bản đã phát hành không sửa.** Muốn sửa thì phát hành bản mới. Mỗi bản giữ cấu hình riêng: trang, biểu mẫu, luồng, kiểu xem, mục menu.
- **Ghim phiên bản theo đơn vị.**
  - Giao gói ghi cả phiên bản. Đơn vị con kế thừa bản của đơn vị cha, như kế thừa mức giao, trừ khi đặt riêng.
  - Người dùng thấy bản của đơn vị đang làm việc. Đơn vị mới được giao gói thì nhận bản hiện hành.
  - Ngoại lệ duy nhất là **nhóm dùng thử**: một danh sách người được ghim bản mới trước đơn vị của họ.
- **Tối đa hai bản trên một lần cài:** bản hiện hành và bản cũ.
  - **Hạn chuyển:** bản cũ có hạn 30 ngày, tính từ lúc bản mới thành hiện hành. Hết hạn thì đơn vị tự được nâng, ngoài giờ làm việc.
  - **Bản vá của bản hiện hành** thay ngay bản đó, không tính là bản thứ ba.
  - **Bản cũ không nhận thay đổi nào.** Lỗi nặng ở bản cũ thì xử lý bằng cách đưa đơn vị lên bản hiện hành.
  - **Không phát hành bản lớn tiếp theo** khi bản cũ chưa thu gọn xong.
- **Dữ liệu đổi theo ba bước: mở rộng → song song → thu gọn.**
  - **Mở rộng:** bản vá và bản nhỏ chỉ được thêm. Bản lớn, lúc cài, cũng chỉ thêm cột hoặc bảng; cột mới được điền dần ở nền theo lô.
  - **Song song:** trong lúc hai bản cùng chạy, **cầu nối dữ liệu** giữ cột cũ và cột mới khớp nhau theo cả hai chiều.
    - Máy tự sinh cầu nối cho các trường hợp: đổi tên, đổi kiểu, tách trường, gộp trường.
    - Trường hợp khác thì người dựng viết cầu nối bằng công thức. Kiểm tự động chạy cầu nối trên dữ liệu mẫu, theo cả hai chiều.
  - **Thu gọn:** chỉ làm khi không còn đơn vị nào ở bản cũ. Bước này xóa cột cũ, có ảnh chụp trước và vào thùng rác 72 giờ.
  - **Không viết được cầu nối:** bản đó phải "chuyển một lần". Mọi đơn vị đổi cùng lúc, ngoài giờ, báo trước 7 ngày, và bắt buộc qua duyệt kho.
- **Mỗi sự kiện chỉ một bản xử lý.**
  - Sự kiện trên một dòng dữ liệu do bản của đơn vị sở hữu dòng xử lý, theo phạm vi dòng.
  - Không xác định được đơn vị thì bản hiện hành xử lý.
  - Luồng chạy theo lịch thì chạy riêng cho từng đơn vị, với bản của đơn vị đó.
- **Người đang thao tác không bị cắt ngang.**
  - Đổi bản chỉ có hiệu lực từ lần mở trang kế tiếp.
  - Biểu mẫu gửi kèm số phiên bản. Máy chủ vẫn nhận biểu mẫu của bản trước trong 24 giờ.
- **Có bốn cách triển khai.** Chủ gói chọn khi phát hành, quản trị hệ thống sửa được:

  | Cách | Diễn ra |
  |---|---|
  | Tự động ban đêm | Mọi đơn vị được nâng trong khung 20:00–06:00 |
  | Theo đợt | Nhóm dùng thử → khoảng 30% đơn vị → còn lại. Mỗi đợt theo dõi ít nhất 24 giờ rồi tự sang đợt sau. Tự dừng khi vượt ngưỡng lỗi |
  | Đơn vị chọn ngày | Quản trị đơn vị chọn ngày nâng trong hạn chuyển |
  | Chuyển một lần | Mọi đơn vị đổi cùng lúc, ngoài giờ, báo trước 7 ngày |

  | Loại bản | Mặc định | Được chọn |
  |---|---|---|
  | Bản vá | Tự động ban đêm | Tự động ban đêm, Theo đợt |
  | Bản nhỏ tự duyệt (không thêm quyền, không thêm máy chủ) | Theo đợt | Theo đợt, Tự động ban đêm |
  | Bản nhỏ cần duyệt kho | Theo đợt | Chỉ Theo đợt |
  | Bản lớn | Đơn vị chọn ngày | Chỉ Đơn vị chọn ngày (bắt buộc) |
  | Bản lớn không viết được cầu nối | Chuyển một lần | Chỉ Chuyển một lần (bắt buộc) |

- **Quay lại bản trước:** "Hạ bản" chỉ là ghim đơn vị về bản cũ. Trong lúc hai bản còn chạy song song, dữ liệu nhập ở bản mới vẫn còn nhờ cầu nối. Ảnh chụp chỉ dùng khi có sự cố dữ liệu.
- **Gói cần kiểm theo từng đơn vị.** Ví dụ: đơn vị còn ở Giao việc 1.0 thì không nâng được Hồi tố 1.1 (bản này cần Giao việc 1.1). Kho đề nghị nâng kèm cho đơn vị đó.
- **Lớp tùy biến:** chỗ đụng nhau với bản mới được giải quyết khi chính đơn vị đó nâng, không chặn các đơn vị khác.

Các phương án đã loại:
- **Mỗi bản một bản sao dữ liệu:** thành hai nguồn sự thật, không tổng hợp chung được, và gộp lại khi chuyển bản rất khó.
- **Ghim theo từng người:** trong một phòng, người đề xuất và người duyệt sẽ thấy hai giao diện khác nhau. Chỉ giữ cách này cho nhóm dùng thử.
- **Không giới hạn số bản:** số cầu nối tăng theo cấp số, không kiểm thử xuể.
- **Đổi bản một lần cho mọi đơn vị** (cách cũ): chỉ giữ cho bản không viết được cầu nối.
