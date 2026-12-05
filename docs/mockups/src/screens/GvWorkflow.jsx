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
const who6 = (w) => ({ av: w.ini, name: w.name, sub: w.sub });
const ROLE6 = { 'Lãnh đạo': 'ld', 'Chuyên viên': 'cv', 'Giám đốc': 'gd' };
const WHO = { 'Lãnh đạo': who6(WHO6.ld), 'Chuyên viên': who6(WHO6.cvTam), 'Giám đốc': who6(WHO6.gd) };
const ST = { 'Nháp': ['#eef0f3', '#4b5563', '#9aa1ad'], 'Chờ duyệt': ['#e8edf8', '#1746a2', '#1746a2'], 'Đang thực hiện': ['#e8edf8', '#1746a2', '#1746a2'], 'Chờ duyệt hoàn thành': ['#fdf1dc', '#8a5300', '#e8a33d'], 'Hoàn thành': ['#e3f4ec', '#0f6b4e', '#2f9e6e'], 'Đã hủy': ['#eef0f3', '#9aa1ad', '#c3c8d0'], 'Dòng mới': ['#f5f6f8', '#4b5563', '#9aa1ad'] };
// Tiêu đề phần, kèm vạch kẻ kéo dài.
const SEC = 'flex gap-2.5 items-center mt-1.5';
const SEC_B = 'text-[15px] text-strong';
const SEC_LN = 'flex-1 h-px bg-line-strong';
// Nút trên hộp công cụ của sơ đồ.
const TOOL = 'h-7 px-2.25 border-0 rounded-[7px] bg-transparent [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] text-[#4b5563] cursor-pointer inline-flex gap-1.25 items-center hover:bg-bg hover:text-strong';
// Ô trạng thái trên sơ đồ; trạng thái kết thúc có viền đôi.
const NODE = 'absolute h-15.5 whitespace-nowrap border-[1.5px] border-[#d7dce4] rounded-xl bg-white flex flex-col justify-center pr-3 pl-5.5 cursor-grab z-[2]';
// Nhãn mũi tên: viền đứt là biểu mẫu, hộp thoại; mờ đi khi vai trò đang xem không bấm được.
const LB = 'absolute -translate-1/2 h-5.5 px-2.25 border rounded-full [font-family:inherit] [font-style:inherit] leading-[inherit] text-[11.5px] font-medium cursor-pointer whitespace-nowrap inline-flex gap-1 items-center z-[4]';
// Danh sách khóa–giá trị: mỗi dòng hai cột, kẻ vạch giữa các dòng.
const KV = 'flex flex-col text-[12.5px] [&>div]:grid [&>div]:grid-cols-[92px_minmax(0,1fr)] [&>div]:gap-2 [&>div]:py-1.75 [&>div+div]:border-t [&>div+div]:border-t-[#f0f1f4] [&_dt]:text-muted [&_dd]:m-0 [&_dd]:text-strong [&_dd]:leading-[1.45]';
const TYPE = 'flex flex-col gap-px py-2 px-2.5 border-0 rounded-[10px] [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-left cursor-pointer';
// Thẻ một cấp trong tuyến duyệt: người nộp (sub), cấp duyệt, nút thêm cấp (add).
const LVC = 'flex-none border border-line-strong rounded-xl py-2.5 px-3 flex flex-col gap-1 text-[12px]';
const LVC_K = 'text-[11px] font-semibold tracking-[.04em] uppercase text-muted';
const LVC_B = 'text-[13px] text-strong';
// Thẻ hàng chờ duyệt; zero là hàng chờ không có hồ sơ.
const Q = 'border rounded-[14px] py-3 px-3.5 flex flex-col gap-0.5 [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-left';
const Q_SMALL = 'text-[12.5px] text-[#4b5563] font-medium';
const NODES = [
  { name: 'Nháp', x: 10, y: 40, sub: '0 việc · chờ gửi lại', w: 160 },
  { name: 'Chờ duyệt', x: 296, y: 40, sub: '1 việc · đề xuất', w: 160 },
  { name: 'Đang thực hiện', x: 296, y: 200, sub: '11 việc', w: 160 },
  { name: 'Chờ duyệt hoàn thành', x: 584, y: 200, sub: '1 việc', w: 178 },
  { name: 'Hoàn thành', x: 593, y: 370, sub: '31 việc · kết thúc', end: true, w: 160 },
  { name: 'Đã hủy', x: 296, y: 370, sub: '2 việc · kết thúc', end: true, w: 160 }
];
const EDGES = [
  { id: 'giao', label: 'Giao việc', kind: 'form', x: 223, y: 231, from: 'Dòng mới', to: 'Đang thực hiện', title: 'Lãnh đạo giao việc',
    who: 'Lãnh đạo phòng', via: 'Biểu mẫu "Giao việc", lưu thành dòng bảng Công việc. Có trường bổ sung theo Loại việc.', rule: 'Hạn ≥ Bắt đầu · có Chủ trì · Đơn vị là đơn vị của người giao', route: 'Không cần: lãnh đạo giao trực tiếp', after: 'Dòng mới, Trạng thái = Đang thực hiện, Người giao = người bấm', flow: '"Báo người được giao" gửi Chủ trì, Phối hợp' },
  { id: 'dexuat', label: 'Gửi đề xuất', kind: 'hs', x: 233, y: 62, from: 'Nháp', to: 'Chờ duyệt', title: 'Chuyên viên gửi đề xuất', type: 'dexuat',
    who: 'Chuyên viên (người đề xuất)', via: 'Biểu mẫu "Đề xuất công việc" → hồ sơ "Đề xuất công việc"', rule: 'Hạn ≥ Bắt đầu · đủ trường bắt buộc của Loại việc', route: '1 cấp: Lãnh đạo phòng, được sửa trước khi duyệt', after: 'Gửi lần đầu: tạo dòng ở trạng thái Chờ duyệt (như GV-0147); gửi lại: dòng Nháp về Chờ duyệt. Hồ sơ gắn vào dòng', flow: 'Không' },
  { id: 'tralai1', label: 'Trả lại', kind: 'hs', x: 233, y: 90, from: 'Chờ duyệt', to: 'Nháp', title: 'Lãnh đạo trả lại đề xuất', type: 'dexuat',
    who: 'Người duyệt hồ sơ "Đề xuất công việc"', via: 'Nút Trả lại trên hồ sơ', rule: 'Bắt buộc nhập lý do', route: 'Thuộc tuyến của hồ sơ "Đề xuất công việc"', after: 'Trạng thái = Nháp, lý do hiện trên dòng', flow: 'Thông báo người đề xuất kèm lý do (thông báo có sẵn của hồ sơ)' },
  { id: 'duyetdx', label: 'Duyệt đề xuất', kind: 'hs', x: 376, y: 150, from: 'Chờ duyệt', to: 'Đang thực hiện', title: 'Lãnh đạo duyệt đề xuất', type: 'dexuat',
    who: 'Lãnh đạo phòng (người duyệt cấp 1)', via: 'Hồ sơ "Đề xuất công việc"; được sửa Hạn, Chủ trì, Phối hợp trước khi duyệt', rule: 'Như khi nộp, kiểm lại sau khi sửa', route: '1 cấp: Lãnh đạo phòng', after: 'Dòng nhận nội dung đã sửa, Trạng thái = Đang thực hiện', flow: '"Áp kết quả đề xuất" chạy sau khi bấm Duyệt, rồi "Báo người được giao"' },
  { id: 'baoht', label: 'Báo hoàn thành', kind: 'hs', x: 520, y: 218, from: 'Đang thực hiện', to: 'Chờ duyệt hoàn thành', title: 'Chủ trì báo hoàn thành', type: 'hoanthanh',
    who: 'Chủ trì của công việc', via: 'Biểu mẫu "Báo hoàn thành" (tự chấm sao, minh chứng) → hồ sơ "Hoàn thành công việc"', rule: 'Chỉ Chủ trì · ít nhất một tệp minh chứng hoặc ghi chú kết quả · 1 hồ sơ hoàn thành chờ mỗi việc', route: '1 cấp: Lãnh đạo phòng, bắt chấm 1–5 sao', after: 'Trạng thái = Chờ duyệt hoàn thành, Tiến độ = 100%', flow: 'Không' },
  { id: 'tralai2', label: 'Trả lại', kind: 'hs', x: 520, y: 246, from: 'Chờ duyệt hoàn thành', to: 'Đang thực hiện', title: 'Lãnh đạo trả lại hoàn thành', type: 'hoanthanh',
    who: 'Người duyệt hồ sơ "Hoàn thành công việc"', via: 'Nút Trả lại trên hồ sơ', rule: 'Bắt buộc nhập lý do', route: 'Thuộc tuyến của hồ sơ "Hoàn thành công việc"', after: 'Trạng thái = Đang thực hiện, Tiến độ về giá trị trước khi báo', flow: 'Thông báo Chủ trì kèm lý do' },
  { id: 'duyetht', label: 'Duyệt hoàn thành', kind: 'hs', x: 673, y: 316, from: 'Chờ duyệt hoàn thành', to: 'Hoàn thành', title: 'Lãnh đạo duyệt hoàn thành', type: 'hoanthanh',
    who: 'Lãnh đạo phòng (người duyệt cấp 1)', via: 'Hồ sơ "Hoàn thành công việc"', rule: 'Bắt chấm 1–5 sao · luồng tự động không thể duyệt hồ sơ', route: '1 cấp: Lãnh đạo phòng', after: 'Trạng thái = Hoàn thành, Hoàn thành lúc = lúc duyệt, Đánh giá = số sao. Tình trạng thời hạn tự tính lại (Hoàn thành muộn nếu sau hạn).', flow: '"Áp kết quả hoàn thành" chạy sau khi bấm Duyệt' },
  { id: 'huy', label: 'Hủy', kind: 'form', x: 376, y: 316, from: 'Đang thực hiện', to: 'Đã hủy', title: 'Lãnh đạo hủy công việc',
    who: 'Lãnh đạo phòng', via: 'Hộp thoại xác nhận có ô lý do', rule: 'Bắt buộc lý do · hủy được cả khi còn hồ sơ đang chờ', route: 'Không', after: 'Trạng thái = Đã hủy, Tình trạng thời hạn = Đã kết thúc. Hồ sơ đang chờ của việc tự đóng ("Đã đóng vì việc bị hủy"), người gửi được báo', flow: 'Không. Chủ trì, Phối hợp nhận thông báo' },
  { id: 'giahan', label: '↻ Gia hạn · Điều chỉnh', kind: 'hs', x: 532, y: 140, from: 'Đang thực hiện', to: 'Đang thực hiện', title: 'Xin gia hạn hoặc điều chỉnh (giữ trạng thái)', type: 'giahan',
    who: 'Chủ trì của công việc', via: 'Biểu mẫu "Xin gia hạn" → hồ sơ "Gia hạn"; "Điều chỉnh công việc" → hồ sơ "Điều chỉnh"', rule: '1 hồ sơ gia hạn chờ mỗi việc · Hạn đề xuất > Hạn hiện tại', route: '1 cấp: Lãnh đạo phòng', after: 'Trạng thái giữ nguyên', flow: '"Áp kết quả gia hạn": Hạn = ngày được duyệt, Số lần gia hạn + 1, báo người xin · "Áp kết quả điều chỉnh": lưu Phiên bản công việc, áp trường đã đổi' }
];
const ROLES = ['Lãnh đạo', 'Chuyên viên', 'Giám đốc'];
const CAN = { 'Lãnh đạo': ['giao', 'tralai1', 'duyetdx', 'tralai2', 'duyetht', 'huy'], 'Chuyên viên': ['dexuat', 'baoht', 'giahan'], 'Giám đốc': [] };
const L1 = (how, edit, sla, who) => ({ k: 'Cấp 1', who: who || 'Lãnh đạo phòng của công việc', how: how || 'Lấy theo Đơn vị của dòng', edit: edit || 'Không sửa nội dung, chỉ duyệt hoặc trả lại', sla: sla || '2 ngày làm việc' });
const TYPES = [
  { id: 'dexuat', name: 'Đề xuất công việc', mod: 'Giao việc', form: 'Đề xuất công việc', submitter: 'Chuyên viên', submitNote: 'Người đề xuất thành Chủ trì nếu không đổi', desc: 'Gửi đề xuất thì tạo dòng Chờ duyệt; lãnh đạo duyệt thì dòng chuyển sang Đang thực hiện.', levels: [L1('', 'Được sửa Hạn, Chủ trì, Phối hợp trước khi duyệt')],
    rules: [{ t: 'Hạn ≥ Bắt đầu', s: 'Báo lỗi ngay trên biểu mẫu' }, { t: 'Đủ trường bắt buộc của Loại việc', s: 'Trường bổ sung khai trong bảng Loại việc' }],
    after: [{ f: 'Dòng Công việc', v: 'Nội dung hồ sơ sau khi lãnh đạo sửa' }, { f: 'Trạng thái', v: 'Đang thực hiện' }, { f: 'Người giao', v: 'Người duyệt' }], afterNote: 'Luồng "Áp kết quả đề xuất" chạy sau khi lãnh đạo bấm Duyệt, rồi "Báo người được giao".' },
  { id: 'dieuchinh', name: 'Điều chỉnh công việc', mod: 'Giao việc', form: 'Điều chỉnh công việc', submitter: 'Chủ trì', submitNote: 'Đổi tên, mô tả, Phối hợp, trường bổ sung', desc: 'Sửa nội dung việc đang làm, giữ phiên bản trước để xem lại.', levels: [L1()],
    rules: [{ t: 'Không đổi Mã, Đơn vị', s: 'Đổi đơn vị phải hủy và giao lại' }, { t: 'Lưu phiên bản trước khi áp', s: 'Xem lại trong bảng Phiên bản công việc' }],
    after: [{ f: 'Các trường đã đổi', v: 'Giá trị mới trong hồ sơ' }, { f: 'Phiên bản công việc', v: 'Thêm một dòng bản trước' }], afterNote: 'Luồng "Áp kết quả điều chỉnh" chạy sau khi lãnh đạo bấm Duyệt.' },
  { id: 'hoanthanh', name: 'Hoàn thành công việc', mod: 'Giao việc', form: 'Báo hoàn thành', submitter: 'Chủ trì', submitNote: 'Tự chấm sao, đính minh chứng', desc: 'Chủ trì báo xong; lãnh đạo duyệt và chấm 1–5 sao.', levels: [L1('', 'Bắt chấm 1–5 sao trước khi bấm Duyệt')],
    rules: [{ t: 'Chỉ Chủ trì nộp', s: 'Phối hợp không thấy nút' }, { t: 'Có ít nhất một tệp minh chứng hoặc ghi chú kết quả', s: '' }, { t: '1 hồ sơ hoàn thành chờ mỗi việc', s: '' }],
    after: [{ f: 'Trạng thái', v: 'Hoàn thành' }, { f: 'Hoàn thành lúc', v: 'Thời điểm duyệt' }, { f: 'Đánh giá', v: 'Số sao lãnh đạo chấm' }], afterNote: 'Luồng "Áp kết quả hoàn thành" chạy sau khi lãnh đạo bấm Duyệt; Tình trạng thời hạn tự tính lại từ Hoàn thành lúc và Hạn.' },
  { id: 'giahan', name: 'Gia hạn công việc', mod: 'Giao việc', form: 'Xin gia hạn', submitter: 'Chủ trì', submitNote: 'Hạn đề xuất, lý do, tệp', desc: 'Xin dời hạn; mỗi việc chỉ có một hồ sơ gia hạn đang chờ.', levels: [L1('', 'Được sửa Hạn đề xuất (duyệt ít ngày hơn)')],
    rules: [{ t: 'Chỉ 1 hồ sơ gia hạn đang chờ mỗi công việc', s: 'Công việc này đã có hồ sơ gia hạn đang chờ duyệt.' }, { t: 'Hạn đề xuất > Hạn hiện tại', s: '' }, { t: 'Công việc đang ở Đang thực hiện', s: '' }],
    after: [{ f: 'Công việc.Hạn', v: 'Hạn đề xuất, hoặc ngày lãnh đạo đã sửa' }, { f: 'Công việc.Số lần gia hạn', v: '+ 1' }, { f: 'Thông báo', v: 'Người xin gia hạn' }], afterNote: 'Luồng "Áp kết quả gia hạn" chạy sau khi lãnh đạo bấm Duyệt.' },
  { id: 'duan', name: 'Đề nghị dự án', mod: 'Dự án', form: 'Đề nghị dự án', submitter: 'Chủ trì dự án', submitNote: '6 nhóm thông tin', desc: 'Đề nghị dự án do Lãnh đạo phòng của hồ sơ duyệt; Giám đốc chỉ theo dõi.', levels: [L1('Lấy theo Đơn vị của người nộp', 'Được sửa ngân sách, mốc thời gian', '', 'Lãnh đạo phòng của hồ sơ')], routeNote: 'Giám đốc nhận thông báo để theo dõi, không duyệt.',
    rules: [{ t: 'Hạn ≥ Bắt đầu', s: '' }, { t: 'Có Chủ trì và ít nhất 1 việc chi tiết', s: '' }, { t: 'Đủ 6 nhóm thông tin', s: '' }],
    after: [{ f: 'Dòng Dự án', v: 'Nội dung hồ sơ' }, { f: 'Trạng thái dự án', v: 'Đang thực hiện' }, { f: 'Dòng Việc chi tiết', v: 'Danh sách ở nhóm 4 của hồ sơ' }], afterNote: 'Luồng "Áp kết quả đề nghị dự án" chạy sau khi Lãnh đạo phòng bấm Duyệt; trả lại thì về người nộp. Hàng chờ: Phê duyệt dự án.' },
  { id: 'htct', name: 'Hoàn thành việc chi tiết', mod: 'Dự án', form: 'Báo hoàn thành việc chi tiết', submitter: 'Chủ trì dự án', submitNote: 'Tiến độ 100%, minh chứng', desc: 'Việc chi tiết của dự án xong thì Chủ trì dự án gửi, Lãnh đạo phòng duyệt.', levels: [L1('Lấy theo Đơn vị của dự án', 'Không sửa nội dung', '', 'Lãnh đạo phòng của dự án')],
    rules: [{ t: 'Tiến độ = 100%', s: '' }, { t: 'Dự án đang thực hiện', s: '' }],
    after: [{ f: 'Việc chi tiết.Trạng thái', v: 'Hoàn thành' }, { f: 'Dự án', v: 'Tự đếm lại việc xong / tổng' }], afterNote: 'Luồng "Áp kết quả hoàn thành việc chi tiết" chạy sau khi duyệt.' },
  { id: 'knl', name: 'Xét duyệt phiếu KNL', mod: 'Khung năng lực và đánh giá KNL', form: 'Phiếu đánh giá KNL', submitter: 'Chuyên viên', submitNote: 'Tự đánh giá trong kỳ', desc: 'Phiếu đánh giá KNL theo kỳ, lãnh đạo xét duyệt.', levels: [L1('', 'Được sửa điểm từng mục')],
    rules: [{ t: 'Kỳ đánh giá đang mở', s: '' }, { t: '1 phiếu mỗi người mỗi kỳ', s: '' }],
    after: [{ f: 'Phiếu.Kết quả', v: 'Điểm lãnh đạo chốt' }], afterNote: 'Luồng "Áp kết quả phiếu KNL" chạy sau khi duyệt.' },
  { id: 'k', name: 'Duyệt K', mod: 'Điểm K tháng', form: 'Lập hồ sơ K', submitter: 'Người lập trong phòng', submitNote: 'Tiêu chí × công việc × người, điểm', desc: 'Hồ sơ điểm thưởng, phạt tháng; lãnh đạo duyệt và sửa điểm trước khi đóng kỳ.', levels: [L1('', 'Được sửa điểm, ghi chú lãnh đạo', 'trước ngày đóng kỳ')],
    rules: [{ t: 'Tổng điểm một tiêu chí trên một công việc ≤ điểm tối đa', s: 'Báo lỗi ngay trên biểu mẫu' }, { t: 'Không trùng tiêu chí × công việc × người', s: '' }, { t: 'Kỳ đang mở', s: '' }],
    after: [{ f: 'Hồ sơ K.Điểm duyệt', v: 'Điểm lãnh đạo chốt' }, { f: 'Ghi chú lãnh đạo', v: 'Nội dung khi duyệt' }], afterNote: 'Luồng "Áp kết quả Duyệt K" chạy sau khi duyệt. Luồng "Nhắc hạn đề xuất K" nhắc mọi chuyên viên lúc 07:00 ngày 5 hằng tháng.' },
  { id: 'hoito', name: 'Hồi tố', mod: 'Hồi tố', form: 'Khai việc hồi tố', submitter: 'Chuyên viên', submitNote: 'Việc đã làm, ngày trong quá khứ', desc: 'Khai việc đã làm mà chưa có trên hệ thống; lãnh đạo duyệt thì thành việc Hoàn thành.', levels: [L1()],
    rules: [{ t: 'Ngày làm phải ở quá khứ', s: 'Báo lỗi ngay trên biểu mẫu' }],
    after: [{ f: 'Dòng Công việc', v: 'Trạng thái Hoàn thành, Hoàn thành lúc = ngày khai' }], afterNote: 'Luồng "Áp kết quả hồi tố" chạy sau khi duyệt.' }
];
const QUEUES = [
  { id: 'dexuat', name: 'Duyệt công việc', n: 1, sub: 'GV-0147 · Lê Minh Tâm' },
  { id: 'dieuchinh', name: 'Điều chỉnh', n: 0, sub: 'Không có hồ sơ' },
  { id: 'hoanthanh', name: 'Hoàn thành', n: 1, sub: 'GV-0133 · Đỗ Văn Long' },
  { id: 'giahan', name: 'Gia hạn', n: 1, sub: 'GH-0034 · GV-0136 · Phạm Thu Hà' },
  { id: 'duan', name: 'Phê duyệt dự án', n: 1, sub: 'DA-11 · Đỗ Văn Long' },
  { id: 'htct', name: 'Hoàn thành việc chi tiết', n: 2, sub: 'DA-07 · Phạm Thu Hà' },
  { id: 'knl', name: 'Xét duyệt phiếu KNL', n: 0, sub: 'Không có hồ sơ' },
  { id: 'k', name: 'Duyệt K', n: 3, sub: 'Tháng 11/2026 · đóng 05/12' },
  { id: 'hoito', name: 'Hồi tố', n: 0, sub: 'Không có hồ sơ' }
];
const ITEMS = {
  dexuat: [{ code: 'GV-0147', title: 'Khảo sát mức độ hài lòng nội bộ', meta: 'Đề xuất 02/12 · Loại việc: Khảo sát', who: 'Lê Minh Tâm', state: 'Chờ bạn duyệt',
    kv: [{ k: 'Bắt đầu', v: '08/12/2026', editable: true }, { k: 'Hạn', v: '31/12/2026', editable: true }, { k: 'Chủ trì', v: 'Lê Minh Tâm', editable: true }, { k: 'Phối hợp', v: 'Phạm Thu Hà', editable: true }, { k: 'Mô tả', v: 'Khảo sát 9 phòng bằng biểu mẫu nội bộ, tổng hợp trước hội nghị người lao động.' }],
    afterText: 'Duyệt: luồng "Áp kết quả đề xuất" chuyển GV-0147 từ Chờ duyệt sang Đang thực hiện với nội dung bạn vừa sửa, rồi "Báo người được giao" chạy.' }],
  hoanthanh: [{ code: 'GV-0133', title: 'Tổng hợp nhu cầu đào tạo 2027', meta: 'Báo hoàn thành 03/12 · Hạn 05/12', who: 'Đỗ Văn Long', state: 'Chờ bạn duyệt',
    kv: [{ k: 'Tự chấm', v: '★★★★☆ (4 sao)' }, { k: 'Kết quả', v: 'Đã tổng hợp nhu cầu của 9 phòng, 37 khóa, dự trù kinh phí.' }, { k: 'Tiến độ', v: '100%' }, { k: 'Nếu duyệt hôm nay', v: 'Hoàn thành trước hạn 1 ngày → Tình trạng thời hạn: Đã kết thúc' }],
    file: 'Tong_hop_nhu_cau_dao_tao_2027.xlsx · 84 KB', afterText: 'Duyệt: luồng "Áp kết quả hoàn thành" đặt Trạng thái = Hoàn thành, Hoàn thành lúc = lúc duyệt, Đánh giá = số sao bạn chấm.' }],
  giahan: [{ code: 'GH-0034', title: 'GV-0136 · Báo cáo an toàn vệ sinh lao động quý 4', meta: 'Gửi 02/12 · Hạn hiện tại 03/12 (đã quá 1 ngày)', who: 'Phạm Thu Hà', state: 'Chờ bạn duyệt',
    kv: [{ k: 'Hạn đề xuất', v: '10/12/2026', editable: true }, { k: 'Lý do', v: 'Chờ số liệu tai nạn lao động quý 4 từ Phòng Kỹ thuật.' }, { k: 'Đã gia hạn', v: '0 lần' }],
    afterText: 'Duyệt: luồng "Áp kết quả gia hạn" đặt Hạn = 10/12 và Số lần gia hạn = 1; Tình trạng thời hạn từ Quá hạn về Sắp hết thời lượng hoặc Bình thường tùy ngưỡng.' }],
  duan: [{ code: 'DA-11', title: 'Nâng cấp phòng họp trực tuyến', meta: 'Nộp 01/12 · 6 nhóm thông tin · 7 việc chi tiết', who: 'Đỗ Văn Long', state: 'Chờ bạn duyệt',
    kv: [{ k: 'Thời gian', v: '15/12/2026 → 31/03/2027' }, { k: 'Kinh phí', v: '180 triệu đồng', editable: true }, { k: 'Giám đốc', v: 'Trần Quốc Bảo theo dõi, không duyệt' }],
    afterText: 'Duyệt (1 cấp): luồng "Áp kết quả đề nghị dự án" tạo dòng Dự án Đang thực hiện và 7 việc chi tiết; Giám đốc nhận thông báo để theo dõi.' }],
  htct: [{ code: 'DA-07', title: 'Quét hồ sơ lưu trữ năm 2019', meta: 'Việc chi tiết 13/18 · tiến độ 100%', who: 'Phạm Thu Hà', state: 'Chờ bạn duyệt',
    kv: [{ k: 'Dự án', v: 'Số hóa hồ sơ lưu trữ 2026 · Chủ trì dự án Phạm Thu Hà' }, { k: 'Kết quả', v: '1.240 hồ sơ đã quét, kiểm tra 5% mẫu.' }],
    afterText: 'Duyệt: luồng "Áp kết quả hoàn thành việc chi tiết" đặt việc chi tiết Hoàn thành, Dự án tự đếm 13/18.' },
    { code: 'DA-07', title: 'Lập chỉ mục hồ sơ năm 2020', meta: 'Việc chi tiết 14/18 · tiến độ 100%', who: 'Phạm Thu Hà', state: 'Chờ bạn duyệt', kv: [], afterText: '' }],
  k: [{ code: 'K-1107', title: 'GV-0127 · Xây dựng kế hoạch công tác năm 2027', meta: 'K07 Hoàn thành trước hạn (Thưởng, tối đa 3,0 trên một việc) · K05 Chất lượng báo cáo tốt', who: 'Phạm Thu Hà', state: 'Chờ bạn duyệt',
    kv: [{ k: 'K07 · tối đa 3,0', v: 'Phạm Thu Hà +1,5 · Đỗ Văn Long +0,5 · Lê Minh Tâm +1,0 (3,0 / 3,0)', editable: true }, { k: 'K05 · tối đa 2,0', v: 'Phạm Thu Hà +2,0', editable: true }, { k: 'Kỳ', v: 'Tháng 11/2026 · Đang thực hiện, đóng 05/12' }],
    afterText: 'Duyệt: luồng "Áp kết quả Duyệt K" ghi Điểm duyệt = điểm bạn chốt.' },
    { code: 'K-1109', title: 'GV-0125 · Số hóa sổ công văn đến 2025', meta: 'K12 Sáng kiến được áp dụng · Thưởng +2,0', who: 'Đỗ Văn Long', state: 'Chờ bạn duyệt', kv: [], afterText: '' },
    { code: 'K-1110', title: 'GV-0130 · Hỗ trợ Phòng Kỹ thuật lập hồ sơ thầu', meta: 'K18 Hỗ trợ đơn vị khác · Thưởng +1,5', who: 'Lê Minh Tâm', state: 'Chờ bạn duyệt', kv: [], afterText: '' }]
};
const QUICK = {
  dexuat: ['Hạn quá sát hội nghị, lùi Bắt đầu', 'Gộp vào GV-0144'],
  hoanthanh: ['Thiếu bảng dự trù kinh phí theo phòng', 'Chưa có ý kiến của Phòng Kế toán'],
  giahan: ['Chỉ đồng ý tới 08/12', 'Gửi bản nháp trước, gia hạn sau'],
  duan: ['Tách giai đoạn 1 riêng', 'Bổ sung báo giá'],
  htct: ['Thiếu biên bản kiểm tra mẫu'],
  k: ['Phần phối hợp của Lê Minh Tâm ít hơn kê khai']
};
const DONE_OK = {
  dexuat: 'Đã duyệt. Luồng "Áp kết quả đề xuất" chuyển GV-0147 sang Đang thực hiện; Lê Minh Tâm và Phạm Thu Hà nhận thông báo.',
  hoanthanh: 'Đã duyệt. Luồng "Áp kết quả hoàn thành" đặt GV-0133 Hoàn thành lúc 04/12/2026, Đánh giá {s} sao, Tình trạng thời hạn: Đã kết thúc (xong trước hạn 1 ngày).',
  giahan: 'Đã duyệt GH-0034. Luồng "Áp kết quả gia hạn" đã đặt Hạn GV-0136 = 10/12, Số lần gia hạn = 1.',
  duan: 'Đã duyệt. Luồng "Áp kết quả đề nghị dự án" tạo DA-11 Đang thực hiện với 7 việc chi tiết; Trần Quốc Bảo nhận thông báo theo dõi.',
  htct: 'Đã duyệt. Việc chi tiết Hoàn thành, DA-07 còn 1 việc chờ duyệt.',
  k: 'Đã duyệt K-1107; luồng "Áp kết quả Duyệt K" đã ghi điểm duyệt. Còn 2 hồ sơ K chờ.'
};

