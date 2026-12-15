import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, Tip, HelpTip, SearchInput, Icon, IC } from "../shared/ui.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  loop: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  split: "M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6M18 3v4M6 21v-4",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  edit: "M4 20h4L20 8l-4-4L4 16zM14 6l4 4",
  play: "M7 4v16l13-8z",
  hist: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2",
  grip: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
  minus: "M5 12h14",
  fit: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
};
const ACTIVE = 'auto';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
// Thẻ bước trên sơ đồ: thường, đang chọn, đang kéo.
const CARD_B = 'w-72 flex gap-2.5 items-center py-2 px-2.5 border rounded-lg bg-white [font-family:inherit] text-left cursor-pointer';
const CARD = {
  base: CARD_B + ' border-line-strong hover:border-primary-200',
  on: CARD_B + ' border-primary ring-3 ring-primary-100',
  drag: CARD_B + ' border-dashed border-line-strong opacity-50'
};
// Ô biểu tượng của bước: hành động (base), kích hoạt và điều khiển luồng (flow).
const TILE_B = 'w-7 h-7 rounded-md inline-flex items-center justify-center flex-none';
const TILE = { base: TILE_B + ' bg-primary-50 text-primary', flow: TILE_B + ' bg-sunken text-subtle' };
// Nút + trên cạnh. Khi đang kéo, nút thành ô "Thả vào đây"; ô kề bước đang kéo thì ẩn.
const PLUS_B = 'inline-flex items-center justify-center cursor-pointer p-0 border [font-family:inherit]';
const PLUS = {
  base: PLUS_B + ' w-6 h-6 rounded-full border-line-strong bg-white text-muted hover:border-primary-200 hover:text-primary',
  on: PLUS_B + ' w-6 h-6 rounded-full border-primary bg-primary text-white',
  drop: PLUS_B + ' w-36 h-7 rounded-md border-dashed border-primary-200 bg-primary-50 text-primary text-xs font-medium'
};
const ZOOM_B = 'w-7 h-7 inline-flex items-center justify-center border-0 bg-white text-subtle cursor-pointer hover:bg-hover';
const PILL = 'inline-flex items-center gap-1 py-px px-1.5 rounded-sm bg-primary-50 text-primary text-xs font-medium whitespace-nowrap';
const T = (v) => ({ v, isText: true });
const C = (v) => ({ v, isCode: true });
const P = (parts) => ({ isPills: true, parts: parts.map((p) => typeof p === 'string' ? { t: p, cls: '' } : { t: p[0], cls: PILL }) });
const NODES = {
  trig: { kind: 'Bắt đầu khi', title: 'Theo lịch', label: 'Mỗi sáng ngày làm việc', d: I.clock, tile: 'flow', data: false,
    fields: [{ k: 'Kiểu kích hoạt', ...T('Theo lịch (chỉ thay được, không xóa được)') }, { k: 'Lặp lại', ...T('Hằng ngày lúc 08:00, bỏ thứ Bảy, Chủ Nhật và ngày lễ') }, { k: 'Múi giờ', ...T('Giờ Việt Nam (UTC+7)') }],
    sample: [{ k: 'Thời điểm chạy', v: '04/12/2026 08:00' }] },
  find: { kind: 'Sau đó', title: 'Tìm dòng', label: 'Phiếu quá hạn', d: I.search, tile: 'base', data: true, service: true,
    fields: [{ k: 'Dịch vụ dùng chung', ...P([['Phiếu quá hạn'], ' · Tìm dòng · Kết nối: Nội bộ']) }, { k: 'Dịch vụ đang lọc', tip: 'Bảng và điều kiện nằm trong dịch vụ, bước này không tự giữ.', ...T('Yêu cầu sửa chữa · Tình trạng = Quá hạn · Số ngày quá hạn giảm dần') }, { k: 'Dùng ở', ...T('Luồng này · Trang “Theo dõi sửa chữa” · Tiện ích “Phiếu quá hạn”') }],
    sample: [{ k: 'Số dòng', v: '3' }, { k: 'Dòng 1', v: 'YC-0393 · Sửa cửa kho tầng 1 · Khẩn · quá hạn 3 ngày' }, { k: 'Dòng 2', v: 'YC-0390 · Thay vòi nước phòng họp 2B · Thường · quá hạn 2 ngày' }] },
  loop: { kind: 'Với mỗi mục', title: 'Lặp', label: 'Từng phiếu quá hạn', d: I.loop, tile: 'flow', data: true,
    fields: [{ k: 'Lặp qua', ...P([['Tìm dòng › Các dòng']]) }, { k: 'Chạy song song', ...T('Không · lần lượt từng mục') }],
    sample: [{ k: 'Số lần lặp', v: '3' }] },
  router: { kind: 'Sau đó', title: 'Rẽ nhánh', label: 'Theo mức độ', d: I.split, tile: 'flow', data: true,
    fields: [{ k: 'Nhánh 1: Khẩn', ...C("get('Lặp.mục_hiện_tại.Mức độ') = 'Khẩn'") }, { k: 'Nhánh mặc định', ...T('Khi không nhánh nào khớp') }, { k: 'Thêm nhánh', ...T('+ Thêm nhánh có điều kiện') }],
    sample: [{ k: 'Nhánh Khẩn', v: '1 mục' }, { k: 'Nhánh mặc định', v: '2 mục' }] },
  notify1: { kind: 'Nếu Mức độ là Khẩn', title: 'Gửi thông báo', label: 'Báo trưởng đơn vị', d: I.bell, tile: 'base', data: true,
    fields: [
      { k: 'Người nhận', ...P([['Lặp › Phụ trách › Trưởng đơn vị']]) },
      { k: 'Kênh', ...T('Trong ứng dụng (email ở bước sau)') },
      { k: 'Nội dung', ...P(['Phiếu ', ['Mã'], ' · ', ['Nội dung'], ' quá hạn ', ['Số ngày quá hạn'], ' ngày. Người phụ trách: ', ['Phụ trách › Tên']]) }
    ],
    sample: [{ k: 'Người nhận', v: 'Nguyễn Văn An (Trưởng phòng Tổng hợp)' }, { k: 'Nội dung', v: 'Phiếu YC-0393 · Sửa cửa kho tầng 1 quá hạn 3 ngày. Người phụ trách: Đỗ Văn Long' }] },
  email: { kind: 'Sau đó', title: 'Gửi email', label: 'Email cho trưởng đơn vị', d: I.mail, tile: 'base', data: true,
    fields: [{ k: 'Gửi tới', ...P([['Lặp › Phụ trách › Trưởng đơn vị › Email']]) }, { k: 'Tiêu đề', ...P(['[Quá hạn] ', ['Mã'], ' ', ['Nội dung']]) }, { k: 'Máy chủ thư', ...T('smtp_noi_bo (máy chủ đã khai)') }],
    sample: [{ k: 'Gửi tới', v: 'Nguyễn Văn An (email trong hồ sơ người dùng)' }] },
  notify2: { kind: 'Nếu không nhánh nào khớp', title: 'Gửi thông báo', label: 'Nhắc người phụ trách', d: I.bell, tile: 'base', data: true,
    fields: [{ k: 'Người nhận', ...P([['Lặp › Phụ trách']]) }, { k: 'Nội dung', ...P(['Phiếu ', ['Mã'], ' đã quá hạn ', ['Số ngày quá hạn'], ' ngày']) }],
    sample: [{ k: 'Người nhận', v: 'Đỗ Văn Long' }] },
  update: { kind: 'Sau đó', title: 'Sửa dòng hàng loạt', label: 'Ghi lần nhắc', d: I.edit, tile: 'base', data: true,
    fields: [{ k: 'Bảng', ...T('Yêu cầu sửa chữa (bảng nội bộ)') }, { k: 'Các dòng', ...P([['Tìm dòng › Các dòng › Mã']]) }, { k: 'Đặt giá trị', ...C('Đã nhắc lúc = now()') }],
    sample: [{ k: 'Số dòng đã sửa', v: '3' }] }
};
const MI = 'flex gap-2 items-center w-full h-7 px-2 border-0 rounded-md bg-transparent [font-family:inherit] text-sm text-left';
const ALLOW = (name) => ({ name, why: '', tip: undefined, off: false, cls: MI + ' text-fg cursor-pointer hover:bg-hover' });
const DENY = (name, why, tip) => ({ name, why, tip, off: true, cls: MI + ' text-muted cursor-not-allowed' });
const MENU = [
  { label: 'Dữ liệu nội bộ', items: [ALLOW('Tìm dòng'), ALLOW('Đọc một dòng'), ALLOW('Tổng hợp dòng'), ALLOW('Tạo, sửa, xóa dòng (một hoặc hàng loạt)'), DENY('Gửi hồ sơ, phê duyệt', 'Chỉ người dùng', 'Luồng tự động không thể gửi hay duyệt hồ sơ')] },
  { label: 'Thông báo', items: [ALLOW('Gửi thông báo'), ALLOW('Gửi email'), ALLOW('Gửi tin Teams, Zalo, eOffice')] },
  { label: 'Kết nối', items: [ALLOW('Gọi HTTP tới máy chủ đã khai'), ALLOW('Chạy đồng bộ nguồn dữ liệu'), ALLOW('Chạy luồng khác'), DENY('Ghi vào nguồn ngoài', 'Nguồn chỉ đọc', 'Nguồn ngoài chỉ đọc, luồng không ghi được'), DENY('Chạy mã tùy ý', 'Không hỗ trợ', 'Luồng không chạy mã tùy ý')] },
  { label: 'Điều khiển', items: [ALLOW('Rẽ nhánh'), ALLOW('Lặp'), ALLOW('Đi tới bước'), ALLOW('Chờ')] },
  { label: 'Mẫu dựng sẵn', items: [ALLOW('Vòng lặp lặp N lần'), ALLOW('Lặp khi còn dòng cần xử lý')] }
];
const WHERE = { e1: 'sau “Theo lịch”', e2: 'sau “Tìm dòng”', e3: 'đầu vòng lặp', e4: 'sau “Gửi thông báo”', e5: 'sau vòng lặp', e6: 'ở cuối luồng' };
const STATES = [
  ['draft', 'Nháp', 'Không chạy theo lịch, chỉ chạy thử', 'Nháp'],
  ['live', 'Đang chạy', 'Chạy bản đã xuất bản theo kích hoạt', 'Đang chạy'],
  ['paused', 'Tạm dừng', 'Giữ cấu hình, không nhận kích hoạt mới', 'Tạm dừng'],
  ['off', 'Bị hệ thống tắt', 'Hệ thống tự đặt khi lỗi liên tiếp hoặc người xuất bản mất quyền', 'Chọn Đang chạy để bật lại']
];
const ST_CHIP = { draft: 'chip chip-plain', live: 'chip chip-ok', paused: 'chip chip-warn', off: 'chip chip-err' };
const ADJ = { find: ['e1', 'e2'], loop: ['e2', 'e3'], router: ['e3'], notify1: ['e4'], email: ['e4'], notify2: [], update: ['e5', 'e6'] };
const RS = { 'Hoàn thành': 'chip chip-ok', 'Lỗi': 'chip chip-err', 'Thử lại': 'chip chip-warn', 'Bỏ qua': 'chip chip-plain' };
const RUNS = [
  { id: 'r1', at: '04/12 08:00', st: 'Hoàn thành', note: '3 mục · 2,1 giây', steps: [['Theo lịch', 'Hoàn thành'], ['Tìm dòng · 3 dòng', 'Hoàn thành'], ['Lặp · 3 lần', 'Hoàn thành'], ['Rẽ nhánh · Khẩn 1, mặc định 2', 'Hoàn thành'], ['Gửi email', 'Thử lại'], ['Sửa dòng hàng loạt · 3 dòng', 'Hoàn thành']] },
  { id: 'r2', at: '03/12 08:00', st: 'Lỗi', note: 'Máy chủ thư không phản hồi sau 3 lần thử', steps: [['Theo lịch', 'Hoàn thành'], ['Tìm dòng · 2 dòng', 'Hoàn thành'], ['Lặp · 2 lần', 'Hoàn thành'], ['Rẽ nhánh · Khẩn 1, mặc định 1', 'Hoàn thành'], ['Gửi email', 'Lỗi'], ['Sửa dòng hàng loạt', 'Bỏ qua']] },
  { id: 'r3', at: '02/12 08:00', st: 'Hoàn thành', note: '1 mục · 0,9 giây', steps: [['Theo lịch', 'Hoàn thành'], ['Tìm dòng · 1 dòng', 'Hoàn thành'], ['Lặp · 1 lần', 'Hoàn thành'], ['Rẽ nhánh · Khẩn 1', 'Hoàn thành'], ['Gửi email', 'Hoàn thành'], ['Sửa dòng hàng loạt · 1 dòng', 'Hoàn thành']] },
  { id: 'r4', at: '01/12 08:00', st: 'Hoàn thành', note: 'Không có phiếu quá hạn', steps: [['Theo lịch', 'Hoàn thành'], ['Tìm dòng · 0 dòng', 'Hoàn thành'], ['Lặp · 0 lần', 'Bỏ qua'], ['Sửa dòng hàng loạt', 'Bỏ qua']] }
];

