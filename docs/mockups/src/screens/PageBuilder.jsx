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
  layers: "M12 3 3 8l9 5 9-5zM3 13l9 5 9-5M3 18l9 5 9-5",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6",
  braces: "M8 4c-2 0-3 1-3 3v2c0 1-1 2-2 2 1 0 2 1 2 2v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1 1 2 2 2-1 0-2 1-2 2v2c0 2-1 3-3 3",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  desk: "M3 5h18v11H3zM8 20h8M12 16v4",
  tab: "M6 3h12v18H6zM11 18h2",
  phone: "M8 3h8v18H8zM11 18h2"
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
const HB = 'inline-flex gap-1.5 items-center py-1.75 px-2.75 border-0 rounded-[10px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] cursor-pointer';
const HB_OFF = 'bg-transparent hover:bg-bg text-fg';
const HB_ON = 'bg-[#f2f5fc] text-primary font-semibold';
const DEV_BTN = 'w-9.5 h-8 border-0 cursor-pointer inline-flex items-center justify-center';
const POP = 'absolute top-13 border border-line-strong rounded-[14px] bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3 flex flex-col gap-2 z-[5]';
const PE = 'relative border-[1.5px] rounded-[10px] cursor-pointer';
const ETOOL = 'absolute -top-7.5 -left-px flex gap-0.5 bg-primary text-white rounded-[8px_8px_8px_0] py-0.75 px-1.5 text-[12px] z-[3] whitespace-nowrap items-center [&>span]:px-1 [&>span]:opacity-95';
const INS = "flex items-center gap-2 h-4 my-0.5 mx-0 opacity-80 before:content-[''] before:flex-1 before:h-px before:bg-[#d5dbe6] after:content-[''] after:flex-1 after:h-px after:bg-[#d5dbe6]";
const INS_BTN = 'w-4.5 h-4.5 rounded-full border border-[#c9d0dc] bg-white text-muted text-[12px] leading-[14px] p-0 cursor-pointer';
const PILL = 'inline-flex items-center py-px px-2 rounded-full bg-[#e8edf8] text-primary text-[12px] font-medium whitespace-nowrap';
const ACT_H = 'flex gap-2 items-center font-semibold text-[13px] text-strong';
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
  Object.keys(ELS).forEach((k) => { el[k] = { on: k === sel, cls: PE + (k === sel ? ' border-primary' : ' border-transparent hover:border-[#b9c6e4] hover:border-dashed') + (k === 'button' ? '' : ' py-1.5 px-2'), pick: () => setState({ sel: k, pop: null }) }; });
  const e = ELS[sel];
  return {
    nav: NAV,
    hitems: HITEMS.map(([id, label, ic]) => ({ label, d: I[ic], on: pop === id, cls: HB + ' ' + (pop === id ? HB_ON : HB_OFF + ' [font-weight:inherit]'), pick: () => setState({ pop: pop === id ? null : id }) })),
    devices: DEVICES.map(([id, label, ic]) => ({ label, d: I[ic], on: id === dev, cls: DEV_BTN + (id === dev ? ' bg-[#f2f5fc] text-primary' : ' bg-white text-muted'), pick: () => setState({ dev: id }) })),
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
    tabs: [['general', 'Chung'], ['style', 'Kiểu dáng'], ['visibility', 'Hiển thị'], ['events', 'Sự kiện']].map(([id, label]) => ({ label, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id }) })),
    tabGeneral: tab === 'general', tabStyle: tab === 'style', tabVisibility: tab === 'visibility', tabEvents: tab === 'events',
    maint, toggleMaint: () => setState({ maint: !maint }),
    showForm: !maint, hideForm: maint
  };
}

