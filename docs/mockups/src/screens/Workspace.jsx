import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  hash: "M5 9h14M5 15h14M10 4 8 20M16 4l-2 16",
  bars: "M5 20V10M12 20V4M19 20v-7",
  pie: "M12 3a9 9 0 1 0 9 9h-9z M14 3.3A9 9 0 0 1 20.7 10H14z",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  filter: "M4 5h16l-6 8v6l-4-2v-4z",
  pack: "M12 3 3 8l9 5 9-5zM3 8v8l9 5 9-5V8",
  sliders: "M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4",
  done: "M5 12.5 10 17l9-10"
};
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === 'home' ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('access', 'Quyền truy cập', 'key'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file'), it('gv', 'Giao việc', 'task', '#/GvInterface')] }
];
const R = (a, b, c, cls) => ({ a, b, c, cls });
const PAST = 'chip chip-plain', OK = 'chip chip-ok', NOWC = 'chip chip-info';
const MEET = [
  { r: ['week', 'month'], row: R('Giao ban tuần phòng PTPM', 'T2 30/11 · 08:00 · Phòng họp 3A', 'Đã diễn ra', PAST) },
  { r: ['week', 'month'], row: R('Phỏng vấn ứng viên lập trình', 'T4 02/12 · 09:00 · Phòng họp 2B', 'Đã diễn ra', PAST) },
  { r: ['today', 'week', 'month'], row: R('Họp nhanh dự án HRM', 'T6 04/12 · 15:00 · Phòng họp 2B', 'Hôm nay', NOWC) },
  { r: ['month'], row: R('Giao ban tuần phòng PTPM', 'T2 07/12 · 08:00 · Phòng họp 3A', 'Đã xác nhận', OK) },
  { r: ['month'], row: R('Họp triển khai phần mềm HRM', 'T4 09/12 · 13:30 · Phòng họp 3A', 'Đã xác nhận', OK) },
  { r: ['month'], row: R('Tổng kết tháng 12', 'T6 11/12 · 15:00 · Hội trường', 'Đã xác nhận', OK) }
];
const W = [
  { id: 'leave', kind: 'Số tổng hợp', type: 'sum', span: 2, title: 'Phép năm còn lại', desc: 'Định mức 14 · đã dùng 5 · hạn 31/03/2027', value: '9', unit: 'ngày', src: 'Dịch vụ Phép năm của tôi',
    data: [['Dịch vụ', 'Phép năm của tôi · tổng hợp dòng'], ['Bộ dữ liệu', 'Tổng hợp phép (đồng bộ từ CSDL nhân sự)'], ['Trường', 'Số ngày còn'], ['Tóm tắt', 'Tổng']], filters: ['Người = tôi', 'Năm = năm nay'] },
  { id: 'req', kind: 'Số tổng hợp', type: 'sum', span: 2, title: 'Hồ sơ chờ duyệt', desc: 'Hồ sơ bạn đã gửi, đang chờ người duyệt', value: '1', unit: 'hồ sơ', src: 'Dịch vụ Hồ sơ của tôi',
    data: [['Dịch vụ', 'Hồ sơ của tôi · tổng hợp dòng'], ['Tóm tắt', 'Đếm dòng']], filters: ['Trạng thái = Chờ duyệt'] },
  { id: 'sd', kind: 'Số tổng hợp', type: 'sum', span: 2, title: 'Yêu cầu hỗ trợ đang mở', desc: 'SD-20419 · Cấp lại mật khẩu VPN', value: '1', unit: 'phiếu', src: 'Dịch vụ Phiếu hỗ trợ của tôi',
    data: [['Dịch vụ', 'Phiếu hỗ trợ của tôi · tổng hợp dòng'], ['Bộ dữ liệu', 'Phiếu hỗ trợ (bản ghi plugin ServiceDesk)'], ['Tóm tắt', 'Đếm dòng']], filters: ['Người gửi = tôi', 'Trạng thái ≠ Đã xong'] },
  { id: 'notice', kind: 'Danh sách', type: 'list', span: 3, title: 'Thông báo của đơn vị', desc: 'Tin còn hiệu lực của Phòng PTPM và toàn công ty', locked: true, tag: 'Đơn vị ghim', tagCls: 'chip chip-info', src: 'Dịch vụ Thông báo đang hiệu lực',
    rows: [R('Bảo trì máy chủ tối thứ Bảy', '05/12 · 22:00–02:00', 'Quan trọng', 'chip chip-warn'), R('Nộp kế hoạch nghỉ Tết trước 15/12', 'Phòng Tổng hợp', 'Nhắc hạn', PAST), R('Chào mừng 3 thành viên mới', 'Phòng PTPM', 'Tin', PAST)],
    data: [['Dịch vụ', 'Thông báo đang hiệu lực · tìm dòng'], ['Bộ dữ liệu', 'Thông báo đơn vị'], ['Cột hiện', 'Tiêu đề · Thời gian · Mức độ']], filters: ['Đơn vị = Phòng PTPM hoặc Toàn công ty'] },
  { id: 'week', kind: 'Danh sách', type: 'list', span: 3, title: 'Lịch tuần này', desc: 'Cuộc họp bạn tham dự, 30/11 – 06/12', locked: true, tag: 'Đơn vị ghim', tagCls: 'chip chip-info', src: 'Dịch vụ Lịch công tác tuần',
    rows: [R('Giao ban tuần phòng PTPM', 'T2 30/11 · 08:00 · Phòng họp 3A', 'Đã diễn ra', PAST), R('Họp nhanh dự án HRM', 'T6 04/12 · 15:00 · Phòng họp 2B', 'Hôm nay', NOWC)],
    data: [['Dịch vụ', 'Lịch công tác tuần · gọi API đã khai'], ['Tham số truyền vào', 'from, to = tuần này · room để trống'], ['Cột hiện', 'Nội dung · Thời gian · Phòng']], filters: ['Người tham dự chứa tôi'] },
  { id: 'chart', kind: 'Biểu đồ', type: 'chart', span: 4, title: 'Giờ làm 7 ngày làm việc gần nhất', desc: 'Hôm nay đang tính tới 12:00', src: 'Dịch vụ Giờ làm theo ngày · nhóm theo Ngày · Tổng Giờ làm',
    data: [['Dịch vụ', 'Giờ làm theo ngày · tổng hợp dòng'], ['Bộ dữ liệu', 'Chấm công (đồng bộ từ CSDL nhân sự)'], ['Kiểu biểu đồ', 'Cột'], ['Nhóm theo', 'Ngày'], ['Chuỗi', 'Tổng · Giờ làm']], filters: ['Người = tôi', '7 ngày làm việc gần nhất'] },
  { id: 'cal', kind: 'Lịch', type: 'cal', span: 2, title: 'Tháng 12/2026', desc: 'Ngày bạn có họp hoặc đi công tác', src: 'Dịch vụ Lịch họp và công tác',
    data: [['Dịch vụ', 'Lịch họp và công tác · dịch vụ gộp'], ['Gộp từ', 'Lịch đặt phòng họp · Lịch công tác tuần'], ['Tham số truyền vào', 'from, to = tháng đang xem'], ['Trường ngày', 'Bắt đầu · Kết thúc']], filters: ['Người tham dự chứa tôi'] },
  { id: 'meet', kind: 'Danh sách', type: 'list', span: 3, title: 'Lịch họp của phòng', desc: 'Cuộc họp có Phòng PTPM tham dự', meet: true, src: 'Dịch vụ Lịch công tác tuần · sắp theo thời gian', pf: true,
    data: [['Dịch vụ', 'Lịch công tác tuần · gọi API đã khai'], ['Tham số truyền vào', 'from, to = bộ lọc trang “Thời gian” · room để trống'], ['Cột hiện', 'Nội dung · Thời gian · Phòng'], ['Sắp xếp', 'Thời gian tăng dần'], ['Số dòng', 'Tối đa 5']], filters: ['Đơn vị tham dự chứa Phòng PTPM'] }
];
const BARS = [['T5 26/11', 8.0], ['T6 27/11', 8.0], ['T2 30/11', 8.5], ['T3 01/12', 7.5], ['T4 02/12', 8.0], ['T5 03/12', 9.0], ['T6 04/12', 3.5]];
const EV = { 4: 'ev', 7: 'ev', 9: 'ev', 11: 'ev', 15: 'ct', 16: 'ct', 18: 'ev' };
const DAYS = [{ n: 30, other: true }].concat(Array.from({ length: 31 }, (_, i) => ({ n: i + 1 }))).concat([1, 2, 3].map((n) => ({ n, other: true })));
const CATALOG = [
  { label: 'Tiện ích', items: [
    { name: 'Số tổng hợp', desc: 'Một con số tóm tắt một trường', d: I.hash },
    { name: 'Biểu đồ', desc: 'Cột hoặc đường, nhóm theo một trường', d: I.bars },
    { name: 'Biểu đồ tròn', desc: 'Tỉ lệ theo nhóm', d: I.pie },
    { name: 'Danh sách', desc: 'Dòng lấy từ một dịch vụ', d: I.list },
    { name: 'Lịch', desc: 'Ngày lấy từ một dịch vụ', d: I.cal },
    { name: 'Từ gói được giao', desc: 'Phòng họp trống lúc này, Việc của tôi…', d: I.pack }
  ] },
  { label: 'Bộ lọc', items: [
    { name: 'Lọc theo giá trị', desc: 'Thu hẹp các tiện ích khác theo chữ hoặc lựa chọn', d: I.filter },
    { name: 'Lọc theo ngày', desc: 'Ngày hoặc khoảng ngày cho các tiện ích', d: I.cal },
    { name: 'Lối tắt', desc: 'Nút mở nhanh thủ tục hay dùng', d: I.link }
  ] }
];
// Lớp Tailwind dùng chung của màn.
const WD = 'relative flex flex-col gap-2 p-4 rounded-2xl bg-white min-w-0 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-left';
const WD_CARD = 'border border-line [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)]';
const WD_ED = 'border-[1.5px] border-dashed border-[#c9d0dc] cursor-pointer hover:border-[#8fa5d6] [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)]';
const WD_ON = 'border-2 border-primary cursor-pointer hover:border-[#8fa5d6] [box-shadow:0_0_0_4px_rgb(23_70_162_/_.08)]';
const DAY = { ev: 'bg-[#e8edf8] text-primary font-semibold hover:bg-bg', ct: 'bg-[#fdf1dc] text-[#8a5300] font-semibold hover:bg-bg' };
const RANGES = [['today', 'Hôm nay', '04/12'], ['week', 'Tuần này', '30/11 – 06/12'], ['month', 'Tháng này', '01/12 – 31/12']];

