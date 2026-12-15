import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Tip, HelpTip, Icon, IC, SearchInput } from "../shared/ui.jsx";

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
const HB_B = 'inline-flex gap-1.5 items-center h-8 px-2 border-0 rounded-md [font-family:inherit] text-sm cursor-pointer whitespace-nowrap';
const HB = (on, view) => HB_B + (on ? ' bg-primary-50 hover:bg-primary-100' : ' bg-transparent hover:bg-hover') + (view ? ' font-semibold text-strong' : on ? ' font-medium text-primary' : ' text-subtle hover:text-strong');
// Hộp bật lên dưới thanh kiểu xem; khoảng đệm và khoảng cách đặt riêng từng hộp.
const POP = 'absolute top-12 border border-line rounded-lg bg-white shadow-pop flex flex-col z-[5]';
// Dòng kiểu xem trong hộp chọn (VL) và nút tạo kiểu xem (VT).
// Dòng là liên kết thì vẫn gạch chân khi focus bàn phím, như a:focus-visible của styles.css.
const VL = (on) => 'flex flex-none gap-2 items-center w-full h-8 px-2 border-0 rounded-md [font-family:inherit] text-sm text-left cursor-pointer no-underline '
  + (on ? 'bg-primary-50 text-primary font-medium' : 'bg-transparent text-fg hover:bg-hover hover:text-fg');
const TAG = 'ml-auto text-xs text-muted font-normal';
const VT = (on) => 'flex gap-1.5 items-center h-8 px-2 border-0 rounded-md [font-family:inherit] text-sm cursor-pointer text-left '
  + (on ? 'bg-primary-50 text-primary font-medium' : 'bg-transparent text-fg hover:bg-hover');
