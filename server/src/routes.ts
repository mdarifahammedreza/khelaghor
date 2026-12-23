import { Router } from 'express';

import { authRouter } from './modules/auth/auth.routes';

// Every module router is mounted here under /api.
export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

apiRouter.use('/auth', authRouter);
