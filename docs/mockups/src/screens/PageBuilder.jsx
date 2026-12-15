import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, EmptyState, HelpTip, Icon, IC } from "../shared/ui.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  layers: "M12 3 3 8l9 5 9-5zM3 13l9 5 9-5M3 18l9 5 9-5",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6",
  braces: "M8 4c-2 0-3 1-3 3v2c0 1-1 2-2 2 1 0 2 1 2 2v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 2 2 2-1 0-2 1-2 2v2c0 2-1 3-3 3",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  desk: "M3 5h18v11H3zM8 20h8M12 16v4",
  tab: "M6 3h12v18H6zM11 18h2",
  phone: "M8 3h8v18H8zM11 18h2",
  page: "M6 3h8l4 4v14H6zM14 3v4h4",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  eyeOff: "M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6",
  drag: "M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01",
  up: "M12 19V5M5 12l7-7 7 7",
  down: "M12 5v14M19 12l-7 7-7-7",
  left: "M19 12H5M12 19l-7-7 7-7",
  right: "M5 12h14M12 5l7 7-7 7",
  copy: "M8 8h12v12H8zM16 8V4H4v12h4"
};
const ACTIVE = 'page';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
const HITEMS = [['elements', 'Phần tử', 'layers'], ['data', 'Dữ liệu 4', 'db'], ['vars', 'Biến', 'braces'], ['settings', 'Cài đặt trang', 'gear']];
const DEVICES = [['desk', 'Máy tính', 'desk', '100%', 'minmax(0, 1.25fr) minmax(0, 1fr)'], ['tab', 'Máy tính bảng', 'tab', '620px', 'minmax(0, 1fr) minmax(0, 1fr)'], ['phone', 'Điện thoại', 'phone', '380px', 'minmax(0, 1fr)']];
// Lớp Tailwind dùng chung của màn.
const HB = 'inline-flex gap-1.5 items-center h-8 px-2.5 border-0 rounded-md [font-family:inherit] text-sm cursor-pointer';
const HB_OFF = 'bg-transparent hover:bg-hover text-fg';
const HB_ON = 'bg-primary-50 text-primary font-medium';
const DEV_BTN = 'w-8 h-7 border-0 rounded-sm cursor-pointer inline-flex items-center justify-center';
const POP = 'absolute top-full mt-1.5 border border-line rounded-lg bg-surface shadow-pop p-3 flex flex-col gap-2.5 z-10 text-left';
const PE = 'relative border rounded-md cursor-pointer';
const ETOOL = 'absolute -top-7 -left-px flex gap-px items-center bg-primary text-white rounded-t-md rounded-br-md py-0.5 px-1 text-xs z-[3] whitespace-nowrap';
const ETOOL_BTN = 'h-5 min-w-5 px-1 inline-flex items-center justify-center rounded-sm border-0 bg-transparent text-white text-xs [font-family:inherit] cursor-pointer hover:bg-white/15';
const INS = "flex items-center gap-2 h-4 my-0.5 before:content-[''] before:flex-1 before:h-px before:bg-line after:content-[''] after:flex-1 after:h-px after:bg-line";
const INS_BTN = 'w-4.5 h-4.5 rounded-full border border-line-strong bg-surface text-muted p-0 cursor-pointer inline-flex items-center justify-center hover:text-primary hover:border-primary';
const TAG = 'absolute -top-2.5 text-xs leading-4 bg-surface border border-line rounded-sm px-1.5 text-muted';
const ZONE = 'text-xs font-medium text-muted py-1.5 px-3.5';
const PILL = 'inline-flex items-center py-px px-1.5 rounded-sm bg-primary-100 text-primary text-xs font-medium whitespace-nowrap';
const ACT_H = 'flex gap-2 items-center font-medium text-sm text-strong';
const KV = 'grid grid-cols-[96px_minmax(0,1fr)] gap-2 items-center text-sm';
const KV_W = 'grid grid-cols-[124px_minmax(0,1fr)] gap-2 items-center text-sm';
const VBOX = 'input h-auto min-h-8 py-1 flex flex-wrap items-center gap-1 text-sm';
const GRP = 'text-xs font-medium text-muted';
const TREE_ROW = 'flex items-center gap-1 h-7 px-1.5 rounded-sm text-sm';
const T = (k, v) => ({ k, v, isText: true });
const P = (k, parts) => ({ k, isPills: true, parts: parts.map((p) => typeof p === 'string' ? { t: p, cls: '' } : { t: p[0], cls: PILL }) });
const ELS = {
  menu: { name: 'Thanh menu (phần đầu chung)', events: false, general: [T('Kiểu', 'Ngang, thu gọn trên điện thoại'), T('Mục', 'Danh mục phòng họp · Lịch đặt phòng · Lượt đặt của tôi'), T('Hiện ở', 'Mọi trang của gói')] },
  heading: { name: 'Tiêu đề', events: false, general: [P('Nội dung', [['Dữ liệu › Phòng › Tên phòng']]), T('Cấp', 'Tiêu đề 1')] },
  text: { name: 'Văn bản', events: false, general: [P('Nội dung', [['Phòng › Tầng'], ' · ', ['Phòng › Sức chứa'], ' chỗ · ', ['Phòng › Thiết bị'], ' · Phụ trách: ', ['Phòng › Phụ trách']]), T('Định dạng', 'Văn bản thường, cho phép xuống dòng')] },
  table: { name: 'Bảng', events: false, general: [T('Nguồn dữ liệu', 'Lịch đặt của phòng'), T('Cột', 'Ngày · Giờ · Nội dung'), T('Số dòng mỗi lần', '10, có nút “Xem thêm”'), T('Bấm vào dòng', 'Mở trang Chi tiết lượt đặt')] },
  form: { name: 'Khung biểu mẫu', events: true, eventName: 'Khi gửi biểu mẫu', general: [T('Nút gửi', 'Đặt phòng'), T('Sau khi gửi', 'Xóa trắng các ô'), T('Trường', 'Ngày · Khung giờ · Nội dung')] },
  button: { name: 'Nút · Đặt phòng', events: true, eventName: 'Khi gửi biểu mẫu (nút gửi)', general: [P('Nhãn', ['Đặt phòng']), T('Chiều rộng', 'Tự động'), T('Kiểu', 'Nút chính')] }
};
const OPEN = [['all', 'Mọi vai trò được giao gói'], ['pick', 'Chọn vai trò, đơn vị']];
const OPEN_WHO = ['Phòng Tổng hợp', 'Văn phòng Công ty', 'Ban Giám đốc'];
const ADD = [
  { label: 'Gợi ý', items: ['Bảng', 'Tiêu đề', 'Khung biểu mẫu'] },
  { label: 'Cơ bản', items: ['Tiêu đề', 'Văn bản', 'Liên kết', 'Ảnh', 'Nút', 'Bảng', 'Lặp lại', 'Đánh giá', 'Khung nhúng'] },
  { label: 'Bố cục', items: ['Cột', 'Khung chứa', 'Phần đầu', 'Phần cuối', 'Thanh menu', 'Nhiều trang'] },
  { label: 'Biểu mẫu', items: ['Ô nhập chữ', 'Số', 'Lựa chọn', 'Hộp kiểm', 'Chọn ngày giờ', 'Chọn bản ghi'] },
  { label: 'Từ MiraiKobo', items: ['Kiểu xem của bảng', 'Thẻ số liệu', 'Biểu đồ', 'Biểu mẫu đã tạo', 'Khối từ gói', 'Hỏi trợ lý'] }
];
// Cây phần tử: [mức, tên, mở/đóng, ghi chú, đang chọn].
const TREE = [
  [0, 'Phần đầu chung', 'open', 'mọi trang'],
  [1, 'Thanh menu'],
  [0, 'Tiêu đề'],
  [0, 'Văn bản'],
  [0, 'Cột (2)', 'open'],
  [1, 'Bảng · Lịch đặt tuần này'],
  [1, 'Khung biểu mẫu · Đặt phòng này', 'open'],
  [2, 'Chọn ngày'],
  [2, 'Lựa chọn · Khung giờ'],
  [2, 'Ô nhập chữ · Nội dung'],
  [2, 'Nút · Đặt phòng', null, null, true],
  [0, 'Phần cuối chung', 'closed']
];
const IND = ['', 'pl-5', 'pl-9'];

