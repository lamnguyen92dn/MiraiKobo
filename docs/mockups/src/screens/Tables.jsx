import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, HelpTip, EmptyState, SearchInput, Icon, IC } from "../shared/ui.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  folder: "M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6",
  sync: "M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5",
  plus: "M12 5v14M5 12h14",
  link: "M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",
  text: "M5 6h14M12 6v13M9 19h6",
  para: "M4 6h16M4 10h16M4 14h16M4 18h10",
  one: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 12l2 2 4-4",
  num: "M5 9h14M5 15h14M10 4 8 20M16 4l-2 16",
  many: "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  count: "M4 20h16M7 16V9M12 16V5M17 16v-4",
  fx: "M9 20c2 0 2-2 2.5-5L13 6c.5-2 1-3 3-3M7 10h8",
  filter: "M4 5h16l-6 8v5l-4 2v-7z",
  sort: "M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4",
  group: "M4 6h16M4 12h10M4 18h6",
  hide: "M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4.4-1",
  height: "M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4",
  share: "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  trash: "M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14",
  expand: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
  chevL: "M15 6l-6 6 6 6",
  arrow: "M5 12h14M13 6l6 6-6 6"
};
const ACTIVE = 'tables';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
// Mục cây bảng.
const TI_B = 'flex-1 min-w-0 flex gap-2 items-center h-8 px-2 border-0 rounded-md [font-family:inherit] text-sm text-left cursor-pointer whitespace-nowrap';
const TI_CLS = {
  db: TI_B + ' bg-transparent text-strong font-semibold hover:bg-hover',
  sub: TI_B + ' pl-7 bg-transparent text-fg hover:bg-hover',
  'sub on': TI_B + ' pl-7 bg-primary-50 text-primary font-medium',
  add: TI_B + ' pl-7 bg-transparent text-muted hover:bg-hover hover:text-strong',
  bin: TI_B + ' bg-transparent text-fg hover:bg-hover'
};
// Nút trên thanh công cụ kiểu xem.
const TB_B = 'inline-flex gap-1.5 items-center h-8 px-1.5 border-0 rounded-md [font-family:inherit] text-sm cursor-pointer whitespace-nowrap';
const TB = {
  base: TB_B + ' bg-transparent text-subtle hover:bg-hover hover:text-strong',
  act: TB_B + ' bg-primary-50 font-medium text-primary hover:bg-primary-100',
  on: TB_B + ' bg-primary-100 font-medium text-primary',
  view: TB_B + ' bg-transparent font-semibold text-strong hover:bg-hover'
};
// Lưới: dòng, ô. Chiều cao ô dữ liệu lấy từ biến --rh đặt trên khung lưới.
const ROW = 'grid grid-cols-[44px_160px_80px_76px_160px_132px_72px_104px_minmax(36px,1fr)] text-sm min-w-216';
const CELL = 'flex items-center gap-1.5 overflow-hidden whitespace-nowrap min-w-0';
const BR = ' border-r border-r-line';
const BR1 = ' border-r-2 border-r-line-strong'; // sau cột chính
const HEAD = CELL + ' h-9 border-b border-b-line bg-subtle-bg px-2 text-xs font-medium text-muted';
const BODY = CELL + ' min-h-(--rh) border-b border-b-line';
const FOOT = CELL + ' h-8 bg-subtle-bg px-2 text-xs';
// Bộ lớp từng loại ô. h: dòng tiêu đề, d: dòng dữ liệu, add: dòng thêm, f: dòng tổng; n: cột số thứ tự, 1: cột chính, num: cột số (căn phải).
const G = {
  hn: HEAD + BR,
  h: HEAD + BR,
  hnum: HEAD + BR + ' justify-end',
  h1: HEAD + BR1,
  hadd: HEAD + ' justify-center px-0',
  dn: BODY + BR + ' justify-between text-muted text-xs tabular-nums pr-1 pl-2',
  d: BODY + BR + ' px-2',
  d1: BODY + BR1 + ' px-2',
  num: BODY + BR + ' px-2 justify-end tabular-nums',
  last: BODY + ' px-2',
  add: BODY + BR + ' px-2',
  add1: BODY + BR1 + ' px-2',
  f: FOOT + BR + ' text-muted justify-end'
};
const FOOT_B = 'text-strong font-semibold tabular-nums ml-1'; // số trong dòng tổng
const OPT = 'chip chip-plain whitespace-nowrap';
const AV = 'w-6 h-6 rounded-full bg-primary-100 text-primary text-xs font-semibold inline-flex items-center justify-center flex-none';
// Hộp nổi của thanh công cụ.
const POP = 'absolute top-11 z-[6] border border-line rounded-lg bg-white shadow-pop p-3 flex flex-col gap-2.5 text-sm';
const POP_T = 'text-sm font-semibold text-strong';
// Ô của hộp chi tiết dòng.
const FL = 'flex flex-col gap-1';
const FV_B = 'min-h-8 border border-line-strong rounded-md py-1 px-2.5 flex flex-wrap gap-1.5 items-center text-sm';
const FV = FV_B + ' bg-white text-fg';
const FV_RO = FV_B + ' bg-subtle-bg text-subtle';
const TI = (name, ic, kind, mark, tip) => ({ name, d: I[ic], cls: TI_CLS[kind], on: kind === 'sub on', mark: mark || '', tip: tip || name });
const TREE = [
  TI('Hành chính', 'folder', 'db', 'more', 'Nhóm bảng Hành chính'),
  TI('Danh mục phòng họp', 'table', 'sub on'),
  TI('Lịch đặt phòng', 'table', 'sub'),
  TI('Văn phòng phẩm', 'table', 'sub'),
  TI('Yêu cầu sửa chữa', 'table', 'sub'),
  TI('Nhà cung cấp', 'table', 'sub'),
  TI('Tạo bảng', 'plus', 'add'),
  TI('Nhân sự (nguồn ngoài)', 'db', 'db', 'lock', 'Đồng bộ một chiều từ CSDL nhân sự, chỉ đọc'),
  TI('Nhân viên', 'sync', 'sub', 'lock', 'Bảng đồng bộ: không sửa được dữ liệu, chỉ thêm trường tính toán'),
  TI('Phòng ban', 'sync', 'sub', 'lock', 'Bảng đồng bộ: không sửa được dữ liệu, chỉ thêm trường tính toán')
];
const ST = { 'Trống': 'chip chip-ok', 'Có lịch': 'chip chip-warn', 'Bảo trì': 'chip chip-err' };
const INIT = { 'Phạm Thu Hà': 'PH', 'Đỗ Văn Long': 'ĐL' };
const COLS = [
  { id: 'name', name: 'Tên phòng', ic: 'text', tip: 'Trường chính · Văn bản', main: true },
  { id: 'floor', name: 'Tầng', ic: 'one', tip: 'Chọn một' },
  { id: 'seats', name: 'Sức chứa', ic: 'num', tip: 'Số', num: true },
  { id: 'eq', name: 'Thiết bị', ic: 'many', tip: 'Chọn nhiều' },
  { id: 'owner', name: 'Phụ trách', ic: 'user', tip: 'Người' },
  { id: 'bookings', name: 'Lượt đặt', ic: 'count', tip: 'Đếm · từ liên kết Lịch đặt phòng', num: true },
  { id: 'st', name: 'Tình trạng', ic: 'fx', tip: 'Công thức' }
];
const HIDDEN = [{ id: 'maint', name: 'Bảo trì đến', ic: 'cal' }, { id: 'link', name: 'Lịch đặt phòng', ic: 'link' }, { id: 'note', name: 'Ghi chú nội bộ', ic: 'para' }];
const ROWS = [
  { n: 1, name: 'Phòng họp 1A', floor: 'Tầng 1', seats: 20, eq: ['Máy chiếu', 'Họp trực tuyến'], owner: 'Phạm Thu Hà', st: 'Trống', bookings: 14, links: 19, maint: '—', note: 'Chìa khóa dự phòng ở bàn lễ tân' },
  { n: 2, name: 'Phòng khách tầng 1', floor: 'Tầng 1', seats: 6, eq: ['Màn hình'], owner: 'Phạm Thu Hà', st: 'Có lịch', stAt: ' 10:00', bookings: 9, links: 12, maint: '—', note: 'Ưu tiên tiếp khách của Ban Giám đốc' },
  { n: 3, name: 'Phòng họp 2B', floor: 'Tầng 2', seats: 8, eq: ['Màn hình'], owner: 'Đỗ Văn Long', st: 'Trống', bookings: 21, links: 29, maint: '—', note: '—' },
  { n: 4, name: 'Phòng họp 2C', floor: 'Tầng 2', seats: 10, eq: ['Máy chiếu'], owner: 'Đỗ Văn Long', st: 'Bảo trì', bookings: 6, links: 8, maint: '09/12/2026', note: 'Thay điều hòa đến 09/12' },
  { n: 5, name: 'Phòng họp 3A', floor: 'Tầng 3', seats: 12, eq: ['Họp trực tuyến', 'Màn hình'], owner: 'Đỗ Văn Long', st: 'Có lịch', stAt: ' 13:30', bookings: 27, links: 37, maint: '—', note: 'Loa đang rè, đã báo sửa YC-0412',
    comments: [
      { init: 'ĐL', who: 'Đỗ Văn Long', at: '03/12 16:20', mention: '@Phạm Thu Hà ', text: 'loa phòng này bị rè, chiều nay họp trực tuyến nghe không rõ.' },
      { init: 'PH', who: 'Phạm Thu Hà', at: '03/12 16:45', mention: '', text: 'Đã tạo yêu cầu sửa chữa YC-0412, hẹn thay loa sáng thứ Hai.' }
    ],
    history: [
      { who: 'Phạm Thu Hà', at: '03/12 16:46', field: 'Ghi chú nội bộ', from: '—', to: 'Loa đang rè, đã báo sửa YC-0412' },
      { who: 'Đỗ Văn Long', at: '02/12 10:05', field: 'Thiết bị', from: 'Màn hình', to: 'Họp trực tuyến, Màn hình' },
      { who: 'Phạm Thu Hà', at: '28/11 09:14', field: 'Sức chứa', from: '10', to: '12' },
      { who: 'Phạm Thu Hà', at: '20/11 14:00', field: 'Tạo dòng', from: '(chưa có)', to: 'Nhập từ tệp phong_hop.xlsx' }
    ] },
  { n: 6, name: 'Phòng họp 3B', floor: 'Tầng 3', seats: 8, eq: ['Màn hình'], owner: 'Đỗ Văn Long', st: 'Trống', bookings: 11, links: 15, maint: '—', note: '—' },
  { n: 7, name: 'Hội trường', floor: 'Tầng 4', seats: 80, eq: ['Âm thanh', 'Máy chiếu'], owner: 'Phạm Thu Hà', st: 'Có lịch', stAt: ' 15:00', bookings: 5, links: 8, maint: '—', note: 'Đặt trước tối thiểu 2 ngày' }
];
const deco = (r) => ({
  ...r,
  ownerInit: INIT[r.owner],
  floorCls: OPT,
  stCls: ST[r.st],
  st: r.st + (r.stAt || ''),
  comments: r.comments || [],
  noComments: !(r.comments && r.comments.length),
  history: (r.history || [{ who: 'Phạm Thu Hà', at: '20/11 14:00', field: 'Tạo dòng', from: '(chưa có)', to: 'Nhập từ tệp phong_hop.xlsx' }]).map((h) => ({ ...h, init: INIT[h.who] }))
});
const TOOLS = [
  ['filter', 'Lọc 3', 'filter', true], ['sort', 'Sắp xếp', 'sort', false], ['group', 'Gom nhóm 1', 'group', true],
  ['fields', 'Ẩn 3 trường', 'hide', true], ['height', 'Chiều cao', 'height', false], ['share', 'Chia sẻ kiểu xem', 'share', false]
];

