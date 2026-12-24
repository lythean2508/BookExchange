import { ChatMessageDTO } from '@/types/api';

export interface ChatMeetingProps {
  itemId: number;
  partnerId: number;
  currentUserId: number;
}

export interface GetConversationsParams {
  page?: number;
  size?: number;
}

export interface GetMessagesParams {
  afterId?: number;
  size?: number;
}

export interface ChatReadReceipt {
  conversationId: number;
  throughMessageId: number;
  readerId: number;
}

export type ChatWsEventPayload =
  | { type: 'AUTHENTICATED' | 'PONG' }
  | { type: 'MESSAGE_CREATED'; data: ChatMessageDTO }
  | { type: 'MESSAGES_READ'; data: ChatReadReceipt }
  | { type: 'NOTIFICATION_CREATED' | 'NOTIFICATIONS_AVAILABLE' | 'NOTIFICATIONS_READ' | 'MEETING_UPDATED' | 'EXCHANGE_UPDATED' | 'ERROR' };
