// Khung trường dùng chung: label gắn đúng input, nhãn trạng thái trợ lý, đề xuất khi người dùng đang sửa,
// preview ngày (aria-hidden) và danh sách chọn trình bày (aria-hidden) khi trợ lý đang chọn.
import type { ReactNode } from "react";
import type { FieldUi } from "../../agent/AgentDirector";
import Icon from "../Icon";

export type Opt = { value: string; label: string };

export default function AgentField({ id, label, required, ui, suggestion, suggestionLabel, onAccept, hint, error, options, children, wide, bindRef }: {
  id: string; label: string; required?: boolean; ui?: FieldUi | null; suggestion?: string; suggestionLabel?: string;
  onAccept?: () => void; hint?: ReactNode; error?: string; options?: Opt[]; children: ReactNode; wide?: boolean;
  bindRef?: (el: HTMLDivElement | null) => void;
}) {
  const st = ui?.state;
  return (
    <div ref={bindRef} className={`af ${wide ? "af-wide" : ""} ${st ? `af-${st}` : ""} ${error ? "af-error" : ""}`} data-field={id} data-agent-state={st ?? ""}>
      <div className="af-label-row">
        <label htmlFor={id} className="af-label">{label}{required && <span className="req-star" aria-hidden="true"> *</span>}</label>
        {st === "active" && <span className="af-badge af-badge-run">Chuẩn bị điền</span>}
        {(st === "filling" || st === "selecting") && <span className="af-badge af-badge-run">Đang điền</span>}
        {st === "filled" && <span className="af-badge af-badge-done"><Icon name="check" size={12} /> Trợ lý đã điền</span>}
        {st === "user" && <span className="af-badge af-badge-user">Bạn đang sửa</span>}
      </div>
      <div className="af-control">
        {children}
        {ui?.preview && <span className="af-preview" aria-hidden="true">{ui.preview}<span className="caret" /></span>}
        {st === "selecting" && options && (
          <ul className="af-listbox" aria-hidden="true">
            {options.map((o, i) => <li key={o.value} className={i === ui?.highlight ? "on" : ""}>{o.label}</li>)}
          </ul>
        )}
      </div>
      {suggestion !== undefined && (
        <div className="af-suggest" role="status">
          Trợ lý đề xuất: <b>{suggestionLabel ?? (suggestion || "(trống)")}</b>
          {onAccept && <button type="button" className="link" onClick={onAccept}>Dùng giá trị này</button>}
        </div>
      )}
      {error && <div className="af-err">{error}</div>}
      {hint && <div className="af-hint">{hint}</div>}
    </div>
  );
}
