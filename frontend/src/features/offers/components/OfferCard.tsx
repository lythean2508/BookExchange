import { ApiImage } from '@/components/ui/ApiImage';
import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  MessageSquare,
  Eye,
  User,
  Building2,
  Star,
  Repeat,
  Check,
  X,
  Clock,
  FileText,
} from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/formatCurrency';

import { OfferCardProps } from '../types';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600';

const formatCompletedDate = (isoString?: string | null): string => {
  if (!isoString) return 'gần đây';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'gần đây';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
  });
};

export const OfferCard: React.FC<OfferCardProps> = ({
  offer,
  currentUserId,
  isProcessing = false,
  onViewPost,
  onViewDetail,
  onConfirmHandover,
  onCancelOffer,
  onAcceptOffer,
  onRejectOffer,
  onMessagePartner,
  onOpenReview,
  className = '',
}) => {
  const isSender = offer.senderId === currentUserId;
  const partner = isSender ? offer.receiver : offer.sender;
  const partnerId = partner?.userId || (isSender ? offer.receiverId : offer.senderId);
  const partnerName = partner?.fullName || 'Sinh viên UniPass';
  const partnerSchool = partner?.schoolShort || 'ĐHQG';
  const partnerProfileState = {
    userSummary: {
      userId: partnerId,
      fullName: partnerName,
      universityShort: partnerSchool,
      campusName: offer.meetingLocation || 'KTX ĐHQG',
      verifiedEdu: false,
    },
  };

  const targetTitle =
    offer.targetItem?.title || `Món đồ #${offer.targetItemId}`;
  const targetImage = offer.targetItem?.thumbnailUrl || FALLBACK_IMAGE;
  const conditionPercent = offer.targetItem?.conditionPercent ?? 90;
  const tradeType = offer.targetItem?.tradeType || 'GIVEAWAY';
  const isGiveaway = tradeType === 'GIVEAWAY';
  const isExchange = tradeType === 'EXCHANGE' || Boolean(offer.offeredItem);

  const isActiveMeetup = ['ACCEPTED', 'SENDER_CONFIRMED', 'RECEIVER_CONFIRMED'].includes(
    offer.status
  );
  const isPending = offer.status === 'PENDING';
  const isCompleted = offer.status === 'COMPLETED';
  const isRejected = offer.status === 'REJECTED';
  const isCancelled = offer.status === 'CANCELLED';

  const codeDisplay = useMemo(() => {
    if (offer.targetItem?.postCode) return `Mã: ${offer.targetItem.postCode}`;
    if (offer.targetItem?.courseCode)
      return `Mã môn: ${offer.targetItem.courseCode}`;
    return `Mã kèo: #SV-${offer.requestId}`;
  }, [offer]);

  const cardContainerStyle = isActiveMeetup
    ? 'bg-white border-[1.5px] border-[#1E824C] shadow-[0_2px_10px_rgba(30,130,76,0.08)]'
    : isCompleted
    ? 'bg-[#FAF6F0]/80 border border-[#E6DACD]'
    : 'bg-white border border-[#E6DACD] hover:border-[#D35400]/40';

  const renderStatusBadge = () => {
    if (isActiveMeetup) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#1E824C] text-[10.5px] font-bold tracking-wide inline-flex items-center gap-1 uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1E824C]" />
          <span>HẸN LẤY TẠI SẢNH</span>
        </span>
      );
    }

    if (isPending) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-[#FDF3E1] text-[#D35400] text-[10.5px] font-bold tracking-wide inline-flex items-center gap-1 uppercase">
          <Clock className="w-3 h-3" />
          <span>{isSender ? 'ĐANG CHỜ DUYỆT' : 'CHỜ BẠN PHẢN HỒI'}</span>
        </span>
      );
    }

    if (isCompleted) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-[#EFE6DC] text-[#756A63] text-[10.5px] font-bold tracking-wide uppercase">
          {isSender ? 'ĐÃ NHẬN THÀNH CÔNG' : 'ĐÃ BÀN GIAO XONG'}
        </span>
      );
    }

    if (isRejected) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-[#FBECEB] text-[#C0392B] text-[10.5px] font-bold tracking-wide uppercase">
          ĐÃ TỪ CHỐI
        </span>
      );
    }

    return (
      <span className="px-2.5 py-0.5 rounded-full bg-[#F3E9DD] text-[#756A63] text-[10.5px] font-bold tracking-wide uppercase">
        ĐÃ HỦY YÊU CẦU
      </span>
    );
  };

  const renderTypeBadge = () => {
    if (isGiveaway) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-[#1E824C] text-white text-[10.5px] font-bold tracking-wide uppercase">
          GÓC 0Đ
        </span>
      );
    }
    if (isExchange) {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-[#D35400] text-white text-[10.5px] font-bold tracking-wide uppercase">
          ĐỔI NGANG
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-[#E67E22] text-white text-[10.5px] font-bold tracking-wide uppercase">
        PASS RẺ
      </span>
    );
  };

  return (
    <article
      className={`rounded-2xl p-4 sm:p-5 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 font-body ${cardContainerStyle} ${className}`}
    >
      {/* Left: Thumbnail + Offer Details */}
      <div className="flex items-start gap-4 min-w-0 flex-1">
        {/* Thumbnail */}
        <button
          type="button"
          onClick={() => onViewPost(offer.targetItemId)}
          className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-xl overflow-hidden bg-[#F3E9DD] border border-[#E6DACD] shrink-0 cursor-pointer group"
        >
          <ApiImage
            src={targetImage}
            alt={targetTitle}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span className="absolute bottom-1 left-1 right-1 bg-[#2D241E]/80 text-white text-[10px] font-medium py-0.5 rounded text-center backdrop-blur-2xs">
            Mới {conditionPercent}%
          </span>
        </button>

        {/* Text Info */}
        <div className="flex-1 min-w-0">
          {/* Badges row */}
          <div className="flex items-center flex-wrap gap-2 mb-1.5">
            {renderStatusBadge()}
            {renderTypeBadge()}
            <span className="text-[11.5px] text-[#756A63] font-medium">
              {codeDisplay}
            </span>
          </div>

          {/* Item title */}
          <button
            type="button"
            onClick={() => onViewPost(offer.targetItemId)}
            className="text-left font-heading font-bold text-[15px] sm:text-base text-[#2D241E] hover:text-[#D35400] transition-colors line-clamp-1 cursor-pointer"
          >
            {targetTitle}
          </button>

          {/* Offered item summary for Exchange */}
          {offer.offeredItem && (
            <div className="mt-1.5 inline-flex items-center flex-wrap gap-1.5 px-2.5 py-1 rounded-lg bg-[#FDF3E1]/80 border border-[#F5D7B2]/60 text-xs text-[#9E3D00]">
              <Repeat className="w-3.5 h-3.5 shrink-0 text-[#D35400]" />
              <span>
                {isSender ? 'Bạn gạ đổi:' : 'Đề xuất đổi lấy:'}{' '}
                <strong className="font-semibold">{offer.offeredItem.title}</strong>
              </span>
              {offer.compensationAmount && offer.compensationAmount > 0 ? (
                <span className="font-bold text-[#1E824C]">
                  (+{formatCurrency(offer.compensationAmount)})
                </span>
              ) : null}
            </div>
          )}

          {/* Note if pending or active and no offered item */}
          {!offer.offeredItem && offer.note && !isCompleted && (
            <p className="text-xs text-[#756A63] line-clamp-1 mt-1 italic">
              &ldquo;{offer.note}&rdquo;
            </p>
          )}

          {/* Meta row */}
          {isCompleted ? (
            <div className="mt-2 flex flex-col gap-1 text-xs text-[#756A63]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1E824C] shrink-0" />
                <span>
                  {isSender ? 'Đã nhận ngày' : 'Đã bàn giao ngày'}{' '}
                  <strong className="text-[#2D241E]">
                    {formatCompletedDate(offer.completedAt)}
                  </strong>{' '}
                  tại {offer.meetingLocation || 'Sảnh KTX'}
                </span>
              </div>
              <div className="text-[11.5px]">
                {isSender ? 'Người tặng / Chủ bài:' : 'Bạn học nhận:'}{' '}
                <Link
                  to={ROUTES.PROFILE.USER(partnerId || 0)}
                  state={partnerProfileState}
                  className="font-bold text-[#2D241E] hover:text-[#D35400] hover:underline transition-colors"
                >
                  {partnerName} ({partnerSchool})
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-2 flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-[#756A63]">
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-[#9E928A]" />
                <span>
                  {isSender
                    ? isGiveaway
                      ? 'Người tặng:'
                      : 'Chủ bài:'
                    : 'Người gửi:'}{' '}
                  <Link
                    to={ROUTES.PROFILE.USER(partnerId || 0)}
                    state={partnerProfileState}
                    className="font-bold text-[#2D241E] hover:text-[#D35400] hover:underline transition-colors"
                  >
                    {partnerName} ({partnerSchool})
                  </Link>
                </span>
              </span>

              {offer.meetingLocation && (
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-[#9E928A]" />
                  <span>{offer.meetingLocation}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Action Buttons */}
      <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-2 shrink-0 md:min-w-[196px]">
        {isActiveMeetup && (
          <>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onConfirmHandover(offer)}
              className="w-full h-9 px-4 rounded-xl bg-[#1E824C] hover:bg-[#16683C] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-warm-xs transition-all cursor-pointer active:scale-98"
            >
              <CheckCircle2 className="w-4 h-4 stroke-[2.2]" />
              <span>
                {isSender ? 'Xác nhận đã nhận đồ' : 'Xác nhận đã bàn giao'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onMessagePartner(offer)}
              className="w-full h-9 px-4 rounded-xl bg-white border border-[#E6DACD] hover:border-[#D35400] text-[#2D241E] hover:text-[#D35400] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>
                {isSender
                  ? isGiveaway
                    ? 'Nhắn tin người tặng'
                    : 'Nhắn tin đối tác'
                  : 'Nhắn tin người nhận'}
              </span>
            </button>
          </>
        )}

        {isPending && isSender && (
          <>
            <button
              type="button"
              onClick={() => onViewPost(offer.targetItemId)}
              className="w-full h-9 px-4 rounded-xl bg-white border border-[#E6DACD] hover:border-[#D35400] text-[#2D241E] hover:text-[#D35400] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Xem bài gốc</span>
            </button>

            <button
              type="button"
              disabled={isProcessing}
              onClick={() => onCancelOffer(offer)}
              className="text-[11.5px] font-medium text-[#756A63] hover:text-[#C0392B] py-1 text-center transition-colors cursor-pointer disabled:opacity-50"
            >
              {isGiveaway ? 'Hủy yêu cầu xin đồ' : 'Hủy đề xuất đổi đồ'}
            </button>
          </>
        )}

        {isPending && !isSender && (
          <>
            <div className="flex items-center gap-2 w-full">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onAcceptOffer(offer)}
                className="flex-1 h-9 px-3 rounded-xl bg-[#1E824C] hover:bg-[#16683C] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1 shadow-warm-xs transition-all cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Chấp nhận</span>
              </button>

              <button
                type="button"
                disabled={isProcessing}
                onClick={() => onRejectOffer(offer)}
                className="h-9 px-3 rounded-xl bg-white border border-[#E6DACD] hover:border-[#C0392B] hover:bg-[#FBECEB] text-[#756A63] hover:text-[#C0392B] text-xs font-semibold inline-flex items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" />
                <span>Từ chối</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onViewPost(offer.targetItemId)}
              className="w-full h-8 px-3 rounded-lg text-[#756A63] hover:text-[#D35400] text-[11.5px] font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Xem bài đăng của bạn</span>
            </button>
          </>
        )}

        {isCompleted && (
          <>
            {offer.reviewScore ? (
              <div className="px-3.5 py-2 rounded-xl bg-[#FDF3E1] border border-[#F5D7B2] text-[#D35400] text-xs font-semibold inline-flex items-center justify-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-[#E67E22] text-[#E67E22]" />
                <span>Đã đánh giá {offer.reviewScore} sao &amp; Cảm ơn</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenReview(offer)}
                className="w-full h-9 px-4 rounded-xl bg-[#FDF3E1] border border-[#F5D7B2] hover:bg-[#FBE4C2] text-[#9E3D00] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 text-[#D35400]" />
                <span>Đánh giá &amp; Cảm ơn</span>
              </button>
            )}
          </>
        )}

        {(isRejected || isCancelled) && (
          <button
            type="button"
            onClick={() => onViewPost(offer.targetItemId)}
            className="w-full h-9 px-4 rounded-xl bg-white border border-[#E6DACD] hover:border-[#D35400] text-[#756A63] hover:text-[#D35400] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Xem bài gốc</span>
          </button>
        )}

        {onViewDetail && (
          <button
            type="button"
            onClick={() => onViewDetail(offer)}
            className="w-full h-8 px-3 rounded-lg bg-[#FAF6F0] hover:bg-[#FDF3E1] text-[#9E3D00] text-[11.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Xem chi tiết kèo</span>
          </button>
        )}
      </div>
    </article>
  );
};

export default OfferCard;
