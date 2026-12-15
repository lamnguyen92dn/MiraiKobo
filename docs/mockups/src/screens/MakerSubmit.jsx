import { useMergeState } from "../shared/dc.js";
import Shell from "../shared/Shell.jsx";
import { gvNav, WHO } from "../shared/nav.js";
import { PageHeader, Badge, Stepper, Modal, ConfirmDialog, HelpTip, Toast } from "../shared/ui.jsx";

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
  return <code className="font-mono text-xs bg-sunken rounded-sm px-1 py-px text-strong">{children}</code>;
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
const PANEL = "border border-line rounded-lg bg-white min-w-0";
const PANEL_H = "flex items-center gap-2 px-4 py-3 border-b border-line";
const SEC = "flex flex-col gap-2 px-4 py-3.5 border-t border-line first:border-t-0";
const H2 = "m-0 text-sm font-semibold text-strong";
const H3 = "m-0 text-sm font-medium text-strong";
const CHIP = { ok: "chip-ok", warn: "chip-warn", err: "chip-err" };

const HELP = (
  <>
    <h3>Phiếu kiểm tự động</h3>
    <p>Chạy lại mỗi lần lưu và mỗi lần gửi, gồm cả các kịch bản thử. Phiếu có lỗi thì không gửi được. Cảnh báo không chặn gửi, nhưng người duyệt thấy.</p>
    <h3>Tầng phát hành</h3>
    <dl>
      <dt>Trong đơn vị</dt><dd>Quản trị đơn vị bật gói cho từng đơn vị con.</dd>
      <dt>Chia sẻ có mời</dt><dd>Bạn tự phát hành; đơn vị được mời tự quyết cài.</dd>
      <dt>Toàn công ty</dt><dd>Qua duyệt kho, cần ít nhất 2 người bảo trì.</dd>
      <dt>Chính thức</dt><dd>Đội CNTT nhận bảo trì.</dd>
    </dl>
    <h3>Tự duyệt</h3>
    <p>Bản cập nhật nhỏ tự duyệt khi đủ bốn điều kiện: không thêm quyền, không thêm máy chủ, không xóa trường, kiểm tự động đạt.</p>
    <h3>Người duyệt thêm theo nội dung</h3>
    <ul>
      <li>Chủ dữ liệu, khi gói đọc bảng lõi nhạy cảm hay bảng nhạy cảm.</li>
      <li>An toàn thông tin, khi gói gọi máy chủ ngoài.</li>
    </ul>
    <h3>Sau khi gửi</h3>
    <p>Tầng và nhật ký khóa cho tới khi có kết quả. Rút lại để sửa tiếp. Bạn nhận thông báo khi có kết quả duyệt.</p>
  </>
);

