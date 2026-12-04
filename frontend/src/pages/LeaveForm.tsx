import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { get } from "../api";
import { useApp } from "../AppContext";
import { useAgent } from "../agent/AgentDirector";
import type { FieldSpec } from "../agent/plan";
import AgentIndicator from "../components/AgentIndicator";
import AgentStatusBar from "../components/AgentStatusBar";
import AgentField, { type Opt } from "../components/fields/AgentField";
import DateField from "../components/fields/DateField";
import Select from "../components/fields/Select";
import Icon from "../components/Icon";
import ValidationPanel from "../components/ValidationPanel";
import WithdrawDialog, { WITHDRAWABLE } from "../components/WithdrawDialog";
import { useDraftForm } from "../components/useDraftForm";
import { STATUS } from "../labels";

const FIELDS = ["leave_type", "personal_event", "start_date", "end_date", "treatment_type", "evidence_type", "evidence_no", "location_id",
  "reason", "handover_note", "dept_approver_id", "company_approver_id"];
// Danh mục động lấy từ /api/leave/options (địa điểm, ứng viên lãnh đạo theo vị trí) — không lấy từ ảnh hay từ mô hình.
// extra = hình thức có quy trình theo bộ quy tắc đang áp dụng ngoài 3 loại cơ bản (ví dụ Ốm từ v7); sick = danh mục giấy tờ theo Điều 47.
const DYN: { locations: Opt[]; approvers: Record<string, Opt[]>; regime: Opt[]; extra: Opt[];
  sick: { treatments: Opt[]; evidence: Record<string, Opt[]> } | null } = { locations: [], approvers: {}, regime: [], extra: [], sick: null };
export const LEAVE_TYPES: Opt[] = [
  { value: "ANNUAL", label: "Nghỉ phép năm" },
  { value: "PERSONAL_PAID", label: "Nghỉ việc riêng hưởng lương" },
  { value: "UNPAID", label: "Nghỉ không hưởng lương" },
];
export const EVENTS: Opt[] = [
  { value: "SELF_MARRIAGE", label: "Bản thân kết hôn" }, { value: "CHILD_MARRIAGE", label: "Con kết hôn" },
  { value: "CLOSE_FAMILY_DEATH", label: "Cha/mẹ, vợ/chồng, con mất" }, { value: "GRANDPARENT_SIBLING_DEATH", label: "Ông bà, anh chị em ruột mất" },
  { value: "WIFE_GIVES_BIRTH", label: "Vợ sinh" }, { value: "PARENT_OR_SIBLING_MARRIAGE", label: "Cha/mẹ hoặc anh chị em kết hôn" },
];

// Thứ tự đọc + phụ thuộc: loại nghỉ → (trường hợp) → từ ngày → đến ngày → lý do → bàn giao.
const specs = (v: Record<string, string>): FieldSpec[] => [
  { name: "leave_type", kind: "select", label: "Loại nghỉ" },
  ...(v.leave_type === "PERSONAL_PAID" ? [{ name: "personal_event", kind: "select" as const, label: "Trường hợp" }] : []),
  { name: "start_date", kind: "date", label: "Từ ngày" },
  { name: "end_date", kind: "date", label: "Đến ngày" },
  ...(v.leave_type === "SICK" ? [{ name: "treatment_type", kind: "select" as const, label: "Hình thức điều trị" },
    { name: "evidence_type", kind: "select" as const, label: "Giấy tờ chứng minh" },
    { name: "evidence_no", kind: "text" as const, label: "Số giấy tờ" }] : []),
  { name: "location_id", kind: "select", label: "Địa điểm" },
  { name: "reason", kind: "textarea", label: "Lý do" },
  { name: "handover_note", kind: "textarea", label: "Bàn giao công việc" },
  { name: "dept_approver_id", kind: "select", label: "Lãnh đạo Phòng duyệt" },
  { name: "company_approver_id", kind: "select", label: "Lãnh đạo Công ty duyệt" },
];
const evidenceOpts = (tr?: string): Opt[] => !DYN.sick ? [] : tr ? DYN.sick.evidence[tr] ?? [] : Object.values(DYN.sick.evidence).flat();
const optionsOf = (f: string) => f === "leave_type" ? [...LEAVE_TYPES, ...DYN.extra].map((o) => o.value) : f === "personal_event" ? EVENTS.map((o) => o.value)
  : f === "location_id" ? DYN.locations.map((o) => o.value) : f === "treatment_type" ? (DYN.sick?.treatments ?? []).map((o) => o.value)
  : f === "evidence_type" ? evidenceOpts().map((o) => o.value) : (DYN.approvers[f] ?? []).map((o) => o.value);

