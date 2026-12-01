import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/Toast';

import { offerApi } from '../api/offerApi';
import { OfferReviewPayload } from '../types';
import { invalidateOfferRelatedQueries } from './invalidateOfferQueries';

export const useDecideOffer = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      requestId,
      accept,
    }: {
      requestId: string | number;
      accept: boolean;
    }) => offerApi.decideOffer(requestId, { accept }),
    onSuccess: (_, variables) => {
      invalidateOfferRelatedQueries(queryClient);
      showToast({
        type: 'success',
        message: variables.accept
          ? 'Đã chấp nhận đề xuất. Mở chi tiết giao dịch để chọn điểm hẹn trên bản đồ.'
          : 'Đã từ chối đề xuất trao đổi.',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể xử lý đề xuất lúc này.',
      });
    },
  });
};

export const useCancelOffer = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (requestId: string | number) => offerApi.cancelOffer(requestId),
    onSuccess: () => {
      invalidateOfferRelatedQueries(queryClient);
      showToast({
        type: 'info',
        message: 'Đã hủy yêu cầu xin đồ / đề xuất đổi đồ.',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể hủy yêu cầu lúc này.',
      });
    },
  });
};

export const useConfirmOfferHandover = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: (requestId: string | number) =>
      offerApi.confirmHandover(requestId),
    onSuccess: () => {
      invalidateOfferRelatedQueries(queryClient);
      showToast({
        type: 'success',
        message: 'Đã ghi nhận xác nhận của bạn. Chỉ đánh giá sau khi cả hai bên hoàn tất.',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể xác nhận hoàn tất giao dịch.',
      });
    },
  });
};

export const useReviewOffer = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  return useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: string | number;
      payload: OfferReviewPayload;
    }) => offerApi.submitReview(requestId, payload),
    onSuccess: () => {
      invalidateOfferRelatedQueries(queryClient);
      showToast({
        type: 'success',
        message: 'Đã gửi đánh giá sao và lời cảm ơn tới bạn học!',
      });
    },
    onError: (error: Error) => {
      showToast({
        type: 'error',
        message: error.message || 'Không thể gửi đánh giá lúc này.',
      });
    },
  });
};
