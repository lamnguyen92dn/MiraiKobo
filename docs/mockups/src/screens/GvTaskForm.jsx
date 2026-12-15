import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, HelpTip, Stepper, ConfirmDialog, Toast, Icon, IC } from "../shared/ui.jsx";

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
const ICON_MINUS = 'M5 12h14';
const ICON_UPLOAD = 'M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13';
const ICON_CAL = 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4';
const ICON_FILE = 'M6 3h8l4 4v14H6zM14 3v4h4';
const ICON_BOLT = 'M13 3 5 14h6l-1 7 8-11h-6z';
const clamp = (v) => Math.max(0, Math.min(100, v));
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Khung, đầu khung, tiêu đề khối; phần tiếp theo trong khung tách bằng đường kẻ.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PH = 'flex items-center gap-2 px-4 py-3 border-b border-line';
const H = 'm-0 text-sm font-semibold text-strong';
const SEC = 'flex flex-col gap-3 p-4';
// Bảng trong khung: cột đầu và cột cuối thẳng lề 16px với nội dung khung.
const TBL = 'table small w-full table-fixed border-t border-line [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4';
// Biểu mẫu: lưới hai cột, ô trường, nhãn, dòng báo lỗi.
const G2 = 'grid grid-cols-2 gap-3';
const FLD = 'flex flex-col gap-1 min-w-0';
const LBL = 'text-sm font-medium text-fg flex gap-1 items-center';
const ERR = 'text-xs text-error flex gap-1.5 items-center flex-wrap';
const AREA = 'input h-auto resize-none';
// Nút chọn ngày của trường bổ sung; ph là chưa chọn, bad là bắt buộc mà trống.
const dateBtn = (ph, bad) => 'sel-trigger flex items-center justify-between gap-2 w-full bg-white border cursor-pointer text-left '
  + (ph ? ' text-muted' : ' text-fg') + (bad ? ' border-error' : ' border-line-strong');
// Thẻ tệp đính kèm.
const FILE = 'inline-flex gap-1.5 items-center h-7 pl-2 pr-1 rounded-md bg-sunken text-xs text-fg';
// Ô tăng giảm tỷ lệ trong ma trận.
const STEP = 'inline-flex items-center border border-line-strong rounded-md bg-white';
const STEP_BTN = 'w-6 h-6 inline-flex items-center justify-center p-0 border-0 rounded-md bg-transparent text-subtle cursor-pointer hover:bg-hover hover:text-strong';
const STEP_B = 'min-w-10 text-center tabular-nums text-sm';
// Nhãn tổng mỗi cột: đủ hoặc lệch 100%.
const TOT = { ok: 'chip chip-ok tabular-nums', bad: 'chip chip-err tabular-nums' };
const OK_C = 'text-success', BAD_C = 'text-error';
// Mục trong danh sách hồ sơ hồi tố; on là hồ sơ đang xem.
const hi = (on) => 'flex flex-col gap-0.5 w-full py-2 px-3 [font-family:inherit] border-0 rounded-md text-left cursor-pointer text-fg '
  + (on ? 'bg-primary-50 [box-shadow:inset_3px_0_0_var(--primary)]' : 'bg-transparent hover:bg-hover');
const goiTen = (ds) => (ds.length <= 2 ? ds.join(', ') : ds.slice(0, 2).join(', ') + ' và ' + (ds.length - 2) + ' mục nữa');

