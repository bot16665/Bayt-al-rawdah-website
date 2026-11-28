import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { authService } from '../services/auth.service';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  res.json(result);
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.me(req.user!.id);
  res.json({ user });
});

export const google = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.google(req.body);
  res.json(result);
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  // JWT is stateless; client clears token. Endpoint exists for explicit flow.
  res.json({ success: true });
});
