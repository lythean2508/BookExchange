import { ApiImage } from '@/components/ui/ApiImage';
import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Repeat,
  MessageCircle,
  Award,
  Clock,
  MapPin,
  Eye,
  CheckCheck,
  MoreHorizontal,
  BellOff,
} from 'lucide-react';
import type {
  NotificationFilterTab,
  NotificationDropdownProps,
} from '@/types';

// Helper to render bold **text** and italic *text* cleanly
const formatNotificationMessage = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-semibold text-[#2D241E]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={index} className="italic text-[#594E46]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
};

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
  onClose: _onClose,
  notifications,
  onMarkAllAsRead,
  onItemClick,
  onViewOfferDetail,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<NotificationFilterTab>('ALL');

  // Counts
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );
  const exchangeCount = useMemo(
    () => notifications.filter((n) => n.type === 'EXCHANGE_OFFER').length,
    [notifications]
  );

  // Filtered notifications based on activeTab
  const filteredNotifications = useMemo(() => {
    switch (activeTab) {
      case 'UNREAD':
        return notifications.filter((n) => !n.is_read);
      case 'EXCHANGE':
        return notifications.filter((n) => n.type === 'EXCHANGE_OFFER');
      case 'ALL':
      default:
        return notifications;
    }
  }, [activeTab, notifications]);

  if (!isOpen) return null;

  return (
    <div
      role="region"
      aria-label="Thông báo sinh viên"
      style={{
        boxShadow: '0 12px 36px rgba(45, 36, 30, 0.12)',
      }}
      className={`absolute top-full right-0 mt-3 w-[410px] max-w-[calc(100vw-32px)] max-h-[580px] bg-white border border-[#E6DACD]/70 rounded-2xl flex flex-col overflow-hidden z-50 select-none animate-in fade-in-0 zoom-in-95 duration-150 ${className}`}
    >
      {/* ========================================================= */}
      {/* 1. HEADER CỦA POPOVER                                     */}
      {/* ========================================================= */}
      <div className="p-4 pb-3 border-b border-[#EFE6DC] bg-white shrink-0">
        {/* Hàng 1: Tiêu đề + Badge mới + Đã đọc tất cả + Menu */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h2 className="font-heading font-bold text-[18px] text-[#2D241E]">
              Thông báo
            </h2>
            {unreadCount > 0 && (
              <span className="bg-[#FDF3E1] text-[#9E3D00] text-[11px] font-bold px-2.5 py-0.5 rounded-full select-none">
                {unreadCount} mới
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[#756A63]">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllAsRead}
                className="flex items-center gap-1 text-[12px] font-medium hover:text-[#9E3D00] transition-colors cursor-pointer"
                title="Đánh dấu tất cả là đã đọc"
              >
                <CheckCheck className="w-3.5 h-3.5 stroke-[2.2]" />
                <span>Đã đọc tất cả</span>
              </button>
            )}

            <button
              type="button"
              className="p-1 rounded-md hover:bg-[#FAF6F0] hover:text-[#2D241E] transition-colors cursor-pointer"
              title="Tùy chọn thông báo"
              aria-label="Tùy chọn thông báo"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hàng 2: Bộ lọc dạng Segmented Chips */}
        <div className="flex items-center gap-2">
          {/* Chip 1: Tất cả */}
          <button
            type="button"
            onClick={() => setActiveTab('ALL')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
              activeTab === 'ALL'
                ? 'bg-[#7C2D12] text-white shadow-xs'
                : 'bg-[#F3E9DD] text-[#756A63] hover:bg-[#EAE0D3] hover:text-[#2D241E]'
            }`}
          >
            Tất cả ({notifications.length})
          </button>

          {/* Chip 2: Chưa đọc */}
          <button
            type="button"
            onClick={() => setActiveTab('UNREAD')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
              activeTab === 'UNREAD'
                ? 'bg-[#7C2D12] text-white shadow-xs'
                : 'bg-[#F3E9DD] text-[#756A63] hover:bg-[#EAE0D3] hover:text-[#2D241E]'
            }`}
          >
            Chưa đọc ({unreadCount})
          </button>

          {/* Chip 3: Đổi đồ */}
          <button
            type="button"
            onClick={() => setActiveTab('EXCHANGE')}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
              activeTab === 'EXCHANGE'
                ? 'bg-[#7C2D12] text-white shadow-xs'
                : 'bg-[#F3E9DD] text-[#756A63] hover:bg-[#EAE0D3] hover:text-[#2D241E]'
            }`}
          >
            Đổi đồ {exchangeCount > 0 && `(${exchangeCount})`}
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. BODY SCROLLABLE: DANH SÁCH THÔNG BÁO                   */}
      {/* ========================================================= */}
      <div className="overflow-y-auto max-h-[440px] divide-y divide-[#EFE6DC]/50 scrollbar-thin">
        {filteredNotifications.length === 0 ? (
          <div className="py-12 px-6 flex flex-col items-center justify-center text-center text-[#756A63]">
            <BellOff className="w-10 h-10 text-[#C8B8A6] stroke-[1.5] mb-2" />
            <p className="text-[14px] font-medium text-[#2D241E]">
              Không có thông báo nào
            </p>
            <p className="text-[12px] text-[#756A63] mt-1">
              {activeTab === 'UNREAD'
                ? 'Bạn đã đọc toàn bộ thông báo!'
                : 'Các thông báo mới về bài đăng và đổi đồ sẽ xuất hiện ở đây.'}
            </p>
          </div>
        ) : (
          filteredNotifications.map((item) => {
            const isUnread = !item.is_read;

            return (
              <div
                key={item.notification_id}
                onClick={() => onItemClick(item)}
                className={`p-3.5 sm:p-4 hover:bg-[#FAF6F0] transition-colors cursor-pointer flex items-start gap-3 relative group ${
                  isUnread ? 'bg-[#FFFDF9]' : 'bg-white'
                }`}
              >
                {/* 1. Icon/Avatar bên trái */}
                {item.type === 'SYSTEM_APPROVAL' && (
                  <div className="w-10 h-10 rounded-full bg-[#E8F5E9] flex items-center justify-center shrink-0 text-[#1E824C] shadow-xs">
                    <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
                  </div>
                )}

                {item.type === 'EXCHANGE_OFFER' && (
                  <div className="relative w-10 h-10 shrink-0">
                    <ApiImage
                      src={
                        item.sender?.avatar ||
                        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120'
                      }
                      alt={item.sender?.full_name || 'Người dùng'}
                      className="w-10 h-10 rounded-full object-cover border border-[#E6DACD]"
                    />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#1E824C] text-white flex items-center justify-center border-2 border-white shadow-xs">
                      <Repeat className="w-2.5 h-2.5 stroke-[2.5]" />
                    </div>
                  </div>
                )}

                {item.type === 'CHAT_MESSAGE' && (
                  <div className="relative w-10 h-10 shrink-0">
                    <ApiImage
                      src={
                        item.sender?.avatar ||
                        'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=120'
                      }
                      alt={item.sender?.full_name || 'Người dùng'}
                      className="w-10 h-10 rounded-full object-cover border border-[#E6DACD]"
                    />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#D35400] text-white flex items-center justify-center border-2 border-white shadow-xs">
                      <MessageCircle className="w-2.5 h-2.5 stroke-[2.5]" />
                    </div>
                  </div>
                )}

                {item.type === 'TRANSACTION_REVIEW' && (
                  <div className="w-10 h-10 rounded-full bg-[#FDF3E1] flex items-center justify-center shrink-0 text-[#9E3D00] shadow-xs">
                    <Award className="w-5 h-5 stroke-[2.2]" />
                  </div>
                )}

                {/* 2. Nội dung ở giữa */}
                <div className="flex-1 min-w-0 pr-4">
                  <p className="text-[13px] text-[#2D241E] leading-snug font-body">
                    {formatNotificationMessage(item.message)}
                  </p>

                  {/* Nút hành động nhanh dạng 2: Xem chi tiết món đổi */}
                  {item.type === 'EXCHANGE_OFFER' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onViewOfferDetail) {
                          onViewOfferDetail(item);
                        } else {
                          onItemClick(item);
                        }
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F5E9] hover:bg-[#C8E6C9] border border-[#C8E6C9] text-[#1E824C] text-[12px] font-semibold transition-colors cursor-pointer active:scale-95"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Xem chi tiết món đổi</span>
                    </button>
                  )}

                  {/* Highlight tag địa điểm dạng 3: Điểm hẹn KTX */}
                  {item.type === 'CHAT_MESSAGE' &&
                    item.metadata?.meeting_location && (
                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FDF3E1] text-[#9E3D00] text-[11.5px] font-semibold">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.metadata.meeting_location}</span>
                      </div>
                    )}

                  {/* Dòng Meta (Thời gian + Badge) */}
                  <div className="flex items-center gap-1.5 text-[11.5px] text-[#756A63] mt-1.5 font-body">
                    <Clock className="w-3 h-3 text-[#756A63] shrink-0" />
                    <span>{item.created_at}</span>

                    {/* Badge đã kiểm duyệt của Dạng 1 */}
                    {item.metadata?.badge_label && (
                      <>
                        <span>•</span>
                        <span className="text-[#1E824C] font-semibold">
                          {item.metadata.badge_label}
                        </span>
                      </>
                    )}

                    {/* Khoa / Trường của người gửi */}
                    {item.sender?.faculty_campus && (
                      <>
                        <span>•</span>
                        <span className="truncate">
                          {item.sender.faculty_campus}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* 3. Chấm unread bên phải */}
                {isUnread && (
                  <span
                    aria-label="Chưa đọc"
                    className="w-2 h-2 rounded-full bg-[#D35400] shrink-0 mt-2 absolute right-3.5 top-3.5"
                  />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ========================================================= */}
      {/* 3. FOOTER CỦA POPOVER                                     */}
      {/* ========================================================= */}
      <div className="p-3 border-t border-[#EFE6DC] bg-white text-center shrink-0">
        <button
          type="button"
          onClick={() => {
            onItemClick({
              notification_id: 0,
              user_id: 0,
              title: 'Tất cả thông báo',
              message: '',
              type: 'SYSTEM_APPROVAL',
              reference_id: 0,
              is_read: true,
              created_at: '',
            });
          }}
          className="font-body text-[13px] font-bold text-[#9E3D00] hover:text-[#7C2D12] hover:underline transition-colors cursor-pointer"
        >
          Xem tất cả thông báo &gt;
        </button>
      </div>
    </div>
  );
};

export default NotificationDropdown;
