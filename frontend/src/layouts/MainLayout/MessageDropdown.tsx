import { ApiImage } from '@/components/ui/ApiImage';
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  SquarePen,
  RefreshCw,
  X,
  MessageSquareOff,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import type {
  MessageFilterTab,
  MessageDropdownProps,
} from '@/types';

export const MessageDropdown: React.FC<MessageDropdownProps> = ({
  isOpen,
  onClose,
  conversations,
  selectedConversationId,
  onSelectConversation,
  fullPage = false,
  totalConversations,
  inboxStatus,
  hasMoreConversations,
  isLoadingMore,
  onLoadMore,
  onRefresh,
  className = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<MessageFilterTab>('ALL');

  // Unread count
  const unreadCount = useMemo(
    () => conversations.filter((c) => !c.last_message.is_read).length,
    [conversations]
  );

  // Filtered conversations
  const filteredConversations = useMemo(() => {
    let list = conversations;

    // Filter by tab
    if (activeTab === 'UNREAD') {
      list = list.filter((c) => !c.last_message.is_read);
    } else if (activeTab === 'EXCHANGE') {
      list = list.filter((c) => c.trade_context?.type === 'EXCHANGE');
    }

    // Filter by search query
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.partner.full_name.toLowerCase().includes(q) ||
          c.partner.university.toLowerCase().includes(q) ||
          c.last_message.content.toLowerCase().includes(q) ||
          (c.trade_context && c.trade_context.title.toLowerCase().includes(q))
      );
    }

    return list;
  }, [conversations, activeTab, searchQuery]);

  if (!isOpen) return null;

  return (
    <div
      role="region"
      aria-label="Khung tin nhắn sinh viên"
      style={{
        boxShadow: '0 12px 36px rgba(45, 36, 30, 0.14)',
      }}
      className={`bg-white border border-[#E6DACD] rounded-2xl flex flex-col overflow-hidden ${fullPage ? 'w-full max-w-3xl min-h-[440px]' : 'w-[370px] max-w-[calc(100vw-32px)] h-[540px] max-h-[calc(100dvh-125px)] z-50 animate-in fade-in-0 zoom-in-95 duration-150'} ${className}`}
    >
      {/* ========================================================= */}
      {/* 1. HEADER CỦA DROPDOWN                                    */}
      {/* ========================================================= */}
      <div className="p-4 pb-3 border-b border-[#EFE6DC] bg-white shrink-0">
        {/* Hàng 1: Tiêu đề + Badge đếm + Nút soạn tin & Menu */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <h2 className="font-heading font-bold text-[18px] text-[#2D241E]">
              Tin nhắn
            </h2>
            <span className="bg-[#FDF3E1] text-[#9E3D00] text-[11px] font-bold px-2 py-0.5 rounded-full select-none">
              {totalConversations}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[#756A63]">
            <Link
              to={ROUTES.POSTS.LIST}
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-[#FAF6F0] hover:text-[#9E3D00] transition-colors cursor-pointer"
              title="Chọn bài đăng để nhắn tin"
              aria-label="Chọn bài đăng để nhắn tin"
            >
              <SquarePen className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={onRefresh}
              className="p-1.5 rounded-lg hover:bg-[#FAF6F0] hover:text-[#2D241E] transition-colors cursor-pointer"
              title="Tải lại hộp thư"
              aria-label="Tải lại hộp thư"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hàng 2: Thanh tìm kiếm viên thuốc */}
        <div className="h-[36px] bg-[#FAF6F0] border border-[#E6DACD]/60 rounded-full px-3 flex items-center gap-2 mb-3 focus-within:border-[#9E3D00] focus-within:bg-white transition-colors">
          <Search className="w-3.5 h-3.5 text-[#756A63] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm trên Tin nhắn..."
            className="w-full bg-transparent text-[13px] text-[#2D241E] placeholder:text-[#756A63] focus:outline-none font-body"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="p-0.5 text-[#756A63] hover:text-[#2D241E]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Hàng 3: Bộ lọc dạng Tab Chips */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('ALL')}
            className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
              activeTab === 'ALL'
                ? 'bg-[#8B3A00] text-white shadow-xs'
                : 'bg-[#F3E9DD] text-[#756A63] hover:bg-[#EAE0D3] hover:text-[#2D241E]'
            }`}
          >
            Tất cả
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('UNREAD')}
            className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
              activeTab === 'UNREAD'
                ? 'bg-[#8B3A00] text-white shadow-xs'
                : 'bg-[#F3E9DD] text-[#756A63] hover:bg-[#EAE0D3] hover:text-[#2D241E]'
            }`}
          >
            Chưa đọc {unreadCount > 0 && `(${unreadCount})`}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('EXCHANGE')}
            className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
              activeTab === 'EXCHANGE'
                ? 'bg-[#1E824C] text-white shadow-xs'
                : 'bg-[#E8F5E9] text-[#1E824C] hover:bg-[#DCFCE7]'
            }`}
          >
            ⇄ Đổi đồ
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. BODY SCROLLABLE: DANH SÁCH CUỘC HỘI THOẠI               */}
      {/* ========================================================= */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#EFE6DC]/50 scrollbar-thin">
        {inboxStatus === 'loading' && <p role="status" className="p-4 text-sm text-text-muted">Đang tải hội thoại…</p>}
        {inboxStatus === 'error' && <div role="alert" className="space-y-1 p-4 text-sm text-red-700">
          <p>Không tải được hộp thư.</p>
          <button type="button" className="ui-text-link" onClick={onRefresh}>Thử lại</button>
        </div>}
        {filteredConversations.length === 0 && inboxStatus === 'ready' ? (
          <div className="py-12 px-6 flex flex-col items-center justify-center text-center text-[#756A63]">
            <MessageSquareOff className="w-9 h-9 text-[#C8B8A6] stroke-[1.5] mb-2" />
            <p className="text-[13px] font-medium text-[#2D241E]">
              Không tìm thấy cuộc trò chuyện nào
            </p>
            <p className="text-[11.5px] text-[#756A63] mt-1">
              Thử tìm kiếm với tên sinh viên hoặc món đồ khác.
            </p>
          </div>
        ) : (
          filteredConversations.map((item) => {
            const isSelected = selectedConversationId === item.conversation_id;
            const isUnread = !item.last_message.is_read;
            const university = item.partner.university.trim();

            return (
              <button
                type="button"
                key={item.conversation_id}
                onClick={() => onSelectConversation(item)}
                className={`w-full text-left p-3.5 hover:bg-[#FAF6F0] transition-colors cursor-pointer flex items-start gap-3 relative ${
                  isSelected ? 'bg-[#FDF3E1]' : isUnread ? 'bg-[#FFFDF9]' : 'bg-white'
                }`}
              >
                {/* Avatar có chấm xanh online */}
                <span className="relative shrink-0">
                  <ApiImage
                    src={item.partner.avatar}
                    alt={item.partner.full_name}
                    className="w-11 h-11 rounded-full object-cover border border-[#E6DACD]"
                  />
                  {item.partner.is_online && (
                    <span
                      title="Đang hoạt động"
                      className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#1E824C] ring-2 ring-white"
                    />
                  )}
                </span>

                {/* Nội dung hội thoại */}
                <span className="flex-1 min-w-0 pr-3">
                  {/* Tên & Thời gian */}
                  <span className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="font-heading font-bold text-[13.5px] text-[#2D241E] truncate">
                      {item.partner.full_name}
                      {university ? ` (${university})` : null}
                    </span>
                    <span
                      className={`text-[11px] shrink-0 font-body ${
                        isUnread ? 'text-[#9E3D00] font-semibold' : 'text-[#756A63]'
                      }`}
                    >
                      {item.last_message.created_at}
                    </span>
                  </span>

                  {/* Tin nhắn xem trước */}
                  <span
                    className={`text-[12.5px] line-clamp-1 mb-1.5 font-body ${
                      isUnread
                        ? 'text-[#2D241E] font-semibold'
                        : 'text-[#756A63]'
                    }`}
                  >
                    {item.last_message.content}
                  </span>

                  {/* Chip trạng thái món đồ giao dịch */}
                  {item.trade_context && (
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold truncate max-w-full ${
                        item.trade_context.type === 'EXCHANGE'
                          ? 'bg-[#E8F5E9] text-[#1E824C] border border-[#C8E6C9]'
                          : item.trade_context.type === 'SELL'
                          ? 'bg-[#FDF3E1] text-[#9E3D00] border border-[#FBE6C6]'
                          : 'bg-[#F3E9DD] text-[#756A63] border border-[#E6DACD]'
                      }`}
                    >
                      {item.trade_context.title}
                    </span>
                  )}
                </span>

                {/* Chấm unread bên phải */}
                {isUnread && (
                  <span
                    aria-label="Tin nhắn chưa đọc"
                    className="w-2.5 h-2.5 rounded-full bg-[#9E3D00] shrink-0 mt-3 absolute right-3.5 top-3.5"
                  />
                )}
              </button>
            );
          })
        )}
      </div>

      {/* ========================================================= */}
      {/* 3. FOOTER CỦA DROPDOWN                                    */}
      {/* ========================================================= */}
      {(!fullPage || hasMoreConversations) && <div className="flex flex-wrap justify-center gap-4 p-3 border-t border-[#EFE6DC] bg-white shrink-0">
        {hasMoreConversations && <button type="button" className="ui-text-link" onClick={onLoadMore} disabled={isLoadingMore}>
          {isLoadingMore ? 'Đang tải thêm…' : 'Tải thêm hội thoại'}
        </button>}
        {!fullPage && <Link to={ROUTES.CHAT} onClick={onClose} className="ui-text-link">Xem tất cả trong Hộp thư →</Link>}
      </div>}
    </div>
  );
};

export default MessageDropdown;
