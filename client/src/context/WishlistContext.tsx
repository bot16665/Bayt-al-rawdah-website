"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { WishlistItem } from "@/types";
import { useAuth } from "./AuthContext";

type Ctx = { items: WishlistItem[]; loading: boolean; refresh: () => Promise<void>; add: (productId: string) => Promise<void>; remove: (productId: string) => Promise<void>; has: (productId: string) => boolean; };
const WCtx = createContext<Ctx | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    if (!user) { setItems([]); return; }
    setLoading(true);
    try { const res = await api<{ wishlist: WishlistItem[] }>("/wishlist"); setItems(res.wishlist); }
    finally { setLoading(false); }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { refresh(); }, [user?.id]);

  const add = async (productId: string) => { const res = await api<{ wishlist: WishlistItem[] }>("/wishlist", { method: "POST", body: JSON.stringify({ productId }) }); setItems(res.wishlist); };
  const remove = async (productId: string) => { const res = await api<{ wishlist: WishlistItem[] }>(`/wishlist/${productId}`, { method: "DELETE" }); setItems(res.wishlist); };
  const has = (productId: string) => items.some((i) => i.productId === productId);

  return <WCtx.Provider value={{ items, loading, refresh, add, remove, has }}>{children}</WCtx.Provider>;
}
export const useWishlist = () => { const v = useContext(WCtx); if (!v) throw new Error("useWishlist"); return v; };
