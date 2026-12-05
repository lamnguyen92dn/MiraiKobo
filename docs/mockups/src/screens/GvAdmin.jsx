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
const INI = { 'Phạm Thu Hà': 'PH', 'Đỗ Văn Long': 'ĐL', 'Lê Minh Tâm': 'LT', 'Nguyễn Văn An': 'NA', 'Vũ Thị Lan': 'VL', 'Trần Quốc Bảo': 'TB', 'Trần Minh Quân': 'TQ', 'Hoàng Gia Huy': 'HH', 'Hệ thống': 'HT' };
/* ---------- Lớp Tailwind dùng chung trong màn ---------- */
// Đầu bảng (tiêu đề, nút) phía trên các hàng.
const TH = 'flex gap-2.5 items-center justify-between pt-3 pb-2.5 px-3.5 flex-wrap';
// Hàng bảng (cột đặt riêng, COLS): ROW_H là hàng tiêu đề. rowCls cho hàng dữ liệu: btn hàng bấm được, on đang chọn, dim mờ.
const ROW = 'grid gap-2 items-center py-2 px-3.5 border-t border-t-line w-full text-left [&>span]:min-w-0';
const ROW_H = ROW + ' bg-[#fbfbfc] text-muted text-[12px] font-semibold min-h-8.5';
const ON = ' bg-[#f2f5fc] [box-shadow:inset_3px_0_0_#1746a2]';
const rowCls = (cols, btn, on, dim) => ROW + ' text-[13px] min-h-10.5 ' + cols
  + (btn ? ' border-0 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] cursor-pointer' + (on ? '' : ' bg-transparent hover:bg-[#f7f8fa]') : '')
  + (on ? ON : '') + (dim ? ' text-[#9aa1ad]' : ' text-inherit');
