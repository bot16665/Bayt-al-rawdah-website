import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/user.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateProfileSchema } from '../validators/user.validator';

const router = Router();

router.use(requireAuth);
router.get('/me', getProfile);
router.patch('/me', validate(updateProfileSchema), updateProfile);

export default router;
