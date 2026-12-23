// The user fields that are safe to send to the client. passwordHash and googleId are never included.
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  photoUrl: true,
  isBlocked: true,
  createdAt: true,
} as const;
