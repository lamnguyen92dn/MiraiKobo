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
const NAV = gvNav('proc');
// Nhãn loại bước (Hồ sơ, Luồng, Quy tắc, Dòng).
const TAG_B = 'inline-flex items-center py-0 px-1.75 h-4.75 rounded-full text-[11px] font-semibold whitespace-nowrap flex-none';
const TAG = {
  hoso: { label: 'Hồ sơ', long: 'Hồ sơ · cần duyệt', cls: TAG_B + ' bg-[#e8edf8] text-primary', color: '#1746a2', fl: 'Hồ sơ' },
  luong: { label: 'Luồng', long: 'Luồng · tự động', cls: TAG_B + ' bg-[#fdf1dc] text-[#8a5300]', color: '#b26b00', fl: 'Luồng tự động' },
  quytac: { label: 'Quy tắc', long: 'Quy tắc · kiểm tra', cls: TAG_B + ' bg-[#e3f4ec] text-[#0f6b4e]', color: '#0f6b4e', fl: 'Quy tắc' },
  dong: { label: 'Dòng', long: 'Dòng · nhập trực tiếp', cls: TAG_B + ' bg-[#eef0f3] text-[#4b5563]', color: '#7b8494', fl: 'Nhập dòng' }
};
const N = (id, label, sub, x, y, tone, kind, badge) => ({ id, label, sub: sub || '', x: Math.round(72 + (x - 80) * 1.09), y, tone: tone || 'blue', kind: kind || 'state', badge: badge || '' });
const E = (from, to, label, kind, step, curve, lo) => ({ from, to, label, kind, step, curve: curve || 0, lo: lo || [0, 0] });
const S = (tag, t, who, via, route, rule, flow) => ({ tag, t, who, via, route: route || '—', rule: rule || '—', flow: flow || '—' });
// Chấm trạng thái ở danh sách quy trình: xanh là đang áp dụng, xám là bản nháp.
const DOT = 'w-1.75 h-1.75 rounded-full flex-none ml-auto';
const ST = { live: ['Đang áp dụng', 'chip chip-ok', DOT + ' bg-[#22a06b]'], draft: ['Bản nháp', 'chip chip-plain', DOT + ' bg-[#c3c9d4]'] };
const P = [
  { id: 'giao', group: 'giao_viec', name: 'Giao việc', st: 'live',
    desc: 'Lãnh đạo lập việc và giao thẳng, không qua duyệt. Ghi một dòng vào bảng Công việc.',
    nodes: [N('s', 'Lãnh đạo', 'mở biểu mẫu', 80, 70, 'draft', 'start'), N('nhap', 'Nháp', 'Trạng thái', 280, 70, 'draft'), N('dth', 'Đang thực hiện', 'dòng Công việc', 480, 70, 'blue'), N('f1', 'Luồng: Báo người được giao', '', 480, 230, 'warn', 'flow'), N('f2', 'Luồng: Đẩy việc sang eOffice', '', 280, 230, 'warn', 'flow')],
    edges: [E('s', 'dth', 'Giao việc ngay', 'dong', 1, 76), E('s', 'nhap', 'Lưu nháp', 'dong', 2), E('nhap', 'dth', 'Giao việc', 'dong', 3), E('dth', 'f1', 'khi vào trạng thái', 'luong', 4), E('dth', 'f2', 'khi vào trạng thái', 'luong', 5)],
    steps: [
      S('dong', 'Mở biểu mẫu Giao việc, điền 5 khối', 'Lãnh đạo', 'Trang "Giao việc": biểu mẫu đích dòng (bảng Công việc) + Lưới nhập Phân bổ KNL', 'Không duyệt', 'Bắt buộc 7 trường + trường bổ sung theo loại việc · Tỷ trọng KNL = 100% · mỗi cột KNL = 100% · Chủ trì > 0 ở ít nhất 1 KNL', '—'),
      S('dong', 'Lưu nháp', 'Lãnh đạo', 'Cùng biểu mẫu, nút phụ: ghi dòng với Trạng thái = Nháp', 'Không duyệt', 'Chỉ cần Tên công việc', '—'),
      S('dong', 'Giao việc (từ nháp hoặc giao ngay)', 'Lãnh đạo', 'Ghi dòng Trạng thái = Đang thực hiện', 'Không duyệt', 'Dải "Còn n mục chưa hợp lệ" phải về 0', 'Luồng "Báo người được giao"'),
      S('luong', 'Báo Chủ trì và Phối hợp', 'Tự động', '—', '—', '—', 'Luồng "Báo người được giao": khi dòng được thêm hoặc Trạng thái đổi thành Đang thực hiện → thông báo trong ứng dụng + Zalo'),
      S('luong', 'Đẩy việc sang eOffice', 'Tự động', '—', '—', 'Đơn vị không dùng eOffice thì tạm dừng luồng', 'Luồng "Đẩy việc sang eOffice": gọi HTTP tới máy chủ đã khai eoffice_api, ghi Đã gửi eOffice = Có vào dòng')
    ] },
  { id: 'dexuat', group: 'giao_viec', name: 'Đề xuất công việc', st: 'live',
    desc: 'Chuyên viên gửi đề xuất là có dòng Công việc ở Chờ duyệt (như GV-0147). Lãnh đạo phòng sửa rồi duyệt; luồng "Áp kết quả đề xuất" chuyển dòng sang Đang thực hiện.',
    nodes: [N('s', 'Chuyên viên', 'gửi đề xuất', 80, 70, 'draft', 'start'), N('cho', 'Chờ duyệt', 'dòng GV-0147 + hồ sơ', 280, 70, 'blue', 'state', '5 quy tắc'), N('f', 'Luồng: Áp kết quả đề xuất', '', 480, 70, 'warn', 'flow'), N('tra', 'Bị trả lại', 'hồ sơ Đề xuất', 280, 230, 'err'), N('dth', 'Đang thực hiện', 'dòng Công việc', 480, 230, 'blue')],
    edges: [E('s', 'cho', 'Gửi', 'hoso', 1), E('cho', 'f', 'Duyệt', 'hoso', 4), E('cho', 'tra', 'Trả lại (lý do)', 'ret', 5, 34, [44, 0]), E('tra', 'cho', 'Sửa, gửi lại', 'hoso', 6, 34, [-44, 0]), E('f', 'dth', 'Chuyển trạng thái', 'luong', 7)],
    steps: [
      S('hoso', 'Chuyên viên điền Đề xuất công việc', 'Chuyên viên', 'Biểu mẫu "Đề xuất công việc" → đích hồ sơ; Chủ trì tự điền = người gửi', '—', 'Như Giao việc; Chủ trì = người lập, không đổi được', '—'),
      S('quytac', 'Kiểm tra trước khi gửi', 'Hệ thống', 'Kiểm quy tắc → xác nhận gửi', '—', 'Tỷ trọng = 100% · mỗi cột KNL = 100% · Chủ trì > 0 · trường bổ sung bắt buộc · loại việc bắt buộc Ban/Phòng chủ trì', '—'),
      S('quytac', 'Tạo dòng Chờ duyệt', 'Hệ thống', 'Gửi lần đầu tạo dòng Công việc ở Trạng thái Chờ duyệt (như GV-0147), gắn với hồ sơ', '—', 'Dòng Chờ duyệt chỉ đổi qua hồ sơ, không sửa tay', '—'),
      S('hoso', 'Lãnh đạo sửa rồi duyệt', 'Lãnh đạo', 'Hồ sơ Đề xuất: sửa loại việc, thành viên, tỷ lệ KNL, hạn; ghi Nội dung chỉ đạo', 'Cấp 1: Lãnh đạo phòng của người gửi', 'Đổi loại việc → hỏi trước khi xóa trường bổ sung', '—'),
      S('hoso', 'Trả lại', 'Lãnh đạo', 'Hồ sơ → Bị trả lại; dòng vẫn Chờ duyệt', 'Cấp 1', 'Lý do trả lại bắt buộc', 'Hệ thống báo người gửi'),
      S('hoso', 'Sửa và gửi lại', 'Chuyên viên', 'Cùng hồ sơ; lịch sử giữ lý do trả lại', 'Cấp 1', 'Kiểm lại đủ 5 quy tắc', '—'),
      S('luong', 'Chuyển sang Đang thực hiện', 'Tự động', '—', '—', 'Lấy dữ liệu từ bản Lãnh đạo đã sửa', 'Luồng "Áp kết quả đề xuất": khi hồ sơ Đã duyệt → sửa dòng theo bản duyệt, Trạng thái = Đang thực hiện → luồng "Báo người được giao"')
    ] },
  { id: 'dieuchinh', group: 'giao_viec', name: 'Điều chỉnh công việc', st: 'live',
    desc: 'Đổi nội dung việc đang thực hiện qua hồ sơ, giữ phiên bản cũ để so sánh. Duyệt xong phiên bản tăng 1.',
    nodes: [N('v1', 'Đang thực hiện', 'phiên bản 1', 80, 70, 'blue'), N('sua', 'Đang sửa', 'hồ sơ Điều chỉnh', 280, 70, 'draft'), N('cho', 'Chờ duyệt', 'so sánh phiên bản', 480, 70, 'blue', 'state', 'chỉ trường đổi'), N('f', 'Luồng: Áp kết quả điều chỉnh', '', 480, 230, 'warn', 'flow'), N('v2', 'Đang thực hiện', 'phiên bản 2', 280, 230, 'blue')],
    edges: [E('v1', 'sua', 'Mở lại / nhập lại', 'dong', 1), E('sua', 'cho', 'Gửi (lý do)', 'hoso', 2, 40), E('cho', 'sua', 'Trả lại', 'ret', 5, 40), E('cho', 'f', 'Duyệt / hiệu chỉnh', 'hoso', 4), E('f', 'v2', 'Lên bản 2', 'luong', 6)],
    steps: [
      S('dong', 'Mở hồ sơ điều chỉnh', 'Lãnh đạo mở, Chủ trì nhập lại', 'Xem quy trình "Mở lại / Nhập lại hồ sơ"', '—', 'Chỉ khi Đang thực hiện · 1 hồ sơ điều chỉnh còn hiệu lực mỗi việc', '—'),
      S('hoso', 'Chủ trì sửa và gửi', 'Chủ trì', 'Biểu mẫu "Điều chỉnh công việc" (điền sẵn từ dòng) → đích hồ sơ', '—', 'Lý do điều chỉnh bắt buộc · phải khác bản hiện tại ít nhất 1 trường · KNL đủ 100%', '—'),
      S('quytac', 'Giữ ảnh phiên bản cũ', 'Hệ thống', 'Hồ sơ lưu bản "Hiện tại" lúc gửi để so sánh', '—', 'Dòng đổi giữa chừng → báo lệch phiên bản, tải lại rồi duyệt', '—'),
      S('hoso', 'So sánh và duyệt', 'Lãnh đạo', 'Hồ sơ: Hiện tại ↔ Đề xuất điều chỉnh; được hiệu chỉnh trước khi duyệt', 'Cấp 1: Lãnh đạo phòng', 'Chỉ hiện trường thật sự khác', '—'),
      S('hoso', 'Trả lại', 'Lãnh đạo', 'Hồ sơ → Đang sửa', 'Cấp 1', 'Lý do bắt buộc', 'Hệ thống báo Chủ trì'),
      S('luong', 'Áp phiên bản mới', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả điều chỉnh": khi hồ sơ Đã duyệt → lưu bản cũ vào bảng Phiên bản công việc, sửa dòng theo bản duyệt, Phiên bản + 1, báo Chủ trì + Phối hợp')
    ] },
  { id: 'giahan', group: 'giao_viec', name: 'Gia hạn', st: 'live',
    desc: 'Chủ trì xin lùi hạn; mỗi việc chỉ một hồ sơ gia hạn đang chờ. Duyệt xong hạn mới được áp vào công việc.',
    nodes: [N('dth', 'Đang thực hiện', 'hạn hiện tại', 80, 70, 'blue'), N('cho', 'Chờ duyệt', 'hồ sơ Gia hạn', 280, 70, 'blue', 'state', '1 hồ sơ chờ/việc'), N('da', 'Đã duyệt', 'chọn ngày kết thúc', 480, 70, 'ok'), N('tu', 'Bị trả lại', 'giữ hạn cũ', 80, 230, 'err'), N('dth2', 'Đang thực hiện', 'hạn mới · gia hạn + 1', 280, 230, 'blue'), N('f', 'Luồng: Áp kết quả gia hạn', '', 480, 230, 'warn', 'flow')],
    edges: [E('dth', 'cho', 'Xin gia hạn', 'hoso', 1), E('cho', 'da', 'Duyệt, chọn ngày', 'hoso', 3), E('cho', 'tu', 'Trả lại (lý do)', 'ret', 4), E('da', 'f', 'khi Đã duyệt', 'luong', 5), E('f', 'dth2', 'Hạn mới', 'luong', 5)],
    steps: [
      S('hoso', 'Chủ trì xin gia hạn', 'Chủ trì (chỉ Chủ trì)', 'Nút "Xin gia hạn" trên Chi tiết → biểu mẫu đích hồ sơ "Gia hạn": hạn hiện tại (chỉ đọc), ngày đề xuất, lý do', '—', 'Nút chỉ hiện với Chủ trì khi việc Đang thực hiện', '—'),
      S('quytac', 'Chặn trước khi gửi', 'Hệ thống', '—', '—', 'Chỉ 1 hồ sơ gia hạn đang chờ mỗi việc · ngày đề xuất > hạn cũ · lý do bắt buộc', '—'),
      S('hoso', 'Lãnh đạo duyệt', 'Lãnh đạo', 'Hồ sơ: hạn cũ → đề xuất, số lần đã gia hạn; chọn Ngày kết thúc được duyệt; Chỉ đạo', 'Cấp 1: Lãnh đạo phòng', 'Ngày duyệt > hạn cũ', '—'),
      S('hoso', 'Trả lại', 'Lãnh đạo', 'Hồ sơ → Bị trả lại, hạn giữ nguyên', 'Cấp 1', 'Lý do trả lại bắt buộc', 'Hệ thống báo người đề xuất'),
      S('luong', 'Áp kết quả gia hạn', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả gia hạn": Hạn = ngày duyệt, Số lần gia hạn + 1, báo người đề xuất; ƒ Tình trạng thời hạn tự tính lại')
    ] },
  { id: 'hoanthanh', group: 'giao_viec', name: 'Báo hoàn thành', st: 'live',
    desc: 'Chỉ Chủ trì báo xong, kèm tự chấm sao và ít nhất một tệp minh chứng hoặc ghi chú kết quả; Lãnh đạo bắt buộc chấm 1–5 sao khi duyệt.',
    nodes: [N('dth', 'Đang thực hiện', 'tiến độ 100%', 80, 70, 'blue'), N('cd', 'Chờ duyệt hoàn thành', 'hồ sơ Hoàn thành', 280, 70, 'warn', 'state', 'tệp hoặc ghi chú'), N('f', 'Luồng: Áp kết quả hoàn thành', '', 480, 70, 'warn', 'flow'), N('ht', 'Hoàn thành', 'ƒ muộn nếu quá Hạn', 480, 230, 'ok')],
    edges: [E('dth', 'cd', 'Báo hoàn thành', 'hoso', 1, 40), E('cd', 'dth', 'Trả lại (lý do)', 'ret', 4, 40), E('cd', 'f', 'Duyệt + sao', 'hoso', 3), E('f', 'ht', 'Trạng thái, giờ xong', 'luong', 5)],
    steps: [
      S('hoso', 'Chủ trì báo hoàn thành', 'Chủ trì (chỉ Chủ trì)', 'Biểu mẫu "Báo hoàn thành" → hồ sơ "Hoàn thành công việc": kết quả, tự chấm 1–5 sao, ghi chú kết quả, tệp minh chứng', '—', 'Ít nhất một tệp minh chứng hoặc ghi chú kết quả · loại "Xử lý ATTT phần mềm" thêm bắt buộc tệp báo cáo ATTT', '—'),
      S('quytac', 'Chuyển sang Chờ duyệt hoàn thành', 'Hệ thống', 'Bước chuyển hợp lệ của trường Trạng thái: gửi hồ sơ → Chờ duyệt hoàn thành, Tiến độ = 100%', '—', 'Trạng thái chỉ đổi qua biểu mẫu, hồ sơ hoặc luồng, không sửa tay', '—'),
      S('hoso', 'Lãnh đạo chấm sao và duyệt', 'Lãnh đạo', 'Hồ sơ: tự đánh giá ↔ Lãnh đạo chấm, xem minh chứng', 'Cấp 1: Lãnh đạo phòng', 'Duyệt bắt buộc chấm 1–5 sao', '—'),
      S('hoso', 'Trả lại', 'Lãnh đạo', 'Hồ sơ → Đã trả lại; dòng về Đang thực hiện theo bước chuyển hợp lệ', 'Cấp 1', 'Lý do bắt buộc', 'Hệ thống báo Chủ trì'),
      S('luong', 'Áp kết quả hoàn thành', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả hoàn thành": khi hồ sơ Đã duyệt → Trạng thái = Hoàn thành, Hoàn thành lúc = lúc duyệt, Sao duyệt; ƒ "Hoàn thành muộn" nếu quá Hạn')
    ] },
  { id: 'huy', group: 'giao_viec', name: 'Hủy công việc', st: 'live',
    desc: 'Người giao hủy việc đang thực hiện, bắt buộc lý do, không hoàn tác. Hủy được cả khi còn hồ sơ đang chờ: lõi tự đóng hồ sơ đó.',
    nodes: [N('dth', 'Đang thực hiện', '', 80, 70, 'blue'), N('huy', 'Đã hủy', 'ƒ Đã kết thúc', 480, 70, 'muted', 'state', 'chỉ đọc'), N('f', 'Luồng: Báo hủy', '', 480, 230, 'warn', 'flow'), N('hs', 'Hồ sơ đang chờ', 'Đã đóng vì việc bị hủy', 80, 230, 'muted')],
    edges: [E('dth', 'huy', 'Hủy công việc (lý do)', 'dong', 1), E('huy', 'hs', 'lõi tự đóng', 'quytac', 3), E('huy', 'f', 'khi Đã hủy', 'luong', 4)],
    steps: [
      S('dong', 'Người giao hủy việc', 'Người giao (Lãnh đạo)', 'Nút "Hủy việc" → hộp xác nhận báo trước hồ sơ đang chờ sẽ tự đóng → Sửa dòng: Trạng thái = Đã hủy, Lý do hủy', 'Không duyệt', 'Chỉ Người giao · chỉ khi Đang thực hiện · Lý do hủy bắt buộc · không cấm hủy khi còn hồ sơ chờ', '—'),
      S('quytac', 'Khóa dòng đã hủy', 'Hệ thống', 'Quy tắc khóa dòng: Trạng thái = Đã hủy → chỉ đọc', '—', 'Không mở lại được', '—'),
      S('quytac', 'Tự đóng hồ sơ đang chờ', 'Hệ thống (lõi hồ sơ)', 'Hồ sơ đang chờ của việc → "Đã đóng vì việc bị hủy"; báo người gửi (ví dụ GH-0034 của GV-0136)', '—', 'Quy tắc của lõi, không phải luồng; người duyệt không phải xử lý', '—'),
      S('luong', 'Báo người liên quan', 'Tự động', '—', '—', '—', 'Luồng "Báo hủy": thông báo Chủ trì + Phối hợp; ƒ Tình trạng thời hạn = Đã kết thúc')
    ] },
  { id: 'molai', group: 'giao_viec', name: 'Mở lại / Nhập lại hồ sơ', st: 'live',
    desc: 'Lãnh đạo mở lại hồ sơ của việc đang thực hiện, Chủ trì nhập lại rồi gửi. Lãnh đạo không tự sửa thay Chủ trì.',
    nodes: [N('dth', 'Đang thực hiện', '', 80, 70, 'blue'), N('yc', 'Chờ Chủ trì nhập lại', 'cờ Yêu cầu điều chỉnh', 280, 70, 'warn', 'state', '1 hồ sơ/việc'), N('sua', 'Đang sửa', 'hồ sơ Điều chỉnh', 480, 70, 'draft'), N('f', 'Luồng: Báo mở lại hồ sơ', '', 280, 230, 'warn', 'flow'), N('tra', 'Bị trả lại', 'hồ sơ Điều chỉnh', 480, 230, 'err')],
    edges: [E('dth', 'yc', 'Mở lại hồ sơ', 'dong', 1), E('yc', 'f', 'khi đổi thành Có', 'luong', 2), E('yc', 'sua', 'Nhập lại hồ sơ', 'hoso', 3), E('sua', 'tra', 'Lãnh đạo trả lại', 'ret', 4, 30, [0, 18]), E('tra', 'sua', 'Nhập lại, gửi lại', 'hoso', 4, 30, [-58, -18])],
    steps: [
      S('dong', 'Lãnh đạo mở lại hồ sơ', 'Lãnh đạo', 'Nút trên Chi tiết → Sửa dòng: Yêu cầu điều chỉnh = Có, Lý do', '—', 'Chỉ khi Đang thực hiện · chưa có hồ sơ điều chỉnh còn hiệu lực · dòng đổi giữa chừng → tải lại rồi bấm lại', '—'),
      S('luong', 'Báo Chủ trì', 'Tự động', '—', '—', '—', 'Luồng "Báo mở lại hồ sơ": gửi Chủ trì đường dẫn biểu mẫu Điều chỉnh đã điền sẵn từ dòng'),
      S('hoso', 'Chủ trì nhập lại hồ sơ', 'Chủ trì', 'Nút "Nhập lại hồ sơ" → biểu mẫu "Điều chỉnh công việc" → đích hồ sơ', 'Chuyển sang quy trình Điều chỉnh', 'Tách vai trò: Lãnh đạo không gửi thay Chủ trì', '—'),
      S('hoso', 'Nhập lại sau khi bị trả lại', 'Chủ trì', 'Sửa trên chính hồ sơ bị trả lại; lịch sử giữ lý do', 'Cấp 1: Lãnh đạo phòng', '—', '—')
    ] },
  { id: 'hoito', group: 'hoi_to', name: 'Hồi tố', st: 'live',
    desc: 'Ghi nhận việc đã làm trong quá khứ để tính Điểm K. Duyệt xong tạo dòng Hoàn thành, đánh dấu Hồi tố.',
    nodes: [N('s', 'Chủ trì', 'lập hồ sơ', 80, 70, 'draft', 'start'), N('nh', 'Nháp của tôi', 'hồ sơ nháp', 280, 70, 'draft'), N('cho', 'Chờ duyệt', 'hồ sơ Hồi tố', 480, 70, 'blue', 'state', 'ngày ở quá khứ'), N('tra', 'Đã trả lại', '', 80, 230, 'err'), N('ht', 'Hoàn thành', 'Hồi tố = Có', 280, 230, 'ok'), N('f', 'Luồng: Áp kết quả hồi tố', '', 480, 230, 'warn', 'flow')],
    edges: [E('s', 'cho', 'Gửi ngay', 'hoso', 1, 92), E('s', 'nh', 'Lưu nháp', 'hoso', 2), E('nh', 'cho', 'Gửi duyệt', 'hoso', 1), E('cho', 'tra', 'Trả lại (lý do)', 'ret', 3), E('tra', 'nh', 'Sửa', 'hoso', 3, -18), E('cho', 'f', 'Duyệt', 'hoso', 3), E('f', 'ht', 'Tạo dòng', 'luong', 4)],
    steps: [
      S('hoso', 'Lập hồ sơ hồi tố', 'Chủ trì (Chuyên viên hoặc Lãnh đạo)', 'Biểu mẫu "Hồi tố" → đích hồ sơ: thông tin việc (quá khứ), lý do hồi tố, kết quả, minh chứng, thành viên + KNL', '—', 'Ngày bắt đầu/kết thúc phải ở quá khứ · lý do + kết quả bắt buộc · KNL đủ 100%', '—'),
      S('hoso', 'Lưu nháp', 'Chủ trì', 'Hồ sơ nháp, hiện ở "Nháp của tôi"', '—', '—', '—'),
      S('hoso', 'Lãnh đạo duyệt hoặc trả lại', 'Lãnh đạo', 'Hồ sơ Hồi tố', 'Cấp 1: Lãnh đạo phòng', 'Trả lại bắt buộc lý do', '—'),
      S('luong', 'Tạo việc hồi tố', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả hồi tố": tạo dòng Công việc Hoàn thành, Hồi tố = Có, Hoàn thành lúc = ngày kết thúc đã khai → được tính khi lập hồ sơ K'),
      S('quytac', 'Không sửa thẳng', 'Hệ thống', 'Quyền theo điều kiện: Hồi tố = Có → chỉ đọc ở kiểu xem thường', '—', 'Muốn sửa phải lập hồ sơ hồi tố mới', '—')
    ] },
  { id: 'bctuan', group: 'bao_cao_tuan', name: 'Báo cáo tuần', st: 'live',
    desc: 'Thành viên nộp báo cáo tuần theo từng việc, Lãnh đạo rà soát hàng loạt, hệ thống tự nhắc người còn thiếu. Tuần 30/11–06/12: 6/9 đã nộp.',
    nodes: [N('s', 'Đầu tuần', '30/11', 80, 70, 'draft', 'start'), N('nop', 'Đã nộp', 'Rà soát: Chưa', 280, 70, 'blue'), N('rs', 'Đã rà soát', '', 480, 70, 'ok'), N('chua', 'Chưa báo cáo', '3 việc tuần này', 280, 230, 'warn'), N('f', 'Luồng: Nhắc báo cáo tuần', '', 480, 230, 'warn', 'flow')],
    edges: [E('s', 'nop', 'Nộp báo cáo', 'dong', 1), E('nop', 'rs', 'Rà soát hàng loạt', 'dong', 2), E('s', 'chua', 'chưa nộp', 'dong', 4), E('chua', 'f', 'T6 15:00', 'luong', 3), E('f', 'nop', 'nhắc rồi nộp', 'dong', 1)],
    steps: [
      S('dong', 'Nộp báo cáo tuần', 'Chủ trì / Phối hợp', 'Biểu mẫu "Báo cáo tuần" trên Chi tiết → đích dòng: Nội dung báo cáo, Kết quả đạt được, Tiến độ cá nhân, Khó khăn / vướng mắc, Đề xuất / kiến nghị, Tệp đính kèm', 'Không duyệt', 'Tuần tự điền (30/11–06/12) · mỗi người 1 báo cáo mỗi việc mỗi tuần (trường tra cứu báo trùng)', '∑ Báo cáo tuần này của việc tăng'),
      S('dong', 'Lãnh đạo rà soát hàng loạt', 'Lãnh đạo', 'Kiểu xem "Chờ rà soát": chọn nhiều dòng → sửa hàng loạt Rà soát = Đã rà soát', 'Không duyệt', '—', '—'),
      S('luong', 'Nhắc người chưa nộp', 'Tự động', '—', '—', '—', 'Luồng "Nhắc báo cáo tuần": thứ Sáu 15:00 tìm việc Đang thực hiện có ∑ Báo cáo tuần này = 0 → nhắc từng người'),
      S('dong', 'Xem danh sách chưa báo cáo', 'Lãnh đạo', 'Kiểu xem khóa "Chưa báo cáo tuần" trên Công việc: Đang thực hiện và ∑ Báo cáo tuần này = 0', '—', '—', '—')
    ] },
  { id: 'duan', group: 'du_an', name: 'Đề nghị dự án', st: 'live',
    desc: 'Hồ sơ "Đề nghị dự án" 6 bước vào hàng chờ "Phê duyệt dự án", duyệt 1 cấp: Lãnh đạo phòng duyệt, Giám đốc chỉ theo dõi. Lãnh đạo "Giao dự án" thì ghi thẳng. Đang chờ: DA-11 của Đỗ Văn Long.',
    nodes: [N('nhap', 'Nháp', 'biểu mẫu 6 bước', 80, 70, 'draft'), N('c1', 'Chờ duyệt', 'Lãnh đạo phòng', 280, 70, 'blue', 'state', 'DA-11'), N('f', 'Luồng: Áp kết quả đề nghị dự án', '', 480, 70, 'warn', 'flow'), N('tra', 'Bị trả lại', '', 80, 230, 'err'), N('gd', 'Giao dự án', 'không qua duyệt', 280, 230, 'draft'), N('dt', 'Đang thực hiện', 'Dự án + Việc chi tiết', 480, 230, 'ok')],
    edges: [E('nhap', 'c1', 'Gửi đề nghị', 'hoso', 1), E('c1', 'f', 'Duyệt', 'hoso', 2), E('f', 'dt', 'Tạo dự án', 'luong', 4), E('c1', 'tra', 'Trả lại', 'ret', 3), E('tra', 'nhap', 'Sửa, gửi lại', 'hoso', 3), E('gd', 'dt', 'Ghi thẳng', 'dong', 5)],
    steps: [
      S('hoso', 'Lập đề nghị 6 bước', 'Chủ trì dự án (Chuyên viên)', 'Biểu mẫu nhiều bước → hồ sơ "Đề nghị dự án" (hàng chờ "Phê duyệt dự án"): Thông tin · Thành viên · Phân bổ KNL · Việc chi tiết · Hồ sơ ban đầu · Kiểm tra & gửi', '—', 'KNL đủ 100% mỗi cột · ít nhất 1 việc chi tiết · hạn việc chi tiết nằm trong khoảng dự án', '—'),
      S('hoso', 'Lãnh đạo phòng duyệt', 'Lãnh đạo phòng của hồ sơ', 'Hồ sơ hiển thị lại 6 bước ở chế độ duyệt; Giám đốc theo dõi', '1 cấp: Lãnh đạo phòng', '—', '—'),
      S('hoso', 'Trả lại về người lập', 'Lãnh đạo phòng', 'Hồ sơ → Bị trả lại, người lập sửa và gửi lại', 'Cấp 1', 'Lý do bắt buộc', 'Hệ thống báo người lập'),
      S('luong', 'Tạo dự án', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả đề nghị dự án": tạo dòng Dự án Đang thực hiện + các dòng Việc chi tiết, báo thành viên dự án và Giám đốc theo dõi'),
      S('dong', 'Lãnh đạo giao dự án thẳng', 'Lãnh đạo', 'Biểu mẫu "Giao dự án" (cùng 6 bước) đích dòng bảng Dự án + Việc chi tiết, không tạo hồ sơ', 'Không duyệt', 'Cùng quy tắc: KNL 100% mỗi cột, ít nhất 1 việc chi tiết', 'Luồng "Báo người được giao" báo thành viên dự án')
    ] },
  { id: 'vct', group: 'du_an', name: 'Việc chi tiết', st: 'live',
    desc: 'Báo cáo tiến độ từng việc chi tiết (lưu một lần), báo hoàn thành qua hồ sơ.',
    nodes: [N('cb', 'Chưa bắt đầu', 'tiến độ 0%', 80, 70, 'draft'), N('dl', 'Đang làm', '', 280, 70, 'blue'), N('cd', 'Chờ duyệt hoàn thành', 'hồ sơ', 480, 70, 'warn'), N('ng', 'Ngừng', 'có lý do', 280, 230, 'muted'), N('ht', 'Hoàn thành', '', 480, 230, 'ok', 'state', '∑ dự án tính lại')],
    edges: [E('cb', 'dl', 'Tiến độ > 0', 'dong', 1), E('dl', 'cd', 'Báo hoàn thành', 'hoso', 2, 40), E('cd', 'dl', 'Trả lại', 'ret', 4, 40), E('cd', 'ht', 'Duyệt', 'hoso', 3), E('dl', 'ng', 'Ngừng (lý do)', 'dong', 6)],
    steps: [
      S('dong', 'Báo cáo tiến độ', 'Người thực hiện', 'Trang "Báo cáo tiến độ": lưới sửa hàng loạt, thanh trượt từng việc, lưu một lần', '—', 'Tiến độ 0–100 · Trạng thái theo tiến độ (0 → Chưa bắt đầu, > 0 → Đang làm)', '—'),
      S('hoso', 'Báo hoàn thành việc chi tiết', 'Chủ trì dự án', 'Biểu mẫu → hồ sơ "Hoàn thành việc chi tiết"', '—', 'Tiến độ = 100%', '—'),
      S('hoso', 'Duyệt', 'Lãnh đạo phòng', 'Hồ sơ "Hoàn thành việc chi tiết" (DA-07 đang chờ 2)', 'Cấp 1: Lãnh đạo phòng của dự án', '—', '—'),
      S('hoso', 'Trả lại', 'Lãnh đạo phòng', 'Hồ sơ → việc về Đang làm', 'Cấp 1', 'Lý do bắt buộc', 'Hệ thống báo Chủ trì dự án'),
      S('luong', 'Cập nhật dự án', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả hoàn thành việc chi tiết": việc chi tiết Hoàn thành → ∑ việc xong / tổng, ƒ Tiến độ và ƒ Sức khỏe của dự án tự tính lại'),
      S('dong', 'Ngừng việc chi tiết', 'Chủ trì dự án', 'Sửa dòng Việc chi tiết: Trạng thái = Ngừng, Lý do ngừng', 'Không duyệt', 'Lý do ngừng bắt buộc', '—')
    ] },
  { id: 'duan2', group: 'du_an', name: 'Gia hạn, nghiệm thu dự án', st: 'live',
    desc: 'Chủ trì dự án xin gia hạn hoặc đề nghị nghiệm thu qua hồ sơ, Lãnh đạo phòng duyệt 1 cấp, luồng áp kết quả. Tiến độ dự án được chụp mỗi tuần.',
    nodes: [N('dt', 'Đang thực hiện', 'DA-07 · hạn 31/12/2026', 80, 70, 'blue'), N('gh', 'Chờ duyệt gia hạn', 'HS-2026-0415 · 31/01/2027', 280, 70, 'blue', 'state', 'đang chờ'), N('f1', 'Luồng: Áp kết quả gia hạn dự án', '', 480, 70, 'warn', 'flow'), N('nt', 'Chờ nghiệm thu', 'hồ sơ Nghiệm thu dự án', 80, 230, 'warn'), N('f2', 'Luồng: Áp kết quả nghiệm thu dự án', '', 280, 230, 'warn', 'flow'), N('ht', 'Hoàn thành', 'như DA-04', 480, 230, 'ok')],
    edges: [E('dt', 'gh', 'Xin gia hạn', 'hoso', 1), E('gh', 'f1', 'Duyệt', 'hoso', 2), E('dt', 'nt', 'Đề nghị nghiệm thu', 'hoso', 4), E('nt', 'f2', 'Duyệt', 'hoso', 5), E('f2', 'ht', 'Hoàn thành', 'luong', 6)],
    steps: [
      S('hoso', 'Chủ trì dự án xin gia hạn', 'Chủ trì dự án', 'Hồ sơ "Gia hạn dự án": ngày kết thúc hiện tại, ngày đề nghị, lý do', '—', 'Ngày đề nghị > ngày kết thúc · lý do bắt buộc · 1 hồ sơ gia hạn đang chờ mỗi dự án', '—'),
      S('hoso', 'Lãnh đạo phòng duyệt gia hạn', 'Lãnh đạo phòng', 'Hồ sơ Gia hạn dự án (HS-2026-0415 của DA-07 đang chờ)', 'Cấp 1: Lãnh đạo phòng', 'Trả lại bắt buộc lý do', '—'),
      S('luong', 'Áp kết quả gia hạn dự án', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả gia hạn dự án": Ngày kết thúc = ngày được duyệt, Số lần gia hạn + 1, báo Chủ trì dự án'),
      S('hoso', 'Đề nghị nghiệm thu', 'Chủ trì dự án', 'Hồ sơ "Nghiệm thu dự án": kết quả, biên bản, danh sách việc chi tiết', '—', 'Mọi việc chi tiết Hoàn thành hoặc Ngừng', '—'),
      S('hoso', 'Lãnh đạo phòng nghiệm thu', 'Lãnh đạo phòng', 'Hồ sơ Nghiệm thu dự án', 'Cấp 1: Lãnh đạo phòng', 'Trả lại bắt buộc lý do', '—'),
      S('luong', 'Áp kết quả nghiệm thu dự án', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả nghiệm thu dự án": Trạng thái dự án = Hoàn thành, báo thành viên'),
      S('luong', 'Tiến độ dự án theo tuần', 'Tự động', 'Bảng Tiến độ dự án theo tuần', '—', '—', 'Luồng "Chụp tiến độ dự án hằng tuần": thứ Hai 06:00 ghi một dòng cho mỗi dự án Đang thực hiện')
    ] },
  { id: 'diemk', group: 'diem_k', name: 'Điểm K tháng', st: 'live',
    desc: 'Mở kỳ → lập hồ sơ K (tiêu chí × công việc × người) → Lãnh đạo duyệt, sửa điểm → đóng kỳ; mở lại phải có lý do. Kỳ Tháng 11/2026 đang thực hiện, đóng 05/12.',
    nodes: [N('mo', 'Kỳ: Đang thực hiện', 'Tháng 11/2026 · đóng 05/12', 80, 70, 'blue'), N('dong', 'Kỳ: Đã đóng', '', 280, 70, 'muted'), N('dc', 'Kỳ: Đang điều chỉnh', 'mở lại có lý do', 480, 70, 'warn'), N('nh', 'Hồ sơ K: Nháp', '', 80, 230, 'draft'), N('cho', 'Chờ duyệt', '3 hồ sơ', 280, 230, 'blue', 'state', '≤ điểm tối đa'), N('da', 'Đã duyệt', 'điểm duyệt', 480, 230, 'ok')],
    edges: [E('mo', 'dong', 'Đóng kỳ', 'dong', 6), E('dong', 'dc', 'Mở lại (lý do)', 'dong', 7, 40), E('dc', 'dong', 'Đóng lại', 'dong', 6, 40), E('mo', 'nh', 'Lập hồ sơ', 'hoso', 2), E('nh', 'cho', 'Gửi', 'hoso', 2, 40), E('cho', 'nh', 'Trả lại', 'ret', 4, 40), E('cho', 'da', 'Duyệt, sửa điểm', 'hoso', 3)],
    steps: [
      S('dong', 'Mở kỳ', 'Lãnh đạo (quản lý gói)', 'Dòng bảng Kỳ K: tháng, hạn đóng', '—', 'Mỗi phòng 1 kỳ mỗi tháng', '—'),
      S('hoso', 'Lập hồ sơ K', 'Chuyên viên (người lập)', 'Biểu mẫu "Lập hồ sơ K" → hồ sơ "Duyệt K": tiêu chí (K01–K33) × công việc × người × điểm, diễn giải', '—', 'Tổng điểm một tiêu chí trên một công việc, cộng mọi hồ sơ, ≤ điểm tối đa (K07 tối đa 3,0) · chống trùng · kỳ phải Đang thực hiện hoặc Đang điều chỉnh', '—'),
      S('hoso', 'Duyệt, sửa điểm', 'Lãnh đạo', 'Hồ sơ: Điểm đề xuất → Điểm duyệt, ghi chú lãnh đạo', 'Cấp 1: Lãnh đạo phòng', 'Điểm duyệt ≤ điểm tối đa', 'Luồng "Áp kết quả Duyệt K" ghi Điểm duyệt vào bảng Hồ sơ K'),
      S('hoso', 'Trả lại', 'Lãnh đạo', 'Hồ sơ → Đã trả lại, người lập sửa và gửi lại', 'Cấp 1', 'Lý do bắt buộc', 'Hệ thống báo người lập'),
      S('luong', 'Nhắc hạn đề xuất K', 'Tự động', '—', '—', '—', 'Luồng "Nhắc hạn đề xuất K": 07:00 ngày 5 hằng tháng nhắc mọi chuyên viên "Hạn cuối trước 17h hôm nay, hoàn thành đề xuất K hằng tháng"'),
      S('dong', 'Đóng kỳ', 'Lãnh đạo', 'Sửa dòng Kỳ K: Trạng thái = Đã đóng', '—', 'Kỳ đã đóng → biểu mẫu Lập hồ sơ K không nhận hồ sơ mới', '—'),
      S('dong', 'Mở lại kỳ', 'Lãnh đạo', 'Hộp thoại lý do → Trạng thái = Đang điều chỉnh', '—', 'Lý do mở lại bắt buộc', '—')
    ] },
  { id: 'knl', group: 'knl', name: 'Đánh giá KNL 6 tháng', st: 'live',
    desc: 'Mở kỳ đánh giá → Chuyên viên tự đánh giá từng khung năng lực → Lãnh đạo xét duyệt → ghi lịch sử KNL.',
    nodes: [N('mo', 'Kỳ: Đang mở', '6 tháng cuối năm 2026', 80, 70, 'blue'), N('dong', 'Kỳ: Đã đóng', '', 280, 70, 'muted'), N('dc', 'Kỳ: Đang điều chỉnh', '', 480, 70, 'warn'), N('nh', 'Phiếu: Nháp', '', 80, 230, 'draft'), N('cho', 'Chờ xét duyệt', '', 280, 230, 'blue', 'state', 'đủ mọi KNL'), N('ht', 'Hoàn tất', '→ Lịch sử KNL', 480, 230, 'ok')],
    edges: [E('mo', 'dong', 'Đóng kỳ', 'dong', 1), E('dong', 'dc', 'Mở lại (lý do)', 'dong', 1), E('mo', 'nh', 'Lập phiếu', 'hoso', 2), E('nh', 'cho', 'Gửi', 'hoso', 2, 40), E('cho', 'nh', 'Trả lại', 'ret', 3, 40), E('cho', 'ht', 'Xét duyệt', 'hoso', 3)],
    steps: [
      S('dong', 'Mở, đóng, mở lại kỳ', 'Quản lý gói', 'Dòng bảng Kỳ KNL: tên kỳ, từ ngày, đến ngày', '—', 'Tên và thời hạn bắt buộc · mở lại phải có lý do', '—'),
      S('hoso', 'Chuyên viên tự đánh giá', 'Chuyên viên', 'Biểu mẫu "Phiếu tự đánh giá KNL" → hồ sơ: mỗi KNL (mức yêu cầu) → tự đánh giá, nhận xét; nhận xét chung', '—', 'Tự đánh giá đủ tất cả KNL · nhận xét chung bắt buộc · phải có kỳ đang mở', '—'),
      S('hoso', 'Lãnh đạo xét duyệt', 'Lãnh đạo', 'Hồ sơ "Xét duyệt phiếu KNL"', 'Cấp 1: Lãnh đạo phòng', 'Trả lại bắt buộc lý do', '—'),
      S('luong', 'Ghi lịch sử', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả phiếu KNL": khi hồ sơ Đã duyệt → thêm dòng Lịch sử KNL của người được đánh giá')
    ] },
  { id: 'tailieu', group: 'tai_lieu', name: 'Tài liệu', st: 'draft',
    desc: 'Thư mục có người phụ trách và kỳ rà soát; chia sẻ tài liệu có hạn.',
    nodes: [N('tm', 'Thư mục', 'phụ trách · kỳ rà soát', 80, 70, 'blue'), N('cc', 'Cần cập nhật', 'đến kỳ rà soát', 280, 70, 'warn'), N('dc', 'Đã cập nhật', '', 480, 70, 'ok'), N('lk', 'Liên kết chia sẻ', 'còn hạn', 80, 230, 'blue'), N('hh', 'Hết hạn', 'từ nửa đêm', 280, 230, 'muted')],
    edges: [E('tm', 'cc', 'đến kỳ', 'luong', 2), E('cc', 'dc', 'Tải tài liệu', 'dong', 1), E('lk', 'hh', 'qua ngày hết hạn', 'quytac', 3)],
    steps: [
      S('dong', 'Tải tài liệu', 'Người phụ trách thư mục', 'Dòng bảng Tài liệu (trường tệp), kéo thả nhiều tệp', '—', '—', 'Thư mục của việc mới do luồng "Tạo thư mục cho công việc mới" và "Áp khung thư mục" tạo sẵn'),
      S('luong', 'Nhắc kỳ rà soát', 'Tự động', '—', '—', '—', 'Luồng "Nhắc kỳ rà soát": tới kỳ → nhắc người phụ trách các ngăn còn trống'),
      S('quytac', 'Chia sẻ có hạn', 'Chủ sở hữu', 'Dòng bảng Chia sẻ: người nhận, ngày hết hạn', '—', 'Hết hạn từ nửa đêm · xóa tài liệu → thu hồi chia sẻ · chỉ người đã đăng nhập', 'Luồng "Hết hạn chia sẻ" chạy 00:00 hằng ngày')
    ] },
  { id: 'bangiao', group: 'giao_viec', name: 'Bàn giao khi chuyển phòng', st: 'live',
    desc: 'Người còn việc chưa xong phải bàn giao qua hồ sơ trước khi chuyển phòng; duyệt xong người nhận hưởng nguyên vai trò và tỷ lệ % KNL.',
    nodes: [N('a', 'Ở phòng cũ', 'còn 3 việc chưa xong', 80, 70, 'blue'), N('ch', 'Chờ duyệt bàn giao', 'hồ sơ Bàn giao', 280, 70, 'blue', 'state', 'chặn đổi phòng'), N('f', 'Luồng: Áp kết quả bàn giao', '', 480, 70, 'warn', 'flow'), N('tra', 'Bị trả lại', '', 280, 230, 'err'), N('b', 'Đã sang phòng mới', '', 480, 230, 'ok')],
    edges: [E('a', 'ch', 'Lập hồ sơ bàn giao', 'hoso', 2), E('ch', 'f', 'Duyệt', 'hoso', 3), E('ch', 'tra', 'Trả lại', 'ret', 3, 30, [40, 0]), E('tra', 'ch', 'Sửa, gửi lại', 'hoso', 2, 30, [-40, 0]), E('f', 'b', 'Chuyển việc, đổi phòng', 'luong', 4)],
    steps: [
      S('quytac', 'Chặn đổi phòng khi chưa bàn giao', 'Hệ thống', 'Móc của gói vào sự kiện đổi đơn vị của lõi', '—', 'Còn việc chưa xong ở phòng cũ → phải có hồ sơ Bàn giao đã duyệt', '—'),
      S('hoso', 'Lập hồ sơ Bàn giao', 'Người chuyển phòng', 'Hồ sơ "Bàn giao khi chuyển phòng": mỗi việc chưa xong chọn người nhận', '—', 'Bắt buộc chọn người nhận cho mọi việc chưa xong', '—'),
      S('hoso', 'Lãnh đạo phòng cũ duyệt', 'Lãnh đạo phòng', 'Hồ sơ Bàn giao', 'Cấp 1: Lãnh đạo phòng cũ', 'Trả lại bắt buộc lý do', '—'),
      S('luong', 'Chuyển việc', 'Tự động', '—', '—', '—', 'Luồng "Áp kết quả bàn giao": sửa hàng loạt Chủ trì/Phối hợp và Phân bổ KNL sang người nhận, giữ nguyên vai trò và tỷ lệ %; báo người nhận + Lãnh đạo phòng'),
      S('dong', 'Đổi phòng', 'Quản trị đơn vị', 'Trang người dùng của lõi: đổi đơn vị', '—', 'Chỉ đổi được sau khi hồ sơ bàn giao đã duyệt', '—')
    ] },
  { id: 'dongbo', group: 'lõi', name: 'Đồng bộ nhân sự eOffice', st: 'live',
    desc: 'Luồng của lõi, không thuộc gói nào: hằng đêm đọc nhân sự từ eOffice (chỉ đọc); người mới vào danh sách "Chưa phân quyền". Chỉ xem ở đây.',
    nodes: [N('l', '01:00 hằng ngày', 'theo lịch', 80, 70, 'draft', 'start'), N('n', 'Nguồn Nhân sự eOffice', 'chỉ đọc', 280, 70, 'blue'), N('b', 'Bảng đồng bộ Nhân sự', '', 480, 70, 'ok'), N('e', 'Lỗi / quá 20 phút', 'nhật ký đồng bộ', 280, 230, 'err'), N('cp', 'Chưa phân quyền', 'người mới', 480, 230, 'warn')],
    edges: [E('l', 'n', 'Chạy đồng bộ', 'luong', 1), E('n', 'b', 'ghi bảng', 'luong', 1), E('b', 'cp', 'người mới', 'dong', 2), E('n', 'e', 'lỗi', 'luong', 3)],
    steps: [
      S('luong', 'Đồng bộ hằng đêm', 'Tự động', 'Nguồn ngoài "Nhân sự eOffice" (chỉ đọc)', '—', 'Chỉ nhánh đơn vị gốc · nguồn chỉ đọc', 'Luồng "Đồng bộ nhân sự eOffice": 01:00 chạy đồng bộ nguồn'),
      S('dong', 'Gán vai trò người mới', 'Quản trị', 'Trang quản trị "Chưa phân quyền"', '—', 'Vai trò nghiệp vụ tách khỏi quyền quản trị', '—'),
      S('luong', 'Báo lỗi đồng bộ', 'Tự động', '—', '—', '—', 'Lượt lỗi hoặc quá 20 phút → báo quản trị, xem nhật ký đồng bộ')
    ] },
  { id: 'nhachan', group: 'nhac_han', name: 'Nhắc hạn', st: 'live',
    desc: 'Tự động hoàn toàn: công thức tính tình trạng thời hạn, luồng quét mỗi 30 phút, nhắc đúng giờ nhắc trong cài đặt gói của đơn vị (Phòng Tổng hợp 07:00). Lượt gần nhất 04/12 nhắc 4 việc và 1 việc chi tiết.',
    nodes: [N('bt', 'Bình thường', '', 80, 70, 'ok'), N('sh', 'Sắp hết thời lượng', 'còn ≤ 25%', 280, 70, 'warn'), N('qh', 'Quá hạn', 'hôm nay > Hạn', 480, 70, 'err'), N('d', 'Đã nhắc hôm nay', 'Nhắc gần nhất = hôm nay', 110, 230, 'draft'), N('f', 'Luồng: Nhắc hạn', '', 380, 230, 'warn', 'flow', '04/12 07:00')],
    edges: [E('bt', 'sh', 'ƒ còn ≤ ngưỡng', 'quytac', 1), E('sh', 'qh', 'ƒ qua Hạn', 'quytac', 1), E('sh', 'f', 'tìm dòng', 'luong', 3), E('qh', 'f', 'tìm dòng', 'luong', 3), E('f', 'd', 'lọc, nhắc, ghi', 'luong', 5)],
    steps: [
      S('quytac', 'ƒ Tình trạng thời hạn', 'Tự động (công thức)', 'Trường công thức trên bảng Công việc', '—', 'Ngưỡng cảnh báo trong cài đặt gói của đơn vị (Công ty Demo 25%, Phòng Tổng hợp kế thừa) · Hoàn thành muộn vẫn tính quá hạn', '—'),
      S('luong', 'Quét mỗi 30 phút', 'Tự động', '—', '—', 'Chỉ chạy khi giờ hiện tại = giờ nhắc của đơn vị trong cài đặt gói (Phòng Tổng hợp 07:00, Phòng Kỹ thuật 07:30)', 'Luồng "Nhắc hạn": theo lịch mỗi 30 phút'),
      S('luong', 'Tìm việc cần nhắc', 'Tự động', 'Dịch vụ "Việc cần nhắc" (dùng chung với trang Tổng quan)', '—', 'Chỉ Trạng thái = Đang thực hiện (bỏ qua Chờ duyệt hoàn thành) · Tình trạng thời hạn ∈ {Sắp hết, Quá hạn}', '—'),
      S('quytac', 'Lọc việc đã nhắc hôm nay', 'Tự động', 'Bước lọc trong luồng "Nhắc hạn"', '—', 'Nhắc gần nhất < hôm nay: không nhắc trùng trong ngày', '—'),
      S('luong', 'Gửi nhắc', 'Tự động', '—', '—', 'Chỉ thành viên đang hoạt động', 'Rẽ nhánh Quá hạn / Sắp hết → trong ứng dụng + Zalo qua zalo_gateway tới Chủ trì + Phối hợp'),
      S('luong', 'Ghi đã nhắc', 'Tự động', '—', '—', '—', 'Sửa dòng Nhắc gần nhất = hôm nay'),
      S('luong', 'Nhắc việc chi tiết của dự án', 'Tự động', 'Dịch vụ "Dự án cần nhắc" (gói Dự án)', '—', 'Chỉ khi đơn vị dùng du_an · việc chi tiết Đang làm sắp hoặc quá hạn', 'Nhánh thứ hai cùng luồng: nhắc Chủ trì dự án')
    ] }
];
const GROUPS = [['giao_viec', 'Giao việc'], ['nhac_han', 'Nhắc hạn'], ['bao_cao_tuan', 'Báo cáo tuần'], ['du_an', 'Dự án'], ['diem_k', 'Điểm K tháng'], ['knl', 'Khung năng lực và đánh giá KNL'], ['hoi_to', 'Hồi tố'], ['tai_lieu', 'Kho tài liệu'], ['lõi', 'Lõi']];
// Nút lọc bước theo loại; on là bộ lọc đang chọn.
const FB = 'inline-flex gap-1.5 items-center h-7.5 py-0 px-2.75 border rounded-full [font-family:inherit] [font-style:inherit] leading-[inherit] text-[12.5px] cursor-pointer whitespace-nowrap';
const FB_ON = ' border-primary bg-[#f2f5fc] text-primary font-semibold';
const FB_OFF = ' border-line-strong bg-white [font-weight:inherit] text-fg hover:border-[#c9d3ea]';
// Mục quy trình ở cột trái; on là quy trình đang mở.
const LI = 'flex flex-col w-full py-1.25 px-2 border-0 rounded-[9px] [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-left cursor-pointer text-fg';
// Nhãn trên mũi tên: ô số màu theo loại bước; on là bước đang chọn, mờ đi khi bị lọc.
const LAB = 'absolute -translate-1/2 inline-flex gap-1 items-center w-max max-w-24 py-0.5 pr-1.5 pl-0.75 rounded-lg bg-white [font-family:inherit] [font-weight:inherit] [font-style:inherit] text-[10.5px] leading-[1.2] text-left cursor-pointer';
const LAB_I = 'not-italic flex-none w-3.75 h-3.75 rounded-full inline-flex items-center justify-center text-[9.5px] font-bold text-white';
const EC = { hoso: 'bg-primary', luong: 'bg-[#b26b00]', quytac: 'bg-[#0f6b4e]', dong: 'bg-muted', ret: 'bg-[#a12a2a]' };
// Ô trên sơ đồ. Ô trạng thái tô màu theo tone; điểm bắt đầu (start) và luồng tự động (flow) có viền đứt, màu riêng.
const NODE = 'absolute flex items-center justify-center border-[1.5px] [box-shadow:0_1px_2px_rgb(16_24_40_/_.06)] text-center py-0.5 px-1.5';
const TONE = {
  blue: ['border-[#9db2e0] bg-[#f6f8fd]', 'text-primary'],
  warn: ['border-[#e8c58a] bg-[#fffaf0]', 'text-[#8a5300]'],
  ok: ['border-[#9fd5bd] bg-[#f3fbf7]', 'text-[#0f6b4e]'],
  err: ['border-[#ecb0b0] bg-[#fff6f6]', 'text-[#a12a2a]'],
  draft: ['border-[#d5dae2] bg-white', 'text-[#4b5563]'],
  muted: ['border-[#d5dae2] bg-bg', 'text-muted']
};
const nodeCls = (tone, kind) => kind === 'start'
  ? { cls: NODE + ' flex-col gap-px rounded-full border-dashed border-[#9aa1ad] bg-white', bCls: 'text-[12px] font-medium leading-[1.15] text-[#4b5563]' }
  : kind === 'flow'
    ? { cls: NODE + ' gap-1.5 rounded-[10px] border-dashed border-[#e0b25c] bg-[#fffaf0]', bCls: 'text-[11.5px] font-semibold leading-[1.15] text-[#8a5300] text-left' }
    : { cls: NODE + ' flex-col gap-px rounded-xl ' + TONE[tone][0], bCls: 'text-[12px] font-semibold leading-[1.15] ' + TONE[tone][1] };
// Chú giải nét vẽ dưới sơ đồ.
const LG = 'inline-flex gap-1.5 items-center';
const EM = 'inline-block w-5.5 h-0 border-t-2';
// Bảng bước: mỗi ô có vạch dưới và vạch phải (ô cuối không có vạch phải). TH là ô tiêu đề.
const ROW = 'grid grid-cols-[188px_92px_minmax(0,1.25fr)_108px_minmax(0,1.2fr)_minmax(0,1.15fr)] text-[12.5px] leading-[1.45]';
const CELL = 'px-2.25 border-b border-b-line border-r border-r-[#f1f2f5] last:border-r-0 min-w-0';
const TH = CELL + ' py-1.75 bg-[#f9fafb] text-[#4b5563] font-medium text-[12px]';
const DRAW = { hoso: 'hoso', luong: 'luong', quytac: 'quytac', dong: 'dong', ret: 'ret' };
const sz = (n) => n.kind === 'start' ? [96, 36] : n.kind === 'flow' ? [140, 48] : [124, 54];
const fx = (v) => (Math.round(v * 10) / 10).toString();
function clip(cx, cy, w, h, tx, ty) {
  const dx = tx - cx, dy = ty - cy;
  const sx = dx === 0 ? Infinity : (w / 2 + 3) / Math.abs(dx);
  const sy = dy === 0 ? Infinity : (h / 2 + 3) / Math.abs(dy);
  const k = Math.min(sx, sy);
  return [cx + dx * k, cy + dy * k];
}
function geom(a, b, curve) {
  const [aw, ah] = sz(a), [bw, bh] = sz(b);
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const nx = dy / len, ny = -dx / len;
  const cx = (a.x + b.x) / 2 + nx * curve, cy = (a.y + b.y) / 2 + ny * curve;
  const p0 = clip(a.x, a.y, aw, ah, cx, cy);
  const p2 = clip(b.x, b.y, bw, bh, cx, cy);
  const ux = p2[0] - cx, uy = p2[1] - cy, ul = Math.hypot(ux, uy) || 1;
  const ex = ux / ul, ey = uy / ul;
  const a1 = [p2[0] - ex * 8 + ey * 4.5, p2[1] - ey * 8 - ex * 4.5];
  const a2 = [p2[0] - ex * 8 - ey * 4.5, p2[1] - ey * 8 + ex * 4.5];
  const pt = (p) => fx(p[0]) + ' ' + fx(p[1]);
  const line = curve ? 'M' + pt(p0) + ' Q' + fx(cx) + ' ' + fx(cy) + ' ' + pt(p2) : 'M' + pt(p0) + ' L' + pt(p2);
  const mx = curve ? 0.25 * p0[0] + 0.5 * cx + 0.25 * p2[0] : (p0[0] + p2[0]) / 2;
  const my = curve ? 0.25 * p0[1] + 0.5 * cy + 0.25 * p2[1] : (p0[1] + p2[1]) / 2;
  return { d: line + ' M' + pt(a1) + ' L' + pt(p2) + ' L' + pt(a2) + ' ', mx, my };
}
const countTags = (steps) => { const c = { hoso: 0, luong: 0, quytac: 0, dong: 0 }; steps.forEach((s) => { c[s.tag] += 1; }); return c; };

function useGvProcesses() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const pid = s.proc || 'giahan';
  const flt = s.tag || 'all';
  const p = P.find((x) => x.id === pid) || P[0];
  const stepNo = Math.min(Math.max(s.step || 1, 1), p.steps.length);
  const all = countTags([].concat(...P.map((x) => x.steps)));
  const byId = {}; p.nodes.forEach((n) => { byId[n.id] = n; });
  const paths = { hoso: '', luong: '', quytac: '', dong: '', ret: '' };
  const labels = p.edges.map((e) => {
    const g = geom(byId[e.from], byId[e.to], e.curve);
    paths[DRAW[e.kind]] += g.d;
    const stp = p.steps[e.step - 1];
    const match = flt === 'all' || (stp && stp.tag === flt);
    return { num: e.step, label: e.label, x: fx(g.mx + e.lo[0]), y: fx(g.my + e.lo[1]), cls: LAB + (e.kind === 'ret' ? ' text-[#a12a2a]' : ' text-fg')
      + (e.step === stepNo ? ' border-[1.5px] border-primary [box-shadow:0_0_0_3px_rgb(23_70_162_/_.12)] z-[2]' : ' border border-line-strong [box-shadow:0_1px_2px_rgb(16_24_40_/_.05)] hover:border-[#9db2e0]')
      + (match ? '' : ' opacity-32'),
    iCls: LAB_I + ' ' + EC[e.kind], pick: () => setState({ step: e.step }) };
  });
  const nodes = p.nodes.map((n) => {
    const [w, h] = sz(n);
    return { label: n.label, sub: n.sub, hasSub: !!n.sub, badge: n.badge, hasBadge: !!n.badge, isFlow: n.kind === 'flow', w, h, l: n.x - w / 2, t: n.y - h / 2, ...nodeCls(n.tone, n.kind) };
  });
  const op = (t) => (flt === 'all' || flt === t ? '1' : '0.18');
  const c = countTags(p.steps);
  const st = p.steps[stepNo - 1];
  const fltDefs = [['all', 'Tất cả bước', '#c3c9d4', all.hoso + all.luong + all.quytac + all.dong]].concat(['hoso', 'luong', 'quytac', 'dong'].map((k) => [k, TAG[k].fl, TAG[k].color, all[k]]));
  const nLive = P.filter((x) => x.st === 'live').length, nDraft = P.filter((x) => x.st === 'draft').length;
  return {
    nav: NAV,
    filters: fltDefs.map(([id, label, color, count]) => ({ label, color, count, on: id === flt, cls: FB + (id === flt ? FB_ON : FB_OFF), pick: () => setState({ tag: id }) })),
    statusLine: P.length + ' quy trình · ' + nLive + ' đang áp dụng · ' + nDraft + ' bản nháp',
    groups: GROUPS.map(([code, gname]) => {
      const items = P.filter((x) => x.group === code);
      return { label: code === 'lõi' ? 'Lõi · không thuộc gói' : gname + ' · ' + code, count: items.length, items: items.map((x) => {
        const cc = countTags(x.steps);
        return { name: x.name, on: x.id === pid, status: ST[x.st][0], dot: ST[x.st][2], meta: x.steps.length + ' bước · ' + cc.hoso + ' hồ sơ · ' + cc.luong + ' luồng', cls: LI + (x.id === pid ? ' bg-[#f2f5fc] [box-shadow:inset_3px_0_0_#1746a2]' : ' bg-transparent hover:bg-bg'),
          bCls: 'text-[13px] font-semibold flex gap-1.5 items-center leading-[1.3] ' + (x.id === pid ? 'text-primary' : 'text-strong'), pick: () => setState({ proc: x.id, step: 1 }) };
      }) };
    }),
    p: {
      name: p.name, desc: p.desc, status: ST[p.st][0], stChip: ST[p.st][1], stepCount: p.steps.length, pack: p.group,
      counts: p.steps.length + ' bước · ' + c.hoso + ' hồ sơ · ' + c.luong + ' luồng · ' + c.quytac + ' quy tắc · ' + c.dong + ' dòng'
    },
    nodes, labels,
    dHoso: paths.hoso, dLuong: paths.luong, dQuytac: paths.quytac, dDong: paths.dong, dRet: paths.ret,
    opHoso: op('hoso'), opLuong: op('luong'), opQuytac: op('quytac'), opDong: op('dong'), opRet: flt === 'all' || flt === 'hoso' || flt === 'quytac' ? '1' : '0.18',
    st: { n: stepNo, t: st.t, who: st.who, via: st.via, route: st.route, rule: st.rule, flow: st.flow, tagCls: TAG[st.tag].cls, tagLong: TAG[st.tag].long },
    steps: p.steps.map((x, i) => {
      const on = i + 1 === stepNo;
      // Ô của dòng: dòng đang chọn tô xanh nhạt, ô đầu có vạch xanh; dòng khác đổi nền khi rê chuột.
      const c = CELL + ' py-2' + (on ? ' bg-[#f2f5fc]' : ' group-hover:bg-[#fafbfc]');
      return { ...x, n: i + 1, tagLabel: TAG[x.tag].label, tagCls: TAG[x.tag].cls, cls: ROW + ' group cursor-pointer' + (flt === 'all' || flt === x.tag ? '' : ' opacity-32'),
        c, c1: c + ' flex gap-1.75 items-start' + (on ? ' [box-shadow:inset_3px_0_0_#1746a2]' : ''), pick: () => setState({ step: i + 1 }) };
    })
  };
}

export default function GvProcesses() {
  const { nav, filters, statusLine, groups, p, dDong, opDong, dQuytac, opQuytac, dHoso, opHoso, dLuong, opLuong, dRet, opRet, nodes, labels, st, steps } = useGvProcesses();
  return (
    <Shell nav={nav} who={{ av: "NA", name: "Nguyễn Văn An", sub: "Trưởng phòng · Phòng Tổng hợp" }} badge="chip">
      <main className="content">
        <div className="page gap-3.5">
          <header className="page-head">
            <div>
              <p className="eyebrow">Phòng Tổng hợp › Quy trình</p>
              <h1>Quy trình</h1>
              <p className="sub">Sơ đồ trạng thái và các bước của từng quy trình trong Bộ Giao việc, xếp theo gói.</p>
            </div>
            <span className="grow" />
            {" "}
            <label className="search flex-[0_1_240px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
              </svg>
              <input className="input" placeholder="Tìm quy trình, hồ sơ, luồng…" aria-label="Tìm quy trình" />
            </label>
            {" "}
            <a className="btn" href="#/GvWorkflow">Sửa quy trình</a>
          </header>
          <div className="row-between flex-wrap gap-2.5">
            <div className="flex gap-1.5 items-center flex-wrap" role="radiogroup" aria-label="Lọc bước theo loại">
              {(filters || []).map((f, i_f) => (
                <button key={i_f} className={f.cls} type="button" role="radio" aria-checked={f.on} onClick={f.pick}>
                  <i className="w-2.5 h-2.5 rounded-[3px] flex-none" style={{ background: `${f.color}` }} />
                  {f.label}{" "}
                  <small className="text-[#9aa1ad] font-medium">{f.count}</small>
                </button>
              ))}
            </div>
            <span className="small muted">{statusLine}</span>
          </div>
          <div className="grid grid-cols-[224px_minmax(0,1fr)] gap-3.5 items-start">
            <nav className="border border-line rounded-[14px] bg-white p-2 flex flex-col gap-px" aria-label="Danh sách quy trình">
              {(groups || []).map((g, i_g) => (
                <Fragment key={i_g}>
                  <div className="text-[11.5px] font-semibold text-[#8a909b] pt-2.5 pb-1 px-2 flex justify-between gap-1.5"><span className="whitespace-nowrap overflow-hidden text-ellipsis min-w-0">{g.label}</span><span>{g.count}</span></div>
                  {(g.items || []).map((it, i_it) => (
                    <Fragment key={i_it}>
                      {" "}
                      <button className={it.cls} type="button" onClick={it.pick} aria-current={it.on}>
                        <b className={it.bCls}>{it.name}<span className={it.dot} title={it.status} /></b>
                        <small className="text-[11.5px] text-muted">{it.meta}</small>
                      </button>
                      {" "}
                    </Fragment>
                  ))}
                  {" "}
                </Fragment>
              ))}
            </nav>
            <div className="flex flex-col gap-3.5 min-w-0">
              <div className="grid grid-cols-[minmax(0,1fr)_280px] gap-3.5 items-stretch">
                <section className="relative border border-line rounded-[14px] bg-[#fbfbfc] [background-image:radial-gradient(#dfe3ea_1.2px,transparent_1.2px)] [background-size:16px_16px] flex flex-col min-w-0 overflow-hidden" aria-label="Sơ đồ trạng thái">
                  <div className="flex gap-2.5 items-start pt-3 pb-1 px-3.5">
                    <div className="flex-1 min-w-0"><b className="block text-[15px] font-semibold text-strong">{p.name}</b><small className="block text-[12px] text-muted leading-[1.45] mt-0.5">{p.desc}</small></div>
                    <span className="font-mono text-[11px] text-[#4b5563] bg-[#f1f2f5] rounded-md py-px px-1.5 whitespace-nowrap flex-none" title="Gói">{p.pack}</span>
                    <span className={p.stChip}>{p.status}</span>
                  </div>
                  <div className="relative w-145 h-82.5 mt-1 mb-0 mx-auto">
                    <svg className="absolute left-0 top-0 pointer-events-none" width="580" height="330" viewBox="0 0 580 330" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={dDong} stroke="#7b8494" strokeWidth="1.8" style={{ opacity: `${opDong}` }} />
                      <path d={dQuytac} stroke="#0f6b4e" strokeWidth="1.8" style={{ opacity: `${opQuytac}` }} />
                      <path d={dHoso} stroke="#1746a2" strokeWidth="2" style={{ opacity: `${opHoso}` }} />
                      <path d={dLuong} stroke="#b26b00" strokeWidth="1.8" strokeDasharray="5 4" style={{ opacity: `${opLuong}` }} />
                      <path d={dRet} stroke="#a12a2a" strokeWidth="1.8" strokeDasharray="4 4" style={{ opacity: `${opRet}` }} />
                    </svg>
                    {(nodes || []).map((n, i_n) => (
                      <div key={i_n} className={n.cls} style={{ left: `${n.l}px`, top: `${n.t}px`, width: `${n.w}px`, height: `${n.h}px` }}>
                        {n.isFlow ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#b26b00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M13 3 5 14h6l-1 7 8-11h-6z" />
                          </svg>
                        ) : null}
                        {" "}
                        <b className={n.bCls}>{n.label}</b>
                        {n.hasSub ? (
                          <small className="text-[10px] text-muted leading-[1.15]">{n.sub}</small>
                        ) : null}
                        {" "}
                        {n.hasBadge ? (
                          <span className="absolute -right-2 -top-3.75 inline-flex items-center py-0 px-1.5 h-4.5 rounded-full bg-[#e3f4ec] text-[#0f6b4e] text-[10px] font-semibold whitespace-nowrap border border-[#bfe5d3]">{n.badge}</span>
                        ) : null}
                      </div>
                    ))}
                    {(labels || []).map((e, i_e) => (
                      <Fragment key={i_e}>
                        {" "}
                        <button className={e.cls} type="button" onClick={e.pick} title={`Bước ${e.num}`} style={{ left: `${e.x}px`, top: `${e.y}px` }}>
                          <i className={e.iCls}>{e.num}</i>
                          <span>{e.label}</span>
                        </button>
                        {" "}
                      </Fragment>
                    ))}
                  </div>
                  <div className="flex gap-3.5 flex-wrap items-center pt-1.5 pb-2.5 px-3.5 text-[11.5px] text-muted mt-auto">
                    <span className={LG}><em className={EM + ' border-t-primary'} />Hồ sơ</span>
                    {" "}
                    <span className={LG}><em className={EM + ' [border-top-style:dashed] border-t-[#b26b00]'} />Luồng tự động</span>
                    {" "}
                    <span className={LG}><em className={EM + ' border-t-[#0f6b4e]'} />Quy tắc</span>
                    {" "}
                    <span className={LG}><em className={EM + ' border-t-[#7b8494]'} />Nhập dòng</span>
                    {" "}
                    <span className={LG}><em className={EM + ' [border-top-style:dashed] border-t-[#a12a2a]'} />Trả lại</span>
                  </div>
                </section>
                <aside className="card flex flex-col gap-2.5 py-3.5 px-4" aria-label="Bước đang chọn">
                  <div className="row-between"><small className="muted">Bước {st.n} / {p.stepCount}</small><span className={st.tagCls}>{st.tagLong}</span></div>
                  <h3 className="m-0 text-[15px]">{st.t}</h3>
                  <dl className="kv plain m-0 [&>div]:grid-cols-[1fr] [&>div]:gap-px [&>div]:py-1.25 [&>div]:border-b [&>div]:border-b-[#f1f2f5] [&_dt]:text-[12px] [&_dd]:text-[12.5px] [&_dd]:font-medium [&_dd]:leading-[1.45]">
                    <div><dt>Vai trò</dt><dd>{st.who}</dd></div>
                    <div><dt>Biểu mẫu / hồ sơ</dt><dd>{st.via}</dd></div>
                    <div><dt>Tuyến duyệt</dt><dd>{st.route}</dd></div>
                    <div><dt>Quy tắc</dt><dd>{st.rule}</dd></div>
                    <div><dt>Luồng tự động</dt><dd>{st.flow}</dd></div>
                  </dl>
                </aside>
              </div>
              <section className="border border-line rounded-[14px] bg-white overflow-hidden" aria-label="Bảng bước">
                <div className="flex gap-2.5 items-center py-2.5 px-3 border-b border-b-line"><b className="text-[13.5px] text-strong font-semibold">Các bước: {p.name}</b><span className="grow" /><span className="small muted">{p.counts}</span></div>
                <div className={ROW}>
                  <span className={TH}>Bước</span>
                  <span className={TH}>Vai trò</span>
                  <span className={TH}>Biểu mẫu / hồ sơ</span>
                  <span className={TH}>Tuyến duyệt</span>
                  <span className={TH}>Quy tắc</span>
                  <span className={TH}>Luồng tự động</span>
                </div>
                {(steps || []).map((s, i_s) => (
                  <div key={i_s} className={s.cls} onClick={s.pick}>
                    <span className={s.c1}><i className="not-italic flex-none w-5 h-5 rounded-full bg-[#eef0f3] text-[#4b5563] text-[11px] font-bold inline-flex items-center justify-center">{s.n}</i><span><span className={s.tagCls}>{s.tagLabel}</span><b className="block font-semibold text-strong mt-0.75">{s.t}</b></span></span>
                    {" "}
                    <span className={s.c}>{s.who}</span>
                    <span className={s.c}>{s.via}</span>
                    <span className={s.c}>{s.route}</span>
                    <span className={s.c}>{s.rule}</span>
                    <span className={s.c}>{s.flow}</span>
                  </div>
                ))}
              </section>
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
