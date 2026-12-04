// Biểu mẫu nháp + adapter cho bộ điều phối trợ lý.
// Ba lớp dữ liệu: (1) snapshot server `draft`; (2) giá trị đang trình bày `values` (có thể là prefix khi trợ lý gõ);
// (3) thay đổi của người dùng `dirty` + `suggest`. Không PATCH theo từng chữ; prefix không bao giờ được lưu/gửi.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, get, patch, post } from "../api";
import { useApp } from "../AppContext";
import { useAgent, type FieldUi, type FormAdapter } from "../agent/AgentDirector";
import type { FieldSpec } from "../agent/plan";
import type { Req } from "../types";

type Values = Record<string, string>;
const norm = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export function useDraftForm(opts: {
  procedure: string;
  screen: string;
  fields: string[];
  specs: (values: Values) => FieldSpec[];
  options: (field: string, values: Values) => string[];
}) {
  const { procedure, screen, fields } = opts;
  const { mode, setCurrentScreen, serverDate } = useApp();
  const agent = useAgent();
  const [draft, setDraft] = useState<Req | null>(null);
  const [values, setValues] = useState<Values>({});
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [fieldUi, setFieldUiState] = useState<Record<string, FieldUi | null>>({});
  const [suggest, setSuggest] = useState<Values>({});
  const [notice, setNotice] = useState<{ tone: "info" | "ok" | "warn" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // Lỗi theo trường: 422 từ API (schema) — lỗi nghiệp vụ lấy từ issues của lần kiểm tra server gần nhất.
  const [inputErr, setInputErr] = useState<Record<string, string>>({});

  const valuesRef = useRef(values);
  const dirtyRef = useRef(dirty);
  const draftRef = useRef(draft);
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const els = useRef(new Map<string, HTMLDivElement>());
  const refCbs = useRef(new Map<string, (el: HTMLDivElement | null) => void>());

  useEffect(() => { setCurrentScreen(screen); }, [screen, setCurrentScreen]);

  const setVals = (v: Values) => { valuesRef.current = v; setValues(v); };
  const setDirtySet = (d: Set<string>) => { dirtyRef.current = d; setDirty(d); };
  const setDraftSnap = (d: Req | null) => { draftRef.current = d; setDraft(d); };
  const fromDraft = (d: Req): Values => Object.fromEntries(fields.map((f) => [f, norm(d.data[f])]));

  /** Áp snapshot server lên form; giữ trường người dùng đang sửa (đề xuất nếu khác). Không có animation. */
  const apply = useCallback((d: Req, keepDirty: boolean) => {
    const server = fromDraft(d);
    const merged: Values = { ...server };
    const keep = new Set<string>();
    const sug: Values = {};
    if (keepDirty && draftRef.current?.id === d.id) {
      for (const f of dirtyRef.current) {
        merged[f] = valuesRef.current[f] ?? "";
        keep.add(f);
        if (server[f] !== merged[f]) sug[f] = server[f];
      }
    }
    setDraftSnap(d);
    setVals(merged);
    setDirtySet(keep);
    setSuggest(sug);
    setFieldUiState({});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const bindField = useCallback((name: string) => {
    let cb = refCbs.current.get(name);
    if (!cb) {
      cb = (el) => { if (el) els.current.set(name, el); else els.current.delete(name); };
      refCbs.current.set(name, cb);
    }
    return cb;
  }, []);
  const elOf = useCallback((f: string) => els.current.get(f) ?? null, []);

  // ---------- adapter cho bộ điều phối ----------
  const { registerForm, userTook } = agent;
  useEffect(() => {
    const a: FormAdapter = {
      screen, procedure,
      specs: (v) => optsRef.current.specs(v),
      getShown: () => valuesRef.current,
      getDirty: () => dirtyRef.current,
      currentDraftId: () => draftRef.current?.id ?? null,
      beginAgentFill: (d, planFields, sameDraft) => {
        setDraftSnap(d);
        if (!sameDraft) {
          const v: Values = {};
          for (const f of fields) v[f] = dirtyRef.current.has(f) ? valuesRef.current[f] ?? "" : planFields.includes(f) ? "" : norm(d.data[f]);
          setVals(v);
          setSuggest({});
        }
        setFieldUiState({});
        setNotice(null);
      },
      present: (f, v) => setVals({ ...valuesRef.current, [f]: v }),
      setFieldUi: (f, ui) => setFieldUiState((s) => ({ ...s, [f]: ui })),
      setSuggestion: (f, v) => setSuggest((s) => ({ ...s, [f]: v })),
      options: (f) => optsRef.current.options(f, valuesRef.current),
      el: elOf,
      scrollBox: () => document.querySelector<HTMLElement>(".content"),
      reload: async () => { if (draftRef.current) apply(await get<Req>(`/api/requests/${draftRef.current.id}`), true); },
      stashDirty: () => Object.fromEntries([...dirtyRef.current].map((f) => [f, valuesRef.current[f] ?? ""])),
    };
    return registerForm(a);
  }, [registerForm, screen, procedure]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- thao tác của người dùng ----------
  const userChange = (f: string, v: string) => {
    userTook(screen, f); // nếu trợ lý đang điền trường này: hủy animation ngay, giữ nội dung người dùng
    setVals({ ...valuesRef.current, [f]: v });
    setDirtySet(new Set(dirtyRef.current).add(f));
    setFieldUiState((s) => ({ ...s, [f]: s[f] ? { state: "user" } : null }));
  };
  const handlers = (f: string) => ({
    id: `f-${f}`,
    name: f,
    value: values[f] ?? "",
    onChange: (e: { target: { value: string } }) => {
      setInputErr((m) => { if (!(f in m)) return m; const n = { ...m }; delete n[f]; return n; });
      userChange(f, e.target.value);
    },
    onCompositionStart: () => userTook(screen, f), // IME: nhường quyền ngay, không ghi đè trong lúc soạn
  });

  const acceptSuggestion = (f: string) => {
    setVals({ ...valuesRef.current, [f]: suggest[f] ?? "" });
    const d = new Set(dirtyRef.current);
    d.delete(f);
    setDirtySet(d);
    setSuggest((s) => { const n = { ...s }; delete n[f]; return n; });
  };

  const agentActive = agent.submitBlocked(draft?.id);
  const presentationMismatch = useMemo(
    () => !!draft && fields.some((f) => !dirty.has(f) && norm(values[f]) !== norm(draft.data[f])),
    [draft, values, dirty, fields],
  );

  async function save() {
    if (agentActive) return;
    setBusy(true); setNotice(null);
    try {
      let d: Req;
      const payload = Object.fromEntries(Object.entries(valuesRef.current).filter(([, v]) => v !== ""));
      if (!draft) d = await post<Req>("/api/requests", { procedure, data: payload, mode });
      else {
        const changed = Object.fromEntries([...dirtyRef.current].map((f) => [f, valuesRef.current[f] === "" ? null : valuesRef.current[f]]));
        d = Object.keys(changed).length
          ? await patch<Req>(`/api/requests/${draft.id}`, { expected_version: draft.version, data: changed })
          : await post<Req>(`/api/requests/${draft.id}/validate`);
      }
      apply(d, false);
      setNotice({ tone: "ok", text: "Đã lưu bản nháp và kiểm tra lại với máy chủ." });
    } catch (e) {
      const err = e as ApiError;
      const fe = err.body?.error?.field;
      if (err.status === 422 && fe) setInputErr((m) => ({ ...m, [fe]: err.message }));
      setNotice({ tone: "err", text: err.code === "STALE_VERSION" ? "Bản nháp đã thay đổi ở nơi khác. Tải lại để xem; thay đổi của bạn vẫn còn trên màn hình." : `Lỗi: ${err.message}` });
    } finally { setBusy(false); }
  }

  async function reload() {
    if (!draftRef.current) return;
    apply(await get<Req>(`/api/requests/${draftRef.current.id}`), true);
  }

  const canSubmit = !!draft && draft.status === "VALIDATED" && draft.validated_version === draft.version &&
    dirty.size === 0 && !busy && !submitting && !agentActive && !presentationMismatch;

  async function submit() {
    const d = draftRef.current;
    if (!d || !canSubmit) return;
    setSubmitting(true); setNotice(null);
    const key = crypto.randomUUID(); // một lần bấm = một khóa; thử lại dùng lại khóa này
    const body = { expected_version: d.version };
    const attempt = () => post(`/api/requests/${d.id}/submit`, body, { "Idempotency-Key": key });
    try {
      let r;
      try { r = await attempt(); } catch (e) {
        if (e instanceof ApiError) throw e;
        const st = await get(`/api/requests/submission-status?key=${encodeURIComponent(key)}`); // timeout: tra theo khóa
        r = st.result ?? (await attempt());
      }
      apply(await get<Req>(`/api/requests/${d.id}`), false);
      setNotice({ tone: "ok", text: `Đã gửi hồ sơ ${r.code}. Trạng thái: chờ phê duyệt.` });
    } catch (e) {
      const err = e as ApiError;
      setNotice({ tone: "err", text: err.code === "STALE_VALIDATION" ? (err.body?.error?.message ?? "Dữ liệu đã thay đổi; hồ sơ được giữ ở bản nháp.") : `Chưa gửi được: ${err.message}` });
      try { apply(await get<Req>(`/api/requests/${d.id}`), true); } catch { /* giữ nguyên */ }
    } finally { setSubmitting(false); }
  }

  async function cancel() {
    if (!draft) return;
    apply(await post<Req>(`/api/requests/${draft.id}/cancel`, { expected_version: draft.version }), false);
  }

  /** Người dùng tự mở hồ sơ cũ: hiển thị bình thường, không diễn lại animation; khôi phục sửa tạm nếu có. */
  async function load(id: string) {
    const d = await get<Req>(`/api/requests/${id}`);
    apply(d, false);
    const st = agent.stash(id);
    if (st && Object.keys(st).length) {
      setVals({ ...valuesRef.current, ...st });
      setDirtySet(new Set(Object.keys(st)));
      setNotice({ tone: "info", text: "Đã khôi phục các thay đổi chưa lưu bạn đã giữ tạm." });
    }
  }
  function reset() { setDraftSnap(null); setVals({}); setDirtySet(new Set()); setSuggest({}); setFieldUiState({}); setNotice(null); }

  const editable = !draft || ["DRAFT", "VALIDATED", "RETURNED"].includes(draft.status);
  /** Lỗi hiển thị dưới trường: chỉ khi giá trị trên màn hình vẫn là giá trị server đã kiểm tra. */
  const fieldError = (f: string): string | undefined => {
    if (inputErr[f]) return inputErr[f];
    if (!draft || dirty.has(f)) return undefined;
    const i = (draft.last_validation?.issues ?? []).find((x: any) => x.field === f && x.level === "INVALID");
    return i?.message;
  };
  // min của ô ngày chỉ là gợi ý UX theo ngày server (Asia/Ho_Chi_Minh); backend vẫn là nơi chặn (TIME-12).
  const minDate = serverDate ? serverDate.slice(0, 10) : undefined;

  return { draft, values, dirty, fieldError, minDate, fieldUi, suggest, notice, busy, submitting, canSubmit, editable, agentActive, presentationMismatch,
           handlers, bindField, elOf, acceptSuggestion, save, submit, cancel, reload, load, reset, userChange };
}
