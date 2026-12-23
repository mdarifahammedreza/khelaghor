import { Router } from 'express';

import { validate } from '../../middleware/validate';
import { verifyToken } from '../../middleware/verifyToken';
import * as authController from './auth.controller';
import { googleSchema, loginSchema, registerSchema } from './auth.schema';

export const authRouter = Router();

authRouter.post('/register', validate({ body: registerSchema }), authController.register);
authRouter.post('/login', validate({ body: loginSchema }), authController.login);
authRouter.post('/google', validate({ body: googleSchema }), authController.google);
authRouter.post('/logout', authController.logout);
authRouter.get('/me', verifyToken, authController.me);
