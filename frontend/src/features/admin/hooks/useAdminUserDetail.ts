import { useQuery } from '@tanstack/react-query';

import { adminApi } from '../api/adminApi';
import { adminKeys } from './adminKeys';

export const useAdminUserDetail = (userId: string | null) => {
  return useQuery({
    queryKey: adminKeys.userDetail(userId),
    queryFn: () => adminApi.getUserDetail(userId || ''),
    enabled: Boolean(userId),
    staleTime: 1000 * 30,
  });
};
