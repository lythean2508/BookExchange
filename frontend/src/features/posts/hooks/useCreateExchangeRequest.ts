import { useMutation, useQueryClient } from '@tanstack/react-query';
import { exchangeApi } from '../api/exchangeApi';
import { ExchangeCreate } from '../types';
import { postKeys } from './postKeys';
import { useToast } from '@/components/feedback/Toast';

export const useCreateExchangeRequest = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      itemId,
      payload,
    }: {
      itemId: string | number;
      payload: ExchangeCreate;
    }) => exchangeApi.createRequest(itemId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKeys.exchangeRequests() });
      queryClient.invalidateQueries({ queryKey: postKeys.myExchanges() });
      showToast({
        type: 'success',
        message: 'Đã gửi đề xuất thành công tới bạn học!',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể gửi đề xuất. Vui lòng thử lại sau!',
      });
    },
  });
};
