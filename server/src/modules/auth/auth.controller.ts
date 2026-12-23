import type { Request, Response } from 'express';

import { cookieOptions, signToken } from '../../lib/jwt';
import * as authService from './auth.service';

type PublicUser = Awaited<ReturnType<typeof authService.getMe>>;

// The token goes only into the httpOnly cookie, never into the JSON body.
const sendUserWithCookie = (res: Response, user: PublicUser, status = 200) => {
  const token = signToken({ sub: user.id, role: user.role });
  res.cookie('token', token, cookieOptions).status(status).json({ data: user });
};

export const register = async (req: Request, res: Response) => {
  const user = await authService.register(req.body);
  sendUserWithCookie(res, user, 201);
};

export const login = async (req: Request, res: Response) => {
  const user = await authService.login(req.body);
  sendUserWithCookie(res, user);
};

export const google = async (req: Request, res: Response) => {
  const user = await authService.loginWithGoogle(req.body.credential);
  sendUserWithCookie(res, user);
};

export const logout = (_req: Request, res: Response) => {
  // clearCookie needs the same options (path, sameSite, secure) that were used to set it.
  res.clearCookie('token', { ...cookieOptions, maxAge: undefined }).json({ message: 'Logged out' });
};

export const me = async (req: Request, res: Response) => {
  const user = await authService.getMe(req.user!.id);
  res.json({ data: user });
};
