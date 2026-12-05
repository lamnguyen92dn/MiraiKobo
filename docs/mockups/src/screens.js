// Danh sách màn theo hàng: [tên file trong screens/, mã, tên màn, chiều cao ảnh chụp ở chiều rộng 1440].
export const ROWS = [
  { title: "1 · Nguồn dữ liệu", screens: [
    ["Main", "1a", "Kết nối CSDL và đồng bộ bảng", 1220],
    ["ApiSource", "1b", "Nguồn dữ liệu API", 2010],
    ["LinkMap", "1c", "Kết nối và dịch vụ dùng chung", 1116],
    ["Journey", "1d", "Từ công thức đến giao diện: phiếu quá hạn", 841],
  ] },
  { title: "2 · Giao diện, gói tính năng và Trang của tôi", screens: [
    ["PageBuilder", "2a", "Trình dựng trang", 990],
    ["FeatureStore", "2b", "Kho tính năng", 2384],
    ["Workspace", "2c", "Trang của tôi", 1372],
    ["PackManage", "2d", "Quản lý gói", 1233],
    ["MenuConfig", "2e", "Cấu hình menu", 1510],
  ] },
  { title: "3 · Bảng dữ liệu, công thức, kiểu xem, biểu mẫu và tự động hóa", screens: [
    ["Tables", "3a", "Bảng dữ liệu", 780],
    ["Fields", "3b", "Trường và công thức", 904],
    ["Views", "3c", "Kiểu xem và bộ lọc", 776],
    ["FormBuilder", "3d", "Biểu mẫu", 1480],
    ["Automations", "3e", "Tự động hóa", 1250],
  ] },
  { title: "4 · Thùng rác, ảnh chụp, nhập/xuất, webhook, thông báo và tìm kiếm", screens: [
    ["Trash", "4a", "Thùng rác và ảnh chụp", 800],
    ["ImportExport", "4b", "Nhập và xuất dữ liệu", 1050],
    ["Webhooks", "4c", "Webhook", 2350],
    ["Notifications", "4d", "Thông báo và tìm kiếm", 1070],
  ] },
  { title: "5 · Giao việc trên MiraiKobo", screens: [
    ["GvPack", "5a", "Bộ Giao việc: 10 gói", 1127],
    ["GvData", "5b", "Bảng Công việc", 1510],
    ["GvWorkflow", "5c", "Quy trình công việc và hồ sơ chờ duyệt", 1900],
    ["GvAutomation", "5d", "Tự động hóa: nhắc hạn và thông báo", 1525],
    ["GvInterface", "5e", "Tổng quan và chi tiết công việc", 1050],
    ["GvReportK", "5f", "Báo cáo tuần và Điểm K", 962],
    ["GvProcesses", "5g", "Danh mục quy trình", 1320],
  ] },
  { title: "6 · Giao việc trên MiraiKobo: các phân hệ", screens: [
    ["GvTaskForm", "6a", "Giao việc, đề xuất, hồi tố", 1150],
    ["GvApprovals", "6b", "Duyệt hồ sơ", 960],
    ["GvProjects", "6c", "Dự án", 1320],
    ["GvProjectFlow", "6d", "Đề nghị và duyệt dự án", 1240],
    ["GvEvaluation", "6e", "Điểm K và đánh giá năng lực", 960],
    ["GvReports", "6f", "Báo cáo", 1090],
    ["GvDocuments", "6g", "Kho tài liệu", 960],
    ["GvAdmin", "6h", "Quản trị", 1050],
    ["GvAI", "6i", "Mức độ dùng AI", 1030],
  ] },
  { title: "7 · Xưởng dựng gói và kho mở", screens: [
    ["MakerPacks", "7a", "Gói của tôi", 800],
    ["MakerStudio", "7b", "Xưởng dựng gói", 970],
    ["MakerPackage", "7c", "Đóng gói từ có sẵn", 1122],
    ["MakerSubmit", "7d", "Kiểm tra và gửi lên kho", 1280],
    ["StoreReview", "7e", "Duyệt gói", 1276],
    ["StoreInstall", "7f", "Trang gói trong kho và hộp cài", 1084],
    ["PackHealth", "7g", "Sức khỏe gói", 1590],
    ["PackRollout", "7h", "Triển khai phiên bản", 2216],
  ] },
].map((r) => ({ ...r, screens: r.screens.map(([name, code, title, h]) => ({ name, code, title, h })) }));

export const SCREENS = ROWS.flatMap((r) => r.screens);
