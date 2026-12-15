import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, Stepper, Tip, HelpTip, Icon, IC } from "../shared/ui.jsx";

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
// Khối trắng có viền; dòng đầu khối (tiêu đề + thao tác) cho khối chứa bảng.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PANEL_H = 'flex items-center gap-3 flex-wrap px-4 py-3 border-b border-line';
const H2 = 'm-0 text-sm font-semibold text-strong';
// Chú giải: ô vuông theo mức, hoặc vạch (liền: cần gói; đứt: mở rộng khi có).
const LEG = 'flex gap-3 flex-wrap text-xs text-subtle items-center';
const LEG_I = 'inline-block w-3 h-3 rounded-sm mr-1.5 align-[-1px] border';
const LEG_LN = 'inline-block w-5 h-0 mr-1.5 align-[3px] border-0 border-t-2';
// Ô ma trận theo mức; err là ô báo thiếu gói Giao việc.
const CELL_B = 'w-full min-h-9 border rounded-md [font-family:inherit] text-xs cursor-pointer flex flex-col items-center justify-center leading-[1.25] px-0.5 py-0.5';
const CELL_C = {
  inh: 'border-dashed border-line bg-white text-muted hover:border-line-strong',
  use: 'border-primary-200 bg-primary-50 text-primary',
  mgr: 'border-primary bg-primary-100 text-primary font-semibold',
  off: 'border-line bg-sunken text-muted',
  err: 'border-error bg-error-bg text-error font-semibold'
};
const TABS = [['inside', 'Các gói'], ['assign', 'Giao theo đơn vị'], ['move', 'Chuyển dữ liệu']];
const DEP = (t, opt) => ({ cls: 'chip ' + (opt ? 'chip-plain' : 'chip-info'), t });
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
  { av: 'TB', name: 'Trần Quốc Bảo', role: 'Giám đốc', chip: 'chip chip-info', can: 'Theo dõi dự án và tổng hợp mọi phòng, không duyệt thay phòng, không giao việc' }
];
const SETTINGS = [
  { k: 'Ngưỡng cảnh báo', pack: 'Giao việc', v: <>25%: còn 25% thời gian thì báo Sắp hết thời lượng · kế thừa Công ty Demo</> },
  { k: 'Giờ nhắc hạn', pack: 'Nhắc hạn', v: <>07:00 · kế thừa Công ty Demo. Phòng Kỹ thuật đặt riêng 07:30</> },
  { k: 'Kênh nhắc', pack: 'Nhắc hạn', v: <>Trong ứng dụng và Zalo qua <span className="font-mono text-xs">zalo_gateway</span> · kế thừa Công ty Demo</> },
  { k: 'Hạn nộp báo cáo tuần', pack: 'Báo cáo tuần', v: <>17:00 thứ Sáu, nhắc lúc 15:00 · kế thừa Công ty Demo</> }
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
// Giá trị Trạng thái của nguồn → lựa chọn của trường Chọn một (màu theo trạng thái nghiệp vụ).
const VMAP = [['DRAFT', 'Nháp', 'chip-plain'], ['PENDING_APPROVAL', 'Chờ duyệt', 'chip-info'], ['IN_PROGRESS', 'Đang thực hiện', 'chip-info'], ['PENDING_COMPLETION', 'Chờ duyệt hoàn thành', 'chip-warn'], ['COMPLETED', 'Hoàn thành', 'chip-ok'], ['CANCELLED', 'Đã hủy', 'chip-plain']];
const OK = 'M5 12l5 5 9-10', WARN = 'M12 7v6M12 17h.01';
const CHECKS = [
  { ok: true, t: '1.284 / 1.284 công việc hợp lệ', s: 'Đủ Chủ trì, Hạn, Đơn vị' },
  { ok: true, t: 'Tình trạng thời hạn khớp 1.281 / 1.284', s: '3 lệch vì ngưỡng cảnh báo của công ty đổi ngày 01/12; nguồn tính việc cũ theo ngưỡng trước đó' },
  { ok: false, t: '2 người chưa khớp email', s: 'Ghép tay trước ngày nhập, nếu không hồ sơ của họ mang tên "Người dùng chưa ghép"' },
  { ok: false, t: '7 công việc có Hạn trước Bắt đầu', s: 'Nhập nguyên trạng; % thời gian còn lại tính bằng 0' },
  { ok: true, t: '14 hồ sơ đang chờ nhập được', s: 'Đủ người gửi, người duyệt; mỗi việc tối đa 1 hồ sơ gia hạn đang chờ' }
];
// Lịch chuyển: mốc đã qua tô đặc.
const PLAN = [
  { when: '04/12', t: 'Chạy thử', d: 'Trên bản sao, xem lệch', done: true },
  { when: '05/12 22:00', t: 'Nhập một lần', d: '70 bảng nguồn vào 8 bảng của gói; hồ sơ đã xử lý thành hồ sơ đã đóng, hồ sơ đang chờ vẫn chờ duyệt, giữ người gửi, người duyệt và lịch sử' },
  { when: '06/12 → 30/12', t: 'Đồng bộ 15 phút/lần', d: 'Người dùng vẫn làm trên hệ thống nguồn; bảng của gói ở chế độ chỉ đọc' },
  { when: '31/12', t: 'Ngày chuyển', d: 'Khóa ghi hệ thống nguồn, đồng bộ lần cuối, đối soát số liệu Tổng quan (46 / 31 / 11 / 3 / 2) và số hồ sơ đang chờ, rồi mở ghi trên MiraiKobo và bật gói cho từng đơn vị' }
];

const HELP = (
  <>
    <h3>Bộ gói</h3>
    <p>Giao việc, báo cáo tuần, dự án, Điểm K tháng và nhắc hạn. Bộ gói chỉ là cách cài nhiều gói một lần; sau đó mỗi gói giao cho đơn vị và cập nhật riêng.</p>
    <dl>
      <dt>Cần gói</dt><dd>Gói chỉ chạy khi gói kia đã cài và được giao cho cùng đơn vị.</dd>
      <dt>Mở rộng khi có</dt><dd>Gói thêm bảng con, trường hoặc thẻ vào gói kia khi cả hai cùng được cài và cùng được giao.</dd>
    </dl>
    <h3>Mức giao cho đơn vị</h3>
    <p>Bấm ô trong ma trận để đổi mức. Đơn vị không hiện trong ma trận kế thừa đơn vị cha.</p>
    <dl>
      <dt>Kế thừa</dt><dd>Nhận mức của đơn vị cha gần nhất; ô ghi thêm mức thực nhận.</dd>
      <dt>Sử dụng</dt><dd>Người trong đơn vị dùng gói.</dd>
      <dt>Quản lý</dt><dd>Đơn vị tự chỉnh biểu mẫu, tuyến duyệt và cài đặt gói (ngưỡng cảnh báo, giờ nhắc, hạn nộp báo cáo tuần).</dd>
      <dt>Ẩn</dt><dd>Gói không có trong menu của đơn vị.</dd>
    </dl>
    <p>Không giao Sử dụng hay Quản lý một gói cho đơn vị đang Ẩn gói nó cần. Máy chủ kiểm lại khi lưu.</p>
    <h3>Chuyển dữ liệu</h3>
    <ul>
      <li>Kết nối nguồn chỉ đọc; màn hiện mã máy chủ đã khai, không hiện mật khẩu.</li>
      <li>Chạy thử chạy trên bản sao, không ảnh hưởng dữ liệu của gói.</li>
      <li>Trong thời gian đồng bộ, bảng của gói chỉ đọc; người dùng vẫn làm trên hệ thống nguồn.</li>
      <li>Ngày chuyển chỉ mở ghi trên MiraiKobo khi số liệu Tổng quan và số hồ sơ đang chờ khớp nguồn.</li>
    </ul>
  </>
);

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
  const gvOff = (uid) => eff(uid, 0, mx) === 'off';
  const usable = (uid, i) => { const e = eff(uid, i, mx); return (e === 'use' || e === 'mgr') && !(PACKS[i].req && gvOff(uid)); };
  const countUnits = (i) => (usable('co', i) ? HIDDEN_UNITS : 0) + UNITS.filter((u) => usable(u.id, i)).length;
  const mods = PACKS.map((m, i) => {
    const st = m.up ? ['Có bản ' + m.up, 'chip chip-warn'] : ['Đã cài', 'chip chip-ok'];
    return { ...m, d: PI[m.ic], state: st[0], chip: st[1], use: countUnits(i) + '/' + TOTAL_UNITS };
  });
  const gvUnits = (gvOff('co') ? 0 : HIDDEN_UNITS) + UNITS.filter((u) => !gvOff(u.id)).length;
  const order = ['inh', 'use', 'mgr', 'off'];
  const errs = [];
  const mxRows = UNITS.map((u) => {
    const off = gvOff(u.id);
    return {
      unit: u.unit,
      pad: 16 + u.depth * 12,
      cls: u.id === 'th' ? 'bg-subtle-bg' : '',
      cells: PACKS.map((pk, i) => {
        const v = mx[u.id][i];
        const e = eff(u.id, i, mx);
        const blocked = pk.req && off && (e === 'use' || e === 'mgr');
        const err = blocked && v !== 'inh';
        if (err) errs.push(u.unit + ': ' + pk.short);
        return {
          cls: CELL_B + ' ' + CELL_C[err ? 'err' : v],
          subCls: 'text-xs font-normal ' + (err ? 'text-error' : 'text-muted'),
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
  const tabs = TABS.map(([k, label]) => ({ k, label, on: s.tab === k, pick: () => setState({ tab: k }), n: k === 'inside' ? PACKS.length : k === 'assign' && errs.length ? errs.length : null }));
  const steps = STEPS.map(([t, d]) => ({ label: <span className="flex flex-col text-left leading-[1.3]"><span>{t}</span><span className="text-xs font-normal text-muted">{d}</span></span> }));
  return {
    nav: NAV,
    goAssign: () => setState({ tab: 'assign' }),
    instN: PACKS.length,
    stats: [{ n: PACKS.length + '/10', t: 'Gói đã cài' }, { n: String(PACKS.filter((m) => m.up).length), t: 'Gói có bản cập nhật' }, { n: gvUnits + '/' + TOTAL_UNITS, t: 'Đơn vị dùng Giao việc' }, { n: String(PACKS.filter((m) => m.req).length), t: 'Gói cần Giao việc' }, { n: String(errs.length), t: 'Lỗi khi giao gói', err: errs.length > 0, go: errs.length > 0 }],
    tabs, tab: s.tab,
    isInside: s.tab === 'inside', isAssign: s.tab === 'assign', isMove: s.tab === 'move',
    mods,
    mxHead: PACKS.map((m) => ({ name: m.short, sub: m.req ? 'Cần Giao việc' : (m.id === 'giao_viec' ? 'Gói chính' : 'Tùy chọn') })),
    mxNote: HIDDEN_UNITS + ' đơn vị khác kế thừa đơn vị cha',
    mxRows, depWarn, hasDep: !!depWarn, canSave: !depWarn,
    saveNote: depWarn ? 'Sửa ô báo lỗi rồi lưu.' : 'Thay đổi áp dụng khi lưu.',
    resetMx: () => setState({ mx: initMx() }),
    people: PEOPLE,
    steps, step: s.step, pickStep: (i) => setState({ step: i }), tmap: TMAP, vmap: VMAP,
    tested: s.tested, notTested: !s.tested, checks: CHECKS,
    testBtn: s.tested ? 'Chạy lại' : 'Chạy thử',
    runTest: () => setState({ tested: true, step: Math.max(s.step, 3) })
  };
}

export default function GvPack() {
  const { nav, instN, goAssign, stats, tabs, isInside, mods, isAssign, mxNote, mxHead, mxRows, hasDep, depWarn, saveNote, resetMx, canSave, people, isMove, steps, step, pickStep, tmap, vmap, runTest, testBtn, tested, checks, notTested } = useGvPack();
  return (
    <Shell nav={nav} who={{ av: "TQ", name: "Trần Minh Quân", sub: "Quản trị hệ thống · Phòng CNTT" }} badge="chip">
      <main className="content">
        <div className="page gap-4">
          <PageHeader
            crumbs={["Quản trị", ["Kho tính năng", "#/FeatureStore"]]}
            title="Bộ Giao việc"
            status={<Badge tone="ok">{instN}/10 gói đã cài</Badge>}
            meta={<><span>Phiên bản <b>1.0</b></span><span>Cài ngày <b>20/11/2026</b></span></>}
            help={HELP}
            actions={
              <>
                <button className="btn" type="button"><Icon d="M12 15V4M7 9l5-5 5 5M5 20h14" />Xuất bộ gói</button>
                <button className="btn primary" type="button" onClick={goAssign}>Giao cho đơn vị</button>
              </>
            }
            tabs={
              <div className="tabs" role="tablist" aria-label="Phần của bộ gói">
                {(tabs || []).map((t) => (
                  <button key={t.k} className={t.on ? "on" : ""} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
                    {t.label}
                    {t.n != null ? <span className={`tab-count${t.k === 'assign' ? ' bg-error-bg text-error' : ''}`} aria-label={t.k === 'assign' ? `${t.n} lỗi` : undefined}>{t.n}</span> : null}
                  </button>
                ))}
              </div>
            }
          />
          {isInside ? (
            <>
              <div className={PANEL + ' grid grid-cols-5 divide-x divide-line'}>
                {(stats || []).map((s, i_s) => (
                  <div key={i_s} className="p-3 flex flex-col gap-0.5 min-w-0">
                    <b className={`text-xl font-semibold tabular-nums ${s.err ? 'text-error' : 'text-strong'}`}>{s.n}</b>
                    {s.go ? <button className="link self-start text-xs" type="button" onClick={goAssign}>{s.t}</button> : <span className="text-xs text-muted">{s.t}</span>}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-4 items-stretch">
                <section className={PANEL + ' p-4 flex flex-col gap-3'}>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h2 className={H2}>Phụ thuộc giữa các gói</h2>
                    <div className={LEG + ' ml-auto'}><span><i className={LEG_LN + ' border-t-primary'} />Cần gói</span><span><i className={LEG_LN + ' border-dashed border-t-faint'} />Mở rộng khi có</span></div>
                  </div>
                  <svg className="w-full h-auto block max-w-[760px] mx-auto" viewBox="0 0 760 280" role="img" aria-label="Sơ đồ phụ thuộc của 10 gói">
                    <defs>
                      <marker id="gp-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                        <path d="M0 0 10 5 0 10z" className="fill-primary" />
                      </marker>
                      <marker id="gp-arr-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                        <path d="M0 0 10 5 0 10z" className="fill-faint" />
                      </marker>
                    </defs>
                    <g fill="none" strokeWidth="1.4">
                      <g className="stroke-primary">
                        <line x1="130" y1="70" x2="190" y2="140" markerEnd="url(#gp-arr)" />
                        <line x1="130" y1="160" x2="190" y2="160" markerEnd="url(#gp-arr)" />
                        <line x1="410" y1="24" x2="330" y2="130" markerEnd="url(#gp-arr)" />
                        <line x1="410" y1="70" x2="330" y2="140" markerEnd="url(#gp-arr)" />
                        <line x1="410" y1="116" x2="330" y2="150" markerEnd="url(#gp-arr)" />
                        <line x1="620" y1="160" x2="330" y2="160" markerEnd="url(#gp-arr)" />
                      </g>
                      <g className="stroke-faint" strokeDasharray="5 4">
                        <line x1="130" y1="250" x2="190" y2="180" markerEnd="url(#gp-arr-o)" />
                        <line x1="410" y1="204" x2="330" y2="170" markerEnd="url(#gp-arr-o)" />
                        <line x1="410" y1="250" x2="330" y2="180" markerEnd="url(#gp-arr-o)" />
                        <line x1="530" y1="24" x2="620" y2="138" markerEnd="url(#gp-arr-o)" />
                        <line x1="530" y1="70" x2="620" y2="146" markerEnd="url(#gp-arr-o)" />
                        <line x1="530" y1="116" x2="620" y2="154" markerEnd="url(#gp-arr-o)" />
                        <line x1="530" y1="204" x2="620" y2="168" markerEnd="url(#gp-arr-o)" />
                        <line x1="530" y1="250" x2="620" y2="176" markerEnd="url(#gp-arr-o)" />
                      </g>
                    </g>
                    <g fontSize="12" fontWeight="600" textAnchor="middle" className="fill-strong">
                      <g className="fill-white stroke-line-strong">
                        <rect x="10" y="52" width="120" height="36" rx="6" />
                        <rect x="10" y="142" width="120" height="36" rx="6" />
                        <rect x="10" y="232" width="120" height="36" rx="6" />
                        <rect x="410" y="6" width="120" height="36" rx="6" />
                        <rect x="410" y="52" width="120" height="36" rx="6" />
                        <rect x="410" y="98" width="120" height="36" rx="6" />
                        <rect x="410" y="186" width="120" height="36" rx="6" />
                        <rect x="410" y="232" width="120" height="36" rx="6" />
                      </g>
                      <rect x="190" y="120" width="140" height="80" rx="8" strokeWidth="1.4" className="fill-primary-50 stroke-primary" />
                      <rect x="620" y="130" width="120" height="60" rx="8" className="fill-white stroke-primary" />
                      <text x="70" y="67">Điểm K tháng</text>
                      <text x="70" y="157">Hồi tố</text>
                      <text x="70" y="247">Mức độ dùng AI</text>
                      <text fontSize="14" x="260" y="152">Giao việc</text>
                      <text x="470" y="21">Báo cáo tổng hợp</text>
                      <text x="470" y="67">Nhắc hạn</text>
                      <text x="470" y="113">Báo cáo tuần</text>
                      <text x="470" y="201">Khung năng lực</text>
                      <text x="470" y="247">Kho tài liệu</text>
                      <text fontSize="14" x="680" y="157">Dự án</text>
                      <g fontSize="10.5" fontWeight="400" className="fill-muted">
                        <text x="70" y="81">v1.0.0</text>
                        <text x="70" y="171">v1.0.0 · có bản 1.1.0</text>
                        <text x="70" y="261">v1.0.0</text>
                        <text x="260" y="169">v1.0.2 · gói chính</text>
                        <text x="470" y="35">v1.0.0</text>
                        <text x="470" y="81">v1.0.1</text>
                        <text x="470" y="127">v1.0.0</text>
                        <text x="470" y="215">v1.0.0</text>
                        <text x="470" y="261">v1.1.0</text>
                        <text x="680" y="174">v1.0.0</text>
                      </g>
                      <text fontSize="10.5" fontWeight="500" x="260" y="185" className="fill-warning">Có bản 1.1.0</text>
                    </g>
                  </svg>
                </section>
                <section className={PANEL + ' p-4 flex flex-col gap-3'}>
                  <h2 className={H2}>Thông tin bộ gói</h2>
                  <dl className="kv plain text-sm [&>div]:grid-cols-[112px_minmax(0,1fr)] [&>div]:gap-2 [&>div]:py-1">
                    <div><dt>Gói chính</dt><dd>Giao việc 1.0.2 · có bản 1.1.0</dd></div>
                    <div><dt>Đã cài</dt><dd>10/10 gói</dd></div>
                    <div><dt>Vai trò của gói</dt><dd>Lãnh đạo · Chuyên viên · Giám đốc</dd></div>
                    <div><dt>Dùng chung</dt><dd>Tài khoản, cây đơn vị, phân quyền, thông báo</dd></div>
                  </dl>
                  <div className="callout warn">
                    <Icon d={IC.alert} className="flex-none mt-px" />
                    <span>Hồi tố 1.1.0 cần Giao việc 1.1.0: cập nhật kèm Giao việc 1.0.2 → 1.1.0.</span>
                  </div>
                  <a className="btn sm self-start mt-auto" href="#/PackManage">Mở Quản lý gói</a>
                </section>
              </div>
              <section className={PANEL}>
                <div className={PANEL_H}><h2 className={H2}>Các gói trong bộ</h2><span className="text-xs text-muted tabular-nums">{mods.length}</span></div>
                <table className="table w-full">
                  <thead>
                    <tr>
                      <th className="text-left">Gói</th>
                      <th className="text-left w-20">Phiên bản</th>
                      <th className="text-right w-24">Đơn vị dùng</th>
                      <th className="text-left w-[30%]">Phụ thuộc</th>
                      <th className="text-left w-28">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(mods || []).map((m) => (
                      <tr key={m.id}>
                        <td>
                          <div className="flex gap-2.5 items-start">
                            <span className="w-7 h-7 rounded-md bg-sunken text-subtle inline-flex items-center justify-center flex-none">
                              <Icon d={m.d} size={15} />
                            </span>
                            <span className="min-w-0">
                              <a className="block font-medium text-strong no-underline hover:text-primary hover:underline" href={m.href}>{m.name}</a>
                              <span className="block text-xs text-muted">{m.desc}</span>
                            </span>
                          </div>
                        </td>
                        <td className="tabular-nums">v{m.ver}</td>
                        <td className="text-right tabular-nums">{m.use}</td>
                        <td><div className="flex flex-wrap gap-1">{(m.deps || []).map((d, i_d) => <span key={i_d} className={d.cls}>{d.t}</span>)}</div></td>
                        <td><span className={m.chip}>{m.state}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          ) : null}
          {isAssign ? (
            <>
              <section className={PANEL}>
                <div className={PANEL_H}>
                  <h2 className={H2}>Giao gói theo đơn vị</h2>
                  <HelpTip label="Cách đổi mức">Bấm ô để đổi mức theo vòng Kế thừa, Sử dụng, Quản lý, Ẩn. Quản lý: đơn vị tự chỉnh biểu mẫu, tuyến duyệt và cài đặt gói.</HelpTip>
                  <span className="text-xs text-muted">{mxNote}</span>
                  <div className={LEG + ' ml-auto'}>
                    <span><i className={LEG_I + ' border-line-strong border-dashed bg-white'} />Kế thừa</span>
                    <span><i className={LEG_I + ' border-primary-200 bg-primary-50'} />Sử dụng</span>
                    <span><i className={LEG_I + ' border-primary bg-primary-100'} />Quản lý</span>
                    <span><i className={LEG_I + ' border-line bg-sunken'} />Ẩn</span>
                    <span><i className={LEG_I + ' border-error bg-error-bg'} />Thiếu gói cần có</span>
                  </div>
                </div>
                <table className="table w-full table-fixed" aria-label="Ma trận đơn vị và gói">
                  <colgroup><col className="w-44" />{mxHead.map((h) => <col key={h.name} />)}</colgroup>
                  <thead>
                    <tr>
                      <th className="text-left align-bottom">Đơn vị</th>
                      {(mxHead || []).map((h) => (
                        <th key={h.name} className="px-1 text-center align-bottom leading-[1.25] whitespace-normal"><span className="block font-medium text-strong">{h.name}</span><span className="block text-xs font-normal text-muted">{h.sub}</span></th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(mxRows || []).map((r, i_r) => (
                      <tr key={r.unit} className={r.cls}>
                        <th scope="row" className={`bg-transparent text-left text-sm font-medium text-strong py-1 border-b-0 whitespace-normal leading-[1.3] ${i_r ? 'border-t border-line' : ''}`} style={{ paddingLeft: `${r.pad}px` }}>{r.unit}</th>
                        {(r.cells || []).map((c, i_c) => (
                          <td key={i_c} className="px-0.5 py-1 [&>.ds-tip]:flex">
                            <Tip content={c.tip}><button className={c.cls} type="button" onClick={c.cycle} aria-label={`${r.unit}, ${mxHead[i_c].name}: ${c.label}${c.sub ? ', ' + c.sub : ''}`}>{c.label}{c.sub ? <small className={c.subCls}>{c.sub}</small> : null}</button></Tip>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {hasDep ? (
                  <div className="flex gap-2 items-start px-4 py-2.5 border-t border-error-line bg-error-bg text-sm text-error" role="alert">
                    <Icon d={IC.alert} className="flex-none mt-px" />
                    <span>{depWarn}</span>
                  </div>
                ) : null}
                <div className="flex items-center gap-3 px-4 py-3 border-t border-line">
                  <span className="text-sm text-muted">{saveNote}</span>
                  <div className="flex gap-2 ml-auto">
                    <button className="btn" type="button" onClick={resetMx}>Hủy thay đổi</button>
                    {canSave ? (
                      <button className="btn primary" type="button">Lưu thay đổi</button>
                    ) : (
                      <Tip content="Còn ô báo lỗi trong ma trận" align="end"><button className="btn primary" type="button" disabled>Lưu thay đổi</button></Tip>
                    )}
                  </div>
                </div>
              </section>
              <div className="grid grid-cols-[minmax(0,1fr)_380px] gap-4 items-start">
                <section className={PANEL}>
                  <div className={PANEL_H}><h2 className={H2}>Vai trò nghiệp vụ ở Phòng Tổng hợp</h2></div>
                  <table className="table w-full">
                    <thead>
                      <tr>
                        <th className="text-left w-48">Người</th>
                        <th className="text-left w-36"><span className="inline-flex items-center gap-1">Vai trò của gói<HelpTip label="Vai trò mặc định">Người mới vào phòng nhận vai trò Chuyên viên theo mặc định.</HelpTip></span></th>
                        <th className="text-left">Được làm</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(people || []).map((p) => (
                        <tr key={p.name}>
                          <td><span className="flex gap-2 items-center whitespace-nowrap"><span className="avatar w-6 h-6 text-xs">{p.av}</span>{p.name}</span></td>
                          <td><span className={p.chip}>{p.role}</span></td>
                          <td className="text-subtle">{p.can}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
                <section className={PANEL}>
                  <div className={PANEL_H}>
                    <h2 className={H2}>Cài đặt gói theo đơn vị</h2>
                    <span className="text-xs text-muted">Phòng Tổng hợp</span>
                  </div>
                  <ul className="list-none m-0 p-0">
                    {SETTINGS.map((it, i) => (
                      <li key={it.k} className={`px-4 py-2.5 flex flex-col gap-0.5 ${i ? 'border-t border-line' : ''}`}>
                        <span className="flex items-center gap-2"><b className="text-sm font-medium text-strong">{it.k}</b><span className="chip chip-plain">{it.pack}</span></span>
                        <span className="text-sm text-subtle">{it.v}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="px-4 py-3 border-t border-line"><a className="btn sm" href="#/PackManage">Mở Quản lý gói</a></div>
                </section>
              </div>
            </>
          ) : null}
          {isMove ? (
            <>
              <Stepper steps={steps} current={step} onPick={pickStep} label="Các bước chuyển dữ liệu" className="gap-3" />
              <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
                <section className={PANEL}>
                  <div className={PANEL_H}><h2 className={H2}>Ghép bảng nguồn với bảng của gói</h2><span className="ml-auto text-xs text-muted">Số dòng đọc lúc 04/12/2026 09:12</span></div>
                  <table className="table w-full">
                    <thead>
                      <tr>
                        <th className="text-left">Bảng nguồn</th>
                        <th className="text-left w-[24%]">Bảng của gói</th>
                        <th className="text-right w-20">Số dòng</th>
                        <th className="text-left w-[30%]">Xử lý</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(tmap || []).map((r) => (
                        <tr key={r.src}>
                          <td className="text-strong">{r.src}{r.k ? <span className="text-xs text-muted whitespace-nowrap"> · {r.k}</span> : null}</td>
                          <td className={r.n ? 'text-strong' : 'text-muted'}>{r.dst}</td>
                          <td className="text-right tabular-nums text-strong">{r.n}</td>
                          <td className={r.warn ? 'text-warning' : 'text-muted'}>{r.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="px-4 py-3 border-t border-line flex flex-col gap-2">
                    <h3 className="m-0 text-sm font-semibold text-strong">Ghép giá trị Trạng thái <span className="font-normal text-muted">nguồn → trường Chọn một</span></h3>
                    <dl className="m-0 grid grid-cols-2 gap-x-6">
                      {(vmap || []).map(([a, b, tone]) => (
                        <div key={a} className="flex items-center justify-between gap-2 py-1.5 border-b border-line">
                          <dt className="font-mono text-xs text-muted">{a}</dt>
                          <dd className="m-0"><span className={`chip ${tone}`}>{b}</span></dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </section>
                <div className="flex flex-col gap-4">
                  <section className={PANEL + ' p-4 flex flex-col gap-2'}>
                    <h2 className={H2}>Kết nối nguồn</h2>
                    <dl className="kv plain text-sm [&>div]:grid-cols-[112px_minmax(0,1fr)] [&>div]:gap-2 [&>div]:py-1">
                      <div><dt>Loại</dt><dd>PostgreSQL 16</dd></div>
                      <div><dt>Máy chủ đã khai</dt><dd><span className="text-xs font-mono">giaoviec_csdl</span></dd></div>
                      <div><dt>Đăng nhập</dt><dd className="flex items-center gap-1.5 flex-wrap">Đã lưu bí mật <span className="chip chip-plain">chỉ đọc</span></dd></div>
                    </dl>
                    <div className="flex gap-2 items-start pt-2 border-t border-line">
                      <span className="w-5 h-5 rounded-full bg-success-bg text-success inline-flex items-center justify-center flex-none"><Icon d={OK} size={12} stroke={3} /></span>
                      <span className="text-sm"><b className="block font-medium text-strong">Kết nối được, đọc 70 bảng</b><span className="text-xs text-muted">Nguồn chỉ đọc, không ghi gì vào CSDL nguồn</span></span>
                    </div>
                  </section>
                  <section className={PANEL + ' p-4 flex flex-col gap-2'}>
                    <div className="flex items-center gap-2"><h2 className={H2}>Chạy thử</h2><button className="btn sm ml-auto" type="button" onClick={runTest}>{testBtn}</button></div>
                    {tested ? (
                      <ul className="list-none m-0 p-0 flex flex-col gap-2.5">
                        {(checks || []).map((c) => (
                          <li key={c.t} className="flex gap-2 items-start">
                            <span className={`w-5 h-5 rounded-full inline-flex items-center justify-center flex-none ${c.ok ? 'bg-success-bg text-success' : 'bg-warning-bg text-warning'}`}><Icon d={c.ok ? OK : WARN} size={12} stroke={3} /></span>
                            <span className="text-sm min-w-0"><b className="block font-medium text-strong">{c.t}</b><span className="text-xs text-muted">{c.s}</span></span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {notTested ? (
                      <span className="text-sm text-muted">Chạy trên bản sao, không ảnh hưởng dữ liệu của gói.</span>
                    ) : null}
                  </section>
                </div>
              </div>
              <section className={PANEL + ' p-4 flex flex-col gap-3'}>
                <h2 className={H2}>Lịch chuyển: nhập một lần, đồng bộ một chiều đến ngày chuyển</h2>
                <ol className="list-none m-0 p-0 grid grid-cols-4">
                  {PLAN.map((p) => (
                    <li key={p.t} className="relative pt-5 pr-4 text-xs text-subtle">
                      <span className="absolute top-1.5 left-0 right-0 h-0.5 bg-line-strong" aria-hidden="true" />
                      <span className={`absolute top-0 left-0 w-3.5 h-3.5 rounded-full border-2 border-primary ${p.done ? 'bg-primary' : 'bg-white'}`} aria-hidden="true" />
                      <span className="block text-sm font-medium text-strong"><span className="tabular-nums">{p.when}</span> · {p.t}</span>
                      <span className="block mt-0.5 leading-[1.45]">{p.d}</span>
                    </li>
                  ))}
                </ol>
              </section>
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
