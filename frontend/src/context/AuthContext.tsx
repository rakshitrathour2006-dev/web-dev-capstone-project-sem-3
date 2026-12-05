import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, clearAuthSession, getStoredUser, getToken, loginUser, registerUser, saveAuthSession } from "@/lib/api";
import type { Role, User } from "@/lib/types";

interface AuthValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: { name: string; email: string; password: string; role: Role }) => Promise<User>;
  logout: () => void;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(getStoredUser());
  const [loading, setLoading] = useState(Boolean(getToken()));

  // On first load, ask the server if the saved token is still valid
  useEffect(() => {
    if (!getToken()) return;
    api
      .get<{ user: User }>("/auth/me")
      .then((d) => {
        saveAuthSession({ user: d.user });
        setUserState(d.user);
      })
      .catch(() => {
        clearAuthSession();
        setUserState(null);
      })
      .finally(() => setLoading(false));
  }, []);

  // api.ts fires this when any request comes back 401 (expired token)
  useEffect(() => {
    const onExpired = () => setUserState(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const u = await loginUser({ email, password });
    setUserState(u);
    return u;
  }, []);

  const register = useCallback(async (input: { name: string; email: string; password: string; role: Role }) => {
    const u = await registerUser(input);
    setUserState(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setUserState(null);
  }, []);

  const setUser = useCallback((u: User) => {
    saveAuthSession({ user: u });
    setUserState(u);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading, login, register, logout, setUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
