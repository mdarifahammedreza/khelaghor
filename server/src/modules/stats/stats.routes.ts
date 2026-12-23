import { Router } from 'express';

import { verifyToken } from '../../middleware/verifyToken';
import * as statsController from './stats.controller';

export const statsRouter = Router();

// Every role gets stats; the service picks what to count from req.user.role.
statsRouter.get('/', verifyToken, statsController.getStats);
