import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { adminApi } from '../api/adminApi';
import { AdminAuditFilter } from '../types';
import { adminKeys } from './adminKeys';

export const useAdminLogs = (filters?: Partial<AdminAuditFilter>) => {
  return useQuery({
    queryKey: adminKeys.logs(filters),
    queryFn: () => adminApi.getAuditLogs(filters),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 15,
  });
};
