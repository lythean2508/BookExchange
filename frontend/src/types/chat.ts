export interface ConversationPartner {
  user_id: number;
  full_name: string;
  avatar: string;
  university: string; // VD: "UIT", "USSH", "Bách Khoa"
  is_online: boolean;
  response_time?: string; // VD: "Phản hồi trong 5 phút"
}

export interface ConversationLastMessage {
  content: string;
  created_at: string; // VD: "Vừa xong", "2 giờ trước"
  is_read: boolean;
}

export interface ConversationTradeContext {
  type: 'EXCHANGE' | 'SELL' | 'GIVEAWAY';
  title: string; // VD: "⇄ Đổi Arduino ⇄ Vi tích phân" hoặc "Casio fx-580VN X"
  subtitle?: string;
}

export interface ConversationItem {
  conversation_id: number;
  item_id?: number;
  partner: ConversationPartner;
  last_message: ConversationLastMessage;
  trade_context?: ConversationTradeContext;
}

export type ChatMessageType = 'TEXT' | 'IMAGE' | 'ITEM_OFFER' | 'MEETING_LOCATION';

export interface ChatMessageAttachment {
  image_url?: string;
  title?: string;
  caption?: string;
}

export interface ChatMessage {
  message_id: number;
  conversation_id: number;
  sender_id: number; // So sánh với currentUserId (mặc định 99) để chia bên trái/phải
  content: string;
  message_type: ChatMessageType;
  created_at: string;
  is_read?: boolean;
  attachment?: ChatMessageAttachment;
}

export type MessageFilterTab = 'ALL' | 'UNREAD' | 'EXCHANGE';

export interface MessageDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: ConversationItem[];
  selectedConversationId?: number | null;
  onSelectConversation: (conversation: ConversationItem) => void;
  fullPage?: boolean;
  totalConversations: number;
  inboxStatus: ChatLoadStatus;
  hasMoreConversations: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  onRefresh: () => void;
  className?: string;
}

export interface FloatingChatWindowProps {
  onSendImage: (file: File) => Promise<boolean>;
  isOpen: boolean;
  onClose: () => void;
  conversation: ConversationItem;
  messages: ChatMessage[];
  currentUserId?: number;
  onSendMessage: (
    content: string,
    type?: ChatMessageType,
    attachment?: ChatMessageAttachment
  ) => Promise<boolean>;
  historyStatus: ChatLoadStatus;
  onRetryHistory: () => void;
  onReadingChange: (reading: boolean) => void;
  className?: string;
}

export type ChatLoadStatus = 'loading' | 'ready' | 'error';

export interface MessageNavButtonProps {
  className?: string;
}

export interface OpenChatWithPartnerParams {
  partnerId?: number;
  partnerName: string;
  partnerSchool?: string;
  partnerAvatar?: string;
  itemId?: number;
  itemTitle?: string;
  tradeType?: 'EXCHANGE' | 'SELL' | 'GIVEAWAY';
  initialMessage?: string;
}

export interface ChatContextType {
  sendImage: (file: File) => Promise<boolean>;
  conversations: ConversationItem[];
  messagesMap: Record<number, ChatMessage[]>;
  activeConversation: ConversationItem;
  unreadCount: number;
  totalConversations: number;
  inboxStatus: ChatLoadStatus;
  hasMoreConversations: boolean;
  isLoadingMore: boolean;
  loadMoreConversations: () => void;
  refreshInbox: () => void;
  historyStatus: ChatLoadStatus;
  retryHistory: () => void;
  setReading: (reading: boolean) => void;
  isDropdownOpen: boolean;
  isChatWindowOpen: boolean;
  openMessageDropdown: () => void;
  closeMessageDropdown: () => void;
  toggleMessageDropdown: () => void;
  selectConversation: (item: ConversationItem) => void;
  closeChatWindow: () => void;
  sendMessage: (
    content: string,
    type?: ChatMessageType,
    attachment?: ChatMessageAttachment
  ) => Promise<boolean>;
  openChatWithPartner: (params: OpenChatWithPartnerParams) => void;
}
