import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Home, RefreshCw } from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';
import { Skeleton } from '@/components/ui/Skeleton';
import { ConfirmDialog, EmptyState } from '@/components/feedback';
import { ProfileSidebar } from '@/features/profile/components';

import { ExchangeRequest } from '@/features/posts/types';

import {
  OfferCard,
  OfferDetailModal,
  OfferQuickReviewModal,
  OfferTabs,
} from '../components';
import {
  useCancelOffer,
  useConfirmOfferHandover,
  useDecideOffer,
  useMyOffers,
  useReviewOffer,
} from '../hooks';
import {
  OfferDirectionTab,
  OfferReviewPayload,
  OfferStatusFilter,
} from '../types';

export const MyOffersPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedId = Number(searchParams.get('requestId'));
  const linkedRequest = Number.isSafeInteger(linkedId) && linkedId > 0 ? linkedId : null;
  const { user } = useAuth();
  const { openChatWithPartner } = useChat();

  const [direction, setDirection] = useState<OfferDirectionTab>('SENT');
  const [statusFilter, setStatusFilter] = useState<OfferStatusFilter>('ALL');
  const [cancelTarget, setCancelTarget] = useState<ExchangeRequest | null>(null);
  const [reviewTarget, setReviewTarget] = useState<ExchangeRequest | null>(null);
  const [detailTarget, setDetailTarget] = useState<ExchangeRequest | null>(null);

  // Fetch all offers once so tab counts and filtering stay accurate and responsive
  const { data: offersResponse, isLoading, isError, refetch } = useMyOffers({
    direction: 'ALL',
    size: 50,
  });

  const decideMutation = useDecideOffer();
  const cancelMutation = useCancelOffer();
  const confirmMutation = useConfirmOfferHandover();
  const reviewMutation = useReviewOffer();

  const allOffers = useMemo(
    () => offersResponse?.data ?? [],
    [offersResponse?.data]
  );
  const currentUserId = Number(user?.id) || 0;

  const directionCounts = useMemo(() => {
    const sent = allOffers.filter((o) => o.senderId === currentUserId).length;
    const received = allOffers.filter((o) => o.receiverId === currentUserId).length;
    return {
      all: allOffers.length,
      sent,
      received,
    };
  }, [allOffers, currentUserId]);

  const offersInDirection = useMemo(() => {
    if (direction === 'SENT') {
      return allOffers.filter((o) => o.senderId === currentUserId);
    }
    if (direction === 'RECEIVED') {
      return allOffers.filter((o) => o.receiverId === currentUserId);
    }
    return allOffers;
  }, [allOffers, direction, currentUserId]);

  const statusCounts = useMemo(() => {
    const active = offersInDirection.filter((o) =>
      ['ACCEPTED', 'SENDER_CONFIRMED', 'RECEIVER_CONFIRMED'].includes(o.status)
    ).length;
    const pending = offersInDirection.filter((o) => o.status === 'PENDING').length;
    const completed = offersInDirection.filter((o) => o.status === 'COMPLETED').length;

    return {
      all: offersInDirection.length,
      active,
      pending,
      completed,
    };
  }, [offersInDirection]);

  const filteredOffers = useMemo(() => {
    if (statusFilter === 'ACTIVE') {
      return offersInDirection.filter((o) =>
        ['ACCEPTED', 'SENDER_CONFIRMED', 'RECEIVER_CONFIRMED'].includes(o.status)
      );
    }
    if (statusFilter === 'PENDING') {
      return offersInDirection.filter((o) => o.status === 'PENDING');
    }
    if (statusFilter === 'COMPLETED') {
      return offersInDirection.filter((o) => o.status === 'COMPLETED');
    }
    return offersInDirection;
  }, [offersInDirection, statusFilter]);

  const studentInfo = useMemo(
    () => ({
      fullName: user?.name || 'Sinh viên',
      phone: '',
    }),
    [user]
  );

  const getPartnerName = (offer: ExchangeRequest | null): string => {
    if (!offer) return 'bạn học';
    const isSender = offer.senderId === currentUserId;
    return (isSender ? offer.receiver?.fullName : offer.sender?.fullName) || 'bạn học';
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    cancelMutation.mutate(cancelTarget.requestId, {
      onSuccess: () => setCancelTarget(null),
    });
  };

  const handleReviewSubmit = (requestId: number, payload: OfferReviewPayload) => {
    reviewMutation.mutate(
      { requestId, payload },
      {
        onSuccess: () => setReviewTarget(null),
      }
    );
  };

  const handleMessagePartner = (target: ExchangeRequest) => {
    const isSender = target.senderId === currentUserId;
    const partner = isSender ? target.receiver : target.sender;
    const rawType = target.targetItem?.tradeType;
    const tradeType: 'EXCHANGE' | 'SELL' | 'GIVEAWAY' =
      rawType === 'EXCHANGE' || rawType === 'GIVEAWAY' ? rawType : 'SELL';

    openChatWithPartner({
      partnerId: partner?.userId || (isSender ? target.receiverId : target.senderId),
      partnerName: partner?.fullName || 'Bạn học UniPass',
      partnerSchool: partner?.schoolShort || 'ĐHQG',
      itemId: target.targetItemId,
      itemTitle: target.targetItem?.title,
      tradeType,
      initialMessage: target.note || undefined,
    });
  };

  const isMutating =
    decideMutation.isPending ||
    cancelMutation.isPending ||
    confirmMutation.isPending;

  return (
    <div className="page-stack">
      {/* A. Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-[13px] text-[#756A63] h-5"
      >
        <Link
          to={ROUTES.HOME}
          className="flex items-center gap-1.5 hover:text-[#221A14] transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Trang chủ</span>
        </Link>
        <span className="text-[#9E928A] select-none">&gt;</span>
        <Link
          to={ROUTES.PROFILE.ME}
          className="hover:text-[#221A14] transition-colors"
        >
          Tài khoản sinh viên
        </Link>
        <span className="text-[#9E928A] select-none">&gt;</span>
        <span className="font-semibold text-[#221A14]">Đồ 0đ &amp; Đã nhận</span>
      </nav>

      {/* B. Two-Column Dashboard Grid */}
      <div className="w-full flex flex-col lg:flex-row gap-6 items-start">
        {/* Cột trái: ProfileSidebar tái sử dụng */}
        <ProfileSidebar
          fullName={studentInfo.fullName}
          phone={studentInfo.phone}

          offersCount={directionCounts.sent}
          isVerified={false}
          activeTab="offers"
        />

        {/* Cột phải: Nội dung chính quản lý kèo đã gửi / đã nhận */}
        <main className="flex-1 w-full min-w-0 bg-white rounded-2xl border border-[#E6DACD] p-6 sm:p-8 shadow-[0px_2px_8px_rgba(45,36,30,0.05)] flex flex-col gap-6">
          {/* Header */}
          <div>
            <h1 className="font-heading font-bold text-2xl text-[#221A14] tracking-tight">
              Đồ 0đ &amp; Vật phẩm trao đổi
            </h1>
            <p className="text-sm text-[#756A63] mt-1">
              Theo dõi các món đồ bạn đăng ký xin nhận, đề xuất đổi đồ đã gửi và yêu cầu nhận được từ bạn học tại sảnh KTX
            </p>
          </div>

          {/* Direction & Status Tabs */}
          <OfferTabs
            direction={direction}
            statusFilter={statusFilter}
            directionCounts={directionCounts}
            statusCounts={statusCounts}
            onDirectionChange={(nextDir) => {
              setDirection(nextDir);
              setStatusFilter('ALL');
            }}
            onStatusFilterChange={setStatusFilter}
          />

          {/* Guard Clauses: Loading / Error / Empty / List */}
          {isLoading ? (
            <div className="flex flex-col gap-4">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl border border-[#E6DACD] flex items-center gap-4"
                >
                  <Skeleton className="w-20 h-20 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2.5">
                    <Skeleton className="h-4 w-48 rounded" />
                    <Skeleton className="h-5 w-3/4 rounded" />
                    <Skeleton className="h-3.5 w-1/2 rounded" />
                  </div>
                  <Skeleton className="h-9 w-36 rounded-xl hidden sm:block" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="p-8 rounded-2xl border border-[#E6DACD] bg-[#FAF6F0]/60 text-center flex flex-col items-center gap-3">
              <p className="font-heading font-bold text-base text-[#2D241E]">
                Không thể tải danh sách đề xuất trao đổi
              </p>
              <p className="text-xs text-[#756A63]">
                Đã có lỗi xảy ra khi lấy dữ liệu giao dịch. Vui lòng thử lại.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Thử lại</span>
              </button>
            </div>
          ) : filteredOffers.length === 0 ? (
            <EmptyState
              title="Chưa có kèo trao đổi hoặc đồ 0đ nào"
              description={
                direction === 'RECEIVED'
                  ? 'Hiện chưa có bạn học nào gửi đề xuất đổi đồ cho bài đăng của bạn.'
                  : 'Bạn chưa gửi yêu cầu nhận đồ 0đ hoặc đề xuất đổi đồ nào trong mục này.'
              }
              actionText="Khám phá đồ dùng & sách ngay"
              onAction={() => navigate(ROUTES.POSTS.LIST)}
            />
          ) : (
            <div className="flex flex-col gap-4">
              {filteredOffers.map((offer) => (
                <OfferCard
                  key={offer.requestId}
                  offer={offer}
                  currentUserId={currentUserId}
                  isProcessing={isMutating}
                  onViewPost={(itemId) => navigate(ROUTES.POSTS.DETAIL(itemId))}
                  onViewDetail={(target) => setDetailTarget(target)}
                  onConfirmHandover={(target) =>
                    confirmMutation.mutate(target.requestId)
                  }
                  onCancelOffer={(target) => setCancelTarget(target)}
                  onAcceptOffer={(target) =>
                    decideMutation.mutate({
                      requestId: target.requestId,
                      accept: true,
                    })
                  }
                  onRejectOffer={(target) =>
                    decideMutation.mutate({
                      requestId: target.requestId,
                      accept: false,
                    })
                  }
                  onMessagePartner={handleMessagePartner}
                  onOpenReview={(target) => setReviewTarget(target)}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Confirm Dialog hủy yêu cầu */}
      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Hủy yêu cầu này?"
        message={`Bạn có chắc muốn hủy yêu cầu cho "${
          cancelTarget?.targetItem?.title || 'món đồ này'
        }"? Bạn vẫn có thể gửi lại đề xuất sau nếu món đồ còn.`}
        confirmText="Xác nhận hủy"
        cancelText="Giữ lại"
        variant="danger"
        isLoading={cancelMutation.isPending}
        onConfirm={handleConfirmCancel}
        onClose={() => setCancelTarget(null)}
      />

      {/* Modal đánh giá sao & lời cảm ơn */}
      <OfferQuickReviewModal
        isOpen={Boolean(reviewTarget)}
        offer={reviewTarget}
        partnerName={getPartnerName(reviewTarget)}
        isSubmitting={reviewMutation.isPending}
        onClose={() => setReviewTarget(null)}
        onSubmit={handleReviewSubmit}
      />

      {/* Modal chi tiết yêu cầu trao đổi (GET /exchange-requests/{id}) */}
      <OfferDetailModal
        isOpen={Boolean(detailTarget || linkedRequest)}
        requestId={detailTarget?.requestId ?? linkedRequest}
        initialOffer={detailTarget}
        currentUserId={currentUserId}
        isProcessing={isMutating}
        onClose={() => { setDetailTarget(null); if (searchParams.has('requestId')) { const next = new URLSearchParams(searchParams); next.delete('requestId'); setSearchParams(next, { replace: true }); } }}
        onViewPost={(itemId) => navigate(ROUTES.POSTS.DETAIL(itemId))}
        onConfirmHandover={(target) => confirmMutation.mutate(target.requestId)}
        onCancelOffer={(target) => setCancelTarget(target)}
        onAcceptOffer={(target) =>
          decideMutation.mutate({
            requestId: target.requestId,
            accept: true,
          })
        }
        onRejectOffer={(target) =>
          decideMutation.mutate({
            requestId: target.requestId,
            accept: false,
          })
        }
        onMessagePartner={handleMessagePartner}
        onOpenReview={(target) => setReviewTarget(target)}
      />
    </div>
  );
};

export default MyOffersPage;
