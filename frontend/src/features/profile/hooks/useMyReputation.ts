import { useQuery } from '@tanstack/react-query';
import { profileApi } from '../api/profileApi';
import { profileKeys } from './profileKeys';

export const useMyReputation = () => {
  return useQuery({
    queryKey: profileKeys.reputation(),
    queryFn: async () => {
      const response = await profileApi.getReputation();
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};
