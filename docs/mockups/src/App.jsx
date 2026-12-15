import { useEffect, useState } from "react";
import { ROWS, SCREENS } from "./screens.js";

const MODULES = import.meta.glob("./screens/*.jsx", { eager: true });
const COMPONENT = Object.fromEntries(Object.entries(MODULES).map(([p, m]) => [p.match(/([A-Za-z]+)\.jsx$/)[1], m.default]));

const current = () => decodeURIComponent(location.hash.replace(/^#\/?/, "").split(/[?#]/)[0]);

/* Trang danh sách: mỗi hàng một nhóm màn, bấm để mở. */
function Gallery() {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-8">
      <header className="flex items-baseline gap-3">
        <h1>Mockup MiraiKobo</h1>
        <span className="text-sm text-muted tabular-nums">{SCREENS.length} màn · {ROWS.length} nhóm · Esc để quay lại</span>
      </header>
      {ROWS.map((row) => (
        <section key={row.title} className="flex flex-col gap-2">
          <h2 className="m-0 text-sm font-semibold text-strong">{row.title}</h2>
          <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-line bg-white">
            {row.screens.map((s) => (
              <a key={s.name} href={`#/${s.name}`} className="flex items-baseline gap-2 border-b border-r border-line px-3 py-2 text-sm no-underline hover:bg-subtle-bg">
                <span className="w-6 flex-none font-medium text-muted tabular-nums">{s.code}</span>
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
    // Esc về danh sách, trừ khi một lớp nổi (ngăn kéo, hộp thoại) đã nhận phím.
    const onKey = (e) => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("[role=dialog]")) location.hash = ""; };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("hashchange", onHash); window.removeEventListener("keydown", onKey); };
  }, []);
  const meta = SCREENS.find((s) => s.name === name);
  useEffect(() => { document.title = meta ? `${meta.code} · ${meta.title} · Mockup MiraiKobo` : "Mockup · MiraiKobo"; }, [meta]);
  const Screen = COMPONENT[name];
  if (!Screen) return <Gallery />;
  return <Screen />;
}

