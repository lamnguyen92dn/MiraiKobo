import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { adminNav, WHO } from "../shared/nav.js";
import { PageHeader, Badge, Modal, ConfirmDialog, Toast } from "../shared/ui.jsx";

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
  return <code className="font-mono text-xs bg-sunken rounded-sm px-1 py-px text-strong">{children}</code>;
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
const PANEL = "border border-line rounded-lg bg-white";
const H2 = "m-0 text-sm font-semibold text-strong";
const LINK = "link self-start text-sm";

const HELP = (
  <>
    <h3>Cài gói</h3>
    <p>Gói cài vào Công ty Demo cho toàn hệ thống. Sau khi cài, gói chưa giao cho đơn vị nào; giao ở Quản lý gói.</p>
    <h3>Quyền gói xin</h3>
    <ul>
      <li>Gói chạy bằng danh tính gói: chỉ ghi được bảng của gói, chỉ dùng quyền đã cấp. Người dựng nghỉ việc thì gói vẫn chạy.</li>
      <li>Trang của gói vẫn chạy với quyền người xem.</li>
      <li>Không cấp quyền nào thì phần dùng quyền đó tắt; phần còn lại vẫn dùng được.</li>
    </ul>
    <h3>Cập nhật</h3>
    <p>Bản cập nhật xin thêm quyền phải qua duyệt kho, sau đó quản trị cấp lại mới dùng được phần mới. Trong lúc chờ, phần mới tắt.</p>
  </>
);

