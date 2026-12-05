import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  dash: "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z",
  task: "M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11",
  inbox: "M4 13h4l2 3h4l2-3h4M4 13l2-8h12l2 8v6H4z",
  proj: "M3 7h18v13H3zM8 7V4h8v3",
  report: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  store: "M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6",
  pack: "M12 3 3 8l9 5 9-5zM3 8v8l9 5 9-5V8",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  loop: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  msg: "M4 5h16v11H8l-4 4z",
  edit: "M4 20h4L20 8l-4-4L4 16zM14 6l4 4",
  sync: "M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5",
  filter: "M3 5h18l-7 8v6l-4-2v-4z",
  doc: "M6 3h8l4 4v14H6zM14 3v4h4"
};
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
const who6 = (w) => ({ av: w.ini, name: w.name, sub: w.sub });
const NAV = gvNav('auto');
// Đặt lại phông của nút theo phần tử cha (không có preflight).
const FONT_INH = '[font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit]';
// Thẻ luồng ở cột trái; on là luồng đang mở.
const FL = `flex flex-col gap-0.5 w-full rounded-xl ${FONT_INH} text-inherit text-left cursor-pointer`;
const FL_ON = ' py-[7.5px] px-[9.5px] border-2 border-primary bg-[#f7f9fd]';
const FL_OFF = ' py-2 px-2.5 border-[1.5px] border-line bg-white hover:border-[#b9c6e4]';
const FL_SMALL = 'text-[11.5px] text-muted leading-[1.35]';
// Thẻ bước trên sơ đồ; sm là thẻ nhỏ ở hai nhánh, on là bước đang chọn.
const CARD = `flex items-center rounded-xl bg-white ${FONT_INH} text-inherit text-left cursor-pointer`;
const card = (sm, on) => CARD
  + (sm ? ' w-51.5 gap-2' : ' w-75 gap-2.5')
  + (on
    ? (sm ? ' py-[8.5px] px-[9.5px]' : ' py-[9.5px] px-[11.5px]') + ' border-2 border-primary [box-shadow:0_0_0_4px_rgb(23_70_162_/_.08)]'
    : (sm ? ' py-2.25 px-2.5' : ' py-2.5 px-3') + ' border-[1.5px] border-line-strong [box-shadow:0_1px_2px_rgb(16_24_40_/_.05)] hover:border-[#b9c6e4]');
