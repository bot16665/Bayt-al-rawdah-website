import { Router } from 'express';
import { createOrder, verify, webhook } from '../controllers/payment.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createPaymentOrderSchema, verifyPaymentSchema } from '../validators/payment.validator';

const router = Router();

// No auth: Razorpay authenticates this route with X-Razorpay-Signature over the raw body.
router.post('/webhook', webhook);

router.use(requireAuth);
router.post('/create-order', validate(createPaymentOrderSchema), createOrder);
router.post('/verify', validate(verifyPaymentSchema), verify);

export default router;
