import { useEffect, useMemo, useState } from "react";
import { get, post } from "../api";
import { useApp } from "../AppContext";
import Select from "./fields/Select";
import Icon from "./Icon";

/** Cập nhật bộ quy tắc theo văn bản thay đổi (thí nghiệm RQ5): sửa thân một quy tắc → lưu bộ nháp v(n+1) → kiểm thử chấp nhận
 *  → kích hoạt. Trích rút bằng LLM chỉ là gợi ý để người sửa; không có gì được lưu nếu người dùng không bấm "Lưu vào bộ nháp". */
export default function RuleUpdate({ onActivated }: { onActivated?: () => void }) {
  const { experiment } = useApp();
  const manual = experiment?.kind === "rule_update" && experiment.condition === "MANUAL";
  const [rs, setRs] = useState<any[]>([]);
  const [ruleId, setRuleId] = useState("");
  const [change, setChange] = useState("");
  const [json, setJson] = useState("");
  const [ref, setRef] = useState("");
  const [draft, setDraft] = useState<string | null>(null);
  const [accept, setAccept] = useState<{ passed: number; total: number } | null>(null);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ tone: string; text: string } | null>(null);
  const load = () => get<any[]>("/api/expert/rulesets").then(setRs);
  useEffect(() => { load(); }, []);
  const active = useMemo(() => rs.find((r) => r.status === "active" && r.code === "APP_CONFIG_DEMO"), [rs]);
  const pending = useMemo(() => rs.find((r) => r.status === "pending_review" && String(r.assumptions).startsWith(`[nháp từ ${active?.id}]`)), [rs, active]);
  const rule = active?.rules.find((r: any) => r.id === ruleId);
  useEffect(() => { if (rule) setJson(JSON.stringify((pending?.rules.find((r: any) => r.id === ruleId) ?? rule).body, null, 2)); setAccept(null); }, [ruleId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setDraft(pending?.id ?? null); }, [pending?.id]);
  const act = async (k: string, f: () => Promise<void>) => {
    setBusy(k); setMsg(null);
    try { await f(); } catch (e: any) { setMsg({ tone: "warn", text: e.message }); } finally { setBusy(""); }
  };
  return (
    <section className="card" data-testid="rule-update">
      <h3>Cập nhật bộ quy tắc theo văn bản thay đổi</h3>
      <p className="small muted">Sửa thân một quy tắc của bộ đang hiệu lực {active ? <b>{active.id}</b> : null}, lưu thành bộ nháp, chạy kiểm thử chấp nhận rồi kích hoạt.
        {manual && " Phiên này là cách làm thủ công: không có trích rút tự động."}</p>
      <div className="ru-grid">
        <label>Quy tắc<Select value={ruleId} ariaLabel="Quy tắc" onChange={(e) => setRuleId(e.target.value)} placeholder="Chọn quy tắc"
          options={(active?.rules ?? []).map((r: any) => ({ value: r.id, label: `${r.id} · ${r.rule_kind}` }))} /></label>
        <label>Căn cứ thay đổi (số, ngày văn bản)<input className="input" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Ví dụ: Quyết định …/QĐ, điều …" /></label>
      </div>
      <label className="ru-field">Văn bản thay đổi<textarea className="input" rows={5} value={change} onChange={(e) => setChange(e.target.value)} data-testid="change-text" /></label>
      {!manual && <button className="btn" disabled={!ruleId || !change.trim() || !!busy} data-testid="extract"
        onClick={() => act("x", async () => {
          const r = await post("/api/expert/extract", { rule_id: ruleId, change_text: change });
          if (r.body) setJson(JSON.stringify(r.body, null, 2));
          setMsg(r.error ? { tone: "warn", text: `Mô hình trả về chưa dùng được (${r.error}). Hãy sửa trực tiếp.` }
            : { tone: "info", text: `Đã có đề xuất (${(r.latency_ms / 1000).toFixed(1)} s). Kiểm tra từng giá trị trước khi lưu.` });
        })}>{busy === "x" ? <span className="spinner" /> : <Icon name="bot" />} Trích rút bằng LLM</button>}
      <label className="ru-field">Thân quy tắc (JSON)<textarea className="json-edit" value={json} onChange={(e) => setJson(e.target.value)} spellCheck={false} data-testid="rule-json" /></label>
      {msg && <div className={`banner ${msg.tone}`}>{msg.text}</div>}
      <div className="form-actions">
        <button className="btn" disabled={!ruleId || !!busy} data-testid="save-draft" onClick={() => act("s", async () => {
          let body: unknown;
          try { body = JSON.parse(json); } catch { throw new Error("JSON không hợp lệ"); }
          const r = await post("/api/expert/rulesets/draft", { rule_id: ruleId, body, source_ref: ref || null, note: ref || null });
          setDraft(r.rule_set_id); setAccept(null); await load();
          setMsg({ tone: "ok", text: `Đã lưu vào bộ nháp ${r.rule_set_id}` });
        })}><Icon name="file" /> Lưu vào bộ nháp</button>
        {experiment?.kind === "rule_update" && <button className="btn" disabled={!draft || !!busy} data-testid="run-acceptance" onClick={() => act("a", async () => {
          setAccept(await post(`/api/expert/rulesets/${draft}/acceptance`));
        })}><Icon name="check" /> Chạy kiểm thử chấp nhận</button>}
        {accept && <span className={`chip ${accept.passed === accept.total ? "chip-ok" : "chip-warn"}`} data-testid="acceptance-result">Đạt {accept.passed}/{accept.total}</span>}
        <button className="btn primary" disabled={!draft || !!busy} data-testid="activate-draft" onClick={() => act("k", async () => {
          await post(`/api/expert/rulesets/${draft}/activate`, { note: ref || "cập nhật theo văn bản thay đổi" });
          setMsg({ tone: "ok", text: `Đã kích hoạt ${draft}` }); setDraft(null); setRuleId(""); setJson(""); await load(); onActivated?.();
        })}><Icon name="play" /> Kích hoạt bộ nháp</button>
      </div>
    </section>
  );
}
