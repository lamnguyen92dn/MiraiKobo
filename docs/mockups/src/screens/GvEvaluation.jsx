import { useCallback } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Tip, HelpTip, Stepper, Modal, ConfirmDialog, EmptyState, Toast, Icon, IC } from "../shared/ui.jsx";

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
const noop = () => {};
const f1 = (n) => (n === null || n === undefined) ? '—' : n.toFixed(1).replace('.', ',');
const val = (e) => (e && e.target && typeof e.target.value === 'string') ? e.target.value : '';
const ME = 'Nguyễn Văn An';

/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Khung, đầu khung, tiêu đề khối; phần tiếp theo trong khung tách bằng đường kẻ.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PH = 'flex items-center gap-2 flex-wrap px-4 py-3 border-b border-line';
const TTL = 'm-0 text-sm font-semibold text-strong';
const SEC = 'flex flex-col gap-2 px-4 py-3 border-t border-line';
// Dải chỉ số: một khung, các ô chia bằng đường kẻ dọc.
const KPIS = 'grid border border-line rounded-lg bg-white divide-x divide-line';
const KPI = 'flex flex-col gap-0.5 p-3 min-w-0';
const KPI_N = 'text-xl font-semibold tabular-nums leading-tight text-strong';
// Bảng trong khung: cột đầu và cột cuối thẳng lề 16px với nội dung khung.
const TBL = 'table small w-full table-fixed [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4';
const NUM = 'text-right tabular-nums';
// Hàng đang chọn (vạch xanh bên trái) và dòng tổng cuối bảng.
const ROW_SEL = '[&>td]:bg-primary-50 [&>td:first-child]:[box-shadow:inset_3px_0_0_var(--primary)]';
const ROW_TOT = '[&>td]:bg-subtle-bg [&>td]:text-subtle';
// Tên trong hàng bảng: nút bấm được bằng bàn phím, không trang trí.
const NAME_BTN = 'p-0 border-0 bg-transparent text-left [font-family:inherit] text-sm font-semibold text-strong cursor-pointer hover:text-primary';
// Dòng nhãn và giá trị của khối thông tin.
const KV_ROW = 'grid grid-cols-[96px_minmax(0,1fr)] gap-3 py-1.5 text-sm';
const KV_COL = 'flex flex-col gap-0.5 py-1.5 min-w-0';
// Trường của biểu mẫu: nhãn trên, giá trị dưới.
const FLD = 'flex flex-col gap-1 min-w-0';
const LBL = 'text-sm font-medium text-fg flex gap-1.5 items-center';
// Nút chèn nhanh; on là nội dung đang có trong ô.
const PICK = (on) => 'inline-flex items-center min-h-7 py-1 px-2.5 rounded-md border [font-family:inherit] text-xs text-left cursor-pointer '
  + (on ? 'border-primary bg-primary-50 text-primary font-medium' : 'border-line-strong bg-white text-fg hover:border-primary hover:text-primary');
// Mục trong danh sách bên trái; on là đang mở.
const QI = (on) => 'flex items-start gap-2 w-full py-2.5 px-4 [font-family:inherit] border-0 border-t border-line first:border-t-0 text-left cursor-pointer text-fg '
  + (on ? 'bg-primary-50 [box-shadow:inset_3px_0_0_var(--primary)]' : 'bg-transparent hover:bg-hover');
// Danh sách điều kiện: biểu tượng và màu theo kết quả (ok, wn, bad).
const CHECKS = 'list-none m-0 p-0 flex flex-col gap-1.5';
const CK_B = 'w-4.5 h-4.5 rounded-full inline-flex items-center justify-center flex-none';
const CK = {
  ok: [IC.check, CK_B + ' bg-success-bg text-success', ''],
  wn: [IC.alert, CK_B + ' bg-warning-bg text-warning', ''],
  bad: [IC.x, CK_B + ' bg-error-bg text-error', ' text-error']
};
// Dòng thời gian: mục có vạch nối xuống mục sau; DOT là chấm tròn theo loại sự kiện.
const TL = 'list-none m-0 p-0 flex flex-col';
const TL_LI = "relative pb-2.5 pl-5 text-xs leading-[1.45] last:pb-0 before:content-[''] before:absolute before:left-1.25 before:top-2 before:-bottom-0.75 before:w-0.5 before:bg-line last:before:hidden";
const DOT_B = 'absolute left-0 top-0.75 w-3 h-3 rounded-full border-2 box-border';
const DOT = {
  'd-ok': DOT_B + ' border-success bg-success-bg',
  'd-warn': DOT_B + ' border-warning bg-warning-bg',
  'd-info': DOT_B + ' border-primary bg-primary-100'
};
// Đoạn của thanh điểm đã dùng, mỗi người một sắc xanh.
const SEG_B = 'flex items-center px-1.5 text-xs font-medium whitespace-nowrap overflow-hidden';
const SEG = { s1: SEG_B + ' text-white bg-primary', s2: SEG_B + ' text-white bg-primary/70', s3: SEG_B + ' bg-primary-200 text-strong' };
// Thanh tỷ lệ.
const BAR = 'flex-1 h-2 rounded-full bg-sunken overflow-hidden min-w-10';
const BAR_I = 'block h-full rounded-full bg-primary';
// Nút mức 0 đến 5: on là mức đang chọn, can là phiếu còn sửa được.
const LV = (on, can) => 'w-7 h-7 p-0 rounded-md border [font-family:inherit] text-xs inline-flex items-center justify-center tabular-nums '
  + (on ? 'bg-primary border-primary text-white font-semibold' : 'bg-white border-line-strong text-subtle')
  + (can ? ' cursor-pointer' + (on ? '' : ' hover:border-primary hover:text-primary') : ' cursor-default' + (on ? ' opacity-85' : ' opacity-55'));
// Nút − / + của mức duyệt.
const PM = 'btn sm w-7 px-0 justify-center';
const ICON_DL = 'M12 4v11M7 10l5 5 5-5M5 20h14';
const ICON_LOCK = 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3';
const ICON_MINUS = 'M5 12h14';
const MST = { run: ['Đang thực hiện', 'chip chip-info'], adj: ['Đang điều chỉnh', 'chip chip-warn'], closed: ['Đã đóng', 'chip chip-plain'] };
const PST = { run: ['Đang mở', 'chip chip-info'], adj: ['Đang điều chỉnh', 'chip chip-warn'], closed: ['Đã đóng', 'chip chip-plain'] };
const HACT = { open: ['Mở kỳ', DOT['d-info']], close: ['Đóng kỳ', DOT['d-ok']], reopen: ['Mở lại', DOT['d-warn']], reclose: ['Chốt lại', DOT['d-ok']] };
const H = (a, at, who, why) => ({ a, at, who: who || ME, why: why || '' });
const MONTHS = [
  { id: 'm11', name: 'Tháng 11/2026', range: '01/11 – 30/11/2026', total: 14, pend: 3, st: 'run', reward: '+18,5', penalty: '−4,0', net: '+14,5', due: '05/12/2026',
    hist: [H('open', '01/11/2026 08:05')] },
  { id: 'm10', name: 'Tháng 10/2026', range: '01/10 – 31/10/2026', total: 12, pend: 0, st: 'adj', reward: '+16,0', penalty: '−2,5', net: '+13,5', due: '05/11/2026',
    hist: [H('open', '01/10/2026 08:10'), H('close', '05/11/2026 16:30'), H('reopen', '20/11/2026 09:12', ME, 'Bổ sung điểm thưởng GV-0129 theo kết luận giao ban 19/11')] },
  { id: 'm09', name: 'Tháng 09/2026', range: '01/09 – 30/09/2026', total: 15, pend: 0, st: 'closed', reward: '+19,0', penalty: '−3,0', net: '+16,0', due: '05/10/2026',
    hist: [H('open', '01/09/2026 08:02'), H('close', '05/10/2026 15:02')] },
  { id: 'm08', name: 'Tháng 08/2026', range: '01/08 – 31/08/2026', total: 13, pend: 0, st: 'closed', reward: '+15,5', penalty: '−1,0', net: '+14,5', due: '05/09/2026',
    hist: [H('open', '03/08/2026 07:58'), H('close', '05/09/2026 16:45')] },
  { id: 'm07', name: 'Tháng 07/2026', range: '01/07 – 31/07/2026', total: 11, pend: 0, st: 'closed', reward: '+14,0', penalty: '−2,0', net: '+12,0', due: '05/08/2026',
    hist: [H('open', '01/07/2026 08:20'), H('close', '05/08/2026 10:10')] },
  { id: 'm06', name: 'Tháng 06/2026', range: '01/06 – 30/06/2026', total: 12, pend: 0, st: 'closed', reward: '+13,5', penalty: '−3,5', net: '+10,0', due: '05/07/2026',
    hist: [H('open', '01/06/2026 08:00'), H('close', '04/07/2026 17:20')] }
];
const M12 = { id: 'm12', name: 'Tháng 12/2026', range: '01/12 – 31/12/2026', total: 0, pend: 0, st: 'run', reward: '0', penalty: '0', net: '0', due: '05/01/2027', hist: [H('open', '04/12/2026 10:40')] };

/* ---------- KNL: kỳ ---------- */
const KPER = [
  { id: 'p1', name: 'Đánh giá KNL 6 tháng cuối năm 2026', range: '01/07 – 31/12/2026', st: 'run', counts: null, hist: [H('open', '01/07/2026 08:00')] },
  { id: 'p0', name: 'Đánh giá KNL 6 tháng đầu năm 2026', range: '01/01 – 30/06/2026', st: 'closed', counts: '4 / 4 / 4', hist: [H('open', '02/01/2026 08:30'), H('close', '10/07/2026 17:00')] },
  { id: 'pm1', name: 'Đánh giá KNL 6 tháng cuối năm 2025', range: '01/07 – 31/12/2025', st: 'closed', counts: '4 / 4 / 4', hist: [H('open', '01/07/2025 08:15'), H('close', '12/01/2026 16:20')] },
  { id: 'pm2', name: 'Đánh giá KNL 6 tháng đầu năm 2025', range: '01/01 – 30/06/2025', st: 'closed', counts: '3 / 3 / 3', hist: [H('open', '03/01/2025 09:00'), H('close', '08/07/2025 15:40')] }
];

