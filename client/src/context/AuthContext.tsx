"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { User } from "@/types";

type AuthCtx = {
  user: User | null; token: string | null; loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) => Promise<void>;
  /** Exchange a verified Supabase access token for the same app JWT used by OTP/password. */
  googleSignIn: (accessToken: string) => Promise<void>;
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
  const googleSignIn = async (accessToken: string) => {
    try {
      const res = await api<{ user: User; token: string }>("/auth/google", {
        method: "POST",
        body: JSON.stringify({ accessToken }),
        auth: false,
      });
      localStorage.setItem("token", res.token); setToken(res.token); setUser(res.user);
    } catch (error) {
      // Never leave a Supabase session signed in when the app login failed.
      try { await getSupabaseBrowserClient().auth.signOut(); } catch {}
      throw error;
    }
  };
  const logout = async () => {
    try { await api("/auth/logout", { method: "POST" }); } catch {}
    try { await getSupabaseBrowserClient().auth.signOut(); } catch {}
    localStorage.removeItem("token"); setToken(null); setUser(null);
  };

  return <Ctx.Provider value={{ user, token, loading, login, register, googleSignIn, logout, refresh }}>{children}</Ctx.Provider>;
}
export const useAuth = () => { const v = useContext(Ctx); if (!v) throw new Error("useAuth"); return v; };
