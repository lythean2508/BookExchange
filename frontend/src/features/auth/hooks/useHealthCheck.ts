import { useQuery } from '@tanstack/react-query';
import { systemApi } from '@/api/systemApi';
import { systemKeys } from './authKeys';

export const useHealthCheck = (enabled = true) => {
  return useQuery({
    queryKey: systemKeys.health(),
    queryFn: () => systemApi.checkHealth(),
    enabled,
    staleTime: 1000 * 30, // 30 giây
    retry: 1,
  });
};
