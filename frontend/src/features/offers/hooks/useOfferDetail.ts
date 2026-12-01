import { useQuery } from '@tanstack/react-query';

import { offerApi } from '../api/offerApi';
import { offerKeys } from './offerKeys';

export const useOfferDetail = (requestId: number | string | null | undefined) => {
  return useQuery({
    queryKey: offerKeys.detail(requestId || ''),
    queryFn: () => offerApi.getOfferDetail(requestId || ''),
    enabled: Boolean(requestId),
    staleTime: 1000 * 30,
  });
};
