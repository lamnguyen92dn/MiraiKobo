import { useMergeState, css } from "../shared/dc.js";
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
  text: "M5 6h14M12 6v13M9 19h6",
  para: "M4 6h16M4 10h16M4 14h16M4 18h10",
  num: "M5 9h14M5 15h14M10 4 8 20M16 4l-2 16",
  check: "M4 12l5 5L20 6",
  one: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 12l2 2 4-4",
  many: "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2",
  money: "M12 3v18M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6",
  percent: "M19 5 5 19M6.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  dtime: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M12 13v3l2 1",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  url: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  link: "M4 7h10M4 17h10M14 7a5 5 0 0 1 0 10M18 12h3",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  clip: "m20 11.5-8.2 8.2a5 5 0 0 1-7-7l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  sigma: "M18 5H6l6 7-6 7h12",
  count: "M4 20h16M7 16V9M12 16V5M17 16v-4",
  fx: "M9 20c2 0 2-2 2.5-5L13 6c.5-2 1-3 3-3M7 10h8",
  hash: "M4 9h16M4 15h16M10 3 8 21M16 3l-2 18",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  btn: "M4 8h16v8H4zM9 12h6"
};
const ACTIVE = 'tables';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
// Lưới: dòng, ô. Cột chính có viền phải đậm.
const ROW = 'grid grid-cols-[48px_180px_90px_84px_170px_150px_84px_44px] text-[13px]';
const CELL = 'min-h-8.5 px-2 border-b flex items-center gap-1.25 overflow-hidden whitespace-nowrap min-w-0';
const C = CELL + ' border-b-line border-r border-r-[#f1f2f5]';
const C1 = CELL + ' border-b-line border-r-2 border-r-line-strong';
const HD = ' bg-[#f9fafb] text-[#4b5563] font-medium text-[12.5px]';
// Bộ lớp từng loại ô. h: dòng tiêu đề (1: cột chính, add: nút thêm trường), còn lại là ô dữ liệu.
const G = {
  h: C + HD, h1: C1 + HD,
  hadd: CELL + ' border-r border-primary bg-primary text-white font-medium text-[16px] justify-center cursor-pointer',
  n: C + ' text-[#9aa1ad] text-[12px]', c1: C1 + ' font-medium text-strong', d: C, num: C + ' justify-end'
};
// Nhãn lựa chọn và chấm màu của lựa chọn.
const SEL = 'inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap';
const TONE = { fl1: 'bg-[#e8edf8] text-primary', fl2: 'bg-[#e3f4ec] text-[#0f6b4e]', fl3: 'bg-[#fdf1dc] text-[#8a5300]', flr: 'bg-[#fde7e7] text-[#a12a2a]', gray: 'bg-[#eef0f3] text-[#4b5563]' };
const CHIP = Object.fromEntries(Object.entries(TONE).map(([k, v]) => [k, SEL + ' ' + v]));
const DOT = 'w-4.5 h-4.5 rounded-md';
// Ô chọn kiểu trường (DD), mục trong danh sách kiểu trường (LI), mục trong cột trường, hàm của trình soạn công thức (IT).
const DD = 'flex items-center gap-2 h-9.5 border rounded-[10px] py-0 px-2.5 bg-white [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] text-strong cursor-pointer w-full text-left';
const LI = 'flex gap-2.25 items-center py-1.5 px-2 border-0 rounded-lg [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13px] cursor-pointer text-left w-full';
const IT = 'flex gap-2 items-center py-1 px-2 border-0 rounded-[7px] font-mono text-[12.5px] cursor-pointer text-left w-full';
const ON = ' bg-[#f2f5fc] text-primary font-semibold';
// Dòng xem trước kết quả công thức.
const PR = 'grid grid-cols-[22px_minmax(0,1fr)_110px_96px] gap-2 items-center border-b border-b-[#f1f2f5] last:border-b-0';
const COLS = [['Tên phòng', 'text', true], ['Tầng', 'one'], ['Sức chứa', 'num'], ['Thiết bị', 'many'], ['Phụ trách', 'user'], ['Lượt đặt', 'count']]
  .map(([name, ic, main]) => ({ name, d: I[ic], cls: main ? G.h1 : G.h }));
