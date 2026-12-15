import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Stepper, ConfirmDialog, HelpTip, Tip, Toast, Icon, IC } from "../shared/ui.jsx";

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
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  upload: "M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14l3-3 3 3",
  arrow: "M5 12h14M13 6l6 6-6 6",
  download: "M12 4v12M7 11l5 5 5-5M5 20h14",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3"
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
const STEPS = ['Định dạng và đích', 'Tải tệp', 'Xem trước', 'Ánh xạ cột', 'Kết quả'];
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
  { name: 'Văn phòng phẩm.xlsx', meta: 'Lê Minh Tâm · 25/11 14:22 · 64 dòng', st: 'Hết hạn', chip: 'chip chip-plain', expired: true }
];

// Ô chọn định dạng (thẻ) và dòng chọn trong danh sách (bảng đích, nguồn xuất).
const fmtCls = (on) => 'flex flex-col gap-1 items-start p-2.5 border rounded-lg [font-family:inherit] text-left cursor-pointer '
  + (on ? 'border-primary bg-primary-50 ring-1 ring-primary' : 'border-line-strong bg-white hover:border-primary-200');
const pickRowCls = (on, off) => 'flex gap-2 items-center w-full h-9 px-2.5 border-0 rounded-md [font-family:inherit] text-sm text-left '
  + (off ? 'bg-transparent text-muted cursor-not-allowed' : on ? 'bg-primary-50 text-primary font-medium cursor-pointer' : 'bg-transparent text-fg cursor-pointer hover:bg-hover');
const ROW_NOTE = 'ml-auto text-xs font-normal text-muted whitespace-nowrap';
const H = 'm-0 text-sm font-semibold text-strong';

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
    tabs: [['imp', 'Nhập dữ liệu'], ['exp', 'Xuất dữ liệu']].map(([id, label]) => ({ label, on: id === tab, pick: () => setState({ tab: id }) })),
    isImp: tab === 'imp', isExp: tab === 'exp',
    stepIdx: step - 1, pickStep: (i) => setState({ step: i + 1 }),
    s1: step === 1, s2: step === 2, s3: step === 3, s4: step === 4, s5: step === 5,
    fmts: FMTS.map((x) => ({ ...x, on: x.id === fmt, cls: fmtCls(x.id === fmt), pick: () => setState({ fmt: x.id }) })),
    dests: [['existing', 'Bảng có sẵn'], ['new', 'Bảng mới']].map(([id, label]) => ({ label, on: id === dest, cls: id === dest ? 'on' : '', pick: () => setState({ dest: id }) })),
    toExisting, toNew: !toExisting,
    tables: TABLES.map((x) => ({ ...x, d: I[x.ic], off: !!x.off, on: x.id === tbl, why: x.why, cls: pickRowCls(x.id === tbl, !!x.off), pick: () => setState({ tbl: x.id }) })),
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
    undone: !!s.undone, askUndo: () => setState({ undoDlg: true }), undoOpen: !!s.undoDlg, closeUndo: () => setState({ undoDlg: false }),
    doUndo: () => setState({ undoDlg: false, undone: true, toast: true }),
    toast: !!s.toast, hideToast: () => setState({ toast: false }),
    summary: [
      { k: 'Định dạng', v: F.name },
      { k: 'Tệp', v: fmt === 'paste' ? 'Dán 2 dòng' : F.file.split(' · ')[0] },
      { k: 'Nhập vào', v: toExisting ? T.name + ' (có sẵn)' : 'Bảng mới · Yêu cầu sửa chữa T11' },
      { k: 'Dòng đầu', v: header ? 'Là tiêu đề' : 'Là dữ liệu' },
      { k: 'Ánh xạ', v: toExisting ? '6 cột khớp, 1 cột bỏ qua, 2 cảnh báo' : '6 trường mới' }
    ],
    views: VIEWS.map((x) => ({ ...x, d: I[x.ic], on: x.id === view, cls: pickRowCls(x.id === view), pick: () => setState({ view: x.id, exp: 'idle' }) })),
    efmts: EFMTS.map((x) => ({ ...x, on: x.id === efmt, cls: fmtCls(x.id === efmt), pick: () => setState({ efmt: x.id, exp: 'idle' }) })),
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

