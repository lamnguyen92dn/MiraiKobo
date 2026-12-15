import { Fragment } from "react";
import { PageHeader } from "../shared/ui.jsx";
import { useMergeState } from "../shared/dc.js";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  inbox: "M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z",
  dash: "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 4v4h6V4z",
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  report: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.2 13.9 7 22l5-3 5 3-1.2-8.1",
  medal: "M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8 3h8l-2 6h-4zM12 13v4M10 15h4",
  chart: "M4 19h16M7 16v-5M12 16V6M17 16v-8",
  building: "M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 9h5a1 1 0 0 1 1 1v11M3 21h18M8 8h2M8 12h2M8 16h2",
  spark: "M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h7",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  page: "M4 4h16v6H4zM4 14h7v6H4zM15 14h5v6h-5z",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  store: "M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 13h6",
  menu: "M4 4h6v16H4zM13 7h7M13 12h7M13 17h5",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
  alert: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  undo: "M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  users: "M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  chevD: "M6 9l6 6 6-6",
  chevR: "M9 6l6 6-6 6"
};
const ACTIVE = 'menucfg';
const NOW = '09:50';
const TODAY = '04/12/2026';
const ALL = ['ld', 'cv', 'gd', 'qt'];
const RN = { ld: 'Lãnh đạo', cv: 'Chuyên viên', gd: 'Giám đốc', qt: 'Quản trị' };
const RN2 = { ld: ['Lãnh', 'đạo'], cv: ['Chuyên', 'viên'], gd: ['Giám', 'đốc'], qt: ['Quản', 'trị'] };
const BADGES = [['', 'Không hiện', 'Mục không có số đếm'], ['appr', 'Hồ sơ chờ tôi duyệt', 'Dịch vụ của hệ thống'], ['due', 'Việc cần nhắc', 'Dịch vụ của gói Nhắc hạn']];
const ORDERS = [['def', 'Theo nhóm'], ['gtop', 'Đầu nhóm'], ['top', 'Đầu menu']];
const ICONS = ['dash', 'task', 'report', 'folder', 'chart', 'book', 'cal', 'room', 'page', 'link', 'inbox', 'award'];
const X = (label, ic, src, pack, roles, more) => ({ label, ic, src, pack: pack || '', roles, locked: false, hidden: false, badge: '', order: {}, target: '', href: '', sg: '', ...(more || {}) });
const ITEMS = {
  home: X('Trang của tôi', 'home', 'core', '', ALL, { locked: true, target: '/trang-cua-toi', href: '#/Workspace' }),
  myreq: X('Hồ sơ của tôi', 'file', 'core', '', ALL, { target: '/ho-so-cua-toi' }),
  inbox: X('Hồ sơ chờ duyệt', 'inbox', 'core', '', ['ld', 'gd'], { locked: true, badge: 'appr', order: { ld: 'top' }, target: '/ho-so/cho-duyet', href: '#/GvApprovals' }),
  gvdash: X('Tổng quan', 'dash', 'pack', 'Giao việc', ['ld', 'cv', 'gd'], { target: '/giao-viec/tong-quan', href: '#/GvInterface' }),
  tasks: X('Công việc', 'task', 'pack', 'Giao việc', ['ld', 'cv'], { locked: true, badge: 'due', target: '/giao-viec/cong-viec', href: '#/GvData' }),
  weekly: X('Báo cáo tuần', 'report', 'pack', 'Báo cáo tuần', ['ld', 'cv'], { target: '/bao-cao-tuan', href: '#/GvReportK' }),
  projects: X('Dự án', 'folder', 'pack', 'Dự án', ['ld', 'cv', 'gd'], { target: '/du-an', href: '#/GvProjects' }),
  projReq: X('Đề nghị dự án', 'form', 'pack', 'Dự án', ['ld', 'cv'], { target: '/du-an/de-nghi', href: '#/GvProjectFlow' }),
  k: X('Điểm K tháng', 'award', 'pack', 'Điểm K tháng', ['ld', 'cv'], { target: '/diem-k', href: '#/GvReportK' }),
  knl: X('Đánh giá KNL', 'medal', 'pack', 'Khung năng lực', ['ld', 'cv'], { target: '/knl/phieu-danh-gia', href: '#/GvEvaluation' }),
  reports: X('Báo cáo', 'chart', 'pack', 'Báo cáo tổng hợp', ['ld', 'gd'], { target: '/bao-cao', href: '#/GvReports' }),
  unitSum: X('Tổng hợp đơn vị', 'building', 'pack', 'Báo cáo tổng hợp', ['gd'], { order: { gd: 'top' }, target: '/bao-cao/tong-hop-don-vi', href: '#/GvReports' }),
  ai: X('Mức độ dùng AI', 'spark', 'pack', 'Mức độ dùng AI', ['ld', 'gd'], { target: '/muc-do-dung-ai', href: '#/GvAI' }),
  docs: X('Kho tài liệu', 'book', 'pack', 'Kho tài liệu', ['ld', 'cv', 'gd'], { target: '/tai-lieu', href: '#/GvDocuments' }),
  eoffice: X('Văn bản eOffice', 'link', 'link', '', ALL, { target: 'https://eoffice.congtydemo.vn', host: 'eoffice.congtydemo.vn' }),
  leave: X('Nghỉ phép', 'cal', 'pack', 'Nghỉ phép', ALL, { target: '/nghi-phep' }),
  access: X('Quyền truy cập', 'key', 'pack', 'Quyền truy cập', ALL, { target: '/quyen-truy-cap' }),
  roomBook: X('Đặt phòng họp', 'room', 'pack', 'Đặt phòng họp', ALL, { target: '/dat-phong-hop' }),
  tables: X('Bảng dữ liệu', 'table', 'core', '', ['ld', 'qt'], { target: '/don-vi/bang-du-lieu', href: '#/Tables' }),
  forms: X('Biểu mẫu', 'form', 'core', '', ['ld', 'qt'], { target: '/don-vi/bieu-mau', href: '#/FormBuilder' }),
  procs: X('Quy trình', 'trend', 'core', '', ['ld', 'qt'], { target: '/don-vi/quy-trinh', href: '#/GvProcesses' }),
  auto: X('Tự động hóa', 'bolt', 'core', '', ['ld', 'qt'], { target: '/don-vi/tu-dong-hoa', href: '#/GvAutomation' }),
  unitPages: X('Trang của đơn vị', 'grid', 'core', '', ['ld', 'qt'], { target: '/don-vi/trang', href: '#/PageBuilder' }),
  roomDetail: X('Chi tiết phòng họp', 'page', 'page', '', ALL, { target: '/p/phong-tong-hop/chi-tiet-phong-hop' }),
  store: X('Kho tính năng', 'store', 'core', '', ['qt'], { target: '/quan-tri/kho-tinh-nang', href: '#/FeatureStore' }),
  menucfg: X('Cấu hình menu', 'menu', 'core', '', ['qt'], { target: '/quan-tri/menu', href: '#/MenuConfig' }),
  acl: X('Phân quyền', 'shield', 'core', '', ['qt'], { target: '/quan-tri/phan-quyen' }),
  pendTasks: X('Việc chi tiết của tôi', 'list', 'pack', 'Dự án', ['ld', 'cv'], { target: '/du-an/viec-chi-tiet', sg: 'da' }),
  pendProg: X('Tiến độ dự án', 'trend', 'pack', 'Dự án', ['ld', 'gd'], { target: '/du-an/tien-do', sg: 'da' }),
  pgRooms: X('Danh mục phòng họp', 'room', 'page', '', ALL, { target: '/p/phong-tong-hop/danh-muc-phong-hop' }),
  pgDuty: X('Lịch trực lễ tân', 'cal', 'page', '', ALL, { target: '/p/phong-tong-hop/lich-truc-le-tan' }),
  missing: X('Chưa báo cáo tuần', 'alert', 'pack', 'Báo cáo tuần', ['ld'], { target: '/bao-cao-tuan/chua-bao-cao' }),
  retro: X('Hồi tố', 'undo', 'pack', 'Hồi tố', ['ld', 'cv'], { target: '/hoi-to' }),
  hrm: X('HRM', 'link', 'link', '', ALL, { target: 'https://hrm.congtydemo.vn', host: 'hrm.congtydemo.vn' }),
  calw: X('Lịch công tác', 'link', 'link', '', ALL, { target: 'https://lich.congtydemo.vn', host: 'lich.congtydemo.vn' })
};
const TRAY = ['pendTasks', 'pendProg'];
const ADD = { page: ['pgRooms', 'pgDuty'], pack: ['missing', 'retro'], link: ['hrm', 'calw'] };
const ADD_NAME = { page: 'Trang của đơn vị', pack: 'Mục từ gói đã cài', link: 'Liên kết' };
const PACK_HIDE = { th: [], org: [] };
const UNIT = { th: 'Phòng Tổng hợp', org: 'Đơn vị của tôi' };
const clone = (o) => JSON.parse(JSON.stringify(o));
const G = (id, label, items) => ({ id, label, items });
const byId = (gs, id) => gs.find((g) => g.id === id);
const withG = (gs, fn) => { const c = clone(gs); fn(c); return c; };
const SNAP = (groups, props, own) => ({ groups: clone(groups), props: clone(props || {}), own: (own || []).slice() });
const ORG_GROUPS = [
  G('ws', 'Không gian', ['home', 'myreq', 'inbox']),
  G('gv', 'Giao việc', ['gvdash', 'tasks', 'weekly']),
  G('da', 'Dự án', ['projects', 'projReq']),
  G('dg', 'Đánh giá', ['k', 'knl']),
  G('bc', 'Báo cáo', ['reports', 'unitSum', 'ai']),
  G('tl', 'Tài liệu', ['docs', 'eoffice']),
  G('tt', 'Thủ tục', ['leave', 'access', 'roomBook']),
  G('unit', '', ['tables', 'forms', 'procs', 'auto', 'unitPages']),
  G('qt', 'Quản trị', ['store', 'menucfg', 'acl'])
];
const TH_GROUPS = withG(ORG_GROUPS, (g) => { byId(g, 'unit').items.push('roomDetail'); });
const ORG_V7 = withG(ORG_GROUPS, (g) => { byId(g, 'ws').items.push('docs', 'eoffice'); byId(g, 'gv').items.push('k', 'knl'); g.splice(g.findIndex((x) => x.id === 'tl'), 1); g.splice(g.findIndex((x) => x.id === 'dg'), 1); });
const ORG_V6 = withG(ORG_V7, (g) => { byId(g, 'tt').label = 'Ứng dụng'; });
const RENAME = { weekly: { label: 'Báo cáo tuần của phòng' } };
const V = (v, at, by, note, snap, cur) => ({ v, at, by, note, snap, cur: !!cur });
const INIT_L = {
  org: { groups: clone(ORG_GROUPS), props: {}, own: [], tray: TRAY.slice(), log: [], status: 'pub', saved: false, savedAt: '', ver: [
    V(8, '20/11/2026 15:10', 'Trần Minh Quân', 'Thêm nhóm Đánh giá và Tài liệu', SNAP(ORG_GROUPS), true),
    V(7, '06/11/2026 08:45', 'Trần Minh Quân', 'Cài Bộ Giao việc: thêm nhóm Giao việc, Dự án, Báo cáo', SNAP(ORG_V7)),
    V(6, '21/10/2026 14:00', 'Trần Minh Quân', 'Khóa Trang của tôi và Hồ sơ chờ duyệt', SNAP(ORG_V6))
  ] },
  th: { groups: clone(TH_GROUPS), props: { ...clone(RENAME), roomBook: { hidden: true } }, own: ['roomDetail', 'weekly', 'roomBook'], tray: TRAY.slice(), log: [{ k: 'roomBook:hidden', m: 'Ẩn Đặt phòng họp' }], status: 'draft', saved: true, savedAt: '09:40', ver: [
    V(12, '28/11/2026 16:20', 'Nguyễn Văn An', 'Thêm trang Chi tiết phòng họp', SNAP(TH_GROUPS, RENAME, ['roomDetail', 'weekly']), true),
    V(11, '14/11/2026 09:05', 'Nguyễn Văn An', 'Đổi nhãn Báo cáo tuần thành Báo cáo tuần của phòng', SNAP(ORG_GROUPS, RENAME, ['weekly'])),
    V(10, '02/11/2026 10:30', 'Trần Minh Quân', 'Tạo bố cục riêng cho Phòng Tổng hợp', SNAP(ORG_GROUPS))
  ] }
};
const NOPREF = { pinned: [], hidden: [], collapsed: [], order: {}, recentOn: false };
const ME0 = { pinned: ['store'], hidden: ['eoffice'], collapsed: ['dg', 'tl', 'tt', 'unit'], order: {}, recentOn: false };
const PV = {
  ld: { roles: ['ld'], r: 'ld', badges: { appr: 9, due: 6 }, deny: [], prefs: NOPREF, ini: 'LĐ' },
  cv: { roles: ['cv'], r: 'cv', badges: { due: 4 }, deny: [], prefs: NOPREF, ini: 'CV' },
  gd: { roles: ['gd'], r: 'gd', badges: { appr: 2 }, deny: [], prefs: NOPREF, ini: 'GĐ' }
};
const PEOPLE = [
  { id: 'an', name: 'Nguyễn Văn An', sub: 'Lãnh đạo · Trưởng phòng', ini: 'NA', roles: ['ld'], r: 'ld', badges: { appr: 9, due: 6 }, deny: [], prefs: NOPREF },
  { id: 'ha', name: 'Phạm Thu Hà', sub: 'Chuyên viên', ini: 'PH', roles: ['cv'], r: 'cv', badges: { due: 4 }, deny: [], prefs: { ...NOPREF, pinned: ['weekly'], hidden: ['eoffice'] } },
  { id: 'tam', name: 'Lê Minh Tâm', sub: 'Chuyên viên', ini: 'LT', roles: ['cv'], r: 'cv', badges: { due: 2 }, deny: ['docs'], prefs: NOPREF }
];
const ADMIN = { roles: ['cv', 'qt'], r: 'cv', badges: { due: 2 }, deny: [] };
const RECENT = [['menucfg', 'Đang mở'], ['store', '10:15'], ['tasks', '09:52'], ['leave', 'Hôm qua'], ['acl', 'Hôm qua']];
// Lớp Tailwind dùng chung của màn.
const POP = 'absolute z-40 top-[calc(100%_+_6px)] bg-white border border-line rounded-xl [box-shadow:0_10px_15px_-3px_rgb(0_0_0_/_.1),0_4px_6px_-4px_rgb(0_0_0_/_.1)] p-1 flex flex-col gap-px';
const POP_L = POP + ' left-0';
const POP_R = POP + ' left-auto right-0';
const POP_H = 'text-xs font-semibold text-muted pt-2 pb-1 px-2.5';
const POP_F = 'border-t border-t-line mt-1 pt-1 pb-0 px-2.5';
const OPT_B = 'block font-medium text-sm';
const OPT_SMALL = 'text-xs leading-[1.35]';
// Hộp Thêm mục nằm trong đầu thẻ, nơi chữ nhỏ là 12.5px.
const OPT_SMALL_CH = 'text-xs leading-[1.35]';
const MC_F = 'flex flex-col gap-1.5 min-w-0';
const H3 = 'm-0 text-base';
const CARD = 'bg-white border border-line rounded-2xl [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0';
const LB = 'flex items-center gap-1.5 min-w-0 whitespace-nowrap';
const LB_T = 'overflow-hidden text-ellipsis font-medium';
const NB = 'flex-none text-xs font-semibold leading-[17px] py-0 px-1.5 rounded-full';
const NB_NEW = NB + ' bg-[rgba(23,70,162,.08)] text-primary';
const MCOLS = 'grid grid-cols-[12px_16px_minmax(0,1fr)_40px_56px_64px] gap-2.5';
const SRC_BASE = 'justify-self-start max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-xs font-medium leading-[20px] py-0 px-1.75 rounded-full tracking-[-.005em]';
const SRC = { core: SRC_BASE + ' bg-line text-[#3d434d]', pack: SRC_BASE + ' bg-[rgba(23,70,162,.08)] text-primary', page: SRC_BASE + ' bg-success-bg text-success', link: SRC_BASE + ' bg-[#f3effc] text-[#6a3fb5]' };
const opt = (on, dim) => 'flex gap-2.5 items-center w-full min-h-9 py-1.75 px-2.5 border-0 rounded-md [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-sm text-left '
  + (on ? 'bg-primary-50 text-primary cursor-pointer' : dim ? 'bg-transparent text-muted cursor-not-allowed' : 'bg-transparent hover:bg-hover text-fg cursor-pointer');