export default function PageBuilder() {
  const { nav, hitems, devices, togglePublish, popPublish, popElements, openAdd, popData, popVars, popSettings, openModes, openAll, openPick, openWho, closePop, popAdd, addCats, frameW, el, colsTpl, showForm, hideForm, sel, tabs, tabGeneral, tabStyle, tabVisibility, maint, toggleMaint, tabEvents } = usePageBuilder();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <header className="page-head mb-0">
            <div>
              <p className="eyebrow">Phòng Tổng hợp › Trang của đơn vị › Gói Đặt phòng họp</p>
              <h1 className="flex gap-2.5 items-center">Trình dựng trang <span className="chip chip-warn text-[12px]">Có thay đổi chưa xuất bản</span></h1>
              <p className="sub">Lưu tự động lúc 09:42 · Xuất bản lần cuối 02/12 bởi Phạm Thu Hà</p>
            </div>
          </header>
          <div className="flex gap-1 items-center p-1.5 border border-line rounded-[14px] bg-white relative" role="toolbar" aria-label="Thanh công cụ trình dựng">
            <button className={`${HB} ${HB_OFF} font-semibold`} type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
              </svg>
              Trang: Chi tiết phòng họp
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {" "}
            <span className="w-px h-5.5 bg-line my-0 mx-1" />
            {" "}
            {(hitems || []).map((h, i_h) => (
              <button key={i_h} className={h.cls} type="button" onClick={h.pick} aria-expanded={h.on}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={h.d} />
                </svg>
                {h.label}
              </button>
            ))}
            {" "}
            <span className="grow" />
            <div className="inline-flex border border-line-strong rounded-[10px] overflow-hidden" role="radiogroup" aria-label="Khổ màn hình">
              {(devices || []).map((d, i_d) => (
                <button key={i_d} className={d.cls} type="button" onClick={d.pick} role="radio" aria-checked={d.on} aria-label={d.label}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={d.d} />
                  </svg>
                </button>
              ))}
            </div>
            <span className="grow" />
            {" "}
            <button className="btn sm" type="button">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
              </svg>
              Xem trước
            </button>
            {" "}
            <button className="btn sm primary" type="button" onClick={togglePublish} aria-expanded={popPublish}>Xuất bản cho…</button>
            {popElements ? (
              <div className={`${POP} w-85 left-50`} role="dialog" aria-label="Phần tử">
                <label className="search">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                  </svg>
                  <input className="input" placeholder="Tìm phần tử…" aria-label="Tìm phần tử" />
                </label>
                <div className="text-[13px] leading-[1.9]">
                  <div>▾ Phần đầu chung <small>(mọi trang)</small></div>
                  <div className="pl-3.5">Thanh menu</div>
                  <div>Tiêu đề</div>
                  <div>Văn bản</div>
                  <div>▾ Cột (2)</div>
                  <div className="pl-3.5">Bảng · Lịch đặt tuần này</div>
                  <div className="pl-3.5">▾ Khung biểu mẫu · Đặt phòng này</div>
                  <div className="pl-7">Chọn ngày</div>
                  <div className="pl-7">Lựa chọn · Khung giờ</div>
                  <div className="pl-7">Ô nhập chữ · Nội dung</div>
                  <div className="pl-7 text-primary font-semibold">Nút · Đặt phòng</div>
                  <div>▸ Phần cuối chung</div>
                </div>
                <button className="btn sm" type="button" onClick={openAdd}>+ Thêm phần tử</button>
              </div>
            ) : null}
            {popData ? (
              <div className={`${POP} left-72.5 w-90`} role="dialog" aria-label="Nguồn dữ liệu">
                <div className="nav-label p-0">Dùng chung mọi trang</div>
                <p className="small muted -mt-1 mb-0 mx-0">Lấy một lần khi mở ứng dụng.</p>
                <div className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1.5 bg-white">
                  <div className={ACT_H}>Danh mục phòng <span className="chip chip-plain ml-auto text-[11px]">Tìm dòng</span></div>
                  <small>Bảng Danh mục phòng họp · bỏ phòng Ngừng dùng</small>
                </div>
                <div className="nav-label pt-1.5 pb-0 px-0">Riêng trang này</div>
                <p className="small muted -mt-1 mb-0 mx-0">Lấy khi người dùng mở trang.</p>
                <div className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1.5 bg-white">
                  <div className={ACT_H}>Phòng <span className="chip chip-plain ml-auto text-[11px]">Đọc một dòng</span></div>
                  <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]"><span className="muted">Bảng</span><span>Danh mục phòng họp</span></div>
                  <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]">
                    <span className="muted">Mã dòng</span>
                    <span className="py-0.5 px-2 leading-[1.8] border border-line-strong rounded-[10px] text-[13px] bg-white"><span className={PILL}>Tham số trang › ma</span></span>
                  </div>
                </div>
                <div className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1.5 bg-white">
                  <div className={ACT_H}>Lịch đặt của phòng <span className="chip chip-plain ml-auto text-[11px]">Tìm dòng</span></div>
                  <small>Bảng Lịch đặt phòng · Phòng = tham số ma · tuần này</small>
                </div>
                <div className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1.5 bg-white">
                  <div className={ACT_H}>Lịch công tác <span className="chip chip-info ml-auto text-[11px]">Gọi API đã khai</span></div>
                  <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]"><span className="muted">Dịch vụ</span><span>Lịch công tác tuần</span></div>
                  <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]">
                    <span className="muted">room</span>
                    <span className="py-0.5 px-2 leading-[1.8] border border-line-strong rounded-[10px] text-[13px] bg-white"><span className={PILL}>Tham số trang › ma</span></span>
                  </div>
                  <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]"><span className="muted">from, to</span><span>Tuần này</span></div>
                </div>
                <button className="btn sm" type="button">+ Thêm nguồn dữ liệu</button>
              </div>
            ) : null}
            {popVars ? (
              <div className={`${POP} w-85 left-92.5`} role="dialog" aria-label="Biến">
                <p className="small m-0">Biến dùng trong mọi ô công thức của trang. Giá trị mẫu theo phần xem trước.</p>
                <div className="text-[13px] leading-[1.9]">
                  <div>▾ <b>Tham số trang</b></div>
                  <div className="pl-3.5"><span className={PILL}>ma</span> = P3A</div>
                  <div>▾ <b>Người dùng hiện tại</b></div>
                  <div className="pl-3.5">
                    <span className={PILL}>Tên</span>
                    {" "}
                    <span className={PILL}>Đơn vị</span>
                    {" "}
                    <span className={PILL}>Vai trò</span>
                    {" "}
                    <span className={PILL}>Trưởng đơn vị</span>
                  </div>
                  <div>▾ <b>Dữ liệu biểu mẫu</b></div>
                  <div className="pl-3.5"><span className={PILL}>Ngày</span> <span className={PILL}>Khung giờ</span> <span className={PILL}>Nội dung</span></div>
                  <div>▸ <b>Nguồn dữ liệu</b> <small>4</small></div>
                </div>
              </div>
            ) : null}
            {popSettings ? (
              <div className={`${POP} left-112.5 w-90`} role="dialog" aria-label="Cài đặt trang">
                <div className="af m-0">
                  <span className="af-label">Tên trang</span>
                  <input className="input" defaultValue="Chi tiết phòng họp" aria-label="Tên trang" readOnly />
                </div>
                <div className="af m-0">
                  <span className="af-label">Đường dẫn</span>
                  <input className="input mono font-mono" defaultValue="/phong-hop/:ma" aria-label="Đường dẫn" readOnly />
                </div>
                <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]"><span className="muted">Tham số</span><span><span className={PILL}>ma</span> văn bản · bắt buộc</span></div>
                <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]"><span className="muted">Tham số truy vấn</span><span><span className={PILL}>ngay</span> ngày · tùy chọn</span></div>
                <div className="af m-0">
                  <span className="af-label">Ai mở được trang</span>
                  <div className="segmented two max-w-none" role="radiogroup" aria-label="Ai mở được trang">
                    {(openModes || []).map((o, i_o) => (
                      <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </div>
                {openAll ? (
                  <p className="small muted -mt-0.5 mb-0 mx-0">Mọi người ở đơn vị được giao gói Đặt phòng họp.</p>
                ) : null}
                {openPick ? (
                  <div className="pl-chips gap-1.5 items-center">
                    {(openWho || []).map((w, i_w) => (
                      <span key={i_w} className="chip chip-plain">{w} ✕</span>
                    ))}
                    <button className="link text-[13px]" type="button">+ Thêm vai trò, đơn vị</button>
                  </div>
                ) : null}
                <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]"><span className="muted">Hiện trong menu</span><span>Ứng dụng › Đặt phòng họp</span></div>
              </div>
            ) : null}
            {popPublish ? (
              <div className={`${POP} right-1.5 w-100`} role="dialog" aria-label="Xuất bản cho…">
                <div className="row-between">
                  <b className="text-[14px] text-strong">Xuất bản “Chi tiết phòng họp”</b>
                  <button className="icon-btn w-7 h-7" type="button" aria-label="Đóng" onClick={closePop}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <div className="af m-0">
                  <span className="af-label">Ai mở được trang</span>
                  <div className="segmented two max-w-none" role="radiogroup" aria-label="Ai mở được trang">
                    {(openModes || []).map((o, i_o) => (
                      <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </div>
                {openAll ? (
                  <p className="small muted -mt-0.5 mb-0 mx-0">Mọi người ở đơn vị được giao gói Đặt phòng họp.</p>
                ) : null}
                {openPick ? (
                  <div className="pl-chips gap-1.5 items-center">
                    {(openWho || []).map((w, i_w) => (
                      <span key={i_w} className="chip chip-plain">{w} ✕</span>
                    ))}
                    <button className="link text-[13px]" type="button">+ Thêm vai trò, đơn vị</button>
                  </div>
                ) : null}
                <p className="small muted m-0">Đây là quyền mở trang trong Cài đặt trang: đổi ở đây là đổi ở đó.</p>
                <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]"><span className="muted">Trong menu</span><span>Ứng dụng › Đặt phòng họp</span></div>
                <p className="small muted m-0">Bản đang dùng (xuất bản 02/12) được lưu thành ảnh chụp, khôi phục được trong 30 ngày.</p>
                <div className="row-between justify-end gap-2">
                  <button className="btn sm" type="button" onClick={closePop}>Hủy</button>
                  <button className="btn sm primary" type="button" onClick={closePop}>Xuất bản</button>
                </div>
              </div>
            ) : null}
            {popAdd ? (
              <div className={`${POP} left-50 w-105`} role="dialog" aria-label="Thêm phần tử">
                <div className="row-between">
                  <b className="text-[14px] text-strong">Thêm phần tử</b>
                  <button className="icon-btn w-7 h-7" type="button" aria-label="Đóng" onClick={closePop}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <label className="search">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                  </svg>
                  <input className="input" placeholder="Tìm phần tử…" aria-label="Tìm phần tử để thêm" />
                </label>
                {(addCats || []).map((c, i_c) => (
                  <Fragment key={i_c}>
                    <div className="nav-label pt-0.5 pb-0 px-0">{c.label}</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(c.items || []).map((x, i_x) => (
                        <span key={i_x} className="border border-line rounded-[10px] py-2 px-1.5 text-[12px] text-center bg-white">{x}</span>
                      ))}
                    </div>
                  </Fragment>
                ))}
              </div>
            ) : null}
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_348px] gap-4 items-start">
            <div className="border border-line rounded-2xl bg-[#eef0f4] p-4.5 flex justify-center min-h-190">
              <div className="bg-bg rounded-xl [box-shadow:0_4px_24px_rgb(16_24_40_/_.10)] overflow-hidden w-full [transition:max-width_.2s]" style={{ maxWidth: `${frameW}` }}>
                <div className="text-[10.5px] tracking-[.08em] text-[#9aa1ad] font-semibold py-1 px-3.5">PHẦN ĐẦU CHUNG</div>
                <div className="py-0 px-2.5">
                  <div className={el.menu.cls} onClick={el.menu.pick}>
                    {el.menu.on ? (
                      <div className={ETOOL}><span>⋮⋮</span><span>↑</span><span>↓</span><span>Chọn cha</span><span>⧉</span><span>✕</span></div>
                    ) : null}
                    <div className="flex gap-4.5 items-center py-2 px-1.5 text-[13.5px] flex-wrap">
                      <b className="wordmark text-[16px]">Đặt phòng họp</b>
                      <a className="font-semibold" href="#">Danh mục phòng họp</a>
                      <a href="#">Lịch đặt phòng</a>
                      <a href="#">Lượt đặt của tôi</a>
                    </div>
                  </div>
                </div>
                <div className="pt-2.5 pb-1.5 px-6 flex flex-col">
                  <div className={INS}><button className={INS_BTN} type="button" onClick={openAdd} aria-label="Chèn phần tử">+</button></div>
                  <div className={el.heading.cls} onClick={el.heading.pick}>
                    {el.heading.on ? (
                      <div className={ETOOL}><span>⋮⋮</span><span>↑</span><span>↓</span><span>⧉</span><span>✕</span></div>
                    ) : null}
                    <span className="absolute right-2 -top-2.25 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted">Tiêu đề · công thức</span>
                    <h2 className="text-[24px] m-0">Phòng họp 3A</h2>
                  </div>
                  <div className={INS}><button className={INS_BTN} type="button" onClick={openAdd} aria-label="Chèn phần tử">+</button></div>
                  <div className={el.text.cls} onClick={el.text.pick}>
                    {el.text.on ? (
                      <div className={ETOOL}><span>⋮⋮</span><span>↑</span><span>↓</span><span>⧉</span><span>✕</span></div>
                    ) : null}
                    <p className="m-0 text-muted">Tầng 3 · 12 chỗ · Họp trực tuyến, Màn hình · Phụ trách: Đỗ Văn Long</p>
                  </div>
                  <div className={INS}><button className={INS_BTN} type="button" onClick={openAdd} aria-label="Chèn phần tử">+</button></div>
                  <div className="relative border border-dashed border-[#d5dbe6] rounded-xl p-2.5">
                    <span className="right-auto left-2 absolute -top-2.25 text-[10.5px] bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted">Cột (2)</span>
                    <div className="grid gap-3.5 items-start" style={{ gridTemplateColumns: `${colsTpl}` }}>
                      <div className={el.table.cls} onClick={el.table.pick}>
                        {el.table.on ? (
                          <div className={ETOOL}><span>⋮⋮</span><span>←</span><span>→</span><span>Chọn cha</span><span>⧉</span><span>✕</span></div>
                        ) : null}
                        <b className="text-[14px] text-strong">Lịch đặt tuần này</b>
                        <div className="card table-card mt-2">
                          <div className="table-wrap">
                            <table className="table small">
                              <thead><tr><th>Ngày</th><th>Giờ</th><th>Nội dung</th></tr></thead>
                              <tbody>
                                <tr><td>T2 07/12</td><td>08:00–09:00</td><td>Giao ban tuần phòng PTPM</td></tr>
                                <tr><td>T4 09/12</td><td>13:30–15:00</td><td>Họp triển khai phần mềm HRM</td></tr>
                                <tr><td>T5 10/12</td><td>14:00–15:00</td><td>Phỏng vấn ứng viên</td></tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                      <div className="relative border border-dashed border-[#d5dbe6] rounded-xl p-3 bg-white">
                        <button className="cursor-pointer [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[10.5px] absolute right-2 -top-2.25 bg-white border border-line-strong rounded-full py-0 px-1.5 text-muted" type="button" onClick={el.form.pick}>
                          Khung biểu mẫu
                        </button>
                        {el.form.on ? (
                          <div className={ETOOL}><span>⋮⋮</span><span>←</span><span>→</span><span>⧉</span><span>✕</span></div>
                        ) : null}
                        <b className="text-[14px] text-strong">Đặt phòng này</b>
                        {showForm ? (
                          <div className="flex flex-col gap-2 mt-2">
                            <div className="af m-0">
                              <span className="af-label">Ngày</span>
                              <input className="input" defaultValue="08/12/2026" aria-label="Ngày" readOnly />
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Khung giờ</span>
                              <div className="segmented" role="radiogroup" aria-label="Khung giờ">
                                <button type="button" role="radio" aria-checked="false">Sáng</button>
                                <button className="on" type="button" role="radio" aria-checked="true">Chiều</button>
                              </div>
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Nội dung</span>
                              <input className="input" defaultValue="Họp nhóm dự án" aria-label="Nội dung" readOnly />
                            </div>
                            <div className={`${el.button.cls} p-1 self-start`} onClick={el.button.pick}>
                              {el.button.on ? (
                                <div className={ETOOL}><span>⋮⋮</span><span>↑</span><span>↓</span><span>Chọn cha</span><span>⧉</span><span>✕</span></div>
                              ) : null}
                              <span className="btn primary pointer-events-none">Đặt phòng</span>
                            </div>
                          </div>
                        ) : null}
                        {hideForm ? (
                          <p className="small muted mt-2 mb-0 mx-0">Phòng đang bảo trì: khung này đang ẩn theo điều kiện hiển thị.</p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className={INS}><button className={INS_BTN} type="button" onClick={openAdd} aria-label="Chèn phần tử">+</button></div>
                </div>
                <div className="pb-2.5 text-[10.5px] tracking-[.08em] text-[#9aa1ad] font-semibold py-1 px-3.5">PHẦN CUỐI CHUNG</div>
              </div>
            </div>
            <aside className="card flex flex-col gap-3.5" aria-label="Thuộc tính phần tử">
              <div><small>Phần tử đang chọn</small><h3 className="mt-0.5 mb-0 mx-0">{sel.name}</h3></div>
              <div className="tabs">
                {(tabs || []).map((t, i_t) => (
                  <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}</button>
                ))}
              </div>
              {tabGeneral ? (
                <>
                  {(sel.general || []).map((f, i_f) => (
                    <div key={i_f} className="af m-0">
                      <span className="af-label">{f.k}</span>
                      {f.isText ? (
                        <div className="border border-line-strong rounded-[10px] py-1.75 px-2.5 text-[13px] leading-[2] bg-white">{f.v}</div>
                      ) : null}
                      {f.isPills ? (
                        <div className="border border-line-strong rounded-[10px] py-1.75 px-2.5 text-[13px] leading-[2] bg-white">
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
                    <div className="segmented" role="radiogroup" aria-label="Chiều rộng">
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
                    <div className="segmented" role="radiogroup" aria-label="Ai thấy">
                      <button type="button" role="radio" aria-checked="false">Mọi người mở được trang</button>
                      <button className="on" type="button" role="radio" aria-checked="true">Theo vai trò</button>
                    </div>
                  </div>
                  <div className="pl-list">
                    <div className="row-between"><span className="small">Cho phép</span><span className="chip chip-info">Mọi vai trò, trừ…</span></div>
                    <div className="row-between">
                      <span className="small">Trừ</span>
                      <span className="pl-chips gap-1">
                        <span className="chip chip-plain">Cộng tác viên</span>
                        <span className="chip chip-plain">Thực tập sinh</span>
                      </span>
                    </div>
                  </div>
                  <div className="af m-0">
                    <span className="af-label">Chỉ hiện khi</span>
                    <div className="mono text-[12px] leading-[1.6] font-mono border border-line-strong rounded-[10px] py-1.75 px-2.5 bg-white">get('data_source.Phòng.Tình trạng') != 'Bảo trì'</div>
                  </div>
                  <label className="setting-row py-1 px-0">
                    <span><b>Xem thử như phòng đang bảo trì</b><small>Đổi giá trị mẫu để kiểm tra điều kiện</small></span>
                    <input className="switch" type="checkbox" checked={maint} onChange={toggleMaint} />
                  </label>
                  <p className="small muted m-0">Điều kiện hiển thị không thay cho phân quyền dữ liệu.</p>
                </>
              ) : null}
              {tabEvents ? (
                <>
                  {sel.hasEvents ? (
                    <>
                      <div className="row-between">
                        <b className="text-[13.5px] text-strong">{sel.eventName}</b>
                        <span className="chip chip-plain">3 hành động · chạy lần lượt</span>
                      </div>
                      <div className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1.5 bg-white">
                        <div className={ACT_H}><i className="not-italic w-5 h-5 rounded-full bg-[#e8edf8] text-primary text-[11px] font-bold inline-flex items-center justify-center">1</i>Tạo dòng</div>
                        <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]"><span className="muted">Bảng</span><span>Lịch đặt phòng</span></div>
                        <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]">
                          <span className="muted">Phòng</span>
                          <span className="py-0.5 px-2 leading-[1.8] border border-line-strong rounded-[10px] text-[13px] bg-white"><span className={PILL}>Tham số trang › ma</span></span>
                        </div>
                        <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]">
                          <span className="muted">Ngày, khung giờ</span>
                          <span className="py-0.5 px-2 leading-[1.8] border border-line-strong rounded-[10px] text-[13px] bg-white">
                            <span className={PILL}>Biểu mẫu › Ngày</span>
                            {" "}
                            <span className={PILL}>Khung giờ</span>
                          </span>
                        </div>
                        <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-1.5 items-center text-[12.5px]">
                          <span className="muted">Người đặt</span>
                          <span className="py-0.5 px-2 leading-[1.8] border border-line-strong rounded-[10px] text-[13px] bg-white"><span className={PILL}>Người dùng hiện tại</span></span>
                        </div>
                      </div>
                      <div className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1.5 bg-white"><div className={ACT_H}><i className="not-italic w-5 h-5 rounded-full bg-[#e8edf8] text-primary text-[11px] font-bold inline-flex items-center justify-center">2</i>Hiện thông báo</div><small>“Đã đặt phòng họp 3A chiều 08/12”</small></div>
                      <div className="border border-line rounded-xl py-2.5 px-3 flex flex-col gap-1.5 bg-white"><div className={ACT_H}><i className="not-italic w-5 h-5 rounded-full bg-[#e8edf8] text-primary text-[11px] font-bold inline-flex items-center justify-center">3</i>Làm mới nguồn dữ liệu</div><small>Lịch đặt của phòng</small></div>
                      <button className="link text-[13px] self-start" type="button">+ Thêm hành động</button>
                      {" "}
                    </>
                  ) : null}
                  {sel.noEvents ? (
                    <p className="small muted m-0">Phần tử này không có sự kiện. Chọn nút hoặc khung biểu mẫu để gắn hành động.</p>
                  ) : null}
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