function usePageBuilder() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const sel = s.sel || 'button';
  const tab = s.tab || 'events';
  const pop = s.pop === undefined ? null : s.pop;
  const dev = s.dev || 'desk';
  const maint = !!s.maint;
  const open = s.open || 'all';
  const d = DEVICES.find((x) => x[0] === dev);
  const el = {};
  // Nút Đặt phòng tự đặt p-1 trong JSX nên không nhận đệm chung.
  Object.keys(ELS).forEach((k) => { el[k] = { on: k === sel, cls: PE + (k === sel ? ' border-primary ring-1 ring-primary' : ' border-transparent hover:border-primary-200 hover:border-dashed') + (k === 'button' ? '' : ' py-1.5 px-2'), pick: () => setState({ sel: k, pop: null }) }; });
  const e = ELS[sel];
  return {
    nav: NAV,
    hitems: HITEMS.map(([id, label, ic]) => ({ id, label, d: I[ic], on: pop === id || (id === 'elements' && pop === 'add'), cls: HB + ' ' + (pop === id || (id === 'elements' && pop === 'add') ? HB_ON : HB_OFF), pick: () => setState({ pop: pop === id ? null : id }) })),
    devices: DEVICES.map(([id, label, ic]) => ({ label, d: I[ic], on: id === dev, cls: DEV_BTN + (id === dev ? ' bg-surface text-strong ring-1 ring-line-strong' : ' bg-transparent text-muted hover:text-strong'), pick: () => setState({ dev: id }) })),
    frameW: d[3], colsTpl: d[4],
    popElements: pop === 'elements', popData: pop === 'data', popVars: pop === 'vars', popSettings: pop === 'settings', popAdd: pop === 'add', popPublish: pop === 'publish',
    togglePublish: () => setState({ pop: pop === 'publish' ? null : 'publish' }),
    openModes: OPEN.map(([id, label]) => ({ label, on: id === open, cls: id === open ? 'on' : '', pick: () => setState({ open: id }) })),
    openAll: open === 'all', openPick: open === 'pick', openWho: OPEN_WHO,
    openAdd: () => setState({ pop: 'add' }),
    closePop: () => setState({ pop: null }),
    addCats: ADD,
    el,
    sel: { ...e, hasEvents: e.events, noEvents: !e.events },
    tabs: [['general', 'Chung'], ['style', 'Kiểu dáng'], ['visibility', 'Hiển thị'], ['events', 'Sự kiện']].map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id }) })),
    tabGeneral: tab === 'general', tabStyle: tab === 'style', tabVisibility: tab === 'visibility', tabEvents: tab === 'events',
    maint, toggleMaint: () => setState({ maint: !maint }),
    showForm: !maint, hideForm: maint
  };
}

