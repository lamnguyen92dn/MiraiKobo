import { useMergeState } from "../shared/dc.js";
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
const NAV = adminNav('gvpack');
const PI = {
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4",
  report: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.2 13.9 7 22l5-3 5 3-1.2-8.1",
  star: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  back: "M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v4l3 2",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
  chart: "M4 20V10M10 20V4M16 20v-7M2 20h20",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"
};
// Khung trắng chứa một phần nội dung, và tiêu đề của nó.
const BOX = 'border border-line rounded-[14px] bg-white p-3.5 flex flex-col gap-2.5';
const H3 = 'm-0 text-[14.5px] font-semibold text-strong';
// Chú giải: ô vuông màu, hoặc vạch (liền: cần gói; đứt: mở rộng khi có).
const LEG = 'flex gap-3.5 flex-wrap text-[12.5px] text-[#4b5563] items-center';
const LEG_I = 'inline-block w-3 h-3 rounded-sm mr-1.25 align-[-1px] border';
const LEG_LN = 'inline-block w-5.5 h-0 mr-1.25 align-[3px] border-0 border-t-2';
// Ma trận đơn vị × gói: dòng, ô thường.
const MR = 'grid grid-cols-[176px_repeat(10,minmax(0,1fr))] items-stretch text-[12.5px]';
const MR_C = 'py-1.75 px-1.25 flex items-center justify-center min-w-0 border-l border-l-[#f1f2f5]';
// Nút trong ô ma trận theo mức; err là ô báo thiếu gói Giao việc.
const CELL_B = 'w-full min-h-10.5 border rounded-[9px] [font-family:inherit] [font-style:inherit] text-[11.5px] cursor-pointer flex flex-col items-center justify-center gap-0 leading-[1.25] p-0.5';
const CELL_FW = { inh: '[font-weight:inherit]', use: 'font-semibold', mgr: 'font-semibold', off: '[font-weight:inherit]' };
const CELL_C = {
  inh: 'border-dashed border-line-strong bg-white text-muted',
  use: 'border-[#c9d5ef] bg-[#e8edf8] text-primary',
  mgr: 'border-[#bfe3d1] bg-[#e3f4ec] text-[#0f6b4e]',
  off: 'border-line-strong bg-bg text-[#9aa1ad]',
  err: 'border-[#fb2c36] bg-error-bg text-error'
};
// Bảng nhỏ (ghép bảng, vai trò): dòng tiêu đề và dòng thường; cột mặc định của bảng ghép.
const TMR_H = 'grid gap-2.5 items-center py-2 px-3 bg-[#fbfbfc] text-muted font-semibold text-[12px]';
const TMR = 'grid gap-2.5 items-center py-2 px-3 border-t border-t-line text-[12.5px]';
const TMR_COLS = 'grid-cols-[minmax(0,1.25fr)_18px_minmax(0,1fr)_84px_minmax(0,1.2fr)]';
// Bước chuyển dữ liệu: thẻ, và số thứ tự tròn (xong: xanh lá, đang làm: xanh đậm).
const STEP_B = 'border rounded-xl bg-white py-2.25 px-3 flex gap-2.5 items-center [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-left cursor-pointer';
const STEP_I = 'w-6 h-6 rounded-full inline-flex items-center justify-center not-italic text-[12px] font-semibold flex-none';
// Mốc trên lịch chuyển: vạch ngang và chấm tròn; mốc đã qua tô đặc.
const TL = "pt-5.5 pr-2.5 relative text-[12.5px] text-[#4b5563] before:content-[''] before:absolute before:top-1.75 before:left-0 before:right-0 before:h-0.5 before:bg-[#d7dce4] after:content-[''] after:absolute after:top-0.5 after:left-0 after:w-3 after:h-3 after:rounded-full after:border-2 after:border-primary";
const TL_B = 'block text-strong text-[13px]';
// Sơ đồ phụ thuộc: ô gói thường, dòng phiên bản dưới tên gói.
const ND_RECT = { fill: '#fff', stroke: '#d7dce4' };
const ND_VER = { fontSize: '10.5', fontWeight: '400', fill: '#6b7280' };
const TABS = [['inside', 'Các gói'], ['assign', 'Giao theo đơn vị'], ['move', 'Chuyển dữ liệu']];
const DEP = (t, opt) => ({ cls: 'text-[11.5px] rounded-full py-0 px-2 border bg-white ' + (opt ? 'border-dashed border-[#c3c8d1] text-[#4b5563]' : 'border-[#c9d5ef] text-primary whitespace-nowrap'), t });
const PACKS = [
  { id: 'giao_viec', name: 'Giao việc', short: 'Giao việc', ic: 'task', ver: '1.0.2', up: '1.1.0', href: '#/GvInterface', desc: 'Giao, đề xuất, điều chỉnh, gia hạn, báo hoàn thành; hồ sơ chờ duyệt.', deps: [DEP('6 gói cần gói này', true)] },
  { id: 'nhac_han', name: 'Nhắc hạn', short: 'Nhắc hạn', ic: 'bell', ver: '1.0.1', req: true, href: '#/GvAutomation', desc: 'Nhắc việc sắp hết thời lượng và quá hạn theo giờ nhắc của đơn vị.', deps: [DEP('Cần Giao việc 1.0'), DEP('Mở rộng: Dự án', true)] },
  { id: 'bao_cao_tuan', name: 'Báo cáo tuần', short: 'Báo cáo tuần', ic: 'report', ver: '1.0.0', req: true, href: '#/GvReportK', desc: 'Báo cáo theo việc, lãnh đạo rà soát, danh sách chưa báo cáo.', deps: [DEP('Cần Giao việc 1.0'), DEP('Mở rộng: Dự án', true)] },
  { id: 'du_an', name: 'Dự án', short: 'Dự án', ic: 'folder', ver: '1.0.0', req: true, href: '#/GvProjects', desc: 'Dự án và việc chi tiết; thêm trường Dự án vào Công việc.', deps: [DEP('Cần Giao việc 1.0')] },
  { id: 'diem_k', name: 'Điểm K tháng', short: 'Điểm K tháng', ic: 'award', ver: '1.0.0', req: true, href: '#/GvEvaluation', desc: 'Mở kỳ, lập hồ sơ K theo tiêu chí, duyệt và đóng kỳ. Chặn vượt trần.', deps: [DEP('Cần Giao việc 1.0')] },
  { id: 'knl', name: 'Khung năng lực và đánh giá KNL', short: 'KNL', ic: 'star', ver: '1.0.0', href: '#/GvEvaluation', desc: 'Danh mục KNL, kỳ và phiếu đánh giá; phân bổ KNL trên công việc.', deps: [DEP('Mở rộng: Giao việc, Dự án', true)] },
  { id: 'hoi_to', name: 'Hồi tố', short: 'Hồi tố', ic: 'back', ver: '1.0.0', up: '1.1.0', req: true, href: '#/GvTaskForm', desc: 'Khai việc đã làm trong quá khứ; lãnh đạo duyệt rồi mới thành việc hoàn thành.', deps: [DEP('Cần Giao việc 1.0'), DEP('Bản 1.1.0 cần Giao việc 1.1.0', true)] },
  { id: 'tai_lieu', name: 'Kho tài liệu', short: 'Kho tài liệu', ic: 'file', ver: '1.1.0', href: '#/GvDocuments', desc: 'Thư mục, tài liệu gắn với công việc và dự án, kỳ rà soát.', deps: [DEP('Mở rộng: Giao việc, Dự án', true)] },
  { id: 'bao_cao_tong_hop', name: 'Báo cáo tổng hợp', short: 'Báo cáo tổng hợp', ic: 'chart', ver: '1.0.0', req: true, href: '#/GvReports', desc: 'Danh mục báo cáo, kết quả công việc, tổng hợp đơn vị cho Giám đốc.', deps: [DEP('Cần Giao việc 1.0'), DEP('Mở rộng: Dự án, Điểm K, KNL, Báo cáo tuần', true)] },
  { id: 'muc_do_dung_ai', name: 'Mức độ dùng AI', short: 'Mức độ dùng AI', ic: 'spark', ver: '1.0.0', href: '#/GvAI', desc: 'Đồng bộ phiên dùng AI từ nguồn chỉ đọc, gắn phiên với công việc.', deps: [DEP('Mở rộng: Giao việc', true)] }
];
const UNITS = [
  { id: 'co', unit: 'Công ty Demo', depth: 0, v: ['use', 'use', 'use', 'use', 'use', 'off', 'off', 'use', 'use', 'off'] },
  { id: 'bgd', unit: 'Ban Giám đốc', parent: 'co', depth: 1, v: ['inh', 'inh', 'off', 'mgr', 'inh', 'inh', 'inh', 'inh', 'mgr', 'inh'] },
  { id: 'th', unit: 'Phòng Tổng hợp', parent: 'co', depth: 1, v: ['mgr', 'mgr', 'mgr', 'mgr', 'mgr', 'mgr', 'use', 'inh', 'inh', 'use'] },
  { id: 'vt', unit: 'Tổ Văn thư – Lưu trữ', parent: 'th', depth: 2, v: ['inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh'] },
  { id: 'lt', unit: 'Tổ Lễ tân', parent: 'th', depth: 2, v: ['inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'off'] },
  { id: 'kto', unit: 'Phòng Kế toán', parent: 'co', depth: 1, v: ['inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'off', 'inh', 'inh'] },
  { id: 'ky', unit: 'Phòng Kỹ thuật', parent: 'co', depth: 1, v: ['inh', 'inh', 'inh', 'mgr', 'inh', 'use', 'inh', 'inh', 'inh', 'use'] },
  { id: 'kd', unit: 'Phòng Kinh doanh', parent: 'co', depth: 1, v: ['off', 'inh', 'use', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh'] }
];
const UNIT_BY = {};
UNITS.forEach((u) => { UNIT_BY[u.id] = u; });
const TOTAL_UNITS = 38;
const HIDDEN_UNITS = TOTAL_UNITS - UNITS.length;
const LBL = { inh: 'Kế thừa', use: 'Sử dụng', mgr: 'Quản lý', off: 'Ẩn' };
const PEOPLE = [
  { av: 'NA', name: 'Nguyễn Văn An', role: 'Lãnh đạo', chip: 'chip chip-info', can: 'Giao việc, duyệt 8 loại hồ sơ của phòng, rà soát báo cáo tuần, duyệt K' },
  { av: 'VL', name: 'Vũ Thị Lan', role: 'Lãnh đạo', chip: 'chip chip-info', can: 'Như trên khi được Trưởng phòng ủy quyền duyệt' },
  { av: 'PH', name: 'Phạm Thu Hà', role: 'Chuyên viên', chip: 'chip chip-plain', can: 'Đề xuất, báo cáo tuần, xin gia hạn, báo hoàn thành, lập hồ sơ K' },
  { av: 'ĐL', name: 'Đỗ Văn Long', role: 'Chuyên viên', chip: 'chip chip-plain', can: 'Như trên' },
  { av: 'LT', name: 'Lê Minh Tâm', role: 'Chuyên viên', chip: 'chip chip-plain', can: 'Như trên' },
  { av: 'TB', name: 'Trần Quốc Bảo', role: 'Giám đốc', chip: 'chip chip-ok', can: 'Theo dõi dự án và tổng hợp mọi phòng, không duyệt thay phòng, không giao việc' }
];
const STEPS = [['Kết nối nguồn', 'PostgreSQL, chỉ đọc'], ['Ghép bảng', '70 bảng → 8 bảng + hồ sơ'], ['Chạy thử', 'Trên bản sao, xem lệch'], ['Nhập và đồng bộ', 'Đến ngày chuyển 31/12']];
const TMAP = [
  { src: 'Công việc, Thành viên', k: '2 bảng', dst: 'Công việc', n: '1.284', note: 'Chủ trì, Phối hợp lấy từ Thành viên' },
  { src: 'Loại việc, Trường mở rộng, Giá trị trường', k: '3 bảng', dst: 'Loại việc + trường bổ sung', n: '12', note: '31 trường bổ sung thành trường của bảng' },
  { src: 'Phòng ban, Cấu hình cảnh báo', k: '2 bảng', dst: 'Cài đặt gói theo đơn vị', n: '9', note: 'Ngưỡng cảnh báo, giờ nhắc theo cây đơn vị có sẵn' },
  { src: 'Dự án', k: '1 bảng', dst: 'Dự án', n: '23', note: '' },
  { src: 'Công việc chi tiết', k: '1 bảng', dst: 'Việc chi tiết', n: '412', note: 'Giữ cấu trúc cha con' },
  { src: 'Báo cáo tuần, Phiên bản báo cáo', k: '2 bảng', dst: 'Báo cáo tuần', n: '3.906', note: 'Các phiên bản trước vào lịch sử dòng' },
  { src: 'Tiêu chí K', k: '1 bảng', dst: 'Tiêu chí K', n: '33', note: 'K01–K33' },
  { src: 'Điểm K tháng', k: '1 bảng', dst: 'Kỳ K', n: '14', note: 'Kỳ đã đóng giữ điểm duyệt' },
  { src: 'Đề xuất K, Mục đề xuất', k: '2 bảng', dst: 'Hồ sơ K', n: '2.140', note: 'Giữ 3 chữ số thập phân' },
  { src: 'Yêu cầu đề xuất, điều chỉnh, hoàn thành, gia hạn, hồi tố', k: '6 bảng', dst: 'Hồ sơ (6 loại)', n: '517', note: '503 đã đóng; 14 đang chờ giữ người gửi, người duyệt, lịch sử' },
  { src: 'Người dùng, Phòng ban của người, Vai trò', k: '3 bảng', dst: 'Tài khoản + vai trò của gói', n: '66', note: '64 khớp email tài khoản có sẵn, 2 chưa khớp', warn: true },
  { src: 'Tệp, tệp gắn công việc và hồ sơ', k: '', dst: 'Trường Tệp', n: '2.317', note: '1,9 GB, chép sang kho tệp' },
  { src: 'Thông báo, Nhật ký, Phiên đăng nhập', k: '3 bảng', dst: 'Không chuyển', n: '', note: 'Xuất ra tệp lưu trữ' }
];
const VMAP = [['DRAFT', 'Nháp', '#eef0f3', '#4b5563'], ['PENDING_APPROVAL', 'Chờ duyệt', '#e8edf8', '#1746a2'], ['IN_PROGRESS', 'Đang thực hiện', '#e8edf8', '#1746a2'], ['PENDING_COMPLETION', 'Chờ duyệt hoàn thành', '#fdf1dc', '#8a5300'], ['COMPLETED', 'Hoàn thành', '#e3f4ec', '#0f6b4e'], ['CANCELLED', 'Đã hủy', '#eef0f3', '#9aa1ad']];
const OK = 'M5 12l5 5 9-10', WARN = 'M12 7v6M12 17h.01';
const CHECKS = [
  { cls: 'chk chk-ok', d: OK, t: '1.284 / 1.284 công việc hợp lệ', s: 'Đủ Chủ trì, Hạn, Đơn vị' },
  { cls: 'chk chk-ok', d: OK, t: 'Tình trạng thời hạn khớp 1.281 / 1.284', s: '3 lệch vì ngưỡng cảnh báo của công ty đổi ngày 01/12; nguồn tính việc cũ theo ngưỡng trước đó' },
  { cls: 'chk chk-bad', d: WARN, t: '2 người chưa khớp email', s: 'Ghép tay trước ngày nhập, nếu không hồ sơ của họ mang tên "Người dùng chưa ghép"' },
  { cls: 'chk chk-bad', d: WARN, t: '7 công việc có Hạn trước Bắt đầu', s: 'Nhập nguyên trạng; % thời gian còn lại tính bằng 0' },
  { cls: 'chk chk-ok', d: OK, t: '14 hồ sơ đang chờ nhập được', s: 'Đủ người gửi, người duyệt; mỗi việc tối đa 1 hồ sơ gia hạn đang chờ' }
];

const initMx = () => { const mx = {}; UNITS.forEach((u) => { mx[u.id] = u.v.slice(); }); return mx; };

function useGvPack() {
  const [state, setState] = useMergeState(() => ({ tab: 'inside', mx: initMx(), step: 2, tested: true }));
  function eff(uid, i, mx) {
  
  const v = mx[uid][i];
  if (v !== 'inh') return v;
  const par = UNIT_BY[uid].parent;
  return par ? eff(par, i, mx) : v;
  }
  
  const s = state;
  const mx = s.mx;
  const tabs = TABS.map(([k, label]) => ({ label, on: s.tab === k ? 'true' : 'false', cls: s.tab === k ? 'on' : '', pick: () => setState({ tab: k }) }));
  const gvOff = (uid) => eff(uid, 0, mx) === 'off';
  const usable = (uid, i) => { const e = eff(uid, i, mx); return (e === 'use' || e === 'mgr') && !(PACKS[i].req && gvOff(uid)); };
  const countUnits = (i) => (usable('co', i) ? HIDDEN_UNITS : 0) + UNITS.filter((u) => usable(u.id, i)).length;
  const mods = PACKS.map((m, i) => {
    const st = m.up ? ['Có bản ' + m.up, 'chip chip-warn'] : ['Đã cài', 'chip chip-ok'];
    return { ...m, d: PI[m.ic], cls: 'border border-line-strong rounded-[14px] bg-white p-3 flex flex-col gap-1.75', state: st[0], chip: st[1], use: countUnits(i) + '/' + TOTAL_UNITS + ' đơn vị' };
  });
  const gvUnits = (gvOff('co') ? 0 : HIDDEN_UNITS) + UNITS.filter((u) => !gvOff(u.id)).length;
  const order = ['inh', 'use', 'mgr', 'off'];
  const errs = [];
  const mxRows = UNITS.map((u) => {
    const off = gvOff(u.id);
    return {
      unit: u.unit,
      pad: 12 + u.depth * 14,
      cls: MR + ' border-t border-t-line' + (u.id === 'th' ? ' bg-[#f7f9fd]' : ''),
      cells: PACKS.map((pk, i) => {
        const v = mx[u.id][i];
        const e = eff(u.id, i, mx);
        const blocked = pk.req && off && (e === 'use' || e === 'mgr');
        const err = blocked && v !== 'inh';
        if (err) errs.push(u.unit + ': ' + pk.short);
        return {
          cls: CELL_B + ' ' + CELL_FW[v] + ' ' + CELL_C[err ? 'err' : v],
          subCls: 'text-[10.5px] ' + (err ? 'text-error' : 'text-[#9aa1ad]'),
          label: LBL[v],
          sub: err ? 'Cần Giao việc' : (v === 'inh' ? (blocked ? 'Ẩn' : LBL[e]) : ''),
          tip: err ? 'Cần gói Giao việc cho đơn vị này' : (blocked ? 'Giao việc đang Ẩn ở đơn vị này' : u.unit + ' · ' + pk.short),
          cycle: () => {
            const seq = u.id === 'co' ? ['use', 'mgr', 'off'] : order;
            const nx = seq[(seq.indexOf(v) + 1) % seq.length];
            const copy = {};
            Object.keys(mx).forEach((k) => { copy[k] = mx[k].slice(); });
            copy[u.id][i] = nx;
            setState({ mx: copy });
          }
        };
      })
    };
  });
  const depWarn = errs.length ? errs.join('; ') + ' cần gói Giao việc cho đơn vị này. Đổi ô Giao việc của đơn vị đó sang Sử dụng, hoặc đổi ô báo lỗi về Kế thừa hay Ẩn.' : '';
  const steps = STEPS.map(([t, d], i) => ({ n: i < s.step ? '✓' : String(i + 1), t, d, cls: STEP_B + (i === s.step ? ' border-primary [box-shadow:0_0_0_3px_#e8edf8]' : ' border-line-strong'),
    icls: STEP_I + (i < s.step ? ' bg-[#e3f4ec] text-[#0f6b4e]' : i === s.step ? ' bg-primary text-white' : ' bg-[#eef0f3] text-[#4b5563]'), pick: () => setState({ step: i }) }));
  const tmap = TMAP.map((r) => ({ ...r, ncls: r.warn ? 'warn-text' : 'muted' }));
  const vmap = VMAP.map(([a, b, bg, fg]) => ({ a, b, bg, fg }));
  return {
    nav: NAV,
    goAssign: () => setState({ tab: 'assign' }),
    instN: PACKS.length,
    stats: [{ n: PACKS.length + '/10', t: 'gói đã cài', cls: 'text-strong' }, { n: String(PACKS.filter((m) => m.up).length), t: 'gói có bản cập nhật', cls: 'text-strong' }, { n: gvUnits + '/' + TOTAL_UNITS, t: 'đơn vị dùng Giao việc', cls: 'text-strong' }, { n: String(PACKS.filter((m) => m.req).length), t: 'gói cần Giao việc', cls: 'text-strong' }, { n: String(errs.length), t: 'lỗi khi giao gói', cls: errs.length ? 'text-error' : 'text-strong' }],
    tabs,
    isInside: s.tab === 'inside', isAssign: s.tab === 'assign', isMove: s.tab === 'move',
    mods,
    mxHead: PACKS.map((m) => ({ name: m.short, sub: m.req ? 'Cần Giao việc' : (m.id === 'giao_viec' ? 'Gói chính' : 'Tùy chọn') })),
    mxNote: HIDDEN_UNITS + ' đơn vị khác kế thừa đơn vị cha.',
    mxRows, depWarn, hasDep: !!depWarn, canSave: !depWarn,
    saveNote: depWarn ? 'Sửa ô báo lỗi rồi lưu.' : 'Thay đổi áp dụng khi lưu.',
    resetMx: () => setState({ mx: initMx() }),
    people: PEOPLE,
    steps, tmap, vmap,
    tested: s.tested, notTested: !s.tested, checks: CHECKS,
    testBtn: s.tested ? 'Chạy lại' : 'Chạy thử',
    runTest: () => setState({ tested: true, step: Math.max(s.step, 3) })
  };
}

export default function GvPack() {
  const { nav, instN, goAssign, stats, tabs, isInside, mods, isAssign, mxNote, mxHead, mxRows, hasDep, depWarn, saveNote, resetMx, canSave, people, isMove, steps, tmap, vmap, runTest, testBtn, tested, checks, notTested } = useGvPack();
  return (
    <Shell nav={nav} who={{ av: "TQ", name: "Trần Minh Quân", sub: "Quản trị hệ thống · Phòng CNTT" }} badge="chip">
      <main className="content">
        <div className="page gap-3.5">
          <header className="page-head">
            <div>
              <p className="eyebrow">Quản trị › Kho tính năng › Bộ Giao việc</p>
              <h1 className="flex gap-2.5 items-center">Bộ Giao việc <span className="chip chip-ok text-[12px]">{instN}/10 gói đã cài</span></h1>
              <p className="sub">Giao việc, báo cáo tuần, dự án, Điểm K tháng và nhắc hạn. Mỗi gói giao cho đơn vị và cập nhật riêng.</p>
            </div>
            <span className="grow" />
            {" "}
            <button className="btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 15V4M7 9l5-5 5 5M5 20h14" />
              </svg>
              Xuất bộ gói
            </button>
            {" "}
            <button className="btn primary" type="button" onClick={goAssign}>Giao cho đơn vị</button>
          </header>
          <div className="grid grid-cols-5 gap-2.5">
            {(stats || []).map((s, i_s) => (
              <div key={i_s} className="border border-line rounded-xl bg-white py-2.5 px-3 flex flex-col gap-0.5"><b className={`text-[20px] font-bold tabular-nums ${s.cls}`}>{s.n}</b><small className="text-[12px] text-muted">{s.t}</small></div>
            ))}
          </div>
          <div className="tabs" role="tablist" aria-label="Phần của bộ gói">
            {(tabs || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
            ))}
          </div>
          {isInside ? (
            <>
              <div className="items-stretch grid grid-cols-[minmax(0,1fr)_330px] gap-3.5">
                <div className={BOX + ' justify-center'}>
                  <div className="row-between">
                    <h3 className={H3}>Phụ thuộc giữa các gói</h3>
                    <div className={LEG}><span><i className={LEG_LN + ' border-t-primary'} />Cần gói</span><span><i className={LEG_LN + ' border-dashed border-t-[#9aa1ad]'} />Mở rộng khi có</span></div>
                  </div>
                  <svg className="w-full h-auto block" viewBox="0 0 760 280" role="img" aria-label="Sơ đồ phụ thuộc của 10 gói">
                    <defs>
                      <marker id="gp-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                        <path d="M0 0 10 5 0 10z" fill="#1746a2" />
                      </marker>
                      <marker id="gp-arr-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                        <path d="M0 0 10 5 0 10z" fill="#9aa1ad" />
                      </marker>
                    </defs>
                    <g fill="none" strokeWidth="1.4">
                      <line x1="130" y1="70" x2="190" y2="140" stroke="#1746a2" markerEnd="url(#gp-arr)" />
                      <line x1="130" y1="160" x2="190" y2="160" stroke="#1746a2" markerEnd="url(#gp-arr)" />
                      <line x1="130" y1="250" x2="190" y2="180" stroke="#9aa1ad" strokeDasharray="5 4" markerEnd="url(#gp-arr-o)" />
                      <line x1="410" y1="24" x2="330" y2="130" stroke="#1746a2" markerEnd="url(#gp-arr)" />
                      <line x1="410" y1="70" x2="330" y2="140" stroke="#1746a2" markerEnd="url(#gp-arr)" />
                      <line x1="410" y1="116" x2="330" y2="150" stroke="#1746a2" markerEnd="url(#gp-arr)" />
                      <line x1="620" y1="160" x2="330" y2="160" stroke="#1746a2" markerEnd="url(#gp-arr)" />
                      <line x1="410" y1="204" x2="330" y2="170" stroke="#9aa1ad" strokeDasharray="5 4" markerEnd="url(#gp-arr-o)" />
                      <line x1="410" y1="250" x2="330" y2="180" stroke="#9aa1ad" strokeDasharray="5 4" markerEnd="url(#gp-arr-o)" />
                      <line x1="530" y1="24" x2="620" y2="138" stroke="#9aa1ad" strokeDasharray="5 4" markerEnd="url(#gp-arr-o)" />
                      <line x1="530" y1="70" x2="620" y2="146" stroke="#9aa1ad" strokeDasharray="5 4" markerEnd="url(#gp-arr-o)" />
                      <line x1="530" y1="116" x2="620" y2="154" stroke="#9aa1ad" strokeDasharray="5 4" markerEnd="url(#gp-arr-o)" />
                      <line x1="530" y1="204" x2="620" y2="168" stroke="#9aa1ad" strokeDasharray="5 4" markerEnd="url(#gp-arr-o)" />
                      <line x1="530" y1="250" x2="620" y2="176" stroke="#9aa1ad" strokeDasharray="5 4" markerEnd="url(#gp-arr-o)" />
                    </g>
                    <g fontSize="12" fontWeight="600" fill="#141820" textAnchor="middle">
                      <rect x="10" y="52" width="120" height="36" rx="10" {...ND_RECT} />
                      <text x="70" y="67">Điểm K tháng</text>
                      <text {...ND_VER} x="70" y="81">v1.0.0</text>
                      <rect x="10" y="142" width="120" height="36" rx="10" {...ND_RECT} />
                      <text x="70" y="157">Hồi tố</text>
                      <text {...ND_VER} x="70" y="171">v1.0.0 · có bản 1.1.0</text>
                      <rect x="10" y="232" width="120" height="36" rx="10" {...ND_RECT} />
                      <text x="70" y="247">Mức độ dùng AI</text>
                      <text {...ND_VER} x="70" y="261">v1.0.0</text>
                      <rect x="190" y="120" width="140" height="80" rx="14" fill="#e8edf8" stroke="#1746a2" strokeWidth="1.4" />
                      <text fontSize="14" x="260" y="152">Giao việc</text>
                      <text {...ND_VER} x="260" y="169">v1.0.2 · gói chính</text>
                      <text fontSize="10.5" fontWeight="500" fill="#8a5300" x="260" y="185">Có bản 1.1.0</text>
                      <rect x="410" y="6" width="120" height="36" rx="10" {...ND_RECT} />
                      <text x="470" y="21">Báo cáo tổng hợp</text>
                      <text {...ND_VER} x="470" y="35">v1.0.0</text>
                      <rect x="410" y="52" width="120" height="36" rx="10" {...ND_RECT} />
                      <text x="470" y="67">Nhắc hạn</text>
                      <text {...ND_VER} x="470" y="81">v1.0.1</text>
                      <rect x="410" y="98" width="120" height="36" rx="10" {...ND_RECT} />
                      <text x="470" y="113">Báo cáo tuần</text>
                      <text {...ND_VER} x="470" y="127">v1.0.0</text>
                      <rect x="410" y="186" width="120" height="36" rx="10" {...ND_RECT} />
                      <text x="470" y="201">Khung năng lực</text>
                      <text {...ND_VER} x="470" y="215">v1.0.0</text>
                      <rect x="410" y="232" width="120" height="36" rx="10" {...ND_RECT} />
                      <text x="470" y="247">Kho tài liệu</text>
                      <text {...ND_VER} x="470" y="261">v1.1.0</text>
                      <rect x="620" y="130" width="120" height="60" rx="12" fill="#fff" stroke="#1746a2" />
                      <text fontSize="14" x="680" y="157">Dự án</text>
                      <text {...ND_VER} x="680" y="174">v1.0.0</text>
                    </g>
                  </svg>
                </div>
                <div className={BOX}>
                  <h3 className={H3}>Thông tin bộ gói</h3>
                  <dl className="kv plain text-[13px] [&>div]:grid-cols-[104px_minmax(0,1fr)] [&>div]:gap-2">
                    <div><dt>Phiên bản</dt><dd>1.0 · cài ngày 20/11/2026</dd></div>
                    <div><dt>Gói chính</dt><dd>Giao việc 1.0.2 · có bản 1.1.0</dd></div>
                    <div><dt>Đã cài</dt><dd>10/10 gói</dd></div>
                    <div><dt>Vai trò của gói</dt><dd>Lãnh đạo · Chuyên viên · Giám đốc</dd></div>
                    <div><dt>Dùng chung</dt><dd>Tài khoản, cây đơn vị, phân quyền, thông báo</dd></div>
                  </dl>
                  <div className="callout warn">
                    <svg className="flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 3 2 20h20zM12 10v4M12 17h.01" />
                    </svg>
                    <span>Hồi tố 1.1.0 cần Giao việc 1.1.0: cập nhật kèm Giao việc 1.0.2 → 1.1.0.</span>
                  </div>
                  <a className="btn sm self-start" href="#/PackManage">Mở Quản lý gói</a>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-2.5">
                {(mods || []).map((m, i_m) => (
                  <div key={i_m} className={m.cls}>
                    <div className="flex gap-2 items-center">
                      <span className="w-7 h-7 rounded-lg bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={m.d} />
                        </svg>
                      </span>
                      <span className="grow" />
                      <span className={m.chip}>{m.state}</span>
                    </div>
                    <div><a className="block font-semibold text-[14px] text-strong no-underline leading-[1.3] hover:text-primary hover:underline" href={m.href}>{m.name}</a><small className="block text-[11.5px] text-muted mt-px">v{m.ver} · {m.use}</small></div>
                    <div className="text-[12.5px] text-[#4b5563] leading-[1.45]">{m.desc}</div>
                    <div className="flex flex-wrap gap-1">
                      {(m.deps || []).map((d, i_d) => (
                        <span key={i_d} className={d.cls}>{d.t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : null}
          {isAssign ? (
            <>
              <div className="row-between">
                <div>
                  <b className="text-[14.5px] text-strong">Giao gói theo đơn vị</b>
                  <div className="small muted">
                    Bấm ô để đổi mức. Quản lý: đơn vị tự chỉnh biểu mẫu, tuyến duyệt và cài đặt gói (ngưỡng cảnh báo, giờ nhắc, hạn nộp báo cáo tuần). {mxNote}
                  </div>
                </div>
                <div className={LEG}>
                  <span><i className={LEG_I + ' border-line-strong border-dashed'} />Kế thừa</span>
                  <span><i className={LEG_I + ' border-line-strong bg-[#e8edf8]'} />Sử dụng</span>
                  <span><i className={LEG_I + ' border-line-strong bg-[#e3f4ec]'} />Quản lý</span>
                  <span><i className={LEG_I + ' border-line-strong bg-bg'} />Ẩn</span>
                  <span><i className={LEG_I + ' bg-error-bg border-[#fb2c36]'} />Thiếu gói cần có</span>
                </div>
              </div>
              <div className="border border-line rounded-[14px] bg-white overflow-hidden" role="grid" aria-label="Ma trận đơn vị và gói">
                <div className={MR + ' bg-[#fbfbfc]'}>
                  <div className="flex items-center min-w-0 py-2 px-1 gap-px text-[11.5px] text-muted font-semibold text-center leading-[1.25]">Đơn vị</div>
                  {(mxHead || []).map((h, i_h) => (
                    <div key={i_h} className="flex flex-col items-center justify-center min-w-0 border-l border-l-[#f1f2f5] gap-px text-[11.5px] text-[#4b5563] text-center leading-[1.25] py-2 px-1"><b className="font-semibold text-strong">{h.name}</b><small className="text-[10.5px] text-[#9aa1ad]">{h.sub}</small></div>
                  ))}
                </div>
                {(mxRows || []).map((r, i_r) => (
                  <div key={i_r} className={r.cls}>
                    <div className="py-1.75 pr-1.25 flex items-center min-w-0 font-medium text-strong" style={{ paddingLeft: `${r.pad}px` }}>{r.unit}</div>
                    {(r.cells || []).map((c, i_c) => (
                      <div key={i_c} className={MR_C}><button className={c.cls} type="button" onClick={c.cycle} title={c.tip}>{c.label}<small className={c.subCls}>{c.sub}</small></button></div>
                    ))}
                  </div>
                ))}
              </div>
              {hasDep ? (
                <div className="banner err" role="alert">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3 2 20h20zM12 10v4M12 17h.01" />
                  </svg>
                  <span>{depWarn}</span>
                </div>
              ) : null}
              <div className="row-between">
                <small className="muted">{saveNote}</small>
                <div className="flex gap-2">
                  <button className="btn sm" type="button" onClick={resetMx}>Hủy thay đổi</button>
                  {canSave ? (
                    <button className="btn sm primary" type="button">Lưu thay đổi</button>
                  ) : null}
                  {hasDep ? (
                    <button className="btn sm primary" type="button" disabled title="Còn ô báo lỗi trong ma trận">Lưu thay đổi</button>
                  ) : null}
                </div>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_330px] gap-3.5 items-start">
                <div className={BOX}>
                  <h3 className={H3}>Vai trò nghiệp vụ ở Phòng Tổng hợp</h3>
                  <div className="border border-line rounded-xl overflow-hidden">
                    <div className={TMR_H + ' grid-cols-[minmax(0,1fr)_130px_minmax(0,1.4fr)]'}>
                      <span>Người</span>
                      <span>Vai trò của gói</span>
                      <span>Được làm</span>
                    </div>
                    {(people || []).map((p, i_p) => (
                      <div key={i_p} className={TMR + ' grid-cols-[minmax(0,1fr)_130px_minmax(0,1.4fr)]'}>
                        <span className="flex gap-2 items-center"><span className="avatar w-6.5 h-6.5 text-[11px]">{p.av}</span>{p.name}</span>
                        <span><span className={p.chip}>{p.role}</span></span>
                        <span className="muted">{p.can}</span>
                      </div>
                    ))}
                  </div>
                  <span className="small muted">Người mới vào phòng nhận vai trò Chuyên viên theo mặc định.</span>
                </div>
                <div className={BOX}>
                  <div className="row-between"><h3 className={H3}>Cài đặt gói theo đơn vị · Phòng Tổng hợp</h3></div>
                  <ul className="list-none m-0 p-0 text-[12.5px] leading-[1.5] flex flex-col gap-1.5">
                    <li>
                      <b className="text-strong font-semibold">Ngưỡng cảnh báo</b>
                      {" "}
                      <span className="text-[11px] text-muted bg-bg rounded-md py-0 px-1.5 ml-1">Giao việc</span>
                      <br />
                      <span className="text-[#4b5563]">25%: còn 25% thời gian thì báo Sắp hết thời lượng · kế thừa Công ty Demo</span>
                    </li>
                    <li>
                      <b className="text-strong font-semibold">Giờ nhắc hạn</b>
                      {" "}
                      <span className="text-[11px] text-muted bg-bg rounded-md py-0 px-1.5 ml-1">Nhắc hạn</span>
                      <br />
                      <span className="text-[#4b5563]">07:00 · kế thừa Công ty Demo. Phòng Kỹ thuật đặt riêng 07:30</span>
                    </li>
                    <li>
                      <b className="text-strong font-semibold">Kênh nhắc</b>
                      {" "}
                      <span className="text-[11px] text-muted bg-bg rounded-md py-0 px-1.5 ml-1">Nhắc hạn</span>
                      <br />
                      <span className="text-[#4b5563]">Trong ứng dụng và Zalo qua <span className="text-[#4b5563] font-mono">zalo_gateway</span> · kế thừa Công ty Demo</span>
                    </li>
                    <li>
                      <b className="text-strong font-semibold">Hạn nộp báo cáo tuần</b>
                      {" "}
                      <span className="text-[11px] text-muted bg-bg rounded-md py-0 px-1.5 ml-1">Báo cáo tuần</span>
                      <br />
                      <span className="text-[#4b5563]">17:00 thứ Sáu, nhắc lúc 15:00 · kế thừa Công ty Demo</span>
                    </li>
                  </ul>
                  <a className="btn sm self-start" href="#/PackManage">Mở Quản lý gói</a>
                </div>
              </div>
            </>
          ) : null}
          {isMove ? (
            <>
              <div className="grid grid-cols-4 gap-2">
                {(steps || []).map((s, i_s) => (
                  <button key={i_s} className={s.cls} type="button" onClick={s.pick}><i className={s.icls}>{s.n}</i><span><b className="block text-[13px] text-strong">{s.t}</b><small className="block text-[11.5px] text-muted">{s.d}</small></span></button>
                ))}
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_330px] gap-3.5 items-start">
                <div className={BOX}>
                  <div className="row-between"><h3 className={H3}>Ghép bảng nguồn với bảng của gói</h3><span className="small muted">Số dòng đọc lúc 04/12/2026 09:12</span></div>
                  <div className="border border-line rounded-xl overflow-hidden">
                    <div className={TMR_H + ' ' + TMR_COLS}><span>Bảng nguồn</span><span /><span>Bảng của gói</span><span className="text-right tabular-nums text-strong">Số dòng</span><span>Xử lý</span></div>
                    {(tmap || []).map((r, i_r) => (
                      <div key={i_r} className={TMR + ' ' + TMR_COLS}>
                        <span className="flex flex-col gap-px min-w-0"><span className="truncate text-strong" title={r.src}>{r.src}</span><small className="text-[11.5px] text-muted">{r.k}</small></span>
                        <span className="text-[#9aa1ad]">→</span>
                        <span className="text-strong">{r.dst}</span>
                        <span className="text-right tabular-nums text-strong">{r.n}</span>
                        <span className={r.ncls}>{r.note}</span>
                      </div>
                    ))}
                  </div>
                  <b className="text-[13px] text-strong">Ghép giá trị Trạng thái (nguồn → trường Chọn một)</b>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(vmap || []).map((v, i_v) => (
                      <span key={i_v} className="flex justify-between gap-1.5 border border-line rounded-lg py-1.25 px-2 text-[12px] bg-white"><code className="font-mono text-[11px] text-muted">{v.a}</code><span className="inline-flex items-center py-px px-2 border border-line rounded-full text-[11.5px] font-medium whitespace-nowrap" style={{ background: `${v.bg}`, color: `${v.fg}` }}>{v.b}</span></span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <div className={BOX}>
                    <h3 className={H3}>Kết nối nguồn</h3>
                    <dl className="kv plain text-[13px] [&>div]:grid-cols-[104px_minmax(0,1fr)] [&>div]:gap-2">
                      <div><dt>Loại</dt><dd>PostgreSQL 16</dd></div>
                      <div><dt>Máy chủ đã khai</dt><dd><span className="text-[12.5px] font-mono">giaoviec_csdl</span></dd></div>
                      <div><dt>Đăng nhập</dt><dd>Đã lưu bí mật <span className="chip chip-plain">chỉ đọc</span></dd></div>
                    </dl>
                    <ul className="chk-list compact">
                      <li className="chk chk-ok">
                        <span className="chk-icon">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M5 12l5 5 9-10" />
                          </svg>
                        </span>
                        <span><b>Kết nối được, đọc 70 bảng</b><small className="muted">Nguồn chỉ đọc, không ghi gì vào CSDL nguồn</small></span>
                      </li>
                    </ul>
                  </div>
                  <div className={BOX}>
                    <div className="row-between"><h3 className={H3}>Chạy thử</h3><button className="btn sm" type="button" onClick={runTest}>{testBtn}</button></div>
                    {tested ? (
                      <ul className="chk-list compact">
                        {(checks || []).map((c, i_c) => (
                          <li key={i_c} className={c.cls}>
                            <span className="chk-icon">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d={c.d} />
                              </svg>
                            </span>
                            <span><b>{c.t}</b><small className="muted">{c.s}</small></span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {notTested ? (
                      <span className="small muted">Chạy trên bản sao, không ảnh hưởng dữ liệu của gói.</span>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className={BOX}>
                <h3 className={H3}>Lịch chuyển: nhập một lần, đồng bộ một chiều đến ngày chuyển</h3>
                <div className="grid grid-cols-4 gap-0 relative mt-1">
                  <div className={TL + ' after:bg-primary'}><b className={TL_B}>04/12 · Chạy thử</b>Trên bản sao, xem lệch</div>
                  <div className={TL + ' after:bg-white'}>
                    <b className={TL_B}>05/12 22:00 · Nhập một lần</b>
                    70 bảng nguồn vào 8 bảng của gói; hồ sơ đã xử lý thành hồ sơ đã đóng, hồ sơ đang chờ vẫn chờ duyệt, giữ người gửi, người duyệt và lịch sử
                  </div>
                  <div className={TL + ' after:bg-white'}><b className={TL_B}>06/12 → 30/12 · Đồng bộ 15 phút/lần</b>Người dùng vẫn làm trên hệ thống nguồn; bảng của gói ở chế độ chỉ đọc</div>
                  <div className={TL + ' after:bg-white'}>
                    <b className={TL_B}>31/12 · Ngày chuyển</b>
                    Khóa ghi hệ thống nguồn, đồng bộ lần cuối, đối soát số liệu Tổng quan (46 / 31 / 11 / 3 / 2) và số hồ sơ đang chờ, rồi mở ghi trên MiraiKobo và bật gói cho từng đơn vị
                  </div>
                </div>
              </div>
            </>
          ) : null}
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
