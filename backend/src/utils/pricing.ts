import { Concentration } from '@prisma/client';

export const PRIVILEGE_CODE = 'RAWDAH10';
export const PRIVILEGE_RATE = 0.1;
export const FREE_SHIPPING_MIN = 999;
export const SHIPPING_FEE = 99;

export type OrderTotals = {
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
};

export type CartSnapshotItem = {
  productId: string;
  productName: string;
  productImage: string;
  concentration: Concentration;
  volume: number;
  price: number;
  quantity: number;
};

/** Single source of truth for COD orders and Razorpay amounts. Never trust client totals. */
export function computeOrderTotals(items: Array<{ price: number; quantity: number }>, couponCode?: string): OrderTotals {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = subtotal >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
  const discount = couponCode?.trim().toUpperCase() === PRIVILEGE_CODE ? Math.round(subtotal * PRIVILEGE_RATE) : 0;
  const total = subtotal - discount + shippingCost;
  return { subtotal, discount, shippingCost, total };
}

/** Razorpay amounts are integer paise. */
export function toPaise(amount: number) {
  return Math.round(amount * 100);
}
