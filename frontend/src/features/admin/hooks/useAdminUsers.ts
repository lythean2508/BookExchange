import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { adminApi } from '../api/adminApi';
import { AdminUserFilter } from '../types';
import { adminKeys } from './adminKeys';

export const useAdminUsers = (filters?: Partial<AdminUserFilter>) => {
  return useQuery({
    queryKey: adminKeys.users(filters),
    queryFn: () => adminApi.getUsers(filters),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 30,
  });
};
