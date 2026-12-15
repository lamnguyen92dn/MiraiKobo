import { Fragment } from "react";
import { useMergeState, css } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { PageHeader, HelpTip, Tip, EmptyState, Toolbar, SearchInput, Toast, Icon, IC } from "../shared/ui.jsx";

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
const noop = () => {};
const val = (e) => (e && e.target && typeof e.target.value === 'string') ? e.target.value : '';
const fold = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const n2 = (x) => x.toFixed(2).replace('.', ',');
const n1 = (x) => x.toFixed(1).replace('.', ',');
const thou = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pc = (a, b) => b ? n1(a / b * 100) + '%' : '–';

/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Khối nền trắng có viền; PH_ROW dòng tiêu đề của khối bảng; HD tiêu đề khối.
const PANEL = 'border border-line rounded-lg bg-white min-w-0';
const PH_ROW = 'flex items-center gap-2 px-4 py-3 border-b border-line flex-wrap min-h-13';
const HD = 'm-0 text-sm font-semibold text-strong';
// Dải chỉ số: một khung chia bằng đường kẻ.
const KPIS = 'grid border border-line rounded-lg bg-white divide-x divide-line';
const KPI = 'flex flex-col gap-0.5 p-3 min-w-0';
const KPI_L = 'text-xs text-muted truncate';
const KPI_N = 'text-xl font-semibold text-strong tabular-nums';
// Chip gợi ý tìm dạng nút; QCHIP_ON là đang chọn.
const QCHIP = 'chip border cursor-pointer ';
const QCHIP_ON = 'chip-info border-primary-200';
const QCHIP_OFF = 'bg-white border-line text-subtle hover:border-line-strong hover:text-strong';
// Phân đoạn rộng theo nội dung (nhiều lựa chọn dài).
const SEG_FIT = 'segmented [grid-auto-columns:max-content]';
// Ô màu chú giải (màu đặt riêng).
const SW = 'inline-block w-2.5 h-2.5 rounded-sm mr-1.5 align-[-1px]';
// Thanh xếp chồng và đoạn của nó.
const STACK = 'flex gap-0.5 rounded-sm overflow-hidden';
const STACK_I = 'block h-full';
// Dòng chỉ số có thanh nhỏ (cột đặt riêng): số và phần trăm căn phải.
const LI = 'grid gap-3 items-center text-sm py-1.5 border-b border-line last:border-b-0';
const LI_B = 'text-right text-strong font-medium tabular-nums';
const LI_P = 'text-right tabular-nums text-xs text-muted';
const MINI = 'h-1.5 rounded-full bg-sunken overflow-hidden';
const MINI_I = 'block h-full rounded-full bg-primary';
// Ô bảng: N số căn phải, CC căn giữa, BAD số xấu, GL vạch chia nhóm cột.
const N = 'text-right tabular-nums';
const CC = 'text-center tabular-nums';
const BAD = ' text-error font-semibold';
const GL = ' border-l border-line';
// Dòng tổng của bảng.
const TF = 'bg-subtle-bg font-semibold text-strong';
// Thanh mức KNL: được giao (nền) và đã hoàn thành (đè lên).
const LVBAR_I = 'absolute left-0 top-0 bottom-0 rounded-sm';
// Hạng; hạng nhất tô màu nhấn.
const RANK = 'inline-flex w-5 h-5 rounded-full items-center justify-center font-semibold text-xs tabular-nums';
// Nút chọn trong bảng (tên báo cáo, tên người): chữ thường, bấm được bằng bàn phím.
const ROW_BTN = 'p-0 border-0 bg-transparent text-left cursor-pointer text-sm font-medium text-strong hover:text-primary';
const DL = 'M12 3v12M7 10l5 5 5-5M5 21h14';
/* ---------- Danh mục báo cáo ---------- */
const GROUPS = [['cv', 'Công việc'], ['bct', 'Báo cáo tuần'], ['da', 'Dự án'], ['dg', 'Đánh giá'], ['kq', 'Kết quả và đơn vị']];
const BK = { view: ['Danh sách', 'chip chip-plain'], page: ['Tổng hợp', 'chip chip-info'] };
const R = (id, grp, name, b, ex, src, desc, filters, cols, who, open, note) => ({ id, grp, name, code: id, b, ex, src, desc, filters, cols, who, open: open || null, note: note || '' });
const LD = 'Lãnh đạo, Chuyên viên (phòng mình); Giám đốc (nhánh)';
const REPORTS = [
  R('cv-status-summary', 'cv', 'Tình hình công việc theo trạng thái', 'page', 'Excel', 'Bảng Công việc', 'Cơ cấu công việc theo trạng thái và tình trạng thời hạn trong kỳ.', 'Phòng ban, Kỳ', 'Trạng thái, Số việc, Tỷ lệ', LD, { tab: 'sample', label: 'Mở báo cáo' }),
  R('cv-workload-by-member', 'cv', 'Khối lượng công việc theo nhân sự', 'page', 'Excel', 'Bảng Công việc (Chủ trì, Phối hợp)', 'Số việc chủ trì, phối hợp của từng nhân sự, tách theo trạng thái và thời hạn.', 'Phòng ban, Kỳ', 'Nhân sự, Chủ trì, Phối hợp, Đang thực hiện, Hoàn thành, Quá hạn, Sắp hết thời lượng', LD, { tab: 'sample', label: 'Mở báo cáo' }),
  R('cv-by-competency', 'cv', 'Công việc theo Khung năng lực', 'view', 'Excel', 'Phân bổ KNL', 'Số việc và tổng tỷ trọng theo từng Khung năng lực của phòng.', 'Phòng ban', 'KNL, Mức KNL, Số việc, Tổng tỷ trọng', LD),
  R('extension', 'cv', 'Gia hạn công việc', 'view', 'Excel', 'Hồ sơ “Gia hạn công việc”', 'Các yêu cầu gia hạn: hạn cũ, hạn đề xuất, lần gia hạn và kết quả duyệt.', 'Công việc, Trạng thái hồ sơ', 'Mã CV, Tên công việc, Hạn cũ, Hạn mới đề xuất, Lần thứ, Người đề xuất, Trạng thái', LD),
  R('adjustment', 'cv', 'Điều chỉnh công việc, dự án', 'view', 'Excel', 'Hồ sơ “Điều chỉnh công việc”', 'Các yêu cầu điều chỉnh công việc, dự án kèm nội dung trước và sau điều chỉnh.', 'Công việc, Trạng thái', 'Mã CV, Tên công việc, Loại, Người đề xuất, Người duyệt, Trạng thái, Ngày', LD),
  R('completion-quality', 'cv', 'Chất lượng hoàn thành công việc', 'view', 'Excel', 'Hồ sơ “Hoàn thành công việc”', 'Số sao và nhận xét lãnh đạo chấm khi duyệt hoàn thành công việc.', 'Phòng ban, Công việc', 'Công việc, Người được đánh giá, Sao, Nhận xét, Ngày', LD),
  R('task-completion-result', 'cv', 'Kết quả hoàn thành công việc', 'view', 'Excel', 'Hồ sơ “Hoàn thành công việc”', 'Kết quả các yêu cầu hoàn thành: người yêu cầu, người phê duyệt, ngày hoàn thành.', 'Công việc, Trạng thái', 'Mã CV, Tên công việc, Người yêu cầu, Người phê duyệt, Trạng thái, Ngày hoàn thành', LD),
  R('retrospective', 'cv', 'Công việc hồi tố', 'view', 'Excel', 'Hồ sơ “Hồi tố”', 'Các hồ sơ khai báo công việc hồi tố và trạng thái duyệt.', 'Công việc, Trạng thái', 'Mã hồ sơ, Mã CV, Tên công việc, Người nhập, Thời gian khai báo, Trạng thái', LD),
  R('pending-approval', 'cv', 'Tổng hợp hồ sơ chờ duyệt', 'page', 'Excel', 'Hồ sơ của các gói Giao việc', 'Số hồ sơ đang chờ duyệt theo từng loại và danh sách hồ sơ đang chờ.', 'Phòng ban', 'Loại, Đối tượng, Người tạo, Ngày tạo, Trạng thái', 'Lãnh đạo, Giám đốc', { href: '#/GvApprovals', label: 'Mở Hồ sơ chờ duyệt' }),
  R('task-documents', 'cv', 'Tài liệu của công việc, dự án', 'view', 'Excel', 'Bảng Tài liệu', 'Các tệp đính kèm của một công việc hoặc dự án.', 'Công việc (bắt buộc)', 'Tệp, Thư mục, Người tải, Ngày', LD, { href: '#/GvDocuments', label: 'Mở kho tài liệu' }),
  R('task-timeline', 'cv', 'Dòng thời gian công việc', 'page', '', 'Lịch sử công việc và hồ sơ liên quan', 'Mọi thay đổi và hồ sơ của một công việc theo thứ tự thời gian.', 'Công việc (bắt buộc)', 'Thời điểm, Sự kiện, Người, Chi tiết', LD),
  R('exp-tasks', 'cv', 'Xuất Excel danh sách công việc', 'view', 'Excel', 'Bảng Công việc', 'Xuất danh sách công việc theo khoảng ngày và trạng thái; mặc định tuần hiện tại.', 'Từ ngày, Đến ngày, Trạng thái', 'Mã CV, Tên công việc, Chủ trì, Phòng, Trạng thái, Hạn, Tiến độ, Ngày tạo', LD, null, 'Xuất trực tiếp tới 5.000 dòng. Nhiều hơn thì hệ thống xuất nền, gửi tệp vào Thông báo; tệp giữ 7 ngày ở Lịch sử xuất.'),
  R('weekly-report-compliance', 'bct', 'Tuân thủ báo cáo tuần', 'view', 'Excel', 'Bảng Công việc, Báo cáo tuần', 'Việc đang thực hiện theo từng tuần và tình trạng nộp báo cáo tuần.', 'Công việc, Từ tuần, Đến tuần', 'Mã CV, Người báo cáo, Phòng, Tuần từ ngày, Số lần nộp, Trạng thái', LD, { href: '#/GvReportK', label: 'Mở báo cáo' }),
  R('weekly-report-detail', 'bct', 'Nội dung báo cáo tuần', 'view', 'Excel', 'Bảng Báo cáo tuần', 'Nội dung báo cáo tuần của từng công việc và trạng thái rà soát.', 'Công việc, Người báo cáo, Từ tuần, Đến tuần', 'Mã CV, Người báo cáo, Tuần từ ngày, Tiến độ cá nhân, Trạng thái rà soát', LD),
  R('project-progress', 'da', 'Tiến độ dự án và việc chi tiết', 'page', 'Excel', 'Bảng Dự án và Việc chi tiết', 'Tiến độ, sức khỏe dự án và danh sách việc chi tiết.', 'Dự án', 'Việc chi tiết, Phụ trách, Trạng thái, Tiến độ, Hạn', LD, { href: '#/GvProjects', label: 'Mở báo cáo' }),
  R('project-weekly', 'da', 'Tiến độ dự án theo tuần', 'view', 'Excel', 'Bảng Tiến độ dự án theo tuần', 'Ảnh chụp tiến độ mỗi tuần của từng dự án: tiến độ tổng hợp, việc chi tiết xong và sức khỏe.', 'Dự án, Từ tuần, Đến tuần', 'Tuần, Dự án, Tiến độ, Việc chi tiết xong / tổng, Sức khỏe', LD),
  R('k-monthly-summary', 'dg', 'Tổng hợp Điểm K theo tháng', 'page', 'Excel', 'Bảng Hồ sơ K và Kỳ K', 'Hồ sơ đã ghi nhận, tổng thưởng, phạt và điểm ròng theo từng đối tượng trong tháng.', 'Kỳ K, Đối tượng, Trạng thái', 'Đối tượng, Trạng thái, Điểm đề xuất, Điểm duyệt', LD, { href: '#/GvReportK', label: 'Mở Dashboard Điểm K' }),
  R('knl-allocation', 'dg', 'Phân bổ KNL theo công việc', 'view', 'Excel', 'Phân bổ KNL', 'Tỷ lệ tham gia của từng người theo KNL trong một công việc.', 'Công việc (bắt buộc), KNL, Người', 'Người, KNL, Tỷ lệ tham gia', LD),
  R('knl-history', 'dg', 'Lịch sử KNL cá nhân', 'page', 'Excel', 'Bảng Kết quả KNL', 'Mức KNL được duyệt của từng người qua các kỳ.', 'Người, Từ kỳ, Đến kỳ', 'Kỳ, KNL, Mức duyệt', LD, { href: '#/GvEvaluation', label: 'Mở Lịch sử KNL' }),
  R('knl-period-summary', 'dg', 'Tổng hợp kỳ đánh giá KNL', 'view', 'Excel', 'Hồ sơ “Xét duyệt phiếu KNL” và Kết quả KNL', 'Trạng thái phiếu và mức duyệt trung bình từng KNL trong kỳ đánh giá.', 'Kỳ', 'Người được đánh giá, Trạng thái phiếu, Mức duyệt từng KNL', 'Lãnh đạo, Giám đốc', { href: '#/GvEvaluation', label: 'Mở kỳ đánh giá KNL' }),
  R('ket-qua-cv', 'kq', 'Kết quả công việc', 'page', 'Excel', 'Phân bổ KNL × Công việc, Dự án trong kỳ', 'Thống kê phòng, thống kê cá nhân và xếp hạng hiệu quả công việc theo Khung năng lực.', 'Phòng, Kỳ (Tháng này, Quý này, 6 tháng, Năm nay)', 'Ma trận CBCNV × 9 mức KNL, bảng xếp hạng', 'Mọi người trong phòng', { tab: 'result', label: 'Mở báo cáo' }),
  R('tong-hop-don-vi', 'kq', 'Tổng hợp đơn vị của Giám đốc', 'page', '', 'Công việc, Dự án theo cây đơn vị', 'Công việc và dự án của các đơn vị trong nhánh, cộng dồn theo cấp.', 'Tìm đơn vị, Kỳ', 'Đơn vị; Công việc và Dự án: Tổng, Đang làm, Quá hạn, Hoàn thành', 'Chỉ Giám đốc', { tab: 'gd', label: 'Mở báo cáo' }),
];
const SUGS = ['knl', 'báo cáo tuần', 'gia hạn', 'hồ sơ', 'dự án'];
const PKG_G = { cv: 'Giao việc', bct: 'Báo cáo tuần', da: 'Dự án', dg: 'Điểm K tháng', kq: 'Giao việc, Dự án' };
const PKG = { 'cv-by-competency': 'Giao việc, Khung năng lực và đánh giá KNL', retrospective: 'Hồi tố', 'task-documents': 'Kho tài liệu', 'pending-approval': 'Giao việc và các gói có loại hồ sơ', 'knl-allocation': 'Khung năng lực và đánh giá KNL', 'knl-history': 'Khung năng lực và đánh giá KNL', 'knl-period-summary': 'Khung năng lực và đánh giá KNL', 'ket-qua-cv': 'Giao việc, Dự án, Khung năng lực và đánh giá KNL' };

