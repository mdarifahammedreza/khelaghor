import { Router } from 'express';

import { adminRouter } from './modules/admin/admin.routes';
import { authRouter } from './modules/auth/auth.routes';
import { bookingsRouter } from './modules/bookings/bookings.routes';
import { ownerRouter } from './modules/owner/owner.routes';
import { paymentsRouter } from './modules/payments/payments.routes';
import { statsRouter } from './modules/stats/stats.routes';
import { turfsRouter } from './modules/turfs/turfs.routes';
import { usersRouter } from './modules/users/users.routes';

// Every module router is mounted here under /api.
export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/turfs', turfsRouter);
apiRouter.use('/owner', ownerRouter);
apiRouter.use('/bookings', bookingsRouter);
apiRouter.use('/stats', statsRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/payments', paymentsRouter);
