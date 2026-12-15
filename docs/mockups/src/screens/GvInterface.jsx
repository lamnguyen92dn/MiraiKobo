import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, Tip, HelpTip, Modal, Toast, Icon, IC } from "../shared/ui.jsx";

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
const ROLE6 = { lead: 'ld', staff: 'cv', dir: 'gd' };
const WHO_BY = { lead: who6(WHO6.ld), staff: who6(WHO6.cvHa), dir: who6(WHO6.gd) };
const noop = () => {};
// Tình trạng thời hạn → lớp chip.
const TT = { 'Bình thường': 'chip chip-ok', 'Sắp hết thời lượng': 'chip chip-warn', 'Quá hạn': 'chip chip-err', 'Hoàn thành muộn': 'chip chip-err', 'Đã kết thúc': 'chip chip-plain' };
// Phần của vành khuyên: nhãn, lớp nét SVG, lớp ô chú giải.
const SLICE = [['Hoàn thành', 'stroke-success', 'bg-success'], ['Đang thực hiện', 'stroke-primary', 'bg-primary'], ['Chờ duyệt hoàn thành', 'stroke-warning-solid', 'bg-warning-solid'], ['Chờ duyệt', 'stroke-primary-200', 'bg-primary-200'], ['Nháp', 'stroke-faint', 'bg-faint'], ['Đã hủy', 'stroke-line-strong', 'bg-line-strong']];
const QL = ['Duyệt công việc', 'Điều chỉnh công việc', 'Hoàn thành công việc', 'Gia hạn công việc', 'Phê duyệt dự án', 'Hoàn thành việc chi tiết', 'Xét duyệt phiếu KNL', 'Duyệt K'];
// Khung của một phần tử trên trang; đầu khung px-4 py-3.
const PANEL = 'border border-line rounded-lg bg-white min-w-0 h-full flex flex-col';
const PH = 'flex items-center gap-2 px-4 py-3 border-b border-line';
const H = 'm-0 text-sm font-semibold text-strong';
// Thanh phần trăm nằm ngang và phần đã đạt.
const BAR = 'h-1.5 rounded-full bg-sunken overflow-hidden flex-1 min-w-10';
const BAR_I = 'block h-full rounded-full';
// Ô nhập nhiều dòng.
const TA = 'min-h-13.5 leading-[1.5] py-1.75 whitespace-normal h-auto';
// Danh sách khóa–giá trị hai cột.
const KVG = 'grid gap-y-1.5 gap-x-3 m-0 [&_dt]:text-muted [&_dd]:m-0 [&_dd]:text-fg [&_dd]:min-w-0';
// Nhãn tên phần tử đang chọn, nằm trên góc trái phần tử (chế độ sửa).
const ETOOL = 'absolute -top-6.5 left-0 flex gap-1 items-center h-6 bg-primary text-white rounded-t-md px-1.5 text-xs z-[3] whitespace-nowrap';
const ETOOL_BTN = 'w-5 h-5 inline-flex items-center justify-center p-0 border-0 rounded-sm bg-transparent text-white cursor-pointer hover:bg-primary-hover';
const ETYPE = 'absolute right-2 -top-2.5 text-xs bg-white border border-line-strong rounded-full px-1.5 text-muted z-[2]';
const D = {
  pen: 'M4 20h4L20 8l-4-4L4 16zM14 6l4 4',
  grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  up: 'M12 19V5M5 12l7-7 7 7',
  down: 'M12 5v14M19 12l-7 7-7-7',
  desk: 'M3 5h18v11H3zM8 20h8M12 16v4',
  phone: 'M7 3h10v18H7zM11 18h2',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeOff: 'M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.4 5.2A10 10 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.2 6.2C4.2 7.6 2.8 9.6 2 12c1 2.5 5 7 10 7 1.6 0 3.1-.4 4.4-1.1',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'
};
// Bọc một phần tử của trang: khi sửa trang thì chọn được, có nhãn tên và loại.
function El({ e, editing, move, className = '', children }) {
  const props = editing ? { role: 'button', tabIndex: 0, 'aria-label': `Chọn phần tử ${e.name}`, 'aria-pressed': e.on, onClick: e.pick, onKeyDown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); e.pick(); } } } : {};
  return (
    <div className={`${e.cls} ${className}`} {...props}>
      {e.on ? (
        <div className={ETOOL}>
          <Icon d={D.grip} size={12} stroke={2.6} />
          <span className="px-0.5">{e.name}</span>
          {move ? (
            <>
              <button className={ETOOL_BTN} type="button" aria-label="Chuyển lên"><Icon d={D.up} size={12} /></button>
              <button className={ETOOL_BTN} type="button" aria-label="Chuyển xuống"><Icon d={D.down} size={12} /></button>
            </>
          ) : null}
        </div>
      ) : null}
      {editing ? <span className={ETYPE}>{e.type}</span> : null}
      {children}
    </div>
  );
}
// Khung mờ của phần tử ẩn với vai trò đang xem (chỉ ở chế độ sửa).
function Ghost({ e, className = '' }) {
  return (
    <button className={`${e.ghostCls} ${className}`} type="button" onClick={e.pick} aria-pressed={e.on}>
      <Icon d={D.eyeOff} size={14} />{e.ghostText}
    </button>
  );
}
const ROLE_LBL = { lead: 'Lãnh đạo', staff: 'Chuyên viên', dir: 'Giám đốc' };
const V = {
  lead: {
    name: 'Nguyễn Văn An', scope: 'Phòng Tổng hợp · năm 2026', createLabel: 'Giao việc',
    kpis: [['Tổng công việc', '46', 'năm 2026', ''], ['Hoàn thành', '31', '67,4%', 'tk'], ['Đang thực hiện', '11', '23,9%', ''], ['Sắp hết thời lượng', '3', 'ngưỡng 25% của phòng', 'tw'], ['Quá hạn', '2', '4,3%', 'te'], ['Dự án đang triển khai', '2', 'DA-07, DA-09', '']],
    slices: [31, 11, 1, 1, 1, 1], donePct: '67,4%', doneOf: '31/46 việc',
    dueWhoHead: 'Chủ trì', dueMore: 'Xem trong Công việc',
    due: [['GV-0138', 'Rà soát quy chế chi tiêu nội bộ', 'Đỗ Văn Long', '30/11', 'Quá hạn', 'Quá hạn 4 ngày', '70%', false], ['GV-0136', 'Báo cáo an toàn vệ sinh lao động quý 4', 'Phạm Thu Hà', '03/12', 'Quá hạn', 'Quá hạn 1 ngày', '80%', true], ['GV-0139', 'Kiểm kê tài sản cuối năm', 'Lê Minh Tâm', '08/12', 'Sắp hết thời lượng', 'Sắp hết · còn 11%', '50%', false], ['GV-0141', 'Lập báo cáo tổng kết năm 2026', 'Phạm Thu Hà', '15/12', 'Sắp hết thời lượng', 'Sắp hết · còn 25%', '60%', false]],
    queueTitle: 'Công việc lãnh đạo cần xử lý', queue: [1, 0, 1, 1, 1, 2, 0, 3], queueReadOnly: false,
    knl: [['Tổng hợp – báo cáo', 38], ['Hành chính – văn thư', 24], ['An toàn lao động', 21], ['Nhân sự – đào tạo', 17]],
    staff: [['PH', 'Phạm Thu Hà', 4, 1, 1, 12, 92], ['ĐL', 'Đỗ Văn Long', 3, 1, 1, 10, 90], ['LT', 'Lê Minh Tâm', 4, 1, 0, 9, 100]],
    actions: [['Hủy việc', 'btn', 'cancel'], ['Xem hồ sơ gia hạn (1)', 'btn primary', 'req']],
    actionNote: 'Vai trò của bạn: Người giao', canApprove: true,
    rtabs: [['reports', 'Báo cáo tiến độ'], ['req', 'Hồ sơ của việc (1)']]
  },
  staff: {
    name: 'Phạm Thu Hà', scope: 'Chuyên viên · Phòng Tổng hợp · năm 2026', createLabel: 'Đề xuất công việc',
    kpis: [['Tổng công việc', '17', 'của tôi, năm 2026', ''], ['Hoàn thành', '12', '70,6%', 'tk'], ['Đang thực hiện', '4', '23,5%', ''], ['Sắp hết thời lượng', '1', 'GV-0141', 'tw'], ['Quá hạn', '1', 'GV-0136', 'te'], ['Dự án đang triển khai', '1', 'DA-07', '']],
    slices: [12, 4, 0, 0, 1, 0], donePct: '70,6%', doneOf: '12/17 việc',
    dueWhoHead: 'Vai trò', dueMore: 'Xem việc của tôi',
    due: [['GV-0136', 'Báo cáo an toàn vệ sinh lao động quý 4', 'Chủ trì', '03/12', 'Quá hạn', 'Quá hạn 1 ngày', '80%', true], ['GV-0141', 'Lập báo cáo tổng kết năm 2026', 'Chủ trì', '15/12', 'Sắp hết thời lượng', 'Sắp hết · còn 25%', '60%', false]],
    queueTitle: '', queue: [0, 0, 0, 0, 0, 0, 0, 0], queueReadOnly: false,
    knl: [['Tổng hợp – báo cáo', 52], ['An toàn lao động', 31], ['Hành chính – văn thư', 17]],
    staff: [['PH', 'Phạm Thu Hà', 4, 1, 1, 12, 92]],
    actions: [['Gửi báo cáo tuần', 'btn primary', 'form'], ['Báo hoàn thành', 'btn', 'done'], ['Xin gia hạn', 'btn opacity-50', 'ext', 'Đã có hồ sơ gia hạn đang chờ duyệt'], ['Đề nghị điều chỉnh', 'btn', 'none']],
    actionNote: 'Vai trò của bạn: Chủ trì', canApprove: false,
    rtabs: [['reports', 'Báo cáo tiến độ'], ['form', 'Gửi báo cáo tuần'], ['done', 'Báo hoàn thành'], ['req', 'Hồ sơ (1)']]
  },
  dir: {
    name: 'Trần Quốc Bảo', scope: 'Giám đốc · Công ty Demo (5 phòng) · năm 2026', createLabel: '',
    kpis: [['Tổng công việc', '212', 'toàn công ty', ''], ['Hoàn thành', '148', '69,8%', 'tk'], ['Đang thực hiện', '49', '23,1%', ''], ['Sắp hết thời lượng', '9', 'ở 5 phòng', 'tw'], ['Quá hạn', '6', '2,8%', 'te'], ['Dự án đang triển khai', '7', 'ở 4 phòng', '']],
    slices: [148, 49, 5, 4, 3, 3], donePct: '69,8%', doneOf: '148/212 việc',
    dueWhoHead: 'Phòng', dueMore: 'Xem tất cả 15',
    due: [['GV-0102', 'Kiểm định thiết bị đo đếm đợt 2', 'Phòng Kỹ thuật', '28/11', 'Quá hạn', 'Quá hạn 6 ngày', '75%', false], ['GV-0138', 'Rà soát quy chế chi tiêu nội bộ', 'Phòng Tổng hợp', '30/11', 'Quá hạn', 'Quá hạn 4 ngày', '70%', false], ['GV-0136', 'Báo cáo an toàn vệ sinh lao động quý 4', 'Phòng Tổng hợp', '03/12', 'Quá hạn', 'Quá hạn 1 ngày', '80%', true], ['GV-0150', 'Đối soát công nợ quý 4', 'Phòng Kế toán', '07/12', 'Sắp hết thời lượng', 'Sắp hết · còn 10%', '55%', false], ['GV-0139', 'Kiểm kê tài sản cuối năm', 'Phòng Tổng hợp', '08/12', 'Sắp hết thời lượng', 'Sắp hết · còn 11%', '50%', false]],
    queueTitle: 'Hồ sơ đang chờ duyệt trong đơn vị', queue: [3, 1, 4, 2, 2, 5, 0, 8], queueReadOnly: true,
    knl: [['Tổng hợp – báo cáo', 29], ['An toàn lao động', 22], ['Hành chính – văn thư', 19], ['Nhân sự – đào tạo', 16], ['Pháp chế – quy chế', 14]],
    staff: [],
    actions: [], actionNote: '', canApprove: false,
    rtabs: [['reports', 'Báo cáo tiến độ'], ['req', 'Hồ sơ của việc (1)']]
  }
};
const UNITS = [['Phòng Tổng hợp', 46, 31, 11, 3, 2, 9], ['Phòng Kỹ thuật', 54, 37, 14, 2, 2, 6], ['Phòng Kinh doanh', 41, 30, 9, 1, 1, 4], ['Phòng Kế toán', 38, 27, 8, 2, 0, 3], ['Phòng An toàn', 33, 23, 7, 1, 1, 3], ['Tổng', 212, 148, 49, 9, 6, 25]];
const ALL = ['lead', 'staff', 'dir'];
const E = {
  hello: { page: 'ov', type: 'Tiêu đề', name: 'Lời chào', src: ['Người xem'], srcNote: 'Người đang xem, đơn vị đang chọn và khoảng ngày của trang.', roles: ALL, cond: '', events: [] },
  acts: { page: 'ov', type: 'Nút', name: 'Nút tạo công việc', src: [], srcNote: "Nhãn: if(user_role() = 'Lãnh đạo', 'Giao việc', 'Đề xuất công việc')", roles: ['lead', 'staff'], cond: "user_role() != 'Giám đốc'", events: [['Khi bấm', 'Mở biểu mẫu', 'Lãnh đạo: “Giao việc” · Chuyên viên: “Đề xuất công việc”']] },
  kpi: { page: 'ov', type: 'Số liệu × 6', name: 'Hàng KPI', src: ['Đếm công việc theo tình trạng'], srcNote: 'Đếm dòng bảng Công việc theo Trạng thái và ƒ Tình trạng thời hạn, lọc theo khoảng ngày của trang.', roles: ALL, cond: '', events: [['Khi bấm thẻ', 'Mở trang', 'Công việc, lọc theo thẻ được bấm']] },
  donut: { page: 'ov', type: 'Biểu đồ vành khuyên', name: 'Tình hình công việc', src: ['Đếm công việc theo tình trạng'], srcNote: 'Giữa vòng: Hoàn thành / Tổng.', roles: ALL, cond: '', events: [['Khi bấm phần', 'Mở trang', 'Công việc, lọc theo Trạng thái của phần đó']] },
  due: { page: 'ov', type: 'Danh sách', name: 'Việc sắp và quá hạn', src: ['Việc cần nhắc'], srcNote: 'Dịch vụ dùng chung · cũng dùng ở luồng “Nhắc hạn”.', roles: ALL, cond: '', events: [['Khi bấm dòng', 'Mở trang', 'Chi tiết công việc, tham số Mã = dòng › Mã']] },
  queue: { page: 'ov', type: 'Nhiều thẻ', name: 'Công việc lãnh đạo cần xử lý', src: ['Hồ sơ chờ tôi duyệt'], srcNote: 'Đếm hồ sơ đang chờ theo loại hồ sơ.', roles: ['lead', 'dir'], cond: "user_role() != 'Chuyên viên'", events: [['Khi bấm thẻ', 'Mở trang', 'Hồ sơ chờ duyệt, lọc theo loại hồ sơ']] },
  knl: { page: 'ov', type: 'Biểu đồ thanh', name: 'Theo khung năng lực', src: ['Phân bổ KNL theo việc'], srcNote: 'Tổng hợp bảng con Phân bổ KNL của các việc trong phạm vi người xem.', roles: ALL, cond: '', events: [] },
  staff: { page: 'ov', type: 'Bảng', name: 'Công việc theo nhân sự', src: ['Công việc theo nhân sự'], srcNote: 'Tổng hợp dòng bảng Công việc, nhóm theo Chủ trì.', roles: ['lead', 'staff'], cond: "user_role() != 'Giám đốc'", events: [['Khi bấm dòng', 'Mở trang', 'Công việc, lọc Chủ trì = dòng › Người']] },
  units: { page: 'ov', type: 'Bảng', name: 'Tổng hợp đơn vị', src: ['Tổng hợp đơn vị'], srcNote: 'Dịch vụ gom theo cây đơn vị của lõi (Công ty Demo › các phòng).', roles: ['dir'], cond: "user_role() = 'Giám đốc'", events: [['Khi bấm dòng', 'Mở trang', 'Tổng quan của phòng đó, chỉ xem']] },
  dhead: { page: 'dt', type: 'Tiêu đề', name: 'Đầu trang công việc', src: ['Công việc theo mã'], srcNote: 'Đọc dòng Công việc có Mã = tham số trang.', roles: ALL, cond: '', events: [] },
  dstrip: { page: 'dt', type: 'Nhóm nút', name: 'Dải nút thao tác', src: ['Công việc theo mã'], srcNote: 'Mỗi nút có điều kiện hiển thị riêng.', roles: ALL, cond: '', events: [['Khi bấm “Gửi báo cáo tuần”', 'Mở biểu mẫu', '“Báo cáo tuần”, đích dòng'], ['Khi bấm “Báo hoàn thành”', 'Mở biểu mẫu', '“Báo hoàn thành”, đích hồ sơ'], ['Khi bấm “Xin gia hạn”', 'Mở biểu mẫu', '“Xin gia hạn”, đích hồ sơ']],
    rules: [['Gửi báo cáo tuần', "is_member(field('Chủ trì'), field('Phối hợp')) and field('Trạng thái') = 'Đang thực hiện'"], ['Báo hoàn thành', "user() = field('Chủ trì') and field('Trạng thái') = 'Đang thực hiện'"], ['Xin gia hạn (khóa)', "user() = field('Chủ trì') · khóa khi count(Hồ sơ đang chờ, loại = 'Gia hạn') > 0"], ['Đề nghị điều chỉnh', "user() = field('Chủ trì')"], ['Hủy việc', "user() = field('Người giao')"], ['Xem hồ sơ gia hạn', "user_role() = 'Lãnh đạo' and field('Hồ sơ đang chờ') > 0"]] },
  dinfo: { page: 'dt', type: 'Thông tin', name: 'Thông tin chung', src: ['Công việc theo mã'], srcNote: '10 trường của dòng, gồm trường công thức và tra cứu.', roles: ALL, cond: '', events: [] },
  dextra: { page: 'dt', type: 'Thông tin', name: 'Trường bổ sung', src: ['Công việc theo mã'], srcNote: 'Trường bổ sung theo Loại việc của dòng.', roles: ALL, cond: "field('Loại việc › Trường bổ sung') không rỗng", events: [] },
  dknl: { page: 'dt', type: 'Lưới', name: 'Phân bổ KNL', src: ['Phân bổ KNL của việc'], srcNote: 'Bảng con Phân bổ KNL, lọc theo việc đang xem.', roles: ALL, cond: '', events: [] },
  dright: { page: 'dt', type: 'Thẻ', name: 'Báo cáo và hồ sơ', src: ['Báo cáo tuần của việc', 'Hồ sơ của việc'], srcNote: 'Thẻ “Gửi báo cáo tuần”, “Báo hoàn thành”: chủ trì · thẻ Hồ sơ: người gửi và người duyệt.', roles: ALL, cond: '', events: [['Khi gửi', 'Gửi biểu mẫu', '“Báo cáo tuần” → thêm dòng bảng Báo cáo tuần'], ['Khi gửi', 'Gửi biểu mẫu', '“Báo hoàn thành” → tạo hồ sơ Hoàn thành công việc']] }
};
const INFO = [['Loại việc', 'Báo cáo định kỳ'], ['Đơn vị', 'Phòng Tổng hợp'], ['Ưu tiên', 'Cao'], ['Chủ trì', 'Phạm Thu Hà'], ['Phối hợp', 'Lê Minh Tâm'], ['Người giao', 'Nguyễn Văn An'], ['Bắt đầu – Hạn', '15/11/2026 – 03/12/2026'], ['ƒ Tình trạng thời hạn', 'Quá hạn · ƒ Số ngày trễ = 1'], ['Số lần gia hạn', '0'], ['Dự án', '—']];
const EXTRA = [['Kỳ báo cáo', 'Quý 4/2026'], ['Nơi nhận', 'Tổng công ty, gửi qua eOffice'], ['Mẫu báo cáo', 'Mẫu 01/ATVSLĐ']];
const KNLR = [['Tổng hợp – báo cáo', '60%', '0%', ''], ['An toàn lao động', '40%', '100%', ''], ['Tổng', '100%', '100%', 'font-weight: 600; color: #0f6b4e;']];
const REPORTS = [['30/11–06/12', 'Phạm Thu Hà', 'Chờ rà soát', 'chip chip-warn', 'Xong dự thảo lần 2, đã gửi Phòng An toàn góp ý. Còn chờ số liệu tháng 11.', 'Tiến độ cá nhân 80% · gửi 03/12 16:40'], ['23/11–29/11', 'Phạm Thu Hà', 'Đã rà soát', 'chip chip-ok', 'Tổng hợp số liệu tai nạn, sự cố 10 tháng.', 'Tiến độ cá nhân 60% · Nguyễn Văn An rà soát 30/11'], ['23/11–29/11', 'Lê Minh Tâm', 'Đã rà soát', 'chip chip-ok', 'Gửi kết quả huấn luyện ATVSLĐ các đợt.', 'Phối hợp · rà soát 30/11'], ['16/11–22/11', 'Phạm Thu Hà', 'Đã rà soát', 'chip chip-ok', 'Lập đề cương, xin số liệu các phòng.', 'Tiến độ cá nhân 25% · rà soát 23/11']];
const WFIELDS = [['Nội dung báo cáo', 'Hoàn thiện số liệu tai nạn, sự cố quý 4; tổng hợp kết quả huấn luyện ATVSLĐ.', 'input ' + TA], ['Kết quả đạt được', 'Xong dự thảo lần 2, đã gửi Phòng An toàn góp ý.', 'input ' + TA], ['Tiến độ cá nhân', '80%', 'input'], ['Khó khăn / vướng mắc', 'Phòng An toàn gửi số liệu tháng 11 chậm.', 'input'], ['Đề xuất / kiến nghị', 'Gia hạn tới 10/12 (đã gửi hồ sơ GH-0034).', 'input'], ['Tệp đính kèm', 'BC_ATVSLD_Q4_duthao2.docx', 'input']];
const STARS = ['Rất chưa đạt', 'Chưa đạt', 'Đạt', 'Tốt', 'Rất tốt'];
const fmtPct = (p) => p + '%';

