import { Router } from 'express';
import { z } from 'zod';

import { validate } from '../../middleware/validate';
import { verifyRole } from '../../middleware/verifyRole';
import { verifyToken } from '../../middleware/verifyToken';
import * as paymentsController from './payments.controller';

export const paymentsRouter = Router();

const bookingIdParam = z.object({ bookingId: z.string().min(1) });

paymentsRouter.post(
  '/init/:bookingId',
  verifyToken,
  verifyRole('PLAYER'),
  validate({ params: bookingIdParam }),
  paymentsController.init,
);

// SSLCommerz posts these, not our logged-in user, so there is no verifyToken here.
// Safety comes from the verify_sign hash and the validation API inside the service.
paymentsRouter.post('/success', paymentsController.success);
paymentsRouter.post('/fail', paymentsController.fail);
paymentsRouter.post('/cancel', paymentsController.cancel);
paymentsRouter.post('/ipn', paymentsController.ipn);
