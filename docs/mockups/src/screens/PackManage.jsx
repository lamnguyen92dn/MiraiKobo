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
  car: "M5 16h14M6 16l1.5-6h9L18 16M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  rule: "M9 12l2 2 4-4M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  bot: "M8 9h8v8H8zM12 5v4M6 13H4M20 13h-2M10 13h.01M14 13h.01",
  check: "M5 12.5 10 17l9-10",
  alert: "M12 7.5v5.5M12 16.5v.5",
  wait: "M12 7v5l3 2",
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
  cog: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4",
  plus: "M12 5v14M5 12h14",
  layers: "M12 3 3 7.5l9 4.5 9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  menu: "M4 4h6v16H4zM13 7h7M13 12h7M13 17h5"
};
const ACTIVE = 'packs';
const it = (k, text, ic, href) => ({ text, d: I[ic], href: href || '#', cls: 'nav-item' + (k === ACTIVE ? ' active' : '') });
const NAV = [
  { label: 'Không gian', items: [it('home', 'Trang của tôi', 'home', '#/Workspace')] },
  { label: 'Ứng dụng', items: [it('leave', 'Nghỉ phép', 'cal'), it('access', 'Quyền truy cập', 'key'), it('room', 'Đặt phòng họp', 'room'), it('req', 'Hồ sơ của tôi', 'file'), it('gv', 'Giao việc', 'task', '#/GvInterface')] },
  { label: 'Dữ liệu', items: [it('src', 'Nguồn dữ liệu', 'db', '#/Main'), it('sets', 'Bộ dữ liệu', 'table', '#/Tables')] },
  { label: 'Quản trị', items: [it('store', 'Kho tính năng', 'store', '#/FeatureStore'), it('packs', 'Quản lý gói', 'layers', '#/PackManage'), it('gvpack', 'Bộ Giao việc', 'box', '#/GvPack'), it('gvadmin', 'Quản trị Giao việc', 'sliders', '#/GvAdmin'), it('build', 'Trình dựng trang', 'grid', '#/PageBuilder'), it('menu', 'Cấu hình menu', 'menu', '#/MenuConfig'), it('acl', 'Phân quyền', 'shield'), it('log', 'Nhật ký', 'book')] }
];
const CATS = [['all', 'Tất cả gói'], ['hc', 'Hành chính'], ['ns', 'Nhân sự'], ['it', 'Công nghệ thông tin'], ['tt', 'Thông tin chung'], ['gv', 'Giao việc']];
const CAT_LABEL = { hc: 'Hành chính', ns: 'Nhân sự', it: 'Công nghệ thông tin', tt: 'Thông tin chung', gv: 'Giao việc' };
const IN = (k, ic, v) => ({ k, d: I[ic], v });
const PV = (c, rows) => ({ c, rows });
const PACKS = [
  { id: 'leave', prev: '2.2.1', src: 'official', cat: 'ns', ic: 'cal', name: 'Nghỉ phép', by: 'MiraiKobo · gói lõi', ver: '2.3.0', st: 'installed', desc: 'Đăng ký nghỉ, kiểm tra theo quy định, phê duyệt nhiều cấp.',
    inside: [IN('Bảng', 'table', 'Đơn nghỉ · Loại nghỉ · Ngày lễ'), IN('Trang', 'grid', 'Đăng ký nghỉ · Đơn của tôi · Duyệt đơn'), IN('Biểu mẫu', 'form', 'Đơn nghỉ phép (đích: hồ sơ)'), IN('Luồng tự động', 'bolt', 'Nhắc người duyệt sau 24 giờ'), IN('Quy tắc', 'rule', '12 quy tắc: số ngày còn, trùng ngày lễ…'), IN('Công cụ trợ lý', 'bot', '5 công cụ: tra phép, tạo đơn nháp…')],
    pages: ['Đăng ký nghỉ', 'Đơn của tôi', 'Duyệt đơn'], pv: PV('1.2fr 1fr 1fr 1fr', [['Người nghỉ', 'Loại', 'Từ ngày', 'Trạng thái'], ['Vũ Hoàng Nam', 'Phép năm', '07/12', 'Chờ duyệt'], ['Đỗ Văn Long', 'Việc riêng', '10/12', 'Đã duyệt']]),
    roles: { co: 'use', th: 'manage' } },
  { id: 'access', prev: '1.7.2', src: 'official', cat: 'it', ic: 'key', name: 'Quyền truy cập hệ thống', by: 'MiraiKobo · gói lõi', ver: '1.8.0', st: 'installed', desc: 'Đề nghị cấp, đổi, thu hồi quyền; duyệt theo chủ hệ thống.',
    inside: [IN('Bảng', 'table', 'Danh mục hệ thống · Nhóm quyền'), IN('Trang', 'grid', 'Đề nghị cấp quyền · Quyền của tôi'), IN('Quy tắc', 'rule', '6 quy tắc'), IN('Công cụ trợ lý', 'bot', '4 công cụ')],
    pages: ['Đề nghị cấp quyền', 'Quyền của tôi'], pv: PV('1.2fr 1fr 1fr', [['Hệ thống', 'Nhóm quyền', 'Chủ hệ thống'], ['HRM', 'Nhân viên', 'Phòng Tổng hợp'], ['Kế toán', 'Xem báo cáo', 'Phòng Kế toán']]),
    roles: { co: 'use', cntt: 'manage' } },
  { id: 'room', prev: '1.1.0', src: 'official', cat: 'hc', ic: 'room', name: 'Đặt phòng họp', by: 'MiraiKobo · gói lõi', ver: '1.2.0', st: 'installed', desc: 'Xem phòng trống, đặt và hủy lịch, nhắc trước giờ họp; trợ lý đặt hộ theo yêu cầu.',
    inside: [IN('Bảng', 'table', 'Danh mục phòng họp · Lịch đặt phòng'), IN('Trang', 'grid', 'Danh mục phòng họp · Chi tiết phòng họp'), IN('Biểu mẫu', 'form', 'Đặt phòng nhanh (đích: dòng)'), IN('Luồng tự động', 'bolt', 'Nhắc trước giờ họp 15 phút'), IN('Quy tắc', 'rule', 'Không đặt trùng giờ · Tối đa 4 giờ'), IN('Công cụ trợ lý', 'bot', 'tìm phòng trống · đặt phòng (nháp)'), IN('Cần nguồn', 'db', 'Lịch công tác (API), tùy chọn')],
    pages: ['Danh mục phòng họp', 'Chi tiết phòng họp', 'Lịch của tôi'], pv: PV('1.1fr .7fr 1.4fr 1fr', [['Phòng', 'Chỗ', 'Thiết bị', 'Lúc này'], ['Phòng họp 2B', '8', 'Màn hình', 'Trống đến 14:00'], ['Phòng họp 3A', '12', 'Họp trực tuyến, màn hình', 'Trống đến 11:30'], ['Hội trường', '80', 'Âm thanh, máy chiếu', 'Đang dùng']]),
    roles: { co: 'use', th: 'manage' } },
  { id: 'cal', src: 'official', cat: 'tt', ic: 'cal', name: 'Lịch công tác', by: 'MiraiKobo · gói mẫu', ver: '1.2.0', st: 'update', next: '1.3.0', upNote: 'Có 2 thay đổi: thêm tiện ích lịch tháng, sửa lỗi múi giờ.', chg: 'Thêm tiện ích lịch tháng, sửa lỗi múi giờ', desc: 'Lịch họp của đơn vị, hiện ở Trang của tôi và cho trợ lý tra cứu.',
    inside: [IN('Trang', 'grid', 'Lịch tuần'), IN('Tiện ích', 'grid', 'Lịch họp tuần này (cho Trang của tôi)'), IN('Công cụ trợ lý', 'bot', 'đọc lịch công tác'), IN('Cần nguồn', 'db', 'Lịch công tác (API · lich_cong_tac)')],
    pages: ['Lịch tuần'], pv: PV('1fr 1.6fr 1fr', [['Thời gian', 'Nội dung', 'Phòng'], ['T2 07/12 08:00', 'Giao ban tuần phòng PTPM', 'Phòng họp 3A'], ['T4 09/12 13:30', 'Họp triển khai phần mềm HRM', 'Phòng họp 3A']]),
    roles: { co: 'use', vp: 'manage' } },
  { id: 'sd', prev: '2.9.0', src: 'official', cat: 'it', ic: 'plug', name: 'Yêu cầu hỗ trợ CNTT', by: 'Plugin ServiceDesk', ver: '3.0.1', st: 'installed', desc: 'Gửi và theo dõi yêu cầu hỗ trợ; trợ lý tạo phiếu từ câu mô tả.',
    inside: [IN('Bộ dữ liệu', 'db', 'Phiếu hỗ trợ (dữ liệu plugin)'), IN('Trang', 'grid', 'Yêu cầu của tôi'), IN('Công cụ trợ lý', 'bot', '2 công cụ')],
    pages: ['Yêu cầu của tôi'], pv: PV('1fr 1.6fr 1fr', [['Mã', 'Nội dung', 'Trạng thái'], ['SD-20419', 'Cấp lại mật khẩu VPN', 'Đang xử lý'], ['SD-20377', 'Thay chuột không dây', 'Đã xong']]),
    roles: { co: 'use', cntt: 'manage' } },
  { id: 'doc', src: 'official', cat: 'hc', ic: 'file', name: 'Văn bản đến và đi', by: 'MiraiKobo · gói mẫu', ver: '1.0.4', st: 'new', desc: 'Vào sổ, chuyển xử lý, nhắc hạn văn bản.',
    inside: [IN('Bảng', 'table', 'Sổ văn bản đến · Sổ văn bản đi'), IN('Trang', 'grid', '3 trang'), IN('Luồng tự động', 'bolt', 'Nhắc hạn xử lý'), IN('Công cụ trợ lý', 'bot', '4 công cụ')],
    pages: ['Sổ đến', 'Sổ đi', 'Việc của tôi'], pv: PV('.8fr 1.6fr 1fr', [['Số', 'Trích yếu', 'Hạn'], ['125/CV', 'Kế hoạch đào tạo quý I', '15/12'], ['126/TB', 'Lịch nghỉ Tết', '20/12']]),
    roles: { vp: 'manage' } },
  { id: 'survey', src: 'official', cat: 'tt', ic: 'list', name: 'Khảo sát nội bộ', by: 'MiraiKobo · gói mẫu', ver: '1.1.0', st: 'new', desc: 'Tạo phiếu khảo sát, gửi theo đơn vị, xem kết quả.',
    inside: [IN('Bảng', 'table', 'Khảo sát · Câu trả lời'), IN('Biểu mẫu', 'form', 'Mẫu phiếu khảo sát'), IN('Trang', 'grid', 'Kết quả')],
    pages: ['Khảo sát đang mở', 'Kết quả'], pv: PV('1.6fr 1fr 1fr', [['Khảo sát', 'Đơn vị', 'Đã trả lời'], ['Mức hài lòng về căng tin', 'Công ty Demo', '64%']]),
    roles: { th: 'manage' } },
  { id: 'att', prev: '1.0.1', src: 'shared', cat: 'ns', ic: 'grid', name: 'Theo dõi chấm công', by: 'Phòng Tổng hợp', ver: '1.0.2', st: 'installed', desc: 'Trang dựng trên bộ dữ liệu Chấm công: trưởng phòng thấy cả phòng, nhân viên thấy dòng của mình.',
    inside: [IN('Trang', 'grid', 'Chấm công của tôi · Chấm công của phòng'), IN('Tiện ích', 'grid', 'Giờ làm 7 ngày (cho Trang của tôi)'), IN('Cần nguồn', 'db', 'Chấm công (đồng bộ từ CSDL nhân sự)')],
    pages: ['Chấm công của tôi', 'Của phòng'], pv: PV('1fr 1fr 1fr', [['Ngày', 'Giờ vào', 'Giờ ra'], ['03/12', '07:58', '17:12'], ['02/12', '08:05', '17:30']]),
    roles: { co: 'use', th: 'manage' } },
  { id: 'car', src: 'shared', cat: 'hc', ic: 'car', name: 'Đăng ký xe công tác', by: 'Văn phòng Công ty', ver: '1.1.0', st: 'new', desc: 'Đăng ký xe, xếp lái xe, theo dõi lịch xe theo tuần.',
    inside: [IN('Bảng', 'table', 'Xe · Lái xe · Lượt đặt xe'), IN('Biểu mẫu', 'form', 'Đăng ký xe (đích: hồ sơ, Văn phòng Công ty duyệt)'), IN('Trang', 'grid', 'Lịch xe tuần')],
    pages: ['Lịch xe tuần', 'Đăng ký xe'], pv: PV('1fr 1.4fr 1fr', [['Ngày', 'Lộ trình', 'Xe'], ['08/12', 'Trụ sở → Khu công nghệ cao', '43A-123.45']]),
    roles: { vp: 'manage' } },
  { id: 'asset', src: 'shared', cat: 'hc', ic: 'table', name: 'Sổ tài sản', by: 'Phòng Kế toán', ver: '0.9.0', st: 'new', desc: 'Theo dõi tài sản, người giữ, lịch bảo dưỡng.',
    inside: [IN('Bảng', 'table', 'Tài sản · Bàn giao · Bảo dưỡng'), IN('Luồng tự động', 'bolt', 'Nhắc bảo dưỡng định kỳ')],
    pages: ['Danh sách tài sản'], pv: PV('1fr 1.4fr 1fr', [['Mã', 'Tài sản', 'Người giữ'], ['TS-0112', 'Máy chiếu Epson', 'Phòng Tổng hợp']]),
    roles: {} }
];
const GVB = 'MiraiKobo · Bộ Giao việc';
const GV_PACKS = [
  { id: 'giao_viec', src: 'official', cat: 'gv', ic: 'task', name: 'Giao việc', by: GVB, ver: '1.0.2', prev: '1.0.0', next: '1.1.0', st: 'update', settings: true,
    upNote: 'Có 2 thay đổi: chặn đổi phòng khi người dùng còn việc chưa bàn giao, thêm chỗ nối cho gói Hồi tố.', chg: 'Chặn đổi phòng khi còn việc chưa bàn giao; thêm chỗ nối cho gói Hồi tố',
    desc: 'Giao việc, đề xuất, điều chỉnh, xin gia hạn, báo hoàn thành và hồ sơ chờ duyệt của phòng.',
    inside: [IN('Bảng', 'table', 'Công việc · Loại việc · Phiên bản công việc'), IN('Công thức', 'rule', 'Tình trạng thời hạn'), IN('Biểu mẫu', 'form', 'Giao việc · Đề xuất · Điều chỉnh · Xin gia hạn · Báo hoàn thành'), IN('Loại hồ sơ', 'file', 'Đề xuất công việc · Điều chỉnh · Gia hạn · Hoàn thành công việc · Bàn giao khi chuyển phòng'), IN('Luồng tự động', 'bolt', 'Báo người được giao · Áp kết quả…'), IN('Trang', 'grid', 'Tổng quan · Công việc · Chi tiết công việc · Hồ sơ chờ duyệt'), IN('Cài đặt theo đơn vị', 'cog', 'Ngưỡng cảnh báo')],
    pages: ['Tổng quan', 'Công việc', 'Hồ sơ chờ duyệt'], pv: PV('.7fr 1.8fr 1fr .6fr', [['Mã', 'Công việc', 'Chủ trì', 'Hạn'], ['GV-0141', 'Lập báo cáo tổng kết năm 2026', 'Phạm Thu Hà', '15/12'], ['GV-0138', 'Rà soát quy chế chi tiêu nội bộ', 'Đỗ Văn Long', '30/11'], ['GV-0136', 'Báo cáo an toàn vệ sinh lao động quý 4', 'Phạm Thu Hà', '03/12']]),
    roles: { co: 'use', th: 'manage', kd: 'hide', cnmt: 'hide' } },
  { id: 'nhac_han', src: 'official', cat: 'gv', ic: 'bell', name: 'Nhắc hạn', by: GVB, ver: '1.0.1', prev: '1.0.0', st: 'installed', settings: true, req: [['giao_viec', '1.0']],
    ext: [{ to: 'du_an', opt: true, k: 'Dự án, khi có', v: 'Nhắc cả hạn việc chi tiết của dự án' }],
    desc: 'Nhắc việc sắp hết thời lượng và quá hạn theo giờ nhắc của từng đơn vị.',
    inside: [IN('Dịch vụ', 'db', 'Việc cần nhắc'), IN('Luồng tự động', 'bolt', 'Nhắc hạn, chạy mỗi giờ, không nhắc trùng trong ngày'), IN('Cài đặt theo đơn vị', 'cog', 'Giờ nhắc · Kênh')],
    pages: ['Việc cần nhắc'], pv: PV('.8fr 1.6fr 1fr 1fr', [['Mã', 'Công việc', 'Người nhận', 'Tình trạng'], ['GV-0138', 'Rà soát quy chế chi tiêu nội bộ', 'Đỗ Văn Long', 'Quá hạn'], ['GV-0136', 'Báo cáo an toàn vệ sinh lao động quý 4', 'Phạm Thu Hà', 'Quá hạn'], ['GV-0141', 'Lập báo cáo tổng kết năm 2026', 'Phạm Thu Hà', 'Sắp hết thời lượng']]),
    roles: { co: 'use', th: 'manage' } },
  { id: 'bao_cao_tuan', src: 'official', cat: 'gv', ic: 'report', name: 'Báo cáo tuần', by: GVB, ver: '1.0.0', st: 'installed', settings: true, req: [['giao_viec', '1.0']],
    ext: [{ to: 'giao_viec', k: 'Giao việc › Chi tiết công việc', v: 'Thêm thẻ Báo cáo tuần' }, { to: 'giao_viec', k: 'Giao việc › bảng Công việc', v: 'Thêm trường Số lần báo cáo' }, { to: 'du_an', opt: true, k: 'Dự án, khi có', v: 'Báo cáo tuần theo dự án' }],
    desc: 'Chuyên viên báo cáo theo việc, lãnh đạo rà soát, danh sách chưa báo cáo.',
    inside: [IN('Bảng', 'table', 'Báo cáo tuần'), IN('Biểu mẫu', 'form', 'Báo cáo tuần'), IN('Trang', 'grid', 'Báo cáo tuần · Chưa báo cáo'), IN('Luồng tự động', 'bolt', 'Nhắc báo cáo tuần'), IN('Cài đặt theo đơn vị', 'cog', 'Hạn nộp báo cáo tuần')],
    pages: ['Báo cáo tuần', 'Chưa báo cáo'], pv: PV('1.2fr .8fr .8fr 1fr', [['Người báo cáo', 'Tuần', 'Số việc', 'Trạng thái'], ['Phạm Thu Hà', 'Tuần 49', '4', 'Đã nộp'], ['Đỗ Văn Long', 'Tuần 49', '3', 'Chưa nộp']]),
    roles: { co: 'use', th: 'manage' } },
  { id: 'du_an', src: 'official', cat: 'gv', ic: 'folder', name: 'Dự án', by: GVB, ver: '1.0.0', st: 'installed', req: [['giao_viec', '1.0']],
    ext: [{ to: 'giao_viec', k: 'Giao việc › bảng Công việc', v: 'Thêm trường Dự án, liên kết tới bảng Dự án' }],
    desc: 'Đề nghị, phê duyệt và theo dõi dự án cùng việc chi tiết.',
    inside: [IN('Bảng', 'table', 'Dự án · Việc chi tiết · Tiến độ dự án theo tuần'), IN('Biểu mẫu nhiều bước', 'form', 'Đề nghị dự án · Giao dự án · Báo cáo tiến độ'), IN('Loại hồ sơ', 'file', 'Đề nghị dự án · Hoàn thành việc chi tiết · Gia hạn dự án · Nghiệm thu dự án'), IN('Luồng tự động', 'bolt', 'Chụp tiến độ hằng tuần'), IN('Trang', 'grid', 'Dự án · Chi tiết dự án · Tiến độ dự án')],
    pages: ['Dự án', 'Chi tiết dự án', 'Tiến độ dự án'], pv: PV('.6fr 1.8fr 1fr .8fr', [['Mã', 'Dự án', 'Chủ trì', 'Tiến độ'], ['DA-07', 'Số hóa hồ sơ lưu trữ 2026', 'Phạm Thu Hà', '12/18 việc'], ['DA-09', 'Chuyển đổi số văn phòng', 'Lê Minh Tâm', '5/9 việc']]),
    roles: { co: 'use', th: 'manage', ptpm: 'manage', kd: 'use' } },
  { id: 'diem_k', src: 'official', cat: 'gv', ic: 'award', name: 'Điểm K tháng', by: GVB, ver: '1.0.0', st: 'installed', req: [['giao_viec', '1.0']],
    desc: 'Mở kỳ, lập hồ sơ K theo tiêu chí, duyệt và đóng kỳ.',
    inside: [IN('Bảng', 'table', 'Kỳ K · Tiêu chí K · Hồ sơ K'), IN('Loại hồ sơ', 'file', 'Duyệt K'), IN('Luồng tự động', 'bolt', 'Nhắc hạn đề xuất K'), IN('Trang', 'grid', 'Điểm K')],
    pages: ['Điểm K'], pv: PV('.6fr 1.8fr .8fr .8fr', [['Mã', 'Tiêu chí', 'Loại', 'Tối đa'], ['K07', 'Hoàn thành trước hạn', 'Thưởng', '3,0'], ['K12', 'Sáng kiến được áp dụng', 'Thưởng', '5,0'], ['K21', 'Trễ hạn không báo cáo', 'Phạt', '2,0']]),
    roles: { co: 'use', th: 'manage' } },
  { id: 'knl', src: 'official', cat: 'gv', ic: 'star', name: 'Khung năng lực và đánh giá KNL', short: 'Khung năng lực', by: GVB, ver: '1.0.0', st: 'installed',
    ext: [{ to: 'giao_viec', opt: true, k: 'Giao việc › biểu mẫu Giao việc', v: 'Thêm bảng con Phân bổ KNL và ma trận' }, { to: 'du_an', opt: true, k: 'Dự án › biểu mẫu Đề nghị dự án', v: 'Thêm bảng con Phân bổ KNL và ma trận' }],
    desc: 'Danh mục KNL, kỳ đánh giá và phiếu đánh giá có xét duyệt.',
    inside: [IN('Bảng', 'table', 'Danh mục KNL · KNL cá nhân · Kỳ KNL · Phiếu KNL'), IN('Loại hồ sơ', 'file', 'Xét duyệt phiếu')],
    pages: ['Phiếu KNL'], pv: PV('.7fr 1.8fr', [['Mã', 'Năng lực'], ['KNL01', 'Tổng hợp – báo cáo'], ['KNL02', 'Hành chính – văn thư'], ['KNL03', 'An toàn lao động']]),
    roles: { th: 'manage', ptpm: 'use' } },
  { id: 'hoi_to', src: 'official', cat: 'gv', ic: 'back', name: 'Hồi tố', by: GVB, ver: '1.0.0', next: '1.1.0', st: 'update', req: [['giao_viec', '1.0']], nextReq: [['giao_viec', '1.1.0']],
    upNote: 'Có 1 thay đổi: khai hồi tố nhiều việc trong một hồ sơ.', chg: 'Khai hồi tố nhiều việc trong một hồ sơ; cần Giao việc 1.1.0',
    desc: 'Khai việc đã làm trong quá khứ; lãnh đạo duyệt rồi mới thành việc hoàn thành.',
    inside: [IN('Biểu mẫu', 'form', 'Khai việc hồi tố'), IN('Loại hồ sơ', 'file', 'Hồi tố'), IN('Luồng tự động', 'bolt', 'Áp kết quả hồi tố')],
    pages: ['Khai việc hồi tố'], pv: PV('1.8fr 1fr 1fr', [['Công việc', 'Ngày hoàn thành', 'Trạng thái'], ['Soạn quy trình tiếp khách', '12/11/2026', 'Chờ duyệt']]),
    roles: { th: 'use' } },
  { id: 'tai_lieu', src: 'official', cat: 'gv', ic: 'file', name: 'Kho tài liệu', by: GVB, ver: '1.1.0', prev: '1.0.0', st: 'installed',
    ext: [{ to: 'giao_viec', opt: true, k: 'Giao việc › Chi tiết công việc', v: 'Thêm thẻ Tài liệu' }, { to: 'du_an', opt: true, k: 'Dự án › Chi tiết dự án', v: 'Thêm thẻ Tài liệu' }],
    desc: 'Thư mục, tài liệu và kỳ rà soát tài liệu theo đơn vị.',
    inside: [IN('Bảng', 'table', 'Thư mục · Tài liệu · Khung thư mục'), IN('Kiểu xem', 'grid', 'Cây thư mục'), IN('Luồng tự động', 'bolt', 'Nhắc kỳ rà soát')],
    pages: ['Kho tài liệu'], pv: PV('1.8fr 1fr .8fr', [['Tài liệu', 'Thư mục', 'Rà soát'], ['Quy chế chi tiêu nội bộ 2026.pdf', 'Quy chế', '06/2027'], ['DA-07 Hồ sơ ban đầu.pdf', 'Dự án › DA-07', '12/2026']]),
    roles: { co: 'use', vp: 'manage' } },
  { id: 'bao_cao_tong_hop', src: 'official', cat: 'gv', ic: 'chart', name: 'Báo cáo tổng hợp', by: GVB, ver: '1.0.0', st: 'installed', req: [['giao_viec', '1.0']],
    ext: [{ to: 'du_an', opt: true, k: 'Dự án, khi có', v: 'Báo cáo tiến độ dự án' }, { to: 'diem_k', opt: true, k: 'Điểm K tháng, khi có', v: 'Báo cáo Điểm K theo đơn vị' }, { to: 'knl', opt: true, k: 'Khung năng lực, khi có', v: 'Báo cáo phân bổ KNL' }, { to: 'bao_cao_tuan', opt: true, k: 'Báo cáo tuần, khi có', v: 'Tỷ lệ nộp báo cáo tuần' }],
    desc: 'Danh mục báo cáo, kết quả công việc và trang tổng hợp đơn vị cho Giám đốc.',
    inside: [IN('Danh mục báo cáo', 'list', 'Báo cáo cần gói khác chỉ hiện khi gói đó đã cài'), IN('Báo cáo', 'chart', 'Kết quả công việc'), IN('Trang', 'grid', 'Tổng hợp đơn vị')],
    pages: ['Tổng hợp đơn vị'], pv: PV('1.4fr .8fr .8fr .8fr', [['Đơn vị', 'Đang làm', 'Quá hạn', 'Hoàn thành'], ['Phòng Tổng hợp', '31', '3', '11'], ['Phòng PTPM', '24', '1', '9']]),
    roles: { co: 'use', bgd: 'manage' } },
  { id: 'muc_do_dung_ai', src: 'official', cat: 'gv', ic: 'spark', name: 'Mức độ dùng AI', by: GVB, ver: '1.0.0', st: 'installed',
    ext: [{ to: 'giao_viec', opt: true, k: 'Giao việc › Chi tiết công việc', v: 'Thêm thẻ Phiên AI và màn Phiên chưa gắn' }],
    desc: 'Đồng bộ phiên dùng AI từ nguồn chỉ đọc, gắn phiên với công việc.',
    inside: [IN('Cần nguồn', 'db', 'API phiên dùng AI, chỉ đọc'), IN('Bảng', 'table', 'Phiên AI (đồng bộ) · Gắn phiên AI'), IN('Trang', 'grid', 'Tổng quan dùng AI')],
    pages: ['Tổng quan dùng AI'], pv: PV('1.4fr 1fr 1fr', [['Người', 'Phiên tuần này', 'Đã gắn việc'], ['Phạm Thu Hà', '14', '12'], ['Lê Minh Tâm', '9', '6']]),
    roles: { th: 'use', ptpm: 'use' } }
];
const GV_SET = { id: 'gvset', bundle: true, src: 'official', cat: 'gv', ic: 'box', name: 'Bộ Giao việc', by: 'MiraiKobo · bộ gói', ver: '1.0', st: 'bundle',
  desc: 'Cài một lần 10 gói của Giao việc. Mỗi gói vẫn giao cho đơn vị và cập nhật riêng.',
  inside: [IN('Gói', 'box', '10 gói: Giao việc và 9 gói đi kèm'), IN('Dùng chung từ lõi', 'db', 'Người dùng, cây đơn vị, vai trò')],
  pages: [], pv: PV('1fr', [['']]), roles: {} };
