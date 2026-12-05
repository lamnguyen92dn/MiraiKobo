import { Fragment } from "react";
import { useMergeState, css } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";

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
const TT = { 'Bình thường': 'background: #e3f4ec; color: #0f6b4e;', 'Sắp hết thời lượng': 'background: #fdf1dc; color: #8a5300;', 'Quá hạn': 'background: #fde7e7; color: #a12a2a;', 'Cần chú ý': 'background: #fdf1dc; color: #8a5300;' };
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

// Thẻ số liệu: tw vàng, te đỏ; tk, tb chỉ đổi màu số.
const KP_B = 'flex flex-col gap-0.5 py-3 px-4 border rounded-[14px] min-w-0';
const KP_TONE = { tw: ' bg-[#fffbf3] border-[#f3dfb8]', te: ' bg-[#fff7f7] border-[#f2c9c9]' };
const KP_N = { tw: 'text-[#8a5300]', te: 'text-[#a12a2a]', tk: 'text-[#0f6b4e]', tb: 'text-primary' };
const kp = (tone) => ({ cls: KP_B + (KP_TONE[tone] || ' border-line bg-white'), nCls: 'text-[28px] font-semibold tabular-nums leading-[1.15] ' + (KP_N[tone] || 'text-strong') });
// Khung chọn tuần, kỳ: nút lùi, nhãn, nút tới.
const WK = 'inline-flex items-center gap-1 border border-line-strong rounded-[10px] bg-white p-0.5';
const WK_SPAN = 'py-0 px-2.5 text-[13px] font-semibold text-strong';
// Khối nội dung có bóng nhẹ (padding đặt riêng).
const WD = 'flex flex-col gap-2.5 border border-line rounded-2xl bg-white [box-shadow:0_1px_2px_rgb(16_24_40_/_.04),0_4px_16px_rgb(16_24_40_/_.04)] min-w-0';
// Hàng của danh sách dạng lưới; số cột đặt bằng biến --cols. HD là hàng tiêu đề, BT là hàng có vạch trên.
const ROW = 'grid grid-cols-[var(--cols)] gap-2.5 items-center px-2.5';
const ROW_HD = ROW + ' pt-0 pb-0.5 rounded-[10px] text-[11.5px] text-muted font-semibold';
const ROW_BT = ROW + ' py-2 text-[13px] border-t border-t-[#f1f2f5]';
// Ô đánh dấu; on là đã chọn, na là dòng không chọn được (ẩn ô).
const CBX_B = 'w-4.5 h-4.5 rounded-[5px] border-[1.5px] inline-flex items-center justify-center text-[12px] leading-none text-white cursor-pointer p-0';
const CBX = CBX_B + ' border-[#c9d0dc] bg-white';
const CBX_ON = CBX_B + ' bg-primary border-primary';
// Hàng thưởng/phạt theo người: cột phạt (thanh dồn phải), trục, cột thưởng.
const PB = 'grid grid-cols-[120px_minmax(0,1fr)_2px_minmax(0,1fr)_54px] items-center py-1.25';
// Ô tăng giảm điểm; chg là điểm đã đổi so với đề xuất.
const STEP = 'inline-flex items-center border rounded-[10px] overflow-hidden';
const STEP_PLAIN = STEP + ' border-line-strong bg-white';
const STEP_BTN = 'w-7 h-7 border-0 bg-white text-[#4b5563] cursor-pointer [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[15px] p-0 hover:bg-bg';
const STEP_B = 'text-center text-[13px] tabular-nums';
// Dòng hạn mức điểm: ok trong trần, over vượt trần.
const QUOTA = { ok: 'text-[12px] font-medium text-[#0f6b4e]', over: 'text-[12px] font-medium text-[#a12a2a]', plain: 'text-[12px] font-medium' };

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
    task: r.task, name: r.name, tt: r.tt, ttCss: TT[r.tt], who: r.who, pct: r.pct, at: r.at,
    // Dòng đang mở có vạch xanh bên trái; rê chuột vẫn đổi nền.
    cls: ROW_BT + ' cursor-pointer hover:bg-bg' + (r.id === cur ? ' bg-[#f2f5fc] [box-shadow:inset_3px_0_0_#1746a2]' : ''),
    cbx: isRev(r) ? CBX + ' invisible' : wsel[r.id] ? CBX_ON : CBX,
    toggle: isRev(r) ? noop : (e) => { if (e && e.stopPropagation) e.stopPropagation(); setState({ wsel: { ...wsel, [r.id]: !wsel[r.id] } }); },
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
      name: c.name, maxT: fk(c.max), cls: 'border rounded-[14px] py-3 px-3.5 flex flex-col gap-2 ' + (bad ? 'border-[#e8b4b4] bg-[#fffafa]' : 'border-line bg-white'),
      alloc: c.alloc.map(([who, v, key]) => ({ who, v: fk(v), edit: !!key, fixed: !key, dec: key ? () => setState({ [key]: clamp(v - 0.5, 0, 9), kErr: false, kSent: false }) : noop, inc: key ? () => setState({ [key]: clamp(v + 0.5, 0, 9), kErr: false, kSent: false }) : noop })),
      qCls: bad ? QUOTA.over : QUOTA.ok,
      qText: 'Đã phân bổ ' + fk(sum) + '/' + fk(c.max) + ' điểm' + (bad ? ' — vượt quá ' + fk(c.max) + ' điểm tối đa của tiêu chí, phải giảm bớt' : sum < c.max ? ' · chia thiếu vẫn hợp lệ' : ' · vừa đủ điểm tối đa')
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
        return { crit, maxT: fk(max), who, prop: fk(prop), v: fk(v), note, stepCls: v !== prop ? STEP + ' border-[#f3dfb8] bg-[#fffbf3]' : STEP_PLAIN, bCls: STEP_B + ' min-w-11 ' + (v !== prop ? 'text-[#8a5300]' : 'text-strong'), dec: () => setState({ kAdj: { ...kAdj, [lid]: clamp(v - 0.5, 0, 9) } }), inc: () => setState({ kAdj: { ...kAdj, [lid]: clamp(v + 0.5, 0, 9) } }) };
      }),
      qCls: kBack[h.id] ? QUOTA.plain : bad.length ? QUOTA.over : QUOTA.ok,
      qText: kBack[h.id] ? 'Đã trả lại với lý do “' + (kReason[h.id] || '') + '”. Người lập nhận thông báo.' : bad.length ? 'Điểm duyệt vượt trần ở “' + bad.join('”, “') + '”' : 'Trong trần điểm của mọi tiêu chí',
      total: sg(total),
      retOpen: !!kRet[h.id] && open,
      showMain: open && !kRet[h.id],
      retErr: !!kRetErr[h.id],
      ret: () => setState({ kRet: { ...kRet, [h.id]: true } }),
      retCancel: () => setState({ kRet: { ...kRet, [h.id]: false }, kRetErr: { ...kRetErr, [h.id]: false } }),
      setReason: (ev) => { const v = (ev && ev.target && typeof ev.target.value === 'string') ? ev.target.value : ''; setState({ kReason: { ...(state.kReason || {}), [h.id]: v }, kRetErr: { ...(state.kRetErr || {}), [h.id]: false } }); },
      retSend: () => { const st = state || {}; const r = ((st.kReason || {})[h.id] || '').trim(); if (!r) { setState({ kRetErr: { ...(st.kRetErr || {}), [h.id]: true } }); return; } setState({ kBack: { ...(st.kBack || {}), [h.id]: true }, kRet: { ...(st.kRet || {}), [h.id]: false } }); },
      apvCls: 'btn sm primary' + (bad.length ? ' opacity-50' : ''),
      apv: bad.length ? noop : () => setState({ kDone: { ...kDone, [h.id]: true } })
    };
  });
  const maxAbs = 9;
  const staffView = !isWeek && ktab === 'new';
  return {
    nav: gvNav(isWeek ? 'gvweek' : 'gvk', staffView ? 'cv' : 'ld'), who: who6(staffView ? WHO6.cvHa : WHO6.ld),
    crumb: isWeek ? 'Giao việc › Báo cáo tuần · Phòng Tổng hợp' : 'Giao việc › Điểm K tháng · Phòng Tổng hợp',
    title: isWeek ? 'Báo cáo tuần' : 'Điểm K tháng',
    subtitle: isWeek ? 'Rà soát báo cáo tuần theo từng công việc và nhắc người chưa gửi.' : 'Lập, duyệt hồ sơ K và theo dõi điểm thưởng, phạt của phòng theo kỳ.',
    mods: [['week', 'Báo cáo tuần'], ['k', 'Điểm K tháng']].map(([id, label]) => ({ label, on: id === mod, cls: id === mod ? 'on' : '', pick: () => setState({ mod: id }) })),
    isWeek, isK: !isWeek,
    wk: {
      kpis: [['Phải nộp', '9', 'việc có yêu cầu báo cáo tuần', ''], ['Đã nộp', '6', '67%', 'tk'], ['Chờ rà soát', String(pend.length), pend.length ? 'tuần 30/11–06/12' : 'đã rà soát hết', pend.length ? 'tb' : 'tk'], ['Chưa báo cáo', '3', remindedCount ? 'đã nhắc ' + remindedCount + ' người' : 'Đỗ Văn Long, Lê Minh Tâm', 'te']].map(([l, n, sub, tone]) => ({ l, n, s: sub, ...kp(tone) })),
      tabs: [['list', 'Đã nộp (6)'], ['missing', 'Chưa báo cáo (3)']].map(([id, l]) => ({ l, cls: id === wtab ? 'on' : '', pick: () => setState({ wtab: id }) })),
      isList: wtab === 'list', isMissing: wtab === 'missing',
      allCls: allOn ? CBX_ON : CBX,
      toggleAll: () => { const n = {}; if (!allOn) pendingIds.forEach((id) => { n[id] = true; }); setState({ wsel: n }); },
      selCount: String(selIds.length),
      bulkCls: 'btn sm primary' + (selIds.length ? '' : ' opacity-50'),
      bulk: selIds.length ? () => markReviewed(selIds) : noop,
      groups: [{ label: 'Chờ rà soát · ' + pend.length, rows: pend.map(rowOf) }, { label: 'Đã rà soát · ' + done.length, rows: done.map(rowOf) }].filter((g) => g.rows.length),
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
      tabs: [['ov', 'Tổng quan kỳ'], ['new', 'Lập hồ sơ K']].concat(staffView ? [] : [['apv', 'Duyệt K (' + openCount + ')']]).map(([id, l]) => ({ l, cls: id === ktab ? 'on' : '', pick: () => setState({ ktab: id }) })),
      isOv: ktab === 'ov', isNew: ktab === 'new', isApv: ktab === 'apv',
      kpis: [['Tổng thưởng', '+18,5', '3 người · 4 tiêu chí', 'tk'], ['Tổng phạt', '−4,0', '2 tiêu chí', 'te'], ['Điểm ròng của phòng', '+14,5', 'tháng 10: +13,0', 'tb'], ['Hồ sơ chờ duyệt', String(openCount), 'đóng kỳ 05/12 17:00', openCount ? 'tw' : 'tk']].map(([l, n, sub, tone]) => ({ l, n, s: sub, ...kp(tone) })),
      people: PEOPLE.map(([n, pos, neg]) => ({ n, posT: sg1(pos), negT: sg1(-neg), net: sg1(pos - neg), posW: 'width: ' + Math.round(pos / maxAbs * 100) + '%;', negW: 'width: ' + Math.round(neg / maxAbs * 100) + '%;' })),
      crit: CRIT.map(([t, n, v]) => ({ t, n, v: sg1(v), chip: t === 'Thưởng' ? 'chip chip-ok' : 'chip chip-err', css: v > 0 ? 'color: #0f6b4e;' : 'color: #a12a2a;' })),
      trend: TREND.map(([m, v], i) => ({ m, v: sg1(v), h: 'height: ' + Math.round(v / 16 * 100) + '%;', cls: 'block w-full max-w-10 rounded-t-md ' + (i === TREND.length - 1 ? 'bg-primary' : 'bg-[#b9c6e4]') })),
      form: formV,
      showErr: !!s.kErr && over.length > 0, errText: over.join(' '),
      sent: !!s.kSent && over.length === 0,
      submitCls: 'btn primary' + (over.length ? ' opacity-50' : ''),
      submit: () => setState(over.length ? { kErr: true, kSent: false } : { kSent: true, kErr: false }),
      hs: hsV
    }
  };
}

