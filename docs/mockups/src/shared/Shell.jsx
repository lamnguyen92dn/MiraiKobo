import { Fragment } from "react";

const ICON = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

/* Huy hiệu số trên mục menu: "nav" là chấm đỏ đậm, "chip" là chip lỗi của styles.css. */
function Badge({ kind, children }) {
  if (kind === "nav") return <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#a12a2a] px-1.5 text-[11px] font-bold text-white">{children}</span>;
  return <span className="chip chip-err ml-auto px-[7px] py-0 text-[11px]">{children}</span>;
}

export function Sidebar({ nav, who, badge }) {
  return (
    <nav className="sidebar" aria-label="Điều hướng chính">
      <div className="brand"><span className="wordmark">MiraiKobo</span><small>Công ty Demo</small></div>
      {(nav || []).map((g, gi) => (
        <div className="nav-group" role="group" key={gi}>
          <div className="nav-label">{g.label}</div>
          {(g.items || []).map((it, ii) => (
            <a className={it.cls} href={it.href} key={ii}>
              <svg {...ICON}><path d={it.d} /></svg>
              <span>{it.text}</span>
              {badge && it.hasBadge ? <Badge kind={badge}>{it.badge}</Badge> : null}
            </a>
          ))}
        </div>
      ))}
      <div className="side-foot">
        <div className="who"><span className="avatar">{who.av}</span><div><b>{who.name}</b><small>{who.sub}</small></div></div>
      </div>
    </nav>
  );
}

/* Khung trang: thanh trên di động, menu trái, rồi nội dung của màn. */
export default function Shell({ nav, who, badge, children }) {
  return (
    <div className="shell font-sans text-fg">
      <header className="mobilebar"><span className="wordmark">MiraiKobo</span><span className="grow"></span></header>
      <Sidebar nav={nav} who={who} badge={badge} />
      <Fragment>{children}</Fragment>
    </div>
  );
}
