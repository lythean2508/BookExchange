import assert from 'node:assert/strict';
import { test } from 'node:test';

import { mergeChatMessages } from '../src/features/chat/utils/messageState.ts';
import type { ChatMessage } from '../src/types/chat.ts';

function message(id: number, sender: number, isRead = false): ChatMessage {
  return {
    message_id: id,
    conversation_id: 12,
    sender_id: sender,
    content: String(id),
    message_type: 'TEXT',
    created_at: '',
    is_read: isRead,
  };
}

test('history fills gaps after a disconnect and deduplicates out-of-order socket messages', () => {
  const cached = [message(1, 1, true), message(4, 2)];
  const downloaded = [message(1, 1), message(2, 2), message(4, 2), message(3, 1)];
  const merged = mergeChatMessages(cached, downloaded, new Map());
  assert.deepEqual(merged.map(item => item.message_id), [1, 2, 3, 4]);
  assert.equal(merged[0].is_read, true);
});

test('a receipt also marks late history, only for messages from the other user through that ID', () => {
  const incoming = [message(1, 1), message(2, 2), message(3, 1), message(4, 1)];
  const merged = mergeChatMessages([], incoming, new Map([[2, 3]]));
  assert.deepEqual(merged.map(item => item.is_read), [true, false, true, false]);
  assert.equal(incoming[0].is_read, false);
});