// Ô biểu tượng của thẻ bước, màu theo loại bước.
const IC_B = 'w-7.5 h-7.5 rounded-[9px] inline-flex items-center justify-center flex-none';
const IC = {
  plain: IC_B + ' bg-[#e8edf8] text-primary',
  trig: IC_B + ' bg-[#fdf1dc] text-[#8a5300]',
  flow: IC_B + ' bg-[#eef0f3] text-[#4b5563]',
  zalo: IC_B + ' bg-[#e3f4ec] text-[#0f6b4e]'
};
// Vạch nối giữa hai bước và nút thêm bước (on: đang mở hộp Thêm bước).
const LINE_B = 'w-0.5 bg-[#d9dee7]';
const LINE = LINE_B + ' h-3';
const PLUS_B = 'w-5.5 h-5.5 rounded-full border-[1.5px] inline-flex items-center justify-center cursor-pointer p-0 text-[14px] leading-none';
const PLUS = PLUS_B + ' border-[#c9d0dc] bg-white text-muted';
const PLUS_ON = PLUS_B + ' bg-primary border-primary text-white';
// Nhãn trường dữ liệu; nhãn có dấu xích là trường tra cứu.
const PILL = 'inline-flex items-center py-px px-2 rounded-full bg-[#e8edf8] text-primary text-[12px] font-medium whitespace-nowrap';
const PILL_LINK = 'link ' + PILL + " before:content-['⛓_'] before:text-[10px]";
// Mục trong hộp Thêm bước; mục khóa mờ đi.
const MI = 'flex gap-2 items-center py-1.25 px-2 rounded-lg text-[12.5px]';
const T = (k, v) => ({ k, v, isText: true });
const C = (k, v) => ({ k, v, isCode: true });
const P = (k, parts) => ({ k, isPills: true, parts: parts.map((p) => typeof p === 'string' ? { t: p, cls: '' } : { t: p[0], cls: PILL }) });
const ZALO_FIELDS = (kind) => [
  T('Kênh', 'Trong ứng dụng · Zalo (cài đặt gói của Phòng Tổng hợp, kế thừa Công ty Demo)'),
  T('Máy chủ', 'zalo_gateway · máy chủ đã khai'),
  P('Người nhận', [['Mục › Chủ trì'], ' ', ['Mục › Phối hợp'], ' (thành viên đang hoạt động, đã liên kết Zalo)']),
  kind === 'over'
    ? P('Nội dung', ['[Quá hạn] ', ['Mã'], ' ', ['Tên'], ' đã quá hạn ', ['Số ngày trễ'], ' ngày (', ['Tình trạng thời hạn'], '). Hạn: ', ['Hạn'], '.'])
    : P('Nội dung', ['[Sắp đến hạn] ', ['Mã'], ' ', ['Tên'], ': ', ['Tình trạng thời hạn'], ', hạn ', ['Hạn'], '. Tiến độ ', ['Tiến độ %'], '.'])
];
const FLOWS = {
  nhac: { name: 'Nhắc hạn', pack: 'nhac_han', trig: 'Mỗi 30 phút · lọc theo giờ nhắc của đơn vị', st: 'live', last: 'Gần nhất 04/12 07:00 · nhắc 4 việc, 1 việc chi tiết', rate: 'Thành công 336/336 lần (7 ngày)',
    sub: 'Nhắc việc sắp và quá hạn theo giờ nhắc trong cài đặt gói của từng đơn vị.',
    special: true, def: 'zalo1',
    nodes: {
      trig: { kind: 'Bắt đầu khi', title: 'Theo lịch', fields: [T('Lặp lại', 'Mỗi 30 phút, phút 00 và 30'), T('Múi giờ', 'Giờ Việt Nam (Asia/Ho_Chi_Minh)')], sample: [{ k: 'Thời điểm chạy', v: '04/12/2026 07:00' }] },
      cond: { kind: 'Chỉ tiếp tục khi', title: 'Đúng giờ nhắc của đơn vị', fields: [C('Điều kiện', "time(now()) = unit_setting('Giờ nhắc hạn')"), T('Giờ nhắc của Phòng Tổng hợp', '07:00 · kế thừa Công ty Demo'), T('Đơn vị đặt riêng', 'Phòng Kỹ thuật 07:30')], sample: [{ k: 'Kết quả', v: 'Đúng (07:00 = 07:00)' }] },
      find: { kind: 'Sau đó', title: 'Tìm dòng · Việc cần nhắc', fields: [P('Dịch vụ dùng chung', [['Việc cần nhắc']]), C('Điều kiện của dịch vụ', "and(\n  or(field('Tình trạng thời hạn') = 'Sắp hết thời lượng', field('Tình trạng thời hạn') = 'Quá hạn'),\n  field('Trạng thái') = 'Đang thực hiện')"), C('Lọc thêm ở bước này', "field('Nhắc gần nhất') < today()"), T('Dùng ở', 'Luồng này · phần tử “Việc sắp và quá hạn” trên trang Tổng quan')], sample: [{ k: 'Số việc', v: '4' }, { k: 'Việc', v: 'GV-0138, GV-0136, GV-0141, GV-0139' }] },
      loop: { kind: 'Với mỗi mục', title: 'Lặp', fields: [P('Lặp qua', [['Tìm dòng › Các dòng']]), T('Chạy', 'Lần lượt từng việc')], sample: [{ k: 'Số lần lặp', v: '4' }] },
      router: { kind: 'Sau đó', title: 'Rẽ nhánh', fields: [C('Nhánh 1', "get('Lặp.mục.Tình trạng thời hạn') = 'Quá hạn'"), T('Nhánh mặc định', 'Sắp hết thời lượng')], sample: [{ k: 'Quá hạn', v: '2 việc (GV-0138, GV-0136)' }, { k: 'Sắp hết', v: '2 việc (GV-0141, GV-0139)' }] },
      zalo1: { kind: 'Nếu là Quá hạn', title: 'Gửi thông báo', fields: ZALO_FIELDS('over'), sample: [{ k: 'Người nhận', v: 'Đỗ Văn Long (GV-0138) · Phạm Thu Hà (GV-0136)' }, { k: 'Tin mẫu', v: '[Quá hạn] GV-0138 Rà soát quy chế chi tiêu nội bộ đã quá hạn 4 ngày (Quá hạn). Hạn: 30/11/2026.' }] },
      zalo2: { kind: 'Nếu không (Sắp hết thời lượng)', title: 'Gửi thông báo', fields: ZALO_FIELDS('soon'), sample: [{ k: 'Người nhận', v: 'Phạm Thu Hà (GV-0141) · Lê Minh Tâm (GV-0139)' }, { k: 'Tin mẫu', v: '[Sắp đến hạn] GV-0141 Lập báo cáo tổng kết năm 2026: Sắp hết thời lượng, hạn 15/12/2026. Tiến độ 60%.' }] },
      upd: { kind: 'Sau đó', title: 'Sửa dòng', fields: [T('Bảng', 'Công việc (bảng nội bộ)'), P('Dòng', [['Lặp › mục hiện tại']]), C('Đặt giá trị', 'Nhắc gần nhất = today()')], sample: [{ k: 'Số dòng đã sửa', v: '4' }] },
      duan: { kind: 'Nếu đơn vị dùng gói Dự án', title: 'Tìm dòng · Dự án cần nhắc', fields: [P('Dịch vụ dùng chung', [['Dự án cần nhắc']]), C('Điều kiện của dịch vụ', "and(field('Trạng thái') = 'Đang làm',\n  or(field('Tình trạng thời hạn') = 'Sắp hết thời lượng', field('Tình trạng thời hạn') = 'Quá hạn'))"), T('Có khi', 'Đơn vị được giao gói Dự án; không có gói thì nhánh này không chạy')], sample: [{ k: 'Số việc chi tiết', v: '1 (DA-07 · Số hóa hồ sơ lưu trữ 2026)' }] },
      duanmsg: { kind: 'Sau đó', title: 'Gửi thông báo', fields: [T('Kênh', 'Trong ứng dụng · Zalo (cài đặt gói của Phòng Tổng hợp)'), P('Người nhận', [['Dự án › Chủ trì dự án']]), P('Nội dung', ['[Dự án] ', ['Dự án › Mã'], ': việc chi tiết ', ['Tên'], ' ', ['Tình trạng thời hạn'], ', hạn ', ['Hạn'], '.'])], sample: [{ k: 'Người nhận', v: 'Phạm Thu Hà (DA-07)' }] }
    },
    runs: [
      { id: 'a', at: '04/12 07:00', st: 'Hoàn thành', note: '4 việc, 1 việc chi tiết · 3 người nhận · 10 tin (ứng dụng + Zalo)', steps: [['Theo lịch', 'Hoàn thành'], ['Đúng giờ nhắc', 'Hoàn thành'], ['Tìm dòng · 4 việc', 'Hoàn thành'], ['Gửi thông báo Quá hạn · 2', 'Hoàn thành'], ['Gửi thông báo Sắp hết · 2', 'Thử lại'], ['Sửa dòng · 4', 'Hoàn thành'], ['Tìm dòng dự án · 1 việc chi tiết', 'Hoàn thành'], ['Gửi thông báo dự án · 1', 'Hoàn thành']] },
      { id: 'b', at: '04/12 06:30', st: 'Bỏ qua', note: 'Chưa tới giờ nhắc của đơn vị (07:00)', steps: [['Theo lịch', 'Hoàn thành'], ['Đúng giờ nhắc', 'Bỏ qua']] },
      { id: 'c', at: '03/12 07:00', st: 'Hoàn thành', note: '3 việc · 3 người nhận', steps: [['Theo lịch', 'Hoàn thành'], ['Đúng giờ nhắc', 'Hoàn thành'], ['Tìm dòng · 3 việc', 'Hoàn thành'], ['Gửi thông báo Quá hạn · 1', 'Hoàn thành'], ['Gửi thông báo Sắp hết · 2', 'Hoàn thành'], ['Sửa dòng · 3', 'Hoàn thành'], ['Tìm dòng dự án · 0', 'Hoàn thành'], ['Gửi thông báo dự án', 'Bỏ qua']] },
      { id: 'd', at: '03/12 08:00', st: 'Bỏ qua', note: 'Không đúng giờ nhắc của đơn vị (07:00)', steps: [['Theo lịch', 'Hoàn thành'], ['Đúng giờ nhắc', 'Bỏ qua']] }
    ] },
  giao: { name: 'Báo người được giao', pack: 'giao_viec', trig: 'Khi việc chuyển sang Đang thực hiện', st: 'live', last: 'Gần nhất 01/12 08:30', rate: 'Thành công 41/41 lần',
    sub: 'Báo chủ trì và người phối hợp ngay khi việc được giao.', def: 'n2',
    order: ['n1', 'n2'],
    nodes: {
      n1: { lab: 'Bắt đầu khi', ic: 'bolt', trigIc: true, kind: 'Bắt đầu khi', title: 'Khi dòng được thêm hoặc sửa', sub: 'Công việc · Trạng thái → Đang thực hiện', fields: [T('Bảng', 'Công việc'), T('Sự kiện', 'Dòng được thêm · Dòng được sửa'), T('Chỉ khi trường đổi', 'Trạng thái, giá trị mới = Đang thực hiện')], sample: [{ k: 'Dòng', v: 'GV-0147 (sau khi duyệt đề xuất)' }] },
      n2: { lab: 'Sau đó', ic: 'msg', kind: 'Sau đó', title: 'Gửi thông báo', sub: 'Chủ trì + Phối hợp · theo kênh của đơn vị', fields: [P('Người nhận', [['Dòng › Chủ trì'], ' ', ['Dòng › Phối hợp']]), P('Nội dung', ['Anh/chị được giao ', ['Mã'], ' ', ['Tên'], '. Hạn ', ['Hạn'], '. Người giao: ', ['Người giao']]), T('Kênh', 'Trong ứng dụng · Zalo (kênh đã chọn của đơn vị)')], sample: [{ k: 'Người nhận', v: 'Lê Minh Tâm' }] }
    },
    runs: [{ id: 'a', at: '01/12 08:30', st: 'Hoàn thành', note: 'GV-0146 · 2 người nhận', steps: [['Khi dòng được sửa', 'Hoàn thành'], ['Gửi thông báo', 'Hoàn thành']] }, { id: 'b', at: '28/11 14:05', st: 'Hoàn thành', note: 'GV-0145 · 1 người nhận', steps: [['Khi dòng được thêm', 'Hoàn thành'], ['Gửi thông báo', 'Hoàn thành']] }] },
  baocao: { name: 'Nhắc báo cáo tuần', pack: 'bao_cao_tuan', trig: 'Thứ Sáu 15:00', st: 'live', last: 'Lần tới: hôm nay 15:00 · dự kiến 2 người', rate: 'Thành công 12/12 lần',
    sub: 'Chiều thứ Sáu nhắc người chưa gửi báo cáo tuần.', def: 'n4',
    order: ['n1', 'n2', 'n3', 'n4'],
    nodes: {
      n1: { lab: 'Bắt đầu khi', ic: 'clock', trigIc: true, kind: 'Bắt đầu khi', title: 'Theo lịch', sub: 'Thứ Sáu 15:00', fields: [T('Lặp lại', 'Hằng tuần, thứ Sáu 15:00')], sample: [{ k: 'Lần tới', v: '04/12/2026 15:00' }] },
      n2: { lab: 'Sau đó', ic: 'search', kind: 'Sau đó', title: 'Tìm dòng · Việc chưa báo cáo tuần', sub: 'Đang thực hiện, Báo cáo tuần này = 0', fields: [P('Dịch vụ dùng chung', [['Việc chưa báo cáo tuần']]), C('Điều kiện', "and(field('Trạng thái') = 'Đang thực hiện', field('Báo cáo tuần này') = 0)")], sample: [{ k: 'Số việc', v: '3 (GV-0138, GV-0144, DA-09)' }] },
      n3: { lab: 'Với mỗi mục', ic: 'loop', flowIc: true, kind: 'Với mỗi mục', title: 'Lặp qua người chưa báo cáo', sub: 'Gom theo người', fields: [T('Gom', 'Mỗi người một tin, liệt kê các việc còn thiếu')], sample: [{ k: 'Số người', v: '2' }] },
      n4: { lab: 'Sau đó', ic: 'msg', kind: 'Sau đó', title: 'Gửi thông báo', sub: '“Anh/chị chưa gửi báo cáo tuần …”', fields: [P('Người nhận', [['Mục › Người']]), P('Nội dung', ['Anh/chị chưa gửi báo cáo tuần 30/11–06/12 cho: ', ['Mục › Danh sách việc'], '. Hạn nộp 17:00 hôm nay.'])], sample: [{ k: 'Tin mẫu', v: 'Anh/chị chưa gửi báo cáo tuần 30/11–06/12 cho: GV-0144, DA-09.' }] }
    },
    runs: [{ id: 'a', at: '27/11 15:00', st: 'Hoàn thành', note: 'Nhắc 2 người', steps: [['Theo lịch', 'Hoàn thành'], ['Tìm dòng · 2 việc', 'Hoàn thành'], ['Lặp · 2', 'Hoàn thành'], ['Gửi thông báo · 2', 'Hoàn thành']] }] },
  giahan: { name: 'Áp kết quả gia hạn', pack: 'giao_viec', trig: 'Khi hồ sơ Gia hạn được duyệt', st: 'live', last: 'Gần nhất 26/11 16:20 · GV-0131', rate: 'Thành công 7/7 lần',
    sub: 'Cập nhật hạn công việc khi hồ sơ gia hạn được duyệt.', def: 'n2',
    order: ['n1', 'n2', 'n3'],
    nodes: {
      n1: { lab: 'Bắt đầu khi', ic: 'inbox', trigIc: true, kind: 'Bắt đầu khi', title: 'Khi hồ sơ đổi trạng thái', sub: 'Loại Gia hạn · thành Đã duyệt', fields: [T('Loại hồ sơ', 'Gia hạn công việc'), T('Trạng thái mới', 'Đã duyệt')], sample: [{ k: 'Hồ sơ', v: 'GH-0031 · GV-0131' }] },
      n2: { lab: 'Sau đó', ic: 'edit', kind: 'Sau đó', title: 'Sửa dòng Công việc', sub: 'Hạn = hạn mới được duyệt · Số lần gia hạn + 1', fields: [P('Dòng', [['Hồ sơ › Công việc']]), C('Đặt giá trị', "Hạn = get('Hồ sơ.Hạn mới được duyệt')\nSố lần gia hạn = field('Số lần gia hạn') + 1")], sample: [{ k: 'Hạn mới', v: '05/12/2026' }] },
      n3: { lab: 'Sau đó', ic: 'msg', kind: 'Sau đó', title: 'Gửi thông báo', sub: 'Người đề xuất', fields: [P('Người nhận', [['Hồ sơ › Người đề xuất']]), P('Nội dung', ['Đã gia hạn ', ['Công việc › Mã'], ' tới ', ['Hồ sơ › Hạn mới được duyệt'], '.'])], sample: [{ k: 'Người nhận', v: 'Đỗ Văn Long' }] }
    },
    runs: [{ id: 'a', at: '26/11 16:20', st: 'Hoàn thành', note: 'GV-0131 · hạn mới 05/12', steps: [['Khi hồ sơ đổi trạng thái', 'Hoàn thành'], ['Sửa dòng', 'Hoàn thành'], ['Gửi thông báo', 'Hoàn thành']] }] },
  dongk: { name: 'Nhắc hạn đề xuất K', pack: 'diem_k', trig: '07:00 ngày 5 hằng tháng', st: 'live', last: 'Lần tới: 05/12 07:00 (Tháng 11/2026)', rate: 'Thành công 2/2 lần',
    sub: 'Nhắc mọi chuyên viên hoàn thành đề xuất K trước 17:00 ngày 5.', def: 'n4',
    order: ['n1', 'n2', 'n3', 'n4'],
    nodes: {
      n1: { lab: 'Bắt đầu khi', ic: 'clock', trigIc: true, kind: 'Bắt đầu khi', title: 'Theo lịch', sub: '07:00 ngày 5 hằng tháng', fields: [T('Lặp lại', 'Hằng tháng, ngày 5, 07:00 giờ Việt Nam')], sample: [{ k: 'Lần tới', v: '05/12/2026 07:00' }] },
      n2: { lab: 'Sau đó', ic: 'search', kind: 'Sau đó', title: 'Tìm dòng · Kỳ K tháng trước', sub: 'Kỳ đang thực hiện', fields: [C('Điều kiện', "and(field('Tháng') = month(today()) - 1, field('Trạng thái') = 'Đang thực hiện')")], sample: [{ k: 'Kỳ', v: 'Tháng 11/2026' }] },
      n3: { lab: 'Với mỗi mục', ic: 'loop', flowIc: true, kind: 'Với mỗi mục', title: 'Lặp qua chuyên viên của phòng', sub: 'Thành viên đang hoạt động', fields: [T('Nguồn', 'Mọi người dùng có vai trò Chuyên viên trong đơn vị có kỳ đang mở')], sample: [{ k: 'Số người', v: '10' }] },
      n4: { lab: 'Sau đó', ic: 'msg', kind: 'Sau đó', title: 'Gửi thông báo', sub: '“Hạn cuối trước 17h hôm nay…”', fields: [P('Nội dung', ['Hạn cuối trước 17h hôm nay, hoàn thành đề xuất K hằng tháng ', ['Kỳ › Tháng'], '!']), T('Kênh', 'Theo kênh của phòng')], sample: [{ k: 'Tin mẫu', v: 'Hạn cuối trước 17h hôm nay, hoàn thành đề xuất K hằng tháng 11!' }] }
    },
    runs: [{ id: 'a', at: '05/11 07:00', st: 'Hoàn thành', note: 'Tháng 10/2026 · 10 người', steps: [['Theo lịch', 'Hoàn thành'], ['Tìm dòng · 1 kỳ', 'Hoàn thành'], ['Lặp · 10', 'Hoàn thành'], ['Gửi thông báo · 10', 'Hoàn thành']] }] },
  eoffice: { name: 'Đẩy việc sang eOffice', pack: 'giao_viec', trig: 'Khi việc chuyển sang Đang thực hiện', st: 'live', last: 'Gần nhất 01/12 08:31 · GV-0146', rate: 'Thành công 41/41 lần',
    sub: 'Gửi việc mới sang eOffice qua máy chủ đã khai eoffice_api. Đơn vị không dùng eOffice thì tạm dừng luồng.', def: 'n2',
    order: ['n1', 'n2', 'n3'],
    nodes: {
      n1: { lab: 'Bắt đầu khi', ic: 'bolt', trigIc: true, kind: 'Bắt đầu khi', title: 'Khi dòng được thêm hoặc sửa', sub: 'Công việc · Trạng thái → Đang thực hiện', fields: [T('Bảng', 'Công việc'), T('Chỉ khi trường đổi', 'Trạng thái, giá trị mới = Đang thực hiện')], sample: [{ k: 'Dòng', v: 'GV-0146' }] },
      n2: { lab: 'Sau đó', ic: 'sync', kind: 'Sau đó', title: 'Gọi HTTP · eoffice_api', sub: 'Máy chủ đã khai · tạo việc bên eOffice', fields: [T('Máy chủ', 'eoffice_api (chọn trong danh sách máy chủ đã khai)'), T('Phương thức', 'POST · tạo việc'), P('Dữ liệu gửi', ['ma: ', ['Mã'], ' · ten: ', ['Tên'], ' · han: ', ['Hạn'], ' · chu_tri: ', ['Chủ trì › Mã eOffice'], ' · unit_id: ', ['Đơn vị › Mã']]), T('Xác thực', 'Theo máy chủ đã khai, không hiện ở luồng')], sample: [{ k: 'Phản hồi', v: '201 · eOffice đã nhận GV-0146' }] },
      n3: { lab: 'Sau đó', ic: 'edit', kind: 'Sau đó', title: 'Sửa dòng', sub: 'Đã gửi eOffice = Có', fields: [P('Dòng', [['Dòng kích hoạt']]), C('Đặt giá trị', "Đã gửi eOffice = Có\nMã eOffice = get('Gọi HTTP.phản hồi.ma')")], sample: [{ k: 'Số dòng đã sửa', v: '1' }] }
    },
    runs: [{ id: 'a', at: '01/12 08:31', st: 'Hoàn thành', note: 'GV-0146 · eOffice đã nhận', steps: [['Khi dòng được sửa', 'Hoàn thành'], ['Gọi HTTP · eoffice_api', 'Hoàn thành'], ['Sửa dòng', 'Hoàn thành']] }, { id: 'b', at: '28/11 14:06', st: 'Hoàn thành', note: 'GV-0145 · lần gọi đầu hết thời gian chờ, thử lại được', steps: [['Khi dòng được thêm', 'Hoàn thành'], ['Gọi HTTP · eoffice_api', 'Thử lại'], ['Sửa dòng', 'Hoàn thành']] }] }
};
const NODE = (lab, ic, title, sub, fields, sample, loop) => ({ lab, ic, kind: lab, title, sub, fields, sample: sample || [], trigIc: lab === 'Bắt đầu khi', flowIc: !!loop });
const mk = (o) => {
  const nodes = {};
  const order = o.steps.map((n, i) => { nodes['n' + (i + 1)] = n; return 'n' + (i + 1); });
  return { name: o.name, pack: o.pack, trig: o.trig, st: o.st || 'live', last: o.last, rate: o.rate, sub: o.sub, nodes, order, def: order[typeof o.def === 'number' ? o.def : order.length - 1],
    runs: [{ id: 'a', at: o.runAt, st: 'Hoàn thành', note: o.runNote, steps: o.steps.map((n) => [n.title, 'Hoàn thành']) }] };
};
const HSN = (type, hs) => NODE('Bắt đầu khi', 'inbox', 'Khi hồ sơ đổi trạng thái', 'Loại ' + type + ' · thành Đã duyệt', [T('Loại hồ sơ', type), T('Trạng thái mới', 'Đã duyệt'), T('Chỉ chạy', 'Sau khi người duyệt bấm Duyệt')], [{ k: 'Hồ sơ', v: hs }]);
const ROW = (title, sub, target, code, res) => NODE('Sau đó', 'edit', title, sub, [P('Dòng', [[target]]), C('Đặt giá trị', code)], [{ k: 'Kết quả', v: res }]);
const MSG = (sub, to, parts, res) => NODE('Sau đó', 'msg', 'Gửi thông báo', sub, [P('Người nhận', to.map((x) => [x])), P('Nội dung', parts)], [{ k: 'Người nhận', v: res }]);
const AP = (o) => mk({ ...o, trig: 'Khi hồ sơ ' + o.type + ' được duyệt', def: 1, steps: [HSN(o.type, o.hs), o.row, o.msg] });
const SCHED = (sub, rep, next) => NODE('Bắt đầu khi', 'clock', 'Theo lịch', sub, [T('Lặp lại', rep), T('Múi giờ', 'Giờ Việt Nam')], [{ k: 'Lần tới', v: next }]);
const FIND = (svc, sub, code, res) => NODE('Sau đó', 'search', 'Tìm dòng · ' + svc, sub, [P('Dịch vụ dùng chung', [[svc]]), C('Điều kiện của dịch vụ', code)], [{ k: 'Kết quả', v: res }]);
const ROWEV = (title, sub, table, cond, res) => NODE('Bắt đầu khi', 'bolt', title, sub, [T('Bảng', table), T('Chỉ khi', cond)], [{ k: 'Dòng', v: res }]);
const EXTRA = {
  huy: mk({ name: 'Báo hủy', pack: 'giao_viec', trig: 'Khi việc chuyển sang Đã hủy', last: 'Gần nhất 21/11 09:10 · GV-0118', rate: 'Thành công 2/2 lần',
    sub: 'Báo Chủ trì và Phối hợp khi việc bị hủy. Hồ sơ đang chờ của việc do lõi tự đóng, không qua luồng này.',
    steps: [ROWEV('Khi dòng được sửa', 'Công việc · Trạng thái → Đã hủy', 'Công việc', 'Trạng thái, giá trị mới = Đã hủy', 'GV-0118'),
      MSG('Chủ trì + Phối hợp', ['Dòng › Chủ trì', 'Dòng › Phối hợp'], ['Việc ', ['Mã'], ' ', ['Tên'], ' đã hủy. Lý do: ', ['Lý do hủy'], '.'], 'Đỗ Văn Long · Lê Minh Tâm')],
    runAt: '21/11 09:10', runNote: 'GV-0118 · 2 người nhận' }),
  molai: mk({ name: 'Báo mở lại hồ sơ', pack: 'giao_viec', trig: 'Khi Yêu cầu điều chỉnh đổi thành Có', last: 'Gần nhất 18/11 10:05 · GV-0122', rate: 'Thành công 3/3 lần',
    sub: 'Gửi Chủ trì liên kết biểu mẫu Điều chỉnh đã điền sẵn khi Lãnh đạo mở lại hồ sơ.',
    steps: [ROWEV('Khi dòng được sửa', 'Công việc · Yêu cầu điều chỉnh → Có', 'Công việc', 'Yêu cầu điều chỉnh, giá trị mới = Có', 'GV-0122'),
      MSG('Chủ trì · kèm biểu mẫu điền sẵn', ['Dòng › Chủ trì'], ['Lãnh đạo mở lại hồ sơ ', ['Mã'], ': ', ['Lý do mở lại'], '. Nhập lại tại: ', ['Liên kết biểu mẫu Điều chỉnh']], 'Phạm Thu Hà')],
    runAt: '18/11 10:05', runNote: 'GV-0122 · 1 người nhận' }),
  dexuat: AP({ name: 'Áp kết quả đề xuất', pack: 'giao_viec', type: 'Đề xuất công việc', hs: 'GV-0146 · Lê Minh Tâm', last: 'Gần nhất 01/12 08:30 · GV-0146', rate: 'Thành công 12/12 lần',
    sub: 'Duyệt đề xuất xong thì chuyển dòng từ Chờ duyệt sang Đang thực hiện theo bản đã duyệt.',
    row: ROW('Sửa dòng Công việc', 'Theo bản đã duyệt · Chờ duyệt → Đang thực hiện', 'Hồ sơ › Công việc', "Bắt đầu, Hạn, Chủ trì, Phối hợp = bản đã duyệt\nTrạng thái = 'Đang thực hiện'", 'GV-0146: Đang thực hiện'),
    msg: MSG('Người đề xuất', ['Hồ sơ › Người gửi'], ['Đề xuất ', ['Công việc › Mã'], ' đã được duyệt.'], 'Lê Minh Tâm'),
    runAt: '01/12 08:30', runNote: 'GV-0146 · sau đó luồng Báo người được giao chạy' }),
  dieuchinh: AP({ name: 'Áp kết quả điều chỉnh', pack: 'giao_viec', type: 'Điều chỉnh công việc', hs: 'GV-0128 · Đỗ Văn Long', last: 'Gần nhất 27/11 15:40 · GV-0128', rate: 'Thành công 5/5 lần',
    sub: 'Duyệt điều chỉnh xong thì lưu bản cũ vào Phiên bản công việc và sửa dòng theo bản đã duyệt.',
    row: ROW('Sửa dòng Công việc', 'Lưu bản cũ · Phiên bản + 1', 'Hồ sơ › Công việc', "Thêm dòng Phiên bản công việc = bản hiện tại\nCác trường đổi = bản đã duyệt\nPhiên bản = field('Phiên bản') + 1", 'GV-0128: phiên bản 2'),
    msg: MSG('Chủ trì + Phối hợp', ['Công việc › Chủ trì', 'Công việc › Phối hợp'], ['Điều chỉnh ', ['Công việc › Mã'], ' đã được duyệt, phiên bản ', ['Công việc › Phiên bản'], '.'], 'Đỗ Văn Long'),
    runAt: '27/11 15:40', runNote: 'GV-0128 · phiên bản 2' }),
  hoanthanh: AP({ name: 'Áp kết quả hoàn thành', pack: 'giao_viec', type: 'Hoàn thành công việc', hs: 'GV-0137 · Phạm Thu Hà', last: 'Gần nhất 02/12 16:05 · GV-0137', rate: 'Thành công 9/9 lần',
    sub: 'Duyệt hoàn thành xong thì đặt Hoàn thành, giờ xong và số sao Lãnh đạo chấm.',
    row: ROW('Sửa dòng Công việc', 'Hoàn thành · giờ xong · sao duyệt', 'Hồ sơ › Công việc', "Trạng thái = 'Hoàn thành'\nHoàn thành lúc = get('Hồ sơ.Duyệt lúc')\nĐánh giá = get('Hồ sơ.Sao duyệt')", 'GV-0137: Hoàn thành, 5 sao'),
    msg: MSG('Chủ trì', ['Công việc › Chủ trì'], ['Việc ', ['Công việc › Mã'], ' đã được duyệt hoàn thành, ', ['Hồ sơ › Sao duyệt'], ' sao.'], 'Phạm Thu Hà'),
    runAt: '02/12 16:05', runNote: 'GV-0137 · 5 sao' }),
  bangiao: AP({ name: 'Áp kết quả bàn giao', pack: 'giao_viec', type: 'Bàn giao khi chuyển phòng', hs: 'Bàn giao 14/11 · 3 việc', last: 'Gần nhất 14/11 11:20 · 3 việc', rate: 'Thành công 1/1 lần',
    sub: 'Duyệt bàn giao xong thì chuyển việc chưa xong sang người nhận, giữ vai trò và tỷ lệ KNL.',
    row: ROW('Sửa hàng loạt Công việc', 'Chủ trì, Phối hợp, Phân bổ KNL → người nhận', 'Hồ sơ › Các việc bàn giao', "Chủ trì, Phối hợp: người chuyển → người nhận\nPhân bổ KNL: giữ vai trò và tỷ lệ %", '3 việc đã chuyển'),
    msg: MSG('Người nhận + Lãnh đạo phòng', ['Hồ sơ › Người nhận', 'Hồ sơ › Lãnh đạo phòng'], ['Anh/chị nhận bàn giao ', ['Hồ sơ › Số việc'], ' việc từ ', ['Hồ sơ › Người chuyển'], '.'], 'Phạm Thu Hà · Nguyễn Văn An'),
    runAt: '14/11 11:20', runNote: '3 việc · 2 người nhận' }),
  duan: AP({ name: 'Áp kết quả đề nghị dự án', pack: 'du_an', type: 'Đề nghị dự án', hs: 'DA-09 · Lê Minh Tâm', last: 'Gần nhất 28/08 09:00 · DA-09', rate: 'Thành công 2/2 lần',
    sub: 'Duyệt đề nghị dự án (1 cấp, Lãnh đạo phòng) xong thì tạo dự án và các việc chi tiết.',
    row: ROW('Tạo dòng Dự án + Việc chi tiết', 'Dự án Đang thực hiện', 'Bảng Dự án, Việc chi tiết', "Dự án: Trạng thái = 'Đang thực hiện'\nViệc chi tiết: theo bước Việc chi tiết của hồ sơ", 'DA-09 · 9 việc chi tiết'),
    msg: MSG('Thành viên dự án + Giám đốc theo dõi', ['Dự án › Thành viên', 'Giám đốc'], ['Dự án ', ['Dự án › Mã'], ' ', ['Dự án › Tên'], ' đã được duyệt.'], 'Thành viên DA-09 · Trần Quốc Bảo'),
    runAt: '28/08 09:00', runNote: 'DA-09 · 9 việc chi tiết' }),
  vct: AP({ name: 'Áp kết quả hoàn thành việc chi tiết', pack: 'du_an', type: 'Hoàn thành việc chi tiết', hs: 'DA-07 · việc 12/18', last: 'Gần nhất 01/12 10:30 · DA-07', rate: 'Thành công 17/17 lần',
    sub: 'Duyệt hoàn thành việc chi tiết xong thì đặt Hoàn thành; tiến độ dự án tự tính lại.',
    row: ROW('Sửa dòng Việc chi tiết', 'Hoàn thành · tiến độ dự án tính lại', 'Hồ sơ › Việc chi tiết', "Trạng thái = 'Hoàn thành'\nHoàn thành lúc = get('Hồ sơ.Duyệt lúc')", 'DA-07: 12/18 việc xong'),
    msg: MSG('Chủ trì dự án', ['Dự án › Chủ trì dự án'], ['Việc chi tiết ', ['Tên'], ' của ', ['Dự án › Mã'], ' đã hoàn thành.'], 'Phạm Thu Hà'),
    runAt: '01/12 10:30', runNote: 'DA-07 · 12/18' }),
  giahanda: AP({ name: 'Áp kết quả gia hạn dự án', pack: 'du_an', type: 'Gia hạn dự án', hs: 'HS-2026-0415 · DA-07 (đang chờ duyệt)', last: 'Lần tới: khi HS-2026-0415 (DA-07) được duyệt', rate: 'Chưa có lần chạy thật',
    sub: 'Duyệt gia hạn dự án xong thì cập nhật ngày kết thúc của dự án.',
    row: ROW('Sửa dòng Dự án', 'Ngày kết thúc = ngày được duyệt', 'Hồ sơ › Dự án', "Ngày kết thúc = get('Hồ sơ.Ngày kết thúc được duyệt')\nSố lần gia hạn = field('Số lần gia hạn') + 1", 'Chạy thử: DA-07 kết thúc 31/01/2027 (không ghi thật)'),
    msg: MSG('Chủ trì dự án', ['Dự án › Chủ trì dự án'], ['Đã gia hạn ', ['Dự án › Mã'], ' tới ', ['Hồ sơ › Ngày kết thúc được duyệt'], '.'], 'Phạm Thu Hà'),
    runAt: '04/12 10:15', runNote: 'Chạy thử với HS-2026-0415 · không ghi thật' }),
  nghiemthu: AP({ name: 'Áp kết quả nghiệm thu dự án', pack: 'du_an', type: 'Nghiệm thu dự án', hs: 'DA-04 · Phạm Thu Hà', last: 'Gần nhất 03/07 15:00 · DA-04', rate: 'Thành công 1/1 lần',
    sub: 'Duyệt nghiệm thu xong thì đặt dự án Hoàn thành.',
    row: ROW('Sửa dòng Dự án', 'Trạng thái → Hoàn thành', 'Hồ sơ › Dự án', "Trạng thái = 'Hoàn thành'\nNghiệm thu lúc = get('Hồ sơ.Duyệt lúc')", 'DA-04: Hoàn thành'),
    msg: MSG('Thành viên dự án', ['Dự án › Thành viên'], ['Dự án ', ['Dự án › Mã'], ' đã được nghiệm thu.'], 'Thành viên DA-04'),
    runAt: '03/07 15:00', runNote: 'DA-04 · Hoàn thành' }),
  chup: mk({ name: 'Chụp tiến độ dự án hằng tuần', pack: 'du_an', trig: 'Thứ Hai 06:00', last: 'Gần nhất 30/11 06:00 · 2 dự án', rate: 'Thành công 13/13 lần',
    sub: 'Mỗi tuần ghi một dòng Tiến độ dự án theo tuần cho từng dự án đang thực hiện.',
    steps: [SCHED('Thứ Hai 06:00', 'Hằng tuần, thứ Hai 06:00', '07/12/2026 06:00'),
      FIND('Dự án đang thực hiện', 'Trạng thái = Đang thực hiện', "field('Trạng thái') = 'Đang thực hiện'", '2 dự án (DA-07, DA-09)'),
      NODE('Với mỗi mục', 'loop', 'Lặp qua từng dự án', 'Lần lượt từng dự án', [P('Lặp qua', [['Tìm dòng › Các dòng']])], [{ k: 'Số lần lặp', v: '2' }], true),
      NODE('Sau đó', 'edit', 'Tạo dòng · Tiến độ dự án theo tuần', 'Tuần, tiến độ, việc xong / tổng', [T('Bảng', 'Tiến độ dự án theo tuần'), C('Giá trị', "Tuần = week(today())\nTiến độ = get('Lặp.mục.Tiến độ')\nViệc xong = get('Lặp.mục.Số việc xong')")], [{ k: 'Dòng mới', v: 'DA-07 · tuần 49 · 12/18 việc' }])],
    runAt: '30/11 06:00', runNote: '2 dự án · 2 dòng mới' }),
  duyetk: AP({ name: 'Áp kết quả Duyệt K', pack: 'diem_k', type: 'Duyệt K', hs: 'K-1106 · Phạm Thu Hà', last: 'Gần nhất 02/12 10:20 · K-1106', rate: 'Thành công 6/6 lần',
    sub: 'Duyệt hồ sơ K xong thì ghi điểm duyệt vào bảng Hồ sơ K.',
    row: ROW('Tạo dòng Hồ sơ K', 'Mỗi tiêu chí × người một dòng, điểm duyệt', 'Hồ sơ › Các dòng', "Kỳ, Tiêu chí, Người, Công việc = dòng hồ sơ\nĐiểm = Điểm duyệt", 'K-1106: 1 dòng K10'),
    msg: MSG('Người lập', ['Hồ sơ › Người lập'], ['Hồ sơ ', ['Hồ sơ › Mã'], ' đã được duyệt, tổng ', ['Hồ sơ › Tổng điểm duyệt'], ' điểm.'], 'Phạm Thu Hà'),
    runAt: '02/12 10:20', runNote: 'K-1106 · 1 dòng' }),
  knl: AP({ name: 'Áp kết quả phiếu KNL', pack: 'knl', type: 'Xét duyệt phiếu KNL', hs: 'Phiếu kỳ 6 tháng đầu năm 2026', last: 'Gần nhất 10/07 10:00', rate: 'Thành công 10/10 lần',
    sub: 'Xét duyệt phiếu KNL xong thì ghi Lịch sử KNL của người được đánh giá.',
    row: ROW('Tạo dòng Lịch sử KNL', 'Mỗi KNL một dòng', 'Hồ sơ › Người được đánh giá', "Kỳ, KNL, Mức đạt = phiếu đã duyệt", '7 dòng KNL01–KNL07'),
    msg: MSG('Người được đánh giá', ['Hồ sơ › Người được đánh giá'], ['Phiếu KNL kỳ ', ['Kỳ › Tên'], ' đã được xét duyệt.'], 'Phạm Thu Hà'),
    runAt: '10/07 10:00', runNote: 'Kỳ 6 tháng đầu năm 2026 · 7 dòng' }),
  hoito: AP({ name: 'Áp kết quả hồi tố', pack: 'hoi_to', type: 'Hồi tố', hs: 'Hồi tố · Đỗ Văn Long', last: 'Gần nhất 25/11 14:30', rate: 'Thành công 4/4 lần',
    sub: 'Duyệt hồ sơ hồi tố xong thì tạo việc Hoàn thành, đánh dấu Hồi tố.',
    row: ROW('Tạo dòng Công việc', 'Hoàn thành · Hồi tố = Có', 'Bảng Công việc', "Trạng thái = 'Hoàn thành'\nHồi tố = Có\nHoàn thành lúc = get('Hồ sơ.Ngày kết thúc')", '1 việc hồi tố'),
    msg: MSG('Người gửi', ['Hồ sơ › Người gửi'], ['Việc hồi tố ', ['Tên'], ' đã được ghi nhận.'], 'Đỗ Văn Long'),
    runAt: '25/11 14:30', runNote: '1 việc hồi tố' }),
  tlthumuc: mk({ name: 'Tạo thư mục cho công việc mới', pack: 'tai_lieu', st: 'draft', trig: 'Khi dòng Công việc được thêm', last: 'Chưa xuất bản · thử 04/12 10:15', rate: 'Chạy thử 1 lần',
    sub: 'Tạo thư mục tài liệu theo mã việc khi có việc mới.',
    steps: [ROWEV('Khi dòng được thêm', 'Công việc', 'Công việc', 'Dòng được thêm', 'GV-0147'),
      NODE('Sau đó', 'doc', 'Tạo dòng · Thư mục', 'Tên = Mã · Tên việc', [T('Bảng', 'Thư mục'), C('Giá trị', "Tên = concat(field('Mã'), ' · ', field('Tên'))\nPhụ trách = field('Chủ trì')")], [{ k: 'Thư mục', v: 'GV-0147 · Khảo sát mức độ hài lòng nội bộ' }])],
    runAt: '04/12 10:15', runNote: 'Chạy thử · không ghi thật' }),
  tlkhung: mk({ name: 'Áp khung thư mục', pack: 'tai_lieu', st: 'draft', trig: 'Khi thư mục được tạo', last: 'Chưa xuất bản', rate: 'Chạy thử 1 lần',
    sub: 'Tạo thư mục con theo khung thư mục của loại việc.',
    steps: [ROWEV('Khi dòng được thêm', 'Thư mục', 'Thư mục', 'Dòng được thêm', 'GV-0147 · Khảo sát mức độ hài lòng nội bộ'),
      NODE('Sau đó', 'doc', 'Tạo dòng · Thư mục con', 'Theo khung thư mục của loại việc', [T('Bảng', 'Thư mục'), T('Nguồn', 'Khung thư mục của loại việc')], [{ k: 'Thư mục con', v: 'Dự thảo · Minh chứng · Bản ký' }])],
    runAt: '04/12 10:16', runNote: 'Chạy thử · không ghi thật' }),
  tlchiase: mk({ name: 'Hết hạn chia sẻ', pack: 'tai_lieu', st: 'draft', trig: 'Hằng ngày 00:00', last: 'Chưa xuất bản', rate: 'Chạy thử 1 lần',
    sub: 'Đóng liên kết chia sẻ đã qua ngày hết hạn.',
    steps: [SCHED('00:00 hằng ngày', 'Hằng ngày 00:00', '05/12/2026 00:00'),
      FIND('Chia sẻ quá hạn', 'Ngày hết hạn < hôm nay', "field('Ngày hết hạn') < today()", '0 chia sẻ'),
      NODE('Sau đó', 'edit', 'Sửa dòng · Chia sẻ', 'Trạng thái = Hết hạn', [C('Đặt giá trị', "Trạng thái = 'Hết hạn'")], [{ k: 'Số dòng', v: '0' }])],
    runAt: '04/12 10:17', runNote: 'Chạy thử · 0 chia sẻ' }),
  tlrasoat: mk({ name: 'Nhắc kỳ rà soát', pack: 'tai_lieu', st: 'draft', trig: '08:00 ngày đầu kỳ rà soát', last: 'Chưa xuất bản', rate: 'Chạy thử 1 lần',
    sub: 'Nhắc người phụ trách các ngăn còn trống khi tới kỳ rà soát.',
    steps: [SCHED('08:00 ngày đầu kỳ', 'Ngày đầu mỗi kỳ rà soát, 08:00', '01/01/2027 08:00'),
      FIND('Ngăn chưa cập nhật', 'Thư mục chưa có tài liệu của kỳ', "and(field('Kỳ rà soát') = 'Đang mở', field('Số tài liệu của kỳ') = 0)", '3 ngăn'),
      MSG('Người phụ trách thư mục', ['Thư mục › Phụ trách'], ['Thư mục ', ['Tên'], ' chưa có tài liệu kỳ ', ['Kỳ › Tên'], '.'], 'Vũ Thị Lan')],
    runAt: '04/12 10:18', runNote: 'Chạy thử · 3 ngăn' }),
  aigp: mk({ name: 'Nhắc giấy phép AI sắp hết', pack: 'muc_do_dung_ai', trig: '08:00 ngày 1 hằng tháng', last: 'Gần nhất 01/12 08:00 · gửi 2 người', rate: 'Thành công 12/12 lần',
    sub: 'Đầu tháng nhắc người phụ trách các giấy phép AI còn dưới 30 ngày.',
    steps: [SCHED('08:00 ngày 1 hằng tháng', 'Hằng tháng, ngày 1, 08:00', '01/01/2027 08:00'),
      FIND('Giấy phép AI sắp hết', 'Còn ≤ 30 ngày', "days(field('Hết hạn'), today()) <= 30", 'Có giấy phép sắp hết'),
      MSG('Người phụ trách giấy phép', ['Giấy phép › Phụ trách'], ['Giấy phép ', ['Tên'], ' hết hạn ngày ', ['Hết hạn'], '.'], 'Nguyễn Văn An, Phạm Thu Hà')],
    runAt: '01/12 08:00', runNote: 'Gửi Nguyễn Văn An, Phạm Thu Hà' })
};

