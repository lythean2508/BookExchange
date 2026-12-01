import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/feedback/Toast';
import { tokenStorage } from '@/utils/tokenStorage';
import { authApi } from '../api/authApi';
import { profileToAuthUser } from '../utils/profileToAuthUser';
import type { AuthTokenResponse } from '../types';

export function useLoginSession() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const cache = useQueryClient();

  return async (session: AuthTokenResponse, rememberMe = true) => {
    if (!session.accessToken) throw new Error('Đăng nhập chưa trả về phiên hợp lệ.');
    tokenStorage.setAccessToken(session.accessToken, rememberMe);
    try {
      const { data: profile } = await authApi.getMe();
      if (!profile?.userId) throw new Error('Không tải được hồ sơ tài khoản.');
      const user = profileToAuthUser(profile);
      cache.clear();
      login(user, session.accessToken);
      showToast({ type: 'success', message: `Chào mừng ${user.name}!` });
      return { ...session, user };
    } catch (error) {
      tokenStorage.clearTokens();
      throw error;
    }
  };
}
