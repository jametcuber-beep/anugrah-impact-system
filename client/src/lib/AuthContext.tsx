import { createContext, createElement, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, setStoredToken, type AuthUser, type Role } from "./api";

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  establish: (user: AuthUser, token: string) => void;
  logout: () => Promise<void>;
  can: (...roles: Role[]) => boolean;
  canWrite: boolean;
  canWritePrograms: boolean;
  canWriteFinance: boolean;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ user: AuthUser }>("/auth/me")
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      loading,
      async login(email: string, password: string) {
        const d = await api<{ user: AuthUser; token: string }>("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        setStoredToken(d.token);
        setUser(d.user);
      },
      establish(next: AuthUser, token: string) {
        setStoredToken(token);
        setUser(next);
      },
      async logout() {
        try {
          await api("/auth/logout", { method: "POST" });
        } finally {
          setStoredToken("");
          setUser(null);
        }
      },
      can(...roles) {
        if (!user) return false;
        return roles.includes(user.role);
      },
      canWritePrograms:
        user?.role === "Super Admin" || user?.role === "Admin Staff" || user?.role === "Programs Staff",
      canWriteFinance:
        user?.role === "Super Admin" || user?.role === "Admin Staff" || user?.role === "Finance Staff",
      canWrite:
        user?.role === "Super Admin" ||
        user?.role === "Admin Staff" ||
        user?.role === "Programs Staff" ||
        user?.role === "Finance Staff",
    }),
    [user, loading]
  );

  return createElement(AuthContext.Provider, { value }, children);
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
