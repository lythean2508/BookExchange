import type { QueryClient } from '@tanstack/react-query';

import { postKeys } from '../../posts/hooks/postKeys.ts';
import { profileKeys } from '../../profile/hooks/profileKeys.ts';
import { reviewKeys } from '../../reviews/hooks/reviewKeys.ts';
import { adminKeys } from '../../admin/hooks/adminKeys.ts';
import { offerKeys } from './offerKeys.ts';

export const invalidateOfferRelatedQueries = (cache: QueryClient) => Promise.all(
  [offerKeys.all, postKeys.all, profileKeys.all, reviewKeys.all, adminKeys.all]
    .map(queryKey => cache.invalidateQueries({ queryKey }))
);
