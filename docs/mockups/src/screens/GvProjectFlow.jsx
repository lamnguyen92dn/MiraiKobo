import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, HelpTip, Stepper, ConfirmDialog, EmptyState, Toast, Icon, IC } from "../shared/ui.jsx";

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
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Chip trạng thái theo màu.
const CHIP = {
  blue: 'chip chip-info',
  amber: 'chip chip-warn',
  red: 'chip chip-err',
  green: 'chip chip-ok',
  gray: 'chip chip-plain'
};
// Khung, đầu khung, tiêu đề khối; phần tiếp theo trong khung tách bằng đường kẻ.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PH = 'flex items-center gap-2 px-4 py-3 border-b border-line';
const HD = 'm-0 text-sm font-semibold text-strong';
const SEC = 'flex flex-col gap-3 px-4 py-4 border-t border-line';
// Bảng trong khung: cột đầu và cột cuối thẳng lề 16px với nội dung khung.
const TBL = 'table small w-full table-fixed [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4';
// Trường của biểu mẫu: nhãn trên, giá trị dưới.
const FLD = 'flex flex-col gap-1 min-w-0';
const LBL = 'text-sm font-medium text-fg flex gap-1.5 items-center flex-wrap';
// Ô hiển thị giá trị: thường, chỉ đọc, lỗi, đang sửa được.
const VAL_B = 'input h-auto min-h-8 py-1.5 leading-[1.5] whitespace-normal';
const VAL = {
  def: VAL_B,
  ro: VAL_B + ' bg-subtle-bg text-muted',
  bad: VAL_B + ' border-error',
  edit: VAL_B + ' border-primary-200 bg-primary-50'
};
// Nút chọn nhanh (giá trị, lý do, tiến độ); on là đang chọn.
const PICK = (on) => 'inline-flex items-center min-h-7 py-1 px-2.5 rounded-md border [font-family:inherit] text-xs text-left cursor-pointer '
  + (on ? 'border-primary bg-primary-50 text-primary font-medium' : 'border-line-strong bg-white text-fg hover:border-primary hover:text-primary');
// Nút −10 / +10.
const PM = 'btn sm px-1.5 tabular-nums';
// Mục trong hàng chờ bên trái; on là đang mở.
const QI = (on) => 'flex flex-col gap-0.5 w-full py-2.5 px-4 [font-family:inherit] border-0 border-t border-line first:border-t-0 text-left cursor-pointer text-fg '
  + (on ? 'bg-primary-50 [box-shadow:inset_3px_0_0_var(--primary)]' : 'bg-transparent hover:bg-hover');
// Ô số của thanh bước: đang làm, có lỗi, đã đủ.
const STEP_N = { on: 'bg-primary border-primary text-white', er: 'bg-error-bg border-error-line text-error', ok: 'bg-success-bg border-success-line text-success', idle: '' };
const ICON_FILE = 'M6 3h8l4 4v14H6zM14 3v4h4';
const ICON_LOCK = 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3';
const ICON_CHEV_L = 'M15 6l-6 6 6 6';
const WST = { 'Chưa bắt đầu': CHIP.gray, 'Đang làm': CHIP.blue, 'Chờ duyệt hoàn thành': CHIP.amber, 'Hoàn thành': CHIP.green, 'Ngừng': CHIP.gray };
const TODAY = Date.UTC(2026, 11, 4);
const PD = (s) => { const [d, m, y] = s.split('/').map(Number); return Date.UTC(y || 2026, m - 1, d); };
const FD = (s) => (s.split('/').length === 3 ? s : s + '/2026');
const nf = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
const noop = () => {};
const KNL = {
  KNL01: { code: 'KNL01', name: 'Tổng hợp – báo cáo' },
  KNL02: { code: 'KNL02', name: 'Hành chính – văn thư' },
  KNL05: { code: 'KNL05', name: 'Pháp chế – quy chế' },
  KNL06: { code: 'KNL06', name: 'Lưu trữ hồ sơ' }
};
const KK = ['KNL01', 'KNL02', 'KNL05', 'KNL06'];
const STEPS = ['Thông tin dự án', 'Thành viên', 'Phân bổ thành viên – KNL', 'Việc chi tiết', 'Hồ sơ ban đầu', 'Kiểm tra & gửi'];
const PTH = 'Phòng Tổng hợp', VT = 'Tổ Văn thư – Lưu trữ', CNTT = 'Phòng CNTT', PHC = 'Phòng Hành chính', KTO = 'Phòng Kế toán';
const G = (seq, name) => ({ seq, name, group: true });
const W = (seq, name, sup, s, e, who) => ({ seq, name, lead: PTH, sup, s, e, who });
const DRAFT = {
  code: 'DA-12', name: 'Số hóa hồ sơ nhân sự 2027', type: 'Dự án cấp phòng (DA_CTH)', leadDept: VT, prio: 'Trung bình', budget: '95 triệu đồng', s: '04/01/2027', e: '30/06/2027',
  desc: 'Số hóa hồ sơ nhân sự đang làm việc của công ty, nối tiếp DA-07 (DA-07 không gồm hồ sơ nhân sự).',
  goal: 'Tới 30/06/2027 tra cứu được 100% hồ sơ nhân sự đang làm việc trên kho hồ sơ số.',
  scope: 'Khoảng 1.200 hồ sơ của 9 phòng; không gồm hồ sơ người đã nghỉ trước 2015.',
  deliv: 'Kho hồ sơ nhân sự số, danh mục mã hồ sơ, biên bản bàn giao.',
  lead: 'Lê Minh Tâm', others: ['Phạm Thu Hà', 'Đỗ Văn Long'],
  alloc: { KNL01: { 'Lê Minh Tâm': 70, 'Phạm Thu Hà': 30, 'Đỗ Văn Long': 0 }, KNL02: { 'Lê Minh Tâm': 50, 'Phạm Thu Hà': 0, 'Đỗ Văn Long': 50 }, KNL05: { 'Lê Minh Tâm': 20, 'Phạm Thu Hà': 60, 'Đỗ Văn Long': 20 }, KNL06: { 'Lê Minh Tâm': 60, 'Phạm Thu Hà': 0, 'Đỗ Văn Long': 30 } },
  items: [
    G('I', 'Khảo sát và lập danh mục'),
    W('1.1', 'Khảo sát hồ sơ nhân sự tại các phòng', VT, '04/01/2027', '29/01/2027', 'Lê Minh Tâm'),
    W('1.2', 'Lập danh mục và quy tắc đặt mã hồ sơ', PHC, '01/02/2027', '26/02/2027', 'Phạm Thu Hà'),
    G('II', 'Số hóa và bàn giao'),
    W('2.1', 'Quét hồ sơ nhân sự đang làm việc', VT, '01/03/2027', '30/04/2027', 'Đỗ Văn Long'),
    W('2.2', 'Nhập siêu dữ liệu, kiểm tra chất lượng', CNTT, '15/03/2027', '31/05/2027', 'Lê Minh Tâm'),
    W('2.3', 'Bàn giao kho hồ sơ nhân sự số', PHC, '01/06/2027', '15/07/2027', 'Phạm Thu Hà')
  ],
  extraItem: W('2.4', 'Hướng dẫn tra cứu hồ sơ số cho các phòng', VT, '01/06/2027', '30/06/2027', 'Đỗ Văn Long'),
  files: [{ name: 'Tờ trình đề nghị dự án.pdf', size: '412 KB' }, { name: 'Dự toán kinh phí 2027.xlsx', size: '86 KB' }],
  extraFile: { name: 'Danh sách hồ sơ nhân sự theo phòng.xlsx', size: '64 KB' }
};
const DA11 = {
  code: 'DA-11', name: 'Nâng cấp phòng họp trực tuyến', type: 'Dự án cấp phòng (DA_CTH)', leadDept: PTH, prio: 'Cao', budget: '180 triệu đồng', s: '15/12/2026', e: '31/03/2027',
  desc: 'Nâng cấp phòng họp tầng 3 và tầng 5 để họp trực tuyến với Chi nhánh Miền Trung và đối tác.',
  goal: 'Từ quý II/2027, 100% cuộc giao ban với Chi nhánh Miền Trung họp trực tuyến.',
  scope: 'Phòng họp tầng 3 và tầng 5; giao ban tuần, họp với chi nhánh và đối tác.',
  deliv: 'Thiết bị họp trực tuyến cho hai phòng, tài khoản họp, quy trình họp trực tuyến.',
  lead: 'Đỗ Văn Long', others: ['Lê Minh Tâm', 'Phạm Thu Hà'],
  alloc: { KNL01: { 'Đỗ Văn Long': 80, 'Lê Minh Tâm': 20, 'Phạm Thu Hà': 0 }, KNL02: { 'Đỗ Văn Long': 30, 'Lê Minh Tâm': 70, 'Phạm Thu Hà': 0 }, KNL05: { 'Đỗ Văn Long': 30, 'Lê Minh Tâm': 0, 'Phạm Thu Hà': 70 }, KNL06: { 'Đỗ Văn Long': 0, 'Lê Minh Tâm': 100, 'Phạm Thu Hà': 0 } },
  items: [
    G('I', 'Chuẩn bị'),
    W('1.1', 'Khảo sát nhu cầu họp trực tuyến của các phòng', PTH, '15/12/2026', '31/12/2026', 'Đỗ Văn Long'),
    W('1.2', 'Chọn giải pháp và thiết bị họp trực tuyến', CNTT, '04/01/2027', '22/01/2027', 'Lê Minh Tâm'),
    W('1.3', 'Lập dự toán, trình mua sắm thiết bị', KTO, '04/01/2027', '29/01/2027', 'Phạm Thu Hà'),
    G('II', 'Triển khai'),
    W('2.1', 'Lắp đặt thiết bị phòng họp tầng 3 và tầng 5', CNTT, '01/02/2027', '26/02/2027', 'Lê Minh Tâm'),
    W('2.2', 'Tạo tài khoản họp cho các phòng', CNTT, '15/02/2027', '05/03/2027', 'Đỗ Văn Long'),
    W('2.3', 'Chạy thử ở giao ban tuần', PTH, '08/03/2027', '19/03/2027', 'Đỗ Văn Long'),
    W('2.4', 'Quy trình họp trực tuyến và nghiệm thu', PTH, '22/03/2027', '31/03/2027', 'Phạm Thu Hà')
  ],
  files: [{ name: 'Tờ trình DA-11.pdf', size: '380 KB' }, { name: 'Dự toán thiết bị.xlsx', size: '52 KB' }, { name: 'Báo giá 3 nhà cung cấp.pdf', size: '1,2 MB' }]
};
const RV_REASONS = ['Dự toán thiết bị chưa có báo giá đối chiếu', 'Lắp đặt trùng kỳ nghỉ Tết, đề nghị lùi hạn một tháng', 'Bổ sung tỷ lệ KNL01 cho Phạm Thu Hà'];
const END_OPTS = { 'DA-11': ['31/03/2027', '30/04/2027'], 'DA-12': ['30/06/2027', '31/07/2027'] };
const BUDGET_OPTS = { 'DA-11': ['180 triệu đồng', '150 triệu đồng'], 'DA-12': ['95 triệu đồng', '80 triệu đồng'] };
const applyEd = (base, ed) => ({ ...base, e: ed.e || base.e, budget: ed.budget || base.budget, alloc: KK.reduce((acc, k) => { acc[k] = {}; Object.keys(base.alloc[k]).forEach((n) => { const key = k + '|' + n; acc[k][n] = ed.alloc && ed.alloc[key] !== undefined ? ed.alloc[key] : base.alloc[k][n]; }); return acc; }, {}) });
const diffOf = (base, d) => {
  const out = [];
  if (d.e !== base.e) out.push({ k: 'Ngày kết thúc', from: base.e, to: d.e, step: 1 });
  if (d.budget !== base.budget) out.push({ k: 'Kinh phí dự kiến', from: base.budget, to: d.budget, step: 1 });
  KK.forEach((k) => Object.keys(base.alloc[k]).forEach((n) => { const x = base.alloc[k][n] || 0; const y = d.alloc[k][n] || 0; if (x !== y) out.push({ k: 'Tỷ lệ ' + KNL[k].code + ' · ' + n, from: x + '%', to: y + '%', step: 3 }); }));
  return out;
};
// Báo cáo tiến độ: 18 việc lá của DA-07
const L = (seq, name, e, who, pr, st) => ({ seq, name, e, who, pr, st });
const DA07 = [
  L('1.1', 'Khảo sát hiện trạng kho lưu trữ', '27/03', 'Phạm Thu Hà', 100, 'Hoàn thành'),
  L('1.2', 'Lập danh mục hồ sơ cần số hóa', '24/04', 'Phạm Thu Hà', 100, 'Hoàn thành'),
  L('1.3', 'Lập kế hoạch và dự toán kinh phí', '15/05', 'Phạm Thu Hà', 100, 'Hoàn thành'),
  L('2.1', 'Chỉnh lý hồ sơ giai đoạn 2015–2018', '19/06', 'Đỗ Văn Long', 100, 'Hoàn thành'),
  L('2.2', 'Chỉnh lý hồ sơ giai đoạn 2019–2022', '31/07', 'Đỗ Văn Long', 100, 'Hoàn thành'),
  L('2.3', 'Quét hồ sơ 2015–2018', '28/08', 'Đỗ Văn Long', 100, 'Hoàn thành'),
  L('2.4', 'Quét hồ sơ lưu trữ năm 2019', '31/12', 'Đỗ Văn Long', 100, 'Chờ duyệt hoàn thành'),
  L('2.5', 'Lập chỉ mục hồ sơ năm 2020', '31/12', 'Lê Minh Tâm', 100, 'Chờ duyệt hoàn thành'),
  L('2.6', 'Quét hồ sơ 2020–2025', '30/11', 'Đỗ Văn Long', 80, 'Đang làm'),
  L('2.7', 'Nhập siêu dữ liệu hồ sơ 2021–2025', '12/12', 'Lê Minh Tâm', 50, 'Đang làm'),
  L('3.1', 'Thiết kế CSDL hồ sơ số', '10/07', 'Lê Minh Tâm', 100, 'Hoàn thành'),
  L('3.2', 'Xây dựng API tra cứu hồ sơ', '28/08', 'Lê Minh Tâm', 100, 'Hoàn thành'),
  L('3.3', 'Ứng dụng web tra cứu hồ sơ', '31/12', 'Lê Minh Tâm', 100, 'Hoàn thành'),
  L('3.4', 'Phân quyền truy cập theo phòng', '24/12', 'Lê Minh Tâm', 100, 'Hoàn thành'),
  L('3.5', 'Kiểm thử, nghiệm thu nội bộ', '18/12', 'Phạm Thu Hà', 0, 'Chưa bắt đầu'),
  L('4.1', 'Quy chế khai thác hồ sơ số', '30/09', 'Phạm Thu Hà', 100, 'Hoàn thành'),
  L('4.2', 'Hướng dẫn nghiệp vụ số hóa cho văn thư các phòng', '30/10', 'Đỗ Văn Long', 100, 'Hoàn thành'),
  L('4.3', 'Hồ sơ nghiệm thu, bàn giao', '31/12', 'Phạm Thu Hà', 0, 'Chưa bắt đầu')
];
const REQ = {
  '2.4': { rid: 'YC-0031', by: 'Phạm Thu Hà', at: '03/12/2026 16:20', result: 'Đã quét 412 hồ sơ lưu trữ năm 2019, ảnh 300 dpi, đặt tên theo mã hồ sơ; kiểm tra ngẫu nhiên 10% không có lỗi.', files: ['Biên bản quét hồ sơ năm 2019.pdf', 'Danh sách hồ sơ 2019 đã quét.xlsx'] },
  '2.5': { rid: 'YC-0032', by: 'Phạm Thu Hà', at: '04/12/2026 08:45', result: 'Đã lập chỉ mục 388 hồ sơ năm 2020 theo mã hồ sơ, năm, phòng; tra cứu thử trên ứng dụng web cho kết quả đúng.', files: ['Bảng chỉ mục hồ sơ 2020.xlsx'] }
};
const WA_REASONS = ['Thiếu biên bản kiểm tra chất lượng ảnh quét', 'Chưa đối chiếu số hồ sơ với danh mục', 'Minh chứng chưa đủ, bổ sung danh sách hồ sơ đã xử lý'];
const GD_WATCH = 'Người theo dõi: Giám đốc Trần Quốc Bảo (chỉ xem)';

