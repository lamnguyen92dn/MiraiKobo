---
status: accepted
supersedes: phần "Bộ Giao việc" (bundle) trong ADR 0008
date: 2026-12-16
---
# Tách toàn bộ tính năng thành gói độc lập có đồ thị phụ thuộc trong Kho tính năng (bỏ mô hình "Bộ Giao việc")

> _Cập nhật và thay thế phần "Bộ Giao việc" (bundle) của [ADR 0008](0008-chia-ung-dung-thanh-nhieu-goi.md). Toàn bộ phân hệ quản lý công việc không gom thành "Bộ gói" mà tách nhỏ thành các tính năng ngang hàng trong Kho tính năng, có thể chạy độc lập hoặc liên kết chặt chẽ qua đồ thị phụ thuộc._

## 1. Bối cảnh và yêu cầu nghiệp vụ
- Người dùng không muốn có khái niệm gói gộp **"Bộ Giao việc"** hay cài cả cụm tính năng nặng nề ngay từ đầu.
- Mỗi tổ chức/đơn vị có nhu cầu khác nhau:
  - Có đơn vị chỉ cần cài **Tính năng A (`Tạo & Quản lý công việc`)** để tạo, giao và theo dõi việc — tính năng này phải **chạy độc lập hoàn chỉnh**.
  - Có đơn vị chỉ cần cài **`Kho tài liệu đơn vị`** hoặc **`Khung năng lực (KNL)`** hoặc **`LangBot`** mà hoàn toàn không dùng quản lý công việc — các gói này cũng phải **chạy độc lập hoàn chỉnh**.
  - Khi đơn vị muốn cài **Tính năng B (ví dụ `Báo cáo tuần`, `Báo cáo tổng hợp`, `Nhắc hạn tự động`, `Quản lý Dự án`, `Điểm K tháng`, `Phê duyệt & Quy trình việc`)**, hệ thống phải nhận biết gói B **yêu cầu có gói nền (`requires`) trước** mới cài/chạy được.
  - Ngược lại, khi hai gói độc lập (hoặc gói mở rộng) cùng được bật, các điểm **liên kết mở rộng (`enhances`)** tự động kích hoạt mà không tạo ràng buộc cứng.

## 2. Quy tắc thiết kế bắt buộc cho phát triển dự án

### 2.1. Không tồn tại thực thể "Bộ gói" (Bundle)
- Bỏ `feature_pack_bundles` khỏi lược đồ dữ liệu và API.
- Bỏ thẻ `"Bộ Giao việc"`, tab lọc `"Bộ Giao việc"` và thanh ngữ cảnh `"Kho tính năng / Bộ Giao việc"` khỏi giao diện.
- Mỗi gói tính năng là một đơn vị độc lập trong Kho tính năng (`FeatureStore`) với mã định danh, phiên bản, màn hình, dữ liệu và vòng đời cài/bật/tắt/gỡ riêng.

### 2.2. Ba nhóm quan hệ trong đồ thị phụ thuộc (DAG)
Mỗi gói tính năng khai báo hai danh sách trong manifest và CSDL (`feature_pack_dependencies`, `pack_extensions`):

1. **Gói chạy độc lập (`standalone = true`, `requires = []`)**:
   - Cài, bật, tắt và vận hành đầy đủ chức năng lõi không phụ thuộc gói nào khác.
   - Ví dụ: `giao_viec` (Tạo & Quản lý công việc), `knl` (Khung năng lực), `tai_lieu` (Kho tài liệu đơn vị), `langbot` (LangBot), `nhap_xuat_webhook`, `nghi_phep`, `phong_hop`.
2. **Phụ thuộc bắt buộc (`requires` — Hard Dependency)**:
   - Gói B chỉ hoạt động khi toàn bộ gói trong chuỗi `requires` (kể cả phụ thuộc bắc cầu) đều ở trạng thái `installed = true` và `enabled = true`.
   - **Khi cài (`POST /api/packs/{code}/install`)**:
     - Nếu thiếu gói bắt buộc và `install_dependencies = false`: Backend từ chối bằng `409 Conflict`, trả về danh sách tên/mã gói đang thiếu.
     - Nếu người dùng xác nhận `install_dependencies = true`: Backend tự tính thứ tự tô-pô (topological sort), cài và bật các gói nền trước rồi mới cài gói đích trong cùng thao tác, ghi `audit_events` cho từng gói.
   - **Khi bật lại (`POST /api/packs/{code}/toggle`, `enabled = true`)**:
     - Áp dụng cùng quy tắc kiểm tra `requires`; hỗ trợ `cascade = true` để bật kèm gói nền đang tắt.
   - **Khi tạm tắt / gỡ (`POST /api/packs/{code}/toggle`, `enabled = false`) — Reverse Dependency Guard**:
     - Nếu còn gói khác đang bật phụ thuộc vào gói A và `cascade = false`: Backend chặn bằng `409 Conflict` và liệt kê rõ các gói đang phụ thuộc.
     - Chỉ khi người dùng xác nhận `cascade = true` hệ thống mới tắt đồng thời các gói phụ thuộc theo thứ tự ngược rồi mới tắt gói A.
3. **Liên kết mở rộng tùy chọn (`enhances` — Soft Link / Extension)**:
   - Không chặn cài đặt, không chặn tắt/gỡ.
   - Phần mở rộng (thẻ giao diện, cột liên kết, mẫu báo cáo, kênh nhắc) chỉ hiển thị khi **cả hai gói** cùng đang bật (`installed && enabled`).
   - Ví dụ: `tai_lieu` chạy độc lập hoàn chỉnh; khi `giao_viec` cũng đang bật thì thẻ "Tài liệu" tự động xuất hiện trong Chi tiết công việc.

