// Turns ?page=&limit= into the numbers Prisma needs.
export const parsePage = (query: { page: number; limit: number }) => {
  const page = query.page;
  const limit = query.limit;
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const buildMeta = (page: number, limit: number, total: number) => {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
};
