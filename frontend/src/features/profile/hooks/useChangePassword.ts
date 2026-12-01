import { useMutation } from '@tanstack/react-query';
import { profileApi } from '../api/profileApi';
import { ChangePasswordRequest } from '../types';
import { useToast } from '@/components/feedback/Toast';

export const useChangePassword = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: ChangePasswordRequest) => profileApi.changePassword(payload),
    onSuccess: () => {
      showToast({
        type: 'success',
        message: 'Đổi mật khẩu thành công! Vui lòng ghi nhớ mật khẩu mới.',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu cũ!',
      });
    },
  });
};
