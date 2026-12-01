import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/Toast';
import { postKeys } from '@/features/posts/hooks/postKeys';

import { adminApi } from '../api/adminApi';
import { AdminReportActionPayload } from '../types';
import { adminKeys } from './adminKeys';

export const useHandleReport = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const mutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AdminReportActionPayload;
    }) => adminApi.handleViolationReport(id, payload),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
      queryClient.invalidateQueries({ queryKey: postKeys.all });

      showToast({
        message:
          response.message ||
          (variables.payload.action === 'DISMISS'
            ? 'Đã bác bỏ báo cáo vi phạm.'
            : 'Đã áp dụng biện pháp xử lý vi phạm!'),
        type: variables.payload.action === 'DISMISS' ? 'info' : 'success',
      });
    },
    onError: (error: Error) => {
      showToast({
        message: error.message || 'Không thể xử lý báo cáo vi phạm.',
        type: 'error',
      });
    },
  });

  return {
    handleReport: mutation.mutate,
    handleReportAsync: mutation.mutateAsync,
    isHandlingReport: mutation.isPending,
  };
};
