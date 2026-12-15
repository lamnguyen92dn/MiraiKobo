import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, HelpTip, Icon, IC } from "../shared/ui.jsx";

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
// Trạng thái của việc và Tình trạng thời hạn: màu theo trạng thái nghiệp vụ.
const ST = { 'Nháp': 'chip-plain', 'Chờ duyệt': 'chip-info', 'Đang thực hiện': 'chip-info', 'Chờ duyệt hoàn thành': 'chip-warn', 'Hoàn thành': 'chip-ok', 'Đã hủy': 'chip-plain text-muted' };
const DS = { 'Bình thường': 'chip-ok', 'Sắp hết thời lượng': 'chip-warn', 'Quá hạn': 'chip-err', 'Hoàn thành muộn': 'chip-err ring-1 ring-inset ring-error-line', 'Đã kết thúc': 'chip-plain' };
// Vạch màu ở đầu dòng theo tình trạng.
const BAR = { 'Bình thường': 'var(--success)', 'Sắp hết thời lượng': 'var(--ds-warning-solid)', 'Quá hạn': 'var(--error)', 'Hoàn thành muộn': 'var(--error)', 'Đã kết thúc': 'var(--border-strong)' };
const chip = (cls) => 'chip whitespace-nowrap ' + cls;
// Nút trên thanh công cụ: kiểu xem đang chọn, công cụ đang bật.
const VIEW_B = 'btn ghost sm';
const VIEW_ON = 'btn ghost sm bg-primary-50 text-primary font-semibold';
const TOOL_ON = 'btn ghost sm text-primary';
// Dấu ƒ của trường công thức.
const FX = 'inline-flex items-center justify-center w-4 h-4 rounded-sm bg-sunken text-subtle text-xs italic font-semibold flex-none';
// Thanh tiến độ (chiều cao đặt riêng ở từng chỗ).
const PBAR = 'flex-1 rounded-full bg-sunken overflow-hidden min-w-6';
const PBAR_I = 'block h-full rounded-full bg-primary';
// Đoạn trên dòng thời gian theo tình trạng; late là phần trễ, ext là phần xin gia hạn.
const SEG_B = 'absolute top-2.5 h-5 rounded-sm text-xs flex items-center px-1.5 whitespace-nowrap overflow-hidden border';
const SEG = {
  ok: 'bg-success-bg text-success border-success-line',
  near: 'bg-warning-bg text-warning border-warning-line',
  over: 'bg-error-bg text-error border-error-line',
  end: 'bg-sunken text-muted border-line',
  late: 'bg-error-line text-error border-error-line',
  ext: 'bg-white border-dashed border-primary text-primary'
};
const AV = 'w-5.5 h-5.5 rounded-full bg-primary-100 text-primary text-xs font-semibold inline-flex items-center justify-center flex-none';
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const H2 = 'm-0 text-sm font-semibold text-strong';
const AUX_CODE = 'font-mono text-xs text-subtle [word-break:break-word]';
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
const TABLES = [['Công việc', '21'], ['Loại việc', '4'], ['Phiên bản công việc', '8']];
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
    if (m[1]) out.push({ t: m[1], c: 'text-strong font-medium' });
    else if (m[2]) out.push({ t: m[2], c: 'text-success' });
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

