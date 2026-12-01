export interface ExchangeCreate {
  offeredItemId?: number | null;
  compensationAmount?: number;
  meetingLocation?: string | null;
  meetingTime?: string | null;
  note?: string | null;
}

export interface ExchangeDecision {
  accept: boolean;
}

export type ExchangeRequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'SENDER_CONFIRMED'
  | 'RECEIVER_CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface ExchangeItemDTO {
  itemId: number;
  ownerId: number;
  title: string;
  tradeType: string;
  status: string;
  price?: number | null;
  conditionPercent?: number;
  thumbnailUrl?: string;
  courseCode?: string;
  postCode?: string;
}

export interface ExchangePartnerDTO {
  userId: number;
  fullName: string;
  schoolShort?: string;
  trustScore?: number;
}

export interface ExchangeRequest {
  requestId: number;
  senderId: number;
  receiverId: number;
  targetItemId: number;
  offeredItemId?: number | null;
  compensationAmount?: number;
  meetingLocation?: string | null;
  meetingTime?: string | null;
  note?: string | null;
  status: ExchangeRequestStatus;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string | null;
  reviewScore?: number | null;
  senderReviewScore?: number | null;
  receiverReviewScore?: number | null;
  reviewComment?: string | null;
  targetItem?: ExchangeItemDTO;
  offeredItem?: ExchangeItemDTO | null;
  sender?: ExchangePartnerDTO;
  receiver?: ExchangePartnerDTO;
}