const SETS = {
  giao_viec: { head: ['Ngưỡng cảnh báo'], hint: 'Còn bấy nhiêu phần trăm thời gian thì việc chuyển sang Sắp hết thời lượng.', cols: 'minmax(0,1fr) 250px', keys: ['warn'], val: { warn: { co: '25%', kt: '20%' } } },
  nhac_han: { head: ['Giờ nhắc', 'Kênh'], hint: 'Mỗi ngày nhắc một lần vào giờ này, chỉ việc sắp hết thời lượng và quá hạn. Zalo gửi qua cổng đã khai zalo_gateway.', cols: 'minmax(0,1fr) 170px 230px', keys: ['hour', 'ch'], val: { hour: { co: '07:00', kt: '07:30' }, ch: { co: 'Trong ứng dụng, Zalo' } } },
  bao_cao_tuan: { head: ['Hạn nộp báo cáo tuần'], hint: 'Người được giao việc nộp báo cáo tuần trước giờ này; quá hạn thì vào danh sách Chưa báo cáo.', cols: 'minmax(0,1fr) 250px', keys: ['due'], val: { due: { co: '17:00 thứ Sáu' } } }
};
const VER = (p) => p.st === 'update'
  ? [{ v: p.next, at: '01/12/2026', note: p.chg, tag: 'Mới', chip: 'chip chip-warn' }, { v: p.ver, at: '15/10/2026', note: 'Bản đang cài', tag: 'Đang cài', chip: 'chip chip-ok' }]
  : p.st === 'installed'
    ? [{ v: p.ver, at: '20/11/2026', note: 'Bản đang cài', tag: 'Đang cài', chip: 'chip chip-ok' }].concat(p.prev ? [{ v: p.prev, at: '02/09/2026', note: 'Bản trước, khôi phục được từ ảnh chụp', tag: 'Cũ', chip: 'chip chip-plain' }] : [])
    : [{ v: p.ver, at: '20/11/2026', note: 'Bản mới nhất', tag: 'Mới nhất', chip: 'chip chip-plain' }];
