import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { gvNav, WHO } from "../shared/nav.js";
import { PageHeader, Stepper, Modal, HelpTip, EmptyState, SearchInput, Toast } from "../shared/ui.jsx";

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
const PANEL = "border border-line rounded-lg bg-white";
const PANEL_H = "flex items-center gap-2 px-4 py-3 border-b border-line";
const PANEL_F = "flex items-center gap-3 px-4 py-3 border-t border-line";
const H2 = "m-0 text-sm font-semibold text-strong";
const AV = "avatar w-7 h-7 text-xs";

const HELP = (
  <>
    <h3>Ba bước</h3>
    <ol>
      <li>Chọn bảng, biểu mẫu, luồng và trang của Phòng Tổng hợp. Máy tự thêm đối tượng mà đối tượng đã chọn liên kết tới.</li>
      <li>Máy dò những thứ gắn với đơn vị. Chọn cách xử lý cho từng mục.</li>
      <li>Đặt tên, mô tả, người bảo trì. Thông tin này hiện ở kho và trang gói, sửa được ở xưởng trước khi gửi.</li>
    </ol>
    <h3>Quy tắc</h3>
    <ul>
      <li>Người cụ thể và giá trị riêng của đơn vị không nằm cứng trong gói: đổi thành tham số khi cài hoặc cài đặt theo đơn vị.</li>
      <li>Máy chủ, kênh gửi, bí mật, bảng ngoài gói phải thành quyền gói xin. Bí mật chỉ mang tên, không mang giá trị.</li>
      <li>Dữ liệu thật không đi theo gói. Dữ liệu mẫu sinh từ cấu trúc bảng, không chép tên người.</li>
      <li>Bảng của gói khác: thêm gói đó vào Gói cần, hoặc bỏ trường dùng bảng đó.</li>
    </ul>
    <h3>Tạo gói nháp</h3>
    <p>Các đối tượng được chép sang bảng thử trong kobo_dev rồi mở xưởng. Đối tượng gốc của Phòng Tổng hợp giữ nguyên và vẫn chạy như cũ.</p>
  </>
);

