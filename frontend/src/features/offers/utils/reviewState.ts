import type { ExchangeRequest } from '../../posts/types/index.ts';

/** Select only this participant's persisted review, including after a reload. */
export const withOwnReview = (offer: ExchangeRequest, userId: number): ExchangeRequest => ({
  ...offer,
  reviewScore: offer.senderId === userId ? offer.senderReviewScore : offer.receiverReviewScore,
});
