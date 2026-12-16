import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { IC, Icon } from "./ui.jsx";
import MarkdownLite from "./MarkdownLite.jsx";
import { AnimatePresence, MOTION_VARIANTS, motion } from "./motion.jsx";
import { useBackdropPointerClose, useDismissableLayer } from "./overlay.jsx";

const SCOPE_LABEL = {
  company: "Công ty",
  unit: "Đơn vị",
  personal: "Cá nhân",
};

const QUICK_PROMPTS = {
  phe_duyet_viec: [
    "Tôi có bao nhiêu hồ sơ đang chờ duyệt?",
    "Hồ sơ nào nên ưu tiên duyệt trước?",
  ],
  giao_viec: [
    "Tóm tắt công việc cần ưu tiên xử lý",
    "Việc nào đang sắp đến hạn?",
  ],
  du_an: ["Đánh giá tiến độ các dự án hiện tại"],
  bang_du_lieu: ["Tóm tắt cấu trúc và dữ liệu các bảng hiện có"],
  nguon_du_lieu: ["Kiểm tra trạng thái các nguồn dữ liệu đã kết nối"],
  tu_dong_hoa: ["Liệt kê các luồng tự động hóa đang chạy"],
  nghi_phep: ["Có đơn nghỉ phép nào đang chờ duyệt?"],
  phong_hop: ["Tóm tắt lịch đặt phòng họp sắp tới"],
};

const SPARK_PATH = "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z";
const SEND_PATH = "M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z";
const TRASH_PATH = "M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3";
const CHECK_PATH = "M5 12.5 10 17l9-10";

