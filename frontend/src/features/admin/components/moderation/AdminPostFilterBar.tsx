import React, { useState } from 'react';
import {
  CheckCheck,
  CheckCircle2,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';

import {
  AdminPostCategoryTab,
  AdminPostFilterBarProps,
  AdminPostSortOption,
  AdminPostTradeFilter,
} from '../../types';

export const AdminPostFilterBar: React.FC<AdminPostFilterBarProps> = ({
  totalPending,
  selectedCount,
  campusLabel,
  filter,
  categoryCounts,
  isBatchPending = false,
  onSearchChange,
  onCategoryChange,
  onTradeTypeChange,
  onSortChange,
  onToggleConditionFilter,
  onToggleSafeScanFilter,
  onClearSelection,
  onBatchApprove,
  className = '',
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const categoryTabs: Array<{
    key: AdminPostCategoryTab;
    label: string;
    count: number;
  }> = [
    { key: 'ALL', label: 'Tất cả', count: categoryCounts.ALL },
    { key: 'TEXTBOOK', label: 'Giáo trình & Sách', count: categoryCounts.TEXTBOOK },
    { key: 'SUPPLIES', label: 'Dụng cụ học tập', count: categoryCounts.SUPPLIES },
    { key: 'ELECTRONICS', label: 'Thiết bị điện tử', count: categoryCounts.ELECTRONICS },
  ];

  const hasAdvancedActive =
    typeof filter.conditionMin === 'number' || Boolean(filter.onlySafeScanValid);

  return (
    <section className={`space-y-4 ${className}`}>
      {/* Header Row */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#9C8D82]">
            HỆ THỐNG QUẢN TRỊ &nbsp;/&nbsp;{' '}
            <span className="text-[#9E3D00]">DUYỆT TIN ĐĂNG</span>
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#2D241E]">
              Duyệt tin đăng bài viết
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF7EF] border border-[#CBEAD7] text-[#1E824C] text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#1E824C]" />
              {totalPending} tin đang chờ kiểm duyệt nội dung
            </span>
          </div>
        </div>

        {/* Batch Actions & Campus Context Chip */}
        <div className="flex flex-wrap items-center gap-2.5">
          {selectedCount > 0 ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FDF5EC] border border-[#F3D9BE] text-[#9E3D00] text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#D35400]" />
              <span>Đã chọn: {selectedCount} tin</span>
              <button
                type="button"
                onClick={onClearSelection}
                title="Bỏ chọn tất cả"
                className="ml-0.5 p-0.5 rounded-md hover:bg-[#F7E5D0] text-[#9E3D00] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#EBE3D8] text-[#756A63] text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#9C8D82]" />
              Chưa chọn tin nào
            </span>
          )}

          <button
            type="button"
            disabled={selectedCount === 0 || isBatchPending}
            onClick={onBatchApprove}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E824C] hover:bg-[#17683C] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            {isBatchPending ? 'Đang duyệt...' : 'Duyệt các tin đã chọn'}
          </button>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#EBE3D8] text-xs font-semibold text-[#5C4E45]">
            <MapPin className="w-3.5 h-3.5 text-[#D35400]" />
            <span>{campusLabel}</span>
          </div>
        </div>
      </div>

      {/* Filter Card */}
      <div className="bg-white rounded-2xl border border-[#EBE3D8] p-4 shadow-xs space-y-3.5">
        {/* Search Row */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8C7A6B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filter.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm theo tên sách, môn học, MSSV, tên người đăng..."
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-[#FAF6F0]/80 border border-[#EBE3D8] text-sm text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400] transition-all"
            />
            {filter.search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#8C7A6B] hover:text-[#2D241E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer shrink-0 ${
              showAdvanced || hasAdvancedActive
                ? 'bg-[#FDF5EC] border-[#D35400]/40 text-[#9E3D00]'
                : 'bg-[#FAF6F0] border-[#EBE3D8] text-[#5C4E45] hover:bg-[#F3ECE2]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Lọc nâng cao</span>
            {hasAdvancedActive && (
              <span className="w-2 h-2 rounded-full bg-[#D35400]" />
            )}
          </button>
        </div>

        {/* Expandable Advanced Filters */}
        {showAdvanced && (
          <div className="flex flex-wrap items-center gap-3 pt-1 pb-1 border-b border-dashed border-[#EBE3D8]">
            <span className="text-xs font-semibold text-[#756A63]">Bộ lọc thêm:</span>
            <button
              type="button"
              onClick={() =>
                onToggleConditionFilter(filter.conditionMin === 90 ? undefined : 90)
              }
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                filter.conditionMin === 90
                  ? 'bg-[#9E3D00] text-white border-[#9E3D00]'
                  : 'bg-[#FAF6F0] text-[#5C4E45] border-[#EBE3D8] hover:border-[#D35400]/40'
              }`}
            >
              Tình trạng từ 90% trở lên
            </button>
            <button
              type="button"
              onClick={() => onToggleSafeScanFilter(!filter.onlySafeScanValid)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                filter.onlySafeScanValid
                  ? 'bg-[#1E824C] text-white border-[#1E824C]'
                  : 'bg-[#FAF6F0] text-[#5C4E45] border-[#EBE3D8] hover:border-[#1E824C]/40'
              }`}
            >
              Chỉ bài đạt AI SafeScan
            </button>
          </div>
        )}

        {/* Category Tabs + Select Dropdowns */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {categoryTabs.map((tab) => {
              const isActive = filter.category === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onCategoryChange(tab.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#9E3D00] text-white shadow-xs'
                      : 'bg-[#FAF6F0] text-[#5C4E45] hover:bg-[#F1E8DC]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF6F0] border border-[#EBE3D8] text-xs">
              <span className="text-[#756A63] font-medium">Hình thức:</span>
              <select
                value={filter.tradeType}
                onChange={(e) => onTradeTypeChange(e.target.value as AdminPostTradeFilter)}
                className="bg-transparent font-bold text-[#2D241E] focus:outline-none cursor-pointer"
              >
                <option value="ALL">Tất cả (Tặng 0đ / Đổi / Pass)</option>
                <option value="EXCHANGE">Đổi đồ / Giao lưu</option>
                <option value="SALE">Pass rẻ</option>
                <option value="FREE">Tặng 0đ</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF6F0] border border-[#EBE3D8] text-xs">
              <span className="text-[#756A63] font-medium">Sắp xếp:</span>
              <select
                value={filter.sort}
                onChange={(e) => onSortChange(e.target.value as AdminPostSortOption)}
                className="bg-transparent font-bold text-[#2D241E] focus:outline-none cursor-pointer"
              >
                <option value="NEWEST">Mới nhất trước</option>
                <option value="OLDEST">Cũ nhất trước</option>
                <option value="HIGHEST_TRUST">Uy tín cao nhất</option>
              </select>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};
