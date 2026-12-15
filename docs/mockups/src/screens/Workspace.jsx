import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Modal, EmptyState, SearchInput, HelpTip, Icon, IC } from "../shared/ui.jsx";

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
  done: "M5 12.5 10 17l9-10",
  grip: "M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01",
  pin: "M12 17v4M8 3h8l-1.5 6 3.5 3v2H6v-2l3.5-3z",
  lock: "M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5z",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  ext: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"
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
  { id: 'notice', kind: 'Danh sách', type: 'list', span: 3, title: 'Thông báo của đơn vị', desc: 'Tin còn hiệu lực của Phòng PTPM và toàn công ty', locked: true, tag: 'Đơn vị ghim', tagCls: 'chip chip-plain', src: 'Dịch vụ Thông báo đang hiệu lực',
    rows: [R('Bảo trì máy chủ tối thứ Bảy', '05/12 · 22:00–02:00', 'Quan trọng', 'chip chip-warn'), R('Nộp kế hoạch nghỉ Tết trước 15/12', 'Phòng Tổng hợp', 'Nhắc hạn', PAST), R('Chào mừng 3 thành viên mới', 'Phòng PTPM', 'Tin', PAST)],
    data: [['Dịch vụ', 'Thông báo đang hiệu lực · tìm dòng'], ['Bộ dữ liệu', 'Thông báo đơn vị'], ['Cột hiện', 'Tiêu đề · Thời gian · Mức độ']], filters: ['Đơn vị = Phòng PTPM hoặc Toàn công ty'] },
  { id: 'week', kind: 'Danh sách', type: 'list', span: 3, title: 'Lịch tuần này', desc: 'Cuộc họp bạn tham dự, 30/11 – 06/12', locked: true, tag: 'Đơn vị ghim', tagCls: 'chip chip-plain', src: 'Dịch vụ Lịch công tác tuần',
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
const WD = 'relative flex flex-col gap-3 p-4 rounded-lg bg-white border min-w-0';
const WD_VIEW = 'border-line';
const WD_ED = 'border-line hover:border-primary-200';
const WD_ON = 'border-primary ring-2 ring-primary-100';
// Ngày có họp: nền xanh nhạt; ngày đi công tác: viền xanh.
const DAY = { ev: 'bg-primary-100 text-primary font-semibold', ct: 'text-primary font-semibold [box-shadow:inset_0_0_0_1px_var(--ds-primary-200)]' };
const RANGES = [['today', 'Hôm nay', '04/12'], ['week', 'Tuần này', '30/11 – 06/12'], ['month', 'Tháng này', '01/12 – 31/12']];

const HELP = (
  <>
    <h3>Tùy chỉnh trang</h3>
    <p>Bấm Tùy chỉnh trang để kéo, đổi cỡ (rộng 2, 3 hoặc 4 cột), thêm hoặc xóa tiện ích. Bấm vào một tiện ích để sửa cài đặt ở bảng bên. Thay đổi chỉ lưu khi bấm Xong và chỉ áp cho trang của bạn.</p>
    <h3>Tiện ích đơn vị ghim</h3>
    <p>Do quản trị đơn vị ghim cho cả phòng. Bạn đổi được vị trí và kích thước, không xóa và không sửa nguồn được.</p>
    <h3>Bộ lọc Thời gian</h3>
    <p>Áp cho tiện ích bật Nhận bộ lọc trang. Tiện ích đó nhận khoảng ngày đang chọn và có nhãn Lọc.</p>
    <h3>Dữ liệu</h3>
    <p>Mỗi tiện ích lấy dữ liệu từ một dịch vụ, chạy với quyền của bạn. Hộp Thêm tiện ích chỉ hiện dịch vụ bạn được đọc.</p>
    <h3>Nhờ Trợ lý</h3>
    <p>Ví dụ: “thêm lịch họp tuần này của phòng tôi”. Trợ lý dựng tiện ích ở chế độ sửa; bấm Xong để lưu, Hủy để bỏ.</p>
  </>
);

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
    const on = edit && w.id === sel;
    return {
      ...w, on,
      cls: WD + ' ' + (!edit ? WD_VIEW : on ? WD_ON : WD_ED),
      pick: () => { if (edit) setState({ sel: w.id }); },
      showGrip: edit, showMenu: edit && !w.locked, showSrc: edit,
      tag, tagCls: w.meet ? 'chip chip-info' : w.tagCls, tagIcon: w.meet ? IC.ai : I.pin, hasTag: !!tag, filtered: !!w.pf,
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
    openAdd: () => setState({ add: true }),
    closeAdd: () => setState({ add: false }),
    add, catalog: CATALOG,
    ranges: RANGES.map(([id, label]) => ({ label, on: id === range, cls: id === range ? 'on' : '', pick: () => setState({ range: id }) })),
    rangeLabel: rg[1], rangeNote: rg[2],
    pfCount: list.filter((w) => w.pf).length,
    widgets,
    bars: BARS.map(([d, v], i) => ({ d, v: String(v).replace('.', ','), h: Math.round(v / 10 * 80), cls: 'block w-full max-w-8 rounded-t-sm ' + (i === BARS.length - 1 ? 'bg-primary-200' : 'bg-primary') })),
    wds: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
    days: DAYS.map((d) => ({ n: d.n, cls: 'cal-day h-7 rounded-md text-sm' + (d.other ? ' other' : '') + (!d.other && d.n === 4 ? ' today' : '') + (!d.other && EV[d.n] ? ' ' + DAY[EV[d.n]] : '') })),
    noSel: !sw, hasSel: !!sw,
    s: sw ? {
      id: sw.id, kind: sw.kind + (sw.type === 'chart' ? ' (cột)' : ''), title: sw.title, desc: sw.desc, locked: !!sw.locked, canEdit: !sw.locked,
      draft: !!sw.meet && draft,
      data: sw.data.map(([k, v]) => ({ k, v })), filters: sw.filters,
      pageFilter: !!sw.pf, noPageFilter: !!sw.locked
    } : { data: [], filters: [] }
  };
}

