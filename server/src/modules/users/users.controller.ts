import type { Request, Response } from 'express';

import * as usersService from './users.service';

export const updateMe = async (req: Request, res: Response) => {
  const user = await usersService.updateMe(req.user!.id, req.body);
  res.json({ data: user });
};