/* Thanh công cụ của phần tử đang chọn: kéo, đổi chỗ, chọn cha, nhân bản, xóa. */
function ElTools({ h, parent }) {
  const mv = h ? [['left', 'Sang trái'], ['right', 'Sang phải']] : [['up', 'Lên trên'], ['down', 'Xuống dưới']];
  return (
    <div className={ETOOL} role="toolbar" aria-label="Thao tác phần tử">
      <button className={ETOOL_BTN + " cursor-grab"} type="button" aria-label="Kéo để đổi chỗ"><Icon d={I.drag} size={13} stroke={3} /></button>
      {mv.map(([k, label]) => (
        <button key={k} className={ETOOL_BTN} type="button" aria-label={label}><Icon d={I[k]} size={13} stroke={2} /></button>
      ))}
      {parent ? <button className={ETOOL_BTN} type="button">Chọn cha</button> : null}
      <button className={ETOOL_BTN} type="button" aria-label="Nhân bản"><Icon d={I.copy} size={13} stroke={2} /></button>
      <button className={ETOOL_BTN} type="button" aria-label="Xóa"><Icon d={IC.x} size={13} stroke={2} /></button>
    </div>
  );
}

/* Đầu hộp nổi: tên, gợi ý, nút đóng. */
function PopHead({ title, tip, onClose }) {
  return (
    <div className="flex items-center gap-1.5">
      <b className="text-sm font-semibold text-strong">{title}</b>
      {tip ? <HelpTip>{tip}</HelpTip> : null}
      <button className="icon-btn ml-auto" type="button" aria-label="Đóng" onClick={onClose}><Icon d={IC.x} size={14} /></button>
    </div>
  );
}

function InsLine({ onAdd }) {
  return (
    <div className={INS}>
      <button className={INS_BTN} type="button" onClick={onAdd} aria-label="Chèn phần tử"><Icon d={IC.plus} size={10} stroke={2.4} /></button>
    </div>
  );
}

/* Ô "Ai mở được trang" dùng chung cho Cài đặt trang và hộp Xuất bản. */
function OpenWho({ openModes, openAll, openPick, openWho, note }) {
  return (
    <>
      <div className="af m-0">
        <span className="af-label">Ai mở được trang</span>
        <div className="segmented two max-w-none" role="radiogroup" aria-label="Ai mở được trang">
          {(openModes || []).map((o, i_o) => (
            <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
          ))}
        </div>
        {openAll ? <span className="af-hint">Mọi người ở đơn vị được giao gói Đặt phòng họp.</span> : null}
        {note ? <span className="af-hint">{note}</span> : null}
      </div>
      {openPick ? (
        <div className="flex flex-wrap gap-1.5 items-center">
          {(openWho || []).map((w, i_w) => (
            <span key={i_w} className="chip chip-plain gap-1 pr-1">
              {w}
              <button className="w-4 h-4 inline-flex items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted hover:text-strong cursor-pointer" type="button" aria-label={`Bỏ ${w}`}><Icon d={IC.x} size={11} stroke={2.2} /></button>
            </span>
          ))}
          <button className="btn ghost sm" type="button"><Icon d={IC.plus} />Thêm vai trò, đơn vị</button>
        </div>
      ) : null}
    </>
  );
}