const ROWS = [
  { n: 1, name: 'Phòng họp 1A', floor: 'Tầng 1', floorCls: CHIP.fl1, seats: 20, eq: ['Máy chiếu'], owner: 'Phạm Thu Hà', ini: 'PH', bookings: 14 },
  { n: 2, name: 'Phòng khách tầng 1', floor: 'Tầng 1', floorCls: CHIP.fl1, seats: 6, eq: ['Màn hình'], owner: 'Phạm Thu Hà', ini: 'PH', bookings: 9 },
  { n: 3, name: 'Phòng họp 2B', floor: 'Tầng 2', floorCls: CHIP.fl2, seats: 8, eq: ['Màn hình'], owner: 'Đỗ Văn Long', ini: 'ĐL', bookings: 21 },
  { n: 4, name: 'Phòng họp 2C', floor: 'Tầng 2', floorCls: CHIP.fl2, seats: 10, eq: ['Máy chiếu'], owner: 'Đỗ Văn Long', ini: 'ĐL', bookings: 6 },
  { n: 5, name: 'Phòng họp 3A', floor: 'Tầng 3', floorCls: CHIP.fl3, seats: 12, eq: ['Họp trực tuyến', 'Màn hình'], owner: 'Đỗ Văn Long', ini: 'ĐL', bookings: 27 },
  { n: 6, name: 'Phòng họp 3B', floor: 'Tầng 3', floorCls: CHIP.fl3, seats: 8, eq: ['Màn hình'], owner: 'Đỗ Văn Long', ini: 'ĐL', bookings: 11 },
  { n: 7, name: 'Hội trường', floor: 'Tầng 4', floorCls: CHIP.gray, seats: 80, eq: ['Âm thanh', 'Máy chiếu'], owner: 'Phạm Thu Hà', ini: 'PH', bookings: 5 }
];
const PREVIEW = [
  ['Phòng họp 1A', '—', 'Trống'], ['Phòng khách tầng 1', '—', 'Có lịch'], ['Phòng họp 2B', '—', 'Trống'],
  ['Phòng họp 2C', '09/12/2026', 'Bảo trì'], ['Phòng họp 3A', '—', 'Có lịch']
].map(([name, until, v], i) => ({ n: i + 1, name, until, v, cls: CHIP[({ 'Trống': 'fl2', 'Có lịch': 'fl3', 'Bảo trì': 'flr' })[v]] }));
const TIPS = {
  basic: 'Nhập trên lưới, biểu mẫu hoặc qua API.',
  calc: 'Hệ thống tự điền, không sửa tay được.'
};
const T = (id, name, ic, kind, tip) => ({ id, name, d: I[ic], kind: kind || 'basic', tip: TIPS[tip || 'basic'], calc: tip === 'calc' || ['formula', 'count', 'rollup', 'lookup'].includes(kind) });
const TYPES = [
  T('text', 'Văn bản một dòng', 'text'), T('long', 'Văn bản dài', 'para'), T('link', 'Liên kết tới bảng', 'link', 'link'), T('num', 'Số', 'num'),
  T('money', 'Tiền tệ', 'money'), T('percent', 'Phần trăm', 'percent'),
  T('rate', 'Đánh giá', 'star'), T('bool', 'Đúng / sai', 'check'), T('date', 'Ngày', 'cal'), T('datetime', 'Ngày giờ', 'dtime'), T('mod', 'Sửa lần cuối lúc', 'clock', 'basic', 'calc'),
  T('modby', 'Sửa lần cuối bởi', 'user', 'basic', 'calc'), T('created', 'Tạo lúc', 'clock', 'basic', 'calc'), T('createdby', 'Tạo bởi', 'user', 'basic', 'calc'),
  T('dur', 'Thời lượng', 'clock'), T('url', 'URL', 'url'), T('mail', 'Email', 'mail'), T('file', 'Tệp', 'clip'),
  T('one', 'Chọn một', 'one', 'select'), T('many', 'Chọn nhiều', 'many', 'select'), T('phone', 'Số điện thoại', 'phone'),
  T('formula', 'Công thức', 'fx', 'formula'), T('count', 'Đếm', 'count', 'count'), T('rollup', 'Tổng hợp', 'sigma', 'rollup'), T('lookup', 'Tra cứu', 'eye', 'lookup'),
  T('user', 'Người', 'user'), T('uuid', 'UUID', 'key', 'basic', 'calc'), T('auto', 'Số tự tăng', 'hash', 'basic', 'calc'), T('button', 'Nút', 'btn')
];
const NAMES = { formula: 'Tình trạng', link: 'Lịch đặt phòng', lookup: 'Người đặt', count: 'Lượt đặt tháng này', rollup: 'Số người dự trung bình', one: 'Khu vực', many: 'Thiết bị phụ' };
const OPTIONS = [['Trống', 'fl2'], ['Có lịch', 'fl3'], ['Bảo trì', 'flr'], ['Ngừng dùng', 'gray']].map(([t, k]) => ({ t, cls: DOT + ' ' + TONE[k] }));
const F = (label, ic, typeName) => ({ id: 'f:' + label, label, d: I[ic], kind: 'Trường', head: label,
  desc: 'Trường kiểu ' + typeName + ' trong bảng này. Bấm để chèn vào công thức ở chỗ con trỏ.', syntax: "field('" + label + "')", examples: ["field('" + label + "')"] });