const COLS = {
  fld: 'grid-cols-[128px_minmax(0,1fr)_84px_62px_90px]', k: 'grid-cols-[50px_minmax(0,1fr)_70px_56px_96px]', knl: 'grid-cols-[58px_minmax(0,1fr)_120px]',
  pi: 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_56px_96px_96px_92px]', u: 'grid-cols-[minmax(0,1fr)_96px_120px]', kdv: 'grid-cols-[170px_minmax(0,1fr)_minmax(0,1fr)]',
  sync: 'grid-cols-[minmax(0,1fr)_92px_48px_48px_36px]'
};
// Số căn phải trong hàng bảng.
const NUM = 'text-right tabular-nums';
// Người: ảnh đại diện và tên, cắt bớt chữ khi hẹp.
const WHO = 'flex items-center gap-2 min-w-0 [&_span]:overflow-hidden [&_span]:text-ellipsis [&_span]:whitespace-nowrap';
// Mục menu quản trị; MI_ON là mục đang mở.
const MI = 'flex flex-col gap-px w-full py-1.75 px-2.25 border-0 rounded-[9px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13px] text-left cursor-pointer';
const MI_OFF = ' bg-transparent text-fg [font-weight:inherit] hover:bg-[#f5f6f8]';
const MI_ON = ' bg-[#f2f5fc] text-primary font-semibold';
// Mục danh sách loại công việc.
const LI = 'flex flex-col gap-0.75 w-full py-2.5 px-3.5 border-0 border-t border-t-line [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-left cursor-pointer text-inherit';
// Nút trạng thái trường mở rộng.
const TG = 'border border-line-strong rounded-full py-px px-2.25 [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[12px] cursor-pointer';
// Ô nhập giả trên biểu mẫu xem trước (IN_PV) và điều kiện hiện trường.
const IN = 'border border-[#d6dae1] rounded-[10px] bg-white py-1.75 px-2.75 text-[13px] flex gap-1.5 flex-wrap';
const IN_PV = IN + ' min-h-9 items-center';
const COND = 'text-[11.5px] rounded-md py-px px-1.75 self-start';
// Nút chọn người nhận bàn giao.
const PK = 'rounded-[10px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13px] cursor-pointer';
// Bước của quy trình: số thứ tự đổi màu theo STEP_T.
const STEP = 'grid grid-cols-[26px_minmax(0,1fr)] gap-2.5 py-1.75 px-0 text-[13px] leading-[1.45] relative';
const STEP_I = 'w-5.5 h-5.5 rounded-full not-italic text-[11.5px] font-bold inline-flex items-center justify-center';
const STEP_T = { '': ' bg-[#e8edf8] text-primary', ok: ' bg-[#e3f4ec] text-[#0f6b4e]', wait: ' bg-[#fdf1dc] text-[#8a5300]' };
// Ô vai trò gói theo đơn vị (bấm để đổi): màu theo giá trị, viền theo giá trị hoặc báo lỗi.
const ROLE = 'h-7 rounded-lg border [font-family:inherit] [font-style:inherit] leading-[inherit] text-[11.5px] cursor-pointer py-0 px-2 text-left whitespace-nowrap overflow-hidden text-ellipsis';
const ROLE_V = { inh: ' bg-white text-muted border-dashed font-medium', use: ' bg-[#e3f4ec] text-[#0f6b4e] font-semibold', mgr: ' bg-[#e8edf8] text-primary font-semibold', off: ' bg-[#fde7e7] text-[#a12a2a] font-semibold' };
const ROLE_BD = { inh: ' border-line-strong', use: ' border-[#c9e7d8]', mgr: ' border-[#c9d6f0]', off: ' border-[#f3c9c9]' };
const ROLE_ERR = ' border-[#fb2c36] [box-shadow:0_0_0_2px_#fef2f2]';
// Giá trị hiệu lực của gói.
const EFF_B = { use: 'font-semibold text-[#0f6b4e]', mgr: 'font-semibold text-primary', off: 'font-semibold text-[#a12a2a]', err: 'font-semibold text-error' };
// Nút chọn dạng viên thuốc (đơn vị, kênh, bộ lọc); CC_ON là đang chọn.
const CC = 'border rounded-full py-px px-2.25 [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12px] cursor-pointer';
const CC_OFF = ' border-line-strong bg-white text-[#4b5563] [font-weight:inherit]';
const CC_ON = ' bg-[#e8edf8] border-[#c9d6f0] text-primary font-semibold';
// Dòng nhãn và giá trị.
const LN = 'grid grid-cols-[128px_minmax(0,1fr)] gap-2 text-[13px] items-baseline';
// Chấm tròn 9px (màu đặt riêng).
const DOT = 'w-2.25 h-2.25 rounded-full inline-block';
// Ô một chữ số của mã liên kết.
const OTP = 'w-7.5 h-9.5 border border-[#c9d6f0] bg-[#f7f9fd] rounded-lg inline-flex items-center justify-center text-[18px] font-bold text-primary tabular-nums';
// Khung trang đăng nhập xem trước và biểu trưng.
const LC = 'w-95 max-w-full bg-white border border-line-strong rounded-2xl p-6 flex flex-col gap-3 [box-shadow:0_8px_24px_rgb(16_24_40_/_.06)]';
const MK = 'w-8.5 h-8.5 rounded-[10px] bg-primary text-white font-bold inline-flex items-center justify-center';
const seg = (opts, cur, pick) => opts.map(([id, label]) => ({ label, on: cur === id, cls: cur === id ? 'on' : '', pick: () => pick(id) }));
const MENU = [
  { label: 'Danh mục', items: [['loai', 'Phân loại công việc'], ['k', 'Tiêu chí Điểm K'], ['knl', 'Danh mục KNL'], ['knlcn', 'KNL cá nhân']] },
  { label: 'Người dùng & đơn vị', items: [['user', 'Người dùng & phân quyền'], ['tn', 'Tính năng theo đơn vị']] },
  { label: 'Kênh nhắn tin', items: [['kenh', 'Nhắn tin & kênh theo đơn vị']] },
  { label: 'Hệ thống', items: [['vh', 'Vận hành hệ thống'], ['sso', 'Đăng nhập SSO & Chưa phân quyền']] }
];
const SECS = {
  loai: { group: 'Danh mục', title: 'Phân loại công việc', sub: 'Loại công việc và các trường mở rộng riêng của từng loại.' },
  k: { group: 'Danh mục', title: 'Tiêu chí Điểm K', sub: '33 tiêu chí thưởng và phạt dùng khi lập hồ sơ K tháng; tổng điểm của một tiêu chí trên một công việc trong kỳ không vượt điểm tối đa.' },
  knl: { group: 'Danh mục', title: 'Danh mục KNL', sub: 'Khung năng lực có hiệu lực theo thời gian và 9 mức đánh giá.' },
  knlcn: { group: 'Danh mục', title: 'KNL cá nhân', sub: 'Hệ số Pi của từng người theo từng KNL, chia giai đoạn. Thêm giai đoạn mới thì giai đoạn cũ tự đóng.' },
  user: { group: 'Người dùng & đơn vị', title: 'Người dùng & phân quyền', sub: 'Vai trò nghiệp vụ, quyền quản trị và đơn vị công tác theo thời gian. Chuyển phòng khi còn việc dở thì gửi hồ sơ Bàn giao khi chuyển phòng.' },
  tn: { group: 'Người dùng & đơn vị', title: 'Tính năng theo đơn vị', sub: 'Giao các gói của Bộ Giao việc cho từng đơn vị: Kế thừa, Sử dụng, Quản lý hoặc Ẩn.' },
  kenh: { group: 'Kênh nhắn tin', title: 'Nhắn tin & kênh theo đơn vị', sub: 'Kênh eOffice và Zalo đi qua máy chủ đã khai; mỗi đơn vị chọn kênh gửi, có kế thừa; liên kết Zalo từng người và nhật ký gửi.' },
  vh: { group: 'Hệ thống', title: 'Vận hành hệ thống', sub: 'Đồng bộ eOffice/HRM, nhật ký thao tác, nhật ký lỗi và tình trạng hệ thống.' },
  sso: { group: 'Hệ thống', title: 'Đăng nhập SSO & Chưa phân quyền', sub: 'Đăng nhập qua SSO của công ty; tài khoản nội bộ chỉ dùng khi sự cố. Người đăng nhập được nhưng chưa có quyền sẽ thấy trang Chưa phân quyền.' }
};
const LOAI = [
  { code: 'CV_TX', name: 'Công việc thường xuyên', req: false, scope: 'Tất cả', on: true, fields: [] },
  { code: 'BAO_CAO', name: 'Lập báo cáo', req: true, scope: 'Công việc', on: true, fields: [['ky_bao_cao', 'Kỳ báo cáo', 'Chọn 1', ['Tháng', 'Quý', 'Năm'], true], ['noi_nhan', 'Nơi nhận', 'Chọn nhiều', ['Giám đốc', 'Phòng Kế hoạch', 'Cấp trên'], false], ['han_nop_cap_tren', 'Hạn nộp cấp trên', 'Ngày', [], true]] },
  { code: 'HOI_NGHI', name: 'Tổ chức hội nghị, sự kiện', req: true, scope: 'Tất cả', on: true, fields: [['so_dai_bieu', 'Số đại biểu dự kiến', 'Số', [], true], ['dia_diem', 'Địa điểm', 'Chữ', [], true], ['ngay_to_chuc', 'Ngày tổ chức', 'Ngày', [], true], ['hinh_thuc', 'Hình thức', 'Chọn 1', ['Trực tiếp', 'Trực tuyến', 'Kết hợp'], false], ['co_khach_ngoai', 'Có khách mời ngoài đơn vị', 'Đúng/Sai', [], false]] },
  { code: 'VAN_BAN', name: 'Soạn thảo văn bản, quy chế', req: false, scope: 'Công việc', on: true, fields: [['loai_van_ban', 'Loại văn bản', 'Chọn 1', ['Quy chế', 'Quy định', 'Hướng dẫn', 'Công văn'], true], ['can_lay_y_kien', 'Cần lấy ý kiến các phòng', 'Đúng/Sai', [], false]] },
  { code: 'MUA_SAM', name: 'Dự án đầu tư, mua sắm', req: true, scope: 'Dự án', on: true, fields: [['tong_muc', 'Tổng mức đầu tư (triệu đồng)', 'Số', [], true], ['nguon_von', 'Nguồn vốn', 'Chọn 1', ['Đầu tư phát triển', 'Sửa chữa thường xuyên', 'Khác'], true], ['so_qd', 'Số quyết định phê duyệt', 'Chữ', [], false]] },
  { code: 'KHAO_SAT', name: 'Khảo sát, lấy ý kiến', req: false, scope: 'Công việc', on: false, fields: [['doi_tuong', 'Đối tượng khảo sát', 'Chọn nhiều', ['Cán bộ', 'Khách hàng', 'Đối tác'], false]] }
];
const FSTOP0 = { co_khach_ngoai: true };
const PH = { 'Số': '0', 'Chữ': 'Nhập nội dung', 'Ngày': 'dd/mm/yyyy', 'Đúng/Sai': 'Không', 'Chọn 1': '', 'Chọn nhiều': '' };
const KC = [
  ['K01', 'Hoàn thành công việc đúng hạn', 'th', 2, 'K cá nhân', true, 'Công việc hoàn thành trong hạn, không phải gia hạn.', 214],
  ['K03', 'Nộp đủ báo cáo tuần trong tháng', 'th', 1, 'K cá nhân', true, 'Không thiếu tuần nào trong tháng.', 402],
  ['K07', 'Hoàn thành trước hạn', 'th', 3, 'Cả hai', true, 'Hoàn thành sớm từ 5 ngày làm việc trở lên so với hạn.', 61],
  ['K09', 'Phòng hoàn thành 100% việc trọng tâm', 'th', 4, 'K phòng', true, 'Mọi công việc trọng tâm của phòng trong tháng đều hoàn thành.', 18],
  ['K12', 'Sáng kiến được áp dụng', 'th', 5, 'K cá nhân', true, 'Sáng kiến cải tiến được áp dụng vào công việc của phòng trong tháng.', 9],
  ['K16', 'Tham gia phong trào thi đua', 'th', 1, 'K cá nhân', false, 'Đã vô hiệu hóa từ 01/07/2026, gộp vào K12.', 140],
  ['K21', 'Trễ hạn không báo cáo', 'ph', 2, 'Cả hai', true, 'Công việc quá hạn mà Chủ trì không báo cáo lý do hoặc xin gia hạn.', 77],
  ['K24', 'Thiếu báo cáo tuần', 'ph', 1, 'K cá nhân', true, 'Mỗi tuần không nộp báo cáo tuần.', 35],
  ['K27', 'Hồ sơ bị trả lại do sai sót', 'ph', 1, 'K cá nhân', true, 'Hồ sơ bị trả lại vì sai sót nội dung.', 22],
  ['K33', 'Phòng không đạt chỉ tiêu quý', 'ph', 5, 'K phòng', true, 'Chỉ áp dụng ở tháng cuối quý.', 3]
];
const KNL = [
  ['KNL01', 'Tổng hợp – báo cáo', 'Tổng hợp số liệu, lập báo cáo định kỳ và đột xuất.', '01/01/2024', 41],
  ['KNL02', 'Hành chính – văn thư', 'Quản lý văn bản đến, đi; soạn thảo văn bản hành chính.', '01/01/2024', 26],
  ['KNL03', 'An toàn lao động', 'Kiểm tra, báo cáo an toàn vệ sinh lao động.', '01/01/2024', 22],
  ['KNL04', 'Nhân sự – đào tạo', 'Tổng hợp nhu cầu, tổ chức đào tạo, theo dõi nhân sự.', '01/01/2024', 18],
  ['KNL05', 'Pháp chế – quy chế', 'Soạn thảo, rà soát quy chế, quy định nội bộ.', '01/01/2025', 9],
  ['KNL06', 'Lưu trữ hồ sơ', 'Lập danh mục, số hóa và bảo quản hồ sơ lưu trữ.', '01/01/2025', 7],
  ['KNL07', 'Tổ chức sự kiện', 'Hội nghị, hội thảo, sự kiện nội bộ.', '01/07/2026', 5]
];
const LEVELS = ['P1+', 'P1', 'P1-', 'P2+', 'P2', 'P2-', 'P3+', 'P3', 'P3-'];
const PI0 = [
  { who: 'Phạm Thu Hà', knl: 'KNL01 · Tổng hợp – báo cáo', pi: '1,12', from: '01/01/2026', to: '' },
  { who: 'Phạm Thu Hà', knl: 'KNL06 · Lưu trữ hồ sơ', pi: '1,00', from: '01/03/2025', to: '31/12/2025' },
  { who: 'Đỗ Văn Long', knl: 'KNL05 · Pháp chế – quy chế', pi: '0,94', from: '01/01/2026', to: '', long2: true },
  { who: 'Đỗ Văn Long', knl: 'KNL04 · Nhân sự – đào tạo', pi: '1,00', from: '01/06/2026', to: '31/10/2026' },
  { who: 'Lê Minh Tâm', knl: 'KNL07 · Tổ chức sự kiện', pi: '1,05', from: '01/07/2026', to: '' },
  { who: 'Lê Minh Tâm', knl: 'KNL02 · Hành chính – văn thư', pi: '0,98', from: '01/01/2025', to: '30/06/2026' },
  { who: 'Nguyễn Văn An', knl: 'KNL01 · Tổng hợp – báo cáo', pi: '1,00', from: '01/01/2027', to: '' }
];
const KNLL = { KNL05: 'KNL05 · Pháp chế – quy chế', KNL04: 'KNL04 · Nhân sự – đào tạo' };
const USERS = [
  { id: 'an', name: 'Nguyễn Văn An', code: 'NV-0107', unit: 'Phòng Tổng hợp', role: 'ld', adm: 'unit', st: 'on' },
  { id: 'lan', name: 'Vũ Thị Lan', code: 'NV-0215', unit: 'Phòng Tổng hợp', role: 'ld', adm: 'none', st: 'on' },
  { id: 'ha', name: 'Phạm Thu Hà', code: 'NV-0412', unit: 'Phòng Tổng hợp', role: 'cv', adm: 'none', st: 'on' },
  { id: 'long', name: 'Đỗ Văn Long', code: 'NV-0388', unit: 'Phòng Tổng hợp', role: 'cv', adm: 'none', st: 'on' },
  { id: 'tam', name: 'Lê Minh Tâm', code: 'NV-0455', unit: 'Phòng Tổng hợp', role: 'cv', adm: 'none', st: 'on' },
  { id: 'bao', name: 'Trần Quốc Bảo', code: 'NV-0021', unit: 'Ban Giám đốc', role: 'gd', adm: 'none', st: 'on' },
  { id: 'quan', name: 'Trần Minh Quân', code: 'NV-0302', unit: 'Phòng CNTT', role: 'cv', adm: 'sys', st: 'on' },
  { id: 'huy', name: 'Hoàng Gia Huy', code: 'NV-0230', unit: 'Phòng Kỹ thuật', role: 'ld', adm: 'unit', st: 'on' }
];
const ROLE_L = { ld: 'Lãnh đạo', cv: 'Chuyên viên', gd: 'Giám đốc' };
const ROLE_MAP = { ld: 'Nhóm “Lãnh đạo phòng”: duyệt hồ sơ của phòng, xem trang Tổng quan phòng.', cv: 'Nhóm “Chuyên viên”: nhận việc, báo cáo tuần, gửi hồ sơ.', gd: 'Nhóm “Giám đốc”: theo dõi dự án, xem Tổng hợp đơn vị.' };
const ADM_L = { none: 'Không', unit: 'Quản trị đơn vị', sys: 'Quản trị hệ thống' };
const ADM_MAP = { none: 'Không có quyền quản trị. Vẫn dùng gói theo vai trò nghiệp vụ.', unit: 'Quản lý gói Giao việc tại đơn vị của mình: danh mục, giao gói cho đơn vị con, kênh gửi.', sys: 'Quản trị hệ thống MiraiKobo: khai máy chủ, giao gói ở mọi đơn vị, xem nhật ký quản trị.' };
const ASG = {
  long: [{ unit: 'Phòng Tổng hợp', range: '01/03/2022 → nay', st: 'Hiện tại', chip: 'chip chip-ok' }, { unit: 'Phòng Kế hoạch', range: '15/08/2019 → 28/02/2022', st: 'Kết thúc', chip: 'chip chip-plain' }],
  def: [{ unit: '', range: '01/01/2021 → nay', st: 'Hiện tại', chip: 'chip chip-ok' }]
};
const WAITS = [
  { name: 'Bùi Đức Thắng', code: 'NV-0611', unit: 'Phòng Kỹ thuật' },
  { name: 'Trịnh Thu Trang', code: 'NV-0612', unit: 'Phòng Kỹ thuật' },
  { name: 'Đặng Quang Vinh', code: 'NV-0613', unit: 'Phòng Kỹ thuật' }
];
const BG_TASKS = [
  { code: 'GV-0138', name: 'Rà soát quy chế chi tiêu nội bộ', role: 'Chủ trì', pct: '60%', due: '30/11' },
  { code: 'GV-0133', name: 'Tổng hợp nhu cầu đào tạo 2027', role: 'Chủ trì', pct: '70%', due: '05/12' },
  { code: 'GV-0141', name: 'Lập báo cáo tổng kết năm 2026', role: 'Phối hợp', pct: '20%', due: '15/12' },
  { code: 'GV-0144', name: 'Chuẩn bị hội nghị người lao động', role: 'Phối hợp', pct: '15%', due: '20/12' }
];
const BG_TO = [['an', '★ Trưởng phòng · Nguyễn Văn An'], ['ha', 'Phạm Thu Hà'], ['tam', 'Lê Minh Tâm']];
const UNITS = [
  { id: 'all', name: 'Công ty Demo', parent: null, sub: 'Đơn vị gốc · CTD' },
  { id: 'bgd', name: 'Ban Giám đốc', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.BGD' },
  { id: 'th', name: 'Phòng Tổng hợp', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PTH' },
  { id: 'vt', name: 'Tổ Văn thư – Lưu trữ', parent: 'th', sub: 'Thuộc Phòng Tổng hợp · CTD.PTH.VT' },
  { id: 'kh', name: 'Phòng Kế hoạch', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PKH' },
  { id: 'kt', name: 'Phòng Kế toán', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PKTO' },
  { id: 'kd', name: 'Phòng Kinh doanh', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PKD' },
  { id: 'ky', name: 'Phòng Kỹ thuật', parent: 'all', sub: 'Thuộc Công ty Demo · CTD.PKT' }
];
const MODS = [['Giao việc', 'Gói chính'], ['Nhắc hạn', 'Cần Giao việc', 1], ['Báo cáo tuần', 'Cần Giao việc', 1], ['Dự án', 'Cần Giao việc', 1], ['Điểm K tháng', 'Cần Giao việc', 1], ['Khung năng lực và đánh giá KNL', 'Không cần gói khác'], ['Hồi tố', 'Cần Giao việc', 1], ['Kho tài liệu', 'Không cần gói khác'], ['Báo cáo tổng hợp', 'Cần Giao việc', 1], ['Mức độ dùng AI', 'Không cần gói khác']];
const TN0 = {
  all: ['use', 'use', 'use', 'use', 'use', 'off', 'off', 'use', 'use', 'off'],
  bgd: ['inh', 'inh', 'off', 'inh', 'inh', 'inh', 'inh', 'inh', 'mgr', 'inh'],
  th: ['mgr', 'mgr', 'mgr', 'mgr', 'mgr', 'mgr', 'use', 'inh', 'inh', 'use'],
  vt: ['inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh'],
  kh: ['inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh'],
  kt: ['inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'off', 'inh', 'inh'],
  kd: ['off', 'inh', 'use', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh', 'inh'],
  ky: ['inh', 'inh', 'inh', 'mgr', 'inh', 'use', 'inh', 'inh', 'inh', 'use']
};
const WARN0 = { all: '25%' };
const HOUR0 = { all: '07:00', ky: '07:30' };
const R_LABEL = { use: 'Sử dụng', mgr: 'Quản lý', off: 'Ẩn', inh: 'Kế thừa' };
const CH = [['eo', 'eOffice'], ['zl', 'Zalo'], ['em', 'Email'], ['te', 'Teams']];
const KDV0 = { all: ['zl'], bgd: ['eo'], th: null, vt: null, kh: null, kt: null, kd: null, ky: [] };
const LOGS = [
  { at: '04/12 07:00', to: 'Đỗ Văn Long', kind: 'Nhắc hạn · GV-0138', ch: 'Zalo', note: 'qua zalo_gateway', st: 'Đã gửi', code: 'DA_GUI', chip: 'chip chip-ok' },
  { at: '04/12 07:00', to: 'Lê Minh Tâm', kind: 'Nhắc hạn · GV-0139', ch: 'Zalo', note: 'zalo_gateway trả lỗi 503 sau 3 lần thử', st: 'Lỗi', code: 'LOI', chip: 'chip chip-err' },
  { at: '04/12 07:00', to: 'Phạm Thu Hà', kind: 'Nhắc hạn · GV-0136, GV-0141', ch: 'Zalo', note: 'chưa liên kết Zalo', st: 'Bỏ qua: chưa liên kết', code: 'BO_QUA_CHUA_LIEN_KET', chip: 'chip chip-warn' },
  { at: '04/12 07:30', to: 'Hoàng Gia Huy', kind: 'Nhắc hạn · 2 việc', ch: 'Zalo', note: 'Phòng Kỹ thuật chỉ chọn trong ứng dụng', st: 'Bỏ qua: không đủ điều kiện', code: 'BO_QUA_KHONG_DU_DIEU_KIEN', chip: 'chip chip-plain' },
  { at: '03/12 16:12', to: 'Lý Thanh Sơn', kind: 'Được giao việc', ch: 'Zalo', note: 'mã đơn vị eOffice chưa ghép', st: 'Bỏ qua: không có đơn vị', code: 'BO_QUA_KHONG_CO_DON_VI', chip: 'chip chip-plain' },
  { at: '03/12 09:40', to: 'Trần Quốc Bảo', kind: 'Dự án · DA-09', ch: 'eOffice', note: 'chưa có mã người nhận eOffice', st: 'Bỏ qua: chưa cấu hình', code: 'BO_QUA_CHUA_CAU_HINH', chip: 'chip chip-plain' },
  { at: '02/12 10:05', to: 'Trần Minh Quân', kind: 'Thử gửi (bản thử)', ch: 'Zalo', note: 'môi trường thử chặn gửi ra ngoài', st: 'Bỏ qua: chặn gửi ra ngoài', code: 'BO_QUA_CHAN_OUTBOUND', chip: 'chip chip-plain' }
];
const RUNS = [
  { id: '#412', at: '04/12 01:00', st: 'Thành công', chip: 'chip chip-ok', n: '1.240', ok: '1.240', err: '0', lines: ['1.240 người, 38 đơn vị. 3 tài khoản mới chờ kích hoạt.', 'Thời gian chạy 2 phút 10 giây.'] },
  { id: '#411', at: '03/12 01:00', st: 'Có lỗi', chip: 'chip chip-warn', n: '1.237', ok: '1.235', err: '2', lines: ['2 lỗi: mã đơn vị eOffice CTD.CNMT.PKD chưa ghép với đơn vị nào (2 người).', 'Các dòng khác vẫn ghi; 2 người này giữ nguyên dữ liệu cũ.'] },
  { id: '#410', at: '02/12 01:00', st: 'Thành công', chip: 'chip chip-ok', n: '1.237', ok: '1.237', err: '0', lines: ['Không có thay đổi về đơn vị.'] },
  { id: '#409', at: '01/12 01:00', st: 'Thành công', chip: 'chip chip-ok', n: '1.237', ok: '1.237', err: '0', lines: ['1 người chuyển phòng: cập nhật đơn vị công tác.'] },
  { id: '#408', at: '30/11 01:00', st: 'Thất bại', chip: 'chip chip-err', n: '0', ok: '0', err: '1', lines: ['eoffice_api không phản hồi sau 3 lần thử. Bảng Nhân sự giữ nguyên bản ngày 29/11.', 'Đã gửi thông báo cho quản trị hệ thống.'] }
];
const MAPS = [{ code: 'CTD.PTH', unit: 'Phòng Tổng hợp' }, { code: 'CTD.PKH', unit: 'Phòng Kế hoạch' }, { code: 'CTD.PKT', unit: 'Phòng Kỹ thuật' }, { code: 'CTD.CNMT.PKT', unit: 'Phòng Kỹ thuật Chi nhánh' }, { code: 'CTD.CNMT.PKD', unit: '' }];
const AUDS = [
  ['04/12 08:52', 'Thư mục · DA-07', 'Tải lên tệp “Danh mục hồ sơ đã quét đợt 1.xlsx”', 'Phạm Thu Hà', 'data'],
  ['04/12 08:40', 'Giao gói · Phòng Kỹ thuật', 'Mức độ dùng AI: Kế thừa → Sử dụng', 'Trần Minh Quân', 'admin'],
  ['04/12 01:00', 'Nguồn ngoài · Nhân sự eOffice', 'Đồng bộ 1.240 dòng (lần #412)', 'Hệ thống', 'sync'],
  ['03/12 15:22', 'Tiêu chí K · K21', 'Sửa Điểm tối đa: 3,0 → 2,0', 'Nguyễn Văn An', 'data'],
  ['03/12 10:05', 'Người dùng · Hoàng Gia Huy', 'Quyền quản trị: Không → Quản trị đơn vị', 'Trần Minh Quân', 'admin'],
  ['02/12 17:30', 'Máy chủ đã khai · zalo_gateway', 'Đổi khóa gọi cổng (giá trị không ghi vào nhật ký)', 'Trần Minh Quân', 'admin'],
  ['02/12 09:14', 'Công việc · GV-0144', 'Thêm Phối hợp: Đỗ Văn Long', 'Nguyễn Văn An', 'data']
];
const ERRS = [
  { id: 'e1', at: '04/12 07:00', code: 'LUỒNG', msg: 'Nhắc hạn: zalo_gateway trả 503 khi gửi cho 1 người (đã thử 3 lần)', done: false },
  { id: 'e2', at: '03/12 01:00', code: 'NGUỒN', msg: 'Nhân sự eOffice: mã đơn vị CTD.CNMT.PKD chưa ghép (2 dòng bỏ qua)', done: false },
  { id: 'e3', at: '02/12 14:41', code: '500', msg: 'Trang Báo cáo theo dõi hồ sơ: hết thời gian chờ dịch vụ Tổng hợp dòng (đã tăng chỉ mục)', done: true },
  { id: 'e4', at: '30/11 01:00', code: 'NGUỒN', msg: 'Nhân sự eOffice: eoffice_api không phản hồi', done: true },
  { id: 'e5', at: '28/11 10:02', code: '413', msg: 'Tải tệp 86 MB vào Kho tài liệu bị từ chối (giới hạn 50 MB)', done: true }
];
const HEALTH = [
  ['warn', 'Tổng trạng thái', 'Hoạt động · 1 cảnh báo', 'cập nhật 09:05'],
  ['ok', 'Cơ sở dữ liệu', 'Phản hồi 4 ms · bản sao lưu 03:00 hôm nay', 'hệ thống'],
  ['ok', 'Lưu trữ tệp', 'Đã dùng 62% · 1,5 GB của Bộ Giao việc', 'hệ thống'],
  ['ok', 'Hàng đợi luồng', '0 việc chờ · không có luồng bị hệ thống tắt', 'hệ thống'],
  ['ok', 'Đồng bộ nhân sự', 'Lần #412 thành công lúc 01:00', 'luồng của hệ thống'],
  ['ok', 'eOffice', 'eoffice_api · 120 ms', 'kiểm tra kết nối'],
  ['warn', 'Cổng Zalo', 'zalo_gateway · phiên Zalo đăng nhập 26 ngày trước', 'kiểm tra kết nối'],
  ['ok', 'Email', 'Máy chủ gửi thư · 95 ms', 'kiểm tra kết nối']
];

function useGvAdmin() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const set = (p) => setState(p);
  const secId = s.sec || 'loai';
  const sec = SECS[secId];
  const menu = MENU.map((g) => ({ label: g.label, items: g.items.map(([id, label]) => ({ label, cur: id === secId ? 'page' : 'false', cls: MI + (id === secId ? MI_ON : MI_OFF), pick: () => set({ sec: id }) })) }));
  // loai
  const lst = s.lst || 'on';
  const loaisF = LOAI.filter((l) => (lst === 'on') === l.on);
  const ltId = loaisF.some((l) => l.code === s.lt) ? s.lt : (lst === 'on' ? 'HOI_NGHI' : 'KHAO_SAT');
  const lsel = LOAI.find((l) => l.code === ltId);
  const fstop = Object.assign({}, FSTOP0, s.fstop || {});
  const flds = lsel.fields.map(([code, label, type, opts, req]) => {
    const stop = !!fstop[code];
    return { code, label, type, opts: opts.length ? opts.join(' · ') : 'không có lựa chọn', req: req ? 'Có' : '—', cls: rowCls(COLS.fld, false, false, stop), tg: stop ? 'Ngừng' : 'Đang dùng', tgCls: TG + (stop ? ' text-[#9aa1ad] bg-[#f5f6f8]' : ' bg-white text-[#0f6b4e]'), toggle: () => set({ fstop: Object.assign({}, fstop, { [code]: !stop }) }) };
  });
  const cond = 'Hiện khi Loại = ' + lsel.code;
  const pv = [
    { label: 'Tên công việc', req: true, ph: 'Nhập tên công việc', inCls: IN_PV + ' text-[#9aa1ad]', opts: [], cond: '' },
    { label: 'Loại công việc', req: true, ph: lsel.name, inCls: IN_PV + ' text-strong', opts: [], cond: '' },
    { label: 'Ban/Phòng chủ trì', req: lsel.req, ph: lsel.req ? 'Bắt buộc với loại này' : 'Không bắt buộc với loại này', inCls: IN_PV + ' text-[#9aa1ad]', opts: [], cond: '' },
    { label: 'Hạn hoàn thành', req: true, ph: 'dd/mm/yyyy', inCls: IN_PV + ' text-[#9aa1ad]', opts: [], cond: '' }
  ].map((f) => Object.assign(f, { condCls: COND + ' text-muted bg-[#f5f6f8]' })).concat(lsel.fields.filter((f) => !fstop[f[0]]).map(([code, label, type, opts, req]) => ({ label, req, ph: PH[type], inCls: IN_PV + ' text-[#9aa1ad]', opts: opts.map((t) => ({ t })), cond: cond + (req ? ' · bắt buộc' : ''), condCls: COND + ' text-primary bg-[#f2f5fc]' })))
    .map((f) => Object.assign(f, { hasOpts: f.opts.length > 0, noOpts: f.opts.length === 0, hasCond: !!f.cond }));
  // k
  const kf = s.kf || 'all';
  const kselId = s.ksel || 'K21';
  const kList = KC.filter((k) => kf === 'all' || k[2] === kf);
  const kRow = (k) => ({ code: k[0], name: k[1], type: k[2] === 'th' ? 'Thưởng' : 'Phạt', typeChip: k[2] === 'th' ? 'chip chip-ok' : 'chip chip-err', max: (k[2] === 'th' ? '+' : '−') + k[3] + ',0', scope: k[4], st: k[5] ? 'Hoạt động' : 'Vô hiệu hóa', stChip: k[5] ? 'chip chip-ok' : 'chip chip-plain' });
  const kRows = kList.map((k) => Object.assign(kRow(k), { cls: rowCls(COLS.k, true, k[0] === kselId, !k[5]), pick: () => set({ ksel: k[0] }) }));
  const kc = KC.find((k) => k[0] === kselId);
  const ksel = Object.assign(kRow(kc), { desc: kc[6], maxN: kc[3] + ',0', types: [['th', 'Thưởng'], ['ph', 'Phạt']].map(([id, label]) => ({ label, cls: kc[2] === id ? 'on' : '' })), scopes: ['K cá nhân', 'K phòng', 'Cả hai'].map((x) => ({ label: x, cls: kc[4] === x ? 'on' : '' })), used: 'Đã có ' + kc[7] + ' hồ sơ K dùng tiêu chí này trong năm 2026 nên không xóa được, chỉ vô hiệu hóa. Hồ sơ cũ giữ nguyên.', toggleLabel: kc[5] ? 'Vô hiệu hóa' : 'Kích hoạt lại' });
  // knl
  const knlId = s.knlSel || 'KNL01';
  const knlSt = (k) => (k[3] === '01/07/2026' ? ['Mới từ 01/07', 'chip chip-info'] : ['Đang dùng', 'chip chip-ok']);
  const knlRows = KNL.map((k) => ({ code: k[0], name: k[1], eff: k[3] + ' → không thời hạn', st: knlSt(k)[0], stChip: knlSt(k)[1], cls: rowCls(COLS.knl, true, k[0] === knlId), pick: () => set({ knlSel: k[0] }) }));
  const kk = KNL.find((k) => k[0] === knlId);
  const knl = { code: kk[0], name: kk[1], desc: kk[2], from: kk[3], to: 'Không thời hạn', live: 'Có', st: knlSt(kk)[0], stChip: knlSt(kk)[1], used: 'Đang phân bổ trên ' + kk[4] + ' công việc chưa xong nên không xóa được, chỉ vô hiệu hóa. Phân bổ cũ giữ nguyên.' };
  const LV_CLS = [' bg-[#e3f4ec] border-[#c9e7d8] text-[#0f6b4e]', ' bg-[#e8edf8] border-[#c9d6f0] text-primary', ' bg-[#fdf1dc] border-[#f0d9ad] text-[#8a5300]'];
  const levels = LEVELS.map((t, i) => ({ t, cls: 'text-center py-1.5 px-0 rounded-lg border text-[12.5px] font-semibold tabular-nums' + LV_CLS[Math.floor(i / 3)] }));
  // knlcn
  const ev = (e) => (e && e.target && typeof e.target.value === 'string') ? e.target.value : '';
  const pcKnl = s.pcKnl || 'KNL05';
  const pcPi = s.pcPi === undefined ? '1,00' : s.pcPi;
  const pcFrom = s.pcFrom === undefined ? '01/12/2026' : s.pcFrom;
  const piNum = parseFloat(pcPi.replace(',', '.'));
  const piOk = /^\d+([.,]\d{1,2})?$/.test(pcPi.trim()) && piNum > 0 && piNum < 2;
  const fm = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(pcFrom.trim());
  const fKey = fm ? fm[3] + fm[2] + fm[1] : '';
  const prevDay = fm ? (() => { const d = new Date(Date.UTC(+fm[3], +fm[2] - 1, +fm[1]) - 86400000); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0') + '/' + d.getUTCFullYear(); })() : '';
  let pcErr = '';
  if (!piOk) pcErr = 'Không lưu được: Pi phải lớn hơn 0 và nhỏ hơn 2, tối đa 2 chữ số thập phân.';
  else if (!fKey) pcErr = 'Không lưu được: nhập Từ ngày theo dạng dd/mm/yyyy.';
  else if (pcKnl === 'KNL04' && fKey <= '20261031') pcErr = 'Không lưu được: trùng với giai đoạn 01/06/2026 – 31/10/2026 đã có. Chọn Từ ngày sau 31/10/2026.';
  else if (pcKnl === 'KNL05' && fKey <= '20260101') pcErr = 'Không lưu được: trùng với giai đoạn đang áp dụng từ 01/01/2026. Chọn Từ ngày sau 01/01/2026.';
  const sv = s.pcSaved || null;
  let piList = PI0.map((p) => Object.assign({}, p, (sv && sv.knl === 'KNL05' && p.long2) ? { to: sv.prev, closedNow: true } : {}));
  if (sv) piList.splice(3, 0, { who: 'Đỗ Văn Long', knl: KNLL[sv.knl], pi: sv.pi, from: sv.from, to: '', isNew: true });
  const piRows = piList.map((p) => {
    const future = p.from.slice(-4) === '2027';
    const st = p.isNew ? ['Mới thêm', 'chip chip-info'] : p.closedNow ? ['Vừa tự đóng', 'chip chip-warn'] : p.to ? ['Đã đóng', 'chip chip-plain'] : future ? ['Kỳ sau', 'chip chip-plain'] : ['Hiện tại', 'chip chip-ok'];
    return { who: p.who, ini: INI[p.who], knl: p.knl, pi: p.pi, from: p.from, to: p.to || 'Hiện tại', st: st[0], stChip: st[1], cls: rowCls(COLS.pi, false, p.isNew, p.to && !p.closedNow) };
  });
  const pcOkMsg = pcKnl === 'KNL05' ? 'Hợp lệ. Giai đoạn đang mở của Đỗ Văn Long cho KNL05 (Pi 0,94 từ 01/01/2026) sẽ tự đóng vào ' + prevDay + '.' : 'Hợp lệ. Đỗ Văn Long chưa có giai đoạn KNL04 nào đang mở.';
  const pcSavedMsg = sv && sv.knl === 'KNL05' ? 'Đã lưu. Giai đoạn Pi 0,94 của KNL05 đã đóng vào ' + sv.prev + '.' : 'Đã lưu giai đoạn mới.';
  // user
  const ut = s.ut || 'all';
  const uOver = s.uOver || {};
  const uOf = (u) => Object.assign({}, u, uOver[u.id] || {});
  const usId = s.usel || 'long';
  const users = USERS.map(uOf).map((u) => ({ name: u.name, code: u.code, ini: INI[u.name], unit: u.unit, role: ROLE_L[u.role], adm: ADM_L[u.adm], st: 'Hoạt động', stChip: 'chip chip-ok', cls: rowCls(COLS.u, true, u.id === usId), pick: () => set({ usel: u.id, bg: false, bgSent: false }) }));
  const uu = uOf(USERS.find((u) => u.id === usId));
  const setU = (p) => set({ uOver: Object.assign({}, uOver, { [uu.id]: Object.assign({}, uOver[uu.id] || {}, p) }) });
  const us = {
    name: uu.name, code: uu.code, unit: uu.unit, ini: INI[uu.name], st: 'Hoạt động', stChip: 'chip chip-ok',
    roles: seg([['ld', 'Lãnh đạo'], ['cv', 'Chuyên viên'], ['gd', 'Giám đốc']], uu.role, (id) => setU({ role: id })), roleMap: ROLE_MAP[uu.role],
    adms: seg([['none', 'Không'], ['unit', 'QT đơn vị'], ['sys', 'QT hệ thống']], uu.adm, (id) => setU({ adm: id })), admMap: ADM_MAP[uu.adm],
    asg: (ASG[uu.id] || ASG.def.map((a) => Object.assign({}, a, { unit: uu.unit })))
  };
  const bgTo = s.bgTo || 'an';
  const bgSent = !!s.bgSent;
  const bgSteps = [
    { n: '1', t: 'Gửi hồ sơ “Bàn giao khi chuyển phòng”', sub: 'người chuyển, phòng mới, ngày chuyển, người nhận', tone: bgSent ? 'ok' : '' },
    { n: '2', t: 'Lãnh đạo Phòng Tổng hợp duyệt', sub: 'tuyến 1 cấp · được đổi người nhận trước khi duyệt', tone: bgSent ? 'wait' : '' },
    { n: '3', t: 'Luồng “Áp kết quả bàn giao” chạy sau khi duyệt', sub: 'chuyển 4 việc cho người nhận, giữ vai trò và %; phân công cũ kết thúc 04/12, phân công Phòng Kế hoạch bắt đầu 05/12; báo người nhận và người chuyển', tone: '' }
  ];
  const waitsDone = !!s.actDone;
  // tn
  const tnv = s.tnv || {};
  const val = (uid, mi) => (tnv[uid + '|' + mi] !== undefined ? tnv[uid + '|' + mi] : TN0[uid][mi]);
  const effOf = (uid, mi) => { let u = uid; while (u) { const v = val(u, mi); if (v !== 'inh') return { v, from: u }; u = UNITS.find((x) => x.id === u).parent; } return { v: 'off', from: null }; };
  const tnu = s.tnu || 'th';
  const setV = (uid, mi, v) => set({ tnv: Object.assign({}, tnv, { [uid + '|' + mi]: v }), tnu: uid });
  const uName = (id) => UNITS.find((x) => x.id === id).name;
  const hours = Object.assign({}, HOUR0, s.hours || {});
  const hourEff = (uid) => { let u = uid; while (u) { if (hours[u]) return { v: hours[u], from: u }; u = UNITS.find((x) => x.id === u).parent; } return { v: '07:00', from: 'all' }; };
  const nextNew = { inh: 'use', use: 'mgr', mgr: 'off', off: 'inh' };
  const tu = UNITS.find((x) => x.id === tnu);
  const tnUnits = UNITS.map((u) => ({ name: u.name, cls: CC + (u.id === tnu ? CC_ON : CC_OFF), pick: () => set({ tnu: u.id }) }));
  const gvOffAt = effOf(tnu, 0).v === 'off';
  const tnErrs = [];
  const tnPacks = MODS.map((m, mi) => {
    const v = val(tnu, mi);
    const e = effOf(tnu, mi); const pe = tu.parent ? effOf(tu.parent, mi) : null;
    const role = v === 'inh' ? 'Kế thừa (' + R_LABEL[pe ? pe.v : 'off'] + ')' : R_LABEL[v];
    const blocked = m[2] && gvOffAt && ['use', 'mgr'].indexOf(e.v) >= 0;
    const base = { name: m[0], dep: m[1], role, pick: () => setV(tnu, mi, nextNew[v]), tip: 'Bấm để đổi: Kế thừa → Sử dụng → Quản lý → Ẩn' };
    if (blocked && v !== 'inh') { tnErrs.push(m[0]); return { ...base, cls: ROLE + ROLE_V[v] + ROLE_ERR, effPre: '', eff: 'Cần gói Giao việc', effCls: EFF_B.err, hasNote: true, note: 'cho đơn vị này', noteCls: 'text-error' }; }
    if (blocked) return { ...base, cls: ROLE + ROLE_V[v] + ROLE_BD[v], effPre: 'Hiệu lực: ', eff: 'Ẩn', effCls: EFF_B.off, hasNote: true, note: 'Giao việc đang Ẩn', noteCls: '' };
    return { ...base, cls: ROLE + ROLE_V[v] + ROLE_BD[v], effPre: 'Hiệu lực: ', eff: R_LABEL[e.v], effCls: EFF_B[e.v], hasNote: v === 'inh' && !!e.from, note: e.from ? 'từ ' + uName(e.from) : '', noteCls: '' };
  });
  const nhEff = effOf(tnu, 1).v;
  const nhOn = !gvOffAt && ['use', 'mgr'].indexOf(nhEff) >= 0;
  const warnEff = (uid) => { let u = uid; while (u) { if (WARN0[u]) return { v: WARN0[u], from: u }; u = UNITS.find((x) => x.id === u).parent; } return { v: '25%', from: 'all' }; };
  const srcOf = (from) => (from === tnu ? (tnu === 'all' ? 'đặt ở cấp công ty' : 'đặt riêng cho ' + tu.name) : 'kế thừa từ ' + uName(from));
  const NA_GV = { v: 'Không áp dụng', src: 'Giao việc đang Ẩn ở đơn vị này' };
  const NA_NH = { v: 'Không áp dụng', src: 'Nhắc hạn đang Ẩn ở đơn vị này' };
  const NA_BCT = { v: 'Không áp dụng', src: 'Báo cáo tuần đang Ẩn ở đơn vị này' };
  const bctOn = ['use', 'mgr'].indexOf(effOf(tnu, 2).v) >= 0;
  const he = hourEff(tnu);
  // kenh
  const kt = s.kt || 'ket';
  const zq = s.zq || 'on';
  const ZQ = {
    off: { st: 'Chưa đăng nhập', stChip: 'chip chip-plain', isQr: false, title: 'Cổng chưa có phiên Zalo', desc: 'Đăng nhập bằng tài khoản Zalo dùng riêng để gửi tin của Giao việc.', btns: [{ label: 'Đăng nhập Zalo bằng QR', cls: 'btn sm primary', pick: () => set({ zq: 'qr' }) }] },
    qr: { st: 'Đang chờ quét', stChip: 'chip chip-warn', isQr: true, title: 'Quét mã bằng ứng dụng Zalo', desc: 'Mã hết hạn sau 60 giây.', btns: [{ label: 'Kiểm tra lại', cls: 'btn sm primary', pick: () => set({ zq: 'on' }) }, { label: 'Hủy', cls: 'btn sm', pick: () => set({ zq: 'off' }) }] },
    on: { st: 'Đã đăng nhập', stChip: 'chip chip-ok', isQr: false, title: 'Tài khoản gửi: Giao việc · Công ty Demo', desc: 'Đăng nhập 08/11/2026.', btns: [{ label: 'Đăng xuất', cls: 'btn sm', pick: () => set({ zq: 'off' }) }] }
  };
  const kdvOver = s.kdv || {};
  const kdvOf = (id) => (Object.prototype.hasOwnProperty.call(kdvOver, id) ? kdvOver[id] : KDV0[id]);
  const kdvEff = (id) => { let u = id; while (u) { const v = kdvOf(u); if (v !== null && v !== undefined) return { v, from: u }; u = UNITS.find((x) => x.id === u).parent; } return { v: [], from: null }; };
  const chName = (c) => CH.find((x) => x[0] === c)[1];
  const chipsOf = (arr, inhText) => arr === null ? [{ t: inhText, cls: 'chip chip-plain' }] : (arr.length ? arr.map((c) => ({ t: chName(c), cls: 'chip chip-info' })) : [{ t: 'Chỉ trong ứng dụng', cls: 'chip chip-warn' }]);
  const kdvSel = s.kdvSel || 'th';
  const depth = (u) => (u.parent ? 1 + depth(UNITS.find((x) => x.id === u.parent)) : 0);
  const kdvRows = UNITS.map((u) => { const own = kdvOf(u.id); const e = kdvEff(u.id); return { name: u.name, pad: depth(u) * 16, set: chipsOf(own, 'Kế thừa'), eff: chipsOf(e.v, ''), by: e.from ? 'do ' + uName(e.from) + ' quyết định' : '', cls: rowCls(COLS.kdv, true, u.id === kdvSel), pick: () => set({ kdvSel: u.id }) }; });
  const chUseOf = (id) => { const l = UNITS.filter((u) => (kdvOf(u.id) || []).indexOf(id) >= 0).map((u) => (u.parent ? u.name : 'Cấp công ty, đơn vị con kế thừa')); return l.length ? l.join(', ') : 'Chưa đơn vị nào chọn'; };
  const chUse = { eo: chUseOf('eo'), zl: chUseOf('zl') };
  const ko = kdvOf(kdvSel);
  const kMode = ko === null || ko === undefined ? 'inh' : (ko.length ? 'pick' : 'app');
  const setK = (v) => set({ kdv: Object.assign({}, kdvOver, { [kdvSel]: v }) });
  const kdv = {
    name: uName(kdvSel),
    modes: seg([['inh', 'Kế thừa'], ['app', 'Chỉ trong ứng dụng'], ['pick', 'Chọn kênh']], kMode, (id) => setK(id === 'inh' ? null : id === 'app' ? [] : ['eo'])),
    isPick: kMode === 'pick',
    chs: CH.map(([id, t]) => { const on = kMode === 'pick' && ko.indexOf(id) >= 0; return { t, on, cls: CC + (on ? CC_ON : CC_OFF), pick: () => { const cur = ko || []; const nxt = on ? cur.filter((x) => x !== id) : cur.concat([id]); setK(nxt.length ? nxt : []); } }; })
  };
  const lk = s.lk || 0;
  const lkSteps = [
    { n: '1', t: 'Lấy mã liên kết', sub: 'mã 6 số, chỉ hiện cho chính chủ', tone: lk >= 1 ? 'ok' : '' },
    { n: '2', t: 'Gửi mã cho tài khoản Zalo của Giao việc', sub: 'trong 15 phút', tone: lk >= 2 ? 'ok' : (lk === 1 ? 'wait' : '') },
    { n: '3', t: lk >= 2 ? 'Đã xác minh · nhận được tin qua Zalo' : 'Xác minh', sub: lk >= 2 ? 'liên kết lúc 04/12 09:06' : 'cổng nhận đúng mã thì liên kết mới được dùng', tone: lk >= 2 ? 'ok' : '' }
  ];
  // vh
  const vt = s.vt || 'sync';
  const runId = s.run || '#411';
  const run = RUNS.find((r) => r.id === runId);
  const audF0 = s.audF || 'all';
  const errDone = s.errDone || {};
  const errs = ERRS.map((e) => { const done = e.done || !!errDone[e.id]; return { at: e.at, code: e.code, msg: e.msg, codeChip: /^\d/.test(e.code) ? 'chip chip-err' : 'chip chip-warn', done, open: !done, fix: () => set({ errDone: Object.assign({}, errDone, { [e.id]: true }) }) }; });
  // sso
  const ss = s.ss || 'login';
  const granted = !!s.granted;
  return {
    nav: adminNav('gvadmin'), who: WHO6.admin, sec, menu,
    isLoai: secId === 'loai', isK: secId === 'k', isKnl: secId === 'knl', isKnlcn: secId === 'knlcn', isUser: secId === 'user', isTn: secId === 'tn', isKenh: secId === 'kenh', isVh: secId === 'vh', isSso: secId === 'sso',
    loaiCount: String(loaisF.length),
    lstOpts: seg([['on', 'Đang hoạt động'], ['off', 'Đã tạm ngừng']], lst, (id) => set({ lst: id, lt: null })),
    loais: loaisF.map((l) => ({ code: l.code, name: l.name, meta: 'Áp dụng: ' + l.scope + ' · ' + (l.req ? 'bắt buộc Ban/Phòng chủ trì' : 'không bắt buộc chủ trì') + ' · ' + l.fields.length + ' trường', cls: LI + (l.code === ltId ? ON : ' bg-transparent hover:bg-[#f7f8fa]'), bCls: 'font-semibold text-[13.5px]' + (l.on ? ' text-strong' : ' text-[#9aa1ad]'), pick: () => set({ lt: l.code }) })),
    lsel: { name: lsel.name }, flds, noFld: flds.length === 0, pv,
    kfOpts: seg([['all', 'Tất cả'], ['th', 'Thưởng'], ['ph', 'Phạt']], kf, (id) => set({ kf: id })),
    kRows, kShown: String(kRows.length), kTotal: kf === 'all' ? '33' : kf === 'th' ? '19' : '14', ksel,
    knlRows, knl, levels,
    piRows, pcOpen: !!s.pcOpen, pcCopy: !!s.pcCopy,
    toggleAdd: () => set({ pcOpen: !s.pcOpen, pcCopy: false }), toggleCopy: () => set({ pcCopy: !s.pcCopy, pcOpen: false }),
    pcKnls: seg([['KNL05', 'KNL05 · Pháp chế'], ['KNL04', 'KNL04 · Nhân sự']], pcKnl, (id) => set({ pcKnl: id, pcDirty: true })),
    pc: { pi: pcPi, from: pcFrom, piCls: 'input' + (piOk ? '' : ' invalid'), fromCls: 'input' + (piOk && pcErr ? ' invalid' : ''), setPi: (e) => set({ pcPi: ev(e), pcDirty: true }), setFrom: (e) => set({ pcFrom: ev(e), pcDirty: true }), msgCls: pcErr ? 'callout warn' : 'callout info', msg: pcErr || (sv && !s.pcDirty ? pcSavedMsg : pcOkMsg) },
    savePc: () => { if (!pcErr) set({ pcSaved: { knl: pcKnl, pi: pcPi.trim(), from: pcFrom.trim(), prev: prevDay }, pcDirty: false }); },
    uTabs: seg([['all', 'Tất cả người dùng · 1.240'], ['wait', 'Chờ kích hoạt · ' + (waitsDone ? 0 : 3)]], ut, (id) => set({ ut: id })),
    uAll: ut === 'all', uWait: ut === 'wait', users, us,
    openBg: () => set({ bg: true, usel: 'long' }), closeBg: () => set({ bg: false }), bgOpen: !!s.bg && usId === 'long',
    bgTasks: BG_TASKS.map((t) => Object.assign({}, t, { roleChip: t.role === 'Chủ trì' ? 'chip chip-info' : 'chip chip-plain' })),
    bgTo: { name: BG_TO.find((x) => x[0] === bgTo)[1].replace('★ Trưởng phòng · ', '') },
    bgPicks: BG_TO.map(([id, label]) => ({ label, on: id === bgTo, cls: PK + (id === bgTo ? ' border-2 border-primary py-1.25 px-2.5 bg-[#f7f9fd] text-primary font-semibold' : ' border border-line-strong bg-white py-1.5 px-2.75 text-fg [font-weight:inherit]'), pick: () => set({ bgTo: id, bgSent: false }) })),
    bgSteps, bgSent, bgNotSent: !bgSent, sendBg: () => set({ bgSent: true }),
    waits: WAITS.map((w) => ({ name: w.name, code: w.code, ini: w.name.split(' ').slice(-2).map((x) => x[0]).join(''), unit: w.unit, at: '04/12/2026 01:00', aria: 'Chọn ' + w.name, st: waitsDone ? 'Đã kích hoạt' : 'Chờ kích hoạt', stChip: waitsDone ? 'chip chip-ok' : 'chip chip-warn' })),
    activate: () => set({ actDone: true }), actLabel: waitsDone ? 'Đã kích hoạt 3 người' : 'Kích hoạt 3 người đã chọn',
    tnUnit: { name: tu.name, sub: tu.sub }, tnUnits, tnPacks,
    tnHasErr: tnErrs.length > 0,
    tnErrMsg: tnErrs.join(', ') + ' cần gói Giao việc cho ' + tu.name + '. Đổi Giao việc sang Sử dụng, hoặc đổi ô báo lỗi về Kế thừa hay Ẩn.',
    tnWarn: gvOffAt ? NA_GV : (() => { const w = warnEff(tnu); return { v: w.v, src: srcOf(w.from) }; })(),
    tnCh: gvOffAt ? NA_GV : (!nhOn ? NA_NH : (() => { const e = kdvEff(tnu); return { v: e.v.length ? 'Trong ứng dụng + ' + e.v.map((id) => CH.find((c) => c[0] === id)[1]).join(' + ') : 'Chỉ trong ứng dụng', src: (e.v.indexOf('zl') >= 0 ? 'qua zalo_gateway · ' : '') + (e.from ? srcOf(e.from) : '') }; })()),
    tnBct: gvOffAt ? NA_GV : (!bctOn ? NA_BCT : { v: '17:00 thứ Sáu', src: srcOf('all') }),
    tnHourLabel: tnu === 'all' ? 'Đổi giờ' : (hours[tnu] ? 'Dùng giờ của cấp trên' : 'Đặt giờ riêng'),
    tnHourAct: () => { const nh = Object.assign({}, hours); if (tnu === 'all') nh.all = nh.all === '07:00' ? '06:30' : '07:00'; else if (nh[tnu]) delete nh[tnu]; else nh[tnu] = '08:00'; set({ hours: nh }); },
    tnHour: gvOffAt ? NA_GV : (!nhOn ? NA_NH : { v: he.v, src: srcOf(he.from) }),
    tnHourCan: nhOn,
    tnRemind: gvOffAt ? 'Không · Giao việc đang Ẩn' : (nhOn ? 'Có · Nhắc hạn đang ' + R_LABEL[nhEff] : 'Không · Nhắc hạn đang Ẩn'),
    kTabs: seg([['ket', 'Kết nối kênh'], ['dv', 'Kênh gửi theo đơn vị'], ['log', 'Liên kết Zalo & nhật ký gửi']], kt, (id) => set({ kt: id })),
    kIsKet: kt === 'ket', kIsDv: kt === 'dv', kIsLog: kt === 'log',
    chUse, zalo: ZQ[zq],
    kdvRows, kdv,
    lkSteps, lkCode: lk === 1, lkBtn: lk === 0 ? 'Lấy mã liên kết' : lk === 1 ? 'Tôi đã gửi mã' : 'Gỡ liên kết', lkNext: () => set({ lk: (lk + 1) % 3 }),
    logs: LOGS,
    vTabs: seg([['sync', 'Đồng bộ eOffice / HRM'], ['audit', 'Nhật ký thao tác'], ['err', 'Nhật ký lỗi'], ['health', 'Tình trạng hệ thống']], vt, (id) => set({ vt: id })),
    vIsSync: vt === 'sync', vIsAudit: vt === 'audit', vIsErr: vt === 'err', vIsHealth: vt === 'health',
    runs: RUNS.map((r) => ({ id: r.id, at: r.at, st: r.st, chip: r.chip, n: String(r.n), ok: String(r.ok), err: String(r.err), cls: rowCls(COLS.sync, true, r.id === runId), pick: () => set({ run: r.id }) })),
    run: { id: run.id, st: run.st, lines: run.lines.map((t) => ({ t })) },
    goWait: () => set({ sec: 'user', ut: 'wait' }),
    maps: MAPS.map((m) => ({ code: m.code, unit: m.unit, ok: !!m.unit, no: !m.unit })),
    audF: seg([['all', 'Tất cả'], ['data', 'Dữ liệu'], ['admin', 'Quản trị'], ['sync', 'Đồng bộ']], audF0, (id) => set({ audF: id })).map((c) => ({ t: c.label, cls: CC + (c.on ? CC_ON : CC_OFF), pick: c.pick })),
    auds: AUDS.filter((a) => audF0 === 'all' || a[4] === audF0).map((a) => ({ at: a[0], obj: a[1], act: a[2], who: a[3], ini: INI[a[3]] || '?' })),
    errs, errOpen: String(errs.filter((e) => e.open).length),
    health: HEALTH.map(([st, name, v, src]) => ({ name, v, src, dot: DOT + ' flex-none ' + (st === 'ok' ? 'bg-[#0f6b4e]' : 'bg-[#c98a14]'), cls: 'flex flex-col gap-1 p-3.5 border border-line rounded-[14px] bg-white' })),
    ssOpts: seg([['login', 'Trang đăng nhập'], ['local', 'Đăng nhập dự phòng'], ['loop', 'Lỗi phiên SSO'], ['no', 'Chưa phân quyền']], ss, (id) => set({ ss: id, retry: 0 })),
    ssUrl: ss === 'no' ? '/chua-phan-quyen' : ss === 'loop' ? '/dang-nhap?sso=loi' : '/dang-nhap',
    ssLogin: ss === 'login', ssLocal: ss === 'local', ssLoop: ss === 'loop', ssNo: ss === 'no',
    ssNoWait: !(granted && s.retry), ssIn: !!(granted && s.retry), ssStill: !granted && !!s.retry,
    ssRetry: () => set({ retry: (s.retry || 0) + 1 }),
    ssGrant: () => set({ granted: !granted, retry: 0 }), ssGrantLabel: granted ? 'Hoàn tác' : 'Cấp quyền',
    ssChip: ss === 'local' ? 'chip chip-warn' : 'chip chip-ok', ssChipText: ss === 'local' ? 'SSO đang gián đoạn' : 'SSO đang hoạt động',
    ssConf: [['Phương thức', 'SSO (OIDC) · Công ty Demo'], ['Ghép người dùng', 'Theo mã nhân viên đồng bộ từ eOffice/HRM'], ['Đăng nhập dự phòng', ss === 'local' ? 'Đang bật' : 'Tắt · chỉ bật khi SSO gặp sự cố'], ['Chưa có quyền', 'Chuyển tới trang Chưa phân quyền'], ['Báo quản trị', 'Tối đa 1 lần cho mỗi người trong 24 giờ']].map(([k, v]) => ({ k, v }))
  };
}

export default function GvAdmin() {
  const { nav, who, sec, menu, isLoai, loaiCount, lstOpts, loais, lsel, flds, noFld, pv, isK, kfOpts, kRows, kShown, kTotal, ksel, isKnl, knlRows, knl, levels, isKnlcn, toggleCopy, toggleAdd, piRows, pcOpen, pcKnls, pc, savePc, pcCopy, isUser, uTabs, uAll, users, us, openBg, bgOpen, closeBg, bgTasks, bgTo, bgPicks, bgSteps, bgNotSent, sendBg, bgSent, uWait, activate, actLabel, waits, isTn, tnUnits, tnUnit, tnPacks, tnHasErr, tnErrMsg, tnWarn, tnHour, tnCh, tnRemind, tnBct, tnHourCan, tnHourAct, tnHourLabel, isKenh, kTabs, kIsKet, chUse, zalo, kIsDv, kdvRows, kdv, kIsLog, lkSteps, lkCode, lkNext, lkBtn, logs, isVh, vTabs, vIsSync, runs, run, goWait, maps, vIsAudit, audF, auds, vIsErr, errOpen, errs, vIsHealth, health, isSso, ssOpts, ssUrl, ssLogin, ssLocal, ssLoop, ssNo, ssNoWait, ssStill, ssRetry, ssIn, ssChip, ssChipText, ssConf, ssGrant, ssGrantLabel } = useGvAdmin();
  return (
    <Shell nav={nav} who={{ av: who.ini, name: who.name, sub: who.sub }} badge="chip">
      <main className="content">
        <div className="page max-w-none gap-3.5">
          <header className="page-head">
            <div className="flex-1 min-w-0">
              <p className="eyebrow">Quản trị › Quản trị Giao việc · {sec.group}</p>
              <h1>{sec.title}</h1>
              <p className="sub">{sec.sub}</p>
            </div>
          </header>
          <div className="grid grid-cols-[222px_minmax(0,1fr)] gap-3.5 items-start">
            <nav className="flex flex-col gap-0.5 border border-line rounded-[14px] bg-white p-2.5 sticky top-4" aria-label="Menu quản trị Giao việc">
              {(menu || []).map((g, i_g) => (
                <Fragment key={i_g}>
                  <div className="text-[11px] font-semibold tracking-[.05em] uppercase text-muted pt-2.5 pb-1 px-2 first:pt-0.5">{g.label}</div>
                  {(g.items || []).map((m, i_m) => (
                    <button key={i_m} className={m.cls} type="button" aria-current={m.cur} onClick={m.pick}><span>{m.label}</span></button>
                  ))}
                </Fragment>
              ))}
            </nav>
            <div className="flex flex-col gap-3.5 min-w-0">
              {isLoai ? (
                <>
                  <div className="grid grid-cols-[290px_minmax(0,1fr)] gap-3.5 items-start">
                    <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                      <div className="flex flex-col gap-2.5 items-stretch justify-between pt-3 pb-2.5 px-3.5 flex-wrap">
                        <div className="row-between"><h3 className="m-0">Loại công việc · {loaiCount}</h3><button className="btn sm" type="button">Thêm loại</button></div>
                        <div className="segmented grid-cols-[1fr_1fr]" role="radiogroup" aria-label="Trạng thái">
                          {(lstOpts || []).map((o, i_o) => (
                            <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                          ))}
                        </div>
                      </div>
                      {(loais || []).map((l, i_l) => (
                        <button key={i_l} className={l.cls} type="button" onClick={l.pick}>
                          <span className="row-between gap-2"><b className={l.bCls}>{l.name}</b><span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">{l.code}</span></span>
                          <small className="text-muted text-[12px]">{l.meta}</small>
                        </button>
                      ))}
                    </section>
                    <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                      <div className={TH}>
                        <div>
                          <h3 className="m-0">Trường mở rộng — {lsel.name}</h3>
                          <small className="muted">Chỉ hiện trên biểu mẫu giao việc khi Loại công việc là “{lsel.name}”</small>
                        </div>
                        <button className="btn sm" type="button">Thêm trường</button>
                      </div>
                      <div className={`${ROW_H} ${COLS.fld}`}>
                        <span>Mã trường</span>
                        <span>Nhãn hiển thị · lựa chọn</span>
                        <span>Kiểu</span>
                        <span>Bắt buộc</span>
                        <span>Trạng thái</span>
                      </div>
                      {(flds || []).map((f, i_f) => (
                        <div key={i_f} className={f.cls}>
                          <span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">{f.code}</span>
                          <span><span className="block">{f.label}</span><small className="muted">{f.opts}</small></span>
                          <span className="chip chip-plain justify-self-start">{f.type}</span>
                          <span>{f.req}</span>
                          <span><button className={f.tgCls} type="button" onClick={f.toggle}>{f.tg}</button></span>
                        </div>
                      ))}
                      {noFld ? (
                        <div className="p-5.5 text-center text-[13px] text-muted border-t border-t-line">
                          Loại này không có trường mở rộng: biểu mẫu chỉ có các trường chung.
                        </div>
                      ) : null}
                      <div className="flex justify-between items-center gap-2.5 py-2.25 px-3.5 border-t border-t-line text-[12px] text-muted bg-[#fbfbfc]">
                        <span>Ngừng = ẩn khỏi biểu mẫu, dữ liệu cũ vẫn giữ và vẫn lọc được</span>
                        <span>6 kiểu: Chữ · Số · Ngày · Đúng/Sai · Chọn 1 · Chọn nhiều</span>
                      </div>
                    </section>
                  </div>
                  <section className="card flex flex-col gap-3">
                    <div><h3 className="m-0">Xem trước biểu mẫu Giao việc</h3><small className="muted">Loại công việc: {lsel.name}</small></div>
                    <div className="grid grid-cols-3 gap-y-3 gap-x-4">
                      {(pv || []).map((f, i_f) => (
                        <div key={i_f} className="flex flex-col gap-1.25 min-w-0">
                          <b className="text-[12.5px] text-strong font-semibold">
                            {f.label}
                            {f.req ? (
                              <i className="text-[#a12a2a] not-italic"> *</i>
                            ) : null}
                          </b>
                          <div className={f.inCls}>
                            {f.hasOpts ? (
                              <>
                                {(f.opts || []).map((o, i_o) => (
                                  <span key={i_o} className="border border-line-strong rounded-full py-0 px-2 text-[12px] text-[#4b5563] bg-[#f7f8fa]">{o.t}</span>
                                ))}
                              </>
                            ) : null}
                            {f.noOpts ? (
                              <>
                                {f.ph}
                              </>
                            ) : null}
                          </div>
                          {f.hasCond ? (
                            <span className={f.condCls}>{f.cond}</span>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              ) : null}
              {isK ? (
                <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-3.5 items-start">
                  <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                    <div className={TH}>
                      <div><h3 className="m-0">Danh mục tiêu chí Điểm K · 33</h3><small className="muted">19 tiêu chí thưởng · 14 tiêu chí phạt · 1 đã vô hiệu hóa</small></div>
                      <div className="segmented w-62.5" role="radiogroup" aria-label="Lọc loại">
                        {(kfOpts || []).map((o, i_o) => (
                          <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                        ))}
                      </div>
                    </div>
                    <div className={`${ROW_H} ${COLS.k}`}>
                      <span>Mã</span>
                      <span>Tên tiêu chí · phạm vi</span>
                      <span>Loại</span>
                      <span className={NUM}>Tối đa</span>
                      <span>Trạng thái</span>
                    </div>
                    {(kRows || []).map((k, i_k) => (
                      <button key={i_k} className={k.cls} type="button" onClick={k.pick}>
                        <span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">{k.code}</span>
                        <span><span className="block">{k.name}</span><small className="muted">{k.scope}</small></span>
                        <span><span className={k.typeChip}>{k.type}</span></span>
                        <span className={`${NUM} font-semibold`}>{k.max}</span>
                        <span><span className={k.stChip}>{k.st}</span></span>
                      </button>
                    ))}
                    <div className="flex justify-between items-center gap-2.5 py-2.25 px-3.5 border-t border-t-line text-[12px] text-muted bg-[#fbfbfc]">
                      <span>Đang hiện {kShown} / {kTotal} tiêu chí</span>
                      <button className="btn sm" type="button">Thêm tiêu chí</button>
                    </div>
                  </section>
                  <section className="card flex flex-col gap-2.5">
                    <div className="row-between"><h3 className="m-0">Sửa tiêu chí {ksel.code}</h3><span className={ksel.stChip}>{ksel.st}</span></div>
                    <div className="af m-0">
                      <span className="af-label">Tên tiêu chí</span>
                      <input className="input" defaultValue={ksel.name} aria-label="Tên tiêu chí" readOnly />
                    </div>
                    <div className="af m-0"><span className="af-label">Mô tả</span><div className={`${IN} text-strong min-h-13 items-start`}>{ksel.desc}</div></div>
                    <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-2.5 items-end">
                      <div className="af m-0">
                        <span className="af-label">Điểm tối đa</span>
                        <input className="input" defaultValue={ksel.maxN} aria-label="Điểm tối đa" readOnly />
                      </div>
                      <div className="af m-0">
                        <span className="af-label">Loại</span>
                        <div className="segmented grid-cols-[1fr_1fr]">
                          {(ksel.types || []).map((o, i_o) => (
                            <button key={i_o} className={o.cls} type="button">{o.label}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="af m-0">
                      <span className="af-label">Phạm vi</span>
                      <div className="segmented">
                        {(ksel.scopes || []).map((o, i_o) => (
                          <button key={i_o} className={o.cls} type="button">{o.label}</button>
                        ))}
                      </div>
                    </div>
                    <div className="callout info"><span>{ksel.used}</span></div>
                    <small className="muted">
                      Điểm tối đa là trần cho tổng điểm của tiêu chí trên một công việc trong kỳ, cộng mọi hồ sơ. Điểm tối đa từ 1 đến 5; điểm phạt nhập số dương.
                    </small>
                    <div className="flex gap-2 justify-end">
                      <button className="btn sm" type="button">{ksel.toggleLabel}</button>
                      <button className="btn sm primary" type="button">Lưu</button>
                    </div>
                  </section>
                </div>
              ) : null}
              {isKnl ? (
                <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-3.5 items-start">
                  <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                    <div className={TH}>
                      <div><h3 className="m-0">Danh mục KNL · 7</h3><small className="muted">Khung năng lực dùng để phân bổ trên công việc và đánh giá 6 tháng</small></div>
                      <button className="btn sm" type="button">Thêm KNL</button>
                    </div>
                    <div className={`${ROW_H} ${COLS.knl}`}><span>Mã</span><span>Tên KNL · hiệu lực</span><span>Trạng thái</span></div>
                    {(knlRows || []).map((k, i_k) => (
                      <button key={i_k} className={k.cls} type="button" onClick={k.pick}>
                        <span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">{k.code}</span>
                        <span><span className="block">{k.name}</span><small className="muted">{k.eff}</small></span>
                        <span><span className={k.stChip}>{k.st}</span></span>
                      </button>
                    ))}
                  </section>
                  <section className="card flex flex-col gap-2.5">
                    <div className="row-between"><h3 className="m-0">{knl.code} · {knl.name}</h3><span className={knl.stChip}>{knl.st}</span></div>
                    <p className="small m-0">{knl.desc}</p>
                    <dl className="kv plain">
                      <div><dt>Hiệu lực từ</dt><dd>{knl.from}</dd></div>
                      <div><dt>Hiệu lực đến</dt><dd>{knl.to}</dd></div>
                      <div><dt>Còn hiệu lực</dt><dd>{knl.live}</dd></div>
                    </dl>
                    <b className="text-[13px] text-strong">Mức KNL · 9 mức</b>
                    <div className="grid grid-cols-9 gap-1.5">
                      {(levels || []).map((l, i_l) => (
                        <span key={i_l} className={l.cls}>{l.t}</span>
                      ))}
                    </div>
                    <div className="callout info"><span>{knl.used}</span></div>
                    <div className="flex gap-2 justify-end">
                      <button className="btn sm" type="button">Vô hiệu hóa</button>
                      <button className="btn sm primary" type="button">Lưu</button>
                    </div>
                  </section>
                </div>
              ) : null}
              {isKnlcn ? (
                <>
                  <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                    <div className={TH}>
                      <div>
                        <h3 className="m-0">KNL & hệ số Pi cá nhân · Phòng Tổng hợp</h3>
                        <small className="muted">Mỗi dòng là một giai đoạn: một người, một KNL, một hệ số Pi trong một khoảng ngày</small>
                      </div>
                      <div className="flex gap-2">
                        <button className="btn sm" type="button" onClick={toggleCopy}>Sao chép từ kỳ trước</button>
                        <button className="btn sm primary" type="button" onClick={toggleAdd}>Thêm giai đoạn</button>
                      </div>
                    </div>
                    <div className={`${ROW_H} ${COLS.pi}`}>
                      <span>Cán bộ</span>
                      <span>KNL</span>
                      <span className={NUM}>Pi</span>
                      <span>Từ ngày</span>
                      <span>Đến ngày</span>
                      <span>Tình trạng</span>
                    </div>
                    {(piRows || []).map((p, i_p) => (
                      <div key={i_p} className={p.cls}>
                        <span className={WHO}><span className="w-6 h-6 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{p.ini}</span><span>{p.who}</span></span>
                        <span>{p.knl}</span>
                        <span className={`${NUM} font-semibold`}>{p.pi}</span>
                        <span>{p.from}</span>
                        <span>{p.to}</span>
                        <span><span className={p.stChip}>{p.st}</span></span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center gap-2.5 py-2.25 px-3.5 border-t border-t-line text-[12px] text-muted bg-[#fbfbfc]"><span>Đang hiện 4 / 12 người của phòng</span><span>Pi hiện tại dùng khi tính Kết quả công việc</span></div>
                  </section>
                  {pcOpen ? (
                    <section className="card flex flex-col gap-2.5">
                      <h3 className="m-0">Thêm giai đoạn</h3>
                      <div className="grid grid-cols-[150px_minmax(0,1fr)_80px_120px_auto] gap-2.5 items-end">
                        <div className="af m-0">
                          <span className="af-label">Cán bộ</span>
                          <input className="input" defaultValue="Đỗ Văn Long" aria-label="Cán bộ" readOnly />
                        </div>
                        <div className="af m-0">
                          <span className="af-label">KNL</span>
                          <div className="segmented grid-cols-[1fr_1fr]" role="radiogroup" aria-label="KNL">
                            {(pcKnls || []).map((o, i_o) => (
                              <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                            ))}
                          </div>
                        </div>
                        <div className="af m-0">
                          <span className="af-label">Pi</span>
                          <input className={pc.piCls} value={pc.pi} onChange={pc.setPi} aria-label="Hệ số Pi" />
                        </div>
                        <div className="af m-0">
                          <span className="af-label">Từ ngày</span>
                          <input className={pc.fromCls} value={pc.from} onChange={pc.setFrom} placeholder="dd/mm/yyyy" aria-label="Từ ngày" />
                        </div>
                        <button className="btn primary" type="button" onClick={savePc}>Lưu giai đoạn</button>
                      </div>
                      <div className={pc.msgCls}><span>{pc.msg}</span></div>
                      <small className="muted">
                        Pi lớn hơn 0 và nhỏ hơn 2, tối đa 2 chữ số thập phân. Giai đoạn đang mở của cùng KNL tự đóng vào ngày trước Từ ngày mới.
                      </small>
                    </section>
                  ) : null}
                  {pcCopy ? (
                    <section className="card flex flex-col gap-2">
                      <h3 className="m-0">Sao chép từ kỳ trước</h3>
                      <p className="small m-0">Sao chép các giai đoạn đang áp dụng của Phòng Tổng hợp sang kỳ bắt đầu <b>01/01/2027</b>, giữ nguyên KNL và Pi.</p>
                      <div className="callout info"><span><b>Sẽ tạo 11 giai đoạn, bỏ qua 1 người</b> (Nguyễn Văn An đã có giai đoạn từ 01/01/2027).</span></div>
                      <div className="flex gap-2 justify-end">
                        <button className="btn sm" type="button" onClick={toggleCopy}>Hủy</button>
                        <button className="btn sm primary" type="button">Chạy sao chép</button>
                      </div>
                    </section>
                  ) : null}
                </>
              ) : null}
              {isUser ? (
                <>
                  <div className="tabs" role="tablist" aria-label="Danh sách người dùng">
                    {(uTabs || []).map((t, i_t) => (
                      <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                    ))}
                  </div>
                  {uAll ? (
                    <>
                      <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-3.5 items-start">
                        <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                          <div className={TH}>
                            <label className="search flex-[0_1_300px]">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                              </svg>
                              <input className="input sm w-full" placeholder="Tìm tên, mã nhân viên, phòng" aria-label="Tìm người dùng" />
                            </label>
                            <small className="muted">Đồng bộ từ eOffice/HRM lúc 01:00 hằng ngày</small>
                          </div>
                          <div className={`${ROW_H} ${COLS.u}`}><span>Người dùng · phòng hiện tại</span><span>Vai trò</span><span>Quản trị</span></div>
                          {(users || []).map((u, i_u) => (
                            <button key={i_u} className={u.cls} type="button" onClick={u.pick}>
                              <span className={WHO}>
                                <span className="w-6 h-6 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{u.ini}</span>
                                <span>
                                  <span className="block overflow-hidden text-ellipsis">{u.name}</span>
                                  <small className="muted">{u.code} · {u.unit}</small>
                                </span>
                              </span>
                              <span><span className="chip chip-plain">{u.role}</span></span>
                              <span className="small">{u.adm}</span>
                            </button>
                          ))}
                          <div className="flex justify-between items-center gap-2.5 py-2.25 px-3.5 border-t border-t-line text-[12px] text-muted bg-[#fbfbfc]"><span>Đang hiện 8 / 1.240 người dùng</span><span>38 đơn vị</span></div>
                        </section>
                        <section className="flex flex-col gap-2.5">
                          <div className="card py-3.5 px-4 flex gap-2.5 items-center">
                            <span className="w-9 h-9 text-[13px] rounded-full bg-[#e8edf8] text-primary font-semibold inline-flex items-center justify-center flex-none">{us.ini}</span>
                            <div className="flex-1 min-w-0">
                              <b className="text-strong text-[15px]">{us.name}</b>
                              <small className="muted block">{us.code} · {us.unit}</small>
                            </div>
                            <span className={us.stChip}>{us.st}</span>
                          </div>
                          <div className="flex flex-col gap-2 p-3 border border-line rounded-xl bg-white">
                            <div className="flex justify-between items-baseline gap-2"><b className="text-[13.5px] text-strong">Vai trò nghiệp vụ</b></div>
                            <div className="segmented" role="radiogroup" aria-label="Vai trò nghiệp vụ">
                              {(us.roles || []).map((o, i_o) => (
                                <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                              ))}
                            </div>
                            <div className="text-[12px] text-primary bg-[#f2f5fc] rounded-lg py-1.25 px-2 leading-[1.45]">{us.roleMap}</div>
                          </div>
                          <div className="flex flex-col gap-2 p-3 border border-line rounded-xl bg-white">
                            <div className="flex justify-between items-baseline gap-2"><b className="text-[13.5px] text-strong">Quyền quản trị</b></div>
                            <div className="segmented" role="radiogroup" aria-label="Quyền quản trị">
                              {(us.adms || []).map((o, i_o) => (
                                <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                              ))}
                            </div>
                            <div className="text-[12px] text-primary bg-[#f2f5fc] rounded-lg py-1.25 px-2 leading-[1.45]">{us.admMap}</div>
                          </div>
                          <div className="flex flex-col gap-2 p-3 border border-line rounded-xl bg-white">
                            <div className="flex justify-between items-baseline gap-2"><b className="text-[13.5px] text-strong">Đơn vị công tác</b></div>
                            {(us.asg || []).map((a, i_a) => (
                              <div key={i_a} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-center py-1.75 px-2.25 border border-line rounded-[10px] text-[13px]">
                                <span><b className="font-semibold text-strong">{a.unit}</b><small className="muted block">{a.range}</small></span>
                                <span className={a.chip}>{a.st}</span>
                              </div>
                            ))}
                            <button className="btn sm self-start" type="button" onClick={openBg}>Gán / chuyển đơn vị</button>
                            <div className="text-[12px] text-primary bg-[#f2f5fc] rounded-lg py-1.25 px-2 leading-[1.45]">Gán đơn vị mới thì phân công hiện tại tự kết thúc vào ngày trước đó.</div>
                          </div>
                        </section>
                      </div>
                      {bgOpen ? (
                        <section className="card flex flex-col gap-3">
                          <div className="row-between">
                            <div>
                              <p className="eyebrow">Bàn giao khi chuyển phòng</p>
                              <h3 className="m-0">Chuyển Đỗ Văn Long sang Phòng Kế hoạch từ 05/12/2026</h3>
                            </div>
                            <button className="icon-btn w-7.5 h-7.5" type="button" aria-label="Đóng" onClick={closeBg}>✕</button>
                          </div>
                          <div className="callout warn">
                            <span>
                              <b>“Đỗ Văn Long” còn 4 việc chưa xong ở “Phòng Tổng hợp”.</b>
                              {" Chưa đổi phòng được cho tới khi hồ sơ bàn giao được duyệt. Các việc ở lại phòng và chuyển cho người nhận, giữ nguyên vai trò và tỷ lệ % KNL."}
                            </span>
                          </div>
                          <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-3.5 items-start">
                            <div className="border border-line rounded-[14px] bg-white overflow-hidden">
                              <div className={`${ROW_H} grid-cols-[minmax(0,1fr)_78px_48px_50px]`}><span>Công việc</span><span>Vai trò</span><span className={NUM}>% KNL</span><span>Hạn</span></div>
                              {(bgTasks || []).map((t, i_t) => (
                                <div key={i_t} className={rowCls('grid-cols-[minmax(0,1fr)_78px_48px_50px]')}>
                                  <span>
                                    <span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">{t.code}</span>
                                    <span className="block overflow-hidden text-ellipsis whitespace-nowrap">{t.name}</span>
                                  </span>
                                  <span><span className={t.roleChip}>{t.role}</span></span>
                                  <span className={NUM}>{t.pct}</span>
                                  <span>{t.due}</span>
                                </div>
                              ))}
                              <div className="flex justify-between items-center gap-2.5 py-2.25 px-3.5 border-t border-t-line text-[12px] text-muted bg-[#fbfbfc]"><span>Sau bàn giao: người nhận = {bgTo.name}</span><span>giữ nguyên vai trò và %</span></div>
                            </div>
                            <div className="flex flex-col gap-2.5">
                              <b className="text-[13.5px] text-strong">Người nhận</b>
                              <div className="flex gap-1.5 flex-wrap">
                                {(bgPicks || []).map((p, i_p) => (
                                  <button key={i_p} className={p.cls} type="button" aria-pressed={p.on} onClick={p.pick}>{p.label}</button>
                                ))}
                              </div>
                              <small className="muted">Mặc định là trưởng phòng.</small>
                              <div className="flex flex-col gap-0 [counter-reset:st]">
                                {(bgSteps || []).map((s, i_s) => (
                                  <div key={i_s} className={STEP}><i className={STEP_I + STEP_T[s.tone]}>{s.n}</i><span>{s.t}<small className="block text-muted text-[12px]">{s.sub}</small></span></div>
                                ))}
                              </div>
                              {bgNotSent ? (
                                <button className="btn primary self-start" type="button" onClick={sendBg}>Gửi hồ sơ bàn giao</button>
                              ) : null}
                              {bgSent ? (
                                <div className="callout info">
                                  <span>
                                    {"Đã gửi hồ sơ "}
                                    <b>HS-2026-0918 “Bàn giao khi chuyển phòng”</b>
                                    . Chờ Lãnh đạo Phòng Tổng hợp duyệt; phòng và người chủ trì chỉ đổi sau khi duyệt.
                                  </span>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        </section>
                      ) : null}
                    </>
                  ) : null}
                  {uWait ? (
                    <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                      <div className={TH}>
                        <div>
                          <h3 className="m-0">Chờ kích hoạt · 3</h3>
                          <small className="muted">Tài khoản mới từ lần đồng bộ HRM 04/12 01:00 chưa được kích hoạt. Kích hoạt hàng loạt theo đơn vị.</small>
                        </div>
                        <div className="flex gap-2">
                          <span className="chip chip-plain">Đơn vị: Phòng Kỹ thuật</span>
                          <button className="btn sm primary" type="button" onClick={activate}>{actLabel}</button>
                        </div>
                      </div>
                      <div className={`${ROW_H} grid-cols-[28px_minmax(0,1.3fr)_minmax(0,1fr)_150px_120px]`}>
                        <span />
                        <span>Người dùng</span>
                        <span>Đơn vị (eOffice)</span>
                        <span>Đồng bộ lúc</span>
                        <span>Trạng thái</span>
                      </div>
                      {(waits || []).map((w, i_w) => (
                        <div key={i_w} className={rowCls('grid-cols-[28px_minmax(0,1.3fr)_minmax(0,1fr)_150px_120px]')}>
                          <span><input className="cb" type="checkbox" aria-label={w.aria} defaultChecked /></span>
                          <span className={WHO}><span className="w-6 h-6 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{w.ini}</span><span>{w.name} <small className="muted">{w.code}</small></span></span>
                          <span>{w.unit}</span>
                          <span className="small">{w.at}</span>
                          <span><span className={w.stChip}>{w.st}</span></span>
                        </div>
                      ))}
                      <div className="flex justify-between items-center gap-2.5 py-2.25 px-3.5 border-t border-t-line text-[12px] text-muted bg-[#fbfbfc]">
                        <span>Kích hoạt chỉ mở tài khoản. Muốn dùng Giao việc, đơn vị phải được giao gói Giao việc và người đó phải có vai trò nghiệp vụ.</span>
                        <span>Người chưa có vai trò sẽ thấy trang “Chưa phân quyền”</span>
                      </div>
                    </section>
                  ) : null}
                </>
              ) : null}
              {isTn ? (
                <>
                  <div className="flex gap-1.25 flex-wrap items-center">
                    <span className="small muted">Đơn vị:</span>
                    {(tnUnits || []).map((u, i_u) => (
                      <button key={i_u} className={u.cls} type="button" onClick={u.pick}>{u.name}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-3.5 items-start">
                    <section className="card flex flex-col gap-2.5">
                      <div className="row-between">
                        <div><p className="eyebrow">Bộ Giao việc · 10/10 gói đã cài</p><h3 className="m-0">{tnUnit.name}</h3></div>
                        <span className="chip chip-plain">{tnUnit.sub}</span>
                      </div>
                      <div>
                        {(tnPacks || []).map((p, i_p) => (
                          <div key={i_p} className="grid grid-cols-[minmax(0,1fr)_136px_112px] gap-2 items-center py-1.5 px-0 border-t border-t-line text-[13px] first:border-t-0">
                            <span>{p.name}<small className="block text-[#9aa1ad] text-[11px]">{p.dep}</small></span>
                            <button className={p.cls} type="button" onClick={p.pick} title={p.tip}>{p.role}</button>
                            <span className="text-[12px] text-[#4b5563] leading-[1.35]">
                              {p.effPre}
                              <b className={p.effCls}>{p.eff}</b>
                              {p.hasNote ? (
                                <>
                                  <br />
                                  <span className={p.noteCls}>{p.note}</span>
                                </>
                              ) : null}
                            </span>
                          </div>
                        ))}
                      </div>
                      {tnHasErr ? (
                        <div className="banner err" role="alert">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M12 3 2 20h20zM12 10v4M12 17h.01" />
                          </svg>
                          <span>{tnErrMsg}</span>
                        </div>
                      ) : null}
                      <div className="row-between border-t border-t-line pt-2.5">
                        <small className="muted">Bấm để đổi: Kế thừa → Sử dụng → Quản lý → Ẩn</small>
                        <a className="btn sm" href="#/PackManage">Mở Quản lý gói</a>
                      </div>
                    </section>
                    <section className="card flex flex-col gap-2">
                      <h3 className="m-0">Cài đặt theo đơn vị</h3>
                      <p className="eyebrow mt-1 mb-0 mx-0">Giao việc</p>
                      <div className={LN}><span className="text-muted">Ngưỡng cảnh báo</span><span><b>{tnWarn.v}</b> <small className="muted">{tnWarn.src}</small></span></div>
                      <p className="eyebrow mt-1.5 mb-0 mx-0">Nhắc hạn</p>
                      <div className={LN}><span className="text-muted">Giờ nhắc</span><span><b>{tnHour.v}</b> <small className="muted">{tnHour.src}</small></span></div>
                      <div className={LN}><span className="text-muted">Kênh</span><span><b>{tnCh.v}</b> <small className="muted">{tnCh.src}</small></span></div>
                      <div className={LN}><span className="text-muted">Gửi nhắc</span><span>{tnRemind}</span></div>
                      <p className="eyebrow mt-1.5 mb-0 mx-0">Báo cáo tuần</p>
                      <div className={LN}><span className="text-muted">Hạn nộp</span><span><b>{tnBct.v}</b> <small className="muted">{tnBct.src}</small></span></div>
                      <div className="row-between border-t border-t-line pt-2.5">
                        <small className="muted">Để trống thì dùng giá trị của đơn vị cấp trên.</small>
                        {tnHourCan ? (
                          <button className="btn sm" type="button" onClick={tnHourAct}>{tnHourLabel}</button>
                        ) : null}
                      </div>
                    </section>
                  </div>
                </>
              ) : null}
              {isKenh ? (
                <>
                  <div className="tabs" role="tablist" aria-label="Nhắn tin">
                    {(kTabs || []).map((t, i_t) => (
                      <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                    ))}
                  </div>
                  {kIsKet ? (
                    <>
                      <div className="flex gap-2.5 items-center flex-wrap">
                        <span className="small muted">Máy chủ do quản trị hệ thống khai; đơn vị chọn kênh ở “Kênh gửi theo đơn vị”.</span>
                        <span className="grow" />
                        <span className="small muted">Thông báo trong ứng dụng luôn được lưu, kể cả khi mọi kênh ngoài lỗi</span>
                      </div>
                      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-3.5 items-start">
                        <section className="flex flex-col gap-2.25 p-3.5 border border-line rounded-[14px] bg-white">
                          <div className="flex items-center gap-2 flex-wrap">
                            <b className="text-[14.5px] text-strong">eOffice</b>
                            <span className="chip chip-ok">Chính thức</span>
                            <span className="grow" />
                            <span className="chip chip-ok">Đang chạy</span>
                          </div>
                          <div className={LN}><span className="text-muted">Máy chủ đã khai</span><span><span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">eoffice_api</span></span></div>
                          <div className={LN}><span className="text-muted">Mã ứng dụng</span><span>MIRAIKOBO-GV</span></div>
                          <div className={LN}><span className="text-muted">Đơn vị chọn kênh</span><span>{chUse.eo}</span></div>
                          <div className={LN}>
                            <span className="text-muted">Khóa bí mật</span>
                            <span><span className="font-mono text-[12px] text-[#0f6b4e] bg-[#e3f4ec] rounded-md py-px px-1.75">đã cấu hình</span> <small className="muted">không bao giờ hiện lại; để trống = giữ nguyên</small></span>
                          </div>
                          <div className="row-between">
                            <small className="muted">Gửi tin vào hộp thư eOffice của người nhận.</small>
                            <button className="btn sm" type="button">Sửa</button>
                          </div>
                        </section>
                        <section className="flex flex-col gap-2.25 p-3.5 border border-line rounded-[14px] bg-white">
                          <div className="flex items-center gap-2 flex-wrap">
                            <b className="text-[14.5px] text-strong">Zalo</b>
                            <span className="chip chip-plain">Qua cổng</span>
                            <span className="grow" />
                            <span className={zalo.stChip}>{zalo.st}</span>
                          </div>
                          <div className={LN}><span className="text-muted">Máy chủ đã khai</span><span><span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">zalo_gateway</span></span></div>
                          <div className={LN}>
                            <span className="text-muted">Khóa gọi cổng</span>
                            <span><span className="font-mono text-[12px] text-[#0f6b4e] bg-[#e3f4ec] rounded-md py-px px-1.75">đã cấu hình</span> <small className="muted">không bao giờ hiện lại</small></span>
                          </div>
                          <div className={LN}><span className="text-muted">Đơn vị chọn kênh</span><span>{chUse.zl}</span></div>
                          <b className="text-[13px] text-strong mt-0.5">Đăng nhập Zalo bằng QR</b>
                          <div className="flex gap-3 items-center p-2.5 border border-line rounded-xl bg-[#fbfbfc]">
                            {zalo.isQr ? (
                              <span className="w-29.5 h-29.5 rounded-[10px] border border-line-strong bg-white [background-image:linear-gradient(90deg,#141820_50%,transparent_50%),linear-gradient(#141820_50%,transparent_50%)] [background-size:14px_14px,14px_14px] opacity-86 flex-none" aria-label="Mã QR đăng nhập Zalo" />
                            ) : null}
                            <div className="flex-1 flex flex-col gap-1.5 text-[13px]">
                              <b className="text-strong">{zalo.title}</b>
                              <span className="small muted">{zalo.desc}</span>
                              <div className="flex gap-1.5">
                                {(zalo.btns || []).map((b, i_b) => (
                                  <button key={i_b} className={b.cls} type="button" onClick={b.pick}>{b.label}</button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </section>
                      </div>
                    </>
                  ) : null}
                  {kIsDv ? (
                    <>
                      <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                        <div className={`${ROW_H} ${COLS.kdv}`}><span>Đơn vị</span><span>Đặt tại đơn vị này</span><span>Đang áp dụng</span></div>
                        {(kdvRows || []).map((r, i_r) => (
                          <button key={i_r} className={r.cls} type="button" onClick={r.pick}>
                            <span className="font-semibold text-strong" style={{ paddingLeft: `${r.pad}px` }}>{r.name}</span>
                            <span className="flex gap-1.25 flex-wrap items-center">
                              {(r.set || []).map((c, i_c) => (
                                <span key={i_c} className={c.cls}>{c.t}</span>
                              ))}
                            </span>
                            <span className="flex gap-1.25 flex-wrap items-center">
                              {(r.eff || []).map((c, i_c) => (
                                <span key={i_c} className={c.cls}>{c.t}</span>
                              ))}
                              <small className="muted">{r.by}</small>
                            </span>
                          </button>
                        ))}
                      </section>
                      <section className="card flex flex-col gap-2.5">
                        <div className="row-between">
                          <h3 className="m-0">Kênh gửi của {kdv.name}</h3>
                          <div className="segmented w-105" role="radiogroup" aria-label="Cách đặt">
                            {(kdv.modes || []).map((o, i_o) => (
                              <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                            ))}
                          </div>
                        </div>
                        {kdv.isPick ? (
                          <div className="flex gap-1.25 flex-wrap items-center">
                            {(kdv.chs || []).map((c, i_c) => (
                              <button key={i_c} className={c.cls} type="button" aria-pressed={c.on} onClick={c.pick}>{c.t}</button>
                            ))}
                          </div>
                        ) : null}
                        <small className="muted">Kế thừa thì dùng kênh gửi của đơn vị cấp trên. Thông báo trong ứng dụng luôn được gửi.</small>
                      </section>
                    </>
                  ) : null}
                  {kIsLog ? (
                    <div className="grid grid-cols-[300px_minmax(0,1fr)] gap-3.5 items-start">
                      <section className="card flex flex-col gap-2.5">
                        <h3 className="m-0">Liên kết Zalo của tôi</h3>
                        <p className="small muted m-0">Trần Minh Quân · nhận tin của Giao việc qua Zalo, tài khoản gửi “Giao việc · Công ty Demo”</p>
                        <div className="flex flex-col gap-0 [counter-reset:st]">
                          {(lkSteps || []).map((s, i_s) => (
                            <div key={i_s} className={STEP}><i className={STEP_I + STEP_T[s.tone]}>{s.n}</i><span>{s.t}<small className="block text-muted text-[12px]">{s.sub}</small></span></div>
                          ))}
                        </div>
                        {lkCode ? (
                          <>
                            <div className="flex gap-1.5" aria-label="Mã liên kết">
                              <span className={OTP}>4</span>
                              <span className={OTP}>8</span>
                              <span className={OTP}>2</span>
                              <span className={OTP}>9</span>
                              <span className={OTP}>1</span>
                              <span className={OTP}>3</span>
                            </div>
                            <small className="muted">Hết hạn sau 15 phút · gửi mã này cho tài khoản Zalo “Giao việc · Công ty Demo”</small>
                          </>
                        ) : null}
                        {" "}
                        <button className="btn sm primary self-start" type="button" onClick={lkNext}>{lkBtn}</button>
                        {" "}
                        <small className="muted">Chỉ liên kết đã xác minh mới nhận được tin. Mã chỉ hiện cho chính chủ.</small>
                      </section>
                      <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                        <div className={TH}><div><h3 className="m-0">Nhật ký gửi</h3><small className="muted">Tin gửi qua kênh ngoài ứng dụng</small></div></div>
                        <div className={`${ROW_H} grid-cols-[76px_minmax(0,1fr)_minmax(0,1fr)_176px]`}>
                          <span>Thời gian</span>
                          <span>Người nhận · loại tin</span>
                          <span>Kênh · chi tiết</span>
                          <span>Kết quả</span>
                        </div>
                        {(logs || []).map((l, i_l) => (
                          <div key={i_l} className={rowCls('grid-cols-[76px_minmax(0,1fr)_minmax(0,1fr)_176px]')}>
                            <span className="small">{l.at}</span>
                            <span><span className="block">{l.to}</span><small className="muted">{l.kind}</small></span>
                            <span><span className="block text-[12.5px]">{l.ch}</span><small className="muted">{l.note}</small></span>
                            <span><span className={l.chip}>{l.st}</span><small className="block font-mono text-[11px] text-muted">{l.code}</small></span>
                          </div>
                        ))}
                      </section>
                    </div>
                  ) : null}
                </>
              ) : null}
              {isVh ? (
                <>
                  <div className="tabs" role="tablist" aria-label="Vận hành">
                    {(vTabs || []).map((t, i_t) => (
                      <button key={i_t} className={t.cls} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
                    ))}
                  </div>
                  {vIsSync ? (
                    <div className="grid grid-cols-[minmax(0,1fr)_360px] gap-3.5 items-start">
                      <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                        <div className={TH}>
                          <div>
                            <h3 className="m-0">Đồng bộ nhân sự eOffice</h3>
                            <small className="muted">Nguồn chỉ đọc “Nhân sự eOffice” · chạy 01:00 hằng ngày · <span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">eoffice_api</span></small>
                          </div>
                          <div className="flex gap-2">
                            <a className="btn sm" href="#/ApiSource">Mở nguồn ngoài</a>
                            <button className="btn sm primary" type="button">Chạy ngay</button>
                          </div>
                        </div>
                        <div className={`${ROW_H} ${COLS.sync}`}>
                          <span>Lần chạy</span>
                          <span>Trạng thái</span>
                          <span className={NUM}>Xử lý</span>
                          <span className={NUM}>Đạt</span>
                          <span className={NUM}>Lỗi</span>
                        </div>
                        {(runs || []).map((r, i_r) => (
                          <button key={i_r} className={r.cls} type="button" onClick={r.pick}>
                            <span><span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">{r.id}</span> <span className="small">{r.at}</span></span>
                            <span><span className={r.chip}>{r.st}</span></span>
                            <span className={NUM}>{r.n}</span>
                            <span className={NUM}>{r.ok}</span>
                            <span className={NUM}>{r.err}</span>
                          </button>
                        ))}
                        <div className="py-3 px-3.5 border-t border-t-line bg-[#fbfbfc] flex flex-col gap-1">
                          <b className="text-[13px] text-strong">Lần {run.id} · {run.st}</b>
                          {(run.lines || []).map((l, i_l) => (
                            <span key={i_l} className="small">{l.t}</span>
                          ))}
                        </div>
                      </section>
                      <section className="flex flex-col gap-3">
                        <div className="card flex flex-col gap-2 p-4">
                          <b className="text-strong">Từ HRM vào MiraiKobo</b>
                          <p className="small m-0">Tài khoản mới đồng bộ về <b>chưa được kích hoạt</b>, nằm ở Người dùng & phân quyền › Chờ kích hoạt.</p>
                          <button className="btn sm self-start" type="button" onClick={goWait}>Xem 3 người chờ kích hoạt</button>
                        </div>
                        <div className="border border-line rounded-[14px] bg-white overflow-hidden">
                          <div className={TH}>
                            <div>
                              <b className="text-strong">Ghép đơn vị eOffice</b>
                              <small className="muted block">Cây đơn vị: 38 đơn vị · 1 mã chưa ghép</small>
                            </div>
                          </div>
                          {(maps || []).map((m, i_m) => (
                            <div key={i_m} className={rowCls('grid-cols-[112px_14px_minmax(0,1fr)]')}>
                              <span className="font-mono text-[11.5px] text-[#4b5563] bg-[#eef0f3] rounded-md py-px px-1.5 whitespace-nowrap overflow-hidden text-ellipsis inline-block max-w-full">{m.code}</span>
                              <span className="muted">→</span>
                              <span>
                                {m.ok ? (
                                  <>
                                    {m.unit}
                                  </>
                                ) : null}
                                {m.no ? (
                                  <>
                                    <button className="btn sm" type="button">Chọn đơn vị…</button>
                                    {" "}
                                    <small className="text-[#a12a2a]">2 người đang chờ</small>
                                  </>
                                ) : null}
                              </span>
                            </div>
                          ))}
                        </div>
                      </section>
                    </div>
                  ) : null}
                  {vIsAudit ? (
                    <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                      <div className={TH}>
                        <div>
                          <h3 className="m-0">Nhật ký thao tác</h3>
                          <small className="muted">Thay đổi dữ liệu và thao tác quản trị (giao gói, quyền, máy chủ đã khai)</small>
                        </div>
                        <div className="flex gap-1.25 flex-wrap items-center">
                          {(audF || []).map((c, i_c) => (
                            <button key={i_c} className={c.cls} type="button" onClick={c.pick}>{c.t}</button>
                          ))}
                        </div>
                      </div>
                      <div className={`${ROW_H} grid-cols-[104px_minmax(0,1fr)_minmax(0,1.3fr)_150px]`}><span>Thời gian</span><span>Đối tượng</span><span>Hành động</span><span>Người thực hiện</span></div>
                      {(auds || []).map((a, i_a) => (
                        <div key={i_a} className={rowCls('grid-cols-[104px_minmax(0,1fr)_minmax(0,1.3fr)_150px]')}>
                          <span className="small">{a.at}</span>
                          <span>{a.obj}</span>
                          <span className="small">{a.act}</span>
                          <span className={WHO}><span className="w-6 h-6 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">{a.ini}</span><span>{a.who}</span></span>
                        </div>
                      ))}
                    </section>
                  ) : null}
                  {vIsErr ? (
                    <section className="border border-line rounded-[14px] bg-white overflow-hidden">
                      <div className={TH}>
                        <div><h3 className="m-0">Nhật ký lỗi</h3><small className="muted">Lỗi của luồng tự động, nguồn ngoài và máy chủ</small></div>
                        <span className="chip chip-warn">{errOpen} chưa xử lý</span>
                      </div>
                      <div className={`${ROW_H} grid-cols-[104px_60px_minmax(0,1fr)_150px]`}><span>Thời gian</span><span>Mã</span><span>Thông báo</span><span>Trạng thái xử lý</span></div>
                      {(errs || []).map((e, i_e) => (
                        <div key={i_e} className={rowCls('grid-cols-[104px_60px_minmax(0,1fr)_150px]')}>
                          <span className="small">{e.at}</span>
                          <span><span className={e.codeChip}>{e.code}</span></span>
                          <span className="small">{e.msg}</span>
                          <span>
                            {e.done ? (
                              <span className="chip chip-ok">Đã xử lý</span>
                            ) : null}
                            {e.open ? (
                              <button className="btn sm" type="button" onClick={e.fix}>Đánh dấu đã xử lý</button>
                            ) : null}
                          </span>
                        </div>
                      ))}
                    </section>
                  ) : null}
                  {vIsHealth ? (
                    <div className="grid grid-cols-4 gap-3">
                      {(health || []).map((h, i_h) => (
                        <div key={i_h} className={h.cls}>
                          <span className="flex gap-2 items-center"><span className={h.dot} /><b className="text-[14px] text-strong">{h.name}</b></span>
                          <span className="small">{h.v}</span>
                          <small className="muted">{h.src}</small>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </>
              ) : null}
              {isSso ? (
                <>
                  <div className="flex gap-2.5 items-center">
                    <span className="small muted">Xem trước:</span>
                    <div className="segmented grid-cols-[repeat(4,1fr)] w-170 max-w-full" role="radiogroup" aria-label="Xem trước trang đăng nhập">
                      {(ssOpts || []).map((o, i_o) => (
                        <button key={i_o} className={o.cls} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>{o.label}</button>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-3.5 items-start">
                    <div className="border border-line-strong rounded-[14px] bg-bg overflow-hidden flex flex-col">
                      <div className="flex gap-1.5 items-center py-1.75 px-3 bg-white border-b border-b-line-strong text-[12px] text-muted"><i className={`${DOT} bg-line-strong`} /><i className={`${DOT} bg-line-strong`} /><i className={`${DOT} bg-line-strong`} /><span className="ml-2">{ssUrl}</span></div>
                      <div className="p-7 flex justify-center items-start min-h-107.5">
                        {ssLogin ? (
                          <div className={LC}>
                            <div className="flex items-center gap-2.5">
                              <span className={MK}>M</span>
                              <span><b className="text-strong">MiraiKobo</b><small className="muted block">Công ty Demo</small></span>
                            </div>
                            <h3 className="m-0">Đăng nhập</h3>
                            <p className="small muted m-0">Dùng tài khoản công ty để đăng nhập.</p>
                            <button className="btn primary justify-center" type="button">Đăng nhập bằng SSO của Công ty Demo</button>
                            <span className="small muted text-center">Đăng nhập tài khoản nội bộ chỉ mở khi SSO gặp sự cố</span>
                          </div>
                        ) : null}
                        {ssLocal ? (
                          <div className={LC}>
                            <div className="flex items-center gap-2.5">
                              <span className={MK}>M</span>
                              <span><b className="text-strong">MiraiKobo</b><small className="muted block">Công ty Demo</small></span>
                            </div>
                            <div className="callout warn"><span>SSO đang tạm gián đoạn. Vui lòng đăng nhập bằng tài khoản nội bộ.</span></div>
                            <div className="af m-0">
                              <span className="af-label">Tên đăng nhập</span>
                              <input className="input" placeholder="tên đăng nhập nội bộ" aria-label="Tên đăng nhập" readOnly />
                            </div>
                            <div className="af m-0">
                              <span className="af-label">Mật khẩu</span>
                              <input className="input" type="password" defaultValue="••••••••" aria-label="Mật khẩu" readOnly />
                            </div>
                            <button className="btn primary justify-center" type="button">Đăng nhập</button>
                          </div>
                        ) : null}
                        {ssLoop ? (
                          <div className={LC}>
                            <div className="flex items-center gap-2.5">
                              <span className={MK}>M</span>
                              <span><b className="text-strong">MiraiKobo</b><small className="muted block">Công ty Demo</small></span>
                            </div>
                            <div className="border border-[#f3c9c9] bg-[#fde7e7] text-[#a12a2a] rounded-[10px] py-2.25 px-2.75 text-[12.5px] leading-[1.45]">
                              <b className="block mb-0.5">Không nhận được phiên đăng nhập SSO</b>
                              Bạn đã đăng nhập ở cổng SSO nhưng MiraiKobo chưa nhận được phiên đăng nhập. Hãy thử lại hoặc liên hệ quản trị.
                            </div>
                            <button className="btn justify-center" type="button">Thử đăng nhập lại</button>
                          </div>
                        ) : null}
                        {ssNo ? (
                          <div className={LC}>
                            {ssNoWait ? (
                              <>
                                <span className="w-11 h-11 text-[14px] bg-[#fdf1dc] text-[#8a5300] rounded-full font-semibold inline-flex items-center justify-center flex-none">!</span>
                                <h3 className="m-0">Tài khoản chưa được phân quyền</h3>
                                <p className="small m-0">
                                  Bạn đã đăng nhập thành công bằng SSO, hệ thống nhận ra bạn là nhân viên của Công ty Demo, nhưng tài khoản chưa được cấp quyền dùng Giao việc.
                                </p>
                                <p className="small muted m-0">Quản trị viên đã nhận được thông báo. Khi được cấp quyền, bấm <b>Thử lại</b> để vào hệ thống.</p>
                                {ssStill ? (
                                  <small className="text-[#8a5300]">Vẫn chưa có quyền. Không gửi thêm thông báo cho quản trị trong 24 giờ.</small>
                                ) : null}
                                <div className="flex gap-2">
                                  <button className="btn primary" type="button" onClick={ssRetry}>Thử lại</button>
                                  <button className="btn" type="button">Đăng xuất</button>
                                </div>
                              </>
                            ) : null}
                            {ssIn ? (
                              <>
                                <span className="w-11 h-11 text-[14px] bg-[#e3f4ec] text-[#0f6b4e] rounded-full font-semibold inline-flex items-center justify-center flex-none">✓</span>
                                <h3 className="m-0">Đã được cấp quyền</h3>
                                <p className="small m-0">Tài khoản của bạn đã được cấp quyền dùng Giao việc. Đang chuyển tới Trang của tôi…</p>
                              </>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <section className="card flex flex-col gap-2.5">
                      <div className="row-between"><h3 className="m-0">Cấu hình đăng nhập</h3><span className={ssChip}>{ssChipText}</span></div>
                      {(ssConf || []).map((l, i_l) => (
                        <div key={i_l} className={LN}><span className="text-muted">{l.k}</span><span>{l.v}</span></div>
                      ))}
                      {ssNo ? (
                        <div className="border-t border-t-line pt-2.5 flex flex-col gap-2">
                          <b className="text-[13px] text-strong">Đang chờ cấp quyền · 1</b>
                          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 items-center py-1.75 px-2.25 border border-line rounded-[10px] text-[13px]">
                            <span className={WHO}>
                              <span className="w-6 h-6 rounded-full bg-[#e8edf8] text-primary text-[10px] font-semibold inline-flex items-center justify-center flex-none">BT</span>
                              <span>Bùi Đức Thắng <small className="muted">NV-0611 · Phòng Kỹ thuật</small></span>
                            </span>
                            <button className="btn sm" type="button" onClick={ssGrant}>{ssGrantLabel}</button>
                          </div>
                        </div>
                      ) : null}
                    </section>
                  </div>
                </>
              ) : null}
            </div>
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
