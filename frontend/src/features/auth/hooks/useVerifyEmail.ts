import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/feedback/Toast';
import { ApiErrorResponse } from '@/types/api';
import { authApi } from '../api/authApi';
import { VerifyRequest } from '../types';

export const useVerifyEmail = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: VerifyRequest) => authApi.verifyEmail(payload),
    onSuccess: (response) => {
      showToast({
        type: 'success',
        message: response.data?.message || response.message || 'Xác minh tài khoản thành công! Bạn có thể đăng nhập ngay bây giờ.',
      });
    },
    onError: (error: ApiErrorResponse | Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Mã OTP không chính xác hoặc đã hết hạn. Vui lòng thử lại!',
      });
    },
  });
};
