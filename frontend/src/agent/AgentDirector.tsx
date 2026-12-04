// Bộ điều phối thao tác của trợ lý trên giao diện (dùng chung cho mọi biểu mẫu).
// Trạng thái: idle → preparing → transitioning → filling → awaiting_ack → ready; nhánh paused/interrupted/failed/stale.
// Chỉ thực hiện khi có lệnh UI hợp lệ từ backend; dữ liệu điền lấy từ GET /api/requests/{id} (ACL ở server).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ApiError, get, post } from "../api";
import { getLatestCaps, useApp } from "../AppContext";
import type { Req, UiEvent } from "../types";
import { dateSteps, deleteSchedule, graphemes, typingSchedule } from "../motion/graphemes";
import { Cancelled, MotionRunner } from "../motion/runner";
import { T, readMotionPrefs } from "../motion/tokens";
import { UI_MODULES } from "../modules/registry";
import type { CapScreen } from "../types";
import { buildPlan, type FieldSpec, type PlanItem } from "./plan";

// Màn hình đích, route, nhãn, thủ tục: KHÔNG có bảng riêng ở đây — tra từ projection catalog của máy chủ (useApp().caps)
// giao với registry UI của module (modules/registry.ts). Thiếu component/adapter tương thích → không điều hướng, ACK FAILED.

export type Phase = "idle" | "preparing" | "transitioning" | "filling" | "awaiting_ack" | "ready" | "interrupted" | "failed" | "stale";
export type FieldUi = { state: "active" | "filling" | "selecting" | "filled" | "user"; preview?: string; highlight?: number };

/** Giao diện mà biểu mẫu đăng ký cho bộ điều phối (qua useAgentForm). */
export interface FormAdapter {
  screen: string;
  procedure: string;
  specs(values: Record<string, string>): FieldSpec[];
  getShown(): Record<string, string>;
  getDirty(): Set<string>;
  currentDraftId(): string | null;
  /** Nhận snapshot server khi bắt đầu lượt; với bản nháp mới, xóa giá trị hiển thị của các trường sẽ điền. */
  beginAgentFill(draft: Req, planFields: string[], sameDraft: boolean): void;
  present(field: string, value: string): void;
  setFieldUi(field: string, ui: FieldUi | null): void;
  setSuggestion(field: string, value: string): void;
  options(field: string): string[];
  el(field: string): HTMLElement | null;
  scrollBox(): HTMLElement | null;
  reload(): Promise<void>;
  stashDirty(): Record<string, string>;
}

type Mark = { name: string; t_ms: number; field?: string };
export type OpView = {
  opId: number;
  interactionId: string;
  screen: string;
  draftId: string;
  phase: Phase;
  paused: boolean;
  total: number;
  done: number;
  activeField: string | null;
  activeLabel: string | null;
  message: string;
  decision?: "dirty_other_draft";
};

type Ctx = {
  op: OpView | null;
  stageClass: string;
  motionEnabled: boolean;
  setMotionEnabled: (v: boolean) => void;
  handleChatResult: (r: { reply: string; ui_events: UiEvent[] }) => void;
  registerForm: (a: FormAdapter) => () => void;
  userTook: (screen: string, field: string) => void;
  pause: () => void;
  resume: () => void;
  finishNow: () => void;
  stop: () => void;
  resolveDecision: (keep: boolean) => void;
  cancelAll: (reason: string) => void;
  goTo: (path: string, opts?: { state?: unknown }) => Promise<void>;
  submitBlocked: (draftId: string | null | undefined) => boolean;
  announce: string;
  stash: (draftId: string) => Record<string, string> | undefined;
};

const C = createContext<Ctx>(null as unknown as Ctx);
export const useAgent = () => useContext(C);

type OpInternal = {
  view: OpView;
  ev: UiEvent;
  ctrl: AbortController;
  runner: MotionRunner;
  fieldCtrl: AbortController | null;
  activeFrom: string;
  userOwned: Set<string>;
  filled: string[];
  marks: Mark[];
  t0: number;
  deferredReply: string | null;
  draft: Req | null;
  decisionResolve?: (keep: boolean) => void;
};