/* ---------- Báo cáo mẫu: tình hình công việc ---------- */
const STC = { 'Hoàn thành': ['chip chip-ok', 'bg-success'], 'Đang thực hiện': ['chip chip-info', 'bg-primary'], 'Chờ duyệt': ['chip chip-info', 'bg-[#7d97cf]'], 'Chờ duyệt hoàn thành': ['chip chip-warn', 'bg-warning-solid'], 'Nháp': ['chip chip-plain', 'bg-faint'], 'Đã hủy': ['chip chip-plain', 'bg-line-strong'] };
const DUEC = { 'Bình thường': 'chip chip-ok', 'Sắp hết thời lượng': 'chip chip-warn', 'Quá hạn': 'chip chip-err', 'Hoàn thành muộn': 'chip chip-err' };
const SMP = {
  q4: { label: 'Quý 4/2026', file: 'tinh_hinh_cong_viec_quy_4_2026.xlsx', range: '01/10 – 31/12/2026',
    status: [['Hoàn thành', 7], ['Đang thực hiện', 11], ['Chờ duyệt', 1], ['Chờ duyệt hoàn thành', 1], ['Nháp', 0], ['Đã hủy', 1]], late: 1,
    people: [['Phạm Thu Hà', 'Chuyên viên', 7, 3, 4, 3, 1, 1, 0], ['Đỗ Văn Long', 'Chuyên viên', 7, 2, 3, 2, 1, 1, 2], ['Lê Minh Tâm', 'Chuyên viên', 5, 4, 3, 1, 0, 1, 1], ['Nguyễn Văn An', 'Trưởng phòng', 2, 4, 1, 1, 0, 0, 0]] },
  year: { label: 'Năm 2026', file: 'tinh_hinh_cong_viec_nam_2026.xlsx', range: '01/01 – 31/12/2026',
    status: [['Hoàn thành', 31], ['Đang thực hiện', 11], ['Chờ duyệt', 1], ['Chờ duyệt hoàn thành', 1], ['Nháp', 1], ['Đã hủy', 1]], late: 4,
    people: [['Phạm Thu Hà', 'Chuyên viên', 14, 6, 4, 10, 1, 1, 0], ['Đỗ Văn Long', 'Chuyên viên', 15, 5, 3, 10, 1, 1, 2], ['Lê Minh Tâm', 'Chuyên viên', 12, 7, 3, 8, 0, 1, 1], ['Nguyễn Văn An', 'Trưởng phòng', 5, 9, 1, 3, 0, 0, 1]] }
};
const DUE = [['Bình thường', 8], ['Sắp hết thời lượng', 3], ['Quá hạn', 2]];

