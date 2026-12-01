import { useQuery } from '@tanstack/react-query';
import { exchangeApi } from '../api/exchangeApi';
import { postKeys } from './postKeys';

export const useItemDetail = (id: string | number | undefined) => {
  return useQuery({
    queryKey: postKeys.itemDetail(String(id)),
    queryFn: async () => {
      if (!id) throw new Error('Item ID is required');
      const response = await exchangeApi.getItemDetail(id);
      return response.data;
    },
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 2, // 2 phút
  });
};
