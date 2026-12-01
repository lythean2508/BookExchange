import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { reviewApi } from '../api/reviewApi';
import { GetUserReviewsParams } from '../types';
import { reviewKeys } from './reviewKeys';

export const useUserReviews = (
  userId: string | number | undefined,
  params?: GetUserReviewsParams
) => {
  return useQuery({
    queryKey: reviewKeys.user(userId || '', params),
    queryFn: () => reviewApi.getUserReviews(userId || '', params),
    enabled: Boolean(userId),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60,
  });
};