const HELP = (
  <>
    <h3>Đề nghị dự án</h3>
    <p>Lập dự án qua 6 bước. Chuyển bước tự do; lỗi không chặn chuyển bước và Lưu nháp, chỉ chặn Gửi duyệt hoặc Giao dự án. Quy tắc chạy lại lúc gửi.</p>
    <dl>
      <dt>Bước 2</dt><dd>Chủ trì báo cáo tiến độ và báo hoàn thành dự án.</dd>
      <dt>Bước 3</dt><dd>4 KNL cố định theo loại dự án. Tổng mỗi cột phải bằng 100%; Chủ trì phải có tỷ lệ lớn hơn 0 ở ít nhất một KNL.</dd>
      <dt>Bước 4</dt><dd>Ngày của nhóm việc tính tự động từ các việc con.</dd>
      <dt>Bước 5</dt><dd>Tệp lưu vào ngăn "Hồ sơ ban đầu" trong Tài liệu của dự án.</dd>
    </dl>
    <h3>Phê duyệt dự án</h3>
    <p>Duyệt sẽ chuyển dự án sang Đang thực hiện. Trả lại sẽ đưa hồ sơ về Nháp; người đề nghị sửa và gửi lại. Quyết định không hoàn tác.</p>
    <p>Được sửa trước khi duyệt: Ngày kết thúc, Kinh phí dự kiến (Bước 1) và tỷ lệ thành viên theo KNL (Bước 3). Thay đổi lưu vào lịch sử hồ sơ cùng quyết định duyệt. Trả lại không giữ thay đổi của người duyệt.</p>
    <h3>Báo cáo tiến độ chi tiết</h3>
    <p>Việc đạt 100% cần gửi duyệt hoàn thành để Lãnh đạo phòng xác nhận. Việc đã hoàn thành không sửa được tiến độ.</p>
    <h3>Duyệt hoàn thành việc chi tiết</h3>
    <p>Duyệt: việc chuyển Hoàn thành, tiến độ dự án tự tính lại. Trả lại: việc về Đang làm với tiến độ mới 0–99% và lý do.</p>
  </>
);

