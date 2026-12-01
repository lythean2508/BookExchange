import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RefreshCw, X } from 'lucide-react';

import { ROUTES } from '@/constants/routes';
import { POST_LIST_PAGE_SIZE } from '@/constants/post';
import { useChat } from '@/context/ChatContext';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/feedback/EmptyState';

import {
  ActiveFilterChips,
  PostFilterSidebar,
  PostListCard,
  PostListPagination,
  PostSortToolbar,
} from '../components/list';
import { useItemsQuery, usePostListFilters } from '../hooks';
import { BackendItem } from '../types';

export const PostListPage: React.FC = () => {
  const navigate = useNavigate();
  const { openChatWithPartner } = useChat();
  const courseInputRef = useRef<HTMLInputElement | null>(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const {
    filters,
    apiParams,
    activeChips,
    headerInfo,
    shouldFocusCourse,
    setType,
    toggleCampus,
    setCourseCode,
    toggleFaculty,
    setPriceRange,
    setConditionRange,
    setSort,
    setViewMode,
    setPage,
    resetFilters,
  } = usePostListFilters();

  const { data: itemsResponse, isLoading, isError, refetch } = useItemsQuery(apiParams);

  const items = itemsResponse?.data || [];
  const totalItems = itemsResponse?.meta?.totalItems ?? items.length;
  const totalPages =
    itemsResponse?.meta?.totalPages ??
    (Math.ceil(totalItems / POST_LIST_PAGE_SIZE) || 1);

  useEffect(() => {
    if (shouldFocusCourse) {
      const timer = setTimeout(() => {
        courseInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldFocusCourse]);

  const handleSelectItem = (item: BackendItem) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    navigate(ROUTES.POSTS.DETAIL(item.itemId));
  };

  const handleQuickAction = (item: BackendItem) => {
    if (item.type === 'SALE') {
      openChatWithPartner({
        partnerId: item.author?.userId ?? item.userId,
        partnerName: item.author?.fullName || 'Sinh viên UniPass',
        partnerSchool: item.author?.universityShort || 'ĐHQG',
        partnerAvatar: item.author?.avatar || undefined,
        itemId: item.itemId,
        itemTitle: item.title,
        tradeType: 'SELL',
      });
      return;
    }
    handleSelectItem(item);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6 items-start font-body">
      {/* Cột trái: Bộ lọc nâng cao trên Desktop */}
      <div className="hidden lg:block w-[248px] shrink-0 sticky top-[164px]">
        <PostFilterSidebar
          filters={filters}
          courseInputRef={courseInputRef}
          onChangeType={setType}
          onToggleCampus={toggleCampus}
          onCourseCodeChange={setCourseCode}
          onToggleFaculty={toggleFaculty}
          onSelectPriceRange={setPriceRange}
          onSelectConditionRange={setConditionRange}
          onResetFilters={resetFilters}
        />
      </div>

      {/* Mobile Filter Drawer */}
      {isMobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bộ lọc tìm kiếm"
          onClick={() => setIsMobileFilterOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-start lg:hidden animate-in fade-in-0 duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[310px] max-w-[88vw] h-full bg-[#FAF6F0] p-4 overflow-y-auto shadow-warm-lg"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-heading font-bold text-sm text-[#2D241E]">
                Tùy chỉnh bộ lọc
              </span>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                aria-label="Đóng bộ lọc"
                className="p-1.5 rounded-lg bg-white border border-[#E6DACD] text-[#756A63] hover:text-[#2D241E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <PostFilterSidebar
              filters={filters}
              onChangeType={setType}
              onToggleCampus={toggleCampus}
              onCourseCodeChange={setCourseCode}
              onToggleFaculty={toggleFaculty}
              onSelectPriceRange={setPriceRange}
              onSelectConditionRange={setConditionRange}
              onResetFilters={() => {
                resetFilters();
                setIsMobileFilterOpen(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Cột phải: Nội dung chính */}
      <div className="flex-1 min-w-0 w-full flex flex-col gap-4">
        {/* 1. Breadcrumb & Tiêu đề danh mục */}
        <div className="flex flex-col gap-1.5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center flex-wrap gap-1.5 text-xs text-[#756A63]"
          >
            {headerInfo.breadcrumbItems.map((label, idx) => {
              const isLast = idx === headerInfo.breadcrumbItems.length - 1;
              return (
                <React.Fragment key={`${label}-${idx}`}>
                  {idx > 0 && <span className="text-[#9E928A] select-none">/</span>}
                  {idx === 0 ? (
                    <Link
                      to={ROUTES.HOME}
                      className="hover:text-[#D35400] transition-colors"
                    >
                      {label}
                    </Link>
                  ) : isLast ? (
                    <span className="font-semibold text-[#2D241E]">{label}</span>
                  ) : (
                    <span>{label}</span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="font-heading font-bold text-[22px] sm:text-[26px] text-[#2D241E] tracking-tight leading-tight">
              {headerInfo.title}
            </h1>
            <span className="text-xs sm:text-[13px] text-[#756A63]">
              (Hiển thị {totalItems} bài đăng còn đồ)
            </span>
          </div>
        </div>

        {/* 2. Thanh chip các bộ lọc đang áp dụng */}
        <ActiveFilterChips chips={activeChips} onClearAll={resetFilters} />

        {/* 3. Thanh sắp xếp & Chuyển đổi Grid/List */}
        <PostSortToolbar
          sort={filters.sort}
          viewMode={filters.view}
          totalItems={totalItems}
          pageSize={POST_LIST_PAGE_SIZE}
          onSortChange={setSort}
          onViewModeChange={setViewMode}
          onOpenMobileFilter={() => setIsMobileFilterOpen(true)}
          activeFilterCount={activeChips.length}
        />

        {/* 4. Trạng thái Loading / Error / Empty / Danh sách */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }, (_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#EBE3D8] overflow-hidden p-3 space-y-3"
              >
                <Skeleton className="w-full aspect-[4/3] rounded-xl" />
                <Skeleton className="h-4 w-4/5 rounded" />
                <Skeleton className="h-4 w-1/2 rounded" />
                <Skeleton className="h-8 w-full rounded-xl" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="bg-white rounded-2xl border border-[#E6DACD] p-8 text-center flex flex-col items-center justify-center gap-3">
            <p className="font-heading font-bold text-base text-[#2D241E]">
              Không thể tải danh sách bài đăng
            </p>
            <p className="text-xs text-[#756A63] max-w-md">
              Đã xảy ra sự cố kết nối khi lấy dữ liệu giáo trình và đồ dùng sinh viên. Vui lòng thử lại.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-1 px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Thử lại</span>
            </button>
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="Chưa tìm thấy món đồ phù hợp"
            description="Thử xóa bớt bộ lọc hoặc tìm bằng mã môn học khác (vd: MA001, IT002, CS101) để xem thêm nhiều bài đăng hơn."
            actionText="Đặt lại tất cả bộ lọc"
            onAction={resetFilters}
          />
        ) : filters.view === 'list' ? (
          <div className="flex flex-col gap-3.5">
            {items.map((item) => (
              <PostListCard
                key={item.itemId}
                item={item}
                viewMode="list"
                onSelect={handleSelectItem}
                onQuickAction={handleQuickAction}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {items.map((item) => (
              <PostListCard
                key={item.itemId}
                item={item}
                viewMode="grid"
                onSelect={handleSelectItem}
                onQuickAction={handleQuickAction}
              />
            ))}
          </div>
        )}

        {/* 5. Phân trang */}
        {!isLoading && !isError && items.length > 0 && (
          <PostListPagination
            currentPage={filters.page}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  );
};

export default PostListPage;
