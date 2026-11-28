import { z } from 'zod';

export const createPaymentOrderSchema = z.object({
  body: z.object({
    addressId: z.string().min(1),
    // Online methods only. COD keeps the existing deferred-payment order flow.
    paymentMethod: z.enum(['UPI', 'CARD', 'NETBANKING']),
    couponCode: z.string().trim().max(50).optional(),
  }),
});

export const verifyPaymentSchema = z.object({
  body: z.object({
    razorpayOrderId: z.string().min(1),
    razorpayPaymentId: z.string().min(1),
    razorpaySignature: z.string().min(1),
  }),
});
