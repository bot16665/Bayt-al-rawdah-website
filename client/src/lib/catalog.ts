import { api } from "./api";
import { Category, Product } from "@/types";

export const catalogApi = {
  products: (params: Record<string, string | undefined> = {}) => {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v) q.set(k, v); });
    const qs = q.toString();
    return api<{ products: Product[] }>(`/products${qs ? `?${qs}` : ""}`, { auth: false });
  },
  product: (slug: string) => api<{ product: Product }>(`/products/${slug}`, { auth: false }),
  categories: () => api<{ categories: Category[] }>("/categories", { auth: false }),
};