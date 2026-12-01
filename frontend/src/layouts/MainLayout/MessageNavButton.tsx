import { useAuth } from '@/context/AuthContext';
import React, { useRef, useEffect } from 'react';
import { MessageSquare } from 'lucide-react';

import type { MessageNavButtonProps } from '@/types';
import { useChat } from '@/context/ChatContext';
import { useClickOutside } from '@/hooks/useClickOutside';
import { useToast } from '@/components/feedback/Toast';

import { MessageDropdown } from './MessageDropdown';
import { FloatingChatWindow } from './FloatingChatWindow';

export const MessageNavButton: React.FC<MessageNavButtonProps> = ({
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const {user}=useAuth();
  const { showToast } = useToast();

  const {
    conversations,
    messagesMap,
    activeConversation,
    unreadCount,
    isDropdownOpen,
    isChatWindowOpen,
    toggleMessageDropdown,
    closeMessageDropdown,
    selectConversation,
    closeChatWindow,
    sendMessage,
    sendImage,
    scheduleMeetup,
  } = useChat();

  useClickOutside(
    containerRef,
    () => {
      if (isDropdownOpen) closeMessageDropdown();
    },
    isDropdownOpen
  );

  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMessageDropdown();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDropdownOpen, closeMessageDropdown]);

  const handleNewMessage = () => {
    showToast({
      type: 'info',
      message: 'Chọn bạn học trong danh bạ hoặc trên bài đăng để nhắn tin!',
    });
  };

  const currentMessages = messagesMap[activeConversation.conversation_id] || [];

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Icon Tin nhắn kích hoạt */}
      <button
        type="button"
        aria-label="Tin nhắn"
        aria-haspopup="dialog"
        aria-expanded={isDropdownOpen}
        onClick={toggleMessageDropdown}
        className={`p-2 rounded-full transition-colors relative cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#9E3D00]/20 ${
          isDropdownOpen || isChatWindowOpen
            ? 'bg-[#F3E9DD] text-[#9E3D00]'
            : 'text-[#756A63] hover:text-[#2D241E] hover:bg-[#F3E9DD]/60'
        }`}
      >
        <MessageSquare className="w-5 h-5 stroke-[2.2]" />

        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#9E3D00] ring-2 ring-white" />
        )}
      </button>

      {/* 1. Dropdown Danh sách Tin nhắn */}
      {isDropdownOpen && (
        <div className="absolute top-full right-0 mt-3 z-50">
          <MessageDropdown
            isOpen={isDropdownOpen}
            onClose={closeMessageDropdown}
            conversations={conversations}
            selectedConversationId={activeConversation?.conversation_id}
            onSelectConversation={selectConversation}
            onNewMessage={handleNewMessage}
          />
        </div>
      )}

      {/* 2. Cửa sổ Chat Trực tiếp Nổi (luôn neo góc dưới phải viewport) */}
      {isChatWindowOpen && (
        <div className="fixed bottom-4 right-4 sm:right-6 z-50">
          <FloatingChatWindow
            key={activeConversation.conversation_id}
            isOpen={isChatWindowOpen}
            onClose={closeChatWindow}
            conversation={activeConversation}
            messages={currentMessages}
            currentUserId={Number(user?.id)||0}
            onSendMessage={sendMessage}
            onSendImage={sendImage}
            onScheduleMeetup={scheduleMeetup}
          />
        </div>
      )}
    </div>
  );
};

export default MessageNavButton;
