import { ENV } from '@/configs/env';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Bell } from 'lucide-react';
import type { NotificationItem, NotificationBellButtonProps } from '@/types';
import { mockNotifications } from '@/mocks/data/ui/notifications';
import { useChat } from '@/context/ChatContext';
import { NotificationDropdown } from './NotificationDropdown';
import { useClickOutside } from '@/hooks/useClickOutside';
import { useToast } from '@/components/feedback/Toast';

export const NotificationBellButton: React.FC<NotificationBellButtonProps> = ({
  notifications: initialNotifications = ENV.USE_MOCK ? mockNotifications : [],
  onNavigateToNotifications,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const { showToast } = useToast();
  const { openChatWithPartner } = useChat();

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  // Close on outside click
  useClickOutside(containerRef, () => {
    if (isOpen) setIsOpen(false);
  }, isOpen);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleMarkAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({ ...item, is_read: true }))
    );
    showToast({
      type: 'success',
      message: '✓ Đã đánh dấu tất cả thông báo là đã đọc!',
    });
  };

  const handleItemClick = (item: NotificationItem) => {
    // Mark as read
    setNotifications((prev) =>
      prev.map((n) =>
        n.notification_id === item.notification_id ? { ...n, is_read: true } : n
      )
    );

    if (item.notification_id === 0) {
      setIsOpen(false);
      if (onNavigateToNotifications) {
        onNavigateToNotifications();
      } else {
        showToast('📑 Mở toàn bộ trang trung tâm thông báo.');
      }
      return;
    }

    if (item.type === 'EXCHANGE_OFFER') {
      showToast({
        type: 'info',
        message: `🔄 Mở chi tiết đề xuất đổi: ${item.metadata?.offered_item_title || 'Món đồ'}!`,
      });
    } else if (item.type === 'CHAT_MESSAGE') {
      setIsOpen(false);
      openChatWithPartner({
        partnerName: item.sender?.full_name || 'Bạn học UniPass',
        partnerAvatar: item.sender?.avatar,
      });
    } else if (item.type === 'SYSTEM_APPROVAL') {
      showToast({
        type: 'success',
        message: '✅ Tin đăng của bạn đã được kiểm duyệt hợp lệ!',
      });
    } else {
      showToast({
        type: 'info',
        message: '⭐ Mở giao diện đánh giá tín nhiệm người dùng.',
      });
    }
  };

  const handleViewOfferDetail = (item: NotificationItem) => {
    // Mark as read
    setNotifications((prev) =>
      prev.map((n) =>
        n.notification_id === item.notification_id ? { ...n, is_read: true } : n
      )
    );
    setIsOpen(false);
    showToast({
      type: 'info',
      message: `👁 Đang xem chi tiết món đổi: "${item.metadata?.offered_item_title}"!`,
    });
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Icon Chuông thông báo kích hoạt */}
      <button
        type="button"
        aria-label="Thông báo"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={handleToggle}
        className={`p-2 rounded-full transition-colors relative cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#9E3D00]/20 ${
          isOpen
            ? 'bg-[#F3E9DD] text-[#9E3D00]'
            : 'text-[#756A63] hover:text-[#2D241E] hover:bg-[#F3E9DD]/60'
        }`}
      >
        <Bell className="w-5 h-5 stroke-[2.2]" />

        {/* Huy hiệu chấm cam/đỏ góc trên phải */}
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#9E3D00] ring-2 ring-white" />
        )}
      </button>

      {/* Khung Dropdown Popover */}
      <NotificationDropdown
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllAsRead}
        onItemClick={handleItemClick}
        onViewOfferDetail={handleViewOfferDetail}
      />
    </div>
  );
};

export default NotificationBellButton;
