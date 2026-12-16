// Danh mục màn hình Production v1 (100% kết nối Rust API & PostgreSQL 17).
export const ROWS = [
  {
    title: "1 · Cá nhân & Thông báo",
    screens: [
      ["Workspace", "1a", "Trang của tôi", 1000],
      ["Notifications", "1b", "Thông báo & Nhật ký", 900],
    ],
  },
  {
    title: "2 · Kho tính năng & Hệ thống",
    screens: [
      ["FeatureStore", "2a", "Kho tính năng", 1200],
      ["AdminUsers", "2d", "Nhân sự & Phòng ban", 960],
      ["PackManage", "2b", "Phân quyền gói theo đơn vị", 960],
      ["MenuConfig", "2c", "Cấu hình menu", 960],
    ],
  },
  {
    title: "3 · Dữ liệu & Tích hợp",
    screens: [
      ["Main", "3a", "Nguồn dữ liệu", 960],
      ["Tables", "3b", "Bảng dữ liệu", 960],
      ["ImportExport", "3c", "Nhập & xuất CSV/JSON", 900],
      ["Automations", "3d", "Tự động hóa", 960],
      ["Webhooks", "3e", "Webhook (HMAC)", 960],
      ["Trash", "3f", "Thùng rác & Khôi phục", 900],
      ["LangBot", "3g", "LangBot · Trợ lý & Bot", 1000],
    ],
  },
  {
    title: "4 · Nghiệp vụ Công việc & Quy trình",
    screens: [
      ["GvInterface", "4a", "Tổng quan công việc", 960],
      ["GvData", "4b", "Bảng công việc", 1000],
      ["GvTaskForm", "4c", "Giao việc, đề xuất & hồi tố", 900],
      ["GvApprovals", "4d", "Hồ sơ chờ duyệt", 900],
      ["GvAutomation", "4e", "Tự động hóa nhắc hạn", 960],
      ["GvProjects", "4f", "Dự án", 1000],
      ["GvReportK", "4g", "Báo cáo tuần & Điểm K", 960],
      ["GvEvaluation", "4h", "Khung năng lực (KNL)", 960],
      ["GvReports", "4i", "Báo cáo tổng hợp", 1000],
      ["GvDocuments", "4j", "Kho tài liệu đơn vị", 960],
      ["LeaveRequests", "4k", "Quản lý Nghỉ phép", 960],
      ["MeetingRooms", "4l", "Đặt phòng họp", 960],
    ],
  },
].map((r) => ({ ...r, screens: r.screens.map(([name, code, title, h]) => ({ name, code, title, h })) }));

export const SCREENS = ROWS.flatMap((r) => r.screens);
