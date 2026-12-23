import { prisma } from '../../lib/prisma';
import type { UpdateMeInput } from './users.schema';
import { publicUserSelect } from './users.select';

export const updateMe = async (userId: string, input: UpdateMeInput) => {
  return prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      // An empty string means "remove my photo".
      photoUrl: input.photoUrl === '' ? null : input.photoUrl,
    },
    select: publicUserSelect,
  });
};
