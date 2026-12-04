// Trang Plugin (module plugin_admin, quyền plugins.manage): danh sách plugin dữ liệu ngoài + trình khai báo (từng bước hoặc
// chi tiết) + kiểm tra & kích hoạt. Khai báo bằng trò chuyện đi qua Trợ lý hành chính (thao tác plugin_admin.*): trợ lý lưu
// bản nháp rồi mở trang này; trang gửi kèm biểu mẫu đang soạn làm ngữ cảnh. Máy chủ là nơi kiểm quyền và xác thực khai báo.
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../../AppContext";
import { provideUiContext } from "../../agent/uiContext";
import { Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { ApiError, api, get } from "../../api";
import { useAgent } from "../../agent/AgentDirector";
import Icon from "../../components/Icon";
import { fmtDateTime } from "../../labels";
import { download, newForm, stable, withExtra, STATUS_TEXT, toDefinition, toForm, type Form, type Options, type PluginDetail, type PluginRow } from "./model";
import { AgentSection, FactsSection, GeneralSection, MappingSection, RulesSection, WebhookSection } from "./Sections";
import { GUIDED_STEPS, GuidedStep, Stepper, stepIssues, type Probe } from "./Guided";
import { CombinedEditor, CombinedList } from "./CombinedRules";
import { TypeEditor, TypesList } from "./DataTypes";
import { SecretsCard } from "./Secrets";
import TestActivate from "./TestActivate";
import WebhookPanel from "./WebhookPanel";

export const PLUGIN_ROUTE = "/quan-tri/plugin";

export default function PluginAdmin() {
  const { setCurrentScreen } = useApp();
  useEffect(() => { setCurrentScreen("PLUGIN_ADMIN"); }, [setCurrentScreen]);
  return (
    <Routes>
      <Route index element={<PluginList />} />
      <Route path="moi" element={<PluginEditor />} />
      <Route path="loai-du-lieu/moi" element={<TypeEditor base={PLUGIN_ROUTE} />} />
      <Route path="loai-du-lieu/:code" element={<TypeEditor base={PLUGIN_ROUTE} />} />
      <Route path="quy-tac/moi" element={<CombinedEditor base={PLUGIN_ROUTE} />} />
      <Route path="quy-tac/:code" element={<CombinedEditor base={PLUGIN_ROUTE} />} />
      <Route path=":code" element={<PluginEditor />} />
    </Routes>
  );
}

function useOptions() {
  const [opts, setOpts] = useState<Options | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { get<Options>("/api/admin/plugins/options").then(setOpts).catch((e) => setErr(e.message)); }, []);
  return { opts, err };
}

// ---------------- Danh sách ----------------
function PluginList() {
  const { goTo } = useAgent();
  const { opts, err: optErr } = useOptions();
  const [rows, setRows] = useState<PluginRow[] | null>(null);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { get<PluginRow[]>("/api/admin/plugins").then(setRows).catch((e) => { setErr(e.message); setRows([]); }); }, []);
  const dtName = (c: string) => opts?.data_types.find((d) => d.code === c)?.name ?? c;
  async function importFile(file: File) {
    setErr("");
    let def: any;
    try { def = JSON.parse(await file.text()); } catch { setErr(`Tệp ${file.name} không phải JSON hợp lệ.`); return; }
    if (!def || typeof def !== "object" || Array.isArray(def)) { setErr("Tệp khai báo phải là một đối tượng JSON (một plugin)."); return; }
    const exists = !!def.code && (rows ?? []).some((r) => r.code === def.code);
    goTo(exists ? `${PLUGIN_ROUTE}/${encodeURIComponent(def.code)}` : `${PLUGIN_ROUTE}/moi`, { state: { imported: def, fileName: file.name } });
  }
  return (
    <div className="page">
      <header className="page-head"><div><h1 tabIndex={-1}>Plugin dữ liệu ngoài</h1>
        <p className="sub">Kết nối hệ thống có sẵn (lịch công tác, công việc…) và quy tắc đi kèm. Có thể nhờ Trợ lý hành chính khai báo:
          mô tả hệ thống ngoài hoặc đính kèm tài liệu API trong khung trợ lý.</p></div><span className="grow" />
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) importFile(f); }} />
        <button className="btn" onClick={() => fileRef.current?.click()}><Icon name="download" /> Nhập từ tệp khai báo (JSON)</button>
        <button className="btn primary" onClick={() => goTo(`${PLUGIN_ROUTE}/moi`)}><Icon name="plus" /> Thêm plugin</button>
      </header>
      {(err || optErr) && <div className="banner err" role="alert"><Icon name="alert" /> {err || optErr}</div>}
      <section className="card table-card">
        {rows === null ? <p className="muted pad">Đang tải…</p> : rows.length === 0 ? <p className="muted pad">Chưa có plugin nào. Bấm “Thêm plugin” hoặc nhập từ tệp khai báo.</p> : (
          <div className="table-wrap"><table className="table">
            <thead><tr><th>Tên plugin</th><th>Loại dữ liệu chuẩn</th><th>Trạng thái</th><th>Phiên bản đang chạy</th></tr></thead>
            <tbody className="fade-in">{rows.map((r) => (
              <tr key={r.code}>
                <td><button className="link strong" onClick={() => goTo(`${PLUGIN_ROUTE}/${encodeURIComponent(r.code)}`)}>{r.name}</button><small className="mono">{r.code}</small></td>
                <td>{dtName(r.data_type)}</td>
                <td><span className={`chip chip-${STATUS_TEXT[r.status]?.tone ?? "plain"}`}>{STATUS_TEXT[r.status]?.text ?? r.status}</span></td>
                <td>{r.status === "active" && r.active_version ? `Phiên bản ${r.active_version}` : r.active_version ? `Phiên bản ${r.active_version} (tạm tắt)` : "—"}
                  <small>Cập nhật {fmtDateTime(r.updated_at)}</small></td>
              </tr>))}</tbody></table></div>
        )}
      </section>
      <CombinedList base={PLUGIN_ROUTE} />
      <details className="pl-shared">
        <summary>Thiết lập dùng chung: loại dữ liệu chuẩn, khóa kết nối</summary>
        <TypesList base={PLUGIN_ROUTE} />
        <SecretsCard />
      </details>
    </div>
  );
}

