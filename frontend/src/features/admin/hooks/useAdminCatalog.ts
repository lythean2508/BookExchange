import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { adminApi } from '../api/adminApi';
import { AdminCatalogFilter } from '../types';
import { adminKeys } from './adminKeys';

export const useAdminCatalog = (filters?: Partial<AdminCatalogFilter>) => {
  return useQuery({
    queryKey: adminKeys.catalog(filters),
    queryFn: () => adminApi.getCatalogOverview(filters),
    placeholderData: keepPreviousData,
    staleTime: 1000 * 30,
  });
};
