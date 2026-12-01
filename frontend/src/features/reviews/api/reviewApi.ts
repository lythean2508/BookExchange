import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import {
  ApiResponse,
  CreatedReviewDTO,
  CreateReviewRequest,
  ReceivedReviewsResponse,
} from '@/types/api';

import { GetUserReviewsParams } from '../types';

export const reviewApi = {
  /**
   * Đánh giá đối tác sau khi giao dịch COMPLETED (POST /api/v1/exchange-requests/{requestId}/reviews)
   */
  createExchangeReview: (
    requestId: string | number,
    payload: CreateReviewRequest
  ): Promise<ApiResponse<CreatedReviewDTO>> => {
    return axiosClient.post(ENDPOINTS.REVIEWS.CREATE_FOR_EXCHANGE(requestId), payload);
  },

  /**
   * Xem đánh giá & điểm uy tín của người dùng (GET /api/v1/users/{userId}/reviews)
   */
  getUserReviews: (
    userId: string | number,
    params?: GetUserReviewsParams
  ): Promise<ApiResponse<ReceivedReviewsResponse>> => {
    return axiosClient.get(ENDPOINTS.REVIEWS.USER_REVIEWS(userId), { params });
  },
};