/* ---------- Hộp thoại đổi trạng thái kỳ ---------- */
const DLG = {
  k: {
    close: { verb: 'Đóng', okLabel: 'Đóng kỳ', to: 'closed', desc: 'Đóng kỳ thì không ai lập hay sửa hồ sơ K của tháng này nữa; điểm đã ghi nhận được chốt để tổng hợp toàn Công ty.',
      sugs: ['Đã duyệt xong hồ sơ, chốt điểm gửi Công ty', 'Hết hạn nộp đề xuất ngày 05'] },
    reopen: { verb: 'Mở lại', okLabel: 'Xác nhận mở lại', to: 'adj', desc: 'Kỳ chuyển sang Đang điều chỉnh: người lập sửa được hồ sơ, lãnh đạo duyệt lại.',
      sugs: ['Bổ sung điểm thưởng theo văn bản 1520/CTD-VP', 'Sửa điểm hồ sơ nhập nhầm'] },
    reclose: { verb: 'Chốt lại', okLabel: 'Chốt lại', to: 'closed', desc: 'Kết thúc điều chỉnh, kỳ về Đã đóng.',
      sugs: ['Đã điều chỉnh xong theo kết luận giao ban', 'Đã sửa xong điểm nhập nhầm'] }
  },
  knl: {
    close: { verb: 'Đóng', okLabel: 'Đóng kỳ', to: 'closed', desc: 'Đóng kỳ thì không gửi thêm phiếu tự đánh giá; kết quả đã hoàn tất nằm ở Lịch sử KNL.',
      sugs: ['Hết thời hạn tự đánh giá, chốt kết quả 6 tháng', 'Đã duyệt xong toàn bộ phiếu'] },
    reopen: { verb: 'Mở lại', okLabel: 'Xác nhận mở lại', to: 'adj', desc: 'Kỳ chuyển sang Đang điều chỉnh: lãnh đạo duyệt lại hoặc trả lại phiếu đã hoàn tất.',
      sugs: ['Điều chỉnh mức KNL theo kết luận Hội đồng thi đua', 'Bổ sung phiếu của người chuyển đến'] },
    reclose: { verb: 'Chốt lại', okLabel: 'Chốt lại', to: 'closed', desc: 'Kết thúc điều chỉnh, kỳ về Đã đóng.',
      sugs: ['Đã điều chỉnh xong theo kết luận Hội đồng', 'Đã bổ sung đủ phiếu'] }
  }
};
const actOf = (st) => st === 'run' ? ['close', 'Đóng kỳ'] : st === 'closed' ? ['reopen', 'Mở lại'] : ['reclose', 'Chốt lại'];

/* ---------- Hồ sơ K ---------- */
const CRIT = {
  K05: { code: 'K05', name: 'Chất lượng báo cáo tốt', type: 'Thưởng', max: 2, scope: 'cá nhân' },
  K07: { code: 'K07', name: 'Hoàn thành trước hạn', type: 'Thưởng', max: 3, scope: 'cá nhân và phòng' },
  K10: { code: 'K10', name: 'Hoàn thành nhiệm vụ cấp trên giao', type: 'Thưởng', max: 5, scope: 'chỉ K phòng' },
  K12: { code: 'K12', name: 'Sáng kiến được áp dụng', type: 'Thưởng', max: 5, scope: 'cá nhân' },
  K18: { code: 'K18', name: 'Hỗ trợ đơn vị khác', type: 'Thưởng', max: 2, scope: 'cá nhân' },
  K21: { code: 'K21', name: 'Trễ hạn không báo cáo', type: 'Phạt', max: 2, scope: 'cá nhân và phòng' },
  K25: { code: 'K25', name: 'Thành tích chung của phòng', type: 'Thưởng', max: 4, scope: 'chỉ K phòng' }
};
const PST2 = { 'Nháp': 'chip chip-plain', 'Chờ duyệt': 'chip chip-info', 'Đã ghi nhận': 'chip chip-ok', 'Đã trả lại': 'chip chip-warn', 'Đã từ chối': 'chip chip-err' };
const HD = (a, at, who, why, dot) => ({ a, at, who, why: why || '', dot: DOT[dot || 'd-info'] });
const PROPS = [
  { id: 'K-1107', kind: 'K cá nhân', dept: false, target: 'Phạm Thu Hà, Đỗ Văn Long, Lê Minh Tâm', by: 'Phạm Thu Hà', st: 'Chờ duyệt', at: '03/12/2026 16:10', reviewer: 'Nguyễn Văn An (đang chờ)', note: '—',
    cap: 'Tổng K07 trên GV-0127 cả kỳ = 3,0 ≤ 3,0',
    items: [
      { c: 'K07', task: 'GV-0127 Xây dựng kế hoạch công tác năm 2027', who: 'Phạm Thu Hà', why: 'Chủ trì, trình kế hoạch ngày 28/11, trước hạn 5 ngày', prop: 1.5, ok: null },
      { c: 'K07', task: 'GV-0127 Xây dựng kế hoạch công tác năm 2027', who: 'Đỗ Văn Long', why: 'Phối hợp tổng hợp số liệu các phòng', prop: 0.5, ok: null },
      { c: 'K07', task: 'GV-0127 Xây dựng kế hoạch công tác năm 2027', who: 'Lê Minh Tâm', why: 'Phối hợp soạn phụ lục kế hoạch', prop: 1.0, ok: null },
      { c: 'K05', task: 'GV-0127 Xây dựng kế hoạch công tác năm 2027', who: 'Phạm Thu Hà', why: 'Kế hoạch được Ban Giám đốc thông qua, không phải sửa', prop: 2.0, ok: null }
    ],
    hist: [HD('Lập và gửi', '03/12/2026 16:10', 'Phạm Thu Hà'), HD('Đang chờ duyệt', 'từ 03/12', ME, '', 'd-info')] },
  { id: 'K-1109', kind: 'K cá nhân', dept: false, target: 'Đỗ Văn Long', by: 'Đỗ Văn Long', st: 'Chờ duyệt', at: '02/12/2026 09:30', reviewer: 'Nguyễn Văn An (đang chờ)', note: '—',
    cap: 'Tổng K12 trên GV-0125 cả kỳ = 2,0 ≤ 5,0',
    items: [{ c: 'K12', task: 'GV-0125 Số hóa sổ công văn đến 2025', who: 'Đỗ Văn Long', why: 'Đề xuất nhập sổ công văn theo lô bằng mẫu Excel, cả phòng áp dụng từ 25/11', prop: 2.0, ok: null }],
    hist: [HD('Lập và gửi', '02/12/2026 09:30', 'Đỗ Văn Long'), HD('Đang chờ duyệt', 'từ 02/12', ME, '', 'd-info')] },
  { id: 'K-1110', kind: 'K cá nhân', dept: false, target: 'Lê Minh Tâm', by: 'Lê Minh Tâm', st: 'Chờ duyệt', at: '04/12/2026 08:20', reviewer: 'Nguyễn Văn An (đang chờ)', note: '—',
    cap: 'Tổng K18 trên GV-0130 cả kỳ = 1,5 ≤ 2,0',
    items: [{ c: 'K18', task: 'GV-0130 Hỗ trợ Phòng Kỹ thuật lập hồ sơ thầu', who: 'Lê Minh Tâm', why: 'Rà soát hồ sơ pháp lý gói thầu thiết bị đo cùng Phòng Kỹ thuật', prop: 1.5, ok: null }],
    hist: [HD('Lập và gửi', '04/12/2026 08:20', 'Lê Minh Tâm'), HD('Đang chờ duyệt', 'từ 04/12', ME, '', 'd-info')] },
  { id: 'K-1106', kind: 'K phòng', dept: true, target: 'Cả phòng', by: 'Phạm Thu Hà', st: 'Đã ghi nhận', at: '01/12/2026 08:50', reviewer: ME + ' · 02/12/2026', note: 'Đồng ý',
    cap: 'Tổng K10 trên GV-0133 cả kỳ = 4,5 ≤ 5,0',
    items: [{ c: 'K10', task: 'GV-0133 Tổng hợp nhu cầu đào tạo 2027', who: 'Cả phòng', why: 'Phối hợp tổng hợp số liệu các phòng và Chi nhánh Miền Trung cho văn bản 1520/CTD-VP', prop: 1.5, ok: 1.5, cty: null }],
    hist: [HD('Lập và gửi', '01/12/2026 08:50', 'Phạm Thu Hà'), HD('Ghi nhận', '02/12/2026 10:20', ME, 'Điểm HĐ 1,5', 'd-ok'), HD('Chờ điểm công ty', 'chưa nhập', ME, '', 'd-info')] },
  { id: 'K-1105', kind: 'K phòng', dept: true, target: 'Cả phòng', by: 'Đỗ Văn Long', st: 'Đã ghi nhận', at: '30/11/2026 11:25', reviewer: ME + ' · 02/12/2026', note: 'Đồng ý',
    cap: 'Tổng K10 trên GV-0133 cả kỳ = 4,5 ≤ 5,0',
    items: [{ c: 'K10', task: 'GV-0133 Tổng hợp nhu cầu đào tạo 2027', who: 'Cả phòng', why: 'Hoàn thành nhiệm vụ Công ty giao tại văn bản số 1520/CTD-VP ngày 12/11/2026 về tổng hợp nhu cầu đào tạo 2027. Đã có báo cáo hoàn thành 221/BC-PTH ngày 28/11/2026', prop: 3.0, ok: 3.0, cty: null }],
    hist: [HD('Lập và gửi', '30/11/2026 11:25', 'Đỗ Văn Long'), HD('Ghi nhận', '02/12/2026 10:05', ME, 'Điểm HĐ 3,0', 'd-ok'), HD('Chờ điểm công ty', 'chưa nhập', ME, '', 'd-info')] },
  { id: 'K-1104', kind: 'K cá nhân', dept: false, target: 'Phạm Thu Hà', by: 'Phạm Thu Hà', st: 'Đã ghi nhận', at: '27/11/2026 15:20', reviewer: ME + ' · 01/12/2026', note: 'Đồng ý',
    cap: 'Tổng K12 trên DA-07 = 2,5 ≤ 5,0 · K21 trên GV-0129 = 1,0 ≤ 2,0',
    items: [
      { c: 'K12', task: 'DA-07 Số hóa hồ sơ lưu trữ 2026', who: 'Phạm Thu Hà', why: 'Đề xuất quy trình số hóa theo lô, áp dụng từ đợt 3 (nghiệm thu 25/11)', prop: 2.5, ok: 2.5 },
      { c: 'K21', task: 'GV-0129 Cập nhật danh mục hồ sơ lưu trữ', who: 'Phạm Thu Hà', why: 'Hoàn thành muộn 3 ngày (hạn 25/11, xong 28/11), không báo cáo trước khi trễ', prop: 1.0, ok: 1.0 }
    ],
    hist: [HD('Lập và gửi', '27/11/2026 15:20', 'Phạm Thu Hà'), HD('Trả lại', '28/11/2026 09:05', ME, 'Lý do: bổ sung biên bản nghiệm thu đợt 3 của DA-07', 'd-warn'), HD('Sửa và gửi lại', '30/11/2026 16:40', 'Phạm Thu Hà', 'Đã đính kèm biên bản 25/11'), HD('Ghi nhận', '01/12/2026 10:15', ME, 'Điểm duyệt +2,5 / −1,0', 'd-ok')] },
  { id: 'K-1103', kind: 'K cá nhân', dept: false, target: 'Đỗ Văn Long', by: 'Đỗ Văn Long', st: 'Đã ghi nhận', at: '28/11/2026 10:02', reviewer: ME + ' · 01/12/2026', note: 'Duyệt có điều chỉnh: việc chưa được duyệt hoàn thành nên giảm 0,5 điểm',
    cap: 'Tổng K07 trên GV-0133 cả kỳ = 3,0 ≤ 3,0',
    items: [{ c: 'K07', task: 'GV-0133 Tổng hợp nhu cầu đào tạo 2027', who: 'Đỗ Văn Long', why: 'Báo hoàn thành 28/11, trước hạn 7 ngày. Lập cùng lô với K-1108 (Lê Minh Tâm, 1,5 điểm)', prop: 1.5, ok: 1.0 }],
    hist: [HD('Lập và gửi', '28/11/2026 10:02', 'Đỗ Văn Long'), HD('Duyệt có điều chỉnh', '01/12/2026 14:30', ME, 'Điểm 1,5 → 1,0', 'd-ok')] },
  { id: 'K-1102', kind: 'K phòng', dept: true, target: 'Cả phòng', by: 'Lê Minh Tâm', st: 'Đã ghi nhận', at: '24/11/2026 09:40', reviewer: ME + ' · 26/11/2026', note: 'Đồng ý. Công ty duyệt 3,5 theo bảng tổng hợp ngày 02/12',
    cap: 'Tổng K25 trên DA-09 cả kỳ = 4,0 ≤ 4,0',
    items: [{ c: 'K25', task: 'DA-09 Chuyển đổi số văn phòng', who: 'Cả phòng', why: 'Hoàn thành nhiệm vụ Công ty giao tại văn bản số 1488/CTD-CNTT ngày 02/11/2026 về triển khai ký số văn bản đi. Đã có báo cáo hoàn thành 215/BC-PTH ngày 24/11/2026', prop: 4.0, ok: 4.0, cty: 3.5 }],
    hist: [HD('Lập và gửi', '24/11/2026 09:40', 'Lê Minh Tâm'), HD('Ghi nhận', '26/11/2026 11:15', ME, 'Điểm HĐ 4,0', 'd-ok'), HD('Nhập điểm công ty duyệt', '02/12/2026 15:00', ME, 'Công ty duyệt 3,5', 'd-ok')] },
  { id: 'K-1101', kind: 'K phòng', dept: true, target: 'Cả phòng', by: 'Phạm Thu Hà', st: 'Đã ghi nhận', at: '20/11/2026 14:10', reviewer: ME + ' · 21/11/2026', note: 'Đồng ý',
    cap: 'Tổng K07 trên GV-0126 cả kỳ = 2,0 ≤ 3,0',
    items: [{ c: 'K07', task: 'GV-0126 Kế hoạch phòng cháy chữa cháy 2027', who: 'Cả phòng', why: 'Gửi kế hoạch lên Công ty trước hạn 6 ngày', prop: 2.0, ok: 2.0, cty: null }],
    hist: [HD('Lập và gửi', '20/11/2026 14:10', 'Phạm Thu Hà'), HD('Ghi nhận', '21/11/2026 09:30', ME, 'Điểm HĐ 2,0', 'd-ok'), HD('Chờ điểm công ty', 'chưa nhập', ME, '', 'd-info')] }
];
const AUTH = [['all', 'Tất cả'], ['Đỗ Văn Long', 'Đỗ Văn Long'], ['Lê Minh Tâm', 'Lê Minh Tâm'], ['Phạm Thu Hà', 'Phạm Thu Hà']];

