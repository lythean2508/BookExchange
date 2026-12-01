import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '../api/catalogApi';
import { GetItemsParams } from '../types';
import { postKeys } from './postKeys';

export const useItemsQuery = (params?: GetItemsParams) => {
  return useQuery({
    queryKey: postKeys.items(params as Record<string, unknown>),
    queryFn: async () => {
      const response = await catalogApi.getItems(params);
      return response;
    },
    staleTime: 1000 * 60 * 2, // 2 phút
  });
};
