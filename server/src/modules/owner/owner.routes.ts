import { Router } from 'express';

import { verifyRole } from '../../middleware/verifyRole';
import { verifyToken } from '../../middleware/verifyToken';
import * as turfsController from '../turfs/turfs.controller';

// Routes under /api/owner. Every route here needs a logged-in OWNER.
export const ownerRouter = Router();

ownerRouter.use(verifyToken, verifyRole('OWNER'));

ownerRouter.get('/turfs', turfsController.listMine);
