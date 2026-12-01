export const reviewKeys = {
  all: ['reviews'] as const,
  user: (userId: string | number, params?: { page?: number; size?: number }) =>
    [...reviewKeys.all, 'user', String(userId), params] as const,
};
