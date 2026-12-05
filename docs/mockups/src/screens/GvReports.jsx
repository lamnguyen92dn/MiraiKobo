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
const noop = () => {};
const val = (e) => (e && e.target && typeof e.target.value === 'string') ? e.target.value : '';
const fold = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const n2 = (x) => x.toFixed(2).replace('.', ',');
const n1 = (x) => x.toFixed(1).replace('.', ',');
const thou = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pc = (a, b) => b ? n1(a / b * 100) + '%' : '—';

/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Nhóm chip; nút lọc dạng viên thuốc (FB_ON là đang chọn).
const CHIPS = 'flex gap-1.5 items-center flex-wrap';
const FB = 'inline-flex gap-1 items-center h-7 py-0 px-2.5 border rounded-full [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] cursor-pointer whitespace-nowrap';
const FB_OFF = ' bg-white border-line-strong text-fg [font-weight:inherit]';
const FB_ON = ' bg-[#e8edf8] border-[#c9d3ea] text-primary font-semibold';
// Thẻ báo cáo trong danh mục; IT_ON là đang chọn.
const IT = 'flex flex-col gap-1.5 items-start rounded-xl [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left cursor-pointer min-w-0';
const IT_OFF = ' py-2.25 px-2.75 border-[1.5px] border-line bg-white hover:border-[#b9c6e4]';
const IT_ON = ' py-[8.5px] px-[10.5px] border-2 border-primary bg-[#f7f9fd]';
// Ô màu chú giải (màu đặt riêng).
const SW = 'inline-block w-2.5 h-2.5 rounded-[3px] mr-1 align-[-1px]';
// Thanh xếp chồng (chiều cao đặt riêng) và đoạn của nó.
const STACK = 'flex rounded-full overflow-hidden bg-[#eef0f3]';
const STACK_I = 'block h-full';
// Dòng chỉ số có thanh nhỏ (cột đặt riêng): số và phần trăm căn phải.
const LI = 'grid gap-2.5 items-center text-[13px] py-1.25 px-0 border-b border-b-[#f1f2f5] last:border-b-0';
const LI_B = 'text-right text-strong tabular-nums';
const LI_P = 'muted text-right tabular-nums text-[12.5px]';
const MINI = 'h-2 rounded-full bg-[#eef0f3] overflow-hidden';
const MINI_I = 'block h-full rounded-full bg-primary';
// Hàng của các bảng dạng lưới (cột đặt riêng từng bảng).
const ROW = 'grid items-center text-[13px] border-b border-b-[#f1f2f5] min-w-0';
const ROW_H = ROW + ' bg-[#f9fafb]';
const ROW_F = 'grid items-center text-[13px] border-b-0 min-w-0 bg-[#f9fafb]';
const ROW_CLICK = ' cursor-pointer hover:bg-[#fafbfc]';
// Ô của hàng: TH tiêu đề, TD dữ liệu, TF dòng tổng; N số căn phải, CC căn giữa, BAD số xấu.
const TD = 'py-2 px-2.5 min-w-0 overflow-hidden';
const TH = TD + ' text-[#4b5563] font-medium text-[12px] leading-[1.3]';
const TF = TD + ' font-semibold text-strong';
const N = ' text-right tabular-nums';
const CC = ' text-center tabular-nums';
const BAD = ' text-[#a12a2a] font-semibold';
// Thẻ chỉ số: nhãn, giá trị, ghi chú; KPI_WHO là thẻ người đang xem.
const KPI_0 = 'border border-line rounded-[14px] bg-white py-3 px-4 flex min-w-0';
const KPI = KPI_0 + ' flex-col gap-px';
const KPI_WHO = KPI_0 + ' gap-3 items-center';
const KPI_B = 'text-strong font-semibold tabular-nums leading-[1.3]';
const KPI_S = 'text-muted text-[12.5px]';
// Thanh mức KNL: được giao (nền) và đã hoàn thành (đè lên).
const LVBAR_I = 'absolute left-0 top-0 bottom-0 rounded-md';
// Ô giải thích thành phần điểm.
const PART = 'border border-line rounded-xl py-2.5 px-3 text-[12.5px] text-[#4b5563] leading-[1.5]';
// Hạng; hạng nhất tô đậm.
const RANK = 'inline-flex w-6 h-6 rounded-full items-center justify-center font-bold text-[12px]';
/* ---------- Danh mục báo cáo ---------- */
const GROUPS = [['cv', 'Công việc'], ['bct', 'Báo cáo tuần'], ['da', 'Dự án'], ['dg', 'Đánh giá'], ['kq', 'Kết quả và đơn vị']];
const BK = { view: ['Danh sách', 'chip chip-info'], page: ['Tổng hợp', 'chip chip-ok'] };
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
const STC = { 'Hoàn thành': ['chip chip-ok', 'bg-[#0f6b4e]'], 'Đang thực hiện': ['chip chip-info', 'bg-primary'], 'Chờ duyệt': ['chip chip-info', 'bg-[#7d97cf]'], 'Chờ duyệt hoàn thành': ['chip chip-warn', 'bg-[#d18a1c]'], 'Nháp': ['chip chip-plain', 'bg-[#9aa1ad]'], 'Đã hủy': ['chip chip-plain', 'bg-[#d5d9e0]'] };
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
const MIXC = { 'P1': 'bg-primary', 'P2+': 'bg-[#7d97cf]', 'P2': 'bg-[#5aa98a]', 'P2-': 'bg-[#d18a1c]', 'P3+': 'bg-[#9aa1ad]' };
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
    q, setQ: (e) => set({ q: val(e) }), hasQ: !!q, clearQ: () => set({ q: '' }),
    count: shownR.length + ' / ' + REPORTS.length + ' báo cáo',
    sugs: SUGS.map((t) => ({ t, cls: FB + (q === t ? FB_ON : FB_OFF), pick: () => set({ q: q === t ? '' : t }) })),
    groups: [['all', 'Tất cả']].concat(GROUPS).map(([id, label]) => ({ label, n: id === 'all' ? hits.length : hits.filter((r) => r.grp === id).length, cls: FB + (id === grp ? FB_ON : FB_OFF), pick: () => set({ grp: id }) })),
    empty: shownR.length === 0,
    sections: GROUPS.map(([id, label]) => {
      const items = shownR.filter((r) => r.grp === id);
      return { label, n: items.length, items: items.map((r) => ({ name: r.name, bLabel: BK[r.b][0], bChip: BK[r.b][1], eLabel: eLabel(r), eChip: r.ex ? 'chip chip-plain' : 'chip chip-warn', cls: IT + (r.id === S.id ? IT_ON : IT_OFF), pick: () => set({ rpt: r.id }) })) };
    }).filter((x) => x.n > 0)
  };
  const sel = {
    grp: GROUPS.find((g) => g[0] === S.grp)[1], name: S.name, bLabel: BK[S.b][0], bChip: BK[S.b][1], eLabel: eLabel(S), eChip: S.ex ? 'chip chip-plain' : 'chip chip-warn',
    kv: [{ k: 'Mô tả', v: S.desc }, { k: 'Nguồn dữ liệu', v: S.src }, { k: 'Dữ liệu từ gói', v: PKG[S.id] || PKG_G[S.grp] }, { k: 'Bộ lọc', v: S.filters }, { k: 'Cột', v: S.cols }, { k: 'Người xem', v: S.who }, { k: 'Mã báo cáo', v: S.code }],
    hasNote: !!S.note, note: S.note,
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
    dept: role === 'gd' ? 'Phòng Tổng hợp ▾' : 'Phòng Tổng hợp',
    periods: [['q4', 'Quý 4/2026'], ['year', 'Năm 2026']].map(([id, label]) => ({ label, on: id === per, cls: id === per ? 'on' : '', pick: () => set({ per: id }) })),
    range: D.range, total,
    exp: () => set({ exps: { ...exps, [per]: true }, toast: 'Đã tạo ' + D.file + ' · tệp giữ 7 ngày ở Lịch sử xuất.' }),
    exported: !!exps[per], file: D.file, fileNote: '2 trang tính: Trạng thái (6 dòng), Nhân sự (4 dòng) · tệp giữ 7 ngày',
    stack: D.status.filter((r) => r[1] > 0).map(([l, n]) => ({ t: l + ': ' + n, cls: STC[l][1], st: 'width: ' + (n / total * 100).toFixed(2) + '%' })),
    status: D.status.map(([l, n]) => ({ l, n, chip: STC[l][0], p: pc(n, total), st: 'width: ' + (n / total * 100).toFixed(1) + '%' })),
    openN,
    due: DUE.map(([l, n]) => ({ l, n, chip: DUEC[l], p: pc(n, openN), st: 'width: ' + (n / openN * 100).toFixed(1) + '%' })).concat([{ l: 'Hoàn thành muộn', n: D.late, chip: DUEC['Hoàn thành muộn'], p: pc(D.late, doneN), st: 'width: ' + (D.late / doneN * 100).toFixed(1) + '%' }]),
    people: D.people.map(([name, r, ct, ph, dth, ht, qh, sh, khac]) => ({ name, role: r, ct, ph, dth, ht, qh, sh, khac, qhCls: TD + N + (qh ? BAD : ''), share: pc(ct, total), st: 'width: ' + (ct / total * 100).toFixed(1) + '%' })),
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
    modes: [['phong', 'Thống kê phòng'], ['canhan', 'Thống kê cá nhân'], ['hieuqua', 'Hiệu quả công việc']].map(([id, label]) => ({ label, on: id === rv, cls: id === rv ? 'on' : '', pick: () => set({ rv: id }) })),
    kys: [['Tháng này', false, 'Tháng 12/2026'], ['Quý này', false, 'Quý 4/2026'], ['6 tháng', true, 'Chu kỳ xét thi đua 6 tháng'], ['Năm nay', false, 'Năm 2026']].map(([label, on, tip]) => ({ label, cls: FB + (on ? FB_ON : FB_OFF), tip })),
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
        cells: LVLS.map((l) => { const v = p.lv[l]; return { v: v ? n1(v[0] / PH[l][0] * 100) : '–', cls: TD + CC + (v ? '' : ' text-[#9aa1ad]') }; })
      }))
    },
    listN: PEOPLE.length + ' người có việc',
    list: PEOPLE.map((p) => ({ ini: p.ini, name: p.name, role: p.role, knl: p.knl, pi: n2(p.pi), cls: p.id === P.id ? 'on' : '', pick: () => set({ pid: p.id }) })),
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
      rank: i + 1, rankCls: RANK + (i === 0 ? ' bg-primary text-white' : ' bg-[#eef0f3] text-[#4b5563]'), name: r.p.name, c: n2(r.c), sao: n2(r.sao), q: n2(r.qv), xong: r.p.xong, tre: r.p.late, tyle: n2(r.tyle) + '%', t: n2(r.tv),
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
    return { total: r[0], ip: r[1], od: r[2], odCls: TD + N + (r[2] > 0 ? BAD : ''), rate: r[0] ? r[3] + ' · ' + Math.round(r[3] / r[0] * 100) + '%' : '—', isLink: r[0] > 0 && !isRollRow, isRoll: r[0] > 0 && isRollRow, isZero: r[0] === 0 };
  };
  const gd = {
    q: gq, setQ: (e) => set({ gq: val(e) }),
    sugs: ['Kỹ thuật', 'Hành chính'].map((t) => ({ t, cls: FB + (gq === t ? FB_ON : FB_OFF), pick: () => set({ gq: gq === t ? '' : t }) })),
    shown: gdRows.length, empty: gdRows.length === 0,
    rows: gdRows.map((u) => {
      const hasKids = kids(u.id).length > 0;
      const isOpen = !!openSet[u.id];
      return {
        name: u.name, meta: u.code + (hasKids ? ' · tổng nhánh' : ''), nameCls: hasKids ? 'font-semibold text-strong' : '',
        pad: 'padding-left: ' + (10 + depthOf(u) * 22 + (hasKids && !fg ? 0 : 20)) + 'px;',
        hasTog: hasKids && !fg, arrow: isOpen ? '▾' : '▸', togLabel: isOpen ? 'Thu gọn' : 'Mở rộng', tog: () => set({ gdOpen: { ...openSet, [u.id]: !isOpen } }),
        groups: [grpCell(u, 't'), grpCell(u, 'p')]
      };
    })
  };
  
  /* ---- khung chung ---- */
  const TABS = [['catalog', 'Danh mục báo cáo'], ['sample', 'Tình hình công việc'], ['result', 'Kết quả công việc'], ['gd', 'Tổng hợp đơn vị']];
  const HEAD = {
    catalog: ['Giao việc › Báo cáo', 'Danh mục báo cáo', REPORTS.length + ' báo cáo về công việc, báo cáo tuần, dự án, đánh giá và kết quả.'],
    sample: ['Giao việc › Báo cáo › Tình hình công việc', 'Tình hình công việc', 'Cơ cấu theo trạng thái, tình trạng thời hạn và khối lượng theo nhân sự của Phòng Tổng hợp.'],
    result: ['Giao việc › Báo cáo › Kết quả công việc', 'Kết quả triển khai công việc', 'Kết quả theo Khung năng lực của phòng và từng cán bộ, tính trên công việc, dự án được giao trong kỳ; bảng xếp hạng hiệu quả xét thi đua 6 tháng.'],
    gd: ['Giao việc › Tổng hợp đơn vị', 'Tổng hợp đơn vị', 'Công việc và dự án của các đơn vị trong Công ty Demo, cộng dồn theo cây đơn vị.']
  }[tab];
  return {
    nav: gvNav(tab === 'gd' ? 'gvunit' : 'gvrpt', role),
    who: role === 'gd' ? WHO6.gd : role === 'cv' ? WHO6.cvTam : WHO6.ld,
    head: { eyebrow: HEAD[0], title: HEAD[1], sub: HEAD[2] },
    roles: [['ld', 'Lãnh đạo'], ['cv', 'Chuyên viên'], ['gd', 'Giám đốc']].map(([id, label]) => ({ label, on: id === role, cls: id === role ? 'on' : '', pick: () => set({ role: id }) })),
    tabs: TABS.filter(([id]) => id !== 'gd' || role === 'gd').map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => set({ tab: id }) })),
    toast: { show: !!s.toast, text: s.toast || '', close: () => set({ toast: '' }) },
    v: { catalog: tab === 'catalog', sample: tab === 'sample', result: tab === 'result', gd: tab === 'gd' },
    cat, sel, smp, res, gd
  };
}

