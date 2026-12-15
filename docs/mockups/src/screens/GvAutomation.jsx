import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, Icon, IC } from "../shared/ui.jsx";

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
// Thẻ bước trên sơ đồ; sm là thẻ nhỏ ở hai nhánh, on là bước đang chọn.
const CARD_B = 'flex items-center gap-2.5 py-2 px-2.5 border rounded-lg bg-white [font-family:inherit] text-left cursor-pointer';
const stepCls = (sm, on) => CARD_B + (sm ? ' w-52' : ' w-80') + (on ? ' border-primary ring-3 ring-primary-100' : ' border-line-strong hover:border-primary-200');
// Ô biểu tượng của bước: hành động (plain, zalo), kích hoạt và điều khiển luồng (trig, flow).
const TILE_B = 'w-7 h-7 rounded-md inline-flex items-center justify-center flex-none';
const TILE = {
  plain: TILE_B + ' bg-primary-50 text-primary',
  trig: TILE_B + ' bg-sunken text-subtle',
  flow: TILE_B + ' bg-sunken text-subtle',
  zalo: TILE_B + ' bg-primary-50 text-primary'
};
// Vạch nối giữa hai bước và nút thêm bước (on: đang mở hộp Thêm bước).
const LINE_B = 'w-px bg-line-strong';
const LINE = LINE_B + ' h-3';
const PLUS_B = 'w-6 h-6 rounded-full border inline-flex items-center justify-center cursor-pointer p-0';
const PLUS = PLUS_B + ' border-line-strong bg-white text-muted hover:border-primary-200 hover:text-primary';
const PLUS_ON = PLUS_B + ' bg-primary border-primary text-white';
// Nhãn trường dữ liệu; PILL_LINK là dịch vụ dùng chung (có biểu tượng liên kết).
const PILL = 'inline-flex items-center gap-1 py-px px-1.5 rounded-sm bg-primary-50 text-primary text-xs font-medium whitespace-nowrap';
// Mục trong hộp Thêm bước; mục khóa mờ đi.
const MI = 'flex gap-2 items-center w-full py-1.5 px-2 border-0 rounded-md bg-transparent [font-family:inherit] text-sm text-left';
// Ô hiển thị giá trị của trường trong bảng bên.
const BOX = 'border border-line-strong rounded-md py-1.5 px-2.5 text-sm leading-[1.9] bg-white';
const CODE = 'font-mono text-xs leading-[1.6] border border-line-strong rounded-md py-2 px-2.5 bg-white whitespace-pre-wrap';
const H = 'm-0 text-sm font-semibold text-strong';
const LINK_D = 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1';
const GRIP_D = 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01';
const PLAY_D = 'M7 4v16l13-8z';
const HIST_D = 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2';
// Chip dịch vụ dùng chung trên thẻ bước.
const SvcPill = ({ children }) => <span className={PILL}><Icon d={LINK_D} size={11} stroke={2} />{children}</span>;
// Một bước trên sơ đồ.
function Step({ label, labelCls = 'text-muted', n, tile, d, title, sub, grab = true, iconSize = 15 }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className={`text-xs font-medium text-center ${labelCls}`}>{label}</span>
      <button className={n.cls} type="button" onClick={n.pick}>
        {grab ? <Icon d={GRIP_D} size={14} stroke={2.6} className="text-faint flex-none -ml-1 cursor-grab" /> : null}
        <span className={TILE[tile]}><Icon d={d} size={iconSize} /></span>
        <span className="flex-1 min-w-0"><span className="block font-semibold text-sm text-strong">{title}</span><span className="block text-xs text-muted">{sub}</span></span>
      </button>
    </div>
  );
}
// Cạnh nối có nút thêm bước.
function Edge({ cls = PLUS, onClick, tail = true, label = 'Thêm bước' }) {
  return (
    <div className="flex flex-col items-center">
      <span className={LINE} />
      <button className={cls} type="button" onClick={onClick} aria-label={label}><Icon d={IC.plus} size={12} stroke={2.6} /></button>
      {tail ? <span className={LINE} /> : null}
    </div>
  );
}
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
const mi = (name) => ({ name, why: '', tip: '', off: false, cls: MI + ' text-fg cursor-pointer hover:bg-hover' });
const lock = (name, why, tip) => ({ name, why, tip, off: true, cls: MI + ' text-muted cursor-not-allowed opacity-75' });
const MENU = [
  { label: 'Dữ liệu', items: [mi('Tìm dòng'), mi('Tạo, sửa dòng'), mi('Gọi HTTP tới máy chủ đã khai'), lock('Gọi tới địa chỉ khác', 'Chưa khai', 'Chỉ gọi được máy chủ đã khai'), lock('Sửa dòng nguồn ngoài', 'Chỉ đọc', 'Nguồn dữ liệu ngoài chỉ đọc')] },
  { label: 'Thông báo', items: [mi('Gửi thông báo (ứng dụng, eOffice, Zalo)'), mi('Gửi email')] },
  { label: 'Điều khiển', items: [mi('Rẽ nhánh'), mi('Lặp'), mi('Chờ')] },
  { label: 'Hồ sơ', items: [lock('Duyệt hồ sơ', 'Cần người duyệt', 'Luồng tự động không thể duyệt hồ sơ'), lock('Gửi hồ sơ thay người', 'Cần người gửi', 'Luồng tự động không thể gửi hồ sơ thay người')] }
];

