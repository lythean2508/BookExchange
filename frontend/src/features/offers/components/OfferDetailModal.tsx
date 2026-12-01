import { ApiImage } from '@/components/ui/ApiImage';
import React from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Repeat,
  Gift,
  CheckCircle2,
  Clock,
  Building2,
  CalendarClock,
  MessageSquare,
  ExternalLink,
  Star,
  User,
  Check,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { formatCurrency } from '@/utils/formatCurrency';
import { useOfferDetail } from '../hooks';
import { OfferDetailModalProps } from '../types';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600';

const formatDateTime = (isoString?: string | null) => {
  if (!isoString) return 'Chưa xác định';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const OfferDetailModal: React.FC<OfferDetailModalProps> = ({
  isOpen,
  requestId,
  initialOffer,
  currentUserId,
  isProcessing = false,
  onClose,
  onViewPost,
  onConfirmHandover,
  onCancelOffer,
  onAcceptOffer,
  onRejectOffer,
  onMessagePartner,
  onOpenReview,
}) => {
  const { data: detailResponse, isLoading, isError, refetch } = useOfferDetail(
    isOpen ? requestId : null
  );

  if (!isOpen || !requestId) return null;

  const offer = detailResponse?.data || initialOffer;

  if (!offer && isLoading) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-[620px] max-w-full bg-white rounded-2xl p-8 flex flex-col items-center gap-3 border border-[#E6DACD]"
        >
          <Loader2 className="w-7 h-7 animate-spin text-[#D35400]" />
          <p className="text-sm text-[#756A63]">Đang tải chi tiết giao dịch...</p>
        </div>
      </div>
    );
  }

  if (!offer) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-[460px] max-w-full bg-white rounded-2xl p-6 text-center space-y-3 border border-[#E6DACD]"
        >
          <AlertCircle className="w-8 h-8 text-[#C0392B] mx-auto" />
          <h3 className="font-heading font-bold text-base text-[#221A14]">
            Không thể tải chi tiết giao dịch
          </h3>
          {isError && (
            <button
              type="button"
              onClick={() => refetch()}
              className="px-4 py-2 rounded-xl bg-[#D35400] text-white text-xs font-semibold cursor-pointer"
            >
              Thử lại
            </button>
          )}
        </div>
      </div>
    );
  }

  const isSender = offer.senderId === currentUserId;
  const partner = isSender ? offer.receiver : offer.sender;
  const partnerId = partner?.userId || (isSender ? offer.receiverId : offer.senderId);
  const partnerName = partner?.fullName || 'Sinh viên UniPass';
  const partnerSchool = partner?.schoolShort || 'ĐHQG';

  const isPending = offer.status === 'PENDING';
  const isActiveMeetup = ['ACCEPTED', 'SENDER_CONFIRMED', 'RECEIVER_CONFIRMED'].includes(
    offer.status
  );
  const isCompleted = offer.status === 'COMPLETED';
  const isGiveaway = (offer.targetItem?.tradeType || 'GIVEAWAY') === 'GIVEAWAY';

  const steps = [
    {
      label: 'Gửi yêu cầu',
      done: true,
    },
    {
      label: 'Chủ bài chấp nhận',
      done: ['ACCEPTED', 'SENDER_CONFIRMED', 'RECEIVER_CONFIRMED', 'COMPLETED'].includes(
        offer.status
      ),
    },
    {
      label: '1 bên xác nhận',
      done: ['SENDER_CONFIRMED', 'RECEIVER_CONFIRMED', 'COMPLETED'].includes(offer.status),
    },
    {
      label: 'Hoàn tất giao dịch',
      done: offer.status === 'COMPLETED',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="offer-detail-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in-0 duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[640px] max-w-full max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#E6DACD] shadow-[0_18px_45px_rgba(45,36,30,0.2)] flex flex-col font-body text-[#2D241E]"
      >
        {/* Header */}
        <div className="p-5 px-6 border-b border-[#EFE6DC] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9E3D00]">
              Mã giao dịch #REQ-{offer.requestId}
            </span>
            <h2
              id="offer-detail-modal-title"
              className="font-heading font-bold text-[18px] text-[#221A14]"
            >
              Chi tiết yêu cầu trao đổi &amp; bàn giao
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-lg text-[#756A63] hover:text-[#221A14] hover:bg-[#FAF6F0] cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Timeline Status */}
          {!['REJECTED', 'CANCELLED'].includes(offer.status) ? (
            <div className="bg-[#FAF6F0] border border-[#EFE6DC] rounded-xl p-4">
              <div className="grid grid-cols-4 gap-2">
                {steps.map((step, idx) => (
                  <div key={step.label} className="flex flex-col items-center text-center gap-1.5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                        step.done
                          ? 'bg-[#1E824C] text-white'
                          : 'bg-white border border-[#E6DACD] text-[#9E928A]'
                      }`}
                    >
                      {step.done ? <Check className="w-4 h-4" /> : idx + 1}
                    </div>
                    <span
                      className={`text-[11px] font-medium leading-tight ${
                        step.done ? 'text-[#221A14]' : 'text-[#9E928A]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#FBECEB] border border-[#F5C6CB] p-3.5 text-[13px] text-[#C0392B] font-semibold">
              {offer.status === 'REJECTED'
                ? 'Đề xuất này đã bị chủ bài đăng từ chối.'
                : 'Yêu cầu trao đổi này đã được hủy.'}
            </div>
          )}

          {/* Target & Offered Items */}
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-[#EFE6DC] bg-white flex items-center gap-3.5">
              <ApiImage
                src={offer.targetItem?.thumbnailUrl || FALLBACK_IMAGE}
                alt={offer.targetItem?.title || 'Vật phẩm'}
                className="w-16 h-16 rounded-lg object-cover border border-[#EFE6DC] shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-bold text-[#D35400]">
                  {isGiveaway ? (
                    <Gift className="w-3.5 h-3.5 text-[#1E824C]" />
                  ) : (
                    <Repeat className="w-3.5 h-3.5 text-[#D35400]" />
                  )}
                  <span>{isGiveaway ? 'Vật phẩm xin nhận (0đ)' : 'Vật phẩm mục tiêu'}</span>
                </div>
                <h3 className="font-heading font-bold text-[15px] text-[#221A14] truncate mt-0.5">
                  {offer.targetItem?.title || `Vật phẩm #${offer.targetItemId}`}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewPost(offer.targetItemId);
                  }}
                  className="mt-1 text-[12px] font-semibold text-[#D35400] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Xem bài đăng gốc</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>

            {offer.offeredItem && (
              <div className="p-3.5 rounded-xl border border-[#F5D7B2] bg-[#FDF3E1]/50 flex items-center gap-3.5">
                <ApiImage
                  src={offer.offeredItem.thumbnailUrl || FALLBACK_IMAGE}
                  alt={offer.offeredItem.title}
                  className="w-14 h-14 rounded-lg object-cover border border-[#F5D7B2] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-bold text-[#9E3D00]">
                    Vật phẩm mang ra đổi
                  </span>
                  <h4 className="font-heading font-bold text-[14px] text-[#221A14] truncate">
                    {offer.offeredItem.title}
                  </h4>
                  {offer.compensationAmount && offer.compensationAmount > 0 ? (
                    <span className="text-[12px] font-bold text-[#1E824C]">
                      Bù thêm: +{formatCurrency(offer.compensationAmount)}
                    </span>
                  ) : null}
                </div>
              </div>
            )}
          </div>

          {/* Partner & Meeting Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#FAF6F0]/70 border border-[#EFE6DC] space-y-1.5">
              <span className="text-[11px] font-bold uppercase text-[#756A63] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#D35400]" />
                <span>{isSender ? 'Chủ bài đăng' : 'Người gửi đề xuất'}</span>
              </span>
              <Link
                to={ROUTES.PROFILE.USER(partnerId || 0)}
                state={{
                  userSummary: {
                    userId: partnerId,
                    fullName: partnerName,
                    universityShort: partnerSchool,
                    verifiedEdu: false,
                  },
                }}
                onClick={onClose}
                className="font-heading font-bold text-[14px] text-[#221A14] hover:text-[#D35400] hover:underline block"
              >
                {partnerName} ({partnerSchool})
              </Link>
              {partner?.trustScore && (
                <span className="inline-flex items-center gap-1 text-[12px] text-[#D35400] font-semibold">
                  <Star className="w-3.5 h-3.5 fill-[#D35400]" />
                  <span>{partner.trustScore.toFixed(1)} điểm uy tín</span>
                </span>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF6F0]/70 border border-[#EFE6DC] space-y-1.5">
              <span className="text-[11px] font-bold uppercase text-[#756A63] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#D35400]" />
                <span>Địa điểm &amp; thời gian hẹn</span>
              </span>
              <p className="text-[13px] font-semibold text-[#221A14]">
                {offer.meetingLocation || 'Trao đổi điểm hẹn qua tin nhắn'}
              </p>
              <p className="text-[12px] text-[#756A63] flex items-center gap-1">
                <CalendarClock className="w-3.5 h-3.5" />
                <span>
                  {offer.meetingTime
                    ? formatDateTime(offer.meetingTime)
                    : `Tạo lúc ${formatDateTime(offer.createdAt)}`}
                </span>
              </p>
            </div>
          </div>

          {/* Note */}
          {offer.note && (
            <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#EFE6DC] text-[13px] text-[#2D241E]">
              <strong className="font-semibold">Lời nhắn đính kèm: </strong>
              <span className="italic">&ldquo;{offer.note}&rdquo;</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 px-6 border-t border-[#EFE6DC] bg-[#FAF6F0]/50 rounded-b-2xl flex flex-wrap items-center justify-end gap-2.5">
          {isActiveMeetup && (
            <>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onMessagePartner(offer);
                }}
                className="px-4 py-2 rounded-xl bg-white border border-[#E6DACD] hover:border-[#D35400] text-[#221A14] hover:text-[#D35400] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Nhắn tin hẹn gặp</span>
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  onConfirmHandover(offer);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-[#1E824C] hover:bg-[#16683C] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isSender ? 'Xác nhận đã nhận đồ' : 'Xác nhận đã bàn giao'}
                </span>
              </button>
            </>
          )}

          {isPending && isSender && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => {
                onClose();
                onCancelOffer(offer);
              }}
              className="px-4 py-2 rounded-xl bg-[#FBECEB] hover:bg-[#F5D0CD] text-[#C0392B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Hủy yêu cầu</span>
            </button>
          )}

          {isPending && !isSender && (
            <>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  onRejectOffer(offer);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-white border border-[#E6DACD] hover:border-[#C0392B] text-[#756A63] hover:text-[#C0392B] text-xs font-semibold cursor-pointer"
              >
                Từ chối
              </button>
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => {
                  onAcceptOffer(offer);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-[#1E824C] hover:bg-[#16683C] text-white text-xs font-bold cursor-pointer"
              >
                Chấp nhận trao đổi
              </button>
            </>
          )}

          {isCompleted && !offer.reviewScore && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenReview(offer);
              }}
              className="px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Star className="w-3.5 h-3.5" />
              <span>Đánh giá đối tác</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#F3E9DD] hover:bg-[#E6DACD] text-[#756A63] text-xs font-semibold cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default OfferDetailModal;
