import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, Tip, HelpTip, Modal, EmptyState, Toast, Toolbar, SearchInput, Icon, IC } from "../shared/ui.jsx";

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
  gray: 'chip chip-plain',
  mute: 'chip chip-plain text-muted'
};
// Khung, đầu khung, tiêu đề khối.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PH = 'flex items-center gap-2 px-4 py-3 border-b border-line';
const HD = 'm-0 text-sm font-semibold text-strong';
// Bảng trong khung: cột đầu và cột cuối thẳng lề 16px với nội dung khung.
const TBL = 'table w-full table-fixed [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4';
// Trường của biểu mẫu: nhãn trên, ô nhập dưới.
const FLD = 'flex flex-col gap-1 min-w-0';
const LBL = 'text-sm font-medium text-fg';
// Thanh tiến độ: rãnh và phần đã đạt (chiều cao đặt riêng từng chỗ).
const BAR = 'block rounded-full bg-sunken overflow-hidden';
const BAR_I = 'block h-full rounded-full';
// Dòng tiến độ theo KNL / theo thành viên: tên, thanh, phân số, phần trăm.
const HB = 'grid grid-cols-[minmax(0,1fr)_140px_40px_44px] gap-2.5 items-center text-sm py-1.5';
// Ô số liệu gọn (dải chỉ số).
const KPI_N = 'text-xl font-semibold tabular-nums leading-tight';
// Ô của dòng thời gian; hàng dự án cao hơn hàng tháng.
const TLC = 'border-b border-line flex items-center min-w-0';
const TLR = TLC + ' min-h-11';
const PST = { 'Nháp': CHIP.gray, 'Chờ duyệt': CHIP.blue, 'Đang thực hiện': CHIP.blue, 'Hoàn thành': CHIP.green, 'Đã hủy': CHIP.mute };
const WST = { 'Chưa bắt đầu': CHIP.gray, 'Đang làm': CHIP.blue, 'Chờ duyệt hoàn thành': CHIP.amber, 'Hoàn thành': CHIP.green, 'Ngừng': CHIP.mute };
// Tình trạng tiến độ: chip, màu thanh tiến độ, màu thanh của dòng thời gian.
const HEALTH = {
  good: { label: 'Đúng tiến độ', cls: CHIP.green, bar: 'bg-primary', tl: 'bg-success-bg text-success', fill: 'bg-success' },
  warn: { label: 'Cần chú ý', cls: CHIP.amber, bar: 'bg-warning-solid', tl: 'bg-warning-bg text-warning', fill: 'bg-warning-solid' },
  risk: { label: 'Rủi ro cao', cls: CHIP.red, bar: 'bg-error', tl: 'bg-error-bg text-error', fill: 'bg-error' },
  draft: { label: 'Chưa triển khai', cls: CHIP.gray, bar: 'bg-faint', tl: 'bg-sunken text-subtle', fill: 'bg-faint' }
};
const ICON_CHEV_R = 'M9 6l6 6-6 6';
const ICON_FILE = 'M6 3h8l4 4v14H6zM14 3v4h4';
const ICON_LOCK = 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3';
const ICON_DL = 'M12 4v11M7 10l5 5 5-5M5 20h14';
const TODAY = Date.UTC(2026, 11, 4);
const PD = (s) => { const [d, m, y] = s.split('/').map(Number); return Date.UTC(y || 2026, m - 1, d); };
const FD = (s) => (s.split('/').length === 3 ? s : s + '/2026');
const nf = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
const dueOf = (s, e, st) => {
  if (st === 'Hoàn thành' || st === 'Ngừng' || st === 'Đã hủy') return 'Đã kết thúc';
  if (TODAY > PD(e)) return 'Quá hạn';
  const tot = PD(e) - PD(s);
  if (tot > 0 && (PD(e) - TODAY) / tot * 100 <= 25) return 'Sắp hết thời lượng';
  return 'Bình thường';
};
// Tình trạng tiến độ
const healthOf = (st, due) => {
  if (st === 'Nháp' || st === 'Chờ duyệt' || st === 'Đã hủy') return { h: 'draft', rule: 1 };
  if (st === 'Hoàn thành') return { h: 'good', rule: 2 };
  if (due === 'Quá hạn') return { h: 'risk', rule: 3 };
  if (due === 'Sắp hết thời lượng') return { h: 'warn', rule: 4 };
  return { h: 'good', rule: 5 };
};
const KNL = {
  KNL01: { code: 'KNL01', name: 'Tổng hợp – báo cáo' },
  KNL02: { code: 'KNL02', name: 'Hành chính – văn thư' },
  KNL04: { code: 'KNL04', name: 'Nhân sự – đào tạo' },
  KNL05: { code: 'KNL05', name: 'Pháp chế – quy chế' },
  KNL06: { code: 'KNL06', name: 'Lưu trữ hồ sơ' }
};
const KNL_ORDER = ['KNL01', 'KNL02', 'KNL04', 'KNL05', 'KNL06', ''];
const PKNL = ['KNL01', 'KNL02', 'KNL05', 'KNL06'];
const PTH = 'Phòng Tổng hợp', VT = 'Tổ Văn thư – Lưu trữ', CNTT = 'Phòng CNTT', KTO = 'Phòng Kế toán', PC = 'Phòng Pháp chế';
const G = (seq, name) => ({ seq, name, group: true });
const W = (seq, name, sup, s, e, who, pr, st, knl) => ({ seq, name, lead: PTH, sup, s, e, who, pr, st, knl });
const DA07 = [
  G('I', 'Khảo sát và chuẩn bị'),
  W('1.1', 'Khảo sát hiện trạng kho lưu trữ', VT, '02/03', '27/03', 'Phạm Thu Hà', 100, 'Hoàn thành', 'KNL01'),
  W('1.2', 'Lập danh mục hồ sơ cần số hóa', VT, '30/03', '24/04', 'Phạm Thu Hà', 100, 'Hoàn thành', 'KNL06'),
  W('1.3', 'Lập kế hoạch và dự toán kinh phí', KTO, '27/04', '15/05', 'Phạm Thu Hà', 100, 'Hoàn thành', 'KNL01'),
  G('II', 'Chỉnh lý và số hóa'),
  W('2.1', 'Chỉnh lý hồ sơ giai đoạn 2015–2018', VT, '18/05', '19/06', 'Đỗ Văn Long', 100, 'Hoàn thành', 'KNL06'),
  W('2.2', 'Chỉnh lý hồ sơ giai đoạn 2019–2022', VT, '22/06', '31/07', 'Đỗ Văn Long', 100, 'Hoàn thành', 'KNL06'),
  W('2.3', 'Quét hồ sơ 2015–2018', VT, '03/08', '28/08', 'Đỗ Văn Long', 100, 'Hoàn thành', ''),
  W('2.4', 'Quét hồ sơ lưu trữ năm 2019', VT, '12/10', '31/12', 'Đỗ Văn Long', 100, 'Chờ duyệt hoàn thành', ''),
  W('2.5', 'Lập chỉ mục hồ sơ năm 2020', VT, '02/11', '31/12', 'Lê Minh Tâm', 100, 'Chờ duyệt hoàn thành', 'KNL06'),
  W('2.6', 'Quét hồ sơ 2020–2025', VT, '12/10', '30/11', 'Đỗ Văn Long', 80, 'Đang làm', ''),
  W('2.7', 'Nhập siêu dữ liệu hồ sơ 2021–2025', VT, '02/11', '12/12', 'Lê Minh Tâm', 50, 'Đang làm', 'KNL06'),
  G('III', 'Phần mềm quản lý hồ sơ số'),
  W('3.1', 'Thiết kế CSDL hồ sơ số', CNTT, '01/06', '10/07', 'Lê Minh Tâm', 100, 'Hoàn thành', 'KNL06'),
  W('3.2', 'Xây dựng API tra cứu hồ sơ', CNTT, '13/07', '28/08', 'Lê Minh Tâm', 100, 'Hoàn thành', 'KNL06'),
  W('3.3', 'Ứng dụng web tra cứu hồ sơ', CNTT, '01/10', '31/12', 'Lê Minh Tâm', 100, 'Hoàn thành', 'KNL02'),
  W('3.4', 'Phân quyền truy cập theo phòng', CNTT, '02/11', '24/12', 'Lê Minh Tâm', 100, 'Hoàn thành', 'KNL02'),
  W('3.5', 'Kiểm thử, nghiệm thu nội bộ', CNTT, '07/12', '18/12', 'Phạm Thu Hà', 0, 'Chưa bắt đầu', 'KNL01'),
  G('IV', 'Quy chế, hướng dẫn và bàn giao'),
  W('4.1', 'Quy chế khai thác hồ sơ số', PC, '01/09', '30/09', 'Phạm Thu Hà', 100, 'Hoàn thành', 'KNL05'),
  W('4.2', 'Hướng dẫn nghiệp vụ số hóa cho văn thư các phòng', VT, '01/10', '30/10', 'Đỗ Văn Long', 100, 'Hoàn thành', 'KNL02'),
  W('4.3', 'Hồ sơ nghiệm thu, bàn giao', KTO, '21/12', '31/12', 'Phạm Thu Hà', 0, 'Chưa bắt đầu', 'KNL01')
];
const DA09 = [
  W('1', 'Khảo sát quy trình văn phòng hiện tại', PTH, '01/09', '30/09', 'Lê Minh Tâm', 100, 'Hoàn thành', 'KNL01'),
  W('2', 'Chuẩn hóa mẫu văn bản điện tử', VT, '01/10', '31/10', 'Phạm Thu Hà', 100, 'Hoàn thành', 'KNL02'),
  W('3', 'Thiết kế CSDL văn bản đến, đi', CNTT, '01/10', '15/11', 'Lê Minh Tâm', 100, 'Hoàn thành', 'KNL06'),
  W('4', 'Tích hợp chữ ký số', CNTT, '16/11', '15/01/2027', 'Đỗ Văn Long', 40, 'Đang làm', 'KNL02'),
  W('5', 'Liên thông văn bản với eOffice', CNTT, '01/10', '20/11', 'Lê Minh Tâm', 100, 'Hoàn thành', 'KNL02'),
  W('6', 'Cổng web nội bộ tra cứu văn bản', CNTT, '01/11', '31/03/2027', 'Lê Minh Tâm', 30, 'Đang làm', 'KNL06'),
  W('7', 'Ứng dụng đặt phòng họp', CNTT, '01/10', '27/11', 'Đỗ Văn Long', 100, 'Hoàn thành', 'KNL02'),
  W('8', 'Tập huấn chuyển đổi số cho các phòng', PTH, '01/04/2027', '31/05/2027', 'Phạm Thu Hà', 0, 'Chưa bắt đầu', 'KNL04'),
  W('9', 'Đánh giá, nghiệm thu dự án', PTH, '01/06/2027', '30/06/2027', 'Lê Minh Tâm', 0, 'Chưa bắt đầu', 'KNL01')
];
const leaves = (list, pc) => list.filter((w) => !w.group).map((w) => {
  const eff = w.st !== 'Ngừng';
  const done = w.st === 'Hoàn thành';
  const over = eff && !done && TODAY > PD(w.e);
  const up = eff && !done && !over && dueOf(w.s, w.e, w.st) === 'Sắp hết thời lượng';
  return { ...w, pc, eff, done, over, up };
});
const L07 = leaves(DA07, 'DA-07');
const L09 = leaves(DA09, 'DA-09');
const progressOf = (ls) => { const eff = ls.filter((w) => w.eff).length; const d = ls.filter((w) => w.eff && w.done).length; return eff ? d / eff * 100 : 0; };
const PROJECTS = [
  { code: 'DA-07', name: 'Số hóa hồ sơ lưu trữ 2026', lead: 'Phạm Thu Hà', s: '02/03/2026', e: '31/12/2026', st: 'Đang thực hiện', done: 12, total: 18, pr: progressOf(L07) },
  { code: 'DA-09', name: 'Chuyển đổi số văn phòng', lead: 'Lê Minh Tâm', s: '01/09/2026', e: '30/06/2027', st: 'Đang thực hiện', done: 5, total: 9, pr: progressOf(L09) },
  { code: 'DA-11', name: 'Nâng cấp phòng họp trực tuyến', lead: 'Đỗ Văn Long', s: '15/12/2026', e: '31/03/2027', st: 'Chờ duyệt', done: 0, total: 7, pr: 0 },
  { code: 'DA-04', name: 'Chuẩn hóa mẫu biểu hành chính', lead: 'Phạm Thu Hà', s: '02/02/2026', e: '30/06/2026', st: 'Hoàn thành', done: 6, total: 6, pr: 100 }
].map((p) => {
  const due = dueOf(p.s, p.e, p.st);
  const hh = healthOf(p.st, due);
  const H = HEALTH[hh.h];
  const tot = Math.round((PD(p.e) - PD(p.s)) / 864e5);
  const left = Math.round((PD(p.e) - TODAY) / 864e5);
  const why = hh.rule === 1 ? 'Dự án chưa triển khai (' + p.st + ')'
    : hh.rule === 2 ? 'Dự án đã hoàn thành'
    : hh.rule === 3 ? 'Dự án đã quá hạn'
    : hh.rule === 4 ? 'Còn ' + left + '/' + tot + ' ngày (' + nf(left / tot * 100) + '%), dưới ngưỡng 25% thời lượng'
    : 'Còn ' + left + '/' + tot + ' ngày (' + nf(left / tot * 100) + '%), chưa quá hạn';
  return { ...p, due, health: hh.h, rule: hh.rule, hLabel: H.label, hCls: H.cls, hWhy: why, barC: H.bar, tl: H.tl, fill: H.fill, prT: nf(p.pr) + '%', prW: p.pr.toFixed(2) + '%', stCls: PST[p.st], dueC: due === 'Bình thường' ? 'text-success' : due === 'Đã kết thúc' ? 'text-muted' : due === 'Quá hạn' ? 'text-error' : 'text-warning' };
});
const PBY = {}; PROJECTS.forEach((p) => { PBY[p.code] = p; });
const WRS = [
  { id: 'w1', week: '30/11 – 06/12', who: 'Phạm Thu Hà', role: 'Chủ trì', body: 'Chuẩn bị kịch bản kiểm thử nội bộ; gửi duyệt hoàn thành việc 2.4 và 2.5.', hard: 'Việc 2.6 trễ hạn 4 ngày', prop: 'Thuê thêm một máy quét A3 tới 15/12', pp: 67, rev: false },
  { id: 'w2', week: '30/11 – 06/12', who: 'Đỗ Văn Long', role: 'Phối hợp', body: 'Quét xong 412 hồ sơ năm 2019 (việc 2.4); lũy kế 1.240/1.550 hồ sơ.', hard: 'Máy quét A3 hỏng hai ngày 01–02/12', prop: 'Xin gia hạn việc 2.6 tới 11/12', pp: 80, rev: false },
  { id: 'w3', week: '23/11 – 29/11', who: 'Lê Minh Tâm', role: 'Phối hợp', body: 'Bàn giao ứng dụng tra cứu và phân quyền theo phòng (3.3, 3.4); lập chỉ mục hồ sơ năm 2020.', hard: 'Không', prop: 'Không', pp: 50, rev: true },
  { id: 'w4', week: '23/11 – 29/11', who: 'Phạm Thu Hà', role: 'Chủ trì', body: 'Họp với Phòng CNTT chốt giao diện ứng dụng tra cứu; rà soát tiến độ nhóm II.', hard: 'Không', prop: 'Không', pp: 67, rev: true }
];
const DOCS = [
  ['Tờ trình đề nghị dự án DA-07.pdf', 'Hồ sơ ban đầu', '02/03/2026', 'Phạm Thu Hà'],
  ['Kế hoạch số hóa hồ sơ 2026.docx', 'Hồ sơ ban đầu', '02/03/2026', 'Phạm Thu Hà'],
  ['Dự toán kinh phí số hóa.xlsx', 'Hồ sơ ban đầu', '02/03/2026', 'Phạm Thu Hà'],
  ['Biên bản khảo sát kho lưu trữ.pdf', 'Khảo sát', '27/03/2026', 'Phạm Thu Hà'],
  ['Danh mục hồ sơ cần số hóa.xlsx', 'Sản phẩm', '24/04/2026', 'Phạm Thu Hà'],
  ['Quy chế khai thác hồ sơ số (dự thảo 3).pdf', 'Sản phẩm', '30/09/2026', 'Phạm Thu Hà'],
  ['Biên bản quét hồ sơ năm 2019.pdf', 'Minh chứng', '03/12/2026', 'Phạm Thu Hà']
].map(([name, folder, at, by]) => ({ name, folder, at, by }));
const MEMBERS = [
  { name: 'Phạm Thu Hà', role: 'Chủ trì', from: '02/03/2026', r: { KNL01: 60, KNL02: 0, KNL05: 100, KNL06: 20 } },
  { name: 'Đỗ Văn Long', role: 'Phối hợp', from: '02/03/2026', r: { KNL01: 20, KNL02: 30, KNL05: 0, KNL06: 40 } },
  { name: 'Lê Minh Tâm', role: 'Phối hợp', from: '02/03/2026', r: { KNL01: 20, KNL02: 70, KNL05: 0, KNL06: 40 } }
];
const WEEKS = ['28/09', '05/10', '12/10', '19/10', '26/10', '02/11', '09/11', '16/11', '23/11', '30/11'];
const TR07 = [8, 9, 10, 10, 10, 12, 12, 12, 12, 12].map((n) => n / 18 * 100);
const TR09 = [0, 1, 1, 1, 1, 2, 2, 3, 4, 5].map((n) => n / 9 * 100);
const MONTHS = Array.from({ length: 22 }, (_, i) => { const m = i % 12 + 1; const y = i < 12 ? 26 : 27; return { label: (m < 10 ? '0' : '') + m + '/' + y, on: i === 11 }; });
const mIdx = (s) => { const [, m, y] = s.split('/').map(Number); return (y - 2026) * 12 + (m - 1); };
const groupBy = (ls, key, names) => {
  const out = {};
  ls.forEach((w) => { if (!w.eff) return; const k = key(w); out[k] = out[k] || { t: 0, d: 0 }; out[k].t++; if (w.done) out[k].d++; });
  return names.filter((k) => out[k]).map((k) => ({ k, ...out[k] }));
};
const bars = (rows, label) => rows.map((r) => { const p = r.d / r.t * 100; return { name: label(r.k), frac: r.d + '/' + r.t, pct: Math.round(p) + '%', w: p.toFixed(1) + '%', tip: label(r.k) + ': ' + r.d + '/' + r.t + ' việc hoàn thành = ' + nf(p) + '%' }; });
const noop = () => {};

