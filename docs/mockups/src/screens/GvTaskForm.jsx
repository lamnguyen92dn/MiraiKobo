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
const PEOPLE = [{ id: 'ha', name: 'Phạm Thu Hà', role: 'Chủ trì' }, { id: 'long', name: 'Đỗ Văn Long', role: 'Phối hợp' }, { id: 'tam', name: 'Lê Minh Tâm', role: 'Phối hợp' }];
const KNL = [{ id: 'k01', code: 'KNL01', name: 'Tổng hợp – báo cáo', level: 'Mức 3' }, { id: 'k07', code: 'KNL07', name: 'Tổ chức sự kiện', level: 'Mức 2' }, { id: 'k02', code: 'KNL02', name: 'Hành chính – văn thư', level: 'Mức 2' }];
const W0 = { k01: 50, k07: 30, k02: 20 };
const A0 = { 'ha|k01': 60, 'long|k01': 40, 'tam|k01': 0, 'ha|k07': 20, 'long|k07': 0, 'tam|k07': 50, 'ha|k02': 0, 'long|k02': 0, 'tam|k02': 80 };
const F = (id, label, kind, req, def, opts, sample, cond) => ({ id, label, kind, req, def, opts: opts || [], sample: sample || def, cond: cond || '' });
const TYPES = [
  { id: 'th', name: 'Công việc thường', code: 'CV_THUONG', leadReq: false, fields: [] },
  { id: 'bc', name: 'Báo cáo định kỳ', code: 'BC_DINH_KY', leadReq: true, fields: [F('ky', 'Kỳ báo cáo', 'choice', true, 'Quý 4/2026', ['Tháng 12/2026', 'Quý 4/2026', 'Năm 2026']), F('noinhan', 'Nơi nhận báo cáo', 'text', true, 'Văn phòng Công ty'), F('sohieu', 'Số hiệu văn bản', 'text', false, '')] },
  { id: 'sk', name: 'Sự kiện / Hội nghị', code: 'SU_KIEN', leadReq: false, fields: [F('diadiem', 'Địa điểm', 'text', true, 'Hội trường tầng 3'), F('ngay', 'Ngày diễn ra', 'date', true, '', null, '19/12/2026'), F('songuoi', 'Số người dự kiến', 'number', true, '120'), F('khach', 'Có khách mời ngoài', 'bool', false, 'Không', ['Không', 'Có']), F('dskhach', 'Danh sách khách mời', 'text', true, '', null, 'Đại diện Công đoàn Tổng công ty, 2 khách mời', 'khach')] },
  { id: 'attt', name: 'Xử lý ATTT phần mềm', code: 'ATTT_PM', leadReq: true, fields: [F('heth', 'Hệ thống bị ảnh hưởng', 'choice', true, 'Cổng eOffice', ['Cổng eOffice', 'Phần mềm kế toán', 'Website nội bộ']), F('mucdo', 'Mức độ', 'choice', true, '', ['Thấp', 'Trung bình', 'Cao', 'Nghiêm trọng']), F('masc', 'Mã sự cố', 'text', false, '')] }
];
const TABS = [
  { id: 'giao', label: 'Giao việc' },
  { id: 'dx', label: 'Đề xuất công việc' },
  { id: 'ht', label: 'Hồi tố' }
];
const HT = [
  { code: 'HT-0013', name: 'Hỗ trợ đoàn kiểm toán nội bộ', st: 'Nháp', when: 'Lưu nháp 03/12 · 01/12 → 05/12', type: 'Công việc thường', start: '01/12/2026', end: '05/12/2026', reason: 'Đoàn kiểm toán đến đột xuất, Giám đốc giao miệng, không kịp lập việc trên hệ thống.', result: 'Cung cấp 46 bộ chứng từ, giải trình 3 nội dung chi; biên bản làm việc đã ký.', files: [{ name: 'bien-ban-kiem-toan.pdf', size: '1,2 MB' }], members: 'Phạm Thu Hà (Chủ trì) · KNL01 Tổng hợp – báo cáo 100% · Hà 100%' },
  { code: 'HT-0012', name: 'Tiếp đoàn kiểm tra ATVSLĐ quý 4', st: 'Đã duyệt', when: 'Duyệt 01/12 · 18/11 → 19/11', type: 'Sự kiện / Hội nghị', start: '18/11/2026', end: '19/11/2026', reason: 'Đoàn kiểm tra báo trước 1 ngày, phòng tiếp đón ngay.', result: 'Chuẩn bị hồ sơ ATVSLĐ, bố trí phòng họp, biên bản kiểm tra không có kiến nghị nặng.', files: [{ name: 'bien-ban-atvsld.pdf', size: '820 KB' }, { name: 'danh-sach-ho-so.xlsx', size: '24 KB' }], members: 'Phạm Thu Hà (Chủ trì) 70% · Đỗ Văn Long 30% · KNL07 Tổ chức sự kiện 100%' },
  { code: 'HT-0011', name: 'Soạn thảo quy chế văn hóa công sở', st: 'Đã duyệt', when: 'Duyệt 25/11 · 02/11 → 20/11', type: 'Công việc thường', start: '02/11/2026', end: '20/11/2026', reason: 'Làm theo chỉ đạo tại cuộc họp giao ban, chưa lập việc.', result: 'Dự thảo quy chế 12 điều, đã lấy ý kiến 6 phòng.', files: [{ name: 'du-thao-quy-che.docx', size: '88 KB' }], members: 'Phạm Thu Hà (Chủ trì) · KNL01 100%' },
  { code: 'HT-0010', name: 'Tổng hợp ý kiến dự thảo nội quy lao động', st: 'Đã trả lại', when: 'Trả lại 20/11 · 03/11 → 10/11', type: 'Công việc thường', start: '03/11/2026', end: '10/11/2026', reason: 'Việc phát sinh trong tuần lễ hội nghị người lao động.', result: 'Bảng tổng hợp 58 ý kiến của 9 đơn vị.', files: [], members: 'Phạm Thu Hà (Chủ trì) · KNL01 100%', back: 'Bổ sung biên bản họp làm minh chứng.' },
  { code: 'HT-0009', name: 'Rà soát danh bạ điện thoại nội bộ', st: 'Đã duyệt', when: 'Duyệt 10/11 · 20/10 → 24/10', type: 'Công việc thường', start: '20/10/2026', end: '24/10/2026', reason: 'Việc nhỏ làm ngay theo đề nghị của Văn phòng.', result: 'Danh bạ 214 số đã cập nhật.', files: [{ name: 'danh-ba-2026.xlsx', size: '31 KB' }], members: 'Phạm Thu Hà (Chủ trì) · KNL02 100%' }
];
const HTCHIP = { 'Nháp': 'chip chip-plain', 'Chờ duyệt': 'chip chip-info', 'Đã duyệt': 'chip chip-ok', 'Đã trả lại': 'chip chip-err' };
const ICON_OK = 'M20 6 9 17l-5-5';
const ICON_ERR = 'M12 8v5M12 16.5v.5M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z';
const clamp = (v) => Math.max(0, Math.min(100, v));
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Đặt lại phông của nút theo phần tử cha (không có preflight).
const FONT_INH = '[font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit]';
// Đầu khối: tiêu đề, chip trạng thái dồn sang phải (thêm ml-auto trên chip).
const BH = 'flex gap-2.5 items-center';
const BH_H3 = 'm-0 text-[15px]';
// Biểu mẫu: lưới hai cột, ô trường, nhãn, ô nhập, ô chỉ đọc, dòng báo lỗi.
const G2 = 'grid grid-cols-2 gap-3';
const FLD = 'flex flex-col gap-1.25 min-w-0';
const LBL = 'text-[13px] font-medium text-fg flex gap-1.5 items-center flex-wrap';
const INPUT = 'input h-9 text-[13.5px]';
const AREA = 'input h-auto py-2 px-3 text-[13.5px] leading-[1.45] resize-none';
const SEL = 'sel-trigger h-9 text-[13.5px]';
const RO = 'flex items-center min-h-9 py-1.5 px-3 rounded-xl bg-bg text-[13.5px] leading-[1.4]';
const ERR = 'text-[12px] text-[#a12a2a] flex gap-2 items-center';
// Nút chọn ngày của trường bổ sung; ph là chưa chọn, bad là bắt buộc mà trống.
const dateBtn = (ph, bad) => 'flex items-center justify-between gap-2 w-full h-9 py-0 pr-2.5 pl-3 border rounded-xl bg-white [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] cursor-pointer text-left'
  + (ph ? ' text-[#9aa1ad]' : ' text-fg') + (bad ? ' border-[#e5484d]' : ' border-line-strong');
