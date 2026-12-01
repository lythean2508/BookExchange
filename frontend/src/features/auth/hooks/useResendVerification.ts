import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/feedback/Toast';
import { ApiErrorResponse } from '@/types/api';
import { authApi } from '../api/authApi';
import { EmailRequest } from '../types';

export const useResendVerification = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: EmailRequest) => authApi.resendVerification(payload),
    onSuccess: (response) => {
      showToast({
        type: 'info',
        message: response.data?.message || response.message || 'Đã gửi lại mã OTP xác minh vào email của bạn.',
      });
    },
    onError: (error: ApiErrorResponse | Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể gửi lại mã OTP. Vui lòng chờ 60 giây và thử lại!',
      });
    },
  });
};