// Ô lịch tháng, ô dòng thời gian.
const DAY = 'border-r border-b border-line flex flex-col gap-1 min-w-0';
const DH = DAY + ' min-h-0 px-2 py-1.5 bg-subtle-bg text-muted text-xs font-medium';
const TLC = 'min-h-9 border-b border-b-line flex items-center';
const KIND_IC = { grid: 'table', gallery: 'grid', form: 'form', kanban: 'kanban', calendar: 'cal', timeline: 'timeline' };
const VIEWS = {
  kanban: { name: 'Theo trạng thái', kind: 'kanban', badge: 'Chung', badgeCls: 'chip chip-plain' },
  calendar: { name: 'Lịch hạn xử lý', kind: 'calendar', badge: 'Chung', badgeCls: 'chip chip-plain' },
  timeline: { name: 'Tiến độ', kind: 'timeline', badge: 'Chung', badgeCls: 'chip chip-plain' },
  gallery: { name: 'Ảnh hiện trường', kind: 'gallery', badge: 'Chung', badgeCls: 'chip chip-plain' },
  weekly: { name: 'Báo cáo tuần', kind: 'timeline', badge: 'Đã khóa', badgeCls: 'chip chip-plain', locked: true, note: 'Kiểu xem đã khóa. Chỉ người quản lý gói sửa được bộ lọc và cột.' },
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
  timeline: [['Cài đặt ngày', 'clock'], ['Nhãn', 'tag'], ['Theo ngày', 'timeline', false, true], ['Tô màu', 'paint']],
  gallery: [['Tùy chỉnh thẻ', 'cards'], ['Tô màu', 'paint']]
};
const CTX = [
  ['Xuất kiểu xem (CSV, Excel, JSON, ICS)', 'export'], ['Nhân bản kiểu xem', 'copy'], ['Chép cấu hình từ kiểu xem khác', 'copy'], ['Giá trị mặc định khi thêm dòng', 'edit'],
  ['Đổi tên', 'edit'], ['Chuyển thành riêng của tôi', 'swap'], ['Khóa kiểu xem', 'lock'], ['Webhook', 'hook'], ['Xóa kiểu xem', 'trash']
].map(([t, ic]) => ({ t, d: I[ic], danger: ic === 'trash', cls: 'flex gap-2 items-center w-full h-8 px-2 border-0 rounded-md bg-transparent [font-family:inherit] text-sm text-left cursor-pointer ' + (ic === 'trash' ? 'text-error hover:bg-error-bg' : 'text-fg hover:bg-hover') }));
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
const STC = { 'Mới': ['chip chip-info', 'bg-primary-50 text-primary'], 'Đang xử lý': ['chip chip-warn', 'bg-warning-bg text-warning'], 'Chờ vật tư': ['chip chip-err', 'bg-error-bg text-error'], 'Hoàn thành': ['chip chip-ok', 'bg-success-bg text-success'] };
const PRC = { 'Khẩn': 'chip chip-err', 'Thường': 'chip chip-plain', 'Thấp': 'chip chip-plain' };
const deco = (r) => ({ ...r, due: lbl(r.e), init: INIT[r.who], prCls: PRC[r.pr], stCls: STC[r.status][0], dueCls: (r.e < 7 && r.status !== 'Hoàn thành') ? 'text-error' : 'text-muted', urgent: r.pr === 'Khẩn' && r.status !== 'Hoàn thành' });
const COLS = ['Mới', 'Đang xử lý', 'Chờ vật tư', 'Hoàn thành'];
const CAL = (() => {
  const out = [];
  for (let i = 0; i < 35; i++) {
    const date = 30 + i; // 30/11 là thứ Hai
    let label, inMonth = true, dIdx;
    if (date === 30) { label = '30/11'; inMonth = false; dIdx = 3; }
    else if (date - 30 <= 31) { label = String(date - 30); dIdx = date - 30 + 3; }
    else { label = (date - 61) + '/1'; inMonth = false; dIdx = null; }
    const ev = REQ.filter((r) => r.e === dIdx).map((r) => ({ t: r.id + ' ' + r.t, cls: STC[r.status][1] }));
    const today = dIdx === 7;
    out.push({ label: today ? label + ' · hôm nay' : label, ev, cls: today ? 'bg-primary-50' : (inMonth ? 'bg-white' : 'bg-subtle-bg'), numCls: today ? 'text-primary font-semibold' : (inMonth ? 'text-fg font-medium' : 'text-muted') });
  }
  return out;
})();
const TLDAYS = Array.from({ length: 20 }, (_, i) => ({ label: (DAY0 + i <= 30 ? DAY0 + i : DAY0 + i - 30), cls: i === 7 ? 'bg-primary-50 text-primary font-semibold' : 'bg-subtle-bg text-muted' }));
const TLROWS = REQ.map((r) => ({ ...r, pre: Math.max(r.s, 0) > 0 ? '2 / ' + (Math.max(r.s, 0) + 2) : '', col: (Math.max(r.s, 0) + 2) + ' / ' + (r.e + 3), restCol: (r.e + 3) + ' / 22', cls: STC[r.status][1] }));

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
    cur: { ...v, d: I[cur === 'weekly' ? 'lock' : KIND_IC[v.kind]], note: v.note || '', hasNote: !!v.note, mine: !!v.mine, locked: !!v.locked },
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
    headItems: (HEAD[v.kind] || []).map(([label, ic, on, dd]) => ({ label, d: I[ic], dd: !!dd, cls: HB(on) })),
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

const HELP = (
  <>
    <h3>Kiểu xem chung và riêng</h3>
    <p>Kiểu xem chung: mọi người có quyền xem bảng đều thấy, người có quyền quản lý mới sửa được. Kiểu xem riêng: chỉ bạn thấy; đổi bộ lọc ở đó không ảnh hưởng người khác.</p>
    <h3>Kiểu xem đã khóa</h3>
    <p>Chỉ người quản lý gói sửa được bộ lọc và cột của kiểu xem đã khóa.</p>
    <h3>Sắp xếp danh sách kiểu xem</h3>
    <p>Kéo tay nắm bên trái mỗi kiểu xem để đổi thứ tự trong danh sách.</p>
  </>
);
const GRIP = "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01";
const Grip = () => <span className="text-faint inline-flex flex-none cursor-grab" title="Kéo để đổi thứ tự" aria-hidden="true"><Icon d={GRIP} size={12} stroke={3.4} /></span>;
const ChevD = () => <Icon d={IC.chevD} size={14} stroke={2} />;
// Ô chọn tĩnh của mockup.
const Sel = ({ v, label }) => (
  <div className="sel-sm min-w-0">
    <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label={`${label}: ${v}`}><span className="truncate">{v}</span><ChevD /></button>
  </div>
);
const XBtn = () => <button className="icon-btn" type="button" aria-label="Xóa bộ lọc"><Icon d={IC.x} size={14} stroke={2} /></button>;
const VAL = "h-8 border border-line-strong rounded-sm px-2.5 flex items-center gap-1 bg-white text-sm whitespace-nowrap overflow-hidden min-w-0";
const FR = "grid grid-cols-[80px_168px_132px_minmax(0,1fr)_28px] gap-1.5 items-center";
const FRG = "grid grid-cols-[80px_148px_112px_minmax(0,1fr)_28px] gap-1.5 items-center";
const AV = "w-6 h-6 rounded-full bg-primary-100 text-primary text-xs font-semibold inline-flex items-center justify-center flex-none";