/* ---------- Kết quả công việc (6 tháng cuối 2026) ---------- */
const LVLS = ['P1+', 'P1', 'P1-', 'P2+', 'P2', 'P2-', 'P3+', 'P3', 'P3-'];
const HESO = { 'P1+': 0.9, 'P1': 0.85, 'P1-': 0.8, 'P2+': 0.75, 'P2': 0.7, 'P2-': 0.65, 'P3+': 0.6, 'P3': 0.55, 'P3-': 0.5 };
// Thang xanh theo thứ bậc mức KNL (màu dữ liệu): P1 đậm nhất.
const MIXC = { 'P1': 'bg-primary', 'P2+': 'bg-[#4a6fc0]', 'P2': 'bg-[#7d97cf]', 'P2-': 'bg-[#a8bbe3]', 'P3+': 'bg-primary-200' };
const PEOPLE = [
  { id: 'ha', ini: 'PH', name: 'Phạm Thu Hà', role: 'Chuyên viên', knl: 'P2+', pi: 1.12, ct: 9, ph: 4, xong: 6, stars: 26, late: 1, lv: { 'P2+': [260, 170], 'P2': [150, 100], 'P3+': [90, 50] } },
  { id: 'long', ini: 'ĐL', name: 'Đỗ Văn Long', role: 'Chuyên viên', knl: 'P2', pi: 0.94, ct: 9, ph: 3, xong: 5, stars: 21, late: 1, lv: { 'P2+': [140, 70], 'P2': [300, 180], 'P2-': [80, 50] } },
  { id: 'tam', ini: 'LT', name: 'Lê Minh Tâm', role: 'Chuyên viên', knl: 'P2-', pi: 1.05, ct: 7, ph: 5, xong: 4, stars: 19, late: 0, lv: { 'P2': [120, 70], 'P2-': [220, 140], 'P3+': [80, 40] } },
  { id: 'an', ini: 'NA', name: 'Nguyễn Văn An', role: 'Trưởng phòng', knl: 'P1', pi: 1.00, ct: 3, ph: 6, xong: 1, stars: 5, late: 0, leader: true, lv: { 'P1': [260, 150], 'P2+': [120, 60], 'P2': [40, 30], 'P2-': [40, 20] } }
];
const PH = {};
LVLS.forEach((l) => { PH[l] = [0, 0]; PEOPLE.forEach((p) => { const v = p.lv[l]; if (v) { PH[l][0] += v[0]; PH[l][1] += v[1]; } }); });
const TOTG = LVLS.reduce((x, l) => x + PH[l][0], 0);
const TOTX = LVLS.reduce((x, l) => x + PH[l][1], 0);
const sumP = (p, i) => Object.keys(p.lv).reduce((x, l) => x + p.lv[l][i], 0);
const piC = (p) => Object.keys(p.lv).reduce((x, l) => x + (PH[l][1] ? p.lv[l][1] / PH[l][1] * 100 : 0) * HESO[l], 0);

/* ---------- Cây đơn vị (Tổng hợp đơn vị) ---------- */
const U = (id, name, code, parent, t, p) => ({ id, name, code, parent, t: t || null, p: p || null });
const Z = [0, 0, 0, 0];
const UNITS = [
  U('root', 'Công ty Demo', 'CTD', null),
  U('bgd', 'Ban Giám đốc', 'CTD.BGD', 'root', [6, 2, 0, 4], Z),
  U('vp', 'Văn phòng Công ty', 'CTD.VP', 'root', [24, 6, 1, 17], [1, 1, 0, 0]),
  U('pth', 'Phòng Tổng hợp', 'CTD.PTH', 'root', [46, 11, 2, 31], [3, 2, 0, 1]),
  U('vt', 'Tổ Văn thư – Lưu trữ', 'CTD.PTH.VT', 'pth', [9, 3, 0, 6], Z),
  U('lt', 'Tổ Lễ tân', 'CTD.PTH.LT', 'pth', [4, 1, 0, 3], Z),
  U('phc', 'Phòng Hành chính', 'CTD.PHC', 'root', [38, 9, 1, 27], [1, 1, 0, 0]),
  U('ppc', 'Phòng Pháp chế', 'CTD.PPC', 'root', [15, 4, 0, 11], Z),
  U('pkh', 'Phòng Kế hoạch', 'CTD.PKH', 'root', [29, 8, 1, 19], [2, 1, 0, 1]),
  U('pkto', 'Phòng Kế toán', 'CTD.PKTO', 'root', [33, 7, 0, 25], Z),
  U('pkd', 'Phòng Kinh doanh', 'CTD.PKD', 'root', [52, 14, 2, 34], [3, 2, 0, 1]),
  U('pkt', 'Phòng Kỹ thuật', 'CTD.PKT', 'root', [44, 12, 3, 27], [4, 2, 1, 2]),
  U('pat', 'Phòng An toàn', 'CTD.PAT', 'root', [21, 5, 1, 15], [1, 0, 0, 1]),
  U('cntt', 'Phòng CNTT', 'CTD.CNTT', 'root', [27, 8, 0, 18], [3, 2, 0, 1]),
  U('ptpm', 'Phòng PTPM', 'CTD.PTPM', 'root', [64, 18, 2, 41], [5, 3, 1, 2]),
  U('pvh', 'Phòng Vận hành hệ thống', 'CTD.PVH', 'root', [31, 7, 1, 22], [1, 1, 0, 0]),
  U('cnmt', 'Chi nhánh Miền Trung', 'CTD.CNMT', 'root'),
  U('cnkt', 'Phòng Kỹ thuật Chi nhánh', 'CTD.CNMT.PKT', 'cnmt', [36, 10, 1, 24], [2, 1, 0, 1]),
  U('cnhc', 'Phòng Hành chính Chi nhánh', 'CTD.CNMT.PHC', 'cnmt', [18, 5, 0, 13], Z)
];

const HESO_TXT = LVLS.map((l) => l + ' ' + n2(HESO[l])).join(', ');
const HELP = (
  <>
    <h3>Danh mục</h3>
    <p>Mỗi báo cáo lấy dữ liệu từ một gói. Đơn vị chưa cài gói thì báo cáo của gói đó không có trong danh mục.</p>
    <dl>
      <dt>Danh sách</dt><dd>Kiểu xem khóa theo bộ lọc của báo cáo, xuất được Excel.</dd>
      <dt>Tổng hợp</dt><dd>Trang có biểu đồ và bảng tổng hợp.</dd>
    </dl>
    <h3>Phạm vi dữ liệu</h3>
    <p>Lãnh đạo và Chuyên viên xem số liệu của phòng mình. Giám đốc xem các đơn vị trong nhánh và có thêm Tổng hợp đơn vị. Báo cáo chỉ đọc, không sửa dữ liệu.</p>
    <h3>Xuất Excel</h3>
    <p>Xuất trực tiếp tới 5.000 dòng. Nhiều hơn thì hệ thống xuất nền và gửi tệp vào Thông báo. Tệp giữ 7 ngày ở Lịch sử xuất.</p>
    <h3>Tình hình công việc</h3>
    <ul>
      <li>Hoàn thành muộn tính trên số việc đã hoàn thành trong kỳ.</li>
      <li>Cột Khác gồm Chờ duyệt, Chờ duyệt hoàn thành, Nháp, Đã hủy.</li>
      <li>Tỷ trọng chủ trì = số việc chủ trì ÷ tổng việc của phòng.</li>
    </ul>
    <h3>Kết quả công việc</h3>
    <ul>
      <li>Khối lượng = tỷ trọng KNL × tỷ lệ tham gia. Dự án chưa nghiệm thu tính theo tiến độ việc chi tiết đã duyệt.</li>
      <li>Mức KNL và hệ số Pi lấy theo giai đoạn hiệu lực tại ngày cuối kỳ.</li>
    </ul>
    <h3>Điểm hiệu quả</h3>
    <p>Điểm = 60% × C + 20% × Q + 20% × T, xét thi đua 6 tháng. Bảng xếp hạng không gồm Lãnh đạo phòng.</p>
    <dl>
      <dt>C</dt><dd>Đóng góp: Σ % khối lượng hoàn thành so với phòng tại từng mức KNL × hệ số mức ({HESO_TXT}).</dd>
      <dt>Q</dt><dd>Chất lượng: Sao TB ÷ 5 × 100. Sao TB = tổng số sao lãnh đạo chấm khi duyệt hoàn thành ÷ số việc đã hoàn thành.</dd>
      <dt>T</dt><dd>Tiến độ: (1 − Tỷ lệ trễ hạn) × 100. Tỷ lệ trễ hạn = số việc hoàn thành trễ ÷ số việc đã hoàn thành.</dd>
    </dl>
    <ul>
      <li>Công việc tính vào % khối lượng hoàn thành khi lãnh đạo đã duyệt hoàn thành; dự án chưa nghiệm thu tính theo tiến độ.</li>
      <li>Trễ hạn: ngày gửi yêu cầu hoàn thành được duyệt muộn hơn hạn (hạn đã gồm gia hạn được duyệt). Dự án không tính trễ.</li>
      <li>"Không xếp hạng" khi chưa có việc hoàn thành được chấm sao, không có nghĩa là 0 điểm.</li>
    </ul>
    <h3>Xem trước với vai trò</h3>
    <p>Người quản lý trang của gói xem menu, tab và số liệu theo từng vai trò: Lãnh đạo, Chuyên viên, Giám đốc.</p>
  </>
);