// Nút của nhóm lựa chọn; on là đang chọn, bad là bắt buộc mà trống.
const segBtn = (on, bad) => 'h-7.5 py-0 px-2.5 border rounded-[9px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] cursor-pointer'
  + (bad ? ' border-[#f0b3b3]' : on ? ' border-primary' : ' border-line-strong')
  + (on ? ' bg-[#f2f5fc] text-primary font-semibold' : ' bg-white text-fg [font-weight:inherit]');
// Thẻ tệp đính kèm và thẻ thành viên, kèm nút gỡ.
const FILE = 'inline-flex gap-1.5 items-center py-1 pr-1.5 pl-2.5 border border-line-strong rounded-full text-[12.5px] bg-white';
const FILE_X = `w-5 h-5 border-0 rounded-full bg-transparent text-[#9aa1ad] cursor-pointer ${FONT_INH}`;
// Ma trận phân bổ KNL: mỗi hàng là một lưới, mỗi ô là một span. Hàng tổng (MC_F) không có viền dưới.
const MR3 = 'grid grid-cols-[132px_repeat(3,minmax(0,1fr))] text-[12.5px]';
const MR2 = 'grid grid-cols-[132px_repeat(2,minmax(0,1fr))] text-[12.5px]';
const MC0 = 'py-1.75 px-2 border-r border-r-[#f1f2f5] last:border-r-0 flex flex-col justify-center gap-px min-w-0';
const MC = MC0 + ' border-b border-b-line';
const MC_H = MC + ' bg-[#f9fafb]';
const MC_W = MC + ' bg-[#fbfcfe]';
const MC_F = MC0 + ' bg-[#f9fafb]';
const MC_SMALL = 'text-[11px] text-muted';
const MC_EM = 'not-italic text-[11px] font-semibold';
const OK_C = 'text-[#0f6b4e]', BAD_C = 'text-[#a12a2a]';
// Ô tăng giảm tỷ lệ trong ma trận.
const STEP = 'inline-flex items-center gap-0.5 border border-line-strong rounded-[9px] bg-white p-px';
const STEP_BTN = 'w-5.5 h-5.5 border-0 rounded-[7px] bg-transparent text-[#4b5563] [font-family:inherit] [font-weight:inherit] [font-style:inherit] text-[14px] leading-none cursor-pointer hover:bg-[#eef1f6] hover:text-primary';
const STEP_B = 'min-w-10 text-center tabular-nums text-[12.5px]';
// Nhãn tổng mỗi cột: đủ hoặc lệch 100%.
const TOT_B = 'inline-flex items-center justify-center py-px px-2 rounded-full text-[11.5px] font-semibold whitespace-nowrap';
const TOT = { ok: TOT_B + ' bg-[#e3f4ec] text-[#0f6b4e]', bad: TOT_B + ' bg-[#fde7e7] text-[#a12a2a]' };
// Bước của tuyến duyệt; RS_M là bước tự động.
const RS = 'flex gap-2.5 items-start text-[13px] leading-[1.45]';
const RS_I = 'not-italic w-5.5 h-5.5 rounded-full text-[12px] font-bold inline-flex items-center justify-center flex-none';
const RS_N = RS_I + ' bg-[#e8edf8] text-primary';
const RS_M = RS_I + ' bg-[#fdf1dc] text-[#8a5300]';
const RS_SMALL = 'block text-muted text-[12px]';
// Dòng lịch sử: chấm tròn bên trái, vạch nối xuống dòng sau (trừ dòng cuối).
const TL_LI = "relative pb-3 pl-5.5 text-[12.5px] leading-[1.45] before:content-[''] before:absolute before:left-1.5 before:top-3.5 before:bottom-0 before:w-0.5 before:bg-line-strong last:before:hidden";
const TL_I = 'absolute left-0 top-0.75 rounded-full [box-shadow:0_0_0_3px_#fff]';
const TL_SMALL = 'block text-muted text-[11.5px]';
// Mục trong danh sách hồ sơ hồi tố; on là hồ sơ đang xem.
const hi = (on) => `flex flex-col gap-0.5 w-full py-2 px-2.5 border-0 rounded-[10px] ${FONT_INH} text-left cursor-pointer text-fg `
  + (on ? 'bg-[#f2f5fc] [box-shadow:inset_3px_0_0_#1746a2]' : 'bg-transparent hover:bg-bg');
// Thanh trạng thái dính ở cuối biểu mẫu: đỏ khi còn mục chưa hợp lệ, xanh khi đã đủ.
const BAR = 'sticky bottom-0 z-5 flex gap-3 items-center py-3 px-4 border rounded-[14px] [box-shadow:0_-4px_16px_rgb(16_24_40_/_.06)]';
const goiTen = (ds) => (ds.length <= 2 ? ds.join(', ') : ds.slice(0, 2).join(', ') + ' và ' + (ds.length - 2) + ' mục nữa');