Object.assign(FLOWS, EXTRA);
const PACKS = [
  ['nhac_han', 'Nhắc hạn', ['nhac']],
  ['giao_viec', 'Giao việc', ['giao', 'eoffice', 'huy', 'molai', 'dexuat', 'dieuchinh', 'giahan', 'hoanthanh', 'bangiao']],
  ['bao_cao_tuan', 'Báo cáo tuần', ['baocao']],
  ['du_an', 'Dự án', ['duan', 'vct', 'giahanda', 'nghiemthu', 'chup']],
  ['diem_k', 'Điểm K tháng', ['dongk', 'duyetk']],
  ['knl', 'Khung năng lực và đánh giá KNL', ['knl']],
  ['hoi_to', 'Hồi tố', ['hoito']],
  ['tai_lieu', 'Kho tài liệu', ['tlthumuc', 'tlkhung', 'tlchiase', 'tlrasoat']],
  ['muc_do_dung_ai', 'Mức độ dùng AI', ['aigp']]
];
const FLOW_TOTAL = PACKS.reduce((n, p) => n + p[2].length, 0);
const STLBL = { draft: 'Nháp', live: 'Đang chạy', paused: 'Tạm dừng', sysoff: 'Bị hệ thống tắt' };
const STCHIP = { draft: 'chip chip-plain', live: 'chip chip-ok', paused: 'chip chip-warn', sysoff: 'chip chip-err' };
const RS = { 'Hoàn thành': 'chip chip-ok', 'Lỗi': 'chip chip-err', 'Thử lại': 'chip chip-warn', 'Bỏ qua': 'chip chip-plain' };
const mi = (name) => ({ name, why: '', tip: '', off: false, cls: MI });
const lock = (name, why, tip) => ({ name, why, tip, off: true, cls: MI + ' text-[#9aa1ad] cursor-not-allowed opacity-75' });
const MENU = [
  { label: 'Dữ liệu', items: [mi('Tìm dòng'), mi('Tạo, sửa dòng'), mi('Gọi HTTP tới máy chủ đã khai'), lock('Gọi tới địa chỉ khác', 'Chưa khai', 'Chỉ gọi được máy chủ đã khai'), lock('Sửa dòng nguồn ngoài', 'Chỉ đọc', 'Nguồn dữ liệu ngoài chỉ đọc')] },
  { label: 'Thông báo', items: [mi('Gửi thông báo (ứng dụng, eOffice, Zalo)'), mi('Gửi email')] },
  { label: 'Điều khiển', items: [mi('Rẽ nhánh'), mi('Lặp'), mi('Chờ')] },
  { label: 'Hồ sơ', items: [lock('Duyệt hồ sơ', 'Cần người duyệt', 'Luồng tự động không thể duyệt hồ sơ'), lock('Gửi hồ sơ thay người', 'Cần người gửi', 'Luồng tự động không thể gửi hồ sơ thay người')] }
];