function buildWizard(d, o) {
  // d: dữ liệu đã áp chỉnh sửa; o: { mode, step, ed, setStep }
  const people = [{ name: d.lead, role: 'Chủ trì' }].concat(d.others.map((n) => ({ name: n, role: 'Phối hợp' })));
  const av = (k, n) => (d.alloc[k][n] || 0);
  const tots = KK.map((k) => people.reduce((a, p) => a + av(k, p.name), 0));
  const leadOk = KK.some((k) => av(k, d.lead) > 0);
  const leaf = d.items.filter((w) => !w.group);
  const out = leaf.filter((w) => PD(w.s) < PD(d.s) || PD(w.e) > PD(d.e));
  const e1 = d.desc ? [] : ['Bước 1: thiếu Mô tả (trường bắt buộc).'];
  const e3 = [];
  KK.forEach((k, i) => { if (tots[i] !== 100) e3.push('Bước 3: tổng tỷ lệ thành viên trong KNL “' + KNL[k].code + '” phải bằng 100% (đang ' + tots[i] + '%).'); });
  if (!leadOk) e3.push('Bước 3: Chủ trì dự án phải có tỷ lệ tham gia lớn hơn 0 ở ít nhất một KNL.');
  const e4 = [];
  if (!leaf.length) e4.push('Bước 4: cần ít nhất 1 việc chi tiết lá hợp lệ.');
  if (out.length) e4.push('Bước 4: việc ' + out.map((w) => w.seq).join(', ') + ' nằm ngoài thời hạn dự án.');
  const errs = [e1, [], e3, e4, [], []];
  const step = o.step;
  const checks = [
    { k: 'Đủ trường bắt buộc ở Bước 1', ok: !e1.length, v: e1.length ? 'Thiếu Mô tả' : 'Đủ', n: 1 },
    { k: 'Đúng một Chủ trì dự án', ok: true, v: 'Chủ trì: ' + d.lead, n: 2 },
    { k: 'Mỗi KNL phân bổ đủ 100%', ok: tots.every((t) => t === 100), v: tots.every((t) => t === 100) ? 'Tỷ lệ hợp lệ' : KK.filter((k, i) => tots[i] !== 100).map((k) => KNL[k].code + ' ' + tots[KK.indexOf(k)] + '%').join(', '), n: 3 },
    { k: 'Chủ trì có tỷ lệ > 0 ở ít nhất một KNL', ok: leadOk, v: leadOk ? 'Có' : 'Chủ trì 0% ở cả 4 KNL', n: 3 },
    { k: 'Có ít nhất 1 việc chi tiết lá', ok: leaf.length > 0, v: leaf.length + ' việc, ' + d.items.filter((w) => w.group).length + ' nhóm', n: 4 },
    { k: 'Ngày việc chi tiết trong thời hạn dự án', ok: !out.length, v: out.length ? 'Ngoài hạn: ' + out.map((w) => w.seq).join(', ') : d.s + ' → ' + d.e, n: 4 }
  ];
  const bad = checks.filter((c) => !c.ok).length;
  const stepErr = errs[step - 1];
  const files = d.files.map((f) => ({ name: f.name, size: f.size }));
  const B = o.base || d;
  const chgOf = (k, n) => av(k, n) !== ((B.alloc[k] || {})[n] || 0);
  const chg1 = d.e !== B.e || d.budget !== B.budget;
  const chg3 = KK.some((k) => Object.keys(B.alloc[k]).some((n) => chgOf(k, n)));
  const fld = (k, v, opt) => {
    const x = opt || {};
    const opts = o.edF && x.opts ? x.opts : null;
    return { k, v: v || 'Chưa nhập', empty: !v, req: !!x.req, bad: !!x.bad, err: x.err || '', hasFix: !!x.fix && o.ed, fix: x.fix || noop, fixLabel: x.fixLabel || '', wide: !!x.wide, cls: VAL[opts ? 'edit' : x.bad ? 'bad' : x.ro ? 'ro' : 'def'], chg: !!x.was && x.was !== v, was: x.was || '', hasOpts: !!opts, opts: (opts || []).map((t) => ({ t, on: t === v, pick: () => x.set(t) })) };
  };
  return {
    valid: bad === 0, bad,
    steps: STEPS.map((label, i) => {
      const n = i + 1; const on = n === step; const er = errs[i].length > 0 || (n === 6 && bad > 0);
      const ch = (n === 1 && chg1) || (n === 3 && chg3);
      return { n, sm: ch ? 'Đã sửa' : 'Bước ' + n, label: n === 6 && o.mode === 'review' ? 'Kiểm tra & quyết định' : label, on, er, ch, nCls: STEP_N[on ? 'on' : er ? 'er' : n < 6 ? 'ok' : 'idle'], pick: () => o.setStep(n) };
    }),
    hasErr: stepErr.length > 0, errTitle: 'Bước này còn ' + stepErr.length + ' lỗi:', errs: stepErr,
    isS1: step === 1, isS2: step === 2, isS3: step === 3, isS4: step === 4, isS5: step === 5, isS6: step === 6,
    ed: o.ed,
    s1: {
      fields: [
        fld('Tên dự án', d.name, { req: true, wide: true }),
        fld('Loại dự án', d.type, { ro: true }),
        fld('Phòng quản lý', 'Phòng Tổng hợp', { req: true, ro: true }),
        fld('Mô tả', d.desc, { req: true, wide: true, bad: !d.desc, err: 'Bắt buộc nhập Mô tả.', fix: o.fixDesc, fixLabel: 'Nhập mô tả' }),
        fld('Ban/Phòng chủ trì nghiệp vụ', d.leadDept),
        fld('Ưu tiên', d.prio, { req: true }),
        fld('Ngày bắt đầu', d.s, { req: true }),
        fld('Ngày kết thúc', d.e, { req: true, opts: o.endOpts, was: o.base ? B.e : '', set: (v) => o.setF('e', v) }),
        fld('Kinh phí dự kiến', d.budget, { req: true, wide: true, opts: o.budgetOpts, was: o.base ? B.budget : '', set: (v) => o.setF('budget', v) })
      ],
      extra: [{ k: 'Mục tiêu dự án', v: d.goal }, { k: 'Phạm vi thực hiện', v: d.scope }, { k: 'Sản phẩm bàn giao', v: d.deliv }]
    },
    s2: {
      lead: d.lead,
      people: people.map((p) => ({ ...p, rm: o.ed && p.role !== 'Chủ trì', remove: () => o.removeMember(p.name) })),
      avail: (o.removed || []).map((n) => ({ name: n, add: () => o.addMember(n) })),
      noAvail: !(o.removed || []).length,
      hasWarn: !!(o.removed || []).length,
      warn: 'Đã bỏ ' + (o.removed || []).join(', ') + ' khỏi dự án: tỷ lệ của họ trong các KNL không còn được tính, kiểm tra lại Bước 3.'
    },
    s3: {
      cols: KK.map((k) => KNL[k]),
      rows: people.map((p) => ({ name: p.name, role: p.role, cells: KK.map((k) => ({ k, v: av(k, p.name), ed: o.ed || !!o.edAlloc, chg: !!o.base && chgOf(k, p.name), dec: () => o.setAlloc(k, p.name, Math.max(0, av(k, p.name) - 10)), inc: () => o.setAlloc(k, p.name, Math.min(100, av(k, p.name) + 10)) })) })),
      tots: tots.map((t, i) => ({ k: KK[i], ok: t === 100, label: t === 100 ? t + '%' : t + '% · ' + (t < 100 ? 'thiếu ' + (100 - t) : 'thừa ' + (t - 100)) + '%' }))
    },
    s4: {
      range: d.s + ' → ' + d.e, end: d.e,
      rows: (() => {
        const rows = [];
        d.items.forEach((w, idx) => {
          if (w.group) {
            const kids = []; for (let j = idx + 1; j < d.items.length && !d.items[j].group; j++) kids.push(d.items[j]);
            const a = kids.reduce((m, k) => (PD(k.s) < PD(m) ? k.s : m), kids[0].s);
            const b = kids.reduce((m, k) => (PD(k.e) > PD(m) ? k.e : m), kids[0].e);
            rows.push({ group: true, seq: w.seq, name: w.name, lead: PTH, sup: '', s: a, e: b + ' (tự tính)', who: 'Nhóm việc' });
            return;
          }
          const isOut = PD(w.s) < PD(d.s) || PD(w.e) > PD(d.e);
          rows.push({ group: false, isNew: !!w.isNew, isOut, seq: w.seq, name: w.name, lead: w.lead, sup: w.sup, s: w.s, e: w.e, who: w.who });
        });
        return rows;
      })(),
      hasOut: out.length > 0,
      outMsg: 'Có ' + out.length + ' việc chi tiết nằm ngoài thời hạn dự án (' + d.s + ' → ' + d.e + '): ' + out.map((w) => w.seq + ' ' + w.name).join('; ') + '. Sửa ngày hoặc mở rộng thời hạn ở Bước 1.',
      fix: o.fixOut || noop,
      add: o.addItem || noop,
      added: !!o.itemAdded
    },
    s5: { files, add: o.addFile || noop },
    s6: {
      sum: [
        { k: 'Tên dự án', v: d.name }, { k: 'Thời hạn', v: d.s + ' → ' + d.e }, { k: 'Thành viên', v: people.length + ' người (Chủ trì ' + d.lead + ')' },
        { k: 'Việc chi tiết', v: leaf.length + ' việc trong ' + d.items.filter((w) => w.group).length + ' nhóm' }, { k: 'Kinh phí dự kiến', v: d.budget }, { k: 'Hồ sơ ban đầu', v: d.files.length + ' tệp' }
      ],
      checks: checks.map((c) => ({ ...c, bad: !c.ok, go: () => o.setStep(c.n) })),
      left: bad ? 'Còn ' + bad + ' mục chưa hợp lệ' : 'Hợp lệ, gửi được',
      leftCls: bad ? CHIP.red : CHIP.green
    },
    canPrev: step > 1,
    canNext: step < 6,
    prev: step > 1 ? () => o.setStep(step - 1) : noop,
    next: step < 6 ? () => o.setStep(step + 1) : noop,
    navNote: 'Bước ' + step + '/6 · ' + (bad ? 'còn ' + bad + ' mục chưa hợp lệ trong hồ sơ' : 'hồ sơ hợp lệ')
  };
}

