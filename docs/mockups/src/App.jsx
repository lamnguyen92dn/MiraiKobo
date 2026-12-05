import { useEffect, useState } from "react";
import { ROWS, SCREENS } from "./screens.js";

const MODULES = import.meta.glob("./screens/*.jsx", { eager: true });
const COMPONENT = Object.fromEntries(Object.entries(MODULES).map(([p, m]) => [p.match(/([A-Za-z]+)\.jsx$/)[1], m.default]));

const current = () => decodeURIComponent(location.hash.replace(/^#\/?/, "").split(/[?#]/)[0]);

/* Trang danh sách: mỗi hàng một nhóm màn, bấm để mở. */
function Gallery() {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6 p-9">
      <header>
        <p className="eyebrow">MiraiKobo</p>
        <h1>Mockup nền tảng</h1>
        <p className="sub">{SCREENS.length} màn trong {ROWS.length} hàng. Bấm một màn để mở; Esc để quay lại danh sách.</p>
      </header>
      {ROWS.map((row) => (
        <section key={row.title} className="card flex flex-col gap-3">
          <h3 className="m-0">{row.title}</h3>
          <div className="grid grid-cols-3 gap-2.5">
            {row.screens.map((s) => (
              <a key={s.name} href={`#/${s.name}`} className="flex items-baseline gap-2 rounded-xl border border-line bg-white px-3 py-2.5 no-underline hover:border-primary">
                <b className="font-mono text-[12px] text-muted">{s.code}</b>
                <span className="text-fg">{s.title}</span>
                {COMPONENT[s.name] ? null : <span className="chip chip-warn ml-auto">chưa có</span>}
              </a>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function App() {
  const [name, setName] = useState(current);
  useEffect(() => {
    const onHash = () => { setName(current()); window.scrollTo(0, 0); };
    const onKey = (e) => { if (e.key === "Escape") location.hash = ""; };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("hashchange", onHash); window.removeEventListener("keydown", onKey); };
  }, []);
  const meta = SCREENS.find((s) => s.name === name);
  useEffect(() => { document.title = meta ? `${meta.code} · ${meta.title} · Mockup MiraiKobo` : "Mockup · MiraiKobo"; }, [meta]);
  const Screen = COMPONENT[name];
  if (!Screen) return <Gallery />;
  return <div className={`scr-${name}`}><Screen /></div>;
}

