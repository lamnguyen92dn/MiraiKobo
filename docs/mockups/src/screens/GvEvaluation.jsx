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
const noop = () => {};
const f1 = (n) => (n === null || n === undefined) ? '—' : n.toFixed(1).replace('.', ',');
const val = (e) => (e && e.target && typeof e.target.value === 'string') ? e.target.value : '';
const ME = 'Nguyễn Văn An';

/* ---------- Điểm K: kỳ ---------- */
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Thẻ chỉ số: nhãn, giá trị, ghi chú.
const KPI = 'border border-line rounded-[14px] bg-white py-3 px-4 flex flex-col gap-px';
const KPI_B = 'text-[22px] text-strong font-semibold tabular-nums leading-[1.3]';
const KPI_S = 'text-muted text-[12.5px]';
// Hàng của các bảng dạng lưới (cột đặt riêng từng bảng); ROW_ON là hàng đang chọn.
const ROW = 'grid items-center text-[13px] border-b border-b-[#f1f2f5] min-w-0';
const ROW_H = ROW + ' bg-[#f9fafb]';
const ROW_F = 'grid items-center text-[13px] border-b-0 min-w-0 bg-[#f9fafb]';
const ROW_ON = ' cursor-pointer bg-[#f2f5fc] [box-shadow:inset_3px_0_0_#1746a2]';
const ROW_CLICK = ' cursor-pointer hover:bg-[#fafbfc]';
const GM = 'grid-cols-[128px_160px_76px_124px_minmax(0,1fr)_96px]';
const GP = 'grid-cols-[32px_minmax(0,1fr)_156px_96px_112px_96px]';
const GS = 'grid-cols-[minmax(0,1.25fr)_78px_150px_70px_210px_minmax(0,1fr)]';
// Ô của hàng: TH tiêu đề, TD dữ liệu, TF dòng tổng; N là số căn phải.
const TD = 'py-2.25 px-2.5 min-w-0 overflow-hidden';
const TH = 'py-2 px-2.5 min-w-0 overflow-hidden text-[#4b5563] font-medium text-[12px]';
const TF = TD + ' text-[#4b5563] text-[12.5px]';
const N = ' text-right tabular-nums';
// Nút lọc dạng viên thuốc; FB_ON là đang chọn.
const FB = 'inline-flex gap-1 items-center h-7 py-0 px-2.5 border rounded-full [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] cursor-pointer';
const FB_OFF = ' bg-white border-line-strong text-fg [font-weight:inherit]';
const FB_ON = ' bg-[#e8edf8] border-[#c9d3ea] text-primary font-semibold';
// Danh sách điều kiện: dòng và dấu tròn theo kết quả (ok, wn, bad).
const CHECKS = 'list-none m-0 p-0 flex flex-col gap-1.25';
const CK_LI = 'flex gap-2 items-start text-[12.5px] leading-[1.45]';
const CHECK_LI = { ok: CK_LI, wn: CK_LI, bad: CK_LI + ' text-[#a12a2a]' };
const CK = 'w-4.5 h-4.5 rounded-full inline-flex items-center justify-center text-[11px] font-bold flex-none';
const CHECK_MARK = { ok: CK + ' bg-[#e3f4ec] text-[#0f6b4e]', wn: CK + ' bg-[#fdf1dc] text-[#8a5300]', bad: CK + ' bg-[#fde7e7] text-[#a12a2a]' };
// Dòng thời gian: mục có vạch nối xuống mục sau; DOT là chấm tròn theo loại sự kiện.
const TL = 'list-none m-0 p-0 flex flex-col';
const TL_LI = "relative pb-2.75 pl-5 text-[12.5px] leading-[1.45] last:pb-0 before:content-[''] before:absolute before:left-1.25 before:top-2 before:-bottom-0.75 before:w-0.5 before:bg-line-strong last:before:hidden";
const DOT_B = 'absolute left-0 top-0.75 w-3 h-3 rounded-[50%] border-2 box-border';
const DOT = {
  'd-ok': DOT_B + ' border-[#0f6b4e] bg-[#e3f4ec]',
  'd-warn': DOT_B + ' border-[#8a5300] bg-[#fdf1dc]',
  'd-info': DOT_B + ' border-primary bg-[#e8edf8]'
};
// Nút gợi ý chèn nhanh.
const SUG = 'inline-flex items-center min-h-6.5 py-0.5 px-2.25 border border-dashed border-[#c9d3ea] rounded-lg bg-[#f7f9fd] text-primary [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] cursor-pointer text-left hover:bg-[#eef2fb]';
// Nút chưa bấm được.
const DIM = 'opacity-50 cursor-not-allowed';
// Đoạn của thanh điểm đã dùng.
const SEG_B = 'flex items-center py-0 px-1.75 text-[11px] font-semibold whitespace-nowrap overflow-hidden';
const SEG = { s1: SEG_B + ' text-white bg-primary', s2: SEG_B + ' text-white bg-[#5b7fc4]', s3: SEG_B + ' bg-[#9db3e0] text-strong' };
// Thanh tỷ lệ.
const BAR = 'flex-1 h-2 rounded-full bg-[#eef0f3] overflow-hidden min-w-10';
const BAR_I = 'block h-full rounded-full bg-primary';
// Nút mức 0–5 và nút − / +; LV_ON là mức đang chọn.
const LV = 'w-7 h-7 border rounded-lg [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] p-0 inline-flex items-center justify-center';
const LV_OFF = ' bg-white border-line-strong text-[#4b5563] [font-weight:inherit] hover:border-[#b9c6e4]';
const LV_ON = ' bg-primary border-primary text-white font-semibold';
// Thẻ một kỳ ở Lịch sử KNL và dòng mức của từng KNL.
const HCARD = 'border rounded-[14px] py-3.5 px-4 flex flex-col gap-2';
const HB = 'grid grid-cols-[172px_minmax(0,1fr)_22px] gap-2 items-center text-[12.5px]';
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