const HELP = (
  <>
    <h3>Hai trang của gói Giao việc</h3>
    <p><b>Tổng quan</b>: công việc, hạn và hồ sơ chờ duyệt trong phạm vi của người xem. <b>Chi tiết công việc</b>: tiến độ, báo cáo tuần và hồ sơ của một công việc, mở bằng tham số Mã. Cả hai trang dựng bằng trình dựng trang, không viết mã.</p>
    <h3>Xem trước với vai trò</h3>
    <p>Lãnh đạo, Chuyên viên và Giám đốc thấy ba bản khác nhau của cùng trang; dữ liệu theo quyền người xem. Thanh bên và khối người dùng đổi theo vai trò.</p>
    <h3>Sửa trang</h3>
    <ul>
      <li>Chỉ đơn vị có quyền Quản lý gói thấy nút Sửa trang.</li>
      <li>Chọn một phần tử để xem nguồn dữ liệu, điều kiện hiển thị và sự kiện. Phần tử ẩn với vai trò đang xem hiện thành khung mờ.</li>
      <li>Bản đang sửa tách bản người dùng thấy; Xuất bản lưu ảnh chụp và khôi phục được.</li>
    </ul>
    <h3>Hiển thị chỉ để gọn giao diện</h3>
    <p>Quyền dữ liệu do máy chủ quyết định, trang chạy với quyền người xem. Phần tử ẩn thì trình duyệt không nhận dữ liệu của nó.</p>
  </>
);

