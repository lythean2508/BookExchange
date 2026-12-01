import React from 'react';
import {
  BookMarked,
  BookOpen,
  FolderPlus,
  LayoutGrid,
  Lightbulb,
  PlusCircle,
  Search,
  X,
} from 'lucide-react';

import {
  AdminCatalogStatusFilter,
  AdminCatalogToolbarProps,
} from '../../types';

export const AdminCatalogToolbar: React.FC<AdminCatalogToolbarProps> = ({
  activeTab,
  counts,
  filter,
  departmentOptions,
  onTabChange,
  onSearchChange,
  onDepartmentChange,
  onStatusChange,
  onOpenCreateSubject,
  onOpenCreateCategory,
  className = '',
}) => {
  return (
    <section className={`space-y-4 ${className}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#FDF5EC] border border-[#F3D9BE] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-[#9E3D00]" />
            </span>
            <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#2D241E]">
              Quản lý danh mục &amp; Mã học phần
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#756A63] mt-1">
            Chuẩn hóa cây danh mục giáo trình, môn học và trang thiết bị để sinh viên dễ dàng lọc tin trao đổi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto shrink-0">
          <button
            type="button"
            onClick={onOpenCreateCategory}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#E6DACD] text-[#2D241E] text-xs sm:text-sm font-bold shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4 text-[#9E3D00]" />
            Thêm danh mục
          </button>

          <button
            type="button"
            onClick={onOpenCreateSubject}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#8C3B0C] hover:bg-[#753009] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            Thêm mã môn học
          </button>
        </div>
      </div>

      {/* Tabs + Search + Dropdowns Card */}
      <div className="bg-white rounded-2xl border border-[#EBE3D8] p-4 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
        {/* Left Segment Tabs (always single-line pills) */}
        <div className="w-full lg:w-auto overflow-x-auto pb-0.5 lg:pb-0">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#FAF6F0] border border-[#EBE3D8] whitespace-nowrap">
            <button
              type="button"
              onClick={() => onTabChange('SUBJECTS')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                activeTab === 'SUBJECTS'
                  ? 'bg-[#8C3B0C] text-white shadow-xs'
                  : 'text-[#5C4E45] hover:bg-white/70'
              }`}
            >
              <BookMarked className="w-3.5 h-3.5 shrink-0" />
              <span>Mã môn học / Học phần</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                  activeTab === 'SUBJECTS'
                    ? 'bg-[#AA5A2A] text-white'
                    : 'bg-[#EFE7DC] text-[#5C4E45]'
                }`}
              >
                {counts.subjectsTotal}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('CATEGORIES')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                activeTab === 'CATEGORIES'
                  ? 'bg-[#8C3B0C] text-white shadow-xs'
                  : 'text-[#5C4E45] hover:bg-white/70'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>Nhóm đồ dùng &amp; Thiết bị</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                  activeTab === 'CATEGORIES'
                    ? 'bg-[#AA5A2A] text-white'
                    : 'bg-[#EFE7DC] text-[#5C4E45]'
                }`}
              >
                {counts.categoriesTotal}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('SUGGESTIONS')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                activeTab === 'SUGGESTIONS'
                  ? 'bg-[#8C3B0C] text-white shadow-xs'
                  : 'text-[#5C4E45] hover:bg-white/70'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 shrink-0" />
              <span>Đề xuất từ sinh viên</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                  activeTab === 'SUGGESTIONS'
                    ? 'bg-[#AA5A2A] text-white'
                    : 'bg-[#FDF1E7] text-[#9E3D00] border border-[#F3D9BE]'
                }`}
              >
                {counts.pendingSuggestionsCount} mới
              </span>
            </button>
          </div>
        </div>

        {/* Right Controls (compact 2-row stack like mockup so tabs never wrap or get crushed) */}
        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <div className="relative w-full sm:w-[290px]">
            <Search className="w-4 h-4 text-[#8C7A6B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filter.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                activeTab === 'CATEGORIES'
                  ? 'Tìm tên danh mục đồ dùng...'
                  : activeTab === 'SUGGESTIONS'
                  ? 'Tìm đề xuất, mã môn, MSSV...'
                  : 'Tìm mã môn (IT003), tên học phần...'
              }
              className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#FAF6F0]/80 border border-[#EBE3D8] text-xs text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400]"
            />
            {filter.search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7A6B] hover:text-[#2D241E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeTab !== 'CATEGORIES' && (
              <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-white border border-[#EBE3D8] text-xs">
                <span className="text-[#756A63] font-medium whitespace-nowrap">
                  Khoa / Bộ môn:
                </span>
                <select
                  value={filter.department}
                  onChange={(e) => onDepartmentChange(e.target.value)}
                  className="bg-transparent font-bold text-[#2D241E] focus:outline-none cursor-pointer max-w-[140px]"
                >
                  <option value="ALL">Tất cả</option>
                  {departmentOptions.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {activeTab !== 'SUGGESTIONS' && (
              <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-white border border-[#EBE3D8] text-xs">
                <span className="text-[#756A63] font-medium whitespace-nowrap">
                  Trạng thái:
                </span>
                <select
                  value={filter.status}
                  onChange={(e) => onStatusChange(e.target.value as AdminCatalogStatusFilter)}
                  className="bg-transparent font-bold text-[#2D241E] focus:outline-none cursor-pointer"
                >
                  <option value="ALL">Tất cả</option>
                  <option value="ACTIVE">Đang áp dụng</option>
                  <option value="HIDDEN">Tạm ẩn</option>
                </select>
              </label>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