const HELP = (
  <>
    <h3>Tiến độ dự án</h3>
    <p>Tiến độ = số việc chi tiết đã được duyệt Hoàn thành / số việc không Ngừng. Việc đã 100% nhưng còn chờ duyệt chưa được tính.</p>
    <h3>Tình trạng tiến độ</h3>
    <dl>
      <dt>Chưa triển khai</dt><dd>Dự án Nháp, Chờ duyệt hoặc Đã hủy</dd>
      <dt>Đúng tiến độ</dt><dd>Đã hoàn thành, hoặc còn trên 25% thời lượng</dd>
      <dt>Cần chú ý</dt><dd>Còn không quá 25% thời lượng (ngưỡng cảnh báo của phòng)</dd>
      <dt>Rủi ro cao</dt><dd>Đã quá hạn</dd>
    </dl>
    <h3>Đi sâu vào dự án</h3>
    <p>Bấm một ô số để mở danh sách việc chi tiết lọc sẵn; bấm lại để đóng. Khi gộp nhiều dự án, phần trăm theo KNL và theo người cộng tử số, mẫu số rồi mới chia.</p>
    <h3>Việc chi tiết của dự án đã duyệt</h3>
    <p>Việc chi tiết bị khóa. Muốn thêm, sửa hoặc xóa việc, Lãnh đạo phòng mở lại hồ sơ Đề nghị dự án để Chủ trì điều chỉnh và gửi duyệt lại.</p>
    <h3>Vai trò</h3>
    <p>Chỉ Chủ trì dự án báo cáo tiến độ, xin gia hạn và đề nghị nghiệm thu. Lãnh đạo phòng rà soát báo cáo tuần, xuất Excel và duyệt hồ sơ.</p>
  </>
);

