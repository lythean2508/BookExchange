import { Link } from 'react-router-dom';
import { Plus, ArrowRight, Star, Package } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { Skeleton } from '@/components/ui/Skeleton';
import { ROUTES } from '@/constants/routes';
import { useMyProfile, useMyItems, useMyReputation } from '../hooks';
import { ProfileSidebar, RecentPostsSection } from '../components';
import type { RecentPostItem } from '../types';

export default function UserProfileOverviewPage() {
  const { data: profile, isLoading, isError } = useMyProfile();
  const { data: reputation } = useMyReputation();
  const all = useMyItems({ size: 5 });
  const active = useMyItems({ status: 'AVAILABLE', size: 1 });
  const completed = useMyItems({ status: 'COMPLETED', size: 1 });
  const recent: RecentPostItem[] = (all.data?.data || []).map((item) => ({
    id: String(item.itemId),
    title: item.title,
    thumbnailUrl: item.images[0]?.imageUrl || '/placeholder.svg',
    condition: `Độ mới ${item.itemCondition ?? 0}%`,
    category: item.category || '',
    timeAgo: new Date(item.createdAt).toLocaleDateString('vi-VN'),
    location: item.campusName || '',
    type: item.type === 'GIVEAWAY' ? 'gift' : 'pass',
    price: item.price ?? undefined,
    statusText: item.status,
    actionLabel: 'Xem bài',
  }));
  return (
    <section className="flex flex-col lg:flex-row gap-6 items-start">
      <ProfileSidebar
        fullName={profile?.fullName || ''}
        phone={profile?.phone || ''}
        postsCount={all.data?.meta.totalItems}
        isVerified={false}
        activeTab="overview"
      />
      <div className="flex-1 w-full min-w-0">
        <PageHeader
          eyebrow="KHÔNG GIAN CỦA BẠN"
          title={
            profile
              ? `Chào ${profile.fullName.split(' ').at(-1)}, hôm nay bạn muốn pass gì?`
              : 'Tổng quan tài khoản'
          }
          description="Theo dõi bài đăng, giao dịch và những kết nối từ các món đồ của bạn."
          actions={
            <Link
              className="ui-button ui-button-primary"
              to={ROUTES.POSTS.CREATE}
            >
              <Plus size={16} /> Đăng tin mới
            </Link>
          }
        />
        {isError && (
          <div className="ui-empty ui-error mb-5">
            Không tải được thông tin tài khoản. Vui lòng thử lại.
          </div>
        )}
        <div className="grid sm:grid-cols-3 gap-4 mb-5">
          {Object.entries({
            'Tổng bài đăng': all.data?.meta.totalItems,
            'Đang hiển thị': active.data?.meta.totalItems,
            'Đã hoàn tất': completed.data?.meta.totalItems,
          }).map(([label, count]) => (
            <article className="stat-card" key={label}>
              <h2>{label}</h2>
              {isLoading ? (
                <Skeleton className="h-9 w-14 mt-3" />
              ) : (
                <strong>{count ?? '—'}</strong>
              )}
            </article>
          ))}
        </div>
        <Panel className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-6">
          <span className="p-3 rounded-xl bg-[#FDF3E1] text-[#9C3B00]">
            <Star size={23} />
          </span>
          <div className="flex-1">
            <h2 className="font-semibold text-sm">
              Uy tín được xây từ mỗi lần trao đổi
            </h2>
            <p className="text-sm text-text-muted mt-1">
              {reputation?.trustScore ?? 0}/5 · {reputation?.reviewCount ?? 0}{' '}
              đánh giá từ cộng đồng
            </p>
          </div>
          <Link
            to={`${ROUTES.PROFILE.ME}?tab=security`}
            className="ui-text-link"
          >
            Cập nhật hồ sơ <ArrowRight size={15} />
          </Link>
        </Panel>
        {all.isLoading ? (
          <Skeleton className="h-52 rounded-2xl" />
        ) : all.isError ? (
          <div className="ui-empty ui-error">
            <Package className="mx-auto mb-2" />
            <p>Không tải được bài đăng.</p>
            <button className="ui-text-link mt-3" onClick={() => all.refetch()}>
              Thử lại
            </button>
          </div>
        ) : (
          <RecentPostsSection posts={recent} />
        )}
      </div>
    </section>
  );
}
export { UserProfileOverviewPage };