function useGvReports() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const set = (p) => setState(p);
  const role = s.role || 'ld';
  let tab = s.tab || 'catalog';
  if (tab === 'gd' && role !== 'gd') tab = 'catalog';
  
  /* ---- Danh mục ---- */
  const q = s.q || '';
  const grp = s.grp || 'all';
  const fq = fold(q.trim());
  const match = (r) => !fq || fold(r.name + ' ' + r.code + ' ' + r.src + ' ' + r.desc + ' ' + r.filters + ' ' + r.cols + ' ' + BK[r.b][0]).indexOf(fq) >= 0;
  const hits = REPORTS.filter(match);
  const shownR = hits.filter((r) => grp === 'all' || r.grp === grp);
  const selId = s.rpt || 'cv-status-summary';
  const S = REPORTS.find((r) => r.id === selId) || REPORTS[0];
  const eLabel = (r) => r.ex ? 'Xuất ' + r.ex : 'Không xuất';
  const openReport = (o) => () => set({ tab: o.tab });
  const isGdLocked = S.open && S.open.tab === 'gd' && role !== 'gd';
  const cat = {
    q, setQ: (x) => set({ q: typeof x === 'string' ? x : val(x) }), hasQ: !!q, clearQ: () => set({ q: '' }),
    count: shownR.length + ' / ' + REPORTS.length + ' báo cáo',
    sugs: SUGS.map((t) => ({ t, on: q === t, pick: () => set({ q: q === t ? '' : t }) })),
    groups: [['all', 'Tất cả']].concat(GROUPS).map(([id, label]) => ({ id, label, n: id === 'all' ? hits.length : hits.filter((r) => r.grp === id).length, on: id === grp, pick: () => set({ grp: id }) })),
    empty: shownR.length === 0,
    sections: GROUPS.map(([id, label]) => {
      const items = shownR.filter((r) => r.grp === id);
      return { label, n: items.length, items: items.map((r) => ({ id: r.id, name: r.name, code: r.code, bLabel: BK[r.b][0], bChip: BK[r.b][1], eLabel: eLabel(r), ex: !!r.ex, on: r.id === S.id, pick: () => set({ rpt: r.id }) })) };
    }).filter((x) => x.n > 0)
  };
  const sel = {
    grp: GROUPS.find((g) => g[0] === S.grp)[1], name: S.name, bLabel: BK[S.b][0], bChip: BK[S.b][1], eLabel: eLabel(S),
    kv: [{ k: 'Mô tả', v: S.desc }, { k: 'Nguồn dữ liệu', v: S.src }, { k: 'Dữ liệu từ gói', v: PKG[S.id] || PKG_G[S.grp] }, { k: 'Bộ lọc', v: S.filters }, { k: 'Cột', v: S.cols }, { k: 'Người xem', v: S.who }].concat(S.note ? [{ k: 'Giới hạn xuất', v: S.note }] : []).concat([{ k: 'Mã báo cáo', v: S.code, mono: true }]),
    isBtn: !isGdLocked && !(S.open && S.open.href), isHref: !!(S.open && S.open.href), href: (S.open && S.open.href) || '#',
    openLabel: S.open ? S.open.label : 'Mở báo cáo', open: S.open && S.open.tab ? openReport(S.open) : noop, locked: isGdLocked
  };
  
  /* ---- Báo cáo mẫu ---- */
  const per = s.per || 'year';
  const D = SMP[per];
  const total = D.status.reduce((x, r) => x + r[1], 0);
  const doneN = D.status[0][1];
  const openN = DUE.reduce((x, r) => x + r[1], 0);
  const exps = s.exps || {};
  const sumCol = (i) => D.people.reduce((x, p) => x + p[i], 0);
  const smp = {
    deptPick: role === 'gd',
    periods: [['q4', 'Quý 4/2026'], ['year', 'Năm 2026']].map(([id, label]) => ({ label, on: id === per, pick: () => set({ per: id }) })),
    range: D.range, total,
    exp: () => set({ exps: { ...exps, [per]: true }, toast: 'Đã tạo ' + D.file + ' · tệp giữ 7 ngày ở Lịch sử xuất.' }),
    exported: !!exps[per], file: D.file, fileNote: '2 trang tính: Trạng thái (6 dòng), Nhân sự (4 dòng) · tệp giữ 7 ngày',
    stack: D.status.filter((r) => r[1] > 0).map(([l, n]) => ({ t: l + ': ' + n, cls: STC[l][1], st: 'width: ' + (n / total * 100).toFixed(2) + '%' })),
    status: D.status.map(([l, n]) => ({ l, n, chip: STC[l][0], p: pc(n, total), st: 'width: ' + (n / total * 100).toFixed(1) + '%' })),
    openN,
    due: DUE.map(([l, n]) => ({ l, n, chip: DUEC[l], p: pc(n, openN), st: 'width: ' + (n / openN * 100).toFixed(1) + '%' })).concat([{ l: 'Hoàn thành muộn', n: D.late, chip: DUEC['Hoàn thành muộn'], p: pc(D.late, doneN), st: 'width: ' + (D.late / doneN * 100).toFixed(1) + '%', tip: 'Tính trên số việc đã hoàn thành trong kỳ.' }]),
    people: D.people.map(([name, r, ct, ph, dth, ht, qh, sh, khac]) => ({ name, role: r, ct, ph, dth, ht, qh, sh, khac, qhCls: N + (qh ? BAD : ''), share: pc(ct, total), st: 'width: ' + (ct / total * 100).toFixed(1) + '%' })),
    sum: { ct: sumCol(2), ph: sumCol(3), dth: sumCol(4), ht: sumCol(5), qh: sumCol(6), sh: sumCol(7), khac: sumCol(8) }
  };
  
  /* ---- Kết quả công việc ---- */
  const rv = s.rv || 'phong';
  const pid = s.pid || 'ha';
  const P = PEOPLE.find((p) => p.id === pid) || PEOPLE[0];
  const toPerson = (id) => () => set({ rv: 'canhan', pid: id });
  const maxG = Math.max.apply(null, LVLS.map((l) => PH[l][0]));
  const ranked = PEOPLE.filter((p) => !p.leader).map((p) => {
    const c = piC(p);
    const sao = p.stars / p.xong;
    const qv = sao / 5 * 100;
    const tyle = p.late / p.xong * 100;
    const tv = 100 - tyle;
    const score = 0.6 * c + 0.2 * qv + 0.2 * tv;
    return { p, c, sao, qv, tyle, tv, score };
  }).sort((a, b) => b.score - a.score);
  const res = {
    modes: [['phong', 'Thống kê phòng'], ['canhan', 'Thống kê cá nhân'], ['hieuqua', 'Hiệu quả công việc']].map(([id, label]) => ({ label, on: id === rv, pick: () => set({ rv: id }) })),
    kys: [['Tháng này', false, 'Tháng 12/2026'], ['Quý này', false, 'Quý 4/2026'], ['6 tháng', true, 'Chu kỳ xét thi đua 6 tháng'], ['Năm nay', false, 'Năm 2026']].map(([label, on, tip]) => ({ label, on, tip })),
    isPhong: rv === 'phong', isCaNhan: rv === 'canhan', isHieuQua: rv === 'hieuqua',
    lvls: LVLS,
    phong: {
      kpis: [
        { l: 'CBCNV có việc trong kỳ', v: String(PEOPLE.length), s: 'trên 12 người của phòng' },
        { l: 'Hệ số Pi bình quân', v: n2(PEOPLE.reduce((x, p) => x + p.pi, 0) / PEOPLE.length), s: 'Pi cá nhân, 4/4 người đã nhập' },
        { l: 'Tổng khối lượng', v: thou(TOTG), s: 'đã hoàn thành ' + pc(TOTX, TOTG) },
        { l: 'Số việc được giao', v: '28', s: 'Công việc 26 · Dự án 2 · Xong 16' }
      ],
      levels: LVLS.map((l) => ({ lvl: l, gSt: 'width: ' + (PH[l][0] / maxG * 100).toFixed(1) + '%', xSt: 'width: ' + (PH[l][1] / maxG * 100).toFixed(1) + '%', txt: PH[l][0] ? thou(PH[l][1]) + ' / ' + thou(PH[l][0]) : '0' })),
      mix: LVLS.filter((l) => PH[l][0] > 0).map((l) => ({ lvl: l, cls: MIXC[l], sw: SW + ' ' + MIXC[l], kl: thou(PH[l][0]), pct: pc(PH[l][0], TOTG), st: 'width: ' + (PH[l][0] / TOTG * 100).toFixed(1) + '%' })),
      matrix: PEOPLE.map((p) => ({
        name: p.name, role: p.role, knl: p.knl, pi: n2(p.pi), kl: thou(sumP(p, 0)), pct: pc(sumP(p, 1), sumP(p, 0)), ct: p.ct, ph: p.ph, open: toPerson(p.id),
        cells: LVLS.map((l) => { const v = p.lv[l]; return { v: v ? n1(v[0] / PH[l][0] * 100) : '–', cls: CC + (v ? '' : ' text-faint') }; })
      }))
    },
    listN: PEOPLE.length + ' người',
    list: PEOPLE.map((p) => ({ ini: p.ini, name: p.name, role: p.role, knl: p.knl, pi: n2(p.pi), on: p.id === P.id, pick: () => set({ pid: p.id }) })),
    p: {
      ini: P.ini, name: P.name, role: P.role,
      kpis: [
        { l: 'KNL hiện tại · Hệ số Pi', v: P.knl + ' · ' + n2(P.pi), s: 'hiệu lực từ 01/07/2026' },
        { l: 'Tổng khối lượng', v: thou(sumP(P, 0)), s: 'đã hoàn thành ' + pc(sumP(P, 1), sumP(P, 0)) },
        { l: 'Số công việc', v: String(P.ct + P.ph), s: 'Chủ trì ' + P.ct + ' · Phối hợp ' + P.ph + ' · Xong ' + P.xong }
      ],
      rows: LVLS.filter((l) => P.lv[l]).map((l) => { const [g, x] = P.lv[l]; return { lvl: l, g: thou(g), x: thou(x), pct: pc(x, g), cg: pc(g, PH[l][0]), cx: pc(x, PH[l][1]) }; }),
      tg: thou(sumP(P, 0)), tx: thou(sumP(P, 1)), tpct: pc(sumP(P, 1), sumP(P, 0)), tcg: pc(sumP(P, 0), TOTG), tcx: pc(sumP(P, 1), TOTX)
    },
    heSo: LVLS.map((l) => l + ' = ' + n2(HESO[l])).join('; '),
    rank: ranked.map((r, i) => ({
      rank: i + 1, rankCls: RANK + (i === 0 ? ' bg-primary text-white' : ' bg-sunken text-subtle'), name: r.p.name, id: r.p.id, c: n2(r.c), sao: n2(r.sao), q: n2(r.qv), xong: r.p.xong, tre: r.p.late, tyle: n2(r.tyle) + '%', t: n2(r.tv),
      c6: n2(0.6 * r.c), q2: n2(0.2 * r.qv), t2: n2(0.2 * r.tv), score: n2(r.score), open: toPerson(r.p.id)
    })),
    exp: () => set({ hqExp: true, toast: 'Đã xuất hieu_qua_cong_viec_6_thang_cuoi_2026.xlsx (3 người, 13 cột).' }),
    expLabel: s.hqExp ? 'Đã xuất · tải lại' : 'Xuất Excel'
  };
  
  /* ---- Cây đơn vị ---- */
  const units = UNITS;
  const byId = {};
  units.forEach((u) => { byId[u.id] = u; });
  const kids = (id) => units.filter((u) => u.parent === id);
  const depthOf = (u) => { let d = 0; let c = u; while (c.parent && byId[c.parent] && d < 8) { d++; c = byId[c.parent]; } return d; };
  const order = [];
  const walk = (id) => { kids(id).forEach((u) => { order.push(u); walk(u.id); }); };
  units.filter((u) => u.parent === null).forEach((u) => { order.push(u); walk(u.id); });
  const roll = (u, key) => { if (u[key]) return u[key]; return kids(u.id).reduce((acc, k) => { const r = roll(k, key); return acc.map((x, i) => x + r[i]); }, [0, 0, 0, 0]); };
  
  /* Giám đốc */
  const gq = s.gq || '';
  const fg = fold(gq.trim());
  const openSet = s.gdOpen || { root: true };
  const ancestorsOpen = (u) => { let c = u; let n = 0; while (c.parent && n < 8) { if (!openSet[c.parent]) return false; c = byId[c.parent]; n++; } return true; };
  let keep = null;
  if (fg) {
    keep = {};
    order.forEach((u) => { if (fold(u.name).indexOf(fg) >= 0) { let c = u; let n = 0; while (c && n < 8) { keep[c.id] = true; c = c.parent ? byId[c.parent] : null; n++; } } });
  }
  const gdRows = order.filter((u) => keep ? keep[u.id] : ancestorsOpen(u));
  const grpCell = (u, key) => {
    const r = roll(u, key);
    const isRollRow = !u[key];
    return { total: r[0], ip: r[1], od: r[2], odCls: N + (r[2] > 0 ? BAD : ''), rate: r[0] ? r[3] + ' · ' + Math.round(r[3] / r[0] * 100) + '%' : '–', isLink: r[0] > 0 && !isRollRow, isRoll: r[0] > 0 && isRollRow, isZero: r[0] === 0 };
  };
  const gd = {
    q: gq, setQ: (x) => set({ gq: typeof x === 'string' ? x : val(x) }),
    sugs: ['Kỹ thuật', 'Hành chính'].map((t) => ({ t, on: gq === t, pick: () => set({ gq: gq === t ? '' : t }) })),
    shown: gdRows.length, empty: gdRows.length === 0,
    rows: gdRows.map((u) => {
      const hasKids = kids(u.id).length > 0;
      const isOpen = !!openSet[u.id];
      return {
        id: u.id, name: u.name, code: u.code, branch: hasKids, nameCls: hasKids ? 'font-semibold text-strong' : 'text-fg',
        pad: 'padding-left: ' + (12 + depthOf(u) * 20 + (hasKids && !fg ? 0 : 24)) + 'px;',
        hasTog: hasKids && !fg, isOpen, togLabel: (isOpen ? 'Thu gọn ' : 'Mở rộng ') + u.name, tog: () => set({ gdOpen: { ...openSet, [u.id]: !isOpen } }),
        groups: [grpCell(u, 't'), grpCell(u, 'p')]
      };
    })
  };
  
  /* ---- khung chung ---- */
  const TABS = [['catalog', 'Danh mục báo cáo'], ['sample', 'Tình hình công việc'], ['result', 'Kết quả công việc'], ['gd', 'Tổng hợp đơn vị']];
  return {
    nav: gvNav(tab === 'gd' ? 'gvunit' : 'gvrpt', role),
    who: role === 'gd' ? WHO6.gd : role === 'cv' ? WHO6.cvTam : WHO6.ld,
    scope: role === 'gd' ? 'Các đơn vị trong nhánh Công ty Demo' : 'Phòng Tổng hợp',
    roles: [['ld', 'Lãnh đạo'], ['cv', 'Chuyên viên'], ['gd', 'Giám đốc']].map(([id, label]) => ({ label, on: id === role, pick: () => set({ role: id }) })),
    tabs: TABS.filter(([id]) => id !== 'gd' || role === 'gd').map(([id, label]) => ({ id, label, n: id === 'catalog' ? REPORTS.length : null, on: id === tab, pick: () => set({ tab: id }) })),
    toast: { show: !!s.toast, text: s.toast || '', close: () => set({ toast: '' }) },
    v: { catalog: tab === 'catalog', sample: tab === 'sample', result: tab === 'result', gd: tab === 'gd' },
    cat, sel, smp, res, gd
  };
}

