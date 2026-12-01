import React from 'react';
import { LayoutGrid, List, SlidersHorizontal, Star } from 'lucide-react';

import { POST_SORT_OPTIONS } from '@/constants/post';

import { PostSortId, PostSortToolbarProps } from '../../types';

export const PostSortToolbar: React.FC<PostSortToolbarProps> = ({
  sort,
  viewMode,
  totalItems,
  pageSize,
  onSortChange,
  onViewModeChange,
  onOpenMobileFilter,
  activeFilterCount = 0,
  className = '',
}) => {
  const shownCount = Math.min(totalItems, pageSize);

  return (
    <div
      className={`bg-white rounded-xl border border-[#EBE3D8] px-4 py-2.5 shadow-warm-xs flex flex-wrap items-center justify-between gap-3 font-body ${className}`}
    >
      {/* Left: Mobile filter button + Sort pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {onOpenMobileFilter && (
          <button
            type="button"
            onClick={onOpenMobileFilter}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF6F0] border border-[#E6DACD] text-xs font-semibold text-[#2D241E] hover:border-[#D35400] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#D35400]" />
            <span>Bộ lọc</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#D35400] text-white text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>
        )}

        <span className="text-xs text-[#756A63] font-medium mr-1 hidden sm:inline">
          Sắp xếp theo:
        </span>

        <div className="flex items-center gap-1.5 flex-wrap">
          {POST_SORT_OPTIONS.map((opt) => {
            const isActive = sort === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSortChange(opt.id as PostSortId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#D35400] text-white shadow-warm-xs'
                    : 'bg-transparent text-[#2D241E] hover:bg-[#FAF6F0]'
                }`}
              >
                {'hasStar' in opt && Boolean(opt.hasStar) && (
                  <Star
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'fill-white text-white' : 'fill-[#E67E22] text-[#E67E22]'
                    }`}
                  />
                )}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Count summary & View mode toggle */}
      <div className="flex items-center gap-3 ml-auto">
        <span className="text-[11.5px] text-[#756A63] hidden sm:inline">
          {shownCount} kết quả / trang
        </span>

        <div className="flex items-center bg-[#FAF6F0] p-0.5 rounded-lg border border-[#E6DACD]">
          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            aria-label="Xem dạng lưới"
            title="Xem dạng lưới"
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-white text-[#D35400] shadow-2xs'
                : 'text-[#756A63] hover:text-[#2D241E]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-label="Xem dạng danh sách"
            title="Xem dạng danh sách"
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white text-[#D35400] shadow-2xs'
                : 'text-[#756A63] hover:text-[#2D241E]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostSortToolbar;
