import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, HelpTip, EmptyState, Icon, IC } from "../shared/ui.jsx";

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
const INI = { 'Nguyễn Văn An': 'NA', 'Vũ Thị Lan': 'VL', 'Phạm Thu Hà': 'PH', 'Đỗ Văn Long': 'ĐL', 'Lê Minh Tâm': 'LT' };
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Khung, hàng đầu khung, tiêu đề khung, chân khung.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PH_ROW = 'flex items-center gap-2 px-4 py-3 border-b border-line flex-wrap min-h-13';
const HD = 'm-0 text-sm font-semibold text-strong';
const FOOT = 'flex justify-between items-center gap-2.5 px-4 py-2 border-t border-line text-xs text-muted';
// Nhóm nút chọn rộng theo chữ.
const SEG_FIT = 'segmented [grid-auto-columns:max-content]';
// Hàng bảng bấm được: tên là nút, hàng đang chọn có nền và vạch trái.
const ROW_BTN = 'p-0 border-0 bg-transparent text-left cursor-pointer text-sm font-medium text-strong hover:text-primary';
const trCls = (on) => 'clickable' + (on ? ' [&>td]:bg-primary-50' : '');
const tdOn = (on) => (on ? 'shadow-[inset_2px_0_0_var(--primary)]' : '');
// Số căn phải.
const NUM = 'text-right tabular-nums';
// Người: ảnh đại diện và tên (cắt bớt khi hẹp).
const WHO = 'flex items-center gap-2 min-w-0';
const WHO_N = 'truncate';
const AV = 'w-6 h-6 rounded-full bg-sunken text-subtle text-xs font-semibold inline-flex items-center justify-center flex-none';
// Mã, tên skill dạng chữ đơn cách.
const TAG = 'font-mono text-xs text-subtle bg-sunken rounded-md py-px px-1.5 whitespace-nowrap';
// Dải chỉ số: một khung, các ô ngăn bằng vạch.
const KPIS = 'grid border border-line rounded-lg bg-white divide-x divide-line';
const KPI = 'flex flex-col gap-0.5 p-3 min-w-0';
const KPI_L = 'text-xs text-muted truncate';
const KPI_V = 'text-xl font-semibold text-strong tabular-nums';
const KPI_S = 'text-xs text-subtle';
// Biểu đồ cột: vùng vẽ (vạch lưới đặt riêng), cột, số ở đỉnh, thanh, trục ngang và nhãn.
const PLOT = 'relative flex items-end gap-0.5 border-b border-line-strong';
const GRID_L = 'absolute inset-x-0 border-t border-line pointer-events-none';
const COL = 'group relative flex-1 h-full flex flex-col justify-end items-center min-w-0';
const COL_N = 'text-xs text-strong font-semibold leading-none mb-0.75 tabular-nums whitespace-nowrap';
const BAR = 'w-full max-w-6 min-h-0.5 rounded-t-sm group-hover:brightness-85';
const XAX = 'flex gap-0.5 ml-9 text-xs text-muted';
const XAX_I = 'flex-1 min-w-0 flex justify-center first:justify-start last:justify-end whitespace-nowrap overflow-visible';
// Chú giải và ô màu.
const LEG = 'flex flex-wrap text-xs text-subtle';
const LEG_I = 'inline-block w-2.5 h-2.5 rounded-sm mr-1.25 align-[-1px]';
// Thanh xếp chồng (cao đặt riêng).
const STACK = 'flex gap-0.5 rounded-md overflow-hidden';
// Thang màu ô bản đồ nhiệt theo mức 0–4 (thang xanh của dữ liệu, như 6f).
const HM_BG = ['bg-sunken', 'bg-primary-200', 'bg-[#7d97cf]', 'bg-[#4a6fc0]', 'bg-primary'];
// Dòng nhãn (xám) và giá trị.
const LN = 'grid grid-cols-[150px_minmax(0,1fr)] gap-2 text-sm items-baseline';
// Nút chọn dạng viên; CC_ON là đang chọn.
const CC = 'chip border cursor-pointer ';
const CC_OFF = 'bg-white border-line text-subtle hover:border-line-strong hover:text-strong';
const CC_ON = 'chip-info border-primary-200';
const seg = (opts, cur, pick) => opts.map(([id, label]) => ({ id, label, on: cur === id, cls: cur === id ? 'on' : '', pick: () => pick(id) }));
const nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
let seed = 20261204;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const fmt = (d) => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const sum = (a) => a.reduce((x, y) => x + y, 0);
const CAL = [];
for (let i = 90; i >= 0; i--) { const d = new Date(2026, 11, 4 - i); const wd = d.getDay(); CAL.push({ lab: fmt(d), mon: d.getMonth() + 1, wd, we: wd === 0 || wd === 6 }); }
const C30 = CAL.slice(-30);
/* Lần chạm hạn mức trong 30 ngày: ngày, người, giờ */
const HITS = [['13/11', 'tam', 10], ['18/11', 'ha', 15], ['24/11', 'an', 9], ['30/11', 'long', 10], ['02/12', 'ha', 10], ['02/12', 'long', 10], ['03/12', 'ha', 9]];
/* Số phiên tối thiểu theo ngày (khớp danh sách phiên gần đây) */
const FIX = { an: { '01/12': 1, '02/12': 1, '03/12': 2 }, ha: { '01/12': 1, '02/12': 2, '03/12': 1 } };
/* Thành viên cổng AI thuộc Phòng Tổng hợp */
const MEM = [
  { id: 'an', name: 'Nguyễn Văn An', grp: 'Phòng Tổng hợp', s: 22, acc: '71%', loc: '0', cost: '18 USD', sk: 4, today: 1 },
  { id: 'lan', name: 'Vũ Thị Lan', grp: 'Phòng Tổng hợp', s: 0, acc: '–', loc: '0', cost: '0 USD', sk: 0, today: 0 },
  { id: 'ha', name: 'Phạm Thu Hà', grp: 'Phòng Tổng hợp', s: 61, acc: '78%', loc: '1.240', cost: '54 USD', sk: 7, today: 1 },
  { id: 'long', name: 'Đỗ Văn Long', grp: 'Phòng Tổng hợp', s: 34, acc: '69%', loc: '310', cost: '29 USD', sk: 5, today: 0 },
  { id: 'tam', name: 'Lê Minh Tâm', grp: 'Phòng Tổng hợp', s: 12, acc: '64%', loc: '0', cost: '9 USD', sk: 3, today: 0 }
];
MEM.forEach((m) => {
  const w = C30.map((d, i) => (i === 29 ? 0 : d.we ? (rnd() < 0.12 ? 0.4 : 0) : 0.4 + rnd() * 1.2));
  const target = m.s - m.today;
  const tw = sum(w);
  const per = w.map((x) => (tw ? Math.floor(x * target / tw) : 0));
  const fr = w.map((x, i) => [tw ? x * target / tw - per[i] : 0, i]).sort((a, b) => b[0] - a[0]);
  const rest = target - sum(per);
  for (let k = 0; k < rest; k++) per[fr[k][1]] += 1;
  per[29] = m.today;
  Object.keys(FIX[m.id] || {}).forEach((lab) => { const i = C30.findIndex((d) => d.lab === lab); while (per[i] < FIX[m.id][lab]) { let j = -1; per.forEach((v, k) => { if (k !== 29 && !(C30[k].lab in FIX[m.id]) && (j < 0 || v > per[j])) j = k; }); per[j] -= 1; per[i] += 1; } });
  m.limDays = C30.map((d) => HITS.some(([lab, id]) => lab === d.lab && id === m.id));
  m.limDays.forEach((h, i) => { if (h && per[i] === 0) { const j = per.indexOf(Math.max(...per)); per[j] -= 1; per[i] = 1; } });
  m.series = per;
  const sm = per.map((_, i) => { const x = per.slice(Math.max(0, i - 4), i + 1); return sum(x) / x.length; });
  const mx = Math.max(0.5, ...sm);
  m.pts = sm.map((v, i) => (i * 100 / 29).toFixed(1) + ',' + (22 - v * 20 / mx).toFixed(1)).join(' ');
});
const DAYS = CAL.map((d, i) => {
  const j = i - (CAL.length - 30);
  if (j >= 0) { const hits = HITS.filter((h) => h[0] === d.lab).length; return { lab: d.lab, mon: d.mon, wd: d.wd, n: sum(MEM.map((m) => m.series[j])), hits, lim: hits > 0 }; }
  const trend = 0.8 + 0.2 * (i / 60);
  const hits = !d.we && rnd() < 0.08 ? 1 : 0;
  return { lab: d.lab, mon: d.mon, wd: d.wd, n: d.we ? (rnd() < 0.2 ? 1 : 0) : Math.round((3 + rnd() * 4) * trend), hits, lim: hits > 0 };
});
const barsOf = (items, xlab) => {
  const max = Math.max(...items.map((x) => x.n));
  const top = Math.max(10, Math.ceil(max / 10) * 10);
  const peak = items.findIndex((x) => x.n === max);
  return { max: String(top), mid: String(top / 2), items: items.map((x, i) => ({ h: Math.max(1.5, Math.round(x.n * 88 / top)), cls: BAR + (x.lim ? ' bg-warning-solid' : ' bg-primary'), lab: i === peak && max > 0 ? String(x.n) : '', tip: x.tip, x: xlab(x, i, items.length) })) };
};
const MODELS = [['Claude Opus', 0.38, '#257de0'], ['Claude Sonnet', 0.55, '#f47230'], ['Claude Haiku', 0.07, '#00b894']];
const TOK_TOTAL = { 7: 4.1, 30: 17.6, 90: 49.2 };
const SK_USED = { 7: 5, 30: 8, 90: 10 };
const SCR = {
  'cc:tq': { title: 'CPCIT Claude · Tổng quan', sub: 'Mức dùng Claude Code của Phòng Tổng hợp: người dùng, số phiên, chi phí ước tính, token theo model, tỷ lệ dùng skill.' },
  'cc:mem': { title: 'CPCIT Claude · Thành viên', sub: 'Mỗi thành viên: số phiên, tỷ lệ chấp nhận, dòng mã, chi phí, skill, nhịp 30 ngày; bấm để xem số phiên theo ngày và các phiên gần đây.' },
  'cc:ses': { title: 'CPCIT Claude · Chi tiết phiên', sub: 'Số liệu của một phiên: model, thời lượng, lượt hỏi, gọi công cụ, token, chi phí, chạm hạn mức, dòng thời gian.' },
  'cc:rep': { title: 'CPCIT Claude · Báo cáo', sub: 'Giờ hay chạm giới hạn và tổng hợp theo tháng của phòng. Chỉ Lãnh đạo phòng và quản trị cổng AI xem được.' },
  'cc:skill': { title: 'CPCIT Claude · Thư viện skill', sub: 'Cây skill, dùng được trên web, nhạy cảm, mức dùng 30 ngày, skill chờ xuất bản và skill lạ.' },
  'cc:cvai': { title: 'CPCIT Claude · Công việc AI', sub: 'Công việc khai trên cổng AI, kèm skill và ID công việc Giao việc nếu có.' },
  'cc:dev': { title: 'CPCIT Claude · Thiết bị và bối cảnh', sub: 'Thiết bị đã cấp token của tôi và bối cảnh tác nhân nhận khi gõ /cpcit-task.' },
  'cc:adm': { title: 'CPCIT Claude · Quản trị cổng AI', sub: 'Người dùng cổng, token toàn cổng, nhập CSV, nhật ký, cấu hình. Các thao tác thay đổi thực hiện trên cổng AI.' },
  'hub:dash': { title: 'AI hub · Dashboard quản trị', sub: 'Chi phí, lượt dùng skill, số skill trong kho, mức tham gia, skill dùng nhiều và được đánh giá tốt.' },
  'hub:sk': { title: 'AI hub · Kho skill', sub: 'Skill theo công việc hoặc tất cả skill, kèm mức an toàn thông tin.' },
  'hub:dm': { title: 'AI hub · Danh mục công việc', sub: 'Danh mục 4 cấp Phạm vi → Nhóm việc → Phần việc → Skill, mỗi mục một mức an toàn thông tin.' },
  'hub:lic': { title: 'AI hub · Giấy phép AI', sub: 'Giấy phép của Phòng Tổng hợp: ai được cấp, gói, hạn, chi phí, lần dùng gần nhất, trạng thái.' },
  'pcg:': { title: 'Phiên AI chưa gắn việc', sub: 'Phiên của bạn chưa gắn công việc nào. Chọn việc rồi bấm Gán.' },
  'the:': { title: 'Mức độ dùng AI theo công việc', sub: 'Số phiên, thời lượng, ngày có hoạt động và skill của từng người trên một công việc.' },
  'src:': { title: 'Nguồn “CPC Analytics” và đồng bộ', sub: 'Nguồn API chỉ đọc qua máy chủ cpc_analytics, đồng bộ 30 phút một lần.' }
};
const CC_SUBS = [['tq', 'Tổng quan'], ['mem', 'Thành viên'], ['ses', 'Phiên'], ['rep', 'Báo cáo'], ['skill', 'Skill'], ['cvai', 'Công việc AI'], ['dev', 'Thiết bị'], ['adm', 'Quản trị']];
const HUB_SUBS = [['dash', 'Dashboard'], ['sk', 'Skills'], ['dm', 'Danh mục công việc'], ['lic', 'Giấy phép']];
const SES_STATS = [['Model', 'Claude Sonnet'], ['Thời lượng', '50 phút'], ['Lượt hỏi', '18'], ['Gọi công cụ', '34'], ['Token vào / ra', '412K / 38K'], ['Chi phí ước tính', '1,9 USD'], ['Chạm hạn mức', '1 lần · chờ 6 phút'], ['Tỷ lệ chấp nhận', '78%'], ['Thư mục (tên cuối)', 'bao-cao-2026']];
const SES_TL = [['08:41', 'Bắt đầu phiên · gõ /cpcit-task GV-0141', ''], ['08:43', 'Gọi skill tong-hop-so-lieu', ''], ['08:44–09:10', '21 lần đọc tệp · 9 lần chạy lệnh · 4 lần sửa tệp', ''], ['09:12', 'Chạm hạn mức của gói · chờ 6 phút', 'lim'], ['09:18', 'Gọi skill bao-cao-dinh-ky', ''], ['09:31', 'Kết thúc phiên', 'end']];
const SES_OF = {
  an: [['04/12 08:12', '18 phút', 'Sonnet', 5, 'bao-cao-dinh-ky', 'GV-0136'], ['03/12 14:05', '52 phút', 'Sonnet', 16, 'soan-cong-van', 'chưa gắn'], ['03/12 09:20', '18 phút', 'Sonnet', 5, '–', 'chưa gắn'], ['02/12 15:40', '1 giờ 10', 'Opus', 22, 'ra-soat-quy-che', 'chưa gắn']],
  long: [['soan-cong-van', 'GV-0138'], ['ra-soat-quy-che', 'GV-0138'], ['tong-hop-so-lieu', 'GV-0133'], ['ra-soat-quy-che', 'GV-0138']],
  tam: [['soan-cong-van', 'GV-0139'], ['tom-tat-bien-ban', 'chưa gắn'], ['soan-cong-van', 'GV-0139'], ['tong-hop-so-lieu', 'GV-0139']]
};
const sesOf = (m) => {
  if (m.id === 'ha') return MEM_SES;
  if (m.id === 'an') return SES_OF.an;
  const out = [];
  for (let i = 29; i >= 0 && out.length < 4; i--) if (m.series[i] > 0) { const k = out.length; out.push([C30[i].lab + ' ' + ['16:40', '14:30', '09:45', '15:10'][k], ['22 phút', '35 phút', '18 phút', '41 phút'][k], k % 2 ? 'Opus' : 'Sonnet', 6 + k * 3, (SES_OF[m.id] || [])[k] ? SES_OF[m.id][k][0] : '–', (SES_OF[m.id] || [])[k] ? SES_OF[m.id][k][1] : 'chưa gắn']); }
  return out;
};
const MEM_SES = [['04/12 08:05', '25 phút', 'Sonnet', 6, 'soan-cong-van', 'chưa gắn'], ['03/12 08:41', '50 phút', 'Sonnet', 18, 'tong-hop-so-lieu', 'GV-0141'], ['02/12 14:10', '1 giờ 05', 'Opus', 26, 'bao-cao-dinh-ky', 'GV-0136'], ['02/12 09:02', '22 phút', 'Sonnet', 7, 'soan-cong-van', 'chưa gắn'], ['01/12 15:30', '38 phút', 'Sonnet', 12, 'tong-hop-so-lieu', 'DA-07']];
const HM = Array.from({ length: 7 }, () => Array(24).fill(0));
HITS.forEach(([lab, , h]) => { const d = C30.find((x) => x.lab === lab); HM[d.wd === 0 ? 6 : d.wd - 1][h] += 1; });
const COST30 = sum(MEM.map((m) => parseInt(m.cost, 10)));
const MONTHS = [[10, '10/2026'], [11, '11/2026'], [12, '12/2026 · đến 04/12']].map(([mo, label]) => {
  const ds = DAYS.filter((d) => d.mon === mo);
  const sN = sum(ds.map((d) => d.n));
  const idx = C30.map((d, i) => (d.mon === mo ? i : -1)).filter((i) => i >= 0);
  const ids = MEM.filter((m) => idx.some((i) => m.series[i] > 0)).map((m) => m.id).concat(ds.length > idx.length ? ['an', 'ha', 'long', 'tam'] : []);
  return { n: label, u: String(new Set(ids).size), s: String(sN), c: Math.round(sN * 0.85) + ' USD', l: String(sum(ds.map((d) => d.hits))) };
});
const SKG = [
  ['Tổng hợp, báo cáo', [['tong-hop-so-lieu', 52, true, false], ['bao-cao-dinh-ky', 30, true, true]]],
  ['Văn bản, quy chế', [['soan-cong-van', 41, true, false], ['ra-soat-quy-che', 14, false, true]]],
  ['Kỹ thuật', [['dac-ta-yeu-cau', 3, false, false], ['ra-soat-ma', 0, false, true]]],
  ['Công cụ', [['cpcit-task', 74, true, false]]]
];
const SK_ODD = [['my-notes', '21/11/2026', 6, 1, false], ['draft-helper', '25/11/2026', 3, 1, false], ['clear', '–', 96, 4, true], ['model', '–', 18, 3, true], ['help', '–', 7, 2, true]];
const CVAI = [['Tổng hợp số liệu báo cáo năm', 'Đang làm', 'Phòng Tổng hợp', 'tong-hop-so-lieu', 'GV-0141'], ['Rà soát quy chế chi tiêu', 'Hoàn thành', 'Phòng Tổng hợp', 'ra-soat-quy-che', 'GV-0138'], ['Dự thảo kế hoạch hội nghị', 'Đang làm', 'Phòng Tổng hợp', 'soan-cong-van', 'GV-0144'], ['Danh mục hồ sơ số hóa đợt 2', 'Chờ duyệt', 'Phòng Tổng hợp', 'tong-hop-so-lieu', ''], ['Tóm tắt biên bản giao ban', 'Mới', 'Phòng Tổng hợp', 'tom-tat-bien-ban', '']];
const ADM = [
  ['Người dùng cổng AI', 'Vai trò tại cổng AI, tách biệt với phân quyền của Giao việc.'],
  ['Token toàn cổng', 'Danh sách token của mọi thiết bị, thu hồi token.'],
  ['Nhập CSV', 'Nhập số liệu cũ; luôn chạy thử trước khi ghi.'],
  ['Nhật ký', 'Thời điểm, người thực hiện, loại, thao tác, đối tượng, lý do.'],
  ['Cấu hình', 'Ngưỡng lệch, ngưỡng chạm giới hạn, thời gian lưu, lịch connector.']
];
const CFG = [['Ngưỡng chạm giới hạn', '3 lần/tuần'], ['Ngưỡng lệch số liệu giữa cổng và nhà cung cấp', '5%'], ['Thời gian lưu số liệu phiên', '400 ngày'], ['Lịch connector của cổng', 'mỗi 15 phút']];
const HUB_TOP = [['cpcit-task', 74], ['tong-hop-so-lieu', 52], ['soan-cong-van', 41], ['bao-cao-dinh-ky', 30], ['ra-soat-quy-che', 14]];
const HUB_GOOD = [['tong-hop-so-lieu', '92% hữu ích · 12 lượt chấm'], ['soan-cong-van', '89% hữu ích · 9 lượt chấm'], ['bao-cao-dinh-ky', '83% hữu ích · 6 lượt chấm']];
const HUB_AUTH = [['Nguyễn Văn An', '2 skill'], ['Phạm Thu Hà', '5 skill'], ['Lê Minh Tâm', '1 skill']];
const TN_CLS = ['[&>td]:bg-subtle-bg font-medium text-strong', 'font-medium text-strong', ''];
const LV = { 1: ['Mức 1 · Áp dụng ngay', 'chip chip-ok'], 2: ['Mức 2 · Có điều kiện', 'chip chip-warn'], 3: ['Mức 3 · Chưa áp dụng', 'chip chip-err'] };
const DM = [
  [0, 'Phạm vi', 'Công việc'], [1, 'Nhóm việc', 'Tổng hợp, báo cáo'],
  [2, 'Phần việc', 'Thu thập số liệu từ các phòng', 1, 'tong-hop-so-lieu', ''],
  [2, 'Phần việc', 'Viết dự thảo báo cáo', 2, 'bao-cao-dinh-ky', 'Không đưa số liệu tài chính chưa công bố vào phiên'],
  [1, 'Nhóm việc', 'Văn bản, quy chế'],
  [2, 'Phần việc', 'Soạn công văn', 1, 'soan-cong-van', ''],
  [2, 'Phần việc', 'Rà soát quy chế', 2, 'ra-soat-quy-che', 'Chỉ dùng bản đã bỏ thông tin cá nhân'],
  [1, 'Nhóm việc', 'Nhân sự'],
  [2, 'Phần việc', 'Đánh giá cán bộ', 3, '', 'Chưa áp dụng: dữ liệu cá nhân'],
  [0, 'Phạm vi', 'Dự án'], [1, 'Nhóm việc', 'Chuyển đổi số'],
  [2, 'Phần việc', 'Viết đặc tả yêu cầu', 1, 'dac-ta-yeu-cau', ''],
  [2, 'Phần việc', 'Rà soát mã nguồn', 2, 'ra-soat-ma', 'Chỉ kho mã nội bộ đã phân loại, không mã có khóa bí mật']
];
const LICS = [
  ['an', 'Gói Tiêu chuẩn', '01/01/2026', '31/12/2026', '750.000 đ', '08:12'],
  ['lan', 'Gói Tiêu chuẩn', '16/11/2026', '15/11/2027', '750.000 đ', ''],
  ['ha', 'Gói Tiêu chuẩn', '01/01/2026', '31/12/2026', '750.000 đ', '08:05'],
  ['long', 'Gói Tiêu chuẩn', '01/03/2026', '28/02/2027', '750.000 đ', '16:40'],
  ['tam', 'Gói Tiêu chuẩn', '01/03/2026', '28/02/2027', '750.000 đ', '16:40']
].map(([id, pk, from, to, cost, at]) => { const m = MEM.find((x) => x.id === id); let li = -1; m.series.forEach((v, i) => { if (v > 0) li = i; }); return [m.name, pk, m.grp, from, to, cost, li >= 0 && at ? C30[li].lab + ' ' + at : '']; });
const daysTo = (dmy) => { const [d, m, y] = dmy.split('/').map(Number); return Math.round((new Date(y, m - 1, d) - new Date(2026, 11, 4)) / 86400000); };
const PCG = [
  { id: 'p1', at: '03/12 14:05', dur: '52 phút', dir: 'hoi-nghi-nld', sk: 'soan-cong-van', sug: 'GV-0144' },
  { id: 'p2', at: '03/12 09:20', dur: '18 phút', dir: 'ghi-chu-giao-ban', sk: '–', sug: '' },
  { id: 'p3', at: '02/12 15:40', dur: '1 giờ 10', dir: 'quy-che-chi-tieu', sk: 'ra-soat-quy-che', sug: 'GV-0138' },
  { id: 'p4', at: '01/12 10:02', dur: '25 phút', dir: 'bao-cao-tong-ket-2026', sk: 'tong-hop-so-lieu', sug: 'GV-0141' }
];
const MY_TASKS = [['GV-0141', 'Lập báo cáo tổng kết năm 2026'], ['GV-0138', 'Rà soát quy chế chi tiêu nội bộ'], ['GV-0144', 'Chuẩn bị hội nghị người lao động']];
const PCG_MIN = { p1: 52, p2: 18, p3: 70, p4: 25 };
const THE = {
  'GV-0141': { name: 'Lập báo cáo tổng kết năm 2026', owner: 'Phạm Thu Hà', due: '15/12/2026', skills: ['tong-hop-so-lieu', 'bao-cao-dinh-ky', 'soan-cong-van', 'cpcit-task'], mem: [['Nguyễn Văn An', 3, 65, 2, '30/11'], ['Phạm Thu Hà', 9, 290, 6, '03/12'], ['Đỗ Văn Long', 2, 45, 2, '28/11']] },
  'GV-0144': { name: 'Chuẩn bị hội nghị người lao động', owner: 'Lê Minh Tâm', due: '20/12/2026', skills: ['soan-cong-van'], mem: [] }
};
const hm = (m) => (m >= 60 ? Math.floor(m / 60) + ' giờ ' + String(m % 60).padStart(2, '0') + ' phút' : m + ' phút');
const MAPS = [
  ['/sessions', 'Phiên AI', 'đồng bộ · chỉ đọc', ['Mã phiên', 'Người dùng', 'Bắt đầu, kết thúc', 'Model', 'Lượt, công cụ', 'Token', 'Chi phí', 'Chạm hạn mức', 'Thư mục (tên cuối)', 'Mã công việc']],
  ['/members', 'Thành viên', 'đồng bộ · chỉ đọc', ['Tài khoản cổng', 'Người dùng MiraiKobo', 'Đơn vị', 'Vai trò ở cổng', 'Ngày tham gia']],
  ['/skills', 'Kỹ năng', 'đồng bộ · chỉ đọc', ['Tên', 'Phạm vi, nhóm việc, phần việc', 'Mức ATTT', 'Nhạy cảm', 'Trên web', 'Xuất bản']],
  ['/devices', 'Thiết bị', 'đồng bộ · chỉ đọc', ['Người', 'Thiết bị', 'Hệ điều hành', 'Ngày cấp token', 'Dùng gần nhất']],
  ['/skill-usage', 'Lượt dùng kỹ năng', 'đồng bộ · chỉ đọc', ['Phiên', 'Kỹ năng', 'Người', 'Lúc', 'Đánh giá']],
  ['/tasks', 'Công việc AI', 'đọc trực tiếp · không lưu', ['Tiêu đề', 'Trạng thái', 'Nhóm', 'Skill', 'ID công việc']],
  ['Bảng nội bộ', 'Gắn phiên AI', 'ghi khi gán phiên vào việc', ['Phiên AI', 'Công việc', 'Người gắn', 'Lúc gắn']],
  ['Bảng nội bộ', 'Giấy phép AI', 'Lãnh đạo phòng thêm, sửa', ['Người được cấp', 'Gói', 'Đơn vị', 'Ngày cấp', 'Hết hạn', 'Chi phí/tháng']]
];
const RUNS = [['04/12 08:30', 'Thành công', 'chip chip-ok', '1.204', '38 phiên mới, bỏ 12 lệnh hệ thống'], ['04/12 08:00', 'Thành công', 'chip chip-ok', '1.166', ''], ['04/12 07:30', 'Có lỗi', 'chip chip-warn', '1.140', '2 phiên chưa ghép được người dùng'], ['04/12 07:00', 'Thành công', 'chip chip-ok', '1.121', '']];
/* ---------- Hướng dẫn theo mục (ngăn kéo ở đầu trang) ---------- */
const LV_HELP = (
  <dl>
    <dt>Mức 1</dt><dd>Áp dụng ngay.</dd>
    <dt>Mức 2</dt><dd>Có điều kiện: chỉ dùng khi đáp ứng điều kiện an toàn thông tin ghi kèm.</dd>
    <dt>Mức 3</dt><dd>Chưa áp dụng.</dd>
  </dl>
);
const AI_HELP = {
  'cc:tq': (
    <ul>
      <li>Cột vàng là ngày có người chạm hạn mức. Xem 90 ngày thì gom theo tuần; cột vàng là tuần có từ 2 ngày chạm hạn mức.</li>
      <li>Tỷ lệ phiên có dùng skill không tính lệnh hệ thống (clear, model…).</li>
      <li>Danh sách người sắp theo tên, không xếp hạng.</li>
    </ul>
  ),
  'cc:mem': <p>Bấm một phiên trong “Các phiên gần đây” để mở chi tiết phiên. Chi phí là ước tính của cổng AI.</p>,
  'cc:rep': <p>Lưới đếm số lần có người chạm hạn mức theo thứ và giờ trong 30 ngày, giờ Việt Nam; ô càng đậm càng nhiều lần. Chi phí là ước tính của cổng AI.</p>,
  'cc:skill': (
    <ul>
      <li>Duyệt xuất bản làm trên cổng AI.</li>
      <li>Skill lạ: có trong phiên nhưng không có trong kho.</li>
      <li>Lệnh hệ thống (clear, model, help…) không được tính vào mức dùng skill.</li>
    </ul>
  ),
  'cc:cvai': <p>Liên kết với công việc Giao việc được quản lý trên cổng AI.</p>,
  'cc:dev': <p>Khi bạn gõ <code>/cpcit-task</code> kèm mã việc, Claude Code nhận thông tin công việc theo quyền của bạn. Token chỉ hiện một lần lúc cấp trên cổng AI.</p>,
  'cc:adm': <p>Cấp vai trò, cấp token, nhập CSV và đổi cấu hình thực hiện trên cổng AI. Vai trò ở cổng AI được cấp riêng với quyền quản trị Giao việc.</p>,
  'hub:sk': LV_HELP,
  'hub:dm': (
    <>
      <p>Danh mục do cổng AI quản lý, theo thứ tự cấp: Phạm vi, Nhóm việc, Phần việc, Skill.</p>
      {LV_HELP}
    </>
  ),
  'hub:lic': (
    <ul>
      <li>Dùng gần nhất lấy theo thiết bị đã cấp token.</li>
      <li>Tự nhắc người được cấp và Lãnh đạo phòng 30 ngày trước khi hết hạn.</li>
      <li>Chi phí theo hợp đồng của đơn vị.</li>
    </ul>
  ),
  'pcg:': (
    <ul>
      <li>Lần sau, gõ <code>/cpcit-task</code> kèm mã việc khi bắt đầu phiên để tự gắn.</li>
      <li>Ô viền đứt là gợi ý theo tên thư mục. Chỉ hiện việc bạn giao, chủ trì hoặc phối hợp.</li>
      <li>Mỗi phiên chỉ gắn một việc.</li>
    </ul>
  ),
  'the:': <p>Số liệu gồm phiên gõ <code>/cpcit-task</code> kèm mã việc và phiên được gán bù ở “Phiên chưa gắn”.</p>,
  'src:': <p>Nguồn chỉ đọc. Đồng bộ lỗi một phần vẫn ghi phần còn lại; nguồn không phản hồi thì giữ số liệu cũ.</p>
};
const aiHelp = (scr, key) => (
  <>
    <h3>{scr.title}</h3>
    <p>{scr.sub}</p>
    {AI_HELP[key] || null}
    <h3>Số liệu</h3>
    <p>MiraiKobo chỉ đồng bộ số liệu phiên từ cổng AI, không lưu nội dung hội thoại. Số liệu phản ánh mức sử dụng công cụ, không dùng để đánh giá cán bộ.</p>
  </>
);