const UNITS = [
  { id: 'co', name: 'Công ty Demo', parent: null, depth: 0, n: '1.240', ab: 'CT', sub: 'Toàn hệ thống' },
  { id: 'bgd', name: 'Ban Giám đốc', parent: 'co', depth: 1, n: 5, ab: 'GĐ', sub: 'Thuộc Công ty Demo' },
  { id: 'vp', name: 'Văn phòng Công ty', parent: 'co', depth: 1, n: 18, ab: 'VP', sub: 'Thuộc Công ty Demo' },
  { id: 'th', name: 'Phòng Tổng hợp', parent: 'co', depth: 1, n: 12, ab: 'TH', sub: 'Thuộc Công ty Demo' },
  { id: 'lt', name: 'Tổ Lễ tân', parent: 'th', depth: 2, n: 3, ab: 'LT', sub: 'Thuộc Phòng Tổng hợp' },
  { id: 'kt', name: 'Phòng Kỹ thuật', parent: 'co', depth: 1, n: 64, ab: 'KT', sub: 'Thuộc Công ty Demo' },
  { id: 'cntt', name: 'Phòng CNTT', parent: 'co', depth: 1, n: 22, ab: 'IT', sub: 'Thuộc Công ty Demo' },
  { id: 'ptpm', name: 'Phòng PTPM', parent: 'co', depth: 1, n: 46, ab: 'PM', sub: 'Thuộc Công ty Demo' },
  { id: 'kd', name: 'Phòng Kinh doanh', parent: 'co', depth: 1, n: 35, ab: 'KD', sub: 'Thuộc Công ty Demo' },
  { id: 'cnmt', name: 'Chi nhánh Miền Trung', parent: 'co', depth: 1, n: 120, ab: 'MT', sub: 'Thuộc Công ty Demo' }
];
const RM = {
  manage: { label: 'Quản lý', chip: 'chip chip-info', desc: 'Sửa danh mục, trang, biểu mẫu, luồng của gói cho đơn vị mình và đơn vị con' },
  use: { label: 'Sử dụng', chip: 'chip chip-ok', desc: 'Dùng màn hình, biểu mẫu và trợ lý của gói; dữ liệu theo quyền từng người' },
  hide: { label: 'Ẩn', chip: 'chip chip-err', desc: 'Không thấy gói, kể cả khi đơn vị cha được giao' },
  none: { label: 'Chưa giao', chip: 'chip chip-plain', desc: 'Gói không hiện với đơn vị này' }
};
const CK = (t, k, hint) => ({ t, hint, cls: { ok: 'chk chk-ok', bad: 'chk chk-bad', wait: 'chk chk-wait' }[k], d: k === 'ok' ? I.check : k === 'bad' ? I.alert : I.wait });
const REVIEWS = [
  { id: 'meal', name: 'Đăng ký suất ăn', kind: 'Gói mới', unit: 'Phòng Tổng hợp', ver: '1.0.0', st: 'Chờ duyệt', chip: 'chip chip-warn', at: '03/12', desc: 'Đăng ký suất ăn trưa theo ngày, tổng hợp gửi bếp lúc 09:30.',
    checks: [CK('Chỉ gọi máy chủ đã khai', 'ok', 'Không có bước gọi HTTP'), CK('Không gửi hồ sơ, không phê duyệt hộ', 'ok', 'Đạt'), CK('Chỉ ghi vào bảng nội bộ của gói', 'ok', '2 bảng: Suất ăn, Thực đơn'), CK('Công cụ trợ lý chỉ đọc hoặc tạo nháp', 'ok', '1 công cụ đọc'), CK('Dữ liệu mẫu không có thông tin cá nhân', 'wait', 'Cần người duyệt xem lại 12 dòng mẫu')] },
  { id: 'train', name: 'Theo dõi đào tạo', kind: 'Gói mới', unit: 'Phòng PTPM', ver: '0.3.0', st: 'Chờ duyệt', chip: 'chip chip-warn', at: '02/12', desc: 'Kế hoạch đào tạo, đăng ký khóa học, ghi nhận chứng chỉ.', blocked: true,
    checks: [CK('Chỉ gọi máy chủ đã khai', 'bad', 'Luồng “Đồng bộ chứng chỉ” gọi một địa chỉ không có trong danh sách máy chủ đã khai'), CK('Không gửi hồ sơ, không phê duyệt hộ', 'ok', 'Đạt'), CK('Chỉ ghi vào bảng nội bộ của gói', 'ok', 'Đạt'), CK('Công cụ trợ lý chỉ đọc hoặc tạo nháp', 'ok', 'Đạt'), CK('Dữ liệu mẫu không có thông tin cá nhân', 'ok', 'Không kèm dữ liệu mẫu')] },
  { id: 'asset2', name: 'Sổ tài sản', kind: 'Bản cập nhật 0.9.0 → 1.0.0', unit: 'Phòng Kế toán', ver: '1.0.0', st: 'Chờ duyệt', chip: 'chip chip-warn', at: '01/12', desc: 'Thêm trang bàn giao tài sản và luồng nhắc bảo dưỡng.',
    checks: [CK('Chỉ gọi máy chủ đã khai', 'ok', 'Không có bước gọi HTTP'), CK('Không gửi hồ sơ, không phê duyệt hộ', 'ok', 'Đạt'), CK('Chỉ ghi vào bảng nội bộ của gói', 'ok', 'Đạt'), CK('Công cụ trợ lý chỉ đọc hoặc tạo nháp', 'ok', 'Không có công cụ'), CK('Tương thích bản trước', 'ok', 'Nâng từ 0.9.0 giữ nguyên dữ liệu')] },
  { id: 'vote', name: 'Bình chọn nhân viên tháng', kind: 'Gói mới', unit: 'Phòng PTPM', ver: '1.0.0', st: 'Bị trả lại', chip: 'chip chip-err', at: '24/11', desc: 'Bình chọn ẩn danh mỗi tháng.', reason: 'Lý do trả lại: phiếu bình chọn lưu tên người bầu, trái với mô tả “ẩn danh”. Sửa rồi gửi lại.',
    checks: [CK('Chỉ gọi máy chủ đã khai', 'ok', 'Đạt'), CK('Không gửi hồ sơ, không phê duyệt hộ', 'ok', 'Đạt'), CK('Chỉ ghi vào bảng nội bộ của gói', 'ok', 'Đạt'), CK('Dữ liệu mẫu không có thông tin cá nhân', 'bad', 'Bảng Phiếu bầu có cột Người bầu')] }
];
const ALL = PACKS.concat([GV_SET], GV_PACKS);
const verGe = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return true; };
// Lớp Tailwind dùng chung của màn.
const ROLE_BTN_BASE = 'w-full flex items-center justify-between gap-2 h-8.5 py-0 px-2.5 border rounded-[10px] [font-family:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-[13px] cursor-pointer';
const ROLE_BTN = { '': ROLE_BTN_BASE + ' border-line-strong bg-white text-strong', inh: ROLE_BTN_BASE + ' border-line-strong border-dashed bg-white text-muted', err: ROLE_BTN_BASE + ' border-[#fb2c36] bg-error-bg text-strong' };
const ROLE_SRC = { '': 'text-[11.5px] mt-0.75 text-muted', err: 'text-[11.5px] mt-0.75 text-error', warn: 'text-[11.5px] mt-0.75 text-[#b45309]' };
const UG_ROW = 'grid grid-cols-[minmax(0,1fr)_90px_230px] gap-3 items-center py-2.25 px-3.5 border-t border-t-line first:border-t-0';
const UG_HEAD = UG_ROW + ' text-[12px] text-muted font-semibold bg-[#fbfbfc] rounded-[12px_12px_0_0]';
const RV_GRID = 'grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_120px_90px] gap-3 items-center py-2.5 px-3.5 w-full [font-family:inherit] text-left';
const RV_HEAD = RV_GRID + ' border-0 bg-[#fbfbfc] text-[12px] text-muted font-semibold cursor-default rounded-[12px_12px_0_0]';
const rvRow = (on) => RV_GRID + ' border-t border-t-line border-l-0 border-r-0 border-b-0 text-[13.5px] text-inherit cursor-pointer ' + (on ? 'bg-[#f2f5fc]' : 'bg-white hover:bg-[#fbfbfc]');
const TREE = 'list-none m-0 p-0 text-[13px] leading-[1.5]';
const TREE_K = 'font-semibold text-strong flex gap-1.5 items-center';
const TREE_V = 'pl-5.5 text-[#4b5563]';
const PM_PICK_ROW = 'grid grid-cols-[56px_minmax(0,1fr)] gap-2.5 items-center';
const PM_DL = 'list-none mt-0.5 mb-0 mx-0 p-0 border border-line rounded-[10px]';
const isOn = (p) => p.st === 'installed' || p.st === 'update';
const nm = (p) => p.short || p.name;