/* ---------- KNL: danh mục, phiếu, lịch sử ---------- */
const KNL = [
  { id: 1, code: 'KNL01', name: 'Tổng hợp – báo cáo', lvl: 'P2+', w: 34, req: 4, sug: 'Chủ trì báo cáo tổng kết năm (GV-0141), sơ kết 6 tháng' },
  { id: 2, code: 'KNL02', name: 'Hành chính – văn thư', lvl: 'P2', w: 12, req: 3, sug: 'Soạn thảo, trình ký văn bản đi của phòng' },
  { id: 3, code: 'KNL03', name: 'An toàn lao động', lvl: 'P3+', w: 18, req: 3, sug: 'Lập báo cáo an toàn vệ sinh lao động quý 4 (GV-0136), còn chậm hạn' },
  { id: 4, code: 'KNL06', name: 'Lưu trữ hồ sơ', lvl: 'P2', w: 26, req: 3, sug: 'Số hóa 12/18 việc chi tiết DA-07, cập nhật danh mục hồ sơ lưu trữ (GV-0129)' },
  { id: 5, code: 'KNL07', name: 'Tổ chức sự kiện', lvl: 'P2-', w: 10, req: 3, sug: 'Phối hợp chuẩn bị hội nghị người lao động (GV-0144)' }
];
const SELF0 = { 1: 4, 2: 3, 3: 3 };
const CMT0 = { 1: KNL[0].sug, 2: KNL[1].sug, 3: KNL[2].sug };
const OVERALL_SUG = 'Hoàn thành tốt nhiệm vụ 6 tháng cuối năm; cần cải thiện tiến độ báo cáo định kỳ';
const PREV = { 1: 3, 2: 3, 3: 2, 4: 3, 5: 3 };
const RET_SUGS = ['Tự đánh giá An toàn lao động cao hơn kết quả: GV-0136 đang quá hạn', 'Bổ sung minh chứng cho KNL Lưu trữ hồ sơ'];
const HIST = {
  ha: { label: 'Phạm Thu Hà', periods: [['6 tháng đầu năm 2026', '01/01 – 30/06/2026', [3, 3, 2, 3, 3]], ['6 tháng cuối năm 2025', '01/07 – 31/12/2025', [3, 3, 2, 3, 2]], ['6 tháng đầu năm 2025', '01/01 – 30/06/2025', [2, 2, 2, 3, 2]]] },
  long: { label: 'Đỗ Văn Long', periods: [['6 tháng đầu năm 2026', '01/01 – 30/06/2026', [4, 3, 2, 3, 3]], ['6 tháng cuối năm 2025', '01/07 – 31/12/2025', [3, 2, 2, 2, 3]], ['6 tháng đầu năm 2025', '01/01 – 30/06/2025', [3, 2, 2, 2, 2]]] },
  tam: { label: 'Lê Minh Tâm', periods: [['6 tháng đầu năm 2026', '01/01 – 30/06/2026', [3, 4, 2, 3, 4]], ['6 tháng cuối năm 2025', '01/07 – 31/12/2025', [2, 3, 1, 3, 3]]] }
};
const avg = (a) => f1(a.reduce((x, y) => x + y, 0) / a.length);

const KTABS = [['months', 'Mở kỳ'], ['dept', 'K phòng'], ['detail', 'Chi tiết hồ sơ K']];
const NTABS = [['periods', 'Kỳ đánh giá'], ['self', 'Phiếu tự đánh giá'], ['approve', 'Xét duyệt phiếu'], ['hist', 'Lịch sử KNL']];

const HELP_K = (
  <>
    <h3>Kỳ Điểm K</h3>
    <p>Mỗi phòng có một kỳ cho mỗi tháng. Kỳ mới mở ở trạng thái Đang thực hiện. Hạn đề xuất là 17:00 ngày 5 tháng sau; hệ thống nhắc mọi chuyên viên lúc 07:00 ngày 5.</p>
    <dl>
      <dt>Đóng kỳ</dt><dd>Chỉ đóng khi không còn hồ sơ chờ duyệt. Sau khi đóng, không ai lập hay sửa hồ sơ K của tháng; điểm đã ghi nhận được chốt để tổng hợp toàn Công ty.</dd>
      <dt>Mở lại</dt><dd>Kỳ chuyển sang Đang điều chỉnh: người lập sửa được hồ sơ, lãnh đạo duyệt lại.</dd>
      <dt>Chốt lại</dt><dd>Kết thúc điều chỉnh, kỳ về Đã đóng.</dd>
    </dl>
    <p>Chỉ Lãnh đạo phòng đổi trạng thái kỳ. Mỗi lần đổi cần lý do; lý do được ghi vào Lịch sử kỳ.</p>
    <h3>Trần điểm</h3>
    <p>Tổng điểm của một tiêu chí trên một công việc trong kỳ, cộng mọi hồ sơ, không vượt điểm tối đa của tiêu chí. Hồ sơ đã duyệt tính điểm duyệt, hồ sơ đang chờ tính điểm đề xuất.</p>
    <h3>Tổng của hồ sơ</h3>
    <p>Tổng bằng thưởng trừ phạt. Dòng phạt mang dấu "−".</p>
  </>
);
const HELP_KNL = (
  <>
    <h3>Kỳ đánh giá KNL</h3>
    <p>Mỗi kỳ dài 6 tháng; mỗi phòng chỉ có một kỳ mở. Chỉ Lãnh đạo phòng được mở, đóng và mở lại kỳ; mỗi lần đổi cần lý do. Đóng kỳ khi còn phiếu chưa hoàn tất thì phiếu chưa gửi bị khóa.</p>
    <h3>Phiếu tự đánh giá</h3>
    <p>Chuyên viên chọn mức 0 đến 5 cho từng KNL được giao trong kỳ và viết Nhận xét chung, rồi gửi Lãnh đạo phòng duyệt. Tỷ trọng trong kỳ tính từ phân bổ KNL của các việc trong kỳ.</p>
    <h3>Xét duyệt phiếu</h3>
    <p>Lãnh đạo sửa mức duyệt bằng nút − / +. Hoàn tất ghi mức duyệt vào Lịch sử KNL; người gửi thấy các mức đã sửa. Trả lại cần lý do; phiếu mở lại để người gửi sửa.</p>
  </>
);

