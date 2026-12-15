import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, Badge, HelpTip, Stepper, ConfirmDialog, EmptyState, Toast, Icon, IC } from "../shared/ui.jsx";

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
const TABS = [
  { id: 'dx', label: 'Duyệt công việc', type: 'Đề xuất công việc' },
  { id: 'dc', label: 'Điều chỉnh', type: 'Điều chỉnh công việc' },
  { id: 'ht', label: 'Hoàn thành', type: 'Hoàn thành công việc' },
  { id: 'gh', label: 'Gia hạn', type: 'Gia hạn công việc' }
];
const H = (dot, t, s) => ({ dot, t, s: s || '' });
const ITEMS = {
  dx: [
    { id: 'GV-0147', pending: true, sec: 'Chờ tôi duyệt', st: 'Chờ duyệt', title: 'Khảo sát mức độ hài lòng nội bộ', who: 'Lê Minh Tâm', when: 'gửi 03/12 16:20', kind: 'dx',
      meta: [['Người đề xuất', 'Lê Minh Tâm'], ['Gửi lúc', '03/12 16:20'], ['Loại', 'Công việc thường']],
      hist: [H('ok', 'Lê Minh Tâm gửi hồ sơ Đề xuất công việc', '03/12 16:20 · 5/5 mục kiểm tra đạt'), H('cur', 'Chờ Nguyễn Văn An duyệt', 'Cấp 1 · Lãnh đạo phòng')] },
    { id: 'GV-0146', pending: false, sec: 'Đã xử lý', st: 'Đã trả lại', title: 'Sửa quy chế thi đua khen thưởng', who: 'Đỗ Văn Long', when: 'trả lại 28/11', kind: 'done',
      meta: [['Người đề xuất', 'Đỗ Văn Long'], ['Gửi lúc', '27/11 14:02']],
      kv: [['Loại', 'Công việc thường'], ['Hạn đề xuất', '20/12/2026'], ['Quyết định', 'Trả lại 28/11 10:15'], ['Lý do', 'Chờ hướng dẫn mới của Tổng công ty, đề xuất lại sau 15/12.']],
      lock: 'Đã trả lại ngày 28/11. Người gửi sửa và gửi lại trên chính hồ sơ này.',
      hist: [H('ok', 'Đỗ Văn Long gửi hồ sơ Đề xuất công việc', '27/11 14:02'), H('err', 'Nguyễn Văn An trả lại', '28/11 10:15 · "Chờ hướng dẫn mới của Tổng công ty, đề xuất lại sau 15/12."'), H('wait', 'Chờ người gửi sửa và gửi lại')] }
  ],
  dc: [
    { id: 'GV-0138', pending: false, sec: 'Chờ Chủ trì gửi lại', st: 'Chờ nhập lại', title: 'Rà soát quy chế chi tiêu nội bộ', who: 'Đỗ Văn Long', when: 'mở lại 02/12', kind: 'wait',
      meta: [['Chủ trì', 'Đỗ Văn Long'], ['Mở lại', '02/12 08:15'], ['Hạn', '30/11']],
      lock: 'Chưa có hồ sơ để duyệt. Có thể duyệt khi Chủ trì gửi hồ sơ Điều chỉnh.',
      hist: [H('err', 'GH-0029 bị trả lại', '25/11 · "Đề nghị tăng người phối hợp thay vì lùi hạn"'), H('ok', 'Nguyễn Văn An mở lại hồ sơ', '02/12 08:15'), H('flow', 'Đã thông báo Đỗ Văn Long', '02/12 08:15 · trong ứng dụng + Zalo'), H('flow', 'Nhắc hạn: Quá hạn 4 ngày', '04/12 07:00'), H('wait', 'Chờ Đỗ Văn Long gửi hồ sơ Điều chỉnh')] },
    { id: 'ĐC-0031', pending: false, sec: 'Đã xử lý', st: 'Đã duyệt', title: 'Điều chỉnh GV-0141 · Lập báo cáo tổng kết năm 2026', who: 'Phạm Thu Hà', when: 'duyệt 26/11', kind: 'dc',
      meta: [['Chủ trì', 'Phạm Thu Hà'], ['Gửi', '25/11 15:10'], ['Duyệt', '26/11 09:40'], ['Phiên bản', '1 → 2']],
      lock: 'Đã duyệt ngày 26/11. GV-0141 đang ở phiên bản 2.',
      hist: [H('ok', 'Nguyễn Văn An mở lại hồ sơ', '24/11 08:30'), H('ok', 'Phạm Thu Hà gửi hồ sơ Điều chỉnh', '25/11 15:10 · so với phiên bản 1'), H('ok', 'Nguyễn Văn An hiệu chỉnh tỷ lệ KNL01 rồi duyệt', '26/11 09:40'), H('flow', 'Luồng "Áp kết quả điều chỉnh": GV-0141 lên phiên bản 2', '26/11 09:40 · báo Phạm Thu Hà, Lê Minh Tâm')] }
  ],
  ht: [
    { id: 'GV-0133', pending: true, sec: 'Chờ tôi duyệt', st: 'Chờ duyệt', title: 'Tổng hợp nhu cầu đào tạo 2027', who: 'Đỗ Văn Long', when: 'gửi 03/12 09:10', kind: 'ht',
      meta: [['Chủ trì', 'Đỗ Văn Long'], ['Gửi lúc', '03/12 09:10'], ['Hạn', '05/12 · Sắp hết thời lượng'], ['Tiến độ', '100%']],
      hist: [H('ok', 'Đỗ Văn Long gửi hồ sơ Hoàn thành công việc', '03/12 09:10 · tự chấm 4 sao, 3 tệp minh chứng'), H('flow', 'Trạng thái chuyển sang Chờ duyệt hoàn thành', '03/12 09:10'), H('cur', 'Chờ Nguyễn Văn An chấm sao và duyệt', 'Cấp 1 · Lãnh đạo phòng')] },
    { id: 'GV-0129', pending: false, sec: 'Đã xử lý', st: 'Đã duyệt', title: 'Cập nhật danh mục hồ sơ lưu trữ', who: 'Phạm Thu Hà', when: 'duyệt 28/11', kind: 'done',
      meta: [['Chủ trì', 'Phạm Thu Hà'], ['Hạn', '25/11']],
      kv: [['Gửi lúc', '27/11 16:30'], ['Tự đánh giá', '★★★★☆ 4/5'], ['Lãnh đạo chấm', '★★★★☆ 4/5'], ['Kết quả', 'Hoàn thành 28/11 · Muộn 3 ngày']],
      lock: 'Đã duyệt ngày 28/11 với 4 sao.',
      hist: [H('ok', 'Phạm Thu Hà gửi hồ sơ Hoàn thành công việc', '27/11 16:30'), H('ok', 'Nguyễn Văn An duyệt, chấm 4 sao', '28/11 08:50'), H('flow', 'Luồng "Áp kết quả hoàn thành"', '28/11 08:50 · Hoàn thành muộn 3 ngày')] }
  ],
  gh: [
    { id: 'GH-0034', pending: true, sec: 'Chờ tôi duyệt', st: 'Chờ duyệt', title: 'Gia hạn GV-0136 · Báo cáo an toàn vệ sinh lao động quý 4', who: 'Phạm Thu Hà', when: 'gửi 02/12', kind: 'gh',
      meta: [['Chủ trì', 'Phạm Thu Hà'], ['Gửi lúc', '02/12 16:45'], ['Lần gia hạn', 'thứ 1']],
      hist: [H('ok', 'Phạm Thu Hà gửi hồ sơ Gia hạn', '02/12 16:45 · đề xuất 10/12'), H('ok', 'Đạt điều kiện gửi: không có yêu cầu gia hạn khác đang chờ · 10/12 > 03/12', '02/12 16:45'), H('flow', 'Nhắc hạn: GV-0136 Quá hạn 1 ngày', '04/12 07:00 · trong ứng dụng + Zalo'), H('cur', 'Chờ Nguyễn Văn An duyệt', 'Cấp 1 · Lãnh đạo phòng')] },
    { id: 'GH-0029', pending: false, sec: 'Đã xử lý', st: 'Đã trả lại', title: 'Gia hạn GV-0138 · Rà soát quy chế chi tiêu nội bộ', who: 'Đỗ Văn Long', when: 'trả lại 25/11', kind: 'done',
      meta: [['Chủ trì', 'Đỗ Văn Long'], ['Gửi lúc', '24/11 10:05']],
      kv: [['Hạn cũ → đề xuất', '30/11/2026 → 10/12/2026'], ['Quyết định', 'Trả lại 25/11 14:20'], ['Lý do trả lại', 'Đề nghị tăng người phối hợp thay vì lùi hạn.'], ['Sau đó', 'Hạn giữ 30/11, nay Quá hạn 4 ngày; công việc được mở lại để điều chỉnh ngày 02/12.']],
      lock: 'Đã trả lại ngày 25/11. Hạn giữ nguyên; thay đổi hạn và người phối hợp đi qua hồ sơ Điều chỉnh.',
      hist: [H('ok', 'Đỗ Văn Long gửi hồ sơ Gia hạn', '24/11 10:05 · đề xuất 10/12'), H('err', 'Nguyễn Văn An trả lại', '25/11 14:20 · "Đề nghị tăng người phối hợp thay vì lùi hạn."'), H('ok', 'Hạn giữ nguyên 30/11')] }
  ]
};
const CHIP = { 'Chờ duyệt': 'chip chip-info', 'Đã duyệt': 'chip chip-ok', 'Đã trả lại': 'chip chip-err', 'Chờ nhập lại': 'chip chip-warn' };
const QUICK = {
  dx: ['Bổ sung người phối hợp phần truyền thông', 'Ghi rõ sản phẩm đầu ra của khảo sát'],
  ht: ['Bổ sung biên bản họp làm minh chứng', 'Chưa có tờ trình ngân sách đã ký'],
  gh: ['Đề nghị tăng người phối hợp thay vì lùi hạn', 'Ghi rõ phân xưởng nào chậm số liệu'],
  dc: []
};
const AFTER = {
  dx: { flow: 'Luồng "Áp kết quả đề xuất"', text: 'công việc chuyển sang Đang thực hiện theo bản đã duyệt (kể cả chỗ bạn sửa) và thông báo người được giao.' },
  dc: { flow: 'Luồng "Áp kết quả điều chỉnh"', text: 'cập nhật công việc theo bản đã duyệt và tăng phiên bản.' },
  ht: { flow: 'Luồng "Áp kết quả hoàn thành"', text: 'công việc chuyển sang Hoàn thành. Nếu Trả lại, công việc về Đang thực hiện và Chủ trì được thông báo.' },
  gh: { flow: 'Luồng "Áp kết quả gia hạn"', text: 'cập nhật Hạn theo ngày được duyệt, tăng Số lần gia hạn và thông báo người đề xuất.' }
};
const PRIOS = ['Thấp', 'Trung bình', 'Cao', 'Khẩn'];
const GHD = [{ d: '08/12/2026', label: '08/12', day: 38 }, { d: '10/12/2026', label: '10/12 · đề xuất', day: 40 }, { d: '12/12/2026', label: '12/12', day: 42 }];
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Khung, đầu khung, tiêu đề khối.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PH = 'flex items-center gap-2 px-4 py-3 border-b border-line';
const HD = 'm-0 text-sm font-semibold text-strong';
// Bảng trong khung: cột đầu và cột cuối thẳng lề 16px với nội dung khung.
const TBL = 'table small w-full table-fixed [&_th:first-child]:pl-4 [&_td:first-child]:pl-4 [&_th:last-child]:pr-4 [&_td:last-child]:pr-4';
// Mục trong danh sách hồ sơ; on là hồ sơ đang xem.
const it = (on) => 'flex flex-col gap-0.5 w-full py-2 px-3 [font-family:inherit] border-0 rounded-md text-left cursor-pointer text-fg '
  + (on ? 'bg-primary-50 [box-shadow:inset_3px_0_0_var(--primary)]' : 'bg-transparent hover:bg-hover');
