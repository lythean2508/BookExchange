import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import { ExchangeCreate, ExchangeDecision, ExchangeRequest, BackendItem } from '../types';

export const exchangeApi = {
  /**
   * Xem chi tiết món đồ / bài đăng (GET /api/v1/items/{id})
   */
  getItemDetail: (id: string | number): Promise<ApiResponse<BackendItem>> => {
    return axiosClient.get(ENDPOINTS.ITEMS.DETAIL(id));
  },

  /**
   * Gửi đề xuất trao đổi / xin nhận đồ / mua đồ (POST /api/v1/items/{itemId}/exchange-requests)
   */
  createRequest: (
    itemId: string | number,
    payload: ExchangeCreate
  ): Promise<ApiResponse<ExchangeRequest>> => {
    return axiosClient.post(ENDPOINTS.EXCHANGE.CREATE(itemId), payload);
  },

  /**
   * Chấp nhận hoặc từ chối đề xuất trao đổi (PUT /api/v1/exchange-requests/{requestId}/decision)
   */
  decideRequest: (
    requestId: string | number,
    payload: ExchangeDecision
  ): Promise<ApiResponse<ExchangeRequest>> => {
    return axiosClient.put(ENDPOINTS.EXCHANGE.DECISION(requestId), payload);
  },

  /**
   * Lấy danh sách đề xuất của tôi (GET /api/v1/me/exchange-requests)
   */
  getMyExchanges: (params?: {
    direction?: 'ALL' | 'SENT' | 'RECEIVED';
    status?: string;
    page?: number;
    size?: number;
  }): Promise<PaginatedResponse<ExchangeRequest>> => {
    return axiosClient.get(ENDPOINTS.EXCHANGE.MY_EXCHANGES, {
      params,
    }) as unknown as Promise<PaginatedResponse<ExchangeRequest>>;
  },
};
