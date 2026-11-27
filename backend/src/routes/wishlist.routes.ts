import { Router } from 'express';
import { addWishlist, getWishlist, removeWishlist } from '../controllers/wishlist.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { wishlistBodySchema, wishlistParamSchema } from '../validators/wishlist.validator';

const router = Router();
router.use(requireAuth);
router.get('/', getWishlist);
router.post('/', validate(wishlistBodySchema), addWishlist);
router.delete('/:productId', validate(wishlistParamSchema), removeWishlist);

export default router;