// ---------------- Trình khai báo ----------------
const STEPS = ["Kết nối", "Nhận dữ liệu chủ động (webhook)", "Ánh xạ trường", "Dữ kiện", "Thao tác cho trợ lý", "Quy tắc đi kèm"];
type Mode = "guided" | "detail";
const MODE_KEY = "tthc.plugin.editorMode";
function loadMode(): Mode { try { return localStorage.getItem(MODE_KEY) === "detail" ? "detail" : "guided"; } catch { return "guided"; } }
function saveMode(m: Mode) { try { localStorage.setItem(MODE_KEY, m); } catch { /* chế độ riêng tư: bỏ qua */ } }

function PluginEditor() {
  const { code } = useParams();
  const loc = useLocation() as { key: string; state?: { imported?: Record<string, any>; fileName?: string; agentRefresh?: string } };
  const nav = useNavigate();
  const { goTo } = useAgent();
  const { opts, err: optErr } = useOptions();
  const imported = loc.state?.imported;
  const [detail, setDetail] = useState<PluginDetail | null>(null);
  const [form, setForm] = useState<Form | null>(code ? null : imported ? toForm(imported) : newForm());
  const [savedSnap, setSavedSnap] = useState<string>("");
  const [errors, setErrors] = useState<string[] | null>(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(imported ? { tone: "info", text: `Đã nạp khai báo từ tệp ${loc.state?.fileName ?? ""}. Kiểm tra từng phần rồi bấm “Lưu nháp”.` } : null);
  const [loadErr, setLoadErr] = useState("");
  const [mode, setModeState] = useState<Mode>(loadMode);
  const [gstep, setGstep] = useState(0);
  const [probe, setProbe] = useState<Probe | null>(null);
  const setMode = (m: Mode) => { setModeState(m); saveMode(m); };

  // Loại dữ liệu chuẩn + trường bổ sung của plugin: mọi phần (ánh xạ, dữ kiện, kiểm tra, webhook) đều thấy trường bổ sung.
  const dtype = useMemo(() => withExtra(opts?.data_types.find((d) => d.code === form?.data_type), form?.extra_fields ?? []),
    [opts, form?.data_type, form?.extra_fields]);
  const snap = (f: Form) => stable(toDefinition(f, opts?.data_types.find((d) => d.code === f.data_type)));

  function adopt(d: PluginDetail, keepForm?: Form) {
    setDetail(d); setErrors(d.errors);
    const f = keepForm ?? toForm(d.definition);
    setSavedSnap(snap(toForm(d.definition)));
    setForm(f);
  }
  const agentRefresh = loc.state?.agentRefresh;
  useEffect(() => {
    if (!code) return;
    get<PluginDetail>(`/api/admin/plugins/${encodeURIComponent(code)}`).then((d) => {
      adopt(d, imported && !agentRefresh ? toForm(imported) : undefined);
      if (agentRefresh) {
        setGstep(0); setProbe(null);
        setMsg({ tone: "info", text: "Trợ lý hành chính đã lưu bản nháp này. Xem lại từng phần, rồi kiểm tra kết nối, chạy thử và kích hoạt ở khối bên dưới." });
      }
    }).catch((e) => setLoadErr(e.message));
  }, [code, agentRefresh]); // eslint-disable-line react-hooks/exhaustive-deps
  // Danh mục tải sau bản khai báo: tính lại ảnh chụp đã lưu theo loại dữ liệu (lọc ánh xạ theo trường chuẩn).
  useEffect(() => { if (opts && detail) setSavedSnap(snap(toForm(detail.definition))); }, [opts]); // eslint-disable-line react-hooks/exhaustive-deps

  const saved = !!detail;
  const dirty = !!form && (!saved || snap(form) !== savedSnap);
  const set = (fn: (f: Form) => Form) => setForm((f) => (f ? fn(f) : f));
  // Ngữ cảnh cho Trợ lý hành chính: biểu mẫu đang soạn (kể cả phần chưa lưu) để trợ lý sửa trên đúng bản này.
  const uiCtx = useRef<() => unknown>(() => null);
  uiCtx.current = () => (form ? { kind: "plugin", code: detail?.code ?? (form.code || null), dirty, definition: toDefinition(form, dtype) } : null);
  useEffect(() => provideUiContext("plugin_editor", () => uiCtx.current()), []);

  async function save(): Promise<PluginDetail | null> {
    if (!form) return null;
    setBusy(true); setMsg(null);
    try {
      const d = await api<PluginDetail>("PUT", "/api/admin/plugins", { definition: toDefinition(form, dtype) });
      adopt(d);
      if (!code || code !== d.code) nav(`${PLUGIN_ROUTE}/${encodeURIComponent(d.code)}`, { replace: true, state: null });
      setMsg(d.errors.length ? { tone: "warn", text: `Đã lưu nháp. Khai báo còn ${d.errors.length} lỗi cần sửa trước khi chạy thử và kích hoạt.` }
        : { tone: "ok", text: "Đã lưu nháp. Khai báo hợp lệ." });
      return d;
    } catch (e: any) {
      setMsg({ tone: "err", text: e instanceof ApiError && e.status === 422 ? `Chưa lưu được: ${e.message}` : e.message });
      return null;
    } finally { setBusy(false); }
  }
  const ensureSaved = async () => (dirty ? save() : detail);

  if (loadErr || optErr) return <div className="page"><div className="banner err" role="alert"><Icon name="alert" /> {loadErr || optErr}</div>
    <div><button className="btn" onClick={() => goTo(PLUGIN_ROUTE)}><Icon name="left" /> Về danh sách plugin</button></div></div>;
  if (!form || !opts) return <div className="page"><p className="muted">Đang tải…</p></div>;

  const st = detail ? STATUS_TEXT[detail.status] : null;
  const importMismatch = imported && detail && imported.data_type && imported.data_type !== detail.data_type;
  const p = { f: form, set, opts, dtype, saved };
  const issues = stepIssues(form, dtype, saved);
  return (
    <div className="page">
      <header className="page-head">
        <button className="icon-btn" aria-label="Về danh sách plugin" onClick={() => goTo(PLUGIN_ROUTE)}><Icon name="left" /></button>
        <div><h1 tabIndex={-1}>{saved ? detail!.name : "Thêm plugin"} {st && <span className={`chip chip-${st.tone}`}>{st.text}</span>}</h1>
          <p className="sub">{saved ? <>{dtype?.name ?? detail!.data_type} · nguồn: {form.data_source === "webhook" ? "webhook" : "gọi API"}{detail!.active_version ? ` · phiên bản đang chạy: ${detail!.active_version}` : " · chưa kích hoạt"}</> : "Khai báo kết nối, ánh xạ, dữ kiện, thao tác và quy tắc"}</p></div>
        <span className="grow" />
        {dirty && <span className="chip chip-warn">Chưa lưu</span>}
        <div className="segmented two pl-mode" role="radiogroup" aria-label="Cách khai báo">
          {([["guided", "Từng bước"], ["detail", "Chi tiết"]] as const).map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={mode === k}
            className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{t}</button>)}
        </div>
        <button className="btn" onClick={() => download(`${form.code || "plugin"}.json`, toDefinition(form, dtype))}><Icon name="download" /> Xuất tệp khai báo</button>
        <button className="btn primary" disabled={busy || !dirty} onClick={save}>{busy ? <span className="spinner" /> : <Icon name="file" />} Lưu nháp</button>
      </header>
      {importMismatch && <div className="banner warn"><Icon name="alert" /> Tệp nhập có loại dữ liệu chuẩn khác plugin đã lưu cùng mã; máy chủ sẽ từ chối. Hãy đổi mã để tạo plugin mới.</div>}
      {msg && <div className={`banner ${msg.tone}`} role="status">{msg.text}</div>}
      {errors && errors.length > 0 && <div className="banner warn" role="alert"><Icon name="alert" /><div>
        <b>Khai báo đã lưu còn {errors.length} lỗi</b> <span className="small">(vẫn lưu được nháp để soạn tiếp)</span>
        <ul className="pl-ul">{errors.map((e, i) => <li key={i}>{e}</li>)}</ul></div></div>}


      {mode === "guided" ? <section className="card">
        <Stepper step={gstep} setStep={setGstep} issues={issues} />
        <div className="pl-panel fade-in" key={`g${gstep}`}>
          <GuidedStep step={gstep} {...p} probe={probe} setProbe={setProbe} toDef={() => toDefinition(form, dtype)} />
        </div>
        {issues[gstep].length > 0 && <div className="callout warn pl-mt"><Icon name="alert" size={16} /><span>Còn thiếu: {issues[gstep].join("; ")}.</span></div>}
        <div className="form-actions">
          {gstep > 0 && <button className="btn ghost" onClick={() => setGstep(gstep - 1)}><Icon name="left" size={16} /> {GUIDED_STEPS[gstep - 1]}</button>}
          <span className="grow" />
          {gstep < GUIDED_STEPS.length - 1 && <button className="btn" onClick={() => setGstep(gstep + 1)}>{GUIDED_STEPS[gstep + 1]} <Icon name="chevron" size={16} /></button>}
          <button className="btn primary" disabled={busy || !dirty} onClick={save}>{busy ? <span className="spinner" /> : <Icon name="file" size={16} />} Lưu nháp</button>
        </div>
        {gstep === GUIDED_STEPS.length - 1 && saved && !dirty && <p className="small muted">Bước tiếp theo: chạy thử quy tắc và kích hoạt ở khối “Kiểm tra &amp; kích hoạt” bên dưới.</p>}
      </section> : <section className="card">
        <div className="tabs" role="tablist" aria-label="Các phần khai báo">
          {STEPS.map((t, i) => <button key={t} role="tab" id={`pl-tab-${i}`} aria-controls="pl-panel" aria-selected={step === i}
            className={step === i ? "on" : ""} onClick={() => setStep(i)}>{i + 1}. {t}</button>)}
        </div>
        <div role="tabpanel" id="pl-panel" aria-labelledby={`pl-tab-${step}`} className="pl-panel fade-in" key={step}>
          {step === 0 && <GeneralSection {...p} />}
          {step === 1 && <WebhookSection {...p} />}
          {step === 2 && <MappingSection {...p} />}
          {step === 3 && <FactsSection {...p} />}
          {step === 4 && <AgentSection {...p} />}
          {step === 5 && <RulesSection {...p} />}
        </div>
        <div className="form-actions">
          {step > 0 && <button className="btn ghost" onClick={() => setStep(step - 1)}><Icon name="left" size={16} /> {STEPS[step - 1]}</button>}
          <span className="grow" />
          {step < STEPS.length - 1 && <button className="btn" onClick={() => setStep(step + 1)}>{STEPS[step + 1]} <Icon name="chevron" size={16} /></button>}
          <button className="btn primary" disabled={busy || !dirty} onClick={save}>{busy ? <span className="spinner" /> : <Icon name="file" size={16} />} Lưu nháp</button>
        </div>
      </section>}

      {detail ? <TestActivate key={detail.code} detail={detail} dtype={dtype} dirty={dirty} ensureSaved={ensureSaved} defaultUser={probe?.user?.username}
        onDetail={(d) => { const keep = dirty ? form : undefined; adopt(d, keep); }} />
        : <div className="banner info"><Icon name="info" /> Lưu nháp lần đầu để kiểm tra kết nối, chạy thử quy tắc và kích hoạt.</div>}
      {/* Không đặt key theo mã: khi plugin mới được lưu lần đầu (để tạo khóa ký), khối phải giữ nguyên trạng thái để hiện khóa vừa tạo. */}
      {form.webhook.enabled && <WebhookPanel detail={detail} dtype={dtype} form={form} dirty={dirty} ensureSaved={ensureSaved} />}
    </div>
  );
}
