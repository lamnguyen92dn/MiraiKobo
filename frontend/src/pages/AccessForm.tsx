import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { get } from "../api";
import { useApp } from "../AppContext";
import { useAgent } from "../agent/AgentDirector";
import type { FieldSpec } from "../agent/plan";
import AgentIndicator from "../components/AgentIndicator";
import AgentStatusBar from "../components/AgentStatusBar";
import DateField from "../components/fields/DateField";
import Select from "../components/fields/Select";
import AgentField, { type Opt } from "../components/fields/AgentField";
import Icon from "../components/Icon";
import ValidationPanel from "../components/ValidationPanel";
import WithdrawDialog, { WITHDRAWABLE } from "../components/WithdrawDialog";
import { useDraftForm } from "../components/useDraftForm";
import { ACTIONS, STATUS, sysCode } from "../labels";

const FIELDS = ["action", "beneficiary_id", "system_id", "from_role_id", "role_id", "valid_until", "purpose"];
const ACTION_OPTS: Opt[] = [{ value: "GRANT", label: "Cấp mới" }, { value: "CHANGE", label: "Thay đổi" }, { value: "REVOKE", label: "Thu hồi" }];
const ACTION_ICON: Record<string, string> = { GRANT: "plus", CHANGE: "edit", REVOKE: "minus" };

// Phụ thuộc: thao tác → người hưởng → hệ thống → (quyền hiện tại) → nhóm quyền → thời hạn → mục đích.
const specs = (v: Record<string, string>): FieldSpec[] => [
  { name: "action", kind: "segmented", label: "Loại đề nghị" },
  { name: "beneficiary_id", kind: "select", label: "Người hưởng quyền" },
  { name: "system_id", kind: "select", label: "Hệ thống" },
  ...(v.action && v.action !== "GRANT" ? [{ name: "from_role_id", kind: "select" as const, label: "Quyền hiện tại" }] : []),
  ...(v.action !== "REVOKE" ? [{ name: "role_id", kind: "select" as const, label: "Nhóm quyền" }] : []),
  { name: "valid_until", kind: "date", label: "Thời hạn đến" },
  { name: "purpose", kind: "textarea", label: "Mục đích sử dụng" },
];

