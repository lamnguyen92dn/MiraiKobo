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
  sync: "M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5",
  kanban: "M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"
};
const ACTIVE = 'tables';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file')] },
  { label: 'Phòng Tổng hợp', items: [it('tables', 'Bảng dữ liệu', 'table', '#/Tables'), it('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), it('auto', 'Tự động hóa', 'bolt', '#/Automations'), it('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] }
];
const FMTS = [
  { id: 'csv', name: 'CSV', ext: '.csv', desc: 'Phần lớn ứng dụng bảng tính lưu được ra CSV.', file: 'yeu_cau_sua_chua_T11.csv · 31 KB · 126 dòng', opts: [['Dấu phân cách cột', 'Dấu phẩy ( , )'], ['Mã hóa', 'UTF-8']] },
  { id: 'excel', name: 'Excel', ext: '.xlsx .xls .ods', desc: 'Tệp nhiều trang tính thì chọn trang cần nhập.', file: 'yeu_cau_sua_chua_T11.xlsx · 48 KB · 126 dòng', opts: [['Trang tính', 'Tháng 11'], ['Định dạng ngày trong tệp', 'dd/mm/yyyy']] },
  { id: 'json', name: 'JSON', ext: '.json', desc: 'Tệp phải là một mảng các đối tượng.', file: 'yeu_cau_sua_chua_T11.json · 64 KB · 126 bản ghi', opts: [['Mã hóa', 'UTF-8'], ['Kiểu dữ liệu', 'Mảng đối tượng']] },
  { id: 'paste', name: 'Dán từ bảng tính', ext: 'Ctrl + V', desc: 'Chép các ô trong Excel, Google Sheets rồi dán.', file: '', opts: [['Dấu phân cách', 'Tab (tự nhận)'], ['Số dòng đã dán', '2']] }
];
const TABLES = [
  { id: 'yc', name: 'Yêu cầu sửa chữa', ic: 'table', note: '41 dòng · 9 trường' },
  { id: 'room', name: 'Danh mục phòng họp', ic: 'table', note: '7 dòng · 10 trường' },
  { id: 'book', name: 'Lịch đặt phòng', ic: 'table', note: '128 dòng · 7 trường' },
  { id: 'nv', name: 'Nhân viên (đồng bộ từ CSDL nhân sự)', ic: 'sync', note: 'chỉ đọc', off: true, why: 'Nguồn chỉ đọc, không nhập vào được' }
];
const STEPS = [['Định dạng và đích', 'CSV, Excel, JSON, dán'], ['Tải tệp', 'tùy chọn đọc tệp'], ['Xem trước', '5 dòng đầu'], ['Ánh xạ cột', 'cột tệp → trường'], ['Kết quả', 'dòng lỗi, hoàn tác']];
const HEAD = ['Mã', 'Nội dung', 'Vị trí', 'Mức độ', 'Hạn', 'Người phụ trách'];
const ROWS = [
  ['YC-0245', 'Sửa bản lề cửa phòng 2C', 'Tầng 2', 'Thường', '05/11/2026', 'Đỗ Văn Long'],
  ['YC-0246', 'Sửa rèm phòng họp 3A', 'Tầng 3', 'Thường', '06/11/2026', 'Đỗ Văn Long'],
  ['YC-0247', 'Kiểm tra máy phát điện', 'Tầng hầm', 'Khẩn', '04/11/2026', 'Đỗ Văn Long'],
  ['YC-0248', 'Thay vòi nước nhà vệ sinh tầng 1', 'Tầng 1', 'Rất gấp', '07/11/2026', 'Đỗ Văn Long'],
  ['YC-0249', 'Bảo dưỡng điều hòa tầng 4', 'Tầng 4', 'Thường', '09/11/2026', 'Phạm Thu Hà']
];
const MAPS = [
  { col: 'Mã', field: 'Mã · Văn bản (trường chính)', note: 'Khớp', chip: 'chip chip-ok' },
  { col: 'Nội dung', field: 'Nội dung · Văn bản', note: 'Khớp', chip: 'chip chip-ok' },
  { col: 'Vị trí', field: 'Vị trí · Văn bản', note: 'Khớp', chip: 'chip chip-ok' },
  { col: 'Mức độ', field: 'Mức độ · Chọn một', note: '“Rất gấp” không có trong lựa chọn: để trống', chip: 'chip chip-warn' },
  { col: 'Hạn', field: 'Hạn · Ngày', note: 'Đọc theo dd/mm/yyyy', chip: 'chip chip-ok' },
  { col: 'Người phụ trách', field: 'Phụ trách · Người · Bắt buộc', note: 'Khớp theo tên; “Ng. V. A” không có trong danh bạ', chip: 'chip chip-warn' },
  { col: 'Ghi chú', field: 'Không nhập cột này', note: 'Bỏ qua', chip: 'chip chip-plain' }
];
const GUESS = [
  { col: 'Mã', field: 'Văn bản (trường chính)', note: 'giá trị không trùng' },
  { col: 'Nội dung', field: 'Văn bản dài', note: 'có dòng trên 80 ký tự' },
  { col: 'Vị trí', field: 'Chọn một', note: '6 giá trị khác nhau' },
  { col: 'Mức độ', field: 'Chọn một', note: 'Thường, Khẩn, Rất gấp' },
  { col: 'Hạn', field: 'Ngày', note: 'dd/mm/yyyy' },
  { col: 'Người phụ trách', field: 'Văn bản', note: 'đổi sang Người sau khi nhập' }
];
const ERRS = [
  { n: 17, why: 'Hạn “31/02/2026” không phải ngày hợp lệ.' },
  { n: 58, why: 'Mã dài hơn 255 ký tự (trường văn bản một dòng).' },
  { n: 102, why: 'Phụ trách “Ng. V. A” không khớp người dùng nào, mà Phụ trách là trường bắt buộc của bảng.' }
];
const VIEWS = [
  { id: 'all', name: 'Xuất cả bảng', ic: 'table', n: 41, note: '41 dòng · mọi trường bạn được thấy' },
  { id: 'grid', name: 'Lưới · Tất cả phiếu', ic: 'grid', n: 41, note: '41 dòng' },
  { id: 'kanban', name: 'Kanban · Theo trạng thái', ic: 'kanban', n: 41, note: '41 dòng' },
  { id: 'cal', name: 'Lịch · Hạn xử lý', ic: 'cal', n: 38, note: '38 dòng có Hạn' },
  { id: 'mine', name: 'Riêng tôi · Việc tôi phụ trách', ic: 'user', n: 9, note: '9 dòng' }
];
const EFMTS = [
  { id: 'csv', name: 'CSV', ext: '.csv', desc: 'Mở bằng mọi ứng dụng bảng tính.', opts: [['Dấu phân cách cột', 'Dấu phẩy ( , )'], ['Mã hóa', 'UTF-8']], header: true },
  { id: 'excel', name: 'Excel', ext: '.xlsx', desc: 'Giữ kiểu ngày, số.', opts: [['Trang tính', 'Yêu cầu sửa chữa'], ['Định dạng ngày', 'dd/mm/yyyy']], header: true },
  { id: 'json', name: 'JSON', ext: '.json', desc: 'Mảng đối tượng, tên trường làm khóa.', opts: [['Mã hóa', 'UTF-8'], ['Trường liên kết', 'Xuất tên, không xuất mã']], header: false },
  { id: 'ics', name: 'ICS', ext: '.ics', desc: 'Lịch cho Outlook, mỗi dòng một sự kiện.', opts: [['Trường ngày', 'Hạn (cả ngày)'], ['Tiêu đề sự kiện', "concat(field('Mã'), ' · ', field('Nội dung'))"]], header: false }
];
const EXT = { csv: '.csv', excel: '.xlsx', json: '.json', ics: '.ics' };
const RECENT = [
  { name: 'Yêu cầu sửa chữa.xlsx', meta: 'Đỗ Văn Long · 03/12 17:15 · 41 dòng', st: 'Giữ tới 10/12', chip: 'chip chip-ok' },
  { name: 'Lịch · Hạn xử lý.ics', meta: 'Phạm Thu Hà · 03/12 16:02 · 38 dòng', st: 'Giữ tới 10/12', chip: 'chip chip-ok' },
  { name: 'Danh mục phòng họp.csv', meta: 'Phạm Thu Hà · 28/11 10:40 · 7 dòng', st: 'Giữ tới 05/12', chip: 'chip chip-ok' },
  { name: 'Văn phòng phẩm.xlsx', meta: 'Lê Minh Tâm · 25/11 14:22 · 64 dòng', st: 'Hết hạn', chip: 'chip chip-plain' }
];

// Lớp Tailwind dùng chung của màn.
const fmtCls = (on) => 'flex flex-col gap-1 items-start rounded-xl [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-left cursor-pointer min-h-23 disabled:opacity-50 disabled:cursor-not-allowed '
  + (on ? 'border-2 border-primary p-[11.5px] bg-[#f7f9fd]' : 'p-3 border-[1.5px] border-line-strong hover:border-[#b9c6e4] bg-white');
// Hàng chọn bảng (tb) và kiểu xem (vw): không đặt màu chữ, giữ màu mặc định của nút như trước.
const pickRowCls = (on) => 'flex gap-2.25 items-center py-2 px-2.5 border rounded-[10px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] text-left cursor-pointer '
  + (on ? 'border-primary bg-[#f2f5fc] text-primary font-semibold' : 'border-line bg-white [font-weight:inherit]');
const PR_CELL = 'py-1.75 px-2 border-r border-r-[#f1f2f5] border-b border-b-line whitespace-nowrap overflow-hidden text-ellipsis';
const PR_HEAD = PR_CELL + ' bg-[#f7f8fa] font-semibold';
const PR_NUM = 'text-[#9aa1ad] text-center';
const PR_ROW = 'grid grid-cols-[44px_92px_minmax(0,1.6fr)_minmax(0,1fr)_84px_96px_minmax(0,1fr)] text-[13px]';
const MAP = 'grid grid-cols-[minmax(0,1fr)_22px_minmax(0,1.2fr)_minmax(0,1.3fr)] gap-2 items-center py-1.5 px-0 border-b';
const MAP_ROW = MAP + ' text-[13px] border-b-[#f1f2f5]';
const ROW_NOTE = 'ml-auto text-[12px] font-normal text-muted';
const BAR = 'h-2 rounded-full bg-[#eef0f3] overflow-hidden';
const BAR_FILL = 'block h-full rounded-full bg-primary';

function useImportExport() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const tab = s.tab || 'imp';
  const step = s.step || 4;
  const fmt = s.fmt || 'excel';
  const dest = s.dest || 'existing';
  const tbl = s.tbl || 'yc';
  const header = s.header === undefined ? true : s.header;
  const view = s.view || 'grid';
  const efmt = s.efmt || 'excel';
  const exp = s.exp || 'idle';
  const F = FMTS.find((x) => x.id === fmt);
  const T = TABLES.find((x) => x.id === tbl);
  const EF = EFMTS.find((x) => x.id === efmt);
  const V = VIEWS.find((x) => x.id === view);
  const rows = header ? ROWS : [HEAD].concat(ROWS.slice(0, 4));
  const toExisting = dest === 'existing';
  const destName = toExisting ? 'bảng ' + T.name : 'bảng mới Yêu cầu sửa chữa T11';
  const flag = (k, d) => (s[k] === undefined ? d : s[k]);
  return {
    nav: NAV,
    tabs: [['imp', 'Nhập dữ liệu'], ['exp', 'Xuất dữ liệu']].map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id }) })),
    isImp: tab === 'imp', isExp: tab === 'exp',
    steps: STEPS.map(([label, hint], i) => ({ label, hint, cur: i + 1 === step ? 'step' : 'false', cls: i + 1 < step ? 'done' : i + 1 === step ? 'current' : '', pick: () => setState({ step: i + 1 }) })),
    s1: step === 1, s2: step === 2, s3: step === 3, s4: step === 4, s5: step === 5,
    fmts: FMTS.map((x) => ({ ...x, cls: fmtCls(x.id === fmt), pick: () => setState({ fmt: x.id }) })),
    dests: [['existing', 'Bảng có sẵn'], ['new', 'Bảng mới']].map(([id, label]) => ({ label, on: id === dest, cls: id === dest ? 'on' : '', pick: () => setState({ dest: id }) })),
    toExisting, toNew: !toExisting,
    tables: TABLES.map((x) => ({ ...x, d: I[x.ic], off: !!x.off, why: x.why || x.name, cls: pickRowCls(x.id === tbl) + ' disabled:text-[#9aa1ad] disabled:cursor-not-allowed disabled:bg-[#fafafb]', pick: () => setState({ tbl: x.id }) })),
    tableName: T.name,
    isPaste: fmt === 'paste', notPaste: fmt !== 'paste',
    file: { name: F.file.split(' · ')[0], meta: F.file.split(' · ').slice(1).join(' · '), btn: 'Chọn tệp ' + F.name + ' khác' },
    opts: F.opts.map(([k, v]) => ({ k, v })),
    header, toggleHeader: () => setState({ header: !header }),
    pvHead: header ? HEAD : HEAD.map((_, i) => 'Trường ' + (i + 1)),
    pvRows: rows.map((r, i) => ({ n: String(i + 1), cells: r })),
    pvNote: header ? 'Xem trước 5 trên 126 dòng' : 'Xem trước 5 trên 127 dòng (dòng tiêu đề thành dữ liệu)',
    maps: MAPS, guess: GUESS,
    srcName: fmt === 'paste' ? 'dữ liệu dán' : F.file.split(' · ')[0],
    runFlows: flag('runFlows', false), toggleFlows: () => setState({ runFlows: !flag('runFlows', false) }),
    errs: ERRS, destName,
    atFirst: step === 1, atLast: step === 5,
    nextLabel: step === 4 ? 'Nhập 126 dòng' : step === 5 ? 'Đã xong' : 'Tiếp tục',
    back: () => setState({ step: Math.max(1, step - 1) }),
    next: () => setState({ step: Math.min(5, step + 1) }),
    summary: [
      { k: 'Định dạng', v: F.name },
      { k: 'Tệp', v: fmt === 'paste' ? 'Dán 2 dòng' : F.file.split(' · ')[0] },
      { k: 'Nhập vào', v: toExisting ? T.name + ' (có sẵn)' : 'Bảng mới · Yêu cầu sửa chữa T11' },
      { k: 'Dòng đầu', v: header ? 'Là tiêu đề' : 'Là dữ liệu' },
      { k: 'Ánh xạ', v: toExisting ? '6 cột khớp, 1 cột bỏ qua, 2 cảnh báo' : '6 trường mới' }
    ],
    views: VIEWS.map((x) => ({ ...x, d: I[x.ic], cls: 'w-full ' + pickRowCls(x.id === view), pick: () => setState({ view: x.id, exp: 'idle' }) })),
    efmts: EFMTS.map((x) => ({ ...x, cls: fmtCls(x.id === efmt), pick: () => setState({ efmt: x.id, exp: 'idle' }) })),
    eopts: EF.opts.map(([k, v]) => ({ k, v })),
    showHeaderOpt: EF.header,
    incHeader: flag('incHeader', true), toggleIncHeader: () => setState({ incHeader: !flag('incHeader', true) }),
    incId: flag('incId', false), toggleIncId: () => setState({ incId: !flag('incId', false) }),
    expIdle: exp === 'idle', expDone: exp === 'done',
    expFile: (view === 'all' ? 'Yêu cầu sửa chữa' : V.name) + EXT[efmt], expN: V.n,
    startExp: () => setState({ exp: 'done' }),
    recent: RECENT
  };
}