export default function GvReports() {
  const { nav, who, scope, roles, tabs, toast, v, cat, sel, smp, res, gd } = useGvReports();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="nav">
      <main className="content">
        <div className="page max-w-none">
          <PageHeader
            crumbs={['Giao việc']}
            title="Báo cáo"
            meta={<span>Phạm vi <b>{scope}</b></span>}
            help={HELP}
            actions={<>
              <span className="text-xs text-muted">Xem trước với</span>
              <div className="segmented" role="radiogroup" aria-label="Xem trước với vai trò">
                {(roles || []).map((r) => (
                  <button key={r.label} className={r.on ? 'on' : ''} type="button" role="radio" aria-checked={r.on} onClick={r.pick}>{r.label}</button>
                ))}
              </div>
            </>}
            tabs={
              <div className="tabs" role="tablist" aria-label="Báo cáo">
                {(tabs || []).map((t) => (
                  <button key={t.id} className={t.on ? 'on' : ''} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
                    {t.label}{t.n != null ? <span className="tab-count">{t.n}</span> : null}
                  </button>
                ))}
              </div>
            }
          />
          {toast.show ? <Toast onDone={toast.close}>{toast.text}</Toast> : null}
          {v.catalog ? (
            <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
              <div className="flex flex-col gap-3 min-w-0">
                <Toolbar>
                  <SearchInput value={cat.q} onChange={cat.setQ} placeholder="Tìm theo tên, mã hoặc nguồn dữ liệu" label="Tìm báo cáo" width={300} />
                  <span className="text-xs text-muted ml-1">Tìm nhanh</span>
                  {(cat.sugs || []).map((k) => (
                    <button key={k.t} className={QCHIP + (k.on ? QCHIP_ON : QCHIP_OFF)} type="button" aria-pressed={k.on} onClick={k.pick}>{k.t}</button>
                  ))}
                  {cat.hasQ ? <button className="link text-xs" type="button" onClick={cat.clearQ}>Xóa tìm</button> : null}
                </Toolbar>
                <section className={PANEL} aria-label="Danh sách báo cáo">
                  <div className="flex items-center gap-3 px-3 py-2.5 border-b border-line flex-wrap">
                    <div className={SEG_FIT} role="radiogroup" aria-label="Nhóm báo cáo">
                      {(cat.groups || []).map((g) => (
                        <button key={g.id} className={g.on ? 'on' : ''} type="button" role="radio" aria-checked={g.on} onClick={g.pick}>
                          {g.label}<span className="ml-1.5 text-xs text-muted tabular-nums">{g.n}</span>
                        </button>
                      ))}
                    </div>
                    <span className="ml-auto text-xs text-muted tabular-nums">{cat.count}</span>
                  </div>
                  {cat.empty ? (
                    <EmptyState compact icon={IC.search} title={`Không có báo cáo nào khớp “${cat.q}”.`} action={<button className="btn sm" type="button" onClick={cat.clearQ}>Xóa tìm</button>} />
                  ) : (
                    <table className="table">
                      <thead>
                        <tr><th>Báo cáo</th><th className="w-28">Loại</th><th className="w-28">Xuất</th><th className="w-60">Mã báo cáo</th></tr>
                      </thead>
                      <tbody>
                        {(cat.sections || []).map((sec) => (
                          <Fragment key={sec.label}>
                            <tr>
                              <td colSpan={4} className="bg-subtle-bg py-1.5 text-xs font-medium text-subtle">{sec.label}<span className="ml-1.5 text-muted tabular-nums">{sec.n}</span></td>
                            </tr>
                            {(sec.items || []).map((r) => (
                              <tr key={r.id} className={`clickable${r.on ? ' [&>td]:bg-primary-50' : ''}`} onClick={r.pick}>
                                <td className={r.on ? 'shadow-[inset_2px_0_0_var(--primary)]' : ''}>
                                  <button className={`${ROW_BTN}${r.on ? ' text-primary' : ''}`} type="button" aria-pressed={r.on}>{r.name}</button>
                                </td>
                                <td><span className={r.bChip}>{r.bLabel}</span></td>
                                <td className={r.ex ? 'text-fg' : 'text-muted'}>{r.eLabel}</td>
                                <td className="font-mono text-xs text-muted">{r.code}</td>
                              </tr>
                            ))}
                          </Fragment>
                        ))}
                      </tbody>
                    </table>
                  )}
                </section>
              </div>
              <aside className={`${PANEL} p-4 flex flex-col gap-3 sticky top-4`} aria-label="Chi tiết báo cáo">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted">{sel.grp}</span>
                  <h2 className="m-0 text-base font-semibold text-strong">{sel.name}</h2>
                  <div className="flex gap-1.5 flex-wrap mt-1"><span className={sel.bChip}>{sel.bLabel}</span><span className="chip chip-plain">{sel.eLabel}</span></div>
                </div>
                <dl className="m-0 grid grid-cols-[96px_minmax(0,1fr)] gap-x-3 gap-y-2 pt-3 border-t border-line">
                  {(sel.kv || []).map((x) => (
                    <Fragment key={x.k}>
                      <dt className="text-xs text-muted leading-[18px]">{x.k}</dt>
                      <dd className={`m-0 text-sm text-fg ${x.mono ? 'font-mono text-xs leading-[18px] break-all' : ''}`}>{x.v}</dd>
                    </Fragment>
                  ))}
                </dl>
                <div className="flex flex-col gap-1.5 pt-3 border-t border-line">
                  {sel.isBtn ? <button className="btn primary self-start" type="button" onClick={sel.open}>{sel.openLabel}</button> : null}
                  {sel.isHref ? <a className="btn primary self-start" href={sel.href}>{sel.openLabel}</a> : null}
                  {sel.locked ? (
                    <>
                      <button className="btn primary self-start" type="button" disabled>Mở báo cáo</button>
                      <span className="text-xs text-muted">Chỉ Giám đốc xem được báo cáo này.</span>
                    </>
                  ) : null}
                </div>
              </aside>
            </div>
          ) : null}
          {v.sample ? (
            <>
              <Toolbar>
                <span className="text-sm text-muted">Phòng ban</span>
                {smp.deptPick ? (
                  <button className="btn sm" type="button" aria-haspopup="listbox" aria-label="Phòng ban: Phòng Tổng hợp">Phòng Tổng hợp<Icon d={IC.chevD} size={14} /></button>
                ) : (
                  <span className="text-sm font-medium text-strong">Phòng Tổng hợp</span>
                )}
                <span className="w-px h-5 bg-line mx-1" aria-hidden="true" />
                <span className="text-sm text-muted">Kỳ</span>
                <div className="segmented" role="radiogroup" aria-label="Kỳ báo cáo">
                  {(smp.periods || []).map((p) => (
                    <button key={p.label} className={p.on ? 'on' : ''} type="button" role="radio" aria-checked={p.on} onClick={p.pick}>{p.label}</button>
                  ))}
                </div>
                <span className="text-xs text-muted tabular-nums">{smp.range}</span>
                <span className="grow" />
                {smp.exported ? (
                  <>
                    <Tip content={smp.fileNote}><span className="text-xs text-muted" tabIndex={0}>{smp.file}</span></Tip>
                    <button className="btn sm ghost" type="button">Tải về</button>
                  </>
                ) : null}
                <button className="btn sm" type="button" onClick={smp.exp}><Icon d={DL} />Xuất Excel</button>
              </Toolbar>
              <div className="grid grid-cols-2 gap-4 items-start">
                <section className={`${PANEL} p-4 flex flex-col gap-3`} aria-label="Cơ cấu công việc theo trạng thái">
                  <div className="flex items-center gap-2">
                    <h2 className={HD}>Cơ cấu công việc theo trạng thái</h2>
                    <span className="ml-auto text-xs text-muted">Tổng <b className="text-strong font-semibold tabular-nums">{smp.total}</b> việc</span>
                  </div>
                  <div className={STACK + ' h-2.5'}>
                    {(smp.stack || []).map((p) => (
                      <span key={p.t} className={`${STACK_I} ${p.cls}`} title={p.t} style={css(p.st)} />
                    ))}
                  </div>
                  <div>
                    {(smp.status || []).map((x) => (
                      <div key={x.l} className={LI + ' grid-cols-[168px_minmax(0,1fr)_40px_48px]'}>
                        <span><span className={x.chip}>{x.l}</span></span>
                        <span className={MINI}><span className={MINI_I} style={css(x.st)} /></span>
                        <span className={LI_B}>{x.n}</span>
                        <span className={LI_P}>{x.p}</span>
                      </div>
                    ))}
                  </div>
                </section>
                <section className={`${PANEL} p-4 flex flex-col gap-3`} aria-label="Tình trạng thời hạn">
                  <div className="flex items-center gap-2">
                    <h2 className={HD}>Tình trạng thời hạn</h2>
                    <span className="ml-auto text-xs text-muted"><b className="text-strong font-semibold tabular-nums">{smp.openN}</b> việc chưa xong</span>
                  </div>
                  <div>
                    {(smp.due || []).map((x) => (
                      <div key={x.l} className={LI + ' grid-cols-[168px_minmax(0,1fr)_40px_48px]'}>
                        <span className="flex items-center gap-1"><span className={x.chip}>{x.l}</span>{x.tip ? <HelpTip>{x.tip}</HelpTip> : null}</span>
                        <span className={MINI}><span className={MINI_I} style={css(x.st)} /></span>
                        <span className={LI_B}>{x.n}</span>
                        <span className={LI_P}>{x.p}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
              <section className={PANEL} aria-label="Khối lượng công việc theo nhân sự">
                <div className={PH_ROW}>
                  <h2 className={HD}>Khối lượng công việc theo nhân sự</h2>
                  <span className="text-xs text-muted tabular-nums">{smp.range}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Nhân sự</th>
                        <th className={N}>Chủ trì</th>
                        <th className={N}>Phối hợp</th>
                        <th className={N}>Đang thực hiện</th>
                        <th className={N}>Hoàn thành</th>
                        <th className={N}>Quá hạn</th>
                        <th className={N}>Sắp hết thời lượng</th>
                        <th className={N}><span className="inline-flex items-center gap-1">Khác<HelpTip side="below" align="end">Chờ duyệt, Chờ duyệt hoàn thành, Nháp, Đã hủy.</HelpTip></span></th>
                        <th className="w-56">Tỷ trọng chủ trì</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(smp.people || []).map((p) => (
                        <tr key={p.name}>
                          <td><span className="font-medium text-strong">{p.name}</span><span className="ml-2 text-xs text-muted">{p.role}</span></td>
                          <td className={N}>{p.ct}</td>
                          <td className={N}>{p.ph}</td>
                          <td className={N}>{p.dth}</td>
                          <td className={N}>{p.ht}</td>
                          <td className={p.qhCls}>{p.qh}</td>
                          <td className={N}>{p.sh}</td>
                          <td className={N}>{p.khac}</td>
                          <td>
                            <span className="flex gap-2 items-center">
                              <span className={MINI + ' flex-1'}><span className={MINI_I} style={css(p.st)} /></span>
                              <span className="w-12 text-right text-xs text-muted tabular-nums">{p.share}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className={TF}>
                        <td>Phòng Tổng hợp</td>
                        <td className={N}>{smp.sum.ct}</td>
                        <td className={N}>{smp.sum.ph}</td>
                        <td className={N}>{smp.sum.dth}</td>
                        <td className={N}>{smp.sum.ht}</td>
                        <td className={N}>{smp.sum.qh}</td>
                        <td className={N}>{smp.sum.sh}</td>
                        <td className={N}>{smp.sum.khac}</td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>
            </>
          ) : null}
          {v.result ? (
            <>
              <Toolbar>
                <div className={SEG_FIT} role="radiogroup" aria-label="Chế độ xem kết quả">
                  {(res.modes || []).map((m) => (
                    <button key={m.label} className={m.on ? 'on' : ''} type="button" role="radio" aria-checked={m.on} onClick={m.pick}>{m.label}</button>
                  ))}
                </div>
                <span className="grow" />
                <span className="text-sm font-medium text-strong">Phòng Tổng hợp</span>
                <span className="w-px h-5 bg-line mx-1" aria-hidden="true" />
                <div className={SEG_FIT} role="radiogroup" aria-label="Kỳ">
                  {(res.kys || []).map((k) => (
                    <button key={k.label} className={k.on ? 'on' : ''} type="button" role="radio" aria-checked={k.on} title={k.tip}>{k.label}</button>
                  ))}
                </div>
                <span className="text-xs text-muted tabular-nums">01/07 – 31/12/2026</span>
              </Toolbar>
              {res.isPhong ? (
                <>
                  <div className={KPIS + ' grid-cols-4'}>
                    {(res.phong.kpis || []).map((k) => (
                      <div key={k.l} className={KPI}><span className={KPI_L}>{k.l}</span><span className={KPI_N}>{k.v}</span><span className={KPI_L}>{k.s}</span></div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-4 items-start">
                    <section className={`${PANEL} p-4 flex flex-col gap-2`} aria-label="Tình hình thực hiện các KNL">
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className={HD}>Tình hình thực hiện các KNL</h2>
                        <span className="ml-auto flex gap-3 text-xs text-muted">
                          <span><i className={SW + ' bg-primary-200'} />Được giao</span>
                          <span><i className={SW + ' bg-primary'} />Đã hoàn thành</span>
                        </span>
                      </div>
                      {(res.phong.levels || []).map((l) => (
                        <div key={l.lvl} className="grid grid-cols-[36px_minmax(0,1fr)_84px] gap-3 items-center text-xs">
                          <span className="font-medium text-strong">{l.lvl}</span>
                          <span className="relative h-2.5 rounded-sm bg-sunken overflow-hidden"><span className={LVBAR_I + ' bg-primary-200'} style={css(l.gSt)} /><span className={LVBAR_I + ' bg-primary'} style={css(l.xSt)} /></span>
                          <span className="text-right text-muted tabular-nums">{l.txt}</span>
                        </div>
                      ))}
                    </section>
                    <section className={`${PANEL} p-4 flex flex-col gap-3`} aria-label="Cơ cấu thực hiện KNL">
                      <div className="flex items-center gap-1">
                        <h2 className={HD}>Cơ cấu thực hiện KNL (thực tế giao)</h2>
                        <HelpTip>Khối lượng công việc = tỷ trọng KNL × tỷ lệ tham gia; dự án chưa nghiệm thu tính theo tiến độ việc chi tiết đã duyệt.</HelpTip>
                      </div>
                      <div className={STACK + ' h-2.5'}>
                        {(res.phong.mix || []).map((p) => (
                          <span key={p.lvl} className={`${STACK_I} ${p.cls}`} title={p.lvl} style={css(p.st)} />
                        ))}
                      </div>
                      <div>
                        {(res.phong.mix || []).map((p) => (
                          <div key={p.lvl} className={LI + ' grid-cols-[60px_minmax(0,1fr)_48px_52px]'}>
                            <span className="font-medium text-strong tabular-nums"><i className={p.sw} />{p.lvl}</span>
                            <span className={MINI}><span className={MINI_I} style={css(p.st)} /></span>
                            <span className={LI_B}>{p.kl}</span>
                            <span className={LI_P}>{p.pct}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                  <section className={PANEL} aria-label="Mức thực hiện các KNL của từng CBCNV">
                    <div className={PH_ROW}>
                      <h2 className={HD}>Mức thực hiện các KNL và mức đóng góp của từng CBCNV</h2>
                      <HelpTip>Ô mức KNL = % khối lượng được giao so với cả phòng. Bấm một người để xem thống kê cá nhân.</HelpTip>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="table small">
                        <thead>
                          <tr>
                            <th>Họ và tên</th>
                            <th className={CC}>KNL</th>
                            <th className={N}>Pi</th>
                            <th className={N}>Tổng KL</th>
                            <th className={N}>% hoàn thành</th>
                            <th className={N}>Chủ trì</th>
                            <th className={N}>Phối hợp</th>
                            {(res.lvls || []).map((l, i_l) => (
                              <th key={l} className={CC + (i_l === 0 ? GL : '')}>{l}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(res.phong.matrix || []).map((m) => (
                            <tr key={m.name} className="clickable" onClick={m.open}>
                              <td className="whitespace-nowrap"><button className={ROW_BTN} type="button">{m.name}</button><span className="block text-xs text-muted">{m.role}</span></td>
                              <td className={CC}>{m.knl}</td>
                              <td className={N}>{m.pi}</td>
                              <td className={N}>{m.kl}</td>
                              <td className={N}>{m.pct}</td>
                              <td className={N}>{m.ct}</td>
                              <td className={N}>{m.ph}</td>
                              {(m.cells || []).map((c, i_c) => (
                                <td key={i_c} className={c.cls + (i_c === 0 ? GL : '')}>{c.v}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              ) : null}
              {res.isCaNhan ? (
                <div className="grid grid-cols-[260px_minmax(0,1fr)] gap-4 items-start">
                  <aside className={PANEL} aria-label="Danh sách CBCNV">
                    <div className={PH_ROW}>
                      <h2 className={HD}>Danh sách CBCNV</h2>
                      <HelpTip align="start">KNL và Pi theo giai đoạn hiệu lực tại ngày cuối kỳ.</HelpTip>
                      <span className="ml-auto text-xs text-muted">{res.listN}</span>
                    </div>
                    <ul className="m-0 p-1.5 list-none flex flex-col gap-px">
                      {(res.list || []).map((p) => (
                        <li key={p.name}>
                          <button className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md border-0 text-left cursor-pointer ${p.on ? 'bg-primary-50' : 'bg-transparent hover:bg-hover'}`} type="button" aria-pressed={p.on} onClick={p.pick}>
                            <span className="avatar">{p.ini}</span>
                            <span className="flex-1 min-w-0"><span className={`block text-sm font-medium truncate ${p.on ? 'text-primary' : 'text-strong'}`}>{p.name}</span><span className="block text-xs text-muted">{p.role}</span></span>
                            <span className="text-right text-xs"><span className="block font-medium text-strong">{p.knl}</span><span className="text-muted tabular-nums">Pi {p.pi}</span></span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </aside>
                  <div className="flex flex-col gap-4 min-w-0">
                    <div className={KPIS + ' grid-cols-4'}>
                      <div className="flex items-center gap-3 p-3 min-w-0">
                        <span className="avatar w-9 h-9 text-sm flex-none">{res.p.ini}</span>
                        <span className="min-w-0"><span className="block text-sm font-semibold text-strong truncate">{res.p.name}</span><span className="block text-xs text-muted">{res.p.role}</span></span>
                      </div>
                      {(res.p.kpis || []).map((k) => (
                        <div key={k.l} className={KPI}><span className={KPI_L}>{k.l}</span><span className={KPI_N}>{k.v}</span><span className={KPI_L}>{k.s}</span></div>
                      ))}
                    </div>
                    <section className={PANEL} aria-label="Chi tiết thực hiện theo KNL">
                      <div className={PH_ROW}>
                        <h2 className={HD}>Chi tiết thực hiện theo KNL</h2>
                        <HelpTip>Chỉ hiện mức KNL có khối lượng trong kỳ.</HelpTip>
                      </div>
                      <table className="table">
                        <thead>
                          <tr>
                            <th>Mức KNL</th>
                            <th className={N}>Được giao</th>
                            <th className={N}>Đã hoàn thành</th>
                            <th className={N}>% hoàn thành</th>
                            <th className={N}>Đóng góp giao so với phòng</th>
                            <th className={N}>Đóng góp hoàn thành so với phòng</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(res.p.rows || []).map((r) => (
                            <tr key={r.lvl}>
                              <td><span className="chip chip-plain">{r.lvl}</span></td>
                              <td className={N}>{r.g}</td>
                              <td className={N}>{r.x}</td>
                              <td className={N}>{r.pct}</td>
                              <td className={N}>{r.cg}</td>
                              <td className={N}>{r.cx}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className={TF}>
                            <td>Tổng</td>
                            <td className={N}>{res.p.tg}</td>
                            <td className={N}>{res.p.tx}</td>
                            <td className={N}>{res.p.tpct}</td>
                            <td className={N}>{res.p.tcg}</td>
                            <td className={N}>{res.p.tcx}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </section>
                  </div>
                </div>
              ) : null}
              {res.isHieuQua ? (
                <section className={PANEL} aria-label="Bảng tính và xếp hạng">
                  <div className={PH_ROW}>
                    <h2 className={HD}>Bảng tính và xếp hạng</h2>
                    <span className="text-xs text-muted">Điểm hiệu quả = 60% × C + 20% × Q + 20% × T · không gồm Lãnh đạo phòng</span>
                    <button className="btn sm ml-auto" type="button" onClick={res.exp}><Icon d={DL} />{res.expLabel}</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="table">
                      <thead>
                        <tr>
                          <th className={CC}>Hạng</th>
                          <th>Cá nhân</th>
                          <th className={N + GL}><span className="inline-flex items-center gap-1">C<HelpTip side="below">Đóng góp (60%): Σ % khối lượng hoàn thành so với phòng tại từng mức KNL × hệ số mức. Hệ số: {res.heSo}.</HelpTip></span></th>
                          <th className={N + GL}>Sao TB</th>
                          <th className={N}><span className="inline-flex items-center gap-1">Q<HelpTip side="below">Chất lượng (20%): Sao TB ÷ 5 × 100. Sao TB = tổng số sao lãnh đạo chấm khi duyệt hoàn thành ÷ số việc đã hoàn thành.</HelpTip></span></th>
                          <th className={N + GL}>Việc đã xong</th>
                          <th className={N}>Việc trễ hạn</th>
                          <th className={N}>Tỷ lệ trễ</th>
                          <th className={N}><span className="inline-flex items-center gap-1">T<HelpTip side="below">Tiến độ (20%): (1 − Tỷ lệ trễ hạn) × 100. Tỷ lệ trễ hạn = số việc hoàn thành trễ ÷ số việc đã hoàn thành; dự án không tính trễ.</HelpTip></span></th>
                          <th className={N + GL}>60% × C</th>
                          <th className={N}>20% × Q</th>
                          <th className={N}>20% × T</th>
                          <th className={N + GL}>Điểm hiệu quả</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(res.rank || []).map((r) => (
                          <tr key={r.id} className="clickable" onClick={r.open}>
                            <td className={CC}><span className={r.rankCls}>{r.rank}</span></td>
                            <td className="whitespace-nowrap"><button className={ROW_BTN} type="button">{r.name}</button></td>
                            <td className={N + GL}>{r.c}</td>
                            <td className={N + GL}>{r.sao}</td>
                            <td className={N}>{r.q}</td>
                            <td className={N + GL}>{r.xong}</td>
                            <td className={N}>{r.tre}</td>
                            <td className={N}>{r.tyle}</td>
                            <td className={N}>{r.t}</td>
                            <td className={N + GL}>{r.c6}</td>
                            <td className={N}>{r.q2}</td>
                            <td className={N}>{r.t2}</td>
                            <td className={N + GL + ' font-semibold text-strong'}>{r.score}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ) : null}
            </>
          ) : null}
          {v.gd ? (
            <>
              <Toolbar>
                <SearchInput value={gd.q} onChange={gd.setQ} placeholder="Tìm đơn vị" label="Tìm đơn vị" width={260} />
                {(gd.sugs || []).map((k) => (
                  <button key={k.t} className={QCHIP + (k.on ? QCHIP_ON : QCHIP_OFF)} type="button" aria-pressed={k.on} onClick={k.pick}>{k.t}</button>
                ))}
                <span className="text-xs text-muted ml-1">Đang hiện {gd.shown} đơn vị</span>
                <span className="grow" />
                <span className="text-xs text-muted tabular-nums">Kỳ 01/01 – 31/12/2026</span>
              </Toolbar>
              <section className={PANEL} aria-label="Tổng hợp đơn vị">
                <table className="table small">
                  <thead>
                    <tr>
                      <th rowSpan={2} className="align-bottom">Đơn vị</th>
                      <th colSpan={4} className={CC + GL}>Công việc</th>
                      <th colSpan={4} className={CC + GL}>Dự án</th>
                    </tr>
                    <tr>
                      <th className={N + GL + ' w-18'}>Tổng</th>
                      <th className={N + ' w-20'}>Đang làm</th>
                      <th className={N + ' w-20'}>Quá hạn</th>
                      <th className={N + ' w-28'}>Hoàn thành</th>
                      <th className={N + GL + ' w-18'}>Tổng</th>
                      <th className={N + ' w-20'}>Đang làm</th>
                      <th className={N + ' w-20'}>Quá hạn</th>
                      <th className={N + ' w-28'}>Hoàn thành</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(gd.rows || []).map((u) => (
                      <tr key={u.id}>
                        <td style={css(u.pad)}>
                          <span className="flex items-center gap-1 min-w-0">
                            {u.hasTog ? (
                              <button className="icon-btn w-5 h-5 flex-none" type="button" onClick={u.tog} aria-label={u.togLabel} aria-expanded={u.isOpen}><Icon d={u.isOpen ? IC.chevD : IC.chevR} size={14} /></button>
                            ) : null}
                            <span className={u.nameCls}>{u.name}</span>
                            <span className="ml-1 font-mono text-xs text-muted">{u.code}</span>
                            {u.branch ? <span className="text-xs text-muted">· tổng nhánh</span> : null}
                          </span>
                        </td>
                        {(u.groups || []).map((gr, i_gr) => (
                          <Fragment key={i_gr}>
                            <td className={N + GL}>
                              {gr.isLink ? <a href="#/GvData" title="Mở danh sách chi tiết của phòng" className="font-medium">{gr.total}</a> : null}
                              {gr.isRoll ? <span className="font-semibold text-strong" title="Cộng các phòng bên dưới, bấm vào từng phòng để xem chi tiết">{gr.total}</span> : null}
                              {gr.isZero ? <span className="text-muted">0</span> : null}
                            </td>
                            <td className={N}>{gr.ip}</td>
                            <td className={gr.odCls}>{gr.od}</td>
                            <td className={N}>{gr.rate}</td>
                          </Fragment>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {gd.empty ? <EmptyState compact icon={IC.search} title={`Không có đơn vị nào khớp “${gd.q}”.`} /> : null}
              </section>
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
