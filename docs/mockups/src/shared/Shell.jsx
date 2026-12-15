import { useState } from "react";
import { IC, Icon } from "./ui.jsx";

const ICON = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

/* Số trên mục menu: số việc cần xử lý. */
function Count({ children }) {
  return <span className="ml-auto inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-error px-1.5 text-xs font-semibold leading-none text-white tabular-nums">{children}</span>;
}

export function Sidebar({ nav, who, badge }) {
  return (
    <nav className="sidebar" aria-label="Điều hướng chính">
      <div className="brand">
        <span className="ds-logo" aria-hidden="true">M</span>
        <div><span className="wordmark">MiraiKobo</span><small>Công ty Demo</small></div>
      </div>
      <button className="ds-search" type="button" aria-label="Tìm kiếm (Ctrl K)">
        <Icon d={IC.search} size={14} /><span>Tìm kiếm</span><kbd className="kbd">Ctrl K</kbd>
      </button>
      <div className="sb-scroll">
      {(nav || []).map((g, gi) => (
        <div className="nav-group" role="group" aria-label={g.label} key={gi}>
          <div className="nav-label">{g.label}</div>
          {(g.items || []).map((it, ii) => (
            <a className={it.cls} href={it.href} key={ii} aria-current={/\bactive\b/.test(it.cls) ? "page" : undefined}>
              <svg {...ICON}><path d={it.d} /></svg>
              <span>{it.text}</span>
              {badge && it.hasBadge ? <Count>{it.badge}</Count> : null}
            </a>
          ))}
        </div>
      ))}
      </div>
      <div className="side-foot">
        <button className="nav-item" type="button"><Icon d={IC.ai} /><span>Trợ lý</span></button>
        <div className="who"><span className="avatar">{who.av}</span><div><b>{who.name}</b><small>{who.sub}</small></div></div>
      </div>
    </nav>
  );
}

/* Khung trang: thanh trên di động, menu trái, rồi nội dung của màn.
   Nút "Trợ lý" nổi mà các màn tự vẽ (.chat-fab) bị ẩn: trợ lý nằm ở chân menu trái. */
export default function Shell({ nav, who, badge, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`shell font-sans text-fg${open ? " nav-open" : ""}`}>
      <header className="mobilebar">
        <button className="icon-btn" type="button" aria-label={open ? "Đóng menu" : "Mở menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon d={open ? IC.x : "M4 6h16M4 12h16M4 18h16"} />
        </button>
        <span className="wordmark">MiraiKobo</span><span className="grow"></span>
      </header>
      {open ? <div className="nav-scrim" onClick={() => setOpen(false)} /> : null}
      <Sidebar nav={nav} who={who} badge={badge} />
      {children}
    </div>
  );
}
