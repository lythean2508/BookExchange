import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { tokenStorage } from '@/utils/tokenStorage';
import type { ApiErrorResponse } from '@/types/api';
// This backend issues access tokens only; never call a non-existent refresh endpoint.
export const redirectToLogin = (): void => {
 tokenStorage.clearTokens();
 window.dispatchEvent(new Event('unipass:session-ended'));
};
export const handleTokenRefresh = async (
 error: AxiosError<ApiErrorResponse>,
 _retryInstance: (config: InternalAxiosRequestConfig) => Promise<unknown>
): Promise<never> => {
 if (!error.config?.url?.startsWith('/auth/')) redirectToLogin();
 throw error;
};
