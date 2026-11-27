import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    addressId: z.string().min(1),
    // Payment deferred by user request; accept optional method but do not process externally.
    paymentMethod: z.enum(['UPI', 'CARD', 'NETBANKING', 'COD']).optional(),
    // Server-side privilege validation so recorded totals match the cart summary.
    couponCode: z.string().trim().max(50).optional(),
  }),
});

export const orderIdSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});
