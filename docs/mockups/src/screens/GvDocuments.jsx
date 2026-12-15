import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, HelpTip, Tip, Badge, Modal, ConfirmDialog, EmptyState, Toolbar, SearchInput, Toast, Icon, IC } from "../shared/ui.jsx";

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
const DI = {
  folder: 'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4',
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  img: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01'
};
const INI = { 'Phạm Thu Hà': 'PH', 'Đỗ Văn Long': 'ĐL', 'Lê Minh Tâm': 'LT', 'Nguyễn Văn An': 'NA', 'Trần Quốc Bảo': 'TB' };
const SCREENS = [
  { id: 'kho', label: 'Kho tài liệu', title: 'Kho tài liệu · Phòng Tổng hợp', sub: 'Thư mục và tài liệu của phòng. Kéo thả để tải lên, lọc nhanh theo ngày cập nhật và loại tệp.' },
  { id: 'ct', label: 'Chi tiết thư mục', title: 'Chi tiết thư mục', sub: 'Người phụ trách, kỳ rà soát, các ngăn và lịch sử của một hồ sơ.' },
  { id: 'cs', label: 'Chia sẻ có hạn', title: 'Chia sẻ có hạn', sub: 'Chia sẻ một tệp hoặc thư mục cho một người, cả phòng hoặc qua đường dẫn, kèm mức quyền và hạn dùng.' },
  { id: 'bc', label: 'Báo cáo theo dõi hồ sơ', title: 'Báo cáo theo dõi hồ sơ', sub: 'Theo dõi hồ sơ đang thiếu ngăn, chưa cập nhật và tiến độ kỳ rà soát của phòng.' },
  { id: 'cv', label: 'Tài liệu của công việc', title: 'Tài liệu của công việc', sub: 'Hồ sơ tài liệu của một công việc, sắp theo các ngăn của khung “Hồ sơ công việc”.' },
  { id: 'kt', label: 'Khung thư mục', title: 'Khung thư mục tài liệu', sub: 'Bộ ngăn chuẩn cho kho tài liệu của phòng ban. Chỉ quản trị thêm hoặc đổi ngăn.' }
];
const KHUNG = ['1. Kế hoạch, quyết định', '2. Tài liệu làm việc', '3. Sản phẩm, báo cáo', '4. Biên bản nghiệm thu, bàn giao'];
const HOSO = [
  { id: 'h41', name: 'GV-0141 · Lập báo cáo tổng kết năm 2026', owner: 'Phạm Thu Hà', upd: '03/12/2026', days: 1, miss: [4], files: 6, rv: 'chua' },
  { id: 'h38', name: 'GV-0138 · Rà soát quy chế chi tiêu nội bộ', owner: 'Đỗ Văn Long', upd: '28/11/2026', days: 6, miss: [3, 4], files: 5, rv: 'chua' },
  { id: 'h36', name: 'GV-0136 · Báo cáo an toàn vệ sinh lao động quý 4', owner: 'Phạm Thu Hà', upd: '02/12/2026', days: 2, miss: [4], files: 6, rv: 'cn', rvBy: 'Phạm Thu Hà · 02/12' },
  { id: 'h44', name: 'GV-0144 · Chuẩn bị hội nghị người lao động', owner: 'Lê Minh Tâm', upd: '01/12/2026', days: 3, miss: [3, 4], files: 4, rv: 'chua' },
  { id: 'h33', name: 'GV-0133 · Tổng hợp nhu cầu đào tạo 2027', owner: 'Đỗ Văn Long', upd: '30/11/2026', days: 4, miss: [4], files: 6, rv: 'chua' },
  { id: 'h29', name: 'GV-0129 · Cập nhật danh mục hồ sơ lưu trữ', owner: 'Phạm Thu Hà', upd: '28/11/2026', days: 6, miss: [], files: 7, rv: 'cn', rvBy: 'Phạm Thu Hà · 01/12' },
  { id: 'd07', name: 'DA-07 · Số hóa hồ sơ lưu trữ 2026', owner: 'Phạm Thu Hà', upd: '04/12/2026', days: 0, miss: [4], files: 84, rv: 'cn', rvBy: 'Phạm Thu Hà · 03/12' },
  { id: 'd09', name: 'DA-09 · Chuyển đổi số văn phòng', owner: 'Lê Minh Tâm', upd: '12/05/2026', days: 206, miss: [2, 3, 4], files: 2, rv: 'chua' },
  { id: 'vb', name: 'Văn bản đến – đi 2026', owner: 'Nguyễn Văn An', upd: '04/12/2026', days: 0, miss: null, files: 48, rv: 'chua' },
  { id: 'qc', name: 'Quy chế, quy định nội bộ', owner: null, creator: 'Đỗ Văn Long', upd: '20/03/2026', days: 259, miss: null, files: 14, rv: null }
];
const TPL = {
  1: [['Kế hoạch thực hiện.docx', '182 KB'], ['Quyết định giao nhiệm vụ.pdf', '340 KB']],
  2: [['Dự thảo lần 2.docx', '264 KB'], ['Số liệu tổng hợp.xlsx', '96 KB'], ['Góp ý các phòng.docx', '58 KB']],
  3: [['Báo cáo chính thức.pdf', '1,1 MB']],
  4: [['Biên bản nghiệm thu.pdf', '420 KB']]
};
const EXPL = {
  'h44-1': [['QĐ thành lập Ban tổ chức hội nghị.pdf', '340 KB', 'Lê Minh Tâm', '24/11/2026', 10], ['Kế hoạch tổ chức hội nghị NLĐ 2026.docx', '184 KB', 'Lê Minh Tâm', '01/12/2026', 3]],
  'h44-2': [['Danh sách đại biểu dự kiến.xlsx', '64 KB', 'Lê Minh Tâm', '28/11/2026', 6], ['Dự thảo báo cáo tại hội nghị.docx', '212 KB', 'Phạm Thu Hà', '30/11/2026', 4]],
  'd07-1': [['Kế hoạch số hóa 2026.pdf', '620 KB', 'Phạm Thu Hà', '12/01/2026', 326], ['QĐ phê duyệt dự án DA-07.pdf', '410 KB', 'Nguyễn Văn An', '20/01/2026', 318]],
  'd07-2': [['Danh mục hồ sơ đã quét đợt 1.xlsx', '2,4 MB', 'Phạm Thu Hà', '04/12/2026', 0], ['Biên bản kiểm đếm kho tầng 1.pdf', '1,8 MB', 'Lê Minh Tâm', '27/11/2026', 7], ['Báo cáo tiến độ tháng 11.docx', '188 KB', 'Phạm Thu Hà', '01/12/2026', 3]],
  'd07-3': [],
  'd07-3a': [['Kho tầng 2 - dãy A.jpg', '3,2 MB', 'Lê Minh Tâm', '02/12/2026', 2], ['Kho tầng 2 - dãy B.jpg', '3,0 MB', 'Lê Minh Tâm', '02/12/2026', 2], ['Kho tầng 2 - giá kệ.jpg', '2,7 MB', 'Lê Minh Tâm', '02/12/2026', 2]]
};
const DIRECT = {
  d07: [['Thuyết minh dự án DA-07.docx', '1,2 MB', 'Phạm Thu Hà', '04/12/2026', 0], ['Dự toán kinh phí 2026.xlsx', '146 KB', 'Phạm Thu Hà', '15/11/2026', 19], ['Hướng dẫn đặt tên tệp quét.pdf', '98 KB', 'Phạm Thu Hà', '02/10/2025', 428]],
  vb: [['Sổ theo dõi văn bản 2026.xlsx', '312 KB', 'Nguyễn Văn An', '04/12/2026', 0], ['CV đến 1452 - hướng dẫn quyết toán.pdf', '1,2 MB', 'Nguyễn Văn An', '03/12/2026', 1], ['CV đi 318 - báo cáo quý 4.docx', '210 KB', 'Nguyễn Văn An', '01/12/2026', 3], ['CV đến 1398 - lịch nghỉ Tết.pdf', '420 KB', 'Nguyễn Văn An', '20/11/2026', 14]],
  qc: [['Quy chế chi tiêu nội bộ 2025.pdf', '880 KB', 'Đỗ Văn Long', '20/03/2026', 259], ['Quy chế làm việc.pdf', '640 KB', 'Đỗ Văn Long', '14/03/2026', 265], ['Quy chế văn thư lưu trữ.pdf', '510 KB', 'Đỗ Văn Long', '10/01/2025', 693], ['Quy định công tác phí.docx', '120 KB', 'Đỗ Văn Long', '05/12/2024', 729]],
  r2: [['Biên bản họp giao ban.docx', '42 KB', 'Nguyễn Văn An', '02/12/2026', 2], ['Danh sách việc cá nhân.xlsx', '36 KB', 'Nguyễn Văn An', '28/11/2026', 6]]
};
const EXTRA = { d07: 12, vb: 44, qc: 10, 'd07-3a': 3, 'd07-2': 58 };
const N = {};
const add = (id, o) => { N[id] = Object.assign({ id, kids: [], files: [] }, o); if (o.parent) N[o.parent].kids.push(id); };
const extOf = (n) => n.split('.').pop().toLowerCase();
const mk = (f, owner, upd, days) => ({ name: f[0], size: f[1], owner: f[2] || owner, upd: f[3] || upd, days: f.length > 4 ? f[4] : days, ext: extOf(f[0]) });
add('r1', { name: 'Kho dùng chung · Phòng Tổng hợp', parent: null, kind: 'root', owner: 'Nguyễn Văn An', upd: '04/12/2026', days: 0 });
HOSO.forEach((h) => {
  add(h.id, { name: h.name, parent: 'r1', kind: 'hs', owner: h.owner, upd: h.upd, days: h.days, hs: h });
  N[h.id].files = (DIRECT[h.id] || []).map((f) => mk(f, h.owner || h.creator, h.upd, h.days));
  if (h.miss) KHUNG.forEach((k, i) => {
    const nid = h.id + '-' + (i + 1);
    const missing = h.miss.indexOf(i + 1) >= 0;
    add(nid, { name: k, parent: h.id, kind: 'ngan', owner: h.owner, inh: true, upd: h.upd, days: h.days, missing });
    const list = EXPL[nid] || (missing ? [] : TPL[i + 1]);
    N[nid].files = list.map((f) => mk(f, h.owner, h.upd, h.days));
  });
});
add('d07-3a', { name: 'Ảnh chụp kho tầng 2', parent: 'd07-3', kind: 'sub', owner: 'Phạm Thu Hà', inh: true, upd: '02/12/2026', days: 2 });
N['d07-3a'].files = EXPL['d07-3a'].map((f) => mk(f, 'Phạm Thu Hà', '02/12/2026', 2));
add('r2', { name: 'Kho riêng · Nguyễn Văn An', parent: null, kind: 'root', owner: 'Nguyễn Văn An', upd: '02/12/2026', days: 2 });
N.r2.files = DIRECT.r2.map((f) => mk(f, 'Nguyễn Văn An', '02/12/2026', 2));
const ROOTS = ['r1', 'r2'];
const cntOf = (n) => n.kids.length + n.files.length + (EXTRA[n.id] || 0);
const pathOf = (id) => { const p = []; let c = id; while (c) { p.unshift(c); c = N[c].parent; } return p; };
const subtreeFiles = (id, out) => { const n = N[id]; n.files.forEach((f) => out.push(Object.assign({ inName: n.name }, f))); n.kids.forEach((k) => subtreeFiles(k, out)); return out; };
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Khối nền trắng có viền; PH_ROW dòng tiêu đề của khối; HD tiêu đề khối.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PH_ROW = 'flex items-center gap-2 px-4 py-3 border-b border-line flex-wrap';
const HD = 'm-0 text-sm font-semibold text-strong';
// Ô biểu tượng loại mục trong danh sách (thư mục, tệp, ảnh).
const TILE = 'inline-flex items-center justify-center flex-none w-6 h-6 rounded-md bg-sunken text-subtle';
// Mục cây thư mục; TI_ON là thư mục đang mở.
const TI = 'flex items-center gap-1.5 w-full min-h-7 py-0 pr-2 border-0 rounded-md text-sm text-left cursor-pointer';
const TI_OFF = ' bg-transparent text-fg hover:bg-hover';
const TI_ON = ' bg-primary-50 text-primary font-medium';
// Mục đường dẫn thư mục.
const CB = 'border-0 bg-transparent text-sm py-0.5 px-1.5 rounded-md cursor-pointer max-w-80 truncate hover:bg-hover';
// Chip bộ lọc đang áp, bấm để gỡ.
const FCHIP = 'chip chip-info border-0 cursor-pointer hover:bg-primary-100';
// Tên thư mục / tệp trên hàng.
const NMB = 'border-0 bg-transparent p-0 text-sm text-strong text-left cursor-pointer truncate min-w-0 hover:text-primary hover:underline';
// Ảnh đại diện nhỏ.
const AV = 'w-5.5 h-5.5 rounded-full bg-primary-100 text-primary text-xs font-semibold inline-flex items-center justify-center flex-none';
// Thanh tiến độ và phần đã đạt.
const BAR = 'rounded-full bg-sunken overflow-hidden';
const BAR_I = 'block h-full rounded-full';
// Dải chỉ số của báo cáo (bấm để lọc); KPI_ON là ô đang lọc. Số đổi màu theo mức.
const KPIS = 'grid border border-line rounded-lg bg-white divide-x divide-line overflow-hidden';
const KPI = 'flex flex-col gap-0.5 p-3 border-0 text-left min-w-0';
const KPI_OFF = ' bg-transparent hover:bg-subtle-bg';
const KPI_ON = ' bg-primary-50 [box-shadow:inset_0_-2px_0_var(--primary)]';
const KPI_B = 'text-xl font-semibold tabular-nums';
const KPI_TONE = { ok: ' text-success', warn: ' text-warning', err: ' text-error' };
// Dòng "thiếu theo loại hồ sơ".
const LT = 'grid grid-cols-[minmax(0,1fr)_150px_72px] gap-3 items-center py-2 px-4 border-0 border-t border-line text-sm text-left cursor-pointer w-full text-fg';
const NUM = 'text-right tabular-nums';
// Mục danh sách khung thư mục; KC_ON là khung đang xem.
const KC = 'flex flex-col gap-0.5 w-full px-3 py-2.5 rounded-md border-0 text-left cursor-pointer';
const KC_OFF = ' bg-transparent hover:bg-hover';
const KC_ON = ' bg-primary-50 [box-shadow:inset_2px_0_0_var(--primary)]';
// Biểu tượng riêng của màn.
const UP = 'M12 16V4M7 9l5-5 5 5M4 17v3h16v-3';
const DL = 'M12 3v12M7 10l5 5 5-5M5 21h14';
const CHART = 'M4 20V10M10 20V4M16 20v-7M22 20H2';
const LOCK = 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z';
const GRIP = 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01';
const MV = { up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M19 12l-7 7-7-7', out: 'M19 12H5M12 19l-7-7 7-7', in: 'M5 12h14M12 5l7 7-7 7' };
const QUICK = [['today', 'Hôm nay'], ['7', '7 ngày'], ['30', '30 ngày'], ['y26', 'Năm 2026'], ['y25', 'Năm 2025']];
const FTYPES = [['pdf', 'PDF'], ['docx', 'Word'], ['xlsx', 'Excel'], ['jpg', 'Ảnh']];
const qMatch = (q, f) => q === 'today' ? f.days === 0 : q === '7' ? f.days <= 7 : q === '30' ? f.days <= 30 : q === 'y26' ? f.upd.slice(-4) === '2026' : q === 'y25' ? f.upd.slice(-4) === '2025' : true;
const MENU_ALL = [
  ['Mở', 'mở thư mục hoặc xem trước tệp', 'all'], ['Tải về', 'theo quyền tải của bạn', 'file'], ['Chia sẻ', 'cho người, phòng hoặc qua đường dẫn, có hạn dùng', 'all'], ['Đổi tên', 'đổi tên thư mục hoặc tệp', 'all'],
  ['Nhân bản…', 'sao chép cấu trúc thư mục con, không kèm tệp', 'folder'], ['Phân người quản lý…', 'chỉ Lãnh đạo phòng và quản trị', 'folder'],
  ['Di chuyển tới…', 'chọn thư mục đích', 'all'], ['Xóa', 'vào thùng rác, khôi phục được trong 72 giờ', 'all']
];
const UPLOADS = [
  { n: 'Bien_ban_ban_giao_dot1.pdf', pct: 100, st: 'Đã tải lên', chip: 'chip chip-ok', pb: 'bg-success' },
  { n: 'Danh_muc_ho_so_bo_sung.xlsx', pct: 64, st: 'Đang tải 64%', chip: 'chip chip-info', pb: 'bg-primary' },
  { n: 'Video_kho_luu_tru.mp4', pct: 0, st: 'Vượt 50 MB', chip: 'chip chip-err', pb: 'bg-primary' }
];
const CT_FIELDS = [
  ['Thư mục cha', 'Kho dùng chung · Phòng Tổng hợp'], ['Đường dẫn', 'Kho dùng chung / DA-07 · Số hóa hồ sơ lưu trữ 2026'], ['Gắn với', 'Dự án DA-07'], ['Khung đã áp', 'Hồ sơ công việc · 4 ngăn cấp 2'],
  ['Tổng số tệp', '84 tệp · 1,1 GB'], ['Đang thiếu', '4. Biên bản nghiệm thu, bàn giao'], ['Cập nhật gần nhất', '04/12/2026 09:12 · Phạm Thu Hà'], ['Kỳ rà soát', 'Rà soát hồ sơ 2026 · Đã cập nhật']
];
const CT_NGAN = [
  { name: '1. Kế hoạch, quyết định', files: '2', st: 'Có tài liệu', chip: 'chip chip-ok' },
  { name: '2. Tài liệu làm việc', files: '61', st: 'Có tài liệu', chip: 'chip chip-ok' },
  { name: '3. Sản phẩm, báo cáo', files: '0 trực tiếp · 6 ở thư mục con', st: 'Có tài liệu', chip: 'chip chip-ok', note: 'tệp nằm trong “Ảnh chụp kho tầng 2”' },
  { name: '4. Biên bản nghiệm thu, bàn giao', files: '0', st: 'Đang thiếu', chip: 'chip chip-err' }
];
const CT_MGR = [
  { name: 'Phạm Thu Hà', src: 'giao tại thư mục này · 15/11/2026', inh: false },
  { name: 'Nguyễn Văn An', src: 'thừa kế từ “Kho dùng chung · Phòng Tổng hợp”', inh: true }
];
const CT_HIST = [
  { at: '04/12 09:12', who: 'Phạm Thu Hà', t: 'tải lên “Danh mục hồ sơ đã quét đợt 1.xlsx” vào 2. Tài liệu làm việc' },
  { at: '03/12 10:24', who: 'Phạm Thu Hà', t: 'xác nhận rà soát: Đã cập nhật' },
  { at: '02/12 15:40', who: 'Lê Minh Tâm', t: 'tải lên 6 ảnh vào 3. Sản phẩm, báo cáo › Ảnh chụp kho tầng 2' },
  { at: '01/12 08:00', who: 'Luồng “Nhắc kỳ rà soát”', t: 'gửi thông báo mở kỳ Rà soát hồ sơ 2026 tới người phụ trách' },
  { at: '20/11 14:05', who: 'Nguyễn Văn An', t: 'đổi người phụ trách: Đỗ Văn Long → Phạm Thu Hà' },
  { at: '15/11 09:30', who: 'Luồng “Áp khung thư mục”', t: 'áp khung “Hồ sơ công việc”: tạo 4 ngăn' }
];
const SH_NOTE = { nguoi: 'Chọn một người trong công ty. Người đó thấy mục này đến hết hạn dùng.', phong: 'Chia sẻ cho toàn bộ một phòng: mọi người trong phòng đó thấy mục này đến hết hạn dùng.', link: 'Tạo một đường dẫn có hạn dùng: người trong công ty có đường dẫn mở được sau khi đăng nhập MiraiKobo, không cần chia sẻ đích danh.' };
const CV_ATT = [
  { n: 'Danh sách đại biểu dự kiến (bản 28/11).xlsx', src: 'Báo cáo tuần 23/11–29/11 · Lê Minh Tâm' },
  { n: 'Ảnh khảo sát hội trường.jpg', src: 'Báo cáo tuần 16/11–22/11 · Lê Minh Tâm' },
  { n: 'Phiếu đăng ký tham luận.docx', src: 'Hồ sơ Điều chỉnh công việc · 25/11' }
];
const KT = [
  { id: 'k1', name: 'Hồ sơ công việc', owner: 'Khung chung', desc: 'Bộ ngăn chuẩn cho mỗi công việc, dự án.', off: false, applied: ['Phòng Tổng hợp · 15/11/2026 09:30', 'Phòng Kỹ thuật · 20/11/2026 10:12'], rows: [[0, '1. Kế hoạch, quyết định'], [0, '2. Tài liệu làm việc'], [1, 'Dự thảo'], [1, 'Số liệu'], [0, '3. Sản phẩm, báo cáo'], [0, '4. Biên bản nghiệm thu, bàn giao']], created: '2. Tài liệu làm việc › Dự thảo, 2. Tài liệu làm việc › Số liệu' },
  { id: 'k2', name: 'Hồ sơ hội nghị', owner: 'Khung của Phòng Tổng hợp', desc: 'Hội nghị người lao động, hội nghị tổng kết.', off: false, applied: ['Phòng Tổng hợp · 24/11/2026 16:02'], rows: [[0, '1. Kế hoạch, quyết định'], [0, '2. Đại biểu, khách mời'], [0, '3. Tài liệu hội nghị'], [1, 'Báo cáo'], [1, 'Tham luận'], [0, '4. Biên bản, nghị quyết']], created: '3. Tài liệu hội nghị › Báo cáo, 3. Tài liệu hội nghị › Tham luận' },
  { id: 'k3', name: 'Văn bản đến – đi', owner: 'Khung chung', desc: 'Theo quý, tách văn bản đến và đi.', off: true, applied: [], rows: [[0, 'Quý 1'], [1, 'Văn bản đến'], [1, 'Văn bản đi'], [0, 'Quý 2'], [0, 'Quý 3'], [0, 'Quý 4']], created: 'Quý 1 › Văn bản đến, Quý 1 › Văn bản đi' }
];
const hlParts = (text, term) => {
  if (!term) return [{ t: text, cls: '' }];
  const i = text.toLowerCase().indexOf(term.toLowerCase());
  if (i < 0) return [{ t: text, cls: '' }];
  return [{ t: text.slice(0, i), cls: '' }, { t: text.slice(i, i + term.length), cls: 'bg-primary-100 text-primary rounded-sm px-0.5 font-medium' }, { t: text.slice(i + term.length), cls: '' }];
};
const relDays = (d) => d === 0 ? 'Hôm nay' : d < 31 ? d + ' ngày trước' : d < 365 ? Math.round(d / 30) + ' tháng trước' : 'hơn 1 năm trước';

const HELP = (
  <>
    <h3>Kho tài liệu</h3>
    <ul>
      <li>Tìm và lọc chạy trong thư mục đang mở và mọi thư mục con. Khi lọc, cột Phụ trách thành Nằm trong.</li>
      <li>Thả tệp vào một thư mục để tải vào thư mục đó. Mỗi tệp tối đa 50 MB.</li>
      <li>Xóa đưa mục vào thùng rác, khôi phục được trong 72 giờ. Nhân bản thư mục chỉ sao chép cấu trúc, không kèm tệp.</li>
    </ul>
    <h3>Người phụ trách</h3>
    <p>Được tải lên, sửa, xóa trong thư mục và mọi thư mục con. Người khác trong phòng chỉ xem và tải về. Người phụ trách thừa kế chỉ gỡ được ở thư mục đã giao.</p>
    <h3>Kỳ rà soát</h3>
    <ul>
      <li>Người phụ trách xác nhận "Đã cập nhật" hoặc "Không có bản mới". Không có bản mới vẫn tính là đã xác nhận.</li>
      <li>Hệ thống tự nhắc người chưa xác nhận lúc 08:00, 3 ngày trước hạn.</li>
      <li>Đóng kỳ chốt số liệu và lưu ảnh chụp kỳ.</li>
    </ul>
    <h3>Chia sẻ có hạn</h3>
    <ul>
      <li>Mọi chia sẻ phải có hạn dùng; chia sẻ tự hết hiệu lực khi đến hạn, người chia sẻ được nhắc trước 1 ngày.</li>
      <li>Người được chia sẻ thấy cả các mục bên trong thư mục. Chỉ chủ sở hữu chia sẻ tiếp được.</li>
      <li>Đường dẫn chỉ mở được sau khi đăng nhập MiraiKobo.</li>
    </ul>
    <h3>Báo cáo theo dõi hồ sơ</h3>
    <dl>
      <dt>Đang thiếu</dt><dd>Ngăn cấp 2 không có tệp nào trong cả nhánh. Ngăn có tệp ở thư mục con không tính là trống.</dd>
      <dt>Chưa cập nhật</dt><dd>Số ngày từ lần cập nhật cuối vượt ngưỡng đang chọn.</dd>
    </dl>
    <h3>Khung thư mục</h3>
    <p>Nhân bản và xóa áp dụng cho cả ngăn con. Chỉ ngăn cấp 2 được tính khi theo dõi hồ sơ thiếu. Áp khung chỉ thêm ngăn còn thiếu, không đổi ngăn và tài liệu đã có.</p>
  </>
);

function useGvDocuments() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const set = (p) => setState(p);
  const screen = s.screen || 'kho';
  const scr = SCREENS.find((x) => x.id === screen);
  const curId = s.cur || 'd07';
  const cur = N[curId];
  const q = s.q || null;
  const ft = s.ft || null;
  const filtering = !!(q || ft);
  const vbOk = s.vbOk || null;
  const path = pathOf(curId);
  const expanded = {};
  path.forEach((p) => { expanded[p] = true; });
  const tree = [];
  const walk = (id, depth) => {
    const n = N[id];
    const isOpen = !!expanded[id];
    const missing = n.kind === 'ngan' && n.missing;
    tree.push({ id, name: n.name, pad: 4 + depth * 14, exp: n.kids.length ? isOpen : null, d: n.kind === 'root' ? (id === 'r2' ? DI.user : DI.home) : DI.folder, count: missing ? 'trống' : String(cntOf(n)), on: id === curId, cls: TI + (id === curId ? TI_ON : TI_OFF), cntCls: missing ? 'text-error font-medium' : 'text-muted', pick: () => set({ cur: id, menu: null, cf: false }) });
    if (isOpen) n.kids.forEach((k) => walk(k, depth + 1));
  };
  ROOTS.forEach((r) => walk(r, 0));
  const crumbs = path.map((id) => ({ id, name: N[id].name, cur: id === curId, cls: CB + (id === curId ? ' text-strong font-semibold' : ' text-subtle'), pick: () => set({ cur: id, menu: null }) }));
  let rows = [];
  if (filtering) {
    rows = subtreeFiles(curId, []).filter((f) => qMatch(q, f) && (!ft || f.ext === ft)).map((f, i) => ({ key: 'f' + i, name: f.name, kind: 'file', size: f.size, upd: f.upd, c5: f.inName, ini: '', hasAv: false, inh: false, d: f.ext === 'jpg' ? DI.img : DI.file, open: () => {} }));
  } else {
    rows = cur.kids.map((k) => {
      const n = N[k];
      const isHs = n.kind === 'hs';
      const owner = n.owner || ('Chưa phân · người tạo ' + n.hs.creator);
      const mine = isHs && n.owner === 'Nguyễn Văn An';
      const missing = n.kind === 'ngan' && n.missing;
      return { key: k, name: n.name, kind: 'folder', size: cntOf(n) + ' mục', upd: n.upd, c5: owner, ini: n.owner ? INI[n.owner] : '?', hasAv: true, inh: !!n.inh, d: DI.folder, hasTag: missing, tag: 'Đang thiếu', tagCls: 'chip chip-err', open: () => set({ cur: k, menu: null }), mine };
    }).concat(cur.files.map((f, i) => ({ key: curId + 'f' + i, name: f.name, kind: 'file', size: f.size, upd: f.upd, c5: f.owner, ini: INI[f.owner] || '', hasAv: true, inh: false, d: f.ext === 'jpg' ? DI.img : DI.file, open: () => {} })));
  }
  const menuKey = s.menu || null;
  const menuRow = rows.find((r) => r.key === menuKey);
  rows = rows.map((r) => Object.assign({}, r, {
    menuOn: r.key === menuKey, nmbCls: NMB + (r.kind === 'folder' ? ' font-medium' : ''),
    aria: 'Chọn ' + r.name, hasTag: !!r.hasTag, tag: r.tag || '', tagCls: r.tagCls || 'chip chip-plain',
    hasRv: !!r.mine, rv: vbOk ? (vbOk === 'cn' ? 'Đã cập nhật' : 'Không có bản mới') : 'Xác nhận…', rvCls: vbOk ? 'btn sm ghost text-success' : 'btn sm', rvPick: () => set({ cf: true, menu: null }),
    menu: () => set({ menu: r.key === menuKey ? null : r.key, cf: false })
  }));
  const shownN = rows.length;
  const totalN = filtering ? shownN : cntOf(cur);
  const ctRes = s.ctRes || 'cn';
  const shT = s.shT || 'link';
  const shQ = s.shQ || 'xem';
  const recv = s.recv || 'ok';
  const linkRevoked = recv === 'rev';
  const th = s.th || 180;
  const kf = s.kf || 'all';
  const of = s.of || null;
  const nf = s.nf || null;
  const srch = s.srch || '';
  const role = s.role || 'ld';
  const rtab = s.rtab || 'tq';
  const asPt = role === 'pt' && screen === 'bc';
  const kyOpen = s.kyOpen !== false;
  const rem = s.rem || {};
  const rvOf = (h) => (h.id === 'vb' && vbOk) ? vbOk : h.rv;
  const R = HOSO.map((h) => ({ h, rv: rvOf(h), stale: h.days > th, missN: h.miss ? h.miss.length : 0 }));
  const cnt = {
    all: R.length, miss: R.filter((x) => x.missN > 0).length, nok: R.filter((x) => x.h.miss === null).length, stale: R.filter((x) => x.stale).length,
    un: R.filter((x) => x.rv === 'chua').length, noown: R.filter((x) => !x.h.owner).length
  };
  const kpiDefs = [['all', cnt.all, 'Tổng hồ sơ', ''], ['miss', cnt.miss, 'Đang thiếu ngăn', 'warn'], ['nok', cnt.nok, 'Chưa dựng khung', 'warn'], ['stale', cnt.stale, 'Chưa cập nhật', 'err']];
  if (kyOpen) kpiDefs.push(['un', cnt.un, 'Chưa xác nhận', 'warn']);
  kpiDefs.push(['noown', cnt.noown, 'Chưa phân người phụ trách', 'warn']);
  const kpis = kpiDefs.map(([id, n, label, bad]) => ({ n: String(n), label, id, on: kf === id, cls: KPI + (kf === id ? KPI_ON : KPI_OFF) + ' cursor-pointer', bCls: KPI_B + ((id !== 'all' && n > 0 && KPI_TONE[bad]) || ' text-strong'), pick: () => set({ kf: id, rtab: id === 'all' ? rtab : 'ct' }) }));
  kpis.push({ n: String(HOSO.reduce((a, h) => a + h.files, 0)), id: 'files', static: true, label: 'Tệp · 1,5 GB', on: false, cls: KPI + ' bg-transparent cursor-default', bCls: KPI_B + ' text-strong', pick: () => {} });
  const kyTotal = R.filter((x) => x.h.owner).length;
  const kyCn = R.filter((x) => x.rv === 'cn').length;
  const kyKm = R.filter((x) => x.rv === 'km').length;
  const byOwner = {};
  R.forEach((x) => {
    const k = x.h.owner || 'Chưa phân';
    if (!byOwner[k]) byOwner[k] = { name: k, n: 0, miss: 0, stale: 0, un: 0, files: 0, lastD: 9999, last: '–' };
    const p = byOwner[k];
    p.n += 1; if (x.missN > 0) p.miss += 1; if (x.stale) p.stale += 1; if (x.rv === 'chua') p.un += 1; p.files += x.h.files;
    if (x.h.days < p.lastD) { p.lastD = x.h.days; p.last = x.h.upd.slice(0, 5); }
  });
  const people = Object.keys(byOwner).map((k) => byOwner[k]).sort((a, b) => (b.un - a.un) || (b.stale - a.stale) || (b.n - a.n)).map((p) => ({
    name: p.name, ini: INI[p.name] || '?', n: String(p.n), miss: String(p.miss), stale: String(p.stale), un: p.name === 'Chưa phân' ? '–' : (p.un ? String(p.un) : 'Xong'), files: String(p.files), last: p.last,
    staleCls: p.stale ? 'chip chip-err' : '', unCls: p.name === 'Chưa phân' ? '' : (p.un ? 'chip chip-warn' : 'chip chip-ok'),
    open: () => set({ rtab: 'ct', of: p.name, kf: 'all', nf: null })
  }));
  const kyWho = Object.keys(byOwner).map((k) => byOwner[k]).filter((p) => p.un > 0 && p.name !== 'Chưa phân').sort((a, b) => b.un - a.un).map((p) => ({ name: p.name, ini: INI[p.name] || '?', n: String(p.un), sent: !!rem[p.name], notSent: !rem[p.name], remind: () => set({ rem: Object.assign({}, rem, { [p.name]: true }) }) }));
  const ky = { total: kyTotal, done: kyCn + kyKm, cn: kyCn, km: kyKm, left: kyTotal - kyCn - kyKm, people: kyWho.length, pct: Math.round((kyCn + kyKm) * 100 / kyTotal) };
  const lt = KHUNG.map((k, i) => {
    const n = R.filter((x) => x.h.miss && x.h.miss.indexOf(i + 1) >= 0).length;
    return { name: k, n: String(n), pct: Math.round(n * 100 / 8), on: nf === i + 1, cls: LT + (nf === i + 1 ? ' bg-primary-50' : ' bg-transparent hover:bg-subtle-bg'), pick: () => set({ nf: i + 1, rtab: 'ct', kf: 'all', of: null }) };
  });
  const term = srch.trim();
  const dAll = R.filter((x) => {
    if (kf === 'miss' && !(x.missN > 0)) return false;
    if (kf === 'nok' && x.h.miss !== null) return false;
    if (kf === 'stale' && !x.stale) return false;
    if (kf === 'un' && x.rv !== 'chua') return false;
    if (kf === 'noown' && x.h.owner) return false;
    if (of && (x.h.owner || 'Chưa phân') !== of) return false;
    if (nf && !(x.h.miss && x.h.miss.indexOf(nf) >= 0)) return false;
    if (term) {
      const t = term.toLowerCase();
      const missNames = (x.h.miss || []).map((m) => KHUNG[m - 1]).join(' ').toLowerCase();
      if (x.h.name.toLowerCase().indexOf(t) < 0 && (x.h.owner || '').toLowerCase().indexOf(t) < 0 && missNames.indexOf(t) < 0) return false;
    }
    return true;
  });
  const dRows = dAll.map((x, i) => {
    const h = x.h;
    const missNames0 = (h.miss || []).map((m) => KHUNG[m - 1]);
    const tl = term.toLowerCase();
    const missNames = term ? missNames0.filter((m) => m.toLowerCase().indexOf(tl) >= 0).concat(missNames0.filter((m) => m.toLowerCase().indexOf(tl) < 0)) : missNames0;
    let missParts;
    if (h.miss === null) missParts = [{ t: 'Chưa dựng khung', cls: 'chip chip-plain' }];
    else if (!missNames.length) missParts = [{ t: 'Đủ 4 ngăn', cls: 'chip chip-ok' }];
    else {
      const shown = missNames.slice(0, 2);
      missParts = [];
      shown.forEach((m, j) => { hlParts(m, term).forEach((p) => missParts.push(p)); if (j < shown.length - 1) missParts.push({ t: ', ', cls: '' }); });
      if (missNames.length > 2) missParts.push({ t: ' +' + (missNames.length - 2), cls: 'text-muted' });
    }
    const nameHit = term && h.name.toLowerCase().indexOf(term.toLowerCase()) >= 0;
    const missHit = term && missNames.join(' ').toLowerCase().indexOf(term.toLowerCase()) >= 0;
    const st = x.stale ? ['Chưa cập nhật', 'chip chip-err'] : h.miss === null ? ['Chưa dựng khung', 'chip chip-plain'] : x.missN ? ['Đang thiếu', 'chip chip-warn'] : ['Đủ ngăn', 'chip chip-ok'];
    const mineUn = h.owner === 'Nguyễn Văn An' && x.rv === 'chua' && role === 'ld';
    const rvChip = x.rv === 'cn' ? ['Đã cập nhật', 'chip chip-ok'] : x.rv === 'km' ? ['Không có bản mới', 'chip chip-ok'] : x.rv === 'chua' ? ['Chưa xác nhận', 'chip chip-warn'] : ['–', ''];
    return {
      id: h.id, i: String(i + 1), nameParts: hlParts(h.name, term), hasMatchNote: !!(missHit && !nameHit), owner: h.owner || 'Chưa phân', hasCreator: !h.owner, creator: h.owner ? '' : 'người tạo: ' + h.creator,
      missParts, missSub: h.miss === null ? 'không có ngăn con' : (h.miss.length + '/4 ngăn trống' + (h.id === 'd07' ? ' · đếm cả nhánh' : '')), files: String(h.files), upd: h.upd, updRel: relDays(h.days),
      st: st[0], stChip: st[1], rvBtn: kyOpen && mineUn, rvChipOn: !(kyOpen && mineUn), rv: kyOpen ? rvChip[0] : '–', rvChip: kyOpen ? rvChip[1] : '', rvBy: kyOpen ? (x.rv === 'cn' ? (h.rvBy || '') : x.rv === 'km' ? 'Nguyễn Văn An · 04/12' : '') : '',
      rvPick: () => set({ screen: 'kho', cur: 'r1', cf: true })
    };
  });
  const rChips = [];
  const KF_LABEL = { miss: 'Đang thiếu ngăn', nok: 'Chưa dựng khung', stale: 'Chưa cập nhật', un: 'Chưa xác nhận', noown: 'Chưa phân người phụ trách' };
  if (kf !== 'all') rChips.push({ label: KF_LABEL[kf], aria: 'Bỏ lọc ' + KF_LABEL[kf], remove: () => set({ kf: 'all' }) });
  if (of) rChips.push({ label: 'Người: ' + of, aria: 'Bỏ lọc người', remove: () => set({ of: null }) });
  if (nf) rChips.push({ label: 'Thiếu: ' + KHUNG[nf - 1], aria: 'Bỏ lọc ngăn', remove: () => set({ nf: null }) });
  if (term) rChips.push({ label: '“' + term + '”', aria: 'Bỏ từ khóa', remove: () => set({ srch: '' }) });
  const myUn = R.filter((x) => x.h.owner === 'Nguyễn Văn An' && x.rv === 'chua').length;
  const kt = KT.find((k) => k.id === (s.kt || 'k1'));
  let o1 = 0, o2 = 0;
  const ktRows = kt.rows.map(([lv, t]) => { if (lv === 0) { o1 += 1; o2 = 0; } else o2 += 1; return { t, ml: lv * 24, lvl: lv === 0 ? 'cấp 2 · loại hồ sơ' : 'cấp 3', ord: lv === 0 ? String(o1) : o1 + '.' + o2 }; });
  const h44 = N.h44;
  const cvNgan = h44.kids.map((k) => {
    const n = N[k];
    return { name: n.name, chip: n.missing ? 'chip chip-err' : 'chip chip-plain', st: n.missing ? 'Đang thiếu' : n.files.length + ' tệp', empty: !n.files.length, files: n.files.map((f) => ({ name: f.name, size: f.size, owner: f.owner, upd: f.upd.slice(0, 5), d: f.ext === 'jpg' ? DI.img : DI.file })) };
  });
  const shares = [
    { who: 'Trần Quốc Bảo', sub: 'Giám đốc · một người', lvl: 'Xem và tải về', st: 'đến 31/12/2026', chip: 'chip chip-ok', isLink: false, canRevoke: true, revoke: () => {} },
    { who: 'Phòng Kế hoạch', sub: 'cả phòng', lvl: 'Xem', st: 'Đã hết hạn 30/11', chip: 'chip chip-plain', isLink: false, canRevoke: false, revoke: () => {} },
    { who: 'Đường dẫn chia sẻ', sub: 'mã 7QK2-M9TD · tạo 03/12', lvl: 'Xem', st: linkRevoked ? 'Đã thu hồi' : 'đến 10/12/2026', chip: linkRevoked ? 'chip chip-err' : 'chip chip-info', isLink: !linkRevoked, canRevoke: !linkRevoked, revoke: () => set({ recv: 'rev' }) }
  ];
  return {
    nav: gvNav('gvdocs', asPt ? 'cv' : 'ld'), who: asPt ? WHO6.cvLong : WHO6.ld,
    scr,
    screens: SCREENS.map((x) => ({ id: x.id, label: x.label, on: x.id === screen, pick: () => set({ screen: x.id, menu: null, cf: false }) })),
    goReport: () => set({ screen: 'bc', menu: null, cf: false }),
    goUpload: () => set({ screen: 'kho', drop: true, menu: null, cf: false }),
    isKho: screen === 'kho', isCt: screen === 'ct', isCs: screen === 'cs', isBc: screen === 'bc', isCv: screen === 'cv', isKt: screen === 'kt',
    tree, crumbs, cur: { name: cur.name },
    quick: QUICK.map(([id, label]) => ({ id, label, on: q === id, pick: () => set({ q: q === id ? null : id, menu: null }) })),
    ftypes: FTYPES.map(([id, label]) => ({ id, label, on: ft === id, pick: () => set({ ft: ft === id ? null : id, menu: null }) })),
    qVal: q || '', ftVal: ft || '',
    setQuick: (e) => set({ q: (e && e.target && e.target.value) || null, menu: null }), setFt: (e) => set({ ft: (e && e.target && e.target.value) || null, menu: null }),
    filtering,
    applied: [q ? { label: 'Cập nhật: ' + QUICK.find((x) => x[0] === q)[1], aria: 'Bỏ lọc ngày', remove: () => set({ q: null }) } : null, ft ? { label: 'Loại tệp: ' + FTYPES.find((x) => x[0] === ft)[1], aria: 'Bỏ lọc loại tệp', remove: () => set({ ft: null }) } : null].filter(Boolean),
    clearFilters: () => set({ q: null, ft: null }),
    rowCount: String(rows.length),
    rvPending: !vbOk, rvDone: !!vbOk, goRoot: () => set({ cur: 'r1', menu: null }),
    listCls: 'rounded-lg min-w-0' + (s.drop ? ' border-2 border-dashed border-primary bg-primary-50' : ' border border-line bg-white'),
    col5: filtering ? 'Nằm trong' : 'Phụ trách',
    rows, noRows: rows.length === 0,
    emptyText: filtering ? 'Không tìm thấy mục nào khớp bộ lọc hiện tại.' : 'Thư mục trống. Kéo tệp từ máy thả vào đây, hoặc bấm “Tải file lên”.',
    footText: filtering ? rows.length + ' kết quả trong cả nhánh' : (shownN < totalN ? 'Đang hiện ' + shownN + ' / ' + totalN + ' mục · trang 1' : totalN + ' mục'),
    dropping: !!s.drop, notDropping: !s.drop, toggleDrop: () => set({ drop: !s.drop, menu: null, cf: false }),
    uploads: UPLOADS.map((u) => ({ n: u.n, pct: u.pct, st: u.st, chip: u.chip, pbCls: u.pb })),
    menuOpen: !!menuRow, menuName: menuRow ? menuRow.name : '',
    menuItems: MENU_ALL.filter((m) => m[2] === 'all' || (menuRow && m[2] === menuRow.kind)).map((m) => ({ t: m[0], v: m[1], cls: 'flex flex-col items-start gap-px w-full py-1.5 px-2 border-0 rounded-md bg-transparent text-left text-sm cursor-pointer hover:bg-hover' + (m[0] === 'Xóa' ? ' text-error' : ' text-strong') })),
    closeMenu: () => set({ menu: null }),
    cfOpen: !!s.cf && screen === 'kho',
    cfOpts: [['cn', 'Đã cập nhật'], ['km', 'Không có bản mới']].map(([id, label]) => ({ label, on: (s.cfRes || 'cn') === id, cls: (s.cfRes || 'cn') === id ? 'on' : '', pick: () => set({ cfRes: id }) })),
    closeCf: () => set({ cf: false }), sendCf: () => set({ cf: false, vbOk: s.cfRes || 'cn', toast: 'Đã gửi xác nhận rà soát cho Văn bản đến – đi 2026.' }),
    ctFields: CT_FIELDS.map(([k, v]) => ({ k, v })),
    ctNgan: CT_NGAN.map((g) => ({ name: g.name, files: g.files, st: g.st, chip: g.chip, hasNote: !!g.note, note: g.note || '' })),
    ctMgr: CT_MGR.map((m) => ({ name: m.name, ini: INI[m.name], src: m.src, canRemove: !m.inh, isInh: m.inh })),
    ctOpts: [['cn', 'Đã cập nhật'], ['km', 'Không có bản mới']].map(([id, label]) => ({ label, on: ctRes === id, cls: ctRes === id ? 'on' : '', pick: () => set({ ctRes: id }) })),
    ctOptNote: ctRes === 'cn' ? 'Người phụ trách đã bổ sung tài liệu trong kỳ.' : 'Hồ sơ không thay đổi trong kỳ, vẫn tính là đã xác nhận.',
    ctHist: CT_HIST,
    shTargets: [['nguoi', 'Một người'], ['phong', 'Cả phòng'], ['link', 'Đường dẫn']].map(([id, label]) => ({ label, on: shT === id, cls: shT === id ? 'on' : '', pick: () => set({ shT: id }) })),
    shNote: SH_NOTE[shT],
    shLevels: [['xem', 'Xem'], ['tai', 'Xem và tải về'], ['sua', 'Xem, tải về và sửa']].map(([id, label]) => ({ label, on: shQ === id, cls: shQ === id ? 'on' : '', pick: () => set({ shQ: id }) })),
    shares,
    recvStates: [['ok', 'Còn hạn'], ['exp', 'Hết hạn'], ['rev', 'Đã thu hồi']].map(([id, label]) => ({ label, on: recv === id, cls: recv === id ? 'on' : '', pick: () => set({ recv: id }) })),
    recvOk: recv === 'ok', recvBad: recv !== 'ok',
    recvMsg: recv === 'exp' ? 'Đường dẫn này đã hết hạn dùng từ 10/12/2026. Hãy nhờ người chia sẻ gửi lại đường dẫn mới.' : 'Người chia sẻ đã thu hồi đường dẫn này.',
    rTabs: (role === 'pt' ? [['ct', 'Chi tiết · hồ sơ của tôi'], ['tq', 'Tổng quan']] : [['tq', 'Tổng quan'], ['ct', myUn ? 'Chi tiết · ' + myUn + ' của bạn chưa xác nhận' : 'Chi tiết']]).map(([id, label]) => ({ label, on: rtab === id, cls: rtab === id ? 'on' : '', pick: () => set({ rtab: id }) })),
    roles: [['ld', 'Lãnh đạo'], ['pt', 'Người phụ trách']].map(([id, label]) => ({ label, on: role === id, cls: role === id ? 'on' : '', pick: () => set(id === 'pt' ? { role: id, rtab: 'ct', of: 'Đỗ Văn Long', kf: 'all', nf: null } : { role: id, rtab: 'tq', of: null }) })),
    ths: [[90, '3 tháng'], [180, '6 tháng'], [365, '1 năm']].map(([v, label]) => ({ label, on: th === v, cls: th === v ? 'on' : '', pick: () => set({ th: v }) })),
    kyBtn: kyOpen ? 'Đóng kỳ rà soát' : 'Mở kỳ rà soát', toggleKy: () => (kyOpen ? set({ kyCf: true }) : set({ kyOpen: true, kf: 'all', toast: 'Đã mở kỳ rà soát. Người phụ trách nhận thông báo.' })),
    kyCfOpen: !!s.kyCf, closeKyCf: () => set({ kyCf: false }), confirmKy: () => set({ kyOpen: false, kf: 'all', kyCf: false, toast: 'Đã đóng kỳ rà soát và lưu ảnh chụp kỳ.' }),
    toast: s.toast || '', closeToast: () => set({ toast: '' }),
    kpis, rIsTq: rtab === 'tq', rIsCt: rtab === 'ct', kyOpen, kyClosed: !kyOpen, ky, kyWho, lt, people,
    srch, setSrch: (x) => set({ srch: typeof x === 'string' ? x : ((x && x.target && typeof x.target.value === 'string') ? x.target.value : '') }), rChips, rCount: String(dRows.length), dRows, rNone: dRows.length === 0,
    openH44: () => set({ screen: 'kho', cur: 'h44' }),
    cvNgan, cvAtt: CV_ATT,
    kts: KT.map((k) => ({ id: k.id, on: k.id === kt.id, name: k.name, owner: k.owner, desc: k.desc, count: String(k.rows.length), appliedN: String(k.applied.length), isOff: k.off, cls: KC + (k.id === kt.id ? KC_ON : KC_OFF) + (k.off ? ' opacity-62' : ''), pick: () => set({ kt: k.id, ap: false }) })),
    kt: { name: kt.name, owner: kt.owner, desc: kt.desc, rows: ktRows, kept: String(kt.rows.length - 2), created: kt.created, applied: kt.applied.map((t) => ({ t })) },
    apDlg: s.ap === 'dlg', apDone: !!s.apDone && s.apDone === kt.id, toggleAp: () => set({ ap: 'dlg' }), closeAp: () => set({ ap: false }),
    confirmAp: () => set({ ap: false, apDone: kt.id, toast: 'Đã áp “' + kt.name + '” cho Phòng Kế hoạch: tạo mới 2 ngăn, giữ nguyên ' + (kt.rows.length - 2) + ' ngăn.' })
  };
}

