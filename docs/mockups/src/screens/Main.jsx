import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, Stepper, Modal, EmptyState, HelpTip, Tip, Toast, Icon, IC } from "../shared/ui.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  store: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h7",
  sync: "M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  copy: "M8 8h12v12H8zM4 16V4h12",
  upload: "M12 16V4M7 9l5-5 5 5M4 20h16",
  paste: "M9 4h6v3H9zM7 5H5v16h14V5h-2",
  api: "M8 4c-2 0-3 1-3 3v2c0 1-1 2-2 2 1 0 2 1 2 2v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 2 2 2-1 0-2 1-2 2v2c0 2-1 3-3 3",
  plug: "M9 7V3M15 7V3M6 7h12v4a6 6 0 0 1-12 0zM12 17v4",
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  layers: "M12 3 3 7.5l9 4.5 9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  menu: "M4 4h6v16H4zM13 7h7M13 12h7M13 17h5",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  edit: "M4 20h4L20 8l-4-4L4 16zM14 6l4 4",
  cog: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4"
};
const ACTIVE = 'src';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('access', 'Quyền truy cập', 'key'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file'), it('gv', 'Giao việc', 'task', '#/GvInterface')] },
  { label: 'Dữ liệu', items: [it('src', 'Nguồn dữ liệu', 'db', '#/Main'), it('sets', 'Bộ dữ liệu', 'table', '#/Tables')] },
  { label: 'Quản trị', items: [it('store', 'Kho tính năng', 'store', '#/FeatureStore'), it('packs', 'Quản lý gói', 'layers', '#/PackManage'), it('gvpack', 'Bộ Giao việc', 'box', '#/GvPack'), it('gvadmin', 'Quản trị Giao việc', 'sliders', '#/GvAdmin'), it('build', 'Trình dựng trang', 'grid', '#/PageBuilder'), it('menu', 'Cấu hình menu', 'menu', '#/MenuConfig'), it('acl', 'Phân quyền', 'shield'), it('log', 'Nhật ký', 'book')] }
];
const CHOICES = [
  ['blank', 'Bảng trống', 'copy', ''], ['file', 'Nhập CSV, Excel, JSON', 'upload', ''], ['pg', 'Đồng bộ PostgreSQL', 'db', ''], ['my', 'Đồng bộ MySQL', 'db', ''],
  ['ical', 'Đồng bộ lịch iCal', 'cal', ''], ['api', 'Nguồn API', 'api', ''], ['local', 'Bảng nội bộ khác', 'table', ''], ['plug', 'Jira, GitLab… qua gói', 'plug', 'Cài gói tính năng tương ứng để có thêm loại nguồn']
];
const SRC_NOTE = {
  blank: 'Tạo bảng nội bộ rỗng, tự thêm trường. Bảng nội bộ sửa được, khác với bảng đồng bộ.',
  file: 'Tải tệp CSV, Excel, JSON hoặc dán từ bảng tính, xem trước 20 dòng, chọn dòng tiêu đề rồi nhập một lần thành bảng nội bộ.',
  my: 'Giống PostgreSQL: chọn kết nối MySQL, chọn bảng, chọn cột, rồi đồng bộ một chiều.',
  ical: 'Mỗi sự kiện trong tệp lịch .ics thành một dòng, đồng bộ một chiều.',
  api: 'Nguồn API có trình riêng: gọi thử, chọn đường dẫn tới danh sách, nhận diện trường, rồi lưu thành bộ dữ liệu.',
  local: 'Lấy một kiểu xem của bảng nội bộ khác làm nguồn: chỉ cột đang hiện và dòng khớp bộ lọc được đồng bộ.',
  plug: 'Jira, GitLab, GitHub, HubSpot không có sẵn. Cài gói tính năng tương ứng thì loại nguồn mới hiện ở đây.'
};
const HOSTS = [
  { code: 'hrm_csdl', name: 'CSDL nhân sự', db: 'hrm', secret: 'HRM_CSDL_DOC' },
  { code: 'giaoviec_csdl', name: 'CSDL Giao việc', db: 'giaoviec', secret: 'GIAOVIEC_CSDL_DOC' }
];
const SRC = [
  { id: 'nhan_vien', meta: '1.240 dòng · 14 cột', tag: 'Đã có', tagCls: 'chip chip-ok' },
  { id: 'don_vi', meta: '38 dòng · 6 cột', tag: 'Đã có', tagCls: 'chip chip-ok' },
  { id: 'cham_cong', meta: '184.502 dòng · 9 cột' },
  { id: 'hop_dong', meta: '1.310 dòng · 11 cột' },
  { id: 'ngay_le', meta: '24 dòng · 4 cột' },
  { id: 'v_tong_hop_phep', meta: 'View · 1.240 dòng', tag: 'Đã có', tagCls: 'chip chip-ok' },
  { id: 'luong_thang', meta: '14.880 dòng', tag: 'Nhạy cảm', tagCls: 'chip chip-err', locked: true }
];
const NAME = { cham_cong: 'Chấm công', hop_dong: 'Hợp đồng', ngay_le: 'Ngày lễ' };
const K = (c, t, f, note, opts) => ({ c, t, f, note: note || '', ...(opts || {}) });
const COLS = {
  cham_cong: [K('id', 'bigint', 'Số', 'Khóa chính, bắt buộc', { key: 1 }), K('ma_nv', 'varchar(10)', 'Văn bản', 'Gợi ý: thêm liên kết tới Nhân sự', { hint: 1 }), K('ngay', 'date', 'Ngày'), K('gio_vao', 'timestamp', 'Ngày giờ'), K('gio_ra', 'timestamp', 'Ngày giờ'), K('ca', 'varchar(20)', 'Văn bản', 'Gợi ý: đổi thành Chọn một (3 giá trị)', { hint: 1 }), K('so_phut_muon', 'integer', 'Số'), K('ghi_chu', 'text', 'Văn bản dài'), K('ip_may_cham', 'varchar(45)', 'Văn bản', '', { off: 1 })],
  hop_dong: [K('so_hd', 'varchar(20)', 'Văn bản', 'Khóa chính, bắt buộc', { key: 1 }), K('ma_nv', 'varchar(10)', 'Văn bản', 'Gợi ý: thêm liên kết tới Nhân sự', { hint: 1 }), K('loai_hd', 'varchar(30)', 'Văn bản'), K('ngay_bat_dau', 'date', 'Ngày'), K('ngay_ket_thuc', 'date', 'Ngày'), K('luong_co_ban', 'numeric(14,0)', 'Số', 'Dữ liệu nhạy cảm: tắt mặc định', { off: 1, warn: 1 })],
  ngay_le: [K('ngay', 'date', 'Ngày', 'Khóa chính, bắt buộc', { key: 1 }), K('ten', 'varchar(80)', 'Văn bản'), K('nghi_bu', 'boolean', 'Đúng/sai'), K('ghi_chu', 'text', 'Văn bản dài')]
};
const MODES = [['live', 'Đọc trực tiếp', 'Mỗi lần xem truy vấn xuống nguồn. Hợp bảng nhỏ, cần số liệu tức thời.'], ['sync', 'Đồng bộ', 'Chép vào bảng của hệ thống theo lịch (mặc định 15 phút). Hợp bảng lớn như chấm công.'], ['once', 'Nhập một lần', 'Chép một lần rồi thành bảng nội bộ sửa được, không nối với nguồn nữa.']];
const H = (t, own) => ({ t, own: !!own, cls: own ? 'text-primary' : '' });
const C = (arr) => arr.map((t) => (typeof t === 'object' ? t : { t, cls: '' }));
const TBL = {
  nhan_vien: { name: 'Nhân sự', src: 'nhan_vien', mode: 'sync', meta: 'Đồng bộ mỗi 15 phút · lần cuối 04/12 08:30 · 1.240 dòng', cols: '100px 1.2fr 116px 1fr 144px 1.1fr 112px', head: [H('ma_nv'), H('ho_ten'), H('don_vi_id'), H('chuc_danh'), H('ngay_vao_lam'), H('Đơn vị', 1), H('Số năm làm', 1)],
    rows: [C(['NV0012', 'Nguyễn Văn An', 'CTD.PTH', 'Trưởng phòng', '04/03/2019', 'Phòng Tổng hợp', '7,8']), C(['NV0047', 'Lê Thị Hoa', 'CTD.PTPM', 'Trưởng phòng', '13/08/2012', 'Phòng PTPM', '14,3']), C(['NV0105', 'Phạm Đức Cường', 'CTD.PKT', 'Kỹ thuật viên', '02/11/2020', 'Phòng Kỹ thuật', '6,1']), C(['NV0131', 'Phạm Thu Hà', 'CTD.PTH', 'Chuyên viên', '16/05/2016', 'Phòng Tổng hợp', '10,6'])],
    uses: ['Trang “Danh bạ nội bộ”', 'Luồng “Chào nhân viên mới”', 'Trợ lý: nhan_su.tim'] },
  don_vi: { name: 'Đơn vị', src: 'don_vi', mode: 'sync', meta: 'Đồng bộ hằng ngày lúc 06:00 · lần cuối 04/12 06:00 · 38 dòng', cols: '104px 1.6fr 108px 1.2fr 112px', head: [H('ma_dv'), H('ten_dv'), H('cap_tren'), H('truong_don_vi'), H('Số nhân sự', 1)],
    rows: [C(['CTD', 'Công ty Demo', '—', 'Trần Quốc Bảo', '1.240']), C(['CTD.PTH', 'Phòng Tổng hợp', 'CTD', 'Nguyễn Văn An', '12']), C(['CTD.PTPM', 'Phòng PTPM', 'CTD', 'Lê Thị Hoa', '46']), C(['CTD.PVH', 'Phòng Vận hành hệ thống', 'CTD', 'Ngô Quốc Khánh', '38'])],
    uses: ['Trang “Danh bạ nội bộ”', 'Trợ lý: don_vi.tim'] },
  v_tong_hop_phep: { name: 'Tổng hợp phép', src: 'v_tong_hop_phep', mode: 'live', meta: 'Đọc trực tiếp từ view v_tong_hop_phep · mỗi lần xem truy vấn xuống nguồn', cols: '100px 1.5fr 104px 104px 104px', head: [H('ma_nv'), H('ho_ten'), H('phep_nam'), H('da_nghi'), H('con_lai')],
    rows: [C(['NV0012', 'Nguyễn Văn An', '14', '6', '8']), C(['NV0047', 'Lê Thị Hoa', '16', '11', '5']), C(['NV0105', 'Phạm Đức Cường', '12', '3', '9'])],
    uses: ['Thủ tục Nghỉ phép: kiểm tra số ngày còn lại', 'Trợ lý: tong_hop_phep.tim'] },
  cham_cong: { name: 'Chấm công', src: 'cham_cong', mode: 'sync', meta: 'Đồng bộ mỗi 15 phút · lần cuối 04/12 08:54 · 184.502 dòng · bấm tay bởi Trần Minh Quân · ẩn 3 cột trong kiểu xem này', cols: '96px 92px 80px 92px 84px 104px 1.2fr 1fr', head: [H('id'), H('ma_nv'), H('ngay'), H('gio_vao'), H('gio_ra'), H('ca'), H('Nhân viên (liên kết)', 1), H('Đi muộn (công thức)', 1)],
    rows: [C(['1840211', 'NV0012', '02/12', '07:58', '17:06', 'Hành chính', 'Nguyễn Văn An', '—']), C(['1840212', 'NV0105', '02/12', '18:55', '07:02', 'Ca đêm', 'Phạm Đức Cường', '—']), C(['1840377', 'NV0012', '03/12', '08:21', '17:10', 'Hành chính', 'Nguyễn Văn An', { t: 'Muộn 21 phút', cls: 'warn-text' }]), C(['1840378', 'NV0047', '03/12', '07:45', '18:30', 'Hành chính', 'Lê Thị Hoa', '—']), C(['1840402', 'NV0158', '03/12', '08:05', '17:02', 'Hành chính', 'Hoàng Văn Em', { t: 'Muộn 5 phút', cls: 'warn-text' }])],
    uses: ['Dịch vụ “Đi muộn hôm nay”: trang “Chấm công phòng tôi”, luồng “Nhắc đi muộn”', 'Trợ lý: cham_cong.tim'] }
};
const RUNS = {
  nhan_vien: [['04/12 08:45', 'Định kỳ', 'Dừng: nguồn đổi cấu trúc, 2 thay đổi chờ duyệt', '2 giây', 'Chờ duyệt'], ['04/12 08:30', 'Định kỳ', 'Thêm 0 · sửa 3 · xóa 0', '6 giây', 'Hoàn thành'], ['04/12 08:15', 'Định kỳ', 'Hết thời gian chờ kết nối (lỗi 1/5)', '30 giây', 'Lỗi'], ['03/12 16:02', 'Bấm tay bởi Trần Minh Quân', 'Sau khi thêm cột chuc_danh', '7 giây', 'Hoàn thành']],
  don_vi: [['04/12 06:00', 'Định kỳ', 'Không có thay đổi', '1 giây', 'Hoàn thành'], ['03/12 06:00', 'Định kỳ', 'Sửa 1 (đổi trưởng đơn vị CTD.PVH)', '1 giây', 'Hoàn thành']],
  v_tong_hop_phep: [],
  cham_cong: [['04/12 08:54', 'Bấm tay bởi Trần Minh Quân', 'Lần đầu · thêm 184.502 dòng', '41 giây', 'Hoàn thành']]
};
const RS = { 'Hoàn thành': 'chip chip-ok', 'Lỗi': 'chip chip-err', 'Chờ duyệt': 'chip chip-warn', 'Đã duyệt': 'chip chip-plain' };
const DIFFS = [
  { id: 'type', kind: 'Đổi kiểu', chip: 'chip chip-warn', col: 'ngay_vao_lam', before: 'date', after: 'timestamp', field: 'Ngày → Ngày giờ', note: 'Giá trị hiện có giữ ngày, giờ đặt 00:00', lock: true, title: 'Cần áp dụng để tiếp tục đồng bộ' },
  { id: 'add', kind: 'Cột mới', chip: 'chip chip-info', col: 'email_cong_viec', before: '—', after: 'varchar(120)', field: '+ Trường Văn bản', note: 'Bỏ chọn thì không đồng bộ cột này', lock: false, title: '' }
];
const SIDE_BASE = ['nhan_vien', 'don_vi', 'v_tong_hop_phep'];

