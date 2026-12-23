import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';

import { env } from '../../config/env';
import { HttpError } from '../../lib/http-error';
import { prisma } from '../../lib/prisma';
import { publicUserSelect } from '../users/users.select';
import type { LoginInput, RegisterInput } from './auth.schema';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

export const register = async (input: RegisterInput) => {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new HttpError(409, 'Email already registered');

  const passwordHash = await bcrypt.hash(input.password, 10);

  return prisma.user.create({
    data: { name: input.name, email: input.email, passwordHash, role: input.role },
    select: publicUserSelect,
  });
};

export const login = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Same message for "no user", "Google-only user" and "wrong password", so attackers can't find valid emails.
  if (!user || !user.passwordHash) throw new HttpError(401, 'Invalid email or password');
  const isMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!isMatch) throw new HttpError(401, 'Invalid email or password');

  if (user.isBlocked) throw new HttpError(403, 'Your account is blocked');

  return prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: publicUserSelect });
};

export const loginWithGoogle = async (credential: string) => {
  // Google signs the ID token. verifyIdToken checks the signature and that it was made for our client id.
  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: env.GOOGLE_CLIENT_ID });
    payload = ticket.getPayload();
  } catch {
    throw new HttpError(401, 'Google login failed');
  }
  if (!payload?.email || !payload.email_verified) throw new HttpError(401, 'Google account not verified');

  const email = payload.email.toLowerCase();

  // 1) Same Google account as before, 2) an email/password account with the same email (link it), 3) a new player.
  let user = await prisma.user.findUnique({ where: { googleId: payload.sub } });
  if (!user) {
    const byEmail = await prisma.user.findUnique({ where: { email } });
    if (byEmail) {
      user = await prisma.user.update({ where: { id: byEmail.id }, data: { googleId: payload.sub } });
    } else {
      user = await prisma.user.create({
        data: { name: payload.name ?? email, email, googleId: payload.sub, photoUrl: payload.picture, role: 'PLAYER' },
      });
    }
  }

  if (user.isBlocked) throw new HttpError(403, 'Your account is blocked');

  return prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: publicUserSelect });
};

export const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
  if (!user) throw new HttpError(404, 'User not found');
  return user;
};
