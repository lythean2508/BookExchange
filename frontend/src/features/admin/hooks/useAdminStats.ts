import { useQuery } from '@tanstack/react-query';

import { adminApi } from '../api/adminApi';
import { AdminDashboardFilter } from '../types';
import { adminKeys } from './adminKeys';

export const useAdminStats = (filters?: Partial<AdminDashboardFilter>) => {
  return useQuery({
    queryKey: adminKeys.stats(filters),
    queryFn: () => adminApi.getDashboardStats(filters),
    staleTime: 1000 * 60 * 2,
  });
};
