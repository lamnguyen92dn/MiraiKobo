// Quy tắc kết hợp nhiều plugin (trang Plugin → Quy tắc kết hợp): điều kiện trên dữ kiện của ít nhất hai plugin đang kích hoạt,
// ví dụ "trùng lịch công tác VÀ có việc khẩn cấp". Vòng đời như plugin: lưu nháp → chạy thử → kích hoạt → tạm tắt / dùng lại phiên bản.
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { provideUiContext } from "../../agent/uiContext";
import { ApiError, api, get, post } from "../../api";
import { useAgent } from "../../agent/AgentDirector";
import DateField from "../../components/fields/DateField";
import Select from "../../components/fields/Select";
import Icon from "../../components/Icon";
import { fmtDate, fmtDateTime, STATUS } from "../../labels";
import {
  LEVEL_SHORT, LEVEL_TONE, MATCH_TEXT, newCombinedForm, RULE_OPS, stable, STATUS_TEXT, toCombinedDef, toCombinedForm, VAR_TEXT,
  type CombinedDetail, type CombinedForm, type CombinedOptions, type CombinedRow, type CondForm,
} from "./model";
import { Fld, insertToken, RuleOutcome, TokenButtons } from "./ui";

export const RULES_ROUTE = "quy-tac";

/** Thẻ danh sách quy tắc kết hợp, đặt dưới danh sách plugin. */
export function CombinedList({ base }: { base: string }) {
  const { goTo } = useAgent();
  const [rows, setRows] = useState<CombinedRow[] | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { get<CombinedRow[]>("/api/admin/plugin-rules").then(setRows).catch((e) => { setErr(e.message); setRows([]); }); }, []);
  return (
    <section className="card table-card" aria-labelledby="plr-h">
      <div className="card-head"><div><h3 id="plr-h">Quy tắc kết hợp nhiều plugin</h3>
        <p className="small muted">Điều kiện trên dữ kiện của nhiều plugin cùng lúc, ví dụ “trùng lịch công tác <b>và</b> có việc khẩn cấp”.</p></div>
        <span className="grow" />
        <button className="btn" onClick={() => goTo(`${base}/${RULES_ROUTE}/moi`)}><Icon name="plus" /> Thêm quy tắc kết hợp</button></div>
      {err && <div className="banner err" role="alert"><Icon name="alert" /> {err}</div>}
      {rows === null ? <p className="muted pad">Đang tải…</p> : rows.length === 0 ? <p className="muted pad">Chưa có quy tắc kết hợp.</p> : (
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Tên quy tắc</th><th>Dùng dữ kiện của</th><th>Trạng thái</th><th>Phiên bản đang chạy</th></tr></thead>
          <tbody className="fade-in">{rows.map((r) => (
            <tr key={r.code}>
              <td><button className="link strong" onClick={() => goTo(`${base}/${RULES_ROUTE}/${encodeURIComponent(r.code)}`)}>{r.name}</button><small className="mono">{r.code}</small></td>
              <td className="small">{[...new Set((r.conditions ?? []).map((c) => c.plugin))].join(", ") || "—"}</td>
              <td><span className={`chip chip-${STATUS_TEXT[r.status]?.tone ?? "plain"}`}>{STATUS_TEXT[r.status]?.text ?? r.status}</span></td>
              <td>{r.active_version ? `Phiên bản ${r.active_version}${r.status === "active" ? "" : " (tạm tắt)"}` : "—"}
                <small>Cập nhật {fmtDateTime(r.updated_at)}</small></td>
            </tr>))}</tbody></table></div>
      )}
    </section>
  );
}