const FIELDS = [F('Tên phòng', 'text', 'Văn bản'), F('Tầng', 'one', 'Chọn một'), F('Sức chứa', 'num', 'Số'), F('Thiết bị', 'many', 'Chọn nhiều'), F('Phụ trách', 'user', 'Người'), F('Bảo trì đến', 'cal', 'Ngày'), F('Lịch đặt phòng', 'link', 'Liên kết tới bảng'), F('Lượt đặt', 'count', 'Đếm')];
const FN = (label, desc, syntax, examples) => ({ id: 'fn:' + label, label, kind: 'Hàm', head: label.replace(/_/g, ' '), desc, syntax, examples });
const FUNCS = [
  FN('if', 'Nếu đầu vào thứ nhất đúng thì trả về đầu vào thứ hai, ngược lại trả về đầu vào thứ ba.', 'if(bool, any, any)', ["if(field('Sức chứa') >= 10, 'Phòng lớn', 'Phòng nhỏ')"]),
  FN('and', 'Trả về đúng khi cả hai đầu vào đều đúng.', 'and(boolean, boolean)', ["and(field('Sức chứa') > 8, field('Tầng') = 'Tầng 3')"]),
  FN('count', 'Đếm số phần tử của một mảng, như các dòng liên kết.', 'count(array)', ["count(field('Lịch đặt phòng'))"]),
  FN('filter', 'Giữ lại các phần tử của mảng thỏa điều kiện.', 'filter(an expression involving lookup/field(a link/lookup field), boolean)', ["sum(filter(lookup('Lịch đặt phòng', 'Số người dự'), lookup('Lịch đặt phòng', 'Số người dự') > 10))"]),
  FN('lookup', 'Lấy giá trị một trường ở bảng đã liên kết, qua trường liên kết.', "lookup('trường liên kết', 'trường ở bảng kia')", ["lookup('Lịch đặt phòng', 'Bắt đầu')"]),
  FN('today', 'Ngày hôm nay theo múi giờ của bảng (Giờ Việt Nam).', 'today()', ["today() > todate('2026-12-01', 'YYYY-MM-DD')"]),
  FN('now', 'Thời điểm hiện tại, tính lại mỗi khi xem.', 'now()', ["now() > field('Bảo trì đến')"]),
  FN('date_diff', "Khoảng cách giữa hai mốc theo đơn vị: 'yy' năm, 'mm' tháng, 'dd' ngày, 'hh' giờ, 'mi' phút.", 'date_diff(text, date, date)', ["date_diff('dd', today(), field('Bảo trì đến'))  → 5"]),
  FN('date_interval', 'Tạo một khoảng thời gian từ văn bản.', 'date_interval(text)', ["date_interval('2 days')", "today() - date_interval('1 week')"]),
  FN('concat', 'Nối các giá trị thành một văn bản.', 'concat(any, any, ...)', ["concat(field('Tên phòng'), ' · ', field('Tầng'))"]),
  FN('totext', 'Đổi giá trị bất kỳ thành văn bản.', 'totext(any)', ["totext(field('Sức chứa'))"])
];
const OP = (sym, label, syntax, ex) => ({ id: 'op:' + sym, sym, label, kind: 'Toán tử', head: sym + '  ' + label, desc: 'Toán tử ' + label + '. Viết giữa hai giá trị cùng kiểu.', syntax, examples: [ex] });
const OPS = [
  OP('+', 'cộng', 'number + number', "field('Sức chứa') + 2"), OP('-', 'trừ', 'date - date_interval', "today() - date_interval('2 days')"),
  OP('=', 'bằng', 'any = any', "field('Tầng') = 'Tầng 3'"), OP('!=', 'khác', 'any != any', "field('Tầng') != 'Tầng 4'"),
  OP('>=', 'lớn hơn hoặc bằng', 'number >= number', "field('Sức chứa') >= 10"), OP('&&', 'và', 'boolean && boolean', "field('Sức chứa') > 8 && field('Tầng') = 'Tầng 3'")
];
const ALL = FIELDS.concat(FUNCS, OPS);