export default function LangBotDrawer({ open, onClose, pack, screenTitle }) {
  const auth = useAuth();
  const bots = auth?.langbotData?.bots || [];
  const effectiveBinding = pack ? auth?.langbotData?.effective_by_pack?.[pack.code] : null;
  const [selectedBotId, setSelectedBotId] = useState("");
  const [messages, setMessages] = useState([]);
  const [actionsByMsg, setActionsByMsg] = useState({});
  const [execState, setExecState] = useState({}); // key -> { busy, done, text, err }
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [savingBind, setSavingBind] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [err, setErr] = useState("");
  const [bindNote, setBindNote] = useState("");
  const endRef = useRef(null);
  const panelRef = useRef(null);
  const backdropHandlers = useBackdropPointerClose(onClose);

  useDismissableLayer({
    open: Boolean(open && pack),
    onClose,
    containerRef: panelRef,
    closeOnOutsidePointer: false,
    closeOnEscape: true,
    closeOnRouteChange: true,
    restoreFocus: true,
    autoFocusContainer: true,
    lockBodyScroll: true,
  });

  const groupedBots = useMemo(
    () => ({
      company: bots.filter((b) => b.scope === "company"),
      unit: bots.filter((b) => b.scope === "unit"),
      personal: bots.filter((b) => b.scope === "personal"),
    }),
    [bots],
  );

  useEffect(() => {
    if (!open) return;
    const preferred = effectiveBinding?.bot_id || bots[0]?.id || "";
    setSelectedBotId((prev) => (prev && bots.some((b) => b.id === prev) ? prev : preferred));
    setErr("");
    setBindNote("");
  }, [open, effectiveBinding?.bot_id, bots]);

  useEffect(() => {
    if (!open || !selectedBotId || !pack) {
      setMessages([]);
      return;
    }
    let alive = true;
    setLoadingMsgs(true);
    api
      .get(`/api/langbot/bots/${selectedBotId}/messages?pack_code=${encodeURIComponent(pack.code)}`)
      .then((list) => {
        if (alive) setMessages(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (alive) setMessages([]);
      })
      .finally(() => {
        if (alive) setLoadingMsgs(false);
      });
    return () => {
      alive = false;
    };
  }, [open, selectedBotId, pack]);

  useEffect(() => {
    if (endRef.current) {
      endRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, sending]);

  const activeBot = bots.find((b) => b.id === selectedBotId) || null;
  const isBoundToSelected = Boolean(effectiveBinding && effectiveBinding.bot_id === selectedBotId);

  async function handleBindSelected(botId) {
    if (!pack || !botId) return;
    setSavingBind(true);
    setErr("");
    setBindNote("");
    try {
      await api.put(`/api/langbot/bindings/${pack.code}`, {
        bot_id: botId,
        scope: "user",
        enabled: true,
      });
      await auth?.refreshLangbot();
      const bName = bots.find((b) => b.id === botId)?.name || "Bot";
      setBindNote(`Đã gắn "${bName}" cho ${pack.name}.`);
    } catch (e) {
      setErr(e?.message || "Không thể lưu kết nối Bot.");
    } finally {
      setSavingBind(false);
    }
  }

  async function submitText(rawText) {
    const text = String(rawText || "").trim();
    if (!text || !activeBot || sending) return;
    setDraft("");
    setSending(true);
    setErr("");
    const optimistic = {
      id: `tmp-${Date.now()}`,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    try {
      const res = await api.post(`/api/langbot/bots/${activeBot.id}/chat`, {
        message: text,
        pack_code: pack?.code || "",
        screen_title: screenTitle || pack?.name || "",
      });
      const aMsg = res.assistant_message;
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== optimistic.id),
        res.user_message,
        aMsg,
      ]);
      if (Array.isArray(res.suggested_actions) && res.suggested_actions.length > 0 && aMsg?.id) {
        setActionsByMsg((prev) => ({ ...prev, [aMsg.id]: res.suggested_actions }));
      }
    } catch (e2) {
      setErr(e2?.message || "Không thể gửi tin nhắn tới LangBot.");
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      setDraft(text);
    } finally {
      setSending(false);
    }
  }

  const actionSig = (act) => `${act.action}:${act.params?.id || act.label}`;

  async function handleExecuteAction(msgId, idx, act) {
    const key = actionSig(act);
    setExecState((prev) => ({ ...prev, [key]: { busy: true } }));
    try {
      const res = await api.post("/api/langbot/actions/execute", {
        action: act.action,
        params: act.params || {},
      });
      setExecState((prev) => ({
        ...prev,
        [key]: { busy: false, done: true, text: res?.summary || "Đã thực thi thành công." },
      }));
      window.dispatchEvent(new CustomEvent("mk:data-changed", { detail: { action: act.action } }));
    } catch (e) {
      setExecState((prev) => ({
        ...prev,
        [key]: { busy: false, done: false, err: e?.message || "Không thể thực thi hành động." },
      }));
    }
  }

  async function handleClear() {
    if (!activeBot || !pack) return;
    try {
      await api.del(
        `/api/langbot/bots/${activeBot.id}/messages?pack_code=${encodeURIComponent(pack.code)}`,
      );
      setMessages([]);
      setActionsByMsg({});
      setExecState({});
    } catch {
      // ignore
    }
  }

  const starterPrompts = (pack && QUICK_PROMPTS[pack.code]) || [
    `Tóm tắt dữ liệu hiện tại của ${pack?.name || "tính năng này"}`,
  ];

  return (
    <AnimatePresence>
      {open && pack ? (
        <motion.div
          key="lb-drawer-bg"
          variants={MOTION_VARIANTS.backdrop}
          initial="initial"
          animate="animate"
          exit="exit"
          style={{ zIndex: "var(--z-drawer, 1110)" }}
          className="fixed inset-0 flex justify-end bg-[#0c1220]/30"
          role="dialog"
          aria-modal="true"
          aria-label={`LangBot cho ${pack.name}`}
          {...backdropHandlers}
        >
          <motion.aside
            key="lb-drawer-panel"
            ref={panelRef}
            tabIndex={-1}
            variants={MOTION_VARIANTS.drawerRight}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full max-w-[480px] h-full bg-white border-l border-line flex flex-col overflow-hidden outline-none [box-shadow:-12px_0_32px_rgba(12,18,32,0.14)]"
          >
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-line flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#fef3c7] text-[#b45309] inline-flex items-center justify-center flex-none">
                  <Icon d={SPARK_PATH} size={16} />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-strong truncate">
                    LangBot · {pack.name}
                  </div>
                  <div className="text-xs text-muted truncate">
                    {activeBot
                      ? `${SCOPE_LABEL[activeBot.scope] || activeBot.scope} · ${activeBot.model_name}`
                      : "Chưa chọn Bot"}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-none">
                {messages.length > 0 ? (
                  <button
                    type="button"
                    className="icon-btn text-muted hover:text-error"
                    title="Xóa lịch sử hội thoại"
                    aria-label="Xóa lịch sử hội thoại"
                    onClick={handleClear}
                  >
                    <Icon d={TRASH_PATH} size={15} />
                  </button>
                ) : null}
                <a href="#/LangBot" onClick={onClose} className="btn sm ghost text-primary">
                  Quản lý Bot
                </a>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Đóng LangBot"
                  onClick={onClose}
                >
                  <Icon d={IC.x} size={16} />
                </button>
              </div>
            </div>

            {/* Inline Bot Selector */}
            <div className="px-5 py-3 border-b border-line bg-subtle-bg flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <select
                  className="input h-8 text-xs flex-1 bg-white"
                  aria-label="Chọn con Bot sử dụng"
                  value={selectedBotId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSelectedBotId(nextId);
                    if (nextId) handleBindSelected(nextId);
                  }}
                >
                  {bots.length === 0 ? <option value="">Chưa có Bot khả dụng</option> : null}
                  {groupedBots.company.length > 0 ? (
                    <optgroup label="Bot Công ty (dùng chung)">
                      {groupedBots.company.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                  {groupedBots.unit.length > 0 ? (
                    <optgroup label="Bot Đơn vị">
                      {groupedBots.unit.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} {b.unit_name ? `(${b.unit_name})` : ""}
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                  {groupedBots.personal.length > 0 ? (
                    <optgroup label="Bot cá nhân của tôi">
                      {groupedBots.personal.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                </select>
                {activeBot && !isBoundToSelected ? (
                  <button
                    type="button"
                    className="btn sm primary flex-none"
                    disabled={savingBind}
                    onClick={() => handleBindSelected(activeBot.id)}
                  >
                    {savingBind ? "Đang gắn…" : "Gắn Bot"}
                  </button>
                ) : null}
              </div>
              {bindNote ? <div className="text-xs text-success font-medium">{bindNote}</div> : null}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
              {loadingMsgs ? (
                <div className="text-center text-xs text-muted py-6">Đang tải hội thoại…</div>
              ) : messages.length === 0 ? (
                <div className="my-auto text-center py-8 px-4 flex flex-col items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#fef3c7] text-[#b45309] inline-flex items-center justify-center">
                    <Icon d={SPARK_PATH} size={18} />
                  </span>
                  <div className="text-sm font-semibold text-strong">
                    {activeBot ? activeBot.name : "Chưa chọn con Bot"}
                  </div>
                  {activeBot ? (
                    <div className="flex flex-wrap justify-center gap-1.5 max-w-[360px]">
                      {starterPrompts.map((qText) => (
                        <button
                          key={qText}
                          type="button"
                          onClick={() => submitText(qText)}
                          className="rounded-full border border-line bg-white px-3 py-1.5 text-xs text-fg hover:border-primary hover:text-primary cursor-pointer transition-colors"
                        >
                          {qText}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : (
                messages.map((m) => {
                  const acts = actionsByMsg[m.id] || [];
                  return (
                    <div
                      key={m.id}
                      className={
                        "flex flex-col gap-1.5 " + (m.role === "user" ? "items-end" : "items-start")
                      }
                    >
                      <div
                        className={
                          "max-w-[92%] rounded-xl px-3.5 py-2.5 text-sm leading-5 break-words " +
                          (m.role === "user"
                            ? "bg-primary text-white whitespace-pre-wrap"
                            : "bg-subtle-bg text-fg border border-line")
                        }
                      >
                        {m.role === "user" ? m.content : <MarkdownLite text={m.content} />}
                      </div>
                      {acts.length > 0 ? (
                        <div className="w-full max-w-[92%] flex flex-col gap-1.5">
                          {acts.map((act, idx) => {
                            const st = execState[actionSig(act)] || {};
                            return (
                              <div
                                key={idx}
                                className="rounded-lg border border-line bg-white px-3 py-2.5 flex flex-col gap-1.5 shadow-2xs"
                              >
                                <div className="flex items-start justify-between gap-2.5">
                                  <span
                                    title={act.label}
                                    className="text-xs font-semibold text-strong leading-4 break-words"
                                  >
                                    {act.label}
                                  </span>
                                  {st.done ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-success flex-none">
                                      <Icon d={CHECK_PATH} size={12} stroke={2.4} />
                                      Đã thực thi
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      className="btn sm primary flex-none"
                                      disabled={st.busy}
                                      onClick={() => handleExecuteAction(m.id, idx, act)}
                                    >
                                      {st.busy ? "Đang chạy…" : "Xác nhận thực thi"}
                                    </button>
                                  )}
                                </div>
                                {st.text ? (
                                  <div className="text-xs text-success">{st.text}</div>
                                ) : null}
                                {st.err ? (
                                  <div className="text-xs text-error" role="alert">
                                    {st.err}
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
              {sending ? (
                <div className="self-start rounded-xl px-3.5 py-2 text-xs text-muted bg-subtle-bg border border-line">
                  {activeBot?.name || "LangBot"} đang phân tích dữ liệu…
                </div>
              ) : null}
              {err ? (
                <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-xs text-error">
                  {err}
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitText(draft);
              }}
              className="px-4 py-3 border-t border-line bg-white flex items-center gap-2"
            >
              <input
                className="input flex-1 text-sm"
                placeholder={activeBot ? `Nhắn cho ${activeBot.name}…` : "Tạo hoặc chọn Bot trước…"}
                disabled={!activeBot || sending}
                maxLength={4000}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button
                type="submit"
                className="btn primary flex-none"
                disabled={!activeBot || sending || !draft.trim()}
                aria-label="Gửi tin nhắn"
              >
                <Icon d={SEND_PATH} size={14} />
                Gửi
              </button>
            </form>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
