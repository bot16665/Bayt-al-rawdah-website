import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { addressService } from '../services/address.service';
import { param } from '../utils/params';

export const listAddresses = asyncHandler(async (req: Request, res: Response) => {
  const addresses = await addressService.list(req.user!.id);
  res.json({ addresses });
});

export const createAddress = asyncHandler(async (req: Request, res: Response) => {
  const address = await addressService.create(req.user!.id, req.body);
  res.status(201).json({ address });
});

export const updateAddress = asyncHandler(async (req: Request, res: Response) => {
  const address = await addressService.update(req.user!.id, param(req, 'id'), req.body);
  res.json({ address });
});

export const deleteAddress = asyncHandler(async (req: Request, res: Response) => {
  const result = await addressService.remove(req.user!.id, param(req, 'id'));
  res.json(result);
});
