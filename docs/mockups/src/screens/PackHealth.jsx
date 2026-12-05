import { useEffect, useState } from "react";
import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { adminNav, gvNav, WHO } from "../shared/nav.js";

/* 7g · Sức khỏe gói.
   Mặc định: quản trị hệ thống (Trần Minh Quân) xem mọi gói đã cài, tạm dừng được gói.
   #/PackHealth?view=owner: chủ gói (Phạm Thu Hà) chỉ thấy gói của Phòng Tổng hợp. */

const D = {
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  meal: "M4 11h16a8 8 0 0 1-16 0zM8 4.5v3M12 3.5v4M16 4.5v3",
  task: "M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9",
  bell: "M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16zM10 21h4",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  room: "M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18M14 12h.01",
  report: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4",
  folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.2 13.9 7 22l5-3 5 3-1.2-8.1",
  star: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  back: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  file: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  chart: "M4 20V10M10 20V4M16 20v-7M2 20h20",
  spark: "M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  plug: "M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  check: "M5 12.5 10 17l9-10",
  x: "M6 6l12 12M18 6 6 18",
  pause: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 9v6M14 9v6",
  play: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 8.5v7l5.5-3.5z",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4z",
  archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
  wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z",
  chat: "M4 5h16v11H8l-4 4z",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  down: "M6 9l6 6 6-6",
  up: "M6 15l6-6 6 6",
  arrow: "M9 6l6 6-6 6",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
  users: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 3.65a3.5 3.5 0 0 1 0 6.7",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17l9 5 9-5",
};

function Ic({ d, s = 18, w = 1.8, className }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

function Code({ children }) {
  return <code className="font-mono text-[12px] bg-bg border border-line rounded-[5px] px-1 py-px text-strong">{children}</code>;
}

const NOW = "05/12 10:30";
const nf = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const pct1 = (x) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(1).replace(".", ",") + "%";
const mb = (n) => (n >= 1024 ? (n / 1024).toFixed(1).replace(".", ",").replace(",0", "") + " GB" : n + " MB");
const sum = (a) => a.reduce((k, v) => k + v, 0);

/* 30 ngày số liệu, đến hết 04/12 (thứ Sáu). pack_health_daily chốt lúc 00:15 hằng ngày. */
const WD = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const DAYS = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(2026, 11, 4 - (29 - i));
  return { lab: String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"), wd: d.getDay() };
});
const dayIdx = (lab) => DAYS.findIndex((d) => d.lab === lab);

/* Lượt chạy theo ngày. kind: daily (ngày làm việc wk, cuối tuần we), fri (thứ Sáu), month (cuối tháng), flat, none.
   last7: tổng 7 ngày cuối phải khớp bảng. tail: số liệu cố định cho những ngày cuối. */
const jit = (i, k) => 1 + ((((i + 3) * 7919 + k * 104729) % 17) - 8) / 100;
function series({ kind = "none", wk = 0, we = 0, v = 0, k = 1, last7, tail }) {
  let a = DAYS.map((d, i) => {
    const end = d.wd === 0 || d.wd === 6;
    if (kind === "daily") return Math.round((end ? we : wk) * jit(i, k));
    if (kind === "fri") return d.wd === 5 ? Math.round(v * jit(i, k)) : 0;
    if (kind === "month") return d.lab === "30/11" ? v : 0;
    if (kind === "flat") return v;
    return 0;
  });
  if (tail) a = [...a.slice(0, 30 - tail.length), ...tail];
  else if (last7 != null) {
    const diff = last7 - sum(a.slice(-7));
    const top = a.slice(-7).indexOf(Math.max(...a.slice(-7))) + 23;
    a[top] += diff;
  }
  return a;
}

const PCN = "Phòng CNTT";
const DEV = "Đội phát triển, Phòng CNTT";
const MAINT_TH = [["PH", "Phạm Thu Hà"], ["LT", "Lê Minh Tâm"]];
const Q0 = { runs: 10000, size: 1024, dur: 30 };
const GV_LOG = [["20/11", "Trần Minh Quân cài Bộ Giao việc 1.0"]];

/* Gói hiện thẳng trong bảng (theo 7g), cùng số liệu với 7a, 2d, 5a. */
const MAIN = [
  { id: "giao_viec", name: "Giao việc", ic: D.task, ver: "1.0.2", src: "official", owner: PCN, units: 37, users: "1.120", dur: null, size: 420, st: "ok",
    note: "có bản 1.1.0", s: series({}), noFlow: "Gói không có luồng tự động. Nhắc việc và nhắc báo cáo chạy ở gói Nhắc hạn, Báo cáo tuần.",
    q: { ...Q0, size: 2048, raised: "Dung lượng nâng lên 2 GB ngày 20/11" }, errs: [], fb: [],
    log: [["25/11", "Trần Minh Quân cập nhật 1.0.0 → 1.0.2"], ...GV_LOG] },
  { id: "nhac_han", name: "Nhắc hạn", ic: D.bell, ver: "1.0.1", src: "official", owner: PCN, units: 37, users: "1.120", dur: "0,8 s", size: 12, st: "ok",
    note: "cập nhật 02/12", s: series({ kind: "daily", wk: 780, we: 150, k: 2, last7: 4212 }), flows: "Nhắc việc sắp hết thời lượng · Nhắc quá hạn",
    errs: [], fb: [], log: [["02/12 02:14", "Bản vá 1.0.1 thay 1.0.0 ở 37/37 đơn vị, tự động ban đêm"], ...GV_LOG] },
  { id: "leave", name: "Nghỉ phép", ic: D.cal, ver: "2.3.0", src: "official", owner: PCN, units: 38, users: "1.204", dur: "0,6 s", size: 64, st: "ok",
    note: "cập nhật 18/11", s: series({ kind: "daily", wk: 250, we: 65, k: 3, last7: 1380 }), flows: "Nhắc người duyệt sau 24 giờ · Báo kết quả duyệt", mark: [{ day: "18/11", t: "2.3.0" }, { day: "01/12", t: "2.4.0" }],
    rid: "leave", roll: ["Đang triển khai", "chip chip-info"],
    vers: [{ v: "2.4.0", st: "Đang triển khai, đợt 2/3", cls: "chip chip-info", units: 10, users: 223, errs: 0 }, { v: "2.3.0", st: "Hiện hành", cls: "chip chip-ok", units: 28, users: 981, errs: 1 }],
    errs: [
      { day: "02/12", at: "02/12 14:05", flow: "Nhắc người duyệt sau 24 giờ", msg: "Người duyệt của một đơn đã chuyển phòng, không còn trong tuyến duyệt.", fix: "Đã chuyển cho trưởng phòng mới", n: 1 },
      { day: "17/11", at: "17/11 08:30", flow: "Báo kết quả duyệt", msg: "Kênh thông báo quá thời gian chờ.", fix: "Lần chạy lại thành công", n: 2 },
    ],
    fb: [], log: [["03/12 20:14", "Chuyển 6 đơn vị đợt 2 lên 2.4.0"], ["02/12 14:05", "Hệ thống ghi lỗi luồng Nhắc người duyệt sau 24 giờ"], ["01/12 14:10", "Bản 2.4.0 tự duyệt, triển khai theo đợt"], ["18/11", "Trần Minh Quân cập nhật 2.2.1 → 2.3.0"]] },
  { id: "room", name: "Đặt phòng họp", ic: D.room, ver: "1.2.0", src: "official", owner: PCN, units: 38, users: "860", dur: "0,4 s", size: 18, st: "ok",
    note: "2.0.0 hiện hành từ 01/12", s: series({ kind: "daily", wk: 80, we: 6, k: 4, last7: 412 }), flows: "Nhắc trước giờ họp 15 phút", mark: [{ day: "26/11", t: "1.2.0" }, { day: "28/11", t: "2.0.0" }],
    rid: "room", roll: ["Hai bản", "chip chip-plain"],
    vers: [{ v: "2.0.0", st: "Hiện hành", cls: "chip chip-ok", units: 9, users: 157, errs: 0 }, { v: "1.2.0", st: "Cũ, hạn chuyển 31/12", cls: "chip chip-plain", units: 29, users: 703, errs: 0 }],
    errs: [{ day: "12/11", at: "12/11 07:45", flow: "Nhắc trước giờ họp 15 phút", msg: <>Nguồn Lịch công tác <Code>lich_cong_tac</Code> không trả lời.</>, fix: "Lần chạy lại thành công", n: 1 }],
    fb: [], log: [["04/12 20:05", "Phòng Kinh doanh, Phòng Hành chính nâng lên 2.0.0"], ["01/12", "2.0.0 thành bản hiện hành; 1.2.0 hạn chuyển 31/12"], ["28/11", "Bản 2.0.0 qua duyệt kho, xong bước mở rộng"], ["26/11", "Trần Minh Quân cập nhật 1.1.0 → 1.2.0"], ["12/11 07:45", "Hệ thống ghi lỗi luồng Nhắc trước giờ họp 15 phút"]] },
  { id: "att", name: "Theo dõi chấm công", ic: D.clock, ver: "1.0.2", src: "shared", tier: "company", owner: "Phòng Tổng hợp", units: 38, users: "1.180", dur: "1,2 s", size: 180, st: "warn",
    note: "tự duyệt 28/11", flows: "Nhắc chấm công", mark: { day: "28/11", t: "1.0.2" },
    s: series({ kind: "daily", wk: 470, we: 55, k: 5, tail: [58, 47, 476, 489, 470, 481, 462, 64, 52, 498, 486, 471, 482, 467] }),
    warn: "Luồng Nhắc chấm công lỗi 3 lần liên tiếp lúc 07:00 ngày 04/12.",
    errs: [{ day: "04/12", at: "04/12 07:00", flow: "Nhắc chấm công", msg: <>Nguồn Chấm công chưa đồng bộ xong: máy chủ <Code>hrm_csdl</Code> quá thời gian chờ.</>, n: 3 }],
    fb: [{ id: "f1", t: "Lịch tháng không tô ngày nghỉ bù", by: "Phòng Kỹ thuật", at: "01/12", kind: "Báo lỗi" }],
    log: [["04/12 07:01", "Hệ thống báo chủ gói: Nhắc chấm công lỗi 3 lần"], ["28/11", "Bản 1.0.2 tự duyệt"], ["15/11", "Trần Minh Quân cấp quyền đọc bộ dữ liệu Chấm công"]] },
  { id: "meal", name: "Đăng ký suất ăn", ic: D.meal, ver: "0.9.2", src: "shared", tier: "invite", owner: "Phòng Tổng hợp", units: 2, users: "76", dur: "0,5 s", size: 6, st: "ok",
    pending: "1.0.0 chờ duyệt kho", flows: "Tổng hợp gửi bếp · Nhắc đăng ký", unitList: "Phòng Tổng hợp, Phòng Kỹ thuật",
    s: series({ kind: "daily", wk: 60, we: 3, k: 6, last7: 308 }),
    errs: [],
    fb: [{ id: "f2", t: "Đăng ký hộ cho khách đến làm việc được không?", by: "Phòng Kỹ thuật", at: "02/12 15:40", kind: "Hỏi đáp" }],
    log: [["04/12", "Nhóm an toàn thông tin đồng ý bản 1.0.0"], ["03/12 10:20", "Phạm Thu Hà gửi bản 1.0.0 lên kho"], ["24/11", "Phòng Kỹ thuật cài bản 0.9.2"]] },
];

