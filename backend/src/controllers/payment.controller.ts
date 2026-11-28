import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { paymentService } from '../services/payment.service';

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const result = await paymentService.createOrder(req.user!.id, req.body);
  res.status(201).json(result);
});

export const verify = asyncHandler(async (req: Request, res: Response) => {
  const result = await paymentService.verify(req.user!.id, req.body);
  res.json(result);
});

export const webhook = asyncHandler(async (req: Request, res: Response) => {
  const header = req.headers['x-razorpay-signature'];
  const signature = Array.isArray(header) ? header[0] : header;
  const result = await paymentService.handleWebhook(req.body as Buffer, signature);
  res.json(result);
});