export default function Views() {
  const { nav, toggleSel, selOpen, viewBtnCls, cur, toggleCtx, ctxOpen, ctxBtnCls, toggleFilter, filterOpen, filterBtnCls, filterLabel, headItems, shareLabel, vgroups, vtypes, createOpen, newType, backToSel, ctxItems, firstConj, matchText, isKanban, columns, isCal, calDays, isTimeline, tlDays, tlRows, isGallery, cards } = useViews();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Phòng Tổng hợp", ["Bảng dữ liệu", "#/Tables"]]}
            title="Yêu cầu sửa chữa"
            helpTitle="Hướng dẫn: Kiểu xem"
            help={HELP}
            actions={<button className="btn primary" type="button"><Icon d={IC.plus} />Thêm yêu cầu</button>}
          />
          <div className="flex gap-0.5 items-center p-1.5 border border-line rounded-lg bg-white relative flex-wrap" role="toolbar" aria-label="Thanh công cụ kiểu xem">
            <button className={viewBtnCls} type="button" onClick={toggleSel} aria-expanded={selOpen} aria-haspopup="listbox">
              <Icon d={cur.d} size={16} className="text-primary" />
              {cur.name}
              <ChevD />
            </button>
            <button className={`${ctxBtnCls} w-8 justify-center px-0`} type="button" onClick={toggleCtx} aria-expanded={ctxOpen} aria-haspopup="menu" aria-label="Tùy chọn kiểu xem">
              <Icon d={IC.more} size={16} />
            </button>
            <Tip content={cur.note} side="below">
              <span className={`${cur.badgeCls} mx-1`} tabIndex={cur.hasNote ? 0 : undefined}>
                {cur.locked ? <Icon d={I.lock} size={12} stroke={2} /> : null}
                {cur.badge}
              </span>
            </Tip>
            <span className="w-px h-5 bg-line mx-1" aria-hidden="true" />
            <button className={filterBtnCls} type="button" onClick={toggleFilter} aria-expanded={filterOpen}>
              <Icon d="M4 5h16l-6 8v5l-4 2v-7z" size={15} />
              {filterLabel}
            </button>
            <button className={HB(true)} type="button">
              <Icon d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" size={15} />
              1 sắp xếp
            </button>
            {(headItems || []).map((h, i_h) => (
              <button key={i_h} className={h.cls} type="button" aria-haspopup={h.dd ? "listbox" : undefined}>
                <Icon d={h.d} size={15} />
                {h.label}
                {h.dd ? <ChevD /> : null}
              </button>
            ))}
            <button className={HB()} type="button">
              <Icon d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" size={15} />
              {shareLabel}
            </button>
            <span className="grow" />
            <button className="icon-btn" type="button" aria-label="Tìm trong các dòng">
              <Icon d={IC.search} size={16} />
            </button>
            {selOpen ? (
              <div className={POP + ' p-2 gap-px left-1.5 w-88'} role="dialog" aria-label="Chọn kiểu xem">
                <SearchInput placeholder="Tìm kiểu xem…" label="Tìm kiểu xem" className="w-full mb-1" />
                {(vgroups || []).map((vg, i_vg) => (
                  <Fragment key={i_vg}>
                    <div className="nav-label pt-2 pb-1 px-2">{vg.label}</div>
                    {(vg.items || []).map((v, i_v) => (
                      <Fragment key={i_v}>
                        {v.isLink ? (
                          <a className={VL() + ' focus-visible:underline'} href={v.href}>
                            <Grip />
                            <Icon d={v.d} size={16} className="flex-none text-muted" />
                            <span>{v.name}</span>
                            <span className={TAG}>{v.tag}</span>
                          </a>
                        ) : null}
                        {v.isBtn ? (
                          <button className={v.cls} type="button" onClick={v.pick} aria-pressed={v.on}>
                            <Grip />
                            <Icon d={v.d} size={16} className={v.on ? "flex-none" : "flex-none text-muted"} />
                            <span>{v.name}</span>
                            <span className={TAG}>{v.tag}</span>
                          </button>
                        ) : null}
                      </Fragment>
                    ))}
                  </Fragment>
                ))}
                <div className="nav-label border-t border-line mt-1.5 pt-2.5 pb-1 px-2">Tạo kiểu xem</div>
                <div className="grid grid-cols-2 gap-1">
                  {(vtypes || []).map((t, i_t) => (
                    <button key={i_t} className={t.cls} type="button" onClick={t.pick}>
                      <Icon d={t.d} size={15} className="flex-none text-muted" />
                      <span className="truncate">{t.name}</span>
                      <Icon d={IC.plus} size={13} className="ml-auto flex-none text-faint" />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {createOpen ? (
              <div className={POP + ' left-1.5 w-96 gap-3 p-4'} role="dialog" aria-label="Tạo kiểu xem mới">
                <div className="flex items-center gap-2">
                  <b className="flex-1 text-sm font-semibold text-strong">Tạo kiểu xem {newType.name} mới</b>
                  <button className="icon-btn -mr-1" type="button" aria-label="Quay lại danh sách" onClick={backToSel}><Icon d={IC.x} size={14} stroke={2} /></button>
                </div>
                <label className="af m-0">
                  <span className="af-label">Tên</span>
                  <input className="input" defaultValue={newType.defName} readOnly />
                </label>
                <div className="af m-0">
                  <span className="af-label inline-flex items-center gap-1">Ai thấy kiểu xem này<HelpTip label="Giải thích Chung và Riêng">Chung: mọi người có quyền xem bảng đều thấy, người có quyền quản lý mới sửa được. Riêng: chỉ bạn thấy.</HelpTip></span>
                  <div className="segmented" role="radiogroup" aria-label="Ai thấy">
                    <button className="on" type="button" role="radio" aria-checked="true">Chung</button>
                    <button type="button" role="radio" aria-checked="false">Riêng của tôi</button>
                  </div>
                </div>
                {(newType.opts || []).map((o, i_o) => (
                  <div key={i_o} className="af m-0">
                    <span className="af-label">{o.k}</span>
                    <Sel v={o.v} label={o.k} />
                  </div>
                ))}
                <div className="flex gap-2 justify-end border-t border-line pt-3">
                  <button className="btn sm" type="button" onClick={backToSel}>Hủy</button>
                  <button className="btn primary sm" type="button">Tạo kiểu xem</button>
                </div>
              </div>
            ) : null}
            {ctxOpen ? (
              <div className={POP + ' p-1.5 left-36 w-80 gap-px'} role="menu" aria-label="Tùy chọn kiểu xem">
                {(ctxItems || []).map((m, i_m) => (
                  <Fragment key={i_m}>
                    {m.danger ? <div className="border-t border-line my-1" role="separator" /> : null}
                    <button className={m.cls} type="button" role="menuitem">
                      <Icon d={m.d} size={15} className={m.danger ? "flex-none" : "flex-none text-muted"} />
                      <span>{m.t}</span>
                    </button>
                  </Fragment>
                ))}
              </div>
            ) : null}
            {filterOpen ? (
              <div className={POP + ' left-56 w-160 p-4 gap-2'} role="dialog" aria-label="Bộ lọc">
                {cur.mine ? (
                  <div className={FR}>
                    <span className="text-sm text-muted pl-1">Khi</span>
                    <Sel v="Phụ trách" label="Trường" />
                    <Sel v="là" label="Phép so sánh" />
                    <span className={VAL}>tôi (người đang xem)</span>
                    <XBtn />
                  </div>
                ) : null}
                <div className={FR}>
                  <span className="text-sm text-muted pl-1">{firstConj}</span>
                  <Sel v="Đơn vị yêu cầu" label="Trường" />
                  <Sel v="thuộc" label="Phép so sánh" />
                  <span className={VAL}>đơn vị của tôi và cấp dưới</span>
                  <XBtn />
                </div>
                <div className={FR}>
                  <Sel v="và" label="Nối điều kiện" />
                  <Sel v="Trạng thái" label="Trường" />
                  <Sel v="khác" label="Phép so sánh" />
                  <span className={VAL}><span className="chip chip-plain">Đã hủy</span></span>
                  <XBtn />
                </div>
                <div className="grid grid-cols-[80px_minmax(0,1fr)] gap-1.5 items-start">
                  <span className="pt-4 text-sm text-muted pl-1">và</span>
                  <div className="bg-subtle-bg rounded-md p-2 flex flex-col gap-1.5" role="group" aria-label="Nhóm bộ lọc">
                    <div className={FRG}>
                      <span className="text-sm text-muted pl-1">Khi</span>
                      <Sel v="Trạng thái" label="Trường" />
                      <Sel v="khác" label="Phép so sánh" />
                      <span className={VAL}><span className="chip chip-ok">Hoàn thành</span></span>
                      <XBtn />
                    </div>
                    <div className={FRG}>
                      <Sel v="hoặc" label="Nối điều kiện" />
                      <Sel v="Hạn" label="Trường" />
                      <Sel v="trong" label="Phép so sánh" />
                      <span className={VAL}>7 ngày qua</span>
                      <XBtn />
                    </div>
                    <button className="btn ghost sm self-start" type="button"><Icon d={IC.plus} />Thêm bộ lọc vào nhóm</button>
                  </div>
                </div>
                <div className="flex gap-1 items-center border-t border-line pt-2.5 mt-0.5">
                  <button className="btn ghost sm -ml-1.5" type="button"><Icon d={IC.plus} />Thêm bộ lọc</button>
                  <button className="btn ghost sm" type="button"><Icon d={IC.plus} />Thêm nhóm bộ lọc</button>
                  <button className="btn ghost sm" type="button">Chép từ kiểu xem khác</button>
                  <span className="grow" />
                  <span className="text-xs text-muted tabular-nums">{matchText}</span>
                </div>
              </div>
            ) : null}
          </div>
          {isKanban ? (
            <div className="grid grid-cols-[repeat(4,minmax(0,1fr))_120px] gap-3 items-start">
              {(columns || []).map((c, i_c) => (
                <section key={i_c} className="bg-subtle-bg rounded-lg p-2 flex flex-col gap-2 min-w-0" aria-label={c.name}>
                  <div className="flex items-center gap-2 h-7 pl-1">
                    <span className={c.chip}>{c.name}</span>
                    <span className="text-xs text-muted tabular-nums">{c.count}</span>
                    <span className="grow" />
                    <button className="icon-btn" type="button" aria-label={c.menuLabel}><Icon d={IC.more} size={16} /></button>
                  </div>
                  {(c.cards || []).map((k, i_k) => (
                    <article key={i_k} className={`bg-white border border-line rounded-md py-2.5 px-3 flex flex-col gap-1${k.urgent ? " [box-shadow:inset_3px_0_0_var(--color-error)]" : ""}`}>
                      <span className="font-mono text-xs text-muted">{k.id}</span>
                      <b className="font-semibold text-sm text-strong leading-[1.35]">{k.t}</b>
                      <span className="text-xs text-muted">{k.where}</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className={k.prCls}>{k.pr}</span>
                        <span className="grow" />
                        <span className={`text-xs tabular-nums ${k.dueCls}`}>Hạn {k.due}</span>
                        <span className={AV} title={k.who}>{k.init}</span>
                      </div>
                    </article>
                  ))}
                  <button className="btn ghost sm self-start" type="button"><Icon d={IC.plus} />Thêm thẻ</button>
                </section>
              ))}
              <button className="btn ghost sm justify-start" type="button"><Icon d={IC.plus} />Thêm cột</button>
            </div>
          ) : null}
          {isCal ? (
            <>
              <div className="flex items-center gap-2">
                <h2 className="m-0 text-base font-semibold text-strong">Tháng 12 2026</h2>
                <span className="grow" />
                <button className="icon-btn" type="button" aria-label="Tháng trước"><Icon d="M15 6l-6 6 6 6" size={16} stroke={2} /></button>
                <button className="btn sm" type="button">Hôm nay</button>
                <button className="icon-btn" type="button" aria-label="Tháng sau"><Icon d={IC.chevR} size={16} stroke={2} /></button>
              </div>
              <div className="grid grid-cols-7 border-t border-l border-line rounded-lg overflow-hidden bg-white" role="grid" aria-label="Lịch tháng 12 năm 2026">
                <div className={DH}>Thứ Hai</div>
                <div className={DH}>Thứ Ba</div>
                <div className={DH}>Thứ Tư</div>
                <div className={DH}>Thứ Năm</div>
                <div className={DH}>Thứ Sáu</div>
                <div className={DH}>Thứ Bảy</div>
                <div className={DH}>Chủ Nhật</div>
                {(calDays || []).map((d, i_d) => (
                  <div key={i_d} className={`${DAY} min-h-23 p-1.5 ${d.cls}`}>
                    <span className={`text-xs tabular-nums ${d.numCls}`}>{d.label}</span>
                    {(d.ev || []).map((e, i_e) => (
                      <span key={i_e} className={`text-xs rounded-sm py-0.5 px-1.5 truncate ${e.cls}`}>{e.t}</span>
                    ))}
                  </div>
                ))}
              </div>
            </>
          ) : null}
          {isTimeline ? (
            <div className="grid grid-cols-[210px_repeat(20,minmax(0,1fr))] items-center border border-line rounded-lg bg-white overflow-hidden" role="grid" aria-label="Dòng thời gian từ 27/11 đến 16/12">
              <span className={TLC + ' pl-3 bg-subtle-bg text-xs font-medium text-muted'}>Yêu cầu</span>
              {(tlDays || []).map((td, i_td) => (
                <span key={i_td} className={`${TLC} justify-center text-xs tabular-nums ${td.cls}`}>
                  {td.label}
                </span>
              ))}
              {(tlRows || []).map((tr, i_tr) => (
                <Fragment key={i_tr}>
                  <span className={TLC + ' pl-3 text-sm gap-1.5 col-[1] min-w-0'}>
                    <span className="font-mono text-xs text-muted flex-none">{tr.id}</span>
                    <span className="truncate">{tr.t}</span>
                  </span>
                  {tr.pre ? <span className={TLC} style={{ gridColumn: `${tr.pre}` }} /> : null}
                  <span className={TLC + ' px-0.5'} style={{ gridColumn: `${tr.col}` }}>
                    <span className={`block w-full h-5.5 rounded-sm text-xs leading-[22px] px-2 whitespace-nowrap overflow-hidden ${tr.cls}`}>
                      {tr.status}
                    </span>
                  </span>
                  <span className={TLC} style={{ gridColumn: `${tr.restCol}` }} />
                </Fragment>
              ))}
            </div>
          ) : null}
          {isGallery ? (
            <div className="grid grid-cols-4 gap-3">
              {(cards || []).map((k, i_k) => (
                <article key={i_k} className="bg-white border border-line rounded-lg overflow-hidden">
                  <div className="h-27.5 bg-sunken flex items-center justify-center gap-1.5 text-muted">
                    <Icon d="M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" size={20} stroke={1.6} />
                    <span className="text-xs">{k.photos} ảnh</span>
                  </div>
                  <div className="p-3 flex flex-col gap-1">
                    <span className="font-mono text-xs text-muted">{k.id}</span>
                    <b className="font-semibold text-sm text-strong leading-[1.35]">{k.t}</b>
                    <div className="flex items-center gap-2 mt-1"><span className="flex-1 min-w-0 truncate text-xs text-muted">{k.where}</span><span className={k.stCls}>{k.status}</span></div>
                  </div>
                </article>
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