function useAutomations() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const sel = s.sel || 'notify1';
  const tab = s.tab || 'cfg';
  const panel = s.panel || 'node';
  const menuAt = s.menuAt === undefined ? 'e2' : s.menuAt;
  const wstate = s.wstate || 'live';
  const runId = s.run || 'r1';
  const drag = s.drag || null;
  const nd = {};
  Object.keys(NODES).forEach((k) => {
    nd[k] = { cls: CARD[k === drag ? 'drag' : k === sel && panel === 'node' ? 'on' : 'base'], pick: () => setState({ sel: k, panel: 'node' }), grab: () => setState({ drag: drag === k ? null : k, menuAt: null }) };
  });
  const edge = {};
  Object.keys(WHERE).forEach((k) => {
    edge[k] = drag
      ? { cls: PLUS.drop + ((ADJ[drag] || []).includes(k) ? ' invisible' : ''), open: () => setState({ drag: null }) }
      : { cls: k === menuAt ? PLUS.on : PLUS.base, open: () => setState({ menuAt: k }) };
  });
  const n = NODES[sel];
  const ST = { label: STATES.find((x) => x[0] === wstate)[1], chip: ST_CHIP[wstate] };
  const run = RUNS.find((r) => r.id === runId);
  return {
    nav: NAV,
    states: STATES.map(([id, label, hint, tip]) => ({ label, hint, tip, on: id === wstate, chip: ST_CHIP[id], pick: () => setState({ wstate: id, stOpen: false }) })),
    stOpen: !!s.stOpen,
    toggleSt: () => setState({ stOpen: !s.stOpen, menuAt: null }),
    stLabel: ST.label, stChip: ST.chip,
    nd, edge,
    isOff: wstate === 'off',
    // Khi đang kéo, nút cạnh ẩn dấu + và hiện chữ “Thả vào đây”.
    edgeIc: drag ? 'hidden' : undefined, edgeDz: drag ? 'inline' : 'hidden',
    isDrag: !!drag, notDrag: !drag,
    dragName: drag ? NODES[drag].title : '',
    menuOpen: !!menuAt && !drag,
    menuWhere: WHERE[menuAt] || '',
    closeMenu: () => setState({ menuAt: null }),
    menu: MENU,
    isNode: panel === 'node',
    isHistory: panel === 'history',
    showNode: () => setState({ panel: 'node' }),
    showHistory: () => setState({ panel: 'history' }),
    sel: { ...n, hasData: n.data, isService: !!n.service, fields: n.fields },
    tabs: [['cfg', 'Cấu hình'], ['err', 'Xử lý lỗi'], ['test', 'Chạy thử bước']].map(([id, label]) => ({ label, on: id === tab, pick: () => setState({ tab: id }) })),
    tabCfg: tab === 'cfg', tabErr: tab === 'err', tabTest: tab === 'test',
    runs: RUNS.map((r) => ({ ...r, chip: RS[r.st], on: r.id === runId, pick: () => setState({ run: r.id }) })),
    run: { at: run.at, steps: run.steps.map(([nn, st]) => ({ n: nn, st, chip: RS[st] })) }
  };
}