export default function MakerSubmit() {
  const init = { tier: "company", log: LOG0, sent: false, back: false, run: null, at: "03/12 10:14", dlg: null, offReq: false, offWhy: "", toast: "" };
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
  const submit = () => set({ sent: true, back: false, dlg: null, toast: review ? "Đã gửi duyệt bản 1.0.0" : `Đã phát hành 1.0.0 ở tầng ${tierName}` });
  const withdraw = () => set({ sent: false, back: true, toast: "Đã rút lại lượt duyệt" });
  const close = () => set({ dlg: null });

  // Các bước gửi: kiểm tự động, gửi, duyệt kho (nếu cần), phát hành
  const flow = review
    ? [
      { label: "Kiểm tự động", sub: running ? "Đang kiểm" : `${s.at} · ${N.err} lỗi`, state: running ? "current" : blocked ? "error" : "done" },
      { label: "Gửi duyệt", sub: s.sent ? "03/12 10:20" : "Chưa gửi" },
      { label: "Duyệt kho", sub: "Hạn 08/12/2026" },
      { label: "Phát hành", sub: "Toàn công ty" },
    ]
    : [
      { label: "Kiểm tự động", sub: running ? "Đang kiểm" : `${s.at} · ${N.err} lỗi`, state: running ? "current" : blocked ? "error" : "done" },
      { label: "Phát hành", sub: s.sent ? "03/12 10:20" : tierName },
    ];
  const cur = running || blocked ? 0 : !s.sent ? 1 : review ? 2 : flow.length;

  return (
    <Shell nav={gvNav("mine", "cv", { maker: true })} who={WHO.ha} badge="chip">
      <main className="content">
        <div className="page">
          <PageHeader
            crumbs={["Dựng gói", ["Gói của tôi", "#/MakerPacks"], ["Đăng ký suất ăn", "#/MakerStudio"]]}
            title="Kiểm tra và gửi lên kho"
            status={
              <>
                <Badge tone="warn">1.0.0 · bản lớn</Badge>
                {s.sent ? (review ? <Badge tone="info">Chờ duyệt kho</Badge> : <Badge tone="ok">Đã phát hành · {tierName}</Badge>) : null}
              </>
            }
            meta={<span>Đang chạy <b>0.9.2</b> · Chia sẻ có mời</span>}
            help={HELP}
            actions={
              <>
                <a className="btn no-underline text-fg hover:text-fg" href="#/MakerStudio"><Ic d={D.pencil} s={16} />Mở xưởng để sửa</a>
                <button className="btn" type="button" disabled={running || locked} onClick={rerun}>
                  {running ? <span className="spinner w-4 h-4" /> : <Ic d={D.refresh} s={16} />}{running ? "Đang kiểm…" : "Chạy lại kiểm tra"}
                </button>
              </>
            }
          />

          <Stepper label="Các bước gửi phiên bản" steps={flow} current={cur} className="gap-3" />

          <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-4 items-start">
            {/* Cột trái: phiếu kiểm */}
            <section className={PANEL} aria-label="Phiếu kiểm tự động">
              <div className={PANEL_H}>
                <h2 className={H2}>Phiếu kiểm tự động</h2>
                <span className="grow" />
                {running ? <span className="chip chip-info"><span className="spinner w-3 h-3 border-[1.5px]" />Đang kiểm</span> : blocked ? <span className="chip chip-err">{N.err} lỗi</span> : <span className="chip chip-ok">Không có lỗi</span>}
              </div>

              {running ? (
                <div className="flex flex-col gap-2 px-4 py-3 border-b border-line bg-primary-50">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="spinner w-3.5 h-3.5 text-primary border-[1.5px]" />
                    <b className="font-medium text-strong">Đang chạy kịch bản thử {s.run}/2</b>
                    <span className="grow" />
                    <span className="text-muted">{s.run === 1 ? "Đăng ký rồi chốt danh sách" : "Hủy suất sau giờ chốt bị chặn"}</span>
                  </div>
                  <span className="h-1.5 rounded-full bg-primary-100 overflow-hidden"><span className="block h-full bg-primary rounded-full transition-[width] duration-700" style={{ width: s.run === 1 ? "62%" : "88%" }} /></span>
                </div>
              ) : (
                <div className="flex flex-col gap-2 px-4 py-3 border-b border-line">
                  <div className="flex items-center gap-4 text-sm flex-wrap">
                    <span className="text-muted">Chạy lúc <span className="tabular-nums text-fg">{s.at}</span></span>
                    <span className="grow" />
                    <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-success" /><b className="font-semibold text-strong tabular-nums">{N.ok}</b> đạt</span>
                    <span className="inline-flex gap-1.5 items-center"><i className="inline-block w-2 h-2 rounded-full bg-warning-solid" /><b className="font-semibold text-strong tabular-nums">{N.warn}</b> cảnh báo</span>
                    <span className="inline-flex gap-1.5 items-center"><i className={`inline-block w-2 h-2 rounded-full ${N.err ? "bg-error" : "bg-line-strong"}`} /><b className="font-semibold text-strong tabular-nums">{N.err}</b> lỗi</span>
                  </div>
                  <div className="flex gap-0.5 h-1.5 rounded-full overflow-hidden" role="img" aria-label={`${N.ok} đạt, ${N.warn} cảnh báo, ${N.err} lỗi`}>
                    <span className="block h-full bg-success" style={{ width: `${(N.ok / ALL_CHECKS.length) * 100}%` }} />
                    <span className="block h-full bg-warning-solid" style={{ width: `${(N.warn / ALL_CHECKS.length) * 100}%` }} />
                    {N.err ? <span className="block h-full bg-error" style={{ width: `${(N.err / ALL_CHECKS.length) * 100}%` }} /> : null}
                  </div>
                </div>
              )}

              <table className={`table ${running ? "opacity-60" : ""}`}>
                <thead>
                  <tr><th className="pl-4">Mục kiểm</th><th className="pr-4 text-right w-24">Kết quả</th></tr>
                </thead>
                {GROUPS.map((g) => {
                  const ok = g.items.filter((it) => it.st === "ok").length;
                  const all = ok === g.items.length;
                  return (
                    <tbody key={g.t}>
                      <tr>
                        <td className="pl-4 py-1.5 bg-subtle-bg text-xs font-medium text-subtle">{g.t}</td>
                        <td className={`pr-4 py-1.5 bg-subtle-bg text-xs text-right tabular-nums ${all ? "text-muted" : g.items.some((it) => it.st === "err") ? "text-error font-medium" : "text-warning font-medium"}`}>{ok}/{g.items.length} đạt</td>
                      </tr>
                      {g.items.map((it) => {
                        const st = ST[it.st];
                        return [
                          <tr key={it.t}>
                            <td className="pl-4">
                              <span className="flex gap-2.5 items-start">
                                <Ic d={st.ic} s={14} w={2.4} className={`flex-none mt-0.5 ${st.txt}`} />
                                <span className="min-w-0">
                                  <span className="block font-medium text-strong">{it.t}</span>
                                  <span className={`block text-xs ${it.st === "ok" ? "text-muted" : "text-fg"}`}>{it.d}</span>
                                </span>
                              </span>
                            </td>
                            <td className="pr-4 text-right align-top">{it.st === "ok" ? <span className="text-xs text-success">{st.label}</span> : <span className={`chip ${CHIP[it.st]}`}>{st.label}</span>}</td>
                          </tr>,
                          ...(it.subs || []).map(([n, r]) => (
                            <tr key={n}>
                              <td className="pl-10 py-1.5 border-t-0">
                                <span className="flex items-center gap-2 text-xs text-fg"><Ic d={D.play} s={12} className="text-faint flex-none" />{n}</span>
                              </td>
                              <td className="pr-4 py-1.5 border-t-0 text-right text-xs text-success tabular-nums whitespace-nowrap">{r}</td>
                            </tr>
                          )),
                        ];
                      })}
                    </tbody>
                  );
                })}
              </table>
            </section>

            {/* Cột phải: gửi phiên bản */}
            <section className={PANEL + " flex flex-col"} aria-label="Gửi phiên bản">
              <div className={PANEL_H}><h2 className={H2}>Gửi phiên bản</h2></div>

              <div className={SEC}>
                <h3 className={H3} id="tier-label">Tầng phát hành</h3>
                <div className="border border-line rounded-md divide-y divide-line overflow-hidden" role="radiogroup" aria-labelledby="tier-label">
                  {TIERS.map((t) => {
                    const on = s.tier === t.k;
                    const dis = t.locked || locked;
                    return (
                      <label key={t.k} className={`flex gap-2.5 items-start px-3 py-2 ${on ? "bg-primary-50" : t.locked ? "bg-subtle-bg" : "bg-white"} ${dis ? (on ? "cursor-default" : "cursor-not-allowed") : "cursor-pointer hover:bg-subtle-bg"} ${locked && !on ? "opacity-60" : ""}`}>
                        <input type="radio" name="tier" className="sr-only peer" checked={on} disabled={dis} onChange={() => set({ tier: t.k, back: false })} />
                        {t.locked
                          ? <Ic d={D.lock} s={14} w={2} className="text-muted flex-none mt-0.5" />
                          : <span className={`w-4 h-4 mt-0.5 rounded-full border flex-none peer-focus-visible:ring-2 peer-focus-visible:ring-primary ${on ? "border-primary border-[5px]" : "border-line-strong bg-white"}`} aria-hidden="true" />}
                        <span className="flex-1 min-w-0">
                          <span className="flex items-center gap-2 flex-wrap">
                            <b className={`text-sm font-medium ${t.locked ? "text-muted" : "text-strong"}`}>{t.t}</b>
                            {t.now ? <span className="chip chip-ok">{t.now}</span> : null}
                            {t.tag ? <span className="chip chip-plain">{t.tag}</span> : null}
                          </span>
                          <small className="block text-xs text-muted">{t.cond.join(" · ")}</small>
                        </span>
                        {t.locked ? (s.offReq
                          ? <span className="text-xs text-success font-medium inline-flex gap-1 items-center whitespace-nowrap mt-0.5"><Ic d={D.check} s={12} w={2.4} />Đã gửi đề nghị 03/12</span>
                          : <button type="button" className="link text-xs font-medium whitespace-nowrap mt-0.5" onClick={(e) => { e.preventDefault(); set({ dlg: "official" }); }}>Gửi đề nghị cho Phòng CNTT</button>) : null}
                      </label>
                    );
                  })}
                </div>
                <ul className="list-none m-0 p-0 flex flex-col gap-1" aria-label={`Điều kiện tầng ${tierName}`}>
                  {COND[s.tier].map(([k0, t0]) => {
                    const k = k0 === "check" ? (blocked ? "bad" : "ok") : k0;
                    const t = k0 === "check" && blocked ? `Phiếu kiểm còn ${N.err} lỗi` : t0;
                    return (
                      <li key={t0} className="flex gap-2 items-start text-xs">
                        <Ic d={COND_IC[k][0]} s={14} w={2.2} className={`flex-none ${COND_IC[k][1]}`} />
                        <span className={k === "ok" ? "text-fg" : k === "bad" ? "text-error" : "text-muted"}>{t}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className={SEC}>
                <h3 className={H3}>Phiên bản</h3>
                <div className="flex items-center gap-3">
                  <b className="text-xl font-semibold text-strong tabular-nums">1.0.0</b>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm text-strong">Bản lớn: đổi kiểu trường Món</span>
                    <small className="block text-xs text-muted">So với 0.9.2 · 5 thay đổi</small>
                  </span>
                  <span className="chip chip-plain flex-none"><Ic d={D.shuffle} s={12} w={2} />Có bước chuyển dữ liệu</span>
                </div>
              </div>

              <div className={SEC}>
                <label className="af">
                  <span className="af-label-row"><span className={H3}>Nhật ký thay đổi</span><span className="req-star">*</span></span>
                  <textarea className={`input h-20 ${logOk ? "" : "invalid"}`} rows={3} readOnly={locked} value={s.log} aria-invalid={!logOk} onChange={(e) => set({ log: e.target.value })} />
                  {logOk ? <span className="af-hint">Người cài thấy khi cập nhật.</span> : <span className="af-err">Cần ghi nhật ký thay đổi trước khi gửi.</span>}
                </label>
              </div>

              <div className={SEC}>
                <div className="flex items-center gap-1.5">
                  <h3 className={H3}>Ai sẽ duyệt</h3>
                  {review ? <HelpTip>Không tự duyệt vì: bản lớn; thêm quyền Gửi qua kênh Zalo.</HelpTip> : null}
                </div>
                {review ? (
                  <ul className="list-none m-0 p-0 flex flex-col">
                    <li className="flex gap-2.5 items-start py-1.5">
                      <Ic d={D.store} s={16} className="text-muted flex-none mt-0.5" />
                      <span className="flex-1 min-w-0"><b className="block text-sm font-medium text-strong">Kho tính năng</b><small className="block text-xs text-muted">Nhóm duyệt kho</small></span>
                      <span className="chip chip-plain flex-none">Luôn có</span>
                    </li>
                    <li className="flex gap-2.5 items-start py-1.5 border-t border-line">
                      <Ic d={D.shield} s={16} className="text-muted flex-none mt-0.5" />
                      <span className="flex-1 min-w-0"><b className="block text-sm font-medium text-strong">An toàn thông tin</b><small className="block text-xs text-muted">Nhóm an toàn thông tin, Phòng CNTT · vì gói gửi qua máy chủ <Code>zalo_gateway</Code></small></span>
                      <span className="chip chip-info flex-none">Theo nội dung</span>
                    </li>
                  </ul>
                ) : (
                  <div className="flex gap-2.5 items-start">
                    <Ic d={D.check} s={16} w={2.2} className="text-success flex-none mt-0.5" />
                    <span className="flex-1 min-w-0">
                      <b className="block text-sm font-medium text-strong">Không cần duyệt kho</b>
                      <small className="block text-xs text-muted">{s.tier === "unit" ? "Phát hành trong Phòng Tổng hợp; quản trị đơn vị bật cho đơn vị con." : "Bạn tự phát hành tới tầng Chia sẻ có mời; đơn vị được mời tự quyết cài."}</small>
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm pt-1">
                  <span className="text-muted">{review ? "Hạn duyệt" : "Phát hành"}</span>
                  <span className="inline-flex gap-1.5 items-center text-fg"><Ic d={review ? D.clock : D.send} s={14} className="text-faint" />{review ? "3 ngày làm việc, đến 08/12/2026" : "Ngay khi bấm, phiếu kiểm đã đạt"}</span>
                </div>
              </div>

              {s.sent ? (
                <div className="flex items-center gap-3 px-4 py-3 border-t border-line bg-subtle-bg rounded-b-lg">
                  <Ic d={D.check} s={16} w={2.4} className="text-success flex-none" />
                  <span className="flex-1 min-w-0 text-sm text-fg">
                    {review
                      ? <><b className="font-medium text-strong">Đã gửi 03/12 10:20.</b> Chờ duyệt kho, hạn 08/12. Bạn nhận thông báo khi có kết quả.</>
                      : <><b className="font-medium text-strong">Đã phát hành 03/12 10:20</b> ở tầng {tierName}. {s.tier === "invite" ? "Phòng Kỹ thuật nhận lời mời cập nhật lên 1.0.0." : "Quản trị đơn vị nhận thông báo để bật cho đơn vị con."}</>}
                  </span>
                  {review
                    ? <button className="btn" type="button" onClick={withdraw}><Ic d={D.undo} s={16} />Rút lại</button>
                    : <a className="btn no-underline text-fg hover:text-fg" href="#/MakerPacks">Về Gói của tôi</a>}
                </div>
              ) : (
                <div className="flex items-center gap-3 px-4 py-3 border-t border-line">
                  {blocked
                    ? <span className="text-sm text-error inline-flex gap-1.5 items-center"><Ic d={D.x} s={14} w={2.2} />Còn {N.err} lỗi trong phiếu kiểm. Sửa rồi chạy lại.</span>
                    : !logOk ? <span className="text-sm text-error inline-flex gap-1.5 items-center"><Ic d={D.alert} s={14} />Thiếu nhật ký thay đổi</span>
                    : s.back ? <span className="text-sm text-muted inline-flex gap-1.5 items-center"><Ic d={D.undo} s={14} />Đã rút lại lượt duyệt lúc 10:24.</span> : null}
                  <span className="grow" />
                  <button className="btn primary" type="button" disabled={!logOk || running || blocked} onClick={review ? submit : () => set({ dlg: "publish" })}>
                    <Ic d={D.send} s={16} />{review ? "Gửi duyệt" : "Phát hành"}
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <Modal open={s.dlg === "official"} title="Đề nghị lên tầng Chính thức" onClose={close}
        footer={<><button className="btn" type="button" onClick={close}>Hủy</button><button className="btn primary" type="button" disabled={!s.offWhy.trim()} onClick={() => set({ dlg: null, offReq: true, toast: "Đã gửi đề nghị cho Phòng CNTT" })}>Gửi đề nghị</button></>}>
        <p className="m-0 text-muted">Phòng CNTT xem gói và quyết định nhận bảo trì. Khi nhận, gói lên tầng Chính thức và đội CNTT thành người bảo trì chính.</p>
        <label className="af">
          <span className="af-label">Lý do đề nghị<span className="req-star"> *</span></span>
          <textarea className="input h-20" rows={3} placeholder="Bao nhiêu đơn vị cần, vì sao nên thành gói chính thức" value={s.offWhy} onChange={(e) => set({ offWhy: e.target.value })} />
        </label>
      </Modal>

      <ConfirmDialog open={s.dlg === "publish"} title={`Phát hành 1.0.0 ở tầng ${tierName}?`} confirm="Phát hành" onConfirm={submit} onClose={close}>
        <p className="m-0">{s.tier === "invite" ? "Phòng Kỹ thuật đang dùng 0.9.2 sẽ nhận lời mời cập nhật lên 1.0.0." : "Quản trị đơn vị nhận thông báo để bật gói cho đơn vị con."}</p>
      </ConfirmDialog>

      {s.toast ? <Toast onDone={() => set({ toast: "" })}>{s.toast}</Toast> : null}

      <button className="chat-fab" type="button" aria-label="Mở trợ lý">
        <Ic d={D.chat} />
        <span>Trợ lý</span>
      </button>
    </Shell>
  );
}
