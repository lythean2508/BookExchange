import { useQuery } from '@tanstack/react-query';
import { profileApi } from '../api/profileApi';
import { profileKeys } from './profileKeys';

export const useMyProfile = () => {
  return useQuery({
    queryKey: profileKeys.me(),
    queryFn: async () => {
      const response = await profileApi.getProfile();
      return response.data;
    },
    staleTime: 1000 * 60 * 5,
  });
};