const HELP = (
  <>
    <h3>Bảng Công việc</h3>
    <p>Công việc giao cho các phòng: người chủ trì, hạn, tiến độ và tình trạng thời hạn. Bảng của gói khác (Dự án, Báo cáo tuần, Hồ sơ K) mở ở màn của gói đó.</p>
    <p>Trạng thái chỉ đổi qua quy trình: ô Trạng thái trên lưới chỉ đọc, thẻ ở kiểu xem Theo trạng thái không kéo được.</p>
    <h3>Tình trạng thời hạn</h3>
    <p>Bấm tiêu đề cột ƒ Tình trạng thời hạn để mở hoặc đóng trình soạn công thức. Công thức kiểm theo thứ tự:</p>
    <ol>
      <li>Đã hủy: Đã kết thúc.</li>
      <li>Hoàn thành sau Hạn: Hoàn thành muộn (vẫn đếm là quá hạn).</li>
      <li>Hoàn thành: Đã kết thúc.</li>
      <li>Hôm nay sau Hạn: Quá hạn.</li>
      <li>% thời gian còn lại không quá Ngưỡng cảnh báo: Sắp hết thời lượng; còn lại: Bình thường.</li>
    </ol>
    <p>% thời gian còn lại: Hạn không sau Bắt đầu thì 0; kẹp trong 0 đến 100, làm tròn 2 chữ số.</p>
    <h3>Ngưỡng cảnh báo</h3>
    <p>Là cài đặt gói theo đơn vị. Chọn một mức chỉ xem trước các dòng đổi tình trạng, chưa ghi. "Đặt riêng cho phòng" ghi giá trị cho phòng; đơn vị con chưa đặt riêng kế thừa giá trị mới.</p>
    <h3>Phạm vi dòng</h3>
    <p>Người xem thấy việc của đơn vị mình và cấp dưới. Chuyên viên chỉ thấy việc mình là Chủ trì hoặc Phối hợp.</p>
  </>
);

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
      st: t.st, stCls: chip(ST[t.st]), prog: t.prog,
      remT: num(remPct(t)) + '%',
      ds: t.ds, dsCls: chip(DS[t.ds]),
      lateT: String(ld), lateCls: ld > 0 ? 'text-error font-medium' : 'text-muted',
      pendT: t.pend ? t.pendT : '', hasPend: !!t.pend,
      bar: BAR[t.ds],
      on: t.i === s.sel,
      cls: 'clickable cursor-pointer ' + (t.i === s.sel ? 'bg-primary-50' : late ? 'bg-error-bg' : ''),
      pick: () => setState({ sel: t.i })
    };
  });
  const sumDs = Object.keys(DS).map((k) => ({ t: k, n: String(all.filter((t) => t.ds === k).length), cls: chip(DS[k]) })).filter((g) => g.n !== '0');
  const mineTasks = all.filter((t) => t.owner === s.who);
  const cards = mineTasks.map((t) => {
    let note = '', warn = false, acts = [];
    const left = days(TODAY, t.due);
    if (t.st === 'Đang thực hiện') {
      acts = [{ t: 'Báo cáo tuần', cls: 'btn sm' }];
      if (t.ext) { note = 'Hồ sơ gia hạn GH-0034 (đề nghị hạn ' + dm(t.ext) + ') đang chờ Nguyễn Văn An duyệt.'; warn = true; }
      else acts.push({ t: 'Xin gia hạn', cls: 'btn sm' });
      acts.push({ t: 'Báo hoàn thành', cls: 'btn sm primary' });
    } else if (t.st === 'Chờ duyệt hoàn thành') { note = 'Đã báo hoàn thành 03/12, chờ Nguyễn Văn An duyệt và chấm sao.'; warn = true; acts = [{ t: 'Xem hồ sơ', cls: 'btn sm' }]; }
    else if (t.st === 'Chờ duyệt') { note = 'Đề xuất đang chờ lãnh đạo duyệt.'; acts = [{ t: 'Xem đề xuất', cls: 'btn sm' }]; }
    else if (t.st === 'Hoàn thành') { note = 'Đã duyệt 29/11 · ★★★★☆ · xong sau hạn ' + lateDays(t) + ' ngày.'; acts = [{ t: 'Xem đánh giá', cls: 'btn sm' }]; }
    else { note = 'Đã hủy 15/10, lý do: gộp vào quy chế văn thư mới.'; }
    const leftT = t.st === 'Hoàn thành' || t.st === 'Đã hủy' ? 'đã kết thúc' : TODAY < t.start ? 'bắt đầu ' + dm(t.start) : left < 0 ? 'trễ ' + (-left) + ' ngày' : 'còn ' + left + ' ngày (' + num(remPct(t)) + '%)';
    return { id: t.id, name: t.name, dueT: dm(t.due), left: leftT, prog: t.prog, st: t.st, stCls: chip(ST[t.st]), ds: t.ds, dsCls: chip(DS[t.ds]), note, hasNote: !!note, noteCls: 'text-xs ' + (warn ? 'text-warning' : 'text-muted'), acts };
  });
  const cols = Object.keys(ST).map((name) => {
    const list = all.filter((t) => t.st === name);
    return { name, cls: chip(ST[name]), n: String(list.length), cards: list.map((t) => ({ id: t.id, name: t.name, owner: t.owner, av: t.av, ds: t.ds, dsCls: chip(DS[t.ds]) })) };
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
  const fLines = FORMULA.map((line, i) => ({ n: String(i + 1), toks: tokenize(line) }));
  const diffs = [];
  TASKS.forEach((t) => {
    const a = OUT[branch(t, SAVED)], b = OUT[branch(t, thr)];
    if (a !== b) diffs.push({ id: t.id, a, b, aCls: chip(DS[a]), bCls: chip(DS[b]), why: 'Còn ' + num(remPct(t)) + '% thời gian, ' + (b === 'Sắp hết thời lượng' ? '≤ ' : '> ') + thr + '%' });
  });
  const near = all.filter((t) => t.ds === 'Sắp hết thời lượng').map((t) => t.id.replace('-', '‑'));
  const noDiffText = thr === SAVED
    ? 'Đang dùng ' + SAVED + '%. ' + near.length + ' việc Sắp hết thời lượng: ' + near.join(', ') + '.'
    : 'Không dòng nào đổi tình trạng ở ngưỡng ' + thr + '%.';
  return {
    nav: NAV,
    tables: TABLES.map(([name, n], i) => ({ name, n, on: i === 0 })),
    views: VIEWS.map(([k, label, d]) => ({ k, label, d, on: s.view === k, pick: () => setState({ view: k }) })),
    filterLabel: 'Lọc ' + (s.chips.length + (s.view === 'mine' ? 1 : 0)),
    chips: s.chips.concat(s.view === 'mine' ? ['Chủ trì hoặc Phối hợp là Người đang xem'] : []).map((t) => ({ t, drop: () => setState({ chips: s.chips.filter((x) => x !== t) }) })),
    isGrid: s.view === 'grid', isMine: s.view === 'mine', isKanban: s.view === 'kanban', isTimeline: s.view === 'timeline',
    whoTabs: WHO.map((w) => ({ label: w, on: s.who === w, pick: () => setState({ who: w }) })),
    ed: s.ed, toggleEd: () => setState({ ed: !s.ed }), closeEd: () => setState({ ed: false }),
    rows, rowCount: all.length + ' dòng', avgProg: String(Math.round(all.reduce((a, t) => a + t.prog, 0) / all.length)), sumDs,
    cards, cols,
    months: [{ t: 'Tháng 10', l: 0 }, { t: 'Tháng 11', l: pos(D(1, 11)) }, { t: 'Tháng 12', l: pos(D(1, 12)) }],
    tlRows, todayL: pos(TODAY + DAY / 2),
    fLines,
    dsLegend: Object.keys(DS).map((t) => ({ t, cls: chip(DS[t]) })),
    thrs: THRS.map((v) => ({ label: v + '%', sub: v === SAVED ? 'đang dùng' : v === thr ? 'xem trước' : '', on: v === thr, pick: () => setState({ thr: v }) })),
    diffs, noDiff: diffs.length === 0, noDiffText, thrChanged: thr !== SAVED,
    links: LINKS
  };
}

export default function GvData() {
  const { nav, tables, views, filterLabel, chips, isMine, whoTabs, isGrid, ed, toggleEd, closeEd, rows, rowCount, avgProg, sumDs, cards, isKanban, cols, isTimeline, months, tlRows, todayL, fLines, dsLegend, thrs, diffs, noDiff, noDiffText, thrChanged, links } = useGvData();
  return (
    <Shell nav={nav} who={{ av: "NA", name: "Nguyễn Văn An", sub: "Trưởng phòng · Phòng Tổng hợp" }} badge="chip">
      <main className="content">
        <div className="page gap-4">
          <PageHeader
            crumbs={["Giao việc"]}
            title="Công việc"
            status={<Badge>Thuộc gói Giao việc</Badge>}
            help={HELP}
            actions={
              <>
                <button className="btn" type="button"><Icon d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />Quyền</button>
                <button className="btn primary" type="button"><Icon d={IC.plus} />Giao việc</button>
              </>
            }
            tabs={
              <div className="tabs" role="tablist" aria-label="Các bảng của gói Giao việc">
                {(tables || []).map((t) => (
                  <button key={t.name} className={t.on ? "on" : ""} type="button" role="tab" aria-selected={t.on}>
                    {t.name}<span className="tab-count" aria-label={`${t.n} trường`}>{t.n}</span>
                  </button>
                ))}
              </div>
            }
          />
          <section className={PANEL}>
            <div className="flex gap-1 items-center px-3 py-2 border-b border-line flex-wrap" role="toolbar" aria-label="Kiểu xem và công cụ">
              {(views || []).map((v) => (
                <button key={v.k} className={v.on ? VIEW_ON : VIEW_B} type="button" aria-pressed={v.on} onClick={v.pick}><Icon d={v.d} size={14} />{v.label}</button>
              ))}
              <span className="w-px h-5 bg-line mx-1.5" aria-hidden="true" />
              <button className={TOOL_ON} type="button"><Icon d="M4 5h16l-6 8v5l-4 2v-7z" size={14} />{filterLabel}</button>
              <button className={TOOL_ON} type="button"><Icon d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" size={14} />Sắp xếp 1</button>
              <button className={TOOL_ON} type="button"><Icon d="M12 3a9 9 0 1 0 9 9M12 3v9h9" size={14} />Tô màu: Tình trạng thời hạn</button>
              <button className={VIEW_B} type="button"><Icon d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4.4-1" size={14} />Ẩn 4 trường</button>
            </div>
            <div className="flex gap-1.5 items-center px-3 py-2 border-b border-line flex-wrap text-xs">
              {(chips || []).map((c) => (
                <span key={c.t} className="inline-flex gap-1 items-center h-6 pl-2 pr-0.5 rounded-md bg-primary-50 text-primary font-medium">
                  {c.t}
                  <button className="w-5 h-5 p-0 border-0 bg-transparent cursor-pointer inline-flex items-center justify-center rounded-sm text-primary hover:bg-primary-100" type="button" aria-label={`Gỡ bộ lọc ${c.t}`} onClick={c.drop}><Icon d={IC.x} size={12} /></button>
                </span>
              ))}
              <button className="btn ghost sm" type="button"><Icon d={IC.plus} size={14} />Thêm bộ lọc</button>
              {isMine ? (
                <div className="flex gap-2 items-center ml-auto">
                  <span className="text-sm text-muted">Xem trước với</span>
                  <div className="segmented" role="radiogroup" aria-label="Xem trước với">
                    {(whoTabs || []).map((w) => (
                      <button key={w.label} className={w.on ? "on" : ""} type="button" role="radio" aria-checked={w.on} onClick={w.pick}>{w.label}</button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            {isGrid ? (
              <div className="overflow-x-auto">
                <table className="table small w-full table-fixed min-w-[1060px]" aria-label="Lưới công việc">
                  <colgroup>
                    <col className="w-8" /><col className="w-18" /><col /><col className="w-34" /><col className="w-15" /><col className="w-14" /><col className="w-41" /><col className="w-20" /><col className="w-18" /><col className="w-40" /><col className="w-12" /><col className="w-24" />
                  </colgroup>
                  <thead>
                    <tr>
                      <th className="text-center">#</th>
                      <th className="text-left">Mã</th>
                      <th className="text-left">Tên</th>
                      <th className="text-left">Chủ trì</th>
                      <th className="text-left">Bắt đầu</th>
                      <th className="text-left">Hạn</th>
                      <th className="text-left">Trạng thái</th>
                      <th className="text-left">Tiến độ</th>
                      <th className="text-right"><span className="inline-flex items-center gap-1"><i className={FX} aria-label="Công thức">ƒ</i>Còn %</span></th>
                      <th className={`text-left ${ed ? 'shadow-[inset_0_-2px_0_var(--primary)]' : ''}`}>
                        <button className={`inline-flex items-center gap-1 p-0 border-0 bg-transparent [font:inherit] cursor-pointer ${ed ? 'text-primary' : 'text-muted hover:text-strong'}`} type="button" aria-expanded={ed} onClick={toggleEd} title="Bấm để sửa công thức"><i className={FX} aria-label="Công thức">ƒ</i>Tình trạng thời hạn</button>
                      </th>
                      <th className="text-right"><span className="inline-flex items-center gap-1"><i className={FX} aria-label="Công thức">ƒ</i>Trễ</span></th>
                      <th className="text-left">Hồ sơ chờ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(rows || []).map((r) => (
                      <tr key={r.id} className={r.cls} onClick={r.pick}>
                        <td className="text-center text-xs text-muted tabular-nums" style={{ boxShadow: `inset 3px 0 0 ${r.bar}` }}>{r.i}</td>
                        <td className="font-medium text-strong tabular-nums whitespace-nowrap">{r.id}</td>
                        <td className="truncate text-strong" title={r.name}>{r.name}</td>
                        <td><span className="flex items-center gap-1.5 whitespace-nowrap overflow-hidden"><i className={`not-italic ${AV}`}>{r.av}</i><span className="truncate">{r.owner}</span></span></td>
                        <td className="tabular-nums">{r.startT}</td>
                        <td className="tabular-nums">{r.dueT}</td>
                        <td><span className={r.stCls}>{r.st}</span></td>
                        <td>
                          <span className="flex items-center gap-1.5">
                            <span className={PBAR + ' h-1.5'}><i className={PBAR_I} style={{ width: `${r.prog}%` }} /></span>
                            <span className="text-xs text-subtle tabular-nums w-8 text-right">{r.prog}%</span>
                          </span>
                        </td>
                        <td className="text-right tabular-nums">{r.remT}</td>
                        <td><span className={r.dsCls}>{r.ds}</span></td>
                        <td className={`text-right tabular-nums ${r.lateCls}`}>{r.lateT}</td>
                        <td>{r.hasPend ? <span className="chip chip-warn" title="Hồ sơ đang chờ duyệt">{r.pendT}</span> : null}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex gap-2 items-center flex-wrap px-3 py-2 border-t border-line bg-subtle-bg text-xs text-muted">
                  <b className="text-strong font-semibold">{rowCount}</b>
                  <span>Tiến độ trung bình {avgProg}%</span>
                  <span className="w-px h-4 bg-line mx-1" aria-hidden="true" />
                  {(sumDs || []).map((g) => (
                    <span key={g.t} className={g.cls}>{g.t} · {g.n}</span>
                  ))}
                </div>
              </div>
            ) : null}
            {isMine ? (
              <div className="grid grid-cols-3 gap-3 p-3 bg-subtle-bg rounded-b-lg">
                {(cards || []).map((c) => (
                  <article key={c.id} className="border border-line rounded-lg bg-white p-3 flex flex-col gap-2">
                    <div className="flex gap-2 items-center text-xs">
                      <b className="font-medium text-strong tabular-nums">{c.id}</b>
                      <span className={`${c.dsCls} ml-auto`}>{c.ds}</span>
                    </div>
                    <h3 className="m-0 text-sm font-semibold text-strong">{c.name}</h3>
                    <div className="flex gap-1.5 items-center text-xs text-subtle flex-wrap"><span className="tabular-nums">Hạn {c.dueT}</span><span aria-hidden="true">·</span><span>{c.left}</span></div>
                    <div className="flex gap-2 items-center text-xs text-subtle">
                      <span className={PBAR + ' h-1.5'}><i className={PBAR_I} style={{ width: `${c.prog}%` }} /></span>
                      <span className="tabular-nums">{c.prog}%</span>
                      <span className={c.stCls}>{c.st}</span>
                    </div>
                    {c.hasNote ? <p className={`m-0 ${c.noteCls}`}>{c.note}</p> : null}
                    {(c.acts || []).length ? (
                      <div className="flex gap-1.5 flex-wrap pt-2 border-t border-line">
                        {(c.acts || []).map((a) => (
                          <button key={a.t} className={a.cls} type="button">{a.t}</button>
                        ))}
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : null}
            {isKanban ? (
              <div className="grid grid-cols-6 gap-2 p-3 bg-subtle-bg rounded-b-lg min-h-95 items-start">
                {(cols || []).map((k) => (
                  <div key={k.name} className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex gap-1.5 items-center px-0.5 pb-1"><span className={k.cls}>{k.name}</span><span className="text-xs text-muted tabular-nums">{k.n}</span></div>
                    {k.cards.length ? null : <span className="px-0.5 text-xs text-muted">Không có việc</span>}
                    {(k.cards || []).map((c) => (
                      <div key={c.id} className="bg-white border border-line rounded-md p-2 flex flex-col gap-1.5 text-xs cursor-not-allowed" title="Trạng thái do quy trình quản lý, không kéo được">
                        <span className="text-muted font-medium tabular-nums">{c.id}</span>
                        <b className="font-medium text-strong text-sm leading-[1.35]">{c.name}</b>
                        <span className="flex gap-1.5 items-center text-subtle"><i className={`not-italic ${AV}`}>{c.av}</i>{c.owner}</span>
                        <span className={`${c.dsCls} self-start`}>{c.ds}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : null}
            {isTimeline ? (
              <div className="pt-2 pb-7 px-3 grid grid-cols-[250px_minmax(0,1fr)]">
                <div className="relative h-7 border-b border-line border-r"><span className="absolute top-1.5 text-xs text-muted font-medium">Công việc</span></div>
                <div className="relative h-7 border-b border-line">
                  {(months || []).map((m) => (
                    <span key={m.t} className="absolute top-1.5 h-5 pl-1.5 border-l border-line-strong text-xs text-muted font-medium" style={{ left: `${m.l}%` }}>{m.t}</span>
                  ))}
                </div>
                <div className="border-r border-line">
                  {(tlRows || []).map((r) => (
                    <div key={r.id} className="h-10 flex items-center gap-2 text-sm border-b border-line whitespace-nowrap overflow-hidden pr-2">
                      <span className="text-xs text-muted font-medium tabular-nums w-14 flex-none">{r.id}</span>
                      <span className="text-strong truncate" title={r.name}>{r.name}</span>
                    </div>
                  ))}
                </div>
                <div className="relative">
                  <div className="absolute top-0 bottom-0 w-0 border-l-2 border-primary z-[2]" style={{ left: `${todayL}%` }}><span className="absolute -bottom-5 left-1 text-xs text-primary font-semibold bg-white px-1 whitespace-nowrap">Hôm nay 04/12</span></div>
                  {(tlRows || []).map((r) => (
                    <div key={r.id} className="relative h-10 border-b border-line">
                      {(r.segs || []).map((g, i_g) => (
                        <div key={i_g} className={g.cls} title={g.tip} style={{ left: `${g.l}%`, width: `${g.w}%` }}>{g.t}</div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
          <div className={`grid gap-4 items-start ${ed ? 'grid-cols-[minmax(0,1fr)_360px]' : 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'}`}>
            {ed ? (
              <section className={PANEL + ' flex flex-col'} aria-label="Trình soạn công thức">
                <div className="flex gap-2 items-center px-4 py-3 border-b border-line flex-wrap">
                  <input className="input w-56" type="text" value="Tình trạng thời hạn" readOnly aria-label="Tên trường" />
                  <span className="inline-flex items-center gap-1.5 h-8 px-2.5 border border-line-strong rounded-md text-sm text-strong"><i className={FX}>ƒ</i>Công thức</span>
                  <button className="btn ghost sm ml-auto" type="button" onClick={closeEd}>Hủy</button>
                  <button className="btn sm primary" type="button">Lưu</button>
                </div>
                <div className="p-4 flex flex-col gap-3">
                  <pre className="m-0 py-2.5 bg-subtle-bg border border-line rounded-md font-mono text-xs leading-[1.75] overflow-x-auto" aria-label="Công thức">
                    {(fLines || []).map((l) => (
                      <span key={l.n} className="flex whitespace-pre pr-3">
                        <i className="inline-block w-8 text-right pr-2.5 text-faint not-italic flex-none select-none">{l.n}</i>
                        {(l.toks || []).map((k, i_k) => (
                          <span key={i_k} className={k.c}>{k.t}</span>
                        ))}
                      </span>
                    ))}
                  </pre>
                  <div className="flex items-center gap-3 flex-wrap text-xs">
                    <span className="text-muted">Kết quả: văn bản · Tô màu theo giá trị</span>
                    <span className="flex gap-1 flex-wrap ml-auto">
                      {(dsLegend || []).map((g) => (
                        <span key={g.t} className={g.cls}>{g.t}</span>
                      ))}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-line flex flex-col gap-2">
                    <h3 className="m-0 text-sm font-semibold text-strong">Trường công thức được dùng</h3>
                    <dl className="m-0 grid grid-cols-[160px_minmax(0,1fr)] gap-y-1.5 gap-x-3 text-xs items-baseline">
                      <dt className="text-subtle flex items-center gap-1.5"><i className={FX}>ƒ</i>% thời gian còn lại</dt>
                      <dd className={`m-0 ${AUX_CODE}`}>
                        {"if(date_diff('dd', field('Bắt đầu'), field('Hạn')) <= 0, 0, least(100, greatest(0, round(date_diff('dd', today(), field('Hạn')) * 100 / date_diff('dd', field('Bắt đầu'), field('Hạn')), 2))))"}
                      </dd>
                      <dt className="text-subtle flex items-center gap-1.5"><i className={FX}>ƒ</i>Ngưỡng cảnh báo</dt>
                      <dd className={`m-0 ${AUX_CODE}`}>unit_setting('Ngưỡng cảnh báo')</dd>
                      <dt className="text-subtle flex items-center gap-1.5"><i className={FX}>ƒ</i>Số ngày trễ</dt>
                      <dd className={`m-0 ${AUX_CODE}`}>
                        if(field('Trạng thái') = 'Đã hủy', 0, greatest(0, date_diff('dd', field('Hạn'), if(field('Trạng thái') = 'Hoàn thành', todate(field('Hoàn thành lúc')), today()))))
                      </dd>
                    </dl>
                  </div>
                </div>
              </section>
            ) : null}
            <section className={PANEL + ' p-4 flex flex-col gap-3'}>
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <h2 className={H2}>Ngưỡng cảnh báo · Phòng Tổng hợp</h2>
                  <HelpTip label="Về ngưỡng cảnh báo" align="end">Cài đặt gói theo đơn vị. Chọn một mức để xem trước các dòng đổi tình trạng trước khi lưu.</HelpTip>
                </div>
                <span className="text-xs text-muted">Kế thừa 25% của Công ty Demo</span>
              </div>
              <div className="segmented" role="radiogroup" aria-label="Ngưỡng cảnh báo">
                {(thrs || []).map((t) => (
                  <button key={t.label} className={`${t.on ? 'on' : ''} min-h-10 flex flex-col items-center justify-center leading-[1.2] font-medium tabular-nums`} type="button" role="radio" aria-checked={t.on} onClick={t.pick}>
                    {t.label}
                    {t.sub ? <small className="text-xs text-muted font-normal">{t.sub}</small> : null}
                  </button>
                ))}
              </div>
              {diffs.length ? (
                <ul className="list-none m-0 p-0 flex flex-col text-xs">
                  {(diffs || []).map((d) => (
                    <li key={d.id} className="flex flex-wrap gap-1.5 items-center py-2 border-t border-line first:border-t-0">
                      <b className="font-medium text-strong tabular-nums">{d.id}</b>
                      <span className={d.aCls}>{d.a}</span>
                      <span className="text-muted" aria-hidden="true">→</span>
                      <span className={d.bCls}>{d.b}</span>
                      <span className="w-full text-muted">{d.why}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {noDiff ? <p className="m-0 text-sm text-fg">{noDiffText}</p> : null}
              {thrChanged ? (
                <div className="flex flex-col gap-2 pt-3 border-t border-line">
                  <span className="text-xs text-muted">Luồng Nhắc hạn dùng giá trị mới từ lần quét kế tiếp.</span>
                  <button className="btn sm primary self-start" type="button">Đặt riêng cho phòng</button>
                </div>
              ) : null}
            </section>
          </div>
          <section className={PANEL}>
            <div className="flex items-center gap-2 px-4 py-3 border-b border-line"><h2 className={H2}>Bảng liên kết với Công việc</h2><span className="text-xs text-muted tabular-nums">{links.length}</span></div>
            <table className="table w-full">
              <thead>
                <tr>
                  <th className="text-left w-48">Bảng</th>
                  <th className="text-left w-40">Quan hệ</th>
                  <th className="text-left">Nội dung</th>
                  <th className="text-left w-[30%]">Tác động</th>
                </tr>
              </thead>
              <tbody>
                {(links || []).map((l) => (
                  <tr key={l.t}>
                    <td className="font-medium text-strong">{l.t}</td>
                    <td><span className="chip chip-plain">{l.rel}</span></td>
                    <td className="text-subtle">{l.d}</td>
                    <td className="text-subtle">{l.to}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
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
