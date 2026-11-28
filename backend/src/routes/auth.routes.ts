import { Router } from 'express';
import { google, login, logout, me, register } from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { googleAuthSchema, loginSchema, registerSchema } from '../validators/auth.validator';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/google', validate(googleAuthSchema), google);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, me);

export default router;