export default function AccessForm() {
  const { user } = useApp();
  const { op } = useAgent();
  const [cat, setCat] = useState<any>(null);
  const catRef = { current: cat };
  const optionsOf = (field: string, v: Record<string, string>): string[] => {
    const c = catRef.current;
    if (field === "action") return ACTION_OPTS.map((o) => o.value);
    if (!c) return []; // danh mục chưa tải: không có option → bộ điều phối chờ, không chọn sai
    if (field === "system_id") return c.systems.map((s: any) => s.id);
    if (field === "beneficiary_id") return ["", ...c.members_i_can_request_for.map((m: any) => m.id)];
    if (field === "role_id" || field === "from_role_id") return (c.systems.find((s: any) => s.id === v.system_id)?.roles ?? []).map((r: any) => r.id);
    return [];
  };
  const f = useDraftForm({ procedure: "access", screen: "ACCESS_REQUEST", fields: FIELDS, specs, options: optionsOf });
  const loc = useLocation() as { state?: { draftId?: string } };
  const [card, setCard] = useState<HTMLElement | null>(null);
  useEffect(() => { get("/api/access/catalog").then(setCat).catch(() => setCat({ systems: [], members_i_can_request_for: [], my_current_roles: [] })); }, [f.draft?.status]);
  useEffect(() => { if (loc.state?.draftId) f.load(loc.state.draftId); }, [loc.state?.draftId]); // eslint-disable-line react-hooks/exhaustive-deps

  const [wd, setWd] = useState(false);
  const v = f.values;
  const ui = f.fieldUi;
  const lock = !f.editable;
  const myOp = op && op.screen === "ACCESS_REQUEST" ? op : null;
  const systemOpts: Opt[] = (cat?.systems ?? []).map((s: any) => ({ value: s.id, label: s.name }));
  const roles = cat?.systems.find((s: any) => s.id === v.system_id)?.roles ?? [];
  const roleOpts: Opt[] = roles.map((r: any) => ({ value: r.id, label: `${r.name} (${r.sensitivity}${r.max_days ? `, tối đa ${r.max_days} ngày` : ""})` }));
  const benOpts: Opt[] = [{ value: "", label: `${user?.full_name ?? "Bản thân"} (bản thân)` }, ...(cat?.members_i_can_request_for ?? []).map((m: any) => ({ value: m.id, label: m.full_name }))];
  const st = f.draft ? STATUS[f.draft.status] : null;
  const route = f.draft?.last_validation?.computed?.route as any[] | undefined;
  const lbl = (opts: Opt[], val?: string) => opts.find((o) => o.value === val)?.label ?? val;
  const seg = ui.action;

  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>Đề nghị quyền truy cập</h1>
        {st && <span className={`chip chip-${st.tone}`}>{st.text}</span>}
        {f.draft?.code && <span className="chip chip-plain">{f.draft.code}</span>}
      </header>
      <AgentStatusBar screen="ACCESS_REQUEST" />
      <div className="banner info"><Icon name="info" /> Bạn đang tạo đề nghị. Quyền chỉ được xử lý sau phê duyệt; hệ thống không thay đổi quyền thật.</div>
      {f.presentationMismatch && !myOp && (
        <div className="banner warn"><Icon name="alert" /> Một số trường chưa hiển thị đúng giá trị bản nháp trên máy chủ. <button className="link" onClick={f.reload}>Tải lại bản nháp</button></div>
      )}
      <section className="card form-card" ref={setCard}>
        <AgentIndicator screen="ACCESS_REQUEST" container={card} el={f.elOf} />
        <h3>Thông tin đề nghị</h3>
        <div ref={f.bindField("action")} className={`af af-wide ${seg?.state ? `af-${seg.state}` : ""}`} data-field="action" data-agent-state={seg?.state ?? ""}>
          <div className="af-label-row"><span className="af-label" id="lbl-action">Loại đề nghị <span className="req-star">*</span></span>
            {(seg?.state === "selecting") && <span className="af-badge af-badge-run">Đang chọn</span>}
            {seg?.state === "filled" && <span className="af-badge af-badge-done"><Icon name="check" size={12} /> Trợ lý đã điền</span>}</div>
          <div className="segmented" role="radiogroup" aria-labelledby="lbl-action">
            {ACTION_OPTS.map((o, i) => (
              <button key={o.value} type="button" role="radio" aria-checked={v.action === o.value} disabled={lock}
                className={`${v.action === o.value ? "on" : ""} ${seg?.state === "selecting" && seg.highlight === i ? "hl" : ""}`}
                onClick={() => f.userChange("action", o.value)}>
                <Icon name={ACTION_ICON[o.value]} size={16} /> {o.label}</button>
            ))}
          </div>
          {f.suggest.action !== undefined && <div className="af-suggest">Trợ lý đề xuất: <b>{ACTIONS[f.suggest.action] ?? f.suggest.action}</b> <button type="button" className="link" onClick={() => f.acceptSuggestion("action")}>Dùng giá trị này</button></div>}
        </div>
        <div className="row2">
          <AgentField id="f-beneficiary_id" label="Người hưởng quyền" required ui={ui.beneficiary_id} bindRef={f.bindField("beneficiary_id")} options={benOpts}
            suggestion={f.suggest.beneficiary_id} suggestionLabel={lbl(benOpts, f.suggest.beneficiary_id)} onAccept={() => f.acceptSuggestion("beneficiary_id")}>
            <Select disabled={lock || !cat} options={benOpts} {...f.handlers("beneficiary_id")} />
          </AgentField>
          <AgentField id="f-system_id" label="Hệ thống" required ui={ui.system_id} bindRef={f.bindField("system_id")} options={systemOpts}
            suggestion={f.suggest.system_id} suggestionLabel={lbl(systemOpts, f.suggest.system_id)} onAccept={() => f.acceptSuggestion("system_id")}
            hint={!cat ? "Đang tải danh mục…" : undefined}>
            <Select disabled={lock || !cat} placeholder="Chọn hệ thống" options={systemOpts} {...f.handlers("system_id")} />
          </AgentField>
        </div>
        <div className="row2">
          {v.action && v.action !== "GRANT" && (
            <AgentField id="f-from_role_id" label="Quyền hiện tại" required ui={ui.from_role_id} bindRef={f.bindField("from_role_id")} options={roleOpts}
              suggestion={f.suggest.from_role_id} suggestionLabel={lbl(roleOpts, f.suggest.from_role_id)} onAccept={() => f.acceptSuggestion("from_role_id")}>
              <Select disabled={lock || !v.system_id} placeholder="Chọn" options={roleOpts} {...f.handlers("from_role_id")} />
            </AgentField>
          )}
          {v.action !== "REVOKE" && (
            <AgentField id="f-role_id" label="Nhóm quyền" required ui={ui.role_id} bindRef={f.bindField("role_id")} options={roleOpts}
              suggestion={f.suggest.role_id} suggestionLabel={lbl(roleOpts, f.suggest.role_id)} onAccept={() => f.acceptSuggestion("role_id")}
              hint={v.system_id ? undefined : "Chọn hệ thống trước"}>
              <Select disabled={lock || !v.system_id} placeholder="Chọn nhóm quyền" options={roleOpts} {...f.handlers("role_id")} />
            </AgentField>
          )}
          <AgentField id="f-valid_until" label="Thời hạn đến" ui={ui.valid_until} bindRef={f.bindField("valid_until")}
            suggestion={f.suggest.valid_until} onAccept={() => f.acceptSuggestion("valid_until")} error={f.fieldError("valid_until")}>
            <DateField className={ui.valid_until?.preview ? "previewing" : ""} disabled={lock} min={f.minDate} {...f.handlers("valid_until")} />
          </AgentField>
        </div>
        <AgentField id="f-purpose" label="Mục đích sử dụng" required ui={ui.purpose} bindRef={f.bindField("purpose")} wide
          suggestion={f.suggest.purpose} onAccept={() => f.acceptSuggestion("purpose")} hint={<span className="counter">{(v.purpose ?? "").length}/500</span>}>
          <textarea className="input" rows={3} maxLength={500} disabled={lock} {...f.handlers("purpose")} />
        </AgentField>
        {cat && <p className="small muted">Quyền hiện có: {cat.my_current_roles.map((g: any) => { const sy = cat.systems.find((x: any) => x.id === g.system_id);
          return `${sy?.name ?? sysCode(g.system_id)} — ${sy?.roles.find((r: any) => r.id === g.role_id)?.name ?? g.role_id}`; }).join("; ") || "không"}</p>}
        {f.notice && <div className={`banner ${f.notice.tone}`} role="status">{f.notice.text}</div>}
      </section>
      <ValidationPanel v={myOp && myOp.phase !== "ready" ? null : f.draft?.last_validation ?? null}
        pendingNote={myOp ? "Kết quả kiểm tra của máy chủ sẽ hiện sau khi trợ lý điền xong." : undefined} />
      {route && route.length > 0 && !myOp && (
        <section className="card fade-in"><h3>Tuyến phê duyệt</h3>
          <ol className="route">{route.map((s) => <li key={s.step}><span className="num">{s.step}</span><b>{s.label ?? "Người duyệt"}</b><small>{s.approver_name}</small></li>)}</ol>
        </section>
      )}
      <div className="actions-bar sticky">
        {f.draft && f.editable && <button type="button" className="btn ghost" disabled={f.agentActive} onClick={f.cancel}>Hủy bản nháp</button>}
        {f.draft && WITHDRAWABLE.includes(f.draft.status) && <button type="button" className="btn danger-outline" onClick={() => setWd(true)}>Hủy yêu cầu</button>}
        {wd && f.draft && <WithdrawDialog req={f.draft} onClose={() => { setWd(false); f.reload(); }} onDone={(r) => { setWd(false); f.load(r.id); }} />}
        <button type="button" className="link small" onClick={f.reset}>Tạo đề nghị mới</button>
        <span className="grow" />
        <button type="button" className="btn" disabled={!f.editable || f.busy || f.agentActive} onClick={f.save}><Icon name="file" size={16} /> Lưu nháp</button>
        <button type="button" className="btn primary" disabled={!f.canSubmit} onClick={f.submit} data-testid="submit">
          {f.submitting ? <span className="spinner" /> : <Icon name="send" size={16} />} Gửi đề nghị</button>
      </div>
    </div>
  );
}