function useFields() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const type = s.type || 'formula';
  const ptab = s.ptab || 'basic';
  const dd = !!s.dd;
  const adv = s.adv === undefined ? true : s.adv;
  const sel = s.fn || 'fn:if';
  const err = !!s.err;
  const req = !!s.req;
  const cur = TYPES.find((t) => t.id === type);
  const kind = cur.kind;
  const doc = ALL.find((x) => x.id === sel);
  const item = (x) => ({ ...x, cls: IT + (x.id === sel ? ON : ' bg-transparent text-fg hover:bg-bg'), pick: () => setState({ fn: x.id }) });
  return {
    nav: NAV,
    cols: COLS,
    rows: ROWS,
    ptabs: [['basic', 'Cơ bản'], ['adv', 'Nâng cao']].map(([id, label]) => ({ label, cls: id === ptab ? 'on' : '', pick: () => setState({ ptab: id, dd: false }) })),
    isBasicTab: ptab === 'basic', isAdvTab: ptab === 'adv',
    fieldName: NAMES[type] || 'Trường mới',
    cur,
    ddOpen: dd && ptab === 'basic',
    ddCls: DD + (dd ? ' border-primary [box-shadow:0_0_0_3px_rgb(23_70_162_/_.08)]' : ' border-line-strong'),
    toggleDd: () => setState({ dd: !dd }),
    types: TYPES.map((t) => ({ ...t, on: t.id === type, cls: LI + (t.id === type ? ON : ' bg-transparent [font-weight:inherit] text-fg hover:bg-bg'), pick: () => setState({ type: t.id, dd: false }) })),
    isFormula: kind === 'formula', isLink: kind === 'link', isLookup: kind === 'lookup', isRollup: kind === 'rollup', isSelect: kind === 'select', isCount: kind === 'count', isBasic: kind === 'basic',
    options: OPTIONS,
    showAdv: adv && kind === 'formula' && ptab === 'basic' && !dd,
    openAdv: () => setState({ adv: true }),
    closeAdv: () => setState({ adv: false }),
    fxFields: FIELDS.map(item),
    fxFuncs: FUNCS.map(item),
    fxOps: OPS.map(item),
    doc,
    fxErr: err, fxOk: !err,
    typeErr: () => setState({ err: true }),
    fixErr: () => setState({ err: false }),
    fxShort: err ? "if(field('Bảo tri đến') >= today(), 'Bảo trì', if(…" : "if(field('Bảo trì đến') >= today(), 'Bảo trì', if(count(…",
    fxInStyle: 'cursor: pointer; font-size: 12px; text-align: left; border-color: ' + (err ? '#c0362c' : '#1746a2') + ';',
    fxChip: err ? 'Lỗi ở dòng 1, cột 10' : 'Cú pháp đúng',
    fxChipCls: err ? 'chip chip-err' : 'chip chip-ok',
    preview: PREVIEW,
    isCalc: cur.calc,
    reqOn: req && !cur.calc,
    toggleReq: () => setState({ req: !req }),
    reqHint: cur.calc ? 'Trường tính toán do hệ thống điền.' : 'Không lưu được dòng khi trường này trống, dù nhập ở lưới, biểu mẫu, tệp, API hay luồng.',
    reqTip: cur.calc ? 'Không áp dụng cho trường tính toán' : '',
    aiHint: kind === 'formula' ? 'Trả lời câu như “phòng nào đang trống”' : 'Tắt với trường nhạy cảm để trợ lý bỏ qua trường này.',
    createOff: err && kind === 'formula',
    createTip: err && kind === 'formula' ? 'Sửa lỗi công thức trước khi tạo trường' : '',
    noop: () => {}
  };
}

