import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  HeroBanner,
  QuickAccess,
  FreeCornerSection,
  BarterSection,
  SubjectMarketSection,
} from './components';
import { ProductItem, BarterItem, QuickAccessItem } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/feedback/Toast';
import { ROUTES } from '@/constants/routes';
import { useItemsQuery } from '@/features/posts/hooks/useItemsQuery';
import { BackendItem } from '@/features/posts/types';

const mapToBarterItem = (item: BackendItem): BarterItem => ({
  id: String(item.itemId),
  title: item.title,
  conditionTag: item.itemCondition != null ? `Mới ${item.itemCondition}%` : 'Chưa ghi nhận',
  neededItemDescription: item.desiredExchange || 'Đổi lấy tài liệu tương đương',
  sellerName: item.author?.fullName || 'Sinh viên UniPass',
  sellerSchool: item.universityName||'',
  sellerRating: item.author?.trustScore ?? 0,
  location: item.campusName||'',
  imageUrl:
    item.images?.[0]?.imageUrl ||
    '/placeholder.svg',
});

const mapToProductItem = (item: BackendItem): ProductItem => ({
  id: String(item.itemId),
  title: item.title,
  subjectCode: item.courseCode||'',
  price: item.price || 0,
  originalPrice: item.price ? item.price : 0,
  conditionTag: item.itemCondition != null ? `Mới ${item.itemCondition}%` : 'Chưa ghi nhận',
  location: item.campusName||'',
  category: item.category||'',
  imageUrl:
    item.images?.[0]?.imageUrl ||
    '/placeholder.svg',
  seller: {
    name: item.author?.fullName || 'Sinh viên UniPass',
    school: item.universityName||'',
    rating: item.author?.trustScore ?? 0,
  },
});

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  // Queries cho các phần dữ liệu động từ API Backend
  const { data: barterRes } = useItemsQuery({ type: 'EXCHANGE', size: 4 });
  const { data: freeRes } = useItemsQuery({ type: 'GIVEAWAY', size: 4 });
  const { data: saleRes } = useItemsQuery({ type: 'SALE', size: 8 });

  const barterItems = barterRes?.data && Array.isArray(barterRes.data)
    ? barterRes.data.map(mapToBarterItem)
    : [];

  const freeItems = freeRes?.data && Array.isArray(freeRes.data)
    ? freeRes.data.map(mapToProductItem)
    : [];

  const saleItems = saleRes?.data && Array.isArray(saleRes.data)
    ? saleRes.data.map(mapToProductItem)
    : [];

  const handleCreateListing = () => {
    if (!isAuthenticated) {
      showToast({
        type: 'info',
        message: 'Vui lòng đăng nhập để đăng tin pass đồ hoặc tặng 0đ!',
      });
      navigate('?login=true');
      return;
    }
    navigate(ROUTES.POSTS.CREATE);
  };

  const handleSearchCourseCode = () => {
    navigate(`${ROUTES.POSTS.LIST}?focus=course`);
  };

  const handleExploreFreeCorner = () => {
    const el = document.getElementById('free-corner-title');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(`${ROUTES.POSTS.LIST}?type=GIVEAWAY`);
    }
  };

  const handleQuickAccessClick = (item: QuickAccessItem) => {
    const routeMap: Record<string, string> = {
      'qa-1': `${ROUTES.POSTS.LIST}?type=GIVEAWAY`,
      'qa-2': `${ROUTES.POSTS.LIST}?type=EXCHANGE`,
      'qa-3': `${ROUTES.POSTS.LIST}?focus=course`,
      'qa-4': `${ROUTES.POSTS.LIST}?tag=urgent`,
      'qa-5': `${ROUTES.POSTS.LIST}?category=may-tinh-casio-thiet-bi`,
      'qa-6': `${ROUTES.POSTS.LIST}?category=linh-kien-kit-thi-nghiem`,
      'qa-7': `${ROUTES.POSTS.LIST}?campus=ktx-b,ktx-a`,
      'qa-8': `${ROUTES.POSTS.LIST}?sort=reputation`,
    };
    navigate(routeMap[item.id] || `${ROUTES.POSTS.LIST}?type=${item.id}`);
  };

  const handleClaimFreeItem = (item: ProductItem) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    navigate(ROUTES.POSTS.DETAIL(item.id));
  };

  const handleSendBarterOffer = (item: BarterItem) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    navigate(ROUTES.POSTS.DETAIL(item.id));
  };

  const handleSelectProduct = (product: ProductItem) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    navigate(ROUTES.POSTS.DETAIL(product.id));
  };

  const handleLoadMore = () => {
    navigate(ROUTES.POSTS.LIST);
  };

  return (
    <div className="flex flex-col gap-10 relative">
      {/* 1. HeroBanner */}
      <HeroBanner
        onSearchCourseCode={handleSearchCourseCode}
        onExploreFreeCorner={handleExploreFreeCorner}
        onCreateListing={handleCreateListing}
      />

      {/* 2. QuickAccess */}
      <QuickAccess onItemClick={handleQuickAccessClick} />

      {/* 3. Góc Trao Tặng 0đ */}
      <FreeCornerSection
        items={freeItems}
        onViewAll={() => navigate(`${ROUTES.POSTS.LIST}?type=GIVEAWAY`)}
        onClaimItem={handleClaimFreeItem}
      />

      {/* 4. Đề Xuất Trao Đổi Ngang */}
      <BarterSection
        items={barterItems}
        onViewRoom={() => navigate(`${ROUTES.POSTS.LIST}?type=EXCHANGE`)}
        onSendOffer={handleSendBarterOffer}
      />

      {/* 5. Thanh Lý Theo Mã Học Phần */}
      <SubjectMarketSection
        items={saleItems}
        onSelectProduct={handleSelectProduct}
        onLoadMore={handleLoadMore}
      />

      {/* Floating CTA Đăng tin trên Mobile & Tablet */}
      <button
        type="button"
        onClick={handleCreateListing}
        aria-label="Đăng tin mới"
        className="fixed bottom-6 right-6 md:hidden z-30 flex items-center gap-2 px-4 py-3 rounded-full bg-brand-primary text-white font-semibold text-[14px] shadow-warm-lg hover:bg-brand-600 active:scale-95 transition-warm cursor-pointer"
      >
        <Plus className="w-5 h-5 stroke-[2.5]" />
        <span>Đăng tin</span>
      </button>
    </div>
  );
};

export default HomePage;
