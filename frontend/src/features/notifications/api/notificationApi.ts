import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { UserNotification } from '../types';
export const notificationApi = {
  list: (page: number, unread: boolean, signal?: AbortSignal): Promise<PaginatedResponse<UserNotification>> => axiosClient.get(ENDPOINTS.ME.NOTIFICATIONS, { params: { page, size: 20, unread: unread || undefined }, signal }),
  read: (id: number): Promise<ApiResponse<{ unreadCount: number }>> => axiosClient.put(ENDPOINTS.ME.NOTIFICATION_READ(id)),
  readAll: (): Promise<ApiResponse<{ unreadCount: number }>> => axiosClient.put(ENDPOINTS.ME.NOTIFICATIONS_READ_ALL),
};
