import { Router } from 'express';

import { verifyRole } from '../../middleware/verifyRole';
import { validate } from '../../middleware/validate';
import { verifyToken } from '../../middleware/verifyToken';
import * as bookingsController from '../bookings/bookings.controller';
import { listBookingsQuery, ownerStatusSchema } from '../bookings/bookings.schema';
import { idParam } from '../turfs/turfs.schema';
import * as turfsController from '../turfs/turfs.controller';

// Routes under /api/owner. Every route here needs a logged-in OWNER.
export const ownerRouter = Router();

ownerRouter.use(verifyToken, verifyRole('OWNER'));

ownerRouter.get('/turfs', turfsController.listMine);
ownerRouter.get('/bookings', validate({ query: listBookingsQuery }), bookingsController.listForOwner);
ownerRouter.patch(
  '/bookings/:id/status',
  validate({ params: idParam, body: ownerStatusSchema }),
  bookingsController.ownerChangeStatus,
);
