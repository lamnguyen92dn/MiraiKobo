import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Tip, ConfirmDialog, Toast, Icon, IC } from "../shared/ui.jsx";

/* ---------- Thanh bên: menu lắp theo vai trò ---------- */
const NAVI = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  dash: "M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 4v4h6V4z",
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  inbox: "M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z",
  proj: "M3 7h18v13H3zM8 7V4h8v3",
  report: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.2 13.9 7 22l5-3 5 3-1.2-8.1",
  star: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  chart: "M4 20V10M10 20V4M16 20v-7M2 20h20",
  unit: "M4 21V9l8-6 8 6v12M9 21v-6h6v6M3 21h18",
  ai: "M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  flow: "M6 3v6a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v6M18 3v4M6 21v-4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  store: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6",
  packs: "M4 4h16v5H4zM4 13h16v7H4zM8 6.5h.01M8 16.5h.01",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  cog: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h7"
};
const navIt = (active, k, text, ic, href, badge) => ({ text, d: NAVI[ic], href: href || '#', badge: badge || '', hasBadge: !!badge, cls: 'nav-item' + (k === active ? ' active' : '') });
/* role: 'ld' Lãnh đạo (mặc định) · 'cv' Chuyên viên · 'gd' Giám đốc */
const gvNav = (active, role) => {
  const r = role || 'ld';
  const n = (k, t, ic, href, b) => navIt(active, k, t, ic, href, b);
  const gv = [n('gvdash', 'Tổng quan', 'dash', '#/GvInterface'), n('gvtask', 'Công việc', 'task', '#/GvData')];
  if (r !== 'cv') gv.push(n('gvinbox', 'Hồ sơ chờ duyệt', 'inbox', '#/GvApprovals', r === 'ld' ? '9' : ''));
  gv.push(n('gvproj', 'Dự án', 'proj', '#/GvProjects'), n('gvweek', 'Báo cáo tuần', 'report', '#/GvReportK'), n('gvk', 'Điểm K tháng', 'award', '#/GvReportK'), n('gvknl', 'Đánh giá KNL', 'star', '#/GvEvaluation'), n('gvdocs', 'Kho tài liệu', 'folder', '#/GvDocuments'), n('gvrpt', 'Báo cáo', 'chart', '#/GvReports'));
  if (r === 'gd') gv.push(n('gvunit', 'Tổng hợp đơn vị', 'unit', '#/GvReports'));
  gv.push(n('gvai', 'Mức độ dùng AI', 'ai', '#/GvAI'));
  const nav = [{ label: 'Không gian', items: [n('home', 'Trang của tôi', 'home', '#/Workspace')] }, { label: 'Giao việc', items: gv }];
  if (r === 'ld') nav.push({ label: 'Phòng Tổng hợp', items: [n('tables', 'Bảng dữ liệu', 'table', '#/Tables'), n('forms', 'Biểu mẫu', 'form', '#/FormBuilder'), n('proc', 'Quy trình', 'flow', '#/GvProcesses'), n('auto', 'Tự động hóa', 'bolt', '#/GvAutomation'), n('page', 'Trang của đơn vị', 'grid', '#/PageBuilder')] });
  return nav;
};
/* Quản trị hệ thống (Trần Minh Quân) */
const adminNav = (active) => {
  const n = (k, t, ic, href) => navIt(active, k, t, ic, href);
  return [
    { label: 'Không gian', items: [n('home', 'Trang của tôi', 'home', '#/Workspace')] },
    { label: 'Ứng dụng', items: [n('leave', 'Nghỉ phép', 'cal'), n('access', 'Quyền truy cập', 'key'), n('room', 'Đặt phòng họp', 'room'), n('req', 'Hồ sơ của tôi', 'file'), n('gv', 'Giao việc', 'task', '#/GvInterface')] },
    { label: 'Dữ liệu', items: [n('src', 'Nguồn dữ liệu', 'db', '#/Main'), n('sets', 'Bộ dữ liệu', 'table', '#/Tables')] },
    { label: 'Quản trị', items: [n('store', 'Kho tính năng', 'store', '#/FeatureStore'), n('packs', 'Quản lý gói', 'packs', '#/PackManage'), n('gvpack', 'Bộ Giao việc', 'box', '#/GvPack'), n('gvadmin', 'Quản trị Giao việc', 'cog', '#/GvAdmin'), n('build', 'Trình dựng trang', 'grid', '#/PageBuilder'), n('menu', 'Cấu hình menu', 'list', '#/MenuConfig'), n('acl', 'Phân quyền', 'shield'), n('log', 'Nhật ký', 'book')] }
  ];
};
/* Người đăng nhập */
const WHO6 = {
  ld: { ini: 'NA', name: 'Nguyễn Văn An', sub: 'Trưởng phòng · Phòng Tổng hợp' },
  cvTam: { ini: 'LT', name: 'Lê Minh Tâm', sub: 'Chuyên viên · Phòng Tổng hợp' },
  cvHa: { ini: 'PH', name: 'Phạm Thu Hà', sub: 'Chuyên viên · Phòng Tổng hợp' },
  cvLong: { ini: 'ĐL', name: 'Đỗ Văn Long', sub: 'Chuyên viên · Phòng Tổng hợp' },
  gd: { ini: 'TB', name: 'Trần Quốc Bảo', sub: 'Giám đốc · Ban Giám đốc' },
  admin: { ini: 'TQ', name: 'Trần Minh Quân', sub: 'Quản trị hệ thống · Phòng CNTT' }
};
const who6 = (w) => ({ av: w.ini, name: w.name, sub: w.sub });
const noop = () => {};
// Tình trạng thời hạn → lớp chip.
const TT = { 'Bình thường': 'chip chip-ok', 'Sắp hết thời lượng': 'chip chip-warn', 'Quá hạn': 'chip chip-err', 'Cần chú ý': 'chip chip-warn' };
// Màu số của thẻ số liệu: tw vàng, te đỏ, tk xanh lá; tb giữ màu chữ đậm.
const KP_N = { tw: 'text-warning', te: 'text-error', tk: 'text-success', tb: 'text-strong' };
const kp = (tone) => ({ nCls: 'text-xl font-semibold tabular-nums leading-tight ' + (KP_N[tone] || 'text-strong') });
// Khung, đầu khung và tiêu đề khối.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PH = 'flex items-center gap-2 px-4 py-3 border-b border-line';
const H = 'm-0 text-sm font-semibold text-strong';
// Hàng thưởng/phạt theo người: cột phạt (thanh dồn phải), trục, cột thưởng, ròng.
const PB = 'grid grid-cols-[120px_minmax(0,1fr)_1px_minmax(0,1fr)_54px] items-center';
// Ô tăng giảm điểm; chg là điểm đã đổi so với đề xuất.
const STEP = 'inline-flex items-center border rounded-md overflow-hidden';
const STEP_PLAIN = STEP + ' border-line-strong bg-white';
const STEP_CHG = STEP + ' border-warning-line bg-warning-bg';
const STEP_BTN = 'w-7 h-7 inline-flex items-center justify-center border-0 bg-transparent text-subtle cursor-pointer p-0 hover:bg-hover';
const STEP_B = 'text-center text-sm font-semibold tabular-nums';
// Dòng hạn mức điểm: ok trong trần, over vượt trần.
const QUOTA = { ok: 'text-xs font-medium text-success', over: 'text-xs font-medium text-error', plain: 'text-xs text-muted' };
const MINUS = 'M5 12h14';
const CHEV_L = 'M15 6l-6 6 6 6';