function useTables() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const sel = s.sel || 5;
  const open = !!s.open;
  const tab = s.tab || 'history';
  const pop = s.pop === undefined ? 'filter' : s.pop;
  const rh = s.rh || 's';
  const find = !!s.find;
  const hidden = s.hidden || { maint: true, link: true, note: true };
  const floors = ['Tầng 1', 'Tầng 2', 'Tầng 3', 'Tầng 4'];
  const groups = floors.map((f) => {
    const rows = ROWS.filter((r) => r.floor === f);
    return {
      name: f, count: rows.length, seats: rows.reduce((a, r) => a + r.seats, 0), cls: OPT,
      rows: rows.map((r) => ({ ...deco(r), on: r.n === sel,
        cls: ROW + ' cursor-pointer bg-white ' + (r.n === sel ? '[&>span]:bg-primary-50' : 'hover:[&>span]:bg-subtle-bg'),
        nCls: G.dn + (r.n === sel ? ' [box-shadow:inset_2px_0_0_var(--color-primary)]' : ''), pick: () => setState({ sel: r.n, open: true, pop: null }) }))
    };
  });
  const cur = deco(ROWS.find((r) => r.n === sel));
  const go = (d) => () => setState({ sel: ((sel - 1 + d + ROWS.length) % ROWS.length) + 1 });
  return {
    nav: NAV,
    tree: TREE,
    tools: TOOLS.map(([id, label, ic, act]) => ({ label, d: I[ic], open: pop === id, cls: TB[pop === id ? 'on' : act ? 'act' : 'base'], pick: () => setState({ pop: pop === id ? null : id }) })),
    popFilter: pop === 'filter', popSort: pop === 'sort', popGroup: pop === 'group', popFields: pop === 'fields', popHeight: pop === 'height', popShare: pop === 'share',
    fieldList: COLS.slice(1).concat(HIDDEN).map((c) => ({ name: c.name, d: I[c.ic], on: !hidden[c.id], toggle: () => setState({ hidden: { ...hidden, [c.id]: !hidden[c.id] } }) })),
    heights: [['s', 'Nhỏ'], ['m', 'Vừa'], ['l', 'Lớn']].map(([id, label]) => ({ label, on: id === rh, cls: id === rh ? 'on' : '', pick: () => setState({ rh: id }) })),
    gridCls: 'overflow-x-auto ' + (rh === 'm' ? '[--rh:48px]' : rh === 'l' ? '[--rh:72px]' : '[--rh:36px]'),
    cols: COLS.map((c) => ({ name: c.name, d: I[c.ic], tip: c.tip, cls: c.main ? G.h1 : c.num ? G.hnum : G.h })),
    groups,
    sel: cur,
    isOpen: open,
    find, openFind: () => setState({ find: true, pop: null }), closeFind: () => setState({ find: false }),
    closeRow: () => setState({ open: false }),
    prevRow: go(-1), nextRow: go(1),
    tabs: [
      { label: 'Bình luận', n: cur.comments.length, on: tab === 'comments', cls: tab === 'comments' ? 'on' : '', pick: () => setState({ tab: 'comments' }) },
      { label: 'Lịch sử', n: cur.history.length, on: tab === 'history', cls: tab === 'history' ? 'on' : '', pick: () => setState({ tab: 'history' }) }
    ],
    isComments: tab === 'comments',
    isHistory: tab === 'history'
  };
}