function Code({ children }) {
  return <code className="font-mono text-xs bg-sunken rounded-sm px-1 py-px text-strong">{children}</code>;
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
      <div className="flex flex-col justify-center min-h-10 px-2.5 py-1 rounded-md bg-subtle-bg">
        <small className="text-xs text-muted">Không cần</small>
        <span className="text-sm text-muted">{locked}</span>
      </div>
    );
  }
  return (
    <div className="relative">
      <button type="button" className={`sel-trigger h-auto min-h-10 py-1 ${cur ? "" : "border-warning-line bg-warning-bg"}`} aria-haspopup="listbox" aria-expanded={open} aria-label={`Cách xử lý ${f.kind}`} onClick={onToggle}>
        {cur ? (
          <span className="min-w-0 text-left">
            <small className="block text-xs text-muted">{cur.t}</small>
            <span className="block text-sm font-medium text-strong truncate">{cur.n}</span>
          </span>
        ) : <span className="text-sm text-warning font-medium">Chọn cách xử lý</span>}
        <Ic d={D.down} s={16} w={2} />
      </button>
      {open ? (
        <ul className={`sel-pop list-none m-0 left-auto right-0 w-80 z-40 ${up ? "top-auto bottom-[calc(100%+4px)]" : ""}`} role="listbox" aria-label={`Cách xử lý ${f.kind}`}>
          {f.opts.map((o) => {
            const sel = o.k === val;
            return (
              <li key={o.k} role="option" aria-selected={sel} aria-disabled={!!o.dis}>
                <button type="button" disabled={o.dis} onClick={() => onPick(o.k)}
                  className={`w-full flex gap-2.5 items-start text-left px-2.5 py-2 rounded-md border-0 ${o.dis ? "bg-transparent opacity-60 cursor-not-allowed" : sel ? "bg-primary-50 cursor-pointer" : "bg-transparent hover:bg-hover cursor-pointer"}`}>
                  <span className={`w-4 mt-0.5 flex-none ${sel ? "text-primary" : "text-transparent"}`}>{o.dis ? <Ic d={D.lock} s={14} className="text-muted" /> : <Ic d={D.check} s={14} w={2.4} />}</span>
                  <span className="min-w-0">
                    <small className="block text-xs text-muted">{o.t}</small>
                    <span className="block text-sm font-medium text-strong">{o.n}</span>
                    <small className="block text-xs text-muted mt-0.5">{o.note}</small>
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

function SumBlock({ title, n, ic, children }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-3 border-t border-line">
      <div className="flex items-center gap-2">
        <Ic d={ic} s={14} className="text-muted flex-none" />
        <span className="flex-1 text-sm font-medium text-strong">{title}</span>
        {n !== undefined ? <b className="text-sm font-semibold text-strong tabular-nums">{n}</b> : null}
      </div>
      {children}
    </div>
  );
}

export default function MakerPackage() {
  const init = {
    step: 2, picked: PICK0, q: "", choice: CHOICE0, open: null, scan: "done", scanAt: "10:02",
    name: "Đăng ký suất ăn", desc: "Suất ăn trưa theo ngày: đăng ký, chốt danh sách và gửi bếp qua Zalo.", cat: "Hành chính", icon: "meal",
    maint: MAINT0, dlg: null, pick: [], toast: "",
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
  const addMaint = () => set((p) => ({ maint: [...p.maint, ...PEOPLE.filter((x) => p.pick.includes(x.name)).map((x) => ({ av: x.av, name: x.name, sub: "Người bảo trì" }))], dlg: null, pick: [], toast: `Đã thêm ${p.pick.length} người bảo trì` }));
  const close = () => set({ dlg: null });

  const steps = [
    { n: 1, t: "Chọn đối tượng", sub: `${picked.length} đối tượng${autoN ? ` · ${autoN} thêm tự động` : ""}` },
    { n: 2, t: "Phụ thuộc và tham số", sub: left ? `${rows.length} phát hiện · còn ${left} chưa xử lý` : `${rows.length} phát hiện · đã xử lý hết` },
    { n: 3, t: "Thông tin gói", sub: "Tên, mô tả, người bảo trì" },
  ];
  const q = s.q.trim().toLowerCase();
  const noMatch = OBJS.every((g) => !g.items.some((it) => !q || it.t.toLowerCase().includes(q)));
  const nameErr = !s.name.trim();

  return (
    <Shell nav={gvNav("mine", "cv", { maker: true })} who={WHO.ha} badge="chip">
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Dựng gói", ["Gói của tôi", "#/MakerPacks"]]}
            title="Đóng gói từ có sẵn"
            meta={<span className="inline-flex gap-1 items-center"><Ic d={D.saved} s={14} w={2.2} className="text-success" />Đã lưu {s.scanAt}</span>}
            help={HELP}
            actions={<a className="btn no-underline text-fg hover:text-fg" href="#/MakerPacks">Hủy</a>}
          />

          <Stepper
            label="Các bước đóng gói"
            current={s.step - 1}
            onPick={(i) => set({ step: i + 1, open: null })}
            steps={steps.map((st) => ({ label: st.t, sub: <span className={st.n === 2 && left ? "text-warning" : ""}>{st.sub}</span> }))}
            className="gap-3 [&_button]:text-left"
          />

          <div className="grid grid-cols-[minmax(0,1fr)_288px] gap-4 items-start">
            {/* Nội dung bước */}
            <section className={PANEL + " flex flex-col min-w-0"} aria-label={steps[s.step - 1].t}>
              {s.step === 1 ? (
                <>
                  <div className={PANEL_H}>
                    <h2 className={H2}>Đối tượng của Phòng Tổng hợp</h2>
                    <span className="text-xs text-muted tabular-nums">{ALL_OBJS.length}</span>
                    <HelpTip>Máy tự thêm đối tượng mà đối tượng đã chọn liên kết tới.</HelpTip>
                    <span className="grow" />
                    <SearchInput value={s.q} onChange={(v) => set({ q: v })} placeholder="Tìm đối tượng" width={240} />
                  </div>

                  {noMatch ? (
                    <EmptyState compact title={`Không có đối tượng nào khớp “${s.q}”`} action={<button className="btn sm" type="button" onClick={() => set({ q: "" })}>Xóa tìm kiếm</button>} />
                  ) : (
                    <table className="table">
                      <thead>
                        <tr><th className="w-10 pl-4"><span className="sr-only">Chọn</span></th><th>Đối tượng</th><th>Chi tiết</th><th className="pr-4"><span className="sr-only">Ghi chú</span></th></tr>
                      </thead>
                      {OBJS.map((g) => {
                        const items = g.items.filter((it) => !q || it.t.toLowerCase().includes(q));
                        if (!items.length) return null;
                        return (
                          <tbody key={g.g}>
                            <tr>
                              <td colSpan={4} className="pl-4 py-1.5 bg-subtle-bg text-xs font-medium text-muted">
                                <span className="inline-flex items-center gap-2"><Ic d={g.ic} s={14} />{g.g}<span className="tabular-nums">{g.items.filter((it) => picked.includes(it.id)).length}/{g.items.length}</span></span>
                              </td>
                            </tr>
                            {items.map((it) => {
                              const auto = autoOn(it);
                              const on = picked.includes(it.id);
                              const dis = !!it.pack;
                              const id = `obj-${it.id}`;
                              return (
                                <tr key={it.id} className={dis ? "" : auto ? "" : "clickable cursor-pointer"} onClick={dis || auto ? undefined : () => toggleObj(it)}>
                                  <td className="pl-4">
                                    <input id={id} type="checkbox" className="cb" checked={on} disabled={dis || auto} onClick={(e) => e.stopPropagation()} onChange={() => toggleObj(it)}
                                      title={auto ? "Suất ăn liên kết tới bảng này" : dis ? `Đã thuộc gói ${it.pack}` : undefined} />
                                  </td>
                                  <td>
                                    <label htmlFor={id} className={`font-medium ${dis ? "text-muted" : "text-strong"} ${dis || auto ? "" : "cursor-pointer"}`} onClick={(e) => e.stopPropagation()}>{g.g === "Luồng tự động" ? "Luồng" : g.g} {it.t}</label>
                                  </td>
                                  <td className="text-muted tabular-nums">{it.meta}</td>
                                  <td className="pr-4 text-right whitespace-nowrap">
                                    {auto ? <span className="chip chip-info"><Ic d={D.link} s={12} w={2} />Thêm tự động vì Suất ăn liên kết tới</span> : null}
                                    {dis ? <span className="chip chip-plain"><Ic d={D.box} s={12} w={2} />Thuộc gói {it.pack}</span> : null}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        );
                      })}
                    </table>
                  )}

                  <div className={PANEL_F}>
                    <span className="text-sm text-muted"><b className="font-semibold text-strong tabular-nums">{picked.length}</b> đối tượng đã chọn{autoN ? `, ${autoN} thêm tự động` : ""}</span>
                    <span className="grow" />
                    <button className="btn primary" type="button" disabled={!picked.length} onClick={() => set({ step: 2 })}>Tiếp: Phụ thuộc và tham số<Ic d={D.arrowR} s={16} w={2} /></button>
                  </div>
                </>
              ) : null}

              {s.step === 2 ? (
                <>
                  <div className={PANEL_H}>
                    <h2 className={H2}>Máy phát hiện</h2>
                    <span className="text-xs text-muted tabular-nums">{rows.length}</span>
                    <HelpTip>Những thứ gắn với Phòng Tổng hợp. Chọn cách xử lý cho từng mục.</HelpTip>
                    <span className="grow" />
                    <span className="text-xs text-muted whitespace-nowrap">{s.scan === "running" ? "Đang dò…" : `Dò lúc ${s.scanAt} · ${picked.length} đối tượng`}</span>
                    <button className="btn sm flex-none" type="button" disabled={s.scan === "running"} onClick={rescan}>
                      {s.scan === "running" ? <span className="spinner w-3.5 h-3.5" /> : <Ic d={D.refresh} s={14} />}Dò lại
                    </button>
                  </div>

                  {s.open ? <div className="fixed inset-0 z-30" onClick={() => set({ open: null })} /> : null}
                  {rows.length ? (
                    <table className={`table ${s.scan === "running" ? "opacity-60" : ""}`} aria-label="Máy phát hiện">
                      <thead>
                        <tr><th className="pl-4 w-[32%]">Phát hiện</th><th className="w-[30%]">Ở đâu</th><th className="pr-4">Cách xử lý</th></tr>
                      </thead>
                      <tbody>
                        {rows.map((f, i) => (
                          <tr key={f.id}>
                            <td className="pl-4">
                              <span className="flex gap-2 items-start min-w-0">
                                <Ic d={f.ic} s={14} className="text-muted flex-none mt-0.5" />
                                <span className="min-w-0">
                                  <small className="block text-xs text-muted">{f.kind}</small>
                                  <span className="block font-medium text-strong truncate">{f.code ? <Code>{f.code}</Code> : f.v}</span>
                                </span>
                              </span>
                            </td>
                            <td>
                              <span className="flex gap-2 items-start min-w-0">
                                <Ic d={f.atIc} s={14} className="text-faint flex-none mt-0.5" />
                                <span className="min-w-0"><span className="block text-fg">{f.at}</span><small className="block text-xs text-muted">{f.at2}</small></span>
                              </span>
                            </td>
                            <td className="pr-4">
                              <Choice f={f} val={s.choice[f.id]} open={s.open === f.id} up={i >= rows.length - 3 && rows.length > 4} locked={lockedOf(f)}
                                onToggle={() => set({ open: s.open === f.id ? null : f.id })} onPick={(k) => pickChoice(f.id, k)} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <EmptyState compact title="Không phát hiện gì gắn với Phòng Tổng hợp" />
                  )}

                  <div className={PANEL_F}>
                    {left ? (
                      <span className="inline-flex gap-1.5 items-center text-sm font-medium text-warning"><Ic d={D.alert} s={14} />Còn {left} mục chưa xử lý</span>
                    ) : (
                      <span className="inline-flex gap-1.5 items-center text-sm text-success"><Ic d={D.check} s={14} w={2.4} />Đã xử lý hết các mục</span>
                    )}
                    <span className="grow" />
                    <button className="btn" type="button" onClick={() => set({ step: 1, open: null })}><Ic d={D.left} s={16} />Quay lại</button>
                    <button className="btn primary" type="button" disabled={left > 0} title={left ? `Còn ${left} mục chưa xử lý` : undefined} onClick={() => set({ step: 3, open: null })}>Tiếp: Thông tin gói<Ic d={D.arrowR} s={16} w={2} /></button>
                  </div>
                </>
              ) : null}

              {s.step === 3 ? (
                <>
                  <div className={PANEL_H}><h2 className={H2}>Thông tin gói</h2></div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-4 p-4">
                    <label className="af">
                      <span className="af-label">Tên gói<span className="req-star"> *</span></span>
                      <input className="input" value={s.name} aria-invalid={nameErr} onChange={(e) => set({ name: e.target.value })} />
                      {nameErr ? <span className="af-err">Nhập tên gói.</span> : null}
                    </label>
                    <label className="af">
                      <span className="af-label">Mã gói</span>
                      <input className="input font-mono" readOnly value={slug(s.name) || "–"} />
                      <span className="af-hint">Tự sinh từ tên. Không đổi được sau khi phát hành.</span>
                    </label>
                    <label className="af col-span-2">
                      <span className="af-label">Mô tả</span>
                      <textarea className="input h-16" rows={2} value={s.desc} onChange={(e) => set({ desc: e.target.value })} />
                    </label>
                    <label className="af">
                      <span className="af-label">Danh mục</span>
                      <select className="input" value={s.cat} onChange={(e) => set({ cat: e.target.value })}>
                        {CATS.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </label>
                    <label className="af">
                      <span className="af-label">Chủ gói</span>
                      <input className="input" readOnly value="Phòng Tổng hợp" />
                      <span className="af-hint">Đơn vị sở hữu các đối tượng gốc.</span>
                    </label>
                    <div className="af col-span-2">
                      <span className="af-label" id="icon-label">Biểu tượng</span>
                      <div className="flex gap-2" role="radiogroup" aria-labelledby="icon-label">
                        {ICONS.map(([k, d]) => {
                          const on = s.icon === k;
                          return (
                            <button key={k} type="button" role="radio" aria-checked={on} aria-label={k} onClick={() => set({ icon: k })}
                              className={`w-9 h-9 rounded-md inline-flex items-center justify-center cursor-pointer border ${on ? "border-primary bg-primary-50 text-primary ring-2 ring-primary-100" : "border-line bg-white text-muted hover:border-line-strong hover:text-fg"}`}>
                              <Ic d={d} s={18} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="af col-span-2">
                      <span className="af-label-row"><span className="af-label">Người bảo trì</span><span className="grow" /><button className="btn ghost sm" type="button" onClick={() => set({ dlg: "maint", pick: [] })}><Ic d={D.plus} s={14} />Thêm</button></span>
                      <ul className="list-none m-0 p-0 grid grid-cols-2 gap-2">
                        {s.maint.map((m) => (
                          <li key={m.name} className="flex gap-2.5 items-center px-3 py-2 rounded-md bg-subtle-bg">
                            <span className={AV}>{m.av}</span>
                            <span className="flex-1 min-w-0"><b className="block text-sm font-medium text-strong">{m.name}</b><small className="block text-xs text-muted">{m.sub}</small></span>
                            {m.me ? null : <button className="icon-btn" type="button" aria-label={`Bỏ ${m.name}`} onClick={() => set({ maint: s.maint.filter((x) => x.name !== m.name) })}><Ic d={D.x} s={14} /></button>}
                          </li>
                        ))}
                      </ul>
                      <span className="af-hint">Tầng Toàn công ty trở lên cần ít nhất 2 người bảo trì.</span>
                    </div>
                  </div>
                  <div className={PANEL_F}>
                    <button className="btn" type="button" onClick={() => set({ step: 2 })}><Ic d={D.left} s={16} />Quay lại</button>
                    <span className="grow" />
                    {nameErr ? <span className="inline-flex gap-1.5 items-center text-sm text-error"><Ic d={D.alert} s={14} />Cần nhập tên gói</span> : left ? <span className="inline-flex gap-1.5 items-center text-sm font-medium text-warning"><Ic d={D.alert} s={14} />Còn {left} mục chưa xử lý ở bước 2</span> : (
                      <span className="flex gap-4 text-sm text-success">
                        <span className="inline-flex gap-1.5 items-center"><Ic d={D.check} s={14} w={2.4} />Không chứa tên người thật</span>
                        <span className="inline-flex gap-1.5 items-center"><Ic d={D.check} s={14} w={2.4} />Không mang dữ liệu thật</span>
                      </span>
                    )}
                  </div>
                </>
              ) : null}
            </section>

            {/* Cột phải: Gói sẽ gồm */}
            <aside className={PANEL + " flex flex-col"} aria-label="Gói sẽ gồm">
              <div className="flex items-center gap-2 px-4 pt-3 pb-2">
                <h2 className={H2 + " flex-1"}>Gói sẽ gồm</h2>
                <span className="chip chip-plain">Nháp</span>
              </div>
              <div className="flex gap-2.5 items-center px-4 pb-3">
                <span className="w-8 h-8 rounded-md bg-primary-50 text-primary inline-flex items-center justify-center flex-none"><Ic d={iconD} s={18} /></span>
                <span className="min-w-0">
                  <b className="block text-sm font-semibold text-strong truncate">{s.name.trim() || "Chưa đặt tên"}</b>
                  <small className="block text-xs text-muted">Phòng Tổng hợp · {s.cat}</small>
                </span>
              </div>

              <SumBlock title="Đối tượng" n={sum.objN} ic={D.grid}>
                <span className="text-sm text-fg pl-6">{sum.objText}</span>
              </SumBlock>
              <SumBlock title="Quyền gói xin" n={sum.perms.length} ic={D.key}>
                {sum.perms.length ? (
                  <ul className="list-none m-0 p-0 pl-6 flex flex-col gap-1 text-sm">
                    {sum.perms.map((p, i) => <li key={i}>{p.t}</li>)}
                  </ul>
                ) : <span className="text-sm text-muted pl-6">Không xin quyền nào</span>}
              </SumBlock>
              <SumBlock title="Tham số khi cài" n={sum.params.length} ic={D.sliders}>
                {sum.params.length ? (
                  <ul className="list-none m-0 p-0 pl-6 flex flex-col gap-1 text-sm">
                    {sum.params.map((p) => <li key={p.t} className="flex gap-2 items-baseline"><span className="flex-1 min-w-0">{p.t}</span><small className="text-xs text-muted flex-none">{p.kind}</small></li>)}
                  </ul>
                ) : <span className="text-sm text-muted pl-6">Không có</span>}
              </SumBlock>
              <SumBlock title="Cài đặt theo đơn vị" n={sum.settings.length} ic={D.cog}>
                {sum.settings.length ? (
                  <ul className="list-none m-0 p-0 pl-6 flex flex-col gap-1 text-sm">
                    {sum.settings.map((p) => <li key={p.t} className="flex gap-2 items-baseline"><span className="flex-1 min-w-0">{p.t}</span><span className={`flex-none tabular-nums ${p.v === "Chưa đặt" ? "text-muted text-xs" : "font-medium text-strong"}`}>{p.v}</span></li>)}
                  </ul>
                ) : <span className="text-sm text-muted pl-6">Không có</span>}
              </SumBlock>
              <SumBlock title="Gói cần" ic={D.box} n={sum.reqs.length ? sum.reqs.length : undefined}>
                {sum.reqs.length
                  ? sum.reqs.map((r) => <span key={r} className="text-sm text-fg pl-6">{r}</span>)
                  : <span className="text-sm text-muted pl-6">Không, chỉ dùng phần lõi</span>}
              </SumBlock>
              <div className="flex items-center gap-2 px-4 py-3 border-t border-line">
                <Ic d={D.db} s={14} className="text-muted flex-none" />
                <span className="flex-1 text-sm font-medium text-strong">Dữ liệu</span>
                <span className={`text-sm ${sum.data === "Không có" ? "text-muted" : "font-semibold text-strong"}`}>{sum.data}</span>
              </div>

              <div className="flex flex-col gap-1.5 px-4 py-3 border-t border-line">
                {canCreate
                  ? <a className="btn primary no-underline text-white hover:text-white" href="#/MakerStudio"><Ic d={D.box} s={16} />Tạo gói nháp</a>
                  : <button className="btn primary" type="button" disabled title={s.step < 3 ? "Hoàn tất bước 3 để tạo" : undefined}><Ic d={D.box} s={16} />Tạo gói nháp</button>}
                <small className="text-xs text-muted text-center">Chép sang bảng thử rồi mở xưởng. Đối tượng gốc không đổi.</small>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Modal open={s.dlg === "maint"} title="Thêm người bảo trì" onClose={close}
        footer={<><button className="btn" type="button" onClick={close}>Hủy</button><button className="btn primary" type="button" disabled={!s.pick.length} onClick={addMaint}>Thêm</button></>}>
        <p className="m-0 text-muted">Người bảo trì nhận lỗi và phản hồi của gói, sửa và gửi được bản mới.</p>
        <ul className="list-none m-0 p-0 border border-line rounded-md overflow-hidden">
          {PEOPLE.filter((x) => !s.maint.some((m) => m.name === x.name)).map((x) => {
            const on = s.pick.includes(x.name);
            return (
              <li key={x.name} className="border-t border-line first:border-t-0">
                <label className={`flex gap-3 items-center px-3 py-2 cursor-pointer ${on ? "bg-primary-50" : "bg-white hover:bg-subtle-bg"}`}>
                  <input type="checkbox" className="cb" checked={on} onChange={() => togglePick(x.name)} />
                  <span className={AV}>{x.av}</span>
                  <span className="min-w-0"><b className="block text-sm font-medium text-strong">{x.name}</b><small className="block text-xs text-muted">{x.sub}</small></span>
                </label>
              </li>
            );
          })}
        </ul>
      </Modal>

      {s.toast ? <Toast onDone={() => set({ toast: "" })}>{s.toast}</Toast> : null}

      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <Ic d={D.chat} />
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
