import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

const KEY = "species-explorer-user";

interface AuthValue { user: string | null; login: (username: string) => void; logout: () => void }
const AuthContext = createContext<AuthValue | null>(null);

function readStored(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(readStored);
  const login = useCallback((username: string) => {
    try { localStorage.setItem(KEY, username); } catch { /* storage unavailable: session lasts until reload */ }
    setUser(username);
  }, []);
  const logout = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    setUser(null);
  }, []);
  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
