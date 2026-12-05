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
  kanban: "M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z",
  timeline: "M4 6h9M8 12h12M4 18h7",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  stack: "M4 6h16M4 12h10M4 18h6",
  cards: "M4 5h16v6H4zM4 15h16v4H4z",
  paint: "M4 4h12v6H4zM16 7h4v5h-8v3M12 15v5",
  tag: "M3 12V4h8l10 10-8 8zM7.5 7.5h.01",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  export: "M12 4v12M7 11l5 5 5-5M5 20h14",
  copy: "M8 8h12v12H8zM4 16V4h12",
  edit: "M4 20h4L20 8l-4-4L4 16z",
  hook: "M9 17a4 4 0 1 1-1-7.9M15 7a4 4 0 1 1 1 7.9M9 9l3 6 3-6",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  swap: "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"
};
const ACTIVE = 'tables';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
// Nút trên thanh kiểu xem. view: nút tên kiểu xem, chữ đậm hơn.
const HB_B = 'inline-flex gap-1.5 items-center py-1.75 px-2.5 border-0 rounded-[10px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] cursor-pointer whitespace-nowrap';
const HB = (on, view) => HB_B + (on ? ' bg-[#f2f5fc]' : ' bg-transparent hover:bg-bg') + (view ? ' font-semibold text-strong' : on ? ' font-semibold text-primary' : ' [font-weight:inherit] text-fg');
// Hộp bật lên dưới thanh kiểu xem; khoảng đệm và khoảng cách đặt riêng từng hộp.
const POP = 'absolute top-13 border border-line-strong rounded-[14px] bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] flex flex-col z-[5]';
// Dòng kiểu xem trong hộp chọn (VL) và nút tạo kiểu xem (VT).
// Dòng là liên kết thì vẫn gạch chân khi focus bàn phím, như a:focus-visible của styles.css.
const VL = (on) => 'flex gap-2.25 items-center w-full py-1.75 px-2.5 border-0 rounded-[10px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] text-left cursor-pointer no-underline '
  + (on ? 'bg-[#f2f5fc] text-primary font-semibold' : 'bg-transparent [font-weight:inherit] text-fg hover:bg-bg hover:text-fg');
const TAG = 'ml-auto text-[11px] text-muted font-normal';
const VT = (on) => 'flex gap-1.5 items-center py-1.75 px-2 border-0 rounded-[9px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] cursor-pointer text-left '
  + (on ? 'bg-[#f2f5fc] text-primary font-semibold' : 'bg-transparent [font-weight:inherit] text-fg hover:bg-bg');
