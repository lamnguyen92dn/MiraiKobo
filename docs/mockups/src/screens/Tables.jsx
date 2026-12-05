import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";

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
  share: "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4"
};
const ACTIVE = 'tables';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
// Mục cây bảng. Giữ lớp "sub" của styles.css: nó cho mục con cỡ chữ 14px.
const TI_B = 'flex gap-2 items-center py-1.5 px-2 rounded-lg whitespace-nowrap overflow-hidden text-ellipsis';
const TI_CLS = {
  db: TI_B + ' text-strong font-semibold hover:bg-bg',
  sub: 'sub ' + TI_B + ' pl-6.5 text-fg hover:bg-bg',
  'sub on': 'sub ' + TI_B + ' pl-6.5 bg-[#f2f5fc] text-primary font-semibold',
  add: TI_B + ' pl-6.5 text-muted hover:bg-bg',
  bin: TI_B + ' text-fg hover:bg-bg'
};
// Nút trên thanh công cụ kiểu xem.
const TB_B = 'inline-flex gap-1.5 items-center h-8 py-0 px-2.25 border-0 rounded-lg [font-family:inherit] [font-style:inherit] leading-[inherit] cursor-pointer whitespace-nowrap';
const TB = {
  base: TB_B + ' bg-transparent [font-weight:inherit] text-[13px] text-[#4b5563] hover:bg-bg hover:text-strong',
  act: TB_B + ' bg-[#f2f5fc] font-medium text-[13px] text-primary',
  on: TB_B + ' bg-[#e8edf8] font-semibold text-[13px] text-primary',
  view: TB_B + ' bg-transparent font-semibold text-[13.5px] text-strong hover:bg-bg'
};
// Lưới: dòng, ô. Chiều cao ô dữ liệu lấy từ biến --rh đặt trên khung lưới.
const ROW = 'grid grid-cols-[48px_168px_84px_76px_168px_136px_76px_106px_40px] text-[13px] min-w-225.5';
const CELL = 'flex items-center gap-1.25 overflow-hidden whitespace-nowrap min-w-0';
const BR = ' border-r border-r-[#f1f2f5]';
const BR1 = ' border-r-2 border-r-line-strong'; // sau cột chính
const HEAD = CELL + ' min-h-8.5 border-b border-b-line bg-[#f9fafb] px-2';
const BODY = CELL + ' min-h-(--rh) border-b border-b-line';
const FOOT = CELL + ' min-h-8 bg-[#f9fafb] px-2 text-[12px]';
// Bộ lớp từng loại ô. h: dòng tiêu đề, d: dòng dữ liệu, add: dòng thêm, f: dòng tổng; n: cột số thứ tự, 1: cột chính, num: cột số (căn phải).
const G = {
  hn: HEAD + BR + ' justify-between pr-1 text-[#4b5563] font-medium text-[12.5px]',
  h: HEAD + BR + ' text-[#4b5563] font-medium text-[12.5px]',
  h1: HEAD + BR1 + ' text-[#4b5563] font-medium text-[12.5px]',
  hadd: HEAD + BR + ' justify-center text-muted text-[16px] font-normal',
  dn: BODY + BR + ' justify-between text-[#9aa1ad] text-[12px] pr-1 pl-2',
  d: BODY + BR + ' px-2',
  d1: BODY + BR1 + ' px-2',
  num: BODY + BR + ' px-2 justify-end',
  add: BODY + BR + ' px-2 text-muted text-[16px] cursor-pointer',
  add1: BODY + BR1 + ' px-2 text-muted text-[16px] cursor-pointer',
  f: FOOT + BR + ' text-muted justify-end'
};
const FOOT_B = 'text-strong font-semibold ml-1'; // số trong dòng tổng
const SEL = 'inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap';
// Ô của khung chi tiết dòng.
const FL = 'flex flex-col gap-1';
const FL_S = 'flex gap-1.5 items-center text-muted text-[12px] font-medium';
const FV_B = 'min-h-9 border border-line-strong rounded-[10px] py-1.5 px-2.5 flex flex-wrap gap-1.25 items-center text-[13.5px]';
const FV = FV_B + ' bg-white';
const FV_RO = FV_B + ' bg-[#f9fafb] text-[#4b5563]';
const TI = (name, ic, kind, mark, tip) => ({ name, d: I[ic], cls: TI_CLS[kind], mark: mark || '', tip: tip || name });
const TREE = [
  TI('Hành chính', 'folder', 'db', '⋯', 'Nhóm bảng Hành chính'),
  TI('Danh mục phòng họp', 'table', 'sub on'),
  TI('Lịch đặt phòng', 'table', 'sub'),
  TI('Văn phòng phẩm', 'table', 'sub'),
  TI('Yêu cầu sửa chữa', 'table', 'sub'),
  TI('Nhà cung cấp', 'table', 'sub'),
  TI('+ Tạo bảng', 'plus', 'add'),
  TI('Nhân sự (nguồn ngoài)', 'db', 'db', '🔒', 'Đồng bộ một chiều từ CSDL nhân sự, chỉ đọc'),
  TI('Nhân viên', 'sync', 'sub', '🔒', 'Bảng đồng bộ: không sửa được dữ liệu, chỉ thêm trường tính toán'),
  TI('Phòng ban', 'sync', 'sub', '🔒', 'Bảng đồng bộ: không sửa được dữ liệu, chỉ thêm trường tính toán')
];
const FLOOR = { 'Tầng 1': SEL + ' bg-[#e8edf8] text-primary', 'Tầng 2': SEL + ' bg-[#e3f4ec] text-[#0f6b4e]', 'Tầng 3': SEL + ' bg-[#fdf1dc] text-[#8a5300]', 'Tầng 4': SEL + ' bg-[#eef0f3] text-[#4b5563]' };
const ST = { 'Trống': 'chip chip-ok', 'Có lịch': 'chip chip-warn', 'Bảo trì': 'chip chip-err' };
const INIT = { 'Phạm Thu Hà': 'PH', 'Đỗ Văn Long': 'ĐL' };
const COLS = [
  { id: 'name', name: 'Tên phòng', ic: 'text', tip: 'Trường chính · Văn bản', main: true },
  { id: 'floor', name: 'Tầng', ic: 'one', tip: 'Chọn một' },
  { id: 'seats', name: 'Sức chứa', ic: 'num', tip: 'Số' },
  { id: 'eq', name: 'Thiết bị', ic: 'many', tip: 'Chọn nhiều' },
  { id: 'owner', name: 'Phụ trách', ic: 'user', tip: 'Người' },
  { id: 'bookings', name: 'Lượt đặt', ic: 'count', tip: 'Đếm · từ liên kết Lịch đặt phòng' },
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
  floorCls: FLOOR[r.floor],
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
  const hidden = s.hidden || { maint: true, link: true, note: true };
  const floors = ['Tầng 1', 'Tầng 2', 'Tầng 3', 'Tầng 4'];
  const groups = floors.map((f) => {
    const rows = ROWS.filter((r) => r.floor === f);
    return {
      name: f, count: rows.length, seats: rows.reduce((a, r) => a + r.seats, 0), cls: FLOOR[f],
      rows: rows.map((r) => ({ ...deco(r), on: r.n === sel,
        cls: ROW + ' cursor-pointer bg-white ' + (r.n === sel ? '[&>span]:bg-[#f2f5fc]' : 'hover:[&>span]:bg-[#fafbfc]'),
        nCls: G.dn + (r.n === sel ? ' [box-shadow:inset_3px_0_0_#1746a2]' : ''), pick: () => setState({ sel: r.n, open: true, pop: null }) }))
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
    gridCls: 'overflow-x-auto ' + (rh === 'm' ? '[--rh:48px]' : rh === 'l' ? '[--rh:72px]' : '[--rh:34px]'),
    cols: COLS.map((c) => ({ name: c.name, d: I[c.ic], tip: c.tip, cls: c.main ? G.h1 : G.h })),
    groups,
    sel: cur,
    isOpen: open,
    areaCls: 'relative border border-line rounded-[14px] bg-white ' + (open ? 'min-h-215' : 'min-h-155'),
    closeRow: () => setState({ open: false }),
    prevRow: go(-1), nextRow: go(1),
    tabs: [
      { label: 'Bình luận (' + cur.comments.length + ')', cls: tab === 'comments' ? 'on' : '', pick: () => setState({ tab: 'comments' }) },
      { label: 'Lịch sử (' + cur.history.length + ')', cls: tab === 'history' ? 'on' : '', pick: () => setState({ tab: 'history' }) }
    ],
    isComments: tab === 'comments',
    isHistory: tab === 'history'
  };
}

export default function Tables() {
  const { nav, tree, areaCls, tools, popFilter, popSort, popGroup, popFields, fieldList, popHeight, heights, popShare, gridCls, cols, groups, isOpen, sel, prevRow, nextRow, closeRow, tabs, isComments, isHistory } = useTables();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page gap-3.5">
          <header className="page-head">
            <div>
              <p className="eyebrow">Phòng Tổng hợp › Bảng dữ liệu › Hành chính</p>
              <h1 className="flex gap-2.5 items-center">Danh mục phòng họp <span className="chip chip-info text-[12px]">Thuộc gói Đặt phòng họp</span></h1>
              <p className="sub">Bảng nội bộ của Phòng Tổng hợp. Phòng khác chỉ xem được 6 trường.</p>
            </div>
            <span className="grow" />
            {" "}
            <button className="btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />
              </svg>
              Quyền
            </button>
          </header>
          <div className="grid grid-cols-[180px_minmax(0,1fr)] gap-3 items-start">
            <div className="border border-line rounded-[14px] bg-white py-2.5 px-2 flex flex-col gap-px text-[13px]" aria-label="Nhóm bảng và bảng">
              <div className="nav-label pt-0.5 pb-1.5 px-2">Nhóm bảng</div>
              {(tree || []).map((t, i_t) => (
                <div key={i_t} className={t.cls} title={t.tip}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={t.d} />
                  </svg>
                  <span className="overflow-hidden text-ellipsis">{t.name}</span>
                  <span className="ml-auto text-[#9aa1ad] inline-flex">{t.mark}</span>
                </div>
              ))}
              <div className="border-t border-t-line mt-2 pt-1.5">
                <div className={TI_CLS.bin}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                  </svg>
                  Thùng rác
                </div>
              </div>
            </div>
            <div className={areaCls}>
              <div className="flex gap-0.5 items-center py-2 px-2.5 border-b border-b-line relative flex-wrap" role="toolbar" aria-label="Thanh công cụ kiểu xem">
                <button className={TB.view} type="button">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1746a2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 5h16v14H4zM4 10h16M10 10v9" />
                  </svg>
                  Lưới · Tất cả phòng
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {" "}
                <span className="w-px h-5 bg-line my-0 mx-1.5" />
                {" "}
                {(tools || []).map((b, i_b) => (
                  <button key={i_b} className={b.cls} type="button" onClick={b.pick} aria-expanded={b.open}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={b.d} />
                    </svg>
                    {b.label}
                  </button>
                ))}
                {" "}
                <span className="grow" />
                {" "}
                <label className="search flex-[0_1_190px]">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                  </svg>
                  <input className="input sm w-full" placeholder="Tìm trong kiểu xem" aria-label="Tìm trong kiểu xem" />
                </label>
                {popFilter ? (
                  <div className="left-49 w-117.5 absolute top-11.5 z-[6] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3 flex flex-col gap-2 text-[13px]" role="dialog" aria-label="Bộ lọc">
                    <div className="row-between">
                      <b className="text-strong">Lọc dòng</b>
                      <button className="link text-[12.5px] min-h-5.5" type="button">Chép từ kiểu xem khác</button>
                    </div>
                    <div className="grid grid-cols-[64px_118px_118px_minmax(0,1fr)_20px] gap-1.5 items-center">
                      <span className="muted">Khi</span>
                      <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">Sức chứa <span>▾</span></span>
                      <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">lớn hơn hoặc bằng <span>▾</span></span>
                      <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">6</span>
                      <span className="muted">✕</span>
                    </div>
                    <div className="items-start grid grid-cols-[64px_118px_118px_minmax(0,1fr)_20px] gap-1.5">
                      <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">Và <span>▾</span></span>
                      <div className="col-[2_/_5] border border-line-strong rounded-[10px] bg-[#f9fafb] p-2 flex flex-col gap-1.5">
                        <div className="grid-cols-[46px_100px_70px_minmax(0,1fr)_16px] grid gap-1.5 items-center">
                          <span className="muted">Khi</span>
                          <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">Thiết bị <span>▾</span></span>
                          <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">có <span>▾</span></span>
                          <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">Màn hình</span>
                          <span className="muted">✕</span>
                        </div>
                        <div className="grid-cols-[46px_100px_70px_minmax(0,1fr)_16px] grid gap-1.5 items-center">
                          <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">Hoặc</span>
                          <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">Thiết bị <span>▾</span></span>
                          <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">có <span>▾</span></span>
                          <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">Máy chiếu</span>
                          <span className="muted">✕</span>
                        </div>
                        <button className="link text-[12.5px] min-h-5.5 self-start" type="button">+ Thêm điều kiện vào nhóm</button>
                      </div>
                      <span className="muted">✕</span>
                    </div>
                    <div className="flex gap-3.5 border-t border-t-line pt-2">
                      <button className="link text-[13px] min-h-6" type="button">+ Thêm điều kiện</button>
                      <button className="link text-[13px] min-h-6" type="button">+ Thêm nhóm điều kiện</button>
                    </div>
                  </div>
                ) : null}
                {popSort ? (
                  <div className="left-70 w-80 absolute top-11.5 z-[6] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3 flex flex-col gap-2 text-[13px]" role="dialog" aria-label="Sắp xếp">
                    <b className="text-strong">Chưa sắp xếp</b>
                    <p className="small muted m-0">Sắp xếp theo một hay nhiều trường. Dòng mới vẫn hiện đúng chỗ.</p>
                    <span className="w-50 h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">Chọn trường để sắp xếp <span>▾</span></span>
                  </div>
                ) : null}
                {popGroup ? (
                  <div className="left-90 w-90 absolute top-11.5 z-[6] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3 flex flex-col gap-2 text-[13px]" role="dialog" aria-label="Gom nhóm">
                    <b className="text-strong">Gom nhóm theo</b>
                    <div className="grid grid-cols-[minmax(0,1fr)_120px_16px] gap-1.5 items-center">
                      <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">Tầng <span>▾</span></span>
                      <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">A → Z <span>▾</span></span>
                      <span className="muted">✕</span>
                    </div>
                    <button className="link text-[13px] min-h-6 self-start" type="button">+ Thêm cấp gom nhóm</button>
                  </div>
                ) : null}
                {popFields ? (
                  <div className="left-115 w-75 absolute top-11.5 z-[6] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3 flex flex-col gap-2 text-[13px]" role="dialog" aria-label="Ẩn trường">
                    <label className="search">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                      </svg>
                      <input className="input sm w-full" placeholder="Tìm trường" aria-label="Tìm trường" />
                    </label>
                    {" "}
                    {(fieldList || []).map((f, i_f) => (
                      <Fragment key={i_f}>
                        {" "}
                        <label className="setting-row py-0.75 px-0">
                          <span className="flex gap-2 items-center">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={f.d} />
                            </svg>
                            {f.name}
                          </span>
                          <input className="switch" type="checkbox" checked={f.on} onChange={f.toggle} />
                        </label>
                        {" "}
                      </Fragment>
                    ))}
                    <div className="row-between border-t border-t-line pt-2">
                      <button className="link text-[13px] min-h-6" type="button">Ẩn hết</button>
                      <button className="link text-[13px] min-h-6" type="button">Hiện hết</button>
                    </div>
                  </div>
                ) : null}
                {popHeight ? (
                  <div className="left-140 w-65 absolute top-11.5 z-[6] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3 flex flex-col gap-2 text-[13px]" role="dialog" aria-label="Chiều cao dòng">
                    <b className="text-strong">Chiều cao dòng</b>
                    <div className="segmented" role="radiogroup" aria-label="Chiều cao dòng">
                      {(heights || []).map((h, i_h) => (
                        <button key={i_h} className={h.cls} type="button" role="radio" aria-checked={h.on} onClick={h.pick}>{h.label}</button>
                      ))}
                    </div>
                  </div>
                ) : null}
                {popShare ? (
                  <div className="left-150 w-82.5 absolute top-11.5 z-[6] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3 flex flex-col gap-2 text-[13px]" role="dialog" aria-label="Chia sẻ kiểu xem">
                    <div className="row-between">
                      <b className="text-strong">Chia sẻ kiểu xem trong công ty</b>
                      <span className="chip chip-plain text-[11.5px]">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />
                        </svg>
                        Cần đăng nhập
                      </span>
                    </div>
                    <div className="mono text-[12px] h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden">kobo.local/v/phong-hop-tat-ca <span>Chép</span></div>
                    <div className="grid grid-cols-[70px_minmax(0,1fr)] gap-1.5 items-center">
                      <span className="muted">Hết hạn</span>
                      <span className="h-7.5 border border-line-strong rounded-lg py-0 px-2 flex items-center justify-between gap-1 bg-white whitespace-nowrap overflow-hidden text-[12.5px]">31/12/2026 <span>▾</span></span>
                    </div>
                    <p className="small muted m-0">
                      Người mở phải đăng nhập MiraiKobo và có quyền xem bảng. Trường bị ẩn với họ vẫn ẩn. Hết hạn thì liên kết ngừng mở được.
                    </p>
                    <button className="link text-[12.5px] min-h-5.5 self-start text-[#a12a2a]" type="button">Thu hồi liên kết</button>
                  </div>
                ) : null}
              </div>
              <div className={gridCls} role="grid" aria-label="Danh mục phòng họp">
                <div className={ROW} role="row">
                  <span className={G.hn}>#</span>
                  {" "}
                  {(cols || []).map((c, i_c) => (
                    <span key={i_c} className={c.cls} title={c.tip}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={c.d} />
                      </svg>
                      {c.name}
                    </span>
                  ))}
                  {" "}
                  <span className={G.hadd} title="Thêm trường">+</span>
                </div>
                {(groups || []).map((grp, i_grp) => (
                  <Fragment key={i_grp}>
                    <div className="flex gap-2 items-center min-h-8 py-0 px-2.5 bg-bg border-b border-b-line text-[12.5px] text-strong font-semibold min-w-225.5">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                      <span className="muted font-medium">Tầng</span>
                      <span className={grp.cls}>{grp.name}</span>
                      <span className="muted font-normal">{grp.count} dòng · tổng {grp.seats} chỗ</span>
                    </div>
                    {(grp.rows || []).map((r, i_r) => (
                      <div key={i_r} className={r.cls} role="row" onClick={r.pick} aria-selected={r.on}>
                        <span className={r.nCls}>
                          {r.n}
                          <span className="w-5 h-5 rounded-md inline-flex items-center justify-center text-muted border border-line-strong bg-white" title="Mở rộng dòng">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                            </svg>
                          </span>
                        </span>
                        {" "}
                        <span className={G.d1 + ' font-medium text-strong'}>{r.name}</span>
                        {" "}
                        <span className={G.d}><span className={r.floorCls}>{r.floor}</span></span>
                        {" "}
                        <span className={G.num}>{r.seats}</span>
                        {" "}
                        <span className={G.d}>
                          {(r.eq || []).map((q, i_q) => (
                            <span key={i_q} className={SEL + ' bg-[#eef0f3] text-[#4b5563]'}>{q}</span>
                          ))}
                        </span>
                        {" "}
                        <span className={G.d}><span className="w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{r.ownerInit}</span>{r.owner}</span>
                        {" "}
                        <span className={G.num}>{r.bookings}</span>
                        {" "}
                        <span className={G.d}><span className={`${r.stCls} text-[11.5px]`}>{r.st}</span></span>
                        {" "}
                        <span className={G.d} />
                      </div>
                    ))}
                  </Fragment>
                ))}
                <div className={ROW} role="row"><span className={G.add}>+</span><span className={G.add1} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <span key={i} className={G.add} />)}</div>
                <div className={ROW} role="row">
                  <span className={FOOT + BR + ' justify-start text-[#4b5563]'}>7</span>
                  <span className={FOOT + BR1 + ' justify-start text-muted'}>dòng</span>
                  {" "}
                  <span className={G.f}>Duy nhất<b className={FOOT_B}>4</b></span>
                  <span className={G.f}>Tổng<b className={FOOT_B}>144</b></span>
                  <span className={G.f}>Có giá trị<b className={FOOT_B}>100%</b></span>
                  <span className={G.f}>Duy nhất<b className={FOOT_B}>2</b></span>
                  <span className={G.f}>TB<b className={FOOT_B}>13,3</b></span>
                  <span className={G.f}>Trống<b className={FOOT_B}>3</b></span>
                  <span className={G.f} />
                </div>
              </div>
              {isOpen ? (
                <div className="absolute inset-0 bg-[rgb(20_24_32_/_.28)] rounded-[14px] z-[8] flex justify-center items-start py-6.5 px-5">
                  <div className="w-full max-w-220 bg-white rounded-2xl [box-shadow:0_24px_60px_rgb(16_24_40_/_.25)] grid grid-cols-[minmax(0,1fr)_300px] overflow-hidden" role="dialog" aria-label="Chi tiết dòng">
                    <div className="py-4.5 px-5.5 flex flex-col gap-3">
                      <div className="flex gap-2.5 items-start">
                        <div className="flex-1 min-w-0">
                          <small className="muted">Danh mục phòng họp · dòng {sel.n}</small>
                          <h2 className="text-[20px] mt-0.5 mb-0 mx-0">{sel.name}</h2>
                        </div>
                        <button className="icon-btn w-8 h-8" type="button" aria-label="Dòng trước" onClick={prevRow}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M15 6l-6 6 6 6" />
                          </svg>
                        </button>
                        {" "}
                        <button className="icon-btn w-8 h-8" type="button" aria-label="Dòng sau" onClick={nextRow}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M9 6l6 6-6 6" />
                          </svg>
                        </button>
                        {" "}
                        <button className="icon-btn w-8 h-8" type="button" aria-label="Thêm thao tác">⋯</button>
                        {" "}
                        <button className="icon-btn w-8 h-8" type="button" aria-label="Đóng" onClick={closeRow}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M6 6l12 12M18 6 6 18" />
                          </svg>
                        </button>
                      </div>
                      <div className={FL}><small className={FL_S}>Tầng · Chọn một</small><div className={FV}><span className={sel.floorCls}>{sel.floor}</span></div></div>
                      <div className={FL}><small className={FL_S}>Sức chứa · Số</small><div className={FV}>{sel.seats}</div></div>
                      <div className={FL}>
                        <small className={FL_S}>Thiết bị · Chọn nhiều</small>
                        <div className={FV}>
                          {(sel.eq || []).map((q, i_q) => (
                            <span key={i_q} className={SEL + ' bg-[#eef0f3] text-[#4b5563]'}>{q}</span>
                          ))}
                        </div>
                      </div>
                      <div className={FL}>
                        <small className={FL_S}>Phụ trách · Người</small>
                        <div className={FV}><span className="w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{sel.ownerInit}</span>{sel.owner}</div>
                      </div>
                      <div className={FL}><small className={FL_S}>Lượt đặt tháng này · Đếm, từ liên kết Lịch đặt phòng</small><div className={FV_RO}>{sel.bookings}</div></div>
                      <div className={FL}><small className={FL_S}>Tình trạng · Công thức</small><div className={FV_RO}><span className={sel.stCls}>{sel.st}</span></div></div>
                      <div className="border-t [border-top-style:dashed] border-t-line-strong pt-2.5">
                        <button className="link text-[13px] min-h-6" type="button">▾ Trường ẩn trong kiểu xem này (3)</button>
                        <div className={FL + ' mt-1.5'}><small className={FL_S}>Bảo trì đến · Ngày</small><div className={FV}>{sel.maint}</div></div>
                        <div className={FL + ' mt-2.5'}><small className={FL_S}>Lịch đặt phòng · Liên kết tới bảng</small><div className={FV}>{sel.links} lịch đặt</div></div>
                        <div className={FL + ' mt-2.5'}>
                          <small className={FL_S}>Ghi chú nội bộ · Văn bản dài · chỉ Phòng Tổng hợp thấy</small>
                          <div className={FV}>{sel.note}</div>
                        </div>
                      </div>
                      <button className="link text-[13px] min-h-6 self-start" type="button">+ Thêm trường</button>
                    </div>
                    <div className="border-l border-l-line bg-[#fbfbfc] flex flex-col min-h-140">
                      <div className="tabs pt-1.5 pb-0 px-3">
                        {(tabs || []).map((t, i_t) => (
                          <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}</button>
                        ))}
                      </div>
                      {isComments ? (
                        <div className="flex flex-col gap-3 p-3.5 flex-1">
                          {(sel.comments || []).map((c, i_c) => (
                            <div key={i_c} className="flex gap-2 items-start">
                              <span className="w-6.5 h-6.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{c.init}</span>
                              <div className="min-w-0">
                                <b className="text-[13px] font-semibold">{c.who}</b>
                                {" "}
                                <small className="muted">{c.at}</small>
                                <p className="mt-0.5 mb-0 mx-0 text-[13px]"><span className="text-primary font-medium">{c.mention}</span>{c.text}</p>
                              </div>
                            </div>
                          ))}
                          {sel.noComments ? (
                            <p className="small muted m-0">Chưa có bình luận về dòng này.</p>
                          ) : null}
                          <span className="grow" />
                          {" "}
                          <input className="input" placeholder="Bình luận, gõ @ để nhắc tên…" aria-label="Viết bình luận" />
                        </div>
                      ) : null}
                      {isHistory ? (
                        <div className="pt-1 pb-3.5 px-3.5 flex flex-col">
                          {(sel.history || []).map((h, i_h) => (
                            <div key={i_h} className="flex flex-col gap-0.75 py-2.5 px-0 border-b border-b-line">
                              <div className="flex gap-1.5 items-center">
                                <span className="w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{h.init}</span>
                                <b className="text-[12.5px] font-semibold">{h.who}</b>
                                <small className="muted ml-auto">{h.at}</small>
                              </div>
                              <small className="muted pl-7">{h.field}</small>
                              <div className="pl-7 text-[12.5px] flex gap-1 flex-wrap">
                                <span className="bg-[#fde7e7] text-[#a12a2a] line-through rounded-sm py-0 px-1">{h.from}</span>
                                <span className="bg-[#e3f4ec] text-[#0f6b4e] rounded-sm py-0 px-1">{h.to}</span>
                              </div>
                            </div>
                          ))}
                          <p className="small muted mt-2.5 mb-0 mx-0">Lịch sử thay đổi được lưu 180 ngày.</p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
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
