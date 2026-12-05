import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { gvNav, WHO } from "../shared/nav.js";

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
const SEC = "border border-line rounded-2xl bg-white [box-shadow:var(--shadow-card)]";
const CARD = SEC + " p-4 flex flex-col gap-3";
const H3 = "m-0 text-[14.5px] font-semibold text-strong";
const H4 = "m-0 text-[13.5px] font-semibold text-strong";
const BOXL = "border border-line rounded-xl overflow-hidden";
const ROWL = "flex gap-3 items-start px-3.5 py-2.5 border-t border-t-line first:border-t-0";
const ICB = "w-7.5 h-7.5 rounded-lg inline-flex items-center justify-center flex-none";
const AV = "avatar w-8 h-8 text-[11.5px]";
const AV_UNIT = "w-8 h-8 rounded-lg bg-[#e8edf8] text-primary inline-flex items-center justify-center text-[11px] font-bold flex-none";
const TH = "text-left font-medium text-[12px] text-muted bg-[#fbfbfc] px-3.5 py-2";
const TD = "px-3.5 py-2.5 border-t border-t-line align-middle";
const STATUS = { "Đã chốt": "chip chip-info", "Đã nhận": "chip chip-ok", "Đã đăng ký": "chip chip-plain" };

function Code({ children }) {
  return <code className="font-mono text-[12px] bg-bg border border-line rounded-[5px] px-1 py-px text-strong">{children}</code>;
}