function useWorkspace() {
  const [state, setState] = useMergeState(() => ({}));
  const st = state || {};
  const edit = st.edit !== false;
  const meetSt = st.meet || 'draft';
  const draft = meetSt === 'draft';
  const list = W.filter((w) => !(w.meet && meetSt === 'discarded'));
  const sel = st.sel === undefined ? 'meet' : st.sel;
  const add = !!st.add;
  const range = st.range || 'week';
  const rg = RANGES.find((r) => r[0] === range);
  const meetRows = MEET.filter((m) => m.r.includes(range)).map((m) => m.row).slice(0, 5);
  const widgets = list.map((w) => {
    const tag = w.meet ? (draft ? 'Trợ lý vừa thêm' : '') : w.tag;
    return {
      ...w,
      cls: WD + ' [font-size:inherit] text-inherit ' + (!edit ? WD_CARD : w.id === sel ? WD_ON : WD_ED),
      pick: () => { if (edit) setState({ sel: w.id }); },
      showGrip: edit, showMenu: edit && !w.locked,
      tag, tagCls: w.meet ? 'chip chip-ok' : w.tagCls, hasTag: !!tag, filtered: !!w.pf, hasChips: !!tag || !!w.pf,
      isSum: w.type === 'sum', isList: w.type === 'list', isChart: w.type === 'chart', isCal: w.type === 'cal',
      rows: w.meet ? meetRows : (w.rows || []), empty: w.meet && meetRows.length === 0
    };
  });
  const sw = list.find((w) => w.id === sel);
  return {
    nav: NAV,
    edit,
    hasDraft: draft,
    editLabel: edit ? 'Xong' : 'Tùy chỉnh trang',
    editIcon: edit ? I.done : I.sliders,
    editBtnCls: edit ? 'btn primary' : 'btn',
    toggleEdit: () => setState(edit ? { edit: false, add: false, meet: draft ? 'saved' : meetSt } : { edit: true }),
    cancelEdit: () => setState({ edit: false, add: false, meet: draft ? 'discarded' : meetSt }),
    cols: edit ? 'minmax(0, 1fr) 340px' : 'minmax(0, 1fr)',
    openAdd: () => setState({ add: true }),
    closeAdd: () => setState({ add: false }),
    add, catalog: CATALOG,
    ranges: RANGES.map(([id, label]) => ({ label, on: id === range, cls: id === range ? 'on' : '', pick: () => setState({ range: id }) })),
    rangeLabel: rg[1], rangeNote: rg[2],
    pfCount: list.filter((w) => w.pf).length,
    widgets,
    bars: BARS.map(([d, v], i) => ({ d, v: String(v).replace('.', ','), h: Math.round(v / 10 * 120), cls: 'block w-full max-w-8.5 rounded-[6px_6px_0_0] ' + (i === BARS.length - 1 ? 'bg-[#b9c6e4]' : 'bg-primary') })),
    wds: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
    days: DAYS.map((d) => ({ n: d.n, cls: 'cal-day h-7.5' + (d.other ? ' other' : '') + (!d.other && d.n === 4 ? ' today' : '') + (!d.other && EV[d.n] ? ' ' + DAY[EV[d.n]] : '') })),
    noSel: !sw, hasSel: !!sw,
    s: sw ? {
      kind: sw.kind + (sw.type === 'chart' ? ' (cột)' : ''), title: sw.title, desc: sw.desc, locked: !!sw.locked, canEdit: !sw.locked,
      draft: !!sw.meet && draft,
      fxCls: 'border border-line-strong rounded-[10px] py-1.75 px-2.5 text-[13px] leading-[1.6] ' + (sw.locked ? 'bg-bg text-muted' : 'bg-white'),
      data: sw.data.map(([k, v]) => ({ k, v })), filters: sw.filters,
      pageFilter: !!sw.pf, noPageFilter: !!sw.locked,
      pageFilterNote: sw.pf ? 'Truyền khoảng ngày vào tham số from, to của dịch vụ' : 'Đang tắt: tiện ích không đổi theo bộ lọc trang'
    } : { data: [], filters: [] }
  };
}

