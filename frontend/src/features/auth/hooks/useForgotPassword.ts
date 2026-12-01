import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/feedback/Toast';
import { ApiErrorResponse } from '@/types/api';
import { authApi } from '../api/authApi';
import { EmailRequest } from '../types';

export const useForgotPassword = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: EmailRequest) => authApi.forgotPassword(payload),
    onSuccess: (response) => {
      showToast({
        type: 'info',
        message: response.data?.message || response.message || 'Mã OTP đặt lại mật khẩu đã được gửi đến email của bạn!',
      });
    },
    onError: (error: ApiErrorResponse | Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể yêu cầu đặt lại mật khẩu. Vui lòng thử lại sau!',
      });
    },
  });
};
