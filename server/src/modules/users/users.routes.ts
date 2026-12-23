import { Router } from 'express';

import { validate } from '../../middleware/validate';
import { verifyToken } from '../../middleware/verifyToken';
import * as usersController from './users.controller';
import { updateMeSchema } from './users.schema';

export const usersRouter = Router();

usersRouter.patch('/me', verifyToken, validate({ body: updateMeSchema }), usersController.updateMe);
