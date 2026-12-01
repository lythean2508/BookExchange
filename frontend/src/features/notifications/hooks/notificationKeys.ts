export const notificationKeys = {
  all: ['notifications'] as const,
  list: (userId: number, page: number, unread: boolean) => ['notifications', userId, page, unread] as const,
};
