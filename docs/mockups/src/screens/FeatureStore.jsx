import { Fragment } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";

const I = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  store: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h7",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
  check: "M5 12.5 10 17l9-10",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4",
  report: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.2 13.9 7 22l5-3 5 3-1.2-8.1",
  star: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  back: "M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v4l3 2",
  chart: "M4 20V10M10 20V4M16 20v-7M2 20h20",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
  plus: "M12 5v14M5 12h14",
  alert: "M12 7.5v5.5M12 16.5v.5",
  layers: "M12 3 3 7.5l9 4.5 9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  menu: "M4 4h6v16H4zM13 7h7M13 12h7M13 17h5",
  car: "M5 16h14M6 16l1.5-6h9L18 16M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"
};
const ACTIVE = 'store';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('access', 'Quyền truy cập', 'key'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file'), it('gv', 'Giao việc', 'task', '#/GvInterface')] },
  { label: 'Dữ liệu', items: [it('src', 'Nguồn dữ liệu', 'db', '#/Main'), it('sets', 'Bộ dữ liệu', 'table', '#/Tables')] },
  { label: 'Quản trị', items: [it('store', 'Kho tính năng', 'store', '#/FeatureStore'), it('packs', 'Quản lý gói', 'layers', '#/PackManage'), it('gvpack', 'Bộ Giao việc', 'box', '#/GvPack'), it('gvadmin', 'Quản trị Giao việc', 'sliders', '#/GvAdmin'), it('build', 'Trình dựng trang', 'grid', '#/PageBuilder'), it('menu', 'Cấu hình menu', 'menu', '#/MenuConfig'), it('acl', 'Phân quyền', 'shield'), it('log', 'Nhật ký', 'book')] }
];
const ROLE = { 'Sử dụng': 'chip chip-ok', 'Quản lý': 'chip chip-info', 'Ẩn': 'chip chip-err' };
const A = (who, role) => ({ who, role, cls: ROLE[role] });
const N = (t, ok, hint) => ({ t, hint: hint || (ok ? 'Đã có' : ''), cls: 'chk ' + (ok ? 'chk-ok' : 'chk-bad'), d: ok ? I.check : I.alert });
const CORE = N('Người dùng, cây đơn vị', true, 'Có sẵn trong lõi');
const ST = { ok: 'chip chip-ok', warn: 'chip chip-warn', plain: 'chip chip-plain', info: 'chip chip-info' };
const GVB = 'Bộ Giao việc';
const FEATURES = [
  { id: 'leave', name: 'Nghỉ phép', ic: 'cal', by: 'Gói lõi', ver: '2.3.0', st: 'ok', desc: 'Đăng ký nghỉ, kiểm tra theo quy định, phê duyệt nhiều cấp.', has: ['3 trang', '1 biểu mẫu', '12 quy tắc', '5 công cụ trợ lý'], needs: [N('Nhân sự', true, 'Đồng bộ từ CSDL nhân sự'), N('Tổng hợp phép', true, 'Đồng bộ từ CSDL nhân sự')], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng Tổng hợp', 'Quản lý')], manage: 'Phòng Tổng hợp tự sửa loại nghỉ, tuyến duyệt và lịch lễ, không cần nhờ quản trị.' },
  { id: 'access', name: 'Quyền truy cập hệ thống', ic: 'key', by: 'Gói lõi', ver: '1.8.0', st: 'ok', desc: 'Đề nghị cấp, đổi, thu hồi quyền; duyệt theo chủ hệ thống.', has: ['2 trang', '6 quy tắc', '4 công cụ trợ lý'], needs: [N('Danh mục hệ thống', true, 'Bảng của gói'), N('Nhân sự', true, 'Đồng bộ từ CSDL nhân sự')], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng CNTT', 'Quản lý')], manage: 'Phòng CNTT tự thêm hệ thống, nhóm quyền và người duyệt.' },
  { id: 'room', name: 'Đặt phòng họp', ic: 'room', by: 'Gói lõi', ver: '1.2.0', st: 'ok', desc: 'Xem phòng trống, đặt và hủy lịch, nhắc trước giờ họp; trợ lý đặt hộ theo yêu cầu.', has: ['2 bảng', '2 trang', '1 luồng', '2 công cụ trợ lý'], needs: [N('Danh mục phòng họp', true, 'Bảng của gói'), N('Lịch công tác', true, 'Nguồn API, tùy chọn')], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng Tổng hợp', 'Quản lý')], manage: 'Phòng Tổng hợp tự cấu hình danh mục phòng, giờ mở cửa, thời lượng đặt tối đa và người được ưu tiên đặt.' },
  { id: 'cal', name: 'Lịch công tác', ic: 'cal', by: 'Gói mẫu', ver: '1.2.0', next: '1.3.0', st: 'warn', desc: 'Lịch họp của đơn vị, hiện ở Trang của tôi và cho trợ lý tra cứu.', has: ['1 trang', '1 tiện ích', '1 công cụ trợ lý'], needs: [N('Lịch công tác', true, 'Nguồn API · lich_cong_tac')], assign: [A('Công ty Demo', 'Sử dụng'), A('Văn phòng Công ty', 'Quản lý')], manage: 'Văn phòng Công ty quản lý trang và tiện ích lịch; nguồn API Lịch công tác do quản trị hệ thống khai.' },
  { id: 'sd', name: 'Yêu cầu hỗ trợ CNTT', ic: 'plug', by: 'Plugin ServiceDesk', ver: '3.0.1', st: 'ok', desc: 'Gửi và theo dõi yêu cầu hỗ trợ; trợ lý tạo phiếu từ câu mô tả.', has: ['1 trang', '2 công cụ trợ lý'], needs: [N('Phiếu hỗ trợ', true, 'Dữ liệu plugin, chỉ đọc')], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng CNTT', 'Quản lý')], manage: 'Phòng CNTT quản lý danh mục dịch vụ và người tiếp nhận.' },
  { id: 'doc', name: 'Văn bản đến và đi', ic: 'file', by: 'Gói mẫu', ver: '1.0.4', st: 'plain', desc: 'Vào sổ, chuyển xử lý, nhắc hạn văn bản.', has: ['2 bảng', '3 trang', '1 luồng', '4 công cụ trợ lý'], needs: [N('Sổ văn bản', false, 'Chưa có: tạo mới khi cài')], assign: [A('Văn phòng Công ty', 'Quản lý')], manage: 'Văn phòng Công ty tự quản lý sổ, mẫu số hiệu và luồng chuyển.' },
  { id: 'survey', name: 'Khảo sát nội bộ', ic: 'list', by: 'Gói mẫu', ver: '1.1.0', st: 'plain', desc: 'Tạo phiếu khảo sát, gửi theo đơn vị, xem kết quả.', has: ['2 bảng', '1 biểu mẫu', '1 trang'], needs: [CORE], assign: [A('Phòng Tổng hợp', 'Quản lý')], manage: 'Mỗi đơn vị được giao có thể tự tạo khảo sát cho người của mình.' },
  { id: 'att', name: 'Theo dõi chấm công', ic: 'grid', by: 'Phòng Tổng hợp', ver: '1.0.2', st: 'ok', desc: 'Trang dựng trên bộ dữ liệu Chấm công: trưởng phòng thấy cả phòng, nhân viên thấy dòng của mình.', has: ['2 trang', '1 tiện ích'], needs: [N('Chấm công', true, 'Đồng bộ từ CSDL nhân sự'), N('Nhân sự', true, 'Đồng bộ từ CSDL nhân sự')], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng Tổng hợp', 'Quản lý')], manage: 'Phòng Tổng hợp giữ bản gốc của gói; trưởng phòng thấy cả phòng, nhân viên chỉ thấy dòng của mình.' },
  { id: 'car', name: 'Đăng ký xe công tác', ic: 'car', by: 'Văn phòng Công ty', ver: '1.1.0', st: 'plain', desc: 'Đăng ký xe, xếp lái xe, theo dõi lịch xe theo tuần.', has: ['3 bảng', '1 biểu mẫu', '1 trang'], needs: [CORE], assign: [A('Văn phòng Công ty', 'Quản lý')], manage: 'Văn phòng Công ty duyệt lượt đặt xe và quản lý danh mục xe, lái xe.' },
  { id: 'asset', name: 'Sổ tài sản', ic: 'table', by: 'Phòng Kế toán', ver: '0.9.0', st: 'plain', desc: 'Theo dõi tài sản, người giữ, lịch bảo dưỡng.', has: ['3 bảng', '1 luồng'], needs: [CORE], assign: [], manage: 'Phòng Kế toán giữ bản gốc; đơn vị cài bản sao và tự quản lý tài sản của mình.' },
  { id: 'gvset', name: 'Bộ Giao việc', ic: 'box', by: 'Bộ gói · 10 gói', ver: '1.0', st: 'info', desc: 'Cài một lần 10 gói: giao việc, nhắc hạn, báo cáo tuần, dự án, Điểm K tháng, KNL và các gói đi kèm.', has: ['10 gói'], needs: [CORE], assign: [], manage: 'Giao cả bộ đặt cùng một mức cho từng gói trong bộ. Sau đó mỗi gói vẫn giao và cập nhật riêng.', bundle: true },
  { id: 'giao_viec', name: 'Giao việc', ic: 'task', by: GVB, ver: '1.0.2', next: '1.1.0', st: 'warn', desc: 'Giao việc, đề xuất, điều chỉnh, xin gia hạn, báo hoàn thành và hồ sơ chờ duyệt của phòng.', has: ['3 bảng', '5 biểu mẫu', '5 loại hồ sơ', '4 trang', '9 luồng'], needs: [CORE], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng Tổng hợp', 'Quản lý'), A('Phòng Kinh doanh', 'Ẩn'), A('Chi nhánh Miền Trung', 'Ẩn')], manage: 'Phòng Tổng hợp tự sửa loại việc, biểu mẫu và ngưỡng cảnh báo của phòng.' },
  { id: 'nhac_han', name: 'Nhắc hạn', ic: 'bell', by: GVB, ver: '1.0.1', req: [['Giao việc', '1.0']], enh: [['Dự án', 'Nhắc cả hạn việc chi tiết của dự án']], st: 'ok', desc: 'Nhắc việc sắp hết thời lượng và quá hạn theo giờ nhắc của từng đơn vị.', has: ['1 dịch vụ', '1 luồng', 'Giờ nhắc theo đơn vị'], needs: [CORE], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng Tổng hợp', 'Quản lý')], manage: 'Mỗi đơn vị tự đặt giờ nhắc và kênh nhắc; đơn vị con dùng giờ của đơn vị cha nếu không đặt riêng.' },
  { id: 'bao_cao_tuan', name: 'Báo cáo tuần', ic: 'report', by: GVB, ver: '1.0.0', req: [['Giao việc', '1.0']], enh: [['Dự án', 'Báo cáo tuần theo dự án']], st: 'ok', desc: 'Chuyên viên báo cáo theo việc, lãnh đạo rà soát, danh sách chưa báo cáo.', has: ['1 bảng', '1 biểu mẫu', '2 trang', '1 luồng'], needs: [CORE], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng Tổng hợp', 'Quản lý')], manage: 'Mỗi đơn vị tự đặt hạn nộp báo cáo tuần; mặc định 17:00 thứ Sáu.' },
  { id: 'du_an', name: 'Dự án', ic: 'folder', by: GVB, ver: '1.0.0', req: [['Giao việc', '1.0']], st: 'ok', desc: 'Đề nghị, phê duyệt và theo dõi dự án cùng việc chi tiết; thêm trường Dự án vào Công việc.', has: ['3 bảng', '4 loại hồ sơ', '3 trang', '5 luồng'], needs: [CORE], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng Tổng hợp', 'Quản lý'), A('Phòng PTPM', 'Quản lý')], manage: 'Lãnh đạo phòng phê duyệt dự án của phòng; Giám đốc theo dõi mọi dự án.' },
  { id: 'diem_k', name: 'Điểm K tháng', ic: 'award', by: GVB, ver: '1.0.0', req: [['Giao việc', '1.0']], st: 'ok', desc: 'Mở kỳ, lập hồ sơ K theo tiêu chí, duyệt và đóng kỳ.', has: ['3 bảng', '1 loại hồ sơ', '1 trang', '2 luồng'], needs: [CORE], assign: [A('Công ty Demo', 'Sử dụng'), A('Phòng Tổng hợp', 'Quản lý')], manage: 'Phòng Tổng hợp quản lý danh mục tiêu chí K và mở, đóng kỳ.' },
  { id: 'knl', name: 'Khung năng lực và đánh giá KNL', ic: 'star', by: GVB, ver: '1.0.0', enh: [['Giao việc', 'Phân bổ KNL trong biểu mẫu Giao việc'], ['Dự án', 'Phân bổ KNL trong biểu mẫu Đề nghị dự án']], st: 'ok', desc: 'Danh mục KNL, kỳ đánh giá và phiếu đánh giá có xét duyệt.', has: ['5 bảng', '1 loại hồ sơ', '1 luồng'], needs: [CORE], assign: [A('Phòng Tổng hợp', 'Quản lý'), A('Phòng PTPM', 'Sử dụng')], manage: 'Phòng Tổng hợp quản lý danh mục KNL và mở kỳ đánh giá.' },
  { id: 'hoi_to', name: 'Hồi tố', ic: 'back', by: GVB, ver: '1.0.0', next: '1.1.0', req: [['Giao việc', '1.0']], nextReq: [['Giao việc', '1.1.0']], st: 'warn', desc: 'Khai việc đã làm trong quá khứ; lãnh đạo duyệt rồi mới thành việc hoàn thành.', has: ['1 biểu mẫu', '1 loại hồ sơ', '1 luồng'], needs: [CORE], assign: [A('Phòng Tổng hợp', 'Sử dụng')], manage: 'Lãnh đạo phòng duyệt hồ sơ hồi tố của người trong phòng.' },
  { id: 'tai_lieu', name: 'Kho tài liệu', ic: 'file', by: GVB, ver: '1.1.0', enh: [['Giao việc', 'Thẻ Tài liệu trong Chi tiết công việc'], ['Dự án', 'Thẻ Tài liệu trong Chi tiết dự án']], st: 'ok', desc: 'Thư mục, tài liệu và kỳ rà soát tài liệu theo đơn vị.', has: ['7 bảng', '1 kiểu xem cây', '4 luồng'], needs: [CORE], assign: [A('Công ty Demo', 'Sử dụng'), A('Văn phòng Công ty', 'Quản lý')], manage: 'Văn phòng Công ty quản lý khung thư mục và kỳ rà soát.' },
  { id: 'bao_cao_tong_hop', name: 'Báo cáo tổng hợp', ic: 'chart', by: GVB, ver: '1.0.0', req: [['Giao việc', '1.0']], enh: [['Dự án', 'Báo cáo tiến độ dự án'], ['Điểm K tháng', 'Báo cáo Điểm K theo đơn vị'], ['Khung năng lực', 'Báo cáo phân bổ KNL'], ['Báo cáo tuần', 'Tỷ lệ nộp báo cáo tuần']], st: 'ok', desc: 'Danh mục báo cáo, kết quả công việc và trang tổng hợp đơn vị cho Giám đốc.', has: ['Danh mục báo cáo', '1 trang'], needs: [CORE], assign: [A('Công ty Demo', 'Sử dụng'), A('Ban Giám đốc', 'Quản lý')], manage: 'Báo cáo nào cần gói khác thì chỉ hiện khi gói đó đã cài.' },
  { id: 'muc_do_dung_ai', name: 'Mức độ dùng AI', ic: 'spark', by: GVB, ver: '1.0.0', enh: [['Giao việc', 'Thẻ Phiên AI trong Chi tiết công việc']], st: 'ok', desc: 'Đồng bộ phiên dùng AI từ nguồn chỉ đọc, gắn phiên với công việc, xem tổng quan.', has: ['7 bảng', '1 nguồn API', '2 trang', '1 luồng'], needs: [N('Phiên dùng AI', true, 'Nguồn API, chỉ đọc')], assign: [A('Phòng Tổng hợp', 'Sử dụng'), A('Phòng PTPM', 'Sử dụng')], manage: 'Mỗi người chỉ thấy phiên của mình; lãnh đạo thấy số liệu của phòng.' }
];
const GV_INSTALLED = { 'Giao việc': '1.0.2', 'Dự án': '1.0.0', 'Điểm K tháng': '1.0.0', 'Khung năng lực': '1.0.0', 'Báo cáo tuần': '1.0.0' };
const verGe = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return true; };
const CHIP = (t, cls) => ({ t, cls: 'chip ' + (cls || 'chip-plain') });
const GV = FEATURES.filter((x) => x.by === GVB);
const isInst = (f) => f.st === 'ok' || f.st === 'warn' || f.bundle;
const statusOf = (f) => f.bundle ? GV.filter(isInst).length + '/10 gói đã cài' : (f.st === 'warn' ? 'Có bản ' + f.next : (f.st === 'plain' ? 'Chưa cài' : 'Đã cài · v' + f.ver));
const actionOf = (f) => f.bundle ? 'Giao cả bộ' : (f.st === 'warn' ? 'Cập nhật lên ' + f.next : (f.st === 'plain' ? 'Cài và giao' : 'Lưu thay đổi'));
const FILTERS = [['all', 'Tất cả', () => true], ['inst', 'Đã cài', isInst], ['upd', 'Có bản cập nhật', (f) => f.st === 'warn'], ['new', 'Chưa cài', (f) => f.st === 'plain']];

function useFeatureStore() {
  const [state, setState] = useMergeState(() => ({}));
  
  const s = state || {};
  const cur = s.cur || 'gvset';
  const flt = s.flt || 'all';
  const deco = (f) => {
    const req = f.req || [], enh = f.enh || [];
    const depChip = req.length ? [CHIP('Cần: ' + req.map(([n, v]) => n + (v !== '1.0' ? ' ' + v : '')).join(', '), 'chip-info')] : (enh.length ? [CHIP('Mở rộng: ' + enh.map((e) => e[0]).join(', '))] : []);
    const reqs = req.map(([n, v]) => { const have = GV_INSTALLED[n]; const ok = have && verGe(have, v); return { t: n + ' ' + v + ' trở lên', hint: ok ? 'Đã cài ' + have : (have ? 'Đang cài ' + have + ', cần nâng lên ' + v : 'Chưa cài'), cls: 'chk ' + (ok ? 'chk-ok' : 'chk-bad'), d: ok ? I.check : I.alert }; })
      .concat((f.nextReq || []).filter(([n, v]) => !verGe(GV_INSTALLED[n] || '0', v)).map(([n, v]) => ({ t: 'Bản ' + f.next + ' cần ' + n + ' ' + v + ' trở lên', hint: 'Cập nhật kèm ' + n + ' ' + GV_INSTALLED[n] + ' → ' + v, cls: 'chk chk-wait', d: I.alert })));
    const enhL = enh.map(([n, t]) => ({ t: n, hint: t, cls: 'chk chk-ok', d: I.plus }));
    const pkgs = f.bundle ? GV.map((x) => ({ name: x.name === 'Khung năng lực và đánh giá KNL' ? 'Khung năng lực (KNL)' : x.name, ver: x.ver, dep: x.req ? 'cần ' + x.req.map((r) => r[0] + (r[1] !== '1.0' ? ' ' + r[1] : '')).join(', ') : (x.enh ? 'tùy chọn' : 'gói chính'), st: x.st === 'warn' ? 'Có bản ' + x.next : (x.st === 'plain' ? 'Chưa cài' : 'Đã cài'), cls: ST[x.st] })) : [];
    return { ...f, d: I[f.ic], chipCls: ST[f.st], status: statusOf(f), action: actionOf(f), has: depChip.concat(f.has.map((h) => CHIP(h))), reqs, hasReq: reqs.length > 0, enh: enhL, hasEnh: enhL.length > 0, isBundle: !!f.bundle, pkgs, showAssign: !f.bundle, noAssign: !f.bundle && f.assign.length === 0 };
  };
  const fn = FILTERS.find((x) => x[0] === flt)[2];
  return {
    nav: NAV,
    tabs: FILTERS.map(([id, label, fx]) => ({ label: label + ' ' + FEATURES.filter(fx).length, cls: id === flt ? 'on' : '', pick: () => setState({ flt: id }) })),
    features: FEATURES.filter(fn).map((f) => ({ ...deco(f), on: f.id === cur, ring: f.id === cur ? '0 0 0 2px #1746a2' : '0 1px 2px rgb(16 24 40 / .04), 0 4px 16px rgb(16 24 40 / .04)', pick: () => setState({ cur: f.id }) })),
    sel: (() => { const f = FEATURES.find((x) => x.id === cur); return { ...deco(f), has: f.has.map((h) => CHIP(h)) }; })()
  };
}

export default function FeatureStore() {
  const { nav, tabs, features, sel } = useFeatureStore();
  return (
    <Shell nav={nav} who={{ av: "TQ", name: "Trần Minh Quân", sub: "Quản trị hệ thống · Phòng CNTT" }}>
      <main className="content">
        <div className="page">
          <header className="page-head">
            <div>
              <p className="eyebrow">Quản trị › Kho tính năng</p>
              <h1>Kho tính năng</h1>
              <p className="sub">Gói đóng sẵn: bảng, trang, biểu mẫu, luồng, quy tắc, công cụ trợ lý. Cài một lần, rồi giao cho đơn vị dùng hoặc tự quản lý.</p>
            </div>
            <span className="grow" />
            {" "}
            <button className="btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
              </svg>
              Nhập gói từ tệp
            </button>
          </header>
          <div className="flex gap-4 items-center flex-wrap">
            <div className="tabs flex-1 min-w-80">
              {(tabs || []).map((t, i_t) => (
                <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}</button>
              ))}
            </div>
            <label className="search flex-[0_1_300px]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
              </svg>
              <input className="input" placeholder="Tìm tính năng…" aria-label="Tìm tính năng" />
            </label>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_380px] gap-5 items-start">
            <div className="grid grid-cols-2 gap-3">
              {(features || []).map((f, i_f) => (
                <Fragment key={i_f}>
                  {" "}
                  <button className="card flex flex-col gap-2.5 text-left [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit cursor-pointer" type="button" onClick={f.pick} aria-pressed={f.on} style={{ boxShadow: `${f.ring}` }}>
                    <div className="flex gap-3 items-center w-full">
                      <span className="sc-icon w-10 h-10">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={f.d} />
                        </svg>
                      </span>
                      {" "}
                      <span className="flex-1 min-w-0"><b className="block text-[15px] font-semibold text-strong">{f.name}</b><small>{f.by}</small></span>
                      {" "}
                      <span className={f.chipCls}>{f.status}</span>
                    </div>
                    <small className="text-[13px] text-fg">{f.desc}</small>
                    <div className="pl-chips gap-1.5">
                      {(f.has || []).map((h, i_h) => (
                        <span key={i_h} className={h.cls}>{h.t}</span>
                      ))}
                    </div>
                  </button>
                  {" "}
                </Fragment>
              ))}
            </div>
            <section className="card flex flex-col gap-4">
              <div className="flex gap-3 items-center">
                <span className="sc-icon">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={sel.d} />
                  </svg>
                </span>
                <div className="flex-1 min-w-0"><h2 className="text-[18px]">{sel.name}</h2><small>{sel.by}</small></div>
                <span className={sel.chipCls}>{sel.status}</span>
              </div>
              <p className="m-0 text-[14px]">{sel.desc}</p>
              <div>
                <h4>Gồm có</h4>
                <div className="pl-chips gap-1.5">
                  {(sel.has || []).map((h, i_h) => (
                    <span key={i_h} className={h.cls}>{h.t}</span>
                  ))}
                </div>
              </div>
              {sel.isBundle ? (
                <div>
                  <h4>Các gói trong bộ</h4>
                  <div className="pl-list">
                    {(sel.pkgs || []).map((k, i_k) => (
                      <div key={i_k} className="row-between py-1.75 px-0 border-b border-b-line">
                        <span>{k.name} <small>v{k.ver} · {k.dep}</small></span>
                        <span className={k.cls}>{k.st}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
              {sel.hasReq ? (
                <div>
                  <h4>Cần gói</h4>
                  <ul className="chk-list compact">
                    {(sel.reqs || []).map((n, i_n) => (
                      <li key={i_n} className={n.cls}>
                        <span className="chk-icon">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={n.d} />
                          </svg>
                        </span>
                        <div><b>{n.t}</b><small>{n.hint}</small></div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {sel.hasEnh ? (
                <div>
                  <h4>Mở rộng khi có</h4>
                  <ul className="chk-list compact">
                    {(sel.enh || []).map((n, i_n) => (
                      <li key={i_n} className={n.cls}>
                        <span className="chk-icon">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={n.d} />
                          </svg>
                        </span>
                        <div><b>{n.t}</b><small>{n.hint}</small></div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div>
                <h4>Nguồn cần có</h4>
                <ul className="chk-list compact">
                  {(sel.needs || []).map((n, i_n) => (
                    <li key={i_n} className={n.cls}>
                      <span className="chk-icon">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={n.d} />
                        </svg>
                      </span>
                      <div><b>{n.t}</b><small>{n.hint}</small></div>
                    </li>
                  ))}
                </ul>
              </div>
              {sel.showAssign ? (
                <div>
                  <h4>Giao cho</h4>
                  <div className="pl-list">
                    {(sel.assign || []).map((a, i_a) => (
                      <div key={i_a} className="row-between py-2 px-0 border-b border-b-line"><span>{a.who}</span><span className={a.cls}>{a.role}</span></div>
                    ))}
                    {sel.noAssign ? (
                      <small className="muted block py-2 px-0">Chưa giao cho đơn vị nào</small>
                    ) : null}
                  </div>
                  <a className="link inline-flex items-center mt-1" href="#/PackManage">+ Giao thêm đơn vị</a>
                </div>
              ) : null}
              <div className="callout info">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />
                </svg>
                <span>{sel.manage}</span>
              </div>
              <div className="actions-bar">
                <button className="btn" type="button">Xem thử</button>
                <button className="btn primary" type="button">{sel.action}</button>
              </div>
            </section>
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
