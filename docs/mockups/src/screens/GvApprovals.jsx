import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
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
// Đặt lại phông của nút theo phần tử cha (không có preflight).
const FONT_INH = '[font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit]';
// Thẻ loại hồ sơ ở đầu trang; on là thẻ đang mở, zero là loại không còn hồ sơ chờ.
const qc = (on, zero) => `flex flex-col gap-0.75 py-2.75 px-3.25 border-[1.5px] rounded-[14px] ${FONT_INH} text-left cursor-pointer text-fg`
  + (on ? ' border-primary bg-[#f6f8fd] [box-shadow:0_0_0_3px_rgb(23_70_162_/_.08)]' : ' border-line-strong bg-white hover:border-[#c9d3ea]' + (zero ? ' opacity-62' : ''));
const CNT = 'ml-auto min-w-6 h-5.5 px-1.75 rounded-full text-[12px] font-bold inline-flex items-center justify-center';
// Mục trong danh sách hồ sơ; on là hồ sơ đang xem.
const it = (on) => `flex flex-col gap-0.5 w-full py-2 px-2.5 border-0 rounded-[10px] ${FONT_INH} text-left cursor-pointer text-fg `
  + (on ? 'bg-[#f2f5fc] [box-shadow:inset_3px_0_0_#1746a2]' : 'bg-transparent hover:bg-bg');
// Trường của biểu mẫu: ô trường và nhãn.
const FLD = 'flex flex-col gap-1.25 min-w-0';
const LBL = 'text-[13px] font-medium text-fg flex gap-1.5 items-center flex-wrap';
// Nút của nhóm lựa chọn; on là đang chọn.
const seg = (on) => 'h-8 py-0 px-2.75 border rounded-[9px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] cursor-pointer'
  + (on ? ' border-primary bg-[#f2f5fc] text-primary font-semibold' : ' border-line-strong bg-white text-fg [font-weight:inherit]');
const SEG = 'flex gap-1 flex-wrap';
// Ma trận tỷ lệ thành viên theo KNL (Đề xuất). Ô hàng tiêu đề và hàng tổng có nền xám; hàng tổng không có viền dưới.
const MR = 'grid grid-cols-[150px_repeat(2,minmax(0,1fr))] text-[12.5px]';
const MC0 = 'py-1.75 px-2.25 border-r border-r-[#f1f2f5] last:border-r-0 flex flex-col justify-center min-w-0';
const MC = MC0 + ' border-b border-b-line';
const MC_H = MC + ' bg-[#f9fafb] text-[#4b5563] font-medium text-[12px]';
const MC_F = MC0 + ' bg-[#f9fafb]';
// Bảng so sánh của hồ sơ Điều chỉnh: cột nội dung, cột trước (đỏ nhạt), cột sau (xanh nhạt).
const DR = 'grid grid-cols-[118px_minmax(0,1fr)_minmax(0,1fr)] text-[12.5px] leading-[1.5]';
const DC = 'py-2 px-2.5 border-b border-b-line border-r border-r-[#f1f2f5] last:border-r-0 min-w-0';
const DC_H = DC + ' bg-[#f9fafb] text-[#4b5563] font-medium text-[12px]';
// Sao chấm điểm; ro là sao chỉ đọc (tự đánh giá), on là sao được tô.
const star = (ro, on) => 'h-7.5 border-0 bg-transparent leading-none p-0'
  + (ro ? ' w-5.5 text-[18px] cursor-default' : ' w-7.5 text-[22px] cursor-pointer') + (on ? ' text-[#e0a100]' : ' text-[#d5dae2]');