const HELP = (
  <>
    <h3>Giao việc</h3>
    <ul>
      <li>Lãnh đạo phòng giao việc cho người trong phòng và chia tỷ lệ theo KNL.</li>
      <li>Tỷ trọng các KNL cộng lại phải bằng 100%. Trong mỗi KNL, tổng tỷ lệ các thành viên phải bằng 100%. Chủ trì phải có tỷ lệ lớn hơn 0 ở ít nhất một KNL.</li>
      <li>Lưu nháp chỉ cần Tên công việc, người được giao chưa nhận thông báo. Giao việc ghi công việc Đang thực hiện và báo cho Chủ trì, Phối hợp qua ứng dụng và Zalo.</li>
      <li>Chỉ sửa được công việc Nháp. Công việc đã giao muốn thay đổi cần lập hồ sơ Điều chỉnh.</li>
      <li>Đổi Loại công việc thì giá trị đã nhập ở các trường bổ sung bị xóa.</li>
    </ul>
    <h3>Đề xuất công việc</h3>
    <ul>
      <li>Chuyên viên đề xuất; Lãnh đạo phòng duyệt (được sửa nội dung trước khi duyệt) hoặc trả lại kèm lý do.</li>
      <li>Chủ trì mặc định là người gửi. Chỉ Lãnh đạo phòng đổi được.</li>
      <li>Gửi xong, công việc được tạo ở trạng thái Chờ duyệt và chỉ chuyển sang Đang thực hiện sau khi được duyệt.</li>
    </ul>
    <h3>Hồi tố</h3>
    <ul>
      <li>Khai việc đã làm nhưng chưa được giao trên hệ thống để được ghi nhận.</li>
      <li>Ngày bắt đầu và kết thúc phải ở quá khứ. Lý do hồi tố và kết quả là bắt buộc.</li>
      <li>Hồ sơ Chờ duyệt bị khóa. Hồ sơ được duyệt tạo công việc Hoàn thành (hồi tố), chỉ đọc; muốn sửa phải lập hồ sơ mới.</li>
    </ul>
  </>
);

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
      id: f.id, label: f.label, req: f.req,
      isText: f.kind === 'text' || f.kind === 'number', isDate: f.kind === 'date', isChoice: f.kind === 'choice' || f.kind === 'bool',
      value: v, ph: 'Nhập ' + f.label.toLowerCase(), inCls: 'input' + (missing ? ' invalid' : ''),
      change: (e) => set({ xv: { ...xv, [f.id]: e.target.value } }),
      dateText: v || 'Chọn ngày', dateCls: dateBtn(!v, missing),
      segCls: 'segmented w-fit' + (missing ? ' [box-shadow:inset_0_0_0_1px_var(--error)]' : ''),
      opts: f.opts.map((o) => ({ label: o, on: o === v, pick: () => set({ xv: { ...xv, [f.id]: o } }) })),
      missing, fill,
      wrapCls: FLD + (f.id === 'dskhach' || f.id === 'mucdo' ? ' col-span-2' : '')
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
  // Sau khi bấm: lỗi hiện ở thanh đáy, lưu nháp và giao xong báo bằng thông báo nhanh.
  const TOAST = {
    draft: 'Đã lưu nháp ' + code + '. Người được giao chưa nhận thông báo.',
    ok: 'Đã giao việc ' + code + ' "Tổ chức hội nghị tổng kết công tác năm 2026". Đã thông báo cho Phạm Thu Hà, Đỗ Văn Long, Lê Minh Tâm qua ứng dụng và Zalo.'
  };
  const isErr = msg === 'err' && count > 0;
  // Tab Đề xuất
  const dxStep = s.dx || 'form';
  const CHK = (t, sub) => ({ t, s: sub });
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
  // Băng trạng thái của hồ sơ: chỉ khi hồ sơ khóa, đã duyệt hoặc bị trả lại.
  let banner = '', bannerCls = 'banner info';
  if (h.st === 'Chờ duyệt') banner = 'Đang chờ Nguyễn Văn An duyệt: hồ sơ khóa, không sửa được.';
  if (h.st === 'Đã duyệt') { banner = 'Đã duyệt. Công việc đã được ghi nhận ở trạng thái Hoàn thành (hồi tố), chỉ đọc.'; bannerCls = 'banner ok'; }
  if (h.st === 'Đã trả lại') { banner = 'Lý do trả lại: ' + h.back + ' Sửa và gửi lại hồ sơ này.'; bannerCls = 'banner err'; }
  // Tóm tắt lỗi cạnh nút gửi.
  let check = null;
  if (isDraftSel && htMsg === 'err') check = { bad: true, b: 'Chưa gửi được:', t: 'Ngày bắt đầu/kết thúc phải ở quá khứ.' };
  if (isNew) check = { bad: false, b: 'Còn 6 mục chưa hợp lệ:', t: 'Tên, Loại, Ngày bắt đầu, Ngày kết thúc, Lý do hồi tố, Kết quả. Thành viên & KNL: chưa chọn.' };
  const cnt = (st) => items.filter((x) => x.st === st).length;
  const stNow = isDraftSel && htSent ? 'Chờ duyệt' : h.st;
  return {
    nav: gvNav('gvtask', tab === 'giao' ? 'ld' : 'cv'),
    who: tab === 'giao' ? WHO6.ld : tab === 'dx' ? WHO6.cvTam : WHO6.cvHa,
    crumbs: tab === 'giao' && isEdit ? ['Giao việc', ['Công việc', '#/GvData'], 'GV-0148'] : ['Giao việc', ['Công việc', '#/GvData']],
    title: tab === 'giao' ? (isEdit ? 'Sửa công việc nháp' : 'Giao việc') : tab === 'dx' ? 'Đề xuất công việc' : 'Công việc hồi tố',
    isGiao: tab === 'giao', isDx: tab === 'dx', isHt: tab === 'ht',
    tabs: TABS.map((t) => ({ ...t, on: t.id === tab, pick: () => setState({ tab: t.id }) })),
    modeBtn: { label: isEdit ? 'Giao việc mới' : 'Mở nháp GV-0148', plus: isEdit, pick: () => setState({ mode: isEdit ? 'create' : 'edit', msg: '' }) },
    isEdit, codeText: isEdit ? 'GV-0148' : 'cấp khi lưu', savedText: isEdit ? 'lưu 03/12 16:05' : '', curStatus: isEdit ? 'Nháp' : 'Chưa lưu',
    taskName: 'Tổ chức hội nghị tổng kết công tác năm 2026',
    chungChip: t1.length ? 'chip chip-err' : 'chip chip-ok', chungText: t1.length ? 'Còn thiếu ' + t1.length + ' mục' : 'Đã đủ',
    typeName: ty.name, typeOpen: !!s.typeOpen,
    toggleType: () => setState({ typeOpen: !s.typeOpen }),
    types: TYPES.map((t) => ({ name: t.name, code: t.code, on: t.id === ty.id, cls: 'sel-opt' + (t.id === ty.id ? ' on hl' : ''), pick: () => setState({ type: t.id, typeOpen: false, xv: {}, typeChanged: t.id !== ty.id, msg: '' }) })),
    leadReq: ty.leadReq, leadHint: ty.leadReq ? 'Bắt buộc với loại việc này.' : 'Không bắt buộc với loại việc này.',
    typeChanged: !!s.typeChanged, hideTypeChanged: () => setState({ typeChanged: false }),
    noExtra: ty.fields.length === 0, isAttt: ty.id === 'attt',
    extra,
    files: [{ name: 'ke-hoach-hoi-nghi-2026.docx', size: '214 KB' }, { name: 'du-toan-kinh-phi.xlsx', size: '38 KB' }],
    knlChip: t2.length ? 'chip chip-err' : 'chip chip-ok', knlChipText: t2.length ? (t2.length > 1 ? 'Còn ' + t2.length + ' mục chưa đủ' : t2[0]) : 'Đã đủ',
    wCls: 'text-xs font-medium tabular-nums ' + (wTotal === 100 ? OK_C : BAD_C), wText: wTotal + '%' + (wTotal === 100 ? ' · đủ' : wTotal < 100 ? ' · còn thiếu ' + (100 - wTotal) + '%' : ' · vượt ' + (wTotal - 100) + '%'),
    knl: KNL.map((k) => {
      const c = colTot[k.id];
      return { ...k, w: w[k.id],
        wDec: () => set({ w: { ...w, [k.id]: clamp(w[k.id] - 10) } }), wInc: () => set({ w: { ...w, [k.id]: clamp(w[k.id] + 10) } }),
        totCls: c === 100 ? TOT.ok : TOT.bad, totText: c + '%' + (c === 100 ? ' · đủ' : c < 100 ? ' · thiếu ' + (100 - c) + '%' : ' · vượt ' + (c - 100) + '%') };
    }),
    rows: PEOPLE.map((p) => ({ name: p.name, role: p.role, removable: p.role !== 'Chủ trì', cells: KNL.map((k) => {
      const key = p.id + '|' + k.id; const v = a[key];
      return { v, aria: p.name + ' trong ' + k.name,
        bCls: STEP_B + (v === 0 ? ' text-muted' : ' text-strong font-medium'),
        dec: () => set({ a: { ...a, [key]: clamp(v - 10) } }), inc: () => set({ a: { ...a, [key]: clamp(v + 10) } }) };
    }) })),
    toast: msg === 'draft' || msg === 'ok' ? TOAST[msg] : '', hideToast: () => setState({ msg: '' }),
    barOk: count === 0, isErr,
    barTitle: count ? (isErr ? 'Chưa giao được: còn ' + count + ' mục chưa hợp lệ' : 'Còn ' + count + ' mục chưa hợp lệ') : 'Đã đủ thông tin',
    barText: count ? summary + (isErr ? '. Sửa các ô viền đỏ rồi bấm lại.' : '') : 'Chủ trì và Phối hợp nhận thông báo qua ứng dụng và Zalo khi giao.',
    draftLabel: isEdit ? 'Lưu thay đổi' : 'Lưu nháp',
    saveDraft: () => setState({ msg: 'draft' }),
    submit: () => setState({ msg: count ? 'err' : 'ok' }),
    dx: {
      head: dxStep === 'sent' ? 'Đã gửi' : 'Kiểm tra và gửi', chip: dxStep === 'sent' ? 'chip chip-info' : 'chip chip-ok', chipText: dxStep === 'sent' ? 'Chờ duyệt' : 'Đã đủ thông tin',
      showChecks: dxStep !== 'sent', isForm: dxStep === 'form', isConfirm: dxStep === 'confirm', isSent: dxStep === 'sent',
      checks: [CHK('Tỷ trọng KNL = 100%', 'KNL01 60% + KNL04 40%'), CHK('Mỗi cột KNL = 100%', '2/2 cột đủ'), CHK('Chủ trì có tỷ lệ > 0', 'Lê Minh Tâm 100%'), CHK('Trường bổ sung bắt buộc', 'Công việc thường: không có trường'), CHK('Tệp đính kèm hợp lệ', '1 tệp')],
      // Tuyến duyệt: bước đã xong, đang chờ, chưa tới; sau khi gửi kèm thời điểm.
      route: dxStep === 'sent'
        ? [{ st: 'done', t: 'Lê Minh Tâm gửi hồ sơ Đề xuất công việc', s: '03/12 16:20 · 5/5 mục kiểm tra đạt · GV-0147 ở trạng thái Chờ duyệt' },
          { st: 'cur', t: 'Chờ Nguyễn Văn An duyệt', s: 'Hàng chờ "Duyệt công việc"' },
          { st: 'auto', t: 'GV-0147 chuyển sang Đang thực hiện', s: 'Tự động sau khi duyệt · 08/12 → 31/12' }]
        : [{ st: 'cur', t: 'Lãnh đạo phòng: Nguyễn Văn An', s: 'Duyệt (được sửa nội dung trước khi duyệt) hoặc trả lại kèm lý do' },
          { st: 'auto', t: 'Chuyển sang Đang thực hiện', s: 'Tự động sau khi duyệt · thông báo cho người được giao' }],
      toast: !!s.dxToast, hideToast: () => setState({ dxToast: false }),
      check: () => setState({ dx: 'confirm' }), back: () => setState({ dx: 'form' }), send: () => setState({ dx: 'sent', dxToast: true })
    },
    ht: {
      create: () => setState({ ht: 'new', htMsg: '' }),
      total: items.length,
      stats: [['Nháp', cnt('Nháp')], ['Chờ duyệt', cnt('Chờ duyệt')], ['Đã duyệt', cnt('Đã duyệt')], ['Đã trả lại', cnt('Đã trả lại')]].map(([k, n]) => ({ k, n })),
      items: items.map((x) => ({ code: x.code, name: x.name, st: x.st, when: x.when, chip: HTCHIP[x.st], on: x.code === htSel, cls: hi(x.code === htSel), pick: () => setState({ ht: x.code, htMsg: '' }) })),
      key: htSel + (fixed ? '-f' : '') + (htSent ? '-s' : ''),
      code: isNew ? '' : h.code,
      title: isNew ? 'Tạo hồ sơ công việc hồi tố' : (canEdit ? 'Sửa hồ sơ công việc hồi tố' : 'Hồ sơ công việc hồi tố'),
      st: stNow, chip: HTCHIP[stNow],
      step: stNow === 'Chờ duyệt' ? 1 : stNow === 'Đã duyệt' ? 3 : 0,
      hasBanner: !!banner, banner, bannerCls, check,
      name: h.name, type: h.type, start: h.start, end, endCls: 'input' + (dateBad ? ' invalid' : ''), dateBad,
      fixDate: () => setState({ htFixed: true, htMsg: '' }),
      reason: h.reason, result: h.result, files: h.files, members: h.members,
      canEdit, sendLabel: h.st === 'Đã trả lại' ? 'Sửa & gửi lại' : 'Gửi duyệt',
      send: () => { if (isDraftSel) setState(fixed ? { htSent: true, htMsg: '' } : { htMsg: 'err' }); }
    }
  };
}

