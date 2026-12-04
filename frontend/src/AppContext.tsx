import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { get } from "./api";
import type { Caps, ChatMsg, ExperimentSession, User } from "./types";

interface Ctx {
  user: User | null; setUser: (u: User | null) => void;
  conversationId: string | null; setConversationId: (c: string | null) => void;
  messages: ChatMsg[]; addMessage: (m: ChatMsg) => void; resetChat: () => void;
  mode: string; setMode: (m: string) => void;
  currentScreen: string; setCurrentScreen: (s: string) => void;
  serverDate: string; setServerDate: (s: string) => void;
  /** Projection quyền + catalog HIỆN TẠI từ máy chủ (menu, màn hình, trợ lý). UI chỉ phản ánh; backend quyết định. */
  caps: Caps | null; refreshCaps: () => Promise<Caps | null>; clearCaps: () => void;
  /** Phiên thực nghiệm đang mở (nếu có). */
  experiment: ExperimentSession | null; setExperiment: (e: ExperimentSession | null) => void;
}
const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);

let msgSeq = 0;
// Bản projection mới nhất đã tải (đọc đồng bộ được từ bộ điều phối ngay sau khi tải, không chờ render lại).
let latestCaps: Caps | null = null;
export const getLatestCaps = () => latestCaps;

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [mode, setMode] = useState("C");
  const [currentScreen, setCurrentScreen] = useState("DASHBOARD");
  const [serverDate, setServerDate] = useState("");
  const addMessage = useCallback((m: ChatMsg) => setMessages((xs) => [...xs, { ...m, id: ++msgSeq, at: new Date() }]), []);
  const resetChat = useCallback(() => { setMessages([]); setConversationId(null); }, []);
  const [caps, setCaps] = useState<Caps | null>(null);
  const [experiment, setExperiment] = useState<ExperimentSession | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const refreshCaps = useCallback(async () => {
    try {
      const c = await get<Caps>(`/api/capabilities/effective?mode=${encodeURIComponent(modeRef.current === "C0" ? "C" : modeRef.current)}`);
      latestCaps = c;
      setCaps(c);
      return c;
    } catch { return null; }
  }, []);
  const clearCaps = useCallback(() => { latestCaps = null; setCaps(null); }, []);
  return (
    <C.Provider value={{ user, setUser, conversationId, setConversationId, messages, addMessage, resetChat, mode, setMode,
      currentScreen, setCurrentScreen, serverDate, setServerDate, caps, refreshCaps, clearCaps, experiment, setExperiment }}>
      {children}
    </C.Provider>
  );
}