function useGvTaskForm() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const tab = s.tab || 'giao';
  const mode = s.mode || 'create';
  const isEdit = mode === 'edit';
  const ty = TYPES.find((t) => t.id === (s.type || 'sk'));
  const xv = s.xv || {};
  const val = (f) => (f.id in xv ? xv[f.id] : f.def);
  const w = s.w || W0;
  const a = s.a || A0;
  const set = (patch) => setState({ ...patch, msg: '' });
  // Khối 2: trường bổ sung
  const visible = ty.fields.filter((f) => !f.cond || val(ty.fields.find((g) => g.id === f.cond)) === 'Có');
  const extra = visible.map((f) => {
    const v = val(f);
    const missing = f.req && !v;
    const fill = () => set({ xv: { ...xv, [f.id]: f.sample } });
    return {
      label: f.label, req: f.req,
      isText: f.kind === 'text' || f.kind === 'number', isDate: f.kind === 'date', isChoice: f.kind === 'choice' || f.kind === 'bool',
      value: v, ph: 'Nhập ' + f.label.toLowerCase(), inCls: INPUT + (missing ? ' invalid' : ''),
      dateText: v || 'Chọn ngày', dateCls: dateBtn(!v, missing),
      opts: f.opts.map((o) => ({ label: o, on: o === v, cls: segBtn(o === v, missing), pick: () => set({ xv: { ...xv, [f.id]: o } }) })),
      missing, fill,
      wrapCls: FLD + (f.id === 'dskhach' || f.id === 'mucdo' ? ' af-wide' : '')
    };
  });
  const extraBlocking = extra.some((f) => f.missing);
  const t1 = extraBlocking ? ['Thông tin bổ sung theo Loại công việc'] : [];
  // Khối 4: ma trận
  const wTotal = KNL.reduce((n, k) => n + w[k.id], 0);
  const colTot = {}; KNL.forEach((k) => { colTot[k.id] = PEOPLE.reduce((n, p) => n + a[p.id + '|' + k.id], 0); });
  const leadOk = KNL.some((k) => a['ha|' + k.id] > 0);
  const t2 = [];
  if (wTotal !== 100) t2.push(wTotal < 100 ? 'tỷ trọng KNL còn thiếu ' + (100 - wTotal) + '%' : 'tỷ trọng KNL vượt ' + (wTotal - 100) + '%');
  KNL.forEach((k) => { const c = colTot[k.id]; if (c !== 100) t2.push('KNL "' + k.name + '" ' + (c < 100 ? 'còn thiếu ' + (100 - c) + '%' : 'vượt ' + (c - 100) + '%')); });
  if (!leadOk) t2.push('Chủ trì phải có tỷ lệ lớn hơn 0 ở ít nhất một KNL');
  const count = t1.length + t2.length;
  const summary = [t1.length ? goiTen(t1) : '', t2.length ? 'Thành viên & KNL: ' + goiTen(t2) : ''].filter(Boolean).join(' · ');
  const msg = s.msg || '';
  const code = isEdit ? 'GV-0148' : 'GV-0149';
  const MSG = {
    err: ['banner err', ICON_ERR, 'Chưa giao được. Còn thiếu: ' + [].concat(t1, t2).join(' · ') + '. Sửa các ô viền đỏ rồi bấm lại.'],
    draft: ['banner info', ICON_OK, 'Đã lưu nháp ' + code + '. Người được giao chưa nhận thông báo.'],
    ok: ['banner ok', ICON_OK, 'Đã giao việc ' + code + ' "Tổ chức hội nghị tổng kết công tác năm 2026". Đã thông báo cho Phạm Thu Hà, Đỗ Văn Long, Lê Minh Tâm qua ứng dụng và Zalo.']
  };
  // Tab Đề xuất
  const dxStep = s.dx || 'form';
  const CHK = (t, sub) => ({ t, s: sub, cls: 'chk chk-ok', d: ICON_OK });
  // Tab Hồi tố
  const htSel = s.ht || 'HT-0013';
  const htSent = !!s.htSent;
  const fixed = !!s.htFixed;
  const items = HT.map((h) => (h.code === 'HT-0013' && htSent ? { ...h, st: 'Chờ duyệt', when: 'Gửi 04/12 · 01/12 → 03/12' } : h));
  const isNew = htSel === 'new';
  const h = isNew ? { code: 'Hồ sơ mới', name: '', st: 'Nháp', type: '', start: '', end: '', reason: '', result: '', files: [], members: 'Chưa chọn thành viên · chưa chọn KNL' } : items.find((x) => x.code === htSel);
  const isDraftSel = h.code === 'HT-0013';
  const end = isDraftSel && fixed ? '03/12/2026' : h.end;
  const dateBad = isDraftSel && !fixed;
  const canEdit = h.st === 'Nháp' || h.st === 'Đã trả lại';
  const htMsg = s.htMsg || '';
  let banner = '', bannerCls = 'banner info';
  if (h.st === 'Chờ duyệt') banner = 'Đang chờ Nguyễn Văn An duyệt: hồ sơ khóa, không sửa được.';
  if (h.st === 'Đã duyệt') { banner = 'Đã duyệt. Công việc đã được ghi nhận ở trạng thái Hoàn thành (hồi tố), chỉ đọc.'; bannerCls = 'banner ok'; }
  if (h.st === 'Đã trả lại') { banner = 'Lý do trả lại: ' + h.back + ' Sửa và gửi lại hồ sơ này.'; bannerCls = 'banner err'; }
  if (isDraftSel && htMsg === 'err') { banner = 'Chưa gửi được: Ngày bắt đầu/kết thúc phải ở quá khứ.'; bannerCls = 'banner err'; }
  if (isNew) { banner = 'Còn 6 mục chưa hợp lệ: Tên, Loại, Ngày bắt đầu, Ngày kết thúc, Lý do hồi tố, Kết quả. Thành viên & KNL: chưa chọn.'; bannerCls = 'banner warn'; }
  const cnt = (st) => items.filter((x) => x.st === st).length;
  return {
    nav: gvNav('gvtask', tab === 'giao' ? 'ld' : 'cv'),
    who: tab === 'giao' ? WHO6.ld : tab === 'dx' ? WHO6.cvTam : WHO6.cvHa,
    eyebrow: tab === 'giao' ? (isEdit ? 'Giao việc › Công việc › GV-0148 › Sửa' : 'Giao việc › Công việc › Giao việc mới') : tab === 'dx' ? 'Giao việc › Công việc › Đề xuất công việc' : 'Giao việc › Công việc › Hồi tố',
    title: tab === 'giao' ? (isEdit ? 'Sửa công việc nháp' : 'Giao việc') : tab === 'dx' ? 'Đề xuất công việc' : 'Công việc hồi tố',
    subtitle: tab === 'giao' ? 'Giao việc cho thành viên trong phòng và phân bổ tỷ lệ theo KNL.' : tab === 'dx' ? 'Đề xuất công việc mới để Lãnh đạo phòng duyệt.' : 'Ghi nhận công việc đã thực hiện nhưng chưa được giao trên hệ thống.',
    isGiao: tab === 'giao', isDx: tab === 'dx', isHt: tab === 'ht',
    tabs: TABS.map((t) => ({ ...t, on: t.id === tab, cls: t.id === tab ? 'on' : '', pick: () => setState({ tab: t.id }) })),
    modeBtn: { label: isEdit ? '+ Giao việc mới' : 'Mở nháp GV-0148', pick: () => setState({ mode: isEdit ? 'create' : 'edit', msg: '' }) },
    isEdit, codeText: isEdit ? 'GV-0148 (nháp, lưu 03/12 16:05)' : 'cấp khi lưu', curStatus: isEdit ? 'Nháp' : 'Chưa lưu',
    taskName: 'Tổ chức hội nghị tổng kết công tác năm 2026',
    chungChip: t1.length ? 'chip chip-err' : 'chip chip-ok', chungText: t1.length ? 'Còn thiếu ' + t1.length + ' mục' : 'Đã đủ',
    typeName: ty.name, typeOpen: !!s.typeOpen,
    toggleType: () => setState({ typeOpen: !s.typeOpen }),
    types: TYPES.map((t) => ({ name: t.name, code: t.code, on: t.id === ty.id, cls: 'sel-opt' + (t.id === ty.id ? ' on hl' : ''), pick: () => setState({ type: t.id, typeOpen: false, xv: {}, typeChanged: t.id !== ty.id, msg: '' }) })),
    leadReq: ty.leadReq, leadHint: ty.leadReq ? 'Bắt buộc với loại việc này' : 'Không bắt buộc với loại việc này',
    typeChanged: !!s.typeChanged, noExtra: ty.fields.length === 0, isAttt: ty.id === 'attt',
    extra,
    files: [{ name: 'ke-hoach-hoi-nghi-2026.docx', size: '214 KB' }, { name: 'du-toan-kinh-phi.xlsx', size: '38 KB' }],
    people: PEOPLE.map((p) => ({ ...p, removable: p.role !== 'Chủ trì' })),
    knlChip: t2.length ? 'chip chip-err' : 'chip chip-ok', knlChipText: t2.length ? t2[0] : 'Đã đủ',
    wCls: MC_EM + ' ' + (wTotal === 100 ? OK_C : BAD_C), wText: wTotal + '%' + (wTotal === 100 ? ' · đủ' : wTotal < 100 ? ' · còn thiếu ' + (100 - wTotal) + '%' : ' · vượt ' + (wTotal - 100) + '%'),
    knl: KNL.map((k) => {
      const c = colTot[k.id];
      return { ...k, w: w[k.id],
        wDec: () => set({ w: { ...w, [k.id]: clamp(w[k.id] - 10) } }), wInc: () => set({ w: { ...w, [k.id]: clamp(w[k.id] + 10) } }),
        totCls: c === 100 ? TOT.ok : TOT.bad, totText: c + '%' + (c === 100 ? ' · đủ' : c < 100 ? ' · thiếu ' + (100 - c) + '%' : ' · vượt ' + (c - 100) + '%') };
    }),
    rows: PEOPLE.map((p) => ({ name: p.name, role: p.role, cells: KNL.map((k) => {
      const key = p.id + '|' + k.id; const v = a[key];
      return { v, aria: p.name + ' trong ' + k.name, cls: MC + ' items-center' + (p.role === 'Chủ trì' ? ' bg-[#fbfdff]' : ''),
        bCls: STEP_B + (v === 0 ? ' text-[#9aa1ad] font-medium' : ' text-strong'),
        dec: () => set({ a: { ...a, [key]: clamp(v - 10) } }), inc: () => set({ a: { ...a, [key]: clamp(v + 10) } }) };
    }) })),
    hasMsg: !!msg, msgCls: msg ? MSG[msg][0] : '', msgIcon: msg ? MSG[msg][1] : '', msgText: msg ? MSG[msg][2] : '',
    barCls: BAR + (count ? ' border-[#f0c9c9] bg-[#fff8f8]' : ' border-[#bfe5d3] bg-[#f4fbf7]'),
    barTitleCls: 'text-[14px] ' + (count ? BAD_C : OK_C),
    barTitle: count ? 'Còn ' + count + ' mục chưa hợp lệ' : 'Đã đủ thông tin',
    barText: count ? summary : 'Bấm Giao việc để giao và thông báo cho người thực hiện.',
    draftLabel: isEdit ? 'Lưu thay đổi' : 'Lưu nháp',
    saveDraft: () => setState({ msg: 'draft' }),
    submit: () => setState({ msg: count ? 'err' : 'ok' }),
    dx: {
      head: dxStep === 'sent' ? 'Đã gửi' : 'Kiểm tra và gửi', chip: dxStep === 'sent' ? 'chip chip-info' : 'chip chip-ok', chipText: dxStep === 'sent' ? 'Chờ duyệt' : 'Đã đủ thông tin',
      showChecks: dxStep !== 'sent', isForm: dxStep === 'form', isConfirm: dxStep === 'confirm', isSent: dxStep === 'sent',
      checks: [CHK('Tỷ trọng KNL = 100%', 'KNL01 60% + KNL04 40%'), CHK('Mỗi cột KNL = 100%', '2/2 cột đủ'), CHK('Chủ trì có tỷ lệ > 0', 'Lê Minh Tâm 100%'), CHK('Trường bổ sung bắt buộc', 'Công việc thường: không có trường'), CHK('Tệp đính kèm hợp lệ', '1 tệp')],
      check: () => setState({ dx: 'confirm' }), back: () => setState({ dx: 'form' }), send: () => setState({ dx: 'sent' })
    },
    ht: {
      create: () => setState({ ht: 'new', htMsg: '' }),
      stats: [['Tổng hồ sơ', items.length], ['Nháp của tôi', cnt('Nháp')], ['Chờ duyệt', cnt('Chờ duyệt')], ['Đã duyệt', cnt('Đã duyệt')], ['Đã trả lại', cnt('Đã trả lại')]].map(([k, n]) => ({ k, n })),
      items: items.map((x) => ({ code: x.code, name: x.name, st: x.st, when: x.when, chip: HTCHIP[x.st], cls: hi(x.code === htSel), pick: () => setState({ ht: x.code, htMsg: '' }) })),
      title: isNew ? 'Tạo hồ sơ công việc hồi tố' : (canEdit ? 'Sửa hồ sơ công việc hồi tố · ' : 'Hồ sơ công việc hồi tố · ') + h.code,
      st: isDraftSel && htSent ? 'Chờ duyệt' : h.st, chip: HTCHIP[isDraftSel && htSent ? 'Chờ duyệt' : h.st],
      hasBanner: !!banner, banner, bannerCls,
      name: h.name, type: h.type, start: h.start, end, endCls: INPUT + (dateBad ? ' invalid' : ''), dateBad,
      fixDate: () => setState({ htFixed: true, htMsg: '' }),
      reason: h.reason, result: h.result, files: h.files, members: h.members,
      canEdit, sendLabel: h.st === 'Đã trả lại' ? 'Sửa & gửi lại' : 'Gửi duyệt',
      send: () => { if (isDraftSel) setState(fixed ? { htSent: true, htMsg: '' } : { htMsg: 'err' }); }
    }
  };
}