// Ô giá trị trong bộ lọc; FDD có mũi tên thả xuống, FDD_S là ô liên từ hẹp hơn.
const FB = 'border border-line-strong rounded-lg py-1.5 text-[13px] bg-white whitespace-nowrap overflow-hidden text-ellipsis';
const FBOX = FB + ' px-2.5';
const FDD = FBOX + ' flex items-center justify-between gap-1';
const FDD_S = FB + ' px-2 flex items-center justify-between gap-1';
const KADD = 'border-0 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[13px] text-muted text-left cursor-pointer';
// Ô lịch tháng, ô dòng thời gian.
const DAY = 'border-r border-b border-[#f1f2f5] flex flex-col gap-1 min-w-0';
const DH = DAY + ' min-h-0 p-2 bg-[#f9fafb] text-muted text-[12px] font-medium';
const TLC = 'min-h-9.5 border-b border-b-[#f1f2f5] flex items-center';
const KIND_IC = { grid: 'table', gallery: 'grid', form: 'form', kanban: 'kanban', calendar: 'cal', timeline: 'timeline' };
const VIEWS = {
  kanban: { name: 'Theo trạng thái', kind: 'kanban', badge: 'Chung', badgeCls: 'chip chip-plain' },
  calendar: { name: 'Lịch hạn xử lý', kind: 'calendar', badge: 'Chung', badgeCls: 'chip chip-plain' },
  timeline: { name: 'Tiến độ', kind: 'timeline', badge: 'Chung', badgeCls: 'chip chip-plain' },
  gallery: { name: 'Ảnh hiện trường', kind: 'gallery', badge: 'Chung', badgeCls: 'chip chip-plain' },
  weekly: { name: 'Báo cáo tuần', kind: 'timeline', badge: 'Đã khóa', badgeCls: 'chip chip-warn', note: 'Kiểu xem đã khóa. Chỉ người quản lý gói sửa được bộ lọc và cột.' },
  mine: { name: 'Việc tôi phụ trách', kind: 'kanban', badge: 'Riêng của tôi', badgeCls: 'chip chip-info', note: 'Kiểu xem riêng, chỉ bạn thấy. Thay đổi bộ lọc ở đây không ảnh hưởng người khác.', mine: true }
};
const V = (id, tag) => ({ id, name: VIEWS[id].name, d: I[id === 'weekly' ? 'lock' : KIND_IC[VIEWS[id].kind]], tag: tag || '' });
const L = (name, kind, tag, href) => ({ name, d: I[KIND_IC[kind]], tag, href, isLink: true, isBtn: false });
const VGROUPS = [
  { label: 'Chung', items: [L('Tất cả', 'grid', 'Lưới', '#/Tables'), V('kanban', 'Kanban'), V('calendar', 'Lịch'), V('timeline', 'Dòng thời gian'), V('gallery', 'Thẻ'), L('Báo hỏng', 'form', 'Biểu mẫu', '#/FormBuilder'), V('weekly', 'Đã khóa')] },
  { label: 'Riêng của tôi', items: [V('mine', 'Kanban')] }
];
const VTYPES = [
  { id: 'grid', name: 'Lưới', defName: 'Lưới 2', opts: [] },
  { id: 'gallery', name: 'Thẻ', defName: 'Thẻ 2', opts: [{ k: 'Ảnh bìa', v: 'Ảnh hiện trường' }] },
  { id: 'form', name: 'Biểu mẫu', defName: 'Biểu mẫu 2', opts: [] },
  { id: 'kanban', name: 'Kanban', defName: 'Kanban 2', opts: [{ k: 'Xếp cột theo trường (một lựa chọn)', v: 'Trạng thái' }] },
  { id: 'calendar', name: 'Lịch', defName: 'Lịch 2', opts: [{ k: 'Hiện theo trường ngày', v: 'Hạn' }] },
  { id: 'timeline', name: 'Dòng thời gian', defName: 'Dòng thời gian 2', opts: [{ k: 'Ngày bắt đầu', v: 'Ngày báo' }, { k: 'Ngày kết thúc', v: 'Hạn' }] }
];
const HEAD = {
  kanban: [['Xếp theo Trạng thái', 'stack'], ['Tùy chỉnh thẻ', 'cards'], ['Tô màu 1', 'paint', true]],
  calendar: [['Hiện theo trường “Hạn”', 'cal'], ['Nhãn', 'tag'], ['Tô màu', 'paint']],
  timeline: [['Cài đặt ngày', 'clock'], ['Nhãn', 'tag'], ['Theo ngày ▾', 'timeline'], ['Tô màu', 'paint']],
  gallery: [['Tùy chỉnh thẻ', 'cards'], ['Tô màu', 'paint']]
};
const CTX = [
  ['Xuất kiểu xem (CSV, Excel, JSON, ICS)', 'export'], ['Nhân bản kiểu xem', 'copy'], ['Chép cấu hình từ kiểu xem khác', 'copy'], ['Giá trị mặc định khi thêm dòng', 'edit'],
  ['Đổi tên', 'edit'], ['Chuyển thành riêng của tôi', 'swap'], ['Khóa kiểu xem', 'lock'], ['Webhook', 'hook'], ['Xóa kiểu xem', 'trash']
].map(([t, ic]) => ({ t, d: I[ic], cls: 'flex gap-2.25 items-center py-1.75 px-2.5 rounded-[9px] text-[13.5px] hover:bg-bg' + (ic === 'trash' ? ' text-[#a12a2a]' : '') }));
const INIT = { 'Đỗ Văn Long': 'ĐL', 'Phạm Thu Hà': 'PH' };
// Ngày tính theo chỉ số: 0 = 27/11/2026. Hôm nay 04/12 = 7.
const TOTAL = 41;
const REQ = [
  { id: 'YC-0393', t: 'Sửa cửa kho tầng 1', where: 'Kho tầng 1', status: 'Chờ vật tư', pr: 'Khẩn', who: 'Đỗ Văn Long', s: -3, e: 4, photos: 2 },
  { id: 'YC-0398', t: 'Thay khóa tủ hồ sơ', where: 'Phòng Tổng hợp', status: 'Hoàn thành', pr: 'Thường', who: 'Đỗ Văn Long', s: 0, e: 3, photos: 1 },
  { id: 'YC-0401', t: 'Sơn lại tường sảnh', where: 'Sảnh', status: 'Chờ vật tư', pr: 'Thấp', who: 'Đỗ Văn Long', s: 1, e: 18, photos: 5 },
  { id: 'YC-0403', t: 'Bảo dưỡng thang máy', where: 'Tòa nhà', status: 'Hoàn thành', pr: 'Khẩn', who: 'Đỗ Văn Long', s: 3, e: 5, photos: 3 },
  { id: 'YC-0405', t: 'Thay bóng đèn hành lang tầng 2', where: 'Tầng 2', status: 'Mới', pr: 'Thường', who: 'Đỗ Văn Long', s: 4, e: 10, photos: 2 },
  { id: 'YC-0407', t: 'Điều hòa phòng họp 2C không lạnh', where: 'Phòng họp 2C', status: 'Đang xử lý', pr: 'Khẩn', who: 'Đỗ Văn Long', s: 5, e: 12, photos: 2 },
  { id: 'YC-0409', t: 'Máy in tầng 3 kẹt giấy', where: 'Tầng 3', status: 'Đang xử lý', pr: 'Thường', who: 'Phạm Thu Hà', s: 6, e: 8, photos: 1 },
  { id: 'YC-0410', t: 'Rò nước nhà vệ sinh tầng 1', where: 'Tầng 1', status: 'Chờ vật tư', pr: 'Khẩn', who: 'Đỗ Văn Long', s: 6, e: 11, photos: 4 },
  { id: 'YC-0412', t: 'Loa phòng họp 3A bị rè', where: 'Phòng họp 3A', status: 'Mới', pr: 'Thường', who: 'Phạm Thu Hà', s: 6, e: 10, photos: 0 }
];
const DAY0 = 27;
const lbl = (i) => { const d = DAY0 + i; return d <= 30 ? d + '/11' : (d - 30) + '/12'; };
const STC = { 'Mới': ['chip chip-info', '#e8edf8', '#1746a2'], 'Đang xử lý': ['chip chip-warn', '#fdf1dc', '#8a5300'], 'Chờ vật tư': ['chip chip-err', '#fde7e7', '#a12a2a'], 'Hoàn thành': ['chip chip-ok', '#e3f4ec', '#0f6b4e'] };
const PRC = { 'Khẩn': 'chip chip-err', 'Thường': 'chip chip-plain', 'Thấp': 'chip chip-plain' };
const deco = (r) => ({ ...r, due: lbl(r.e), init: INIT[r.who], prCls: PRC[r.pr], stCls: STC[r.status][0], dueColor: (r.e < 7 && r.status !== 'Hoàn thành') ? '#a12a2a' : '#6b7280', ring: r.pr === 'Khẩn' && r.status !== 'Hoàn thành' ? 'inset 3px 0 0 #d14343' : 'none' });
const COLS = ['Mới', 'Đang xử lý', 'Chờ vật tư', 'Hoàn thành'];
const CAL = (() => {
  const out = [];
  for (let i = 0; i < 35; i++) {
    const date = 30 + i; // 30/11 là thứ Hai
    let label, inMonth = true, dIdx;
    if (date === 30) { label = '30/11'; inMonth = false; dIdx = 3; }
    else if (date - 30 <= 31) { label = String(date - 30); dIdx = date - 30 + 3; }
    else { label = (date - 61) + '/1'; inMonth = false; dIdx = null; }
    const ev = REQ.filter((r) => r.e === dIdx).map((r) => ({ t: r.id + ' ' + r.t, bg: STC[r.status][1], fg: STC[r.status][2] }));
    const today = dIdx === 7;
    out.push({ label: today ? label + ' · hôm nay' : label, ev, bg: today ? '#f2f5fc' : (inMonth ? '#fff' : '#fafbfc'), numColor: today ? '#1746a2' : (inMonth ? '#2b2f36' : '#9aa1ad'), numWeight: today ? '700' : '500' });
  }
  return out;
})();
const TLDAYS = Array.from({ length: 20 }, (_, i) => ({ label: (DAY0 + i <= 30 ? DAY0 + i : DAY0 + i - 30), bg: i === 7 ? '#e8edf8' : '#f9fafb', fg: i === 7 ? '#1746a2' : '#6b7280', w: i === 7 ? '700' : '500' }));
const TLROWS = REQ.map((r) => ({ ...r, col: (Math.max(r.s, 0) + 2) + ' / ' + (r.e + 3), restCol: (r.e + 3) + ' / 22', bg: STC[r.status][1], fg: STC[r.status][2] }));

