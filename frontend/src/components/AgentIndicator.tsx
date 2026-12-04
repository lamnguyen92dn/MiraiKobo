// Chỉ báo vị trí thao tác của trợ lý (trang trí): chấm sáng + nhãn neo cạnh trường hiện hành.
// aria-hidden, không nhận pointer events, chỉ dùng transform để dịch giữa các đích.
import { useLayoutEffect, useRef, useState } from "react";
import { useAgent } from "../agent/AgentDirector";

export default function AgentIndicator({ screen, container, el }: { screen: string; container: HTMLElement | null; el: (f: string) => HTMLElement | null }) {
  const { op } = useAgent();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const raf = useRef(0);
  const field = op && op.screen === screen && op.phase === "filling" ? op.activeField : null;
  useLayoutEffect(() => {
    if (!field || !container) { setPos(null); return; }
    const tick = () => {
      const t = el(field);
      if (t) {
        const c = container.getBoundingClientRect(), r = t.getBoundingClientRect();
        setPos({ x: r.right - c.left - 18, y: r.top - c.top - 10 });
      }
      raf.current = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf.current);
  }, [field, container, el]);
  if (!pos) return null;
  return (
    <div className="agent-indicator" aria-hidden="true" style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}>
      <span className="dot" /><span className="tag">Trợ lý</span>
    </div>
  );
}