// Khung chọn tuần, kỳ: nút lùi, nhãn, nút tới.
function Period({ label, prev, next }) {
  return (
    <div className="inline-flex items-center border border-line rounded-md bg-white h-8">
      <button className="w-8 h-full inline-flex items-center justify-center p-0 border-0 bg-transparent text-subtle cursor-pointer rounded-l-md hover:bg-hover" type="button" aria-label={prev}><Icon d={CHEV_L} size={14} /></button>
      <span className="px-2 text-sm font-semibold text-strong tabular-nums">{label}</span>
      <button className="w-8 h-full inline-flex items-center justify-center p-0 border-0 bg-transparent text-subtle cursor-pointer rounded-r-md hover:bg-hover" type="button" aria-label={next}><Icon d={IC.chevR} size={14} /></button>
    </div>
  );
}
// Dải thẻ số liệu gọn trong một khung.
function KpiStrip({ items }) {
  return (
    <div className="grid grid-cols-4 border border-line rounded-lg bg-white divide-x divide-line">
      {items.map((k) => (
        <div key={k.l} className="flex flex-col gap-0.5 p-3 min-w-0">
          <span className="text-xs text-muted truncate">{k.l}</span>
          <span className={k.nCls}>{k.n}</span>
          <span className="text-xs text-muted truncate">{k.s}</span>
        </div>
      ))}
    </div>
  );
}
// Ô tăng giảm 0,5 điểm.
function Stepper05({ cls = STEP_PLAIN, bCls = 'text-strong', v, dec, inc, who }) {
  return (
    <span className={cls}>
      <button className={STEP_BTN} type="button" onClick={dec} aria-label={`Giảm điểm ${who}`}><Icon d={MINUS} size={14} /></button>
      <b className={`${STEP_B} min-w-11 ${bCls}`}>{v}</b>
      <button className={STEP_BTN} type="button" onClick={inc} aria-label={`Tăng điểm ${who}`}><Icon d={IC.plus} size={14} /></button>
    </span>
  );
}
const WR = [
  { id: 'r1', task: 'GV-0136', name: 'Báo cáo an toàn vệ sinh lao động quý 4', tt: 'Quá hạn', who: 'Phạm Thu Hà', pct: '80%', at: '03/12 16:40', rev: false, f: ['Hoàn thiện số liệu tai nạn, sự cố quý 4; tổng hợp kết quả huấn luyện ATVSLĐ.', 'Xong dự thảo lần 2, đã gửi Phòng An toàn góp ý.', 'Phòng An toàn gửi số liệu tháng 11 chậm.', 'Gia hạn tới 10/12 (đã gửi hồ sơ GH-0034).', 'BC_ATVSLD_Q4_duthao2.docx'] },
  { id: 'r2', task: 'GV-0141', name: 'Lập báo cáo tổng kết năm 2026', tt: 'Sắp hết thời lượng', who: 'Phạm Thu Hà', pct: '60%', at: '04/12 09:15', rev: false, f: ['Tổng hợp số liệu 11 tháng, dựng khung báo cáo theo mẫu Tổng công ty.', 'Xong phần I và II.', 'Chưa có.', 'Đề nghị các phòng gửi số liệu tháng 12 trước 10/12.', 'TongKet2026_khung.docx'] },
  { id: 'r3', task: 'GV-0139', name: 'Kiểm kê tài sản cuối năm', tt: 'Sắp hết thời lượng', who: 'Lê Minh Tâm', pct: '50%', at: '04/12 08:50', rev: false, f: ['Kiểm kê tầng 2 và kho lưu trữ.', 'Đã đối chiếu 214/430 tài sản.', 'Một số tài sản chưa dán mã.', 'Chưa có.', 'KiemKe_dot1.xlsx'] },
  { id: 'r4', task: 'DA-07', name: 'Số hóa hồ sơ lưu trữ 2026', tt: 'Cần chú ý', who: 'Phạm Thu Hà', pct: '67%', at: '03/12 17:05', rev: false, f: ['Nghiệm thu đợt số hóa hồ sơ 2019–2020.', '12/18 việc chi tiết xong.', 'Máy quét khổ A3 hỏng 2 ngày.', 'Thuê thêm máy quét trong tháng 12.', 'Không có'] },
  { id: 'r5', task: 'GV-0142', name: 'Theo dõi hợp đồng dịch vụ văn phòng', tt: 'Bình thường', who: 'Đỗ Văn Long', pct: '40%', at: '02/12 10:20', rev: true, f: ['Đối chiếu khối lượng vệ sinh, bảo vệ tháng 11.', 'Lập biên bản nghiệm thu tháng 11.', 'Chưa có.', 'Chưa có.', 'NghiemThu_T11.pdf'] },
  { id: 'r6', task: 'GV-0135', name: 'Cập nhật quy chế thi đua khen thưởng', tt: 'Bình thường', who: 'Đỗ Văn Long', pct: '75%', at: '01/12 15:30', rev: true, f: ['Tiếp thu ý kiến công đoàn vào dự thảo.', 'Xong dự thảo lần 3.', 'Chưa có.', 'Trình Giám đốc trong tuần sau.', 'QuyChe_TDKT_duthao3.docx'] }
];
const FLD = ['Nội dung báo cáo', 'Kết quả đạt được', 'Tiến độ cá nhân', 'Khó khăn / vướng mắc', 'Đề xuất / kiến nghị', 'Tệp đính kèm'];
const MISSING = [['ĐL', 'Đỗ Văn Long', 'GV-0138', 'Rà soát quy chế chi tiêu nội bộ', 'Tuần 23/11–29/11'], ['LT', 'Lê Minh Tâm', 'GV-0144', 'Chuẩn bị hội nghị người lao động', 'Tuần 23/11–29/11'], ['LT', 'Lê Minh Tâm', 'DA-09', 'Chuyển đổi số văn phòng (dự án)', 'Tuần 16/11–22/11']];
const PEOPLE = [['Phạm Thu Hà', 8, 1], ['Đỗ Văn Long', 4.5, 2], ['Lê Minh Tâm', 6, 1]];
const CRIT = [['Thưởng', 'K07 Hoàn thành trước hạn', 6], ['Thưởng', 'K05 Chất lượng báo cáo tốt', 5], ['Thưởng', 'K12 Sáng kiến được áp dụng', 4], ['Thưởng', 'K18 Hỗ trợ đơn vị khác', 3.5], ['Phạt', 'K21 Trễ hạn không báo cáo', -3], ['Phạt', 'K24 Báo cáo tuần trễ', -1]];
const TREND = [['T6', 9], ['T7', 11.5], ['T8', 10], ['T9', 12.5], ['T10', 13], ['T11', 14.5]];
const HS = [
  { id: 'K-1107', task: 'GV-0127 · Xây dựng kế hoạch công tác năm 2027', by: 'Phạm Thu Hà lập 03/12', lines: [['a', 'K07 Hoàn thành trước hạn', 3, 'Phạm Thu Hà', 1.5, 1.5, ''], ['b', 'K07 Hoàn thành trước hạn', 3, 'Đỗ Văn Long', 0.5, 0.5, ''], ['c', 'K07 Hoàn thành trước hạn', 3, 'Lê Minh Tâm', 1, 1, ''], ['d', 'K05 Chất lượng báo cáo tốt', 2, 'Phạm Thu Hà', 2, 2, '']] },
  { id: 'K-1109', task: 'GV-0125 · Số hóa sổ công văn đến 2025', by: 'Đỗ Văn Long lập 02/12', lines: [['e', 'K12 Sáng kiến được áp dụng', 5, 'Đỗ Văn Long', 2, 2, '']] },
  { id: 'K-1110', task: 'GV-0130 · Hỗ trợ Phòng Kỹ thuật lập hồ sơ thầu', by: 'Lê Minh Tâm lập 04/12', lines: [['f', 'K18 Hỗ trợ đơn vị khác', 2, 'Lê Minh Tâm', 1.5, 1.5, '']] }
];
const fk = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1)).replace('.', ',');
const sg = (x) => (x > 0 ? '+' : x < 0 ? '−' : '') + fk(Math.abs(x));
const sg1 = (x) => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(1).replace('.', ',');