// Thanh tiến độ.
function Bar({ w, cls = 'bg-primary', h = 'h-1.5', tip }) {
  return <span className={`${BAR} ${h}`} title={tip}><i className={`${BAR_I} ${cls}`} style={{ width: w }} /></span>;
}

function useGvProjects() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const tab = s.tab || 'ov';
  const dd = s.dd || 'DA-07';
  const kg = s.kg || '';
  const stf = s.stf || 'all';
  const view = s.view || 'cards';
  const dt = s.dt || 'ov';
  const role = s.role || 'ld';
  const col = s.col || {};
  const rev = s.rev || {};
  const wrSent = !!s.wrSent;
  const openDet = () => setState({ tab: 'det', dt: 'ov' });

  // ---- Tổng quan
  const active = PROJECTS.filter((p) => p.st === 'Đang thực hiện');
  const avg = Math.round(active.reduce((a, p) => a + p.pr, 0) / active.length);
  const warnN = active.filter((p) => p.health === 'warn' || p.health === 'risk').length;
  const mDone = active.reduce((a, p) => a + p.done, 0);
  const mTot = active.reduce((a, p) => a + p.total, 0);
  const kpis = [
    { n: String(active.length), l: 'Dự án đang triển khai', f: 'Trạng thái Đang thực hiện', nCls: 'text-strong' },
    { n: avg + '%', l: 'Tiến độ trung bình', f: 'Của ' + active.length + ' dự án đang triển khai', nCls: 'text-strong' },
    { n: String(warnN), l: 'Dự án cần chú ý', f: 'Cần chú ý hoặc Rủi ro cao', nCls: warnN ? 'text-warning' : 'text-strong' },
    { n: mDone + '/' + mTot, l: 'Việc chi tiết hoàn thành', f: 'Của các dự án đang triển khai', nCls: 'text-strong' }
  ];
  // drill-down
  const sel = dd === 'both' ? [...L07, ...L09] : dd === 'DA-07' ? L07 : L09;
  const ddProg = dd === 'both' ? (PBY['DA-07'].pr + PBY['DA-09'].pr) / 2 : PBY[dd].pr;
  const cnt = { ALL: sel.length, DONE: sel.filter((w) => w.done).length, OVERDUE: sel.filter((w) => w.over).length, UPCOMING: sel.filter((w) => w.up).length };
  const KG = [
    ['ALL', nf(ddProg) + '%', dd === 'both' ? 'Tiến độ thực tế (trung bình)' : 'Tiến độ thực tế', 'text-strong'],
    ['DONE', cnt.DONE + '/' + cnt.ALL, 'Việc chi tiết hoàn thành', 'text-strong'],
    ['OVERDUE', String(cnt.OVERDUE), 'Quá hạn', cnt.OVERDUE ? 'text-error' : 'text-strong'],
    ['UPCOMING', String(cnt.UPCOMING), 'Sắp hết thời lượng', cnt.UPCOMING ? 'text-warning' : 'text-strong']
  ];
  const KGT = { ALL: 'Tất cả việc chi tiết', DONE: 'Việc chi tiết hoàn thành', OVERDUE: 'Việc chi tiết quá hạn', UPCOMING: 'Việc chi tiết sắp hết thời lượng' };
  const inG = (w) => kg === 'ALL' || (kg === 'DONE' && w.done) || (kg === 'OVERDUE' && w.over) || (kg === 'UPCOMING' && w.up);
  const list = sel.filter(inG).sort((a, b) => PD(a.e) - PD(b.e)).map((w) => ({ pc: w.pc, seq: w.seq, name: w.name, who: w.who, s: FD(w.s), e: FD(w.e), pr: w.pr, st: w.st, stCls: WST[w.st], hasFlag: w.over || w.up, flag: w.over ? 'Quá hạn' : 'Sắp hết thời lượng', flagCls: w.over ? CHIP.red : CHIP.amber }));
  const tr = dd === 'both' ? TR07.map((v, i) => (v + TR09[i]) / 2) : dd === 'DA-07' ? TR07 : TR09;
  const X = (i) => 50 + (i + 0.5) * 95;
  const Y = (v) => 180 - v * 1.6;
  const ddv = {
    note: dd === 'both' ? 'Gộp DA-07 và DA-09' : dd + ' · ' + PBY[dd].name,
    kpis: KG.map(([id, n, l, nCls]) => ({ id, n, l, nCls, on: kg === id, pick: () => setState({ kg: kg === id ? '' : id }) })),
    listOpen: !!kg,
    listTitle: KGT[kg] || '',
    listNote: list.length + ' việc, hạn gần lên trước',
    list,
    knl: bars(groupBy(sel, (w) => w.knl, KNL_ORDER), (k) => (k ? KNL[k].code + ' · ' + KNL[k].name : 'Chưa gán KNL')),
    mem: bars(groupBy(sel, (w) => w.who, ['Phạm Thu Hà', 'Đỗ Văn Long', 'Lê Minh Tâm']), (k) => k),
    last: Math.round(tr[tr.length - 1]) + '%',
    pts: tr.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' '),
    dots: tr.map((v, i) => 'M' + (X(i) - 5).toFixed(1) + ',' + Y(v).toFixed(1) + 'a5,5 0 1,0 10,0a5,5 0 1,0 -10,0').join(''),
    trend: tr.map((v, i) => ({ label: WEEKS[i], tip: 'Tuần bắt đầu ' + WEEKS[i] + ': ' + nf(v) + '%' }))
  };

  // ---- Danh sách
  const STF = [['all', 'Tất cả'], ['Đang thực hiện', 'Đang thực hiện'], ['Chờ duyệt', 'Chờ duyệt'], ['Hoàn thành', 'Hoàn thành']];
  const cards = PROJECTS.filter((p) => stf === 'all' || p.st === stf).map((p) => ({ ...p, canReport: p.st === 'Đang thực hiện', open: p.code === 'DA-07' ? openDet : noop }));
  const tlRows = PROJECTS.map((p) => { const a = mIdx(p.s) + 2; const b = mIdx(p.e) + 3; return { code: p.code, name: p.name, preCol: a > 2 ? '2 / ' + a : '', col: a + ' / ' + b, restCol: b + ' / 24', tl: p.tl, fill: p.fill, prW: p.prW, prT: p.prT, hLabel: p.hLabel, tip: p.code + ' · ' + p.s + ' → ' + p.e + ' · ' + p.hLabel + ' · tiến độ ' + p.prT }; });

  // ---- Chi tiết DA-07
  const p7 = PBY['DA-07'];
  const wrows = [];
  let curG = null;
  DA07.forEach((w, idx) => {
    if (w.group) {
      const kids = [];
      for (let j = idx + 1; j < DA07.length && !DA07[j].group; j++) kids.push(DA07[j]);
      const effK = kids.filter((k) => k.st !== 'Ngừng');
      const avgP = effK.reduce((a, k) => a + k.pr, 0) / effK.length;
      const st = effK.every((k) => k.st === 'Hoàn thành') ? 'Hoàn thành' : effK.every((k) => k.st === 'Chưa bắt đầu') ? 'Chưa bắt đầu' : 'Đang làm';
      const from = kids.reduce((m, k) => (PD(k.s) < PD(m) ? k.s : m), kids[0].s);
      const to = kids.reduce((m, k) => (PD(k.e) > PD(m) ? k.e : m), kids[0].e);
      curG = w.seq;
      const closed = !!col[w.seq];
      wrows.push({ group: true, open: !closed, toggle: () => setState({ col: { ...col, [w.seq]: !closed } }), seqT: w.seq, name: w.name, lead: PTH, sup: '', from: FD(from), to: FD(to), toC: '', n: String(Math.round((PD(to) - PD(from)) / 864e5) + 1), who: 'Nhóm việc', prW: avgP.toFixed(1) + '%', barC: 'bg-faint', prT: Math.round(avgP) + '% (tự động)', st, stCls: WST[st] });
      return;
    }
    if (col[curG]) return;
    const over = w.st !== 'Hoàn thành' && TODAY > PD(w.e);
    wrows.push({ group: false, toggle: noop, seqT: w.seq, name: w.name, lead: w.lead, sup: w.sup, from: FD(w.s), to: FD(w.e), toC: over ? 'text-error font-medium' : '', n: String(Math.round((PD(w.e) - PD(w.s)) / 864e5) + 1), who: w.who, prW: w.pr + '%', barC: w.pr >= 100 ? 'bg-success' : 'bg-primary', prT: w.pr + '%' + (over ? ' · quá hạn' : ''), st: w.st, stCls: WST[w.st] });
  });
  const knlPeople = (k) => MEMBERS.filter((m) => m.r[k] > 0).length;
  const det = {
    prT: p7.prT, prW: p7.prW, done: 12, total: 18, eff: 18, hWhy: p7.hWhy,
    info: [
      { k: 'Loại dự án', v: 'Dự án cấp phòng (DA_CTH)' }, { k: 'Đơn vị chủ trì', v: 'Phòng Tổng hợp' }, { k: 'Ban/Phòng chủ trì nghiệp vụ', v: 'Tổ Văn thư – Lưu trữ' },
      { k: 'Ưu tiên', v: 'Cao' }, { k: 'Thời hạn', v: '02/03/2026 → 31/12/2026 (còn 27 ngày)' }, { k: 'Mô tả', v: 'Số hóa toàn bộ hồ sơ lưu trữ giấy 2015–2025 của Phòng Tổng hợp, dựng kho hồ sơ số có tra cứu theo phòng.' }
    ],
    goals: [
      { k: 'Mục tiêu dự án', v: 'Tới 31/12/2026 có 100% hồ sơ lưu trữ 2015–2025 ở dạng số, tra cứu được trong 1 phút.' },
      { k: 'Phạm vi thực hiện', v: 'Khoảng 4.800 hồ sơ của Phòng Tổng hợp; không gồm hồ sơ mật và hồ sơ nhân sự.' },
      { k: 'Sản phẩm bàn giao', v: 'Kho hồ sơ số, ứng dụng web tra cứu, quy chế khai thác, biên bản nghiệm thu.' }
    ],
    knl: PKNL.map((k) => ({ code: KNL[k].code, name: KNL[k].name, people: knlPeople(k) })),
    members: MEMBERS.map((m, i) => ({ i: String(i + 1), name: m.name, role: m.role, from: m.from, rates: Object.keys(m.r).filter((k) => m.r[k] > 0).map((k) => KNL[k].code + ' ' + m.r[k] + '%') })),
    alloc: PKNL.map((k) => { const t = MEMBERS.reduce((a, m) => a + m.r[k], 0); return { code: KNL[k].code + ' · ' + KNL[k].name, total: t + '%', ok: t === 100, mark: t === 100 ? 'đủ' : '≠ 100%', w: Math.min(t, 100) + '%', color: t === 100 ? 'bg-success' : 'bg-warning-solid', tCls: t === 100 ? 'text-success' : 'text-warning' }; })
  };
  const isLd = role === 'ld';
  const act = isLd ? '' : (s.act || '');
  const ghSent = !!s.ghSent;
  const openLeft = L07.filter((w) => w.eff && !w.done);
  const pendN = L07.filter((w) => w.st === 'Chờ duyệt hoàn thành').length;
  const DT = [['ov', 'Tổng quan'], ['wi', 'Việc chi tiết'], ['mem', 'Thành viên – KNL'], ['wr', 'Báo cáo tuần'], ['doc', 'Tài liệu']];
  const wrs = (wrSent ? [{ id: 'w0', week: '30/11 – 06/12', who: 'Phạm Thu Hà', role: 'Chủ trì', body: 'Hoàn thành kịch bản kiểm thử nội bộ; gửi duyệt hoàn thành việc 2.4 và 2.5.', hard: 'Việc 2.6 trễ 4 ngày do máy quét A3 hỏng', prop: 'Không', pp: 67, rev: false, isNew: true }] : []).concat(WRS).map((w) => {
    const r = w.rev || !!rev[w.id];
    return { ...w, cls: 'flex flex-col gap-1 px-4 py-3 border-t border-line first:border-t-0' + (w.isNew ? ' bg-primary-50' : ''), rev: r ? 'Đã rà soát' : 'Chưa rà soát', revCls: r ? CHIP.green : CHIP.amber, canRev: isLd && !r, review: () => setState({ rev: { ...rev, [w.id]: true } }) };
  });

  const HEAD = {
    ov: { title: 'Tổng quan dự án' },
    list: { title: 'Danh sách dự án', n: cards.length },
    det: { title: 'Số hóa hồ sơ lưu trữ 2026' }
  };
  return {
    nav: gvNav('gvproj', tab === 'det' && role === 'ct' ? 'cv' : 'ld'),
    who: tab === 'det' && role === 'ct' ? WHO6.cvHa : WHO6.ld,
    newLabel: tab === 'det' && role === 'ct' ? 'Đề nghị dự án' : 'Giao dự án',
    head: HEAD[tab],
    tabs: [['ov', 'Tổng quan dự án'], ['list', 'Danh sách dự án'], ['det', 'Chi tiết dự án DA-07']].map(([id, label]) => ({ id, label, on: id === tab, pick: () => setState({ tab: id }) })),
    goList: () => setState({ tab: 'list' }),
    goOv: () => setState({ tab: 'ov' }),
    isOv: tab === 'ov', isList: tab === 'list', isDet: tab === 'det',
    kpis,
    active: active.map((p) => ({ ...p, open: p.code === 'DA-07' ? openDet : () => setState({ tab: 'list', stf: 'Đang thực hiện' }) })),
    mix: { pct: Math.round(mDone / mTot * 100) + '%', done: mDone, total: mTot, open: mTot - mDone },
    ddOpts: [['DA-07', 'DA-07'], ['DA-09', 'DA-09'], ['both', 'Cả hai (gộp)']].map(([id, label]) => ({ label, on: id === dd, pick: () => setState({ dd: id }) })),
    dd: ddv,
    closeKg: () => setState({ kg: '' }),
    stf: STF.map(([id, label]) => ({ label, on: id === stf, pick: () => setState({ stf: id }) })),
    stfAll: stf === 'all',
    resetF: () => setState({ stf: 'all' }),
    views: [['cards', 'Thẻ'], ['tl', 'Dòng thời gian']].map(([id, label]) => ({ label, on: id === view, pick: () => setState({ view: id }) })),
    isCards: view === 'cards', isTl: view === 'tl', noCards: cards.length === 0,
    cards,
    tlMonths: MONTHS.map((m) => ({ label: m.label, mm: m.label.slice(0, 2), cls: m.on ? 'bg-primary-50 text-primary font-semibold' : 'bg-subtle-bg text-muted font-medium' })),
    tlRows,
    roles: [['ld', 'Lãnh đạo phòng'], ['ct', 'Chủ trì dự án']].map(([id, label]) => ({ label, on: id === role, pick: () => setState({ role: id, act: '' }) })),
    isLd, isCt: role === 'ct',
    det,
    actLinks: role === 'ct' ? [{ label: 'Báo cáo tiến độ chi tiết', href: '#/GvProjectFlow', cls: 'btn primary' }] : [{ label: 'Hàng chờ hoàn thành việc chi tiết (' + pendN + ')', href: '#/GvProjectFlow', cls: 'btn' }],
    actBtns: role === 'ct'
      ? [{ label: 'Báo cáo tuần', cls: 'btn', go: () => setState({ dt: 'wr', act: '' }) }, { label: 'Xin gia hạn dự án', cls: 'btn', go: () => setState({ act: act === 'gh' ? '' : 'gh' }) }, { label: 'Nghiệm thu dự án', cls: 'btn', go: () => setState({ act: act === 'nt' ? '' : 'nt' }) }]
      : [{ label: 'Xuất Excel tiến độ', cls: 'btn', go: noop, icon: ICON_DL }],
    isGh: act === 'gh', isNt: act === 'nt',
    closeAct: () => setState({ act: '' }),
    gh: {
      sent: ghSent,
      note: ghSent ? 'Dự án đã có hồ sơ gia hạn đang chờ duyệt.' : 'Hạn đề nghị phải sau hạn hiện tại. Mỗi dự án chỉ có một hồ sơ gia hạn đang chờ.',
      btnLabel: ghSent ? 'Đã gửi' : 'Gửi duyệt',
      send: ghSent ? noop : () => setState({ ghSent: true, act: '', ghToast: true }),
      toast: !!s.ghToast, hideToast: () => setState({ ghToast: false })
    },
    nt: {
      checks: [
        { k: 'Mọi việc chi tiết đã Hoàn thành', ok: !openLeft.length, v: openLeft.length ? 'Còn ' + openLeft.length + ' việc: ' + openLeft.map((w) => w.seq).join(', ') : 'Đủ' },
        { k: 'Không còn hồ sơ Hoàn thành việc chi tiết đang chờ', ok: !pendN, v: pendN ? pendN + ' hồ sơ chờ duyệt' : 'Không có' },
        { k: 'Có biên bản nghiệm thu', ok: false, v: 'Chưa có tệp' }
      ],
      note: 'Còn ' + openLeft.length + ' việc chi tiết chưa hoàn thành.'
    },
    dtabs: DT.map(([id, label]) => ({ id, label, on: id === dt, pick: () => setState({ dt: id }) })),
    dOv: dt === 'ov', dWi: dt === 'wi', dMem: dt === 'mem', dWr: dt === 'wr', dDoc: dt === 'doc',
    wrows,
    wrs,
    wrNote: wrs.length + ' báo cáo · ' + wrs.filter((w) => w.rev === 'Chưa rà soát').length + ' chưa rà soát',
    wrSent,
    wrBtnCls: wrSent ? 'btn' : 'btn primary',
    wrBtnLabel: wrSent ? 'Đã gửi' : 'Gửi báo cáo',
    sendWr: () => setState({ wrSent: true }),
    docs: DOCS
  };
}

