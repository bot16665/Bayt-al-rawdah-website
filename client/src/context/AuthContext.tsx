"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { User } from "@/types";

type AuthCtx = {
  user: User | null; token: string | null; loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) => Promise<void>;
  logout: () => Promise<void>; refresh: () => Promise<void>;
};
const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    const t = localStorage.getItem("token");
    setToken(t);
    if (!t) { setUser(null); setLoading(false); return; }
    try {
      const res = await api<{ user: User }>("/auth/me");
      setUser(res.user);
    } catch {
      localStorage.removeItem("token"); setToken(null); setUser(null);
    } finally { setLoading(false); }
  };

  useEffect(() => { refresh(); }, []);

  const login = async (email: string, password: string) => {
    const res = await api<{ user: User; token: string }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }), auth: false });
    localStorage.setItem("token", res.token); setToken(res.token); setUser(res.user);
  };
  const register = async (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) => {
    const res = await api<{ user: User; token: string }>("/auth/register", { method: "POST", body: JSON.stringify(data), auth: false });
    localStorage.setItem("token", res.token); setToken(res.token); setUser(res.user);
  };
  const logout = async () => {
    try { await api("/auth/logout", { method: "POST" }); } catch {}
    localStorage.removeItem("token"); setToken(null); setUser(null);
  };

  return <Ctx.Provider value={{ user, token, loading, login, register, logout, refresh }}>{children}</Ctx.Provider>;
}
export const useAuth = () => { const v = useContext(Ctx); if (!v) throw new Error("useAuth"); return v; };