function useGvEvaluation() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const set = (p) => setState(p);
  const hideToast = useCallback(() => setState({ toast: '' }), [setState]);
  const sec = s.sec || 'k';
  const kTab = s.kTab || 'months';
  const nTab = s.nTab || 'periods';
  const isK = sec === 'k';
  const tab = isK ? kTab : nTab;

  /* ---- trạng thái kỳ (K và KNL) ---- */
  const mst = s.mst || {};
  const mhist = s.mhist || {};
  const monthsAll = (s.created12 ? [M12] : []).concat(MONTHS).map((m) => ({ ...m, st: mst[m.id] || m.st, hist: m.hist.concat(mhist[m.id] || []) }));
  const pst = s.pst || {};
  const phist = s.phist || {};
  const selfState = s.selfState || 'draft';
  const perAll = KPER.map((p) => ({ ...p, st: pst[p.id] || p.st, hist: p.hist.concat(phist[p.id] || []) }));
  const p1 = perAll[0];
  const sentN = (selfState === 'sent' || selfState === 'done') ? 1 : 0;
  const doneN = selfState === 'done' ? 1 : 0;
  const p1Counts = '4 / ' + sentN + ' / ' + doneN;
  const pendKnl = selfState === 'sent' ? 1 : 0;

  /* ---- hộp thoại đổi trạng thái kỳ ---- */
  const dlgS = s.dlg || null;
  const reason = s.reason || '';
  const openDlg = (kind, id, action) => () => set({ dlg: { kind, id, action }, reason: '', dlgErr: '' });
  const closeDlg = () => set({ dlg: null, reason: '', dlgErr: '' });
  let dlg = { open: false, title: '', desc: '', checks: [], reason: '', invalid: false, setReason: noop, sugs: [], clear: noop, err: false, errText: '', blocked: false, ok: noop, okLabel: '', close: closeDlg };
  if (dlgS) {
    const conf = DLG[dlgS.kind][dlgS.action];
    const isKk = dlgS.kind === 'k';
    const target = isKk ? monthsAll.find((m) => m.id === dlgS.id) : perAll.find((p) => p.id === dlgS.id);
    const checks = [];
    let blocked = false;
    if (dlgS.action === 'close') {
      if (isKk) {
        checks.push({ cls: 'ok', t: 'Kỳ đang thực hiện' });
        if (target.pend > 0) { blocked = true; checks.push({ cls: 'bad', t: 'Còn ' + target.pend + ' hồ sơ chờ duyệt. Duyệt hết hồ sơ trước khi đóng kỳ.' }); }
        else checks.push({ cls: 'ok', t: 'Không còn hồ sơ chờ duyệt' });
      } else {
        checks.push({ cls: 'ok', t: 'Kỳ đang mở' });
        const left = 4 - doneN;
        checks.push({ cls: 'wn', t: 'Còn ' + left + ' phiếu chưa hoàn tất. Phiếu chưa gửi sẽ bị khóa khi đóng kỳ.' });
      }
    } else {
      checks.push({ cls: 'ok', t: dlgS.action === 'reopen' ? 'Kỳ đang ở trạng thái Đã đóng' : 'Kỳ đang ở trạng thái Đang điều chỉnh' });
      checks.push({ cls: 'ok', t: 'Người thao tác là Lãnh đạo của Phòng Tổng hợp' });
    }
    const errText = s.dlgErr || '';
    const apply = () => {
      if (blocked) { set({ dlgErr: 'Chưa đóng được: còn ' + target.pend + ' hồ sơ chờ duyệt.' }); return; }
      if (!reason.trim()) { set({ dlgErr: 'Nhập lý do trước khi xác nhận. Lý do được ghi vào Lịch sử kỳ.' }); return; }
      const n = (s.stamp || 0) + 1;
      const at = '04/12/2026 10:' + String(44 + n).padStart(2, '0');
      const entry = H(dlgS.action, at, ME, reason.trim());
      if (isKk) set({ mst: { ...mst, [target.id]: conf.to }, mhist: { ...mhist, [target.id]: (mhist[target.id] || []).concat([entry]) }, dlg: null, reason: '', dlgErr: '', stamp: n, selMonth: target.id, toast: conf.verb + ' ' + target.name + ' lúc ' + at.slice(11) + ' · đã ghi vào Lịch sử kỳ cùng lý do.' });
      else set({ pst: { ...pst, [target.id]: conf.to }, phist: { ...phist, [target.id]: (phist[target.id] || []).concat([entry]) }, dlg: null, reason: '', dlgErr: '', stamp: n, selPer: target.id, toast: conf.verb + ' “' + target.name + '” lúc ' + at.slice(11) + ' · đã ghi vào Lịch sử kỳ cùng lý do.' });
    };
    dlg = {
      open: true, title: conf.verb + ' ' + (isKk ? target.name : '“' + target.name + '”'), desc: conf.desc, checks,
      reason, invalid: !!errText && !blocked, setReason: (e) => set({ reason: val(e), dlgErr: '' }),
      sugs: conf.sugs.map((t) => ({ t, on: reason === t, pick: () => set({ reason: t, dlgErr: '' }) })), clear: () => set({ reason: '' }),
      err: !!errText, errText, blocked, ok: apply, okLabel: conf.okLabel, close: closeDlg
    };
  }

  /* ---- Mở kỳ K ---- */
  const selMonthId = s.selMonth || 'm11';
  const selM = monthsAll.find((m) => m.id === selMonthId) || monthsAll[0];
  const runCount = monthsAll.filter((m) => m.st === 'run').length;
  const pendAll = monthsAll.reduce((x, m) => x + m.pend, 0);
  const m11 = monthsAll.find((m) => m.id === 'm11');
  const histView = (h) => ({ a: HACT[h.a][0], dot: HACT[h.a][1], at: h.at, who: h.who, why: h.why, hasWhy: !!h.why });
  const lastOf = (m) => { const h = m.hist[m.hist.length - 1]; return HACT[h.a][0] + ' ' + h.at.slice(0, 5) + (h.why ? ' · ' + h.why : ' · ' + h.who); };
  const km = {
    kpis: [
      { l: 'Tháng đã quản lý', v: String(monthsAll.length), s: 'từ 06/2026' },
      { l: 'Đang thực hiện', v: String(runCount), s: 'Tháng 11/2026, chốt 05/12' },
      { l: 'Hồ sơ đang chờ', v: String(pendAll), s: 'chờ Duyệt K' },
      { l: 'Điểm ròng ' + m11.name, v: m11.net, s: 'thưởng ' + m11.reward + ' · phạt ' + m11.penalty }
    ],
    showCreate: !!s.showCreate,
    toggleCreate: () => set({ showCreate: !s.showCreate }),
    created: !!s.created12,
    create: s.created12 ? noop : () => set({ created12: true, showCreate: false, selMonth: 'm12', toast: 'Đã mở Tháng 12/2026 · trạng thái Đang thực hiện · ghi “Mở kỳ” vào Lịch sử kỳ.' }),
    createRule: 'Mỗi phòng có một kỳ cho mỗi tháng. Kỳ mới mở ở trạng thái Đang thực hiện.',
    createNote: 'Phòng đã có kỳ Tháng 12/2026.',
    rows: monthsAll.map((m) => {
      const [act, actLabel] = actOf(m.st);
      return { id: m.id, name: m.name, range: m.range, counts: m.total + ' / ' + m.pend, st: MST[m.st][0], chip: MST[m.st][1], last: lastOf(m), on: m.id === selM.id,
        pick: () => set({ selMonth: m.id }), actLabel, act: openDlg('k', m.id, act) };
    }),
    sel: {
      name: selM.name, st: MST[selM.st][0], chip: MST[selM.st][1],
      kv: [{ k: 'Kỳ hạn', v: selM.range }, { k: 'Hạn đề xuất', v: selM.due + ' trước 17:00' }, { k: 'Nhắc hạn', v: '07:00 ngày 5, gửi mọi chuyên viên' }, { k: 'Hồ sơ', v: selM.total + ' hồ sơ · ' + selM.pend + ' chờ duyệt' }, { k: 'Thưởng / phạt', v: selM.reward + ' / ' + selM.penalty }, { k: 'Điểm ròng', v: selM.net }],
      checks: selM.st === 'run'
        ? [{ cls: 'ok', t: 'Kỳ đang thực hiện' }, selM.pend > 0 ? { cls: 'bad', t: 'Còn ' + selM.pend + ' hồ sơ chờ duyệt' } : { cls: 'ok', t: 'Không còn hồ sơ chờ duyệt' }, { cls: 'ok', t: 'Người đóng là Lãnh đạo của phòng' }]
        : selM.st === 'adj'
          ? [{ cls: 'wn', t: 'Kỳ đang điều chỉnh: dùng Chốt lại' }, { cls: 'ok', t: 'Không còn hồ sơ chờ duyệt' }]
          : [{ cls: 'ok', t: 'Kỳ đã đóng · Mở lại cần lý do' }],
      hist: selM.hist.slice().reverse().map(histView),
      hasPend: selM.pend > 0, pend: selM.pend
    }
  };

  /* ---- K phòng ---- */
  const author = s.author || 'all';
  const deptProps = PROPS.filter((p) => p.dept);
  const shown = deptProps.filter((p) => author === 'all' || p.by === author);
  const openProp = (id) => () => set({ kTab: 'detail', prop: id });
  const exportedDept = !!s.expDept;
  const kd = {
    sub: deptProps.length + ' hồ sơ · 3 người lập · ' + deptProps.filter((p) => p.items[0].cty === null).length + ' chờ điểm công ty',
    exp: () => set({ expDept: true, toast: 'Đã xuất k_phong_thang_11_2026.xlsx (4 dòng).' }),
    expLabel: exportedDept ? 'Đã xuất · tải lại' : 'Xuất Excel bảng K phòng',
    authors: AUTH.map(([id, label]) => ({ id, label, n: id === 'all' ? deptProps.length : deptProps.filter((p) => p.by === id).length, on: id === author, pick: () => set({ author: id }) })),
    rows: shown.map((p) => {
      const i = p.items[0];
      const c = CRIT[i.c];
      return { id: p.id, code: c.code, crit: c.name, critMeta: c.type + ' · tối đa ' + f1(c.max) + ' · ' + c.scope, task: i.task, why: i.why, prop: f1(i.prop), hd: f1(i.ok), cty: i.cty === undefined ? '—' : f1(i.cty), by: p.by, st: p.st, chip: PST2[p.st], open: openProp(p.id) };
    }),
    footN: shown.length + ' hồ sơ đang hiện',
    sumProp: f1(shown.reduce((x, p) => x + p.items[0].prop, 0)),
    sumHd: f1(shown.reduce((x, p) => x + (p.items[0].ok || 0), 0)),
    sumCty: f1(shown.reduce((x, p) => x + (p.items[0].cty || 0), 0)),
    caps: [
      { title: 'K10 × GV-0133 · K phòng · tối đa 5,0', sum: '4,5 / 5,0 · còn 0,5', chip: 'chip chip-ok',
        parts: [{ t: 'Đỗ Văn Long 3,0', cls: SEG.s1, w: '60%' }, { t: 'Phạm Thu Hà 1,5', cls: SEG.s2, w: '30%' }],
        note: 'K-1105, K-1106 · hồ sơ mới trên tiêu chí này tối đa 0,5 điểm' },
      { title: 'K07 × GV-0133 · K cá nhân · tối đa 3,0', sum: '2,5 / 3,0 · còn 0,5', chip: 'chip chip-ok',
        parts: [{ t: 'Long 1,0', cls: SEG.s1, w: '33.3%' }, { t: 'Tâm 1,5', cls: SEG.s3, w: '50%' }],
        note: 'K-1103, K-1108 · trần tính trên tổng mọi hồ sơ trong kỳ' }
    ]
  };

  /* ---- Chi tiết hồ sơ K ---- */
  const propId = s.prop || 'K-1107';
  const P = PROPS.find((p) => p.id === propId) || PROPS[0];
  const exportedProp = (s.expProp || {})[P.id];
  const sumOk = P.items.some((i) => i.ok === null) ? '—' : f1(P.items.reduce((x, i) => x + (CRIT[i.c].type === 'Phạt' ? -i.ok : i.ok), 0));
  const sumProp = f1(P.items.reduce((x, i) => x + (CRIT[i.c].type === 'Phạt' ? -i.prop : i.prop), 0));
  const kp = {
    list: PROPS.map((p) => ({ id: p.id, who: p.by, kind: p.kind, sum: p.items.length + ' tiêu chí', st: p.st, chip: PST2[p.st], on: p.id === P.id, pick: () => set({ prop: p.id }) })),
    kind: P.kind, title: P.id + ' · ' + (P.dept ? 'Phòng Tổng hợp' : P.by), st: P.st, chip: PST2[P.st],
    canEdit: ['Nháp', 'Đã trả lại', 'Chờ duyệt'].indexOf(P.st) >= 0,
    exp: () => set({ expProp: { ...(s.expProp || {}), [P.id]: true }, toast: 'Đã xuất ho_so_' + P.id + '.xlsx.' }),
    expLabel: exportedProp ? 'Đã xuất · tải lại' : 'Xuất Excel',
    kv: [{ k: 'Tháng K', v: 'Tháng 11/2026 · Đang thực hiện' }, { k: 'Người lập', v: P.by + ' · ' + P.at }, { k: 'Đối tượng', v: P.target }, { k: 'Người xét duyệt', v: P.reviewer }, { k: 'Ý kiến người duyệt', v: P.note }, { k: 'Loại hồ sơ', v: 'Duyệt K' }],
    items: P.items.map((i, n) => {
      const c = CRIT[i.c];
      const neg = c.type === 'Phạt';
      return { n: n + 1, code: c.code, crit: c.name, type: c.type, typeChip: 'chip chip-plain', max: f1(c.max), task: i.task, who: i.who, why: i.why, prop: (neg ? '−' : '+') + f1(i.prop), ok: i.ok === null ? '—' : (neg ? '−' : '+') + f1(i.ok) };
    }),
    sumProp, sumOk,
    hist: P.hist.map((h) => ({ a: h.a, at: h.at, who: h.who, why: h.why, hasWhy: !!h.why, dot: h.dot })),
    rules: [
      { cls: 'ok', t: 'Kỳ Tháng 11/2026 đang thực hiện' },
      { cls: 'ok', t: P.dept ? 'Tiêu chí áp dụng cho K phòng' : 'Tiêu chí áp dụng cho cá nhân' },
      { cls: 'ok', t: P.cap },
      { cls: 'ok', t: 'Không trùng Người lập + Công việc + Tiêu chí' }
    ]
  };

  /* ---- KNL: kỳ ---- */
  const selPerId = s.selPer || 'p1';
  const selP = perAll.find((p) => p.id === selPerId) || p1;
  const kn = {
    kpis: [{ l: 'Kỳ đã quản lý', v: String(perAll.length), s: 'mỗi kỳ 6 tháng' }, { l: 'Kỳ đang mở', v: String(perAll.filter((p) => p.st !== 'closed').length), s: perAll.filter((p) => p.st === 'adj').length ? 'gồm kỳ đang điều chỉnh' : '6 tháng cuối năm 2026' }, { l: 'Phiếu chờ duyệt', v: String(pendKnl), s: 'hàng chờ Xét duyệt phiếu KNL' }],
    rows: perAll.map((p, i) => {
      const [act, actLabel] = actOf(p.st);
      return { id: p.id, n: i + 1, name: p.name, range: p.range, counts: p.counts || p1Counts, st: PST[p.st][0], chip: PST[p.st][1], on: p.id === selP.id, pick: () => set({ selPer: p.id }), actLabel, act: openDlg('knl', p.id, act) };
    }),
    sel: {
      name: selP.name, st: PST[selP.st][0], chip: PST[selP.st][1],
      kv: [{ k: 'Thời hạn', v: selP.range }, { k: 'Phiếu / nộp / hoàn tất', v: selP.counts || p1Counts }, { k: 'Thang mức', v: '0 đến 5 cho mỗi KNL' }, { k: 'Phạm vi', v: 'Phòng Tổng hợp · danh mục 7 KNL' }],
      hist: selP.hist.slice().reverse().map(histView)
    }
  };

  /* ---- KNL: phiếu tự đánh giá ---- */
  const ratings = s.ratings || SELF0;
  const cmts = s.cmts || CMT0;
  const overall = s.overall === undefined ? '' : s.overall;
  const periodOpen = p1.st !== 'closed';
  const canEdit = periodOpen && (selfState === 'draft' || selfState === 'returned');
  const missing = KNL.filter((k) => ratings[k.id] === undefined);
  const errs = missing.map((k) => 'Chưa tự đánh giá “' + k.name + '”').concat(overall.trim() ? [] : ['Chưa có Nhận xét chung']);
  const showErr = !!s.selfTried && canEdit && errs.length > 0;
  const doSend = () => {
    if (errs.length) { set({ selfTried: true }); return; }
    set({ selfState: 'sent', selfTried: false, sentAt: '04/12/2026 10:52', dec: null, ret: '', apErr: false, apr: { ...ratings }, toast: 'Đã gửi phiếu tự đánh giá tới Nguyễn Văn An để duyệt.' });
  };
  const SST = { draft: ['Nháp', 'chip chip-plain'], sent: ['Đã gửi · chờ duyệt', 'chip chip-info'], returned: ['Đã trả lại', 'chip chip-warn'], done: ['Hoàn tất', 'chip chip-ok'] };
  const sr = {
    st: SST[selfState][0], chip: SST[selfState][1],
    returned: selfState === 'returned', retReason: s.retReason || '',
    locked: !canEdit, lockText: !periodOpen ? 'Kỳ đã đóng: phiếu chỉ xem, không gửi được.' : selfState === 'sent' ? 'Đã gửi lúc ' + (s.sentAt || '') + ', đang chờ Nguyễn Văn An duyệt. Phiếu khóa cho tới khi được trả lại.' : 'Phiếu đã hoàn tất. Mức duyệt nằm ở tab Lịch sử KNL.',
    rows: KNL.map((k) => {
      const r = ratings[k.id];
      const has = r !== undefined;
      const c = cmts[k.id];
      return {
        id: k.id, name: k.name, code: k.code, lvl: k.lvl, w: k.w + '%', req: k.req, bad: showErr && !has,
        levels: [0, 1, 2, 3, 4, 5].map((n) => ({ n, on: r === n, aria: k.name + ': mức ' + n, pick: canEdit ? () => set({ ratings: { ...ratings, [k.id]: n } }) : noop })),
        hasCmt: !!c, cmt: c || '', canAddCmt: !c && canEdit, addCmt: () => set({ cmts: { ...cmts, [k.id]: k.sug } })
      };
    }),
    overall, ovBad: showErr && !overall.trim(),
    setOverall: canEdit ? (e) => set({ overall: val(e) }) : noop,
    canEdit, sugOverall: () => set({ overall: OVERALL_SUG }), sugOn: overall === OVERALL_SUG,
    hasErr: showErr, errN: errs.length, errs,
    progress: (KNL.length - missing.length) + '/' + KNL.length + ' KNL đã tự đánh giá · tỷ trọng tính từ 13 việc trong kỳ',
    send: canEdit ? doSend : noop,
    sendLabel: selfState === 'returned' ? 'Gửi lại phiếu' : 'Gửi phiếu tự đánh giá'
  };

  /* ---- KNL: xét duyệt ---- */
  const apr = s.apr || ratings;
  const dec = s.dec || null;
  const ret = s.ret || '';
  const changedN = KNL.filter((k) => apr[k.id] !== ratings[k.id]).length;
  const confirm = () => {
    if (dec === 'return') {
      if (!ret.trim()) { set({ apErr: true }); return; }
      set({ selfState: 'returned', retReason: ret.trim(), dec: null, ret: '', apErr: false, selfTried: false, toast: 'Đã trả lại phiếu của Phạm Thu Hà kèm lý do · phiếu mở lại để sửa.' });
    } else if (dec === 'complete') {
      set({ selfState: 'done', final: { ...apr }, dec: null, apErr: false, toast: 'Đã hoàn tất phiếu của Phạm Thu Hà · mức duyệt ghi vào bảng Kết quả KNL.' });
    }
  };
  const doneList = [];
  if (selfState === 'done') doneList.push({ who: 'Phạm Thu Hà', what: 'Hoàn tất', at: 'hôm nay · ' + changedN + ' mức được sửa', dot: DOT['d-ok'] });
  if (selfState === 'returned') doneList.push({ who: 'Phạm Thu Hà', what: 'Đã trả lại', at: s.retReason || '', dot: DOT['d-warn'] });
  doneList.push({ who: 'Kỳ 6 tháng đầu năm 2026', what: '4/4 phiếu hoàn tất', at: 'đóng kỳ 10/07/2026', dot: DOT['d-ok'] });
  const ap = {
    n: String(pendKnl), has: pendKnl > 0, none: pendKnl === 0, sentAt: s.sentAt || '',
    overall: overall || OVERALL_SUG,
    done: doneList,
    goSelf: () => set({ nTab: 'self' }),
    route: [{ label: 'Tự đánh giá', sub: 'Phạm Thu Hà · gửi ' + (s.sentAt || '') }, { label: 'Lãnh đạo phòng duyệt', sub: ME }, { label: 'Ghi vào Lịch sử KNL', sub: 'khi Hoàn tất' }],
    rows: KNL.map((k) => {
      const self = ratings[k.id];
      const ok = apr[k.id] !== undefined ? apr[k.id] : self;
      const d = ok - self;
      return {
        id: k.id, name: k.name, lvl: k.lvl, req: k.req, self: self === undefined ? '—' : self, prev: PREV[k.id], ok,
        dec: () => set({ apr: { ...apr, [k.id]: Math.max(0, ok - 1) } }), inc: () => set({ apr: { ...apr, [k.id]: Math.min(5, ok + 1) } }),
        diff: d > 0 ? '+' + d : d < 0 ? '−' + (-d) : '', diffCls: d > 0 ? 'text-xs font-semibold text-success' : d < 0 ? 'text-xs font-semibold text-error' : 'text-xs',
        changed: d !== 0,
        cmt: d !== 0 ? (d < 0 ? 'Hạ mức so với tự đánh giá' : 'Nâng mức so với tự đánh giá') : (cmts[k.id] || '—')
      };
    }),
    changed: changedN ? changedN + ' mức duyệt khác tự đánh giá' : 'Mức duyệt đang bằng tự đánh giá',
    isRet: dec === 'return', isOk: dec === 'complete',
    pickRet: () => set({ dec: 'return', apErr: false }), pickOk: () => set({ dec: 'complete', apErr: false }),
    ret, setRet: (e) => set({ ret: val(e), apErr: false }),
    retSugs: RET_SUGS.map((t) => ({ t, on: ret === t, pick: () => set({ ret: t, apErr: false }) })),
    err: !!s.apErr, cancel: () => set({ dec: null, ret: '', apErr: false }),
    confirm
  };

  /* ---- KNL: lịch sử ---- */
  const person = s.person || 'ha';
  const hp = HIST[person];
  const periods = hp.periods.map(([name, range, v]) => ({ name, range, v, isNew: false }));
  if (person === 'ha' && selfState === 'done') {
    const fin = s.final || apr;
    periods.unshift({ name: '6 tháng cuối năm 2026', range: '01/07 – 31/12/2026', v: KNL.map((k) => fin[k.id]), isNew: true });
  }
  const latest = periods[0].v;
  const prevV = periods[1] ? periods[1].v : null;
  const dAvg = prevV ? (latest.reduce((x, y) => x + y, 0) - prevV.reduce((x, y) => x + y, 0)) / latest.length : 0;
  const kh = {
    label: hp.label,
    people: Object.keys(HIST).map((id) => ({ id, label: HIST[id].label, on: id === person, pick: () => set({ person: id }) })),
    kpis: [{ l: 'Kỳ có kết quả', v: String(periods.length), s: hp.label }, { l: 'Mức trung bình gần nhất', v: avg(latest), s: periods[0].name }, { l: 'So với kỳ trước', v: (dAvg >= 0 ? '+' : '−') + f1(Math.abs(dAvg)), s: prevV ? 'trung bình 5 KNL' : 'chưa có kỳ trước' }],
    periods: periods.map((p) => ({
      name: p.name, range: p.range, isNew: p.isNew,
      foot: p.isNew ? 'Mới hoàn tất hôm nay · kỳ chưa đóng' : 'Trung bình ' + avg(p.v) + ' · kỳ đã đóng'
    })),
    rows: KNL.map((k, i) => ({ id: k.id, name: k.name, cells: periods.map((p) => ({ v: p.v[i], w: (p.v[i] * 20) + '%', isNew: p.isNew })) }))
  };

  /* ---- khung chung ---- */
  const vflags = { kMonths: isK && kTab === 'months', kDept: isK && kTab === 'dept', kDetail: isK && kTab === 'detail', knlPeriods: !isK && nTab === 'periods', knlSelf: !isK && nTab === 'self', knlApprove: !isK && nTab === 'approve', knlHist: !isK && nTab === 'hist' };
  const tabs = isK ? KTABS : NTABS;
  const asCv = !isK && nTab === 'self';
  return {
    nav: gvNav(isK ? 'gvk' : 'gvknl', asCv ? 'cv' : 'ld'),
    who: asCv ? WHO6.cvHa : WHO6.ld,
    isK,
    head: isK
      ? { title: 'Điểm K tháng', meta: ['Phòng Tổng hợp', 'Kỳ đang thực hiện Tháng 11/2026, hạn chốt 05/12'] }
      : { title: 'Đánh giá KNL 6 tháng', meta: ['Phòng Tổng hợp', 'Kỳ 6 tháng cuối năm 2026 ' + PST[p1.st][0].toLowerCase()] },
    secs: [['k', 'Điểm K'], ['knl', 'Đánh giá KNL 6 tháng']].map(([id, label]) => ({ id, label, on: id === sec, pick: () => set({ sec: id }) })),
    subtabs: tabs.map(([id, label]) => {
      const n = id === 'approve' ? pendKnl : id === 'months' ? pendAll : 0;
      return { id, label, on: id === tab, n, nTitle: id === 'months' ? n + ' hồ sơ chờ duyệt' : n + ' phiếu chờ duyệt', pick: () => set(isK ? { kTab: id } : { nTab: id }) };
    }),
    toast: { show: !!s.toast, text: s.toast || '', close: hideToast },
    v: vflags,
    km, kd, kp, kn, sr, ap, kh, dlg
  };
}

