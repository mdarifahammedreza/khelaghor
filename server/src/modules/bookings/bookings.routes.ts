import { Router } from 'express';

import { validate } from '../../middleware/validate';
import { verifyRole } from '../../middleware/verifyRole';
import { verifyToken } from '../../middleware/verifyToken';
import { idParam } from '../turfs/turfs.schema';
import * as bookingsController from './bookings.controller';
import { createBookingSchema, listBookingsQuery } from './bookings.schema';

export const bookingsRouter = Router();

bookingsRouter.use(verifyToken);

bookingsRouter.post('/', verifyRole('PLAYER'), validate({ body: createBookingSchema }), bookingsController.create);
bookingsRouter.get('/me', verifyRole('PLAYER'), validate({ query: listBookingsQuery }), bookingsController.listMine);
// Any logged-in role; the service checks player own / turf owner / admin.
bookingsRouter.get('/:id', validate({ params: idParam }), bookingsController.getById);
bookingsRouter.patch('/:id/cancel', verifyRole('PLAYER'), validate({ params: idParam }), bookingsController.cancelMine);
bookingsRouter.delete('/:id', verifyRole('PLAYER'), validate({ params: idParam }), bookingsController.removeMine);
