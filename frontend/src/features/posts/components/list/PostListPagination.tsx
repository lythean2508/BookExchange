import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { PostListPaginationProps } from '../../types';

export const PostListPagination: React.FC<PostListPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className = '',
}) => {
  const pageTokens = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    const pages: (number | 'ellipsis-left' | 'ellipsis-right')[] = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) pages.push('ellipsis-left');
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (end < totalPages - 1) pages.push('ellipsis-right');
    pages.push(totalPages);

    return pages;
  }, [currentPage, totalPages]);

  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Phân trang danh sách bài đăng"
      className={`flex items-center justify-center gap-1.5 pt-4 font-body ${className}`}
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        className="h-9 px-3 rounded-xl bg-white border border-[#E6DACD] text-xs font-semibold text-[#756A63] hover:text-[#2D241E] hover:border-[#D35400]/50 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        <span>Trước</span>
      </button>

      {pageTokens.map((token) => {
        if (typeof token === 'string') {
          return (
            <span
              key={token}
              className="w-8 h-9 flex items-center justify-center text-xs text-[#9E928A] select-none"
            >
              ...
            </span>
          );
        }

        const isActive = token === currentPage;
        return (
          <button
            key={token}
            type="button"
            onClick={() => onPageChange(token)}
            aria-current={isActive ? 'page' : undefined}
            className={`w-9 h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isActive
                ? 'bg-[#D35400] text-white shadow-warm-xs'
                : 'bg-white border border-[#E6DACD] text-[#2D241E] hover:border-[#D35400]/50 hover:text-[#D35400]'
            }`}
          >
            {token}
          </button>
        );
      })}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        className="h-9 px-3 rounded-xl bg-white border border-[#E6DACD] text-xs font-semibold text-[#756A63] hover:text-[#2D241E] hover:border-[#D35400]/50 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1 transition-colors cursor-pointer"
      >
        <span>Sau</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </nav>
  );
};

export default PostListPagination;
