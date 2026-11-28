"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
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

  const persistSession = (nextToken: string, nextUser: User) => {
    localStorage.setItem("token", nextToken);
    localStorage.setItem("user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const refresh = async () => {
    const t = localStorage.getItem("token");
    setToken(t);

    // Restore the cached user immediately so a reload or a short API outage
    // does not look like a sign-out to the customer.
    let restored = false;
    const cached = localStorage.getItem("user");
    if (cached) {
      try { setUser(JSON.parse(cached) as User); restored = true; } catch { localStorage.removeItem("user"); }
    }

    if (!t) { setUser(null); setLoading(false); return; }
    if (restored) setLoading(false);

    try {
      const res = await api<{ user: User }>("/auth/me");
      setUser(res.user);
      localStorage.setItem("user", JSON.stringify(res.user));
    } catch (error) {
      // Only a real 401 means the session ended. Network/5xx errors must keep
      // the cached session so "back to the website" does not force a re-sign.
      if (error instanceof ApiError && error.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setToken(null);
        setUser(null);
      }
    } finally {
      if (!restored) setLoading(false);
    }
  };

  useEffect(() => { refresh(); }, []);

  const login = async (email: string, password: string) => {
    const res = await api<{ user: User; token: string }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }), auth: false });
    persistSession(res.token, res.user);
  };
  const register = async (data: { email: string; password: string; firstName: string; lastName: string; phone?: string }) => {
    const res = await api<{ user: User; token: string }>("/auth/register", { method: "POST", body: JSON.stringify(data), auth: false });
    persistSession(res.token, res.user);
  };
  const googleSignIn = async (accessToken: string) => {
    try {
      const res = await api<{ user: User; token: string }>("/auth/google", {
        method: "POST",
        body: JSON.stringify({ accessToken }),
        auth: false,
      });
      persistSession(res.token, res.user);
    } catch (error) {
      // Never leave a Supabase session signed in when the app login failed.
      try { await getSupabaseBrowserClient().auth.signOut(); } catch {}
      throw error;
    }
  };
  const logout = async () => {
    try { await api("/auth/logout", { method: "POST" }); } catch {}
    try { await getSupabaseBrowserClient().auth.signOut(); } catch {}
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return <Ctx.Provider value={{ user, token, loading, login, register, googleSignIn, logout, refresh }}>{children}</Ctx.Provider>;
}
export const useAuth = () => { const v = useContext(Ctx); if (!v) throw new Error("useAuth"); return v; };
