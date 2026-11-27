import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { productService } from '../services/product.service';
import { param } from '../utils/params';

export const listProducts = asyncHandler(async (req: Request, res: Response) => {
  const products = await productService.list(req.query as any);
  res.json({ products });
});

export const getProductBySlug = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.getBySlug(param(req, 'slug'));
  res.json({ product });
});
