import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { adminNav, WHO } from "../shared/nav.js";
import { PageHeader, Modal, ConfirmDialog, Toast } from "../shared/ui.jsx";

/* 7h · Triển khai phiên bản (mục 4.8, ADR 0012, 0014).
   Mặc định: quản trị hệ thống (Trần Minh Quân) xem lần triển khai Nghỉ phép 2.3.0 → 2.4.0 lúc 05/12 10:30.
   #/PackRollout?r=room mở sẵn lần triển khai khác (từ 7g, 2d). */

const D = {
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  bell: "M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16zM10 21h4",
  pause: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 9v6M14 9v6",
  play: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 8.5v7l5.5-3.5z",
  skip: "M5 6v12l7-6zM12 6v12l7-6zM20 6v12",
  undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  up: "M12 19V5M6 11l6-6 6 6",
  sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  check: "M5 12.5 10 17l9-10",
  x: "M6 6l12 12M18 6 6 18",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  down: "M6 9l6 6 6-6",
  right: "M9 6l6 6-6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",
  plus: "M12 5v14M5 12h14",
  sync: "M4 9h14l-3.5-3.5M20 15H6l3.5 3.5",
  shrink: "M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  doc: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4z",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5",
  chat: "M4 5h16v11H8l-4 4z",
};