const HELP_WEEK = (
  <>
    <h3>Báo cáo tuần</h3>
    <p>Rà soát báo cáo tuần theo từng công việc và nhắc người chưa gửi.</p>
    <ul>
      <li><b>Phải nộp</b>: việc Đang thực hiện có yêu cầu báo cáo tuần trong tuần đó. <b>Chưa báo cáo</b>: phải nộp mà chưa có báo cáo.</li>
      <li>Người gửi sửa được báo cáo tới khi báo cáo được rà soát; sau đó chỉ đọc.</li>
      <li>Chỉ Lãnh đạo phòng của việc được đánh dấu đã rà soát. Chọn nhiều dòng để rà soát cả loạt; dòng đã rà soát không chọn được.</li>
    </ul>
    <h3>Nhắc</h3>
    <p>Luồng Nhắc báo cáo tuần chạy thứ Sáu 15:00, một tin mỗi người. "Nhắc ngay" gửi thông báo với quyền người bấm.</p>
  </>
);
const HELP_K = (
  <>
    <h3>Điểm K tháng</h3>
    <p>Lập, duyệt hồ sơ K và theo dõi điểm thưởng, phạt của phòng theo kỳ.</p>
    <ul>
      <li>Chuyên viên lập hồ sơ K cho việc mình là thành viên; Lãnh đạo phòng duyệt, có thể giảm điểm từng người, hoặc trả lại kèm lý do.</li>
      <li>Trần điểm tính theo tiêu chí trên một công việc, cộng mọi hồ sơ của việc đó. Bước điểm 0,5; máy chủ cũng kiểm trần.</li>
      <li>Nhắc hạn đề xuất K: 07:00 ngày 5 hằng tháng, nhắc mọi chuyên viên.</li>
      <li>Sau khi đóng kỳ, không lập và không duyệt thêm hồ sơ của kỳ đó.</li>
    </ul>
  </>
);