export default function StoreInstall() {
  const [s, set] = useMergeState({
    tab: "overview", dlg: true, g: { acc: true, lct: true, zalo: false, bot: true }, secret: "", approver: APPROVERS[0], cars: CAR_LIST[0],
    busy: false, done: null, fb: FB0, fbKind: "q", fbDraft: "", rv: null, toast: "",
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
    setTimeout(() => set((p) => ({ busy: false, dlg: false, done: { g: { ...p.g }, n: PERMS.filter((x) => p.g[x.k]).length, at: NOW, secret: p.secret }, toast: "Đã cài Đăng ký xe công tác 1.1.0" })), 1500);
  };
  const revoke = (k) => set((p) => ({ done: { ...p.done, g: { ...p.done.g, [k]: false }, n: p.done.n - 1 }, rv: null, toast: "Đã thu hồi quyền" }));
  const sendFb = () => {
    if (!s.fbDraft.trim()) return;
    set((p) => ({ fb: [{ id: Date.now(), kind: p.fbKind, t: p.fbDraft.trim(), unit: "Phòng CNTT", at: NOW.slice(0, 5), st: ["Chưa trả lời", "chip chip-info"], n: 0, mine: true }, ...p.fb], fbDraft: "" }));
  };
  const closeDlg = () => (s.busy ? null : set({ dlg: false }));
  const tabs = [["overview", "Tổng quan"], ["perm", "Quyền gói xin"], ["ver", "Phiên bản"], ["fb", "Hỏi đáp và báo lỗi"]];
  const rvPerm = PERMS.find((p) => p.k === s.rv);

  return (
    <Shell nav={adminNav("store")} who={WHO.admin} badge="chip">
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Quản trị", ["Kho tính năng", "#/FeatureStore"], ["Gói đơn vị chia sẻ", "#/PackManage"]]}
            title="Đăng ký xe công tác"
            status={<><Badge tone="info">Toàn công ty</Badge><Badge className="tabular-nums">1.1.0</Badge></>}
            meta={<><span>Chủ gói <b>Văn phòng Công ty</b></span><span>2 người bảo trì</span><span>Duyệt lên kho 20/11/2026</span></>}
            help={HELP}
            actions={installed
              ? <button className="btn" type="button" disabled><Ic d={D.check} s={16} w={2.2} />Đã cài 1.1.0</button>
              : <button className="btn primary" type="button" onClick={() => set({ dlg: true })}><Ic d={D.dl} s={16} />Cài gói</button>}
            tabs={
              <div className="tabs" role="tablist" aria-label="Phần của trang gói">
                {tabs.map(([k, label]) => (
                  <button key={k} className={s.tab === k ? "on" : ""} type="button" role="tab" aria-selected={s.tab === k} onClick={() => set({ tab: k })}>
                    {label}
                    {k === "fb" ? <span className="tab-count">{s.fb.length}</span> : null}
                  </button>
                ))}
              </div>
            }
          />

          {installed ? (
            <div className="banner info items-center">
              <Ic d={D.info} s={16} />
              <span className="flex-1 min-w-0">Đã cài 1.1.0 vào Công ty Demo lúc {s.done.at} · cấp {s.done.n}/4 quyền. <b className="font-medium">Gói chưa giao cho đơn vị nào.</b></span>
              <a className="btn sm no-underline text-fg hover:text-fg flex-none" href="#/PackManage">Giao ở Quản lý gói<Ic d={D.arrow} s={14} /></a>
            </div>
          ) : null}

          <div className="grid grid-cols-[minmax(0,1fr)_264px] gap-4 items-start">
            <section className={PANEL + " flex flex-col min-w-0"} aria-label="Trang gói">
              {s.tab === "overview" ? (
                <div className="p-4 flex flex-col gap-5">
                  <p className="m-0 text-base text-fg">Đăng ký xe, xếp lái xe, theo dõi lịch xe theo tuần.</p>
                  <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-6 items-start">
                    <div className="flex flex-col gap-2 min-w-0">
                      <h2 className={H2}>Bên trong có</h2>
                      <ul className="list-none m-0 p-0 flex flex-col">
                        {INSIDE.map((it) => {
                          const offNow = it.zalo && installed && !grant.zalo;
                          return (
                            <li key={it.t} className="flex gap-2.5 items-start py-2 border-t border-line first:border-t-0">
                              <Ic d={it.ic} s={16} className="text-muted flex-none mt-0.5" />
                              <span className="flex-1 min-w-0">
                                <span className="block text-xs text-muted">{it.t}</span>
                                <span className={`block text-sm font-medium ${offNow ? "text-muted" : "text-strong"}`}>{it.v}</span>
                                {it.note ? <small className="block text-xs text-muted">{it.note}</small> : null}
                              </span>
                              {it.zalo ? (offNow ? <span className="chip chip-warn flex-none">Đang tắt</span> : <span className="chip chip-info flex-none">Mới ở 1.1.0</span>) : null}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                    <div className="flex flex-col gap-2 min-w-0">
                      <h2 className={H2}>Xem trước</h2>
                      {/* Khung xem trước trang của gói */}
                      <div className="border border-line rounded-md overflow-hidden" aria-label="Xem trước trang Lịch xe tuần">
                        <div className="flex items-center gap-2 px-3 py-2 bg-subtle-bg border-b border-line">
                          <b className="text-sm font-semibold text-strong">Lịch xe tuần</b>
                          <span className="text-xs text-muted tabular-nums">08/12 – 14/12</span>
                          <span className="grow" />
                          <span className="chip chip-plain">Dữ liệu mẫu</span>
                        </div>
                        <table className="table">
                          <thead><tr><th className="w-16">Ngày</th><th>Lộ trình</th><th className="w-28">Xe</th></tr></thead>
                          <tbody>
                            {PREVIEW.map(([d, r, x]) => (
                              <tr key={d + r}><td className="tabular-nums">{d}</td><td className="text-strong">{r}</td><td className="tabular-nums font-mono text-xs whitespace-nowrap">{x}</td></tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-6 items-start pt-4 border-t border-line">
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div className="flex items-baseline gap-2"><h2 className={H2 + " flex-1"}>Có gì mới ở 1.1.0</h2><span className="text-xs text-muted tabular-nums">20/11</span></div>
                      <span className="text-sm text-fg">Thêm luồng Báo lái xe qua Zalo</span>
                      <span className="inline-flex gap-1.5 items-start text-xs text-muted"><Ic d={D.key} s={13} className="flex-none mt-0.5 text-warning" /><span>Xin thêm quyền Gửi qua kênh Zalo, tên bí mật zalo_xe_token</span></span>
                      <button className={LINK} type="button" onClick={() => set({ tab: "ver" })}>Các phiên bản</button>
                    </div>
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <h2 className={H2}>Hỏi đáp gần đây</h2>
                      <ul className="list-none m-0 p-0 flex flex-col">
                        {s.fb.slice(0, 2).map((f) => (
                          <li key={f.id} className="flex gap-2.5 items-start py-2 border-t border-line first:border-t-0">
                            <Ic d={f.kind === "bug" ? D.bug : D.q} s={15} className={`flex-none mt-0.5 ${f.kind === "bug" ? "text-error" : "text-muted"}`} />
                            <span className="flex-1 min-w-0"><span className="block text-sm font-medium text-strong">{f.t}</span><small className="block text-xs text-muted">{f.unit} · {f.at}</small></span>
                            <span className={f.st[1] + " flex-none"}>{f.st[0]}</span>
                          </li>
                        ))}
                      </ul>
                      <button className={LINK} type="button" onClick={() => set({ tab: "fb" })}>Xem cả {s.fb.length}</button>
                    </div>
                  </div>
                </div>
              ) : null}

              {s.tab === "perm" ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th className="pl-4">Quyền</th>
                      <th className="w-52">Vì sao</th>
                      <th className="w-24">Mới từ bản</th>
                      {installed ? <th className="w-40 pr-4">Đã cấp</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {PERMS.map((p) => (
                      <tr key={p.k}>
                        <td className="pl-4">
                          <span className="flex gap-2 items-start">
                            <Ic d={p.ic} s={14} className="text-muted flex-none mt-0.5" />
                            <span className="font-medium text-strong">{p.t}</span>
                          </span>
                        </td>
                        <td className="text-fg">{p.why}</td>
                        <td>{p.since === "1.1.0" ? <span className="chip chip-info">1.1.0</span> : <span className="text-muted tabular-nums">1.0.0</span>}</td>
                        {installed ? (
                          <td className="pr-4">
                            {grant[p.k]
                              ? <span className="flex items-center gap-2.5"><span className="chip chip-ok">Đã cấp</span><button className="link text-xs font-normal text-muted hover:text-error" type="button" onClick={() => set({ rv: p.k })}>Thu hồi</button></span>
                              : <span className="chip chip-plain">Chưa cấp</span>}
                          </td>
                        ) : null}
                      </tr>
                    ))}
                    <tr>
                      <td className="pl-4">
                        <span className="flex gap-2 items-start">
                          <Ic d={D.key} s={14} className="text-muted flex-none mt-0.5" />
                          <span className="font-medium text-strong">Tên bí mật <Code>zalo_xe_token</Code></span>
                        </span>
                      </td>
                      <td className="text-fg">Người cài chọn bí mật</td>
                      <td><span className="chip chip-info">1.1.0</span></td>
                      {installed ? <td className="pr-4 text-xs">{grant.zalo ? <Code>{s.done.secret}</Code> : <span className="text-muted">Chưa chọn</span>}</td> : null}
                    </tr>
                  </tbody>
                </table>
              ) : null}

              {s.tab === "ver" ? (
                <table className="table">
                  <thead><tr><th className="pl-4 w-24">Phiên bản</th><th>Thay đổi</th><th className="pr-4 text-right w-28">Ngày</th></tr></thead>
                  <tbody>
                    {VERSIONS.map((v) => (
                      <tr key={v.v}>
                        <td className="pl-4 align-top font-semibold text-strong tabular-nums">{v.v}</td>
                        <td>
                          <span className="flex items-center gap-2 flex-wrap"><span className="font-medium text-strong">{v.note}</span>{v.latest ? <span className="chip chip-info">Mới nhất</span> : null}</span>
                          {v.perm ? <span className="flex gap-1.5 items-start text-xs text-fg mt-0.5"><Ic d={D.key} s={12} className="flex-none mt-0.5 text-warning" /><span>{v.perm}</span></span> : null}
                          <small className="block text-xs text-muted mt-0.5">{v.rv}</small>
                        </td>
                        <td className="pr-4 align-top text-right text-muted tabular-nums">{v.at}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}

              {s.tab === "fb" ? (
                <>
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
                    <div className="segmented w-44 flex-none" role="radiogroup" aria-label="Loại phản hồi">
                      {[["q", "Câu hỏi"], ["bug", "Báo lỗi"]].map(([k, label]) => (
                        <button key={k} className={s.fbKind === k ? "on" : ""} type="button" role="radio" aria-checked={s.fbKind === k} onClick={() => set({ fbKind: k })}>{label}</button>
                      ))}
                    </div>
                    <input className="input" aria-label="Nội dung" placeholder={s.fbKind === "q" ? "Hỏi người bảo trì gói…" : "Mô tả lỗi, ở trang hay luồng nào…"} value={s.fbDraft} onChange={(e) => set({ fbDraft: e.target.value })} onKeyDown={(e) => { if (e.key === "Enter") sendFb(); }} />
                    <button className="btn flex-none" type="button" disabled={!s.fbDraft.trim()} onClick={sendFb}><Ic d={D.send} s={14} />Gửi</button>
                  </div>
                  <ul className="list-none m-0 p-0">
                    {s.fb.map((f) => (
                      <li key={f.id} className="flex gap-2.5 items-start px-4 py-3 border-t border-line first:border-t-0">
                        <Ic d={f.kind === "bug" ? D.bug : D.q} s={16} className={`flex-none mt-0.5 ${f.kind === "bug" ? "text-error" : "text-muted"}`} />
                        <span className="flex-1 min-w-0 flex flex-col gap-0.5">
                          <span className="text-sm font-medium text-strong">{f.t}</span>
                          <small className="text-xs text-muted">{f.kind === "bug" ? "Báo lỗi" : "Câu hỏi"} · {f.unit} · {f.at}{f.n ? ` · ${f.n} trả lời` : ""}</small>
                          {f.reply ? <span className="mt-1 pl-2.5 border-l-2 border-line text-sm text-fg">{f.reply}</span> : null}
                        </span>
                        <span className={f.st[1] + " flex-none"}>{f.st[0]}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </section>

            {/* Cột phải */}
            <aside className={PANEL + " flex flex-col min-w-0"} aria-label="Thông tin gói">
              <section className="flex flex-col gap-1.5 px-4 py-3.5">
                <h2 className={H2}>Thông tin gói</h2>
                <dl className="m-0 flex flex-col text-sm">
                  {[
                    ["Chủ gói", "Văn phòng Công ty"],
                    ["Người bảo trì", "2 người"],
                    ["Tầng", "Toàn công ty"],
                    ["Phiên bản", "1.1.0 · 20/11/2026"],
                    ["Gói cần", "Không, chỉ phần lõi"],
                    ["Danh mục", "Hành chính"],
                    ["Đang dùng ở", "Văn phòng Công ty · bản gốc, 18 người"],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[92px_minmax(0,1fr)] gap-2 py-1">
                      <dt className="text-muted">{k}</dt>
                      <dd className="m-0 text-fg">{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="flex flex-col gap-2 px-4 py-3.5 border-t border-line" aria-label="Gói đụng tới ngoài gói">
                <h2 className={H2}>Đụng tới ngoài gói</h2>
                <ul className="list-none m-0 p-0 flex flex-col gap-2">
                  {[
                    [D.user, "Tài khoản", "đọc tên, đơn vị"],
                    [D.db, "Lịch công tác", "đọc, nguồn lich_cong_tac"],
                    [D.send, "Kênh Zalo", "gửi qua zalo_gateway"],
                    [D.bot, "Trợ lý", "công cụ chỉ đọc"],
                  ].map(([ic, t, d]) => (
                    <li key={t} className="flex gap-2.5 items-start">
                      <Ic d={ic} s={14} className="text-muted flex-none mt-0.5" />
                      <span className="flex-1 min-w-0"><b className="block text-sm font-medium text-strong">{t}</b><small className="block text-xs text-muted">{d}</small></span>
                    </li>
                  ))}
                </ul>
                <button className={LINK} type="button" onClick={() => set({ tab: "perm" })}>Xem quyền gói xin</button>
              </section>
            </aside>
          </div>
        </div>
      </main>

      <Modal open={s.dlg} title="Cài Đăng ký xe công tác 1.1.0" width={640} onClose={closeDlg}
        footer={
          <>
            {missParam
              ? <span className="flex-1 min-w-0 self-center text-sm text-error inline-flex gap-1.5 items-center"><Ic d={D.alert} s={14} className="flex-none" />Còn tham số bắt buộc chưa nhập.</span>
              : missSecret
                ? <span className="flex-1 min-w-0 self-center text-sm text-error inline-flex gap-1.5 items-center"><Ic d={D.alert} s={14} className="flex-none" />Chọn bí mật cho zalo_xe_token.</span>
                : <span className="flex-1 min-w-0 self-center text-xs text-muted">Sau khi cài, giao gói cho đơn vị ở <a href="#/PackManage">Quản lý gói</a>.</span>}
            <button className="btn" type="button" disabled={s.busy} onClick={() => set({ dlg: false })}>Hủy</button>
            <button className="btn primary min-w-48" type="button" disabled={!canInstall} onClick={install}>
              {s.busy ? <><span className="spinner w-4 h-4" />{s.busy === 1 ? "Đang chụp ảnh…" : "Đang cài…"}</> : <><Ic d={D.dl} s={16} />Cài và cấp {n}/4 quyền</>}
            </button>
          </>
        }>
        <p className="m-0 text-muted">Cài vào Công ty Demo, toàn hệ thống. Gói chạy bằng danh tính gói, chỉ với các quyền bạn cấp dưới đây.</p>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <h4 className="m-0 text-sm font-semibold text-strong flex-1">Quyền gói xin</h4>
            <span className="text-xs text-muted tabular-nums">Cấp {n}/4</span>
          </div>
          <ul className="list-none m-0 p-0 border border-line rounded-md overflow-hidden">
            {PERMS.map((p) => {
              const on = s.g[p.k];
              const id = `perm-${p.k}`;
              return (
                <li key={p.k} className="border-t border-line first:border-t-0">
                  <label htmlFor={id} className="flex gap-3 items-start px-3 py-2 cursor-pointer hover:bg-subtle-bg">
                    <input id={id} type="checkbox" className="cb mt-0.5" checked={on} disabled={!!s.busy} onChange={() => toggle(p.k)} />
                    <Ic d={p.ic} s={14} className={`flex-none mt-0.5 ${on ? "text-muted" : "text-faint"}`} />
                    <span className="flex-1 min-w-0">
                      <span className={`block text-sm font-medium ${on ? "text-strong" : "text-fg"}`}>{p.t}</span>
                      <small className="block text-xs text-muted">{p.why}</small>
                    </span>
                    {p.since === "1.1.0" ? <span className="chip chip-info flex-none">Mới ở 1.1.0</span> : null}
                  </label>
                  {p.k === "zalo" ? (
                    <div className="flex flex-col gap-1 pl-[60px] pr-3 pb-2">
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex gap-1.5 items-center text-sm flex-none ${on ? "text-fg" : "text-muted"}`}><Ic d={D.key} s={14} />Tên bí mật <Code>zalo_xe_token</Code></span>
                        <select className="input sm" aria-label="Bí mật cho zalo_xe_token" aria-invalid={missSecret} disabled={!on || !!s.busy} value={s.secret} onChange={(e) => set({ secret: e.target.value })}>
                          <option value="">Chọn bí mật của bạn…</option>
                          {SECRETS.map((x) => <option key={x}>{x}</option>)}
                        </select>
                      </div>
                      {missSecret ? <span className="af-err">Chọn bí mật cho zalo_xe_token.</span> : null}
                    </div>
                  ) : null}
                  {!on ? (
                    <p className="m-0 flex gap-1.5 items-start pl-[60px] pr-3 pb-2 text-xs text-warning">
                      <Ic d={D.alert} s={13} className="flex-none mt-0.5" /><span>{p.off}</span>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <h4 className="m-0 text-sm font-semibold text-strong">Tham số khi cài</h4>
          <div className="grid grid-cols-2 gap-3">
            <label className="af">
              <span className="af-label">Người duyệt lượt đặt xe<span className="req-star"> *</span></span>
              <select className={`input ${missParam ? "invalid" : ""}`} aria-invalid={missParam} disabled={!!s.busy} value={s.approver} onChange={(e) => set({ approver: e.target.value })}>
                <option value="">Chọn người hoặc vai trò…</option>
                {APPROVERS.map((x) => <option key={x}>{x}</option>)}
              </select>
              {missParam ? <span className="af-err">Chọn người duyệt lượt đặt xe.</span> : null}
            </label>
            <label className="af">
              <span className="af-label">Danh mục xe ban đầu</span>
              <select className="input" disabled={!!s.busy} value={s.cars} onChange={(e) => set({ cars: e.target.value })}>
                {CAR_LIST.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <h4 className="m-0 text-sm font-semibold text-strong">Đi kèm</h4>
          <ul className="list-none m-0 p-0 flex flex-col gap-1.5 text-sm">
            <li className="flex gap-2 items-center"><Ic d={D.list} s={14} className="text-muted flex-none" /><b className="font-medium text-strong">Danh mục Loại xe</b><span className="text-xs text-muted">4 dòng, có đánh dấu đi kèm gói</span></li>
            <li className="flex gap-2 items-center"><Ic d={D.eye} s={14} className="text-faint flex-none" /><span className="text-fg">Dữ liệu mẫu</span><span className="text-xs text-muted">Chỉ dùng để xem trước, không cài</span></li>
          </ul>
        </div>
      </Modal>

      <ConfirmDialog open={!!s.rv} title="Thu hồi quyền của gói?" confirm="Thu hồi" danger onConfirm={() => revoke(s.rv)} onClose={() => set({ rv: null })}>
        <p className="m-0 font-medium text-strong">{rvPerm ? rvPerm.t : ""}</p>
        <p className="m-0">{rvPerm ? rvPerm.off : ""}</p>
        <p className="m-0 text-muted">Áp dụng ngay cho mọi đơn vị đang dùng gói.</p>
      </ConfirmDialog>

      {s.toast ? <Toast onDone={() => set({ toast: "" })}>{s.toast}</Toast> : null}

      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <Ic d={D.chat} />
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