const HELP = (
  <>
    <h3>Nhập dữ liệu</h3>
    <p>Nhập từ CSV, Excel, JSON hoặc dán từ bảng tính vào một bảng nội bộ có sẵn hoặc một bảng mới trong nhóm bảng Hành chính.</p>
    <ul>
      <li>Tệp tối đa 15 MB, mỗi lần tối đa 5.000 dòng.</li>
      <li>Dữ liệu chưa được ghi cho tới khi bấm Nhập. Ô nào không đọc được sẽ hiện ở bước Kết quả.</li>
      <li>Giá trị không có trong lựa chọn thì để trống, không tự thêm lựa chọn mới.</li>
      <li>Trước khi nhập, hệ thống luôn chụp ảnh nhóm bảng (giữ 30 ngày). Hoàn tác đưa các dòng vừa nhập vào thùng rác thành một mục, khôi phục được trong 72 giờ.</li>
      <li>Bảng đồng bộ từ nguồn ngoài (Nhân viên, Phòng ban) chỉ đọc nên không nhập vào được.</li>
    </ul>
    <h3>Xuất dữ liệu</h3>
    <p>Xuất cả bảng hoặc một kiểu xem; bộ lọc, sắp xếp, trường ẩn của kiểu xem được giữ nguyên.</p>
    <ul>
      <li>Tới 5.000 dòng thì tải ngay. Nhiều hơn thì xuất chạy nền, xong sẽ gửi tệp vào Thông báo.</li>
      <li>Tệp xuất giữ 7 ngày trong Lịch sử xuất.</li>
    </ul>
  </>
);
const ChevD = () => <Icon d={IC.chevD} size={14} stroke={2} />;
// Ô chọn tĩnh của mockup.
const Sel = ({ v, label, sm }) => (
  <div className={`sel min-w-0${sm ? " sel-sm" : ""}`}>
    <button className="sel-trigger" type="button" aria-haspopup="listbox" aria-label={label ? `${label}: ${v}` : undefined}><span className="sel-val">{v}</span><ChevD /></button>
  </div>
);
// Ô chọn định dạng (dùng cho nhập và xuất).
function FmtGrid({ items, label }) {
  return (
    <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label={label}>
      {(items || []).map((f) => (
        <button key={f.id} className={f.cls} type="button" role="radio" aria-checked={f.on} onClick={f.pick}>
          <span className="flex items-center gap-2 w-full"><b className="text-sm font-semibold text-strong">{f.name}</b><span className="ml-auto font-mono text-xs text-muted">{f.ext}</span></span>
          <span className="text-xs text-muted">{f.desc}</span>
        </button>
      ))}
    </div>
  );
}
function Opts({ items }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {(items || []).map((o) => (
        <div key={o.k} className="af m-0">
          <span className="af-label">{o.k}</span>
          <Sel v={o.v} label={o.k} />
        </div>
      ))}
    </div>
  );
}

