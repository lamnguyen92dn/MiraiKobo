import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { gvNav, WHO } from "../shared/nav.js";
import { PageHeader, Modal, Tip, HelpTip, Toast } from "../shared/ui.jsx";

/* 7a · Gói của tôi: người dựng (Phạm Thu Hà) xem các gói mình dựng hoặc bảo trì. */

const D = {
  meal: "M4 11h16a8 8 0 0 1-16 0zM8 4.5v3M12 3.5v4M16 4.5v3",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  desk: "M15 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 3 17.5V19M9 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM16 10l2 2 4-4",
  wait: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  pkg: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  plus: "M12 5v14M5 12h14",
  down: "M6 9l6 6 6-6",
  chat: "M4 5h16v11H8l-4 4z",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h7",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  people: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 19v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 3.65a3.5 3.5 0 0 1 0 6.7",
  key: "M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M14.5 9.5 21 16v3h-3v-2h-2v-2h-2l-1.6-1.6",
  unit: "M4 21V9l8-6 8 6v12M9 21v-6h6v6M3 21h18",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  check: "M5 12.5 10 17l9-10",
  arrow: "M9 6l6 6-6 6",
  ext: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  play: "M7 4.5v15l12-7.5z",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1.1 1.3 1.1 2.2h5c0-.9.5-1.7 1.1-2.2A6 6 0 0 0 12 3z",
  x: "M6 6l12 12M18 6 6 18",
};