export default function GvDocuments() {
  const { nav, who, goReport, goUpload, screens, isKho, tree, crumbs, toggleDrop, quick, ftypes, qVal, ftVal, setQuick, setFt, filtering, applied, clearFilters, cur, rowCount, rvPending, goRoot, listCls, col5, rows, noRows, emptyText, footText, notDropping, dropping, uploads, menuOpen, menuName, closeMenu, menuItems, cfOpen, closeCf, cfOpts, sendCf, isCt, ctFields, ctNgan, ctMgr, ctOpts, ctOptNote, ctHist, isCs, shTargets, shNote, shLevels, shares, recvStates, recvOk, recvBad, recvMsg, isBc, rTabs, roles, ths, toggleKy, kyBtn, kyCfOpen, closeKyCf, confirmKy, toast, closeToast, kpis, rIsTq, kyOpen, ky, kyWho, kyClosed, lt, people, rIsCt, srch, setSrch, rChips, rCount, dRows, rNone, isCv, openH44, cvNgan, cvAtt, isKt, kts, kt, toggleAp, apDlg, apDone, closeAp, confirmAp } = useGvDocuments();
  const cfRowKey = (rows.find((r) => r.hasRv) || {}).key;
  const seg = (list, label, extra = '') => (
    <div className={`segmented ${extra}`} role="radiogroup" aria-label={label}>
      {(list || []).map((o) => (
        <button key={o.label} className={o.on ? 'on' : ''} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
      ))}
    </div>
  );
  const cfPop = (
    <div className="absolute right-0 top-full mt-1 w-85 z-20 border border-line rounded-lg bg-white shadow-pop p-3 flex flex-col gap-2.5 text-left whitespace-normal" role="dialog" aria-label="Xác nhận rà soát">
      <div className="flex items-start gap-2">
        <b className="flex-1 text-sm font-semibold text-strong">Xác nhận rà soát · Văn bản đến – đi 2026</b>
        <button className="icon-btn -mr-1 -mt-1" type="button" aria-label="Đóng" onClick={closeCf}><Icon d={IC.x} /></button>
      </div>
      <p className="m-0 text-sm text-subtle">Chọn “Không có bản mới” nếu hồ sơ không thay đổi trong kỳ.</p>
      {seg(cfOpts, 'Kết quả rà soát')}
      <input className="input" defaultValue="Đã nhập đủ văn bản đến hết tháng 11" aria-label="Nhận xét" readOnly />
      <div className="flex justify-end gap-2"><button className="btn sm" type="button" onClick={closeCf}>Hủy</button><button className="btn sm primary" type="button" onClick={sendCf}>Gửi xác nhận</button></div>
    </div>
  );
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="chip">
      <main className="content">
        <div className="page max-w-none">
          <PageHeader
            crumbs={['Giao việc']}
            title="Kho tài liệu"
            meta={<span>{isBc ? 'Kho dùng chung · Phòng Tổng hợp' : 'Phòng Tổng hợp'}</span>}
            help={HELP}
            actions={isBc ? (
              <>
                <span className="text-xs text-muted">Xem trước với</span>
                {seg(roles, 'Xem trước với vai trò')}
                <button className="btn primary" type="button" onClick={goUpload}><Icon d={UP} />Tải file lên</button>
              </>
            ) : (
              <>
                <button className="btn" type="button" onClick={goReport}><Icon d={CHART} />Báo cáo theo dõi hồ sơ</button>
                <button className="btn primary" type="button" onClick={goUpload}><Icon d={UP} />Tải file lên</button>
              </>
            )}
            tabs={
              <div className="tabs" role="tablist" aria-label="Kho tài liệu">
                {(screens || []).map((t) => (
                  <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                ))}
              </div>
            }
          />
          {toast ? <Toast onDone={closeToast}>{toast}</Toast> : null}
          {isKho ? (
            <div className="grid grid-cols-[280px_minmax(0,1fr)] gap-4 items-start">
              <aside className={PANEL} aria-label="Cây thư mục">
                <div className="flex items-center gap-2 px-3 py-2.5 border-b border-line"><h2 className={HD}>Thư mục</h2><span className="ml-auto text-xs text-muted">2 kho</span></div>
                <div className="flex flex-col gap-px p-1.5" role="tree" aria-label="Kho tài liệu">
                  {(tree || []).map((n) => (
                    <button key={n.id} className={n.cls} type="button" role="treeitem" aria-selected={n.on} aria-expanded={n.exp == null ? undefined : n.exp} onClick={n.pick} style={{ paddingLeft: `${n.pad}px` }}>
                      <span className="w-3.5 flex-none inline-flex justify-center text-muted">{n.exp != null ? <Icon d={n.exp ? IC.chevD : IC.chevR} size={12} /> : null}</span>
                      <Icon d={n.d} size={15} className={`flex-none ${n.on ? 'text-primary' : 'text-muted'}`} />
                      <span className="truncate min-w-0">{n.name}</span>
                      <span className={`ml-auto pl-1 text-xs flex-none tabular-nums ${n.cntCls}`}>{n.count}</span>
                    </button>
                  ))}
                </div>
              </aside>
              <section className="flex flex-col gap-3 min-w-0" aria-label="Nội dung thư mục">
                <Toolbar>
                  <nav className="flex items-center gap-0.5 flex-wrap min-w-0" aria-label="Đường dẫn thư mục">
                    {(crumbs || []).map((c, i_c) => (
                      <Fragment key={c.id}>
                        {i_c ? <Icon d={IC.chevR} size={12} className="text-faint flex-none" /> : null}
                        <button className={c.cls} type="button" onClick={c.pick} aria-current={c.cur ? 'location' : undefined} title={c.name}>{c.name}</button>
                      </Fragment>
                    ))}
                  </nav>
                  <span className="grow" />
                  <button className="btn sm" type="button"><Icon d={IC.plus} />Thêm thư mục</button>
                  <button className="btn sm" type="button" onClick={toggleDrop}><Icon d={UP} />Tải file lên</button>
                </Toolbar>
                {rvPending ? (
                  <div className="banner warn items-center" role="status">
                    <Icon d={IC.alert} />
                    <span className="flex-1"><b className="font-semibold">Rà soát hồ sơ 2026</b>, hạn 15/12/2026: bạn còn 1 hồ sơ chưa xác nhận (Văn bản đến – đi 2026)</span>
                    <button className="btn sm" type="button" onClick={goRoot}>Mở để xác nhận</button>
                  </div>
                ) : null}
                <div className={listCls}>
                  <div className="flex items-center gap-2 px-3 py-2.5 border-b border-line flex-wrap">
                    <SearchInput placeholder="Tìm trong thư mục này" label="Tìm trong thư mục này và thư mục con" width={230} />
                    <label className="flex items-center gap-1.5 text-sm text-muted">
                      Cập nhật
                      <select className="input sm w-auto pr-7" value={qVal} onChange={setQuick}>
                        <option value="">Mọi lúc</option>
                        {(quick || []).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                      </select>
                    </label>
                    <label className="flex items-center gap-1.5 text-sm text-muted">
                      Loại tệp
                      <select className="input sm w-auto pr-7" value={ftVal} onChange={setFt}>
                        <option value="">Tất cả</option>
                        {(ftypes || []).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                      </select>
                    </label>
                    <span className="ml-auto text-xs text-muted tabular-nums">{footText}</span>
                  </div>
                  {filtering ? (
                    <div className="flex items-center gap-1.5 flex-wrap px-3 py-2 border-b border-line bg-subtle-bg text-xs">
                      <span className="text-muted">Đang lọc</span>
                      {(applied || []).map((a) => (
                        <button key={a.label} className={FCHIP} type="button" onClick={a.remove} aria-label={a.aria}>{a.label}<Icon d={IC.x} size={12} /></button>
                      ))}
                      <button className="link text-xs" type="button" onClick={clearFilters}>Xóa hết</button>
                      <span className="ml-auto text-muted">Tìm trong toàn bộ “{cur.name}” và các thư mục con · {rowCount} kết quả</span>
                    </div>
                  ) : null}
                  {noRows ? (
                    <EmptyState compact title={emptyText} action={filtering ? <button className="btn sm" type="button" onClick={clearFilters}>Xóa bộ lọc</button> : null} />
                  ) : (
                    <table className="table table-fixed">
                      <thead>
                        <tr>
                          <th className="w-9"><input className="cb" type="checkbox" aria-label="Chọn tất cả mục đang hiện" /></th>
                          <th>Tên thư mục / tệp</th>
                          <th className="w-20">Kích thước</th>
                          <th className="w-24">Cập nhật</th>
                          <th className="w-44">{col5}</th>
                          <th className="w-28">Rà soát</th>
                          <th className="w-10"><span className="sr-only">Thao tác</span></th>
                        </tr>
                      </thead>
                      <tbody>
                        {(rows || []).map((r) => (
                          <tr key={r.key} className={r.menuOn ? '[&>td]:bg-primary-50' : ''}>
                            <td><input className="cb" type="checkbox" aria-label={r.aria} /></td>
                            <td>
                              <span className="flex items-center gap-2 min-w-0">
                                <span className={TILE}><Icon d={r.d} size={14} /></span>
                                <button className={r.nmbCls} type="button" onClick={r.open} title={r.name}>{r.name}</button>
                                {r.hasTag ? <span className={`${r.tagCls} flex-none`}>{r.tag}</span> : null}
                              </span>
                            </td>
                            <td className="text-subtle tabular-nums">{r.size}</td>
                            <td className="text-subtle tabular-nums">{r.upd}</td>
                            <td>
                              <span className="flex items-center gap-1.5 min-w-0">
                                {r.hasAv ? <span className={AV}>{r.ini}</span> : null}
                                <span className="truncate">{r.c5}</span>
                                {r.inh ? <span className="text-xs text-muted flex-none">thừa kế</span> : null}
                              </span>
                            </td>
                            <td className="relative">
                              {r.hasRv ? <button className={r.rvCls} type="button" onClick={r.rvPick} aria-haspopup="dialog" aria-expanded={cfOpen}>{r.rv}</button> : null}
                              {cfOpen && r.key === cfRowKey ? cfPop : null}
                            </td>
                            <td className="relative text-right px-1 py-1.5">
                              <button className="icon-btn" type="button" aria-label={`Thao tác cho ${r.name}`} aria-haspopup="menu" aria-expanded={r.menuOn} onClick={r.menu}><Icon d={IC.more} stroke={2.6} /></button>
                              {r.menuOn && menuOpen ? (
                                <div className="absolute right-2 top-full mt-1 w-80 z-20 border border-line rounded-lg bg-white shadow-pop p-1.5 flex flex-col gap-px text-left whitespace-normal" role="menu" aria-label={`Thao tác cho ${menuName}`}>
                                  <div className="flex items-center gap-2 px-2 pt-1 pb-1.5">
                                    <b className="flex-1 text-sm font-semibold text-strong truncate">{menuName}</b>
                                    <button className="icon-btn" type="button" aria-label="Đóng" onClick={closeMenu}><Icon d={IC.x} /></button>
                                  </div>
                                  {(menuItems || []).map((m) => (
                                    <button key={m.t} className={m.cls} type="button" role="menuitem" onClick={closeMenu}><span>{m.t}</span><span className="text-xs text-muted">{m.v}</span></button>
                                  ))}
                                </div>
                              ) : null}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                {notDropping ? (
                  <div className="flex gap-3 items-center border border-dashed border-line-strong rounded-lg py-2.5 px-3 text-sm text-subtle">
                    <Icon d={UP} size={18} className="text-muted" />
                    <span className="flex-1">Kéo tệp thả vào đây để tải lên “{cur.name}” <span className="text-muted">· tối đa 50 MB mỗi tệp</span></span>
                    <button className="btn sm" type="button" onClick={toggleDrop}>Chọn tệp</button>
                  </div>
                ) : null}
                {dropping ? (
                  <>
                    <div className="flex items-center justify-center border border-dashed border-primary rounded-lg p-4 bg-primary-50 text-sm font-semibold text-primary">Thả tệp vào “{cur.name}”</div>
                    <section className={PANEL} aria-label="Đang tải lên">
                      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-line">
                        <h2 className={HD}>Đang tải lên · 3 tệp</h2>
                        <button className="btn sm ml-auto" type="button" onClick={toggleDrop}>Đóng</button>
                      </div>
                      {(uploads || []).map((u) => (
                        <div key={u.n} className="grid grid-cols-[minmax(0,1fr)_180px_120px] gap-3 items-center px-4 py-2 border-b border-line text-sm">
                          <span className="truncate">{u.n}</span>
                          <span className={`h-1.5 ${BAR}`}><i className={`${BAR_I} ${u.pbCls}`} style={{ width: `${u.pct}%` }} /></span>
                          <span className={`${u.chip} justify-self-start`}>{u.st}</span>
                        </div>
                      ))}
                      <p className="m-0 px-4 py-2 text-xs text-error">Tệp quá 50 MB không tải lên được.</p>
                    </section>
                  </>
                ) : null}
              </section>
            </div>
          ) : null}
          {isCt ? (
            <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
              <div className="flex flex-col gap-4 min-w-0">
                <section className={PANEL} aria-label="Thông tin thư mục">
                  <div className={PH_ROW}>
                    <Icon d={DI.folder} className="text-muted flex-none" />
                    <h2 className={HD}>DA-07 · Số hóa hồ sơ lưu trữ 2026</h2>
                    <Badge tone="warn">Đang thiếu 1 ngăn</Badge>
                    <span className="ml-auto text-xs text-muted">Kho dùng chung · Phòng Tổng hợp</span>
                  </div>
                  <dl className="m-0 grid grid-cols-2 gap-x-6 px-4 py-2">
                    {(ctFields || []).map((f) => (
                      <div key={f.k} className="grid grid-cols-[128px_minmax(0,1fr)] gap-3 py-1.5">
                        <dt className="text-sm text-muted">{f.k}</dt>
                        <dd className="m-0 text-sm text-fg">{f.v}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
                <section className={PANEL} aria-label="Các ngăn">
                  <div className={PH_ROW}><h2 className={HD}>Các ngăn</h2><HelpTip>Số tệp đếm cả tệp trong thư mục con.</HelpTip></div>
                  <table className="table">
                    <thead><tr><th>Ngăn (cấp 2)</th><th className="w-56">Tệp</th><th className="w-64">Tình trạng</th></tr></thead>
                    <tbody>
                      {(ctNgan || []).map((g) => (
                        <tr key={g.name}>
                          <td><span className="flex items-center gap-2"><Icon d={DI.folder} size={15} className="text-muted flex-none" />{g.name}</span></td>
                          <td className="text-subtle tabular-nums">{g.files}</td>
                          <td><span className={g.chip}>{g.st}</span>{g.hasNote ? <span className="block text-xs text-muted mt-0.5">{g.note}</span> : null}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
                <section className={PANEL} aria-label="Người phụ trách">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Người phụ trách</h2>
                    <HelpTip>Người phụ trách được tải lên, sửa, xóa trong thư mục này và mọi thư mục con. Người khác trong phòng chỉ xem và tải về.</HelpTip>
                    <button className="btn sm ml-auto" type="button">Phân người quản lý…</button>
                  </div>
                  <ul className="m-0 p-0 list-none">
                    {(ctMgr || []).map((m) => (
                      <li key={m.name} className="flex items-center gap-2 px-4 py-2.5 border-t border-line first:border-t-0 text-sm min-w-0">
                        <span className={AV}>{m.ini}</span>
                        <span className="font-medium text-strong whitespace-nowrap">{m.name}</span>
                        <span className="text-xs text-muted truncate">{m.src}</span>
                        <span className="ml-auto flex-none">
                          {m.canRemove ? <button className="btn sm ghost" type="button">Gỡ</button> : null}
                          {m.isInh ? <span className="text-xs text-muted">gỡ ở thư mục giao</span> : null}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
              <div className="flex flex-col gap-4 min-w-0">
                <section className={`${PANEL} p-4 flex flex-col gap-3`} aria-label="Kỳ rà soát">
                  <div className="flex items-center gap-2"><h2 className={HD}>Kỳ rà soát</h2><Badge tone="ok" className="ml-auto">Đã cập nhật</Badge></div>
                  <p className="m-0 text-sm"><b className="font-medium text-strong">Rà soát hồ sơ 2026</b> · mở 01/12 · hạn xác nhận 15/12/2026. Phạm Thu Hà xác nhận lúc 03/12 10:24.</p>
                  <div className="flex flex-col gap-1">
                    {seg(ctOpts, 'Kết quả rà soát')}
                    <span className="text-xs text-muted">{ctOptNote}</span>
                  </div>
                </section>
                <section className={PANEL} aria-label="Lịch sử">
                  <div className={PH_ROW}><h2 className={HD}>Lịch sử</h2></div>
                  <ul className="m-0 p-0 list-none">
                    {(ctHist || []).map((h) => (
                      <li key={h.at} className="grid grid-cols-[76px_minmax(0,1fr)] gap-3 px-4 py-2 border-t border-line first:border-t-0 text-sm">
                        <span className="text-xs text-muted tabular-nums leading-[18px]">{h.at}</span>
                        <span><span className="font-medium text-strong">{h.who}</span> {h.t}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          ) : null}
          {isCs ? (
            <div className="grid grid-cols-2 gap-4 items-start">
              <section className={PANEL} aria-label="Chia sẻ tệp">
                <div className="flex flex-col gap-0.5 px-4 py-3 border-b border-line">
                  <div className="flex items-center gap-1 min-w-0">
                    <h2 className={`${HD} truncate`}>Chia sẻ “Kế hoạch tổ chức hội nghị NLĐ 2026.docx”</h2>
                    <HelpTip>Người được chia sẻ thấy cả những mục nằm bên trong thư mục. Chỉ chủ sở hữu mới chia sẻ tiếp được.</HelpTip>
                  </div>
                  <span className="text-xs text-muted">Người chia sẻ: Lê Minh Tâm · chủ sở hữu tệp</span>
                </div>
                <div className="p-4 flex flex-col gap-4">
                  <div className="af m-0">
                    <span className="af-label">Chia sẻ với</span>
                    {seg(shTargets, 'Chia sẻ với ai')}
                    <span className="af-hint">{shNote}</span>
                  </div>
                  <div className="af m-0">
                    <span className="af-label">Mức quyền</span>
                    {seg(shLevels, 'Mức quyền')}
                  </div>
                  <div className="flex items-end gap-2">
                    <label className="af m-0 w-50">
                      <span className="af-label inline-flex items-center gap-1">Hạn dùng<HelpTip>Bắt buộc. Chia sẻ tự hết hiệu lực khi đến hạn; người chia sẻ được nhắc trước 1 ngày.</HelpTip></span>
                      <input className="input" defaultValue="10/12/2026" readOnly />
                    </label>
                    <button className="btn primary" type="button">Chia sẻ</button>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-4 py-2.5 border-t border-line bg-subtle-bg"><h3 className="m-0 text-xs font-medium text-subtle">Đang chia sẻ</h3><span className="text-xs text-muted tabular-nums">{shares.length}</span></div>
                {(shares || []).map((x) => (
                  <div key={x.who} className="grid grid-cols-[minmax(0,1fr)_150px_auto] gap-3 items-center px-4 py-2.5 border-t border-line text-sm">
                    <span className="min-w-0"><span className="block font-medium text-strong">{x.who}</span><span className="block text-xs text-muted">{x.sub} · {x.lvl}</span></span>
                    <span><span className={x.chip}>{x.st}</span></span>
                    <span className="flex gap-1.5 justify-end">
                      {x.isLink ? <button className="btn sm" type="button">Chép link</button> : null}
                      {x.canRevoke ? <button className="btn sm" type="button" onClick={x.revoke}>Thu hồi</button> : null}
                    </span>
                  </div>
                ))}
              </section>
              <section className={PANEL} aria-label="Xem trước như người nhận">
                <div className={PH_ROW}>
                  <h2 className={HD}>Xem trước như người nhận</h2>
                  {seg(recvStates, 'Trạng thái đường dẫn', 'ml-auto')}
                </div>
                <div className="flex items-center gap-2 px-4 py-2 border-b border-line bg-subtle-bg text-xs text-muted">
                  <Icon d={LOCK} size={14} className="flex-none" />
                  <span className="font-mono text-subtle whitespace-nowrap">/p/giao-viec/chia-se/7QK2-M9TD</span>
                  <span className="grow" />
                  <span>chỉ mở sau khi đăng nhập MiraiKobo</span>
                </div>
                {recvOk ? (
                  <div className="p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={TILE}><Icon d={DI.file} size={14} /></span>
                      <span className="font-medium text-strong truncate">Kế hoạch tổ chức hội nghị NLĐ 2026.docx</span>
                      <span className="text-xs text-muted flex-none">184 KB</span>
                      <Badge tone="info" className="ml-auto flex-none">Hạn dùng tới 10/12 · còn 6 ngày</Badge>
                    </div>
                    <p className="m-0 text-sm text-subtle">Lê Minh Tâm đã chia sẻ tệp này với bạn. Bạn chỉ được xem, không tải về được.</p>
                    <div className="rounded-md bg-sunken p-4">
                      <div className="bg-white rounded-sm py-6 px-7 flex flex-col gap-2.5 min-h-56">
                        <b className="text-strong text-sm text-center">KẾ HOẠCH TỔ CHỨC HỘI NGHỊ NGƯỜI LAO ĐỘNG NĂM 2026</b>
                        <span className="w-[92%] h-2 rounded-sm bg-sunken" />
                        <span className="w-[86%] h-2 rounded-sm bg-sunken" />
                        <span className="w-[95%] h-2 rounded-sm bg-sunken" />
                        <span className="w-[60%] h-2 rounded-sm bg-sunken" />
                        <span className="w-[90%] mt-2 h-2 rounded-sm bg-sunken" />
                        <span className="w-[78%] h-2 rounded-sm bg-sunken" />
                        <span className="w-[84%] h-2 rounded-sm bg-sunken" />
                      </div>
                    </div>
                  </div>
                ) : null}
                {recvBad ? (
                  <EmptyState icon={LOCK} title="Không mở được đường dẫn chia sẻ" action={<button className="btn" type="button">Về kho tài liệu</button>}>
                    <span className="block max-w-95">{recvMsg}</span>
                  </EmptyState>
                ) : null}
              </section>
            </div>
          ) : null}
          {isBc ? (
            <>
              <Toolbar>
                <div className="segmented [grid-auto-columns:max-content]" role="radiogroup" aria-label="Tầng báo cáo">
                  {(rTabs || []).map((t) => (
                    <button key={t.label} className={t.on ? 'on' : ''} type="button" role="radio" aria-checked={t.on} onClick={t.pick}>{t.label}</button>
                  ))}
                </div>
                <span className="w-px h-5 bg-line mx-1" aria-hidden="true" />
                <span className="text-sm text-muted">Coi là chưa cập nhật sau</span>
                {seg(ths, 'Ngưỡng chưa cập nhật')}
                <span className="grow" />
                <button className="btn sm" type="button"><Icon d={DL} />Xuất Excel</button>
                <button className="btn sm" type="button" onClick={toggleKy}>{kyBtn}</button>
              </Toolbar>
              <div className={KPIS} style={{ gridTemplateColumns: `repeat(${kpis.length}, minmax(0, 1fr))` }}>
                {(kpis || []).map((k) => (k.static ? (
                  <div key={k.id} className={k.cls}><span className={k.bCls}>{k.n}</span><span className="text-xs text-muted">{k.label}</span></div>
                ) : (
                  <button key={k.id} className={k.cls} type="button" aria-pressed={k.on} onClick={k.pick}><span className={k.bCls}>{k.n}</span><span className="text-xs text-muted">{k.label}</span></button>
                )))}
              </div>
              {rIsTq ? (
                <>
                  <div className="grid grid-cols-2 gap-4 items-start">
                    <section className={PANEL} aria-label="Kỳ rà soát">
                      {kyOpen ? (
                        <>
                          <div className="p-4 flex flex-col gap-2">
                            <div className="flex items-start gap-3">
                              <div className="min-w-0"><h2 className={HD}>Rà soát hồ sơ 2026</h2><span className="text-xs text-muted">Đang mở từ 01/12 · hạn xác nhận 15/12/2026</span></div>
                              <span className="ml-auto text-right"><span className="block text-xl font-semibold text-strong tabular-nums">{ky.done} / {ky.total}</span><span className="block text-xs text-muted">đã xác nhận</span></span>
                            </div>
                            <div className={`h-1.5 ${BAR}`}><i className={`${BAR_I} bg-success`} style={{ width: `${ky.pct}%` }} /></div>
                            <span className="text-xs text-muted">Đã cập nhật {ky.cn} · Không có bản mới {ky.km} · còn {ky.left} hồ sơ thuộc {ky.people} người</span>
                          </div>
                          <div className="flex items-center gap-1 px-4 py-2 border-t border-line bg-subtle-bg">
                            <h3 className="m-0 text-xs font-medium text-subtle">Còn những ai</h3>
                            <HelpTip>Tự động nhắc người chưa xác nhận lúc 08:00, 3 ngày trước hạn.</HelpTip>
                          </div>
                          {(kyWho || []).map((w) => (
                            <div key={w.name} className="flex items-center gap-2 px-4 py-2 border-t border-line text-sm">
                              <span className={AV}>{w.ini}</span>
                              <span className="text-strong">{w.name}</span>
                              <span className="text-xs text-muted">{w.n} hồ sơ chưa xác nhận</span>
                              <span className="ml-auto">
                                {w.notSent ? <button className="btn sm" type="button" onClick={w.remind}>Nhắc</button> : null}
                                {w.sent ? <Badge tone="ok">Đã gửi nhắc</Badge> : null}
                              </span>
                            </div>
                          ))}
                        </>
                      ) : null}
                      {kyClosed ? (
                        <div className="p-4 flex flex-col gap-2">
                          <h2 className={HD}>Kỳ rà soát đã đóng</h2>
                          <p className="m-0 text-sm">Đóng lúc 04/12/2026 · đã chốt số liệu: {ky.done}/{ky.total} hồ sơ đã xác nhận · đã lưu ảnh chụp kỳ.</p>
                          <p className="m-0 text-xs text-muted">Phòng chưa mở kỳ rà soát mới. Khi mở kỳ, mọi người phụ trách sẽ nhận thông báo.</p>
                        </div>
                      ) : null}
                    </section>
                    <section className={PANEL} aria-label="Thiếu theo loại hồ sơ">
                      <div className="flex flex-col px-4 py-3">
                        <h2 className={HD}>Thiếu theo loại hồ sơ</h2>
                        <span className="text-xs text-muted">Theo khung “Hồ sơ công việc” · 8 hồ sơ</span>
                      </div>
                      {(lt || []).map((l) => (
                        <button key={l.name} className={l.cls} type="button" aria-pressed={l.on} onClick={l.pick}>
                          <span className="truncate">{l.name}</span>
                          <span className={`h-1.5 ${BAR}`}><i className={`${BAR_I} bg-error`} style={{ width: `${l.pct}%` }} /></span>
                          <span className="text-right text-subtle tabular-nums">{l.n}/8 thiếu</span>
                        </button>
                      ))}
                    </section>
                  </div>
                  <section className={PANEL} aria-label="Theo người phụ trách">
                    <div className={PH_ROW}><h2 className={HD}>Theo người phụ trách</h2><span className="text-xs text-muted">Sắp theo số hồ sơ chưa xác nhận</span></div>
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Người phụ trách</th>
                          <th className={NUM}>Hồ sơ</th>
                          <th className={NUM}>Thiếu ngăn</th>
                          <th className={NUM}>Chưa cập nhật</th>
                          <th className={NUM}>Chưa xác nhận</th>
                          <th className={NUM}>Tệp</th>
                          <th className={NUM}>Gần nhất</th>
                          <th className="w-28"><span className="sr-only">Thao tác</span></th>
                        </tr>
                      </thead>
                      <tbody>
                        {(people || []).map((p) => (
                          <tr key={p.name}>
                            <td><span className="flex items-center gap-1.5 whitespace-nowrap"><span className={AV}>{p.ini}</span>{p.name}</span></td>
                            <td className={NUM}>{p.n}</td>
                            <td className={NUM}>{p.miss}</td>
                            <td className={NUM}><span className={p.staleCls}>{p.stale}</span></td>
                            <td className={NUM}><span className={p.unCls}>{p.un}</span></td>
                            <td className={NUM}>{p.files}</td>
                            <td className={NUM}>{p.last}</td>
                            <td className="text-right"><button className="link text-sm" type="button" onClick={p.open}>Xem hồ sơ</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                </>
              ) : null}
              {rIsCt ? (
                <>
                  <Toolbar>
                    <SearchInput value={srch} onChange={setSrch} placeholder="Tìm mã, tên hồ sơ, người phụ trách, tên ngăn đang thiếu" label="Tìm hồ sơ" width={440} />
                    {(rChips || []).map((a) => (
                      <button key={a.label} className={FCHIP} type="button" onClick={a.remove} aria-label={a.aria}>{a.label}<Icon d={IC.x} size={12} /></button>
                    ))}
                    <span className="grow" />
                    <span className="text-xs text-muted tabular-nums">{rCount} / 10 hồ sơ</span>
                  </Toolbar>
                  <section className={PANEL} aria-label="Chi tiết hồ sơ">
                    {rNone ? (
                      <EmptyState compact icon={IC.search} title="Không có hồ sơ nào khớp bộ lọc." />
                    ) : (
                      <table className="table table-fixed">
                        <thead>
                          <tr>
                            <th className="w-12 text-right">STT</th>
                            <th>Hồ sơ</th>
                            <th className="w-32">Người phụ trách</th>
                            <th className="w-[20%]">Đang thiếu</th>
                            <th className={`${NUM} w-14`}>Tệp</th>
                            <th className="w-28">Cập nhật gần nhất</th>
                            <th className="w-28">Tình trạng</th>
                            <th className="w-32">Kỳ rà soát</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(dRows || []).map((r) => (
                            <tr key={r.id}>
                              <td className="text-right text-muted tabular-nums">{r.i}</td>
                              <td>
                                <span className="block truncate text-strong font-medium">
                                  {(r.nameParts || []).map((p, i_p) => <span key={i_p} className={p.cls}>{p.t}</span>)}
                                </span>
                                {r.hasMatchNote ? <span className="block text-xs text-muted">khớp ở tên ngăn đang thiếu</span> : null}
                              </td>
                              <td>
                                <span className="block truncate">{r.owner}</span>
                                {r.hasCreator ? <span className="block text-xs text-muted truncate">{r.creator}</span> : null}
                              </td>
                              <td>
                                <span className="block">{(r.missParts || []).map((p, i_p) => <span key={i_p} className={p.cls}>{p.t}</span>)}</span>
                                <span className="block text-xs text-muted">{r.missSub}</span>
                              </td>
                              <td className={NUM}>{r.files}</td>
                              <td><span className="block">{r.updRel}</span><span className="block text-xs text-muted tabular-nums">{r.upd}</span></td>
                              <td><span className={r.stChip}>{r.st}</span></td>
                              <td>
                                {r.rvBtn ? <button className="btn sm" type="button" onClick={r.rvPick}>Xác nhận…</button> : null}
                                {r.rvChipOn ? (
                                  <>
                                    <span className={r.rvChip}>{r.rv}</span>
                                    {r.rvBy ? <span className="block text-xs text-muted">{r.rvBy}</span> : null}
                                  </>
                                ) : null}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </section>
                </>
              ) : null}
            </>
          ) : null}
          {isCv ? (
            <>
              <div className="flex gap-2 items-center flex-wrap">
                <span className="chip chip-plain font-mono">GV-0144</span>
                <h2 className="m-0 text-base font-semibold text-strong">Chuẩn bị hội nghị người lao động</h2>
                <Badge tone="info">Đang thực hiện</Badge>
                <Badge tone="ok">Bình thường</Badge>
                <span className="text-sm text-muted">Chủ trì: Lê Minh Tâm · Hạn 20/12/2026 · Tiến độ 30%</span>
                <span className="grow" />
                <a className="text-sm" href="#/GvInterface">Mở trang Chi tiết công việc</a>
              </div>
              <div className="tabs" role="tablist" aria-label="Tab của Chi tiết công việc">
                <button type="button" role="tab" aria-selected="false">Thông tin</button>
                <button type="button" role="tab" aria-selected="false">Báo cáo tuần</button>
                <button className="on" type="button" role="tab" aria-selected="true">Tài liệu<span className="tab-count">4</span></button>
                <button type="button" role="tab" aria-selected="false">Mức độ dùng AI</button>
                <button type="button" role="tab" aria-selected="false">Lịch sử</button>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
                <section className={PANEL} aria-label="Hồ sơ của công việc">
                  <div className={PH_ROW}>
                    <div className="min-w-0 flex-1">
                      <h2 className={HD}>Hồ sơ của công việc</h2>
                      <span className="block text-xs text-muted truncate">Thư mục “GV-0144 · Chuẩn bị hội nghị người lao động” trong Kho dùng chung · khung “Hồ sơ công việc”</span>
                    </div>
                    <button className="btn sm" type="button" onClick={openH44}>Mở trong Kho tài liệu</button>
                    <button className="btn sm primary" type="button"><Icon d={UP} />Tải tệp lên</button>
                  </div>
                  {(cvNgan || []).map((g) => (
                    <Fragment key={g.name}>
                      <div className="flex gap-2 items-center px-4 py-2 bg-subtle-bg border-b border-line text-sm font-medium text-strong">
                        <Icon d={DI.folder} size={15} className="text-muted flex-none" />
                        <span className="flex-1">{g.name}</span>
                        <span className={g.chip}>{g.st}</span>
                      </div>
                      {(g.files || []).map((f) => (
                        <div key={f.name} className="flex gap-2 items-center px-4 py-2 border-b border-line last:border-b-0 text-sm">
                          <span className={`${TILE} w-6 h-6`}><Icon d={f.d} size={13} /></span>
                          <span className="flex-1 min-w-0 truncate">{f.name}</span>
                          <span className="text-xs text-muted tabular-nums">{f.size} · {f.owner} · {f.upd}</span>
                        </div>
                      ))}
                      {g.empty ? <div className="px-4 py-2.5 border-b border-line last:border-b-0 text-sm text-muted">Chưa có tệp. Thả tệp vào đây để tải vào đúng ngăn.</div> : null}
                    </Fragment>
                  ))}
                </section>
                <aside className={PANEL} aria-label="Tệp đính kèm từ biểu mẫu">
                  <div className={PH_ROW}><h2 className={HD}>Tệp đính kèm từ biểu mẫu</h2><HelpTip align="end">Tệp đính kèm trong báo cáo tuần và hồ sơ của công việc. Tra cứu tại chỗ, không chép sang kho.</HelpTip></div>
                  {(cvAtt || []).map((a) => (
                    <div key={a.n} className="flex flex-col gap-0.5 px-4 py-2.5 border-t border-line first:border-t-0 text-sm">
                      <span className="text-strong">{a.n}</span>
                      <span className="text-xs text-muted">{a.src}</span>
                    </div>
                  ))}
                </aside>
              </div>
            </>
          ) : null}
          {isKt ? (
            <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
              <aside className={PANEL} aria-label="Danh sách khung thư mục">
                <div className="flex items-center gap-2 px-3 py-2.5 border-b border-line">
                  <h2 className={`${HD} whitespace-nowrap`}>Khung thư mục</h2>
                  <span className="text-xs text-muted tabular-nums">{kts.length}</span>
                  <button className="btn sm primary ml-auto" type="button"><Icon d={IC.plus} />Tạo khung mới</button>
                </div>
                <ul className="m-0 p-1.5 list-none flex flex-col gap-px">
                  {(kts || []).map((k) => (
                    <li key={k.id}>
                      <button className={k.cls} type="button" aria-pressed={k.on} onClick={k.pick}>
                        <span className="flex items-center gap-2"><span className={`text-sm font-medium ${k.on ? 'text-primary' : 'text-strong'}`}>{k.name}</span>{k.isOff ? <Badge>Đang tắt</Badge> : null}</span>
                        <span className="text-xs text-muted">{k.owner} · {k.count} ngăn · đã áp cho {k.appliedN} phòng</span>
                        <span className="text-xs text-subtle">{k.desc}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>
              <section className={PANEL} aria-label={`Khung ${kt.name}`}>
                <div className={PH_ROW}>
                  <div className="min-w-0 flex-1"><h2 className={HD}>{kt.name}</h2><span className="block text-xs text-muted">{kt.owner} · {kt.desc}</span></div>
                  <button className="btn sm" type="button">Sửa</button>
                  <button className="btn sm primary" type="button" onClick={toggleAp}>Áp cho phòng…</button>
                </div>
                <table className="table">
                  <thead>
                    <tr>
                      <th className="w-9"><span className="sr-only">Kéo để đổi thứ tự</span></th>
                      <th className="w-16">Thứ tự</th>
                      <th>Ngăn</th>
                      <th className="w-40"><span className="inline-flex items-center gap-1">Cấp<HelpTip side="below">Chỉ ngăn cấp 2 được tính khi theo dõi hồ sơ thiếu.</HelpTip></span></th>
                      <th className="w-[296px] text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(kt.rows || []).map((n) => (
                      <tr key={n.ord}>
                        <td><Icon d={GRIP} size={16} stroke={3} className="text-faint cursor-grab" /></td>
                        <td className="text-muted tabular-nums">{n.ord}</td>
                        <td><span className="flex items-center gap-2" style={{ paddingLeft: `${n.ml}px` }}><Icon d={DI.folder} size={15} className="text-muted flex-none" />{n.t}</span></td>
                        <td className="text-xs text-muted">{n.lvl}</td>
                        <td>
                          <span className="flex justify-end items-center gap-0.5">
                            <button className="icon-btn" type="button" aria-label={`Lên một bậc: ${n.t}`}><Icon d={MV.up} size={14} /></button>
                            <button className="icon-btn" type="button" aria-label={`Xuống một bậc: ${n.t}`}><Icon d={MV.down} size={14} /></button>
                            <button className="icon-btn" type="button" aria-label={`Ra ngoài một cấp: ${n.t}`}><Icon d={MV.out} size={14} /></button>
                            <button className="icon-btn" type="button" aria-label={`Vào trong một cấp: ${n.t}`}><Icon d={MV.in} size={14} /></button>
                            <button className="btn sm ghost" type="button"><Icon d={IC.plus} />Ngăn con</button>
                            <Tip content="Nhân bản cả ngăn con" align="end"><button className="btn sm ghost" type="button">Nhân bản</button></Tip>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex flex-col gap-1 px-4 py-3 border-t border-line text-sm">
                  <span className="text-xs font-medium text-subtle">Đã áp cho</span>
                  {(kt.applied || []).map((a) => <span key={a.t} className="tabular-nums">{a.t}</span>)}
                  {apDone ? <span className="flex items-center gap-2">Phòng Kế hoạch · vừa xong<Badge tone="ok">Mới</Badge></span> : null}
                  {!kt.applied.length && !apDone ? <span className="text-muted">Chưa áp cho phòng nào</span> : null}
                </div>
              </section>
            </div>
          ) : null}
          <ConfirmDialog open={kyCfOpen} title="Đóng kỳ rà soát?" confirm="Đóng kỳ" onConfirm={confirmKy} onClose={closeKyCf}>
            <p className="m-0">Kỳ “Rà soát hồ sơ 2026” sẽ chốt số liệu {ky.done}/{ky.total} hồ sơ đã xác nhận và lưu ảnh chụp kỳ. Người phụ trách không xác nhận thêm được trong kỳ này.</p>
          </ConfirmDialog>
          <Modal open={apDlg} title={`Áp khung “${kt.name}” cho phòng`} onClose={closeAp} width={480}
            footer={<><button className="btn" type="button" onClick={closeAp}>Hủy</button><button className="btn primary" type="button" onClick={confirmAp}>Áp khung</button></>}>
            <dl className="m-0 grid grid-cols-[112px_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
              <dt className="text-muted">Phòng</dt><dd className="m-0 text-strong font-medium">Phòng Kế hoạch</dd>
              <dt className="text-muted">Tạo mới</dt><dd className="m-0">2 ngăn: {kt.created}</dd>
              <dt className="text-muted">Giữ nguyên</dt><dd className="m-0">{kt.kept} ngăn đã có; tài liệu đã có không bị ảnh hưởng.</dd>
            </dl>
          </Modal>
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