function useGvProjectFlow() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const tab = s.tab || 'cr';
  const set = (p) => setState(p);

  // ---------- Đề nghị dự án (tạo)
  const cRole = s.cRole || 'cv';
  const removed = s.removed || [];
  const allocO = s.alloc || {};
  const submitted = s.submitted || '';
  const draft = {
    ...DRAFT,
    desc: s.descEmpty === false ? DRAFT.desc : '',
    lead: DRAFT.lead,
    others: DRAFT.others.filter((n) => !removed.includes(n)),
    alloc: KK.reduce((acc, k) => { acc[k] = {}; Object.keys(DRAFT.alloc[k]).forEach((n) => { const key = k + '|' + n; acc[k][n] = removed.includes(n) ? 0 : (allocO[key] !== undefined ? allocO[key] : DRAFT.alloc[k][n]); }); return acc; }, {}),
    items: DRAFT.items.map((w) => (w.seq === '2.3' && s.fixOut ? { ...w, e: DRAFT.e } : w)).concat(s.itemAdded ? [{ ...DRAFT.extraItem, isNew: true }] : []),
    files: DRAFT.files.concat(s.fileAdded ? [DRAFT.extraFile] : [])
  };
  const cStep = s.cStep || 1;
  const locked = !!submitted;
  const wzCreate = buildWizard(draft, {
    mode: 'create', step: cStep, ed: !locked, removed,
    setStep: (n) => set({ cStep: n }),
    fixDesc: () => set({ descEmpty: false }),
    removeMember: (n) => set({ removed: removed.concat([n]) }),
    addMember: (n) => set({ removed: removed.filter((x) => x !== n) }),
    setAlloc: (k, n, v) => set({ alloc: { ...allocO, [k + '|' + n]: v } }),
    fixOut: () => set({ fixOut: true }),
    addItem: () => set({ itemAdded: true }),
    itemAdded: !!s.itemAdded,
    addFile: () => set({ fileAdded: true })
  });
  const isLdCreate = cRole === 'ld';
  const crConfirm = !!s.crConfirm && !submitted;
  const cr = {
    routeTitle: isLdCreate ? 'Sau khi giao dự án' : 'Tuyến duyệt',
    route: isLdCreate
      ? [{ label: 'Tạo dự án', sub: 'DA-12 · Đang thực hiện' }, { label: 'Thông báo', sub: 'Chủ trì, Phối hợp · ' + (submitted ? 'Đã gửi' : 'Tự động') }]
      : [{ label: 'Người gửi', sub: 'Lê Minh Tâm · ' + (submitted ? 'Đã gửi 04/12 10:15' : 'Chưa gửi') }, { label: 'Người duyệt · Lãnh đạo phòng', sub: 'Nguyễn Văn An · ' + (submitted ? 'Đang chờ duyệt' : 'Chưa tới') }],
    routeCur: isLdCreate ? (submitted ? 2 : 0) : (submitted ? 1 : 0),
    hasWatch: !isLdCreate,
    done: !!submitted,
    doneMsg: submitted === 'ld'
      ? 'Đã giao dự án DA-12, Trạng thái Đang thực hiện. Đã thông báo cho Lê Minh Tâm, Phạm Thu Hà, Đỗ Văn Long.'
      : 'Đã gửi hồ sơ HS-2026-0412 “Đề nghị dự án” · DA-12. Đang chờ Lãnh đạo phòng Nguyễn Văn An duyệt. Theo dõi trong “Hồ sơ của tôi”.',
    toast: !!s.crToast && !!submitted,
    hideToast: () => set({ crToast: false }),
    canOpen: submitted === 'cv',
    open: () => set({ tab: 'rv', rSel: 'DA-12', rRole: 'ld', rStep: 6, rEdit: false, crToast: false }),
    confirming: crConfirm,
    confirmTitle: isLdCreate ? 'Giao dự án DA-12?' : 'Gửi hồ sơ đề nghị dự án DA-12?',
    confirmMsg: isLdCreate ? 'Giao dự án “' + draft.name + '”? Dự án chạy ngay, không qua duyệt.' : 'Gửi hồ sơ “' + draft.name + '” cho Lãnh đạo phòng Nguyễn Văn An duyệt? Sau khi gửi, biểu mẫu khóa cho tới khi được trả lại.',
    cancel: () => set({ crConfirm: false }),
    confirm: () => set({ submitted: cRole, crConfirm: false, crToast: true }),
    submitLabel: isLdCreate ? 'Giao dự án' : 'Gửi duyệt',
    canSubmit: wzCreate.valid && !submitted,
    submit: wzCreate.valid && !submitted ? () => set({ crConfirm: true }) : noop,
    draftLabel: s.draftSaved ? 'Đã lưu nháp 10:12' : 'Lưu nháp',
    saveDraft: () => set({ draftSaved: true }),
    btnNote: submitted ? 'Hồ sơ đã gửi: biểu mẫu chỉ còn xem.' : wzCreate.valid ? 'Hồ sơ hợp lệ.' : 'Sửa các mục chưa hợp lệ để gửi.'
  };

  // ---------- Duyệt dự án
  const rRole = s.rRole || 'ld';
  const pst = s.pst || {};
  const reasons = s.reasons || {};
  const props = [{ code: 'DA-11', name: DA11.name, by: 'Đỗ Văn Long', at: '01/12/2026 15:30', data: DA11 }];
  if (submitted === 'cv') props.push({ code: 'DA-12', name: draft.name, by: 'Lê Minh Tâm', at: '04/12/2026 10:15', data: draft });
  const rSel = props.find((p) => p.code === s.rSel) ? s.rSel : 'DA-11';
  const stOf = (p) => (pst[p.code] || {});
  const pCur = props.find((p) => p.code === rSel);
  const ps = stOf(pCur);
  const fin = ps.final || '';
  const isGd = rRole === 'gd';
  const canAct = !fin && !isGd;
  const rStep = s.rStep || 1;
  const redits = s.redits || {};
  const edits = redits[rSel] || {};
  const rData = applyEd(pCur.data, edits);
  const diff = diffOf(pCur.data, rData);
  const editing = canAct && !!s.rEdit;
  const setEd = (e) => set({ redits: { ...redits, [rSel]: e } });
  const wzReview = buildWizard(rData, {
    mode: 'review', step: rStep, ed: false, base: pCur.data, edF: editing, edAlloc: editing, endOpts: END_OPTS[rSel] || [pCur.data.e], budgetOpts: BUDGET_OPTS[rSel] || [pCur.data.budget],
    setStep: (n) => set({ rStep: n }),
    setF: (k, v) => setEd({ ...edits, [k]: v }),
    setAlloc: (k, n, v) => setEd({ ...edits, alloc: { ...(edits.alloc || {}), [k + '|' + n]: v } })
  });
  const reason = reasons[rSel] || '';
  const rConfirm = s.rConfirm || '';
  const rErr = s.rErr || '';
  const queueChip = (p) => { const x = stOf(p); return x.final === 'approved' ? ['Đã duyệt', CHIP.green] : x.final === 'returned' ? ['Đã trả lại', CHIP.red] : ['Chờ Lãnh đạo phòng duyệt', CHIP.amber]; };
  const rv = {
    qNote: props.filter((p) => !stOf(p).final).length + ' hồ sơ chờ duyệt',
    queue: props.map((p) => { const [chip, chipCls] = queueChip(p); return { code: p.code, name: p.name, by: p.by, at: p.at, chip, chipCls, on: p.code === rSel, pick: () => set({ rSel: p.code, rStep: 1, rConfirm: '', rErr: '', rEdit: false }) }; }),
    p: { code: pCur.code, name: pCur.name, by: pCur.by, at: pCur.at, scale: (pCur.data.others.length + 1) + ' thành viên · ' + pCur.data.items.filter((w) => !w.group).length + ' việc chi tiết · ' + pCur.data.s + ' → ' + pCur.data.e },
    state: fin === 'approved' ? 'Đã duyệt · Đang thực hiện' : fin === 'returned' ? 'Đã trả lại · về Nháp' : 'Chờ Lãnh đạo phòng duyệt',
    stateCls: fin === 'approved' ? CHIP.green : fin === 'returned' ? CHIP.red : CHIP.amber,
    route: [
      { label: 'Người gửi', sub: pCur.by + ' · Đã gửi ' + pCur.at },
      { label: fin === 'returned' ? 'Lãnh đạo phòng trả lại' : 'Người duyệt · Lãnh đạo phòng', sub: 'Nguyễn Văn An · ' + (fin === 'approved' ? 'Đã duyệt 04/12/2026 10:30' + (diff.length ? ' · ' + diff.length + ' thay đổi' : '') : fin === 'returned' ? 'Đã trả lại 04/12/2026 10:30' : 'Đang chờ duyệt') },
      fin === 'returned' ? { label: 'Sửa và gửi lại', sub: pCur.by + ' · hồ sơ về Nháp' } : { label: 'Áp kết quả', sub: fin === 'approved' ? 'Dự án Đang thực hiện' : 'Dự án chuyển Đang thực hiện' }
    ],
    routeCur: fin === 'approved' ? 3 : fin === 'returned' ? 2 : 1,
    isWatch: isGd,
    warn: 'Duyệt sẽ chuyển dự án sang Đang thực hiện. Trả lại sẽ đưa hồ sơ về Nháp; người đề nghị sửa và gửi lại.',
    toast: !!s.rToast && !!fin,
    hideToast: () => set({ rToast: false }),
    result: fin === 'approved' ? 'Đã duyệt' + (diff.length ? ' với ' + diff.length + ' thay đổi' : '') + ': dự án ' + pCur.code + ' chuyển sang Đang thực hiện. Đã thông báo cho Chủ trì, Phối hợp và Giám đốc Trần Quốc Bảo.'
      : 'Đã trả lại: hồ sơ về Nháp, ' + pCur.by + ' nhận thông báo kèm lý do “' + (ps.reason || '') + '”.',
    hasDiff: diff.length > 0,
    diff: diff.map((d) => ({ ...d, go: () => set({ rStep: d.step }) })),
    diffNote: fin === 'approved' ? 'Đã lưu vào lịch sử hồ sơ · 04/12/2026 10:30' : diff.length + ' thay đổi · lưu vào lịch sử hồ sơ khi bấm Duyệt',
    canDiscard: canAct,
    discard: () => set({ redits: { ...redits, [rSel]: {} } })
  };
  const rvd = {
    showReason: canAct,
    reason,
    setReason: (t) => set({ reasons: { ...reasons, [rSel]: t }, rErr: '' }),
    bad: !!rErr,
    chips: RV_REASONS.map((t) => ({ t, on: reason === t, pick: () => set({ reasons: { ...reasons, [rSel]: t }, rErr: '' }) })),
    clear: () => set({ reasons: { ...reasons, [rSel]: '' } }),
    hasErr: !!rErr, err: rErr,
    canAct,
    approveLabel: diff.length ? 'Duyệt với ' + diff.length + ' thay đổi' : 'Duyệt',
    approveOk: wzReview.valid,
    approve: () => (wzReview.valid ? set({ rConfirm: 'approve', rErr: '' }) : set({ rErr: 'Hồ sơ còn mục chưa hợp lệ sau khi sửa. Sửa ở Bước 3 trước khi duyệt.', rStep: 6, rConfirm: '' })),
    ret: () => (reason ? set({ rConfirm: 'return', rErr: '' }) : set({ rErr: 'Vui lòng nhập lý do trả lại ở Bước 6.', rStep: 6, rConfirm: '' })),
    confirming: canAct && !!rConfirm,
    confirmTitle: (rConfirm === 'approve' ? 'Duyệt dự án ' : 'Trả lại dự án ') + pCur.code + '?',
    confirmMsg: rConfirm === 'approve' ? 'Duyệt dự án “' + pCur.name + '”' + (diff.length ? ' với ' + diff.length + ' thay đổi của bạn' : '') + '? Dự án sẽ chuyển sang Đang thực hiện.' : 'Trả lại dự án “' + pCur.name + '”? Người đề nghị phải sửa và gửi lại.' + (diff.length ? ' Thay đổi của bạn không được giữ.' : ''),
    okLabel: rConfirm === 'approve' ? 'Duyệt' : 'Trả lại',
    danger: rConfirm !== 'approve',
    cancel: () => set({ rConfirm: '' }),
    confirm: rConfirm === 'approve' ? () => set({ pst: { ...pst, [rSel]: { final: 'approved' } }, rConfirm: '', rErr: '', rEdit: false, rToast: true }) : () => set({ pst: { ...pst, [rSel]: { final: 'returned', reason } }, redits: { ...redits, [rSel]: {} }, rConfirm: '', rEdit: false, rToast: true }),
    watch: !canAct,
    watchMsg: isGd ? 'Chỉ người duyệt mới Duyệt hoặc Trả lại được' + (fin ? ' · hồ sơ đã được xử lý.' : '.') : 'Hồ sơ đã xử lý xong.'
  };

  // ---------- Báo cáo tiến độ + duyệt hoàn thành (dùng chung trạng thái)
  const prSel = s.prSel || {};
  const prSaved = s.prSaved || {};
  const wst = s.wst || {};
  const reqAt = s.reqAt || {};
  const rowsBase = DA07.map((w) => {
    const saved = prSaved[w.seq] !== undefined ? prSaved[w.seq] : w.pr;
    const st = wst[w.seq] || w.st;
    const sel = prSel[w.seq] !== undefined ? prSel[w.seq] : saved;
    return { ...w, saved, st, sel };
  });
  const doneN = rowsBase.filter((w) => w.st === 'Hoàn thành').length;
  const changed = rowsBase.filter((w) => w.sel !== w.saved);
  const prMsg = s.prMsg || '';
  const pr = {
    proj: nf(doneN / 18 * 100) + '%',
    projNote: doneN + '/18 việc Hoàn thành',
    hasMsg: !!prMsg, msg: prMsg,
    hideMsg: () => set({ prMsg: '' }),
    rows: rowsBase.map((w) => {
      const ed = w.st !== 'Hoàn thành' && w.st !== 'Ngừng';
      const chg = w.sel !== w.saved;
      const over = w.st !== 'Hoàn thành' && TODAY > PD(w.e);
      const canReq = ed && w.saved >= 100 && w.st !== 'Chờ duyệt hoàn thành';
      let note = '', noteCls = 'text-faint';
      if (w.st === 'Chờ duyệt hoàn thành') { note = 'Đang chờ Lãnh đạo duyệt'; noteCls = 'text-warning'; }
      else if (w.st === 'Hoàn thành') { note = 'Đã hoàn thành'; noteCls = 'text-success'; }
      else if (chg && w.sel >= 100) { note = 'Lưu báo cáo trước, rồi gửi duyệt'; noteCls = 'text-muted'; }
      return {
        seq: w.seq, name: w.name, who: w.who, e: FD(w.e), over, st: w.st, stCls: WST[w.st],
        chg, ed, w: w.sel + '%', barC: w.sel >= 100 ? 'bg-success' : 'bg-primary',
        vT: chg ? w.saved + '→' + w.sel + '%' : w.sel + '%',
        dec: () => set({ prSel: { ...prSel, [w.seq]: Math.max(0, w.sel - 10) }, prMsg: '' }),
        inc: () => set({ prSel: { ...prSel, [w.seq]: Math.min(100, w.sel + 10) }, prMsg: '' }),
        canReq, hasNote: !canReq && !!note, note, noteCls,
        req: () => set({ wst: { ...wst, [w.seq]: 'Chờ duyệt hoàn thành' }, reqAt: { ...reqAt, [w.seq]: '04/12/2026 ' + (10 + Object.keys(reqAt).length) + ':05' }, prMsg: 'Đã gửi yêu cầu hoàn thành việc “' + w.name + '”: đang chờ Lãnh đạo phòng duyệt.' })
      };
    }),
    hasChanges: changed.length > 0,
    footNote: changed.length ? changed.length + ' việc thay đổi tiến độ chưa lưu.' : 'Việc đã hoàn thành không sửa được tiến độ.',
    undo: () => set({ prSel: {} }),
    save: changed.length ? () => {
      const nSaved = { ...prSaved }; const nW = { ...wst }; const started = [];
      changed.forEach((w) => { nSaved[w.seq] = w.sel; if (w.st === 'Chưa bắt đầu' && w.sel > 0) { nW[w.seq] = 'Đang làm'; started.push(w.seq); } });
      set({ prSaved: nSaved, wst: nW, prSel: {}, prMsg: 'Đã lưu tiến độ ' + changed.length + ' việc.' + (started.length ? ' Việc ' + started.join(', ') + ' chuyển sang Đang làm.' : '') });
    } : noop
  };

  const queueRows = rowsBase.filter((w) => w.st === 'Chờ duyệt hoàn thành');
  const waSel = queueRows.find((w) => w.seq === s.waSel) ? s.waSel : (queueRows[0] ? queueRows[0].seq : '');
  const waMode = s.waMode || '';
  const waProg = s.waProg === undefined ? null : s.waProg;
  const waReason = s.waReason || '';
  const waNote = s.waNote || '';
  const waDone = s.waDone || [];
  const waTry = !!s.waTry;
  const selRow = queueRows.find((w) => w.seq === waSel) || DA07[6];
  const det = REQ[selRow.seq] || { rid: 'YC-0033', by: 'Phạm Thu Hà', at: reqAt[selRow.seq] || '04/12/2026', result: 'Chưa nhập kết quả thực hiện.', files: [] };
  const nextPct = nf((doneN + 1) / 18 * 100);
  const retOk = waProg !== null && !!waReason;
  const wa = {
    qNote: queueRows.length + ' việc chi tiết',
    queue: queueRows.map((w) => { const d = REQ[w.seq]; return { seq: w.seq, name: w.name, by: 'Phạm Thu Hà', at: d ? d.at : (reqAt[w.seq] || 'vừa gửi'), isNew: !d, on: w.seq === waSel, pick: () => set({ waSel: w.seq, waMode: '', waProg: null, waReason: '', waTry: false }) }; }),
    empty: queueRows.length === 0,
    hasDone: waDone.length > 0,
    done: waDone.map((d) => ({ ...d, cls: d.t === 'Đã duyệt' ? CHIP.green : CHIP.red })),
    hasMsg: !!s.waMsg, msg: s.waMsg || '',
    hideMsg: () => set({ waMsg: '' }),
    hasSel: queueRows.length > 0,
    sel: { name: selRow.name, seq: selRow.seq, rid: det.rid, by: det.by, at: det.at, pr: selRow.saved, result: det.result, files: det.files, noFiles: !det.files.length },
    impact: 'Nếu duyệt: việc ' + selRow.seq + ' chuyển Hoàn thành; tiến độ DA-07 tăng từ ' + nf(doneN / 18 * 100) + '% lên ' + nextPct + '% (' + (doneN + 1) + '/18). Nếu trả lại: việc về Đang làm với tiến độ mới bạn nhập.',
    modeNone: waMode === '', modeApprove: waMode === 'approve', modeReturn: waMode === 'return',
    approve: () => set({ waMode: 'approve' }),
    ret: () => set({ waMode: 'return', waTry: false }),
    cancel: () => set({ waMode: '', waProg: null, waReason: '', waNote: '', waTry: false }),
    note: waNote,
    setNote: (t) => set({ waNote: t }),
    noteOk: () => set({ waNote: 'Đạt yêu cầu, đúng phạm vi' }),
    noteOn: waNote === 'Đạt yêu cầu, đúng phạm vi',
    confirmApprove: () => set({ wst: { ...wst, [selRow.seq]: 'Hoàn thành' }, prSaved: { ...prSaved, [selRow.seq]: 100 }, waDone: waDone.concat([{ seq: selRow.seq, name: selRow.name, t: 'Đã duyệt' }]), waMode: '', waNote: '', waSel: '', waMsg: 'Đã duyệt: việc ' + selRow.seq + ' “' + selRow.name + '” → Hoàn thành. Tiến độ DA-07: ' + nf(doneN / 18 * 100) + '% → ' + nextPct + '%. Đã thông báo Phạm Thu Hà.' }),
    quick: [50, 80, 90].map((v) => ({ t: v + '%', on: waProg === v, pick: () => set({ waProg: v }) })),
    pDec: () => set({ waProg: Math.max(0, (waProg === null ? 100 : waProg) - 10) }),
    pInc: () => set({ waProg: waProg === null ? 90 : Math.min(99, waProg + 10) }),
    progT: waProg === null ? 'Chưa nhập' : waProg + '%',
    progBad: waTry && waProg === null,
    reason: waReason,
    setReason: (t) => set({ waReason: t }),
    reasonBad: waTry && !waReason,
    chips: WA_REASONS.map((t) => ({ t, on: waReason === t, pick: () => set({ waReason: t }) })),
    hasErr: waTry && !retOk,
    err: waProg === null ? 'Vui lòng nhập tiến độ mới (0–99%).' : 'Vui lòng nhập lý do trả lại.',
    confirmReturn: retOk ? () => set({ wst: { ...wst, [selRow.seq]: 'Đang làm' }, prSaved: { ...prSaved, [selRow.seq]: waProg }, waDone: waDone.concat([{ seq: selRow.seq, name: selRow.name, t: 'Đã trả lại' }]), waMode: '', waProg: null, waReason: '', waSel: '', waTry: false, waMsg: 'Đã trả lại: việc ' + selRow.seq + ' về Đang làm, tiến độ ' + waProg + '%. Phạm Thu Hà nhận thông báo kèm lý do “' + waReason + '”.' }) : () => set({ waTry: true })
  };

  // ---------- khung chung
  const HEAD = {
    cr: { title: submitted ? 'Đề nghị dự án · đã gửi' : 'Đề nghị dự án' },
    rv: { title: 'Phê duyệt dự án ' + rSel },
    pr: { title: 'Báo cáo tiến độ chi tiết' },
    wa: { title: 'Duyệt hoàn thành việc chi tiết' }
  };
  const isRv = tab === 'rv';
  const wz = isRv ? wzReview : wzCreate;
  const navRole = tab === 'cr' ? cRole : tab === 'rv' ? rRole : tab === 'pr' ? 'cv' : 'ld';
  const inQueue = (tab === 'rv' && !isGd) || tab === 'wa';
  return {
    nav: gvNav(inQueue ? 'gvinbox' : 'gvproj', navRole),
    who: navRole === 'gd' ? WHO6.gd : navRole === 'cv' ? (tab === 'pr' ? WHO6.cvHa : WHO6.cvTam) : WHO6.ld,
    crumbs: inQueue ? ['Giao việc', ['Hồ sơ chờ duyệt', '#/GvApprovals']] : tab === 'pr' ? ['Giao việc', ['Dự án', '#/GvProjects'], ['DA-07', '#/GvProjects']] : ['Giao việc', ['Dự án', '#/GvProjects']],
    head: HEAD[tab],
    tab,
    queueN: queueRows.length,
    tabs: [['cr', 'Đề nghị dự án'], ['rv', 'Phê duyệt dự án'], ['pr', 'Báo cáo tiến độ chi tiết'], ['wa', 'Duyệt hoàn thành việc chi tiết', queueRows.length]].map(([id, label, n]) => ({ id, label, n, on: id === tab, pick: () => set({ tab: id }) })),
    isWz: tab === 'cr' || tab === 'rv', isCr: tab === 'cr', isRv, isPr: tab === 'pr', isWa: tab === 'wa',
    roleOpts: (isRv ? [['ld', 'Lãnh đạo phòng'], ['gd', 'Giám đốc']] : [['cv', 'Chuyên viên'], ['ld', 'Lãnh đạo phòng']]).map(([id, label]) => {
      const on = isRv ? id === rRole : id === cRole;
      return { label, on, pick: () => set(isRv ? { rRole: id, rConfirm: '', rErr: '', rEdit: false } : { cRole: id, crConfirm: false }) };
    }),
    wz: {
      ...wz,
      title: isRv ? 'Hồ sơ ' + rSel : (isLdCreate ? 'Giao dự án' : 'Đề nghị dự án') + ' ' + draft.code,
      sub: isRv ? '' : (isLdCreate ? 'Người lập: Nguyễn Văn An · Phòng Tổng hợp' : 'Người lập: Lê Minh Tâm · Phòng Tổng hợp'),
      badge: isRv ? (editing ? 'Đang sửa' : isGd ? 'Chỉ xem' : 'Chế độ duyệt') : submitted ? 'Đã gửi · chỉ xem' : 'Nháp',
      badgeCls: isRv ? (editing ? CHIP.amber : CHIP.blue) : submitted ? CHIP.green : CHIP.gray,
      hasEditBtn: isRv && canAct,
      editing: isRv && editing,
      editLabel: editing ? 'Đóng chế độ sửa' : 'Sửa trước khi duyệt',
      editToggle: () => set({ rEdit: !editing, rConfirm: '' }),
      isCreate: !isRv, isReview: isRv
    },
    cr, rv, rvd, pr, wa
  };
}

