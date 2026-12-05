import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { gvNav, WHO } from "../shared/nav.js";

/* 7d · Kiểm tra và gửi lên kho: Phạm Thu Hà gửi bản 1.0.0 của gói Đăng ký suất ăn. */

const D = {
  check: "M5 12.5 10 17l9-10",
  alert: "M12 3 2 20h20zM12 10v4M12 17h.01",
  x: "M6 6l12 12M18 6 6 18",
  refresh: "M20 11a8 8 0 0 0-14.9-3.9M4 4v4h4M4 13a8 8 0 0 0 14.9 3.9M20 20v-4h-4",
  pencil: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  store: "M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6",
  shield: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z",
  shuffle: "M4 7h11l-3-3M20 17H9l3 3M15 7l5 0M4 17h5",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4z",
  undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  play: "M7 4.5v15l12-7.5z",
  chat: "M4 5h16v11H8l-4 4z",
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

/* Phiếu kiểm: 12 mục, 11 đạt, 1 cảnh báo. Mục Kịch bản thử gồm 2 kịch bản. */
const GROUPS = [
  { t: "Luật D3, D4", items: [
    { st: "ok", t: "Không gửi hay duyệt hồ sơ thay người", d: "Không có bước gửi hay duyệt hồ sơ" },
    { st: "ok", t: "Không ghi vào nguồn ngoài", d: "Chỉ ghi vào bảng Suất ăn, Thực đơn của gói" },
    { st: "ok", t: "Chỉ gọi máy chủ đã khai", d: <>1 máy chủ: <Code>zalo_gateway</Code></> },
    { st: "ok", t: "Không chạy mã", d: "Không có bước chạy mã" },
  ] },
  { t: "Quyền", items: [
    { st: "ok", t: "Mọi truy cập ra ngoài gói có trong quyền xin", d: "5 quyền" },
    { st: "ok", t: "Trường nhạy cảm đã đánh dấu", d: "Không có trường nhạy cảm" },
  ] },
  { t: "Chi phí", items: [
    { st: "ok", t: "Công thức không lồng quá sâu", d: "Sâu nhất 2 / 8" },
    { st: "ok", t: "Luồng trong giới hạn", d: "2 luồng, ước tính 44 lượt mỗi ngày mỗi đơn vị" },
    { st: "warn", t: "Truy vấn có chỉ mục", d: "Bộ lọc theo Ngày ở trang Suất ăn hôm nay chưa có chỉ mục. Máy tạo chỉ mục khi cài." },
  ] },
  { t: "Phụ thuộc", items: [
    { st: "ok", t: "Gói cần có trong kho, đúng phiên bản", d: "Không cần gói nào" },
    { st: "ok", t: "Tên không trùng", d: "Không trùng tên hay mã gói nào trong kho" },
  ] },
  { t: "Kịch bản thử", items: [
    { st: "ok", t: "Kịch bản thử chạy đạt", d: "2 kịch bản trên 40 dòng dữ liệu mẫu", subs: [["Đăng ký rồi chốt danh sách", "Đạt · 12 bước"], ["Hủy suất sau giờ chốt bị chặn", "Đạt · 4 bước"]] },
  ] },
];
const ST = {
  ok: { ic: D.check, cls: "bg-success-bg text-success", label: "Đạt", txt: "text-success" },
  warn: { ic: D.alert, cls: "bg-warning-bg text-warning", label: "Cảnh báo", txt: "text-warning" },
  err: { ic: D.x, cls: "bg-error-bg text-error", label: "Lỗi", txt: "text-error" },
};

/* Tầng phát hành */
const TIERS = [
  { k: "unit", t: "Trong đơn vị", cond: ["Phòng Tổng hợp và đơn vị con", "Quản trị đơn vị bật"] },
  { k: "invite", t: "Chia sẻ có mời", cond: ["Đơn vị được mời đồng ý cài"], now: "Đang ở tầng này · 0.9.2" },
  { k: "company", t: "Toàn công ty", cond: ["Mọi đơn vị", "Ở thẻ Gói đơn vị chia sẻ"], tag: "Cần duyệt kho" },
  { k: "official", t: "Chính thức", cond: ["Cần đội CNTT nhận bảo trì"], locked: true },
];
const COND = {
  unit: [
    ["check", "Kiểm tự động không có lỗi"],
    ["ok", "Bạn có quyền dựng trên Phòng Tổng hợp"],
    ["info", "Quản trị đơn vị bật gói cho từng đơn vị con"],
  ],
  invite: [
    ["check", "Kiểm tự động không có lỗi"],
    ["ok", "Quyền dựng của bạn cho tự phát hành tới tầng này"],
    ["info", "Phòng Kỹ thuật đang dùng 0.9.2, nhận lời mời cập nhật"],
  ],
  company: [
    ["check", "Kiểm tự động không có lỗi"],
    ["ok", "Có 2 người bảo trì: Phạm Thu Hà, Lê Minh Tâm"],
    ["wait", "Qua duyệt kho trước khi lên thẻ Gói đơn vị chia sẻ"],
  ],
};
const ALL_CHECKS = GROUPS.flatMap((g) => g.items);
const N = { ok: 0, warn: 0, err: 0 };
ALL_CHECKS.forEach((it) => { N[it.st] += 1; });
const COND_IC = { ok: [D.check, "text-success"], bad: [D.x, "text-error"], info: [D.info, "text-muted"], wait: [D.clock, "text-warning"] };

const LOG0 = "Món chọn từ Thực đơn tuần thay vì gõ tay.\nGửi danh sách cho bếp qua Zalo lúc chốt.\nThêm trang Thực đơn tuần.";

// Lớp dùng chung
const SEC = "border border-line rounded-2xl bg-white [box-shadow:var(--shadow-card)]";
const CARD = SEC + " p-5 flex flex-col gap-4 min-w-0";
const H3 = "m-0 text-[15px] font-semibold text-strong";
const H4 = "m-0 text-[13.5px] font-semibold text-strong";
const BOXL = "list-none m-0 p-0 border border-line rounded-xl overflow-hidden";
const ICB = "w-8 h-8 rounded-lg inline-flex items-center justify-center flex-none";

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

export default function MakerSubmit() {
  const init = { tier: "company", log: LOG0, sent: false, back: false, run: null, at: "03/12 10:14", dlg: null, offReq: false, offWhy: "" };
  const [s, set] = useMergeState(init);

  const review = s.tier === "company";
  const tierName = TIERS.find((t) => t.k === s.tier).t;
  const running = !!s.run;
  const locked = s.sent;
  const logOk = !!s.log.trim();
  const blocked = N.err > 0;
  const rerun = () => {
    set({ run: 1 });
    setTimeout(() => set({ run: 2 }), 900);
    setTimeout(() => set({ run: null, at: "03/12 10:18" }), 1800);
  };
  const submit = () => set({ sent: true, back: false });
  const withdraw = () => set({ sent: false, back: true });

  return (
    <Shell nav={gvNav("mine", "cv", { maker: true })} who={WHO.ha} badge="chip">
      <main className="content">
        <div className="page gap-4.5 pb-20">
          <header className="page-head items-start">
            <div className="min-w-0">
              <p className="eyebrow">Dựng gói › <a className="text-muted no-underline hover:underline" href="#/MakerPacks">Gói của tôi</a> › <a className="text-muted no-underline hover:underline" href="#/MakerStudio">Đăng ký suất ăn</a> › Kiểm tra và gửi</p>
              <h1 className="flex gap-2.5 items-center flex-wrap">
                Kiểm tra và gửi lên kho
                <span className="chip chip-warn text-[12px]">1.0.0 · bản lớn</span>
                {s.sent ? (review ? <span className="chip chip-info text-[12px]">Chờ duyệt kho</span> : <span className="chip chip-ok text-[12px]">Đã phát hành · {tierName}</span>) : null}
              </h1>
              <p className="sub mt-0.5">Gói Đăng ký suất ăn · đang chạy 0.9.2 ở tầng Chia sẻ có mời.</p>
            </div>
            <span className="grow" />
            <div className="flex gap-2.5 items-center mt-4">
              <a className="btn no-underline text-fg hover:text-fg" href="#/MakerStudio"><Ic d={D.pencil} s={16} />Mở xưởng để sửa</a>
              <button className="btn" type="button" disabled={running || locked} onClick={rerun}>
                {running ? <span className="spinner w-4 h-4" /> : <Ic d={D.refresh} s={16} />}{running ? "Đang kiểm…" : "Chạy lại kiểm tra"}
              </button>
            </div>
          </header>

          <div className="grid grid-cols-[minmax(0,1.06fr)_minmax(0,1fr)] gap-4 items-start">
            {/* Cột trái: phiếu kiểm */}
            <section className={CARD} aria-label="Phiếu kiểm tự động">
              <div className="flex items-center gap-2">
                <h3 className={H3 + " flex-1"}>Phiếu kiểm tự động</h3>
                {running ? <span className="chip chip-info"><span className="spinner w-3 h-3" />Đang kiểm</span> : blocked ? <span className="chip chip-err"><Ic d={D.x} s={12} w={2.4} />{N.err} lỗi</span> : <span className="chip chip-ok"><Ic d={D.check} s={12} w={2.4} />Không có lỗi</span>}
              </div>

              {running ? (
                <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-[#f5f8fe] border border-[#d6e0f5]">
                  <div className="flex items-center gap-2 text-[13px]">
                    <span className="spinner w-3.5 h-3.5 text-primary" />
                    <b className="font-medium text-strong">Đang chạy kịch bản thử {s.run}/2</b>
                    <span className="grow" />
                    <span className="text-muted tabular-nums">{s.run === 1 ? "Đăng ký rồi chốt danh sách" : "Hủy suất sau giờ chốt bị chặn"}</span>
                  </div>
                  <span className="h-1.5 rounded-full bg-[#dfe6f5] overflow-hidden"><span className="block h-full bg-primary rounded-full transition-[width] duration-700" style={{ width: s.run === 1 ? "62%" : "88%" }} /></span>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 p-3.5 rounded-xl bg-[#fbfbfc] border border-line">
                  <div className="flex items-center gap-4 text-[13px] flex-wrap">
                    <span className="text-muted">Chạy lúc <span className="tabular-nums text-fg">{s.at}</span></span>
                    <span className="grow" />
                    <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-success" /><b className="font-semibold text-strong tabular-nums">{N.ok}</b> đạt</span>
                    <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-[#f2a600]" /><b className="font-semibold text-strong tabular-nums">{N.warn}</b> cảnh báo</span>
                    <span className="inline-flex gap-1.5 items-center"><i className={`inline-block w-2 h-2 rounded-full ${N.err ? "bg-error" : "bg-[#d4d8df]"}`} /><b className="font-semibold text-strong tabular-nums">{N.err}</b> lỗi</span>
                  </div>
                  <div className="flex gap-0.5 h-2 rounded-full overflow-hidden" role="img" aria-label={`${N.ok} đạt, ${N.warn} cảnh báo, ${N.err} lỗi`}>
                    <span className="block h-full bg-success" style={{ width: `${(N.ok / ALL_CHECKS.length) * 100}%` }} />
                    <span className="block h-full bg-[#f2a600]" style={{ width: `${(N.warn / ALL_CHECKS.length) * 100}%` }} />
                    {N.err ? <span className="block h-full bg-error" style={{ width: `${(N.err / ALL_CHECKS.length) * 100}%` }} /> : null}
                  </div>
                </div>
              )}

              <div className={`flex flex-col gap-3 ${running ? "opacity-55" : ""}`}>
                {GROUPS.map((g) => {
                  const ok = g.items.filter((it) => it.st === "ok").length;
                  return (
                    <div key={g.t} className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 px-0.5">
                        <h4 className={H4 + " flex-1"}>{g.t}</h4>
                        <span className={`text-[12px] tabular-nums ${ok === g.items.length ? "text-muted" : g.items.some((it) => it.st === "err") ? "text-error font-medium" : "text-warning font-medium"}`}>{ok}/{g.items.length} đạt</span>
                      </div>
                      <ul className={BOXL}>
                        {g.items.map((it) => {
                          const st = ST[it.st];
                          return (
                            <li key={it.t} className={`flex gap-3 items-start px-3.5 py-2 border-t border-t-line first:border-t-0 ${it.st === "warn" ? "bg-warning-bg" : it.st === "err" ? "bg-error-bg" : ""}`}>
                              <span className={`w-5.5 h-5.5 mt-px rounded-full inline-flex items-center justify-center flex-none ${st.cls} ${it.st === "ok" ? "" : "bg-white"}`}><Ic d={st.ic} s={12} w={2.4} /></span>
                              <span className="flex-1 min-w-0 leading-[1.45]">
                                <span className="block text-[13.5px] font-medium text-strong leading-[1.4]">{it.t}</span>
                                <span className={`block text-[12.5px] leading-[1.4] ${it.st === "ok" ? "text-muted" : "text-fg"}`}>{it.d}</span>
                                {it.subs ? (
                                  <span className="flex flex-col mt-2 rounded-lg border border-line bg-[#fbfbfc]">
                                    {it.subs.map(([n, r]) => (
                                      <span key={n} className="flex items-center gap-2 px-2.5 py-1.5 border-t border-t-line first:border-t-0 text-[12.5px]">
                                        <Ic d={D.play} s={12} className="text-muted flex-none" />
                                        <span className="flex-1 min-w-0 text-fg">{n}</span>
                                        <span className="text-success font-medium tabular-nums">{r}</span>
                                      </span>
                                    ))}
                                  </span>
                                ) : null}
                              </span>
                              <span className={`text-[12.5px] font-medium flex-none mt-px ${st.txt}`}>{st.label}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Cột phải: gửi phiên bản */}
            <section className={CARD} aria-label="Gửi phiên bản">
              <h3 className={H3}>Gửi phiên bản</h3>

              <div className="flex flex-col gap-2">
                <h4 className={H4}>Tầng phát hành</h4>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Tầng phát hành">
                  {TIERS.map((t) => {
                    const on = s.tier === t.k;
                    const dis = t.locked || locked;
                    return (
                      <div key={t.k} role="radio" aria-checked={on} aria-disabled={dis} tabIndex={dis ? -1 : 0}
                        onClick={dis ? undefined : () => set({ tier: t.k, back: false })}
                        onKeyDown={dis ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set({ tier: t.k, back: false }); } }}
                        className={`flex gap-2.5 items-start p-3 rounded-xl border min-h-[92px] ${on ? "border-primary bg-[#f2f5fc]" : t.locked ? "border-line bg-[#fbfbfc]" : "border-line-strong bg-white"} ${dis ? (on ? "cursor-default" : "cursor-not-allowed") : "cursor-pointer hover:border-[#c3c8d1]"} ${locked && !on ? "opacity-60" : ""}`}>
                        {t.locked
                          ? <span className="w-4 h-4 mt-0.5 inline-flex items-center justify-center flex-none text-muted"><Ic d={D.lock} s={14} w={2} /></span>
                          : <span className={`w-4 h-4 mt-0.5 rounded-full border-[1.5px] flex-none ${on ? "border-primary [box-shadow:inset_0_0_0_3px_#fff] bg-primary" : "border-[#c3c8d1] bg-white"}`} />}
                        <span className="flex-1 min-w-0 flex flex-col gap-1">
                          <b className={`text-[13.5px] font-semibold leading-[1.3] ${t.locked ? "text-muted" : "text-strong"}`}>{t.t}</b>
                          <small className="text-[12px] leading-[1.4]">{t.cond.map((c) => <span key={c} className="block">{c}</span>)}</small>
                          {t.now ? <span className="chip chip-ok self-start text-[11.5px] mt-0.5">{t.now}</span> : null}
                          {t.tag ? <span className="chip chip-warn self-start text-[11.5px] mt-0.5">{t.tag}</span> : null}
                          {t.locked ? (s.offReq
                            ? <span className="text-[12px] text-success font-medium mt-0.5 inline-flex gap-1 items-center"><Ic d={D.check} s={12} w={2.4} />Đã gửi đề nghị 03/12</span>
                            : <button type="button" className="self-start p-0 border-0 bg-transparent text-left text-[12.5px] font-medium text-[#1746a2] hover:underline cursor-pointer [font-family:inherit] mt-0.5" onClick={(e) => { e.stopPropagation(); set({ dlg: "official" }); }}>Gửi đề nghị cho Phòng CNTT</button>) : null}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <ul className="list-none m-0 p-0 flex flex-col gap-1.5 px-3 py-2.5 rounded-xl bg-[#fbfbfc] border border-line" aria-label={`Điều kiện tầng ${tierName}`}>
                  {COND[s.tier].map(([k0, t0]) => {
                    const k = k0 === "check" ? (blocked ? "bad" : "ok") : k0;
                    const t = k0 === "check" && blocked ? `Phiếu kiểm còn ${N.err} lỗi` : t0;
                    return (
                      <li key={t0} className="flex gap-2 items-start text-[12.5px] leading-[1.45]">
                        <Ic d={COND_IC[k][0]} s={14} w={2.2} className={`flex-none mt-px ${COND_IC[k][1]}`} />
                        <span className={k === "ok" ? "text-fg" : k === "bad" ? "text-error" : "text-muted"}>{t}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex flex-col gap-2">
                <h4 className={H4}>Phiên bản</h4>
                <div className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl border border-line">
                  <b className="text-[22px] leading-none font-bold text-strong tabular-nums">1.0.0</b>
                  <span className="flex-1 min-w-0 leading-[1.4]">
                    <span className="block text-[13.5px] text-strong"><span className="font-semibold">Bản lớn:</span> đổi kiểu trường Món</span>
                    <small className="text-[12px]">So với 0.9.2 · 3 thay đổi</small>
                  </span>
                  <span className="chip chip-info flex-none"><Ic d={D.shuffle} s={12} w={2} />Có bước chuyển dữ liệu</span>
                </div>
              </div>

              <label className="af gap-2">
                <span className="af-label-row"><span className={H4}>Nhật ký thay đổi</span><span className="req-star">*</span><span className="grow" /><span className="af-hint">Người cài thấy khi cập nhật</span></span>
                <textarea className={`input text-[13.5px] ${logOk ? "" : "invalid"}`} rows={3} aria-label="Nhật ký thay đổi" readOnly={locked} value={s.log} onChange={(e) => set({ log: e.target.value })} />
                {logOk ? null : <span className="af-err">Cần ghi nhật ký thay đổi trước khi gửi.</span>}
              </label>

              <div className="flex flex-col gap-2">
                <h4 className={H4}>Ai sẽ duyệt</h4>
                {review ? (
                  <>
                    <ul className={BOXL}>
                      <li className="flex gap-3 items-center px-3.5 py-2.5">
                        <span className={ICB + " bg-[#e8edf8] text-primary"}><Ic d={D.store} s={16} /></span>
                        <span className="flex-1 min-w-0 leading-[1.4]"><b className="block text-[13.5px] font-medium text-strong">Kho tính năng</b><small className="text-[12px]">Nhóm duyệt kho</small></span>
                        <span className="chip chip-plain flex-none">Luôn có</span>
                      </li>
                      <li className="flex gap-3 items-center px-3.5 py-2.5 border-t border-t-line">
                        <span className={ICB + " bg-[#e8edf8] text-primary"}><Ic d={D.shield} s={16} /></span>
                        <span className="flex-1 min-w-0 leading-[1.4]"><b className="block text-[13.5px] font-medium text-strong">An toàn thông tin</b><small className="text-[12px]">Nhóm an toàn thông tin, Phòng CNTT</small><small className="text-[12px] mt-0.5">Vì gói gửi qua máy chủ <Code>zalo_gateway</Code></small></span>
                        <span className="chip chip-warn flex-none">Theo nội dung</span>
                      </li>
                    </ul>
                    <p className="m-0 flex gap-1.5 items-start text-[12.5px] text-muted leading-[1.45]"><Ic d={D.info} s={14} className="flex-none mt-px" /><span>Không tự duyệt vì: bản lớn; thêm quyền Gửi qua kênh Zalo.</span></p>
                  </>
                ) : (
                  <div className="flex gap-3 items-center px-3.5 py-2.5 rounded-xl border border-line">
                    <span className={ICB + " bg-success-bg text-success"}><Ic d={D.check} s={16} w={2.2} /></span>
                    <span className="flex-1 min-w-0 leading-[1.4]">
                      <b className="block text-[13.5px] font-medium text-strong">Không cần duyệt kho</b>
                      <small className="text-[12px]">{s.tier === "unit" ? "Phát hành trong Phòng Tổng hợp; quản trị đơn vị bật cho đơn vị con." : "Bạn tự phát hành tới tầng Chia sẻ có mời; đơn vị được mời tự quyết cài."}</small>
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 text-[13.5px]">
                <span className="w-24 flex-none font-semibold text-strong">{review ? "Hạn duyệt" : "Phát hành"}</span>
                <span className="inline-flex gap-1.5 items-center text-fg"><Ic d={review ? D.clock : D.send} s={15} className="text-muted" />{review ? "3 ngày làm việc, đến 08/12/2026" : "Ngay khi bấm, phiếu kiểm đã đạt"}</span>
              </div>

              {s.sent ? (
                <div className="flex flex-col gap-3 pt-4 border-t border-t-line">
                  <div className="flex gap-2.5 items-start px-3.5 py-3 rounded-xl bg-success-bg border border-[#bfe5d0]">
                    <Ic d={D.check} s={16} w={2.4} className="text-success flex-none mt-0.5" />
                    <span className="text-[13.5px] text-fg leading-[1.5]">
                      {review
                        ? <><b className="font-semibold text-success">Đã gửi 03/12 10:20.</b> Chờ duyệt kho, hạn 08/12. Bạn nhận thông báo khi có kết quả.</>
                        : <><b className="font-semibold text-success">Đã phát hành 03/12 10:20</b> ở tầng {tierName}. {s.tier === "invite" ? "Phòng Kỹ thuật nhận lời mời cập nhật lên 1.0.0." : "Quản trị đơn vị nhận thông báo để bật cho đơn vị con."}</>}
                    </span>
                  </div>
                  <div className="flex gap-2.5 justify-end">
                    {review
                      ? <button className="btn" type="button" onClick={withdraw}><Ic d={D.undo} s={16} />Rút lại</button>
                      : <a className="btn no-underline text-fg hover:text-fg" href="#/MakerPacks">Về Gói của tôi</a>}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 pt-4 border-t border-t-line">
                  {blocked
                    ? <span className="text-[12.5px] text-error font-medium inline-flex gap-1.5 items-center"><Ic d={D.x} s={14} w={2.2} />Còn {N.err} lỗi trong phiếu kiểm. Sửa rồi chạy lại.</span>
                    : s.back ? <span className="text-[12.5px] text-muted inline-flex gap-1.5 items-center"><Ic d={D.undo} s={14} />Đã rút lại lượt duyệt lúc 10:24.</span> : null}
                  <span className="grow" />
                  <button className="btn primary min-w-[148px]" type="button" disabled={!logOk || running || blocked} onClick={submit}>
                    <Ic d={D.send} s={16} />{review ? "Gửi duyệt" : "Phát hành"}
                  </button>
                </div>
              )}
            </section>

          </div>
        </div>
      </main>

      {s.dlg === "official" ? (
        <Dialog title="Đề nghị lên tầng Chính thức" onClose={() => set({ dlg: null })}>
          <p>Phòng CNTT xem gói và quyết định nhận bảo trì. Khi nhận, gói lên tầng Chính thức và đội CNTT thành người bảo trì chính.</p>
          <label className="af">
            <span className="af-label">Lý do đề nghị</span>
            <textarea className="input" rows={3} aria-label="Lý do đề nghị" placeholder="Bao nhiêu đơn vị cần, vì sao nên thành gói chính thức" value={s.offWhy} onChange={(e) => set({ offWhy: e.target.value })} />
          </label>
          <div className="dlg-actions">
            <button className="btn" type="button" onClick={() => set({ dlg: null })}>Hủy</button>
            <button className="btn primary" type="button" disabled={!s.offWhy.trim()} onClick={() => set({ dlg: null, offReq: true })}>Gửi đề nghị</button>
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
