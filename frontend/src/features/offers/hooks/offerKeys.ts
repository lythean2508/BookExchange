import type { GetMyOffersParams } from '../types';

export const offerKeys = {
  all: ['offers'] as const,
  lists: () => [...offerKeys.all, 'list'] as const,
  list: (params?: GetMyOffersParams) => [...offerKeys.lists(), params] as const,
  detail: (requestId: number | string) => [...offerKeys.all, 'detail', String(requestId)] as const,
  chatMeeting: (userId: number, itemId: number, partnerId: number) =>
    [...offerKeys.all, 'chatMeeting', userId, itemId, partnerId] as const,
};