function usePackManage() {
  const [state, setState] = useMergeState(() => ({}));
  const s = state || {};
  const tab = s.tab || 'official';
  const view = s.view || 'detail';
  const cur = s.cur || 'du_an';
  const cat = s.cat || 'all';
  const openRole = s.openRole || null;
  const over = s.over || {};
  const inst = s.inst || {};
  const dlgS = s.dlg || null;
  const P = (id) => { const p = ALL.find((x) => x.id === id); return { ...p, ...(inst[id] || {}) }; };
  const GVL = () => GV_PACKS.map((p) => P(p.id));
  const missing = (p) => (p.req || []).map(([tid, min]) => { const t = P(tid); const ok = isOn(t) && verGe(t.ver, min); if (ok) return null; const to = t.next && verGe(t.next, min) ? t.next : t.ver; return { id: tid, name: nm(t), min, to, from: isOn(t) ? t.ver : null }; }).filter(Boolean);
  const nextMissing = (p) => (p.st === 'update' ? (p.nextReq || []) : []).map(([tid, min]) => { const t = P(tid); if (isOn(t) && verGe(t.ver, min)) return null; return { id: tid, name: nm(t), min, from: t.ver, to: t.next && verGe(t.next, min) ? t.next : min }; }).filter(Boolean);
  const dependents = (id) => GVL().filter((x) => isOn(x) && (x.req || []).some((r) => r[0] === id));
  const enhancers = (id) => GVL().filter((x) => (x.ext || []).some((e) => e.to === id));
  const setInst = (patch) => setState({ inst: { ...inst, ...patch }, dlg: null });
  const updatePatch = (p, miss) => { const patch = { [p.id]: { st: 'installed', ver: p.next, prev: p.ver, next: null, req: p.nextReq || p.req, nextReq: null } }; miss.forEach((m) => { patch[m.id] = { st: 'installed', ver: m.to, prev: m.from, next: null }; }); return patch; };
  const installPatch = (ids, miss) => { const patch = {}; miss.forEach((m) => { const t = P(m.id); patch[m.id] = { st: 'installed', ver: m.to, prev: t.ver }; }); ids.forEach((id) => { patch[id] = { st: 'installed' }; }); return patch; };
  const ST2 = {
    installed: { chip: 'chip chip-ok', status: (p) => 'Đã cài · v' + p.ver, action: () => 'Lưu quyền đã giao', note: () => 'Gói đang chạy. Khi gỡ, hệ thống chụp ảnh gói và dữ liệu (giữ 30 ngày); đối tượng bị gỡ vào thùng rác 72 giờ.' },
    update: { chip: 'chip chip-warn', status: (p) => 'Có bản ' + p.next, action: (p) => 'Cập nhật lên ' + p.next, note: (p) => { const nm2 = nextMissing(p); return nm2.length ? 'Bản ' + p.next + ' cần ' + nm2.map((m) => m.name + ' ' + m.min).join(', ') + ' trở lên: cập nhật kèm ' + nm2.map((m) => m.name + ' ' + m.from + ' → ' + m.to).join(', ') + '.' : p.upNote; } },
    new: { chip: 'chip chip-plain', status: () => 'Chưa cài', action: () => 'Cài gói', note: (p) => missing(p).length ? 'Cần ' + missing(p).map((m) => m.name + ' ' + m.min).join(', ') + ' trở lên. Hệ thống đề nghị cài cùng lúc.' : 'Cài xong chưa ai thấy gói cho tới khi bạn giao cho đơn vị.' }
  };
  const rolesOf = (pid) => ({ ...P(pid).roles, ...(over[pid] || {}) });
  const effOf = (pid, u) => { const r = rolesOf(pid); if (r[u.id] && r[u.id] !== 'inherit') return { r: r[u.id], from: null }; if (!u.parent) return { r: 'none', from: null }; const pu = UNITS.find((x) => x.id === u.parent); const e = effOf(pid, pu); return { r: e.r, from: e.from || pu.name }; };
  const explicit = (pid, u) => { const r = rolesOf(pid)[u.id]; return !!r && r !== 'inherit'; };
  const blockedBy = (pid, u) => { const p = P(pid); const t = (p.req || []).map((r) => P(r[0])).find((x) => ['hide', 'none'].indexOf(effOf(x.id, u).r) >= 0); if (!t) return null; const hid = effOf(t.id, u).r === 'hide'; return { name: nm(t), why: nm(t) + (hid ? ' đang Ẩn ở đơn vị này' : ' chưa giao cho đơn vị này'), at: nm(t) + (hid ? ' đang Ẩn ở ' : ' chưa giao cho ') + u.name }; };
  const pack = P(cur);
  const gvSet = () => { const l = GVL(); return { n: l.filter(isOn).length, todo: l.filter((x) => !isOn(x)) }; };
  const deco = (p0) => {
    const p = P(p0.id);
    if (p.bundle) {
      const g = gvSet();
      const miss = [];
      g.todo.forEach((x) => missing(x).forEach((m) => { if (!miss.some((y) => y.id === m.id)) miss.push(m); }));
      return { ...p, d: I[p.ic], chip: 'chip chip-info', status: g.n + '/10 gói đã cài', action: g.todo.length ? 'Cài gói còn thiếu (' + g.todo.length + ')' : 'Giao cả bộ', installNote: 'Mỗi gói trong bộ giao cho đơn vị và cập nhật riêng.', catLabel: CAT_LABEL[p.cat], versions: [{ v: p.ver, at: '20/11/2026', note: 'Bản đang cài · 10 gói', tag: 'Đang cài', chip: 'chip chip-ok' }],
        tags: [{ t: g.n + '/10 gói đã cài', cls: 'chip chip-info' }], reqs: [], hasReq: false, exts: [], hasExt: false, rels: [], hasRel: false, canRemove: false,
        go: () => { if (g.todo.length) setState({ dlg: { k: 'install', ids: g.todo.map((x) => x.id) } }); else setState({ dlg: { k: 'bundle', uid: 'kt', lv: 'use' } }); } };
    }
    const m = ST2[p.st];
    const miss = missing(p);
    const reqs = (p.req || []).map(([tid, min]) => { const t = P(tid); const ok = isOn(t) && verGe(t.ver, min); return { t: nm(t) + ' ' + min + ' trở lên', hint: ok ? 'Đã cài ' + t.ver : (isOn(t) ? 'Đang cài ' + t.ver + ', cần nâng lên ' + (t.next || min) : 'Chưa cài'), cls: 'chk ' + (ok ? 'chk-ok' : 'chk-bad'), d: ok ? I.check : I.alert }; })
      .concat(nextMissing(p).map((m) => ({ t: 'Bản ' + p.next + ' cần ' + m.name + ' ' + m.min + ' trở lên', hint: 'Cập nhật kèm ' + m.name + ' ' + m.from + ' → ' + m.to, cls: 'chk chk-wait', d: I.alert })));
    const exts = (p.ext || []).map((e) => ({ k: e.k, v: e.v + (isOn(P(e.to)) ? '' : ' (bật khi cài ' + nm(P(e.to)) + ')'), d: I.plus }));
    const deps = GVL().filter((x) => (x.req || []).some((r) => r[0] === p.id));
    const enh = enhancers(p.id);
    const rels = [];
    if (deps.length) rels.push({ k: 'Gói cần gói này', v: deps.map(nm).join(' · '), d: I.box });
    if (enh.length) rels.push({ k: 'Gói mở rộng gói này', v: enh.map(nm).join(' · '), d: I.plus });
    const tags = [{ t: m.status(p), cls: m.chip }];
    if ((p.req || []).length) tags.push({ t: 'Cần ' + (p.req || []).map(([tid, min]) => nm(P(tid)) + (min !== '1.0' ? ' ' + min : '')).join(', '), cls: 'chip chip-plain' });
    else if ((p.ext || []).length) tags.push({ t: 'Mở rộng: ' + [...new Set(p.ext.map((e) => nm(P(e.to))))].join(', '), cls: 'chip chip-plain' });
    const go = () => {
      if (p.st === 'new') { if (miss.length) setState({ dlg: { k: 'install', ids: [p.id] } }); else setInst(installPatch([p.id], [])); }
      else if (p.st === 'update') { if (nextMissing(p).length) setState({ dlg: { k: 'update', id: p.id } }); else setInst(updatePatch(p, [])); }
    };
    return { ...p, d: I[p.ic], chip: m.chip, status: m.status(p), action: m.action(p), installNote: m.note(p), catLabel: CAT_LABEL[p.cat], versions: VER(p), tags, reqs, hasReq: reqs.length > 0, exts, hasExt: exts.length > 0, rels, hasRel: rels.length > 0, canRemove: isOn(p), go };
  };
  const inTab = ALL.filter((p) => p.src === (tab === 'shared' ? 'shared' : 'official'));
  const shown = inTab.filter((p) => cat === 'all' || p.cat === cat);
  const sections = (cat === 'all' ? ['hc', 'ns', 'it', 'tt', 'gv'] : [cat]).map((c) => ({ label: CAT_LABEL[c], items: shown.filter((p) => p.cat === c).map((p) => ({ ...deco(p), open: () => setState({ view: 'detail', cur: p.id, openRole: null, dlg: null }) })) })).filter((x) => x.items.length);
  const roles = rolesOf(cur);
  const setRole = (uid, r) => setState({ over: { ...over, [cur]: { ...(over[cur] || {}), [uid]: r } }, openRole: null });
  const counts = { use: 0, manage: 0, hide: 0 };
  let errs = 0;
  const errUnits = [];
  const units = UNITS.map((u) => {
    const e = effOf(cur, u);
    const isRoot = !u.parent;
    const ex = explicit(cur, u);
    const blk = (e.r === 'use' || e.r === 'manage') ? blockedBy(cur, u) : null;
    let label = RM[e.r].label, chip = RM[e.r].chip, btnCls = ROLE_BTN[e.from ? 'inh' : ''], srcCls = ROLE_SRC[''];
    let src = e.from ? 'Kế thừa từ ' + e.from : (isRoot ? 'Đặt ở cấp công ty' : 'Đặt riêng cho đơn vị này');
    if (blk && ex) { errs += 1; errUnits.push(blk.at); btnCls = ROLE_BTN.err; srcCls = ROLE_SRC.err; src = 'Cần gói ' + blk.name + ' (' + blk.why.slice(blk.name.length + 1) + ')'; }
    else if (blk) { label = 'Không dùng được'; chip = 'chip chip-plain'; srcCls = ROLE_SRC.warn; src = blk.why; }
    else {
      if (counts[e.r] !== undefined) counts[e.r] += 1;
      if (['hide', 'none'].indexOf(e.r) >= 0) { const dx = dependents(cur).find((x) => explicit(x.id, u) && ['use', 'manage'].indexOf(effOf(x.id, u).r) >= 0); if (dx) { srcCls = ROLE_SRC.warn; src = nm(dx) + ' đang được giao cho đơn vị này'; } }
    }
    const optIds = isRoot ? ['manage', 'use', 'none'] : ['inherit', 'manage', 'use', 'hide'];
    const curSel = roles[u.id] && roles[u.id] !== 'inherit' ? roles[u.id] : (isRoot ? 'none' : 'inherit');
    return {
      ...u, pad: u.depth * 22, label, chip, src, srcCls, btnCls, open: openRole === u.id,
      toggle: () => setState({ openRole: openRole === u.id ? null : u.id }),
      opts: optIds.map((id) => {
        const pe = id === 'inherit' ? effOf(cur, UNITS.find((x) => x.id === u.parent)) : null;
        return { label: id === 'inherit' ? 'Kế thừa (' + RM[pe.r].label + ')' : RM[id].label, desc: id === 'inherit' ? 'Theo quyền của đơn vị cha' : RM[id].desc, on: id === curSel, cls: 'sel-opt' + (id === curSel ? ' on hl' : ''), pick: () => setRole(u.id, id) };
      })
    };
  });
  const p = deco(pack);
  const actBlocked = isOn(pack) && errs > 0;
  const dIds = pack.bundle ? ['packs', 'versions'] : (pack.settings ? ['assign', 'settings', 'preview', 'versions'] : ['assign', 'preview', 'versions']);
  const DL = { assign: 'Giao cho đơn vị', settings: 'Cài đặt theo đơn vị', preview: 'Xem trước', versions: 'Phiên bản', packs: 'Các gói trong bộ' };
  const dtab = dIds.indexOf(s.dtab) >= 0 ? s.dtab : dIds[0];
  // cài đặt theo đơn vị
  const sg = SETS[cur];
  const setRows = sg ? UNITS.map((u) => {
    const e = effOf(cur, u);
    const blk = (e.r === 'use' || e.r === 'manage') ? blockedBy(cur, u) : null;
    const off = ['hide', 'none'].indexOf(e.r) >= 0 || !!blk;
    const cells = sg.keys.map((k) => {
      if (off) return { v: 'Không áp dụng', src: blk ? blk.why : (e.r === 'hide' ? 'Gói đang Ẩn ở đơn vị này' : 'Gói chưa giao cho đơn vị này'), btnCls: ROLE_BTN.inh };
      let x = u, from = null;
      while (x && sg.val[k][x.id] === undefined) { x = UNITS.find((y) => y.id === x.parent); from = x ? x.name : null; }
      const v = x ? sg.val[k][x.id] : '';
      return { v, src: from ? 'Kế thừa từ ' + from : (u.parent ? 'Đặt riêng cho đơn vị này' : 'Đặt ở cấp công ty'), btnCls: ROLE_BTN[from ? 'inh' : ''] };
    });
    return { name: u.name, sub: u.sub, ab: u.ab, pad: u.depth * 22, cells };
  }) : [];
  // hộp thoại
  let dlg = { title: '', text: '', items: [], hasItems: false, hasOk: false, ok: null, okLabel: '', okCls: 'btn primary', cancelLabel: 'Hủy', cancel: () => setState({ dlg: null }), listCls: PM_DL, hasPick: false, unitOpen: false, unitName: '', unitOpts: [], levelOpts: [], toggleUnit: null };
  if (dlgS && dlgS.k === 'install') {
    const targets = dlgS.ids.map(P);
    const miss = [];
    targets.forEach((t) => missing(t).forEach((m) => { if (!miss.some((y) => y.id === m.id)) miss.push(m); }));
    const items = miss.map((m) => ({ t: m.name + ' ' + m.to, s: m.from ? 'Đang cài ' + m.from + '. Nâng cấp giữ nguyên dữ liệu và phần đơn vị đã sửa.' : 'Chưa cài', tag: m.from ? 'Nâng cấp' : 'Cài thêm', chip: 'chip chip-warn' }))
      .concat(targets.map((t) => ({ t: nm(t) + ' ' + t.ver, s: (t.req || []).length ? 'Cần ' + t.req.map(([tid, min]) => nm(P(tid)) + ' ' + min).join(', ') + ' trở lên' : 'Gói bạn chọn', tag: 'Cài', chip: 'chip chip-info' })));
    const one = targets.length === 1 ? targets[0] : null;
    dlg = { ...dlg, title: one ? 'Cài ' + nm(one) : 'Cài gói còn thiếu', text: one && miss.length ? nm(one) + ' cần ' + miss.map((m) => m.name + ' ' + m.min).join(', ') + ' trở lên. Các gói sau sẽ được cài cùng lúc:' : 'Các gói sau sẽ được cài cùng lúc:', items, hasItems: true, hasOk: true, okLabel: 'Cài ' + items.length + ' gói', ok: () => setInst(installPatch(dlgS.ids, miss)) };
  } else if (dlgS && dlgS.k === 'bundle') {
    const u = UNITS.find((x) => x.id === dlgS.uid);
    const lvIds = u.parent ? ['inherit', 'manage', 'use', 'hide'] : ['manage', 'use', 'none'];
    const lv = lvIds.indexOf(dlgS.lv) >= 0 ? dlgS.lv : 'use';
    const lvName = (id) => (id === 'inherit' ? 'Kế thừa' : RM[id].label);
    const items = GVL().map((x) => { const cur0 = effOf(x.id, u); const curL = explicit(x.id, u) ? RM[cur0.r].label : (u.parent ? 'Kế thừa (' + RM[cur0.r].label + ')' : RM[cur0.r].label); const same = (rolesOf(x.id)[u.id] || (u.parent ? 'inherit' : 'none')) === lv; return { t: nm(x), s: 'Hiện tại: ' + curL, tag: same ? 'Không đổi' : lvName(lv), chip: same ? 'chip chip-plain' : (lv === 'hide' ? 'chip chip-err' : (lv === 'manage' ? 'chip chip-info' : (lv === 'use' ? 'chip chip-ok' : 'chip chip-plain'))) }; });
    const n = items.filter((x) => x.tag !== 'Không đổi').length;
    const set = (patch) => setState({ dlg: { ...dlgS, ...patch } });
    dlg = { ...dlg, listCls: PM_DL + ' max-h-70.5 overflow-auto', title: 'Giao cả bộ', text: 'Đặt cùng một mức cho từng gói trong Bộ Giao việc. Sau đó vẫn sửa riêng được từng gói.', hasPick: true, unitOpen: !!dlgS.open, unitName: u.name, toggleUnit: () => set({ open: !dlgS.open }),
      unitOpts: UNITS.map((x) => ({ label: x.name, on: x.id === u.id, cls: 'sel-opt' + (x.id === u.id ? ' on hl' : ''), pick: () => set({ uid: x.id, open: false }) })),
      levelOpts: lvIds.map((id) => ({ label: lvName(id), on: id === lv, cls: id === lv ? 'on' : '', pick: () => set({ lv: id, open: false }) })),
      items, hasItems: true, hasOk: n > 0, okLabel: 'Giao ' + n + ' gói', ok: () => { const o = { ...over }; GV_PACKS.forEach((x) => { o[x.id] = { ...(o[x.id] || {}), [u.id]: lv }; }); setState({ over: o, dlg: null }); } };
  } else if (dlgS && dlgS.k === 'update') {
    const t = P(dlgS.id);
    const miss = nextMissing(t);
    const items = [{ t: nm(t) + ' ' + t.ver + ' → ' + t.next, s: 'Gói bạn chọn', tag: 'Cập nhật', chip: 'chip chip-info' }]
      .concat(miss.map((m) => ({ t: m.name + ' ' + m.from + ' → ' + m.to, s: 'Giữ nguyên dữ liệu và phần đơn vị đã sửa', tag: 'Cập nhật kèm', chip: 'chip chip-warn' })));
    dlg = { ...dlg, title: 'Cập nhật ' + nm(t) + ' lên ' + t.next, text: nm(t) + ' ' + t.next + ' cần ' + miss.map((m) => m.name + ' ' + m.min).join(', ') + ' trở lên. Hệ thống sẽ cập nhật kèm ' + miss.map((m) => m.name + ' ' + m.from + ' → ' + m.to).join(', ') + ' và chụp ảnh các gói trước khi cập nhật.', items, hasItems: true, hasOk: true, okLabel: 'Cập nhật ' + items.length + ' gói', ok: () => setInst(updatePatch(t, miss)) };
  } else if (dlgS && dlgS.k === 'blocked') {
    const t = P(dlgS.id);
    const deps = dependents(t.id);
    dlg = { ...dlg, title: 'Không gỡ được ' + nm(t), text: deps.length + ' gói đang cần ' + nm(t) + '. Gỡ các gói này trước rồi gỡ ' + nm(t) + '.', items: deps.map((x) => ({ t: nm(x) + ' ' + x.ver, s: 'Cần ' + nm(t) + ' ' + x.req.find((r) => r[0] === t.id)[1] + ' trở lên', tag: 'Đang cài', chip: 'chip chip-ok' })), hasItems: true, hasOk: false, cancelLabel: 'Đóng' };
  } else if (dlgS && dlgS.k === 'remove') {
    const t = P(dlgS.id);
    const items = (t.ext || []).filter((e) => isOn(P(e.to))).map((e) => ({ t: e.k, s: e.v.replace(/^Thêm t/, 'T').replace(/^Thêm /, ''), tag: 'Gỡ cùng', chip: 'chip chip-plain' }))
      .concat(enhancers(t.id).filter(isOn).map((x) => ({ t: nm(x), s: 'Tắt phần mở rộng cho ' + nm(t), tag: 'Vẫn chạy', chip: 'chip chip-ok' })));
    dlg = { ...dlg, title: 'Gỡ ' + nm(t) + '?', text: 'Trước khi gỡ, hệ thống chụp ảnh gói và dữ liệu, giữ 30 ngày. Đối tượng bị gỡ vào thùng rác, khôi phục được trong 72 giờ.', items, hasItems: items.length > 0, hasOk: true, okLabel: 'Gỡ gói', okCls: 'btn danger', ok: () => setInst({ [t.id]: { st: 'new' } }) };
  }
  const bundlePacks = GVL().map((x) => { const dx = deco(x); return { name: nm(x), ext: x.desc, req: (x.req || []).length ? 'Cần ' + x.req.map(([tid, min]) => nm(P(tid)) + ' ' + min).join(', ') : ((x.ext || []).length ? 'Tùy chọn' : 'Gói chính'), chip: dx.chip, status: x.st === 'update' ? dx.status : (isOn(x) ? 'Đã cài' : 'Chưa cài'), ver: x.ver, open: () => setState({ cur: x.id, openRole: null, dtab: 'assign' }) }; });
  const g = gvSet();
  const rid = s.rev || 'meal';
  const r0 = REVIEWS.find((r) => r.id === rid);
  const blockedRv = !!r0.blocked || r0.st === 'Bị trả lại';
  return {
    nav: NAV,
    tabs: [['official', 'Gói chính thức'], ['shared', 'Gói đơn vị chia sẻ'], ['review', 'Chờ duyệt 3']].map(([id, label]) => ({ label, on: id === tab, cls: id === tab ? 'on' : '', pick: () => setState({ tab: id, view: 'list', cat: 'all', openRole: null, dlg: null }) })),
    isList: tab !== 'review' && view === 'list',
    isDetail: tab !== 'review' && view === 'detail',
    isReview: tab === 'review',
    cats: CATS.map(([id, label]) => ({ label, n: id === 'all' ? inTab.length : inTab.filter((x) => x.cat === id).length, cls: 'w-full flex justify-between items-center py-2 px-2.5 border-0 rounded-[10px] [font-family:inherit] [font-style:inherit] leading-[inherit] text-[13.5px] cursor-pointer text-left ' + (id === cat ? 'bg-[#f2f5fc] text-primary font-semibold' : 'bg-transparent hover:bg-bg text-fg [font-weight:inherit]'), pick: () => setState({ cat: id }) })),
    listHint: tab === 'shared' ? 'Gói do đơn vị tự làm, đã qua duyệt. Cài bản sao; đơn vị làm gói vẫn giữ bản gốc.' : 'Gói do MiraiKobo và plugin đã cài cung cấp.',
    sections,
    back: () => setState({ view: 'list', openRole: null, dlg: null }),
    p: { ...p, canAct: !actBlocked, actBlocked, remove: () => setState({ dlg: { k: dependents(cur).length ? 'blocked' : 'remove', id: cur } }) },
    dtabs: dIds.map((id) => ({ label: DL[id], cls: id === dtab ? 'on' : '', pick: () => setState({ dtab: id, openRole: null }) })),
    dAssign: dtab === 'assign', dPreview: dtab === 'preview', dVersions: dtab === 'versions', dSettings: dtab === 'settings', dPacks: dtab === 'packs',
    units,
    assignSummary: 'Sử dụng: ' + counts.use + ' đơn vị · Quản lý: ' + counts.manage + ' · Ẩn: ' + counts.hide,
    hasAssignErr: errs > 0,
    assignErr: 'Chưa lưu được: ' + nm(pack) + ' cần gói ' + (pack.req || []).map((r) => nm(P(r[0]))).join(', ') + ', nhưng ' + errUnits.join('; ') + '. Giao gói cần có cho đơn vị đó, hoặc đổi ô báo lỗi về Kế thừa hay Ẩn.',
    setHint: sg ? sg.hint : '', setCols: sg ? sg.cols : '', setHead: sg ? sg.head : [], setRows,
    bundlePacks, bundleSummary: g.n + '/10 gói đã cài' + (g.todo.length ? ' · chưa cài: ' + g.todo.map(nm).join(', ') : ''),
    hasDlg: !!dlgS, dlg,
    reviews: REVIEWS.map((r) => ({ ...r, cls: rvRow(r.id === rid), pick: () => setState({ rev: r.id }) })),
    rv: { ...r0, reason: r0.reason || '', hasReason: !!r0.reason, blocked: blockedRv, canApprove: !blockedRv }
  };
}