function useGvReportK() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const mod = s.mod || 'week';
  const isWeek = mod === 'week';
  const wtab = s.wtab || 'list';
  const ktab = s.ktab || 'ov';
  const revd = s.revd || {};
  const wsel = s.wsel || {};
  const cur = s.cur || 'r1';
  const reminded = s.reminded || {};
  const isRev = (r) => r.rev || !!revd[r.id];
  const pendingIds = WR.filter((r) => !isRev(r)).map((r) => r.id);
  const selIds = pendingIds.filter((id) => wsel[id]);
  const allOn = pendingIds.length > 0 && selIds.length === pendingIds.length;
  const markReviewed = (ids) => { const n = { ...revd }; ids.forEach((id) => { n[id] = true; }); setState({ revd: n, wsel: {} }); };
  const rowOf = (r) => ({
    id: r.id, task: r.task, name: r.name, tt: r.tt, ttChip: TT[r.tt], who: r.who, pct: r.pct, at: r.at,
    on: r.id === cur, rev: isRev(r), checked: !!wsel[r.id],
    toggle: isRev(r) ? noop : () => setState({ wsel: { ...wsel, [r.id]: !wsel[r.id] } }),
    open: () => setState({ cur: r.id })
  });
  const pend = WR.filter((r) => !isRev(r));
  const done = WR.filter((r) => isRev(r));
  const curR = WR.find((r) => r.id === cur) || WR[0];
  const remindedCount = Object.keys(reminded).length;
  // Điểm K
  const tam = typeof s.tam === 'number' ? s.tam : 0.5;
  const ha2 = typeof s.ha2 === 'number' ? s.ha2 : 1.5;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v * 2) / 2));
  const form = [
    { name: 'K07 Hoàn thành trước hạn', max: 3, alloc: [['Phạm Thu Hà (chủ trì)', 1.5, null], ['Đỗ Văn Long', 0.5, null], ['Lê Minh Tâm', tam, 'tam']] },
    { name: 'K05 Chất lượng báo cáo tốt', max: 2, alloc: [['Phạm Thu Hà (chủ trì)', ha2, 'ha2']] }
  ];
  const over = [];
  const formV = form.map((c) => {
    const sum = c.alloc.reduce((a, x) => a + x[1], 0);
    const bad = sum > c.max;
    if (bad) over.push('Tiêu chí “' + c.name + '” đang phân bổ ' + fk(sum) + ' điểm, vượt quá điểm tối đa ' + fk(c.max) + '.');
    return {
      name: c.name, maxT: fk(c.max), bad,
      alloc: c.alloc.map(([who, v, key]) => ({ who, v: fk(v), edit: !!key, fixed: !key, dec: key ? () => setState({ [key]: clamp(v - 0.5, 0, 9), kErr: false, kSent: false }) : noop, inc: key ? () => setState({ [key]: clamp(v + 0.5, 0, 9), kErr: false, kSent: false }) : noop })),
      qCls: bad ? QUOTA.over : QUOTA.ok,
      qText: 'Đã phân bổ ' + fk(sum) + '/' + fk(c.max) + ' điểm' + (bad ? ': vượt quá ' + fk(c.max) + ' điểm tối đa của tiêu chí, phải giảm bớt' : sum < c.max ? ' · chia thiếu vẫn hợp lệ' : ' · vừa đủ điểm tối đa')
    };
  });
  const kAdj = s.kAdj || {};
  const kDone = s.kDone || {};
  const kRet = s.kRet || {};
  const kBack = s.kBack || {};
  const kReason = s.kReason || {};
  const kRetErr = s.kRetErr || {};
  const openCount = HS.filter((h) => !kDone[h.id] && !kBack[h.id]).length;
  const hsV = HS.map((h) => {
    const open = !kDone[h.id] && !kBack[h.id];
    const vals = {};
    h.lines.forEach(([lid, , , , , def]) => { vals[lid] = typeof kAdj[lid] === 'number' ? kAdj[lid] : def; });
    const byCrit = {};
    h.lines.forEach(([lid, crit, max]) => { byCrit[crit] = byCrit[crit] || { sum: 0, max }; byCrit[crit].sum += vals[lid]; });
    const bad = Object.keys(byCrit).filter((c) => byCrit[c].sum > byCrit[c].max);
    const total = h.lines.reduce((a, l) => a + vals[l[0]], 0);
    return {
      id: h.id, task: h.task, by: h.by, open, closed: !open,
      st: open ? 'Chờ duyệt' : kBack[h.id] ? 'Đã trả lại' : 'Đã duyệt 04/12', chip: open ? 'chip chip-warn' : kBack[h.id] ? 'chip chip-plain' : 'chip chip-ok',
      lines: h.lines.map(([lid, crit, max, who, prop, def, note]) => {
        const v = vals[lid];
        return { lid, crit, maxT: fk(max), who, prop: fk(prop), v: fk(v), note, stepCls: v !== prop ? STEP_CHG : STEP_PLAIN, bCls: v !== prop ? 'text-warning' : 'text-strong', dec: () => setState({ kAdj: { ...kAdj, [lid]: clamp(v - 0.5, 0, 9) } }), inc: () => setState({ kAdj: { ...kAdj, [lid]: clamp(v + 0.5, 0, 9) } }) };
      }),
      qCls: kBack[h.id] ? QUOTA.plain : bad.length ? QUOTA.over : QUOTA.ok,
      qOk: !kBack[h.id] && !bad.length, qBad: !kBack[h.id] && bad.length > 0,
      qText: kBack[h.id] ? 'Đã trả lại với lý do “' + (kReason[h.id] || '') + '”. Người lập nhận thông báo.' : bad.length ? 'Điểm duyệt vượt trần ở “' + bad.join('”, “') + '”' : 'Trong trần điểm của mọi tiêu chí',
      total: sg(total),
      retOpen: !!kRet[h.id] && open,
      showMain: open && !kRet[h.id],
      retErr: !!kRetErr[h.id],
      reason: kReason[h.id] || '',
      ret: () => setState({ kRet: { ...kRet, [h.id]: true } }),
      retCancel: () => setState({ kRet: { ...kRet, [h.id]: false }, kRetErr: { ...kRetErr, [h.id]: false } }),
      setReason: (ev) => { const v = (ev && ev.target && typeof ev.target.value === 'string') ? ev.target.value : ''; setState({ kReason: { ...(state.kReason || {}), [h.id]: v }, kRetErr: { ...(state.kRetErr || {}), [h.id]: false } }); },
      retSend: () => { const st = state || {}; const r = ((st.kReason || {})[h.id] || '').trim(); if (!r) { setState({ kRetErr: { ...(st.kRetErr || {}), [h.id]: true } }); return; } setState({ kBack: { ...(st.kBack || {}), [h.id]: true }, kRet: { ...(st.kRet || {}), [h.id]: false } }); },
      apvOff: bad.length > 0,
      apv: bad.length ? noop : () => setState({ kDone: { ...kDone, [h.id]: true } })
    };
  });
  const maxAbs = 9;
  const staffView = !isWeek && ktab === 'new';
  return {
    nav: gvNav(isWeek ? 'gvweek' : 'gvk', staffView ? 'cv' : 'ld'), who: who6(staffView ? WHO6.cvHa : WHO6.ld),
    title: isWeek ? 'Báo cáo tuần' : 'Điểm K tháng',
    mods: [['week', 'Báo cáo tuần'], ['k', 'Điểm K tháng']].map(([id, label]) => ({ label, on: id === mod, pick: () => setState({ mod: id }) })),
    isWeek, isK: !isWeek,
    closeAsk: !!s.closeAsk, askClose: () => setState({ closeAsk: true }), cancelClose: () => setState({ closeAsk: false }),
    kClosed: !!s.kClosed, doClose: () => setState({ closeAsk: false, kClosed: true, closeToast: true }),
    closeToast: !!s.closeToast, hideCloseToast: () => setState({ closeToast: false }),
    wk: {
      kpis: [['Phải nộp', '9', 'việc có yêu cầu báo cáo tuần', ''], ['Đã nộp', '6', '67%', 'tk'], ['Chờ rà soát', String(pend.length), pend.length ? 'tuần 30/11–06/12' : 'đã rà soát hết', pend.length ? 'tb' : 'tk'], ['Chưa báo cáo', '3', remindedCount ? 'đã nhắc ' + remindedCount + ' người' : 'Đỗ Văn Long, Lê Minh Tâm', 'te']].map(([l, n, sub, tone]) => ({ l, n, s: sub, ...kp(tone) })),
      tabs: [['list', 'Đã nộp', 6], ['missing', 'Chưa báo cáo', 3]].map(([id, l, n]) => ({ id, l, n, on: id === wtab, pick: () => setState({ wtab: id }) })),
      isList: wtab === 'list', isMissing: wtab === 'missing',
      allOn, allNone: pendingIds.length === 0,
      toggleAll: () => { const n = {}; if (!allOn) pendingIds.forEach((id) => { n[id] = true; }); setState({ wsel: n }); },
      selCount: String(selIds.length), hasSel: selIds.length > 0,
      bulk: selIds.length ? () => markReviewed(selIds) : noop,
      groups: [{ label: 'Chờ rà soát', n: pend.length, rows: pend.map(rowOf) }, { label: 'Đã rà soát', n: done.length, rows: done.map(rowOf) }].filter((g) => g.rows.length),
      missing: MISSING.map(([ini, who, task, name, last]) => ({ ini, who, task, name, last, done: !!reminded[task], notDone: !reminded[task], remind: () => setState({ reminded: { ...reminded, [task]: true } }) }))
    },
    wd: {
      task: curR.task, name: curR.name, who: curR.who, at: curR.at, pct: curR.pct,
      st: isRev(curR) ? 'Đã rà soát' : 'Chờ rà soát', chip: isRev(curR) ? 'chip chip-ok' : 'chip chip-warn',
      fields: FLD.map((k, i) => ({ k, v: i === 2 ? curR.pct : curR.f[i < 2 ? i : i - 1] })),
      pending: !isRev(curR), review: () => markReviewed([curR.id])
    },
    k: {
      lead: !staffView,
      tabs: [['ov', 'Tổng quan kỳ'], ['new', 'Lập hồ sơ K']].concat(staffView ? [] : [['apv', 'Duyệt K', openCount]]).map(([id, l, n]) => ({ id, l, n, on: id === ktab, pick: () => setState({ ktab: id }) })),
      isOv: ktab === 'ov', isNew: ktab === 'new', isApv: ktab === 'apv',
      kpis: [['Tổng thưởng', '+18,5', '3 người · 4 tiêu chí', 'tk'], ['Tổng phạt', '−4,0', '2 tiêu chí', 'te'], ['Điểm ròng của phòng', '+14,5', 'tháng 10: +13,0', 'tb'], ['Hồ sơ chờ duyệt', String(openCount), 'đóng kỳ 05/12 17:00', openCount ? 'tw' : 'tk']].map(([l, n, sub, tone]) => ({ l, n, s: sub, ...kp(tone) })),
      people: PEOPLE.map(([n, pos, neg]) => ({ n, posT: sg1(pos), negT: sg1(-neg), net: sg1(pos - neg), posW: Math.round(pos / maxAbs * 100) + '%', negW: Math.round(neg / maxAbs * 100) + '%' })),
      crit: CRIT.map(([t, n, v]) => ({ t, n, v: sg1(v), chip: t === 'Thưởng' ? 'chip chip-ok' : 'chip chip-err', vCls: v > 0 ? 'text-success' : 'text-error' })),
      trend: TREND.map(([m, v], i) => ({ m, v: sg1(v), h: Math.round(v / 16 * 100) + '%', cls: 'block w-full max-w-10 rounded-t-sm ' + (i === TREND.length - 1 ? 'bg-primary' : 'bg-primary-200') })),
      form: formV,
      showErr: !!s.kErr && over.length > 0, errText: over.join(' '),
      sent: !!s.kSent && over.length === 0, hideSent: () => setState({ kSent: false }),
      overNow: over.length > 0,
      submit: () => setState(over.length ? { kErr: true, kSent: false } : { kSent: true, kErr: false }),
      hs: hsV
    }
  };
}