const row = (on, own) => 'relative grid grid-cols-[12px_16px_minmax(0,1fr)_128px_132px_40px] gap-1.5 items-center h-8 ml-2.5 py-0 pr-2 pl-1.5 rounded-lg cursor-pointer text-sm text-fg '
  + (on ? 'bg-[#eef3fc] [box-shadow:inset_0_0_0_1px_#c9d6f1]' : 'hover:bg-[#f6f7f9]')
  + (own ? " before:content-[''] before:absolute before:-left-1.75 before:top-2 before:bottom-2 before:w-0.75 before:rounded-xs before:bg-primary" : '');
const rb = (on) => 'w-5 h-5 p-0 border rounded-md grid place-items-center cursor-pointer '
  + (on ? 'border-transparent bg-[rgba(23,70,162,.1)] text-primary' : 'border-dashed border-[#d5dae2] hover:border-[#9fb0d6] bg-transparent text-transparent');
const mv = (dim) => 'w-4.5 h-5 p-0 border-0 rounded-md bg-transparent grid place-items-center ' + (dim ? 'text-[#c3c8d0] cursor-default' : 'text-primary cursor-pointer hover:bg-[#dce5f7]');
const pmv = (dim) => 'w-9 h-9 flex-none p-0 border border-line-strong rounded-lg bg-white grid place-items-center ' + (dim ? 'text-[#c8cdd5] cursor-default' : 'text-subtle cursor-pointer hover:border-[#c4ccd8]');
const ib = (on) => 'h-8 p-0 border rounded-lg grid place-items-center cursor-pointer ' + (on ? 'border-primary bg-[#eef3fc] text-primary' : 'border-line-strong bg-white text-subtle hover:border-[#c4ccd8]');
// pv: nút trong khung Xem trước nhỏ chữ hơn
const seg = (on, pv) => 'h-6.5 py-0 px-0.5 border-0 rounded-md [font-family:inherit] [font-style:inherit] leading-[inherit] font-medium cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis '
  + (pv ? 'text-xs tracking-[-.01em] ' : 'text-xs ')
  + (on ? 'bg-white text-strong [box-shadow:0_0_0_1px_rgb(0_0_0_/_.04),0_1px_2px_rgb(0_0_0_/_.08)]' : 'bg-transparent text-[#5b6270] hover:text-strong');
