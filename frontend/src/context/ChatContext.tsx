import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';

import type { ChatMessageDTO, ConversationDTO } from '@/types/api';
import type { ChatContextType, ChatLoadStatus, ChatMessage, ConversationItem } from '@/types';
import { useToast } from '@/components/feedback/Toast';
import { chatApi } from '@/features/chat/api/chatApi';
import { UniPassChatSocket } from '@/features/chat/api/chatSocket';
import { chatKeys } from '@/features/chat/hooks/chatKeys';
import type { ChatReadReceipt } from '@/features/chat/types';
import { conversationPreview } from '@/features/chat/utils/conversationPreview';
import { mergeChatMessages } from '@/features/chat/utils/messageState';
import { mapKeys } from '@/features/maps/hooks/mapKeys';
import { notificationKeys } from '@/features/notifications/hooks/notificationKeys';
import { invalidateOfferRelatedQueries } from '@/features/offers/hooks/invalidateOfferQueries';

import { useAuth } from './AuthContext';

const PAGE_SIZE = 50;
const EMPTY: ConversationItem = {
  conversation_id: 0,
  partner: { user_id: 0, full_name: 'Chọn hội thoại', avatar: '/placeholder.svg', university: '', is_online: false },
  last_message: { content: '', created_at: '', is_read: true },
};
const Context = createContext<ChatContextType | undefined>(undefined);

function mapMessage(dto: ChatMessageDTO): ChatMessage {
  return {
    message_id: dto.messageId,
    conversation_id: dto.conversationId,
    sender_id: dto.senderId,
    content: dto.content,
    message_type: dto.messageType,
    is_read: dto.isRead,
    created_at: new Date(dto.createdAt).toLocaleString('vi-VN'),
    attachment: dto.messageType === 'IMAGE' ? { image_url: dto.content } : undefined,
  };
}

function mapConversation(dto: ConversationDTO): ConversationItem {
  return {
    conversation_id: dto.conversationId,
    item_id: dto.itemId,
    partner: {
      user_id: dto.otherUser.userId,
      full_name: dto.otherUser.fullName,
      avatar: dto.otherUser.avatar || '/placeholder.svg',
      university: '',
      is_online: false,
    },
    last_message: {
      content: conversationPreview(dto),
      created_at: dto.lastMessageAt ? new Date(dto.lastMessageAt).toLocaleString('vi-VN') : '',
      is_read: dto.unreadCount === 0,
    },
    trade_context: { type: dto.tradeType === 'SALE' ? 'SELL' : dto.tradeType ?? 'EXCHANGE', title: dto.item.title },
  };
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = Number(user?.id) || 0;
  return <ChatSession key={userId} userId={userId}>{children}</ChatSession>;
}

