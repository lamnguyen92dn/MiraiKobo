// Ô chọn ngày dựng (choice-controls.md, Ô chọn ngày): gõ được dd/mm/yyyy (nhận cả ISO), popover lịch tháng với lưới
// tháng/năm, tuần bắt đầu thứ Hai, luôn 6 hàng. Giá trị trao đổi với form là ISO YYYY-MM-DD.
// `min` chỉ là gợi ý UX (ngày trước đó mờ, không bấm được); máy chủ vẫn là nơi chặn ngày đã qua.
import { useEffect, useRef, useState } from "react";
import Icon from "../Icon";

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const show = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v.split("-").reverse().join("/") : v);
function parse(t: string): string | null {
  const s = t.trim();
  let y: number, m: number, d: number;
  let r = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (r) [y, m, d] = [Number(r[1]), Number(r[2]), Number(r[3])];
  else if ((r = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) [d, m, y] = [Number(r[1]), Number(r[2]), Number(r[3])];
  else return null;
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d ? iso(y, m - 1, d) : null;
}
const MONTHS = Array.from({ length: 12 }, (_, i) => `Th${i + 1}`);

export default function DateField({ id, value, onChange, min, disabled, className, onCompositionStart }: {
  id?: string; value: string; onChange: (e: { target: { value: string } }) => void; min?: string; disabled?: boolean;
  className?: string; onCompositionStart?: () => void; name?: string;
}) {
  const [text, setText] = useState(show(value));
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const [layer, setLayer] = useState<"day" | "month" | "year">("day");
  const base = parse(value) ?? (min && parse(min)) ?? iso(new Date().getFullYear(), new Date().getMonth(), 1);
  const [view, setView] = useState({ y: Number(base.slice(0, 4)), m: Number(base.slice(5, 7)) - 1 });
  const wrap = useRef<HTMLDivElement>(null);
  const today = min && parse(min) ? min : iso(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());

  useEffect(() => { if (!focused) setText(show(value)); }, [value, focused]); // giá trị từ server / trợ lý
  useEffect(() => {
    if (open) { setShown(true); setLayer("day"); const b = parse(value) ?? base; setView({ y: Number(b.slice(0, 4)), m: Number(b.slice(5, 7)) - 1 }); return; }
    const t = setTimeout(() => setShown(false), 120);
    return () => clearTimeout(t);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);

  const type = (t: string) => {
    setText(t);
    if (t.trim() === "") onChange({ target: { value: "" } });
    else { const p = parse(t); if (p) onChange({ target: { value: p } }); }
  };
  const pickDay = (v: string) => { onChange({ target: { value: v } }); setText(show(v)); setOpen(false); };
  const first = new Date(view.y, view.m, 1);
  const lead = (first.getDay() + 6) % 7; // thứ Hai đầu tuần
  const cells = Array.from({ length: 42 }, (_, i) => { const d = new Date(view.y, view.m, 1 - lead + i); return { v: iso(d.getFullYear(), d.getMonth(), d.getDate()), d: d.getDate(), other: d.getMonth() !== view.m }; });
  const shift = (n: number) => setView((v) => layer === "day" ? { y: v.y + Math.floor((v.m + n) / 12), m: ((v.m + n) % 12 + 12) % 12 }
    : layer === "month" ? { ...v, y: v.y + n } : { ...v, y: v.y + 12 * n });
  const y0 = view.y - (view.y % 12);
  const invalid = focused && text.trim() !== "" && !parse(text);
  return (
    <div className="datef" ref={wrap}>
      <input id={id} className={`input datef-input ${className ?? ""} ${invalid ? "invalid" : ""}`} value={text} placeholder="dd/mm/yyyy" inputMode="numeric" data-value={value}
        disabled={disabled} onChange={(e) => type(e.target.value)} onFocus={() => setFocused(true)} onCompositionStart={onCompositionStart}
        onBlur={() => { setFocused(false); setText(show(value)); }} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); if (e.key === "ArrowDown" && e.altKey) setOpen(true); }}
        aria-describedby={invalid ? `${id}-fmt` : undefined} autoComplete="off" />
      <button type="button" className="datef-btn" aria-label="Mở lịch" aria-expanded={open} disabled={disabled} onClick={() => setOpen((v) => !v)}>
        <Icon name="calendar" size={16} />
      </button>
      {invalid && <span id={`${id}-fmt`} className="sr-only">Định dạng ngày dd/mm/yyyy</span>}
      {shown && (
        <div className={`cal-pop ${open ? "in" : "out"}`} role="dialog" aria-label="Chọn ngày">
          <div className="cal-head">
            <button type="button" className="cal-title" onClick={() => setLayer(layer === "day" ? "month" : layer === "month" ? "year" : "day")}>
              {layer === "day" ? `Tháng ${view.m + 1}, ${view.y}` : layer === "month" ? `${view.y}` : `${y0}–${y0 + 11}`} <Icon name="down" size={14} />
            </button>
            <span className="grow" />
            <button type="button" className="cal-nav" aria-label="Trước" onClick={() => shift(-1)}><Icon name="left" size={16} /></button>
            <button type="button" className="cal-nav" aria-label="Sau" onClick={() => shift(1)}><Icon name="chevron" size={16} /></button>
          </div>
          <div className="cal-body">
            <div className={`cal-grid ${layer !== "day" ? "invisible" : ""}`} aria-hidden={layer !== "day"}>
              {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((w) => <span key={w} className="cal-wd">{w}</span>)}
              {cells.map((c) => {
                const off = !!min && c.v < min;
                return (
                  <button key={c.v} type="button" disabled={off} tabIndex={layer === "day" ? 0 : -1}
                    className={`cal-day ${c.other ? "other" : ""} ${c.v === value ? "on" : ""} ${c.v === today ? "today" : ""}`} onClick={() => pickDay(c.v)}>
                    {c.d}
                  </button>
                );
              })}
            </div>
            {layer !== "day" && (
              <div className="cal-over">
                {layer === "month"
                  ? MONTHS.map((t, i) => <button key={t} type="button" className={`cal-cell ${i === view.m ? "on" : ""}`} onClick={() => { setView({ ...view, m: i }); setLayer("day"); }}>{t}</button>)
                  : Array.from({ length: 12 }, (_, i) => y0 + i).map((y) => <button key={y} type="button" className={`cal-cell ${y === view.y ? "on" : ""}`} onClick={() => { setView({ ...view, y }); setLayer("month"); }}>{y}</button>)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
