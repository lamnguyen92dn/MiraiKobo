---
status: accepted
date: 2026-12-16
---
# Chuẩn hóa toàn bộ biểu đồ, đồ thị và so sánh bằng Chart.js

## 1. Quyết định
Toàn bộ biểu đồ cột (`Bar`), biểu đồ so sánh ngang (`HorizontalBar`), biểu đồ tròn/vành khuyên (`Doughnut`), biểu đồ đường xu hướng (`Line`), biểu đồ kết hợp (`Bar + Point`) và các trực quan hóa so sánh số liệu trong Frontend MiraiKobo **bắt buộc sử dụng thư viện [`chart.js`](https://github.com/chartjs/Chart.js)** thông qua lớp bọc dùng chung [frontend/src/shared/charts.jsx](../../frontend/src/shared/charts.jsx).

Không tự vẽ biểu đồ bằng thẻ `<div>` CSS hoặc `<svg>` thủ công (`<circle strokeDasharray>`, `<polyline>`...).

## 2. Kiến trúc triển khai
- **Module chuẩn duy nhất**: `frontend/src/shared/charts.jsx` cung cấp:
  - `BarChart`: biểu đồ cột dọc (đơn chuỗi, đa chuỗi, chồng hoặc kết hợp điểm lỗi).
  - `HorizontalBarChart`: biểu đồ thanh ngang (`indexAxis: "y"`) cho so sánh KNL, thành viên, trạng thái, và so sánh 2 chuỗi `Được giao` vs `Đã hoàn thành`.
  - `DoughnutChart`: biểu đồ vành khuyên (`cutout: "72%"`) kèm chỉ số trung tâm tùy chọn và tooltip tỷ lệ `%`.
  - `LineChart`: biểu đồ đường/vùng xu hướng theo thời gian (tuần/tháng/quý).
  - `ChartCanvas`: thành phần nền cấp thấp cho các cấu hình Chart.js mở rộng.
- **Màn hình đã chuẩn hóa**:
  - `Workspace.jsx` (`BarChart` — Giờ làm 7 ngày làm việc gần nhất)
  - `GvInterface.jsx` (`DoughnutChart` — Tình hình công việc; `HorizontalBarChart` — Tỷ trọng KNL)
  - `GvProjects.jsx` (`HorizontalBarChart` — Tiến độ theo KNL & thành viên; `LineChart` — Xu hướng tiến độ 10 tuần)
  - `GvReports.jsx` (`DoughnutChart` — Cơ cấu trạng thái & cơ cấu KNL; `HorizontalBarChart` — Tình trạng thời hạn & so sánh Được giao/Hoàn thành theo KNL)
  - `PackHealth.jsx` (`BarChart` kết hợp điểm lỗi — Lượt chạy và lỗi 14/30 ngày)

## 3. Các điểm cần tránh để không bị vấp khi triển khai
1. **Lỗi `"Canvas is already in use"` trong React 19 StrictMode / HMR**:
   - Luôn gọi `chart.destroy()` trong cleanup của `useEffect` (và trước khi khởi tạo mới trên cùng `<canvas>`). Không khởi tạo `new Chart()` bên ngoài `ChartCanvas`.
2. **Lỗi biểu đồ giãn vô hạn hoặc cao `0px` trong CSS Grid / Flex**:
   - Luôn đặt `responsive: true, maintainAspectRatio: false` và bọc `<canvas>` trong `<div className="relative w-full min-w-0" style={{ height }}>` có chiều cao tường minh.
3. **Phình dung lượng bundle khi build production**:
   - Không dùng `import Chart from "chart.js/auto"`. Bắt buộc đăng ký tree-shakable qua `Chart.register(...)` trong `shared/charts.jsx` với đúng các controller/scale/element/plugin cần dùng. Khi thêm loại biểu đồ mới (ví dụ Radar, PolarArea), bổ sung đăng ký tại `shared/charts.jsx`.
4. **Lệch bảng màu & font tiếng Việt**:
   - Luôn dùng `CHART_COLORS` và font `"Be Vietnam Pro"` từ `shared/charts.jsx`; định dạng số chuẩn Việt Nam (`vi-VN`, dấu phẩy thập phân, dấu chấm hàng nghìn) qua `fmtVi()`.
5. **Khả năng truy cập (a11y)**:
   - Mọi `<canvas>` phải có `role="img"` và `aria-label` mô tả rõ nội dung biểu đồ.
