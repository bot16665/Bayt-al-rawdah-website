import { Router } from 'express';
import { createAddress, deleteAddress, listAddresses, updateAddress } from '../controllers/address.controller';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { addressIdSchema, createAddressSchema, updateAddressSchema } from '../validators/address.validator';

const router = Router();
router.use(requireAuth);
router.get('/', listAddresses);
router.post('/', validate(createAddressSchema), createAddress);
router.patch('/:id', validate(updateAddressSchema), updateAddress);
router.delete('/:id', validate(addressIdSchema), deleteAddress);

export default router;