### 2.3. Chống vòng lặp phụ thuộc (DAG Validation)
- Đồ thị `requires` bắt buộc là **Directed Acyclic Graph (DAG)** — không được phép có phụ thuộc vòng (A cần B và B cần A). Mọi gói mới nạp từ kho hoặc tệp đều phải qua bước kiểm tra chu trình trước khi lưu.

## 3. Danh mục tách nhỏ các tính năng Công việc & Ma trận liên kết

| Mã gói | Tên tính năng | Phân loại | Chạy độc lập | Bắt buộc có (`requires`) | Liên kết mở rộng (`enhances`) | Màn hình chính |
|---|---|---|---|---|---|---|
| `giao_viec` | Tạo & Quản lý công việc | Công việc | **Có** | — | — | `GvInterface`, `GvData`, `GvTaskForm`, `GvAdmin` |
| `phe_duyet_viec` | Phê duyệt & Quy trình việc | Công việc | Không | `giao_viec` | — | `GvApprovals`, `GvWorkflow`, `GvProcesses` |
| `nhac_han` | Nhắc hạn tự động | Công việc | Không | `giao_viec` | `du_an`, `langbot` | `GvAutomation` |
| `du_an` | Quản lý Dự án | Công việc | Không | `giao_viec` | — | `GvProjects`, `GvProjectFlow` |
| `hoi_to` | Khai báo Hồi tố | Công việc | Không | `giao_viec`, `phe_duyet_viec` | — | `GvTaskForm` |
| `bao_cao_tuan` | Báo cáo tuần | Báo cáo & Đánh giá | Không | `giao_viec` | `du_an` | `GvReportK` |
| `diem_k` | Đánh giá Điểm K tháng | Báo cáo & Đánh giá | Không | `giao_viec` | `bao_cao_tuan` | `GvReportK` |
| `bao_cao_tong_hop` | Báo cáo tổng hợp | Báo cáo & Đánh giá | Không | `giao_viec` | `du_an`, `diem_k`, `knl`, `bao_cao_tuan` | `GvReports` |
| `knl` | Khung năng lực (KNL) | Nhân sự & Tri thức | **Có** | — | `giao_viec`, `du_an` | `GvEvaluation` |
| `tai_lieu` | Kho tài liệu đơn vị | Nhân sự & Tri thức | **Có** | — | `giao_viec`, `du_an` | `GvDocuments` |
| `langbot` | LangBot | Tích hợp & Bot | **Có** | — | `nhac_han`, `giao_viec` | `Webhooks`, `Notifications` |

## 4. Yêu cầu giao diện (UI/UX)
- **Kho tính năng (`FeatureStore`)**:
  - Bộ lọc chính: `Tất cả`, `Chạy độc lập`, `Cần gói phụ thuộc`, `Đang bật`, `Chưa cài` + ô tìm kiếm tức thời.
  - Trên mỗi thẻ gói: thể hiện ngắn gọn bằng chữ sạch (không dùng cụm chip xám trang trí) trạng thái `Chạy độc lập` hoặc `Yêu cầu: <Tên gói>` (đánh dấu cảnh báo khi gói yêu cầu chưa cài/đang tắt).
  - Bảng chi tiết bên phải hiển thị đầy đủ 3 chiều quan hệ có thể bấm điều hướng chéo:
    1. **Điều kiện bắt buộc (`requires`)** kèm trạng thái thực tế của từng gói nền;
    2. **Tính năng phụ thuộc vào gói này** (reverse dependents);
    3. **Liên kết mở rộng tùy chọn (`enhances`)** kèm trạng thái `Đang liên kết` / `Chờ bật gói liên kết`.
  - Khi cài gói thiếu điều kiện: hiển thị rõ nút **`Cài kèm X gói phụ thuộc`**.
  - Khi tắt gói đang được gói khác phụ thuộc: hiển thị cảnh báo nội tuyến liệt kê rõ các gói bị ảnh hưởng và yêu cầu xác nhận **`Tắt kèm X gói phụ thuộc`** thay vì tắt âm thầm.
- **Điều hướng khi mở tính năng (`Shell`)**:
  - Thanh ngữ cảnh đầu trang hiển thị `Kho tính năng / <Tên tính năng hiện tại>` cùng các màn hình của riêng tính năng đó và liên kết nhanh tới các gói liên quan **đang bật** (không hiển thị tên hay đường dẫn tới gói chưa cài/đang tắt).

## 5. Tiêu chí nghiệm thu (Acceptance Criteria)
- [ ] Không còn thẻ, bộ lọc, hay thanh ngữ cảnh mang tên `"Bộ Giao việc"` trong toàn bộ ứng dụng.
- [ ] Cài `giao_viec`, `knl`, `tai_lieu` hoặc `langbot` một mình chạy độc lập bình thường.
- [ ] Cài `bao_cao_tuan` khi `giao_viec` chưa bật mà không kèm cờ phụ thuộc bị Backend chặn (`409 Conflict`); chọn `Cài kèm gói phụ thuộc` thì cài/bật `giao_viec` trước rồi tới `bao_cao_tuan`.
- [ ] Cài `hoi_to` khi thiếu cả `giao_viec` và `phe_duyet_viec` tự giải quyết chuỗi phụ thuộc bắc cầu (3 gói) theo đúng thứ tự.
- [ ] Tắt `giao_viec` khi `du_an` hoặc `phe_duyet_viec` đang bật bị chặn (`409 Conflict`) cho tới khi người dùng xác nhận `Tắt kèm gói phụ thuộc`.
- [ ] Mở màn hình của một gói chỉ hiển thị điều hướng của gói đó và các gói liên kết đang bật.
