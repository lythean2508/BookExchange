import axios, { AxiosError, AxiosResponse } from 'axios';
import { ENV } from '@/configs/env';
import { adaptPayload } from './contracts';
import { ApiErrorResponse } from '@/types/api';
import {
  requestAuthInterceptor,
  handleTokenRefresh,
  normalizeApiError,
  normalizeApiResponse,
  createMockAdapter,
} from './interceptors';

/**
 * Axios Client trung tâm của UniPass
 * - BaseURL & Timeout 15s
 * - Adapter Mock tự động khi ENV.USE_MOCK = true
 * - Interceptors: Gắn Bearer Token, Silent Refresh Token (Queue chống race-condition), Chuẩn hóa lỗi ApiErrorResponse
 */
export const axiosClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 90000,
  adapter: ENV.USE_MOCK ? createMockAdapter() : undefined,
});

// Request Interceptor: Gắn Access Token
axiosClient.interceptors.request.use(
  requestAuthInterceptor,
  (error) => Promise.reject(error)
);

// Response Interceptor: Chuẩn hóa phản hồi & Xử lý lỗi toàn cục
axiosClient.interceptors.response.use(
  (response) => {
    // Bóc tách lớp vỏ axios và chuẩn hóa dữ liệu thành ApiResponse<T> hoặc PaginatedResponse<T>
    if (response.config.responseType === 'blob') return response;
    const raw = ENV.USE_MOCK ? response.data : adaptPayload(response.data, ENV.API_BASE_URL, window.location.origin);
    return normalizeApiResponse(raw, response.config.url) as unknown as AxiosResponse;
  },
  async (error: AxiosError<ApiErrorResponse>) => {
    // 1. Xử lý lỗi 401: Thử làm mới Access Token và replay request
    if (error.response?.status === 401) {
      try {
        return await handleTokenRefresh(error, (config) => axiosClient(config));
      } catch (refreshError) {
        const normalized = normalizeApiError(refreshError as AxiosError<ApiErrorResponse>);
        return Promise.reject(normalized);
      }
    }

    // 2. Chuẩn hóa cấu trúc lỗi về ApiErrorResponse thống nhất
    const normalizedError = normalizeApiError(error);
    return Promise.reject(normalizedError);
  }
);