function useGvAutomation() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const cur = s.flow || 'nhac';
  const F = FLOWS[cur];
  const selMap = s.selMap || {};
  const sel = selMap[cur] || F.def;
  const panel = s.panel || 'node';
  const tab = s.tab || 'cfg';
  const wst = s.wst || {};
  const flowState = wst[cur] || F.st;
  const runMap = s.runMap || {};
  const runId = runMap[cur] || F.runs[0].id;
  const openSet = s.open || { nhac_han: true, giao_viec: true };
  const pickNode = (k) => () => setState({ selMap: { ...selMap, [cur]: k }, panel: 'node' });
  const nd = {};
  ['trig', 'cond', 'find', 'loop', 'router', 'zalo1', 'zalo2', 'upd', 'duan', 'duanmsg'].forEach((k) => {
    const sm = k === 'zalo1' || k === 'zalo2';
    nd[k] = { cls: card(sm, cur === 'nhac' && k === sel && panel === 'node'), pick: pickNode(k) };
  });
  const simpleNodes = F.special ? [] : F.order.map((k, i) => {
    const n = F.nodes[k];
    return { lab: n.lab, title: n.title, sub: n.sub, d: I[n.ic], icCls: n.trigIc ? IC.trig : n.flowIc ? IC.flow : IC.plain, cls: card(false, k === sel && panel === 'node'), tail: i < F.order.length - 1 ? LINE : '', pick: pickNode(k) };
  });
  const node = F.nodes[sel] || F.nodes[F.def];
  const run = F.runs.find((r) => r.id === runId) || F.runs[0];
  return {
    nav: NAV,
    flow: { name: F.name, sub: F.sub, rate: F.rate, pack: F.pack },
    flowTotal: FLOW_TOTAL,
    packs: PACKS.map(([code, name, ids]) => {
      const open = !!openSet[code] || code === F.pack;
      return { code, name, count: ids.length, open, car: open ? '▾' : '▸', toggle: () => setState({ open: { ...openSet, [code]: !open } }), flows: ids.map((id) => {
        const f = FLOWS[id];
        const st = wst[id] || f.st;
        return { name: f.name, trig: f.trig, last: f.last, rate: f.rate, st: STLBL[st], chip: STCHIP[st], on: id === cur, cls: FL + (id === cur ? FL_ON : FL_OFF), pick: () => setState({ flow: id, panel: 'node', tab: 'cfg', menu: false }) };
      }) };
    }),
    states: ['draft', 'live', 'paused'].map((id) => ({ label: STLBL[id], on: id === flowState, cls: id === flowState ? 'on' : '', pick: () => setState({ wst: { ...wst, [cur]: id } }) })),
    isNhac: !!F.special, isSimple: !F.special,
    nd, simpleNodes,
    edge: { e1: s.menu ? PLUS_ON : PLUS },
    menuOpen: !!s.menu, openMenu: () => setState({ menu: true }), closeMenu: () => setState({ menu: false }),
    menu: MENU,
    isNode: panel === 'node', isHistory: panel === 'history',
    histBtnCls: 'btn' + (panel === 'history' ? ' primary' : ''),
    toggleHistory: () => setState({ panel: panel === 'history' ? 'node' : 'history' }),
    node: { kind: node.kind, title: node.title, fields: node.fields, sample: node.sample },
    tabs: [['cfg', 'Cấu hình'], ['err', 'Xử lý lỗi'], ['test', 'Chạy thử bước']].map(([id, label]) => ({ label, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id }) })),
    tabCfg: tab === 'cfg', tabErr: tab === 'err', tabTest: tab === 'test',
    runs: F.runs.map((r) => ({ at: r.at, note: r.note, st: r.st, chip: RS[r.st], cls: r.id === run.id ? 'on' : '', pick: () => setState({ runMap: { ...runMap, [cur]: r.id } }) })),
    run: { at: run.at, steps: run.steps.map(([n, st]) => ({ n, st, chip: RS[st] })) }
  };
}

