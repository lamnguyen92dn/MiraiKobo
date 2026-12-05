import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { gvNav, WHO } from "../shared/nav.js";

/* 7c · Đóng gói từ có sẵn: Phạm Thu Hà đóng gói các đối tượng Suất ăn của Phòng Tổng hợp thành gói nháp. */

const D = {
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  fx: "M10 4c-2 0-3 1-3 3v13M4 10h7M14 11l6 7M20 11l-6 7",
  user: "M18 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 6 18.5V20M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  hash: "M5 9h14M5 15h14M10 4 8 20M16 4l-2 16",
  server: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  unit: "M4 21V9l8-6 8 6v12M9 21v-6h6v6M3 21h18",
  people: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 3.65a3.5 3.5 0 0 1 0 6.7",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4z",
  cog: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  sliders: "M6 4v16M18 4v16M12 4v16M4 15h4M10 9h4M16 13h4",
  meal: "M4 11h16a8 8 0 0 1-16 0zM8 4.5v3M12 3.5v4M16 4.5v3",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  cup: "M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3v2M11 3v2",
  bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  check: "M5 12.5 10 17l9-10",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  plus: "M12 5v14M5 12h14",
  x: "M6 6l12 12M18 6 6 18",
  right: "M9 6l6 6-6 6",
  down: "M6 9l6 6 6-6",
  left: "M19 12H5M11 6l-6 6 6 6",
  arrowR: "M5 12h14M13 6l6 6-6 6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  refresh: "M20 11a8 8 0 0 0-14.9-3.9M4 4v4h4M4 13a8 8 0 0 0 14.9 3.9M20 20v-4h-4",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  saved: "M5 12.5 10 17l9-10",
  chat: "M4 5h16v11H8l-4 4z",
};

