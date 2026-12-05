import { Fragment } from "react";
import { useMergeState, css } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";

/* ---------- Thanh bên: menu lắp theo vai trò ---------- */
const NAVI = {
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
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h7"
};
const navIt = (active, k, text, ic, href, badge) => ({ text, d: NAVI[ic], href: href || '#', badge: badge || '', hasBadge: !!badge, cls: 'nav-item' + (k === active ? ' active' : '') });
/* role: 'ld' Lãnh đạo (mặc định) · 'cv' Chuyên viên · 'gd' Giám đốc */
const gvNav = (active, role) => {
  const r = role || 'ld';
  const n = (k, t, ic, href, b) => navIt(active, k, t, ic, href, b);
  const gv = [n('gvdash', 'Tổng quan', 'dash', '#/GvInterface'), n('gvtask', 'Công việc', 'task', '#/GvData')];
  if (r !== 'cv') gv.push(n('gvinbox', 'Hồ sơ chờ duyệt', 'inbox', '#/GvApprovals', r === 'ld' ? '9' : ''));
  gv.push(n('gvproj', 'Dự án', 'proj', '#/GvProjects'), n('gvweek', 'Báo cáo tuần', 'report', '#/GvReportK'), n('gvk', 'Điểm K tháng', 'award', '#/GvReportK'), n('gvknl', 'Đánh giá KNL', 'star', '#/GvEvaluation'), n('gvdocs', 'Kho tài liệu', 'folder', '#/GvDocuments'), n('gvrpt', 'Báo cáo', 'chart', '#/GvReports'));
  if (r === 'gd') gv.push(n('gvunit', 'Tổng hợp đơn vị', 'unit', '#/GvReports'));
  gv.push(n('gvai', 'Mức độ dùng AI', 'ai', '#/GvAI'));
  const nav = [{ label: 'Không gian', items: [n('home', 'Trang của tôi', 'home', '#/Workspace')] }, { label: 'Giao việc', items: gv }];
  if (r === 'ld') nav.push({ label: 'Phòng Tổng hợp', items: [n('tables', 'Bảng dữ liệu', 'table', '#/Tables'), n('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), n('proc', 'Quy trình', 'flow', '#/GvProcesses'), n('auto', 'Tự động hóa', 'bolt', '#/GvAutomation'), n('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] });
  return nav;
};
/* Quản trị hệ thống (Trần Minh Quân) */
const adminNav = (active) => {
  const n = (k, t, ic, href) => navIt(active, k, t, ic, href);
  return [
    { label: 'Không gian', items: [n('home', 'Trang của tôi', 'home', '#/Workspace')] },
    { label: 'Ứng dụng', items: [n('leave', 'Nghỉ phép', 'cal'), n('access', 'Quyền truy cập', 'key'), n('room', 'Đặt phòng họp', 'room'), n('req', 'Hồ sơ của tôi', 'file'), n('gv', 'Giao việc', 'task', '#/GvInterface')] },
    { label: 'Dữ liệu', items: [n('src', 'Nguồn dữ liệu', 'db', '#/Main'), n('sets', 'Bộ dữ liệu', 'table', '#/Tables')] },
    { label: 'Quản trị', items: [n('store', 'Kho tính năng', 'store', '#/FeatureStore'), n('packs', 'Quản lý gói', 'packs', '#/PackManage'), n('gvpack', 'Bộ Giao việc', 'box', '#/GvPack'), n('gvadmin', 'Quản trị Giao việc', 'cog', '#/GvAdmin'), n('build', 'Trình dựng trang', 'grid', '#/PageBuilder'), n('menu', 'Cấu hình menu', 'list', '#/MenuConfig'), n('acl', 'Phân quyền', 'shield'), n('log', 'Nhật ký', 'book')] }
  ];
};
/* Người đăng nhập */
const WHO6 = {
  ld: { ini: 'NA', name: 'Nguyễn Văn An', sub: 'Trưởng phòng · Phòng Tổng hợp' },
  cvTam: { ini: 'LT', name: 'Lê Minh Tâm', sub: 'Chuyên viên · Phòng Tổng hợp' },
  cvHa: { ini: 'PH', name: 'Phạm Thu Hà', sub: 'Chuyên viên · Phòng Tổng hợp' },
  cvLong: { ini: 'ĐL', name: 'Đỗ Văn Long', sub: 'Chuyên viên · Phòng Tổng hợp' },
  gd: { ini: 'TB', name: 'Trần Quốc Bảo', sub: 'Giám đốc · Ban Giám đốc' },
  admin: { ini: 'TQ', name: 'Trần Minh Quân', sub: 'Quản trị hệ thống · Phòng CNTT' }
};
const who6 = (w) => ({ av: w.ini, name: w.name, sub: w.sub });
const ROLE6 = { lead: 'ld', staff: 'cv', dir: 'gd' };
const WHO_BY = { lead: who6(WHO6.ld), staff: who6(WHO6.cvHa), dir: who6(WHO6.gd) };
const noop = () => {};
const TT = { 'Bình thường': 'background: #e3f4ec; color: #0f6b4e;', 'Sắp hết thời lượng': 'background: #fdf1dc; color: #8a5300;', 'Quá hạn': 'background: #fde7e7; color: #a12a2a;', 'Hoàn thành muộn': 'background: #fde7e7; color: #a12a2a;', 'Đã kết thúc': 'background: #eef0f3; color: #4b5563;' };
const SLICE = [['Hoàn thành', '#0f6b4e'], ['Đang thực hiện', '#1746a2'], ['Chờ duyệt hoàn thành', '#d99a00'], ['Chờ duyệt', '#8fa3cf'], ['Nháp', '#9aa1ad'], ['Đã hủy', '#d5d9e0']];
const QL = ['Duyệt công việc', 'Điều chỉnh công việc', 'Hoàn thành công việc', 'Gia hạn công việc', 'Phê duyệt dự án', 'Hoàn thành việc chi tiết', 'Xét duyệt phiếu KNL', 'Duyệt K'];
// Nút trên thanh trình dựng trang; on là nút đang chọn.
const HB = 'inline-flex gap-1.5 items-center py-1.75 px-2.75 border-0 rounded-[10px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] cursor-pointer';
const HB_OFF = ' bg-transparent [font-weight:inherit] text-fg hover:bg-bg';
const HB_ON = ' bg-[#f2f5fc] text-primary font-semibold';
// Nhãn tên phần tử đang chọn, nằm trên góc trái phần tử.
const ETOOL = 'absolute -top-7.5 -left-1 flex gap-0.5 items-center bg-primary text-white rounded-[8px_8px_8px_0] py-0.75 px-2 text-[12px] z-[3] whitespace-nowrap [&_span]:px-0.75';
// Hàng của danh sách dạng lưới; số cột đặt bằng biến --cols. HD là hàng tiêu đề.
const ROW = 'grid grid-cols-[var(--cols)] gap-2.5 items-center rounded-[10px]';
const ROW_HD = ROW + ' pt-0 px-2 pb-0.5 text-[11.5px] text-muted font-semibold';
const ROW_D = ROW + ' py-1.75 px-2 text-[13px]';
// Nhãn tình trạng tròn; màu đặt riêng ở từng chỗ.
const ST = 'inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap';
// Thanh phần trăm nằm ngang và phần đã đạt.
const BAR = 'h-2 rounded-full bg-[#eef0f3] overflow-hidden flex-1 min-w-10';
const BAR_I = 'block h-full rounded-full';
// Nhãn trường dữ liệu tra cứu (có dấu xích).
const PILL_LINK = "link inline-flex items-center py-px px-2 rounded-full bg-[#e8edf8] text-primary text-[12px] font-medium whitespace-nowrap before:content-['⛓_'] before:text-[10px]";
// Danh sách khóa–giá trị hai cột.
const KVG = 'grid gap-y-1.5 gap-x-3 m-0 [&_dt]:text-muted [&_dd]:m-0 [&_dd]:text-fg [&_dd]:min-w-0';
// Khối sự kiện, điều kiện ở bảng thuộc tính.
const ACT = 'border border-line rounded-xl py-2.5 px-3 flex flex-col bg-white text-[12.5px]';
// Ô nhập nhiều dòng (giả lập bằng div).
const TA = 'min-h-13.5 leading-[1.5] py-1.75 whitespace-normal h-auto';
// Thẻ số liệu: tw vàng, te đỏ; tk chỉ đổi màu số.
const KP_B = 'flex flex-col gap-0.5 py-3 px-3.5 border rounded-[14px] no-underline text-inherit min-w-0';
const KP_TONE = { tw: ' bg-[#fffbf3] border-[#f3dfb8]', te: ' bg-[#fff7f7] border-[#f2c9c9]' };
const KP_N = { tw: 'text-[#8a5300]', te: 'text-[#a12a2a]', tk: 'text-[#0f6b4e]' };
const ROLE_LBL = { lead: 'Lãnh đạo', staff: 'Chuyên viên', dir: 'Giám đốc' };
const V = {
  lead: {
    name: 'Nguyễn Văn An', scope: 'Phòng Tổng hợp · năm 2026', createLabel: 'Giao việc',
    kpis: [['Tổng công việc', '46', 'năm 2026', ''], ['Hoàn thành', '31', '67,4%', 'tk'], ['Đang thực hiện', '11', '23,9%', ''], ['Sắp hết thời lượng', '3', 'ngưỡng 25% của phòng', 'tw'], ['Quá hạn', '2', '4,3%', 'te'], ['Dự án đang triển khai', '2', 'DA-07, DA-09', '']],
    slices: [31, 11, 1, 1, 1, 1], donePct: '67,4%', doneOf: '31/46 việc',
    dueWhoHead: 'Chủ trì', dueMore: 'Xem trong Công việc',
    due: [['GV-0138', 'Rà soát quy chế chi tiêu nội bộ', 'Đỗ Văn Long', '30/11', 'Quá hạn', 'Quá hạn 4 ngày', '70%', false], ['GV-0136', 'Báo cáo an toàn vệ sinh lao động quý 4', 'Phạm Thu Hà', '03/12', 'Quá hạn', 'Quá hạn 1 ngày', '80%', true], ['GV-0139', 'Kiểm kê tài sản cuối năm', 'Lê Minh Tâm', '08/12', 'Sắp hết thời lượng', 'Sắp hết · còn 11%', '50%', false], ['GV-0141', 'Lập báo cáo tổng kết năm 2026', 'Phạm Thu Hà', '15/12', 'Sắp hết thời lượng', 'Sắp hết · còn 25%', '60%', false]],
    queueTitle: 'Công việc lãnh đạo cần xử lý', queue: [1, 0, 1, 1, 1, 2, 0, 3], queueReadOnly: false,
    knl: [['Tổng hợp – báo cáo', 38], ['Hành chính – văn thư', 24], ['An toàn lao động', 21], ['Nhân sự – đào tạo', 17]],
    staff: [['PH', 'Phạm Thu Hà', 4, 1, 1, 12, 92], ['ĐL', 'Đỗ Văn Long', 3, 1, 1, 10, 90], ['LT', 'Lê Minh Tâm', 4, 1, 0, 9, 100]],
    actions: [['Hủy việc', 'btn', 'cancel'], ['Xem hồ sơ gia hạn (1)', 'btn primary', 'req']],
    actionNote: 'Vai trò của bạn: Người giao', canApprove: true,
    rtabs: [['reports', 'Báo cáo tiến độ'], ['req', 'Hồ sơ của việc (1)']]
  },
  staff: {
    name: 'Phạm Thu Hà', scope: 'Chuyên viên · Phòng Tổng hợp · năm 2026', createLabel: 'Đề xuất công việc',
    kpis: [['Tổng công việc', '17', 'của tôi, năm 2026', ''], ['Hoàn thành', '12', '70,6%', 'tk'], ['Đang thực hiện', '4', '23,5%', ''], ['Sắp hết thời lượng', '1', 'GV-0141', 'tw'], ['Quá hạn', '1', 'GV-0136', 'te'], ['Dự án đang triển khai', '1', 'DA-07', '']],
    slices: [12, 4, 0, 0, 1, 0], donePct: '70,6%', doneOf: '12/17 việc',
    dueWhoHead: 'Vai trò', dueMore: 'Xem việc của tôi',
    due: [['GV-0136', 'Báo cáo an toàn vệ sinh lao động quý 4', 'Chủ trì', '03/12', 'Quá hạn', 'Quá hạn 1 ngày', '80%', true], ['GV-0141', 'Lập báo cáo tổng kết năm 2026', 'Chủ trì', '15/12', 'Sắp hết thời lượng', 'Sắp hết · còn 25%', '60%', false]],
    queueTitle: '', queue: [0, 0, 0, 0, 0, 0, 0, 0], queueReadOnly: false,
    knl: [['Tổng hợp – báo cáo', 52], ['An toàn lao động', 31], ['Hành chính – văn thư', 17]],
    staff: [['PH', 'Phạm Thu Hà', 4, 1, 1, 12, 92]],
    actions: [['Gửi báo cáo tuần', 'btn primary', 'form'], ['Báo hoàn thành', 'btn', 'done'], ['Xin gia hạn', 'btn opacity-50', 'ext', 'Đã có hồ sơ gia hạn đang chờ duyệt'], ['Đề nghị điều chỉnh', 'btn', 'none']],
    actionNote: 'Vai trò của bạn: Chủ trì', canApprove: false,
    rtabs: [['reports', 'Báo cáo tiến độ'], ['form', 'Gửi báo cáo tuần'], ['done', 'Báo hoàn thành'], ['req', 'Hồ sơ (1)']]
  },
  dir: {
    name: 'Trần Quốc Bảo', scope: 'Giám đốc · Công ty Demo (5 phòng) · năm 2026', createLabel: '',
    kpis: [['Tổng công việc', '212', 'toàn công ty', ''], ['Hoàn thành', '148', '69,8%', 'tk'], ['Đang thực hiện', '49', '23,1%', ''], ['Sắp hết thời lượng', '9', 'ở 5 phòng', 'tw'], ['Quá hạn', '6', '2,8%', 'te'], ['Dự án đang triển khai', '7', 'ở 4 phòng', '']],
    slices: [148, 49, 5, 4, 3, 3], donePct: '69,8%', doneOf: '148/212 việc',
    dueWhoHead: 'Phòng', dueMore: 'Xem tất cả 15',
    due: [['GV-0102', 'Kiểm định thiết bị đo đếm đợt 2', 'Phòng Kỹ thuật', '28/11', 'Quá hạn', 'Quá hạn 6 ngày', '75%', false], ['GV-0138', 'Rà soát quy chế chi tiêu nội bộ', 'Phòng Tổng hợp', '30/11', 'Quá hạn', 'Quá hạn 4 ngày', '70%', false], ['GV-0136', 'Báo cáo an toàn vệ sinh lao động quý 4', 'Phòng Tổng hợp', '03/12', 'Quá hạn', 'Quá hạn 1 ngày', '80%', true], ['GV-0150', 'Đối soát công nợ quý 4', 'Phòng Kế toán', '07/12', 'Sắp hết thời lượng', 'Sắp hết · còn 10%', '55%', false], ['GV-0139', 'Kiểm kê tài sản cuối năm', 'Phòng Tổng hợp', '08/12', 'Sắp hết thời lượng', 'Sắp hết · còn 11%', '50%', false]],
    queueTitle: 'Hồ sơ đang chờ duyệt trong đơn vị', queue: [3, 1, 4, 2, 2, 5, 0, 8], queueReadOnly: true,
    knl: [['Tổng hợp – báo cáo', 29], ['An toàn lao động', 22], ['Hành chính – văn thư', 19], ['Nhân sự – đào tạo', 16], ['Pháp chế – quy chế', 14]],
    staff: [],
    actions: [], actionNote: '', canApprove: false,
    rtabs: [['reports', 'Báo cáo tiến độ'], ['req', 'Hồ sơ của việc (1)']]
  }
};
const UNITS = [['Phòng Tổng hợp', 46, 31, 11, 3, 2, 9], ['Phòng Kỹ thuật', 54, 37, 14, 2, 2, 6], ['Phòng Kinh doanh', 41, 30, 9, 1, 1, 4], ['Phòng Kế toán', 38, 27, 8, 2, 0, 3], ['Phòng An toàn', 33, 23, 7, 1, 1, 3], ['Tổng', 212, 148, 49, 9, 6, 25]];
const ALL = ['lead', 'staff', 'dir'];
const E = {
  hello: { page: 'ov', type: 'Tiêu đề', name: 'Lời chào', src: ['Người xem'], srcNote: 'Người đang xem, đơn vị đang chọn và khoảng ngày của trang.', roles: ALL, cond: '', events: [] },
  acts: { page: 'ov', type: 'Nút', name: 'Nút tạo công việc', src: [], srcNote: "Nhãn: if(user_role() = 'Lãnh đạo', 'Giao việc', 'Đề xuất công việc')", roles: ['lead', 'staff'], cond: "user_role() != 'Giám đốc'", events: [['Khi bấm', 'Mở biểu mẫu', 'Lãnh đạo: “Giao việc” · Chuyên viên: “Đề xuất công việc”']] },
  kpi: { page: 'ov', type: 'Số liệu × 6', name: 'Hàng KPI', src: ['Đếm công việc theo tình trạng'], srcNote: 'Đếm dòng bảng Công việc theo Trạng thái và ƒ Tình trạng thời hạn, lọc theo khoảng ngày của trang.', roles: ALL, cond: '', events: [['Khi bấm thẻ', 'Mở trang', 'Công việc, lọc theo thẻ được bấm']] },
  donut: { page: 'ov', type: 'Biểu đồ vành khuyên', name: 'Tình hình công việc', src: ['Đếm công việc theo tình trạng'], srcNote: 'Giữa vòng: Hoàn thành / Tổng.', roles: ALL, cond: '', events: [['Khi bấm phần', 'Mở trang', 'Công việc, lọc theo Trạng thái của phần đó']] },
  due: { page: 'ov', type: 'Danh sách', name: 'Việc sắp và quá hạn', src: ['Việc cần nhắc'], srcNote: 'Dịch vụ dùng chung · cũng dùng ở luồng “Nhắc hạn”.', roles: ALL, cond: '', events: [['Khi bấm dòng', 'Mở trang', 'Chi tiết công việc, tham số Mã = dòng › Mã']] },
  queue: { page: 'ov', type: 'Nhiều thẻ', name: 'Công việc lãnh đạo cần xử lý', src: ['Hồ sơ chờ tôi duyệt'], srcNote: 'Đếm hồ sơ đang chờ theo loại hồ sơ.', roles: ['lead', 'dir'], cond: "user_role() != 'Chuyên viên'", events: [['Khi bấm thẻ', 'Mở trang', 'Hồ sơ chờ duyệt, lọc theo loại hồ sơ']] },
  knl: { page: 'ov', type: 'Biểu đồ thanh', name: 'Theo khung năng lực', src: ['Phân bổ KNL theo việc'], srcNote: 'Tổng hợp bảng con Phân bổ KNL của các việc trong phạm vi người xem.', roles: ALL, cond: '', events: [] },
  staff: { page: 'ov', type: 'Bảng', name: 'Công việc theo nhân sự', src: ['Công việc theo nhân sự'], srcNote: 'Tổng hợp dòng bảng Công việc, nhóm theo Chủ trì.', roles: ['lead', 'staff'], cond: "user_role() != 'Giám đốc'", events: [['Khi bấm dòng', 'Mở trang', 'Công việc, lọc Chủ trì = dòng › Người']] },
  units: { page: 'ov', type: 'Bảng', name: 'Tổng hợp đơn vị', src: ['Tổng hợp đơn vị'], srcNote: 'Dịch vụ gom theo cây đơn vị của lõi (Công ty Demo › các phòng).', roles: ['dir'], cond: "user_role() = 'Giám đốc'", events: [['Khi bấm dòng', 'Mở trang', 'Tổng quan của phòng đó, chỉ xem']] },
  dhead: { page: 'dt', type: 'Tiêu đề', name: 'Đầu trang công việc', src: ['Công việc theo mã'], srcNote: 'Đọc dòng Công việc có Mã = tham số trang.', roles: ALL, cond: '', events: [] },
  dstrip: { page: 'dt', type: 'Nhóm nút', name: 'Dải nút thao tác', src: ['Công việc theo mã'], srcNote: 'Mỗi nút có điều kiện hiển thị riêng.', roles: ALL, cond: '', events: [['Khi bấm “Gửi báo cáo tuần”', 'Mở biểu mẫu', '“Báo cáo tuần”, đích dòng'], ['Khi bấm “Báo hoàn thành”', 'Mở biểu mẫu', '“Báo hoàn thành”, đích hồ sơ'], ['Khi bấm “Xin gia hạn”', 'Mở biểu mẫu', '“Xin gia hạn”, đích hồ sơ']],
    rules: [['Gửi báo cáo tuần', "is_member(field('Chủ trì'), field('Phối hợp')) and field('Trạng thái') = 'Đang thực hiện'"], ['Báo hoàn thành', "user() = field('Chủ trì') and field('Trạng thái') = 'Đang thực hiện'"], ['Xin gia hạn (khóa)', "user() = field('Chủ trì') · khóa khi count(Hồ sơ đang chờ, loại = 'Gia hạn') > 0"], ['Đề nghị điều chỉnh', "user() = field('Chủ trì')"], ['Hủy việc', "user() = field('Người giao')"], ['Xem hồ sơ gia hạn', "user_role() = 'Lãnh đạo' and field('Hồ sơ đang chờ') > 0"]] },
  dinfo: { page: 'dt', type: 'Thông tin', name: 'Thông tin chung', src: ['Công việc theo mã'], srcNote: '10 trường của dòng, gồm trường công thức và tra cứu.', roles: ALL, cond: '', events: [] },
  dextra: { page: 'dt', type: 'Thông tin', name: 'Trường bổ sung', src: ['Công việc theo mã'], srcNote: 'Trường bổ sung theo Loại việc của dòng.', roles: ALL, cond: "field('Loại việc › Trường bổ sung') không rỗng", events: [] },
  dknl: { page: 'dt', type: 'Lưới', name: 'Phân bổ KNL', src: ['Phân bổ KNL của việc'], srcNote: 'Bảng con Phân bổ KNL, lọc theo việc đang xem.', roles: ALL, cond: '', events: [] },
  dright: { page: 'dt', type: 'Thẻ', name: 'Báo cáo và hồ sơ', src: ['Báo cáo tuần của việc', 'Hồ sơ của việc'], srcNote: 'Thẻ “Gửi báo cáo tuần”, “Báo hoàn thành”: chủ trì · thẻ Hồ sơ: người gửi và người duyệt.', roles: ALL, cond: '', events: [['Khi gửi', 'Gửi biểu mẫu', '“Báo cáo tuần” → thêm dòng bảng Báo cáo tuần'], ['Khi gửi', 'Gửi biểu mẫu', '“Báo hoàn thành” → tạo hồ sơ Hoàn thành công việc']] }
};
const INFO = [['Loại việc', 'Báo cáo định kỳ'], ['Đơn vị', 'Phòng Tổng hợp'], ['Ưu tiên', 'Cao'], ['Chủ trì', 'Phạm Thu Hà'], ['Phối hợp', 'Lê Minh Tâm'], ['Người giao', 'Nguyễn Văn An'], ['Bắt đầu – Hạn', '15/11/2026 – 03/12/2026'], ['ƒ Tình trạng thời hạn', 'Quá hạn · ƒ Số ngày trễ = 1'], ['Số lần gia hạn', '0'], ['Dự án', '—']];
const EXTRA = [['Kỳ báo cáo', 'Quý 4/2026'], ['Nơi nhận', 'Tổng công ty, gửi qua eOffice'], ['Mẫu báo cáo', 'Mẫu 01/ATVSLĐ']];
const KNLR = [['Tổng hợp – báo cáo', '60%', '0%', ''], ['An toàn lao động', '40%', '100%', ''], ['Tổng', '100%', '100%', 'font-weight: 600; color: #0f6b4e;']];
const REPORTS = [['30/11–06/12', 'Phạm Thu Hà', 'Chờ rà soát', 'chip chip-warn', 'Xong dự thảo lần 2, đã gửi Phòng An toàn góp ý. Còn chờ số liệu tháng 11.', 'Tiến độ cá nhân 80% · gửi 03/12 16:40'], ['23/11–29/11', 'Phạm Thu Hà', 'Đã rà soát', 'chip chip-ok', 'Tổng hợp số liệu tai nạn, sự cố 10 tháng.', 'Tiến độ cá nhân 60% · Nguyễn Văn An rà soát 30/11'], ['23/11–29/11', 'Lê Minh Tâm', 'Đã rà soát', 'chip chip-ok', 'Gửi kết quả huấn luyện ATVSLĐ các đợt.', 'Phối hợp · rà soát 30/11'], ['16/11–22/11', 'Phạm Thu Hà', 'Đã rà soát', 'chip chip-ok', 'Lập đề cương, xin số liệu các phòng.', 'Tiến độ cá nhân 25% · rà soát 23/11']];
const WFIELDS = [['Nội dung báo cáo', 'Hoàn thiện số liệu tai nạn, sự cố quý 4; tổng hợp kết quả huấn luyện ATVSLĐ.', 'input ' + TA], ['Kết quả đạt được', 'Xong dự thảo lần 2, đã gửi Phòng An toàn góp ý.', 'input ' + TA], ['Tiến độ cá nhân', '80%', 'input'], ['Khó khăn / vướng mắc', 'Phòng An toàn gửi số liệu tháng 11 chậm.', 'input'], ['Đề xuất / kiến nghị', 'Gia hạn tới 10/12 (đã gửi hồ sơ GH-0034).', 'input'], ['Tệp đính kèm', 'BC_ATVSLD_Q4_duthao2.docx', 'input']];
const STARS = ['Rất chưa đạt', 'Chưa đạt', 'Đạt', 'Tốt', 'Rất tốt'];
const fmtPct = (p) => p + '%';

function useGvInterface() {
  const [state, setState] = useMergeState(() => ({}));
  
  const s = state || {};
  const page = s.page || 'ov';
  const role = s.role || 'lead';
  const editing = !!s.edit;
  const R = V[role];
  const selMap = s.selMap || {};
  const selId = selMap[page] || (page === 'ov' ? 'due' : 'dstrip');
  const pick = (id) => editing ? () => setState({ selMap: { ...selMap, [page]: id } }) : noop;
  const el = {};
  Object.keys(E).forEach((id) => {
    const d = E[id];
    const visible = d.roles.includes(role);
    const on = editing && id === selId;
    el[id] = {
      show: visible, on, ghost: editing && !visible,
      // Khi sửa trang, phần tử có viền chấm (đang chọn: viền liền xanh); phần tử ẩn với vai trò hiện ô sọc.
      cls: editing ? 'relative min-w-0 rounded-2xl outline-offset-3 cursor-pointer ' + (on ? 'outline-2 outline-primary' : 'outline-[1.5px] outline-dashed outline-[#c9d0dc] hover:outline-[#8fa3cf]') : 'relative min-w-0',
      ghostCls: 'flex gap-2 items-center min-h-11 py-2 px-3.5 rounded-[14px] bg-[repeating-linear-gradient(135deg,#fafbfc_0_8px,#f3f4f7_8px_16px)] text-[12.5px] cursor-pointer ' + (on ? 'border-2 border-primary text-primary' : 'border-[1.5px] border-dashed border-[#c9d0dc] text-muted'),
      ghostText: 'Ẩn với vai trò ' + ROLE_LBL[role] + ' · ' + d.name,
      name: d.name, type: d.type, pick: pick(id)
    };
  });
  const total = R.slices.reduce((a, b) => a + b, 0);
  let acc = 0;
  const stops = [];
  R.slices.forEach((n, i) => { if (!n) return; const a = acc / total * 360; acc += n; const b = acc / total * 360; stops.push(SLICE[i][1] + ' ' + a.toFixed(1) + 'deg ' + b.toFixed(1) + 'deg'); });
  const openDetail = () => setState({ page: 'dt' });
  const rtabIds = R.rtabs.map((t) => t[0]);
  const rtab = rtabIds.includes(s.rtab) ? s.rtab : rtabIds[0];
  const stars = s.stars || 4;
  const sd = E[selId];
  const selVisible = sd.roles.includes(role);
  const isOv = page === 'ov';
  const roleLbl = ROLE_LBL[role];
  return {
    nav: gvNav(isOv ? 'gvdash' : 'gvtask', ROLE6[role]), who: WHO_BY[role],
    crumb: isOv ? 'Giao việc › Tổng quan' : 'Giao việc › Công việc › GV-0136',
    title: isOv ? 'Tổng quan Giao việc' : 'Chi tiết công việc',
    subtitle: isOv ? 'Công việc, hạn và hồ sơ chờ duyệt trong phạm vi của bạn.' : 'Tiến độ, báo cáo tuần và hồ sơ của công việc.',
    pages: [['ov', 'Tổng quan'], ['dt', 'Chi tiết công việc']].map(([id, label]) => ({ label, on: id === page, cls: id === page ? 'on' : '', pick: () => setState({ page: id }) })),
    roles: ALL.map((id) => ({ label: ROLE_LBL[id], on: id === role, cls: id === role ? 'on' : '', pick: () => setState({ role: id, ext: false, cancel: false, cancelDone: false }) })),
    editing, editLabel: editing ? 'Xong' : 'Sửa trang', editBtnCls: 'btn' + (editing ? ' primary' : ''),
    toggleEdit: () => setState({ edit: !editing }),
    editHint: isOv ? 'Chọn phần tử để chỉnh thuộc tính' : 'Tham số trang: Mã = GV-0136',
    srcCount: isOv ? '6' : '4',
    gridStyle: 'display: grid; grid-template-columns: ' + (editing ? 'minmax(0, 1fr) 300px' : 'minmax(0, 1fr)') + '; gap: 18px; align-items: start;',
    isOverview: isOv, isDetail: !isOv,
    el,
    helloSpan: 'grid-column: span ' + (el.acts.show || el.acts.ghost ? 4 : 6) + ';',
    knlSpan: 'grid-column: span ' + (el.queue.show || el.queue.ghost ? 3 : 6) + ';',
    dueCols: editing ? '--cols: 58px minmax(0, 1fr) ' + (role === 'dir' ? '104px' : '92px') + ' 40px 112px 36px;' : '--cols: 64px minmax(0, 1fr) ' + (role === 'dir' ? '150px' : '104px') + ' 48px 136px 48px;',
    view: {
      name: R.name, scope: R.scope, createLabel: R.createLabel,
      kpis: R.kpis.map(([l, n, sub, tone]) => ({ l, n, s: sub, href: editing ? '#' : '#/GvData', cls: KP_B + (KP_TONE[tone] || ' bg-white border-line hover:border-[#b9c6e4]'), nCls: 'text-[28px] font-semibold tabular-nums leading-[1.15] ' + (KP_N[tone] || 'text-strong') })),
      donutStyle: 'background: conic-gradient(' + stops.join(', ') + ');',
      donePct: R.donePct, doneOf: R.doneOf,
      legend: SLICE.map(([l, c], i) => ({ l, n: String(R.slices[i]), sw: 'background: ' + c + ';' })),
      dueWhoHead: R.dueWhoHead, dueMore: R.dueMore,
      due: R.due.map(([ma, ten, who, han, tt, ttText, pct, hasExt]) => ({ ma, ten, who, han, ttText, pct, hasExt, tt: TT[tt], cls: ROW_D + ' cursor-pointer ' + (tt === 'Quá hạn' ? 'bg-[#fff7f7] hover:bg-[#fdeeee]' : 'hover:bg-bg'), open: editing ? noop : (ma === 'GV-0136' ? openDetail : noop) })),
      queueTitle: R.queueTitle, queueReadOnly: R.queueReadOnly,
      queueTotal: R.queue.reduce((a, b) => a + b, 0) + ' hồ sơ',
      queue: QL.map((l, i) => ({ l, n: String(R.queue[i]), cls: 'flex flex-col gap-0.5 p-2.5 border rounded-xl no-underline text-inherit min-w-0 ' + (R.queue[i] === 0 ? 'border-line bg-white opacity-45' : 'border-[#c9d3ea] bg-[#f7f9fd]'), bCls: 'text-[22px] tabular-nums leading-[1.15] ' + (R.queue[i] === 0 ? 'text-strong' : 'text-primary') })),
      knl: R.knl.map(([l, p]) => ({ l, p: fmtPct(p), w: 'width: ' + p + '%;' })),
      staff: R.staff.map(([ini, name, dang, sap, qua, ht, rate]) => ({ ini, name, dang: String(dang), sap: String(sap), qua: String(qua), ht: String(ht), rate: rate + '%', w: 'width: ' + rate + '%;', sapCss: sap ? 'color: #8a5300; font-weight: 600;' : '', quaCss: qua ? 'color: #a12a2a; font-weight: 600;' : '' })),
      actions: R.actions.map(([l, cls, go, tip]) => ({ l, cls, tip: tip || '', go: go === 'ext' ? () => setState({ ext: true }) : go === 'cancel' ? () => setState({ cancel: true, cancelErr: false, cancelDone: false }) : go === 'none' ? noop : () => setState({ rtab: go, ext: false }) })),
      noActions: R.actions.length === 0, actionNote: R.actionNote, canApprove: R.canApprove
    },
    units: UNITS.map(([n, t, ht, d, sp, q, h]) => ({ n, t: String(t), ht: String(ht), d: String(d), s: String(sp), q: String(q), h: String(h), sapCss: sp ? 'color: #8a5300;' : '', quaCss: q ? 'color: #a12a2a; font-weight: 600;' : '' })),
    extBlocked: !!s.ext && role === 'staff',
    cancelOpen: !!s.cancel && role === 'lead' && !s.cancelDone, cancelErr: !!s.cancelErr, cancelDone: !!s.cancelDone && role === 'lead',
    setCancelReason: (ev) => setState({ cancelReason: (ev && ev.target && typeof ev.target.value === 'string') ? ev.target.value : (state.cancelReason || ''), cancelErr: false }),
    closeCancel: () => setState({ cancel: false, cancelErr: false }),
    confirmCancel: () => { const r = (state.cancelReason || '').trim(); if (!r) { setState({ cancelErr: true }); return; } setState({ cancel: false, cancelDone: true, cancelErr: false }); },
    info: INFO.map(([k, v]) => ({ k, v })),
    extra: EXTRA.map(([k, v]) => ({ k, v })),
    knlRows: KNLR.map(([k, a, b, css]) => ({ k, a, b, css })),
    rtabs: R.rtabs.map(([id, l]) => ({ l, cls: id === rtab ? 'on' : '', pick: () => setState({ rtab: id }) })),
    rt: { reports: rtab === 'reports', form: rtab === 'form', done: rtab === 'done', req: rtab === 'req' },
    reports: REPORTS.map(([week, who, st, chip, text, meta]) => ({ week, who, st, chip, text, meta })),
    wfields: WFIELDS.map(([k, v, cls]) => ({ k, v, cls })),
    stars: STARS.map((l, i) => ({ l, cls: 'border-0 bg-transparent text-[22px] leading-none cursor-pointer py-0 px-0.5 ' + (i < stars ? 'text-[#d99a00]' : 'text-[#d5d9e0]'), pick: () => setState({ stars: i + 1 }) })),
    starText: stars + '/5 · ' + STARS[stars - 1],
    sel: {
      type: sd.type, name: sd.name,
      src: sd.src.map((t) => ({ t })), noSrc: sd.src.length === 0, srcNote: sd.srcNote,
      roles: ALL.map((id) => ({ l: ROLE_LBL[id], cls: sd.roles.includes(id) ? 'chip chip-ok' : 'chip chip-plain line-through opacity-70' })),
      hasCond: !!sd.cond, cond: sd.cond,
      now: (selVisible ? 'Hiện' : 'Ẩn') + ' với vai trò ' + ROLE_LBL[role],
      nowCss: selVisible ? 'color: #0f6b4e;' : 'color: #8a5300;',
      hasRules: !!sd.rules, rules: (sd.rules || []).map(([b, c]) => ({ b, c })),
      events: sd.events.map(([on, act, d], i) => ({ i: String(i + 1), on, act, d })), noEvents: sd.events.length === 0
    }
  };
}

export default function GvInterface() {
  const { nav, who, crumb, title, subtitle, pages, toggleEdit, editing, editBtnCls, editLabel, roles, gridStyle, srcCount, editHint, isOverview, el, helloSpan, view, dueCols, knlSpan, units, isDetail, extBlocked, cancelOpen, setCancelReason, cancelErr, closeCancel, confirmCancel, cancelDone, info, extra, knlRows, rtabs, rt, reports, wfields, stars, starText, sel } = useGvInterface();
  return (
    <Shell nav={nav} who={who} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <header className="page-head">
            <div><p className="eyebrow">{crumb}</p><h1>{title}</h1><p className="sub">{subtitle}</p></div>
            <span className="grow" />
            <div className="flex flex-col gap-1.5 items-end">
              <div className="flex gap-2 items-center">
                <small className="muted">Trang</small>
                <div className="segmented w-62.5" role="radiogroup" aria-label="Trang của gói">
                  {(pages || []).map((p, i_p) => (
                    <button key={i_p} className={p.cls} type="button" role="radio" aria-checked={p.on} onClick={p.pick}>{p.label}</button>
                  ))}
                </div>
                <button className={editBtnCls} type="button" onClick={toggleEdit} aria-pressed={editing}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 20h4L20 8l-4-4L4 16zM14 6l4 4" />
                  </svg>
                  {editLabel}
                </button>
              </div>
              <div className="flex gap-2 items-center">
                <small className="muted">Xem trước với vai trò</small>
                <div className="segmented w-82.5" role="radiogroup" aria-label="Xem trước với vai trò">
                  {(roles || []).map((r, i_r) => (
                    <button key={i_r} className={r.cls} type="button" role="radio" aria-checked={r.on} onClick={r.pick}>{r.label}</button>
                  ))}
                </div>
              </div>
            </div>
          </header>
          <div style={css(gridStyle)}>
            <div className="min-w-0">
              {editing ? (
                <div className="flex gap-1 items-center p-1.5 border border-line rounded-[14px] bg-white mb-3.5" role="toolbar" aria-label="Trình dựng trang">
                  <button className={HB + HB_OFF} type="button">+ Phần tử</button>
                  {" "}
                  <button className={HB + HB_ON} type="button">Nguồn dữ liệu · {srcCount}</button>
                  {" "}
                  <button className={HB + HB_OFF} type="button">Sự kiện</button>
                  {" "}
                  <span className="grow" />
                  {" "}
                  <small className="muted">{editHint}</small>
                  <div className="inline-flex border border-line-strong rounded-[10px] overflow-hidden" aria-label="Thiết bị"><span className="w-9 h-7.5 inline-flex items-center justify-center text-[12px] bg-[#f2f5fc] text-primary">▭</span><span className="w-9 h-7.5 inline-flex items-center justify-center text-[12px] text-muted">▯</span></div>
                  <button className="btn sm primary" type="button">Xuất bản</button>
                </div>
              ) : null}
              {isOverview ? (
                <div className="grid grid-cols-6 gap-3.5 items-stretch">
                  {el.hello.show ? (
                    <div className={el.hello.cls} onClick={el.hello.pick} style={css(helloSpan)}>
                      {el.hello.on ? (
                        <div className={ETOOL}><span>⋮⋮</span><span>{el.hello.name}</span><span>↑</span><span>↓</span></div>
                      ) : null}
                      {editing ? (
                        <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.hello.type}</span>
                      ) : null}
                      <div className="py-1 px-0.5">
                        <h2 className="m-0 text-[20px] text-strong">Chào buổi sáng, {view.name}</h2>
                        <p className="muted mt-0.5 mb-0 mx-0 text-[13px]">
                          {view.scope}{" · "}
                          <span className="chip chip-plain text-[11px]">01/01/2026 – 31/12/2026</span>
                        </p>
                      </div>
                    </div>
                  ) : null}
                  {el.acts.show ? (
                    <div className={`${el.acts.cls} col-span-2 flex justify-end items-center`} onClick={el.acts.pick}>
                      {el.acts.on ? (
                        <div className={ETOOL}><span>⋮⋮</span><span>{el.acts.name}</span></div>
                      ) : null}
                      {editing ? (
                        <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.acts.type}</span>
                      ) : null}
                      {" "}
                      <button className="btn primary m-1" type="button">+ {view.createLabel}</button>
                    </div>
                  ) : null}
                  {el.acts.ghost ? (
                    <div className={`${el.acts.ghostCls} col-span-2`} onClick={el.acts.pick}>⊘ {el.acts.ghostText}</div>
                  ) : null}
                  <div className={`${el.kpi.cls} col-span-6`} onClick={el.kpi.pick}>
                    {el.kpi.on ? (
                      <div className={ETOOL}><span>⋮⋮</span><span>{el.kpi.name}</span><span>↑</span><span>↓</span></div>
                    ) : null}
                    {editing ? (
                      <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.kpi.type}</span>
                    ) : null}
                    <div className="grid grid-cols-6 gap-2.5">
                      {(view.kpis || []).map((k, i_k) => (
                        <Fragment key={i_k}>
                          {" "}
                          <a className={k.cls} href={k.href}>
                            <span className="text-[12px] text-muted leading-[1.3] whitespace-nowrap overflow-hidden text-ellipsis">{k.l}</span>
                            <span className={k.nCls}>{k.n}</span>
                            <span className="text-[11.5px] text-[#9aa1ad] whitespace-nowrap overflow-hidden text-ellipsis">{k.s}</span>
                          </a>
                          {" "}
                        </Fragment>
                      ))}
                    </div>
                  </div>
                  <div className={`${el.donut.cls} col-span-2`} onClick={el.donut.pick}>
                    {el.donut.on ? (
                      <div className={ETOOL}><span>⋮⋮</span><span>{el.donut.name}</span></div>
                    ) : null}
                    {editing ? (
                      <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.donut.type}</span>
                    ) : null}
                    <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                      <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Tình hình công việc</h3>
                      <div className="flex gap-3.5 items-center flex-wrap">
                        <div className="w-34 h-34 rounded-full relative flex-none" style={css(view.donutStyle)}><div className="absolute inset-5 rounded-full bg-white flex flex-col items-center justify-center leading-[1.2]"><b className="text-[19px] text-strong">{view.donePct}</b><small className="text-[11px] text-muted">{view.doneOf}</small></div></div>
                        <div className="flex flex-col gap-1.25 min-w-0">
                          {(view.legend || []).map((x, i_x) => (
                            <span key={i_x} className="flex gap-2 items-center text-[12.5px]">
                              <i className="w-2.5 h-2.5 rounded-[3px] inline-block flex-none" style={css(x.sw)} />
                              <span className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{x.l}</span>
                              <b className="tabular-nums">{x.n}</b>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className={`${el.due.cls} col-span-4`} onClick={el.due.pick}>
                    {el.due.on ? (
                      <div className={ETOOL}><span>⋮⋮</span><span>{el.due.name}</span></div>
                    ) : null}
                    {editing ? (
                      <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.due.type}</span>
                    ) : null}
                    <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                      <div className="row-between">
                        <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Việc sắp và quá hạn</h3>
                        <a className="link text-[12.5px]" href="#/GvData">{view.dueMore}</a>
                      </div>
                      <div>
                        <div className={ROW_HD} style={css(dueCols)}>
                          <span>Mã</span>
                          <span>Tên công việc</span>
                          <span>{view.dueWhoHead}</span>
                          <span>Hạn</span>
                          <span>Tình trạng thời hạn</span>
                          <span>Tiến độ</span>
                        </div>
                        {(view.due || []).map((d, i_d) => (
                          <div key={i_d} className={d.cls} onClick={d.open} style={css(dueCols)}>
                            <b className="mono text-[12px] font-mono">{d.ma}</b>
                            <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">
                              {d.ten}
                              {d.hasExt ? (
                                <>
                                  {" "}
                                  <span className={`${ST} bg-[#fdf1dc] text-[#8a5300]`}>Gia hạn chờ duyệt</span>
                                </>
                              ) : null}
                            </span>
                            <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{d.who}</span>
                            <span>{d.han}</span>
                            <span><span className={ST} style={css(d.tt)}>{d.ttText}</span></span>
                            <span className="tabular-nums">{d.pct}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  {el.queue.show ? (
                    <div className={`${el.queue.cls} col-span-3`} onClick={el.queue.pick}>
                      {el.queue.on ? (
                        <div className={ETOOL}><span>⋮⋮</span><span>{el.queue.name}</span></div>
                      ) : null}
                      {editing ? (
                        <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.queue.type}</span>
                      ) : null}
                      <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                        <div className="row-between">
                          <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">{view.queueTitle}</h3>
                          <span className="chip chip-info text-[11px]">{view.queueTotal}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                          {(view.queue || []).map((q, i_q) => (
                            <a key={i_q} className={q.cls} href="#/GvApprovals"><b className={q.bCls}>{q.n}</b><span className="text-[11.5px] text-[#4b5563] leading-[1.3]">{q.l}</span></a>
                          ))}
                        </div>
                        {view.queueReadOnly ? (
                          <small className="muted">Chỉ xem · hồ sơ do lãnh đạo từng phòng duyệt.</small>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                  {el.queue.ghost ? (
                    <div className={`${el.queue.ghostCls} col-span-3`} onClick={el.queue.pick}>⊘ {el.queue.ghostText}</div>
                  ) : null}
                  <div className={el.knl.cls} onClick={el.knl.pick} style={css(knlSpan)}>
                    {el.knl.on ? (
                      <div className={ETOOL}><span>⋮⋮</span><span>{el.knl.name}</span></div>
                    ) : null}
                    {editing ? (
                      <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.knl.type}</span>
                    ) : null}
                    <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                      <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Phần trăm theo khung năng lực</h3>
                      {(view.knl || []).map((x, i_x) => (
                        <div key={i_x} className="grid grid-cols-[minmax(0,160px)_minmax(0,1fr)_40px] gap-2.5 items-center text-[12.5px]">
                          <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{x.l}</span>
                          <span className={BAR}><i className={BAR_I + ' bg-primary'} style={css(x.w)} /></span>
                          <b className="text-right tabular-nums">{x.p}</b>
                        </div>
                      ))}
                    </div>
                  </div>
                  {el.staff.show ? (
                    <div className={`${el.staff.cls} col-span-6`} onClick={el.staff.pick}>
                      {el.staff.on ? (
                        <div className={ETOOL}><span>⋮⋮</span><span>{el.staff.name}</span></div>
                      ) : null}
                      {editing ? (
                        <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.staff.type}</span>
                      ) : null}
                      <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                        <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Công việc theo nhân sự</h3>
                        <div>
                          <div className={`${ROW_HD} [--cols:minmax(0,1.4fr)_1fr_1fr_1fr_1fr_minmax(0,1.6fr)]`}>
                            <span>Nhân sự</span>
                            <span>Đang thực hiện</span>
                            <span>Sắp hết thời lượng</span>
                            <span>Quá hạn</span>
                            <span>Hoàn thành</span>
                            <span>Tỉ lệ hoàn thành đúng hạn</span>
                          </div>
                          {(view.staff || []).map((p, i_p) => (
                            <div key={i_p} className={`${ROW_D} [--cols:minmax(0,1.4fr)_1fr_1fr_1fr_1fr_minmax(0,1.6fr)] border-t border-t-[#f1f2f5]`}>
                              <span className="flex gap-2 items-center min-w-0">
                                <span className="avatar w-6.5 h-6.5 text-[11px]">{p.ini}</span>
                                <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{p.name}</span>
                              </span>
                              <span>{p.dang}</span>
                              <span style={css(p.sapCss)}>{p.sap}</span>
                              <span style={css(p.quaCss)}>{p.qua}</span>
                              <span>{p.ht}</span>
                              <span className="flex gap-2 items-center">
                                <span className={BAR}><i className={BAR_I + ' bg-[#0f6b4e]'} style={css(p.w)} /></span>
                                <b className="text-[12px] w-9 text-right">{p.rate}</b>
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                  {el.staff.ghost ? (
                    <div className={`${el.staff.ghostCls} col-span-6`} onClick={el.staff.pick}>⊘ {el.staff.ghostText}</div>
                  ) : null}
                  {el.units.show ? (
                    <div className={`${el.units.cls} col-span-6`} onClick={el.units.pick}>
                      {el.units.on ? (
                        <div className={ETOOL}><span>⋮⋮</span><span>{el.units.name}</span></div>
                      ) : null}
                      {editing ? (
                        <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.units.type}</span>
                      ) : null}
                      <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                        <div className="row-between"><h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Tổng hợp đơn vị</h3><small className="muted">Công ty Demo · 5 phòng</small></div>
                        <div>
                          <div className={`${ROW_HD} [--cols:minmax(0,1.6fr)_repeat(6,minmax(0,1fr))]`}>
                            <span>Phòng</span>
                            <span>Tổng</span>
                            <span>Hoàn thành</span>
                            <span>Đang thực hiện</span>
                            <span>Sắp hết thời lượng</span>
                            <span>Quá hạn</span>
                            <span>Hồ sơ chờ duyệt</span>
                          </div>
                          {(units || []).map((u, i_u) => (
                            <div key={i_u} className={`${ROW_D} [--cols:minmax(0,1.6fr)_repeat(6,minmax(0,1fr))] border-t border-t-[#f1f2f5]`}>
                              <b className="font-medium overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{u.n}</b>
                              <span>{u.t}</span>
                              <span>{u.ht}</span>
                              <span>{u.d}</span>
                              <span style={css(u.sapCss)}>{u.s}</span>
                              <span style={css(u.quaCss)}>{u.q}</span>
                              <span>{u.h}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                  {el.units.ghost ? (
                    <div className={`${el.units.ghostCls} col-span-6`} onClick={el.units.pick}>⊘ {el.units.ghostText}</div>
                  ) : null}
                </div>
              ) : null}
              {isDetail ? (
                <div className="flex flex-col gap-3.5">
                  <div className={el.dhead.cls} onClick={el.dhead.pick}>
                    {el.dhead.on ? (
                      <div className={ETOOL}><span>⋮⋮</span><span>{el.dhead.name}</span></div>
                    ) : null}
                    {editing ? (
                      <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.dhead.type}</span>
                    ) : null}
                    <div className="flex-row items-center gap-3.5 flex p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                      <div className="flex-1 min-w-0">
                        <div className="flex gap-2 items-center flex-wrap">
                          <b className="mono text-[13px] text-muted font-mono">GV-0136</b>
                          <span className={`${ST} bg-[#e8edf8] text-primary`}>Đang thực hiện</span>
                          <span className={`${ST} bg-[#fde7e7] text-[#a12a2a]`}>Quá hạn 1 ngày</span>
                          <span className={`${ST} bg-[#fdf1dc] text-[#8a5300]`}>Hồ sơ gia hạn tới 10/12 đang chờ</span>
                        </div>
                        <h2 className="mt-1.5 mb-0.5 mx-0 text-[19px] text-strong">Báo cáo an toàn vệ sinh lao động quý 4</h2>
                        <small className="muted">Chủ trì Phạm Thu Hà · Phối hợp Lê Minh Tâm · Người giao Nguyễn Văn An · Hạn 03/12/2026</small>
                      </div>
                      <div className="w-45">
                        <div className="row-between text-[12px]"><span className="muted">Tiến độ</span><b>80%</b></div>
                        <span className={BAR + ' block mt-1.5'}><i className={BAR_I + ' bg-primary w-[80%]'} /></span>
                      </div>
                    </div>
                  </div>
                  <div className={el.dstrip.cls} onClick={el.dstrip.pick}>
                    {el.dstrip.on ? (
                      <div className={ETOOL}><span>⋮⋮</span><span>{el.dstrip.name}</span></div>
                    ) : null}
                    {editing ? (
                      <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.dstrip.type}</span>
                    ) : null}
                    <div className="flex gap-2 flex-wrap items-center p-0.5">
                      {(view.actions || []).map((b, i_b) => (
                        <button key={i_b} className={b.cls} type="button" title={b.tip} onClick={b.go}>{b.l}</button>
                      ))}
                      {" "}
                      {view.noActions ? (
                        <span className="chip chip-plain">Chỉ xem</span>
                      ) : null}
                      {" "}
                      <span className="grow" />
                      {" "}
                      <small className="muted">{view.actionNote}</small>
                    </div>
                    {extBlocked ? (
                      <div className="callout warn mt-2 text-[13px]">
                        <span><b>Không thể xin gia hạn.</b> Công việc này đã có hồ sơ gia hạn đang chờ duyệt (GH-0034, hạn mới đề xuất 10/12).</span>
                      </div>
                    ) : null}
                    {cancelOpen ? (
                      <div className="callout warn mt-2 text-[13px] flex-col items-stretch gap-2">
                        <span>
                          <b>Hủy công việc GV-0136?</b>
                          {" Hồ sơ gia hạn GH-0034 đang chờ duyệt sẽ tự đóng (“Đã đóng vì việc bị hủy”) và Phạm Thu Hà nhận thông báo. Chủ trì, Phối hợp được báo việc đã hủy."}
                        </span>
                        <div className="af m-0">
                          <span className="af-label">Lý do hủy (bắt buộc)</span>
                          <input className="input" placeholder="Ví dụ: gộp vào báo cáo năm" aria-label="Lý do hủy" onInput={setCancelReason} onChange={setCancelReason} />
                        </div>
                        {cancelErr ? (
                          <small className="text-[#a12a2a]">Nhập lý do hủy.</small>
                        ) : null}
                        <div className="flex gap-2 justify-end">
                          <button className="btn sm ghost" type="button" onClick={closeCancel}>Thôi</button>
                          <button className="btn sm primary" type="button" onClick={confirmCancel}>Xác nhận hủy</button>
                        </div>
                      </div>
                    ) : null}
                    {cancelDone ? (
                      <div className="callout info mt-2 text-[13px]">
                        <span><b>Đã hủy GV-0136.</b> GH-0034 đã đóng vì việc bị hủy; Phạm Thu Hà và Lê Minh Tâm nhận thông báo.</span>
                      </div>
                    ) : null}
                  </div>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-3.5 items-start">
                    <div className="flex flex-col gap-3.5 min-w-0">
                      <div className={el.dinfo.cls} onClick={el.dinfo.pick}>
                        {el.dinfo.on ? (
                          <div className={ETOOL}><span>⋮⋮</span><span>{el.dinfo.name}</span></div>
                        ) : null}
                        {editing ? (
                          <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.dinfo.type}</span>
                        ) : null}
                        <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                          <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Thông tin chung</h3>
                          <dl className={KVG + ' grid-cols-[130px_minmax(0,1fr)] text-[13px]'}>
                            {(info || []).map((x, i_x) => (
                              <Fragment key={i_x}>
                                <dt>{x.k}</dt>
                                <dd>{x.v}</dd>
                              </Fragment>
                            ))}
                          </dl>
                        </div>
                      </div>
                      <div className={el.dextra.cls} onClick={el.dextra.pick}>
                        {el.dextra.on ? (
                          <div className={ETOOL}><span>⋮⋮</span><span>{el.dextra.name}</span></div>
                        ) : null}
                        {editing ? (
                          <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.dextra.type}</span>
                        ) : null}
                        <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                          <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Trường bổ sung · Báo cáo định kỳ</h3>
                          <dl className={KVG + ' grid-cols-[130px_minmax(0,1fr)] text-[13px]'}>
                            {(extra || []).map((x, i_x) => (
                              <Fragment key={i_x}>
                                <dt>{x.k}</dt>
                                <dd>{x.v}</dd>
                              </Fragment>
                            ))}
                          </dl>
                        </div>
                      </div>
                      <div className={el.dknl.cls} onClick={el.dknl.pick}>
                        {el.dknl.on ? (
                          <div className={ETOOL}><span>⋮⋮</span><span>{el.dknl.name}</span></div>
                        ) : null}
                        {editing ? (
                          <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.dknl.type}</span>
                        ) : null}
                        <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                          <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Phân bổ khung năng lực</h3>
                          <div>
                            <div className={`${ROW_HD} [--cols:minmax(0,1.4fr)_1fr_1fr]`}>
                              <span>Khung năng lực</span>
                              <span>Phạm Thu Hà</span>
                              <span>Lê Minh Tâm</span>
                            </div>
                            {(knlRows || []).map((x, i_x) => (
                              <div key={i_x} className={`${ROW_D} [--cols:minmax(0,1.4fr)_1fr_1fr] border-t border-t-[#f1f2f5]`}>
                                <span style={css(x.css)}>{x.k}</span>
                                <span style={css(x.css)}>{x.a}</span>
                                <span style={css(x.css)}>{x.b}</span>
                              </div>
                            ))}
                          </div>
                          <small className="muted">Mỗi người phân bổ đủ 100%.</small>
                        </div>
                      </div>
                    </div>
                    <div className={el.dright.cls} onClick={el.dright.pick}>
                      {el.dright.on ? (
                        <div className={ETOOL}><span>⋮⋮</span><span>{el.dright.name}</span></div>
                      ) : null}
                      {editing ? (
                        <span className="absolute right-2.5 -top-2.5 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted z-[2]">{el.dright.type}</span>
                      ) : null}
                      <div className="flex flex-col gap-2.5 p-4 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0 h-full box-border">
                        <div className="tabs">
                          {(rtabs || []).map((t, i_t) => (
                            <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.l}</button>
                          ))}
                        </div>
                        {rt.reports ? (
                          <>
                            {(reports || []).map((r, i_r) => (
                              <div key={i_r} className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1 text-[13px]">
                                <div className="row-between">
                                  <b className="text-[13px] text-strong">{r.week} · {r.who}</b>
                                  <span className={r.chip}>{r.st}</span>
                                </div>
                                <span>{r.text}</span>
                                <small className="muted">{r.meta}</small>
                              </div>
                            ))}
                          </>
                        ) : null}
                        {rt.form ? (
                          <>
                            <div className="callout info text-[12.5px]">
                              <span>Báo cáo tuần 30/11–06/12 đã gửi lúc 03/12 16:40. Bạn vẫn sửa được cho tới khi báo cáo được rà soát.</span>
                            </div>
                            {(wfields || []).map((f, i_f) => (
                              <div key={i_f} className="af m-0">
                                <span className="af-label">{f.k}</span>
                                <div className={`${f.cls} flex items-center`}>{f.v}</div>
                              </div>
                            ))}
                            <div className="flex gap-2 justify-end">
                              <button className="btn" type="button">Hủy</button>
                              <button className="btn primary" type="button">Lưu báo cáo tuần</button>
                            </div>
                          </>
                        ) : null}
                        {rt.done ? (
                          <>
                            <div className="callout info text-[12.5px]">
                              <span>
                                Hồ sơ “Hoàn thành công việc” sẽ được gửi tới Nguyễn Văn An để duyệt và chấm sao. Cần ít nhất một tệp minh chứng hoặc ghi chú kết quả.
                              </span>
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Ghi chú kết quả</span>
                              <div className={'input ' + TA + ' flex items-center'}>Đã nộp báo cáo ATVSLĐ quý 4 lên Tổng công ty qua eOffice ngày …</div>
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Tệp minh chứng</span>
                              <div className="input flex items-center text-muted">Kéo thả tệp vào đây</div>
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Tự đánh giá</span>
                              <div className="flex items-center gap-1">
                                {(stars || []).map((s, i_s) => (
                                  <button key={i_s} className={s.cls} type="button" onClick={s.pick} aria-label={s.l}>★</button>
                                ))}
                                <small className="muted ml-1.5">{starText}</small>
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                              <button className="btn" type="button">Lưu nháp</button>
                              <button className="btn primary" type="button">Gửi hồ sơ</button>
                            </div>
                          </>
                        ) : null}
                        {rt.req ? (
                          <div className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1 text-[13px]">
                            <div className="row-between">
                              <b className="text-[13px] text-strong">GH-0034 · Gia hạn công việc</b>
                              <span className="chip chip-warn">Chờ duyệt</span>
                            </div>
                            <dl className={KVG + ' grid-cols-[110px_minmax(0,1fr)] text-[12.5px]'}>
                              <dt>Hạn cũ → đề xuất</dt>
                              <dd>03/12/2026 → 10/12/2026</dd>
                              <dt>Lý do</dt>
                              <dd>Phòng An toàn gửi số liệu tháng 11 chậm</dd>
                              <dt>Người gửi</dt>
                              <dd>Phạm Thu Hà · 02/12 15:10</dd>
                              <dt>Người duyệt</dt>
                              <dd>Nguyễn Văn An (Lãnh đạo phòng)</dd>
                            </dl>
                            {view.canApprove ? (
                              <div className="flex gap-2 justify-end">
                                <a className="btn sm" href="#/GvApprovals">Trả lại</a>
                                <a className="btn sm primary" href="#/GvApprovals">Duyệt</a>
                              </div>
                            ) : null}
                            <small className="muted">Khi được duyệt, hạn của công việc sẽ tự cập nhật.</small>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
            {editing ? (
              <aside className="card flex flex-col gap-3 sticky top-3" aria-label="Thuộc tính phần tử">
                <div><small>{sel.type}</small><h3 className="mt-0.5 mb-0 mx-0">{sel.name}</h3></div>
                <div className="flex flex-col gap-1.5">
                  <p className="text-[11px] tracking-[.06em] uppercase text-[#9aa1ad] font-semibold m-0">Nguồn dữ liệu</p>
                  <div className="border border-line-strong rounded-[10px] py-1.75 px-2.5 text-[12px] leading-[1.6] bg-white">
                    {(sel.src || []).map((x, i_x) => (
                      <span key={i_x} className={PILL_LINK + ' my-0.5 mr-1 ml-0'}>{x.t}</span>
                    ))}
                    {sel.noSrc ? (
                      <span className="muted">Không cần nguồn</span>
                    ) : null}
                  </div>
                  <small className="muted leading-[1.45]">{sel.srcNote}</small>
                </div>
                <div className="flex flex-col gap-1.5 border-t border-t-line pt-3">
                  <p className="text-[11px] tracking-[.06em] uppercase text-[#9aa1ad] font-semibold m-0">Hiển thị</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {(sel.roles || []).map((x, i_x) => (
                      <span key={i_x} className={x.cls}>{x.l}</span>
                    ))}
                  </div>
                  {sel.hasCond ? (
                    <div className="mono font-mono border border-line-strong rounded-[10px] py-1.75 px-2.5 text-[12px] leading-[1.6] bg-white">{sel.cond}</div>
                  ) : null}
                  <small style={css(sel.nowCss)}>{sel.now}</small>
                </div>
                {sel.hasRules ? (
                  <div className="flex flex-col gap-1.5 border-t border-t-line pt-3">
                    <p className="text-[11px] tracking-[.06em] uppercase text-[#9aa1ad] font-semibold m-0">Điều kiện từng nút</p>
                    {(sel.rules || []).map((x, i_x) => (
                      <div key={i_x} className={ACT + ' gap-0.5'}>
                        <b className="text-[12.5px] text-strong">{x.b}</b>
                        <span className="mono text-[11.5px] text-[#4b5563] font-mono">{x.c}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
                <div className="flex flex-col gap-1.5 border-t border-t-line pt-3">
                  <p className="text-[11px] tracking-[.06em] uppercase text-[#9aa1ad] font-semibold m-0">Sự kiện → hành động</p>
                  {(sel.events || []).map((x, i_x) => (
                    <div key={i_x} className={ACT + ' gap-1'}><div className="flex gap-2 items-center font-semibold text-[13px] text-strong"><i className="not-italic w-5 h-5 rounded-full bg-[#e8edf8] text-primary text-[11px] font-bold inline-flex items-center justify-center">{x.i}</i>{x.on} → {x.act}</div><span className="muted">{x.d}</span></div>
                  ))}
                  {sel.noEvents ? (
                    <small className="muted">Phần tử này không có sự kiện.</small>
                  ) : null}
                </div>
              </aside>
            ) : null}
          </div>
        </div>
      </main>
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
