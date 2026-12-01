export type NotificationType =
  | 'SYSTEM_APPROVAL'
  | 'EXCHANGE_OFFER'
  | 'CHAT_MESSAGE'
  | 'TRANSACTION_REVIEW';

export interface NotificationSender {
  user_id: number;
  full_name: string;
  avatar: string;
  faculty_campus?: string; // Ví dụ: "SV Khoa MMT - UIT"
}

export interface NotificationMetadata {
  offered_item_title?: string;
  target_item_title?: string;
  meeting_location?: string;
  target_user_name?: string;
  badge_label?: string; // Ví dụ: "Đã kiểm duyệt"
}

export interface NotificationItem {
  notification_id: number;
  user_id: number;
  title: string;
  message: string;
  type: NotificationType;
  reference_id: number; // ID tương ứng của item_id, request_id, hoặc conversation_id
  is_read: boolean;
  created_at: string;
  sender?: NotificationSender;
  metadata?: NotificationMetadata;
}

export type NotificationFilterTab = 'ALL' | 'UNREAD' | 'EXCHANGE';

export interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllAsRead: () => void;
  onItemClick: (item: NotificationItem) => void;
  onViewOfferDetail?: (item: NotificationItem) => void;
  className?: string;
}

export interface NotificationBellButtonProps {
  notifications?: NotificationItem[];
  onNavigateToNotifications?: () => void;
  className?: string;
}
