// Thành phần nhỏ dùng chung của trang Plugin (ô nhập có nhãn, nhóm hộp chọn, chèn biến vào ô đang chọn).
import { useId, type ReactNode, type RefObject } from "react";
import Select from "../../components/fields/Select";
import Icon from "../../components/Icon";

export function Fld({ label, hint, children, wide, htmlFor, required }: {
  label: ReactNode; hint?: ReactNode; children: ReactNode; wide?: boolean; htmlFor?: string; required?: boolean;
}) {
  return (
    <div className={`af ${wide ? "wide" : ""}`}>
      <div className="af-label-row"><label className="af-label" htmlFor={htmlFor}>{label}{required && <span className="req-star"> *</span>}</label></div>
      {children}
      {hint && <span className="af-hint">{hint}</span>}
    </div>
  );
}

/** Chọn nhiều theo nhãn (hộp kiểm). */
export function CheckGroup({ options, value, onChange, disabled, ariaLabel }: {
  options: { value: string; label: string }[]; value: string[]; onChange: (v: string[]) => void; disabled?: boolean; ariaLabel?: string;
}) {
  const id = useId();
  if (!options.length) return <span className="small muted">Không có lựa chọn.</span>;
  return (
    <div className="pl-checks" role="group" aria-label={ariaLabel}>
      {options.map((o, i) => (
        <label key={o.value} htmlFor={`${id}-${i}`}>
          <input id={`${id}-${i}`} type="checkbox" className="cb" disabled={disabled} checked={value.includes(o.value)}
            onChange={(e) => onChange(e.target.checked ? [...value, o.value] : value.filter((x) => x !== o.value))} />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

/** Chèn token vào vị trí con trỏ của ô nhập/ô văn bản (giữ focus nhờ onMouseDown preventDefault ở nút). */
export function insertToken(el: HTMLInputElement | HTMLTextAreaElement | null, cur: string, token: string, set: (v: string) => void) {
  if (!el) { set(cur + token); return; }
  const s = el.selectionStart ?? cur.length, e = el.selectionEnd ?? cur.length;
  set(cur.slice(0, s) + token + cur.slice(e));
  requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + token.length, s + token.length); });
}

export function TokenButtons({ tokens, onInsert, label }: { tokens: { token: string; title: string }[]; onInsert: (t: string) => void; label: string }) {
  return (
    <div className="pl-tokens"><span className="small muted">{label}</span>
      {tokens.map((t) => <button key={t.token} type="button" className="btn sm" title={t.title}
        onMouseDown={(e) => e.preventDefault()} onClick={() => onInsert(t.token)}><span className="mono">{t.token}</span></button>)}
    </div>
  );
}

export type ElRef = RefObject<HTMLInputElement | HTMLTextAreaElement | null>;

/** Danh sách chuỗi (mỗi dòng một giá trị, thêm/xóa dòng). */
export function StringList({ value, onChange, placeholder, addText, itemLabel, mono }: {
  value: string[]; onChange: (v: string[]) => void; placeholder?: string; addText: string; itemLabel: string; mono?: boolean;
}) {
  return (
    <div className="pl-list">
      {value.map((x, i) => <div className="pl-inline" key={i}>
        <input className={`input ${mono ? "mono" : ""}`} aria-label={`${itemLabel} ${i + 1}`} value={x} placeholder={placeholder}
          onChange={(e) => onChange(value.map((y, j) => (j === i ? e.target.value : y)))} />
        <button type="button" className="icon-btn" aria-label={`Xóa ${itemLabel.toLowerCase()} ${x || i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>
          <Icon name="trash" size={16} /></button>
      </div>)}
      <div><button type="button" className="btn sm" onClick={() => onChange([...value, ""])}><Icon name="plus" size={16} /> {addText}</button></div>
    </div>
  );
}

/** Phạm vi và kết quả của một quy tắc (dùng chung cho quy tắc plugin và quy tắc kết hợp): ngoại lệ theo trường của thủ tục
 * đang chọn (danh mục do máy chủ đọc từ sổ đăng ký thủ tục), mức kết quả, xử lý khi không kiểm tra được. */
export function RuleOutcome({ procs, procedure, exceptions, onExceptions, levels, level, onLevel, unchecked, onUnchecked, uncheckedOpts }: {
  procs: { key: string; label: string; period_label: string; fields: { key: string; label: string; options: { key: string; label: string }[] }[] }[];
  procedure: string; exceptions: Record<string, string[]>; onExceptions: (v: Record<string, string[]>) => void;
  levels: { key: string; label: string }[]; level: string; onLevel: (v: string) => void;
  unchecked: string; onUnchecked: (v: string) => void; uncheckedOpts: { key: string; label: string }[];
}) {
  const p = procs.find((x) => x.key === procedure);
  const blocking = ["INVALID", "NEEDS_INFO", "NEEDS_REVIEW"].includes(level);
  const def = blocking ? "review" : "attention";
  return (
    <>
      {p ? p.fields.map((f) => <Fld key={f.key} label={`Ngoại lệ: ${f.label.toLowerCase()}`} wide>
        <CheckGroup ariaLabel={`Ngoại lệ theo ${f.label.toLowerCase()}`} value={exceptions[f.key] ?? []}
          onChange={(v) => onExceptions({ ...exceptions, [f.key]: v })} options={f.options.map((o) => ({ value: o.key, label: o.label }))} />
      </Fld>) : <p className="small muted">Chọn thủ tục để khai báo ngoại lệ.</p>}
      <Fld label="Mức kết quả" hint={blocking ? "Mức chặn: hồ sơ không gửi được (và không duyệt được) khi quy tắc đạt." : "Không chặn gửi; người nộp và người duyệt cùng thấy."}>
        <Select value={level} ariaLabel="Mức kết quả" options={levels.map((l) => ({ value: l.key, label: l.label }))} onChange={(e) => onLevel(e.target.value)} />
      </Fld>
      <Fld label="Khi không kiểm tra được" hint="Hệ thống ngoài lỗi, plugin chưa kích hoạt hoặc dữ liệu chưa đủ để kết luận.">
        <Select value={unchecked || def} ariaLabel="Khi không kiểm tra được"
          options={uncheckedOpts.map((o) => ({ value: o.key, label: o.key === def ? `${o.label} (mặc định)` : o.label }))}
          onChange={(e) => onUnchecked(e.target.value === def ? "" : e.target.value)} />
      </Fld>
    </>
  );
}
