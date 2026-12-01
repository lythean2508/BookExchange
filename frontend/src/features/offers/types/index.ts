import { ExchangeRequest } from '@/features/posts/types';

export type OfferDirectionTab = 'ALL' | 'SENT' | 'RECEIVED';
export type OfferStatusFilter = 'ALL' | 'ACTIVE' | 'PENDING' | 'COMPLETED';

export interface GetMyOffersParams {
  direction?: OfferDirectionTab;
  status?: string;
  page?: number;
  size?: number;
}

export interface OfferConfirmPayload {
  role?: 'SENDER' | 'RECEIVER';
}

export interface OfferReviewPayload {
  score: number;
  comment?: string;
}

export interface OfferTabsProps {
  direction: OfferDirectionTab;
  statusFilter: OfferStatusFilter;
  directionCounts: {
    all: number;
    sent: number;
    received: number;
  };
  statusCounts: {
    all: number;
    active: number;
    pending: number;
    completed: number;
  };
  onDirectionChange: (direction: OfferDirectionTab) => void;
  onStatusFilterChange: (status: OfferStatusFilter) => void;
  className?: string;
}

export interface OfferCardProps {
  offer: ExchangeRequest;
  currentUserId: number;
  isProcessing?: boolean;
  onViewPost: (itemId: number) => void;
  onViewDetail?: (offer: ExchangeRequest) => void;
  onConfirmHandover: (offer: ExchangeRequest) => void;
  onCancelOffer: (offer: ExchangeRequest) => void;
  onAcceptOffer: (offer: ExchangeRequest) => void;
  onRejectOffer: (offer: ExchangeRequest) => void;
  onMessagePartner: (offer: ExchangeRequest) => void;
  onOpenReview: (offer: ExchangeRequest) => void;
  className?: string;
}

export interface OfferDetailModalProps {
  isOpen: boolean;
  requestId: number | null;
  initialOffer?: ExchangeRequest | null;
  currentUserId: number;
  isProcessing?: boolean;
  onClose: () => void;
  onViewPost: (itemId: number) => void;
  onConfirmHandover: (offer: ExchangeRequest) => void;
  onCancelOffer: (offer: ExchangeRequest) => void;
  onAcceptOffer: (offer: ExchangeRequest) => void;
  onRejectOffer: (offer: ExchangeRequest) => void;
  onMessagePartner: (offer: ExchangeRequest) => void;
  onOpenReview: (offer: ExchangeRequest) => void;
}

export interface OfferQuickMessageModalProps {
  isOpen: boolean;
  offer: ExchangeRequest | null;
  partnerName: string;
  onClose: () => void;
  onSendSuccess?: () => void;
}

export interface OfferQuickReviewModalProps {
  isOpen: boolean;
  offer: ExchangeRequest | null;
  partnerName: string;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (requestId: number, payload: OfferReviewPayload) => void;
}
