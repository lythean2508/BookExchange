import { useMutation, useQueryClient } from '@tanstack/react-query';
import { profileApi } from '../api/profileApi';
import { UpdateProfileRequest } from '../types';
import { profileKeys } from './profileKeys';
import { useToast } from '@/components/feedback/Toast';

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: UpdateProfileRequest) => profileApi.updateProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileKeys.me() });
      showToast({
        type: 'success',
        message: 'Cập nhật thông tin hồ sơ thành công!',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Cập nhật hồ sơ thất bại. Vui lòng thử lại!',
      });
    },
  });
};