export default function GvReportK() {
  const { nav, who, crumb, title, subtitle, mods, isWeek, wk, wd, isK, k } = useGvReportK();
  return (
    <Shell nav={nav} who={who} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <header className="page-head">
            <div><p className="eyebrow">{crumb}</p><h1>{title}</h1><p className="sub">{subtitle}</p></div>
            <span className="grow" />
            <div className="segmented w-75" role="radiogroup" aria-label="Phân hệ">
              {(mods || []).map((m, i_m) => (
                <button key={i_m} className={m.cls} type="button" role="radio" aria-checked={m.on} onClick={m.pick}>{m.label}</button>
              ))}
            </div>
          </header>
          {isWeek ? (
            <>
              <div className="row-between gap-3">
                <div className={WK}>
                  <button className="icon-btn w-7 h-7" type="button" aria-label="Tuần trước">‹</button>
                  <span className={WK_SPAN}>Tuần 30/11 – 06/12/2026</span>
                  <button className="icon-btn w-7 h-7" type="button" aria-label="Tuần sau">›</button>
                </div>
                <span className="chip chip-plain">Phòng Tổng hợp</span>
                {" "}
                <span className="grow" />
                {" "}
                <small className="muted">Hạn nộp 17:00 thứ Sáu · tự động nhắc lúc 15:00 hôm nay</small>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {(wk.kpis || []).map((k, i_k) => (
                  <div key={i_k} className={k.cls}><span className="text-[12px] text-muted">{k.l}</span><span className={k.nCls}>{k.n}</span><span className="text-[11.5px] text-[#9aa1ad]">{k.s}</span></div>
                ))}
              </div>
              <div className="tabs">
                {(wk.tabs || []).map((t, i_t) => (
                  <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.l}</button>
                ))}
              </div>
              {wk.isList ? (
                <div className="grid grid-cols-[minmax(0,1fr)_380px] gap-4 items-start">
                  <div className={WD + ' py-2.5 px-1.5'}>
                    <div className="row-between py-0 px-2.5">
                      <span className="flex gap-2 items-center text-[13px]">
                        <button className={wk.allCls} type="button" onClick={wk.toggleAll} aria-label="Chọn tất cả chờ rà soát">✓</button>
                        Chọn tất cả chờ rà soát
                      </span>
                      {" "}
                      <button className={wk.bulkCls} type="button" onClick={wk.bulk}>Đánh dấu đã rà soát ({wk.selCount})</button>
                    </div>
                    {(wk.groups || []).map((gr, i_gr) => (
                      <Fragment key={i_gr}>
                        <div className="text-[11.5px] tracking-[.04em] uppercase text-muted font-semibold pt-2.5 pb-1 px-2.5">{gr.label}</div>
                        <div className={`${ROW_HD} [--cols:22px_64px_minmax(0,1fr)_118px_56px_92px]`}>
                          <span />
                          <span>Mã</span>
                          <span>Công việc</span>
                          <span>Người báo cáo</span>
                          <span>Tiến độ</span>
                          <span>Gửi lúc</span>
                        </div>
                        {(gr.rows || []).map((r, i_r) => (
                          <div key={i_r} className={`${r.cls} [--cols:22px_64px_minmax(0,1fr)_118px_56px_92px]`} onClick={r.open}>
                            <button className={r.cbx} type="button" onClick={r.toggle} aria-label="Chọn">✓</button>
                            <b className="mono text-[12px] font-mono">{r.task}</b>
                            <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{r.name} <span className="inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap" style={css(r.ttCss)}>{r.tt}</span></span>
                            <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{r.who}</span>
                            <span className="tabular-nums">{r.pct}</span>
                            <span className="muted text-[12px]">{r.at}</span>
                          </div>
                        ))}
                      </Fragment>
                    ))}
                  </div>
                  <aside className="card flex flex-col gap-2.5 sticky top-3" aria-label="Chi tiết báo cáo tuần">
                    <div className="row-between"><small className="mono font-mono">{wd.task} · tuần 30/11–06/12</small><span className={wd.chip}>{wd.st}</span></div>
                    <h3 className="m-0">{wd.name}</h3>
                    <small className="muted">{wd.who} · gửi {wd.at}</small>
                    {(wd.fields || []).map((f, i_f) => (
                      <div key={i_f} className="flex flex-col gap-0.75"><small className="text-[11.5px] text-muted font-semibold">{f.k}</small><span className="text-[13px] leading-[1.5] text-fg">{f.v}</span></div>
                    ))}
                    <div className="af m-0">
                      <span className="af-label">Ghi chú rà soát (tùy chọn)</span>
                      <input className="input" placeholder="Ví dụ: bổ sung số liệu tháng 11" aria-label="Ghi chú rà soát" />
                    </div>
                    {wd.pending ? (
                      <button className="btn primary" type="button" onClick={wd.review}>Đánh dấu đã rà soát</button>
                    ) : null}
                  </aside>
                </div>
              ) : null}
              {wk.isMissing ? (
                <div className={WD + ' p-4'}>
                  <div className="row-between">
                    <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Chưa báo cáo tuần 30/11 – 06/12</h3>
                    <small className="muted">3 việc đang thực hiện chưa có báo cáo tuần này</small>
                  </div>
                  <div>
                    <div className={`${ROW_HD} [--cols:minmax(0,1fr)_64px_minmax(0,1.6fr)_150px_170px]`}>
                      <span>Người</span>
                      <span>Mã</span>
                      <span>Công việc / dự án</span>
                      <span>Báo cáo gần nhất</span>
                      <span />
                    </div>
                    {(wk.missing || []).map((m, i_m) => (
                      <div key={i_m} className={`${ROW_BT} [--cols:minmax(0,1fr)_64px_minmax(0,1.6fr)_150px_170px]`}>
                        <span className="flex gap-2 items-center"><span className="avatar w-6.5 h-6.5 text-[11px]">{m.ini}</span>{m.who}</span>
                        <b className="mono text-[12px] font-mono">{m.task}</b>
                        <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{m.name}</span>
                        <span className="muted">{m.last}</span>
                        <span className="text-right">
                          {m.done ? (
                            <span className="chip chip-ok">Đã nhắc lúc 10:32</span>
                          ) : null}
                          {m.notDone ? (
                            <button className="btn sm" type="button" onClick={m.remind}>Nhắc ngay</button>
                          ) : null}
                        </span>
                      </div>
                    ))}
                  </div>
                  <small className="muted">Người chưa gửi sẽ được nhắc tự động lúc 15:00 hôm nay.</small>
                </div>
              ) : null}
            </>
          ) : null}
          {isK ? (
            <>
              <div className="row-between gap-3">
                <div className={WK}>
                  <button className="icon-btn w-7 h-7" type="button" aria-label="Kỳ trước">‹</button>
                  <span className={WK_SPAN}>Tháng 11/2026</span>
                  <button className="icon-btn w-7 h-7" type="button" aria-label="Kỳ sau">›</button>
                </div>
                <span className="chip chip-info">Đang thực hiện</span>
                <span className="chip chip-warn">Đóng kỳ 05/12 17:00</span>
                {" "}
                <span className="grow" />
                {" "}
                <small className="muted">Nhắc hạn đề xuất K: 07:00 ngày 05/12, nhắc mọi chuyên viên</small>
                {" "}
                {k.lead ? (
                  <button className="btn" type="button">Đóng kỳ</button>
                ) : null}
              </div>
              <div className="tabs">
                {(k.tabs || []).map((t, i_t) => (
                  <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.l}</button>
                ))}
              </div>
              {k.isOv ? (
                <>
                  <div className="grid grid-cols-4 gap-3">
                    {(k.kpis || []).map((x, i_x) => (
                      <div key={i_x} className={x.cls}>
                        <span className="text-[12px] text-muted">{x.l}</span>
                        <span className={x.nCls}>{x.n}</span>
                        <span className="text-[11.5px] text-[#9aa1ad]">{x.s}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-3.5 items-stretch">
                    <div className={WD + ' p-4'}>
                      <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Thưởng và phạt theo cá nhân · Tháng 11/2026</h3>
                      <div className={PB + ' text-[11.5px] text-muted font-semibold'}>
                        <span>Người</span>
                        <span className="text-right pr-1">Phạt</span>
                        <span />
                        <span className="pl-1">Thưởng</span>
                        <span className="text-right">Ròng</span>
                      </div>
                      {(k.people || []).map((p, i_p) => (
                        <div key={i_p} className={PB + ' text-[12.5px]'}>
                          <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{p.n}</span>
                          <span className="flex justify-end pr-1"><span className="text-[11.5px] text-[#a12a2a] mr-1.5">{p.negT}</span><i className="block h-3.5 rounded-sm bg-[#e29a9a]" style={css(p.negW)} /></span>
                          <span className="h-6 bg-[#c9d0dc]" />
                          <span className="flex justify-start pl-1"><i className="block h-3.5 rounded-sm bg-[#5fae8e]" style={css(p.posW)} /><span className="text-[11.5px] text-[#0f6b4e] ml-1.5">{p.posT}</span></span>
                          <b className="text-right tabular-nums">{p.net}</b>
                        </div>
                      ))}
                      <div className="border-t border-t-line pt-2.5 flex flex-col gap-1">
                        <p className="text-[11px] tracking-[.06em] uppercase text-[#9aa1ad] font-semibold m-0">Điểm theo tiêu chí tháng này</p>
                        {(k.crit || []).map((c, i_c) => (
                          <div key={i_c} className="row-between text-[12.5px]">
                            <span><span className={`${c.chip} text-[10.5px] mr-1.5`}>{c.t}</span>{c.n}</span>
                            <b style={css(c.css)}>{c.v}</b>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className={WD + ' p-4'}>
                      <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Xu hướng Điểm K ròng của phòng · 6 tháng</h3>
                      <div className="flex gap-3.5 items-end h-35 py-0 px-1.5 border-b border-b-line">
                        {(k.trend || []).map((v, i_v) => (
                          <div key={i_v} className="flex-1 flex flex-col items-center justify-end gap-1 h-full text-[11.5px] text-[#4b5563]"><b className="text-[11.5px] text-strong">{v.v}</b><i className={v.cls} style={css(v.h)} /></div>
                        ))}
                      </div>
                      <div className="flex gap-3.5 pt-1 pb-0 px-1.5 text-[11.5px] text-muted">
                        {(k.trend || []).map((v, i_v) => (
                          <span key={i_v} className="flex-1 text-center">{v.m}</span>
                        ))}
                      </div>
                      <small className="muted">Tháng 11 tạm tính, gồm 3 hồ sơ chờ duyệt theo điểm đề xuất.</small>
                    </div>
                  </div>
                </>
              ) : null}
              {k.isNew ? (
                <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
                  <div className={WD + ' p-4'}>
                    <div className="row-between">
                      <h3 className="font-semibold text-[14.5px] text-strong leading-[1.3] m-0">Lập hồ sơ K · Tháng 11/2026</h3>
                      <span className="chip chip-plain">Người lập: Phạm Thu Hà</span>
                    </div>
                    <div className="grid grid-cols-[1fr_1fr] gap-2.5">
                      <div className="af m-0">
                        <span className="af-label">Công việc</span>
                        <div className="input flex items-center">GV-0134 · Chuẩn bị tài liệu giao ban quý 4</div>
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Thành viên của việc</span>
                        <div className="input flex items-center">Phạm Thu Hà (chủ trì) · Đỗ Văn Long · Lê Minh Tâm</div>
                      </div>
                    </div>
                    <small className="muted">Hoàn thành 27/11, sớm 3 ngày so với hạn 30/11. Chỉ chọn được việc của kỳ đang mở mà bạn là thành viên.</small>
                    {(k.form || []).map((c, i_c) => (
                      <div key={i_c} className={c.cls}>
                        <div className="row-between">
                          <span className="flex gap-2 items-center">
                            <span className="chip chip-ok text-[10.5px]">Thưởng</span>
                            <b className="text-[13.5px] text-strong">{c.name}</b>
                          </span>
                          <small className="muted">tối đa {c.maxT} điểm trên một công việc</small>
                        </div>
                        {(c.alloc || []).map((a, i_a) => (
                          <div key={i_a} className="grid grid-cols-[minmax(0,1fr)_150px] gap-2.5 items-center text-[13px]">
                            <span>{a.who}</span>
                            {" "}
                            {a.edit ? (
                              <span className={STEP_PLAIN}>
                                <button className={STEP_BTN} type="button" onClick={a.dec} aria-label="Giảm">−</button>
                                <b className={STEP_B + ' min-w-11 text-strong'}>{a.v}</b>
                                <button className={STEP_BTN} type="button" onClick={a.inc} aria-label="Tăng">+</button>
                              </span>
                            ) : null}
                            {" "}
                            {a.fixed ? (
                              <span className={STEP_PLAIN}><b className={STEP_B + ' min-w-25 text-strong'}>{a.v}</b></span>
                            ) : null}
                          </div>
                        ))}
                        <span className={c.qCls}>{c.qText}</span>
                      </div>
                    ))}
                    <button className="btn sm self-start" type="button">+ Thêm tiêu chí (33 tiêu chí K01–K33)</button>
                    <div className="af m-0">
                      <span className="af-label">Ghi chú chung của hồ sơ</span>
                      <div className="input flex items-center">Tài liệu giao ban gửi trước 3 ngày, được Giám đốc khen tại cuộc họp.</div>
                    </div>
                    {k.showErr ? (
                      <div className="callout warn text-[13px]"><span><b>Không gửi được.</b> {k.errText}</span></div>
                    ) : null}
                    {k.sent ? (
                      <div className="callout info text-[13px]">
                        <span><b>Đã gửi hồ sơ K-1111.</b> Hồ sơ đang chờ Nguyễn Văn An duyệt. Theo dõi trong Hồ sơ của tôi.</span>
                      </div>
                    ) : null}
                    <div className="flex gap-2 justify-end">
                      <button className="btn" type="button">Lưu nháp</button>
                      <button className={k.submitCls} type="button" onClick={k.submit}>Gửi hồ sơ</button>
                    </div>
                  </div>
                  <aside className="card flex flex-col gap-2.5 sticky top-3" aria-label="Quy tắc hồ sơ K">
                    <p className="text-[11px] tracking-[.06em] uppercase text-[#9aa1ad] font-semibold m-0">Người duyệt</p>
                    <small className="text-[13px]">Nguyễn Văn An · Lãnh đạo phòng</small>
                    <p className="mt-1 text-[11px] tracking-[.06em] uppercase text-[#9aa1ad] font-semibold m-0">Quy định</p>
                    <ol className="m-0 pl-4.5 text-[12.5px] leading-[1.6] text-[#4b5563]">
                      <li>Tổng điểm một tiêu chí trên một công việc không vượt điểm tối đa; chia thiếu vẫn hợp lệ.</li>
                      <li>Mỗi người chỉ nhận một tiêu chí một lần trên mỗi công việc trong kỳ.</li>
                      <li>Chỉ lập hồ sơ cho kỳ đang thực hiện.</li>
                      <li>Người được chọn mà để 0 điểm sẽ được cảnh báo trước khi gửi.</li>
                    </ol>
                  </aside>
                </div>
              ) : null}
              {k.isApv ? (
                <>
                  {(k.hs || []).map((h, i_h) => (
                    <div key={i_h} className="border border-line rounded-[14px] bg-white overflow-hidden">
                      <div className="flex gap-2.5 items-center py-2.5 px-3.5 bg-[#fafbfc] border-b border-b-line flex-wrap">
                        <b className="mono text-[12.5px] font-mono">{h.id}</b>
                        <b className="text-[13.5px] text-strong">{h.task}</b>
                        <small className="muted">{h.by}</small>
                        <span className="grow" />
                        <span className={h.chip}>{h.st}</span>
                      </div>
                      <div className="py-1.5 px-1">
                        <div className={`${ROW_HD} [--cols:minmax(0,1.3fr)_minmax(0,1fr)_72px_132px_minmax(0,1.5fr)]`}>
                          <span>Tiêu chí</span>
                          <span>Người</span>
                          <span>Đề xuất</span>
                          <span>Điểm duyệt</span>
                          <span>Ghi chú của lãnh đạo</span>
                        </div>
                        {(h.lines || []).map((l, i_l) => (
                          <div key={i_l} className={`${ROW_BT} [--cols:minmax(0,1.3fr)_minmax(0,1fr)_72px_132px_minmax(0,1.5fr)]`}>
                            <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{l.crit} <small className="muted">· tối đa {l.maxT}</small></span>
                            <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{l.who}</span>
                            <span className="tabular-nums">{l.prop}</span>
                            <span>
                              {h.open ? (
                                <span className={l.stepCls}>
                                  <button className={STEP_BTN} type="button" onClick={l.dec} aria-label="Giảm">−</button>
                                  <b className={l.bCls}>{l.v}</b>
                                  <button className={STEP_BTN} type="button" onClick={l.inc} aria-label="Tăng">+</button>
                                </span>
                              ) : null}
                              {h.closed ? (
                                <b>{l.v}</b>
                              ) : null}
                            </span>
                            <input className="input h-7.5 text-[12.5px]" defaultValue={l.note} placeholder="Ghi chú riêng cho người này (tùy chọn)" aria-label="Ghi chú của lãnh đạo" />
                          </div>
                        ))}
                      </div>
                      {h.retOpen ? (
                        <div className="pt-0 pb-2.5 px-3.5">
                          <div className="af m-0">
                            <span className="af-label">Lý do trả lại (bắt buộc)</span>
                            <input className="input" placeholder="Nhập lý do để người lập sửa lại" aria-label="Lý do trả lại" onInput={h.setReason} onChange={h.setReason} />
                          </div>
                          {h.retErr ? (
                            <small className="text-[#a12a2a]">Nhập lý do trả lại.</small>
                          ) : null}
                        </div>
                      ) : null}
                      <div className="flex gap-2 items-center py-2.5 px-3.5 border-t border-t-line">
                        <span className={h.qCls}>{h.qText}</span>
                        <span className="grow" />
                        <small className="muted">Tổng điểm duyệt {h.total}</small>
                        {" "}
                        {h.showMain ? (
                          <>
                            <button className="btn sm" type="button" onClick={h.ret}>Trả lại</button>
                            <button className={h.apvCls} type="button" onClick={h.apv}>Duyệt hồ sơ</button>
                          </>
                        ) : null}
                        {" "}
                        {h.retOpen ? (
                          <>
                            <button className="btn sm ghost" type="button" onClick={h.retCancel}>Thôi</button>
                            <button className="btn sm primary" type="button" onClick={h.retSend}>Gửi trả lại</button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </>
              ) : null}
            </>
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
