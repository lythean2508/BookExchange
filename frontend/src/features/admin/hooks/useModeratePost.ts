import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/Toast';
import { postKeys } from '@/features/posts/hooks/postKeys';
import { profileKeys } from '@/features/profile/hooks/profileKeys';

import { adminApi } from '../api/adminApi';
import { AdminBatchModerationPayload, AdminModerationPayload } from '../types';
import { adminKeys } from './adminKeys';

export const useModeratePost = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: adminKeys.all });
    queryClient.invalidateQueries({ queryKey: postKeys.all });
    queryClient.invalidateQueries({ queryKey: profileKeys.all });
  };

  const singleMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: AdminModerationPayload }) =>
      adminApi.moderateItem(id, payload),
    onSuccess: (response, variables) => {
      invalidateAll();
      const message =
        response.message ||
        (variables.payload.decision === 'approve'
          ? 'Đã duyệt bài đăng lên bảng tin!'
          : 'Đã từ chối bài đăng.');
      showToast({
        message,
        type: variables.payload.decision === 'approve' ? 'success' : 'info',
      });
    },
    onError: (error: Error) => {
      showToast({
        message: error.message || 'Không thể xử lý kiểm duyệt bài đăng.',
        type: 'error',
      });
    },
  });

  const batchMutation = useMutation({
    mutationFn: (payload: AdminBatchModerationPayload) => adminApi.batchModerateItems(payload),
    onSuccess: (response) => {
      invalidateAll();
      showToast({
        message: response.message || 'Đã duyệt các bài đăng đã chọn!',
        type: 'success',
      });
    },
    onError: (error: Error) => {
      showToast({
        message: error.message || 'Không thể duyệt hàng loạt bài đăng.',
        type: 'error',
      });
    },
  });

  return {
    moderatePost: singleMutation.mutate,
    moderatePostAsync: singleMutation.mutateAsync,
    isModeratingSingle: singleMutation.isPending,
    batchModeratePosts: batchMutation.mutate,
    batchModeratePostsAsync: batchMutation.mutateAsync,
    isBatchModerating: batchMutation.isPending,
  };
};
