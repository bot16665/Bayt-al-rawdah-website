import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { cartService } from '../services/cart.service';
import { param } from '../utils/params';

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.get(req.user!.id);
  res.json({ cart });
});

export const addCartItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.addItem(req.user!.id, req.body.productId, req.body.quantity ?? 1);
  res.status(201).json({ cart });
});

export const updateCartItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.updateItem(req.user!.id, param(req, 'itemId'), req.body.quantity);
  res.json({ cart });
});

export const removeCartItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.removeItem(req.user!.id, param(req, 'itemId'));
  res.json({ cart });
});
