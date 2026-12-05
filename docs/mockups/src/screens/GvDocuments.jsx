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
// Ô biểu tượng (cỡ đặt riêng) và màu theo loại: fd thư mục, w Word, x Excel, p PDF, i ảnh.
const IC = 'inline-flex items-center justify-center flex-none';
const ICT = { fd: 'bg-[#fdf1dc] text-[#8a5300]', w: 'bg-[#e8edf8] text-primary', x: 'bg-[#e3f4ec] text-[#0f6b4e]', p: 'bg-[#fde7e7] text-[#a12a2a]', i: 'bg-[#eef0f3] text-[#4b5563]' };
const EXT_CLS = { pdf: ICT.p, xlsx: ICT.x, docx: ICT.w, jpg: ICT.i };
// Mục cây thư mục; TI_ON là thư mục đang mở.
const TI = 'flex items-center gap-1.5 w-full min-h-7.5 py-0 px-2 border-0 rounded-lg [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] text-left cursor-pointer';
const TI_OFF = ' bg-transparent text-fg [font-weight:inherit] hover:bg-[#f5f6f8]';
const TI_ON = ' bg-[#f2f5fc] text-primary font-semibold';
// Mục đường dẫn thư mục.
const CB = 'border-0 bg-transparent [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13px] py-0.75 px-1.5 rounded-md cursor-pointer max-w-65 overflow-hidden text-ellipsis whitespace-nowrap hover:bg-[#f5f6f8]';
// Nút lọc nhanh; Q_ON là đang chọn.
const Q = 'border rounded-full py-0.75 px-2.75 [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] cursor-pointer';
const Q_OFF = ' border-line-strong bg-white text-[#4b5563] [font-weight:inherit]';
const Q_ON = ' bg-[#e8edf8] border-[#c9d6f0] text-primary font-semibold';
// Hàng bảng nội dung thư mục và ô của nó (con trực tiếp của hàng).
const ROW = 'grid grid-cols-[36px_minmax(0,1fr)_88px_106px_176px_118px_40px] items-center';
const CELL = 'px-2 min-w-0';
// Tên thư mục / tệp trên hàng.
const NMB = 'border-0 bg-transparent p-0 [font-family:inherit] [font-size:inherit] [font-style:inherit] leading-[inherit] text-strong text-left cursor-pointer overflow-hidden text-ellipsis whitespace-nowrap min-w-0 hover:text-primary hover:underline';
// Nút xác nhận rà soát; RVB_CHUA là chưa xác nhận.
const RVB = 'border rounded-lg py-0.5 px-2 [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12px] cursor-pointer';
const RVB_OK = ' border-line-strong bg-white text-[#0f6b4e] [font-weight:inherit]';
const RVB_CHUA = ' border-[#f0c98a] bg-[#fdf1dc] text-[#8a5300] font-semibold';
// Thanh tiến độ (cao, màu đặt riêng) và phần đã đạt.
const BAR = 'rounded-full bg-line overflow-hidden';
const BAR_I = 'block h-full rounded-full';
// Thẻ chỉ số của báo cáo; KPI_ON là thẻ đang lọc. Số đổi màu theo mức.
const KPI = 'flex flex-col gap-0.5 rounded-xl [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-left text-inherit';
const KPI_OFF = ' py-2.75 px-3 border border-line-strong bg-white hover:border-[#b9c6e4]';
const KPI_ON = ' py-2.5 px-2.75 border-2 border-primary bg-[#f7f9fd]';
const KPI_B = 'text-[22px] font-bold tabular-nums leading-[1.2]';
const KPI_TONE = { ok: ' text-[#0f6b4e]', warn: ' text-[#8a5300]', err: ' text-[#a12a2a]' };
// Dòng "thiếu theo loại hồ sơ".
const LT = 'grid grid-cols-[minmax(0,1fr)_180px_88px] gap-2.5 items-center py-1.75 px-2 rounded-lg border-0 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[13px] text-left cursor-pointer w-full text-inherit';
// Bảng theo người phụ trách (PR) và bảng chi tiết hồ sơ (DR): TR_H hàng tiêu đề, TR_D hàng dữ liệu, NUM số căn phải.
const PR = 'grid grid-cols-[minmax(0,1.3fr)_56px_76px_96px_96px_56px_88px_92px] gap-2 items-center py-2 px-2.5';
const DR = 'grid grid-cols-[30px_minmax(0,1.5fr)_148px_minmax(0,1.5fr)_50px_104px_128px_132px] gap-2 items-center py-2 px-2.5';
const TR_H = ' text-muted text-[12px] font-semibold bg-[#fbfbfc]';
const TR_D = ' border-t border-t-line text-[13px]';
const NUM = 'text-right tabular-nums';
// Hàng ngăn ở Chi tiết thư mục.
const NGL = 'grid grid-cols-[minmax(0,1fr)_170px_230px] gap-2 items-center py-2 px-2.5 border-t border-t-line';
// Thẻ khung thư mục; KC_ON là khung đang xem.
const KC = 'flex flex-col gap-1.5 rounded-xl [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-left cursor-pointer text-inherit w-full';
const KC_OFF = ' p-3 border border-line-strong bg-white hover:border-[#b9c6e4]';
const KC_ON = ' p-2.75 border-2 border-primary bg-[#f7f9fd]';
// Dòng tệp trong một ngăn của công việc.
const FL = 'flex gap-2 items-center py-1.75 px-3 text-[13px] border-t border-t-[#f1f2f5]';
const QUICK = [['today', 'Hôm nay'], ['7', '7 ngày'], ['30', '30 ngày'], ['y26', 'Năm 2026'], ['y25', 'Năm 2025']];
const FTYPES = [['pdf', 'PDF'], ['docx', 'Word'], ['xlsx', 'Excel'], ['jpg', 'Ảnh']];
const qMatch = (q, f) => q === 'today' ? f.days === 0 : q === '7' ? f.days <= 7 : q === '30' ? f.days <= 30 : q === 'y26' ? f.upd.slice(-4) === '2026' : q === 'y25' ? f.upd.slice(-4) === '2025' : true;
const MENU_ALL = [
  ['Mở', 'mở thư mục hoặc xem trước tệp', 'all'], ['Tải về', 'theo quyền tải của bạn', 'file'], ['Chia sẻ', 'cho người, phòng hoặc qua đường dẫn, có hạn dùng', 'all'], ['Đổi tên', 'đổi tên thư mục hoặc tệp', 'all'],
  ['Nhân bản…', 'sao chép cấu trúc thư mục con, không kèm tệp', 'folder'], ['Phân người quản lý…', 'chỉ Lãnh đạo phòng và quản trị', 'folder'],
  ['Di chuyển tới…', 'chọn thư mục đích', 'all'], ['Xóa', 'vào thùng rác, khôi phục được trong 72 giờ', 'all']
];
const UPLOADS = [
  { n: 'Bien_ban_ban_giao_dot1.pdf', pct: 100, st: 'Đã tải lên', chip: 'chip chip-ok', pb: 'bg-[#0f6b4e]' },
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
  return [{ t: text.slice(0, i), cls: '' }, { t: text.slice(i, i + term.length), cls: 'bg-[#fdf1dc] text-[#8a5300] rounded-[3px] py-0 px-0.5 font-semibold' }, { t: text.slice(i + term.length), cls: '' }];
};
const relDays = (d) => d === 0 ? 'Hôm nay' : d < 31 ? d + ' ngày trước' : d < 365 ? Math.round(d / 30) + ' tháng trước' : 'hơn 1 năm trước';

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
    tree.push({ name: n.name, pad: 6 + depth * 14, car: n.kids.length ? (isOpen ? '▾' : '▸') : '', d: n.kind === 'root' ? (id === 'r2' ? DI.user : DI.home) : DI.folder, count: missing ? 'trống' : String(cntOf(n)), on: id === curId, cls: TI + (id === curId ? TI_ON : TI_OFF), icCls: n.kind === 'root' ? 'text-primary' : 'text-[#8a5300]', cntCls: missing ? 'text-[#a12a2a]' : 'text-[#9aa1ad]', pick: () => set({ cur: id, menu: null, cf: false }) });
    if (isOpen) n.kids.forEach((k) => walk(k, depth + 1));
  };
  ROOTS.forEach((r) => walk(r, 0));
  const crumbs = path.map((id, i) => ({ name: N[id].name, sepCls: 'text-[#9aa1ad]' + (i === 0 ? ' hidden' : ''), cls: CB + (id === curId ? ' text-strong font-semibold' : ' text-[#4b5563] [font-weight:inherit]'), pick: () => set({ cur: id, menu: null }) }));
  let rows = [];
  if (filtering) {
    rows = subtreeFiles(curId, []).filter((f) => qMatch(q, f) && (!ft || f.ext === ft)).map((f, i) => ({ key: 'f' + i, name: f.name, kind: 'file', size: f.size, upd: f.upd, c5: f.inName, ini: '', hasAv: false, inh: false, d: f.ext === 'jpg' ? DI.img : DI.file, icCls: EXT_CLS[f.ext] || ICT.w, open: () => {} }));
  } else {
    rows = cur.kids.map((k) => {
      const n = N[k];
      const isHs = n.kind === 'hs';
      const owner = n.owner || ('Chưa phân · người tạo ' + n.hs.creator);
      const mine = isHs && n.owner === 'Nguyễn Văn An';
      const missing = n.kind === 'ngan' && n.missing;
      return { key: k, name: n.name, kind: 'folder', size: cntOf(n) + ' mục', upd: n.upd, c5: owner, ini: n.owner ? INI[n.owner] : '?', hasAv: true, inh: !!n.inh, d: DI.folder, icCls: ICT.fd, hasTag: missing, tag: 'Đang thiếu', tagCls: 'chip chip-err', open: () => set({ cur: k, menu: null }), mine };
    }).concat(cur.files.map((f, i) => ({ key: curId + 'f' + i, name: f.name, kind: 'file', size: f.size, upd: f.upd, c5: f.owner, ini: INI[f.owner] || '', hasAv: true, inh: false, d: f.ext === 'jpg' ? DI.img : DI.file, icCls: EXT_CLS[f.ext] || ICT.w, open: () => {} })));
  }
  const menuKey = s.menu || null;
  const menuRow = rows.find((r) => r.key === menuKey);
  rows = rows.map((r) => Object.assign({}, r, {
    cls: ROW + ' border-t border-t-line text-[13px] min-h-11' + (r.key === menuKey ? ' bg-[#f2f5fc]' : ''), nmbCls: NMB + (r.kind === 'folder' ? ' font-semibold' : ' [font-weight:inherit]'),
    aria: 'Chọn ' + r.name, hasTag: !!r.hasTag, tag: r.tag || '', tagCls: r.tagCls || 'chip chip-plain',
    hasRv: !!r.mine, rv: vbOk ? (vbOk === 'cn' ? 'Đã cập nhật' : 'Không có bản mới') : 'Xác nhận…', rvCls: RVB + (vbOk ? RVB_OK : RVB_CHUA), rvPick: () => set({ cf: true, menu: null }),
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
  const kpis = kpiDefs.map(([id, n, label, bad]) => ({ n: String(n), label, on: kf === id, cls: KPI + (kf === id ? KPI_ON : KPI_OFF) + ' cursor-pointer', bCls: KPI_B + ((id !== 'all' && KPI_TONE[n === 0 ? 'ok' : bad]) || ' text-strong'), pick: () => set({ kf: id, rtab: id === 'all' ? rtab : 'ct' }) }));
  kpis.push({ n: String(HOSO.reduce((a, h) => a + h.files, 0)), label: 'Tệp · 1,5 GB', on: false, cls: KPI + KPI_OFF + ' cursor-default', bCls: KPI_B + ' text-strong', pick: () => {} });
  const kyTotal = R.filter((x) => x.h.owner).length;
  const kyCn = R.filter((x) => x.rv === 'cn').length;
  const kyKm = R.filter((x) => x.rv === 'km').length;
  const byOwner = {};
  R.forEach((x) => {
    const k = x.h.owner || 'Chưa phân';
    if (!byOwner[k]) byOwner[k] = { name: k, n: 0, miss: 0, stale: 0, un: 0, files: 0, lastD: 9999, last: '—' };
    const p = byOwner[k];
    p.n += 1; if (x.missN > 0) p.miss += 1; if (x.stale) p.stale += 1; if (x.rv === 'chua') p.un += 1; p.files += x.h.files;
    if (x.h.days < p.lastD) { p.lastD = x.h.days; p.last = x.h.upd.slice(0, 5); }
  });
  const people = Object.keys(byOwner).map((k) => byOwner[k]).sort((a, b) => (b.un - a.un) || (b.stale - a.stale) || (b.n - a.n)).map((p) => ({
    name: p.name, ini: INI[p.name] || '?', n: String(p.n), miss: String(p.miss), stale: String(p.stale), un: p.name === 'Chưa phân' ? '—' : (p.un ? String(p.un) : 'Xong'), files: String(p.files), last: p.last,
    staleCls: p.stale ? 'chip chip-err' : '', unCls: p.name === 'Chưa phân' ? '' : (p.un ? 'chip chip-warn' : 'chip chip-ok'),
    open: () => set({ rtab: 'ct', of: p.name, kf: 'all', nf: null })
  }));
  const kyWho = Object.keys(byOwner).map((k) => byOwner[k]).filter((p) => p.un > 0 && p.name !== 'Chưa phân').sort((a, b) => b.un - a.un).map((p) => ({ name: p.name, ini: INI[p.name] || '?', n: String(p.un), sent: !!rem[p.name], notSent: !rem[p.name], remind: () => set({ rem: Object.assign({}, rem, { [p.name]: true }) }) }));
  const ky = { total: kyTotal, done: kyCn + kyKm, cn: kyCn, km: kyKm, left: kyTotal - kyCn - kyKm, people: kyWho.length, pct: Math.round((kyCn + kyKm) * 100 / kyTotal) };
  const lt = KHUNG.map((k, i) => {
    const n = R.filter((x) => x.h.miss && x.h.miss.indexOf(i + 1) >= 0).length;
    return { name: k, n: String(n), pct: Math.round(n * 100 / 8), cls: LT + (nf === i + 1 ? ' bg-[#f2f5fc]' : ' bg-transparent hover:bg-[#f5f6f8]'), pick: () => set({ nf: i + 1, rtab: 'ct', kf: 'all', of: null }) };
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
    else if (!missNames.length) missParts = [{ t: 'Đủ 4 ngăn', cls: 'text-[#0f6b4e] bg-[#e3f4ec] rounded-sm py-0 px-1' }];
    else {
      const shown = missNames.slice(0, 2);
      missParts = [];
      shown.forEach((m, j) => { hlParts(m, term).forEach((p) => missParts.push(p)); if (j < shown.length - 1) missParts.push({ t: ', ', cls: '' }); });
      if (missNames.length > 2) missParts.push({ t: ' +' + (missNames.length - 2), cls: 'muted' });
    }
    const nameHit = term && h.name.toLowerCase().indexOf(term.toLowerCase()) >= 0;
    const missHit = term && missNames.join(' ').toLowerCase().indexOf(term.toLowerCase()) >= 0;
    const st = x.stale ? ['Chưa cập nhật', 'chip chip-err'] : h.miss === null ? ['Chưa dựng khung', 'chip chip-plain'] : x.missN ? ['Đang thiếu', 'chip chip-warn'] : ['Đủ ngăn', 'chip chip-ok'];
    const mineUn = h.owner === 'Nguyễn Văn An' && x.rv === 'chua' && role === 'ld';
    const rvChip = x.rv === 'cn' ? ['Đã cập nhật', 'chip chip-ok'] : x.rv === 'km' ? ['Không có bản mới', 'chip chip-ok'] : x.rv === 'chua' ? ['Chưa xác nhận', 'chip chip-warn'] : ['—', ''];
    return {
      i: String(i + 1), nameParts: hlParts(h.name, term), hasMatchNote: !!(missHit && !nameHit), owner: h.owner || 'Chưa phân', hasCreator: !h.owner, creator: h.owner ? '' : 'người tạo: ' + h.creator,
      missParts, missSub: h.miss === null ? 'không có ngăn con' : (h.miss.length + '/4 ngăn trống' + (h.id === 'd07' ? ' · đếm cả nhánh' : '')), files: String(h.files), upd: h.upd, updRel: relDays(h.days),
      st: st[0], stChip: st[1], rvBtn: kyOpen && mineUn, rvChipOn: !(kyOpen && mineUn), rv: kyOpen ? rvChip[0] : '—', rvChip: kyOpen ? rvChip[1] : '', rvBy: kyOpen ? (x.rv === 'cn' ? (h.rvBy || '') : x.rv === 'km' ? 'Nguyễn Văn An · 04/12' : '') : '',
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
  const ktRows = kt.rows.map(([lv, t]) => ({ t, ml: lv * 28, lvl: lv === 0 ? 'cấp 2 · loại hồ sơ' : 'cấp 3' }));
  const h44 = N.h44;
  const cvNgan = h44.kids.map((k) => {
    const n = N[k];
    return { name: n.name, chip: n.missing ? 'chip chip-err' : 'chip chip-ok', st: n.missing ? 'Đang thiếu' : n.files.length + ' tệp', empty: !n.files.length, files: n.files.map((f) => ({ name: f.name, size: f.size, owner: f.owner, upd: f.upd.slice(0, 5), icCls: EXT_CLS[f.ext] || ICT.w })) };
  });
  const shares = [
    { who: 'Trần Quốc Bảo', sub: 'Giám đốc · một người', lvl: 'Xem và tải về', st: 'đến 31/12/2026', chip: 'chip chip-ok', isLink: false, canRevoke: true, revoke: () => {} },
    { who: 'Phòng Kế hoạch', sub: 'cả phòng', lvl: 'Xem', st: 'Đã hết hạn 30/11', chip: 'chip chip-plain', isLink: false, canRevoke: false, revoke: () => {} },
    { who: 'Đường dẫn chia sẻ', sub: 'mã 7QK2-M9TD · tạo 03/12', lvl: 'Xem', st: linkRevoked ? 'Đã thu hồi' : 'đến 10/12/2026', chip: linkRevoked ? 'chip chip-err' : 'chip chip-info', isLink: !linkRevoked, canRevoke: !linkRevoked, revoke: () => set({ recv: 'rev' }) }
  ];
  return {
    nav: gvNav('gvdocs', asPt ? 'cv' : 'ld'), who: asPt ? WHO6.cvLong : WHO6.ld,
    scr,
    screens: SCREENS.map((x) => ({ label: x.label, on: x.id === screen, cls: x.id === screen ? 'on' : '', pick: () => set({ screen: x.id, menu: null, cf: false }) })),
    goReport: () => set({ screen: 'bc', menu: null, cf: false }),
    goUpload: () => set({ screen: 'kho', drop: true, menu: null, cf: false }),
    isKho: screen === 'kho', isCt: screen === 'ct', isCs: screen === 'cs', isBc: screen === 'bc', isCv: screen === 'cv', isKt: screen === 'kt',
    tree, crumbs, cur: { name: cur.name },
    quick: QUICK.map(([id, label]) => ({ label, on: q === id, cls: Q + (q === id ? Q_ON : Q_OFF), pick: () => set({ q: q === id ? null : id, menu: null }) })),
    ftypes: FTYPES.map(([id, label]) => ({ label, on: ft === id, cls: Q + (ft === id ? Q_ON : Q_OFF), pick: () => set({ ft: ft === id ? null : id, menu: null }) })),
    filtering,
    applied: [q ? { label: 'Cập nhật: ' + QUICK.find((x) => x[0] === q)[1], aria: 'Bỏ lọc ngày', remove: () => set({ q: null }) } : null, ft ? { label: 'Loại tệp: ' + FTYPES.find((x) => x[0] === ft)[1], aria: 'Bỏ lọc loại tệp', remove: () => set({ ft: null }) } : null].filter(Boolean),
    clearFilters: () => set({ q: null, ft: null }),
    rowCount: String(rows.length),
    rvPending: !vbOk, rvDone: !!vbOk, goRoot: () => set({ cur: 'r1', menu: null }),
    listCls: 'rounded-[14px] overflow-hidden relative' + (s.drop ? ' border-2 border-dashed border-primary bg-[#f7f9fd]' : ' border border-line bg-white'),
    col5: filtering ? 'Nằm trong' : 'Phụ trách',
    rows, noRows: rows.length === 0,
    emptyText: filtering ? 'Không tìm thấy mục nào khớp bộ lọc hiện tại.' : 'Thư mục trống. Kéo tệp từ máy thả vào đây, hoặc bấm “Tải file lên”.',
    footText: filtering ? rows.length + ' kết quả trong cả nhánh' : (shownN < totalN ? 'Đang hiện ' + shownN + ' / ' + totalN + ' mục · trang 1' : totalN + ' mục'),
    dropping: !!s.drop, notDropping: !s.drop, toggleDrop: () => set({ drop: !s.drop, menu: null, cf: false }),
    uploads: UPLOADS.map((u) => ({ n: u.n, pct: u.pct, st: u.st, chip: u.chip, pbCls: u.pb })),
    menuOpen: !!menuRow, menuName: menuRow ? menuRow.name : '',
    menuItems: MENU_ALL.filter((m) => m[2] === 'all' || (menuRow && m[2] === menuRow.kind)).map((m) => ({ t: m[0], v: m[1], cls: 'flex flex-col py-1.25 px-2 rounded-lg text-[13px] hover:bg-[#f5f6f8]' + (m[0] === 'Xóa' ? ' text-[#a12a2a]' : ' text-strong') })),
    closeMenu: () => set({ menu: null }),
    cfOpen: !!s.cf && screen === 'kho',
    cfOpts: [['cn', 'Đã cập nhật'], ['km', 'Không có bản mới']].map(([id, label]) => ({ label, on: (s.cfRes || 'cn') === id, cls: (s.cfRes || 'cn') === id ? 'on' : '', pick: () => set({ cfRes: id }) })),
    closeCf: () => set({ cf: false }), sendCf: () => set({ cf: false, vbOk: s.cfRes || 'cn' }),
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
    kyBtn: kyOpen ? 'Đóng kỳ rà soát' : 'Mở kỳ rà soát', toggleKy: () => set({ kyOpen: !kyOpen, kf: 'all' }),
    kpis, rIsTq: rtab === 'tq', rIsCt: rtab === 'ct', kyOpen, kyClosed: !kyOpen, ky, kyWho, lt, people,
    srch, setSrch: (e) => set({ srch: (e && e.target && typeof e.target.value === 'string') ? e.target.value : '' }), rChips, rCount: String(dRows.length), dRows, rNone: dRows.length === 0,
    openH44: () => set({ screen: 'kho', cur: 'h44' }),
    cvNgan, cvAtt: CV_ATT,
    kts: KT.map((k) => ({ name: k.name, owner: k.owner, desc: k.desc, count: String(k.rows.length), appliedN: String(k.applied.length), isOff: k.off, cls: KC + (k.id === kt.id ? KC_ON : KC_OFF) + (k.off ? ' opacity-62' : ''), pick: () => set({ kt: k.id, ap: false }) })),
    kt: { name: kt.name, owner: kt.owner, desc: kt.desc, rows: ktRows, kept: String(kt.rows.length - 2), created: kt.created, applied: kt.applied.map((t) => ({ t })) },
    apOpen: !!s.ap, toggleAp: () => set({ ap: !s.ap })
  };
}

export default function GvDocuments() {
  const { nav, who, scr, goReport, goUpload, screens, isKho, tree, crumbs, toggleDrop, quick, ftypes, filtering, applied, clearFilters, cur, rowCount, rvPending, goRoot, rvDone, listCls, col5, rows, noRows, emptyText, footText, notDropping, dropping, uploads, menuOpen, menuName, closeMenu, menuItems, cfOpen, closeCf, cfOpts, sendCf, isCt, ctFields, ctNgan, ctMgr, ctOpts, ctOptNote, ctHist, isCs, shTargets, shNote, shLevels, shares, recvStates, recvOk, recvBad, recvMsg, isBc, rTabs, roles, ths, toggleKy, kyBtn, kpis, rIsTq, kyOpen, ky, kyWho, kyClosed, lt, people, rIsCt, srch, setSrch, rChips, rCount, dRows, rNone, isCv, openH44, cvNgan, cvAtt, isKt, kts, kt, toggleAp, apOpen } = useGvDocuments();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="chip">
      <main className="content">
        <div className="page max-w-none gap-3.5">
          <header className="page-head">
            <div className="flex-1 min-w-0"><p className="eyebrow">Giao việc › Kho tài liệu</p><h1>{scr.title}</h1><p className="sub">{scr.sub}</p></div>
            <div className="flex gap-2 flex-none">
              <button className="btn" type="button" onClick={goReport}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
                </svg>
                Báo cáo theo dõi hồ sơ
              </button>
              {" "}
              <button className="btn primary" type="button" onClick={goUpload}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 16V4M7 9l5-5 5 5M4 17v3h16v-3" />
                </svg>
                Tải file lên
              </button>
            </div>
          </header>
          <div className="tabs" role="tablist" aria-label="Kho tài liệu">
            {(screens || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
            ))}
          </div>
          {isKho ? (
            <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-3.5 items-start">
              <aside className="flex flex-col gap-2.5 border border-line rounded-[14px] bg-white p-3" aria-label="Cây thư mục">
                <div className="row-between"><span className="text-[13.5px] text-strong font-semibold">Thư mục</span><small className="muted">2 kho</small></div>
                <div className="flex flex-col gap-px" role="tree" aria-label="Kho tài liệu">
                  {(tree || []).map((n, i_n) => (
                    <button key={i_n} className={n.cls} type="button" role="treeitem" aria-selected={n.on} onClick={n.pick} style={{ paddingLeft: `${n.pad}px` }}>
                      <span className="w-3 text-[#9aa1ad] flex-none text-[11px]">{n.car}</span>
                      <svg className={`flex-none ${n.icCls}`} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={n.d} />
                      </svg>
                      <span className="overflow-hidden text-ellipsis whitespace-nowrap min-w-0">{n.name}</span>
                      <small className={`ml-auto text-[11px] font-medium flex-none ${n.cntCls}`}>{n.count}</small>
                    </button>
                  ))}
                </div>
              </aside>
              <section className="flex flex-col gap-2.5 min-w-0 relative" aria-label="Nội dung thư mục">
                <div className="flex gap-2 items-center flex-wrap">
                  <nav className="flex items-center gap-0.5 flex-wrap text-[13px] min-w-0" aria-label="Đường dẫn thư mục">
                    {(crumbs || []).map((c, i_c) => (
                      <Fragment key={i_c}>
                        <span className={c.sepCls}>›</span>
                        <button className={c.cls} type="button" onClick={c.pick}>{c.name}</button>
                      </Fragment>
                    ))}
                  </nav>
                  <span className="grow" />
                  {" "}
                  <label className="search flex-[0_1_250px]">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                    </svg>
                    <input className="input sm w-full" placeholder="Tìm trong thư mục này và thư mục con" aria-label="Tìm tài liệu" />
                  </label>
                  {" "}
                  <button className="btn sm" type="button">Thêm thư mục</button>
                  {" "}
                  <button className="btn sm" type="button" onClick={toggleDrop}>Tải file lên</button>
                </div>
                <div className="flex gap-1.5 items-center flex-wrap">
                  <span className="small muted">Cập nhật:</span>
                  {(quick || []).map((q, i_q) => (
                    <button key={i_q} className={q.cls} type="button" aria-pressed={q.on} onClick={q.pick}>{q.label}</button>
                  ))}
                  <span className="grow" />
                  <span className="small muted">Loại tệp:</span>
                  {(ftypes || []).map((q, i_q) => (
                    <button key={i_q} className={q.cls} type="button" aria-pressed={q.on} onClick={q.pick}>{q.label}</button>
                  ))}
                </div>
                {filtering ? (
                  <div className="flex gap-1.5 items-center flex-wrap py-1.75 px-2.5 rounded-[10px] bg-[#f2f5fc] text-[12.5px]">
                    <span className="muted">Đang lọc:</span>
                    {(applied || []).map((a, i_a) => (
                      <button key={i_a} className="inline-flex gap-1.5 items-center border border-[#c9d6f0] bg-white text-primary rounded-full py-px px-2.25 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] cursor-pointer" type="button" onClick={a.remove} aria-label={a.aria}>
                        {a.label}{" "}
                        <span aria-hidden="true">✕</span>
                      </button>
                    ))}
                    <button className="link min-h-5.5 text-[12.5px]" type="button" onClick={clearFilters}>Xóa hết</button>
                    <span className="grow" />
                    <span className="muted">Tìm trong toàn bộ “{cur.name}” và các thư mục con · {rowCount} kết quả</span>
                  </div>
                ) : null}
                <p className="m-0 text-[12.5px] text-[#4b5563] py-1.75 px-2.5 border border-[#f3e2bf] bg-[#fffaf0] rounded-[10px] flex gap-1.5 items-center flex-wrap">
                  <b className="text-strong">Rà soát hồ sơ 2026</b>
                  <span>· hạn xác nhận 15/12/2026 ·</span>
                  {rvPending ? (
                    <>
                      <span className="text-[#8a5300] font-semibold">bạn còn 1 hồ sơ chưa xác nhận (Văn bản đến – đi 2026)</span>
                      <button className="link min-h-5 text-[12.5px]" type="button" onClick={goRoot}>Mở để xác nhận</button>
                    </>
                  ) : null}
                  {rvDone ? (
                    <span className="text-[#0f6b4e] font-semibold">bạn đã xác nhận đủ hồ sơ của mình</span>
                  ) : null}
                </p>
                <div className={listCls}>
                  <div className={`${ROW} bg-[#fbfbfc] text-muted text-[12px] font-semibold min-h-9`}>
                    <span className={CELL}><input className="cb" type="checkbox" aria-label="Chọn tất cả mục đang hiện" /></span>
                    <span className={CELL}>Tên thư mục / tệp</span>
                    <span className={CELL}>Kích thước</span>
                    <span className={CELL}>Cập nhật</span>
                    <span className={CELL}>{col5}</span>
                    <span className={CELL}>Rà soát</span>
                    <span className={CELL} />
                  </div>
                  {(rows || []).map((r, i_r) => (
                    <div key={i_r} className={r.cls}>
                      <span className={CELL}><input className="cb" type="checkbox" aria-label={r.aria} /></span>
                      {" "}
                      <span className="flex items-center gap-2 px-2 min-w-0">
                        <span className={`${IC} w-7 h-7 rounded-lg ${r.icCls}`}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={r.d} />
                          </svg>
                        </span>
                        <button className={r.nmbCls} type="button" onClick={r.open} title={r.name}>{r.name}</button>
                        {r.hasTag ? (
                          <span className={`${r.tagCls} text-[10.5px]`}>{r.tag}</span>
                        ) : null}
                      </span>
                      {" "}
                      <span className={`${CELL} text-[#4b5563] tabular-nums`}>{r.size}</span>
                      {" "}
                      <span className={`${CELL} text-[#4b5563] tabular-nums`}>{r.upd}</span>
                      {" "}
                      <span className={`${CELL} flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis text-[12.5px]`}>
                        {r.hasAv ? (
                          <span className="w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{r.ini}</span>
                        ) : null}
                        <span className="overflow-hidden text-ellipsis">{r.c5}</span>
                        {r.inh ? (
                          <span className="text-[#9aa1ad] text-[11px]">thừa kế</span>
                        ) : null}
                      </span>
                      {" "}
                      <span className={CELL}>
                        {r.hasRv ? (
                          <button className={r.rvCls} type="button" onClick={r.rvPick}>{r.rv}</button>
                        ) : null}
                      </span>
                      {" "}
                      <span className={CELL}>
                        <button className="icon-btn w-7 h-7" type="button" aria-label="Thao tác" onClick={r.menu}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <circle cx="12" cy="5" r="1.6" />
                            <circle cx="12" cy="12" r="1.6" />
                            <circle cx="12" cy="19" r="1.6" />
                          </svg>
                        </button>
                      </span>
                    </div>
                  ))}
                  {noRows ? (
                    <div className="p-6.5 text-center text-[13px] text-muted border-t border-t-line">{emptyText}</div>
                  ) : null}
                  <div className="flex justify-between items-center gap-2.5 py-2 px-3 border-t border-t-line text-[12px] text-muted bg-[#fbfbfc]"><span>{footText}</span><span>Thả tệp vào một thư mục để tải vào thư mục đó</span></div>
                </div>
                {notDropping ? (
                  <div className="flex gap-3 items-center border-[1.5px] border-dashed border-[#c9d0dc] rounded-xl py-3 px-3.5 bg-[#fbfbfc] text-[12.5px] text-[#4b5563]">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 16V4M7 9l5-5 5 5M4 17v3h16v-3" />
                    </svg>
                    <span className="flex-1"><b className="text-strong">Kéo tệp thả vào đây để tải lên “{cur.name}”</b> · tối đa 50 MB mỗi tệp</span>
                    <button className="btn sm" type="button" onClick={toggleDrop}>Chọn tệp</button>
                  </div>
                ) : null}
                {dropping ? (
                  <>
                    <div className="flex gap-3 items-center justify-center border-[1.5px] border-dashed border-primary rounded-xl p-4 bg-[#f2f5fc] text-[14px] font-semibold text-primary">Thả tệp vào “{cur.name}”</div>
                    <div className="border border-line-strong rounded-xl bg-white py-2.5 px-3 flex flex-col gap-1.75">
                      <div className="row-between">
                        <b className="text-[13px] text-strong">Đang tải lên · 3 tệp</b>
                        <button className="btn sm" type="button" onClick={toggleDrop}>Đóng</button>
                      </div>
                      {(uploads || []).map((u, i_u) => (
                        <div key={i_u} className="grid grid-cols-[minmax(0,1fr)_170px_130px] gap-2.5 items-center text-[12.5px]">
                          <span className="overflow-hidden text-ellipsis whitespace-nowrap">{u.n}</span>
                          <span className={`h-1.5 ${BAR}`}><i className={`${BAR_I} ${u.pbCls}`} style={{ width: `${u.pct}%` }} /></span>
                          <span className={`${u.chip} justify-self-start`}>{u.st}</span>
                        </div>
                      ))}
                      <small className="muted">Tệp quá 50 MB không tải lên được.</small>
                    </div>
                  </>
                ) : null}
                {menuOpen ? (
                  <div className="absolute right-2.5 top-47.5 w-87.5 z-[4] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-2 flex flex-col gap-px" role="menu" aria-label="Thao tác">
                    <div className="row-between pt-0.5 pb-1.5 px-1.5">
                      <b className="text-[13px] text-strong overflow-hidden text-ellipsis whitespace-nowrap">{menuName}</b>
                      <button className="icon-btn w-6.5 h-6.5" type="button" aria-label="Đóng" onClick={closeMenu}>✕</button>
                    </div>
                    {(menuItems || []).map((m, i_m) => (
                      <div key={i_m} className={m.cls} role="menuitem"><span>{m.t}</span><small className="text-muted text-[11.5px]">{m.v}</small></div>
                    ))}
                  </div>
                ) : null}
                {cfOpen ? (
                  <div className="absolute right-2.5 top-24 w-85 z-[5] border border-line-strong rounded-xl bg-white [box-shadow:0_12px_32px_rgb(16_24_40_/_.14)] p-3.5 flex flex-col gap-2.5" role="dialog" aria-label="Xác nhận rà soát">
                    <div className="row-between">
                      <b className="text-strong">Xác nhận rà soát · Văn bản đến – đi 2026</b>
                      <button className="icon-btn w-6.5 h-6.5" type="button" aria-label="Đóng" onClick={closeCf}>✕</button>
                    </div>
                    <p className="small m-0">Chọn “Không có bản mới” nếu hồ sơ không thay đổi trong kỳ.</p>
                    <div className="segmented grid-cols-[1fr_1fr]" role="radiogroup" aria-label="Kết quả rà soát">
                      {(cfOpts || []).map((o, i_o) => (
                        <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                      ))}
                    </div>
                    <input className="input" defaultValue="Đã nhập đủ văn bản đến hết tháng 11" aria-label="Nhận xét" readOnly />
                    <div className="flex justify-end"><button className="btn sm primary" type="button" onClick={sendCf}>Gửi xác nhận</button></div>
                  </div>
                ) : null}
              </section>
            </div>
          ) : null}
          {isCt ? (
            <div className="grid grid-cols-[minmax(0,1fr)_380px] gap-3.5 items-start">
              <div className="flex flex-col gap-3.5 min-w-0">
                <section className="card flex flex-col gap-2.5">
                  <div className="row-between">
                    <div><p className="eyebrow">Kho dùng chung · Phòng Tổng hợp ›</p><h3 className="m-0">DA-07 · Số hóa hồ sơ lưu trữ 2026</h3></div>
                    <span className="chip chip-warn">Đang thiếu 1 ngăn</span>
                  </div>
                  <dl className="kv grid-cols-2">
                    {(ctFields || []).map((f, i_f) => (
                      <div key={i_f}><dt>{f.k}</dt><dd>{f.v}</dd></div>
                    ))}
                  </dl>
                </section>
                <section className="card p-0 overflow-hidden">
                  <div className="row-between pt-3.5 pb-2 px-4"><h3 className="m-0">Các ngăn</h3><small className="muted">Đếm cả tệp trong thư mục con</small></div>
                  <div className={`${NGL} bg-[#fbfbfc] text-muted text-[12px] font-semibold`}><span>Ngăn (cấp 2)</span><span>Tệp</span><span>Tình trạng</span></div>
                  {(ctNgan || []).map((g, i_g) => (
                    <div key={i_g} className={`${NGL} text-[13px]`}>
                      <span className="flex gap-2 items-center">
                        <span className={`${IC} w-7 h-7 rounded-lg ${ICT.fd}`}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                          </svg>
                        </span>
                        <span>{g.name}</span>
                      </span>
                      <span className="text-[#4b5563] tabular-nums">{g.files}</span>
                      <span>
                        <span className={g.chip}>{g.st}</span>
                        {g.hasNote ? (
                          <small className="block text-muted mt-0.5">{g.note}</small>
                        ) : null}
                      </span>
                    </div>
                  ))}
                </section>
                <section className="card flex flex-col gap-2.5">
                  <div className="row-between"><h3 className="m-0">Người phụ trách</h3><button className="btn sm" type="button">Phân người quản lý…</button></div>
                  <p className="small muted m-0">
                    Người phụ trách được tải lên, sửa, xóa trong thư mục này và mọi thư mục con. Người khác trong phòng chỉ xem và tải về.
                  </p>
                  {(ctMgr || []).map((m, i_m) => (
                    <div key={i_m} className="row-between py-2 px-2.5 border border-line rounded-[10px]">
                      <span className="text-[13px] flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
                        <span className="w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{m.ini}</span>
                        <b className="font-semibold text-strong">{m.name}</b>
                        <small className="muted">{m.src}</small>
                      </span>
                      {m.canRemove ? (
                        <button className="btn sm" type="button">Gỡ</button>
                      ) : null}
                      {m.isInh ? (
                        <small className="muted">gỡ ở thư mục giao</small>
                      ) : null}
                    </div>
                  ))}
                </section>
              </div>
              <div className="flex flex-col gap-3.5">
                <section className="card flex flex-col gap-2.5">
                  <div className="row-between"><h3 className="m-0">Kỳ rà soát</h3><span className="chip chip-ok">Đã cập nhật</span></div>
                  <p className="small m-0"><b>Rà soát hồ sơ 2026</b> · mở 01/12 · hạn xác nhận 15/12/2026. Phạm Thu Hà xác nhận lúc 03/12 10:24.</p>
                  <div className="segmented grid-cols-[1fr_1fr]" role="radiogroup" aria-label="Kết quả rà soát">
                    {(ctOpts || []).map((o, i_o) => (
                      <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                  <small className="muted">{ctOptNote}</small>
                </section>
                <section className="card flex flex-col gap-1.5">
                  <h3 className="m-0">Lịch sử</h3>
                  <ul className="list-none m-0 p-0 flex flex-col">
                    {(ctHist || []).map((h, i_h) => (
                      <li key={i_h} className="grid grid-cols-[92px_minmax(0,1fr)] gap-2.5 py-2 px-0 border-t border-t-line text-[12.5px] leading-[1.45] first:border-t-0"><small className="text-muted">{h.at}</small><span><b className="font-semibold text-strong">{h.who}</b> {h.t}</span></li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          ) : null}
          {isCs ? (
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3.5 items-start">
              <section className="card flex flex-col gap-3">
                <div>
                  <p className="eyebrow">Người chia sẻ: Lê Minh Tâm · chủ sở hữu tệp</p>
                  <h3 className="m-0">Chia sẻ “Kế hoạch tổ chức hội nghị NLĐ 2026.docx”</h3>
                </div>
                <p className="small muted m-0">Người được chia sẻ thấy cả những mục nằm bên trong thư mục. Chỉ chủ sở hữu mới chia sẻ tiếp được.</p>
                <div className="segmented" role="radiogroup" aria-label="Chia sẻ với ai">
                  {(shTargets || []).map((o, i_o) => (
                    <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                  ))}
                </div>
                <div className="callout info"><span>{shNote}</span></div>
                <div className="af m-0">
                  <span className="af-label">Mức quyền</span>
                  <div className="segmented" role="radiogroup" aria-label="Mức quyền">
                    {(shLevels || []).map((o, i_o) => (
                      <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-[200px_auto] gap-2 items-end justify-start">
                  <div className="af m-0">
                    <span className="af-label">Hạn dùng</span>
                    <input className="input" defaultValue="10/12/2026" aria-label="Hạn dùng" readOnly />
                  </div>
                  <button className="btn primary" type="button">Chia sẻ</button>
                </div>
                <div>
                  <b className="text-[13.5px] text-strong">Đang chia sẻ</b>
                  {(shares || []).map((x, i_x) => (
                    <div key={i_x} className="grid grid-cols-[minmax(0,1fr)_134px_auto] gap-2 items-center py-2.25 px-0 border-t border-t-line text-[13px]">
                      <span><b className="font-semibold text-strong">{x.who}</b><small className="block text-muted">{x.sub} · {x.lvl}</small></span>
                      <span><span className={x.chip}>{x.st}</span></span>
                      <span className="flex gap-1.5 justify-end">
                        {x.isLink ? (
                          <button className="btn sm" type="button">Chép link</button>
                        ) : null}
                        {x.canRevoke ? (
                          <button className="btn sm" type="button" onClick={x.revoke}>Thu hồi</button>
                        ) : null}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="small muted m-0 border-t border-t-line pt-2.5">Chia sẻ tự hết hiệu lực khi đến hạn. Người chia sẻ được nhắc trước 1 ngày.</p>
              </section>
              <section className="border border-line-strong rounded-[14px] bg-bg p-3.5 flex flex-col gap-2.5" aria-label="Xem trước như người nhận">
                <div className="row-between">
                  <b className="text-[13.5px] text-strong">Xem trước như người nhận</b>
                  <div className="segmented w-75" role="radiogroup" aria-label="Trạng thái đường dẫn">
                    {(recvStates || []).map((o, i_o) => (
                      <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-1.5 items-center text-[12px] text-muted bg-white border border-line-strong rounded-lg py-1.25 px-2.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" />
                  </svg>
                  <span className="bg-transparent p-0 font-mono text-[11.5px] text-[#4b5563] rounded-md whitespace-nowrap">/p/giao-viec/chia-se/7QK2-M9TD</span>
                  <span className="grow" />
                  <span>chỉ mở sau khi đăng nhập MiraiKobo</span>
                </div>
                {recvOk ? (
                  <div className="card p-3.5 flex flex-col gap-2.5">
                    <div className="row-between">
                      <span className="flex items-center gap-2 min-w-0">
                        <span className={`${IC} w-7 h-7 rounded-lg ${ICT.w}`}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
                          </svg>
                        </span>
                        <b className="text-strong">Kế hoạch tổ chức hội nghị NLĐ 2026.docx</b>
                        <small className="muted">184 KB</small>
                      </span>
                      <span className="chip chip-info">Hạn dùng tới 10/12 · còn 6 ngày</span>
                    </div>
                    <p className="small m-0">Lê Minh Tâm đã chia sẻ tệp này với bạn. Bạn chỉ được xem, không tải về được.</p>
                    <div className="border border-line-strong rounded-[10px] bg-white py-5.5 px-6.5 flex flex-col gap-2.25 min-h-57.5">
                      <b className="text-strong text-[14px] text-center">KẾ HOẠCH TỔ CHỨC HỘI NGHỊ NGƯỜI LAO ĐỘNG NĂM 2026</b>
                      <span className="w-[92%] h-2 rounded-sm bg-line" />
                      <span className="w-[86%] h-2 rounded-sm bg-line" />
                      <span className="w-[95%] h-2 rounded-sm bg-line" />
                      <span className="w-[60%] h-2 rounded-sm bg-line" />
                      <span className="w-[90%] mt-2 h-2 rounded-sm bg-line" />
                      <span className="w-[78%] h-2 rounded-sm bg-line" />
                      <span className="w-[84%] h-2 rounded-sm bg-line" />
                    </div>
                  </div>
                ) : null}
                {recvBad ? (
                  <div className="card py-8.5 px-6 text-center flex flex-col gap-2.5 items-center">
                    <span className={`${IC} w-11 h-11 rounded-[14px] ${ICT.p}`}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" />
                      </svg>
                    </span>
                    <h3 className="m-0">Không mở được đường dẫn chia sẻ</h3>
                    <p className="small muted m-0 max-w-95">{recvMsg}</p>
                    <button className="btn primary" type="button">Về kho tài liệu</button>
                  </div>
                ) : null}
              </section>
            </div>
          ) : null}
          {isBc ? (
            <>
              <div className="flex gap-2 items-center flex-wrap">
                <div className="tabs shadow-none" role="tablist" aria-label="Tầng báo cáo">
                  {(rTabs || []).map((t, i_t) => (
                    <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                  ))}
                </div>
                <span className="grow" />
                {" "}
                <span className="small muted">Xem trước với vai trò:</span>
                <div className="segmented w-75 grid-cols-[1fr_1fr]" role="radiogroup" aria-label="Xem trước với vai trò">
                  {(roles || []).map((o, i_o) => (
                    <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 items-center flex-wrap">
                <span className="small muted">Kho:</span>
                <span className="chip chip-plain">Kho dùng chung · Phòng Tổng hợp</span>
                {" "}
                <span className="small muted ml-2">Coi là chưa cập nhật sau:</span>
                <div className="segmented w-67.5" role="radiogroup" aria-label="Ngưỡng chưa cập nhật">
                  {(ths || []).map((o, i_o) => (
                    <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                  ))}
                </div>
                <span className="grow" />
                {" "}
                <button className="btn sm" type="button">Xuất Excel</button>
                {" "}
                <button className="btn sm" type="button" onClick={toggleKy}>{kyBtn}</button>
              </div>
              <div className="grid grid-cols-7 gap-2.5">
                {(kpis || []).map((k, i_k) => (
                  <button key={i_k} className={k.cls} type="button" aria-pressed={k.on} onClick={k.pick}><b className={k.bCls}>{k.n}</b><small className="text-[12px] text-muted leading-[1.3]">{k.label}</small></button>
                ))}
              </div>
              {rIsTq ? (
                <>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3.5 items-start">
                    <section className="card flex flex-col gap-2.5">
                      {kyOpen ? (
                        <>
                          <div className="row-between">
                            <div><h3 className="m-0">Rà soát hồ sơ 2026</h3><small className="muted">Đang mở từ 01/12 · hạn xác nhận 15/12/2026</small></div>
                            <b className="text-[18px] text-strong">{ky.done} / {ky.total} <small className="muted text-[12px] font-medium">đã xác nhận</small></b>
                          </div>
                          <div className={`h-2 ${BAR}`}><i className={`${BAR_I} bg-[#0f6b4e]`} style={{ width: `${ky.pct}%` }} /></div>
                          <small className="muted">Đã cập nhật {ky.cn} · Không có bản mới {ky.km} · còn {ky.left} hồ sơ thuộc {ky.people} người</small>
                          {" "}
                          <b className="text-[13px] text-strong mt-1">Còn những ai</b>
                          {(kyWho || []).map((w, i_w) => (
                            <div key={i_w} className="row-between py-1.5 px-2 border border-line rounded-[10px]">
                              <span className="text-[13px] flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
                                <span className="w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{w.ini}</span>
                                {w.name}
                                <small className="muted">{w.n} hồ sơ chưa xác nhận</small>
                              </span>
                              {w.notSent ? (
                                <button className="btn sm" type="button" onClick={w.remind}>Nhắc</button>
                              ) : null}
                              {w.sent ? (
                                <span className="chip chip-ok">Đã gửi nhắc</span>
                              ) : null}
                            </div>
                          ))}
                          <small className="muted">Tự động nhắc người chưa xác nhận lúc 08:00, 3 ngày trước hạn.</small>
                          {" "}
                        </>
                      ) : null}
                      {kyClosed ? (
                        <>
                          <h3 className="m-0">Kỳ rà soát đã đóng</h3>
                          <p className="small m-0">Đóng lúc 04/12/2026 · đã chốt số liệu: {ky.done}/{ky.total} hồ sơ đã xác nhận · đã lưu ảnh chụp kỳ.</p>
                          <div className="callout info"><span>Phòng chưa mở kỳ rà soát mới. Khi mở kỳ, mọi người phụ trách sẽ nhận thông báo.</span></div>
                        </>
                      ) : null}
                    </section>
                    <section className="card flex flex-col gap-2">
                      <div className="row-between">
                        <div><h3 className="m-0">Thiếu theo loại hồ sơ</h3><small className="muted">Theo khung “Hồ sơ công việc” · 8 hồ sơ</small></div>
                      </div>
                      {(lt || []).map((l, i_l) => (
                        <button key={i_l} className={l.cls} type="button" onClick={l.pick}>
                          <span>{l.name}</span>
                          <span className={`h-2 ${BAR}`}><i className={`${BAR_I} bg-[#a12a2a]`} style={{ width: `${l.pct}%` }} /></span>
                          <span className="text-right text-[#4b5563] tabular-nums">{l.n}/8 thiếu</span>
                        </button>
                      ))}
                      <div className="callout warn"><span>“4. Biên bản nghiệm thu, bàn giao” đang thiếu ở 7/8 hồ sơ.</span></div>
                    </section>
                  </div>
                  <section className="card p-0 overflow-hidden">
                    <div className="row-between pt-3.5 pb-2 px-4">
                      <div><h3 className="m-0">Theo người phụ trách</h3><small className="muted">Sắp theo số hồ sơ chưa xác nhận</small></div>
                    </div>
                    <div className={PR + TR_H}>
                      <span>Người phụ trách</span>
                      <span className={NUM}>Hồ sơ</span>
                      <span className={NUM}>Thiếu ngăn</span>
                      <span className={NUM}>Chưa cập nhật</span>
                      <span className={NUM}>Chưa xác nhận</span>
                      <span className={NUM}>Tệp</span>
                      <span className={NUM}>Gần nhất</span>
                      <span />
                    </div>
                    {(people || []).map((p, i_p) => (
                      <div key={i_p} className={PR + TR_D}>
                        <span className="text-[13px] flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis"><span className="w-5.5 h-5.5 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{p.ini}</span>{p.name}</span>
                        <span className={NUM}>{p.n}</span>
                        <span className={NUM}>{p.miss}</span>
                        <span className={NUM}><span className={p.staleCls}>{p.stale}</span></span>
                        <span className={NUM}><span className={p.unCls}>{p.un}</span></span>
                        <span className={NUM}>{p.files}</span>
                        <span className={NUM}>{p.last}</span>
                        <span className="text-right"><button className="link min-h-5.5 text-[12.5px]" type="button" onClick={p.open}>Xem hồ sơ</button></span>
                      </div>
                    ))}
                  </section>
                </>
              ) : null}
              {rIsCt ? (
                <>
                  <div className="flex gap-2 items-center flex-wrap">
                    <label className="search flex-[0_1_320px]">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                      </svg>
                      <input className="input sm w-full" value={srch} onChange={setSrch} placeholder="Tìm mã, tên hồ sơ, người phụ trách, tên ngăn đang thiếu" aria-label="Tìm hồ sơ" />
                    </label>
                    {" "}
                    {(rChips || []).map((a, i_a) => (
                      <button key={i_a} className="inline-flex gap-1.5 items-center border border-[#c9d6f0] bg-white text-primary rounded-full py-px px-2.25 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] cursor-pointer" type="button" onClick={a.remove} aria-label={a.aria}>
                        {a.label}{" "}
                        <span aria-hidden="true">✕</span>
                      </button>
                    ))}
                    {" "}
                    <span className="grow" />
                    {" "}
                    <span className="small muted">{rCount} / 10 hồ sơ</span>
                  </div>
                  <section className="card p-0 overflow-hidden">
                    <div className={DR + TR_H}>
                      <span>STT</span>
                      <span>Hồ sơ</span>
                      <span>Người phụ trách</span>
                      <span>Đang thiếu</span>
                      <span className={NUM}>Tệp</span>
                      <span>Cập nhật gần nhất</span>
                      <span>Tình trạng</span>
                      <span>Kỳ rà soát</span>
                    </div>
                    {(dRows || []).map((r, i_r) => (
                      <div key={i_r} className={DR + TR_D}>
                        <span className="muted">{r.i}</span>
                        {" "}
                        <span className="min-w-0">
                          <span className="block overflow-hidden text-ellipsis whitespace-nowrap text-strong font-medium">
                            {(r.nameParts || []).map((p, i_p) => (
                              <span key={i_p} className={p.cls}>{p.t}</span>
                            ))}
                          </span>
                          {r.hasMatchNote ? (
                            <small className="text-[#8a5300]">khớp ở tên ngăn đang thiếu</small>
                          ) : null}
                        </span>
                        {" "}
                        <span className="min-w-0">
                          <span className="block overflow-hidden text-ellipsis whitespace-nowrap">{r.owner}</span>
                          {r.hasCreator ? (
                            <small className="muted">{r.creator}</small>
                          ) : null}
                        </span>
                        {" "}
                        <span className="min-w-0">
                          <span className="block">
                            {(r.missParts || []).map((p, i_p) => (
                              <span key={i_p} className={p.cls}>{p.t}</span>
                            ))}
                          </span>
                          <small className="muted">{r.missSub}</small>
                        </span>
                        {" "}
                        <span className={NUM}>{r.files}</span>
                        {" "}
                        <span><span className="block">{r.updRel}</span><small className="muted">{r.upd}</small></span>
                        {" "}
                        <span><span className={r.stChip}>{r.st}</span></span>
                        {" "}
                        <span>
                          {r.rvBtn ? (
                            <button className={RVB + RVB_CHUA} type="button" onClick={r.rvPick}>Xác nhận…</button>
                          ) : null}
                          {r.rvChipOn ? (
                            <>
                              <span className={r.rvChip}>{r.rv}</span>
                              <small className="block text-muted">{r.rvBy}</small>
                            </>
                          ) : null}
                        </span>
                      </div>
                    ))}
                    {rNone ? (
                      <div className="p-6 text-center text-[13px] text-muted border-t border-t-line">Không có hồ sơ nào khớp bộ lọc.</div>
                    ) : null}
                  </section>
                </>
              ) : null}
            </>
          ) : null}
          {isCv ? (
            <>
              <div className="flex gap-2.5 items-center flex-wrap py-3 px-3.5 border border-line rounded-[14px] bg-white">
                <span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.75 whitespace-nowrap">GV-0144</span>
                <b className="text-strong text-[15px]">Chuẩn bị hội nghị người lao động</b>
                <span className="bg-[#e8edf8] text-primary inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap">Đang thực hiện</span>
                <span className="bg-[#e3f4ec] text-[#0f6b4e] inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap">Bình thường</span>
                <span className="small muted">Chủ trì: Lê Minh Tâm · Hạn 20/12/2026 · Tiến độ 30%</span>
                <span className="grow" />
                <a className="link text-[13px]" href="#/GvInterface">Mở trang Chi tiết công việc</a>
              </div>
              <div className="tabs" role="tablist" aria-label="Tab của Chi tiết công việc">
                <button type="button" role="tab" aria-selected="false">Thông tin</button>
                <button type="button" role="tab" aria-selected="false">Báo cáo tuần</button>
                <button className="on" type="button" role="tab" aria-selected="true">Tài liệu · 4</button>
                <button type="button" role="tab" aria-selected="false">Mức độ dùng AI</button>
                <button type="button" role="tab" aria-selected="false">Lịch sử</button>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-3.5 items-start">
                <section className="flex flex-col gap-2.5 min-w-0">
                  <div className="row-between">
                    <div>
                      <b className="text-strong">Hồ sơ của công việc</b>
                      <small className="muted block">Thư mục “GV-0144 · Chuẩn bị hội nghị người lao động” trong Kho dùng chung · khung “Hồ sơ công việc”</small>
                    </div>
                    <div className="flex gap-1.5">
                      <button className="btn sm" type="button" onClick={openH44}>Mở trong Kho tài liệu</button>
                      <button className="btn sm primary" type="button">Tải tệp lên</button>
                    </div>
                  </div>
                  {(cvNgan || []).map((g, i_g) => (
                    <div key={i_g} className="border border-line rounded-xl bg-white overflow-hidden">
                      <div className="flex gap-2 items-center py-2 px-3 bg-[#fbfbfc] border-b border-b-line text-[13px] font-semibold text-strong">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8a5300" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        </svg>
                        <span className="flex-1">{g.name}</span>
                        <span className={g.chip}>{g.st}</span>
                      </div>
                      {(g.files || []).map((f, i_f) => (
                        <div key={i_f} className={FL}>
                          <span className={`${IC} w-6 h-6 rounded-lg ${f.icCls}`}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
                            </svg>
                          </span>
                          <span className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{f.name}</span>
                          <small className="muted">{f.size} · {f.owner} · {f.upd}</small>
                        </div>
                      ))}
                      {g.empty ? (
                        <div className={`${FL} text-muted`}>Chưa có tệp. Thả tệp vào đây để tải vào đúng ngăn.</div>
                      ) : null}
                    </div>
                  ))}
                </section>
                <aside className="flex flex-col gap-3">
                  <section className="card flex flex-col gap-2 p-4">
                    <b className="text-strong">Tệp đính kèm từ biểu mẫu</b>
                    {" "}
                    <small className="muted">Tệp đính kèm trong báo cáo tuần và hồ sơ của công việc.</small>
                    {(cvAtt || []).map((a, i_a) => (
                      <div key={i_a} className="flex flex-col py-1.75 px-0 border-t border-t-line text-[13px]">
                        <span>{a.n}</span>
                        <small className="muted">{a.src}</small>
                      </div>
                    ))}
                  </section>
                </aside>
              </div>
            </>
          ) : null}
          {isKt ? (
            <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-3.5 items-start">
              <aside className="flex flex-col gap-2.5">
                <div className="row-between">
                  <b className="text-strong">Khung thư mục · 3</b>
                  <button className="btn sm primary" type="button">Tạo khung mới</button>
                </div>
                {(kts || []).map((k, i_k) => (
                  <button key={i_k} className={k.cls} type="button" onClick={k.pick}>
                    <span className="row-between">
                      <b className="text-strong text-[14px]">{k.name}</b>
                      {k.isOff ? (
                        <span className="chip chip-plain text-[11px]">Đang tắt</span>
                      ) : null}
                    </span>
                    <small className="muted">{k.owner} · {k.count} ngăn · đã áp cho {k.appliedN} phòng</small>
                    <small className="text-[#4b5563]">{k.desc}</small>
                  </button>
                ))}
              </aside>
              <section className="card flex flex-col gap-2.5">
                <div className="row-between">
                  <div><h3 className="m-0">{kt.name}</h3><small className="muted">{kt.owner} · {kt.desc}</small></div>
                  <div className="flex gap-1.5">
                    <button className="btn sm" type="button">Sửa</button>
                    <button className="btn sm primary" type="button" onClick={toggleAp}>Áp cho phòng…</button>
                  </div>
                </div>
                {(kt.rows || []).map((n, i_n) => (
                  <div key={i_n} className="grid grid-cols-[16px_18px_minmax(0,1fr)_auto] gap-2 items-center py-1.5 px-2 border border-line rounded-[10px] bg-white text-[13px]" style={{ marginLeft: `${n.ml}px` }}>
                    <span className="text-[#9aa1ad] cursor-grab" aria-hidden="true">⠿</span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#8a5300" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    </svg>
                    <span>{n.t} <small className="muted">{n.lvl}</small></span>
                    <span className="flex gap-1">
                      <button className="border border-line-strong bg-white rounded-[7px] min-w-6.5 h-6.5 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] text-[#4b5563] cursor-pointer py-0 px-1.75" type="button" aria-label="Lên một bậc">↑</button>
                      <button className="border border-line-strong bg-white rounded-[7px] min-w-6.5 h-6.5 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] text-[#4b5563] cursor-pointer py-0 px-1.75" type="button" aria-label="Xuống một bậc">↓</button>
                      <button className="border border-line-strong bg-white rounded-[7px] min-w-6.5 h-6.5 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] text-[#4b5563] cursor-pointer py-0 px-1.75" type="button" aria-label="Ra ngoài một cấp">←</button>
                      <button className="border border-line-strong bg-white rounded-[7px] min-w-6.5 h-6.5 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] text-[#4b5563] cursor-pointer py-0 px-1.75" type="button" aria-label="Vào trong một cấp">→</button>
                      <button className="border border-line-strong bg-white rounded-[7px] min-w-6.5 h-6.5 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] text-[#4b5563] cursor-pointer py-0 px-1.75" type="button">+ Ngăn con</button>
                      <button className="border border-line-strong bg-white rounded-[7px] min-w-6.5 h-6.5 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] text-[#4b5563] cursor-pointer py-0 px-1.75" type="button">Nhân bản</button>
                    </span>
                  </div>
                ))}
                <small className="muted">Nhân bản và xóa áp dụng cho cả ngăn con. Chỉ ngăn cấp 2 được tính khi theo dõi hồ sơ thiếu.</small>
                {apOpen ? (
                  <div className="border border-[#c9e7d8] bg-[#f3fbf7] rounded-xl py-3 px-3.5 flex flex-col gap-1.5">
                    <b className="text-[#0f6b4e]">Đã áp “{kt.name}” cho Phòng Kế hoạch</b>
                    {" "}
                    <span className="small">Tạo mới <b>2</b> ngăn · <b>{kt.kept}</b> ngăn đã có được giữ nguyên, tài liệu đã có không bị ảnh hưởng.</span>
                    {" "}
                    <span className="small muted">Tạo mới: {kt.created}</span>
                  </div>
                ) : null}
                {(kt.applied || []).map((a, i_a) => (
                  <small key={i_a} className="muted">Đã áp: {a.t}</small>
                ))}
              </section>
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