export default function GvReports() {
  const { nav, who, head, roles, tabs, toast, v, cat, sel, smp, res, gd } = useGvReports();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="nav">
      <main className="content">
        <div className="page max-w-none gap-4">
          <header className="page-head">
            <div className="flex-[1_1_560px] min-w-0"><p className="eyebrow">{head.eyebrow}</p><h1>{head.title}</h1><p className="sub">{head.sub}</p></div>
            <span className="grow" />
            <div className="flex flex-col gap-1 items-end">
              <small className="text-[11.5px] text-muted">Xem trước với vai trò</small>
              <div className="segmented w-90 max-w-90" role="radiogroup" aria-label="Xem trước với vai trò">
                {(roles || []).map((r, i_r) => (
                  <button key={i_r} className={r.cls} type="button" role="radio" aria-checked={r.on} onClick={r.pick}>{r.label}</button>
                ))}
              </div>
            </div>
          </header>
          <div className="tabs" role="tablist" aria-label="Màn báo cáo">
            {(tabs || []).map((t, i_t) => (
              <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
            ))}
          </div>
          {toast.show ? (
            <div className="callout info" role="status">
              <span className="flex-1">{toast.text}</span>
              <button className="link min-h-5 text-[12.5px]" type="button" onClick={toast.close}>Ẩn</button>
            </div>
          ) : null}
          {v.catalog ? (
            <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
              <div className="flex flex-col gap-3 min-w-0">
                <div className="flex gap-2.5 items-center">
                  <label className="search flex-1">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                    </svg>
                    <input className="input" value={cat.q} onChange={cat.setQ} placeholder="Tìm theo tên, mã báo cáo hoặc nguồn dữ liệu" aria-label="Tìm báo cáo" />
                  </label>
                  <span className="small muted whitespace-nowrap">{cat.count}</span>
                </div>
                <div className={CHIPS}>
                  <span className="small muted">Tìm nhanh:</span>
                  {(cat.sugs || []).map((k, i_k) => (
                    <button key={i_k} className={k.cls} type="button" onClick={k.pick}>{k.t}</button>
                  ))}
                  {cat.hasQ ? (
                    <button className="link min-h-6 text-[12.5px]" type="button" onClick={cat.clearQ}>Xóa tìm</button>
                  ) : null}
                </div>
                <div className={CHIPS}>
                  <span className="small muted">Nhóm:</span>
                  {(cat.groups || []).map((g, i_g) => (
                    <button key={i_g} className={g.cls} type="button" onClick={g.pick}>{g.label} <span className="muted">{g.n}</span></button>
                  ))}
                </div>
                {cat.empty ? (
                  <div className="card p-7 text-center text-muted text-[13px]">Không có báo cáo nào khớp “{cat.q}”.</div>
                ) : null}
                {(cat.sections || []).map((sec, i_sec) => (
                  <div key={i_sec} className="flex flex-col gap-2">
                    <div className="text-[12px] font-bold tracking-[.04em] uppercase text-muted">{sec.label} · {sec.n}</div>
                    <div className="grid grid-cols-3 gap-2">
                      {(sec.items || []).map((r, i_r) => (
                        <button key={i_r} className={r.cls} type="button" onClick={r.pick} title={r.name}>
                          <b className="text-[13px] text-strong font-semibold leading-[1.3] w-full whitespace-nowrap overflow-hidden text-ellipsis">{r.name}</b>
                          <span className="flex gap-1 items-center flex-wrap"><span className={`${r.bChip} text-[11px] py-0 px-1.75`}>{r.bLabel}</span><span className={`${r.eChip} text-[11px] py-0 px-1.75`}>{r.eLabel}</span></span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <aside className="card flex flex-col gap-3 py-4 px-4.5 min-w-0" aria-label="Chi tiết báo cáo">
                <div><span className="small muted">{sel.grp}</span><h3 className="mt-0.5 mb-0 mx-0">{sel.name}</h3></div>
                <div className={CHIPS}><span className={sel.bChip}>{sel.bLabel}</span><span className={sel.eChip}>{sel.eLabel}</span></div>
                <dl className="flex flex-col gap-2.25 m-0">
                  {(sel.kv || []).map((x, i_x) => (
                    <div key={i_x} className="flex flex-col gap-px"><dt className="text-[12px] text-muted">{x.k}</dt><dd className="m-0 text-[13px] leading-[1.5] text-fg">{x.v}</dd></div>
                  ))}
                </dl>
                {sel.hasNote ? (
                  <div className="callout info"><span>{sel.note}</span></div>
                ) : null}
                {sel.isBtn ? (
                  <button className="btn sm primary" type="button" onClick={sel.open}>{sel.openLabel}</button>
                ) : null}
                {" "}
                {sel.isHref ? (
                  <a className="btn sm primary" href={sel.href}>{sel.openLabel}</a>
                ) : null}
                {" "}
                {sel.locked ? (
                  <>
                    <button className="btn sm primary opacity-50 cursor-not-allowed" type="button" title="Chỉ Giám đốc xem được báo cáo này">Mở báo cáo</button>
                    <span className="small muted">Chỉ Giám đốc xem được báo cáo này.</span>
                  </>
                ) : null}
              </aside>
            </div>
          ) : null}
          {v.sample ? (
            <>
              <div className="card flex gap-3 items-center flex-wrap py-3 px-4">
                <span className="flex gap-1.5 items-center text-[13px]"><span className="text-muted">Phòng ban</span><span className="h-8 border border-line-strong rounded-[10px] py-0 px-2.5 inline-flex items-center gap-1.5 bg-white text-[13px]">{smp.dept}</span></span>
                {" "}
                <span className="flex gap-1.5 items-center text-[13px]">
                  <span className="text-muted">Kỳ</span>
                  <span className="segmented two w-62.5 max-w-62.5" role="radiogroup" aria-label="Kỳ báo cáo">
                    {(smp.periods || []).map((p, i_p) => (
                      <button key={i_p} className={p.cls} type="button" role="radio" aria-checked={p.on} onClick={p.pick}>{p.label}</button>
                    ))}
                  </span>
                </span>
                {" "}
                <span className="small muted">{smp.range}</span>
                {" "}
                <span className="grow" />
                {" "}
                <button className="btn sm primary" type="button" onClick={smp.exp}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
                  </svg>
                  Xuất Excel
                </button>
              </div>
              {smp.exported ? (
                <div className="callout info">
                  <span className="flex-1"><b>{smp.file}</b> · {smp.fileNote}</span>
                  <button className="link min-h-5 text-[12.5px]" type="button">Tải về</button>
                </div>
              ) : null}
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 items-start">
                <div className="card flex flex-col gap-3 py-4 px-4.5 min-w-0">
                  <div className="row-between">
                    <h3 className="m-0 text-[15px]">Cơ cấu công việc theo trạng thái</h3>
                    <span className="small muted">Tổng <b className="text-strong">{smp.total}</b> việc</span>
                  </div>
                  <div className={STACK + ' h-3.5'}>
                    {(smp.stack || []).map((p, i_p) => (
                      <span key={i_p} className={`${STACK_I} ${p.cls}`} title={p.t} style={css(p.st)} />
                    ))}
                  </div>
                  <div>
                    {(smp.status || []).map((x, i_x) => (
                      <div key={i_x} className={LI + ' grid-cols-[170px_minmax(0,1fr)_44px_52px]'}>
                        <span><span className={x.chip}>{x.l}</span></span>
                        <span className={MINI}><span className={MINI_I} style={css(x.st)} /></span>
                        <b className={LI_B}>{x.n}</b>
                        <span className={LI_P}>{x.p}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="card flex flex-col gap-3 py-4 px-4.5 min-w-0">
                  <div className="row-between">
                    <h3 className="m-0 text-[15px]">Tình trạng thời hạn</h3>
                    <span className="small muted">{smp.openN} việc chưa xong</span>
                  </div>
                  <div>
                    {(smp.due || []).map((x, i_x) => (
                      <div key={i_x} className={LI + ' grid-cols-[170px_minmax(0,1fr)_44px_52px]'}>
                        <span><span className={x.chip}>{x.l}</span></span>
                        <span className={MINI}><span className={MINI_I} style={css(x.st)} /></span>
                        <b className={LI_B}>{x.n}</b>
                        <span className={LI_P}>{x.p}</span>
                      </div>
                    ))}
                  </div>
                  <p className="small muted m-0">“Hoàn thành muộn” tính trên việc đã hoàn thành trong kỳ.</p>
                </div>
              </div>
              <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                <div className="flex items-center gap-2 py-2.75 px-3.5 border-b border-b-line flex-wrap">
                  <span className="text-[14px] text-strong font-semibold">Khối lượng công việc theo nhân sự</span>
                  <span className="small muted">{smp.range}</span>
                  <span className="grow" />
                  <span className="flex gap-3 flex-wrap text-[12px] text-muted items-center"><span><i className={SW + ' bg-primary'} />Chủ trì</span></span>
                </div>
                <div className={`${ROW_H} grid-cols-[minmax(0,1.3fr)_76px_76px_104px_94px_76px_120px_64px_minmax(0,1fr)]`}>
                  <span className={TH}>Nhân sự</span>
                  <span className={TH + N}>Chủ trì</span>
                  <span className={TH + N}>Phối hợp</span>
                  <span className={TH + N}>Đang thực hiện</span>
                  <span className={TH + N}>Hoàn thành</span>
                  <span className={TH + N}>Quá hạn</span>
                  <span className={TH + N}>Sắp hết thời lượng</span>
                  <span className={TH + N}>Khác</span>
                  <span className={TH}>Tỷ trọng chủ trì</span>
                </div>
                {(smp.people || []).map((p, i_p) => (
                  <div key={i_p} className={`${ROW} grid-cols-[minmax(0,1.3fr)_76px_76px_104px_94px_76px_120px_64px_minmax(0,1fr)]`}>
                    <span className={TD}><b className="text-strong">{p.name}</b> <span className="small muted">{p.role}</span></span>
                    <span className={TD + N}>{p.ct}</span>
                    <span className={TD + N}>{p.ph}</span>
                    <span className={TD + N}>{p.dth}</span>
                    <span className={TD + N}>{p.ht}</span>
                    <span className={p.qhCls}>{p.qh}</span>
                    <span className={TD + N}>{p.sh}</span>
                    <span className={TD + N}>{p.khac}</span>
                    <span className={`${TD} flex gap-2 items-center`}>
                      <span className={MINI + ' flex-1'}><span className={MINI_I} style={css(p.st)} /></span>
                      <span className="small">{p.share}</span>
                    </span>
                  </div>
                ))}
                <div className={`${ROW_F} grid-cols-[minmax(0,1.3fr)_76px_76px_104px_94px_76px_120px_64px_minmax(0,1fr)]`}>
                  <span className={TF}>Phòng Tổng hợp</span>
                  <span className={TF + N}>{smp.sum.ct}</span>
                  <span className={TF + N}>{smp.sum.ph}</span>
                  <span className={TF + N}>{smp.sum.dth}</span>
                  <span className={TF + N}>{smp.sum.ht}</span>
                  <span className={TF + N}>{smp.sum.qh}</span>
                  <span className={TF + N}>{smp.sum.sh}</span>
                  <span className={TF + N}>{smp.sum.khac}</span>
                  <span className={`${TD} small muted`}>“Khác”: Chờ duyệt, Chờ duyệt hoàn thành, Nháp, Đã hủy</span>
                </div>
              </div>
            </>
          ) : null}
          {v.result ? (
            <>
              <div className="card flex gap-3 items-center flex-wrap py-3 px-4">
                <div className="segmented w-112.5 max-w-112.5" role="radiogroup" aria-label="Chế độ xem kết quả">
                  {(res.modes || []).map((m, i_m) => (
                    <button key={i_m} className={m.cls} type="button" role="radio" aria-checked={m.on} onClick={m.pick}>{m.label}</button>
                  ))}
                </div>
                <span className="grow" />
                {" "}
                <span className="h-8 border border-line-strong rounded-[10px] py-0 px-2.5 inline-flex items-center gap-1.5 bg-white text-[13px]" title="Phòng">Phòng Tổng hợp</span>
                {" "}
                <span className={CHIPS}>
                  {(res.kys || []).map((k, i_k) => (
                    <button key={i_k} className={k.cls} type="button" title={k.tip}>{k.label}</button>
                  ))}
                </span>
                {" "}
                <span className="small muted">01/07 – 31/12/2026</span>
              </div>
              {res.isPhong ? (
                <>
                  <div className="grid grid-cols-4 gap-3">
                    {(res.phong.kpis || []).map((k, i_k) => (
                      <div key={i_k} className={KPI}><small className={KPI_S}>{k.l}</small><b className={KPI_B + ' text-[22px]'}>{k.v}</b><small className={KPI_S}>{k.s}</small></div>
                    ))}
                  </div>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 items-start">
                    <div className="card flex flex-col gap-3 py-4 px-4.5 min-w-0">
                      <div className="row-between">
                        <h3 className="m-0 text-[15px]">Tình hình thực hiện các KNL</h3>
                        <span className="flex gap-3 flex-wrap text-[12px] text-muted items-center">
                          <span><i className={SW + ' bg-[#c9d6f0]'} />Được giao</span>
                          <span><i className={SW + ' bg-primary'} />Đã hoàn thành</span>
                        </span>
                      </div>
                      {(res.phong.levels || []).map((l, i_l) => (
                        <div key={i_l} className="grid grid-cols-[40px_minmax(0,1fr)_84px] gap-2.5 items-center text-[12.5px]">
                          <b className="text-strong">{l.lvl}</b>
                          <span className="relative h-3.5 rounded-md bg-[#eef0f3] overflow-hidden"><span className={LVBAR_I + ' bg-[#c9d6f0]'} style={css(l.gSt)} /><span className={LVBAR_I + ' bg-primary'} style={css(l.xSt)} /></span>
                          <span className="small muted text-right">{l.txt}</span>
                        </div>
                      ))}
                    </div>
                    <div className="card flex flex-col gap-3 py-4 px-4.5 min-w-0">
                      <h3 className="m-0 text-[15px]">Cơ cấu thực hiện KNL (thực tế giao)</h3>
                      <div className={STACK + ' h-4.5'}>
                        {(res.phong.mix || []).map((p, i_p) => (
                          <span key={i_p} className={`${STACK_I} ${p.cls}`} title={p.lvl} style={css(p.st)} />
                        ))}
                      </div>
                      <div>
                        {(res.phong.mix || []).map((p, i_p) => (
                          <div key={i_p} className={LI + ' grid-cols-[60px_minmax(0,1fr)_54px_60px]'}>
                            <span><i className={p.sw} /><b className="text-left text-strong tabular-nums">{p.lvl}</b></span>
                            <span className={MINI}><span className={MINI_I} style={css(p.st)} /></span>
                            <b className={LI_B}>{p.kl}</b>
                            <span className={LI_P}>{p.pct}</span>
                          </div>
                        ))}
                      </div>
                      <p className="small muted m-0">
                        Khối lượng công việc = tỷ trọng KNL × tỷ lệ tham gia; dự án chưa nghiệm thu tính theo tiến độ việc chi tiết đã duyệt.
                      </p>
                    </div>
                  </div>
                  <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                    <div className="flex items-center gap-2 py-2.75 px-3.5 border-b border-b-line flex-wrap">
                      <span className="text-[14px] text-strong font-semibold">Mức thực hiện các KNL và mức đóng góp của từng CBCNV</span>
                      <span className="grow" />
                      <span className="small muted">Ô = % khối lượng được giao so với cả phòng</span>
                    </div>
                    <div className={`${ROW_H} grid-cols-[150px_54px_56px_74px_72px_60px_64px_repeat(9,minmax(0,1fr))]`}>
                      <span className={TH}>Họ và tên</span>
                      <span className={TH + CC}>KNL</span>
                      <span className={TH + N}>Pi</span>
                      <span className={TH + N}>Tổng KL</span>
                      <span className={TH + N}>% hoàn thành</span>
                      <span className={TH + N}>Chủ trì</span>
                      <span className={TH + N}>Phối hợp</span>
                      {(res.lvls || []).map((l, i_l) => (
                        <span key={i_l} className={TH + CC}>{l}</span>
                      ))}
                    </div>
                    {(res.phong.matrix || []).map((m, i_m) => (
                      <div key={i_m} className={`${ROW}${ROW_CLICK} grid-cols-[150px_54px_56px_74px_72px_60px_64px_repeat(9,minmax(0,1fr))]`} onClick={m.open}>
                        <span className={TD}><b className="text-strong">{m.name}</b><span className="block text-[11.5px] text-[#9aa1ad]">{m.role}</span></span>
                        <span className={TD + CC}>{m.knl}</span>
                        <span className={TD + N}>{m.pi}</span>
                        <span className={TD + N}>{m.kl}</span>
                        <span className={TD + N}>{m.pct}</span>
                        <span className={TD + N}>{m.ct}</span>
                        <span className={TD + N}>{m.ph}</span>
                        {(m.cells || []).map((c, i_c) => (
                          <span key={i_c} className={c.cls}>{c.v}</span>
                        ))}
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
              {res.isCaNhan ? (
                <div className="grid-cols-[260px_minmax(0,1fr)] grid gap-4 items-start">
                  <aside className="card flex flex-col gap-3 py-4 px-4.5 min-w-0" aria-label="Danh sách CBCNV">
                    <div className="row-between"><span className="text-[14px] text-strong font-semibold">Danh sách CBCNV</span><span className="small muted">{res.listN}</span></div>
                    <ul className="mlist m-0">
                      {(res.list || []).map((p, i_p) => (
                        <li key={i_p}>
                          <button className={`${p.cls} py-2 px-2.5 items-center`} type="button" onClick={p.pick}>
                            <span className="avatar w-7.5 h-7.5 text-[11px]">{p.ini}</span>
                            <span className="ml-body"><b>{p.name}</b><small>{p.role}</small></span>
                            <span className="ml-auto text-right text-[12px]"><b>{p.knl}</b><br /><span className="muted">Pi {p.pi}</span></span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <p className="small muted m-0">KNL và Pi theo giai đoạn hiệu lực tại ngày cuối kỳ.</p>
                  </aside>
                  <div className="flex flex-col gap-3 min-w-0">
                    <div className="grid grid-cols-4 gap-3">
                      <div className={`who ${KPI_WHO}`}><span className="w-10.5 h-10.5 rounded-[50%] bg-primary text-white inline-flex items-center justify-center font-semibold text-[14px] flex-none">{res.p.ini}</span><div><b className={KPI_B + ' text-[15px]'}>{res.p.name}</b><br /><small className={KPI_S}>{res.p.role}</small></div></div>
                      {(res.p.kpis || []).map((k, i_k) => (
                        <div key={i_k} className={KPI}><small className={KPI_S}>{k.l}</small><b className={KPI_B + ' text-[22px]'}>{k.v}</b><small className={KPI_S}>{k.s}</small></div>
                      ))}
                    </div>
                    <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                      <div className="flex items-center gap-2 py-2.75 px-3.5 border-b border-b-line flex-wrap">
                        <span className="text-[14px] text-strong font-semibold">Chi tiết thực hiện theo KNL</span>
                        <span className="grow" />
                        <span className="small muted">Chỉ hiện mức có khối lượng</span>
                      </div>
                      <div className={`${ROW_H} grid-cols-[80px_repeat(5,minmax(0,1fr))]`}>
                        <span className={TH}>Mức KNL</span>
                        <span className={TH + N}>Được giao</span>
                        <span className={TH + N}>Đã hoàn thành</span>
                        <span className={TH + N}>% hoàn thành</span>
                        <span className={TH + N}>Đóng góp giao so với phòng</span>
                        <span className={TH + N}>Đóng góp hoàn thành so với phòng</span>
                      </div>
                      {(res.p.rows || []).map((r, i_r) => (
                        <div key={i_r} className={`${ROW} grid-cols-[80px_repeat(5,minmax(0,1fr))]`}>
                          <span className={TD}><span className="chip chip-plain">{r.lvl}</span></span>
                          <span className={TD + N}>{r.g}</span>
                          <span className={TD + N}>{r.x}</span>
                          <span className={TD + N}>{r.pct}</span>
                          <span className={TD + N}>{r.cg}</span>
                          <span className={TD + N}>{r.cx}</span>
                        </div>
                      ))}
                      <div className={`${ROW_F} grid-cols-[80px_repeat(5,minmax(0,1fr))]`}>
                        <span className={TF}>Tổng</span>
                        <span className={TF + N}>{res.p.tg}</span>
                        <span className={TF + N}>{res.p.tx}</span>
                        <span className={TF + N}>{res.p.tpct}</span>
                        <span className={TF + N}>{res.p.tcg}</span>
                        <span className={TF + N}>{res.p.tcx}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
              {res.isHieuQua ? (
                <>
                  <div className="card flex flex-col gap-3 py-4 px-4.5 min-w-0">
                    <div className="text-[17px] font-bold text-strong">Điểm hiệu quả = 60% × C + 20% × Q + 20% × T</div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className={PART}>
                        <b className="block text-strong text-[13.5px] mb-0.75">C · Đóng góp (60%)</b>
                        C = Σ [% khối lượng hoàn thành so với phòng tại từng mức KNL × hệ số mức]. Hệ số: {res.heSo}.
                      </div>
                      <div className={PART}>
                        <b className="block text-strong text-[13.5px] mb-0.75">Q · Chất lượng (20%)</b>
                        Q = Sao TB ÷ 5 × 100. Sao TB = tổng số sao lãnh đạo chấm khi duyệt hoàn thành ÷ số việc đã hoàn thành.
                      </div>
                      <div className={PART}>
                        <b className="block text-strong text-[13.5px] mb-0.75">T · Tiến độ (20%)</b>
                        T = (1 − Tỷ lệ trễ hạn) × 100. Tỷ lệ trễ hạn = số việc hoàn thành trễ ÷ số việc đã hoàn thành; dự án không tính trễ.
                      </div>
                    </div>
                  </div>
                  <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                    <div className="flex items-center gap-2 py-2.75 px-3.5 border-b border-b-line flex-wrap">
                      <span className="text-[14px] text-strong font-semibold">Bảng tính và xếp hạng · Phòng Tổng hợp · 01/07 – 31/12/2026</span>
                      <span className="grow" />
                      <span className="small muted">Không gồm Lãnh đạo phòng</span>
                      <button className="btn sm" type="button" onClick={res.exp}>{res.expLabel}</button>
                    </div>
                    <div className={`${ROW_H} grid-cols-[52px_minmax(0,1.3fr)_repeat(11,minmax(0,1fr))]`}>
                      <span className={TH + CC}>Hạng</span>
                      <span className={TH}>Cá nhân</span>
                      <span className={`${TH}${N} border-l border-l-line`}>C</span>
                      <span className={`${TH}${N} border-l border-l-line`}>Sao TB</span>
                      <span className={TH + N}>Q</span>
                      <span className={`${TH}${N} border-l border-l-line`}>Việc đã xong</span>
                      <span className={TH + N}>Việc trễ hạn</span>
                      <span className={TH + N}>Tỷ lệ trễ</span>
                      <span className={TH + N}>T</span>
                      <span className={`${TH}${N} border-l border-l-line`}>60% × C</span>
                      <span className={TH + N}>20% × Q</span>
                      <span className={TH + N}>20% × T</span>
                      <span className={`${TH}${N} border-l border-l-line`}>Điểm hiệu quả</span>
                    </div>
                    {(res.rank || []).map((r, i_r) => (
                      <div key={i_r} className={`${ROW}${ROW_CLICK} grid-cols-[52px_minmax(0,1.3fr)_repeat(11,minmax(0,1fr))]`} onClick={r.open}>
                        <span className={TD + CC}><span className={r.rankCls}>{r.rank}</span></span>
                        <span className={TD}><b className="text-strong">{r.name}</b></span>
                        <span className={`${TD}${N} border-l border-l-line`}>{r.c}</span>
                        <span className={`${TD}${N} border-l border-l-line`}>{r.sao}</span>
                        <span className={TD + N}>{r.q}</span>
                        <span className={`${TD}${N} border-l border-l-line`}>{r.xong}</span>
                        <span className={TD + N}>{r.tre}</span>
                        <span className={TD + N}>{r.tyle}</span>
                        <span className={TD + N}>{r.t}</span>
                        <span className={`${TD}${N} border-l border-l-line`}>{r.c6}</span>
                        <span className={TD + N}>{r.q2}</span>
                        <span className={TD + N}>{r.t2}</span>
                        <span className={`${TD}${N} border-l border-l-line`}><span className="font-bold text-primary">{r.score}</span></span>
                      </div>
                    ))}
                    <div className="flex flex-col gap-0.75 text-[12px] text-muted py-2.5 px-3.5">
                      <span>
                        * “% khối lượng hoàn thành so với phòng”: công việc tính khi lãnh đạo đã duyệt hoàn thành; dự án chưa nghiệm thu tính theo tiến độ.
                      </span>
                      <span>* Trễ hạn: ngày gửi yêu cầu hoàn thành được duyệt muộn hơn hạn (hạn đã gồm gia hạn được duyệt).</span>
                      <span>* “Không xếp hạng” khi chưa có việc hoàn thành được chấm sao, không có nghĩa là 0 điểm.</span>
                    </div>
                  </div>
                </>
              ) : null}
            </>
          ) : null}
          {v.gd ? (
            <>
              <div className="card flex gap-3 items-center flex-wrap py-3 px-4">
                <label className="search flex-[0_1_320px]">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                  </svg>
                  <input className="input" value={gd.q} onChange={gd.setQ} placeholder="Tìm đơn vị" aria-label="Tìm đơn vị" />
                </label>
                {" "}
                <span className={CHIPS}>
                  {(gd.sugs || []).map((k, i_k) => (
                    <button key={i_k} className={k.cls} type="button" onClick={k.pick}>{k.t}</button>
                  ))}
                </span>
                {" "}
                <span className="small muted">Đang hiện {gd.shown} đơn vị</span>
                {" "}
                <span className="grow" />
                {" "}
                <span className="small muted">Kỳ 01/01/2026 — 31/12/2026</span>
              </div>
              <div className="border border-line rounded-[14px] bg-white overflow-hidden min-w-0">
                <div className={`${ROW_H} grid-cols-[minmax(0,1fr)_322px_322px]`}><span className={TH}>Đơn vị</span><span className={`${TH}${CC} border-l border-l-line`}>Công việc</span><span className={`${TH}${CC} border-l border-l-line`}>Dự án</span></div>
                <div className={`${ROW_H} grid-cols-[minmax(0,1fr)_70px_76px_72px_104px_70px_76px_72px_104px]`}>
                  <span className={TH} />
                  <span className={`${TH}${N} border-l border-l-line`}>Tổng</span>
                  <span className={TH + N}>Đang làm</span>
                  <span className={TH + N}>Quá hạn</span>
                  <span className={TH + N}>Hoàn thành</span>
                  <span className={`${TH}${N} border-l border-l-line`}>Tổng</span>
                  <span className={TH + N}>Đang làm</span>
                  <span className={TH + N}>Quá hạn</span>
                  <span className={TH + N}>Hoàn thành</span>
                </div>
                {(gd.rows || []).map((u, i_u) => (
                  <div key={i_u} className={`${ROW} grid-cols-[minmax(0,1fr)_70px_76px_72px_104px_70px_76px_72px_104px]`}>
                    <span className={TD} style={css(u.pad)}>
                      {u.hasTog ? (
                        <button className="w-5 h-5 border-0 bg-transparent cursor-pointer text-[#4b5563] p-0 text-[14px]" type="button" onClick={u.tog} aria-label={u.togLabel}>{u.arrow}</button>
                      ) : null}
                      <span className={u.nameCls}>{u.name}</span>
                      <span className="block text-[11.5px] text-[#9aa1ad]">{u.meta}</span>
                    </span>
                    {" "}
                    {(u.groups || []).map((gr, i_gr) => (
                      <Fragment key={i_gr}>
                        <span className={`${TD}${N} border-l border-l-line`}>
                          {gr.isLink ? (
                            <a href="#/GvData" title="Mở danh sách chi tiết của phòng"><b>{gr.total}</b></a>
                          ) : null}
                          {gr.isRoll ? (
                            <span className="font-semibold text-strong" title="Cộng các phòng bên dưới, bấm vào từng phòng để xem chi tiết">{gr.total}</span>
                          ) : null}
                          {gr.isZero ? (
                            <span className="text-[#9aa1ad]">0</span>
                          ) : null}
                        </span>
                        <span className={TD + N}>{gr.ip}</span>
                        <span className={gr.odCls}>{gr.od}</span>
                        <span className={TD + N}>{gr.rate}</span>
                      </Fragment>
                    ))}
                  </div>
                ))}
                {gd.empty ? (
                  <div className="p-7 text-center text-muted text-[13px]">Không có đơn vị nào khớp “{gd.q}”.</div>
                ) : null}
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
