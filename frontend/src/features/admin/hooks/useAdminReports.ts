import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { adminApi } from '../api/adminApi';
import { AdminReportFilter } from '../types';
import { adminKeys } from './adminKeys';

export const useAdminReports = (filters?: Partial<AdminReportFilter>) => {
  return useQuery({
    queryKey: adminKeys.reports(filters),
    queryFn: () => adminApi.getViolationReports(filters),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 30,
  });
};