function useViews() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const cur = s.view || 'kanban';
  const pop = s.pop === undefined ? 'sel' : s.pop;
  const createType = s.create || 'kanban';
  const v = VIEWS[cur];
  const pool = v.mine ? REQ.filter((r) => r.who === 'Phạm Thu Hà') : REQ;
  const nFilters = v.mine ? 5 : 4;
  const toggle = (id) => () => setState({ pop: pop === id ? null : id });
  const nt = VTYPES.find((t) => t.id === createType);
  return {
    nav: NAV,
    cur: { ...v, d: I[cur === 'weekly' ? 'lock' : KIND_IC[v.kind]], note: v.note || '', hasNote: !!v.note, mine: !!v.mine },
    selOpen: pop === 'sel', createOpen: pop === 'create', ctxOpen: pop === 'ctx', filterOpen: pop === 'filter',
    toggleSel: toggle('sel'), toggleCtx: toggle('ctx'), toggleFilter: toggle('filter'),
    backToSel: () => setState({ pop: 'sel' }),
    viewBtnCls: HB(pop === 'sel' || pop === 'create', true),
    ctxBtnCls: HB(pop === 'ctx'),
    filterBtnCls: HB(true),
    filterLabel: nFilters + ' bộ lọc',
    firstConj: v.mine ? 'và' : 'Khi',
    matchText: pool.length + ' / ' + TOTAL + ' dòng khớp',
    shareLabel: 'Chia sẻ kiểu xem',
    headItems: (HEAD[v.kind] || []).map(([label, ic, on]) => ({ label, d: I[ic], cls: HB(on) })),
    vgroups: VGROUPS.map((g) => ({ ...g, items: g.items.map((x) => x.isLink ? x : ({ ...x, isLink: false, isBtn: true, on: x.id === cur, cls: VL(x.id === cur), pick: () => setState({ view: x.id, pop: null }) })) })),
    vtypes: VTYPES.map((t) => ({ ...t, d: I[KIND_IC[t.id]], cls: VT(pop === 'create' && t.id === createType), pick: () => setState({ pop: 'create', create: t.id }) })),
    newType: nt,
    ctxItems: CTX.map((m) => (m.d === I.export ? { ...m, t: v.kind === 'calendar' ? 'Xuất kiểu xem (CSV, Excel, JSON, ICS)' : 'Xuất kiểu xem (CSV, Excel, JSON)' } : m)),
    isKanban: v.kind === 'kanban',
    isCal: v.kind === 'calendar',
    isTimeline: v.kind === 'timeline',
    isGallery: v.kind === 'gallery',
    columns: COLS.map((c) => { const cards = pool.filter((r) => r.status === c).map(deco); return { name: c, chip: STC[c][0], count: cards.length, cards, menuLabel: 'Tùy chọn cột ' + c }; }),
    calDays: CAL,
    tlDays: TLDAYS,
    tlRows: TLROWS.filter((r) => pool.includes(REQ.find((q) => q.id === r.id))),
    cards: pool.map(deco)
  };
}