// Lớp Tailwind dùng chung của màn.
const BTN_RESET = 'border-0 [font-family:inherit] text-left';
const tblItemCls = (on) => `flex gap-2.5 items-start w-full py-1.5 px-2 rounded-md ${BTN_RESET} text-fg cursor-pointer ` + (on ? 'bg-primary-50' : 'bg-transparent hover:bg-hover');
const ciCls = (on, dis) => 'flex gap-2 items-center min-h-9 py-1.5 px-2.5 border rounded-md [font-family:inherit] text-sm text-left cursor-pointer '
  + (on ? 'border-primary bg-primary-50 text-primary font-medium' : 'border-line bg-surface hover:bg-hover ' + (dis ? 'text-muted' : 'text-fg'));
const pkCls = (on, dis) => `flex gap-2 items-center w-full py-1.5 px-2 rounded-md ${BTN_RESET} text-fg `
  + (on ? 'bg-primary-50 ring-1 ring-inset ring-primary' : 'bg-transparent hover:bg-hover')
  + (dis ? ' opacity-60 cursor-default' : ' cursor-pointer');
const radioCls = (on) => 'size-4 rounded-full flex-none bg-surface ' + (on ? 'border-5 border-primary' : 'border border-line-strong');
const cfgNavCls = (on) => `flex items-center h-8 px-2.5 rounded-md ${BTN_RESET} text-sm cursor-pointer `
  + (on ? 'bg-primary-50 text-primary font-semibold' : 'bg-transparent text-fg hover:bg-hover');