function Ic({ d, s = 18, w = 1.8, className }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

function Box({ on, part }) {
  return (
    <span className={`w-4 h-4 rounded-sm border-[1.5px] inline-flex items-center justify-center flex-none ${on || part ? "bg-primary border-primary text-white" : "bg-white border-line-strong text-transparent"}`}>
      <Ic d={part && !on ? "M7 12h10" : D.check} s={11} w={2.8} />
    </span>
  );
}

/* Giờ tính từ 01/12 00:00. Bây giờ: 05/12 10:30. */
const NOW_H = 4 * 24 + 10.5;
const NOW = "05/12 10:30";
const p2 = (n) => String(n).padStart(2, "0");
const hm = (h) => {
  const d = Math.floor(h / 24);
  const r = h - d * 24;
  return `${p2(d + 1)}/12 ${p2(Math.floor(r))}:${p2(Math.round((r - Math.floor(r)) * 60))}`;
};
const span = (h) => {
  const H = Math.floor(h);
  const M = Math.round((h - H) * 60);
  return M ? `${H} giờ ${M} phút` : `${H} giờ`;
};
// Khung chuyển 20:00–06:00 gần nhất, tính từ giờ h
const nextWindow = (h) => {
  const r = h - Math.floor(h / 24) * 24;
  if (r >= 20 || r < 6) return h;
  return Math.floor(h / 24) * 24 + 20;
};
const nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const sum = (a) => a.reduce((k, v) => k + v, 0);

const u = (id, name, ppl, w, o = {}) => ({ id, name, ppl, w, ...o });
const PTH = "Phòng Tổng hợp";
const CNMT = "Chi nhánh Miền Trung";
const TH0 = { err: 1, rep: 3, fb: 3, watch: 48 };

/* Số người theo cây đơn vị của 2d (người dùng 30 ngày). Tổng mỗi lần triển khai khớp 7g. */
const RO = {
  leave: {
    id: "leave", pack: "Nghỉ phép", ic: D.cal, from: "2.3.0", to: "2.4.0", kind: "Bản nhỏ", mode: "wave",
    meta: "Gói chính thức · chủ gói Phòng CNTT · tự duyệt 01/12 · bắt đầu 01/12 20:00",
    notes: ["Thêm loại nghỉ Nghỉ bù.", "Trang Đơn nghỉ của tôi hiện số ngày phép còn lại theo tháng.", "Thêm trường Người nhận bàn giao (không bắt buộc)."],
    keep: "Dữ liệu nhập ở 2.4.0 giữ nguyên; trường mới chỉ ẩn ở bản 2.3.0.",
    waves: [
      { title: "Nhóm dùng thử", who: "Phòng CNTT, Phòng Tổng hợp (gồm Tổ Lễ tân, Tổ Văn thư – Lưu trữ)", start: 20, watch: 48 },
      { who: "Ban Giám đốc, Văn phòng Công ty, Phòng Kế toán, Phòng Kỹ thuật, Phòng PTPM, Phòng Kinh doanh", start: 68 },
      { who: "Chi nhánh Miền Trung và 27 đơn vị khác" },
    ],
    units: [
      u("cntt", "Phòng CNTT", 22, 1, { at: "01/12 20:06" }),
      u("th", PTH, 12, 1, { at: "01/12 20:06" }),
      u("lt", "Tổ Lễ tân", 3, 1, { at: "01/12 20:06", parent: PTH }),
      u("vt", "Tổ Văn thư – Lưu trữ", 4, 1, { at: "01/12 20:06", parent: PTH }),
      u("bgd", "Ban Giám đốc", 5, 2, { at: "03/12 20:14" }),
      u("vp", "Văn phòng Công ty", 18, 2, { at: "03/12 20:14" }),
      u("kto", "Phòng Kế toán", 14, 2, { at: "03/12 20:14" }),
      u("kt", "Phòng Kỹ thuật", 64, 2, { at: "03/12 20:14" }),
      u("ptpm", "Phòng PTPM", 46, 2, { at: "03/12 20:14" }),
      u("kd", "Phòng Kinh doanh", 35, 2, { at: "03/12 20:14" }),
      u("cnmt", CNMT, 120, 3),
      u("cnkt", "Phòng Kỹ thuật Chi nhánh", 47, 3, { parent: CNMT }),
      u("cnhc", "Phòng Hành chính Chi nhánh", 18, 3, { parent: CNMT }),
      u("pvh", "Phòng Vận hành hệ thống", 58, 3),
      u("phc", "Phòng Hành chính", 31, 3),
      u("pat", "Phòng An toàn", 26, 3),
      u("pkh", "Phòng Kế hoạch", 17, 3),
      u("ppc", "Phòng Pháp chế", 9, 3),
    ],
    group: { 3: "Chi nhánh Miền Trung và 27 đơn vị khác" },
    rest: { 3: [20, 655] },
    cmp: {
      since: "từ 01/12 20:00",
      rows: [
        ["Lỗi luồng", "0,0%", "0 / 68 lượt", "0,1%", "1 / 712 lượt"],
        ["Thời gian xử lý trung bình", "0,6 s", "bằng nhau", "0,6 s"],
        ["Bỏ dở biểu mẫu Đơn nghỉ", "3,8%", "−0,6 điểm", "4,4%"],
        ["Báo lỗi từ người dùng", "0", "", "0"],
      ],
      foot: "Biểu mẫu của bản 2.3.0 gửi sau khi đơn vị đã đổi bản: 7, đã nhận (trong 24 giờ).",
    },
    cur: ["−0,1 điểm", "0 lần", "0"],
    data: { note: "Bản nhỏ: chỉ thêm, không cần cầu nối.", steps: [["done", "Mở rộng", "Thêm cột Người nhận bàn giao, thêm lựa chọn Nghỉ bù.", "Xong 01/12 19:42"]] },
    vers: [
      ["new", "Đang triển khai", "chip chip-info", "Bản nhỏ · tự duyệt 01/12"],
      ["old", "Hiện hành", "chip chip-ok", "Thành Cũ khi xong đợt 3, hạn chuyển 04/01/2027"],
    ],
    log: [
      ["03/12 20:14", "Đã chuyển 6 đơn vị đợt 2"],
      ["03/12 20:00", "Hết 48 giờ theo dõi đợt 1, trong ngưỡng"],
      ["01/12 20:06", "Đã chuyển 4 đơn vị đợt 1"],
      ["01/12 19:42", "Xong bước mở rộng"],
      ["01/12 14:10", "Bản 2.4.0 tự duyệt"],
    ],
  },
  du_an: {
    id: "du_an", pack: "Dự án", ic: D.folder, from: "1.0.0", to: "1.1.0", kind: "Bản nhỏ", mode: "wave",
    meta: "Gói chính thức · Bộ Giao việc · chủ gói Phòng CNTT · tự duyệt 03/12 · bắt đầu 03/12 20:00",
    notes: ["Thêm kiểu xem Tiến độ theo tuần cho Việc chi tiết.", "Thêm trường Ngân sách dự kiến (không bắt buộc)."],
    keep: "Dữ liệu nhập ở 1.1.0 giữ nguyên; trường mới chỉ ẩn ở bản 1.0.0.",
    waves: [
      { title: "Nhóm dùng thử", who: "Phòng Tổng hợp, Phòng PTPM", start: 68 },
      { who: "Ban Giám đốc, Văn phòng Công ty, Phòng CNTT, Phòng Kế toán, Phòng Kỹ thuật và 4 đơn vị khác" },
      { who: "Phòng Vận hành hệ thống và 18 đơn vị khác" },
    ],
    units: [
      u("th", PTH, 12, 1, { at: "03/12 20:05" }),
      u("ptpm", "Phòng PTPM", 46, 1, { at: "03/12 20:05" }),
      u("bgd", "Ban Giám đốc", 5, 2),
      u("vp", "Văn phòng Công ty", 18, 2),
      u("cntt", "Phòng CNTT", 22, 2),
      u("kto", "Phòng Kế toán", 14, 2),
      u("kt", "Phòng Kỹ thuật", 64, 2),
      u("pkh", "Phòng Kế hoạch", 17, 2),
      u("phc", "Phòng Hành chính", 31, 2),
      u("ppc", "Phòng Pháp chế", 9, 2),
      u("pat", "Phòng An toàn", 26, 2),
      u("pvh", "Phòng Vận hành hệ thống", 58, 3),
    ],
    group: { 2: "Ban Giám đốc và 8 đơn vị khác", 3: "Phòng Vận hành hệ thống và 18 đơn vị khác" },
    rest: { 3: [18, 658] },
    cmp: {
      since: "từ 03/12 20:00",
      rows: [
        ["Lỗi luồng", "0,0%", "0 / 6 lượt", "0,0%", "0 / 90 lượt"],
        ["Thời gian xử lý trung bình", "1,3 s", "−0,1 s", "1,4 s"],
        ["Bỏ dở biểu mẫu Đề nghị dự án", "–", "chưa đủ số liệu", "6,2%"],
        ["Báo lỗi từ người dùng", "0", "", "0"],
      ],
      foot: "Biểu mẫu của bản 1.0.0 gửi sau khi đơn vị đã đổi bản: 0.",
    },
    cur: ["0,0 điểm", "0 lần", "0"],
    data: { note: "Bản nhỏ: chỉ thêm, không cần cầu nối.", steps: [["done", "Mở rộng", "Thêm cột Ngân sách dự kiến.", "Xong 03/12 19:38"]] },
    vers: [
      ["new", "Đang triển khai", "chip chip-info", "Bản nhỏ · tự duyệt 03/12"],
      ["old", "Hiện hành", "chip chip-ok", "Thành Cũ khi xong đợt 3, hạn chuyển 30 ngày sau đó"],
    ],
    log: [
      ["03/12 20:05", "Đã chuyển 2 đơn vị đợt 1"],
      ["03/12 19:38", "Xong bước mở rộng"],
      ["03/12 11:20", "Bản 1.1.0 tự duyệt"],
    ],
  },
  room: {
    id: "room", pack: "Đặt phòng họp", ic: D.room, from: "1.2.0", to: "2.0.0", kind: "Bản lớn", mode: "pick", due: "31/12", dueLeft: 26,
    meta: "Gói chính thức · chủ gói Phòng CNTT · qua duyệt kho 27/11 · bắt đầu 28/11 · hạn chuyển 31/12",
    notes: ["Trường Phòng đổi từ Chọn một sang liên kết tới bảng Phòng họp (sức chứa, thiết bị, tầng).", "Lọc phòng trống theo sức chứa và thiết bị.", "Biểu mẫu Đặt phòng bỏ ô gõ tên phòng."],
    keep: "Dữ liệu nhập ở 2.0.0 giữ nguyên; cầu nối giữ cột Phòng và Phòng họp khớp nhau.",
    units: [
      u("th", PTH, 12, "up", { at: "28/11 20:06" }),
      u("lt", "Tổ Lễ tân", 3, "up", { at: "28/11 20:06", parent: PTH }),
      u("vt", "Tổ Văn thư – Lưu trữ", 4, "up", { at: "28/11 20:06", parent: PTH }),
      u("cntt", "Phòng CNTT", 20, "up", { at: "28/11 20:06" }),
      u("vp", "Văn phòng Công ty", 17, "up", { at: "02/12 20:03" }),
      u("bgd", "Ban Giám đốc", 5, "up", { at: "02/12 20:03" }),
      u("ptpm", "Phòng PTPM", 41, "up", { at: "03/12 20:04" }),
      u("kd", "Phòng Kinh doanh", 29, "up", { at: "04/12 20:05" }),
      u("phc", "Phòng Hành chính", 26, "up", { at: "04/12 20:05" }),
      u("pkh", "Phòng Kế hoạch", 15, "appt", { appt: "08/12" }),
      u("kto", "Phòng Kế toán", 12, "appt", { appt: "10/12" }),
      u("pat", "Phòng An toàn", 19, "appt", { appt: "12/12" }),
      u("kt", "Phòng Kỹ thuật", 52, "appt", { appt: "15/12" }),
      u("ppc", "Phòng Pháp chế", 8, "appt", { appt: "18/12" }),
      u("pvh", "Phòng Vận hành hệ thống", 34, "appt", { appt: "22/12" }),
      u("cnmt", CNMT, 88, "none"),
      u("cnkt", "Phòng Kỹ thuật Chi nhánh", 31, "none", { parent: CNMT }),
      u("cnhc", "Phòng Hành chính Chi nhánh", 14, "none", { parent: CNMT }),
    ],
    group: { none: "Chi nhánh Miền Trung và 22 đơn vị khác" },
    rest: { none: [20, 430] },
    cmp: {
      since: "từ 28/11",
      rows: [
        ["Lỗi luồng", "0,0%", "0 / 34 lượt", "0,0%", "0 / 378 lượt"],
        ["Thời gian xử lý trung bình", "0,4 s", "bằng nhau", "0,4 s"],
        ["Bỏ dở biểu mẫu Đặt phòng", "2,1%", "−0,6 điểm", "2,7%"],
        ["Báo lỗi từ người dùng", "0", "", "0"],
      ],
      foot: "Biểu mẫu của bản 1.2.0 gửi sau khi đơn vị đã đổi bản: 3, đã nhận (trong 24 giờ).",
    },
    cur: ["0,0 điểm", "0 lần", "0"],
    data: {
      note: "Bản lớn: đổi kiểu trường Phòng, có cầu nối hai chiều.",
      steps: [
        ["done", "Mở rộng", "Thêm cột Phòng họp (liên kết tới bảng Phòng họp), điền 4.212 dòng.", "Xong 28/11"],
        ["run", "Song song", "Cầu nối hai chiều Phòng ↔ Phòng họp.", "4.212/4.212 dòng khớp · 0 lỗi"],
        ["wait", "Thu gọn", "Xóa cột Phòng cũ; có ảnh chụp trước, cột cũ vào thùng rác 72 giờ.", "Chờ · khi 38/38 đơn vị ở 2.0.0 hoặc hết hạn 31/12"],
      ],
    },
    vers: [
      ["new", "Hiện hành", "chip chip-ok", "Bản lớn · hiện hành từ 01/12"],
      ["old", "Cũ", "chip chip-plain", "Hạn chuyển 31/12; hết hạn thì đơn vị tự được nâng"],
    ],
    log: [
      ["04/12 20:05", "Phòng Kinh doanh, Phòng Hành chính đã nâng"],
      ["03/12 20:04", "Phòng PTPM đã nâng"],
      ["02/12 20:03", "Văn phòng Công ty, Ban Giám đốc đã nâng"],
      ["01/12 00:00", "2.0.0 thành bản hiện hành; 1.2.0 hạn chuyển 31/12"],
      ["28/11 20:06", "Phòng Tổng hợp, Phòng CNTT đã nâng"],
      ["28/11 19:20", "Xong bước mở rộng: điền 4.212 dòng"],
      ["27/11 16:40", "Bản 2.0.0 qua duyệt kho"],
    ],
  },
  nhac_han: {
    id: "nhac_han", pack: "Nhắc hạn", ic: D.bell, from: "1.0.0", to: "1.0.1", kind: "Bản vá", mode: "night", done: "02/12", total: 37, ppl: 1120,
    meta: "Gói chính thức · Bộ Giao việc · chủ gói Phòng CNTT · tự duyệt 01/12 · chuyển 01/12 20:00 – 02/12 02:14",
    notes: ["Sửa giờ nhắc lệch 1 giờ ở đơn vị đặt riêng giờ nhắc.", "Sửa nhãn Sắp hết thời lượng trong tin Zalo."],
    cmp: {
      since: "1.0.1 từ 02/12, 1.0.0 trong 7 ngày trước",
      rows: [
        ["Lỗi luồng", "0,0%", "0 / 2.406 lượt", "0,0%", "0 / 4.188 lượt"],
        ["Thời gian xử lý trung bình", "0,8 s", "bằng nhau", "0,8 s"],
        ["Báo lỗi từ người dùng", "0", "", "0"],
      ],
    },
    cur: ["0,0 điểm", "0 lần", "0"],
    data: { note: "Bản vá: không đổi dữ liệu.", steps: [] },
    vers: [
      ["new", "Hiện hành", "chip chip-ok", "Bản vá · thay 1.0.0 tại chỗ"],
      ["old", "Đã thay", "chip chip-plain", "Thay bằng bản vá 02/12"],
    ],
    log: [
      ["02/12 02:14", "Đã chuyển 37/37 đơn vị"],
      ["01/12 20:00", "Bắt đầu chuyển tự động ban đêm"],
      ["01/12 15:30", "Bản 1.0.1 tự duyệt"],
    ],
  },
};
const RUNNING = ["leave", "du_an", "room"];
const DONE = ["nhac_han"];
const MODE = { wave: "Theo đợt", pick: "Đơn vị chọn ngày", night: "Tự động ban đêm" };
const PICK_GROUPS = [["up", "Đã nâng"], ["appt", "Đã hẹn ngày"], ["none", "Chưa chọn ngày"]];

// Lớp dùng chung của màn
const PANEL = "border border-line rounded-lg bg-white min-w-0";
const H3 = "m-0 text-sm font-semibold text-strong";
const NUM = "tabular-nums";
const GROUP = "flex items-center gap-2 px-2.5 pt-3 pb-1 text-xs font-medium text-muted";
const TGROUP = "flex items-center gap-2 px-4 pt-2.5 pb-1.5 border-t border-line text-xs font-medium text-muted";
const COLS_W = "grid grid-cols-[minmax(0,1fr)_56px_88px_160px_120px_28px] gap-3 px-4";
const COLS_P = "grid grid-cols-[minmax(0,1fr)_88px_200px_120px_28px] gap-3 px-4";
const MENU = "absolute right-0 top-[calc(100%+4px)] z-40 w-[260px] p-1 rounded-lg border border-line bg-white [box-shadow:var(--elevation-popover)] flex flex-col";
const MI = "flex gap-2.5 items-center w-full min-h-8 px-2.5 py-1.5 rounded-md border-0 bg-transparent text-left text-sm text-fg cursor-pointer hover:bg-hover disabled:text-muted disabled:cursor-not-allowed disabled:hover:bg-transparent";

/* Số thứ tự của một chặng trong bảng có thứ tự: xong, đang chạy, tạm dừng, chờ */
function StepN({ st, n }) {
  const tone = st === "done" ? "bg-success-bg text-success border-success-line" : st === "run" ? "bg-primary text-white border-primary" : st === "pause" ? "bg-warning-bg text-warning border-warning-line" : "bg-white text-muted border-line-strong";
  return (
    <span className={`w-5 h-5 rounded-full border inline-flex items-center justify-center flex-none text-xs font-semibold ${NUM} ${tone}`}>
      {st === "done" ? <Ic d={D.check} s={11} w={2.6} /> : n}
    </span>
  );
}

const pickFromHash = () => {
  const m = location.hash.match(/[?&]r=([a-z_]+)/);
  return m && RO[m[1]] ? m[1] : "leave";
};

export default function PackRollout() {
  const [s, set] = useMergeState(() => ({
    f: "all", sel: pickFromHash(),
    ver: {}, hold: {}, paused: {}, skip: {}, th: {}, open: {}, logs: {}, told: {},
    menu: null, sub: false,
    dlg: null, picked: [], why: "", alsoPause: true, draft: TH0,
    toast: "",
  }));

  const R = RO[s.sel];
  const rid = R.id;
  const done = !!R.done;
  const paused = s.paused[rid];
  const th = s.th[rid] || TH0;
  const units = R.units || [];
  const ov = s.ver[rid] || {};
  const holds = s.hold[rid] || {};
  const isNew = (x) => (ov[x.id] ? ov[x.id].v === "new" : R.mode === "wave" ? !!x.at : x.w === "up");
  const restOf = (g) => (R.rest && R.rest[g] ? R.rest[g] : [0, 0]);
  const restAll = R.rest ? Object.values(R.rest) : [];
  const total = done ? R.total : units.length + sum(restAll.map((r) => r[0]));
  const totalPpl = done ? R.ppl : sum(units.map((x) => x.ppl)) + sum(restAll.map((r) => r[1]));
  const newUnits = units.filter(isNew);
  const nNew = done ? R.total : newUnits.length;
  const pNew = done ? R.ppl : sum(newUnits.map((x) => x.ppl));
  const nOld = total - nNew;
  const pOld = totalPpl - pNew;

  const countNew = (id) => {
    const r = RO[id];
    if (r.done) return r.total;
    const o = s.ver[id] || {};
    return r.units.filter((x) => (o[x.id] ? o[x.id].v === "new" : r.mode === "wave" ? !!x.at : x.w === "up")).length;
  };
  const totalOf = (id) => (RO[id].done ? RO[id].total : RO[id].units.length + sum(Object.values(RO[id].rest || {}).map((r) => r[0])));

  // Các đợt: giờ bắt đầu, hết theo dõi, đợt kế
  const waves = R.mode === "wave" ? R.waves.map((w, i) => {
    const us = units.filter((x) => x.w === i + 1);
    const [rn, rp] = restOf(i + 1);
    return { ...w, i, n: us.length + rn, ppl: sum(us.map((x) => x.ppl)) + rp, us, down: us.filter((x) => x.at && !isNew(x)).length };
  }) : [];
  const curIdx = waves.reduce((k, w, i) => (w.start != null ? i : k), -1);
  const cur = waves[curIdx];
  const curEnd = cur ? cur.start + (curIdx < waves.length - 1 && waves[curIdx + 1].start != null ? cur.watch : th.watch) : 0;
  const watchLeft = cur ? curEnd - NOW_H : 0;
  const nextStart = cur ? nextWindow(s.skip[rid] ? NOW_H : Math.max(curEnd, NOW_H)) : 0;
  const waveInfo = (w) => {
    if (w.i < curIdx) return { st: "done", start: hm(w.start), text: "Xong, trong ngưỡng" };
    if (w.i === curIdx) {
      const start = hm(w.start);
      if (paused) return { st: "pause", start, text: "Tạm dừng, không chuyển thêm" };
      if (s.skip[rid]) return { st: "done", start, text: "Bỏ phần theo dõi còn lại" };
      if (watchLeft <= 0) return { st: "done", start, text: `Đủ ${th.watch} giờ theo dõi, trong ngưỡng` };
      return { st: "run", start, text: `Đang theo dõi, còn ${span(watchLeft)}`, pct: (NOW_H - w.start) / th.watch };
    }
    if (w.i === curIdx + 1) {
      if (paused) return { st: "wait", start: "–", text: "Chờ tiếp tục triển khai" };
      return { st: "next", start: hm(nextStart), text: s.skip[rid] ? "Đã lên lịch chuyển" : "Tự bắt đầu nếu trong ngưỡng" };
    }
    return { st: "wait", start: paused ? "–" : hm(nextWindow(nextStart + th.watch)), text: paused ? "Chờ tiếp tục triển khai" : "Dự kiến" };
  };
  const waveOfStart = (w) => (w.i === curIdx + 1 ? (paused ? "Chờ tiếp tục" : `Dự kiến ${hm(nextStart)}`) : paused ? "Chờ tiếp tục" : `Dự kiến ${hm(nextWindow(nextStart + th.watch))}`);

  // Lịch chuyển của mọi lần triển khai đang chạy
  const dayH = (d) => (Number(d.slice(0, 2)) - 1) * 24;
  const sched = [];
  RUNNING.forEach((id) => {
    const r = RO[id];
    const o = s.ver[id] || {};
    const hl = s.hold[id] || {};
    const nw = (x) => (o[x.id] ? o[x.id].v === "new" : r.mode === "wave" ? !!x.at : x.w === "up");
    const pz = !!s.paused[id];
    if (r.mode === "wave") {
      const t = s.th[id] || TH0;
      const ci = r.waves.reduce((k, w, i) => (w.start != null ? i : k), -1);
      let at = nextWindow(s.skip[id] ? NOW_H : Math.max(r.waves[ci].start + t.watch, NOW_H));
      r.waves.forEach((w, i) => {
        if (i <= ci) return;
        const us = r.units.filter((x) => x.w === i + 1 && !nw(x) && !hl[x.id]);
        const n = us.length + ((r.rest || {})[i + 1] || [0])[0];
        sched.push({ id, h: pz ? 1e4 + i : at, t: `${r.pack} · đợt ${i + 1}`, sub: `${n} đơn vị lên ${r.to}${i === ci + 1 ? "" : ", dự kiến"}`, pz });
        at = nextWindow(at + t.watch);
      });
    } else {
      r.units.filter((x) => x.appt && !nw(x) && !hl[x.id]).forEach((x) => {
        sched.push({ id, h: pz ? 1e4 : dayH(x.appt) + 20, t: x.name, sub: `${r.pack} ${r.to}`, pz });
      });
      const left = r.units.filter((x) => x.w === "none" && !nw(x)).length + ((r.rest || {}).none || [0])[0];
      sched.push({ id, h: pz ? 2e4 : dayH(r.due) + 20, t: `${left} đơn vị chưa chọn ngày`, sub: `${r.pack} ${r.to} · hết hạn`, pz });
    }
  });
  sched.sort((a, b) => a.h - b.h);

  const addLog = (t, id = rid) => set((p) => ({ logs: { ...p.logs, [id]: [[NOW, t], ...(p.logs[id] || [])] } }));
  const logs = [...(s.logs[rid] || []), ...R.log];

  const pick = (id) => set({ sel: id, menu: null, sub: false });
  const list = s.f === "run" ? [["Đang chạy", RUNNING]] : s.f === "done" ? [["Đã xong", DONE]] : [["Đang chạy", RUNNING], ["Đã xong", DONE]];
  const pickF = (f) => {
    const ids = f === "run" ? RUNNING : f === "done" ? DONE : [...RUNNING, ...DONE];
    set({ f, menu: null, ...(ids.includes(s.sel) ? {} : { sel: ids[0] }) });
  };

  const togglePause = () => {
    if (paused) {
      set((p) => { const n = { ...p.paused }; delete n[rid]; return { paused: n, toast: `Đã tiếp tục triển khai ${R.pack} ${R.to}.` }; });
      addLog("Trần Minh Quân tiếp tục triển khai");
    } else {
      set((p) => ({ paused: { ...p.paused, [rid]: { at: NOW } }, toast: `Đã tạm dừng triển khai ${R.pack} ${R.to}. Không chuyển thêm đơn vị; ${nNew} đơn vị đã nâng giữ nguyên.` }));
      addLog("Trần Minh Quân tạm dừng triển khai");
    }
  };
  const skipWave = () => {
    set((p) => ({ skip: { ...p.skip, [rid]: true }, dlg: null, toast: `Đợt ${curIdx + 2} sẽ chuyển trong khung 20:00–06:00 gần nhất, lúc ${hm(nextWindow(NOW_H))}.` }));
    addLog(`Trần Minh Quân bỏ phần theo dõi còn lại của đợt ${curIdx + 1}`);
  };

  const openDown = (ids) => set({ dlg: "down", picked: ids || newUnits.map((x) => x.id), why: "", alsoPause: !paused, menu: null, sub: false });
  const doDown = () => {
    const ids = s.picked.filter((id) => newUnits.some((x) => x.id === id));
    if (!ids.length || !s.why.trim()) return;
    const why = s.why.trim();
    const pz = s.alsoPause && !paused && R.mode !== "night";
    set((p) => {
      const o = { ...(p.ver[rid] || {}) };
      ids.forEach((id) => { o[id] = { v: "old", at: NOW, how: "Hạ bản" }; });
      return {
        ver: { ...p.ver, [rid]: o }, dlg: null, why: "",
        ...(pz ? { paused: { ...p.paused, [rid]: { at: NOW } } } : {}),
        toast: `Đã hạ ${ids.length} đơn vị về ${R.from}. Có hiệu lực ở lần mở trang kế tiếp; quản trị các đơn vị đó đã nhận thông báo.`,
      };
    });
    const names = ids.length <= 2 ? ids.map((id) => units.find((x) => x.id === id).name).join(", ") : `${ids.length} đơn vị`;
    addLog(`Trần Minh Quân hạ ${names} về ${R.from} · lý do: ${why}`);
    if (pz) addLog("Trần Minh Quân tạm dừng triển khai");
  };
  const upNow = (x) => {
    set((p) => ({ ver: { ...p.ver, [rid]: { ...(p.ver[rid] || {}), [x.id]: { v: "new", at: NOW, how: "Nâng ngay" } } }, hold: { ...p.hold, [rid]: { ...(p.hold[rid] || {}), [x.id]: undefined } }, menu: null, sub: false, toast: `${x.name} sang ${R.to} từ lần mở trang kế tiếp.` }));
    addLog(`Trần Minh Quân nâng ${x.name} lên ${R.to}`);
  };
  const holdTo = (x, d) => {
    set((p) => ({ hold: { ...p.hold, [rid]: { ...(p.hold[rid] || {}), [x.id]: d } }, menu: null, sub: false, toast: d ? `${x.name} giữ ở ${R.from} đến ${d}.` : `${x.name} lại chuyển theo kế hoạch.` }));
    addLog(d ? `Trần Minh Quân giữ ${x.name} ở ${R.from} đến ${d}` : `Trần Minh Quân bỏ giữ ${x.name} ở ${R.from}`);
  };
  const saveTh = () => {
    const d = s.draft;
    set((p) => ({ th: { ...p.th, [rid]: { ...d } }, dlg: null, toast: "Đã lưu ngưỡng cho các đợt chưa xong." }));
    addLog(`Trần Minh Quân sửa ngưỡng tự dừng · theo dõi ${d.watch} giờ mỗi đợt`);
  };
  const remind = () => {
    const n = units.filter((x) => x.w === "none" && !isNew(x)).length + restOf("none")[0];
    set((p) => ({ told: { ...p.told, [rid]: NOW.slice(6) }, toast: `Đã nhắc quản trị ${n} đơn vị chưa chọn ngày nâng ${R.to}.` }));
    addLog(`Trần Minh Quân nhắc ${n} đơn vị chưa chọn ngày`);
  };

  const holdDays = R.mode === "pick" ? ["15/12/2026", "24/12/2026", "31/12/2026"] : ["15/12/2026", "31/12/2026", "04/01/2027"];
  const status = done ? ["Đã xong", "chip chip-ok"] : paused ? ["Tạm dừng", "chip chip-warn"] : ["Đang chạy", "chip chip-info"];
  const verChip = (v) => <span className={`chip ${v === R.to ? "chip-info" : "chip-plain"} ${NUM}`}>{v}</span>;
  const COLS = R.mode === "pick" ? COLS_P : COLS_W;

  /* Một dòng đơn vị trong bảng */
  const unitRow = (x, inGroup) => {
    const nw = isNew(x);
    const o = ov[x.id];
    const hd = holds[x.id];
    const menuOn = s.menu === x.id;
    let when;
    if (R.mode === "pick") {
      when = nw
        ? <span className="inline-flex gap-1.5 items-center"><Ic d={D.check} s={14} w={2.2} className="text-success" />{o ? `${o.how.toLowerCase()} ${o.at.slice(0, 5)}` : `đã nâng ${x.at.slice(0, 5)}`}</span>
        : hd ? <span className="chip chip-warn">Giữ đến {hd.slice(0, 5)}</span>
          : o ? <span className="inline-flex gap-1.5 items-center text-warning"><Ic d={D.undo} s={14} />hạ bản {o.at.slice(0, 5)}</span>
            : x.appt ? <span className="inline-flex gap-1.5 items-center"><Ic d={D.cal} s={14} className="text-muted" />hẹn {x.appt}</span>
              : <span className="text-muted">chưa chọn ngày</span>;
    } else {
      when = o
        ? <span className="flex flex-col"><span className={NUM}>{o.at}</span><small className={`text-xs ${o.v === "old" ? "text-warning" : "text-muted"}`}>{o.how}</small></span>
        : nw ? <span className="flex flex-col"><span className={NUM}>{x.at}</span>{x.parent ? <small className="text-xs text-muted">kế thừa</small> : null}</span>
          : hd ? <span className="chip chip-warn">Giữ đến {hd.slice(0, 5)}</span>
            : <span className="text-muted text-xs">{waveOfStart(waves[x.w - 1])}</span>;
    }
    return (
      <div key={x.id} className={`${COLS} items-center min-h-10 py-1.5 border-t border-line text-sm ${inGroup ? "bg-subtle-bg" : ""}`}>
        <span className={`flex items-center gap-2 min-w-0 ${x.parent ? "pl-5" : ""} ${inGroup ? "pl-6" : ""} ${inGroup && x.parent ? "pl-11" : ""}`}>
          {x.parent ? <span className="w-2.5 h-3 -mt-2 border-l-[1.5px] border-b-[1.5px] border-line-strong rounded-bl-sm flex-none" /> : null}
          <span className="min-w-0 flex flex-col">
            <span className="truncate text-strong font-medium">{x.name}</span>
            {x.parent ? <small className="text-xs text-muted truncate">Kế thừa từ {x.parent}</small> : null}
          </span>
        </span>
        {R.mode === "wave" ? <span className={NUM}>Đợt {x.w}</span> : null}
        <span>{verChip(nw ? R.to : R.from)}</span>
        <span className="min-w-0">{when}</span>
        <span className={`text-right ${NUM}`}>{x.ppl}</span>
        <span className="relative flex justify-end">
          {done ? null : (
            <button className={`icon-btn ${menuOn ? "bg-hover text-strong" : ""}`} type="button" aria-label={`Thao tác với ${x.name}`} aria-haspopup="menu" aria-expanded={menuOn}
              onClick={() => set({ menu: menuOn ? null : x.id, sub: false })}>
              <Ic d={D.more} s={16} w={3} />
            </button>
          )}
          {menuOn ? (
            <div className={MENU} role="menu" aria-label={`Thao tác với ${x.name}`}>
              <div className="px-2.5 py-1.5 mb-0.5 border-b border-line flex flex-col">
                <b className="text-sm font-semibold text-strong truncate">{x.name}</b>
                <small className={`text-xs text-muted ${NUM}`}>Đang ở {nw ? R.to : R.from}{hd ? ` · giữ đến ${hd}` : ""}</small>
              </div>
              <button className={MI} type="button" role="menuitem" disabled={nw} onClick={() => upNow(x)}><Ic d={D.up} s={16} className="text-muted" />Nâng ngay lên {R.to}</button>
              <button className={MI} type="button" role="menuitem" disabled={!nw} onClick={() => openDown([x.id])}><Ic d={D.undo} s={16} className="text-muted" />Hạ về {R.from}</button>
              {hd ? (
                <button className={MI} type="button" role="menuitem" onClick={() => holdTo(x, undefined)}><Ic d={D.x} s={16} className="text-muted" />Bỏ giữ ở {R.from}</button>
              ) : (
                <button className={MI} type="button" role="menuitem" disabled={nw} aria-expanded={s.sub} onClick={() => set({ sub: !s.sub })}>
                  <Ic d={D.clock} s={16} className="text-muted" /><span className="flex-1">Giữ ở {R.from} đến…</span><Ic d={s.sub ? D.down : D.right} s={14} className="text-muted" />
                </button>
              )}
              {s.sub && !nw && !hd ? (
                <div className="flex flex-col ml-[30px] mb-1 border-l border-line pl-1">
                  {holdDays.map((d, i) => (
                    <button key={d} className={MI} type="button" role="menuitem" onClick={() => holdTo(x, d)}>
                      <span className={`flex-1 ${NUM}`}>{d}</span>{i === holdDays.length - 1 ? <span className="text-xs text-muted">hạn chuyển</span> : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </span>
      </div>
    );
  };

  /* Nhóm gộp: bấm để mở */
  const groupRow = (g, label) => {
    const key = `${rid}:${g}`;
    const on = !!s.open[key];
    const us = units.filter((x) => x.w === g);
    const [rn, rp] = restOf(g);
    const n = us.length + rn;
    const ppl = sum(us.map((x) => x.ppl)) + rp;
    const up = us.filter(isNew).length;
    const nHold = us.filter((x) => holds[x.id] && !isNew(x)).length;
    const when = R.mode === "pick" ? <span className="text-muted">chưa chọn ngày</span> : <span className="text-muted text-xs">{waveOfStart(waves[g - 1])}</span>;
    return (
      <div key={key}>
        <button type="button" aria-expanded={on} onClick={() => set({ open: { ...s.open, [key]: !on }, menu: null })}
          className={`${COLS} items-center w-full min-h-11 py-1.5 border-0 border-t border-line bg-subtle-bg hover:bg-sunken text-left text-sm text-fg cursor-pointer`}>
          <span className="flex items-center gap-2 min-w-0">
            <Ic d={on ? D.down : D.right} s={14} w={2} className="text-muted flex-none" />
            <span className="min-w-0 flex flex-col">
              <span className="text-strong font-medium truncate">{label}</span>
              <small className={`text-xs text-muted ${NUM}`}>{n} đơn vị{up ? ` · ${up} đã nâng ${R.to}` : ""}{nHold ? ` · ${nHold} giữ ở ${R.from}` : ""}</small>
            </span>
          </span>
          {R.mode === "wave" ? <span className={NUM}>Đợt {g}</span> : null}
          <span>{verChip(up === n ? R.to : R.from)}</span>
          <span>{when}</span>
          <span className={`text-right font-medium ${NUM}`}>{nf(ppl)}</span>
          <span />
        </button>
        {on ? (
          <>
            {us.map((x) => unitRow(x, true))}
            {rn ? (
              <div className={`${COLS} items-center min-h-10 py-1.5 border-t border-line bg-subtle-bg text-sm`}>
                <span className="pl-6 flex items-center gap-2 min-w-0">
                  <span className="text-muted">{rn} đơn vị khác</span>
                  <a className="inline-flex items-center gap-1 no-underline hover:underline" href="#/PackManage">Xem trong Quản lý gói<Ic d={D.right} s={13} w={2} /></a>
                </span>
                {R.mode === "wave" ? <span className={NUM}>Đợt {g}</span> : null}
                <span>{verChip(R.from)}</span>
                <span>{when}</span>
                <span className={`text-right ${NUM}`}>{nf(rp)}</span>
                <span />
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    );
  };

  const stageOf = (id) => {
    const r = RO[id];
    if (r.done) return `Xong ${r.done}`;
    if (r.mode === "pick") return `Hạn ${r.due}`;
    const k = r.waves.reduce((a, w, i) => (w.start != null ? i : a), -1);
    return `Đợt ${k + 1}/${r.waves.length}`;
  };

  const thRows = [
    ["Lỗi bản mới cao hơn bản cũ", `quá ${String(th.err).replace(".", ",")} điểm %`, R.cur[0]],
    ["Một lỗi lặp lại", `quá ${th.rep} lần`, R.cur[1]],
    ["Báo lỗi của người dùng", `từ ${th.fb}`, R.cur[2]],
  ];
  const thFields = [
    ["err", "Lỗi bản mới cao hơn bản cũ quá", "điểm %", 0.5],
    ["rep", "Một lỗi lặp quá", "lần", 1],
    ["fb", "Báo lỗi của người dùng từ", "báo lỗi", 1],
  ];
  const thBad = (k) => !(Number(s.draft[k]) > 0);

  const downList = newUnits;
  const nPicked = s.picked.filter((id) => downList.some((x) => x.id === id)).length;
  const nPickedPpl = sum(downList.filter((x) => s.picked.includes(x.id)).map((x) => x.ppl));
  const nextWave = waves[curIdx + 1];
  const filters = [["all", "Tất cả", RUNNING.length + DONE.length], ["run", "Đang chạy", RUNNING.length], ["done", "Đã xong", DONE.length]];

  return (
    <Shell nav={adminNav("rollout")} who={WHO.admin} badge="chip">
      <main className="content">
        <div className="page pb-20">
          <PageHeader
            crumbs={["Quản trị"]}
            title="Triển khai phiên bản"
            meta={<span className={NUM}>Khung chuyển 20:00–06:00</span>}
            tabs={
              <div className="tabs" role="tablist" aria-label="Lọc lần triển khai">
                {filters.map(([k, label, c]) => (
                  <button key={k} className={s.f === k ? "on" : ""} type="button" role="tab" aria-selected={s.f === k} onClick={() => pickF(k)}>
                    {label}<span className="tab-count">{c}</span>
                  </button>
                ))}
              </div>
            }
          />

          <div className="grid grid-cols-[260px_minmax(0,1fr)] gap-5 items-start">
            {/* Cột trái: lần triển khai, lịch chuyển */}
            <div className="flex flex-col min-w-0 -mt-2">
              <nav className="flex flex-col" aria-label="Lần triển khai">
                {list.map(([t, ids]) => (
                  <div key={t} className="flex flex-col gap-0.5">
                    <div className={GROUP}><span className="flex-1">{t}</span><span className={NUM}>{ids.length}</span></div>
                    {ids.map((id) => {
                      const r = RO[id];
                      const on = s.sel === id;
                      const n = countNew(id);
                      const tot = totalOf(id);
                      const pz = s.paused[id];
                      return (
                        <button key={id} type="button" aria-current={on ? "true" : undefined} onClick={() => pick(id)}
                          className={`w-full flex gap-2.5 items-start px-2.5 py-2 rounded-md border-0 text-left cursor-pointer ${on ? "bg-primary-50" : "bg-transparent hover:bg-hover"}`}>
                          <Ic d={r.ic} s={16} className={`flex-none mt-0.5 ${on ? "text-primary" : "text-faint"}`} />
                          <span className="flex-1 min-w-0 flex flex-col">
                            <span className="flex items-baseline gap-2">
                              <b className={`flex-1 min-w-0 truncate text-sm font-medium ${on ? "text-primary" : "text-strong"}`}>{r.pack}</b>
                              {pz ? <span className="chip chip-warn flex-none">Tạm dừng</span> : <span className={`text-xs flex-none ${NUM} ${r.done ? "text-success" : "text-muted"}`}>{stageOf(id)}</span>}
                            </span>
                            <small className={`text-xs text-muted ${NUM}`}>{r.from} → {r.to} · {r.kind}</small>
                            <small className="text-xs text-muted">{MODE[r.mode]}</small>
                            <span className="flex items-center gap-2 mt-1">
                              <span className="flex-1 h-1 rounded-full bg-sunken overflow-hidden">
                                <span className={`block h-full rounded-full ${r.done ? "bg-success" : pz ? "bg-warning-solid" : "bg-primary"}`} style={{ width: `${Math.max(3, (n / tot) * 100)}%` }} />
                              </span>
                              <span className={`text-xs text-muted flex-none ${NUM}`}>{n}/{tot}</span>
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </nav>

              <section className="flex flex-col gap-0.5 mt-3 pt-1 border-t border-line" aria-label="Lịch chuyển">
                <div className={GROUP}><span className="flex-1">Lịch chuyển</span></div>
                {sched.map((x, i) => {
                  const prev = sched[i - 1];
                  const day = x.pz ? "" : hm(x.h).slice(0, 5);
                  const same = prev && !prev.pz && !x.pz && hm(prev.h).slice(0, 5) === day;
                  return (
                    <button key={x.id + x.t} type="button" onClick={() => pick(x.id)}
                      className={`w-full flex gap-2.5 items-start px-2.5 py-1.5 rounded-md border-0 text-left cursor-pointer ${s.sel === x.id ? "bg-subtle-bg" : "bg-transparent"} hover:bg-hover`}>
                      <span className={`w-[52px] flex-none flex flex-col ${NUM}`}>
                        {x.pz ? <span className="chip chip-warn self-start">Dừng</span> : same ? null : <><b className="text-xs font-semibold text-strong">{day === "05/12" ? "Hôm nay" : day}</b><small className="text-xs text-muted">20:00</small></>}
                      </span>
                      <span className="flex-1 min-w-0 flex flex-col">
                        <span className="text-sm text-strong truncate">{x.t}</span>
                        <small className={`text-xs text-muted ${NUM}`}>{x.pz ? "Tạm dừng, chờ tiếp tục" : x.sub}</small>
                      </span>
                    </button>
                  );
                })}
              </section>
            </div>

            {/* Phải: chi tiết lần triển khai, đơn vị */}
            <div className="flex flex-col gap-4 min-w-0">
              <section className={PANEL + " flex flex-col"} aria-label="Chi tiết lần triển khai">
                <div className="flex flex-col gap-0.5 px-4 py-3">
                  <div className="flex gap-3 items-center min-h-8">
                    <h2 className="m-0 flex-1 min-w-0 flex gap-2 items-center flex-wrap text-lg font-semibold text-strong">
                      {R.pack} <span className={`${NUM} inline-flex items-center gap-1.5`}>{R.from}<Ic d={D.arrow} s={14} w={2} className="text-muted" />{R.to}</span>
                      <span className={status[1]}>{status[0]}</span>
                    </h2>
                    {done ? null : (
                      <div className="flex gap-2 items-center flex-none">
                        {paused
                          ? <button className="btn primary" type="button" onClick={togglePause}><Ic d={D.play} s={16} />Tiếp tục</button>
                          : <button className="btn" type="button" onClick={togglePause}><Ic d={D.pause} s={16} />Tạm dừng triển khai</button>}
                        {R.mode === "wave" ? (
                          <button className="btn" type="button" disabled={!!paused || !!s.skip[rid]} onClick={() => set({ dlg: "skip" })}><Ic d={D.skip} s={16} />{s.skip[rid] ? `Đợt ${curIdx + 2} chuyển lúc ${hm(nextStart).slice(6)}` : "Chuyển đợt tiếp ngay"}</button>
                        ) : null}
                        <button className="btn" type="button" disabled={!newUnits.length} onClick={() => openDown()}><Ic d={D.undo} s={16} />Hạ bản…</button>
                      </div>
                    )}
                  </div>
                  <p className={`m-0 text-sm text-muted ${NUM}`}>{R.kind} · {MODE[R.mode]} · {R.meta}</p>
                </div>

                {paused ? (
                  <div className="banner warn mx-4 mb-3" role="status">
                    <Ic d={D.pause} s={16} />
                    <span className="text-fg"><b className="font-medium text-warning">Tạm dừng {paused.at} · Trần Minh Quân.</b> Không chuyển thêm đơn vị; {nNew} đơn vị đã nâng giữ nguyên bản {R.to}.</span>
                  </div>
                ) : null}

                {/* Các đợt, hoặc ngày nâng của các đơn vị */}
                {R.mode === "wave" ? (
                  <div className="border-t border-line">
                    <div className="flex items-baseline gap-2 px-4 pt-3 pb-2">
                      <h3 className={H3}>Các đợt</h3>
                      <span className={`text-xs text-muted ${NUM}`}>Theo dõi {th.watch} giờ mỗi đợt</span>
                    </div>
                    <div className="table-card">
                      <table className="table">
                        <thead>
                          <tr><th className="w-12">Đợt</th><th>Đơn vị</th><th className="w-24 text-right">Quy mô</th><th className="w-28">Bắt đầu</th><th>Trạng thái</th></tr>
                        </thead>
                        <tbody>
                          {waves.map((w) => {
                            const inf = waveInfo(w);
                            const tone = inf.st === "done" ? "text-success" : inf.st === "run" ? "text-primary" : inf.st === "pause" ? "text-warning" : inf.st === "next" ? "text-fg" : "text-muted";
                            return (
                              <tr key={w.i}>
                                <td className="align-top"><StepN st={inf.st} n={w.i + 1} /></td>
                                <td className="align-top">{w.title ? <b className="font-medium text-strong">{w.title}: </b> : null}{w.who}</td>
                                <td className={`align-top text-right whitespace-nowrap ${NUM}`}>
                                  {w.n} đơn vị<small className="block text-xs text-muted">{nf(w.ppl)} người</small>
                                  {w.down ? <small className="block text-xs text-warning">{w.down} đã hạ về {R.from}</small> : null}
                                </td>
                                <td className={`align-top whitespace-nowrap ${NUM} ${inf.st === "next" || inf.st === "wait" ? "text-muted" : ""}`}>{inf.start}</td>
                                <td className="align-top">
                                  <span className={`flex gap-1.5 items-start font-medium whitespace-nowrap ${tone}`}>
                                    <Ic d={inf.st === "done" ? D.check : inf.st === "pause" ? D.pause : D.clock} s={14} w={2.2} className="flex-none mt-0.5" />{inf.text}
                                  </span>
                                  {inf.st === "run" ? (
                                    <span className="block mt-1.5 ml-5 h-1 rounded-full bg-sunken overflow-hidden"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.min(100, inf.pct * 100)}%` }} /></span>
                                  ) : null}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : R.mode === "pick" ? (
                  (() => {
                    const nAppt = units.filter((x) => x.w === "appt" && !isNew(x)).length;
                    const nUp = nNew;
                    const nNone = total - nUp - nAppt;
                    return (
                      <div className="px-4 py-3 border-t border-line flex flex-col gap-2.5">
                        <div className="flex items-baseline gap-2">
                          <h3 className={H3}>Ngày nâng của các đơn vị</h3>
                          <span className={`text-xs text-muted ${NUM}`}>Hạn chuyển {R.due} · còn {R.dueLeft} ngày</span>
                        </div>
                        <div className="flex h-2 rounded-full overflow-hidden bg-sunken gap-0.5">
                          <span className="bg-success" style={{ width: `${(nUp / total) * 100}%` }} />
                          <span className="bg-primary/60" style={{ width: `${(nAppt / total) * 100}%` }} />
                        </div>
                        <div className="flex gap-5 items-center text-sm flex-wrap">
                          <span className="inline-flex gap-2 items-center"><i className="w-2.5 h-2.5 rounded-sm bg-success" />Đã nâng <b className={`font-semibold text-strong ${NUM}`}>{nUp}</b></span>
                          <span className="inline-flex gap-2 items-center"><i className="w-2.5 h-2.5 rounded-sm bg-primary/60" />Đã hẹn ngày <b className={`font-semibold text-strong ${NUM}`}>{nAppt}</b></span>
                          <span className="inline-flex gap-2 items-center"><i className="w-2.5 h-2.5 rounded-sm bg-sunken ring-1 ring-inset ring-line-strong" />Chưa chọn ngày <b className={`font-semibold text-strong ${NUM}`}>{nNone}</b><span className={`text-muted ${NUM}`}>(tự nâng đêm {R.due})</span></span>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="px-4 py-3 border-t border-line flex flex-col gap-2.5">
                    <h3 className={H3}>Tự động ban đêm</h3>
                    <div className="flex items-center gap-3">
                      <span className="flex-1 h-2 rounded-full bg-success" />
                      <span className={`text-sm text-fg ${NUM}`}><b className="font-semibold text-strong">{R.total}/{R.total}</b> đơn vị · {nf(R.ppl)} người · xong {R.done}</span>
                    </div>
                  </div>
                )}

                {/* So sánh, ngưỡng, dữ liệu · thay đổi, phiên bản, nhật ký */}
                <div className="grid grid-cols-[minmax(0,1fr)_272px] border-t border-line">
                  <div className="p-4 flex flex-col gap-5 min-w-0">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-baseline gap-2">
                        <h3 className={H3}>So bản mới với bản cũ</h3>
                        <span className={`text-xs text-muted ${NUM}`}>{R.cmp.since}</span>
                      </div>
                      <table className="table">
                        <thead>
                          <tr><th>Chỉ số</th><th className="w-28 text-right">{verChip(R.to)}</th><th className="w-28 text-right">{verChip(R.from)}</th></tr>
                        </thead>
                        <tbody>
                          {[["Đơn vị · người dùng", `${nNew} · ${nf(pNew)}`, "", `${nOld} · ${nf(pOld)}`], ...R.cmp.rows].map(([k, a, as, b, bs]) => (
                            <tr key={k}>
                              <td className="align-top">{k}</td>
                              <td className="align-top text-right">
                                <b className={`block font-semibold text-strong ${NUM}`}>{a}</b>
                                {as ? <small className={`block text-xs ${as.startsWith("−") ? "text-success" : "text-muted"} ${NUM}`}>{as}</small> : null}
                              </td>
                              <td className="align-top text-right">
                                <span className={`block text-fg ${NUM}`}>{b}</span>
                                {bs ? <small className={`block text-xs text-muted ${NUM}`}>{bs}</small> : null}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {R.cmp.foot ? <span className={`text-xs text-muted ${NUM}`}>{R.cmp.foot}</span> : null}
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className={H3}>Ngưỡng tự dừng</h3>
                        <span className="chip chip-ok">{done ? "Không vượt ngưỡng" : "Trong ngưỡng"}</span>
                        <span className="grow" />
                        {done ? null : <button className="btn sm" type="button" onClick={() => set({ dlg: "th", draft: { ...th } })}><Ic d={D.sliders} s={14} />Sửa ngưỡng</button>}
                      </div>
                      <table className="table">
                        <thead>
                          <tr><th>Ngưỡng</th><th className="w-32">Tự dừng khi</th><th className="w-28 text-right">Hiện tại</th></tr>
                        </thead>
                        <tbody>
                          {thRows.map(([t, lim, v]) => (
                            <tr key={t}>
                              <td>{t}</td>
                              <td className={NUM}>{lim}</td>
                              <td className={`text-right ${NUM}`}><span className="inline-flex gap-1.5 items-center"><Ic d={D.check} s={13} w={2.4} className="text-success" />{v}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-baseline gap-2">
                        <h3 className={H3}>Dữ liệu</h3>
                        <span className="text-xs text-muted">{R.data.note}</span>
                      </div>
                      {R.data.steps.length ? (
                        <ol className="list-none m-0 p-0 flex flex-col border-t border-line">
                          {R.data.steps.map(([st, t, d, meta], i) => (
                            <li key={t} className="flex gap-2.5 items-start py-2.5 border-b border-line">
                              <StepN st={st === "done" ? "done" : st === "run" ? "run" : "wait"} n={i + 1} />
                              <span className="flex-1 min-w-0 flex flex-col">
                                <span className="flex items-center gap-2">
                                  <b className="text-sm font-medium text-strong">{t}</b>
                                  <span className={`chip ${st === "done" ? "chip-ok" : st === "run" ? "chip-info" : "chip-plain"}`}>{st === "done" ? "Xong" : st === "run" ? "Đang chạy" : "Chờ"}</span>
                                </span>
                                <span className="text-sm text-fg">{d}</span>
                                <span className={`text-xs text-muted ${NUM}`}>{meta}</span>
                              </span>
                            </li>
                          ))}
                        </ol>
                      ) : null}
                    </div>
                  </div>

                  {/* Cột phải: thay đổi, phiên bản của gói, nhật ký */}
                  <aside className="p-4 flex flex-col gap-4 border-l border-line min-w-0">
                    <div className="flex flex-col gap-1.5">
                      <h3 className={H3}>Thay đổi ở {R.to}</h3>
                      <ul className="list-none m-0 p-0 flex flex-col gap-1">
                        {R.notes.map((t) => (
                          <li key={t} className="flex gap-2 items-start text-sm text-fg"><span className="w-1 h-1 rounded-full bg-faint mt-2 flex-none" />{t}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex flex-col gap-1.5 pt-4 border-t border-line">
                      <h3 className={H3}>Phiên bản của gói</h3>
                      <ul className="list-none m-0 p-0 flex flex-col">
                        {R.vers.map(([k, st, cls, note]) => {
                          const v = k === "new" ? R.to : R.from;
                          const n = k === "new" ? nNew : done ? 0 : nOld;
                          return (
                            <li key={k} className="flex flex-col gap-0.5 py-2 border-t border-line first:border-t-0 first:pt-0">
                              <span className="flex items-center gap-2">
                                <b className={`text-sm font-semibold text-strong ${NUM}`}>{v}</b>
                                <span className={cls}>{st}</span>
                                <span className="grow" />
                                <span className={`text-xs text-fg ${NUM}`}>{n} đơn vị</span>
                              </span>
                              <span className={`text-xs text-muted ${NUM}`}>{note}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                    <div className="flex flex-col gap-2 pt-4 border-t border-line">
                      <h3 className={H3}>Nhật ký</h3>
                      <ul className="list-none m-0 p-0 flex flex-col">
                        {logs.map(([at, t], i) => (
                          <li key={i} className="relative flex gap-3 items-start pb-2.5 last:pb-0">
                            {i < logs.length - 1 ? <span className="absolute left-[3.5px] top-3 bottom-0 w-px bg-line" /> : null}
                            <span className={`relative w-2 h-2 mt-1.5 rounded-full flex-none ${i < (s.logs[rid] || []).length ? "bg-primary" : "bg-line-strong"}`} />
                            <span className="flex-1 min-w-0 text-sm">
                              <span className={`block text-xs text-muted ${NUM}`}>{at}</span>
                              <span className="block text-fg">{t}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </aside>
                </div>
              </section>

              {/* Đơn vị */}
              {done ? null : (
                <section className={PANEL + " flex flex-col"} aria-label="Phiên bản theo đơn vị">
                  <div className="flex items-center gap-2 px-4 py-2.5">
                    <h3 className={H3}>Đơn vị</h3>
                    <span className={`flex-1 min-w-0 text-xs text-muted ${NUM}`}>{nNew}/{total} đơn vị ở {R.to} · {nf(pNew)}/{nf(totalPpl)} người</span>
                    {R.mode === "pick" ? (
                      s.told[rid]
                        ? <span className="inline-flex gap-1.5 items-center px-2 text-sm text-success"><Ic d={D.check} s={14} w={2.2} />Đã nhắc {s.told[rid]}</span>
                        : <button className="btn sm" type="button" onClick={remind}><Ic d={D.bell} s={14} />Nhắc đơn vị chưa chọn ngày</button>
                    ) : null}
                    <a className="btn ghost sm no-underline" href="#/PackManage">Mở trong Quản lý gói<Ic d={D.right} s={14} w={2} /></a>
                  </div>
                  <div className={`${COLS} items-end py-1.5 bg-subtle-bg border-t border-line text-xs font-medium text-muted`} aria-hidden="true">
                    <span>Đơn vị</span>
                    {R.mode === "wave" ? <span>Đợt</span> : null}
                    <span>Phiên bản</span>
                    <span>{R.mode === "pick" ? "Ngày nâng" : "Đổi lúc"}</span>
                    <span className="text-right">Người dùng 30 ngày</span>
                    <span />
                  </div>
                  {R.mode === "wave" ? (
                    waves.map((w) => (R.group[w.i + 1] ? groupRow(w.i + 1, R.group[w.i + 1]) : w.us.map((x) => unitRow(x))))
                  ) : (
                    PICK_GROUPS.map(([g, label]) => {
                      const us = units.filter((x) => x.w === g);
                      const n = us.length + restOf(g)[0];
                      return (
                        <div key={g}>
                          <div className={TGROUP}><span>{label}</span><span className={NUM}>{n}</span></div>
                          {R.group[g] ? groupRow(g, R.group[g]) : us.map((x) => unitRow(x))}
                        </div>
                      );
                    })
                  )}
                  <div className={`${COLS} items-center py-2.5 border-t border-line bg-subtle-bg rounded-b-lg text-sm`}>
                    <span className="font-semibold text-strong">Cộng {total} đơn vị</span>
                    {R.mode === "wave" ? <span /> : null}
                    <span className={`col-span-2 text-muted ${NUM}`}>{R.to}: {nNew} · {R.from}: {nOld}</span>
                    <span className={`text-right font-semibold text-strong ${NUM}`}>{nf(totalPpl)}</span>
                    <span />
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </main>

      {s.menu ? <div className="fixed inset-0 z-30" onClick={() => set({ menu: null, sub: false })} /> : null}

      {nextWave ? (
        <ConfirmDialog open={s.dlg === "skip"} title={`Chuyển đợt ${curIdx + 2} ngay?`} confirm="Chuyển đợt tiếp" onConfirm={skipWave} onClose={() => set({ dlg: null })}>
          <p className={`m-0 ${NUM}`}>Bỏ phần theo dõi còn lại của đợt {curIdx + 1}. {nextWave.n} đơn vị ({nf(nextWave.ppl)} người) lên {R.to} lúc {hm(nextWindow(NOW_H))}.</p>
        </ConfirmDialog>
      ) : null}

      {s.dlg === "down" ? (
        <Modal title={`Hạ bản ${R.pack}`} width={540} onClose={() => set({ dlg: null })}
          footer={<><button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button><button className="btn primary" type="button" disabled={!nPicked || !s.why.trim()} onClick={doDown}><Ic d={D.undo} s={16} />Hạ {nPicked} đơn vị về {R.from}</button></>}>
          <div className="af">
            <div className="flex items-baseline gap-2">
              <span className="af-label flex-1">Đơn vị</span>
              <span className={`text-xs text-muted ${NUM}`}>{nPicked}/{downList.length} đơn vị · {nf(nPickedPpl)} người</span>
            </div>
            <div className="border border-line rounded-md overflow-hidden">
              <button type="button" role="checkbox" aria-checked={nPicked === downList.length ? true : nPicked ? "mixed" : false} onClick={() => set({ picked: nPicked === downList.length ? [] : downList.map((x) => x.id) })}
                className="w-full flex gap-2.5 items-center px-3 py-2 border-0 bg-subtle-bg text-left cursor-pointer text-sm font-medium text-fg">
                <Box on={nPicked === downList.length} part={nPicked > 0} />Mọi đơn vị đang ở {R.to}
              </button>
              <ul className="list-none m-0 p-0 max-h-[232px] overflow-auto">
                {downList.map((x) => {
                  const on = s.picked.includes(x.id);
                  return (
                    <li key={x.id} className="border-t border-line">
                      <button type="button" role="checkbox" aria-checked={on} onClick={() => set({ picked: on ? s.picked.filter((k) => k !== x.id) : [...s.picked, x.id] })}
                        className={`w-full flex gap-2.5 items-center py-2 pr-3 border-0 bg-transparent text-left cursor-pointer text-sm hover:bg-subtle-bg ${x.parent ? "pl-8" : "pl-3"}`}>
                        <Box on={on} />
                        <span className="flex-1 min-w-0 truncate text-fg">{x.name}</span>
                        <span className={`text-xs text-muted flex-none ${NUM}`}>{R.mode === "wave" ? `Đợt ${x.w} · ` : ""}{x.ppl} người</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <label className="af">
            <span className="af-label">Lý do<span className="req-star"> *</span></span>
            <textarea className="input text-sm py-2 h-auto" rows={2} placeholder="Quản trị các đơn vị được hạ thấy lý do này" value={s.why} onChange={(e) => set({ why: e.target.value })} />
          </label>
          <p className="m-0 text-sm text-fg">Đơn vị về {R.from} từ lần mở trang kế tiếp. {R.keep}</p>
          {paused || R.mode === "night" ? null : (
            <button type="button" role="checkbox" aria-checked={s.alsoPause} onClick={() => set({ alsoPause: !s.alsoPause })}
              className="flex gap-2.5 items-center p-0 border-0 bg-transparent text-left cursor-pointer text-sm text-fg">
              <Box on={s.alsoPause} />Tạm dừng triển khai, không chuyển thêm đơn vị
            </button>
          )}
        </Modal>
      ) : null}

      {s.dlg === "th" ? (
        <Modal title="Sửa ngưỡng tự dừng" width={500} onClose={() => set({ dlg: null })}
          footer={<><button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button><button className="btn primary" type="button" disabled={["err", "rep", "fb"].some(thBad)} onClick={saveTh}>Lưu</button></>}>
          <p className={`m-0 text-sm text-muted ${NUM}`}>{R.pack} {R.from} → {R.to} · áp dụng cho các đợt chưa xong</p>
          <div className="flex flex-col">
            {thFields.map(([k, t, unit, step]) => (
              <div key={k} className="flex flex-col gap-1 py-2 border-t border-line first:border-t-0">
                <label className="flex gap-3 items-center">
                  <span className="flex-1 text-sm text-fg">{t}</span>
                  <input className={`input w-20 text-right text-sm ${NUM}`} type="number" min={step} step={step} value={s.draft[k]} aria-invalid={thBad(k)}
                    onChange={(e) => set({ draft: { ...s.draft, [k]: e.target.value === "" ? "" : Number(e.target.value) } })} />
                  <span className="w-14 text-sm text-muted">{unit}</span>
                </label>
                {thBad(k) ? <p className="af-err text-error text-right pr-[68px]">Nhập số lớn hơn 0.</p> : null}
              </div>
            ))}
          </div>
          <div className="af">
            <span className="af-label" id="th-watch">Theo dõi mỗi đợt</span>
            <div className="segmented w-[300px]" role="radiogroup" aria-labelledby="th-watch">
              {[24, 48, 72].map((h) => (
                <button key={h} type="button" role="radio" aria-checked={s.draft.watch === h} className={s.draft.watch === h ? "on" : ""} onClick={() => set({ draft: { ...s.draft, watch: h } })}>{h} giờ</button>
              ))}
            </div>
          </div>
        </Modal>
      ) : null}

      {s.toast ? <Toast key={s.toast} ms={6000} onDone={() => set({ toast: "" })}>{s.toast}</Toast> : null}

      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <Ic d={D.chat} />
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