function useGvInterface() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const page = s.page || 'ov';
  const role = s.role || 'lead';
  const editing = !!s.edit;
  const R = V[role];
  const selMap = s.selMap || {};
  const selId = selMap[page] || (page === 'ov' ? 'due' : 'dstrip');
  const pick = (id) => editing ? () => setState({ selMap: { ...selMap, [page]: id } }) : noop;
  const el = {};
  Object.keys(E).forEach((id) => {
    const d = E[id];
    const visible = d.roles.includes(role);
    const on = editing && id === selId;
    el[id] = {
      show: visible, on, ghost: editing && !visible,
      // Khi sửa trang, phần tử có viền chấm (đang chọn: viền liền xanh); phần tử ẩn với vai trò hiện khung mờ.
      cls: editing ? 'relative min-w-0 rounded-lg outline-offset-3 cursor-pointer ' + (on ? 'outline-2 outline-primary' : 'outline-1 outline-dashed outline-line-strong hover:outline-primary-200') : 'relative min-w-0',
      ghostCls: 'flex gap-2 items-center w-full min-h-11 py-2 px-3.5 rounded-lg bg-subtle-bg [font-family:inherit] text-xs text-left cursor-pointer ' + (on ? 'border-2 border-primary text-primary' : 'border border-dashed border-line-strong text-muted'),
      ghostText: 'Ẩn với vai trò ' + ROLE_LBL[role] + ' · ' + d.name,
      name: d.name, type: d.type, pick: pick(id)
    };
  });
  const total = R.slices.reduce((a, b) => a + b, 0);
  let acc = 0;
  const arcs = [];
  R.slices.forEach((n, i) => { if (!n) return; const len = n / total * 100; arcs.push({ cls: SLICE[i][1], dash: `${len.toFixed(2)} ${(100 - len).toFixed(2)}`, off: (25 - acc).toFixed(2) }); acc += len; });
  const openDetail = () => setState({ page: 'dt' });
  const rtabIds = R.rtabs.map((t) => t[0]);
  const rtab = rtabIds.includes(s.rtab) ? s.rtab : rtabIds[0];
  const stars = s.stars || 4;
  const sd = E[selId];
  const selVisible = sd.roles.includes(role);
  const isOv = page === 'ov';
  return {
    nav: gvNav(isOv ? 'gvdash' : 'gvtask', ROLE6[role]), who: WHO_BY[role],
    title: isOv ? 'Tổng quan Giao việc' : 'Chi tiết công việc',
    pages: [['ov', 'Tổng quan'], ['dt', 'Chi tiết công việc']].map(([id, label]) => ({ id, label, on: id === page, pick: () => setState({ page: id }) })),
    roles: ALL.map((id) => ({ label: ROLE_LBL[id], on: id === role, pick: () => setState({ role: id, ext: false, cancel: false, cancelDone: false, toast: false }) })),
    editing, editLabel: editing ? 'Xong' : 'Sửa trang',
    toggleEdit: () => setState({ edit: !editing }),
    editHint: isOv ? 'Chọn phần tử để chỉnh thuộc tính' : 'Tham số trang: Mã = GV-0136',
    srcCount: isOv ? '6' : '4',
    device: s.device || 'desk', setDesk: () => setState({ device: 'desk' }), setPhone: () => setState({ device: 'phone' }),
    gridCls: editing ? 'grid grid-cols-[minmax(0,1fr)_300px] gap-4 items-start' : 'grid grid-cols-1',
    isOverview: isOv, isDetail: !isOv,
    el,
    helloCls: el.acts.show || el.acts.ghost ? 'col-span-4' : 'col-span-6',
    knlCls: el.queue.show || el.queue.ghost ? 'col-span-3' : 'col-span-6',
    whoW: editing ? 'w-24' : (role === 'dir' ? 'w-34' : 'w-30'),
    dueW: editing ? ['w-17', 'w-12', 'w-32', 'w-16'] : ['w-20', 'w-14', 'w-36', 'w-16'],
    view: {
      name: R.name, scope: R.scope, createLabel: R.createLabel,
      kpis: R.kpis.map(([l, n, sub, tone]) => ({ l, n, s: sub, href: editing ? '#' : '#/GvData', nCls: { tw: 'text-warning', te: 'text-error', tk: 'text-success' }[tone] || 'text-strong' })),
      arcs, donePct: R.donePct, doneOf: R.doneOf,
      legend: SLICE.map(([l, , sw], i) => ({ l, n: String(R.slices[i]), sw })),
      dueWhoHead: R.dueWhoHead, dueMore: R.dueMore,
      due: R.due.map(([ma, ten, who, han, tt, ttText, pct, hasExt]) => ({ ma, ten, who, han, ttText, pct, hasExt, chip: TT[tt], open: editing ? noop : (ma === 'GV-0136' ? openDetail : noop) })),
      queueTitle: R.queueTitle, queueReadOnly: R.queueReadOnly,
      queueTotal: R.queue.reduce((a, b) => a + b, 0) + ' hồ sơ',
      queue: QL.map((l, i) => ({ l, n: String(R.queue[i]), zero: R.queue[i] === 0 })),
      knl: R.knl.map(([l, p]) => ({ l, p: fmtPct(p), w: p + '%' })),
      staff: R.staff.map(([ini, name, dang, sap, qua, ht, rate]) => ({ ini, name, dang: String(dang), sap: String(sap), qua: String(qua), ht: String(ht), rate: rate + '%', w: rate + '%', sapCls: sap ? 'text-warning font-semibold' : '', quaCls: qua ? 'text-error font-semibold' : '' })),
      actions: R.actions.map(([l, cls, go, tip]) => ({ l, cls: go === 'ext' ? 'btn opacity-60' : cls, tip: tip || '', locked: go === 'ext', go: go === 'ext' ? () => setState({ ext: true }) : go === 'cancel' ? () => setState({ cancel: true, cancelErr: false, cancelDone: false }) : go === 'none' ? noop : () => setState({ rtab: go, ext: false }) })),
      noActions: R.actions.length === 0, actionNote: R.actionNote, canApprove: R.canApprove
    },
    units: UNITS.map(([n, t, ht, d, sp, q, h]) => ({ n, t: String(t), ht: String(ht), d: String(d), s: String(sp), q: String(q), h: String(h), total: n === 'Tổng', sapCls: sp ? 'text-warning' : '', quaCls: q ? 'text-error font-semibold' : '' })),
    extBlocked: !!s.ext && role === 'staff',
    cancelOpen: !!s.cancel && role === 'lead' && !s.cancelDone, cancelErr: !!s.cancelErr, cancelDone: !!s.cancelDone && role === 'lead',
    cancelReason: s.cancelReason || '',
    setCancelReason: (ev) => setState({ cancelReason: (ev && ev.target && typeof ev.target.value === 'string') ? ev.target.value : (s.cancelReason || ''), cancelErr: false }),
    closeCancel: () => setState({ cancel: false, cancelErr: false }),
    confirmCancel: () => { const r = (s.cancelReason || '').trim(); if (!r) { setState({ cancelErr: true }); return; } setState({ cancel: false, cancelDone: true, cancelErr: false, toast: true }); },
    toastOn: !!s.toast && !!s.cancelDone && role === 'lead', closeToast: () => setState({ toast: false }),
    info: INFO.map(([k, v]) => ({ k, v })),
    extra: EXTRA.map(([k, v]) => ({ k, v })),
    knlRows: KNLR.map(([k, a, b]) => ({ k, a, b, total: k === 'Tổng' })),
    rtabs: R.rtabs.map(([id, l]) => ({ id, l, on: id === rtab, pick: () => setState({ rtab: id }) })),
    rt: { reports: rtab === 'reports', form: rtab === 'form', done: rtab === 'done', req: rtab === 'req' },
    reports: REPORTS.map(([week, who, st, chip, text, meta]) => ({ week, who, st, chip, text, meta })),
    wfields: WFIELDS.map(([k, v, cls]) => ({ k, v, multi: cls.includes('min-h') })),
    stars: STARS.map((l, i) => ({ l, on: i < stars, sel: i + 1 === stars, pick: () => setState({ stars: i + 1 }) })),
    starText: stars + '/5 · ' + STARS[stars - 1],
    sel: {
      type: sd.type, name: sd.name,
      src: sd.src.map((t) => ({ t })), noSrc: sd.src.length === 0, srcNote: sd.srcNote,
      roles: ALL.map((id) => ({ l: ROLE_LBL[id], on: sd.roles.includes(id), cls: sd.roles.includes(id) ? 'chip chip-info' : 'chip chip-plain line-through' })),
      hasCond: !!sd.cond, cond: sd.cond,
      now: (selVisible ? 'Hiện' : 'Ẩn') + ' với vai trò ' + ROLE_LBL[role], visible: selVisible,
      hasRules: !!sd.rules, rules: (sd.rules || []).map(([b, c]) => ({ b, c })),
      events: sd.events.map(([on, act, d], i) => ({ i: String(i + 1), on, act, d })), noEvents: sd.events.length === 0
    }
  };
}

