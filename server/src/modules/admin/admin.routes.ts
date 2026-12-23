import { Router } from 'express';

import { validate } from '../../middleware/validate';
import { verifyAdmin } from '../../middleware/verifyRole';
import { verifyToken } from '../../middleware/verifyToken';
import { idParam } from '../turfs/turfs.schema';
import * as adminController from './admin.controller';
import {
  blockSchema,
  changeRoleSchema,
  listAdminBookingsQuery,
  listAdminTurfsQuery,
  listPaymentsQuery,
  listUsersQuery,
  turfActiveSchema,
} from './admin.schema';

// Every route under /api/admin needs a logged-in ADMIN.
export const adminRouter = Router();

adminRouter.use(verifyToken, verifyAdmin);

adminRouter.get('/users', validate({ query: listUsersQuery }), adminController.listUsers);
adminRouter.patch('/users/:id/role', validate({ params: idParam, body: changeRoleSchema }), adminController.changeRole);
adminRouter.patch('/users/:id/block', validate({ params: idParam, body: blockSchema }), adminController.setBlocked);

adminRouter.get('/turfs', validate({ query: listAdminTurfsQuery }), adminController.listTurfs);
adminRouter.patch('/turfs/:id/active', validate({ params: idParam, body: turfActiveSchema }), adminController.setTurfActive);

adminRouter.get('/bookings', validate({ query: listAdminBookingsQuery }), adminController.listBookings);
adminRouter.patch('/bookings/:id/cancel', validate({ params: idParam }), adminController.cancelBooking);

adminRouter.get('/payments', validate({ query: listPaymentsQuery }), adminController.listPayments);