const STDOT = { draft: 'bg-faint', live: 'bg-success', paused: 'bg-warning-solid', sysoff: 'bg-error' };

const HELP = (
  <>
    <h3>Luồng của Bộ Giao việc</h3>
    <p>Mỗi gói khai các luồng của mình; đơn vị có quyền Quản lý gói xem, sửa, chạy thử và xuất bản bản của đơn vị. Bản đang sửa tách bản đang chạy.</p>
    <p>Đồng bộ nhân sự eOffice là luồng của lõi, do quản trị hệ thống quản lý, nên không có trong danh sách.</p>
    <h3>Luồng làm được gì</h3>
    <ul>
      <li>Nhắc, gửi thông báo, ghi bảng nội bộ, gọi máy chủ đã khai.</li>
      <li>Không duyệt hay gửi hồ sơ thay người: các bước này luôn hiện mờ kèm lý do.</li>
      <li>Các luồng "Áp kết quả…" chỉ chạy sau khi người duyệt bấm Duyệt.</li>
    </ul>
    <h3>Nhắc hạn theo giờ của đơn vị</h3>
    <p>Luồng Nhắc hạn chạy mỗi 30 phút và chỉ tiếp tục khi đúng giờ nhắc trong cài đặt gói của đơn vị (Phòng Tổng hợp 07:00, Phòng Kỹ thuật đặt riêng 07:30).</p>
    <h3>Lỗi và chạy thử</h3>
    <p>Lỗi 5 lần chạy liên tiếp thì hệ thống tắt luồng (Bị hệ thống tắt) và báo người quản lý gói. Chạy thử không gửi thật: tin chỉ ghi vào nhật ký thử.</p>
  </>
);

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
    nd[k] = { cls: stepCls(sm, cur === 'nhac' && k === sel && panel === 'node'), pick: pickNode(k) };
  });
  const simpleNodes = F.special ? [] : F.order.map((k, i) => {
    const n = F.nodes[k];
    return { key: k, lab: n.lab, title: n.title, sub: n.sub, d: I[n.ic], tile: n.trigIc ? 'trig' : n.flowIc ? 'flow' : 'plain', grab: !n.trigIc, n: { cls: stepCls(false, k === sel && panel === 'node'), pick: pickNode(k) }, last: i === F.order.length - 1 };
  });
  const node = F.nodes[sel] || F.nodes[F.def];
  const run = F.runs.find((r) => r.id === runId) || F.runs[0];
  const edgeOf = (key) => ({ cls: s.menu === key ? PLUS_ON : PLUS, open: () => setState({ menu: key }) });
  return {
    nav: NAV,
    flow: { name: F.name, sub: F.sub, rate: F.rate, pack: F.pack },
    flowTotal: FLOW_TOTAL,
    packs: PACKS.map(([code, name, ids]) => {
      const open = !!openSet[code] || code === F.pack;
      return { code, name, count: ids.length, open, toggle: () => setState({ open: { ...openSet, [code]: !open } }), flows: ids.map((id) => {
        const f = FLOWS[id];
        const st = wst[id] || f.st;
        return { id, name: f.name, trig: f.trig, last: f.last, rate: f.rate, st: STLBL[st], dot: STDOT[st], on: id === cur, pick: () => setState({ flow: id, panel: 'node', tab: 'cfg', menu: '' }) };
      }) };
    }),
    stOpen: !!s.stOpen, toggleSt: () => setState({ stOpen: !s.stOpen }),
    stLabel: STLBL[flowState], stChip: STCHIP[flowState],
    states: ['draft', 'live', 'paused'].map((id) => ({ label: STLBL[id], chip: STCHIP[id], on: id === flowState, pick: () => setState({ wst: { ...wst, [cur]: id }, stOpen: false }) })),
    isNhac: !!F.special, isSimple: !F.special,
    nd, simpleNodes, edgeOf,
    menuOpen: !!s.menu, closeMenu: () => setState({ menu: '' }),
    menu: MENU,
    isNode: panel === 'node', isHistory: panel === 'history',
    showNode: () => setState({ panel: 'node' }), showHistory: () => setState({ panel: 'history' }),
    node: { kind: node.kind, title: node.title, fields: node.fields, sample: node.sample },
    tabs: [['cfg', 'Cấu hình'], ['err', 'Xử lý lỗi'], ['test', 'Chạy thử bước']].map(([id, label]) => ({ label, on: id === tab, pick: () => setState({ tab: id }) })),
    tabCfg: tab === 'cfg', tabErr: tab === 'err', tabTest: tab === 'test',
    runs: F.runs.map((r) => ({ id: r.id, at: r.at, note: r.note, st: r.st, chip: RS[r.st], on: r.id === run.id, pick: () => setState({ runMap: { ...runMap, [cur]: r.id } }) })),
    run: { at: run.at, steps: run.steps.map(([n, st]) => ({ n, st, chip: RS[st] })) }
  };
}

