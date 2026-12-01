import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/feedback/Toast';
import { ApiErrorResponse } from '@/types/api';
import { authApi } from '../api/authApi';
import { RegisterRequest } from '../types';

export const useRegister = () => {
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (payload: RegisterRequest) => authApi.register(payload),
    onSuccess: (response) => {
      showToast({
        type: 'info',
        message: response.data?.message || response.message || 'Mã OTP đã được gửi đến email của bạn! Vui lòng kiểm tra hộp thư.',
      });
    },
    onError: (error: ApiErrorResponse | Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể đăng ký tài khoản. Vui lòng kiểm tra lại thông tin!',
      });
    },
  });
};
