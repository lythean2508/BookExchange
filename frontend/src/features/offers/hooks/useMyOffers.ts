import { useQuery } from '@tanstack/react-query';

import { offerApi } from '../api/offerApi';
import { GetMyOffersParams } from '../types';
import { offerKeys } from './offerKeys';

export const useMyOffers = (params?: GetMyOffersParams) => {
  return useQuery({
    queryKey: offerKeys.list(params),
    queryFn: () => offerApi.getMyOffers(params),
    staleTime: 1000 * 30,
  });
};