function ChatSession({ userId, children }: { userId: number; children: ReactNode }) {
  const { showToast } = useToast();
  const cache = useQueryClient();
  const [selected, setSelected] = useState(EMPTY);
  const [messagesMap, setMessages] = useState<Record<number, ChatMessage[]>>({});
  const [isDropdownOpen, setDropdown] = useState(false);
  const [isChatWindowOpen, setWindow] = useState(false);
  const [isReading, setReading] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState === 'visible');
  const [history, setHistory] = useState<{ id: number; status: ChatLoadStatus }>({ id: 0, status: 'loading' });
  const [historyRevision, reloadHistory] = useReducer(revision => revision + 1, 0);
  const mounted = useRef(false);
  const receipts = useRef(new Map<number, Map<number, number>>());

  const inbox = useInfiniteQuery({
    queryKey: chatKeys.inbox(userId),
    queryFn: ({ pageParam, signal }) => chatApi.getMyConversations({ page: pageParam, size: PAGE_SIZE }, signal),
    initialPageParam: 0,
    getNextPageParam: ({ meta }) => meta.hasNextPage ? meta.page + 1 : undefined,
    enabled: userId > 0,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
  const conversations = Array.from(new Map(inbox.data?.pages.flatMap(page =>
    page.data.map(dto => [dto.conversationId, mapConversation(dto)] as const),
  )).values());
  const activeConversation = conversations.find(row => row.conversation_id === selected.conversation_id) ?? selected;
  const openId = isChatWindowOpen ? selected.conversation_id : 0;

  const refreshInbox = useCallback(() => {
    void cache.invalidateQueries({ queryKey: chatKeys.inbox(userId) });
  }, [cache, userId]);

  const applyReceipt = useCallback(({ conversationId, readerId, throughMessageId }: ChatReadReceipt) => {
    if (!conversationId || !readerId || !throughMessageId) return;
    const byReader = receipts.current.get(conversationId) ?? new Map<number, number>();
    if ((byReader.get(readerId) ?? 0) >= throughMessageId) return;
    const updated = new Map(byReader).set(readerId, throughMessageId);
    receipts.current.set(conversationId, updated);
    setMessages(previous => {
      const current = previous[conversationId];
      return current ? { ...previous, [conversationId]: mergeChatMessages(current, [], updated) } : previous;
    });
  }, []);

  const merge = useCallback((id: number, incoming: ChatMessageDTO[]) => {
    const readThrough = receipts.current.get(id) ?? new Map<number, number>();
    setMessages(previous => ({
      ...previous,
      [id]: mergeChatMessages(previous[id] ?? [], incoming.map(mapMessage), readThrough),
    }));
  }, []);

  useEffect(() => {
    mounted.current = true;
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      mounted.current = false;
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    const socket = new UniPassChatSocket(event => {
      if (!active) return;
      switch (event.type) {
        case 'AUTHENTICATED':
          refreshInbox();
          reloadHistory();
          void cache.invalidateQueries({ queryKey: notificationKeys.all });
          break;
        case 'MESSAGE_CREATED':
          merge(event.data.conversationId, [event.data]);
          refreshInbox();
          break;
        case 'MESSAGES_READ':
          applyReceipt(event.data);
          if (event.data.readerId === userId) refreshInbox();
          break;
        case 'NOTIFICATION_CREATED':
        case 'NOTIFICATIONS_AVAILABLE':
        case 'NOTIFICATIONS_READ':
          void cache.invalidateQueries({ queryKey: notificationKeys.all });
          break;
        case 'MEETING_UPDATED':
        case 'EXCHANGE_UPDATED':
          void cache.invalidateQueries({ queryKey: mapKeys.meetings });
          void invalidateOfferRelatedQueries(cache);
          break;
      }
    });
    socket.connect();
    return () => {
      active = false;
      socket.disconnect();
    };
  }, [userId, cache, refreshInbox, merge, applyReceipt]);

  useEffect(() => {
    if (!userId || !openId) return;
    const controller = new AbortController();
    const { signal } = controller;
    setHistory({ id: openId, status: 'loading' });
    async function syncHistory() {
      const messages: ChatMessageDTO[] = [];
      let afterId = 0;
      while (!signal.aborted) {
        const { data } = await chatApi.getMessages(openId, { afterId, size: PAGE_SIZE }, signal);
        messages.push(...data.content);
        if (!data.hasMore || data.nextAfterId <= afterId) break;
        afterId = data.nextAfterId;
      }
      if (signal.aborted) return;
      merge(openId, messages);
      setHistory({ id: openId, status: 'ready' });
    }
    void syncHistory().catch(() => {
      if (!signal.aborted) setHistory({ id: openId, status: 'error' });
    });
    return () => controller.abort();
  }, [userId, openId, historyRevision, merge]);

  const unreadThrough = messagesMap[openId]
    ?.filter(message => message.sender_id !== userId && !message.is_read).at(-1)?.message_id;
  const historyReady = history.id === openId && history.status === 'ready';
  useEffect(() => {
    if (!userId || !openId || !isReading || !pageVisible || !historyReady || !unreadThrough) return;
    void chatApi.markAsRead(openId, { throughMessageId: unreadThrough }).then(() => {
      if (!mounted.current) return;
      applyReceipt({ conversationId: openId, readerId: userId, throughMessageId: unreadThrough });
      refreshInbox();
    }).catch(() => { /* The next history sync can retry the receipt. */ });
  }, [userId, openId, isReading, pageVisible, historyReady, unreadThrough, applyReceipt, refreshInbox]);

  const selectConversation: ChatContextType['selectConversation'] = row => {
    setSelected(row);
    setWindow(true);
    setDropdown(false);
  };

  const sendMessage: ChatContextType['sendMessage'] = async (content, type = 'TEXT', attachment) => {
    if (!userId || !openId) return false;
    try {
      const messageType = type === 'IMAGE' ? 'IMAGE' : 'TEXT';
      const { data } = await chatApi.sendMessage(openId, {
        messageType,
        content: messageType === 'IMAGE' ? attachment?.image_url || content : content,
      });
      if (!mounted.current) return false;
      merge(openId, [data]);
      refreshInbox();
      return true;
    } catch (error) {
      if (mounted.current) showToast({ type: 'error', message: (error as Error).message || 'Không gửi được tin nhắn.' });
      return false;
    }
  };

  const sendImage: ChatContextType['sendImage'] = async file => {
    if (!userId || !openId) return false;
    try {
      const { data } = await chatApi.uploadImage(openId, file);
      if (!mounted.current) return false;
      merge(openId, [data]);
      refreshInbox();
      return true;
    } catch (error) {
      if (mounted.current) showToast({ type: 'error', message: (error as Error).message || 'Không gửi được ảnh.' });
      return false;
    }
  };

  const openChatWithPartner: ChatContextType['openChatWithPartner'] = async params => {
    if (!userId) {
      showToast({ type: 'info', message: 'Vui lòng đăng nhập để nhắn tin.' });
      return;
    }
    if (!params.itemId || !params.partnerId) {
      showToast({ type: 'info', message: 'Chọn một bài đăng để mở hội thoại.' });
      return;
    }
    try {
      const { data } = await chatApi.createOrGetConversation({ itemId: params.itemId, otherUserId: params.partnerId });
      if (!mounted.current) return;
      selectConversation(mapConversation(data));
      refreshInbox();
      if (params.initialMessage) {
        const { data: message } = await chatApi.sendMessage(data.conversationId, { messageType: 'TEXT', content: params.initialMessage });
        if (!mounted.current) return;
        merge(data.conversationId, [message]);
        refreshInbox();
      }
    } catch (error) {
      if (mounted.current) showToast({ type: 'error', message: (error as Error).message || 'Không mở được hội thoại.' });
    }
  };

  const value: ChatContextType = {
    conversations,
    messagesMap,
    activeConversation,
    unreadCount: conversations.filter(row => !row.last_message.is_read).length,
    totalConversations: inbox.data?.pages[0]?.meta.totalItems ?? 0,
    inboxStatus: inbox.isPending ? 'loading' : inbox.isError ? 'error' : 'ready',
    hasMoreConversations: inbox.hasNextPage,
    isLoadingMore: inbox.isFetchingNextPage,
    loadMoreConversations: () => {
      if (inbox.hasNextPage && !inbox.isFetching) void inbox.fetchNextPage({ cancelRefetch: false });
    },
    refreshInbox,
    historyStatus: history.id === openId ? history.status : 'loading',
    retryHistory: reloadHistory,
    setReading,
    isDropdownOpen,
    isChatWindowOpen,
    openMessageDropdown: () => setDropdown(true),
    closeMessageDropdown: () => setDropdown(false),
    toggleMessageDropdown: () => setDropdown(value => !value),
    selectConversation,
    closeChatWindow: () => { setWindow(false); setReading(false); },
    sendMessage,
    sendImage,
    openChatWithPartner,
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useChat = () => {
  const value = useContext(Context);
  if (!value) throw new Error('ChatProvider is required');
  return value;
};