function useGvEvaluation() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const set = (p) => setState(p);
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
  
  /* ---- hộp thoại ---- */
  const dlgS = s.dlg || null;
  const reason = s.reason || '';
  const openDlg = (kind, id, action) => () => set({ dlg: { kind, id, action }, reason: '', dlgErr: '' });
  const closeDlg = () => set({ dlg: null, reason: '', dlgErr: '' });
  let dlg = { open: false, title: '', desc: '', checks: [], reason: '', inputCls: 'input', setReason: noop, sugs: [], clear: noop, err: false, errText: '', okCls: 'btn sm primary', ok: noop, okLabel: '', close: closeDlg };
  if (dlgS) {
    const conf = DLG[dlgS.kind][dlgS.action];
    const isKk = dlgS.kind === 'k';
    const target = isKk ? monthsAll.find((m) => m.id === dlgS.id) : perAll.find((p) => p.id === dlgS.id);
    const checks = [];
    let blocked = false;
    if (dlgS.action === 'close') {
      if (isKk) {
        checks.push({ cls: 'ok', mark: '✓', t: 'Kỳ đang thực hiện' });
        if (target.pend > 0) { blocked = true; checks.push({ cls: 'bad', mark: '✕', t: 'Còn ' + target.pend + ' hồ sơ chờ duyệt. Duyệt hết hồ sơ trước khi đóng kỳ.' }); }
        else checks.push({ cls: 'ok', mark: '✓', t: 'Không còn hồ sơ chờ duyệt' });
      } else {
        checks.push({ cls: 'ok', mark: '✓', t: 'Kỳ đang mở' });
        const left = 4 - doneN;
        checks.push({ cls: 'wn', mark: '!', t: 'Còn ' + left + ' phiếu chưa hoàn tất. Phiếu chưa gửi sẽ bị khóa khi đóng kỳ.' });
      }
    } else {
      checks.push({ cls: 'ok', mark: '✓', t: dlgS.action === 'reopen' ? 'Kỳ đang ở trạng thái Đã đóng' : 'Kỳ đang ở trạng thái Đang điều chỉnh' });
      checks.push({ cls: 'ok', mark: '✓', t: 'Người thao tác là Lãnh đạo của Phòng Tổng hợp' });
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
      reason, inputCls: 'input' + (errText && !blocked ? ' invalid' : ''), setReason: (e) => set({ reason: val(e), dlgErr: '' }),
      sugs: conf.sugs.map((t) => ({ t, pick: () => set({ reason: t, dlgErr: '' }) })), clear: () => set({ reason: '' }),
      err: !!errText, errText, okCls: 'btn sm primary' + (blocked ? ' ' + DIM : ''), ok: apply, okLabel: conf.okLabel, close: closeDlg
    };
  }
  
  /* ---- Mở kỳ K ---- */
  const selMonthId = s.selMonth || 'm11';
  const selM = monthsAll.find((m) => m.id === selMonthId) || monthsAll[0];
  const runCount = monthsAll.filter((m) => m.st === 'run').length;
  const pendAll = monthsAll.reduce((x, m) => x + m.pend, 0);
  const histView = (h) => ({ a: HACT[h.a][0], dot: HACT[h.a][1], at: h.at, who: h.who, why: h.why, hasWhy: !!h.why });
  const lastOf = (m) => { const h = m.hist[m.hist.length - 1]; return HACT[h.a][0] + ' ' + h.at.slice(0, 5) + (h.why ? ' · ' + h.why : ' · ' + h.who); };
  const km = {
    kpis: [{ l: 'Tháng đã quản lý', v: String(monthsAll.length), s: 'từ 06/2026' }, { l: 'Đang thực hiện', v: String(runCount), s: 'Tháng 11/2026, chốt 05/12' }, { l: 'Hồ sơ đang chờ', v: String(pendAll), s: 'chờ Duyệt K' }],
    showCreate: !!s.showCreate,
    toggleCreate: () => set({ showCreate: !s.showCreate }),
    createCls: 'btn sm primary' + (s.created12 ? ' ' + DIM : ''),
    create: s.created12 ? noop : () => set({ created12: true, showCreate: false, selMonth: 'm12', toast: 'Đã mở Tháng 12/2026 · trạng thái Đang thực hiện · ghi “Mở kỳ” vào Lịch sử kỳ.' }),
    createNote: s.created12 ? 'Phòng đã có kỳ Tháng 12/2026.' : 'Mỗi phòng có một kỳ cho mỗi tháng. Kỳ mới mở ở trạng thái Đang thực hiện.',
    rows: monthsAll.map((m) => {
      const [act, actLabel] = actOf(m.st);
      return { name: m.name, range: m.range, counts: m.total + ' / ' + m.pend, st: MST[m.st][0], chip: MST[m.st][1], last: lastOf(m), on: m.id === selM.id,
        cls: ROW + ' ' + GM + (m.id === selM.id ? ROW_ON : ROW_CLICK), pick: () => set({ selMonth: m.id }),
        hasAct: true, actLabel, act: openDlg('k', m.id, act) };
    }),
    sel: {
      name: selM.name, st: MST[selM.st][0], chip: MST[selM.st][1],
      kv: [{ k: 'Kỳ hạn', v: selM.range }, { k: 'Hạn đề xuất', v: selM.due + ' trước 17:00' }, { k: 'Nhắc hạn', v: '07:00 ngày 5, gửi mọi chuyên viên' }, { k: 'Hồ sơ', v: selM.total + ' hồ sơ · ' + selM.pend + ' chờ duyệt' }, { k: 'Thưởng / phạt', v: selM.reward + ' / ' + selM.penalty }, { k: 'Điểm ròng', v: selM.net }],
      checks: selM.st === 'run'
        ? [{ cls: 'ok', mark: '✓', t: 'Kỳ đang thực hiện' }, selM.pend > 0 ? { cls: 'bad', mark: '✕', t: 'Còn ' + selM.pend + ' hồ sơ chờ duyệt' } : { cls: 'ok', mark: '✓', t: 'Không còn hồ sơ chờ duyệt' }, { cls: 'ok', mark: '✓', t: 'Người đóng là Lãnh đạo của phòng' }]
        : selM.st === 'adj'
          ? [{ cls: 'wn', mark: '!', t: 'Kỳ đang điều chỉnh: dùng Chốt lại' }, { cls: 'ok', mark: '✓', t: 'Không còn hồ sơ chờ duyệt' }]
          : [{ cls: 'ok', mark: '✓', t: 'Kỳ đã đóng · Mở lại cần lý do' }],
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
    authors: AUTH.map(([id, label]) => ({ label, n: id === 'all' ? deptProps.length : deptProps.filter((p) => p.by === id).length, cls: FB + (id === author ? FB_ON : FB_OFF), pick: () => set({ author: id }) })),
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
        parts: [{ t: 'Đỗ Văn Long 3,0', cls: SEG.s1, st: 'width: 60%' }, { t: 'Phạm Thu Hà 1,5', cls: SEG.s2, st: 'width: 30%' }],
        note: 'K-1105, K-1106 · hồ sơ mới trên tiêu chí này tối đa 0,5 điểm' },
      { title: 'K07 × GV-0133 · K cá nhân · tối đa 3,0', sum: '2,5 / 3,0 · còn 0,5', chip: 'chip chip-ok',
        parts: [{ t: 'Long 1,0', cls: SEG.s1, st: 'width: 33.3%' }, { t: 'Tâm 1,5', cls: SEG.s3, st: 'width: 50%' }],
        note: 'K-1103, K-1108 · trần tính trên tổng mọi hồ sơ trong kỳ' }
    ],
  };
  
  /* ---- Chi tiết hồ sơ K ---- */
  const propId = s.prop || 'K-1107';
  const P = PROPS.find((p) => p.id === propId) || PROPS[0];
  const exportedProp = (s.expProp || {})[P.id];
  const sumOk = P.items.some((i) => i.ok === null) ? '—' : f1(P.items.reduce((x, i) => x + (CRIT[i.c].type === 'Phạt' ? -i.ok : i.ok), 0));
  const sumProp = f1(P.items.reduce((x, i) => x + (CRIT[i.c].type === 'Phạt' ? -i.prop : i.prop), 0));
  const kp = {
    list: PROPS.map((p) => ({ id: p.id, who: p.by, kind: p.kind, sum: p.items.length + ' tiêu chí', st: p.st, chip: PST2[p.st], cls: p.id === P.id ? 'on' : '', pick: () => set({ prop: p.id }) })),
    kind: P.kind, title: P.id + ' · ' + (P.dept ? 'Phòng Tổng hợp' : P.by), st: P.st, chip: PST2[P.st],
    canEdit: ['Nháp', 'Đã trả lại', 'Chờ duyệt'].indexOf(P.st) >= 0,
    exp: () => set({ expProp: { ...(s.expProp || {}), [P.id]: true }, toast: 'Đã xuất ho_so_' + P.id + '.xlsx.' }),
    expLabel: exportedProp ? 'Đã xuất · tải lại' : 'Xuất Excel',
    kv: [{ k: 'Tháng K', v: 'Tháng 11/2026 · Đang thực hiện' }, { k: 'Người lập', v: P.by + ' · ' + P.at }, { k: 'Đối tượng', v: P.target }, { k: 'Người xét duyệt', v: P.reviewer }, { k: 'Ý kiến người duyệt', v: P.note }, { k: 'Loại hồ sơ', v: 'Duyệt K' }],
    items: P.items.map((i, n) => {
      const c = CRIT[i.c];
      const neg = c.type === 'Phạt';
      return { n: n + 1, code: c.code, crit: c.name, type: c.type, typeChip: neg ? 'chip chip-err' : 'chip chip-ok', max: f1(c.max), task: i.task, who: i.who, why: i.why, prop: (neg ? '−' : '+') + f1(i.prop), ok: i.ok === null ? '—' : (neg ? '−' : '+') + f1(i.ok) };
    }),
    sumProp, sumOk,
    hist: P.hist.map((h) => ({ a: h.a, at: h.at, who: h.who, why: h.why, hasWhy: !!h.why, dot: h.dot })),
    rules: [
      { cls: 'ok', mark: '✓', t: 'Kỳ Tháng 11/2026 đang thực hiện' },
      { cls: 'ok', mark: '✓', t: P.dept ? 'Tiêu chí áp dụng cho K phòng' : 'Tiêu chí áp dụng cho cá nhân' },
      { cls: 'ok', mark: '✓', t: P.cap },
      { cls: 'ok', mark: '✓', t: 'Không trùng Người lập + Công việc + Tiêu chí' }
    ]
  };
  
  /* ---- KNL: kỳ ---- */
  const selPerId = s.selPer || 'p1';
  const selP = perAll.find((p) => p.id === selPerId) || p1;
  const kn = {
    kpis: [{ l: 'Kỳ đã quản lý', v: String(perAll.length), s: 'mỗi kỳ 6 tháng' }, { l: 'Kỳ đang mở', v: String(perAll.filter((p) => p.st !== 'closed').length), s: perAll.filter((p) => p.st === 'adj').length ? 'gồm kỳ đang điều chỉnh' : '6 tháng cuối năm 2026' }, { l: 'Phiếu chờ duyệt', v: String(pendKnl), s: 'hàng chờ Xét duyệt phiếu KNL' }],
    rows: perAll.map((p, i) => {
      const [act, actLabel] = actOf(p.st);
      return { n: i + 1, name: p.name, range: p.range, counts: p.counts || p1Counts, st: PST[p.st][0], chip: PST[p.st][1], on: p.id === selP.id, cls: ROW + ' ' + GP + (p.id === selP.id ? ROW_ON : ROW_CLICK), pick: () => set({ selPer: p.id }), actLabel, act: openDlg('knl', p.id, act) };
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
        name: k.name, code: k.code, lvl: k.lvl, w: k.w + '%', wSt: 'width: ' + k.w + '%', req: k.req,
        cls: ROW + ' ' + GS + (showErr && !has ? ' bg-[#fffaf2]' : ''),
        levels: [0, 1, 2, 3, 4, 5].map((n) => ({ n, on: r === n, aria: k.name + ': mức ' + n, cls: LV + (r === n ? LV_ON : LV_OFF) + (canEdit ? ' cursor-pointer' : ' cursor-default' + (r === n ? ' opacity-85' : ' opacity-55')), pick: canEdit ? () => set({ ratings: { ...ratings, [k.id]: n } }) : noop })),
        hasCmt: !!c, cmt: c || '', canAddCmt: !c && canEdit, addCmt: () => set({ cmts: { ...cmts, [k.id]: k.sug } })
      };
    }),
    overall, ovCls: 'input' + (showErr && !overall.trim() ? ' invalid' : ''),
    setOverall: canEdit ? (e) => set({ overall: val(e) }) : noop,
    canEdit, sugOverall: () => set({ overall: OVERALL_SUG }),
    hasErr: showErr, errN: errs.length, errs,
    progress: (KNL.length - missing.length) + '/' + KNL.length + ' KNL đã tự đánh giá · tỷ trọng tính từ 13 việc trong kỳ',
    sendCls: 'btn sm primary' + (canEdit ? '' : ' ' + DIM), send: canEdit ? doSend : noop,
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
    rows: KNL.map((k) => {
      const self = ratings[k.id];
      const ok = apr[k.id] !== undefined ? apr[k.id] : self;
      const d = ok - self;
      return {
        name: k.name, lvl: k.lvl, req: k.req, self: self === undefined ? '—' : self, prev: PREV[k.id], ok,
        dec: () => set({ apr: { ...apr, [k.id]: Math.max(0, ok - 1) } }), inc: () => set({ apr: { ...apr, [k.id]: Math.min(5, ok + 1) } }),
        diff: d > 0 ? '+' + d : d < 0 ? '−' + (-d) : '', diffCls: d > 0 ? 'small text-[#0f6b4e] font-semibold' : d < 0 ? 'small text-[#a12a2a] font-semibold' : 'small',
        cmt: d !== 0 ? (d < 0 ? 'Hạ mức so với tự đánh giá' : 'Nâng mức so với tự đánh giá') : (cmts[k.id] || '—')
      };
    }),
    changed: changedN ? changedN + ' mức duyệt khác tự đánh giá' : 'Mức duyệt đang bằng tự đánh giá. Dùng − / + để sửa.',
    isRet: dec === 'return', isOk: dec === 'complete', hasDec: !!dec,
    retCls: 'btn sm' + (dec === 'return' ? ' danger' : ''), okCls: 'btn sm' + (dec === 'complete' ? ' primary' : ''),
    pickRet: () => set({ dec: 'return', apErr: false }), pickOk: () => set({ dec: 'complete', apErr: false }),
    ret, setRet: (e) => set({ ret: val(e), apErr: false }), retInputCls: 'input' + (s.apErr ? ' invalid' : ''),
    retSugs: RET_SUGS.map((t) => ({ t, pick: () => set({ ret: t, apErr: false }) })),
    err: !!s.apErr, cancel: () => set({ dec: null, ret: '', apErr: false }),
    confirm, confirmCls: dec === 'return' ? 'btn sm danger' : 'btn sm primary', confirmLabel: dec === 'return' ? 'Xác nhận trả lại' : 'Xác nhận hoàn tất'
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
    people: Object.keys(HIST).map((id) => ({ label: HIST[id].label, cls: FB + (id === person ? FB_ON : FB_OFF), pick: () => set({ person: id }) })),
    kpis: [{ l: 'Kỳ có kết quả', v: String(periods.length), s: hp.label }, { l: 'Mức trung bình gần nhất', v: avg(latest), s: periods[0].name }, { l: 'So với kỳ trước', v: (dAvg >= 0 ? '+' : '−') + f1(Math.abs(dAvg)), s: prevV ? 'trung bình 5 KNL' : 'chưa có kỳ trước' }],
    periods: periods.map((p) => ({
      name: p.name, range: p.range, cls: HCARD + (p.isNew ? ' border-[#c9d3ea] bg-[#f7f9fd]' : ' border-line bg-white'),
      bars: KNL.map((k, i) => ({ name: k.name, v: p.v[i], st: 'width: ' + (p.v[i] * 20) + '%' })),
      foot: p.isNew ? 'Mới hoàn tất hôm nay · kỳ chưa đóng' : 'Trung bình ' + avg(p.v) + ' · kỳ đã đóng'
    }))
  };
  
  /* ---- khung chung ---- */
  const vflags = { kMonths: isK && kTab === 'months', kDept: isK && kTab === 'dept', kDetail: isK && kTab === 'detail', knlPeriods: !isK && nTab === 'periods', knlSelf: !isK && nTab === 'self', knlApprove: !isK && nTab === 'approve', knlHist: !isK && nTab === 'hist' };
  const tabs = isK ? KTABS : NTABS;
  const asCv = !isK && nTab === 'self';
  return {
    nav: gvNav(isK ? 'gvk' : 'gvknl', asCv ? 'cv' : 'ld'),
    who: asCv ? WHO6.cvHa : WHO6.ld,
    head: isK
      ? { eyebrow: 'Giao việc › Điểm K tháng', title: 'Điểm K tháng', sub: 'Phòng Tổng hợp · kỳ đang thực hiện Tháng 11/2026, hạn chốt 05/12 · thưởng +18,5, phạt −4,0, ròng +14,5 · 3 hồ sơ chờ duyệt.' }
      : { eyebrow: 'Giao việc › Đánh giá KNL', title: 'Đánh giá KNL 6 tháng', sub: 'Kỳ 6 tháng cuối năm 2026 (01/07 – 31/12) ' + PST[p1.st][0].toLowerCase() + ' · thang 0 đến 5 theo từng Khung năng lực của phòng · tự đánh giá rồi Lãnh đạo phòng duyệt.' },
    secs: [['k', 'Điểm K'], ['knl', 'Đánh giá KNL 6 tháng']].map(([id, label]) => ({ label, on: id === sec, cls: id === sec ? 'on' : '', pick: () => set({ sec: id }) })),
    subtabs: tabs.map(([id, label]) => {
      const badge = id === 'approve' && pendKnl ? String(pendKnl) : id === 'months' && pendAll ? String(pendAll) + ' chờ' : '';
      return { label, on: id === tab, cls: id === tab ? 'on' : '', hasBadge: !!badge, badge, pick: () => set(isK ? { kTab: id } : { nTab: id }) };
    }),
    toast: { show: !!s.toast, text: s.toast || '', close: () => set({ toast: '' }) },
    v: vflags,
    km, kd, kp, kn, sr, ap, kh, dlg
  };
}