// Ô chọn tĩnh của mockup (giá trị hoặc gợi ý, mũi tên).
function SelBox({ value, ph, label, onClick, open }) {
  return (
    <div className="sel">
      <button className="sel-trigger" type="button" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={onClick}>
        {value ? <span className="sel-val">{value}</span> : <span className="sel-ph">{ph}</span>}
        <Icon d={IC.chevD} />
      </button>
    </div>
  );
}
// Ô tăng giảm 10%.
function Step10({ v, bCls, dec, inc, who }) {
  return (
    <span className={STEP}>
      <button className={STEP_BTN} type="button" aria-label={`Giảm ${who}`} onClick={dec}><Icon d={ICON_MINUS} size={14} /></button>
      <b className={bCls}>{v}%</b>
      <button className={STEP_BTN} type="button" aria-label={`Tăng ${who}`} onClick={inc}><Icon d={IC.plus} size={14} /></button>
    </span>
  );
}
// Đầu cột KNL của ma trận.
function KnlHead({ code, name, level, onRemove }) {
  return (
    <div className="flex items-start gap-1 min-w-0">
      <div className="flex flex-col min-w-0">
        <span className="text-xs text-muted"><span className="font-mono">{code}</span>{level ? ` · ${level}` : ''}</span>
        <span className="text-xs font-medium text-strong leading-tight">{name}</span>
      </div>
      {onRemove ? <button className="icon-btn w-6 h-6 ml-auto flex-none" type="button" aria-label={`Bỏ ${code}`} onClick={onRemove}><Icon d={IC.x} size={12} /></button> : null}
    </div>
  );
}
// Các bước của tuyến duyệt theo chiều dọc: done đã xong, cur đang chờ, auto bước tự động chưa tới.
function RouteList({ steps }) {
  return (
    <ol className="list-none m-0 p-0 flex flex-col">
      {steps.map((r, i) => (
        <li key={i} className="relative flex gap-2.5 pb-3 last:pb-0">
          {i < steps.length - 1 ? <span className="absolute left-2.5 top-6 bottom-0 w-px bg-line-strong" aria-hidden="true" /> : null}
          <span className={'w-5 h-5 rounded-full inline-grid place-items-center text-xs font-semibold flex-none tabular-nums '
            + (r.st === 'done' ? 'bg-success-bg text-success border border-success-line' : r.st === 'cur' ? 'bg-primary text-white' : 'bg-white text-muted border border-line-strong')}>
            {r.st === 'done' ? <Icon d={IC.check} size={12} stroke={2.4} /> : r.st === 'auto' ? <Icon d={ICON_BOLT} size={11} /> : i + 1}
          </span>
          <div className="flex flex-col min-w-0 text-sm text-fg">
            <span className={r.st === 'cur' ? 'font-medium text-strong' : ''}>{r.t}</span>
            <small className="text-xs text-muted">{r.s}</small>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function GvTaskForm() {
  const { nav, who, crumbs, title, isGiao, modeBtn, tabs, codeText, savedText, curStatus, isEdit, taskName, typeOpen, toggleType, typeName, types, leadReq, leadHint, chungChip, chungText, typeChanged, hideTypeChanged, noExtra, extra, isAttt, knlChip, knlChipText, knl, wCls, wText, rows, files, toast, hideToast, barOk, isErr, barTitle, barText, saveDraft, draftLabel, submit, isDx, dx, isHt, ht } = useGvTaskForm();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="chip">
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={crumbs}
            title={title}
            status={isGiao ? <Badge>{curStatus}</Badge> : null}
            meta={isGiao ? (
              <>
                {isEdit ? <span>Mã <b className="font-mono">{codeText}</b> · {savedText}</span> : <span>Mã {codeText}</span>}
                <span>Người lập <b>Nguyễn Văn An</b></span>
                <span>Phòng Tổng hợp</span>
              </>
            ) : isDx ? <span>Người đề xuất <b>Lê Minh Tâm</b> · Phòng Tổng hợp</span> : <span>Người lập <b>Phạm Thu Hà</b> · Phòng Tổng hợp</span>}
            help={HELP}
            actions={isGiao ? (
              <button className="btn" type="button" onClick={modeBtn.pick}>{modeBtn.plus ? <Icon d={IC.plus} /> : null}{modeBtn.label}</button>
            ) : isHt ? (
              <button className="btn" type="button" onClick={ht.create}><Icon d={IC.plus} />Tạo hồ sơ hồi tố</button>
            ) : null}
            tabs={
              <div className="tabs" role="tablist" aria-label="Biểu mẫu">
                {(tabs || []).map((t) => (
                  <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                ))}
              </div>
            }
          />
          {isGiao ? (
            <>
              <div className="grid grid-cols-[minmax(0,1fr)_576px] gap-4 items-start">
                <section className={PANEL} aria-label="Thông tin công việc">
                  <div className={PH}><h2 className={H}>Thông tin chung</h2><span className="chip chip-ok ml-auto">Đã đủ</span></div>
                  <div className={`${G2} p-4`}>
                    <label className={`${FLD} col-span-2`}>
                      <span className={LBL}>Tên công việc <span className="req-star">*</span></span>
                      <input className="input" defaultValue={taskName} />
                    </label>
                    <label className={`${FLD} col-span-2`}>
                      <span className={LBL}>Nội dung thực hiện <span className="req-star">*</span></span>
                      <textarea className={AREA} rows="2" defaultValue={"Lập kế hoạch, chuẩn bị hội trường, tài liệu và khách mời; tổng hợp tham luận của các phòng."} />
                    </label>
                    <div className={FLD}>
                      <span className={LBL}>Loại công việc <span className="req-star">*</span></span>
                      <div className="sel">
                        <button className="sel-trigger" type="button" aria-label="Loại công việc" aria-haspopup="listbox" aria-expanded={typeOpen} onClick={toggleType}>
                          <span className="sel-val">{typeName}</span>
                          <Icon d={IC.chevD} />
                        </button>
                        {typeOpen ? (
                          <div className="sel-pop">
                            <ul className="sel-list" role="listbox" aria-label="Loại công việc">
                              {(types || []).map((t) => (
                                <li key={t.code} className={t.cls} role="option" aria-selected={t.on} onClick={t.pick}>
                                  <span>{t.name}</span>
                                  <small className="font-mono text-muted">{t.code}</small>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>
                        Ban/Phòng chủ trì nghiệp vụ
                        {leadReq ? <span className="req-star">*</span> : null}
                        <HelpTip label="Ban/Phòng chủ trì nghiệp vụ">{leadHint}</HelpTip>
                      </span>
                      <SelBox value="Phòng Tổng hợp" label="Ban/Phòng chủ trì nghiệp vụ" />
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>Ưu tiên <span className="req-star">*</span></span>
                      <SelBox value="Cao" label="Ưu tiên" />
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>Ngày bắt đầu · Hạn <span className="req-star">*</span></span>
                      <div className="flex gap-1.5">
                        <input className="input tabular-nums" defaultValue="07/12/2026" aria-label="Ngày bắt đầu" />
                        <input className="input tabular-nums" defaultValue="26/12/2026" aria-label="Ngày kết thúc (Hạn)" />
                      </div>
                    </div>
                  </div>
                  <div className={`${SEC} border-t border-line`}>
                    <div className="flex gap-2 items-center">
                      <h2 className={H}>Thông tin bổ sung theo Loại công việc</h2>
                      <span className={`${chungChip} ml-auto`}>{chungText}</span>
                    </div>
                    {noExtra ? <p className="m-0 text-sm text-muted">Loại "Công việc thường" không có trường bổ sung.</p> : null}
                    {extra.length ? (
                      <div className={G2}>
                        {extra.map((f) => (
                          <div key={f.id} className={f.wrapCls}>
                            <span className={LBL}>{f.label}{f.req ? <span className="req-star">*</span> : null}</span>
                            {f.isText ? (
                              <input className={f.inCls} value={f.value} placeholder={f.ph} aria-label={f.label} aria-invalid={f.missing || undefined} onChange={f.change} onClick={f.value ? undefined : f.fill} />
                            ) : null}
                            {f.isDate ? (
                              <button className={f.dateCls} type="button" aria-label={f.label} onClick={f.fill}>
                                <span className="tabular-nums">{f.dateText}</span>
                                <Icon d={ICON_CAL} className="text-muted" />
                              </button>
                            ) : null}
                            {f.isChoice ? (
                              <div className={f.segCls} role="radiogroup" aria-label={f.label}>
                                {(f.opts || []).map((o) => (
                                  <button key={o.label} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                                ))}
                              </div>
                            ) : null}
                            {f.missing ? <span className={ERR}>Không được để trống.</span> : null}
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {isAttt ? (
                      <div className="callout info">
                        <Icon d={IC.info} />
                        <span>Với loại việc này, khi báo hoàn thành phải đính kèm báo cáo ATTT nếu lúc giao chưa có tệp.</span>
                      </div>
                    ) : null}
                  </div>
                </section>
                <section className={PANEL} aria-label="Thành viên, KNL và phân bổ tỷ lệ">
                  <div className={PH}>
                    <h2 className={H}>Thành viên, KNL và phân bổ tỷ lệ</h2>
                    <HelpTip label="Quy tắc phân bổ" align="end">Tỷ trọng các KNL cộng lại phải bằng 100%. Trong mỗi KNL, tổng tỷ lệ của các thành viên phải bằng 100%. Chủ trì phải lớn hơn 0 ở ít nhất một KNL.</HelpTip>
                    <span className={`${knlChip} ml-auto truncate min-w-0`}>{knlChipText}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 p-4">
                    <div className={FLD}>
                      <span className={LBL}>Chủ trì <span className="req-star">*</span></span>
                      <SelBox value="Phạm Thu Hà" label="Chủ trì" />
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>Thêm Phối hợp</span>
                      <SelBox ph="Chọn người…" label="Thêm Phối hợp" />
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>Thêm KNL</span>
                      <SelBox value="KNL01, KNL07, KNL02" label="Thêm KNL" />
                    </div>
                  </div>
                  <table className={TBL} aria-label="Ma trận phân bổ KNL">
                    <colgroup><col className="w-38" /><col /><col /><col /></colgroup>
                    <thead>
                      <tr>
                        <th className="align-bottom">Thành viên</th>
                        {(knl || []).map((k) => (
                          <th key={k.id} className="align-top"><KnlHead code={k.code} name={k.name} level={k.level} onRemove={() => {}} /></th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <span className="flex gap-1 items-center text-sm font-medium text-strong">Tỷ trọng <span className="req-star">*</span></span>
                          <span className={wCls}>{wText}</span>
                        </td>
                        {(knl || []).map((k) => (
                          <td key={k.id}><Step10 v={k.w} bCls={`${STEP_B} text-strong font-medium`} dec={k.wDec} inc={k.wInc} who={`tỷ trọng ${k.name}`} /></td>
                        ))}
                      </tr>
                      {(rows || []).map((r) => (
                        <tr key={r.name}>
                          <td>
                            <div className="flex items-center gap-1 min-w-0">
                              <div className="flex flex-col min-w-0">
                                <span className="text-sm text-fg truncate">{r.name}</span>
                                <small className="text-xs text-muted">{r.role}</small>
                              </div>
                              {r.removable ? <button className="icon-btn w-6 h-6 ml-auto flex-none" type="button" aria-label={`Gỡ ${r.name}`}><Icon d={IC.x} size={12} /></button> : null}
                            </div>
                          </td>
                          {(r.cells || []).map((c, i_c) => (
                            <td key={i_c}><Step10 v={c.v} bCls={c.bCls} dec={c.dec} inc={c.inc} who={c.aria} /></td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-subtle-bg">
                        <td className="border-t border-line">
                          <span className="flex gap-1 items-center text-sm font-medium text-strong">Tổng mỗi cột</span>
                        </td>
                        {(knl || []).map((k) => (
                          <td key={k.id} className="border-t border-line"><span className={k.totCls}>{k.totText}</span></td>
                        ))}
                      </tr>
                    </tfoot>
                  </table>
                  <div className={`${SEC} border-t border-line`}>
                    <div className="flex gap-2 items-center">
                      <h2 className={H}>Tệp đính kèm</h2>
                      <span className="text-xs text-muted">Không bắt buộc</span>
                    </div>
                    <div className="flex gap-1.5 flex-wrap items-center">
                      {(files || []).map((x) => (
                        <span key={x.name} className={FILE}>
                          <Icon d={ICON_FILE} size={14} className="text-muted" />
                          {x.name} <small className="text-muted tabular-nums">{x.size}</small>
                          <button className="icon-btn w-5 h-5" type="button" aria-label={`Gỡ ${x.name}`}><Icon d={IC.x} size={12} /></button>
                        </span>
                      ))}
                      <button className="btn sm ghost" type="button"><Icon d={ICON_UPLOAD} />Đính kèm</button>
                      <span className="text-xs text-muted">hoặc kéo thả tệp vào đây</span>
                    </div>
                  </div>
                </section>
              </div>
              <div className="sticky bottom-0 z-5 flex gap-3 items-center py-2.5 px-4 border border-line rounded-lg bg-white [box-shadow:var(--elevation-popover)]" role="status" aria-live="polite">
                <Icon d={barOk ? IC.check : IC.alert} size={18} className={`flex-none ${barOk ? OK_C : BAD_C}`} />
                <div className="flex flex-col min-w-0">
                  <b className={`text-sm font-semibold ${barOk ? OK_C : BAD_C}`}>{barTitle}</b>
                  <span className={`text-xs ${isErr ? 'text-fg' : 'text-muted'}`}>{barText}</span>
                </div>
                <span className="grow" />
                <button className="btn" type="button" onClick={saveDraft}>{draftLabel}</button>
                <button className="btn primary" type="button" onClick={submit}>Giao việc</button>
              </div>
            </>
          ) : null}
          {isDx ? (
            <div className="grid grid-cols-[minmax(0,1fr)_380px] gap-4 items-start">
              <section className={PANEL} aria-label="Đề xuất công việc">
                <div className={PH}><h2 className={H}>Thông tin chung</h2><span className="chip chip-ok ml-auto">Đã đủ</span></div>
                <div className={`${G2} p-4`}>
                  <label className={`${FLD} col-span-2`}>
                    <span className={LBL}>Tên công việc <span className="req-star">*</span></span>
                    <input className="input" defaultValue="Khảo sát mức độ hài lòng nội bộ" readOnly={dx.isSent} />
                  </label>
                  <label className={`${FLD} col-span-2`}>
                    <span className={LBL}>Nội dung thực hiện <span className="req-star">*</span></span>
                    <textarea className={AREA} rows="2" readOnly={dx.isSent} defaultValue="Thiết kế phiếu khảo sát, gửi toàn công ty qua eOffice, tổng hợp kết quả và đề xuất cải tiến." />
                  </label>
                  <div className={FLD}><span className={LBL}>Loại công việc <span className="req-star">*</span></span><SelBox value="Công việc thường" label="Loại công việc" /></div>
                  <div className={FLD}><span className={LBL}>Ưu tiên <span className="req-star">*</span></span><SelBox value="Trung bình" label="Ưu tiên" /></div>
                  <label className={FLD}><span className={LBL}>Ngày bắt đầu <span className="req-star">*</span></span><input className="input tabular-nums" defaultValue="08/12/2026" readOnly={dx.isSent} /></label>
                  <label className={FLD}><span className={LBL}>Ngày kết thúc <span className="req-star">*</span></span><input className="input tabular-nums" defaultValue="31/12/2026" readOnly={dx.isSent} /></label>
                </div>
                <div className={`${PH} border-t`}><h2 className={H}>Thành viên, KNL và phân bổ tỷ lệ</h2><span className="chip chip-ok ml-auto">Đã đủ</span></div>
                <div className="p-4">
                  <div className={`${FLD} max-w-80`}>
                    <span className={LBL}>Chủ trì <span className="req-star">*</span><HelpTip label="Chủ trì của đề xuất">Chủ trì mặc định là người gửi đề xuất. Chỉ Lãnh đạo phòng mới đổi được.</HelpTip></span>
                    <input className="input" value="Lê Minh Tâm" aria-label="Chủ trì" disabled readOnly />
                  </div>
                </div>
                <table className={TBL} aria-label="Ma trận phân bổ KNL của đề xuất">
                  <colgroup><col className="w-44" /><col /><col /></colgroup>
                  <thead>
                    <tr>
                      <th className="align-bottom">Thành viên</th>
                      <th className="align-top"><KnlHead code="KNL01" name="Tổng hợp – báo cáo" /></th>
                      <th className="align-top"><KnlHead code="KNL04" name="Nhân sự – đào tạo" /></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><span className="block text-sm font-medium text-strong">Tỷ trọng</span><span className={`text-xs font-medium ${OK_C}`}>100% · đủ</span></td>
                      <td className="tabular-nums font-medium text-strong">60%</td>
                      <td className="tabular-nums font-medium text-strong">40%</td>
                    </tr>
                    <tr>
                      <td><span className="block text-sm text-fg">Lê Minh Tâm</span><small className="text-xs text-muted">Chủ trì</small></td>
                      <td className="tabular-nums">100%</td>
                      <td className="tabular-nums">100%</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr className="bg-subtle-bg">
                      <td className="border-t border-line text-sm font-medium text-strong">Tổng mỗi cột</td>
                      <td className="border-t border-line"><span className={TOT.ok}>100%</span></td>
                      <td className="border-t border-line"><span className={TOT.ok}>100%</span></td>
                    </tr>
                  </tfoot>
                </table>
                <div className="flex gap-2 items-center flex-wrap px-4 py-3 border-t border-line">
                  <span className="text-sm font-medium text-fg mr-1">Tệp đính kèm</span>
                  <span className={FILE}>
                    <Icon d={ICON_FILE} size={14} className="text-muted" />
                    mau-phieu-khao-sat.docx <small className="text-muted tabular-nums">46 KB</small>
                    {dx.isSent ? null : <button className="icon-btn w-5 h-5" type="button" aria-label="Gỡ mau-phieu-khao-sat.docx"><Icon d={IC.x} size={12} /></button>}
                  </span>
                </div>
              </section>
              <aside className={`${PANEL} sticky top-3`} aria-label="Gửi đề xuất">
                <div className={PH}><h2 className={H}>{dx.head}</h2><span className={`${dx.chip} ml-auto`}>{dx.chipText}</span></div>
                {dx.showChecks ? (
                  <div className={SEC}>
                    <h3 className="m-0 text-xs font-medium text-muted">Kiểm tra trước khi gửi · 5/5 đạt</h3>
                    <ul className="list-none m-0 p-0 flex flex-col gap-2">
                      {(dx.checks || []).map((c) => (
                        <li key={c.t} className="flex gap-2 items-start">
                          <Icon d={IC.check} size={16} stroke={2.2} className="text-success flex-none mt-0.5" />
                          <div className="flex flex-col min-w-0"><span className="text-sm text-fg">{c.t}</span><small className="text-xs text-muted">{c.s}</small></div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className={`${SEC} ${dx.showChecks ? 'border-t border-line' : ''}`}>
                  <h3 className="m-0 text-xs font-medium text-muted">Tuyến duyệt</h3>
                  <RouteList steps={dx.route || []} />
                </div>
                <div className="flex gap-2 flex-wrap justify-end px-4 py-3 border-t border-line">
                  {dx.isSent ? (
                    <>
                      <button className="btn" type="button" onClick={dx.back}>Xem lại biểu mẫu</button>
                      <a className="btn" href="#/GvData">Xem GV-0147</a>
                    </>
                  ) : (
                    <>
                      <button className="btn" type="button">Lưu nháp</button>
                      <button className="btn primary" type="button" onClick={dx.check}>Kiểm tra và gửi đề xuất</button>
                    </>
                  )}
                </div>
              </aside>
            </div>
          ) : null}
          {isHt ? (
            <div className="grid grid-cols-[340px_minmax(0,1fr)] gap-4 items-start">
              <section className={PANEL} aria-label="Danh sách hồ sơ hồi tố">
                <div className={PH}><h2 className={H}>Hồ sơ hồi tố</h2><span className="tab-count">{ht.total}</span></div>
                <div className="grid grid-cols-4 divide-x divide-line border-b border-line">
                  {(ht.stats || []).map((x) => (
                    <div key={x.k} className="flex flex-col py-2 px-2.5 min-w-0">
                      <span className="text-base font-semibold text-strong tabular-nums leading-tight">{x.n}</span>
                      <span className="text-xs text-muted truncate">{x.k}</span>
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-0.5 p-1.5" role="listbox" aria-label="Hồ sơ hồi tố">
                  {(ht.items || []).map((h) => (
                    <button key={h.code} className={h.cls} type="button" role="option" aria-selected={h.on} onClick={h.pick}>
                      <span className="flex items-center justify-between gap-1.5"><small className="font-mono text-xs text-muted">{h.code}</small><span className={h.chip}>{h.st}</span></span>
                      <span className="text-sm font-medium text-strong leading-snug">{h.name}</span>
                      <small className="text-xs text-muted tabular-nums">{h.when}</small>
                    </button>
                  ))}
                </div>
              </section>
              <section key={ht.key} className={PANEL} aria-label="Hồ sơ hồi tố">
                <div className={PH}>
                  {ht.code ? <span className="font-mono text-xs text-muted">{ht.code}</span> : null}
                  <h2 className={H}>{ht.title}</h2>
                  <span className={`${ht.chip} ml-auto`}>{ht.st}</span>
                </div>
                <div className="flex flex-col gap-4 p-4">
                  <Stepper
                    label="Tuyến duyệt hồ sơ hồi tố"
                    current={ht.step}
                    steps={[
                      { label: 'Gửi duyệt', sub: 'Phạm Thu Hà' },
                      { label: 'Lãnh đạo phòng duyệt', sub: 'Nguyễn Văn An · duyệt hoặc trả lại' },
                      { label: 'Ghi nhận Hoàn thành (hồi tố)', sub: 'Tự động sau khi duyệt · chỉ đọc' }
                    ]}
                  />
                  {ht.hasBanner ? (
                    <div className={ht.bannerCls}><Icon d={ht.bannerCls.includes('err') ? IC.alert : IC.info} /><span>{ht.banner}</span></div>
                  ) : null}
                  <div className="flex flex-col gap-3">
                    <h3 className={H}>Thông tin công việc</h3>
                    <div className={G2}>
                      <label className={`${FLD} col-span-2`}>
                        <span className={LBL}>Tên công việc <span className="req-star">*</span></span>
                        <input className="input" defaultValue={ht.name} placeholder="Tên việc đã làm" readOnly={!ht.canEdit} />
                      </label>
                      <label className={FLD}>
                        <span className={LBL}>Loại công việc <span className="req-star">*</span></span>
                        <input className="input" defaultValue={ht.type} placeholder="Chọn loại" readOnly={!ht.canEdit} />
                      </label>
                      <label className={FLD}><span className={LBL}>Phòng quản lý</span><input className="input" value="Phòng Tổng hợp" readOnly /></label>
                      <div className={FLD}>
                        <span className={LBL}>Ngày bắt đầu <span className="req-star">*</span><HelpTip label="Ngày của việc hồi tố">Ngày bắt đầu và kết thúc phải ở quá khứ.</HelpTip></span>
                        <input className="input tabular-nums" defaultValue={ht.start} placeholder="dd/mm/yyyy" aria-label="Ngày bắt đầu" readOnly={!ht.canEdit} />
                      </div>
                      <div className={FLD}>
                        <label className={LBL} htmlFor="ht-end">Ngày kết thúc <span className="req-star">*</span></label>
                        <input id="ht-end" className={`${ht.endCls} tabular-nums`} defaultValue={ht.end} placeholder="dd/mm/yyyy" readOnly={!ht.canEdit} aria-invalid={ht.dateBad || undefined} />
                        {ht.dateBad ? (
                          <span className={ERR}>
                            Ngày bắt đầu/kết thúc phải ở quá khứ (hôm nay 04/12/2026)
                            <button className="link text-xs" type="button" onClick={ht.fixDate}>Đổi thành 03/12/2026</button>
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 pt-4 border-t border-line">
                    <h3 className={H}>Lý do hồi tố và kết quả</h3>
                    <label className={FLD}>
                      <span className={LBL}>Lý do hồi tố <span className="req-star">*</span></span>
                      <textarea className={AREA} rows="2" placeholder="Lý do việc này chưa được giao trên hệ thống khi thực hiện" readOnly={!ht.canEdit} defaultValue={ht.reason} />
                    </label>
                    <label className={FLD}>
                      <span className={LBL}>Kết quả đã hoàn thành <span className="req-star">*</span></span>
                      <textarea className={AREA} rows="2" placeholder="Sản phẩm, số liệu đạt được" readOnly={!ht.canEdit} defaultValue={ht.result} />
                    </label>
                    <div className={FLD}>
                      <span className={LBL}>Minh chứng</span>
                      <div className="flex gap-1.5 flex-wrap items-center">
                        {(ht.files || []).map((x) => (
                          <span key={x.name} className={`${FILE} pr-2`}><Icon d={ICON_FILE} size={14} className="text-muted" />{x.name} <small className="text-muted tabular-nums">{x.size}</small></span>
                        ))}
                        {ht.canEdit ? <button className="btn sm ghost" type="button"><Icon d={ICON_UPLOAD} />Đính kèm</button> : null}
                        {!ht.canEdit && !(ht.files || []).length ? <span className="text-sm text-muted">Không có tệp</span> : null}
                      </div>
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>Thành viên, KNL và phân bổ tỷ lệ</span>
                      <span className="text-sm text-fg">{ht.members}</span>
                    </div>
                  </div>
                </div>
                {ht.canEdit ? (
                  <div className="flex gap-3 items-center px-4 py-3 border-t border-line">
                    {ht.check ? (
                      <span className={`flex gap-1.5 items-start text-xs min-w-0 ${ht.check.bad ? 'text-error' : 'text-muted'}`}>
                        <Icon d={IC.alert} size={14} className="flex-none mt-px" />
                        <span><b className="font-semibold">{ht.check.b}</b> {ht.check.t}</span>
                      </span>
                    ) : null}
                    <span className="grow" />
                    <button className="btn" type="button">Lưu nháp</button>
                    <button className="btn primary" type="button" onClick={ht.send}>{ht.sendLabel}</button>
                  </div>
                ) : null}
              </section>
            </div>
          ) : null}
        </div>
      </main>
      <ConfirmDialog open={isDx && dx.isConfirm} title="Gửi đề xuất công việc?" confirm="Xác nhận gửi đề xuất" cancel="Quay lại sửa" onConfirm={dx.send} onClose={dx.back}>
        <p className="m-0">Sau khi gửi, bạn không sửa được nữa cho tới khi Lãnh đạo trả lại.</p>
        <p className="m-0 text-muted">Đề xuất "Khảo sát mức độ hài lòng nội bộ" chuyển tới Nguyễn Văn An. 5/5 mục kiểm tra đạt.</p>
      </ConfirmDialog>
      {toast ? <Toast onDone={hideToast} ms={6000}>{toast}</Toast> : null}
      {isGiao && typeChanged ? <Toast onDone={hideTypeChanged} ms={6000}>Đã đổi Loại công việc thành "{typeName}". Giá trị đã nhập ở các trường bổ sung trước đó đã được xóa.</Toast> : null}
      {isDx && dx.toast ? <Toast onDone={dx.hideToast} ms={6000}>Đã gửi đề xuất. Công việc GV-0147 đã được tạo ở trạng thái Chờ duyệt và đang chờ Lãnh đạo phòng duyệt.</Toast> : null}
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
