import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

import { useToast } from '@/components/feedback/Toast';
import { AdminLayoutOutletContext } from '@/types';

import {
  AdminPostFilterBar,
  AdminPostReviewModal,
  AdminPostTable,
} from '../components';
import { useAdminPendingPosts, useModeratePost } from '../hooks';
import {
  AdminCampusScope,
  AdminPendingPost,
  AdminPendingPostFilter,
  AdminPostCategoryTab,
  AdminPostSortOption,
  AdminPostTradeFilter,
} from '../types';

const CAMPUS_CHIP_LABEL: Record<AdminCampusScope, string> = {
  ALL: 'KTX Khu B (ĐHQG)',
  KTX_B: 'KTX Khu B (ĐHQG)',
  KTX_A: 'KTX Khu A (ĐHQG)',
  THU_DUC: 'Cơ sở Thủ Đức',
};

export const AdminPostsPage: React.FC = () => {
  const { showToast } = useToast();
  const outletContext = useOutletContext<AdminLayoutOutletContext | undefined>();
  const campus = outletContext?.campus || 'ALL';

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<AdminPostCategoryTab>('ALL');
  const [tradeType, setTradeType] = useState<AdminPostTradeFilter>('ALL');
  const [sort, setSort] = useState<AdminPostSortOption>('NEWEST');
  const [conditionMin, setConditionMin] = useState<number | undefined>(undefined);
  const [onlySafeScanValid, setOnlySafeScanValid] = useState(false);
  const [page, setPage] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [inspectingPost, setInspectingPost] = useState<AdminPendingPost | null>(null);
  const [moderatingId, setModeratingId] = useState<string | null>(null);

  const filter: AdminPendingPostFilter = useMemo(
    () => ({
      search,
      category,
      tradeType,
      sort,
      campus,
      conditionMin,
      onlySafeScanValid,
      page,
      size: 4,
    }),
    [search, category, tradeType, sort, campus, conditionMin, onlySafeScanValid, page]
  );

  const { data, isLoading, isError, refetch } = useAdminPendingPosts(filter);

  const {
    moderatePostAsync,
    isModeratingSingle,
    batchModeratePostsAsync,
    isBatchModerating,
  } = useModeratePost();

  const responseData = data?.data;
  const items = useMemo(() => responseData?.items || [], [responseData]);
  const categoryCounts = responseData?.categoryCounts || {
    ALL: 0,
    TEXTBOOK: 0,
    SUPPLIES: 0,
    ELECTRONICS: 0,
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    const pageIds = items.map((item) => item.id);
    const allOnPageSelected =
      pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleApproveSingle = async (post: AdminPendingPost, note = '') => {
    try {
      setModeratingId(post.id);
      await moderatePostAsync({
        id: post.id,
        payload: {
          decision: 'approve',
          note: note || undefined,
        },
      });
      setSelectedIds((prev) => prev.filter((id) => id !== post.id));
      if (inspectingPost?.id === post.id) {
        setInspectingPost(null);
      }
    } finally {
      setModeratingId(null);
    }
  };

  const handleRejectSingle = async (
    post: AdminPendingPost,
    reasons: string[],
    note: string
  ) => {
    try {
      setModeratingId(post.id);
      await moderatePostAsync({
        id: post.id,
        payload: {
          decision: 'reject',
          reasons,
          note: note || undefined,
        },
      });
      setSelectedIds((prev) => prev.filter((id) => id !== post.id));
      setInspectingPost(null);
    } finally {
      setModeratingId(null);
    }
  };

  const handleBatchApprove = async () => {
    if (selectedIds.length === 0) return;
    await batchModeratePostsAsync({
      ids: selectedIds,
      decision: 'approve',
    });
    setSelectedIds([]);
  };

  const handleViewProfile = (post: AdminPendingPost) => {
    showToast({
      message: `Hồ sơ ${post.author.fullName} (MSSV: ${post.author.studentCode}) • Uy tín ${post.author.trustScore.toFixed(1)}/5.0 (${post.author.completedTrades} giao lưu thành công).`,
      type: 'info',
    });
  };

  return (
    <div className="space-y-5">
      <AdminPostFilterBar
        totalPending={responseData?.totalPendingGlobal ?? categoryCounts.ALL}
        selectedCount={selectedIds.length}
        campusLabel={CAMPUS_CHIP_LABEL[campus]}
        filter={filter}
        categoryCounts={categoryCounts}
        isBatchPending={isBatchModerating}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(0);
        }}
        onCategoryChange={(nextCategory) => {
          setCategory(nextCategory);
          setPage(0);
        }}
        onTradeTypeChange={(nextTradeType) => {
          setTradeType(nextTradeType);
          setPage(0);
        }}
        onSortChange={(nextSort) => {
          setSort(nextSort);
          setPage(0);
        }}
        onToggleConditionFilter={(nextMin) => {
          setConditionMin(nextMin);
          setPage(0);
        }}
        onToggleSafeScanFilter={(nextOnlyValid) => {
          setOnlySafeScanValid(nextOnlyValid);
          setPage(0);
        }}
        onClearSelection={() => setSelectedIds([])}
        onBatchApprove={handleBatchApprove}
      />

      <AdminPostTable
        items={items}
        selectedIds={selectedIds}
        page={responseData?.page ?? page}
        size={responseData?.size ?? 4}
        total={responseData?.total ?? 0}
        totalPages={responseData?.totalPages ?? 1}
        isLoading={isLoading}
        isError={isError}
        moderatingId={moderatingId}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAll={handleToggleSelectAll}
        onInspect={(post) => setInspectingPost(post)}
        onApprove={(post) => handleApproveSingle(post)}
        onRejectQuick={(post) => setInspectingPost(post)}
        onPageChange={setPage}
        onRetry={() => refetch()}
      />

      <AdminPostReviewModal
        post={inspectingPost}
        isOpen={Boolean(inspectingPost)}
        isSubmitting={isModeratingSingle}
        onClose={() => setInspectingPost(null)}
        onApprove={(post, note) => handleApproveSingle(post, note)}
        onReject={(post, reasons, note) => handleRejectSingle(post, reasons, note)}
        onViewProfile={handleViewProfile}
      />
    </div>
  );
};

export default AdminPostsPage;