// Trường chỉ đọc và trường của biểu mẫu: nhãn, giá trị.
const FLD = 'flex flex-col gap-1 min-w-0';
const LBL = 'text-sm font-medium text-fg flex gap-1.5 items-center flex-wrap';
const VAL = 'm-0 text-sm text-fg leading-[1.5]';
// Phần tiếp theo trong khung chi tiết, tách bằng đường kẻ.
const SEC = 'flex flex-col gap-3 px-4 py-4 border-t border-line';
// Giá trị trước (gạch, đỏ) và sau (xanh) trong bảng so sánh.
const DIFF_A = 'bg-error-bg text-error line-through rounded-sm py-0 px-1';
const DIFF_B = 'bg-success-bg text-success rounded-sm py-0 px-1';
// Tệp đính kèm: ô đuôi tệp trung tính.
const EXT = 'w-7 h-7 rounded-md inline-flex items-center justify-center text-xs font-semibold flex-none bg-sunken text-subtle';
// Dòng lịch sử: chấm tròn bên trái theo loại, vạch nối xuống dòng sau (trừ dòng cuối).
const TL_LI = "relative pb-3 pl-5.5 text-sm leading-[1.45] text-fg before:content-[''] before:absolute before:left-[5.5px] before:top-4 before:bottom-0 before:w-px before:bg-line-strong last:before:hidden last:pb-0";
const TL_I = 'absolute left-0 top-1 rounded-full w-3 h-3';
const TL_DOT = {
  ok: TL_I + ' bg-success',
  cur: TL_I + ' bg-primary',
  err: TL_I + ' bg-error',
  flow: TL_I + ' bg-white border-2 border-faint',
  wait: TL_I + ' bg-white border-2 border-dashed border-line-strong'
};
const STAR_D = 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z';
const ICON_LOCK = 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3';
const ICON_ARROW = 'M5 12h14M13 6l6 6-6 6';
const OTHER = [['Phê duyệt dự án', 1, '#/GvProjectFlow'], ['Hoàn thành việc chi tiết', 2, '#/GvProjectFlow'], ['Xét duyệt phiếu KNL', 0, '#/GvEvaluation'], ['Duyệt K', 3, '#/GvReportK'], ['Hồi tố', 0, '#/GvTaskForm']];
const readVal = (e) => (typeof e === 'string' ? e : (e && e.target && typeof e.target.value === 'string' ? e.target.value : ''));
// Ngôi sao chấm điểm (tô hoặc rỗng).
function Star({ on, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={on ? 'text-warning-solid' : 'text-line-strong'}>
      <path d={STAR_D} fill="currentColor" />
    </svg>
  );
}