const HELP = (
  <>
    <h3>Trạng thái luồng</h3>
    <dl>
      <dt>Nháp</dt><dd>Không chạy theo lịch, chỉ chạy thử.</dd>
      <dt>Đang chạy</dt><dd>Chạy bản đã xuất bản theo kích hoạt.</dd>
      <dt>Tạm dừng</dt><dd>Giữ cấu hình, không nhận kích hoạt mới.</dd>
      <dt>Bị hệ thống tắt</dt><dd>Hệ thống tự đặt khi 5 lần chạy liên tiếp lỗi hoặc người xuất bản mất quyền. Chọn Đang chạy để bật lại.</dd>
    </dl>
    <h3>Xuất bản</h3>
    <p>Bản đang sửa không ảnh hưởng bản đang chạy cho tới khi bấm Xuất bản. Luồng chạy với quyền của người xuất bản, được kiểm lại mỗi lần chạy.</p>
    <h3>Giới hạn an toàn</h3>
    <ul>
      <li>Tối đa 20 bước, 60 lần chạy mỗi giờ, 5 phút mỗi lần chạy.</li>
      <li>Gọi HTTP chỉ tới máy chủ đã khai; chỉ ghi vào bảng nội bộ.</li>
      <li>Kích hoạt dây chuyền tối đa 3 tầng.</li>
      <li>Luồng không gửi hay duyệt hồ sơ thay người.</li>
    </ul>
    <p>Các giới hạn được kiểm lúc lưu và lúc chạy.</p>
    <h3>Sửa sơ đồ</h3>
    <p>Bấm dấu cộng trên một cạnh để thêm bước. Kéo tay nắm của bước và thả vào ô trên cạnh khác để đổi vị trí; Esc để hủy.</p>
  </>
);
const ChevD = ({ size = 14 }) => <Icon d={IC.chevD} size={size} stroke={2} />;
const Grip = ({ onGrab }) => <span className="text-faint inline-flex flex-none cursor-grab -ml-1" title="Kéo để đổi vị trí" onClick={onGrab}><Icon d={I.grip} size={12} stroke={3.4} /></span>;
// Thẻ bước, nhãn phía trên và cạnh có nút thêm bước.
function Step({ label, labelCls = "text-muted", n, node, title, sub, tried, grab = true }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className={`text-xs font-medium ${labelCls}`}>{label}</span>
      <button className={n.cls} type="button" onClick={n.pick}>
        {grab ? <Grip onGrab={n.grab} /> : null}
        <span className={TILE[node.tile]}><Icon d={node.d} size={15} /></span>
        <span className="flex-1 min-w-0"><span className="block font-semibold text-sm text-strong">{title}</span><span className="block text-xs text-muted">{sub}</span></span>
        {tried ? <span className="chip chip-ok">Đã thử</span> : null}
      </button>
    </div>
  );
}
function Edge({ e, label, icCls, dzCls, tail = true }) {
  return (
    <div className="flex flex-col items-center">
      <span className="w-px h-3.5 bg-line-strong" />
      <button className={e.cls} type="button" onClick={e.open} aria-label={label}>
        <Icon d={IC.plus} size={12} stroke={2.6} className={icCls} />
        <span className={dzCls}>Thả vào đây</span>
      </button>
      {tail ? <span className="w-px h-3.5 bg-line-strong" /> : null}
    </div>
  );
}
const BOX = 'border border-line-strong rounded-md py-1.5 px-2.5 text-sm leading-[1.9] bg-white';
const CODE = 'font-mono text-xs leading-[1.6] border border-line-strong rounded-md py-2 px-2.5 bg-white';
const H = 'm-0 text-sm font-semibold text-strong';

