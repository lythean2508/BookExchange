import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/Toast';
import { adminKeys } from '@/features/admin/hooks/adminKeys';

import { reportApi } from '../api/reportApi';
import { CreateMemberReportInput } from '../types';
import { reportKeys } from './reportKeys';

export const useCreateReport = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: CreateMemberReportInput) => reportApi.createReport(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: reportKeys.all });
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
      showToast({
        type: 'success',
        message:
          response.message ||
          'Cảm ơn bạn! Đội ngũ kiểm duyệt UniPass đã tiếp nhận báo cáo và sẽ xử lý sớm nhất.',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể gửi báo cáo vi phạm. Vui lòng thử lại.',
      });
    },
  });
};