export function AgentDirectorProvider({ children }: { children: ReactNode }) {
  const nav = useNavigate();
  const loc = useLocation();
  const { addMessage, conversationId, caps, currentScreen } = useApp();
  const capsRef = useRef(caps);
  capsRef.current = caps;
  const screenRef = useRef(currentScreen);
  screenRef.current = currentScreen;
  /** Màn hình đã đăng ký trong catalog, người dùng còn quyền, và bản frontend này có component cho nó. */
  const screenOf = (uiKey: string): CapScreen | null => {
    const sc = (getLatestCaps() ?? capsRef.current)?.screens.find((x) => x.ui_key === uiKey && x.available);
    return sc && UI_MODULES[sc.component_id] ? sc : null;
  };
  const forms = useRef(new Map<string, FormAdapter>());
  const seen = useRef(new Map<string, string>()); // interaction_id → trạng thái xử lý (chống trùng)
  const lastSeq = useRef(new Map<string, number>()); // conversation → seq lớn nhất đã nhận
  const cur = useRef<OpInternal | null>(null);
  const stashes = useRef(new Map<string, Record<string, string>>());
  const navigatingTo = useRef<string | null>(null);
  const [op, setOp] = useState<OpView | null>(null);
  const [stageClass, setStage] = useState("stage-idle");
  const [announce, setAnnounce] = useState("");
  const [motionEnabled, setMotionState] = useState(() => readMotionPrefs().enabled);
  const opSeq = useRef(0);
  const locRef = useRef(loc.pathname);
  locRef.current = loc.pathname;
  const userScrollAt = useRef(0);
  const programmaticScroll = useRef(0);

  const setMotionEnabled = useCallback((v: boolean) => {
    setMotionState(v);
    try {
      localStorage.setItem("tthc.motion", JSON.stringify({ ...JSON.parse(localStorage.getItem("tthc.motion") || "{}"), enabled: v }));
    } catch { /* bỏ qua */ }
  }, []);

  const update = useCallback((o: OpInternal, patch: Partial<OpView>) => {
    if (cur.current !== o) return; // lượt đã mất hiệu lực: không cập nhật giao diện
    o.view = { ...o.view, ...patch };
    setOp(o.view);
  }, []);
  const mark = (o: OpInternal, name: string, field?: string) => o.marks.push({ name, t_ms: Math.round(performance.now() - o.t0), field });

  // ---------- chuyển cảnh trang (giữ shell + chat; chỉ vùng nội dung exit → mount → enter) ----------
  const goTo = useCallback(async (path: string, opts?: { state?: unknown }, runner?: MotionRunner) => {
    const enabled = runner ? runner.enabled && !runner.instant : readMotionPrefs().enabled;
    if (locRef.current === path && !opts?.state) return;
    if (runner) navigatingTo.current = path; // chỉ điều hướng do trợ lý mới được miễn kiểm tra "người dùng rời trang"
    if (enabled) {
      setStage("stage-exit");
      await (runner ? runner.wait(T.pageExit) : new Promise((r) => setTimeout(r, T.pageExit)));
    }
    nav(path, { state: opts?.state });
    if (enabled) {
      setStage("stage-enter-from");
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      setStage("stage-enter");
      await (runner ? runner.wait(T.pageEnter) : new Promise((r) => setTimeout(r, T.pageEnter)));
    }
    setStage("stage-idle");
    if (runner) navigatingTo.current = null;
  }, [nav]);

  // ---------- ACK + telemetry ----------
  const sendTelemetry = (o: OpInternal) => {
    post("/api/ui/telemetry", { interaction_id: o.ev.interaction_id, marks: o.marks }).catch(() => { /* không chặn luồng */ });
  };

  const ackWithRetry = async (iid: string, body: Record<string, unknown>) => {
    let last: unknown;
    for (let i = 0; i < 3; i++) {
      try {
        return await post<{ accepted: boolean; status: string; message: string | null; reason?: string }>("/api/ui/ack", { interaction_id: iid, ...body });
      } catch (e) {
        last = e;
        if (e instanceof ApiError && e.status < 500) throw e; // lỗi nghiệp vụ: không thử lại
        await new Promise((r) => setTimeout(r, 400 * (i + 1)));
      }
    }
    throw last;
  };

  const finishFailed = async (o: OpInternal, reason: string, msgFallback: string) => {
    o.fieldCtrl?.abort("op_end");
    mark(o, reason === "user_stopped" ? "stopped" : "cancelled");
    try {
      const a = await ackWithRetry(o.ev.interaction_id, { status: "FAILED", error: reason, filled_fields: o.filled, kept_user_fields: [...o.userOwned] });
      if (a.message) addMessage({ role: "assistant", content: a.message });
    } catch {
      addMessage({ role: "system_event", content: msgFallback });
    }
    sendTelemetry(o);
  };

  // ---------- thực thi từng trường theo loại ----------
  const runField = async (o: OpInternal, f: FormAdapter, it: PlanItem) => {
    const r = o.runner;
    const fc = new AbortController();
    o.fieldCtrl = fc;
    o.activeFrom = f.getShown()[it.name] ?? "";
    const local = fc.signal;
    // Trường có điều kiện hiển thị (ví dụ "Trường hợp" sau khi chọn nghỉ việc riêng): chờ DOM thật xuất hiện.
    const mounted = await r.waitFor(() => !!f.el(it.name), T.waitMountMax, local);
    if (!mounted) return "skipped";
    if (it.kind === "select" || it.kind === "segmented") {
      // Danh mục phụ thuộc (nhóm quyền theo hệ thống): chờ option đúng sẵn sàng, không dùng delay đoán.
      const ok = await r.waitFor(() => f.options(it.name).includes(it.to), T.waitMountMax, local);
      if (!ok) return "skipped";
    }
    mark(o, "field_started", it.name);
    update(o, { activeField: it.name, activeLabel: it.label });
    setAnnounce(`Trợ lý đang điền ${it.label}`);
    f.setFieldUi(it.name, { state: "active" });
    const box = f.scrollBox();
    const el = f.el(it.name);
    if (box && el && Date.now() - (userScrollAt.current || 0) > 1500) {
      const b = box.getBoundingClientRect(), e = el.getBoundingClientRect();
      if (e.top < b.top + 8 || e.bottom > b.bottom - 8) {
        programmaticScroll.current = Date.now();
        el.scrollIntoView({ block: "center", behavior: r.instant ? "auto" : "smooth" });
      }
    }
    await r.wait(T.indicatorMove, local);
    await r.wait(T.highlight, local);
    if (it.kind === "text" || it.kind === "textarea") {
      f.setFieldUi(it.name, { state: "filling" });
      if (it.mode === "replace" && it.from && !r.instant) {
        const old = graphemes(it.from);
        for (const [n, d] of deleteSchedule(old.length, T.deleteMax)) {
          f.present(it.name, old.slice(0, n).join(""));
          await r.wait(d, local);
        }
      }
      const gs = graphemes(it.to);
      if (r.instant) f.present(it.name, it.to);
      else for (const [n, d] of typingSchedule(gs, T.charMs, T.punctuationPause, T.textFieldMax)) {
        r.check(local);
        f.present(it.name, gs.slice(0, n).join(""));
        await r.wait(d, local);
        if (r.instant) { f.present(it.name, it.to); break; }
      }
    } else if (it.kind === "select" || it.kind === "segmented") {
      const opts = f.options(it.name);
      const target = opts.indexOf(it.to);
      const startIdx = Math.max(0, opts.indexOf(f.getShown()[it.name] ?? ""));
      f.setFieldUi(it.name, { state: "selecting", highlight: startIdx });
      await r.wait(T.selectOpen, local);
      const stepsN = Math.abs(target - startIdx);
      const stepMs = stepsN ? Math.min(T.selectStep, (T.selectTotalMax - T.selectOpen - T.selectSettle) / stepsN) : 0;
      for (let i = 1; i <= stepsN && !r.instant; i++) {
        f.setFieldUi(it.name, { state: "selecting", highlight: startIdx + Math.sign(target - startIdx) * i });
        await r.wait(stepMs, local);
      }
      f.setFieldUi(it.name, { state: "selecting", highlight: target });
      await r.wait(T.selectSettle, local);
      f.present(it.name, it.to);
    } else if (it.kind === "date") {
      // input[type=date] không nhận chuỗi dở dang: trình bày ngày → tháng → năm ở lớp preview, commit ISO khi xong.
      for (const p of dateSteps(it.to)) {
        if (r.instant) break;
        f.setFieldUi(it.name, { state: "filling", preview: p });
        await r.wait(T.dateStep, local);
      }
      f.present(it.name, it.to);
    }
    f.setFieldUi(it.name, { state: "filled" });
    o.filled.push(it.name);
    mark(o, "field_completed", it.name);
    setAnnounce(`Đã điền ${it.label}`);
    update(o, { done: o.view.done + 1 });
    await r.wait(T.fieldDone);
    await r.wait(T.fieldGap);
    o.fieldCtrl = null;
    return "filled";
  };

  // ---------- một lượt thao tác ----------
  const runOp = async (o: OpInternal) => {
    const ev = o.ev;
    const sc = screenOf(ev.target_screen)!;
    const path = sc.route;
    const r = o.runner;
    try {
      // 1) Đọc bản nháp thật qua API (ACL ở server), kiểm tra thủ tục và phiên bản.
      let draft: Req;
      try {
        draft = await get<Req>(`/api/requests/${ev.draft_id}`);
      } catch {
        update(o, { phase: "failed", message: "Không tải được bản nháp" });
        await finishFailed(o, "draft_load_failed", "Không tải được bản nháp để điền.");
        return;
      }
      r.check();
      if (draft.procedure !== sc.procedure) {
        update(o, { phase: "failed", message: "Bản nháp không khớp biểu mẫu" });
        await finishFailed(o, "draft_load_failed", "Bản nháp không khớp biểu mẫu.");
        return;
      }
      if (draft.version !== ev.draft_version) {
        update(o, { phase: "stale", message: "Bản nháp đã có phiên bản mới hơn lệnh này" });
        const a = await ackWithRetry(ev.interaction_id, { status: "STALE" }).catch(() => null);
        if (a?.message) addMessage({ role: "assistant", content: a.message });
        sendTelemetry(o);
        return;
      }
      o.draft = draft;
      // 2) Cùng màn hình nhưng khác bản nháp và có sửa chưa lưu → hỏi người dùng, không vứt bỏ âm thầm.
      const existing = forms.current.get(ev.target_screen);
      const onTarget = locRef.current === path;
      if (onTarget && existing && existing.currentDraftId() && existing.currentDraftId() !== draft.id && existing.getDirty().size > 0) {
        update(o, { phase: "interrupted", decision: "dirty_other_draft", message: "Bạn có thay đổi chưa lưu ở bản nháp đang mở" });
        const keep = await new Promise<boolean>((res) => (o.decisionResolve = res));
        r.check();
        if (!keep) {
          await finishFailed(o, "user_stopped", "Đã hủy lệnh mở bản nháp mới.");
          update(o, { phase: "idle" });
          return;
        }
        const oldId = existing.currentDraftId()!;
        stashes.current.set(oldId, existing.stashDirty());
        addMessage({ role: "system_event", content: `Đã giữ tạm thay đổi chưa lưu của bản nháp ${oldId}; mở lại từ Hồ sơ của tôi để tiếp tục.` });
      }
      // 3) Chuyển cảnh (nếu chưa ở đúng trang).
      update(o, { phase: "transitioning", decision: undefined, message: `Đang mở ${sc.label}` });
      mark(o, "navigation_started");
      if (!onTarget) await goTo(path, { state: { agentDraft: draft.id } }, r);
      const ready = await r.waitFor(() => !!forms.current.get(ev.target_screen), T.waitMountMax);
      if (!ready) throw new Cancelled("form_not_mounted");
      mark(o, "navigation_completed");
      r.check();
      // 4) Chuẩn bị: lập kế hoạch từ snapshot server; đếm đúng số trường sẽ thao tác.
      const f = () => forms.current.get(ev.target_screen)!;
      const sameDraft = f().currentDraftId() === draft.id;
      const shown = f().getShown();
      const dirty = f().getDirty();
      const allSpecs = f().specs({ ...Object.fromEntries(Object.entries(draft.data).map(([k, v]) => [k, v == null ? "" : String(v)])) });
      const plan = buildPlan(allSpecs, shown, dirty, draft.data, sameDraft);
      plan.kept.forEach((k) => o.userOwned.add(k));
      f().beginAgentFill(draft, plan.items.map((x) => x.name), sameDraft);
      Object.entries(plan.suggestions).forEach(([k, v]) => f().setSuggestion(k, v));
      update(o, { phase: "filling", total: plan.items.length, done: 0, message: "Trợ lý đang điền bản nháp" });
      await r.wait(T.highlight);
      // 5) Điền tuần tự.
      for (const it of plan.items) {
        if (o.userOwned.has(it.name)) {
          const shownNow = f().getShown()[it.name] ?? "";
          if (shownNow !== it.to) f().setSuggestion(it.name, it.to);
          update(o, { total: Math.max(0, o.view.total - 1) });
          continue;
        }
        try {
          await runField(o, f(), it);
        } catch (e) {
          if (e instanceof Cancelled && o.fieldCtrl?.signal.aborted && !o.ctrl.signal.aborted) {
            // Người dùng giành trường này: giữ nguyên nội dung của họ, phần còn lại của trợ lý thành đề xuất.
            o.userOwned.add(it.name);
            f().setFieldUi(it.name, { state: "user" });
            if ((f().getShown()[it.name] ?? "") !== it.to) f().setSuggestion(it.name, it.to);
            mark(o, "user_took_field", it.name);
            update(o, { total: Math.max(0, o.view.total - 1) });
            o.fieldCtrl = null;
            continue;
          }
          throw e;
        }
      }
      update(o, { activeField: null, activeLabel: null });
      mark(o, "presentation_completed");
      await r.wait(T.turnDone);
      // 6) ACK chỉ sau khi trang đã mount, kế hoạch xong, giá trị cuối khớp snapshot.
      update(o, { phase: "awaiting_ack", message: "Đang xác nhận với máy chủ" });
      const finalShown = f().getShown();
      const filled = o.filled.filter((k) => (finalShown[k] ?? "") === String(draft.data[k] ?? ""));
      const kept = [...o.userOwned].filter((k) => !filled.includes(k));
      mark(o, "ack_sent");
      let a;
      try {
        a = await ackWithRetry(ev.interaction_id, { status: "FILLED", filled_fields: filled, kept_user_fields: kept });
      } catch {
        update(o, { phase: "failed", message: "Chưa xác nhận được với máy chủ — bản nháp chưa được coi là đã điền" });
        addMessage({ role: "system_event", content: "Chưa xác nhận được việc điền biểu mẫu với máy chủ. Bạn có thể tải lại bản nháp." });
        sendTelemetry(o);
        return;
      }
      if (a.accepted) {
        mark(o, "ack_confirmed");
        update(o, { phase: "ready", message: "Bản nháp đã sẵn sàng để bạn xem lại" });
        if (a.message) addMessage({ role: "assistant", content: a.message });
        if (o.deferredReply) addMessage({ role: "assistant", content: o.deferredReply, meta: { source: "model_reply" } });
      } else {
        update(o, { phase: "stale", message: "Máy chủ báo lệnh này đã cũ — đã khóa gửi và tải lại bản nháp" });
        if (a.message) addMessage({ role: "assistant", content: a.message });
        await f().reload();
      }
      sendTelemetry(o);
      setTimeout(() => { if (cur.current === o && o.view.phase === "ready") { cur.current = null; setOp(null); } }, 2500);
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
      const reason = String(o.ctrl.signal.reason ?? e.reason);
      // Trả trường đang dở về giá trị trước animation (không để prefix thành dữ liệu).
      const f = forms.current.get(ev.target_screen);
      const active = o.view.activeField;
      if (f && active && !o.userOwned.has(active)) {
        f.present(active, o.activeFrom);
        f.setFieldUi(active, null);
      }
      if (reason === "replaced" || reason === "session_ended") { sendTelemetry(o); return; }
      update(o, { phase: "interrupted", activeField: null, message: reason === "user_stopped" ? "Đã dừng thao tác"
        : reason === "permission_revoked" ? "Đã dừng vì quyền thay đổi" : "Đã hủy thao tác" });
      await finishFailed(o, reason === "user_stopped" ? "user_stopped" : reason === "permission_revoked" ? "permission_revoked" : "user_left",
        "Thao tác đã dừng.");
      if (cur.current === o) { cur.current = null; setOp(null); }
    }
  };

  // ---------- lệnh chuyển màn hình (không điền): chuẩn bị → chuyển cảnh → chờ màn hình sẵn sàng → ACK OPENED ----------
  const runNavigate = async (o: OpInternal) => {
    const sc = screenOf(o.ev.target_screen)!;
    const r = o.runner;
    try {
      await r.wait(T.highlight);
      update(o, { phase: "transitioning", message: `Đang mở ${sc.label}` });
      mark(o, "navigation_started");
      // Đường dẫn con (vd mã plugin vừa lưu nháp) do máy chủ dựng; chỉ nhận dạng an toàn. Có đường dẫn con thì luôn điều hướng
      // kèm agentRefresh để trang đang mở tải lại bản đã lưu.
      const sub = o.ev.subpath && /^[a-z0-9_-]+(\/[a-z0-9_-]+)?$/.test(o.ev.subpath) ? o.ev.subpath : "";
      const path = sub ? `${sc.route}/${sub}` : sc.route;
      if (sub) await goTo(path, { state: { agentRefresh: o.ev.interaction_id } }, r);
      else if (locRef.current !== sc.route) await goTo(sc.route, undefined, r);
      const ok = await r.waitFor(() => screenRef.current === o.ev.target_screen, T.waitMountMax);
      if (!ok) throw new Cancelled("screen_not_ready");
      mark(o, "navigation_completed");
      update(o, { phase: "awaiting_ack", message: "Đang xác nhận với máy chủ" });
      mark(o, "ack_sent");
      const a = await ackWithRetry(o.ev.interaction_id, { status: "OPENED" });
      if (a.accepted) {
        mark(o, "ack_confirmed");
        update(o, { phase: "ready", message: `Đã mở ${sc.label}` });
      } else {
        update(o, { phase: "stale", message: "Máy chủ báo lệnh này đã cũ" });
      }
      if (a.message) addMessage({ role: "assistant", content: a.message });
      sendTelemetry(o);
      setTimeout(() => { if (cur.current === o && ["ready", "stale"].includes(o.view.phase)) { cur.current = null; setOp(null); } }, 2500);
    } catch (e) {
      if (!(e instanceof Cancelled)) throw e;
      const reason = String(o.ctrl.signal.reason ?? e.reason);
      if (reason === "replaced" || reason === "session_ended") { sendTelemetry(o); return; }
      update(o, { phase: "interrupted", message: "Chưa mở được màn hình" });
      await finishFailed(o, reason === "permission_revoked" ? "permission_revoked" : reason === "user_stopped" ? "user_stopped" : "screen_not_ready",
        "Chưa mở được màn hình này.");
      if (cur.current === o) { cur.current = null; setOp(null); }
    }
  };

  const cancelAll = useCallback((reason: string) => {
    const o = cur.current;
    if (!o) return;
    o.ctrl.abort(reason);
    o.decisionResolve?.(false);
    if (reason === "session_ended") { cur.current = null; setOp(null); }
  }, []);

  // ---------- nhận kết quả chat ----------
  const handleChatResult = useCallback((res: { reply: string; ui_events: UiEvent[] }) => {
    const events = res.ui_events || [];
    if (events.length === 0) {
      addMessage({ role: "assistant", content: res.reply });
      return;
    }
    addMessage({ role: "assistant", content: res.reply, meta: { source: "model_reply" } });
    for (const ev of events) {
      if (seen.current.has(ev.interaction_id)) continue; // trùng: hoàn toàn không điều hướng/điền
      const conv = conversationId ?? "_";
      const last = lastSeq.current.get(conv) ?? 0;
      if (ev.seq <= last) {
        seen.current.set(ev.interaction_id, "stale");
        post("/api/ui/ack", { interaction_id: ev.interaction_id, status: "STALE" }).catch(() => {});
        continue;
      }
      const sc = screenOf(ev.target_screen);
      if (!sc) {  // DYN-19: màn hình chưa có component/adapter tương thích trong bản frontend này → không giả mở
        seen.current.set(ev.interaction_id, "rejected");
        post("/api/ui/ack", { interaction_id: ev.interaction_id, status: "FAILED", error: "ui_not_available" })
          .then((a: any) => a?.message && addMessage({ role: "assistant", content: a.message })).catch(() => {});
        continue;
      }
      lastSeq.current.set(conv, ev.seq);
      seen.current.set(ev.interaction_id, "accepted");
      const prev = cur.current;
      if (prev) {
        prev.ctrl.abort("replaced");
        post("/api/ui/ack", { interaction_id: prev.ev.interaction_id, status: "STALE" }).catch(() => {});
      }
      const prefs = readMotionPrefs();
      const ctrl = new AbortController();
      const o: OpInternal = {
        view: { opId: ++opSeq.current, interactionId: ev.interaction_id, screen: ev.target_screen, draftId: ev.draft_id ?? "",
                phase: "preparing", paused: false, total: 0, done: 0, activeField: null, activeLabel: null,
                message: `Đang mở ${sc.label}` },
        ev, ctrl, runner: new MotionRunner(ctrl.signal, prefs.scale, prefs.enabled && motionEnabled), fieldCtrl: null,
        activeFrom: "", userOwned: new Set(), filled: [], marks: [], t0: performance.now(), deferredReply: null, draft: null,
      };
      mark(o, "command_received");
      cur.current = o;
      setOp(o.view);
      (ev.type === "NAVIGATE" ? runNavigate(o) : runOp(o)).catch((e) => console.error("agent op", e));
    }
  }, [addMessage, conversationId, motionEnabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- người dùng rời trang trong lúc thao tác ----------
  useEffect(() => {
    const o = cur.current;
    if (!o) return;
    const target = screenOf(o.ev.target_screen)?.route;
    const active = ["filling", "awaiting_ack", "interrupted"].includes(o.view.phase);
    if (active && navigatingTo.current === null && loc.pathname !== target) o.ctrl.abort("user_left");
  }, [loc.pathname]);

  // ---------- người dùng tự cuộn: ngừng tự kéo viewport ----------
  useEffect(() => {
    const onUser = () => { if (Date.now() - programmaticScroll.current > 600) userScrollAt.current = Date.now(); };
    const onKey = (e: KeyboardEvent) => { if (["PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) onUser(); };
    window.addEventListener("wheel", onUser, { passive: true });
    window.addEventListener("touchmove", onUser, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onUser);
      window.removeEventListener("touchmove", onUser);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const registerForm = useCallback((a: FormAdapter) => {
    forms.current.set(a.screen, a);
    return () => { if (forms.current.get(a.screen) === a) forms.current.delete(a.screen); };
  }, []);

  const userTook = useCallback((screen: string, field: string) => {
    const o = cur.current;
    if (!o || o.ev.target_screen !== screen) return;
    o.userOwned.add(field);
    if (o.view.activeField === field) o.fieldCtrl?.abort("user_took_field");
  }, []);

  const ctl = useMemo(() => ({
    pause: () => { const o = cur.current; if (o && o.view.phase === "filling") { o.runner.pause(); mark(o, "paused"); update(o, { paused: true }); } },
    resume: () => { const o = cur.current; if (o) { o.runner.resume(); mark(o, "resumed"); update(o, { paused: false }); } },
    finishNow: () => { const o = cur.current; if (o) { mark(o, "finished_now"); o.runner.finishNow(); update(o, { paused: false }); } },
    stop: () => { const o = cur.current; if (o && ["preparing", "transitioning", "filling", "interrupted"].includes(o.view.phase)) { o.runner.resume(); o.ctrl.abort("user_stopped"); o.decisionResolve?.(false); } },
    resolveDecision: (keep: boolean) => cur.current?.decisionResolve?.(keep),
  }), [update]);

  const submitBlocked = useCallback((draftId: string | null | undefined) => {
    const o = op;
    if (!o || !draftId) return !!o && ["preparing", "transitioning", "filling", "awaiting_ack"].includes(o.phase);
    if (o.draftId !== draftId) return false;
    return ["preparing", "transitioning", "filling", "awaiting_ack", "stale", "interrupted"].includes(o.phase) || o.paused;
  }, [op]);

  const value: Ctx = {
    op, stageClass, motionEnabled, setMotionEnabled, handleChatResult, registerForm, userTook, ...ctl, cancelAll,
    goTo: (p, opts) => goTo(p, opts), submitBlocked, announce,
    stash: (id) => { const s = stashes.current.get(id); stashes.current.delete(id); return s; },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