export default function Automations() {
  const { nav, stOpen, toggleSt, stChip, stLabel, states, showNode, showHistory, isHistory, isOff, edgeIc, edgeDz, notDrag, isDrag, dragName, nd, edge, menuOpen, menuWhere, closeMenu, menu, isNode, sel, tabs, tabCfg, tabErr, tabTest, runs, run } = useAutomations();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Phòng Tổng hợp", "Tự động hóa"]}
            title="Nhắc phiếu quá hạn"
            status={<>
              <Tip content="Chọn luồng khác · 4 luồng" side="below">
                <button className="icon-btn -ml-1" type="button" aria-haspopup="listbox" aria-label="Chọn luồng khác"><ChevD size={16} /></button>
              </Tip>
              <div className="relative">
                <button className="inline-flex items-center gap-1 h-7 pl-1 pr-1.5 border border-line rounded-md bg-white [font-family:inherit] cursor-pointer hover:border-line-strong" type="button" aria-haspopup="listbox" aria-expanded={stOpen} aria-label={`Trạng thái luồng: ${stLabel}`} onClick={toggleSt}>
                  <span className={`${stChip} dot`}>{stLabel}</span>
                  <ChevD size={12} />
                </button>
                {stOpen ? (
                  <div className="absolute left-0 top-[calc(100%+4px)] z-40 w-80 p-1 border border-line rounded-lg bg-white shadow-pop flex flex-col gap-px" role="listbox" aria-label="Trạng thái luồng">
                    {(states || []).map((st) => (
                      <button key={st.label} className={`flex items-start gap-2 w-full px-2 py-1.5 border-0 rounded-md [font-family:inherit] text-left cursor-pointer ${st.on ? "bg-primary-50" : "bg-transparent hover:bg-hover"}`} type="button" role="option" aria-selected={st.on} title={st.tip} onClick={st.pick}>
                        <span className="flex-1 min-w-0"><span className={st.chip}>{st.label}</span><span className="block text-xs text-muted mt-0.5">{st.hint}</span></span>
                        {st.on ? <Icon d={IC.check} size={14} className="text-primary flex-none mt-1" /> : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <Badge tone="warn">Có thay đổi chưa xuất bản</Badge>
            </>}
            meta={<span>Đã xuất bản <b>03/12 16:40</b></span>}
            helpTitle="Hướng dẫn: Tự động hóa"
            help={HELP}
            actions={<>
              <button className="btn" type="button"><Icon d={I.play} />Chạy thử</button>
              <button className="btn primary" type="button">Xuất bản</button>
            </>}
          />
          {isOff ? (
            <div className="banner err" role="alert">
              <Icon d={IC.alert} />
              <span>Hệ thống đã tắt luồng này vì 5 lần chạy liên tiếp đều lỗi ở bước “Gửi email”. Sửa bước lỗi, chạy thử, rồi chọn <b>Đang chạy</b> để bật lại.</span>
            </div>
          ) : null}
          <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
            <div className="relative border border-line rounded-lg bg-subtle-bg pt-4 pb-14 px-5 flex flex-col items-center overflow-hidden" role="region" aria-label="Sơ đồ luồng">
              <div className="absolute left-3 top-3 flex gap-1.5 z-[1]">
                {notDrag ? (
                  <Tip content="Kiểm tra lúc lưu và lúc chạy" side="below" align="start">
                    <span className="chip chip-plain" tabIndex={0}>Giới hạn an toàn: 20 bước · 60 lần/giờ · 5 phút/lần</span>
                  </Tip>
                ) : null}
                {isDrag ? (
                  <span className="chip chip-info">Thả “{dragName}” vào một ô trên cạnh để đổi vị trí · Esc để hủy</span>
                ) : null}
              </div>
              <div className="h-8" />
              <Step label="Bắt đầu khi" n={nd.trig} node={NODES.trig} title="Theo lịch" sub="08:00 · thứ Hai đến thứ Sáu" tried grab={false} />
              <Edge e={edge.e1} label="Thêm bước sau Theo lịch" icCls={edgeIc} dzCls={edgeDz} />
              <Step label="Sau đó" n={nd.find} node={NODES.find} title="Tìm dòng · Phiếu quá hạn" sub="Dịch vụ dùng chung" />
              <Edge e={edge.e2} label="Thêm bước sau Tìm dòng" icCls={edgeIc} dzCls={edgeDz} />
              <div className="border border-dashed border-primary-200 rounded-lg bg-primary-50/40 pt-3 pb-4 px-4 flex flex-col items-center" role="group" aria-label="Vòng lặp">
                <Step label="Với mỗi mục" n={nd.loop} node={NODES.loop} title="Lặp qua các dòng tìm được" sub="3 mục ở lần chạy thử" />
                <Edge e={edge.e3} label="Thêm bước trong vòng lặp" icCls={edgeIc} dzCls={edgeDz} />
                <Step label="Sau đó" n={nd.router} node={NODES.router} title="Rẽ theo 1 trong 2 nhánh" sub="Theo Mức độ của phiếu" />
                <span className="h-4 w-px bg-line-strong" />
                <div className="relative flex gap-6 items-start">
                  <span className="absolute top-0 left-[25%] right-[25%] h-px bg-line-strong" />
                  <div className="flex flex-col items-center">
                    <span className="h-4 w-px bg-line-strong" />
                    <Step label="Nếu Mức độ là Khẩn" labelCls="text-primary" n={nd.notify1} node={NODES.notify1} title="Gửi thông báo" sub="Trưởng đơn vị của người phụ trách" tried />
                    <Edge e={edge.e4} label="Thêm bước sau Gửi thông báo" icCls={edgeIc} dzCls={edgeDz} />
                    <Step label="Sau đó" n={nd.email} node={NODES.email} title="Gửi email" sub="Trưởng đơn vị, kèm đường dẫn phiếu" />
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="h-4 w-px bg-line-strong" />
                    <Step label="Nếu không nhánh nào khớp" n={nd.notify2} node={NODES.notify2} title="Gửi thông báo" sub="Người phụ trách phiếu" />
                  </div>
                </div>
              </div>
              <Edge e={edge.e5} label="Thêm bước sau vòng lặp" icCls={edgeIc} dzCls={edgeDz} />
              <Step label="Sau đó" n={nd.update} node={NODES.update} title="Sửa dòng hàng loạt" sub="Đã nhắc lúc = thời điểm chạy" />
              <Edge e={edge.e6} label="Thêm bước cuối" icCls={edgeIc} dzCls={edgeDz} tail={false} />
              <div className="absolute left-3 bottom-3 flex flex-col border border-line rounded-md bg-white overflow-hidden" role="group" aria-label="Thu phóng">
                <button className={ZOOM_B + " border-b border-line"} type="button" aria-label="Phóng to"><Icon d={IC.plus} size={14} /></button>
                <button className={ZOOM_B + " border-b border-line"} type="button" aria-label="Thu nhỏ"><Icon d={I.minus} size={14} /></button>
                <button className={ZOOM_B} type="button" aria-label="Vừa khung"><Icon d={I.fit} size={14} /></button>
              </div>
              {menuOpen ? (
                <div className="absolute right-4 top-36 w-76 border border-line rounded-lg bg-white shadow-pop p-2 flex flex-col gap-px z-[2]" role="dialog" aria-label="Thêm bước">
                  <div className="flex items-center gap-2 pl-1 pb-1.5">
                    <b className="flex-1 text-sm font-semibold text-strong">Thêm bước {menuWhere}</b>
                    <button className="icon-btn" type="button" aria-label="Đóng" onClick={closeMenu}><Icon d={IC.x} size={14} /></button>
                  </div>
                  <SearchInput placeholder="Tìm hành động…" label="Tìm hành động" className="w-full mb-1" />
                  {(menu || []).map((mg) => (
                    <Fragment key={mg.label}>
                      <div className="nav-label pt-2 pb-0.5 px-2">{mg.label}</div>
                      {(mg.items || []).map((m) => (
                        <button key={m.name} className={m.cls} type="button" aria-disabled={m.off || undefined} title={m.tip}>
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
                <button className={isNode ? "on" : ""} type="button" role="tab" aria-selected={isNode} onClick={showNode}>Bước đang chọn</button>
                <button className={isHistory ? "on" : ""} type="button" role="tab" aria-selected={isHistory} onClick={showHistory}><Icon d={I.hist} size={14} />Lịch sử chạy</button>
              </div>
              {isNode ? (
                <>
                  <div className="flex gap-2.5 items-center">
                    <span className={TILE[sel.tile]}><Icon d={sel.d} size={15} /></span>
                    <div className="flex-1 min-w-0"><span className="block text-xs text-muted">{sel.kind}</span><h2 className={H}>{sel.title}</h2></div>
                  </div>
                  <label className="af m-0">
                    <span className="af-label">Nhãn</span>
                    <input key={sel.label} className="input" defaultValue={sel.label} readOnly />
                  </label>
                  <div className="tabs" role="tablist" aria-label="Cài đặt bước">
                    {(tabs || []).map((t) => (
                      <button key={t.label} className={t.on ? "on" : ""} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                    ))}
                  </div>
                  {tabCfg ? (
                    <>
                      {(sel.fields || []).map((f) => (
                        <div key={f.k} className="af m-0">
                          <span className="af-label inline-flex items-center gap-1">{f.k}{f.tip ? <HelpTip>{f.tip}</HelpTip> : null}</span>
                          {f.isText ? <div className={BOX}>{f.v}</div> : null}
                          {f.isCode ? <div className={CODE}>{f.v}</div> : null}
                          {f.isPills ? (
                            <div className={BOX}>
                              {(f.parts || []).map((p, i_p) => (
                                <span key={i_p} className={p.cls}>{p.t}</span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ))}
                      {sel.isService ? (
                        <div className="flex gap-1 -ml-2.5">
                          <Tip content="Sửa dịch vụ thì có hiệu lực ngay ở mọi nơi đang dùng." align="start">
                            <button className="btn ghost sm" type="button">Mở dịch vụ</button>
                          </Tip>
                          <button className="btn ghost sm" type="button">Đổi dịch vụ khác</button>
                        </div>
                      ) : null}
                      {sel.hasData ? (
                        <div className="border-t border-line pt-3 flex flex-col gap-1">
                          <h3 className={H + " inline-flex items-center gap-1"}>Dữ liệu từ các bước trước<HelpTip>Bấm một ô để chèn vào trường đang sửa. Giá trị mẫu lấy từ lần chạy thử gần nhất.</HelpTip></h3>
                          <div className="text-xs flex flex-col gap-1">
                            <div className="flex items-center gap-1.5 h-6"><Icon d={IC.chevR} size={12} className="text-faint" /><b className="font-semibold text-fg">Theo lịch</b><span className="text-muted">thời điểm chạy</span></div>
                            <div className="flex items-center gap-1.5 h-6"><Icon d={IC.chevD} size={12} className="text-faint" /><b className="font-semibold text-fg">Tìm dòng · Phiếu quá hạn</b><span className="text-muted">3 dòng</span></div>
                            <div className="flex items-center gap-1.5 h-6"><Icon d={IC.chevD} size={12} className="text-faint" /><b className="font-semibold text-fg">Lặp</b><span className="text-muted">› Mục hiện tại</span></div>
                            <div className="pl-4.5 flex flex-wrap gap-1">
                              {['Mã', 'Nội dung', 'Mức độ', 'Số ngày quá hạn', 'Đã nhắc lúc'].map((p) => <button key={p} className={PILL + " border-0 cursor-pointer hover:bg-primary-100 [font-family:inherit]"} type="button">{p}</button>)}
                            </div>
                            <div className="pl-4.5 flex items-center gap-1.5 h-6"><Icon d={IC.chevD} size={12} className="text-faint" /><span className="text-fg">Phụ trách</span></div>
                            <div className="pl-9 flex flex-wrap gap-1">
                              {['Tên', 'Email', 'Trưởng đơn vị'].map((p) => <button key={p} className={PILL + " border-0 cursor-pointer hover:bg-primary-100 [font-family:inherit]"} type="button">{p}</button>)}
                            </div>
                          </div>
                        </div>
                      ) : null}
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
                      <div className="af m-0">
                        <span className="af-label inline-flex items-center gap-1">Coi là lỗi khi<span className="font-normal text-muted">(tùy chọn)</span><HelpTip>Viết bằng cú pháp công thức.</HelpTip></span>
                        <div className={CODE}>get('current_node.status_code') = 429</div>
                      </div>
                      <p className="text-xs text-muted m-0">Nếu 5 lần chạy liên tiếp đều lỗi, hệ thống sẽ tắt luồng và báo người xuất bản.</p>
                    </>
                  ) : null}
                  {tabTest ? (
                    <>
                      <div className="flex flex-col gap-1.5 items-start">
                        <Tip content="Dùng dữ liệu từ lần thử của các bước trước. Kết quả thành dữ liệu mẫu cho các bước sau." align="start">
                          <button className="btn" type="button"><Icon d={I.play} />Chạy thử bước này</button>
                        </Tip>
                        <p className="text-xs text-muted m-0">Chạy thử không gửi thật: thông báo và email chỉ ghi vào nhật ký thử.</p>
                      </div>
                      <div className="border-t border-line pt-3">
                        <div className="flex items-center justify-between gap-2"><b className="text-sm font-semibold text-strong tabular-nums">Lần thử 04/12 10:20</b><Badge tone="ok">Thành công</Badge></div>
                        <dl className="kv plain mt-1 mb-0 mx-0">
                          {(sel.sample || []).map((x) => (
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
                  <div className="flex items-center justify-between gap-2"><h2 className={H}>30 lần chạy gần nhất</h2><span className="text-xs text-muted tabular-nums">27 lần thành công / 30</span></div>
                  <ul className="m-0 p-0 list-none flex flex-col gap-px -mx-2">
                    {(runs || []).map((r) => (
                      <li key={r.id}>
                        <button className={`flex items-start gap-3 w-full px-2 py-1.5 border-0 rounded-md [font-family:inherit] text-left cursor-pointer ${r.on ? "bg-primary-50" : "bg-transparent hover:bg-hover"}`} type="button" onClick={r.pick} aria-pressed={r.on}>
                          <span className="flex-1 min-w-0"><span className="block text-sm font-medium text-strong tabular-nums">{r.at}</span><span className="block text-xs text-muted">{r.note}</span></span>
                          <span className={r.chip}>{r.st}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-line pt-3">
                    <h3 className={H + " mb-1"}>Từng bước của lần {run.at}</h3>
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
