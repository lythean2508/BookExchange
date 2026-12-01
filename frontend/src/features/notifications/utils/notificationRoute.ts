import type { UserNotification } from '../types/index.ts';
export const notificationRoute = (notice: UserNotification): string | null => {
  const id = notice.referenceId;
  if (notice.type === 'REPORT') return '/profile/reports';
  if (!id || !Number.isSafeInteger(id) || id < 1) return null;
  if (notice.type === 'ITEM') return `/posts/${id}`;
  if (notice.type === 'EXCHANGE') return `/my-offers?requestId=${id}`;
  if (notice.type === 'REVIEW') return '/profile/me';
  return null;
};
