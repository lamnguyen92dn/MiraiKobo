// Khung trợ lý thường trực. Lệnh UI giao cho bộ điều phối (không tự điều hướng).
// Trong lúc chờ API chỉ hiện "Đang xử lý yêu cầu…" — không dựng tiến độ giả bằng timer.
import { useEffect, useRef, useState } from "react";
import { post } from "../api";
import { useApp } from "../AppContext";
import { useAgent } from "../agent/AgentDirector";
import { collectUiContext } from "../agent/uiContext";
import { UI_ADAPTERS } from "../modules/registry";
import Icon from "./Icon";
import RichText from "./RichText";
import { greetName } from "../labels";

// Gợi ý mở đầu lấy từ chức năng HIỆU LỰC của người dùng (catalog), không danh sách cố định theo vai trò.
const MAX_SUGGESTIONS = 3;
// Đính kèm tệp: PDF (máy chủ đọc bằng OpenDataLoader PDF), Word .docx, Excel .xlsx hoặc văn bản (tài liệu API, JSON mẫu…); liên kết
// Google Docs/Sheets/Drive, OneDrive, SharePoint thì dán thẳng vào tin nhắn, máy chủ tự tải và đọc. Hiện khi người dùng có chức năng
// đọc tài liệu trong catalog; trợ lý đọc nội dung qua thao tác attachments.read.
const ATTACH_CAPS = ["attachments.files", "plugin_admin.declare"];
const ATTACH_ACCEPT = ".pdf,.docx,.xlsx,.doc,.xls,application/pdf,.json,.md,.markdown,.txt,.yaml,.yml,.csv,.xml,application/json,text/*";
const BINARY = /\.(pdf|docx|xlsx|doc|xls)$/i;
const MAX_ATTACH_CHARS = 120_000;
const MAX_PDF_BYTES = 10 * 1024 * 1024;
type Att = { name: string; content?: string; data_base64?: string };
const b64 = (buf: ArrayBuffer) => { let s = ""; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s); };