const pin = (on) => 'justify-self-center w-7 h-7 p-0 border-0 rounded-lg bg-transparent grid place-items-center cursor-pointer hover:bg-sunken ' + (on ? 'text-primary' : 'text-faint hover:text-subtle');
const SEG = 'grid grid-cols-[repeat(3,1fr)] gap-0.5 p-0.5 bg-sunken rounded-md';
const VER = 'flex gap-2.5 items-start py-2 px-2.5 text-sm';
const UL_LI = 'flex items-center gap-2.5 min-h-9.5 border-t border-t-[#f0f1f4] first:border-t-0 text-sm';
const UL = 'list-none mt-2 mb-0 mx-0 p-0 flex flex-col';
const noop = () => {};
const val = (e) => (e && e.target && typeof e.target.value === 'string') ? e.target.value : '';
const effOf = (Lx, sc, id) => {
  const b = { ...ITEMS[id], ...((Lx.org.props || {})[id] || {}) };
  const r = sc === 'th' && Lx.th.own.includes(id) ? { ...b, ...(Lx.th.props[id] || {}) } : b;
  if (!r.label) return { ...r, label: ITEMS[id].label, emptyLabel: true };
  return r;
};
const rankBy = (ord, ids) => ids.map((id, i) => [id, ord.indexOf(id) >= 0 ? ord.indexOf(id) : 1000 + i]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
const buildMenu = (Lx, sc, lay, vw, o) => {
  const pf = vw.prefs || NOPREF;
  const ph = PACK_HIDE[sc] || [];
  const why = [], tops = [], pins = [], groups = [];
  lay.groups.forEach((g) => {
    let ids = g.items.concat(lay.tray.filter((id) => ITEMS[id].sg === g.id));
    if (pf.order[g.id]) ids = rankBy(pf.order[g.id], ids);
    const head = [], rest = [];
    ids.forEach((id) => {
      const p = effOf(Lx, sc, id);
      if (!p.roles.some((r) => vw.roles.includes(r))) return;
      if (p.pack && ph.includes(p.pack)) { why.push({ t: p.label, w: 'gói đang Ẩn với đơn vị' }); return; }
      if (vw.deny.includes(id)) { why.push({ t: p.label, w: 'không có quyền mở trang' }); return; }
      if (p.hidden) { why.push({ t: p.label, w: 'đã ẩn trong bố cục' }); return; }
      const uh = pf.hidden.includes(id) && !p.locked;
      if (uh && !o.keepHidden) { why.push({ t: p.label, w: 'người dùng tự ẩn' }); return; }
      const n = p.badge ? (vw.badges[p.badge] || 0) : 0;
      const it = { id, p, text: p.label, d: I[p.ic], badge: String(n), hasBadge: n > 0, isNew: lay.tray.includes(id), uh };
      const ro = (p.order || {})[vw.r] || 'def';
      if (!o.noPin && pf.pinned.includes(id)) pins.push(it);
      else if (!o.flat && ro === 'top') tops.push(it);
      else if (!o.flat && ro === 'gtop') head.push(it);
      else rest.push(it);
    });
    const items = head.concat(rest);
    if (items.length) groups.push({ gid: g.id, label: g.id === 'unit' ? o.unit : g.label, items, collapsed: pf.collapsed.includes(g.id) });
  });
  pins.sort((a, b) => pf.pinned.indexOf(a.id) - pf.pinned.indexOf(b.id));
  return { tops, pins, groups, why };
};

function useMenuConfig() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const tab = s.tab || 'layout';
  const scope = s.scope || 'th';
  const L = s.L || INIT_L;
  const lay = L[scope];
  const pop = s.pop || null;
  const tcol = s.tcol || { th: ['da', 'dg', 'qt'], org: ['da', 'dg', 'qt'] };
  const pubOrg = s.pubOrg || INIT_L.org;
  const me = s.me || ME0;
  const set = (p) => setState(p);
  const togglePop = (k) => () => set({ pop: pop === k ? null : k });
  const findG = (t, id) => t.groups.find((g) => g.items.includes(id));
  const glabel = (g) => g.id === 'unit' ? UNIT[scope] : g.label;
  const eff = (id) => effOf(L, scope, id);
  let selId = (s.sel || {})[scope] || 'inbox';
  if (!findG(lay, selId)) { const fg = lay.groups.find((g) => g.items.length); selId = fg ? fg.items[0] : 'home'; }
  const selPatch = (id) => ({ sel: { ...(s.sel || {}), [scope]: id } });
  const select = (id) => set({ ...selPatch(id), pop: null });
  const commit = (fn, key, msg, id, extra) => {
    const L2 = clone(L); const t = L2[scope];
    if (fn(t, L2) === false) return;
    if (scope === 'th' && id && !t.own.includes(id)) t.own.push(id);
    if (key) { const i = t.log.findIndex((x) => x.k === key); if (i >= 0) t.log[i].m = msg; else t.log.push({ k: key, m: msg }); }
    t.status = 'draft'; t.saved = false;
    set({ L: L2, pop: null, ...(extra || {}) });
  };
  const setProp = (id, patch, key, msg) => commit((t) => { t.props[id] = { ...(t.props[id] || {}), ...patch }; }, id + ':' + key, msg, id);
  const moveBy = (id, dir) => {
    const g = findG(lay, id); const i = g.items.indexOf(id); const j = i + dir;
    if (j < 0 || j >= g.items.length) return;
    commit((t) => { const a = findG(t, id).items; const x = a[i]; a[i] = a[j]; a[j] = x; }, id + ':pos', 'Đổi vị trí ' + eff(id).label, id);
  };
  const moveTo = (id, gid) => {
    const g = findG(lay, id); const to = lay.groups.find((x) => x.id === gid);
    if (g.id === gid) { set({ pop: null }); return; }
    commit((t) => { const a = findG(t, id); a.items = a.items.filter((x) => x !== id); byId(t.groups, gid).items.push(id); }, id + ':pos', 'Chuyển ' + eff(id).label + ' sang nhóm ' + glabel(to), id, { tcol: { ...tcol, [scope]: (tcol[scope] || []).filter((x) => x !== gid) } });
  };
  const place = (id, gid) => {
    const to = lay.groups.find((x) => x.id === gid);
    commit((t) => { t.tray = t.tray.filter((x) => x !== id); byId(t.groups, gid).items.push(id); }, id + ':pos', 'Đặt ' + ITEMS[id].label + ' vào nhóm ' + glabel(to), id, { ...selPatch(id), tcol: { ...tcol, [scope]: (tcol[scope] || []).filter((x) => x !== gid) } });
  };
  const addItem = (id) => {
    const g = findG(lay, selId) || lay.groups[0]; const i = g.items.indexOf(selId);
    commit((t) => { const tg = byId(t.groups, g.id); tg.items.splice(i >= 0 ? i + 1 : tg.items.length, 0, id); }, id + ':add', 'Thêm ' + ITEMS[id].label + ' vào nhóm ' + glabel(g), id, selPatch(id));
  };
  const addGroup = () => {
    const n = lay.groups.filter((g) => g.id.indexOf('new') === 0).length + 1;
    const id = 'new' + n; const label = n > 1 ? 'Nhóm mới ' + n : 'Nhóm mới';
    commit((t) => { t.groups.splice(t.groups.length - 1, 0, { id, label, items: [] }); }, 'grp:' + id, 'Thêm nhóm ' + label, null);
  };
  const removeItem = (id) => commit((t) => { const a = findG(t, id); a.items = a.items.filter((x) => x !== id); t.own = t.own.filter((x) => x !== id); delete t.props[id]; }, id + ':add', 'Gỡ ' + eff(id).label + ' khỏi menu', null);
  const revert = (id) => commit((t, L2) => {
    delete t.props[id]; t.own = t.own.filter((x) => x !== id);
    const og = L2.org.groups.find((g) => g.items.includes(id)); const cur = findG(t, id);
    if (og && cur) { const idx = og.items.indexOf(id); const tg = byId(t.groups, og.id); if (tg && (cur.id !== og.id || cur.items.indexOf(id) !== idx)) { cur.items = cur.items.filter((x) => x !== id); tg.items.splice(Math.min(idx, tg.items.length), 0, id); } }
  }, id + ':revert', 'Dùng lại cấu hình Toàn tổ chức cho ' + ITEMS[id].label, null);
  const saveDraft = () => { const L2 = clone(L); L2[scope].saved = true; L2[scope].savedAt = NOW; set({ L: L2, pop: null }); };
  const publish = () => {
    const L2 = clone(L); const t = L2[scope];
    const msgs = t.log.map((x) => x.m);
    const note = !msgs.length ? 'Xuất bản lại bố cục' : msgs.length <= 2 ? msgs.join('; ') : msgs.slice(0, 2).join('; ') + ' và ' + (msgs.length - 2) + ' thay đổi khác';
    const v = Math.max(...t.ver.map((x) => x.v)) + 1;
    t.ver.forEach((x) => { x.cur = false; });
    t.ver.unshift(V(v, TODAY + ' ' + NOW, 'Trần Minh Quân', note, SNAP(t.groups, t.props, t.own), true));
    t.log = []; t.status = 'pub'; t.saved = false;
    const extra = scope === 'org' ? { pubOrg: { groups: clone(t.groups), props: clone(t.props), own: [], tray: t.tray.slice() } } : {};
    set({ L: L2, dlg: null, pop: null, ...extra });
  };
  const restoreV = (ver) => commit((t) => {
    t.groups = clone(ver.snap.groups); t.props = clone(ver.snap.props); t.own = ver.snap.own.slice();
    t.tray = TRAY.filter((id) => !t.groups.some((g) => g.items.includes(id)));
  }, 'restore', 'Khôi phục bản v' + ver.v, null);
  
  const packOff = (p) => !!p.pack && (PACK_HIDE[scope] || []).includes(p.pack);
  const srcText = (p) => p.src === 'core' ? 'Lõi' : p.src === 'pack' ? 'Gói ' + p.pack : p.src === 'page' ? 'Trang đơn vị' : 'Liên kết';
  const nItems = lay.groups.reduce((a, g) => a + g.items.length, 0);
  const curV = lay.ver.find((x) => x.cur) || lay.ver[0];
  const ownN = L.th.own.length;
  
  const treeGroups = lay.groups.map((g) => {
    const col = (tcol[scope] || []).includes(g.id);
    return {
      label: glabel(g), n: g.items.length + ' mục', open: !col, chev: col ? I.chevR : I.chevD, aria: (col ? 'Mở nhóm ' : 'Thu gọn nhóm ') + glabel(g),
      hasHint: scope === 'org' && g.id === 'unit', hint: 'hiện bằng tên đơn vị',
      toggle: () => set({ tcol: { ...tcol, [scope]: col ? tcol[scope].filter((x) => x !== g.id) : (tcol[scope] || []).concat([g.id]) } }),
      empty: !col && !g.items.length,
      rows: col ? [] : g.items.map((id, i) => {
        const p = eff(id); const on = id === selId; const own = scope === 'th' && L.th.own.includes(id); const po = packOff(p);
        return {
          text: p.label, d: I[p.ic], pick: () => select(id),
          cls: row(on, own), icCls: po ? 'text-[#a7adb7]' : 'text-muted',
          lbCls: LB_T + (po ? ' text-[#a7adb7]' : p.hidden ? ' text-muted' : '') + (p.hidden ? ' line-through' : ''),
          tip: own ? 'Đặt riêng cho Phòng Tổng hợp' : '',
          renamed: p.label !== ITEMS[id].label, renTip: 'Đã đổi tên · tên gốc: ' + ITEMS[id].label,
          packOff: po, packTip: 'Gói ' + p.pack + ' đang Ẩn với Phòng Tổng hợp',
          srcText: srcText(p), srcCls: SRC[p.src],
          roles: ALL.map((r) => {
            const has = p.roles.includes(r);
            return { on: has, cls: rb(has), tip: RN[r] + (has ? ' thấy mục này' : ' không thấy mục này'),
              toggle: () => setProp(id, { roles: has ? p.roles.filter((x) => x !== r) : ALL.filter((x) => x === r || p.roles.includes(x)) }, 'roles', 'Đổi vai trò thấy ' + p.label) };
          }),
          showSt: !on, hidden: !!p.hidden, locked: !!p.locked, isSel: on,
          up: () => moveBy(id, -1), down: () => moveBy(id, 1),
          upCls: mv(i === 0), downCls: mv(i === g.items.length - 1)
        };
      })
    };
  });
  
  const sp = eff(selId); const sg = findG(lay, selId) || lay.groups[0]; const si = sg.items.indexOf(selId);
  const spOwn = scope === 'th' && L.th.own.includes(selId);
  const inOrg = L.org.groups.some((g) => g.items.includes(selId));
  const canRevert = spOwn && inOrg;
  const canRemove = (sp.src === 'page' || sp.src === 'link') && (scope === 'org' || spOwn);
  const targetSub = sp.src === 'link' ? 'Máy chủ đã khai · mở ở thẻ mới' : sp.src === 'page' ? 'Trang của Phòng Tổng hợp, đã bật Hiện trong menu' : sp.src === 'pack' ? 'Trang của gói ' + sp.pack : 'Trang hệ thống';
  const curBadge = BADGES.find((b) => b[0] === (sp.badge || '')) || BADGES[0];
  const pp = {
    text: sp.label, d: I[sp.ic], srcText: srcText(sp), srcCls: SRC[sp.src],
    inh: scope === 'org' ? 'Bố cục gốc · đơn vị con kế thừa' : spOwn ? 'Đặt riêng cho Phòng Tổng hợp' : 'Kế thừa từ Toàn tổ chức',
    inhCls: spOwn ? 'chip chip-info' : 'chip chip-plain',
    packOff: packOff(sp), packMsg: 'Gói ' + sp.pack + ' đang Ẩn với Phòng Tổng hợp nên mục này không hiện với ai trong đơn vị.',
    label: sp.emptyLabel ? '' : sp.label, inCls: 'input h-9 rounded-lg' + (sp.emptyLabel ? ' invalid' : ''), emptyLabel: !!sp.emptyLabel,
    setLabel: (e) => { const v = val(e); setProp(selId, { label: v }, 'label', v && v !== ITEMS[selId].label ? 'Đổi nhãn ' + ITEMS[selId].label + ' thành ' + v : 'Dùng nhãn gốc ' + ITEMS[selId].label); },
    renamed: !sp.emptyLabel && sp.label !== ITEMS[selId].label, orig: ITEMS[selId].label,
    resetLabel: () => setProp(selId, { label: ITEMS[selId].label }, 'label', 'Dùng nhãn gốc ' + ITEMS[selId].label),
    icons: ICONS.map((k) => ({ d: I[k], on: sp.ic === k, cls: ib(sp.ic === k), pick: () => setProp(selId, { ic: k }, 'ic', 'Đổi biểu tượng ' + sp.label) })),
    target: sp.target, targetSub,
    group: glabel(sg), grpOpen: pop === 'grp', toggleGrp: togglePop('grp'),
    groups: lay.groups.map((g) => ({ label: glabel(g), cls: opt(g.id === sg.id), pick: () => moveTo(selId, g.id) })),
    up: () => moveBy(selId, -1), down: () => moveBy(selId, 1),
    upCls: pmv(si <= 0), downCls: pmv(si === sg.items.length - 1),
    posText: 'Vị trí ' + (si + 1) + ' trên ' + sg.items.length + ' trong nhóm',
    roles: ALL.map((r) => { const has = sp.roles.includes(r); return { label: RN[r], on: has, toggle: () => setProp(selId, { roles: has ? sp.roles.filter((x) => x !== r) : ALL.filter((x) => x === r || sp.roles.includes(x)) }, 'roles', 'Đổi vai trò thấy ' + sp.label) }; }),
    noRole: !sp.roles.length,
    orders: ['ld', 'cv', 'gd'].filter((r) => sp.roles.includes(r)).map((r) => {
      const cur = (sp.order || {})[r] || 'def';
      return { label: RN[r], opts: ORDERS.map(([k, t]) => ({ label: t, on: k === cur, cls: seg(k === cur), pick: () => setProp(selId, { order: { ...(sp.order || {}), [r]: k } }, 'order', 'Đổi thứ tự riêng của ' + sp.label) })) };
    }),
    noOrder: !['ld', 'cv', 'gd'].some((r) => sp.roles.includes(r)),
    badge: curBadge[1], badgeCls: curBadge[0] ? 'sel-val' : 'sel-ph', badgeOpen: pop === 'badge', toggleBadge: togglePop('badge'),
    badges: BADGES.map(([k, t, sub]) => ({ label: t, sub, cls: opt(k === (sp.badge || '')), pick: () => setProp(selId, { badge: k }, 'badge', 'Đổi huy hiệu của ' + sp.label) })),
    hidden: !!sp.hidden, toggleHidden: () => setProp(selId, { hidden: !sp.hidden }, 'hidden', (sp.hidden ? 'Hiện lại ' : 'Ẩn ') + sp.label),
    hideSub: scope === 'th' ? 'Không ai trong Phòng Tổng hợp thấy mục này' : 'Ẩn ở mọi đơn vị, trừ đơn vị đặt riêng',
    locked: !!sp.locked, toggleLocked: () => setProp(selId, { locked: !sp.locked }, 'locked', (sp.locked ? 'Bỏ khóa ' : 'Khóa ') + sp.label),
    hasActions: canRevert || canRemove, canRevert, revert: () => revert(selId), canRemove, remove: () => removeItem(selId)
  };
  
  const addKind = pop && pop.indexOf('add-') === 0 ? pop.slice(4) : '';
  const inLayout = (id) => lay.groups.some((g) => g.items.includes(id)) || lay.tray.includes(id);
  const addSub = (id) => { const p = ITEMS[id]; return p.src === 'page' ? 'Phòng Tổng hợp · ' + p.target : p.src === 'link' ? p.host : 'Gói ' + p.pack; };
  const addItems = addKind ? ADD[addKind].filter((id) => !inLayout(id)).map((id) => ({ text: ITEMS[id].label, sub: addSub(id), d: I[ITEMS[id].ic], pick: () => addItem(id) })) : [];
  const addKinds = [
    { k: 'page', name: ADD_NAME.page, sub: scope === 'th' ? 'Trang của Phòng Tổng hợp đã bật Hiện trong menu' : 'Chỉ thêm khi sửa bố cục của một đơn vị', d: I.page, dim: scope !== 'th' },
    { k: 'pack', name: ADD_NAME.pack, sub: 'Trang của gói chưa có trên menu', d: I.box, dim: false },
    { k: 'link', name: ADD_NAME.link, sub: 'Chỉ tới máy chủ đã khai trong Kết nối', d: I.link, dim: false }
  ].map((o) => ({ ...o, cls: opt(false, o.dim), bCls: OPT_B + (o.dim ? ' text-muted' : ''), pick: o.dim ? noop : () => set({ pop: 'add-' + o.k }) }));
  
  const tray = lay.tray.map((id) => {
    const p = eff(id); const k = 'tray:' + id;
    return {
      text: p.label, d: I[p.ic], meta: 'Gói ' + p.pack + ' · ' + p.roles.map((r) => RN[r]).join(', '),
      open: pop === k, toggle: togglePop(k),
      groups: lay.groups.map((g) => ({ label: glabel(g), sugg: g.id === p.sg, cls: opt(g.id === p.sg), pick: () => place(id, g.id) }))
    };
  });
  
  const person = PEOPLE.find((p) => p.id === s.person) || null;
  const pvRole = s.pv || 'ld';
  const vw = person || PV[pvRole];
  const pm = buildMenu(L, scope, lay, vw, { unit: scope === 'th' ? 'Phòng Tổng hợp' : 'Đơn vị của tôi' });
  const pvItem = (it) => ({ text: it.text, d: it.d, badge: it.badge, hasBadge: it.hasBadge, isNew: it.isNew });
  const pvGroups = [];
  if (pm.tops.length) pvGroups.push({ hasLabel: false, label: '', items: pm.tops.map(pvItem) });
  if (pm.pins.length) pvGroups.push({ hasLabel: true, label: 'Đã ghim', items: pm.pins.map(pvItem) });
  pm.groups.forEach((g) => pvGroups.push({ hasLabel: true, label: g.label, items: g.items.map(pvItem) }));
  const why = pm.why.filter((w, i, a) => a.findIndex((x) => x.t === w.t) === i);
  
  const LR = { org: pubOrg, th: L.th };
  const setMe = (p) => set({ me: { ...me, ...p }, restored: false });
  const togCol = (gid) => setMe({ collapsed: me.collapsed.includes(gid) ? me.collapsed.filter((x) => x !== gid) : me.collapsed.concat([gid]) });
  const togPin = (id) => setMe({ pinned: me.pinned.includes(id) ? me.pinned.filter((x) => x !== id) : me.pinned.concat([id]) });
  const adminVw = { ...ADMIN, prefs: me };
  const mineMenu = buildMenu(LR, 'org', pubOrg, adminVw, { unit: 'Phòng CNTT' });
  const mineList = buildMenu(LR, 'org', pubOrg, adminVw, { unit: 'Phòng CNTT', keepHidden: true, noPin: true, flat: true });
  const toNav = (it) => ({ text: it.text, d: it.d, href: ITEMS[it.id].href || '#', cls: 'nav-item' + (it.id === ACTIVE ? ' active' : ''), badge: it.badge, hasBadge: it.hasBadge, isNew: it.isNew });
  const nav = [];
  if (mineMenu.pins.length) nav.push({ label: 'Đã ghim', items: mineMenu.pins.map(toNav), collapsed: false, toggle: noop, tip: '' });
  if (me.recentOn) nav.push({ label: 'Gần đây', collapsed: false, toggle: noop, tip: '', items: RECENT.filter(([id]) => id !== ACTIVE).slice(0, 3).map(([id]) => { const p = effOf(LR, 'org', id); return toNav({ id, text: p.label, d: I[p.ic], badge: '', hasBadge: false, isNew: false }); }) });
  mineMenu.groups.forEach((g) => nav.push({ label: g.label, items: g.collapsed ? [] : g.items.map(toNav), collapsed: g.collapsed, toggle: () => togCol(g.gid), tip: g.collapsed ? 'Mở nhóm' : 'Thu gọn nhóm' }));
  const mineGroups = mineList.groups.map((g) => ({
    label: g.label, n: g.items.length + ' mục', collapsed: g.collapsed, toggle: () => togCol(g.gid),
    items: g.items.map((it, i, arr) => {
      const pinned = me.pinned.includes(it.id); const lk = !!it.p.locked;
      const swap = (dir) => { const j = i + dir; if (j < 0 || j >= arr.length) return; const ids = arr.map((x) => x.id); const x = ids[i]; ids[i] = ids[j]; ids[j] = x; setMe({ order: { ...me.order, [g.gid]: ids } }); };
      return {
        text: it.text, d: it.d, isNew: it.isNew, icCls: it.uh ? 'text-faint' : 'text-muted', lbCls: LB_T + (it.uh ? ' text-muted' : ''),
        pinned, pinCls: pin(pinned), pinTip: pinned ? 'Bỏ ghim' : 'Ghim lên đầu menu', pin: () => togPin(it.id),
        up: () => swap(-1), down: () => swap(1), upCls: mv(i === 0), downCls: mv(i === arr.length - 1),
        free: !lk, locked: lk, shown: !it.uh, aria: 'Hiện ' + it.text + ' trên menu',
        toggle: () => setMe({ hidden: it.uh ? me.hidden.filter((x) => x !== it.id) : me.hidden.concat([it.id]) })
      };
    })
  }));
  const visible = (id) => mineList.groups.some((g) => g.items.some((x) => x.id === id && !x.uh));
  const pins = me.pinned.filter(visible).map((id) => { const p = effOf(LR, 'org', id); return { text: p.label, d: I[p.ic], unpin: () => togPin(id) }; });
  
  return {
    nav,
    tabs: [['layout', 'Bố cục menu'], ['mine', 'Menu của tôi']].map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => set({ tab: id, pop: null }) })),
    isLayout: tab === 'layout', isMine: tab === 'mine',
    scopeOpen: pop === 'scope', toggleScope: togglePop('scope'),
    scopeName: scope === 'th' ? 'Phòng Tổng hợp' : 'Toàn tổ chức',
    scopeSub: scope === 'th' ? 'Kế thừa từ Toàn tổ chức · đặt riêng ' + ownN + ' mục' : 'Bố cục gốc · Công ty Demo, 1.240 người',
    scopeIcon: scope === 'th' ? I.users : I.building,
    scopes: [
      { id: 'org', name: 'Toàn tổ chức', sub: 'Bố cục gốc · các đơn vị kế thừa', d: I.building, pad: 10 },
      { id: 'th', name: 'Phòng Tổng hợp', sub: 'Kế thừa từ Toàn tổ chức · đặt riêng ' + ownN + ' mục', d: I.users, pad: 26 }
    ].map((o) => ({ ...o, on: o.id === scope, cls: opt(o.id === scope), pick: () => set({ scope: o.id, pop: null }) })),
    stChip: lay.status === 'pub' ? 'chip chip-ok' : 'chip chip-warn',
    stLabel: lay.status === 'pub' ? 'Đã xuất bản' : 'Nháp',
    stDetail: lay.status === 'pub' ? 'v' + curV.v + ' · ' + curV.at : lay.log.length + ' thay đổi chưa xuất bản' + (lay.saved ? ' · đã lưu lúc ' + lay.savedAt : ' · chưa lưu'),
    histOpen: pop === 'hist', toggleHist: togglePop('hist'),
    versions: lay.ver.map((v, i) => ({ cls: VER + (i ? ' border-t border-t-[#f0f1f4]' : ''), v: 'v' + v.v, at: v.at, by: v.by, note: v.note, cur: v.cur, notCur: !v.cur, restore: () => restoreV(v) })),
    canSave: lay.status === 'draft' && !lay.saved, noSave: !(lay.status === 'draft' && !lay.saved), saveDraft,
    canPublish: lay.status === 'draft', noPublish: lay.status !== 'draft', askPublish: () => set({ dlg: 'pub', pop: null }),
    treeCount: lay.groups.length + ' nhóm · ' + nItems + ' mục',
    addGroup, addOpen: pop === 'add' || !!addKind, toggleAdd: () => set({ pop: pop === 'add' || addKind ? null : 'add' }),
    addHead: addKind ? ADD_NAME[addKind] : 'Thêm vào nhóm ' + glabel(sg),
    addMenu: !addKind, addList: !!addKind, addKinds, addItems, addEmpty: !!addKind && !addItems.length, addBack: () => set({ pop: 'add' }),
    hasTray: tray.length > 0, tray, trayCount: tray.length + ' chờ xếp chỗ',
    traySub: 'Gói Dự án vừa cập nhật lên 2.1.0. Mục chưa xếp chỗ tạm hiện ở cuối nhóm Dự án.',
    roleHeads: ALL.map((r) => ({ a: RN2[r][0], b: RN2[r][1], full: RN[r] })),
    treeGroups, pp,
    pvTag: lay.status === 'pub' ? 'Đã xuất bản' : 'Bản nháp',
    pvRoles: ['ld', 'cv', 'gd'].map((r) => ({ label: RN[r], on: !person && r === pvRole, cls: seg(!person && r === pvRole, true), pick: () => set({ pv: r, person: null, pop: null }) })),
    personOpen: pop === 'person', togglePerson: togglePop('person'),
    personText: person ? person.name : 'Hoặc chọn một người…', personCls: person ? 'sel-val' : 'sel-ph',
    people: PEOPLE.map((p) => ({ ...p, sub: p.sub + ' · Phòng Tổng hợp', cls: opt(person && person.id === p.id), pick: () => set({ person: p.id, pop: null }) })),
    hasPerson: !!person, clearPerson: () => set({ person: null, pop: null }),
    pvUnit: scope === 'th' ? 'Phòng Tổng hợp' : 'Công ty Demo',
    pvGroups, pvIni: person ? person.ini : PV[pvRole].ini, pvWho: person ? person.name : RN[pvRole],
    pvWhoSub: person ? person.sub : (scope === 'th' ? 'Phòng Tổng hợp' : 'Công ty Demo'),
    hasWhy: why.length > 0, why,
    dlgOpen: s.dlg === 'pub', closeDlg: () => set({ dlg: null }), publish,
    dlgTitle: scope === 'th' ? 'Xuất bản menu cho Phòng Tổng hợp?' : 'Xuất bản menu cho toàn tổ chức?',
    dlgBody: scope === 'th' ? '23 người ở Phòng Tổng hợp và Tổ Lễ tân thấy menu mới ở lần tải trang tiếp theo.' : '1.240 người thấy menu mới ở lần tải trang tiếp theo. Đơn vị đã đặt riêng giữ nguyên phần đặt riêng.',
    dlgNote: 'Bản v' + curV.v + ' vẫn khôi phục được trong Lịch sử phiên bản.',
    mineGroups, restored: !!s.restored, restoreMine: () => set({ me: clone(NOPREF), restored: true }),
    pins, hasPins: pins.length > 0, noPins: !pins.length, pinCount: pins.length + ' mục',
    recent: RECENT.map(([id, at]) => { const p = effOf(LR, 'org', id); const pinned = me.pinned.includes(id); return { text: p.label, d: I[p.ic], at, pinText: pinned ? 'Bỏ ghim' : 'Ghim', pin: () => togPin(id) }; }),
    recentOn: !!me.recentOn, toggleRecent: () => setMe({ recentOn: !me.recentOn })
  };
}