const PROP = 'grid grid-cols-[52px_minmax(0,1.1fr)_minmax(0,.9fr)_16px_minmax(0,.9fr)_minmax(0,1.5fr)] gap-2 items-center px-3';
const PROP_HEAD = PROP + ' h-8 bg-subtle-bg rounded-md text-xs font-medium text-muted';
const PROP_ROW = PROP + ' min-h-9 py-1.5 border-b border-line text-sm last:border-b-0';
const DGR = 'grid border-b border-line';
const DGR_CELL = 'flex items-center gap-1 px-3 border-r border-line whitespace-nowrap overflow-hidden min-w-0 last:border-r-0';
const NOTE_CLS = (p) => 'text-xs ' + (p.warn ? 'text-warning' : (p.hint ? 'text-subtle' : 'text-muted'));

function useMain() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const screen = s.screen || 'create';
  const step = s.step || 'pick';
  const src = s.src || 'pg';
  const pick = s.pick || 'cham_cong';
  const mode = s.mode || 'sync';
  const created = !!s.created;
  const tblId = s.tbl || 'cham_cong';
  const cfg = s.cfg || 'history';
  const off = s.off || {};
  const autoAdd = s.autoAdd === undefined ? false : s.autoAdd;
  const delUnmatched = s.delUnmatched === undefined ? true : s.delUnmatched;
  const hostOpen = !!s.hostOpen;
  const host = HOSTS.find((h) => h.code === s.host) || HOSTS[0];
  const diffApplied = !!s.diffApplied;
  const diffSkip = !!s.diffSkip;
  const nDiff = diffSkip ? 1 : 2;
  const sideIds = created ? SIDE_BASE.concat(['cham_cong']) : SIDE_BASE;
  const t0 = TBL[tblId];
  const t = tblId === 'nhan_vien' && diffApplied ? { ...t0, meta: 'Đồng bộ mỗi 15 phút · lần cuối 04/12 08:58 · 1.240 dòng' } : t0;
  const runRows = tblId === 'nhan_vien' && diffApplied
    ? [['04/12 08:58', 'Bấm tay bởi Trần Minh Quân', 'Áp dụng ' + nDiff + ' thay đổi cấu trúc · sửa 1.240', '9 giây', 'Hoàn thành'], ['04/12 08:45', 'Định kỳ', 'Dừng: nguồn đổi cấu trúc, 2 thay đổi chờ duyệt', '2 giây', 'Đã duyệt']].concat(RUNS.nhan_vien.slice(1))
    : (RUNS[tblId] || []);
  const colsOf = (id) => (COLS[id] || []).map((p) => {
    const k = id + '.' + p.c;
    const on = p.key ? true : (off[k] === undefined ? !p.off : !off[k]);
    return { ...p, on, key: !!p.key, aria: 'Đồng bộ cột ' + p.c, noteCls: NOTE_CLS(p), toggle: () => setState({ off: { ...off, [k]: on } }) };
  });
  const cols = colsOf(pick);
  const srcRow = SRC.find((x) => x.id === pick);
  const already = srcRow && srcRow.tag === 'Đã có';
  const nvCols = [K('ma_nv', 'varchar(10)', 'Văn bản', 'Khóa chính, bắt buộc', { key: 1 }), K('ho_ten', 'varchar(120)', 'Văn bản'), K('don_vi_id', 'varchar(10)', 'Văn bản'), K('chuc_danh', 'varchar(80)', 'Văn bản'), diffApplied ? K('ngay_vao_lam', 'timestamp', 'Ngày giờ') : K('ngay_vao_lam', 'date', 'Ngày')]
    .concat(diffApplied && !diffSkip ? [K('email_cong_viec', 'varchar(120)', 'Văn bản')] : [])
    .concat([K('so_cccd', 'varchar(12)', 'Văn bản', 'Dữ liệu cá nhân: không đồng bộ', { off: 1, warn: 1 })]);
  const cfgColsSrc = tblId === 'nhan_vien' ? nvCols : (COLS[tblId] || COLS.cham_cong);
  return {
    nav: NAV,
    openCreate: () => setState({ screen: 'create', step: 'conn' }),
    openConn: () => setState({ screen: 'create', step: 'conn', src: 'pg' }),
    closeModal: () => setState({ screen: 'synced', tbl: created ? tblId : 'nhan_vien' }),
    tblCount: sideIds.length,
    sideTables: sideIds.map((id) => ({ name: TBL[id].name, sub: TBL[id].mode === 'live' ? 'Đọc trực tiếp' : TBL[id].meta.split(' · ')[1], ic: TBL[id].mode === 'live' ? I.eye : I.sync, isNew: id === 'cham_cong', hasDiff: id === 'nhan_vien' && !diffApplied, cls: tblItemCls(screen !== 'create' && id === tblId), on: screen !== 'create' && id === tblId, pick: () => setState({ screen: 'synced', tbl: id, diffJust: false }) })),
    isCreate: screen === 'create', isSynced: screen !== 'create', isConfig: screen === 'config', isDiff: screen === 'diff',
    choices: CHOICES.map(([id, label, ic, why]) => ({ label, d: I[ic], why, on: id === src, cls: ciCls(id === src, id === 'plug'), pick: () => setState({ src: id }) })),
    srcPg: src === 'pg', srcOther: src !== 'pg', srcApi: src === 'api', srcIcal: src === 'ical', srcNote: SRC_NOTE[src] || '',
    steps: [['conn', 'Kết nối', 'Máy chủ, bí mật'], ['pick', 'Chọn bảng và trường', 'Cột nào, kiểu gì'], ['run', 'Đồng bộ', 'Tạo bộ dữ liệu']].map(([id, label, sub], i) => ({ label, sub, cls: id === step ? 'current' : ((id === 'conn' && step === 'pick') ? 'done' : ''), pick: () => id !== 'run' && setState({ step: id }) })),
    stepIdx: step === 'conn' ? 0 : 1, stepConn: step === 'conn', stepPick: step === 'pick',
    goPick: () => setState({ step: 'pick' }), goConn: () => setState({ step: 'conn' }),
    host, hostOpen, toggleHost: () => setState({ hostOpen: !hostOpen }),
    hosts: HOSTS.map((h) => ({ ...h, on: h.code === host.code, cls: 'sel-opt' + (h.code === host.code ? ' on' : ''), pick: () => setState({ host: h.code, hostOpen: false }) })),
    connFields: [['Cơ sở dữ liệu', host.db], ['Lược đồ', 'public']].map(([k, v]) => ({ k, v, cls: 'input mono font-mono' })),
    cfgConn: [['Máy chủ đã khai', 'hrm_csdl · CSDL nhân sự', 'input'], ['Cơ sở dữ liệu', 'hrm', 'input mono font-mono'], ['Lược đồ', 'public', 'input mono font-mono'], ['Bảng nguồn', t.src, 'input mono font-mono']].map(([k, v, cls]) => ({ k, v, cls })),
    srcTables: SRC.map((x) => ({ ...x, on: x.id === pick, hasTag: !!x.tag, cls: pkCls(x.id === pick, x.locked), radioCls: radioCls(x.id === pick), pick: () => setState({ pick: x.id }) })),
    pickHasCols: cols.length > 0,
    pickMsg: cols.length === 0,
    pickMsgTitle: srcRow && srcRow.locked ? 'Bảng nhạy cảm' : (already ? 'Bảng này đã được đồng bộ' : 'Chưa tải cột'),
    pickMsgText: srcRow && srcRow.locked ? 'luong_thang chỉ đồng bộ được khi quản trị cấp cao duyệt và gắn quyền xem riêng.' : (already ? 'Mở bảng đó ở cột bên trái rồi chọn “Cấu hình đồng bộ” để đổi cột.' : ''),
    cols, colCount: cols.length, onCount: cols.filter((p) => p.on).length,
    modes: MODES.map(([id, label]) => ({ label, on: id === mode, cls: id === mode ? 'on' : '', pick: () => setState({ mode: id }) })),
    modeNote: (MODES.find((m) => m[0] === mode) || MODES[1])[2],
    autoAdd, toggleAutoAdd: () => setState({ autoAdd: !autoAdd }),
    delUnmatched, toggleDel: () => setState({ delUnmatched: !delUnmatched }),
    newName: NAME[pick] || '—',
    cannotCreate: cols.length === 0,
    createSync: () => setState({ screen: 'synced', created: true, tbl: 'cham_cong', just: true }),
    justCreated: !!s.just && tblId === 'cham_cong',
    diffBanner: screen !== 'create' && tblId === 'nhan_vien' && !diffApplied,
    diffDone: screen === 'synced' && tblId === 'nhan_vien' && diffApplied && !!s.diffJust,
    dismissJust: () => setState({ just: false }),
    dismissDiffDone: () => setState({ diffJust: false }),
    diffDoneText: 'Đã áp dụng ' + nDiff + ' thay đổi cấu trúc và đồng bộ lại 1.240 dòng.',
    openDiff: () => setState({ screen: 'diff', tbl: 'nhan_vien' }),
    closeDiff: () => setState({ screen: 'synced', tbl: 'nhan_vien' }),
    applyDiff: () => setState({ screen: 'synced', tbl: 'nhan_vien', diffApplied: true, diffJust: true }),
    diffs: DIFFS.map((d) => ({ ...d, on: d.lock ? true : !diffSkip, aria: 'Áp dụng thay đổi cột ' + d.col, toggle: () => !d.lock && setState({ diffSkip: !diffSkip }) })),
    tbl: { ...t, rows: t.rows.map((cells) => ({ cells })), chip: t.mode === 'live' ? 'Đọc trực tiếp' : 'Đồng bộ', chipCls: t.mode === 'live' ? 'chip chip-plain' : 'chip chip-info', ic: t.mode === 'live' ? I.eye : I.sync, canSync: t.mode !== 'live' },
    syncing: !!s.syncing, notSyncing: !s.syncing,
    syncLabel: s.syncing ? 'Đang đồng bộ…' : 'Đồng bộ ngay',
    syncNow: () => setState({ syncing: true, just: false }),
    openConfig: () => setState({ screen: 'config', syncing: false }),
    closeConfig: () => setState({ screen: 'synced' }),
    cfgPages: [['fields', 'Trường đồng bộ'], ['settings', 'Cài đặt đồng bộ'], ['history', 'Lịch sử đồng bộ'], ['interval', 'Đồng bộ định kỳ']].map(([id, label]) => ({ label, on: id === cfg, cls: cfgNavCls(id === cfg), pick: () => setState({ cfg: id }) })),
    cfgTitle: { fields: 'Trường đồng bộ', settings: 'Cài đặt đồng bộ', history: 'Lịch sử đồng bộ', interval: 'Đồng bộ định kỳ' }[cfg],
    cfgFields: cfg === 'fields', cfgSettings: cfg === 'settings', cfgHistory: cfg === 'history', cfgInterval: cfg === 'interval',
    cfgCols: cfgColsSrc.map((p) => ({ ...p, on: p.key ? true : !p.off, key: !!p.key, aria: 'Đồng bộ cột ' + p.c, noteCls: NOTE_CLS(p) })),
    runs: runRows.map(([at, who, note, dur, st]) => ({ at, who, note, dur, st, chip: RS[st] })),
    hasRuns: runRows.length > 0, noRuns: runRows.length === 0,
    intervals: [['manual', 'Bấm tay'], ['15m', 'Mỗi 15 phút'], ['hourly', 'Mỗi giờ'], ['daily', 'Hằng ngày']].map(([id, label]) => ({ label, on: id === (s.iv || '15m'), cls: id === (s.iv || '15m') ? 'on' : '', pick: () => setState({ iv: id }) }))
  };
}