export default function Workspace() {
  const { nav, edit, hasDraft, cancelEdit, openAdd, toggleEdit, editBtnCls, editIcon, editLabel, cols, ranges, rangeNote, pfCount, widgets, rangeLabel, bars, wds, days, add, closeAdd, catalog, noSel, hasSel, s } = useWorkspace();
  return (
    <Shell nav={nav} who={{ av: "VN", name: "Vũ Hoàng Nam", sub: "Nhân viên · Phòng PTPM" }}>
      <main className="content">
        <div className="page">
          <header className="page-head">
            <div>
              <p className="eyebrow">Thứ Sáu, 04/12/2026</p>
              <h1>Xin chào, Nam</h1>
              <p className="sub">Bạn có 1 hồ sơ chờ duyệt và 1 yêu cầu hỗ trợ đang mở.</p>
            </div>
            <span className="grow" />
            {" "}
            {edit ? (
              <>
                {" "}
                {hasDraft ? (
                  <small className="muted">1 tiện ích mới chưa lưu</small>
                ) : null}
                {" "}
                <button className="btn ghost" type="button" onClick={cancelEdit}>Hủy</button>
                {" "}
                <button className="btn ghost" type="button">Đặt lại mặc định</button>
                {" "}
                <button className="btn" type="button" onClick={openAdd}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Thêm tiện ích
                </button>
                {" "}
              </>
            ) : null}
            {" "}
            <button className={editBtnCls} type="button" onClick={toggleEdit} aria-pressed={edit}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={editIcon} />
              </svg>
              {editLabel}
            </button>
          </header>
          <div className="grid gap-4 items-start" style={{ gridTemplateColumns: `${cols}` }}>
            <div className="relative">
              <div className="flex gap-3 items-center py-2.5 px-3.5 border border-line rounded-[14px] bg-white mb-3.5" aria-label="Bộ lọc của trang">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 5h16l-6 8v6l-4-2v-4z" />
                </svg>
                {" "}
                <b className="text-[13.5px] text-strong">Thời gian</b>
                <div className="segmented w-82.5" role="radiogroup" aria-label="Thời gian">
                  {(ranges || []).map((r, i_r) => (
                    <button key={i_r} className={r.cls} type="button" role="radio" aria-checked={r.on} onClick={r.pick}>{r.label}</button>
                  ))}
                </div>
                <small className="muted">{rangeNote}</small>
                {" "}
                <span className="grow" />
                {" "}
                {edit ? (
                  <small className="muted">Áp dụng cho {pfCount} tiện ích</small>
                ) : null}
              </div>
              <div className="grid grid-cols-6 gap-3.5 items-stretch">
                {(widgets || []).map((w, i_w) => (
                  <div key={i_w} className={w.cls} onClick={w.pick} role="group" aria-label={w.title} style={{ gridColumn: `span ${w.span}` }}>
                    <div className="flex gap-2 items-start">
                      {w.showGrip ? (
                        <span className="text-[#9aa1ad] text-[13px] tracking-[-2px] cursor-grab flex-none" aria-hidden="true">⋮⋮</span>
                      ) : null}
                      <div className="flex-1 min-w-0"><div className="font-semibold text-[14px] text-strong leading-[1.3]">{w.title}</div><div className="text-[12px] text-muted leading-[1.35]">{w.desc}</div></div>
                      {w.hasChips ? (
                        <div className="flex flex-col items-end gap-1">
                          {w.filtered ? (
                            <span className="inline-flex gap-1 items-center text-[11.5px] text-primary bg-[#f2f5fc] rounded-full py-px px-2 whitespace-nowrap">Lọc: {rangeLabel}</span>
                          ) : null}
                          {" "}
                          {w.hasTag ? (
                            <span className={w.tagCls}>{w.tag}</span>
                          ) : null}
                        </div>
                      ) : null}
                      {w.showMenu ? (
                        <span className="muted font-bold tracking-[1px]" aria-label="Thao tác tiện ích">···</span>
                      ) : null}
                    </div>
                    {w.isSum ? (
                      <div className="text-[34px] font-semibold text-strong tabular-nums leading-[1.1]">{w.value}<span className="text-[14px] font-medium text-muted ml-1.5">{w.unit}</span></div>
                    ) : null}
                    {w.isList ? (
                      <>
                        <ul className="bucket-list m-0">
                          {(w.rows || []).map((r, i_r) => (
                            <li key={i_r}><span><b className="font-medium block">{r.a}</b><small>{r.b}</small></span><span className={r.cls}>{r.c}</span></li>
                          ))}
                        </ul>
                        {w.empty ? (
                          <p className="small muted m-0">Không có cuộc họp trong khoảng này.</p>
                        ) : null}
                      </>
                    ) : null}
                    {w.isChart ? (
                      <>
                        <div className="flex gap-2.5 items-end h-37.5 py-0 px-1 border-b border-b-line">
                          {(bars || []).map((b, i_b) => (
                            <div key={i_b} className="flex-1 flex flex-col items-center justify-end gap-1 text-[11px] text-muted h-full"><span>{b.v}</span><i className={b.cls} style={{ height: `${b.h}px` }} /></div>
                          ))}
                        </div>
                        <div className="flex gap-2.5 pt-1 pb-0 px-1 text-[11px] text-muted">
                          {(bars || []).map((b, i_b) => (
                            <span key={i_b} className="flex-1 text-center">{b.d}</span>
                          ))}
                        </div>
                      </>
                    ) : null}
                    {w.isCal ? (
                      <>
                        <div className="cal-grid">
                          {(wds || []).map((d, i_d) => (
                            <span key={i_d} className="cal-wd">{d}</span>
                          ))}
                          {(days || []).map((d, i_d) => (
                            <span key={i_d} className={`${d.cls} grid place-items-center`}>{d.n}</span>
                          ))}
                        </div>
                        <div className="flex gap-3 text-[11.5px] text-muted">
                          <span><span className="chip chip-info text-[10.5px]">7</span> Có họp</span>
                          <span><span className="chip chip-warn text-[10.5px]">15</span> Đi công tác</span>
                        </div>
                      </>
                    ) : null}
                    <div className="mt-auto text-[11.5px] text-[#9aa1ad]">{w.src}</div>
                    {w.showGrip ? (
                      <span className="absolute right-1.5 bottom-1.5 w-2.5 h-2.5 border-r-2 border-r-[#9aa1ad] border-b-2 border-b-[#9aa1ad] rounded-[0_0_3px_0]" aria-hidden="true" />
                    ) : null}
                  </div>
                ))}
                {edit ? (
                  <button className={`${WD} ${WD_ED} col-span-3 items-center justify-center min-h-35 text-muted text-[13.5px]`} type="button" onClick={openAdd}>
                    + Thêm tiện ích
                  </button>
                ) : null}
              </div>
              {add ? (
                <>
                  <div className="absolute -inset-2 bg-[rgb(15_23_42_/_.18)] rounded-2xl z-[4]" onClick={closeAdd} />
                  <div className="absolute top-10 left-1/2 [transform:translateX(-50%)] w-160 max-w-[calc(100%_-_24px)] bg-white border border-line-strong rounded-2xl [box-shadow:0_16px_40px_rgb(16_24_40_/_.18)] p-4 flex flex-col gap-2.5 z-[5]" role="dialog" aria-label="Thêm tiện ích">
                    <div className="row-between">
                      <b className="text-[15px] text-strong">Thêm tiện ích</b>
                      <button className="icon-btn w-7.5 h-7.5" type="button" aria-label="Đóng" onClick={closeAdd}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                          <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                      </button>
                    </div>
                    <label className="search">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                      </svg>
                      <input className="input" placeholder="Tìm tiện ích và bộ lọc…" aria-label="Tìm tiện ích và bộ lọc" />
                    </label>
                    {(catalog || []).map((g, i_g) => (
                      <Fragment key={i_g}>
                        <div className="nav-label pt-1 pb-0 px-0">{g.label}</div>
                        <div className="grid grid-cols-3 gap-2">
                          {(g.items || []).map((x, i_x) => (
                            <button key={i_x} className="flex gap-2.5 items-start p-2.5 border border-line rounded-xl bg-white hover:border-[#b9c6e4] hover:bg-[#fbfbfc] [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left cursor-pointer" type="button" onClick={closeAdd}>
                              <span className="w-7.5 h-7.5 rounded-[9px] bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d={x.d} />
                                </svg>
                              </span>
                              <span className="min-w-0">
                                <b className="block text-[13px] font-semibold text-strong">{x.name}</b>
                                <small className="text-[11.5px]">{x.desc}</small>
                              </span>
                            </button>
                          ))}
                        </div>
                      </Fragment>
                    ))}
                    <p className="small muted mt-0.5 mb-0 mx-0">
                      Chỉ hiện dịch vụ bạn được đọc. Bạn cũng có thể nhờ Trợ lý: “thêm lịch họp tuần này của phòng tôi”.
                    </p>
                  </div>
                </>
              ) : null}
            </div>
            {edit ? (
              <aside className="card flex flex-col gap-3" aria-label="Cài đặt tiện ích">
                {noSel ? (
                  <>
                    <h3 className="m-0">Chưa chọn tiện ích nào</h3>
                    <p className="small muted m-0">Bấm vào một tiện ích để xem và sửa cài đặt của nó.</p>
                  </>
                ) : null}
                {hasSel ? (
                  <>
                    <div><small>{s.kind}</small><h3 className="mt-0.5 mb-0 mx-0">{s.title}</h3></div>
                    {s.locked ? (
                      <div className="callout info">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5z" />
                        </svg>
                        <span>Do Phòng PTPM ghim cho cả phòng. Bạn đổi được vị trí và kích thước; không xóa, không sửa nguồn được.</span>
                      </div>
                    ) : null}
                    {s.draft ? (
                      <div className="callout info">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M4 5h16v11H8l-4 4z" />
                        </svg>
                        <span>Trợ lý dựng tiện ích này từ câu “thêm lịch họp tuần này của phòng tôi”. Bấm Xong để lưu vào trang của bạn, hoặc Hủy để bỏ.</span>
                      </div>
                    ) : null}
                    <div className="af m-0"><span className="af-label">Tiêu đề</span><div className={s.fxCls}>{s.title}</div></div>
                    <div className="af m-0"><span className="af-label">Mô tả</span><div className={s.fxCls}>{s.desc}</div></div>
                    <div className="border-t border-t-line pt-2.5 flex flex-col gap-2.5">
                      <h4 className="m-0">Dữ liệu</h4>
                      {(s.data || []).map((f, i_f) => (
                        <div key={i_f} className="af m-0"><span className="af-label">{f.k}</span><div className={s.fxCls}>{f.v}</div></div>
                      ))}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <h4 className="m-0">Bộ lọc của tiện ích</h4>
                      {(s.filters || []).map((c, i_c) => (
                        <div key={i_c} className="flex gap-1.5 items-center text-[12.5px] py-1.5 px-2 border border-line rounded-[10px] bg-[#fbfbfc]"><span className="chip chip-plain text-[11px]">Và</span>{c}</div>
                      ))}
                      {s.canEdit ? (
                        <button className="link self-start text-[13px]" type="button">+ Thêm điều kiện</button>
                      ) : null}
                    </div>
                    <label className="setting-row py-1 px-0">
                      <span><b>Nhận bộ lọc trang “Thời gian”</b><small>{s.pageFilterNote}</small></span>
                      <input className="switch" type="checkbox" readOnly checked={s.pageFilter} disabled={s.noPageFilter} />
                    </label>
                    <div className="actions-bar mt-1">
                      <button className="btn sm" type="button">Xem dữ liệu nguồn</button>
                      <button className="btn sm" type="button" disabled={s.locked}>Xóa tiện ích</button>
                    </div>
                  </>
                ) : null}
              </aside>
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
