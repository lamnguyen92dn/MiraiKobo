// Menu trái dùng chung cho các màn mới (hàng 7 trở đi). Các màn cũ giữ bản sao riêng trong file của màn.
//   import { adminNav, gvNav, WHO } from "../shared/nav.js";
//   <Shell nav={adminNav("review")} who={WHO.admin} badge="chip">…</Shell>

/* Biểu tượng nét 24×24 */
export const NAVI = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  dash: "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 4v4h6V4z",
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  inbox: "M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z",
  proj: "M3 7h18v13H3zM8 7V4h8v3",
  report: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.2 13.9 7 22l5-3 5 3-1.2-8.1",
  star: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  chart: "M4 20V10M10 20V4M16 20v-7M2 20h20",
  unit: "M4 21V9l8-6 8 6v12M9 21v-6h6v6M3 21h18",
  ai: "M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  flow: "M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6M18 3v4M6 21v-4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  store: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6",
  packs: "M4 4h16v5H4zM4 13h16v7H4zM8 6.5h.01M8 16.5h.01",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  cog: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h7",
  check: "M5 12l5 5 9-10",
  pulse: "M3 12h4l3-8 4 16 3-8h4",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5",
  wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"
};

export const navIt = (active, k, text, ic, href, badge) => ({ text, d: NAVI[ic], href: href || "#", badge: badge || "", hasBadge: !!badge, cls: "nav-item" + (k === active ? " active" : "") });

/* Người dùng Giao việc. role: "ld" Lãnh đạo (mặc định) · "cv" Chuyên viên · "gd" Giám đốc.
   maker: true thì thêm nhóm "Dựng gói" (người được cấp quyền dựng gói, G9). */
export const gvNav = (active, role, { maker = false } = {}) => {
  const r = role || "ld";
  const n = (k, t, ic, href, b) => navIt(active, k, t, ic, href, b);
  const gv = [n("gvdash", "Tổng quan", "dash", "#/GvInterface"), n("gvtask", "Công việc", "task", "#/GvData")];
  if (r !== "cv") gv.push(n("gvinbox", "Hồ sơ chờ duyệt", "inbox", "#/GvApprovals", r === "ld" ? "9" : ""));
  gv.push(n("gvproj", "Dự án", "proj", "#/GvProjects"), n("gvweek", "Báo cáo tuần", "report", "#/GvReportK"), n("gvk", "Điểm K tháng", "award", "#/GvReportK"), n("gvknl", "Đánh giá KNL", "star", "#/GvEvaluation"), n("gvdocs", "Kho tài liệu", "folder", "#/GvDocuments"), n("gvrpt", "Báo cáo", "chart", "#/GvReports"));
  if (r === "gd") gv.push(n("gvunit", "Tổng hợp đơn vị", "unit", "#/GvReports"));
  gv.push(n("gvai", "Mức độ dùng AI", "ai", "#/GvAI"));
  const nav = [{ label: "Không gian", items: [n("home", "Trang của tôi", "home", "#/Workspace")] }, { label: "Giao việc", items: gv }];
  if (r === "ld") nav.push({ label: "Phòng Tổng hợp", items: [n("tables", "Bảng dữ liệu", "table", "#/Tables"), n("forms", "Biểu mẫu", "form", "#/FormBuilder"), n("proc", "Quy trình", "flow", "#/GvProcesses"), n("auto", "Tự động hóa", "bolt", "#/GvAutomation"), n("page", "Trang của đơn vị", "grid", "#/PageBuilder")] });
  if (maker) nav.push({ label: "Dựng gói", items: [n("mine", "Gói của tôi", "box", "#/MakerPacks"), n("health", "Sức khỏe gói", "pulse", "#/PackHealth?view=owner")] });
  return nav;
};

/* Quản trị hệ thống (Trần Minh Quân). Mục "Duyệt gói", "Sức khỏe gói" thêm ở G9. */
export const adminNav = (active, { reviewBadge = "2" } = {}) => {
  const n = (k, t, ic, href, b) => navIt(active, k, t, ic, href, b);
  return [
    { label: "Không gian", items: [n("home", "Trang của tôi", "home", "#/Workspace")] },
    { label: "Ứng dụng", items: [n("leave", "Nghỉ phép", "cal"), n("access", "Quyền truy cập", "key"), n("room", "Đặt phòng họp", "room"), n("req", "Hồ sơ của tôi", "file"), n("gv", "Giao việc", "task", "#/GvInterface")] },
    { label: "Dữ liệu", items: [n("src", "Nguồn dữ liệu", "db", "#/Main"), n("sets", "Bộ dữ liệu", "table", "#/Tables")] },
    { label: "Quản trị", items: [n("store", "Kho tính năng", "store", "#/FeatureStore"), n("packs", "Quản lý gói", "packs", "#/PackManage"), n("review", "Duyệt gói", "check", "#/StoreReview", reviewBadge), n("health", "Sức khỏe gói", "pulse", "#/PackHealth"), n("rollout", "Triển khai phiên bản", "layers", "#/PackRollout"), n("gvpack", "Bộ Giao việc", "box", "#/GvPack"), n("gvadmin", "Quản trị Giao việc", "cog", "#/GvAdmin"), n("build", "Trình dựng trang", "grid", "#/PageBuilder"), n("menu", "Cấu hình menu", "list", "#/MenuConfig"), n("acl", "Phân quyền", "shield"), n("log", "Nhật ký", "book")] },
  ];
};

/* Người đăng nhập, theo dữ liệu mẫu chuẩn */
const who = (av, name, sub) => ({ av, name, sub });
export const WHO = {
  ld: who("NA", "Nguyễn Văn An", "Trưởng phòng · Phòng Tổng hợp"),
  ha: who("PH", "Phạm Thu Hà", "Chuyên viên · Phòng Tổng hợp"),
  tam: who("LT", "Lê Minh Tâm", "Chuyên viên · Phòng Tổng hợp"),
  long: who("ĐL", "Đỗ Văn Long", "Chuyên viên · Phòng Tổng hợp"),
  gd: who("TB", "Trần Quốc Bảo", "Giám đốc · Ban Giám đốc"),
  admin: who("TQ", "Trần Minh Quân", "Quản trị hệ thống · Phòng CNTT"),
};
