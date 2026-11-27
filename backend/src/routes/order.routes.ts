import { Router } from 'express';
import { createOrder, getOrder, listOrders } from '../controllers/order.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createOrderSchema, orderIdSchema } from '../validators/order.validator';

const router = Router();
router.use(requireAuth);
router.get('/', listOrders);
router.post('/', validate(createOrderSchema), createOrder);
router.get('/:id', getOrder);
router.get('/:id/tracking', validate(orderIdSchema), getOrder);

export default router;
