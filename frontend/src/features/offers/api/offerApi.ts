import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import {
  ApiResponse,
  CreatedReviewDTO,
  PaginatedResponse,
} from '@/types/api';
import { ExchangeDecision, ExchangeRequest } from '@/features/posts/types';

import { GetMyOffersParams, OfferReviewPayload } from '../types';

export const offerApi = {
  getMyOffers: (
    params?: GetMyOffersParams,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<ExchangeRequest>> => {
    return axiosClient.get(ENDPOINTS.EXCHANGE.MY_EXCHANGES, {
      params, signal,
    }) as unknown as Promise<PaginatedResponse<ExchangeRequest>>;
  },

  getOfferDetail: (
    requestId: string | number
  ): Promise<ApiResponse<ExchangeRequest>> => {
    return axiosClient.get(ENDPOINTS.EXCHANGE.DETAIL(requestId));
  },

  decideOffer: (
    requestId: string | number,
    payload: ExchangeDecision
  ): Promise<ApiResponse<ExchangeRequest>> => {
    return axiosClient.put(ENDPOINTS.EXCHANGE.DECISION(requestId), payload);
  },

  cancelOffer: (
    requestId: string | number
  ): Promise<ApiResponse<ExchangeRequest>> => {
    return axiosClient.put(ENDPOINTS.EXCHANGE.CANCEL(requestId));
  },

  confirmHandover: (
    requestId: string | number
  ): Promise<ApiResponse<ExchangeRequest>> => {
    return axiosClient.put(ENDPOINTS.EXCHANGE.COMPLETION(requestId));
  },

  submitReview: (
    requestId: string | number,
    payload: OfferReviewPayload
  ): Promise<ApiResponse<CreatedReviewDTO>> => {
    return axiosClient.post(ENDPOINTS.REVIEWS.CREATE_FOR_EXCHANGE(requestId), {
      rating: payload.score,
      comment: payload.comment?.trim() ? payload.comment.trim() : null,
    });
  },
};
