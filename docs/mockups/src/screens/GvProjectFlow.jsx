import { Fragment } from "react";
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
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Chip trạng thái theo màu.
const CHIP = {
  blue: 'chip bg-[#e8edf8] text-primary',
  amber: 'chip bg-[#fdf1dc] text-[#8a5300]',
  red: 'chip bg-[#fde7e7] text-[#a12a2a]',
  green: 'chip bg-[#e3f4ec] text-[#0f6b4e]',
  gray: 'chip bg-[#eef0f3] text-[#4b5563]'
};
// Đặt lại phông của nút theo phần tử cha (không có preflight).
const FONT_INH = '[font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit]';
// Nút của 6 bước; ST_NUM là số thứ tự trong nút.
const ST = `flex gap-2 items-center rounded-xl ${FONT_INH} text-inherit text-left cursor-pointer min-w-0`;
const ST_OFF = ' py-2 px-2.5 border-[1.5px] border-line bg-white hover:border-[#b9c6e4]';
const ST_ON = ' py-[7.5px] px-[9.5px] border-2 border-primary bg-[#f7f9fd]';
const ST_NUM = 'w-6 h-6 rounded-full flex-none inline-flex items-center justify-center text-[12px] font-bold';
// Ô hiển thị giá trị của biểu mẫu: thường, chỉ đọc, lỗi, đang sửa được.
const FLD_B = 'border rounded-[10px] py-2 px-2.5 text-[13.5px] min-h-5 leading-[1.5]';
const FLD = {
  def: FLD_B + ' border-line-strong bg-white text-fg',
  ro: FLD_B + ' border-line-strong bg-bg text-muted',
  bad: FLD_B + ' border-[#e8a3a3] bg-white text-fg [box-shadow:0_0_0_2px_rgb(161_42_42_/_.08)]',
  edit: FLD_B + ' border-[#9fb3df] bg-[#fbfcff] text-fg'
};
// Chip chọn nhanh (giá trị, lý do, tiến độ); RCHIP_ON là đang chọn.
const RCHIP = 'inline-flex items-center py-1.25 px-2.5 border rounded-full [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] cursor-pointer text-left';
const RCHIP_OFF = ' border-line-strong bg-white text-fg [font-weight:inherit] hover:border-primary hover:text-primary';
const RCHIP_ON = ' border-primary bg-[#f2f5fc] text-primary font-medium';
// Nút −10 / +10.
const PM = 'min-w-7 h-6.5 py-0 px-1.5 border border-line-strong rounded-lg bg-white text-fg [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] cursor-pointer tabular-nums hover:border-primary hover:text-primary';
// Ô của ma trận thành viên × KNL: tiêu đề, tên thành viên, giá trị, dòng tổng.
const MX = 'flex gap-1.5 py-2 px-2.5 min-h-7.5 min-w-0';
const MX_H = ' justify-center flex-col bg-[#f9fafb] text-[12px] text-[#4b5563] text-center border-b border-b-[#f1f2f5]';
const MX_TH0 = MX + MX_H + ' items-start border-l-0';
const MX_TH = MX + MX_H + ' items-center border-l border-l-[#f1f2f5]';
const MX_NAME = MX + ' justify-start flex-col items-start text-[13px] border-b border-b-[#f1f2f5] border-l-0';
const MX_TD = MX + ' items-center justify-center border-b border-b-[#f1f2f5] border-l border-l-[#f1f2f5]';
const MX_FOOT0 = MX + ' justify-start flex-col items-start text-[13px] border-l-0 border-b-0';
const MX_FOOT = MX + ' items-center justify-center border-l border-l-[#f1f2f5] border-b-0';
const TOT = 'inline-flex items-center gap-1 py-0.5 px-2.5 rounded-full font-semibold text-[12.5px]';
// Hàng của các bảng dạng lưới; hàng tiêu đề thêm TH.
const TH = ' bg-[#f9fafb] text-[#4b5563] font-medium text-[12px]';
const WI = 'grid grid-cols-[56px_minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.1fr)_104px_104px_minmax(0,1fr)] gap-y-0 gap-x-2.5 items-center py-2 px-3 border-b border-b-[#f1f2f5] leading-[1.35]';
const PG = 'grid grid-cols-[48px_minmax(0,2fr)_minmax(0,1fr)_88px_150px_236px_178px] gap-y-0 gap-x-2.5 items-center py-2 px-3 border-b border-b-[#f1f2f5] leading-[1.35]';
const DR = 'grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_72px] gap-2.5 items-center py-2 px-3 border-b border-b-[#f1f2f5] last:border-b-0';
// Dòng kiểm tra hồ sơ ở Bước 6 và dấu tròn đầu dòng.
const CHK = 'grid grid-cols-[22px_minmax(0,1fr)_minmax(0,1.2fr)_auto] gap-2.5 items-center py-2 px-2.5 border-b border-b-[#f1f2f5] text-[13px]';
const CHK_I = 'not-italic w-5 h-5 rounded-full inline-flex items-center justify-center text-[11px] font-bold';
// Nút của tuyến duyệt: xong, đang chờ, trả lại, chưa tới.
const RN_B = 'flex-1 min-w-0 rounded-xl flex flex-col gap-0.5';
const RN_1 = RN_B + ' border-[1.5px] py-2.25 px-3';
const RN = {
  done: RN_1 + ' border-[#b7dcc9] bg-[#f6fbf8]',
  wait: RN_B + ' border-2 border-primary py-[8.5px] px-[11.5px] bg-[#f7f9fd]',
  ret: RN_1 + ' border-[#e8b4b4] bg-[#fff7f7]',
  idle: RN_1 + ' border-line-strong border-dashed bg-white text-[#9aa1ad]'
};
// Mục trong hàng chờ bên trái; Q_ON là đang mở.
const Q = `flex flex-col gap-1 w-full py-3 px-3.5 border-0 border-b border-b-[#f1f2f5] ${FONT_INH} text-inherit text-left cursor-pointer`;
const Q_OFF = ' bg-white hover:bg-[#fafbfc]';
const Q_ON = ' bg-[#f2f5fc] [box-shadow:inset_3px_0_0_#1746a2]';
// Ô ghi nhận xét / lý do.
const RBOX = 'border rounded-[10px] py-2 px-2.5 min-h-10 text-[13px] bg-white leading-[1.5]';
// Thanh báo kết quả (căn dọc đặt riêng từng chỗ).
const OKBAR = 'flex gap-2 py-2.5 px-3 rounded-xl bg-[#e3f4ec] text-[#0f6b4e] text-[13px] border border-[#b7dcc9]';
// Nút chưa bấm được; nút trả lại.
const DIM = 'opacity-45 cursor-not-allowed';
const DANGER = 'text-[#a12a2a] border-[#e8b4b4]';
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
const route = (nodes) => nodes.map((n, i) => ({ ...n, arrow: i > 0, sep: n.watch ? '·' : '→' }));
const GD_NODE = { k: 'Người theo dõi', who: 'Giám đốc Trần Quốc Bảo', st: 'Chỉ xem', cls: RN.idle, watch: true };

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
    return { k, v: v || 'Chưa nhập', req: !!x.req, bad: !!x.bad, err: x.err || '', hasFix: !!x.fix && o.ed, fix: x.fix || noop, fixLabel: x.fixLabel || '', st: x.wide ? 'grid-column: span 2;' : '', cls: FLD[opts ? 'edit' : x.bad ? 'bad' : x.ro ? 'ro' : 'def'], chg: !!x.was && x.was !== v, was: x.was || '', hasOpts: !!opts, opts: (opts || []).map((t) => ({ t, cls: RCHIP + (t === v ? RCHIP_ON : RCHIP_OFF), pick: () => x.set(t) })) };
  };
  return {
    valid: bad === 0, bad,
    steps: STEPS.map((label, i) => {
      const n = i + 1; const on = n === step; const er = errs[i].length > 0 || (n === 6 && bad > 0);
      const ch = (n === 1 && chg1) || (n === 3 && chg3);
      return { n, sm: ch ? 'Đã sửa' : 'Bước ' + n, label: n === 6 && o.mode === 'review' ? 'Kiểm tra & quyết định' : label, on, mark: er ? '!' : n < 6 ? '✓' : '6', cls: ST + (on ? ST_ON : ST_OFF),
        numCls: ST_NUM + (on ? ' bg-primary text-white' : er ? ' bg-[#fde7e7] text-[#a12a2a]' : ' bg-[#e3f4ec] text-[#0f6b4e]'),
        smCls: 'block text-[11px]' + (ch ? ' text-[#8a5300] font-semibold' : ' text-muted'), pick: () => o.setStep(n) };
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
      rows: people.map((p) => ({ name: p.name, role: p.role, cells: KK.map((k) => ({ v: av(k, p.name), ed: o.ed || !!o.edAlloc, cls: MX_TD + (o.base && chgOf(k, p.name) ? ' bg-[#f2f5fc] [box-shadow:inset_0_-2px_0_#1746a2]' : ''), dec: () => o.setAlloc(k, p.name, Math.max(0, av(k, p.name) - 10)), inc: () => o.setAlloc(k, p.name, Math.min(100, av(k, p.name) + 10)) })) })),
      tots: tots.map((t) => ({ v: t + '% ' + (t === 100 ? '✓' : '≠ 100%'), cls: TOT + (t === 100 ? ' bg-[#e3f4ec] text-[#0f6b4e]' : ' bg-[#fde7e7] text-[#a12a2a]') }))
    },
    s4: {
      range: d.s + ' → ' + d.e, end: d.e,
      rows: (() => {
        const rows = []; let gi = -1;
        d.items.forEach((w, idx) => {
          if (w.group) {
            const kids = []; for (let j = idx + 1; j < d.items.length && !d.items[j].group; j++) kids.push(d.items[j]);
            const a = kids.reduce((m, k) => (PD(k.s) < PD(m) ? k.s : m), kids[0].s);
            const b = kids.reduce((m, k) => (PD(k.e) > PD(m) ? k.e : m), kids[0].e);
            rows.push({ cls: WI + ' text-[12.5px] bg-bg font-semibold text-strong [box-shadow:inset_3px_0_0_#1746a2]', seq: w.seq, ind: '0px', name: w.name, lead: PTH, sup: '—', s: a, e: b + ' (tự tính)', eC: 'inherit', eW: '600', who: '— nhóm việc —' });
            gi = idx; return;
          }
          const isOut = PD(w.s) < PD(d.s) || PD(w.e) > PD(d.e);
          rows.push({ cls: WI + ' text-[12.5px]' + (w.isNew ? ' bg-[#f2f5fc]' : isOut ? ' bg-[#fff7f7]' : ''), seq: w.seq, ind: '14px', name: w.name, lead: w.lead, sup: w.sup, s: w.s, e: w.e, eC: isOut ? '#a12a2a' : 'inherit', eW: isOut ? '600' : '400', who: w.who });
        });
        return rows;
      })(),
      hasOut: out.length > 0,
      outMsg: 'Có ' + out.length + ' việc chi tiết nằm ngoài thời hạn dự án (' + d.s + ' → ' + d.e + '): ' + out.map((w) => w.seq + ' ' + w.name).join('; ') + '. Sửa ngày hoặc mở rộng thời hạn ở Bước 1.',
      fix: o.fixOut || noop,
      add: o.addItem || noop,
      addCls: 'btn sm primary' + (o.itemAdded ? ' ' + DIM : '')
    },
    s5: { files, add: o.addFile || noop },
    s6: {
      sum: [
        { k: 'Tên dự án', v: d.name }, { k: 'Thời hạn', v: d.s + ' → ' + d.e }, { k: 'Thành viên', v: people.length + ' người (Chủ trì ' + d.lead + ')' },
        { k: 'Việc chi tiết', v: leaf.length + ' việc trong ' + d.items.filter((w) => w.group).length + ' nhóm' }, { k: 'Kinh phí dự kiến', v: d.budget }, { k: 'Hồ sơ ban đầu', v: d.files.length + ' tệp' }
      ],
      checks: checks.map((c) => ({ ...c, mark: c.ok ? '✓' : '!', bad: !c.ok, cls: CHK + (c.ok ? '' : ' bg-[#fffafa]'), iCls: CHK_I + (c.ok ? ' bg-[#e3f4ec] text-[#0f6b4e]' : ' bg-[#fde7e7] text-[#a12a2a]'), go: () => o.setStep(c.n) })),
      left: bad ? 'Còn ' + bad + ' mục chưa hợp lệ' : 'Hợp lệ, gửi được',
      leftCls: bad ? CHIP.red : CHIP.green
    },
    prevCls: 'btn' + (step === 1 ? ' ' + DIM : ''),
    nextCls: 'btn primary' + (step === 6 ? ' ' + DIM : ''),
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
      ? route([{ k: 'Tạo dự án', who: 'DA-12', st: 'Đang thực hiện', cls: submitted ? RN.done : RN.idle }, { k: 'Thông báo', who: 'Chủ trì, Phối hợp', st: submitted ? 'Đã gửi' : 'Tự động', cls: submitted ? RN.done : RN.idle }])
      : route([
        { k: 'Người gửi', who: 'Lê Minh Tâm', st: submitted ? 'Đã gửi 04/12 10:15' : 'Chưa gửi', cls: submitted ? RN.done : RN.idle },
        { k: 'Người duyệt · Lãnh đạo phòng', who: 'Nguyễn Văn An', st: submitted ? 'Đang chờ duyệt' : 'Chưa tới', cls: submitted ? RN.wait : RN.idle },
        GD_NODE
      ]),
    done: !!submitted,
    doneMsg: submitted === 'ld'
      ? 'Đã giao dự án DA-12, Trạng thái Đang thực hiện. Đã thông báo cho Lê Minh Tâm, Phạm Thu Hà, Đỗ Văn Long.'
      : 'Đã gửi hồ sơ HS-2026-0412 “Đề nghị dự án” · DA-12. Đang chờ Lãnh đạo phòng Nguyễn Văn An duyệt. Theo dõi trong “Hồ sơ của tôi”.',
    canOpen: submitted === 'cv',
    open: () => set({ tab: 'rv', rSel: 'DA-12', rRole: 'ld', rStep: 6, rEdit: false }),
    confirming: crConfirm,
    confirmMsg: isLdCreate ? 'Giao dự án “' + draft.name + '”? Dự án chạy ngay, không qua duyệt.' : 'Gửi hồ sơ “' + draft.name + '” cho Lãnh đạo phòng Nguyễn Văn An duyệt? Sau khi gửi, biểu mẫu khóa cho tới khi được trả lại.',
    cancel: () => set({ crConfirm: false }),
    confirm: () => set({ submitted: cRole, crConfirm: false }),
    submitLabel: isLdCreate ? 'Giao dự án' : 'Gửi duyệt',
    submitCls: 'btn primary' + (wzCreate.valid && !submitted ? '' : ' ' + DIM),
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
    queue: props.map((p) => { const [chip, chipCls] = queueChip(p); return { code: p.code, name: p.name, by: p.by, at: p.at, chip, chipCls, cls: Q + (p.code === rSel ? Q_ON : Q_OFF), pick: () => set({ rSel: p.code, rStep: 1, rConfirm: '', rErr: '', rEdit: false }) }; }),
    p: { code: pCur.code, name: pCur.name, by: pCur.by, at: pCur.at, scale: (pCur.data.others.length + 1) + ' thành viên · ' + pCur.data.items.filter((w) => !w.group).length + ' việc chi tiết · ' + pCur.data.s + ' → ' + pCur.data.e },
    state: fin === 'approved' ? 'Đã duyệt · Đang thực hiện' : fin === 'returned' ? 'Đã trả lại · về Nháp' : 'Chờ Lãnh đạo phòng duyệt',
    stateCls: fin === 'approved' ? CHIP.green : fin === 'returned' ? CHIP.red : CHIP.amber,
    route: route([
      { k: 'Người gửi', who: pCur.by, st: 'Đã gửi ' + pCur.at, cls: RN.done },
      { k: 'Người duyệt · Lãnh đạo phòng', who: 'Nguyễn Văn An', st: fin === 'approved' ? 'Đã duyệt 04/12/2026 10:30' + (diff.length ? ' · ' + diff.length + ' thay đổi' : '') : fin === 'returned' ? 'Đã trả lại 04/12/2026 10:30' : 'Đang chờ duyệt', cls: fin === 'approved' ? RN.done : fin === 'returned' ? RN.ret : RN.wait },
      GD_NODE
    ]),
    isWatch: isGd, showWarn: !isGd,
    warn: 'Duyệt sẽ chuyển dự án sang Đang thực hiện. Trả lại sẽ đưa hồ sơ về Nháp; người đề nghị sửa và gửi lại.',
    hasResult: !!fin,
    resultCls: fin === 'returned' ? 'callout warn' : OKBAR + ' items-start',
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
    reasonT: reason || 'Chưa nhập',
    boxCls: RBOX + (rErr ? ' border-[#e8a3a3]' : ' border-line-strong'),
    chips: RV_REASONS.map((t) => ({ t, cls: RCHIP + (reason === t ? RCHIP_ON : RCHIP_OFF), pick: () => set({ reasons: { ...reasons, [rSel]: t }, rErr: '' }) })),
    clear: () => set({ reasons: { ...reasons, [rSel]: '' } }),
    hasErr: !!rErr, err: rErr,
    canAct: canAct && !rConfirm,
    approveLabel: diff.length ? 'Duyệt với ' + diff.length + ' thay đổi' : 'Duyệt',
    approveCls: 'btn primary' + (wzReview.valid ? '' : ' ' + DIM),
    approve: () => (wzReview.valid ? set({ rConfirm: 'approve', rErr: '' }) : set({ rErr: 'Hồ sơ còn mục chưa hợp lệ sau khi sửa. Sửa ở Bước 3 trước khi duyệt.', rStep: 6, rConfirm: '' })),
    ret: () => (reason ? set({ rConfirm: 'return', rErr: '' }) : set({ rErr: 'Vui lòng nhập lý do trả lại ở Bước 6.', rStep: 6, rConfirm: '' })),
    confirming: canAct && !!rConfirm,
    confirmMsg: rConfirm === 'approve' ? 'Duyệt dự án “' + pCur.name + '”' + (diff.length ? ' với ' + diff.length + ' thay đổi của bạn' : '') + '? Dự án sẽ chuyển sang Đang thực hiện.' : 'Trả lại dự án “' + pCur.name + '”? Người đề nghị phải sửa và gửi lại.' + (diff.length ? ' Thay đổi của bạn không được giữ.' : ''),
    okLabel: rConfirm === 'approve' ? 'Duyệt' : 'Trả lại',
    okCls: rConfirm === 'approve' ? 'btn sm primary' : 'btn sm ' + DANGER,
    cancel: () => set({ rConfirm: '' }),
    confirm: rConfirm === 'approve' ? () => set({ pst: { ...pst, [rSel]: { final: 'approved' } }, rConfirm: '', rErr: '', rEdit: false }) : () => set({ pst: { ...pst, [rSel]: { final: 'returned', reason } }, redits: { ...redits, [rSel]: {} }, rConfirm: '', rEdit: false }),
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
    rows: rowsBase.map((w) => {
      const ed = w.st !== 'Hoàn thành' && w.st !== 'Ngừng';
      const chg = w.sel !== w.saved;
      const over = w.st !== 'Hoàn thành' && TODAY > PD(w.e);
      const canReq = ed && w.saved >= 100 && w.st !== 'Chờ duyệt hoàn thành';
      let note = '—', noteC = '#9aa1ad';
      if (w.st === 'Chờ duyệt hoàn thành') { note = 'Đang chờ Lãnh đạo duyệt'; noteC = '#8a5300'; }
      else if (w.st === 'Hoàn thành') { note = 'Đã hoàn thành'; noteC = '#0f6b4e'; }
      else if (chg && w.sel >= 100) { note = 'Lưu báo cáo trước, rồi gửi duyệt'; noteC = '#6b7280'; }
      return {
        seq: w.seq, name: w.name, who: w.who, e: FD(w.e), eC: over ? '#a12a2a' : 'inherit', st: w.st, stCls: WST[w.st],
        cls: PG + ' text-[12.5px]' + (ed ? '' : ' text-muted') + (chg ? ' bg-[#f2f5fc] [box-shadow:inset_3px_0_0_#1746a2]' : ''), ed, w: w.sel + '%', barC: w.sel >= 100 ? '#0f6b4e' : '#1746a2',
        vT: chg ? w.saved + '→' + w.sel + '%' : w.sel + '%',
        dec: () => set({ prSel: { ...prSel, [w.seq]: Math.max(0, w.sel - 10) }, prMsg: '' }),
        inc: () => set({ prSel: { ...prSel, [w.seq]: Math.min(100, w.sel + 10) }, prMsg: '' }),
        canReq, hasNote: !canReq, note, noteC,
        req: () => set({ wst: { ...wst, [w.seq]: 'Chờ duyệt hoàn thành' }, reqAt: { ...reqAt, [w.seq]: '04/12/2026 ' + (10 + Object.keys(reqAt).length) + ':05' }, prMsg: 'Đã gửi yêu cầu hoàn thành việc “' + w.name + '”: đang chờ Lãnh đạo phòng duyệt.' })
      };
    }),
    hasChanges: changed.length > 0,
    footNote: changed.length ? changed.length + ' việc thay đổi tiến độ chưa lưu.' : 'Việc đã hoàn thành không sửa được tiến độ.',
    undo: () => set({ prSel: {} }),
    saveCls: 'btn sm primary' + (changed.length ? '' : ' ' + DIM),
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
    queue: queueRows.map((w) => { const d = REQ[w.seq]; return { seq: w.seq, name: w.name, by: 'Phạm Thu Hà', at: d ? d.at : (reqAt[w.seq] || 'vừa gửi'), isNew: !d, cls: Q + (w.seq === waSel ? Q_ON : Q_OFF), pick: () => set({ waSel: w.seq, waMode: '', waProg: null, waReason: '', waTry: false }) }; }),
    empty: queueRows.length === 0,
    hasDone: waDone.length > 0,
    done: waDone.map((d) => ({ ...d, cls: d.t === 'Đã duyệt' ? CHIP.green : CHIP.red })),
    hasMsg: !!s.waMsg, msg: s.waMsg || '',
    hasSel: queueRows.length > 0,
    sel: { name: selRow.name, seq: selRow.seq, rid: det.rid, by: det.by, at: det.at, pr: selRow.saved, result: det.result, files: det.files, noFiles: !det.files.length },
    impact: 'Nếu duyệt: việc ' + selRow.seq + ' chuyển Hoàn thành; tiến độ DA-07 tăng từ ' + nf(doneN / 18 * 100) + '% lên ' + nextPct + '% (' + (doneN + 1) + '/18). Nếu trả lại: việc về Đang làm với tiến độ mới bạn nhập.',
    modeNone: waMode === '', modeApprove: waMode === 'approve', modeReturn: waMode === 'return',
    approve: () => set({ waMode: 'approve' }),
    ret: () => set({ waMode: 'return', waTry: false }),
    cancel: () => set({ waMode: '', waProg: null, waReason: '', waNote: '', waTry: false }),
    noteT: waNote || 'Không bắt buộc',
    noteOk: () => set({ waNote: 'Đạt yêu cầu, đúng phạm vi' }),
    confirmApprove: () => set({ wst: { ...wst, [selRow.seq]: 'Hoàn thành' }, prSaved: { ...prSaved, [selRow.seq]: 100 }, waDone: waDone.concat([{ seq: selRow.seq, name: selRow.name, t: 'Đã duyệt' }]), waMode: '', waNote: '', waSel: '', waMsg: 'Đã duyệt: việc ' + selRow.seq + ' “' + selRow.name + '” → Hoàn thành. Tiến độ DA-07: ' + nf(doneN / 18 * 100) + '% → ' + nextPct + '%. Đã thông báo Phạm Thu Hà.' }),
    quick: [50, 80, 90].map((v) => ({ t: v + '%', cls: RCHIP + (waProg === v ? RCHIP_ON : RCHIP_OFF), pick: () => set({ waProg: v }) })),
    pDec: () => set({ waProg: Math.max(0, (waProg === null ? 100 : waProg) - 10) }),
    pInc: () => set({ waProg: waProg === null ? 90 : Math.min(99, waProg + 10) }),
    progT: waProg === null ? 'Chưa nhập' : waProg + '%',
    reasonT: waReason || 'Chưa nhập',
    boxCls: RBOX + (waTry && !waReason ? ' border-[#e8a3a3]' : ' border-line-strong'),
    chips: WA_REASONS.map((t) => ({ t, cls: RCHIP + (waReason === t ? RCHIP_ON : RCHIP_OFF), pick: () => set({ waReason: t }) })),
    hasErr: waTry && !retOk,
    err: waProg === null ? 'Vui lòng nhập tiến độ mới (0–99%).' : 'Vui lòng nhập lý do trả lại.',
    retCls: 'btn ' + DANGER + (retOk ? '' : ' ' + DIM),
    confirmReturn: retOk ? () => set({ wst: { ...wst, [selRow.seq]: 'Đang làm' }, prSaved: { ...prSaved, [selRow.seq]: waProg }, waDone: waDone.concat([{ seq: selRow.seq, name: selRow.name, t: 'Đã trả lại' }]), waMode: '', waProg: null, waReason: '', waSel: '', waTry: false, waMsg: 'Đã trả lại: việc ' + selRow.seq + ' về Đang làm, tiến độ ' + waProg + '%. Phạm Thu Hà nhận thông báo kèm lý do “' + waReason + '”.' }) : () => set({ waTry: true })
  };
  
  // ---------- khung chung
  const HEAD = {
    cr: { title: submitted ? 'Đề nghị dự án · đã gửi' : 'Đề nghị dự án', sub: 'Lập dự án mới của phòng qua 6 bước.' },
    rv: { title: 'Phê duyệt dự án — ' + rSel, sub: isGd ? 'Theo dõi hồ sơ Đề nghị dự án của Phòng Tổng hợp.' : 'Xem hồ sơ Đề nghị dự án, sửa trường được phép nếu cần, rồi duyệt hoặc trả lại.' },
    pr: { title: 'Báo cáo tiến độ chi tiết', sub: 'Cập nhật tiến độ các việc chi tiết của dự án.' },
    wa: { title: 'Duyệt hoàn thành việc chi tiết', sub: queueRows.length + ' yêu cầu chờ duyệt · Nguyễn Văn An (Lãnh đạo phòng)' }
  };
  const isRv = tab === 'rv';
  const wz = isRv ? wzReview : wzCreate;
  const navRole = tab === 'cr' ? cRole : tab === 'rv' ? rRole : tab === 'pr' ? 'cv' : 'ld';
  const inQueue = (tab === 'rv' && !isGd) || tab === 'wa';
  return {
    nav: gvNav(inQueue ? 'gvinbox' : 'gvproj', navRole),
    who: navRole === 'gd' ? WHO6.gd : navRole === 'cv' ? (tab === 'pr' ? WHO6.cvHa : WHO6.cvTam) : WHO6.ld,
    eyebrow: tab === 'rv' && !isGd ? 'Giao việc › Hồ sơ chờ duyệt › Phê duyệt dự án' : tab === 'wa' ? 'Giao việc › Hồ sơ chờ duyệt › Hoàn thành việc chi tiết' : 'Giao việc › Dự án · Phòng Tổng hợp',
    head: HEAD[tab],
    tabs: [['cr', 'Đề nghị dự án'], ['rv', 'Phê duyệt dự án'], ['pr', 'Báo cáo tiến độ chi tiết'], ['wa', 'Duyệt hoàn thành việc chi tiết (' + queueRows.length + ')']].map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => set({ tab: id }) })),
    isWz: tab === 'cr' || tab === 'rv', isCr: tab === 'cr', isRv, isPr: tab === 'pr', isWa: tab === 'wa',
    wzCols: isRv ? '290px minmax(0, 1fr)' : 'minmax(0, 1fr)',
    roleOpts: (isRv ? [['ld', 'Lãnh đạo phòng'], ['gd', 'Giám đốc']] : [['cv', 'Chuyên viên'], ['ld', 'Lãnh đạo phòng']]).map(([id, label]) => {
      const on = isRv ? id === rRole : id === cRole;
      return { label, on, cls: on ? 'on' : '', pick: () => set(isRv ? { rRole: id, rConfirm: '', rErr: '', rEdit: false } : { cRole: id, crConfirm: false }) };
    }),
    wz: {
      ...wz,
      title: isRv ? 'Hồ sơ ' + rSel : (isLdCreate ? 'Giao dự án' : 'Đề nghị dự án') + ' ' + draft.code,
      sub: isRv ? 'Xem lại 6 bước của hồ sơ trước khi quyết định.' : (isLdCreate ? 'Người lập: Nguyễn Văn An · Phòng Tổng hợp' : 'Người lập: Lê Minh Tâm · Phòng Tổng hợp'),
      badge: isRv ? (editing ? 'Đang sửa' : isGd ? 'Chỉ xem' : 'Chế độ duyệt') : submitted ? 'Đã gửi · chỉ xem' : 'Nháp',
      badgeCls: isRv ? (editing ? CHIP.amber : CHIP.blue) : submitted ? CHIP.green : CHIP.gray,
      hasEditBtn: isRv && canAct,
      editing: isRv && editing,
      editLabel: editing ? 'Đóng chế độ sửa' : 'Sửa trước khi duyệt',
      editCls: 'btn sm' + (editing ? '' : ' primary'),
      editToggle: () => set({ rEdit: !editing, rConfirm: '' }),
      isCreate: !isRv, isReview: isRv
    },
    cr, rv, rvd, pr, wa
  };
}

