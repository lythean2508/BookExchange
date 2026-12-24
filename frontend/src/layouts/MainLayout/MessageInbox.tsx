import { useChat } from '@/context/ChatContext';

import { MessageDropdown } from './MessageDropdown';

export default function MessageInbox({ fullPage = false }: { fullPage?: boolean }) {
  const chat = useChat();
  return (
    <MessageDropdown
      isOpen={fullPage || chat.isDropdownOpen}
      fullPage={fullPage}
      onClose={chat.closeMessageDropdown}
      conversations={chat.conversations}
      selectedConversationId={chat.activeConversation.conversation_id}
      onSelectConversation={chat.selectConversation}
      totalConversations={chat.totalConversations}
      inboxStatus={chat.inboxStatus}
      hasMoreConversations={chat.hasMoreConversations}
      isLoadingMore={chat.isLoadingMore}
      onLoadMore={chat.loadMoreConversations}
      onRefresh={chat.refreshInbox}
      className={fullPage ? 'mx-auto my-5 sm:my-8' : ''}
    />
  );
}
