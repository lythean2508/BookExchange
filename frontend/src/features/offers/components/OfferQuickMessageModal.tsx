import React, { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';

import { useToast } from '@/components/feedback/Toast';

import { OfferQuickMessageModalProps } from '../types';

export const OfferQuickMessageModal: React.FC<OfferQuickMessageModalProps> = ({
  isOpen,
  offer,
  partnerName,
  onClose,
  onSendSuccess,
}) => {
  const [message, setMessage] = useState('');
  const { showToast } = useToast();

  if (!isOpen || !offer) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    showToast({
      type: 'success',
      message: `Đã gửi tin nhắn hẹn gặp tới ${partnerName}!`,
    });
    setMessage('');
    onSendSuccess?.();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in-0 duration-150 font-body"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[460px] max-w-full bg-white rounded-2xl p-6 border border-[#E6DACD] shadow-warm-lg"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE6DC]">
          <div className="flex items-center gap-2 text-[#9E3D00]">
            <MessageSquare className="w-5 h-5" />
            <h3 className="font-heading font-bold text-base text-[#2D241E]">
              Nhắn tin với {partnerName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="text-[#756A63] hover:text-[#2D241E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="p-3 rounded-xl bg-[#FAF6F0] border border-[#EFE6DC] text-xs text-[#756A63]">
            Món đồ đang hẹn:{' '}
            <strong className="text-[#2D241E]">
              {offer.targetItem?.title || `Món đồ #${offer.targetItemId}`}
            </strong>
            {offer.meetingLocation && (
              <span className="block mt-1 text-[#1E824C] font-medium">
                Điểm hẹn: {offer.meetingLocation}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2D241E] mb-1.5">
              Nội dung tin nhắn
            </label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={`Chào ${partnerName}, mình xác nhận khung giờ gặp tại ${
                offer.meetingLocation || 'sảnh KTX'
              } nhé!`}
              className="w-full p-3 rounded-xl bg-[#FAF6F0] border border-[#E6DACD] text-xs sm:text-sm text-[#2D241E] focus:outline-none focus:border-[#D35400] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#756A63] hover:bg-[#FAF6F0] cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-warm-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gửi tin nhắn</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OfferQuickMessageModal;