/* Gói còn lại, gộp một dòng. Số đơn vị như 5a và 2d. */
const OTHERS = [
  ["bao_cao_tuan", "Báo cáo tuần", D.report, "1.0.0", 36, "1.090", "0,9 s", 140, { kind: "fri", v: 312, k: 7, last7: 312 }, "Nhắc nộp báo cáo tuần"],
  ["du_an", "Dự án", D.folder, "1.0.0", 30, "980", "1,4 s", 96, { kind: "fri", v: 96, k: 8, last7: 96 }, "Chụp tiến độ hằng tuần"],
  ["diem_k", "Điểm K tháng", D.award, "1.0.0", 37, "1.120", "2,6 s", 52, { kind: "month", v: 37 }, "Mở kỳ đánh giá tháng"],
  ["knl", "Khung năng lực và đánh giá KNL", D.star, "1.0.0", 4, "160", null, 24, {}, ""],
  ["hoi_to", "Hồi tố", D.back, "1.0.0", 3, "140", "0,7 s", 8, { kind: "daily", wk: 4, we: 0, k: 9, last7: 18 }, "Nhắc lãnh đạo duyệt hồi tố"],
  ["tai_lieu", "Kho tài liệu", D.file, "1.1.0", 37, "1.050", "0,5 s", 88, { kind: "daily", wk: 33, we: 5, k: 10, last7: 175 }, "Nhắc tài liệu đến hạn rà soát"],
  ["bao_cao_tong_hop", "Báo cáo tổng hợp", D.chart, "1.0.0", 37, "310", null, 30, {}, ""],
  ["muc_do_dung_ai", "Mức độ dùng AI", D.spark, "1.0.0", 3, "52", "2,1 s", 14, { kind: "flat", v: 48 }, "Đồng bộ phiên 30 phút một lần"],
  ["access", "Quyền truy cập hệ thống", D.key, "1.8.0", 38, "410", "0,5 s", 22, { kind: "daily", wk: 12, we: 2, k: 11, last7: 64 }, "Nhắc chủ hệ thống duyệt"],
  ["cal", "Lịch công tác", D.cal, "1.2.0", 38, "1.204", null, 4, {}, ""],
  ["sd", "Yêu cầu hỗ trợ CNTT", D.plug, "3.0.1", 38, "690", null, 2, {}, ""],
].map(([id, name, ic, ver, units, users, dur, size, ser, flows]) => {
  const gv = !["access", "cal", "sd"].includes(id);
  const log = {
    hoi_to: [["03/12", "Kho có bản 1.1.0, cần Giao việc 1.1.0"], ...GV_LOG],
    du_an: [["03/12 20:05", "Chuyển 2 đơn vị đợt 1 lên 1.1.0"], ["03/12 11:20", "Bản 1.1.0 tự duyệt, triển khai theo đợt"], ...GV_LOG],
    access: [["16/11", "Trần Minh Quân cập nhật 1.7.2 → 1.8.0"]],
    cal: [["01/12", "Kho có bản 1.3.0"]],
    sd: [["10/11", "Trần Minh Quân cập nhật 2.9.0 → 3.0.1"]],
  }[id] || GV_LOG;
  return {
    id, name, ic, ver, units, users, dur, size, src: "official", owner: PCN, st: "ok", other: true, gv, flows,
    note: id === "hoi_to" ? "có bản 1.1.0" : id === "cal" ? "có bản 1.3.0" : null,
    s: series(ser), errs: [], fb: [], log,
    noFlow: "Gói không có luồng tự động.",
    ...(id === "du_an" ? {
      rid: "du_an", roll: ["Đang triển khai", "chip chip-info"],
      vers: [{ v: "1.1.0", st: "Đang triển khai, đợt 1/3", cls: "chip chip-info", units: 2, users: 58, errs: 0 }, { v: "1.0.0", st: "Hiện hành", cls: "chip chip-ok", units: 28, users: 922, errs: 0 }],
    } : {}),
  };
});

/* Xem theo người (ADR 0014): chỉ quản trị hệ thống, có lý do và nhật ký. Người trong dữ liệu mẫu, đều ở Phòng Tổng hợp. */
const PEOPLE = [
  ["PH", "Phạm Thu Hà", 14, "04/12 16:52"],
  ["LT", "Lê Minh Tâm", 11, "04/12 08:05"],
  ["ĐL", "Đỗ Văn Long", 9, "04/12 07:58"],
  ["NA", "Nguyễn Văn An", 6, "03/12 17:20"],
  ["VL", "Vũ Thị Lan", 3, "02/12 08:10"],
];
const VER_TH = { leave: "2.4.0", room: "2.0.0", du_an: "1.1.0" }; // bản Phòng Tổng hợp đang ghim

const ALL = [...MAIN, ...OTHERS];
const BY = Object.fromEntries(ALL.map((p) => [p.id, p]));
const MINE = ["att", "meal"];
const MINE_UNITS = 40; // 38 đơn vị dùng Theo dõi chấm công + 2 đơn vị dùng Đăng ký suất ăn, như 7a

