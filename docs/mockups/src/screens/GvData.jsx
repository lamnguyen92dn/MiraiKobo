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
const NAV = gvNav('gvtask');
const DAY = 86400000;
const D = (dd, mm, yy) => Date.UTC(yy || 2026, mm - 1, dd);
const TODAY = D(4, 12);
const ST = { 'Nháp': ['#eef0f3', '#4b5563'], 'Chờ duyệt': ['#e8edf8', '#1746a2'], 'Đang thực hiện': ['#e8edf8', '#1746a2'], 'Chờ duyệt hoàn thành': ['#fdf1dc', '#8a5300'], 'Hoàn thành': ['#e3f4ec', '#0f6b4e'], 'Đã hủy': ['#eef0f3', '#9aa1ad'] };
const DS = { 'Bình thường': ['#e3f4ec', '#0f6b4e'], 'Sắp hết thời lượng': ['#fdf1dc', '#8a5300'], 'Quá hạn': ['#fde7e7', '#a12a2a'], 'Hoàn thành muộn': ['#fde7e7', '#a12a2a'], 'Đã kết thúc': ['#eef0f3', '#4b5563'] };
const BAR = { 'Bình thường': '#5fb58f', 'Sắp hết thời lượng': '#e8a33d', 'Quá hạn': '#d64545', 'Hoàn thành muộn': '#d64545', 'Đã kết thúc': '#c3c8d0' };
// Nhãn trạng thái tròn; màu nền, màu chữ đặt bằng style.
const ST_PILL = 'inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap';
// Thẻ bảng của gói; bảng đang mở gạch chân đậm.
const TT = 'inline-flex gap-1.5 items-center h-9.5 px-3 border-0 border-b-2 bg-transparent [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13px] whitespace-nowrap cursor-pointer';
const TT_ON = ' border-b-strong text-strong font-semibold';
const TT_OFF = ' border-b-transparent [font-weight:inherit] text-[#4b5563] hover:text-strong';
// Nút trên thanh công cụ: thường, kiểu xem đang chọn (on), công cụ đang bật (act).
const TB_B = 'inline-flex gap-1.5 items-center px-2.25 border-0 rounded-lg [font-family:inherit] [font-style:inherit] leading-[inherit] cursor-pointer whitespace-nowrap';
const TB_PLAIN = 'bg-transparent [font-weight:inherit] text-[#4b5563] hover:bg-bg hover:text-strong';
const TB = {
  plain: `${TB_B} h-8 text-[13px] ${TB_PLAIN}`,
  on: `${TB_B} h-8 text-[13px] bg-[#e8edf8] text-primary font-semibold`,
  act: `${TB_B} h-8 text-[13px] bg-[#f2f5fc] text-primary font-medium`
};
// Lưới công việc. Ô có viền dưới và vạch phải nhạt; cột Mã có vạch phải đậm.
const GRID = 'grid grid-cols-[34px_68px_196px_118px_56px_56px_144px_72px_78px_156px_50px_88px] text-[13px] min-w-279';
const CELL = 'min-w-0 overflow-hidden whitespace-nowrap border-b border-b-line';
const CELL_F = CELL + ' flex items-center gap-1.25';
const VR = 'border-r border-r-[#f1f2f5]', VR2 = 'border-r-2 border-r-line-strong';
// Ô tiêu đề; ô tiêu đề của trường công thức (ƒ) nền vàng nhạt, bấm được.
const TH = `${CELL_F} min-h-8.5 font-medium text-[12.5px]`;
const TH_N = `${TH} px-2 ${VR} bg-[#f9fafb] text-[#4b5563]`;
const TH_FX = `${TH} px-2 ${VR} bg-[#f6f5ee] cursor-pointer`;
// Ô dữ liệu.
const TD = `${CELL_F} min-h-9.5 px-2 ${VR}`;
// Thanh tiến độ (chiều cao đặt riêng ở từng chỗ).
const PBAR = 'flex-1 rounded-full bg-[#eef0f3] overflow-hidden min-w-6';
const PBAR_I = 'block h-full rounded-full bg-primary';
const NOTE = 'text-[12px] rounded-lg py-1.25 px-2';
// Đoạn trên dòng thời gian theo tình trạng; late là phần trễ, ext là phần xin gia hạn.
const SEG_B = 'absolute top-2.5 h-4.5 rounded-md text-[11px] flex items-center px-1.5 whitespace-nowrap overflow-hidden';
const SEG = {
  ok: 'bg-[#5fb58f] text-white',
  near: 'bg-[#e8a33d] text-white',
  over: 'bg-[#d64545] text-white',
  end: 'bg-[#b8bec8] text-white',
  late: 'bg-[repeating-linear-gradient(135deg,#f3b4b4_0_5px,#fde7e7_5px_10px)] text-[#a12a2a] border border-[#e9a3a3]',
  ext: 'bg-white border-[1.5px] border-dashed border-primary text-primary'
};
const TLH = 'relative h-7 border-b border-b-line';
const TLH_S = 'absolute top-1.5 text-[12px] text-muted font-semibold h-5.5';
const AUX_CODE = 'font-mono text-[11.5px] text-[#4b5563] [word-break:break-word]';
const TASKS = [
  { id: 'GV-0141', name: 'Lập báo cáo tổng kết năm 2026', owner: 'Phạm Thu Hà', av: 'PH', start: D(1, 11), due: D(15, 12), st: 'Đang thực hiện', prog: 60, pend: 0 },
  { id: 'GV-0138', name: 'Rà soát quy chế chi tiêu nội bộ', owner: 'Đỗ Văn Long', av: 'ĐL', start: D(1, 11), due: D(30, 11), st: 'Đang thực hiện', prog: 70, pend: 0 },
  { id: 'GV-0136', name: 'Báo cáo an toàn vệ sinh lao động quý 4', owner: 'Phạm Thu Hà', av: 'PH', start: D(15, 11), due: D(3, 12), st: 'Đang thực hiện', prog: 80, pend: 1, pendT: 'GH-0034', ext: D(10, 12) },
  { id: 'GV-0144', name: 'Chuẩn bị hội nghị người lao động', owner: 'Lê Minh Tâm', av: 'LT', start: D(20, 11), due: D(20, 12), st: 'Đang thực hiện', prog: 30, pend: 0 },
  { id: 'GV-0139', name: 'Kiểm kê tài sản cuối năm', owner: 'Lê Minh Tâm', av: 'LT', start: D(3, 11), due: D(8, 12), st: 'Đang thực hiện', prog: 50, pend: 0 },
  { id: 'GV-0133', name: 'Tổng hợp nhu cầu đào tạo 2027', owner: 'Đỗ Văn Long', av: 'ĐL', start: D(15, 11), due: D(5, 12), st: 'Chờ duyệt hoàn thành', prog: 100, pend: 1, pendT: 'Hoàn thành' },
  { id: 'GV-0147', name: 'Khảo sát mức độ hài lòng nội bộ', owner: 'Lê Minh Tâm', av: 'LT', start: D(8, 12), due: D(31, 12), st: 'Chờ duyệt', prog: 0, pend: 1, pendT: 'Đề xuất' },
  { id: 'GV-0129', name: 'Cập nhật danh mục hồ sơ lưu trữ', owner: 'Phạm Thu Hà', av: 'PH', start: D(1, 11), due: D(25, 11), st: 'Hoàn thành', prog: 100, pend: 0, done: D(28, 11) },
  { id: 'GV-0120', name: 'Sửa đổi quy trình văn thư', owner: 'Đỗ Văn Long', av: 'ĐL', start: D(1, 10), due: D(30, 10), st: 'Đã hủy', prog: 40, pend: 0 }
];
const pad = (n) => String(n).padStart(2, '0');
const dm = (t) => { const x = new Date(t); return pad(x.getUTCDate()) + '/' + pad(x.getUTCMonth() + 1); };
const num = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2)).replace('.', ',');
const days = (a, b) => Math.round((b - a) / DAY);
const remPct = (t) => { const tot = days(t.start, t.due); if (tot <= 0) return 0; return Math.min(100, Math.max(0, Math.round(days(TODAY, t.due) * 10000 / tot) / 100)); };
const branch = (t, thr) => {
  if (t.st === 'Đã hủy') return 1;
  if (t.st === 'Hoàn thành') return t.done > t.due ? 2 : 3;
  if (TODAY > t.due) return 4;
  return remPct(t) <= thr ? 5 : 6;
};
const OUT = { 1: 'Đã kết thúc', 2: 'Hoàn thành muộn', 3: 'Đã kết thúc', 4: 'Quá hạn', 5: 'Sắp hết thời lượng', 6: 'Bình thường' };
const lateDays = (t) => (t.st === 'Đã hủy' ? 0 : Math.max(0, days(t.due, t.st === 'Hoàn thành' ? t.done : TODAY)));
const TABLES = [['Công việc', '21 trường'], ['Loại việc', '4'], ['Phiên bản công việc', '8']];
const VIEWS = [
  ['grid', 'Danh sách', 'M4 5h16v14H4zM4 10h16M10 10v9'],
  ['mine', 'Của tôi', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
  ['kanban', 'Theo trạng thái', 'M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z'],
  ['timeline', 'Dòng thời gian', 'M4 6h9M8 12h12M4 18h7']
];
const FORMULA = [
  "if(field('Trạng thái') = 'Đã hủy', 'Đã kết thúc',",
  " if(field('Trạng thái') = 'Hoàn thành',",
  "  if(todate(field('Hoàn thành lúc')) > field('Hạn'), 'Hoàn thành muộn', 'Đã kết thúc'),",
  " if(today() > field('Hạn'), 'Quá hạn',",
  " if(field('% thời gian còn lại') <= field('Ngưỡng cảnh báo'),",
  "  'Sắp hết thời lượng', 'Bình thường'))))"
];
const tokenize = (line) => {
  const out = [];
  const re = /(field\('[^']*'\))|('[^']*')|([a-z_]+(?=\())|([(),])|([^'(),a-z_]+|[a-z_]+)/g;
  let m;
  while ((m = re.exec(line))) {
    if (m[1]) out.push({ t: m[1], c: 'text-[#8a5300]' });
    else if (m[2]) out.push({ t: m[2], c: 'text-[#0f6b4e]' });
    else if (m[3]) out.push({ t: m[3], c: 'text-primary font-semibold' });
    else if (m[4]) out.push({ t: m[4], c: 'text-muted' });
    else out.push({ t: m[5], c: '' });
  }
  return out;
};
const THRS = [20, 25, 40, 60];
const SAVED = 25;
const WHO = ['Phạm Thu Hà', 'Đỗ Văn Long', 'Lê Minh Tâm'];
const LINKS = [
  { t: 'Phiên bản công việc', rel: 'Liên kết · nhiều', d: 'Bản cũ lưu lại mỗi lần điều chỉnh được duyệt', to: '← hồ sơ Điều chỉnh công việc' },
  { t: 'Loại việc', rel: 'Liên kết · 1', d: 'Mỗi loại khai trường bổ sung riêng', to: '→ trường bổ sung trên biểu mẫu' },
  { t: 'Dự án', rel: 'Liên kết · 1', d: 'DA-07 Số hóa hồ sơ lưu trữ 2026, DA-09 Chuyển đổi số văn phòng', to: '← Dự án đếm việc, tính sức khỏe' },
  { t: 'Báo cáo tuần', rel: 'Liên kết · nhiều', d: 'Mỗi tuần một báo cáo cho mỗi việc đang làm', to: '→ ∑ Báo cáo tuần này (đếm)' },
  { t: 'Hồ sơ của gói', rel: 'Liên kết · nhiều', d: 'Đề xuất, hoàn thành, gia hạn, điều chỉnh gắn vào dòng', to: '→ Hồ sơ đang chờ (đếm)' },
  { t: 'Hồ sơ K', rel: 'Liên kết · nhiều', d: 'Điểm thưởng, phạt tháng chấm trên chính công việc', to: '← chặn vượt trần theo việc' },
  { t: 'Tài khoản', rel: 'Người · 1 và nhiều', d: 'Chủ trì và Phối hợp là người dùng MiraiKobo', to: '→ người nhận thông báo' },
  { t: 'Việc chi tiết', rel: 'Qua Dự án', d: 'Việc chi tiết của dự án, có duyệt hoàn thành riêng', to: '→ tiến độ dự án' }
];
const RANGE0 = D(1, 10), RANGE1 = D(1, 1, 2027);
const pos = (t) => Math.round(((t - RANGE0) / (RANGE1 - RANGE0)) * 10000) / 100;

function useGvData() {
  const [state, setState] = useMergeState(() => ({ view: 'grid', thr: SAVED, sel: 0, ed: true, who: 'Phạm Thu Hà', chips: ['Đơn vị là Phòng Tổng hợp', 'Hạn từ 01/10/2026'] }));
  
  const s = state;
  const thr = s.thr;
  const all = TASKS.map((t, i) => {
    const b = branch(t, thr);
    return { ...t, i, b, ds: OUT[b] };
  });
  const rows = all.map((t) => {
    const late = t.ds === 'Quá hạn' || t.ds === 'Hoàn thành muộn';
    const ld = lateDays(t);
    return {
      i: t.i + 1, id: t.id, name: t.name, owner: t.owner, av: t.av,
      startT: dm(t.start), dueT: dm(t.due),
      st: t.st, stBg: ST[t.st][0], stFg: ST[t.st][1], prog: t.prog,
      remT: num(remPct(t)) + '%',
      ds: t.ds, dsBg: DS[t.ds][0], dsFg: DS[t.ds][1], dsRing: t.ds === 'Hoàn thành muộn' ? 'inset 0 0 0 1px #e9a3a3' : 'none',
      lateT: String(ld), lateColor: ld > 0 ? '#a12a2a' : '#9aa1ad',
      pendT: t.pend ? t.pendT : '', hasPend: !!t.pend,
      bar: BAR[t.ds],
      cls: GRID + ' group cursor-pointer',
      // Nền ô: dòng đang chọn, dòng trễ hạn; ô công thức nền vàng nhạt.
      bg: t.i === s.sel ? 'bg-[#f2f5fc]' : late ? 'bg-[#fff5f5]' : 'group-hover:bg-[#fafbfc]',
      fxBg: late ? 'bg-[#fdeeee]' : t.i === s.sel ? 'bg-[#f2f5fc]' : 'bg-[#fcfcf8] group-hover:bg-[#fafbfc]',
      pick: () => setState({ sel: t.i })
    };
  });
  const sumDs = Object.keys(DS).map((k) => ({ t: k, n: String(all.filter((t) => t.ds === k).length), bg: DS[k][0], fg: DS[k][1] })).filter((g) => g.n !== '0');
  const mineTasks = all.filter((t) => t.owner === s.who);
  const cards = mineTasks.map((t) => {
    let note = '', noteCls = NOTE + ' bg-bg text-[#4b5563]', acts = [];
    const left = days(TODAY, t.due);
    if (t.st === 'Đang thực hiện') {
      acts = [{ t: 'Báo cáo tuần', cls: 'btn sm' }];
      if (t.ext) { note = 'Hồ sơ gia hạn GH-0034 (đề nghị hạn ' + dm(t.ext) + ') đang chờ Nguyễn Văn An duyệt.'; noteCls = NOTE + ' bg-[#fdf1dc] text-[#8a5300]'; }
      else acts.push({ t: 'Xin gia hạn', cls: 'btn sm' });
      acts.push({ t: 'Báo hoàn thành', cls: 'btn sm primary' });
    } else if (t.st === 'Chờ duyệt hoàn thành') { note = 'Đã báo hoàn thành 03/12, chờ Nguyễn Văn An duyệt và chấm sao.'; noteCls = NOTE + ' bg-[#fdf1dc] text-[#8a5300]'; acts = [{ t: 'Xem hồ sơ', cls: 'btn sm' }]; }
    else if (t.st === 'Chờ duyệt') { note = 'Đề xuất đang chờ lãnh đạo duyệt.'; acts = [{ t: 'Xem đề xuất', cls: 'btn sm' }]; }
    else if (t.st === 'Hoàn thành') { note = 'Đã duyệt 29/11 · ★★★★☆ · xong sau hạn ' + lateDays(t) + ' ngày.'; acts = [{ t: 'Xem đánh giá', cls: 'btn sm' }]; }
    else { note = 'Đã hủy 15/10, lý do: gộp vào quy chế văn thư mới.'; }
    const leftT = t.st === 'Hoàn thành' || t.st === 'Đã hủy' ? 'đã kết thúc' : TODAY < t.start ? 'bắt đầu ' + dm(t.start) : left < 0 ? 'trễ ' + (-left) + ' ngày' : 'còn ' + left + ' ngày (' + num(remPct(t)) + '%)';
    return { id: t.id, name: t.name, dueT: dm(t.due), left: leftT, prog: t.prog, st: t.st, stBg: ST[t.st][0], stFg: ST[t.st][1], ds: t.ds, dsBg: DS[t.ds][0], dsFg: DS[t.ds][1], note, hasNote: !!note, noteCls, acts };
  });
  const cols = Object.keys(ST).map((name) => {
    const list = all.filter((t) => t.st === name);
    return { name, bg: ST[name][0], fg: ST[name][1], n: String(list.length), cards: list.map((t) => ({ id: t.id, name: t.name, owner: t.owner, av: t.av, ds: t.ds, dsBg: DS[t.ds][0], dsFg: DS[t.ds][1] })) };
  });
  const segCls = { 'Bình thường': 'ok', 'Sắp hết thời lượng': 'near', 'Quá hạn': 'over', 'Hoàn thành muộn': 'over', 'Đã kết thúc': 'end' };
  const tlRows = all.map((t) => {
    const l = pos(t.start), r = pos(t.due + DAY);
    const segs = [{ cls: SEG_B + ' ' + SEG[segCls[t.ds]], l, w: Math.round((r - l) * 100) / 100, t: dm(t.start) + ' → ' + dm(t.due), tip: t.ds }];
    if (t.ds === 'Quá hạn') segs.push({ cls: SEG_B + ' ' + SEG.late, l: r, w: Math.round((pos(TODAY + DAY) - r) * 100) / 100, t: '', tip: 'Trễ ' + lateDays(t) + ' ngày' });
    if (t.ds === 'Hoàn thành muộn') segs.push({ cls: SEG_B + ' ' + SEG.late, l: r, w: Math.round((pos(t.done + DAY) - r) * 100) / 100, t: '', tip: 'Xong muộn ' + lateDays(t) + ' ngày' });
    if (t.ext) { const a = pos(TODAY + DAY); segs.push({ cls: SEG_B + ' ' + SEG.ext, l: a, w: Math.round((pos(t.ext + DAY) - a) * 100) / 100, t: '→ ' + dm(t.ext), tip: 'Hồ sơ gia hạn đang chờ' }); }
    return { id: t.id, name: t.name, segs };
  });
  const fLines = FORMULA.map((line, i) => ({ n: String(i + 1), toks: tokenize(line), cls: 'flex whitespace-pre pr-3' }));
  const diffs = [];
  TASKS.forEach((t) => {
    const a = OUT[branch(t, SAVED)], b = OUT[branch(t, thr)];
    if (a !== b) diffs.push({ id: t.id, a, b, aBg: DS[a][0], aFg: DS[a][1], bBg: DS[b][0], bFg: DS[b][1], why: 'Còn ' + num(remPct(t)) + '% thời gian, ' + (b === 'Sắp hết thời lượng' ? '≤ ' : '> ') + thr + '%' });
  });
  const near = all.filter((t) => t.ds === 'Sắp hết thời lượng').map((t) => t.id.replace('-', '‑'));
  const noDiffText = thr === SAVED
    ? 'Đang dùng ' + SAVED + '%. ' + near.length + ' việc Sắp hết thời lượng: ' + near.join(', ') + '.'
    : 'Không dòng nào đổi tình trạng ở ngưỡng ' + thr + '%.';
  return {
    nav: NAV,
    tables: TABLES.map(([name, n], i) => ({ name, n, cls: TT + (i === 0 ? TT_ON : TT_OFF) })),
    views: VIEWS.map(([k, label, d]) => ({ label, d, cls: s.view === k ? TB.on : TB.plain, pick: () => setState({ view: k }) })),
    filterLabel: 'Lọc ' + (s.chips.length + (s.view === 'mine' ? 1 : 0)),
    chips: s.chips.concat(s.view === 'mine' ? ['Chủ trì hoặc Phối hợp là Người đang xem'] : []).map((t) => ({ t, drop: () => setState({ chips: s.chips.filter((x) => x !== t) }) })),
    isGrid: s.view === 'grid', isMine: s.view === 'mine', isKanban: s.view === 'kanban', isTimeline: s.view === 'timeline',
    whoTabs: WHO.map((w) => ({ label: w, cls: s.who === w ? 'on' : '', pick: () => setState({ who: w }) })),
    fxHeadCls: TH_FX + (s.ed ? ' text-primary [box-shadow:inset_0_-2px_0_#1746a2]' : ' text-[#5b4210]'), toggleEd: () => setState({ ed: !s.ed }),
    rows, rowCount: all.length + ' dòng', avgProg: String(Math.round(all.reduce((a, t) => a + t.prog, 0) / all.length)), sumDs,
    cards, cols,
    months: [{ t: 'Tháng 10', l: 0 }, { t: 'Tháng 11', l: pos(D(1, 11)) }, { t: 'Tháng 12', l: pos(D(1, 12)) }],
    tlRows, todayL: pos(TODAY + DAY / 2),
    fLines,
    dsLegend: Object.keys(DS).map((t) => ({ t, bg: DS[t][0], fg: DS[t][1] })),
    thrs: THRS.map((v) => ({ label: v + '%', sub: v === SAVED ? 'đang dùng' : v === thr ? 'xem trước' : '', cls: 'min-h-8.5 border-0 rounded-[9px] [font-family:inherit] [font-style:inherit] text-[13px] font-medium cursor-pointer flex flex-col items-center justify-center leading-[1.15] ' + (v === thr ? 'bg-white text-strong [box-shadow:0_1px_3px_rgb(0_0_0_/_.1)]' : 'bg-transparent text-[#4b5563]'), pick: () => setState({ thr: v }) })),
    diffs, noDiff: diffs.length === 0, noDiffText, thrChanged: thr !== SAVED,
    links: LINKS
  };
}

export default function GvData() {
  const { nav, tables, views, filterLabel, chips, isMine, whoTabs, isGrid, toggleEd, fxHeadCls, rows, rowCount, avgProg, sumDs, cards, isKanban, cols, isTimeline, months, tlRows, todayL, fLines, dsLegend, thrs, diffs, noDiff, noDiffText, thrChanged, links } = useGvData();
  return (
    <Shell nav={nav} who={{ av: "NA", name: "Nguyễn Văn An", sub: "Trưởng phòng · Phòng Tổng hợp" }} badge="chip">
      <main className="content">
        <div className="page gap-3.5">
          <header className="page-head">
            <div>
              <p className="eyebrow">Giao việc › Công việc</p>
              <h1 className="flex gap-2.5 items-center">Công việc <span className="chip chip-info text-[12px]">Thuộc gói Giao việc</span></h1>
              <p className="sub">Công việc giao cho các phòng: người chủ trì, hạn, tiến độ và tình trạng thời hạn.</p>
            </div>
            <span className="grow" />
            {" "}
            <button className="btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />
              </svg>
              Quyền
            </button>
            {" "}
            <button className="btn primary" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Giao việc
            </button>
          </header>
          <div className="flex gap-0.5 items-center border-b border-b-line-strong py-0 px-0.5 overflow-x-auto" role="tablist" aria-label="Các bảng của gói Giao việc">
            {(tables || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 5h16v14H4zM4 10h16M10 10v9" />
                </svg>
                {t.name}{" "}
                <small className="text-[#9aa1ad] text-[11.5px] font-medium">{t.n}</small>
              </button>
            ))}
          </div>
          <div className="border border-line rounded-[14px] bg-white overflow-hidden">
            <div className="flex gap-0.5 items-center py-1.75 px-2.5 border-b border-b-line flex-wrap" role="toolbar" aria-label="Kiểu xem và công cụ">
              {(views || []).map((v, i_v) => (
                <button key={i_v} className={v.cls} type="button" onClick={v.pick}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={v.d} />
                  </svg>
                  {v.label}
                </button>
              ))}
              {" "}
              <span className="w-px h-5 bg-line my-0 mx-1.5" />
              {" "}
              <button className={TB.act} type="button">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 5h16l-6 8v5l-4 2v-7z" />
                </svg>
                {filterLabel}
              </button>
              {" "}
              <button className={TB.act} type="button">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" />
                </svg>
                Sắp xếp 1
              </button>
              {" "}
              <button className={TB.act} type="button">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3a9 9 0 1 0 9 9M12 3v9h9" />
                </svg>
                Tô màu: Tình trạng thời hạn
              </button>
              {" "}
              <button className={TB.plain} type="button">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4.4-1" />
                </svg>
                Ẩn 4 trường
              </button>
            </div>
            <div className="flex gap-1.5 items-center py-2 px-3 border-b border-b-line flex-wrap text-[12.5px]">
              {(chips || []).map((c, i_c) => (
                <span key={i_c} className="inline-flex gap-1.5 items-center h-6.5 pr-1 pl-2.5 rounded-full bg-[#f2f5fc] text-primary font-medium">{c.t}<button className="w-5 h-5 border-0 rounded-full bg-transparent text-primary cursor-pointer [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-none hover:bg-[#dfe6f6]" type="button" aria-label="Gỡ bộ lọc" onClick={c.drop}>×</button></span>
              ))}
              {" "}
              <button className={`${TB_B} h-6.5 text-[12.5px] ${TB_PLAIN}`} type="button">+ Thêm bộ lọc</button>
              {" "}
              <span className="grow" />
              {isMine ? (
                <div className="flex gap-2 items-center ml-auto">
                  <span className="small muted">Xem trước với</span>
                  <div className="segmented grid-cols-[repeat(3,auto)]">
                    {(whoTabs || []).map((w, i_w) => (
                      <button key={i_w} className={`${w.cls} py-0 px-2.5 min-h-7 text-[12.5px]`} type="button" onClick={w.pick}>{w.label}</button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            {isGrid ? (
              <div className="overflow-x-auto" role="grid" aria-label="Lưới công việc">
                <div className={GRID}>
                  <span className={`${TH} p-0 justify-center ${VR} bg-[#f9fafb] text-[#4b5563]`}>#</span>
                  <span className={`${TH} px-2 ${VR2} bg-[#f9fafb] text-[#4b5563]`}>Mã</span>
                  <span className={TH_N}>Tên</span>
                  <span className={TH_N}>Chủ trì</span>
                  <span className={TH_N}>Bắt đầu</span>
                  <span className={TH_N}>Hạn</span>
                  <span className={TH_N}>Trạng thái</span>
                  <span className={TH_N}>Tiến độ</span>
                  {" "}
                  <span className={TH_FX + ' text-[#5b4210]'} title="% thời gian còn lại (công thức)"><i className="inline-flex items-center justify-center w-4 h-4 rounded-[5px] bg-[#efe9d6] text-[#5b4210] text-[11px] italic font-bold flex-none">ƒ</i>Còn %</span>
                  {" "}
                  <span className={fxHeadCls} onClick={toggleEd} title="Bấm để sửa công thức"><i className="inline-flex items-center justify-center w-4 h-4 rounded-[5px] bg-[#efe9d6] text-[#5b4210] text-[11px] italic font-bold flex-none">ƒ</i>Tình trạng thời hạn</span>
                  {" "}
                  <span className={TH_FX + ' text-[#5b4210]'}><i className="inline-flex items-center justify-center w-4 h-4 rounded-[5px] bg-[#efe9d6] text-[#5b4210] text-[11px] italic font-bold flex-none">ƒ</i>Trễ</span>
                  {" "}
                  <span className={TH_N}>Hồ sơ chờ</span>
                </div>
                {(rows || []).map((r, i_r) => (
                  <div key={i_r} className={r.cls} onClick={r.pick}>
                    <span className={`${CELL_F} min-h-9.5 p-0 justify-center ${VR} text-[#9aa1ad] text-[12px] ${r.bg}`} style={{ boxShadow: `inset 3px 0 0 ${r.bar}` }}>{r.i}</span>
                    {" "}
                    <span className={`${CELL_F} min-h-9.5 px-2 ${VR2} font-semibold text-strong text-[12.5px] ${r.bg}`}>{r.id}</span>
                    {" "}
                    <span className={`${CELL} block min-h-9.5 px-2 ${VR} leading-[38px] text-ellipsis text-strong ${r.bg}`} title={r.name}>{r.name}</span>
                    {" "}
                    <span className={`${TD} ${r.bg}`}><i className="not-italic w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{r.av}</i>{r.owner}</span>
                    {" "}
                    <span className={`${TD} ${r.bg}`}>{r.startT}</span>
                    {" "}
                    <span className={`${TD} ${r.bg}`}>{r.dueT}</span>
                    {" "}
                    <span className={`${TD} ${r.bg}`}><span className={ST_PILL} style={{ background: `${r.stBg}`, color: `${r.stFg}` }}>{r.st}</span></span>
                    {" "}
                    <span className={`${TD} ${r.bg}`}>
                      <span className={PBAR + ' h-1.5'}><i className={PBAR_I} style={{ width: `${r.prog}%` }} /></span>
                      <small className="text-[11.5px] text-[#4b5563]">{r.prog}%</small>
                    </span>
                    {" "}
                    <span className={`${TD} justify-end tabular-nums ${r.fxBg}`}>{r.remT}</span>
                    {" "}
                    <span className={`${TD} ${r.fxBg}`}>
                      <span className={ST_PILL} style={{ background: `${r.dsBg}`, color: `${r.dsFg}`, boxShadow: `${r.dsRing}` }}>{r.ds}</span>
                    </span>
                    {" "}
                    <span className={`${TD} justify-end tabular-nums ${r.fxBg}`} style={{ color: `${r.lateColor}` }}>{r.lateT}</span>
                    {" "}
                    <span className={`${TD} ${r.bg}`}>
                      {r.hasPend ? (
                        <span className="inline-flex items-center py-px px-1.5 rounded-md text-[11.5px] bg-[#fdf1dc] text-[#8a5300] font-medium" title="Hồ sơ đang chờ duyệt">{r.pendT}</span>
                      ) : null}
                    </span>
                  </div>
                ))}
                <div className="flex gap-2 items-center flex-wrap py-2 px-3 bg-[#f9fafb] text-[12.5px] text-muted min-w-279">
                  <b className="text-strong">{rowCount}</b>
                  <span>Tiến độ trung bình {avgProg}%</span>
                  <span className="w-px h-5 bg-line my-0 mx-1.5" />
                  {(sumDs || []).map((g, i_g) => (
                    <span key={i_g} className={ST_PILL} style={{ background: `${g.bg}`, color: `${g.fg}` }}>{g.t} · {g.n}</span>
                  ))}
                </div>
              </div>
            ) : null}
            {isMine ? (
              <div className="grid grid-cols-3 gap-3 p-3.5 bg-[#f9fafb]">
                {(cards || []).map((c, i_c) => (
                  <div key={i_c} className="border border-line-strong rounded-[14px] bg-white p-3.5 flex flex-col gap-2">
                    <div className="flex gap-2 items-center text-[12.5px] text-[#4b5563] flex-wrap">
                      <b className="text-strong">{c.id}</b>
                      <span className="grow" />
                      <span className={ST_PILL} style={{ background: `${c.dsBg}`, color: `${c.dsFg}` }}>{c.ds}</span>
                    </div>
                    <h4 className="m-0 text-[14.5px] font-semibold text-strong leading-[1.35]">{c.name}</h4>
                    <div className="flex gap-2 items-center text-[12.5px] text-[#4b5563] flex-wrap"><span>Hạn {c.dueT}</span><span>·</span><span>{c.left}</span></div>
                    <div className="flex gap-2 items-center text-[12.5px] text-[#4b5563] flex-wrap">
                      <span className={PBAR + ' h-1.75'}><i className={PBAR_I} style={{ width: `${c.prog}%` }} /></span>
                      <span>{c.prog}%</span>
                      <span className={ST_PILL} style={{ background: `${c.stBg}`, color: `${c.stFg}` }}>{c.st}</span>
                    </div>
                    {c.hasNote ? (
                      <div className={c.noteCls}>{c.note}</div>
                    ) : null}
                    <div className="flex gap-1.5 flex-wrap mt-0.5">
                      {(c.acts || []).map((a, i_a) => (
                        <button key={i_a} className={a.cls} type="button">{a.t}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
            {isKanban ? (
              <div className="grid grid-cols-6 gap-2 p-3 bg-[#f9fafb] min-h-95 items-start">
                {(cols || []).map((k, i_k) => (
                  <div key={i_k} className="bg-[#f1f3f6] rounded-xl p-2 flex flex-col gap-1.5 min-h-30">
                    <div className="flex gap-1.5 items-center text-[12.5px] font-semibold pt-0.5 pb-1 px-0.5"><span className={ST_PILL} style={{ background: `${k.bg}`, color: `${k.fg}` }}>{k.name}</span><small className="text-muted font-medium">{k.n}</small></div>
                    {(k.cards || []).map((c, i_c) => (
                      <div key={i_c} className="bg-white border border-line-strong rounded-[10px] p-2 flex flex-col gap-1.25 text-[12.5px] cursor-not-allowed" title="Trạng thái do quy trình quản lý, không kéo được">
                        <span className="muted text-[11.5px] font-semibold">{c.id}</span>
                        {" "}
                        <b className="font-semibold text-strong leading-[1.35] text-[12.5px]">{c.name}</b>
                        {" "}
                        <span className="flex gap-1.25 items-center"><i className="not-italic w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{c.av}</i>{c.owner}</span>
                        {" "}
                        <span className={ST_PILL + ' self-start'} style={{ background: `${c.dsBg}`, color: `${c.dsFg}` }}>{c.ds}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : null}
            {isTimeline ? (
              <div className="pt-2.5 pb-6 px-3 grid grid-cols-[250px_minmax(0,1fr)] gap-0">
                <div className={TLH + ' border-r border-r-line'}><span className={TLH_S}>Công việc</span></div>
                <div className={TLH}>
                  {(months || []).map((m, i_m) => (
                    <span key={i_m} className={TLH_S + ' pl-1.5 border-l border-l-line-strong'} style={{ left: `${m.l}%` }}>{m.t}</span>
                  ))}
                </div>
                <div className="border-r border-r-line">
                  {(tlRows || []).map((r, i_r) => (
                    <div key={i_r} className="h-9.5 flex items-center gap-2 text-[12.5px] border-b border-b-[#f1f2f5] whitespace-nowrap overflow-hidden pr-2">
                      <span className="muted text-[11.5px] font-semibold w-13.5 flex-none">{r.id}</span>
                      <b className="font-medium text-strong overflow-hidden text-ellipsis" title={r.name}>{r.name}</b>
                    </div>
                  ))}
                </div>
                <div className="relative">
                  <div className="absolute top-0 bottom-0 w-0 border-l-2 border-l-primary z-[2]" style={{ left: `${todayL}%` }}><span className="absolute -bottom-4.75 left-1 text-[11px] text-primary font-semibold bg-white px-0.75 whitespace-nowrap">Hôm nay 04/12</span></div>
                  {(tlRows || []).map((r, i_r) => (
                    <div key={i_r} className="relative h-9.5 border-b border-b-[#f1f2f5]">
                      {(r.segs || []).map((g, i_g) => (
                        <div key={i_g} className={g.cls} title={g.tip} style={{ left: `${g.l}%`, width: `${g.w}%` }}>{g.t}</div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_350px] gap-3.5 items-start">
            <div className="border border-line-strong rounded-[14px] bg-white [box-shadow:0_10px_28px_rgb(16_24_40_/_.08)] flex flex-col">
              <div className="flex gap-2.5 items-center py-3 px-3.5 border-b border-b-line flex-wrap">
                <span className="min-w-55 h-8.5 border border-line-strong rounded-[9px] py-0 px-2.5 inline-flex items-center gap-1.5 text-[13.5px] bg-white text-strong">Tình trạng thời hạn</span>
                {" "}
                <span className="h-8.5 border border-line-strong rounded-[9px] py-0 px-2.5 inline-flex items-center gap-1.5 text-[13.5px] bg-white text-strong"><i className="inline-flex items-center justify-center w-4 h-4 rounded-[5px] bg-[#efe9d6] text-[#5b4210] text-[11px] italic font-bold flex-none">ƒ</i>Công thức</span>
                {" "}
                <span className="grow" />
                {" "}
                <button className="btn sm ghost" type="button">Hủy</button>
                <button className="btn sm primary" type="button">Lưu</button>
              </div>
              <div className="py-3 px-3.5 flex flex-col gap-3">
                <pre className="m-0 py-2.5 px-0 bg-[#fbfbfc] border border-line-strong rounded-[10px] font-mono text-[12.5px] leading-[1.75] overflow-x-auto" aria-label="Công thức">
                  {(fLines || []).map((l, i_l) => (
                    <span key={i_l} className={l.cls}>
                      <i className="inline-block w-7.5 text-right pr-2.5 text-[#b4bac4] not-italic flex-none select-none">{l.n}</i>
                      {(l.toks || []).map((k, i_k) => (
                        <span key={i_k} className={k.c}>{k.t}</span>
                      ))}
                    </span>
                  ))}
                </pre>
                <div className="row-between text-[12.5px]">
                  <span className="muted">Kết quả: văn bản · Tô màu theo giá trị</span>
                  <span className="flex gap-1 flex-wrap">
                    {(dsLegend || []).map((g, i_g) => (
                      <span key={i_g} className={ST_PILL} style={{ background: `${g.bg}`, color: `${g.fg}` }}>{g.t}</span>
                    ))}
                  </span>
                </div>
                <p className="text-[12px] font-semibold text-muted m-0">Trường công thức được dùng</p>
                <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-y-1 gap-x-2.5 text-[12px] items-baseline">
                  <span className="muted"><i className="inline-flex items-center justify-center w-4 h-4 rounded-[5px] bg-[#efe9d6] text-[#5b4210] text-[11px] italic font-bold flex-none">ƒ</i> % thời gian còn lại</span>
                  <code className={AUX_CODE}>
                    {"if(date_diff('dd', field('Bắt đầu'), field('Hạn')) <= 0, 0, least(100, greatest(0, round(date_diff('dd', today(), field('Hạn')) * 100 / date_diff('dd', field('Bắt đầu'), field('Hạn')), 2))))"}
                  </code>
                  {" "}
                  <span className="muted"><i className="inline-flex items-center justify-center w-4 h-4 rounded-[5px] bg-[#efe9d6] text-[#5b4210] text-[11px] italic font-bold flex-none">ƒ</i> Ngưỡng cảnh báo</span>
                  <code className={AUX_CODE}>unit_setting('Ngưỡng cảnh báo')</code>
                  {" "}
                  <span className="muted"><i className="inline-flex items-center justify-center w-4 h-4 rounded-[5px] bg-[#efe9d6] text-[#5b4210] text-[11px] italic font-bold flex-none">ƒ</i> Số ngày trễ</span>
                  <code className={AUX_CODE}>
                    if(field('Trạng thái') = 'Đã hủy', 0, greatest(0, date_diff('dd', field('Hạn'), if(field('Trạng thái') = 'Hoàn thành', todate(field('Hoàn thành lúc')), today()))))
                  </code>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <div className="border border-line rounded-[14px] bg-white p-3.5 flex flex-col gap-2.5">
                <h3 className="m-0 text-[14.5px] font-semibold text-strong">Ngưỡng cảnh báo · Phòng Tổng hợp</h3>
                <span className="small muted">Cài đặt gói theo đơn vị, đang kế thừa 25% của Công ty Demo. Xem trước các dòng đổi tình trạng trước khi lưu.</span>
                <div className="grid grid-cols-[repeat(4,1fr)] gap-0.5 p-0.75 bg-[#f2f3f5] rounded-xl" role="radiogroup" aria-label="Ngưỡng cảnh báo">
                  {(thrs || []).map((t, i_t) => (
                    <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}<small className="text-[10.5px] text-[#9aa1ad] font-medium">{t.sub}</small></button>
                  ))}
                </div>
                <ul className="list-none m-0 p-0 flex flex-col gap-1.5 text-[12.5px]">
                  {(diffs || []).map((d, i_d) => (
                    <li key={i_d} className="flex flex-wrap gap-1.25 items-center py-1.75 px-2.25 rounded-[9px] bg-[#f9fafb]">
                      <b className="text-strong">{d.id}</b>
                      <span className={ST_PILL} style={{ background: `${d.aBg}`, color: `${d.aFg}` }}>{d.a}</span>
                      <span className="muted">→</span>
                      <span className={ST_PILL} style={{ background: `${d.bBg}`, color: `${d.bFg}` }}>{d.b}</span>
                      <small className="muted w-full">{d.why}</small>
                    </li>
                  ))}
                </ul>
                {noDiff ? (
                  <div className="text-[12.5px] leading-[1.6] text-fg bg-[#f9fafb] rounded-[10px] py-2.25 px-2.75">{noDiffText}</div>
                ) : null}
                {thrChanged ? (
                  <div className="row-between">
                    <span className="small muted">Luồng Nhắc hạn dùng giá trị mới từ lần quét kế tiếp.</span>
                    <button className="btn sm primary" type="button">Đặt riêng cho phòng</button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
          <b className="text-[14.5px] text-strong">Bảng liên kết với Công việc</b>
          <div className="grid grid-cols-4 gap-2.5">
            {(links || []).map((l, i_l) => (
              <div key={i_l} className="border border-line rounded-xl bg-white py-2.5 px-3 flex flex-col gap-1 text-[12.5px] text-[#4b5563]"><b className="text-strong text-[13px] flex gap-1.5 items-center">{l.t}</b><span className="text-[11px] text-muted bg-bg rounded-md py-px px-1.5 self-start">{l.rel}</span><span>{l.d}</span><span className="text-primary">{l.to}</span></div>
            ))}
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