export default function GvAutomation() {
  const { nav, flowTotal, flow, states, toggleHistory, isHistory, histBtnCls, packs, isNhac, nd, openMenu, edge, isSimple, simpleNodes, menuOpen, closeMenu, menu, isNode, node, tabs, tabCfg, tabErr, tabTest, runs, run } = useGvAutomation();
  return (
    <Shell nav={nav} who={{ av: "NA", name: "Nguyễn Văn An", sub: "Trưởng phòng · Phòng Tổng hợp" }} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <header className="page-head">
            <div className="flex-1 min-w-0">
              <p className="eyebrow">Phòng Tổng hợp › Tự động hóa · Bộ Giao việc · {flowTotal} luồng</p>
              <h1>{flow.name}</h1>
              <p className="sub"><span className="text-[11.5px] mr-1.5 font-mono text-muted bg-[#f1f2f5] rounded-md py-0 px-1.25 flex-none">{flow.pack}</span>{flow.sub}</p>
            </div>
            <div className="segmented w-67.5" role="radiogroup" aria-label="Trạng thái luồng">
              {(states || []).map((s, i_s) => (
                <button key={i_s} className={s.cls} type="button" role="radio" aria-checked={s.on} onClick={s.pick}>{s.label}</button>
              ))}
            </div>
            <button className="btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 4v16l13-8z" />
              </svg>
              Chạy thử
            </button>
            {" "}
            <button className={histBtnCls} type="button" onClick={toggleHistory} aria-pressed={isHistory}>Lịch sử</button>
            {" "}
            <button className="btn primary" type="button">Xuất bản</button>
          </header>
          <div className="grid grid-cols-[250px_minmax(0,1fr)_340px] gap-3.5 items-start">
            <aside className="flex flex-col gap-1" aria-label="Luồng của Bộ Giao việc">
              <div className="row-between">
                <b className="text-[13px] text-strong">Luồng của Bộ Giao việc</b>
                <span className="chip chip-plain text-[11px]">{flowTotal}</span>
              </div>
              {(packs || []).map((g, i_g) => (
                <Fragment key={i_g}>
                  {" "}
                  <button className={`flex gap-1.5 items-center w-full pt-1.75 pb-0.75 px-1 border-0 bg-transparent ${FONT_INH} text-[#4b5563] cursor-pointer text-left`} type="button" onClick={g.toggle} aria-expanded={g.open}>
                    <span className="w-3 text-[#9aa1ad] text-[10px] flex-none">{g.car}</span>
                    <b className="text-[12.5px] text-strong font-semibold whitespace-nowrap overflow-hidden text-ellipsis min-w-0">{g.name}</b>
                    <span className="font-mono text-[10.5px] text-muted bg-[#f1f2f5] rounded-md py-0 px-1.25 flex-none">{g.code}</span>
                    <small className="text-[11.5px] text-muted ml-auto flex-none">{g.count}</small>
                  </button>
                  {" "}
                  {g.open ? (
                    <>
                      {" "}
                      {(g.flows || []).map((f, i_f) => (
                        <Fragment key={i_f}>
                          {" "}
                          <button className={f.cls} type="button" onClick={f.pick} aria-current={f.on}>
                            <span className="flex gap-1.5 items-center">
                              <b className="flex-1 min-w-0 text-[13.5px] text-strong">{f.name}</b>
                              <span className={`${f.chip} text-[10.5px]`}>{f.st}</span>
                            </span>
                            {" "}
                            <small className={FL_SMALL}>{f.trig}</small>
                            {" "}
                            {f.on ? (
                              <>
                                <small className={FL_SMALL}>{f.last}</small>
                                <small className="text-[11.5px] text-[#0f6b4e] leading-[1.35]">{f.rate}</small>
                              </>
                            ) : null}
                          </button>
                          {" "}
                        </Fragment>
                      ))}
                      {" "}
                    </>
                  ) : null}
                  {" "}
                </Fragment>
              ))}
              <p className="small muted mt-1.5 mb-0 mx-0.5">Đồng bộ nhân sự eOffice là luồng của lõi, do quản trị hệ thống quản lý.</p>
            </aside>
            <div className="relative border border-line rounded-2xl bg-[#fbfbfc] [background-image:radial-gradient(#dfe3ea_1.2px,transparent_1.2px)] [background-size:16px_16px] pt-13 pb-15 px-3.5 flex flex-col items-center min-h-215 overflow-hidden" aria-label="Sơ đồ luồng">
              <div className="absolute left-3.5 right-3.5 top-3 flex gap-1.5 items-center flex-wrap z-[1]"><span className="grow" /> <span className="chip chip-plain text-[11px]">Chạy với quyền: Nguyễn Văn An</span></div>
              {isNhac ? (
                <>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11.5px] text-muted font-medium text-center">Bắt đầu khi</span>
                    {" "}
                    <button className={nd.trig.cls} type="button" onClick={nd.trig.pick}>
                      <span className={IC.trig}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />
                        </svg>
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="font-semibold text-[13px] text-strong leading-[1.3] block">Theo lịch</span>
                        <span className="text-[11.5px] text-muted leading-[1.3]">Mỗi 30 phút (phút 00 và 30) · giờ Việt Nam</span>
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className={LINE} />
                    <button className={edge.e1} type="button" onClick={openMenu} aria-label="Thêm bước">+</button>
                    <span className={LINE} />
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11.5px] text-muted font-medium text-center">Chỉ tiếp tục khi</span>
                    {" "}
                    <button className={nd.cond.cls} type="button" onClick={nd.cond.pick}>
                      <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                      <span className={IC.flow}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 5h18l-7 8v6l-4-2v-4z" />
                        </svg>
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="font-semibold text-[13px] text-strong leading-[1.3] block">Đúng giờ nhắc của đơn vị</span>
                        <span className="text-[11.5px] text-muted leading-[1.3]">Cài đặt gói · Phòng Tổng hợp: 07:00</span>
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-col items-center"><span className={LINE} /><span className={PLUS}>+</span><span className={LINE} /></div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11.5px] text-muted font-medium text-center">Sau đó</span>
                    {" "}
                    <button className={nd.find.cls} type="button" onClick={nd.find.pick}>
                      <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                      <span className={IC.plain}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                        </svg>
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="font-semibold text-[13px] text-strong leading-[1.3] block">Tìm dòng · <span className={PILL_LINK}>Việc cần nhắc</span></span>
                        <span className="text-[11.5px] text-muted leading-[1.3]">Dịch vụ dùng chung · 4 việc ở lần thử</span>
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-col items-center"><span className={LINE} /><span className={PLUS}>+</span><span className={LINE} /></div>
                  <div className="border-[1.5px] border-dashed border-[#c9d3ea] rounded-[18px] bg-[rgb(23_70_162_/_.025)] pt-3 pb-3.5 px-3 flex flex-col items-center">
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[11.5px] text-muted font-medium text-center">Với mỗi mục</span>
                      {" "}
                      <button className={nd.loop.cls} type="button" onClick={nd.loop.pick}>
                        <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                        <span className={IC.flow}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" />
                          </svg>
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="font-semibold text-[13px] text-strong leading-[1.3] block">Lặp qua từng việc</span>
                          <span className="text-[11.5px] text-muted leading-[1.3]">GV-0138, GV-0136, GV-0141, GV-0139</span>
                        </span>
                      </button>
                    </div>
                    <div className="flex flex-col items-center"><span className={LINE} /><span className={PLUS}>+</span><span className={LINE} /></div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[11.5px] text-muted font-medium text-center">Sau đó</span>
                      {" "}
                      <button className={nd.router.cls} type="button" onClick={nd.router.pick}>
                        <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                        <span className={IC.flow}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6M18 3v4M6 21v-4" />
                          </svg>
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="font-semibold text-[13px] text-strong leading-[1.3] block">Rẽ theo Tình trạng thời hạn</span>
                          <span className="text-[11.5px] text-muted leading-[1.3]">1 trong 2 nhánh</span>
                        </span>
                      </button>
                    </div>
                    <span className={LINE_B + ' h-4'} />
                    <div className="relative flex gap-3.5 items-start">
                      <span className="absolute top-0 left-[25%] right-[25%] h-0.5 bg-[#d9dee7]" />
                      <div className="flex flex-col items-center">
                        <span className={LINE_B + ' h-3.5'} />
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[#a12a2a] text-[11.5px] font-medium text-center">Nếu là Quá hạn</span>
                          {" "}
                          <button className={nd.zalo1.cls} type="button" onClick={nd.zalo1.pick}>
                            <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                            <span className={IC.zalo}>
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M4 5h16v11H8l-4 4z" />
                              </svg>
                            </span>
                            <span className="flex-1 min-w-0">
                              <span className="font-semibold text-[13px] text-strong leading-[1.3] block">Gửi thông báo</span>
                              <span className="text-[11.5px] text-muted leading-[1.3]">Ứng dụng + Zalo · “Quá hạn n ngày”</span>
                            </span>
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className={LINE_B + ' h-3.5'} />
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[#8a5300] text-[11.5px] font-medium text-center">Nếu không (Sắp hết thời lượng)</span>
                          {" "}
                          <button className={nd.zalo2.cls} type="button" onClick={nd.zalo2.pick}>
                            <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                            <span className={IC.zalo}>
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M4 5h16v11H8l-4 4z" />
                              </svg>
                            </span>
                            <span className="flex-1 min-w-0">
                              <span className="font-semibold text-[13px] text-strong leading-[1.3] block">Gửi thông báo</span>
                              <span className="text-[11.5px] text-muted leading-[1.3]">Ứng dụng + Zalo · “Còn n ngày”</span>
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                    <span className={LINE_B + ' h-4'} />
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[11.5px] text-muted font-medium text-center">Sau đó</span>
                      {" "}
                      <button className={nd.upd.cls} type="button" onClick={nd.upd.pick}>
                        <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                        <span className={IC.plain}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 20h4L20 8l-4-4L4 16zM14 6l4 4" />
                          </svg>
                        </span>
                        <span className="flex-1 min-w-0"><span className="font-semibold text-[13px] text-strong leading-[1.3] block">Sửa dòng</span><span className="text-[11.5px] text-muted leading-[1.3]">Nhắc gần nhất = hôm nay</span></span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-center"><span className={LINE} /><span className={PLUS}>+</span><span className={LINE} /></div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11.5px] text-muted font-medium text-center">Nếu đơn vị dùng gói Dự án</span>
                    {" "}
                    <button className={nd.duan.cls} type="button" onClick={nd.duan.pick}>
                      <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                      <span className={IC.plain}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                        </svg>
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="font-semibold text-[13px] text-strong leading-[1.3] block">Tìm dòng · <span className={PILL_LINK}>Dự án cần nhắc</span></span>
                        <span className="text-[11.5px] text-muted leading-[1.3]">Dịch vụ của gói Dự án · 1 việc chi tiết ở lần thử</span>
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-col items-center"><span className={LINE} /><span className={PLUS}>+</span><span className={LINE} /></div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11.5px] text-muted font-medium text-center">Sau đó</span>
                    {" "}
                    <button className={nd.duanmsg.cls} type="button" onClick={nd.duanmsg.pick}>
                      <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                      <span className={IC.zalo}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 5h16v11H8l-4 4z" />
                        </svg>
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="font-semibold text-[13px] text-strong leading-[1.3] block">Gửi thông báo</span>
                        <span className="text-[11.5px] text-muted leading-[1.3]">Chủ trì dự án · Ứng dụng + Zalo</span>
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-col items-center"><span className={LINE} /><span className={PLUS}>+</span></div>
                </>
              ) : null}
              {isSimple ? (
                <>
                  {(simpleNodes || []).map((n, i_n) => (
                    <Fragment key={i_n}>
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[11.5px] text-muted font-medium text-center">{n.lab}</span>
                        {" "}
                        <button className={n.cls} type="button" onClick={n.pick}>
                          <span className={n.icCls}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={n.d} />
                            </svg>
                          </span>
                          <span className="flex-1 min-w-0"><span className="font-semibold text-[13px] text-strong leading-[1.3] block">{n.title}</span><span className="text-[11.5px] text-muted leading-[1.3]">{n.sub}</span></span>
                        </button>
                      </div>
                      <div className="flex flex-col items-center"><span className={LINE} /><span className={PLUS}>+</span><span className={n.tail} /></div>
                    </Fragment>
                  ))}
                </>
              ) : null}
              {menuOpen ? (
                <div className="absolute right-3.5 top-30 w-72.5 border border-line-strong rounded-[14px] bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3 flex flex-col gap-1 z-[3]" role="dialog" aria-label="Thêm bước">
                  <div className="row-between">
                    <b className="text-[13px] text-strong">Thêm bước</b>
                    <button className="icon-btn w-6.5 h-6.5" type="button" aria-label="Đóng" onClick={closeMenu}>✕</button>
                  </div>
                  {(menu || []).map((mg, i_mg) => (
                    <Fragment key={i_mg}>
                      <div className="nav-label pt-1.5 pb-0 px-2">{mg.label}</div>
                      {(mg.items || []).map((m, i_m) => (
                        <div key={i_m} className={m.cls} title={m.tip} aria-disabled={m.off}><span>{m.name}</span><small className="ml-auto">{m.why}</small></div>
                      ))}
                    </Fragment>
                  ))}
                </div>
              ) : null}
            </div>
            <aside className="card flex flex-col gap-3" aria-label="Bảng bên">
              {isNode ? (
                <>
                  <div><small>{node.kind}</small><h3 className="mt-0.5 mb-0 mx-0">{node.title}</h3></div>
                  <div className="tabs">
                    {(tabs || []).map((t, i_t) => (
                      <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}</button>
                    ))}
                  </div>
                  {tabCfg ? (
                    <>
                      {(node.fields || []).map((x, i_x) => (
                        <div key={i_x} className="af m-0">
                          <span className="af-label">{x.k}</span>
                          {x.isText ? (
                            <div className="border border-line-strong rounded-[10px] py-1.75 px-2.5 text-[12.5px] leading-[2] bg-white">{x.v}</div>
                          ) : null}
                          {x.isCode ? (
                            <div className="mono text-[11.5px] leading-[1.6] font-mono border border-line-strong rounded-[10px] py-1.75 px-2.5 bg-white">{x.v}</div>
                          ) : null}
                          {x.isPills ? (
                            <div className="border border-line-strong rounded-[10px] py-1.75 px-2.5 text-[12.5px] leading-[2] bg-white">
                              {(x.parts || []).map((p, i_p) => (
                                <span key={i_p} className={p.cls}>{p.t}</span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ))}
                    </>
                  ) : null}
                  {tabErr ? (
                    <>
                      <div className="af m-0">
                        <span className="af-label">Khi bước này lỗi</span>
                        <div className="segmented two" role="radiogroup" aria-label="Khi lỗi">
                          <button type="button" role="radio" aria-checked="false">Dừng luồng</button>
                          <button className="on" type="button" role="radio" aria-checked="true">Thử lại</button>
                        </div>
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Số lần thử lại</span>
                        <input className="input" defaultValue="3 lần, cách nhau 5 phút" aria-label="Số lần thử lại" readOnly />
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Một kênh lỗi</span>
                        <input className="input" defaultValue="Vẫn gửi các kênh còn lại, ghi lỗi theo người nhận × kênh" aria-label="Một kênh lỗi" readOnly />
                      </div>
                      <p className="small muted m-0">Lỗi 5 lần chạy liên tiếp thì hệ thống tắt luồng (Bị hệ thống tắt) và báo người quản lý gói.</p>
                    </>
                  ) : null}
                  {tabTest ? (
                    <>
                      {" "}
                      <button className="btn" type="button">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M7 4v16l13-8z" />
                        </svg>
                        Chạy thử bước này
                      </button>
                      <div className="border border-line rounded-xl p-3">
                        <div className="row-between"><b className="text-[13px]">Lần thử 04/12 10:15</b><span className="chip chip-ok">Thành công</span></div>
                        <dl className="kv plain mt-2 mb-0 mx-0">
                          {(node.sample || []).map((x, i_x) => (
                            <div key={i_x}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                          ))}
                        </dl>
                      </div>
                      <p className="small muted m-0">Chạy thử không gửi thật: tin chỉ ghi vào nhật ký thử.</p>
                    </>
                  ) : null}
                </>
              ) : null}
              {isHistory ? (
                <>
                  <div className="row-between"><h3 className="m-0">Lịch sử chạy</h3><small>{flow.rate}</small></div>
                  <ul className="mlist m-0">
                    {(runs || []).map((r, i_r) => (
                      <li key={i_r}>
                        <button className={`${r.cls} p-2`} type="button" onClick={r.pick}>
                          <span className="ml-body"><b>{r.at}</b><small>{r.note}</small></span>
                          <span className={r.chip}>{r.st}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-t-line pt-3">
                    <h4 className="mt-0 mb-2 mx-0">Từng bước của lần {run.at}</h4>
                    <ul className="bucket-list m-0">
                      {(run.steps || []).map((s, i_s) => (
                        <li key={i_s}><span className="text-[13px]">{s.n}</span><span className={s.chip}>{s.st}</span></li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : null}
            </aside>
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