function useGvAI() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const set = (p) => setState(p);
  const tab = s.tab || 'cc';
  const cc = s.cc || 'tq';
  const hub = s.hub || 'dash';
  const key = tab === 'cc' ? 'cc:' + cc : tab === 'hub' ? 'hub:' + hub : tab + ':';
  const scr = SCR[key];
  const rng = s.rng || 30;
  // assignments
  const asg = s.asg || {};
  const pick = s.pick || {};
  const warn = s.warn || {};
  const pcgLeftN = PCG.filter((p) => !asg[p.id]).length;
  // overview
  let barItems; let xlab;
  if (rng === 90) {
    const wk = []; for (let i = DAYS.length; i > 0; i -= 7) { const sl = DAYS.slice(Math.max(0, i - 7), i); wk.unshift({ n: sum(sl.map((x) => x.n)), lim: sl.filter((x) => x.lim).length >= 2, tip: 'Tuần ' + sl[0].lab + '–' + sl[sl.length - 1].lab + ': ' + sum(sl.map((x) => x.n)) + ' phiên · ' + sl.filter((x) => x.lim).length + ' ngày chạm hạn mức', lab0: sl[0].lab }); }
    barItems = wk.slice(-13); xlab = (x, i) => (i % 3 === 0 ? x.lab0 : '');
  } else {
    barItems = DAYS.slice(-rng).map((x) => ({ n: x.n, lim: x.lim, tip: WD[x.wd] + ' ' + x.lab + ': ' + x.n + ' phiên' + (x.lim ? ' · có người chạm hạn mức' : ''), lab0: x.lab, wd: x.wd }));
    xlab = rng === 7 ? (x) => WD[x.wd] + ' ' + x.lab0 : (x, i, n) => ((n - 1 - i) % 7 === 0 ? x.lab0 : '');
  }
  const bars = Object.assign(barsOf(barItems, xlab), { title: rng === 90 ? 'Số phiên theo tuần · 13 tuần' : 'Số phiên theo ngày · ' + rng + ' ngày', limLabel: rng === 90 ? 'Tuần có từ 2 ngày chạm hạn mức' : 'Có người chạm hạn mức' });
  const sesN = sum(DAYS.slice(-(rng === 90 ? 91 : rng)).map((x) => x.n));
  const kpis = [
    { label: 'Người dùng hoạt động hôm nay', v: MEM.filter((m) => m.today > 0).length + ' / ' + MEM.length, sub: 'có ít nhất một phiên từ 00:00' },
    { label: 'Số phiên · ' + rng + ' ngày', v: nf(sesN), sub: 'Phòng Tổng hợp' },
    { label: 'Chi phí ước tính · 30 ngày', v: COST30 + ' USD', sub: 'theo cổng AI' },
    { label: 'Skill được dùng · ' + rng + ' ngày', v: String(SK_USED[rng]), sub: 'trong 37 skill của kho' }
  ];
  const act30 = MEM.filter((m) => m.s > 0).length;
  const act7 = MEM.filter((m) => sum(m.series.slice(-7)) > 0).length;
  const regular = MEM.filter((m) => m.series.slice(-28).filter((v) => v > 0).length >= 12).length;
  const tt = TOK_TOTAL[rng];
  const tok = { total: tt.toFixed(1).replace('.', ',') + ' triệu', aria: MODELS.map((m) => m[0] + ' ' + Math.round(m[1] * 100) + '%').join(', '), segs: MODELS.map(([name, p, color]) => ({ name, color, pct: Math.round(p * 100), val: (tt * p).toFixed(1).replace('.', ',') + ' triệu', tip: name + ': ' + (tt * p).toFixed(1).replace('.', ',') + ' triệu token' })) };
  const metrics = [
    { name: 'Độ phủ', v: Math.round(act7 * 100 / MEM.length) + '%', sub: act7 + '/' + MEM.length + ' người có ít nhất một phiên trong 7 ngày' },
    { name: 'Chiều sâu', v: '24 phút', sub: 'trung vị thời lượng một phiên' },
    { name: 'Dùng skill chuẩn', v: '38%', sub: 'phiên có gọi skill trong kho' },
    { name: 'Đều đặn', v: regular + '/' + MEM.length, sub: 'người dùng từ 3 ngày/tuần trở lên' }
  ];
  const memSorted = MEM.slice().sort((a, b) => a.name.split(' ').pop().localeCompare(b.name.split(' ').pop(), 'vi'));
  const memMini = memSorted.map((m) => ({ id: m.id, name: m.name, ini: INI[m.name], s: String(m.s), pts: m.pts }));
  const memId = s.mem || 'ha';
  const mems = memSorted.map((m) => ({ id: m.id, name: m.name, ini: INI[m.name], grp: m.grp, s: String(m.s), acc: m.acc, loc: m.loc, cost: m.cost, sk: String(m.sk), pts: m.pts, on: m.id === memId, pick: () => set({ mem: m.id }) }));
  const mm = MEM.find((m) => m.id === memId);
  const d30 = DAYS.slice(-30);
  const mb = barsOf(mm.series.map((n, i) => ({ n, lim: mm.limDays[i], tip: WD[d30[i].wd] + ' ' + d30[i].lab + ': ' + n + ' phiên' + (mm.limDays[i] ? ' · chạm hạn mức' : ''), lab0: d30[i].lab })), (x, i, n) => ((n - 1 - i) % 7 === 0 ? x.lab0 : ''));
  const mem = { name: mm.name, grp: mm.grp, max: mb.max, mid: mb.mid, bars: mb.items, ses: sesOf(mm).map(([at, dur, model, turns, skill, task]) => ({ at, dur, model, turns: String(turns), skill, task, pick: () => set({ cc: 'ses' }) })), noSes: mm.s === 0 };
  // report
  const repRole = s.repRole || 'ld';
  const asCv = key === 'cc:rep' && repRole === 'cv';
  const hmMax = Math.max(...HM.map((r) => Math.max(...r)));
  let peak = ''; HM.forEach((r, i) => r.forEach((v, h) => { if (v === hmMax && !peak) peak = WD[(i + 1) % 7] + ' ' + h + ' giờ (' + v + ' lần)'; }));
  const lvl = (v) => (v === 0 ? 0 : v === 1 ? 1 : v === 2 ? 2 : v <= 4 ? 3 : 4);
  const HCLS = HM_BG.map((bg) => 'h-5 rounded-sm block ' + bg);
  // skills
  const skMax = Math.max(...SKG.flatMap((g) => g[1].map((x) => x[1])));
  const skRows = [];
  SKG.forEach(([g, items]) => { skRows.push({ name: g, isG: true, isS: false, web: '', sens: false, w: 0, n: '' }); items.forEach(([n, u, web, sens]) => skRows.push({ name: n, isG: false, isS: true, web: web ? 'Dùng được' : '–', sens, w: Math.round(u * 100 / skMax), n: String(u) })); });
  // licenses
  const licF0 = s.licF || 'all';
  const licAll = LICS.map(([n, pk, u, from, to, cost, last]) => { const dl = daysTo(to); const st = !last ? ['Chưa dùng', 'chip chip-plain'] : dl < 0 ? ['Hết hạn', 'chip chip-err'] : dl <= 30 ? ['Sắp hết hạn', 'chip chip-warn'] : ['Đang hiệu lực', 'chip chip-ok']; return { n, ini: INI[n], pk, u, from, to, cost, last: last || '–', st: st[0], chip: st[1], dl, used: !!last }; });
  const lics = licAll.filter((l) => licF0 === 'all' || (licF0 === 'soon' && l.dl >= 0 && l.dl <= 30) || (licF0 === 'unused' && !l.used));
  // pcg + task card
  const pcg = PCG.map((p) => {
    const chosen = pick[p.id] || p.sug || '';
    const done = asg[p.id];
    return {
      id: p.id, at: p.at, dur: p.dur, dir: p.dir, sk: p.sk, open: !done, done: !!done, task: done || '', warn: !!warn[p.id] && !done,
      opts: MY_TASKS.map(([code, name]) => ({ t: code, title: name, on: chosen === code, cls: CC + (chosen === code ? CC_ON : CC_OFF) + (p.sug === code ? ' border-dashed' : ''), pick: () => set({ pick: Object.assign({}, pick, { [p.id]: code }), warn: Object.assign({}, warn, { [p.id]: false }) }) })),
      assign: () => (chosen ? set({ asg: Object.assign({}, asg, { [p.id]: chosen }) }) : set({ warn: Object.assign({}, warn, { [p.id]: true }) })),
      undo: () => { const a = Object.assign({}, asg); delete a[p.id]; set({ asg: a }); }
    };
  });
  const theCode = s.the || 'GV-0141';
  const T = THE[theCode];
  const extra = PCG.filter((p) => asg[p.id] === theCode);
  const memRows = T.mem.map((m) => m.slice());
  if (extra.length) {
    let an = memRows.find((m) => m[0] === 'Nguyễn Văn An');
    if (!an) { an = ['Nguyễn Văn An', 0, 0, 0, '–']; memRows.push(an); }
    an[1] += extra.length; an[2] += sum(extra.map((p) => PCG_MIN[p.id])); an[3] += extra.length; an[4] = extra[0].at.slice(0, 5);
  }
  memRows.sort((a, b) => a[0].split(' ').pop().localeCompare(b[0].split(' ').pop(), 'vi'));
  const totS = sum(memRows.map((m) => m[1])); const totM = sum(memRows.map((m) => m[2])); const totD = theCode === 'GV-0141' ? 9 + extra.length : sum(memRows.map((m) => m[3]));
  const theSkills = T.skills.slice(); extra.forEach((p) => { if (p.sk !== '–' && theSkills.indexOf(p.sk) < 0) theSkills.push(p.sk); });
  const the = {
    code: theCode, name: T.name, owner: T.owner, due: T.due, has: totS > 0, empty: totS === 0,
    tiles: [{ k: 'phiên', v: String(totS) }, { k: 'tổng thời lượng', v: hm(totM) }, { k: 'ngày có hoạt động', v: String(totD) }, { k: 'skill đã dùng', v: String(theSkills.length) }],
    skills: theSkills.map((t) => ({ t })),
    mem: memRows.map(([n, sN, mins, days, last]) => ({ n, ini: INI[n], s: String(sN), d: hm(mins), days: String(days), last }))
  };
  const cvRows = THE['GV-0141'].mem.slice().sort((a, b) => a[0].split(' ').pop().localeCompare(b[0].split(' ').pop(), 'vi'));
  return {
    nav: gvNav('gvai', asCv ? 'cv' : 'ld'), who: asCv ? WHO6.cvTam : WHO6.ld, scr, memCount: String(MEM.length),
    tabs: seg([['cc', 'CPCIT Claude'], ['hub', 'AI hub'], ['pcg', 'Phiên chưa gắn'], ['the', 'Theo công việc'], ['src', 'Nguồn & đồng bộ']], tab, (id) => set({ tab: id })).map((t) => Object.assign(t, { n: t.id === 'pcg' ? String(pcgLeftN) : '' })),
    key,
    hasSub: tab === 'cc' || tab === 'hub',
    subs: tab === 'hub' ? seg(HUB_SUBS, hub, (id) => set({ hub: id })) : seg(CC_SUBS, cc, (id) => set({ cc: id })),
    isTq: key === 'cc:tq', isMem: key === 'cc:mem', isSes: key === 'cc:ses', isRep: key === 'cc:rep', isSkill: key === 'cc:skill', isCvai: key === 'cc:cvai', isDev: key === 'cc:dev', isAdm: key === 'cc:adm',
    isHubDash: key === 'hub:dash', isHubSk: key === 'hub:sk', isHubDm: key === 'hub:dm', isHubLic: key === 'hub:lic', isPcg: tab === 'pcg', isThe: tab === 'the', isSrc: tab === 'src',
    rngOpts: seg([[7, '7 ngày'], [30, '30 ngày'], [90, '90 ngày']], rng, (id) => set({ rng: id })),
    goPcg: () => set({ tab: 'pcg' }), pcgLeft: String(pcgLeftN), pcgDone: String(PCG.length - pcgLeftN),
    kpis, bars, tok, skillRate: rng === 7 ? 41 : rng === 30 ? 38 : 33, metrics, memMini,
    mems, mem,
    sesStats: SES_STATS.map(([k, v]) => ({ k, v })), sesTl: SES_TL.map(([at, t, c]) => ({ at, t, cls: 'w-2 h-2 rounded-full inline-block ' + (c === 'lim' ? 'bg-warning-solid' : c === 'end' ? 'bg-faint' : 'bg-primary') })),
    repRoles: seg([['ld', 'Lãnh đạo phòng'], ['cv', 'Chuyên viên']], repRole, (id) => set({ repRole: id })), repOk: repRole === 'ld', repNo: repRole !== 'ld',
    hmHours: Array.from({ length: 24 }, (_, h) => ({ t: h % 3 === 0 ? String(h) : '' })),
    hmRows: HM.map((r, i) => ({ d: WD[(i + 1) % 7], cells: r.map((v, h) => ({ cls: HCLS[lvl(v)], tip: WD[(i + 1) % 7] + ' ' + h + ':00–' + (h + 1) + ':00 · ' + v + ' lần chạm hạn mức' })) })),
    hmPeak: peak,
    months: MONTHS,
    skRows,
    skWait: [{ n: 'tom-tat-bien-ban', by: 'Lê Minh Tâm gửi 02/12' }, { n: 'lap-bao-cao-tuan', by: 'Đỗ Văn Long gửi 28/11' }],
    skOdd: SK_ODD.map(([n, first, uses, users, sys]) => ({ n, first, uses: String(uses), users: String(users), sys, tagCls: sys ? 'font-mono line-through text-error bg-error-bg rounded-sm py-px px-1.5 text-xs whitespace-nowrap' : TAG })),
    cvai: CVAI.map(([t, st, g, sk, task]) => ({ t, st, g, sk, task, has: !!task, none: !task, chip: st === 'Hoàn thành' ? 'chip chip-ok' : st === 'Đang làm' ? 'chip chip-info' : 'chip chip-plain' })),
    devs: [{ n: 'Máy tính văn phòng', sub: 'Windows · cấp 05/01/2026', last: 'Dùng 04/12 08:12' }, { n: 'Laptop công tác', sub: 'macOS · cấp 12/06/2026', last: 'Dùng 20/11 16:05' }],
    admCards: ADM.map(([n, d]) => ({ n, d })), cfg: CFG.map(([k, v]) => ({ k, v })),
    hubKpis: [{ label: 'Chi phí ước tính · 30 ngày', v: COST30 + ' USD', sub: 'theo cổng AI' }, { label: 'Lượt sử dụng skill', v: '231', sub: '30 ngày, đã bỏ lệnh hệ thống' }, { label: 'Skill trong kho', v: '37', sub: '2 chờ xuất bản' }, { label: 'Mức độ tham gia AI hub', v: Math.round(act30 * 100 / MEM.length) + '%', sub: act30 + '/' + MEM.length + ' người có dùng trong 30 ngày' }],
    hubTop: HUB_TOP.map(([n, v]) => ({ n, v: String(v), w: Math.round(v * 100 / HUB_TOP[0][1]) })),
    hubGood: HUB_GOOD.map(([n, v]) => ({ n, v })),
    hubAuthors: HUB_AUTH.slice().sort((a, b) => a[0].split(' ').pop().localeCompare(b[0].split(' ').pop(), 'vi')).map(([n, v]) => ({ n, v, ini: INI[n] })),
    hskOpts: seg([['cv', 'Theo công việc'], ['all', 'Tất cả skill']], s.hsk || 'cv', (id) => set({ hsk: id })),
    hskGroups: (s.hsk === 'all' ? [['Tất cả skill có trong danh mục', DM.filter((n) => n[4]).map((n) => n)]] : [['Tổng hợp, báo cáo', DM.slice(2, 4)], ['Văn bản, quy chế', DM.slice(5, 7)], ['Chuyển đổi số', DM.slice(11, 13)]]).map(([g, items]) => ({ g, items: items.map((n) => ({ n: n[4], d: n[2], lv: LV[n[3]][0], lvChip: LV[n[3]][1], meta: n[5] ? 'Điều kiện: ' + n[5] : 'Không có điều kiện thêm' })) })),
    dm: DM.map((n) => ({ t: n[2], lvl: n[1], pad: n[0] * 22, cls: TN_CLS[n[0]], hasLv: !!n[3], lv: n[3] ? LV[n[3]][0] : '', lvChip: n[3] ? LV[n[3]][1] : '', hasSk: !!n[4], sk: n[4] || '', cond: n[5] || (n[3] === 1 ? 'Không có điều kiện thêm' : '') })),
    licKpis: [{ label: 'Tổng giấy phép', v: String(licAll.length), sub: 'của Phòng Tổng hợp' }, { label: 'Đang hiệu lực', v: String(licAll.filter((l) => l.dl >= 0).length), sub: 'chưa tới ngày hết hạn' }, { label: 'Sắp hết hạn (30 ngày)', v: String(licAll.filter((l) => l.dl >= 0 && l.dl <= 30).length), sub: 'cần quyết định gia hạn' }, { label: 'Cần gia hạn trong 90 ngày', v: String(licAll.filter((l) => l.dl >= 0 && l.dl <= 90).length), sub: 'tính tới 04/03/2027' }],
    licF: seg([['all', 'Tất cả'], ['soon', 'Sắp hết hạn'], ['unused', 'Chưa dùng']], licF0, (id) => set({ licF: id })),
    lics,
    pcg,
    cvDetail: [['Nhóm', 'Phòng Tổng hợp'], ['Phần việc', 'Thu thập số liệu từ các phòng'], ['Mức ATTT', 'Mức 1 · Áp dụng ngay'], ['Skill', 'tong-hop-so-lieu'], ['ID công việc', 'GV-0141 · Lập báo cáo tổng kết năm 2026'], ['Phiên đã gắn', '14 phiên của 3 người']].map(([k, v]) => ({ k, v })),
    cvSes: String(sum(cvRows.map((m) => m[1]))), cvMem: cvRows.map(([n, sN, mins, days, last]) => ({ n, ini: INI[n], s: String(sN), d: hm(mins), days: String(days), last })),
    admLog: [['04/12 08:30', 'Đồng bộ CPC Analytics: 1.204 dòng, bỏ 12 lệnh hệ thống'], ['04/12 07:30', 'Đồng bộ có lỗi: 2 phiên chưa ghép được người dùng'], ['03/12 16:02', 'Nguyễn Văn An gán phiên 27/11 14:20 vào GV-0141'], ['01/12 08:00', 'Nhắc giấy phép sắp hết: gửi Nguyễn Văn An, Phạm Thu Hà']].map(([at, t]) => ({ at, t })),
    theOpts: seg([['GV-0141', 'GV-0141 · Báo cáo tổng kết năm 2026'], ['GV-0144', 'GV-0144 · Hội nghị người lao động']], theCode, (id) => set({ the: id })), the,
    runs: RUNS.map(([at, st, chip, n, note]) => ({ at, st, chip, n, note })),
    maps: MAPS.map(([ep, t, kind, f]) => ({ ep, epCls: ep.charAt(0) === '/' ? TAG : 'text-xs text-muted whitespace-nowrap', t, kind, f: f.map((ft) => ({ t: ft, cls: 'chip chip-plain' })) }))
  };
}