const HELP = (
  <>
    <h3>Quyền xem</h3>
    <p>Bảng nội bộ của Phòng Tổng hợp. Phòng khác chỉ xem được 6 trường. Trường ẩn theo quyền không có ở lưới, chi tiết dòng, API, tệp xuất và câu trả lời của Trợ lý.</p>
    <h3>Bảng đồng bộ</h3>
    <p>Nhóm Nhân sự (nguồn ngoài) đồng bộ một chiều từ CSDL nhân sự. Bảng đồng bộ không sửa được dữ liệu, chỉ thêm được trường tính toán.</p>
    <h3>Trường tính toán</h3>
    <p>Lượt đặt và Tình trạng tự tính, chỉ đọc ở lưới và ở hộp chi tiết dòng.</p>
    <h3>Kiểu xem</h3>
    <ul>
      <li>Ẩn trường chỉ để gọn lưới. Người có quyền vẫn thấy trường đó ở mục Trường ẩn trong kiểu xem này.</li>
      <li>Sắp xếp theo một hay nhiều trường. Dòng mới vẫn hiện đúng chỗ.</li>
      <li>Liên kết chia sẻ không công khai: người mở phải đăng nhập và có quyền xem bảng. Hết hạn thì liên kết ngừng mở được.</li>
    </ul>
    <h3>Lịch sử</h3>
    <p>Lịch sử thay đổi của từng dòng được lưu 180 ngày.</p>
  </>
);
const ChevD = () => <Icon d={IC.chevD} size={14} stroke={2} />;
// Ô chọn trong hộp nổi (mockup tĩnh).
const Sel = ({ v, label, className = "" }) => (
  <div className={`sel-sm min-w-0 ${className}`}>
    <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label={`${label}: ${v}`}><span className="truncate">{v}</span><ChevD /></button>
  </div>
);
const XBtn = ({ label }) => <button className="icon-btn" type="button" aria-label={label}><Icon d={IC.x} size={14} stroke={2} /></button>;
const FR = 'grid grid-cols-[72px_128px_156px_minmax(0,1fr)_28px] gap-1.5 items-center';
const FRG = 'grid grid-cols-[84px_96px_64px_minmax(0,1fr)_28px] gap-1.5 items-center';

