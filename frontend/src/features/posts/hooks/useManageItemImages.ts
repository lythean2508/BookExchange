import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/Toast';
import { postApi } from '../api/postApi';
import { postKeys } from './postKeys';

export const useDeleteItemImage = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      id,
      imageId,
    }: {
      id: string | number;
      imageId: string | number;
    }) => postApi.deleteImage(id, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKeys.all });
      showToast({
        type: 'success',
        message: 'Đã xóa ảnh khỏi bài đăng.',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể xóa ảnh. Vui lòng thử lại.',
      });
    },
  });
};

export const useSetItemThumbnail = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      id,
      imageId,
    }: {
      id: string | number;
      imageId: string | number;
    }) => postApi.setThumbnail(id, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: postKeys.all });
      showToast({
        type: 'success',
        message: 'Đã cập nhật ảnh bìa cho bài đăng.',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể đặt làm ảnh bìa. Vui lòng thử lại.',
      });
    },
  });
};