export default function GvTaskForm() {
  const { nav, who, eyebrow, title, subtitle, isGiao, modeBtn, tabs, codeText, curStatus, isEdit, taskName, typeOpen, toggleType, typeName, types, leadReq, leadHint, chungChip, chungText, typeChanged, noExtra, extra, isAttt, knlChip, knlChipText, people, knl, wCls, wText, rows, files, hasMsg, msgCls, msgIcon, msgText, barCls, barTitleCls, barTitle, barText, saveDraft, draftLabel, submit, isDx, dx, isHt, ht } = useGvTaskForm();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="chip">
      <main className="content">
        <div className="page gap-3.5">
          <header className="page-head">
            <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="sub">{subtitle}</p></div>
            <span className="grow" />
            {" "}
            {isGiao ? (
              <button className="btn" type="button" onClick={modeBtn.pick}>{modeBtn.label}</button>
            ) : null}
          </header>
          <div className="tabs" role="tablist" aria-label="Biểu mẫu">
            {(tabs || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
            ))}
          </div>
          {isGiao ? (
            <>
              <div className="flex gap-4.5 flex-wrap items-center text-[13px] text-muted">
                <span>Phòng quản lý <b className="text-strong font-semibold">Phòng Tổng hợp</b></span>
                <span>Người lập <b className="text-strong font-semibold">Nguyễn Văn An · Lãnh đạo</b></span>
                <span>Mã <b className="text-strong font-semibold">{codeText}</b></span>
                <span>Trạng thái hiện tại <span className="bg-[#eef0f3] text-[#4b5563] inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap">{curStatus}</span></span>
              </div>
              {isEdit ? (
                <div className="callout info">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5" />
                  </svg>
                  <span>Bạn đang sửa công việc ở trạng thái <b>Nháp</b>. Công việc đã giao muốn thay đổi cần lập hồ sơ Điều chỉnh.</span>
                </div>
              ) : null}
              <div className="grid grid-cols-[minmax(0,1fr)_576px] gap-4 items-start">
                <div className="flex flex-col gap-3.5 min-w-0">
                  <section className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Thông tin chung">
                    <div className={BH}><h3 className={BH_H3}>Thông tin chung</h3><span className="chip chip-ok ml-auto">Đã đủ</span></div>
                    <div className={G2}>
                      <div className={`${FLD} af-wide`}>
                        <label className={LBL}>Tên công việc <span className="req-star">*</span></label>
                        <input className={INPUT} defaultValue={taskName} aria-label="Tên công việc" readOnly />
                      </div>
                      <div className={`${FLD} af-wide`}>
                        <label className={LBL}>Nội dung thực hiện <span className="req-star">*</span></label>
                        <textarea className={AREA} rows="2" aria-label="Nội dung thực hiện" readOnly defaultValue={"Lập kế hoạch, chuẩn bị hội trường, tài liệu và khách mời; tổng hợp tham luận của các phòng."} />
                      </div>
                      <div className={FLD}>
                        <label className={LBL}>Loại công việc <span className="req-star">*</span></label>
                        <div className="sel">
                          <button className={SEL} type="button" aria-haspopup="listbox" aria-expanded={typeOpen} onClick={toggleType}>
                            <span className="sel-val">{typeName}</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                          {typeOpen ? (
                            <div className="sel-pop">
                              <ul className="sel-list" role="listbox">
                                {(types || []).map((t, i_t) => (
                                  <li key={i_t} className={t.cls} role="option" aria-selected={t.on} onClick={t.pick}>
                                    <span>{t.name}</span>
                                    <small className="mono">{t.code}</small>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      </div>
                      <div className={FLD}>
                        <label className={LBL}>
                          {"Ban/Phòng chủ trì nghiệp vụ "}
                          {leadReq ? (
                            <span className="req-star">*</span>
                          ) : null}
                        </label>
                        <div className="sel">
                          <button className={SEL} type="button">
                            <span className="sel-val">Phòng Tổng hợp</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </div>
                        <span className="text-[11.5px] text-muted leading-[1.4]">{leadHint}</span>
                      </div>
                      <div className={FLD}>
                        <label className={LBL}>Ưu tiên <span className="req-star">*</span></label>
                        <div className="sel">
                          <button className={SEL} type="button">
                            <span className="sel-val">Cao</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <div className={FLD}>
                        <label className={LBL}>Ngày bắt đầu · Ngày kết thúc (Hạn) <span className="req-star">*</span></label>
                        <div className="flex gap-1.5">
                          <input className={INPUT} defaultValue="07/12/2026" aria-label="Ngày bắt đầu" readOnly />
                          <input className={INPUT} defaultValue="26/12/2026" aria-label="Ngày kết thúc" readOnly />
                        </div>
                      </div>
                    </div>
                  </section>
                  <section className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Thông tin bổ sung theo Loại công việc">
                    <div className={BH}><h3 className={BH_H3}>Thông tin bổ sung theo Loại công việc</h3><span className={`${chungChip} ml-auto`}>{chungText}</span></div>
                    {typeChanged ? (
                      <div className="callout info py-1.75 px-2.5">
                        <span>Đã đổi Loại công việc thành "{typeName}". Giá trị đã nhập ở các trường bổ sung trước đó đã được xóa.</span>
                      </div>
                    ) : null}
                    {noExtra ? (
                      <div className="justify-center border-[1.5px] border-dashed border-[#d5dbe6] rounded-xl py-2.5 px-3 text-[12.5px] text-muted flex gap-2.5 items-center">Loại "Công việc thường" không có trường bổ sung.</div>
                    ) : null}
                    <div className={G2}>
                      {(extra || []).map((f, i_f) => (
                        <div key={i_f} className={f.wrapCls}>
                          <span className={LBL}>
                            {f.label}
                            {f.req ? (
                              <span className="req-star">*</span>
                            ) : null}
                          </span>
                          {" "}
                          {f.isText ? (
                            <input className={f.inCls} defaultValue={f.value} placeholder={f.ph} aria-label={f.label} readOnly onClick={f.fill} />
                          ) : null}
                          {" "}
                          {f.isDate ? (
                            <button className={f.dateCls} type="button" onClick={f.fill}>
                              <span>{f.dateText}</span>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />
                              </svg>
                            </button>
                          ) : null}
                          {f.isChoice ? (
                            <div className="flex gap-1 flex-wrap" role="radiogroup" aria-label={f.label}>
                              {(f.opts || []).map((o, i_o) => (
                                <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                              ))}
                            </div>
                          ) : null}
                          {f.missing ? (
                            <span className={ERR}>Không được để trống.</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                    {isAttt ? (
                      <div className="callout warn py-1.75 px-2.5">
                        <span>Với loại việc này, khi báo hoàn thành phải đính kèm báo cáo ATTT nếu lúc giao chưa có tệp.</span>
                      </div>
                    ) : null}
                  </section>
                </div>
                <div className="flex flex-col gap-3.5 min-w-0">
                  <section className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Thành viên, KNL và phân bổ tỷ lệ">
                    <div className={BH}><h3 className={BH_H3}>Thành viên, KNL và phân bổ tỷ lệ</h3><span className={`${knlChip} ml-auto`}>{knlChipText}</span></div>
                    <div className={G2}>
                      <div className={FLD}>
                        <label className={LBL}>Chủ trì <span className="req-star">*</span></label>
                        <div className="sel">
                          <button className={SEL} type="button">
                            <span className="sel-val">Phạm Thu Hà</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <div className={FLD}>
                        <label className={LBL}>Thêm Phối hợp</label>
                        <div className="sel">
                          <button className={SEL} type="button">
                            <span className="sel-ph">Chọn người trong phòng…</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      {(people || []).map((pp, i_pp) => (
                        <span key={i_pp} className="inline-flex gap-1.5 items-center py-1 pr-1.5 pl-2.5 rounded-full bg-[#f2f5fc] text-[12.5px]">
                          <b className="font-semibold text-strong">{pp.name}</b>
                          <small className="text-primary text-[11.5px]">{pp.role}</small>
                          {pp.removable ? (
                            <button className="w-4.5 h-4.5 border-0 rounded-full bg-transparent text-muted cursor-pointer [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-none" type="button" aria-label={`Xóa ${pp.name}`}>✕</button>
                          ) : null}
                        </span>
                      ))}
                    </div>
                    <div className={FLD}>
                      <label className={LBL}>Thêm KNL</label>
                      <div className="sel">
                        <button className={SEL} type="button">
                          <span className="sel-val">KNL01, KNL07, KNL02</span>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <p className="m-0 py-2 px-2.5 rounded-[10px] bg-[#f7f8fa] text-[12px] text-[#4b5563] leading-[1.5]">Tỷ trọng các KNL cộng lại phải bằng 100%. Trong mỗi KNL, tổng tỷ lệ của các thành viên phải bằng 100%.</p>
                    <div className="border border-line-strong rounded-xl overflow-hidden" role="grid" aria-label="Ma trận phân bổ KNL">
                      <div className={MR3}>
                        <span className={MC_H}><b className="text-[12px]">Thành viên</b></span>
                        {(knl || []).map((k, i_k) => (
                          <span key={i_k} className={MC_H}>
                            <span className="font-mono text-[11px] text-primary font-semibold">{k.code}</span>
                            <span className="font-semibold text-strong text-[12px] leading-[1.25]">{k.name}</span>
                            <small className={MC_SMALL}>{k.level} · <button className="link text-[11px] min-h-0" type="button">Bỏ</button></small>
                          </span>
                        ))}
                      </div>
                      <div className={MR3}>
                        <span className={MC_W}><b>Tỷ trọng <span className="req-star">*</span></b><em className={wCls}>{wText}</em></span>
                        {(knl || []).map((k, i_k) => (
                          <span key={i_k} className={MC_W + ' items-center'}>
                            <span className={STEP}>
                              <button className={STEP_BTN} type="button" aria-label={`Giảm tỷ trọng ${k.name}`} onClick={k.wDec}>−</button>
                              <b className={STEP_B + ' text-strong'}>{k.w}%</b>
                              <button className={STEP_BTN} type="button" aria-label={`Tăng tỷ trọng ${k.name}`} onClick={k.wInc}>+</button>
                            </span>
                          </span>
                        ))}
                      </div>
                      {(rows || []).map((r, i_r) => (
                        <div key={i_r} className={MR3}>
                          <span className={MC}><b>{r.name}</b><small className={MC_SMALL}>{r.role}</small></span>
                          {(r.cells || []).map((c, i_c) => (
                            <span key={i_c} className={c.cls}>
                              <span className={STEP}>
                                <button className={STEP_BTN} type="button" aria-label={`Giảm ${c.aria}`} onClick={c.dec}>−</button>
                                <b className={c.bCls}>{c.v}%</b>
                                <button className={STEP_BTN} type="button" aria-label={`Tăng ${c.aria}`} onClick={c.inc}>+</button>
                              </span>
                            </span>
                          ))}
                        </div>
                      ))}
                      <div className={MR3}>
                        <span className={MC_F}><b>Tổng mỗi cột</b><em className={MC_EM + ' ' + BAD_C}>phải bằng 100%</em></span>
                        {(knl || []).map((k, i_k) => (
                          <span key={i_k} className={MC_F + ' items-center'}><span className={k.totCls}>{k.totText}</span></span>
                        ))}
                      </div>
                    </div>
                  </section>
                  <section className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Tệp đính kèm">
                    <div className={BH}><h3 className={BH_H3}>Tệp đính kèm</h3><span className="chip chip-plain ml-auto">Không bắt buộc</span></div>
                    <div className="flex gap-1.5 flex-wrap">
                      {(files || []).map((x, i_x) => (
                        <span key={i_x} className={FILE}>{x.name} <small className="text-muted">{x.size}</small><button className={FILE_X} type="button" aria-label="Gỡ tệp">✕</button></span>
                      ))}
                      <span className="py-1 px-2.5 border-[1.5px] border-dashed border-[#d5dbe6] rounded-xl text-[12.5px] text-muted flex gap-2.5 items-center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
                        </svg>
                        Kéo thả hoặc
                        <button className="link min-h-5.5" type="button">+ Đính kèm</button>
                      </span>
                    </div>
                  </section>
                </div>
              </div>
              {hasMsg ? (
                <div className={msgCls}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={msgIcon} />
                  </svg>
                  <span>{msgText}</span>
                </div>
              ) : null}
              <div className={barCls} role="status" aria-live="polite">
                <div className="flex flex-col gap-0.5 min-w-0 text-[12.5px] text-[#4b5563] leading-[1.45]"><b className={barTitleCls}>{barTitle}</b><span>{barText}</span></div>
                <span className="grow" />
                {" "}
                <button className="btn" type="button" onClick={saveDraft}>{draftLabel}</button>
                {" "}
                <button className="btn primary" type="button" onClick={submit}>Giao việc</button>
              </div>
            </>
          ) : null}
          {isDx ? (
            <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-4 items-start">
              <div className="flex flex-col gap-3.5 min-w-0">
                <section className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Đề xuất công việc">
                  <div className={BH}><h3 className={BH_H3}>Thông tin chung</h3><span className="chip chip-ok ml-auto">Đã đủ</span></div>
                  <div className={G2}>
                    <div className={`${FLD} af-wide`}>
                      <label className={LBL}>Tên công việc <span className="req-star">*</span></label>
                      <div className={RO + ' text-fg'}>Khảo sát mức độ hài lòng nội bộ</div>
                    </div>
                    <div className={`${FLD} af-wide`}>
                      <label className={LBL}>Nội dung thực hiện <span className="req-star">*</span></label>
                      <div className={RO + ' text-fg'}>Thiết kế phiếu khảo sát, gửi toàn công ty qua eOffice, tổng hợp kết quả và đề xuất cải tiến.</div>
                    </div>
                    <div className={FLD}><label className={LBL}>Loại công việc <span className="req-star">*</span></label><div className={RO + ' text-fg'}>Công việc thường</div></div>
                    <div className={FLD}><label className={LBL}>Ưu tiên <span className="req-star">*</span></label><div className={RO + ' text-fg'}>Trung bình</div></div>
                    <div className={FLD}><label className={LBL}>Ngày bắt đầu <span className="req-star">*</span></label><div className={RO + ' text-fg'}>08/12/2026</div></div>
                    <div className={FLD}><label className={LBL}>Ngày kết thúc <span className="req-star">*</span></label><div className={RO + ' text-fg'}>31/12/2026</div></div>
                  </div>
                </section>
                <section className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Thành viên và KNL của đề xuất">
                  <div className={BH}><h3 className={BH_H3}>Thành viên, KNL và phân bổ tỷ lệ</h3><span className="chip chip-ok ml-auto">Đã đủ</span></div>
                  <div className={FLD}>
                    <label className={LBL}>Chủ trì <span className="req-star">*</span></label>
                    <div className={RO + ' text-muted'}>Lê Minh Tâm</div>
                    <span className="text-[11.5px] text-muted leading-[1.4]">Chủ trì mặc định là người gửi đề xuất. Chỉ Lãnh đạo phòng mới đổi được.</span>
                  </div>
                  <div className="border border-line-strong rounded-xl overflow-hidden">
                    <div className={MR2}>
                      <span className={MC_H}><b className="text-[12px]">Thành viên</b></span>
                      <span className={MC_H}><span className="font-mono text-[11px] text-primary font-semibold">KNL01</span><span className="font-semibold text-strong text-[12px] leading-[1.25]">Tổng hợp – báo cáo</span></span>
                      <span className={MC_H}><span className="font-mono text-[11px] text-primary font-semibold">KNL04</span><span className="font-semibold text-strong text-[12px] leading-[1.25]">Nhân sự – đào tạo</span></span>
                    </div>
                    <div className={MR2}>
                      <span className={MC_W}><b>Tỷ trọng</b><em className={MC_EM + ' ' + OK_C}>100% · đủ</em></span>
                      <span className={MC_W + ' items-center'}><b>60%</b></span>
                      <span className={MC_W + ' items-center'}><b>40%</b></span>
                    </div>
                    <div className={MR2}>
                      <span className={MC}><b>Lê Minh Tâm</b><small className={MC_SMALL}>Chủ trì</small></span>
                      <span className={MC + ' items-center'}><b>100%</b></span>
                      <span className={MC + ' items-center'}><b>100%</b></span>
                    </div>
                    <div className={MR2}>
                      <span className={MC_F}><b>Tổng mỗi cột</b></span>
                      <span className={MC_F + ' items-center'}><span className={TOT.ok}>100%</span></span>
                      <span className={MC_F + ' items-center'}><span className={TOT.ok}>100%</span></span>
                    </div>
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    <span className={FILE}>mau-phieu-khao-sat.docx <small className="text-muted">46 KB</small><button className={FILE_X} type="button" aria-label="Gỡ tệp">✕</button></span>
                  </div>
                </section>
              </div>
              <aside className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Gửi đề xuất">
                <div className={BH}><h3 className={BH_H3}>{dx.head}</h3><span className={`${dx.chip} ml-auto`}>{dx.chipText}</span></div>
                <div className="flex flex-col gap-2.5">
                  {dx.showChecks ? (
                    <div>
                      <h4 className="mt-0 mb-1.5 mx-0">Kiểm tra trước khi gửi</h4>
                      <ul className="chk-list compact">
                        {(dx.checks || []).map((c, i_c) => (
                          <li key={i_c} className={c.cls}>
                            <span className="chk-icon">
                              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d={c.d} />
                              </svg>
                            </span>
                            <div><b className="text-[13px]">{c.t}</b><small>{c.s}</small></div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <div>
                    <h4 className="mt-0 mb-2 mx-0">Tuyến duyệt</h4>
                    <div className="flex flex-col gap-2">
                      <div className={RS}>
                        <i className={RS_N}>1</i>
                        <div>Lãnh đạo phòng: <b>Nguyễn Văn An</b><small className={RS_SMALL}>Duyệt (được sửa nội dung trước khi duyệt) hoặc trả lại kèm lý do</small></div>
                      </div>
                      <div className={RS}>
                        <i className={RS_M}>⚡</i>
                        <div>Chuyển sang Đang thực hiện<small className={RS_SMALL}>Tự động sau khi duyệt · thông báo cho người được giao</small></div>
                      </div>
                    </div>
                  </div>
                  {dx.isSent ? (
                    <>
                      <div className="banner ok">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                        <span>Đã gửi đề xuất. Công việc <b>GV-0147</b> đã được tạo ở trạng thái Chờ duyệt và đang chờ Lãnh đạo phòng duyệt.</span>
                      </div>
                      <ul className="list-none m-0 p-0 flex flex-col gap-0">
                        <li className={TL_LI}>
                          <i className={TL_I + ' w-3.5 h-3.5 bg-[#22a06b]'} />
                          Lê Minh Tâm gửi hồ sơ Đề xuất công việc
                          <small className={TL_SMALL}>03/12 16:20 · 5/5 mục kiểm tra đạt · GV-0147 ở trạng thái Chờ duyệt</small>
                        </li>
                        <li className={TL_LI}><i className={TL_I + ' w-3.5 h-3.5 bg-primary'} />Chờ Nguyễn Văn An duyệt<small className={TL_SMALL}>Hàng chờ "Duyệt công việc"</small></li>
                        <li className={TL_LI}><i className={TL_I + ' w-2.5 h-2.5 bg-white border-2 border-dashed border-[#9aa1ad]'} />GV-0147 chuyển sang Đang thực hiện<small className={TL_SMALL}>08/12 → 31/12</small></li>
                      </ul>
                    </>
                  ) : null}
                  {dx.isConfirm ? (
                    <div className="banner info"><span>Xác nhận gửi: sau khi gửi, bạn không sửa được nữa cho tới khi Lãnh đạo trả lại.</span></div>
                  ) : null}
                  <div className="flex gap-2 flex-wrap">
                    {dx.isForm ? (
                      <>
                        <button className="btn" type="button">Lưu nháp</button>
                        <button className="btn primary" type="button" onClick={dx.check}>Kiểm tra và gửi đề xuất</button>
                      </>
                    ) : null}
                    {" "}
                    {dx.isConfirm ? (
                      <>
                        <button className="btn" type="button" onClick={dx.back}>Quay lại sửa</button>
                        <button className="btn primary" type="button" onClick={dx.send}>Xác nhận gửi đề xuất</button>
                      </>
                    ) : null}
                    {" "}
                    {dx.isSent ? (
                      <>
                        <button className="btn" type="button" onClick={dx.back}>Xem lại biểu mẫu</button>
                        <a className="btn" href="#/GvData">Xem GV-0147</a>
                      </>
                    ) : null}
                  </div>
                </div>
              </aside>
            </div>
          ) : null}
          {isHt ? (
            <div className="grid grid-cols-[320px_minmax(0,1fr)] gap-4 items-start">
              <div className="flex flex-col gap-2.5">
                <div className="row-between">
                  <h3 className="m-0">Công việc hồi tố</h3>
                  <button className="btn sm primary" type="button" onClick={ht.create}>+ Tạo hồ sơ hồi tố</button>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {(ht.stats || []).map((x, i_x) => (
                    <div key={i_x} className="border border-line rounded-[10px] py-1.5 px-2 bg-white text-[11.5px] text-muted"><b className="block text-[17px] text-strong">{x.n}</b>{x.k}</div>
                  ))}
                </div>
                <div className="flex flex-col gap-0.5 border border-line rounded-[14px] bg-white p-2" role="listbox" aria-label="Hồ sơ hồi tố">
                  {(ht.items || []).map((h, i_h) => (
                    <button key={i_h} className={h.cls} type="button" onClick={h.pick}>
                      <span className="row-between gap-1.5"><small className="mono text-[11.5px] text-muted">{h.code}</small><span className={h.chip}>{h.st}</span></span>
                      <b className="text-[13px] font-semibold text-strong leading-[1.35]">{h.name}</b>
                      <small className="text-[11.5px] text-muted">{h.when}</small>
                    </button>
                  ))}
                </div>
              </div>
              <section className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Hồ sơ hồi tố">
                <div className={BH}><h3 className={BH_H3}>{ht.title}</h3><span className={`${ht.chip} ml-auto`}>{ht.st}</span></div>
                {ht.hasBanner ? (
                  <div className={ht.bannerCls}><span>{ht.banner}</span></div>
                ) : null}
                <h4 className="m-0">Thông tin công việc (đã thực hiện trong quá khứ)</h4>
                <div className={G2}>
                  <div className={`${FLD} af-wide`}>
                    <label className={LBL}>Tên công việc <span className="req-star">*</span></label>
                    <input className={INPUT} defaultValue={ht.name} placeholder="Tên việc đã làm" aria-label="Tên công việc hồi tố" readOnly />
                  </div>
                  <div className={FLD}>
                    <label className={LBL}>Loại công việc <span className="req-star">*</span></label>
                    <input className={INPUT} defaultValue={ht.type} placeholder="Chọn loại" aria-label="Loại công việc" readOnly />
                  </div>
                  <div className={FLD}><label className={LBL}>Phòng quản lý</label><div className={RO + ' text-muted'}>Phòng Tổng hợp</div></div>
                  <div className={FLD}>
                    <label className={LBL}>Ngày bắt đầu <span className="req-star">*</span> <small className="muted">(quá khứ)</small></label>
                    <input className={INPUT} defaultValue={ht.start} placeholder="dd/mm/yyyy" aria-label="Ngày bắt đầu" readOnly />
                  </div>
                  <div className={FLD}>
                    <label className={LBL}>Ngày kết thúc <span className="req-star">*</span> <small className="muted">(quá khứ)</small></label>
                    <input className={ht.endCls} defaultValue={ht.end} placeholder="dd/mm/yyyy" aria-label="Ngày kết thúc" readOnly />
                    {" "}
                    {ht.dateBad ? (
                      <span className={ERR}>
                        {"Ngày bắt đầu/kết thúc phải ở quá khứ (hôm nay 04/12/2026) "}
                        <button className="link text-[12px] min-h-5" type="button" onClick={ht.fixDate}>Đổi thành 03/12/2026</button>
                      </span>
                    ) : null}
                  </div>
                </div>
                <h4 className="mt-1 mb-0 mx-0">Lý do hồi tố & kết quả</h4>
                <div className={G2}>
                  <div className={`${FLD} af-wide`}>
                    <label className={LBL}>Lý do hồi tố <span className="req-star">*</span></label>
                    <textarea className={AREA} rows="2" placeholder="Lý do việc này chưa được giao trên hệ thống khi thực hiện" aria-label="Lý do hồi tố" readOnly defaultValue={ht.reason} />
                  </div>
                  <div className={`${FLD} af-wide`}>
                    <label className={LBL}>Kết quả đã hoàn thành <span className="req-star">*</span></label>
                    <textarea className={AREA} rows="2" placeholder="Sản phẩm, số liệu đạt được" aria-label="Kết quả đã hoàn thành" readOnly defaultValue={ht.result} />
                  </div>
                  <div className={`${FLD} af-wide`}>
                    <label className={LBL}>Minh chứng</label>
                    <div className="flex gap-1.5 flex-wrap">
                      {(ht.files || []).map((x, i_x) => (
                        <span key={i_x} className={FILE}>{x.name} <small className="text-muted">{x.size}</small></span>
                      ))}
                      <button className="link text-[12.5px] min-h-6.5" type="button">+ Đính kèm</button>
                    </div>
                  </div>
                </div>
                <div className={FLD}><label className={LBL}>Thành viên, KNL và phân bổ tỷ lệ</label><div className={RO + ' text-fg'}>{ht.members}</div></div>
                <div className="border-t border-t-line pt-2.5 flex flex-col gap-2.5">
                  <div className={RS}><i className={RS_N}>1</i><div>Lãnh đạo phòng: <b>Nguyễn Văn An</b><small className={RS_SMALL}>Duyệt hoặc trả lại kèm lý do</small></div></div>
                  <div className={RS}>
                    <i className={RS_M}>⚡</i>
                    <div>Ghi nhận công việc Hoàn thành (hồi tố)<small className={RS_SMALL}>Tự động sau khi duyệt · công việc hồi tố chỉ đọc</small></div>
                  </div>
                </div>
                {ht.canEdit ? (
                  <div className="flex gap-2 justify-end">
                    <button className="btn" type="button">Lưu nháp</button>
                    <button className="btn primary" type="button" onClick={ht.send}>{ht.sendLabel}</button>
                  </div>
                ) : null}
              </section>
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
