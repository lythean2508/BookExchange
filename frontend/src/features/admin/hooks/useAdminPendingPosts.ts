import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { adminApi } from '../api/adminApi';
import { AdminPendingPostFilter } from '../types';
import { adminKeys } from './adminKeys';

export const useAdminPendingPosts = (filters?: Partial<AdminPendingPostFilter>) => {
  return useQuery({
    queryKey: adminKeys.pendingItems(filters),
    queryFn: () => adminApi.getPendingItems(filters),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 30,
  });
};
