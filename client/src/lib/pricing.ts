export const PRIVILEGE_CODE = "RAWDAH10";
export const PRIVILEGE_RATE = 0.1;
export const FREE_SHIPPING_MIN = 999;
export const SHIPPING_FEE = 99;

const STORAGE_KEY = "atelier_privilege";

export type Pricing = { subtotal: number; discount: number; shipping: number; total: number };

export function computePricing(subtotal: number, couponApplied: boolean): Pricing {
  const discount = couponApplied && subtotal > 0 ? Math.round(subtotal * PRIVILEGE_RATE) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  return { subtotal, discount, shipping, total: Math.max(0, subtotal - discount + shipping) };
}

export function readPrivilegeApplied(): boolean {
  if (typeof window === "undefined") return true;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === null ? true : stored === "1";
}

export function writePrivilegeApplied(applied: boolean) {
  if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, applied ? "1" : "0");
}