// Khung chấm sao; bad là duyệt khi chưa chấm.
const rate = (bad) => 'flex flex-col gap-1 border rounded-xl py-2.5 px-3' + (bad ? ' border-[#f0b3b3] bg-[#fff8f8]' : ' border-line');
// Dòng tệp đính kèm, ô đuôi tệp tô màu theo loại.
const FILE = 'flex gap-2.5 items-center py-1.75 px-2.5 border border-line rounded-[10px] text-[12.5px]';
const EXT_B = 'w-7.5 h-7.5 rounded-lg inline-flex items-center justify-center text-[10px] font-bold flex-none min-w-0';
const EXT = { x: EXT_B + ' bg-[#e3f4ec] text-[#0f6b4e]', p: EXT_B + ' bg-[#fde7e7] text-[#a12a2a]', w: EXT_B + ' bg-[#e8edf8] text-primary' };
// Ô ngày (Gia hạn): hạn cũ và hạn đề xuất.
const DBOX = 'border rounded-xl py-2.5 px-3 flex flex-col gap-0.75';
const DBOX_SMALL = 'text-[11.5px] text-muted';
const DBOX_B = 'text-[20px] font-bold tabular-nums';
// Khung xem trước kết quả sau khi duyệt.
const PREV = 'border border-dashed border-[#e0b25c] rounded-xl bg-[#fffaf0] py-2.25 px-3 text-[12.5px] leading-[1.5] text-[#5b4210] flex gap-2 items-start';
// Cột phải: thẻ Quyết định, thẻ Lịch sử.
const SIDE = 'card flex flex-col gap-3 p-4';
const SIDE_H3 = 'm-0 text-[15px]';
// Dòng lịch sử: chấm tròn bên trái tô màu theo loại, vạch nối xuống dòng sau (trừ dòng cuối).
const TL_LI = "relative pb-3 pl-5.5 text-[12.5px] leading-[1.45] before:content-[''] before:absolute before:left-1.5 before:top-3.5 before:bottom-0 before:w-0.5 before:bg-line-strong last:before:hidden";
const TL_I = 'absolute left-0 top-0.75 rounded-full [box-shadow:0_0_0_3px_#fff]';
const TL_DOT = {
  ok: TL_I + ' w-3.5 h-3.5 bg-[#22a06b]',
  cur: TL_I + ' w-3.5 h-3.5 bg-primary',
  err: TL_I + ' w-3.5 h-3.5 bg-[#d14343]',
  flow: TL_I + ' w-3.5 h-3.5 bg-[#e0a100]',
  wait: TL_I + ' w-2.5 h-2.5 bg-white border-2 border-dashed border-[#9aa1ad]'
};
const readVal = (e) => (typeof e === 'string' ? e : (e && e.target && typeof e.target.value === 'string' ? e.target.value : ''));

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
  const pendingN = (t) => ITEMS[t].filter((x) => x.pending && !dec[x.id]).length;
  let secSeen = '';
  const items = list.map((x) => {
    const xd = dec[x.id];
    const st = xd ? (xd === 'ok' ? 'Đã duyệt' : 'Đã trả lại') : x.st;
    const hasSec = x.sec !== secSeen; secSeen = x.sec;
    const sm = { ...selMap };
    return { id: x.id, title: x.title, who: x.who, when: x.when, st, chip: CHIP[st], sec: x.sec, hasSec, cls: it(x.id === cur.id), pick: () => { sm[tab] = x.id; setState({ sel: sm, err: '' }); } };
  });
  const decide = (kind) => {
    if (kind === 'back' && !reason.trim()) { setState({ err: cur.id, errKind: 'reason' }); return; }
    if (kind === 'ok' && tab === 'ht' && !stars) { setState({ err: cur.id, errKind: 'stars' }); return; }
    setState({ dec: { ...dec, [cur.id]: kind }, err: '' });
  };
  return {
    nav: gvNav('gvinbox', 'ld'),
    who: WHO6.ld,
    tabLabel: TABS.find((t) => t.id === tab).label,
    tabs: TABS.map((t) => { const n = pendingN(t.id); return { ...t, count: n, cntCls: CNT + (n ? ' bg-[#fde7e7] text-[#a12a2a]' : ' bg-[#eef0f3] text-[#9aa1ad]'), on: t.id === tab, cls: qc(t.id === tab, !n), pick: () => setState({ tab: t.id, err: '' }) }; }),
    pendingText: pendingN(tab) + ' chờ tôi duyệt',
    noPending: pendingN(tab) === 0 && !list.some((x) => x.pending),
    emptyText: 'Không có yêu cầu điều chỉnh nào chờ duyệt.',
    items,
    cur: { code: cur.id, title: cur.title, st: stLabel, chip: CHIP[stLabel], meta: cur.meta.map(([k, v]) => ({ k, v })), kv: (cur.kv || []).map(([k, v]) => ({ k, v })) },
    hasResult: !!d, resultCls: d === 'ok' ? 'banner ok' : 'banner err', resultText: d ? RES[tab][d] : '',
    isDx: cur.kind === 'dx', isDc: cur.kind === 'dc', isWait: cur.kind === 'wait', isHt: cur.kind === 'ht', isGh: cur.kind === 'gh', isDone: cur.kind === 'done',
    dx: {
      prios: PRIOS.map((p) => ({ label: p, on: p === prio, cls: seg(p === prio), pick: () => { if (pending) setState({ prio: p }); } })),
      hans: ['31/12/2026', '26/12/2026'].map((h, i) => ({ label: h + (i === 0 ? ' · đề xuất' : ''), on: h === han, cls: seg(h === han), pick: () => { if (pending) setState({ han: h }); } })),
      prioEdited: prio !== 'Trung bình', hanEdited: han !== '31/12/2026', memEdited: addHa,
      members: [{ name: 'Lê Minh Tâm', role: 'Chủ trì' }].concat(addHa ? [{ name: 'Phạm Thu Hà', role: 'Phối hợp' }] : []),
      haLabel: addHa ? 'Bỏ Phạm Thu Hà' : '+ Thêm Phối hợp',
      toggleHa: () => { if (pending) setState({ addHa: !addHa }); },
      rows: [{ name: 'Lê Minh Tâm', role: 'Chủ trì', a: '100%', b: addHa ? '60%' : '100%' }].concat(addHa ? [{ name: 'Phạm Thu Hà', role: 'Phối hợp', a: '0%', b: '40%' }] : []),
      editTitle: edits.length ? 'Bạn đã sửa ' + edits.length + ' chỗ so với bản đề xuất' : 'Bạn có thể điều chỉnh Ưu tiên, Hạn và thành viên trước khi duyệt. Thay đổi được ghi vào lịch sử hồ sơ.',
      edits
    },
    dc: (() => {
      const v = s.dcView || 'ver';
      const ver = v === 'ver';
      return {
        views: [['ver', 'Hiện tại ↔ Đề xuất điều chỉnh'], ['lead', 'Chủ trì đề xuất ↔ Lãnh đạo hiệu chỉnh']].map(([id, label]) => ({ label, on: id === v, cls: id === v ? 'on' : '', pick: () => setState({ dcView: id }) })),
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
    remindLabel: s.reminded ? 'Đã nhắc lại Đỗ Văn Long lúc 10:30' : 'Nhắc lại Đỗ Văn Long',
    ht: {
      self: [1, 2, 3, 4, 5].map((n) => ({ cls: star(true, n <= 4) })),
      stars: [1, 2, 3, 4, 5].map((n) => ({ n, on: n === stars, cls: star(false, n <= stars), pick: () => { if (pending) setState({ stars: n, err: '' }); } })),
      starText: stars ? stars + '/5' : 'chưa chấm',
      starErr: err === 'stars',
      rateCls: rate(err === 'stars')
    },
    gh: {
      dates: GHD.map((x) => ({ label: x.label, on: x.d === ghi.d, cls: seg(x.d === ghi.d), pick: () => { if (pending) setState({ ghDate: x.d }); } })),
      date: ghi.d, pct, after
    },
    canAct: pending, cannotAct: !pending,
    lockText: d ? 'Đã quyết định lúc 04/12 10:30. Hồ sơ đã khóa; mọi thay đổi tiếp theo phải là hồ sơ mới.' : (cur.lock || ''),
    noteLabel: tab === 'dx' ? 'Nội dung chỉ đạo / lý do trả lại' : (tab === 'gh' ? 'Chỉ đạo / lý do trả lại' : 'Nhận xét / lý do trả lại'),
    notePh: 'Tùy chọn khi Duyệt · bắt buộc khi Trả lại',
    reasonText: reason,
    reasonCls: 'input h-auto min-h-18.5 py-2 px-3 text-[13px] leading-[1.45] resize-y' + (err === 'reason' ? ' invalid' : ''),
    reasonErr: err === 'reason',
    reasonErrText: 'Vui lòng nhập lý do trả lại.',
    typeReason: (e) => setState({ reason: { ...reasons, [cur.id]: readVal(e) }, err: '' }),
    quick: QUICK[tab].map((t) => ({ t, pick: () => setState({ reason: { ...reasons, [cur.id]: t }, err: '' }) })),
    rejectLabel: 'Trả lại',
    approve: () => decide('ok'),
    reject: () => decide('back'),
    afterFlow: AFTER[tab].text,
    hist,
    noop: () => {}
  };
}

export default function GvApprovals() {
  const { nav, who, tabLabel, tabs, pendingText, noPending, emptyText, items, cur, hasResult, resultCls, resultText, isDx, dx, isDc, dc, isWait, remind, remindLabel, isHt, ht, isGh, gh, isDone, canAct, noteLabel, notePh, typeReason, reasonCls, reasonText, reasonErr, reasonErrText, quick, approve, reject, rejectLabel, cannotAct, lockText, noop, afterFlow, hist } = useGvApprovals();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="chip">
      <main className="content">
        <div className="page gap-3.5">
          <header className="page-head">
            <div>
              <p className="eyebrow">Giao việc › Hồ sơ chờ duyệt › {tabLabel}</p>
              <h1>Hồ sơ chờ duyệt</h1>
              <p className="sub">Duyệt đề xuất, điều chỉnh, hoàn thành và gia hạn công việc của phòng.</p>
            </div>
            <span className="grow" />
            {" "}
            <span className="chip chip-plain">Người duyệt: Nguyễn Văn An · Trưởng phòng</span>
          </header>
          <div className="grid grid-cols-4 gap-2.5" role="tablist" aria-label="Loại hồ sơ">
            {(tabs || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
                <b className="text-[14px] font-semibold text-strong flex gap-2 items-center">{t.label}<span className={t.cntCls}>{t.count}</span></b>
                <small className="text-[11.5px] text-muted">Loại hồ sơ "{t.type}"</small>
              </button>
            ))}
          </div>
          <p className="small muted -mt-1 mb-0 mx-0">
            {"Hàng chờ khác: "}
            <a href="#/GvProjectFlow">Phê duyệt dự án 1</a>
            {" · "}
            <a href="#/GvProjectFlow">Hoàn thành việc chi tiết 2</a>
            {" · "}
            <a href="#/GvEvaluation">Xét duyệt phiếu KNL 0</a>
            {" · "}
            <a href="#/GvReportK">Duyệt K 3</a>
            {" · "}
            <a href="#/GvTaskForm">Hồi tố 0</a>
          </p>
          <div className="grid grid-cols-[262px_minmax(0,1fr)_296px] gap-3.5 items-start">
            <nav className="card flex flex-col gap-0.5 p-2.5" aria-label="Danh sách hồ sơ">
              <div className="row-between py-0 px-1.5"><b className="text-[13.5px] text-strong">{tabLabel}</b><small className="muted">{pendingText}</small></div>
              {noPending ? (
                <div className="border-[1.5px] border-dashed border-line-strong rounded-[10px] p-2.5 text-[12.5px] text-muted text-center mt-0.5 mb-1.5 mx-0">{emptyText}</div>
              ) : null}
              {(items || []).map((x, i_x) => (
                <Fragment key={i_x}>
                  {x.hasSec ? (
                    <div className="text-[11.5px] font-semibold text-[#8a909b] pt-2 pb-0.75 px-1.5">{x.sec}</div>
                  ) : null}
                  <button className={x.cls} type="button" onClick={x.pick}>
                    <span className="row-between gap-1.5"><small className="mono text-[11.5px] text-muted">{x.id}</small><span className={x.chip}>{x.st}</span></span>
                    <b className="text-[13px] font-semibold text-strong leading-[1.35]">{x.title}</b>
                    <small className="text-[11.5px] text-muted">{x.who} · {x.when}</small>
                  </button>
                  {" "}
                </Fragment>
              ))}
            </nav>
            <section className="card flex flex-col gap-3 py-4 px-4.5" aria-label="Chi tiết hồ sơ">
              <div className="flex gap-2.5 items-start">
                <div className="min-w-0"><small className="mono muted">{cur.code}</small><h3 className="m-0 text-[16px] leading-[1.35]">{cur.title}</h3></div>
                <span className={`${cur.chip} ml-auto flex-none`}>{cur.st}</span>
              </div>
              <dl className="flex flex-wrap gap-y-1 gap-x-4 m-0 text-[12.5px] text-muted">
                {(cur.meta || []).map((mt, i_mt) => (
                  <div key={i_mt}><dt className="inline">{mt.k}: </dt><dd className="inline m-0"><b className="text-strong font-semibold">{mt.v}</b></dd></div>
                ))}
              </dl>
              {hasResult ? (
                <div className={resultCls}><span>{resultText}</span></div>
              ) : null}
              {isDx ? (
                <>
                  <div className={FLD}>
                    <label className={LBL}>Nội dung thực hiện</label>
                    <div className="flex items-center min-h-9 py-1.75 px-3 rounded-xl bg-bg text-[13.5px] text-fg leading-[1.45]">Thiết kế phiếu khảo sát, gửi toàn công ty qua eOffice, tổng hợp kết quả và đề xuất cải tiến.</div>
                  </div>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                    <div className={FLD}>
                      <span className={LBL}>
                        {"Ưu tiên "}
                        {dx.prioEdited ? (
                          <span className="text-[10.5px] font-semibold text-[#8a5300] bg-[#fdf1dc] rounded-[5px] py-0 px-1.5">đã sửa</span>
                        ) : null}
                      </span>
                      <div className={SEG} role="radiogroup" aria-label="Ưu tiên">
                        {(dx.prios || []).map((o, i_o) => (
                          <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                        ))}
                      </div>
                    </div>
                    <div className={FLD}>
                      <span className={LBL}>
                        {"Hạn (bắt đầu 08/12) "}
                        {dx.hanEdited ? (
                          <span className="text-[10.5px] font-semibold text-[#8a5300] bg-[#fdf1dc] rounded-[5px] py-0 px-1.5">đã sửa</span>
                        ) : null}
                      </span>
                      <div className={SEG} role="radiogroup" aria-label="Hạn">
                        {(dx.hans || []).map((o, i_o) => (
                          <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className={FLD}>
                    <span className={LBL}>
                      {"Thành viên "}
                      {dx.memEdited ? (
                        <span className="text-[10.5px] font-semibold text-[#8a5300] bg-[#fdf1dc] rounded-[5px] py-0 px-1.5">đã sửa</span>
                      ) : null}
                    </span>
                    <div className="flex gap-1.5 flex-wrap items-center">
                      {(dx.members || []).map((pp, i_pp) => (
                        <span key={i_pp} className="inline-flex gap-1.5 items-center py-1 px-2.5 rounded-full bg-[#f2f5fc] text-[12.5px]"><b className="font-semibold text-strong">{pp.name}</b><small className="text-primary text-[11.5px]">{pp.role}</small></span>
                      ))}
                      <button className="btn sm" type="button" onClick={dx.toggleHa}>{dx.haLabel}</button>
                    </div>
                  </div>
                  <div className="border border-line-strong rounded-xl overflow-hidden" aria-label="Ma trận tỷ lệ thành viên theo KNL">
                    <div className={MR}><span className={MC_H}>Thành viên</span><span className={MC_H}>KNL01 Tổng hợp – báo cáo · 60%</span><span className={MC_H}>KNL04 Nhân sự – đào tạo · 40%</span></div>
                    {(dx.rows || []).map((r, i_r) => (
                      <div key={i_r} className={MR}><span className={MC}><b>{r.name}</b><small className="text-[11px] text-muted">{r.role}</small></span><span className={MC}>{r.a}</span><span className={MC}>{r.b}</span></div>
                    ))}
                    <div className={MR}>
                      <span className={MC_F}><b>Tổng mỗi cột</b></span>
                      <span className={MC_F}><span className="inline-flex items-center py-px px-2 rounded-full bg-[#e3f4ec] text-[#0f6b4e] text-[11.5px] font-semibold w-fit">100% · đủ</span></span>
                      <span className={MC_F}><span className="inline-flex items-center py-px px-2 rounded-full bg-[#e3f4ec] text-[#0f6b4e] text-[11.5px] font-semibold w-fit">100% · đủ</span></span>
                    </div>
                  </div>
                  <div className={FLD}>
                    <label className={LBL}>Tài liệu đính kèm</label>
                    <div className="flex flex-col gap-1.5">
                      <div className={FILE}><span className={EXT.w}>DOC</span><span className="flex-1 min-w-0">mau-phieu-khao-sat.docx</span><small className="text-muted">46 KB</small></div>
                    </div>
                  </div>
                  <div className="border border-[#f0d9ae] rounded-xl bg-[#fffaf0] py-2.25 px-3 text-[12.5px] text-[#5b4210] leading-[1.5]">
                    <b className="text-[#8a5300]">{dx.editTitle}</b>
                    {(dx.edits || []).map((d, i_d) => (
                      <div key={i_d}>{d.k}: <span className="bg-[#fde7e7] text-[#a12a2a] line-through rounded-sm py-0 px-1">{d.a}</span> → <span className="bg-[#e3f4ec] text-[#0f6b4e] rounded-sm py-0 px-1">{d.b}</span></div>
                    ))}
                  </div>
                </>
              ) : null}
              {isDc ? (
                <>
                  <div className="border-l-3 border-l-[#c9d3ea] bg-[#f7f8fa] rounded-r-[10px] py-2 px-3 text-[12.5px] leading-[1.5]">
                    <b>Lý do điều chỉnh:</b>
                    {" Giám đốc yêu cầu nộp báo cáo tổng kết sớm hơn; cần thêm người phụ trách phần chuyển đổi số và tăng ưu tiên."}
                  </div>
                  <div className="segmented two max-w-full" role="radiogroup" aria-label="So sánh">
                    {(dc.views || []).map((o, i_o) => (
                      <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                  <div className="border border-line-strong rounded-xl overflow-hidden">
                    <div className={DR}><span className={DC_H}>Nội dung</span><span className={DC_H}>{dc.colA}</span><span className={DC_H}>{dc.colB}</span></div>
                    {(dc.rows || []).map((d, i_d) => (
                      <div key={i_d} className={DR}>
                        <span className={DC + ' text-[#4b5563] font-medium'}>{d.k}</span>
                        <span className={DC + ' bg-[#fff8f8]'}><span className="bg-[#fde7e7] text-[#a12a2a] line-through rounded-sm py-0 px-1">{d.a}</span></span>
                        <span className={DC + ' bg-[#f6fcf9]'}><span className="bg-[#e3f4ec] text-[#0f6b4e] rounded-sm py-0 px-1">{d.b}</span></span>
                      </div>
                    ))}
                  </div>
                  <p className="small muted m-0">{dc.note}</p>
                </>
              ) : null}
              {isWait ? (
                <>
                  <div className="callout warn"><span>Công việc đã được mở lại ngày 02/12. Đang chờ <b>Đỗ Văn Long</b> gửi hồ sơ Điều chỉnh.</span></div>
                  <dl className="kv plain m-0">
                    <div><dt>Lý do mở lại</dt><dd>Quá hạn từ 30/11; cần thêm người phối hợp và hạn mới thay cho hồ sơ gia hạn GH-0029 đã trả lại.</dd></div>
                    <div><dt>Đã báo Chủ trì</dt><dd>02/12 08:15 · trong ứng dụng và Zalo, kèm đường dẫn biểu mẫu điền sẵn</dd></div>
                    <div><dt>Tình trạng thời hạn</dt><dd><span className="bg-[#fde7e7] text-[#a12a2a] inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap">Quá hạn 4 ngày</span></dd></div>
                  </dl>
                  <div><button className="btn sm" type="button" onClick={remind}>{remindLabel}</button></div>
                </>
              ) : null}
              {isHt ? (
                <>
                  <div className={FLD}>
                    <label className={LBL}>Nội dung báo cáo hoàn thành</label>
                    <div className="flex items-center min-h-9 py-1.75 px-3 rounded-xl bg-bg text-[13.5px] text-fg leading-[1.45]">Đã tổng hợp nhu cầu đào tạo 2027 của 9 phòng: 214 lượt đăng ký, gom thành 17 khóa; đề xuất ngân sách 1,26 tỷ đồng.</div>
                  </div>
                  <div className={FLD}>
                    <label className={LBL}>Kết quả đạt được</label>
                    <div className="flex items-center min-h-9 py-1.75 px-3 rounded-xl bg-bg text-[13.5px] text-fg leading-[1.45]">Bảng tổng hợp theo phòng và theo KNL; tờ trình ngân sách đào tạo 2027 chờ Giám đốc ký.</div>
                  </div>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                    <div className={rate(false)}>
                      <span className={LBL}>Tự đánh giá <small className="muted">Đỗ Văn Long</small></span>
                      <div className="flex gap-0.5 items-center">
                        {(ht.self || []).map((st, i_st) => (
                          <span key={i_st} className={st.cls}>★</span>
                        ))}
                        <b className="ml-1.5 text-[13px]">4/5</b>
                      </div>
                    </div>
                    <div className={ht.rateCls}>
                      <span className={LBL}>Đánh giá mức độ hoàn thành (1–5 sao) <span className="req-star">*</span></span>
                      <div className="flex gap-0.5 items-center" role="radiogroup" aria-label="Lãnh đạo chấm sao">
                        {(ht.stars || []).map((st, i_st) => (
                          <button key={i_st} className={st.cls} type="button" role="radio" aria-checked={st.on} aria-label={`${st.n} sao`} onClick={st.pick}>
                            ★
                          </button>
                        ))}
                        <b className="ml-1.5 text-[13px]">{ht.starText}</b>
                      </div>
                      {ht.starErr ? (
                        <span className="field-error m-0">Vui lòng chấm sao đánh giá trước khi duyệt.</span>
                      ) : null}
                    </div>
                  </div>
                  <div className={FLD}>
                    <label className={LBL}>File đính kèm (minh chứng)</label>
                    <div className="flex flex-col gap-1.5">
                      <div className={FILE}><span className={EXT.x}>XLS</span><span className="flex-1 min-w-0">tong-hop-nhu-cau-dao-tao-2027.xlsx</span><small className="text-muted">186 KB</small></div>
                      <div className={FILE}><span className={EXT.p}>PDF</span><span className="flex-1 min-w-0">bien-ban-hop-phong-02-12.pdf</span><small className="text-muted">412 KB</small></div>
                      <div className={FILE}><span className={EXT.w}>DOC</span><span className="flex-1 min-w-0">to-trinh-ngan-sach-dao-tao.docx</span><small className="text-muted">64 KB</small></div>
                    </div>
                  </div>
                  <div className={PREV}>
                    <svg className="flex-none mt-0.5 text-[#b26b00]" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
                    </svg>
                    <span>Sau khi duyệt: Trạng thái Hoàn thành ngày 04/12 · Đúng hạn (hạn 05/12) · Lãnh đạo chấm {ht.starText}.</span>
                  </div>
                </>
              ) : null}
              {isGh ? (
                <>
                  <div className="grid grid-cols-[minmax(0,1fr)_40px_minmax(0,1fr)] gap-2 items-center">
                    <div className={DBOX + ' border-line-strong'}>
                      <small className={DBOX_SMALL}>Ngày kết thúc hiện tại</small>
                      <b className={DBOX_B + ' text-[#a12a2a]'}>03/12/2026</b>
                      <span className="bg-[#fde7e7] text-[#a12a2a] w-fit inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap">Quá hạn 1 ngày</span>
                    </div>
                    <div className="text-center text-[#9aa1ad] text-[20px]">→</div>
                    <div className={DBOX + ' border-[#9db2e0] bg-[#f6f8fd]'}><small className={DBOX_SMALL}>Ngày kết thúc đề xuất</small><b className={DBOX_B + ' text-primary'}>10/12/2026</b><small className={DBOX_SMALL}>+7 ngày · bắt đầu 15/11</small></div>
                  </div>
                  <dl className="kv plain m-0">
                    <div><dt>Số lần gia hạn</dt><dd>Công việc này chưa gia hạn lần nào; đây là lần 1.</dd></div>
                    <div>
                      <dt>Lý do xin gia hạn</dt>
                      <dd>Hai phân xưởng chưa gửi số liệu tai nạn lao động quý 4; cần thêm một tuần để đối chiếu với sổ theo dõi ATVSLĐ.</dd>
                    </div>
                  </dl>
                  <div className={FLD}>
                    <span className={LBL}>
                      {"Ngày kết thúc được duyệt "}
                      <span className="req-star">*</span>
                      {" "}
                      <small className="muted">có thể chọn ngày khác ngày đề xuất</small>
                    </span>
                    <div className={SEG} role="radiogroup" aria-label="Ngày kết thúc được duyệt">
                      {(gh.dates || []).map((o, i_o) => (
                        <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                      ))}
                    </div>
                  </div>
                  <ul className="chk-list compact">
                    <li className="chk chk-ok">
                      <span className="chk-icon">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      </span>
                      <div><b className="text-[13px]">Không có yêu cầu gia hạn khác đang chờ</b><small>GV-0136 chỉ có GH-0034 đang chờ duyệt</small></div>
                    </li>
                    <li className="chk chk-ok">
                      <span className="chk-icon">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      </span>
                      <div><b className="text-[13px]">Ngày đề xuất sau hạn cũ</b><small>{"10/12 > 03/12 · người gửi là Chủ trì"}</small></div>
                    </li>
                  </ul>
                  <div className={PREV}>
                    <svg className="flex-none mt-0.5 text-[#b26b00]" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
                    </svg>
                    <span>Nếu duyệt: Hạn mới {gh.date} · Số lần gia hạn 1 · Tình trạng thời hạn: Quá hạn → <b>{gh.after}</b> (còn {gh.pct}% thời gian).</span>
                  </div>
                </>
              ) : null}
              {isDone ? (
                <dl className="kv plain m-0">
                  {(cur.kv || []).map((kv, i_kv) => (
                    <div key={i_kv}><dt>{kv.k}</dt><dd>{kv.v}</dd></div>
                  ))}
                </dl>
              ) : null}
            </section>
            <aside className="flex flex-col gap-3.5">
              <section className={SIDE} aria-label="Quyết định">
                <h3 className={SIDE_H3}>Quyết định</h3>
                {canAct ? (
                  <>
                    <div className={FLD}>
                      <label className={LBL} htmlFor="ga-reason">{noteLabel}</label>
                      {" "}
                      <textarea className={reasonCls} id="ga-reason" placeholder={notePh} onChange={typeReason} defaultValue={reasonText} />
                      {" "}
                      {reasonErr ? (
                        <span className="field-error m-0">{reasonErrText}</span>
                      ) : null}
                    </div>
                    <div>
                      <div className="small muted mb-1.25">Lý do thường dùng</div>
                      <div className="flex gap-1.5 flex-wrap">
                        {(quick || []).map((q, i_q) => (
                          <button key={i_q} className="border border-dashed border-[#c9d0dc] rounded-full bg-white [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[11.5px] text-[#4b5563] py-0.75 px-2.25 cursor-pointer text-left hover:border-primary hover:text-primary" type="button" onClick={q.pick}>{q.t}</button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-[1fr_1fr] gap-2">
                      <button className="btn primary w-full" type="button" onClick={approve}>Duyệt</button>
                      <button className="btn danger-outline border border-[#f0c4c4] w-full" type="button" onClick={reject}>{rejectLabel}</button>
                    </div>
                  </>
                ) : null}
                {cannotAct ? (
                  <>
                    <div className="banner info"><span>{lockText}</span></div>
                    <div className="grid grid-cols-[1fr_1fr] gap-2 opacity-45 pointer-events-none" aria-hidden="true">
                      <button className="btn primary w-full" type="button" onClick={noop}>Duyệt</button>
                      <button className="btn danger-outline border border-[#f0c4c4] w-full" type="button" onClick={noop}>{rejectLabel}</button>
                    </div>
                  </>
                ) : null}
                <div className="flex gap-2 items-start text-[12px] text-[#4b5563] leading-[1.45] border-t border-t-line pt-2.5">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#b26b00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
                  </svg>
                  <span><b className="text-[#8a5300]">Sau khi duyệt:</b> {afterFlow}</span>
                </div>
              </section>
              <section className={SIDE} aria-label="Lịch sử hồ sơ">
                <h3 className={SIDE_H3}>Lịch sử hồ sơ</h3>
                <ul className="list-none m-0 p-0 flex flex-col">
                  {(hist || []).map((hh, i_hh) => (
                    <li key={i_hh} className={TL_LI}><i className={TL_DOT[hh.dot]} />{hh.t}<small className="block text-muted text-[11.5px]">{hh.s}</small></li>
                  ))}
                </ul>
              </section>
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
