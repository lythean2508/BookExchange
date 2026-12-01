import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/feedback/Toast';
import { ApiErrorResponse } from '@/types/api';
import { postApi } from '../api/postApi';
import { postKeys } from './postKeys';
import { profileKeys } from '@/features/profile/hooks/profileKeys';
import { CreatePostDTO, ItemRequest } from '../types';

export const useCreatePost = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: CreatePostDTO | ItemRequest) => postApi.createPost(payload),
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({
        queryKey: postKeys.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: postKeys.myPosts(),
      });
      queryClient.invalidateQueries({
        queryKey: postKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: profileKeys.all,
      });

    },
    onError: (error: ApiErrorResponse | Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể tạo bài đăng mới. Vui lòng kiểm tra lại thông tin!',
      });
    },
  });
};
