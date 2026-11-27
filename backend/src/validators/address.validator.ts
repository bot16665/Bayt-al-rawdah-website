import { z } from 'zod';

const addressBody = z.object({
  label: z.string().min(1),
  fullName: z.string().min(1),
  phone: z.string().min(1),
  house: z.string().min(1),
  street: z.string().min(1),
  landmark: z.string().optional().nullable(),
  city: z.string().min(1),
  state: z.string().min(1),
  pincode: z.string().min(1),
  isDefault: z.boolean().optional(),
});

export const createAddressSchema = z.object({ body: addressBody });
export const updateAddressSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: addressBody.partial(),
});
export const addressIdSchema = z.object({ params: z.object({ id: z.string().min(1) }) });
