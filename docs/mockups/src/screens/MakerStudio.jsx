import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { gvNav, WHO } from "../shared/nav.js";
import { PageHeader, Badge, Modal, Tip, HelpTip, Toast } from "../shared/ui.jsx";

/* 7b · Xưởng dựng gói: Phạm Thu Hà dựng bản 1.0.0 của gói Đăng ký suất ăn. */

const D = {
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  menu: "M4 4h6v16H4zM13 7h7M13 12h7M13 17h5",
  cog: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  bot: "M8 9h8v8H8zM12 5v4M6 13H4M20 13h-2M10 13h.01M14 13h.01",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  user: "M18 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 6 18.5V20M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  unit: "M4 21V9l8-6 8 6v12M9 21v-6h6v6M3 21h18",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4z",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  play: "M7 4.5v15l12-7.5z",
  check: "M5 12.5 10 17l9-10",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  plus: "M12 5v14M5 12h14",
  x: "M6 6l12 12M18 6 6 18",
  right: "M9 6l6 6-6 6",
  down: "M6 9l6 6 6-6",
  spark: "M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  dl: "M12 4v11M7 10l5 5 5-5M5 20h14",
  arrowR: "M5 12h14M13 6l6 6-6 6",
  shuffle: "M4 7h11l-3-3M20 17H9l3 3M15 7l5 0M4 17h5",
  chat: "M4 5h16v11H8l-4 4z",
  saved: "M5 12.5 10 17l9-10",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
};