const HELP = (
  <>
    <h3>Hồ sơ chờ duyệt</h3>
    <p>Xử lý bốn loại hồ sơ công việc của phòng: xem nội dung, sửa phần được phép, rồi Duyệt hoặc Trả lại kèm lý do. Số trên mỗi thẻ là hồ sơ đang chờ bạn duyệt.</p>
    <dl>
      <dt>Duyệt công việc</dt><dd>Hồ sơ "Đề xuất công việc"</dd>
      <dt>Điều chỉnh</dt><dd>Hồ sơ "Điều chỉnh công việc"</dd>
      <dt>Hoàn thành</dt><dd>Hồ sơ "Hoàn thành công việc"</dd>
      <dt>Gia hạn</dt><dd>Hồ sơ "Gia hạn công việc"</dd>
    </dl>
    <h3>Quyết định</h3>
    <ul>
      <li>Chỉ có Duyệt hoặc Trả lại. Trả lại bắt buộc lý do; duyệt hoàn thành cần chấm sao.</li>
      <li>Quyết định không hoàn tác: hồ sơ khóa, mọi thay đổi tiếp theo phải là hồ sơ mới.</li>
      <li>Sau khi duyệt, luồng áp kết quả cập nhật công việc và báo người liên quan. Không luồng hay trợ lý nào duyệt thay người.</li>
    </ul>
    <h3>Sửa trước khi duyệt</h3>
    <p>Với đề xuất, bạn điều chỉnh được Ưu tiên, Hạn và thành viên trước khi duyệt. Mỗi chỗ sửa được ghi vào lịch sử hồ sơ.</p>
    <h3>Gia hạn</h3>
    <p>Mỗi việc chỉ có một hồ sơ gia hạn đang chờ; ngày đề xuất phải sau hạn cũ. Bạn có thể duyệt ngày khác ngày đề xuất.</p>
    <h3>Hàng chờ khác</h3>
    <p>Phê duyệt dự án, hoàn thành việc chi tiết, phiếu KNL, K và hồi tố được duyệt ở màn riêng. Tổng mọi hàng chờ là số trên menu.</p>
  </>
);