function Ic({ d, s = 18, w = 1.8, className }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

const TIER = {
  draft: { t: "Nháp", c: "chip chip-plain" },
  invite: { t: "Chia sẻ có mời", c: "chip chip-info" },
  company: { t: "Toàn công ty", c: "chip chip-ok" },
};

const STATS = [
  { n: "3", t: "Gói đang dựng hoặc bảo trì" },
  { n: "40", t: "Đơn vị đang dùng" },
  { n: "2.828", t: "Lượt chạy luồng 7 ngày" },
  { n: "3", t: "Lỗi 7 ngày", cls: "text-error", href: "#/PackHealth?view=owner" },
  { n: "2", t: "Phản hồi chưa trả lời", cls: "text-warning" },
];

const PACKS = [
  {
    id: "meal", name: "Đăng ký suất ăn", desc: "Suất ăn trưa theo ngày", ic: D.meal, tier: "invite", href: "#/MakerStudio",
    ver: "0.9.2 đang chạy", ver2: "1.0.0 chờ duyệt kho", ver2Cls: "text-warning",
    maint: ["Phạm Thu Hà", "Lê Minh Tâm"], units: "2 đơn vị", people: "76 người", err: 0, fb: 2, fbOpen: 1,
    next: "Chờ duyệt kho từ 03/12 · hạn 08/12", nextIc: D.wait, nextCls: "text-warning",
  },
  {
    id: "att", name: "Theo dõi chấm công", desc: "Chấm công theo phòng", ic: D.clock, tier: "company",
    ver: "1.0.2", ver2: "tự duyệt 28/11", ver2Cls: "text-muted",
    maint: ["Phạm Thu Hà", "Lê Minh Tâm"], units: "38 đơn vị", people: "1.180 người", err: 3, fb: 4, fbOpen: 1,
    next: "Luồng Nhắc chấm công lỗi 3 lần ngày 04/12", nextIc: D.alert, nextCls: "text-error",
  },
  {
    id: "desk", name: "Sổ trực lễ tân", desc: "Lịch trực, giao ca", ic: D.desk, tier: "draft",
    ver: "0.2.0 đang dựng", ver2: "", ver2Cls: "",
    maint: ["Phạm Thu Hà"], unitsPre: "Mời thử", units: "Tổ Lễ tân", err: null, fb: 0, fbOpen: 0,
    next: "Kiểm tự động: 1 lỗi", nextIc: D.alert, nextCls: "text-error",
  },
];

const TODOS = [
  { id: "t1", t: "Trả lời câu hỏi của Phòng Kỹ thuật về Đăng ký suất ăn", meta: "Hỏi đáp · 02/12 15:40", ic: D.chat, act: "Trả lời", href: "#" },
  { id: "t2", t: "Xem lỗi luồng Nhắc chấm công (04/12 07:00)", meta: "Theo dõi chấm công · lặp 3 lần", ic: D.alert, act: "Xem lỗi", href: "#/PackHealth?view=owner", tone: "err" },
  { id: "t3", t: "Sổ trực lễ tân: đổi người trực cụ thể thành tham số khi cài", meta: "Kiểm tự động · 1 lỗi", ic: D.key, act: "Mở xưởng", href: "#" },
];

const INVITED = [
  { name: "Theo dõi đào tạo", ver: "0.3.0", from: "Phòng PTPM", by: "Kế hoạch và đăng ký khóa học", at: "01/12", until: "15/12", st: "Chưa chạy thử" },
];

const REQS0 = [
  { name: "Phần tử Lịch tuần kéo thả", use: "Sổ trực lễ tân", why: "Xếp lịch trực theo tuần, kéo người sang ô ngày khác", st: "Đang xem xét", chip: "chip chip-warn", at: "20/11", reply: "Đội phát triển đã nhận, đang gom nhu cầu từ các đơn vị" },
];

const TEMPLATES = [
  { id: "daily", t: "Đăng ký theo ngày", d: "Bảng đăng ký, biểu mẫu, trang tổng hợp, luồng chốt danh sách" },
  { id: "log", t: "Sổ theo dõi", d: "Bảng sổ, kiểu xem theo tháng, nhắc việc đến hạn" },
  { id: "req", t: "Phiếu đề nghị có duyệt", d: "Biểu mẫu đích hồ sơ, tuyến duyệt theo đơn vị" },
  { id: "book", t: "Đặt lịch tài nguyên", d: "Danh mục tài nguyên, lịch đặt, chặn trùng giờ" },
  { id: "survey", t: "Khảo sát nhanh", d: "Phiếu khảo sát, câu trả lời, trang kết quả" },
  { id: "dir", t: "Danh bạ đơn vị", d: "Đọc Tài khoản và Cây đơn vị, trang tra cứu" },
];

const TIERS = [["Trong đơn vị", 1], ["Chia sẻ có mời", 1], ["Toàn công ty", 0], ["Chính thức", 0]];

// Lớp dùng chung của màn
const KPIS = "grid grid-cols-5 border border-line rounded-lg bg-white divide-x divide-line";
const KPI = "flex flex-col gap-0.5 p-3 min-w-0 no-underline";
const PANEL = "border border-line rounded-lg bg-white";
const H3 = "m-0 text-sm font-semibold text-strong";
const NUM = "tabular-nums";
const TILE = "w-7 h-7 rounded-md bg-primary-50 text-primary inline-flex items-center justify-center flex-none";

const HELP = (
  <>
    <h3>Tầng phát hành</h3>
    <dl>
      <dt>Nháp</dt><dd>Chỉ người dựng và người được mời thử thấy.</dd>
      <dt>Trong đơn vị</dt><dd>Đơn vị chủ gói dùng.</dd>
      <dt>Chia sẻ có mời</dt><dd>Đơn vị được mời cài được.</dd>
      <dt>Toàn công ty</dt><dd>Mọi đơn vị cài được, cần duyệt kho.</dd>
      <dt>Chính thức</dt><dd>Gói do công ty bảo đảm, cần duyệt kho.</dd>
    </dl>
    <p>Quyền dựng cho bạn tự phát hành tới tầng Chia sẻ có mời.</p>
    <h3>Người bảo trì</h3>
    <p>Gói ở tầng Toàn công ty trở lên cần ít nhất 2 người bảo trì. Thiếu thì không gửi được bản mới.</p>
    <h3>Tạo gói</h3>
    <p>Gói mới có không gian dựng riêng với bảng thử. Chưa ai thấy gói cho tới khi bạn phát hành.</p>
    <h3>Được mời thử</h3>
    <p>Chạy thử dùng dữ liệu mẫu của gói, không đụng dữ liệu của đơn vị. Góp ý của bạn đến thẳng người bảo trì.</p>
    <h3>Đề nghị loại mới</h3>
    <p>Gửi khi gói cần một loại bảng, trường, phần tử trang hay bước luồng chưa có. Đội phát triển trả lời trong 10 ngày làm việc.</p>
  </>
);

function Field({ label, req, children, hint }) {
  return (
    <label className="af">
      <span className="af-label">{label}{req ? <span className="req-star"> *</span> : null}</span>
      {children}
      {hint ? <span className="af-hint">{hint}</span> : null}
    </label>
  );
}

export default function MakerPacks() {
  const [s, set] = useMergeState({ tab: "mine", menu: false, dlg: null, done: {}, tpl: "daily", reqs: REQS0, rq: { name: "", why: "", use: "Sổ trực lễ tân" }, toast: "" });
  const go = (href) => { location.hash = href; };
  const todoLeft = TODOS.filter((t) => !s.done[t.id]).length;
  const tabs = [
    ["mine", "Đang dựng và bảo trì", PACKS.length],
    ["invited", "Được mời thử", INVITED.length],
    ["reqs", "Đề nghị loại mới", s.reqs.length],
  ];
  const openCreate = (k) => set({ menu: false, dlg: k });
  const close = () => set({ dlg: null });
  const sendReq = () => {
    if (!s.rq.name.trim()) return;
    set({ reqs: [{ name: s.rq.name.trim(), use: s.rq.use, why: s.rq.why.trim() || "–", st: "Đã gửi", chip: "chip chip-info", at: "05/12", reply: "Chưa có phản hồi" }, ...s.reqs], rq: { name: "", why: "", use: "Sổ trực lễ tân" }, dlg: null, tab: "reqs", toast: "Đã gửi đề nghị cho đội phát triển" });
  };

  const actions = (
    <>
      <a className="btn no-underline text-fg hover:text-fg" href="#/MakerPackage">
        <Ic d={D.pkg} s={16} />
        Đóng gói từ có sẵn
      </a>
      <div className="relative">
        <button className="btn primary pr-2" type="button" aria-haspopup="menu" aria-expanded={s.menu} onClick={() => set({ menu: !s.menu })}>
          <Ic d={D.plus} s={16} />
          Tạo gói
          <span className="w-px h-4 bg-white/30 ml-1" />
          <Ic d={D.down} s={14} w={2} />
        </button>
        {s.menu ? (
          <div className="sel-pop left-auto right-0 w-80 z-30" role="menu" aria-label="Tạo gói">
            <button className="sel-opt w-full border-0 bg-transparent hover:bg-hover text-left items-start justify-start gap-2.5 py-2" type="button" role="menuitem" onClick={() => openCreate("blank")}>
              <Ic d={D.plus} s={16} className="text-muted flex-none mt-px" />
              <span><b className="block font-medium text-strong text-sm">Từ đầu</b><small className="text-xs text-muted">Không gian trống, bảng thử trong kobo_dev</small></span>
            </button>
            <button className="sel-opt w-full border-0 bg-transparent hover:bg-hover text-left items-start justify-start gap-2.5 py-2" type="button" role="menuitem" onClick={() => openCreate("tpl")}>
              <Ic d={D.grid} s={16} className="text-muted flex-none mt-px" />
              <span><b className="block font-medium text-strong text-sm">Từ mẫu khởi đầu</b><small className="text-xs text-muted">6 mẫu có sẵn bảng, biểu mẫu, trang và luồng</small></span>
            </button>
          </div>
        ) : null}
      </div>
    </>
  );

  return (
    <Shell nav={gvNav("mine", "cv", { maker: true })} who={WHO.ha} badge="chip">
      <main className="content">
        <div className="page">
          <PageHeader crumbs={["Dựng gói"]} title="Gói của tôi" help={HELP} actions={actions} />

          <div className={KPIS}>
            {STATS.map((x) => {
              const body = (<><span className="text-xs text-muted truncate">{x.t}</span><b className={`text-xl font-semibold ${NUM} ${x.cls || "text-strong"}`}>{x.n}</b></>);
              return x.href
                ? <a key={x.t} className={`${KPI} hover:bg-subtle-bg`} href={x.href} title="Mở Sức khỏe gói">{body}</a>
                : <div key={x.t} className={KPI}>{body}</div>;
            })}
          </div>

          <div className="flex flex-col gap-3">
            <div className="tabs" role="tablist" aria-label="Gói của tôi">
              {tabs.map(([k, label, n]) => (
                <button key={k} className={s.tab === k ? "on" : ""} type="button" role="tab" aria-selected={s.tab === k} onClick={() => set({ tab: k })}>
                  {label}
                  <span className="tab-count">{n}</span>
                </button>
              ))}
            </div>

            {s.tab === "mine" ? (
              <section className={PANEL + " overflow-x-auto"} aria-label="Gói đang dựng và bảo trì">
                <table className="table">
                  <thead>
                    <tr>
                      <th className="pl-4">Gói</th><th>Tầng</th><th>Phiên bản</th><th>Người bảo trì</th><th>Đơn vị dùng</th>
                      <th className="text-right">Lỗi 7 ngày</th><th className="text-right">Phản hồi</th><th className="pr-4">Việc tiếp theo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PACKS.map((p) => (
                      <tr key={p.id} className={p.href ? "clickable cursor-pointer" : ""} onClick={p.href ? () => go(p.href) : undefined}>
                        <td className="pl-4">
                          <span className="flex gap-2.5 items-center min-w-0">
                            <span className={TILE}><Ic d={p.ic} s={16} /></span>
                            <span className="min-w-0">
                              {p.href
                                ? <a className="block font-medium text-strong no-underline hover:text-primary hover:underline" href={p.href} onClick={(e) => e.stopPropagation()}>{p.name}</a>
                                : <b className="block font-medium text-strong">{p.name}</b>}
                              <small className="block text-xs text-muted truncate">{p.desc}</small>
                            </span>
                          </span>
                        </td>
                        <td><span className={TIER[p.tier].c}>{TIER[p.tier].t}</span></td>
                        <td className="whitespace-nowrap">
                          <span className="block text-strong">{p.ver}</span>
                          {p.ver2 ? <small className={`block text-xs ${p.ver2Cls}`}>{p.ver2}</small> : null}
                        </td>
                        <td className="whitespace-nowrap">
                          {p.maint.map((m) => <span key={m} className="block">{m}</span>)}
                        </td>
                        <td className="whitespace-nowrap">
                          {p.unitsPre ? <small className="block text-xs text-muted">{p.unitsPre}</small> : null}
                          <span className={`block ${NUM}`}>{p.units}</span>
                          {p.people ? <small className={`block text-xs text-muted ${NUM}`}>{p.people}</small> : null}
                        </td>
                        <td className="text-right">
                          {p.err === null
                            ? <span className="text-muted">–</span>
                            : p.err > 0
                              ? <a className={`chip chip-err no-underline hover:underline ${NUM}`} href="#/PackHealth?view=owner" onClick={(e) => e.stopPropagation()} title="Mở Sức khỏe gói">{p.err} lỗi</a>
                              : <a className={`text-fg no-underline hover:underline ${NUM}`} href="#/PackHealth?view=owner" onClick={(e) => e.stopPropagation()} title="Mở Sức khỏe gói">0</a>}
                        </td>
                        <td className="text-right whitespace-nowrap">
                          <span className={`block ${NUM}`}>{p.fb}</span>
                          {p.fbOpen ? <small className="block text-xs text-warning">{p.fbOpen} chưa trả lời</small> : null}
                        </td>
                        <td className="pr-4">
                          <span className={`flex gap-1.5 items-start ${p.nextCls}`}>
                            <Ic d={p.nextIc} s={14} className="flex-none mt-0.5" />
                            <span>{p.next}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ) : null}

            {s.tab === "invited" ? (
              <section className={PANEL + " overflow-x-auto"} aria-label="Gói được mời thử">
                <table className="table">
                  <thead>
                    <tr><th className="pl-4">Gói</th><th>Đơn vị mời</th><th>Phiên bản</th><th>Mời ngày</th><th>Mời đến</th><th>Trạng thái</th><th className="pr-4"><span className="sr-only">Thao tác</span></th></tr>
                  </thead>
                  <tbody>
                    {INVITED.map((x) => (
                      <tr key={x.name}>
                        <td className="pl-4">
                          <span className="flex gap-2.5 items-center min-w-0">
                            <span className={TILE}><Ic d={D.book} s={16} /></span>
                            <span className="min-w-0"><b className="block font-medium text-strong">{x.name}</b><small className="block text-xs text-muted truncate">{x.by}</small></span>
                          </span>
                        </td>
                        <td>{x.from}</td>
                        <td className={NUM}>{x.ver}</td>
                        <td className={NUM}>{x.at}</td>
                        <td className={NUM}>{x.until}</td>
                        <td><span className="chip chip-plain">{x.st}</span></td>
                        <td className="pr-4">
                          <span className="flex gap-2 justify-end">
                            <button className="btn sm" type="button">Từ chối</button>
                            <Tip content="Chạy trên dữ liệu mẫu của gói, không đụng dữ liệu của Phòng Tổng hợp. Góp ý đến thẳng người bảo trì.">
                              <button className="btn sm" type="button"><Ic d={D.play} s={14} />Mở chạy thử</button>
                            </Tip>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ) : null}

            {s.tab === "reqs" ? (
              <section className={PANEL + " overflow-x-auto"} aria-label="Đề nghị loại mới">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-line">
                  <h3 className={H3}>Đề nghị gửi đội phát triển</h3>
                  <HelpTip>Gửi khi gói cần một loại bảng, trường, phần tử trang hay bước luồng chưa có.</HelpTip>
                  <span className="grow" />
                  <button className="btn sm" type="button" onClick={() => set({ dlg: "req" })}><Ic d={D.plus} s={14} />Gửi đề nghị loại mới</button>
                </div>
                <table className="table">
                  <thead>
                    <tr><th className="pl-4">Đề nghị</th><th>Cho gói</th><th>Trạng thái</th><th>Gửi ngày</th><th className="pr-4">Phản hồi của đội phát triển</th></tr>
                  </thead>
                  <tbody>
                    {s.reqs.map((r, i) => (
                      <tr key={r.name + i}>
                        <td className="pl-4">
                          <b className="block font-medium text-strong">{r.name}</b>
                          <small className="block text-xs text-muted">{r.why}</small>
                        </td>
                        <td className="whitespace-nowrap">{r.use}</td>
                        <td><span className={r.chip}>{r.st}</span></td>
                        <td className={NUM}>{r.at}</td>
                        <td className="pr-4 text-muted">{r.reply}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ) : null}
          </div>

          <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1.1fr)_minmax(0,0.8fr)] gap-4 items-stretch">
            <section className={PANEL + " p-4 flex flex-col gap-2"} aria-label="Việc cần làm">
              <div className="flex items-center gap-2">
                <h3 className={H3}>Việc cần làm</h3>
                <span className={`chip ${todoLeft ? "chip-warn" : "chip-ok"}`}>{todoLeft ? `${todoLeft} việc` : "Đã xong"}</span>
              </div>
              <ul className="list-none m-0 p-0 flex flex-col">
                {TODOS.map((t) => {
                  const done = !!s.done[t.id];
                  return (
                    <li key={t.id} className="flex gap-2.5 items-start py-2 border-t border-line first:border-t-0">
                      <button
                        className={`w-4 h-4 mt-px rounded-full border inline-flex items-center justify-center flex-none cursor-pointer p-0 ${done ? "bg-success border-success text-white" : "bg-white border-line-strong text-transparent hover:border-subtle"}`}
                        type="button" aria-pressed={done} aria-label={done ? "Bỏ đánh dấu xong" : "Đánh dấu xong"}
                        onClick={() => set({ done: { ...s.done, [t.id]: !done } })}
                      >
                        <Ic d={D.check} s={10} w={2.6} />
                      </button>
                      <span className="flex-1 min-w-0">
                        <span className={`block text-sm ${done ? "line-through text-muted" : "text-strong"}`}>{t.t}</span>
                        <span className="flex gap-3 items-center mt-0.5">
                          <small className={`text-xs flex gap-1 items-center ${t.tone === "err" && !done ? "text-error" : "text-muted"}`}><Ic d={t.ic} s={12} />{t.meta}</small>
                          <span className="grow" />
                          {!done ? <a className="text-xs font-medium no-underline hover:underline inline-flex items-center gap-0.5" href={t.href}>{t.act}<Ic d={D.arrow} s={12} w={2} /></a> : null}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className={PANEL + " p-4 flex flex-col gap-3"} aria-label="Quyền dựng của tôi">
              <div className="flex items-center gap-2">
                <h3 className={H3}>Quyền dựng của tôi</h3>
                <span className="chip chip-ok">Đang hiệu lực</span>
              </div>
              <ul className="list-none m-0 p-0 flex flex-col gap-2 text-sm">
                <li className="flex gap-2 items-start"><Ic d={D.key} s={14} className="text-muted flex-none mt-0.5" /><span>Do Nguyễn Văn An cấp ngày 15/10/2026</span></li>
                <li className="flex gap-2 items-start"><Ic d={D.unit} s={14} className="text-muted flex-none mt-0.5" /><span>Phạm vi: Phòng Tổng hợp và đơn vị con</span></li>
                <li className="flex gap-2 items-start"><Ic d={D.shield} s={14} className="text-muted flex-none mt-0.5" /><span>Tự phát hành tới tầng Chia sẻ có mời. Tầng Toàn công ty cần duyệt kho.</span></li>
              </ul>
              <div className="mt-auto pt-3 border-t border-line">
                <div className="grid grid-cols-4 gap-1">
                  {TIERS.map(([t, ok]) => (
                    <div key={t} className="flex flex-col gap-1 min-w-0">
                      <span className={`h-1 rounded-full ${ok ? "bg-success" : "bg-line-strong"}`} />
                      <span className={`text-xs leading-tight ${ok ? "text-success font-medium" : "text-muted"}`}>{t}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-4 mt-1.5 text-xs text-muted">
                  <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-success" />Tự phát hành</span>
                  <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-line-strong" />Cần duyệt kho</span>
                </div>
              </div>
            </section>

            <section className={PANEL + " p-4 flex flex-col gap-2"} aria-label="Hỗ trợ người dựng">
              <h3 className={H3}>Hỗ trợ người dựng</h3>
              <ul className="list-none -mx-2 m-0 p-0 flex flex-col">
                {[[D.book, "Hướng dẫn dựng gói", ""], [D.grid, "Mẫu khởi đầu", "6"], [D.people, "Kênh hỏi đáp của người dựng", ""]].map(([ic, t, n]) => (
                  <li key={t}>
                    <a className="flex gap-2.5 items-center px-2 min-h-8 py-1 rounded-md no-underline text-fg hover:bg-hover hover:text-strong text-sm" href="#" onClick={t === "Mẫu khởi đầu" ? (e) => { e.preventDefault(); set({ dlg: "tpl" }); } : undefined}>
                      <Ic d={ic} s={16} className="text-muted flex-none" />
                      <span className="flex-1 min-w-0">{t}{n ? <span className="text-muted"> ({n})</span> : null}</span>
                      <Ic d={D.arrow} s={14} className="text-faint flex-none" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>

      <Modal open={s.dlg === "blank"} title="Tạo gói từ đầu" onClose={close}
        footer={<><button className="btn" type="button" onClick={close}>Hủy</button><button className="btn primary" type="button" onClick={close}>Tạo và mở xưởng</button></>}>
        <div className="flex flex-col gap-3">
          <Field label="Tên gói" req hint="Chưa ai thấy gói cho tới khi bạn phát hành."><input className="input" placeholder="Tên ngắn, nói gói làm gì" /></Field>
          <Field label="Chủ gói"><input className="input" readOnly value="Phòng Tổng hợp" /></Field>
        </div>
      </Modal>

      <Modal open={s.dlg === "tpl"} title="Tạo gói từ mẫu khởi đầu" width={600} onClose={close}
        footer={<><button className="btn" type="button" onClick={close}>Hủy</button><button className="btn primary" type="button" onClick={close}>Dùng mẫu này</button></>}>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Mẫu khởi đầu">
          {TEMPLATES.map((t) => {
            const on = s.tpl === t.id;
            return (
              <button key={t.id} type="button" role="radio" aria-checked={on} onClick={() => set({ tpl: t.id })}
                className={`flex gap-2.5 items-start text-left p-3 rounded-lg border cursor-pointer ${on ? "border-primary bg-primary-50" : "border-line bg-white hover:border-line-strong"}`}>
                <span className={`w-4 h-4 mt-px rounded-full border flex-none ${on ? "border-primary border-[5px]" : "border-line-strong bg-white"}`} />
                <span><b className="block text-sm font-medium text-strong">{t.t}</b><small className="block text-xs text-muted mt-0.5">{t.d}</small></span>
              </button>
            );
          })}
        </div>
      </Modal>

      <Modal open={s.dlg === "req"} title="Gửi đề nghị loại mới" onClose={close}
        footer={<><span className="mr-auto self-center text-xs text-muted">Đội phát triển trả lời trong 10 ngày làm việc</span><button className="btn" type="button" onClick={close}>Hủy</button><button className="btn primary" type="button" disabled={!s.rq.name.trim()} onClick={sendReq}>Gửi đề nghị</button></>}>
        <div className="flex flex-col gap-3">
          <Field label="Loại cần thêm" req>
            <input className="input" placeholder="Phần tử trang, kiểu trường, bước luồng…" value={s.rq.name} onChange={(e) => set({ rq: { ...s.rq, name: e.target.value } })} />
          </Field>
          <Field label="Dùng để làm gì">
            <textarea className="input" rows={3} placeholder="Việc người dùng cần làm mà loại có sẵn chưa làm được" value={s.rq.why} onChange={(e) => set({ rq: { ...s.rq, why: e.target.value } })} />
          </Field>
          <Field label="Cho gói">
            <select className="input" value={s.rq.use} onChange={(e) => set({ rq: { ...s.rq, use: e.target.value } })}>
              {PACKS.map((p) => <option key={p.id}>{p.name}</option>)}
            </select>
          </Field>
        </div>
      </Modal>

      {s.toast ? <Toast onDone={() => set({ toast: "" })}>{s.toast}</Toast> : null}

      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <Ic d={D.chat} />
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