function Ic({ d, s = 18, w = 1.8, className }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

/* Bên trong gói. mark: "new" mới ở 1.0.0, "edit" đã sửa so với 0.9.2 */
const TREE = [
  { t: "Bảng", ic: D.table, items: [{ t: "Suất ăn", href: "#/Tables", mark: "edit" }, { t: "Thực đơn", href: "#/Tables" }] },
  { t: "Biểu mẫu", ic: D.form, items: [{ t: "Đăng ký suất ăn", href: "#/FormBuilder" }] },
  { t: "Luồng tự động", ic: D.bolt, items: [{ t: "Tổng hợp gửi bếp", href: "#/Automations", mark: "edit" }, { t: "Nhắc đăng ký", href: "#/Automations" }] },
  { t: "Trang", ic: D.grid, items: [{ t: "Suất ăn hôm nay", href: "#/PageBuilder" }, { t: "Thực đơn tuần", href: "#/PageBuilder", mark: "new" }] },
  { t: "Mục menu", ic: D.menu, items: [{ t: "Suất ăn", href: "#/MenuConfig" }] },
  { t: "Cài đặt theo đơn vị", ic: D.cog, items: [{ t: "Giờ chốt danh sách" }, { t: "Đơn giá suất" }] },
  { t: "Công cụ trợ lý", ic: D.bot, items: [{ t: "Đếm suất ăn hôm nay", note: "chỉ đọc" }] },
  { t: "Dữ liệu mẫu", ic: D.db, items: [{ t: "40 dòng", href: "#/Tables" }] },
];
const MARK = {
  new: { cls: "bg-success", tip: "Mới ở 1.0.0" },
  edit: { cls: "bg-primary", tip: "Đã sửa so với 0.9.2" },
};

const PERMS = [
  { ic: D.user, t: "Đọc bảng lõi Tài khoản (tên, đơn vị)", why: "Hiện tên người đăng ký" },
  { ic: D.unit, t: "Đọc Cây đơn vị", why: "Tổng hợp suất ăn theo phòng" },
  { ic: D.send, t: <>Gửi qua kênh Zalo, máy chủ đã khai <Code>zalo_gateway</Code></>, why: "Gửi danh sách cho bếp lúc chốt", isNew: true },
  { ic: D.key, t: <>Tên bí mật <Code>zalo_bep_token</Code></>, why: "Không mang giá trị; người cài chọn bí mật của họ" },
  { ic: D.bot, t: "Công cụ trợ lý chỉ đọc", why: "Đếm suất ăn hôm nay" },
];
const PARAMS = [
  { t: "Người nhận bản tổng hợp", at: "Luồng Tổng hợp gửi bếp", kind: "Người", v: "Bắt buộc" },
  { t: "Số Zalo của bếp", at: "Luồng Tổng hợp gửi bếp", kind: "Văn bản", v: "Bắt buộc" },
];
const SETTINGS = [
  { t: "Giờ chốt danh sách", at: "Luồng Tổng hợp gửi bếp · lịch chạy", kind: "Giờ", v: "09:30" },
  { t: "Đơn giá suất", at: "Công thức Thành tiền", kind: "Số tiền", v: "35.000 đ" },
];

const ROLES = [
  ["nv", "Nhân viên"],
  ["tp", "Trưởng phòng"],
  ["nn", "Người nhận bản tổng hợp"],
];
const MY_ROWS = [
  ["03/12", "Cơm gà xối mỡ", "Ít cơm", "Đã chốt"],
  ["02/12", "Bún bò Huế", "", "Đã nhận"],
  ["01/12", "Cơm sườn", "", "Đã nhận"],
];
const DEPT_ROWS = [
  ["Người dùng mẫu 01", "Cơm gà xối mỡ", "", "Đã chốt"],
  ["Người dùng mẫu 02", "Cơm chay", "Không hành", "Đã chốt"],
  ["Người dùng mẫu 03", "Bún bò Huế", "", "Đã chốt"],
  ["Người dùng mẫu 04", "Cơm gà xối mỡ", "Ít cơm", "Đã chốt"],
  ["Người dùng mẫu 05", "Cơm chay", "", "Đã chốt"],
];
const SUMMARY = [
  ["Phòng Tổng hợp", 9, "315.000 đ"],
  ["Phòng Kỹ thuật", 17, "595.000 đ"],
];
const DISHES = [["Cơm gà xối mỡ", 11], ["Bún bò Huế", 8], ["Cơm chay", 7]];

const SCENARIOS = [
  { id: "s1", t: "Đăng ký rồi chốt danh sách", steps: 12, last: "03/12 10:14 · 3,4 s" },
  { id: "s2", t: "Hủy suất sau giờ chốt bị chặn", steps: 4, last: "03/12 10:14 · 1,1 s" },
];

const CHANGES = [
  { t: "Đổi kiểu trường Món: Văn bản → Liên kết tới Thực đơn", lv: "Bản lớn", cls: "chip chip-warn" },
  { t: "Xóa trường Ghi chú bếp ở bảng Suất ăn", lv: "Bản lớn", cls: "chip chip-warn" },
  { t: "Thêm trang Thực đơn tuần", lv: "Bản nhỏ", cls: "chip chip-plain" },
  { t: "Thêm bước Gửi Zalo ở luồng Tổng hợp gửi bếp", lv: "Bản nhỏ", cls: "chip chip-plain" },
  { t: "Thêm quyền Gửi qua kênh Zalo và tên bí mật zalo_bep_token", lv: "Cần duyệt", cls: "chip chip-plain" },
];
const OLD_VERS = [
  { v: "0.9.2", at: "18/11/2026", note: "Thêm luồng Nhắc đăng ký", chip: "chip chip-ok", tag: "Đang chạy · Chia sẻ có mời" },
  { v: "0.9.1", at: "05/11/2026", note: "Sửa tổng hợp trùng suất khi đăng ký hai lần", chip: "chip chip-plain", tag: "Trong đơn vị" },
  { v: "0.9.0", at: "22/10/2026", note: "Bản đầu, dùng trong Phòng Tổng hợp", chip: "chip chip-plain", tag: "Trong đơn vị" },
];
const LOG0 = "Món chọn từ Thực đơn tuần thay vì gõ tay.\nGửi danh sách cho bếp qua Zalo lúc chốt.\nThêm trang Thực đơn tuần.";

/* Manifest: dạng cây và dạng văn bản (YAML) */
const MAN_TREE = [
  { k: "pack", v: "dang_ky_suat_an" },
  { k: "version", v: "1.0.0" },
  { k: "owner", v: "phong_tong_hop" },
  { k: "requires", v: "[ ]  chỉ lõi: tai_khoan, cay_don_vi" },
  { k: "objects", n: 11, kids: [
    { k: "tables", v: "suat_an, thuc_don" },
    { k: "forms", v: "dang_ky_suat_an" },
    { k: "automations", v: "tong_hop_gui_bep, nhac_dang_ky" },
    { k: "pages", v: "suat_an_hom_nay, thuc_don_tuan" },
    { k: "menu_items", v: "suat_an" },
    { k: "assistant_tools", v: "dem_suat_an_hom_nay  (read)" },
  ] },
  { k: "permissions", n: 5, kids: [
    { k: "read_core", v: "tai_khoan [ten, don_vi]" },
    { k: "read_core", v: "cay_don_vi" },
    { k: "send_channel", v: "zalo · host zalo_gateway · since 1.0.0" },
    { k: "secret_name", v: "zalo_bep_token" },
    { k: "assistant_tool", v: "dem_suat_an_hom_nay · read" },
  ] },
  { k: "install_params", n: 2, kids: [
    { k: "nguoi_nhan_tong_hop", v: "user · required" },
    { k: "so_zalo_bep", v: "text · required" },
  ] },
  { k: "unit_settings", n: 2, kids: [
    { k: "gio_chot", v: "time · default 09:30" },
    { k: "don_gia_suat", v: "money · default 35000" },
  ] },
  { k: "migrations", n: 1, kids: [{ k: "0.9.2 → 1.0.0", v: "map_by_name(mon → thuc_don.ten)" }] },
  { k: "sample_data", v: "40 rows · anonymized" },
];
const MAN_TEXT = `pack: dang_ky_suat_an
name: Đăng ký suất ăn
version: 1.0.0
owner: phong_tong_hop
requires: []
core: [tai_khoan, cay_don_vi]
objects:
  tables: [suat_an, thuc_don]
  forms: [dang_ky_suat_an]
  automations: [tong_hop_gui_bep, nhac_dang_ky]
  pages: [suat_an_hom_nay, thuc_don_tuan]
  menu_items: [suat_an]
  assistant_tools: [dem_suat_an_hom_nay]
permissions:
  - read_core: tai_khoan
    fields: [ten, don_vi]
    reason: Hiện tên người đăng ký
  - read_core: cay_don_vi
    reason: Tổng hợp suất ăn theo phòng
  - send_channel: zalo
    host: zalo_gateway
    reason: Gửi danh sách cho bếp lúc chốt
    since: 1.0.0
  - secret_name: zalo_bep_token
  - assistant_tool: dem_suat_an_hom_nay
    mode: read
install_params:
  - key: nguoi_nhan_tong_hop
    type: user
    required: true
  - key: so_zalo_bep
    type: text
    required: true
unit_settings:
  - key: gio_chot
    type: time
    default: "09:30"
  - key: don_gia_suat
    type: money
    default: 35000
migrations:
  - from: 0.9.2
    step: map_by_name(mon -> thuc_don.ten)
    unmatched: leave_empty_notify
sample_data: { rows: 40, anonymized: true }`;

const MAINT0 = [
  { av: "PH", name: "Phạm Thu Hà", sub: "Người dựng · bạn" },
  { av: "LT", name: "Lê Minh Tâm", sub: "Người bảo trì" },
];
const PEOPLE = [WHO.long, WHO.ld];
const INV0 = [{ av: "KT", name: "Phòng Kỹ thuật", sub: "Đã cài 0.9.2 · 64 người" }];
const UNITS = [
  { av: "PM", name: "Phòng PTPM", sub: "46 người" },
  { av: "KT", name: "Phòng Kế toán", sub: "14 người" },
  { av: "VP", name: "Văn phòng Công ty", sub: "18 người" },
  { av: "IT", name: "Phòng CNTT", sub: "22 người" },
];
const AI_HINT = "Thêm báo cáo suất ăn theo tháng cho từng phòng";

// Lớp dùng chung
const H3 = "m-0 text-sm font-semibold text-strong";
const AV = "avatar w-7 h-7 text-xs";
const AV_UNIT = "w-7 h-7 rounded-md bg-sunken text-subtle inline-flex items-center justify-center text-xs font-semibold flex-none";
const STATUS = { "Đã chốt": "chip chip-info", "Đã nhận": "chip chip-ok", "Đã đăng ký": "chip chip-plain" };
const INSP = "flex flex-col gap-2.5 px-4 py-3.5 border-t border-line first:border-t-0";

const HELP = (
  <>
    <h3>Bản nháp</h3>
    <p>Bản nháp ghi vào bảng thử trong kobo_dev với 40 dòng dữ liệu mẫu, không đụng dữ liệu thật. Mỗi lần lưu, kiểm tự động chạy lại.</p>
    <h3>Bên trong gói</h3>
    <p>Bấm một đối tượng để mở trình dựng tương ứng trên bảng thử. Chấm xanh lá: mới ở 1.0.0. Chấm xanh: đã sửa so với 0.9.2.</p>
    <h3>Phụ thuộc và quyền</h3>
    <ul>
      <li>Mọi truy cập ra ngoài gói phải có trong Quyền gói xin. Thiếu thì kiểm tự động báo lỗi khi lưu.</li>
      <li>Tên bí mật không bao giờ mang giá trị; người cài chọn bí mật của họ.</li>
      <li>Tham số khi cài: người cài phải nhập. Cài đặt theo đơn vị: có giá trị mặc định, đơn vị sửa sau.</li>
    </ul>
    <h3>Phiên bản</h3>
    <dl>
      <dt>Bản nhỏ</dt><dd>Thêm trường, thêm trang, thêm bước.</dd>
      <dt>Bản lớn</dt><dd>Xóa trường hay đổi kiểu, phải có bước chuyển dữ liệu.</dd>
    </dl>
    <h3>Chạy thử</h3>
    <p>Chọn vai trò để xem trang như người dùng đó. Kịch bản thử chạy trên dữ liệu mẫu; kiểm tự động chạy lại các kịch bản mỗi lần gửi.</p>
    <h3>Trợ lý dựng gói</h3>
    <p>Trợ lý chỉ dựng nháp bảng, biểu mẫu, trang hay luồng. Bạn xem rồi giữ hoặc bỏ.</p>
  </>
);

function Code({ children }) {
  return <code className="font-mono text-xs bg-sunken rounded-sm px-1 py-px text-strong">{children}</code>;
}

function SecHead({ title, n, help, children }) {
  return (
    <div className="flex items-center gap-2 min-h-7">
      <h3 className={H3}>{title}</h3>
      {n !== undefined ? <span className="text-xs text-muted tabular-nums">{n}</span> : null}
      {help ? <HelpTip>{help}</HelpTip> : null}
      <span className="grow" />
      {children}
    </div>
  );
}

function PickList({ items, picked, toggle, unit }) {
  return (
    <ul className="list-none m-0 p-0 border border-line rounded-md overflow-hidden">
      {items.map((x) => {
        const on = picked.includes(x.name);
        return (
          <li key={x.name} className="border-t border-line first:border-t-0">
            <label className={`flex gap-3 items-center px-3 py-2 cursor-pointer ${on ? "bg-primary-50" : "bg-white hover:bg-subtle-bg"}`}>
              <input type="checkbox" className="cb" checked={on} onChange={() => toggle(x.name)} />
              <span className={unit ? AV_UNIT : AV}>{x.av}</span>
              <span className="min-w-0"><b className="block text-sm font-medium text-strong">{x.name}</b><small className="block text-xs text-muted">{x.sub}</small></span>
            </label>
          </li>
        );
      })}
    </ul>
  );
}

export default function MakerStudio() {
  const [s, set] = useMergeState({
    tab: "deps", role: "nv", run: {}, man: "tree", manOpen: { objects: true, permissions: true }, log: LOG0,
    maint: MAINT0, inv: INV0, dlg: null, pick: [], ai: "", aiDraft: false, aiKept: false, toast: "",
  });

  const runScenario = (id) => {
    set((p) => ({ run: { ...p.run, [id]: "running" } }));
    setTimeout(() => set((p) => ({ run: { ...p.run, [id]: "done" } })), 1400);
  };
  const togglePick = (name) => set((p) => ({ pick: p.pick.includes(name) ? p.pick.filter((x) => x !== name) : [...p.pick, name] }));
  const addMaint = () => set((p) => ({ maint: [...p.maint, ...PEOPLE.filter((x) => p.pick.includes(x.name)).map((x) => ({ av: x.av, name: x.name, sub: "Người bảo trì" }))], dlg: null, pick: [], toast: `Đã thêm ${p.pick.length} người bảo trì` }));
  const addUnits = () => set((p) => ({ inv: [...p.inv, ...UNITS.filter((x) => p.pick.includes(x.name)).map((x) => ({ ...x, sub: "Đã mời 05/12 · chờ đồng ý", wait: true }))], dlg: null, pick: [], toast: `Đã gửi lời mời tới ${p.pick.length} đơn vị` }));
  const askAi = () => { if (s.ai.trim()) set({ aiDraft: true, aiKept: false, ai: "" }); };
  const close = () => set({ dlg: null });

  const tree = TREE.map((g) => (g.t === "Trang" && s.aiKept ? { ...g, items: [...g.items, { t: "Báo cáo suất ăn tháng", href: "#/PageBuilder", mark: "new" }] } : g));
  const tabs = [["deps", "Phụ thuộc và quyền"], ["run", "Chạy thử"], ["ver", "Phiên bản"], ["man", "Manifest"]];
  const roleName = { nv: "Người dùng mẫu 07 · Phòng Tổng hợp", tp: "Trưởng phòng mẫu · Phòng Tổng hợp", nn: "Người nhận bản tổng hợp (tham số khi cài)" }[s.role];
  const logErr = !s.log.trim();

  return (
    <Shell nav={gvNav("mine", "cv", { maker: true })} who={WHO.ha} badge="chip">
      <main className="content">
        <div className="page gap-3">
          <PageHeader
            crumbs={["Dựng gói", ["Gói của tôi", "#/MakerPacks"]]}
            title="Đăng ký suất ăn"
            status={<Badge tone="info">Nháp 1.0.0</Badge>}
            meta={
              <>
                <span>Đang chạy <b>0.9.2</b> · Chia sẻ có mời</span>
                <Tip content="Bản nháp ghi vào bảng thử trong kobo_dev với 40 dòng dữ liệu mẫu, không đụng dữ liệu thật." side="below">
                  <span className="inline-flex items-center gap-1 cursor-help" tabIndex={0}><Ic d={D.db} s={14} className="text-faint" />Bảng thử</span>
                </Tip>
                <span className="inline-flex items-center gap-1"><Ic d={D.saved} s={14} w={2.2} className="text-success" />Đã lưu nháp 10:14</span>
              </>
            }
            help={HELP}
            actions={
              <>
                <button className="btn" type="button" onClick={() => set({ tab: "run" })}><Ic d={D.play} s={16} />Chạy thử</button>
                <a className="btn primary no-underline text-white hover:text-white" href="#/MakerSubmit">Kiểm tra và gửi</a>
              </>
            }
          />

          <div className="grid grid-cols-[208px_minmax(0,1fr)_272px] items-stretch border border-line rounded-lg bg-white">
            {/* Cột trái: cây đối tượng */}
            <nav className="flex flex-col gap-0.5 py-3 px-2 border-r border-line min-w-0" aria-label="Bên trong gói">
              <div className="flex items-center gap-2 pl-2 pb-1">
                <h2 className={H3 + " flex-1"}>Bên trong gói</h2>
                <Tip content="Thêm đối tượng"><button className="icon-btn" type="button" aria-label="Thêm đối tượng"><Ic d={D.plus} s={16} /></button></Tip>
              </div>
              {tree.map((g) => (
                <div key={g.t} className="flex flex-col">
                  <div className="flex items-center gap-2 px-2 pt-2.5 pb-1 text-xs font-medium text-muted">
                    <Ic d={g.ic} s={14} className="text-faint" />
                    <span className="flex-1 truncate">{g.t}</span>
                    <span className="tabular-nums">{g.t === "Dữ liệu mẫu" ? "" : g.items.length}</span>
                  </div>
                  {g.items.map((it) => {
                    const cls = "flex items-center gap-2 pl-8 pr-2 min-h-7 py-1 rounded-md text-sm no-underline text-fg text-left w-full border-0 bg-transparent hover:bg-hover hover:text-strong";
                    const body = (
                      <>
                        <span className="flex-1 min-w-0">{it.t}{it.note ? <small className="block text-xs text-muted">{it.note}</small> : null}</span>
                        {it.mark ? <i className={`inline-block w-1.5 h-1.5 rounded-full flex-none ${MARK[it.mark].cls}`} title={MARK[it.mark].tip} aria-label={MARK[it.mark].tip} /> : null}
                      </>
                    );
                    return it.href
                      ? <a key={it.t} className={cls} href={it.href}>{body}</a>
                      : <button key={it.t} className={cls + " cursor-pointer"} type="button">{body}</button>;
                  })}
                </div>
              ))}
              <div className="flex gap-3 px-2 pt-2.5 mt-auto border-t border-line text-xs text-muted">
                <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-1.5 h-1.5 rounded-full bg-success" />Mới ở 1.0.0</span>
                <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-1.5 h-1.5 rounded-full bg-primary" />Đã sửa</span>
              </div>
            </nav>

            {/* Giữa: các thẻ */}
            <section className="flex flex-col min-w-0" aria-label="Chi tiết gói">
              <div className="tabs px-4" role="tablist" aria-label="Phần của gói">
                {tabs.map(([k, label]) => (
                  <button key={k} className={s.tab === k ? "on" : ""} type="button" role="tab" aria-selected={s.tab === k} onClick={() => set({ tab: k })}>{label}</button>
                ))}
              </div>

              <div className="flex flex-col gap-5 p-4 min-w-0">
                {s.tab === "deps" ? (
                  <>
                    <div className="flex flex-col gap-2">
                      <SecHead title="Gói cần"><button className="btn sm" type="button"><Ic d={D.plus} s={14} />Thêm gói cần</button></SecHead>
                      <div className="flex gap-2 items-center px-3 py-2 rounded-md bg-subtle-bg text-sm">
                        <Ic d={D.box} s={16} className="text-muted flex-none" />
                        <span>Không cần gói nào. Chỉ dùng phần lõi: Tài khoản, Cây đơn vị.</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <SecHead title="Quyền gói xin" n={PERMS.length}><button className="btn sm" type="button"><Ic d={D.plus} s={14} />Thêm quyền</button></SecHead>
                      <table className="table">
                        <thead><tr><th>Quyền</th><th>Lý do</th><th className="w-24"><span className="sr-only">Thay đổi</span></th></tr></thead>
                        <tbody>
                          {PERMS.map((p, i) => (
                            <tr key={i}>
                              <td>
                                <span className="flex gap-2 items-start">
                                  <Ic d={p.ic} s={14} className="text-muted flex-none mt-0.5" />
                                  <span className="text-strong">{p.t}</span>
                                </span>
                              </td>
                              <td className="text-muted">{p.why}</td>
                              <td className="text-right whitespace-nowrap">{p.isNew ? <span className="chip chip-info">Mới ở 1.0.0</span> : null}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-col gap-2">
                      <SecHead title="Tham số khi cài" n={PARAMS.length} help="Người cài phải nhập khi cài gói.">
                        <button className="icon-btn" type="button" aria-label="Thêm tham số khi cài"><Ic d={D.plus} s={16} /></button>
                      </SecHead>
                      <table className="table">
                        <thead><tr><th>Tham số</th><th>Kiểu</th><th>Dùng ở</th><th className="text-right">Nhập khi cài</th></tr></thead>
                        <tbody>
                          {PARAMS.map((r) => (
                            <tr key={r.t}>
                              <td className="text-strong">{r.t}</td>
                              <td>{r.kind}</td>
                              <td className="text-muted">{r.at}</td>
                              <td className="text-right whitespace-nowrap">{r.v}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-col gap-2">
                      <SecHead title="Cài đặt theo đơn vị" n={SETTINGS.length} help="Có giá trị mặc định, mỗi đơn vị sửa được sau khi cài.">
                        <button className="icon-btn" type="button" aria-label="Thêm cài đặt theo đơn vị"><Ic d={D.plus} s={16} /></button>
                      </SecHead>
                      <table className="table">
                        <thead><tr><th>Cài đặt</th><th>Kiểu</th><th>Dùng ở</th><th className="text-right">Mặc định</th></tr></thead>
                        <tbody>
                          {SETTINGS.map((r) => (
                            <tr key={r.t}>
                              <td className="text-strong">{r.t}</td>
                              <td>{r.kind}</td>
                              <td className="text-muted">{r.at}</td>
                              <td className="text-right tabular-nums text-strong whitespace-nowrap">{r.v}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : null}

                {s.tab === "run" ? (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-fg whitespace-nowrap" id="role-label">Xem với vai trò</span>
                      <div className="segmented flex-1 min-w-0 max-w-[460px]" role="radiogroup" aria-labelledby="role-label">
                        {ROLES.map(([k, label]) => (
                          <button key={k} className={s.role === k ? "on" : ""} type="button" role="radio" aria-checked={s.role === k} onClick={() => set({ role: k })}>{label}</button>
                        ))}
                      </div>
                    </div>

                    {/* Khung xem trước trang của gói */}
                    <div className="border border-line rounded-md overflow-hidden" aria-label="Xem trước trang Suất ăn hôm nay">
                      <div className="flex items-center gap-2.5 px-3 py-2 bg-subtle-bg">
                        <b className="text-sm font-semibold text-strong whitespace-nowrap">Suất ăn hôm nay</b>
                        <span className="text-xs text-muted truncate">Thứ Năm, 03/12/2026 · chốt lúc 09:30</span>
                        <span className="grow" />
                        <span className="chip chip-plain">Dữ liệu mẫu</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1.5 border-y border-line text-xs text-muted">
                        <Ic d={D.user} s={12} w={2} />
                        <span className="truncate">Đang xem như: <b className="font-medium text-fg">{roleName}</b></span>
                      </div>
                      {s.role === "nv" ? (
                        <div className="flex flex-col">
                          <div className="flex items-center gap-3 px-3 py-2.5 border-b border-line">
                            <Ic d={D.check} s={16} w={2.2} className="text-success flex-none" />
                            <span className="flex-1 min-w-0">
                              <b className="block text-sm font-semibold text-strong">Cơm gà xối mỡ</b>
                              <small className="block text-xs text-muted">Suất hôm nay · Ít cơm</small>
                            </span>
                            <button className="btn sm" type="button">Đổi món</button>
                            <Tip content="Đã qua giờ chốt 09:30"><button className="btn sm" type="button" disabled>Hủy suất</button></Tip>
                          </div>
                          <table className="table">
                            <thead><tr><th>Ngày</th><th>Món</th><th>Ghi chú</th><th>Trạng thái</th></tr></thead>
                            <tbody>
                              {MY_ROWS.map((r) => (
                                <tr key={r[0]}><td className="tabular-nums">{r[0]}</td><td>{r[1]}</td><td className="text-muted">{r[2] || "–"}</td><td><span className={STATUS[r[3]]}>{r[3]}</span></td></tr>
                              ))}
                            </tbody>
                          </table>
                          <small className="text-xs text-muted px-3 py-2 border-t border-line">3 dòng của bạn</small>
                        </div>
                      ) : null}
                      {s.role === "tp" ? (
                        <div className="flex flex-col">
                          <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
                            {[["9", "Suất hôm nay"], ["2", "Chưa đăng ký"], ["315.000 đ", "Thành tiền"]].map(([n, t]) => (
                              <div key={t} className="px-3 py-2"><small className="block text-xs text-muted">{t}</small><b className="block text-lg font-semibold text-strong tabular-nums">{n}</b></div>
                            ))}
                          </div>
                          <table className="table">
                            <thead><tr><th>Người đăng ký</th><th>Món</th><th>Ghi chú</th><th>Trạng thái</th></tr></thead>
                            <tbody>
                              {DEPT_ROWS.map((r) => (
                                <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td className="text-muted">{r[2] || "–"}</td><td><span className={STATUS[r[3]]}>{r[3]}</span></td></tr>
                              ))}
                            </tbody>
                          </table>
                          <small className="text-xs text-muted px-3 py-2 border-t border-line">5 / 9 dòng của Phòng Tổng hợp · <a className="no-underline hover:underline" href="#">Xem tất cả</a></small>
                        </div>
                      ) : null}
                      {s.role === "nn" ? (
                        <div className="flex flex-col">
                          <table className="table">
                            <thead><tr><th>Đơn vị</th><th className="text-right">Suất</th><th className="text-right">Thành tiền</th></tr></thead>
                            <tbody>
                              {SUMMARY.map((r) => (
                                <tr key={r[0]}><td>{r[0]}</td><td className="text-right tabular-nums">{r[1]}</td><td className="text-right tabular-nums">{r[2]}</td></tr>
                              ))}
                              <tr className="bg-subtle-bg"><td className="font-semibold text-strong">Cộng</td><td className="text-right font-semibold text-strong tabular-nums">26</td><td className="text-right font-semibold text-strong tabular-nums">910.000 đ</td></tr>
                            </tbody>
                          </table>
                          <div className="grid grid-cols-3 gap-4 px-3 py-3 border-t border-line">
                            {DISHES.map(([t, n]) => (
                              <div key={t} className="flex flex-col gap-1">
                                <div className="flex text-xs"><span className="flex-1 text-muted">{t}</span><b className="font-semibold tabular-nums text-strong">{n}</b></div>
                                <span className="h-1.5 rounded-full bg-sunken overflow-hidden"><span className="block h-full bg-primary rounded-full" style={{ width: `${(n / 26) * 100}%` }} /></span>
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 px-3 py-2 border-t border-line">
                            <span className="chip chip-ok"><Ic d={D.send} s={12} w={2} />Đã gửi bếp qua Zalo lúc 09:30</span>
                            <span className="grow" />
                            <small className="text-xs text-muted">26 dòng hôm nay</small>
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-2">
                      <SecHead title="Kịch bản thử" n={SCENARIOS.length} help="Kiểm tự động chạy lại các kịch bản mỗi lần gửi."><button className="btn sm" type="button"><Ic d={D.plus} s={14} />Ghi kịch bản</button></SecHead>
                      <table className="table">
                        <thead><tr><th>Kịch bản</th><th className="text-right">Bước</th><th>Kết quả</th><th>Lần chạy gần nhất</th><th><span className="sr-only">Thao tác</span></th></tr></thead>
                        <tbody>
                          {SCENARIOS.map((sc) => {
                            const st = s.run[sc.id];
                            return (
                              <tr key={sc.id}>
                                <td className="text-strong">{sc.t}</td>
                                <td className="text-right tabular-nums">{sc.steps}</td>
                                <td>{st === "running" ? <span className="chip chip-info"><span className="spinner w-3 h-3 border-[1.5px]" />Đang chạy</span> : <span className="chip chip-ok">Đạt</span>}</td>
                                <td className="text-muted tabular-nums whitespace-nowrap">{st === "running" ? "Đang chạy trên dữ liệu mẫu" : st === "done" ? `Vừa chạy · ${sc.id === "s1" ? "3,2 s" : "1,0 s"}` : sc.last}</td>
                                <td className="text-right"><button className="btn sm" type="button" disabled={st === "running"} onClick={() => runScenario(sc.id)}><Ic d={D.play} s={12} />Chạy</button></td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : null}

                {s.tab === "ver" ? (
                  <>
                    <div className="flex flex-col gap-2">
                      <SecHead title="Máy đề nghị" help="Thêm trường, trang, bước là bản nhỏ. Xóa trường hay đổi kiểu là bản lớn, phải có bước chuyển dữ liệu." />
                      <div className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-subtle-bg">
                        <b className="text-xl font-semibold text-strong tabular-nums">1.0.0</b>
                        <span className="chip chip-warn">Bản lớn</span>
                        <span className="text-sm text-fg min-w-0">Trường Món đổi kiểu từ Văn bản sang Liên kết tới Thực đơn</span>
                      </div>
                      <table className="table">
                        <thead><tr><th>Thay đổi so với 0.9.2</th><th className="text-right">Mức</th></tr></thead>
                        <tbody>
                          {CHANGES.map((c) => (
                            <tr key={c.t}><td>{c.t}</td><td className="text-right whitespace-nowrap"><span className={c.cls}>{c.lv}</span></td></tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-col gap-2">
                      <SecHead title="Bước chuyển dữ liệu"><button className="btn sm" type="button">Sửa bước chuyển</button></SecHead>
                      <div className="banner warn">
                        <Ic d={D.shuffle} s={16} />
                        <span className="flex-1 min-w-0 text-fg">
                          Ghép Món theo tên vào Thực đơn. 3 dòng không khớp để trống và báo người bảo trì.
                          <a className="ml-1 font-medium no-underline hover:underline whitespace-nowrap" href="#">Xem 3 dòng không khớp</a>
                        </span>
                      </div>
                    </div>

                    <label className="af">
                      <span className="af-label-row"><span className="af-label font-semibold text-strong">Nhật ký thay đổi</span><span className="req-star">*</span></span>
                      <textarea className="input h-20" rows={3} value={s.log} aria-invalid={logErr} onChange={(e) => set({ log: e.target.value })} />
                      {logErr ? <span className="af-err">Nhập nhật ký thay đổi trước khi gửi.</span> : <span className="af-hint">Người cài thấy khi cập nhật.</span>}
                    </label>

                    <div className="flex flex-col gap-2">
                      <SecHead title="Bản trước" n={OLD_VERS.length} />
                      <table className="table">
                        <thead><tr><th>Phiên bản</th><th>Thay đổi</th><th>Ngày</th><th>Tầng</th></tr></thead>
                        <tbody>
                          {OLD_VERS.map((v) => (
                            <tr key={v.v}>
                              <td className="font-semibold text-strong tabular-nums">{v.v}</td>
                              <td>{v.note}</td>
                              <td className="text-muted tabular-nums whitespace-nowrap">{v.at}</td>
                              <td className="whitespace-nowrap"><span className={v.chip}>{v.tag}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : null}

                {s.tab === "man" ? (
                  <>
                    <div className="flex items-center gap-2">
                      <div className="segmented w-40" role="radiogroup" aria-label="Cách xem manifest">
                        {[["tree", "Cây"], ["text", "Văn bản"]].map(([k, label]) => (
                          <button key={k} className={s.man === k ? "on" : ""} type="button" role="radio" aria-checked={s.man === k} onClick={() => set({ man: k })}>{label}</button>
                        ))}
                      </div>
                      <Tip content="Manifest tự sinh từ các đối tượng của gói. Không sửa tay.">
                        <span className="chip chip-plain cursor-help" tabIndex={0}><Ic d={D.lock} s={12} w={2} />Chỉ đọc</span>
                      </Tip>
                      <span className="grow" />
                      <button className="btn sm" type="button"><Ic d={D.copy} s={14} />Sao chép</button>
                      <button className="btn sm" type="button"><Ic d={D.dl} s={14} />Tải tệp</button>
                    </div>
                    {s.man === "tree" ? (
                      <ul className="list-none m-0 p-2 rounded-md bg-subtle-bg font-mono text-xs">
                        {MAN_TREE.map((n, i) => {
                          const open = !!s.manOpen[n.k];
                          return (
                            <li key={i}>
                              {n.kids ? (
                                <button type="button" aria-expanded={open} onClick={() => set({ manOpen: { ...s.manOpen, [n.k]: !open } })}
                                  className="w-full flex gap-1.5 items-center px-1.5 py-1 rounded-sm border-0 bg-transparent hover:bg-sunken text-left cursor-pointer font-mono text-xs">
                                  <Ic d={open ? D.down : D.right} s={12} w={2} className="text-muted flex-none" />
                                  <span className="text-primary font-semibold">{n.k}</span>
                                  <span className="text-muted">({n.n})</span>
                                </button>
                              ) : (
                                <div className="flex gap-1.5 items-baseline px-1.5 py-1 pl-6">
                                  <span className="text-primary font-semibold">{n.k}</span>
                                  <span className="text-muted">:</span>
                                  <span className="text-strong">{n.v}</span>
                                </div>
                              )}
                              {n.kids && open ? (
                                <ul className="list-none m-0 ml-3.5 pl-3 p-0 border-l border-line-strong">
                                  {n.kids.map((c, j) => (
                                    <li key={j} className="flex gap-1.5 items-baseline px-1.5 py-0.5">
                                      <span className="text-subtle font-medium">{c.k}</span>
                                      <span className="text-muted">:</span>
                                      <span className="text-strong">{c.v}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <pre className="m-0 px-3 py-3 rounded-md bg-subtle-bg font-mono text-xs leading-[1.6] text-strong overflow-auto max-h-[520px]">
                        {MAN_TEXT.split("\n").map((ln, i) => {
                          const m = ln.match(/^(\s*-?\s*)([a-z_]+)(:)(.*)$/);
                          return (
                            <div key={i} className="flex">
                              <span className="w-7 flex-none text-right pr-3 text-faint select-none">{i + 1}</span>
                              {m ? <span className="whitespace-pre"><span>{m[1]}</span><span className="text-primary">{m[2]}</span><span className="text-muted">{m[3]}</span><span>{m[4]}</span></span> : <span className="whitespace-pre">{ln}</span>}
                            </div>
                          );
                        })}
                      </pre>
                    )}
                  </>
                ) : null}
              </div>
            </section>

            {/* Cột phải: kiểm tự động, người bảo trì, mời thử, trợ lý */}
            <aside className="flex flex-col border-l border-line min-w-0" aria-label="Thông tin gói">
              <section className={INSP} aria-label="Kiểm tự động khi lưu">
                <div className="flex items-center gap-2">
                  <h2 className={H3 + " flex-1"}>Kiểm tự động khi lưu</h2>
                  <small className="text-xs text-muted tabular-nums">10:14</small>
                </div>
                <div className="flex gap-0.5 h-1.5 rounded-full overflow-hidden" role="img" aria-label="11 đạt, 1 cảnh báo, 0 lỗi">
                  <span className="block h-full bg-success" style={{ width: `${(11 / 12) * 100}%` }} />
                  <span className="block h-full bg-warning-solid" style={{ width: `${(1 / 12) * 100}%` }} />
                </div>
                <div className="flex gap-4 text-sm">
                  <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-success" /><b className="font-semibold text-strong tabular-nums">11</b> đạt</span>
                  <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-warning-solid" /><b className="font-semibold text-strong tabular-nums">1</b> cảnh báo</span>
                  <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-line-strong" /><b className="font-semibold text-strong tabular-nums">0</b> lỗi</span>
                </div>
                <div className="flex gap-2 items-start text-sm">
                  <Ic d={D.alert} s={14} className="text-warning flex-none mt-0.5" />
                  <span><b className="block font-medium text-strong">Truy vấn có chỉ mục</b><span className="text-xs text-muted">Bộ lọc theo Ngày ở trang Suất ăn hôm nay chưa có chỉ mục.</span></span>
                </div>
                <a className="btn sm no-underline text-fg hover:text-fg self-start" href="#/MakerSubmit">Xem phiếu kiểm<Ic d={D.right} s={14} w={2} /></a>
              </section>

              <section className={INSP} aria-label="Người bảo trì">
                <div className="flex items-center gap-2">
                  <h2 className={H3 + " flex-1"}>Người bảo trì</h2>
                  <button className="btn ghost sm" type="button" onClick={() => set({ dlg: "maint", pick: [] })}><Ic d={D.plus} s={14} />Thêm</button>
                </div>
                <ul className="list-none m-0 p-0 flex flex-col gap-2">
                  {s.maint.map((m) => (
                    <li key={m.name} className="flex gap-2.5 items-center">
                      <span className={AV}>{m.av}</span>
                      <span className="min-w-0"><b className="block text-sm font-medium text-strong">{m.name}</b><small className="block text-xs text-muted">{m.sub}</small></span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={INSP} aria-label="Mời dùng thử">
                <div className="flex items-center gap-2">
                  <h2 className={H3 + " flex-1"}>Mời dùng thử</h2>
                  <button className="btn ghost sm" type="button" onClick={() => set({ dlg: "unit", pick: [] })}><Ic d={D.plus} s={14} />Mời đơn vị</button>
                </div>
                <ul className="list-none m-0 p-0 flex flex-col gap-2">
                  {s.inv.map((u) => (
                    <li key={u.name} className="flex gap-2.5 items-center">
                      <span className={AV_UNIT}>{u.av}</span>
                      <span className="min-w-0 flex-1"><b className="block text-sm font-medium text-strong">{u.name}</b><small className={`block text-xs ${u.wait ? "text-warning" : "text-muted"}`}>{u.sub}</small></span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={INSP} aria-label="Trợ lý dựng gói">
                <div className="flex items-center gap-2">
                  <Ic d={D.spark} s={14} className="text-primary flex-none" />
                  <h2 className={H3 + " flex-1"}>Trợ lý dựng gói</h2>
                  <span className="chip chip-plain">Chỉ dựng nháp</span>
                </div>
                {s.aiDraft && !s.aiKept ? (
                  <div className="flex flex-col gap-2 p-3 rounded-md bg-primary-50">
                    <small className="text-xs text-primary font-medium">Nháp từ trợ lý</small>
                    <ul className="list-none m-0 p-0 flex flex-col gap-1.5 text-sm">
                      <li className="flex gap-2 items-center"><Ic d={D.grid} s={14} className="text-muted" />Trang Báo cáo suất ăn tháng</li>
                      <li className="flex gap-2 items-center"><Ic d={D.table} s={14} className="text-muted" />Kiểu xem Suất ăn theo phòng và tháng</li>
                    </ul>
                    <div className="flex gap-2 mt-1">
                      <button className="btn sm primary" type="button" onClick={() => set({ aiKept: true, ai: "", toast: "Đã thêm trang Báo cáo suất ăn tháng vào gói" })}>Giữ</button>
                      <button className="btn sm" type="button" onClick={() => set({ aiDraft: false })}>Bỏ</button>
                    </div>
                  </div>
                ) : null}
                <div className="relative">
                  <textarea className="input pr-10 block w-full h-16 resize-none" rows={2} placeholder="Mô tả việc bạn muốn thêm…" aria-label="Mô tả việc muốn thêm" value={s.ai} onChange={(e) => set({ ai: e.target.value })} />
                  <button className="absolute right-1.5 bottom-1.5 w-7 h-7 rounded-md border-0 bg-primary text-white inline-flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" type="button" aria-label="Gửi cho trợ lý" disabled={!s.ai.trim()} onClick={askAi}><Ic d={D.arrowR} s={14} w={2} /></button>
                </div>
                {s.aiDraft && !s.aiKept ? null : (
                  <button className="self-start flex gap-1.5 items-start text-left text-xs px-2 py-1.5 rounded-md border border-line bg-white text-fg hover:bg-subtle-bg hover:border-line-strong cursor-pointer" type="button" onClick={() => set({ ai: AI_HINT })}>
                    <Ic d={D.spark} s={12} className="text-primary flex-none mt-0.5" />{AI_HINT}
                  </button>
                )}
              </section>
            </aside>
          </div>
        </div>
      </main>

      <Modal open={s.dlg === "maint"} title="Thêm người bảo trì" onClose={close}
        footer={<><button className="btn" type="button" onClick={close}>Hủy</button><button className="btn primary" type="button" disabled={!s.pick.length} onClick={addMaint}>Thêm</button></>}>
        <p className="m-0 text-muted">Người bảo trì nhận lỗi và phản hồi của gói, sửa và gửi được bản mới.</p>
        <PickList items={PEOPLE.filter((x) => !s.maint.some((m) => m.name === x.name)).map((x) => ({ av: x.av, name: x.name, sub: x.sub }))} picked={s.pick} toggle={togglePick} />
      </Modal>

      <Modal open={s.dlg === "unit"} title="Mời đơn vị dùng thử" onClose={close}
        footer={<><button className="btn" type="button" onClick={close}>Hủy</button><button className="btn primary" type="button" disabled={!s.pick.length} onClick={addUnits}>Gửi lời mời</button></>}>
        <p className="m-0 text-muted">Đơn vị được mời chạy thử bản nháp trên dữ liệu mẫu, không sửa được gói.</p>
        <PickList unit items={UNITS.filter((x) => !s.inv.some((u) => u.name === x.name))} picked={s.pick} toggle={togglePick} />
      </Modal>

      {s.toast ? <Toast onDone={() => set({ toast: "" })}>{s.toast}</Toast> : null}

      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <Ic d={D.chat} />
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
