import { useEffect } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { adminNav, WHO } from "../shared/nav.js";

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
    <span className={`w-4.5 h-4.5 rounded-[5px] border-[1.5px] inline-flex items-center justify-center flex-none ${on || part ? "bg-primary border-primary text-white" : "bg-white border-[#c3c8d1] text-transparent"}`}>
      <Ic d={part && !on ? "M7 12h10" : D.check} s={12} w={2.6} />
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
const SEC = "border border-line rounded-2xl bg-white [box-shadow:var(--shadow-card)]";
const H3 = "m-0 text-[15px] font-semibold text-strong";
const H4 = "m-0 text-[13.5px] font-semibold text-strong";
const NUM = "tabular-nums";
const ICB = "w-8 h-8 rounded-lg inline-flex items-center justify-center flex-none";
const GROUP = "flex items-center gap-2 px-4 pt-3.5 pb-1.5 text-[11.5px] font-semibold text-[#8a909b] uppercase tracking-[.04em]";
const TGROUP = "flex items-center gap-2 px-5 pt-3 pb-1.5 border-t border-t-line text-[11.5px] font-semibold text-[#8a909b] uppercase tracking-[.04em]";
const COLS_W = "grid grid-cols-[minmax(0,1fr)_88px_104px_208px_120px_36px] gap-4 px-5";
const COLS_P = "grid grid-cols-[minmax(0,1fr)_104px_296px_120px_36px] gap-4 px-5";
const MENU = "absolute right-0 top-[calc(100%+4px)] z-40 w-[260px] p-1 rounded-xl border border-line bg-white [box-shadow:var(--elevation-popover)] flex flex-col";
const MI = "flex gap-2.5 items-center w-full min-h-9 px-2.5 py-1.5 rounded-lg border-0 bg-transparent text-left [font:inherit] text-[13.5px] text-fg cursor-pointer hover:bg-hover disabled:text-muted disabled:cursor-not-allowed disabled:hover:bg-transparent";