export default function Fields() {
  const { nav, cols, rows, ptabs, isBasicTab, fieldName, toggleDd, ddOpen, ddCls, cur, isFormula, openAdv, fxInStyle, fxShort, fxChipCls, fxChip, isLink, noop, isLookup, isCount, isRollup, isSelect, options, isBasic, reqTip, reqHint, reqOn, isCalc, toggleReq, aiHint, isAdvTab, createOff, createTip, types, showAdv, fxErr, typeErr, fxOk, fixErr, preview, fxFields, fxFuncs, fxOps, doc, closeAdv } = useFields();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page gap-3.5">
          <header className="page-head"><div><p className="eyebrow">Phòng Tổng hợp › Bảng dữ liệu › Hành chính</p><h1>Danh mục phòng họp</h1></div></header>
          <div className="relative border border-line rounded-[14px] bg-white min-h-192.5 overflow-hidden">
            <div className="flex gap-2 items-center py-2.5 px-3 border-b border-b-line text-[13px] text-[#4b5563]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1746a2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 5h16v14H4zM4 10h16M10 10v9" />
              </svg>
              <b className="text-strong">Lưới · Tất cả phòng</b>
              <span className="muted">· Lọc 3 · Gom nhóm 1 · Ẩn 3 trường</span>
            </div>
            <div role="grid" aria-label="Danh mục phòng họp">
              <div className={ROW} role="row">
                <span className={G.h}>#</span>
                {" "}
                {(cols || []).map((c, i_c) => (
                  <span key={i_c} className={c.cls}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={c.d} />
                    </svg>
                    {c.name}
                  </span>
                ))}
                {" "}
                <span className={G.hadd} title="Thêm trường">+</span>
              </div>
              {(rows || []).map((r, i_r) => (
                <div key={i_r} className={ROW} role="row">
                  <span className={G.n}>{r.n}</span>
                  <span className={G.c1}>{r.name}</span>
                  <span className={G.d}><span className={r.floorCls}>{r.floor}</span></span>
                  <span className={G.num}>{r.seats}</span>
                  <span className={G.d}>
                    {(r.eq || []).map((q, i_q) => (
                      <span key={i_q} className={CHIP.gray}>{q}</span>
                    ))}
                  </span>
                  <span className={G.d}><span className="w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{r.ini}</span>{r.owner}</span>
                  <span className={G.num}>{r.bookings}</span>
                  <span className={G.d} />
                </div>
              ))}
            </div>
            <div className="absolute right-2.5 top-22 w-90 z-[6] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.16)] pt-3 pb-3.5 px-3.5 flex flex-col gap-2.5 text-[13px] before:content-[''] before:absolute before:-top-1.75 before:left-18 before:w-3 before:h-3 before:bg-white before:border-l before:border-t before:border-line-strong before:rotate-45" role="dialog" aria-label="Tạo trường">
              <div className="tabs -mt-1 mb-0 -mx-0.5">
                {(ptabs || []).map((t, i_t) => (
                  <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}</button>
                ))}
              </div>
              {isBasicTab ? (
                <>
                  {" "}
                  <input className="input h-9.5" defaultValue={fieldName} aria-label="Tên trường" readOnly />
                  {" "}
                  <button className={ddCls} type="button" onClick={toggleDd} aria-expanded={ddOpen}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={cur.d} />
                    </svg>
                    <span className="flex-1">{cur.name}</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {isFormula ? (
                    <div className="flex flex-col gap-1.5">
                      <span className="small muted">Công thức</span>
                      {" "}
                      <button className="mono font-mono h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden" type="button" onClick={openAdv} style={css(fxInStyle)}>{fxShort}</button>
                      <div className="pl-row gap-1.5"><span className={fxChipCls}>{fxChip}</span><span className="chip chip-plain">Kết quả: Văn bản</span></div>
                    </div>
                  ) : null}
                  {isLink ? (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <span className="small muted">Chọn bảng để liên kết</span>
                        <span className="justify-between h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden">Lịch đặt phòng <span>▾</span></span>
                      </div>
                      <label className="setting-row py-0.5 px-0">
                        <span><b>Tạo trường liên quan ở bảng kia</b><small>Tên ở bảng Lịch đặt phòng: “Phòng”</small></span>
                        <input className="switch" type="checkbox" checked={true} onChange={noop} />
                      </label>
                      {" "}
                      <label className="setting-row py-0.5 px-0">
                        <span><b>Cho phép nhiều liên kết</b><small>Một phòng có nhiều lượt đặt</small></span>
                        <input className="switch" type="checkbox" checked={true} onChange={noop} />
                      </label>
                      {" "}
                      <label className="setting-row py-0.5 px-0">
                        <span><b>Giới hạn lựa chọn theo kiểu xem</b><small>Chỉ để gọn danh sách chọn, không phải quyền</small></span>
                        <input className="switch" type="checkbox" checked={false} onChange={noop} />
                      </label>
                      <p className="small muted m-0">Có thể liên kết tới bảng đồng bộ chỉ đọc, như bảng Nhân viên.</p>
                    </>
                  ) : null}
                  {isLookup ? (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <span className="small muted">Qua trường liên kết</span>
                        <span className="justify-between h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden">Lịch đặt phòng <span>▾</span></span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <span className="small muted">Chọn trường để tra cứu</span>
                        <span className="justify-between h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden">Người đặt <span>▾</span></span>
                      </div>
                      <p className="small muted m-0">Xem trước · Phòng họp 3A: Nguyễn Văn An, Lê Minh Tâm, +4</p>
                    </>
                  ) : null}
                  {isCount ? (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <span className="small muted">Đếm các dòng liên kết qua trường</span>
                        <span className="justify-between h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden">Lịch đặt phòng <span>▾</span></span>
                      </div>
                      <p className="small muted m-0">Xem trước · Phòng họp 3A: 27 lượt đặt</p>
                    </>
                  ) : null}
                  {isRollup ? (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <span className="small muted">Qua trường liên kết</span>
                        <span className="justify-between h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden">Lịch đặt phòng <span>▾</span></span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <span className="small muted">Chọn trường để tổng hợp</span>
                        <span className="justify-between h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden">Số người dự <span>▾</span></span>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <span className="small muted">Hàm tổng hợp</span>
                        <span className="mono justify-between font-mono h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden">avg (trung bình) <span>▾</span></span>
                      </div>
                    </>
                  ) : null}
                  {isSelect ? (
                    <>
                      {" "}
                      <span className="small muted">Lựa chọn</span>
                      {(options || []).map((o, i_o) => (
                        <div key={i_o} className="grid grid-cols-[14px_18px_minmax(0,1fr)_16px] gap-1.5 items-center">
                          <span className="muted tracking-[-2px]">⋮⋮</span>
                          <span className={o.cls} />
                          <span className="h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden">{o.t}</span>
                          <span className="muted">✕</span>
                        </div>
                      ))}
                      <button className="link text-[13px] min-h-6 self-start" type="button">+ Thêm lựa chọn</button>
                      {" "}
                    </>
                  ) : null}
                  {isBasic ? (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <span className="small muted">Giá trị mặc định</span>
                        <span className="muted h-8 border border-line-strong rounded-lg py-0 px-2.25 flex items-center text-[13px] bg-white gap-1.5 whitespace-nowrap overflow-hidden">Để trống</span>
                      </div>
                      <p className="small muted m-0">{cur.tip}</p>
                    </>
                  ) : null}
                  <div className="border-t border-t-line pt-1 flex flex-col">
                    <label className="setting-row py-1 px-0" title={reqTip}>
                      <span><b>Bắt buộc</b><small>{reqHint}</small></span>
                      <input className="switch" type="checkbox" checked={reqOn} disabled={isCalc} onChange={toggleReq} />
                    </label>
                    {" "}
                    <label className="setting-row py-1 px-0">
                      <span><b>Cho trợ lý đọc trường này</b><small>{aiHint}</small></span>
                      <input className="switch" type="checkbox" checked={true} onChange={noop} />
                    </label>
                  </div>
                  <button className="link text-[13px] min-h-5.5 self-start" type="button">+ Thêm mô tả</button>
                  {" "}
                </>
              ) : null}
              {" "}
              {isAdvTab ? (
                <>
                  {" "}
                  <label className="setting-row py-0.5 px-0">
                    <span><b>Đánh chỉ mục</b><small>Lọc nhanh hơn nhiều, nhưng thêm, sửa, xóa dòng chậm hơn</small></span>
                    <input className="switch" type="checkbox" checked={false} onChange={noop} />
                  </label>
                  {" "}
                  <label className="setting-row py-0.5 px-0">
                    <span><b>Không cho trùng giá trị</b><small>Báo lỗi khi nhập giá trị đã có</small></span>
                    <input className="switch" type="checkbox" checked={false} onChange={noop} />
                  </label>
                  {" "}
                  <label className="setting-row py-0.5 px-0">
                    <span><b>Trường nhạy cảm</b><small>Mặc định ẩn với mọi vai trò trừ người quản lý bảng</small></span>
                    <input className="switch" type="checkbox" checked={false} onChange={noop} />
                  </label>
                  <div className="border-t border-t-line pt-2 flex flex-col gap-1.5">
                    <b className="text-strong">Ai thấy, ai sửa</b>
                    <div className="row-between"><span className="small">Phòng Tổng hợp (Quản lý gói)</span><span className="chip chip-info">Sửa được</span></div>
                    <div className="row-between"><span className="small">Toàn công ty (Sử dụng gói)</span><span className="chip chip-plain">Chỉ xem</span></div>
                  </div>
                </>
              ) : null}
              <div className="flex gap-2 justify-end border-t border-t-line pt-2.5">
                <button className="btn sm" type="button">Hủy</button>
                <button className="btn sm primary" type="button" disabled={createOff} title={createTip}>Tạo trường</button>
              </div>
              {ddOpen ? (
                <div className="absolute left-3.5 right-3.5 top-37.5 z-[8] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.16)] p-2 flex flex-col gap-0.5 max-h-105 overflow-auto" role="listbox" aria-label="Kiểu trường">
                  <label className="search mb-1">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                    </svg>
                    <input className="input sm w-full" placeholder="Tìm kiểu trường" aria-label="Tìm kiểu trường" />
                  </label>
                  {" "}
                  {(types || []).map((t, i_t) => (
                    <button key={i_t} className={t.cls} type="button" onClick={t.pick} role="option" aria-selected={t.on}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={t.d} />
                      </svg>
                      {t.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            {showAdv ? (
              <div className="absolute right-95.5 top-37.5 w-175 z-[7] border border-line-strong rounded-[14px] bg-white [box-shadow:0_16px_40px_rgb(16_24_40_/_.18)] overflow-hidden" role="dialog" aria-label="Trình soạn công thức">
                <div className="font-mono text-[12.5px] leading-[1.7] py-3 px-3.5 whitespace-pre overflow-auto text-fg border-b border-b-line bg-[#fbfbfc]" role="textbox" aria-label="Công thức" aria-multiline="true" aria-invalid={fxErr} onClick={typeErr}>
                  <span className="text-primary font-semibold">{"if"}</span>
                  {"("}
                  <span className="text-primary font-semibold">{"field"}</span>
                  {"("}
                  {fxErr ? (
                    <span className="text-[#0f7b5f] [text-decoration:underline_wavy_#c0362c] [text-underline-offset:3px] bg-[#fde7e7] rounded-[3px]">{"'Bảo tri đến'"}</span>
                  ) : null}
                  {fxOk ? (
                    <span className="text-[#0f7b5f]">{"'Bảo trì đến'"}</span>
                  ) : null}
                  {") "}
                  <span className="text-muted">{">="}</span>
                  {" "}
                  <span className="text-primary font-semibold">{"today"}</span>
                  {"(), "}
                  <span className="text-[#9a5b00]">{"'Bảo trì'"}</span>
                  {",\n   "}
                  <span className="text-primary font-semibold">{"if"}</span>
                  {"("}
                  <span className="text-primary font-semibold">{"count"}</span>
                  {"("}
                  <span className="text-primary font-semibold">{"filter"}</span>
                  {"("}
                  <span className="text-primary font-semibold">{"lookup"}</span>
                  {"("}
                  <span className="text-[#0f7b5f]">{"'Lịch đặt phòng'"}</span>
                  {", "}
                  <span className="text-[#0f7b5f]">{"'Bắt đầu'"}</span>
                  {"),\n         "}
                  <span className="text-primary font-semibold">{"and"}</span>
                  {"("}
                  <span className="text-primary font-semibold">{"lookup"}</span>
                  {"("}
                  <span className="text-[#0f7b5f]">{"'Lịch đặt phòng'"}</span>
                  {", "}
                  <span className="text-[#0f7b5f]">{"'Bắt đầu'"}</span>
                  {") "}
                  <span className="text-muted">{"<"}</span>
                  {" "}
                  <span className="text-primary font-semibold">{"today"}</span>
                  {"() "}
                  <span className="text-muted">{"+"}</span>
                  {" "}
                  <span className="text-primary font-semibold">{"date_interval"}</span>
                  {"("}
                  <span className="text-[#9a5b00]">{"'1 day'"}</span>
                  {"),\n             "}
                  <span className="text-primary font-semibold">{"lookup"}</span>
                  {"("}
                  <span className="text-[#0f7b5f]">{"'Lịch đặt phòng'"}</span>
                  {", "}
                  <span className="text-[#0f7b5f]">{"'Kết thúc'"}</span>
                  {") "}
                  <span className="text-muted">{">"}</span>
                  {" "}
                  <span className="text-primary font-semibold">{"now"}</span>
                  {"()))) "}
                  <span className="text-muted">{">"}</span>
                  {" 0,\n      "}
                  <span className="text-[#9a5b00]">{"'Có lịch'"}</span>
                  {", "}
                  <span className="text-[#9a5b00]">{"'Trống'"}</span>
                  {"))"}
                </div>
                {fxOk ? (
                  <div className="py-1.5 px-3.5 text-[12.5px] text-[#0f6b4e] bg-[#e3f4ec] border-b border-b-line">✓ Công thức hợp lệ · Kết quả: Văn bản · Phụ thuộc: Bảo trì đến, Lịch đặt phòng › Bắt đầu, Kết thúc</div>
                ) : null}
                {fxErr ? (
                  <div className="py-1.25 px-3.5 text-[12.5px] text-[#a12a2a] bg-[#fde7e7] border-b border-b-line flex gap-2.5 items-center" role="alert">
                    <span className="flex-1">✕ Dòng 1, cột 10: bảng này không có trường “Bảo tri đến”.</span>
                    <button className="btn sm" type="button" onClick={fixErr}>Sửa thành “Bảo trì đến”</button>
                  </div>
                ) : null}
                <div className="border-b border-b-line pt-1.5 pb-2 px-3.5 flex flex-col" aria-label="Xem trước kết quả">
                  {fxOk ? (
                    <>
                      <div className={PR + ' min-h-5.5 text-[11.5px] font-semibold text-[#8a909b]'}><span>#</span><span>Tên phòng</span><span>Bảo trì đến</span><span>Tình trạng</span></div>
                      {(preview || []).map((p, i_p) => (
                        <div key={i_p} className={PR + ' min-h-6 text-[12.5px]'}>
                          <span className="muted">{p.n}</span>
                          <span className="overflow-hidden text-ellipsis whitespace-nowrap">{p.name}</span>
                          <span className="muted">{p.until}</span>
                          <span><span className={p.cls}>{p.v}</span></span>
                        </div>
                      ))}
                    </>
                  ) : null}
                  {fxErr ? (
                    <p className="small muted mt-0.5 mb-0 mx-0">Sửa lỗi công thức để xem trước kết quả trên 5 dòng đầu.</p>
                  ) : null}
                </div>
                <div className="grid grid-cols-[250px_minmax(0,1fr)] min-h-75">
                  <div className="border-r border-r-line p-2 max-h-75 overflow-auto flex flex-col gap-px">
                    <label className="search mt-0.5 mb-1 mx-0.5">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                      </svg>
                      <input className="input sm w-full" placeholder="Lọc theo chỗ con trỏ" aria-label="Lọc trường và hàm" />
                    </label>
                    <div className="text-[11.5px] font-semibold text-[#8a909b] pt-2 pb-1 px-2">Trường</div>
                    {(fxFields || []).map((x, i_x) => (
                      <button key={i_x} className={x.cls} type="button" onClick={x.pick}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={x.d} />
                        </svg>
                        {x.label}
                      </button>
                    ))}
                    <div className="text-[11.5px] font-semibold text-[#8a909b] pt-2 pb-1 px-2">Hàm <span className="font-normal">· 118 hàm</span></div>
                    {(fxFuncs || []).map((x, i_x) => (
                      <button key={i_x} className={x.cls} type="button" onClick={x.pick}><b className="text-primary font-semibold">ƒ</b>{x.label}</button>
                    ))}
                    <div className="text-[11.5px] font-semibold text-[#8a909b] pt-2 pb-1 px-2">Toán tử</div>
                    {(fxOps || []).map((x, i_x) => (
                      <button key={i_x} className={x.cls} type="button" onClick={x.pick}><b className="text-muted min-w-4.5">{x.sym}</b>{x.label}</button>
                    ))}
                  </div>
                  <div className="py-3.5 px-4 flex flex-col gap-2 text-[13px]">
                    <div className="flex gap-2 items-center text-[15px] font-semibold text-strong"><span className="chip chip-info text-[11px]">{doc.kind}</span>{doc.head}</div>
                    <p className="m-0">{doc.desc}</p>
                    <div className="text-[12px] font-semibold text-muted mt-1">Cú pháp</div>
                    <pre className="m-0 font-mono text-[12px] bg-bg rounded-lg py-2 px-2.5 whitespace-pre-wrap text-strong">{doc.syntax}</pre>
                    <div className="text-[12px] font-semibold text-muted mt-1">Ví dụ</div>
                    {(doc.examples || []).map((e, i_e) => (
                      <pre key={i_e} className="m-0 font-mono text-[12px] bg-bg rounded-lg py-2 px-2.5 whitespace-pre-wrap text-strong">{e}</pre>
                    ))}
                    <span className="grow" />
                    <div className="row-between border-t border-t-line pt-2">
                      <small className="muted">Tab: tự hoàn thành · Enter: xong</small>
                      <span className="flex gap-1.5"><button className="btn sm primary" type="button" onClick={closeAdv}>Xong</button></span>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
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