export default function Tables() {
  const { nav, tree, tools, popFilter, popSort, popGroup, popFields, fieldList, popHeight, heights, popShare, gridCls, cols, groups, isOpen, find, openFind, closeFind, sel, prevRow, nextRow, closeRow, tabs, isComments, isHistory } = useTables();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Phòng Tổng hợp", ["Bảng dữ liệu", "#/Tables"], "Hành chính"]}
            title="Danh mục phòng họp"
            status={<span className="chip chip-info">Thuộc gói Đặt phòng họp</span>}
            meta="Bảng nội bộ của Phòng Tổng hợp · Phòng khác xem được 6 trường"
            help={HELP}
            actions={<button className="btn" type="button"><Icon d={I.shield} />Quyền</button>}
          />
          <div className="grid grid-cols-[184px_minmax(0,1fr)] gap-4 items-start">
            <nav className="bg-white border border-line rounded-lg p-2 flex flex-col gap-px" aria-label="Nhóm bảng và bảng">
              <div className="nav-label pt-1 pb-1.5 px-2">Nhóm bảng</div>
              {(tree || []).map((t, i_t) => (
                <div key={i_t} className="flex items-center gap-0.5 min-w-0">
                  <button className={t.cls} type="button" title={t.tip} aria-current={t.on ? "page" : undefined}>
                    <Icon d={t.d} size={15} className={t.on ? "flex-none" : "flex-none text-muted"} />
                    <span className="truncate">{t.name}</span>
                    {t.mark === "lock" ? <span className="ml-auto inline-flex text-muted" role="img" aria-label="Chỉ đọc"><Icon d={I.lock} size={13} /></span> : null}
                  </button>
                  {t.mark === "more" ? <button className="icon-btn flex-none" type="button" aria-label={`Thao tác với ${t.tip.toLowerCase()}`}><Icon d={IC.more} size={16} /></button> : null}
                </div>
              ))}
              <div className="flex border-t border-line mt-1.5 pt-1.5">
                <button className={TI_CLS.bin} type="button"><Icon d={I.trash} size={15} className="flex-none text-muted" />Thùng rác</button>
              </div>
            </nav>
            <section className="relative border border-line rounded-lg bg-white min-w-0" aria-label="Lưới · Tất cả phòng">
              <div className="flex gap-0.5 items-center py-2 px-2 border-b border-line relative flex-wrap" role="toolbar" aria-label="Thanh công cụ kiểu xem">
                <button className={TB.view} type="button" aria-haspopup="listbox">
                  <Icon d={I.table} size={16} className="text-primary" />
                  Lưới · Tất cả phòng
                  <ChevD />
                </button>
                <span className="w-px h-5 bg-line mx-1" aria-hidden="true" />
                {(tools || []).map((b, i_b) => (
                  <button key={i_b} className={b.cls} type="button" onClick={b.pick} aria-expanded={b.open}>
                    <Icon d={b.d} size={15} />
                    {b.label}
                  </button>
                ))}
                <span className="grow" />
                {find ? (
                  <span className="flex items-center gap-0.5">
                    <SearchInput placeholder="Tìm trong kiểu xem" className="w-52 min-w-0" />
                    <button className="icon-btn" type="button" aria-label="Đóng ô tìm" onClick={closeFind}><Icon d={IC.x} size={14} stroke={2} /></button>
                  </span>
                ) : (
                  <button className="icon-btn" type="button" aria-label="Tìm trong kiểu xem" title="Tìm trong kiểu xem" onClick={openFind}><Icon d={IC.search} size={16} /></button>
                )}
                {popFilter ? (
                  <div className={`${POP} left-48 w-136`} role="dialog" aria-label="Bộ lọc">
                    <div className="flex items-center gap-2">
                      <b className={POP_T}>Lọc dòng</b>
                      <span className="grow" />
                      <button className="btn ghost sm -mr-1.5" type="button">Chép từ kiểu xem khác</button>
                    </div>
                    <div className={FR}>
                      <span className="text-muted">Khi</span>
                      <Sel v="Sức chứa" label="Trường" />
                      <Sel v="lớn hơn hoặc bằng" label="Phép so sánh" />
                      <input className="input sm w-full" defaultValue="6" aria-label="Giá trị" />
                      <XBtn label="Xóa điều kiện" />
                    </div>
                    <div className="grid grid-cols-[72px_minmax(0,1fr)_28px] gap-1.5 items-start">
                      <Sel v="Và" label="Nối điều kiện" />
                      <div className="bg-subtle-bg rounded-md p-2 flex flex-col gap-1.5" role="group" aria-label="Nhóm điều kiện">
                        <div className={FRG}>
                          <span className="text-muted pl-1">Khi</span>
                          <Sel v="Thiết bị" label="Trường" />
                          <Sel v="có" label="Phép so sánh" />
                          <input className="input sm w-full" defaultValue="Màn hình" aria-label="Giá trị" />
                          <XBtn label="Xóa điều kiện" />
                        </div>
                        <div className={FRG}>
                          <Sel v="Hoặc" label="Nối điều kiện" />
                          <Sel v="Thiết bị" label="Trường" />
                          <Sel v="có" label="Phép so sánh" />
                          <input className="input sm w-full" defaultValue="Máy chiếu" aria-label="Giá trị" />
                          <XBtn label="Xóa điều kiện" />
                        </div>
                        <button className="btn ghost sm self-start" type="button"><Icon d={IC.plus} />Thêm điều kiện vào nhóm</button>
                      </div>
                      <XBtn label="Xóa nhóm điều kiện" />
                    </div>
                    <div className="flex gap-1 border-t border-line pt-2">
                      <button className="btn ghost sm -ml-1.5" type="button"><Icon d={IC.plus} />Thêm điều kiện</button>
                      <button className="btn ghost sm" type="button"><Icon d={IC.plus} />Thêm nhóm điều kiện</button>
                    </div>
                  </div>
                ) : null}
                {popSort ? (
                  <div className={`${POP} left-68 w-80`} role="dialog" aria-label="Sắp xếp">
                    <div className="flex items-center gap-1"><b className={POP_T}>Chưa sắp xếp</b><HelpTip label="Giải thích sắp xếp">Sắp xếp theo một hay nhiều trường. Dòng mới vẫn hiện đúng chỗ.</HelpTip></div>
                    <Sel v="Chọn trường để sắp xếp" label="Sắp xếp theo" className="w-56" />
                  </div>
                ) : null}
                {popGroup ? (
                  <div className={`${POP} left-88 w-90`} role="dialog" aria-label="Gom nhóm">
                    <b className={POP_T}>Gom nhóm theo</b>
                    <div className="grid grid-cols-[minmax(0,1fr)_112px_28px] gap-1.5 items-center">
                      <Sel v="Tầng" label="Trường" />
                      <Sel v="A → Z" label="Thứ tự" />
                      <XBtn label="Bỏ cấp gom nhóm" />
                    </div>
                    <button className="btn ghost sm self-start -ml-1.5" type="button"><Icon d={IC.plus} />Thêm cấp gom nhóm</button>
                  </div>
                ) : null}
                {popFields ? (
                  <div className={`${POP} left-112 w-72 gap-2`} role="dialog" aria-label="Ẩn trường">
                    <SearchInput placeholder="Tìm trường" className="w-full" />
                    <div className="flex flex-col">
                      {(fieldList || []).map((f, i_f) => (
                        <label key={i_f} className="flex items-center gap-2 h-8 cursor-pointer">
                          <Icon d={f.d} size={14} className="text-muted flex-none" />
                          <span className="flex-1 min-w-0 truncate">{f.name}</span>
                          <input className="switch" type="checkbox" checked={f.on} onChange={f.toggle} />
                        </label>
                      ))}
                    </div>
                    <div className="flex justify-between border-t border-line pt-2">
                      <button className="btn ghost sm -ml-1.5" type="button">Ẩn hết</button>
                      <button className="btn ghost sm -mr-1.5" type="button">Hiện hết</button>
                    </div>
                  </div>
                ) : null}
                {popHeight ? (
                  <div className={`${POP} left-136 w-64`} role="dialog" aria-label="Chiều cao dòng">
                    <b className={POP_T}>Chiều cao dòng</b>
                    <div className="segmented" role="radiogroup" aria-label="Chiều cao dòng">
                      {(heights || []).map((h, i_h) => (
                        <button key={i_h} className={h.cls} type="button" role="radio" aria-checked={h.on} onClick={h.pick}>{h.label}</button>
                      ))}
                    </div>
                  </div>
                ) : null}
                {popShare ? (
                  <div className={`${POP} right-2 w-84`} role="dialog" aria-label="Chia sẻ kiểu xem">
                    <div className="flex items-center gap-1">
                      <b className={POP_T}>Chia sẻ kiểu xem trong công ty</b>
                      <HelpTip label="Giải thích liên kết chia sẻ" align="end">Người mở phải đăng nhập MiraiKobo và có quyền xem bảng. Trường bị ẩn với họ vẫn ẩn. Hết hạn thì liên kết ngừng mở được.</HelpTip>
                    </div>
                    <span className="chip chip-plain self-start"><Icon d={I.lock} size={12} stroke={2} />Cần đăng nhập</span>
                    <div className="flex gap-1.5">
                      <input className="input sm flex-1 min-w-0 font-mono text-xs" value="kobo.local/v/phong-hop-tat-ca" readOnly aria-label="Liên kết kiểu xem" />
                      <button className="btn sm" type="button">Chép</button>
                    </div>
                    <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-1.5 items-center">
                      <span className="text-muted">Hết hạn</span>
                      <Sel v="31/12/2026" label="Hết hạn" />
                    </div>
                    <div className="border-t border-line pt-2.5">
                      <button className="btn sm danger-outline" type="button">Thu hồi liên kết</button>
                    </div>
                  </div>
                ) : null}
              </div>
              <div className={gridCls} role="grid" aria-label="Danh mục phòng họp">
                <div className={ROW} role="row">
                  <span className={G.hn} role="columnheader">#</span>
                  {(cols || []).map((c, i_c) => (
                    <span key={i_c} className={c.cls} title={c.tip} role="columnheader">
                      <Icon d={c.d} size={13} className="flex-none" />
                      {c.name}
                    </span>
                  ))}
                  <span className={G.hadd}><button className="icon-btn w-7 h-7" type="button" aria-label="Thêm trường"><Icon d={IC.plus} size={14} /></button></span>
                </div>
                {(groups || []).map((grp, i_grp) => (
                  <Fragment key={i_grp}>
                    <div className="flex gap-2 items-center h-8 px-2.5 bg-subtle-bg border-b border-line text-xs min-w-216" role="row">
                      <Icon d={IC.chevD} size={13} stroke={2.2} className="text-muted" />
                      <span className="text-muted">Tầng</span>
                      <span className={grp.cls}>{grp.name}</span>
                      <span className="text-muted tabular-nums">{grp.count} dòng · tổng {grp.seats} chỗ</span>
                    </div>
                    {(grp.rows || []).map((r, i_r) => (
                      <div key={i_r} className={r.cls} role="row" onClick={r.pick} aria-selected={r.on}>
                        <span className={r.nCls}>
                          {r.n}
                          <button className="w-6 h-6 rounded-sm border-0 bg-transparent inline-flex items-center justify-center text-muted hover:bg-hover hover:text-strong cursor-pointer" type="button" aria-label={`Mở rộng dòng ${r.n}`}>
                            <Icon d={I.expand} size={12} stroke={2.2} />
                          </button>
                        </span>
                        <span className={G.d1 + ' font-medium text-strong'}>{r.name}</span>
                        <span className={G.d}><span className={r.floorCls}>{r.floor}</span></span>
                        <span className={G.num}>{r.seats}</span>
                        <span className={G.d}>
                          {(r.eq || []).map((q, i_q) => (
                            <span key={i_q} className={OPT}>{q}</span>
                          ))}
                        </span>
                        <span className={G.d}><span className={AV}>{r.ownerInit}</span>{r.owner}</span>
                        <span className={G.num}>{r.bookings}</span>
                        <span className={G.d}><span className={r.stCls}>{r.st}</span></span>
                        <span className={G.last} />
                      </div>
                    ))}
                  </Fragment>
                ))}
                <div className={ROW} role="row">
                  <span className={G.add}><button className="icon-btn w-7 h-7" type="button" aria-label="Thêm dòng"><Icon d={IC.plus} size={14} /></button></span>
                  <span className={G.add1} />
                  {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={G.add} />)}
                  <span className={G.last} />
                </div>
                <div className={ROW} role="row">
                  <span className={FOOT + BR + ' text-strong font-semibold tabular-nums'}>7</span>
                  <span className={FOOT + BR1 + ' text-muted'}>dòng</span>
                  <span className={G.f}>Duy nhất<b className={FOOT_B}>4</b></span>
                  <span className={G.f}>Tổng<b className={FOOT_B}>144</b></span>
                  <span className={G.f}>Có giá trị<b className={FOOT_B}>100%</b></span>
                  <span className={G.f}>Duy nhất<b className={FOOT_B}>2</b></span>
                  <span className={G.f}>TB<b className={FOOT_B}>13,3</b></span>
                  <span className={G.f}>Trống<b className={FOOT_B}>3</b></span>
                  <span className={FOOT} />
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Modal open={isOpen} title={sel.name} onClose={closeRow} width={880} className="pb-0">
        <div className="flex items-center gap-1 -mt-2">
          <span className="text-xs text-muted">Danh mục phòng họp · dòng {sel.n}</span>
          <span className="grow" />
          <button className="icon-btn" type="button" aria-label="Dòng trước" onClick={prevRow}><Icon d={I.chevL} size={16} stroke={2} /></button>
          <button className="icon-btn" type="button" aria-label="Dòng sau" onClick={nextRow}><Icon d={IC.chevR} size={16} stroke={2} /></button>
          <button className="icon-btn -mr-1" type="button" aria-label="Thêm thao tác"><Icon d={IC.more} size={16} /></button>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_300px] -mx-4 border-t border-line">
          <div className="p-4 flex flex-col gap-3">
            <div className={FL}><span className="text-xs text-muted"><b className="font-medium text-subtle">Tầng</b> · Chọn một</span><div className={FV}><span className={sel.floorCls}>{sel.floor}</span></div></div>
            <div className={FL}><span className="text-xs text-muted"><b className="font-medium text-subtle">Sức chứa</b> · Số</span><div className={FV + ' tabular-nums'}>{sel.seats}</div></div>
            <div className={FL}>
              <span className="text-xs text-muted"><b className="font-medium text-subtle">Thiết bị</b> · Chọn nhiều</span>
              <div className={FV}>
                {(sel.eq || []).map((q, i_q) => (
                  <span key={i_q} className={OPT}>{q}</span>
                ))}
              </div>
            </div>
            <div className={FL}>
              <span className="text-xs text-muted"><b className="font-medium text-subtle">Phụ trách</b> · Người</span>
              <div className={FV}><span className={AV}>{sel.ownerInit}</span>{sel.owner}</div>
            </div>
            <div className={FL}><span className="text-xs text-muted"><b className="font-medium text-subtle">Lượt đặt tháng này</b> · Đếm, từ liên kết Lịch đặt phòng</span><div className={FV_RO + ' tabular-nums'}>{sel.bookings}</div></div>
            <div className={FL}><span className="text-xs text-muted"><b className="font-medium text-subtle">Tình trạng</b> · Công thức</span><div className={FV_RO}><span className={sel.stCls}>{sel.st}</span></div></div>
            <div className="border-t border-line pt-2 flex flex-col gap-3">
              <button className="btn ghost sm self-start -ml-2" type="button" aria-expanded="true"><Icon d={IC.chevD} size={14} stroke={2} />Trường ẩn trong kiểu xem này (3)</button>
              <div className={FL}><span className="text-xs text-muted"><b className="font-medium text-subtle">Bảo trì đến</b> · Ngày</span><div className={FV}>{sel.maint}</div></div>
              <div className={FL}><span className="text-xs text-muted"><b className="font-medium text-subtle">Lịch đặt phòng</b> · Liên kết tới bảng</span><div className={FV}>{sel.links} lịch đặt</div></div>
              <div className={FL}>
                <span className="text-xs text-muted"><b className="font-medium text-subtle">Ghi chú nội bộ</b> · Văn bản dài · chỉ Phòng Tổng hợp thấy</span>
                <div className={FV}>{sel.note}</div>
              </div>
            </div>
            <button className="btn ghost sm self-start -ml-2" type="button"><Icon d={IC.plus} />Thêm trường</button>
          </div>
          <div className="border-l border-line flex flex-col min-h-120">
            <div className="tabs px-4" role="tablist" aria-label="Hoạt động của dòng">
              {(tabs || []).map((t, i_t) => (
                <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}<span className="tab-count">{t.n}</span></button>
              ))}
            </div>
            {isComments ? (
              <div className="flex flex-col gap-3 p-4 flex-1">
                {(sel.comments || []).map((c, i_c) => (
                  <div key={i_c} className="flex gap-2 items-start">
                    <span className={AV}>{c.init}</span>
                    <div className="min-w-0">
                      <div className="flex gap-2 items-baseline"><b className="text-sm font-semibold text-strong">{c.who}</b><span className="text-xs text-muted tabular-nums">{c.at}</span></div>
                      <p className="mt-0.5 mb-0 mx-0 text-sm text-fg"><span className="text-primary font-medium">{c.mention}</span>{c.text}</p>
                    </div>
                  </div>
                ))}
                {sel.noComments ? <EmptyState compact title="Chưa có bình luận về dòng này" /> : null}
                <span className="grow" />
                <input className="input" placeholder="Bình luận, gõ @ để nhắc tên…" aria-label="Viết bình luận" />
              </div>
            ) : null}
            {isHistory ? (
              <div className="px-4 pb-4 flex flex-col">
                {(sel.history || []).map((h, i_h) => (
                  <div key={i_h} className="flex flex-col gap-1 py-2.5 border-b border-line">
                    <div className="flex gap-2 items-center">
                      <span className={AV}>{h.init}</span>
                      <b className="text-sm font-medium text-strong">{h.who}</b>
                      <span className="ml-auto text-xs text-muted tabular-nums">{h.at}</span>
                    </div>
                    <span className="pl-8 text-xs text-muted">{h.field}</span>
                    <div className="pl-8 text-xs flex gap-1.5 flex-wrap items-center">
                      <span className="text-muted line-through">{h.from}</span>
                      <Icon d={I.arrow} size={12} className="text-faint" />
                      <span className="text-fg">{h.to}</span>
                    </div>
                  </div>
                ))}
                <p className="text-xs text-muted mt-2.5 mb-0">Lịch sử thay đổi được lưu 180 ngày.</p>
              </div>
            ) : null}
          </div>
        </div>
      </Modal>
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
