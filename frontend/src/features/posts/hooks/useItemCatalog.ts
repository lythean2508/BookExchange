import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '../api/catalogApi';
import { postKeys } from './postKeys';

export const useItemCatalog = () => {
  return useQuery({
    queryKey: postKeys.catalog(),
    queryFn: async () => {
      const response = await catalogApi.getCatalog();
      return response.data;
    },
    staleTime: 1000 * 60 * 30, // 30 phút vì catalog trường/môn học ít thay đổi
  });
};
