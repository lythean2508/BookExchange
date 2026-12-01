import { useAuth } from '@/context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { profileApi } from '../api/profileApi';
import { profileKeys } from './profileKeys';

export const useMyItems = (params?: {
  status?: string;
  page?: number;
  size?: number;
}) => {
  const {isAuthenticated}=useAuth();
  return useQuery({
    enabled:isAuthenticated,
    queryKey: profileKeys.items(params as Record<string, unknown>),
    queryFn: async () => {
      const response = await profileApi.getMyItems(params);
      return response;
    },
    staleTime: 1000 * 60 * 2,
  });
};
