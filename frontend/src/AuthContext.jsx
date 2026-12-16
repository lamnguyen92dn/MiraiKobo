import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setCsrfToken } from "./api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(null);
  const [packs, setPacks] = useState([]);
  const [langbotData, setLangbotData] = useState({ bots: [], bindings: [], effective_by_pack: {} });
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);

  const refreshNotifications = useCallback(async () => {
    const res = await api.get("/api/notifications").catch(() => null);
    if (res && typeof res.unread_count === "number") {
      setUnreadCount(res.unread_count);
    }
  }, []);

  const refreshLangbot = useCallback(async () => {
    const res = await api.get("/api/langbot/bindings").catch(() => null);
    if (res && Array.isArray(res.bots)) {
      setLangbotData({
        bots: res.bots,
        bindings: Array.isArray(res.bindings) ? res.bindings : [],
        effective_by_pack: res.effective_by_pack || {},
      });
    } else {
      setLangbotData({ bots: [], bindings: [], effective_by_pack: {} });
    }
  }, []);

  const loadBootstrap = useCallback(async () => {
    const [m, p, n] = await Promise.all([
      api.get("/api/menu").catch(() => null),
      api.get("/api/packs").catch(() => []),
      api.get("/api/notifications").catch(() => null),
    ]);
    if (m) setMenu(m);
    const packArr = Array.isArray(p) ? p : [];
    setPacks(packArr);
    if (n && typeof n.unread_count === "number") setUnreadCount(n.unread_count);
    const lb = packArr.find((x) => x.code === "langbot");
    if (lb && lb.company_policy !== "blocked" && (lb.effective_available || lb.installed)) {
      await refreshLangbot();
    } else {
      setLangbotData({ bots: [], bindings: [], effective_by_pack: {} });
    }
  }, [refreshLangbot]);

  useEffect(() => {
    api
      .get("/api/me")
      .then(async (res) => {
        setCsrfToken(res.csrf_token);
        setUser(res.user);
        await loadBootstrap();
      })
      .catch(() => {
        setCsrfToken("");
        setUser(null);
      })
      .finally(() => setReady(true));
  }, [loadBootstrap]);

  useEffect(() => {
    const onUnauthorized = () => {
      setCsrfToken("");
      setUser(null);
      setMenu(null);
      setPacks([]);
      setUnreadCount(0);
    };
    window.addEventListener("mk:unauthorized", onUnauthorized);
    return () => window.removeEventListener("mk:unauthorized", onUnauthorized);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const login = useCallback(
    async (username, password) => {
      const res = await api.post("/api/auth/login", { username, password });
      setCsrfToken(res.csrf_token);
      setUser(res.user);
      await loadBootstrap();
      return res.user;
    },
    [loadBootstrap],
  );

  const logout = useCallback(async () => {
    await api.post("/api/auth/logout").catch(() => {});
    setCsrfToken("");
    setUser(null);
    setMenu(null);
    setPacks([]);
    setUnreadCount(0);
  }, []);

  const refreshPacks = useCallback(async () => {
    const p = await api.get("/api/packs").catch(() => null);
    if (Array.isArray(p)) {
      setPacks(p);
      const lb = p.find((x) => x.code === "langbot");
      if (lb && lb.company_policy !== "blocked" && (lb.effective_available || lb.installed)) {
        await refreshLangbot();
      } else {
        setLangbotData({ bots: [], bindings: [], effective_by_pack: {} });
      }
    }
  }, [refreshLangbot]);

  const refreshMenu = useCallback(async () => {
    const m = await api.get("/api/menu").catch(() => null);
    if (m) setMenu(m);
  }, []);

  const langbotPack = packs.find((p) => p.code === "langbot");
  const isAdminUser = (user?.roles || []).includes("admin");
  const langbotAvailable = Boolean(
    langbotPack &&
      langbotPack.company_policy !== "blocked" &&
      (langbotPack.effective_available || (isAdminUser && langbotPack.installed)),
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        menu,
        packs,
        langbotData,
        langbotAvailable,
        unreadCount,
        refreshNotifications,
        refreshPacks,
        refreshLangbot,
        refreshMenu,
        login,
        logout,
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