export default function ImportExport() {
  const { nav, tabs, isImp, steps, s1, fmts, dests, toExisting, tables, toNew, s2, notPaste, file, isPaste, opts, header, toggleHeader, s3, pvNote, pvHead, pvRows, s4, tableName, maps, guess, srcName, runFlows, toggleFlows, s5, destName, errs, back, atFirst, next, atLast, nextLabel, summary, isExp, views, efmts, eopts, showHeaderOpt, incHeader, toggleIncHeader, incId, toggleIncId, expIdle, startExp, expDone, expN, expFile, recent } = useImportExport();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <header className="page-head">
            <div>
              <p className="eyebrow">Phòng Tổng hợp › Bảng dữ liệu › Hành chính</p>
              <h1>Nhập và xuất dữ liệu</h1>
              <p className="sub">Nhập từ tệp vào bảng nội bộ, hoặc xuất một bảng, một kiểu xem ra tệp. Nguồn ngoài chỉ đọc nên không nhập vào được.</p>
            </div>
          </header>
          <div className="tabs mb-4" role="tablist">
            {(tabs || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
            ))}
          </div>
          {isImp ? (
            <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
              <section className="border border-line rounded-[14px] bg-white py-4.5 px-5 flex flex-col gap-3.5" aria-label="Nhập dữ liệu">
                <ol className="steps">
                  {(steps || []).map((st, i_st) => (
                    <li key={i_st} className={`${st.cls} cursor-pointer`} onClick={st.pick} role="button" aria-current={st.cur}>
                      <span />
                      <b className="text-[13px]">{st.label}</b>
                      <small className="text-[11.5px]">{st.hint}</small>
                    </li>
                  ))}
                </ol>
                <div className="border-t border-t-[#f1f2f5]" />
                {s1 ? (
                  <>
                    <div>
                      <h3 className="mt-0 mb-2 mx-0">Nhập từ định dạng nào?</h3>
                      <div className="grid grid-cols-4 gap-2">
                        {(fmts || []).map((f, i_f) => (
                          <button key={i_f} className={f.cls} type="button" onClick={f.pick}>
                            <b className="text-[13.5px] text-strong">{f.name}</b>
                            <span className="font-mono text-[11px] text-primary bg-[#e8edf8] rounded-md py-px px-1.5">{f.ext}</span>
                            <small className="text-[11.5px] text-muted leading-[1.4]">{f.desc}</small>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="mt-0 mb-2 mx-0">Nhập vào đâu?</h3>
                      <div className="segmented two max-w-90 mb-2.5" role="radiogroup" aria-label="Đích nhập">
                        {(dests || []).map((d, i_d) => (
                          <button key={i_d} className={d.cls} type="button" role="radio" aria-checked={d.on} onClick={d.pick}>{d.label}</button>
                        ))}
                      </div>
                      {toExisting ? (
                        <div className="flex flex-col gap-1">
                          {(tables || []).map((tb, i_tb) => (
                            <button key={i_tb} className={tb.cls} type="button" onClick={tb.pick} disabled={tb.off} title={tb.why}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d={tb.d} />
                              </svg>
                              <span>{tb.name}</span>
                              <span className={ROW_NOTE}>{tb.note}</span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                      {toNew ? (
                        <>
                          <div className="af m-0 max-w-105">
                            <span className="af-label">Tên bảng mới trong nhóm bảng Hành chính</span>
                            <input className="input" defaultValue="Yêu cầu sửa chữa T11" aria-label="Tên bảng mới" readOnly />
                          </div>
                          <p className="small muted mt-1.5 mb-0 mx-0">Kiểu trường được đoán từ dữ liệu (văn bản, số, ngày, chọn một…). Đổi được sau khi nhập.</p>
                        </>
                      ) : null}
                    </div>
                  </>
                ) : null}
                {s2 ? (
                  <>
                    {notPaste ? (
                      <div className="border-[1.5px] border-dashed border-[#c9d3ea] rounded-xl bg-[#f7f9fd] p-4 flex gap-3 items-center">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1746a2" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14l3-3 3 3" />
                        </svg>
                        <div className="flex-1 min-w-0"><b className="text-strong">{file.name}</b><div className="small muted">{file.meta}</div></div>
                        <button className="btn sm" type="button">{file.btn}</button>
                      </div>
                    ) : null}
                    {isPaste ? (
                      <div className="af m-0">
                        <span className="af-label">Dán dữ liệu từ bảng tính (chép các ô rồi dán vào đây)</span>
                        <div className="w-full min-h-24 border border-line-strong rounded-[10px] py-2 px-2.5 font-mono text-[12px] leading-[1.6] text-fg bg-white box-border whitespace-pre">
                          {"Mã\tNội dung\tVị trí\tMức độ\tHạn\tNgười phụ trách\nYC-0369\tThay ổ cắm phòng họp 2B\tTầng 2\tThường\t28/11/2026\tĐỗ Văn Long\nYC-0370\tSửa tay nắm cửa phòng khách tầng 1\tTầng 1\tKhẩn\t27/11/2026\tĐỗ Văn Long"}
                        </div>
                      </div>
                    ) : null}
                    <div className="grid grid-cols-2 gap-2.5">
                      {(opts || []).map((o, i_o) => (
                        <div key={i_o} className="af m-0">
                          <span className="af-label">{o.k}</span>
                          <div className="h-9.5 border border-line-strong rounded-[10px] py-0 px-2.5 flex items-center justify-between bg-white text-[13.5px]">
                            <span>{o.v}</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 9l6 6 6-6" />
                            </svg>
                          </div>
                        </div>
                      ))}
                    </div>
                    <label className="setting-row py-1.5 px-0">
                      <span><b>Dòng đầu là tiêu đề</b><small>Tắt thì dòng đầu được nhập như dữ liệu, cột đặt tên Trường 1, Trường 2…</small></span>
                      <input className="switch" type="checkbox" checked={header} onChange={toggleHeader} />
                    </label>
                    <div className="flex gap-1.5 flex-wrap items-center">
                      <span className="small muted">Đã xử lý:</span>
                      <span className="chip chip-ok">Đọc tệp</span>
                      <span className="chip chip-ok">Giải mã</span>
                      <span className="chip chip-ok">Phân tích</span>
                      <span className="chip chip-ok">Chuẩn bị dữ liệu</span>
                    </div>
                    <p className="small muted m-0">Tệp tối đa 15 MB, mỗi lần tối đa 5.000 dòng.</p>
                  </>
                ) : null}
                {s3 ? (
                  <>
                    <div className="row-between"><h3 className="m-0">Xem trước</h3><small className="muted">{pvNote}</small></div>
                    <div className="border border-line rounded-xl overflow-hidden">
                      <div className={PR_ROW}>
                        <span className={`${PR_HEAD} ${PR_NUM}`}>#</span>
                        {(pvHead || []).map((c, i_c) => (
                          <span key={i_c} className={PR_HEAD + " text-strong"}>{c}</span>
                        ))}
                      </div>
                      {(pvRows || []).map((r, i_r) => (
                        <div key={i_r} className={PR_ROW}>
                          <span className={`${PR_CELL} ${PR_NUM}`}>{r.n}</span>
                          {(r.cells || []).map((c, i_c) => (
                            <span key={i_c} className={PR_CELL}>{c}</span>
                          ))}
                        </div>
                      ))}
                    </div>
                    <p className="small muted m-0">Ô nào không đọc được sẽ hiện ở bước Kết quả. Dữ liệu chưa được ghi cho tới khi bấm Nhập.</p>
                  </>
                ) : null}
                {s4 ? (
                  <>
                    {toExisting ? (
                      <>
                        <div>
                          <h3 className="mt-0 mb-1 mx-0">Ánh xạ cột vào bảng {tableName}</h3>
                          <p className="small muted m-0">Đã tự ghép cột trong tệp với trường trong bảng theo tên. Đổi được ở dưới. Ô không hợp kiểu sẽ để trống.</p>
                        </div>
                        <div>
                          <div className={MAP + " text-[11.5px] font-bold text-[#9aa1ad] tracking-[.04em] uppercase border-b-line"}><span>Cột trong tệp</span><span /><span>Trường trong bảng</span><span>Kết quả</span></div>
                          {(maps || []).map((m, i_m) => (
                            <div key={i_m} className={MAP_ROW}>
                              <span className="font-medium">{m.col}</span>
                              <span className="muted">→</span>
                              <div className="h-8 text-[13px] border border-line-strong rounded-[10px] py-0 px-2.5 flex items-center justify-between bg-white">
                                <span>{m.field}</span>
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M6 9l6 6 6-6" />
                                </svg>
                              </div>
                              <span className={`${m.chip} justify-self-start whitespace-normal`}>{m.note}</span>
                            </div>
                          ))}
                        </div>
                        <p className="small muted m-0">
                          {"Trường tính toán không nhận dữ liệu nhập: "}
                          <b>Số ngày quá hạn</b>
                          {", "}
                          <b>Tình trạng</b>
                          {" tự tính lại sau khi nhập."}
                        </p>
                      </>
                    ) : null}
                    {toNew ? (
                      <>
                        <div>
                          <h3 className="mt-0 mb-1 mx-0">Kiểu trường cho bảng mới</h3>
                          <p className="small muted m-0">Đoán từ 126 dòng. Cột đầu tiên thành trường chính.</p>
                        </div>
                        <div>
                          {(guess || []).map((m, i_m) => (
                            <div key={i_m} className={MAP_ROW}>
                              <span className="font-medium">{m.col}</span>
                              <span className="muted">→</span>
                              <div className="h-8 text-[13px] border border-line-strong rounded-[10px] py-0 px-2.5 flex items-center justify-between bg-white"><span>{m.field}</span></div>
                              <span className="small muted">{m.note}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : null}
                    <div className="border-t border-t-[#f1f2f5] pt-1">
                      <div className="setting-row py-1.5 px-0 cursor-default">
                        <span>
                          <b>Tự chụp ảnh trước khi nhập</b>
                          <small>Hệ thống chụp nhóm bảng Hành chính thành ảnh “Trước khi nhập {srcName}” để quay lại nếu nhập sai. Ảnh giữ 30 ngày.</small>
                        </span>
                        <span className="chip chip-plain flex-none">Luôn bật</span>
                      </div>
                      <label className="setting-row py-1.5 px-0">
                        <span>
                          <b>Chạy luồng “Khi dòng được thêm” cho các dòng nhập</b>
                          <small>Mặc định tắt để 126 dòng nhập không kích hoạt luồng 126 lần.</small>
                        </span>
                        <input className="switch" type="checkbox" checked={runFlows} onChange={toggleFlows} />
                      </label>
                    </div>
                  </>
                ) : null}
                {s5 ? (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <div className="row-between">
                        <b className="text-strong">Đã nhập 123 / 126 dòng vào {destName}</b>
                        <span className="chip chip-warn">3 dòng lỗi</span>
                      </div>
                      <div className={BAR}><span className={BAR_FILL + " w-full"} /></div>
                      <small className="muted">Xong lúc 09:07 · 4,2 giây · lịch sử dòng ghi “nhập từ {srcName} bởi Phạm Thu Hà”</small>
                    </div>
                    <div>
                      <h3 className="mt-0 mb-1 mx-0">Các dòng không nhập được</h3>
                      {(errs || []).map((e, i_e) => (
                        <div key={i_e} className="grid grid-cols-[76px_minmax(0,1fr)] gap-2 text-[13px] py-1.75 px-0 border-b border-b-[#f1f2f5]"><b>Dòng {e.n}</b><span>{e.why}</span></div>
                      ))}
                    </div>
                    <div className="actions-bar justify-start flex-wrap">
                      <button className="btn sm" type="button">Tải báo cáo lỗi (CSV)</button>
                      <a className="btn sm primary" href="#/Tables">Mở bảng</a>
                      <a className="btn sm danger-outline" href="#/Trash">Hoàn tác lần nhập</a>
                    </div>
                    <p className="small muted m-0">Hoàn tác đưa cả 123 dòng vào thùng rác thành một mục, khôi phục được trong 72 giờ.</p>
                  </>
                ) : null}
                <div className="actions-bar justify-between border-t border-t-[#f1f2f5] pt-3">
                  <button className="btn" type="button" onClick={back} disabled={atFirst}>Quay lại</button>
                  {" "}
                  <button className="btn primary" type="button" onClick={next} disabled={atLast}>{nextLabel}</button>
                </div>
              </section>
              <aside className="border border-line rounded-[14px] bg-white py-4.5 px-5 flex flex-col gap-3.5" aria-label="Tóm tắt lần nhập">
                <h3 className="m-0">Tóm tắt</h3>
                <dl className="kv plain m-0">
                  {(summary || []).map((x, i_x) => (
                    <div key={i_x}><dt>{x.k}</dt><dd>{x.v}</dd></div>
                  ))}
                </dl>
                <div className="callout info">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.5" />
                  </svg>
                  <span>Bạn có thể đóng trang trong khi nhập. Xong sẽ có thông báo.</span>
                </div>
                <p className="small muted m-0">Bảng đồng bộ từ nguồn ngoài (Nhân viên, Phòng ban) chỉ đọc nên không nhập vào được.</p>
              </aside>
            </div>
          ) : null}
          {isExp ? (
            <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
              <section className="border border-line rounded-[14px] bg-white py-4.5 px-5 flex flex-col gap-3.5" aria-label="Xuất dữ liệu">
                <div>
                  <h2 className="m-0 text-[18px]">Xuất Yêu cầu sửa chữa</h2>
                  <p className="small muted mt-1 mb-0 mx-0">Chọn kiểu xem để xuất. Bộ lọc, sắp xếp, trường ẩn của kiểu xem được giữ nguyên.</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  {(views || []).map((v, i_v) => (
                    <button key={i_v} className={v.cls} type="button" onClick={v.pick}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={v.d} />
                      </svg>
                      <span>{v.name}</span>
                      <span className={ROW_NOTE}>{v.note}</span>
                    </button>
                  ))}
                </div>
                <div>
                  <h3 className="mt-0 mb-2 mx-0">Xuất ra định dạng nào?</h3>
                  <div className="grid grid-cols-4 gap-2">
                    {(efmts || []).map((f, i_f) => (
                      <button key={i_f} className={f.cls} type="button" onClick={f.pick}>
                        <b className="text-[13.5px] text-strong">{f.name}</b>
                        <span className="font-mono text-[11px] text-primary bg-[#e8edf8] rounded-md py-px px-1.5">{f.ext}</span>
                        <small className="text-[11.5px] text-muted leading-[1.4]">{f.desc}</small>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(eopts || []).map((o, i_o) => (
                    <div key={i_o} className="af m-0">
                      <span className="af-label">{o.k}</span>
                      <div className="h-9.5 border border-line-strong rounded-[10px] py-0 px-2.5 flex items-center justify-between bg-white text-[13.5px]">
                        <span>{o.v}</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </div>
                    </div>
                  ))}
                </div>
                <div>
                  {showHeaderOpt ? (
                    <label className="setting-row py-1.5 px-0">
                      <span><b>Kèm tên trường làm dòng tiêu đề</b></span>
                      <input className="switch" type="checkbox" checked={incHeader} onChange={toggleIncHeader} />
                    </label>
                  ) : null}
                  {" "}
                  <label className="setting-row py-1.5 px-0">
                    <span><b>Kèm mã dòng</b><small>Thêm cột mã dòng nội bộ, tiện khi nhập ngược lại.</small></span>
                    <input className="switch" type="checkbox" checked={incId} onChange={toggleIncId} />
                  </label>
                </div>
                <div className="callout warn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                  </svg>
                  <span>
                    Chỉ xuất dòng và trường bạn được thấy: bộ lọc của kiểu xem, phạm vi dòng của đơn vị, trường nhạy cảm bị bỏ nếu bạn không có quyền. Mỗi lần xuất được ghi nhật ký.
                  </span>
                </div>
                <p className="small muted m-0">Tới 5.000 dòng thì tải ngay. Nhiều hơn thì xuất chạy nền, xong sẽ gửi tệp vào Thông báo.</p>
                {expIdle ? (
                  <div className="actions-bar justify-end"><button className="btn primary" type="button" onClick={startExp}>Xuất</button></div>
                ) : null}
                {expDone ? (
                  <div className="flex flex-col gap-1.5">
                    <div className="row-between">
                      <b className="text-[13.5px] text-strong">Đã xuất xong {expN} dòng</b>
                      <span className="chip chip-ok">Xong</span>
                    </div>
                    <div className={BAR}><span className={BAR_FILL + " w-full"} /></div>
                    <div className="actions-bar justify-between">
                      <small className="muted">Tệp được giữ 7 ngày trong Lịch sử xuất.</small>
                      <button className="btn sm primary" type="button">Tải về {expFile}</button>
                    </div>
                  </div>
                ) : null}
              </section>
              <aside className="border border-line rounded-[14px] bg-white py-4.5 px-5 flex flex-col gap-3.5" aria-label="Lịch sử xuất">
                <h3 className="m-0">Lịch sử xuất</h3>
                <ul className="mlist m-0">
                  {(recent || []).map((r, i_r) => (
                    <li key={i_r} className="py-2 px-0">
                      <span className="ml-body"><b>{r.name}</b><small>{r.meta}</small></span>
                      <span className={r.chip}>{r.st}</span>
                    </li>
                  ))}
                </ul>
              </aside>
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
