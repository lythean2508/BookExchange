import type { ConversationDTO } from '../../../types/api.ts';

export const conversationPreview = (conversation: ConversationDTO): string =>
  conversation.lastMessageType === 'IMAGE' ? '[Hình ảnh]' : conversation.lastMessageContent ?? 'Chưa có tin nhắn';