export default function LeaveForm() {
  const f = useDraftForm({ procedure: "leave", screen: "LEAVE_REGISTRATION", fields: FIELDS, specs, options: optionsOf });
  const { user } = useApp();
  const { op } = useAgent();
  const loc = useLocation() as { state?: { draftId?: string; agentDraft?: string } };
  const [ctx, setCtx] = useState<any>(null);
  const [card, setCard] = useState<HTMLElement | null>(null);
  useEffect(() => { get("/api/leave/context").then(setCtx).catch(() => {}); }, [f.draft?.status]);
  const [opts, setOpts] = useState<any>(null);
  const [year, setYear] = useState<number | null>(null);
  const [sum, setSum] = useState<any>(null);
  useEffect(() => {
    get("/api/leave/options").then((o) => {
      DYN.locations = o.locations.map((l: any) => ({ value: l.id, label: l.name }));
      DYN.approvers = Object.fromEntries(Object.entries(o.approvers?.options ?? {}).map(([k, v]: any) => [k, v.map((x: any) => ({ value: x.id, label: x.name }))]));
      DYN.regime = o.leave_types.filter((t: any) => t.workflow_status !== "supported").map((t: any) => ({ value: t.code, label: t.label }));
      DYN.extra = o.leave_types.filter((t: any) => t.workflow_status === "supported" && !LEAVE_TYPES.some((b) => b.value === t.code))
        .map((t: any) => ({ value: t.code, label: t.code === "SICK" ? "Nghỉ ốm (chế độ BHXH)" : t.label }));
      DYN.sick = o.sick ? { treatments: o.sick.treatments, evidence: o.sick.evidence } : null;
      setOpts(o);
    }).catch(() => {});
  }, []);
  // Năm xem chỉ lọc tóm tắt/danh sách (RUI-08); không đổi ngày hiện tại của máy chủ.
  useEffect(() => { get(`/api/leave/summary${year ? `?year=${year}` : ""}`).then((s) => { setSum(s); if (!year) setYear(s.year); }).catch(() => {}); },
    [year, f.draft?.status]); // eslint-disable-line react-hooks/exhaustive-deps
  // Người dùng tự mở hồ sơ cũ (từ Hồ sơ của tôi): hiển thị bình thường, không chạy animation.
  useEffect(() => { if (loc.state?.draftId) f.load(loc.state.draftId); }, [loc.state?.draftId]); // eslint-disable-line react-hooks/exhaustive-deps

  const [wd, setWd] = useState(false);
  const v = f.values;
  const ui = f.fieldUi;
  const missing = new Set(f.draft?.last_validation?.missing_for_submit ?? []);
  const lock = !f.editable;
  const myOp = op && op.screen === "LEAVE_REGISTRATION" ? op : null;
  const showHandover = missing.has("handover_note") || !!v.handover_note || !!f.draft?.data.handover_note;
  const st = f.draft ? STATUS[f.draft.status] : null;
  const route = f.draft?.last_validation?.computed?.route as any[] | undefined;
  const sugLabel = (_field: string, val: string) => [...LEAVE_TYPES, ...DYN.extra, ...EVENTS, ...(DYN.sick?.treatments ?? []), ...evidenceOpts()]
    .find((o) => o.value === val)?.label ?? val;
  const isSick = v.leave_type === "SICK";
  const comp = f.draft?.last_validation?.computed ?? {};
  const typeOpts = [...LEAVE_TYPES, ...DYN.extra];

  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>Đăng ký nghỉ phép</h1>
        {st && <span className={`chip chip-${st.tone}`}>{st.text}</span>}
        {f.draft?.code && <span className="chip chip-plain">{f.draft.code}</span>}
        <span className="grow" />
        <button type="button" className="btn ghost sm" onClick={f.reset}>Tạo biểu mẫu mới</button>
      </header>
      <AgentStatusBar screen="LEAVE_REGISTRATION" />
      {!myOp && f.draft && f.draft.created_via === "agent" && f.editable && (
        <div className="banner info"><Icon name="info" /> Trợ lý đã điền bản nháp. Vui lòng kiểm tra trước khi gửi.</div>
      )}
      {f.presentationMismatch && !myOp && (
        <div className="banner warn"><Icon name="alert" /> Một số trường chưa hiển thị đúng giá trị bản nháp trên máy chủ (thao tác đã dừng giữa chừng). <button className="link" onClick={f.reload}>Tải lại bản nháp</button></div>
      )}
      {sum && <BalanceCard sum={sum} year={year} setYear={setYear} />}
      <div className="form-grid">
        <section className="card form-card" ref={setCard}>
          <AgentIndicator screen="LEAVE_REGISTRATION" container={card} el={f.elOf} />
          <h3><Icon name="file" /> Thông tin nghỉ</h3>
          <dl className="who-line">
            <div><dt>Họ và tên</dt><dd id="f-name">{user?.full_name ?? ""}</dd></div>
            <div><dt>Đơn vị</dt><dd id="f-unit">{user?.unit_name ?? ""}</dd></div>
          </dl>
          <AgentField id="f-leave_type" label="Loại nghỉ" required ui={ui.leave_type} bindRef={f.bindField("leave_type")} options={typeOpts}
            suggestion={f.suggest.leave_type} suggestionLabel={sugLabel("leave_type", f.suggest.leave_type)} onAccept={() => f.acceptSuggestion("leave_type")}>
            <Select disabled={lock} placeholder="Chọn loại nghỉ" {...f.handlers("leave_type")}
              options={[...typeOpts, ...DYN.regime.filter((o) => o.value !== "UNPAID")
                .map((o) => ({ ...o, disabled: true, group: "Nghỉ chế độ — chưa có quy trình trên ứng dụng" }))]} />
          </AgentField>
          {v.leave_type === "PERSONAL_PAID" && (
            <AgentField id="f-personal_event" label="Trường hợp nghỉ việc riêng" required ui={ui.personal_event} bindRef={f.bindField("personal_event")} options={EVENTS}
              suggestion={f.suggest.personal_event} suggestionLabel={sugLabel("personal_event", f.suggest.personal_event)} onAccept={() => f.acceptSuggestion("personal_event")}>
              <Select disabled={lock} placeholder="Chọn trường hợp" options={EVENTS} {...f.handlers("personal_event")} />
            </AgentField>
          )}
          <div className="row2">
            {(["start_date", "end_date"] as const).map((k) => (
              <AgentField key={k} id={`f-${k}`} label={k === "start_date" ? "Từ ngày" : "Đến ngày"} required ui={ui[k]} bindRef={f.bindField(k)}
                suggestion={f.suggest[k]} onAccept={() => f.acceptSuggestion(k)} error={f.fieldError(k)}>
                <DateField className={ui[k]?.preview ? "previewing" : ""} disabled={lock}
                  min={k === "end_date" ? (v.start_date || f.minDate) : f.minDate} {...f.handlers(k)} />
              </AgentField>
            ))}
          </div>
          {isSick && (
            <>
              <div className="sick-note fade-in" data-testid="sick-note"><Icon name="info" size={16} />
                <span>Nghỉ ốm hưởng chế độ BHXH: không trừ phép năm; tính theo ngày làm việc
                  {comp.sick_max_days !== undefined && <> — tối đa <b>{comp.sick_max_days} ngày/năm</b> (đã dùng {comp.sick_used_days ?? 0})</>}.
                  {comp.sick_document_deadline && <> Nộp giấy tờ cho đơn vị chậm nhất <b>{String(comp.sick_document_deadline).split("-").reverse().join("/")}</b>.</>}
                  <small className="muted"> Luật BHXH 2024, Điều 43, 47, 48.</small></span></div>
              <div className="row2">
                <AgentField id="f-treatment_type" label="Hình thức điều trị" ui={ui.treatment_type} bindRef={f.bindField("treatment_type")} options={DYN.sick?.treatments ?? []}
                  suggestion={f.suggest.treatment_type} suggestionLabel={sugLabel("treatment_type", f.suggest.treatment_type)} onAccept={() => f.acceptSuggestion("treatment_type")}>
                  <Select disabled={lock} placeholder="Chọn hình thức" options={DYN.sick?.treatments ?? []} {...f.handlers("treatment_type")} />
                </AgentField>
                <AgentField id="f-evidence_type" label="Giấy tờ chứng minh" ui={ui.evidence_type} bindRef={f.bindField("evidence_type")} options={evidenceOpts(v.treatment_type)}
                  suggestion={f.suggest.evidence_type} suggestionLabel={sugLabel("evidence_type", f.suggest.evidence_type)} onAccept={() => f.acceptSuggestion("evidence_type")}
                  error={f.fieldError("evidence_type")} hint={!v.treatment_type ? "Chọn hình thức điều trị trước" : "Có thể bổ sung sau, trong hạn nộp"}>
                  <Select disabled={lock || !v.treatment_type} placeholder="Chọn giấy tờ" options={evidenceOpts(v.treatment_type)} {...f.handlers("evidence_type")} />
                </AgentField>
              </div>
              <AgentField id="f-evidence_no" label="Số giấy tờ" ui={ui.evidence_no} bindRef={f.bindField("evidence_no")}
                suggestion={f.suggest.evidence_no} onAccept={() => f.acceptSuggestion("evidence_no")} hint="Số/sê-ri ghi trên giấy">
                <input className="input" maxLength={100} disabled={lock} {...f.handlers("evidence_no")} />
              </AgentField>
            </>
          )}
          <AgentField id="f-location_id" label="Địa điểm" required={missing.has("location_id") || ["ANNUAL", "PERSONAL_PAID"].includes(v.leave_type)}
            ui={ui.location_id} bindRef={f.bindField("location_id")} options={DYN.locations}
            suggestion={f.suggest.location_id} suggestionLabel={DYN.locations.find((o) => o.value === f.suggest.location_id)?.label}
            onAccept={() => f.acceptSuggestion("location_id")} error={f.fieldError("location_id") ?? (missing.has("location_id") && !v.location_id ? "Cần chọn trước khi gửi" : undefined)}>
            <Select disabled={lock} placeholder="Chọn địa điểm" options={DYN.locations} {...f.handlers("location_id")} />
          </AgentField>
          {f.draft?.last_validation?.computed?.working_days !== undefined && !myOp?.activeField && (
            <div className="duration fade-in"><Icon name="calendar" size={16} /> Thời lượng: {f.draft.last_validation.computed.working_days} ngày làm việc
              {!isSick && ctx?.annual_balance_days !== undefined && ctx?.annual_balance_days !== null && <> · Phép còn lại: {ctx.annual_balance_days} ngày</>}</div>
          )}
          <AgentField id="f-reason" label="Lý do" required={missing.has("reason")} ui={ui.reason} bindRef={f.bindField("reason")}
            suggestion={f.suggest.reason} onAccept={() => f.acceptSuggestion("reason")}
            error={missing.has("reason") && !v.reason ? "Cần bổ sung trước khi gửi" : undefined}
            hint={<>{isSick && <span className="muted">Không bắt buộc với nghỉ ốm — giấy tờ điều trị là căn cứ. </span>}<span className="counter">{(v.reason ?? "").length}/500</span></>}>
            <textarea className="input" rows={3} maxLength={500} disabled={lock} {...f.handlers("reason")} />
          </AgentField>
          {showHandover && (
            <AgentField id="f-handover_note" label="Bàn giao công việc" required={missing.has("handover_note")} ui={ui.handover_note} bindRef={f.bindField("handover_note")}
              suggestion={f.suggest.handover_note} onAccept={() => f.acceptSuggestion("handover_note")}
              error={missing.has("handover_note") && !v.handover_note ? "Cần bổ sung trước khi gửi" : undefined}>
              <textarea className="input" rows={2} maxLength={500} disabled={lock} {...f.handlers("handover_note")} />
            </AgentField>
          )}
          {(opts?.approvers?.steps ?? []).map((st: any) => {
            const def = (f.draft?.last_validation?.computed?.route ?? opts?.approvers?.route ?? []).find((r: any) => r.label === st.label);
            const list: Opt[] = DYN.approvers[st.field] ?? [];
            return (
              <AgentField key={st.field} id={`f-${st.field}`} label={st.label + " duyệt"} ui={ui[st.field]} bindRef={f.bindField(st.field)} options={list}
                required={missing.has(st.field)} suggestion={f.suggest[st.field]} suggestionLabel={list.find((o) => o.value === f.suggest[st.field])?.label}
                onAccept={() => f.acceptSuggestion(st.field)} error={f.fieldError(st.field)}
                hint={!v[st.field] && def ? `Mặc định theo tuyến: ${def.approver_name}` : list.length === 0 ? "Hồ sơ của bạn không có cấp này" : undefined}>
                <Select disabled={lock || list.length === 0} placeholder={def ? `Mặc định (${def.approver_name})` : "Chọn lãnh đạo"}
                  options={[...(def ? [{ value: "", label: `Mặc định (${def.approver_name})` }] : []), ...list]} {...f.handlers(st.field)} />
              </AgentField>
            );
          })}
          <div className="af"><span className="af-label">Nơi nhận</span>
            <div className="input readonly-box">{route?.length ? route.map((s) => s.approver_name).join(" → ") : "Xác định sau khi kiểm tra"}</div></div>
          {f.dirty.size > 0 && f.draft && <p className="small warn-text">Có thay đổi chưa lưu. Lưu để máy chủ kiểm tra lại trước khi gửi.</p>}
          {f.notice && <div className={`banner ${f.notice.tone}`} role="status">{f.notice.text}</div>}
          <div className="form-actions">
            {f.draft && f.editable && <button type="button" className="btn ghost" disabled={f.agentActive} onClick={f.cancel}>Hủy bản nháp</button>}
            {f.draft && WITHDRAWABLE.includes(f.draft.status) && <button type="button" className="btn danger-outline" onClick={() => setWd(true)}>Hủy yêu cầu</button>}
            {wd && f.draft && <WithdrawDialog req={f.draft} onClose={() => { setWd(false); f.reload(); }} onDone={(r) => { setWd(false); f.load(r.id); }} />}
            <button type="button" className="btn" disabled={!f.editable || f.busy || f.agentActive} onClick={f.save}><Icon name="file" size={16} /> Lưu nháp</button>
            <button type="button" className="btn primary" disabled={!f.canSubmit} onClick={f.submit} data-testid="submit"
              title={f.canSubmit ? "" : "Cần lưu và đạt kiểm tra READY_TO_SUBMIT; không bấm được khi trợ lý đang thao tác"}>
              {f.submitting ? <span className="spinner" /> : <Icon name="send" size={16} />} Gửi đăng ký</button>
          </div>
        </section>
        <div className="side-col">
          <ValidationPanel v={myOp && myOp.phase !== "ready" ? null : f.draft?.last_validation ?? null}
            pendingNote={myOp ? "Kết quả kiểm tra của máy chủ sẽ hiện sau khi trợ lý điền xong." : undefined} />
        </div>
      </div>
      {sum && <RegisteredCard sum={sum} />}
    </div>
  );
}

