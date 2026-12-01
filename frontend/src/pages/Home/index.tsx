import { useNavigate } from 'react-router-dom';
import {
  ArrowRightLeft,
  Gift,
  GraduationCap,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/context/AuthContext';
import { useItemsQuery } from '@/features/posts/hooks/useItemsQuery';
import { ListingSection } from '@/features/posts/components/list/ListingSection';
import type { BackendItem } from '@/features/posts/types';
import { HeroBanner } from './components/HeroBanner';

export function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const free = useItemsQuery({ type: 'GIVEAWAY', size: 4 });
  const barter = useItemsQuery({ type: 'EXCHANGE', size: 4 });
  const sale = useItemsQuery({ type: 'SALE', size: 8 });
  const select = (item: BackendItem) =>
    navigate(ROUTES.POSTS.DETAIL(item.itemId));
  const create = () =>
    navigate(
      isAuthenticated
        ? ROUTES.POSTS.CREATE
        : `${ROUTES.AUTH.LOGIN}?redirect=${encodeURIComponent(ROUTES.POSTS.CREATE)}`
    );
  return (
    <div className="space-y-10 sm:space-y-14">
      <HeroBanner
        onSearchCourseCode={() => navigate(ROUTES.POSTS.LIST)}
        onExploreFreeCorner={() =>
          navigate(`${ROUTES.POSTS.LIST}?type=GIVEAWAY`)
        }
        onCreateListing={create}
      />
      <nav
        aria-label="Khám phá nhanh"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4"
      >
        {[
          {
            title: 'Góc tặng 0đ',
            detail: 'Một món quà, thêm một kết nối',
            icon: Gift,
            path: '?type=GIVEAWAY',
            tone: 'text-secondary-600 bg-secondary-50',
          },
          {
            title: 'Đồ đổi đồ',
            detail: 'Mang món bạn có, tìm món bạn cần',
            icon: ArrowRightLeft,
            path: '?type=EXCHANGE',
            tone: 'text-brand-700 bg-brand-50',
          },
          {
            title: 'Tìm theo học phần',
            detail: 'Giáo trình đúng môn, học dễ hơn',
            icon: GraduationCap,
            path: '?focus=course',
            tone: 'text-[#655B81] bg-[#F0EDF6]',
          },
        ].map(({ title, detail, icon: Icon, path, tone }) => (
          <button
            key={title}
            type="button"
            onClick={() => navigate(`${ROUTES.POSTS.LIST}${path}`)}
            className="flex items-center gap-4 text-left rounded-2xl border border-border-card bg-white p-4 sm:p-5 hover:border-[#C5AE96] transition-colors"
          >
            <span className={`rounded-xl p-3 ${tone}`}>
              <Icon size={21} strokeWidth={1.7} />
            </span>
            <span className="min-w-0">
              <strong className="block text-sm">{title}</strong>
              <span className="block mt-1 text-xs text-text-muted leading-relaxed">
                {detail}
              </span>
            </span>
            <ArrowRight
              size={16}
              className="ml-auto shrink-0 text-text-muted"
            />
          </button>
        ))}
      </nav>
      <ListingSection
        id="free-corner-title"
        eyebrow="CHIA SẺ ĐIỀU TỐT"
        title="Góc tặng 0đ"
        description="Những món đồ vẫn còn hữu ích, đang chờ một người bạn mới."
        items={free.data?.data || []}
        isLoading={free.isLoading}
        isError={free.isError}
        onRetry={() => free.refetch()}
        onViewAll={() => navigate(`${ROUTES.POSTS.LIST}?type=GIVEAWAY`)}
        onSelect={select}
      />
      <ListingSection
        eyebrow="CÓ QUA, CÓ LẠI"
        title="Đổi đồ, thêm niềm vui"
        description="Trao món đồ bạn không còn dùng để nhận thứ mình đang cần."
        items={barter.data?.data || []}
        isLoading={barter.isLoading}
        isError={barter.isError}
        onRetry={() => barter.refetch()}
        onViewAll={() => navigate(`${ROUTES.POSTS.LIST}?type=EXCHANGE`)}
        onSelect={select}
      />
      <ListingSection
        eyebrow="VỪA MỚI LÊN KỆ"
        title="Pass lại, giá sinh viên"
        description="Giáo trình và đồ dùng học tập được đăng bán gần đây."
        items={sale.data?.data || []}
        isLoading={sale.isLoading}
        isError={sale.isError}
        onRetry={() => sale.refetch()}
        onViewAll={() => navigate(`${ROUTES.POSTS.LIST}?type=SALE`)}
        onSelect={select}
      />
      <aside className="flex flex-col sm:flex-row gap-5 items-start sm:items-center rounded-2xl border border-[#CFDBCB] bg-[#EDF2E8] p-6 sm:p-8">
        <span className="p-3 bg-white/70 rounded-xl text-[#34624B]">
          <MapPin size={24} />
        </span>
        <div className="flex-1">
          <h2 className="font-semibold text-base">
            Hẹn gặp gần trường. Kiểm tra đồ tận tay.
          </h2>
          <p className="text-sm text-[#586A57] mt-2">
            Chọn nơi công cộng, trao đổi rõ tình trạng và kiểm tra món đồ trước
            khi hoàn tất giao dịch.
          </p>
        </div>
        <button
          type="button"
          className="ui-text-link text-[#34624B] shrink-0"
          onClick={create}
        >
          Bắt đầu chia sẻ <ArrowRight size={17} />
        </button>
      </aside>
    </div>
  );
}
export default HomePage;
