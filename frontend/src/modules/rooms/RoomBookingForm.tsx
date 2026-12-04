// Module thử B "Đặt phòng họp (thử nghiệm)": component + form adapter của RIÊNG module này. Dùng bộ điều phối chung
// (useDraftForm/AgentDirector): mở, chuyển cảnh, điền tuần tự theo phụ thuộc (tòa nhà → phòng), giữ dirty/IME, ACK.
// Danh mục lấy từ contract của module (describe qua schema DTO), không hardcode ở lõi.
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAgent } from "../../agent/AgentDirector";
import type { FieldSpec } from "../../agent/plan";
import AgentIndicator from "../../components/AgentIndicator";
import AgentStatusBar from "../../components/AgentStatusBar";
import AgentField, { type Opt } from "../../components/fields/AgentField";
import DateField from "../../components/fields/DateField";
import Select from "../../components/fields/Select";
import Icon from "../../components/Icon";
import ValidationPanel from "../../components/ValidationPanel";
import { useDraftForm } from "../../components/useDraftForm";
import { STATUS } from "../../labels";

const SCREEN = "ROOM_BOOKING";
const FIELDS = ["meeting_date", "slot", "building", "room_id", "attendees", "purpose"];
const SLOTS: Opt[] = [{ value: "SANG", label: "Buổi sáng" }, { value: "CHIEU", label: "Buổi chiều" }];
const BUILDINGS: Opt[] = [{ value: "TOA_A", label: "Tòa A" }, { value: "TOA_B", label: "Tòa B" }];
const ROOMS: (Opt & { building: string })[] = [
  { value: "A101", label: "Phòng họp A101", building: "TOA_A" }, { value: "A201", label: "Phòng họp A201", building: "TOA_A" },
  { value: "B101", label: "Phòng họp B101", building: "TOA_B" },
];
const specs = (): FieldSpec[] => [
  { name: "meeting_date", kind: "date", label: "Ngày họp" },
  { name: "slot", kind: "select", label: "Buổi" },
  { name: "building", kind: "select", label: "Tòa nhà" },
  { name: "room_id", kind: "select", label: "Phòng" },
  { name: "attendees", kind: "text", label: "Số người" },
  { name: "purpose", kind: "textarea", label: "Mục đích" },
];
// Phòng phụ thuộc tòa nhà: option chỉ có khi tòa nhà đã chọn → bộ điều phối chờ trường cha xong rồi mới chọn con.
const optionsOf = (f: string, v: Record<string, string>) =>
  f === "slot" ? SLOTS.map((o) => o.value) : f === "building" ? BUILDINGS.map((o) => o.value)
    : f === "room_id" ? ROOMS.filter((r) => r.building === v.building).map((r) => r.value) : [];

export default function RoomBookingForm() {
  const f = useDraftForm({ procedure: "room_booking", screen: SCREEN, fields: FIELDS, specs, options: optionsOf });
  const { op } = useAgent();
  const loc = useLocation() as { state?: { draftId?: string } };
  const [card, setCard] = useState<HTMLElement | null>(null);
  useEffect(() => { if (loc.state?.draftId) f.load(loc.state.draftId); }, [loc.state?.draftId]); // eslint-disable-line react-hooks/exhaustive-deps
  const v = f.values;
  const ui = f.fieldUi;
  const lock = !f.editable;
  const myOp = op && op.screen === SCREEN ? op : null;
  const st = f.draft ? STATUS[f.draft.status] : null;
  const rooms = ROOMS.filter((r) => r.building === v.building);
  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>Đặt phòng họp <span className="muted">(thử nghiệm)</span></h1>
        {st && <span className={`chip chip-${st.tone}`}>{st.text}</span>}
        {f.draft?.code && <span className="chip chip-plain">{f.draft.code}</span>}
      </header>
      <AgentStatusBar screen={SCREEN} />
      <div className="banner info"><Icon name="info" /> Module thử nghiệm dùng để minh họa cơ chế khai báo chức năng; dữ liệu phòng là mô phỏng.</div>
      <div className="form-grid">
        <section className="card form-card" ref={setCard}>
          <AgentIndicator screen={SCREEN} container={card} el={f.elOf} />
          <div className="row2">
            <AgentField id="f-meeting_date" label="Ngày họp" required ui={ui.meeting_date} bindRef={f.bindField("meeting_date")}
              suggestion={f.suggest.meeting_date} onAccept={() => f.acceptSuggestion("meeting_date")} error={f.fieldError("meeting_date")}>
              <DateField className={ui.meeting_date?.preview ? "previewing" : ""} disabled={lock} min={f.minDate} {...f.handlers("meeting_date")} />
            </AgentField>
            <AgentField id="f-slot" label="Buổi" required ui={ui.slot} bindRef={f.bindField("slot")} options={SLOTS}
              suggestion={f.suggest.slot} onAccept={() => f.acceptSuggestion("slot")}>
              <Select disabled={lock} placeholder="Chọn buổi" options={SLOTS} {...f.handlers("slot")} />
            </AgentField>
          </div>
          <div className="row2">
            <AgentField id="f-building" label="Tòa nhà" required ui={ui.building} bindRef={f.bindField("building")} options={BUILDINGS}
              suggestion={f.suggest.building} onAccept={() => f.acceptSuggestion("building")}>
              <Select disabled={lock} placeholder="Chọn tòa nhà" options={BUILDINGS} {...f.handlers("building")} />
            </AgentField>
            <AgentField id="f-room_id" label="Phòng" required ui={ui.room_id} bindRef={f.bindField("room_id")} options={rooms}
              suggestion={f.suggest.room_id} onAccept={() => f.acceptSuggestion("room_id")} error={f.fieldError("room_id")}
              hint={v.building ? undefined : "Chọn tòa nhà trước"}>
              <Select disabled={lock || !v.building} placeholder="Chọn phòng" options={rooms} {...f.handlers("room_id")} />
            </AgentField>
          </div>
          <AgentField id="f-attendees" label="Số người" ui={ui.attendees} bindRef={f.bindField("attendees")}
            suggestion={f.suggest.attendees} onAccept={() => f.acceptSuggestion("attendees")} error={f.fieldError("attendees")}>
            <input className="input" inputMode="numeric" maxLength={3} disabled={lock} {...f.handlers("attendees")} />
          </AgentField>
          <AgentField id="f-purpose" label="Mục đích" required ui={ui.purpose} bindRef={f.bindField("purpose")} wide
            suggestion={f.suggest.purpose} onAccept={() => f.acceptSuggestion("purpose")}>
            <textarea className="input" rows={3} maxLength={500} disabled={lock} {...f.handlers("purpose")} />
          </AgentField>
          {f.notice && <div className={`banner ${f.notice.tone}`} role="status">{f.notice.text}</div>}
          <div className="form-actions">
            <button type="button" className="btn" disabled={!f.editable || f.busy || f.agentActive} onClick={f.save}><Icon name="file" size={16} /> Lưu nháp</button>
            <button type="button" className="btn primary" disabled={!f.canSubmit} onClick={f.submit} data-testid="submit">
              {f.submitting ? <span className="spinner" /> : <Icon name="send" size={16} />} Gửi đặt phòng</button>
          </div>
        </section>
        <div className="side-col">
          <ValidationPanel v={myOp && myOp.phase !== "ready" ? null : f.draft?.last_validation ?? null}
            pendingNote={myOp ? "Kết quả kiểm tra của máy chủ sẽ hiện sau khi trợ lý điền xong." : undefined} />
        </div>
      </div>
    </div>
  );
}