export default function GvAutomation() {
  const { nav, flowTotal, flow, stOpen, toggleSt, stLabel, stChip, states, showNode, showHistory, isHistory, packs, isNhac, nd, edgeOf, isSimple, simpleNodes, menuOpen, closeMenu, menu, isNode, node, tabs, tabCfg, tabErr, tabTest, runs, run } = useGvAutomation();
  return (
    <Shell nav={nav} who={{ av: "NA", name: "Nguyễn Văn An", sub: "Trưởng phòng · Phòng Tổng hợp" }} badge="nav">
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Phòng Tổng hợp", "Tự động hóa"]}
            title={flow.name}
            status={<>
              <div className="relative">
                <button className="inline-flex items-center gap-1 h-7 pl-1 pr-1.5 border border-line rounded-md bg-white [font-family:inherit] cursor-pointer hover:border-line-strong" type="button" aria-haspopup="listbox" aria-expanded={stOpen} aria-label={`Trạng thái luồng: ${stLabel}`} onClick={toggleSt}>
                  <span className={`${stChip} dot`}>{stLabel}</span>
                  <Icon d={IC.chevD} size={12} />
                </button>
                {stOpen ? (
                  <div className="absolute left-0 top-[calc(100%+4px)] z-40 w-48 p-1 border border-line rounded-lg bg-white shadow-pop flex flex-col gap-px" role="listbox" aria-label="Trạng thái luồng">
                    {(states || []).map((st) => (
                      <button key={st.label} className={`flex items-center gap-2 w-full px-2 py-1.5 border-0 rounded-md [font-family:inherit] text-left cursor-pointer ${st.on ? 'bg-primary-50' : 'bg-transparent hover:bg-hover'}`} type="button" role="option" aria-selected={st.on} onClick={st.pick}>
                        <span className="flex-1"><span className={`${st.chip} dot`}>{st.label}</span></span>
                        {st.on ? <Icon d={IC.check} size={14} className="text-primary" /> : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <span className="chip chip-plain font-mono">{flow.pack}</span>
            </>}
            meta={<span>Chạy với quyền <b>Nguyễn Văn An</b></span>}
            help={HELP}
            actions={<>
              <button className="btn" type="button"><Icon d={PLAY_D} />Chạy thử</button>
              <button className="btn primary" type="button">Xuất bản</button>
            </>}
          />
          <div className="grid grid-cols-[248px_minmax(0,1fr)_340px] gap-4 items-start">
            <nav className="border border-line rounded-lg bg-white p-1.5 flex flex-col" aria-label="Luồng của Bộ Giao việc">
              <div className="flex items-center gap-2 px-2 pt-1 pb-1.5">
                <h2 className={H}>Luồng của Bộ Giao việc</h2>
                <span className="ml-auto text-xs text-muted tabular-nums">{flowTotal}</span>
              </div>
              {(packs || []).map((g) => (
                <div key={g.code} className="flex flex-col gap-px">
                  <button className="flex gap-1.5 items-center w-full h-7 px-1.5 border-0 rounded-md bg-transparent [font-family:inherit] text-subtle cursor-pointer text-left hover:bg-hover" type="button" onClick={g.toggle} aria-expanded={g.open}>
                    <Icon d={g.open ? IC.chevD : IC.chevR} size={12} className="text-muted flex-none" />
                    <span className="text-xs text-strong font-semibold truncate min-w-0">{g.name}</span>
                    <span className="font-mono text-xs text-muted flex-none">{g.code}</span>
                    <span className="text-xs text-muted ml-auto flex-none tabular-nums">{g.count}</span>
                  </button>
                  {g.open ? (g.flows || []).map((f) => (
                    <button key={f.id} className={`flex flex-col gap-0.5 w-full py-1.5 pl-6 pr-2 border-0 rounded-md [font-family:inherit] text-left cursor-pointer ${f.on ? 'bg-primary-50' : 'bg-transparent hover:bg-hover'}`} type="button" onClick={f.pick} aria-current={f.on ? 'true' : undefined}>
                      <span className="flex gap-2 items-center">
                        <span className={`text-sm font-medium flex-1 min-w-0 ${f.on ? 'text-primary' : 'text-strong'}`}>{f.name}</span>
                        <span className={`w-1.5 h-1.5 rounded-full flex-none ${f.dot}`} title={f.st}><span className="sr-only">{f.st}</span></span>
                      </span>
                      <span className="text-xs text-muted">{f.trig}</span>
                      {f.on ? (
                        <>
                          <span className="text-xs text-muted">{f.last}</span>
                          <span className="text-xs text-success">{f.rate}</span>
                        </>
                      ) : null}
                    </button>
                  )) : null}
                </div>
              ))}
            </nav>
            <div className="relative border border-line rounded-lg bg-subtle-bg pt-3 pb-14 px-4 flex flex-col items-center min-h-215 overflow-hidden" role="region" aria-label="Sơ đồ luồng">
              <p className="self-stretch m-0 mb-4 text-sm text-subtle">{flow.sub}</p>
              {isNhac ? (
                <>
                  <Step label="Bắt đầu khi" n={nd.trig} tile="trig" d={I.clock} title="Theo lịch" sub="Mỗi 30 phút (phút 00 và 30) · giờ Việt Nam" grab={false} />
                  <Edge cls={edgeOf('e1').cls} onClick={edgeOf('e1').open} label="Thêm bước sau Theo lịch" />
                  <Step label="Chỉ tiếp tục khi" n={nd.cond} tile="flow" d={I.filter} title="Đúng giờ nhắc của đơn vị" sub="Cài đặt gói · Phòng Tổng hợp: 07:00" />
                  <Edge cls={edgeOf('e2').cls} onClick={edgeOf('e2').open} label="Thêm bước sau điều kiện" />
                  <Step label="Sau đó" n={nd.find} tile="plain" d={I.search} title={<>Tìm dòng · <SvcPill>Việc cần nhắc</SvcPill></>} sub="Dịch vụ dùng chung · 4 việc ở lần thử" />
                  <Edge cls={edgeOf('e3').cls} onClick={edgeOf('e3').open} label="Thêm bước sau Tìm dòng" />
                  <div className="border border-dashed border-primary-200 rounded-lg bg-primary-50/40 pt-3 pb-4 px-4 flex flex-col items-center" role="group" aria-label="Vòng lặp">
                    <Step label="Với mỗi mục" n={nd.loop} tile="flow" d={I.loop} title="Lặp qua từng việc" sub="GV-0138, GV-0136, GV-0141, GV-0139" />
                    <Edge cls={edgeOf('e4').cls} onClick={edgeOf('e4').open} label="Thêm bước trong vòng lặp" />
                    <Step label="Sau đó" n={nd.router} tile="flow" d="M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6M18 3v4M6 21v-4" title="Rẽ theo Tình trạng thời hạn" sub="1 trong 2 nhánh" />
                    <span className={LINE_B + ' h-4'} />
                    <div className="relative flex gap-4 items-start">
                      <span className="absolute top-0 left-[25%] right-[25%] h-px bg-line-strong" />
                      <div className="flex flex-col items-center">
                        <span className={LINE_B + ' h-4'} />
                        <Step label="Nếu là Quá hạn" labelCls="text-error" n={nd.zalo1} tile="zalo" d={I.msg} title="Gửi thông báo" sub="Ứng dụng + Zalo · “Quá hạn n ngày”" />
                      </div>
                      <div className="flex flex-col items-center">
                        <span className={LINE_B + ' h-4'} />
                        <Step label="Nếu không (Sắp hết thời lượng)" labelCls="text-warning" n={nd.zalo2} tile="zalo" d={I.msg} title="Gửi thông báo" sub="Ứng dụng + Zalo · “Còn n ngày”" />
                      </div>
                    </div>
                    <span className={LINE_B + ' h-4'} />
                    <Step label="Sau đó" n={nd.upd} tile="plain" d={I.edit} title="Sửa dòng" sub="Nhắc gần nhất = hôm nay" />
                  </div>
                  <Edge cls={edgeOf('e5').cls} onClick={edgeOf('e5').open} label="Thêm bước sau vòng lặp" />
                  <Step label="Nếu đơn vị dùng gói Dự án" n={nd.duan} tile="plain" d={I.search} title={<>Tìm dòng · <SvcPill>Dự án cần nhắc</SvcPill></>} sub="Dịch vụ của gói Dự án · 1 việc chi tiết ở lần thử" />
                  <Edge cls={edgeOf('e6').cls} onClick={edgeOf('e6').open} label="Thêm bước sau Tìm dòng dự án" />
                  <Step label="Sau đó" n={nd.duanmsg} tile="zalo" d={I.msg} title="Gửi thông báo" sub="Chủ trì dự án · Ứng dụng + Zalo" />
                  <Edge cls={edgeOf('e7').cls} onClick={edgeOf('e7').open} label="Thêm bước cuối" tail={false} />
                </>
              ) : null}
              {isSimple ? (
                <>
                  {(simpleNodes || []).map((n) => (
                    <Fragment key={n.key}>
                      <Step label={n.lab} n={n.n} tile={n.tile} d={n.d} title={n.title} sub={n.sub} grab={n.grab} />
                      <Edge cls={edgeOf(n.key).cls} onClick={edgeOf(n.key).open} label={`Thêm bước sau ${n.title}`} tail={!n.last} />
                    </Fragment>
                  ))}
                </>
              ) : null}
              {menuOpen ? (
                <div className="absolute right-4 top-24 w-76 border border-line rounded-lg bg-white shadow-pop p-2 flex flex-col gap-px z-[3]" role="dialog" aria-label="Thêm bước">
                  <div className="flex items-center gap-2 pl-1 pb-1.5">
                    <b className="flex-1 text-sm font-semibold text-strong">Thêm bước</b>
                    <button className="icon-btn" type="button" aria-label="Đóng" onClick={closeMenu}><Icon d={IC.x} size={14} /></button>
                  </div>
                  {(menu || []).map((mg) => (
                    <Fragment key={mg.label}>
                      <div className="nav-label pt-2 pb-0.5 px-2">{mg.label}</div>
                      {(mg.items || []).map((m) => (
                        <button key={m.name} className={m.cls} type="button" aria-disabled={m.off || undefined} title={m.tip || undefined}>
                          <span className="truncate">{m.name}</span>
                          {m.why ? <span className="ml-auto text-xs whitespace-nowrap">{m.why}</span> : null}
                        </button>
                      ))}
                    </Fragment>
                  ))}
                </div>
              ) : null}
            </div>
            <aside className="border border-line rounded-lg bg-white p-4 flex flex-col gap-3" aria-label="Bảng bên">
              <div className="segmented" role="tablist" aria-label="Bảng bên">
                <button className={isNode ? 'on' : ''} type="button" role="tab" aria-selected={isNode} onClick={showNode}>Bước đang chọn</button>
                <button className={isHistory ? 'on' : ''} type="button" role="tab" aria-selected={isHistory} onClick={showHistory}><Icon d={HIST_D} size={14} />Lịch sử chạy</button>
              </div>
              {isNode ? (
                <>
                  <div><span className="block text-xs text-muted">{node.kind}</span><h2 className={H}>{node.title}</h2></div>
                  <div className="tabs" role="tablist" aria-label="Cài đặt bước">
                    {(tabs || []).map((t) => (
                      <button key={t.label} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                    ))}
                  </div>
                  {tabCfg ? (
                    <>
                      {(node.fields || []).map((x) => (
                        <div key={x.k} className="af m-0">
                          <span className="af-label">{x.k}</span>
                          {x.isText ? <div className={BOX}>{x.v}</div> : null}
                          {x.isCode ? <div className={CODE}>{x.v}</div> : null}
                          {x.isPills ? (
                            <div className={BOX}>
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
                        <div className="segmented" role="radiogroup" aria-label="Khi lỗi">
                          <button type="button" role="radio" aria-checked="false">Dừng luồng</button>
                          <button className="on" type="button" role="radio" aria-checked="true">Thử lại</button>
                        </div>
                      </div>
                      <label className="af m-0">
                        <span className="af-label">Số lần thử lại</span>
                        <input className="input" defaultValue="3 lần, cách nhau 5 phút" readOnly />
                      </label>
                      <label className="af m-0">
                        <span className="af-label">Một kênh lỗi</span>
                        <input className="input" defaultValue="Vẫn gửi các kênh còn lại, ghi lỗi theo người nhận × kênh" readOnly />
                      </label>
                      <p className="text-xs text-muted m-0">Lỗi 5 lần chạy liên tiếp thì hệ thống tắt luồng (Bị hệ thống tắt) và báo người quản lý gói.</p>
                    </>
                  ) : null}
                  {tabTest ? (
                    <>
                      <div className="flex flex-col gap-1.5 items-start">
                        <button className="btn" type="button"><Icon d={PLAY_D} />Chạy thử bước này</button>
                        <p className="text-xs text-muted m-0">Chạy thử không gửi thật: tin chỉ ghi vào nhật ký thử.</p>
                      </div>
                      <div className="border-t border-line pt-3">
                        <div className="flex items-center justify-between gap-2"><b className="text-sm font-semibold text-strong tabular-nums">Lần thử 04/12 10:15</b><Badge tone="ok">Thành công</Badge></div>
                        <dl className="kv plain mt-1 mb-0 mx-0">
                          {(node.sample || []).map((x) => (
                            <div key={x.k}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                          ))}
                        </dl>
                      </div>
                    </>
                  ) : null}
                </>
              ) : null}
              {isHistory ? (
                <>
                  <div className="flex items-center justify-between gap-2"><h2 className={H}>Lịch sử chạy</h2><span className="text-xs text-muted">{flow.rate}</span></div>
                  <ul className="m-0 p-0 list-none flex flex-col gap-px -mx-2">
                    {(runs || []).map((r) => (
                      <li key={r.id}>
                        <button className={`flex items-start gap-3 w-full px-2 py-1.5 border-0 rounded-md [font-family:inherit] text-left cursor-pointer ${r.on ? 'bg-primary-50' : 'bg-transparent hover:bg-hover'}`} type="button" onClick={r.pick} aria-pressed={r.on}>
                          <span className="flex-1 min-w-0"><span className="block text-sm font-medium text-strong tabular-nums">{r.at}</span><span className="block text-xs text-muted">{r.note}</span></span>
                          <span className={r.chip}>{r.st}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-line pt-3">
                    <h3 className={H + ' mb-1'}>Từng bước của lần {run.at}</h3>
                    <ol className="m-0 p-0 list-none">
                      {(run.steps || []).map((st, i) => (
                        <li key={i} className="flex items-center gap-2.5 py-1.5 border-t border-line first:border-t-0">
                          <span className="w-4 text-xs text-muted tabular-nums text-right">{i + 1}</span>
                          <span className="flex-1 min-w-0 text-sm">{st.n}</span>
                          <span className={st.chip}>{st.st}</span>
                        </li>
                      ))}
                    </ol>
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