function useGvWorkflow() {
  const [viewState, setState] = useMergeState(() => ({ role: 'Lãnh đạo', edge: 'duyetht', type: 'giahan', q: 'hoanthanh', stars: 0, mode: '', reason: '', err: '', done: '' }));
  function reset(extra) {
  setState({ stars: 0, mode: '', reason: '', err: '', done: '', ...extra });
  }
  const s = viewState;
  const nodes = NODES.map((n) => ({ ...n, dot: ST[n.name][2], cls: NODE + (n.end ? ' [box-shadow:0_0_0_3px_#fff,0_0_0_4.5px_#d7dce4]' : ' [box-shadow:0_2px_6px_rgb(16_24_40_/_.06)]') }));
  const can = CAN[s.role] || [];
  const edges = EDGES.map((e) => ({ ...e, cls: LB + (e.kind === 'form' ? ' border-dashed' : '') + (s.edge === e.id ? ' bg-primary border-primary text-white' : ' bg-white border-[#d7dce4] text-fg hover:border-primary hover:text-primary' + (can.indexOf(e.id) < 0 ? ' opacity-35' : '')), pick: () => setState({ edge: e.id, type: e.type || viewState.type }) }));
  const e = EDGES.find((x) => x.id === s.edge) || EDGES[0];
  const selE = {
    ...e,
    fromBg: ST[e.from][0], fromFg: ST[e.from][1], toBg: ST[e.to][0], toFg: ST[e.to][1],
    off: can.indexOf(e.id) < 0, offText: 'Không có với ' + s.role,
    routeBtn: e.type ? 'Sửa tuyến duyệt' : 'Không có tuyến duyệt',
    goRoute: () => { if (e.type) setState({ type: e.type }); }
  };
  const types = TYPES.map((t) => ({ name: t.name, sub: t.form + ' · ' + t.levels.length + ' cấp', cls: TYPE + (s.type === t.id ? ' bg-[#f2f5fc]' : ' bg-transparent hover:bg-bg'),
    bcls: 'text-[13px] font-semibold flex gap-1.5 items-center ' + (s.type === t.id ? 'text-primary' : 'text-strong'), pick: () => setState({ type: t.id }) }));
  const t = TYPES.find((x) => x.id === s.type) || TYPES[0];
  const ty = { ...t, routeNote: t.routeNote || '', hasNote: !!t.routeNote, nLv: t.levels.length + ' cấp', rules: t.rules.map((r) => ({ t: r.t, s: r.s })) };
  const queues = QUEUES.map((q) => {
    const n = q.n - (s.done && s.q === q.id ? 1 : 0);
    return { name: q.name, n: String(n), sub: q.sub, cls: Q + ' min-h-21' + (s.q === q.id ? ' border-primary [box-shadow:0_0_0_3px_#e8edf8]' : ' border-line-strong hover:border-[#b9c6e4]') + (q.n === 0 ? ' opacity-50 bg-[#fafbfc] cursor-default' : ' bg-white cursor-pointer'), pick: () => { if (q.n > 0) reset({ q: q.id }); } };
  });
  const list = ITEMS[s.q] || [];
  const items = list.map((it, i) => {
    const open = i === 0;
    let state = it.state, chip = 'chip chip-warn';
    if (open && s.done === 'ok') { state = 'Đã duyệt'; chip = 'chip chip-ok'; }
    if (open && s.done === 'ret') { state = 'Đã trả lại'; chip = 'chip chip-plain'; }
    return { ...it, open, cls: 'grid grid-cols-[86px_minmax(0,1fr)_170px_120px] gap-3 items-center py-2.75 px-4 border-t border-t-line first:border-t-0 text-[13px]' + (open ? ' bg-[#f7f9fd]' : ''), chip, state, kv: (it.kv || []).map((k) => ({ k: k.k, v: k.v, editable: !!k.editable })), hasFile: !!it.file, file: it.file || '' };
  });
  const needStars = s.q === 'hoanthanh' && !s.done && s.mode !== 'ret';
  const isRet = s.mode === 'ret' && !s.done;
  return {
    nav: gvNav('proc', ROLE6[s.role]), who: WHO[s.role],
    hasQueue: s.role === 'Lãnh đạo', noQueue: s.role !== 'Lãnh đạo',
    roles: ROLES.map((r) => ({ label: r, cls: s.role === r ? 'on' : '', pick: () => setState({ role: r }) })),
    nodes, edges, selE,
    types, ty,
    queues, items,
    needStars,
    stars: [1, 2, 3, 4, 5].map((n) => ({ cls: 'w-7.5 h-7.5 border-0 rounded-lg bg-transparent text-[20px] leading-none cursor-pointer hover:bg-bg ' + (n <= s.stars ? 'text-[#e8a33d]' : 'text-[#d0d4db]'), label: n + ' sao', pick: () => setState({ stars: n, err: '' }) })),
    starText: s.stars ? 'Bạn chấm ' + s.stars + ' sao · người báo tự chấm 4 sao' : 'Chưa chấm · người báo tự chấm 4 sao',
    isRet, notRet: !isRet,
    showBtns: !s.done,
    setReason: (ev) => setState({ reason: (ev && ev.target && typeof ev.target.value === 'string') ? ev.target.value : viewState.reason, err: '' }),
    quick: (QUICK[s.q] || []).map((r) => ({ t: r, pick: () => setState({ reason: r, err: '' }) })),
    hasReason: !!s.reason.trim(), reason: s.reason,
    err: s.err, hasErr: !!s.err,
    approveLabel: 'Duyệt',
    approve: () => {
      const st = viewState;
      if (st.q === 'hoanthanh' && !st.stars) { setState({ err: 'Chọn số sao (1–5) trước khi duyệt hoàn thành.' }); return; }
      setState({ done: 'ok', err: '' });
    },
    startRet: () => setState({ mode: 'ret', err: '' }),
    cancelRet: () => setState({ mode: '', err: '', reason: '' }),
    sendRet: () => {
      const st = viewState;
      if (!st.reason.trim()) { setState({ err: 'Nhập lý do trả lại.' }); return; }
      setState({ done: 'ret', err: '' });
    },
    hasDone: !!s.done,
    doneCls: s.done === 'ok' ? 'callout info' : 'callout warn',
    doneText: s.done === 'ok' ? DONE_OK[s.q].replace('{s}', String(s.stars)) : s.done === 'ret' ? 'Đã trả lại với lý do "' + s.reason + '". Người nộp nhận thông báo; công việc giữ nguyên trạng thái trước khi nộp.' : ''
  };
}

