import { axiosClient } from '@/api/axiosClient';
import { ENDPOINTS } from '@/api/endpoints';
import {
  ApiResponse,
  ChatMessageCreateRequest,
  ChatMessageCursorPage,
  ChatMessageDTO,
  ConversationCreateRequest,
  ConversationDTO,
  PaginatedResponse,
  ReadReceiptRequest,
} from '@/types/api';

import { GetConversationsParams, GetMessagesParams } from '../types';

export const chatApi = {
  uploadImage: (id: number, file: File): Promise<ApiResponse<ChatMessageDTO>> => {
    const form = new FormData(); form.append('file', file);
    return axiosClient.post(ENDPOINTS.CONVERSATIONS.IMAGES(id), form);
  },
  /**
   * Mở hoặc lấy lại hội thoại theo bài đăng & đối tác (POST /api/v1/conversations)
   */
  createOrGetConversation: (
    payload: ConversationCreateRequest
  ): Promise<ApiResponse<ConversationDTO>> => {
    return axiosClient.post(ENDPOINTS.CONVERSATIONS.CREATE, payload);
  },

  /**
   * Hộp thư của tôi (GET /api/v1/me/conversations)
   */
  getMyConversations: (
    params?: GetConversationsParams,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<ConversationDTO>> => {
    return axiosClient.get(ENDPOINTS.CONVERSATIONS.MY_CONVERSATIONS, {
      params, signal,
    }) as unknown as Promise<PaginatedResponse<ConversationDTO>>;
  },

  /**
   * Chi tiết một hội thoại (GET /api/v1/conversations/{conversationId})
   */
  getConversationDetail: (
    conversationId: string | number
  ): Promise<ApiResponse<ConversationDTO>> => {
    return axiosClient.get(ENDPOINTS.CONVERSATIONS.DETAIL(conversationId));
  },

  /**
   * Lịch sử tin nhắn theo con trỏ afterId (GET /api/v1/conversations/{conversationId}/messages)
   */
  getMessages: (
    conversationId: string | number,
    params?: GetMessagesParams,
    signal?: AbortSignal,
  ): Promise<ApiResponse<ChatMessageCursorPage>> => {
    return axiosClient.get(ENDPOINTS.CONVERSATIONS.MESSAGES(conversationId), {
      params, signal,
    });
  },

  /**
   * Gửi tin nhắn riêng TEXT / IMAGE URL (POST /api/v1/conversations/{conversationId}/messages)
   */
  sendMessage: (
    conversationId: string | number,
    payload: ChatMessageCreateRequest
  ): Promise<ApiResponse<ChatMessageDTO>> => {
    return axiosClient.post(
      ENDPOINTS.CONVERSATIONS.MESSAGES(conversationId),
      payload
    );
  },

  /**
   * Đánh dấu đã đọc đến throughMessageId (PUT /api/v1/conversations/{conversationId}/read-receipt)
   */
  markAsRead: (
    conversationId: string | number,
    payload: ReadReceiptRequest
  ): Promise<ApiResponse<null>> => {
    return axiosClient.put(
      ENDPOINTS.CONVERSATIONS.READ_RECEIPT(conversationId),
      payload
    );
  },
};
