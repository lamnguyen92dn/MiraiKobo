// Thanh trạng thái thao tác của trợ lý trên biểu mẫu + quyền điều khiển của người dùng.
import { useAgent } from "../agent/AgentDirector";
import Icon from "./Icon";

export default function AgentStatusBar({ screen }: { screen: string }) {
  const { op, pause, resume, finishNow, stop, resolveDecision } = useAgent();
  if (!op || op.screen !== screen || op.phase === "idle") return null;
  const running = ["preparing", "transitioning", "filling"].includes(op.phase);
  let text = op.message;
  if (op.phase === "filling") text = `Trợ lý đang điền bản nháp · ${op.done}/${op.total} trường${op.activeLabel ? ` · ${op.activeLabel}` : ""}`;
  if (op.paused) text = `Đã tạm dừng · ${op.done}/${op.total} trường`;
  const tone = op.phase === "ready" ? "ok" : op.phase === "stale" || op.phase === "failed" ? "warn" : "run";
  return (
    <div className={`agent-bar tone-${tone}`} data-phase={op.phase} data-paused={op.paused ? "1" : "0"}>
      <span className="agent-bar-icon">{tone === "ok" ? <Icon name="checkCircle" /> : tone === "warn" ? <Icon name="alert" /> : <span className="pulse" aria-hidden="true" />}</span>
      <span className="agent-bar-text" data-testid="agent-progress">{text}</span>
      {op.phase === "filling" && (
        <span className="agent-bar-progress" aria-hidden="true"><span style={{ transform: `scaleX(${op.total ? op.done / op.total : 0})` }} /></span>
      )}
      <span className="agent-bar-actions">
        {op.decision === "dirty_other_draft" && <>
          <button type="button" className="btn sm" onClick={() => resolveDecision(true)}>Giữ tạm &amp; mở bản nháp mới</button>
          <button type="button" className="btn sm ghost" onClick={() => resolveDecision(false)}>Hủy lệnh</button>
        </>}
        {running && op.phase === "filling" && (op.paused
          ? <button type="button" className="btn sm" onClick={resume}><Icon name="play" size={14} /> Tiếp tục</button>
          : <button type="button" className="btn sm" onClick={pause}><Icon name="pause" size={14} /> Tạm dừng</button>)}
        {running && <button type="button" className="btn sm" onClick={finishNow}><Icon name="forward" size={14} /> Hoàn tất ngay</button>}
        {running && <button type="button" className="btn sm ghost" onClick={stop}><Icon name="stop" size={14} /> Dừng thao tác</button>}
      </span>
    </div>
  );
}