function useGvApprovals() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const tab = s.tab || 'dx';
  const selMap = s.sel || {};
  const dec = s.dec || {};
  const reasons = s.reason || {};
  const list = ITEMS[tab];
  const selId = selMap[tab] || (tab === 'dc' ? 'ĐC-0031' : list[0].id);
  const cur = list.find((x) => x.id === selId) || list[0];
  const d = dec[cur.id];
  const pending = cur.pending && !d;
  const reason = reasons[cur.id] || '';
  const err = s.err === cur.id ? s.errKind : '';
  const stars = s.stars || 0;
  // Đề xuất: sửa trước khi duyệt
  const prio = s.prio || 'Trung bình';
  const han = s.han || '31/12/2026';
  const addHa = !!s.addHa;
  const edits = [];
  if (prio !== 'Trung bình') edits.push({ k: 'Ưu tiên', a: 'Trung bình', b: prio });
  if (han !== '31/12/2026') edits.push({ k: 'Hạn', a: '31/12/2026', b: han });
  if (addHa) { edits.push({ k: 'Phối hợp', a: '(trống)', b: 'Phạm Thu Hà' }); edits.push({ k: 'KNL04', a: 'Tâm 100%', b: 'Tâm 60%, Hà 40%' }); }
  // Gia hạn
  const ghi = GHD.find((x) => x.d === (s.ghDate || '10/12/2026'));
  const pct = Math.round(((ghi.day - 34) / (ghi.day - 15)) * 100);
  const after = pct <= 25 ? 'Sắp hết thời lượng' : 'Bình thường';
  // Kết quả quyết định
  const short = (t) => (t.length > 70 ? t.slice(0, 70) + '…' : t);
  const RES = {
    dx: { ok: 'Đã duyệt GV-0147. Công việc chuyển sang Đang thực hiện' + (edits.length ? ' theo bản đã sửa (' + edits.length + ' chỗ sửa)' : '') + '; đã thông báo Lê Minh Tâm' + (addHa ? ', Phạm Thu Hà' : '') + '.', back: 'Đã trả lại GV-0147 cho Lê Minh Tâm. Lý do: "' + short(reason) + '". Công việc giữ trạng thái Chờ duyệt; người gửi sửa và gửi lại.' },
    ht: { ok: 'Đã duyệt hoàn thành GV-0133 với ' + stars + ' sao. Công việc Hoàn thành ngày 04/12, đúng hạn.', back: 'Đã trả lại GV-0133. Công việc về Đang thực hiện; đã thông báo Đỗ Văn Long. Lý do: "' + short(reason) + '".' },
    gh: { ok: 'Đã duyệt GH-0034. GV-0136 có hạn mới ' + ghi.d + ' · Tình trạng thời hạn: ' + after + '; đã thông báo Phạm Thu Hà.', back: 'Đã trả lại GH-0034 cho Phạm Thu Hà. Hạn giữ 03/12 (Quá hạn 1 ngày); người gửi sửa và gửi lại. Lý do: "' + short(reason) + '".' }
  };
  const hist = cur.hist.slice();
  if (cur.id === 'GV-0147' && edits.length) hist.splice(1, 0, H('ok', 'Nguyễn Văn An sửa trước khi duyệt', edits.map((x) => x.k + ': ' + x.a + ' → ' + x.b).join(' · ')));
  if (d) {
    hist.pop();
    hist.push(H(d === 'ok' ? 'ok' : 'err', 'Nguyễn Văn An ' + (d === 'ok' ? 'duyệt' : 'trả lại'), '04/12 10:30' + (reason ? ' · "' + short(reason) + '"' : '')));
    if (d === 'ok') hist.push(H('flow', AFTER[tab].flow, '04/12 10:30 · tự động'));
  }
  const stLabel = d ? (d === 'ok' ? 'Đã duyệt' : 'Đã trả lại') : cur.st;
  // Các bước của hồ sơ đang xem.
  let steps, step;
  if (cur.kind === 'wait') {
    steps = [{ label: 'Mở lại công việc', sub: '02/12' }, { label: 'Chủ trì gửi hồ sơ', sub: cur.who }, { label: 'Lãnh đạo phòng duyệt', sub: 'Nguyễn Văn An' }]; step = 1;
  } else if (stLabel === 'Đã trả lại') {
    steps = [{ label: 'Gửi hồ sơ', sub: cur.who }, { label: 'Lãnh đạo phòng trả lại', sub: 'Nguyễn Văn An' }, { label: 'Sửa và gửi lại', sub: cur.who }]; step = 2;
  } else {
    steps = [{ label: 'Gửi hồ sơ', sub: cur.who }, { label: 'Lãnh đạo phòng duyệt', sub: 'Nguyễn Văn An' }, { label: 'Áp kết quả', sub: 'Tự động' }]; step = stLabel === 'Đã duyệt' ? 3 : 1;
  }
  const pendingN = (t) => ITEMS[t].filter((x) => x.pending && !dec[x.id]).length;
  let secSeen = '';
  const items = list.map((x) => {
    const xd = dec[x.id];
    const st = xd ? (xd === 'ok' ? 'Đã duyệt' : 'Đã trả lại') : x.st;
    const hasSec = x.sec !== secSeen; secSeen = x.sec;
    const sm = { ...selMap };
    return { id: x.id, title: x.title, who: x.who, when: x.when, st, chip: CHIP[st], sec: x.sec, hasSec, on: x.id === cur.id, cls: it(x.id === cur.id), pick: () => { sm[tab] = x.id; setState({ sel: sm, err: '' }); } };
  });
  // Bấm Duyệt / Trả lại: kiểm lý do, sao; đạt thì hỏi xác nhận vì quyết định không hoàn tác.
  const decide = (kind) => {
    if (kind === 'back' && !reason.trim()) { setState({ err: cur.id, errKind: 'reason' }); return; }
    if (kind === 'ok' && tab === 'ht' && !stars) { setState({ err: cur.id, errKind: 'stars' }); return; }
    setState({ ask: kind, err: '' });
  };
  const toastId = s.toast || '';
  return {
    nav: gvNav('gvinbox', 'ld'),
    who: WHO6.ld,
    tabLabel: TABS.find((t) => t.id === tab).label,
    tabs: TABS.map((t) => ({ ...t, count: pendingN(t.id), on: t.id === tab, pick: () => setState({ tab: t.id, err: '' }) })),
    pendingText: pendingN(tab) + ' chờ tôi duyệt',
    noPending: pendingN(tab) === 0 && !list.some((x) => x.pending),
    emptyText: 'Không có yêu cầu điều chỉnh nào chờ duyệt.',
    items,
    cur: { code: cur.id, title: cur.title, st: stLabel, chip: CHIP[stLabel], meta: cur.meta.map(([k, v]) => ({ k, v })), kv: (cur.kv || []).map(([k, v]) => ({ k, v })), steps, step },
    isDx: cur.kind === 'dx', isDc: cur.kind === 'dc', isWait: cur.kind === 'wait', isHt: cur.kind === 'ht', isGh: cur.kind === 'gh', isDone: cur.kind === 'done',
    dx: {
      prios: PRIOS.map((p) => ({ label: p, on: p === prio, pick: () => { if (pending) setState({ prio: p }); } })),
      hans: ['31/12/2026', '26/12/2026'].map((h, i) => ({ label: h + (i === 0 ? ' · đề xuất' : ''), on: h === han, pick: () => { if (pending) setState({ han: h }); } })),
      prioEdited: prio !== 'Trung bình', hanEdited: han !== '31/12/2026', memEdited: addHa,
      members: [{ name: 'Lê Minh Tâm', role: 'Chủ trì' }].concat(addHa ? [{ name: 'Phạm Thu Hà', role: 'Phối hợp' }] : []),
      haLabel: addHa ? 'Bỏ Phạm Thu Hà' : 'Thêm Phối hợp', haAdd: !addHa,
      toggleHa: () => { if (pending) setState({ addHa: !addHa }); },
      rows: [{ name: 'Lê Minh Tâm', role: 'Chủ trì', a: '100%', b: addHa ? '60%' : '100%' }].concat(addHa ? [{ name: 'Phạm Thu Hà', role: 'Phối hợp', a: '0%', b: '40%' }] : []),
      editTitle: edits.length ? 'Bạn đã sửa ' + edits.length + ' chỗ so với bản đề xuất' : '',
      edits, locked: !pending
    },
    dc: (() => {
      const v = s.dcView || 'ver';
      const ver = v === 'ver';
      return {
        views: [['ver', 'Hiện tại ↔ Đề xuất điều chỉnh'], ['lead', 'Chủ trì đề xuất ↔ Lãnh đạo hiệu chỉnh']].map(([id, label]) => ({ label, on: id === v, pick: () => setState({ dcView: id }) })),
        colA: ver ? 'Phiên bản 1 (hiện tại lúc gửi)' : 'Chủ trì đề xuất', colB: ver ? 'Phiên bản 2 (đề xuất, đã duyệt)' : 'Lãnh đạo hiệu chỉnh',
        rows: ver ? [
          { k: 'Ưu tiên', a: 'Trung bình', b: 'Cao' },
          { k: 'Phối hợp', a: '(trống)', b: 'Lê Minh Tâm' },
          { k: 'Mô tả', a: 'Tổng hợp số liệu 12 tháng của các phòng.', b: 'Tổng hợp số liệu 12 tháng của các phòng; Lê Minh Tâm viết phần chuyển đổi số.' },
          { k: 'Tỷ lệ thành viên theo KNL', a: 'KNL01: Hà 100%', b: 'KNL01: Hà 80%, Tâm 20%' }
        ] : [
          { k: 'Tỷ lệ thành viên theo KNL', a: 'KNL01: Hà 70%, Tâm 30%', b: 'KNL01: Hà 80%, Tâm 20%' }
        ],
        note: ver ? '4 trên 11 trường thay đổi.' : 'Lãnh đạo điều chỉnh 1 trường trước khi duyệt.'
      };
    })(),
    remind: () => setState({ reminded: true }),
    reminded: !!s.reminded,
    remindLabel: s.reminded ? 'Đã nhắc lại Đỗ Văn Long lúc 10:30' : 'Nhắc lại Đỗ Văn Long',
    ht: {
      stars: [1, 2, 3, 4, 5].map((n) => ({ n, on: n === stars, fill: n <= stars, pick: () => { if (pending) setState({ stars: n, err: '' }); } })),
      starText: stars ? stars + '/5' : 'chưa chấm',
      starErr: err === 'stars'
    },
    gh: {
      dates: GHD.map((x) => ({ label: x.label, on: x.d === ghi.d, pick: () => { if (pending) setState({ ghDate: x.d }); } })),
      date: ghi.d, pct, after
    },
    canAct: pending, cannotAct: !pending,
    lockText: d ? 'Đã quyết định lúc 04/12 10:30. Hồ sơ đã khóa; mọi thay đổi tiếp theo phải là hồ sơ mới.' : (cur.lock || ''),
    noteLabel: tab === 'dx' ? 'Nội dung chỉ đạo / lý do trả lại' : (tab === 'gh' ? 'Chỉ đạo / lý do trả lại' : 'Nhận xét / lý do trả lại'),
    notePh: 'Tùy chọn khi Duyệt · bắt buộc khi Trả lại',
    reasonText: reason,
    reasonCls: 'input h-auto min-h-18 resize-y' + (err === 'reason' ? ' invalid' : ''),
    reasonErr: err === 'reason',
    reasonErrText: 'Vui lòng nhập lý do trả lại.',
    typeReason: (e) => setState({ reason: { ...reasons, [cur.id]: readVal(e) }, err: '' }),
    quick: QUICK[tab].map((t) => ({ t, pick: () => setState({ reason: { ...reasons, [cur.id]: t }, err: '' }) })),
    rejectLabel: 'Trả lại',
    approve: () => decide('ok'),
    reject: () => decide('back'),
    ask: pending ? (s.ask || '') : '',
    cancelAsk: () => setState({ ask: '' }),
    confirmAsk: () => setState({ dec: { ...dec, [cur.id]: s.ask }, ask: '', err: '', toast: cur.id }),
    toast: toastId && dec[toastId] && RES[tab] && toastId === cur.id ? RES[tab][dec[toastId]] : '',
    hideToast: () => setState({ toast: '' }),
    reasonShort: short(reason),
    afterFlow: AFTER[tab].text,
    hist,
    noop: () => {}
  };
}

