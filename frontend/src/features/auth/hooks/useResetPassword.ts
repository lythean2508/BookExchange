import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/feedback/Toast';
import { ApiErrorResponse } from '@/types/api';
import { authApi } from '../api/authApi';
import { ResetRequest } from '../types';

export const useResetPassword = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: ResetRequest) => authApi.resetPassword(payload),
    onSuccess: (response) => {
      showToast({
        type: 'success',
        message: response.data?.message || response.message || 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập với mật khẩu mới.',
      });
    },
    onError: (error: ApiErrorResponse | Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Mã OTP không đúng hoặc đã hết hạn. Vui lòng thử lại!',
      });
    },
  });
};
