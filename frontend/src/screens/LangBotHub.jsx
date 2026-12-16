import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import Shell from "../shared/Shell.jsx";
import MarkdownLite from "../shared/MarkdownLite.jsx";
import { EmptyState, IC, Icon, Modal, PageHeader, SearchInput } from "../shared/ui.jsx";
import { MotionBanner, TableSkeleton } from "../shared/motion.jsx";

const I = {
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
  plus: "M12 5v14M5 12h14",
  send: "M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
};

const SCOPE_META = {
  company: { label: "Bot Công ty", chip: "chip chip-info" },
  unit: { label: "Bot Đơn vị", chip: "chip chip-ok" },
  personal: { label: "Bot Cá nhân", chip: "chip chip-plain" },
};

export default function LangBotHub() {
  const auth = useAuth();
  const [status, setStatus] = useState(null);
  const [models, setModels] = useState([]);
  const [units, setUnits] = useState([]);
  const [bots, setBots] = useState([]);
  const [bindings, setBindings] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  // Chat state
  const [messages, setMessages] = useState([]);
  const [actionsByMsg, setActionsByMsg] = useState({});
  const [execState, setExecState] = useState({});
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalErr, setModalErr] = useState("");
  const [editBot, setEditBot] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    scope: "personal",
    unit_id: "",
    model_uuid: "",
    model_name: "",
    system_prompt: "",
  });
  const [saving, setSaving] = useState(false);

  const roles = auth?.user?.roles || [];
  const isAdmin = roles.includes("admin");
  const isManager = roles.includes("manager") || roles.includes("director");

  const loadAll = useCallback(async () => {
    try {
      const [st, md, bn, us] = await Promise.all([
        api.get("/api/langbot/status").catch(() => null),
        api.get("/api/langbot/models").catch(() => []),
        api.get("/api/langbot/bindings").catch(() => ({ bots: [], bindings: [] })),
        api.get("/api/units").catch(() => []),
      ]);
      if (st) setStatus(st);
      const mdArr = Array.isArray(md) ? md : [];
      setModels(mdArr);
      setUnits(Array.isArray(us) ? us : []);
      const bArr = Array.isArray(bn?.bots) ? bn.bots : [];
      setBots(bArr);
      setBindings(Array.isArray(bn?.bindings) ? bn.bindings : []);
      setSelectedId((prev) =>
        prev && bArr.some((b) => b.id === prev) ? prev : bArr[0]?.id || "",
      );
      if (auth?.refreshLangbot) await auth.refreshLangbot();
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể tải dữ liệu LangBot." });
    } finally {
      setLoading(false);
    }
  }, [auth]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Support deep link #/LangBot?bot=<id> or #/LangBot?new=1 (including live sidebar clicks)
  useEffect(() => {
    const applyHash = () => {
      const qs = location.hash.split("?")[1] || "";
      const params = new URLSearchParams(qs);
      const botParam = params.get("bot");
      if (botParam && bots.some((b) => b.id === botParam)) {
        setSelectedId(botParam);
      }
      if (params.get("new") === "1" && !loading) {
        openCreateModal();
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [loading, bots.length]);

  const activeBot = useMemo(
    () => bots.find((b) => b.id === selectedId) || null,
    [bots, selectedId],
  );

  useEffect(() => {
    if (!activeBot) {
      setMessages([]);
      return;
    }
    let alive = true;
    setLoadingMsgs(true);
    api
      .get(`/api/langbot/bots/${activeBot.id}/messages`)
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
  }, [activeBot?.id]);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  function openCreateModal() {
    const defModel = models[0] || {
      uuid: "1992168a-e572-460d-88d3-759a19a20798",
      name: "Qwen/Qwen3.8-27B-FP8",
    };
    setEditBot(null);
    setModalErr("");
    setForm({
      name: "",
      description: "",
      scope: "personal",
      unit_id: auth?.user?.unit_id || units[0]?.id || "",
      model_uuid: defModel.uuid,
      model_name: defModel.name,
      system_prompt: "",
    });
    setModalOpen(true);
  }

  function openEditModal(bot) {
    setEditBot(bot);
    setModalErr("");
    setForm({
      name: bot.name,
      description: bot.description || "",
      scope: bot.scope,
      unit_id: bot.unit_id || auth?.user?.unit_id || "",
      model_uuid: bot.model_uuid || models[0]?.uuid || "",
      model_name: bot.model_name || models[0]?.name || "Qwen/Qwen3.8-27B-FP8",
      system_prompt: bot.system_prompt || "",
    });
    setModalOpen(true);
  }

  async function handleSaveBot(e) {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      setModalErr("Vui lòng nhập tên con Bot.");
      return;
    }
    if (trimmedName.length > 80) {
      setModalErr("Tên Bot tối đa 80 ký tự.");
      return;
    }
    setSaving(true);
    setModalErr("");
    setNotice(null);
    try {
      const pickedModel = models.find((m) => m.uuid === form.model_uuid);
      const modelName = pickedModel?.name || form.model_name || "Qwen/Qwen3.8-27B-FP8";
      if (editBot) {
        const updated = await api.put(`/api/langbot/bots/${editBot.id}`, {
          name: trimmedName,
          description: form.description.trim(),
          model_uuid: form.model_uuid,
          model_name: modelName,
          system_prompt: form.system_prompt.trim(),
        });
        setBots((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        setNotice({ tone: "ok", text: `Đã cập nhật Bot "${updated.name}".` });
      } else {
        const created = await api.post("/api/langbot/bots", {
          name: trimmedName,
          description: form.description.trim(),
          scope: form.scope,
          unit_id: form.scope === "unit" ? form.unit_id : null,
          model_uuid: form.model_uuid,
          model_name: modelName,
          system_prompt: form.system_prompt.trim(),
        });
        setBots((prev) => [created, ...prev]);
        setSelectedId(created.id);
        setNotice({ tone: "ok", text: `Đã tạo Bot "${created.name}" và đồng bộ pipeline LangBot.` });
      }
      setModalOpen(false);
      if (auth?.refreshLangbot) await auth.refreshLangbot();
    } catch (err) {
      setModalErr(err?.message || "Không thể lưu cấu hình Bot.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBot(bot) {
    setNotice(null);
    try {
      await api.del(`/api/langbot/bots/${bot.id}`);
      const next = bots.filter((b) => b.id !== bot.id);
      setBots(next);
      setSelectedId(next[0]?.id || "");
      setNotice({ tone: "ok", text: `Đã xóa Bot "${bot.name}".` });
      if (auth?.refreshLangbot) await auth.refreshLangbot();
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể xóa Bot." });
    }
  }

  async function handleSend(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeBot || sending) return;
    setDraft("");
    setSending(true);
    setNotice(null);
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
        pack_code: "",
        screen_title: "LangBot",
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
    } catch (err) {
      setNotice({ tone: "err", text: err?.message || "Không thể nhận phản hồi từ LangBot." });
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      setDraft(text);
    } finally {
      setSending(false);
    }
  }

  async function handleExecuteAction(msgId, idx, act) {
    const key = `${msgId}:${idx}`;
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

  async function handleClearChat() {
    if (!activeBot) return;
    await api.del(`/api/langbot/bots/${activeBot.id}/messages`).catch(() => {});
    setMessages([]);
    setActionsByMsg({});
    setExecState({});
  }

  const packMap = useMemo(
    () => Object.fromEntries((auth?.packs || []).map((p) => [p.code, p])),
    [auth?.packs],
  );

  const filteredBots = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return bots;
    return bots.filter((b) =>
      `${b.name} ${b.description} ${b.unit_name || ""} ${b.model_name}`.toLowerCase().includes(term),
    );
  }, [bots, q]);

  const sections = useMemo(
    () => [
      { key: "company", title: "Bot Công ty (dùng chung)", items: filteredBots.filter((b) => b.scope === "company") },
      { key: "unit", title: `Bot Đơn vị`, items: filteredBots.filter((b) => b.scope === "unit") },
      { key: "personal", title: "Bot cá nhân của tôi", items: filteredBots.filter((b) => b.scope === "personal") },
    ],
    [filteredBots],
  );

  const activeBotPacks = useMemo(() => {
    if (!activeBot) return [];
    const seen = new Set();
    return bindings
      .filter((b) => b.bot_id === activeBot.id && b.enabled)
      .filter((b) => {
        if (seen.has(b.pack_code)) return false;
        seen.add(b.pack_code);
        return true;
      })
      .map((b) => packMap[b.pack_code])
      .filter(Boolean);
  }, [activeBot, bindings, packMap]);

  return (
    <Shell>
      <main className="content">
        <div className="page max-w-[1320px]">
          <PageHeader
            title="LangBot"
            meta={
              <>
                <span className={status?.reachable ? "text-success font-medium" : "text-warning font-medium"}>
                  {status?.reachable ? "Đang kết nối LangBot Core" : "Chưa kết nối LangBot Core"}
                </span>
                <span className="tabular-nums">{bots.length} bot khả dụng</span>
              </>
            }
            actions={
              <div className="flex items-center gap-2">
                <a className="btn" href="#/FeatureStore">
                  <Icon d={I.link} size={14} />
                  Gắn vào tính năng
                </a>
                <button type="button" className="btn primary" onClick={openCreateModal}>
                  <Icon d={I.plus} size={14} />
                  Tạo Bot mới
                </button>
              </div>
            }
          />

          <MotionBanner
            show={Boolean(notice)}
            tone={notice?.tone || "ok"}
            onClose={() => setNotice(null)}
            className="mb-4"
          >
            {notice?.text}
          </MotionBanner>

          {loading ? (
            <div className="card p-4">
              <TableSkeleton rows={5} cols={3} />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-4 items-start">
              {/* Left: Multi-scope Bot Directory */}
              <aside className="card p-3 flex flex-col gap-3" aria-label="Danh sách Bot LangBot">
                <SearchInput
                  value={q}
                  onChange={setQ}
                  placeholder="Tìm Bot công ty, đơn vị, cá nhân…"
                  label="Tìm Bot"
                />
                {sections.map((sec) => (
                  <div key={sec.key} className="flex flex-col gap-1">
                    <div className="px-2 py-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-muted">
                      <span>{sec.title}</span>
                      <span className="tabular-nums">{sec.items.length}</span>
                    </div>
                    {sec.items.length === 0 ? (
                      <div className="px-2 py-1.5 text-xs text-faint">Chưa có Bot</div>
                    ) : (
                      sec.items.map((b) => {
                        const on = activeBot?.id === b.id;
                        const boundCount = new Set(
                          bindings.filter((x) => x.bot_id === b.id && x.enabled).map((x) => x.pack_code),
                        ).size;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setSelectedId(b.id)}
                            aria-current={on ? "true" : undefined}
                            className={
                              "w-full rounded-lg border-0 px-2.5 py-2 text-left cursor-pointer [font-family:inherit] transition-colors flex flex-col gap-0.5 " +
                              (on ? "bg-primary-50 text-primary" : "bg-transparent text-fg hover:bg-hover")
                            }
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-medium truncate text-strong">
                                {b.name}
                              </span>
                              {boundCount > 0 ? (
                                <span className="text-[11px] text-muted tabular-nums flex-none">
                                  {boundCount} tính năng
                                </span>
                              ) : null}
                            </div>
                            <div className="text-[11px] text-muted truncate">
                              {b.scope === "unit" && b.unit_name ? `${b.unit_name} · ` : ""}
                              {b.model_name}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                ))}
              </aside>

              {/* Right: Live Integrated Chat Workspace */}
              <section className="card p-0 overflow-hidden flex flex-col h-[640px]" aria-label="Trò chuyện với Bot">
                {activeBot ? (
                  <>
                    {/* Bot Header */}
                    <div className="px-5 py-3.5 border-b border-line flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="m-0 text-base font-semibold text-strong truncate">
                            {activeBot.name}
                          </h2>
                          <span className={SCOPE_META[activeBot.scope]?.chip || "chip chip-plain"}>
                            {activeBot.scope === "unit" && activeBot.unit_name
                              ? activeBot.unit_name
                              : SCOPE_META[activeBot.scope]?.label || activeBot.scope}
                          </span>
                          <span className="chip chip-plain font-mono text-[11px]">
                            {activeBot.model_name}
                          </span>
                        </div>
                        {activeBot.description ? (
                          <div className="mt-0.5 text-xs text-muted truncate">
                            {activeBot.description}
                          </div>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-1.5 flex-none">
                        {messages.length > 0 ? (
                          <button type="button" className="btn sm ghost" onClick={handleClearChat}>
                            Làm mới chat
                          </button>
                        ) : null}
                        {activeBot.can_manage ? (
                          <>
                            <button type="button" className="btn sm" onClick={() => openEditModal(activeBot)}>
                              <Icon d={I.edit} size={13} />
                              Sửa
                            </button>
                            <button
                              type="button"
                              className="btn sm ghost text-error hover:bg-error-bg"
                              onClick={() => handleDeleteBot(activeBot)}
                            >
                              <Icon d={I.trash} size={13} />
                              Xóa
                            </button>
                          </>
                        ) : null}
                      </div>
                    </div>

                    {/* Connected Feature Packs bar */}
                    <div className="px-5 py-2 border-b border-line bg-subtle-bg flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-muted mr-1">Tính năng đang kết nối:</span>
                      {activeBotPacks.length === 0 ? (
                        <a href="#/FeatureStore" className="link">
                          Chưa gắn tính năng · Kết nối trong Kho tính năng
                        </a>
                      ) : (
                        activeBotPacks.map((pk) => (
                          <a
                            key={pk.code}
                            href={pk.open_screen ? `#/${pk.open_screen}` : "#/FeatureStore"}
                            className="chip chip-plain no-underline hover:border-primary hover:text-primary transition-colors"
                          >
                            {pk.name}
                          </a>
                        ))
                      )}
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
                      {loadingMsgs ? (
                        <div className="text-center text-xs text-muted py-6">Đang tải lịch sử hội thoại…</div>
                      ) : messages.length === 0 ? (
                        <div className="my-auto text-center py-8 flex flex-col items-center gap-2">
                          <span className="w-11 h-11 rounded-full bg-[#fef3c7] text-[#b45309] inline-flex items-center justify-center">
                            <Icon d={I.spark} size={20} />
                          </span>
                          <div className="text-sm font-semibold text-strong">{activeBot.name}</div>
                          <div className="text-xs text-muted max-w-[340px]">
                            Bắt đầu trao đổi trực tiếp ngay tại đây qua CPC LLM Gateway ({activeBot.model_name}).
                          </div>
                        </div>
                      ) : (
                        messages.map((m) => {
                          const acts = actionsByMsg[m.id] || [];
                          return (
                            <div
                              key={m.id}
                              className={
                                "flex flex-col gap-1.5 " +
                                (m.role === "user" ? "items-end" : "items-start")
                              }
                            >
                              <div
                                className={
                                  "max-w-[84%] rounded-xl px-4 py-2.5 text-sm leading-6 break-words " +
                                  (m.role === "user"
                                    ? "bg-primary text-white whitespace-pre-wrap"
                                    : "bg-subtle-bg text-fg border border-line")
                                }
                              >
                                {m.role === "user" ? m.content : <MarkdownLite text={m.content} />}
                              </div>
                              {acts.length > 0 ? (
                                <div className="w-full max-w-[84%] flex flex-col gap-1.5">
                                  {acts.map((act, idx) => {
                                    const st = execState[`${m.id}:${idx}`] || {};
                                    return (
                                      <div
                                        key={idx}
                                        className="rounded-lg border border-line bg-white px-3 py-2 flex flex-col gap-1.5"
                                      >
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-xs font-semibold text-strong truncate">
                                            {act.label}
                                          </span>
                                          {st.done ? (
                                            <span className="text-xs font-medium text-success flex-none">
                                              Đã thực thi ✓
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
                                        {st.text ? <div className="text-xs text-success">{st.text}</div> : null}
                                        {st.err ? <div className="text-xs text-error">{st.err}</div> : null}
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
                          {activeBot.name} đang trả lời…
                        </div>
                      ) : null}
                      <div ref={endRef} />
                    </div>

                    {/* Chat Input */}
                    <form
                      onSubmit={handleSend}
                      className="px-4 py-3 border-t border-line bg-white flex items-center gap-2"
                    >
                      <input
                        className="input flex-1 text-sm"
                        placeholder={`Nhập tin nhắn cho ${activeBot.name}…`}
                        disabled={sending}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="btn primary flex-none"
                        disabled={sending || !draft.trim()}
                      >
                        <Icon d={I.send} size={14} />
                        Gửi
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="my-auto">
                    <EmptyState
                      title="Chưa có con Bot nào"
                      action={
                        <button type="button" className="btn primary" onClick={openCreateModal}>
                          Tạo Bot đầu tiên
                        </button>
                      }
                    />
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Create / Edit Bot Modal */}
      <Modal
        open={modalOpen}
        title={editBot ? `Chỉnh sửa ${editBot.name}` : "Tạo Bot LangBot mới"}
        onClose={() => setModalOpen(false)}
        width={520}
      >
        <form className="flex flex-col gap-3.5" onSubmit={handleSaveBot} noValidate>
          {modalErr ? (
            <div role="alert" className="rounded-lg bg-error-bg px-3 py-2 text-sm text-error">
              {modalErr}
            </div>
          ) : null}
          <label className="af m-0">
            <span className="af-label">Tên Bot (tối đa 80 ký tự)</span>
            <input
              className="input"
              required
              maxLength={80}
              placeholder="Ví dụ: Bot Báo cáo của tôi"
              value={form.name}
              onChange={(e) => {
                setModalErr("");
                setForm((f) => ({ ...f, name: e.target.value }));
              }}
            />
          </label>

          {!editBot ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="af m-0">
                <span className="af-label">Phạm vi sử dụng</span>
                <select
                  className="input"
                  value={form.scope}
                  onChange={(e) => setForm((f) => ({ ...f, scope: e.target.value }))}
                >
                  <option value="personal">Cá nhân của tôi (dùng riêng)</option>
                  {isAdmin || isManager ? (
                    <option value="unit">Dùng chung trong Đơn vị</option>
                  ) : null}
                  {isAdmin ? <option value="company">Dùng chung toàn Công ty</option> : null}
                </select>
              </label>

              {form.scope === "unit" ? (
                <label className="af m-0">
                  <span className="af-label">Đơn vị áp dụng</span>
                  <select
                    className="input"
                    disabled={!isAdmin}
                    value={form.unit_id}
                    onChange={(e) => setForm((f) => ({ ...f, unit_id: e.target.value }))}
                  >
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className="af m-0">
                  <span className="af-label">Mô hình LLM</span>
                  <select
                    className="input"
                    value={form.model_uuid}
                    onChange={(e) => {
                      const picked = models.find((m) => m.uuid === e.target.value);
                      setForm((f) => ({
                        ...f,
                        model_uuid: e.target.value,
                        model_name: picked?.name || f.model_name,
                      }));
                    }}
                  >
                    {models.map((m) => (
                      <option key={m.uuid} value={m.uuid}>
                        {m.name} ({m.provider})
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          ) : null}

          {editBot || form.scope === "unit" ? (
            <label className="af m-0">
              <span className="af-label">Mô hình LLM</span>
              <select
                className="input"
                value={form.model_uuid}
                onChange={(e) => {
                  const picked = models.find((m) => m.uuid === e.target.value);
                  setForm((f) => ({
                    ...f,
                    model_uuid: e.target.value,
                    model_name: picked?.name || f.model_name,
                  }));
                }}
              >
                {models.map((m) => (
                  <option key={m.uuid} value={m.uuid}>
                    {m.name} ({m.provider})
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <label className="af m-0">
            <span className="af-label">Mô tả ngắn</span>
            <input
              className="input"
              placeholder="Hỗ trợ tóm tắt công việc, phân tích số liệu…"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </label>

          <label className="af m-0">
            <span className="af-label">Chỉ dẫn hệ thống (System Prompt)</span>
            <textarea
              className="input min-h-[96px] py-2"
              placeholder="Bạn là trợ lý chuyên phân tích dữ liệu dự án, luôn trả lời ngắn gọn bằng tiếng Việt…"
              value={form.system_prompt}
              onChange={(e) => setForm((f) => ({ ...f, system_prompt: e.target.value }))}
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn" onClick={() => setModalOpen(false)}>
              Hủy
            </button>
            <button type="submit" className="btn primary" disabled={saving || !form.name.trim()}>
              {saving ? "Đang lưu…" : editBot ? "Lưu thay đổi" : "Tạo Bot"}
            </button>
          </div>
        </form>
      </Modal>
    </Shell>
  );
}