function Ic({ d, s = 18, w = 1.8, className }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

/* Bước 1: đối tượng của Phòng Tổng hợp. autoBy: máy thêm vì đối tượng đó liên kết tới; pack: đã thuộc gói khác. */
const OBJS = [
  { g: "Bảng", k: "table", ic: D.table, items: [
    { id: "suat_an", t: "Suất ăn", meta: "412 dòng · 9 trường · sửa 01/12" },
    { id: "thuc_don", t: "Thực đơn", meta: "36 dòng · 5 trường · sửa 28/11", autoBy: "suat_an" },
    { id: "cham_cong", t: "Chấm công", meta: "1.204 dòng · 8 trường", pack: "Theo dõi chấm công" },
  ] },
  { g: "Biểu mẫu", k: "form", ic: D.form, items: [
    { id: "f_dang_ky", t: "Đăng ký suất ăn", meta: "Ghi vào bảng Suất ăn · 6 trường" },
  ] },
  { g: "Luồng tự động", k: "flow", ic: D.bolt, items: [
    { id: "l_tong_hop", t: "Tổng hợp gửi bếp", meta: "Hằng ngày 09:30 · 4 bước" },
    { id: "l_nhac", t: "Nhắc đăng ký", meta: "Ngày làm việc 08:00 · 2 bước" },
  ] },
  { g: "Trang", k: "page", ic: D.grid, items: [
    { id: "p_hom_nay", t: "Suất ăn hôm nay", meta: "Đọc bảng Suất ăn · 4 phần tử" },
    { id: "p_tuan", t: "Thực đơn tuần", meta: "Đọc bảng Thực đơn · 2 phần tử" },
    { id: "p_phong_hop", t: "Lịch phòng họp", meta: "Đọc Đặt phòng họp · 3 phần tử" },
  ] },
];
const PICK0 = ["suat_an", "f_dang_ky", "l_tong_hop", "l_nhac", "p_hom_nay", "p_tuan"];
const UNIT_OF = { table: "bảng", form: "biểu mẫu", flow: "luồng", page: "trang" };
const ALL_OBJS = OBJS.flatMap((g) => g.items.map((it) => ({ ...it, k: g.k })));

/* Bước 2: máy phát hiện. src: đối tượng chứa mục này (bỏ chọn đối tượng thì mục biến mất). */
const FIND = [
  { id: "person", src: "l_tong_hop", ic: D.user, kind: "Người cụ thể", v: "Vũ Thị Lan", atIc: D.bolt, at: "Luồng Tổng hợp gửi bếp", at2: "Bước Gửi bản tổng hợp",
    opts: [
      { k: "param", t: "Tham số khi cài", n: "Người nhận bản tổng hợp", note: "Người cài chọn người nhận của đơn vị họ" },
      { k: "setting", t: "Cài đặt theo đơn vị", n: "Người nhận bản tổng hợp", note: "Quản trị đơn vị đặt sau khi cài" },
      { k: "role", t: "Thay bằng vai trò", n: "Trưởng phòng của đơn vị cài", note: "Không cần chọn người khi cài" },
    ] },
  { id: "time", src: "l_tong_hop", ic: D.hash, kind: "Giá trị riêng", v: "09:30", atIc: D.bolt, at: "Luồng Tổng hợp gửi bếp", at2: "Lịch chạy",
    opts: [
      { k: "setting", t: "Cài đặt theo đơn vị", n: "Giờ chốt danh sách", note: "Mặc định 09:30, đơn vị đổi được" },
      { k: "param", t: "Tham số khi cài", n: "Giờ chốt danh sách", note: "Người cài nhập khi cài" },
    ] },
  { id: "price", src: "suat_an", ic: D.hash, kind: "Giá trị riêng", v: "35.000 đ", atIc: D.fx, at: "Công thức Thành tiền", at2: "Bảng Suất ăn",
    opts: [
      { k: "setting", t: "Cài đặt theo đơn vị", n: "Đơn giá suất", note: "Mặc định 35.000 đ, đơn vị đổi được" },
      { k: "param", t: "Tham số khi cài", n: "Đơn giá suất", note: "Người cài nhập khi cài" },
    ] },
  { id: "host", src: "l_tong_hop", ic: D.server, kind: "Máy chủ đã khai", code: "zalo_gateway", atIc: D.bolt, at: "Luồng Tổng hợp gửi bếp", at2: "Bước Gửi Zalo",
    opts: [
      { k: "perm", t: "Quyền gói xin", n: "Gửi qua kênh Zalo", note: "Kèm tham số khi cài Số Zalo của bếp" },
      { k: "drop", t: "Bỏ bước", n: "Gửi Zalo", note: "Luồng không gửi Zalo; bỏ luôn tên bí mật" },
    ] },
  { id: "secret", src: "l_tong_hop", ic: D.key, kind: "Bí mật", code: "zalo_bep_token", atIc: D.bolt, at: "Luồng Tổng hợp gửi bếp", at2: "Bước Gửi Zalo",
    opts: [
      { k: "secret", t: "Quyền xin tên bí mật", n: "Người cài chọn bí mật của họ", note: "Gói chỉ mang tên, không mang giá trị" },
      { k: "carry", t: "Mang theo", n: "Giá trị bí mật", note: "Không cho phép. Bí mật không đi theo gói.", dis: true },
    ] },
  { id: "acc", src: "suat_an", ic: D.people, kind: "Bảng lõi", v: "Tài khoản (tên, đơn vị)", atIc: D.table, at: "Trường Người đăng ký", at2: "Bảng Suất ăn",
    opts: [
      { k: "perm", t: "Quyền gói xin", n: "Đọc Tài khoản", note: "Tên và đơn vị của người đăng ký" },
      { k: "name", t: "Quyền gói xin", n: "Đọc Tài khoản, chỉ tên", note: "Bỏ cột Đơn vị ở trang Suất ăn hôm nay" },
    ] },
  { id: "tree", src: "p_hom_nay", ic: D.unit, kind: "Bảng lõi", v: "Cây đơn vị", atIc: D.grid, at: "Trang Suất ăn hôm nay", at2: "Nhóm theo phòng",
    opts: [
      { k: "perm", t: "Quyền gói xin", n: "Đọc Cây đơn vị", note: "Tổng hợp suất ăn theo phòng" },
      { k: "drop", t: "Bỏ nhóm theo phòng", n: "Ở trang Suất ăn hôm nay", note: "Trang chỉ có danh sách phẳng" },
    ] },
  { id: "pack", src: "suat_an", ic: D.box, kind: "Bảng của gói khác", v: "Chấm công", atIc: D.table, at: "Trường Ca làm (tra cứu)", at2: "Bảng Suất ăn",
    opts: [
      { k: "drop", t: "Bỏ trường", n: "Ca làm", note: "Biểu mẫu và trang không còn cột Ca làm" },
      { k: "req", t: "Thêm vào Gói cần", n: "Theo dõi chấm công 1.0", note: "Kèm quyền đọc bảng Chấm công" },
    ] },
  { id: "data", src: "suat_an", ic: D.db, kind: "Dữ liệu thật", v: "412 dòng", atIc: D.table, at: "Bảng Suất ăn", at2: "Dòng thật từ 22/10/2026",
    opts: [
      { k: "sample", t: "Không mang theo", n: "Tạo 40 dòng mẫu đã xóa tên", note: "Sinh từ cấu trúc bảng" },
      { k: "none", t: "Không mang theo", n: "Không có dữ liệu mẫu", note: "Người cài bắt đầu với bảng trống" },
      { k: "real", t: "Mang theo", n: "412 dòng thật", note: "Không cho phép. Dữ liệu thật không đi theo gói.", dis: true },
    ] },
];
const CHOICE0 = { person: "param", time: "setting", price: "setting", host: "perm", secret: "secret", acc: "perm", tree: "perm", pack: "drop", data: "sample" };

const CATS = ["Hành chính", "Nhân sự", "Công nghệ thông tin", "Thông tin chung"];
const ICONS = [["meal", D.meal], ["cup", D.cup], ["cal", D.cal], ["clock", D.clock], ["list", D.list], ["form", D.form], ["bag", D.bag], ["box", D.box]];
const MAINT0 = [
  { av: "PH", name: "Phạm Thu Hà", sub: "Người dựng · bạn", me: true },
  { av: "LT", name: "Lê Minh Tâm", sub: "Người bảo trì" },
];
const PEOPLE = [WHO.long, WHO.ld];

// Lớp dùng chung
const SEC = "border border-line rounded-2xl bg-white [box-shadow:var(--shadow-card)]";
const H3 = "m-0 text-[15px] font-semibold text-strong";
const ICB = "w-7.5 h-7.5 rounded-lg inline-flex items-center justify-center flex-none";
const AV = "avatar w-8 h-8 text-[11.5px]";
const COLS = "grid grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)_minmax(0,1.2fr)] gap-3.5 items-center";
const BOX_CHK = "w-4.5 h-4.5 rounded-[5px] border-[1.5px] inline-flex items-center justify-center flex-none";

function Code({ children }) {
  return <code className="font-mono text-[12px] bg-bg border border-line rounded-[5px] px-1 py-px text-strong">{children}</code>;
}

function slug(t) {
  return t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

/* Gói sẽ gồm: tính từ đối tượng đã chọn và cách xử lý từng phát hiện. */
function summarize(picked, rows, ch) {
  const on = (id) => rows.some((r) => r.id === id);
  const c = (id) => (on(id) ? ch[id] : null);
  const count = { table: 0, form: 0, flow: 0, page: 0 };
  ALL_OBJS.forEach((o) => { if (picked.includes(o.id)) count[o.k] += 1; });
  const perms = [], params = [], settings = [], reqs = [];
  if (c("acc") === "perm") perms.push({ ic: D.people, t: "Đọc Tài khoản (tên, đơn vị)" });
  if (c("acc") === "name") perms.push({ ic: D.people, t: "Đọc Tài khoản (tên)" });
  if (c("tree") === "perm") perms.push({ ic: D.unit, t: "Đọc Cây đơn vị" });
  if (c("host") === "perm") perms.push({ ic: D.send, t: "Gửi qua kênh Zalo" });
  if (c("host") === "perm" && c("secret") === "secret") perms.push({ ic: D.key, t: <>Tên bí mật <Code>zalo_bep_token</Code></> });
  if (c("pack") === "req") perms.push({ ic: D.box, t: "Đọc bảng Chấm công" });
  if (c("person") === "param") params.push({ t: "Người nhận bản tổng hợp", kind: "Người" });
  if (c("person") === "setting") settings.push({ t: "Người nhận bản tổng hợp", v: "Chưa đặt" });
  if (c("time") === "param") params.push({ t: "Giờ chốt danh sách", kind: "Giờ" });
  if (c("time") === "setting") settings.push({ t: "Giờ chốt danh sách", v: "09:30" });
  if (c("price") === "param") params.push({ t: "Đơn giá suất", kind: "Số tiền" });
  if (c("price") === "setting") settings.push({ t: "Đơn giá suất", v: "35.000 đ" });
  if (c("host") === "perm") params.push({ t: "Số Zalo của bếp", kind: "Văn bản" });
  if (c("pack") === "req") reqs.push("Theo dõi chấm công 1.0 trở lên");
  const data = c("data") === "sample" ? "40 dòng mẫu" : "Không có";
  const objText = Object.entries(count).filter(([, n]) => n).map(([k, n]) => `${n} ${UNIT_OF[k]}`).join(" · ") || "Chưa chọn";
  return { objN: picked.length, objText, perms, params, settings, reqs, data };
}

/* Ô chọn cách xử lý: hai dòng (loại xử lý, tên), danh sách thả xuống có ghi chú. */
function Choice({ f, val, open, up, locked, onToggle, onPick }) {
  const cur = f.opts.find((o) => o.k === val);
  if (locked) {
    return (
      <div className="sel-trigger h-auto min-h-[46px] py-1.5 bg-bg border-transparent cursor-default">
        <span className="min-w-0 leading-[1.35]"><small className="text-[11.5px]">Không cần</small><span className="block text-[13px] text-muted">{locked}</span></span>
      </div>
    );
  }
  return (
    <div className="relative">
      <button type="button" className={`sel-trigger h-auto min-h-[46px] py-1.5 ${cur ? "" : "border-warning-line bg-warning-bg"}`} aria-haspopup="listbox" aria-expanded={open} onClick={onToggle}>
        {cur ? (
          <span className="min-w-0 leading-[1.35]">
            <small className="text-[11.5px]">{cur.t}</small>
            <span className="block text-[13.5px] font-medium text-strong truncate">{cur.n}</span>
          </span>
        ) : <span className="text-[13.5px] text-warning font-medium">Chọn cách xử lý</span>}
        <Ic d={D.down} s={16} w={2} />
      </button>
      {open ? (
        <ul className={`sel-pop list-none m-0 left-auto w-[316px] ${up ? "top-auto bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]"}`} role="listbox" aria-label={`Cách xử lý ${f.kind}`}>
          {f.opts.map((o) => {
            const sel = o.k === val;
            return (
              <li key={o.k} role="option" aria-selected={sel} aria-disabled={!!o.dis}>
                <button type="button" disabled={o.dis} onClick={() => onPick(o.k)}
                  className={`w-full flex gap-2.5 items-start text-left px-3 py-2 rounded-xl border-0 [font:inherit] ${o.dis ? "bg-transparent opacity-55 cursor-not-allowed" : sel ? "bg-[#f2f5fc] cursor-pointer" : "bg-transparent hover:bg-hover cursor-pointer"}`}>
                  <span className={`w-4 mt-[15px] flex-none ${sel ? "text-primary" : "text-transparent"}`}>{o.dis ? <Ic d={D.lock} s={14} className="text-muted" /> : <Ic d={D.check} s={15} w={2.4} />}</span>
                  <span className="min-w-0 leading-[1.35]">
                    <small className="text-[11.5px]">{o.t}</small>
                    <span className="block text-[13.5px] font-medium text-strong">{o.n}</span>
                    <small className="text-[12px] mt-0.5">{o.note}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function Dialog({ title, children, onClose }) {
  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div className="dlg" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <h3 className="flex-1">{title}</h3>
          <button className="btn ghost sm px-1.5 -mr-1.5 -mt-1" type="button" aria-label="Đóng" onClick={onClose}><Ic d={D.x} s={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SumBlock({ title, n, ic, children }) {
  return (
    <div className="flex flex-col gap-1.5 py-3 border-t border-t-line">
      <div className="flex items-center gap-2">
        <Ic d={ic} s={15} className="text-muted flex-none" />
        <span className="flex-1 text-[13px] font-medium text-strong">{title}</span>
        {n !== undefined ? <b className="text-[13px] font-semibold text-strong tabular-nums">{n}</b> : null}
      </div>
      {children}
    </div>
  );
}

export default function MakerPackage() {
  const init = {
    step: 2, picked: PICK0, q: "", choice: CHOICE0, open: null, scan: "done", scanAt: "10:02",
    name: "Đăng ký suất ăn", desc: "Suất ăn trưa theo ngày: đăng ký, chốt danh sách và gửi bếp qua Zalo.", cat: "Hành chính", icon: "meal",
    maint: MAINT0, dlg: null, pick: [],
  };
  const [s, set] = useMergeState(init);

  // Đối tượng thêm tự động: Thực đơn khi Suất ăn được chọn.
  const autoOn = (o) => !!o.autoBy && s.picked.includes(o.autoBy);
  const picked = ALL_OBJS.filter((o) => s.picked.includes(o.id) || autoOn(o)).map((o) => o.id);
  const autoN = ALL_OBJS.filter(autoOn).length;
  const rows = FIND.filter((f) => picked.includes(f.src));
  const lockedOf = (f) => (f.id === "secret" && s.choice.host === "drop" && rows.some((r) => r.id === "host") ? "Bước Gửi Zalo đã bỏ" : null);
  const left = rows.filter((f) => !lockedOf(f) && !s.choice[f.id]).length;
  const sum = summarize(picked, rows, s.choice);
  const iconD = (ICONS.find(([k]) => k === s.icon) || ICONS[0])[1];
  const canCreate = s.step === 3 && left === 0 && s.name.trim() && picked.length > 0;

  const toggleObj = (o) => {
    if (o.pack || autoOn(o)) return;
    set((p) => ({ picked: p.picked.includes(o.id) ? p.picked.filter((x) => x !== o.id) : [...p.picked, o.id] }));
  };
  const pickChoice = (id, k) => set((p) => ({ choice: { ...p.choice, [id]: k }, open: null }));
  const rescan = () => {
    set({ scan: "running", open: null });
    setTimeout(() => set({ scan: "done", scanAt: "10:05" }), 1300);
  };
  const togglePick = (name) => set((p) => ({ pick: p.pick.includes(name) ? p.pick.filter((x) => x !== name) : [...p.pick, name] }));
  const addMaint = () => set((p) => ({ maint: [...p.maint, ...PEOPLE.filter((x) => p.pick.includes(x.name)).map((x) => ({ av: x.av, name: x.name, sub: "Người bảo trì" }))], dlg: null, pick: [] }));

  const steps = [
    { n: 1, t: "Chọn đối tượng", sub: `${picked.length} đối tượng${autoN ? ` · ${autoN} thêm tự động` : ""}` },
    { n: 2, t: "Phụ thuộc và tham số", sub: left ? `${rows.length} phát hiện · còn ${left} chưa xử lý` : `${rows.length} phát hiện · đã xử lý hết` },
    { n: 3, t: "Thông tin gói", sub: "Tên, mô tả, người bảo trì" },
  ];
  const q = s.q.trim().toLowerCase();

  return (
    <Shell nav={gvNav("mine", "cv", { maker: true })} who={WHO.ha} badge="chip">
      <main className="content">
        <div className="page gap-4.5 pb-20">
          <header className="page-head items-start">
            <div className="min-w-0">
              <p className="eyebrow">Dựng gói › <a className="text-muted no-underline hover:underline" href="#/MakerPacks">Gói của tôi</a> › Đóng gói từ có sẵn</p>
              <h1>Đóng gói từ có sẵn</h1>
              <p className="sub mt-0.5">Từ bảng, biểu mẫu, luồng và trang của Phòng Tổng hợp. Đối tượng gốc giữ nguyên.</p>
            </div>
            <span className="grow" />
            <div className="flex gap-2.5 items-center mt-4">
              <span className="text-[12.5px] text-muted inline-flex gap-1 items-center mr-1"><Ic d={D.saved} s={14} w={2.2} className="text-success" />Đã lưu {s.scanAt}</span>
              <a className="btn no-underline text-fg hover:text-fg" href="#/MakerPacks">Hủy</a>
            </div>
          </header>

          {/* Các bước */}
          <nav className={SEC + " flex items-stretch p-1.5 gap-1"} aria-label="Các bước đóng gói">
            {steps.map((st, i) => {
              const cur = s.step === st.n;
              const done = st.n < s.step;
              return (
                <div key={st.n} className="flex-1 flex items-center gap-1 min-w-0">
                  <button type="button" aria-current={cur ? "step" : undefined} onClick={() => set({ step: st.n, open: null })}
                    className={`flex-1 min-w-0 flex gap-3 items-center px-3.5 py-2.5 rounded-xl border-0 text-left cursor-pointer [font:inherit] ${cur ? "bg-[#f2f5fc]" : "bg-transparent hover:bg-[#fbfbfc]"}`}>
                    <span className={`w-7.5 h-7.5 rounded-full inline-flex items-center justify-center flex-none text-[13px] font-semibold ${done ? "bg-success text-white" : cur ? "bg-primary text-white" : "bg-white border-[1.5px] border-line-strong text-muted"}`}>
                      {done ? <Ic d={D.check} s={15} w={2.6} /> : st.n}
                    </span>
                    <span className="min-w-0 leading-[1.35]">
                      <b className={`block text-[14px] font-semibold ${cur ? "text-primary" : "text-strong"}`}>{st.t}</b>
                      <small className={`text-[12px] truncate ${st.n === 2 && left ? "text-warning" : ""}`}>{st.sub}</small>
                    </span>
                  </button>
                  {i < steps.length - 1 ? <Ic d={D.right} s={16} w={2} className="text-[#c3c8d1] flex-none mx-1" /> : null}
                </div>
              );
            })}
          </nav>

          <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
            {/* Nội dung bước */}
            <section className={SEC + " p-5 flex flex-col gap-4 min-w-0"} aria-label={steps[s.step - 1].t}>
              {s.step === 1 ? (
                <>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2"><h3 className={H3}>Đối tượng của Phòng Tổng hợp</h3><span className="text-[12.5px] text-muted tabular-nums">{ALL_OBJS.length}</span></div>
                      <p className="small muted m-0 mt-1">Máy tự thêm đối tượng mà đối tượng đã chọn liên kết tới.</p>
                    </div>
                    <label className="relative w-60 flex-none">
                      <Ic d={D.search} s={16} className="absolute left-3 top-2.5 text-muted" />
                      <input className="input h-9 pl-9 text-[13.5px]" placeholder="Tìm đối tượng" aria-label="Tìm đối tượng" value={s.q} onChange={(e) => set({ q: e.target.value })} />
                    </label>
                  </div>

                  <div className="flex flex-col gap-3">
                    {OBJS.map((g) => {
                      const items = g.items.filter((it) => !q || it.t.toLowerCase().includes(q));
                      if (!items.length) return null;
                      return (
                        <div key={g.g} className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2 px-1 text-[12px] font-semibold text-[#8a909b]">
                            <Ic d={g.ic} s={14} w={2} />
                            <span>{g.g}</span>
                            <span className="font-medium tabular-nums">{g.items.filter((it) => picked.includes(it.id)).length}/{g.items.length}</span>
                          </div>
                          <ul className="list-none m-0 p-0 border border-line rounded-xl overflow-hidden">
                            {items.map((it) => {
                              const auto = autoOn(it);
                              const on = picked.includes(it.id);
                              const dis = !!it.pack;
                              return (
                                <li key={it.id} className="border-t border-t-line first:border-t-0">
                                  <button type="button" onClick={() => toggleObj(it)} aria-pressed={on} disabled={dis}
                                    title={auto ? "Suất ăn liên kết tới bảng này" : dis ? `Đã thuộc gói ${it.pack}` : undefined}
                                    className={`w-full flex gap-3 items-center px-3.5 py-2.5 border-0 text-left [font:inherit] ${dis ? "bg-[#fbfbfc] cursor-not-allowed" : auto ? "bg-[#f7f9fd] cursor-default" : on ? "bg-white hover:bg-[#fbfbfc] cursor-pointer" : "bg-white hover:bg-[#fbfbfc] cursor-pointer"}`}>
                                    <span className={`${BOX_CHK} ${dis ? "bg-bg border-line-strong text-transparent" : on ? (auto ? "bg-[#8aa2d8] border-[#8aa2d8] text-white" : "bg-primary border-primary text-white") : "bg-white border-[#c3c8d1] text-transparent"}`}>
                                      {dis ? null : <Ic d={D.check} s={12} w={2.6} />}
                                    </span>
                                    <span className={`${ICB} ${dis ? "bg-bg text-[#b0b6c0]" : "bg-[#e8edf8] text-primary"}`}><Ic d={g.ic} s={15} /></span>
                                    <span className="flex-1 min-w-0 leading-[1.4]">
                                      <b className={`block text-[13.5px] font-medium ${dis ? "text-muted" : "text-strong"}`}>{g.g === "Luồng tự động" ? "Luồng" : g.g} {it.t}</b>
                                      <small className="text-[12px]">{it.meta}</small>
                                    </span>
                                    {auto ? <span className="chip chip-info flex-none"><Ic d={D.link} s={12} w={2} />Thêm tự động vì Suất ăn liên kết tới</span> : null}
                                    {dis ? <span className="chip chip-plain flex-none"><Ic d={D.box} s={12} w={2} />Thuộc gói {it.pack}</span> : null}
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    })}
                    {OBJS.every((g) => !g.items.some((it) => !q || it.t.toLowerCase().includes(q))) ? (
                      <p className="small muted m-0 px-1 py-6 text-center">Không có đối tượng nào khớp “{s.q}”.</p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-t-line">
                    <span className="text-[13px] text-muted"><b className="font-semibold text-strong tabular-nums">{picked.length}</b> đối tượng đã chọn{autoN ? `, ${autoN} thêm tự động` : ""}</span>
                    <span className="grow" />
                    <button className="btn primary" type="button" disabled={!picked.length} onClick={() => set({ step: 2 })}>Tiếp: Phụ thuộc và tham số<Ic d={D.arrowR} s={16} w={2} /></button>
                  </div>
                </>
              ) : null}

              {s.step === 2 ? (
                <>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2"><h3 className={H3}>Máy phát hiện</h3><span className="text-[12.5px] text-muted tabular-nums">{rows.length}</span></div>
                      <p className="small muted m-0 mt-1">Những thứ gắn với Phòng Tổng hợp. Chọn cách xử lý cho từng mục.</p>
                    </div>
                    <span className="text-[12.5px] text-muted mt-1.5 whitespace-nowrap">{s.scan === "running" ? "Đang dò…" : `Dò lúc ${s.scanAt} · ${picked.length} đối tượng`}</span>
                    <button className="btn sm flex-none" type="button" disabled={s.scan === "running"} onClick={rescan}>
                      {s.scan === "running" ? <span className="spinner w-3.5 h-3.5" /> : <Ic d={D.refresh} s={14} />}Dò lại
                    </button>
                  </div>

                  {s.open ? <div className="fixed inset-0 z-30" onClick={() => set({ open: null })} /> : null}
                  <div className={`border border-line rounded-xl ${s.scan === "running" ? "opacity-60" : ""}`} role="table" aria-label="Máy phát hiện">
                    <div className={COLS + " px-3.5 py-2 rounded-t-xl bg-[#fbfbfc] text-[12.5px] font-medium text-muted"} role="row">
                      <span>Phát hiện</span><span>Ở đâu</span><span>Cách xử lý</span>
                    </div>
                    {rows.map((f, i) => (
                      <div key={f.id} className={COLS + " px-3.5 py-2.5 border-t border-t-line"} role="row">
                        <span className="flex gap-2.5 items-center min-w-0">
                          <span className={ICB + " bg-[#e8edf8] text-primary"}><Ic d={f.ic} s={15} /></span>
                          <span className="min-w-0 leading-[1.4]">
                            <small className="text-[11.5px]">{f.kind}</small>
                            <span className="block text-[13.5px] font-medium text-strong truncate">{f.code ? <Code>{f.code}</Code> : f.v}</span>
                          </span>
                        </span>
                        <span className="flex gap-2 items-start min-w-0 leading-[1.4]">
                          <Ic d={f.atIc} s={14} className="text-muted flex-none mt-[3px]" />
                          <span className="min-w-0"><span className="block text-[13px] text-fg">{f.at}</span><small className="text-[12px]">{f.at2}</small></span>
                        </span>
                        <Choice f={f} val={s.choice[f.id]} open={s.open === f.id} up={i >= rows.length - 3 && rows.length > 4} locked={lockedOf(f)}
                          onToggle={() => set({ open: s.open === f.id ? null : f.id })} onPick={(k) => pickChoice(f.id, k)} />
                      </div>
                    ))}
                    {!rows.length ? <p className="small muted m-0 px-3.5 py-6 text-center border-t border-t-line">Không phát hiện gì gắn với Phòng Tổng hợp.</p> : null}
                  </div>

                  <div className="flex items-center gap-3 pt-4 border-t border-t-line">
                    {left ? (
                      <span className="inline-flex gap-1.5 items-center text-[13px] font-medium text-warning"><Ic d={D.alert} s={15} />Còn {left} mục chưa xử lý.</span>
                    ) : (
                      <span className="inline-flex gap-1.5 items-center text-[13px] font-medium text-success"><Ic d={D.check} s={15} w={2.4} />Còn 0 mục chưa xử lý.</span>
                    )}
                    <span className="grow" />
                    <button className="btn" type="button" onClick={() => set({ step: 1, open: null })}><Ic d={D.left} s={16} />Quay lại</button>
                    <button className="btn primary" type="button" disabled={left > 0} title={left ? `Còn ${left} mục chưa xử lý` : undefined} onClick={() => set({ step: 3, open: null })}>Tiếp: Thông tin gói<Ic d={D.arrowR} s={16} w={2} /></button>
                  </div>
                </>
              ) : null}

              {s.step === 3 ? (
                <>
                  <div>
                    <h3 className={H3}>Thông tin gói</h3>
                    <p className="small muted m-0 mt-1">Hiện ở kho và trang gói. Sửa được ở xưởng trước khi gửi.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                    <label className="af">
                      <span className="af-label">Tên gói<span className="req-star"> *</span></span>
                      <input className="input" aria-label="Tên gói" value={s.name} onChange={(e) => set({ name: e.target.value })} />
                    </label>
                    <label className="af">
                      <span className="af-label">Mã gói</span>
                      <input className="input font-mono text-[13px]" aria-label="Mã gói" readOnly value={slug(s.name) || "—"} />
                      <span className="af-hint">Tự sinh từ tên. Không đổi được sau khi phát hành.</span>
                    </label>
                    <label className="af af-wide">
                      <span className="af-label">Mô tả</span>
                      <textarea className="input" rows={2} aria-label="Mô tả" value={s.desc} onChange={(e) => set({ desc: e.target.value })} />
                    </label>
                    <label className="af">
                      <span className="af-label">Danh mục</span>
                      <select className="input" aria-label="Danh mục" value={s.cat} onChange={(e) => set({ cat: e.target.value })}>
                        {CATS.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </label>
                    <label className="af">
                      <span className="af-label">Chủ gói</span>
                      <input className="input" aria-label="Chủ gói" readOnly value="Phòng Tổng hợp" />
                      <span className="af-hint">Đơn vị sở hữu các đối tượng gốc.</span>
                    </label>
                    <div className="af af-wide">
                      <span className="af-label">Biểu tượng</span>
                      <div className="flex gap-2" role="radiogroup" aria-label="Biểu tượng">
                        {ICONS.map(([k, d]) => {
                          const on = s.icon === k;
                          return (
                            <button key={k} type="button" role="radio" aria-checked={on} aria-label={k} onClick={() => set({ icon: k })}
                              className={`w-11 h-11 rounded-xl inline-flex items-center justify-center cursor-pointer border-[1.5px] ${on ? "border-primary bg-[#e8edf8] text-primary" : "border-line bg-white text-muted hover:border-line-strong hover:text-fg"}`}>
                              <Ic d={d} s={20} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="af af-wide">
                      <span className="af-label-row"><span className="af-label">Người bảo trì</span><span className="grow" /><button className="btn sm" type="button" onClick={() => set({ dlg: "maint", pick: [] })}><Ic d={D.plus} s={14} />Thêm</button></span>
                      <ul className="list-none m-0 p-0 grid grid-cols-2 gap-2">
                        {s.maint.map((m) => (
                          <li key={m.name} className="flex gap-2.5 items-center px-3 py-2.5 rounded-xl border border-line">
                            <span className={AV}>{m.av}</span>
                            <span className="flex-1 min-w-0"><b className="block text-[13.5px] font-medium text-strong">{m.name}</b><small className="text-[12px]">{m.sub}</small></span>
                            {m.me ? null : <button className="btn ghost sm min-h-7 px-1.5" type="button" aria-label={`Bỏ ${m.name}`} onClick={() => set({ maint: s.maint.filter((x) => x.name !== m.name) })}><Ic d={D.x} s={14} /></button>}
                          </li>
                        ))}
                      </ul>
                      <span className="af-hint">Tầng Toàn công ty trở lên cần ít nhất 2 người bảo trì.</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-t-line">
                    <button className="btn" type="button" onClick={() => set({ step: 2 })}><Ic d={D.left} s={16} />Quay lại</button>
                    <span className="grow" />
                    {!s.name.trim() ? <span className="text-[13px] text-warning">Cần nhập tên gói.</span> : left ? <span className="inline-flex gap-1.5 items-center text-[13px] font-medium text-warning"><Ic d={D.alert} s={15} />Còn {left} mục chưa xử lý ở bước 2.</span> : (
                      <span className="flex gap-4 text-[12.5px] text-success font-medium">
                        <span className="inline-flex gap-1.5 items-center"><Ic d={D.check} s={14} w={2.4} />Không chứa tên người thật</span>
                        <span className="inline-flex gap-1.5 items-center"><Ic d={D.check} s={14} w={2.4} />Không mang dữ liệu thật</span>
                      </span>
                    )}
                  </div>
                </>
              ) : null}
            </section>

            {/* Cột phải: Gói sẽ gồm */}
            <aside className={SEC + " p-4.5 flex flex-col"} aria-label="Gói sẽ gồm">
              <div className="flex items-center gap-2 pb-3">
                <h3 className={H3 + " flex-1"}>Gói sẽ gồm</h3>
                <span className="chip chip-plain">Nháp</span>
              </div>
              <div className="flex gap-3 items-center pb-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={iconD} s={20} /></span>
                <span className="min-w-0 leading-[1.35]">
                  <b className="block text-[14.5px] font-semibold text-strong truncate">{s.name.trim() || "Chưa đặt tên"}</b>
                  <small className="text-[12px]">Phòng Tổng hợp · {s.cat}</small>
                </span>
              </div>

              <SumBlock title="Đối tượng" n={sum.objN} ic={D.grid}>
                <span className="text-[13px] text-fg pl-[23px]">{sum.objText}</span>
              </SumBlock>
              <SumBlock title="Quyền gói xin" n={sum.perms.length} ic={D.key}>
                {sum.perms.length ? (
                  <ul className="list-none m-0 p-0 pl-[23px] flex flex-col gap-1 text-[13px]">
                    {sum.perms.map((p, i) => <li key={i} className="leading-[1.45]">{p.t}</li>)}
                  </ul>
                ) : <span className="text-[13px] text-muted pl-[23px]">Không xin quyền nào</span>}
              </SumBlock>
              <SumBlock title="Tham số khi cài" n={sum.params.length} ic={D.sliders}>
                {sum.params.length ? (
                  <ul className="list-none m-0 p-0 pl-[23px] flex flex-col gap-1 text-[13px]">
                    {sum.params.map((p) => <li key={p.t} className="flex gap-2 items-baseline"><span className="flex-1 min-w-0">{p.t}</span><small className="text-[12px] flex-none">{p.kind}</small></li>)}
                  </ul>
                ) : <span className="text-[13px] text-muted pl-[23px]">Không có</span>}
              </SumBlock>
              <SumBlock title="Cài đặt theo đơn vị" n={sum.settings.length} ic={D.cog}>
                {sum.settings.length ? (
                  <ul className="list-none m-0 p-0 pl-[23px] flex flex-col gap-1 text-[13px]">
                    {sum.settings.map((p) => <li key={p.t} className="flex gap-2 items-baseline"><span className="flex-1 min-w-0">{p.t}</span><span className={`flex-none tabular-nums ${p.v === "Chưa đặt" ? "text-muted text-[12px]" : "font-medium text-strong"}`}>{p.v}</span></li>)}
                  </ul>
                ) : <span className="text-[13px] text-muted pl-[23px]">Không có</span>}
              </SumBlock>
              <SumBlock title="Gói cần" ic={D.box} n={sum.reqs.length ? sum.reqs.length : undefined}>
                {sum.reqs.length
                  ? sum.reqs.map((r) => <span key={r} className="text-[13px] text-fg pl-[23px]">{r}</span>)
                  : <span className="text-[13px] text-muted pl-[23px]">Không, chỉ dùng phần lõi</span>}
              </SumBlock>
              <div className="flex items-center gap-2 py-3 border-t border-t-line">
                <Ic d={D.db} s={15} className="text-muted flex-none" />
                <span className="flex-1 text-[13px] font-medium text-strong">Dữ liệu</span>
                <span className={`text-[13px] ${sum.data === "Không có" ? "text-muted" : "font-semibold text-strong"}`}>{sum.data}</span>
              </div>

              <div className="flex flex-col gap-2 pt-3.5 border-t border-t-line">
                {canCreate
                  ? <a className="btn primary no-underline text-white hover:text-white" href="#/MakerStudio"><Ic d={D.box} s={16} />Tạo gói nháp</a>
                  : <button className="btn primary" type="button" disabled title={s.step < 3 ? "Hoàn tất bước 3 để tạo" : undefined}><Ic d={D.box} s={16} />Tạo gói nháp</button>}
                <small className="text-[12px] leading-[1.45] text-center">Chép sang bảng thử trong kobo_dev rồi mở xưởng. Đối tượng gốc của Phòng Tổng hợp không đổi.</small>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {s.dlg === "maint" ? (
        <Dialog title="Thêm người bảo trì" onClose={() => set({ dlg: null })}>
          <p>Người bảo trì nhận lỗi và phản hồi của gói, sửa và gửi được bản mới.</p>
          <ul className="list-none m-0 p-0 border border-line rounded-xl overflow-hidden">
            {PEOPLE.filter((x) => !s.maint.some((m) => m.name === x.name)).map((x) => {
              const on = s.pick.includes(x.name);
              return (
                <li key={x.name} className="border-t border-t-line first:border-t-0">
                  <button type="button" onClick={() => togglePick(x.name)} aria-pressed={on}
                    className={`w-full flex gap-3 items-center px-3 py-2.5 border-0 text-left cursor-pointer [font:inherit] ${on ? "bg-[#f2f5fc]" : "bg-white hover:bg-[#fbfbfc]"}`}>
                    <span className={`${BOX_CHK} ${on ? "bg-primary border-primary text-white" : "bg-white border-[#c3c8d1] text-transparent"}`}><Ic d={D.check} s={12} w={2.6} /></span>
                    <span className={AV}>{x.av}</span>
                    <span className="min-w-0"><b className="block text-[13.5px] font-medium text-strong">{x.name}</b><small className="text-[12px]">{x.sub}</small></span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" disabled={!s.pick.length} onClick={addMaint}>Thêm</button>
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