export default function Workspace() {
  const { nav, edit, hasDraft, cancelEdit, openAdd, toggleEdit, editBtnCls, editIcon, editLabel, ranges, rangeNote, pfCount, widgets, rangeLabel, bars, wds, days, add, closeAdd, catalog, noSel, hasSel, s } = useWorkspace();
  return (
    <Shell nav={nav} who={{ av: "VN", name: "Vũ Hoàng Nam", sub: "Nhân viên · Phòng PTPM" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            title="Xin chào, Nam"
            meta={<span>Thứ Sáu, 04/12/2026</span>}
            helpTitle="Hướng dẫn: Trang của tôi"
            help={HELP}
            actions={
              <>
                {edit && hasDraft ? <span className="text-sm text-muted">1 tiện ích mới chưa lưu</span> : null}
                {edit ? (
                  <>
                    <button className="btn ghost" type="button" onClick={cancelEdit}>Hủy</button>
                    <button className="btn ghost" type="button">Đặt lại mặc định</button>
                    <button className="btn" type="button" onClick={openAdd}><Icon d={IC.plus} />Thêm tiện ích</button>
                  </>
                ) : null}
                <button className={editBtnCls} type="button" onClick={toggleEdit} aria-pressed={edit}><Icon d={editIcon} />{editLabel}</button>
              </>
            }
          />
          <div className={`grid gap-4 items-start ${edit ? 'grid-cols-[minmax(0,1fr)_320px]' : 'grid-cols-1'}`}>
            <div className="flex flex-col gap-3 min-w-0">
              <div className="flex items-center gap-3 flex-wrap" role="group" aria-label="Bộ lọc của trang">
                <span className="text-sm font-medium text-strong">Thời gian</span>
                <div className="segmented w-72" role="radiogroup" aria-label="Thời gian">
                  {(ranges || []).map((r, i_r) => (
                    <button key={i_r} className={r.cls} type="button" role="radio" aria-checked={r.on} onClick={r.pick}>{r.label}</button>
                  ))}
                </div>
                <span className="text-sm text-muted tabular-nums">{rangeNote}</span>
                <span className="grow" />
                {edit ? <span className="text-xs text-muted">Áp dụng cho {pfCount} tiện ích</span> : null}
              </div>
              <div className="grid grid-cols-6 gap-3 items-stretch">
                {(widgets || []).map((w, i_w) => (
                  <section key={i_w} className={w.cls} aria-label={w.title} style={{ gridColumn: `span ${w.span}` }}>
                    {edit ? (
                      <button className="absolute inset-0 z-[1] w-full p-0 border-0 rounded-lg bg-transparent cursor-pointer" type="button" aria-label={`Chọn tiện ích ${w.title}`} aria-pressed={w.on} onClick={w.pick} />
                    ) : null}
                    <div className="flex gap-2 items-start">
                      {w.showGrip ? <span className="text-faint mt-0.5 -ml-1 cursor-grab flex-none" aria-hidden="true"><Icon d={I.grip} size={14} stroke={2.6} /></span> : null}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h3 className="m-0 text-sm font-semibold text-strong leading-5">{w.title}</h3>
                          {w.filtered ? <span className="chip chip-info whitespace-nowrap"><Icon d={I.filter} size={12} />Lọc: {rangeLabel}</span> : null}
                          {w.hasTag ? <span className={`${w.tagCls} whitespace-nowrap`}><Icon d={w.tagIcon} size={12} />{w.tag}</span> : null}
                        </div>
                        <p className="m-0 mt-0.5 text-xs text-muted">{w.desc}</p>
                      </div>
                      {w.showMenu ? (
                        <button className="icon-btn relative z-[2] -mr-1.5 -mt-1 flex-none" type="button" aria-label={`Thao tác với ${w.title}`}><Icon d={IC.more} stroke={2.6} /></button>
                      ) : null}
                    </div>
                    {w.isSum ? (
                      <div className="text-2xl font-semibold text-strong tabular-nums">{w.value}<span className="text-sm font-medium text-muted ml-1.5">{w.unit}</span></div>
                    ) : null}
                    {w.isList ? (
                      w.empty ? (
                        <EmptyState compact title="Không có cuộc họp trong khoảng này" />
                      ) : (
                        <ul className="list-none m-0 p-0 flex flex-col">
                          {(w.rows || []).map((r, i_r) => (
                            <li key={i_r} className="flex items-center gap-3 py-2 border-t border-line first:border-t-0 first:pt-0">
                              <span className="flex-1 min-w-0"><b className="block text-sm font-medium text-fg">{r.a}</b><span className="block text-xs text-muted tabular-nums">{r.b}</span></span>
                              <span className={r.cls}>{r.c}</span>
                            </li>
                          ))}
                        </ul>
                      )
                    ) : null}
                    {w.isChart ? (
                      <div className="flex-1 flex flex-col">
                        <div className="flex-1 min-h-36 flex gap-3 items-end px-1 border-b border-line" role="img" aria-label="Biểu đồ cột giờ làm theo ngày">
                          {(bars || []).map((b, i_b) => (
                            <div key={i_b} className="flex-1 flex flex-col items-center justify-end gap-1 text-xs text-muted tabular-nums self-stretch"><span>{b.v}</span><i className={b.cls} style={{ height: `${b.h}%` }} /></div>
                          ))}
                        </div>
                        <div className="flex gap-3 pt-1 px-1 text-xs text-muted tabular-nums">
                          {(bars || []).map((b, i_b) => (
                            <span key={i_b} className="flex-1 text-center">{b.d}</span>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    {w.isCal ? (
                      <>
                        <div className="cal-grid gap-y-1">
                          {(wds || []).map((d, i_d) => (
                            <span key={i_d} className="cal-wd">{d}</span>
                          ))}
                          {(days || []).map((d, i_d) => (
                            <span key={i_d} className={`${d.cls} grid place-items-center`}>{d.n}</span>
                          ))}
                        </div>
                        <div className="flex gap-4 text-xs text-muted">
                          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-primary-100" aria-hidden="true" />Có họp</span>
                          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm [box-shadow:inset_0_0_0_1px_var(--ds-primary-200)]" aria-hidden="true" />Đi công tác</span>
                        </div>
                      </>
                    ) : null}
                    {w.showSrc ? <div className="mt-auto text-xs text-muted">{w.src}</div> : null}
                    {w.showGrip ? (
                      <span className="absolute right-1.5 bottom-1.5 w-2 h-2 border-r-2 border-b-2 border-line-strong rounded-br-xs" aria-hidden="true" />
                    ) : null}
                  </section>
                ))}
                {edit ? (
                  <button className="col-span-3 flex items-center justify-center gap-1.5 min-h-32 rounded-lg border border-dashed border-line-strong bg-transparent text-sm text-muted cursor-pointer hover:border-primary-200 hover:text-primary [font-family:inherit]" type="button" onClick={openAdd}>
                    <Icon d={IC.plus} size={14} />Thêm tiện ích
                  </button>
                ) : null}
              </div>
            </div>
            {edit ? (
              <aside className="card p-0 flex flex-col sticky top-4" aria-label="Cài đặt tiện ích">
                {noSel ? (
                  <EmptyState title="Chưa chọn tiện ích nào">Bấm vào một tiện ích để xem và sửa cài đặt.</EmptyState>
                ) : null}
                {hasSel ? (
                  <>
                    <div className="px-4 py-3 border-b border-line">
                      <div className="text-xs text-muted">{s.kind}</div>
                      <h2 className="m-0 text-base font-semibold text-strong">{s.title}</h2>
                      {s.locked ? (
                        <p className="m-0 mt-1 flex items-center gap-1.5 text-xs text-muted"><Icon d={I.lock} size={12} />Phòng PTPM ghim cho cả phòng: chỉ đổi được vị trí và kích thước</p>
                      ) : null}
                    </div>
                    {s.draft ? (
                      <div className="flex gap-2 items-start px-4 py-2.5 bg-subtle-bg border-b border-line text-sm text-fg">
                        <span className="text-primary mt-0.5 flex-none"><Icon d={IC.ai} size={14} /></span>
                        <span className="flex-1">Trợ lý dựng từ câu “thêm lịch họp tuần này của phòng tôi”.</span>
                      </div>
                    ) : null}
                    <div className="p-4 flex flex-col gap-3" key={s.id}>
                      <label className="af m-0"><span className="af-label">Tiêu đề</span><input className="input" defaultValue={s.title} readOnly={s.locked} /></label>
                      <label className="af m-0"><span className="af-label">Mô tả</span><input className="input" defaultValue={s.desc} readOnly={s.locked} /></label>
                    </div>
                    <div className="px-4 pb-4 pt-3 border-t border-line flex flex-col gap-2">
                      <h3 className="m-0 text-sm font-semibold">Dữ liệu</h3>
                      <dl className="m-0 flex flex-col gap-2">
                        {(s.data || []).map((f, i_f) => (
                          <div key={i_f}><dt className="text-xs text-muted">{f.k}</dt><dd className="m-0 text-sm text-fg">{f.v}</dd></div>
                        ))}
                      </dl>
                    </div>
                    <div className="px-4 pb-4 pt-3 border-t border-line flex flex-col gap-2">
                      <h3 className="m-0 text-sm font-semibold">Bộ lọc của tiện ích</h3>
                      {(s.filters || []).map((c, i_c) => (
                        <div key={i_c} className="flex gap-2 items-center text-sm py-1.5 px-2 rounded-md bg-subtle-bg"><span className="chip chip-plain">Và</span>{c}</div>
                      ))}
                      {s.canEdit ? (
                        <button className="btn ghost sm self-start -ml-2" type="button"><Icon d={IC.plus} />Thêm điều kiện</button>
                      ) : null}
                    </div>
                    <label className="flex items-center gap-3 px-4 py-3 border-t border-line cursor-pointer">
                      <span className="flex-1 flex items-center gap-1 text-sm font-medium text-fg">Nhận bộ lọc trang “Thời gian”<HelpTip label="Giải thích Nhận bộ lọc trang" align="end">Truyền khoảng ngày đang chọn vào tham số from, to của dịch vụ.</HelpTip></span>
                      <input className="switch" type="checkbox" readOnly checked={s.pageFilter} disabled={s.noPageFilter} aria-label="Nhận bộ lọc trang Thời gian" />
                    </label>
                    <div className="flex gap-2 px-4 py-3 border-t border-line">
                      <button className="btn sm" type="button"><Icon d={I.ext} />Xem dữ liệu nguồn</button>
                      <span className="grow" />
                      <button className="btn sm danger-outline" type="button" disabled={s.locked}><Icon d={I.trash} />Xóa tiện ích</button>
                    </div>
                  </>
                ) : null}
              </aside>
            ) : null}
          </div>
        </div>
        <Modal open={add} title="Thêm tiện ích" onClose={closeAdd} width={640}>
          <SearchInput placeholder="Tìm tiện ích và bộ lọc…" label="Tìm tiện ích và bộ lọc" />
          {(catalog || []).map((g, i_g) => (
            <section key={i_g} className="flex flex-col gap-1">
              <h4 className="m-0 mt-1 text-xs font-medium text-muted">{g.label}</h4>
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                {(g.items || []).map((x, i_x) => (
                  <button key={i_x} className="flex gap-2.5 items-start p-2 border-0 rounded-md bg-transparent hover:bg-subtle-bg [font-family:inherit] text-left cursor-pointer" type="button" onClick={closeAdd}>
                    <span className="w-7 h-7 rounded-md bg-primary-50 text-primary grid place-items-center flex-none"><Icon d={x.d} size={15} /></span>
                    <span className="min-w-0">
                      <b className="block text-sm font-medium text-strong">{x.name}</b>
                      <span className="block text-xs text-muted">{x.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </Modal>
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
