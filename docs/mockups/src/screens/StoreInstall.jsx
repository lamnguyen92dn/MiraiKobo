import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { adminNav, WHO } from "../shared/nav.js";

/* 7f · Trang gói trong kho và hộp cài có cấp quyền: Trần Minh Quân cài gói Đăng ký xe công tác 1.1.0 cho toàn hệ thống. */

const D = {
  car: "M5 16h14M6 16l1.5-6h9L18 16M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  table: "M4 5h16v14H4zM4 10h16M10 10v9",
  form: "M5 4h14v16H5zM8 9h8M8 13h8M8 17h4",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  user: "M18 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 6 18.5V20M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4z",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  bot: "M8 9h8v8H8zM12 5v4M6 13H4M20 13h-2M10 13h.01M14 13h.01",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  check: "M5 12.5 10 17l9-10",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  x: "M6 6l12 12M18 6 6 18",
  dl: "M12 4v11M7 10l5 5 5-5M5 20h14",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
  chat: "M4 5h16v11H8l-4 4z",
  bug: "M8 9h8v7a4 4 0 0 1-8 0zM9 9V7a3 3 0 0 1 6 0v2M4 13h4M16 13h4M5 8l3 2M19 8l-3 2M5 19l3-2M19 19l-3-2",
  q: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2M12 17h.01",
  arrow: "M9 6l6 6-6 6",
  unit: "M4 21V9l8-6 8 6v12M9 21v-6h6v6M3 21h18",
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

const NOW = "05/12 10:12";

/* Bên trong gói, cùng dữ liệu với 2d */
const INSIDE = [
  { ic: D.table, t: "Bảng", v: "Xe · Lái xe · Lượt đặt xe" },
  { ic: D.form, t: "Biểu mẫu", v: "Đăng ký xe", note: "Đích: hồ sơ, Văn phòng Công ty duyệt" },
  { ic: D.grid, t: "Trang", v: "Lịch xe tuần" },
  { ic: D.bolt, t: "Luồng", v: "Báo lái xe", note: "Gửi lịch chạy qua Zalo", zalo: true },
];

/* Quyền gói xin. off: phần sẽ tắt nếu không cấp. */
const PERMS = [
  { k: "acc", ic: D.user, t: "Đọc bảng lõi Tài khoản (tên, đơn vị)", why: "Hiện người đặt xe", since: "1.0.0", off: "Lịch xe tuần và hồ sơ đặt xe không hiện tên người đặt." },
  { k: "lct", ic: D.db, t: <>Đọc bộ dữ liệu Lịch công tác (nguồn <Code>lich_cong_tac</Code>, chỉ đọc)</>, why: "Gợi ý chuyến theo lịch công tác", since: "1.0.0", off: "Biểu mẫu Đăng ký xe không gợi ý chuyến theo lịch công tác." },
  { k: "zalo", ic: D.send, t: <>Gửi qua kênh Zalo <Code>zalo_gateway</Code></>, why: "Báo lái xe lịch chạy", since: "1.1.0", off: "Luồng Báo lái xe sẽ tắt. Trang và biểu mẫu vẫn dùng được.", ext: true },
  { k: "bot", ic: D.bot, t: "Công cụ trợ lý Tra lịch xe (chỉ đọc)", why: "Trả lời câu hỏi về lịch xe", since: "1.0.0", off: "Trợ lý không tra được lịch xe." },
];
const SECRETS = ["ZALO_GATEWAY_KEY", "ZALO_OA_VP"];
const APPROVERS = ["Lãnh đạo Văn phòng Công ty", "Trưởng phòng của người đặt", "Quản trị đơn vị Văn phòng Công ty"];
const CAR_LIST = ["Nhập sau", "Nhập từ tệp Excel", "Chép từ Văn phòng Công ty"];

const PREVIEW = [
  ["08/12", "Trụ sở → Khu công nghệ cao", "43A-123.45"],
  ["09/12", "Trụ sở → Sân bay", "43A-678.90"],
  ["11/12", "Khu công nghệ cao → Trụ sở", "43A-123.45"],
];

const VERSIONS = [
  { v: "1.1.0", at: "20/11/2026", note: "Thêm luồng Báo lái xe qua Zalo", perm: <>Xin thêm quyền Gửi qua kênh Zalo (<Code>zalo_gateway</Code>), tên bí mật <Code>zalo_xe_token</Code></>, rv: "Duyệt kho 20/11 · An toàn thông tin đồng ý 19/11", latest: true },
  { v: "1.0.0", at: "02/10/2026", note: "Bản đầu", rv: "Duyệt kho 02/10" },
];

const FB0 = [
  { id: 1, kind: "q", t: "Có xếp được hai lái xe cho một chuyến không?", unit: "Phòng Kỹ thuật", at: "28/11", st: ["Đã trả lời", "chip chip-ok"], reply: "Được. Ở Lượt đặt xe, thêm lái xe phụ; Lịch xe tuần hiện cả hai.", n: 2 },
  { id: 2, kind: "bug", t: "Lịch xe tuần không hiện chuyến qua đêm", unit: "Phòng PTPM", at: "02/12", st: ["Đang xử lý", "chip chip-warn"], reply: "Người bảo trì đã nhận, sửa ở bản sau.", n: 1 },
  { id: 3, kind: "q", t: "Có nhắc người đặt trước giờ đón không?", unit: "Phòng CNTT", at: "04/12", st: ["Chưa trả lời", "chip chip-info"], n: 0 },
  { id: 4, kind: "q", t: "Xuất lịch xe tuần ra Excel được không?", unit: "Phòng Kế toán", at: "25/11", st: ["Đã trả lời", "chip chip-ok"], reply: "Dùng nút Xuất ở góc trang Lịch xe tuần.", n: 1 },
  { id: 5, kind: "bug", t: "Biểu mẫu nhận biển số sai định dạng", unit: "Phòng Tổng hợp", at: "12/11", st: ["Đã sửa ở 1.1.0", "chip chip-plain"], n: 1 },
];

// Lớp dùng chung
const SEC = "border border-line rounded-2xl bg-white [box-shadow:var(--shadow-card)]";
const H3 = "m-0 text-[15px] font-semibold text-strong";
const H4 = "m-0 text-[13.5px] font-semibold text-strong";
const BOXL = "list-none m-0 p-0 border border-line rounded-xl overflow-hidden";
const ICB = "w-7.5 h-7.5 rounded-lg inline-flex items-center justify-center flex-none";
const ICB_SM = "w-7 h-7 rounded-lg inline-flex items-center justify-center flex-none";
const TH = "text-left font-medium text-[12px] text-muted bg-[#fbfbfc] px-3.5 py-2 whitespace-nowrap";
const TD = "px-3.5 py-2.5 border-t border-t-line align-middle";

function Box({ on, dis }) {
  return (
    <span className={`w-4.5 h-4.5 rounded-[5px] border-[1.5px] inline-flex items-center justify-center flex-none ${on ? "bg-primary border-primary text-white" : "bg-white border-[#c3c8d1] text-transparent"} ${dis ? "opacity-50" : ""}`}><Ic d={D.check} s={12} w={2.6} /></span>
  );
}

export default function StoreInstall() {
  const [s, set] = useMergeState({
    tab: "overview", dlg: true, g: { acc: true, lct: true, zalo: false, bot: true }, secret: "", approver: APPROVERS[0], cars: CAR_LIST[0],
    busy: false, done: null, fb: FB0, fbKind: "q", fbDraft: "",
  });

  const n = PERMS.filter((p) => s.g[p.k]).length;
  const missParam = !s.approver;
  const missSecret = s.g.zalo && !s.secret;
  const canInstall = !missParam && !missSecret && !s.busy;
  const installed = !!s.done;
  const grant = installed ? s.done.g : null;
  const toggle = (k) => set((p) => ({ g: { ...p.g, [k]: !p.g[k] }, ...(k === "zalo" && p.g.zalo ? { secret: "" } : {}) }));
  const install = () => {
    set({ busy: 1 });
    setTimeout(() => set({ busy: 2 }), 700);
    setTimeout(() => set((p) => ({ busy: false, dlg: false, done: { g: { ...p.g }, n: PERMS.filter((x) => p.g[x.k]).length, at: NOW, secret: p.secret } })), 1500);
  };
  const revoke = (k) => set((p) => ({ done: { ...p.done, g: { ...p.done.g, [k]: false }, n: p.done.n - 1 } }));
  const sendFb = () => {
    if (!s.fbDraft.trim()) return;
    set((p) => ({ fb: [{ id: Date.now(), kind: p.fbKind, t: p.fbDraft.trim(), unit: "Phòng CNTT", at: NOW.slice(0, 5), st: ["Chưa trả lời", "chip chip-info"], n: 0, mine: true }, ...p.fb], fbDraft: "" }));
  };
  const tabs = [["overview", "Tổng quan"], ["perm", "Quyền gói xin"], ["ver", "Phiên bản"], ["fb", "Hỏi đáp và báo lỗi"]];

  return (
    <Shell nav={adminNav("store")} who={WHO.admin} badge="chip">
      <main className="content">
        <div className="page gap-4.5 pb-20">
          <header className="page-head items-start">
            <div className="min-w-0 flex flex-col">
              <p className="eyebrow">Quản trị › <a className="text-muted no-underline hover:underline" href="#/FeatureStore">Kho tính năng</a> › <a className="text-muted no-underline hover:underline" href="#/PackManage">Gói đơn vị chia sẻ</a> › Đăng ký xe công tác</p>
              <div className="flex gap-3.5 items-center mt-2">
                <span className="w-13 h-13 rounded-[14px] bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.car} s={28} w={1.7} /></span>
                <div className="min-w-0">
                  <h1 className="flex gap-2.5 items-center flex-wrap">
                    Đăng ký xe công tác
                    <span className="chip chip-ok text-[12px]">Toàn công ty</span>
                    <span className="chip chip-plain text-[12px] tabular-nums">1.1.0</span>
                  </h1>
                  <p className="sub mt-0.5">Chủ gói: Văn phòng Công ty · 2 người bảo trì · duyệt lên kho 20/11/2026</p>
                </div>
              </div>
            </div>
            <span className="grow" />
            <div className="flex gap-2.5 items-center mt-9">
              {installed
                ? <button className="btn" type="button" disabled><Ic d={D.check} s={16} w={2.2} />Đã cài 1.1.0</button>
                : <button className="btn primary" type="button" onClick={() => set({ dlg: true })}><Ic d={D.dl} s={16} />Cài gói</button>}
            </div>
          </header>

          {installed ? (
            <div className="flex gap-3 items-center px-4 py-3 rounded-xl bg-success-bg border border-[#bfe5d0]">
              <Ic d={D.check} s={18} w={2.4} className="text-success flex-none" />
              <span className="flex-1 min-w-0 text-[13.5px] text-fg leading-[1.5]">
                <b className="font-semibold text-success">Đã cài 1.1.0 vào Công ty Demo lúc {s.done.at}</b> · cấp {s.done.n}/4 quyền. Gói chưa giao cho đơn vị nào.
              </span>
              <a className="btn sm no-underline text-fg hover:text-fg bg-white flex-none" href="#/PackManage">Giao ở Quản lý gói<Ic d={D.arrow} s={14} /></a>
            </div>
          ) : null}

          <div className="grid grid-cols-[minmax(0,1fr)_272px] gap-4 items-start">
            <section className={SEC + " flex flex-col min-w-0"} aria-label="Trang gói">
              <div className="tabs mx-3 mt-1" role="tablist" aria-label="Phần của trang gói">
                {tabs.map(([k, label]) => (
                  <button key={k} className={s.tab === k ? "on" : ""} type="button" role="tab" aria-selected={s.tab === k} onClick={() => set({ tab: k })}>
                    {label}
                    {k === "fb" ? <span className="ml-1.5 inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#eef0f3] text-[11.5px] font-semibold text-muted tabular-nums align-[1px]">{s.fb.length}</span> : null}
                  </button>
                ))}
              </div>

              <div className="p-5 flex flex-col gap-4">
                {s.tab === "overview" ? (
                  <>
                    <p className="m-0 text-[14.5px] text-fg leading-[1.55]">Đăng ký xe, xếp lái xe, theo dõi lịch xe theo tuần.</p>
                    <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 items-start">
                      <div className="flex flex-col gap-2 min-w-0">
                        <h4 className={H4}>Bên trong có</h4>
                        <ul className={BOXL}>
                          {INSIDE.map((it) => {
                            const offNow = it.zalo && installed && !grant.zalo;
                            return (
                              <li key={it.t} className="flex gap-3 items-start px-3.5 py-2.5 border-t border-t-line first:border-t-0">
                                <span className={ICB + " bg-[#f2f4f7] text-muted"}><Ic d={it.ic} s={15} /></span>
                                <span className="flex-1 min-w-0 leading-[1.45]">
                                  <span className="block text-[12px] text-muted">{it.t}</span>
                                  <span className={`block text-[13.5px] font-medium ${offNow ? "text-muted" : "text-strong"}`}>{it.v}</span>
                                  {it.note ? <small className="text-[12px]">{it.note}</small> : null}
                                </span>
                                {it.zalo ? (offNow ? <span className="chip chip-warn flex-none mt-0.5">Đang tắt</span> : <span className="chip chip-info flex-none mt-0.5">Mới ở 1.1.0</span>) : null}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                      <div className="flex flex-col gap-2 min-w-0">
                        <h4 className={H4}>Xem trước</h4>
                        <div className="border border-line-strong rounded-[14px] bg-bg p-2.5 flex flex-col gap-2">
                          <div className="flex items-center gap-2 px-1">
                            <b className="text-[13.5px] text-strong">Lịch xe tuần</b>
                            <span className="text-[12px] text-muted">08/12 – 14/12</span>
                            <span className="grow" />
                            <span className="chip chip-plain text-[11.5px]">Dữ liệu mẫu</span>
                          </div>
                          <div className="bg-white border border-line rounded-[10px] overflow-hidden">
                            <table className="w-full border-collapse text-[12.5px]">
                              <thead><tr><th className={TH + " w-[56px]"}>Ngày</th><th className={TH}>Lộ trình</th><th className={TH + " w-[108px]"}>Xe</th></tr></thead>
                              <tbody>
                                {PREVIEW.map(([d, r, x]) => (
                                  <tr key={d + r}><td className={TD + " tabular-nums"}>{d}</td><td className={TD + " text-strong"}>{r}</td><td className={TD + " tabular-nums font-mono text-[12px] whitespace-nowrap"}>{x}</td></tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-line mt-1">
                          <span className="w-8 h-8 rounded-lg bg-[#e8edf8] text-primary inline-flex items-center justify-center text-[11px] font-bold flex-none">VP</span>
                          <span className="flex-1 min-w-0 leading-[1.4]">
                            <span className="block text-[12px] text-muted">Đang dùng ở</span>
                            <b className="block text-[13.5px] font-medium text-strong">Văn phòng Công ty</b>
                          </span>
                          <span className="text-[12px] text-muted text-right leading-[1.4]">Bản gốc<br />18 người</span>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 items-start">
                      <div className="flex flex-col gap-2 min-w-0">
                        <h4 className={H4}>Có gì mới ở 1.1.0</h4>
                        <div className="flex flex-col gap-1.5 px-3.5 py-3 rounded-xl border border-line leading-[1.5]">
                          <span className="flex items-baseline gap-2"><b className="flex-1 text-[13.5px] font-medium text-strong">Thêm luồng Báo lái xe qua Zalo</b><span className="text-[12px] text-muted tabular-nums">20/11</span></span>
                          <span className="inline-flex gap-1.5 items-start text-[12.5px] text-warning"><Ic d={D.key} s={13} className="flex-none mt-0.5" /><span>Xin thêm quyền Gửi qua kênh Zalo, tên bí mật zalo_xe_token</span></span>
                          <button className="link self-start min-h-6 text-[12.5px]" type="button" onClick={() => set({ tab: "ver" })}>Các phiên bản</button>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 min-w-0">
                        <h4 className={H4}>Hỏi đáp gần đây</h4>
                        <ul className={BOXL}>
                          {s.fb.slice(0, 2).map((f) => (
                            <li key={f.id} className="flex gap-2.5 items-start px-3.5 py-2.5 border-t border-t-line first:border-t-0">
                              <span className={(f.kind === "bug" ? "text-error" : "text-primary") + " mt-0.5 flex-none"}><Ic d={f.kind === "bug" ? D.bug : D.q} s={15} /></span>
                              <span className="flex-1 min-w-0 leading-[1.4]"><span className="block text-[13px] font-medium text-strong">{f.t}</span><small className="text-[12px]">{f.unit} · {f.at}</small></span>
                              <span className={f.st[1] + " flex-none text-[11.5px]"}>{f.st[0]}</span>
                            </li>
                          ))}
                        </ul>
                        <button className="link self-start min-h-6 text-[12.5px]" type="button" onClick={() => set({ tab: "fb" })}>Xem cả {s.fb.length}</button>
                      </div>
                    </div>
                  </>
                ) : null}

                {s.tab === "perm" ? (
                  <>
                    <div className="border border-line rounded-xl overflow-hidden">
                      <table className="w-full border-collapse text-[13.5px]">
                        <thead>
                          <tr>
                            <th className={TH}>Quyền</th>
                            <th className={TH + " w-[212px]"}>Vì sao</th>
                            <th className={TH + " w-[100px]"}>Mới từ bản</th>
                            {installed ? <th className={TH + " w-[152px]"}>Đã cấp</th> : null}
                          </tr>
                        </thead>
                        <tbody>
                          {PERMS.map((p) => (
                            <tr key={p.k} className={p.since === "1.1.0" ? "bg-[#fffdf5]" : ""}>
                              <td className={TD}>
                                <span className="flex gap-2.5 items-center">
                                  <span className={ICB + " bg-[#e8edf8] text-primary"}><Ic d={p.ic} s={15} /></span>
                                  <span className="font-medium text-strong leading-[1.45]">{p.t}</span>
                                </span>
                              </td>
                              <td className={TD + " text-fg text-[13px]"}>{p.why}</td>
                              <td className={TD}>{p.since === "1.1.0" ? <span className="chip chip-warn">1.1.0</span> : <span className="text-muted tabular-nums text-[13px]">1.0.0</span>}</td>
                              {installed ? (
                                <td className={TD}>
                                  {grant[p.k]
                                    ? <span className="flex items-center gap-2.5"><span className="chip chip-ok"><Ic d={D.check} s={12} w={2.4} />Đã cấp</span><button className="link min-h-6 text-[12.5px] font-normal text-muted hover:text-error" type="button" onClick={() => revoke(p.k)}>Thu hồi</button></span>
                                    : <span className="chip chip-plain">Chưa cấp</span>}
                                </td>
                              ) : null}
                            </tr>
                          ))}
                          <tr>
                            <td className={TD}>
                              <span className="flex gap-2.5 items-center">
                                <span className={ICB + " bg-[#e8edf8] text-primary"}><Ic d={D.key} s={15} /></span>
                                <span className="font-medium text-strong leading-[1.45]">Tên bí mật <Code>zalo_xe_token</Code></span>
                              </span>
                            </td>
                            <td className={TD + " text-fg text-[13px]"}>Người cài chọn bí mật</td>
                            <td className={TD}><span className="chip chip-warn">1.1.0</span></td>
                            {installed ? <td className={TD + " text-[12.5px]"}>{grant.zalo ? <Code>{s.done.secret}</Code> : <span className="text-muted">Chưa chọn</span>}</td> : null}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p className="m-0 flex gap-1.5 items-start text-[12.5px] text-muted leading-[1.5]"><Ic d={D.shield} s={14} className="flex-none mt-0.5" /><span>Gói chạy bằng danh tính gói: chỉ ghi được bảng của gói, chỉ dùng quyền đã cấp. Người dựng nghỉ việc thì gói vẫn chạy. Trang của gói vẫn theo quyền người xem.</span></p>
                  </>
                ) : null}

                {s.tab === "ver" ? (
                  <ul className={BOXL}>
                    {VERSIONS.map((v) => (
                      <li key={v.v} className="flex gap-4 items-start px-4 py-3.5 border-t border-t-line first:border-t-0">
                        <b className="text-[18px] leading-[1.2] font-bold text-strong tabular-nums w-[52px] flex-none">{v.v}</b>
                        <span className="flex-1 min-w-0 flex flex-col gap-1 leading-[1.45]">
                          <span className="flex items-center gap-2 flex-wrap"><span className="text-[14px] font-medium text-strong">{v.note}</span>{v.latest ? <span className="chip chip-ok">Mới nhất</span> : null}</span>
                          {v.perm ? <span className="text-[12.5px] text-warning">{v.perm}</span> : null}
                          <small className="text-[12px]">{v.rv}</small>
                        </span>
                        <span className="text-[12.5px] text-muted tabular-nums flex-none">{v.at}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {s.tab === "fb" ? (
                  <>
                    <div className="flex items-center gap-2 p-2 rounded-xl border border-line-strong">
                      <div className="segmented inline-grid grid-cols-none [grid-auto-flow:column] [grid-auto-columns:max-content] p-0.5 flex-none" role="radiogroup" aria-label="Loại phản hồi">
                        {[["q", "Câu hỏi"], ["bug", "Báo lỗi"]].map(([k, label]) => (
                          <button key={k} className={`${s.fbKind === k ? "on" : ""} px-3 min-h-8`} type="button" role="radio" aria-checked={s.fbKind === k} onClick={() => set({ fbKind: k })}>{label}</button>
                        ))}
                      </div>
                      <input className="input h-9 border-transparent text-[13.5px]" aria-label="Nội dung" placeholder={s.fbKind === "q" ? "Hỏi người bảo trì gói…" : "Mô tả lỗi, ở trang hay luồng nào…"} value={s.fbDraft} onChange={(e) => set({ fbDraft: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") sendFb(); }} />
                      <button className="btn sm min-h-9 flex-none" type="button" disabled={!s.fbDraft.trim()} onClick={sendFb}><Ic d={D.send} s={14} />Gửi</button>
                    </div>
                    <ul className={BOXL}>
                      {s.fb.map((f) => (
                        <li key={f.id} className="flex gap-3 items-start px-4 py-3 border-t border-t-line first:border-t-0">
                          <span className={ICB + (f.kind === "bug" ? " bg-error-bg text-error" : " bg-[#e8edf8] text-primary")}><Ic d={f.kind === "bug" ? D.bug : D.q} s={15} /></span>
                          <span className="flex-1 min-w-0 flex flex-col gap-0.5 leading-[1.45]">
                            <span className="text-[13.5px] font-medium text-strong">{f.t}</span>
                            <small className="text-[12px]">{f.kind === "bug" ? "Báo lỗi" : "Câu hỏi"} · {f.unit} · {f.at}{f.n ? ` · ${f.n} trả lời` : ""}</small>
                            {f.reply ? <span className="mt-1 pl-2.5 border-l-2 border-l-line text-[13px] text-fg">{f.reply}</span> : null}
                          </span>
                          <span className={f.st[1] + " flex-none"}>{f.st[0]}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            </section>

            {/* Cột phải */}
            <aside className="flex flex-col gap-4 min-w-0">
              <section className={SEC + " p-4.5 flex flex-col gap-2.5"} aria-label="Thông tin gói">
                <h3 className={H3}>Thông tin gói</h3>
                <dl className="m-0 flex flex-col text-[13px]">
                  {[
                    ["Chủ gói", "Văn phòng Công ty"],
                    ["Người bảo trì", "2 người"],
                    ["Tầng", "Toàn công ty"],
                    ["Phiên bản", "1.1.0 · 20/11/2026"],
                    ["Gói cần", "Không, chỉ phần lõi"],
                    ["Danh mục", "Hành chính"],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-2 py-1.5 border-t border-t-line first:border-t-0">
                      <dt className="text-muted">{k}</dt>
                      <dd className="m-0 text-fg font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className={SEC + " p-4.5 flex flex-col gap-2.5"} aria-label="Gói đụng tới ngoài gói">
                <h3 className={H3}>Đụng tới ngoài gói</h3>
                <ul className="list-none m-0 p-0 flex flex-col gap-2">
                  {[
                    [D.user, "Tài khoản", "đọc tên, đơn vị"],
                    [D.db, "Lịch công tác", "đọc, nguồn lich_cong_tac"],
                    [D.send, "Kênh Zalo", "gửi qua zalo_gateway"],
                    [D.bot, "Trợ lý", "công cụ chỉ đọc"],
                  ].map(([ic, t, d]) => (
                    <li key={t} className="flex gap-2.5 items-center">
                      <span className={ICB_SM + " bg-[#f2f4f7] text-muted"}><Ic d={ic} s={14} /></span>
                      <span className="flex-1 min-w-0 leading-[1.35]"><b className="block text-[13px] font-medium text-strong">{t}</b><small className="text-[12px]">{d}</small></span>
                    </li>
                  ))}
                </ul>
                <button className="link self-start text-[13px] min-h-7" type="button" onClick={() => set({ tab: "perm" })}>Xem quyền gói xin</button>
              </section>
            </aside>
          </div>
        </div>
      </main>

      {s.dlg ? (
        <div className="dlg-backdrop" onClick={() => (s.busy ? null : set({ dlg: false }))}>
          <div className="dlg w-[660px] max-w-full gap-3.5 p-6" role="dialog" aria-label="Cài Đăng ký xe công tác 1.1.0" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-[10px] bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.car} s={19} /></span>
              <div className="flex-1 min-w-0">
                <h3 className="leading-[1.3]">Cài Đăng ký xe công tác 1.1.0</h3>
                <p className="text-[13.5px] text-muted mt-0.5">Cài vào Công ty Demo (toàn hệ thống). Gói chạy bằng danh tính gói, chỉ với các quyền bạn cấp dưới đây.</p>
              </div>
              <button className="btn ghost sm px-1.5 -mr-2 -mt-1.5" type="button" aria-label="Đóng" disabled={s.busy} onClick={() => set({ dlg: false })}><Ic d={D.x} s={16} /></button>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <h4 className={H4}>Quyền gói xin</h4>
                <span className="grow" />
                <span className="text-[12.5px] text-muted tabular-nums">Cấp {n}/4</span>
              </div>
              <ul className={BOXL}>
                {PERMS.map((p) => {
                  const on = s.g[p.k];
                  return (
                    <li key={p.k} className={`border-t border-t-line first:border-t-0 ${on ? "bg-white" : "bg-[#fbfbfc]"}`}>
                      <button type="button" role="checkbox" aria-checked={on} disabled={s.busy} onClick={() => toggle(p.k)}
                        className="w-full flex gap-3 items-center px-3.5 py-2.5 border-0 bg-transparent text-left cursor-pointer [font:inherit] hover:bg-[#f5f7fc]">
                        <Box on={on} />
                        <span className={ICB + ` ${on ? "bg-[#e8edf8] text-primary" : "bg-[#eef0f3] text-muted"}`}><Ic d={p.ic} s={15} /></span>
                        <span className="flex-1 min-w-0 leading-[1.45]">
                          <span className={`block text-[13.5px] font-medium ${on ? "text-strong" : "text-fg"}`}>{p.t}</span>
                          <small className="text-[12.5px]">{p.why}</small>
                        </span>
                        {p.since === "1.1.0" ? <span className="chip chip-warn flex-none text-[11.5px]">Mới ở 1.1.0</span> : null}
                      </button>
                      {p.k === "zalo" ? (
                        <div className="flex items-center gap-3 pl-[74px] pr-3.5 pb-2.5">
                          <span className={`inline-flex gap-1.5 items-center text-[13px] flex-none ${on ? "text-fg" : "text-muted"}`}><Ic d={D.key} s={14} />Tên bí mật <Code>zalo_xe_token</Code></span>
                          <select className={`input h-8.5 text-[13px] ${on && !s.secret ? "border-[#9db3e6]" : ""}`} aria-label="Bí mật cho zalo_xe_token" disabled={!on || s.busy} value={s.secret} onChange={(e) => set({ secret: e.target.value })}>
                            <option value="">Chọn bí mật của bạn…</option>
                            {SECRETS.map((x) => <option key={x}>{x}</option>)}
                          </select>
                        </div>
                      ) : null}
                      {!on ? (
                        <div className="flex gap-2 items-start mr-3.5 mb-2.5 ml-[74px] px-2.5 py-1.5 rounded-lg bg-warning-bg border border-warning-line text-[12.5px] text-warning leading-[1.45]">
                          <Ic d={D.alert} s={14} className="flex-none mt-0.5" /><span>{p.off}</span>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className={H4}>Tham số khi cài</h4>
              <div className="grid grid-cols-2 gap-3">
                <label className="af gap-1.5">
                  <span className="af-label text-[13px]">Người duyệt lượt đặt xe<span className="req-star"> *</span></span>
                  <select className={`input h-9.5 text-[13.5px] ${missParam ? "invalid" : ""}`} aria-label="Người duyệt lượt đặt xe" disabled={s.busy} value={s.approver} onChange={(e) => set({ approver: e.target.value })}>
                    <option value="">Chọn người hoặc vai trò…</option>
                    {APPROVERS.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
                <label className="af gap-1.5">
                  <span className="af-label text-[13px]">Danh mục xe ban đầu</span>
                  <select className="input h-9.5 text-[13.5px]" aria-label="Danh mục xe ban đầu" disabled={s.busy} value={s.cars} onChange={(e) => set({ cars: e.target.value })}>
                    {CAR_LIST.map((x) => <option key={x}>{x}</option>)}
                  </select>
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className={H4}>Đi kèm</h4>
              <ul className="list-none m-0 p-0 grid grid-cols-2 gap-2">
                <li className="flex gap-2.5 items-start px-3 py-2.5 rounded-xl border border-line">
                  <span className={ICB_SM + " bg-success-bg text-success"}><Ic d={D.list} s={14} /></span>
                  <span className="flex-1 min-w-0 leading-[1.4]"><b className="block text-[13px] font-medium text-strong">Danh mục Loại xe</b><small className="text-[12px]">4 dòng, có đánh dấu đi kèm gói</small></span>
                </li>
                <li className="flex gap-2.5 items-start px-3 py-2.5 rounded-xl border border-line bg-[#fbfbfc]">
                  <span className={ICB_SM + " bg-[#eef0f3] text-muted"}><Ic d={D.eye} s={14} /></span>
                  <span className="flex-1 min-w-0 leading-[1.4]"><b className="block text-[13px] font-medium text-fg">Dữ liệu mẫu</b><small className="text-[12px]">Chỉ dùng để xem trước, không cài</small></span>
                </li>
              </ul>
            </div>

            <div className="flex items-center gap-3 pt-3.5 mt-0.5 border-t border-t-line">
              {missParam
                ? <span className="flex-1 min-w-0 text-[12.5px] text-error inline-flex gap-1.5 items-center"><Ic d={D.alert} s={14} className="flex-none" />Còn tham số bắt buộc chưa nhập.</span>
                : missSecret
                  ? <span className="flex-1 min-w-0 text-[12.5px] text-error inline-flex gap-1.5 items-center"><Ic d={D.alert} s={14} className="flex-none" />Chọn bí mật cho zalo_xe_token.</span>
                  : <span className="flex-1 min-w-0 text-[12.5px] text-muted leading-[1.5]">Sau khi cài, gói chưa giao cho đơn vị nào.<br />Giao ở <a href="#/PackManage">Quản lý gói</a>.</span>}
              <button className="btn" type="button" disabled={s.busy} onClick={() => set({ dlg: false })}>Hủy</button>
              <button className="btn primary min-w-[196px]" type="button" disabled={!canInstall} onClick={install}>
                {s.busy ? <><span className="spinner w-4 h-4" />{s.busy === 1 ? "Đang chụp ảnh…" : "Đang cài…"}</> : <><Ic d={D.dl} s={16} />Cài và cấp {n}/4 quyền</>}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <Ic d={D.chat} />
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
