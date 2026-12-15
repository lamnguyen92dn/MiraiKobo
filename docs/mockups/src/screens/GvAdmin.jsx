import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, HelpTip, ConfirmDialog, EmptyState, SearchInput, Toast, Icon, IC } from "../shared/ui.jsx";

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
const INI = { 'Phạm Thu Hà': 'PH', 'Đỗ Văn Long': 'ĐL', 'Lê Minh Tâm': 'LT', 'Nguyễn Văn An': 'NA', 'Vũ Thị Lan': 'VL', 'Trần Quốc Bảo': 'TB', 'Trần Minh Quân': 'TQ', 'Hoàng Gia Huy': 'HH', 'Hệ thống': 'HT' };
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
const trCls = (on, dim) => 'clickable' + (on ? ' [&>td]:bg-primary-50' : '') + (dim ? ' text-muted' : '');
const tdOn = (on) => (on ? 'shadow-[inset_2px_0_0_var(--primary)]' : '');
// Số căn phải.
const NUM = 'text-right tabular-nums';
// Mã kỹ thuật.
const CODE = 'font-mono text-xs text-subtle';
// Ảnh đại diện nhỏ và người (ảnh + tên).
const AV = 'w-6 h-6 rounded-full bg-primary-100 text-primary text-xs font-semibold inline-flex items-center justify-center flex-none';
const WHO = 'flex items-center gap-2 min-w-0';
// Mục menu quản trị.
const MI = 'w-full flex items-center h-8 px-2 border-0 rounded-md [font-family:inherit] text-sm cursor-pointer text-left ';
const MI_OFF = 'bg-transparent hover:bg-hover text-subtle';
const MI_ON = 'bg-primary-50 text-primary font-medium';
// Mục danh sách loại công việc.
const LI = 'flex flex-col gap-0.5 w-full px-4 py-2.5 border-0 [font-family:inherit] text-left cursor-pointer';
const LI_OFF = ' bg-transparent hover:bg-subtle-bg';
const LI_ON = ' bg-primary-50 shadow-[inset_2px_0_0_var(--primary)]';
// Ô nhập giả trên biểu mẫu xem trước và nhãn điều kiện hiện trường.
const IN = 'border border-line-strong rounded-md bg-white py-1.5 px-2.5 text-sm flex gap-1.5 flex-wrap';
const IN_PV = IN + ' min-h-9 items-center';
const COND = 'text-xs rounded-md py-px px-1.5 self-start';
// Bước có thứ tự: số đổi màu theo STEP_T.
const STEP = 'grid grid-cols-[24px_minmax(0,1fr)] gap-2.5 py-1.5 text-sm';
const STEP_I = 'w-5.5 h-5.5 rounded-full text-xs font-semibold inline-flex items-center justify-center';
const STEP_T = { '': ' bg-primary-100 text-primary', ok: ' bg-success-bg text-success', wait: ' bg-warning-bg text-warning' };
// Ô mức gói theo đơn vị (bấm để đổi): màu theo giá trị, viền theo giá trị hoặc báo lỗi.
const ROLE = 'h-7 w-full rounded-md border [font-family:inherit] text-xs cursor-pointer py-0 px-2 text-left whitespace-nowrap overflow-hidden text-ellipsis';
const ROLE_V = { inh: ' bg-white text-muted border-dashed font-medium', use: ' bg-success-bg text-success font-semibold', mgr: ' bg-primary-100 text-primary font-semibold', off: ' bg-error-bg text-error font-semibold' };
const ROLE_BD = { inh: ' border-line-strong', use: ' border-success-line', mgr: ' border-primary-200', off: ' border-error-line' };
const ROLE_ERR = ' border-error ring-2 ring-error-line';
// Giá trị hiệu lực của gói.
const EFF_B = { use: 'font-semibold text-success', mgr: 'font-semibold text-primary', off: 'font-semibold text-error', err: 'font-semibold text-error' };
// Nút chọn dạng viên (đơn vị, kênh); CC_ON là đang chọn.
const CC = 'chip border cursor-pointer ';
const CC_OFF = 'bg-white border-line text-subtle hover:border-line-strong hover:text-strong';
const CC_ON = 'chip-info border-primary-200';
// Dòng nhãn và giá trị.
const LN = 'grid grid-cols-[136px_minmax(0,1fr)] gap-2 text-sm items-baseline';
// Dòng nhãn và giá trị trong khung hẹp bên phải.
const LN_S = 'grid grid-cols-[116px_minmax(0,1fr)] gap-2 text-sm items-baseline';
// Chấm tròn nhỏ trên thanh địa chỉ của khung xem trước.
const DOT = 'w-2 h-2 rounded-full inline-block bg-line-strong';
// Ô một chữ số của mã liên kết.
const OTP = 'w-7.5 h-9.5 border border-primary-200 bg-primary-50 rounded-md inline-flex items-center justify-center text-lg font-semibold text-primary tabular-nums';
// Khung trang đăng nhập xem trước và biểu trưng.
const LC = 'w-95 max-w-full bg-white border border-line rounded-xl p-6 flex flex-col gap-3';
const MK = 'w-8.5 h-8.5 rounded-lg bg-primary text-white font-bold inline-flex items-center justify-center';
// Mã QR giả (ô vuông 21 x 21).
const QR = (() => {
  let d = ''; let seed = 7;
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
    seed = (seed * 37 + 11) % 101;
    if (!inFinder && seed % 2) d += 'M' + x + ' ' + y + 'h1v1h-1z';
  }
  [[0, 0], [14, 0], [0, 14]].forEach(([x, y]) => { d += 'M' + x + ' ' + y + 'h7v7h-7zM' + (x + 1) + ' ' + (y + 1) + 'v5h5v-5zM' + (x + 2) + ' ' + (y + 2) + 'h3v3h-3z'; });
  return d;
})();
const seg = (opts, cur, pick) => opts.map(([id, label]) => ({ id, label, on: cur === id, cls: cur === id ? 'on' : '', pick: () => pick(id) }));
const MENU = [
  { label: 'Danh mục', items: [['loai', 'Phân loại công việc'], ['k', 'Tiêu chí Điểm K'], ['knl', 'Danh mục KNL'], ['knlcn', 'KNL cá nhân']] },
  { label: 'Người dùng & đơn vị', items: [['user', 'Người dùng & phân quyền'], ['tn', 'Tính năng theo đơn vị']] },
  { label: 'Kênh nhắn tin', items: [['kenh', 'Nhắn tin & kênh theo đơn vị']] },
  { label: 'Hệ thống', items: [['vh', 'Vận hành hệ thống'], ['sso', 'Đăng nhập SSO & Chưa phân quyền']] }
];
const SECS = {
  loai: { group: 'Danh mục', title: 'Phân loại công việc' },
  k: { group: 'Danh mục', title: 'Tiêu chí Điểm K' },
  knl: { group: 'Danh mục', title: 'Danh mục KNL' },
  knlcn: { group: 'Danh mục', title: 'KNL cá nhân' },
  user: { group: 'Người dùng & đơn vị', title: 'Người dùng & phân quyền' },
  tn: { group: 'Người dùng & đơn vị', title: 'Tính năng theo đơn vị' },
  kenh: { group: 'Kênh nhắn tin', title: 'Nhắn tin & kênh theo đơn vị' },
  vh: { group: 'Hệ thống', title: 'Vận hành hệ thống' },
  sso: { group: 'Hệ thống', title: 'Đăng nhập SSO & Chưa phân quyền' }
};
const LOAI = [
  { code: 'CV_TX', name: 'Công việc thường xuyên', req: false, scope: 'Tất cả', on: true, fields: [] },
  { code: 'BAO_CAO', name: 'Lập báo cáo', req: true, scope: 'Công việc', on: true, fields: [['ky_bao_cao', 'Kỳ báo cáo', 'Chọn 1', ['Tháng', 'Quý', 'Năm'], true], ['noi_nhan', 'Nơi nhận', 'Chọn nhiều', ['Giám đốc', 'Phòng Kế hoạch', 'Cấp trên'], false], ['han_nop_cap_tren', 'Hạn nộp cấp trên', 'Ngày', [], true]] },
  { code: 'HOI_NGHI', name: 'Tổ chức hội nghị, sự kiện', req: true, scope: 'Tất cả', on: true, fields: [['so_dai_bieu', 'Số đại biểu dự kiến', 'Số', [], true], ['dia_diem', 'Địa điểm', 'Chữ', [], true], ['ngay_to_chuc', 'Ngày tổ chức', 'Ngày', [], true], ['hinh_thuc', 'Hình thức', 'Chọn 1', ['Trực tiếp', 'Trực tuyến', 'Kết hợp'], false], ['co_khach_ngoai', 'Có khách mời ngoài đơn vị', 'Đúng/Sai', [], false]] },
  { code: 'VAN_BAN', name: 'Soạn thảo văn bản, quy chế', req: false, scope: 'Công việc', on: true, fields: [['loai_van_ban', 'Loại văn bản', 'Chọn 1', ['Quy chế', 'Quy định', 'Hướng dẫn', 'Công văn'], true], ['can_lay_y_kien', 'Cần lấy ý kiến các phòng', 'Đúng/Sai', [], false]] },
  { code: 'MUA_SAM', name: 'Dự án đầu tư, mua sắm', req: true, scope: 'Dự án', on: true, fields: [['tong_muc', 'Tổng mức đầu tư (triệu đồng)', 'Số', [], true], ['nguon_von', 'Nguồn vốn', 'Chọn 1', ['Đầu tư phát triển', 'Sửa chữa thường xuyên', 'Khác'], true], ['so_qd', 'Số quyết định phê duyệt', 'Chữ', [], false]] },
  { code: 'KHAO_SAT', name: 'Khảo sát, lấy ý kiến', req: false, scope: 'Công việc', on: false, fields: [['doi_tuong', 'Đối tượng khảo sát', 'Chọn nhiều', ['Cán bộ', 'Khách hàng', 'Đối tác'], false]] }
];
const FSTOP0 = { co_khach_ngoai: true };
const PH = { 'Số': '0', 'Chữ': 'Nhập nội dung', 'Ngày': 'dd/mm/yyyy', 'Đúng/Sai': 'Không', 'Chọn 1': '', 'Chọn nhiều': '' };
const KC = [
  ['K01', 'Hoàn thành công việc đúng hạn', 'th', 2, 'K cá nhân', true, 'Công việc hoàn thành trong hạn, không phải gia hạn.', 214],
  ['K03', 'Nộp đủ báo cáo tuần trong tháng', 'th', 1, 'K cá nhân', true, 'Không thiếu tuần nào trong tháng.', 402],
  ['K07', 'Hoàn thành trước hạn', 'th', 3, 'Cả hai', true, 'Hoàn thành sớm từ 5 ngày làm việc trở lên so với hạn.', 61],
  ['K09', 'Phòng hoàn thành 100% việc trọng tâm', 'th', 4, 'K phòng', true, 'Mọi công việc trọng tâm của phòng trong tháng đều hoàn thành.', 18],
  ['K12', 'Sáng kiến được áp dụng', 'th', 5, 'K cá nhân', true, 'Sáng kiến cải tiến được áp dụng vào công việc của phòng trong tháng.', 9],
  ['K16', 'Tham gia phong trào thi đua', 'th', 1, 'K cá nhân', false, 'Đã vô hiệu hóa từ 01/07/2026, gộp vào K12.', 140],
  ['K21', 'Trễ hạn không báo cáo', 'ph', 2, 'Cả hai', true, 'Công việc quá hạn mà Chủ trì không báo cáo lý do hoặc xin gia hạn.', 77],
  ['K24', 'Thiếu báo cáo tuần', 'ph', 1, 'K cá nhân', true, 'Mỗi tuần không nộp báo cáo tuần.', 35],
  ['K27', 'Hồ sơ bị trả lại do sai sót', 'ph', 1, 'K cá nhân', true, 'Hồ sơ bị trả lại vì sai sót nội dung.', 22],
  ['K33', 'Phòng không đạt chỉ tiêu quý', 'ph', 5, 'K phòng', true, 'Chỉ áp dụng ở tháng cuối quý.', 3]
];
const KNL = [
  ['KNL01', 'Tổng hợp – báo cáo', 'Tổng hợp số liệu, lập báo cáo định kỳ và đột xuất.', '01/01/2024', 41],
  ['KNL02', 'Hành chính – văn thư', 'Quản lý văn bản đến, đi; soạn thảo văn bản hành chính.', '01/01/2024', 26],
  ['KNL03', 'An toàn lao động', 'Kiểm tra, báo cáo an toàn vệ sinh lao động.', '01/01/2024', 22],
  ['KNL04', 'Nhân sự – đào tạo', 'Tổng hợp nhu cầu, tổ chức đào tạo, theo dõi nhân sự.', '01/01/2024', 18],
  ['KNL05', 'Pháp chế – quy chế', 'Soạn thảo, rà soát quy chế, quy định nội bộ.', '01/01/2025', 9],
  ['KNL06', 'Lưu trữ hồ sơ', 'Lập danh mục, số hóa và bảo quản hồ sơ lưu trữ.', '01/01/2025', 7],
  ['KNL07', 'Tổ chức sự kiện', 'Hội nghị, hội thảo, sự kiện nội bộ.', '01/07/2026', 5]
];
const LEVELS = ['P1+', 'P1', 'P1-', 'P2+', 'P2', 'P2-', 'P3+', 'P3', 'P3-'];
const PI0 = [
  { who: 'Phạm Thu Hà', knl: 'KNL01 · Tổng hợp – báo cáo', pi: '1,12', from: '01/01/2026', to: '' },
  { who: 'Phạm Thu Hà', knl: 'KNL06 · Lưu trữ hồ sơ', pi: '1,00', from: '01/03/2025', to: '31/12/2025' },
  { who: 'Đỗ Văn Long', knl: 'KNL05 · Pháp chế – quy chế', pi: '0,94', from: '01/01/2026', to: '', long2: true },
  { who: 'Đỗ Văn Long', knl: 'KNL04 · Nhân sự – đào tạo', pi: '1,00', from: '01/06/2026', to: '31/10/2026' },
  { who: 'Lê Minh Tâm', knl: 'KNL07 · Tổ chức sự kiện', pi: '1,05', from: '01/07/2026', to: '' },
  { who: 'Lê Minh Tâm', knl: 'KNL02 · Hành chính – văn thư', pi: '0,98', from: '01/01/2025', to: '30/06/2026' },
  { who: 'Nguyễn Văn An', knl: 'KNL01 · Tổng hợp – báo cáo', pi: '1,00', from: '01/01/2027', to: '' }
];
const KNLL = { KNL05: 'KNL05 · Pháp chế – quy chế', KNL04: 'KNL04 · Nhân sự – đào tạo' };
const USERS = [
  { id: 'an', name: 'Nguyễn Văn An', code: 'NV-0107', unit: 'Phòng Tổng hợp', role: 'ld', adm: 'unit', st: 'on' },
  { id: 'lan', name: 'Vũ Thị Lan', code: 'NV-0215', unit: 'Phòng Tổng hợp', role: 'ld', adm: 'none', st: 'on' },
  { id: 'ha', name: 'Phạm Thu Hà', code: 'NV-0412', unit: 'Phòng Tổng hợp', role: 'cv', adm: 'none', st: 'on' },
  { id: 'long', name: 'Đỗ Văn Long', code: 'NV-0388', unit: 'Phòng Tổng hợp', role: 'cv', adm: 'none', st: 'on' },
  { id: 'tam', name: 'Lê Minh Tâm', code: 'NV-0455', unit: 'Phòng Tổng hợp', role: 'cv', adm: 'none', st: 'on' },
  { id: 'bao', name: 'Trần Quốc Bảo', code: 'NV-0021', unit: 'Ban Giám đốc', role: 'gd', adm: 'none', st: 'on' },
  { id: 'quan', name: 'Trần Minh Quân', code: 'NV-0302', unit: 'Phòng CNTT', role: 'cv', adm: 'sys', st: 'on' },
  { id: 'huy', name: 'Hoàng Gia Huy', code: 'NV-0230', unit: 'Phòng Kỹ thuật', role: 'ld', adm: 'unit', st: 'on' }
];
const ROLE_L = { ld: 'Lãnh đạo', cv: 'Chuyên viên', gd: 'Giám đốc' };
const ROLE_MAP = { ld: 'Nhóm “Lãnh đạo phòng”: duyệt hồ sơ của phòng, xem trang Tổng quan phòng.', cv: 'Nhóm “Chuyên viên”: nhận việc, báo cáo tuần, gửi hồ sơ.', gd: 'Nhóm “Giám đốc”: theo dõi dự án, xem Tổng hợp đơn vị.' };
const ADM_L = { none: 'Không', unit: 'Quản trị đơn vị', sys: 'Quản trị hệ thống' };
const ADM_MAP = { none: 'Không có quyền quản trị. Vẫn dùng gói theo vai trò nghiệp vụ.', unit: 'Quản lý gói Giao việc tại đơn vị của mình: danh mục, giao gói cho đơn vị con, kênh gửi.', sys: 'Quản trị hệ thống MiraiKobo: khai máy chủ, giao gói ở mọi đơn vị, xem nhật ký quản trị.' };
const ASG = {
  long: [{ unit: 'Phòng Tổng hợp', range: '01/03/2022 → nay', st: 'Hiện tại', chip: 'chip chip-ok' }, { unit: 'Phòng Kế hoạch', range: '15/08/2019 → 28/02/2022', st: 'Kết thúc', chip: 'chip chip-plain' }],
  def: [{ unit: '', range: '01/01/2021 → nay', st: 'Hiện tại', chip: 'chip chip-ok' }]
};
const WAITS = [
  { name: 'Bùi Đức Thắng', code: 'NV-0611', unit: 'Phòng Kỹ thuật' },
  { name: 'Trịnh Thu Trang', code: 'NV-0612', unit: 'Phòng Kỹ thuật' },
  { name: 'Đặng Quang Vinh', code: 'NV-0613', unit: 'Phòng Kỹ thuật' }
];
const BG_TASKS = [
  { code: 'GV-0138', name: 'Rà soát quy chế chi tiêu nội bộ', role: 'Chủ trì', pct: '60%', due: '30/11' },
  { code: 'GV-0133', name: 'Tổng hợp nhu cầu đào tạo 2027', role: 'Chủ trì', pct: '70%', due: '05/12' },
  { code: 'GV-0141', name: 'Lập báo cáo tổng kết năm 2026', role: 'Phối hợp', pct: '20%', due: '15/12' },
  { code: 'GV-0144', name: 'Chuẩn bị hội nghị người lao động', role: 'Phối hợp', pct: '15%', due: '20/12' }
];
const BG_TO = [['an', 'Nguyễn Văn An · Trưởng phòng'], ['ha', 'Phạm Thu Hà'], ['tam', 'Lê Minh Tâm']];
const UNITS = [
  { id: 'all', name: 'Công ty Demo', parent: null, sub: 'Đơn vị gốc · CTD' },
  { id: 'bgd', name: 'Ban Giám đốc', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.BGD' },
  { id: 'th', name: 'Phòng Tổng hợp', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PTH' },
  { id: 'vt', name: 'Tổ Văn thư – Lưu trữ', parent: 'th', sub: 'Thuộc Phòng Tổng hợp · CTD.PTH.VT' },
  { id: 'kh', name: 'Phòng Kế hoạch', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PKH' },
  { id: 'kt', name: 'Phòng Kế toán', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PKTO' },
  { id: 'kd', name: 'Phòng Kinh doanh', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PKD' },
  { id: 'ky', name: 'Phòng Kỹ thuật', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PKT' }
];
const MODS = [['Giao việc', 'Gói chính'], ['Nhắc hạn', 'Cần Giao việc', 1], ['Báo cáo tuần', 'Cần Giao việc', 1], ['Dự án', 'Cần Giao việc', 1], ['Điểm K tháng', 'Cần Giao việc', 1], ['Khung năng lực và đánh giá KNL', 'Không cần gói khác'], ['Hồi tố', 'Cần Giao việc', 1], ['Kho tài liệu', 'Không cần gói khác'], ['Báo cáo tổng hợp', 'Cần Giao việc', 1], ['Mức độ dùng AI', 'Không cần gói khác']];
const TN0 = {
  all: ['use', 'use', 'use', 'use', 'use', 'off', 'off', 'use', 'use', 'off'],
  bgd: ['inh', 'inh', 'off', 'inh', 'inh', 'inh', 'inh', 'inh', 'mgr', 'inh'],
  th: ['mgr', 'mgr', 'mgr', 'mgr', 'mgr', 'mgr', 'use', 'inh', 'inh', 'use'],
  vt: ['inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh'],
  kh: ['inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh'],
  kt: ['inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'off', 'inh', 'inh'],
  kd: ['off', 'inh', 'use', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh'],
  ky: ['inh', 'inh', 'inh', 'mgr', 'inh', 'use', 'inh', 'inh', 'inh', 'use']
};
const WARN0 = { all: '25%' };
const HOUR0 = { all: '07:00', ky: '07:30' };
const R_LABEL = { use: 'Sử dụng', mgr: 'Quản lý', off: 'Ẩn', inh: 'Kế thừa' };
const CH = [['eo', 'eOffice'], ['zl', 'Zalo'], ['em', 'Email'], ['te', 'Teams']];
const KDV0 = { all: ['zl'], bgd: ['eo'], th: null, vt: null, kh: null, kt: null, kd: null, ky: [] };
const LOGS = [
  { at: '04/12 07:00', to: 'Đỗ Văn Long', kind: 'Nhắc hạn · GV-0138', ch: 'Zalo', note: 'qua zalo_gateway', st: 'Đã gửi', code: 'DA_GUI', chip: 'chip chip-ok' },
  { at: '04/12 07:00', to: 'Lê Minh Tâm', kind: 'Nhắc hạn · GV-0139', ch: 'Zalo', note: 'zalo_gateway trả lỗi 503 sau 3 lần thử', st: 'Lỗi', code: 'LOI', chip: 'chip chip-err' },
  { at: '04/12 07:00', to: 'Phạm Thu Hà', kind: 'Nhắc hạn · GV-0136, GV-0141', ch: 'Zalo', note: 'chưa liên kết Zalo', st: 'Bỏ qua: chưa liên kết', code: 'BO_QUA_CHUA_LIEN_KET', chip: 'chip chip-warn' },
  { at: '04/12 07:30', to: 'Hoàng Gia Huy', kind: 'Nhắc hạn · 2 việc', ch: 'Zalo', note: 'Phòng Kỹ thuật chỉ chọn trong ứng dụng', st: 'Bỏ qua: không đủ điều kiện', code: 'BO_QUA_KHONG_DU_DIEU_KIEN', chip: 'chip chip-plain' },
  { at: '03/12 16:12', to: 'Lý Thanh Sơn', kind: 'Được giao việc', ch: 'Zalo', note: 'mã đơn vị eOffice chưa ghép', st: 'Bỏ qua: không có đơn vị', code: 'BO_QUA_KHONG_CO_DON_VI', chip: 'chip chip-plain' },
  { at: '03/12 09:40', to: 'Trần Quốc Bảo', kind: 'Dự án · DA-09', ch: 'eOffice', note: 'chưa có mã người nhận eOffice', st: 'Bỏ qua: chưa cấu hình', code: 'BO_QUA_CHUA_CAU_HINH', chip: 'chip chip-plain' },
  { at: '02/12 10:05', to: 'Trần Minh Quân', kind: 'Thử gửi (bản thử)', ch: 'Zalo', note: 'môi trường thử chặn gửi ra ngoài', st: 'Bỏ qua: chặn gửi ra ngoài', code: 'BO_QUA_CHAN_OUTBOUND', chip: 'chip chip-plain' }
];
const RUNS = [
  { id: '#412', at: '04/12 01:00', st: 'Thành công', chip: 'chip chip-ok', n: '1.240', ok: '1.240', err: '0', lines: ['1.240 người, 38 đơn vị. 3 tài khoản mới chờ kích hoạt.', 'Thời gian chạy 2 phút 10 giây.'] },
  { id: '#411', at: '03/12 01:00', st: 'Có lỗi', chip: 'chip chip-warn', n: '1.237', ok: '1.235', err: '2', lines: ['2 lỗi: mã đơn vị eOffice CTD.CNMT.PKD chưa ghép với đơn vị nào (2 người).', 'Các dòng khác vẫn ghi; 2 người này giữ nguyên dữ liệu cũ.'] },
  { id: '#410', at: '02/12 01:00', st: 'Thành công', chip: 'chip chip-ok', n: '1.237', ok: '1.237', err: '0', lines: ['Không có thay đổi về đơn vị.'] },
  { id: '#409', at: '01/12 01:00', st: 'Thành công', chip: 'chip chip-ok', n: '1.237', ok: '1.237', err: '0', lines: ['1 người chuyển phòng: cập nhật đơn vị công tác.'] },
  { id: '#408', at: '30/11 01:00', st: 'Thất bại', chip: 'chip chip-err', n: '0', ok: '0', err: '1', lines: ['eoffice_api không phản hồi sau 3 lần thử. Bảng Nhân sự giữ nguyên bản ngày 29/11.', 'Đã gửi thông báo cho quản trị hệ thống.'] }
];
const MAPS = [{ code: 'CTD.PTH', unit: 'Phòng Tổng hợp' }, { code: 'CTD.PKH', unit: 'Phòng Kế hoạch' }, { code: 'CTD.PKT', unit: 'Phòng Kỹ thuật' }, { code: 'CTD.CNMT.PKT', unit: 'Phòng Kỹ thuật Chi nhánh' }, { code: 'CTD.CNMT.PKD', unit: '' }];
const AUDS = [
  ['04/12 08:52', 'Thư mục · DA-07', 'Tải lên tệp “Danh mục hồ sơ đã quét đợt 1.xlsx”', 'Phạm Thu Hà', 'data'],
  ['04/12 08:40', 'Giao gói · Phòng Kỹ thuật', 'Mức độ dùng AI: Kế thừa → Sử dụng', 'Trần Minh Quân', 'admin'],
  ['04/12 01:00', 'Nguồn ngoài · Nhân sự eOffice', 'Đồng bộ 1.240 dòng (lần #412)', 'Hệ thống', 'sync'],
  ['03/12 15:22', 'Tiêu chí K · K21', 'Sửa Điểm tối đa: 3,0 → 2,0', 'Nguyễn Văn An', 'data'],
  ['03/12 10:05', 'Người dùng · Hoàng Gia Huy', 'Quyền quản trị: Không → Quản trị đơn vị', 'Trần Minh Quân', 'admin'],
  ['02/12 17:30', 'Máy chủ đã khai · zalo_gateway', 'Đổi khóa gọi cổng (giá trị không ghi vào nhật ký)', 'Trần Minh Quân', 'admin'],
  ['02/12 09:14', 'Công việc · GV-0144', 'Thêm Phối hợp: Đỗ Văn Long', 'Nguyễn Văn An', 'data']
];
const ERRS = [
  { id: 'e1', at: '04/12 07:00', code: 'LUỒNG', msg: 'Nhắc hạn: zalo_gateway trả 503 khi gửi cho 1 người (đã thử 3 lần)', done: false },
  { id: 'e2', at: '03/12 01:00', code: 'NGUỒN', msg: 'Nhân sự eOffice: mã đơn vị CTD.CNMT.PKD chưa ghép (2 dòng bỏ qua)', done: false },
  { id: 'e3', at: '02/12 14:41', code: '500', msg: 'Trang Báo cáo theo dõi hồ sơ: hết thời gian chờ dịch vụ Tổng hợp dòng (đã tăng chỉ mục)', done: true },
  { id: 'e4', at: '30/11 01:00', code: 'NGUỒN', msg: 'Nhân sự eOffice: eoffice_api không phản hồi', done: true },
  { id: 'e5', at: '28/11 10:02', code: '413', msg: 'Tải tệp 86 MB vào Kho tài liệu bị từ chối (giới hạn 50 MB)', done: true }
];
const HEALTH = [
  ['warn', 'Tổng trạng thái', 'Hoạt động · 1 cảnh báo', 'cập nhật 09:05'],
  ['ok', 'Cơ sở dữ liệu', 'Phản hồi 4 ms · bản sao lưu 03:00 hôm nay', 'hệ thống'],
  ['ok', 'Lưu trữ tệp', 'Đã dùng 62% · 1,5 GB của Bộ Giao việc', 'hệ thống'],
  ['ok', 'Hàng đợi luồng', '0 việc chờ · không có luồng bị hệ thống tắt', 'hệ thống'],
  ['ok', 'Đồng bộ nhân sự', 'Lần #412 thành công lúc 01:00', 'luồng của hệ thống'],
  ['ok', 'eOffice', 'eoffice_api · 120 ms', 'kiểm tra kết nối'],
  ['warn', 'Cổng Zalo', 'zalo_gateway · phiên Zalo đăng nhập 26 ngày trước', 'kiểm tra kết nối'],
  ['ok', 'Email', 'Máy chủ gửi thư · 95 ms', 'kiểm tra kết nối']
];
/* ---------- Hướng dẫn theo mục (ngăn kéo ở đầu trang) ---------- */
const HELP = {
  loai: (
    <>
      <h3>Phân loại công việc</h3>
      <p>Loại công việc và các trường mở rộng riêng của từng loại. Mỗi loại ghi phạm vi áp dụng (Tất cả, Công việc, Dự án) và có bắt buộc Ban/Phòng chủ trì hay không.</p>
      <h3>Trường mở rộng</h3>
      <ul>
        <li>Chỉ hiện trên biểu mẫu giao việc khi Loại công việc là loại đang chọn; trường bắt buộc chỉ bắt buộc với loại đó.</li>
        <li>Ngừng = ẩn khỏi biểu mẫu, dữ liệu cũ vẫn giữ và vẫn lọc được.</li>
        <li>6 kiểu: Chữ, Số, Ngày, Đúng/Sai, Chọn 1, Chọn nhiều.</li>
      </ul>
      <h3>Xem trước biểu mẫu</h3>
      <p>Hiện các trường chung và các trường mở rộng đang dùng của loại đang chọn, kèm điều kiện hiện.</p>
    </>
  ),
  k: (
    <>
      <h3>Tiêu chí Điểm K</h3>
      <p>33 tiêu chí thưởng và phạt dùng khi lập hồ sơ K tháng. Phạm vi: K cá nhân, K phòng hoặc cả hai.</p>
      <h3>Điểm tối đa</h3>
      <p>Điểm tối đa là trần cho tổng điểm của tiêu chí trên một công việc trong kỳ, cộng mọi hồ sơ. Điểm tối đa từ 1 đến 5; điểm phạt nhập số dương.</p>
      <h3>Xóa và vô hiệu hóa</h3>
      <p>Tiêu chí đã có hồ sơ K dùng thì không xóa được, chỉ vô hiệu hóa. Hồ sơ cũ giữ nguyên.</p>
    </>
  ),
  knl: (
    <>
      <h3>Danh mục KNL</h3>
      <p>Khung năng lực có hiệu lực theo thời gian, dùng để phân bổ trên công việc và đánh giá 6 tháng.</p>
      <h3>Mức KNL</h3>
      <p>9 mức đánh giá: P1+, P1, P1-, P2+, P2, P2-, P3+, P3, P3-.</p>
      <h3>Xóa và vô hiệu hóa</h3>
      <p>KNL đang phân bổ trên công việc chưa xong thì không xóa được, chỉ vô hiệu hóa. Phân bổ cũ giữ nguyên.</p>
    </>
  ),
  knlcn: (
    <>
      <h3>Giai đoạn</h3>
      <p>Mỗi dòng là một giai đoạn: một người, một KNL, một hệ số Pi trong một khoảng ngày. Pi hiện tại dùng khi tính Kết quả công việc.</p>
      <h3>Thêm giai đoạn</h3>
      <ul>
        <li>Pi lớn hơn 0 và nhỏ hơn 2, tối đa 2 chữ số thập phân.</li>
        <li>Giai đoạn đang mở của cùng KNL tự đóng vào ngày trước Từ ngày mới.</li>
        <li>Không được trùng với giai đoạn đã có của cùng KNL.</li>
      </ul>
      <h3>Sao chép từ kỳ trước</h3>
      <p>Sao chép các giai đoạn đang áp dụng của phòng sang kỳ mới, giữ nguyên KNL và Pi; bỏ qua người đã có giai đoạn ở kỳ mới.</p>
    </>
  ),
  user: (
    <>
      <h3>Ba trục phân quyền</h3>
      <dl>
        <dt>Vai trò nghiệp vụ</dt><dd>Lãnh đạo, Chuyên viên hoặc Giám đốc.</dd>
        <dt>Quyền quản trị</dt><dd>Không, Quản trị đơn vị hoặc Quản trị hệ thống.</dd>
        <dt>Đơn vị công tác</dt><dd>Theo thời gian. Gán đơn vị mới thì phân công hiện tại tự kết thúc vào ngày trước đó.</dd>
      </dl>
      <h3>Chuyển phòng khi còn việc dở</h3>
      <p>Gửi hồ sơ “Bàn giao khi chuyển phòng”. Phòng và người chủ trì chỉ đổi sau khi Lãnh đạo phòng cũ duyệt; các việc chuyển cho người nhận, giữ nguyên vai trò và tỷ lệ % KNL. Người nhận mặc định là trưởng phòng.</p>
      <h3>Chờ kích hoạt</h3>
      <p>Tài khoản mới đồng bộ từ eOffice/HRM về ở trạng thái chưa kích hoạt; kích hoạt hàng loạt theo đơn vị.</p>
      <p>Kích hoạt chỉ mở tài khoản. Muốn dùng Giao việc, đơn vị phải được giao gói Giao việc và người đó phải có vai trò nghiệp vụ. Người chưa có vai trò sẽ thấy trang “Chưa phân quyền”.</p>
    </>
  ),
  tn: (
    <>
      <h3>Giao gói cho đơn vị</h3>
      <p>Giao các gói của Bộ Giao việc cho từng đơn vị: Kế thừa, Sử dụng, Quản lý hoặc Ẩn. Bấm ô mức để đổi lần lượt Kế thừa, Sử dụng, Quản lý, Ẩn.</p>
      <h3>Kế thừa</h3>
      <p>Đơn vị con dùng mức của đơn vị cha trừ khi đặt riêng. Cột Hiệu lực ghi mức đang áp dụng và đơn vị quyết định.</p>
      <h3>Gói phụ thuộc</h3>
      <p>Gói ghi “Cần Giao việc” không giao Sử dụng hoặc Quản lý được cho đơn vị đang Ẩn gói Giao việc; ô báo lỗi ngay. Gói ghi “Không cần gói khác” đặt được riêng.</p>
      <h3>Cài đặt theo đơn vị</h3>
      <p>Để trống thì dùng giá trị của đơn vị cấp trên. Gói đang Ẩn thì giá trị là “Không áp dụng”.</p>
    </>
  ),
  kenh: (
    <>
      <h3>Máy chủ và kênh</h3>
      <p>Máy chủ do quản trị hệ thống khai; đơn vị chọn kênh ở “Kênh gửi theo đơn vị”. eOffice gửi tin vào hộp thư eOffice của người nhận; Zalo đi qua cổng <code>zalo_gateway</code>.</p>
      <p>Thông báo trong ứng dụng luôn được lưu, kể cả khi mọi kênh ngoài lỗi.</p>
      <h3>Khóa bí mật</h3>
      <p>Không bao giờ hiện lại; khi sửa, để trống là giữ nguyên. Đổi khóa có ghi nhật ký nhưng không ghi giá trị.</p>
      <h3>Kênh gửi theo đơn vị</h3>
      <p>Kế thừa thì dùng kênh gửi của đơn vị cấp trên. Thông báo trong ứng dụng luôn được gửi.</p>
      <h3>Zalo</h3>
      <ul>
        <li>Tài khoản gửi đăng nhập cổng bằng mã QR; mã hết hạn sau 60 giây.</li>
        <li>Mỗi người liên kết Zalo của mình bằng mã 6 số, hết hạn sau 15 phút. Chỉ liên kết đã xác minh mới nhận được tin. Mã chỉ hiện cho chính chủ.</li>
      </ul>
      <h3>Nhật ký gửi</h3>
      <p>Tin gửi qua kênh ngoài ứng dụng, kèm mã kết quả.</p>
    </>
  ),
  vh: (
    <>
      <h3>Đồng bộ eOffice / HRM</h3>
      <p>Nguồn chỉ đọc “Nhân sự eOffice”, chạy 01:00 hằng ngày. Dòng lỗi không chặn cả lần chạy; nguồn không phản hồi thì giữ bản cũ và báo quản trị hệ thống.</p>
      <p>Tài khoản mới đồng bộ về chưa được kích hoạt, nằm ở Người dùng & phân quyền, tab Chờ kích hoạt.</p>
      <h3>Nhật ký thao tác</h3>
      <p>Thay đổi dữ liệu và thao tác quản trị (giao gói, quyền, máy chủ đã khai).</p>
      <h3>Nhật ký lỗi</h3>
      <p>Lỗi của luồng tự động, nguồn ngoài và máy chủ.</p>
    </>
  ),
  sso: (
    <>
      <h3>Đăng nhập</h3>
      <p>Đăng nhập qua SSO của công ty; tài khoản nội bộ chỉ dùng khi SSO gặp sự cố.</p>
      <h3>Chưa phân quyền</h3>
      <p>Người đăng nhập được nhưng chưa có quyền sẽ thấy trang Chưa phân quyền. Quản trị nhận thông báo tối đa 1 lần cho mỗi người trong 24 giờ.</p>
    </>
  )
};

function useGvAdmin() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const set = (p) => setState(p);
  const secId = s.sec || 'loai';
  const sec = SECS[secId];
  const menu = MENU.map((g) => ({ label: g.label, items: g.items.map(([id, label]) => ({ id, label, on: id === secId, cls: MI + (id === secId ? MI_ON : MI_OFF), pick: () => set({ sec: id, toast: null }) })) }));
  // loai
  const lst = s.lst || 'on';
  const loaisF = LOAI.filter((l) => (lst === 'on') === l.on);
  const ltId = loaisF.some((l) => l.code === s.lt) ? s.lt : (lst === 'on' ? 'HOI_NGHI' : 'KHAO_SAT');
  const lsel = LOAI.find((l) => l.code === ltId);
  const fstop = Object.assign({}, FSTOP0, s.fstop || {});
  const flds = lsel.fields.map(([code, label, type, opts, req]) => {
    const stop = !!fstop[code];
    return { code, label, type, opts: opts.length ? opts.join(' · ') : 'không có lựa chọn', req: req ? 'Có' : '–', dim: stop, st: stop ? 'Ngừng' : 'Đang dùng', stChip: stop ? 'chip chip-plain' : 'chip chip-ok', act: stop ? 'Dùng lại' : 'Ngừng', toggle: () => set({ fstop: Object.assign({}, fstop, { [code]: !stop }) }) };
  });
  const cond = 'Hiện khi Loại = ' + lsel.code;
  const pv = [
    { label: 'Tên công việc', req: true, ph: 'Nhập tên công việc', inCls: IN_PV + ' text-muted', opts: [], cond: '' },
    { label: 'Loại công việc', req: true, ph: lsel.name, inCls: IN_PV + ' text-strong', opts: [], cond: '' },
    { label: 'Ban/Phòng chủ trì', req: lsel.req, ph: lsel.req ? 'Bắt buộc với loại này' : 'Không bắt buộc với loại này', inCls: IN_PV + ' text-muted', opts: [], cond: '' },
    { label: 'Hạn hoàn thành', req: true, ph: 'dd/mm/yyyy', inCls: IN_PV + ' text-muted', opts: [], cond: '' }
  ].map((f) => Object.assign(f, { condCls: COND + ' text-muted bg-subtle-bg' })).concat(lsel.fields.filter((f) => !fstop[f[0]]).map(([code, label, type, opts, req]) => ({ label, req, ph: PH[type], inCls: IN_PV + ' text-muted', opts: opts.map((t) => ({ t })), cond: cond + (req ? ' · bắt buộc' : ''), condCls: COND + ' text-primary bg-primary-50' })))
    .map((f) => Object.assign(f, { hasOpts: f.opts.length > 0, noOpts: f.opts.length === 0, hasCond: !!f.cond }));
  // k
  const kf = s.kf || 'all';
  const kselId = s.ksel || 'K21';
  const kList = KC.filter((k) => kf === 'all' || k[2] === kf);
  const kRow = (k) => ({ code: k[0], name: k[1], type: k[2] === 'th' ? 'Thưởng' : 'Phạt', typeChip: k[2] === 'th' ? 'chip chip-ok' : 'chip chip-err', max: (k[2] === 'th' ? '+' : '−') + k[3] + ',0', scope: k[4], st: k[5] ? 'Hoạt động' : 'Vô hiệu hóa', stChip: k[5] ? 'chip chip-ok' : 'chip chip-plain' });
  const kRows = kList.map((k) => Object.assign(kRow(k), { on: k[0] === kselId, dim: !k[5], pick: () => set({ ksel: k[0] }) }));
  const kc = KC.find((k) => k[0] === kselId);
  const ksel = Object.assign(kRow(kc), { desc: kc[6], maxN: kc[3] + ',0', types: [['th', 'Thưởng'], ['ph', 'Phạt']].map(([id, label]) => ({ id, label, on: kc[2] === id, cls: kc[2] === id ? 'on' : '' })), scopes: ['K cá nhân', 'K phòng', 'Cả hai'].map((x) => ({ id: x, label: x, on: kc[4] === x, cls: kc[4] === x ? 'on' : '' })), used: kc[7] + ' hồ sơ K trong năm 2026', toggleLabel: kc[5] ? 'Vô hiệu hóa' : 'Kích hoạt lại' });
  // knl
  const knlId = s.knlSel || 'KNL01';
  const knlSt = (k) => (k[3] === '01/07/2026' ? ['Mới từ 01/07', 'chip chip-info'] : ['Đang dùng', 'chip chip-ok']);
  const knlRows = KNL.map((k) => ({ code: k[0], name: k[1], eff: 'Từ ' + k[3], st: knlSt(k)[0], stChip: knlSt(k)[1], on: k[0] === knlId, pick: () => set({ knlSel: k[0] }) }));
  const kk = KNL.find((k) => k[0] === knlId);
  const knl = { code: kk[0], name: kk[1], desc: kk[2], from: kk[3], to: 'Không thời hạn', live: 'Có', st: knlSt(kk)[0], stChip: knlSt(kk)[1], used: kk[4] + ' công việc chưa xong' };
  const LV_CLS = [' bg-success-bg text-success', ' bg-primary-50 text-primary', ' bg-warning-bg text-warning'];
  const levels = LEVELS.map((t, i) => ({ t, cls: 'text-center py-1 rounded-md text-xs font-semibold tabular-nums' + LV_CLS[Math.floor(i / 3)] }));
  // knlcn
  const ev = (e) => (e && e.target && typeof e.target.value === 'string') ? e.target.value : '';
  const pcKnl = s.pcKnl || 'KNL05';
  const pcPi = s.pcPi === undefined ? '1,00' : s.pcPi;
  const pcFrom = s.pcFrom === undefined ? '01/12/2026' : s.pcFrom;
  const piNum = parseFloat(pcPi.replace(',', '.'));
  const piOk = /^\d+([.,]\d{1,2})?$/.test(pcPi.trim()) && piNum > 0 && piNum < 2;
  const fm = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(pcFrom.trim());
  const fKey = fm ? fm[3] + fm[2] + fm[1] : '';
  const prevDay = fm ? (() => { const d = new Date(Date.UTC(+fm[3], +fm[2] - 1, +fm[1]) - 86400000); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + d.getUTCFullYear(); })() : '';
  let pcErr = '';
  if (!piOk) pcErr = 'Không lưu được: Pi phải lớn hơn 0 và nhỏ hơn 2, tối đa 2 chữ số thập phân.';
  else if (!fKey) pcErr = 'Không lưu được: nhập Từ ngày theo dạng dd/mm/yyyy.';
  else if (pcKnl === 'KNL04' && fKey <= '20261031') pcErr = 'Không lưu được: trùng với giai đoạn 01/06/2026 – 31/10/2026 đã có. Chọn Từ ngày sau 31/10/2026.';
  else if (pcKnl === 'KNL05' && fKey <= '20260101') pcErr = 'Không lưu được: trùng với giai đoạn đang áp dụng từ 01/01/2026. Chọn Từ ngày sau 01/01/2026.';
  const sv = s.pcSaved || null;
  let piList = PI0.map((p) => Object.assign({}, p, (sv && sv.knl === 'KNL05' && p.long2) ? { to: sv.prev, closedNow: true } : {}));
  if (sv) piList.splice(3, 0, { who: 'Đỗ Văn Long', knl: KNLL[sv.knl], pi: sv.pi, from: sv.from, to: '', isNew: true });
  const piRows = piList.map((p) => {
    const future = p.from.slice(-4) === '2027';
    const st = p.isNew ? ['Mới thêm', 'chip chip-info'] : p.closedNow ? ['Vừa tự đóng', 'chip chip-warn'] : p.to ? ['Đã đóng', 'chip chip-plain'] : future ? ['Kỳ sau', 'chip chip-plain'] : ['Hiện tại', 'chip chip-ok'];
    return { id: p.who + p.knl + p.from, who: p.who, ini: INI[p.who], knl: p.knl, pi: p.pi, from: p.from, to: p.to || 'Hiện tại', st: st[0], stChip: st[1], on: !!p.isNew, dim: !!(p.to && !p.closedNow) };
  });
  const pcOkMsg = pcKnl === 'KNL05' ? 'Hợp lệ. Giai đoạn đang mở của Đỗ Văn Long cho KNL05 (Pi 0,94 từ 01/01/2026) sẽ tự đóng vào ' + prevDay + '.' : 'Hợp lệ. Đỗ Văn Long chưa có giai đoạn KNL04 nào đang mở.';
  const pcSavedMsg = sv && sv.knl === 'KNL05' ? 'Đã lưu. Giai đoạn Pi 0,94 của KNL05 đã đóng vào ' + sv.prev + '.' : 'Đã lưu giai đoạn mới.';
  // user
  const ut = s.ut || 'all';
  const uOver = s.uOver || {};
  const uOf = (u) => Object.assign({}, u, uOver[u.id] || {});
  const usId = s.usel || 'long';
  const users = USERS.map(uOf).map((u) => ({ id: u.id, name: u.name, code: u.code, ini: INI[u.name], unit: u.unit, role: ROLE_L[u.role], adm: ADM_L[u.adm], on: u.id === usId, pick: () => set({ usel: u.id, bg: false, bgSent: false }) }));
  const uu = uOf(USERS.find((u) => u.id === usId));
  const setU = (p) => set({ uOver: Object.assign({}, uOver, { [uu.id]: Object.assign({}, uOver[uu.id] || {}, p) }) });
  const us = {
    name: uu.name, code: uu.code, unit: uu.unit, ini: INI[uu.name], st: 'Hoạt động', stChip: 'chip chip-ok',
    roles: seg([['ld', 'Lãnh đạo'], ['cv', 'Chuyên viên'], ['gd', 'Giám đốc']], uu.role, (id) => setU({ role: id })), roleMap: ROLE_MAP[uu.role],
    adms: seg([['none', 'Không'], ['unit', 'QT đơn vị'], ['sys', 'QT hệ thống']], uu.adm, (id) => setU({ adm: id })), admMap: ADM_MAP[uu.adm],
    asg: (ASG[uu.id] || ASG.def.map((a) => Object.assign({}, a, { unit: uu.unit })))
  };
  const bgTo = s.bgTo || 'an';
  const bgSent = !!s.bgSent;
  const bgSteps = [
    { n: '1', t: 'Gửi hồ sơ “Bàn giao khi chuyển phòng”', sub: 'người chuyển, phòng mới, ngày chuyển, người nhận', tone: bgSent ? 'ok' : '' },
    { n: '2', t: 'Lãnh đạo Phòng Tổng hợp duyệt', sub: 'tuyến 1 cấp · được đổi người nhận trước khi duyệt', tone: bgSent ? 'wait' : '' },
    { n: '3', t: 'Luồng “Áp kết quả bàn giao” chạy sau khi duyệt', sub: 'chuyển 4 việc cho người nhận, giữ vai trò và %; phân công cũ kết thúc 04/12, phân công Phòng Kế hoạch bắt đầu 05/12; báo người nhận và người chuyển', tone: '' }
  ];
  const waitsDone = !!s.actDone;
  // tn
  const tnv = s.tnv || {};
  const val = (uid, mi) => (tnv[uid + '|' + mi] !== undefined ? tnv[uid + '|' + mi] : TN0[uid][mi]);
  const effOf = (uid, mi) => { let u = uid; while (u) { const v = val(u, mi); if (v !== 'inh') return { v, from: u }; u = UNITS.find((x) => x.id === u).parent; } return { v: 'off', from: null }; };
  const tnu = s.tnu || 'th';
  const setV = (uid, mi, v) => set({ tnv: Object.assign({}, tnv, { [uid + '|' + mi]: v }), tnu: uid });
  const uName = (id) => UNITS.find((x) => x.id === id).name;
  const hours = Object.assign({}, HOUR0, s.hours || {});
  const hourEff = (uid) => { let u = uid; while (u) { if (hours[u]) return { v: hours[u], from: u }; u = UNITS.find((x) => x.id === u).parent; } return { v: '07:00', from: 'all' }; };
  const nextNew = { inh: 'use', use: 'mgr', mgr: 'off', off: 'inh' };
  const tu = UNITS.find((x) => x.id === tnu);
  const tnUnits = UNITS.map((u) => ({ id: u.id, name: u.name, on: u.id === tnu, cls: CC + (u.id === tnu ? CC_ON : CC_OFF), pick: () => set({ tnu: u.id }) }));
  const gvOffAt = effOf(tnu, 0).v === 'off';
  const tnErrs = [];
  const tnPacks = MODS.map((m, mi) => {
    const v = val(tnu, mi);
    const e = effOf(tnu, mi); const pe = tu.parent ? effOf(tu.parent, mi) : null;
    const role = v === 'inh' ? 'Kế thừa (' + R_LABEL[pe ? pe.v : 'off'] + ')' : R_LABEL[v];
    const blocked = m[2] && gvOffAt && ['use', 'mgr'].indexOf(e.v) >= 0;
    const base = { id: m[0], name: m[0], dep: m[1], role, pick: () => setV(tnu, mi, nextNew[v]), tip: 'Bấm để đổi mức: Kế thừa, Sử dụng, Quản lý, Ẩn' };
    if (blocked && v !== 'inh') { tnErrs.push(m[0]); return { ...base, cls: ROLE + ROLE_V[v] + ROLE_ERR, effPre: '', eff: 'Cần gói Giao việc', effCls: EFF_B.err, hasNote: true, note: 'cho đơn vị này', noteCls: 'text-error' }; }
    if (blocked) return { ...base, cls: ROLE + ROLE_V[v] + ROLE_BD[v], effPre: 'Hiệu lực: ', eff: 'Ẩn', effCls: EFF_B.off, hasNote: true, note: 'Giao việc đang Ẩn', noteCls: '' };
    return { ...base, cls: ROLE + ROLE_V[v] + ROLE_BD[v], effPre: 'Hiệu lực: ', eff: R_LABEL[e.v], effCls: EFF_B[e.v], hasNote: v === 'inh' && !!e.from, note: e.from ? 'từ ' + uName(e.from) : '', noteCls: '' };
  });
  const nhEff = effOf(tnu, 1).v;
  const nhOn = !gvOffAt && ['use', 'mgr'].indexOf(nhEff) >= 0;
  const warnEff = (uid) => { let u = uid; while (u) { if (WARN0[u]) return { v: WARN0[u], from: u }; u = UNITS.find((x) => x.id === u).parent; } return { v: '25%', from: 'all' }; };
  const srcOf = (from) => (from === tnu ? (tnu === 'all' ? 'đặt ở cấp công ty' : 'đặt riêng cho ' + tu.name) : 'kế thừa từ ' + uName(from));
  const NA_GV = { v: 'Không áp dụng', src: 'Giao việc đang Ẩn ở đơn vị này' };
  const NA_NH = { v: 'Không áp dụng', src: 'Nhắc hạn đang Ẩn ở đơn vị này' };
  const NA_BCT = { v: 'Không áp dụng', src: 'Báo cáo tuần đang Ẩn ở đơn vị này' };
  const bctOn = ['use', 'mgr'].indexOf(effOf(tnu, 2).v) >= 0;
  const he = hourEff(tnu);
  // kenh
  const kt = s.kt || 'ket';
  const zq = s.zq || 'on';
  const ZQ = {
    off: { st: 'Chưa đăng nhập', stChip: 'chip chip-plain', isQr: false, title: 'Cổng chưa có phiên Zalo', desc: 'Đăng nhập bằng tài khoản Zalo dùng riêng để gửi tin của Giao việc.', btns: [{ label: 'Đăng nhập Zalo bằng QR', cls: 'btn sm primary', pick: () => set({ zq: 'qr' }) }] },
    qr: { st: 'Đang chờ quét', stChip: 'chip chip-warn', isQr: true, title: 'Quét mã bằng ứng dụng Zalo', desc: 'Mã hết hạn sau 60 giây.', btns: [{ label: 'Kiểm tra lại', cls: 'btn sm primary', pick: () => set({ zq: 'on' }) }, { label: 'Hủy', cls: 'btn sm', pick: () => set({ zq: 'off' }) }] },
    on: { st: 'Đã đăng nhập', stChip: 'chip chip-ok', isQr: false, title: 'Tài khoản gửi: Giao việc · Công ty Demo', desc: 'Đăng nhập 08/11/2026.', btns: [{ label: 'Đăng xuất', cls: 'btn sm', pick: () => set({ zq: 'off' }) }] }
  };
  const kdvOver = s.kdv || {};
  const kdvOf = (id) => (Object.prototype.hasOwnProperty.call(kdvOver, id) ? kdvOver[id] : KDV0[id]);
  const kdvEff = (id) => { let u = id; while (u) { const v = kdvOf(u); if (v !== null && v !== undefined) return { v, from: u }; u = UNITS.find((x) => x.id === u).parent; } return { v: [], from: null }; };
  const chName = (c) => CH.find((x) => x[0] === c)[1];
  const chipsOf = (arr, inhText) => arr === null ? [{ t: inhText, cls: 'chip chip-plain' }] : (arr.length ? arr.map((c) => ({ t: chName(c), cls: 'chip chip-info' })) : [{ t: 'Chỉ trong ứng dụng', cls: 'chip chip-warn' }]);
  const kdvSel = s.kdvSel || 'th';
  const depth = (u) => (u.parent ? 1 + depth(UNITS.find((x) => x.id === u.parent)) : 0);
  const kdvRows = UNITS.map((u) => { const own = kdvOf(u.id); const e = kdvEff(u.id); return { id: u.id, name: u.name, pad: depth(u) * 16, set: chipsOf(own, 'Kế thừa'), eff: chipsOf(e.v, ''), by: e.from ? 'do ' + uName(e.from) + ' quyết định' : '', on: u.id === kdvSel, pick: () => set({ kdvSel: u.id }) }; });
  const chUseOf = (id) => { const l = UNITS.filter((u) => (kdvOf(u.id) || []).indexOf(id) >= 0).map((u) => (u.parent ? u.name : 'Cấp công ty, đơn vị con kế thừa')); return l.length ? l.join(', ') : 'Chưa đơn vị nào chọn'; };
  const chUse = { eo: chUseOf('eo'), zl: chUseOf('zl') };
  const ko = kdvOf(kdvSel);
  const kMode = ko === null || ko === undefined ? 'inh' : (ko.length ? 'pick' : 'app');
  const setK = (v) => set({ kdv: Object.assign({}, kdvOver, { [kdvSel]: v }) });
  const kdv = {
    name: uName(kdvSel),
    modes: seg([['inh', 'Kế thừa'], ['app', 'Chỉ trong ứng dụng'], ['pick', 'Chọn kênh']], kMode, (id) => setK(id === 'inh' ? null : id === 'app' ? [] : ['eo'])),
    isPick: kMode === 'pick',
    chs: CH.map(([id, t]) => { const on = kMode === 'pick' && ko.indexOf(id) >= 0; return { id, t, on, cls: CC + (on ? CC_ON : CC_OFF), pick: () => { const cur = ko || []; const nxt = on ? cur.filter((x) => x !== id) : cur.concat([id]); setK(nxt.length ? nxt : []); } }; })
  };
  const lk = s.lk || 0;
  const lkSteps = [
    { n: '1', t: 'Lấy mã liên kết', sub: 'mã 6 số, chỉ hiện cho chính chủ', tone: lk >= 1 ? 'ok' : '' },
    { n: '2', t: 'Gửi mã cho tài khoản Zalo của Giao việc', sub: 'trong 15 phút', tone: lk >= 2 ? 'ok' : (lk === 1 ? 'wait' : '') },
    { n: '3', t: lk >= 2 ? 'Đã xác minh · nhận được tin qua Zalo' : 'Xác minh', sub: lk >= 2 ? 'liên kết lúc 04/12 09:06' : 'cổng nhận đúng mã thì liên kết mới được dùng', tone: lk >= 2 ? 'ok' : '' }
  ];
  // vh
  const vt = s.vt || 'sync';
  const runId = s.run || '#411';
  const run = RUNS.find((r) => r.id === runId);
  const audF0 = s.audF || 'all';
  const errDone = s.errDone || {};
  const errs = ERRS.map((e) => { const done = e.done || !!errDone[e.id]; return { id: e.id, at: e.at, code: e.code, msg: e.msg, codeChip: /^\d/.test(e.code) ? 'chip chip-err' : 'chip chip-warn', done, open: !done, fix: () => set({ errDone: Object.assign({}, errDone, { [e.id]: true }) }) }; });
  // sso
  const ss = s.ss || 'login';
  const granted = !!s.granted;
  return {
    nav: adminNav('gvadmin'), who: WHO6.admin, sec, secId, menu,
    toast: s.toast || null, closeToast: () => set({ toast: null }),
    isLoai: secId === 'loai', isK: secId === 'k', isKnl: secId === 'knl', isKnlcn: secId === 'knlcn', isUser: secId === 'user', isTn: secId === 'tn', isKenh: secId === 'kenh', isVh: secId === 'vh', isSso: secId === 'sso',
    loaiCount: String(loaisF.length),
    lstOpts: seg([['on', 'Đang hoạt động'], ['off', 'Đã tạm ngừng']], lst, (id) => set({ lst: id, lt: null })),
    loais: loaisF.map((l) => ({ code: l.code, name: l.name, on: l.code === ltId, meta: 'Áp dụng: ' + l.scope + ' · ' + (l.req ? 'bắt buộc Ban/Phòng chủ trì' : 'không bắt buộc chủ trì') + ' · ' + l.fields.length + ' trường', cls: LI + (l.code === ltId ? LI_ON : LI_OFF), bCls: 'text-sm font-medium' + (l.code === ltId ? ' text-primary' : l.on ? ' text-strong' : ' text-muted'), pick: () => set({ lt: l.code }) })),
    lsel: { name: lsel.name }, flds, noFld: flds.length === 0, pv,
    kfOpts: seg([['all', 'Tất cả'], ['th', 'Thưởng'], ['ph', 'Phạt']], kf, (id) => set({ kf: id })),
    kRows, kShown: String(kRows.length), kTotal: kf === 'all' ? '33' : kf === 'th' ? '19' : '14', ksel,
    knlRows, knl, levels,
    piRows, pcOpen: !!s.pcOpen, pcCopy: !!s.pcCopy,
    toggleAdd: () => set({ pcOpen: !s.pcOpen, pcCopy: false }), toggleCopy: () => set({ pcCopy: !s.pcCopy, pcOpen: false }),
    runCopy: () => set({ pcCopy: false, toast: 'Đã tạo 11 giai đoạn cho kỳ bắt đầu 01/01/2027, bỏ qua Nguyễn Văn An.' }),
    pcKnls: seg([['KNL05', 'KNL05 · Pháp chế'], ['KNL04', 'KNL04 · Nhân sự']], pcKnl, (id) => set({ pcKnl: id, pcDirty: true })),
    pc: { pi: pcPi, from: pcFrom, piCls: 'input' + (piOk ? '' : ' invalid'), fromCls: 'input' + (piOk && pcErr ? ' invalid' : ''), setPi: (e) => set({ pcPi: ev(e), pcDirty: true }), setFrom: (e) => set({ pcFrom: ev(e), pcDirty: true }), err: !!pcErr, saved: !pcErr && !!sv && !s.pcDirty, msg: pcErr || (sv && !s.pcDirty ? pcSavedMsg : pcOkMsg) },
    savePc: () => { if (!pcErr) set({ pcSaved: { knl: pcKnl, pi: pcPi.trim(), from: pcFrom.trim(), prev: prevDay }, pcDirty: false, pcOpen: false, toast: pcKnl === 'KNL05' ? 'Đã lưu. Giai đoạn Pi 0,94 của KNL05 đã đóng vào ' + prevDay + '.' : 'Đã lưu giai đoạn mới.' }); },
    uTabs: seg([['all', 'Tất cả người dùng'], ['wait', 'Chờ kích hoạt']], ut, (id) => set({ ut: id })).map((t) => Object.assign(t, { n: t.id === 'all' ? '1.240' : (waitsDone ? '0' : '3') })),
    uAll: ut === 'all', uWait: ut === 'wait', users, us,
    openBg: () => set({ bg: true, usel: 'long' }), closeBg: () => set({ bg: false }), bgOpen: !!s.bg && usId === 'long',
    bgTasks: BG_TASKS.map((t) => Object.assign({}, t, { roleChip: t.role === 'Chủ trì' ? 'chip chip-info' : 'chip chip-plain' })),
    bgTo: { name: BG_TO.find((x) => x[0] === bgTo)[1].replace(' · Trưởng phòng', '') },
    bgPicks: seg(BG_TO, bgTo, (id) => set({ bgTo: id, bgSent: false })),
    bgSteps, bgSent, bgNotSent: !bgSent, sendBg: () => set({ bgSent: true, toast: 'Đã gửi hồ sơ HS-2026-0918 “Bàn giao khi chuyển phòng”. Chờ Lãnh đạo Phòng Tổng hợp duyệt.' }),
    waits: WAITS.map((w) => ({ id: w.code, name: w.name, code: w.code, ini: w.name.split(' ').slice(-2).map((x) => x[0]).join(''), unit: w.unit, at: '04/12/2026 01:00', aria: 'Chọn ' + w.name, st: waitsDone ? 'Đã kích hoạt' : 'Chờ kích hoạt', stChip: waitsDone ? 'chip chip-ok' : 'chip chip-warn' })),
    activate: () => { if (!waitsDone) set({ actDone: true, toast: 'Đã kích hoạt 3 tài khoản của Phòng Kỹ thuật.' }); }, actDone: waitsDone, actLabel: waitsDone ? 'Đã kích hoạt 3 người' : 'Kích hoạt 3 người đã chọn',
    tnUnit: { name: tu.name, sub: tu.sub }, tnUnits, tnPacks,
    tnHasErr: tnErrs.length > 0,
    tnErrMsg: tnErrs.join(', ') + ' cần gói Giao việc cho ' + tu.name + '. Đổi Giao việc sang Sử dụng, hoặc đổi ô báo lỗi về Kế thừa hay Ẩn.',
    tnWarn: gvOffAt ? NA_GV : (() => { const w = warnEff(tnu); return { v: w.v, src: srcOf(w.from) }; })(),
    tnCh: gvOffAt ? NA_GV : (!nhOn ? NA_NH : (() => { const e = kdvEff(tnu); return { v: e.v.length ? 'Trong ứng dụng + ' + e.v.map((id) => CH.find((c) => c[0] === id)[1]).join(' + ') : 'Chỉ trong ứng dụng', src: (e.v.indexOf('zl') >= 0 ? 'qua zalo_gateway · ' : '') + (e.from ? srcOf(e.from) : '') }; })()),
    tnBct: gvOffAt ? NA_GV : (!bctOn ? NA_BCT : { v: '17:00 thứ Sáu', src: srcOf('all') }),
    tnHourLabel: tnu === 'all' ? 'Đổi giờ' : (hours[tnu] ? 'Dùng giờ của cấp trên' : 'Đặt giờ riêng'),
    tnHourAct: () => { const nh = Object.assign({}, hours); if (tnu === 'all') nh.all = nh.all === '07:00' ? '06:30' : '07:00'; else if (nh[tnu]) delete nh[tnu]; else nh[tnu] = '08:00'; set({ hours: nh }); },
    tnHour: gvOffAt ? NA_GV : (!nhOn ? NA_NH : { v: he.v, src: srcOf(he.from) }),
    tnHourCan: nhOn,
    tnRemind: gvOffAt ? 'Không · Giao việc đang Ẩn' : (nhOn ? 'Có · Nhắc hạn đang ' + R_LABEL[nhEff] : 'Không · Nhắc hạn đang Ẩn'),
    kTabs: seg([['ket', 'Kết nối kênh'], ['dv', 'Kênh gửi theo đơn vị'], ['log', 'Liên kết Zalo & nhật ký gửi']], kt, (id) => set({ kt: id })),
    kIsKet: kt === 'ket', kIsDv: kt === 'dv', kIsLog: kt === 'log',
    chUse, zalo: ZQ[zq],
    kdvRows, kdv,
    lkSteps, lkCode: lk === 1, lkBtn: lk === 0 ? 'Lấy mã liên kết' : lk === 1 ? 'Tôi đã gửi mã' : 'Gỡ liên kết', lkNext: () => set({ lk: (lk + 1) % 3 }),
    logs: LOGS,
    vTabs: seg([['sync', 'Đồng bộ eOffice / HRM'], ['audit', 'Nhật ký thao tác'], ['err', 'Nhật ký lỗi'], ['health', 'Tình trạng hệ thống']], vt, (id) => set({ vt: id })).map((t) => Object.assign(t, { n: t.id === 'err' ? String(errs.filter((e) => e.open).length) : '' })),
    vIsSync: vt === 'sync', vIsAudit: vt === 'audit', vIsErr: vt === 'err', vIsHealth: vt === 'health',
    runs: RUNS.map((r) => ({ id: r.id, at: r.at, st: r.st, chip: r.chip, n: String(r.n), ok: String(r.ok), err: String(r.err), on: r.id === runId, pick: () => set({ run: r.id }) })),
    run: { id: run.id, st: run.st, lines: run.lines.map((t) => ({ t })) },
    goWait: () => set({ sec: 'user', ut: 'wait' }),
    maps: MAPS.map((m) => ({ code: m.code, unit: m.unit, ok: !!m.unit, no: !m.unit })),
    audF: seg([['all', 'Tất cả'], ['data', 'Dữ liệu'], ['admin', 'Quản trị'], ['sync', 'Đồng bộ']], audF0, (id) => set({ audF: id })),
    auds: AUDS.filter((a) => audF0 === 'all' || a[4] === audF0).map((a) => ({ id: a[0] + a[1], at: a[0], obj: a[1], act: a[2], who: a[3], ini: INI[a[3]] || '?' })),
    errs, errOpen: String(errs.filter((e) => e.open).length),
    healthSum: { v: HEALTH[0][2], src: HEALTH[0][3], chip: HEALTH[0][0] === 'ok' ? 'chip chip-ok' : 'chip chip-warn' },
    health: HEALTH.slice(1).map(([st, name, v, src]) => ({ name, v, src, st: st === 'ok' ? 'Bình thường' : 'Cảnh báo', chip: st === 'ok' ? 'chip chip-ok' : 'chip chip-warn' })),
    ssOpts: seg([['login', 'Trang đăng nhập'], ['local', 'Đăng nhập dự phòng'], ['loop', 'Lỗi phiên SSO'], ['no', 'Chưa phân quyền']], ss, (id) => set({ ss: id, retry: 0 })),
    ssUrl: ss === 'no' ? '/chua-phan-quyen' : ss === 'loop' ? '/dang-nhap?sso=loi' : '/dang-nhap',
    ssLogin: ss === 'login', ssLocal: ss === 'local', ssLoop: ss === 'loop', ssNo: ss === 'no',
    ssNoWait: !(granted && s.retry), ssIn: !!(granted && s.retry), ssStill: !granted && !!s.retry,
    ssRetry: () => set({ retry: (s.retry || 0) + 1 }),
    ssGrant: () => set({ granted: !granted, retry: 0 }), ssGrantLabel: granted ? 'Hoàn tác' : 'Cấp quyền',
    ssChip: ss === 'local' ? 'chip chip-warn' : 'chip chip-ok', ssChipText: ss === 'local' ? 'SSO đang gián đoạn' : 'SSO đang hoạt động',
    ssConf: [['Phương thức', 'SSO (OIDC) · Công ty Demo'], ['Ghép người dùng', 'Theo mã nhân viên đồng bộ từ eOffice/HRM'], ['Đăng nhập dự phòng', ss === 'local' ? 'Đang bật' : 'Tắt · chỉ bật khi SSO gặp sự cố'], ['Chưa có quyền', 'Chuyển tới trang Chưa phân quyền'], ['Báo quản trị', 'Tối đa 1 lần cho mỗi người trong 24 giờ']].map(([k, v]) => ({ k, v }))
  };
}

/* Một dòng cài đặt theo đơn vị: nhãn, giá trị, nguồn giá trị. */
function SetRow({ k, v, src, plain }) {
  return (
    <div className={`${LN} px-4 py-2 border-b border-line last:border-b-0`}>
      <dt className="text-muted">{k}</dt>
      <dd className="m-0">
        {plain ? v : <b className="font-semibold text-strong">{v}</b>}
        {src ? <span className="block text-xs text-muted">{src}</span> : null}
      </dd>
    </div>
  );
}

/* Nhóm cài đặt: tiêu đề nhóm và nút của nhóm. */
function SetGroup({ label, action }) {
  return (
    <div className="flex items-center gap-2 px-4 py-1.5 min-h-8 bg-subtle-bg border-b border-line text-xs font-medium text-subtle">
      <span className="flex-1">{label}</span>
      {action}
    </div>
  );
}

/* Biểu trưng trên trang đăng nhập xem trước. */
function LoginBrand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className={MK}>M</span>
      <span><b className="text-strong">MiraiKobo</b><span className="block text-xs text-muted">Công ty Demo</span></span>
    </div>
  );
}

export default function GvAdmin() {
  const { nav, who, sec, secId, menu, toast, closeToast, isLoai, loaiCount, lstOpts, loais, lsel, flds, noFld, pv, isK, kfOpts, kRows, kShown, kTotal, ksel, isKnl, knlRows, knl, levels, isKnlcn, toggleCopy, toggleAdd, runCopy, piRows, pcOpen, pcKnls, pc, savePc, pcCopy, isUser, uTabs, uAll, users, us, openBg, bgOpen, closeBg, bgTasks, bgTo, bgPicks, bgSteps, bgNotSent, sendBg, uWait, activate, actDone, actLabel, waits, isTn, tnUnits, tnUnit, tnPacks, tnHasErr, tnErrMsg, tnWarn, tnHour, tnCh, tnRemind, tnBct, tnHourCan, tnHourAct, tnHourLabel, isKenh, kTabs, kIsKet, chUse, zalo, kIsDv, kdvRows, kdv, kIsLog, lkSteps, lkCode, lkNext, lkBtn, logs, isVh, vTabs, vIsSync, runs, run, goWait, maps, vIsAudit, audF, auds, vIsErr, errOpen, errs, vIsHealth, healthSum, health, isSso, ssOpts, ssUrl, ssLogin, ssLocal, ssLoop, ssNo, ssNoWait, ssStill, ssRetry, ssIn, ssChip, ssChipText, ssConf, ssGrant, ssGrantLabel } = useGvAdmin();
  const secTabs = isUser ? uTabs : isKenh ? kTabs : isVh ? vTabs : null;
  const tabLabel = isUser ? 'Danh sách người dùng' : isKenh ? 'Nhắn tin' : 'Vận hành';
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="chip">
      <main className="content">
        <div className="page max-w-none">
          <div className="grid grid-cols-[200px_minmax(0,1fr)] gap-6 items-start">
            <nav className="sticky top-4 flex flex-col" aria-label="Menu quản trị Giao việc">
              {(menu || []).map((g, i_g) => (
                <Fragment key={g.label}>
                  <div className={`text-xs font-medium text-muted px-2 pb-1 ${i_g ? 'pt-4' : 'pt-1'}`}>{g.label}</div>
                  <ul className="list-none m-0 p-0 flex flex-col gap-px">
                    {(g.items || []).map((m) => (
                      <li key={m.id}><button className={m.cls} type="button" aria-current={m.on ? 'page' : undefined} onClick={m.pick}>{m.label}</button></li>
                    ))}
                  </ul>
                </Fragment>
              ))}
            </nav>
            <div className="flex flex-col gap-4 min-w-0">
              <PageHeader
                crumbs={['Quản trị', 'Quản trị Giao việc', sec.group]}
                title={sec.title}
                status={isSso ? <span className={ssChip}>{ssChipText}</span> : null}
                meta={isKnlcn ? 'Phòng Tổng hợp' : null}
                help={HELP[secId]}
                tabs={secTabs ? (
                  <div className="tabs" role="tablist" aria-label={tabLabel}>
                    {secTabs.map((t) => (
                      <button key={t.id} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
                        {t.label}
                        {t.n ? <span className="tab-count">{t.n}</span> : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              />

              {isLoai ? (
                <>
                  <div className="grid grid-cols-[288px_minmax(0,1fr)] gap-4 items-start">
                    <section className={PANEL} aria-label="Loại công việc">
                      <div className={PH_ROW}>
                        <h2 className={HD}>Loại công việc</h2>
                        <span className="text-xs text-muted tabular-nums">{loaiCount}</span>
                        <span className="grow" />
                        <button className="btn sm" type="button"><Icon d={IC.plus} />Thêm loại</button>
                      </div>
                      <div className="px-4 py-2.5 border-b border-line">
                        <div className="segmented grid-cols-[1fr_1fr]" role="radiogroup" aria-label="Trạng thái loại">
                          {(lstOpts || []).map((o) => (
                            <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                          ))}
                        </div>
                      </div>
                      <ul className="list-none m-0 p-0">
                        {(loais || []).map((l) => (
                          <li key={l.code} className="border-t border-line first:border-t-0">
                            <button className={l.cls} type="button" aria-pressed={l.on} onClick={l.pick}>
                              <span className={l.bCls}>{l.name}</span>
                              <span className={CODE}>{l.code}</span>
                              <span className="text-xs text-muted">{l.meta}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                    <section className={PANEL} aria-label="Trường mở rộng">
                      <div className={PH_ROW}>
                        <h2 className={HD}>Trường mở rộng</h2>
                        <span className="text-sm text-muted truncate">{lsel.name}</span>
                        <span className="grow" />
                        <button className="btn sm" type="button"><Icon d={IC.plus} />Thêm trường</button>
                      </div>
                      {noFld ? (
                        <EmptyState compact title="Loại này không có trường mở rộng">Biểu mẫu chỉ có các trường chung.</EmptyState>
                      ) : (
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Trường · lựa chọn</th>
                              <th className="w-24">Kiểu</th>
                              <th className="w-20">Bắt buộc</th>
                              <th className="w-28">Trạng thái</th>
                              <th className="w-20"><span className="sr-only">Thao tác</span></th>
                            </tr>
                          </thead>
                          <tbody>
                            {(flds || []).map((f) => (
                              <tr key={f.code}>
                                <td>
                                  <span className={`block ${f.dim ? 'text-muted' : 'text-strong'}`}>{f.label}</span>
                                  <span className="block text-xs text-muted"><span className="font-mono">{f.code}</span> · {f.opts}</span>
                                </td>
                                <td><span className="chip chip-plain">{f.type}</span></td>
                                <td className={f.dim ? 'text-muted' : ''}>{f.req}</td>
                                <td><span className={f.stChip}>{f.st}</span></td>
                                <td className="text-right"><button className="btn sm ghost" type="button" onClick={f.toggle}>{f.act}</button></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </section>
                  </div>
                  <section className={PANEL} aria-label="Xem trước biểu mẫu Giao việc">
                    <div className={PH_ROW}>
                      <h2 className={HD}>Xem trước biểu mẫu Giao việc</h2>
                      <span className="text-sm text-muted">Loại công việc: {lsel.name}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-y-3 gap-x-4 p-4">
                      {(pv || []).map((f) => (
                        <div key={f.label} className="flex flex-col gap-1 min-w-0">
                          <span className="text-xs font-medium text-strong">
                            {f.label}
                            {f.req ? <span className="text-error"> *</span> : null}
                          </span>
                          <div className={f.inCls}>
                            {f.hasOpts ? (f.opts || []).map((o) => <span key={o.t} className="chip chip-plain">{o.t}</span>) : f.ph}
                          </div>
                          {f.hasCond ? <span className={f.condCls}>{f.cond}</span> : null}
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              ) : null}

              {isK ? (
                <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
                  <section className={PANEL} aria-label="Danh mục tiêu chí Điểm K">
                    <div className={PH_ROW}>
                      <h2 className={HD}>Tiêu chí</h2>
                      <span className="text-xs text-muted tabular-nums">33</span>
                      <span className="grow" />
                      <div className={SEG_FIT} role="radiogroup" aria-label="Lọc theo loại">
                        {(kfOpts || []).map((o) => (
                          <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                        ))}
                      </div>
                      <button className="btn sm" type="button"><Icon d={IC.plus} />Thêm tiêu chí</button>
                    </div>
                    <table className="table">
                      <thead>
                        <tr>
                          <th className="w-16">Mã</th>
                          <th>Tên tiêu chí · phạm vi</th>
                          <th className="w-20">Loại</th>
                          <th className={`${NUM} w-20`}>Tối đa</th>
                          <th className="w-28">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(kRows || []).map((k) => (
                          <tr key={k.code} className={trCls(k.on, k.dim)} onClick={k.pick}>
                            <td className={`${tdOn(k.on)} ${CODE}`}>{k.code}</td>
                            <td>
                              <button className={`${ROW_BTN}${k.on ? ' text-primary' : k.dim ? ' text-muted' : ''}`} type="button" aria-pressed={k.on}>{k.name}</button>
                              <span className="block text-xs text-muted">{k.scope}</span>
                            </td>
                            <td><span className={k.typeChip}>{k.type}</span></td>
                            <td className={`${NUM} font-medium`}>{k.max}</td>
                            <td><span className={k.stChip}>{k.st}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className={FOOT}><span>Đang hiện {kShown} / {kTotal} tiêu chí</span><span>19 thưởng · 14 phạt · 1 đã vô hiệu hóa</span></div>
                  </section>
                  <section className={`${PANEL} sticky top-4`} aria-label={`Sửa tiêu chí ${ksel.code}`}>
                    <div className={PH_ROW}>
                      <h2 className={HD}>Sửa tiêu chí {ksel.code}</h2>
                      <span className="grow" />
                      <span className={ksel.stChip}>{ksel.st}</span>
                    </div>
                    <div className="flex flex-col gap-3 p-4">
                      <label className="af m-0">
                        <span className="af-label">Tên tiêu chí</span>
                        <input key={ksel.code} className="input" defaultValue={ksel.name} readOnly />
                      </label>
                      <div className="af m-0"><span className="af-label">Mô tả</span><div className={`${IN} text-strong min-h-13 items-start`}>{ksel.desc}</div></div>
                      <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-2.5 items-end">
                        <label className="af m-0">
                          <span className="af-label">Điểm tối đa</span>
                          <input key={ksel.code} className="input tabular-nums" defaultValue={ksel.maxN} readOnly />
                        </label>
                        <div className="af m-0">
                          <span className="af-label">Loại</span>
                          <div className="segmented grid-cols-[1fr_1fr]" role="radiogroup" aria-label="Loại">
                            {(ksel.types || []).map((o) => (
                              <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on}>{o.label}</button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="af-hint -mt-1.5">Điểm tối đa từ 1 đến 5; điểm phạt nhập số dương.</span>
                      <div className="af m-0">
                        <span className="af-label">Phạm vi</span>
                        <div className="segmented" role="radiogroup" aria-label="Phạm vi">
                          {(ksel.scopes || []).map((o) => (
                            <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on}>{o.label}</button>
                          ))}
                        </div>
                      </div>
                      <dl className="m-0">
                        <div className={LN_S}>
                          <dt className="text-muted flex items-center gap-1">Đã dùng<HelpTip label="Vì sao không xóa được" align="start">Tiêu chí đã có hồ sơ K dùng nên không xóa được, chỉ vô hiệu hóa. Hồ sơ cũ giữ nguyên.</HelpTip></dt>
                          <dd className="m-0 tabular-nums">{ksel.used}</dd>
                        </div>
                      </dl>
                    </div>
                    <div className="flex gap-2 justify-end px-4 py-3 border-t border-line">
                      <button className="btn sm" type="button">{ksel.toggleLabel}</button>
                      <button className="btn sm primary" type="button">Lưu</button>
                    </div>
                  </section>
                </div>
              ) : null}

              {isKnl ? (
                <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
                  <section className={PANEL} aria-label="Danh mục KNL">
                    <div className={PH_ROW}>
                      <h2 className={HD}>Khung năng lực</h2>
                      <span className="text-xs text-muted tabular-nums">7</span>
                      <span className="grow" />
                      <button className="btn sm" type="button"><Icon d={IC.plus} />Thêm KNL</button>
                    </div>
                    <table className="table">
                      <thead>
                        <tr>
                          <th className="w-20">Mã</th>
                          <th>Tên KNL</th>
                          <th className="w-32">Hiệu lực</th>
                          <th className="w-32">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(knlRows || []).map((k) => (
                          <tr key={k.code} className={trCls(k.on)} onClick={k.pick}>
                            <td className={`${tdOn(k.on)} ${CODE}`}>{k.code}</td>
                            <td><button className={`${ROW_BTN}${k.on ? ' text-primary' : ''}`} type="button" aria-pressed={k.on}>{k.name}</button></td>
                            <td className="tabular-nums">{k.eff}</td>
                            <td><span className={k.stChip}>{k.st}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                  <section className={`${PANEL} sticky top-4`} aria-label={`${knl.code} · ${knl.name}`}>
                    <div className={PH_ROW}>
                      <h2 className={HD}>{knl.code} · {knl.name}</h2>
                      <span className="grow" />
                      <span className={knl.stChip}>{knl.st}</span>
                    </div>
                    <div className="flex flex-col gap-3 p-4">
                      <p className="m-0 text-sm">{knl.desc}</p>
                      <dl className="m-0 flex flex-col gap-1.5">
                        <div className={LN_S}><dt className="text-muted">Hiệu lực từ</dt><dd className="m-0 tabular-nums">{knl.from}</dd></div>
                        <div className={LN_S}><dt className="text-muted">Hiệu lực đến</dt><dd className="m-0">{knl.to}</dd></div>
                        <div className={LN_S}><dt className="text-muted">Còn hiệu lực</dt><dd className="m-0">{knl.live}</dd></div>
                        <div className={LN_S}>
                          <dt className="text-muted flex items-center gap-1">Đang phân bổ<HelpTip label="Vì sao không xóa được" align="start">KNL đang phân bổ trên công việc chưa xong nên không xóa được, chỉ vô hiệu hóa. Phân bổ cũ giữ nguyên.</HelpTip></dt>
                          <dd className="m-0 tabular-nums">{knl.used}</dd>
                        </div>
                      </dl>
                      <div className="flex flex-col gap-1.5">
                        <h3 className="m-0 text-sm font-medium text-strong">Mức KNL <span className="font-normal text-muted">9 mức</span></h3>
                        <div className="grid grid-cols-9 gap-1">
                          {(levels || []).map((l) => (
                            <span key={l.t} className={l.cls}>{l.t}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end px-4 py-3 border-t border-line">
                      <button className="btn sm" type="button">Vô hiệu hóa</button>
                      <button className="btn sm primary" type="button">Lưu</button>
                    </div>
                  </section>
                </div>
              ) : null}

              {isKnlcn ? (
                <section className={PANEL} aria-label="KNL và hệ số Pi cá nhân">
                  <div className={PH_ROW}>
                    <h2 className={HD}>KNL và hệ số Pi cá nhân</h2>
                    <span className="grow" />
                    <button className="btn sm" type="button" onClick={toggleCopy}>Sao chép từ kỳ trước</button>
                    <button className={`btn sm${pcOpen ? '' : ' primary'}`} type="button" aria-expanded={pcOpen} onClick={toggleAdd}><Icon d={IC.plus} />Thêm giai đoạn</button>
                  </div>
                  {pcOpen ? (
                    <div className="flex flex-col gap-2.5 px-4 py-3 border-b border-line bg-subtle-bg">
                      <h3 className="m-0 text-sm font-medium text-strong">Thêm giai đoạn</h3>
                      <div className="grid grid-cols-[160px_minmax(0,1fr)_88px_128px_auto] gap-2.5 items-end">
                        <label className="af m-0">
                          <span className="af-label">Cán bộ</span>
                          <input className="input" defaultValue="Đỗ Văn Long" readOnly />
                        </label>
                        <div className="af m-0">
                          <span className="af-label">KNL</span>
                          <div className="segmented grid-cols-[1fr_1fr]" role="radiogroup" aria-label="KNL">
                            {(pcKnls || []).map((o) => (
                              <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                            ))}
                          </div>
                        </div>
                        <div className="af m-0">
                          <span className="af-label flex items-center gap-1">Pi<HelpTip label="Giới hạn Pi">Lớn hơn 0 và nhỏ hơn 2, tối đa 2 chữ số thập phân.</HelpTip></span>
                          <input className={`${pc.piCls} tabular-nums`} value={pc.pi} onChange={pc.setPi} aria-label="Hệ số Pi" aria-invalid={pc.err && pc.piCls.indexOf('invalid') >= 0} />
                        </div>
                        <label className="af m-0">
                          <span className="af-label">Từ ngày</span>
                          <input className={`${pc.fromCls} tabular-nums`} value={pc.from} onChange={pc.setFrom} placeholder="dd/mm/yyyy" />
                        </label>
                        <button className="btn primary" type="button" onClick={savePc}>Lưu giai đoạn</button>
                      </div>
                      {pc.err ? (
                        <p className="m-0 flex items-center gap-1.5 text-sm text-error" role="alert"><Icon d={IC.alert} size={14} />{pc.msg}</p>
                      ) : (
                        <p className={`m-0 text-sm ${pc.saved ? 'text-success' : 'text-subtle'}`}>{pc.msg}</p>
                      )}
                    </div>
                  ) : null}
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Cán bộ</th>
                        <th>KNL</th>
                        <th className={`${NUM} w-16`}>Pi</th>
                        <th className="w-28">Từ ngày</th>
                        <th className="w-28">Đến ngày</th>
                        <th className="w-32">Tình trạng</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(piRows || []).map((p) => (
                        <tr key={p.id} className={`${p.on ? '[&>td]:bg-primary-50' : ''}${p.dim ? ' text-muted' : ''}`}>
                          <td className={tdOn(p.on)}><span className={WHO}><span className={AV}>{p.ini}</span><span className="truncate">{p.who}</span></span></td>
                          <td>{p.knl}</td>
                          <td className={`${NUM} font-medium`}>{p.pi}</td>
                          <td className="tabular-nums">{p.from}</td>
                          <td className="tabular-nums">{p.to}</td>
                          <td><span className={p.stChip}>{p.st}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className={FOOT}><span>Đang hiện 4 / 12 người của phòng</span></div>
                  <ConfirmDialog open={pcCopy} title="Sao chép từ kỳ trước?" confirm="Chạy sao chép" onConfirm={runCopy} onClose={toggleCopy}>
                    <p className="m-0">Sao chép các giai đoạn đang áp dụng của Phòng Tổng hợp sang kỳ bắt đầu <b>01/01/2027</b>, giữ nguyên KNL và Pi.</p>
                    <p className="mt-2 mb-0"><b>Sẽ tạo 11 giai đoạn, bỏ qua 1 người</b> (Nguyễn Văn An đã có giai đoạn từ 01/01/2027).</p>
                  </ConfirmDialog>
                </section>
              ) : null}

              {isUser && uAll ? (
                <>
                  <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
                    <section className={PANEL} aria-label="Người dùng">
                      <div className={PH_ROW}>
                        <SearchInput placeholder="Tìm tên, mã nhân viên, phòng" label="Tìm người dùng" width={300} />
                      </div>
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Người dùng · phòng hiện tại</th>
                            <th className="w-28">Vai trò</th>
                            <th className="w-36">Quản trị</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(users || []).map((u) => (
                            <tr key={u.id} className={trCls(u.on)} onClick={u.pick}>
                              <td className={tdOn(u.on)}>
                                <span className={WHO}>
                                  <span className={AV}>{u.ini}</span>
                                  <span className="min-w-0">
                                    <button className={`${ROW_BTN}${u.on ? ' text-primary' : ''}`} type="button" aria-pressed={u.on}>{u.name}</button>
                                    <span className="block text-xs text-muted truncate">{u.code} · {u.unit}</span>
                                  </span>
                                </span>
                              </td>
                              <td><span className="chip chip-plain">{u.role}</span></td>
                              <td>{u.adm}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className={FOOT}><span>Đang hiện 8 / 1.240 người dùng · 38 đơn vị</span><span>Đồng bộ eOffice/HRM 01:00 hằng ngày</span></div>
                    </section>
                    <section className={`${PANEL} sticky top-4`} aria-label={us.name}>
                      <div className="flex gap-2.5 items-center px-4 py-3 border-b border-line">
                        <span className="w-9 h-9 rounded-full bg-primary-100 text-primary text-sm font-semibold inline-flex items-center justify-center flex-none">{us.ini}</span>
                        <div className="flex-1 min-w-0">
                          <h2 className={HD}>{us.name}</h2>
                          <span className="block text-xs text-muted">{us.code} · {us.unit}</span>
                        </div>
                        <span className={us.stChip}>{us.st}</span>
                      </div>
                      <div className="flex flex-col gap-2 px-4 py-3 border-b border-line">
                        <h3 className="m-0 text-sm font-medium text-strong">Vai trò nghiệp vụ</h3>
                        <div className="segmented" role="radiogroup" aria-label="Vai trò nghiệp vụ">
                          {(us.roles || []).map((o) => (
                            <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                          ))}
                        </div>
                        <p className="m-0 text-xs text-muted">{us.roleMap}</p>
                      </div>
                      <div className="flex flex-col gap-2 px-4 py-3 border-b border-line">
                        <h3 className="m-0 text-sm font-medium text-strong">Quyền quản trị</h3>
                        <div className="segmented" role="radiogroup" aria-label="Quyền quản trị">
                          {(us.adms || []).map((o) => (
                            <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                          ))}
                        </div>
                        <p className="m-0 text-xs text-muted">{us.admMap}</p>
                      </div>
                      <div className="flex flex-col gap-1 px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <h3 className="m-0 text-sm font-medium text-strong">Đơn vị công tác</h3>
                          <HelpTip label="Về phân công đơn vị" align="start">Gán đơn vị mới thì phân công hiện tại tự kết thúc vào ngày trước đó.</HelpTip>
                          <span className="grow" />
                          <button className="btn sm" type="button" aria-expanded={bgOpen} onClick={openBg}>Gán / chuyển đơn vị</button>
                        </div>
                        <ul className="list-none m-0 p-0">
                          {(us.asg || []).map((a) => (
                            <li key={a.range} className="flex items-center gap-2 py-2 border-t border-line first:border-t-0 text-sm">
                              <span className="flex-1 min-w-0">
                                <span className="block font-medium text-strong">{a.unit}</span>
                                <span className="block text-xs text-muted tabular-nums">{a.range}</span>
                              </span>
                              <span className={a.chip}>{a.st}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>
                  </div>
                  {bgOpen ? (
                    <section className={PANEL} aria-labelledby="bg-title">
                      <div className={PH_ROW}>
                        <h2 id="bg-title" className={HD}>Bàn giao khi chuyển phòng</h2>
                        <span className="text-sm text-muted">Chuyển Đỗ Văn Long sang Phòng Kế hoạch từ 05/12/2026</span>
                        <span className="grow" />
                        <button className="icon-btn" type="button" aria-label="Đóng bàn giao" onClick={closeBg}><Icon d={IC.x} /></button>
                      </div>
                      <div className="px-4 py-3 border-b border-line">
                        <div className="banner warn">
                          <Icon d={IC.alert} />
                          <span><b>“Đỗ Văn Long” còn 4 việc chưa xong ở “Phòng Tổng hợp”.</b> Chưa đổi phòng được cho tới khi hồ sơ bàn giao được duyệt. Các việc ở lại phòng và chuyển cho người nhận, giữ nguyên vai trò và tỷ lệ % KNL.</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-start">
                        <div className="min-w-0">
                          <table className="table small">
                            <thead>
                              <tr>
                                <th>Công việc</th>
                                <th className="w-24">Vai trò</th>
                                <th className={`${NUM} w-16`}>% KNL</th>
                                <th className={`${NUM} w-16`}>Hạn</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(bgTasks || []).map((t) => (
                                <tr key={t.code}>
                                  <td><span className={CODE}>{t.code}</span><span className="block truncate">{t.name}</span></td>
                                  <td><span className={t.roleChip}>{t.role}</span></td>
                                  <td className={NUM}>{t.pct}</td>
                                  <td className={NUM}>{t.due}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <div className={FOOT}><span>Sau bàn giao: người nhận = {bgTo.name}</span><span>giữ nguyên vai trò và %</span></div>
                        </div>
                        <div className="flex flex-col gap-3 p-4 border-l border-line self-stretch">
                          <div className="af m-0">
                            <span className="af-label">Người nhận</span>
                            <div className="flex gap-1.5 flex-wrap" role="group" aria-label="Người nhận">
                              {(bgPicks || []).map((p) => (
                                <button key={p.id} className={CC + (p.on ? CC_ON : CC_OFF)} type="button" aria-pressed={p.on} onClick={p.pick}>{p.label}</button>
                              ))}
                            </div>
                            <span className="af-hint">Mặc định là trưởng phòng.</span>
                          </div>
                          <div>
                            <h3 className="m-0 mb-1 text-sm font-medium text-strong">Các bước</h3>
                            <ol className="list-none m-0 p-0">
                              {(bgSteps || []).map((st) => (
                                <li key={st.n} className={STEP}><span className={STEP_I + STEP_T[st.tone]}>{st.n}</span><span>{st.t}<span className="block text-xs text-muted">{st.sub}</span></span></li>
                              ))}
                            </ol>
                          </div>
                          {bgNotSent ? (
                            <button className="btn primary self-start" type="button" onClick={sendBg}>Gửi hồ sơ bàn giao</button>
                          ) : (
                            <p className="m-0 flex items-center gap-2 text-sm"><span className="chip chip-warn">Chờ duyệt</span><span className="text-subtle">Hồ sơ <span className="font-mono text-xs">HS-2026-0918</span></span></p>
                          )}
                        </div>
                      </div>
                    </section>
                  ) : null}
                </>
              ) : null}

              {isUser && uWait ? (
                <section className={PANEL} aria-label="Tài khoản chờ kích hoạt">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Tài khoản chờ kích hoạt</h2>
                    <span className="text-sm text-muted">Đồng bộ HRM 04/12 01:00</span>
                    <span className="grow" />
                    <span className="chip chip-plain">Đơn vị: Phòng Kỹ thuật</span>
                    <button className="btn sm primary" type="button" disabled={actDone} onClick={activate}>{actLabel}</button>
                  </div>
                  <table className="table">
                    <thead>
                      <tr>
                        <th className="w-10"><span className="sr-only">Chọn</span></th>
                        <th>Người dùng</th>
                        <th>Đơn vị (eOffice)</th>
                        <th className="w-40">Đồng bộ lúc</th>
                        <th className="w-36">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(waits || []).map((w) => (
                        <tr key={w.id}>
                          <td><input className="cb" type="checkbox" aria-label={w.aria} defaultChecked /></td>
                          <td><span className={WHO}><span className={AV}>{w.ini}</span><span className="truncate">{w.name} <span className="text-xs text-muted">{w.code}</span></span></span></td>
                          <td>{w.unit}</td>
                          <td className="tabular-nums">{w.at}</td>
                          <td><span className={w.stChip}>{w.st}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ) : null}

              {isTn ? (
                <>
                  <div className="flex gap-1.5 flex-wrap items-center" role="group" aria-label="Đơn vị">
                    <span className="text-sm text-muted mr-1">Đơn vị</span>
                    {(tnUnits || []).map((u) => (
                      <button key={u.id} className={u.cls} type="button" aria-pressed={u.on} onClick={u.pick}>{u.name}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4 items-start">
                    <section className={PANEL} aria-label={`Gói của ${tnUnit.name}`}>
                      <div className={PH_ROW}>
                        <h2 className={HD}>{tnUnit.name}</h2>
                        <span className="text-xs text-muted">{tnUnit.sub}</span>
                      </div>
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Gói</th>
                            <th className="w-36"><span className="inline-flex items-center gap-1">Mức tại đơn vị<HelpTip label="Cách đổi mức">Bấm ô để đổi lần lượt: Kế thừa, Sử dụng, Quản lý, Ẩn.</HelpTip></span></th>
                            <th className="w-36">Hiệu lực</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(tnPacks || []).map((p) => (
                            <tr key={p.id}>
                              <td><span className="block text-strong">{p.name}</span><span className="block text-xs text-muted">{p.dep}</span></td>
                              <td><button className={p.cls} type="button" title={p.tip} onClick={p.pick}>{p.role}</button></td>
                              <td className="text-xs text-subtle">
                                {p.effPre}<b className={p.effCls}>{p.eff}</b>
                                {p.hasNote ? <span className={`block ${p.noteCls}`}>{p.note}</span> : null}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {tnHasErr ? (
                        <div className="px-4 py-3 border-t border-line">
                          <div className="banner err" role="alert"><Icon d={IC.alert} /><span>{tnErrMsg}</span></div>
                        </div>
                      ) : null}
                      <div className={FOOT}>
                        <span>Bộ Giao việc · 10/10 gói đã cài</span>
                        <a className="btn sm" href="#/PackManage">Mở Quản lý gói</a>
                      </div>
                    </section>
                    <section className={PANEL} aria-label="Cài đặt theo đơn vị">
                      <div className={PH_ROW}><h2 className={HD}>Cài đặt theo đơn vị</h2></div>
                      <SetGroup label="Giao việc" />
                      <dl className="m-0"><SetRow k="Ngưỡng cảnh báo" v={tnWarn.v} src={tnWarn.src} /></dl>
                      <SetGroup label="Nhắc hạn" action={tnHourCan ? <button className="btn sm" type="button" onClick={tnHourAct}>{tnHourLabel}</button> : null} />
                      <dl className="m-0">
                        <SetRow k="Giờ nhắc" v={tnHour.v} src={tnHour.src} />
                        <SetRow k="Kênh" v={tnCh.v} src={tnCh.src} />
                        <SetRow k="Gửi nhắc" v={tnRemind} plain />
                      </dl>
                      <SetGroup label="Báo cáo tuần" />
                      <dl className="m-0"><SetRow k="Hạn nộp" v={tnBct.v} src={tnBct.src} /></dl>
                    </section>
                  </div>
                </>
              ) : null}

              {isKenh && kIsKet ? (
                <div className="grid grid-cols-2 gap-4 items-start">
                  <section className={PANEL} aria-label="eOffice">
                    <div className={PH_ROW}>
                      <h2 className={HD}>eOffice</h2>
                      <span className="chip chip-info">Chính thức</span>
                      <span className="grow" />
                      <span className="chip chip-ok">Đang chạy</span>
                      <button className="btn sm" type="button">Sửa</button>
                    </div>
                    <dl className="m-0 flex flex-col gap-2 p-4">
                      <div className={LN}><dt className="text-muted">Máy chủ đã khai</dt><dd className={`m-0 ${CODE}`}>eoffice_api</dd></div>
                      <div className={LN}><dt className="text-muted">Mã ứng dụng</dt><dd className="m-0">MIRAIKOBO-GV</dd></div>
                      <div className={LN}><dt className="text-muted">Đơn vị chọn kênh</dt><dd className="m-0">{chUse.eo}</dd></div>
                      <div className={LN}>
                        <dt className="text-muted flex items-center gap-1">Khóa bí mật<HelpTip label="Về khóa bí mật" align="start">Không bao giờ hiện lại; để trống = giữ nguyên.</HelpTip></dt>
                        <dd className="m-0"><span className="chip chip-ok">Đã cấu hình</span></dd>
                      </div>
                    </dl>
                  </section>
                  <section className={PANEL} aria-label="Zalo">
                    <div className={PH_ROW}>
                      <h2 className={HD}>Zalo</h2>
                      <span className="chip chip-plain">Qua cổng</span>
                      <span className="grow" />
                      <span className={zalo.stChip}>{zalo.st}</span>
                    </div>
                    <dl className="m-0 flex flex-col gap-2 p-4">
                      <div className={LN}><dt className="text-muted">Máy chủ đã khai</dt><dd className={`m-0 ${CODE}`}>zalo_gateway</dd></div>
                      <div className={LN}>
                        <dt className="text-muted flex items-center gap-1">Khóa gọi cổng<HelpTip label="Về khóa gọi cổng" align="start">Không bao giờ hiện lại.</HelpTip></dt>
                        <dd className="m-0"><span className="chip chip-ok">Đã cấu hình</span></dd>
                      </div>
                      <div className={LN}><dt className="text-muted">Đơn vị chọn kênh</dt><dd className="m-0">{chUse.zl}</dd></div>
                    </dl>
                    <div className="flex gap-3 items-center px-4 py-3 border-t border-line">
                      {zalo.isQr ? (
                        <svg className="w-28 h-28 flex-none p-1.5 border border-line rounded-md bg-white text-strong" viewBox="0 0 21 21" role="img" aria-label="Mã QR đăng nhập Zalo">
                          <path d={QR} fill="currentColor" fillRule="evenodd" />
                        </svg>
                      ) : null}
                      <div className="flex-1 min-w-0 flex flex-col gap-1.5 text-sm">
                        <h3 className="m-0 text-xs font-medium text-muted">Đăng nhập Zalo bằng QR</h3>
                        <b className="font-medium text-strong">{zalo.title}</b>
                        <span className="text-xs text-muted">{zalo.desc}</span>
                        <div className="flex gap-1.5">
                          {(zalo.btns || []).map((b) => (
                            <button key={b.label} className={b.cls} type="button" onClick={b.pick}>{b.label}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              ) : null}

              {isKenh && kIsDv ? (
                <>
                  <section className={PANEL} aria-label="Kênh gửi theo đơn vị">
                    <table className="table">
                      <thead>
                        <tr>
                          <th className="w-56">Đơn vị</th>
                          <th>Đặt tại đơn vị này</th>
                          <th>Đang áp dụng</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(kdvRows || []).map((r) => (
                          <tr key={r.id} className={trCls(r.on)} onClick={r.pick}>
                            <td className={tdOn(r.on)}>
                              <span className="block" style={{ paddingLeft: `${r.pad}px` }}>
                                <button className={`${ROW_BTN}${r.on ? ' text-primary' : ''}`} type="button" aria-pressed={r.on}>{r.name}</button>
                              </span>
                            </td>
                            <td><span className="flex gap-1 flex-wrap">{(r.set || []).map((c) => <span key={c.t} className={c.cls}>{c.t}</span>)}</span></td>
                            <td>
                              <span className="flex gap-1 flex-wrap items-center">
                                {(r.eff || []).map((c) => <span key={c.t} className={c.cls}>{c.t}</span>)}
                                <span className="text-xs text-muted">{r.by}</span>
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                  <section className={PANEL} aria-label={`Kênh gửi của ${kdv.name}`}>
                    <div className={kdv.isPick ? PH_ROW : PH_ROW.replace(' border-b border-line', '')}>
                      <h2 className={HD}>Kênh gửi của {kdv.name}</h2>
                      <span className="grow" />
                      <div className={SEG_FIT} role="radiogroup" aria-label="Cách đặt kênh">
                        {(kdv.modes || []).map((o) => (
                          <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                        ))}
                      </div>
                    </div>
                    {kdv.isPick ? (
                      <div className="flex gap-1.5 flex-wrap items-center px-4 py-3" role="group" aria-label="Kênh">
                        {(kdv.chs || []).map((c) => (
                          <button key={c.id} className={c.cls} type="button" aria-pressed={c.on} onClick={c.pick}>{c.t}</button>
                        ))}
                      </div>
                    ) : null}
                  </section>
                </>
              ) : null}

              {isKenh && kIsLog ? (
                <>
                  <section className={PANEL} aria-label="Liên kết Zalo của tôi">
                    <div className={PH_ROW}>
                      <h2 className={HD}>Liên kết Zalo của tôi</h2>
                      <HelpTip label="Về liên kết Zalo" align="start">Chỉ liên kết đã xác minh mới nhận được tin. Mã chỉ hiện cho chính chủ.</HelpTip>
                      <span className="text-sm text-muted">Trần Minh Quân · tài khoản gửi “Giao việc · Công ty Demo”</span>
                    </div>
                    <div className="flex flex-col gap-3 p-4">
                      <ol className="list-none m-0 p-0 grid grid-cols-3 gap-4">
                        {(lkSteps || []).map((st) => (
                          <li key={st.n} className={STEP}><span className={STEP_I + STEP_T[st.tone]}>{st.n}</span><span>{st.t}<span className="block text-xs text-muted">{st.sub}</span></span></li>
                        ))}
                      </ol>
                      <div className="flex items-center gap-3 flex-wrap">
                        {lkCode ? (
                          <>
                            <div className="flex gap-1.5" role="group" aria-label="Mã liên kết 482913">
                              {['4', '8', '2', '9', '1', '3'].map((d, i_d) => <span key={i_d} className={OTP}>{d}</span>)}
                            </div>
                            <span className="af-hint m-0">Hết hạn sau 15 phút · gửi mã này cho tài khoản Zalo “Giao việc · Công ty Demo”</span>
                          </>
                        ) : null}
                        <button className={`btn sm${lkBtn === 'Gỡ liên kết' ? '' : ' primary'}`} type="button" onClick={lkNext}>{lkBtn}</button>
                      </div>
                    </div>
                  </section>
                  <section className={PANEL} aria-label="Nhật ký gửi">
                    <div className={PH_ROW}>
                      <h2 className={HD}>Nhật ký gửi</h2>
                      <span className="text-sm text-muted">Tin gửi qua kênh ngoài ứng dụng</span>
                    </div>
                    <table className="table">
                      <thead>
                        <tr>
                          <th className="w-28">Thời gian</th>
                          <th>Người nhận · loại tin</th>
                          <th>Kênh · chi tiết</th>
                          <th className="w-60">Kết quả</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(logs || []).map((l) => (
                          <tr key={l.at + l.to}>
                            <td className="tabular-nums whitespace-nowrap">{l.at}</td>
                            <td><span className="block text-strong">{l.to}</span><span className="block text-xs text-muted">{l.kind}</span></td>
                            <td><span className="block">{l.ch}</span><span className="block text-xs text-muted">{l.note}</span></td>
                            <td><span className={l.chip}>{l.st}</span><span className="block mt-0.5 font-mono text-xs text-muted break-all">{l.code}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                </>
              ) : null}

              {isVh && vIsSync ? (
                <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
                  <section className={PANEL} aria-label="Đồng bộ nhân sự eOffice">
                    <div className={PH_ROW}>
                      <div className="flex-1 min-w-50">
                        <h2 className={HD}>Đồng bộ nhân sự eOffice</h2>
                        <span className="block text-xs text-muted">Nguồn chỉ đọc “Nhân sự eOffice” · 01:00 hằng ngày · <span className="font-mono">eoffice_api</span></span>
                      </div>
                      <a className="btn sm" href="#/ApiSource">Mở nguồn ngoài</a>
                      <button className="btn sm primary" type="button">Chạy ngay</button>
                    </div>
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Lần chạy</th>
                          <th className="w-32">Trạng thái</th>
                          <th className={`${NUM} w-20`}>Xử lý</th>
                          <th className={`${NUM} w-20`}>Đạt</th>
                          <th className={`${NUM} w-16`}>Lỗi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(runs || []).map((r) => (
                          <tr key={r.id} className={trCls(r.on)} onClick={r.pick}>
                            <td className={tdOn(r.on)}>
                              <button className={`${ROW_BTN} font-mono text-xs${r.on ? ' text-primary' : ''}`} type="button" aria-pressed={r.on}>{r.id}</button>
                              <span className="ml-2 tabular-nums">{r.at}</span>
                            </td>
                            <td><span className={r.chip}>{r.st}</span></td>
                            <td className={NUM}>{r.n}</td>
                            <td className={NUM}>{r.ok}</td>
                            <td className={NUM}>{r.err}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="flex flex-col gap-1 px-4 py-3 border-t border-line bg-subtle-bg text-sm">
                      <b className="font-semibold text-strong">Lần {run.id} · {run.st}</b>
                      {(run.lines || []).map((l) => <span key={l.t}>{l.t}</span>)}
                    </div>
                  </section>
                  <div className="flex flex-col gap-4 min-w-0">
                    <section className={PANEL} aria-label="Từ HRM vào MiraiKobo">
                      <div className={PH_ROW}><h2 className={HD}>Từ HRM vào MiraiKobo</h2></div>
                      <div className="flex flex-col gap-2 items-start p-4">
                        <p className="m-0 text-sm">3 tài khoản mới đồng bộ về <b>chưa được kích hoạt</b>.</p>
                        <button className="btn sm" type="button" onClick={goWait}>Xem 3 người chờ kích hoạt</button>
                      </div>
                    </section>
                    <section className={PANEL} aria-label="Ghép đơn vị eOffice">
                      <div className={PH_ROW}>
                        <h2 className={HD}>Ghép đơn vị eOffice</h2>
                        <span className="text-xs text-muted">38 đơn vị · 1 mã chưa ghép</span>
                      </div>
                      <table className="table small">
                        <thead>
                          <tr><th className="w-32">Mã eOffice</th><th>Đơn vị</th></tr>
                        </thead>
                        <tbody>
                          {(maps || []).map((m) => (
                            <tr key={m.code}>
                              <td className={CODE}>{m.code}</td>
                              <td>
                                {m.ok ? m.unit : (
                                  <span className="flex flex-col gap-1 items-start">
                                    <button className="btn sm" type="button">Chọn đơn vị…</button>
                                    <span className="text-xs text-error">2 người đang chờ</span>
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </section>
                  </div>
                </div>
              ) : null}

              {isVh && vIsAudit ? (
                <section className={PANEL} aria-label="Nhật ký thao tác">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Nhật ký thao tác</h2>
                    <span className="grow" />
                    <div className={SEG_FIT} role="radiogroup" aria-label="Lọc nhật ký">
                      {(audF || []).map((o) => (
                        <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                      ))}
                    </div>
                  </div>
                  {(auds || []).length ? (
                    <table className="table">
                      <thead>
                        <tr>
                          <th className="w-28">Thời gian</th>
                          <th>Đối tượng</th>
                          <th>Hành động</th>
                          <th className="w-44">Người thực hiện</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(auds || []).map((a) => (
                          <tr key={a.id}>
                            <td className="tabular-nums">{a.at}</td>
                            <td>{a.obj}</td>
                            <td className="text-subtle">{a.act}</td>
                            <td><span className={WHO}><span className={AV}>{a.ini}</span><span className="truncate">{a.who}</span></span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : <EmptyState compact title="Không có thao tác nào" />}
                </section>
              ) : null}

              {isVh && vIsErr ? (
                <section className={PANEL} aria-label="Nhật ký lỗi">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Nhật ký lỗi</h2>
                    <span className="chip chip-warn">{errOpen} chưa xử lý</span>
                  </div>
                  <table className="table">
                    <thead>
                      <tr>
                        <th className="w-28">Thời gian</th>
                        <th className="w-20">Mã</th>
                        <th>Thông báo</th>
                        <th className="w-48">Trạng thái xử lý</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(errs || []).map((e) => (
                        <tr key={e.id}>
                          <td className="tabular-nums">{e.at}</td>
                          <td><span className={e.codeChip}>{e.code}</span></td>
                          <td>{e.msg}</td>
                          <td>
                            {e.done ? <span className="chip chip-ok">Đã xử lý</span> : <button className="btn sm" type="button" onClick={e.fix}>Đánh dấu đã xử lý</button>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ) : null}

              {isVh && vIsHealth ? (
                <section className={PANEL} aria-label="Tình trạng hệ thống">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Tổng trạng thái</h2>
                    <span className={healthSum.chip}>{healthSum.v}</span>
                    <span className="grow" />
                    <span className="text-xs text-muted">{healthSum.src}</span>
                  </div>
                  <table className="table">
                    <thead>
                      <tr>
                        <th className="w-44">Thành phần</th>
                        <th className="w-32">Tình trạng</th>
                        <th>Chi tiết</th>
                        <th className="w-40">Nguồn kiểm tra</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(health || []).map((h) => (
                        <tr key={h.name}>
                          <td className="font-medium text-strong">{h.name}</td>
                          <td><span className={h.chip}>{h.st}</span></td>
                          <td>{h.v}</td>
                          <td className="text-muted">{h.src}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ) : null}

              {isSso ? (
                <>
                  <div className="flex gap-2.5 items-center">
                    <span className="text-sm text-muted">Xem trước</span>
                    <div className={SEG_FIT} role="radiogroup" aria-label="Xem trước trang đăng nhập">
                      {(ssOpts || []).map((o) => (
                        <button key={o.id} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-4 items-start">
                    <figure className="m-0 border border-line rounded-lg bg-sunken overflow-hidden flex flex-col" aria-label="Xem trước trang">
                      <div className="flex gap-1.5 items-center px-3 py-2 bg-white border-b border-line text-xs text-muted" aria-hidden="true">
                        <i className={DOT} /><i className={DOT} /><i className={DOT} /><span className="ml-2 font-mono">{ssUrl}</span>
                      </div>
                      <div className="p-7 flex justify-center items-start min-h-107.5">
                        {ssLogin ? (
                          <div className={LC}>
                            <LoginBrand />
                            <h3 className="m-0 text-base font-semibold text-strong">Đăng nhập</h3>
                            <p className="m-0 text-sm text-muted">Dùng tài khoản công ty để đăng nhập.</p>
                            <button className="btn primary justify-center" type="button">Đăng nhập bằng SSO của Công ty Demo</button>
                            <span className="text-xs text-muted text-center">Đăng nhập tài khoản nội bộ chỉ mở khi SSO gặp sự cố</span>
                          </div>
                        ) : null}
                        {ssLocal ? (
                          <div className={LC}>
                            <LoginBrand />
                            <div className="banner warn"><Icon d={IC.alert} /><span>SSO đang tạm gián đoạn. Vui lòng đăng nhập bằng tài khoản nội bộ.</span></div>
                            <label className="af m-0">
                              <span className="af-label">Tên đăng nhập</span>
                              <input className="input" placeholder="tên đăng nhập nội bộ" readOnly />
                            </label>
                            <label className="af m-0">
                              <span className="af-label">Mật khẩu</span>
                              <input className="input" type="password" defaultValue="••••••••" readOnly />
                            </label>
                            <button className="btn primary justify-center" type="button">Đăng nhập</button>
                          </div>
                        ) : null}
                        {ssLoop ? (
                          <div className={LC}>
                            <LoginBrand />
                            <div className="banner err">
                              <Icon d={IC.alert} />
                              <span><b className="block">Không nhận được phiên đăng nhập SSO</b>Bạn đã đăng nhập ở cổng SSO nhưng MiraiKobo chưa nhận được phiên đăng nhập. Hãy thử lại hoặc liên hệ quản trị.</span>
                            </div>
                            <button className="btn justify-center" type="button">Thử đăng nhập lại</button>
                          </div>
                        ) : null}
                        {ssNo ? (
                          <div className={LC}>
                            {ssNoWait ? (
                              <>
                                <span className="w-11 h-11 rounded-full bg-warning-bg text-warning inline-flex items-center justify-center flex-none"><Icon d={IC.alert} size={20} /></span>
                                <h3 className="m-0 text-base font-semibold text-strong">Tài khoản chưa được phân quyền</h3>
                                <p className="m-0 text-sm">Bạn đã đăng nhập thành công bằng SSO, hệ thống nhận ra bạn là nhân viên của Công ty Demo, nhưng tài khoản chưa được cấp quyền dùng Giao việc.</p>
                                <p className="m-0 text-sm text-muted">Quản trị viên đã nhận được thông báo. Khi được cấp quyền, bấm <b>Thử lại</b> để vào hệ thống.</p>
                                {ssStill ? <p className="m-0 text-xs text-warning" role="status">Vẫn chưa có quyền. Không gửi thêm thông báo cho quản trị trong 24 giờ.</p> : null}
                                <div className="flex gap-2">
                                  <button className="btn primary" type="button" onClick={ssRetry}>Thử lại</button>
                                  <button className="btn" type="button">Đăng xuất</button>
                                </div>
                              </>
                            ) : null}
                            {ssIn ? (
                              <>
                                <span className="w-11 h-11 rounded-full bg-success-bg text-success inline-flex items-center justify-center flex-none"><Icon d={IC.check} size={20} /></span>
                                <h3 className="m-0 text-base font-semibold text-strong">Đã được cấp quyền</h3>
                                <p className="m-0 text-sm">Tài khoản của bạn đã được cấp quyền dùng Giao việc. Đang chuyển tới Trang của tôi…</p>
                              </>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </figure>
                    <section className={PANEL} aria-label="Cấu hình đăng nhập">
                      <div className={PH_ROW}><h2 className={HD}>Cấu hình đăng nhập</h2></div>
                      <dl className="m-0 flex flex-col gap-2 p-4">
                        {(ssConf || []).map((l) => (
                          <div key={l.k} className={LN}><dt className="text-muted">{l.k}</dt><dd className="m-0">{l.v}</dd></div>
                        ))}
                      </dl>
                      {ssNo ? (
                        <>
                          <SetGroup label="Đang chờ cấp quyền · 1" />
                          <div className="flex items-center gap-2 px-4 py-2.5 text-sm">
                            <span className={WHO}>
                              <span className={AV}>BT</span>
                              <span className="truncate">Bùi Đức Thắng <span className="text-xs text-muted">NV-0611 · Phòng Kỹ thuật</span></span>
                            </span>
                            <span className="grow" />
                            <button className="btn sm" type="button" onClick={ssGrant}>{ssGrantLabel}</button>
                          </div>
                        </>
                      ) : null}
                    </section>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
        {toast ? <Toast onDone={closeToast}>{toast}</Toast> : null}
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
