// Select dựng (thay <select> gốc trên desktop — choice-controls.md, Select). Nút mở trông như ô nhập; danh sách
// mở/đóng có chuyển động; từ 8 mục có ô tìm. Nhận cùng props với handlers() của useDraftForm (id, value, onChange)
// để bộ điều phối trợ lý vẫn điền bằng state như cũ (không thao tác DOM).
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Icon from "../Icon";

export type SelectOpt = { value: string; label: string; disabled?: boolean; group?: string };

export default function Select({ id, value, onChange, options, placeholder = "Chọn", disabled, ariaLabel, size, onCompositionStart: _ic, name: _n }: {
  id?: string; value: string; onChange: (e: { target: { value: string } }) => void; options: SelectOpt[];
  placeholder?: string; disabled?: boolean; ariaLabel?: string; size?: "sm"; onCompositionStart?: () => void; name?: string;
}) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false); // giữ DOM trong lúc chạy chuyển động đóng
  const [hl, setHl] = useState(-1);
  const [q, setQ] = useState("");
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const listId = useId();
  const searchable = options.length >= 8;
  const visible = useMemo(() => options.filter((o) => !q || o.label.toLowerCase().includes(q.toLowerCase())), [options, q]);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (open) { setShown(true); setQ(""); setHl(Math.max(0, options.findIndex((o) => o.value === value))); return; }
    const t = setTimeout(() => setShown(false), 120);
    return () => clearTimeout(t);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);
  useEffect(() => { box.current?.querySelector<HTMLElement>(".sel-opt.hl")?.scrollIntoView?.({ block: "nearest" }); }, [hl, open]);

  const pick = (o?: SelectOpt) => {
    if (!o || o.disabled) return;
    onChange({ target: { value: o.value } });
    setOpen(false);
    btn.current?.focus();
  };
  const move = (d: number) => {
    let i = hl;
    for (let k = 0; k < visible.length; k++) { i = (i + d + visible.length) % visible.length; if (!visible[i].disabled) break; }
    setHl(i);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!open) setOpen(true); else move(e.key === "ArrowDown" ? 1 : -1); }
    else if (e.key === "Enter" || (e.key === " " && !searchable)) { e.preventDefault(); if (open) pick(visible[hl]); else setOpen(true); }
    else if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); btn.current?.focus(); }
    else if (e.key === "Tab") setOpen(false);
  };
  let lastGroup: string | undefined;
  return (
    <div className={`sel ${size === "sm" ? "sel-sm" : ""}`} onKeyDown={onKey}>
      <button ref={btn} id={id} type="button" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={listId}
        aria-label={ariaLabel} disabled={disabled} className="sel-trigger" value={value} data-value={value} onClick={() => setOpen((v) => !v)}>
        <span className={current ? "sel-val" : "sel-ph"}>{current?.label ?? placeholder}</span>
        <Icon name="down" size={16} />
      </button>
      {shown && (
        <div ref={box} className={`sel-pop ${open ? "in" : "out"}`}>
          {searchable && (
            <div className="sel-search"><Icon name="search" size={16} />
              <input autoFocus value={q} placeholder="Tìm trong danh sách" aria-label="Tìm trong danh sách"
                onChange={(e) => { setQ(e.target.value); setHl(0); }} /></div>
          )}
          <ul id={listId} role="listbox" className="sel-list">
            {visible.length === 0 && <li className="sel-empty">Không có mục phù hợp</li>}
            {visible.map((o, i) => {
              const head = o.group && o.group !== lastGroup ? o.group : null;
              lastGroup = o.group;
              return [
                head && <li key={`g-${head}`} className="sel-group" role="presentation">{head}</li>,
                <li key={o.value} role="option" aria-selected={o.value === value} aria-disabled={o.disabled || undefined}
                  className={`sel-opt ${i === hl ? "hl" : ""} ${o.value === value ? "on" : ""} ${o.disabled ? "dis" : ""}`}
                  onMouseEnter={() => !o.disabled && setHl(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o)}>
                  <span>{o.label}</span>{o.value === value && <Icon name="check" size={16} />}
                </li>,
              ];
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