const STATE_TXT: Record<string, string> = { usable: "còn hạn", expired: "đã hết hạn", pending: "chưa duyệt", not_yet_valid: "chưa đến hạn dùng" };
const fmtD = (x?: string | null) => (x ? x.slice(0, 10).split("-").reverse().join("/") : "—");

/** Nguồn phép theo bucket của năm xem (dòng 9: dời lên trên biểu mẫu, hàng số liệu rộng). Số liệu lấy nguyên từ API. */
function BalanceCard({ sum, year, setYear }: { sum: any; year: number | null; setYear: (y: number) => void }) {
  const t = sum.balance.totals;
  const y0 = Number(sum.business_date.slice(0, 4));
  return (
    <section className="card fade-in" aria-label="Nguồn phép">
      <div className="card-head">
        <h3>Nguồn phép năm {sum.year}</h3>
        <label className="row-between small">Chọn năm
          <Select size="sm" ariaLabel="Chọn năm" value={String(year ?? sum.year)} onChange={(e) => setYear(Number(e.target.value))}
            options={[y0 - 1, y0, y0 + 1].map((y) => ({ value: String(y), label: String(y) }))} />
        </label>
      </div>
      {sum.hr_profile?.industry_start_date && (
        <p className="small muted" style={{ margin: "0 0 12px" }}>Ngày vào ngành {fmtD(sum.hr_profile.industry_start_date)} · vào cơ quan {fmtD(sum.hr_profile.agency_start_date)}
          {sum.hr_profile.prior_state_service !== null && <> · làm Nhà nước trước khi vào ngành: {sum.hr_profile.prior_state_service} (đơn vị chưa xác nhận)</>}</p>
      )}
      {/* Một số chính (còn dùng được hôm nay); các số còn lại là thành phần của nó. "Hết hạn" chỉ hiện khi khác 0. */}
      <dl className="balance-strip">
        <div className="hl"><dt>Còn dùng được</dt><dd>{t.available_now}<span> ngày</span></dd></div>
        <div><dt>Định mức năm</dt><dd>{t.granted}</dd></div>
        <div><dt>Đã dùng</dt><dd>{t.used}</dd></div>
        <div title={sum.balance.definitions.reserved}><dt>Đang giữ chỗ</dt><dd>{t.reserved}</dd></div>
        {t.expired_unused > 0 && <div title={sum.balance.definitions.expired_unused}><dt>Hết hạn</dt><dd>{t.expired_unused}</dd></div>}
      </dl>
      {sum.balance.buckets.length > 0 && (
        <ul className="bucket-list">
          {sum.balance.buckets.map((b: any) => (
            <li key={b.bucket_id}>
              <span>{b.label}{b.source_type === "CARRYOVER" && <span className="muted"> (dùng đến {fmtD(b.valid_until)})</span>}</span>
              <span className="num">{b.granted}</span>
              <span className={`chip chip-${b.state === "usable" ? "ok" : "plain"}`}>{STATE_TXT[b.state] ?? b.state}</span>
            </li>
          ))}
          {t.pending_not_usable > 0 && <li><span>Phép ứng chưa duyệt</span><span className="num">{t.pending_not_usable}</span></li>}
        </ul>
      )}
      {sum.balance.unmapped_ledger_entries?.length > 0 && <div className="banner warn small">Có bút toán sổ phép chưa xác định nguồn; cần chuyên viên đối chiếu.</div>}
      <p className="small muted" style={{ margin: "12px 0 0" }}>{sum.balance.definitions.note}</p>
    </section>
  );
}