export default function GvEvaluation() {
  const { nav, who, head, secs, subtabs, toast, v, km, kd, kp, kn, sr, ap, kh, dlg } = useGvEvaluation();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="nav">
      <main className="content">
        <div className="page max-w-none gap-4">
          <header className="page-head">
            <div className="flex-[1_1_560px] min-w-0"><p className="eyebrow">{head.eyebrow}</p><h1>{head.title}</h1><p className="sub">{head.sub}</p></div>
            <span className="grow" />
            <div className="segmented two w-100 max-w-100" role="radiogroup" aria-label="Phân hệ đánh giá">
              {(secs || []).map((s, i_s) => (
                <button key={i_s} className={s.cls} type="button" role="radio" aria-checked={s.on} onClick={s.pick}>{s.label}</button>
              ))}
            </div>
          </header>
          <div className="tabs" role="tablist" aria-label="Màn trong phân hệ">
            {(subtabs || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
                {t.label}
                {t.hasBadge ? (
                  <>
                    {" "}
                    <span className="chip chip-info text-[11px] py-0 px-1.75">{t.badge}</span>
                  </>
                ) : null}
              </button>
            ))}
          </div>
          <div className="relative flex flex-col gap-3.5 min-h-160">
            {toast.show ? (
              <div className="callout info" role="status">
                <span className="flex-1">{toast.text}</span>
                <button className="link min-h-5 text-[12.5px]" type="button" onClick={toast.close}>Ẩn</button>
              </div>
            ) : null}
            {v.kMonths ? (
              <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
                <div className="flex flex-col gap-3.5 min-w-0">
                  <div className="grid grid-cols-3 gap-3">
                    {(km.kpis || []).map((k, i_k) => (
                      <div key={i_k} className={KPI}><small className={KPI_S}>{k.l}</small><b className={KPI_B}>{k.v}</b><small className={KPI_S}>{k.s}</small></div>
                    ))}
                  </div>
                  <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                    <div className="flex items-center gap-2 py-2.75 px-3.5 border-b border-b-line flex-wrap">
                      <span className="text-[14px] text-strong font-semibold">Tháng K của Phòng Tổng hợp</span>
                      <span className="grow" />
                      <button className="btn sm primary" type="button" onClick={km.toggleCreate}>+ Mở tháng K mới</button>
                    </div>
                    {km.showCreate ? (
                      <div className="grid grid-cols-[110px_110px_minmax(0,1fr)_auto] gap-2.5 items-end py-3 px-3.5 bg-[#f9fafb] border-b border-b-line">
                        <div className="af"><span className="af-label">Năm</span><input className="input" defaultValue="2026" readOnly aria-label="Năm" /></div>
                        <div className="af"><span className="af-label">Tháng</span><input className="input" defaultValue="12" readOnly aria-label="Tháng" /></div>
                        <div className="af">
                          <span className="af-label">Tên kỳ (tùy chọn)</span>
                          <input className="input" defaultValue="Tháng 12/2026" readOnly aria-label="Tên kỳ" />
                        </div>
                        <div className="flex gap-1.5">
                          <button className="btn sm" type="button" onClick={km.toggleCreate}>Hủy</button>
                          <button className={km.createCls} type="button" onClick={km.create}>Tạo kỳ</button>
                        </div>
                        <p className="small muted col-span-full m-0">{km.createNote}</p>
                      </div>
                    ) : null}
                    <div className={ROW_H + ' ' + GM}>
                      <span className={TH}>Tháng K</span>
                      <span className={TH}>Kỳ hạn</span>
                      <span className={TH + N}>Hồ sơ / chờ</span>
                      <span className={TH}>Trạng thái</span>
                      <span className={TH}>Lần đổi gần nhất</span>
                      <span className={TH} />
                    </div>
                    {(km.rows || []).map((m, i_m) => (
                      <div key={i_m} className={m.cls} onClick={m.pick} aria-selected={m.on}>
                        <span className={TD}><b className="text-strong">{m.name}</b></span>
                        <span className={TD}>{m.range}</span>
                        <span className={TD + N}>{m.counts}</span>
                        <span className={TD}><span className={m.chip}>{m.st}</span></span>
                        <span className={`${TD} small muted whitespace-nowrap text-ellipsis`} title={m.last}>{m.last}</span>
                        <span className={`${TD} text-right`}>
                          {m.hasAct ? (
                            <button className="btn sm" type="button" onClick={m.act}>{m.actLabel}</button>
                          ) : null}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <aside className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Chi tiết kỳ đang chọn">
                  <div className="row-between"><h3 className="m-0">{km.sel.name}</h3><span className={km.sel.chip}>{km.sel.st}</span></div>
                  <dl className="kv plain m-0">
                    {(km.sel.kv || []).map((x, i_x) => (
                      <div key={i_x}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                    ))}
                  </dl>
                  <div>
                    <h4 className="mt-0 mb-1.5 mx-0 text-[13px] text-strong font-semibold">Điều kiện để đóng kỳ</h4>
                    <ul className={CHECKS}>
                      {(km.sel.checks || []).map((c, i_c) => (
                        <li key={i_c} className={CHECK_LI[c.cls]}><span className={CHECK_MARK[c.cls]}>{c.mark}</span><span>{c.t}</span></li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mt-0 mb-1.5 mx-0 text-[13px] text-strong font-semibold">Lịch sử kỳ</h4>
                    <ul className={TL}>
                      {(km.sel.hist || []).map((h, i_h) => (
                        <li key={i_h} className={TL_LI}>
                          <span className={h.dot} />
                          <b>{h.a}</b>
                          {" · "}{h.at} · {h.who}
                          {h.hasWhy ? (
                            <>
                              <br />
                              <span className="muted">Lý do: {h.why}</span>
                            </>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {km.sel.hasPend ? (
                    <a className="btn sm" href="#/GvReportK">Mở Duyệt K · {km.sel.pend} hồ sơ chờ</a>
                  ) : null}
                </aside>
              </div>
            ) : null}
            {v.kDept ? (
              <>
                <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                  <div className="flex items-center gap-2 py-2.75 px-3.5 border-b border-b-line flex-wrap">
                    <span className="text-[14px] text-strong font-semibold">Điểm K phòng · Tháng 11/2026</span>
                    <span className="chip chip-info">Đang thực hiện</span>
                    <span className="small muted">{kd.sub}</span>
                    <span className="grow" />
                    <a className="btn sm" href="#/GvReportK">+ Lập hồ sơ K phòng</a>
                    <button className="btn sm" type="button" onClick={kd.exp}>{kd.expLabel}</button>
                  </div>
                  <div className="flex gap-1.5 items-center flex-wrap py-2.25 px-3.5 border-b border-b-line">
                    <span className="small muted">Người lập:</span>
                    {(kd.authors || []).map((a, i_a) => (
                      <button key={i_a} className={a.cls} type="button" onClick={a.pick}>{a.label} <span className="muted">{a.n}</span></button>
                    ))}
                  </div>
                  <div className={`${ROW_H} grid-cols-[76px_176px_146px_minmax(0,1fr)_60px_60px_72px_108px_118px]`}>
                    <span className={TH}>Hồ sơ</span>
                    <span className={TH}>Tiêu chí</span>
                    <span className={TH}>Công việc</span>
                    <span className={TH}>Diễn giải</span>
                    <span className={TH + N}>Đề xuất</span>
                    <span className={TH + N}>Điểm HĐ</span>
                    <span className={TH + N}>Công ty duyệt</span>
                    <span className={TH}>Người lập</span>
                    <span className={TH}>Trạng thái</span>
                  </div>
                  {(kd.rows || []).map((r, i_r) => (
                    <div key={i_r} className={`${ROW}${ROW_CLICK} grid-cols-[76px_176px_146px_minmax(0,1fr)_60px_60px_72px_108px_118px]`} onClick={r.open} title={`Mở chi tiết hồ sơ ${r.id}`}>
                      <span className={`${TD} mono text-[12px]`}>{r.id}</span>
                      <span className={`${TD} whitespace-normal leading-[1.45]`}>
                        <b className="mono text-[11.5px]">{r.code}</b>
                        {" "}{r.crit}
                        <br />
                        <span className="small muted">{r.critMeta}</span>
                      </span>
                      <span className={`${TD} small whitespace-normal leading-[1.45]`}>{r.task}</span>
                      <span className={`${TD} small whitespace-normal leading-[1.45]`}>{r.why}</span>
                      <span className={TD + N}>{r.prop}</span>
                      <span className={TD + N}>{r.hd}</span>
                      <span className={TD + N}>{r.cty}</span>
                      <span className={TD}>{r.by}</span>
                      <span className={TD}><span className={r.chip}>{r.st}</span></span>
                    </div>
                  ))}
                  <div className={`${ROW_F} grid-cols-[76px_176px_146px_minmax(0,1fr)_60px_60px_72px_108px_118px]`}>
                    <span className={TF} />
                    <span className={TF}>{kd.footN}</span>
                    <span className={TF} />
                    <span className={TF} />
                    <span className={TF + N}><b>{kd.sumProp}</b></span>
                    <span className={TF + N}><b>{kd.sumHd}</b></span>
                    <span className={TF + N}><b>{kd.sumCty}</b></span>
                    <span className={TF} />
                    <span className={TF} />
                  </div>
                </div>
                <div className="card flex flex-col gap-3 py-4 px-4.5">
                  <h4 className="m-0 text-[13px] text-strong font-semibold">Điểm đã dùng theo tiêu chí và công việc</h4>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                    {(kd.caps || []).map((c, i_c) => (
                      <div key={i_c} className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1.5 text-[12.5px]">
                        <div className="row-between"><b className="text-strong">{c.title}</b><span className={c.chip}>{c.sum}</span></div>
                        <div className="flex h-5.5 rounded-[7px] bg-[#eef0f3] overflow-hidden">
                          {(c.parts || []).map((p, i_p) => (
                            <span key={i_p} className={p.cls} title={p.t} style={css(p.st)}>{p.t}</span>
                          ))}
                        </div>
                        <small className="muted">{c.note}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : null}
            {v.kDetail ? (
              <div className="grid grid-cols-[320px_minmax(0,1fr)] gap-4 items-start">
                <aside className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Hồ sơ K trong tháng">
                  <span className="text-[14px] text-strong font-semibold">Hồ sơ K · Tháng 11/2026</span>
                  <ul className="mlist m-0">
                    {(kp.list || []).map((p, i_p) => (
                      <li key={i_p}>
                        <button className={`${p.cls} py-2.25 px-2.5`} type="button" onClick={p.pick}>
                          <span className="ml-body"><b>{p.id} · {p.who}</b><small>{p.kind} · {p.sum}</small></span>
                          <span className={p.chip}>{p.st}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </aside>
                <div className="card flex flex-col gap-3 py-4 px-4.5">
                  <div className="flex gap-2 items-center flex-wrap">
                    <div><span className="chip chip-plain">{kp.kind}</span><h2 className="mt-1.5 mb-0 mx-0 text-[20px] text-strong">{kp.title}</h2></div>
                    <span className="grow" />
                    {kp.canEdit ? (
                      <button className="btn sm" type="button" title="Sửa được khi hồ sơ ở trạng thái Nháp, Đã trả lại hoặc Chờ duyệt">Sửa hồ sơ</button>
                    ) : null}
                    <button className="btn sm" type="button" onClick={kp.exp}>{kp.expLabel}</button>
                    <span className={kp.chip}>{kp.st}</span>
                  </div>
                  <dl className="kv m-0">
                    {(kp.kv || []).map((x, i_x) => (
                      <div key={i_x}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                    ))}
                  </dl>
                  <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                    <div className={`${ROW_H} grid-cols-[32px_200px_52px_150px_minmax(0,1fr)_66px_66px]`}>
                      <span className={TH}>#</span>
                      <span className={TH}>Tiêu chí</span>
                      <span className={TH + N}>Tối đa</span>
                      <span className={TH}>Công việc</span>
                      <span className={TH}>Lý do</span>
                      <span className={TH + N}>Đề xuất</span>
                      <span className={TH + N}>Đã duyệt</span>
                    </div>
                    {(kp.items || []).map((i, i_i) => (
                      <div key={i_i} className={`${ROW} grid-cols-[32px_200px_52px_150px_minmax(0,1fr)_66px_66px]`}>
                        <span className={`${TD} muted`}>{i.n}</span>
                        <span className={`${TD} whitespace-normal leading-[1.45]`}>
                          <b className="mono text-[11.5px]">{i.code}</b>
                          {" "}{i.crit}
                          <br />
                          <span className={`${i.typeChip} text-[11px]`}>{i.type}</span>
                        </span>
                        <span className={TD + N}>{i.max}</span>
                        <span className={`${TD} small whitespace-normal leading-[1.45]`}>{i.task}</span>
                        <span className={`${TD} small whitespace-normal leading-[1.45]`}>{i.why}</span>
                        <span className={TD + N}>{i.prop}</span>
                        <span className={TD + N}><b>{i.ok}</b></span>
                      </div>
                    ))}
                    <div className={`${ROW_F} grid-cols-[32px_200px_52px_150px_minmax(0,1fr)_66px_66px]`}>
                      <span className={TF} />
                      <span className={TF}>Tổng (thưởng trừ phạt)</span>
                      <span className={TF} />
                      <span className={TF} />
                      <span className={TF} />
                      <span className={TF + N}><b>{kp.sumProp}</b></span>
                      <span className={TF + N}><b>{kp.sumOk}</b></span>
                    </div>
                  </div>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                    <div>
                      <h4 className="mt-0 mb-1.5 mx-0 text-[13px] text-strong font-semibold">Lịch sử hồ sơ</h4>
                      <ul className={TL}>
                        {(kp.hist || []).map((h, i_h) => (
                          <li key={i_h} className={TL_LI}>
                            <span className={h.dot} />
                            <b>{h.a}</b>
                            {" · "}{h.at} · {h.who}
                            {h.hasWhy ? (
                              <>
                                <br />
                                <span className="muted">{h.why}</span>
                              </>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="mt-0 mb-1.5 mx-0 text-[13px] text-strong font-semibold">Kiểm tra khi gửi</h4>
                      <ul className={CHECKS}>
                        {(kp.rules || []).map((c, i_c) => (
                          <li key={i_c} className={CHECK_LI[c.cls]}><span className={CHECK_MARK[c.cls]}>{c.mark}</span><span>{c.t}</span></li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
            {v.knlPeriods ? (
              <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
                <div className="flex flex-col gap-3.5 min-w-0">
                  <div className="grid grid-cols-3 gap-3">
                    {(kn.kpis || []).map((k, i_k) => (
                      <div key={i_k} className={KPI}><small className={KPI_S}>{k.l}</small><b className={KPI_B}>{k.v}</b><small className={KPI_S}>{k.s}</small></div>
                    ))}
                  </div>
                  <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                    <div className="flex items-center gap-2 py-2.75 px-3.5 border-b border-b-line flex-wrap">
                      <span className="text-[14px] text-strong font-semibold">Kỳ đánh giá KNL của Phòng Tổng hợp</span>
                      <span className="grow" />
                      <button className={'btn sm primary ' + DIM} type="button" title="Phòng đang có kỳ đánh giá mở. Đóng kỳ hiện tại trước khi mở kỳ mới.">
                        + Mở kỳ đánh giá mới
                      </button>
                    </div>
                    <div className={ROW_H + ' ' + GP}>
                      <span className={TH}>#</span>
                      <span className={TH}>Kỳ đánh giá</span>
                      <span className={TH}>Thời hạn</span>
                      <span className={TH + N}>Phiếu / Đã nộp / Hoàn tất</span>
                      <span className={TH}>Trạng thái</span>
                      <span className={TH} />
                    </div>
                    {(kn.rows || []).map((p, i_p) => (
                      <div key={i_p} className={p.cls} onClick={p.pick} aria-selected={p.on}>
                        <span className={`${TD} muted`}>{p.n}</span>
                        <span className={TD}><b className="text-strong">{p.name}</b></span>
                        <span className={TD}>{p.range}</span>
                        <span className={TD + N}>{p.counts}</span>
                        <span className={TD}><span className={p.chip}>{p.st}</span></span>
                        <span className={`${TD} text-right`}><button className="btn sm" type="button" onClick={p.act}>{p.actLabel}</button></span>
                      </div>
                    ))}
                  </div>
                </div>
                <aside className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Chi tiết kỳ đánh giá">
                  <div className="row-between"><h3 className="m-0 text-[16px]">{kn.sel.name}</h3><span className={kn.sel.chip}>{kn.sel.st}</span></div>
                  <dl className="kv plain m-0">
                    {(kn.sel.kv || []).map((x, i_x) => (
                      <div key={i_x}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                    ))}
                  </dl>
                  <div>
                    <h4 className="mt-0 mb-1.5 mx-0 text-[13px] text-strong font-semibold">Lịch sử kỳ</h4>
                    <ul className={TL}>
                      {(kn.sel.hist || []).map((h, i_h) => (
                        <li key={i_h} className={TL_LI}>
                          <span className={h.dot} />
                          <b>{h.a}</b>
                          {" · "}{h.at} · {h.who}
                          {h.hasWhy ? (
                            <>
                              <br />
                              <span className="muted">Lý do: {h.why}</span>
                            </>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="small muted m-0">Chỉ Lãnh đạo phòng được mở, đóng và mở lại kỳ.</p>
                </aside>
              </div>
            ) : null}
            {v.knlSelf ? (
              <div className="card flex flex-col gap-3 py-4 px-4.5">
                <div className="flex gap-2 items-center flex-wrap">
                  <div>
                    <h3 className="m-0">Phiếu tự đánh giá KNL</h3>
                    <p className="small muted mt-0.5 mb-0 mx-0">Tự đánh giá mức năng lực theo từng KNL được giao trong kỳ, thang 0 đến 5.</p>
                  </div>
                  <span className="grow" />
                  <span className={sr.chip}>{sr.st}</span>
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                  <div className="af">
                    <span className="af-label">Kỳ đánh giá</span>
                    <input className="input" defaultValue="Đánh giá KNL 6 tháng cuối năm 2026 (01/07 – 31/12/2026)" readOnly aria-label="Kỳ đánh giá" />
                  </div>
                  <div className="af">
                    <span className="af-label">Người được đánh giá</span>
                    <input className="input" defaultValue="Phạm Thu Hà · Chuyên viên · Phòng Tổng hợp" readOnly aria-label="Người được đánh giá" />
                  </div>
                </div>
                {sr.returned ? (
                  <div className="callout warn"><span><b>Lãnh đạo đã trả lại phiếu:</b> {sr.retReason}. Sửa rồi gửi lại.</span></div>
                ) : null}
                {sr.locked ? (
                  <div className="callout info"><span>{sr.lockText}</span></div>
                ) : null}
                <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                  <div className={ROW_H + ' ' + GS}>
                    <span className={TH}>Khung năng lực</span>
                    <span className={TH}>Mức KNL</span>
                    <span className={TH}>Tỷ trọng trong kỳ</span>
                    <span className={TH + N}>Yêu cầu</span>
                    <span className={TH}>Tự đánh giá</span>
                    <span className={TH}>Nhận xét</span>
                  </div>
                  {(sr.rows || []).map((r, i_r) => (
                    <div key={i_r} className={r.cls}>
                      <span className={TD}><b className="text-strong">{r.name}</b><br /><span className="small muted mono">{r.code}</span></span>
                      <span className={TD}><span className="chip chip-plain">{r.lvl}</span></span>
                      <span className={`${TD} flex gap-2 items-center`}><span className={BAR}><span className={BAR_I} style={css(r.wSt)} /></span><span className="small">{r.w}</span></span>
                      <span className={TD + N}>{r.req}</span>
                      <span className={`${TD} flex gap-1`}>
                        {(r.levels || []).map((l, i_l) => (
                          <button key={i_l} className={l.cls} type="button" onClick={l.pick} aria-pressed={l.on} aria-label={l.aria}>{l.n}</button>
                        ))}
                      </span>
                      <span className={`${TD} small whitespace-normal leading-[1.45]`}>
                        {r.hasCmt ? (
                          <>
                            {r.cmt}
                          </>
                        ) : null}
                        {r.canAddCmt ? (
                          <button className={SUG} type="button" onClick={r.addCmt}>+ Chèn nhận xét gợi ý</button>
                        ) : null}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="af">
                  <span className="af-label">Nhận xét chung <span className="text-[#a12a2a]">*</span></span>
                  <input className={sr.ovCls} value={sr.overall} onChange={sr.setOverall} placeholder="Tự nhận xét chung về 6 tháng" aria-label="Nhận xét chung" />
                  {sr.canEdit ? (
                    <div className="flex gap-1.5 flex-wrap items-center">
                      <span className="small muted">Chèn nhanh:</span>
                      <button className={SUG} type="button" onClick={sr.sugOverall}>Hoàn thành tốt nhiệm vụ 6 tháng cuối năm…</button>
                    </div>
                  ) : null}
                </div>
                {sr.hasErr ? (
                  <div className="border border-[#f3c7c7] bg-[#fff5f5] text-[#a12a2a] rounded-[10px] py-2 px-3 text-[12.5px] flex gap-2.5 flex-wrap">
                    <b>Còn {sr.errN} mục chưa hợp lệ:</b>
                    {(sr.errs || []).map((e, i_e) => (
                      <span key={i_e}>{e}</span>
                    ))}
                  </div>
                ) : null}
                <div className="actions-bar">
                  <span className="small muted mr-auto">{sr.progress}</span>
                  <button className="btn sm" type="button">Lưu nháp</button>
                  <button className={sr.sendCls} type="button" onClick={sr.send}>{sr.sendLabel}</button>
                </div>
              </div>
            ) : null}
            {v.knlApprove ? (
              <div className="grid grid-cols-[320px_minmax(0,1fr)] gap-4 items-start">
                <aside className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Danh sách phiếu">
                  <div className="row-between"><span className="text-[14px] text-strong font-semibold">Phiếu chờ duyệt</span><span className="chip chip-plain">{ap.n}</span></div>
                  {ap.has ? (
                    <ul className="mlist m-0">
                      <li>
                        <button className="on py-2.25 px-2.5" type="button">
                          <span className="ml-body"><b>Phạm Thu Hà</b><small>5 KNL · gửi {ap.sentAt}</small></span>
                          <span className="chip chip-info">Chờ duyệt</span>
                        </button>
                      </li>
                    </ul>
                  ) : null}
                  {ap.none ? (
                    <p className="small muted m-0">Không có phiếu nào chờ duyệt.</p>
                  ) : null}
                  <h4 className="mt-1 mb-0 mx-0 text-[13px] text-strong font-semibold">Đã xử lý</h4>
                  <ul className={TL}>
                    {(ap.done || []).map((d, i_d) => (
                      <li key={i_d} className={TL_LI}><span className={d.dot} /><b>{d.who}</b> · {d.what}<br /><span className="muted">{d.at}</span></li>
                    ))}
                  </ul>
                </aside>
                <div className="card flex flex-col gap-3 py-4 px-4.5">
                  {ap.none ? (
                    <div className="flex flex-col items-center text-center gap-2.5 py-9 px-5">
                      <span className="w-12 h-12 rounded-[14px] bg-[#f2f5fc] text-primary inline-flex items-center justify-center">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 13h4l2 3h4l2-3h4M4 13l2-8h12l2 8v6H4z" />
                        </svg>
                      </span>
                      {" "}
                      <b className="text-[15px] text-strong">Chưa có phiếu KNL nào chờ duyệt</b>
                      <p className="small muted m-0 max-w-115">Phiếu xuất hiện ở đây khi chuyên viên trong phòng gửi phiếu tự đánh giá.</p>
                      <div className="actions-bar justify-center"><button className="btn sm" type="button" onClick={ap.goSelf}>Mở phiếu tự đánh giá</button></div>
                    </div>
                  ) : null}
                  {ap.has ? (
                    <>
                      <div className="flex gap-2 items-center flex-wrap">
                        <div>
                          <h3 className="m-0">Phạm Thu Hà</h3>
                          <p className="small muted mt-0.5 mb-0 mx-0">Gửi {ap.sentAt} · Đánh giá KNL 6 tháng cuối năm 2026</p>
                        </div>
                        <span className="grow" />
                        <span className="chip chip-info">Chờ duyệt</span>
                      </div>
                      <p className="small m-0"><b>Tự nhận xét:</b> {ap.overall}</p>
                      <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                        <div className={`${ROW_H} grid-cols-[minmax(0,1.15fr)_58px_64px_76px_68px_150px_minmax(0,1.25fr)]`}>
                          <span className={TH}>Khung năng lực</span>
                          <span className={TH}>Mức</span>
                          <span className={TH + N}>Yêu cầu</span>
                          <span className={TH + N}>Tự đánh giá</span>
                          <span className={TH + N}>Kỳ trước</span>
                          <span className={TH}>Mức duyệt</span>
                          <span className={TH}>Nhận xét của lãnh đạo</span>
                        </div>
                        {(ap.rows || []).map((r, i_r) => (
                          <div key={i_r} className={`${ROW} grid-cols-[minmax(0,1.15fr)_58px_64px_76px_68px_150px_minmax(0,1.25fr)]`}>
                            <span className={TD}><b className="text-strong">{r.name}</b></span>
                            <span className={TD}><span className="chip chip-plain">{r.lvl}</span></span>
                            <span className={TD + N}>{r.req}</span>
                            <span className={TD + N}>{r.self}</span>
                            <span className={TD + N}>{r.prev}</span>
                            <span className={`${TD} inline-flex gap-1.5 items-center`}>
                              <button className={LV + LV_OFF + ' cursor-pointer'} type="button" onClick={r.dec} aria-label="Giảm mức">−</button>
                              <b className="min-w-4.5 text-center text-[14px] text-strong">{r.ok}</b>
                              <button className={LV + LV_OFF + ' cursor-pointer'} type="button" onClick={r.inc} aria-label="Tăng mức">+</button>
                              <span className={r.diffCls}>{r.diff}</span>
                            </span>
                            <span className={`${TD} small muted whitespace-normal leading-[1.45]`}>{r.cmt}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col gap-2.5 border-t border-t-line pt-3">
                        <div className="row-between">
                          <span className="small muted">{ap.changed}</span>
                          <span className="flex gap-2">
                            <button className={ap.retCls} type="button" onClick={ap.pickRet}>Trả lại</button>
                            <button className={ap.okCls} type="button" onClick={ap.pickOk}>Hoàn tất</button>
                          </span>
                        </div>
                        {ap.isRet ? (
                          <div className="af">
                            <span className="af-label">Lý do trả lại <span className="text-[#a12a2a]">*</span></span>
                            <input className={ap.retInputCls} value={ap.ret} onChange={ap.setRet} placeholder="Người gửi thấy lý do này trên phiếu của mình" aria-label="Lý do trả lại" />
                            <div className="flex gap-1.5 flex-wrap items-center">
                              <span className="small muted">Chèn nhanh:</span>
                              {(ap.retSugs || []).map((s, i_s) => (
                                <button key={i_s} className={SUG} type="button" onClick={s.pick}>{s.t}</button>
                              ))}
                            </div>
                            {ap.err ? (
                              <span className="af-err">Nhập lý do trả lại trước khi xác nhận.</span>
                            ) : null}
                          </div>
                        ) : null}
                        {ap.isOk ? (
                          <p className="small m-0">Mức duyệt sẽ được ghi vào Lịch sử KNL. Người gửi thấy các mức đã được sửa so với tự đánh giá.</p>
                        ) : null}
                        {ap.hasDec ? (
                          <div className="actions-bar">
                            <button className="btn sm" type="button" onClick={ap.cancel}>Hủy</button>
                            <button className={ap.confirmCls} type="button" onClick={ap.confirm}>{ap.confirmLabel}</button>
                          </div>
                        ) : null}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            ) : null}
            {v.knlHist ? (
              <>
                <div className="p-0 border-0 flex gap-1.5 items-center flex-wrap border-b-line">
                  <span className="small muted">Người:</span>
                  {(kh.people || []).map((p, i_p) => (
                    <button key={i_p} className={p.cls} type="button" onClick={p.pick}>{p.label}</button>
                  ))}
                  <span className="grow" />
                  <button className="btn sm" type="button">Xuất Excel</button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {(kh.kpis || []).map((k, i_k) => (
                    <div key={i_k} className={KPI}><small className={KPI_S}>{k.l}</small><b className={KPI_B}>{k.v}</b><small className={KPI_S}>{k.s}</small></div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-3.5">
                  {(kh.periods || []).map((p, i_p) => (
                    <div key={i_p} className={p.cls}>
                      <div className="row-between"><b className="text-strong text-[13.5px]">{p.name}</b><small className="muted">{p.range}</small></div>
                      {(p.bars || []).map((b, i_b) => (
                        <div key={i_b} className={HB}>
                          <span className="overflow-hidden whitespace-nowrap text-ellipsis" title={b.name}>{b.name}</span>
                          <span className={BAR}><span className={BAR_I} style={css(b.st)} /></span>
                          <b>{b.v}</b>
                        </div>
                      ))}
                      <small className="muted">{p.foot}</small>
                    </div>
                  ))}
                </div>
              </>
            ) : null}
            {dlg.open ? (
              <div className="absolute -inset-2 z-[9] bg-[rgb(20_24_32_/_.26)] rounded-2xl flex justify-center items-start py-11.5 px-5">
                <div className="w-135 max-w-full bg-white rounded-2xl [box-shadow:0_24px_60px_rgb(16_24_40_/_.25)] py-4.5 px-5 flex flex-col gap-3" role="dialog" aria-label={dlg.title}>
                  <div className="row-between">
                    <h3 className="m-0">{dlg.title}</h3>
                    <button className="icon-btn w-7 h-7" type="button" aria-label="Đóng hộp thoại" onClick={dlg.close}>✕</button>
                  </div>
                  <p className="small m-0">{dlg.desc}</p>
                  <ul className={CHECKS}>
                    {(dlg.checks || []).map((c, i_c) => (
                      <li key={i_c} className={CHECK_LI[c.cls]}><span className={CHECK_MARK[c.cls]}>{c.mark}</span><span>{c.t}</span></li>
                    ))}
                  </ul>
                  <div className="af">
                    <span className="af-label">Lý do <span className="text-[#a12a2a]">*</span></span>
                    {" "}
                    <input className={dlg.inputCls} value={dlg.reason} onChange={dlg.setReason} placeholder="Nhập lý do, ghi vào Lịch sử kỳ" aria-label="Lý do" />
                    <div className="flex gap-1.5 flex-wrap items-center">
                      <span className="small muted">Chèn nhanh:</span>
                      {(dlg.sugs || []).map((s, i_s) => (
                        <button key={i_s} className={SUG} type="button" onClick={s.pick}>{s.t}</button>
                      ))}
                      <button className={SUG} type="button" onClick={dlg.clear}>Xóa lý do</button>
                    </div>
                    {dlg.err ? (
                      <span className="af-err">{dlg.errText}</span>
                    ) : null}
                  </div>
                  <div className="actions-bar">
                    <button className="btn sm" type="button" onClick={dlg.close}>Hủy</button>
                    <button className={dlg.okCls} type="button" onClick={dlg.ok}>{dlg.okLabel}</button>
                  </div>
                </div>
              </div>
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