const HELP = (
  <>
    <h3>Kết nối</h3>
    <p>Kết nối PostgreSQL dùng chung lưu mã máy chủ và bí mật đăng nhập một lần, dùng lại được cho nhiều bảng. Mỗi bảng nguồn được đồng bộ thành một bộ dữ liệu chỉ đọc.</p>
    <p>Nguồn chỉ đọc: mọi truy vấn chạy trong giao dịch chỉ đọc, không ghi ngược về nguồn. Bí mật lưu mã hóa, không hiện lại.</p>
    <h3>Cách lấy dữ liệu</h3>
    <dl>
      {MODES.map(([id, label, note]) => (
        <Fragment key={id}><dt>{label}</dt><dd>{note}</dd></Fragment>
      ))}
    </dl>
    <h3>Cột nguồn và trường riêng</h3>
    <p>Cột có ổ khóa được đồng bộ từ nguồn và chỉ đọc. Bạn vẫn thêm được trường riêng; lần đồng bộ sau không ghi đè trường riêng.</p>
    <h3>Khác biệt cấu trúc</h3>
    <p>Khi nguồn đổi kiểu cột hoặc có cột mới, đồng bộ định kỳ tạm dừng cho tới khi quản trị áp dụng. Bảng được chụp ảnh trước khi áp dụng.</p>
    <h3>Lỗi đồng bộ</h3>
    <p>Sau 5 lần lỗi liên tiếp, đồng bộ định kỳ tự tắt và người quản lý kết nối nhận thông báo. Đồng bộ ngay thành công sẽ bật lại.</p>
  </>
);