function SecHead({ title, n, children }) {
  return (
    <div className="flex items-center gap-2 min-h-8">
      <h4 className={H4}>{title}</h4>
      {n !== undefined ? <span className="text-[12px] text-muted tabular-nums">{n}</span> : null}
      <span className="grow" />
      {children}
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

function PickList({ items, picked, toggle, unit }) {
  return (
    <ul className="list-none m-0 p-0 border border-line rounded-xl overflow-hidden">
      {items.map((x) => {
        const on = picked.includes(x.name);
        return (
          <li key={x.name} className="border-t border-t-line first:border-t-0">
            <button type="button" onClick={() => toggle(x.name)} aria-pressed={on}
              className={`w-full flex gap-3 items-center px-3 py-2.5 border-0 text-left cursor-pointer [font:inherit] ${on ? "bg-[#f2f5fc]" : "bg-white hover:bg-[#fbfbfc]"}`}>
              <span className={`w-4.5 h-4.5 rounded-[5px] border-[1.5px] inline-flex items-center justify-center flex-none ${on ? "bg-primary border-primary text-white" : "bg-white border-[#c3c8d1] text-transparent"}`}><Ic d={D.check} s={12} w={2.6} /></span>
              <span className={unit ? AV_UNIT : AV}>{x.av}</span>
              <span className="min-w-0"><b className="block text-[13.5px] font-medium text-strong">{x.name}</b><small className="text-[12px]">{x.sub}</small></span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function MakerStudio() {
  const [s, set] = useMergeState({
    tab: "deps", role: "nv", run: {}, man: "tree", manOpen: { objects: true, permissions: true }, log: LOG0,
    maint: MAINT0, inv: INV0, dlg: null, pick: [], ai: "", aiDraft: false, aiKept: false,
  });

  const runScenario = (id) => {
    set((p) => ({ run: { ...p.run, [id]: "running" } }));
    setTimeout(() => set((p) => ({ run: { ...p.run, [id]: "done" } })), 1400);
  };
  const togglePick = (name) => set((p) => ({ pick: p.pick.includes(name) ? p.pick.filter((x) => x !== name) : [...p.pick, name] }));
  const addMaint = () => set((p) => ({ maint: [...p.maint, ...PEOPLE.filter((x) => p.pick.includes(x.name)).map((x) => ({ av: x.av, name: x.name, sub: "Người bảo trì" }))], dlg: null, pick: [] }));
  const addUnits = () => set((p) => ({ inv: [...p.inv, ...UNITS.filter((x) => p.pick.includes(x.name)).map((x) => ({ ...x, sub: "Đã mời 05/12 · chờ đồng ý", wait: true }))], dlg: null, pick: [] }));
  const askAi = () => { if (s.ai.trim()) set({ aiDraft: true, aiKept: false, ai: "" }); };

  const tree = TREE.map((g) => (g.t === "Trang" && s.aiKept ? { ...g, items: [...g.items, { t: "Báo cáo suất ăn tháng", href: "#/PageBuilder", mark: "new" }] } : g));
  const tabs = [["deps", "Phụ thuộc và quyền"], ["run", "Chạy thử"], ["ver", "Phiên bản"], ["man", "Manifest"]];
  const roleName = { nv: "Người dùng mẫu 07 · Phòng Tổng hợp", tp: "Trưởng phòng mẫu · Phòng Tổng hợp", nn: "Người nhận bản tổng hợp (tham số khi cài)" }[s.role];

  return (
    <Shell nav={gvNav("mine", "cv", { maker: true })} who={WHO.ha} badge="chip">
      <main className="content">
        <div className="page gap-4.5 pb-20">
          <header className="page-head items-start">
            <div className="min-w-0">
              <p className="eyebrow">Dựng gói › <a className="text-muted no-underline hover:underline" href="#/MakerPacks">Gói của tôi</a> › Đăng ký suất ăn</p>
              <h1 className="flex gap-2.5 items-center flex-wrap">
                Đăng ký suất ăn
                <span className="chip chip-info text-[12px]">Nháp 1.0.0</span>
                <span className="chip chip-ok text-[12px]">Đang chạy 0.9.2 · Chia sẻ có mời</span>
              </h1>
              <p className="sub mt-0.5">Bảng thử trong kobo_dev, 40 dòng dữ liệu mẫu. Không đụng dữ liệu thật.</p>
            </div>
            <span className="grow" />
            <div className="flex gap-2.5 items-center mt-4">
              <span className="text-[12.5px] text-muted inline-flex gap-1 items-center mr-1"><Ic d={D.saved} s={14} w={2.2} className="text-success" />Đã lưu nháp 10:14</span>
              <button className="btn" type="button" onClick={() => set({ tab: "run" })}><Ic d={D.play} s={16} />Chạy thử</button>
              <a className="btn primary no-underline text-white hover:text-white" href="#/MakerSubmit">Kiểm tra và gửi</a>
            </div>
          </header>

          <div className="grid grid-cols-[228px_minmax(0,1fr)_296px] gap-4 items-start">
            {/* Cột trái: cây đối tượng */}
            <aside className={SEC + " py-3.5 px-2.5 flex flex-col gap-1"} aria-label="Bên trong gói">
              <div className="flex items-center gap-2 px-1.5 pb-1.5">
                <h3 className={H3 + " flex-1"}>Bên trong gói</h3>
                <button className="btn ghost sm min-h-7 px-1.5" type="button" aria-label="Thêm đối tượng"><Ic d={D.plus} s={16} /></button>
              </div>
              {tree.map((g) => (
                <div key={g.t} className="flex flex-col">
                  <div className="flex items-center gap-2 px-1.5 pt-2 pb-1 text-[11.5px] font-semibold text-[#8a909b]">
                    <Ic d={g.ic} s={13} w={2} />
                    <span className="flex-1">{g.t}</span>
                    <span className="tabular-nums font-medium">{g.t === "Dữ liệu mẫu" ? "" : g.items.length}</span>
                  </div>
                  {g.items.map((it) => {
                    const cls = "flex items-center gap-2 pl-7 pr-2 py-1.25 rounded-lg text-[13px] no-underline text-fg";
                    const body = (
                      <>
                        <span className="flex-1 min-w-0 leading-[1.4]">{it.t}{it.note ? <small className="text-[11.5px]">{it.note}</small> : null}</span>
                        {it.mark ? <i className={`inline-block w-1.5 h-1.5 rounded-full flex-none ${MARK[it.mark].cls}`} title={MARK[it.mark].tip} /> : null}
                      </>
                    );
                    return it.href
                      ? <a key={it.t} className={cls + " hover:bg-hover hover:text-strong"} href={it.href}>{body}</a>
                      : <span key={it.t} className={cls + " hover:bg-hover cursor-pointer"}>{body}</span>;
                  })}
                </div>
              ))}
              <div className="flex gap-3.5 px-1.5 pt-2.5 mt-1.5 border-t border-t-line text-[11.5px] text-muted">
                <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-1.5 h-1.5 rounded-full bg-success" />Mới ở 1.0.0</span>
                <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-1.5 h-1.5 rounded-full bg-primary" />Đã sửa</span>
              </div>
            </aside>

            {/* Giữa: các thẻ */}
            <section className={SEC + " px-5 pt-2 pb-5 flex flex-col gap-4 min-w-0"} aria-label="Chi tiết gói">
              <div className="tabs -mx-2" role="tablist" aria-label="Phần của gói">
                {tabs.map(([k, label]) => (
                  <button key={k} className={s.tab === k ? "on" : ""} type="button" role="tab" aria-selected={s.tab === k} onClick={() => set({ tab: k })}>{label}</button>
                ))}
              </div>

              {s.tab === "deps" ? (
                <>
                  <div className="flex flex-col gap-2">
                    <SecHead title="Gói cần"><button className="btn sm" type="button"><Ic d={D.plus} s={14} />Thêm gói cần</button></SecHead>
                    <div className="flex gap-3 items-center px-3.5 py-3 rounded-xl bg-[#fbfbfc] border border-line">
                      <span className={ICB + " bg-white border border-line text-muted"}><Ic d={D.box} s={16} /></span>
                      <span className="text-[13.5px]">Không cần gói nào. Chỉ dùng phần lõi: Tài khoản, Cây đơn vị.</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <SecHead title="Quyền gói xin" n={PERMS.length}><button className="btn sm" type="button"><Ic d={D.plus} s={14} />Thêm quyền</button></SecHead>
                    <ul className={"list-none m-0 p-0 " + BOXL}>
                      {PERMS.map((p, i) => (
                        <li key={i} className={ROWL + " items-center"}>
                          <span className={ICB + " bg-[#e8edf8] text-primary"}><Ic d={p.ic} s={15} /></span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-[13.5px] font-medium text-strong leading-[1.45]">{p.t}</span>
                            <small className="text-[12.5px]">{p.why}</small>
                          </span>
                          {p.isNew ? <span className="chip chip-warn flex-none">Mới ở 1.0.0</span> : null}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {[["Tham số khi cài", PARAMS], ["Cài đặt theo đơn vị", SETTINGS]].map(([title, rows]) => (
                      <div key={title} className="flex flex-col gap-2 min-w-0">
                        <SecHead title={title} n={rows.length}><button className="btn ghost sm min-h-7 px-1.5" type="button" aria-label={`Thêm vào ${title.toLowerCase()}`}><Ic d={D.plus} s={15} /></button></SecHead>
                        <ul className={"list-none m-0 p-0 " + BOXL}>
                          {rows.map((r) => (
                            <li key={r.t} className={ROWL + " items-center gap-2.5"} title={`Dùng ở: ${r.at}`}>
                              <span className="flex-1 min-w-0">
                                <b className="block text-[13.5px] font-medium text-strong leading-[1.4]">{r.t}</b>
                                <small className="text-[12px] leading-[1.4]">{title === "Tham số khi cài" ? `${r.kind} · ${r.v.toLowerCase()}` : r.kind}</small>
                              </span>
                              {title === "Tham số khi cài" ? null : <span className="flex-none text-right leading-[1.3]"><small className="text-[11px]">Mặc định</small><b className="font-semibold text-strong tabular-nums text-[13.5px]">{r.v}</b></span>}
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
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="af-label text-[13.5px]">Xem với vai trò</span>
                    <div className="segmented flex-1 min-w-0" role="radiogroup" aria-label="Vai trò chạy thử">
                      {ROLES.map(([k, label]) => (
                        <button key={k} className={s.role === k ? "on" : ""} type="button" role="radio" aria-checked={s.role === k} onClick={() => set({ role: k })}>{label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="border border-line-strong rounded-[14px] bg-bg p-3 flex flex-col gap-2.5">
                    <div className="flex items-center gap-2.5 px-1">
                      <b className="text-[14px] text-strong">Suất ăn hôm nay</b>
                      <span className="text-[12.5px] text-muted">Thứ Năm, 03/12/2026 · chốt lúc 09:30</span>
                      <span className="grow" />
                      <span className="chip chip-plain">Dữ liệu mẫu</span>
                    </div>
                    <div className="bg-white border border-line rounded-[10px] overflow-hidden">
                      <div className="flex items-center gap-2 px-3 py-2 border-b border-b-line bg-[#fbfbfc] text-[12px] text-muted">
                        <Ic d={D.user} s={13} w={2} />
                        <span>Đang xem như: <b className="font-medium text-fg">{roleName}</b></span>
                      </div>
                      {s.role === "nv" ? (
                        <div className="p-3 flex flex-col gap-3">
                          <div className="flex items-center gap-3 p-3 rounded-[10px] border border-line">
                            <span className="w-10 h-10 rounded-[10px] bg-success-bg text-success inline-flex items-center justify-center flex-none"><Ic d={D.check} s={18} w={2.2} /></span>
                            <span className="flex-1 min-w-0">
                              <b className="block text-[14px] text-strong">Cơm gà xối mỡ</b>
                              <small className="text-[12px]">Suất hôm nay · Ít cơm</small>
                            </span>
                            <button className="btn sm" type="button">Đổi món</button>
                            <button className="btn sm" type="button" disabled title="Đã qua giờ chốt 09:30">Hủy suất</button>
                          </div>
                          <table className="w-full border-collapse text-[12.5px]">
                            <thead><tr><th className={TH + " rounded-tl-lg"}>Ngày</th><th className={TH}>Món</th><th className={TH}>Ghi chú</th><th className={TH + " rounded-tr-lg"}>Trạng thái</th></tr></thead>
                            <tbody>
                              {MY_ROWS.map((r) => (
                                <tr key={r[0]}><td className={TD + " tabular-nums"}>{r[0]}</td><td className={TD}>{r[1]}</td><td className={TD + " text-muted"}>{r[2] || "–"}</td><td className={TD}><span className={STATUS[r[3]]}>{r[3]}</span></td></tr>
                              ))}
                            </tbody>
                          </table>
                          <small className="text-[12px] px-1">3 dòng của bạn</small>
                        </div>
                      ) : null}
                      {s.role === "tp" ? (
                        <div className="p-3 flex flex-col gap-2.5">
                          <div className="grid grid-cols-3 gap-2">
                            {[["9", "suất hôm nay"], ["2", "chưa đăng ký"], ["315.000 đ", "thành tiền"]].map(([n, t]) => (
                              <div key={t} className="border border-line rounded-[10px] px-3 py-2"><b className="block text-[16px] text-strong tabular-nums">{n}</b><small className="text-[11.5px]">{t}</small></div>
                            ))}
                          </div>
                          <table className="w-full border-collapse text-[12.5px]">
                            <thead><tr><th className={TH + " rounded-tl-lg"}>Người đăng ký</th><th className={TH}>Món</th><th className={TH}>Ghi chú</th><th className={TH + " rounded-tr-lg"}>Trạng thái</th></tr></thead>
                            <tbody>
                              {DEPT_ROWS.map((r) => (
                                <tr key={r[0]}><td className={TD}>{r[0]}</td><td className={TD}>{r[1]}</td><td className={TD + " text-muted"}>{r[2] || "–"}</td><td className={TD}><span className={STATUS[r[3]]}>{r[3]}</span></td></tr>
                              ))}
                            </tbody>
                          </table>
                          <small className="text-[12px] px-1">5 / 9 dòng của Phòng Tổng hợp · <a className="no-underline hover:underline" href="#">Xem tất cả</a></small>
                        </div>
                      ) : null}
                      {s.role === "nn" ? (
                        <div className="p-3 flex flex-col gap-3">
                          <table className="w-full border-collapse text-[12.5px]">
                            <thead><tr><th className={TH + " rounded-tl-lg"}>Đơn vị</th><th className={TH + " text-right"}>Suất</th><th className={TH + " text-right rounded-tr-lg"}>Thành tiền</th></tr></thead>
                            <tbody>
                              {SUMMARY.map((r) => (
                                <tr key={r[0]}><td className={TD}>{r[0]}</td><td className={TD + " text-right tabular-nums"}>{r[1]}</td><td className={TD + " text-right tabular-nums"}>{r[2]}</td></tr>
                              ))}
                              <tr><td className={TD + " font-semibold text-strong"}>Cộng</td><td className={TD + " text-right font-semibold text-strong tabular-nums"}>26</td><td className={TD + " text-right font-semibold text-strong tabular-nums"}>910.000 đ</td></tr>
                            </tbody>
                          </table>
                          <div className="grid grid-cols-3 gap-3 px-1">
                            {DISHES.map(([t, n]) => (
                              <div key={t} className="flex flex-col gap-1">
                                <div className="flex text-[12px]"><span className="flex-1">{t}</span><b className="font-semibold tabular-nums">{n}</b></div>
                                <span className="h-1.5 rounded-full bg-[#eef0f3] overflow-hidden"><span className="block h-full bg-primary rounded-full" style={{ width: `${(n / 26) * 100}%` }} /></span>
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 px-1">
                            <span className="chip chip-ok"><Ic d={D.send} s={12} w={2} />Đã gửi bếp qua Zalo lúc 09:30</span>
                            <span className="grow" />
                            <small className="text-[12px]">26 dòng hôm nay</small>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <SecHead title="Kịch bản thử" n={SCENARIOS.length}><button className="btn sm" type="button"><Ic d={D.plus} s={14} />Ghi kịch bản</button></SecHead>
                    <ul className={"list-none m-0 p-0 " + BOXL}>
                      {SCENARIOS.map((sc) => {
                        const st = s.run[sc.id];
                        return (
                          <li key={sc.id} className={ROWL + " items-center"}>
                            <span className={ICB + (st === "running" ? " bg-[#e8edf8] text-primary" : " bg-success-bg text-success")}>
                              {st === "running" ? <span className="spinner w-3.5 h-3.5" /> : <Ic d={D.check} s={15} w={2.2} />}
                            </span>
                            <span className="flex-1 min-w-0">
                              <span className="block text-[13.5px] font-medium text-strong">{sc.t}</span>
                              <small className="text-[12px]">
                                {sc.steps} bước · {st === "running" ? "đang chạy trên dữ liệu mẫu…" : st === "done" ? <><span className="text-success font-medium">Đạt</span> · vừa chạy · {sc.id === "s1" ? "3,2 s" : "1,0 s"}</> : <><span className="text-success font-medium">Đạt</span> · {sc.last}</>}
                              </small>
                            </span>
                            <button className="btn sm" type="button" disabled={st === "running"} onClick={() => runScenario(sc.id)}><Ic d={D.play} s={13} />Chạy</button>
                          </li>
                        );
                      })}
                    </ul>
                    <small className="text-[12px]">Kiểm tự động chạy lại các kịch bản mỗi lần gửi.</small>
                  </div>
                </>
              ) : null}

              {s.tab === "ver" ? (
                <>
                  <div className="flex flex-col gap-2">
                    <SecHead title="Máy đề nghị" />
                    <div className="border border-line rounded-xl overflow-hidden">
                      <div className="flex items-center gap-3.5 px-3.5 py-3 bg-[#fbfbfc] border-b border-b-line">
                        <b className="text-[22px] leading-none font-bold text-strong tabular-nums">1.0.0</b>
                        <span className="chip chip-warn">Bản lớn</span>
                        <span className="text-[13px] text-fg min-w-0">Trường Món đổi kiểu từ Văn bản sang Liên kết tới Thực đơn</span>
                      </div>
                      <ul className="list-none m-0 p-0">
                        {CHANGES.map((c) => (
                          <li key={c.t} className="flex gap-3 items-center px-3.5 py-2 border-t border-t-line first:border-t-0 text-[13px]">
                            <Ic d={D.right} s={14} className="text-muted flex-none" />
                            <span className="flex-1 min-w-0">{c.t}</span>
                            <span className={c.cls}>{c.lv}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <SecHead title="Bước chuyển dữ liệu"><button className="btn sm" type="button">Sửa bước chuyển</button></SecHead>
                    <div className="flex gap-3 items-start px-3.5 py-3 rounded-xl border border-warning-line bg-warning-bg">
                      <span className={ICB + " bg-white text-warning"}><Ic d={D.shuffle} s={15} /></span>
                      <span className="flex-1 min-w-0 text-[13.5px] text-fg leading-[1.5]">
                        Ghép Món theo tên vào Thực đơn. 3 dòng không khớp để trống và báo người bảo trì.
                        <a className="block text-[12.5px] font-medium no-underline hover:underline mt-1" href="#">Xem 3 dòng không khớp trong dữ liệu mẫu</a>
                      </span>
                    </div>
                  </div>

                  <label className="af">
                    <span className="af-label-row"><span className="af-label text-[13.5px] font-semibold text-strong">Nhật ký thay đổi</span><span className="req-star">*</span><span className="grow" /><span className="af-hint">Bắt buộc khi gửi · người cài thấy khi cập nhật</span></span>
                    <textarea className="input text-[13.5px]" rows={3} aria-label="Nhật ký thay đổi" value={s.log} onChange={(e) => set({ log: e.target.value })} />
                  </label>

                  <div className="flex flex-col gap-2">
                    <SecHead title="Bản trước" n={OLD_VERS.length} />
                    <ul className={"list-none m-0 p-0 " + BOXL}>
                      {OLD_VERS.map((v) => (
                        <li key={v.v} className={ROWL + " items-center"}>
                          <b className="w-12 text-[13.5px] font-semibold text-strong tabular-nums flex-none">{v.v}</b>
                          <span className="flex-1 min-w-0"><span className="block text-[13px]">{v.note}</span><small className="text-[12px]">{v.at}</small></span>
                          <span className={v.chip}>{v.tag}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : null}

              {s.tab === "man" ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="segmented two w-50" role="radiogroup" aria-label="Cách xem manifest">
                      {[["tree", "Cây"], ["text", "Văn bản"]].map(([k, label]) => (
                        <button key={k} className={s.man === k ? "on" : ""} type="button" role="radio" aria-checked={s.man === k} onClick={() => set({ man: k })}>{label}</button>
                      ))}
                    </div>
                    <span className="chip chip-plain"><Ic d={D.lock} s={12} w={2} />Chỉ đọc</span>
                    <span className="grow" />
                    <button className="btn sm" type="button"><Ic d={D.copy} s={14} />Sao chép</button>
                    <button className="btn sm" type="button"><Ic d={D.dl} s={14} />Tải tệp</button>
                  </div>
                  <p className="small muted m-0">Manifest tự sinh từ các đối tượng của gói. Không sửa tay.</p>
                  {s.man === "tree" ? (
                    <ul className="list-none m-0 p-2 border border-line rounded-xl bg-[#fbfbfc] font-mono text-[12.5px]">
                      {MAN_TREE.map((n, i) => {
                        const open = !!s.manOpen[n.k];
                        return (
                          <li key={i}>
                            {n.kids ? (
                              <button type="button" onClick={() => set({ manOpen: { ...s.manOpen, [n.k]: !open } })}
                                className="w-full flex gap-1.5 items-center px-1.5 py-1 rounded-md border-0 bg-transparent hover:bg-white text-left cursor-pointer [font:inherit]">
                                <Ic d={open ? D.down : D.right} s={13} w={2} className="text-muted flex-none" />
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
                              <ul className="list-none m-0 ml-3.5 pl-3 p-0 border-l border-l-line-strong">
                                {n.kids.map((c, j) => (
                                  <li key={j} className="flex gap-1.5 items-baseline px-1.5 py-0.75">
                                    <span className="text-[#7c3aed]">{c.k}</span>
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
                    <pre className="m-0 px-4 py-3 border border-line rounded-xl bg-[#fbfbfc] font-mono text-[12px] leading-[1.6] text-strong overflow-auto max-h-[520px]">
                      {MAN_TEXT.split("\n").map((ln, i) => {
                        const m = ln.match(/^(\s*-?\s*)([a-z_]+)(:)(.*)$/);
                        return (
                          <div key={i} className="flex">
                            <span className="w-7 flex-none text-right pr-3 text-[#b0b6c0] select-none">{i + 1}</span>
                            {m ? <span className="whitespace-pre"><span>{m[1]}</span><span className="text-primary">{m[2]}</span><span className="text-muted">{m[3]}</span><span>{m[4]}</span></span> : <span className="whitespace-pre">{ln}</span>}
                          </div>
                        );
                      })}
                    </pre>
                  )}
                </>
              ) : null}
            </section>

            {/* Cột phải */}
            <div className="flex flex-col gap-4 min-w-0">
              <section className={CARD} aria-label="Kiểm tự động khi lưu">
                <div className="flex items-center gap-2">
                  <h3 className={H3 + " flex-1"}>Kiểm tự động khi lưu</h3>
                  <small className="text-[12px] tabular-nums">10:14</small>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex gap-0.5 h-2 rounded-full overflow-hidden" role="img" aria-label="11 đạt, 1 cảnh báo, 0 lỗi">
                    <span className="block h-full bg-success" style={{ width: `${(11 / 12) * 100}%` }} />
                    <span className="block h-full bg-[#f2a600]" style={{ width: `${(1 / 12) * 100}%` }} />
                  </div>
                  <div className="flex gap-4 text-[13px]">
                    <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-success" /><b className="font-semibold text-strong tabular-nums">11</b> đạt</span>
                    <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-[#f2a600]" /><b className="font-semibold text-strong tabular-nums">1</b> cảnh báo</span>
                    <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-[#d4d8df]" /><b className="font-semibold text-strong tabular-nums">0</b> lỗi</span>
                  </div>
                </div>
                <div className="flex gap-2.5 items-start p-2.5 rounded-[10px] bg-warning-bg border border-warning-line">
                  <Ic d={D.alert} s={15} className="text-warning flex-none mt-0.5" />
                  <span className="text-[12.5px] leading-[1.45]"><b className="block font-semibold text-warning">Truy vấn có chỉ mục</b><span className="text-fg">Bộ lọc theo Ngày ở trang Suất ăn hôm nay chưa có chỉ mục.</span></span>
                </div>
                <a className="btn sm no-underline text-fg hover:text-fg self-start" href="#/MakerSubmit">Xem phiếu kiểm<Ic d={D.right} s={14} w={2} /></a>
              </section>

              <section className={CARD} aria-label="Người bảo trì">
                <div className="flex items-center gap-2">
                  <h3 className={H3 + " flex-1"}>Người bảo trì</h3>
                  <button className="btn sm" type="button" onClick={() => set({ dlg: "maint", pick: [] })}><Ic d={D.plus} s={14} />Thêm</button>
                </div>
                <ul className="list-none m-0 p-0 flex flex-col gap-2.5">
                  {s.maint.map((m) => (
                    <li key={m.name} className="flex gap-2.5 items-center">
                      <span className={AV}>{m.av}</span>
                      <span className="min-w-0"><b className="block text-[13.5px] font-medium text-strong">{m.name}</b><small className="text-[12px]">{m.sub}</small></span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={CARD} aria-label="Mời dùng thử">
                <div className="flex items-center gap-2">
                  <h3 className={H3 + " flex-1"}>Mời dùng thử</h3>
                  <button className="btn sm" type="button" onClick={() => set({ dlg: "unit", pick: [] })}><Ic d={D.plus} s={14} />Mời đơn vị</button>
                </div>
                <ul className="list-none m-0 p-0 flex flex-col gap-2.5">
                  {s.inv.map((u) => (
                    <li key={u.name} className="flex gap-2.5 items-center">
                      <span className={AV_UNIT}>{u.av}</span>
                      <span className="min-w-0 flex-1"><b className="block text-[13.5px] font-medium text-strong">{u.name}</b><small className={`text-[12px] ${u.wait ? "text-warning" : ""}`}>{u.sub}</small></span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={CARD} aria-label="Trợ lý dựng gói">
                <div className="flex items-center gap-2">
                  <span className="w-6.5 h-6.5 rounded-lg bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.spark} s={14} /></span>
                  <h3 className={H3 + " flex-1"}>Trợ lý dựng gói</h3>
                  <span className="chip chip-plain">Chỉ dựng nháp</span>
                </div>
                {s.aiDraft && !s.aiKept ? (
                  <div className="flex flex-col gap-2 p-3 rounded-xl border border-[#c9d5f0] bg-[#f5f8fe]">
                    <small className="text-[12px] text-primary font-medium">Nháp từ trợ lý</small>
                    <ul className="list-none m-0 p-0 flex flex-col gap-1.5 text-[13px]">
                      <li className="flex gap-2 items-center"><Ic d={D.grid} s={14} className="text-muted" />Trang Báo cáo suất ăn tháng</li>
                      <li className="flex gap-2 items-center"><Ic d={D.table} s={14} className="text-muted" />Kiểu xem Suất ăn theo phòng và tháng</li>
                    </ul>
                    <div className="flex gap-2 mt-1">
                      <button className="btn sm primary" type="button" onClick={() => set({ aiKept: true, ai: "" })}>Giữ</button>
                      <button className="btn sm" type="button" onClick={() => set({ aiDraft: false })}>Bỏ</button>
                    </div>
                  </div>
                ) : null}
                <div className="relative">
                  <textarea className="input text-[13px] pr-11" rows={2} placeholder="Mô tả việc bạn muốn thêm…" aria-label="Mô tả việc muốn thêm" value={s.ai} onChange={(e) => set({ ai: e.target.value })} />
                  <button className="absolute right-2 bottom-2.5 w-7.5 h-7.5 rounded-lg border-0 bg-primary text-white inline-flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed" type="button" aria-label="Gửi cho trợ lý" disabled={!s.ai.trim()} onClick={askAi}><Ic d={D.arrowR} s={15} w={2} /></button>
                </div>
                {s.aiDraft && !s.aiKept ? null : <button className="self-start flex gap-1.5 items-start text-left text-[12.5px] px-2.5 py-1.5 rounded-lg border border-line bg-[#fbfbfc] text-fg hover:border-[#c9d5f0] hover:bg-[#f5f8fe] cursor-pointer [font:inherit] leading-[1.4]" type="button" onClick={() => set({ ai: AI_HINT })}><Ic d={D.spark} s={13} className="text-primary flex-none mt-0.5" />{AI_HINT}</button>}
              </section>
            </div>
          </div>
        </div>
      </main>

      {s.dlg === "maint" ? (
        <Dialog title="Thêm người bảo trì" onClose={() => set({ dlg: null })}>
          <p>Người bảo trì nhận lỗi và phản hồi của gói, sửa và gửi được bản mới.</p>
          <PickList items={PEOPLE.filter((x) => !s.maint.some((m) => m.name === x.name)).map((x) => ({ av: x.av, name: x.name, sub: x.sub }))} picked={s.pick} toggle={togglePick} />
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" disabled={!s.pick.length} onClick={addMaint}>Thêm</button>
          </div>
        </Dialog>
      ) : null}

      {s.dlg === "unit" ? (
        <Dialog title="Mời đơn vị dùng thử" onClose={() => set({ dlg: null })}>
          <p>Đơn vị được mời chạy thử bản nháp trên dữ liệu mẫu, không sửa được gói.</p>
          <PickList unit items={UNITS.filter((x) => !s.inv.some((u) => u.name === x.name))} picked={s.pick} toggle={togglePick} />
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" disabled={!s.pick.length} onClick={addUnits}>Gửi lời mời</button>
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
