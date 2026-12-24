import type { ChatMessage } from '../../../types/chat.ts';

export function mergeChatMessages(
  current: ChatMessage[],
  incoming: ChatMessage[],
  readThrough: ReadonlyMap<number, number>,
): ChatMessage[] {
  const messages = new Map(current.map(message => [message.message_id, message]));
  for (const message of incoming) {
    const known = messages.get(message.message_id);
    messages.set(message.message_id, known?.is_read && !message.is_read
      ? { ...message, is_read: true }
      : message);
  }
  return [...messages.values()].sort((a, b) => a.message_id - b.message_id).map(message => {
    for (const [reader, through] of readThrough) {
      if (!message.is_read && reader !== message.sender_id && message.message_id <= through) {
        return { ...message, is_read: true };
      }
    }
    return message;
  });
}