export default function ImportExport() {
  const { nav, tabs, isImp, stepIdx, pickStep, s1, fmts, dests, toExisting, tables, toNew, s2, notPaste, file, isPaste, opts, header, toggleHeader, s3, pvNote, pvHead, pvRows, s4, tableName, maps, guess, srcName, runFlows, toggleFlows, s5, destName, errs, back, atFirst, next, atLast, nextLabel, undone, askUndo, undoOpen, closeUndo, doUndo, toast, hideToast, summary, isExp, views, efmts, eopts, showHeaderOpt, incHeader, toggleIncHeader, incId, toggleIncId, expIdle, startExp, expDone, expN, expFile, recent } = useImportExport();
  return (
    <Shell nav={nav} who={{ av: "PH", name: "Phạm Thu Hà", sub: "Chuyên viên · Phòng Tổng hợp" }}>
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Phòng Tổng hợp", ["Bảng dữ liệu", "#/Tables"], "Hành chính"]}
            title="Nhập và xuất dữ liệu"
            help={HELP}
            tabs={
              <div className="tabs" role="tablist" aria-label="Nhập và xuất">
                {(tabs || []).map((t) => (
                  <button key={t.label} className={t.on ? "on" : ""} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                ))}
              </div>
            }
          />
          {isImp ? (
            <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
              <section className="border border-line rounded-lg bg-white min-w-0" aria-label="Nhập dữ liệu">
                <div className="px-4 py-3 border-b border-line">
                  <Stepper steps={STEPS} current={stepIdx} onPick={pickStep} label="Các bước nhập" />
                </div>
                <div className="p-4 flex flex-col gap-4">
                  {s1 ? (
                    <>
                      <div className="flex flex-col gap-2">
                        <h2 className={H}>Nhập từ định dạng nào?</h2>
                        <FmtGrid items={fmts} label="Định dạng nhập" />
                      </div>
                      <div className="flex flex-col gap-2 border-t border-line pt-4">
                        <div className="flex items-center gap-3">
                          <h2 className={H + " flex-1"}>Nhập vào đâu?</h2>
                          <div className="segmented w-60" role="radiogroup" aria-label="Đích nhập">
                            {(dests || []).map((d) => (
                              <button key={d.label} className={d.cls} type="button" role="radio" aria-checked={d.on} onClick={d.pick}>{d.label}</button>
                            ))}
                          </div>
                        </div>
                        {toExisting ? (
                          <div className="flex flex-col gap-px -mx-2.5" role="radiogroup" aria-label="Bảng đích">
                            {(tables || []).map((tb) => (
                              <button key={tb.id} className={tb.cls} type="button" role="radio" aria-checked={tb.on} onClick={tb.off ? undefined : tb.pick} aria-disabled={tb.off || undefined} title={tb.why}>
                                <Icon d={tb.d} size={15} className="flex-none" />
                                <span className="truncate">{tb.name}</span>
                                {tb.off ? <Icon d={I.lock} size={13} className="flex-none text-faint" /> : null}
                                <span className={ROW_NOTE}>{tb.note}</span>
                              </button>
                            ))}
                          </div>
                        ) : null}
                        {toNew ? (
                          <label className="af m-0 max-w-105">
                            <span className="af-label">Tên bảng mới trong nhóm bảng Hành chính</span>
                            <input className="input" defaultValue="Yêu cầu sửa chữa T11" readOnly />
                            <span className="af-hint">Kiểu trường được đoán từ dữ liệu (văn bản, số, ngày, chọn một…). Đổi được sau khi nhập.</span>
                          </label>
                        ) : null}
                      </div>
                    </>
                  ) : null}
                  {s2 ? (
                    <>
                      {notPaste ? (
                        <div className="flex flex-col gap-1.5">
                          <div className="flex gap-3 items-center p-3 border border-line rounded-md">
                            <span className="w-8 h-8 rounded-md bg-sunken text-subtle inline-flex items-center justify-center flex-none"><Icon d={I.upload} size={16} /></span>
                            <div className="flex-1 min-w-0"><b className="block text-sm font-semibold text-strong truncate">{file.name}</b><span className="text-xs text-muted">{file.meta}</span></div>
                            <button className="btn sm" type="button">{file.btn}</button>
                          </div>
                          <span className="text-xs text-muted">Tệp tối đa 15 MB, mỗi lần tối đa 5.000 dòng.</span>
                        </div>
                      ) : null}
                      {isPaste ? (
                        <div className="af m-0">
                          <span className="af-label">Dán dữ liệu từ bảng tính</span>
                          <div className="w-full min-h-24 border border-line-strong rounded-md py-2 px-2.5 font-mono text-xs leading-[1.6] text-fg bg-white box-border whitespace-pre overflow-x-auto" role="textbox" aria-label="Dữ liệu dán" aria-readonly="true">
                            {"Mã\tNội dung\tVị trí\tMức độ\tHạn\tNgười phụ trách\nYC-0369\tThay ổ cắm phòng họp 2B\tTầng 2\tThường\t28/11/2026\tĐỗ Văn Long\nYC-0370\tSửa tay nắm cửa phòng khách tầng 1\tTầng 1\tKhẩn\t27/11/2026\tĐỗ Văn Long"}
                          </div>
                          <span className="af-hint">Chép các ô trong bảng tính rồi dán vào đây. Mỗi lần tối đa 5.000 dòng.</span>
                        </div>
                      ) : null}
                      <Opts items={opts} />
                      <label className="flex items-center gap-2 text-sm">
                        <input className="switch" type="checkbox" checked={header} onChange={toggleHeader} />
                        <span>Dòng đầu là tiêu đề</span>
                        <HelpTip>Tắt thì dòng đầu được nhập như dữ liệu, cột đặt tên Trường 1, Trường 2…</HelpTip>
                      </label>
                      <div className="flex gap-3 flex-wrap items-center text-xs text-muted border-t border-line pt-3">
                        <span>Đã xử lý</span>
                        {['Đọc tệp', 'Giải mã', 'Phân tích', 'Chuẩn bị dữ liệu'].map((x) => (
                          <span key={x} className="inline-flex items-center gap-1 text-fg"><Icon d={IC.check} size={13} stroke={2.2} className="text-success" />{x}</span>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {s3 ? (
                    <>
                      <div className="flex items-center gap-2">
                        <h2 className={H + " inline-flex items-center gap-1"}>Xem trước<HelpTip>Ô nào không đọc được sẽ hiện ở bước Kết quả. Dữ liệu chưa được ghi cho tới khi bấm Nhập.</HelpTip></h2>
                        <span className="ml-auto text-xs text-muted">{pvNote}</span>
                      </div>
                      <div className="border border-line rounded-md overflow-hidden">
                        <table className="table w-full table-fixed">
                          <colgroup><col className="w-10" /><col className="w-24" /><col /><col className="w-24" /><col className="w-22" /><col className="w-26" /><col className="w-36" /></colgroup>
                          <thead>
                            <tr><th className="text-right">#</th>{(pvHead || []).map((c) => <th key={c} className="text-left">{c}</th>)}</tr>
                          </thead>
                          <tbody>
                            {(pvRows || []).map((r) => (
                              <tr key={r.n}>
                                <td className="text-right text-muted tabular-nums">{r.n}</td>
                                {(r.cells || []).map((c, i_c) => <td key={i_c} className="truncate">{c}</td>)}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : null}
                  {s4 ? (
                    <>
                      {toExisting ? (
                        <>
                          <h2 className={H + " inline-flex items-center gap-1"}>Ánh xạ cột vào bảng {tableName}<HelpTip>Đã tự ghép cột trong tệp với trường trong bảng theo tên. Đổi được ở dưới. Ô không hợp kiểu sẽ để trống.</HelpTip></h2>
                          <div className="border border-line rounded-md overflow-hidden">
                            <table className="table w-full table-fixed">
                              <colgroup><col className="w-36" /><col className="w-8" /><col /><col className="w-[38%]" /></colgroup>
                              <thead><tr><th className="text-left">Cột trong tệp</th><th><span className="sr-only">ghép với</span></th><th className="text-left">Trường trong bảng</th><th className="text-left">Kết quả</th></tr></thead>
                              <tbody>
                                {(maps || []).map((m) => (
                                  <tr key={m.col}>
                                    <td className="font-medium text-strong">{m.col}</td>
                                    <td className="text-faint px-0 align-middle"><span className="inline-flex"><Icon d={I.arrow} size={14} /></span></td>
                                    <td className="py-1"><Sel v={m.field} label={`Trường cho cột ${m.col}`} sm /></td>
                                    <td><span className={`${m.chip} whitespace-normal`}>{m.note}</span></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <p className="text-xs text-muted m-0">Trường tính toán không nhận dữ liệu nhập: <b className="font-medium text-fg">Số ngày quá hạn</b>, <b className="font-medium text-fg">Tình trạng</b> tự tính lại sau khi nhập.</p>
                        </>
                      ) : null}
                      {toNew ? (
                        <>
                          <h2 className={H + " inline-flex items-center gap-1"}>Kiểu trường cho bảng mới<HelpTip>Đoán từ 126 dòng. Cột đầu tiên thành trường chính.</HelpTip></h2>
                          <div className="border border-line rounded-md overflow-hidden">
                            <table className="table w-full table-fixed">
                              <colgroup><col className="w-36" /><col className="w-8" /><col /><col className="w-[38%]" /></colgroup>
                              <thead><tr><th className="text-left">Cột trong tệp</th><th><span className="sr-only">thành</span></th><th className="text-left">Kiểu trường</th><th className="text-left">Căn cứ</th></tr></thead>
                              <tbody>
                                {(guess || []).map((m) => (
                                  <tr key={m.col}>
                                    <td className="font-medium text-strong">{m.col}</td>
                                    <td className="text-faint px-0 align-middle"><span className="inline-flex"><Icon d={I.arrow} size={14} /></span></td>
                                    <td className="py-1"><Sel v={m.field} label={`Kiểu trường cho cột ${m.col}`} sm /></td>
                                    <td className="text-muted">{m.note}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      ) : null}
                      <div className="flex flex-col gap-3 border-t border-line pt-3">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="flex-1 inline-flex items-center gap-1">Tự chụp ảnh “Trước khi nhập {srcName}” trước khi nhập<HelpTip>Hệ thống chụp nhóm bảng Hành chính để quay lại nếu nhập sai. Ảnh giữ 30 ngày.</HelpTip></span>
                          <span className="chip chip-plain">Luôn bật</span>
                        </div>
                        <label className="flex items-start gap-2 text-sm">
                          <input className="switch mt-px" type="checkbox" checked={runFlows} onChange={toggleFlows} />
                          <span className="flex flex-col"><span>Chạy luồng “Khi dòng được thêm” cho các dòng nhập</span><span className="text-xs text-muted">Mặc định tắt để 126 dòng nhập không kích hoạt luồng 126 lần.</span></span>
                        </label>
                      </div>
                    </>
                  ) : null}
                  {s5 ? (
                    <>
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <b className="block text-base font-semibold text-strong">Đã nhập 123 / 126 dòng vào {destName}</b>
                          <span className="text-xs text-muted">Xong lúc 09:07 · 4,2 giây · lịch sử dòng ghi “nhập từ {srcName} bởi Phạm Thu Hà”</span>
                        </div>
                        {undone ? <span className="chip chip-plain">Đã hoàn tác</span> : <span className="chip chip-warn">3 dòng lỗi</span>}
                      </div>
                      <div className="flex flex-col gap-2">
                        <h2 className={H}>Các dòng không nhập được</h2>
                        <div className="border border-line rounded-md overflow-hidden">
                          <table className="table w-full">
                            <thead><tr><th className="text-right w-20">Dòng</th><th className="text-left">Lý do</th></tr></thead>
                            <tbody>
                              {(errs || []).map((e) => (
                                <tr key={e.n}><td className="text-right font-medium tabular-nums">{e.n}</td><td>{e.why}</td></tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <button className="btn sm" type="button"><Icon d={I.download} />Tải báo cáo lỗi (CSV)</button>
                        <a className="btn sm" href="#/Tables">Mở bảng</a>
                        <Tip content="Đưa cả 123 dòng vào thùng rác thành một mục, khôi phục được trong 72 giờ.">
                          <button className="btn sm danger-outline" type="button" onClick={askUndo} disabled={undone}>Hoàn tác lần nhập</button>
                        </Tip>
                      </div>
                    </>
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-line">
                  <button className="btn" type="button" onClick={back} disabled={atFirst}>Quay lại</button>
                  <button className="btn primary" type="button" onClick={next} disabled={atLast}>{nextLabel}</button>
                </div>
              </section>
              <aside className="border border-line rounded-lg bg-white p-4 flex flex-col gap-2" aria-label="Tóm tắt lần nhập">
                <h2 className={H}>Tóm tắt</h2>
                <dl className="m-0 grid grid-cols-[68px_minmax(0,1fr)] gap-x-2.5 gap-y-2 text-sm">
                  {(summary || []).map((x) => (
                    <div key={x.k} className="contents"><dt className="text-muted">{x.k}</dt><dd className="m-0 text-fg font-medium [overflow-wrap:anywhere]">{x.v}</dd></div>
                  ))}
                </dl>
                <p className="text-xs text-muted m-0 border-t border-line pt-3">Bạn có thể đóng trang trong khi nhập. Xong sẽ có thông báo.</p>
              </aside>
            </div>
          ) : null}
          {isExp ? (
            <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
              <section className="border border-line rounded-lg bg-white min-w-0" aria-label="Xuất dữ liệu">
                <div className="p-4 flex flex-col gap-2">
                  <h2 className="m-0 text-base font-semibold text-strong inline-flex items-center gap-1">Xuất Yêu cầu sửa chữa<HelpTip>Chọn kiểu xem để xuất. Bộ lọc, sắp xếp, trường ẩn của kiểu xem được giữ nguyên.</HelpTip></h2>
                  <div className="flex flex-col gap-px -mx-2.5" role="radiogroup" aria-label="Nguồn xuất">
                    {(views || []).map((v) => (
                      <button key={v.id} className={v.cls} type="button" role="radio" aria-checked={v.on} onClick={v.pick}>
                        <Icon d={v.d} size={15} className="flex-none" />
                        <span className="truncate">{v.name}</span>
                        <span className={ROW_NOTE}>{v.note}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-4 flex flex-col gap-3 border-t border-line">
                  <h2 className={H}>Xuất ra định dạng nào?</h2>
                  <FmtGrid items={efmts} label="Định dạng xuất" />
                  <Opts items={eopts} />
                  <div className="flex gap-5 flex-wrap">
                    {showHeaderOpt ? (
                      <label className="flex items-center gap-2 text-sm">
                        <input className="switch" type="checkbox" checked={incHeader} onChange={toggleIncHeader} />
                        <span>Kèm tên trường làm dòng tiêu đề</span>
                      </label>
                    ) : null}
                    <label className="flex items-center gap-2 text-sm">
                      <input className="switch" type="checkbox" checked={incId} onChange={toggleIncId} />
                      <span>Kèm mã dòng</span>
                      <HelpTip>Thêm cột mã dòng nội bộ, tiện khi nhập ngược lại.</HelpTip>
                    </label>
                  </div>
                  <div className="callout info">
                    <Icon d={IC.info} />
                    <span>Chỉ xuất dòng và trường bạn được thấy: bộ lọc của kiểu xem, phạm vi dòng của đơn vị, trường nhạy cảm bị bỏ nếu bạn không có quyền. Mỗi lần xuất được ghi nhật ký.</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-4 py-3 border-t border-line">
                  {expIdle ? (
                    <>
                      <span className="flex-1 text-xs text-muted">Tới 5.000 dòng thì tải ngay. Nhiều hơn thì xuất chạy nền, xong sẽ gửi tệp vào Thông báo.</span>
                      <button className="btn primary" type="button" onClick={startExp}><Icon d={I.download} />Xuất</button>
                    </>
                  ) : null}
                  {expDone ? (
                    <>
                      <span className="chip chip-ok">Xong</span>
                      <span className="flex-1 min-w-0 flex flex-col">
                        <b className="text-sm font-semibold text-strong">Đã xuất xong {expN} dòng</b>
                        <span className="text-xs text-muted">Tệp được giữ 7 ngày trong Lịch sử xuất.</span>
                      </span>
                      <button className="btn primary" type="button"><Icon d={I.download} />Tải về {expFile}</button>
                    </>
                  ) : null}
                </div>
              </section>
              <aside className="border border-line rounded-lg bg-white p-4 flex flex-col gap-1" aria-label="Lịch sử xuất">
                <h2 className={H + " mb-1"}>Lịch sử xuất</h2>
                <ul className="m-0 p-0 list-none">
                  {(recent || []).map((r) => (
                    <li key={r.name} className="flex flex-col gap-0.5 py-2 border-t border-line first:border-t-0">
                      <span className="flex items-center gap-2 min-h-7">
                        <span className={`flex-1 min-w-0 text-sm font-medium truncate ${r.expired ? "text-muted" : "text-strong"}`}>{r.name}</span>
                        {r.expired ? null : <button className="icon-btn -mr-1" type="button" aria-label={`Tải về ${r.name}`}><Icon d={I.download} size={15} /></button>}
                      </span>
                      <span className="flex items-center gap-2"><span className="flex-1 min-w-0 text-xs text-muted">{r.meta}</span><span className={r.chip}>{r.st}</span></span>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          ) : null}
          <ConfirmDialog open={undoOpen} title="Hoàn tác lần nhập?" confirm="Hoàn tác" danger onConfirm={doUndo} onClose={closeUndo}>
            <p className="m-0">Cả 123 dòng vừa nhập vào {destName} sẽ vào thùng rác thành một mục, khôi phục được trong 72 giờ.</p>
          </ConfirmDialog>
          {toast ? (
            <Toast onDone={hideToast} action={<a className="link" href="#/Trash">Mở thùng rác</a>}>Đã đưa 123 dòng vào thùng rác.</Toast>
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
