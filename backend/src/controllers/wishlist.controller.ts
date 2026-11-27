import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { wishlistService } from '../services/wishlist.service';
import { param } from '../utils/params';

export const getWishlist = asyncHandler(async (req: Request, res: Response) => {
  const wishlist = await wishlistService.list(req.user!.id);
  res.json({ wishlist });
});

export const addWishlist = asyncHandler(async (req: Request, res: Response) => {
  const wishlist = await wishlistService.add(req.user!.id, req.body.productId);
  res.status(201).json({ wishlist });
});

export const removeWishlist = asyncHandler(async (req: Request, res: Response) => {
  const wishlist = await wishlistService.remove(req.user!.id, param(req, 'productId'));
  res.json({ wishlist });
});
