import { ApiImage } from '@/components/ui/ApiImage';
import React, { useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Home,
  Star,
  Package,
  ExternalLink,
  ArrowLeftRight,
  Gift,
  Tag,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';
import { useItemsQuery } from '@/features/posts/hooks';
import { ReportItemModal } from '@/features/posts/components/detail/ReportItemModal';
import { formatCurrency } from '@/utils/formatCurrency';
import { useUserReviews } from '../hooks';
import { PublicProfileHeader } from '../components/PublicProfileHeader';
import { UserReviewsList } from '../components/UserReviewsList';
import { PublicProfileSummary, PublicProfileTab } from '../types';

const FALLBACK_ITEM_IMAGE =
  'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600';

export const PublicProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const location = useLocation();
  const { user: currentUser } = useAuth();
  const { openChatWithPartner } = useChat();

  const [activeTab, setActiveTab] = useState<PublicProfileTab>('REVIEWS');
  const [page, setPage] = useState(0);
  const [itemPage,setItemPage]=useState(0);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const passedSummary = (
    location.state as { userSummary?: Partial<PublicProfileSummary> } | null
  )?.userSummary;

  const {
    data: reviewsResponse,
    isLoading: isReviewsLoading,
    isError: isReviewsError,
    refetch: refetchReviews,
  } = useUserReviews(userId, { page, size: 10 });

  const numericUserId = Number(userId || 0);
  const { data: itemsResponse, isLoading: isItemsLoading, isError: isItemsError, refetch: refetchItems } = useItemsQuery({
    authorId: numericUserId, page:itemPage, size:12,
  });
  const userItems = useMemo(()=>itemsResponse?.data || [],[itemsResponse?.data]);

  const firstItemAuthor = userItems[0]?.author;

  const profileSummary: PublicProfileSummary = useMemo(() => {
    return {
      userId: numericUserId,
      fullName:
        passedSummary?.fullName ||
        firstItemAuthor?.fullName ||
        `Thành viên #${userId}`,
      avatar: passedSummary?.avatar ?? firstItemAuthor?.avatar ?? null,
      universityShort:
        passedSummary?.universityShort ||
        firstItemAuthor?.universityShort ||
        '',
      campusName:
        passedSummary?.campusName || userItems[0]?.campusName || '',
      bioFaculty:
        passedSummary?.bioFaculty || 'Thành viên UniPass',
      verifiedEdu: passedSummary?.verifiedEdu ?? false,
      completedTradesCount:

        (reviewsResponse?.data?.totalElements || 0),
    };
  }, [passedSummary, firstItemAuthor, userId, numericUserId, userItems, reviewsResponse]);

  const trustScore =
    reviewsResponse?.data?.trustScore ?? firstItemAuthor?.trustScore ?? 0;
  const totalReviews = reviewsResponse?.data?.totalElements ?? 0;
  const reviews = reviewsResponse?.data?.content || [];
  const totalPages = reviewsResponse?.data?.totalPages || 1;

  const isOwnProfile = Boolean(
    currentUser?.id && String(currentUser.id) === String(userId)
  );

  const handleMessageUser = () => {
    const firstItem = userItems[0];
    openChatWithPartner({
      partnerId: profileSummary.userId,
      partnerName: profileSummary.fullName,
      partnerSchool: profileSummary.universityShort,
      partnerAvatar: profileSummary.avatar || undefined,
      itemId: firstItem?.itemId,
      itemTitle: firstItem?.title,
      tradeType:
        firstItem?.type === 'SALE'
          ? 'SELL'
          : firstItem?.type || 'EXCHANGE',
    });
  };

  return (
    <div className="page-stack">
      <div className="page-stack">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-[13px] text-[#756A63]"
        >
          <Link
            to={ROUTES.HOME}
            className="flex items-center gap-1.5 hover:text-[#221A14] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Trang chủ</span>
          </Link>
          <span className="text-[#9E928A]">&gt;</span>
          <span className="text-[#756A63]">Hồ sơ sinh viên</span>
          <span className="text-[#9E928A]">&gt;</span>
          <span className="font-semibold text-[#221A14] truncate">
            {profileSummary.fullName}
          </span>
        </nav>

        {/* Public Header Card */}
        <PublicProfileHeader
          profile={profileSummary}
          trustScore={trustScore}
          totalReviews={totalReviews}
          isOwnProfile={isOwnProfile}
          onMessageUser={handleMessageUser}
          onReportUser={() => setIsReportModalOpen(true)}
        />

        {/* Tabs */}
        <div className="bg-white rounded-2xl border border-[#E6DACD] p-2 flex items-center gap-2 shadow-[0px_2px_8px_rgba(45,36,30,0.03)]">
          <button
            type="button"
            onClick={() => setActiveTab('REVIEWS')}
            className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl font-heading font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'REVIEWS'
                ? 'bg-[#D35400] text-white shadow-xs'
                : 'text-[#756A63] hover:text-[#221A14] hover:bg-[#FAF6F0]'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>Đánh giá uy tín ({totalReviews})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ITEMS')}
            className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl font-heading font-semibold text-[13.5px] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'ITEMS'
                ? 'bg-[#D35400] text-white shadow-xs'
                : 'text-[#756A63] hover:text-[#221A14] hover:bg-[#FAF6F0]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Vật phẩm đang đăng ({itemsResponse?.meta.totalItems ?? 0})</span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'REVIEWS' ? (
          <UserReviewsList
            reviews={reviews}
            isLoading={isReviewsLoading}
            isError={isReviewsError}
            onRetry={() => refetchReviews()}
            page={reviewsResponse?.data?.page ?? page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        ) : (
          <section className="space-y-3">
            {isItemsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-[#E6DACD] p-4 animate-pulse space-y-3"
                  >
                    <div className="h-40 bg-[#EFE6DC] rounded-xl" />
                    <div className="h-4 w-3/4 bg-[#EFE6DC] rounded" />
                    <div className="h-4 w-1/2 bg-[#FAF6F0] rounded" />
                  </div>
                ))}
              </div>
            ) : isItemsError ? (
              <button onClick={()=>refetchItems()}>Không tải được bài đăng. Thử lại</button>
            ) : userItems.length === 0 ? (
              <div className="bg-white rounded-[14px] border border-[#E6DACD] p-10 text-center flex flex-col items-center gap-2.5">
                <div className="w-12 h-12 rounded-full bg-[#FAF6F0] border border-[#EFE6DC] flex items-center justify-center">
                  <Package className="w-6 h-6 text-[#9E928A]" />
                </div>
                <h3 className="font-heading font-bold text-[16px] text-[#221A14]">
                  Chưa có tin đăng công khai
                </h3>
                <p className="text-[13px] text-[#756A63] max-w-md">
                  Thành viên này hiện không có vật phẩm nào đang mở trao đổi hoặc sang nhượng.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {userItems.map((item) => {
                  const thumb =
                    item.images?.find((img) => img.isThumbnail)?.imageUrl ||
                    item.images?.[0]?.imageUrl ||
                    FALLBACK_ITEM_IMAGE;

                  return (
                    <Link
                      key={item.itemId}
                      to={ROUTES.POSTS.DETAIL(item.itemId)}
                      className="group bg-white rounded-2xl border border-[#E6DACD] overflow-hidden hover:border-[#D35400] hover:shadow-warm-sm transition-all flex flex-col"
                    >
                      <div className="relative h-44 bg-[#FAF6F0] overflow-hidden">
                        <ApiImage
                          src={thumb}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/95 text-[#9E3D00] shadow-xs inline-flex items-center gap-1">
                          {item.type === 'GIVEAWAY' ? (
                            <>
                              <Gift className="w-3 h-3 text-[#1E824C]" />
                              <span>Tặng 0đ</span>
                            </>
                          ) : item.type === 'EXCHANGE' ? (
                            <>
                              <ArrowLeftRight className="w-3 h-3 text-[#D35400]" />
                              <span>Đổi đồ</span>
                            </>
                          ) : (
                            <>
                              <Tag className="w-3 h-3 text-[#D35400]" />
                              <span>Pass rẻ</span>
                            </>
                          )}
                        </span>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <h3 className="font-heading font-bold text-[14.5px] text-[#221A14] group-hover:text-[#D35400] line-clamp-2 transition-colors">
                            {item.title}
                          </h3>
                          {item.campusName && (
                            <p className="text-[12px] text-[#756A63] mt-1 truncate">
                              {item.campusName}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#F3E9DD]">
                          <span className="font-heading font-bold text-[14px] text-[#D35400]">
                            {item.type === 'GIVEAWAY'
                              ? '0 đ'
                              : item.price
                              ? formatCurrency(item.price)
                              : 'Trao đổi ngang'}
                          </span>
                          <span className="text-[12px] font-semibold text-[#756A63] inline-flex items-center gap-1 group-hover:text-[#D35400]">
                            <span>Chi tiết</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
            {!isItemsLoading&&!isItemsError&&(itemsResponse?.meta.totalPages??0)>1&&<nav aria-label="Phân trang bài của thành viên" className="flex gap-4 items-center">
              <button disabled={itemPage===0} onClick={()=>setItemPage(p=>p-1)}>Trang trước</button>
              <span>Trang {itemPage+1} / {itemsResponse?.meta.totalPages}</span>
              <button disabled={!itemsResponse?.meta.hasNextPage} onClick={()=>setItemPage(p=>p+1)}>Trang sau</button>
            </nav>}
          </section>
        )}
      </div>

      {/* Report User Modal */}
      <ReportItemModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        targetType="USER"
        product={{
          item_id: profileSummary.userId,
          title: `Tài khoản: ${profileSummary.fullName}`,
          price: null,
          seller_name: profileSummary.fullName,
          campus_name: profileSummary.campusName,
        }}
      />
    </div>
  );
};

export default PublicProfilePage;
