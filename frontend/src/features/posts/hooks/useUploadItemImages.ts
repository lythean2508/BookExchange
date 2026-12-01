import { useMutation } from '@tanstack/react-query';
import { postApi } from '../api/postApi';
import { useToast } from '@/components/feedback/Toast';

export const useUploadItemImages = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({ id, files }: { id: string | number; files: File[] }) =>
      postApi.uploadImages(id, files),
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể tải ảnh lên máy chủ.',
      });
    },
  });
};