export default function GvEvaluation() {
  const { nav, who, isK, head, secs, subtabs, toast, v, km, kd, kp, kn, sr, ap, kh, dlg } = useGvEvaluation();
  const tabBar = (
    <div className="tabs" role="tablist" aria-label="Màn trong phân hệ">
      {(subtabs || []).map((t) => (
        <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
          {t.label}{t.n ? <span className="tab-count" title={t.nTitle}>{t.n}</span> : null}
        </button>
      ))}
    </div>
  );
  const checkList = (list) => (
    <ul className={CHECKS}>
      {(list || []).map((c) => (
        <li key={c.t} className={'flex gap-2 items-start text-xs leading-[1.45]' + CK[c.cls][2]}>
          <span className={CK[c.cls][1]}><Icon d={CK[c.cls][0]} size={11} stroke={2.4} /></span>
          <span>{c.t}</span>
        </li>
      ))}
    </ul>
  );
  const timeline = (list, whyLabel) => (
    <ul className={TL}>
      {(list || []).map((h, i) => (
        <li key={i} className={TL_LI}>
          <span className={h.dot} />
          <b className="font-semibold text-strong">{h.a}</b>
          {" · "}{h.at} · {h.who}
          {h.hasWhy ? <><br /><span className="text-muted">{whyLabel}{h.why}</span></> : null}
        </li>
      ))}
    </ul>
  );
  const kpiStrip = (list) => (
    <div className={`${KPIS} ${list.length === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
      {list.map((k) => (
        <div key={k.l} className={KPI}>
          <span className="text-xs text-muted truncate">{k.l}</span>
          <span className={KPI_N}>{k.v}</span>
          <span className="text-xs text-muted truncate">{k.s}</span>
        </div>
      ))}
    </div>
  );
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <PageHeader
            crumbs={['Giao việc']}
            title={head.title}
            meta={<>{head.meta.map((m) => <span key={m}>{m}</span>)}</>}
            help={isK ? HELP_K : HELP_KNL}
            helpTitle={'Hướng dẫn: ' + head.title}
            actions={
              <div className="segmented w-80" role="radiogroup" aria-label="Phân hệ đánh giá">
                {(secs || []).map((o) => (
                  <button key={o.id} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                ))}
              </div>
            }
            tabs={tabBar}
          />

          {v.kMonths ? (
            <div className="grid grid-cols-[minmax(0,1fr)_280px] gap-4 items-start">
              <div className="flex flex-col gap-4 min-w-0">
                {kpiStrip(km.kpis)}
                <section className={PANEL} aria-label="Tháng K của Phòng Tổng hợp">
                  <div className={PH}>
                    <h2 className={TTL}>Tháng K của Phòng Tổng hợp</h2>
                    <button className={'btn sm ml-auto' + (km.showCreate ? '' : ' primary')} type="button" aria-expanded={km.showCreate} onClick={km.toggleCreate}>
                      <Icon d={IC.plus} size={14} />Mở tháng K mới
                    </button>
                  </div>
                  {km.showCreate ? (
                    <div className="grid grid-cols-[96px_96px_minmax(0,1fr)_auto] gap-3 items-end px-4 py-3 bg-subtle-bg border-b border-line">
                      <label className={FLD}><span className={LBL}>Năm</span><input className="input" defaultValue="2026" readOnly /></label>
                      <div className={FLD}>
                        <span className={LBL}>Tháng<HelpTip label="Quy tắc mở kỳ">{km.createRule}</HelpTip></span>
                        <input className="input" defaultValue="12" readOnly aria-label="Tháng" />
                      </div>
                      <label className={FLD}><span className={LBL}>Tên kỳ (tùy chọn)</span><input className="input" defaultValue="Tháng 12/2026" readOnly /></label>
                      <div className="flex gap-2">
                        <button className="btn sm" type="button" onClick={km.toggleCreate}>Hủy</button>
                        <button className="btn sm primary" type="button" disabled={km.created} onClick={km.create}>Tạo kỳ</button>
                      </div>
                      {km.created ? <p className="col-span-full m-0 text-xs text-error">{km.createNote}</p> : null}
                    </div>
                  ) : null}
                  <table className={TBL}>
                    <colgroup><col className="w-36" /><col className="w-40" /><col className="w-22" /><col className="w-32" /><col /><col className="w-26" /></colgroup>
                    <thead>
                      <tr><th>Tháng K</th><th>Kỳ hạn</th><th className={NUM}>Hồ sơ / chờ</th><th>Trạng thái</th><th>Lần đổi gần nhất</th><th><span className="sr-only">Đổi trạng thái</span></th></tr>
                    </thead>
                    <tbody>
                      {(km.rows || []).map((m) => (
                        <tr key={m.id} className={'clickable' + (m.on ? ' ' + ROW_SEL : '')} onClick={m.pick}>
                          <td className="whitespace-nowrap"><button className={NAME_BTN} type="button" aria-current={m.on ? 'true' : undefined}>{m.name}</button></td>
                          <td className="tabular-nums whitespace-nowrap">{m.range}</td>
                          <td className={NUM}>{m.counts}</td>
                          <td><span className={m.chip}>{m.st}</span></td>
                          <td className="text-xs text-muted" title={m.last}><div className="line-clamp-2">{m.last}</div></td>
                          <td className="text-right"><button className="btn sm" type="button" onClick={m.act}>{m.actLabel}</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              </div>
              <aside className={PANEL} aria-label="Chi tiết kỳ đang chọn">
                <div className={PH}><h2 className={TTL}>{km.sel.name}</h2><span className={km.sel.chip + ' ml-auto'}>{km.sel.st}</span></div>
                <dl className="m-0 px-4 py-1.5 flex flex-col">
                  {(km.sel.kv || []).map((x) => (
                    <div key={x.k} className={KV_ROW}><dt className="text-muted">{x.k}</dt><dd className="m-0 text-fg tabular-nums">{x.v}</dd></div>
                  ))}
                </dl>
                <div className={SEC}><h3 className={TTL}>Điều kiện để đóng kỳ</h3>{checkList(km.sel.checks)}</div>
                <div className={SEC}><h3 className={TTL}>Lịch sử kỳ</h3>{timeline(km.sel.hist, 'Lý do: ')}</div>
                {km.sel.hasPend ? (
                  <div className={SEC}><a className="btn sm self-start" href="#/GvReportK">Mở Duyệt K · {km.sel.pend} hồ sơ chờ</a></div>
                ) : null}
              </aside>
            </div>
          ) : null}

          {v.kDept ? (
            <>
              <section className={PANEL} aria-label="Điểm K phòng">
                <div className={PH}>
                  <h2 className={TTL}>Điểm K phòng · Tháng 11/2026</h2>
                  <span className="chip chip-info">Đang thực hiện</span>
                  <span className="text-xs text-muted">{kd.sub}</span>
                  <span className="ml-auto flex gap-2">
                    <a className="btn sm" href="#/GvReportK"><Icon d={IC.plus} size={14} />Lập hồ sơ K phòng</a>
                    <button className="btn sm" type="button" onClick={kd.exp}><Icon d={ICON_DL} size={14} />{kd.expLabel}</button>
                  </span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 border-b border-line">
                  <span className="text-xs text-muted">Người lập</span>
                  <div className="segmented" role="radiogroup" aria-label="Lọc theo người lập">
                    {(kd.authors || []).map((a) => (
                      <button key={a.id} className={a.on ? 'on' : ''} type="button" role="radio" aria-checked={a.on} onClick={a.pick}>{a.label}<span className="text-muted tabular-nums">{a.n}</span></button>
                    ))}
                  </div>
                </div>
                <table className={TBL}>
                  <colgroup><col className="w-20" /><col className="w-52" /><col className="w-36" /><col /><col className="w-16" /><col className="w-16" /><col className="w-20" /><col className="w-26" /><col className="w-28" /></colgroup>
                  <thead>
                    <tr><th>Hồ sơ</th><th>Tiêu chí</th><th>Công việc</th><th>Diễn giải</th><th className={NUM}>Đề xuất</th><th className={NUM}>Điểm HĐ</th><th className={`${NUM} whitespace-normal`}>Công ty duyệt</th><th>Người lập</th><th>Trạng thái</th></tr>
                  </thead>
                  <tbody>
                    {(kd.rows || []).map((r) => (
                      <tr key={r.id} className="clickable [&>td]:align-top" onClick={r.open} title={`Mở chi tiết hồ sơ ${r.id}`}>
                        <td><button className="link font-mono text-xs" type="button">{r.id}</button></td>
                        <td><span className="font-mono text-xs font-semibold">{r.code}</span> {r.crit}<div className="text-xs text-muted">{r.critMeta}</div></td>
                        <td className="text-xs">{r.task}</td>
                        <td className="text-xs">{r.why}</td>
                        <td className={NUM}>{r.prop}</td>
                        <td className={NUM}>{r.hd}</td>
                        <td className={NUM}>{r.cty}</td>
                        <td>{r.by}</td>
                        <td><span className={r.chip}>{r.st}</span></td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className={ROW_TOT}>
                      <td /><td className="text-xs" colSpan={3}>{kd.footN}</td>
                      <td className={`${NUM} font-semibold text-strong`}>{kd.sumProp}</td>
                      <td className={`${NUM} font-semibold text-strong`}>{kd.sumHd}</td>
                      <td className={`${NUM} font-semibold text-strong`}>{kd.sumCty}</td>
                      <td /><td />
                    </tr>
                  </tfoot>
                </table>
              </section>
              <section className={PANEL} aria-label="Điểm đã dùng theo tiêu chí và công việc">
                <div className={PH}>
                  <h2 className={TTL}>Điểm đã dùng theo tiêu chí và công việc</h2>
                  <HelpTip label="Cách tính điểm đã dùng">Cộng mọi hồ sơ trong kỳ: điểm duyệt với hồ sơ đã duyệt, điểm đề xuất với hồ sơ đang chờ. Tổng không vượt điểm tối đa của tiêu chí.</HelpTip>
                </div>
                <div className="grid grid-cols-2 divide-x divide-line">
                  {(kd.caps || []).map((c) => (
                    <div key={c.title} className="flex flex-col gap-2 p-4 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap"><b className="text-sm font-semibold text-strong">{c.title}</b><span className={c.chip + ' ml-auto'}>{c.sum}</span></div>
                      <div className="flex h-5.5 rounded-md bg-sunken overflow-hidden">
                        {(c.parts || []).map((p) => (
                          <span key={p.t} className={p.cls} title={p.t} style={{ width: p.w }}>{p.t}</span>
                        ))}
                      </div>
                      <small className="text-xs text-muted">{c.note}</small>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : null}

          {v.kDetail ? (
            <div className="grid grid-cols-[280px_minmax(0,1fr)] gap-4 items-start">
              <aside className={PANEL} aria-label="Hồ sơ K trong tháng">
                <div className={PH}><h2 className={TTL}>Hồ sơ K · Tháng 11/2026</h2><span className="tab-count ml-auto">{kp.list.length}</span></div>
                <div className="flex flex-col">
                  {(kp.list || []).map((p) => (
                    <button key={p.id} className={QI(p.on)} type="button" onClick={p.pick} aria-current={p.on ? 'true' : undefined}>
                      <span className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <span className="text-sm font-medium text-strong">{p.id} · {p.who}</span>
                        <small className="text-xs text-muted">{p.kind} · {p.sum}</small>
                      </span>
                      <span className={p.chip + ' flex-none'}>{p.st}</span>
                    </button>
                  ))}
                </div>
              </aside>
              <section className={PANEL} aria-label={'Hồ sơ ' + kp.title}>
                <div className={PH}>
                  <span className="chip chip-plain">{kp.kind}</span>
                  <h2 className="m-0 text-base font-semibold text-strong">{kp.title}</h2>
                  <span className={kp.chip}>{kp.st}</span>
                  <span className="ml-auto flex gap-2">
                    {kp.canEdit ? (
                      <Tip content="Sửa được khi hồ sơ ở trạng thái Nháp, Đã trả lại hoặc Chờ duyệt"><button className="btn sm" type="button">Sửa hồ sơ</button></Tip>
                    ) : null}
                    <button className="btn sm" type="button" onClick={kp.exp}><Icon d={ICON_DL} size={14} />{kp.expLabel}</button>
                  </span>
                </div>
                <dl className="m-0 grid grid-cols-3 gap-x-6 px-4 py-1.5">
                  {(kp.kv || []).map((x) => (
                    <div key={x.k} className={KV_COL}><dt className="text-xs text-muted">{x.k}</dt><dd className="m-0 text-sm text-fg">{x.v}</dd></div>
                  ))}
                </dl>
                <table className={`${TBL} border-t border-line`}>
                  <colgroup><col className="w-10" /><col className="w-48" /><col className="w-16" /><col className="w-36" /><col /><col className="w-18" /><col className="w-20" /></colgroup>
                  <thead>
                    <tr><th>#</th><th>Tiêu chí</th><th className={NUM}>Tối đa</th><th>Công việc</th><th>Lý do</th><th className={NUM}>Đề xuất</th><th className={NUM}>Đã duyệt</th></tr>
                  </thead>
                  <tbody>
                    {(kp.items || []).map((i) => (
                      <tr key={i.n} className="[&>td]:align-top">
                        <td className="text-muted tabular-nums">{i.n}</td>
                        <td><span className="font-mono text-xs font-semibold">{i.code}</span> {i.crit}<div className="mt-1"><span className={i.typeChip}>{i.type}</span></div></td>
                        <td className={NUM}>{i.max}</td>
                        <td className="text-xs">{i.task}</td>
                        <td className="text-xs">{i.why}</td>
                        <td className={NUM}>{i.prop}</td>
                        <td className={`${NUM} font-semibold text-strong`}>{i.ok}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className={ROW_TOT}>
                      <td /><td className="text-xs" colSpan={4}>Tổng (thưởng trừ phạt)</td>
                      <td className={`${NUM} font-semibold text-strong`}>{kp.sumProp}</td>
                      <td className={`${NUM} font-semibold text-strong`}>{kp.sumOk}</td>
                    </tr>
                  </tfoot>
                </table>
                <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
                  <div className="flex flex-col gap-2 px-4 py-3 min-w-0"><h3 className={TTL}>Lịch sử hồ sơ</h3>{timeline(kp.hist, '')}</div>
                  <div className="flex flex-col gap-2 px-4 py-3 min-w-0"><h3 className={TTL}>Kiểm tra khi gửi</h3>{checkList(kp.rules)}</div>
                </div>
              </section>
            </div>
          ) : null}

          {v.knlPeriods ? (
            <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
              <div className="flex flex-col gap-4 min-w-0">
                {kpiStrip(kn.kpis)}
                <section className={PANEL} aria-label="Kỳ đánh giá KNL của Phòng Tổng hợp">
                  <div className={PH}>
                    <h2 className={TTL}>Kỳ đánh giá KNL của Phòng Tổng hợp</h2>
                    <Tip content="Phòng đang có kỳ đánh giá mở. Đóng kỳ hiện tại trước khi mở kỳ mới." className="ml-auto" align="end">
                      <button className="btn sm primary opacity-50 cursor-not-allowed" type="button" aria-disabled="true"><Icon d={IC.plus} size={14} />Mở kỳ đánh giá mới</button>
                    </Tip>
                  </div>
                  <table className={TBL}>
                    <colgroup><col className="w-12" /><col /><col className="w-38" /><col className="w-32" /><col className="w-32" /><col className="w-26" /></colgroup>
                    <thead>
                      <tr><th>#</th><th>Kỳ đánh giá</th><th>Thời hạn</th><th className={`${NUM} whitespace-normal`}>Phiếu / Đã nộp / Hoàn tất</th><th>Trạng thái</th><th><span className="sr-only">Đổi trạng thái</span></th></tr>
                    </thead>
                    <tbody>
                      {(kn.rows || []).map((p) => (
                        <tr key={p.id} className={'clickable' + (p.on ? ' ' + ROW_SEL : '')} onClick={p.pick}>
                          <td className="text-muted tabular-nums">{p.n}</td>
                          <td><button className={NAME_BTN} type="button" aria-current={p.on ? 'true' : undefined}>{p.name}</button></td>
                          <td className="tabular-nums whitespace-nowrap">{p.range}</td>
                          <td className={NUM}>{p.counts}</td>
                          <td><span className={p.chip}>{p.st}</span></td>
                          <td className="text-right"><button className="btn sm" type="button" onClick={p.act}>{p.actLabel}</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              </div>
              <aside className={PANEL} aria-label="Chi tiết kỳ đánh giá">
                <div className={PH}><h2 className={`${TTL} flex-1 min-w-0`}>{kn.sel.name}</h2><span className={kn.sel.chip}>{kn.sel.st}</span></div>
                <dl className="m-0 px-4 py-1.5 flex flex-col">
                  {(kn.sel.kv || []).map((x) => (
                    <div key={x.k} className={KV_ROW}><dt className="text-muted">{x.k}</dt><dd className="m-0 text-fg tabular-nums">{x.v}</dd></div>
                  ))}
                </dl>
                <div className={SEC}><h3 className={TTL}>Lịch sử kỳ</h3>{timeline(kn.sel.hist, 'Lý do: ')}</div>
              </aside>
            </div>
          ) : null}

          {v.knlSelf ? (
            <section className={PANEL} aria-label="Phiếu tự đánh giá KNL">
              <div className={PH}><h2 className={TTL}>Phiếu tự đánh giá KNL</h2><span className={sr.chip}>{sr.st}</span></div>
              <dl className="m-0 grid grid-cols-2 gap-x-6 px-4 py-1.5">
                <div className={KV_COL}><dt className="text-xs text-muted">Kỳ đánh giá</dt><dd className="m-0 text-sm text-fg">Đánh giá KNL 6 tháng cuối năm 2026 (01/07 – 31/12/2026)</dd></div>
                <div className={KV_COL}><dt className="text-xs text-muted">Người được đánh giá</dt><dd className="m-0 text-sm text-fg">Phạm Thu Hà · Chuyên viên · Phòng Tổng hợp</dd></div>
              </dl>
              {sr.returned ? (
                <div className="banner warn rounded-none border-x-0 border-b-0" role="status"><span><b>Lãnh đạo đã trả lại phiếu:</b> {sr.retReason}. Sửa rồi gửi lại.</span></div>
              ) : null}
              {sr.locked ? (
                <div className="flex items-center gap-2 px-4 py-2 border-t border-line bg-subtle-bg text-xs text-subtle"><Icon d={ICON_LOCK} size={14} />{sr.lockText}</div>
              ) : null}
              <table className={`${TBL} border-t border-line`}>
                <colgroup><col /><col className="w-22" /><col className="w-40" /><col className="w-20" /><col className="w-54" /><col /></colgroup>
                <thead>
                  <tr><th>Khung năng lực</th><th>Mức KNL</th><th>Tỷ trọng trong kỳ</th><th className={NUM}>Yêu cầu</th><th>Tự đánh giá</th><th>Nhận xét</th></tr>
                </thead>
                <tbody>
                  {(sr.rows || []).map((r) => (
                    <tr key={r.id} className={r.bad ? '[&>td]:bg-error-bg' : ''}>
                      <td><div className="font-medium text-strong">{r.name}</div><div className="text-xs text-muted font-mono">{r.code}</div></td>
                      <td><span className="chip chip-plain">{r.lvl}</span></td>
                      <td><div className="flex items-center gap-2"><span className={BAR}><span className={BAR_I} style={{ width: r.w }} /></span><span className="text-xs tabular-nums w-8 text-right">{r.w}</span></div></td>
                      <td className={NUM}>{r.req}</td>
                      <td>
                        <div className="flex gap-1" role="group" aria-label={'Tự đánh giá ' + r.name}>
                          {(r.levels || []).map((l) => (
                            <button key={l.n} className={LV(l.on, sr.canEdit)} type="button" onClick={l.pick} aria-pressed={l.on} aria-disabled={!sr.canEdit || undefined} aria-label={l.aria}>{l.n}</button>
                          ))}
                        </div>
                        {r.bad ? <span className="af-err text-xs">Chưa chọn mức</span> : null}
                      </td>
                      <td className="text-xs">
                        {r.hasCmt ? r.cmt : null}
                        {r.canAddCmt ? (
                          <button className="link text-xs inline-flex items-center gap-1" type="button" onClick={r.addCmt}><Icon d={IC.plus} size={12} />Chèn nhận xét gợi ý</button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-col gap-2 px-4 py-3 border-t border-line">
                <label className={FLD}>
                  <span className={LBL}>Nhận xét chung <span className="text-error">*</span></span>
                  <input className={'input' + (sr.ovBad ? ' invalid' : '')} value={sr.overall} onChange={sr.setOverall} readOnly={!sr.canEdit} placeholder="Tự nhận xét chung về 6 tháng" />
                </label>
                {sr.ovBad ? <span className="af-err text-xs">Chưa có Nhận xét chung</span> : null}
                {sr.canEdit ? (
                  <div className="flex gap-1.5 flex-wrap items-center">
                    <span className="text-xs text-muted">Chèn nhanh</span>
                    <button className={PICK(sr.sugOn)} type="button" onClick={sr.sugOverall}>Hoàn thành tốt nhiệm vụ 6 tháng cuối năm…</button>
                  </div>
                ) : null}
              </div>
              <div className="flex items-start gap-2 px-4 py-3 border-t border-line bg-subtle-bg rounded-b-lg">
                <div className="flex flex-col gap-1 min-w-0 mr-auto">
                  <span className="text-xs text-muted">{sr.progress}</span>
                  {sr.hasErr ? (
                    <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-xs text-error" role="alert">
                      <b className="font-semibold">Còn {sr.errN} mục chưa hợp lệ:</b>
                      {(sr.errs || []).map((e) => <span key={e}>{e}</span>)}
                    </div>
                  ) : null}
                </div>
                <button className="btn sm" type="button">Lưu nháp</button>
                <button className="btn sm primary" type="button" disabled={!sr.canEdit} onClick={sr.send}>{sr.sendLabel}</button>
              </div>
            </section>
          ) : null}

          {v.knlApprove ? (
            <div className="grid grid-cols-[280px_minmax(0,1fr)] gap-4 items-start">
              <aside className={PANEL} aria-label="Danh sách phiếu">
                <div className={PH}><h2 className={TTL}>Phiếu chờ duyệt</h2><span className="tab-count ml-auto">{ap.n}</span></div>
                {ap.has ? (
                  <button className={QI(true)} type="button" aria-current="true">
                    <span className="flex flex-col gap-0.5 flex-1 min-w-0">
                      <span className="text-sm font-medium text-strong">Phạm Thu Hà</span>
                      <small className="text-xs text-muted">5 KNL · gửi {ap.sentAt}</small>
                    </span>
                    <span className="chip chip-info flex-none">Chờ duyệt</span>
                  </button>
                ) : null}
                {ap.none ? <p className="m-0 px-4 py-3 text-xs text-muted">Không có phiếu nào chờ duyệt.</p> : null}
                <div className={SEC}>
                  <h3 className={TTL}>Đã xử lý</h3>
                  <ul className={TL}>
                    {(ap.done || []).map((d, i) => (
                      <li key={i} className={TL_LI}><span className={d.dot} /><b className="font-semibold text-strong">{d.who}</b> · {d.what}<br /><span className="text-muted">{d.at}</span></li>
                    ))}
                  </ul>
                </div>
              </aside>
              <section className={PANEL} aria-label="Phiếu đang xét">
                {ap.none ? (
                  <div className="p-6">
                    <EmptyState title="Chưa có phiếu KNL nào chờ duyệt" action={<button className="btn sm" type="button" onClick={ap.goSelf}>Mở phiếu tự đánh giá</button>}>
                      Phiếu xuất hiện ở đây khi chuyên viên trong phòng gửi phiếu tự đánh giá.
                    </EmptyState>
                  </div>
                ) : null}
                {ap.has ? (
                  <>
                    <div className={PH}>
                      <h2 className="m-0 text-base font-semibold text-strong">Phạm Thu Hà</h2>
                      <span className="chip chip-info">Chờ duyệt</span>
                      <span className="text-xs text-muted">Đánh giá KNL 6 tháng cuối năm 2026</span>
                    </div>
                    <div className="px-4 py-3 bg-subtle-bg border-b border-line">
                      <Stepper steps={ap.route} current={1} label="Tuyến duyệt phiếu" />
                    </div>
                    <p className="m-0 px-4 py-3 text-sm"><span className="text-muted">Tự nhận xét:</span> {ap.overall}</p>
                    <table className={`${TBL} border-t border-line`}>
                      <colgroup><col /><col className="w-18" /><col className="w-18" /><col className="w-22" /><col className="w-20" /><col className="w-36" /><col /></colgroup>
                      <thead>
                        <tr><th>Khung năng lực</th><th>Mức</th><th className={NUM}>Yêu cầu</th><th className={NUM}>Tự đánh giá</th><th className={NUM}>Kỳ trước</th><th>Mức duyệt</th><th>Nhận xét của lãnh đạo</th></tr>
                      </thead>
                      <tbody>
                        {(ap.rows || []).map((r) => (
                          <tr key={r.id} className={r.changed ? '[&>td]:bg-primary-50' : ''}>
                            <td className="font-medium text-strong">{r.name}</td>
                            <td><span className="chip chip-plain">{r.lvl}</span></td>
                            <td className={NUM}>{r.req}</td>
                            <td className={NUM}>{r.self}</td>
                            <td className={NUM}>{r.prev}</td>
                            <td>
                              <div className="flex items-center gap-1.5">
                                <button className={PM} type="button" onClick={r.dec} aria-label={'Giảm mức ' + r.name}><Icon d={ICON_MINUS} size={14} /></button>
                                <b className="min-w-4.5 text-center text-base font-semibold text-strong tabular-nums">{r.ok}</b>
                                <button className={PM} type="button" onClick={r.inc} aria-label={'Tăng mức ' + r.name}><Icon d={IC.plus} size={14} /></button>
                                <span className={r.diffCls}>{r.diff}</span>
                              </div>
                            </td>
                            <td className="text-xs text-muted">{r.cmt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="flex items-center gap-2 px-4 py-3 border-t border-line bg-subtle-bg rounded-b-lg">
                      <span className="text-xs text-muted mr-auto">{ap.changed}</span>
                      <button className="btn sm" type="button" onClick={ap.pickRet}>Trả lại</button>
                      <button className="btn sm primary" type="button" onClick={ap.pickOk}>Hoàn tất</button>
                    </div>
                  </>
                ) : null}
              </section>
            </div>
          ) : null}

          {v.knlHist ? (
            <>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-muted">Người</span>
                <div className="segmented" role="radiogroup" aria-label="Chọn người">
                  {(kh.people || []).map((p) => (
                    <button key={p.id} className={p.on ? 'on' : ''} type="button" role="radio" aria-checked={p.on} onClick={p.pick}>{p.label}</button>
                  ))}
                </div>
                <button className="btn sm ml-auto" type="button"><Icon d={ICON_DL} size={14} />Xuất Excel</button>
              </div>
              {kpiStrip(kh.kpis)}
              <section className={PANEL} aria-label="Mức KNL theo kỳ">
                <div className={PH}><h2 className={TTL}>Mức KNL theo kỳ · {kh.label}</h2></div>
                <table className={TBL}>
                  <colgroup><col className="w-56" />{(kh.periods || []).map((p) => <col key={p.name} />)}</colgroup>
                  <thead>
                    <tr>
                      <th>Khung năng lực</th>
                      {(kh.periods || []).map((p) => (
                        <th key={p.name} className={p.isNew ? 'bg-primary-50' : ''}>
                          <span className="block font-semibold text-strong">{p.name}</span>
                          <span className="block font-normal tabular-nums">{p.range}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(kh.rows || []).map((r) => (
                      <tr key={r.id}>
                        <td className="font-medium text-strong">{r.name}</td>
                        {r.cells.map((c, i) => (
                          <td key={i} className={c.isNew ? 'bg-primary-50' : ''}>
                            <div className="flex items-center gap-2">
                              <span className={BAR}><span className={BAR_I} style={{ width: c.w }} /></span>
                              <b className="w-4 text-right font-semibold text-strong tabular-nums">{c.v}</b>
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className={ROW_TOT}>
                      <td className="text-xs">Kết quả kỳ</td>
                      {(kh.periods || []).map((p) => <td key={p.name} className="text-xs">{p.foot}</td>)}
                    </tr>
                  </tfoot>
                </table>
              </section>
            </>
          ) : null}
        </div>
      </main>
      <Modal open={dlg.open} title={dlg.title} onClose={dlg.close} width={520}
        footer={<>
          <button className="btn" type="button" onClick={dlg.close}>Hủy</button>
          <button className={'btn primary' + (dlg.blocked ? ' opacity-50 cursor-not-allowed' : '')} type="button" aria-disabled={dlg.blocked || undefined} onClick={dlg.ok}>{dlg.okLabel}</button>
        </>}>
        <div className="flex flex-col gap-3 text-sm text-fg">
          <p className="m-0">{dlg.desc}</p>
          {checkList(dlg.checks)}
          <div className={FLD}>
            <label className={LBL} htmlFor="gv-eval-reason">Lý do <span className="text-error">*</span></label>
            <input id="gv-eval-reason" className={'input' + (dlg.invalid ? ' invalid' : '')} value={dlg.reason} onChange={dlg.setReason} placeholder="Nhập lý do, ghi vào Lịch sử kỳ" />
            {dlg.err ? <span className="af-err text-xs">{dlg.errText}</span> : null}
          </div>
          <div className="flex gap-1.5 flex-wrap items-center">
            <span className="text-xs text-muted">Chèn nhanh</span>
            {(dlg.sugs || []).map((o) => (
              <button key={o.t} className={PICK(o.on)} type="button" onClick={o.pick}>{o.t}</button>
            ))}
            <button className="btn sm ghost" type="button" onClick={dlg.clear}>Xóa lý do</button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={v.knlApprove && ap.isRet} title="Trả lại phiếu của Phạm Thu Hà?" confirm="Xác nhận trả lại" danger onConfirm={ap.confirm} onClose={ap.cancel}>
        <div className={FLD}>
          <label className={LBL} htmlFor="gv-eval-ret">Lý do trả lại <span className="text-error">*</span></label>
          <input id="gv-eval-ret" className={'input' + (ap.err ? ' invalid' : '')} value={ap.ret} onChange={ap.setRet} placeholder="Người gửi thấy lý do này trên phiếu của mình" />
          {ap.err ? <span className="af-err text-xs">Nhập lý do trả lại trước khi xác nhận.</span> : null}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(ap.retSugs || []).map((o) => (
            <button key={o.t} className={PICK(o.on)} type="button" onClick={o.pick}>{o.t}</button>
          ))}
        </div>
      </ConfirmDialog>
      <ConfirmDialog open={v.knlApprove && ap.isOk} title="Hoàn tất phiếu của Phạm Thu Hà?" confirm="Xác nhận hoàn tất" onConfirm={ap.confirm} onClose={ap.cancel}>
        <p className="m-0">Mức duyệt sẽ được ghi vào Lịch sử KNL. Người gửi thấy các mức đã được sửa so với tự đánh giá.</p>
        <p className="m-0 text-muted">{ap.changed}.</p>
      </ConfirmDialog>
      {toast.show ? <Toast key={toast.text} onDone={toast.close} ms={5000}>{toast.text}</Toast> : null}
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