const runsOf = (p, r) => sum(p.s.slice(-r));
const verLine = (p) => (p.vers ? p.vers.map((v) => v.v).reverse().join(" · ") : p.ver);
const errsIn = (p, r) => p.errs.filter((e) => dayIdx(e.day) >= 30 - r);
const errsOf = (p, r) => sum(errsIn(p, r).map((e) => e.n));

const TIER = {
  company: ["Toàn công ty", "chip chip-ok"],
  invite: ["Chia sẻ có mời", "chip chip-info"],
};
const STATE = {
  ok: ["Ổn định", "chip chip-ok"],
  warn: ["Cảnh báo", "chip chip-warn"],
  pause: ["Tạm dừng", "chip chip-err"],
};

// Lớp dùng chung của màn
const SEC = "border border-line rounded-2xl bg-white [box-shadow:var(--shadow-card)]";
const STAT = "border border-line rounded-xl bg-white py-2.5 px-3.5 flex flex-col gap-0.5 text-left [font:inherit]";
const COLS_A = "grid grid-cols-[minmax(0,1fr)_96px_108px_56px_80px_72px_56px_72px_76px_96px] gap-3 px-5";
const COLS_O = "grid grid-cols-[minmax(0,1fr)_124px_56px_80px_72px_56px_72px_76px_72px_96px] gap-3 px-5";
const H3 = "m-0 text-[15px] font-semibold text-strong";
const H4 = "m-0 text-[13.5px] font-semibold text-strong";
const NUM = "tabular-nums";
const ICB = "w-8 h-8 rounded-[9px] inline-flex items-center justify-center flex-none";