// Thanh 6 bước của hồ sơ: ô số theo tình trạng bước (đang làm, có lỗi, đã đủ).
function WizSteps({ steps }) {
  return (
    <div className="grid grid-cols-6 border-b border-line" role="tablist" aria-label="Các bước của hồ sơ">
      {(steps || []).map((s) => (
        <button key={s.n} type="button" role="tab" aria-selected={s.on} onClick={s.pick}
          className={`flex gap-2 items-start px-3 py-2.5 border-0 [font-family:inherit] text-left cursor-pointer min-w-0 ${s.on ? 'bg-white [box-shadow:inset_0_-2px_0_var(--primary)]' : 'bg-transparent hover:bg-subtle-bg'}`}>
          <span className={`ds-step-n mt-px ${s.nCls}`}>
            {s.on ? s.n : s.er ? <Icon d={IC.alert} size={12} stroke={2.2} /> : s.n < 6 ? <Icon d={IC.check} size={12} stroke={2.4} /> : s.n}
          </span>
          <span className="flex flex-col min-w-0 leading-tight gap-0.5">
            <small className={`text-xs ${s.ch ? 'text-warning font-medium' : s.er ? 'text-error' : 'text-muted'}`}>{s.sm}</small>
            <span className={`text-sm ${s.on ? 'font-semibold text-strong' : 'text-fg'}`}>{s.label}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

// Nút chọn nhanh một giá trị.
function Picks({ items, label }) {
  return (
    <div className="flex gap-1.5 flex-wrap items-center" role="group" aria-label={label}>
      {(items || []).map((c) => (
        <button key={c.t} className={PICK(c.on)} type="button" aria-pressed={c.on} onClick={c.pick}>{c.t}</button>
      ))}
    </div>
  );
}

export default function GvProjectFlow() {
  const { nav, who, crumbs, head, tabs, isWz, isCr, isRv, rv, roleOpts, wz, cr, rvd, isPr, pr, isWa, wa } = useGvProjectFlow();
  const tabBar = (
    <div className="tabs" role="tablist" aria-label="Luồng dự án">
      {(tabs || []).map((t) => (
        <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}{t.n != null ? <span className="tab-count">{t.n}</span> : null}</button>
      ))}
    </div>
  );
  const meta = isPr ? (
    <>
      <span>DA-07 · Số hóa hồ sơ lưu trữ 2026</span>
      <span>Chủ trì <b>Phạm Thu Hà</b></span>
    </>
  ) : isWa ? (
    <span>{wa.queue.length} yêu cầu chờ duyệt · Nguyễn Văn An (Lãnh đạo phòng)</span>
  ) : isRv ? (
    <span>{rv.qNote}</span>
  ) : (
    <span>{wz.sub}</span>
  );
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <PageHeader
            crumbs={crumbs}
            title={head.title}
            meta={meta}
            help={HELP}
            helpTitle="Hướng dẫn: Dự án"
            actions={<>
              {isWz ? (
                <>
                  <span className="text-xs text-muted">Xem trước với</span>
                  <div className="segmented" role="radiogroup" aria-label="Xem trước với vai trò">
                    {(roleOpts || []).map((o) => (
                      <button key={o.label} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </>
              ) : null}
              <a className="btn" href="#/GvProjects">Về Danh sách dự án</a>
            </>}
            tabs={tabBar}
          />
          {isWz ? (
            <div className={`grid gap-4 items-start ${isRv ? 'grid-cols-[260px_minmax(0,1fr)]' : 'grid-cols-1'}`}>
              {isRv ? (
                <aside className={PANEL} aria-label="Hàng chờ Phê duyệt dự án">
                  <div className={PH}>
                    <h2 className={HD}>Phê duyệt dự án</h2>
                    <span className="tab-count">{rv.queue.length}</span>
                  </div>
                  <div className="flex flex-col">
                    {(rv.queue || []).map((q) => (
                      <button key={q.code} className={QI(q.on)} type="button" onClick={q.pick} aria-current={q.on ? 'true' : undefined}>
                        <span className="flex gap-1.5 items-center flex-wrap">
                          <span className="font-mono text-xs text-muted">{q.code}</span>
                          <span className={q.chipCls}>{q.chip}</span>
                        </span>
                        <span className="text-sm font-medium text-strong leading-[1.35]">{q.name}</span>
                        <small className="text-xs text-muted">{q.by} · gửi {q.at}</small>
                      </button>
                    ))}
                  </div>
                </aside>
              ) : null}
              <div className="flex flex-col gap-4 min-w-0">
                {isRv ? (
                  <section className={PANEL} aria-label="Hồ sơ đề nghị dự án">
                    <div className="flex items-start gap-3 px-4 py-3">
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <span className="flex gap-2 items-center"><span className="font-mono text-xs text-muted">{rv.p.code}</span><span className={rv.stateCls}>{rv.state}</span></span>
                        <h2 className="m-0 text-base font-semibold text-strong">{rv.p.name}</h2>
                        <small className="text-xs text-muted">Người đề nghị {rv.p.by} · gửi {rv.p.at} · {rv.p.scale}</small>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 flex-wrap px-4 py-3 border-t border-line bg-subtle-bg">
                      <Stepper steps={rv.route} current={rv.routeCur} label="Tuyến duyệt" />
                      <span className="ml-auto text-xs text-muted">{GD_WATCH}</span>
                    </div>
                    {rv.isWatch ? (
                      <div className="flex items-center gap-2 px-4 py-2.5 border-t border-line text-sm text-muted">
                        <Icon d={ICON_LOCK} size={14} />
                        <span>Bạn đang theo dõi hồ sơ này ở chế độ chỉ xem. Người duyệt: Lãnh đạo phòng Nguyễn Văn An.</span>
                      </div>
                    ) : null}
                  </section>
                ) : null}
                {isRv && rv.hasDiff ? (
                  <section className={PANEL} aria-label="Thay đổi của người duyệt">
                    <div className={PH}>
                      <h2 className={HD}>Thay đổi của người duyệt</h2>
                      <span className="text-xs text-muted">{rv.diffNote}</span>
                      {rv.canDiscard ? <button className="btn sm ml-auto" type="button" onClick={rv.discard}>Bỏ thay đổi</button> : null}
                    </div>
                    <table className={TBL}>
                      <colgroup><col /><col className="w-40" /><col className="w-40" /><col className="w-24" /></colgroup>
                      <thead><tr><th>Trường</th><th>Trước khi sửa</th><th>Sau khi sửa</th><th /></tr></thead>
                      <tbody>
                        {(rv.diff || []).map((d) => (
                          <tr key={d.k}>
                            <td>{d.k}</td>
                            <td className="text-muted line-through tabular-nums">{d.from}</td>
                            <td className="font-medium text-primary tabular-nums">{d.to}</td>
                            <td className="text-right"><button className="link" type="button" onClick={d.go}>Bước {d.step}</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                ) : null}
                <section className={PANEL} aria-label={wz.title}>
                  <div className={PH}>
                    <h2 className={HD}>{wz.title}</h2>
                    <span className={wz.badgeCls}>{wz.badge}</span>
                    {wz.hasEditBtn ? (
                      <span className="ml-auto flex items-center gap-1.5">
                        <HelpTip label="Trường được sửa trước khi duyệt" align="end">Được sửa trước khi duyệt: Ngày kết thúc, Kinh phí dự kiến (Bước 1) và tỷ lệ thành viên theo KNL (Bước 3). Thay đổi lưu vào lịch sử hồ sơ cùng quyết định duyệt.</HelpTip>
                        <button className="btn sm" type="button" aria-pressed={wz.editing} onClick={wz.editToggle}>{wz.editLabel}</button>
                      </span>
                    ) : null}
                  </div>
                  <WizSteps steps={wz.steps} />
                  <div className="flex flex-col gap-4 p-4">
                    {wz.hasErr ? (
                      <div className="banner err items-start" role="alert">
                        <Icon d={IC.alert} />
                        <div className="flex flex-col gap-0.5">
                          <b className="font-semibold">{wz.errTitle}</b>
                          <ul className="m-0 pl-4 list-disc">
                            {(wz.errs || []).map((e) => <li key={e}>{e}</li>)}
                          </ul>
                        </div>
                      </div>
                    ) : null}
                    {wz.isS1 ? (
                      <>
                        <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                          {(wz.s1.fields || []).map((f) => (
                            <div key={f.k} className={`${FLD} ${f.wide ? 'col-span-2' : ''}`}>
                              <span className={LBL}>
                                {f.k}{f.req ? <span className="req-star">*</span> : null}
                                {f.chg ? <Badge tone="info">Đã sửa</Badge> : null}
                              </span>
                              <div className={`${f.cls} ${f.empty ? 'text-faint' : ''}`}>{f.v}</div>
                              {f.chg ? <small className="text-xs text-muted">Trước khi sửa: {f.was}</small> : null}
                              {f.hasOpts ? <Picks items={f.opts} label={`Chọn ${f.k}`} /> : null}
                              {f.bad ? (
                                <span className="flex gap-2 items-center">
                                  <span className="text-xs text-error">{f.err}</span>
                                  {f.hasFix ? <button className="btn sm" type="button" onClick={f.fix}>{f.fixLabel}</button> : null}
                                </span>
                              ) : null}
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-col gap-3 pt-4 border-t border-line">
                          <h3 className={HD}>Thông tin bổ sung theo loại dự án</h3>
                          <div className="grid grid-cols-3 gap-y-3 gap-x-4">
                            {(wz.s1.extra || []).map((f) => (
                              <div key={f.k} className={FLD}><span className={LBL}>{f.k}</span><div className={VAL.def}>{f.v}</div></div>
                            ))}
                          </div>
                        </div>
                      </>
                    ) : null}
                    {wz.isS2 ? (
                      <>
                        <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                          <div className={FLD}>
                            <span className={LBL}>Chủ trì <span className="req-star">*</span><HelpTip label="Vai trò Chủ trì">Chủ trì báo cáo tiến độ và báo hoàn thành dự án.</HelpTip></span>
                            <div className={VAL.def}>{wz.s2.lead}</div>
                          </div>
                          <div className={FLD}>
                            <span className={LBL}>Thêm Phối hợp</span>
                            <div className="flex gap-2 flex-wrap items-center min-h-8">
                              {(wz.s2.avail || []).map((a) => (
                                <button key={a.name} className="btn sm" type="button" onClick={a.add}><Icon d={IC.plus} size={14} />{a.name}</button>
                              ))}
                              {wz.s2.noAvail ? <small className="text-xs text-muted">Đã thêm hết chuyên viên của phòng.</small> : null}
                            </div>
                          </div>
                        </div>
                        <table className={`${TBL} border border-line rounded-md`}>
                          <colgroup><col /><col className="w-40" /><col className="w-16" /></colgroup>
                          <thead><tr><th>Thành viên</th><th>Vai trò</th><th><span className="sr-only">Thao tác</span></th></tr></thead>
                          <tbody>
                            {(wz.s2.people || []).map((p) => (
                              <tr key={p.name}>
                                <td className="font-medium text-strong">{p.name}</td>
                                <td>{p.role === 'Chủ trì' ? <Badge tone="info">Chủ trì</Badge> : p.role}</td>
                                <td className="text-right">{p.rm ? <button className="icon-btn" type="button" aria-label={`Bỏ ${p.name} khỏi dự án`} onClick={p.remove}><Icon d={IC.x} size={14} /></button> : null}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {wz.s2.hasWarn ? <p className="m-0 text-xs text-error">{wz.s2.warn}</p> : null}
                      </>
                    ) : null}
                    {wz.isS3 ? (
                      <>
                        <div className="flex items-center gap-1.5">
                          <h3 className={HD}>Ma trận tỷ lệ thành viên theo KNL</h3>
                          <HelpTip label="Quy tắc phân bổ">4 KNL cố định theo loại dự án. Tổng mỗi cột phải bằng 100%; Chủ trì phải có tỷ lệ lớn hơn 0 ở ít nhất một KNL.</HelpTip>
                          <span className="text-xs text-muted">mỗi cột phải bằng 100%</span>
                        </div>
                        <table className={`${TBL} border border-line`}>
                          <colgroup><col className="w-52" /><col /><col /><col /><col /></colgroup>
                          <thead>
                            <tr>
                              <th>Thành viên</th>
                              {(wz.s3.cols || []).map((c) => (
                                <th key={c.code} className="text-center whitespace-normal"><span className="block font-mono text-fg">{c.code}</span><span className="block font-normal">{c.name}</span></th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {(wz.s3.rows || []).map((r) => (
                              <tr key={r.name}>
                                <td><span className="block font-medium text-strong">{r.name}</span><small className="text-xs text-muted">{r.role}</small></td>
                                {(r.cells || []).map((x) => (
                                  <td key={x.k} className={`text-center ${x.chg ? 'bg-primary-50 [box-shadow:inset_0_-2px_0_var(--primary)]' : ''}`}>
                                    <span className="inline-flex items-center gap-1.5">
                                      {x.ed ? <button className={PM} type="button" aria-label={`Giảm 10 · ${r.name} · ${x.k}`} onClick={x.dec}>−10</button> : null}
                                      <span className="min-w-10 text-center font-semibold tabular-nums">{x.v}%</span>
                                      {x.ed ? <button className={PM} type="button" aria-label={`Tăng 10 · ${r.name} · ${x.k}`} onClick={x.inc}>+10</button> : null}
                                    </span>
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr className="bg-subtle-bg">
                              <td className="font-medium text-strong">Tổng theo KNL</td>
                              {(wz.s3.tots || []).map((t) => (
                                <td key={t.k} className="text-center">
                                  <span className={`${t.ok ? CHIP.green : CHIP.red} tabular-nums`}>{t.ok ? <Icon d={IC.check} size={12} stroke={2.4} /> : null}{t.label}</span>
                                </td>
                              ))}
                            </tr>
                          </tfoot>
                        </table>
                      </>
                    ) : null}
                    {wz.isS4 ? (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted">Thời hạn dự án <span className="tabular-nums text-fg">{wz.s4.range}</span></span>
                          <HelpTip label="Ngày của nhóm việc">Ngày của nhóm việc tính tự động.</HelpTip>
                          {wz.ed ? (
                            <span className="ml-auto flex gap-2">
                              <button className="btn sm" type="button"><Icon d={IC.plus} size={14} />Thêm nhóm việc</button>
                              <button className="btn sm" type="button" onClick={wz.s4.add} disabled={wz.s4.added}><Icon d={IC.plus} size={14} />Thêm việc chi tiết</button>
                            </span>
                          ) : null}
                        </div>
                        <table className={`${TBL} border border-line`}>
                          <colgroup><col className="w-14" /><col /><col className="w-[14%]" /><col className="w-[14%]" /><col className="w-24" /><col className="w-44" /><col className="w-[13%]" /></colgroup>
                          <thead><tr><th>STT</th><th>Nội dung công việc</th><th>Phòng chủ trì</th><th>Phòng phối hợp</th><th>Từ ngày</th><th>Đến ngày</th><th>Nhân sự thực hiện</th></tr></thead>
                          <tbody>
                            {(wz.s4.rows || []).map((w) => (w.group ? (
                              <tr key={w.seq} className="bg-subtle-bg font-semibold text-strong">
                                <td>{w.seq}</td><td>{w.name}</td><td>{w.lead}</td><td />
                                <td className="tabular-nums">{w.s}</td><td className="tabular-nums">{w.e}</td><td className="font-normal text-muted">{w.who}</td>
                              </tr>
                            ) : (
                              <tr key={w.seq} className={w.isNew ? 'bg-primary-50' : w.isOut ? 'bg-error-bg' : ''}>
                                <td className="text-muted tabular-nums pl-6!">{w.seq}</td><td>{w.name}</td><td>{w.lead}</td><td>{w.sup}</td>
                                <td className="tabular-nums">{w.s}</td><td className={`tabular-nums ${w.isOut ? 'text-error font-semibold' : ''}`}>{w.e}</td><td>{w.who}</td>
                              </tr>
                            )))}
                          </tbody>
                        </table>
                        {wz.s4.hasOut ? (
                          <div className="flex items-center gap-2 text-sm text-error">
                            <Icon d={IC.alert} size={14} className="flex-none" />
                            <span className="flex-1">{wz.s4.outMsg}</span>
                            {wz.ed ? <button className="btn sm" type="button" onClick={wz.s4.fix}>Sửa Đến ngày thành {wz.s4.end}</button> : null}
                          </div>
                        ) : null}
                      </>
                    ) : null}
                    {wz.isS5 ? (
                      <div className={FLD}>
                        <span className={LBL}>Tệp đính kèm<HelpTip label="Nơi lưu tệp">Tệp lưu vào ngăn “Hồ sơ ban đầu” trong Tài liệu của dự án.</HelpTip></span>
                        <ul className="list-none m-0 p-0 border border-line rounded-md">
                          {(wz.s5.files || []).map((f) => (
                            <li key={f.name} className="flex items-center gap-2 px-3 py-2 border-t border-line first:border-t-0 text-sm">
                              <Icon d={ICON_FILE} className="text-muted flex-none" />
                              <span className="flex-1 min-w-0 truncate">{f.name}</span>
                              <small className="text-xs text-muted tabular-nums">{f.size}</small>
                            </li>
                          ))}
                        </ul>
                        {wz.ed ? <button className="btn sm self-start" type="button" onClick={wz.s5.add}><Icon d={IC.plus} size={14} />Đính kèm</button> : null}
                      </div>
                    ) : null}
                    {wz.isS6 ? (
                      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-6">
                        <dl className="kv plain m-0 [align-content:start]">
                          {(wz.s6.sum || []).map((x) => (
                            <div key={x.k}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                          ))}
                        </dl>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2 pb-2">
                            <h3 className={HD}>Kiểm tra hồ sơ</h3>
                            <span className={`${wz.s6.leftCls} ml-auto`}>{wz.s6.left}</span>
                          </div>
                          <ul className="list-none m-0 p-0 border-t border-line">
                            {(wz.s6.checks || []).map((c) => (
                              <li key={c.k} className={`grid grid-cols-[18px_minmax(0,1fr)_minmax(0,1fr)_auto] gap-2.5 items-center py-2 border-b border-line text-sm ${c.bad ? 'bg-error-bg -mx-2 px-2' : ''}`}>
                                <Icon d={c.ok ? IC.check : IC.alert} size={16} stroke={2} className={c.ok ? 'text-success' : 'text-error'} />
                                <span className="text-fg">{c.k}</span>
                                <small className={`text-xs ${c.bad ? 'text-error' : 'text-muted'}`}>{c.v}</small>
                                {c.bad ? <button className="link text-xs" type="button" onClick={c.go}>Sửa ở Bước {c.n}</button> : <span />}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : null}
                  </div>
                  {wz.isS6 && wz.isCreate ? (
                    <div className="flex items-center gap-4 flex-wrap px-4 py-3 border-t border-line bg-subtle-bg">
                      <span className="text-xs font-medium text-muted">{cr.routeTitle}</span>
                      <Stepper steps={cr.route} current={cr.routeCur} label={cr.routeTitle} />
                      {cr.hasWatch ? <span className="ml-auto text-xs text-muted">{GD_WATCH}</span> : null}
                    </div>
                  ) : null}
                  {wz.isS6 && wz.isReview && rvd.showReason ? (
                    <div className={SEC}>
                      <label className={FLD}>
                        <span className={LBL}>Nhận xét / Lý do trả lại <small className="text-xs font-normal text-muted">(bắt buộc khi Trả lại)</small></span>
                        <textarea className={`input h-auto resize-none ${rvd.bad ? 'border-error' : ''}`} rows="2" placeholder="Chưa nhập" value={rvd.reason} onChange={(e) => rvd.setReason(e.target.value)} aria-invalid={rvd.bad || undefined} />
                      </label>
                      <div className="flex gap-2 flex-wrap items-center">
                        <small className="text-xs text-muted">Chọn nhanh:</small>
                        <Picks items={rvd.chips} label="Lý do chọn nhanh" />
                        <button className="link text-xs" type="button" onClick={rvd.clear}>Xóa</button>
                      </div>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-2 flex-wrap px-4 py-3 border-t border-line">
                    <button className="btn" type="button" onClick={wz.prev} disabled={!wz.canPrev}><Icon d={ICON_CHEV_L} size={14} />Quay lại</button>
                    <button className="btn" type="button" onClick={wz.next} disabled={!wz.canNext}>Tiếp<Icon d={IC.chevR} size={14} /></button>
                    <small className="text-xs text-muted">{wz.navNote}</small>
                    <span className="ml-auto flex items-center gap-2 flex-wrap justify-end">
                      {wz.isCreate && wz.isS6 ? (
                        <>
                          <small className={`text-xs ${cr.canSubmit || cr.done ? 'text-muted' : 'text-error'}`}>{cr.btnNote}</small>
                          {cr.canOpen ? <button className="btn" type="button" onClick={cr.open}>Mở ở Phê duyệt dự án</button> : null}
                          <button className="btn" type="button" onClick={cr.saveDraft}>{cr.draftLabel}</button>
                          <button className="btn primary" type="button" onClick={cr.submit} disabled={!cr.canSubmit}>{cr.submitLabel}</button>
                        </>
                      ) : null}
                      {wz.isReview && wz.isS6 && rvd.canAct ? (
                        <>
                          {rvd.hasErr ? <span className="text-xs text-error" role="alert">{rvd.err}</span> : null}
                          <HelpTip label="Hệ quả của quyết định" align="end">{rv.warn}</HelpTip>
                          <button className="btn text-error" type="button" onClick={rvd.ret}>Trả lại</button>
                          <button className={`btn primary ${rvd.approveOk ? '' : 'opacity-50'}`} type="button" onClick={rvd.approve}>{rvd.approveLabel}</button>
                        </>
                      ) : null}
                      {wz.isReview && wz.isS6 && rvd.watch ? <small className="text-xs text-muted">{rvd.watchMsg}</small> : null}
                    </span>
                  </div>
                </section>
              </div>
            </div>
          ) : null}
          {isPr ? (
            <section className={PANEL} aria-label="Tiến độ việc chi tiết DA-07">
              <div className={PH}>
                <h2 className={HD}>Việc chi tiết</h2><span className="tab-count">18</span>
                <span className="ml-auto text-sm text-muted">Tiến độ dự án hiện tại <b className="font-semibold text-strong tabular-nums">{pr.proj}</b> · {pr.projNote}</span>
              </div>
              <table className={TBL}>
                <colgroup><col className="w-14" /><col /><col className="w-32" /><col className="w-24" /><col className="w-44" /><col className="w-72" /><col className="w-52" /></colgroup>
                <thead>
                  <tr>
                    <th>STT</th><th>Nội dung công việc</th><th>Nhân sự thực hiện</th><th>Đến ngày</th><th>Trạng thái</th><th>Tiến độ</th>
                    <th><span className="inline-flex items-center gap-1">Hoàn thành<HelpTip label="Gửi duyệt hoàn thành" align="end">Việc đạt 100% cần gửi duyệt hoàn thành để Lãnh đạo phòng xác nhận.</HelpTip></span></th>
                  </tr>
                </thead>
                <tbody>
                  {(pr.rows || []).map((r) => (
                    <tr key={r.seq} className={`${r.ed ? '' : 'text-muted'} ${r.chg ? 'bg-primary-50 [box-shadow:inset_3px_0_0_var(--primary)]' : ''}`}>
                      <td className="tabular-nums">{r.seq}</td>
                      <td className={r.ed ? 'text-fg' : ''}>{r.name}</td>
                      <td>{r.who}</td>
                      <td className={`tabular-nums ${r.over ? 'text-error font-medium' : ''}`}>{r.e}</td>
                      <td><span className={r.stCls}>{r.st}</span></td>
                      <td>
                        <span className="flex gap-1.5 items-center">
                          {r.ed ? <button className={PM} type="button" aria-label={`Giảm 10 · việc ${r.seq}`} onClick={r.dec}>−10</button> : null}
                          <span className="flex-1 h-1.5 rounded-full bg-sunken overflow-hidden min-w-12" title={r.vT}><i className={`block h-full rounded-full ${r.barC}`} style={{ width: r.w }} /></span>
                          {r.ed ? <button className={PM} type="button" aria-label={`Tăng 10 · việc ${r.seq}`} onClick={r.inc}>+10</button> : null}
                          <b className="min-w-16 text-right font-semibold tabular-nums text-strong">{r.vT}</b>
                        </span>
                      </td>
                      <td>
                        {r.canReq ? <button className="btn sm" type="button" onClick={r.req}>Gửi duyệt hoàn thành</button> : null}
                        {r.hasNote ? <small className={`text-xs ${r.noteCls}`}>{r.note}</small> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex items-center gap-2 px-4 py-3 border-t border-line">
                <small className="text-xs text-muted">{pr.footNote}</small>
                <span className="ml-auto flex gap-2">
                  {pr.hasChanges ? <button className="btn" type="button" onClick={pr.undo}>Bỏ thay đổi</button> : null}
                  <button className="btn primary" type="button" onClick={pr.save} disabled={!pr.hasChanges}>Lưu báo cáo</button>
                </span>
              </div>
            </section>
          ) : null}
          {isWa ? (
            <div className="grid grid-cols-[280px_minmax(0,1fr)] gap-4 items-start">
              <aside className={PANEL} aria-label="Yêu cầu hoàn thành chờ duyệt">
                <div className={PH}>
                  <h2 className={HD}>Chờ duyệt</h2>
                  <span className="tab-count">{wa.queue.length}</span>
                </div>
                <div className="flex flex-col">
                  {(wa.queue || []).map((q) => (
                    <button key={q.seq} className={QI(q.on)} type="button" onClick={q.pick} aria-current={q.on ? 'true' : undefined}>
                      <span className="flex gap-1.5 items-center">
                        <span className="font-mono text-xs text-muted">DA-07 · {q.seq}</span>
                        {q.isNew ? <span className={CHIP.blue}>mới</span> : null}
                      </span>
                      <span className="text-sm font-medium text-strong leading-[1.35]">{q.name}</span>
                      <small className="text-xs text-muted">{q.by} · {q.at}</small>
                    </button>
                  ))}
                  {wa.empty ? <EmptyState compact title="Không còn yêu cầu hoàn thành việc chi tiết nào chờ duyệt." /> : null}
                </div>
                {wa.hasDone ? (
                  <div className="flex flex-col gap-1 px-4 py-3 border-t border-line">
                    <small className="text-xs font-medium text-muted">Đã xử lý hôm nay</small>
                    {(wa.done || []).map((d) => (
                      <div key={d.seq} className="flex items-center justify-between gap-2 text-sm"><span className="min-w-0 truncate">{d.seq} · {d.name}</span><span className={d.cls}>{d.t}</span></div>
                    ))}
                  </div>
                ) : null}
              </aside>
              {wa.hasSel ? (
                <section className={PANEL} aria-label={`Yêu cầu ${wa.sel.rid}`}>
                  <div className="flex items-start gap-3 px-4 py-3">
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <h2 className="m-0 text-base font-semibold text-strong">{wa.sel.name}</h2>
                      <small className="text-xs text-muted">Yêu cầu {wa.sel.rid} · việc chi tiết {wa.sel.seq} · DA-07 Số hóa hồ sơ lưu trữ 2026</small>
                    </div>
                    <a className="btn sm ml-auto" href="#/GvProjects">Xem chi tiết dự án</a>
                  </div>
                  <div className="px-4 py-3 border-t border-line bg-subtle-bg">
                    <Stepper steps={[{ label: 'Chủ trì gửi yêu cầu', sub: wa.sel.by + ' · ' + wa.sel.at }, { label: 'Lãnh đạo phòng duyệt', sub: 'Nguyễn Văn An · Đang chờ duyệt' }, { label: 'Áp kết quả', sub: 'Việc chuyển Hoàn thành' }]} current={1} label="Tuyến duyệt" />
                  </div>
                  <div className="px-4 py-2 border-t border-line">
                    <dl className="kv plain m-0">
                      <div><dt>Người gửi</dt><dd>{wa.sel.by} (Chủ trì dự án)</dd></div>
                      <div><dt>Thời điểm gửi</dt><dd className="tabular-nums">{wa.sel.at}</dd></div>
                      <div><dt>Tiến độ hiện tại</dt><dd className="tabular-nums">{wa.sel.pr}%</dd></div>
                      <div><dt>Kết quả thực hiện</dt><dd>{wa.sel.result}</dd></div>
                      <div>
                        <dt>Minh chứng</dt>
                        <dd>
                          <span className="flex flex-col gap-1">
                            {(wa.sel.files || []).map((f) => (
                              <a key={f} className="inline-flex gap-1.5 items-center text-sm" href="#"><Icon d={ICON_FILE} size={14} className="text-muted flex-none" />{f}</a>
                            ))}
                            {wa.sel.noFiles ? <small className="text-xs text-muted">Không có tệp đính kèm</small> : null}
                          </span>
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="px-4 py-3 border-t border-line bg-subtle-bg text-sm text-fg leading-[1.55]">{wa.impact}</div>
                  <div className="flex justify-end gap-2 items-center px-4 py-3 border-t border-line">
                    <button className="btn text-error" type="button" onClick={wa.ret}>Trả lại</button>
                    <button className="btn primary" type="button" onClick={wa.approve}>Duyệt</button>
                  </div>
                </section>
              ) : null}
            </div>
          ) : null}
        </div>
      </main>
      <ConfirmDialog open={cr.confirming} title={cr.confirmTitle} confirm={cr.submitLabel} onConfirm={cr.confirm} onClose={cr.cancel}>
        <p className="m-0">{cr.confirmMsg}</p>
      </ConfirmDialog>
      <ConfirmDialog open={rvd.confirming} title={rvd.confirmTitle} confirm={rvd.okLabel} danger={rvd.danger} onConfirm={rvd.confirm} onClose={rvd.cancel}>
        <p className="m-0">{rvd.confirmMsg}</p>
        {rvd.danger ? <p className="m-0 text-muted">Lý do: {rvd.reason}</p> : null}
        <p className="m-0 text-xs text-muted">Quyết định không hoàn tác.</p>
      </ConfirmDialog>
      <ConfirmDialog open={isWa && wa.hasSel && wa.modeApprove} title={`Duyệt hoàn thành việc ${wa.sel.seq}?`} confirm="Xác nhận duyệt" onConfirm={wa.confirmApprove} onClose={wa.cancel}>
        <p className="m-0">{wa.impact.split(' Nếu trả lại')[0]}</p>
        <label className={FLD}>
          <span className={LBL}>Nhận xét (tùy chọn)</span>
          <textarea className="input h-auto resize-none" rows="2" placeholder="Không bắt buộc" value={wa.note} onChange={(e) => wa.setNote(e.target.value)} />
        </label>
        <Picks items={[{ t: 'Đạt yêu cầu, đúng phạm vi', on: wa.noteOn, pick: wa.noteOk }]} label="Nhận xét chọn nhanh" />
        <p className="m-0 text-xs text-muted">Quyết định không hoàn tác.</p>
      </ConfirmDialog>
      <ConfirmDialog open={isWa && wa.hasSel && wa.modeReturn} title={`Trả lại việc ${wa.sel.seq}?`} confirm="Xác nhận trả lại" danger onConfirm={wa.confirmReturn} onClose={wa.cancel}>
        <div className={FLD}>
          <span className={LBL}>Tiến độ mới (0–99%) <span className="req-star">*</span></span>
          <div className="flex gap-1.5 items-center flex-wrap">
            <Picks items={wa.quick} label="Tiến độ chọn nhanh" />
            <button className={PM} type="button" aria-label="Giảm 10" onClick={wa.pDec}>−10</button>
            <b className={`min-w-19 text-center font-semibold tabular-nums ${wa.progBad ? 'text-error' : 'text-strong'}`}>{wa.progT}</b>
            <button className={PM} type="button" aria-label="Tăng 10" onClick={wa.pInc}>+10</button>
          </div>
        </div>
        <label className={FLD}>
          <span className={LBL}>Lý do trả lại <span className="req-star">*</span></span>
          <textarea className={`input h-auto resize-none ${wa.reasonBad ? 'border-error' : ''}`} rows="2" placeholder="Chưa nhập" value={wa.reason} onChange={(e) => wa.setReason(e.target.value)} aria-invalid={wa.reasonBad || undefined} />
        </label>
        <Picks items={wa.chips} label="Lý do chọn nhanh" />
        {wa.hasErr ? <p className="m-0 text-xs text-error" role="alert">{wa.err}</p> : null}
      </ConfirmDialog>
      {isCr && cr.toast ? <Toast onDone={cr.hideToast} ms={6000}>{cr.doneMsg}</Toast> : null}
      {isRv && rv.toast ? <Toast onDone={rv.hideToast} ms={6000}>{rv.result}</Toast> : null}
      {isPr && pr.hasMsg ? <Toast onDone={pr.hideMsg} ms={5000}>{pr.msg}</Toast> : null}
      {isWa && wa.hasMsg ? <Toast onDone={wa.hideMsg} ms={6000}>{wa.msg}</Toast> : null}
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
