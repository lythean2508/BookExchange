import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/components/feedback/Toast';
import { authApi } from '../api/authApi';
import type { LoginRequest } from '../types';
import { useLoginSession } from './useLoginSession';

export function useLogin() {
  const { showToast } = useToast();
  const establishSession = useLoginSession();
  return useMutation({
    mutationFn: async ({ rememberMe, ...credentials }: LoginRequest) => {
      const response = await authApi.login(credentials);
      return { ...response, data: await establishSession(response.data, rememberMe) };
    },
    onError: (error: Error) => showToast({ type: 'error', message: error.message || 'Đăng nhập không thành công.' }),
  });
}