export default function PackManage() {
  const { nav, tabs, isList, cats, listHint, sections, isDetail, back, p, dtabs, dAssign, assignSummary, units, hasAssignErr, assignErr, dSettings, setHint, setCols, setHead, setRows, dPacks, bundleSummary, bundlePacks, dPreview, dVersions, hasDlg, dlg, isReview, reviews, rv } = usePackManage();
  return (
    <Shell nav={nav} who={{ av: "TQ", name: "Trần Minh Quân", sub: "Quản trị hệ thống · Phòng CNTT" }}>
      <main className="content">
        <div className="page">
          <header className="page-head">
            <div>
              <p className="eyebrow">Quản trị › Quản lý gói</p>
              <h1>Quản lý gói</h1>
              <p className="sub">Cài, cập nhật, giao gói cho đơn vị và duyệt gói đơn vị gửi lên.</p>
            </div>
            <span className="grow" />
            <div className="segmented inline-grid [grid-auto-flow:column] [grid-auto-columns:max-content]" role="tablist" aria-label="Nguồn gói">
              {(tabs || []).map((t, i_t) => (
                <button key={i_t} className={`${t.cls} py-0 px-3.5`} type="button" role="tab" aria-selected={t.on} onClick={t.pick}>{t.label}</button>
              ))}
            </div>
            <button className="btn" type="button">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
              </svg>
              Nhập gói từ tệp
            </button>
          </header>
          {isList ? (
            <div className="grid grid-cols-[232px_minmax(0,1fr)] gap-5 items-start">
              <aside>
                <label className="search">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
                  </svg>
                  <input className="input" placeholder="Tìm gói…" aria-label="Tìm gói" />
                </label>
                <ul className="list-none mt-2.5 mb-0 mx-0 p-0 flex flex-col gap-0.5">
                  {(cats || []).map((c, i_c) => (
                    <li key={i_c}><button className={c.cls} type="button" onClick={c.pick}><span>{c.label}</span><small className="text-[#9aa1ad] font-medium">{c.n}</small></button></li>
                  ))}
                </ul>
                <p className="small muted mt-3.5 mb-0 mx-1">{listHint}</p>
              </aside>
              <div>
                {(sections || []).map((sec, i_sec) => (
                  <section key={i_sec} className="flex flex-col gap-2.5 mb-5.5">
                    <div className="text-[12px] tracking-[.06em] uppercase text-muted font-semibold">{sec.label}</div>
                    <div className="grid grid-cols-3 gap-3">
                      {(sec.items || []).map((p, i_p) => (
                        <Fragment key={i_p}>
                          {" "}
                          <button className="flex flex-col gap-2 p-3.5 border border-line-strong rounded-[14px] bg-white hover:border-[#b9c6e4] hover:[box-shadow:0_4px_16px_rgb(16_24_40_/_.06)] [font-family:inherit] [font-size:inherit] [font-weight:inherit] [font-style:inherit] leading-[inherit] text-inherit text-left cursor-pointer min-h-29.5" type="button" onClick={p.open}>
                            <span className="flex gap-2.5 items-center">
                              <span className="w-8.5 h-8.5 rounded-[10px] bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d={p.d} />
                                </svg>
                              </span>
                              <span className="flex-1 min-w-0"><span className="block font-semibold text-[14px] text-strong leading-[1.3]">{p.name}</span><small>{p.by}</small></span>
                            </span>
                            {" "}
                            <span className="text-[12.5px] text-[#4b5563] leading-[1.45]">{p.desc}</span>
                            {" "}
                            <span className="flex gap-1.5 mt-auto flex-wrap">
                              {(p.tags || []).map((tg, i_tg) => (
                                <span key={i_tg} className={tg.cls}>{tg.t}</span>
                              ))}
                            </span>
                          </button>
                          {" "}
                        </Fragment>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          ) : null}
          {isDetail ? (
            <div className="relative grid grid-cols-[300px_minmax(0,1fr)] border border-line rounded-2xl bg-white overflow-hidden min-h-190">
              <aside className="border-r border-r-line p-4 flex flex-col gap-3.5 bg-[#fbfbfc]">
                <button className="link self-start inline-flex gap-1.5 items-center" type="button" onClick={back}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M15 6l-6 6 6 6" />
                  </svg>
                  Quay lại danh sách
                </button>
                <div className="flex gap-3 items-center">
                  <span className="w-12 h-12 rounded-[14px] bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={p.d} />
                    </svg>
                  </span>
                  <div className="min-w-0"><h2 className="text-[18px] m-0">{p.name}</h2><small>{p.by} · v{p.ver}</small></div>
                </div>
                <p className="m-0 text-[13.5px]">{p.desc}</p>
                <div className="flex gap-1.5 flex-wrap"><span className="chip chip-plain">{p.catLabel}</span><span className={p.chip}>{p.status}</span></div>
                <div>
                  <h4 className="mt-0 mb-1.5 mx-0">Bên trong có</h4>
                  <ul className={TREE}>
                    {(p.inside || []).map((g, i_g) => (
                      <li key={i_g} className="py-0.75 px-0">
                        <div className={TREE_K}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={g.d} />
                          </svg>
                          {g.k}
                        </div>
                        <div className={TREE_V}>{g.v}</div>
                      </li>
                    ))}
                  </ul>
                </div>
                {p.hasReq ? (
                  <div>
                    <h4 className="mt-0 mb-1.5 mx-0">Cần gói</h4>
                    <ul className="chk-list compact">
                      {(p.reqs || []).map((r, i_r) => (
                        <li key={i_r} className={r.cls}>
                          <span className="chk-icon">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={r.d} />
                            </svg>
                          </span>
                          <div><b>{r.t}</b><small>{r.hint}</small></div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {p.hasExt ? (
                  <div>
                    <h4 className="mt-0 mb-1.5 mx-0">Mở rộng</h4>
                    <ul className={TREE}>
                      {(p.exts || []).map((x, i_x) => (
                        <li key={i_x} className="py-0.75 px-0">
                          <div className={TREE_K}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={x.d} />
                            </svg>
                            {x.k}
                          </div>
                          <div className={TREE_V}>{x.v}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {p.hasRel ? (
                  <div>
                    <h4 className="mt-0 mb-1.5 mx-0">Gói liên quan</h4>
                    <ul className={TREE}>
                      {(p.rels || []).map((x, i_x) => (
                        <li key={i_x} className="py-0.75 px-0">
                          <div className={TREE_K}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d={x.d} />
                            </svg>
                            {x.k}
                          </div>
                          <div className={TREE_V}>{x.v}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="mt-auto border-t border-t-line pt-3 flex flex-col gap-2">
                  <span className="af-label">Cài vào</span>
                  {" "}
                  <button className={ROLE_BTN['']} type="button">
                    <span>Công ty Demo (toàn hệ thống)</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>
                  {" "}
                  {p.canAct ? (
                    <button className="btn primary" type="button" onClick={p.go}>{p.action}</button>
                  ) : null}
                  {" "}
                  {p.actBlocked ? (
                    <button className="btn primary" type="button" disabled title="Còn ô báo lỗi trong quyền đã giao">{p.action}</button>
                  ) : null}
                  {" "}
                  <small className="muted">{p.installNote}</small>
                  {" "}
                  {p.canRemove ? (
                    <button className="btn sm danger-outline self-start" type="button" onClick={p.remove}>Gỡ gói</button>
                  ) : null}
                </div>
              </aside>
              <div className="py-4 px-5 flex flex-col gap-3.5 min-w-0">
                <div className="tabs">
                  {(dtabs || []).map((t, i_t) => (
                    <button key={i_t} className={t.cls} type="button" onClick={t.pick}>{t.label}</button>
                  ))}
                </div>
                {dAssign ? (
                  <>
                    <div className="row-between">
                      <div><h3 className="m-0">Giao {p.name} cho đơn vị</h3><small>{assignSummary}</small></div>
                      <button className="btn sm" type="button">+ Thêm đơn vị hoặc nhóm</button>
                    </div>
                    <div className="border border-line rounded-xl" role="table" aria-label="Quyền của đơn vị với gói">
                      <div className={UG_HEAD} role="row"><span>Đơn vị</span><span>Số người</span><span>Quyền với gói</span></div>
                      {(units || []).map((u, i_u) => (
                        <div key={i_u} className={`${UG_ROW} text-[13.5px]`} role="row">
                          <span className="flex gap-2 items-center min-w-0" style={{ paddingLeft: `${u.pad}px` }}>
                            <span className="avatar w-6.5 h-6.5 text-[11px] flex-none">{u.ab}</span>
                            <span className="min-w-0"><b className="font-medium block">{u.name}</b><small>{u.sub}</small></span>
                          </span>
                          {" "}
                          <span className="muted">{u.n}</span>
                          <div className="relative">
                            <button className={u.btnCls} type="button" onClick={u.toggle} aria-expanded={u.open}>
                              <span className={u.chip}>{u.label}</span>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M6 9l6 6 6-6" />
                              </svg>
                            </button>
                            <div className={u.srcCls}>{u.src}</div>
                            {u.open ? (
                              <div className="sel-pop left-auto right-0 w-75 top-10" role="listbox">
                                {(u.opts || []).map((o, i_o) => (
                                  <div key={i_o} className={`${o.cls} items-start flex-col gap-0.5`} role="option" aria-selected={o.on} onClick={o.pick}>
                                    <b className="font-semibold text-[13px]">{o.label}</b>
                                    <small className="text-[12px]">{o.desc}</small>
                                  </div>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                    {hasAssignErr ? (
                      <div className="banner err" role="alert">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 3 2 20h20zM12 10v4M12 17h.01" />
                        </svg>
                        <span>{assignErr}</span>
                      </div>
                    ) : null}
                    <div className="callout info">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />
                      </svg>
                      <span>Đơn vị con kế thừa quyền của đơn vị cha, trừ khi được đặt riêng. Quyền với gói không thay đổi quyền xem dữ liệu của từng người.</span>
                    </div>
                  </>
                ) : null}
                {dSettings ? (
                  <>
                    <div className="row-between"><div><h3 className="m-0">Cài đặt theo đơn vị</h3><small>{setHint}</small></div></div>
                    <div className="border border-line rounded-xl" role="table" aria-label="Cài đặt của gói theo đơn vị">
                      <div className={UG_HEAD} role="row" style={{ gridTemplateColumns: `${setCols}` }}>
                        <span>Đơn vị</span>
                        {(setHead || []).map((h, i_h) => (
                          <span key={i_h}>{h}</span>
                        ))}
                      </div>
                      {(setRows || []).map((r, i_r) => (
                        <div key={i_r} className={`${UG_ROW} text-[13.5px]`} role="row" style={{ gridTemplateColumns: `${setCols}` }}>
                          <span className="flex gap-2 items-center min-w-0" style={{ paddingLeft: `${r.pad}px` }}>
                            <span className="avatar w-6.5 h-6.5 text-[11px] flex-none">{r.ab}</span>
                            <span className="min-w-0"><b className="font-medium block">{r.name}</b><small>{r.sub}</small></span>
                          </span>
                          {(r.cells || []).map((c, i_c) => (
                            <div key={i_c}>
                              <button className={c.btnCls} type="button">
                                <span>{c.v}</span>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M6 9l6 6 6-6" />
                                </svg>
                              </button>
                              <div className={ROLE_SRC['']}>{c.src}</div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                    <p className="small muted m-0">Công thức và luồng của gói dùng giá trị của đơn vị phụ trách công việc.</p>
                  </>
                ) : null}
                {dPacks ? (
                  <>
                    <div className="row-between">
                      <div><h3 className="m-0">Các gói trong bộ</h3><small>{bundleSummary}</small></div>
                      <a className="btn sm" href="#/GvPack">Mở trang Bộ Giao việc</a>
                    </div>
                    <div className="overflow-hidden border border-line rounded-xl">
                      <div className={RV_HEAD}><span>Gói</span><span>Cần gói</span><span>Trạng thái</span><span>Phiên bản</span></div>
                      {(bundlePacks || []).map((b, i_b) => (
                        <button key={i_b} className={rvRow(false)} type="button" onClick={b.open}>
                          <span><b className="font-medium block">{b.name}</b><small>{b.ext}</small></span>
                          <span className="small">{b.req}</span>
                          <span><span className={b.chip}>{b.status}</span></span>
                          <span className="muted">v{b.ver}</span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : null}
                {dPreview ? (
                  <>
                    <div className="row-between">
                      <div><h3 className="m-0">Xem trước trang chính</h3><small>Dữ liệu mẫu đi kèm gói, chưa ghi gì vào hệ thống</small></div>
                      <span className="chip chip-plain">Dữ liệu mẫu</span>
                    </div>
                    <div className="border border-line-strong rounded-[14px] bg-bg p-3.5 flex flex-col gap-2.5">
                      <div className="flex gap-3.5 text-[12.5px] items-center">
                        <b className="wordmark text-[14px]">{p.name}</b>
                        {(p.pages || []).map((pg, i_pg) => (
                          <span key={i_pg}>{pg}</span>
                        ))}
                      </div>
                      <div className="grid gap-0 border border-line rounded-[10px] bg-white text-[12.5px] overflow-hidden" style={{ "--c": `${p.pv.c}` }}>
                        {(p.pv.rows || []).map((r, i_r) => (
                          <div key={i_r} className="grid grid-cols-[var(--c)] gap-2.5 py-1.75 px-2.5 border-t border-t-[#f0f1f4] first:border-t-0 first:text-muted first:font-semibold first:bg-[#fbfbfc]">
                            {(r || []).map((cell, i_cell) => (
                              <span key={i_cell}>{cell}</span>
                            ))}
                          </div>
                        ))}
                      </div>
                      <p className="small muted m-0">Sau khi cài, đơn vị có quyền Quản lý mở trang này trong Trình dựng trang để sửa theo ý mình.</p>
                    </div>
                  </>
                ) : null}
                {dVersions ? (
                  <>
                    <h3 className="m-0">Phiên bản</h3>
                    <ul className="bucket-list m-0">
                      {(p.versions || []).map((v, i_v) => (
                        <li key={i_v}>
                          <span><b className="font-medium block">v{v.v} · {v.at}</b><small>{v.note}</small></span>
                          <span className={v.chip}>{v.tag}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="small muted m-0">
                      Cập nhật gói giữ dữ liệu và phần đơn vị đã sửa. Trước khi cập nhật, hệ thống chụp lại cấu hình để khôi phục nếu cần.
                    </p>
                  </>
                ) : null}
                {hasDlg ? (
                  <div className="absolute inset-0 z-20 bg-[rgb(15_23_42_/_.28)] flex justify-center items-start py-27.5 px-5">
                    <div className="dlg" role="alertdialog" aria-label={dlg.title}>
                      <h3>{dlg.title}</h3>
                      <p>{dlg.text}</p>
                      {dlg.hasPick ? (
                        <div className="flex flex-col gap-2.5 mt-0.5 mb-3 mx-0">
                          <div className={PM_PICK_ROW}>
                            <span className="af-label">Đơn vị</span>
                            <div className="relative">
                              <button className={ROLE_BTN['']} type="button" onClick={dlg.toggleUnit} aria-expanded={dlg.unitOpen}>
                                <span>{dlg.unitName}</span>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M6 9l6 6 6-6" />
                                </svg>
                              </button>
                              {dlg.unitOpen ? (
                                <div className="sel-pop w-full top-10 max-h-65 overflow-auto" role="listbox">
                                  {(dlg.unitOpts || []).map((o, i_o) => (
                                    <div key={i_o} className={o.cls} role="option" aria-selected={o.on} onClick={o.pick}>{o.label}</div>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          </div>
                          <div className={PM_PICK_ROW}>
                            <span className="af-label">Mức</span>
                            <div className="segmented justify-self-start inline-grid [grid-auto-flow:column] [grid-auto-columns:max-content]" role="radiogroup" aria-label="Mức giao">
                              {(dlg.levelOpts || []).map((o, i_o) => (
                                <button key={i_o} className={`${o.cls} py-0 px-3`} type="button" role="radio" aria-checked={o.on} onClick={o.pick}>
                                  {o.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ) : null}
                      {dlg.hasItems ? (
                        <ul className={dlg.listCls}>
                          {(dlg.items || []).map((x, i_x) => (
                            <li key={i_x} className="flex justify-between items-center gap-2.5 py-2 px-3 border-t border-t-line first:border-t-0 text-[13.5px]"><span><b className="block font-semibold text-strong">{x.t}</b><small className="block text-muted text-[12px]">{x.s}</small></span><span className={x.chip}>{x.tag}</span></li>
                          ))}
                        </ul>
                      ) : null}
                      <div className="dlg-actions">
                        <button className="btn" type="button" onClick={dlg.cancel}>{dlg.cancelLabel}</button>
                        {dlg.hasOk ? (
                          <button className={dlg.okCls} type="button" onClick={dlg.ok}>{dlg.okLabel}</button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
          {isReview ? (
            <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-4 items-start">
              <div className="overflow-hidden border border-line rounded-xl">
                <div className={RV_HEAD}><span>Gói</span><span>Đơn vị gửi</span><span>Trạng thái</span><span>Gửi lúc</span></div>
                {(reviews || []).map((r, i_r) => (
                  <Fragment key={i_r}>
                    {" "}
                    <button className={r.cls} type="button" onClick={r.pick}>
                      <span><b className="font-medium block">{r.name}</b><small>{r.kind}</small></span>
                      <span>{r.unit}</span>
                      <span><span className={r.chip}>{r.st}</span></span>
                      <span className="muted">{r.at}</span>
                    </button>
                    {" "}
                  </Fragment>
                ))}
              </div>
              <section className="card flex flex-col gap-3">
                <div><small>{rv.unit} · v{rv.ver}</small><h3 className="mt-0.5 mb-0 mx-0">{rv.name}</h3></div>
                <p className="m-0 text-[13.5px]">{rv.desc}</p>
                <div>
                  <h4 className="mt-0 mb-1.5 mx-0">Kiểm tra tự động</h4>
                  <ul className="chk-list compact">
                    {(rv.checks || []).map((c, i_c) => (
                      <li key={i_c} className={c.cls}>
                        <span className="chk-icon">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d={c.d} />
                          </svg>
                        </span>
                        <div><b>{c.t}</b><small>{c.hint}</small></div>
                      </li>
                    ))}
                  </ul>
                </div>
                {rv.hasReason ? (
                  <div className="callout warn"><span>{rv.reason}</span></div>
                ) : null}
                <div className="actions-bar">
                  <button className="btn" type="button">Trả lại kèm lý do</button>
                  {rv.canApprove ? (
                    <button className="btn primary" type="button">Duyệt, đưa lên kho</button>
                  ) : null}
                  {rv.blocked ? (
                    <button className="btn primary" type="button" disabled title="Còn mục kiểm tra chưa đạt">Duyệt, đưa lên kho</button>
                  ) : null}
                </div>
                <p className="small muted m-0">Gói được duyệt hiện ở thẻ “Gói đơn vị chia sẻ”. Đơn vị khác cài bản sao, không sửa được bản gốc.</p>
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