/** Hồ sơ đã đăng ký của năm xem — xuất Word từ snapshot máy chủ. */
function RegisteredCard({ sum }: { sum: any }) {
  return (
    <section className="card table-card fade-in" aria-label="Đã đăng ký">
      <div className="card-head" style={{ padding: "16px 20px 0" }}><h3>Đã đăng ký năm {sum.year}</h3></div>
      {sum.requests.length === 0 ? <p className="small muted" style={{ padding: "0 20px 16px", margin: 0 }}>Chưa có hồ sơ.</p> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Ngày gửi</th><th>Thời gian</th><th>Trạng thái</th><th className="actions">Word</th></tr></thead>
            <tbody>{sum.requests.map((r: any) => (
              <tr key={r.id}><td>{fmtD(r.submitted_at)}</td><td>{fmtD(r.start_date)}–{fmtD(r.end_date)}</td>
                <td title={r.actions.note ?? ""}>{r.status_label}</td>
                <td className="actions"><a className="link" href={`/api/requests/${r.id}/export.docx`}>Tải file</a></td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <p className="small muted" style={{ padding: "0 20px 16px", margin: 0 }}>Sửa/xóa hồ sơ đã gửi hoặc đã duyệt chưa được hỗ trợ (cần quy trình điều chỉnh và duyệt lại).</p>
    </section>
  );
}