/* Ô chọn của mockup: chỉ hiện giá trị đang chọn. */
function SelBox({ label, children }) {
  return (
    <div className="sel">
      <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label={label}>
        <span className="sel-val">{children}</span>
        <Icon d={IC.chevD} />
      </button>
    </div>
  );
}

const FOOT = "flex items-center gap-3 px-4 py-3 border-t border-line";

export default function Main() {
  const { nav, openConn, openCreate, tblCount, sideTables, isCreate, closeModal, choices, srcOther, srcNote, srcApi, srcIcal, srcPg, steps, stepIdx, stepConn, hostOpen, toggleHost, host, hosts, connFields, goPick, stepPick, srcTables, pickHasCols, onCount, colCount, cols, pickMsg, pickMsgTitle, pickMsgText, modes, modeNote, autoAdd, toggleAutoAdd, delUnmatched, toggleDel, goConn, newName, createSync, cannotCreate, isSynced, tbl, syncNow, syncing, syncLabel, openConfig, justCreated, dismissJust, diffBanner, openDiff, diffDone, dismissDiffDone, diffDoneText, isDiff, closeDiff, diffs, applyDiff, isConfig, cfgPages, cfgTitle, closeConfig, cfgFields, cfgCols, cfgSettings, cfgConn, cfgHistory, hasRuns, runs, noRuns, cfgInterval, intervals } = useMain();
  const numCols = (tbl.head || []).map((_, i) => (tbl.rows || []).every((r) => /^[\d.,]+$/.test(r.cells[i].t)));
  return (
    <Shell nav={nav} who={{ av: "TQ", name: "Trần Minh Quân", sub: "Quản trị hệ thống · Phòng CNTT" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Dữ liệu", "Nguồn dữ liệu"]}
            title="CSDL nhân sự"
            status={<Badge tone="ok" dot>Đã kết nối · 38 ms</Badge>}
            meta={
              <>
                <span>PostgreSQL 16</span>
                <span>Máy chủ <b className="font-mono">hrm_csdl</b></span>
                <span>CSDL <b className="font-mono">hrm · public</b></span>
              </>
            }
            help={HELP}
            actions={
              <>
                <button className="btn" type="button" onClick={openConn}><Icon d={I.edit} />Sửa kết nối</button>
                <button className="btn primary" type="button" onClick={openCreate}><Icon d={IC.plus} />Tạo bảng</button>
              </>
            }
          />
          <div className="grid grid-cols-[248px_minmax(0,1fr)] gap-4 items-start">
            <aside className="card p-2 flex flex-col gap-0.5" aria-labelledby="mk-tables">
              <div className="flex items-center gap-2 px-2 pt-1 pb-1.5">
                <h2 id="mk-tables" className="m-0 flex-1 text-sm">Bảng đã tạo</h2>
                <span className="text-xs text-muted tabular-nums">{tblCount} bảng</span>
              </div>
              {(sideTables || []).map((t, i_t) => (
                <button key={i_t} className={t.cls} type="button" onClick={t.pick} aria-current={t.on ? "true" : undefined}>
                  <Icon d={t.ic} className={`flex-none mt-0.5 ${t.on ? "text-primary" : "text-muted"}`} />
                  <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="text-sm font-medium text-strong truncate">{t.name}</span>
                      {t.isNew ? <Badge tone="info" className="ml-auto">Mới</Badge> : null}
                      {t.hasDiff ? <Badge tone="warn" className="ml-auto">Chờ duyệt</Badge> : null}
                    </span>
                    <span className="block text-xs text-muted truncate">{t.sub}</span>
                  </span>
                </button>
              ))}
              <button className="btn ghost sm justify-start mt-0.5" type="button" onClick={openCreate}><Icon d={IC.plus} />Tạo bảng</button>
            </aside>
            <div className="min-w-0">
              {isCreate ? (
                <section className="card p-0" aria-labelledby="mk-create">
                  <div className="flex items-center gap-2 h-12 px-4 border-b border-line">
                    <h2 id="mk-create" className="m-0 flex-1 text-base">Tạo bảng mới</h2>
                    <button className="icon-btn" type="button" aria-label="Đóng" onClick={closeModal}><Icon d={IC.x} /></button>
                  </div>
                  <div className="p-4 flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <span id="mk-src" className="af-label">Lấy dữ liệu từ đâu?</span>
                      <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-labelledby="mk-src">
                        {(choices || []).map((c, i_c) => (
                          <button key={i_c} className={c.cls} type="button" role="radio" aria-checked={c.on} onClick={c.pick} title={c.why || undefined}>
                            <Icon d={c.d} className="flex-none" />
                            <span>{c.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    {srcOther ? (
                      <div className="flex flex-col gap-3 pt-4 border-t border-line">
                        <p className="m-0 text-sm text-subtle">{srcNote}</p>
                        {srcApi ? (
                          <a className="btn primary self-start" href="#/ApiSource">Mở trình kết nối API</a>
                        ) : null}
                        {srcIcal ? (
                          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-3">
                            <div className="af m-0">
                              <span className="af-label">Máy chủ đã khai</span>
                              <SelBox label="Máy chủ đã khai"><span className="font-mono">lich_cong_tac</span> · Lịch công tác</SelBox>
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Đường dẫn tệp lịch</span>
                              <input className="input font-mono" defaultValue="/ical/cong-tac-cong-ty.ics" aria-label="Đường dẫn tệp lịch" readOnly />
                              <span className="af-hint">Tính từ địa chỉ của máy chủ đã chọn.</span>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                    {srcPg ? (
                      <div className="flex flex-col gap-4 pt-4 border-t border-line">
                        <Stepper steps={(steps || []).map((x) => x.label)} current={stepIdx} onPick={(i) => steps[i].pick()} label="Các bước đồng bộ" />
                        {stepConn ? (
                          <div className="grid grid-cols-3 gap-3">
                            <div className="af m-0 col-span-2">
                              <span className="af-label-row">
                                <span className="af-label">Kết nối</span>
                                <HelpTip>Kết nối lưu mã máy chủ và bí mật đăng nhập một lần, dùng lại được cho nhiều bảng.</HelpTip>
                              </span>
                              <SelBox label="Chọn kết nối">CSDL nhân sự · <span className="font-mono">hrm_csdl</span> (dùng chung)</SelBox>
                            </div>
                            <span />
                            <div className="af m-0 col-span-2">
                              <span className="af-label">Máy chủ đã khai</span>
                              <div className="sel">
                                <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-expanded={hostOpen} onClick={toggleHost} aria-label="Máy chủ đã khai">
                                  <span className="sel-val"><span className="font-mono">{host.code}</span> · {host.name}</span>
                                  <Icon d={IC.chevD} />
                                </button>
                                {hostOpen ? (
                                  <div className="sel-pop" role="listbox" aria-label="Máy chủ đã khai">
                                    <div className="sel-group">PostgreSQL</div>
                                    <ul className="sel-list">
                                      {(hosts || []).map((h, i_h) => (
                                        <li key={i_h} className={h.cls} role="option" aria-selected={h.on} onClick={h.pick}>
                                          <span><span className="font-mono">{h.code}</span> · {h.name}</span>
                                          {h.on ? <Icon d={IC.check} /> : null}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                            {(connFields || []).map((f, i_f) => (
                              <div key={i_f} className="af m-0">
                                <span className="af-label">{f.k}</span>
                                <input className="input font-mono" defaultValue={f.v} aria-label={f.k} readOnly />
                              </div>
                            ))}
                            <div className="af m-0">
                              <span className="af-label">Bí mật đăng nhập</span>
                              <SelBox label="Bí mật đăng nhập"><span className="font-mono">{host.secret}</span></SelBox>
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Chế độ SSL</span>
                              <SelBox label="Chế độ SSL">require</SelBox>
                            </div>
                          </div>
                        ) : null}
                        {stepPick ? (
                          <>
                            <div className="grid grid-cols-[220px_minmax(0,1fr)] gap-4 items-start">
                              <div className="flex flex-col gap-2 min-w-0">
                                <span className="af-label">Bảng nguồn <span className="text-xs text-muted font-normal">lược đồ public</span></span>
                                <label className="search relative block">
                                  <Icon d={IC.search} className="absolute text-muted" />
                                  <input className="input w-full" placeholder="Tìm bảng…" aria-label="Tìm bảng nguồn" />
                                </label>
                                <div className="flex flex-col gap-0.5 max-h-88 overflow-auto" role="radiogroup" aria-label="Bảng nguồn">
                                  {(srcTables || []).map((t, i_t) => (
                                    <button key={i_t} className={t.cls} type="button" role="radio" aria-checked={t.on} onClick={t.pick}>
                                      <span className={t.radioCls} />
                                      <span className="flex-1 min-w-0">
                                        <span className="block font-mono text-sm font-medium truncate">{t.id}</span>
                                        <span className="block text-xs text-muted">{t.meta}</span>
                                      </span>
                                      {t.hasTag ? <span className={t.tagCls}>{t.tag}</span> : null}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="min-w-0 flex flex-col gap-2">
                                {pickHasCols ? (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <span className="af-label flex-1">Chọn trường cần đồng bộ</span>
                                      <span className="text-xs text-muted tabular-nums">{onCount} / {colCount} cột</span>
                                    </div>
                                    <div>
                                      <div className={PROP_HEAD}>
                                        <span>Dùng</span>
                                        <span>Cột nguồn</span>
                                        <span>Kiểu nguồn</span>
                                        <span />
                                        <span>Kiểu trường</span>
                                        <span>Lưu ý</span>
                                      </div>
                                      {(cols || []).map((p, i_p) => (
                                        <div key={i_p} className={PROP_ROW}>
                                          <input className="switch" type="checkbox" checked={p.on} disabled={p.key} onChange={p.toggle} aria-label={p.aria} />
                                          <span className="font-mono font-medium truncate">{p.c}</span>
                                          <span className="font-mono text-xs text-muted truncate">{p.t}</span>
                                          <span className="text-faint" aria-hidden="true">→</span>
                                          <span><Badge>{p.f}</Badge></span>
                                          <span className={p.noteCls}>{p.note}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </>
                                ) : null}
                                {pickMsg ? (
                                  <EmptyState icon={I.table} title={pickMsgTitle}>{pickMsgText}</EmptyState>
                                ) : null}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-2 pt-4 border-t border-line">
                              <div className="af m-0">
                                <span className="af-label">Cách lấy dữ liệu</span>
                                <div className="segmented self-start" role="radiogroup" aria-label="Cách lấy dữ liệu">
                                  {(modes || []).map((m, i_m) => (
                                    <button key={i_m} className={m.cls} type="button" role="radio" aria-checked={m.on} onClick={m.pick}>{m.label}</button>
                                  ))}
                                </div>
                                <span className="af-hint">{modeNote}</span>
                              </div>
                              <div className="flex flex-col">
                                <label className="setting-row py-1.5 px-2">
                                  <span><b className="text-sm">Tự thêm cột mới xuất hiện ở nguồn</b><small>Chỉ khi đang đồng bộ mọi cột</small></span>
                                  <input className="switch" type="checkbox" checked={autoAdd} onChange={toggleAutoAdd} />
                                </label>
                                <label className="setting-row py-1.5 px-2">
                                  <span><b className="text-sm">Xóa dòng khi nguồn xóa hoặc ẩn</b><small>Tắt thì giữ lại và dùng lại khi dòng xuất hiện lại</small></span>
                                  <input className="switch" type="checkbox" checked={delUnmatched} onChange={toggleDel} />
                                </label>
                                <div className="setting-row py-1.5 px-2 cursor-default opacity-65 hover:bg-transparent">
                                  <span><b className="text-sm">Đồng bộ hai chiều</b><small>Nguồn chỉ đọc</small></span>
                                  <input className="switch" type="checkbox" disabled aria-label="Đồng bộ hai chiều" title="Nguồn chỉ đọc" />
                                </div>
                              </div>
                            </div>
                          </>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  {srcIcal ? (
                    <div className={FOOT}>
                      <button className="btn" type="button"><Icon d={I.sync} />Kiểm tra</button>
                      <Badge tone="ok">Đọc được · 86 sự kiện</Badge>
                      <button className="btn primary ml-auto" type="button">Tiếp</button>
                    </div>
                  ) : null}
                  {srcPg && stepConn ? (
                    <div className={FOOT}>
                      <Tip content="Nguồn chỉ đọc: mọi truy vấn chạy trong giao dịch chỉ đọc, không ghi ngược về nguồn." align="start">
                        <button className="btn" type="button"><Icon d={I.sync} />Kiểm tra kết nối</button>
                      </Tip>
                      <Badge tone="ok">Đã kết nối · PostgreSQL 16.4 · 38 ms</Badge>
                      <button className="btn primary ml-auto" type="button" onClick={goPick}>Tiếp</button>
                    </div>
                  ) : null}
                  {srcPg && stepPick ? (
                    <div className={FOOT}>
                      <button className="btn" type="button" onClick={goConn}>Quay lại</button>
                      <span className="ml-auto text-sm text-muted">Tạo bộ dữ liệu <b className="font-medium text-fg">{newName}</b> · mặc định chỉ quản trị thấy</span>
                      <button className="btn primary" type="button" onClick={createSync} disabled={cannotCreate}>Tạo và đồng bộ bảng</button>
                    </div>
                  ) : null}
                </section>
              ) : null}
              {isSynced ? (
                <section className="card p-0 overflow-hidden" aria-labelledby="mk-tbl">
                  <div className="flex items-start gap-3 px-4 py-3 border-b border-line">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 id="mk-tbl" className="m-0 text-base">{tbl.name}</h2>
                        <span className={tbl.chipCls}><Icon d={tbl.ic} size={12} stroke={2} />{tbl.chip}</span>
                      </div>
                      <p className="m-0 mt-0.5 text-sm text-muted">{tbl.meta}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-none">
                      {tbl.canSync ? (
                        <button className="btn sm" type="button" onClick={syncNow} disabled={syncing}>
                          {syncing ? <span className="spinner" /> : <Icon d={I.sync} />}
                          {syncLabel}
                        </button>
                      ) : null}
                      <button className="btn sm" type="button" onClick={openConfig}><Icon d={I.cog} />Cấu hình đồng bộ</button>
                    </div>
                  </div>
                  {diffBanner ? (
                    <div className="px-4 py-3 border-b border-line">
                      <div className="banner warn items-center" role="alert">
                        <Icon d={IC.alert} />
                        <span className="flex-1"><b>Nguồn đổi cấu trúc: 2 thay đổi.</b> Đồng bộ định kỳ tạm dừng đến khi áp dụng; dữ liệu hiện có giữ nguyên.</span>
                        <button className="btn sm" type="button" onClick={openDiff}>Xem khác biệt</button>
                      </div>
                    </div>
                  ) : null}
                  <div className="overflow-x-auto">
                    <div className={DGR + " bg-subtle-bg text-xs font-medium text-muted"} style={{ gridTemplateColumns: `${tbl.cols}` }}>
                      {(tbl.head || []).map((h, i_h) => (
                        <div key={i_h} className={`${DGR_CELL} h-8 ${numCols[i_h] ? "justify-end" : ""} ${h.cls}`} title={h.own ? "Trường riêng" : "Cột nguồn, chỉ đọc"}>
                          {h.own ? null : <Icon d={I.lock} size={12} className="flex-none text-faint" />}
                          <span className="truncate">{h.t}</span>
                        </div>
                      ))}
                    </div>
                    {(tbl.rows || []).map((r, i_r) => (
                      <div key={i_r} className={DGR + " text-sm last:border-b-0"} style={{ gridTemplateColumns: `${tbl.cols}` }}>
                        {(r.cells || []).map((c, i_c) => (
                          <div key={i_c} className={`${DGR_CELL} h-9 ${numCols[i_c] ? "justify-end tabular-nums" : ""} ${c.cls}`}><span className="truncate">{c.t}</span></div>
                        ))}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap px-4 py-3 border-t border-line">
                    <span className="text-sm text-muted">Dùng ở</span>
                    {(tbl.uses || []).map((u, i_u) => (
                      <span key={i_u} className="chip chip-plain">{u}</span>
                    ))}
                    <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted">
                      <Icon d={I.lock} size={12} />Cột nguồn, chỉ đọc
                      <HelpTip align="end">Cột có ổ khóa được đồng bộ từ nguồn và chỉ đọc. Bạn vẫn thêm được trường riêng; lần đồng bộ sau không ghi đè trường riêng.</HelpTip>
                    </span>
                  </div>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      </main>
      <Modal open={isDiff} title="Khác biệt cấu trúc · Nhân sự" onClose={closeDiff} width={760}
        footer={
          <>
            <span className="mr-auto self-center text-xs text-muted">Tự chụp ảnh bảng trước khi áp dụng.</span>
            <button className="btn" type="button" onClick={closeDiff}>Để sau</button>
            <button className="btn primary" type="button" onClick={applyDiff}>Áp dụng</button>
          </>
        }>
        <p className="-mt-1 text-muted">Bảng nguồn <span className="font-mono">nhan_vien</span> · phát hiện lúc 04/12 08:45 khi đồng bộ định kỳ</p>
        <table className="table">
          <thead>
            <tr><th className="w-8"><span className="sr-only">Áp dụng</span></th><th>Thay đổi</th><th>Cột nguồn</th><th>Trước</th><th>Sau</th><th>Trường</th></tr>
          </thead>
          <tbody>
            {(diffs || []).map((d, i_d) => (
              <tr key={i_d}>
                <td>
                  <Tip content={d.title || null} align="start">
                    <input className="cb" type="checkbox" checked={d.on} disabled={d.lock} onChange={d.toggle} aria-label={d.aria} />
                  </Tip>
                </td>
                <td><span className={d.chip}>{d.kind}</span></td>
                <td className="font-mono font-medium">{d.col}</td>
                <td className="font-mono text-xs text-muted">{d.before}</td>
                <td className="font-mono text-xs">{d.after}</td>
                <td>{d.field}<span className="block text-xs text-muted">{d.note}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Modal>
      <Modal open={isConfig} title={`Cấu hình đồng bộ · ${tbl.name}`} onClose={closeConfig} width={880}>
        <div className="grid grid-cols-[180px_minmax(0,1fr)] -mx-4 -mb-4 mt-1 border-t border-line min-h-90">
          <div className="flex flex-col gap-0.5 p-2 border-r border-line" role="tablist" aria-orientation="vertical" aria-label="Cấu hình đồng bộ">
            {(cfgPages || []).map((c, i_c) => (
              <button key={i_c} className={c.cls} type="button" role="tab" aria-selected={c.on} onClick={c.pick}>{c.label}</button>
            ))}
          </div>
          <div className="p-4 flex flex-col gap-3 min-w-0" role="tabpanel" aria-label={cfgTitle}>
            <h3 className="m-0 text-sm">{cfgTitle}</h3>
            {cfgFields ? (
              <>
                <div>
                  <div className={PROP_HEAD}>
                    <span className="inline-flex items-center gap-1">Dùng<HelpTip align="start">Tắt một cột thì trường tương ứng bị xóa ở lần đồng bộ sau và chuyển vào thùng rác.</HelpTip></span>
                    <span>Cột nguồn</span>
                    <span>Kiểu nguồn</span>
                    <span />
                    <span>Kiểu trường</span>
                    <span>Lưu ý</span>
                  </div>
                  {(cfgCols || []).map((p, i_p) => (
                    <div key={i_p} className={PROP_ROW}>
                      <input className="switch" type="checkbox" readOnly checked={p.on} disabled={p.key} aria-label={p.aria} />
                      <span className="font-mono font-medium truncate">{p.c}</span>
                      <span className="font-mono text-xs text-muted truncate">{p.t}</span>
                      <span className="text-faint" aria-hidden="true">→</span>
                      <span><Badge>{p.f}</Badge></span>
                      <span className={p.noteCls}>{p.note}</span>
                    </div>
                  ))}
                </div>
                <label className="setting-row py-1.5 px-0 hover:bg-transparent">
                  <span><b className="text-sm">Đồng bộ ngay khi lưu</b></span>
                  <input className="switch" type="checkbox" defaultChecked />
                </label>
              </>
            ) : null}
            {cfgSettings ? (
              <div className="grid grid-cols-3 gap-3">
                {(cfgConn || []).map((f, i_f) => (
                  <div key={i_f} className="af m-0">
                    {f.k === "Máy chủ đã khai" ? (
                      <span className="af-label-row">
                        <span className="af-label">{f.k}</span>
                        <HelpTip>Đổi máy chủ thì phải đặt lại bí mật đăng nhập. Bí mật lưu mã hóa, không hiện lại.</HelpTip>
                      </span>
                    ) : (
                      <span className="af-label">{f.k}</span>
                    )}
                    <input className={f.cls} defaultValue={f.v} aria-label={f.k} readOnly />
                  </div>
                ))}
              </div>
            ) : null}
            {cfgHistory ? (
              <>
                {hasRuns ? (
                  <table className="table">
                    <thead>
                      <tr><th>Lúc chạy</th><th>Người hoặc lịch</th><th>Kết quả</th><th className="text-right">Thời lượng</th><th>Trạng thái</th></tr>
                    </thead>
                    <tbody>
                      {(runs || []).map((r, i_r) => (
                        <tr key={i_r}>
                          <td className="whitespace-nowrap tabular-nums">{r.at}</td>
                          <td>{r.who}</td>
                          <td className="text-subtle">{r.note}</td>
                          <td className="num whitespace-nowrap">{r.dur}</td>
                          <td><span className={r.chip}>{r.st}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : null}
                {noRuns ? (
                  <EmptyState title="Không có lần đồng bộ">Bảng này đọc trực tiếp: mỗi lần xem truy vấn xuống nguồn, không chép dữ liệu.</EmptyState>
                ) : null}
              </>
            ) : null}
            {cfgInterval ? (
              <>
                <div className="af m-0">
                  <span className="af-label">Khoảng đồng bộ</span>
                  <div className="segmented grid-cols-4 self-start" role="radiogroup" aria-label="Khoảng đồng bộ">
                    {(intervals || []).map((i, i_i) => (
                      <button key={i_i} className={i.cls} type="button" role="radio" aria-checked={i.on} onClick={i.pick}>{i.label}</button>
                    ))}
                  </div>
                  <span className="af-hint">Sau 5 lần lỗi liên tiếp, đồng bộ định kỳ tự tắt và người quản lý kết nối nhận thông báo. Đồng bộ ngay thành công sẽ bật lại.</span>
                </div>
                <div className="af m-0 max-w-80">
                  <span className="af-label">Chạy vào phút</span>
                  <input className="input" defaultValue="00, 15, 30, 45 · giờ Việt Nam" aria-label="Chạy vào phút" readOnly />
                </div>
              </>
            ) : null}
          </div>
        </div>
      </Modal>
      {justCreated ? (
        <Toast onDone={dismissJust}><Icon d={IC.check} />Đã tạo bảng và đồng bộ xong 184.502 dòng trong 41 giây.</Toast>
      ) : null}
      {diffDone ? (
        <Toast onDone={dismissDiffDone}><Icon d={IC.check} />{diffDoneText}</Toast>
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