function Dialog({ title, sub, icon, tone, w = "w-[520px]", children, onClose }) {
  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div className={`dlg ${w} max-w-full`} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          {icon ? <span className={`w-9 h-9 rounded-[10px] inline-flex items-center justify-center flex-none ${tone === "err" ? "bg-error-bg text-error" : "bg-[#e8edf8] text-primary"}`}><Ic d={icon} s={18} /></span> : null}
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

/* Cột lượt chạy theo ngày, chấm đỏ ngày có lỗi, vạch đứt ngày lên bản mới. */
function RunChart({ p, n, hov, onHov }) {
  const vals = p.s.slice(-n);
  const days = DAYS.slice(-n);
  const max = Math.max(...vals);
  const pow = 10 ** Math.floor(Math.log10(Math.max(max, 1)));
  const top = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((x) => x * pow).find((x) => x >= max * 1.1);
  const errAt = {};
  p.errs.forEach((e) => { errAt[e.day] = (errAt[e.day] || 0) + e.n; });
  const labs = n === 14 ? [0, 7, 13] : [1, 8, 15, 22, 29];
  return (
    <div className="flex flex-col gap-1.5" role="img" aria-label={`Lượt chạy ${n} ngày đến 04/12`}>
      <div className="relative h-[160px] ml-10">
        {[1, 0.5, 0].map((f) => (
          <div key={f} className="absolute left-0 right-0 border-t border-t-line" style={{ bottom: `${f * 100}%` }}>
            <span className={`absolute -left-10 w-8 -translate-y-1/2 text-right text-[11px] text-muted ${NUM}`}>{nf(Math.round(top * f))}</span>
          </div>
        ))}
        <div className={`absolute inset-0 flex items-end ${n === 14 ? "gap-2.5" : "gap-1"}`}>
          {vals.map((v, i) => {
            const d = days[i];
            const end = d.wd === 0 || d.wd === 6;
            const h = (v / top) * 100;
            const e = errAt[d.lab];
            const mark = [].concat(p.mark || []).find((m) => m.day === d.lab);
            const on = hov === i;
            return (
              <div key={d.lab} className="relative flex-1 h-full flex items-end justify-center cursor-default" onMouseEnter={() => onHov(i)} onMouseLeave={() => onHov(null)}>
                {mark ? (
                  <span className="absolute -left-[5px] top-0 bottom-0 border-l border-l-[#8a95ab] [border-left-style:dashed]">
                    <span className="absolute -top-0.5 left-1 whitespace-nowrap text-[10.5px] font-semibold text-[#5b6578] bg-white px-1 rounded">{mark.t}</span>
                  </span>
                ) : null}
                <span className={`block w-full rounded-t-[4px] ${on ? "bg-primary-hover" : end ? "bg-[#b8c6e6]" : "bg-[#3d68c4]"} ${n === 14 ? "max-w-[30px]" : "max-w-[14px]"}`} style={{ height: `${Math.max(h, v ? 1.5 : 0)}%` }} />
                {e ? (
                  <span className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5" style={{ bottom: `calc(${h}% + 5px)` }}>
                    <span className={`text-[11px] font-bold text-error leading-none ${NUM}`}>{e}</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-error [box-shadow:0_0_0_2px_#fff]" />
                  </span>
                ) : null}
                {on ? (
                  <span className={`absolute z-10 ${i >= n - 2 ? "right-0" : i <= 1 ? "left-0" : "left-1/2 -translate-x-1/2"} whitespace-nowrap rounded-lg bg-strong text-white text-[12px] px-2.5 py-1.5 leading-[1.35] [box-shadow:var(--elevation-popover)]`} style={{ bottom: `calc(${h}% + ${e ? 34 : 10}px)` }}>
                    <b className="font-semibold">{WD[d.wd]} {d.lab}</b> · {nf(v)} lượt{e ? <span className="text-[#ffb4b4]"> · {e} lỗi</span> : null}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      <div className={`ml-10 flex ${n === 14 ? "gap-2.5" : "gap-1"}`}>
        {days.map((d, i) => (
          <span key={d.lab} className="relative flex-1 min-w-0 h-4">
            {labs.includes(i) ? <span className={`absolute left-1/2 -translate-x-1/2 text-[11px] text-muted whitespace-nowrap ${NUM}`}>{d.lab}</span> : null}
          </span>
        ))}
      </div>
    </div>
  );
}

function QuotaRow({ label, v, max, f }) {
  const w = Math.min(100, Math.max(f * 100, f > 0 ? 1.5 : 0));
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline gap-2 text-[13px]">
        <span className="text-fg">{label}</span>
        <span className="grow" />
        <span className={NUM}><b className="font-semibold text-strong">{v}</b> <span className="text-muted">/ {max}</span></span>
      </div>
      <div className="h-1.5 rounded-full bg-[#eceef2] overflow-hidden">
        <span className={`block h-full rounded-full ${f >= 0.8 ? "bg-error" : f >= 0.5 ? "bg-[#f2a600]" : "bg-success"}`} style={{ width: `${w}%` }} />
      </div>
    </div>
  );
}

export default function PackHealth() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const f = () => setHash(location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  const owner = hash.includes("view=owner");

  const [s, set] = useMergeState({
    f: "all", rng: 7, sel: "att", more: false, hov: null,
    paused: {}, retired: {}, told: {}, replied: {}, logs: {},
    dlg: null, why: "", msg: "", rWhy: "", rDue: "31/01/2027", replyTo: null, reply: "", toast: "", pWhy: "", pSeen: null,
  });
  useEffect(() => {
    if (!s.toast) return undefined;
    const t = setTimeout(() => set({ toast: "" }), 6000);
    return () => clearTimeout(t);
  }, [s.toast, set]);

  const r = s.rng;
  const stOf = (p) => (s.paused[p.id] ? "pause" : p.st);
  const fbOpen = (p) => p.fb.filter((x) => !s.replied[x.id]);
  const scope = owner ? MINE.map((id) => BY[id]) : ALL;
  const nWarn = scope.filter((p) => stOf(p) === "warn").length;
  const nPause = scope.filter((p) => stOf(p) === "pause").length;

  // Dòng của bảng theo bộ lọc
  let rows;
  if (owner) rows = scope;
  else if (s.f === "warn") rows = ALL.filter((p) => stOf(p) === "warn");
  else if (s.f === "pause") rows = ALL.filter((p) => stOf(p) === "pause");
  else rows = MAIN;
  const shownIds = [...rows, ...(!owner && s.f === "all" && s.more ? OTHERS : [])].map((p) => p.id);
  const P = shownIds.includes(s.sel) ? BY[s.sel] : shownIds.length ? BY[shownIds[0]] : null;

  const pickF = (f) => {
    const ids = f === "warn" ? ALL.filter((p) => stOf(p) === "warn").map((p) => p.id) : f === "pause" ? ALL.filter((p) => stOf(p) === "pause").map((p) => p.id) : [...MAIN, ...(s.more ? OTHERS : [])].map((p) => p.id);
    set({ f, hov: null, ...(ids.length && !ids.includes(s.sel) ? { sel: ids[0] } : {}) });
  };
  const pick = (id) => set({ sel: id, hov: null, replyTo: null, reply: "" });
  const addLog = (id, t) => set((p) => ({ logs: { ...p.logs, [id]: [[NOW, t], ...(p.logs[id] || [])] } }));

  const statsA = [
    { n: nf(ALL.length), t: "gói đã cài", k: "all" },
    { n: String(nWarn), t: "gói cảnh báo", k: "warn", cls: nWarn ? "text-warning" : "" },
    { n: String(nPause), t: "gói tạm dừng", k: "pause", cls: nPause ? "text-error" : "" },
    { n: nf(sum(ALL.map((p) => runsOf(p, r)))), t: `lượt chạy luồng ${r} ngày` },
    { n: String(sum(ALL.map((p) => errsOf(p, r)))), t: `lỗi ${r} ngày`, cls: "text-error" },
  ];
  const mine = MINE.map((id) => BY[id]);
  const nFb = sum(mine.map((p) => fbOpen(p).length));
  const statsO = [
    { n: String(mine.length), t: "gói đang chạy" },
    { n: String(MINE_UNITS), t: "đơn vị đang dùng" },
    { n: nf(sum(mine.map((p) => runsOf(p, r)))), t: `lượt chạy luồng ${r} ngày` },
    { n: String(sum(mine.map((p) => errsOf(p, r)))), t: `lỗi ${r} ngày`, cls: "text-error" },
    { n: String(nFb), t: "phản hồi chưa trả lời", cls: nFb ? "text-warning" : "" },
  ];
  const stats = owner ? statsO : statsA;
  const COLS = owner ? COLS_O : COLS_A;
  const filters = [["all", "Tất cả", ALL.length], ["warn", "Cần chú ý", nWarn], ["pause", "Tạm dừng", nPause]];

  // Gộp 11 gói còn lại
  const oRuns = sum(OTHERS.map((p) => runsOf(p, r)));
  const oErrs = sum(OTHERS.map((p) => errsOf(p, r)));
  const oPause = OTHERS.filter((p) => s.paused[p.id]).length;

  // Khung chi tiết
  const st = P ? stOf(P) : "ok";
  const pz = P ? s.paused[P.id] : null;
  const ret = P ? s.retired[P.id] : null;
  const told = P ? s.told[P.id] : null;
  const runs7 = P ? runsOf(P, 7) : 0;
  const prev7 = P ? sum(P.s.slice(-14, -7)) : 0;
  const runsR = P ? runsOf(P, r) : 0;
  const errsR = P ? errsIn(P, r) : [];
  const logs = P ? [...(s.logs[P.id] || []), ...P.log] : [];
  const fbs = P ? P.fb : [];
  const nOpen = P ? fbOpen(P).length : 0;
  const people = P && P.src === "shared" ? MAINT_TH.map((m) => m[1]).join(", ") : DEV;
  const durN = P && P.dur ? parseFloat(P.dur.replace(",", ".")) : 0;

  const openPause = () => set({ dlg: "pause", why: "" });
  const doPause = () => {
    if (!s.why.trim()) return;
    const why = s.why.trim();
    set((p) => ({ paused: { ...p.paused, [P.id]: { why, at: NOW, by: "Trần Minh Quân" } }, dlg: null, why: "", toast: `Đã tạm dừng ${P.name}. Mọi luồng dừng trong 1 phút; ${P.owner} và quản trị các đơn vị đang dùng đã nhận thông báo.` }));
    addLog(P.id, `Trần Minh Quân tạm dừng gói: ${why}`);
  };
  const resume = (p) => {
    set((x) => { const n = { ...x.paused }; delete n[p.id]; return { paused: n, toast: `Đã bật lại ${p.name}. Luồng chạy lại từ lần kích hoạt kế tiếp, không chạy bù.` }; });
    addLog(p.id, "Trần Minh Quân bật lại gói");
  };
  const openTell = () => {
    const e = errsIn(P, 7)[0];
    set({ dlg: "tell", msg: e ? `Luồng ${e.flow} lỗi ${e.n > 1 ? e.n + " lần" : ""} lúc ${e.at.slice(6)} ngày ${e.day}. Nhờ xem lại và báo khi đã sửa.`.replace("  ", " ") : "" });
  };
  const doTell = () => {
    const to = P.src === "shared" ? "Phạm Thu Hà, Lê Minh Tâm" : DEV;
    set((p) => ({ told: { ...p.told, [P.id]: NOW.slice(6) }, dlg: null, toast: `Đã gửi thông báo cho ${to}.` }));
    addLog(P.id, `Trần Minh Quân báo chủ gói${errsIn(P, 7)[0] ? ", kèm lỗi " + errsIn(P, 7)[0].at : ""}`);
  };
  const doRetire = () => {
    if (!s.rWhy.trim()) return;
    set((p) => ({ retired: { ...p.retired, [P.id]: { due: p.rDue } }, dlg: null, rWhy: "", toast: `${P.name} ngừng phát triển. ${P.units} đơn vị đang dùng đã nhận thông báo, hạn chuyển ${s.rDue}.` }));
    addLog(P.id, `${owner ? "Phạm Thu Hà" : "Trần Minh Quân"} ngừng phát triển gói, hạn chuyển ${s.rDue}`);
  };
  const sendReply = (fb) => {
    if (!s.reply.trim()) return;
    set((p) => ({ replied: { ...p.replied, [fb.id]: NOW }, replyTo: null, reply: "", toast: `Đã trả lời ${fb.by}.` }));
    addLog(P.id, `Phạm Thu Hà trả lời phản hồi “${fb.t}”`);
  };

  const openPeople = () => set({ dlg: "people", pWhy: "", pSeen: null });
  const seePeople = () => {
    if (!s.pWhy.trim()) return;
    const why = s.pWhy.trim();
    set({ pSeen: { why, at: NOW } });
    addLog(P.id, `Trần Minh Quân xem số liệu theo người · lý do: ${why}`);
  };
  const fmtU = (u) => (typeof u === "number" ? (owner && u < 5 ? "< 5" : nf(u)) : u);
  const versOf = (p) => p.vers || [{ v: p.ver, st: "Hiện hành", cls: "chip chip-ok", units: p.units, users: p.users, errs: errsOf(p, 7) }];

  const renderRow = (p) => {
    const on = P && P.id === p.id;
    const sp = stOf(p);
    const e = errsOf(p, r);
    const pzp = s.paused[p.id];
    return (
      <div key={p.id} className="border-t border-t-line">
        <div role="row" aria-selected={on} className={`${COLS} items-center relative py-3 text-[13.5px] cursor-pointer ${on ? "bg-[#f2f5fc]" : "hover:bg-[#f8f9fb]"}`} onClick={() => pick(p.id)}>
          {on ? <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary" /> : null}
          <span className="flex gap-2.5 items-center min-w-0">
            <span className={`${ICB} ${sp === "pause" ? "bg-error-bg text-error" : "bg-[#e8edf8] text-primary"}`}><Ic d={p.ic} s={16} /></span>
            <span className="min-w-0 leading-[1.35]">
              <b className="block font-semibold text-[13.5px] text-strong truncate">{p.name}</b>
              <small className={`flex items-center gap-1.5 text-[12px] ${NUM}`}>
                <span className="truncate">{verLine(p)}{s.retired[p.id] ? " · ngừng phát triển" : ""}</span>
                {p.roll ? <span className={p.roll[1] + " text-[10.5px] px-1.5 py-0 leading-[1.6] flex-none"}>{p.roll[0]}</span> : null}
              </small>
            </span>
          </span>
          {owner ? (
            <span><span className={TIER[p.tier][1]}>{TIER[p.tier][0]}</span></span>
          ) : (
            <>
              <span className="text-[13px]">{p.src === "official" ? "Chính thức" : "Đơn vị chia sẻ"}</span>
              <span className="text-[13px] truncate">{p.owner}</span>
            </>
          )}
          <span className={`text-right ${NUM}`}>{p.units}</span>
          <span className={`text-right ${NUM}`}>{p.users}</span>
          <span className={`text-right ${NUM}`}>{nf(runsOf(p, r))}</span>
          <span className="text-right">{e ? <span className={`chip chip-err font-semibold ${NUM}`}>{e}</span> : <span className={`text-muted ${NUM}`}>0</span>}</span>
          <span className={`text-right ${NUM} ${p.dur ? "" : "text-muted"}`}>{p.dur || "–"}</span>
          <span className={`text-right ${NUM}`}>{mb(p.size)}</span>
          {owner ? <span className={`text-right ${NUM}`}>{fbOpen(p).length ? <span className="text-warning font-medium">{fbOpen(p).length}</span> : <span className="text-muted">0</span>}</span> : null}
          <span className="pl-2"><span className={STATE[sp][1]}>{STATE[sp][0]}</span></span>
        </div>
        {pzp ? (
          <div className="flex items-center gap-3 pl-[63px] pr-5 py-2 bg-[#fff7f7] border-t border-t-error-line [border-top-style:dashed] text-[12.5px]">
            <Ic d={D.pause} s={14} className="text-error flex-none" />
            <span className="flex-1 min-w-0 truncate"><span className="text-error font-medium">Tạm dừng {pzp.at} · {pzp.by}</span><span className="text-muted"> · Lý do: </span><span className="text-fg">{pzp.why}</span></span>
            {owner ? null : <button className="btn sm min-h-7 py-0 flex-none" type="button" onClick={(ev) => { ev.stopPropagation(); resume(p); }}><Ic d={D.play} s={14} />Bật lại</button>}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <Shell nav={owner ? gvNav("health", "cv", { maker: true }) : adminNav("health")} who={owner ? WHO.ha : WHO.admin} badge="chip">
      <main className="content">
        <div className="page gap-4.5 pb-20">
          <header className="page-head items-start">
            <div className="min-w-0">
              <p className="eyebrow">{owner ? "Dựng gói › Sức khỏe gói" : "Quản trị › Sức khỏe gói"}</p>
              <h1>Sức khỏe gói</h1>
              <p className="sub mt-0.5">
                {owner
                  ? "Gói của Phòng Tổng hợp đang chạy ở các đơn vị. Số liệu đến hết 04/12."
                  : "Mọi gói đang chạy trên Công ty Demo. Số liệu đến hết 04/12."}
              </p>
            </div>
            <span className="grow" />
            <div className="flex gap-2.5 items-center mt-3">
              {owner ? null : (
                <div className="segmented inline-grid grid-cols-none [grid-auto-flow:column] [grid-auto-columns:max-content]" role="tablist" aria-label="Lọc gói">
                  {filters.map(([k, label, c]) => (
                    <button key={k} className={`${s.f === k ? "on" : ""} px-3`} type="button" role="tab" aria-selected={s.f === k} onClick={() => pickF(k)}>
                      {label}
                      <span className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11.5px] font-semibold ${NUM} ${k === "warn" && c ? "bg-warning-bg text-warning" : k === "pause" && c ? "bg-error-bg text-error" : s.f === k ? "bg-[#e8edf8] text-primary" : "bg-[#e6e8ec] text-muted"}`}>{c}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="segmented inline-grid grid-cols-none [grid-auto-flow:column] [grid-auto-columns:max-content]" role="radiogroup" aria-label="Khoảng thời gian">
                {[7, 30].map((k) => (
                  <button key={k} className={`${r === k ? "on" : ""} px-3.5`} type="button" role="radio" aria-checked={r === k} onClick={() => set({ rng: k, hov: null })}>{k} ngày</button>
                ))}
              </div>
            </div>
          </header>

          <div className="grid grid-cols-5 gap-3">
            {stats.map((x) => {
              const body = (<><b className={`text-[22px] leading-[1.2] font-bold ${NUM} ${x.cls || "text-strong"}`}>{x.n}</b><small className="text-[12.5px] text-muted">{x.t}</small></>);
              return x.k
                ? <button key={x.t} type="button" className={`${STAT} cursor-pointer hover:border-line-strong ${s.f === x.k && x.k !== "all" ? "border-primary" : ""}`} onClick={() => pickF(x.k)}>{body}</button>
                : <div key={x.t} className={STAT}>{body}</div>;
            })}
          </div>

          {/* Bảng gói */}
          <section className={SEC + " overflow-hidden"} role="table" aria-label="Gói đã cài">
            <div className={`${COLS} items-end py-2.5 text-[12.5px] font-medium text-muted bg-[#fbfbfc] leading-[1.35]`} role="row">
              <span>Gói</span>
              {owner ? <span>Tầng</span> : <><span>Nguồn</span><span>Chủ gói</span></>}
              <span className="text-right">Đơn vị<br />dùng</span>
              <span className="text-right">Người dùng<br />30 ngày</span>
              <span className="text-right">Lượt chạy<br />{r} ngày</span>
              <span className="text-right">Lỗi<br />{r} ngày</span>
              <span className="text-right">Thời gian<br />chạy TB</span>
              <span className="text-right">Dung<br />lượng</span>
              {owner ? <span className="text-right">Phản hồi<br />mở</span> : null}
              <span className="pl-2">Trạng thái</span>
            </div>
            {rows.map(renderRow)}
            {!owner && s.f === "all" ? (
              <>
                <div className="border-t border-t-line">
                  <button type="button" aria-expanded={s.more} onClick={() => set({ more: !s.more })}
                    className={`${COLS} items-center w-full py-3 border-0 bg-[#fbfbfc] hover:bg-[#f5f6f8] text-left [font:inherit] text-[13.5px] text-fg cursor-pointer`}>
                    <span className="flex gap-2.5 items-center min-w-0" title={OTHERS.map((p) => p.name).join(", ")}>
                      <span className={ICB + " bg-white border border-line-strong text-muted"}><Ic d={s.more ? D.up : D.down} s={16} w={2} /></span>
                      <span className="min-w-0 leading-[1.35]">
                        <b className="block font-semibold text-[13.5px] text-strong">{s.more ? "Thu gọn 11 gói khác" : "+ 11 gói khác"}</b>
                        <small className="text-[12px]">Bộ Giao việc (8) và 3 gói khác</small>
                      </span>
                    </span>
                    <span className="text-[13px]">Chính thức</span>
                    <span className="text-[13px]">{PCN}</span>
                    <span className={`text-right text-muted ${NUM}`}>3–38</span>
                    <span className="text-right text-muted">–</span>
                    <span className={`text-right ${NUM}`}>{nf(oRuns)}</span>
                    <span className="text-right">{oErrs ? <span className={`chip chip-err font-semibold ${NUM}`}>{oErrs}</span> : <span className={`text-muted ${NUM}`}>0</span>}</span>
                    <span className="text-right text-muted">–</span>
                    <span className={`text-right ${NUM}`}>{mb(sum(OTHERS.map((p) => p.size)))}</span>
                    <span className="pl-2">{oPause ? <span className="chip chip-err">{oPause} tạm dừng</span> : <span className="chip chip-ok">Ổn định</span>}</span>
                  </button>
                </div>
                {s.more ? OTHERS.map(renderRow) : null}
              </>
            ) : null}
            {!rows.length ? (
              <div className="border-t border-t-line px-5 py-8 flex flex-col items-center gap-1.5 text-center">
                <span className="w-10 h-10 rounded-full bg-success-bg text-success inline-flex items-center justify-center"><Ic d={D.check} s={18} w={2.2} /></span>
                <b className="text-[14px] font-semibold text-strong">{s.f === "pause" ? "Không có gói nào đang tạm dừng" : "Không có gói nào cần chú ý"}</b>
                <span className="text-[13px] text-muted">{s.f === "pause" ? "Mọi luồng của các gói đang chạy bình thường." : "Không gói nào vượt hạn mức hay lỗi lặp lại trong 7 ngày."}</span>
              </div>
            ) : null}
          </section>

          {/* Khung chi tiết gói đang chọn */}
          {P ? (
            <section className={SEC + " flex flex-col min-w-0"} aria-label="Chi tiết gói">
              <div className="flex gap-3.5 items-start px-5 pt-5 pb-4">
                <span className={`w-11 h-11 rounded-xl inline-flex items-center justify-center flex-none ${st === "pause" ? "bg-error-bg text-error" : "bg-[#e8edf8] text-primary"}`}><Ic d={P.ic} s={22} /></span>
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <h2 className="m-0 flex gap-2 items-center flex-wrap text-[19px] font-bold text-strong leading-[1.3]">
                    {P.name} <span className={NUM}>{verLine(P)}</span>
                    {P.tier ? <span className={TIER[P.tier][1] + " text-[12px]"}>{TIER[P.tier][0]}</span> : <span className="chip chip-plain text-[12px]">Chính thức</span>}
                    <span className={STATE[st][1] + " text-[12px]"}>{STATE[st][0]}</span>
                    {ret ? <span className="chip chip-plain text-[12px]"><Ic d={D.archive} s={12} w={2} />Ngừng phát triển</span> : null}
                  </h2>
                  <p className="m-0 text-[13px] text-muted leading-[1.5]">
                    {P.src === "official" ? "Chính thức" : "Đơn vị chia sẻ"} · chủ gói {P.owner} · {P.units} đơn vị · {P.users} người
                    {P.note ? <> · {P.note}</> : null}
                    {ret ? <> · không nhận cài mới, hạn chuyển {ret.due}</> : null}
                    {P.pending ? <> · <a className="text-warning font-medium no-underline hover:underline" href={owner ? "#/MakerSubmit" : "#/StoreReview"}>{P.pending}</a></> : null}
                  </p>
                </div>
                <div className="flex gap-2 items-center flex-none">
                  {owner ? (
                    <>
                      {ret ? null : <button className="btn" type="button" onClick={() => set({ dlg: "retire", rWhy: "" })}><Ic d={D.archive} s={16} />Ngừng phát triển…</button>}
                      <a className="btn no-underline text-fg hover:text-fg" href="#/MakerStudio"><Ic d={D.wrench} s={16} />Mở xưởng dựng</a>
                    </>
                  ) : (
                    <>
                      {told
                        ? <span className="btn pointer-events-none text-success border-success/30"><Ic d={D.check} s={16} w={2.2} />Đã báo {told}</span>
                        : <button className="btn" type="button" onClick={openTell}><Ic d={D.send} s={16} />Báo chủ gói</button>}
                      {ret ? null : <button className="btn" type="button" onClick={() => set({ dlg: "retire", rWhy: "" })}><Ic d={D.archive} s={16} />Ngừng phát triển…</button>}
                      {pz
                        ? <button className="btn primary" type="button" onClick={() => resume(P)}><Ic d={D.play} s={16} />Bật lại</button>
                        : <button className="btn danger" type="button" onClick={openPause}><Ic d={D.pause} s={16} />Tạm dừng gói</button>}
                    </>
                  )}
                </div>
              </div>

              {pz ? (
                <div className="mx-5 mb-4 flex gap-2.5 items-start px-3.5 py-3 rounded-xl bg-error-bg border border-error-line">
                  <Ic d={D.pause} s={16} className="text-error flex-none mt-0.5" />
                  <span className="flex-1 text-[13.5px] text-fg leading-[1.5]">
                    <b className="font-semibold text-error">Tạm dừng {pz.at} · {pz.by}.</b> Mọi luồng của gói đã dừng trên toàn công ty; trang của gói hiện Đang bảo trì. Dữ liệu và quyền đã cấp giữ nguyên.
                    <span className="block text-[13px] text-muted mt-0.5">Lý do: <span className="text-fg">{pz.why}</span></span>
                  </span>
                </div>
              ) : P.warn ? (
                <div className="mx-5 mb-4 flex gap-2.5 items-start px-3.5 py-3 rounded-xl bg-warning-bg border border-warning-line">
                  <Ic d={D.alert} s={16} className="text-warning flex-none mt-0.5" />
                  <span className="flex-1 text-[13.5px] text-fg leading-[1.5]">
                    <b className="font-semibold text-warning">Cảnh báo.</b> {P.warn} Hệ thống đã báo {owner ? "bạn và Lê Minh Tâm" : "chủ gói"} lúc 07:01. Lỗi liên tục quá 1 giờ thì luồng tự tạm dừng.
                  </span>
                </div>
              ) : null}

              <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] border-t border-t-line">
                {/* Trái: biểu đồ, lỗi, phản hồi */}
                <div className="p-5 flex flex-col gap-5 min-w-0">
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-3">
                        <h3 className={H3 + " flex-1"}>Lượt chạy và lỗi {r === 7 ? 14 : 30} ngày</h3>
                      {Math.max(...P.s) ? (
                        <div className="flex gap-3.5 items-center text-[12px] text-muted flex-none">
                          <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2.5 h-2.5 rounded-[3px] bg-[#3d68c4]" />Ngày làm việc</span>
                          <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2.5 h-2.5 rounded-[3px] bg-[#b8c6e6]" />Cuối tuần</span>
                          <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2.5 h-2.5 rounded-full bg-error" />Ngày có lỗi</span>
                        </div>
                      ) : null}
                      </div>
                      <span className="text-[12.5px] text-muted">
                        {P.flows ? <>Luồng {P.flows} · </> : null}
                        {r === 7
                          ? <><b className={`font-semibold text-fg ${NUM}`}>{nf(runs7)}</b> lượt tuần này, tuần trước {nf(prev7)}{prev7 ? <> ({pct1(((runs7 - prev7) / prev7) * 100)})</> : null}</>
                          : <><b className={`font-semibold text-fg ${NUM}`}>{nf(runsR)}</b> lượt 30 ngày</>}
                      </span>
                    </div>
                    {Math.max(...P.s.slice(r === 7 ? -14 : -30)) ? (
                      <RunChart p={P} n={r === 7 ? 14 : 30} hov={s.hov} onHov={(i) => set({ hov: i })} />
                    ) : (
                      <div className="h-[140px] rounded-xl border border-line bg-[#fbfbfc] flex flex-col items-center justify-center gap-1.5 text-center px-6">
                        <Ic d={D.bolt} s={18} className="text-muted" />
                        <span className="text-[13px] text-muted max-w-[420px]">{P.noFlow}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className={H4}>Lỗi gần đây</h4>
                      <span className={`text-[12px] text-muted ${NUM}`}>{sum(errsR.map((e) => e.n))} lỗi {r} ngày</span>
                    </div>
                    {errsR.length ? (
                      <ul className="list-none m-0 p-0 border border-line rounded-xl overflow-hidden">
                        {errsR.map((e) => (
                          <li key={e.at} className="flex gap-3 items-start px-3.5 py-3 border-t border-t-line first:border-t-0">
                            <span className="w-6 h-6 mt-px rounded-full bg-error-bg text-error inline-flex items-center justify-center flex-none"><Ic d={D.alert} s={13} w={2.2} /></span>
                            <span className="flex-1 min-w-0 leading-[1.5]">
                              <span className="flex items-center gap-2 text-[13px]">
                                <span className={`text-muted ${NUM}`}>{e.at}</span>
                                <span className="inline-flex gap-1 items-center font-medium text-strong"><Ic d={D.bolt} s={12} w={2} className="text-muted" />Luồng {e.flow}</span>
                                <span className="grow" />
                                <span className={`chip ${e.n > 1 ? "chip-err" : "chip-plain"} flex-none ${NUM}`}>{e.n > 1 ? `lặp ${e.n} lần` : "1 lần"}</span>
                              </span>
                              <span className="block text-[13.5px] text-fg">{e.msg}</span>
                              {e.fix ? <span className="block text-[12.5px] text-muted">{e.fix}.</span> : null}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="m-0 flex gap-2 items-center text-[13px] text-muted px-3.5 py-3 rounded-xl border border-line"><Ic d={D.check} s={14} w={2.2} className="text-success" />Không có lỗi trong {r} ngày.</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 min-h-8">
                      <h4 className={H4}>Phiên bản đang dùng</h4>
                      <span className="text-[12px] text-muted">số gộp theo đơn vị</span>
                      <span className="grow" />
                      {owner ? null : <button className="btn sm" type="button" onClick={openPeople}><Ic d={D.users} s={15} />Xem theo người…</button>}
                    </div>
                    <div className="border border-line rounded-xl overflow-hidden" role="table" aria-label="Phiên bản đang dùng">
                      <div className="grid grid-cols-[64px_minmax(0,1fr)_64px_92px_64px] gap-3 items-end px-3.5 py-2 bg-[#fbfbfc] text-[12px] font-medium text-muted leading-[1.35]" role="row">
                        <span>Bản</span><span>Trạng thái</span><span className="text-right">Đơn vị<br />dùng</span><span className="text-right">Người dùng<br />30 ngày</span><span className="text-right">Lỗi<br />7 ngày</span>
                      </div>
                      {versOf(P).map((v) => (
                        <div key={v.v} className="grid grid-cols-[64px_minmax(0,1fr)_64px_92px_64px] gap-3 items-center px-3.5 py-2.5 border-t border-t-line text-[13.5px]" role="row">
                          <b className={`font-semibold text-strong ${NUM}`}>{v.v}</b>
                          <span className="min-w-0"><span className={v.cls + " text-[12px]"}>{v.st}</span></span>
                          <span className={`text-right ${NUM}`}>{v.units}</span>
                          <span className={`text-right ${NUM}`}>{fmtU(v.users)}</span>
                          <span className="text-right">{v.errs ? <span className={`chip chip-err font-semibold ${NUM}`}>{v.errs}</span> : <span className={`text-muted ${NUM}`}>0</span>}</span>
                        </div>
                      ))}
                      {P.rid ? (
                        <a className="flex items-center gap-2 px-3.5 py-2.5 border-t border-t-line bg-[#fbfbfc] text-[13px] font-medium no-underline hover:bg-[#f5f7fc]" href={`#/PackRollout?r=${P.rid}`}>
                          <Ic d={D.layers} s={15} className="flex-none" />Mở triển khai<span className="grow" /><Ic d={D.arrow} s={14} w={2} className="flex-none" />
                        </a>
                      ) : null}
                    </div>
                    {owner ? <span className="text-[12px] text-muted">Nhóm dưới 5 người hiện “&lt; 5”.</span> : null}
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className={H4}>Phản hồi mở: {nOpen}</h4>
                    </div>
                    {fbs.length ? (
                      <ul className="list-none m-0 p-0 border border-line rounded-xl overflow-hidden">
                        {fbs.map((fb) => {
                          const done = s.replied[fb.id];
                          const open = s.replyTo === fb.id;
                          return (
                            <li key={fb.id} className="flex flex-col gap-2.5 px-3.5 py-3 border-t border-t-line first:border-t-0">
                              <div className="flex gap-3 items-start">
                                <span className="w-6 h-6 mt-px rounded-full bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.chat} s={12} w={2} /></span>
                                <span className="flex-1 min-w-0 leading-[1.5]">
                                  <span className="block text-[13.5px] text-strong font-medium">{fb.t}</span>
                                  <span className="block text-[12.5px] text-muted">{fb.kind} · {fb.by} · {fb.at}</span>
                                </span>
                                {done
                                  ? <span className="chip chip-ok flex-none"><Ic d={D.check} s={12} w={2.4} />Đã trả lời {done.slice(6)}</span>
                                  : owner
                                    ? (open ? null : <button className="btn sm flex-none" type="button" onClick={() => set({ replyTo: fb.id, reply: "" })}><Ic d={D.chat} s={14} />Trả lời phản hồi</button>)
                                    : <span className="chip chip-info flex-none">Chưa trả lời</span>}
                              </div>
                              {open && !done ? (
                                <div className="flex flex-col gap-2 pl-9">
                                  <textarea className="input text-[13.5px] py-2 h-auto" rows={2} aria-label="Trả lời phản hồi" placeholder={`Trả lời ${fb.by}…`} value={s.reply} onChange={(ev) => set({ reply: ev.target.value })} />
                                  <div className="flex gap-2 items-center">
                                    <span className="text-[12px] text-muted flex-1">{fb.by} nhận thông báo khi bạn gửi.</span>
                                    <button className="btn sm" type="button" onClick={() => set({ replyTo: null, reply: "" })}>Hủy</button>
                                    <button className="btn sm primary" type="button" disabled={!s.reply.trim()} onClick={() => sendReply(fb)}><Ic d={D.send} s={14} />Gửi trả lời</button>
                                  </div>
                                </div>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="m-0 text-[13px] text-muted px-3.5 py-3 rounded-xl border border-line">Không có phản hồi mở.</p>
                    )}
                  </div>
                </div>

                {/* Phải: hạn mức, người phụ trách, nhật ký */}
                <div className="p-5 flex flex-col gap-5 border-l border-l-line bg-[#fcfcfd] rounded-br-2xl min-w-0">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <h4 className={H4}>Hạn mức</h4>
                      <span className="text-[12px] text-muted">{P.q ? "đã nâng cho gói này" : "mặc định của hệ thống"}</span>
                    </div>
                    <QuotaRow label="Lượt chạy" v={nf(runs7)} max={`${nf((P.q || Q0).runs)} mỗi tuần`} f={runs7 / (P.q || Q0).runs} />
                    <QuotaRow label="Dung lượng" v={mb(P.size)} max={mb((P.q || Q0).size)} f={P.size / (P.q || Q0).size} />
                    <QuotaRow label="Thời gian chạy TB" v={P.dur || "–"} max={`giới hạn ${(P.q || Q0).dur} s mỗi lượt`} f={durN / (P.q || Q0).dur} />
                    {P.q && P.q.raised ? <span className="text-[12px] text-muted">{P.q.raised} · Trần Minh Quân</span> : null}
                  </div>

                  <div className="flex flex-col gap-2.5 pt-4 border-t border-t-line">
                    <h4 className={H4}>Người phụ trách</h4>
                    <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-x-3 gap-y-2 text-[13px] items-center">
                      <span className="text-muted">Chủ gói</span>
                      <span className="text-fg">{P.owner}</span>
                      <span className="text-muted self-start pt-1">Người bảo trì</span>
                      {P.src === "shared" ? (
                        <span className="flex flex-col gap-1.5">
                          {MAINT_TH.map(([av, n]) => (
                            <span key={n} className="flex gap-2 items-center"><span className="avatar w-6.5 h-6.5 text-[10px] flex-none">{av}</span><span className="text-fg">{n}{owner && n === "Phạm Thu Hà" ? <span className="text-muted"> (bạn)</span> : null}</span></span>
                          ))}
                        </span>
                      ) : (
                        <span className="flex gap-2 items-center pt-0.5"><span className="w-6.5 h-6.5 rounded-full bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.users} s={13} /></span><span className="text-fg">{people}</span></span>
                      )}
                      {P.unitList ? (<><span className="text-muted">Đơn vị dùng</span><span className="text-fg">{P.unitList}</span></>) : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-4 border-t border-t-line">
                    <h4 className={H4}>Nhật ký</h4>
                    <ul className="list-none m-0 p-0 flex flex-col">
                      {logs.map(([at, t], i) => (
                        <li key={i} className="relative flex gap-3 items-start pb-2.5 last:pb-0">
                          {i < logs.length - 1 ? <span className="absolute left-[3.5px] top-3 bottom-0 w-px bg-line-strong" /> : null}
                          <span className={`relative w-2 h-2 mt-1.5 rounded-full flex-none ${i === 0 && s.logs[P.id] ? "bg-primary" : "bg-[#c3c8d1]"}`} />
                          <span className="flex-1 min-w-0 leading-[1.5] text-[13px]">
                            <span className={`text-muted ${NUM}`}>{at}</span>
                            <span className="block text-fg">{t}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </main>

      {s.dlg === "pause" && P ? (
        <Dialog title={`Tạm dừng ${P.name}?`} sub={`${P.units} đơn vị · ${P.users} người dùng 30 ngày`} icon={D.pause} tone="err" onClose={() => set({ dlg: null })}>
          <p>Mọi luồng của gói dừng trên toàn công ty trong 1 phút. Trang của gói hiện Đang bảo trì. Dữ liệu giữ nguyên.</p>
          <ul className="list-none m-0 p-0 flex flex-col gap-1.5 text-[13px]">
            <li className="flex gap-2 items-start"><Ic d={D.bell} s={14} className="text-muted flex-none mt-0.5" /><span>Báo chủ gói {P.owner} và quản trị {P.units} đơn vị đang dùng.</span></li>
            <li className="flex gap-2 items-start"><Ic d={D.play} s={14} className="text-muted flex-none mt-0.5" /><span>Khi bật lại, luồng chạy từ lần kích hoạt kế tiếp, không chạy bù.</span></li>
          </ul>
          <label className="af mt-1">
            <span className="af-label">Lý do<span className="req-star"> *</span></span>
            <textarea className="input text-[13.5px] py-2 h-auto" rows={3} aria-label="Lý do tạm dừng" placeholder="Chủ gói và các đơn vị đang dùng thấy lý do này" value={s.why} onChange={(e) => set({ why: e.target.value })} />
          </label>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn danger" type="button" disabled={!s.why.trim()} onClick={doPause}><Ic d={D.pause} s={16} />Tạm dừng gói</button>
          </div>
        </Dialog>
      ) : null}

      {s.dlg === "tell" && P ? (
        <Dialog title={`Báo chủ gói ${P.name}`} sub={`Chủ gói ${P.owner}`} icon={D.send} onClose={() => set({ dlg: null })}>
          <div className="af">
            <span className="af-label">Gửi tới</span>
            <div className="flex flex-wrap gap-1.5">
              {(P.src === "shared" ? MAINT_TH : [["", DEV]]).map(([av, n]) => (
                <span key={n} className="inline-flex gap-1.5 items-center h-8 pl-1 pr-2.5 rounded-full border border-line-strong bg-white text-[13px]">
                  {av ? <span className="avatar w-6 h-6 text-[9.5px]">{av}</span> : <span className="w-6 h-6 rounded-full bg-[#e8edf8] text-primary inline-flex items-center justify-center"><Ic d={D.users} s={12} /></span>}
                  {n}
                </span>
              ))}
            </div>
          </div>
          {errsIn(P, 7)[0] ? (
            <div className="af">
              <span className="af-label">Kèm lỗi</span>
              <div className="flex gap-2.5 items-start px-3 py-2.5 rounded-xl bg-error-bg border border-error-line text-[13px] leading-[1.5]">
                <Ic d={D.alert} s={14} w={2} className="text-error flex-none mt-0.5" />
                <span><span className={`text-muted ${NUM}`}>{errsIn(P, 7)[0].at}</span> · Luồng {errsIn(P, 7)[0].flow} · lặp {errsIn(P, 7)[0].n} lần<span className="block text-fg">{errsIn(P, 7)[0].msg}</span></span>
              </div>
            </div>
          ) : null}
          <label className="af">
            <span className="af-label">Lời nhắn</span>
            <textarea className="input text-[13.5px] py-2 h-auto" rows={3} aria-label="Lời nhắn cho chủ gói" placeholder="Cần chủ gói làm gì" value={s.msg} onChange={(e) => set({ msg: e.target.value })} />
          </label>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" onClick={doTell}><Ic d={D.send} s={16} />Gửi thông báo</button>
          </div>
        </Dialog>
      ) : null}

      {s.dlg === "people" && P ? (
        s.pSeen ? (
          <Dialog title="Số liệu theo người" sub={`${P.name} · lần xem đã ghi nhật ký lúc ${s.pSeen.at}`} icon={D.users} w="w-[680px]" onClose={() => set({ dlg: null })}>
            <p className="text-[13px] text-muted">Lý do: <span className="text-fg">{s.pSeen.why}</span></p>
            <div className="border border-line rounded-xl overflow-hidden" role="table" aria-label="Số liệu theo người">
              <div className="grid grid-cols-[minmax(0,1fr)_120px_76px_96px_112px] gap-3 px-3.5 py-2 bg-[#fbfbfc] text-[12px] font-medium text-muted leading-[1.35] items-end" role="row">
                <span>Người</span><span>Đơn vị</span><span>Phiên bản</span><span className="text-right">Lượt mở trang 7 ngày</span><span className="text-right">Lần dùng gần nhất</span>
              </div>
              {PEOPLE.map(([av, n, k, at]) => (
                <div key={n} className="grid grid-cols-[minmax(0,1fr)_120px_76px_96px_112px] gap-3 items-center px-3.5 py-2 border-t border-t-line text-[13.5px]" role="row">
                  <span className="flex gap-2.5 items-center min-w-0"><span className="avatar w-7 h-7 text-[10.5px] flex-none">{av}</span><span className="truncate text-fg">{n}</span></span>
                  <span className="text-[13px] truncate">Phòng Tổng hợp</span>
                  <span><span className={`chip chip-plain ${NUM}`}>{VER_TH[P.id] || P.ver}</span></span>
                  <span className={`text-right ${NUM}`}>{k}</span>
                  <span className={`text-right text-[13px] ${NUM}`}>{at}</span>
                </div>
              ))}
              <div className={`px-3.5 py-2 border-t border-t-line bg-[#fbfbfc] text-[12.5px] text-muted ${NUM}`}>Sắp theo lần dùng gần nhất · 5 trong {P.users} người dùng 30 ngày</div>
            </div>
            <div className="dlg-actions">
              <button className="btn" type="button" onClick={() => set({ dlg: null })}>Đóng</button>
            </div>
          </Dialog>
        ) : (
          <Dialog title="Xem số liệu theo người" sub={`${P.name} · ${P.units} đơn vị · ${P.users} người dùng 30 ngày`} icon={D.users} onClose={() => set({ dlg: null })}>
            <div className="flex gap-2.5 items-start px-3.5 py-3 rounded-xl bg-warning-bg border border-warning-line text-[13.5px] leading-[1.5]">
              <Ic d={D.alert} s={16} className="text-warning flex-none mt-0.5" />
              <span>Số liệu theo từng người là thông tin cá nhân. Chỉ xem khi cần hỗ trợ hoặc xử lý sự cố. Lần xem này được ghi vào nhật ký.</span>
            </div>
            <label className="af mt-1">
              <span className="af-label">Lý do<span className="req-star"> *</span></span>
              <textarea className="input text-[13.5px] py-2 h-auto" rows={3} aria-label="Lý do xem theo người" placeholder="Hỗ trợ hoặc sự cố cần xem" value={s.pWhy} onChange={(e) => set({ pWhy: e.target.value })} />
            </label>
            <div className="dlg-actions">
              <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
              <button className="btn primary" type="button" disabled={!s.pWhy.trim()} onClick={seePeople}>Xem</button>
            </div>
          </Dialog>
        )
      ) : null}

      {s.dlg === "retire" && P ? (
        <Dialog title={`Ngừng phát triển ${P.name}?`} sub={`${P.units} đơn vị đang dùng`} icon={D.archive} onClose={() => set({ dlg: null })}>
          <p>Gói không nhận cài mới. Đơn vị đang dùng được báo và dùng tiếp đến hạn chuyển. Chủ gói chuyển được gói cho đơn vị khác bảo trì.</p>
          <label className="af mt-1">
            <span className="af-label">Hạn chuyển</span>
            <select className="input" aria-label="Hạn chuyển" value={s.rDue} onChange={(e) => set({ rDue: e.target.value })}>
              {["31/01/2027", "28/02/2027", "31/03/2027"].map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <label className="af">
            <span className="af-label">Lý do<span className="req-star"> *</span></span>
            <textarea className="input text-[13.5px] py-2 h-auto" rows={3} aria-label="Lý do ngừng phát triển" placeholder="Các đơn vị đang dùng thấy lý do này" value={s.rWhy} onChange={(e) => set({ rWhy: e.target.value })} />
          </label>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" disabled={!s.rWhy.trim()} onClick={doRetire}>Ngừng phát triển</button>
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
