import { ApiImage } from '@/components/ui/ApiImage';
import React from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  RefreshCw,
  Star,
  X,
} from 'lucide-react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

import { AdminPendingPost, AdminPostTableProps } from '../../types';

const renderTradeBadge = (post: AdminPendingPost) => {
  if (post.tradeType === 'SALE') {
    return (
      <div className="space-y-1">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#9E3D00] text-[11px] font-bold">
          {post.tradeLabel}
        </span>
        <p className="font-heading font-bold text-sm text-[#9E3D00]">{post.priceText}</p>
      </div>
    );
  }

  if (post.tradeType === 'FREE') {
    return (
      <div className="space-y-1">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1E824C] text-white text-[11px] font-bold">
          {post.tradeLabel}
        </span>
        {post.secondaryHint && (
          <p className="text-xs font-semibold text-[#1E824C]">{post.secondaryHint}</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1E824C] text-white text-[11px] font-bold">
        {post.tradeLabel}
      </span>
      {post.secondaryHint && (
        <p className="text-xs font-medium text-[#9E3D00] line-clamp-2">{post.secondaryHint}</p>
      )}
    </div>
  );
};

export const AdminPostTable: React.FC<AdminPostTableProps> = ({
  items,
  selectedIds,
  page,
  size,
  total,
  totalPages,
  isLoading,
  isError,
  moderatingId,
  onToggleSelect,
  onToggleSelectAll,
  onInspect,
  onApprove,
  onRejectQuick,
  onPageChange,
  onRetry,
  className = '',
}) => {
  if (isLoading) {
    return (
      <div className={`bg-white rounded-2xl border border-[#EBE3D8] p-5 space-y-3 ${className}`}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className={`bg-white rounded-2xl border border-[#F5D0CD] p-8 text-center space-y-3 ${className}`}>
        <AlertCircle className="w-8 h-8 text-[#D93829] mx-auto" />
        <p className="font-heading font-bold text-[#2D241E]">
          Không thể tải danh sách tin đăng chờ duyệt
        </p>
        <p className="text-sm text-[#756A63]">
          Vui lòng thử làm mới dữ liệu kiểm duyệt.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-sm font-semibold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Thử lại
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Không có bài đăng nào cần duyệt"
        description="Tất cả tin đăng phù hợp bộ lọc hiện tại đã được xử lý hoặc chưa có sinh viên gửi bài mới."
        className={className}
      />
    );
  }

  const allSelectedOnPage =
    items.length > 0 && items.every((item) => selectedIds.includes(item.id));
  const startItem = total === 0 ? 0 : page * size + 1;
  const endItem = Math.min((page + 1) * size, total);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index);

  return (
    <div
      className={`bg-white rounded-2xl border border-[#EBE3D8] shadow-xs overflow-hidden ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-collapse">
          <thead>
            <tr className="bg-[#FAF6F0]/90 border-b border-[#EBE3D8] text-left text-[11px] font-bold uppercase tracking-wider text-[#756A63]">
              <th className="py-3.5 pl-5 pr-2 w-10">
                <input
                  type="checkbox"
                  checked={allSelectedOnPage}
                  onChange={onToggleSelectAll}
                  aria-label="Chọn tất cả tin trên trang này"
                  className="w-4 h-4 rounded accent-[#9E3D00] border-[#D7C9BA] cursor-pointer"
                />
              </th>
              <th className="py-3.5 px-3">HÌNH ẢNH &amp; TIÊU ĐỀ BÀI ĐĂNG</th>
              <th className="py-3.5 px-3 w-[190px]">HÌNH THỨC / GIÁ</th>
              <th className="py-3.5 px-3 w-[200px]">MÔN HỌC &amp; KHOA</th>
              <th className="py-3.5 px-3 w-[210px]">NGƯỜI ĐĂNG &amp; UY TÍN</th>
              <th className="py-3.5 px-3 w-[115px]">THỜI GIAN GỬI</th>
              <th className="py-3.5 pl-3 pr-5 text-right w-[215px]">HÀNH ĐỘNG DUYỆT</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2EBE1]">
            {items.map((post) => {
              const isSelected = selectedIds.includes(post.id);
              const isBusy = moderatingId === post.id;
              const coverImage = post.images[0]?.url;

              return (
                <tr
                  key={post.id}
                  className={`transition-colors ${
                    isSelected ? 'bg-[#FDF5EC]/75' : 'hover:bg-[#FAF6F0]/55'
                  }`}
                >
                  {/* Checkbox */}
                  <td className="py-4 pl-5 pr-2 align-middle">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(post.id)}
                      aria-label={`Chọn bài đăng ${post.title}`}
                      className="w-4 h-4 rounded accent-[#9E3D00] border-[#D7C9BA] cursor-pointer"
                    />
                  </td>

                  {/* Thumbnail + Title + Tags */}
                  <td className="py-4 px-3 align-middle">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onInspect(post)}
                        className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-[#EBE3D8] bg-[#FAF6F0] group cursor-pointer"
                      >
                        <ApiImage
                          src={coverImage}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-0.5 left-0.5 right-0.5 text-center rounded-md bg-black/70 text-white text-[9px] font-bold py-0.5 leading-none">
                          {post.conditionBadge}
                        </span>
                      </button>

                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onInspect(post)}
                          className="text-left font-heading font-bold text-sm text-[#2D241E] hover:text-[#9E3D00] transition-colors line-clamp-1 cursor-pointer"
                          title={post.title}
                        >
                          {post.title}
                        </button>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          {post.tags[0] && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FAF6F0] border border-[#E6DACD] text-[#5C4E45] text-[11px] font-semibold">
                              {post.tags[0]}
                            </span>
                          )}
                          {post.tags[1] && (
                            <span className="text-[11px] text-[#756A63]">
                              • {post.tags[1]}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Trade Type & Price */}
                  <td className="py-4 px-3 align-middle">{renderTradeBadge(post)}</td>

                  {/* Course & Faculty */}
                  <td className="py-4 px-3 align-middle">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#FAF6F0] border border-[#EBE3D8] text-[#9E3D00] text-[11px] font-bold">
                      {post.courseCode}
                    </span>
                    <p className="text-xs text-[#756A63] mt-1 line-clamp-2">
                      {post.facultyName}
                    </p>
                  </td>

                  {/* Author & Trust */}
                  <td className="py-4 px-3 align-middle">
                    <p className="text-xs sm:text-sm font-bold text-[#2D241E]">
                      {post.author.fullName}{' '}
                      <span className="font-normal text-[#8C7A6B] text-xs">
                        ({post.author.studentCode})
                      </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-[#756A63]">
                      <span className="inline-flex items-center gap-0.5 font-bold text-[#D35400]">
                        <Star className="w-3.5 h-3.5 fill-[#E67E22] text-[#E67E22]" />
                        {post.author.trustScore.toFixed(1)}
                      </span>
                      <span>({post.author.reviewCount} lượt)</span>
                      <span>• {post.campusLabel}</span>
                    </div>
                  </td>

                  {/* Submitted Time */}
                  <td className="py-4 px-3 align-middle text-xs font-medium text-[#756A63]">
                    {post.submittedAtLabel}
                  </td>

                  {/* Actions */}
                  <td className="py-4 pl-3 pr-5 align-middle">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onApprove(post)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E824C] hover:bg-[#17683C] disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Duyệt
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onRejectQuick(post)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FDF1F1] hover:bg-[#FCE1DF] disabled:opacity-50 text-[#D93829] border border-[#F5D0CD] text-xs font-bold transition-all cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Từ chối
                      </button>

                      <button
                        type="button"
                        onClick={() => onInspect(post)}
                        title="Xem chi tiết bài đăng kiểm duyệt"
                        aria-label={`Xem chi tiết ${post.title}`}
                        className="w-8 h-8 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] flex items-center justify-center text-[#5C4E45] hover:text-[#9E3D00] transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-5 py-3.5 bg-[#FAF6F0]/45 border-t border-[#EBE3D8] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-xs text-[#756A63]">
          Hiển thị{' '}
          <span className="font-bold text-[#2D241E]">
            {startItem} - {endItem}
          </span>{' '}
          trên tổng số <span className="font-bold text-[#2D241E]">{total}</span> bài đăng chờ duyệt
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#EBE3D8] text-xs font-semibold text-[#5C4E45] hover:bg-[#FAF6F0] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Trước
          </button>

          {pageNumbers.map((pageIndex) => {
            const isCurrent = pageIndex === page;
            return (
              <button
                key={pageIndex}
                type="button"
                onClick={() => onPageChange(pageIndex)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#9E3D00] text-white shadow-xs'
                    : 'bg-white border border-[#EBE3D8] text-[#5C4E45] hover:bg-[#FAF6F0]'
                }`}
              >
                {pageIndex + 1}
              </button>
            );
          })}

          <button
            type="button"
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#EBE3D8] text-xs font-semibold text-[#5C4E45] hover:bg-[#FAF6F0] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            Sau
          </button>
        </div>
      </div>
    </div>
  );
};
