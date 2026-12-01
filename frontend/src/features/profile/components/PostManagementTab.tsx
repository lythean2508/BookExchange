import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PostItem, PostStatus, PostManagementTabProps } from '@/features/profile/types';

import { POST_CATEGORIES, POST_ITEMS_PER_PAGE } from '@/constants/post';
import { ROUTES } from '@/constants/routes';
import { useMyItems } from '../hooks';
import { useDeletePost } from '@/features/posts/hooks';
import { BackendItem } from '@/features/posts/types';
import {
  PostStatusFilterTabs,
  PostSearchToolbar,
  PostItemCard,
  PostPagination,
  PostEmptyState,
} from './posts';

export const PostManagementTab: React.FC<PostManagementTabProps> = ({
  initialPosts = [],
  className = '',
}) => {
  const navigate = useNavigate();

  const [activeStatus, setActiveStatus] = useState<PostStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(POST_CATEGORIES[0]);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Lấy toàn bộ items của user để thống kê chính xác số lượng trên các tab
  const {data:allCount}=useMyItems({size:1});
  const {data:activeCount}=useMyItems({status:'AVAILABLE',size:1});
  const {data:completedCount}=useMyItems({status:'COMPLETED',size:1});
  const {data:hiddenCount}=useMyItems({status:'HIDDEN',size:1});

  const statusParam =
    activeStatus === 'active'
      ? 'AVAILABLE'
      : activeStatus === 'completed'
      ? 'COMPLETED'
      : activeStatus === 'hidden'
      ? 'HIDDEN'
      : undefined;

  // Lấy dữ liệu cho trang hiện tại
  const { data: myItemsResponse, isLoading } = useMyItems({
    status: statusParam,
    page: currentPage - 1,
    size: POST_ITEMS_PER_PAGE,
  });


  const deletePostMutation = useDeletePost();

  const posts = useMemo(() => {
    const rawItems = myItemsResponse?.data;
    if (Array.isArray(rawItems) ) {
      return rawItems.map((item: BackendItem): PostItem => {
        const postType: 'pass' | 'gift' | 'completed' =
          item.status === 'COMPLETED'
            ? 'completed'
            : item.type === 'GIVEAWAY'
            ? 'gift'
            : 'pass';

        return {
          id: String(item.itemId),
          title: item.title,
          imageUrl:
            item.images?.[0]?.imageUrl ||
            '/placeholder.svg',
          condition: `Mới ${item.itemCondition}%`,
          category: item.category || 'Giáo trình',
          createdAtText: item.createdAt
            ? new Date(item.createdAt).toLocaleDateString('vi-VN')
            : 'Gần đây',
          price: item.price || 0,
          type: postType,
          location: item.campusName || 'Chưa có địa điểm',
          completedNote: item.status === 'COMPLETED' ? 'Đã hoàn tất giao dịch' : undefined,
          backendStatus: item.status,
        };
      });
    }
    return initialPosts || [];
  }, [myItemsResponse, initialPosts]);

  // Thống kê số lượng bài theo từng trạng thái (từ toàn bộ danh sách items của user)
  const counts={all:allCount?.meta.totalItems??0,active:activeCount?.meta.totalItems??0,completed:completedCount?.meta.totalItems??0,hidden:hiddenCount?.meta.totalItems??0};

  // Bộ lọc danh sách bài đăng
  const filteredPosts = useMemo(() => {
    return posts.filter((item) => {
      // 1. Lọc theo trạng thái tab (nếu server đã lọc thì backendStatus đã khớp; phòng trường hợp fallback mock)
      if (activeStatus === 'active') {
        if (item.backendStatus && item.backendStatus !== 'AVAILABLE') return false;
        if (!item.backendStatus && item.type !== 'pass' && item.type !== 'gift') return false;
      } else if (activeStatus === 'completed') {
        if (item.backendStatus && item.backendStatus !== 'COMPLETED') return false;
        if (!item.backendStatus && item.type !== 'completed') return false;
      } else if (activeStatus === 'hidden') {
        if (item.backendStatus && item.backendStatus !== 'HIDDEN') return false;
      }

      // 2. Lọc theo danh mục
      if (
        selectedCategory !== POST_CATEGORIES[0] &&
        item.category !== selectedCategory
      ) {
        return false;
      }

      // 3. Lọc theo từ khóa tìm kiếm (tên bài hoặc mã môn)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchTitle = item.title.toLowerCase().includes(query);
        const matchCourse = item.courseCode
          ? item.courseCode.toLowerCase().includes(query)
          : false;
        if (!matchTitle && !matchCourse) return false;
      }

      return true;
    });
  }, [posts, activeStatus, selectedCategory, searchQuery]);

  // Phân trang: Nếu server đã phân trang (có myItemsResponse.meta), không phân trang slice lần 2
  const isServerPaginated = Boolean(myItemsResponse?.meta);
  const totalPages = myItemsResponse?.meta?.totalPages ?? (Math.ceil(filteredPosts.length / POST_ITEMS_PER_PAGE) || 1);
  const totalItems = myItemsResponse?.meta?.totalItems ?? filteredPosts.length;

  const paginatedPosts = useMemo(() => {
    if (isServerPaginated) {
      return filteredPosts;
    }
    const startIndex = (currentPage - 1) * POST_ITEMS_PER_PAGE;
    return filteredPosts.slice(startIndex, startIndex + POST_ITEMS_PER_PAGE);
  }, [filteredPosts, isServerPaginated, currentPage]);

  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * POST_ITEMS_PER_PAGE + 1;
  const endItem = Math.min(startItem + paginatedPosts.length - 1, totalItems);

  // Thao tác đổi trạng thái bài viết
  const handleMarkAsPassed = (_postId: string) => {
    navigate('/my-offers');
  };

  const handleMarkAsGifted = (_postId: string) => {
    navigate('/my-offers');
  };

  const handleRepublish = (postId: string) => {
    navigate(ROUTES.POSTS.EDIT(postId));
  };

  const handleDeletePost = (postId: string) => {
    setOpenMenuId(null);
    deletePostMutation.mutate(postId);
  };

  const handleHidePost = (postId: string) => {
    setOpenMenuId(null);
    deletePostMutation.mutate(postId);
  };

  const handleViewDetails = (postId: string) => {
    navigate(ROUTES.PROFILE.MY_POST_DETAIL(postId));
  };

  const handleEditPost = (postId: string) => {
    navigate(`/posts/${postId}/edit`);
  };

  return (
    <div
      className={`w-full bg-white rounded-2xl border border-[#E6DACD] p-6 sm:p-8 flex flex-col gap-6 shadow-[0px_2px_8px_rgba(45,36,30,0.05)] font-body ${className}`}
    >
      {/* A. Tiêu đề tab (Tab Header) */}
      <div>
        <h2 className="font-heading font-bold text-2xl text-[#221A14] tracking-tight">
          Quản lý bài đăng tin
        </h2>
        <p className="font-body text-sm text-[#756A63] mt-1">
          Quản lý bài đăng. Ô tìm kiếm và danh mục bên dưới lọc trong trang hiện tại.
        </p>
      </div>

      {/* B. Thanh bộ lọc trạng thái (Filter Tabs Pills Row) */}
      <PostStatusFilterTabs
        activeStatus={activeStatus}
        counts={counts}
        onStatusChange={(status) => {
          setActiveStatus(status);
          setCurrentPage(1);
        }}
      />

      {/* C. Thanh tìm kiếm & Phân loại danh mục (Search & Category Toolbar) */}
      <PostSearchToolbar
        searchQuery={searchQuery}
        onSearchChange={(query) => {
          setSearchQuery(query);
          setCurrentPage(1);
        }}
        selectedCategory={selectedCategory}
        onCategoryChange={(cat) => {
          setSelectedCategory(cat);
          setCurrentPage(1);
        }}
      />

      {/* D. Danh sách bài đăng (Post Cards Stack) */}
      <div className="flex flex-col gap-4">
        {isLoading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-full bg-[#FAF6F0]/60 rounded-xl p-4 border border-[#E6DACD] animate-pulse flex items-center gap-4"
              >
                <div className="w-20 h-20 rounded-lg bg-black/10 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-black/10 rounded w-1/3" />
                  <div className="h-3 bg-black/10 rounded w-1/2" />
                  <div className="h-3 bg-black/10 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : paginatedPosts.length === 0 ? (
          <PostEmptyState />
        ) : (
          paginatedPosts.map((item) => (
            <PostItemCard
              key={item.id}
              item={item}
              isMenuOpen={openMenuId === item.id}
              onToggleMenu={() =>
                setOpenMenuId((prev) => (prev === item.id ? null : item.id))
              }
              onCloseMenu={() => setOpenMenuId(null)}
              onMarkAsPassed={handleMarkAsPassed}
              onMarkAsGifted={handleMarkAsGifted}
              onRepublish={handleRepublish}
              onDeletePost={handleDeletePost}
              onHidePost={handleHidePost}
              onViewDetails={handleViewDetails}
              onEditPost={handleEditPost}
            />
          ))
        )}
      </div>

      {/* E. Chân trang phân trang (Pagination Footer) */}
      <PostPagination
        currentPage={currentPage}
        totalPages={totalPages}
        startItem={startItem}
        endItem={endItem}
        totalItems={totalItems}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default PostManagementTab;
