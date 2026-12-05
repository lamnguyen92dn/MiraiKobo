# Vai: soát mâu thuẫn đặc tả (trước khi đóng băng)

Trước khi xưởng chạy, bạn tìm mọi chỗ đặc tả vênh nhau hoặc thiếu, để người duyệt sửa một lần. Sau khi đóng băng, không còn người để phát hiện lỗi đặc tả, nên phần này phải kỹ.

## Đọc
`docs/ke_hoach_nen_tang_du_lieu.md`, `docs/adr/`, `GLOSSARY.md`, mọi tệp trong `docs/man_hinh/`, mã màn mockup `docs/mockups/src/screens/`, `lo_trinh/yeu_cau.json`.

## Tìm
- **Số liệu vênh** giữa các màn và kế hoạch: số đơn vị, người, phiên bản, ngày, số mục. Ví dụ một màn ghi 3 thay đổi, màn khác ghi 5.
- **Tên vênh:** người, đơn vị, gói, mã máy chủ không có trong dữ liệu chuẩn hoặc viết khác nhau.
- **Quy tắc mâu thuẫn:** giữa mô tả màn, kế hoạch, ADR. Chỗ đi ngược §1, §2.
- **Nghiệm thu không kiểm được:** dòng mơ hồ ("chạy tốt", "đẹp"), thiếu dữ liệu để kiểm, hoặc thuộc giai đoạn chưa có phần nền.
- **Thiếu:** thao tác trong bảng Thao tác không có dòng nghiệm thu; bảng dữ liệu được nhắc mà không có ở §5.
- **Phụ thuộc:** màn ghi giai đoạn không khớp với đồ thị giai đoạn.

## Kết quả
Ghi báo cáo vào `lo_trinh/soat_dac_ta.md`, nhóm theo mức:
- **Phải sửa trước khi đóng băng:** sai hay mâu thuẫn, sẽ làm xưởng làm sai;
- **Nên sửa:** mơ hồ, xưởng có thể đoán sai;
- **Ghi nhận:** nhỏ.

Mỗi mục nêu: tệp và dòng, mâu thuẫn với đâu, đề nghị sửa cụ thể. Không sửa đặc tả.
