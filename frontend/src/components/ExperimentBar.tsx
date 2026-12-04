import { useEffect, useState } from "react";
import { post } from "../api";
import { useApp } from "../AppContext";
import Icon from "./Icon";

const COND: Record<string, string> = {
  A: "Tự làm trên biểu mẫu, không có trợ lý", B: "Có trợ lý trả lời và tra cứu quy định", C: "Có trợ lý lập và điền bản nháp",
  MANUAL: "Cập nhật thủ công", ASSISTED: "Cập nhật có trích rút tự động",
};

/** Dải thông báo trên máy người tham gia: mã phiên, điều kiện, nhiệm vụ và nút bắt đầu. Điều kiện do người điều phối đặt. */
export default function ExperimentBar() {
  const { experiment: e, setExperiment } = useApp();
  const [now, setNow] = useState(Date.now());
  const [err, setErr] = useState("");
  useEffect(() => {
    if (!e?.task_running) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [e?.task_running]);
  if (!e) return null;
  const secs = e.task_running && e.task_started_at ? Math.max(0, Math.floor((now - new Date(e.task_started_at).getTime()) / 1000)) : 0;
  const mmss = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  return (
    <div className="exp-bar" role="region" aria-label="Phiên thực nghiệm" data-testid="experiment-bar">
      <span className="chip chip-info">Phiên thực nghiệm · {e.participant_code}</span>
      <span>Điều kiện <b>{e.condition}</b>: {COND[e.condition] ?? e.condition}</span>
      <span className="grow" />
      {e.task_code ? <span>Nhiệm vụ <b>{e.task_code}</b></span> : <span className="muted">Chờ người điều phối đặt nhiệm vụ</span>}
      {e.task_running
        ? <span className="exp-timer" data-testid="task-timer"><Icon name="clock" size={16} /> Đang làm · {mmss}</span>
        : <button className="btn primary sm" disabled={!e.task_code} data-testid="task-start"
            onClick={async () => { setErr(""); try { setExperiment(await post("/api/experiment/task/start")); } catch (x: any) { setErr(x.message); } }}>
            <Icon name="play" /> Bắt đầu nhiệm vụ</button>}
      {err && <span className="field-error">{err}</span>}
    </div>
  );
}
