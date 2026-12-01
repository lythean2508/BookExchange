import React, { useState } from 'react';
import { Loader2, Star, X } from 'lucide-react';

import { OfferQuickReviewModalProps } from '../types';

export const OfferQuickReviewModal: React.FC<OfferQuickReviewModalProps> = ({
  isOpen,
  offer,
  partnerName,
  isSubmitting = false,
  onClose,
  onSubmit,
}) => {
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');

  if (!isOpen || !offer) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(offer.requestId, { score, comment: comment.trim() });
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
          <div className="flex items-center gap-2 text-[#D35400]">
            <Star className="w-5 h-5 fill-[#E67E22] text-[#E67E22]" />
            <h3 className="font-heading font-bold text-base text-[#2D241E]">
              Đánh giá uy tín {partnerName}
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="p-3 rounded-xl bg-[#FAF6F0] border border-[#EFE6DC] text-xs text-[#756A63]">
            Giao dịch:{' '}
            <strong className="text-[#2D241E]">
              {offer.targetItem?.title || `Món đồ #${offer.targetItemId}`}
            </strong>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2D241E] mb-2">
              Mức độ hài lòng (đúng hẹn &amp; tình trạng đồ):
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const isFilled = starValue <= score;
                return (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setScore(starValue)}
                    aria-label={`${starValue} sao`}
                    className="p-1.5 rounded-lg hover:bg-[#FDF3E1] transition-colors cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        isFilled
                          ? 'fill-[#E67E22] text-[#E67E22]'
                          : 'text-[#D6C9BA]'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-bold text-[#D35400]">
                {score} / 5 sao
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2D241E] mb-1.5">
              Lời cảm ơn / Nhận xét (tùy chọn):
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="VD: Bạn học rất nhiệt tình, hẹn gặp đúng giờ tại sảnh KTX!"
              className="w-full p-3 rounded-xl bg-[#FAF6F0] border border-[#E6DACD] text-xs sm:text-sm text-[#2D241E] focus:outline-none focus:border-[#D35400] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#756A63] hover:bg-[#FAF6F0] cursor-pointer"
            >
              Để sau
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-warm-xs cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang gửi...</span>
                </>
              ) : (
                <>
                  <Star className="w-3.5 h-3.5 fill-white" />
                  <span>Gửi đánh giá</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OfferQuickReviewModal;
