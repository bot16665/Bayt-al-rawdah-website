"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Cart } from "@/types";
import { useAuth } from "./AuthContext";

type Ctx = { cart: Cart | null; loading: boolean; refresh: () => Promise<void>; add: (productId: string, quantity?: number) => Promise<void>; update: (itemId: string, quantity: number) => Promise<void>; remove: (itemId: string) => Promise<void>; };
const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    if (!user) { setCart(null); return; }
    setLoading(true);
    try { const res = await api<{ cart: Cart }>("/cart"); setCart(res.cart); }
    finally { setLoading(false); }
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { refresh(); }, [user?.id]);

  const add = async (productId: string, quantity = 1) => { const res = await api<{ cart: Cart }>("/cart/items", { method: "POST", body: JSON.stringify({ productId, quantity }) }); setCart(res.cart); };
  const update = async (itemId: string, quantity: number) => { const res = await api<{ cart: Cart }>(`/cart/items/${itemId}`, { method: "PATCH", body: JSON.stringify({ quantity }) }); setCart(res.cart); };
  const remove = async (itemId: string) => { const res = await api<{ cart: Cart }>(`/cart/items/${itemId}`, { method: "DELETE" }); setCart(res.cart); };

  return <CartCtx.Provider value={{ cart, loading, refresh, add, update, remove }}>{children}</CartCtx.Provider>;
}
export const useCart = () => { const v = useContext(CartCtx); if (!v) throw new Error("useCart"); return v; };
