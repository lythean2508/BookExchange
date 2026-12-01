import { useAuth } from '@/context/AuthContext';
import { withOwnReview } from '../utils/reviewState';
import { useQuery } from '@tanstack/react-query';

import { offerApi } from '../api/offerApi';
import { GetMyOffersParams } from '../types';
import { offerKeys } from './offerKeys';

export const useMyOffers = (params?: GetMyOffersParams) => {
  const {user}=useAuth();
  return useQuery({
    queryKey: offerKeys.list(params),
    queryFn: () => offerApi.getMyOffers(params),
    select: response => ({...response,data:response.data.map(offer=>withOwnReview(offer,Number(user?.id)))}),
    staleTime: 1000 * 30,
  });
};