export default function GvProjects() {
  const { nav, who, head, goList, goOv, newLabel, tabs, isOv, kpis, active, mix, dd, ddOpts, closeKg, isList, stf, stfAll, resetF, views, isCards, cards, noCards, isTl, tlMonths, tlRows, isDet, roles, det, actLinks, actBtns, isGh, closeAct, gh, isNt, nt, dtabs, dOv, dWi, isLd, wrows, dMem, dWr, isCt, wrSent, sendWr, wrBtnCls, wrBtnLabel, wrNote, wrs, dDoc, docs } = useGvProjects();
  const newBtn = (
    <a className={isDet ? 'btn' : 'btn primary'} href="#/GvProjectFlow"><Icon d={IC.plus} />{newLabel}</a>
  );
  const topTabs = (
    <div className="tabs" role="tablist" aria-label="Các màn dự án">
      {(tabs || []).map((t) => (
        <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
      ))}
    </div>
  );
  const detTabs = (
    <div className="flex items-center gap-3 flex-wrap [box-shadow:inset_0_-1px_0_var(--border)]">
      <div className="tabs [box-shadow:none]" role="tablist" aria-label="Thẻ chi tiết dự án">
        {(dtabs || []).map((t) => (
          <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
        ))}
      </div>
      <div className="ml-auto flex gap-2 flex-wrap items-center pb-2">
        {(actBtns || []).map((a) => (
          <button key={a.label} className={`${a.cls} sm`} type="button" onClick={a.go}>{a.icon ? <Icon d={a.icon} size={14} /> : null}{a.label}</button>
        ))}
        {(actLinks || []).map((a) => (
          <a key={a.label} className={`${a.cls} sm`} href={a.href}>{a.label}</a>
        ))}
      </div>
    </div>
  );
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          {isDet ? (
            <PageHeader
              crumbs={['Giao việc', ['Tổng quan dự án', goOv], ['Danh sách dự án', goList], 'DA-07']}
              title={head.title}
              status={<Badge tone="info">Đang thực hiện</Badge>}
              help={HELP}
              helpTitle="Hướng dẫn: Dự án"
              actions={<>
                <span className="text-xs text-muted">Xem trước với</span>
                <div className="segmented" role="radiogroup" aria-label="Xem trước với vai trò">
                  {(roles || []).map((o) => (
                    <button key={o.label} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                  ))}
                </div>
                {newBtn}
              </>}
              tabs={detTabs}
            />
          ) : (
            <PageHeader
              crumbs={['Giao việc']}
              title={head.title}
              meta={<span>Phòng Tổng hợp · năm 2026{head.n != null ? ` · ${head.n} dự án` : ''}</span>}
              help={HELP}
              helpTitle="Hướng dẫn: Dự án"
              actions={newBtn}
              tabs={topTabs}
            />
          )}
          {isDet ? (
            <dl className="m-0 grid grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.2fr)] border border-line rounded-lg bg-white divide-x divide-line" aria-label="Tóm tắt dự án DA-07">
              <div className="flex flex-col gap-0.5 p-3 min-w-0"><dt className="text-xs text-muted">Chủ trì dự án</dt><dd className="m-0 text-sm font-semibold text-strong truncate">Phạm Thu Hà</dd></div>
              <div className="flex flex-col gap-0.5 p-3 min-w-0"><dt className="text-xs text-muted">Thời gian</dt><dd className="m-0 text-sm font-semibold text-strong tabular-nums">02/03/2026 → 31/12/2026</dd></div>
              <div className="flex flex-col gap-0.5 p-3 min-w-0"><dt className="text-xs text-muted">Tiến độ thực tế</dt><dd className="m-0 text-sm font-semibold text-strong tabular-nums">{det.prT}</dd></div>
              <div className="flex flex-col gap-0.5 p-3 min-w-0"><dt className="text-xs text-muted">Việc chi tiết</dt><dd className="m-0 text-sm font-semibold text-strong tabular-nums">{det.done}/{det.total} hoàn thành</dd></div>
              <div className="flex flex-col gap-0.5 p-3 min-w-0"><dt className="text-xs text-muted">Tình trạng tiến độ</dt><dd className="m-0 flex items-center gap-2 min-w-0"><Tip content={det.hWhy}><span className={`${CHIP.amber} dot`} tabIndex={0}>Cần chú ý</span></Tip><small className="text-xs text-muted truncate">{det.hWhy}</small></dd></div>
            </dl>
          ) : null}
          {isOv ? (
            <>
              <div className="grid grid-cols-4 border border-line rounded-lg bg-white divide-x divide-line">
                {(kpis || []).map((k) => (
                  <div key={k.l} className="flex flex-col gap-0.5 p-3 min-w-0">
                    <span className="text-xs text-muted truncate">{k.l}</span>
                    <span className={`${KPI_N} ${k.nCls}`}>{k.n}</span>
                    <span className="text-xs text-muted truncate">{k.f}</span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4 items-start">
                <section className={PANEL} aria-label="Danh mục dự án trọng điểm">
                  <div className={PH}>
                    <h2 className={HD}>Danh mục dự án trọng điểm</h2>
                    <button className="link ml-auto text-sm" type="button" onClick={goList}>Xem tất cả</button>
                  </div>
                  {(active || []).map((p) => (
                    <div key={p.code} className="grid grid-cols-[minmax(0,1fr)_150px_auto] gap-4 items-center px-4 py-3 border-t border-line first-of-type:border-t-0">
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <div className="flex gap-2 items-center flex-wrap">
                          <span className="font-mono text-xs text-muted">{p.code}</span>
                          <Tip content={p.hWhy}><span className={`${p.hCls} dot`} tabIndex={0}>{p.hLabel}</span></Tip>
                        </div>
                        <span className="text-sm font-medium text-strong truncate">{p.name}</span>
                        <small className="text-xs text-muted">{p.lead} · Hạn <span className="tabular-nums">{p.e}</span> · <span className="tabular-nums">{p.done}/{p.total}</span> việc chi tiết</small>
                      </div>
                      <div className="flex flex-col gap-1">
                        <Bar w={p.prW} cls={p.barC} h="h-1.5" tip={p.prT} />
                        <span className="text-xs text-right font-medium text-strong tabular-nums">{p.prT}</span>
                      </div>
                      <button className="btn sm" type="button" onClick={p.open}>Chi tiết</button>
                    </div>
                  ))}
                </section>
                <section className={PANEL} aria-label="Cơ cấu việc chi tiết">
                  <div className={PH}><h2 className={HD}>Cơ cấu việc chi tiết</h2></div>
                  <div className="flex flex-col gap-3 p-4">
                    <div className="flex items-baseline gap-2">
                      <span className={`${KPI_N} text-strong`}>{mix.pct}</span>
                      <span className="text-sm text-muted">đã hoàn thành ({mix.done}/{mix.total}, 2 dự án đang triển khai)</span>
                    </div>
                    <Bar w={mix.pct} cls="bg-success" h="h-2" tip={`${mix.pct} đã hoàn thành`} />
                    <dl className="m-0 flex flex-col text-sm">
                      <div className="flex items-center justify-between py-1.5"><dt className="flex items-center gap-2"><span className="w-2 h-2 rounded-sm bg-success" aria-hidden="true" />Hoàn thành</dt><dd className="m-0 tabular-nums font-medium text-strong">{mix.done}</dd></div>
                      <div className="flex items-center justify-between py-1.5 border-t border-line"><dt className="flex items-center gap-2"><span className="w-2 h-2 rounded-sm bg-sunken border border-line-strong" aria-hidden="true" />Chưa hoàn thành</dt><dd className="m-0 tabular-nums font-medium text-strong">{mix.open}</dd></div>
                    </dl>
                  </div>
                </section>
              </div>
              <section className={PANEL} aria-label="Đi sâu vào dự án">
                <div className={PH}>
                  <h2 className={HD}>Đi sâu vào dự án</h2>
                  <span className="text-xs text-muted truncate">{dd.note}</span>
                  <div className="segmented ml-auto" role="radiogroup" aria-label="Chọn dự án">
                    {(ddOpts || []).map((o) => (
                      <button key={o.label} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-4 divide-x divide-line">
                  {(dd.kpis || []).map((k) => (
                    <button key={k.id} className={`flex flex-col gap-0.5 p-3 border-0 [font-family:inherit] text-left cursor-pointer min-w-0 ${k.on ? 'bg-primary-50 [box-shadow:inset_0_-2px_0_var(--primary)]' : 'bg-transparent hover:bg-subtle-bg'}`} type="button" onClick={k.pick} aria-pressed={k.on}>
                      <span className="text-xs text-muted truncate">{k.l}</span>
                      <span className={`${KPI_N} ${k.nCls}`}>{k.n}</span>
                    </button>
                  ))}
                </div>
                {dd.listOpen ? (
                  <div className="border-t border-line">
                    <div className="flex items-center gap-2 px-4 py-2.5">
                      <h3 className={HD}>{dd.listTitle}</h3>
                      <span className="text-xs text-muted">{dd.listNote}</span>
                      <button className="btn sm ghost ml-auto" type="button" onClick={closeKg}>Đóng</button>
                    </div>
                    <table className={`${TBL} small border-t border-line`}>
                      <colgroup><col className="w-20" /><col /><col className="w-36" /><col className="w-52" /><col className="w-18" /><col className="w-64" /></colgroup>
                      <thead><tr><th>Dự án</th><th>Việc chi tiết</th><th>Người thực hiện</th><th>Thời hạn</th><th className="text-right">Tiến độ</th><th>Trạng thái</th></tr></thead>
                      <tbody>
                        {(dd.list || []).map((w) => (
                          <tr key={w.pc + w.seq}>
                            <td className="font-mono text-xs text-muted">{w.pc}</td>
                            <td><span className="text-muted tabular-nums">{w.seq}.</span> {w.name}</td>
                            <td>{w.who}</td>
                            <td className="tabular-nums">{w.s} → {w.e}</td>
                            <td className="text-right tabular-nums">{w.pr}%</td>
                            <td><span className="flex gap-1 flex-wrap"><span className={w.stCls}>{w.st}</span>{w.hasFlag ? <span className={w.flagCls}>{w.flag}</span> : null}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
                  <div className="p-4 min-w-0">
                    <h3 className={`${HD} mb-1.5`}>Tiến độ theo khung năng lực (KNL)</h3>
                    {(dd.knl || []).map((c) => (
                      <div key={c.name} className={HB} title={c.tip}>
                        <span className="truncate">{c.name}</span>
                        <Bar w={c.w} />
                        <small className="text-xs text-muted text-right tabular-nums">{c.frac}</small>
                        <b className="text-right font-semibold tabular-nums text-strong">{c.pct}</b>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 min-w-0">
                    <h3 className={`${HD} mb-1.5`}>Tiến độ theo thành viên</h3>
                    {(dd.mem || []).map((c) => (
                      <div key={c.name} className={HB} title={c.tip}>
                        <span className="truncate">{c.name}</span>
                        <Bar w={c.w} />
                        <small className="text-xs text-muted text-right tabular-nums">{c.frac}</small>
                        <b className="text-right font-semibold tabular-nums text-strong">{c.pct}</b>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-4 border-t border-line">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h3 className={HD}>Xu hướng tiến độ theo tuần</h3>
                    <HelpTip label="Nguồn số liệu">Bảng Tiến độ dự án theo tuần, chụp 07:00 thứ Hai.</HelpTip>
                    <span className="ml-auto text-xs text-muted">Tuần 30/11 – 06/12: <b className="text-strong tabular-nums">{dd.last}</b></span>
                  </div>
                  <div className="relative">
                    <svg className="block w-full h-auto" viewBox="0 0 1000 200" role="img" aria-label="Xu hướng tiến độ 10 tuần gần nhất">
                      <path d="M50 20H1000M50 100H1000" className="stroke-line" strokeWidth="1" fill="none" />
                      <path d="M50 180H1000" className="stroke-line-strong" strokeWidth="1" fill="none" />
                      <text x="0" y="24" fontSize="13" className="fill-muted">100%</text>
                      <text x="10" y="104" fontSize="13" className="fill-muted">50%</text>
                      <text x="20" y="184" fontSize="13" className="fill-muted">0%</text>
                      <polyline points={dd.pts} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                      <path d={dd.dots} className="fill-primary stroke-white" strokeWidth="2" />
                    </svg>
                    <div className="absolute top-0 bottom-0 left-[5%] right-0 grid grid-cols-10">
                      {(dd.trend || []).map((t) => (
                        <span key={t.label} className="block rounded-md hover:bg-primary-50/60" title={t.tip} />
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-10 [margin-left:5%] text-xs text-muted text-center tabular-nums">
                    {(dd.trend || []).map((t) => (
                      <span key={t.label}>{t.label}</span>
                    ))}
                  </div>
                </div>
              </section>
            </>
          ) : null}
          {isList ? (
            <>
              <Toolbar>
                <SearchInput placeholder="Tìm mã, tên dự án, Chủ trì…" label="Tìm dự án" width={288} />
                <div className="segmented" role="radiogroup" aria-label="Lọc theo trạng thái">
                  {(stf || []).map((o) => (
                    <button key={o.label} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                  ))}
                </div>
                <button className="btn sm ghost" type="button" onClick={resetF} disabled={stfAll}>Đặt lại</button>
                <span className="grow" />
                <div className="segmented" role="radiogroup" aria-label="Kiểu xem">
                  {(views || []).map((o) => (
                    <button key={o.label} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                  ))}
                </div>
              </Toolbar>
              {isCards ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    {(cards || []).map((c) => (
                      <article key={c.code} className={`${PANEL} flex flex-col`}>
                        <div className="flex items-start gap-2 px-4 pt-3 pb-2">
                          <div className="min-w-0 flex flex-col gap-0.5">
                            <span className="font-mono text-xs text-muted">{c.code}</span>
                            <h3 className="m-0 text-base font-semibold text-strong leading-snug">{c.name}</h3>
                          </div>
                          <span className="ml-auto flex gap-1.5 items-center flex-none">
                            <span className={c.stCls}>{c.st}</span>
                            <Tip content={c.hWhy} align="end"><span className={`${c.hCls} dot`} tabIndex={0}>{c.hLabel}</span></Tip>
                          </span>
                        </div>
                        <dl className="grid grid-cols-4 gap-3 m-0 px-4 py-2.5 border-t border-line text-sm">
                          <div className="min-w-0"><dt className="text-xs text-muted">Chủ trì dự án</dt><dd className="m-0 font-medium text-strong truncate">{c.lead}</dd></div>
                          <div className="min-w-0"><dt className="text-xs text-muted">Đơn vị</dt><dd className="m-0 font-medium text-strong truncate">Phòng Tổng hợp</dd></div>
                          <div className="min-w-0"><dt className="text-xs text-muted">Thời hạn</dt><dd className="m-0 font-medium text-strong tabular-nums">{c.e}</dd><dd className={`m-0 text-xs ${c.dueC}`}>{c.due}</dd></div>
                          <div className="min-w-0"><dt className="text-xs text-muted">Việc chi tiết</dt><dd className="m-0 font-medium text-strong tabular-nums">{c.done}/{c.total} hoàn thành</dd></div>
                        </dl>
                        <div className="flex items-center gap-3 px-4 py-2.5 border-t border-line">
                          <span className="flex-1"><Bar w={c.prW} cls={c.barC} h="h-1.5" /></span>
                          <b className="text-sm font-semibold text-strong tabular-nums w-14 text-right">{c.prT}</b>
                          <button className="btn sm" type="button" onClick={c.open}>Chi tiết</button>
                          {c.canReport ? <a className="btn sm" href="#/GvProjectFlow">Báo cáo tiến độ</a> : null}
                        </div>
                      </article>
                    ))}
                  </div>
                  {noCards ? (
                    <div className={PANEL}><EmptyState title="Không có dự án phù hợp." action={<button className="btn sm" type="button" onClick={resetF}>Đặt lại bộ lọc</button>} /></div>
                  ) : null}
                </>
              ) : null}
              {isTl ? (
                <div className="grid grid-cols-[240px_repeat(22,minmax(0,1fr))] border border-line rounded-lg bg-white overflow-hidden" role="grid" aria-label="Dòng thời gian dự án từ 01/2026 đến 10/2027">
                  <span className={`${TLC} pl-4 bg-subtle-bg text-xs font-medium text-muted row-span-2`}>Dự án</span>
                  <span className={`${TLC} justify-center bg-subtle-bg text-xs font-medium text-muted min-h-7 border-l border-line`} style={{ gridColumn: '2 / 14' }}>2026</span>
                  <span className={`${TLC} justify-center bg-subtle-bg text-xs font-medium text-muted min-h-7 border-l border-line`} style={{ gridColumn: '14 / 24' }}>2027</span>
                  {(tlMonths || []).map((m) => (
                    <span key={m.label} className={`${TLC} justify-center text-xs tabular-nums min-h-7 ${m.cls}`} title={m.label}>{m.mm}</span>
                  ))}
                  {(tlRows || []).map((r) => (
                    <Fragment key={r.code}>
                      <span className={`${TLR} px-4 text-sm gap-2 col-[1]`}>
                        <small className="font-mono text-xs text-muted">{r.code}</small>
                        <span className="truncate flex-1">{r.name}</span>
                      </span>
                      {r.preCol ? <span className={TLR} style={{ gridColumn: r.preCol }} /> : null}
                      <span className={`${TLR} py-0 px-0.5`} title={r.tip} style={{ gridColumn: r.col }}>
                        <span className={`block w-full h-6 rounded-md relative overflow-hidden text-xs leading-6 whitespace-nowrap ${r.tl}`}>
                          <i className={`absolute left-0 top-0 bottom-0 opacity-25 ${r.fill}`} style={{ width: r.prW }} />
                          <b className="relative px-2 font-semibold">{r.hLabel} · {r.prT}</b>
                        </span>
                      </span>
                      <span className={TLR} style={{ gridColumn: r.restCol }} />
                    </Fragment>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
          {isDet ? (
            <>
              {dOv ? (
                <>
                  <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4 items-start">
                    <section className={PANEL} aria-label="Thông tin chung">
                      <div className={PH}><h2 className={HD}>Thông tin chung</h2></div>
                      <div className="px-4 py-2">
                        <dl className="kv plain m-0">
                          {(det.info || []).map((x) => (
                            <div key={x.k}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                          ))}
                        </dl>
                      </div>
                      <div className="flex flex-col gap-1.5 px-4 py-3 border-t border-line">
                        <div className="flex items-center gap-1.5 text-sm">
                          <span className="text-muted">Tiến độ thực tế</span>
                          <HelpTip label="Cách tính tiến độ">Tính theo số việc chi tiết đã hoàn thành ({det.done}/{det.eff} việc).</HelpTip>
                          <b className="ml-auto font-semibold text-strong tabular-nums">{det.prT}</b>
                        </div>
                        <Bar w={det.prW} h="h-2" />
                      </div>
                    </section>
                    <section className={PANEL} aria-label="Mục tiêu và phạm vi">
                      <div className={PH}><h2 className={HD}>Mục tiêu và phạm vi</h2></div>
                      <dl className="m-0 flex flex-col gap-3 p-4">
                        {(det.goals || []).map((x) => (
                          <div key={x.k} className="flex flex-col gap-0.5"><dt className="text-xs font-medium text-muted">{x.k}</dt><dd className="m-0 text-sm text-fg leading-[1.5]">{x.v}</dd></div>
                        ))}
                      </dl>
                    </section>
                  </div>
                  <section className={PANEL} aria-label="Khung năng lực của dự án">
                    <div className={PH}><h2 className={HD}>Khung năng lực của dự án</h2><span className="tab-count">4</span></div>
                    <table className={TBL}>
                      <colgroup><col className="w-28" /><col /><col className="w-32" /><col className="w-48" /></colgroup>
                      <thead><tr><th>Mã</th><th>Khung năng lực</th><th className="text-right">Quy đổi</th><th className="text-right">Thành viên tham gia</th></tr></thead>
                      <tbody>
                        {(det.knl || []).map((c) => (
                          <tr key={c.code}><td className="font-mono text-xs text-muted">{c.code}</td><td className="text-strong">{c.name}</td><td className="text-right tabular-nums">1</td><td className="text-right tabular-nums">{c.people}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                </>
              ) : null}
              {dWi ? (
                <>
                  <section className={PANEL} aria-label="Việc chi tiết">
                    <div className={PH}>
                      <h2 className={HD}>Việc chi tiết</h2><span className="tab-count">18</span>
                      <span className="chip chip-plain"><Icon d={ICON_LOCK} size={12} />Đã khóa</span>
                      <HelpTip label="Vì sao việc chi tiết bị khóa">Dự án đã được duyệt nên việc chi tiết bị khóa. Muốn thêm, sửa hoặc xóa việc, Lãnh đạo phòng mở lại hồ sơ Đề nghị dự án để Chủ trì điều chỉnh và gửi duyệt lại.</HelpTip>
                      {isLd ? <a className="btn sm ml-auto" href="#/GvProjectFlow">Mở lại để điều chỉnh</a> : null}
                    </div>
                    <table className={`${TBL} small`}>
                      <colgroup>
                        <col className="w-14" /><col /><col className="w-30" /><col className="w-34" /><col className="w-23" /><col className="w-23" /><col className="w-16" /><col className="w-28" /><col className="w-28" /><col className="w-38" />
                      </colgroup>
                      <thead>
                        <tr><th>STT</th><th>Nội dung công việc</th><th>Phòng chủ trì</th><th>Phòng phối hợp</th><th>Từ ngày</th><th>Đến ngày</th><th className="text-right">Số ngày</th><th>Nhân sự thực hiện</th><th>Tiến độ</th><th>Trạng thái</th></tr>
                      </thead>
                      <tbody>
                        {(wrows || []).map((r) => (r.group ? (
                          <tr key={r.seqT} className="clickable bg-subtle-bg cursor-pointer" onClick={r.toggle}>
                            <td>
                              <button className="inline-flex items-center gap-1 p-0 border-0 bg-transparent font-semibold text-strong cursor-pointer" type="button" aria-expanded={r.open} aria-label={`${r.open ? 'Thu gọn' : 'Mở'} nhóm ${r.seqT}`} onClick={(e) => { e.stopPropagation(); r.toggle(); }}>
                                <Icon d={r.open ? IC.chevD : ICON_CHEV_R} size={14} />{r.seqT}
                              </button>
                            </td>
                            <td className="font-semibold text-strong">{r.name}</td>
                            <td>{r.lead}</td>
                            <td />
                            <td className="tabular-nums">{r.from}</td>
                            <td className="tabular-nums">{r.to}</td>
                            <td className="text-right tabular-nums">{r.n}</td>
                            <td className="text-muted">{r.who}</td>
                            <td><Bar w={r.prW} cls={r.barC} h="h-1" /><small className="text-xs text-muted">{r.prT}</small></td>
                            <td><span className={r.stCls}>{r.st}</span></td>
                          </tr>
                        ) : (
                          <tr key={r.seqT}>
                            <td className="text-muted tabular-nums pl-6!">{r.seqT}</td>
                            <td>{r.name}</td>
                            <td>{r.lead}</td>
                            <td>{r.sup}</td>
                            <td className="tabular-nums">{r.from}</td>
                            <td className={`tabular-nums ${r.toC}`}>{r.to}</td>
                            <td className="text-right tabular-nums">{r.n}</td>
                            <td>{r.who}</td>
                            <td><Bar w={r.prW} cls={r.barC} h="h-1" /><small className={`text-xs ${r.toC ? 'text-error' : 'text-muted'}`}>{r.prT}</small></td>
                            <td><span className={r.stCls}>{r.st}</span></td>
                          </tr>
                        )))}
                      </tbody>
                    </table>
                  </section>
                </>
              ) : null}
              {dMem ? (
                <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-4 items-start">
                  <section className={PANEL} aria-label="Thành viên dự án">
                    <div className={PH}><h2 className={HD}>Thành viên dự án</h2><span className="tab-count">3</span></div>
                    <table className={TBL}>
                      <colgroup><col className="w-12" /><col /><col className="w-24" /><col className="w-28" /><col className="w-[38%]" /></colgroup>
                      <thead><tr><th>STT</th><th>Họ tên</th><th>Vai trò</th><th>Tham gia từ</th><th>Tỷ lệ theo KNL</th></tr></thead>
                      <tbody>
                        {(det.members || []).map((m) => (
                          <tr key={m.name}>
                            <td className="text-muted tabular-nums">{m.i}</td>
                            <td className="font-medium text-strong">{m.name}</td>
                            <td>{m.role}</td>
                            <td className="tabular-nums">{m.from}</td>
                            <td><span className="flex gap-1 flex-wrap">{(m.rates || []).map((x) => <span key={x} className="chip chip-plain tabular-nums">{x}</span>)}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                  <section className={PANEL} aria-label="Kiểm tra phân bổ">
                    <div className={PH}>
                      <h2 className={HD}>Kiểm tra phân bổ</h2>
                      <HelpTip label="Quy tắc phân bổ" align="end">Mỗi KNL phải có tổng tỷ lệ bằng 100%. Đổi phân bổ qua hồ sơ Đề nghị dự án được mở lại để điều chỉnh.</HelpTip>
                    </div>
                    <ul className="list-none m-0 px-4 py-1">
                      {(det.alloc || []).map((c) => (
                        <li key={c.code} className="flex flex-col gap-1.5 py-2.5 border-t border-line first:border-t-0">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-fg">{c.code}</span>
                            <span className={`flex items-center gap-1 font-medium tabular-nums ${c.tCls}`}>{c.ok ? <Icon d={IC.check} size={14} stroke={2.2} /> : null}{c.total}{c.ok ? '' : ` ${c.mark}`}</span>
                          </div>
                          <Bar w={c.w} cls={c.color} h="h-1" />
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              ) : null}
              {dWr ? (
                <>
                  {isCt ? (
                    <section className={PANEL} aria-label="Gửi báo cáo tuần">
                      <div className={PH}>
                        <h2 className={HD}>Gửi báo cáo tuần</h2>
                        <span className="text-xs text-muted">Hạn nộp 17:00 thứ Sáu 04/12</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 p-4">
                        <label className={FLD}><span className={LBL}>Tuần báo cáo</span><input className="input" value="30/11/2026 → 06/12/2026 (tuần này)" readOnly /></label>
                        <label className={FLD}><span className={LBL}>Tiến độ cá nhân</span><input className="input tabular-nums" defaultValue="67%" readOnly={wrSent} /></label>
                        <label className={FLD}><span className={LBL}>Nội dung báo cáo <span className="req-star">*</span></span><textarea className="input h-auto resize-none" rows="2" readOnly={wrSent} defaultValue="Hoàn thành kịch bản kiểm thử nội bộ; gửi duyệt hoàn thành việc 2.4 và 2.5." /></label>
                        <label className={FLD}><span className={LBL}>Khó khăn, vướng mắc <span className="req-star">*</span></span><textarea className="input h-auto resize-none" rows="2" readOnly={wrSent} defaultValue="Việc 2.6 trễ 4 ngày do máy quét A3 hỏng." /></label>
                      </div>
                      <div className="flex justify-end gap-2 items-center px-4 py-3 border-t border-line">
                        {wrSent ? <span className={CHIP.green}>Đã gửi báo cáo tuần</span> : null}
                        <button className={wrBtnCls} type="button" onClick={sendWr} disabled={wrSent}>{wrBtnLabel}</button>
                      </div>
                    </section>
                  ) : null}
                  <section className={PANEL} aria-label="Báo cáo tuần của dự án">
                    <div className={PH}><h2 className={HD}>Báo cáo tuần của dự án</h2><span className="text-xs text-muted">{wrNote}</span></div>
                    <div className="flex flex-col">
                      {(wrs || []).map((w) => (
                        <div key={w.id} className={w.cls}>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-strong">{w.who}</span>
                            <small className="text-xs text-muted">{w.role} · tuần <span className="tabular-nums">{w.week}</span></small>
                            <span className="ml-auto flex gap-1.5 items-center">
                              <span className="chip chip-plain tabular-nums">Tiến độ cá nhân {w.pp}%</span>
                              <span className={w.revCls}>{w.rev}</span>
                              {w.canRev ? <button className="btn sm" type="button" onClick={w.review}>Rà soát</button> : null}
                            </span>
                          </div>
                          <p className="m-0 text-sm text-fg">{w.body}</p>
                          <small className="text-xs text-muted">Khó khăn: {w.hard} · Đề xuất: {w.prop}</small>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              ) : null}
              {dDoc ? (
                <section className={PANEL} aria-label="Tài liệu dự án">
                  <div className={PH}>
                    <h2 className={HD}>Tài liệu dự án</h2><span className="tab-count">7</span>
                    <a className="btn sm ml-auto" href="#/GvDocuments">Mở kho tài liệu</a>
                  </div>
                  <table className={TBL}>
                    <colgroup><col /><col className="w-44" /><col className="w-32" /><col className="w-40" /></colgroup>
                    <thead><tr><th>Tên tệp</th><th>Ngăn</th><th>Ngày tải</th><th>Người tải</th></tr></thead>
                    <tbody>
                      {(docs || []).map((d) => (
                        <tr key={d.name}>
                          <td><span className="flex items-center gap-2 min-w-0"><Icon d={ICON_FILE} className="text-muted flex-none" /><a className="truncate" href="#">{d.name}</a></span></td>
                          <td><span className="chip chip-plain">{d.folder}</span></td>
                          <td className="tabular-nums">{d.at}</td>
                          <td>{d.by}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ) : null}
            </>
          ) : null}
        </div>
      </main>
      <Modal open={isDet && isGh} title="Xin gia hạn dự án DA-07" width={560} onClose={closeAct}
        footer={<>
          <span className="mr-auto text-xs text-muted">{gh.note}</span>
          <button className="btn" type="button" onClick={closeAct}>Đóng</button>
          <button className="btn primary" type="button" onClick={gh.send} disabled={gh.sent}>{gh.btnLabel}</button>
        </>}>
        <p className="m-0 text-xs text-muted">Hồ sơ "Gia hạn dự án" · Người duyệt: Lãnh đạo phòng Nguyễn Văn An</p>
        <div className="grid grid-cols-3 gap-3">
          <label className={FLD}><span className={LBL}>Hạn hiện tại</span><input className="input tabular-nums" value="31/12/2026" readOnly /></label>
          <label className={FLD}><span className={LBL}>Hạn đề nghị <span className="req-star">*</span></span><input className="input tabular-nums" defaultValue="31/01/2027" readOnly={gh.sent} /></label>
          <label className={FLD}><span className={LBL}>Số lần đã gia hạn</span><input className="input tabular-nums" value="0" readOnly /></label>
          <label className={`${FLD} col-span-3`}><span className={LBL}>Lý do <span className="req-star">*</span></span><textarea className="input h-auto resize-none" rows="3" readOnly={gh.sent} defaultValue="Việc 2.6 trễ 4 ngày do máy quét A3 hỏng; cần thêm thời gian kiểm thử nội bộ (3.5) và lập hồ sơ nghiệm thu, bàn giao (4.3)." /></label>
        </div>
      </Modal>
      <Modal open={isDet && isNt} title="Nghiệm thu dự án DA-07" width={600} onClose={closeAct}
        footer={<>
          <span className="mr-auto text-xs text-error">{nt.note}</span>
          <button className="btn" type="button" onClick={closeAct}>Đóng</button>
          <button className="btn primary" type="button" disabled title={nt.note}>Gửi đề nghị nghiệm thu</button>
        </>}>
        <p className="m-0 text-xs text-muted">Hồ sơ "Nghiệm thu dự án" · Người duyệt: Lãnh đạo phòng Nguyễn Văn An</p>
        <div className="grid grid-cols-3 gap-3">
          <label className={`${FLD} col-span-2`}><span className={LBL}>Sản phẩm bàn giao</span><textarea className="input h-auto resize-none" rows="2" defaultValue="Kho hồ sơ số, ứng dụng web tra cứu, quy chế khai thác, biên bản nghiệm thu." /></label>
          <div className={FLD}><span className={LBL}>Biên bản nghiệm thu <span className="req-star">*</span></span><button className="btn sm self-start" type="button"><Icon d={IC.plus} />Đính kèm</button><span className="text-xs text-error">Chưa có tệp</span></div>
        </div>
        <ul className="list-none m-0 p-0 flex flex-col border-t border-line">
          {(nt.checks || []).map((c) => (
            <li key={c.k} className="grid grid-cols-[20px_minmax(0,1fr)_minmax(0,1fr)] gap-2.5 items-center py-2 border-b border-line text-sm">
              <Icon d={c.ok ? IC.check : IC.alert} size={16} stroke={2} className={c.ok ? 'text-success' : 'text-error'} />
              <span className="text-fg">{c.k}</span>
              <small className={`text-xs ${c.ok ? 'text-muted' : 'text-error'}`}>{c.v}</small>
            </li>
          ))}
        </ul>
      </Modal>
      {gh.toast ? <Toast onDone={gh.hideToast} ms={6000}>Đã gửi hồ sơ HS-2026-0415 "Gia hạn dự án" · DA-07, đề nghị hạn 31/01/2027. Đang chờ Lãnh đạo phòng Nguyễn Văn An duyệt.</Toast> : null}
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