export default function GvApprovals() {
  const { nav, who, tabLabel, tabs, pendingText, noPending, emptyText, items, cur, isDx, dx, isDc, dc, isWait, remind, reminded, remindLabel, isHt, ht, isGh, gh, isDone, canAct, noteLabel, notePh, typeReason, reasonCls, reasonText, reasonErr, reasonErrText, quick, approve, reject, rejectLabel, cannotAct, lockText, noop, ask, cancelAsk, confirmAsk, toast, hideToast, reasonShort, afterFlow, hist } = useGvApprovals();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="chip">
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={['Giao việc']}
            title="Hồ sơ chờ duyệt"
            meta={<span>Người duyệt <b>Nguyễn Văn An</b> · Trưởng phòng</span>}
            help={HELP}
            tabs={
              <div className="tabs" role="tablist" aria-label="Loại hồ sơ">
                {(tabs || []).map((t) => (
                  <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
                    {t.label}<span className="tab-count">{t.count}</span>
                  </button>
                ))}
              </div>
            }
          />
          <div className="grid grid-cols-[264px_minmax(0,1fr)_300px] gap-4 items-start">
            <div className="flex flex-col gap-4 min-w-0">
            <nav className={PANEL} aria-label="Danh sách hồ sơ">
              <div className={PH}><h2 className={HD}>{tabLabel}</h2><span className="ml-auto text-xs text-muted">{pendingText}</span></div>
              {noPending ? <EmptyState compact title="Không có hồ sơ chờ duyệt">{emptyText}</EmptyState> : null}
              <div className="flex flex-col pb-1.5">
                {(items || []).map((x) => (
                  <Fragment key={x.id}>
                    {x.hasSec ? <div className="text-xs font-medium text-muted px-4 pt-2.5 pb-1">{x.sec}</div> : null}
                    <div className="px-1.5">
                      <button className={x.cls} type="button" aria-current={x.on || undefined} onClick={x.pick}>
                        <span className="flex items-center justify-between gap-1.5"><small className="font-mono text-xs text-muted">{x.id}</small><span className={x.chip}>{x.st}</span></span>
                        <span className="text-sm font-medium text-strong leading-snug">{x.title}</span>
                        <small className="text-xs text-muted">{x.who} · {x.when}</small>
                      </button>
                    </div>
                  </Fragment>
                ))}
              </div>
            </nav>
            <nav className={PANEL} aria-label="Hàng chờ khác">
              <div className={PH}><h2 className={HD}>Hàng chờ khác</h2></div>
              <ul className="list-none m-0 py-1.5 px-1.5 flex flex-col">
                {OTHER.map(([t, n, href]) => (
                  <li key={t}>
                    <a className="flex items-center justify-between gap-2 h-8 px-2.5 rounded-md text-sm text-fg no-underline hover:bg-hover hover:text-strong" href={href}>
                      {t}<span className={n ? 'tab-count bg-primary-100 text-primary' : 'tab-count'}>{n}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            </div>
            <section className={PANEL} aria-label="Chi tiết hồ sơ">
              <div className="flex flex-col gap-1.5 px-4 py-3">
                <div className="flex items-center gap-2"><span className="font-mono text-xs text-muted">{cur.code}</span><span className={`${cur.chip} ml-auto`}>{cur.st}</span></div>
                <h2 className="m-0 text-base font-semibold text-strong leading-snug">{cur.title}</h2>
                <dl className="flex flex-wrap gap-y-1 gap-x-4 m-0 text-xs text-muted">
                  {(cur.meta || []).map((mt) => (
                    <div key={mt.k}><dt className="inline">{mt.k} </dt><dd className="inline m-0 text-fg font-medium">{mt.v}</dd></div>
                  ))}
                </dl>
              </div>
              <div className="px-4 py-3 border-t border-line bg-subtle-bg">
                <Stepper label="Các bước của hồ sơ" steps={cur.steps || []} current={cur.step} />
              </div>
              {isDx ? (
                <>
                  <div className={SEC}>
                    <div className={FLD}>
                      <span className={LBL}>Nội dung thực hiện</span>
                      <p className={VAL}>Thiết kế phiếu khảo sát, gửi toàn công ty qua eOffice, tổng hợp kết quả và đề xuất cải tiến.</p>
                    </div>
                    <div className="flex gap-x-6 gap-y-3 flex-wrap">
                      <div className={FLD}>
                        <span className={LBL}>Ưu tiên{dx.prioEdited ? <Badge tone="info">Đã sửa</Badge> : null}</span>
                        <div className="segmented w-fit" role="radiogroup" aria-label="Ưu tiên">
                          {(dx.prios || []).map((o) => (
                            <button key={o.label} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} disabled={dx.locked && !o.on} onClick={o.pick}>{o.label}</button>
                          ))}
                        </div>
                      </div>
                      <div className={FLD}>
                        <span className={LBL}>Hạn <span className="font-normal text-muted">(bắt đầu 08/12)</span>{dx.hanEdited ? <Badge tone="info">Đã sửa</Badge> : null}</span>
                        <div className="segmented w-fit" role="radiogroup" aria-label="Hạn">
                          {(dx.hans || []).map((o) => (
                            <button key={o.label} className={`${o.on ? 'on' : ''} tabular-nums`} type="button" role="radio" aria-checked={o.on} disabled={dx.locked && !o.on} onClick={o.pick}>{o.label}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>Thành viên{dx.memEdited ? <Badge tone="info">Đã sửa</Badge> : null}</span>
                      <div className="flex gap-1.5 flex-wrap items-center">
                        {(dx.members || []).map((pp) => (
                          <span key={pp.name} className="inline-flex gap-1.5 items-center h-7 px-2 rounded-md bg-sunken text-sm"><span className="text-strong">{pp.name}</span><small className="text-xs text-muted">{pp.role}</small></span>
                        ))}
                        {dx.locked ? null : <button className="btn sm ghost" type="button" onClick={dx.toggleHa}>{dx.haAdd ? <Icon d={IC.plus} /> : null}{dx.haLabel}</button>}
                      </div>
                    </div>
                  </div>
                  <table className={`${TBL} border-t border-line`} aria-label="Ma trận tỷ lệ thành viên theo KNL">
                    <colgroup><col className="w-44" /><col /><col /></colgroup>
                    <thead>
                      <tr><th>Thành viên</th><th className="whitespace-normal"><span className="font-mono">KNL01</span> Tổng hợp – báo cáo · 60%</th><th className="whitespace-normal"><span className="font-mono">KNL04</span> Nhân sự – đào tạo · 40%</th></tr>
                    </thead>
                    <tbody>
                      {(dx.rows || []).map((r) => (
                        <tr key={r.name}><td><span className="block text-fg">{r.name}</span><small className="text-xs text-muted">{r.role}</small></td><td className="tabular-nums">{r.a}</td><td className="tabular-nums">{r.b}</td></tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-subtle-bg">
                        <td className="border-t border-line font-medium text-strong">Tổng mỗi cột</td>
                        <td className="border-t border-line"><span className="chip chip-ok tabular-nums">100% · đủ</span></td>
                        <td className="border-t border-line"><span className="chip chip-ok tabular-nums">100% · đủ</span></td>
                      </tr>
                    </tfoot>
                  </table>
                  <div className={SEC}>
                    <div className={FLD}>
                      <span className={LBL}>Tài liệu đính kèm</span>
                      <div className="flex gap-2.5 items-center text-sm"><span className={EXT}>DOC</span><span className="flex-1 min-w-0 truncate">mau-phieu-khao-sat.docx</span><small className="text-xs text-muted tabular-nums">46 KB</small></div>
                    </div>
                    {(dx.edits || []).length ? (
                      <div className="flex flex-col gap-1 rounded-md bg-subtle-bg py-2.5 px-3 text-sm">
                        <b className="font-semibold text-strong">{dx.editTitle}</b>
                        {(dx.edits || []).map((ed) => (
                          <div key={ed.k} className="text-fg">{ed.k}: <span className={DIFF_A}>{ed.a}</span> → <span className={DIFF_B}>{ed.b}</span></div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </>
              ) : null}
              {isDc ? (
                <>
                  <div className={SEC}>
                    <div className={FLD}>
                      <span className={LBL}>Lý do điều chỉnh</span>
                      <p className={VAL}>Giám đốc yêu cầu nộp báo cáo tổng kết sớm hơn; cần thêm người phụ trách phần chuyển đổi số và tăng ưu tiên.</p>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className="segmented w-fit max-w-full" role="radiogroup" aria-label="So sánh">
                        {(dc.views || []).map((o) => (
                          <button key={o.label} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                        ))}
                      </div>
                      <span className="text-xs text-muted">{dc.note}</span>
                    </div>
                  </div>
                  <table className={`${TBL} border-t border-line`} aria-label="So sánh phiên bản">
                    <colgroup><col className="w-36" /><col /><col /></colgroup>
                    <thead><tr><th>Nội dung</th><th className="whitespace-normal">{dc.colA}</th><th className="whitespace-normal">{dc.colB}</th></tr></thead>
                    <tbody>
                      {(dc.rows || []).map((r) => (
                        <tr key={r.k}>
                          <td className="text-subtle font-medium align-top">{r.k}</td>
                          <td className="align-top"><span className={DIFF_A}>{r.a}</span></td>
                          <td className="align-top"><span className={DIFF_B}>{r.b}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              ) : null}
              {isWait ? (
                <div className={SEC}>
                  <dl className="kv plain m-0">
                    <div><dt>Đang chờ</dt><dd><b>Đỗ Văn Long</b> gửi hồ sơ Điều chỉnh (công việc mở lại ngày 02/12)</dd></div>
                    <div><dt>Lý do mở lại</dt><dd>Quá hạn từ 30/11; cần thêm người phối hợp và hạn mới thay cho hồ sơ gia hạn GH-0029 đã trả lại.</dd></div>
                    <div><dt>Đã báo Chủ trì</dt><dd>02/12 08:15 · trong ứng dụng và Zalo, kèm đường dẫn biểu mẫu điền sẵn</dd></div>
                    <div><dt>Tình trạng thời hạn</dt><dd><Badge tone="err">Quá hạn 4 ngày</Badge></dd></div>
                  </dl>
                  <div><button className="btn sm" type="button" onClick={remind} disabled={reminded}>{reminded ? <Icon d={IC.check} /> : <Icon d={IC.bell} />}{remindLabel}</button></div>
                </div>
              ) : null}
              {isHt ? (
                <>
                  <div className={SEC}>
                    <div className={FLD}>
                      <span className={LBL}>Nội dung báo cáo hoàn thành</span>
                      <p className={VAL}>Đã tổng hợp nhu cầu đào tạo 2027 của 9 phòng: 214 lượt đăng ký, gom thành 17 khóa; đề xuất ngân sách 1,26 tỷ đồng.</p>
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>Kết quả đạt được</span>
                      <p className={VAL}>Bảng tổng hợp theo phòng và theo KNL; tờ trình ngân sách đào tạo 2027 chờ Giám đốc ký.</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 px-4 py-4 border-t border-line">
                    <div className={FLD}>
                      <span className={LBL}>Tự đánh giá <span className="font-normal text-muted">Đỗ Văn Long</span></span>
                      <div className="flex gap-0.5 items-center" aria-label="Tự đánh giá 4 trên 5 sao">
                        {[1, 2, 3, 4, 5].map((n) => <Star key={n} on={n <= 4} />)}
                        <b className="ml-1.5 text-sm font-semibold tabular-nums">4/5</b>
                      </div>
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>Đánh giá mức độ hoàn thành <span className="req-star">*</span></span>
                      <div className="flex gap-0.5 items-center" role="radiogroup" aria-label="Lãnh đạo chấm sao (1–5)">
                        {(ht.stars || []).map((st) => (
                          <button key={st.n} className="w-7 h-7 inline-grid place-items-center p-0 border-0 bg-transparent rounded-md cursor-pointer hover:bg-hover disabled:cursor-default" type="button" role="radio" aria-checked={st.on} aria-label={`${st.n} sao`} disabled={!canAct} onClick={st.pick}>
                            <Star on={st.fill} size={20} />
                          </button>
                        ))}
                        <b className="ml-1.5 text-sm font-semibold tabular-nums">{ht.starText}</b>
                      </div>
                      {ht.starErr ? <span className="text-xs text-error">Vui lòng chấm sao đánh giá trước khi duyệt.</span> : null}
                    </div>
                  </div>
                  <div className={SEC}>
                    <div className={FLD}>
                      <span className={LBL}>Tệp minh chứng</span>
                      <ul className="list-none m-0 p-0 flex flex-col gap-1.5 text-sm">
                        <li className="flex gap-2.5 items-center"><span className={EXT}>XLS</span><span className="flex-1 min-w-0 truncate">tong-hop-nhu-cau-dao-tao-2027.xlsx</span><small className="text-xs text-muted tabular-nums">186 KB</small></li>
                        <li className="flex gap-2.5 items-center"><span className={EXT}>PDF</span><span className="flex-1 min-w-0 truncate">bien-ban-hop-phong-02-12.pdf</span><small className="text-xs text-muted tabular-nums">412 KB</small></li>
                        <li className="flex gap-2.5 items-center"><span className={EXT}>DOC</span><span className="flex-1 min-w-0 truncate">to-trinh-ngan-sach-dao-tao.docx</span><small className="text-xs text-muted tabular-nums">64 KB</small></li>
                      </ul>
                    </div>
                    <p className="m-0 rounded-md bg-subtle-bg py-2 px-3 text-sm text-fg"><b className="font-semibold">Nếu duyệt:</b> Trạng thái Hoàn thành ngày 04/12 · Đúng hạn (hạn 05/12) · Lãnh đạo chấm {ht.starText}.</p>
                  </div>
                </>
              ) : null}
              {isGh ? (
                <>
                  <div className={SEC}>
                    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 items-center rounded-md bg-subtle-bg py-3 px-4">
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <small className="text-xs text-muted">Ngày kết thúc hiện tại</small>
                        <b className="text-xl font-semibold tabular-nums text-error leading-tight">03/12/2026</b>
                        <span><Badge tone="err">Quá hạn 1 ngày</Badge></span>
                      </div>
                      <Icon d={ICON_ARROW} size={18} className="text-faint" />
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <small className="text-xs text-muted">Ngày kết thúc đề xuất</small>
                        <b className="text-xl font-semibold tabular-nums text-strong leading-tight">10/12/2026</b>
                        <small className="text-xs text-muted">+7 ngày · bắt đầu 15/11</small>
                      </div>
                    </div>
                    <dl className="kv plain m-0">
                      <div><dt>Số lần gia hạn</dt><dd>Công việc này chưa gia hạn lần nào; đây là lần 1.</dd></div>
                      <div><dt>Lý do xin gia hạn</dt><dd>Hai phân xưởng chưa gửi số liệu tai nạn lao động quý 4; cần thêm một tuần để đối chiếu với sổ theo dõi ATVSLĐ.</dd></div>
                    </dl>
                  </div>
                  <div className={SEC}>
                    <div className={FLD}>
                      <span className={LBL}>Ngày kết thúc được duyệt <span className="req-star">*</span><HelpTip label="Ngày kết thúc được duyệt">Có thể chọn ngày khác ngày đề xuất.</HelpTip></span>
                      <div className="segmented w-fit" role="radiogroup" aria-label="Ngày kết thúc được duyệt">
                        {(gh.dates || []).map((o) => (
                          <button key={o.label} className={`${o.on ? 'on' : ''} tabular-nums`} type="button" role="radio" aria-checked={o.on} disabled={!canAct && !o.on} onClick={o.pick}>{o.label}</button>
                        ))}
                      </div>
                    </div>
                    <ul className="list-none m-0 p-0 flex flex-col gap-2">
                      <li className="flex gap-2 items-start">
                        <Icon d={IC.check} size={16} stroke={2.2} className="text-success flex-none mt-0.5" />
                        <div className="flex flex-col"><span className="text-sm text-fg">Không có yêu cầu gia hạn khác đang chờ</span><small className="text-xs text-muted">GV-0136 chỉ có GH-0034 đang chờ duyệt</small></div>
                      </li>
                      <li className="flex gap-2 items-start">
                        <Icon d={IC.check} size={16} stroke={2.2} className="text-success flex-none mt-0.5" />
                        <div className="flex flex-col"><span className="text-sm text-fg">Ngày đề xuất sau hạn cũ</span><small className="text-xs text-muted">{"10/12 > 03/12 · người gửi là Chủ trì"}</small></div>
                      </li>
                    </ul>
                    <p className="m-0 rounded-md bg-subtle-bg py-2 px-3 text-sm text-fg"><b className="font-semibold">Nếu duyệt:</b> Hạn mới <span className="tabular-nums">{gh.date}</span> · Số lần gia hạn 1 · Tình trạng thời hạn: Quá hạn → <b className="font-semibold">{gh.after}</b> (còn <span className="tabular-nums">{gh.pct}%</span> thời gian).</p>
                  </div>
                </>
              ) : null}
              {isDone ? (
                <div className={SEC}>
                  <dl className="kv plain m-0">
                    {(cur.kv || []).map((kv) => (
                      <div key={kv.k}><dt>{kv.k}</dt><dd>{kv.v}</dd></div>
                    ))}
                  </dl>
                </div>
              ) : null}
            </section>
            <aside className="flex flex-col gap-4 min-w-0">
              <section className={PANEL} aria-label="Quyết định">
                <div className={PH}>
                  <h2 className={HD}>Quyết định</h2>
                  <HelpTip label="Sau khi duyệt" align="end">Sau khi duyệt: {afterFlow}</HelpTip>
                </div>
                <div className="flex flex-col gap-3 p-4">
                  {canAct ? (
                    <>
                      <div className={FLD}>
                        <label className={LBL} htmlFor="ga-reason">{noteLabel}</label>
                        <textarea className={reasonCls} id="ga-reason" placeholder={notePh} onChange={typeReason} value={reasonText} aria-invalid={reasonErr || undefined} />
                        {reasonErr ? <span className="text-xs text-error">{reasonErrText}</span> : null}
                      </div>
                      {(quick || []).length ? (
                        <div className="flex flex-col gap-1.5">
                          <span className="text-xs text-muted">Lý do thường dùng</span>
                          <div className="flex gap-1.5 flex-wrap">
                            {(quick || []).map((q) => (
                              <button key={q.t} className="py-1 px-2 border-0 rounded-md bg-sunken [font-family:inherit] text-xs text-subtle text-left cursor-pointer hover:bg-hover hover:text-strong" type="button" onClick={q.pick}>{q.t}</button>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      <div className="grid grid-cols-2 gap-2">
                        <button className="btn primary w-full" type="button" onClick={approve}>Duyệt</button>
                        <button className="btn w-full text-error" type="button" onClick={reject}>{rejectLabel}</button>
                      </div>
                    </>
                  ) : null}
                  {cannotAct ? (
                    <>
                      <p className="m-0 flex gap-2 items-start text-sm text-subtle"><Icon d={ICON_LOCK} className="flex-none mt-0.5 text-muted" /><span>{lockText}</span></p>
                      <div className="grid grid-cols-2 gap-2">
                        <button className="btn primary w-full" type="button" disabled onClick={noop}>Duyệt</button>
                        <button className="btn w-full" type="button" disabled onClick={noop}>{rejectLabel}</button>
                      </div>
                    </>
                  ) : null}
                </div>
              </section>
              <section className={PANEL} aria-label="Lịch sử hồ sơ">
                <div className={PH}><h2 className={HD}>Lịch sử hồ sơ</h2></div>
                <ul className="list-none m-0 p-4 flex flex-col">
                  {(hist || []).map((hh, i_hh) => (
                    <li key={i_hh} className={TL_LI}><i className={TL_DOT[hh.dot]} />{hh.t}{hh.s ? <small className="block text-muted text-xs">{hh.s}</small> : null}</li>
                  ))}
                </ul>
              </section>
            </aside>
          </div>
        </div>
      </main>
      <ConfirmDialog
        open={!!ask}
        title={ask === 'back' ? `Trả lại ${cur.code}?` : `Duyệt ${cur.code}?`}
        confirm={ask === 'back' ? 'Trả lại' : 'Duyệt'}
        danger={ask === 'back'}
        onConfirm={confirmAsk}
        onClose={cancelAsk}
      >
        {ask === 'back' ? (
          <p className="m-0">Hồ sơ về người gửi để sửa và gửi lại. Lý do: "{reasonShort}"</p>
        ) : (
          <p className="m-0">Sau khi duyệt: {afterFlow}</p>
        )}
        <p className="m-0 text-muted">Quyết định không hoàn tác. Hồ sơ khóa; mọi thay đổi tiếp theo phải là hồ sơ mới.</p>
      </ConfirmDialog>
      {toast ? <Toast onDone={hideToast} ms={6000}>{toast}</Toast> : null}
      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H8l-4 4z" />
        </svg>
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