export default function MenuConfig() {
  const { nav, tabs, isLayout, toggleScope, scopeOpen, scopeIcon, scopeName, scopeSub, scopes, stChip, stLabel, stDetail, toggleHist, histOpen, versions, canSave, saveDraft, noSave, canPublish, askPublish, noPublish, treeCount, addGroup, toggleAdd, addOpen, addHead, addMenu, addKinds, addList, addItems, addEmpty, addBack, hasTray, trayCount, traySub, tray, roleHeads, treeGroups, pp, pvTag, pvRoles, togglePerson, personOpen, personCls, personText, people, hasPerson, clearPerson, pvUnit, pvGroups, pvIni, pvWho, pvWhoSub, hasWhy, why, isMine, restored, restoreMine, mineGroups, pinCount, hasPins, pins, noPins, recent, recentOn, toggleRecent, dlgOpen, dlgTitle, dlgBody, dlgNote, closeDlg, publish } = useMenuConfig();
  return (
    <div className="shell [font-family:'Be_Vietnam_Pro',ui-sans-serif,system-ui,sans-serif] text-fg">
      <header className="mobilebar"><span className="wordmark">MiraiKobo</span><span className="grow" /></header>
      <nav className="sidebar" aria-label="Điều hướng chính">
        <div className="brand"><span className="ds-logo" aria-hidden="true">M</span><div><span className="wordmark">MiraiKobo</span><small>Công ty Demo</small></div></div>
        <button className="ds-search" type="button" aria-label="Tìm kiếm (Ctrl K)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5" /></svg><span>Tìm kiếm</span><kbd className="kbd">Ctrl K</kbd></button>
        {(nav || []).map((g, i_g) => (
          <div key={i_g} className="nav-group" role="group">
            <div className="nav-label flex items-center gap-1 cursor-pointer select-none" onClick={g.toggle} title={g.tip}>
              <span>{g.label}</span>
              {g.collapsed ? (
                <svg className="text-[#a0a6b1]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
              ) : null}
            </div>
            {(g.items || []).map((it, i_it) => (
              <Fragment key={i_it}>
                {" "}
                <a className={it.cls} href={it.href}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={it.d} />
                  </svg>
                  <span>{it.text}</span>
                  {it.isNew ? (
                    <span className="chip chip-info ml-auto py-0 px-1.75 text-xs">Mới</span>
                  ) : null}
                  {it.hasBadge ? (
                    <span className="chip chip-err ml-auto py-0 px-1.75 text-xs">{it.badge}</span>
                  ) : null}
                </a>
                {" "}
              </Fragment>
            ))}
          </div>
        ))}
        <div className="side-foot">
          <button className="nav-item" type="button"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" /></svg><span>Trợ lý</span></button>
          <div className="who"><span className="avatar">TQ</span><div><b>Trần Minh Quân</b><small>Quản trị hệ thống · Phòng CNTT</small></div></div>
        </div>
      </nav>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Quản trị", "Cấu hình menu"]}
            title="Cấu hình menu"
            help={
              <>
                <h3>Phạm vi</h3>
                <p>Bố cục của Toàn tổ chức áp cho mọi đơn vị. Đơn vị đặt riêng thì kế thừa phần còn lại từ Toàn tổ chức.</p>
                <h3>Ai thấy mục nào</h3>
                <p>Mỗi người chỉ thấy mục mình có quyền mở. Cột vai trò quyết định mục hiện với ai.</p>
                <h3>Nháp và xuất bản</h3>
                <p>Thay đổi lưu thành bản nháp. Người dùng chỉ thấy bố cục mới sau khi xuất bản. Bản cũ khôi phục được trong Lịch sử phiên bản.</p>
                <h3>Mục mới từ gói</h3>
                <p>Khi gói cập nhật, mục chưa xếp chỗ tạm hiện ở cuối nhóm của gói cho tới khi bạn đặt vào nhóm.</p>
              </>
            }
            tabs={
              <div className="tabs" role="tablist" aria-label="Chế độ">
                {(tabs || []).map((t, i_t) => (
                  <button key={i_t} className={t.on ? "on" : ""} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                ))}
              </div>
            }
          />
          {isLayout ? (
            <>
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="relative">
                  <button className={`flex items-center gap-2 min-h-9 py-1 pr-2.5 pl-1.5 border rounded-md bg-white [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left cursor-pointer min-w-72 ${scopeOpen ? 'border-primary [box-shadow:0_0_0_2px_rgba(23,70,162,.14)]' : 'border-line-strong hover:border-[#cfd5de]'}`} type="button" onClick={toggleScope} aria-expanded={scopeOpen} aria-haspopup="listbox">
                    <span className="w-7 h-7 rounded-md bg-primary-100 text-primary grid place-items-center flex-none">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={scopeIcon} />
                      </svg>
                    </span>
                    <span className="flex items-baseline gap-2"><b className="text-sm font-semibold text-strong">{scopeName}</b><small className="text-xs">{scopeSub}</small></span>
                    <svg className="ml-auto text-muted flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {scopeOpen ? (
                    <div className={`${POP_L} w-90`} role="listbox" aria-label="Phạm vi">
                      <div className={POP_H}>Bố cục của</div>
                      {(scopes || []).map((o, i_o) => (
                        <button key={i_o} className={o.cls} type="button" role="option" aria-selected={o.on} onClick={o.pick} style={{ paddingLeft: `${o.pad}px` }}>
                          <span className="w-7 h-7 rounded-lg bg-sunken text-subtle grid place-items-center flex-none">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={o.d} />
                            </svg>
                          </span>
                          <span><b className={OPT_B}>{o.name}</b><small className={OPT_SMALL}>{o.sub}</small></span>
                        </button>
                      ))}
                      <div className={POP_F}><button className="link text-sm" type="button">+ Đặt riêng cho đơn vị khác…</button></div>
                    </div>
                  ) : null}
                </div>
                <span className={stChip}>{stLabel}</span>
                <small className="text-xs">{stDetail}</small>
                {" "}
                <span className="grow" />
                <div className="relative">
                  <button className="btn sm" type="button" onClick={toggleHist} aria-expanded={histOpen}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2" />
                    </svg>
                    Lịch sử phiên bản
                  </button>
                  {histOpen ? (
                    <div className={`${POP_R} w-100`}>
                      <div className={POP_H}>Phiên bản · {scopeName}</div>
                      {(versions || []).map((v, i_v) => (
                        <div key={i_v} className={v.cls}>
                          <span className="flex-none min-w-9 h-5.5 rounded-md bg-sunken text-subtle text-xs font-semibold grid place-items-center">{v.v}</span>
                          <div className="flex-1 min-w-0"><b className="block font-medium text-strong leading-[1.4]">{v.note}</b><small>{v.at} · {v.by}</small></div>
                          {v.cur ? (
                            <span className="chip chip-ok">Đang dùng</span>
                          ) : null}
                          {v.notCur ? (
                            <button className="link min-h-0 text-sm" type="button" onClick={v.restore}>Khôi phục</button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
                {canSave ? (
                  <button className="btn sm" type="button" onClick={saveDraft}>Lưu nháp</button>
                ) : null}
                {" "}
                {noSave ? (
                  <button className="btn sm" type="button" disabled title="Bản nháp đã được lưu">Lưu nháp</button>
                ) : null}
                {" "}
                {canPublish ? (
                  <button className="btn sm primary" type="button" onClick={askPublish}>Xuất bản</button>
                ) : null}
                {" "}
                {noPublish ? (
                  <button className="btn sm primary" type="button" disabled title="Chưa có thay đổi để xuất bản">Xuất bản</button>
                ) : null}
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_256px_248px] gap-4 items-start">
                <section className={CARD} aria-label="Nhóm và mục">
                  <div className="flex items-center gap-2 py-3 px-3.5 border-b border-b-line">
                    <h3 className={H3}>Nhóm và mục</h3>
                    <small className="text-xs">{treeCount}</small>
                    <span className="grow" />
                    {" "}
                    <button className="btn sm" type="button" onClick={addGroup}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                      Thêm nhóm
                    </button>
                    <div className="relative">
                      <button className="btn sm" type="button" onClick={toggleAdd} aria-expanded={addOpen}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                        Thêm mục
                      </button>
                      {addOpen ? (
                        <div className={`${POP_R} w-82.5`}>
                          <div className={POP_H}>{addHead}</div>
                          {addMenu ? (
                            <>
                              {" "}
                              {(addKinds || []).map((o, i_o) => (
                                <button key={i_o} className={o.cls} type="button" onClick={o.pick}>
                                  <span className="w-7 h-7 rounded-lg bg-sunken text-subtle grid place-items-center flex-none">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <path d={o.d} />
                                    </svg>
                                  </span>
                                  <span><b className={o.bCls}>{o.name}</b><small className={OPT_SMALL_CH}>{o.sub}</small></span>
                                </button>
                              ))}
                              {" "}
                            </>
                          ) : null}
                          {" "}
                          {addList ? (
                            <>
                              {" "}
                              {(addItems || []).map((o, i_o) => (
                                <button key={i_o} className={opt(false)} type="button" onClick={o.pick}>
                                  <span className="w-7 h-7 rounded-lg bg-sunken text-subtle grid place-items-center flex-none">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <path d={o.d} />
                                    </svg>
                                  </span>
                                  <span><b className={OPT_B}>{o.text}</b><small className={OPT_SMALL_CH}>{o.sub}</small></span>
                                </button>
                              ))}
                              {addEmpty ? (
                                <p className="small muted mt-1 mb-2 mx-2.5">Mọi mục loại này đã có trên menu.</p>
                              ) : null}
                              <div className={POP_F}><button className="link text-sm" type="button" onClick={addBack}>‹ Chọn loại khác</button></div>
                            </>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  {hasTray ? (
                    <div className="mt-3 mb-0.5 mx-3 pt-2.5 pb-1.5 px-3 border border-dashed border-[#c9d4ec] rounded-xl bg-primary-50 flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-sm text-strong">
                        <svg className="text-primary" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8" />
                        </svg>
                        <b>Mục mới từ gói</b>
                        <span className="chip chip-warn">{trayCount}</span>
                      </div>
                      <small>{traySub}</small>
                      {(tray || []).map((t, i_t) => (
                        <div key={i_t} className="flex items-center gap-2.5 py-1 px-0 border-t border-t-[#e4e9f4]">
                          <span className="w-7.5 h-7.5 rounded-lg bg-primary-100 text-primary grid place-items-center flex-none">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={t.d} />
                            </svg>
                          </span>
                          {" "}
                          <span className="flex-1 min-w-0"><b className="block text-sm font-semibold text-strong">{t.text}</b><small>{t.meta}</small></span>
                          <div className="relative">
                            <button className="btn sm" type="button" onClick={t.toggle} aria-expanded={t.open}>
                              Đặt vào nhóm…
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M6 9l6 6 6-6" />
                              </svg>
                            </button>
                            {t.open ? (
                              <div className={`${POP_R} w-60`} role="listbox">
                                <div className={POP_H}>Đặt vào nhóm</div>
                                {(t.groups || []).map((o, i_o) => (
                                  <button key={i_o} className={o.cls} type="button" role="option" onClick={o.pick}>
                                    <span>{o.label}</span>
                                    {o.sugg ? (
                                      <small className={`${OPT_SMALL} ml-auto`}>Gói đề nghị</small>
                                    ) : null}
                                  </button>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  <div className="grid grid-cols-[12px_16px_minmax(0,1fr)_128px_132px_40px] gap-1.5 items-end pt-2.5 pb-1.5 pr-3.5 pl-5.5 text-xs text-muted font-semibold border-b border-b-[#f0f1f4]" aria-hidden="true">
                    <span />
                    <span />
                    <span>Mục</span>
                    <span>Nguồn</span>
                    <span className="grid grid-cols-[repeat(4,1fr)] text-center leading-[1.2] text-xs tracking-[-.01em]">
                      {(roleHeads || []).map((h, i_h) => (
                        <span key={i_h} title={h.full}>{h.a}<br />{h.b}</span>
                      ))}
                    </span>
                    <span />
                  </div>
                  <div className="pt-1 pb-2.5 px-1.5">
                    {(treeGroups || []).map((g, i_g) => (
                      <div key={i_g} className="py-0.5 px-0">
                        <div className="flex items-center gap-1.5 h-8 py-0 px-1.5 text-xs text-muted">
                          <span className="text-faint inline-flex cursor-grab" title="Kéo để sắp xếp nhóm">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true">
                              <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />
                            </svg>
                          </span>
                          <button className="w-5 h-5 border-0 rounded-md bg-transparent hover:bg-sunken text-muted grid place-items-center cursor-pointer p-0" type="button" onClick={g.toggle} aria-expanded={g.open} aria-label={g.aria}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={g.chev} />
                            </svg>
                          </button>
                          <span className="text-strong text-sm font-semibold">{g.label}</span>
                          <span>{g.n}</span>
                          {g.hasHint ? (
                            <span>· {g.hint}</span>
                          ) : null}
                        </div>
                        {(g.rows || []).map((r, i_r) => (
                          <div key={i_r} className={r.cls} onClick={r.pick} title={r.tip}>
                            <span className="text-faint inline-flex cursor-grab" title="Kéo để sắp xếp">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true">
                                <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />
                              </svg>
                            </span>
                            {" "}
                            <svg className={r.icCls} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={r.d} />
                            </svg>
                            {" "}
                            <span className={LB}>
                              <span className={r.lbCls}>{r.text}</span>
                              {r.renamed ? (
                                <span className="text-[#8a93a3] inline-flex flex-none" title={r.renTip}>
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
                                  </svg>
                                </span>
                              ) : null}
                            </span>
                            {" "}
                            <span className={r.srcCls} title={r.srcText}>{r.srcText}</span>
                            {" "}
                            <span className="grid grid-cols-[repeat(4,1fr)] justify-items-center">
                              {(r.roles || []).map((c, i_c) => (
                                <button key={i_c} className={c.cls} type="button" title={c.tip} aria-pressed={c.on} onClick={c.toggle}>
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M5 12.5 10 17l9-10" />
                                  </svg>
                                </button>
                              ))}
                            </span>
                            {" "}
                            <span className="flex items-center justify-end gap-1 text-muted">
                              {r.showSt ? (
                                <>
                                  {" "}
                                  {r.packOff ? (
                                    <span className="text-warning inline-flex" title={r.packTip}>
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M21 8 12 3 3 8v8l9 5 9-5zM3 3l18 18" />
                                      </svg>
                                    </span>
                                  ) : null}
                                  {" "}
                                  {r.hidden ? (
                                    <span className="inline-flex" title="Đã ẩn khỏi menu">
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-3 3.5M6.6 6.6C4.3 8.1 3 12 3 12s4 6 9 6a9 9 0 0 0 4.4-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                                      </svg>
                                    </span>
                                  ) : null}
                                  {" "}
                                  {r.locked ? (
                                    <span className="inline-flex" title="Đã khóa: người dùng không ẩn được">
                                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
                                      </svg>
                                    </span>
                                  ) : null}
                                  {" "}
                                </>
                              ) : null}
                              {" "}
                              {r.isSel ? (
                                <>
                                  <button className={r.upCls} type="button" onClick={r.up} title="Lên một bậc" aria-label="Lên một bậc">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <path d="M6 15l6-6 6 6" />
                                    </svg>
                                  </button>
                                  <button className={r.downCls} type="button" onClick={r.down} title="Xuống một bậc" aria-label="Xuống một bậc">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                      <path d="M6 9l6 6 6-6" />
                                    </svg>
                                  </button>
                                </>
                              ) : null}
                            </span>
                          </div>
                        ))}
                        {g.empty ? (
                          <div className="mt-0 mb-1 mr-0 ml-7.5 py-1.75 px-2.5 border border-dashed border-[#dfe3ea] rounded-lg text-xs text-muted">Chưa có mục. Kéo mục vào đây hoặc chọn nhóm này ở ô Nhóm của một mục.</div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </section>
                <aside className={`${CARD} p-3.5 flex flex-col gap-3.5`} aria-label="Thuộc tính mục">
                  <div className="flex gap-2.5 items-center">
                    <span className="w-9.5 h-9.5 rounded-lg bg-primary-100 text-primary grid place-items-center flex-none">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={pp.d} />
                      </svg>
                    </span>
                    <div className="min-w-0"><b className="block text-base font-semibold text-strong leading-[1.3] mb-0.75">{pp.text}</b><span className={pp.srcCls}>{pp.srcText}</span></div>
                  </div>
                  <span className={`${pp.inhCls} self-start`}>{pp.inh}</span>
                  {pp.packOff ? (
                    <div className="callout warn"><span>{pp.packMsg} <a href="#/PackManage">Quản lý gói</a></span></div>
                  ) : null}
                  <label className={MC_F}>
                    <span className="text-xs font-semibold text-subtle">Nhãn</span>
                    <input className={pp.inCls} value={pp.label} onChange={pp.setLabel} aria-label="Nhãn" />
                  </label>
                  {" "}
                  {pp.emptyLabel ? (
                    <span className="field-error -mt-2 mb-0 mx-0">Nhãn không được để trống.</span>
                  ) : null}
                  {" "}
                  {pp.renamed ? (
                    <small className="-mt-2">Tên gốc: {pp.orig} · <button className="link" type="button" onClick={pp.resetLabel}>Dùng tên gốc</button></small>
                  ) : null}
                  <div className={MC_F}>
                    <span className="text-xs font-semibold text-subtle">Biểu tượng</span>
                    <div className="grid grid-cols-[repeat(6,1fr)] gap-1">
                      {(pp.icons || []).map((ic, i_ic) => (
                        <button key={i_ic} className={ic.cls} type="button" onClick={ic.pick} aria-pressed={ic.on} aria-label="Chọn biểu tượng">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={ic.d} />
                          </svg>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={MC_F}>
                    <span className="text-xs font-semibold text-subtle">Trang đích</span>
                    <div className="readonly-box min-h-9 py-1.5 px-2.5 rounded-lg text-xs [overflow-wrap:anywhere]"><span className="mono">{pp.target}</span></div>
                    <small>{pp.targetSub}</small>
                  </div>
                  <div className={MC_F}>
                    <span className="text-xs font-semibold text-subtle">Nhóm</span>
                    <div className="flex gap-1.5 items-center">
                      <div className="flex-1 min-w-0 relative">
                        <button className="sel-trigger h-9 rounded-lg text-sm" type="button" onClick={pp.toggleGrp} aria-expanded={pp.grpOpen}>
                          <span className="sel-val">{pp.group}</span>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </button>
                        {pp.grpOpen ? (
                          <div className={`${POP_L} w-full`} role="listbox">
                            {(pp.groups || []).map((o, i_o) => (
                              <button key={i_o} className={o.cls} type="button" role="option" onClick={o.pick}>{o.label}</button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      <button className={pp.upCls} type="button" onClick={pp.up} title="Lên một bậc" aria-label="Lên một bậc">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 15l6-6 6 6" />
                        </svg>
                      </button>
                      {" "}
                      <button className={pp.downCls} type="button" onClick={pp.down} title="Xuống một bậc" aria-label="Xuống một bậc">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                    </div>
                    <small>{pp.posText}</small>
                  </div>
                  <div className={MC_F}>
                    <span className="text-xs font-semibold text-subtle">Hiện với vai trò</span>
                    <div className="grid grid-cols-[1fr_1fr] gap-y-2 gap-x-2.5">
                      {(pp.roles || []).map((c, i_c) => (
                        <label key={i_c} className="flex gap-2 items-center text-sm cursor-pointer"><input className="cb" type="checkbox" checked={c.on} onChange={c.toggle} />{c.label}</label>
                      ))}
                    </div>
                    {pp.noRole ? (
                      <span className="field-error m-0">Không vai trò nào thấy mục này.</span>
                    ) : null}
                  </div>
                  <div className={MC_F}>
                    <span className="text-xs font-semibold text-subtle">Thứ tự riêng theo vai trò</span>
                    {(pp.orders || []).map((o, i_o) => (
                      <div key={i_o} className="flex flex-col gap-1">
                        <small className="text-xs">{o.label}</small>
                        <div className={SEG} role="radiogroup" aria-label={o.label}>
                          {(o.opts || []).map((x, i_x) => (
                            <button key={i_x} className={x.cls} type="button" role="radio" aria-checked={x.on} onClick={x.pick}>{x.label}</button>
                          ))}
                        </div>
                      </div>
                    ))}
                    {pp.noOrder ? (
                      <small>Chỉ áp dụng cho Lãnh đạo, Chuyên viên, Giám đốc.</small>
                    ) : null}
                  </div>
                  <div className={MC_F}>
                    <span className="text-xs font-semibold text-subtle">Huy hiệu</span>
                    <div className="relative">
                      <button className="sel-trigger h-9 rounded-lg text-sm" type="button" onClick={pp.toggleBadge} aria-expanded={pp.badgeOpen}>
                        <span className={pp.badgeCls}>{pp.badge}</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                      {pp.badgeOpen ? (
                        <div className={`${POP_L} w-full`} role="listbox">
                          {(pp.badges || []).map((o, i_o) => (
                            <button key={i_o} className={o.cls} type="button" role="option" onClick={o.pick}>
                              <span><b className={OPT_B}>{o.label}</b><small className={OPT_SMALL}>{o.sub}</small></span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    <small>Số đếm tính theo quyền của từng người xem, làm mới khi có thông báo.</small>
                  </div>
                  <div className="flex flex-col my-0 -mx-2.5">
                    <label className="setting-row py-2 px-2.5">
                      <span><b className="text-sm">Ẩn khỏi menu</b><small>{pp.hideSub}</small></span>
                      <input className="switch" type="checkbox" checked={pp.hidden} onChange={pp.toggleHidden} />
                    </label>
                    {" "}
                    <label className="setting-row py-2 px-2.5">
                      <span><b className="text-sm">Khóa</b><small>Người dùng không ẩn được</small></span>
                      <input className="switch" type="checkbox" checked={pp.locked} onChange={pp.toggleLocked} />
                    </label>
                  </div>
                  {pp.hasActions ? (
                    <div className="flex flex-col items-start gap-1 border-t border-t-line pt-2.5">
                      {pp.canRevert ? (
                        <button className="link inline-flex gap-1.5 items-center text-sm" type="button" onClick={pp.revert}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" />
                          </svg>
                          Dùng lại cấu hình của Toàn tổ chức
                        </button>
                      ) : null}
                      {" "}
                      {pp.canRemove ? (
                        <button className="btn sm danger-outline pl-0" type="button" onClick={pp.remove}>Gỡ khỏi menu</button>
                      ) : null}
                    </div>
                  ) : null}
                </aside>
                <aside className={`${CARD} p-3 flex flex-col gap-2.5`} aria-label="Xem trước menu">
                  <div className="row-between"><h3 className={H3}>Xem trước</h3><span className="chip chip-plain">{pvTag}</span></div>
                  <div className={MC_F}>
                    <span className="text-xs font-semibold text-subtle">Xem trước với vai trò</span>
                    <div className={SEG} role="radiogroup" aria-label="Xem trước với vai trò">
                      {(pvRoles || []).map((x, i_x) => (
                        <button key={i_x} className={x.cls} type="button" role="radio" aria-checked={x.on} onClick={x.pick}>{x.label}</button>
                      ))}
                    </div>
                    <div className="relative">
                      <button className="sel-trigger h-9 rounded-lg text-sm" type="button" onClick={togglePerson} aria-expanded={personOpen}>
                        <span className={personCls}>{personText}</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </button>
                      {personOpen ? (
                        <div className={`${POP_R} w-65`} role="listbox">
                          <div className={POP_H}>Xem trước với một người</div>
                          {(people || []).map((o, i_o) => (
                            <button key={i_o} className={o.cls} type="button" role="option" onClick={o.pick}>
                              <span className="avatar w-7 h-7 text-xs">{o.ini}</span>
                              <span><b className={OPT_B}>{o.name}</b><small className={OPT_SMALL}>{o.sub}</small></span>
                            </button>
                          ))}
                          {hasPerson ? (
                            <div className={POP_F}><button className="link text-sm" type="button" onClick={clearPerson}>Xem theo vai trò</button></div>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <div className="border border-line rounded-xl bg-white pt-2.5 pb-1.5 px-1.5 flex flex-col gap-px">
                    <div className="pt-0 pb-1.5 px-2 flex flex-col"><span className="wordmark text-base">MiraiKobo</span><small className="text-xs">{pvUnit}</small></div>
                    {(pvGroups || []).map((g, i_g) => (
                      <Fragment key={i_g}>
                        {g.hasLabel ? (
                          <div className="text-xs font-semibold text-muted pt-2 pb-0.75 px-2">{g.label}</div>
                        ) : null}
                        {(g.items || []).map((it, i_it) => (
                          <div key={i_it} className="flex items-center gap-2 h-6.5 py-0 px-2 rounded-md text-xs font-medium text-subtle">
                            <svg className="flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={it.d} />
                            </svg>
                            <span className="overflow-hidden text-ellipsis whitespace-nowrap">{it.text}</span>
                            {it.isNew ? (
                              <span className={`${NB_NEW} ml-auto`}>Mới</span>
                            ) : null}
                            {it.hasBadge ? (
                              <span className={`${NB} ml-auto bg-error-bg text-error`}>{it.badge}</span>
                            ) : null}
                          </div>
                        ))}
                      </Fragment>
                    ))}
                    <div className="flex gap-2 items-center mt-1.5 p-2 rounded-md bg-bg min-w-0"><span className="avatar w-7 h-7 text-xs">{pvIni}</span><div className="min-w-0"><b className="block text-xs font-semibold text-strong leading-[1.3] whitespace-nowrap overflow-hidden text-ellipsis">{pvWho}</b><small className="text-xs">{pvWhoSub}</small></div></div>
                  </div>
                  {hasWhy ? (
                    <div className="flex flex-col gap-0.5 text-xs text-muted py-0 px-0.5">
                      <b className="text-xs font-semibold text-subtle">Không hiện</b>
                      {(why || []).map((w, i_w) => (
                        <span key={i_w}>{w.t} · {w.w}</span>
                      ))}
                    </div>
                  ) : null}
                </aside>
              </div>
            </>
          ) : null}
          {isMine ? (
            <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
              <section className={CARD} aria-label="Mục trên menu của bạn">
                <div className="flex items-center gap-2 py-3 px-3.5 border-b border-b-line">
                  <div><h3 className={H3}>Mục trên menu của bạn</h3><small className="text-xs">Theo bố cục của Phòng CNTT. Thay đổi chỉ áp dụng cho bạn và hiện ngay ở thanh bên.</small></div>
                  <span className="grow" />
                  {" "}
                  {restored ? (
                    <span className="chip chip-ok">Đã khôi phục</span>
                  ) : null}
                  {" "}
                  <button className="btn sm" type="button" onClick={restoreMine}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" />
                    </svg>
                    Khôi phục mặc định của đơn vị
                  </button>
                </div>
                <div className={`${MCOLS} pt-2.5 pb-1.5 pr-4.5 pl-7 text-xs font-semibold text-muted text-center border-b border-b-[#f0f1f4]`} aria-hidden="true"><span /><span /><span className="text-left">Mục</span><span>Ghim</span><span>Thứ tự</span><span className="text-right">Hiện</span></div>
                {(mineGroups || []).map((g, i_g) => (
                  <div key={i_g} className={i_g ? 'border-t border-t-[#f0f1f4]' : undefined}>
                    <div className="flex items-center gap-2 h-10 py-0 pr-4.5 pl-4 text-sm font-semibold text-strong">
                      <span>{g.label}</span>
                      <small className="font-medium">{g.n}</small>
                      <span className="grow" />
                      <label className="flex items-center gap-2 text-xs font-medium text-muted cursor-pointer">
                        <span>Thu gọn trên menu</span>
                        <input className="switch" type="checkbox" checked={g.collapsed} onChange={g.toggle} />
                      </label>
                    </div>
                    {(g.items || []).map((r, i_r) => (
                      <div key={i_r} className={`${MCOLS} items-center h-9 py-0 pr-4.5 pl-7 text-sm hover:bg-subtle-bg`}>
                        <span className="text-faint inline-flex cursor-grab" title="Kéo để sắp xếp">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" aria-hidden="true">
                            <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />
                          </svg>
                        </span>
                        {" "}
                        <svg className={r.icCls} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={r.d} />
                        </svg>
                        {" "}
                        <span className={LB}>
                          <span className={r.lbCls}>{r.text}</span>
                          {r.isNew ? (
                            <span className={`${NB_NEW} ml-0`}>Mới</span>
                          ) : null}
                        </span>
                        {" "}
                        <button className={r.pinCls} type="button" onClick={r.pin} title={r.pinTip} aria-label={r.pinTip} aria-pressed={r.pinned}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 17v5M8 3h8l-1.5 6L18 12H6l3.5-3z" />
                          </svg>
                        </button>
                        {" "}
                        <span className="flex gap-0.5 justify-center">
                          <button className={r.upCls} type="button" onClick={r.up} title="Lên một bậc" aria-label="Lên một bậc">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 15l6-6 6 6" />
                            </svg>
                          </button>
                          <button className={r.downCls} type="button" onClick={r.down} title="Xuống một bậc" aria-label="Xuống một bậc">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </button>
                        </span>
                        {" "}
                        <span className="flex items-center justify-end gap-1.5 text-muted">
                          {r.free ? (
                            <input className="switch" type="checkbox" checked={r.shown} onChange={r.toggle} aria-label={r.aria} />
                          ) : null}
                          {" "}
                          {r.locked ? (
                            <span className="inline-flex gap-1.5 items-center" title="Đơn vị đã khóa mục này nên bạn không ẩn được">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
                              </svg>
                              <input className="switch opacity-45 cursor-not-allowed" type="checkbox" defaultChecked disabled aria-label="Mục bị khóa" />
                            </span>
                          ) : null}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </section>
              <div className="flex flex-col gap-4">
                <section className={`${CARD} py-3.5 px-4`} aria-label="Đã ghim">
                  <div className="row-between"><h3 className={H3}>Đã ghim</h3><small>{pinCount}</small></div>
                  {hasPins ? (
                    <ul className={UL}>
                      {(pins || []).map((p, i_p) => (
                        <li key={i_p} className={UL_LI}>
                          <svg className="text-muted flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={p.d} />
                          </svg>
                          <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{p.text}</span>
                          <button className="icon-btn w-7 h-7" type="button" onClick={p.unpin} title="Bỏ ghim" aria-label="Bỏ ghim">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 6l12 12M18 6 6 18" />
                            </svg>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {noPins ? (
                    <p className="small muted mt-2 mb-0 mx-0">Chưa ghim mục nào. Bấm biểu tượng ghim ở danh sách để đưa mục lên đầu menu.</p>
                  ) : null}
                </section>
                <section className={`${CARD} py-3.5 px-4`} aria-label="Gần đây">
                  <div className="row-between"><h3 className={H3}>Gần đây</h3></div>
                  <ul className={UL}>
                    {(recent || []).map((p, i_p) => (
                      <li key={i_p} className={UL_LI}>
                        <svg className="text-muted flex-none" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={p.d} />
                        </svg>
                        <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{p.text}</span>
                        <small className="flex-none">{p.at}</small>
                        <button className="link min-h-0 text-sm flex-none min-w-13 text-right" type="button" onClick={p.pin}>{p.pinText}</button>
                      </li>
                    ))}
                  </ul>
                  <label className="setting-row mt-1.5 -mb-1.5 -mx-2.5">
                    <span><b>Hiện Gần đây trên menu</b><small>3 trang mở gần nhất, ngay dưới mục đã ghim</small></span>
                    <input className="switch" type="checkbox" checked={recentOn} onChange={toggleRecent} />
                  </label>
                </section>
                <p className="small muted my-0 mx-1">Mục đã ẩn vẫn tìm được bằng Ctrl+K.</p>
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
      {dlgOpen ? (
        <div className="dlg-backdrop">
          <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="mc-pub-t">
            <h3 id="mc-pub-t">{dlgTitle}</h3>
            <p>{dlgBody}</p>
            <p className="small muted">{dlgNote}</p>
            <div className="dlg-actions">
              <button className="btn" type="button" onClick={closeDlg}>Hủy</button>
              <button className="btn primary" type="button" onClick={publish}>Xuất bản</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
