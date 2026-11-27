import { Router } from 'express';
import { addCartItem, getCart, removeCartItem, updateCartItem } from '../controllers/cart.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { addCartItemSchema, cartItemIdSchema, updateCartItemSchema } from '../validators/cart.validator';

const router = Router();
router.use(requireAuth);
router.get('/', getCart);
router.post('/items', validate(addCartItemSchema), addCartItem);
router.patch('/items/:itemId', validate(updateCartItemSchema), updateCartItem);
router.delete('/items/:itemId', validate(cartItemIdSchema), removeCartItem);

export default router;
