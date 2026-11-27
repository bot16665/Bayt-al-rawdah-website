import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { categoryService } from '../services/category.service';

export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await categoryService.list();
  res.json({ categories });
});