export default function GvReportK() {
  const { nav, who, title, mods, isWeek, wk, wd, isK, k, closeAsk, askClose, cancelClose, kClosed, doClose, closeToast, hideCloseToast } = useGvReportK();
  const modSeg = (
    <div className="segmented" role="radiogroup" aria-label="Phân hệ">
      {(mods || []).map((m) => (
        <button key={m.label} className={m.on ? 'on' : ''} type="button" role="radio" aria-checked={m.on} onClick={m.pick}>{m.label}</button>
      ))}
    </div>
  );
  return (
    <Shell nav={nav} who={who} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <PageHeader
            crumbs={["Giao việc"]}
            title={title}
            meta={<span>Phòng Tổng hợp</span>}
            help={isWeek ? HELP_WEEK : HELP_K}
            actions={<>
              {modSeg}
              {isK && k.lead && !kClosed ? <button className="btn" type="button" onClick={askClose}>Đóng kỳ</button> : null}
            </>}
          />
          {isWeek ? (
            <>
              <div className="flex items-center gap-3 flex-wrap">
                <Period label="Tuần 30/11 – 06/12/2026" prev="Tuần trước" next="Tuần sau" />
                <span className="grow" />
                <span className="text-xs text-muted">Hạn nộp 17:00 thứ Sáu · tự động nhắc lúc 15:00 hôm nay</span>
              </div>
              <KpiStrip items={wk.kpis || []} />
              <div className="tabs" role="tablist" aria-label="Báo cáo tuần">
                {(wk.tabs || []).map((t) => (
                  <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.l}<span className="tab-count">{t.n}</span></button>
                ))}
              </div>
              {wk.isList ? (
                <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
                  <section className={PANEL} aria-label="Báo cáo đã nộp">
                    <div className={PH}>
                      <label className="flex gap-2 items-center text-sm cursor-pointer">
                        <input className="cb" type="checkbox" checked={wk.allOn} disabled={wk.allNone} onChange={wk.toggleAll} />
                        Chọn tất cả chờ rà soát
                      </label>
                      <span className="grow" />
                      <button className="btn sm primary" type="button" onClick={wk.bulk} disabled={!wk.hasSel}>Đánh dấu đã rà soát ({wk.selCount})</button>
                    </div>
                    <table className="table w-full table-fixed">
                      <colgroup><col className="w-10" /><col className="w-20" /><col /><col className="w-32" /><col className="w-18" /><col className="w-26" /></colgroup>
                      <thead>
                        <tr><th><span className="sr-only">Chọn</span></th><th>Mã</th><th>Công việc</th><th>Người báo cáo</th><th className="text-right">Tiến độ</th><th>Gửi lúc</th></tr>
                      </thead>
                      {(wk.groups || []).map((gr) => (
                        <tbody key={gr.label}>
                          <tr><th colSpan={6} className="bg-subtle-bg text-xs font-medium text-muted">{gr.label} · <span className="tabular-nums">{gr.n}</span></th></tr>
                          {(gr.rows || []).map((r) => (
                            <tr key={r.id} className={`clickable ${r.on ? 'bg-primary-50' : ''}`} style={r.on ? { boxShadow: 'inset 3px 0 0 var(--primary)' } : undefined} onClick={r.open} aria-selected={r.on}>
                              <td onClick={(ev) => ev.stopPropagation()}>
                                {r.rev ? null : <input className="cb align-middle" type="checkbox" checked={r.checked} onChange={r.toggle} aria-label={`Chọn ${r.task}`} />}
                              </td>
                              <td className="font-mono text-xs text-muted">{r.task}</td>
                              <td>
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="truncate min-w-0 text-fg">{r.name}</span>
                                  <span className={`${r.ttChip} flex-none`}>{r.tt}</span>
                                </div>
                              </td>
                              <td className="truncate">{r.who}</td>
                              <td className="text-right tabular-nums">{r.pct}</td>
                              <td className="text-xs text-muted tabular-nums">{r.at}</td>
                            </tr>
                          ))}
                        </tbody>
                      ))}
                    </table>
                  </section>
                  <aside className={PANEL + ' sticky top-3'} aria-label="Chi tiết báo cáo tuần">
                    <div className="px-4 py-3 border-b border-line flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2"><span className="font-mono text-xs text-muted">{wd.task} · tuần 30/11–06/12</span><span className={wd.chip}>{wd.st}</span></div>
                      <h2 className="m-0 text-base font-semibold text-strong">{wd.name}</h2>
                      <span className="text-xs text-muted">{wd.who} · gửi <span className="tabular-nums">{wd.at}</span></span>
                    </div>
                    <dl className="m-0 p-4 flex flex-col gap-2.5">
                      {(wd.fields || []).map((f) => (
                        <div key={f.k} className="flex flex-col gap-0.5"><dt className="text-xs font-medium text-muted">{f.k}</dt><dd className="m-0 text-sm leading-[1.5] text-fg">{f.v}</dd></div>
                      ))}
                    </dl>
                    <div className="px-4 py-3 border-t border-line flex flex-col gap-2.5">
                      <label className="af m-0">
                        <span className="af-label">Ghi chú rà soát (tùy chọn)</span>
                        <input className="input" placeholder="Ví dụ: bổ sung số liệu tháng 11" />
                      </label>
                      {wd.pending ? (
                        <button className="btn primary self-end" type="button" onClick={wd.review}>Đánh dấu đã rà soát</button>
                      ) : null}
                    </div>
                  </aside>
                </div>
              ) : null}
              {wk.isMissing ? (
                <section className={PANEL} aria-label="Chưa báo cáo">
                  <div className={PH}>
                    <h3 className={H}>Chưa báo cáo tuần 30/11 – 06/12</h3>
                    <span className="text-xs text-muted">· 3 việc đang thực hiện chưa có báo cáo tuần này</span>
                  </div>
                  <table className="table w-full table-fixed">
                    <colgroup><col className="w-52" /><col className="w-20" /><col /><col className="w-40" /><col className="w-44" /></colgroup>
                    <thead>
                      <tr><th>Người</th><th>Mã</th><th>Công việc / dự án</th><th>Báo cáo gần nhất</th><th><span className="sr-only">Thao tác</span></th></tr>
                    </thead>
                    <tbody>
                      {(wk.missing || []).map((m) => (
                        <tr key={m.task}>
                          <td><span className="flex gap-2 items-center"><span className="avatar w-7 h-7 text-xs">{m.ini}</span>{m.who}</span></td>
                          <td className="font-mono text-xs text-muted">{m.task}</td>
                          <td className="truncate">{m.name}</td>
                          <td className="text-muted tabular-nums">{m.last}</td>
                          <td className="text-right">
                            {m.done ? <span className="inline-flex items-center gap-1 text-xs text-success"><Icon d={IC.check} size={14} />Đã nhắc lúc 10:32</span> : null}
                            {m.notDone ? <button className="btn sm" type="button" onClick={m.remind}>Nhắc ngay</button> : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="m-0 px-4 py-2 border-t border-line text-xs text-muted">Người chưa gửi sẽ được nhắc tự động lúc 15:00 hôm nay.</p>
                </section>
              ) : null}
            </>
          ) : null}
          {isK ? (
            <>
              <div className="flex items-center gap-2 flex-wrap">
                <Period label="Tháng 11/2026" prev="Kỳ trước" next="Kỳ sau" />
                {kClosed ? <span className="chip chip-plain">Đã đóng</span> : <span className="chip chip-info">Đang thực hiện</span>}
                <span className="chip chip-warn">Đóng kỳ 05/12 17:00</span>
                <span className="grow" />
                <span className="text-xs text-muted">Nhắc hạn đề xuất K: 07:00 ngày 05/12, nhắc mọi chuyên viên</span>
              </div>
              <div className="tabs" role="tablist" aria-label="Điểm K tháng">
                {(k.tabs || []).map((t) => (
                  <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.l}{t.n != null ? <span className="tab-count">{t.n}</span> : null}</button>
                ))}
              </div>
              {k.isOv ? (
                <>
                  <KpiStrip items={k.kpis || []} />
                  <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-4 items-stretch">
                    <section className={PANEL} aria-label="Thưởng và phạt theo cá nhân">
                      <div className={PH}><h3 className={H}>Thưởng và phạt theo cá nhân · Tháng 11/2026</h3></div>
                      <div className="px-4 py-3">
                        <div className={PB + ' pb-1 text-xs text-muted font-medium'}>
                          <span>Người</span>
                          <span className="text-right pr-2">Phạt</span>
                          <span />
                          <span className="pl-2">Thưởng</span>
                          <span className="text-right">Ròng</span>
                        </div>
                        {(k.people || []).map((p) => (
                          <div key={p.n} className={PB + ' text-sm'}>
                            <span className="truncate min-w-0">{p.n}</span>
                            <span className="flex items-center justify-end pr-2"><span className="text-xs text-error tabular-nums mr-1.5">{p.negT}</span><i className="block h-3 rounded-sm bg-error/50" style={{ width: p.negW }} /></span>
                            <span className="h-7 bg-line-strong" />
                            <span className="flex items-center justify-start pl-2"><i className="block h-3 rounded-sm bg-success/60" style={{ width: p.posW }} /><span className="text-xs text-success tabular-nums ml-1.5">{p.posT}</span></span>
                            <b className="text-right font-semibold tabular-nums">{p.net}</b>
                          </div>
                        ))}
                      </div>
                      <div className="px-4 pt-3 pb-1 border-t border-line"><h3 className={H}>Điểm theo tiêu chí tháng này</h3></div>
                      <ul className="m-0 px-4 pb-3 list-none flex flex-col">
                        {(k.crit || []).map((c) => (
                          <li key={c.n} className="flex items-center gap-2 py-1 text-sm">
                            <span className={`${c.chip} w-16 justify-center flex-none`}>{c.t}</span>
                            <span className="flex-1 min-w-0 truncate">{c.n}</span>
                            <b className={`font-semibold tabular-nums ${c.vCls}`}>{c.v}</b>
                          </li>
                        ))}
                      </ul>
                    </section>
                    <section className={PANEL + ' flex flex-col'} aria-label="Xu hướng Điểm K ròng">
                      <div className={PH}><h3 className={H}>Xu hướng Điểm K ròng của phòng · 6 tháng</h3></div>
                      <div className="p-4 flex-1 flex flex-col">
                        <div className="flex gap-4 items-end flex-1 min-h-40 px-2 border-b border-line">
                          {(k.trend || []).map((v) => (
                            <div key={v.m} className="flex-1 flex flex-col items-center justify-end gap-1 h-full"><b className="text-xs font-semibold text-strong tabular-nums">{v.v}</b><i className={v.cls} style={{ height: v.h }} /></div>
                          ))}
                        </div>
                        <div className="flex gap-4 pt-1 px-2 text-xs text-muted">
                          {(k.trend || []).map((v) => (
                            <span key={v.m} className="flex-1 text-center">{v.m}</span>
                          ))}
                        </div>
                        <p className="mt-auto pt-3 mb-0 text-xs text-muted">Tháng 11 tạm tính, gồm 3 hồ sơ chờ duyệt theo điểm đề xuất.</p>
                      </div>
                    </section>
                  </div>
                </>
              ) : null}
              {k.isNew ? (
                <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
                  <section className={PANEL} aria-label="Lập hồ sơ K">
                    <div className={PH}>
                      <h3 className={H + ' flex-1'}>Lập hồ sơ K · Tháng 11/2026</h3>
                      <span className="chip chip-plain">Người lập: Phạm Thu Hà</span>
                    </div>
                    <div className="p-4 flex flex-col gap-2">
                      <div className="grid grid-cols-2 gap-3">
                        <label className="af m-0">
                          <span className="af-label">Công việc</span>
                          <input className="input" defaultValue="GV-0134 · Chuẩn bị tài liệu giao ban quý 4" readOnly />
                        </label>
                        <label className="af m-0">
                          <span className="af-label">Thành viên của việc</span>
                          <input className="input" defaultValue="Phạm Thu Hà (chủ trì) · Đỗ Văn Long · Lê Minh Tâm" readOnly />
                        </label>
                      </div>
                      <p className="m-0 text-xs text-muted">Hoàn thành 27/11, sớm 3 ngày so với hạn 30/11. Chỉ chọn được việc của kỳ đang mở mà bạn là thành viên.</p>
                    </div>
                    {(k.form || []).map((c) => (
                      <div key={c.name} className={`px-4 py-3 border-t border-line flex flex-col gap-2 ${c.bad ? 'bg-error-bg' : ''}`} role="group" aria-label={c.name}>
                        <div className="flex items-center gap-2">
                          <span className="chip chip-ok">Thưởng</span>
                          <b className="text-sm font-semibold text-strong flex-1 min-w-0">{c.name}</b>
                          <span className="text-xs text-muted">tối đa {c.maxT} điểm trên một công việc</span>
                        </div>
                        {(c.alloc || []).map((a) => (
                          <div key={a.who} className="grid grid-cols-[minmax(0,1fr)_130px] gap-3 items-center text-sm">
                            <span>{a.who}</span>
                            {a.edit ? <Stepper05 v={a.v} dec={a.dec} inc={a.inc} who={a.who} /> : null}
                            {a.fixed ? <span className={STEP_PLAIN + ' h-7 w-[102px] justify-center'}><b className={STEP_B + ' text-strong'}>{a.v}</b></span> : null}
                          </div>
                        ))}
                        <span className={`${c.qCls} inline-flex items-center gap-1`}>{c.bad ? <Icon d={IC.alert} size={13} /> : null}{c.qText}</span>
                      </div>
                    ))}
                    <div className="px-4 py-3 border-t border-line flex flex-col gap-3">
                      <button className="btn ghost sm self-start" type="button"><Icon d={IC.plus} size={14} />Thêm tiêu chí (33 tiêu chí K01–K33)</button>
                      <label className="af m-0">
                        <span className="af-label">Ghi chú chung của hồ sơ</span>
                        <textarea className="input min-h-13.5 leading-[1.5] py-1.75" rows={2} defaultValue="Tài liệu giao ban gửi trước 3 ngày, được Giám đốc khen tại cuộc họp." />
                      </label>
                      {k.showErr ? (
                        <p className="m-0 flex items-start gap-1.5 text-sm text-error" role="alert"><Icon d={IC.alert} size={15} className="flex-none mt-0.5" /><span><b className="font-semibold">Không gửi được.</b> {k.errText}</span></p>
                      ) : null}
                    </div>
                    <div className="px-4 py-3 border-t border-line flex gap-2 justify-end">
                      <button className="btn" type="button">Lưu nháp</button>
                      <button className={`btn primary${k.overNow ? ' opacity-60' : ''}`} type="button" aria-disabled={k.overNow || undefined} onClick={k.submit}>Gửi hồ sơ</button>
                    </div>
                  </section>
                  <aside className={PANEL + ' sticky top-3'} aria-label="Quy tắc hồ sơ K">
                    <div className="px-4 py-3 border-b border-line flex flex-col gap-0.5">
                      <h3 className={H}>Người duyệt</h3>
                      <span className="text-sm">Nguyễn Văn An · Lãnh đạo phòng</span>
                    </div>
                    <div className="p-4 flex flex-col gap-1.5">
                      <h3 className={H}>Quy định</h3>
                      <ol className="m-0 pl-4.5 text-xs leading-[1.6] text-subtle">
                        <li>Tổng điểm một tiêu chí trên một công việc không vượt điểm tối đa; chia thiếu vẫn hợp lệ.</li>
                        <li>Mỗi người chỉ nhận một tiêu chí một lần trên mỗi công việc trong kỳ.</li>
                        <li>Chỉ lập hồ sơ cho kỳ đang thực hiện.</li>
                        <li>Người được chọn mà để 0 điểm sẽ được cảnh báo trước khi gửi.</li>
                      </ol>
                    </div>
                  </aside>
                </div>
              ) : null}
              {k.isApv ? (
                <div className="flex flex-col gap-4">
                  {(k.hs || []).map((h) => (
                    <section key={h.id} className={PANEL} aria-label={`Hồ sơ ${h.id}`}>
                      <div className={PH + ' flex-wrap'}>
                        <span className="font-mono text-xs text-muted">{h.id}</span>
                        <b className="text-sm font-semibold text-strong">{h.task}</b>
                        <span className="text-xs text-muted">{h.by}</span>
                        <span className="grow" />
                        <span className={h.chip}>{h.st}</span>
                      </div>
                      <table className="table w-full table-fixed">
                        <colgroup><col className="w-[30%]" /><col className="w-36" /><col className="w-20" /><col className="w-36" /><col /></colgroup>
                        <thead>
                          <tr><th>Tiêu chí</th><th>Người</th><th className="text-right">Đề xuất</th><th>Điểm duyệt</th><th>Ghi chú của lãnh đạo</th></tr>
                        </thead>
                        <tbody>
                          {(h.lines || []).map((l) => (
                            <tr key={l.lid}>
                              <td className="truncate">{l.crit} <span className="text-xs text-muted">· tối đa {l.maxT}</span></td>
                              <td className="truncate">{l.who}</td>
                              <td className="text-right tabular-nums">{l.prop}</td>
                              <td>
                                {h.open ? <Stepper05 cls={l.stepCls} bCls={l.bCls} v={l.v} dec={l.dec} inc={l.inc} who={l.who} /> : null}
                                {h.closed ? <b className="font-semibold tabular-nums">{l.v}</b> : null}
                              </td>
                              <td><input className="input h-7 text-xs" defaultValue={l.note} placeholder="Ghi chú riêng cho người này (tùy chọn)" aria-label={`Ghi chú của lãnh đạo cho ${l.who}`} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {h.retOpen ? (
                        <div className="px-4 py-3 border-t border-line">
                          <label className="af m-0">
                            <span className="af-label">Lý do trả lại (bắt buộc)</span>
                            <input className="input" placeholder="Nhập lý do để người lập sửa lại" value={h.reason} onChange={h.setReason} aria-invalid={h.retErr || undefined} />
                            {h.retErr ? <span className="af-err" role="alert">Nhập lý do trả lại.</span> : null}
                          </label>
                        </div>
                      ) : null}
                      <div className="flex gap-2 items-center px-4 py-2.5 border-t border-line">
                        <span className={`${h.qCls} inline-flex items-center gap-1 min-w-0`}>{h.qOk ? <Icon d={IC.check} size={13} /> : null}{h.qBad ? <Icon d={IC.alert} size={13} /> : null}{h.qText}</span>
                        <span className="grow" />
                        <span className="text-xs text-muted">Tổng điểm duyệt <b className="text-sm font-semibold text-strong tabular-nums">{h.total}</b></span>
                        {h.showMain ? (
                          <>
                            <button className="btn sm" type="button" onClick={h.ret}>Trả lại</button>
                            {h.apvOff ? (
                              <Tip content="Điểm duyệt vượt trần" side="above" align="end">
                                <button className="btn sm primary" type="button" disabled>Duyệt hồ sơ</button>
                              </Tip>
                            ) : (
                              <button className="btn sm primary" type="button" onClick={h.apv}>Duyệt hồ sơ</button>
                            )}
                          </>
                        ) : null}
                        {h.retOpen ? (
                          <>
                            <button className="btn sm ghost" type="button" onClick={h.retCancel}>Thôi</button>
                            <button className="btn sm primary" type="button" onClick={h.retSend}>Gửi trả lại</button>
                          </>
                        ) : null}
                      </div>
                    </section>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </main>
      <ConfirmDialog open={closeAsk} title="Đóng kỳ Tháng 11/2026?" confirm="Đóng kỳ" onConfirm={doClose} onClose={cancelClose}>
        Sau khi đóng kỳ, không lập và không duyệt thêm hồ sơ K của kỳ này. Còn {k.kpis[3].n} hồ sơ chờ duyệt.
      </ConfirmDialog>
      {closeToast ? <Toast onDone={hideCloseToast}>Đã đóng kỳ Tháng 11/2026.</Toast> : null}
      {k.sent ? <Toast onDone={k.hideSent} ms={6000}>Đã gửi hồ sơ K-1111. Hồ sơ đang chờ Nguyễn Văn An duyệt. Theo dõi trong Hồ sơ của tôi.</Toast> : null}
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