export default function GvInterface() {
  const { nav, who, title, pages, toggleEdit, editing, editLabel, roles, gridCls, srcCount, editHint, device, setDesk, setPhone, isOverview, el, helloCls, view, whoW, dueW, knlCls, units, isDetail, extBlocked, cancelOpen, cancelReason, setCancelReason, cancelErr, closeCancel, confirmCancel, cancelDone, toastOn, closeToast, info, extra, knlRows, rtabs, rt, reports, wfields, stars, starText, sel } = useGvInterface();
  return (
    <Shell nav={nav} who={who} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <PageHeader
            crumbs={isOverview ? ["Giao việc"] : ["Giao việc", ["Công việc", "#/GvData"]]}
            title={title}
            status={editing ? <Badge tone="info">Đang sửa bản nháp</Badge> : null}
            meta={isDetail ? <span>Mã <b>GV-0136</b></span> : null}
            help={HELP}
            actions={<>
              <span className="text-xs text-muted">Xem trước với</span>
              <div className="segmented" role="radiogroup" aria-label="Xem trước với vai trò">
                {(roles || []).map((r) => (
                  <button key={r.label} className={r.on ? 'on' : ''} type="button" role="radio" aria-checked={r.on} onClick={r.pick}>{r.label}</button>
                ))}
              </div>
              <button className="btn" type="button" onClick={toggleEdit} aria-pressed={editing}>{editing ? <Icon d={IC.check} /> : <Icon d={D.pen} />}{editLabel}</button>
            </>}
            tabs={
              <div className="tabs" role="tablist" aria-label="Trang của gói">
                {(pages || []).map((p) => (
                  <button key={p.id} className={p.on ? 'on' : ''} type="button" role="tab" aria-selected={p.on} onClick={p.pick}>{p.label}</button>
                ))}
              </div>
            }
          />
          {editing ? (
            <div className="flex gap-1 items-center py-1.5 px-2 border border-line rounded-lg bg-white mb-4" role="toolbar" aria-label="Trình dựng trang">
              <button className="btn ghost sm" type="button"><Icon d={IC.plus} size={14} />Phần tử</button>
              <button className="btn ghost sm bg-primary-50 text-primary" type="button" aria-pressed="true">Nguồn dữ liệu<span className="tabular-nums">· {srcCount}</span></button>
              <button className="btn ghost sm" type="button">Sự kiện</button>
              <span className="grow" />
              <span className="text-xs text-muted mr-2">{editHint}</span>
              <div className="inline-flex border border-line rounded-md overflow-hidden" role="group" aria-label="Khổ xem">
                <button className={`w-8 h-7 inline-flex items-center justify-center p-0 border-0 cursor-pointer ${device === 'desk' ? 'bg-primary-50 text-primary' : 'bg-white text-muted hover:bg-hover'}`} type="button" aria-label="Máy tính" aria-pressed={device === 'desk'} onClick={setDesk}><Icon d={D.desk} size={14} /></button>
                <button className={`w-8 h-7 inline-flex items-center justify-center p-0 border-0 border-l border-line cursor-pointer ${device === 'phone' ? 'bg-primary-50 text-primary' : 'bg-white text-muted hover:bg-hover'}`} type="button" aria-label="Điện thoại" aria-pressed={device === 'phone'} onClick={setPhone}><Icon d={D.phone} size={14} /></button>
              </div>
              <button className="btn sm primary ml-1" type="button">Xuất bản</button>
            </div>
          ) : null}
          <div className={gridCls}>
            <div className="min-w-0">
              {isOverview ? (
                <div className="grid grid-cols-6 gap-4 items-stretch">
                  {el.hello.show ? (
                    <El e={el.hello} editing={editing} move className={helloCls}>
                      <div className="py-0.5">
                        <h2 className="m-0 text-lg font-semibold text-strong">Chào buổi sáng, {view.name}</h2>
                        <p className="mt-0.5 mb-0 text-sm text-muted flex items-center gap-2 flex-wrap">
                          {view.scope}
                          <span className="chip chip-plain tabular-nums">01/01/2026 – 31/12/2026</span>
                        </p>
                      </div>
                    </El>
                  ) : null}
                  {el.acts.show ? (
                    <El e={el.acts} editing={editing} className="col-span-2 flex justify-end items-center">
                      <button className="btn primary" type="button"><Icon d={IC.plus} />{view.createLabel}</button>
                    </El>
                  ) : null}
                  {el.acts.ghost ? <Ghost e={el.acts} className="col-span-2" /> : null}
                  <El e={el.kpi} editing={editing} move className="col-span-6">
                    <div className="grid grid-cols-6 border border-line rounded-lg bg-white divide-x divide-line overflow-hidden">
                      {(view.kpis || []).map((k) => (
                        <a key={k.l} className="flex flex-col gap-0.5 p-3 min-w-0 no-underline text-inherit hover:bg-hover" href={k.href}>
                          <span className="text-xs text-muted truncate" title={k.l}>{k.l}</span>
                          <span className={`text-xl font-semibold tabular-nums leading-tight ${k.nCls}`}>{k.n}</span>
                          <span className="text-xs text-muted truncate">{k.s}</span>
                        </a>
                      ))}
                    </div>
                  </El>
                  <El e={el.donut} editing={editing} className="col-span-2">
                    <section className={PANEL} aria-label="Tình hình công việc">
                      <div className={PH}><h3 className={H}>Tình hình công việc</h3></div>
                      <div className="p-4 flex gap-4 items-center flex-wrap">
                        <div className="relative w-32 h-32 flex-none">
                          <svg viewBox="0 0 42 42" className="w-full h-full" aria-hidden="true">
                            <circle cx="21" cy="21" r="15.9155" fill="none" className="stroke-sunken" strokeWidth="4" />
                            {(view.arcs || []).map((a, i) => (
                              <circle key={i} cx="21" cy="21" r="15.9155" fill="none" className={a.cls} strokeWidth="4" strokeDasharray={a.dash} strokeDashoffset={a.off} />
                            ))}
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
                            <b className="text-lg font-semibold text-strong tabular-nums">{view.donePct}</b>
                            <span className="text-xs text-muted tabular-nums">{view.doneOf}</span>
                          </div>
                        </div>
                        <ul className="m-0 p-0 list-none flex flex-col gap-1 min-w-40 flex-1">
                          {(view.legend || []).map((x) => (
                            <li key={x.l} className="flex gap-2 items-center text-xs">
                              <i className={`w-2 h-2 rounded-sm inline-block flex-none ${x.sw}`} />
                              <span className="flex-1 truncate min-w-0">{x.l}</span>
                              <b className="font-semibold tabular-nums">{x.n}</b>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </section>
                  </El>
                  <El e={el.due} editing={editing} className="col-span-4">
                    <section className={PANEL} aria-label="Việc sắp và quá hạn">
                      <div className={PH}>
                        <h3 className={H + ' flex-1'}>Việc sắp và quá hạn</h3>
                        <a className="link text-xs" href="#/GvData">{view.dueMore}</a>
                      </div>
                      <table className="table small w-full table-fixed">
                        <colgroup><col className={dueW[0]} /><col /><col className={whoW} /><col className={dueW[1]} /><col className={dueW[2]} /><col className={dueW[3]} /></colgroup>
                        <thead>
                          <tr><th>Mã</th><th>Tên công việc</th><th>{view.dueWhoHead}</th><th>Hạn</th><th>Tình trạng thời hạn</th><th className="text-right">Tiến độ</th></tr>
                        </thead>
                        <tbody>
                          {(view.due || []).map((d) => (
                            <tr key={d.ma} className="clickable" onClick={d.open}>
                              <td className="font-mono text-xs text-muted">{d.ma}</td>
                              <td>
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <button className="p-0 border-0 bg-transparent [font-family:inherit] text-sm text-fg text-left cursor-pointer truncate min-w-0 hover:text-primary hover:underline" type="button" title={d.ten} onClick={(ev) => { ev.stopPropagation(); d.open(); }}>{d.ten}</button>
                                  {d.hasExt ? <span className="chip chip-warn flex-none">Gia hạn chờ duyệt</span> : null}
                                </div>
                              </td>
                              <td className="truncate">{d.who}</td>
                              <td className="tabular-nums">{d.han}</td>
                              <td><span className={d.chip}>{d.ttText}</span></td>
                              <td className="text-right tabular-nums">{d.pct}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </section>
                  </El>
                  {el.queue.show ? (
                    <El e={el.queue} editing={editing} className="col-span-3">
                      <section className={PANEL} aria-label={view.queueTitle}>
                        <div className={PH}>
                          <h3 className={H + ' flex-1'}>{view.queueTitle}</h3>
                          <span className="text-xs text-muted tabular-nums">{view.queueTotal}</span>
                        </div>
                        <div className="grid grid-cols-4 flex-1">
                          {(view.queue || []).map((q, i) => (
                            <a key={q.l} className={`flex flex-col gap-0.5 py-2.5 px-3 no-underline text-inherit min-w-0 hover:bg-hover ${i % 4 ? 'border-l border-line' : ''} ${i >= 4 ? 'border-t border-line' : ''}`} href="#/GvApprovals" aria-label={`${q.l}: ${q.n} hồ sơ`}>
                              <b className={`text-lg font-semibold tabular-nums leading-tight ${q.zero ? 'text-faint' : 'text-primary'}`}>{q.n}</b>
                              <span className={`text-xs leading-[1.3] ${q.zero ? 'text-muted' : 'text-subtle'}`}>{q.l}</span>
                            </a>
                          ))}
                        </div>
                        {view.queueReadOnly ? (
                          <p className="m-0 px-4 py-2 border-t border-line text-xs text-muted">Chỉ xem · hồ sơ do lãnh đạo từng phòng duyệt.</p>
                        ) : null}
                      </section>
                    </El>
                  ) : null}
                  {el.queue.ghost ? <Ghost e={el.queue} className="col-span-3" /> : null}
                  <El e={el.knl} editing={editing} className={knlCls}>
                    <section className={PANEL} aria-label="Phần trăm theo khung năng lực">
                      <div className={PH}><h3 className={H}>Phần trăm theo khung năng lực</h3></div>
                      <div className="p-4 flex flex-col gap-2.5">
                        {(view.knl || []).map((x) => (
                          <div key={x.l} className="grid grid-cols-[minmax(0,160px)_minmax(0,1fr)_40px] gap-3 items-center text-sm">
                            <span className="truncate min-w-0">{x.l}</span>
                            <span className={BAR}><i className={BAR_I + ' bg-primary'} style={{ width: x.w }} /></span>
                            <b className="text-right font-semibold tabular-nums">{x.p}</b>
                          </div>
                        ))}
                      </div>
                    </section>
                  </El>
                  {el.staff.show ? (
                    <El e={el.staff} editing={editing} className="col-span-6">
                      <section className={PANEL} aria-label="Công việc theo nhân sự">
                        <div className={PH}><h3 className={H}>Công việc theo nhân sự</h3></div>
                        <table className="table w-full table-fixed">
                          <colgroup><col /><col className="w-32" /><col className="w-40" /><col className="w-24" /><col className="w-28" /><col className="w-[28%]" /></colgroup>
                          <thead>
                            <tr><th>Nhân sự</th><th className="text-right">Đang thực hiện</th><th className="text-right">Sắp hết thời lượng</th><th className="text-right">Quá hạn</th><th className="text-right">Hoàn thành</th><th>Tỉ lệ hoàn thành đúng hạn</th></tr>
                          </thead>
                          <tbody>
                            {(view.staff || []).map((p) => (
                              <tr key={p.name} className="clickable">
                                <td>
                                  <span className="flex gap-2 items-center min-w-0">
                                    <span className="avatar w-7 h-7 text-xs">{p.ini}</span>
                                    <span className="truncate min-w-0">{p.name}</span>
                                  </span>
                                </td>
                                <td className="text-right tabular-nums">{p.dang}</td>
                                <td className={`text-right tabular-nums ${p.sapCls}`}>{p.sap}</td>
                                <td className={`text-right tabular-nums ${p.quaCls}`}>{p.qua}</td>
                                <td className="text-right tabular-nums">{p.ht}</td>
                                <td>
                                  <span className="flex gap-2 items-center">
                                    <span className={BAR}><i className={BAR_I + ' bg-success'} style={{ width: p.w }} /></span>
                                    <b className="text-xs font-semibold w-9 text-right tabular-nums">{p.rate}</b>
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </section>
                    </El>
                  ) : null}
                  {el.staff.ghost ? <Ghost e={el.staff} className="col-span-6" /> : null}
                  {el.units.show ? (
                    <El e={el.units} editing={editing} className="col-span-6">
                      <section className={PANEL} aria-label="Tổng hợp đơn vị">
                        <div className={PH}><h3 className={H + ' flex-1'}>Tổng hợp đơn vị</h3><span className="text-xs text-muted">Công ty Demo · 5 phòng</span></div>
                        <table className="table w-full table-fixed">
                          <colgroup><col /><col className="w-24" /><col className="w-28" /><col className="w-32" /><col className="w-40" /><col className="w-24" /><col className="w-36" /></colgroup>
                          <thead>
                            <tr><th>Phòng</th><th className="text-right">Tổng</th><th className="text-right">Hoàn thành</th><th className="text-right">Đang thực hiện</th><th className="text-right">Sắp hết thời lượng</th><th className="text-right">Quá hạn</th><th className="text-right">Hồ sơ chờ duyệt</th></tr>
                          </thead>
                          <tbody>
                            {(units || []).map((u) => (
                              <tr key={u.n} className={u.total ? 'bg-subtle-bg font-semibold' : 'clickable'}>
                                <td className={u.total ? 'text-strong' : 'font-medium text-strong'}>{u.n}</td>
                                <td className="text-right tabular-nums">{u.t}</td>
                                <td className="text-right tabular-nums">{u.ht}</td>
                                <td className="text-right tabular-nums">{u.d}</td>
                                <td className={`text-right tabular-nums ${u.sapCls}`}>{u.s}</td>
                                <td className={`text-right tabular-nums ${u.quaCls}`}>{u.q}</td>
                                <td className="text-right tabular-nums">{u.h}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </section>
                    </El>
                  ) : null}
                  {el.units.ghost ? <Ghost e={el.units} className="col-span-6" /> : null}
                </div>
              ) : null}
              {isDetail ? (
                <div className="flex flex-col gap-4">
                  <El e={el.dhead} editing={editing}>
                    <section className="border border-line rounded-lg bg-white p-4 flex items-center gap-6" aria-label="Đầu trang công việc">
                      <div className="flex-1 min-w-0">
                        <div className="flex gap-2 items-center flex-wrap">
                          <span className="font-mono text-xs text-muted">GV-0136</span>
                          {cancelDone ? <span className="chip chip-plain">Đã hủy</span> : <span className="chip chip-info">Đang thực hiện</span>}
                          <span className="chip chip-err">Quá hạn 1 ngày</span>
                          <span className="chip chip-warn">Hồ sơ gia hạn tới 10/12 đang chờ</span>
                        </div>
                        <h2 className="mt-1.5 mb-0.5 text-lg font-semibold text-strong">Báo cáo an toàn vệ sinh lao động quý 4</h2>
                        <p className="m-0 text-sm text-muted">Chủ trì <b className="font-medium text-fg">Phạm Thu Hà</b> · Phối hợp <b className="font-medium text-fg">Lê Minh Tâm</b> · Người giao <b className="font-medium text-fg">Nguyễn Văn An</b> · Hạn <b className="font-medium text-fg tabular-nums">03/12/2026</b></p>
                      </div>
                      <div className="w-44 flex-none">
                        <div className="flex justify-between text-xs"><span className="text-muted">Tiến độ</span><b className="font-semibold tabular-nums">80%</b></div>
                        <span className={BAR + ' block mt-1.5'}><i className={BAR_I + ' bg-primary w-[80%]'} /></span>
                      </div>
                    </section>
                  </El>
                  <El e={el.dstrip} editing={editing}>
                    <div className="flex gap-2 flex-wrap items-center">
                      {(view.actions || []).map((b) => (
                        b.locked ? (
                          <Tip key={b.l} content={b.tip}>
                            <button className={b.cls} type="button" aria-disabled="true" onClick={b.go}>{b.l}</button>
                          </Tip>
                        ) : (
                          <button key={b.l} className={b.cls} type="button" onClick={b.go}>{b.l}</button>
                        )
                      ))}
                      {view.noActions ? <span className="chip chip-plain">Chỉ xem</span> : null}
                      <span className="grow" />
                      <span className="text-xs text-muted">{view.actionNote}</span>
                    </div>
                    {extBlocked ? (
                      <p className="mt-2 mb-0 flex items-start gap-1.5 text-sm text-warning" role="alert">
                        <Icon d={IC.alert} size={15} className="flex-none mt-0.5" />
                        <span><b className="font-semibold">Không thể xin gia hạn.</b> Công việc này đã có hồ sơ gia hạn đang chờ duyệt (GH-0034, hạn mới đề xuất 10/12).</span>
                      </p>
                    ) : null}
                  </El>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-4 items-start">
                    <div className="flex flex-col gap-4 min-w-0">
                      <El e={el.dinfo} editing={editing}>
                        <section className={PANEL} aria-label="Thông tin chung">
                          <div className={PH}><h3 className={H}>Thông tin chung</h3></div>
                          <dl className={KVG + ' grid-cols-[150px_minmax(0,1fr)] text-sm p-4'}>
                            {(info || []).map((x) => (
                              <Fragment key={x.k}>
                                <dt>{x.k}</dt>
                                <dd>{x.v}</dd>
                              </Fragment>
                            ))}
                          </dl>
                        </section>
                      </El>
                      <El e={el.dextra} editing={editing}>
                        <section className={PANEL} aria-label="Trường bổ sung">
                          <div className={PH}><h3 className={H}>Trường bổ sung · Báo cáo định kỳ</h3></div>
                          <dl className={KVG + ' grid-cols-[150px_minmax(0,1fr)] text-sm p-4'}>
                            {(extra || []).map((x) => (
                              <Fragment key={x.k}>
                                <dt>{x.k}</dt>
                                <dd>{x.v}</dd>
                              </Fragment>
                            ))}
                          </dl>
                        </section>
                      </El>
                      <El e={el.dknl} editing={editing}>
                        <section className={PANEL} aria-label="Phân bổ khung năng lực">
                          <div className={PH}><h3 className={H + ' inline-flex items-center gap-1'}>Phân bổ khung năng lực<HelpTip>Mỗi người phân bổ đủ 100%.</HelpTip></h3></div>
                          <table className="table w-full table-fixed">
                            <thead>
                              <tr><th>Khung năng lực</th><th className="text-right w-32">Phạm Thu Hà</th><th className="text-right w-32">Lê Minh Tâm</th></tr>
                            </thead>
                            <tbody>
                              {(knlRows || []).map((x) => (
                                <tr key={x.k} className={x.total ? 'bg-subtle-bg font-semibold' : ''}>
                                  <td className={x.total ? 'text-strong' : ''}>{x.k}</td>
                                  <td className="text-right tabular-nums">{x.a}</td>
                                  <td className="text-right tabular-nums">{x.b}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </section>
                      </El>
                    </div>
                    <El e={el.dright} editing={editing}>
                      <section className={PANEL} aria-label="Báo cáo và hồ sơ">
                        <div className="tabs px-4" role="tablist" aria-label="Báo cáo và hồ sơ">
                          {(rtabs || []).map((t) => (
                            <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.l}</button>
                          ))}
                        </div>
                        {rt.reports ? (
                          <ul className="m-0 p-0 list-none">
                            {(reports || []).map((r, i) => (
                              <li key={i} className={`px-4 py-3 flex flex-col gap-1 text-sm ${i ? 'border-t border-line' : ''}`}>
                                <div className="flex items-center justify-between gap-2">
                                  <b className="font-semibold text-strong"><span className="tabular-nums">{r.week}</span> · {r.who}</b>
                                  <span className={r.chip}>{r.st}</span>
                                </div>
                                <span>{r.text}</span>
                                <span className="text-xs text-muted">{r.meta}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                        {rt.form ? (
                          <div className="p-4 flex flex-col gap-3">
                            <p className="m-0 flex items-start gap-1.5 text-xs text-muted"><Icon d={D.clock} size={14} className="flex-none" /><span>Báo cáo tuần 30/11–06/12 đã gửi lúc 03/12 16:40. Bạn vẫn sửa được cho tới khi báo cáo được rà soát.</span></p>
                            {(wfields || []).map((f) => (
                              <label key={f.k} className="af m-0">
                                <span className="af-label">{f.k}</span>
                                {f.multi ? <textarea className="input min-h-13.5 leading-[1.5] py-1.75" defaultValue={f.v} rows={2} /> : <input className="input" defaultValue={f.v} />}
                              </label>
                            ))}
                            <div className="flex gap-2 justify-end">
                              <button className="btn" type="button">Hủy</button>
                              <button className="btn primary" type="button">Lưu báo cáo tuần</button>
                            </div>
                          </div>
                        ) : null}
                        {rt.done ? (
                          <div className="p-4 flex flex-col gap-3">
                            <p className="m-0 text-xs text-muted">Hồ sơ “Hoàn thành công việc” sẽ được gửi tới Nguyễn Văn An để duyệt và chấm sao. Cần ít nhất một tệp minh chứng hoặc ghi chú kết quả.</p>
                            <label className="af m-0">
                              <span className="af-label">Ghi chú kết quả</span>
                              <textarea className="input min-h-13.5 leading-[1.5] py-1.75" defaultValue="Đã nộp báo cáo ATVSLĐ quý 4 lên Tổng công ty qua eOffice ngày …" rows={2} />
                            </label>
                            <div className="af m-0">
                              <span className="af-label">Tệp minh chứng</span>
                              <button className="input flex items-center text-muted border-dashed cursor-pointer [font-family:inherit] text-left" type="button">Kéo thả tệp vào đây hoặc bấm để chọn</button>
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Tự đánh giá</span>
                              <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Tự đánh giá">
                                {(stars || []).map((st) => (
                                  <button key={st.l} className={`p-0.5 border-0 bg-transparent cursor-pointer ${st.on ? 'text-warning-solid' : 'text-line-strong'}`} type="button" role="radio" aria-checked={st.sel} onClick={st.pick} aria-label={st.l}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={D.star} /></svg>
                                  </button>
                                ))}
                                <span className="text-xs text-muted ml-1.5">{starText}</span>
                              </div>
                            </div>
                            <div className="flex gap-2 justify-end">
                              <button className="btn" type="button">Lưu nháp</button>
                              <button className="btn primary" type="button">Gửi hồ sơ</button>
                            </div>
                          </div>
                        ) : null}
                        {rt.req ? (
                          <div className="p-4 flex flex-col gap-2 text-sm">
                            <div className="flex items-center justify-between gap-2">
                              <b className="font-semibold text-strong">GH-0034 · Gia hạn công việc</b>
                              <span className="chip chip-warn">Chờ duyệt</span>
                            </div>
                            <dl className={KVG + ' grid-cols-[130px_minmax(0,1fr)] text-sm'}>
                              <dt>Hạn cũ → đề xuất</dt>
                              <dd className="tabular-nums">03/12/2026 → 10/12/2026</dd>
                              <dt>Lý do</dt>
                              <dd>Phòng An toàn gửi số liệu tháng 11 chậm</dd>
                              <dt>Người gửi</dt>
                              <dd>Phạm Thu Hà · 02/12 15:10</dd>
                              <dt>Người duyệt</dt>
                              <dd>Nguyễn Văn An (Lãnh đạo phòng)</dd>
                            </dl>
                            <p className="m-0 text-xs text-muted">Khi được duyệt, hạn của công việc sẽ tự cập nhật.</p>
                            {view.canApprove ? (
                              <div className="flex gap-2 justify-end pt-1">
                                <a className="btn sm" href="#/GvApprovals">Trả lại</a>
                                <a className="btn sm primary" href="#/GvApprovals">Duyệt</a>
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </section>
                    </El>
                  </div>
                </div>
              ) : null}
            </div>
            {editing ? (
              <aside className="border border-line rounded-lg bg-white sticky top-3 flex flex-col" aria-label="Thuộc tính phần tử">
                <div className="px-4 py-3 border-b border-line">
                  <span className="block text-xs text-muted">{sel.type}</span>
                  <h2 className={H}>{sel.name}</h2>
                </div>
                <div className="p-4 flex flex-col gap-2">
                  <h3 className={H}>Nguồn dữ liệu</h3>
                  <div className="flex flex-wrap gap-1">
                    {(sel.src || []).map((x) => (
                      <span key={x.t} className="inline-flex items-center gap-1 py-px px-1.5 rounded-sm bg-primary-50 text-primary text-xs font-medium"><Icon d={D.link} size={11} stroke={2} />{x.t}</span>
                    ))}
                    {sel.noSrc ? <span className="text-xs text-muted">Không cần nguồn</span> : null}
                  </div>
                  <p className="m-0 text-xs text-muted leading-[1.45]">{sel.srcNote}</p>
                </div>
                <div className="p-4 border-t border-line flex flex-col gap-2">
                  <h3 className={H}>Hiển thị</h3>
                  <div className="flex gap-1.5 flex-wrap">
                    {(sel.roles || []).map((x) => (
                      <span key={x.l} className={x.cls}>{x.l}<span className="sr-only">{x.on ? ' (hiện)' : ' (ẩn)'}</span></span>
                    ))}
                  </div>
                  {sel.hasCond ? (
                    <div className="font-mono border border-line rounded-md py-1.5 px-2.5 text-xs leading-[1.6] bg-subtle-bg">{sel.cond}</div>
                  ) : null}
                  <span className="flex items-center gap-1.5 text-xs text-subtle"><Icon d={sel.visible ? D.eye : D.eyeOff} size={14} />{sel.now}</span>
                </div>
                {sel.hasRules ? (
                  <div className="p-4 border-t border-line flex flex-col gap-1">
                    <h3 className={H + ' mb-1'}>Điều kiện từng nút</h3>
                    {(sel.rules || []).map((x) => (
                      <div key={x.b} className="py-1.5 border-t border-line first-of-type:border-t-0 flex flex-col gap-0.5">
                        <b className="text-xs font-semibold text-strong">{x.b}</b>
                        <span className="text-xs text-subtle font-mono break-words">{x.c}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
                <div className="p-4 border-t border-line flex flex-col gap-2">
                  <h3 className={H}>Sự kiện → hành động</h3>
                  {(sel.events || []).map((x) => (
                    <div key={x.i} className="flex gap-2 items-start text-xs">
                      <span className="w-5 h-5 rounded-full bg-primary-50 text-primary font-semibold inline-flex items-center justify-center flex-none tabular-nums">{x.i}</span>
                      <span className="min-w-0"><b className="block text-sm font-semibold text-strong">{x.on} → {x.act}</b><span className="text-muted">{x.d}</span></span>
                    </div>
                  ))}
                  {sel.noEvents ? <span className="text-xs text-muted">Phần tử này không có sự kiện.</span> : null}
                </div>
              </aside>
            ) : null}
          </div>
        </div>
      </main>
      <Modal open={cancelOpen} title="Hủy công việc GV-0136?" onClose={closeCancel}
        footer={<>
          <button className="btn" type="button" onClick={closeCancel}>Thôi</button>
          <button className="btn danger" type="button" onClick={confirmCancel}>Xác nhận hủy</button>
        </>}>
        <p className="m-0 text-sm text-fg">Hồ sơ gia hạn GH-0034 đang chờ duyệt sẽ tự đóng (“Đã đóng vì việc bị hủy”) và Phạm Thu Hà nhận thông báo. Chủ trì, Phối hợp được báo việc đã hủy.</p>
        <label className="af m-0">
          <span className="af-label">Lý do hủy (bắt buộc)</span>
          <input className="input" placeholder="Ví dụ: gộp vào báo cáo năm" value={cancelReason} onChange={setCancelReason} aria-invalid={cancelErr || undefined} />
          {cancelErr ? <span className="af-err" role="alert">Nhập lý do hủy.</span> : null}
        </label>
      </Modal>
      {toastOn ? (
        <Toast onDone={closeToast} ms={6000}>Đã hủy GV-0136. GH-0034 đã đóng vì việc bị hủy; Phạm Thu Hà và Lê Minh Tâm nhận thông báo.</Toast>
      ) : null}
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
