import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { orderService } from '../services/order.service';
import { param } from '../utils/params';

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await orderService.create(req.user!.id, req.body);
  res.status(201).json({ order });
});

export const listOrders = asyncHandler(async (req: Request, res: Response) => {
  const orders = await orderService.list(req.user!.id);
  res.json({ orders });
});

export const getOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await orderService.getById(req.user!.id, param(req, 'id'));
  res.json({ order });
});