/* Biểu đồ cột: trục dọc (tối đa, giữa, 0), vạch lưới, cột và nhãn trục ngang. */
function Bars({ max, mid, items, h }) {
  return (
    <>
      <div className="grid grid-cols-[30px_minmax(0,1fr)] gap-1.5">
        <div className={`flex flex-col justify-between text-xs text-muted text-right tabular-nums ${h}`}><span>{max}</span><span>{mid}</span><span>0</span></div>
        <div className={`${PLOT} ${h}`}>
          <span className={`${GRID_L} top-0`} />
          <span className={`${GRID_L} top-1/2`} />
          {(items || []).map((b, i_b) => (
            <span key={i_b} className={COL} title={b.tip}><small className={COL_N}>{b.lab}</small><span className={b.cls} style={{ height: `${b.h}%` }} /></span>
          ))}
        </div>
      </div>
      <div className={XAX}>
        {(items || []).map((b, i_b) => (
          <span key={i_b} className={XAX_I}>{b.x}</span>
        ))}
      </div>
    </>
  );
}

/* Đường nhịp 30 ngày. */
function Spark({ pts }) {
  return (
    <svg className="block text-primary" width="116" height="24" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* Chú giải biểu đồ số phiên. */
function BarLegend({ lim }) {
  return (
    <div className={`${LEG} gap-3.5 items-center`}>
      <span><i className={`${LEG_I} bg-primary`} />Số phiên</span>
      <span><i className={`${LEG_I} bg-warning-solid`} />{lim}</span>
    </div>
  );
}

/* Tiêu đề cột kèm chú giải. */
function ThTip({ children, tip, label, end, align }) {
  return (
    <span className={`inline-flex items-center gap-1${end ? ' justify-end' : ''}`}>{children}<HelpTip label={label} align={align || (end ? 'end' : 'start')}>{tip}</HelpTip></span>
  );
}

export default function GvAI() {
  const { nav, who, scr, key, tabs, hasSub, subs, isTq, rngOpts, goPcg, pcgLeft, kpis, bars, tok, skillRate, metrics, memMini, isMem, memCount, mems, mem, isSes, sesStats, sesTl, isRep, repRoles, repOk, hmHours, hmRows, hmPeak, months, repNo, isSkill, skRows, skWait, skOdd, isCvai, cvai, cvDetail, cvSes, cvMem, isDev, devs, isAdm, admCards, admLog, cfg, isHubDash, hubKpis, hubTop, hubGood, hubAuthors, isHubSk, hskOpts, hskGroups, isHubDm, dm, isHubLic, licKpis, licF, lics, isPcg, pcgDone, pcg, isThe, theOpts, the, isSrc, runs, maps } = useGvAI();
  const actions = isTq ? (
    <button className="btn primary" type="button" onClick={goPcg}>Gắn phiên vào việc · {pcgLeft} phiên của tôi chưa gắn</button>
  ) : isRep ? (
    <>
      <span className="text-sm text-muted">Xem trước với</span>
      <div className={SEG_FIT} role="radiogroup" aria-label="Xem trước với vai trò">
        {(repRoles || []).map((o) => (
          <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
        ))}
      </div>
    </>
  ) : null;
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="chip">
      <main className="content">
        <div className="page max-w-none">
          <PageHeader
            crumbs={['Giao việc', 'Mức độ dùng AI']}
            title={scr.title}
            meta="Đồng bộ lần cuối 04/12 08:30 · 30 phút/lần"
            help={aiHelp(scr, key)}
            helpTitle={`Hướng dẫn: ${scr.title}`}
            actions={actions}
            tabs={
              <div className="tabs" role="tablist" aria-label="Mức độ dùng AI">
                {(tabs || []).map((t) => (
                  <button key={t.id} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
                    {t.label}
                    {t.n ? <span className="tab-count">{t.n}</span> : null}
                  </button>
                ))}
              </div>
            }
          />
          {hasSub ? (
            <div className="flex items-center gap-3 flex-wrap">
              <div className={SEG_FIT} role="tablist" aria-label="Mục">
                {(subs || []).map((t) => (
                  <button key={t.id} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                ))}
              </div>
              <span className="grow" />
              {isTq ? (
                <div className={SEG_FIT} role="radiogroup" aria-label="Khoảng thời gian">
                  {(rngOpts || []).map((o) => (
                    <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {isTq ? (
            <>
              <div className={`${KPIS} grid-cols-4`}>
                {(kpis || []).map((k, i_k) => (
                  <div key={i_k} className={KPI}><span className={KPI_L}>{k.label}</span><span className={KPI_V}>{k.v}</span><span className={KPI_S}>{k.sub}</span></div>
                ))}
              </div>
              <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4 items-start">
                <section className={PANEL} aria-label={bars.title}>
                  <div className={PH_ROW}>
                    <h2 className={HD}>{bars.title}</h2>
                    <span className="text-sm text-muted">Phòng Tổng hợp</span>
                    <span className="grow" />
                    <BarLegend lim={bars.limLabel} />
                  </div>
                  <div className="p-4"><Bars max={bars.max} mid={bars.mid} items={bars.items} h="h-37.5" /></div>
                </section>
                <section className={PANEL} aria-label="Token theo model">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Token theo model</h2>
                    <span className="text-sm text-muted">{tok.total} token trong khoảng đã chọn</span>
                  </div>
                  <div className="flex flex-col gap-2.5 p-4">
                    <div className={`${STACK} h-5`} role="img" aria-label={tok.aria}>
                      {(tok.segs || []).map((g) => (
                        <span key={g.name} className="block h-full" title={g.tip} style={{ width: `${g.pct}%`, background: g.color }} />
                      ))}
                    </div>
                    <ul className="list-none m-0 p-0 flex flex-col gap-1 text-xs text-subtle">
                      {(tok.segs || []).map((g) => (
                        <li key={g.name}><i className={LEG_I} style={{ background: g.color }} />{g.name} · <b className="text-strong font-semibold tabular-nums">{g.val}</b> · <span className="tabular-nums">{g.pct}%</span></li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-1.5 px-4 py-3 border-t border-line">
                    <div className="flex items-center gap-1.5">
                      <h3 className="m-0 text-sm font-medium text-strong">Tỷ lệ phiên có dùng skill</h3>
                      <HelpTip label="Cách tính tỷ lệ" align="start">Không tính lệnh hệ thống (clear, model…)</HelpTip>
                      <span className="grow" />
                      <b className="text-sm font-semibold text-strong tabular-nums">{skillRate}%</b>
                    </div>
                    <div className={`${STACK} h-2 bg-sunken`}><span className="block h-full bg-primary" style={{ width: `${skillRate}%` }} /></div>
                  </div>
                </section>
              </div>
              <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4 items-start">
                <section className={PANEL} aria-label="Chỉ số sử dụng">
                  <div className={PH_ROW}><h2 className={HD}>Chỉ số sử dụng</h2></div>
                  <div className="grid grid-cols-4 divide-x divide-line">
                    {(metrics || []).map((m) => (
                      <div key={m.name} className={KPI}>
                        <span className="text-xs font-medium text-strong">{m.name}</span>
                        <span className={KPI_V}>{m.v}</span>
                        <span className="text-xs text-muted">{m.sub}</span>
                      </div>
                    ))}
                  </div>
                </section>
                <section className={PANEL} aria-label="Mức dùng theo người">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Mức dùng theo người</h2>
                    <span className="text-sm text-muted">30 ngày · sắp theo tên</span>
                  </div>
                  <table className="table small">
                    <thead>
                      <tr>
                        <th>Thành viên</th>
                        <th className={`${NUM} w-14`}>Phiên</th>
                        <th className="w-34">Nhịp 30 ngày</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(memMini || []).map((m) => (
                        <tr key={m.id}>
                          <td><span className={WHO}><span className={AV}>{m.ini}</span><span className={WHO_N}>{m.name}</span></span></td>
                          <td className={NUM}>{m.s}</td>
                          <td><Spark pts={m.pts} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              </div>
            </>
          ) : null}

          {isMem ? (
            <>
              <section className={PANEL} aria-label="Thành viên">
                <div className={PH_ROW}>
                  <h2 className={HD}>Thành viên</h2>
                  <span className="text-xs text-muted tabular-nums">{memCount}</span>
                  <span className="text-sm text-muted">sắp theo tên</span>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Thành viên</th>
                      <th className="w-36">Nhóm</th>
                      <th className={`${NUM} w-16`}>Phiên</th>
                      <th className={`${NUM} w-24`}>Chấp nhận</th>
                      <th className={`${NUM} w-22`}>Dòng mã</th>
                      <th className={`${NUM} w-24`}><ThTip label="Về chi phí" tip="Chi phí là ước tính của cổng AI." end>Chi phí</ThTip></th>
                      <th className={`${NUM} w-14`}>Skill</th>
                      <th className="w-36">Nhịp 30 ngày</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(mems || []).map((m) => (
                      <tr key={m.id} className={trCls(m.on)} onClick={m.pick}>
                        <td className={tdOn(m.on)}>
                          <span className={WHO}><span className={AV}>{m.ini}</span><button className={`${ROW_BTN} truncate${m.on ? ' text-primary' : ''}`} type="button" aria-pressed={m.on}>{m.name}</button></span>
                        </td>
                        <td className="text-subtle">{m.grp}</td>
                        <td className={NUM}>{m.s}</td>
                        <td className={NUM}>{m.acc}</td>
                        <td className={NUM}>{m.loc}</td>
                        <td className={NUM}>{m.cost}</td>
                        <td className={NUM}>{m.sk}</td>
                        <td><Spark pts={m.pts} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className={FOOT}><span>{memCount} thành viên · 30 ngày gần nhất</span></div>
              </section>
              <div className="grid grid-cols-2 gap-4 items-start">
                <section className={PANEL} aria-label={`${mem.name} · số phiên theo ngày`}>
                  <div className={PH_ROW}>
                    <h2 className={HD}>{mem.name} · số phiên theo ngày</h2>
                    <span className="text-sm text-muted">{mem.grp} · 30 ngày</span>
                  </div>
                  <div className="flex flex-col gap-2 p-4">
                    <BarLegend lim="Ngày chạm hạn mức" />
                    <div><Bars max={mem.max} mid={mem.mid} items={mem.bars} h="h-27.5" /></div>
                  </div>
                </section>
                <section className={PANEL} aria-label="Các phiên gần đây">
                  <div className={PH_ROW}><h2 className={HD}>Các phiên gần đây</h2></div>
                  {mem.noSes ? (
                    <EmptyState compact title="Chưa có phiên nào trong 30 ngày." />
                  ) : (
                    <table className="table small">
                      <thead>
                        <tr>
                          <th className="w-28">Bắt đầu</th>
                          <th className="w-20">Thời lượng</th>
                          <th className="w-16">Model</th>
                          <th className={`${NUM} w-12`}>Lượt</th>
                          <th>Skill</th>
                          <th className="w-20">Công việc</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(mem.ses || []).map((x) => (
                          <tr key={x.at} className="clickable" onClick={x.pick}>
                            <td><button className={`${ROW_BTN} tabular-nums whitespace-nowrap`} type="button">{x.at}</button></td>
                            <td className="whitespace-nowrap">{x.dur}</td>
                            <td>{x.model}</td>
                            <td className={NUM}>{x.turns}</td>
                            <td><span className={TAG}>{x.skill}</span></td>
                            <td className={x.task === 'chưa gắn' ? 'text-muted' : ''}>{x.task}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </section>
              </div>
            </>
          ) : null}

          {isSes ? (
            <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-4 items-start">
              <section className={PANEL} aria-label="Chi tiết phiên">
                <div className={PH_ROW}>
                  <div className="flex-1 min-w-0">
                    <span className="block text-xs text-muted">Phạm Thu Hà · phiên P-24187</span>
                    <h2 className={HD}>Phiên 03/12/2026 08:41 – 09:31</h2>
                  </div>
                  <span className="chip chip-info">Đã gắn GV-0141</span>
                </div>
                <dl className="m-0 grid grid-cols-3 gap-px bg-line border-b border-line">
                  {(sesStats || []).map((m) => (
                    <div key={m.k} className="flex flex-col gap-0.5 bg-white px-4 py-2.5 min-w-0">
                      <dt className="text-xs text-muted">{m.k}</dt>
                      <dd className="m-0 text-base font-semibold text-strong tabular-nums">{m.v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="px-4 py-3">
                  <h3 className="m-0 mb-1 text-sm font-medium text-strong">Dòng thời gian</h3>
                  <ol className="list-none m-0 p-0 flex flex-col">
                    {(sesTl || []).map((e) => (
                      <li key={e.at} className="grid grid-cols-[84px_12px_minmax(0,1fr)] gap-2 py-1.5 text-sm items-baseline"><span className="text-xs text-muted tabular-nums">{e.at}</span><i className={e.cls} /><span>{e.t}</span></li>
                    ))}
                  </ol>
                </div>
              </section>
              <section className={PANEL} aria-label="Nội dung phiên">
                <div className={PH_ROW}><h2 className={HD}>Nội dung phiên</h2></div>
                <div className="flex flex-col gap-2.5 items-start p-4">
                  <p className="m-0 text-sm text-muted">MiraiKobo chỉ lưu số liệu phiên. Nội dung hội thoại chỉ xem được trên cổng AI.</p>
                  <button className="btn sm" type="button">Mở phiên này trên cổng AI</button>
                </div>
              </section>
            </div>
          ) : null}

          {isRep && repOk ? (
            <>
              <section className={PANEL} aria-label="Giờ hay chạm giới hạn">
                <div className={PH_ROW}>
                  <h2 className={HD}>Giờ hay chạm giới hạn</h2>
                  <span className="text-sm text-muted">30 ngày · giờ Việt Nam</span>
                  <span className="grow" />
                  <div className="flex gap-1 items-center text-xs text-muted">
                    <span>Ít</span>
                    {HM_BG.map((bg) => <span key={bg} className={`w-5 h-3 rounded-sm block ${bg}`} />)}
                    <span>Nhiều (5+)</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 p-4">
                  <div className="grid grid-cols-[30px_repeat(24,minmax(0,1fr))] gap-0.5 items-center">
                    <span />
                    {(hmHours || []).map((h, i_h) => (
                      <span key={i_h} className="text-xs text-muted text-center tabular-nums">{h.t}</span>
                    ))}
                    {(hmRows || []).map((r) => (
                      <Fragment key={r.d}>
                        <span className="text-xs text-muted">{r.d}</span>
                        {(r.cells || []).map((c, i_c) => (
                          <span key={i_c} className={c.cls} title={c.tip} />
                        ))}
                      </Fragment>
                    ))}
                  </div>
                  <span className="text-xs text-muted">Cao nhất: {hmPeak}.</span>
                </div>
              </section>
              <section className={PANEL} aria-label="Tổng hợp theo tháng">
                <div className={PH_ROW}>
                  <h2 className={HD}>Tổng hợp theo tháng</h2>
                  <span className="text-sm text-muted">Phòng Tổng hợp · 3 tháng gần nhất</span>
                  <span className="grow" />
                  <button className="btn sm" type="button">Xuất Excel</button>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Tháng</th>
                      <th className={`${NUM} w-28`}>Người dùng</th>
                      <th className={`${NUM} w-24`}>Phiên</th>
                      <th className={`${NUM} w-40`}><ThTip label="Về chi phí" tip="Chi phí là ước tính của cổng AI." end>Chi phí ước tính</ThTip></th>
                      <th className={`${NUM} w-32`}>Chạm hạn mức</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(months || []).map((d) => (
                      <tr key={d.n}>
                        <td>{d.n}</td>
                        <td className={NUM}>{d.u}</td>
                        <td className={NUM}>{d.s}</td>
                        <td className={NUM}>{d.c}</td>
                        <td className={NUM}>{d.l}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          ) : null}
          {isRep && repNo ? (
            <section className={PANEL} aria-label="Báo cáo">
              <EmptyState icon={IC.alert} title="Bạn không có quyền xem báo cáo này">Báo cáo này dành cho Lãnh đạo phòng và quản trị cổng AI. Bạn vẫn xem được Tổng quan và số liệu của chính mình.</EmptyState>
            </section>
          ) : null}

          {isSkill ? (
            <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4 items-start">
              <section className={PANEL} aria-label="Thư viện skill">
                <div className={PH_ROW}>
                  <h2 className={HD}>Thư viện skill</h2>
                  <span className="text-sm text-muted">theo cây skill của cổng AI</span>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Skill</th>
                      <th className="w-24">Trên web</th>
                      <th className="w-24">Nhạy cảm</th>
                      <th className="w-44">Mức dùng 30 ngày</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(skRows || []).map((k) => (k.isG ? (
                      <tr key={'g-' + k.name}>
                        <td colSpan={4} className="bg-subtle-bg py-1.5 text-xs font-medium text-subtle">{k.name}</td>
                      </tr>
                    ) : (
                      <tr key={k.name}>
                        <td><span className={TAG}>{k.name}</span></td>
                        <td className={k.web === '–' ? 'text-muted' : ''}>{k.web}</td>
                        <td>{k.sens ? <span className="chip chip-warn">Nhạy cảm</span> : null}</td>
                        <td>
                          <span className="flex items-center gap-2">
                            <span className="flex-1 min-w-0"><span className="block h-2.5 rounded-sm bg-primary min-w-0.5" style={{ width: `${k.w}%` }} /></span>
                            <span className="w-6 text-right text-xs tabular-nums">{k.n}</span>
                          </span>
                        </td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </section>
              <div className="flex flex-col gap-4 min-w-0">
                <section className={PANEL} aria-label="Chờ xuất bản">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Chờ xuất bản</h2>
                    <span className="text-xs text-muted tabular-nums">2</span>
                    <HelpTip label="Về xuất bản" align="start">Duyệt xuất bản làm trên cổng AI.</HelpTip>
                  </div>
                  <ul className="list-none m-0 p-0">
                    {(skWait || []).map((w) => (
                      <li key={w.n} className="flex items-center gap-2 px-4 py-2.5 border-t border-line first:border-t-0">
                        <span className="flex-1 min-w-0"><span className={TAG}>{w.n}</span><span className="block mt-0.5 text-xs text-muted">{w.by}</span></span>
                        <span className="chip chip-plain">Chờ duyệt</span>
                      </li>
                    ))}
                  </ul>
                </section>
                <section className={PANEL} aria-label="Skill lạ">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Skill lạ</h2>
                    <HelpTip label="Về skill lạ" align="start">Có trong phiên nhưng không có trong kho. Lệnh hệ thống (clear, model, help…) không được tính vào mức dùng skill.</HelpTip>
                  </div>
                  <table className="table small">
                    <thead>
                      <tr>
                        <th>Tên</th>
                        <th className="w-28">Thấy lần đầu</th>
                        <th className={`${NUM} w-14`}>Lượt</th>
                        <th className={`${NUM} w-16`}>Người</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(skOdd || []).map((o) => (
                        <tr key={o.n} className={o.sys ? 'text-muted' : ''}>
                          <td><span className={o.tagCls}>{o.n}</span>{o.sys ? <span className="block mt-0.5 text-xs text-muted">lệnh hệ thống, đã lọc</span> : null}</td>
                          <td className="tabular-nums">{o.first}</td>
                          <td className={NUM}>{o.uses}</td>
                          <td className={NUM}>{o.users}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              </div>
            </div>
          ) : null}

          {isCvai ? (
            <>
              <section className={PANEL} aria-label="Công việc cổng AI">
                <div className={PH_ROW}>
                  <h2 className={HD}>Công việc cổng AI</h2>
                  <span className="text-sm text-muted">kèm công việc Giao việc tương ứng</span>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Tiêu đề</th>
                      <th className="w-28">Trạng thái</th>
                      <th className="w-36">Nhóm</th>
                      <th className="w-40">Skill</th>
                      <th className="w-40">Công việc Giao việc</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(cvai || []).map((c) => (
                      <tr key={c.t}>
                        <td className="text-strong">{c.t}</td>
                        <td><span className={c.chip}>{c.st}</span></td>
                        <td className="text-subtle">{c.g}</td>
                        <td><span className={TAG}>{c.sk}</span></td>
                        <td>{c.has ? <a className="link text-sm" href="#/GvInterface">{c.task}</a> : <span className="text-muted">chưa gắn</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <div className="grid grid-cols-2 gap-4 items-start">
                <section className={PANEL} aria-label="Tổng hợp số liệu báo cáo năm">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Tổng hợp số liệu báo cáo năm</h2>
                    <span className="grow" />
                    <span className="chip chip-info">Đang làm</span>
                  </div>
                  <dl className="m-0 flex flex-col gap-2 p-4">
                    {(cvDetail || []).map((c) => (
                      <div key={c.k} className={LN}><dt className="text-muted">{c.k}</dt><dd className="m-0">{c.v}</dd></div>
                    ))}
                  </dl>
                </section>
                <section className={PANEL} aria-label="Phiên đã gắn">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Phiên đã gắn</h2>
                    <span className="text-xs text-muted tabular-nums">{cvSes}</span>
                    <span className="text-sm text-muted">GV-0141 · sắp theo tên</span>
                  </div>
                  <table className="table small">
                    <thead>
                      <tr>
                        <th>Thành viên</th>
                        <th className={`${NUM} w-14`}>Phiên</th>
                        <th className={`${NUM} w-28`}>Thời lượng</th>
                        <th className={`${NUM} w-14`}>Ngày</th>
                        <th className={`${NUM} w-20`}>Gần nhất</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(cvMem || []).map((m) => (
                        <tr key={m.n}>
                          <td><span className={WHO}><span className={AV}>{m.ini}</span><span className={WHO_N}>{m.n}</span></span></td>
                          <td className={NUM}>{m.s}</td>
                          <td className={`${NUM} whitespace-nowrap`}>{m.d}</td>
                          <td className={NUM}>{m.days}</td>
                          <td className={NUM}>{m.last}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              </div>
            </>
          ) : null}

          {isDev ? (
            <div className="grid grid-cols-2 gap-4 items-start">
              <section className={PANEL} aria-label="Thiết bị của tôi">
                <div className={PH_ROW}>
                  <h2 className={HD}>Thiết bị của tôi</h2>
                  <span className="text-sm text-muted">Nguyễn Văn An</span>
                  <span className="grow" />
                  <button className="btn sm" type="button">Cấp token mới trên cổng AI</button>
                  <HelpTip label="Về token" align="end">Token chỉ hiện một lần lúc cấp trên cổng AI.</HelpTip>
                </div>
                <ul className="list-none m-0 p-0">
                  {(devs || []).map((d) => (
                    <li key={d.n} className="flex items-center gap-2 px-4 py-2.5 border-t border-line first:border-t-0 text-sm">
                      <span className="flex-1 min-w-0"><span className="block font-medium text-strong">{d.n}</span><span className="block text-xs text-muted">{d.sub}</span></span>
                      <span className="text-subtle tabular-nums">{d.last}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className={PANEL} aria-label="Bối cảnh tác nhân">
                <div className={PH_ROW}>
                  <h2 className={HD}>Bối cảnh tác nhân</h2>
                  <HelpTip label="Về bối cảnh tác nhân" align="start">Khi bạn gõ /cpcit-task kèm mã việc, Claude Code nhận thông tin công việc theo quyền của bạn.</HelpTip>
                </div>
                <dl className="m-0 flex flex-col gap-2 p-4">
                  <div className={LN}><dt className="text-muted">Lệnh</dt><dd className="m-0"><span className={TAG}>/cpcit-task</span> kèm mã việc</dd></div>
                  <div className={LN}><dt className="text-muted">Được gửi</dt><dd className="m-0">Mã · Tên · Trạng thái · Hạn · Chủ trì · Phối hợp</dd></div>
                  <div className={LN}><dt className="text-muted">Không gửi</dt><dd className="m-0">Báo cáo tuần, tài liệu, điểm K, ghi chú hồ sơ</dd></div>
                </dl>
              </section>
            </div>
          ) : null}

          {isAdm ? (
            <>
              <section className={PANEL} aria-label="Quản trị cổng AI">
                <div className={PH_ROW}>
                  <h2 className={HD}>Quản trị cổng AI</h2>
                  <HelpTip label="Về quản trị cổng AI" align="start">Cấp vai trò, cấp token, nhập CSV và đổi cấu hình thực hiện trên cổng AI. Vai trò ở cổng AI được cấp riêng với quyền quản trị Giao việc.</HelpTip>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th className="w-52">Mục</th>
                      <th>Nội dung</th>
                      <th className="w-40"><span className="sr-only">Thao tác</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(admCards || []).map((a) => (
                      <tr key={a.n}>
                        <td className="font-medium text-strong">{a.n}</td>
                        <td className="text-subtle">{a.d}</td>
                        <td className="text-right"><button className="btn sm" type="button">Mở trên cổng AI</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
              <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-4 items-start">
                <section className={PANEL} aria-label="Nhật ký đồng bộ và gán phiên">
                  <div className={PH_ROW}><h2 className={HD}>Nhật ký đồng bộ và gán phiên</h2></div>
                  <table className="table small">
                    <thead>
                      <tr><th className="w-28">Lúc</th><th>Nội dung</th></tr>
                    </thead>
                    <tbody>
                      {(admLog || []).map((l) => (
                        <tr key={l.at}><td className="tabular-nums whitespace-nowrap">{l.at}</td><td>{l.t}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </section>
                <section className={PANEL} aria-label="Cấu hình cổng AI">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Cấu hình cổng AI</h2>
                    <span className="grow" />
                    <span className="text-xs text-muted">Chỉ đọc · sửa trên cổng AI</span>
                  </div>
                  <dl className="m-0">
                    {(cfg || []).map((c) => (
                      <div key={c.k} className="flex justify-between gap-3 px-4 py-2 border-t border-line first:border-t-0 text-sm">
                        <dt>{c.k}</dt>
                        <dd className="m-0 font-semibold text-strong tabular-nums whitespace-nowrap">{c.v}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </div>
            </>
          ) : null}

          {isHubDash ? (
            <>
              <div className={`${KPIS} grid-cols-4`}>
                {(hubKpis || []).map((k) => (
                  <div key={k.label} className={KPI}><span className={KPI_L}>{k.label}</span><span className={KPI_V}>{k.v}</span><span className={KPI_S}>{k.sub}</span></div>
                ))}
              </div>
              <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-4 items-start">
                <section className={PANEL} aria-label="Skill có mức độ sử dụng cao">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Skill có mức độ sử dụng cao</h2>
                    <span className="text-sm text-muted">Lượt dùng 30 ngày</span>
                  </div>
                  <ul className="list-none m-0 p-0 py-2">
                    {(hubTop || []).map((h) => (
                      <li key={h.n} className="grid grid-cols-[150px_minmax(0,1fr)_44px] gap-2.5 items-center px-4 py-1.5 text-sm">
                        <span className={`${TAG} justify-self-start`}>{h.n}</span>
                        <span className="h-3 flex items-center"><span className="h-3 rounded-sm bg-primary min-w-0.5" style={{ width: `${h.w}%` }} /></span>
                        <span className={NUM}>{h.v}</span>
                      </li>
                    ))}
                  </ul>
                </section>
                <div className="flex flex-col gap-4 min-w-0">
                  <section className={PANEL} aria-label="Skill được đánh giá tích cực">
                    <div className={PH_ROW}><h2 className={HD}>Skill được đánh giá tích cực</h2></div>
                    <ul className="list-none m-0 p-0">
                      {(hubGood || []).map((h) => (
                        <li key={h.n} className="flex items-center justify-between gap-2 px-4 py-2 border-t border-line first:border-t-0 text-sm"><span className={TAG}>{h.n}</span><span className="text-subtle">{h.v}</span></li>
                      ))}
                    </ul>
                  </section>
                  <section className={PANEL} aria-label="Người đóng góp skill">
                    <div className={PH_ROW}>
                      <h2 className={HD}>Người đóng góp skill</h2>
                      <span className="text-sm text-muted">sắp theo tên</span>
                    </div>
                    <ul className="list-none m-0 p-0">
                      {(hubAuthors || []).map((h) => (
                        <li key={h.n} className="flex items-center justify-between gap-2 px-4 py-2 border-t border-line first:border-t-0 text-sm">
                          <span className={WHO}><span className={AV}>{h.ini}</span><span className={WHO_N}>{h.n}</span></span>
                          <span className="text-muted tabular-nums">{h.v}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              </div>
            </>
          ) : null}

          {isHubSk ? (
            <>
              <section className={PANEL} aria-label="Kho skill">
                <div className={PH_ROW}>
                  <h2 className={HD}>Kho skill</h2>
                  <span className="grow" />
                  <div className={SEG_FIT} role="radiogroup" aria-label="Cách xem">
                    {(hskOpts || []).map((o) => (
                      <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th className="w-52">Skill</th>
                      <th>Phần việc</th>
                      <th className="w-48">Mức ATTT</th>
                      <th>Điều kiện</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(hskGroups || []).map((g) => (
                      <Fragment key={g.g}>
                        <tr><td colSpan={4} className="bg-subtle-bg py-1.5 text-xs font-medium text-subtle">{g.g}<span className="ml-1.5 text-muted tabular-nums">{g.items.length}</span></td></tr>
                        {(g.items || []).map((k) => (
                          <tr key={k.n}>
                            <td><span className="font-mono text-sm text-strong">{k.n}</span></td>
                            <td>{k.d}</td>
                            <td><span className={k.lvChip}>{k.lv}</span></td>
                            <td className="text-subtle">{k.meta.replace(/^Điều kiện: /, '')}</td>
                          </tr>
                        ))}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </section>
            </>
          ) : null}

          {isHubDm ? (
            <section className={PANEL} aria-label="Danh mục công việc 4 cấp">
              <div className={PH_ROW}><h2 className={HD}>Danh mục công việc 4 cấp</h2></div>
              <table className="table">
                <thead>
                  <tr>
                    <th>Mục</th>
                    <th className="w-48">Mức ATTT</th>
                    <th>Điều kiện ATTT bắt buộc · skill</th>
                  </tr>
                </thead>
                <tbody>
                  {(dm || []).map((n) => (
                    <tr key={n.lvl + n.t} className={n.cls}>
                      <td><span className="block" style={{ paddingLeft: `${n.pad}px` }}><span className="text-xs font-normal text-muted mr-1.5">{n.lvl}</span>{n.t}</span></td>
                      <td>{n.hasLv ? <span className={n.lvChip}>{n.lv}</span> : null}</td>
                      <td className="font-normal">
                        {n.hasSk ? <><span className={TAG}>{n.sk}</span>{' '}</> : null}
                        <span className="text-subtle">{n.cond}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}

          {isHubLic ? (
            <>
              <div className={`${KPIS} grid-cols-4`}>
                {(licKpis || []).map((k) => (
                  <div key={k.label} className={KPI}><span className={KPI_L}>{k.label}</span><span className={KPI_V}>{k.v}</span><span className={KPI_S}>{k.sub}</span></div>
                ))}
              </div>
              <section className={PANEL} aria-label="Giấy phép AI">
                <div className={PH_ROW}>
                  <h2 className={HD}>Giấy phép AI</h2>
                  <span className="grow" />
                  <div className={SEG_FIT} role="radiogroup" aria-label="Lọc giấy phép">
                    {(licF || []).map((o) => (
                      <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                  <button className="btn sm primary" type="button"><Icon d={IC.plus} />Thêm giấy phép</button>
                </div>
                {(lics || []).length ? (
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Người được cấp</th>
                        <th className="w-32">Gói</th>
                        <th className="w-36">Đơn vị</th>
                        <th className="w-24">Ngày cấp</th>
                        <th className="w-28"><ThTip label="Về nhắc gia hạn" tip="Tự nhắc người được cấp và Lãnh đạo phòng 30 ngày trước khi hết hạn.">Hết hạn</ThTip></th>
                        <th className={`${NUM} w-32`}><ThTip label="Về chi phí" tip="Chi phí theo hợp đồng của đơn vị." end>Chi phí/tháng</ThTip></th>
                        <th className="w-36"><ThTip label="Về dùng gần nhất" tip="Lấy theo thiết bị đã cấp token." align="end">Dùng gần nhất</ThTip></th>
                        <th className="w-32">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(lics || []).map((l) => (
                        <tr key={l.n}>
                          <td><span className={WHO}><span className={AV}>{l.ini}</span><span className={WHO_N}>{l.n}</span></span></td>
                          <td>{l.pk}</td>
                          <td className="text-subtle">{l.u}</td>
                          <td className="tabular-nums">{l.from}</td>
                          <td className="tabular-nums">{l.to}</td>
                          <td className={NUM}>{l.cost}</td>
                          <td className={`tabular-nums${l.used ? '' : ' text-muted'}`}>{l.last}</td>
                          <td><span className={l.chip}>{l.st}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <EmptyState compact title="Không có giấy phép nào khớp bộ lọc" />}
              </section>
            </>
          ) : null}

          {isPcg ? (
            <section className={PANEL} aria-label="Phiên AI chưa gắn việc">
              <div className={PH_ROW}>
                <h2 className={HD}>Phiên của tôi</h2>
                <span className="text-sm text-muted">Nguyễn Văn An</span>
                <HelpTip label="Tự gắn phiên" align="start">Lần sau, gõ /cpcit-task kèm mã việc khi bắt đầu phiên để tự gắn.</HelpTip>
                <span className="grow" />
                <span className="chip chip-plain">{pcgLeft} chưa gắn · {pcgDone} vừa gắn</span>
              </div>
              <table className="table">
                <thead>
                  <tr>
                    <th className="w-28">Bắt đầu</th>
                    <th className="w-24">Thời lượng</th>
                    <th>Thư mục</th>
                    <th className="w-40">Skill đã dùng</th>
                    <th className="w-[36%]"><ThTip label="Về gợi ý công việc" tip="Ô viền đứt là gợi ý theo tên thư mục. Chỉ hiện việc bạn giao, chủ trì hoặc phối hợp.">Gán vào công việc</ThTip></th>
                  </tr>
                </thead>
                <tbody>
                  {(pcg || []).map((p) => (
                    <tr key={p.id}>
                      <td className="tabular-nums whitespace-nowrap">{p.at}</td>
                      <td className="whitespace-nowrap">{p.dur}</td>
                      <td><span className={TAG}>{p.dir}</span></td>
                      <td><span className={TAG}>{p.sk}</span></td>
                      <td>
                        {p.open ? (
                          <>
                            <span className="flex gap-1.5 flex-wrap items-center" role="group" aria-label={`Chọn công việc cho phiên ${p.at}`}>
                              {(p.opts || []).map((o) => (
                                <button key={o.t} className={o.cls} type="button" aria-pressed={o.on} onClick={o.pick} title={o.title}>{o.t}</button>
                              ))}
                              <button className="btn sm" type="button" onClick={p.assign}>Gán</button>
                            </span>
                            {p.warn ? <span className="block mt-1 text-xs text-error" role="alert">Chọn một công việc trước khi gán.</span> : null}
                          </>
                        ) : (
                          <span className="flex gap-2 items-center text-sm text-success">
                            <Icon d={IC.check} size={14} />Đã gắn {p.task}
                            <button className="link text-xs" type="button" onClick={p.undo}>Hoàn tác</button>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}

          {isThe ? (
            <>
              <div className={`${SEG_FIT} w-fit`} role="radiogroup" aria-label="Công việc">
                {(theOpts || []).map((o) => (
                  <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                ))}
              </div>
              <div className="flex gap-2.5 items-center flex-wrap">
                <span className={TAG}>{the.code}</span>
                <b className="text-base font-semibold text-strong">{the.name}</b>
                <span className="chip chip-info">Đang thực hiện</span>
                <span className="text-sm text-muted">Chủ trì: {the.owner} · Hạn {the.due}</span>
                <span className="grow" />
                <a className="link text-sm" href="#/GvInterface">Mở trang Chi tiết công việc</a>
              </div>
              <section className={PANEL} aria-label="Mức độ dùng AI của công việc">
                <div className={PH_ROW}>
                  <h2 className={HD}>Mức độ dùng AI</h2>
                  <span className="text-sm text-muted">Ghi nhận từ Claude Code</span>
                </div>
                {the.has ? (
                  <>
                    <div className="grid grid-cols-4 divide-x divide-line border-b border-line">
                      {(the.tiles || []).map((t) => (
                        <div key={t.k} className={KPI}><span className={KPI_V}>{t.v}</span><span className={KPI_L}>{t.k}</span></div>
                      ))}
                    </div>
                    <div className="flex gap-1.5 flex-wrap items-center px-4 py-2.5 border-b border-line">
                      <span className="text-xs text-muted mr-1">Skill đã dùng</span>
                      {(the.skills || []).map((k) => (
                        <span key={k.t} className={TAG}>{k.t}</span>
                      ))}
                    </div>
                    <table className="table small">
                      <thead>
                        <tr>
                          <th>Thành viên</th>
                          <th className={`${NUM} w-16`}>Phiên</th>
                          <th className={`${NUM} w-32`}>Thời lượng</th>
                          <th className={`${NUM} w-16`}>Ngày</th>
                          <th className={`${NUM} w-24`}>Gần nhất</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(the.mem || []).map((m) => (
                          <tr key={m.n}>
                            <td><span className={WHO}><span className={AV}>{m.ini}</span><span className={WHO_N}>{m.n}</span></span></td>
                            <td className={NUM}>{m.s}</td>
                            <td className={`${NUM} whitespace-nowrap`}>{m.d}</td>
                            <td className={NUM}>{m.days}</td>
                            <td className={NUM}>{m.last}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className={FOOT}><span>Gồm phiên gõ /cpcit-task {the.code} và phiên được gán bù.</span></div>
                  </>
                ) : (
                  <EmptyState compact title="Chưa ghi nhận phiên AI nào cho công việc này.">
                    Không phải việc nào cũng làm trên máy tính. Nếu có dùng Claude Code: gõ <span className={TAG}>/cpcit-task {the.code}</span> khi bắt đầu phiên, hoặc gán bù ở “Phiên AI chưa gắn việc”.
                  </EmptyState>
                )}
              </section>
            </>
          ) : null}

          {isSrc ? (
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] gap-4 items-start">
              <div className="flex flex-col gap-4 min-w-0">
                <section className={PANEL} aria-label="Nguồn API CPC Analytics">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Nguồn API “CPC Analytics”</h2>
                    <span className="grow" />
                    <span className="chip chip-ok">Chỉ đọc</span>
                  </div>
                  <dl className="m-0 flex flex-col gap-2 p-4">
                    <div className={LN}><dt className="text-muted">Máy chủ đã khai</dt><dd className="m-0"><span className={TAG}>cpc_analytics</span></dd></div>
                    <div className={LN}><dt className="text-muted">Xác thực</dt><dd className="m-0">Khóa dịch vụ chỉ đọc <span className="chip chip-ok ml-1">Đã cấu hình</span></dd></div>
                    <div className={LN}><dt className="text-muted">Lịch</dt><dd className="m-0">30 phút một lần</dd></div>
                    <div className={LN}><dt className="text-muted">Múi giờ</dt><dd className="m-0">Asia/Ho_Chi_Minh</dd></div>
                    <div className={LN}><dt className="text-muted">Phạm vi dữ liệu</dt><dd className="m-0">Cả công ty · Lãnh đạo phòng chỉ thấy thành viên phòng mình</dd></div>
                    <div className={LN}><dt className="text-muted">Nội dung hội thoại</dt><dd className="m-0">Không đồng bộ</dd></div>
                  </dl>
                </section>
                <section className={PANEL} aria-label="Lần đồng bộ gần đây">
                  <div className={PH_ROW}><h2 className={HD}>Lần đồng bộ gần đây</h2></div>
                  <table className="table small">
                    <thead>
                      <tr>
                        <th className="w-24">Lúc</th>
                        <th className="w-28">Trạng thái</th>
                        <th className={`${NUM} w-16`}>Dòng</th>
                        <th>Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(runs || []).map((r) => (
                        <tr key={r.at}>
                          <td className="tabular-nums whitespace-nowrap">{r.at}</td>
                          <td><span className={r.chip}>{r.st}</span></td>
                          <td className={NUM}>{r.n}</td>
                          <td className="text-subtle">{r.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              </div>
              <section className={PANEL} aria-label="Bảng của gói">
                <div className={PH_ROW}>
                  <h2 className={HD}>Bảng của gói</h2>
                  <span className="text-sm text-muted">bảng đồng bộ từ nguồn và bảng nội bộ</span>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th className="w-30">Nguồn</th>
                      <th className="w-38">Bảng</th>
                      <th>Trường</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(maps || []).map((m) => (
                      <tr key={m.t}>
                        <td><span className={m.epCls}>{m.ep}</span></td>
                        <td><span className="block font-medium text-strong">{m.t}</span><span className="block text-xs text-muted">{m.kind}</span></td>
                        <td><span className="flex gap-1 flex-wrap">{(m.f || []).map((f) => <span key={f.t} className={f.cls}>{f.t}</span>)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            </div>
          ) : null}

          <p className="m-0 text-xs text-muted">
            MiraiKobo chỉ đồng bộ số liệu phiên, không lưu nội dung hội thoại. Số liệu phản ánh mức sử dụng công cụ, không dùng để đánh giá cán bộ.
          </p>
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