function Dialog({ title, sub, icon, w = "w-[540px]", children, onClose }) {
  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div className={`dlg ${w} max-w-full`} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          {icon ? <span className="w-9 h-9 rounded-[10px] inline-flex items-center justify-center flex-none bg-[#e8edf8] text-primary"><Ic d={icon} s={18} /></span> : null}
          <div className="flex-1 min-w-0 flex flex-col gap-0.5 pt-px">
            <h3>{title}</h3>
            {sub ? <span className="text-[12.5px] text-muted">{sub}</span> : null}
          </div>
          <button className="btn ghost sm px-1.5 -mr-1.5 -mt-1" type="button" aria-label="Đóng" onClick={onClose}><Ic d={D.x} s={16} /></button>
        </div>
        {children}
      </div>
    </div>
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
  useEffect(() => {
    if (!s.toast) return undefined;
    const t = setTimeout(() => set({ toast: "" }), 6000);
    return () => clearTimeout(t);
  }, [s.toast, set]);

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
    if (w.i < curIdx) return { st: "done", text: "Xong, trong ngưỡng", sub: `Bắt đầu ${hm(w.start)} · theo dõi ${w.watch} giờ` };
    if (w.i === curIdx) {
      const base = `Bắt đầu ${hm(w.start)} · theo dõi ${th.watch} giờ`;
      if (paused) return { st: "pause", text: "Tạm dừng, không chuyển thêm", sub: base };
      if (s.skip[rid]) return { st: "done", text: "Bỏ phần theo dõi còn lại", sub: base };
      if (watchLeft <= 0) return { st: "done", text: `Đủ ${th.watch} giờ theo dõi, trong ngưỡng`, sub: base };
      return { st: "run", text: `Đang theo dõi, còn ${span(watchLeft)}`, sub: base, pct: (NOW_H - w.start) / th.watch };
    }
    if (w.i === curIdx + 1) {
      if (paused) return { st: "wait", text: "Chờ tiếp tục triển khai", sub: "Chưa bắt đầu" };
      return { st: "next", text: s.skip[rid] ? `Chuyển lúc ${hm(nextStart)}` : `Tự bắt đầu ${hm(nextStart)} nếu trong ngưỡng`, sub: "Chưa bắt đầu" };
    }
    return { st: "wait", text: paused ? "Chờ tiếp tục triển khai" : `Dự kiến ${hm(nextWindow(nextStart + th.watch))}`, sub: `Sau đợt ${w.i} và ${th.watch} giờ theo dõi` };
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
    set((p) => ({ skip: { ...p.skip, [rid]: true }, toast: `Đợt ${curIdx + 2} sẽ chuyển trong khung 20:00–06:00 gần nhất, lúc ${hm(nextWindow(NOW_H))}.` }));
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

  /* Một dòng đơn vị trong bảng */
  const unitRow = (x, inGroup) => {
    const nw = isNew(x);
    const o = ov[x.id];
    const hd = holds[x.id];
    const menuOn = s.menu === x.id;
    let when;
    if (R.mode === "pick") {
      when = nw
        ? <span className="inline-flex gap-1.5 items-center text-success"><Ic d={D.check} s={14} w={2.2} /><span className="text-fg">{o ? `${o.how.toLowerCase()} ${o.at.slice(0, 5)}` : `đã nâng ${x.at.slice(0, 5)}`}</span></span>
        : hd ? <span className="chip chip-warn">Giữ đến {hd.slice(0, 5)}</span>
          : o ? <span className="inline-flex gap-1.5 items-center text-warning"><Ic d={D.undo} s={14} />hạ bản {o.at.slice(0, 5)}</span>
            : x.appt ? <span className="inline-flex gap-1.5 items-center text-primary"><Ic d={D.cal} s={14} /><span className="text-fg">hẹn {x.appt}</span></span>
              : <span className="text-muted">chưa chọn ngày</span>;
    } else {
      when = o
        ? <span className="flex flex-col leading-[1.35]"><span className={NUM}>{o.at}</span><small className={`text-[11.5px] ${o.v === "old" ? "text-warning" : "text-muted"}`}>{o.how}</small></span>
        : nw ? <span className="flex flex-col leading-[1.35]"><span className={NUM}>{x.at}</span>{x.parent ? <small className="text-[11.5px]">kế thừa</small> : null}</span>
          : hd ? <span className="chip chip-warn">Giữ đến {hd.slice(0, 5)}</span>
            : <span className="text-muted text-[12.5px]">{waveOfStart(waves[x.w - 1])}</span>;
    }
    return (
      <div key={x.id} className={`${R.mode === "pick" ? COLS_P : COLS_W} items-center min-h-11 py-1.5 border-t border-t-line text-[13.5px] ${inGroup ? "bg-[#fbfbfc]" : ""}`} role="row">
        <span className={`flex items-center gap-2 min-w-0 ${x.parent ? "pl-5" : ""} ${inGroup ? "pl-7" : ""} ${inGroup && x.parent ? "pl-12" : ""}`}>
          {x.parent ? <span className="w-2.5 h-3 -mt-2 border-l-[1.5px] border-b-[1.5px] border-line-strong rounded-bl-[4px] flex-none" /> : null}
          <span className="min-w-0 leading-[1.35]">
            <span className="block truncate text-strong font-medium">{x.name}</span>
            {x.parent ? <small className="block text-[11.5px] truncate">Kế thừa từ {x.parent}</small> : null}
          </span>
        </span>
        {R.mode === "wave" ? <span className={`text-[13px] ${NUM}`}>Đợt {x.w}</span> : null}
        <span>{verChip(nw ? R.to : R.from)}</span>
        <span className="text-[13px] min-w-0">{when}</span>
        <span className={`text-right ${NUM}`}>{x.ppl}</span>
        <span className="relative flex justify-end">
          {done ? null : (
            <button className={`w-8 h-8 rounded-lg border-0 inline-flex items-center justify-center cursor-pointer text-muted hover:bg-hover hover:text-fg ${menuOn ? "bg-hover text-fg" : "bg-transparent"}`} type="button" aria-label={`Thao tác với ${x.name}`} aria-haspopup="menu" aria-expanded={menuOn}
              onClick={() => set({ menu: menuOn ? null : x.id, sub: false })}>
              <Ic d={D.more} s={18} w={3} />
            </button>
          )}
          {menuOn ? (
            <div className={MENU} role="menu" aria-label={`Thao tác với ${x.name}`}>
              <div className="px-2.5 pt-1.5 pb-1.5 mb-0.5 border-b border-b-line leading-[1.35]">
                <b className="block text-[13px] font-semibold text-strong truncate">{x.name}</b>
                <small className={`text-[12px] ${NUM}`}>Đang ở {nw ? R.to : R.from}{hd ? ` · giữ đến ${hd}` : ""}</small>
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
                <div className="flex flex-col ml-[30px] mb-1 border-l border-l-line pl-1">
                  {holdDays.map((d, i) => (
                    <button key={d} className={MI + " min-h-8 text-[13px]"} type="button" role="menuitem" onClick={() => holdTo(x, d)}>
                      <span className={`flex-1 ${NUM}`}>{d}</span>{i === holdDays.length - 1 ? <span className="text-[11.5px] text-muted">hạn chuyển</span> : null}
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
    const when = R.mode === "pick" ? <span className="text-muted">chưa chọn ngày</span> : <span className="text-muted text-[12.5px]">{waveOfStart(waves[g - 1])}</span>;
    return (
      <div key={key}>
        <button type="button" aria-expanded={on} onClick={() => set({ open: { ...s.open, [key]: !on }, menu: null })}
          className={`${R.mode === "pick" ? COLS_P : COLS_W} items-center w-full min-h-13 py-2 border-0 border-t border-t-line bg-[#fbfbfc] hover:bg-[#f5f6f8] text-left [font:inherit] text-[13.5px] text-fg cursor-pointer`}>
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="w-6 h-6 rounded-md bg-white border border-line-strong text-muted inline-flex items-center justify-center flex-none"><Ic d={on ? D.down : D.right} s={14} w={2} /></span>
            <span className="min-w-0 leading-[1.35]">
              <span className="block text-strong font-semibold">{label}</span>
              <small className={`block text-[11.5px] ${NUM}`}>{n} đơn vị{up ? ` · ${up} đã nâng ${R.to}` : ""}{nHold ? ` · ${nHold} giữ ở ${R.from}` : ""}</small>
            </span>
          </span>
          {R.mode === "wave" ? <span className={`text-[13px] ${NUM}`}>Đợt {g}</span> : null}
          <span>{verChip(up === n ? R.to : R.from)}</span>
          <span className="text-[13px]">{when}</span>
          <span className={`text-right font-medium ${NUM}`}>{nf(ppl)}</span>
          <span />
        </button>
        {on ? (
          <>
            {us.map((x) => unitRow(x, true))}
            {rn ? (
              <div className={`${R.mode === "pick" ? COLS_P : COLS_W} items-center min-h-11 py-1.5 border-t border-t-line bg-[#fbfbfc] text-[13px]`}>
                <span className="pl-7 flex items-center gap-2 min-w-0">
                  <span className="text-muted">{rn} đơn vị khác</span>
                  <a className="link text-[13px] min-h-0 inline-flex items-center gap-1 no-underline hover:underline" href="#/PackManage">Xem trong Quản lý gói<Ic d={D.right} s={13} w={2} /></a>
                </span>
                {R.mode === "wave" ? <span className={`text-[13px] ${NUM}`}>Đợt {g}</span> : null}
                <span>{verChip(R.from)}</span>
                <span className="text-[13px]">{when}</span>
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
    [`Lỗi của bản mới cao hơn bản cũ quá ${String(th.err).replace(".", ",")} điểm %`, R.cur[0]],
    [`Một lỗi lặp quá ${th.rep} lần`, R.cur[1]],
    [`Từ ${th.fb} báo lỗi của người dùng`, R.cur[2]],
  ];

  const downList = newUnits;
  const nPicked = s.picked.filter((id) => downList.some((x) => x.id === id)).length;
  const nPickedPpl = sum(downList.filter((x) => s.picked.includes(x.id)).map((x) => x.ppl));

  return (
    <Shell nav={adminNav("rollout")} who={WHO.admin} badge="chip">
      <main className="content">
        <div className="page gap-4.5 pb-20">
          <header className="page-head items-start">
            <div className="min-w-0">
              <p className="eyebrow">Quản trị › Triển khai phiên bản</p>
              <h1>Triển khai phiên bản</h1>
              <p className="sub mt-0.5">Bản mới có hiệu lực ở lần mở trang kế tiếp. Chỉ chuyển đơn vị trong khung 20:00–06:00.</p>
            </div>
            <span className="grow" />
            <div className="segmented inline-grid grid-cols-none [grid-auto-flow:column] [grid-auto-columns:max-content] mt-3" role="tablist" aria-label="Lọc lần triển khai">
              {[["all", "Tất cả", RUNNING.length + DONE.length], ["run", "Đang chạy", RUNNING.length], ["done", "Đã xong", DONE.length]].map(([k, label, c]) => (
                <button key={k} className={`${s.f === k ? "on" : ""} px-3.5`} type="button" role="tab" aria-selected={s.f === k} onClick={() => pickF(k)}>
                  {label}
                  <span className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11.5px] font-semibold ${NUM} ${s.f === k ? "bg-[#e8edf8] text-primary" : "bg-[#e6e8ec] text-muted"}`}>{c}</span>
                </button>
              ))}
            </div>
          </header>

          <div className="grid grid-cols-[284px_minmax(0,1fr)] gap-4 items-start">
            {/* Cột trái: lần triển khai, lịch chuyển */}
            <div className="flex flex-col gap-4 min-w-0">
            <aside className={SEC + " pb-2 overflow-hidden"} aria-label="Lần triển khai">
              {list.map(([t, ids]) => (
                <div key={t}>
                  <div className={GROUP}><span className="flex-1">{t}</span><span className={NUM}>{ids.length}</span></div>
                  <ul className="list-none m-0 p-0">
                    {ids.map((id) => {
                      const r = RO[id];
                      const on = s.sel === id;
                      const n = countNew(id);
                      const tot = totalOf(id);
                      const pz = s.paused[id];
                      return (
                        <li key={id} className="relative">
                          {on ? <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary" /> : null}
                          <button type="button" aria-pressed={on} onClick={() => pick(id)}
                            className={`w-full flex gap-3 items-start px-4 py-3 border-0 text-left cursor-pointer [font:inherit] ${on ? "bg-[#f2f5fc]" : "bg-white hover:bg-[#fbfbfc]"}`}>
                            <span className={`${ICB} mt-0.5 ${r.done ? "bg-success-bg text-success" : "bg-[#e8edf8] text-primary"}`}><Ic d={r.ic} s={16} /></span>
                            <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                              <span className="flex items-baseline gap-2">
                                <b className="flex-1 min-w-0 truncate text-[13.5px] font-semibold text-strong leading-[1.35]">{r.pack}</b>
                                {pz ? <span className="chip chip-warn text-[11px] py-0 flex-none">Tạm dừng</span> : <span className={`text-[12px] flex-none ${NUM} ${r.done ? "text-success" : "text-muted"}`}>{stageOf(id)}</span>}
                              </span>
                              <small className={`text-[12px] leading-[1.4] ${NUM}`}>{r.from} → {r.to} · {r.kind}</small>
                              <small className="text-[12px] leading-[1.4] inline-flex gap-1.5 items-center"><Ic d={r.mode === "wave" ? D.layers : r.mode === "pick" ? D.cal : D.moon} s={12} className="flex-none" />{MODE[r.mode]}</small>
                              <span className="flex items-center gap-2.5 mt-1.5">
                                <span className="flex-1 h-1.5 rounded-full bg-[#eceef2] overflow-hidden">
                                  <span className={`block h-full rounded-full ${r.done ? "bg-success" : pz ? "bg-[#f2a600]" : "bg-primary"}`} style={{ width: `${Math.max(3, (n / tot) * 100)}%` }} />
                                </span>
                                <span className={`text-[12px] text-fg flex-none ${NUM}`}>{n}/{tot}{r.done ? "" : " đơn vị"}</span>
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </aside>

            <section className={SEC + " pb-2 overflow-hidden"} aria-label="Lịch chuyển">
              <div className="flex flex-col gap-0.5 px-4 pt-3.5 pb-2">
                <h3 className={H4}>Lịch chuyển</h3>
                <span className="text-[12px] text-muted">Đơn vị đổi bản trong khung 20:00–06:00</span>
              </div>
              <ul className="list-none m-0 p-0">
                {sched.map((x, i) => {
                  const prev = sched[i - 1];
                  const day = x.pz ? "" : hm(x.h).slice(0, 5);
                  const same = prev && !prev.pz && !x.pz && hm(prev.h).slice(0, 5) === day;
                  return (
                    <li key={x.id + x.t}>
                      <button type="button" onClick={() => pick(x.id)}
                        className={`w-full flex gap-3 items-start px-4 py-2 border-0 text-left cursor-pointer [font:inherit] ${s.sel === x.id ? "bg-[#f7f9fd]" : "bg-white"} hover:bg-[#f2f5fc]`}>
                        <span className={`w-[54px] flex-none flex flex-col leading-[1.35] ${NUM}`}>
                          {x.pz ? <span className="chip chip-warn text-[10.5px] px-1.5 py-0 self-start">Dừng</span> : same ? null : <><b className="text-[12.5px] font-semibold text-strong">{day === "05/12" ? "Hôm nay" : day}</b><small className="text-[11.5px]">20:00</small></>}
                        </span>
                        <span className="flex-1 min-w-0 leading-[1.4]">
                          <span className="block text-[13px] text-strong font-medium truncate">{x.t}</span>
                          <small className={`block text-[12px] ${NUM}`}>{x.pz ? "Tạm dừng, chờ tiếp tục" : x.sub}</small>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
            </div>

            {/* Giữa: chi tiết lần triển khai */}
            <div className="flex flex-col gap-4 min-w-0">
              <section className={SEC + " flex flex-col min-w-0"} aria-label="Chi tiết lần triển khai">
                <div className="flex gap-3.5 items-start px-5 pt-5 pb-4">
                  <span className={`w-11 h-11 rounded-xl inline-flex items-center justify-center flex-none ${done ? "bg-success-bg text-success" : "bg-[#e8edf8] text-primary"}`}><Ic d={R.ic} s={22} /></span>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <h2 className="m-0 flex gap-2 items-center flex-wrap text-[19px] font-bold text-strong leading-[1.3]">
                      {R.pack} <span className={`${NUM} inline-flex items-center gap-1.5`}>{R.from}<Ic d={D.arrow} s={16} w={2} className="text-muted" />{R.to}</span>
                      <span className={`chip ${R.kind === "Bản lớn" ? "chip-warn" : "chip-plain"} text-[12px]`}>{R.kind}</span>
                      <span className="chip chip-plain text-[12px]">{MODE[R.mode]}</span>
                      <span className={status[1] + " text-[12px]"}>{status[0]}</span>
                    </h2>
                    <p className="m-0 text-[13px] text-muted leading-[1.5]">{R.meta}</p>
                    <div className="mt-2 flex flex-col gap-1">
                      <span className="text-[12.5px] font-medium text-muted">Thay đổi ở {R.to}</span>
                      <ul className="list-none m-0 p-0 flex flex-col gap-0.5">
                        {R.notes.map((t) => (
                          <li key={t} className="flex gap-2 items-start text-[13.5px] text-fg leading-[1.5]"><span className="w-1.5 h-1.5 rounded-full bg-[#9aa3b2] mt-2 flex-none" />{t}</li>
                        ))}
                      </ul>
                    </div>
                    {done ? null : (
                      <div className="flex gap-2 items-center flex-wrap mt-3.5">
                        {paused
                          ? <button className="btn primary" type="button" onClick={togglePause}><Ic d={D.play} s={16} />Tiếp tục</button>
                          : <button className="btn" type="button" onClick={togglePause}><Ic d={D.pause} s={16} />Tạm dừng triển khai</button>}
                        {R.mode === "wave" ? (
                          <button className="btn" type="button" disabled={!!paused || !!s.skip[rid]} onClick={skipWave}><Ic d={D.skip} s={16} />{s.skip[rid] ? `Đợt ${curIdx + 2} chuyển lúc ${hm(nextStart).slice(6)}` : "Chuyển đợt tiếp ngay"}</button>
                        ) : null}
                        <button className="btn" type="button" disabled={!newUnits.length} onClick={() => openDown()}><Ic d={D.undo} s={16} />Hạ bản…</button>
                      </div>
                    )}
                  </div>
                </div>

                {paused ? (
                  <div className="mx-5 mb-4 flex gap-2.5 items-start px-3.5 py-3 rounded-xl bg-warning-bg border border-warning-line">
                    <Ic d={D.pause} s={16} className="text-warning flex-none mt-0.5" />
                    <span className="flex-1 text-[13.5px] text-fg leading-[1.5]">
                      <b className="font-semibold text-warning">Tạm dừng {paused.at} · Trần Minh Quân.</b> Không chuyển thêm đơn vị; {nNew} đơn vị đã nâng giữ nguyên bản {R.to}.
                    </span>
                  </div>
                ) : done ? (
                  <div className="mx-5 mb-4 flex gap-2.5 items-center px-3.5 py-3 rounded-xl bg-success-bg border border-[#bfe8cf]">
                    <Ic d={D.check} s={16} w={2.2} className="text-success flex-none" />
                    <span className="flex-1 text-[13.5px] text-fg leading-[1.5]"><b className="font-semibold text-success">Đã chuyển {R.total}/{R.total} đơn vị · xong {R.done}.</b> Không vượt ngưỡng nào trong lúc chuyển.</span>
                  </div>
                ) : null}

                {/* Các đợt, hoặc ngày nâng của các đơn vị */}
                <div className="px-5 py-4.5 border-t border-t-line flex flex-col gap-3.5">
                  {R.mode === "wave" ? (
                    <>
                      <div className="flex items-baseline gap-3">
                        <h3 className={H3 + " flex-1"}>Các đợt</h3>
                        <span className="text-[12.5px] text-muted">Theo dõi {th.watch} giờ mỗi đợt, trong ngưỡng thì tự sang đợt sau</span>
                      </div>
                      <ol className="list-none m-0 p-0 grid grid-cols-3 gap-4">
                        {waves.map((w) => {
                          const inf = waveInfo(w);
                          const last = w.i === waves.length - 1;
                          const node = inf.st === "done" ? "bg-success text-white" : inf.st === "run" ? "bg-primary text-white [box-shadow:0_0_0_4px_#dfe7f7]" : inf.st === "pause" ? "bg-[#f2a600] text-white" : "bg-white border-[1.5px] border-[#c3c8d1] text-muted";
                          return (
                            <li key={w.i} className="flex flex-col gap-1 min-w-0">
                              <div className="flex items-center h-7 mb-1.5">
                                <span className={`w-6 h-6 rounded-full inline-flex items-center justify-center flex-none text-[12px] font-bold ${NUM} ${node}`}>
                                  {inf.st === "done" ? <Ic d={D.check} s={13} w={2.6} /> : inf.st === "pause" ? <Ic d="M10 8v8M14 8v8" s={13} w={2.6} /> : w.i + 1}
                                </span>
                                {last ? null : <span className={`flex-1 h-0.5 ml-2.5 -mr-4 rounded-full ${w.i < curIdx ? "bg-success" : w.i === curIdx ? "bg-[linear-gradient(90deg,#1746a2_0,#1746a2_50%,#d5d9e0_50%)]" : "bg-[#d5d9e0]"}`} />}
                              </div>
                              <b className="text-[13.5px] font-semibold text-strong leading-[1.4]">Đợt {w.i + 1}{w.title ? ` · ${w.title}` : ""}</b>
                              <span className="text-[13px] text-fg leading-[1.45]">{w.who}</span>
                              <span className={`text-[12.5px] text-muted ${NUM}`}>{w.n} đơn vị · {nf(w.ppl)} người{w.down ? <span className="text-warning"> · {w.down} đã hạ về {R.from}</span> : null}</span>
                              <span className={`text-[12.5px] text-muted ${NUM}`}>{inf.sub}</span>
                              <span className={`mt-1 flex gap-1.5 items-start text-[13px] font-medium leading-[1.4] ${inf.st === "done" ? "text-success" : inf.st === "run" ? "text-primary" : inf.st === "pause" ? "text-warning" : inf.st === "next" ? "text-fg" : "text-muted"}`}>
                                <Ic d={inf.st === "done" ? D.check : inf.st === "pause" ? D.pause : D.clock} s={14} w={2.2} className="flex-none mt-px" />{inf.text}
                              </span>
                              {inf.st === "run" ? (
                                <span className="mt-1.5 h-1 rounded-full bg-[#e3e8f2] overflow-hidden max-w-[220px]"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.min(100, inf.pct * 100)}%` }} /></span>
                              ) : null}
                            </li>
                          );
                        })}
                      </ol>
                    </>
                  ) : R.mode === "pick" ? (
                    (() => {
                      const nAppt = units.filter((x) => x.w === "appt" && !isNew(x)).length;
                      const nUp = nNew;
                      const nNone = total - nUp - nAppt;
                      return (
                        <>
                          <div className="flex items-baseline gap-3">
                            <h3 className={H3 + " flex-1"}>Ngày nâng của các đơn vị</h3>
                            <span className={`text-[12.5px] text-muted ${NUM}`}>Hạn chuyển {R.due} · còn {R.dueLeft} ngày</span>
                          </div>
                          <div className="flex h-2.5 rounded-full overflow-hidden bg-[#eceef2] gap-0.5">
                            <span className="bg-success" style={{ width: `${(nUp / total) * 100}%` }} />
                            <span className="bg-[#7fa0dc]" style={{ width: `${(nAppt / total) * 100}%` }} />
                          </div>
                          <div className="flex gap-5 items-center text-[13px] flex-wrap">
                            <span className="inline-flex gap-2 items-center"><i className="w-2.5 h-2.5 rounded-[3px] bg-success" />Đã nâng <b className={`font-semibold text-strong ${NUM}`}>{nUp}</b></span>
                            <span className="inline-flex gap-2 items-center"><i className="w-2.5 h-2.5 rounded-[3px] bg-[#7fa0dc]" />Đã hẹn ngày <b className={`font-semibold text-strong ${NUM}`}>{nAppt}</b></span>
                            <span className="inline-flex gap-2 items-center"><i className="w-2.5 h-2.5 rounded-[3px] bg-[#d5d9e0]" />Chưa chọn ngày <b className={`font-semibold text-strong ${NUM}`}>{nNone}</b></span>
                            <span className="grow" />
                            <span className="text-[12.5px] text-muted">Hết hạn thì đơn vị còn lại tự được nâng đêm {R.due}</span>
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    <>
                      <div className="flex items-baseline gap-3">
                        <h3 className={H3 + " flex-1"}>Tự động ban đêm</h3>
                        <span className="text-[12.5px] text-muted">Mọi đơn vị trong khung 20:00–06:00</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-success-bg text-success inline-flex items-center justify-center flex-none"><Ic d={D.moon} s={16} /></span>
                        <span className="flex-1 h-2 rounded-full bg-success" />
                        <span className={`text-[13px] text-fg ${NUM}`}><b className="font-semibold text-strong">{R.total}/{R.total}</b> đơn vị · {nf(R.ppl)} người</span>
                      </div>
                    </>
                  )}
                </div>

                {/* So sánh, ngưỡng, dữ liệu · Phiên bản của gói, nhật ký */}
                <div className="grid grid-cols-[minmax(0,1fr)_292px] border-t border-t-line">
                  <div className="p-5 flex flex-col gap-5 min-w-0">
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-baseline gap-2">
                        <h4 className={H4}>So bản mới với bản cũ</h4>
                        <span className="text-[12px] text-muted">{R.cmp.since}</span>
                      </div>
                      <div className="border border-line rounded-xl overflow-hidden" role="table" aria-label="So bản mới với bản cũ">
                        <div className="grid grid-cols-[minmax(0,1fr)_112px_112px] gap-3 px-3.5 py-2 bg-[#fbfbfc] text-[12.5px] text-muted font-medium items-center" role="row">
                          <span>Chỉ số</span>
                          <span className="text-right"><span className={`chip chip-info ${NUM}`}>{R.to}</span></span>
                          <span className="text-right"><span className={`chip chip-plain ${NUM}`}>{R.from}</span></span>
                        </div>
                        {[["Đơn vị · người dùng", `${nNew} · ${nf(pNew)}`, "", `${nOld} · ${nf(pOld)}`], ...R.cmp.rows].map(([k, a, as, b, bs]) => (
                          <div key={k} className="grid grid-cols-[minmax(0,1fr)_112px_112px] gap-3 px-3.5 py-2.5 border-t border-t-line text-[13.5px] items-start" role="row">
                            <span className="text-fg pt-px">{k}</span>
                            <span className="text-right leading-[1.35]">
                              <b className={`block font-semibold text-strong ${NUM}`}>{a}</b>
                              {as ? <small className={`block text-[11.5px] ${as.startsWith("−") ? "text-success" : "text-muted"} ${NUM}`}>{as}</small> : null}
                            </span>
                            <span className="text-right leading-[1.35]">
                              <span className={`block text-fg ${NUM}`}>{b}</span>
                              {bs ? <small className={`block text-[11.5px] text-muted ${NUM}`}>{bs}</small> : null}
                            </span>
                          </div>
                        ))}
                      </div>
                      {R.cmp.foot ? <span className="flex gap-2 items-start text-[12.5px] text-muted leading-[1.5]"><Ic d={D.doc} s={14} className="flex-none mt-px" />{R.cmp.foot}</span> : null}
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center gap-2">
                        <h4 className={H4}>Ngưỡng tự dừng</h4>
                        <span className="chip chip-ok text-[11.5px]"><Ic d={D.check} s={11} w={2.6} />{done ? "Không vượt ngưỡng" : "Trong ngưỡng"}</span>
                        <span className="grow" />
                        {done ? null : <button className="btn sm" type="button" onClick={() => set({ dlg: "th", draft: { ...th } })}><Ic d={D.sliders} s={15} />Sửa ngưỡng</button>}
                      </div>
                      <ul className="list-none m-0 p-0 border border-line rounded-xl overflow-hidden">
                        {thRows.map(([t, v]) => (
                          <li key={t} className="flex gap-3 items-center px-3.5 py-2.5 border-t border-t-line first:border-t-0 text-[13.5px]">
                            <span className="w-5 h-5 rounded-full bg-success-bg text-success inline-flex items-center justify-center flex-none"><Ic d={D.check} s={11} w={2.6} /></span>
                            <span className="flex-1 text-fg">{t}</span>
                            <span className={`text-[12.5px] text-muted ${NUM}`}>hiện {v}</span>
                          </li>
                        ))}
                      </ul>
                      <span className="text-[12.5px] text-muted leading-[1.5]">Vượt một ngưỡng thì triển khai tự dừng, không chuyển thêm đơn vị, báo chủ gói và quản trị hệ thống.</span>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      <h4 className={H4}>Dữ liệu</h4>
                      <span className="flex gap-2 items-center text-[13px] text-fg"><Ic d={D.layers} s={15} className="text-muted flex-none" />{R.data.note}</span>
                      {R.data.steps.length ? (
                        <ol className="list-none m-0 p-0 border border-line rounded-xl px-3.5 py-3 flex flex-col">
                          {R.data.steps.map(([st, t, d, meta], i) => (
                            <li key={t} className="relative flex gap-3 items-start pb-3 last:pb-0">
                              {i < R.data.steps.length - 1 ? <span className={`absolute left-[11.5px] top-7 bottom-0.5 w-px ${st === "done" ? "bg-success" : "bg-line-strong"}`} /> : null}
                              <span className={`w-6 h-6 rounded-full inline-flex items-center justify-center flex-none ${st === "done" ? "bg-success-bg text-success" : st === "run" ? "bg-[#e8edf8] text-primary" : "bg-[#eef0f3] text-muted"}`}>
                                <Ic d={t === "Mở rộng" ? D.plus : t === "Song song" ? D.sync : D.shrink} s={13} w={2.2} />
                              </span>
                              <span className="flex-1 min-w-0 leading-[1.5]">
                                <span className="flex items-center gap-2">
                                  <b className="text-[13.5px] font-semibold text-strong">{t}</b>
                                  <span className={`chip text-[11px] py-0 ${st === "done" ? "chip-ok" : st === "run" ? "chip-info" : "chip-plain"}`}>{st === "done" ? "Xong" : st === "run" ? "Đang chạy" : "Chờ"}</span>
                                </span>
                                <span className="block text-[13px] text-fg">{d}</span>
                                <span className={`block text-[12.5px] ${st === "run" ? "text-success" : "text-muted"} ${NUM}`}>{meta}</span>
                              </span>
                            </li>
                          ))}
                        </ol>
                      ) : null}
                    </div>
                  </div>

                  {/* Cột phải: phiên bản của gói, nhật ký */}
                  <aside className="p-5 flex flex-col gap-5 border-l border-l-line bg-[#fcfcfd] rounded-br-2xl min-w-0">
                    <div className="flex flex-col gap-2.5">
                      <h4 className={H4}>Phiên bản của gói</h4>
                      <ul className="list-none m-0 p-0 flex flex-col gap-2">
                        {R.vers.map(([k, st, cls, note]) => {
                          const v = k === "new" ? R.to : R.from;
                          const n = k === "new" ? nNew : done ? 0 : nOld;
                          return (
                            <li key={k} className="flex flex-col gap-1 px-3 py-2.5 rounded-xl border border-line bg-white">
                              <span className="flex items-center gap-2">
                                <b className={`text-[14px] font-bold text-strong ${NUM}`}>{v}</b>
                                <span className={cls + " text-[11.5px]"}>{st}</span>
                                <span className="grow" />
                                <span className={`text-[12.5px] text-fg ${NUM}`}>{n} đơn vị</span>
                              </span>
                              <span className="text-[12.5px] text-muted leading-[1.45]">{note}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                    <div className="flex flex-col gap-2.5 pt-4 border-t border-t-line">
                      <h4 className={H4}>Nhật ký</h4>
                      <ul className="list-none m-0 p-0 flex flex-col">
                        {logs.map(([at, t], i) => (
                          <li key={i} className="relative flex gap-3 items-start pb-2.5 last:pb-0">
                            {i < logs.length - 1 ? <span className="absolute left-[3.5px] top-3 bottom-0 w-px bg-line-strong" /> : null}
                            <span className={`relative w-2 h-2 mt-1.5 rounded-full flex-none ${i < (s.logs[rid] || []).length ? "bg-primary" : "bg-[#c3c8d1]"}`} />
                            <span className="flex-1 min-w-0 leading-[1.5] text-[13px]">
                              <span className={`text-muted ${NUM}`}>{at}</span>
                              <span className="block text-fg">{t}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </aside>
                </div>
              </section>
            </div>

              {/* Đơn vị */}
              {done ? null : (
                <section className={SEC + " col-span-2 flex flex-col min-w-0"} aria-label="Đơn vị">
                  <div className="flex items-center gap-3 px-5 pt-4 pb-3.5">
                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <h3 className={H3}>Đơn vị · {R.pack} {R.from} → {R.to}</h3>
                      <span className={`text-[12.5px] text-muted ${NUM}`}>{nNew}/{total} đơn vị ở {R.to} · {nf(pNew)}/{nf(totalPpl)} người</span>
                    </div>
                    {R.mode === "pick" ? (
                      s.told[rid]
                        ? <span className="btn sm pointer-events-none text-success"><Ic d={D.check} s={15} w={2.2} />Đã nhắc {s.told[rid]}</span>
                        : <button className="btn sm" type="button" onClick={remind}><Ic d={D.bell} s={15} />Nhắc đơn vị chưa chọn ngày</button>
                    ) : null}
                    <a className="btn sm no-underline text-fg hover:text-fg" href="#/PackManage">Mở trong Quản lý gói<Ic d={D.right} s={14} w={2} /></a>
                  </div>
                  <div role="table" aria-label="Phiên bản theo đơn vị">
                    <div className={`${R.mode === "pick" ? COLS_P : COLS_W} items-end py-2 bg-[#fbfbfc] border-t border-t-line text-[12.5px] font-medium text-muted leading-[1.35]`} role="row">
                      <span>Đơn vị</span>
                      {R.mode === "wave" ? <span>Đợt</span> : null}
                      <span>Phiên bản</span>
                      <span>{R.mode === "pick" ? "Ngày nâng" : "Đổi lúc"}</span>
                      <span className="text-right">Người dùng<br />30 ngày</span>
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
                    <div className={`${R.mode === "pick" ? COLS_P : COLS_W} items-center py-2.5 border-t border-t-line bg-[#fbfbfc] rounded-b-2xl text-[13px]`} role="row">
                      <span className="font-semibold text-strong">Cộng {total} đơn vị</span>
                      {R.mode === "wave" ? <span /> : null}
                      <span className="col-span-2 text-muted"><span className={NUM}>{R.to}: {nNew} · {R.from}: {nOld}</span></span>
                      <span className={`text-right font-semibold text-strong ${NUM}`}>{nf(totalPpl)}</span>
                      <span />
                    </div>
                  </div>
                </section>
              )}
          </div>
        </div>
      </main>

      {s.menu ? <div className="fixed inset-0 z-30" onClick={() => set({ menu: null, sub: false })} /> : null}

      {s.dlg === "down" ? (
        <Dialog title={`Hạ bản ${R.pack}`} sub={`${R.to} → ${R.from}`} icon={D.undo} onClose={() => set({ dlg: null })}>
          <div className="af">
            <div className="af-label-row">
              <span className="af-label">Đơn vị</span>
              <span className="grow" />
              <span className={`text-[12.5px] text-muted ${NUM}`}>{nPicked}/{downList.length} đơn vị · {nf(nPickedPpl)} người</span>
            </div>
            <div className="border border-line rounded-xl overflow-hidden">
              <button type="button" role="checkbox" aria-checked={nPicked === downList.length} onClick={() => set({ picked: nPicked === downList.length ? [] : downList.map((x) => x.id) })}
                className="w-full flex gap-3 items-center px-3.5 py-2 border-0 bg-[#fbfbfc] text-left cursor-pointer [font:inherit] text-[13px] font-medium text-fg hover:bg-[#f5f6f8]">
                <Box on={nPicked === downList.length} part={nPicked > 0} />Mọi đơn vị đang ở {R.to}
              </button>
              <ul className="list-none m-0 p-0 max-h-[232px] overflow-auto">
                {downList.map((x) => {
                  const on = s.picked.includes(x.id);
                  return (
                    <li key={x.id} className="border-t border-t-line">
                      <button type="button" role="checkbox" aria-checked={on} onClick={() => set({ picked: on ? s.picked.filter((k) => k !== x.id) : [...s.picked, x.id] })}
                        className={`w-full flex gap-3 items-center py-2 pr-3.5 border-0 bg-transparent text-left cursor-pointer [font:inherit] text-[13.5px] hover:bg-[#f5f7fc] ${x.parent ? "pl-9" : "pl-3.5"}`}>
                        <Box on={on} />
                        <span className="flex-1 min-w-0 truncate text-fg">{x.name}</span>
                        <span className={`text-[12px] text-muted flex-none ${NUM}`}>{R.mode === "wave" ? `Đợt ${x.w} · ` : ""}{x.ppl} người</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <label className="af">
            <span className="af-label">Lý do<span className="req-star"> *</span></span>
            <textarea className="input text-[13.5px] py-2 h-auto" rows={2} aria-label="Lý do hạ bản" placeholder="Quản trị các đơn vị được hạ thấy lý do này" value={s.why} onChange={(e) => set({ why: e.target.value })} />
          </label>
          <p className="flex gap-2.5 items-start px-3 py-2.5 rounded-xl bg-[#f5f7fc] border border-[#dfe6f5] text-[13px] leading-[1.5]">
            <Ic d={D.layers} s={15} className="text-primary flex-none mt-0.5" />
            <span>Đơn vị về {R.from} từ lần mở trang kế tiếp. {R.keep}</span>
          </p>
          {paused || R.mode === "night" ? null : (
            <button type="button" role="checkbox" aria-checked={s.alsoPause} onClick={() => set({ alsoPause: !s.alsoPause })}
              className="flex gap-2.5 items-center p-0 border-0 bg-transparent text-left cursor-pointer [font:inherit] text-[13.5px] text-fg">
              <Box on={s.alsoPause} />Tạm dừng triển khai, không chuyển thêm đơn vị
            </button>
          )}
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" disabled={!nPicked || !s.why.trim()} onClick={doDown}><Ic d={D.undo} s={16} />Hạ {nPicked} đơn vị về {R.from}</button>
          </div>
        </Dialog>
      ) : null}

      {s.dlg === "th" ? (
        <Dialog title="Sửa ngưỡng tự dừng" sub={`${R.pack} ${R.from} → ${R.to} · áp dụng cho các đợt chưa xong`} icon={D.sliders} w="w-[520px]" onClose={() => set({ dlg: null })}>
          <ul className="list-none m-0 p-0 border border-line rounded-xl overflow-hidden">
            {[
              ["err", "Lỗi của bản mới cao hơn bản cũ quá", "điểm %", 0.5],
              ["rep", "Một lỗi lặp quá", "lần", 1],
              ["fb", "Số báo lỗi của người dùng đạt", "báo lỗi", 1],
            ].map(([k, t, unit, step]) => (
              <li key={k} className="flex gap-3 items-center px-3.5 py-2.5 border-t border-t-line first:border-t-0">
                <span className="flex-1 text-[13.5px] text-fg">{t}</span>
                <input className={`input w-18 h-8.5 text-right text-[13.5px] px-2.5 ${NUM}`} type="number" min={step} step={step} aria-label={t} value={s.draft[k]}
                  onChange={(e) => set({ draft: { ...s.draft, [k]: e.target.value === "" ? "" : Number(e.target.value) } })} />
                <span className="w-14 text-[13px] text-muted">{unit}</span>
              </li>
            ))}
          </ul>
          <div className="af">
            <span className="af-label">Theo dõi mỗi đợt</span>
            <div className="segmented w-[300px]" role="radiogroup" aria-label="Theo dõi mỗi đợt">
              {[24, 48, 72].map((h) => (
                <button key={h} type="button" role="radio" aria-checked={s.draft.watch === h} className={s.draft.watch === h ? "on" : ""} onClick={() => set({ draft: { ...s.draft, watch: h } })}>{h} giờ</button>
              ))}
            </div>
            <span className="af-hint">Hết thời gian theo dõi mà trong ngưỡng thì đợt sau bắt đầu ở khung 20:00–06:00 gần nhất.</span>
          </div>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" disabled={["err", "rep", "fb"].some((k) => !(Number(s.draft[k]) > 0))} onClick={saveTh}>Lưu</button>
          </div>
        </Dialog>
      ) : null}

      {s.toast ? (
        <div className="fixed z-50 bottom-6 left-[calc(50%+124px)] -translate-x-1/2 flex gap-2.5 items-center max-w-[640px] pl-3.5 pr-2 py-2 rounded-xl bg-strong text-white text-[13.5px] [box-shadow:var(--elevation-modal)]" role="status">
          <Ic d={D.check} s={16} w={2.4} className="text-[#6ee7b7] flex-none" />
          <span className="flex-1">{s.toast}</span>
          <button className="w-7 h-7 rounded-md border-0 bg-transparent text-white/70 hover:text-white hover:bg-white/10 inline-flex items-center justify-center cursor-pointer flex-none" type="button" aria-label="Ẩn" onClick={() => set({ toast: "" })}><Ic d={D.x} s={14} /></button>
        </div>
      ) : null}

      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <Ic d={D.chat} />
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
