import { useMutation, useQueryClient } from '@tanstack/react-query';
import { exchangeApi } from '../api/exchangeApi';
import { postKeys } from './postKeys';
import { profileKeys } from '@/features/profile/hooks/profileKeys';
import { useToast } from '@/components/feedback/Toast';

export const useDecideExchange = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      requestId,
      accept,
    }: {
      requestId: string | number;
      accept: boolean;
    }) => exchangeApi.decideRequest(requestId, { accept }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: postKeys.exchangeRequests() });
      queryClient.invalidateQueries({ queryKey: postKeys.myExchanges() });
      queryClient.invalidateQueries({ queryKey: ['offers'] });
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
      showToast({
        type: 'success',
        message: variables.accept
          ? 'Đã chấp nhận đề xuất trao đổi từ bạn học!'
          : 'Đã từ chối đề xuất trao đổi.',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể cập nhật trạng thái đề xuất.',
      });
    },
  });
};