export default function Views() {
  const { nav, toggleSel, selOpen, viewBtnCls, cur, toggleCtx, ctxOpen, ctxBtnCls, toggleFilter, filterOpen, filterBtnCls, filterLabel, headItems, shareLabel, vgroups, vtypes, createOpen, newType, backToSel, ctxItems, firstConj, matchText, isKanban, columns, isCal, calDays, isTimeline, tlDays, tlRows, isGallery, cards } = useViews();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <header className="page-head mb-0">
            <div><p className="eyebrow">Phòng Tổng hợp › Bảng dữ liệu › Yêu cầu sửa chữa</p><h1>Yêu cầu sửa chữa</h1></div>
            <span className="grow" />
            {" "}
            <button className="btn primary" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Thêm yêu cầu
            </button>
          </header>
          <div className="flex gap-0.5 items-center p-1.5 border border-line rounded-[14px] bg-white relative flex-wrap" role="toolbar" aria-label="Thanh công cụ kiểu xem">
            <button className={viewBtnCls} type="button" onClick={toggleSel} aria-expanded={selOpen} aria-haspopup="listbox">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={cur.d} />
              </svg>
              {cur.name}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {" "}
            <button className={ctxBtnCls} type="button" onClick={toggleCtx} aria-expanded={ctxOpen} aria-label="Tùy chọn kiểu xem">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5h.01M12 12h.01M12 19h.01" />
              </svg>
            </button>
            {" "}
            <span className={`${cur.badgeCls} text-[11.5px] my-0 mx-1`}>{cur.badge}</span>
            {" "}
            <span className="w-px h-5.5 bg-line my-0 mx-1" />
            {" "}
            <button className={filterBtnCls} type="button" onClick={toggleFilter} aria-expanded={filterOpen}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 5h16l-6 8v5l-4 2v-7z" />
              </svg>
              {filterLabel}
            </button>
            {" "}
            <button className={HB(true)} type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" />
              </svg>
              1 sắp xếp
            </button>
            {" "}
            {(headItems || []).map((h, i_h) => (
              <button key={i_h} className={h.cls} type="button">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={h.d} />
                </svg>
                {h.label}
              </button>
            ))}
            {" "}
            <button className={HB()} type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
              </svg>
              {shareLabel}
            </button>
            {" "}
            <span className="grow" />
            {" "}
            <button className={HB()} type="button" aria-label="Tìm trong các dòng">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
              </svg>
            </button>
            {selOpen ? (
              <div className={POP + ' p-2.5 gap-1.5 left-1.5 w-87.5'} role="dialog" aria-label="Chọn kiểu xem">
                <label className="search">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                  </svg>
                  <input className="input" placeholder="Tìm kiểu xem…" aria-label="Tìm kiểu xem" />
                </label>
                {(vgroups || []).map((vg, i_vg) => (
                  <Fragment key={i_vg}>
                    <div className="nav-label pt-1.5 pb-0.5 px-2.5">{vg.label}</div>
                    {(vg.items || []).map((v, i_v) => (
                      <Fragment key={i_v}>
                        {" "}
                        {v.isLink ? (
                          <a className={VL() + ' focus-visible:underline'} href={v.href}>
                            <span className="text-[#9aa1ad] text-[12px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={v.d} />
                            </svg>
                            <span>{v.name}</span>
                            <span className={TAG}>{v.tag}</span>
                          </a>
                        ) : null}
                        {" "}
                        {v.isBtn ? (
                          <button className={v.cls} type="button" onClick={v.pick} aria-pressed={v.on}>
                            <span className="text-[#9aa1ad] text-[12px] tracking-[-2px] flex-none cursor-grab">⋮⋮</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={v.d} />
                            </svg>
                            <span>{v.name}</span>
                            <span className={TAG}>{v.tag}</span>
                          </button>
                        ) : null}
                        {" "}
                      </Fragment>
                    ))}
                    {" "}
                  </Fragment>
                ))}
                <div className="nav-label pt-2 pb-0 px-2.5">Tạo kiểu xem</div>
                <div className="grid grid-cols-3 gap-1 border-t border-t-line pt-2">
                  {(vtypes || []).map((t, i_t) => (
                    <button key={i_t} className={t.cls} type="button" onClick={t.pick}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={t.d} />
                      </svg>
                      <span>{t.name}</span>
                      <span className="ml-auto text-[#9aa1ad]">+</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {createOpen ? (
              <div className={POP + ' left-1.5 w-95 gap-2.5 p-3.5'} role="dialog" aria-label="Tạo kiểu xem mới">
                <div className="row-between">
                  <b className="text-[14px] text-strong">Tạo kiểu xem {newType.name} mới</b>
                  <button className="icon-btn w-7 h-7" type="button" aria-label="Quay lại danh sách" onClick={backToSel}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <div className="af m-0">
                  <span className="af-label">Tên</span>
                  <input className="input" defaultValue={newType.defName} aria-label="Tên kiểu xem" readOnly />
                </div>
                <div className="af m-0">
                  <span className="af-label">Ai thấy kiểu xem này</span>
                  <div className="segmented two" role="radiogroup" aria-label="Ai thấy">
                    <button className="on" type="button" role="radio" aria-checked="true">Chung</button>
                    <button type="button" role="radio" aria-checked="false">Riêng của tôi</button>
                  </div>
                </div>
                {(newType.opts || []).map((o, i_o) => (
                  <div key={i_o} className="af m-0">
                    <span className="af-label">{o.k}</span>
                    <div className={FDD}>
                      <span>{o.v}</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </div>
                  </div>
                ))}
                <p className="small muted m-0">Chung: mọi người có quyền xem bảng đều thấy, người có quyền quản lý mới sửa được. Riêng: chỉ bạn thấy.</p>
                <div className="flex gap-2">
                  <button className="btn primary sm" type="button">Tạo kiểu xem</button>
                  <button className="btn sm" type="button" onClick={backToSel}>Hủy</button>
                </div>
              </div>
            ) : null}
            {ctxOpen ? (
              <div className={POP + ' p-2.5 left-37.5 w-75 gap-0'} role="menu" aria-label="Tùy chọn kiểu xem">
                {(ctxItems || []).map((m, i_m) => (
                  <div key={i_m} className={m.cls} role="menuitem">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={m.d} />
                    </svg>
                    <span>{m.t}</span>
                  </div>
                ))}
              </div>
            ) : null}
            {filterOpen ? (
              <div className={POP + ' left-57.5 w-160 p-3.5 gap-2'} role="dialog" aria-label="Bộ lọc">
                {cur.mine ? (
                  <div className="grid grid-cols-[64px_170px_140px_minmax(0,1fr)_26px] gap-1.5 items-center">
                    <span className="text-[13px] text-muted pl-1">Khi</span>
                    <span className={FDD}>Phụ trách<span>▾</span></span>
                    <span className={FDD}>là<span>▾</span></span>
                    <span className={FBOX}>tôi (người đang xem)</span>
                    <button className="w-6.5 h-6.5 border-0 rounded-lg bg-transparent text-[#9aa1ad] cursor-pointer inline-flex items-center justify-center" type="button" aria-label="Xóa bộ lọc">✕</button>
                  </div>
                ) : null}
                <div className="grid grid-cols-[64px_170px_140px_minmax(0,1fr)_26px] gap-1.5 items-center">
                  <span className="text-[13px] text-muted pl-1">{firstConj}</span>
                  <span className={FDD}>Đơn vị yêu cầu<span>▾</span></span>
                  <span className={FDD}>thuộc<span>▾</span></span>
                  <span className={FBOX}>đơn vị của tôi và cấp dưới</span>
                  <button className="w-6.5 h-6.5 border-0 rounded-lg bg-transparent text-[#9aa1ad] cursor-pointer inline-flex items-center justify-center" type="button" aria-label="Xóa bộ lọc">✕</button>
                </div>
                <div className="grid grid-cols-[64px_170px_140px_minmax(0,1fr)_26px] gap-1.5 items-center">
                  <span className={FDD_S}>và<span>▾</span></span>
                  <span className={FDD}>Trạng thái<span>▾</span></span>
                  <span className={FDD}>khác<span>▾</span></span>
                  <span className={FBOX}><span className="chip chip-plain text-[11px]">Đã hủy</span></span>
                  <button className="w-6.5 h-6.5 border-0 rounded-lg bg-transparent text-[#9aa1ad] cursor-pointer inline-flex items-center justify-center" type="button" aria-label="Xóa bộ lọc">✕</button>
                </div>
                <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-1.5 items-start">
                  <span className="pt-3.5 text-[13px] text-muted pl-1">và</span>
                  <div className="border border-line-strong bg-[#f9fafb] rounded-xl p-2 flex flex-col gap-1.5">
                    <div className="grid-cols-[56px_150px_120px_minmax(0,1fr)_26px] grid gap-1.5 items-center">
                      <span className="text-[13px] text-muted pl-1">Khi</span>
                      <span className={FDD}>Trạng thái<span>▾</span></span>
                      <span className={FDD}>khác<span>▾</span></span>
                      <span className={FBOX}><span className="chip chip-ok text-[11px]">Hoàn thành</span></span>
                      <button className="w-6.5 h-6.5 border-0 rounded-lg bg-transparent text-[#9aa1ad] cursor-pointer inline-flex items-center justify-center" type="button" aria-label="Xóa bộ lọc">✕</button>
                    </div>
                    <div className="grid-cols-[56px_150px_120px_minmax(0,1fr)_26px] grid gap-1.5 items-center">
                      <span className={FDD_S}>hoặc<span>▾</span></span>
                      <span className={FDD}>Hạn<span>▾</span></span>
                      <span className={FDD}>trong<span>▾</span></span>
                      <span className={FBOX}>7 ngày qua</span>
                      <button className="w-6.5 h-6.5 border-0 rounded-lg bg-transparent text-[#9aa1ad] cursor-pointer inline-flex items-center justify-center" type="button" aria-label="Xóa bộ lọc">✕</button>
                    </div>
                    <button className="link text-[13px] min-h-6 self-start" type="button">+ Thêm bộ lọc vào nhóm</button>
                  </div>
                </div>
                <div className="flex gap-3.5 items-center border-t border-t-line pt-2.5 mt-0.5">
                  <button className="link text-[13px]" type="button">+ Thêm bộ lọc</button>
                  <button className="link text-[13px]" type="button">+ Thêm nhóm bộ lọc</button>
                  <button className="link text-[13px] text-muted" type="button">Chép từ kiểu xem khác</button>
                  <span className="grow" />
                  <span className="small muted">{matchText}</span>
                </div>
              </div>
            ) : null}
          </div>
          {cur.hasNote ? (
            <div className="banner info">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5" />
              </svg>
              <span>{cur.note}</span>
            </div>
          ) : null}
          {isKanban ? (
            <div className="grid grid-cols-[repeat(4,minmax(0,1fr))_120px] gap-3 items-start">
              {(columns || []).map((c, i_c) => (
                <div key={i_c} className="bg-bg rounded-[14px] p-2.5 flex flex-col gap-2 min-w-0">
                  <div className="row-between py-0.5 px-1">
                    <span className="flex gap-2 items-center"><span className={c.chip}>{c.name}</span><small>{c.count}</small></span>
                    <button className="icon-btn w-7 h-7" type="button" aria-label={c.menuLabel}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h.01M12 12h.01M19 12h.01" />
                      </svg>
                    </button>
                  </div>
                  {(c.cards || []).map((k, i_k) => (
                    <div key={i_k} className="bg-white border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1.5" style={{ boxShadow: `${k.ring}` }}>
                      <small className="mono font-mono">{k.id}</small>
                      {" "}
                      <b className="font-semibold text-[13.5px] text-strong leading-[1.35]">{k.t}</b>
                      {" "}
                      <small>{k.where}</small>
                      <div className="row-between">
                        <span className={`${k.prCls} text-[11.5px]`}>{k.pr}</span>
                        <span className="flex gap-1.5 items-center">
                          <small style={{ color: `${k.dueColor}` }}>Hạn {k.due}</small>
                          <span className="w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{k.init}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                  <button className={KADD + ' bg-transparent py-1 px-1.5 rounded-lg hover:bg-line'} type="button">+ Thêm thẻ</button>
                </div>
              ))}
              <button className={KADD + ' bg-bg rounded-[14px] p-3'} type="button">+ Thêm cột</button>
            </div>
          ) : null}
          {isCal ? (
            <>
              <div className="row-between">
                <span className="flex gap-2 items-center"><b className="text-strong text-[16px]">Tháng 12 2026</b></span>
                {" "}
                <span className="flex gap-1.5 items-center">
                  <button className="icon-btn w-8 h-8" type="button" aria-label="Tháng trước">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M15 6l-6 6 6 6" />
                    </svg>
                  </button>
                  <button className="btn sm" type="button">Hôm nay</button>
                  <button className="icon-btn w-8 h-8" type="button" aria-label="Tháng sau">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </button>
                </span>
              </div>
              <div className="grid grid-cols-7 border border-line rounded-xl overflow-hidden bg-white" role="grid" aria-label="Lịch tháng 12 năm 2026">
                <div className={DH}>Thứ Hai</div>
                <div className={DH}>Thứ Ba</div>
                <div className={DH}>Thứ Tư</div>
                <div className={DH}>Thứ Năm</div>
                <div className={DH}>Thứ Sáu</div>
                <div className={DH}>Thứ Bảy</div>
                <div className={DH}>Chủ Nhật</div>
                {(calDays || []).map((d, i_d) => (
                  <div key={i_d} className={DAY + ' min-h-23 p-1.5'} style={{ background: `${d.bg}` }}>
                    <small style={{ color: `${d.numColor}`, fontWeight: `${d.numWeight}` }}>{d.label}</small>
                    {" "}
                    {(d.ev || []).map((e, i_e) => (
                      <span key={i_e} className="text-[11.5px] rounded-md py-0.5 px-1.5 whitespace-nowrap overflow-hidden text-ellipsis" style={{ background: `${e.bg}`, color: `${e.fg}` }}>{e.t}</span>
                    ))}
                  </div>
                ))}
              </div>
            </>
          ) : null}
          {isTimeline ? (
            <div className="grid grid-cols-[210px_repeat(20,minmax(0,1fr))] items-center border border-line rounded-xl bg-white overflow-hidden" role="grid" aria-label="Dòng thời gian từ 27/11 đến 16/12">
              <span className={TLC + ' pl-3 bg-[#f9fafb] text-[12px] text-muted'}>Yêu cầu</span>
              {" "}
              {(tlDays || []).map((td, i_td) => (
                <span key={i_td} className={TLC + ' justify-center text-[11px]'} style={{ background: `${td.bg}`, color: `${td.fg}`, fontWeight: `${td.w}` }}>
                  {td.label}
                </span>
              ))}
              {" "}
              {(tlRows || []).map((tr, i_tr) => (
                <Fragment key={i_tr}>
                  {" "}
                  <span className={TLC + ' pl-3 text-[13px] gap-1.5 col-[1]'}>
                    <small className="mono font-mono">{tr.id}</small>
                    <span className="whitespace-nowrap overflow-hidden text-ellipsis">{tr.t}</span>
                  </span>
                  {" "}
                  <span className={TLC + ' py-0 px-0.5'} style={{ gridColumn: `${tr.col}` }}>
                    <span className="block w-full h-5.5 rounded-md text-[11px] leading-[22px] py-0 px-2 whitespace-nowrap overflow-hidden" style={{ background: `${tr.bg}`, color: `${tr.fg}` }}>
                      {tr.status}
                    </span>
                  </span>
                  {" "}
                  <span className={TLC} style={{ gridColumn: `${tr.restCol}` }} />
                  {" "}
                </Fragment>
              ))}
            </div>
          ) : null}
          {isGallery ? (
            <div className="grid grid-cols-4 gap-3">
              {(cards || []).map((k, i_k) => (
                <div key={i_k} className="card p-0 overflow-hidden">
                  <div className="h-27.5 [background:linear-gradient(135deg,#eef1f6,#e2e7f0)] flex items-center justify-center gap-1.5 text-muted">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                    </svg>
                    <small>{k.photos} ảnh</small>
                  </div>
                  <div className="p-3 flex flex-col gap-1.5">
                    <small className="mono font-mono">{k.id}</small>
                    <b className="font-semibold text-[13.5px] text-strong leading-[1.35]">{k.t}</b>
                    <div className="row-between"><small>{k.where}</small><span className={`${k.stCls} text-[11.5px]`}>{k.status}</span></div>
                  </div>
                </div>
              ))}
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
