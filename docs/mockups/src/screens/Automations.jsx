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
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  loop: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  split: "M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6M18 3v4M6 21v-4",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  edit: "M4 20h4L20 8l-4-4L4 16zM14 6l4 4"
};
const ACTIVE = 'auto';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
// Thẻ bước trên sơ đồ: thường, đang chọn, đang kéo.
const CARD_B = 'w-71.5 flex gap-2.5 items-center rounded-xl bg-white [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left cursor-pointer';
const CARD = {
  base: CARD_B + ' py-2.5 px-3 border-[1.5px] border-line-strong [box-shadow:0_1px_2px_rgb(16_24_40_/_.05)] hover:border-[#b9c6e4]',
  on: CARD_B + ' py-[9.5px] px-[11.5px] border-2 border-primary [box-shadow:0_0_0_4px_rgb(23_70_162_/_.08)]',
  drag: CARD_B + ' py-2.5 px-3 border-[1.5px] border-dashed border-line-strong hover:border-[#b9c6e4] opacity-50'
};
// Ô biểu tượng của bước: mặc định xanh, trig là kích hoạt, flow là điều khiển luồng.
const IC_B = 'w-8 h-8 rounded-[9px] inline-flex items-center justify-center flex-none';
const IC = { base: IC_B + ' bg-[#e8edf8] text-primary', trig: IC_B + ' bg-[#fdf1dc] text-[#8a5300]', flow: IC_B + ' bg-[#eef0f3] text-[#4b5563]' };
// Nút + trên cạnh. Khi đang kéo, nút thành ô "Thả vào đây"; ô kề bước đang kéo thì ẩn.
const PLUS_B = 'inline-flex items-center justify-center cursor-pointer p-0 border-[1.5px]';
const PLUS = {
  base: PLUS_B + ' w-6 h-6 rounded-full border-[#c9d0dc] bg-white text-muted',
  on: PLUS_B + ' w-6 h-6 rounded-full border-primary bg-primary text-white',
  drop: PLUS_B + ' w-37.5 h-7 rounded-[9px] border-dashed border-[#8fa6d6] bg-[rgb(23_70_162_/_.05)] text-primary text-[11.5px] font-medium'
};
const ZOOM_B = 'w-8 h-7.5 border-0 bg-white text-[#4b5563] [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] cursor-pointer';
const PILL = 'inline-flex items-center gap-1 py-px px-2 rounded-full bg-[#e8edf8] text-primary text-[12px] font-medium whitespace-nowrap';
const T = (v) => ({ v, isText: true });
const C = (v) => ({ v, isCode: true });
const P = (parts) => ({ isPills: true, parts: parts.map((p) => typeof p === 'string' ? { t: p, cls: '' } : { t: p[0], cls: PILL }) });
const NODES = {
  trig: { kind: 'Bắt đầu khi', title: 'Theo lịch', label: 'Mỗi sáng ngày làm việc', d: I.clock, data: false,
    fields: [{ k: 'Kiểu kích hoạt', ...T('Theo lịch (chỉ thay được, không xóa được)') }, { k: 'Lặp lại', ...T('Hằng ngày lúc 08:00, bỏ thứ Bảy, Chủ Nhật và ngày lễ') }, { k: 'Múi giờ', ...T('Giờ Việt Nam (UTC+7)') }],
    sample: [{ k: 'Thời điểm chạy', v: '04/12/2026 08:00' }] },
  find: { kind: 'Sau đó', title: 'Tìm dòng', label: 'Phiếu quá hạn', d: I.search, data: true, service: true,
    fields: [{ k: 'Dịch vụ dùng chung', ...P([['Phiếu quá hạn'], ' · Tìm dòng · Kết nối: Nội bộ']) }, { k: 'Dịch vụ đang lọc', ...T('Yêu cầu sửa chữa · Tình trạng = Quá hạn · Số ngày quá hạn giảm dần') }, { k: 'Dùng ở', ...T('Luồng này · Trang “Theo dõi sửa chữa” · Tiện ích “Phiếu quá hạn”') }],
    sample: [{ k: 'Số dòng', v: '3' }, { k: 'Dòng 1', v: 'YC-0393 · Sửa cửa kho tầng 1 · Khẩn · quá hạn 3 ngày' }, { k: 'Dòng 2', v: 'YC-0390 · Thay vòi nước phòng họp 2B · Thường · quá hạn 2 ngày' }] },
  loop: { kind: 'Với mỗi mục', title: 'Lặp', label: 'Từng phiếu quá hạn', d: I.loop, data: true,
    fields: [{ k: 'Lặp qua', ...P([['Tìm dòng › Các dòng']]) }, { k: 'Chạy song song', ...T('Không · lần lượt từng mục') }],
    sample: [{ k: 'Số lần lặp', v: '3' }] },
  router: { kind: 'Sau đó', title: 'Rẽ nhánh', label: 'Theo mức độ', d: I.split, data: true,
    fields: [{ k: 'Nhánh 1: Khẩn', ...C("get('Lặp.mục_hiện_tại.Mức độ') = 'Khẩn'") }, { k: 'Nhánh mặc định', ...T('Khi không nhánh nào khớp') }, { k: 'Thêm nhánh', ...T('+ Thêm nhánh có điều kiện') }],
    sample: [{ k: 'Nhánh Khẩn', v: '1 mục' }, { k: 'Nhánh mặc định', v: '2 mục' }] },
  notify1: { kind: 'Nếu Mức độ là Khẩn', title: 'Gửi thông báo', label: 'Báo trưởng đơn vị', d: I.bell, data: true,
    fields: [
      { k: 'Người nhận', ...P([['Lặp › Phụ trách › Trưởng đơn vị']]) },
      { k: 'Kênh', ...T('Trong ứng dụng (email ở bước sau)') },
      { k: 'Nội dung', ...P(['Phiếu ', ['Mã'], ' · ', ['Nội dung'], ' quá hạn ', ['Số ngày quá hạn'], ' ngày. Người phụ trách: ', ['Phụ trách › Tên']]) }
    ],
    sample: [{ k: 'Người nhận', v: 'Nguyễn Văn An (Trưởng phòng Tổng hợp)' }, { k: 'Nội dung', v: 'Phiếu YC-0393 · Sửa cửa kho tầng 1 quá hạn 3 ngày. Người phụ trách: Đỗ Văn Long' }] },
  email: { kind: 'Sau đó', title: 'Gửi email', label: 'Email cho trưởng đơn vị', d: I.mail, data: true,
    fields: [{ k: 'Gửi tới', ...P([['Lặp › Phụ trách › Trưởng đơn vị › Email']]) }, { k: 'Tiêu đề', ...P(['[Quá hạn] ', ['Mã'], ' ', ['Nội dung']]) }, { k: 'Máy chủ thư', ...T('smtp_noi_bo (máy chủ đã khai)') }],
    sample: [{ k: 'Gửi tới', v: 'Nguyễn Văn An (email trong hồ sơ người dùng)' }] },
  notify2: { kind: 'Nếu không nhánh nào khớp', title: 'Gửi thông báo', label: 'Nhắc người phụ trách', d: I.bell, data: true,
    fields: [{ k: 'Người nhận', ...P([['Lặp › Phụ trách']]) }, { k: 'Nội dung', ...P(['Phiếu ', ['Mã'], ' đã quá hạn ', ['Số ngày quá hạn'], ' ngày']) }],
    sample: [{ k: 'Người nhận', v: 'Đỗ Văn Long' }] },
  update: { kind: 'Sau đó', title: 'Sửa dòng hàng loạt', label: 'Ghi lần nhắc', d: I.edit, data: true,
    fields: [{ k: 'Bảng', ...T('Yêu cầu sửa chữa (bảng nội bộ)') }, { k: 'Các dòng', ...P([['Tìm dòng › Các dòng › Mã']]) }, { k: 'Đặt giá trị', ...C('Đã nhắc lúc = now()') }],
    sample: [{ k: 'Số dòng đã sửa', v: '3' }] }
};
const MI = 'flex gap-2 items-center py-1.5 px-2 rounded-lg text-[13px] hover:bg-bg';
const ALLOW = (name) => ({ name, why: '', tip: name, cls: MI });
const DENY = (name, why, tip) => ({ name, why, tip, cls: MI + ' text-[#9aa1ad]' });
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
    states: STATES.map(([id, label, hint, tip]) => ({ label, hint, tip, on: id === wstate, mark: id === wstate ? '✓' : '', cls: 'sel-opt' + (id === wstate ? ' on hl' : ''), pick: () => setState({ wstate: id, stOpen: false }) })),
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
    histBtnCls: 'btn' + (panel === 'history' ? ' primary' : ''),
    toggleHistory: () => setState({ panel: panel === 'history' ? 'node' : 'history' }),
    sel: { ...n, hasData: n.data, isService: !!n.service, fields: n.fields },
    tabs: [['cfg', 'Cấu hình'], ['err', 'Xử lý lỗi'], ['test', 'Chạy thử bước']].map(([id, label]) => ({ label, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id }) })),
    tabCfg: tab === 'cfg', tabErr: tab === 'err', tabTest: tab === 'test',
    runs: RUNS.map((r) => ({ ...r, chip: RS[r.st], cls: r.id === runId ? 'on' : '', pick: () => setState({ run: r.id }) })),
    run: { at: run.at, steps: run.steps.map(([nn, st]) => ({ n: nn, st, chip: RS[st] })) }
  };
}

