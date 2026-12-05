import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { adminNav, WHO } from "../shared/nav.js";

/* 7e · Duyệt gói: Trần Minh Quân (nhóm duyệt kho) duyệt bản 1.0.0 của gói Đăng ký suất ăn do Phạm Thu Hà gửi ở 7d. */

const D = {
  meal: "M4 11h16a8 8 0 0 1-16 0zM8 4.5v3M12 3.5v4M16 4.5v3",
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v5",
  asset: "M4 7h16v12H4zM9 7V4.5h6V7M4 12h16",
  star: "M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  car: "M5 16h14M6 16l1.5-6h9L18 16M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  check: "M5 12.5 10 17l9-10",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  x: "M6 6l12 12M18 6 6 18",
  store: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4z",
  user: "M18 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 6 18.5V20M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  unit: "M4 21V9l8-6 8 6v12M9 21v-6h6v6M3 21h18",
  bot: "M8 9h8v8H8zM12 5v4M6 13H4M20 13h-2M10 13h.01M14 13h.01",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  play: "M7 4.5v15l12-7.5z",
  ext: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
  chat: "M4 5h16v11H8l-4 4z",
  msg: "M4 5h16v11H9l-5 4z M8 9.5h8M8 12.5h5",
  shuffle: "M4 7h11l-3-3M20 17H9l3 3M15 7l5 0M4 17h5",
  arrow: "M9 6l6 6-6 6",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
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
const Was = ({ children }) => <span className="rounded-[5px] px-1 py-px bg-error-bg text-error">{children}</span>;
const Now = ({ children }) => <span className="rounded-[5px] px-1 py-px bg-success-bg text-success font-medium">{children}</span>;

const NOW = "05/12 09:40";

/* Phiếu kiểm: 12 mục như 7d. flag: mục không đạt của từng lượt. */
const CHECKS = [
  ["Luật D3, D4", ["Không gửi hay duyệt hồ sơ thay người", "Không ghi vào nguồn ngoài", "Chỉ gọi máy chủ đã khai", "Không chạy mã"]],
  ["Quyền", ["Mọi truy cập ra ngoài gói có trong quyền xin", "Trường nhạy cảm đã đánh dấu"]],
  ["Chi phí", ["Công thức không lồng quá sâu", "Luồng trong giới hạn", "Truy vấn có chỉ mục"]],
  ["Phụ thuộc", ["Gói cần có trong kho, đúng phiên bản", "Tên không trùng"]],
  ["Kịch bản thử", ["Kịch bản thử chạy đạt"]],
];
const CHECK_N = CHECKS.reduce((n, g) => n + g[1].length, 0);
const ST = {
  ok: { ic: D.check, cls: "bg-success-bg text-success", label: "Đạt", txt: "text-success" },
  warn: { ic: D.alert, cls: "bg-white text-warning", label: "Cảnh báo", txt: "text-warning" },
  err: { ic: D.x, cls: "bg-white text-error", label: "Lỗi", txt: "text-error" },
};

const P_CORE = [
  { ic: D.user, t: "Đọc bảng lõi Tài khoản (tên, đơn vị)" },
  { ic: D.unit, t: "Đọc Cây đơn vị" },
];
const ATTT_ZALO = { role: "An toàn thông tin", ic: D.shield, who: "Nhóm an toàn thông tin, Phòng CNTT", why: <>Vì gói gửi qua máy chủ <Code>zalo_gateway</Code></> };

/* Các lượt duyệt. Hàng chờ cùng dữ liệu với thẻ "Chờ duyệt" của 2d; lượt Đăng ký suất ăn khớp 7d. */
const ITEMS = {
  meal: {
    name: "Đăng ký suất ăn", ic: D.meal, ver: "1.0.0", from: "0.9.2", unit: "Phòng Tổng hợp", by: "Phạm Thu Hà", av: "PH", newToStore: true, sent: "03/12 10:20", date: "03/12", due: "08/12", left: "Còn 2 ngày làm việc",
    st: "wait", major: true, desc: "Đăng ký suất ăn trưa theo ngày, tổng hợp gửi bếp lúc chốt.",
    reviewers: [{ ...ATTT_ZALO, st: "ok", at: "04/12" }],
    log: ["Món chọn từ Thực đơn tuần thay vì gõ tay.", "Gửi danh sách cho bếp qua Zalo lúc chốt.", "Thêm trang Thực đơn tuần."],
    check: { at: "03/12 10:14", flag: { "Truy vấn có chỉ mục": ["warn", "Bộ lọc theo Ngày ở trang Suất ăn hôm nay chưa có chỉ mục. Máy tạo chỉ mục khi cài."] } },
    perms: [
      { ...P_CORE[0], why: "Hiện tên người đăng ký" },
      { ...P_CORE[1], why: "Tổng hợp suất ăn theo phòng" },
      { ic: D.send, t: <>Gửi qua kênh Zalo, máy chủ đã khai <Code>zalo_gateway</Code></>, why: "Gửi danh sách cho bếp lúc chốt", isNew: true, ext: true },
      { ic: D.key, t: <>Tên bí mật <Code>zalo_bep_token</Code></>, why: "Không mang giá trị; người cài chọn bí mật của họ" },
      { ic: D.bot, t: "Công cụ trợ lý chỉ đọc", why: "Đếm suất ăn hôm nay" },
    ],
    diffTitle: "So với 0.9.2",
    diff: [
      { ic: D.table, obj: "Bảng Suất ăn", rows: [
        { tag: ["Đổi kiểu", "chip-warn"], t: <>Trường <b className="font-semibold text-strong">Món</b> đổi kiểu <Was>Văn bản</Was> → <Now>Liên kết tới Thực đơn</Now></>, chip: "Có bước chuyển dữ liệu", sub: "Chạy thử bước chuyển trên 40 dòng mẫu: 40/40 dòng khớp." },
        { tag: ["Xóa trường", "chip-err"], t: <>Xóa trường <b className="font-semibold text-strong">Ghi chú bếp</b></>, sub: "Dữ liệu cũ của trường còn trong ảnh chụp trước khi cập nhật." },
      ] },
      { ic: D.bolt, obj: "Luồng Tổng hợp gửi bếp", rows: [{ tag: ["Thêm bước", "chip-info"], t: <>Thêm bước <b className="font-semibold text-strong">Gửi Zalo</b> sau bước Tổng hợp theo phòng</> }] },
      { ic: D.grid, obj: "Trang Thực đơn tuần", rows: [{ tag: ["Mới", "chip-ok"], t: "Trang mới, đọc bảng Thực đơn" }] },
      { ic: D.key, obj: "Quyền", rows: [{ tag: ["Quyền mới", "chip-warn"], t: <>Thêm Gửi qua kênh Zalo <Code>zalo_gateway</Code>, tên bí mật <Code>zalo_bep_token</Code></> }] },
    ],
    objs: ["Bảng Suất ăn", "Bảng Thực đơn", "Biểu mẫu Đăng ký suất ăn", "Luồng Tổng hợp gửi bếp", "Luồng Nhắc đăng ký", "Trang Suất ăn hôm nay", "Trang Thực đơn tuần", "Quyền gói xin"],
    backObjs: ["Bảng Suất ăn", "Luồng Tổng hợp gửi bếp", "Trang Thực đơn tuần", "Quyền gói xin", "Cả gói"],
    threads: [{ obj: "Luồng Tổng hợp gửi bếp", ic: D.bolt, items: [{ who: "Nhóm an toàn thông tin", role: "An toàn thông tin", sys: true, at: "04/12 09:15", t: "Tin nhắn gửi bếp chỉ có số suất theo phòng, không có tên người. Đồng ý." }] }],
    roles: [["nv", "Nhân viên"], ["tp", "Trưởng phòng"], ["nn", "Người nhận bản tổng hợp"]],
    tests: [["Đăng ký rồi chốt danh sách", "Đạt · 12 bước"], ["Hủy suất sau giờ chốt bị chặn", "Đạt · 4 bước"]],
  },
  train: {
    name: "Theo dõi đào tạo", ic: D.cap, ver: "0.3.0", unit: "Phòng PTPM", sent: "02/12 16:40", date: "02/12", due: "07/12",
    st: "blocked", desc: "Kế hoạch đào tạo, đăng ký khóa học, ghi nhận chứng chỉ.",
    reviewers: [],
    check: { at: "02/12 16:38", flag: { "Chỉ gọi máy chủ đã khai": ["err", "Luồng “Đồng bộ chứng chỉ” gọi một địa chỉ không có trong danh sách máy chủ đã khai."] } },
    perms: [{ ...P_CORE[0], why: "Hiện người học" }, { ...P_CORE[1], why: "Lọc kế hoạch theo phòng" }],
    diffTitle: "Bên trong gói",
    diff: [
      { ic: D.table, obj: "Bảng", rows: [{ tag: ["Mới", "chip-ok"], t: "Khóa học · Đăng ký học · Chứng chỉ" }] },
      { ic: D.form, obj: "Biểu mẫu", rows: [{ tag: ["Mới", "chip-ok"], t: "Đăng ký khóa học" }] },
      { ic: D.bolt, obj: "Luồng tự động", rows: [{ tag: ["Mới", "chip-ok"], t: "Nhắc khóa học sắp mở" }, { tag: ["Lỗi kiểm", "chip-err"], t: "Đồng bộ chứng chỉ" }] },
      { ic: D.grid, obj: "Trang", rows: [{ tag: ["Mới", "chip-ok"], t: "Lịch đào tạo" }] },
    ],
    objs: ["Bảng Khóa học", "Luồng Đồng bộ chứng chỉ", "Trang Lịch đào tạo"],
    backObjs: ["Luồng Đồng bộ chứng chỉ", "Cả gói"],
    threads: [],
    roles: [["nv", "Nhân viên"], ["tp", "Trưởng phòng"]],
    tests: [["Đăng ký khóa học rồi ghi chứng chỉ", "Đạt · 9 bước"]],
  },
  asset: {
    name: "Sổ tài sản", ic: D.asset, ver: "1.0.0", from: "0.9.0", unit: "Phòng Kế toán", av: "KT", sent: "01/12 15:05", date: "01/12", due: "04/12", left: "Quá hạn 1 ngày", over: true,
    st: "wait", major: true, desc: "Thêm trang bàn giao tài sản và luồng nhắc bảo dưỡng.",
    reviewers: [],
    log: ["Thêm trang Bàn giao tài sản.", "Nhắc người giữ tài sản trước kỳ bảo dưỡng."],
    check: { at: "01/12 15:02", flag: {} },
    perms: [{ ...P_CORE[0], why: "Hiện người giữ tài sản" }, { ...P_CORE[1], why: "Lọc tài sản theo phòng" }],
    diffTitle: "So với 0.9.0",
    diff: [
      { ic: D.grid, obj: "Trang Bàn giao tài sản", rows: [{ tag: ["Mới", "chip-ok"], t: "Trang mới, ghi bảng Bàn giao" }] },
      { ic: D.bolt, obj: "Luồng Nhắc bảo dưỡng", rows: [{ tag: ["Mới", "chip-ok"], t: "Nhắc người giữ tài sản trước kỳ bảo dưỡng 7 ngày" }] },
      { ic: D.key, obj: "Quyền", rows: [{ tag: ["Không đổi", "chip-plain"], t: "Không thêm quyền" }] },
    ],
    objs: ["Bảng Tài sản", "Bảng Bàn giao", "Trang Bàn giao tài sản", "Luồng Nhắc bảo dưỡng"],
    backObjs: ["Trang Bàn giao tài sản", "Luồng Nhắc bảo dưỡng", "Bảng Bàn giao", "Cả gói"],
    threads: [],
    roles: [["nv", "Nhân viên"], ["kt", "Phòng Kế toán"]],
    tests: [["Bàn giao rồi nhận lại tài sản", "Đạt · 8 bước"]],
  },
  vote: {
    name: "Bình chọn nhân viên tháng", ic: D.star, ver: "1.0.0", unit: "Phòng PTPM", sent: "21/11 11:02", date: "24/11",
    st: "back", at: "24/11 14:20", desc: "Bình chọn ẩn danh mỗi tháng.",
    reason: "Phiếu bình chọn lưu tên người bầu, trái với mô tả “ẩn danh”. Sửa rồi gửi lại.", reasonObjs: ["Bảng Phiếu bầu"],
    reviewers: [],
    check: { at: "21/11 10:58", flag: { "Trường nhạy cảm đã đánh dấu": ["warn", "Bảng Phiếu bầu có cột Người bầu, chưa đánh dấu nhạy cảm."] } },
    perms: [{ ...P_CORE[0], why: "Chọn người được bình chọn" }, { ...P_CORE[1], why: "Gom kết quả theo phòng" }],
    diffTitle: "Bên trong gói",
    diff: [
      { ic: D.table, obj: "Bảng", rows: [{ tag: ["Mới", "chip-ok"], t: "Đợt bình chọn · Phiếu bầu" }] },
      { ic: D.form, obj: "Biểu mẫu", rows: [{ tag: ["Mới", "chip-ok"], t: "Phiếu bình chọn" }] },
      { ic: D.grid, obj: "Trang", rows: [{ tag: ["Mới", "chip-ok"], t: "Kết quả bình chọn" }] },
    ],
    objs: ["Bảng Phiếu bầu"],
    backObjs: ["Bảng Phiếu bầu", "Cả gói"],
    threads: [{ obj: "Bảng Phiếu bầu", ic: D.table, items: [{ who: "Trần Minh Quân", role: "Kho tính năng", av: "TQ", at: "24/11 14:18", t: "Cột Người bầu cho biết ai bầu cho ai. Bỏ cột này, chỉ giữ cờ đã bầu theo đợt." }] }],
    roles: [["nv", "Nhân viên"]],
    tests: [["Bầu một lần mỗi đợt", "Đạt · 5 bước"]],
  },
  car: {
    name: "Đăng ký xe công tác", ic: D.car, ver: "1.1.0", from: "1.0.0", unit: "Văn phòng Công ty", sent: "17/11 09:30", date: "20/11",
    st: "ok", at: "20/11 16:05", desc: "Đăng ký xe, xếp lái xe, theo dõi lịch xe theo tuần.",
    reviewers: [{ ...ATTT_ZALO, st: "ok", at: "19/11" }],
    check: { at: "17/11 09:26", flag: {} },
    perms: [
      { ...P_CORE[0], why: "Hiện người đặt xe" },
      { ic: D.db, t: <>Đọc bộ dữ liệu Lịch công tác (nguồn <Code>lich_cong_tac</Code>, chỉ đọc)</>, why: "Gợi ý chuyến theo lịch công tác" },
      { ic: D.send, t: <>Gửi qua kênh Zalo <Code>zalo_gateway</Code></>, why: "Báo lái xe lịch chạy", isNew: true, ext: true },
      { ic: D.key, t: <>Tên bí mật <Code>zalo_xe_token</Code></>, why: "Người cài chọn bí mật của họ" },
      { ic: D.bot, t: "Công cụ trợ lý Tra lịch xe (chỉ đọc)", why: "Trả lời câu hỏi về lịch xe" },
    ],
    diffTitle: "So với 1.0.0",
    diff: [
      { ic: D.bolt, obj: "Luồng Báo lái xe", rows: [{ tag: ["Mới", "chip-ok"], t: "Báo lái xe lịch chạy qua Zalo" }] },
      { ic: D.key, obj: "Quyền", rows: [{ tag: ["Quyền mới", "chip-warn"], t: <>Thêm Gửi qua kênh Zalo <Code>zalo_gateway</Code>, tên bí mật <Code>zalo_xe_token</Code></> }] },
    ],
    objs: ["Luồng Báo lái xe"],
    backObjs: ["Luồng Báo lái xe", "Cả gói"],
    threads: [{ obj: "Luồng Báo lái xe", ic: D.bolt, items: [{ who: "Nhóm an toàn thông tin", role: "An toàn thông tin", sys: true, at: "19/11 10:40", t: "Tin nhắn chỉ có giờ đón, lộ trình và biển số. Đồng ý." }] }],
    roles: [["nv", "Nhân viên"], ["vp", "Văn phòng Công ty"]],
    tests: [["Đặt xe rồi xếp lái xe", "Đạt · 10 bước"]],
  },
};
const AUTO = [{ name: "Theo dõi chấm công", ic: D.clock, ver: "1.0.1 → 1.0.2", unit: "Phòng Tổng hợp", date: "28/11", why: "chỉ sửa trang, không thêm quyền" }];

const MINE = ["meal", "asset"];
const PENDING = ["meal", "train", "asset"];
const DONE0 = ["vote", "car"];

const STATUS = {
  wait: ["Chờ duyệt", "chip chip-warn"],
  blocked: ["Bị chặn bởi kiểm tự động", "chip chip-err"],
  back: ["Bị trả lại", "chip chip-err"],
  ok: ["Đã duyệt", "chip chip-ok"],
};

// Lớp dùng chung
const SEC = "border border-line rounded-2xl bg-white [box-shadow:var(--shadow-card)]";
const H3 = "m-0 text-[15px] font-semibold text-strong";
const H4 = "m-0 text-[13.5px] font-semibold text-strong";
const BOXL = "list-none m-0 p-0 border border-line rounded-xl overflow-hidden";
const ICB = "w-8 h-8 rounded-lg inline-flex items-center justify-center flex-none";
const ICB_SM = "w-7.5 h-7.5 rounded-lg inline-flex items-center justify-center flex-none";
const GROUP = "flex items-center gap-2 px-4 pt-3.5 pb-1.5 text-[11.5px] font-semibold text-[#8a909b] uppercase tracking-[.04em]";

function Dialog({ title, children, onClose }) {
  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div className="dlg w-[540px] max-w-full" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <h3 className="flex-1">{title}</h3>
          <button className="btn ghost sm px-1.5 -mr-1.5 -mt-1" type="button" aria-label="Đóng" onClick={onClose}><Ic d={D.x} s={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Avatar({ c }) {
  return c.sys
    ? <span className="w-8 h-8 rounded-full bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.shield} s={15} /></span>
    : <span className="avatar w-8 h-8 text-[11.5px] flex-none">{c.av}</span>;
}

export default function StoreReview() {
  const [s, set] = useMergeState({
    f: "all", sel: "meal", tab: "diff", dec: {}, cm: {}, obj: "Luồng Tổng hợp gửi bếp", draft: "",
    dlg: false, why: "", whyObjs: [], pv: {}, role: "nv",
  });

  // Trạng thái hiện tại của một lượt: gộp quyết định vừa làm
  const stOf = (id) => (s.dec[id] ? s.dec[id].k : ITEMS[id].st);
  const open = (id) => !s.dec[id] && ITEMS[id].st !== "back" && ITEMS[id].st !== "ok";
  const nMine = MINE.filter(open).length;
  const nAll = PENDING.filter(open).length;
  const decided = Object.keys(s.dec);
  // Lượt vừa xử lý rời hàng chờ khi chọn lượt khác
  const keep = (ids) => ids.filter((id) => open(id) || id === s.sel);
  const lists = {
    mine: [{ ids: keep(MINE) }],
    all: [{ t: "Đang chờ", ids: keep(PENDING) }, { t: "Chờ đơn vị gửi lại", ids: ["vote"] }],
    done: [{ ids: [...decided.slice().reverse(), ...DONE0] }],
  };
  const pickF = (f) => {
    const ids = lists[f].flatMap((g) => g.ids);
    set({ f, ...(ids.includes(s.sel) || !ids.length ? {} : { sel: ids[0], obj: ITEMS[ids[0]].objs[0], tab: "diff" }) });
  };
  const pick = (id) => set({ sel: id, obj: ITEMS[id].threads[0] ? ITEMS[id].threads[0].obj : ITEMS[id].objs[0], draft: "" });

  const R = ITEMS[s.sel];
  const st = stOf(s.sel);
  const dec = s.dec[s.sel];
  const readOnly = st === "back" || st === "ok";
  const blocked = st === "blocked";
  const kho = { role: "Kho tính năng", ic: D.store, who: "Nhóm duyệt kho · Trần Minh Quân (bạn)", st: st === "ok" ? "ok" : st === "back" ? "back" : blocked ? "idle" : "me", at: dec ? dec.at.slice(0, 5) : (R.at || "").slice(0, 5) };
  const reviewers = [kho, ...R.reviewers];
  const waiting = R.reviewers.filter((r) => r.st !== "ok").map((r) => r.role);

  const flags = R.check.flag;
  const n = { ok: 0, warn: 0, err: 0 };
  CHECKS.forEach(([, items]) => items.forEach((t) => { n[flags[t] ? flags[t][0] : "ok"] += 1; }));

  const threads = [...R.threads.map((t) => ({ ...t, items: [...t.items] }))];
  (s.cm[s.sel] || []).forEach((c) => {
    let th = threads.find((t) => t.obj === c.obj);
    if (!th) { th = { obj: c.obj, ic: c.obj.startsWith("Bảng") ? D.table : c.obj.startsWith("Luồng") ? D.bolt : c.obj.startsWith("Trang") ? D.grid : c.obj.startsWith("Biểu mẫu") ? D.form : c.obj.startsWith("Quyền") ? D.key : D.store, items: [] }; threads.push(th); }
    th.items.push(c);
  });
  const nComments = threads.reduce((k, t) => k + t.items.length, 0);

  const sendComment = () => {
    if (!s.draft.trim()) return;
    set((p) => ({ cm: { ...p.cm, [p.sel]: [...(p.cm[p.sel] || []), { obj: p.obj, who: "Trần Minh Quân", role: "Kho tính năng", av: "TQ", at: NOW, t: p.draft.trim() }] }, draft: "" }));
  };
  const approve = () => set((p) => ({ dec: { ...p.dec, [p.sel]: { k: "ok", at: NOW } } }));
  const sendBack = () => set((p) => ({ dec: { ...p.dec, [p.sel]: { k: "back", at: NOW, why: p.why.trim(), objs: p.whyObjs } }, dlg: false, why: "", whyObjs: [] }));
  const toggleWhyObj = (o) => set((p) => ({ whyObjs: p.whyObjs.includes(o) ? p.whyObjs.filter((x) => x !== o) : [...p.whyObjs, o] }));

  const role = R.roles.some((r) => r[0] === s.role) ? s.role : R.roles[0][0];
  const tabs = [["check", "Phiếu kiểm"], ["perm", "Quyền xin"], ["diff", R.diffTitle], ["run", "Chạy thử"]];
  const filters = [["mine", "Chờ tôi duyệt", nMine], ["all", "Tất cả đang chờ", nAll], ["done", "Đã xử lý", null]];
  const reason = dec && dec.k === "back" ? dec.why : R.reason;
  const reasonObjs = dec && dec.k === "back" ? dec.objs : R.reasonObjs || [];

  const qDate = (id) => {
    const it = ITEMS[id];
    const d = s.dec[id];
    if (d) return d.at.slice(0, 5);
    return it.date;
  };

  return (
    <Shell nav={adminNav("review", { reviewBadge: nMine ? String(nMine) : "" })} who={WHO.admin} badge="chip">
      <main className="content">
        <div className="page gap-4.5 pb-20">
          <header className="page-head items-start">
            <div className="min-w-0">
              <p className="eyebrow">Quản trị › Duyệt gói</p>
              <h1>Duyệt gói</h1>
              <p className="sub mt-0.5">Gói đơn vị gửi lên tầng Toàn công ty hoặc Chính thức. Hạn duyệt 3 ngày làm việc.</p>
            </div>
            <span className="grow" />
            <div className="segmented inline-grid grid-cols-none [grid-auto-flow:column] [grid-auto-columns:max-content] mt-3" role="tablist" aria-label="Lọc lượt duyệt">
              {filters.map(([k, label, c]) => (
                <button key={k} className={`${s.f === k ? "on" : ""} px-3.5`} type="button" role="tab" aria-selected={s.f === k} onClick={() => pickF(k)}>
                  {label}
                  {c !== null ? <span className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11.5px] font-semibold tabular-nums ${s.f === k ? "bg-[#e8edf8] text-primary" : "bg-[#e6e8ec] text-muted"}`}>{c}</span> : null}
                </button>
              ))}
            </div>
          </header>

          <div className="grid grid-cols-[292px_minmax(0,1fr)] gap-4 items-start">
            {/* Cột trái: hàng chờ */}
            <aside className={SEC + " pb-2 overflow-hidden"} aria-label="Hàng chờ duyệt">
              {lists[s.f].map((g, gi) => (
                <div key={gi}>
                  <div className={GROUP}>
                    <span className="flex-1">{g.t || (s.f === "mine" ? "Chờ tôi duyệt" : "Đã xử lý")}</span>
                    <span className="tabular-nums">{g.t === "Đang chờ" ? nAll : s.f === "mine" ? nMine : g.ids.length}</span>
                  </div>
                  {g.ids.length ? null : <p className="m-0 px-4 py-3 text-[13px] text-muted">Không có gói nào chờ duyệt.</p>}
                  <ul className="list-none m-0 p-0">
                    {g.ids.map((id) => {
                      const it = ITEMS[id];
                      const on = s.sel === id;
                      const [label, chip] = STATUS[stOf(id)];
                      return (
                        <li key={id} className="relative">
                          {on ? <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary" /> : null}
                          <button type="button" aria-pressed={on} onClick={() => pick(id)}
                            className={`w-full flex gap-3 items-start px-4 py-2.5 border-0 text-left cursor-pointer [font:inherit] ${on ? "bg-[#f2f5fc]" : "bg-white hover:bg-[#fbfbfc]"}`}>
                            <span className={ICB + " bg-[#e8edf8] text-primary mt-0.5"}><Ic d={it.ic} s={16} /></span>
                            <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                              <b className="text-[13.5px] font-semibold text-strong leading-[1.35]">{it.name}</b>
                              <small className="text-[12px] leading-[1.4]">{it.from && !it.newToStore ? `${it.from} → ${it.ver}` : it.ver} · {it.unit}</small>
                              <span className="flex gap-1.5 items-center mt-1">
                                <span className={chip + " text-[11.5px]"}>{label}</span>
                                {it.over && open(id) ? <span className="chip chip-err text-[11.5px]"><Ic d={D.clock} s={11} w={2.2} />Quá hạn</span> : null}
                                <span className="grow" />
                                <span className="text-[12px] text-muted tabular-nums flex-none">{qDate(id)}</span>
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
              {s.f === "all" ? (
                <div>
                  <div className={GROUP}><span className="flex-1">Tự duyệt gần đây</span></div>
                  <ul className="list-none m-0 p-0">
                    {AUTO.map((a) => (
                      <li key={a.name} className="flex gap-3 items-start px-4 py-2.5">
                        <span className={ICB + " bg-success-bg text-success mt-0.5"}><Ic d={a.ic} s={16} /></span>
                        <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                          <b className="text-[13.5px] font-semibold text-strong leading-[1.35]">{a.name}</b>
                          <small className="text-[12px] leading-[1.4]">{a.ver} · {a.unit}</small>
                          <span className="flex gap-1.5 items-start mt-1">
                            <span className="text-[12px] text-success leading-[1.45]">Tự duyệt: {a.why}</span>
                            <span className="grow" />
                            <span className="text-[12px] text-muted tabular-nums flex-none leading-[1.45]">{a.date}</span>
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </aside>

            {/* Giữa: chi tiết lượt duyệt */}
            <div className="flex flex-col gap-4 min-w-0">
              <section className={SEC + " flex flex-col min-w-0"} aria-label="Chi tiết lượt duyệt">
                <div className="flex gap-3.5 items-start px-5 pt-5 pb-4">
                  <span className="w-11 h-11 rounded-xl bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={R.ic} s={22} /></span>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <h2 className="m-0 flex gap-2 items-center flex-wrap text-[19px] font-bold text-strong leading-[1.3]">
                      {R.name} <span className="tabular-nums">{R.ver}</span>
                      {R.major ? <span className="chip chip-warn text-[12px] font-medium">Bản lớn</span> : null}
                      <span className={STATUS[st][1] + " text-[12px] font-medium"}>{STATUS[st][0]}</span>
                    </h2>
                    <p className="m-0 text-[13px] text-muted leading-[1.5]">
                      {R.unit} · {R.by ? `${R.by} gửi` : "gửi"} <span className="tabular-nums">{R.sent}</span> · tầng đề nghị Toàn công ty{R.due && !readOnly ? <> · hạn <span className="tabular-nums">{R.due}</span></> : null}
                    </p>
                    <p className="m-0 text-[13.5px] text-fg leading-[1.5]">{R.desc}</p>
                  </div>
                  {R.left && !readOnly ? <span className={`chip ${R.over ? "chip-err" : "chip-plain"} flex-none mt-1`}><Ic d={D.clock} s={12} w={2.2} />{R.left}</span> : null}
                </div>

                {blocked ? (
                  <div className="mx-5 mb-4 flex gap-2.5 items-start px-3.5 py-3 rounded-xl bg-error-bg border border-error-line">
                    <Ic d={D.x} s={16} w={2.2} className="text-error flex-none mt-0.5" />
                    <span className="text-[13.5px] text-fg leading-[1.5]"><b className="font-semibold text-error">Kiểm tự động còn lỗi.</b> Đơn vị gửi phải sửa rồi gửi lại.</span>
                  </div>
                ) : null}

                <div className="px-5 pb-4 flex flex-col gap-2">
                  <h4 className={H4}>Người duyệt</h4>
                  <ul className={BOXL}>
                    {reviewers.map((r) => {
                      const chip = {
                        me: ["Đang duyệt", "chip chip-info"],
                        ok: [r.role === "Kho tính năng" ? `Đã duyệt ${r.at}` : `Đã đồng ý ${r.at}`, "chip chip-ok"],
                        back: [`Trả lại ${r.at}`, "chip chip-err"],
                        idle: ["Chờ kiểm tự động đạt", "chip chip-plain"],
                        wait: ["Chưa đồng ý", "chip chip-warn"],
                      }[r.st];
                      return (
                        <li key={r.role} className="flex gap-3 items-center px-3.5 py-2.5 border-t border-t-line first:border-t-0">
                          <span className={ICB + " bg-[#e8edf8] text-primary"}><Ic d={r.ic} s={16} /></span>
                          <span className="flex-1 min-w-0 leading-[1.4]">
                            <b className="block text-[13.5px] font-semibold text-strong">{r.role}</b>
                            <small className="text-[12px]">{r.who}{r.why ? <> · {r.why}</> : null}</small>
                          </span>
                          <span className={chip[1] + " flex-none"}>{r.st === "ok" ? <Ic d={D.check} s={12} w={2.4} /> : null}{chip[0]}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="tabs mx-3" role="tablist" aria-label="Nội dung lượt duyệt">
                  {tabs.map(([k, label]) => (
                    <button key={k} className={s.tab === k ? "on" : ""} type="button" role="tab" aria-selected={s.tab === k} onClick={() => set({ tab: k })}>
                      {label}
                      {k === "check" && (n.warn || n.err) ? <span className={`ml-1.5 inline-block w-1.5 h-1.5 rounded-full align-middle ${n.err ? "bg-error" : "bg-[#f2a600]"}`} /> : null}
                    </button>
                  ))}
                </div>

                <div className="p-5 flex flex-col gap-3.5">
                  {s.tab === "check" ? (
                    <>
                      <div className="flex flex-col gap-2.5 p-3.5 rounded-xl bg-[#fbfbfc] border border-line">
                        <div className="flex items-center gap-4 text-[13px] flex-wrap">
                          <span className="text-muted">Chạy lúc <span className="tabular-nums text-fg">{R.check.at}</span>, kèm lượt gửi</span>
                          <span className="grow" />
                          <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-success" /><b className="font-semibold text-strong tabular-nums">{n.ok}</b> đạt</span>
                          <span className="inline-flex gap-1.5 items-center"><i className={`inline-block w-2 h-2 rounded-full ${n.warn ? "bg-[#f2a600]" : "bg-[#d4d8df]"}`} /><b className="font-semibold text-strong tabular-nums">{n.warn}</b> cảnh báo</span>
                          <span className="inline-flex gap-1.5 items-center"><i className={`inline-block w-2 h-2 rounded-full ${n.err ? "bg-error" : "bg-[#d4d8df]"}`} /><b className="font-semibold text-strong tabular-nums">{n.err}</b> lỗi</span>
                        </div>
                        <div className="flex gap-0.5 h-2 rounded-full overflow-hidden" role="img" aria-label={`${n.ok} đạt, ${n.warn} cảnh báo, ${n.err} lỗi`}>
                          <span className="block h-full bg-success" style={{ width: `${(n.ok / CHECK_N) * 100}%` }} />
                          {n.warn ? <span className="block h-full bg-[#f2a600]" style={{ width: `${(n.warn / CHECK_N) * 100}%` }} /> : null}
                          {n.err ? <span className="block h-full bg-error" style={{ width: `${(n.err / CHECK_N) * 100}%` }} /> : null}
                        </div>
                      </div>
                      {Object.entries(flags).map(([t, [k, d]]) => (
                        <div key={t} className={`flex gap-3 items-start px-3.5 py-2.5 rounded-xl border ${k === "err" ? "bg-error-bg border-error-line" : "bg-warning-bg border-warning-line"}`}>
                          <span className={`w-5.5 h-5.5 mt-px rounded-full inline-flex items-center justify-center flex-none ${ST[k].cls}`}><Ic d={ST[k].ic} s={12} w={2.4} /></span>
                          <span className="flex-1 min-w-0 leading-[1.45]">
                            <span className="block text-[13.5px] font-medium text-strong">{t}</span>
                            <span className="block text-[12.5px] text-fg">{d}</span>
                          </span>
                          <span className={`text-[12.5px] font-medium flex-none mt-px ${ST[k].txt}`}>{ST[k].label}</span>
                        </div>
                      ))}
                      <ul className={BOXL}>
                        {CHECKS.map(([g, items]) => {
                          const ok = items.filter((t) => !flags[t]).length;
                          return (
                            <li key={g} className="grid grid-cols-[112px_minmax(0,1fr)_56px] gap-3 items-start px-3.5 py-2.5 border-t border-t-line first:border-t-0">
                              <b className="text-[13px] font-semibold text-strong leading-[1.5]">{g}</b>
                              <span className="flex flex-wrap gap-x-3.5 gap-y-1">
                                {items.map((t) => {
                                  const k = flags[t] ? flags[t][0] : "ok";
                                  return <span key={t} className={`inline-flex gap-1.5 items-center text-[12.5px] leading-[1.5] ${k === "ok" ? "text-fg" : ST[k].txt + " font-medium"}`}><Ic d={ST[k].ic} s={12} w={2.4} className={k === "ok" ? "text-success" : ""} />{t}</span>;
                                })}
                              </span>
                              <span className={`text-[12px] tabular-nums text-right leading-[1.6] ${ok === items.length ? "text-muted" : "font-medium " + ST[flags[items.find((t) => flags[t])][0]].txt}`}>{ok}/{items.length} đạt</span>
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  ) : null}

                  {s.tab === "perm" ? (
                    <>
                      <div className="flex items-center gap-2 text-[13px]">
                        <span className="text-strong font-medium">{R.perms.length} quyền</span>
                        {R.perms.some((p) => p.isNew) ? <span className="text-muted">· 1 quyền mới so với {R.from}</span> : R.from ? <span className="text-muted">· không thêm quyền so với {R.from}</span> : null}
                      </div>
                      <ul className={BOXL}>
                        {R.perms.map((p, i) => (
                          <li key={i} className={`flex gap-3 items-center px-3.5 py-2.5 border-t border-t-line first:border-t-0 ${p.isNew ? "bg-[#fffdf5]" : ""}`}>
                            <span className={ICB_SM + " bg-[#e8edf8] text-primary"}><Ic d={p.ic} s={15} /></span>
                            <span className="flex-1 min-w-0">
                              <span className="block text-[13.5px] font-medium text-strong leading-[1.45]">{p.t}</span>
                              <small className="text-[12.5px]">{p.why}</small>
                            </span>
                            {p.isNew || p.ext ? (
                              <span className="flex flex-col items-end gap-1 flex-none">
                                {p.isNew ? <span className="chip chip-warn">Mới so với {R.from}</span> : null}
                                {p.ext ? <span className="text-[11.5px] text-muted inline-flex gap-1 items-center"><Ic d={D.shield} s={12} />Cần An toàn thông tin duyệt</span> : null}
                              </span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                      <p className="m-0 flex gap-1.5 items-start text-[12.5px] text-muted leading-[1.45]"><Ic d={D.info} s={14} className="flex-none mt-px" /><span>Gói chạy bằng danh tính gói: chỉ ghi được bảng của gói, chỉ dùng quyền nơi cài cấp.</span></p>
                    </>
                  ) : null}

                  {s.tab === "diff" ? (
                    <>
                      {R.log ? (
                        <div className="flex gap-3 items-start px-3.5 py-3 rounded-xl bg-[#fbfbfc] border border-line">
                          <span className={R.by ? "avatar w-7 h-7 text-[10.5px] flex-none" : "w-7 h-7 rounded-lg bg-[#e8edf8] text-primary inline-flex items-center justify-center text-[10.5px] font-bold flex-none"}>{R.av}</span>
                          <span className="flex-1 min-w-0 leading-[1.5]">
                            <span className="flex items-baseline gap-2 text-[12.5px]"><b className="font-semibold text-strong">Nhật ký thay đổi</b><span className="text-muted">{R.by ? `${R.by} ghi khi gửi` : `${R.unit} ghi khi gửi`}</span></span>
                            {R.log.map((l) => <span key={l} className="block text-[13.5px] text-fg">{l}</span>)}
                          </span>
                        </div>
                      ) : null}
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h4 className={H4}>{R.from ? `Thay đổi từ ${R.from} lên ${R.ver}` : `Bản đầu ${R.ver} gồm`}</h4>
                        <span className="text-[12px] text-muted">{R.from ? "Tính từ hai manifest" : "Theo manifest"} · {R.diff.reduce((k, g) => k + g.rows.length, 0)} mục</span>
                        <span className="grow" />
                        {R.diff.some((g) => g.rows.some((r) => r.chip)) ? <span className="chip chip-info"><Ic d={D.shuffle} s={12} w={2} />Có bước chuyển dữ liệu</span> : null}
                      </div>
                      <div className="border border-line rounded-xl overflow-hidden">
                        {R.diff.map((g) => (
                          <div key={g.obj} className="grid grid-cols-[216px_minmax(0,1fr)] border-t border-t-line first:border-t-0">
                            <div className="flex gap-2.5 items-start px-3.5 py-3 bg-[#fbfbfc] border-r border-r-line">
                              <Ic d={g.ic} s={15} className="text-muted flex-none mt-0.5" />
                              <b className="text-[13px] font-semibold text-strong leading-[1.45]">{g.obj}</b>
                            </div>
                            <ul className="list-none m-0 p-0">
                              {g.rows.map((r, i) => (
                                <li key={i} className="flex gap-3 items-start px-3.5 py-3 border-t border-t-line first:border-t-0 [border-top-style:dashed]">
                                  <span className="flex-1 min-w-0 leading-[1.55]">
                                    <span className="block text-[13.5px] text-fg">{r.t}</span>
                                    {r.sub ? <small className="text-[12.5px] mt-0.5">{r.sub}</small> : null}
                                  </span>
                                  <span className={"chip flex-none " + r.tag[1]}>{r.tag[0]}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}

                  {s.tab === "run" ? (
                    <>
                      <div className="flex gap-4 items-start p-4 rounded-xl border border-line">
                        <span className="w-10 h-10 rounded-xl bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.eye} s={19} /></span>
                        <div className="flex-1 min-w-0 flex flex-col gap-3">
                          <div className="leading-[1.5]">
                            <b className="block text-[14px] font-semibold text-strong">Không gian xem trước</b>
                            <span className="text-[13px] text-muted">Gói cài tạm trên dữ liệu mẫu, xóa sau 24 giờ. Không đụng dữ liệu thật.</span>
                          </div>
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-[13px] font-medium text-strong">Xem với vai trò</span>
                            <div className="segmented inline-grid grid-cols-none [grid-auto-flow:column] [grid-auto-columns:max-content]" role="radiogroup" aria-label="Vai trò xem trước">
                              {R.roles.map(([k, label]) => (
                                <button key={k} className={`${role === k ? "on" : ""} px-3`} type="button" role="radio" aria-checked={role === k} onClick={() => set({ role: k })}>{label}</button>
                              ))}
                            </div>
                          </div>
                          {s.pv[s.sel] ? (
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="chip chip-ok"><Ic d={D.check} s={12} w={2.4} />Đã cài tạm lúc {NOW.slice(6)} · xóa lúc {NOW.slice(6)} ngày 06/12</span>
                              <a className="btn sm no-underline text-fg hover:text-fg" href="#/StoreReview"><Ic d={D.ext} s={14} />Mở lại ở thẻ mới</a>
                            </div>
                          ) : (
                            <div><button className="btn primary sm" type="button" disabled={blocked} onClick={() => set((p) => ({ pv: { ...p.pv, [p.sel]: true } }))}><Ic d={D.ext} s={14} />Mở không gian xem trước</button></div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <h4 className={H4}>Kịch bản thử của người dựng</h4>
                        <ul className={BOXL}>
                          {R.tests.map(([t, r]) => (
                            <li key={t} className="flex items-center gap-2.5 px-3.5 py-2.5 border-t border-t-line first:border-t-0 text-[13px]">
                              <Ic d={D.play} s={13} className="text-muted flex-none" />
                              <span className="flex-1 min-w-0 text-fg">{t}</span>
                              <span className="text-muted tabular-nums text-[12px]">{R.check.at}</span>
                              <span className="text-success font-medium tabular-nums w-[92px] text-right">{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  ) : null}
                </div>

                {/* Nhận xét theo đối tượng */}
                <div className="border-t border-t-line px-5 pt-4.5 pb-5 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <h3 className={H3}>Nhận xét theo đối tượng</h3>
                    <span className="text-[12px] text-muted tabular-nums">{nComments}</span>
                    <span className="grow" />
                    {readOnly ? null : <span className="text-[12px] text-muted">{R.by || R.unit} nhận thông báo khi có nhận xét mới</span>}
                  </div>
                  {threads.length ? threads.map((th) => (
                    <div key={th.obj} className="flex flex-col gap-2.5 p-3.5 rounded-xl border border-line">
                      <span className="self-start inline-flex gap-1.5 items-center px-2 py-0.5 rounded-md bg-[#f2f5fc] text-primary text-[12.5px] font-medium"><Ic d={th.ic} s={13} w={2} />{th.obj}</span>
                      {th.items.map((c, i) => (
                        <div key={i} className="flex gap-3 items-start">
                          <Avatar c={c} />
                          <div className="flex-1 min-w-0 leading-[1.5]">
                            <div className="flex items-baseline gap-2 text-[12.5px]"><b className="font-semibold text-strong text-[13px]">{c.who}</b><span className="text-muted">{c.role}</span><span className="text-muted tabular-nums">· {c.at}</span></div>
                            <p className="m-0 text-[13.5px] text-fg">{c.t}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )) : <p className="m-0 text-[13px] text-muted">Chưa có nhận xét.</p>}
                  {readOnly ? null : (
                    <div className="flex items-center gap-2">
                      <select className="input h-9 w-[236px] flex-none text-[13px]" aria-label="Gắn nhận xét vào đối tượng" value={s.obj} onChange={(e) => set({ obj: e.target.value })}>
                        {R.objs.map((o) => <option key={o}>{o}</option>)}
                        <option>Cả gói</option>
                      </select>
                      <input className="input h-9 text-[13.5px]" aria-label="Nhận xét" placeholder="Thêm nhận xét…" value={s.draft} onChange={(e) => set({ draft: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") sendComment(); }} />
                      <button className="btn sm min-h-9 flex-none" type="button" disabled={!s.draft.trim()} onClick={sendComment}><Ic d={D.send} s={14} />Gửi</button>
                    </div>
                  )}
                </div>

                {/* Chân: quyết định */}
                <div className="border-t border-t-line bg-[#fbfbfc] rounded-b-2xl px-5 py-3.5" aria-label="Quyết định">
                  {st === "ok" ? (
                    <div className="flex gap-3 items-center">
                      <span className={ICB + " bg-success-bg text-success"}><Ic d={D.check} s={17} w={2.4} /></span>
                      <div className="flex-1 min-w-0 leading-[1.5]">
                        <b className="block text-[14px] font-semibold text-success">Đã duyệt {dec ? dec.at : R.at} · Trần Minh Quân</b>
                        <span className="text-[13px] text-fg">{R.name} {R.ver} lên tầng Toàn công ty, hiện ở thẻ Gói đơn vị chia sẻ.{dec && R.by ? ` ${R.by} đã nhận thông báo.` : ""}</span>
                      </div>
                      <a className="btn sm no-underline text-fg hover:text-fg flex-none" href={s.sel === "car" ? "#/StoreInstall" : "#/PackManage"}>{s.sel === "car" ? "Xem trang gói" : "Xem ở Quản lý gói"}<Ic d={D.arrow} s={14} /></a>
                    </div>
                  ) : st === "back" ? (
                    <div className="flex gap-3 items-start">
                      <span className={ICB + " bg-error-bg text-error"}><Ic d={D.undo} s={16} w={2} /></span>
                      <div className="flex-1 min-w-0 flex flex-col gap-1 leading-[1.5]">
                        <b className="text-[14px] font-semibold text-error">Đã trả lại {dec ? dec.at : R.at} · Trần Minh Quân</b>
                        <span className="text-[13.5px] text-fg"><span className="text-muted">Lý do: </span>{reason}</span>
                        {reasonObjs.length ? (
                          <span className="flex gap-1.5 items-center flex-wrap text-[12.5px]"><span className="text-muted">Liên quan:</span>{reasonObjs.map((o) => <span key={o} className="chip chip-plain">{o}</span>)}</span>
                        ) : null}
                        <span className="text-[12.5px] text-muted">{R.by || R.unit} thấy lý do ở Gói của tôi và trang Kiểm tra và gửi.</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      {blocked ? (
                        <span className="text-[13px] text-muted inline-flex gap-1.5 items-center"><Ic d={D.x} s={15} w={2.2} className="text-error" />Chưa duyệt được: phiếu kiểm còn {n.err} lỗi.</span>
                      ) : waiting.length ? (
                        <span className="text-[13px] text-warning font-medium inline-flex gap-1.5 items-center"><Ic d={D.clock} s={15} w={2} />Còn chờ: {waiting.join(", ")}.</span>
                      ) : (
                        <span className="text-[13px] text-fg inline-flex gap-1.5 items-center"><Ic d={D.check} s={15} w={2.4} className="text-success" />{R.reviewers.length ? "Mọi người duyệt khác đã đồng ý." : "Lượt này chỉ cần nhóm duyệt kho."}</span>
                      )}
                      <span className="grow" />
                      <button className="btn" type="button" disabled={blocked} onClick={() => set({ dlg: true })}><Ic d={D.undo} s={16} />Trả lại kèm lý do</button>
                      <button className="btn primary" type="button" disabled={blocked || waiting.length > 0} onClick={approve}><Ic d={D.check} s={16} w={2.2} />Duyệt, đưa lên kho</button>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      {s.dlg ? (
        <Dialog title="Trả lại kèm lý do" onClose={() => set({ dlg: false })}>
          <p>{R.name} {R.ver} chuyển sang Bị trả lại. {R.by || R.unit} thấy lý do ở Gói của tôi và trang Kiểm tra và gửi.</p>
          <label className="af mt-1">
            <span className="af-label">Lý do<span className="req-star"> *</span></span>
            <textarea className="input text-[13.5px] py-2" rows={3} aria-label="Lý do trả lại" placeholder="Cần sửa gì để gửi lại" value={s.why} onChange={(e) => set({ why: e.target.value })} />
          </label>
          <div className="af">
            <span className="af-label">Đối tượng liên quan</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Đối tượng liên quan">
              {R.backObjs.map((o) => {
                const on = s.whyObjs.includes(o);
                return (
                  <button key={o} type="button" aria-pressed={on} onClick={() => toggleWhyObj(o)}
                    className={`inline-flex gap-1.5 items-center h-8 px-2.5 rounded-lg border text-[13px] cursor-pointer [font:inherit] ${on ? "border-primary bg-[#f2f5fc] text-primary font-medium" : "border-line-strong bg-white text-fg hover:border-[#c3c8d1]"}`}>
                    {on ? <Ic d={D.check} s={13} w={2.4} /> : null}{o}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: false })}>Hủy</button>
            <button className="btn danger" type="button" disabled={!s.why.trim()} onClick={sendBack}>Trả lại</button>
          </div>
        </Dialog>
      ) : null}

      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <Ic d={D.chat} />
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
