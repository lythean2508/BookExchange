import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/Toast';
import { ApiErrorResponse } from '@/types/api';
import { profileKeys } from '@/features/profile/hooks/profileKeys';

import { postApi } from '../api/postApi';
import { CreatePostDTO, ItemRequest } from '../types';
import { postKeys } from './postKeys';

export const useUpdatePost = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string | number;
      payload: Partial<CreatePostDTO | ItemRequest>;
    }) => postApi.updatePost(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: postKeys.all });
      queryClient.invalidateQueries({
        queryKey: postKeys.itemDetail(String(variables.id)),
      });
      queryClient.invalidateQueries({
        queryKey: postKeys.myPostDetail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: profileKeys.all });

      showToast({
        type: 'success',
        message: 'Cập nhật bài đăng thành công!',
      });
    },
    onError: (error: ApiErrorResponse | Error) => {
      showToast({
        type: 'error',
        message:
          error.message ||
          'Không thể cập nhật bài đăng. Vui lòng kiểm tra lại thông tin!',
      });
    },
  });
};