export default function GvWorkflow() {
  const { nav, who, roles, nodes, edges, selE, types, ty, noQueue, hasQueue, queues, items, needStars, stars, starText, isRet, setReason, quick, hasReason, reason, hasErr, err, showBtns, notRet, approve, approveLabel, startRet, sendRet, cancelRet, hasDone, doneCls, doneText } = useGvWorkflow();
  return (
    <Shell nav={nav} who={who} badge="chip">
      <main className="content">
        <div className="page gap-3.5">
          <header className="page-head">
            <div>
              <p className="eyebrow">Phòng Tổng hợp › Quy trình</p>
              <h1 className="flex gap-2.5 items-center">Quy trình công việc <span className="chip chip-info text-[12px]">Thuộc gói Giao việc</span></h1>
              <p className="sub">Trạng thái công việc và các bước chuyển giữa chúng.</p>
            </div>
            <span className="grow" />
            <div className="flex gap-2 items-center">
              <span className="small muted whitespace-nowrap">Xem trước với vai trò</span>
              <div className="segmented grid-cols-[repeat(3,auto)]">
                {(roles || []).map((r, i_r) => (
                  <button key={i_r} className={`${r.cls} py-0 px-3`} type="button" onClick={r.pick}>{r.label}</button>
                ))}
              </div>
            </div>
            <button className="btn primary" type="button">Lưu quy trình</button>
          </header>
          <div className="grid grid-cols-[minmax(0,1fr)_336px] gap-3.5 items-start">
            <div>
              <div className="relative h-120 border border-line-strong rounded-[14px] bg-[#fafbfc] bg-[radial-gradient(#d5dae2_1px,transparent_1px)] bg-size-[18px_18px] overflow-hidden" aria-label="Sơ đồ trạng thái công việc">
                <svg className="absolute inset-0 pointer-events-none" width="766" height="480" viewBox="0 0 766 480" aria-hidden="true">
                  <defs>
                    <marker id="gwa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                      <path d="M0,0 L10,5 L0,10 z" fill="#8f97a3" />
                    </marker>
                  </defs>
                  <g fill="none" stroke="#8f97a3" strokeWidth="1.6" markerEnd="url(#gwa)">
                    <path d="M170,62 L292,62" />
                    <path d="M296,90 L174,90" />
                    <path d="M376,102 L376,196" />
                    <path d="M150,231 L292,231" />
                    <path d="M456,218 L580,218" />
                    <path d="M584,246 L460,246" />
                    <path d="M673,262 L673,366" />
                    <path d="M376,262 L376,366" />
                    <path d="M424,200 C424,150 500,150 500,192 C500,206 482,210 460,210" />
                  </g>
                </svg>
                <div className="absolute top-2.5 right-2.5 flex gap-1 bg-white border border-line-strong rounded-[10px] p-0.75 [box-shadow:0_2px_8px_rgb(16_24_40_/_.06)] z-[3]">
                  <button className={TOOL} type="button">+ Trạng thái</button>
                  <button className={TOOL} type="button">+ Mũi tên</button>
                  <button className={TOOL} type="button">100%</button>
                </div>
                <div className="absolute left-2.5 top-54 w-35 h-7.5 border-[1.5px] border-dashed border-[#9aa1ad] rounded-full bg-white flex items-center justify-center gap-1.5 text-[12px] text-[#4b5563] z-[2]">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 4h14v16H5zM8 9h8M8 13h8" />
                  </svg>
                  Dòng mới
                </div>
                {(nodes || []).map((n, i_n) => (
                  <div key={i_n} className={n.cls} title="Kéo để di chuyển" style={{ left: `${n.x}px`, top: `${n.y}px`, width: `${n.w}px` }}>
                    <i className="absolute left-2.25 top-1/2 w-2 h-2 -mt-1 rounded-full" style={{ background: `${n.dot}` }} />
                    <span className="absolute right-2 top-2 text-[#c3c8d0] text-[11px] tracking-[-1px] leading-none">⋮⋮</span>
                    <b className="text-[13px] font-semibold text-strong leading-[1.25]">{n.name}</b>
                    <small className="text-[11.5px] text-muted overflow-hidden text-ellipsis">{n.sub}</small>
                    <span className="absolute -right-1.25 top-1/2 -mt-1 w-2 h-2 rounded-full bg-white border-[1.5px] border-[#9aa1ad]" />
                  </div>
                ))}
                {(edges || []).map((e, i_e) => (
                  <Fragment key={i_e}>
                    {" "}
                    <button className={e.cls} type="button" onClick={e.pick} style={{ left: `${e.x}px`, top: `${e.y}px` }}>{e.label}</button>
                    {" "}
                  </Fragment>
                ))}
                <div className="absolute left-3 bottom-2.5 text-[11.5px] text-muted bg-[rgb(255_255_255_/_.9)] rounded-lg py-0.75 px-2 z-[3]">Viền liền: qua hồ sơ có duyệt · Viền đứt: biểu mẫu, hộp thoại</div>
              </div>
              <div className="flex gap-1.5 flex-wrap mt-2">
                <span className="chip chip-ok">✓ Trạng thái nào cũng đến được</span>
                {" "}
                <span className="chip chip-ok">✓ 2 trạng thái kết thúc: Hoàn thành, Đã hủy</span>
                {" "}
                <span className="chip chip-ok">✓ Mọi mũi tên của Chuyên viên đi qua hồ sơ có người duyệt</span>
                {" "}
                <span className="chip chip-warn">Nháp chưa có đường Hủy</span>
              </div>
            </div>
            <div className="border border-line-strong rounded-[14px] bg-white [box-shadow:0_10px_28px_rgb(16_24_40_/_.08)] p-3.5 flex flex-col gap-2.5">
              <div className="flex gap-1.5 items-center flex-wrap text-[12px]">
                {selE.off ? (
                  <span className="chip chip-plain text-[11px] mr-1">{selE.offText}</span>
                ) : null}
                <span className="inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap" style={{ background: `${selE.fromBg}`, color: `${selE.fromFg}` }}>{selE.from}</span>
                <span className="muted">→</span>
                <span className="inline-flex items-center py-px px-2 rounded-full text-[11.5px] font-medium whitespace-nowrap" style={{ background: `${selE.toBg}`, color: `${selE.toFg}` }}>{selE.to}</span>
              </div>
              <h3 className="m-0 text-[15px] font-semibold text-strong">{selE.title}</h3>
              <dl className={KV}>
                <div><dt>Ai bấm</dt><dd>{selE.who}</dd></div>
                <div><dt>Qua</dt><dd>{selE.via}</dd></div>
                <div><dt>Quy tắc</dt><dd>{selE.rule}</dd></div>
                <div><dt>Tuyến duyệt</dt><dd>{selE.route}</dd></div>
                <div><dt>Sau khi chuyển</dt><dd>{selE.after}</dd></div>
                <div><dt>Luồng chạy sau</dt><dd>{selE.flow}</dd></div>
              </dl>
              <div className="flex gap-2 flex-wrap">
                <button className="btn sm" type="button">Sửa biểu mẫu</button>
                <button className="btn sm" type="button" onClick={selE.goRoute}>{selE.routeBtn}</button>
              </div>
            </div>
          </div>
          <div className={SEC} id="gw-route">
            <b className={SEC_B}>Loại hồ sơ và tuyến duyệt</b>
            <span className={SEC_LN} />
            <span className="small muted">Kết quả áp vào bảng bằng luồng sau khi hồ sơ được duyệt xong</span>
          </div>
          <div className="grid grid-cols-[250px_minmax(0,1fr)] gap-3.5 items-start">
            <div className="border border-line rounded-[14px] bg-white p-1.5 flex flex-col gap-0.5">
              {(types || []).map((t, i_t) => (
                <button key={i_t} className={t.cls} type="button" onClick={t.pick}><b className={t.bcls}>{t.name}</b><small className="text-[11.5px] text-muted">{t.sub}</small></button>
              ))}
            </div>
            <div className="border border-line rounded-[14px] bg-white p-4 flex flex-col gap-3.5">
              <div className="row-between">
                <div><h3 className="m-0 text-[16px] text-strong">{ty.name}</h3><div className="small muted">{ty.desc}</div></div>
                <div className="flex gap-1.5 flex-wrap">
                  <span className="chip chip-plain">Biểu mẫu: {ty.form}</span>
                  <span className="chip chip-info">Đích: hồ sơ</span>
                  <span className="chip chip-plain">Gói {ty.mod}</span>
                </div>
              </div>
              <div>
                <p className="text-[12px] font-semibold tracking-[.04em] uppercase text-muted mt-0 mb-1.5 mx-0">Tuyến duyệt · {ty.nLv}</p>
                <div className="flex gap-0 items-stretch flex-nowrap overflow-x-auto">
                  <div className={LVC + ' w-47.5 bg-[#f9fafb] border-dashed text-[#4b5563]'}><span className={LVC_K}>Người nộp</span><b className={LVC_B}>{ty.submitter}</b><span>{ty.submitNote}</span></div>
                  {(ty.levels || []).map((l, i_l) => (
                    <Fragment key={i_l}>
                      <div className="w-7 flex-none flex items-center justify-center text-[#9aa1ad]">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </div>
                      <div className={LVC + ' w-47.5 bg-white text-[#4b5563]'}>
                        <span className={LVC_K}>{l.k}</span>
                        <b className={LVC_B}>{l.who}</b>
                        <span>{l.how}</span>
                        <span>{l.edit}</span>
                        <span>Trả lại: bắt buộc lý do · Hạn xử lý {l.sla}</span>
                      </div>
                    </Fragment>
                  ))}
                  <div className="w-7 flex-none flex items-center justify-center text-[#9aa1ad]" />
                  <div className={LVC + ' w-25 bg-white border-dashed items-center justify-center text-primary cursor-pointer font-medium'}>+ Thêm cấp</div>
                </div>
                {ty.hasNote ? (
                  <div className="small muted mt-1.5">{ty.routeNote}</div>
                ) : null}
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <p className="text-[12px] font-semibold tracking-[.04em] uppercase text-muted mt-0 mb-1.5 mx-0">Quy tắc khi nộp</p>
                  <ul className="chk-list compact">
                    {(ty.rules || []).map((r, i_r) => (
                      <li key={i_r} className="chk chk-ok">
                        <span className="chk-icon">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M5 12l5 5 9-10" />
                          </svg>
                        </span>
                        <span><b className="text-[13px]">{r.t}</b><small className="muted">{r.s}</small></span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[12px] font-semibold tracking-[.04em] uppercase text-muted mt-0 mb-1.5 mx-0">Sau khi duyệt xong</p>
                  <div className="border border-line rounded-[10px] overflow-hidden">
                    {(ty.after || []).map((a, i_a) => (
                      <div key={i_a} className="grid grid-cols-[minmax(0,1fr)_20px_minmax(0,1.1fr)] gap-2 items-center py-1.75 px-2.5 border-t border-t-line first:border-t-0 text-[12.5px]"><span className="text-strong font-medium">{a.f}</span><span className="muted">←</span><span className="text-[#4b5563]">{a.v}</span></div>
                    ))}
                  </div>
                  <div className="small muted mt-1.5">{ty.afterNote}</div>
                </div>
              </div>
            </div>
          </div>
          <div className={SEC}><b className={SEC_B}>Hồ sơ chờ duyệt</b><span className={SEC_LN} /></div>
          {noQueue ? (
            <div className="border border-line-strong rounded-[14px] py-3 px-3.5 flex flex-col gap-0.5 min-h-0 opacity-50 bg-[#fafbfc] cursor-default hover:border-[#b9c6e4]"><small className={Q_SMALL}>Không có hồ sơ chờ bạn duyệt.</small></div>
          ) : null}
          {hasQueue ? (
            <>
              <div className="grid grid-cols-5 gap-2.5">
                {(queues || []).map((q, i_q) => (
                  <button key={i_q} className={q.cls} type="button" onClick={q.pick}><small className={Q_SMALL}>{q.name}</small><b className="text-[26px] font-bold text-strong leading-[1.15] tabular-nums">{q.n}</b><span className="text-[11.5px] text-muted truncate">{q.sub}</span></button>
                ))}
              </div>
              <div className="border border-line rounded-[14px] bg-white overflow-hidden">
                {(items || []).map((it, i_it) => (
                  <Fragment key={i_it}>
                    <div className={it.cls}>
                      <span className="font-semibold text-strong">{it.code}</span>
                      <span><b className="font-medium text-strong">{it.title}</b><br /><small className="muted">{it.meta}</small></span>
                      <span className="small">{it.who}</span>
                      <span><span className={it.chip}>{it.state}</span></span>
                    </div>
                    {it.open ? (
                      <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-4 pt-3.5 pb-4 px-4 border-t border-t-line-strong bg-[#fbfcfe]">
                        <div className="flex flex-col gap-2.5">
                          <dl className={KV}>
                            {(it.kv || []).map((k, i_k) => (
                              <div key={i_k}>
                                <dt>{k.k}</dt>
                                <dd>
                                  {k.v}
                                  {k.editable ? (
                                    <span className="inline-flex gap-1 items-center text-[11px] text-primary bg-[#e8edf8] rounded-md py-0 px-1.5 ml-1.5">✎ Sửa được</span>
                                  ) : null}
                                </dd>
                              </div>
                            ))}
                          </dl>
                          {it.hasFile ? (
                            <div className="flex gap-2 items-center border border-line rounded-[10px] py-1.75 px-2.5 text-[12.5px] bg-white">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
                              </svg>
                              <span>{it.file}</span>
                            </div>
                          ) : null}
                          <div className="small muted">{it.afterText}</div>
                        </div>
                        <div className="border border-line-strong rounded-xl bg-white p-3 flex flex-col gap-2.5">
                          {needStars ? (
                            <div>
                              <div className="small font-semibold text-strong mb-1">Chấm hoàn thành (bắt buộc)</div>
                              <div className="flex gap-0.5" role="radiogroup" aria-label="Số sao">
                                {(stars || []).map((st, i_st) => (
                                  <button key={i_st} className={st.cls} type="button" onClick={st.pick} aria-label={st.label}>★</button>
                                ))}
                              </div>
                              <div className="small muted">{starText}</div>
                            </div>
                          ) : null}
                          {isRet ? (
                            <div className="flex flex-col gap-1.5">
                              <label className="small font-semibold text-strong" htmlFor="gw-reason">Lý do trả lại (bắt buộc)</label>
                              {" "}
                              <textarea className="input" id="gw-reason" rows="2" placeholder="Ghi rõ cần bổ sung gì" onInput={setReason} onChange={setReason} />
                              <div className="flex gap-1.5 flex-wrap">
                                {(quick || []).map((r, i_r) => (
                                  <button key={i_r} className="border border-line-strong rounded-full bg-white [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] py-0.75 px-2.5 cursor-pointer text-[#4b5563] hover:border-primary hover:text-primary" type="button" onClick={r.pick}>{r.t}</button>
                                ))}
                              </div>
                              {hasReason ? (
                                <div className="small muted">Sẽ gửi: "{reason}"</div>
                              ) : null}
                            </div>
                          ) : null}
                          {hasErr ? (
                            <div className="flex gap-1.5 items-center text-[12.5px] text-[#a12a2a] bg-[#fde7e7] rounded-lg py-1.5 px-2.25" role="alert">
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M12 3 2 20h20zM12 10v4M12 17h.01" />
                              </svg>
                              {err}
                            </div>
                          ) : null}
                          {showBtns ? (
                            <div className="flex gap-2 flex-wrap">
                              {notRet ? (
                                <>
                                  <button className="btn sm primary" type="button" onClick={approve}>{approveLabel}</button>
                                  <button className="btn sm" type="button" onClick={startRet}>Trả lại</button>
                                </>
                              ) : null}
                              {" "}
                              {isRet ? (
                                <>
                                  <button className="btn sm primary" type="button" onClick={sendRet}>Gửi trả lại</button>
                                  <button className="btn sm ghost" type="button" onClick={cancelRet}>Thôi</button>
                                </>
                              ) : null}
                            </div>
                          ) : null}
                          {hasDone ? (
                            <div className={doneCls}><span>{doneText}</span></div>
                          ) : null}
                        </div>
                      </div>
                    ) : null}
                  </Fragment>
                ))}
              </div>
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
