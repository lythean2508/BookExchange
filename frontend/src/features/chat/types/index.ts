import { ChatMessageDTO } from '@/types/api';

export type ChatSocketStatus =
  | 'DISCONNECTED'
  | 'CONNECTING'
  | 'AUTHENTICATING'
  | 'CONNECTED';

export interface GetConversationsParams {
  page?: number;
  size?: number;
}

export interface GetMessagesParams {
  afterId?: number;
  size?: number;
}

export interface ChatWsEventPayload {
  data?: ChatMessageDTO | {conversationId?:number;throughMessageId?:number;readerId?:number};
  type: 'AUTH_OK' | 'MESSAGE_CREATED' | 'MESSAGES_READ' | 'ERROR' | string;
  conversationId?: number;
  message?: ChatMessageDTO;
  throughMessageId?: number;
  readerId?: number;
  error?: string;
}
