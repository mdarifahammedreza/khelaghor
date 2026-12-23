import type { Request, Response } from 'express';

import * as statsService from './stats.service';

export const getStats = async (req: Request, res: Response) => {
  const data = await statsService.getStats(req.user!);
  res.json({ data });
};
