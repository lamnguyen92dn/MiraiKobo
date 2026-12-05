import { Fragment } from "react";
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
const I = {
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  diamond: "M12 3l9 9-9 9-9-9z",
  trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
  check: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6",
  alert: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"
};
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Chip trạng thái theo màu.
const CHIP = {
  blue: 'chip bg-[#e8edf8] text-primary',
  amber: 'chip bg-[#fdf1dc] text-[#8a5300]',
  red: 'chip bg-[#fde7e7] text-[#a12a2a]',
  green: 'chip bg-[#e3f4ec] text-[#0f6b4e]',
  gray: 'chip bg-[#eef0f3] text-[#4b5563]',
  mute: 'chip bg-[#eef0f3] text-[#9aa1ad]'
};
// Đặt lại phông của nút theo phần tử cha (không có preflight).
const FONT_INH = '[font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit]';
// Thẻ chỉ số; thẻ là nút thì bấm được để lọc, on là đang lọc.
const KPI = 'flex gap-3 items-center rounded-2xl bg-white text-left min-w-0';
const KPI_OFF = ' p-4 border border-line [box-shadow:0_1px_2px_rgb(16_24_40_/_.04)]';
const KPI_ON = ' p-3.75 border-2 border-primary [box-shadow:0_0_0_4px_rgb(23_70_162_/_.08)]';
const KPI_BTN = `${KPI} ${FONT_INH} text-inherit cursor-pointer hover:border-[#b9c6e4]`;
// Thanh tiến độ: rãnh và phần đã đạt (chiều cao đặt riêng từng chỗ).
const BAR = 'block rounded-full bg-[#eef0f3] overflow-hidden';
const BAR_I = 'block h-full rounded-full bg-primary';
// Dòng tiến độ theo KNL / theo thành viên: tên, thanh, phân số, phần trăm.
const HB = 'grid grid-cols-[minmax(0,1fr)_150px_44px_44px] gap-2.5 items-center text-[13px] py-1.5';
// Hàng của các bảng dạng lưới; hàng tiêu đề thêm TH.
const TH = ' bg-[#f9fafb] text-[#4b5563] font-medium text-[12px]';
const LI = 'grid grid-cols-[70px_minmax(0,2fr)_minmax(0,1fr)_150px_60px_190px] gap-2.5 items-center py-2 px-3 border-b border-b-[#f1f2f5]';
const WG = 'grid grid-cols-[54px_minmax(0,2.3fr)_minmax(0,1fr)_minmax(0,1.1fr)_82px_82px_48px_minmax(0,1fr)_104px_148px] gap-y-0 gap-x-2.5 items-center py-1.75 px-3 border-b border-b-[#f1f2f5] leading-[1.35]';
const MG = 'grid grid-cols-[44px_minmax(0,1.3fr)_90px_110px_minmax(0,1.9fr)] gap-2.5 items-center py-2.25 px-3 border-b border-b-[#f1f2f5]';
const DOC = 'grid grid-cols-[28px_minmax(0,1fr)_150px_110px_130px] gap-2.5 items-center py-2.25 px-3 border-b border-b-[#f1f2f5]';
// Thông tin của thẻ dự án (META_*) và dải thông tin đầu trang chi tiết (HERO_*).
const META_S = 'block text-[11.5px] text-muted';
const META_B = 'block text-[13px] font-semibold text-strong mt-0.5';
const HERO_D = 'py-3 px-4 border-l border-l-line first:border-l-0 min-w-0';
const HERO_S = 'block text-[11.5px] text-muted';
const HERO_B = 'block text-[14px] font-semibold text-strong mt-0.75';
// Ô của dòng thời gian; hàng dự án cao hơn hàng tháng.
const TLC = 'border-b border-b-[#f1f2f5] flex items-center min-w-0';
const TLR = TLC + ' min-h-11.5';
// Ô hiển thị giá trị của biểu mẫu (gia hạn, nghiệm thu, báo cáo tuần); RO là ô chỉ đọc.
const FBOX_B = 'border border-line-strong rounded-[10px] py-2 px-2.5 text-[13px] min-h-5 leading-[1.5]';
const FBOX = FBOX_B + ' bg-white text-fg';
const FBOX_RO = FBOX_B + ' bg-bg text-muted';
// Nút chưa bấm được.
const DIM = 'opacity-45 cursor-not-allowed';
// Dòng kiểm tra điều kiện nghiệm thu.
const CK = 'grid grid-cols-[22px_minmax(0,1fr)_minmax(0,1.2fr)] gap-2.5 items-center py-2 px-2.5 border-b border-b-[#f1f2f5] last:border-b-0 text-[13px]';
const CK_I = 'not-italic w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-bold';
const PST = { 'Nháp': CHIP.gray, 'Chờ duyệt': CHIP.blue, 'Đang thực hiện': CHIP.blue, 'Hoàn thành': CHIP.green, 'Đã hủy': CHIP.mute };
const WST = { 'Chưa bắt đầu': CHIP.gray, 'Đang làm': CHIP.blue, 'Chờ duyệt hoàn thành': CHIP.amber, 'Hoàn thành': CHIP.green, 'Ngừng': CHIP.mute };
const HEALTH = {
  good: { label: 'Đúng tiến độ', cls: CHIP.green, bar: '#1746a2', bg: '#e3f4ec', fg: '#0f6b4e' },
  warn: { label: 'Cần chú ý', cls: CHIP.amber, bar: '#c27c0e', bg: '#fdf1dc', fg: '#8a5300' },
  risk: { label: 'Rủi ro cao', cls: CHIP.red, bar: '#a12a2a', bg: '#fde7e7', fg: '#a12a2a' },
  draft: { label: 'Chưa triển khai', cls: CHIP.gray, bar: '#9aa1ad', bg: '#eef0f3', fg: '#4b5563' }
};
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
  return { ...p, due, health: hh.h, rule: hh.rule, hLabel: H.label, hCls: H.cls, hWhy: why, barC: H.bar, bg: H.bg, fg: H.fg, prT: nf(p.pr) + '%', prW: p.pr.toFixed(2) + '%', stCls: PST[p.st], dueC: due === 'Bình thường' ? '#0f6b4e' : due === 'Đã kết thúc' ? '#6b7280' : due === 'Quá hạn' ? '#a12a2a' : '#8a5300' };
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
    { n: String(active.length), l: 'Dự án đang triển khai', f: 'Trạng thái Đang thực hiện', d: I.diamond, bg: '#e8edf8', fg: '#1746a2' },
    { n: avg + '%', l: 'Tiến độ trung bình', f: 'Của ' + active.length + ' dự án đang triển khai', d: I.trend, bg: '#e3f4ec', fg: '#0f6b4e' },
    { n: String(warnN), l: 'Dự án cần chú ý', f: 'Cần chú ý hoặc Rủi ro cao', d: I.clock, bg: '#fdf1dc', fg: '#8a5300' },
    { n: mDone + '/' + mTot, l: 'Việc chi tiết hoàn thành', f: 'Của các dự án đang triển khai', d: I.check, bg: '#eef0f3', fg: '#4b5563' }
  ];
  // drill-down
  const sel = dd === 'both' ? [...L07, ...L09] : dd === 'DA-07' ? L07 : L09;
  const ddProg = dd === 'both' ? (PBY['DA-07'].pr + PBY['DA-09'].pr) / 2 : PBY[dd].pr;
  const cnt = { ALL: sel.length, DONE: sel.filter((w) => w.done).length, OVERDUE: sel.filter((w) => w.over).length, UPCOMING: sel.filter((w) => w.up).length };
  const KG = [
    ['ALL', nf(ddProg) + '%', dd === 'both' ? 'Tiến độ thực tế (trung bình)' : 'Tiến độ thực tế', I.diamond, '#e8edf8', '#1746a2'],
    ['DONE', cnt.DONE + '/' + cnt.ALL, 'Việc chi tiết hoàn thành', I.check, '#e3f4ec', '#0f6b4e'],
    ['OVERDUE', String(cnt.OVERDUE), 'Quá hạn', I.alert, '#fde7e7', '#a12a2a'],
    ['UPCOMING', String(cnt.UPCOMING), 'Sắp hết thời lượng', I.clock, '#fdf1dc', '#8a5300']
  ];
  const KGT = { ALL: 'Tất cả việc chi tiết', DONE: 'Việc chi tiết hoàn thành', OVERDUE: 'Việc chi tiết quá hạn', UPCOMING: 'Việc chi tiết sắp hết thời lượng' };
  const inG = (w) => kg === 'ALL' || (kg === 'DONE' && w.done) || (kg === 'OVERDUE' && w.over) || (kg === 'UPCOMING' && w.up);
  const list = sel.filter(inG).sort((a, b) => PD(a.e) - PD(b.e)).map((w) => ({ pc: w.pc, seq: w.seq, name: w.name, who: w.who, s: FD(w.s), e: FD(w.e), pr: w.pr, st: w.st, stCls: WST[w.st], hasFlag: w.over || w.up, flag: w.over ? 'Quá hạn' : 'Sắp hết thời lượng', flagCls: w.over ? CHIP.red : CHIP.amber }));
  const tr = dd === 'both' ? TR07.map((v, i) => (v + TR09[i]) / 2) : dd === 'DA-07' ? TR07 : TR09;
  const X = (i) => 50 + (i + 0.5) * 95;
  const Y = (v) => 180 - v * 1.6;
  const ddv = {
    note: dd === 'both' ? 'Gộp DA-07 và DA-09' : dd + ' · ' + PBY[dd].name,
    kpis: KG.map(([id, n, l, d, bg, fg]) => ({ n, l, d, bg, fg, on: kg === id, cls: KPI_BTN + (kg === id ? KPI_ON : KPI_OFF), pick: () => setState({ kg: kg === id ? '' : id }) })),
    listOpen: !!kg,
    listTitle: (KGT[kg] || '') + ' · ' + list.length + ' việc, hạn gần lên trước',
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
  const tlRows = PROJECTS.map((p) => { const a = mIdx(p.s) + 2; const b = mIdx(p.e) + 3; return { code: p.code, name: p.name, col: a + ' / ' + b, restCol: b + ' / 24', bg: p.bg, fg: p.fg, prW: p.prW, prT: p.prT, hLabel: p.hLabel, tip: p.code + ' · ' + p.s + ' → ' + p.e + ' · ' + p.hLabel + ' · tiến độ ' + p.prT }; });
  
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
      wrows.push({ cls: WG + ' text-[12.5px] bg-bg font-semibold text-strong [box-shadow:inset_3px_0_0_#1746a2] cursor-pointer hover:bg-[#eef1f6]', toggle: () => setState({ col: { ...col, [w.seq]: !closed } }), seqT: (closed ? '▸ ' : '▾ ') + w.seq, ind: '0px', name: w.name, lead: PTH, sup: '—', from: FD(from), to: FD(to), toC: 'inherit', n: String(Math.round((PD(to) - PD(from)) / 864e5) + 1), who: '— nhóm việc —', prW: avgP.toFixed(1) + '%', barC: '#9aa1ad', prT: Math.round(avgP) + '% (tự động)', st, stCls: WST[st] });
      return;
    }
    if (col[curG]) return;
    const over = w.st !== 'Hoàn thành' && TODAY > PD(w.e);
    wrows.push({ cls: WG + ' text-[12.5px]', toggle: noop, seqT: w.seq, ind: '14px', name: w.name, lead: w.lead, sup: w.sup, from: FD(w.s), to: FD(w.e), toC: over ? '#a12a2a' : 'inherit', n: String(Math.round((PD(w.e) - PD(w.s)) / 864e5) + 1), who: w.who, prW: w.pr + '%', barC: w.pr >= 100 ? '#0f6b4e' : '#1746a2', prT: w.pr + '%' + (over ? ' · quá hạn' : ''), st: w.st, stCls: WST[w.st] });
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
    alloc: PKNL.map((k) => { const t = MEMBERS.reduce((a, m) => a + m.r[k], 0); return { code: KNL[k].code + ' · ' + KNL[k].name, total: t + '%', mark: t === 100 ? '✓' : '≠ 100%', w: Math.min(t, 100) + '%', color: t === 100 ? '#0f6b4e' : '#8a5300' }; })
  };
  const isLd = role === 'ld';
  const act = isLd ? '' : (s.act || '');
  const ghSent = !!s.ghSent;
  const openLeft = L07.filter((w) => w.eff && !w.done);
  const pendN = L07.filter((w) => w.st === 'Chờ duyệt hoàn thành').length;
  const DT = [['ov', 'Tổng quan'], ['wi', 'Việc chi tiết'], ['mem', 'Thành viên – KNL'], ['wr', 'Báo cáo tuần'], ['doc', 'Tài liệu']];
  const wrs = (wrSent ? [{ id: 'w0', week: '30/11 – 06/12', who: 'Phạm Thu Hà', role: 'Chủ trì', body: 'Hoàn thành kịch bản kiểm thử nội bộ; gửi duyệt hoàn thành việc 2.4 và 2.5.', hard: 'Việc 2.6 trễ 4 ngày do máy quét A3 hỏng', prop: 'Không', pp: 67, rev: false, isNew: true }] : []).concat(WRS).map((w) => {
    const r = w.rev || !!rev[w.id];
    return { ...w, cls: 'border rounded-xl py-3 px-3.5 flex flex-col gap-1.5 bg-white' + (w.isNew ? ' border-primary [box-shadow:0_0_0_3px_rgb(23_70_162_/_.08)]' : ' border-line'), rev: r ? 'Đã rà soát' : 'Chưa rà soát', revCls: r ? CHIP.green : CHIP.amber, canRev: isLd && !r, review: () => setState({ rev: { ...rev, [w.id]: true } }) };
  });
  
  const HEAD = {
    ov: { title: 'Tổng quan dự án', sub: 'Danh mục dự án, tiến độ và các dự án cần chú ý · Phòng Tổng hợp, năm 2026.' },
    list: { title: 'Danh sách dự án', sub: cards.length + ' dự án của Phòng Tổng hợp.' },
    det: { title: 'Chi tiết dự án', sub: 'Theo dõi việc chi tiết, thành viên, báo cáo tuần và tài liệu của dự án.' }
  };
  return {
    nav: gvNav('gvproj', tab === 'det' && role === 'ct' ? 'cv' : 'ld'),
    who: tab === 'det' && role === 'ct' ? WHO6.cvHa : WHO6.ld,
    newLabel: tab === 'det' && role === 'ct' ? 'Đề nghị dự án' : 'Giao dự án',
    head: HEAD[tab],
    tabs: [['ov', 'Tổng quan dự án'], ['list', 'Danh sách dự án'], ['det', 'Chi tiết dự án DA-07']].map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id }) })),
    goList: () => setState({ tab: 'list' }),
    isOv: tab === 'ov', isList: tab === 'list', isDet: tab === 'det',
    kpis,
    active: active.map((p) => ({ ...p, open: p.code === 'DA-07' ? openDet : () => setState({ tab: 'list', stf: 'Đang thực hiện' }) })),
    mix: { pct: Math.round(mDone / mTot * 100) + '%', done: mDone, total: mTot, open: mTot - mDone },
    ddOpts: [['DA-07', 'DA-07'], ['DA-09', 'DA-09'], ['both', 'Cả hai (gộp)']].map(([id, label]) => ({ label, on: id === dd, cls: id === dd ? 'on' : '', pick: () => setState({ dd: id }) })),
    dd: ddv,
    closeKg: () => setState({ kg: '' }),
    stf: STF.map(([id, label]) => ({ label, on: id === stf, cls: id === stf ? 'on' : '', pick: () => setState({ stf: id }) })),
    resetF: () => setState({ stf: 'all' }),
    views: [['cards', 'Thẻ'], ['tl', 'Dòng thời gian']].map(([id, label]) => ({ label, on: id === view, cls: id === view ? 'on' : '', pick: () => setState({ view: id }) })),
    isCards: view === 'cards', isTl: view === 'tl', noCards: cards.length === 0,
    cards,
    tlMonths: MONTHS.map((m) => ({ label: m.label, bg: m.on ? '#e8edf8' : '#f9fafb', fg: m.on ? '#1746a2' : '#6b7280', w: m.on ? '700' : '500' })),
    tlRows,
    roles: [['ld', 'Lãnh đạo phòng'], ['ct', 'Chủ trì dự án']].map(([id, label]) => ({ label, on: id === role, cls: id === role ? 'on' : '', pick: () => setState({ role: id, act: '' }) })),
    isLd, isCt: role === 'ct',
    det,
    actLinks: role === 'ct' ? [{ label: 'Báo cáo tiến độ chi tiết', href: '#/GvProjectFlow', cls: 'btn primary' }] : [{ label: 'Hàng chờ hoàn thành việc chi tiết (' + pendN + ')', href: '#/GvProjectFlow', cls: 'btn' }],
    actBtns: role === 'ct'
      ? [{ label: 'Báo cáo tuần', cls: 'btn', go: () => setState({ dt: 'wr', act: '' }) }, { label: 'Xin gia hạn dự án', cls: 'btn' + (act === 'gh' ? ' primary' : ''), go: () => setState({ act: act === 'gh' ? '' : 'gh' }) }, { label: 'Nghiệm thu dự án', cls: 'btn' + (act === 'nt' ? ' primary' : ''), go: () => setState({ act: act === 'nt' ? '' : 'nt' }) }]
      : [{ label: 'Xuất Excel tiến độ', cls: 'btn', go: noop }],
    isGh: act === 'gh', isNt: act === 'nt',
    closeAct: () => setState({ act: '' }),
    gh: {
      sent: ghSent,
      note: ghSent ? 'Dự án đã có hồ sơ gia hạn đang chờ duyệt.' : 'Hạn đề nghị phải sau hạn hiện tại. Mỗi dự án chỉ có một hồ sơ gia hạn đang chờ.',
      btnCls: 'btn primary' + (ghSent ? ' ' + DIM : ''),
      btnLabel: ghSent ? 'Đã gửi' : 'Gửi duyệt',
      send: ghSent ? noop : () => setState({ ghSent: true })
    },
    nt: {
      checks: [
        { k: 'Mọi việc chi tiết đã Hoàn thành', ok: !openLeft.length, v: openLeft.length ? 'Còn ' + openLeft.length + ' việc: ' + openLeft.map((w) => w.seq).join(', ') : 'Đủ' },
        { k: 'Không còn hồ sơ Hoàn thành việc chi tiết đang chờ', ok: !pendN, v: pendN ? pendN + ' hồ sơ chờ duyệt' : 'Không có' },
        { k: 'Có biên bản nghiệm thu', ok: false, v: 'Chưa có tệp' }
      ].map((c) => ({ ...c, mark: c.ok ? '✓' : '!', cls: CK, iCls: CK_I + (c.ok ? ' bg-[#e3f4ec] text-[#0f6b4e]' : ' bg-[#fde7e7] text-[#a12a2a]') })),
      note: 'Còn ' + openLeft.length + ' việc chi tiết chưa hoàn thành.'
    },
    dtabs: DT.map(([id, label]) => ({ label, on: id === dt, cls: id === dt ? 'on' : '', pick: () => setState({ dt: id }) })),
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
  const { nav, who, head, goList, newLabel, tabs, isOv, kpis, active, mix, dd, ddOpts, closeKg, isList, stf, resetF, views, isCards, cards, noCards, isTl, tlMonths, tlRows, isDet, roles, det, actLinks, actBtns, isGh, closeAct, gh, isNt, nt, dtabs, dOv, dWi, isLd, wrows, dMem, dWr, isCt, wrSent, sendWr, wrBtnCls, wrBtnLabel, wrNote, wrs, dDoc, docs } = useGvProjects();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <header className="page-head">
            <div><p className="eyebrow">Giao việc › Dự án · Phòng Tổng hợp</p><h1>{head.title}</h1><p className="sub">{head.sub}</p></div>
            <span className="grow" />
            {" "}
            <button className="btn" type="button" onClick={goList}>Danh sách dự án</button>
            {" "}
            <a className="btn primary" href="#/GvProjectFlow">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {newLabel}
            </a>
          </header>
          <div className="tabs" role="tablist" aria-label="Các màn dự án">
            {(tabs || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
            ))}
          </div>
          {isOv ? (
            <>
              <div className="grid grid-cols-4 gap-3.5">
                {(kpis || []).map((k, i_k) => (
                  <div key={i_k} className={KPI + KPI_OFF}>
                    <span className="w-10 h-10 rounded-xl grid place-items-center flex-none" style={{ background: `${k.bg}`, color: `${k.fg}` }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={k.d} />
                      </svg>
                    </span>
                    <div className="min-w-0"><div className="text-[26px] font-semibold text-strong leading-[1.15] tabular-nums">{k.n}</div><div className="text-[13px] text-[#4b5563]">{k.l}</div><div className="text-[11.5px] text-[#9aa1ad] mt-0.5 leading-[1.35]">{k.f}</div></div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4">
                <section className="card">
                  <div className="card-head mb-1">
                    <h3>Danh mục dự án trọng điểm</h3>
                    <button className="link" type="button" onClick={goList}>Xem tất cả</button>
                  </div>
                  {(active || []).map((p, i_p) => (
                    <div key={i_p} className="grid grid-cols-[minmax(0,1fr)_150px_84px] gap-3.5 items-center py-3 px-0 border-t border-t-line">
                      <div className="min-w-0">
                        <div className="flex gap-2 items-center flex-wrap">
                          <span className="mono font-mono text-[12px] text-primary font-semibold">{p.code}</span>
                          <span className={p.hCls} title={p.hWhy}>● {p.hLabel}</span>
                        </div>
                        <b className="block font-semibold text-[13.5px] text-strong leading-[1.4] mt-0.75">{p.name}</b>
                        <small className="muted">{p.lead} · Hạn {p.e} · {p.done}/{p.total} việc chi tiết</small>
                      </div>
                      <div>
                        <span className={BAR + ' h-2'} title={p.prT}><i className={BAR_I} style={{ width: `${p.prW}`, background: `${p.barC}` }} /></span>
                        <div className="small text-right font-semibold mt-1">{p.prT}</div>
                      </div>
                      <button className="btn sm" type="button" onClick={p.open}>Chi tiết</button>
                    </div>
                  ))}
                </section>
                <section className="card flex flex-col gap-2.5">
                  <h3 className="m-0">Cơ cấu việc chi tiết</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[32px] font-bold text-strong tabular-nums">{mix.pct}</span>
                    <span className="small muted">đã hoàn thành ({mix.done}/{mix.total}, 2 dự án đang triển khai)</span>
                  </div>
                  <span className={BAR + ' h-2.5'} title={`${mix.pct} đã hoàn thành`}><i className="block h-full rounded-full bg-[#0f6b4e]" style={{ width: `${mix.pct}` }} /></span>
                  <ul className="bucket-list m-0">
                    <li>
                      <span><span className="inline-block w-2.25 h-2.25 rounded-[3px] bg-[#0f6b4e] mr-2" />Hoàn thành</span>
                      <span className="num">{mix.done}</span>
                    </li>
                    <li>
                      <span>
                        <span className="inline-block w-2.25 h-2.25 rounded-[3px] bg-[#eef0f3] mr-2 [box-shadow:inset_0_0_0_1px_#c9d0dc]" />
                        Chưa hoàn thành
                      </span>
                      <span className="num">{mix.open}</span>
                    </li>
                  </ul>
                </section>
              </div>
              <section className="card flex flex-col gap-3.5">
                <div className="card-head m-0">
                  <div><h3>Đi sâu vào dự án</h3><small className="muted">{dd.note}</small></div>
                  <div className="segmented grid-cols-[repeat(3,auto)]" role="radiogroup" aria-label="Chọn dự án">
                    {(ddOpts || []).map((o, i_o) => (
                      <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-3.5">
                  {(dd.kpis || []).map((k, i_k) => (
                    <Fragment key={i_k}>
                      {" "}
                      <button className={k.cls} type="button" onClick={k.pick} aria-pressed={k.on}>
                        <span className="w-10 h-10 rounded-xl grid place-items-center flex-none" style={{ background: `${k.bg}`, color: `${k.fg}` }}>
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={k.d} />
                          </svg>
                        </span>
                        <span className="min-w-0"><span className="block text-[26px] font-semibold text-strong leading-[1.15] tabular-nums">{k.n}</span><span className="text-[13px] text-[#4b5563]">{k.l}</span></span>
                      </button>
                      {" "}
                    </Fragment>
                  ))}
                </div>
                {dd.listOpen ? (
                  <div className="p-0 overflow-hidden border border-line rounded-[14px] bg-white min-w-0">
                    <div className="row-between py-2.5 px-3 border-b border-b-line">
                      <b className="text-[13.5px] text-strong">{dd.listTitle}</b>
                      <button className="btn sm" type="button" onClick={closeKg}>Đóng</button>
                    </div>
                    <div className={LI + TH}>
                      <span>Dự án</span>
                      <span>Việc chi tiết</span>
                      <span>Người thực hiện</span>
                      <span>Thời hạn</span>
                      <span>Tiến độ</span>
                      <span>Trạng thái</span>
                    </div>
                    {(dd.list || []).map((w, i_w) => (
                      <div key={i_w} className={LI + ' text-[12.5px]'}>
                        <span className="mono font-mono">{w.pc}</span>
                        <span><small className="muted">{w.seq}.</small> {w.name}</span>
                        <span>{w.who}</span>
                        <span>{w.s} → {w.e}</span>
                        <span>{w.pr}%</span>
                        <span className="flex gap-1 flex-wrap">
                          <span className={w.stCls}>{w.st}</span>
                          {w.hasFlag ? (
                            <span className={w.flagCls}>{w.flag}</span>
                          ) : null}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4">
                  <div className="border border-line rounded-[14px] py-3.5 px-4 bg-white min-w-0">
                    <h4 className="mt-0 mb-2 mx-0 text-[14px] text-strong font-semibold">Tiến độ theo khung năng lực (KNL)</h4>
                    {(dd.knl || []).map((c, i_c) => (
                      <div key={i_c} className={HB} title={c.tip}>
                        <span>{c.name}</span>
                        <span className={BAR + ' h-2'}><i className={BAR_I} style={{ width: `${c.w}` }} /></span>
                        <small className="text-muted text-right tabular-nums">{c.frac}</small>
                        <b className="text-right font-semibold tabular-nums text-strong">{c.pct}</b>
                      </div>
                    ))}
                  </div>
                  <div className="border border-line rounded-[14px] py-3.5 px-4 bg-white min-w-0">
                    <h4 className="mt-0 mb-2 mx-0 text-[14px] text-strong font-semibold">Tiến độ theo thành viên</h4>
                    {(dd.mem || []).map((c, i_c) => (
                      <div key={i_c} className={HB} title={c.tip}>
                        <span>{c.name}</span>
                        <span className={BAR + ' h-2'}><i className={BAR_I} style={{ width: `${c.w}` }} /></span>
                        <small className="text-muted text-right tabular-nums">{c.frac}</small>
                        <b className="text-right font-semibold tabular-nums text-strong">{c.pct}</b>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border border-line rounded-[14px] py-3.5 px-4 bg-white min-w-0">
                  <div className="row-between mb-1.5">
                    <h4 className="m-0 text-[14px] text-strong font-semibold">Xu hướng tiến độ theo tuần</h4>
                    <small className="muted">
                      {"Bảng Tiến độ dự án theo tuần · chụp 07:00 thứ Hai · Tuần 30/11 – 06/12: "}
                      <b className="text-strong">{dd.last}</b>
                    </small>
                  </div>
                  <div className="relative">
                    <svg className="block w-full h-auto" viewBox="0 0 1000 200" role="img" aria-label="Xu hướng tiến độ 10 tuần gần nhất">
                      <path d="M50 20H1000M50 100H1000" stroke="#eceef2" strokeWidth="1" fill="none" />
                      <path d="M50 180H1000" stroke="#c9d0dc" strokeWidth="1" fill="none" />
                      <text x="0" y="24" fontSize="13" fill="#9aa1ad">100%</text>
                      <text x="10" y="104" fontSize="13" fill="#9aa1ad">50%</text>
                      <text x="20" y="184" fontSize="13" fill="#9aa1ad">0%</text>
                      <polyline points={dd.pts} fill="none" stroke="#1746a2" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                      <path d={dd.dots} fill="#1746a2" stroke="#ffffff" strokeWidth="2" />
                    </svg>
                    <div className="absolute top-0 bottom-0 left-[5%] right-0 grid grid-cols-10">
                      {(dd.trend || []).map((t, i_t) => (
                        <span key={i_t} className="block rounded-md hover:bg-[rgb(23_70_162_/_.06)]" title={t.tip} />
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-10 [margin-left:5%] text-[11px] text-muted text-center tabular-nums">
                    {(dd.trend || []).map((t, i_t) => (
                      <span key={i_t}>{t.label}</span>
                    ))}
                  </div>
                </div>
              </section>
            </>
          ) : null}
          {isList ? (
            <>
              <div className="card py-3 px-3.5 flex gap-2.5 items-center flex-wrap">
                <label className="search max-w-80">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                  </svg>
                  <input className="input" placeholder="Tìm mã, tên dự án, Chủ trì…" aria-label="Tìm dự án" readOnly />
                </label>
                <div className="segmented grid-cols-[repeat(4,auto)]" role="radiogroup" aria-label="Lọc theo trạng thái">
                  {(stf || []).map((o, i_o) => (
                    <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                  ))}
                </div>
                <button className="btn sm" type="button" onClick={resetF}>Đặt lại</button>
                {" "}
                <span className="grow" />
                {" "}
                <small className="muted">Kiểu xem</small>
                <div className="segmented two" role="radiogroup" aria-label="Kiểu xem">
                  {(views || []).map((o, i_o) => (
                    <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                  ))}
                </div>
              </div>
              {isCards ? (
                <>
                  <div className="grid grid-cols-2 gap-3.5">
                    {(cards || []).map((c, i_c) => (
                      <article key={i_c} className="card flex flex-col gap-3">
                        <div className="row-between items-start">
                          <div className="min-w-0"><span className="mono font-mono text-[12px] text-primary font-semibold">{c.code}</span><b className="block font-semibold text-[15px] text-strong leading-[1.35] mt-0.5">{c.name}</b></div>
                          <span className={c.hCls} title={c.hWhy}>● {c.hLabel}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2.5 py-2.5 border-t border-t-line border-b border-b-line">
                          <div><span className={META_S}>Chủ trì dự án</span><b className={META_B}>{c.lead}</b></div>
                          <div><span className={META_S}>Đơn vị</span><b className={META_B}>Phòng Tổng hợp</b></div>
                          <div><span className={META_S}>Thời hạn</span><b className={META_B}>{c.e}</b><em className="block not-italic text-[11.5px] text-[#8a5300] mt-0.75" style={{ color: `${c.dueC}` }}>{c.due}</em></div>
                          <div><span className={META_S}>Việc chi tiết</span><b className={META_B}>{c.done}/{c.total} hoàn thành</b></div>
                        </div>
                        <div className="row-between"><span className={c.stCls}>{c.st}</span><b className="small text-strong">{c.prT}</b></div>
                        <span className={BAR + ' h-2'}><i className={BAR_I} style={{ width: `${c.prW}`, background: `${c.barC}` }} /></span>
                        <div className="flex gap-2 justify-end">
                          <button className="btn sm" type="button" onClick={c.open}>Chi tiết</button>
                          {c.canReport ? (
                            <a className="btn sm" href="#/GvProjectFlow">Báo cáo tiến độ</a>
                          ) : null}
                        </div>
                      </article>
                    ))}
                  </div>
                  {noCards ? (
                    <div className="card muted text-center">Không có dự án phù hợp.</div>
                  ) : null}
                </>
              ) : null}
              {isTl ? (
                <div className="grid grid-cols-[240px_repeat(22,minmax(0,1fr))] border border-line rounded-xl bg-white overflow-hidden" role="grid" aria-label="Dòng thời gian dự án từ 01/2026 đến 10/2027">
                  <span className={`${TLC} pl-3 bg-[#f9fafb] text-[12px] text-muted min-h-8.5`}>Dự án</span>
                  {" "}
                  {(tlMonths || []).map((m, i_m) => (
                    <span key={i_m} className={`${TLC} justify-center text-[10.5px] min-h-8.5`} style={{ background: `${m.bg}`, color: `${m.fg}`, fontWeight: `${m.w}` }}>
                      {m.label}
                    </span>
                  ))}
                  {" "}
                  {(tlRows || []).map((r, i_r) => (
                    <Fragment key={i_r}>
                      {" "}
                      <span className={`${TLR} py-0 px-3 text-[13px] gap-2 col-[1]`}>
                        <small className="mono font-mono">{r.code}</small>
                        <span className="whitespace-nowrap overflow-hidden text-ellipsis flex-1">{r.name}</span>
                      </span>
                      {" "}
                      <span className={`${TLR} py-0 px-0.5`} title={r.tip} style={{ gridColumn: `${r.col}` }}>
                        <span className="block w-full h-6 rounded-[7px] relative overflow-hidden text-[11px] leading-6 whitespace-nowrap" style={{ background: `${r.bg}`, color: `${r.fg}` }}>
                          <i className="absolute left-0 top-0 bottom-0 opacity-28" style={{ width: `${r.prW}`, background: `${r.fg}` }} />
                          <b className="relative px-2 font-semibold">{r.hLabel} · {r.prT}</b>
                        </span>
                      </span>
                      {" "}
                      <span className={TLR} style={{ gridColumn: `${r.restCol}` }} />
                      {" "}
                    </Fragment>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
          {isDet ? (
            <>
              <div className="row-between">
                <button className="link" type="button" onClick={goList}>‹ Danh sách dự án</button>
                <div className="flex gap-2 items-center">
                  <small className="muted">Xem trước với vai trò</small>
                  <div className="segmented two max-w-none w-65" role="radiogroup" aria-label="Xem trước với vai trò">
                    {(roles || []).map((o, i_o) => (
                      <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="flex-1 min-w-0">
                  <div className="flex gap-2 items-center"><span className={CHIP.gray}>Dự án</span><span className="mono font-mono text-[12px] text-primary font-semibold">DA-07</span></div>
                  <h2 className="mt-1.5 mb-0 mx-0 text-[22px] text-strong">Số hóa hồ sơ lưu trữ 2026</h2>
                </div>
                <span className={`${CHIP.blue} text-[13px]`}>Đang thực hiện</span>
              </div>
              <div className="grid grid-cols-5 border border-line rounded-[14px] bg-white">
                <div className={HERO_D}><span className={HERO_S}>Chủ trì dự án</span><b className={HERO_B}>Phạm Thu Hà</b></div>
                <div className={HERO_D}><span className={HERO_S}>Thời gian</span><b className={HERO_B}>02/03/2026 – 31/12/2026</b></div>
                <div className={HERO_D}><span className={HERO_S}>Tiến độ thực tế</span><b className={HERO_B}>{det.prT}</b></div>
                <div className={HERO_D}><span className={HERO_S}>Việc chi tiết</span><b className={HERO_B}>{det.done}/{det.total} hoàn thành</b></div>
                <div className={HERO_D}><span className={HERO_S}>Tình trạng tiến độ</span><b className={HERO_B}><span className={`chip bg-[#fdf1dc] ${HERO_S}`} title={det.hWhy}>● Cần chú ý</span></b></div>
              </div>
              <div className="flex gap-2 flex-wrap items-center">
                {(actLinks || []).map((a, i_a) => (
                  <a key={i_a} className={a.cls} href={a.href}>{a.label}</a>
                ))}
                {" "}
                {(actBtns || []).map((a, i_a) => (
                  <button key={i_a} className={a.cls} type="button" onClick={a.go}>{a.label}</button>
                ))}
              </div>
              {isGh ? (
                <section className="card flex flex-col gap-3 border-[#c9d3ea]">
                  <div className="row-between items-start">
                    <div>
                      <h3 className="m-0">Xin gia hạn dự án DA-07</h3>
                      <small className="muted">Hồ sơ “Gia hạn dự án” · Người duyệt: Lãnh đạo phòng Nguyễn Văn An</small>
                    </div>
                    <button className="btn sm" type="button" onClick={closeAct}>Đóng</button>
                  </div>
                  <div className="grid grid-cols-3 gap-y-2.5 gap-x-3.5">
                    <div className="af"><span className="af-label">Hạn hiện tại</span><div className={FBOX_RO}>31/12/2026</div></div>
                    <div className="af"><span className="af-label">Hạn đề nghị *</span><div className={FBOX}>31/01/2027</div></div>
                    <div className="af"><span className="af-label">Số lần đã gia hạn</span><div className={FBOX_RO}>0</div></div>
                    <div className="af col-span-3">
                      <span className="af-label">Lý do *</span>
                      <div className={FBOX}>
                        Việc 2.6 trễ 4 ngày do máy quét A3 hỏng; cần thêm thời gian kiểm thử nội bộ (3.5) và lập hồ sơ nghiệm thu, bàn giao (4.3).
                      </div>
                    </div>
                  </div>
                  {gh.sent ? (
                    <div className="py-2.5 px-3 rounded-xl bg-[#e3f4ec] text-[#0f6b4e] text-[13px] border border-[#b7dcc9]">
                      Đã gửi hồ sơ HS-2026-0415 “Gia hạn dự án” · DA-07, đề nghị hạn 31/01/2027. Đang chờ Lãnh đạo phòng Nguyễn Văn An duyệt.
                    </div>
                  ) : null}
                  <div className="flex justify-end gap-2 items-center">
                    <small className="muted">{gh.note}</small>
                    <button className={gh.btnCls} type="button" onClick={gh.send}>{gh.btnLabel}</button>
                  </div>
                </section>
              ) : null}
              {isNt ? (
                <section className="card flex flex-col gap-3 border-[#c9d3ea]">
                  <div className="row-between items-start">
                    <div>
                      <h3 className="m-0">Nghiệm thu dự án DA-07</h3>
                      <small className="muted">Hồ sơ “Nghiệm thu dự án” · Người duyệt: Lãnh đạo phòng Nguyễn Văn An</small>
                    </div>
                    <button className="btn sm" type="button" onClick={closeAct}>Đóng</button>
                  </div>
                  <div className="grid grid-cols-3 gap-y-2.5 gap-x-3.5">
                    <div className="af col-span-2">
                      <span className="af-label">Sản phẩm bàn giao</span>
                      <div className={FBOX}>Kho hồ sơ số, ứng dụng web tra cứu, quy chế khai thác, biên bản nghiệm thu.</div>
                    </div>
                    <div className="af"><span className="af-label">Biên bản nghiệm thu *</span><div className={FBOX_RO}>Chưa có tệp</div></div>
                  </div>
                  <div className="border border-line rounded-xl overflow-hidden">
                    {(nt.checks || []).map((c, i_c) => (
                      <div key={i_c} className={c.cls}><i className={c.iCls}>{c.mark}</i><span>{c.k}</span><small className="muted">{c.v}</small></div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-2 items-center">
                    <small className="muted">{nt.note}</small>
                    <button className={`btn primary ${DIM}`} type="button" title={nt.note}>Gửi đề nghị nghiệm thu</button>
                  </div>
                </section>
              ) : null}
              <div className="tabs" role="tablist" aria-label="Thẻ chi tiết dự án">
                {(dtabs || []).map((t, i_t) => (
                  <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                ))}
              </div>
              {dOv ? (
                <>
                  <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4">
                    <section className="card flex flex-col gap-2.5">
                      <h3 className="m-0">Thông tin chung</h3>
                      <dl className="kv plain m-0">
                        {(det.info || []).map((x, i_x) => (
                          <div key={i_x}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                        ))}
                      </dl>
                      <div className="row-between small"><span className="muted">Tiến độ thực tế</span><b className="text-strong">{det.prT}</b></div>
                      <span className={BAR + ' h-2'}><i className={BAR_I} style={{ width: `${det.prW}` }} /></span>
                      <p className="small muted m-0">Tính theo số việc chi tiết đã hoàn thành ({det.done}/{det.eff} việc).</p>
                    </section>
                    <section className="card flex flex-col gap-2">
                      <h3 className="m-0">Mục tiêu và phạm vi</h3>
                      {(det.goals || []).map((x, i_x) => (
                        <div key={i_x}><div className="eyebrow font-semibold text-[#4b5563]">{x.k}</div><p className="small m-0 leading-[1.6]">{x.v}</p></div>
                      ))}
                    </section>
                  </div>
                  <section className="card">
                    <div className="card-head"><h3>Khung năng lực của dự án</h3><small className="muted">4 KNL</small></div>
                    <div className="grid grid-cols-4 gap-3">
                      {(det.knl || []).map((c, i_c) => (
                        <div key={i_c} className="border border-line border-l-3 border-l-primary rounded-xl py-3 px-3.5 min-w-0">
                          <small className="mono muted font-semibold font-mono">{c.code} · quy đổi 1</small>
                          <b className="block text-[13.5px] text-strong leading-[1.4] mt-1">{c.name}</b>
                          <small className="muted">{c.people} thành viên tham gia</small>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              ) : null}
              {dWi ? (
                <>
                  <div className="callout warn items-center">
                    <span className="flex-1">
                      Dự án đã được duyệt nên việc chi tiết bị khóa. Muốn thêm, sửa hoặc xóa việc, Lãnh đạo phòng mở lại hồ sơ Đề nghị dự án để Chủ trì điều chỉnh và gửi duyệt lại.
                    </span>
                    {isLd ? (
                      <a className="btn sm" href="#/GvProjectFlow">Mở lại để điều chỉnh</a>
                    ) : null}
                  </div>
                  <div className="card p-0 overflow-hidden">
                    <div className={WG + TH}>
                      <span>STT</span>
                      <span>Nội dung công việc</span>
                      <span>Phòng chủ trì</span>
                      <span>Phòng phối hợp</span>
                      <span>Từ ngày</span>
                      <span>Đến ngày</span>
                      <span className="text-right">Số ngày</span>
                      <span>Nhân sự thực hiện</span>
                      <span>Tiến độ</span>
                      <span>Trạng thái</span>
                    </div>
                    {(wrows || []).map((r, i_r) => (
                      <div key={i_r} className={r.cls} onClick={r.toggle}>
                        <span>{r.seqT}</span>
                        <span style={{ paddingLeft: `${r.ind}` }}>{r.name}</span>
                        <span>{r.lead}</span>
                        <span>{r.sup}</span>
                        <span>{r.from}</span>
                        <span style={{ color: `${r.toC}` }}>{r.to}</span>
                        <span className="text-right">{r.n}</span>
                        <span>{r.who}</span>
                        <span><span className={BAR + ' h-1.5'}><i className={BAR_I} style={{ width: `${r.prW}`, background: `${r.barC}` }} /></span><small className="text-[11px] text-muted">{r.prT}</small></span>
                        <span><span className={r.stCls}>{r.st}</span></span>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
              {dMem ? (
                <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-4">
                  <section className="card p-0 overflow-hidden">
                    <div className="card-head pt-4 pb-0 px-4"><h3>Thành viên dự án</h3><small className="muted">3 thành viên</small></div>
                    <div className={MG + TH}><span>STT</span><span>Họ tên</span><span>Vai trò</span><span>Tham gia từ</span><span>Tỷ lệ theo KNL</span></div>
                    {(det.members || []).map((m, i_m) => (
                      <div key={i_m} className={MG + ' text-[13px]'}>
                        <span className="muted">{m.i}</span>
                        <b className="font-semibold text-strong">{m.name}</b>
                        <span>{m.role}</span>
                        <span>{m.from}</span>
                        <span className="flex gap-1 flex-wrap">
                          {(m.rates || []).map((x, i_x) => (
                            <span key={i_x} className="chip chip-plain">{x}</span>
                          ))}
                        </span>
                      </div>
                    ))}
                  </section>
                  <section className="card">
                    <h3 className="mt-0 mb-2 mx-0">Kiểm tra phân bổ</h3>
                    {(det.alloc || []).map((c, i_c) => (
                      <div key={i_c} className="py-2.25 px-0 border-b [border-bottom-style:dashed] border-b-line">
                        <div className="row-between small mb-1.5">
                          <b>{c.code}</b>
                          <span className="font-semibold" style={{ color: `${c.color}` }}>{c.total} {c.mark}</span>
                        </div>
                        <span className={BAR + ' h-1.5'}><i className={BAR_I} style={{ width: `${c.w}`, background: `${c.color}` }} /></span>
                      </div>
                    ))}
                    <p className="small muted mt-2.5 mb-0 mx-0">
                      Mỗi KNL phải có tổng tỷ lệ bằng 100%. Đổi phân bổ qua hồ sơ Đề nghị dự án được mở lại để điều chỉnh.
                    </p>
                  </section>
                </div>
              ) : null}
              {dWr ? (
                <>
                  {isCt ? (
                    <section className="card border-[#c9d3ea] bg-[#f7f9fd] flex flex-col gap-2.5">
                      <div className="row-between">
                        <h3 className="m-0 text-primary">Gửi báo cáo tuần</h3>
                        <small className="muted">Hạn nộp 17:00 thứ Sáu 04/12</small>
                      </div>
                      <div className="grid grid-cols-[1fr_1fr] gap-2.5">
                        <div className="af"><span className="af-label">Tuần báo cáo</span><div className={FBOX}>30/11/2026 → 06/12/2026 (tuần này)</div></div>
                        <div className="af"><span className="af-label">Tiến độ cá nhân</span><div className={FBOX}>67%</div></div>
                        <div className="af">
                          <span className="af-label">Nội dung báo cáo *</span>
                          <div className={FBOX}>Hoàn thành kịch bản kiểm thử nội bộ; gửi duyệt hoàn thành việc 2.4 và 2.5.</div>
                        </div>
                        <div className="af">
                          <span className="af-label">Khó khăn, vướng mắc *</span>
                          <div className={FBOX}>Việc 2.6 trễ 4 ngày do máy quét A3 hỏng.</div>
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 items-center">
                        {wrSent ? (
                          <span className={CHIP.green}>Đã gửi báo cáo tuần</span>
                        ) : null}
                        <button className={wrBtnCls} type="button" onClick={sendWr}>{wrBtnLabel}</button>
                      </div>
                    </section>
                  ) : null}
                  <section className="card flex flex-col gap-2.5">
                    <div className="row-between"><h3 className="m-0">Báo cáo tuần của dự án</h3><small className="muted">{wrNote}</small></div>
                    {(wrs || []).map((w, i_w) => (
                      <div key={i_w} className={w.cls}>
                        <div className="row-between">
                          <span className="text-[12.5px] font-semibold text-primary">
                            {w.week} · {w.who}{" "}
                            <small className="muted font-normal">({w.role})</small>
                          </span>
                          <span className="flex gap-1.5 items-center">
                            <span className="chip chip-plain">Tiến độ cá nhân {w.pp}%</span>
                            <span className={w.revCls}>{w.rev}</span>
                            {w.canRev ? (
                              <button className="btn sm" type="button" onClick={w.review}>Rà soát</button>
                            ) : null}
                          </span>
                        </div>
                        <p className="small m-0">{w.body}</p>
                        <small className="muted">Khó khăn: {w.hard} · Đề xuất: {w.prop}</small>
                      </div>
                    ))}
                  </section>
                </>
              ) : null}
              {dDoc ? (
                <section className="card p-0 overflow-hidden">
                  <div className="card-head pt-4 pb-1 px-4">
                    <div><h3>Tài liệu dự án</h3><small className="muted">7 tệp</small></div>
                    <a className="btn sm" href="#/GvDocuments">Mở kho tài liệu</a>
                  </div>
                  <div className={DOC + TH}><span /><span>Tên tệp</span><span>Ngăn</span><span>Ngày tải</span><span>Người tải</span></div>
                  {(docs || []).map((d, i_d) => (
                    <div key={i_d} className={DOC + ' text-[13px]'}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
                      </svg>
                      <a href="#">{d.name}</a>
                      <span><span className="chip chip-plain">{d.folder}</span></span>
                      <span>{d.at}</span>
                      <span>{d.by}</span>
                    </div>
                  ))}
                </section>
              ) : null}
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
