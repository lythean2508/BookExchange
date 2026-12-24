import { useToast } from '@/components/feedback/Toast';
import { ApiImage } from '@/components/ui/ApiImage';
import React, { lazy, Suspense, useState, useRef, useEffect } from 'react';
import {
  Minus,
  Maximize2,
  Minimize2,
  X,
  Image as ImageIcon,
  MapPin,
  ArrowLeftRight,
  Send,
} from 'lucide-react';
import type { FloatingChatWindowProps } from '@/types';
import { validateImages } from '@/api/contracts';
import { useConversation } from '@/features/chat/hooks/useConversation';

const ChatMeeting = lazy(() => import('@/features/chat/components/ChatMeeting'));

export const FloatingChatWindow: React.FC<FloatingChatWindowProps> = ({
  isOpen,
  onClose,
  conversation,
  messages,
  currentUserId = 0,
  onSendMessage,
  onSendImage,
  historyStatus,
  onRetryHistory,
  onReadingChange,
  className = '',
}) => {
  const [inputText, setInputText] = useState('');
  const [isSending,setSending]=useState(false);
  const pending=useRef(false);
  const imageInput = useRef<HTMLInputElement>(null);
  const detail = useConversation(conversation.conversation_id, isOpen);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showMeeting, setShowMeeting] = useState(false);
  const chatFeedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const {showToast}=useToast();

  // Auto-scroll chat feed ONLY without scrolling the window or homepage
  const lastMessageId = messages.at(-1)?.message_id;
  useEffect(() => {
    if (isOpen && !isMinimized && !showMeeting && chatFeedRef.current) {
      chatFeedRef.current.scrollTo({
        top: chatFeedRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [lastMessageId, isOpen, isMinimized, showMeeting]);

  // Focus input on open without scrolling the page
  useEffect(() => {
    if (isOpen && !isMinimized && !showMeeting) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen, isMinimized, showMeeting]);

  useEffect(() => {
    onReadingChange(isOpen && !isMinimized && !showMeeting);
    return () => onReadingChange(false);
  }, [isOpen, isMinimized, showMeeting, onReadingChange]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const trimmed = inputText.trim();
    if (!trimmed || pending.current) return;
    if(trimmed.length>5000){showToast({type:'error',message:'Tin nhắn tối đa 5.000 ký tự.'});return;}

    pending.current=true;setSending(true);
    try {
      if(await onSendMessage(trimmed,'TEXT'))setInputText(current=>current===inputText?'':current);
    } catch {showToast({type:'error',message:'Không gửi được tin nhắn. Nội dung được giữ lại để thử lại.'});}
    finally {pending.current=false;setSending(false);}
  };

  const handleQuickOffer=()=>{setInputText(`Mình muốn trao đổi về bài: ${conversation.trade_context?.title||''}`);inputRef.current?.focus();};
  const handleImageClick=()=>imageInput.current?.click();
  const handleImageFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file || pending.current) return;
    try {
      validateImages([file]); pending.current = true; setSending(true);
      await onSendImage(file);
    } catch (error) { showToast({ type: 'error', message: (error as Error).message || 'Không gửi được ảnh.' }); }
    finally { pending.current = false; setSending(false); }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={`Trò chuyện với ${conversation.partner.full_name}`}
      style={{
        boxShadow: '0 12px 36px rgba(45, 36, 30, 0.14)',
      }}
      className={`bg-white border border-[#E6DACD] rounded-2xl flex flex-col overflow-hidden z-50 select-none transition-all duration-200 ${
        isExpanded
          ? 'fixed inset-4 sm:inset-10 z-[60] w-auto h-auto max-w-4xl mx-auto'
          : isMinimized
          ? 'w-[320px] h-[52px]'
          : 'w-[390px] max-w-[calc(100vw-32px)] h-[550px] max-h-[calc(100dvh-32px)]'
      } ${className}`}
    >
      {/* ========================================================= */}
      {/* 1. HEADER CỬA SỔ CHAT                                     */}
      {/* ========================================================= */}
      <div className="h-[56px] px-3.5 py-2 border-b border-[#EFE6DC] bg-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* Avatar đối phương với chấm xanh online */}
          <div className="relative shrink-0">
            <ApiImage
              src={conversation.partner.avatar}
              alt={conversation.partner.full_name}
              className="w-9 h-9 rounded-full object-cover border border-[#E6DACD]"
            />
            {conversation.partner.is_online && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#1E824C] ring-2 ring-white" />
            )}
          </div>

          <div className="flex flex-col min-w-0">
            <span className="font-heading font-bold text-[14.5px] text-[#2D241E] truncate">
              {detail.data?.data.otherUser.fullName || conversation.partner.full_name}
            </span>
            <span className="text-[11px] text-[#756A63] truncate font-body">
              Hội thoại riêng •{' '}
              <strong className="text-[#9E3D00] font-semibold">
                {'Trao đổi qua tin nhắn'}
              </strong>
            </span>
          </div>
        </div>

        {/* Nút điều khiển góc phải */}
        <div className="flex items-center gap-1 text-[#756A63]">
          <button
            type="button"
            onClick={() => setIsMinimized((prev) => !prev)}
            className="p-1 rounded-md hover:bg-[#FAF6F0] hover:text-[#2D241E] transition-colors cursor-pointer"
            title={isMinimized ? 'Mở lại' : 'Thu nhỏ'}
            aria-label="Thu nhỏ"
          >
            <Minus className="w-4 h-4" />
          </button>

          {!isMinimized && (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="p-1 rounded-md hover:bg-[#FAF6F0] hover:text-[#2D241E] transition-colors cursor-pointer"
              title={isExpanded ? 'Thu nhỏ lại' : 'Mở rộng toàn màn hình'}
              aria-label="Mở rộng"
            >
              {isExpanded ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[#FAF6F0] hover:text-[#C0392B] transition-colors cursor-pointer"
            title="Đóng cửa sổ chat"
            aria-label="Đóng cửa sổ chat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Khi bị thu nhỏ thì chỉ hiện thanh Header */}
      {!isMinimized && (
        <>
          {/* ========================================================= */}
          {/* 2. THANH DEAL CONTEXT PINNED                              */}
          {/* ========================================================= */}
          {conversation.trade_context && (
            <div className="h-[42px] px-3.5 bg-[#F0FDF4] border-b border-[#DCFCE7] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 truncate text-[12px] font-semibold text-[#1E824C] font-body">
                <span className="truncate">
                  {conversation.trade_context.subtitle || conversation.trade_context.title}
                </span>
              </div>

              {conversation.item_id && <button
                type="button"
                aria-expanded={showMeeting}
                onClick={() => setShowMeeting(value => !value)}
                className="h-[26px] px-2.5 rounded-full bg-white border border-[#9E3D00] text-[#9E3D00] text-[11px] font-semibold hover:bg-[#FDF3E1] transition-colors shrink-0 flex items-center gap-1 active:scale-95 cursor-pointer shadow-xs"
              >
                <span>
                  <MapPin className="w-3 h-3 inline-block mr-1 -mt-0.5" />
                  {showMeeting ? 'Về tin nhắn' : 'Điểm hẹn'}
                </span>
              </button>}
            </div>
          )}

          {showMeeting && conversation.item_id ? (
            <div className="flex-1 min-h-0 overflow-y-auto p-3">
              <Suspense fallback={<p role="status" className="text-sm">Đang mở điểm hẹn…</p>}>
                <ChatMeeting
                  itemId={conversation.item_id}
                  partnerId={conversation.partner.user_id}
                  currentUserId={currentUserId}
                />
              </Suspense>
            </div>
          ) : <>
          {/* ========================================================= */}
          {/* 3. KHU VỰC FEED TIN NHẮN (SCROLLABLE)                     */}
          {/* ========================================================= */}
          <div
            ref={chatFeedRef}
            className="flex-1 bg-[#FAF6F0]/60 p-4 space-y-3.5 overflow-y-auto scrollbar-thin"
          >
            {historyStatus === 'loading' && messages.length === 0 && (
              <p role="status" className="text-center text-xs text-text-muted">Đang tải tin nhắn…</p>
            )}
            {historyStatus === 'error' && (
              <div role="alert" className="space-y-1 text-center text-xs text-red-700">
                <p>Không tải đủ lịch sử tin nhắn.</p>
                <button type="button" className="ui-text-link" onClick={onRetryHistory}>Thử lại</button>
              </div>
            )}
            {historyStatus === 'ready' && messages.length === 0 && (
              <p className="text-center text-xs text-text-muted">Chưa có tin nhắn. Gửi lời nhắn đầu tiên nhé.</p>
            )}
            {/* Mốc thời gian căn giữa */}
            <div className="flex justify-center">
              <span className="bg-[#F3E9DD] text-[#756A63] text-[11px] font-medium px-3 py-0.5 rounded-full shadow-2xs font-body">
                Lịch sử hội thoại
              </span>
            </div>

            {/* Danh sách tin nhắn */}
            {messages.map((msg) => {
              const isMe = msg.sender_id === currentUserId;

              return (
                <div
                  key={msg.message_id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`flex items-end gap-2 max-w-[85%] ${
                      isMe ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    {/* Avatar đối phương nếu là tin nhận */}
                    {!isMe && (
                      <ApiImage
                        src={conversation.partner.avatar}
                        alt={conversation.partner.full_name}
                        className="w-7 h-7 rounded-full object-cover shrink-0 mb-1 border border-[#E6DACD]"
                      />
                    )}

                    {/* Khung bong bóng tin nhắn */}
                    <div
                      className={`p-3 text-[13.5px] leading-relaxed shadow-xs font-body ${
                        isMe
                          ? 'bg-[#9E3D00] text-white rounded-2xl rounded-tr-xs'
                          : 'bg-white border border-[#E6DACD]/60 text-[#2D241E] rounded-2xl rounded-tl-xs'
                      }`}
                    >
                      {msg.message_type !== 'IMAGE' && <p>{msg.content}</p>}

                      {/* Thẻ đính kèm sản phẩm nếu có */}
                      {msg.attachment?.image_url && (
                        <div className="mt-2.5 rounded-lg overflow-hidden border border-[#E6DACD]/70 bg-white">
                          <ApiImage
                            src={msg.attachment.image_url}
                            alt={msg.attachment.title || 'Ảnh sản phẩm'}
                            className="w-full h-[120px] object-cover"
                          />
                          {msg.attachment.caption && (
                            <div className="p-2 bg-[#FDF3E1] text-[#2D241E] text-[11.5px] font-semibold border-t border-[#E6DACD]/40">
                              {msg.attachment.caption}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Tag địa điểm nếu có */}
                      {msg.message_type === 'MEETING_LOCATION' &&
                        msg.attachment?.title && (
                          <div className="mt-1.5 flex items-center gap-1 text-[11.5px] font-semibold bg-[#FDF3E1] text-[#9E3D00] px-2 py-0.5 rounded-md">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{msg.attachment.title}</span>
                          </div>
                        )}
                    </div>
                  </div>

                  {/* Meta thời gian */}
                  <span
                    className={`text-[11px] text-[#756A63] mt-1 font-body px-1 ${
                      isMe ? 'text-right' : 'text-left pl-9'
                    }`}
                  >
                    {msg.created_at} {isMe && (msg.is_read ? '• Đã xem' : '• Đã gửi')}
                  </span>
                </div>
              );
            })}
          </div>

          {/* ========================================================= */}
          {/* 4. THANH NHẬP TIN NHẮN (CHAT INPUT BAR)                   */}
          {/* ========================================================= */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-white border-t border-[#EFE6DC] flex items-center gap-2 shrink-0"
          >
            <input ref={imageInput} type="file" accept="image/jpeg,image/png" className="sr-only" aria-label="Chọn ảnh gửi trong chat" disabled={isSending} onChange={event => void handleImageFile(event)} />
            {/* 3 icon tiện ích */}
            <div className="flex items-center gap-1 text-[#756A63]">
              <button
                type="button"
                onClick={handleImageClick}
                className="p-1.5 rounded-full hover:bg-[#FAF6F0] hover:text-[#9E3D00] transition-colors cursor-pointer"
                title="Gửi hình ảnh chụp thật"
                aria-label="Gửi hình ảnh"
                disabled={isSending}
              >
                <ImageIcon className="w-[18px] h-[18px]" />
              </button>


              <button
                type="button"
                onClick={handleQuickOffer}
                className="p-1.5 rounded-full hover:bg-[#FAF6F0] hover:text-[#1E824C] transition-colors cursor-pointer"
                title="Soạn lời nhắn về bài đăng"
                aria-label="Soạn lời nhắn về bài đăng"
              >
                <ArrowLeftRight className="w-[18px] h-[18px]" />
              </button>
            </div>

            {/* Ô nhập text dạng viên thuốc */}
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              maxLength={5000}
              disabled={isSending}
              aria-label="Soạn tin nhắn"
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Nhập tin nhắn..."
              className="flex-1 h-[36px] bg-[#FAF6F0] border border-[#E6DACD] rounded-full px-4 text-[13px] text-[#2D241E] placeholder:text-[#756A63] focus:outline-none focus:border-[#9E3D00] focus:bg-white transition-colors font-body"
            />

            {/* Nút Send tròn màu cam */}
            <button
              type="submit"
              disabled={!inputText.trim()||isSending}
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                inputText.trim()
                  ? 'bg-[#9E3D00] hover:bg-[#853300] active:scale-95 text-white cursor-pointer shadow-xs'
                  : 'bg-[#C8B8A6] text-white/80 cursor-not-allowed opacity-60'
              }`}
              title="Gửi tin nhắn"
              aria-label="Gửi tin nhắn"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
          </>}
        </>
      )}
    </div>
  );
};

export default FloatingChatWindow;
