import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { gvNav, WHO } from "../shared/nav.js";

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
  { n: "3", t: "gói đang dựng hoặc bảo trì" },
  { n: "40", t: "đơn vị đang dùng" },
  { n: "2.828", t: "lượt chạy luồng 7 ngày" },
  { n: "3", t: "lỗi 7 ngày", cls: "text-error", href: "#/PackHealth?view=owner" },
  { n: "2", t: "phản hồi chưa trả lời", cls: "text-warning" },
];

const PACKS = [
  {
    id: "meal", name: "Đăng ký suất ăn", desc: "Suất ăn trưa theo ngày", ic: D.meal, tier: "invite", href: "#/MakerStudio",
    ver: "0.9.2 đang chạy", ver2: "1.0.0 chờ duyệt kho", ver2Cls: "text-warning",
    maint: ["Phạm Thu Hà", "Lê Minh Tâm"], units: "2 đơn vị", people: "76 người", err: 0, fb: 2, fbOpen: 1,
    next: "Chờ duyệt kho từ 03/12 · hạn 08/12", nextIc: D.wait, nextCls: "text-warning",
  },
  {
    id: "att", name: "Theo dõi chấm công", desc: "Chấm công theo phòng", ic: D.clock, tier: "company",
    ver: "1.0.2", ver2: "tự duyệt 28/11", ver2Cls: "text-muted",
    maint: ["Phạm Thu Hà", "Lê Minh Tâm"], units: "38 đơn vị", people: "1.180 người", err: 3, fb: 4, fbOpen: 1,
    next: "Luồng Nhắc chấm công lỗi 3 lần ngày 04/12", nextIc: D.alert, nextCls: "text-error",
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

// Lớp dùng chung của màn
const STAT = "border border-line rounded-xl bg-white py-2.5 px-3.5 flex flex-col gap-0.5 no-underline";
const COLS = "grid grid-cols-[minmax(0,1.1fr)_108px_128px_96px_88px_74px_96px_minmax(0,1fr)] gap-3 items-center px-5";
const TH = COLS + " py-2.5 text-[12.5px] font-medium text-muted bg-[#fbfbfc]";
const SEC = "border border-line rounded-2xl bg-white [box-shadow:var(--shadow-card)]";
const CARD = SEC + " p-4.5 flex flex-col gap-3";
const H3 = "m-0 text-[15px] font-semibold text-strong";
const NUM = "tabular-nums";

function Dialog({ title, wide, children, onClose }) {
  return (
    <div className="dlg-backdrop" onClick={onClose}>
      <div className={`dlg ${wide ? "w-[600px] max-w-full" : ""}`} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3">
          <h3 className="flex-1">{title}</h3>
          <button className="btn ghost sm px-1.5 -mr-1.5 -mt-1" type="button" aria-label="Đóng" onClick={onClose}><Ic d={D.x} s={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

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
  const [s, set] = useMergeState({ tab: "mine", menu: false, dlg: null, done: {}, tpl: "daily", reqs: REQS0, rq: { name: "", why: "", use: "Sổ trực lễ tân" } });
  const go = (href) => { location.hash = href; };
  const todoLeft = TODOS.filter((t) => !s.done[t.id]).length;
  const tabs = [
    ["mine", "Đang dựng và bảo trì", PACKS.length],
    ["invited", "Được mời thử", INVITED.length],
    ["reqs", "Đề nghị loại mới", s.reqs.length],
  ];
  const openCreate = (k) => set({ menu: false, dlg: k });
  const sendReq = () => {
    if (!s.rq.name.trim()) return;
    set({ reqs: [{ name: s.rq.name.trim(), use: s.rq.use, why: s.rq.why.trim() || "–", st: "Đã gửi", chip: "chip chip-info", at: "05/12", reply: "Chưa có phản hồi" }, ...s.reqs], rq: { name: "", why: "", use: "Sổ trực lễ tân" }, dlg: null, tab: "reqs" });
  };

  return (
    <Shell nav={gvNav("mine", "cv", { maker: true })} who={WHO.ha} badge="chip">
      <main className="content">
        <div className="page gap-4.5">
          <header className="page-head">
            <div>
              <p className="eyebrow">Dựng gói › Gói của tôi</p>
              <h1>Gói của tôi</h1>
              <p className="sub">Gói bạn dựng hoặc bảo trì, tầng phát hành và tình trạng dùng.</p>
            </div>
            <span className="grow" />
            <a className="btn no-underline text-fg hover:text-fg" href="#/MakerPackage">
              <Ic d={D.pkg} />
              Đóng gói từ có sẵn
            </a>
            <div className="relative">
              <button className="btn primary pr-3" type="button" aria-haspopup="menu" aria-expanded={s.menu} onClick={() => set({ menu: !s.menu })}>
                <Ic d={D.plus} />
                Tạo gói
                <span className="w-px h-4.5 bg-white/30 ml-1" />
                <Ic d={D.down} s={16} w={2} />
              </button>
              {s.menu ? (
                <div className="sel-pop left-auto right-0 w-[340px] top-[calc(100%+6px)]" role="menu">
                  <button className="sel-opt w-full border-0 bg-transparent hover:bg-hover [font:inherit] text-left items-start justify-start gap-3 py-2.5" type="button" role="menuitem" onClick={() => openCreate("blank")}>
                    <span className="w-8 h-8 rounded-lg bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.plus} s={16} /></span>
                    <span><b className="block font-semibold text-strong text-[13.5px]">Từ đầu</b><small className="text-[12px]">Không gian trống, bảng thử trong kobo_dev</small></span>
                  </button>
                  <button className="sel-opt w-full border-0 bg-transparent hover:bg-hover [font:inherit] text-left items-start justify-start gap-3 py-2.5" type="button" role="menuitem" onClick={() => openCreate("tpl")}>
                    <span className="w-8 h-8 rounded-lg bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.grid} s={16} /></span>
                    <span><b className="block font-semibold text-strong text-[13.5px]">Từ mẫu khởi đầu</b><small className="text-[12px]">6 mẫu có sẵn bảng, biểu mẫu, trang và luồng</small></span>
                  </button>
                </div>
              ) : null}
            </div>
          </header>

          <div className="grid grid-cols-5 gap-3">
            {STATS.map((x) => {
              const body = (<><b className={`text-[22px] leading-[1.2] font-bold text-strong ${NUM} ${x.cls || ""}`}>{x.n}</b><small className="text-[12.5px] text-muted">{x.t}</small></>);
              return x.href
                ? <a key={x.t} className={`${STAT} hover:border-error-line`} href={x.href}>{body}</a>
                : <div key={x.t} className={STAT}>{body}</div>;
            })}
          </div>

          <div className="tabs" role="tablist" aria-label="Gói của tôi">
            {tabs.map(([k, label, n]) => (
              <button key={k} className={s.tab === k ? "on" : ""} type="button" role="tab" aria-selected={s.tab === k} onClick={() => set({ tab: k })}>
                {label}
                <span className={`ml-1.5 inline-flex min-w-5 h-5 px-1.5 items-center justify-center rounded-full text-[11.5px] font-semibold ${s.tab === k ? "bg-strong text-white" : "bg-[#eceef2] text-muted"}`}>{n}</span>
              </button>
            ))}
          </div>

          {s.tab === "mine" ? (
            <section className={SEC + " overflow-hidden"} role="table" aria-label="Gói đang dựng và bảo trì">
              <div className={TH} role="row">
                <span>Gói</span><span>Tầng</span><span>Phiên bản</span><span>Người bảo trì</span><span>Đơn vị dùng</span><span>Lỗi 7 ngày</span><span>Phản hồi</span><span>Việc tiếp theo</span>
              </div>
              {PACKS.map((p) => (
                <div key={p.id} role="row" className={`${COLS} py-3.5 border-t border-t-line text-[13.5px] ${p.href ? "cursor-pointer hover:bg-[#f8f9fb]" : ""}`} onClick={p.href ? () => go(p.href) : undefined}>
                  <span className="flex gap-2.5 items-center min-w-0">
                    <span className="w-8.5 h-8.5 rounded-[10px] bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={p.ic} /></span>
                    <span className="min-w-0">
                      {p.href
                        ? <a className="block font-semibold text-[14px] text-strong no-underline hover:text-primary hover:underline leading-[1.3]" href={p.href} onClick={(e) => e.stopPropagation()}>{p.name}</a>
                        : <b className="block font-semibold text-[14px] text-strong leading-[1.3]">{p.name}</b>}
                      <small className="text-[12px] truncate">{p.desc}</small>
                    </span>
                  </span>
                  <span><span className={TIER[p.tier].c}>{TIER[p.tier].t}</span></span>
                  <span className="leading-[1.35]">
                    <span className="block text-strong font-medium">{p.ver}</span>
                    {p.ver2 ? <small className={`text-[12px] ${p.ver2Cls}`}>{p.ver2}</small> : null}
                  </span>
                  <span className="leading-[1.35]">
                    {p.maint.map((m) => <span key={m} className="block whitespace-nowrap">{m}</span>)}
                  </span>
                  <span className="leading-[1.35]">
                    {p.unitsPre ? <small className="text-[12px]">{p.unitsPre}</small> : null}
                    <span className={`block ${NUM}`}>{p.units}</span>
                    {p.people ? <small className={`text-[12px] ${NUM}`}>{p.people}</small> : null}
                  </span>
                  <span>
                    {p.err === null
                      ? <span className="text-muted">–</span>
                      : p.err > 0
                        ? <a className={`chip chip-err no-underline hover:underline ${NUM} text-[12.5px] font-semibold`} href="#/PackHealth?view=owner" onClick={(e) => e.stopPropagation()} title="Mở Sức khỏe gói">{p.err} lỗi</a>
                        : <a className={`text-fg no-underline hover:underline ${NUM}`} href="#/PackHealth?view=owner" onClick={(e) => e.stopPropagation()} title="Mở Sức khỏe gói">0</a>}
                  </span>
                  <span className="leading-[1.35]">
                    <span className={`block ${NUM}`}>{p.fb}</span>
                    {p.fbOpen ? <small className="text-[12px] text-warning">{p.fbOpen} chưa trả lời</small> : null}
                  </span>
                  <span className={`flex gap-1.5 items-start leading-[1.4] ${p.nextCls}`}>
                    <Ic d={p.nextIc} s={15} className="flex-none mt-0.5" />
                    <span className="text-[13px]">{p.next}</span>
                  </span>
                </div>
              ))}
            </section>
          ) : null}

          {s.tab === "invited" ? (
            <section className={SEC + " overflow-hidden"} aria-label="Gói được mời thử">
              <div className="grid grid-cols-[minmax(0,1.6fr)_150px_110px_150px_140px_auto] gap-3 items-center px-5 py-2.5 text-[12.5px] font-medium text-muted bg-[#fbfbfc]">
                <span>Gói</span><span>Đơn vị mời</span><span>Phiên bản</span><span>Mời ngày</span><span>Trạng thái</span><span className="w-[214px]" />
              </div>
              {INVITED.map((x) => (
                <div key={x.name} className="grid grid-cols-[minmax(0,1.6fr)_150px_110px_150px_140px_auto] gap-3 items-center px-5 py-3.5 border-t border-t-line text-[13.5px]">
                  <span className="flex gap-2.5 items-center min-w-0">
                    <span className="w-8.5 h-8.5 rounded-[10px] bg-[#e8edf8] text-primary inline-flex items-center justify-center flex-none"><Ic d={D.book} /></span>
                    <span className="min-w-0"><b className="block font-semibold text-[14px] text-strong">{x.name}</b><small className="text-[12px] truncate">{x.by}</small></span>
                  </span>
                  <span>{x.from}</span>
                  <span className={`text-strong font-medium ${NUM}`}>{x.ver}</span>
                  <span className="leading-[1.35]"><span className="block">{x.at}</span><small className="text-[12px]">mời đến {x.until}</small></span>
                  <span><span className="chip chip-plain">{x.st}</span></span>
                  <span className="flex gap-2 justify-end w-[214px]">
                    <button className="btn sm" type="button">Từ chối</button>
                    <button className="btn sm primary" type="button"><Ic d={D.play} s={14} />Mở chạy thử</button>
                  </span>
                </div>
              ))}
              <p className="small muted m-0 px-5 py-3 border-t border-t-line bg-[#fbfbfc]">Chạy thử trên dữ liệu mẫu của gói, không đụng dữ liệu của Phòng Tổng hợp. Góp ý của bạn đến thẳng người bảo trì.</p>
            </section>
          ) : null}

          {s.tab === "reqs" ? (
            <section className={SEC + " overflow-hidden"} aria-label="Đề nghị loại mới">
              <div className="flex items-center gap-3 px-5 py-3.5 border-b border-b-line">
                <div className="flex-1 min-w-0">
                  <b className="block text-[14.5px] text-strong">Đề nghị gửi đội phát triển</b>
                  <small className="text-[12.5px]">Khi gói cần một loại bảng, trường, phần tử trang hay bước luồng chưa có.</small>
                </div>
                <button className="btn sm primary" type="button" onClick={() => set({ dlg: "req" })}><Ic d={D.plus} s={15} />Gửi đề nghị loại mới</button>
              </div>
              <div className="grid grid-cols-[minmax(0,1.5fr)_160px_130px_90px_minmax(0,1.2fr)] gap-3 items-center px-5 py-2.5 text-[12.5px] font-medium text-muted bg-[#fbfbfc]">
                <span>Đề nghị</span><span>Cho gói</span><span>Trạng thái</span><span>Gửi ngày</span><span>Phản hồi của đội phát triển</span>
              </div>
              {s.reqs.map((r, i) => (
                <div key={r.name + i} className="grid grid-cols-[minmax(0,1.5fr)_160px_130px_90px_minmax(0,1.2fr)] gap-3 items-center px-5 py-3.5 border-t border-t-line text-[13.5px]">
                  <span className="flex gap-2.5 items-center min-w-0">
                    <span className="w-8.5 h-8.5 rounded-[10px] bg-warning-bg text-warning inline-flex items-center justify-center flex-none"><Ic d={D.bulb} /></span>
                    <span className="min-w-0"><b className="block font-semibold text-[14px] text-strong">{r.name}</b><small className="text-[12px] truncate">{r.why}</small></span>
                  </span>
                  <span>{r.use}</span>
                  <span><span className={r.chip}>{r.st}</span></span>
                  <span className={NUM}>{r.at}</span>
                  <span className="text-[13px] text-muted">{r.reply}</span>
                </div>
              ))}
            </section>
          ) : null}

          <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,0.9fr)] gap-4 items-stretch">
            <section className={CARD} aria-label="Việc cần làm">
              <div className="flex items-center gap-2">
                <h3 className={H3}>Việc cần làm</h3>
                <span className={`chip ${todoLeft ? "chip-warn" : "chip-ok"}`}>{todoLeft ? `${todoLeft} việc` : "Đã xong"}</span>
              </div>
              <ul className="list-none m-0 p-0 flex flex-col">
                {TODOS.map((t) => {
                  const done = !!s.done[t.id];
                  return (
                    <li key={t.id} className="flex gap-3 items-start py-2.5 border-t border-t-line first:border-t-0 first:pt-0.5">
                      <button
                        className={`w-5 h-5 mt-0.5 rounded-full border-[1.5px] inline-flex items-center justify-center flex-none cursor-pointer p-0 ${done ? "bg-success border-success text-white" : "bg-white border-line-strong text-transparent hover:border-[#c3c8d1]"}`}
                        type="button" aria-pressed={done} aria-label={done ? "Bỏ đánh dấu xong" : "Đánh dấu xong"}
                        onClick={() => set({ done: { ...s.done, [t.id]: !done } })}
                      >
                        <Ic d={D.check} s={12} w={2.6} />
                      </button>
                      <span className="flex-1 min-w-0">
                        <span className={`block text-[13.5px] leading-[1.4] ${done ? "line-through text-muted" : "text-strong font-medium"}`}>{t.t}</span>
                        <span className="flex gap-3 items-center mt-0.5">
                          <small className={`text-[12px] flex gap-1 items-center ${t.tone === "err" && !done ? "text-error" : ""}`}><Ic d={t.ic} s={12} />{t.meta}</small>
                          <span className="grow" />
                          {!done ? <a className="text-[12.5px] font-medium no-underline hover:underline inline-flex items-center gap-0.5" href={t.href}>{t.act}<Ic d={D.arrow} s={13} w={2} /></a> : null}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className={CARD} aria-label="Quyền dựng của tôi">
              <div className="flex items-center gap-2">
                <h3 className={H3}>Quyền dựng của tôi</h3>
                <span className="chip chip-ok">Đang hiệu lực</span>
              </div>
              <ul className="list-none m-0 p-0 flex flex-col gap-2.5 text-[13.5px]">
                <li className="flex gap-2.5 items-start"><Ic d={D.key} s={16} className="text-muted flex-none mt-0.5" /><span>Do Nguyễn Văn An cấp ngày 15/10/2026</span></li>
                <li className="flex gap-2.5 items-start"><Ic d={D.unit} s={16} className="text-muted flex-none mt-0.5" /><span>Phạm vi: Phòng Tổng hợp và đơn vị con</span></li>
                <li className="flex gap-2.5 items-start"><Ic d={D.shield} s={16} className="text-muted flex-none mt-0.5" /><span>Tự phát hành tới tầng Chia sẻ có mời. Tầng Toàn công ty cần duyệt kho.</span></li>
              </ul>
              <div className="mt-0.5">
                <div className="grid grid-cols-[1fr_1.2fr_1fr_0.9fr] gap-1">
                  {[["Trong đơn vị", 1], ["Chia sẻ có mời", 1], ["Toàn công ty", 0], ["Chính thức", 0]].map(([t, ok]) => (
                    <div key={t} className="flex flex-col gap-1.5">
                      <span className={`h-1.5 rounded-full ${ok ? "bg-success" : "bg-[#e3e6eb]"}`} />
                      <span className={`text-[11px] leading-[1.3] whitespace-nowrap ${ok ? "text-success font-medium" : "text-muted"}`}>{t}</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-4 mt-2 text-[11.5px] text-muted">
                  <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-success" />Tự phát hành</span>
                  <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-[#d4d8df]" />Cần duyệt kho</span>
                </div>
              </div>
            </section>

            <section className={CARD} aria-label="Hỗ trợ người dựng">
              <h3 className={H3}>Hỗ trợ người dựng</h3>
              <ul className="list-none m-0 -mx-2 p-0 flex flex-col">
                {[[D.book, "Hướng dẫn dựng gói", ""], [D.grid, "Mẫu khởi đầu", "6"], [D.people, "Kênh hỏi đáp của người dựng", ""]].map(([ic, t, n]) => (
                  <li key={t}>
                    <a className="flex gap-2.5 items-center px-2 py-2 rounded-[10px] no-underline text-fg hover:bg-hover text-[13.5px]" href="#" onClick={t === "Mẫu khởi đầu" ? (e) => { e.preventDefault(); set({ dlg: "tpl" }); } : undefined}>
                      <span className="w-7.5 h-7.5 rounded-lg bg-bg text-muted inline-flex items-center justify-center flex-none"><Ic d={ic} s={16} /></span>
                      <span className="flex-1 min-w-0">{t}{n ? <span className="text-muted"> ({n})</span> : null}</span>
                      <Ic d={D.arrow} s={15} className="text-muted flex-none" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>

      {s.dlg === "blank" ? (
        <Dialog title="Tạo gói từ đầu" onClose={() => set({ dlg: null })}>
          <p>Gói mới có không gian dựng riêng với bảng thử trong kobo_dev. Chưa ai thấy gói cho tới khi bạn phát hành.</p>
          <div className="flex flex-col gap-3 mt-1">
            <Field label="Tên gói" req><input className="input" placeholder="Tên ngắn, nói gói làm gì" aria-label="Tên gói" /></Field>
            <Field label="Chủ gói"><input className="input" readOnly value="Phòng Tổng hợp" aria-label="Chủ gói" /></Field>
          </div>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" onClick={() => set({ dlg: null })}>Tạo và mở xưởng</button>
          </div>
        </Dialog>
      ) : null}

      {s.dlg === "tpl" ? (
        <Dialog title="Tạo gói từ mẫu khởi đầu" wide onClose={() => set({ dlg: null })}>
          <p>Chọn một mẫu. Mẫu chép vào không gian dựng mới, bạn đổi tên và sửa tùy ý.</p>
          <div className="grid grid-cols-2 gap-2 mt-1" role="radiogroup" aria-label="Mẫu khởi đầu">
            {TEMPLATES.map((t) => {
              const on = s.tpl === t.id;
              return (
                <button key={t.id} type="button" role="radio" aria-checked={on} onClick={() => set({ tpl: t.id })}
                  className={`flex gap-2.5 items-start text-left p-3 rounded-xl border cursor-pointer [font:inherit] ${on ? "border-primary bg-[#f2f5fc]" : "border-line-strong bg-white hover:border-[#c3c8d1]"}`}>
                  <span className={`w-4 h-4 mt-0.5 rounded-full border-[1.5px] flex-none ${on ? "border-primary [box-shadow:inset_0_0_0_3px_#fff] bg-primary" : "border-[#c3c8d1] bg-white"}`} />
                  <span><b className="block text-[13.5px] font-semibold text-strong">{t.t}</b><small className="text-[12px] leading-[1.4] mt-0.5">{t.d}</small></span>
                </button>
              );
            })}
          </div>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" onClick={() => set({ dlg: null })}>Dùng mẫu này</button>
          </div>
        </Dialog>
      ) : null}

      {s.dlg === "req" ? (
        <Dialog title="Gửi đề nghị loại mới" onClose={() => set({ dlg: null })}>
          <p>Đội phát triển xem đề nghị, trả lời trong 10 ngày làm việc. Theo dõi ở thẻ Đề nghị loại mới.</p>
          <div className="flex flex-col gap-3 mt-1">
            <Field label="Loại cần thêm" req>
              <input className="input" aria-label="Loại cần thêm" placeholder="Phần tử trang, kiểu trường, bước luồng…" value={s.rq.name} onChange={(e) => set({ rq: { ...s.rq, name: e.target.value } })} />
            </Field>
            <Field label="Dùng để làm gì">
              <textarea className="input" rows={3} aria-label="Dùng để làm gì" placeholder="Việc người dùng cần làm mà loại có sẵn chưa làm được" value={s.rq.why} onChange={(e) => set({ rq: { ...s.rq, why: e.target.value } })} />
            </Field>
            <Field label="Cho gói">
              <select className="input" aria-label="Cho gói" value={s.rq.use} onChange={(e) => set({ rq: { ...s.rq, use: e.target.value } })}>
                {PACKS.map((p) => <option key={p.id}>{p.name}</option>)}
              </select>
            </Field>
          </div>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" disabled={!s.rq.name.trim()} onClick={sendReq}>Gửi đề nghị</button>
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
