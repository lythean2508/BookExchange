import { useAuth } from '@/context/AuthContext';
import { withOwnReview } from '../utils/reviewState';
import { useQuery } from '@tanstack/react-query';

import { offerApi } from '../api/offerApi';
import { offerKeys } from './offerKeys';

export const useOfferDetail = (requestId: number | string | null | undefined) => {
  const {user}=useAuth();
  return useQuery({
    queryKey: offerKeys.detail(requestId || ''),
    queryFn: () => offerApi.getOfferDetail(requestId || ''),
    enabled: Boolean(requestId),
    select: response => ({...response,data:withOwnReview(response.data,Number(user?.id))}),
    staleTime: 1000 * 30,
  });
};