export default function Automations() {
  const { nav, stOpen, toggleSt, stChip, stLabel, states, toggleHistory, isHistory, histBtnCls, isOff, edgeIc, edgeDz, notDrag, isDrag, dragName, nd, edge, menuOpen, menuWhere, closeMenu, menu, isNode, sel, tabs, tabCfg, tabErr, tabTest, runs, run } = useAutomations();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <header className="page-head">
            <div>
              <p className="eyebrow">Phòng Tổng hợp › Tự động hóa › 4 luồng</p>
              <h1 className="flex gap-2 items-center">
                {"Nhắc phiếu quá hạn "}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </h1>
              <p className="sub">Xuất bản lần cuối 03/12 16:40 · Có thay đổi chưa xuất bản</p>
            </div>
            <span className="grow" />
            <div className="sel sel-sm w-46">
              <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-expanded={stOpen} aria-label="Trạng thái luồng" onClick={toggleSt}>
                <span className="sel-val"><span className={stChip}>{stLabel}</span></span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {stOpen ? (
                <div className="sel-pop left-auto w-75" role="listbox" aria-label="Trạng thái luồng">
                  <ul className="sel-list">
                    {(states || []).map((s, i_s) => (
                      <li key={i_s} className={s.cls} role="option" aria-selected={s.on} title={s.tip} onClick={s.pick}>
                        <span className="flex flex-col min-w-0"><span>{s.label}</span><small className="muted text-[12px]">{s.hint}</small></span>
                        <span className="text-primary">{s.mark}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
            <button className="btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 4v16l13-8z" />
              </svg>
              Chạy thử
            </button>
            {" "}
            <button className={histBtnCls} type="button" onClick={toggleHistory} aria-pressed={isHistory}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2" />
              </svg>
              Lịch sử
            </button>
            {" "}
            <button className="btn primary" type="button">Xuất bản</button>
          </header>
          {isOff ? (
            <div className="banner err" role="alert">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
              </svg>
              <span>
                {"Hệ thống đã tắt luồng này vì 5 lần chạy liên tiếp đều lỗi ở bước “Gửi email”. Sửa bước lỗi, chạy thử, rồi chọn "}
                <b>Đang chạy</b>
                {" để bật lại."}
              </span>
            </div>
          ) : null}
          <div className="grid grid-cols-[minmax(0,1fr)_372px] gap-4 items-start">
            <div className="relative border border-line rounded-2xl bg-[#fbfbfc] bg-[radial-gradient(#dfe3ea_1.2px,transparent_1.2px)] bg-size-[16px_16px] pt-5.5 pb-17.5 px-5 flex flex-col items-center min-h-225 overflow-hidden" aria-label="Sơ đồ luồng">
              <div className="absolute left-3.5 top-3.5 flex gap-1.5 z-[1]">
                {notDrag ? (
                  <span className="chip chip-info" title="Kiểm tra lúc lưu và lúc chạy">Giới hạn an toàn: 20 bước · 60 lần/giờ · 5 phút/lần</span>
                ) : null}
                {isDrag ? (
                  <span className="chip chip-info">Thả “{dragName}” vào một ô trên cạnh để đổi vị trí · Esc để hủy</span>
                ) : null}
              </div>
              <div className="h-8.5" />
              <div className="flex flex-col items-center gap-1">
                <span className="text-[11.5px] text-muted font-medium">Bắt đầu khi</span>
                {" "}
                <button className={nd.trig.cls} type="button" onClick={nd.trig.pick}>
                  <span className={IC.trig}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" />
                    </svg>
                  </span>
                  <span className="flex-1 min-w-0"><span className="block font-semibold text-[13px] text-strong leading-[1.3]">Theo lịch</span><span className="text-[11.5px] text-muted leading-[1.3]">08:00 · thứ Hai đến thứ Sáu</span></span>
                  <span className="chip chip-ok text-[10.5px]">Đã thử</span>
                </button>
              </div>
              <div className="flex flex-col items-center">
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                <button className={edge.e1.cls} type="button" onClick={edge.e1.open} aria-label="Thêm bước sau Theo lịch">
                  <svg className={edgeIc} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span className={edgeDz}>Thả vào đây</span>
                </button>
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[11.5px] text-muted font-medium">Sau đó</span>
                {" "}
                <button className={nd.find.cls} type="button" onClick={nd.find.pick}>
                  <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab" title="Kéo để đổi vị trí" onClick={nd.find.grab}>⋮⋮</span>
                  <span className={IC.base}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                    </svg>
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-[13px] text-strong leading-[1.3]">Tìm dòng · Phiếu quá hạn</span>
                    <span className="text-[11.5px] text-muted leading-[1.3]">Dịch vụ dùng chung</span>
                  </span>
                </button>
              </div>
              <div className="flex flex-col items-center">
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                <button className={edge.e2.cls} type="button" onClick={edge.e2.open} aria-label="Thêm bước sau Tìm dòng">
                  <svg className={edgeIc} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span className={edgeDz}>Thả vào đây</span>
                </button>
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
              </div>
              <div className="border-[1.5px] border-dashed border-[#c9d3ea] rounded-[18px] bg-[rgb(23_70_162_/_.025)] pt-3.5 pb-4.5 px-4.5 flex flex-col items-center">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[11.5px] text-muted font-medium">Với mỗi mục</span>
                  {" "}
                  <button className={nd.loop.cls} type="button" onClick={nd.loop.pick}>
                    <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab" title="Kéo để đổi vị trí" onClick={nd.loop.grab}>⋮⋮</span>
                    <span className={IC.flow}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" />
                      </svg>
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold text-[13px] text-strong leading-[1.3]">Lặp qua các dòng tìm được</span>
                      <span className="text-[11.5px] text-muted leading-[1.3]">3 mục ở lần chạy thử</span>
                    </span>
                  </button>
                </div>
                <div className="flex flex-col items-center">
                  <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                  <button className={edge.e3.cls} type="button" onClick={edge.e3.open} aria-label="Thêm bước trong vòng lặp">
                    <svg className={edgeIc} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span className={edgeDz}>Thả vào đây</span>
                  </button>
                  <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[11.5px] text-muted font-medium">Sau đó</span>
                  {" "}
                  <button className={nd.router.cls} type="button" onClick={nd.router.pick}>
                    <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab" title="Kéo để đổi vị trí" onClick={nd.router.grab}>⋮⋮</span>
                    <span className={IC.flow}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6M18 3v4M6 21v-4" />
                      </svg>
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold text-[13px] text-strong leading-[1.3]">Rẽ theo 1 trong 2 nhánh</span>
                      <span className="text-[11.5px] text-muted leading-[1.3]">Theo Mức độ của phiếu</span>
                    </span>
                  </button>
                </div>
                <span className="h-4.5 w-0.5 bg-[#d9dee7]" />
                <div className="relative flex gap-6.5 items-start pt-0">
                  <span className="absolute top-0 left-[25%] right-[25%] h-0.5 bg-[#d9dee7]" />
                  <div className="flex flex-col items-center">
                    <span className="h-4 w-0.5 bg-[#d9dee7]" />
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-primary text-[11.5px] font-medium">Nếu Mức độ là Khẩn</span>
                      {" "}
                      <button className={nd.notify1.cls} type="button" onClick={nd.notify1.pick}>
                        <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab" title="Kéo để đổi vị trí" onClick={nd.notify1.grab}>⋮⋮</span>
                        <span className={IC.base}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0" />
                          </svg>
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-semibold text-[13px] text-strong leading-[1.3]">Gửi thông báo</span>
                          <span className="text-[11.5px] text-muted leading-[1.3]">Trưởng đơn vị của người phụ trách</span>
                        </span>
                        <span className="chip chip-ok text-[10.5px]">Đã thử</span>
                      </button>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                      <button className={edge.e4.cls} type="button" onClick={edge.e4.open} aria-label="Thêm bước sau Gửi thông báo">
                        <svg className={edgeIc} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                        <span className={edgeDz}>Thả vào đây</span>
                      </button>
                      <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[11.5px] text-muted font-medium">Sau đó</span>
                      {" "}
                      <button className={nd.email.cls} type="button" onClick={nd.email.pick}>
                        <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab" title="Kéo để đổi vị trí" onClick={nd.email.grab}>⋮⋮</span>
                        <span className={IC.base}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M4 6h16v12H4zM4 7l8 6 8-6" />
                          </svg>
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-semibold text-[13px] text-strong leading-[1.3]">Gửi email</span>
                          <span className="text-[11.5px] text-muted leading-[1.3]">Trưởng đơn vị, kèm đường dẫn phiếu</span>
                        </span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="h-4 w-0.5 bg-[#d9dee7]" />
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-[11.5px] text-muted font-medium">Nếu không nhánh nào khớp</span>
                      {" "}
                      <button className={nd.notify2.cls} type="button" onClick={nd.notify2.pick}>
                        <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab" title="Kéo để đổi vị trí" onClick={nd.notify2.grab}>⋮⋮</span>
                        <span className={IC.base}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0" />
                          </svg>
                        </span>
                        <span className="flex-1 min-w-0"><span className="block font-semibold text-[13px] text-strong leading-[1.3]">Gửi thông báo</span><span className="text-[11.5px] text-muted leading-[1.3]">Người phụ trách phiếu</span></span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-center">
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                <button className={edge.e5.cls} type="button" onClick={edge.e5.open} aria-label="Thêm bước sau vòng lặp">
                  <svg className={edgeIc} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span className={edgeDz}>Thả vào đây</span>
                </button>
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[11.5px] text-muted font-medium">Sau đó</span>
                {" "}
                <button className={nd.update.cls} type="button" onClick={nd.update.pick}>
                  <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] flex-none cursor-grab" title="Kéo để đổi vị trí" onClick={nd.update.grab}>⋮⋮</span>
                  <span className={IC.base}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 20h4L20 8l-4-4L4 16zM14 6l4 4" />
                    </svg>
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-[13px] text-strong leading-[1.3]">Sửa dòng hàng loạt</span>
                    <span className="text-[11.5px] text-muted leading-[1.3]">Đã nhắc lúc = thời điểm chạy</span>
                  </span>
                </button>
              </div>
              <div className="flex flex-col items-center">
                <span className="w-0.5 h-3.5 bg-[#d9dee7]" />
                <button className={edge.e6.cls} type="button" onClick={edge.e6.open} aria-label="Thêm bước cuối">
                  <svg className={edgeIc} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span className={edgeDz}>Thả vào đây</span>
                </button>
              </div>
              <div className="absolute left-3.5 bottom-3.5 flex flex-col border border-line-strong rounded-[10px] bg-white overflow-hidden" aria-label="Thu phóng">
                <button className={ZOOM_B + ' border-b border-b-line'} type="button" aria-label="Phóng to">+</button>
                <button className={ZOOM_B + ' border-b border-b-line'} type="button" aria-label="Thu nhỏ">−</button>
                <button className={ZOOM_B} type="button" aria-label="Vừa khung">⤢</button>
              </div>
              {menuOpen ? (
                <div className="absolute right-4 top-37.5 w-75 border border-line-strong rounded-[14px] bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3 flex flex-col gap-1.5 z-[2]" role="dialog" aria-label="Thêm bước">
                  <div className="row-between">
                    <b className="text-[13.5px] text-strong">Thêm bước {menuWhere}</b>
                    <button className="icon-btn w-7 h-7" type="button" aria-label="Đóng" onClick={closeMenu}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d="M6 6l12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </div>
                  <label className="search">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                    </svg>
                    <input className="input" placeholder="Tìm hành động…" aria-label="Tìm hành động" />
                  </label>
                  {(menu || []).map((mg, i_mg) => (
                    <Fragment key={i_mg}>
                      <div className="nav-label pt-1.5 pb-0 px-2">{mg.label}</div>
                      {(mg.items || []).map((m, i_m) => (
                        <div key={i_m} className={m.cls} title={m.tip}><span>{m.name}</span><small className="ml-auto">{m.why}</small></div>
                      ))}
                    </Fragment>
                  ))}
                </div>
              ) : null}
            </div>
            <aside className="card flex flex-col gap-3.5" aria-label="Bảng bên">
              {isNode ? (
                <>
                  <div className="flex gap-2.5 items-center">
                    <span className={IC.base}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={sel.d} />
                      </svg>
                    </span>
                    <div className="flex-1 min-w-0"><small>{sel.kind}</small><h3 className="m-0">{sel.title}</h3></div>
                  </div>
                  <div className="af m-0">
                    <span className="af-label">Nhãn</span>
                    <input className="input" defaultValue={sel.label} aria-label="Nhãn bước" readOnly />
                  </div>
                  <div className="tabs">
                    {(tabs || []).map((t, i_t) => (
                      <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}</button>
                    ))}
                  </div>
                  {tabCfg ? (
                    <>
                      {(sel.fields || []).map((f, i_f) => (
                        <div key={i_f} className="af m-0">
                          <span className="af-label">{f.k}</span>
                          {f.isText ? (
                            <div className="border border-line-strong rounded-[10px] py-2 px-2.5 text-[13px] leading-[2] bg-white">{f.v}</div>
                          ) : null}
                          {f.isCode ? (
                            <div className="mono text-[12px] leading-[1.6] font-mono border border-line-strong rounded-[10px] py-2 px-2.5 bg-white">{f.v}</div>
                          ) : null}
                          {f.isPills ? (
                            <div className="border border-line-strong rounded-[10px] py-2 px-2.5 text-[13px] leading-[2] bg-white">
                              {(f.parts || []).map((p, i_p) => (
                                <span key={i_p} className={p.cls}>{p.t}</span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ))}
                      {sel.isService ? (
                        <>
                          <div className="flex gap-3.5 flex-wrap">
                            <button className="link text-[13px] min-h-6" type="button">Mở dịch vụ</button>
                            <button className="link text-[13px] min-h-6" type="button">Đổi dịch vụ khác</button>
                          </div>
                          <p className="small muted m-0">Bảng và điều kiện nằm trong dịch vụ. Sửa dịch vụ thì có hiệu lực ngay ở mọi nơi đang dùng.</p>
                        </>
                      ) : null}
                      {sel.hasData ? (
                        <div className="border-t border-t-line pt-3">
                          <h4 className="mt-0 mb-1.5 mx-0">Dữ liệu từ các bước trước</h4>
                          <div className="text-[12.5px] leading-[1.9]">
                            <div>▸ <b className="font-semibold">Theo lịch</b> <small>thời điểm chạy</small></div>
                            <div>▾ <b className="font-semibold">Tìm dòng · Phiếu quá hạn</b> <small>3 dòng</small></div>
                            <div>▾ <b className="font-semibold">Lặp</b> › Mục hiện tại</div>
                            <div className="pl-4"><span className={PILL}>Mã</span> <span className={PILL}>Nội dung</span> <span className={PILL}>Mức độ</span></div>
                            <div className="pl-4"><span className={PILL}>Số ngày quá hạn</span> <span className={PILL}>Đã nhắc lúc</span></div>
                            <div className="pl-4">▾ Phụ trách</div>
                            <div className="pl-8">
                              <span className={PILL}>Tên</span>
                              {" "}
                              <span className={PILL}>Email</span>
                              {" "}
                              <span className={PILL}>Trưởng đơn vị</span>
                            </div>
                          </div>
                          <p className="small muted mt-1.5 mb-0 mx-0">Bấm một ô để chèn vào trường đang sửa. Giá trị mẫu lấy từ lần chạy thử gần nhất.</p>
                        </div>
                      ) : null}
                    </>
                  ) : null}
                  {tabErr ? (
                    <>
                      <div className="af m-0">
                        <span className="af-label">Khi bước này lỗi</span>
                        <div className="segmented two" role="radiogroup" aria-label="Khi lỗi">
                          <button type="button" role="radio" aria-checked="false">Dừng luồng</button>
                          <button className="on" type="button" role="radio" aria-checked="true">Thử lại</button>
                        </div>
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Số lần thử lại</span>
                        <input className="input" defaultValue="3 lần, cách nhau 5 phút" aria-label="Số lần thử lại" readOnly />
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Coi là lỗi khi (tùy chọn, cú pháp công thức)</span>
                        <div className="mono text-[12px] leading-[1.6] font-mono border border-line-strong rounded-[10px] py-2 px-2.5 bg-white">get('current_node.status_code') = 429</div>
                      </div>
                      <p className="small muted m-0">Nếu 5 lần chạy liên tiếp đều lỗi, hệ thống sẽ tắt luồng và báo người xuất bản.</p>
                    </>
                  ) : null}
                  {tabTest ? (
                    <>
                      <p className="small m-0">Chạy thử bước này với dữ liệu từ lần thử của các bước trước. Kết quả dùng làm dữ liệu mẫu cho các bước sau.</p>
                      <button className="btn" type="button">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M7 4v16l13-8z" />
                        </svg>
                        Chạy thử bước này
                      </button>
                      <div className="border border-line rounded-xl p-3">
                        <div className="row-between"><b className="text-[13px]">Lần thử 04/12 10:20</b><span className="chip chip-ok">Thành công</span></div>
                        <dl className="kv plain mt-2 mb-0 mx-0">
                          {(sel.sample || []).map((x, i_x) => (
                            <div key={i_x}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                          ))}
                        </dl>
                      </div>
                      <p className="small muted m-0">Chạy thử không gửi thật: thông báo và email chỉ ghi vào nhật ký thử.</p>
                    </>
                  ) : null}
                </>
              ) : null}
              {isHistory ? (
                <>
                  <div className="row-between"><h3 className="m-0">Lịch sử chạy</h3><small>27 lần thành công / 30</small></div>
                  <ul className="mlist m-0">
                    {(runs || []).map((r, i_r) => (
                      <li key={i_r}>
                        <button className={`${r.cls} p-2`} type="button" onClick={r.pick}>
                          <span className="ml-body"><b>{r.at}</b><small>{r.note}</small></span>
                          <span className={r.chip}>{r.st}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-t-line pt-3">
                    <h4 className="mt-0 mb-2 mx-0">Từng bước của lần {run.at}</h4>
                    <ul className="bucket-list m-0">
                      {(run.steps || []).map((s, i_s) => (
                        <li key={i_s}><span className="text-[13px]">{s.n}</span><span className={s.chip}>{s.st}</span></li>
                      ))}
                    </ul>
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