export default function ChatPanel({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { conversationId, setConversationId, messages, addMessage, mode, currentScreen, user, caps, refreshCaps, experiment } = useApp();
  const suggestions = (caps?.capabilities ?? []).filter((c) => c.available && c.example).slice(0, MAX_SUGGESTIONS);
  const agent = useAgent();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [runtime, setRuntime] = useState("");
  const [atts, setAtts] = useState<Att[]>([]);
  const [attErr, setAttErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const canAttach = (caps?.capabilities ?? []).some((c) => c.available && ATTACH_CAPS.includes(c.id));
  async function addFiles(list: FileList | null) {
    setAttErr("");
    for (const f of Array.from(list ?? [])) {
      const pdf = f.type === "application/pdf" || BINARY.test(f.name);   // tệp nhị phân: gửi base64, máy chủ nhận dạng theo nội dung
      if (pdf ? f.size > MAX_PDF_BYTES : f.size > 400_000) { setAttErr(`Tệp ${f.name} quá lớn (tối đa ${pdf ? "10 MB" : "400 KB"}).`); continue; }
      const att: Att = pdf ? { name: f.name, data_base64: b64(await f.arrayBuffer()) } : { name: f.name, content: await f.text() };
      setAtts((a) => [...a.filter((x) => x.name !== f.name), att]);
    }
  }
  const composing = useRef(false);
  const log = useRef<HTMLDivElement>(null);
  const op = agent.op;
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [messages, busy, op?.phase, op?.done]);

  async function send(msg: string) {
    msg = msg.trim();
    if ((!msg && !atts.length) || busy) return;
    const total = atts.reduce((n, a) => n + (a.content?.length ?? 0), 0);
    if (total > MAX_ATTACH_CHARS) {
      setAttErr(`Tệp đính kèm dài ${total.toLocaleString("vi-VN")} ký tự, vượt giới hạn ${MAX_ATTACH_CHARS.toLocaleString("vi-VN")}. Bỏ bớt tệp hoặc cắt phần không cần.`);
      return;
    }
    const files = atts;
    setText(""); setAtts([]); setAttErr("");
    addMessage({ role: "user", content: (msg || "Tôi gửi kèm tệp.") + (files.length ? `\n\nĐính kèm: ${files.map((f) => f.name).join(", ")}` : "") });
    setBusy(true);
    try {
      const r = await post("/api/chat", { message: msg, conversation_id: conversationId, mode, attachments: files,
        ui_context: { screen: currentScreen, adapters: UI_ADAPTERS, ...collectUiContext() } });
      setConversationId(r.conversation_id);
      // Mỗi lượt máy chủ trả revision hiện tại: đổi → tải lại menu/màn hình (cấp/thu hồi quyền trong phiên đang mở).
      if (!caps || r.catalog_revision !== caps.catalog_revision || r.permission_revision !== caps.permission_revision) await refreshCaps();
      setRuntime(`${r.runtime}${r.runtime_is_llm ? "" : " · không LLM"}`);
      agent.handleChatResult(r); // có lệnh UI hợp lệ → bộ điều phối mở/điền; câu trả lời hiển thị sau khi hoàn tất
    } catch (e: any) {
      addMessage({ role: "system_event", content: `Lỗi: ${e.message}` });
    } finally {
      setBusy(false);
    }
  }

  // Tùy chọn của trợ lý (hiệu ứng thao tác) nằm trong khung trợ lý, không nằm trong menu điều hướng.
  const [optsOpen, setOptsOpen] = useState(false);
  const optsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!optsOpen) return;
    const away = (e: MouseEvent) => { if (!optsRef.current?.contains(e.target as Node)) setOptsOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOptsOpen(false); optsRef.current?.querySelector("button")?.focus(); } };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [optsOpen]);
  useEffect(() => { if (!open) setOptsOpen(false); }, [open]);

  const opRunning = op && !["idle"].includes(op.phase);
  const first = greetName(user?.full_name);
  return (
    <aside className={`chat ${open ? "open" : "closed"}`} aria-label="Trợ lý hành chính">
      <header className="chat-head">
        <div><strong>Trợ lý hành chính</strong>
          {/* Điều kiện thực nghiệm và runtime chỉ hiện trong phiên thực nghiệm hoặc với người nghiên cứu; người dùng thường thấy mô tả chức năng. */}
          <small>{experiment || user?.roles.includes("researcher") ? `Chế độ ${mode}${runtime && ` · ${runtime}`}` : "Tra cứu quy định · lập hồ sơ"}</small></div>
        <div className="chat-opts" ref={optsRef}>
          <button type="button" className="icon-btn" onClick={() => setOptsOpen((v) => !v)} aria-label="Tùy chọn trợ lý" aria-expanded={optsOpen} aria-controls="chat-opts-menu"
            title="Tùy chọn trợ lý"><Icon name="sliders" /></button>
          {optsOpen && (
            <div className="chat-opts-menu" id="chat-opts-menu" role="group" aria-label="Tùy chọn trợ lý">
              <label className="setting-row">
                <span><b>Hiệu ứng thao tác</b><small>Hiển thị trợ lý mở trang và điền từng trường. Tắt để điền ngay.</small></span>
                <input type="checkbox" role="switch" className="switch" checked={agent.motionEnabled} onChange={(e) => agent.setMotionEnabled(e.target.checked)} />
              </label>
            </div>
          )}
        </div>
        <button type="button" className="icon-btn" onClick={onToggle} aria-label={open ? "Thu gọn trợ lý" : "Mở trợ lý"}><Icon name={open ? "minus" : "chat"} /></button>
      </header>
      <div className="chat-log" ref={log}>
        {messages.length === 0 && (
          <div className="msg assistant greeting">
            <p>Xin chào{first ? ` ${first}` : ""}! Tôi hỗ trợ các chức năng bạn đang được dùng trong hệ thống. Bạn có thể chọn gợi ý hoặc nhập yêu cầu{suggestions[0]?.example ? `, ví dụ “${suggestions[0].example}”` : ""}.</p>
          </div>
        )}
        {messages.length === 0 && suggestions.length > 0 && (
          <div className="suggestions">
            {suggestions.map((s) => <button key={s.id} type="button" onClick={() => send(s.example!)} disabled={busy || mode === "A"}>{s.example}<Icon name="chevron" size={16} /></button>)}
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role}`} data-source={m.meta?.source ?? ""}>
            <RichText text={m.content} />
            {m.at && <time>{m.at.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</time>}
          </div>
        ))}
        {busy && <div className="msg assistant pending" role="status"><span className="dots" aria-hidden="true"><i /><i /><i /></span> Đang xử lý yêu cầu…</div>}
        {opRunning && op && (
          <div className={`op-card phase-${op.phase}`} role="status" data-testid="op-card">
            <div className="op-title">{op.phase === "ready" ? "Trợ lý đã hoàn tất thao tác" : op.phase === "stale" || op.phase === "failed" || op.phase === "interrupted" ? "Thao tác chưa hoàn tất" : <><span className="pulse" aria-hidden="true" /> Trợ lý đang thao tác</>}</div>
            <div className="op-text">{op.phase === "filling" ? `Đang điền bản nháp · ${op.done}/${op.total} trường${op.activeLabel ? ` · ${op.activeLabel}` : ""}` : op.message}{op.paused ? " · đã tạm dừng" : ""}</div>
          </div>
        )}
      </div>
      {(atts.length > 0 || attErr) && <div className="chat-atts">
        {atts.map((a) => <span key={a.name} className="chip chip-plain"><Icon name="file" size={14} /> {a.name}
          <button type="button" className="chip-x" aria-label={`Bỏ tệp ${a.name}`} onClick={() => setAtts((x) => x.filter((y) => y.name !== a.name))}><Icon name="x" size={12} /></button></span>)}
        {attErr && <span className="small chat-att-err" role="alert">{attErr}</span>}
      </div>}
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <textarea value={text} rows={2} aria-label="Nhập yêu cầu"
          placeholder={mode === "A" ? "Chế độ A: trợ lý không hoạt động" : canAttach ? "Nhập yêu cầu hoặc đính kèm tài liệu…" : "Nhập yêu cầu của bạn…"}
          onChange={(e) => setText(e.target.value)}
          onCompositionStart={() => (composing.current = true)}
          onCompositionEnd={() => (composing.current = false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !composing.current && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); }
          }} />
        <div className="chat-tools">
          {canAttach && <>
            <input ref={fileRef} type="file" multiple hidden accept={ATTACH_ACCEPT} onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            <button type="button" className="attach-btn" aria-label="Đính kèm tệp" title="Đính kèm PDF, Word, Excel hoặc tệp văn bản; liên kết Google Docs/Sheets, OneDrive thì dán vào tin nhắn" disabled={busy || mode === "A"}
              onClick={() => fileRef.current?.click()}><Icon name="clip" /></button></>}
          <span className="grow" />
          <button className="send-btn" disabled={busy || (!text.trim() && !atts.length)} aria-label="Gửi"><Icon name="arrow" /></button>
        </div>
      </form>
    </aside>
  );
}
