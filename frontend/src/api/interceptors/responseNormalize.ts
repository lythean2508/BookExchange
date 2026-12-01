import type { AxiosError } from 'axios';
import type { ApiErrorResponse, ApiResponse, PaginatedResponse } from '@/types/api';

/**
 * Chuẩn hóa phản hồi thành công từ Backend Spring Boot về ApiResponse<T> hoặc PaginatedResponse<T>
 */
export const normalizeApiResponse = <T>(rawData: unknown, path?: string): ApiResponse<T> | PaginatedResponse<T> => {
  if (path?.match(/^\/users\/\d+\/reviews$/)) {
    return { success: true, message: 'Thành công', data: rawData as T, timestamp: new Date().toISOString() };
  }
  // 1. Nếu dữ liệu đã có sẵn định dạng bọc ApiResponse chuẩn
  if (
    rawData &&
    typeof rawData === 'object' &&
    'success' in rawData &&
    'data' in rawData
  ) {
    return rawData as ApiResponse<T>;
  }

  // 2. Nếu dữ liệu là dạng phân trang của Spring Boot (ItemPage: content, page, size, totalElements, totalPages)
  if (
    rawData &&
    typeof rawData === 'object' &&
    'content' in rawData &&
    Array.isArray((rawData as Record<string, unknown>).content) &&
    'totalElements' in rawData
  ) {
    const pageData = rawData as {
      content: unknown[];
      page?: number;
      size?: number;
      totalElements?: number;
      totalPages?: number;
      unreadCount?: number;
    };

    const page = pageData.page ?? 0;
    const limit = pageData.size ?? 20;
    const totalItems = pageData.totalElements ?? pageData.content.length;
    const totalPages = pageData.totalPages ?? (Math.ceil(totalItems / limit) || 1);

    return {
      success: true,
      message: 'Thành công',
      data: pageData.content as unknown as T,
      meta: {
        ...(typeof pageData.unreadCount === 'number' ? { unreadCount: pageData.unreadCount } : {}),
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages - 1,
        hasPrevPage: page > 0,
      },
      timestamp: new Date().toISOString(),
    } as unknown as PaginatedResponse<T>;
  }

  // 2.5. Nếu dữ liệu là cursor page tin nhắn của Spring Boot (ChatMessagePage: content, hasMore, nextAfterId)
  if (
    rawData &&
    typeof rawData === 'object' &&
    'content' in rawData &&
    Array.isArray((rawData as Record<string, unknown>).content) &&
    'hasMore' in rawData
  ) {
    return {
      success: true,
      message: 'Thành công',
      data: rawData as T,
      timestamp: new Date().toISOString(),
    };
  }

  // 3. Nếu dữ liệu là một DTO đơn lẻ (Token, Profile, Item, Message...) hoặc 204 No Content
  const safeData = (rawData === '' || rawData === undefined ? null : rawData) as T;
  const message =
    rawData &&
    typeof rawData === 'object' &&
    'message' in rawData &&
    typeof (rawData as { message: unknown }).message === 'string'
      ? (rawData as { message: string }).message
      : 'Thành công';

  return {
    success: true,
    message,
    data: safeData,
    timestamp: new Date().toISOString(),
  };
};

/**
 * Chuẩn hóa lỗi API về dạng ApiErrorResponse thống nhất
 */
export const normalizeApiError = (error: AxiosError<ApiErrorResponse>): ApiErrorResponse => {
  const status = error.response?.status;
  const errorData = error.response?.data;

  if (errorData && typeof errorData === 'object' && 'message' in errorData) {
    return {
      success: false,
      statusCode: errorData.statusCode || status || 500,
      errorCode: errorData.errorCode || 'API_ERROR',
      message: errorData.message || 'Đã có lỗi xảy ra từ máy chủ.',
      errors: errorData.errors,
      timestamp: errorData.timestamp || new Date().toISOString(),
    };
  }

  // Lỗi mạng, timeout, hoặc lỗi không có response từ server
  let fallbackMessage = 'Đã có lỗi xảy ra. Vui lòng thử lại!';
  let fallbackCode = 'INTERNAL_SERVER_ERROR';

  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    fallbackMessage = 'Yêu cầu quá thời gian chờ (Timeout). Vui lòng kiểm tra lại mạng.';
    fallbackCode = 'TIMEOUT_ERROR';
  } else if (!error.response) {
    fallbackMessage = 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.';
    fallbackCode = 'NETWORK_ERROR';
  }

  return {
    success: false,
    statusCode: status || 500,
    errorCode: fallbackCode,
    message: fallbackMessage,
    timestamp: new Date().toISOString(),
  };
};