export function CombinedEditor({ base }: { base: string }) {
  const { code } = useParams();
  const nav = useNavigate();
  const { goTo } = useAgent();
  const [opts, setOpts] = useState<CombinedOptions | null>(null);
  const [detail, setDetail] = useState<CombinedDetail | null>(null);
  const [form, setForm] = useState<CombinedForm | null>(code ? null : newCombinedForm());
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(null);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const msgRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { get<CombinedOptions>("/api/admin/plugin-rules/options").then(setOpts).catch((e) => setErr(e.message)); }, []);
  function adopt(d: CombinedDetail, keep?: CombinedForm) {
    setDetail(d); setSaved(stable(d.definition)); setForm(keep ?? toCombinedForm(d.definition));
  }
  const loc = useLocation() as { state?: { agentRefresh?: string } };
  const agentRefresh = loc.state?.agentRefresh;
  useEffect(() => {
    if (code) get<CombinedDetail>(`/api/admin/plugin-rules/${encodeURIComponent(code)}`).then((d) => {
      adopt(d);
      if (agentRefresh) setMsg({ tone: "info", text: "Trợ lý hành chính đã lưu bản nháp này. Xem lại, chạy thử rồi kích hoạt." });
    }).catch((e) => setErr(e.message));
  }, [code, agentRefresh]); // eslint-disable-line react-hooks/exhaustive-deps
  // Ngữ cảnh cho Trợ lý hành chính: quy tắc đang soạn trên biểu mẫu (kể cả phần chưa lưu).
  const uiCtx = useRef<() => unknown>(() => null);
  uiCtx.current = () => (form ? { kind: "combined", code: detail?.code ?? (form.code || null), definition: toCombinedDef(form) } : null);
  useEffect(() => provideUiContext("plugin_editor", () => uiCtx.current()), []);

  if (err) return <div className="page"><div className="banner err" role="alert"><Icon name="alert" /> {err}</div>
    <div><button className="btn" onClick={() => goTo(base)}><Icon name="left" /> Về trang Plugin</button></div></div>;
  if (!form || !opts) return <div className="page"><p className="muted">Đang tải…</p></div>;

  const isSaved = !!detail;
  const dirty = !isSaved || stable(toCombinedDef(form)) !== saved;
  const set = (fn: (f: CombinedForm) => CombinedForm) => setForm((f) => (f ? fn(f) : f));
  const setCond = (i: number, p: Partial<CondForm>) => set((x) => ({ ...x, conditions: x.conditions.map((c, j) => (j === i ? { ...c, ...p } : c)) }));
  const plug = (c: string) => opts.plugins.find((p) => p.code === c);
  const factsOf = (c: string) => { const p = plug(c); return p ? (p.status === "active" ? p.facts : { ...p.draft_facts, ...p.facts }) : {}; };

  async function act(name: string, fn: () => Promise<void>, needSave = true) {
    setBusy(name); setMsg(null);
    try {
      if (needSave && dirty) { const d = await save(); if (!d) return; }
      await fn();
    } catch (e: any) {
      setMsg({ tone: "err", text: e instanceof ApiError && e.code === "DRY_RUN_REQUIRED" ? "Cần chạy thử trên đúng bản quy tắc hiện tại trước khi kích hoạt." : e.message });
    } finally { setBusy(""); }
  }
  async function save(): Promise<CombinedDetail | null> {
    try {
      const d = await api<CombinedDetail>("PUT", "/api/admin/plugin-rules", { definition: toCombinedDef(form!) });
      adopt(d);
      if (code !== d.code) nav(`${base}/${RULES_ROUTE}/${encodeURIComponent(d.code)}`, { replace: true });
      setMsg(d.errors.length ? { tone: "warn", text: `Đã lưu nháp. Quy tắc còn ${d.errors.length} lỗi.` } : { tone: "ok", text: "Đã lưu nháp. Quy tắc hợp lệ." });
      return d;
    } catch (e: any) { setMsg({ tone: "err", text: e.message }); return null; }
  }

  const dry = detail?.last_test?.dry_run;
  const fresh = !!dry?.ok && dry.definition_hash === detail?.definition_hash && !dirty;
  const running = detail?.status === "active";
  const st = detail ? STATUS_TEXT[detail.status] : null;
  const opText = (o: string) => RULE_OPS.find((x) => x.value === o)?.label.split(" ")[0] ?? o;
  const condText = form.conditions.filter((c) => c.plugin && c.fact)
    .map((c) => `“${factsOf(c.plugin)[c.fact] ?? c.fact}” (${plug(c.plugin)?.name ?? c.plugin}) ${opText(c.op)} ${c.value}`);
  const pluginOpts = opts.plugins.map((p) => ({ value: p.code, label: `${p.name}${p.status === "active" ? "" : ` (${STATUS_TEXT[p.status]?.text.toLowerCase() ?? p.status})`}` }));

  return (
    <div className="page">
      <header className="page-head">
        <button className="icon-btn" aria-label="Về trang Plugin" onClick={() => goTo(base)}><Icon name="left" /></button>
        <div><h1 tabIndex={-1}>{isSaved ? detail!.name : "Thêm quy tắc kết hợp"} {st && <span className={`chip chip-${st.tone}`}>{st.text}</span>}</h1>
          <p className="sub">Quy tắc kết hợp dữ kiện của nhiều plugin{detail?.active_version ? ` · phiên bản đang chạy: ${detail.active_version}` : ""}</p></div>
        <span className="grow" />
        {dirty && isSaved && <span className="chip chip-warn">Chưa lưu</span>}
        <button className="btn primary" disabled={!!busy || !dirty} onClick={() => act("save", async () => { await save(); }, false)}>
          {busy === "save" ? <span className="spinner" /> : <Icon name="file" />} Lưu nháp</button>
      </header>
      {msg && <div className={`banner ${msg.tone}`} role="status">{msg.text}</div>}
      {detail && detail.errors.length > 0 && <div className="banner warn" role="alert"><Icon name="alert" /><div><b>Quy tắc đã lưu còn {detail.errors.length} lỗi</b>
        <ul className="pl-ul">{detail.errors.map((e, i) => <li key={i}>{e}</li>)}</ul></div></div>}

      <section className="card pl-sec">
        <div className="pl-grid">
          <Fld label="Mã quy tắc" htmlFor="plr-code" required hint={isSaved ? "Mã không đổi được sau khi đã lưu." : "Chữ thường không dấu, số, gạch dưới."}>
            <input id="plr-code" className="input mono" value={form.code} disabled={isSaved} placeholder="vd: lich_va_viec_gap" onChange={(e) => set((x) => ({ ...x, code: e.target.value }))} />
          </Fld>
          <Fld label="Tên quy tắc" htmlFor="plr-name" required>
            <input id="plr-name" className="input" value={form.name} placeholder="vd: Vừa đi công tác vừa có việc gấp" onChange={(e) => set((x) => ({ ...x, name: e.target.value }))} />
          </Fld>
          <Fld label="Mô tả" htmlFor="plr-desc" wide>
            <textarea id="plr-desc" className="input" rows={2} value={form.description} onChange={(e) => set((x) => ({ ...x, description: e.target.value }))} />
          </Fld>
          <Fld label="Thủ tục áp dụng">
            <Select value={form.procedure} ariaLabel="Thủ tục áp dụng" options={opts.procedures.map((x) => ({ value: x.key, label: x.label }))}
              onChange={(e) => set((x) => ({ ...x, procedure: e.target.value, exceptions: {} }))} />
          </Fld>
          <Fld label="Cách kết hợp">
            <div className="segmented two" role="radiogroup" aria-label="Cách kết hợp">
              {Object.entries(MATCH_TEXT).map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={form.match === k}
                className={form.match === k ? "on" : ""} title={t} onClick={() => set((x) => ({ ...x, match: k }))}>{k === "all" ? "Tất cả (VÀ)" : "Một trong (HOẶC)"}</button>)}
            </div>
          </Fld>
        </div>

        <span className="af-label">Điều kiện <span className="muted">({MATCH_TEXT[form.match]?.toLowerCase()}; dữ kiện lấy từ phiên bản đang chạy của plugin)</span></span>
        {form.conditions.map((c, i) => {
          const facts = factsOf(c.plugin);
          return (
            <div className="plr-cond" key={i}>
              <Select value={c.plugin} ariaLabel={`Plugin của điều kiện ${i + 1}`} placeholder="Chọn plugin" options={pluginOpts}
                onChange={(e) => setCond(i, { plugin: e.target.value, fact: "" })} />
              <Select value={c.fact} ariaLabel={`Dữ kiện của điều kiện ${i + 1}`} placeholder={c.plugin ? "Chọn dữ kiện" : "Chọn plugin trước"}
                options={Object.entries(facts).map(([k, l]) => ({ value: k, label: l }))} onChange={(e) => setCond(i, { fact: e.target.value })} />
              <Select value={c.op} ariaLabel={`Phép so sánh ${i + 1}`} options={RULE_OPS} onChange={(e) => setCond(i, { op: e.target.value })} />
              <input className="input" type="number" aria-label={`Giá trị so sánh ${i + 1}`} value={c.value} onChange={(e) => setCond(i, { value: e.target.value })} />
              <button type="button" className="icon-btn" aria-label={`Xóa điều kiện ${i + 1}`} disabled={form.conditions.length <= 2}
                onClick={() => set((x) => ({ ...x, conditions: x.conditions.filter((_, j) => j !== i) }))}><Icon name="trash" size={16} /></button>
            </div>
          );
        })}
        <div><button type="button" className="btn sm" disabled={form.conditions.length >= opts.max_conditions}
          onClick={() => set((x) => ({ ...x, conditions: [...x.conditions, { plugin: "", fact: "", op: "gt", value: "0", rest: {} }] }))}>
          <Icon name="plus" size={16} /> Thêm điều kiện</button></div>
        {condText.length > 0 && <p className="small muted">Gắn kết quả “{LEVEL_SHORT[form.level] ?? form.level}” khi {condText.join(form.match === "all" ? " VÀ " : " HOẶC ")}, trừ các ngoại lệ dưới đây.
          Plugin không lấy được dữ liệu hoặc chưa kích hoạt → lưu ý “chưa kiểm tra được” (không bao giờ coi là đạt).</p>}

        <div className="pl-grid">
          <RuleOutcome procs={opts.procedures} procedure={form.procedure} exceptions={form.exceptions} onExceptions={(v) => set((x) => ({ ...x, exceptions: v }))}
            levels={opts.levels} level={form.level} onLevel={(v) => set((x) => ({ ...x, level: v }))} unchecked={form.on_unchecked}
            onUnchecked={(v) => set((x) => ({ ...x, on_unchecked: v }))} uncheckedOpts={opts.on_unchecked} />
          <Fld label="Hiệu lực từ ngày" hint="Bỏ trống: áp dụng ngay khi kích hoạt."><DateField value={form.valid_from} onChange={(e) => set((x) => ({ ...x, valid_from: e.target.value }))} /></Fld>
          <div className="af wide">
            <label className="af-label" htmlFor="plr-msg">Thông điệp <span className="req-star">*</span></label>
            <textarea id="plr-msg" ref={msgRef} className="input" rows={3} value={form.message} onChange={(e) => set((x) => ({ ...x, message: e.target.value }))}
              placeholder="vd: Khoảng nghỉ vừa trùng lịch công tác vừa có việc khẩn cấp: {danh_sach}." />
            <TokenButtons label="Chèn biến:" onInsert={(t) => insertToken(msgRef.current, form.message, t, (v) => set((x) => ({ ...x, message: v })))}
              tokens={opts.message_vars.map((k) => ({ token: `{${k}}`, title: VAR_TEXT[k] ?? k }))} />
            <span className="af-hint">{"{so_luong}"}: số mục của các điều kiện đạt (đã gộp trùng) · {"{danh_sach}"}: danh sách các mục đó · {"{ten_plugin}"}: tên các plugin được dùng.</span>
          </div>
        </div>
      </section>

      {detail ? <section className="card" aria-labelledby="plr-test-h">
        <h3 id="plr-test-h"><Icon name="flask" /> Chạy thử &amp; kích hoạt</h3>
        <div className="sub-card">
          <p className="small muted">Áp quy tắc lên các hồ sơ đang xử lý của thủ tục đã chọn với dữ liệu của các plugin đang kích hoạt; không ghi gì vào hồ sơ. Bắt buộc trước khi kích hoạt.</p>
          <div className="pl-row">
            <button type="button" className="btn" disabled={!!busy} onClick={() => act("dry", async () => {
              const r = await post(`/api/admin/plugin-rules/${detail.code}/dry-run`);
              setDetail((d) => (d ? { ...d, last_test: { dry_run: r } } : d));
            })}>{busy === "dry" ? <span className="spinner" /> : <Icon name="play" />} Chạy thử</button>
            <span className={`chip chip-${!dry ? "plain" : !dry.ok ? "err" : fresh ? "ok" : "warn"}`}>
              {!dry ? "Chưa chạy thử" : !dry.ok ? "Lần chạy thử gần nhất không thành công" : fresh ? `Đã chạy thử đúng bản hiện tại (${fmtDateTime(dry.at)})` : "Quy tắc đã sửa sau lần chạy thử — cần chạy lại"}</span>
          </div>
          {dry?.ok === false && <div className="banner err pl-mt"><Icon name="alert" /><ul className="pl-ul">{(dry.errors ?? []).map((e: string, i: number) => <li key={i}>{e}</li>)}</ul></div>}
          {dry?.ok && <div className="fade-in pl-result">
            <dl className="info-grid">
              <div><dt>Hồ sơ đã kiểm tra</dt><dd>{dry.checked}</dd></div><div><dt>Hồ sơ sẽ bị gắn kết quả</dt><dd>{dry.flagged_count}{dry.blocking_count ? ` (${dry.blocking_count} bị chặn)` : ""}</dd></div>
              <div><dt>Hồ sơ chưa kiểm tra được</dt><dd>{dry.unchecked}</dd></div>
            </dl>
            {dry.flagged?.length > 0 && <div className="table-wrap pl-mt"><table className="table small">
              <thead><tr><th>Mã hồ sơ</th><th>Thủ tục</th><th>Người nộp</th><th>Khoảng kiểm tra</th><th>Trạng thái</th><th>Kết quả sẽ gắn</th></tr></thead>
              <tbody>{dry.flagged.map((q: any) => <tr key={q.id}><td>{q.code ?? "Bản nháp"}</td><td>{q.procedure_label ?? q.procedure}</td><td>{q.owner}</td><td>{fmtDate(q.start_date)}–{fmtDate(q.end_date)}</td>
                <td><span className={`chip chip-${STATUS[q.status]?.tone ?? "plain"}`}>{STATUS[q.status]?.text ?? q.status}</span></td>
                <td><ul className="pl-ul">{q.issues.map((x: any, i: number) => <li key={i}><span className={`chip chip-${LEVEL_TONE[x.level] ?? "plain"}`}>{LEVEL_SHORT[x.level] ?? x.level}</span> {x.message}</li>)}</ul></td></tr>)}</tbody></table></div>}
          </div>}
        </div>
        <div className="sub-card">
          <h4>Kích hoạt</h4>
          {detail.activation_errors.length > 0 && <div className="callout warn"><Icon name="alert" size={16} /><div><b>Chưa kích hoạt được:</b>
            <ul className="pl-ul">{detail.activation_errors.map((e, i) => <li key={i}>{e}</li>)}</ul></div></div>}
          <Fld label="Ghi chú thay đổi" htmlFor="plr-note" hint="Ghi vào nhật ký kiểm toán.">
            <input id="plr-note" className="input" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
          </Fld>
          <div className="pl-row pl-mt">
            <button type="button" className="btn primary" disabled={!!busy || !fresh || detail.activation_errors.length > 0} onClick={() => act("act", async () => {
              const d = await post<CombinedDetail>(`/api/admin/plugin-rules/${detail.code}/activate`, { note: note.trim() || null });
              adopt(d); setNote(""); setMsg({ tone: "ok", text: `Đã kích hoạt phiên bản ${d.active_version}.` });
            })}>{busy === "act" ? <span className="spinner" /> : <Icon name="check" />} Kích hoạt</button>
            {running && <button type="button" className="btn warn-outline" disabled={!!busy} onClick={() => act("off", async () => {
              const d = await post<CombinedDetail>(`/api/admin/plugin-rules/${detail.code}/disable`, { note: note.trim() || null });
              adopt(d, dirty ? form : undefined); setNote(""); setMsg({ tone: "ok", text: "Đã tạm tắt quy tắc kết hợp." });
            }, false)}>{busy === "off" ? <span className="spinner" /> : <Icon name="pause" />} Tạm tắt</button>}
          </div>
        </div>
        <div className="sub-card">
          <h4>Phiên bản đã kích hoạt</h4>
          {detail.versions.length === 0 ? <p className="small muted">Chưa có phiên bản nào.</p> : (
            <div className="table-wrap"><table className="table small">
              <thead><tr><th>Phiên bản</th><th>Kích hoạt lúc</th><th>Ghi chú</th><th>Trạng thái</th><th className="actions" /></tr></thead>
              <tbody>{detail.versions.map((v) => {
                const on = running && detail.active_version === v.version;
                return <tr key={v.version}><td>Phiên bản {v.version}</td><td>{fmtDateTime(v.activated_at)}</td><td>{v.note || "—"}</td>
                  <td>{on ? <span className="chip chip-ok">Đang chạy</span> : detail.active_version === v.version ? <span className="chip chip-warn">Tạm tắt</span> : "—"}</td>
                  <td className="actions">{!on && <button type="button" className="btn sm" disabled={!!busy} onClick={() => act("rb" + v.version, async () => {
                    const d = await post<CombinedDetail>(`/api/admin/plugin-rules/${detail.code}/rollback`, { version: v.version, note: note.trim() || null });
                    adopt(d, dirty ? form : undefined); setMsg({ tone: "ok", text: `Đang chạy phiên bản ${v.version}.` });
                  }, false)}><Icon name="refresh" size={16} /> Dùng lại phiên bản này</button>}</td></tr>;
              })}</tbody></table></div>)}
        </div>
      </section> : <div className="banner info"><Icon name="info" /> Lưu nháp lần đầu để chạy thử và kích hoạt.</div>}
    </div>
  );
}