export default function GvProjectFlow() {
  const { nav, who, eyebrow, head, tabs, isWz, wzCols, isRv, rv, roleOpts, wz, cr, rvd, isPr, pr, isWa, wa } = useGvProjectFlow();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <header className="page-head">
            <div><p className="eyebrow">{eyebrow}</p><h1>{head.title}</h1><p className="sub">{head.sub}</p></div>
            <span className="grow" />
            {" "}
            <a className="btn" href="#/GvProjects">Về Danh sách dự án</a>
          </header>
          <div className="tabs" role="tablist" aria-label="Luồng dự án">
            {(tabs || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
            ))}
          </div>
          {isWz ? (
            <div className="grid gap-4 items-start" style={{ gridTemplateColumns: `${wzCols}` }}>
              {isRv ? (
                <aside className="card p-0 overflow-hidden">
                  <div className="pt-3.5 pb-2.5 px-3.5 border-b border-b-line">
                    <b className="text-[14px] text-strong">Phê duyệt dự án</b>
                    <small className="muted block">{rv.qNote}</small>
                  </div>
                  {(rv.queue || []).map((q, i_q) => (
                    <Fragment key={i_q}>
                      {" "}
                      <button className={q.cls} type="button" onClick={q.pick}>
                        <span className="flex gap-1.5 items-center">
                          <span className="mono text-[12px] text-primary font-semibold font-mono">{q.code}</span>
                          <span className={q.chipCls}>{q.chip}</span>
                        </span>
                        <b className="text-[13.5px] font-semibold text-strong leading-[1.35]">{q.name}</b>
                        <small className="text-[12px] text-muted">{q.by} · gửi {q.at}</small>
                      </button>
                      {" "}
                    </Fragment>
                  ))}
                </aside>
              ) : null}
              <div className="flex flex-col gap-3.5 min-w-0">
                <div className="flex justify-end gap-2 items-center">
                  <small className="muted">Xem trước với vai trò</small>
                  <div className="segmented two max-w-none w-70" role="radiogroup" aria-label="Xem trước với vai trò">
                    {(roleOpts || []).map((o, i_o) => (
                      <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </div>
                {isRv ? (
                  <>
                    <section className="card flex flex-col gap-3">
                      <div className="row-between items-start">
                        <div>
                          <span className="mono text-[12px] text-primary font-semibold font-mono">{rv.p.code}</span>
                          <h3 className="mt-0.5 mb-0 mx-0">{rv.p.name}</h3>
                          <small className="muted">Người đề nghị {rv.p.by} · gửi {rv.p.at} · {rv.p.scale}</small>
                        </div>
                        <span className={rv.stateCls}>{rv.state}</span>
                      </div>
                      <div className="flex items-stretch gap-0">
                        {(rv.route || []).map((n, i_n) => (
                          <Fragment key={i_n}>
                            {n.arrow ? (
                              <span className="flex-none w-7 flex items-center justify-center text-[#9aa1ad] text-[16px]">{n.sep}</span>
                            ) : null}
                            <div className={n.cls}><small className="text-[11.5px] text-muted">{n.k}</small><b className="text-[13px] font-semibold text-strong">{n.who}</b><small className="text-[11.5px] text-muted">{n.st}</small></div>
                          </Fragment>
                        ))}
                      </div>
                    </section>
                    {rv.isWatch ? (
                      <div className="callout info"><span>Bạn đang theo dõi hồ sơ này ở chế độ chỉ xem. Người duyệt: Lãnh đạo phòng Nguyễn Văn An.</span></div>
                    ) : null}
                    {rv.showWarn ? (
                      <div className="callout info">{rv.warn}</div>
                    ) : null}
                    {rv.hasResult ? (
                      <div className={rv.resultCls}>{rv.result}</div>
                    ) : null}
                    {rv.hasDiff ? (
                      <section className="card flex flex-col gap-2.5">
                        <div className="row-between">
                          <div><h3 className="m-0">Thay đổi của người duyệt</h3><small className="muted">{rv.diffNote}</small></div>
                          {rv.canDiscard ? (
                            <button className="btn sm" type="button" onClick={rv.discard}>Bỏ thay đổi</button>
                          ) : null}
                        </div>
                        <div className="border border-line rounded-xl overflow-hidden">
                          <div className={DR + TH}><span>Trường</span><span>Trước khi sửa</span><span>Sau khi sửa</span><span /></div>
                          {(rv.diff || []).map((d, i_d) => (
                            <div key={i_d} className={DR + ' text-[13px]'}>
                              <span>{d.k}</span>
                              <span className="text-muted line-through">{d.from}</span>
                              <b className="font-semibold text-primary">{d.to}</b>
                              <button className="link" type="button" onClick={d.go}>Bước {d.step}</button>
                            </div>
                          ))}
                        </div>
                      </section>
                    ) : null}
                  </>
                ) : null}
                <section className="card flex flex-col gap-3.5">
                  <div className="row-between">
                    <div><h3 className="m-0">{wz.title}</h3><small className="muted">{wz.sub}</small></div>
                    <span className="flex gap-2 items-center">
                      {wz.hasEditBtn ? (
                        <button className={wz.editCls} type="button" onClick={wz.editToggle}>{wz.editLabel}</button>
                      ) : null}
                      <span className={wz.badgeCls}>{wz.badge}</span>
                    </span>
                  </div>
                  {wz.editing ? (
                    <div className="callout info">
                      Được sửa trước khi duyệt: Ngày kết thúc, Kinh phí dự kiến (Bước 1) và tỷ lệ thành viên theo KNL (Bước 3). Thay đổi lưu vào lịch sử hồ sơ cùng quyết định duyệt.
                    </div>
                  ) : null}
                  <div className="grid grid-cols-6 gap-1.5 pb-3 border-b border-b-line" role="tablist" aria-label="Các bước">
                    {(wz.steps || []).map((s, i_s) => (
                      <button key={i_s} className={s.cls} type="button" role="tab" aria-selected={s.on} onClick={s.pick}>
                        <span className={s.numCls}>{s.mark}</span>
                        <span className="min-w-0"><small className={s.smCls}>{s.sm}</small><b className="block text-[12.5px] font-semibold text-strong leading-[1.3]">{s.label}</b></span>
                      </button>
                    ))}
                  </div>
                  {wz.hasErr ? (
                    <div className="callout warn flex-col gap-0.5">
                      <b>{wz.errTitle}</b>
                      {(wz.errs || []).map((e, i_e) => (
                        <span key={i_e}>• {e}</span>
                      ))}
                    </div>
                  ) : null}
                  {wz.isS1 ? (
                    <>
                      <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                        {(wz.s1.fields || []).map((f, i_f) => (
                          <div key={i_f} className="af" style={css(f.st)}>
                            <span className="af-label">
                              {f.k}
                              {f.req ? (
                                <>
                                  {" "}
                                  <span className="text-[#a12a2a]">*</span>
                                </>
                              ) : null}
                              {f.chg ? (
                                <>
                                  {" "}
                                  <span className={CHIP.blue + ' text-[11px] ml-1'}>Đã sửa</span>
                                </>
                              ) : null}
                            </span>
                            <div className={f.cls}>{f.v}</div>
                            {f.chg ? (
                              <small className="muted">Trước khi sửa: {f.was}</small>
                            ) : null}
                            {f.hasOpts ? (
                              <div className="flex gap-2 flex-wrap items-center">
                                {(f.opts || []).map((o, i_o) => (
                                  <button key={i_o} className={o.cls} type="button" onClick={o.pick}>{o.t}</button>
                                ))}
                              </div>
                            ) : null}
                            {f.bad ? (
                              <span className="flex gap-2 items-center">
                                <span className="text-[12px] text-[#a12a2a]">{f.err}</span>
                                {f.hasFix ? (
                                  <button className="btn sm" type="button" onClick={f.fix}>{f.fixLabel}</button>
                                ) : null}
                              </span>
                            ) : null}
                          </div>
                        ))}
                      </div>
                      <p className="text-[12px] font-semibold text-[#4b5563] tracking-[.02em] uppercase mt-1 mb-0 mx-0">Thông tin bổ sung theo loại dự án</p>
                      <div className="grid-cols-3 grid gap-y-3 gap-x-4">
                        {(wz.s1.extra || []).map((f, i_f) => (
                          <div key={i_f} className="af"><span className="af-label">{f.k}</span><div className={FLD.def}>{f.v}</div></div>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {wz.isS2 ? (
                    <>
                      <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                        <div className="af">
                          <span className="af-label">Chủ trì <span className="text-[#a12a2a]">*</span></span>
                          <div className={FLD.def}>{wz.s2.lead}</div>
                          <small className="muted">Chủ trì báo cáo tiến độ và báo hoàn thành dự án.</small>
                        </div>
                        <div className="af">
                          <span className="af-label">Thêm Phối hợp</span>
                          <div className="flex gap-2 flex-wrap items-center">
                            {(wz.s2.avail || []).map((a, i_a) => (
                              <button key={i_a} className="inline-flex items-center gap-1.5 py-1.5 px-3 border border-dashed border-[#b9c6e4] rounded-full bg-[#f7f9fd] text-primary [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[13px] cursor-pointer" type="button" onClick={a.add}>+ {a.name}</button>
                            ))}
                            {wz.s2.noAvail ? (
                              <small className="muted">Đã thêm hết chuyên viên của phòng.</small>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-wrap items-center">
                        {(wz.s2.people || []).map((p, i_p) => (
                          <span key={i_p} className="inline-flex gap-2 items-center py-1.5 pr-2 pl-3 border border-line-strong rounded-full bg-white text-[13px]">
                            <b className="font-semibold">{p.name}</b>
                            <small className="text-muted">{p.role}</small>
                            {p.rm ? (
                              <button className="w-5.5 h-5.5 border-0 rounded-full bg-[#eef0f3] text-[#4b5563] cursor-pointer [font-family:inherit] [font-weight:inherit] [font-style:inherit] text-[13px] leading-none p-0 hover:bg-[#fde7e7] hover:text-[#a12a2a]" type="button" aria-label="Bỏ thành viên" onClick={p.remove}>×</button>
                            ) : null}
                          </span>
                        ))}
                      </div>
                      {wz.s2.hasWarn ? (
                        <div className="text-[12px] text-[#a12a2a]">{wz.s2.warn}</div>
                      ) : null}
                    </>
                  ) : null}
                  {wz.isS3 ? (
                    <>
                      <div className="row-between">
                        <div className="flex gap-1.5 flex-wrap">
                          {(wz.s3.cols || []).map((c, i_c) => (
                            <span key={i_c} className={CHIP.blue}>{c.code} · {c.name}</span>
                          ))}
                        </div>
                        <small className="muted">4 KNL cố định theo loại dự án</small>
                      </div>
                      <b className="text-[13px] text-strong">Ma trận tỷ lệ thành viên theo KNL (mỗi cột phải bằng 100%)</b>
                      <div className="grid border border-line rounded-xl overflow-hidden bg-white grid-cols-[220px_repeat(4,minmax(0,1fr))]">
                        <span className={MX_TH0}>Thành viên</span>
                        {" "}
                        {(wz.s3.cols || []).map((c, i_c) => (
                          <span key={i_c} className={MX_TH}><b className="mono font-mono">{c.code}</b><small className="text-[11px] text-muted leading-[1.3]">{c.name}</small></span>
                        ))}
                        {" "}
                        {(wz.s3.rows || []).map((r, i_r) => (
                          <Fragment key={i_r}>
                            {" "}
                            <span className={MX_NAME}><b>{r.name}</b><small className="text-[11.5px] text-muted">{r.role}</small></span>
                            {" "}
                            {(r.cells || []).map((x, i_x) => (
                              <span key={i_x} className={x.cls}>
                                {x.ed ? (
                                  <button className={PM} type="button" aria-label="Giảm 10" onClick={x.dec}>−10</button>
                                ) : null}
                                <span className="min-w-10 text-center font-semibold tabular-nums">{x.v}%</span>
                                {x.ed ? (
                                  <button className={PM} type="button" aria-label="Tăng 10" onClick={x.inc}>+10</button>
                                ) : null}
                              </span>
                            ))}
                            {" "}
                          </Fragment>
                        ))}
                        {" "}
                        <span className={MX_FOOT0}><b>Tổng theo KNL</b></span>
                        {" "}
                        {(wz.s3.tots || []).map((t, i_t) => (
                          <span key={i_t} className={MX_FOOT}><span className={t.cls}>{t.v}</span></span>
                        ))}
                      </div>
                      <small className="muted">Tổng mỗi cột phải bằng 100%; Chủ trì phải có tỷ lệ lớn hơn 0 ở ít nhất một KNL.</small>
                      {" "}
                    </>
                  ) : null}
                  {wz.isS4 ? (
                    <>
                      <div className="row-between">
                        <small className="muted">Thời hạn dự án {wz.s4.range} · ngày của nhóm việc tính tự động</small>
                        {wz.ed ? (
                          <span className="flex gap-2">
                            <button className="btn sm" type="button">+ Thêm nhóm việc</button>
                            <button className={wz.s4.addCls} type="button" onClick={wz.s4.add}>+ Thêm việc chi tiết</button>
                          </span>
                        ) : null}
                      </div>
                      <div className="border border-line rounded-xl overflow-hidden">
                        <div className={WI + TH}>
                          <span>STT</span>
                          <span>Nội dung công việc</span>
                          <span>Phòng chủ trì</span>
                          <span>Phòng phối hợp</span>
                          <span>Từ ngày</span>
                          <span>Đến ngày</span>
                          <span>Nhân sự thực hiện</span>
                        </div>
                        {(wz.s4.rows || []).map((w, i_w) => (
                          <div key={i_w} className={w.cls}>
                            <span>{w.seq}</span>
                            <span style={{ paddingLeft: `${w.ind}` }}>{w.name}</span>
                            <span>{w.lead}</span>
                            <span>{w.sup}</span>
                            <span>{w.s}</span>
                            <span style={{ color: `${w.eC}`, fontWeight: `${w.eW}` }}>{w.e}</span>
                            <span>{w.who}</span>
                          </div>
                        ))}
                      </div>
                      {wz.s4.hasOut ? (
                        <div className="callout warn items-center">
                          <span className="flex-1">{wz.s4.outMsg}</span>
                          {wz.ed ? (
                            <button className="btn sm" type="button" onClick={wz.s4.fix}>Sửa Đến ngày thành {wz.s4.end}</button>
                          ) : null}
                        </div>
                      ) : null}
                    </>
                  ) : null}
                  {wz.isS5 ? (
                    <div className="af">
                      <span className="af-label">Tệp đính kèm</span>
                      <div className="flex gap-2 flex-wrap items-center">
                        {(wz.s5.files || []).map((f, i_f) => (
                          <span key={i_f} className="inline-flex gap-2 items-center py-1.5 px-2.5 border border-line-strong rounded-[10px] bg-white text-[13px]">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
                            </svg>
                            {f.name}
                            <small className="muted">{f.size}</small>
                          </span>
                        ))}
                        {wz.ed ? (
                          <button className="inline-flex items-center gap-1.5 py-1.5 px-3 border border-dashed border-[#b9c6e4] rounded-full bg-[#f7f9fd] text-primary [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[13px] cursor-pointer" type="button" onClick={wz.s5.add}>+ Đính kèm</button>
                        ) : null}
                      </div>
                      <small className="muted">Tệp lưu vào ngăn “Hồ sơ ban đầu” trong Tài liệu của dự án.</small>
                    </div>
                  ) : null}
                  {wz.isS6 ? (
                    <>
                      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-4">
                        <dl className="kv plain m-0 [align-content:start]">
                          {(wz.s6.sum || []).map((x, i_x) => (
                            <div key={i_x}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                          ))}
                        </dl>
                        <div className="border border-line rounded-xl overflow-hidden">
                          <div className="row-between py-2 px-2.5 bg-[#f9fafb] border-b border-b-line">
                            <b className="text-[13px]">Kiểm tra hồ sơ</b>
                            <span className={wz.s6.leftCls}>{wz.s6.left}</span>
                          </div>
                          {(wz.s6.checks || []).map((c, i_c) => (
                            <div key={i_c} className={c.cls}>
                              <i className={c.iCls}>{c.mark}</i>
                              <span>{c.k}</span>
                              <small className="muted">{c.v}</small>
                              {c.bad ? (
                                <button className="link" type="button" onClick={c.go}>Sửa ở Bước {c.n}</button>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </div>
                      {wz.isCreate ? (
                        <>
                          <div className="af">
                            <span className="af-label">{cr.routeTitle}</span>
                            <div className="flex items-stretch gap-0">
                              {(cr.route || []).map((n, i_n) => (
                                <Fragment key={i_n}>
                                  {n.arrow ? (
                                    <span className="flex-none w-7 flex items-center justify-center text-[#9aa1ad] text-[16px]">{n.sep}</span>
                                  ) : null}
                                  <div className={n.cls}><small className="text-[11.5px] text-muted">{n.k}</small><b className="text-[13px] font-semibold text-strong">{n.who}</b><small className="text-[11.5px] text-muted">{n.st}</small></div>
                                </Fragment>
                              ))}
                            </div>
                          </div>
                          {cr.done ? (
                            <div className={OKBAR + ' items-center'}>
                              <span className="flex-1">{cr.doneMsg}</span>
                              {cr.canOpen ? (
                                <button className="btn sm" type="button" onClick={cr.open}>Mở ở Phê duyệt dự án</button>
                              ) : null}
                            </div>
                          ) : null}
                          {cr.confirming ? (
                            <div className="flex gap-2.5 items-center py-2.5 px-3 border border-[#c9d3ea] rounded-xl bg-[#f7f9fd] text-[13px]">
                              <span className="flex-1">{cr.confirmMsg}</span>
                              <button className="btn sm" type="button" onClick={cr.cancel}>Hủy</button>
                              <button className="btn sm primary" type="button" onClick={cr.confirm}>{cr.submitLabel}</button>
                            </div>
                          ) : null}
                          <div className="flex justify-end gap-2 items-center">
                            <small className="muted">{cr.btnNote}</small>
                            <button className="btn" type="button" onClick={cr.saveDraft}>{cr.draftLabel}</button>
                            <button className={cr.submitCls} type="button" onClick={cr.submit}>{cr.submitLabel}</button>
                          </div>
                        </>
                      ) : null}
                      {wz.isReview ? (
                        <>
                          {rvd.showReason ? (
                            <div className="af">
                              <span className="af-label">Nhận xét / Lý do trả lại <small className="muted font-normal">(bắt buộc khi Trả lại)</small></span>
                              <div className={rvd.boxCls}>{rvd.reasonT}</div>
                              <div className="flex gap-2 flex-wrap items-center">
                                <small className="muted">Chọn nhanh:</small>
                                {(rvd.chips || []).map((c, i_c) => (
                                  <button key={i_c} className={c.cls} type="button" onClick={c.pick}>{c.t}</button>
                                ))}
                                <button className="link" type="button" onClick={rvd.clear}>Xóa</button>
                              </div>
                              {rvd.hasErr ? (
                                <span className="text-[12px] text-[#a12a2a]">{rvd.err}</span>
                              ) : null}
                            </div>
                          ) : null}
                          {rvd.confirming ? (
                            <div className="flex gap-2.5 items-center py-2.5 px-3 border border-[#c9d3ea] rounded-xl bg-[#f7f9fd] text-[13px]">
                              <span className="flex-1">{rvd.confirmMsg}</span>
                              <button className="btn sm" type="button" onClick={rvd.cancel}>Hủy</button>
                              <button className={rvd.okCls} type="button" onClick={rvd.confirm}>{rvd.okLabel}</button>
                            </div>
                          ) : null}
                          {rvd.canAct ? (
                            <div className="flex justify-end gap-2">
                              <button className={'btn ' + DANGER} type="button" onClick={rvd.ret}>Trả lại</button>
                              <button className={rvd.approveCls} type="button" onClick={rvd.approve}>{rvd.approveLabel}</button>
                            </div>
                          ) : null}
                          {rvd.watch ? (
                            <p className="small muted m-0 text-right">{rvd.watchMsg}</p>
                          ) : null}
                        </>
                      ) : null}
                    </>
                  ) : null}
                  <div className="row-between border-t border-t-line pt-3">
                    <button className={wz.prevCls} type="button" onClick={wz.prev}>‹ Quay lại</button>
                    {" "}
                    <small className="muted">{wz.navNote}</small>
                    {" "}
                    <button className={wz.nextCls} type="button" onClick={wz.next}>Tiếp ›</button>
                  </div>
                </section>
              </div>
            </div>
          ) : null}
          {isPr ? (
            <>
              <div className="row-between items-start">
                <div>
                  <a className="link" href="#/GvProjects">‹ Chi tiết dự án</a>
                  <h2 className="mt-1.5 mb-0 mx-0 text-[20px] text-strong">DA-07 — Số hóa hồ sơ lưu trữ 2026</h2>
                  <small className="muted">Chủ trì: Phạm Thu Hà · 18 việc chi tiết</small>
                </div>
                <div className="text-right">
                  <small className="muted">Tiến độ dự án hiện tại</small>
                  <div className="text-[24px] font-bold text-strong tabular-nums">{pr.proj}</div>
                  <small className="muted">{pr.projNote}</small>
                </div>
              </div>
              <div className="callout info">Việc đạt 100% cần gửi duyệt hoàn thành để Lãnh đạo phòng xác nhận.</div>
              {pr.hasMsg ? (
                <div className={OKBAR + ' items-start'}>{pr.msg}</div>
              ) : null}
              <div className="card p-0 overflow-hidden">
                <div className={PG + TH}>
                  <span>STT</span>
                  <span>Nội dung công việc</span>
                  <span>Nhân sự thực hiện</span>
                  <span>Đến ngày</span>
                  <span>Trạng thái</span>
                  <span>Tiến độ</span>
                  <span>Hoàn thành</span>
                </div>
                {(pr.rows || []).map((r, i_r) => (
                  <div key={i_r} className={r.cls}>
                    <span>{r.seq}</span>
                    <span>{r.name}</span>
                    <span>{r.who}</span>
                    <span style={{ color: `${r.eC}` }}>{r.e}</span>
                    <span><span className={r.stCls}>{r.st}</span></span>
                    {" "}
                    <span className="flex gap-1.5 items-center">
                      {r.ed ? (
                        <button className={PM} type="button" aria-label="Giảm 10" onClick={r.dec}>−10</button>
                      ) : null}
                      <span className="flex-1 h-2 rounded-full bg-[#eef0f3] overflow-hidden min-w-12.5" title={r.vT}><i className="block h-full rounded-full bg-primary" style={{ width: `${r.w}`, background: `${r.barC}` }} /></span>
                      {r.ed ? (
                        <button className={PM} type="button" aria-label="Tăng 10" onClick={r.inc}>+10</button>
                      ) : null}
                      <b className="min-w-10 text-center font-semibold tabular-nums">{r.vT}</b>
                    </span>
                    {" "}
                    <span>
                      {r.canReq ? (
                        <button className="btn sm" type="button" onClick={r.req}>Gửi duyệt hoàn thành</button>
                      ) : null}
                      {r.hasNote ? (
                        <small style={{ color: `${r.noteC}` }}>{r.note}</small>
                      ) : null}
                    </span>
                  </div>
                ))}
                <div className="row-between py-3 px-3.5 bg-[#fbfbfc]">
                  <small className="muted">{pr.footNote}</small>
                  <span className="flex gap-2">
                    {pr.hasChanges ? (
                      <button className="btn sm" type="button" onClick={pr.undo}>Bỏ thay đổi</button>
                    ) : null}
                    <button className={pr.saveCls} type="button" onClick={pr.save}>Lưu báo cáo</button>
                  </span>
                </div>
              </div>
            </>
          ) : null}
          {isWa ? (
            <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
              <aside className="card p-0 overflow-hidden">
                <div className="pt-3.5 pb-2.5 px-3.5 border-b border-b-line">
                  <b className="text-[14px] text-strong">Chờ duyệt</b>
                  <small className="muted block">{wa.qNote}</small>
                </div>
                {(wa.queue || []).map((q, i_q) => (
                  <button key={i_q} className={q.cls} type="button" onClick={q.pick}>
                    <span className="flex gap-1.5 items-center">
                      <span className={CHIP.gray}>DA-07 · {q.seq}</span>
                      {q.isNew ? (
                        <span className={CHIP.blue}>mới</span>
                      ) : null}
                    </span>
                    <b className="text-[13.5px] font-semibold text-strong leading-[1.35]">{q.name}</b>
                    <small className="text-[12px] text-muted">{q.by} · {q.at}</small>
                  </button>
                ))}
                {wa.empty ? (
                  <p className="small muted m-0 p-3.5">Không còn yêu cầu hoàn thành việc chi tiết nào chờ duyệt.</p>
                ) : null}
                {wa.hasDone ? (
                  <div className="py-2.5 px-3.5 border-t border-t-line">
                    <small className="muted">Đã xử lý hôm nay</small>
                    {(wa.done || []).map((d, i_d) => (
                      <div key={i_d} className="row-between small py-1 px-0"><span>{d.seq} · {d.name}</span><span className={d.cls}>{d.t}</span></div>
                    ))}
                  </div>
                ) : null}
              </aside>
              <div className="flex flex-col gap-3.5 min-w-0">
                {wa.hasMsg ? (
                  <div className={OKBAR + ' items-start'}>{wa.msg}</div>
                ) : null}
                {wa.hasSel ? (
                  <section className="card flex flex-col gap-3">
                    <div className="row-between items-start">
                      <div>
                        <h3 className="m-0">{wa.sel.name}</h3>
                        <small className="muted">Yêu cầu {wa.sel.rid} · việc chi tiết {wa.sel.seq} · DA-07 Số hóa hồ sơ lưu trữ 2026</small>
                      </div>
                      <a className="btn sm" href="#/GvProjects">Xem chi tiết dự án</a>
                    </div>
                    <dl className="kv grid-cols-[1fr] m-0">
                      <div><dt>Người gửi</dt><dd>{wa.sel.by} (Chủ trì dự án)</dd></div>
                      <div><dt>Thời điểm gửi</dt><dd>{wa.sel.at}</dd></div>
                      <div><dt>Tiến độ hiện tại</dt><dd>{wa.sel.pr}%</dd></div>
                      <div><dt>Kết quả thực hiện</dt><dd className="font-normal">{wa.sel.result}</dd></div>
                      <div>
                        <dt>Minh chứng</dt>
                        <dd>
                          <span className="flex gap-2 flex-wrap items-center">
                            {(wa.sel.files || []).map((f, i_f) => (
                              <a key={i_f} className="inline-flex gap-2 items-center py-1.5 px-2.5 border border-line-strong rounded-[10px] bg-white text-[13px]" href="#">{f}</a>
                            ))}
                            {wa.sel.noFiles ? (
                              <small className="muted">Không có tệp đính kèm</small>
                            ) : null}
                          </span>
                        </dd>
                      </div>
                    </dl>
                    <div className="border border-dashed border-[#c9d3ea] rounded-xl py-2.5 px-3 text-[13px] bg-[#fbfcfe] leading-[1.55]">{wa.impact}</div>
                    {wa.modeNone ? (
                      <div className="flex justify-end gap-2 items-center">
                        <button className={'btn ' + DANGER} type="button" onClick={wa.ret}>Trả lại</button>
                        <button className="btn primary" type="button" onClick={wa.approve}>Duyệt</button>
                      </div>
                    ) : null}
                    {wa.modeApprove ? (
                      <div className="border-t border-t-line pt-3 flex flex-col gap-2.5">
                        <div className="af">
                          <span className="af-label">Nhận xét (tùy chọn)</span>
                          <div className={RBOX + ' border-line-strong'}>{wa.noteT}</div>
                          <div className="flex gap-2 flex-wrap items-center"><button className={RCHIP + RCHIP_OFF} type="button" onClick={wa.noteOk}>Đạt yêu cầu, đúng phạm vi</button></div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button className="btn" type="button" onClick={wa.cancel}>Hủy</button>
                          <button className="btn primary" type="button" onClick={wa.confirmApprove}>Xác nhận duyệt</button>
                        </div>
                      </div>
                    ) : null}
                    {wa.modeReturn ? (
                      <div className="border-t border-t-line pt-3 flex flex-col gap-2.5">
                        <div className="af">
                          <span className="af-label">Tiến độ mới (0–99%) <span className="text-[#a12a2a]">*</span></span>
                          <div className="max-w-115 flex gap-1.5 items-center">
                            {(wa.quick || []).map((o, i_o) => (
                              <button key={i_o} className={o.cls} type="button" onClick={o.pick}>{o.t}</button>
                            ))}
                            <button className={PM} type="button" onClick={wa.pDec}>−10</button>
                            <b className="min-w-19 text-center font-semibold tabular-nums">{wa.progT}</b>
                            <button className={PM} type="button" onClick={wa.pInc}>+10</button>
                          </div>
                        </div>
                        <div className="af">
                          <span className="af-label">Lý do trả lại <span className="text-[#a12a2a]">*</span></span>
                          <div className={wa.boxCls}>{wa.reasonT}</div>
                          <div className="flex gap-2 flex-wrap items-center">
                            {(wa.chips || []).map((c, i_c) => (
                              <button key={i_c} className={c.cls} type="button" onClick={c.pick}>{c.t}</button>
                            ))}
                          </div>
                        </div>
                        {wa.hasErr ? (
                          <span className="text-right text-[12px] text-[#a12a2a]">{wa.err}</span>
                        ) : null}
                        <div className="flex justify-end gap-2">
                          <button className="btn" type="button" onClick={wa.cancel}>Hủy</button>
                          <button className={wa.retCls} type="button" onClick={wa.confirmReturn}>Xác nhận trả lại</button>
                        </div>
                      </div>
                    ) : null}
                  </section>
                ) : null}
              </div>
            </div>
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