const HELP = (
  <>
    <h3>Trình dựng trang</h3>
    <p>Đặt phần tử lên trang, gắn nguồn dữ liệu, dùng biến trong ô công thức, gắn sự kiện với hành động và đặt ai thấy từng phần tử. Mọi thay đổi được lưu tự động vào bản đang sửa.</p>
    <h3>Bản sửa và bản xuất bản</h3>
    <p>Người dùng vẫn thấy bản đã xuất bản cho tới khi bấm Xuất bản. Mỗi lần xuất bản, bản đang dùng được lưu thành ảnh chụp, khôi phục được trong 30 ngày.</p>
    <h3>Nguồn dữ liệu và biến</h3>
    <ul>
      <li>Nguồn dùng chung lấy một lần khi mở ứng dụng; nguồn riêng trang lấy khi người dùng mở trang.</li>
      <li>Biến dùng trong mọi ô công thức của trang. Giá trị mẫu theo phần xem trước.</li>
    </ul>
    <h3>Hiển thị</h3>
    <p>Điều kiện hiển thị không thay cho phân quyền dữ liệu. Kiểu dáng chỉ chọn bố cục, không có ô màu, phông, bo góc.</p>
  </>
);

export default function PageBuilder() {
  const { nav, hitems, devices, togglePublish, popPublish, popElements, openAdd, popData, popVars, popSettings, openModes, openAll, openPick, openWho, closePop, popAdd, addCats, frameW, el, colsTpl, showForm, hideForm, sel, tabs, tabGeneral, tabStyle, tabVisibility, maint, toggleMaint, tabEvents } = usePageBuilder();
  const H = Object.fromEntries((hitems || []).map((h) => [h.id, h]));
  const tool = (h) => (
    <button className={h.cls} type="button" onClick={h.pick} aria-expanded={h.on}><Icon d={h.d} />{h.label}</button>
  );
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Phòng Tổng hợp", "Trang của đơn vị", "Gói Đặt phòng họp"]}
            title="Trình dựng trang"
            status={<Badge tone="warn" dot>Có thay đổi chưa xuất bản</Badge>}
            meta={<><span>Lưu tự động lúc 09:42</span><span>Xuất bản lần cuối 02/12 bởi Phạm Thu Hà</span></>}
            help={HELP}
            actions={
              <>
                <span className="relative">
                  <button className="btn primary" type="button" onClick={togglePublish} aria-expanded={popPublish}>Xuất bản cho…</button>
                  {popPublish ? (
                    <div className={`${POP} right-0 w-100 gap-3`} role="dialog" aria-label="Xuất bản cho…">
                      <PopHead title="Xuất bản “Chi tiết phòng họp”" onClose={closePop} />
                      <OpenWho openModes={openModes} openAll={openAll} openPick={openPick} openWho={openWho} note="Đây là quyền mở trang trong Cài đặt trang: đổi ở đây là đổi ở đó." />
                      <div className={KV}><span className="text-muted">Trong menu</span><span>Ứng dụng › Đặt phòng họp</span></div>
                      <p className="text-xs text-muted m-0">Bản đang dùng (xuất bản 02/12) được lưu thành ảnh chụp, khôi phục được trong 30 ngày.</p>
                      <div className="flex justify-end gap-2 pt-3 border-t border-line">
                        <button className="btn sm" type="button" onClick={closePop}>Hủy</button>
                        <button className="btn sm primary" type="button" onClick={closePop}>Xuất bản</button>
                      </div>
                    </div>
                  ) : null}
                </span>
              </>
            }
          />
          <div className="card p-1.5 flex gap-1 items-center" role="toolbar" aria-label="Thanh công cụ trình dựng">
            <button className={`${HB} ${HB_OFF} font-medium`} type="button">
              <Icon d={I.page} />
              Trang: Chi tiết phòng họp
              <Icon d={IC.chevD} size={14} className="text-muted" />
            </button>
            <span className="w-px h-5 bg-line mx-1" />
            <span className="relative">
              {tool(H.elements)}
              {popElements ? (
                <div className={`${POP} left-0 w-85`} role="dialog" aria-label="Phần tử">
                  <PopHead title="Phần tử" onClose={closePop} />
                  <label className="search">
                    <Icon d={IC.search} />
                    <input className="input" placeholder="Tìm phần tử…" aria-label="Tìm phần tử" />
                  </label>
                  <ul className="m-0 p-0 list-none" aria-label="Cây phần tử">
                    {TREE.map(([lv, name, st, note, on], i_t) => (
                      <li key={i_t} className={`${TREE_ROW} ${IND[lv]} ${on ? "bg-primary-50 text-primary font-medium" : ""}`}>
                        {st ? <Icon d={st === "open" ? IC.chevD : IC.chevR} size={12} className="text-muted flex-none" /> : <span className="w-3 flex-none" />}
                        <span className="truncate">{name}</span>
                        {note ? <span className="text-xs text-muted">({note})</span> : null}
                      </li>
                    ))}
                  </ul>
                  <button className="btn sm self-start" type="button" onClick={openAdd}><Icon d={IC.plus} />Thêm phần tử</button>
                </div>
              ) : null}
              {popAdd ? (
                <div className={`${POP} left-0 w-105`} role="dialog" aria-label="Thêm phần tử">
                  <PopHead title="Thêm phần tử" onClose={closePop} />
                  <label className="search">
                    <Icon d={IC.search} />
                    <input className="input" placeholder="Tìm phần tử…" aria-label="Tìm phần tử để thêm" />
                  </label>
                  {(addCats || []).map((c, i_c) => (
                    <Fragment key={i_c}>
                      <div className={GRP}>{c.label}</div>
                      <div className="grid grid-cols-3 gap-0.5 -mt-1.5 -mx-1.5">
                        {(c.items || []).map((x, i_x) => (
                          <button key={i_x} className="h-8 px-1.5 rounded-md border-0 bg-transparent text-sm text-fg text-left truncate [font-family:inherit] cursor-pointer hover:bg-hover" type="button">{x}</button>
                        ))}
                      </div>
                    </Fragment>
                  ))}
                </div>
              ) : null}
            </span>
            <span className="relative">
              {tool(H.data)}
              {popData ? (
                <div className={`${POP} left-0 w-96`} role="dialog" aria-label="Nguồn dữ liệu">
                  <PopHead title="Nguồn dữ liệu" onClose={closePop} />
                  <div className={GRP}>Dùng chung mọi trang <span className="font-normal">· lấy một lần khi mở ứng dụng</span></div>
                  <ul className="m-0 p-0 list-none -mt-1">
                    <li className="py-2 flex flex-col gap-1">
                      <div className={ACT_H}>Danh mục phòng <Badge className="ml-auto">Tìm dòng</Badge></div>
                      <span className="text-xs text-muted">Bảng Danh mục phòng họp · bỏ phòng Ngừng dùng</span>
                    </li>
                  </ul>
                  <div className={GRP + " pt-2.5 border-t border-line"}>Riêng trang này <span className="font-normal">· lấy khi người dùng mở trang</span></div>
                  <ul className="m-0 p-0 list-none -mt-1 divide-y divide-line">
                    <li className="py-2 flex flex-col gap-1.5">
                      <div className={ACT_H}>Phòng <Badge className="ml-auto">Đọc một dòng</Badge></div>
                      <div className={KV}><span className="text-muted text-xs">Bảng</span><span className="text-xs">Danh mục phòng họp</span></div>
                      <div className={KV}><span className="text-muted text-xs">Mã dòng</span><span className={VBOX}><span className={PILL}>Tham số trang › ma</span></span></div>
                    </li>
                    <li className="py-2 flex flex-col gap-1">
                      <div className={ACT_H}>Lịch đặt của phòng <Badge className="ml-auto">Tìm dòng</Badge></div>
                      <span className="text-xs text-muted">Bảng Lịch đặt phòng · Phòng = tham số ma · tuần này</span>
                    </li>
                    <li className="py-2 flex flex-col gap-1.5">
                      <div className={ACT_H}>Lịch công tác <Badge tone="info" className="ml-auto">Gọi API đã khai</Badge></div>
                      <div className={KV}><span className="text-muted text-xs">Dịch vụ</span><span className="text-xs">Lịch công tác tuần</span></div>
                      <div className={KV}><span className="text-muted text-xs font-mono">room</span><span className={VBOX}><span className={PILL}>Tham số trang › ma</span></span></div>
                      <div className={KV}><span className="text-muted text-xs font-mono">from, to</span><span className="text-xs">Tuần này</span></div>
                    </li>
                  </ul>
                  <button className="btn sm self-start" type="button"><Icon d={IC.plus} />Thêm nguồn dữ liệu</button>
                </div>
              ) : null}
            </span>
            <span className="relative">
              {tool(H.vars)}
              {popVars ? (
                <div className={`${POP} left-0 w-85`} role="dialog" aria-label="Biến">
                  <PopHead title="Biến" tip="Biến dùng trong mọi ô công thức của trang. Giá trị mẫu theo phần xem trước." onClose={closePop} />
                  <div className="flex flex-col gap-1 text-sm">
                    <div className={TREE_ROW + " px-0 font-medium text-strong"}><Icon d={IC.chevD} size={12} className="text-muted" />Tham số trang</div>
                    <div className="pl-4 flex items-center gap-1.5"><span className={PILL}>ma</span><span className="text-muted">= P3A</span></div>
                    <div className={TREE_ROW + " px-0 font-medium text-strong"}><Icon d={IC.chevD} size={12} className="text-muted" />Người dùng hiện tại</div>
                    <div className="pl-4 flex flex-wrap gap-1">
                      <span className={PILL}>Tên</span>
                      <span className={PILL}>Đơn vị</span>
                      <span className={PILL}>Vai trò</span>
                      <span className={PILL}>Trưởng đơn vị</span>
                    </div>
                    <div className={TREE_ROW + " px-0 font-medium text-strong"}><Icon d={IC.chevD} size={12} className="text-muted" />Dữ liệu biểu mẫu</div>
                    <div className="pl-4 flex flex-wrap gap-1"><span className={PILL}>Ngày</span><span className={PILL}>Khung giờ</span><span className={PILL}>Nội dung</span></div>
                    <div className={TREE_ROW + " px-0 font-medium text-strong"}><Icon d={IC.chevR} size={12} className="text-muted" />Nguồn dữ liệu <span className="tab-count">4</span></div>
                  </div>
                </div>
              ) : null}
            </span>
            <span className="relative">
              {tool(H.settings)}
              {popSettings ? (
                <div className={`${POP} left-0 w-90 gap-3`} role="dialog" aria-label="Cài đặt trang">
                  <PopHead title="Cài đặt trang" onClose={closePop} />
                  <div className="af m-0">
                    <span className="af-label">Tên trang</span>
                    <input className="input" defaultValue="Chi tiết phòng họp" aria-label="Tên trang" readOnly />
                  </div>
                  <div className="af m-0">
                    <span className="af-label">Đường dẫn</span>
                    <input className="input font-mono" defaultValue="/phong-hop/:ma" aria-label="Đường dẫn" readOnly />
                  </div>
                  <div className={KV_W}><span className="text-muted">Tham số</span><span className="flex items-center gap-1.5"><span className={PILL}>ma</span>văn bản · bắt buộc</span></div>
                  <div className={KV_W}><span className="text-muted">Tham số truy vấn</span><span className="flex items-center gap-1.5"><span className={PILL}>ngay</span>ngày · tùy chọn</span></div>
                  <OpenWho openModes={openModes} openAll={openAll} openPick={openPick} openWho={openWho} />
                  <div className={KV_W}><span className="text-muted">Hiện trong menu</span><span>Ứng dụng › Đặt phòng họp</span></div>
                </div>
              ) : null}
            </span>
            <span className="grow" />
            <div className="inline-flex gap-0.5 p-0.5 rounded-md bg-sunken ring-1 ring-inset ring-line" role="radiogroup" aria-label="Khổ màn hình">
              {(devices || []).map((d, i_d) => (
                <button key={i_d} className={d.cls} type="button" onClick={d.pick} role="radio" aria-checked={d.on} aria-label={d.label}><Icon d={d.d} /></button>
              ))}
            </div>
            <span className="w-px h-5 bg-line mx-1" />
            <button className="btn sm" type="button"><Icon d={I.eye} />Xem trước</button>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_348px] gap-4 items-start">
            <div className="border border-line rounded-lg bg-sunken p-4 flex justify-center min-h-190">
              <div className="bg-surface border border-line rounded-md overflow-hidden w-full [transition:max-width_.2s]" style={{ maxWidth: `${frameW}` }}>
                <div className={ZONE}>Phần đầu chung</div>
                <div className="py-0 px-2.5">
                  <div className={el.menu.cls} onClick={el.menu.pick}>
                    {el.menu.on ? <ElTools parent /> : null}
                    <div className="flex gap-4.5 items-center py-2 px-1.5 text-sm flex-wrap">
                      <b className="wordmark text-lg">Đặt phòng họp</b>
                      <a className="font-semibold" href="#">Danh mục phòng họp</a>
                      <a href="#">Lịch đặt phòng</a>
                      <a href="#">Lượt đặt của tôi</a>
                    </div>
                  </div>
                </div>
                <div className="pt-2.5 pb-1.5 px-6 flex flex-col border-t border-line">
                  <InsLine onAdd={openAdd} />
                  <div className={el.heading.cls} onClick={el.heading.pick}>
                    {el.heading.on ? <ElTools /> : null}
                    <span className={TAG + " right-2"}>Tiêu đề · công thức</span>
                    <h2 className="text-2xl m-0">Phòng họp 3A</h2>
                  </div>
                  <InsLine onAdd={openAdd} />
                  <div className={el.text.cls} onClick={el.text.pick}>
                    {el.text.on ? <ElTools /> : null}
                    <p className="m-0 text-muted">Tầng 3 · 12 chỗ · Họp trực tuyến, Màn hình · Phụ trách: Đỗ Văn Long</p>
                  </div>
                  <InsLine onAdd={openAdd} />
                  <div className="relative border border-dashed border-line-strong rounded-md p-2.5">
                    <span className={TAG + " left-2"}>Cột (2)</span>
                    <div className="grid gap-3.5 items-start" style={{ gridTemplateColumns: `${colsTpl}` }}>
                      <div className={el.table.cls} onClick={el.table.pick}>
                        {el.table.on ? <ElTools h parent /> : null}
                        <b className="text-base text-strong">Lịch đặt tuần này</b>
                        <div className="card table-card p-0 mt-2">
                          <div className="table-wrap">
                            <table className="table small">
                              <thead><tr><th>Ngày</th><th>Giờ</th><th>Nội dung</th></tr></thead>
                              <tbody>
                                <tr><td>T2 07/12</td><td className="tabular-nums">08:00–09:00</td><td>Giao ban tuần phòng PTPM</td></tr>
                                <tr><td>T4 09/12</td><td className="tabular-nums">13:30–15:00</td><td>Họp triển khai phần mềm HRM</td></tr>
                                <tr><td>T5 10/12</td><td className="tabular-nums">14:00–15:00</td><td>Phỏng vấn ứng viên</td></tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                      <div className={"relative border rounded-md p-3 bg-surface " + (el.form.on ? "border-primary ring-1 ring-primary" : "border-dashed border-line-strong")}>
                        <button className={TAG + " right-2 cursor-pointer [font-family:inherit] hover:text-primary"} type="button" onClick={el.form.pick}>Khung biểu mẫu</button>
                        {el.form.on ? <ElTools h /> : null}
                        <b className="text-base text-strong">Đặt phòng này</b>
                        {showForm ? (
                          <div className="flex flex-col gap-2 mt-2">
                            <div className="af m-0">
                              <span className="af-label">Ngày</span>
                              <input className="input" defaultValue="08/12/2026" aria-label="Ngày" readOnly />
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Khung giờ</span>
                              <div className="segmented grid-cols-2" role="radiogroup" aria-label="Khung giờ">
                                <button type="button" role="radio" aria-checked="false">Sáng</button>
                                <button className="on" type="button" role="radio" aria-checked="true">Chiều</button>
                              </div>
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Nội dung</span>
                              <input className="input" defaultValue="Họp nhóm dự án" aria-label="Nội dung" readOnly />
                            </div>
                            <div className={`${el.button.cls} p-1 self-start`} onClick={el.button.pick}>
                              {el.button.on ? <ElTools parent /> : null}
                              <span className="btn primary pointer-events-none">Đặt phòng</span>
                            </div>
                          </div>
                        ) : null}
                        {hideForm ? (
                          <p className="flex items-start gap-1.5 text-sm text-muted mt-2 mb-0 mx-0"><Icon d={I.eyeOff} size={15} className="flex-none mt-0.5" />Phòng đang bảo trì: khung này đang ẩn theo điều kiện hiển thị.</p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <InsLine onAdd={openAdd} />
                </div>
                <div className={ZONE + " border-t border-line pb-2.5"}>Phần cuối chung</div>
              </div>
            </div>
            <aside className="card p-0" aria-label="Thuộc tính phần tử">
              <div className="px-4 pt-3">
                <span className="text-xs text-muted">Phần tử đang chọn</span>
                <h2 className="mt-0.5 mb-0 mx-0 text-base">{sel.name}</h2>
                <div className="tabs mt-1.5" role="tablist" aria-label="Thuộc tính phần tử">
                  {(tabs || []).map((t, i_t) => (
                    <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                  ))}
                </div>
              </div>
              <div className="p-4 flex flex-col gap-3.5" role="tabpanel">
                {tabGeneral ? (
                  <>
                    {(sel.general || []).map((f, i_f) => (
                      <div key={i_f} className="af m-0">
                        <span className="af-label">{f.k}</span>
                        {f.isText ? (
                          <div className="input h-auto min-h-8 py-1.5 text-sm leading-5">{f.v}</div>
                        ) : null}
                        {f.isPills ? (
                          <div className={VBOX + " leading-6"}>
                            {(f.parts || []).map((p, i_p) => (
                              <span key={i_p} className={p.cls}>{p.t}</span>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </>
                ) : null}
                {tabStyle ? (
                  <>
                    <div className="af m-0">
                      <span className="af-label">Nền</span>
                      <div className="segmented" role="radiogroup" aria-label="Nền">
                        <button type="button" role="radio" aria-checked="false">Không</button>
                        <button className="on" type="button" role="radio" aria-checked="true">Thẻ</button>
                        <button type="button" role="radio" aria-checked="false">Nhấn mạnh</button>
                      </div>
                    </div>
                    <div className="af m-0">
                      <span className="af-label">Chiều rộng</span>
                      <div className="segmented grid-cols-2" role="radiogroup" aria-label="Chiều rộng">
                        <button className="on" type="button" role="radio" aria-checked="true">Tự động</button>
                        <button type="button" role="radio" aria-checked="false">Toàn khung</button>
                      </div>
                    </div>
                    <div className="af m-0">
                      <span className="af-label">Căn lề</span>
                      <div className="segmented" role="radiogroup" aria-label="Căn lề">
                        <button className="on" type="button" role="radio" aria-checked="true">Trái</button>
                        <button type="button" role="radio" aria-checked="false">Giữa</button>
                        <button type="button" role="radio" aria-checked="false">Phải</button>
                      </div>
                    </div>
                    <div className="af m-0">
                      <span className="af-label">Khoảng cách trên, dưới</span>
                      <div className="segmented" role="radiogroup" aria-label="Khoảng cách">
                        <button type="button" role="radio" aria-checked="false">Nhỏ</button>
                        <button className="on" type="button" role="radio" aria-checked="true">Vừa</button>
                        <button type="button" role="radio" aria-checked="false">Lớn</button>
                      </div>
                    </div>
                  </>
                ) : null}
                {tabVisibility ? (
                  <>
                    <div className="af m-0">
                      <span className="af-label">Ai thấy phần tử này</span>
                      <div className="segmented flex self-start" role="radiogroup" aria-label="Ai thấy">
                        <button type="button" role="radio" aria-checked="false">Mọi người mở được trang</button>
                        <button className="on" type="button" role="radio" aria-checked="true">Theo vai trò</button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-sm"><span className="text-muted">Cho phép</span><Badge tone="info">Mọi vai trò, trừ…</Badge></div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted">Trừ</span>
                        <span className="flex flex-wrap gap-1">
                          <Badge>Cộng tác viên</Badge>
                          <Badge>Thực tập sinh</Badge>
                        </span>
                      </div>
                    </div>
                    <div className="af m-0">
                      <span className="af-label-row">
                        <span className="af-label">Chỉ hiện khi</span>
                        <HelpTip>Điều kiện hiển thị không thay cho phân quyền dữ liệu.</HelpTip>
                      </span>
                      <div className="input h-auto py-1.5 font-mono text-xs leading-5">get('data_source.Phòng.Tình trạng') != 'Bảo trì'</div>
                    </div>
                    <label className="setting-row p-0 hover:bg-transparent">
                      <span><b className="text-sm">Xem thử như phòng đang bảo trì</b><small>Đổi giá trị mẫu để kiểm tra điều kiện</small></span>
                      <input className="switch" type="checkbox" checked={maint} onChange={toggleMaint} />
                    </label>
                  </>
                ) : null}
                {tabEvents ? (
                  <>
                    {sel.hasEvents ? (
                      <>
                        <div className="flex flex-col items-start gap-1">
                          <b className="text-sm font-semibold text-strong">{sel.eventName}</b>
                          <Badge>3 hành động · chạy lần lượt</Badge>
                        </div>
                        <ol className="m-0 p-0 list-none flex flex-col">
                          <li className="grid grid-cols-[20px_minmax(0,1fr)] gap-2.5 pb-4 relative before:content-[''] before:absolute before:left-2.5 before:top-6 before:bottom-1 before:w-px before:bg-line">
                            <span className="w-5 h-5 rounded-full bg-primary-100 text-primary text-xs font-semibold inline-flex items-center justify-center tabular-nums">1</span>
                            <div className="flex flex-col gap-1.5">
                              <b className={ACT_H}>Tạo dòng</b>
                              <div className={KV}><span className="text-muted text-xs">Bảng</span><span>Lịch đặt phòng</span></div>
                              <div className={KV}><span className="text-muted text-xs">Phòng</span><span className={VBOX}><span className={PILL}>Tham số trang › ma</span></span></div>
                              <div className={KV}><span className="text-muted text-xs">Ngày, khung giờ</span><span className={VBOX}><span className={PILL}>Biểu mẫu › Ngày</span><span className={PILL}>Khung giờ</span></span></div>
                              <div className={KV}><span className="text-muted text-xs">Người đặt</span><span className={VBOX}><span className={PILL}>Người dùng hiện tại</span></span></div>
                            </div>
                          </li>
                          <li className="grid grid-cols-[20px_minmax(0,1fr)] gap-2.5 pb-4 relative before:content-[''] before:absolute before:left-2.5 before:top-6 before:bottom-1 before:w-px before:bg-line">
                            <span className="w-5 h-5 rounded-full bg-primary-100 text-primary text-xs font-semibold inline-flex items-center justify-center tabular-nums">2</span>
                            <div className="flex flex-col gap-0.5"><b className={ACT_H}>Hiện thông báo</b><span className="text-sm text-subtle">“Đã đặt phòng họp 3A chiều 08/12”</span></div>
                          </li>
                          <li className="grid grid-cols-[20px_minmax(0,1fr)] gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-primary-100 text-primary text-xs font-semibold inline-flex items-center justify-center tabular-nums">3</span>
                            <div className="flex flex-col gap-0.5"><b className={ACT_H}>Làm mới nguồn dữ liệu</b><span className="text-sm text-subtle">Lịch đặt của phòng</span></div>
                          </li>
                        </ol>
                        <button className="btn ghost sm self-start -ml-2.5" type="button"><Icon d={IC.plus} />Thêm hành động</button>
                      </>
                    ) : null}
                    {sel.noEvents ? (
                      <EmptyState icon={I.bolt} title="Phần tử này không có sự kiện">Chọn nút hoặc khung biểu mẫu để gắn hành động.</EmptyState>
                    ) : null}
                  </>
                ) : null}
              </div>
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
